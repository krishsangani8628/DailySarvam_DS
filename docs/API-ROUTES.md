# DailySarvam API Routes

All routes are mounted under `/api/v1` (plus `/health/live` and `/health/ready`) in `backend/app/api/v1/router.py`:
- Sessions & conversations: `/guest/sessions`, `/conversations`
- Voice & Sarvam Agent Tools: `/voice/session`, `/voice-tools/*`, `/webhooks/sarvam/voice`
- Section 24 Intake & Locations: `/intake/batches*`, `/intake/items*`, `/locations*`
- Profile, Memory, Router & Approvals: `/profile`, `/memory*`, `/router/classify`, `/actions/*`, `/approvals/*`
- Services, Sequential Calls, Bookings & Web Actions: `/services/*`, `/calls/*`, `/bookings/*`, `/web-actions/*`
- Complaints, Documents & Medical: `/complaints/*`, `/documents/*`, `/medical/*`
- Workspaces, Family, Business, Finance, Commitments, Follow-ups, Learning, Reports & Integrations.

