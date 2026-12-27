# Provider Adapters

- `BookingAdapter` protocol (`backend/app/modules/booking/adapter.py`) + `SandboxBookingAdapter` for local/CI tests.
- `BasePlaywrightAdapter` (`backend/app/modules/browser_automation/base.py`) implementing the 10-step lifecycle (`can_handle` through `recover_or_handoff`) with explicit CAPTCHA/OTP halt.
- `ProviderRegistry` (`backend/app/integrations/provider_registry.py`) and `PrivateObjectStorage` (`backend/app/integrations/storage/s3.py`) report `BLOCKED` cleanly when credentials are missing.

