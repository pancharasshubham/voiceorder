# VoiceOrder

VoiceOrder is a standalone PWA project for FMCG distributor operators. An operator selects a retailer, uploads or records a voice order, reviews the transcript and catalogue matches, confirms the corrected order, and exports JSON or CSV. Retailers use their existing communication channels.

The initial release uses the official OpenAI API for transcription and structured extraction. Product and packaging records come from the distributor's catalogue. Human review is required before any order export or demo handoff.

| Read | Purpose |
| --- | --- |
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Resume the current milestone and see the project evidence |
| [REQUIREMENTS.md](REQUIREMENTS.md) | MVP scope and release criteria |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design and checked OpenAI API details |
| [TESTING.md](TESTING.md) and [speech benchmark](docs/benchmark/SPEECH_BENCHMARK.md) | Tests, dataset and evaluation plan |
| [SECURITY.md](SECURITY.md) and [DEPLOYMENT.md](DEPLOYMENT.md) | Data handling, deployment and operational limits |
| [FMCG integration](docs/integration/FMCG_INTEGRATION.md) | VoiceOrder export contract and integration boundary |
| [ROADMAP.md](ROADMAP.md) | December 3–27, 2026 delivery sequence and contest checklist |

Public repository, hosted demo URL and run instructions are recorded here as those milestones are verified.
