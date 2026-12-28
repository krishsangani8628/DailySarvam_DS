# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 7 Playwright E2E test driving the real frontend/ + FastAPI backend end-to-end."""

import os
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

import httpx
from playwright.async_api import async_playwright
from sqlalchemy import create_engine

import backend.app.db.models  # noqa: F401
from backend.app.db.session import Base


async def test_e2e_frontend_theme_language_multi_problem_intake_and_reload(tmp_path):
    db_file = tmp_path / "e2e.db"
    sync_url = f"sqlite:///{db_file.as_posix()}"
    async_url = f"sqlite+aiosqlite:///{db_file.as_posix()}"

    # Initialize schema cleanly before starting FastAPI subprocess
    sync_engine = create_engine(sync_url)
    Base.metadata.create_all(bind=sync_engine)
    sync_engine.dispose()

    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()

    env = os.environ.copy()
    env["DATABASE_URL"] = async_url
    env["GUEST_SESSION_SIGNING_SECRET"] = "e2e-signing-secret"
    env["APP_ENCRYPTION_KEY"] = "e2e-encryption-secret-key-32-chars"
    env["CORS_ALLOWED_ORIGINS"] = f"http://127.0.0.1:{port}"

    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", str(port), "--log-level", "warning"],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        ready = False
        with httpx.Client(trust_env=False, timeout=1.0) as probe:
            for _ in range(50):
                try:
                    r = probe.get(f"http://127.0.0.1:{port}/health/ready")
                    if r.status_code == 200 and r.json()["features"]["neon_postgres"]["connected"]:
                        ready = True
                        break
                except Exception:
                    time.sleep(0.2)
        assert ready, f"FastAPI E2E subprocess failed to become ready: {proc.stderr.read().decode(errors='ignore')}"

        async with async_playwright() as p:
            launch_kwargs = {
                "headless": True,
                "args": [
                    "--headless=new",
                    "--use-fake-ui-for-media-stream",
                    "--use-fake-device-for-media-stream",
                ],
            }
            for cand in [
                Path(p.chromium.executable_path),
                Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
                Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
                Path("/usr/bin/chromium"),
                Path("/usr/local/bin/chromium"),
                Path("/usr/local/bin/google-chrome"),
                *(Path(found) for found in (shutil.which("chromium"), shutil.which("google-chrome")) if found),
            ]:
                if cand.exists():
                    launch_kwargs["executable_path"] = str(cand)
                    break

            browser = await p.chromium.launch(**launch_kwargs)
            page = await browser.new_page(viewport={"width": 1280, "height": 900})
            page_errors = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            await page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
            await page.wait_for_selector("#ds-intake-text")

            # Verify single locked Celestial theme (no theme switcher dropdown) and hero canvas
            assert await page.locator("#ds-theme-select").count() == 0
            assert await page.get_attribute("html", "data-theme") == "celestial"
            await page.wait_for_selector("#ds-hero-canvas")

            # Verify 4-state VAD microphone orb: inactive -> one-click listening/speaking -> clean stopped -> inactive
            assert await page.get_attribute("#ds-voice-orb", "data-mic-state") == "inactive"
            await page.click("#ds-voice-orb")
            await page.wait_for_function(
                "document.getElementById('ds-voice-phase')?.textContent?.trim() === 'listening'"
            )
            assert await page.get_attribute("#ds-voice-orb", "data-mic-state") in {"listening", "speaking"}
            assert "auto-off" in (await page.inner_text("#ds-vad-timer")) or "timer reset" in (
                await page.inner_text("#ds-vad-timer")
            )
            await page.wait_for_timeout(350)
            await page.click("#ds-voice-orb")
            await page.wait_for_function(
                "document.getElementById('ds-voice-phase')?.textContent?.trim() === 'idle'"
            )
            assert await page.get_attribute("#ds-voice-orb", "data-mic-state") == "inactive"
            await page.wait_for_selector("#ds-voice-orb")
            await page.wait_for_selector("#ds-vad-timer")

            # Verify language switching persists cleanly
            await page.select_option("#ds-lang-select", "hi")

            # Submit multi-problem Gujarati + English intake dump
            dump = (
                "ઘરમાં પાણીની પાઇપ લીક છે. "
                "TVની picture blur થાય છે under ₹4,000. "
                "કાલે સવારે school meeting છે."
            )
            await page.fill("#ds-intake-text", dump)
            await page.click("#ds-intake-submit")
            await page.wait_for_selector("text=Batch v1", timeout=10000)

            body_text = await page.inner_text("main")
            assert "PLUMBING" in body_text
            assert "TV_REPAIR" in body_text
            assert "SCHOOL_MEETING" in body_text

            # Reload preserves locked celestial theme, language, & guest session without page errors
            await page.reload(wait_until="networkidle")
            await page.wait_for_selector("#ds-lang-select")
            assert await page.get_attribute("html", "data-theme") == "celestial"
            assert await page.locator("#ds-theme-select").count() == 0
            assert await page.locator("#ds-lang-select").input_value() == "hi"
            assert page_errors == []

            await browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
