# VoiceOrder status

Last updated December 3, 2026, India time.

| Field | State |
| --- | --- |
| Current milestone | December 3–4 kickoff and first transcription round trip |
| Completed | Isolated local VoiceOrder Git initialized. Requirements, architecture, benchmark protocol, security, integration and deployment plan written. Direct OpenAI API details verified in official docs. The OpenAI speech adapter is implemented and has eight passing local transport tests. |
| Decisions | Sole provider is direct OpenAI API. Defaults proposed are `gpt-transcribe` for files and `gpt-5-mini` for extraction. Serve React from Express and use Supabase-native SQL for the proposed first deployable. |
| In progress | Prepare a real smoke case and gather the 50 consented recordings and verified catalogue. |
| Missing inputs | An authorized project-scoped API key in the execution environment, a consented sample, the full 50-recording dataset, and permission to use the actual catalogue. Repository publication and production rollout are later milestones. |
| Toolchain | Git and Node.js 24 verified. The first registry lookup failed inside the sandbox. An approved registry call installed the pinned TypeScript package and produced the lockfile. |
| Risks | Language and pack-size accuracy are unresolved. Collecting 50 sufficiently varied consented recordings is on the critical path. Verify mobile upload container support, monthly hosting budget and account-specific model access. |
| Next slice | Configure a dedicated server-side OpenAI project key. Verify one consented recording and its decoded metadata, run it through the adapter, and record the observed usage and result. Then start the holdout-controlled benchmark. |
| External evidence | Public GitHub repository, PRs, API smoke, benchmark results and live deployment are pending. [Roadmap](ROADMAP.md) |
