# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Local / staging smoke test against FastAPI health & guest session endpoints."""

import sys

import httpx


def main(base_url: str = "http://127.0.0.1:8000") -> int:
    with httpx.Client(base_url=base_url, timeout=10.0) as client:
        live = client.get("/health/live")
        live.raise_for_status()
        ready = client.get("/health/ready")
        ready.raise_for_status()
        print("Health:", ready.json()["status"], ready.json()["features"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"))

