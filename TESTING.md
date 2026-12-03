# Testing

| Layer | Critical coverage |
| --- | --- |
| Provider adapter | Captured local HTTP requests for multipart field names, response parsing and usage mapping. Cover abort, timeouts, invalid or unsupported media, rate limits, transient errors, permanent errors, missing usage, and sanitized errors. Run one real authorized smoke case before marking provider access verified. |
| Unit and integration | Exercise exact, alias, Unicode, fuzzy, name collisions and compatible-pack matching. Preserve correct units, decimals and true missing quantities. Cover malformed structured output, extraction refusal, unsupported evidence, multiple reasonable packs, and inactive products. |
| Security and concurrency | Test authenticated workspace boundaries, retailer and object ownership, stale confirmation versions, duplicate process claims, concurrent usage reservations and export idempotency. Verify recovery from a provider failure after one stage commits and safe handling of an upstream timeout of unknown outcome. |
| End-to-end | Use Playwright for login, retailer, upload or record, review, edit, confirmation, repeat click, JSON and CSV. Check mobile upload and permissions on a real device. Confirm a service worker does not cache audio or protected API responses. |
| Real recording | Use the [50-recording benchmark](docs/benchmark/SPEECH_BENCHMARK.md). Record the model, catalogue hash, commit, cutoff rules, test date, accuracy, cost and correction time. |

Plan Vitest, Playwright, lint, strict type checking and an integration suite against a local or isolated Supabase test environment. Before publishing a change, run applicable checks and record the command and outcome. No speech API, end-to-end or real-data benchmark results exist at kickoff.
