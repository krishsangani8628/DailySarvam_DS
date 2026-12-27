# DailySarvam Deployment Checklist

1. **Preserving Live URL (`https://dailysarvam.vercel.app`) & GitHub:**
   - Root `vercel.json`, `.vercel/project.json`, `.github/workflows/pages.yml`, and root static files are preserved so `https://dailysarvam.vercel.app` stays live without downtime during backend provisioning.
2. **Backend & Worker Provisioning:**
   - Provision Neon PostgreSQL (`DATABASE_URL`, `DATABASE_DIRECT_URL`) and run `alembic upgrade head`.
   - Provision Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) and S3/R2 bucket (`OBJECT_STORAGE_*`).
   - Deploy `deployment/Dockerfile.api` (FastAPI) and `deployment/Dockerfile.worker` (persistent worker + Playwright).
3. **Sarvam Voice Agents & Webhook Wiring:**
   - Configure Sarvam Voice Agent API Tools against `<PUBLIC_BASE_URL>/api/v1/voice-tools/*`.
   - Configure outbound webhook URL to `<PUBLIC_BASE_URL>/api/v1/webhooks/sarvam/voice`.
4. **Frontend Cutover:**
   - Point `frontend/js/config.js` `API_BASE` to the live FastAPI HTTPS URL and promote `deployment/vercel.json` when ready.

