# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Repository hygiene, secret safety, .env.example, and README ownership tests."""

import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def test_env_example_contains_names_only_and_no_secrets():
    text = (ROOT / ".env.example").read_text(encoding="utf-8")
    lines = [line.strip() for line in text.splitlines() if line.strip() and not line.strip().startswith("#")]
    assert len(lines) >= 20
    for line in lines:
        assert re.match(r"^[A-Z][A-Z0-9_]*=$", line), f".env.example must stay NAME= only: {line}"


def test_no_secret_material_or_sarvam_urls_in_frontend():
    secret_res = [re.compile(r"sk_[A-Za-z0-9]{12,}"), re.compile(r"eyJ[A-Za-z0-9_-]{20,}")]
    for path in (ROOT / "frontend").rglob("*"):
        if not path.is_file() or path.suffix not in {".js", ".html", ".css", ".webmanifest"}:
            continue
        content = path.read_text(encoding="utf-8", errors="ignore")
        assert "api.sarvam.ai" not in content, f"Direct Sarvam URL forbidden in {path}"
        assert "SARVAM_API_KEY" not in content, f"SARVAM_API_KEY forbidden in {path}"
        for rx in secret_res:
            assert not rx.search(content), f"Secret-like literal found in {path}"


def test_private_files_are_gitignored_and_untracked():
    tracked = set(
        subprocess.check_output(["git", "-C", str(ROOT), "ls-files"], text=True).splitlines()
    )
    for private_name in (".env", ".env.local", "commit.md", "architecture.md", "ARCHITECTURE.md", "SKILL.md"):
        assert private_name not in tracked, f"Private/local file must never be tracked: {private_name}"


def test_readme_keeps_permanent_copyright_footer():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "## Copyright and Ownership" in readme
    assert readme.rstrip().endswith("endorsement by Krish Sangani.")
    assert readme.count("## Copyright and Ownership") == 1


def test_single_celestial_typescript_theme_in_place():
    header_js = (ROOT / "frontend" / "js" / "components" / "header.js").read_text(encoding="utf-8")
    assert "ds-theme-select" not in header_js
    assert (ROOT / "frontend" / "css" / "theme.css").is_file()
    assert (ROOT / "frontend" / "src" / "theme" / "celestial-theme.ts").is_file()
    assert (ROOT / "frontend" / "js" / "ts" / "theme" / "celestial-theme.js").is_file()
    mic_ts = (ROOT / "frontend" / "src" / "voice" / "microphone-controller.ts").read_text(encoding="utf-8")
    assert "getUserMedia" in mic_ts
    assert (ROOT / "frontend" / "js" / "ts" / "voice" / "microphone-controller.js").is_file()
    vad_ts = (ROOT / "frontend" / "src" / "voice" / "vad-engine.ts").read_text(encoding="utf-8")
    assert "120_000" in vad_ts
    assert (ROOT / "frontend" / "js" / "ts" / "voice" / "vad-engine.js").is_file()
    orb_js = (ROOT / "frontend" / "js" / "components" / "voice-orb.js").read_text(encoding="utf-8")
    assert "ds-vad-timer" in orb_js
    assert "data-mic-state" in orb_js


def test_service_worker_is_registered_and_shell_entries_exist_once():
    app_js = (ROOT / "frontend" / "js" / "app.js").read_text(encoding="utf-8")
    assert "serviceWorker.register('./service-worker.js')" in app_js
    sw = (ROOT / "frontend" / "service-worker.js").read_text(encoding="utf-8")
    shell_block = re.search(r"const SHELL = \[(.*?)\];", sw, re.S)
    assert shell_block, "service-worker.js must declare a SHELL list"
    entries = re.findall(r"'([^']+)'", shell_block.group(1))
    assert entries, "SHELL list must not be empty"
    assert len(entries) == len(set(entries)), "SHELL list must not contain duplicates"
    for entry in entries:
        assert (ROOT / "frontend" / entry.lstrip("./")).is_file(), f"Missing SHELL file: {entry}"
    for required in ("./index.html", "./js/app.js", "./css/tokens.css", "./manifest.webmanifest"):
        assert required in entries, f"SHELL must precache {required}"


