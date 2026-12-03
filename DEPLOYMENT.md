# Deployment and cost plan

Target one separate Express service serving the React build over HTTPS, with Supabase Auth, PostgreSQL and private Storage. Render Starter is the current proposed host for the demo, budgeted from the official US$7/month list price. Render Free can sleep and is suitable for smoke tests where cold starts are acceptable. A Vercel frontend is an alternative if a separate deployment is useful. Vercel Hobby is intended for personal, non-commercial use. Verify actual plan terms, database availability, security and backup needs before committing real distributor data. Track hosting, taxes and currency charges separately from model usage and confirm the overall cash ceiling before provisioning. [Render pricing](https://render.com/pricing) · [Render free limitations](https://render.com/docs/free) · [Supabase pricing](https://supabase.com/pricing) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

| Planned variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-only project key |
| `OPENAI_TRANSCRIPTION_MODEL`, `OPENAI_EXTRACTION_MODEL` | Server model IDs, initially `gpt-transcribe` and `gpt-5-mini` |
| `VOICEORDER_MAX_AUDIO_SECONDS`, `VOICEORDER_MAX_AUDIO_BYTES` | Server upload limits, initially 90 and 8388608 |
| `VOICEORDER_API_BUDGET_USD`, `VOICEORDER_MAX_CONCURRENT_JOBS` | App-wide model budget and concurrency hard limits. Convert the ₹2,000 target using a documented billing rate and reserve headroom. |
| `VOICEORDER_PRICING_VERSION` | Identify a server rate configuration with source and effective date |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `APP_ORIGIN` | Independent database/auth project and allowed application origin |

At 1,000 × 20 seconds, the documented `gpt-transcribe` rate yields about 333.33 minutes and **US$1.50** in speech charges before retries. As a planning example, 1,000 standard synchronous extraction requests at 2,000 uncached input and 500 billed output tokens each would add **US$1.50** at the selected model's listed rates. Record measured token usage, including billed reasoning tokens where applicable. These estimates exclude retries, unaccounted usage, hosting, currency conversion and taxes. [Transcription pricing](https://developers.openai.com/api/docs/models/gpt-transcribe) · [Extraction pricing](https://developers.openai.com/api/docs/models/gpt-5-mini)

Require a centralized concurrent budget reservation before a provider attempt and a bounded maximum output. Reconcile actual provider usage with estimates. Retain cost reservations for ambiguous failed attempts until reconciled. Configure provider usage notifications as an additional signal.

Release from a reviewed commit. Apply migrations to preview first, verify recovery and secrets, then deploy the same tested commit to the isolated public demo environment. Verify HTTPS, auth, mobile audio, schema-valid extraction, reviewer confirmation, both exports and logs using cleared demo inputs. Capture the tested Git SHA and environment URLs. Restore a previous compatible app build on failure, and use reviewed forward database fixes or recovery if writes have become inconsistent.

| Deployment evidence | State |
| --- | --- |
| GitHub remote, PRs and production URL | Pending |
| Hosting and database resources | Proposed, unprovisioned |
| Authenticated endpoint verification | Pending account and an authorized input |
