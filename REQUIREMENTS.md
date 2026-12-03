# VoiceOrder MVP requirements

## Must have

- An authenticated distributor operator selects a retailer in their workspace. Manual upload and microphone recording work on supported mobile browsers. The app previews the recording and gives a recovery path when microphone permissions or formats fail.
- The server accepts an initial audio limit of 90 seconds and 8 MiB. It validates actual format and duration before calling OpenAI. Supported containers and the deployed codec matrix are tested separately. Initial duration and byte limits are product defaults. [Architecture](ARCHITECTURE.md)
- OpenAI produces and stores the original transcript. Marathi, Hindi, Hinglish and regional-English code-switching are target inputs to verify on real recordings. The operator can read and correct structured fields alongside the transcript.
- Schema-bound extraction produces literal mentions and evidence spans, requested quantities and units, pack-size references and ambiguity warnings. Missing evidence produces an explicit empty value or warning. Catalogue matching returns only active catalogue candidates. Brand, alias, pack-size and unit conflicts require manual review.
- Confirmation requires an explicit operator action and a valid catalogue packaging choice and quantity per line. Preserve the original AI suggestions, edits and final confirmed order. Repeated or concurrent requests must produce one confirmed order per draft.
- Export confirmed orders as versioned JSON and spreadsheet-safe CSV. The demo adapter writes a local VoiceOrder acknowledgment for a confirmed order. [Integration boundary](docs/integration/FMCG_INTEGRATION.md)
- Track processing status, attempts, timeouts, provider limits, estimated cost and audio durations. An operator can retry eligible failed jobs and resume from a completed stage.

## Should have

- Installable PWA shell with a clear online requirement for processing. Keep customer records and audio out of offline caches. An operator who loses network connectivity retains a clear explanation and retry path.
- Editable catalogue aliases covering Marathi, Hindi and common transliterations. Import around 300 validated products. Capture packaging quantities and allowed sale units per SKU.

## Initial exclusions

WhatsApp automation, live transcription, an additional transcription provider, a retailer app, direct Sahyadri API calls, payments, live inventory, and autonomous confirmation are outside the first release. Optional price and GST fields require explicit source validation before display or export.

## Acceptance

Complete the speech milestone only after actual uploaded recordings succeed, the 50-recording consented dataset is evaluated, buyer-language results and failures are documented, actual permitted catalogue data is used in private testing, ambiguous lines require review, usage is reconciled, and relevant automated tests pass. Synthetic data can be used for the public demo when clearly labelled. Confirm a material improvement over manual entry using operator correction timing. [Benchmark measures and proposed gates](docs/benchmark/SPEECH_BENCHMARK.md)