def test_dependency_docs_match_the_real_stack():
    dep_doc = (ROOT / "DEPENDENCY_LICENSES.md").read_text(encoding="utf-8")
    for stale_ref in ("js/supabase.js", "api/sarvam-proxy.js", "api/vendor_search.py", "cdn.jsdelivr.net"):
        assert stale_ref not in dep_doc, f"DEPENDENCY_LICENSES.md references a file that does not exist: {stale_ref}"
    pyproject = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    deps_block = re.search(r"dependencies = \[(.*?)\]", pyproject, re.S)
    assert deps_block, "pyproject.toml must declare dependencies"
    for raw in re.findall(r'"([^"]+)"', deps_block.group(1)):
        pkg = re.split(r"[<>=!~\[]", raw)[0].strip().lower()
        assert pkg in dep_doc.lower(), f"DEPENDENCY_LICENSES.md is missing the runtime dependency: {pkg}"
    notices = (ROOT / "THIRD_PARTY_NOTICES.md").read_text(encoding="utf-8")
    assert "jsDelivr" not in notices, "THIRD_PARTY_NOTICES.md still claims a CDN runtime dependency"
    assert "Supabase" not in notices, "THIRD_PARTY_NOTICES.md still claims Supabase at runtime"


def test_service_worker_has_offline_navigation_fallback():
    sw = (ROOT / "frontend" / "service-worker.js").read_text(encoding="utf-8")
    assert "e.request.method !== 'GET'" in sw, "service worker must ignore non-GET requests"
    assert "e.request.mode === 'navigate'" in sw, "service worker must fall back for navigations"
    assert "caches.match('./index.html')" in sw, "offline navigation must fall back to the cached shell"


def test_env_example_lists_every_settings_field_name():
    config_py = (ROOT / "backend" / "app" / "config.py").read_text(encoding="utf-8")
    fields = re.findall(r"^    ([A-Z][A-Z0-9_]+):", config_py, re.M)
    assert fields, "Settings fields not found in config.py"
    env_names = {
        line.split("=", 1)[0].strip()
        for line in (ROOT / ".env.example").read_text(encoding="utf-8").splitlines()
        if "=" in line and not line.strip().startswith("#")
    }
    missing = [name for name in fields if name not in env_names]
    assert not missing, f".env.example is missing Settings env names: {missing}"


def test_document_lang_stays_in_sync_with_selected_language():
    """HEAL-002: <html lang> must follow the selected UI language for screen readers."""
    app_js = (ROOT / "frontend" / "js" / "app.js").read_text(encoding="utf-8")
    assert "document.documentElement.lang = store.language || 'gu'" in app_js
    assert "syncDocumentLanguage();" in app_js
    assert "langSel.onchange" in app_js
    index_html = (ROOT / "frontend" / "index.html").read_text(encoding="utf-8")
    assert '<html lang="gu" data-theme="celestial">' in index_html


def test_hash_routes_are_validated_and_back_forward_syncs_view():
    """HEAL-003: invalid hash must fall back to dashboard and hashchange must update the route."""
    router_js = (ROOT / "frontend" / "js" / "core" / "router.js").read_text(encoding="utf-8")
    assert "export function resolveRoute(routeId)" in router_js
    assert "const target = resolveRoute(routeId);" in router_js
    app_js = (ROOT / "frontend" / "js" / "app.js").read_text(encoding="utf-8")
    assert "import { navigate, resolveRoute } from './core/router.js';" in app_js
    assert "setState({ route: resolveRoute(hashRoute) })" in app_js
    assert "window.addEventListener('hashchange'" in app_js
