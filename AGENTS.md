# VoiceOrder project instructions

Read [PROJECT_STATUS.md](PROJECT_STATUS.md), [REQUIREMENTS.md](REQUIREMENTS.md) and the relevant architecture before starting a milestone. This directory is the VoiceOrder Git repository. Use small, reviewable feature branches and real commits. Keep production and demo resources independent of Sahyadri. See [FMCG integration](docs/integration/FMCG_INTEGRATION.md) before changing an export or integration.

- TypeScript is strict. Validate audio and request data at the server, AI output at the adapter boundary, and review edits again when confirming. Keep provider logic, matching, and operator workflow in separate modules.
- OpenAI is the sole MVP AI provider. Keep API keys and model configuration server-side. Read the official API docs before changing request parameters. Put file transcription behind `SpeechProvider` with an `OpenAISpeechProvider` implementation. Keep match decisions and unit conversions independent of the provider.
- Store source transcripts and AI suggestions separately from reviewed order lines. Validate every SKU and package against the active catalogue. Only an authenticated operator can confirm an order. Processing and submission must be idempotent and workspace-scoped.
- Apply bounded timeouts, retries, file size limits, and usage reservations. Treat an unknown upstream result as an unknown charge. Record sanitized error categories, request IDs, timings and usage. Keep audio, transcripts, real catalogues, customer data, and credentials out of Git and logs.
- Test every slice with supported inputs and relevant errors. Report benchmark results only from an executed run. Update [TESTING.md](TESTING.md) and [docs/benchmark/SPEECH_BENCHMARK.md](docs/benchmark/SPEECH_BENCHMARK.md) with results and unresolved failures.
- Update status, requirements, architecture, security and deployment docs when behavior changes. Append material changes and significant prompts to [CHANGELOG.md](CHANGELOG.md) and [PROMPT_HISTORY.md](PROMPT_HISTORY.md). Record actual PR and deployment links only after verification.

Local commands for the speech module are `npm ci`, `npm run typecheck`, and `npm test`. The Node test runner covers the dependency-free HTTP adapter. Add Vitest and Playwright when browser and application integration need them.
