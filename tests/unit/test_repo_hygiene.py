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
