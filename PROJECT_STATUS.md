# VoiceOrder status

Last updated December 3, 2026, India time.

| Field | State |
| --- | --- |
| Current milestone | December 3–4 kickoff and first transcription round trip |
| Completed | Isolated local VoiceOrder Git initialized. OpenAI model, file API, capabilities, pricing and deprecation checked in official documentation. Requirements, architecture, benchmark protocol, security, integration and deployment plan written. |
| Decisions | Sole provider is direct OpenAI API. Defaults proposed are `gpt-transcribe` for files and `gpt-5-mini` for extraction. Serve React from Express and use Supabase-native SQL for the proposed first deployable. |
| In progress | First speech adapter, local tests and a real smoke case remain on the milestone list. |
| Missing inputs | An authorized project-scoped API key in the execution environment, a consented sample, the full 50-recording dataset, and permission to use the actual catalogue. Repository publication and production rollout are later milestones. |
| Toolchain | Git and Node.js detected locally. A registry check for TypeScript returned DNS `ENOTFOUND` in the sandbox, so dependency installation was not verified. |
| Risks | Language and pack-size accuracy are unresolved. Collecting 50 sufficiently varied consented recordings is on the critical path. Verify mobile upload container support, monthly hosting budget and account-specific model access. |
| Next slice | Implement `SpeechProvider` and `OpenAISpeechProvider`, test the multipart request and failure cases locally, run one authorized file through the direct API, and record the result. |
| External evidence | Public GitHub repository, PRs, API smoke, benchmark results and live deployment are pending. [Roadmap](ROADMAP.md) |
