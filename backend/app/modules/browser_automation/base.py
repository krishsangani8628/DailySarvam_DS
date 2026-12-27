# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Playwright Python website automation lifecycle (Section 6.6)."""

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from playwright.async_api import async_playwright


@dataclass
class WebAutomationTask:
    run_id: str
    target_url: str
    form_data: dict[str, str]
    approved: bool = False
    is_live_submission: bool = False


@dataclass
class WebAutomationOutcome:
    status: str
    evidence: dict[str, Any] = field(default_factory=dict)
    confirmation_ref: str | None = None
    blocked_reason: str | None = None


class BasePlaywrightAdapter:
    """Enforces all 10 Section 6.6 steps in isolated browser contexts; never bypasses OTP/CAPTCHA."""

    name = "generic_form_adapter"

    def can_handle(self, task: WebAutomationTask) -> bool:
        return bool(task.target_url)

    async def preflight(self, task: WebAutomationTask) -> dict[str, Any]:
        return {"ok": task.target_url.startswith(("http://", "https://")), "target_url": task.target_url}

    async def inspect_current_state(self, page: Any) -> dict[str, Any]:
        # Detect anti-bot / OTP gates and halt immediately without bypassing.
        content = (await page.content()).lower()
        if any(marker in content for marker in ["captcha", "verify you are human", "enter otp", "g-recaptcha"]):
            return {"blocked": True, "reason": "OTP_OR_CAPTCHA_GATE_DETECTED"}
        return {"blocked": False, "title": await page.title()}

    async def prepare_action(self, page: Any, task: WebAutomationTask) -> dict[str, Any]:
        for selector, value in task.form_data.items():
            loc = page.locator(selector)
            if await loc.count() == 0:
                return {"ready": False, "missing_selector": selector}
            await loc.fill(value)
        return {"ready": True, "filled_fields": list(task.form_data.keys())}

    async def validate_form(self, page: Any, task: WebAutomationTask) -> bool:
        return len(task.form_data) > 0

    def request_approval_if_needed(self, task: WebAutomationTask) -> bool:
        return task.approved

    async def execute(self, page: Any, task: WebAutomationTask) -> dict[str, Any]:
        submit_btn = page.locator("button[type='submit'], input[type='submit']").first
        if await submit_btn.count() == 0:
            return {"submitted": False, "reason": "SUBMIT_BUTTON_NOT_FOUND"}
        await submit_btn.click()
        await page.wait_for_load_state("domcontentloaded")
        return {"submitted": True}

    async def verify_result(self, page: Any) -> dict[str, Any]:
        ref_el = page.locator("[data-ticket-ref], #ticket-ref, .confirmation-ref").first
        if await ref_el.count() > 0:
            ref = (await ref_el.inner_text()).strip()
            return {"verified": bool(ref), "confirmation_ref": ref}
        return {"verified": False, "confirmation_ref": None}

    async def capture_evidence(self, page: Any, screenshot_path: str | None = None) -> dict[str, Any]:
        ev: dict[str, Any] = {"url": page.url, "title": await page.title()}
        if screenshot_path:
            await page.screenshot(path=screenshot_path, full_page=True)
            ev["screenshot_path"] = screenshot_path
        return ev

    async def recover_or_handoff(self, reason: str) -> WebAutomationOutcome:
        return WebAutomationOutcome(status="BLOCKED_HANDOFF", blocked_reason=reason)

    async def run(self, task: WebAutomationTask, *, screenshot_path: str | None = None) -> WebAutomationOutcome:
        if not self.can_handle(task):
            return await self.recover_or_handoff("UNSUPPORTED_TASK")
        pre = await self.preflight(task)
        if not pre["ok"]:
            return await self.recover_or_handoff("INVALID_URL")

        async with async_playwright() as p:
            launch_kwargs: dict[str, Any] = {"headless": True, "args": ["--headless=new"]}
            candidates = [
                Path(p.chromium.executable_path),
                Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
                Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
                Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
                Path("/usr/bin/chromium"),
                Path("/usr/local/bin/chromium"),
                Path("/usr/bin/google-chrome"),
            ]
            for cand in candidates:
                if cand.exists():
                    launch_kwargs["executable_path"] = str(cand)
                    break
            browser = await p.chromium.launch(**launch_kwargs)
            context = await browser.new_context()
            page = await context.new_page()
            try:
                await page.goto(task.target_url, timeout=15000, wait_until="domcontentloaded")
                state = await self.inspect_current_state(page)
                if state.get("blocked"):
                    return await self.recover_or_handoff(str(state["reason"]))
                prep = await self.prepare_action(page, task)
                if not prep.get("ready"):
                    return await self.recover_or_handoff(f"SELECTOR_MISSING:{prep.get('missing_selector')}")
                if not await self.validate_form(page, task):
                    return await self.recover_or_handoff("FORM_VALIDATION_FAILED")
                if not self.request_approval_if_needed(task):
                    ev = await self.capture_evidence(page, screenshot_path)
                    return WebAutomationOutcome(status="WAITING_APPROVAL", evidence=ev)
                ex = await self.execute(page, task)
                if not ex.get("submitted"):
                    return await self.recover_or_handoff(str(ex.get("reason")))
                ver = await self.verify_result(page)
                ev = await self.capture_evidence(page, screenshot_path)
                if not ver.get("verified"):
                    return WebAutomationOutcome(status="SUBMITTED_UNVERIFIED", evidence=ev)
                return WebAutomationOutcome(
                    status="VERIFIED",
                    confirmation_ref=ver.get("confirmation_ref"),
                    evidence={**ev, **ver},
                )
            finally:
                await context.close()
                await browser.close()
