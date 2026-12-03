# December 3–27 delivery roadmap

Dates are December 2026, India time. Each phase assumes access to the inputs in its entry criteria. The speech milestone cannot close before testing the real pipeline with a permitted catalogue and actual recordings.

| Dates | Milestone | Evidence required |
| --- | --- | --- |
| 3–4 | Repository, requirements, API verification, catalogue schema, recording protocol and transcription adapter | Local Git baseline, reviewed field definitions, one consented recording and one authenticated direct-API round trip before calling transcription operational |
| 5–6 | Prepare 50-recording set and run OpenAI transcription benchmark | Approved recordings, verified transcripts and published aggregate transcription results. Freeze the holdout before tuning. Full extraction and correction metrics follow when those parts exist. |
| 7–11 | Auth, persistence, upload and processing state | Operator isolation, storage validation, safe retries and suppression of duplicate drafts verified |
| 12–16 | Extraction, matching and quantity interpretation | Real catalogue candidates and complete-line scoring. Review pause if the holdout shows unsafe omissions or poor performance. |
| 17–20 | Operator workflow, correction and confirmation | Compare time and errors against manual entry. Verify mobile upload, record, denied permissions and accessible review states. |
| 21–23 | JSON, CSV, demo integration, privacy and security checks | Exports from an immutable confirmed order. Repeated dispatch yields one receipt. Review dependency, data and failure risks. |
| 24–25 | Deployed demo and documentation | Live HTTPS URL, isolated environment, tested authorized end-to-end flow and rehearsed rollback |
| 26–27 | Final regression, PR and contest submission | Reviewed change history and demonstration. Verify actual URLs before submission. |

## Contest checklist

- Public independent GitHub repository and genuine commit history.
- `AGENTS.md`, README, architecture, testing, speech benchmark and deployment records.
- Meaningful PRs with verified links and change history.
- Verified hosted URL and a working demo with permissioned or synthetic data.

If consent or catalogue access slips, protect the holdout and prioritize the smallest export-only demo. Report the evidence gap in the benchmark and submission. [Current status](PROJECT_STATUS.md)
