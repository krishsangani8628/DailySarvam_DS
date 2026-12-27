# Security & Privacy

- Risk policy `R0..R4` enforced in `backend/app/core/risk_policy.py`.
- Exact addresses stored encrypted in `private_location_secrets` via `SecretVault` (`APP_ENCRYPTION_KEY`) and disclosed only after R4 approval.
- Medical module never diagnoses/prescribes and flags incompatible units.
- Structured JSON logging scrubs secrets, tokens, phone numbers, and exact addresses.

