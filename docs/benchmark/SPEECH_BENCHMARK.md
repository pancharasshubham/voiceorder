# VoiceOrder speech benchmark

Status as of December 3, 2026. Protocol defined. Dataset, authenticated API run and observed results are pending. The benchmark measures the selected OpenAI pipeline on actual FMCG orders.

## Dataset and protocol

- Collect 50 consented orders from multiple speakers, aiming for 12 primarily Marathi, 12 primarily Hindi, 12 Hinglish and 14 with substantial other regional-English code-switching, including Marathi-English. Tag language mix, recording channel, speaker ID, transcript length, noise, brand aliases, numeric expressions, pack variants, order-line count and ambiguities. Include noisy, rapid, and overlapping speech where consent covers everyone audible.
- Keep 30 development recordings and 20 holdout recordings, with at least five holdout recordings per primary cohort. Split by speaker where practical and disclose dependencies or small cohorts. Use the development set to tune normalizers and compare hints within the same provider and model. Freeze the holdout and record model, hint policy, catalogue snapshot and rejection rules before evaluation.
- Use a restricted manifest with recording ID, consent reference, permitted retention, cohort, audio hash, duration, context tags, expected transcript and order references. Have one transcriber and a distributor operator verify independently, then adjudicate differences. Store the verified verbatim transcript separately from the manually resolved order. For every expected line record original evidence, canonical SKU or deliberate unresolved state, decimal quantity, sale unit, pack size and package unit. Mark spoken ambiguity as ambiguous even when the operator later learns the answer elsewhere.
- Use a permitted, versioned catalogue. Keep audio, text, catalogue and per-item results outside Git. Publish aggregates, methodology, qualitative findings and synthetic examples. Preserve raw transcript scoring and document any normalization separately, especially Unicode, script changes, digits, punctuation and transliteration.

## Metrics and acceptance proposals

| Metric | Measurement |
| --- | --- |
| Word error rate | Compute word substitutions plus deletions plus insertions divided by reference words. Report micro-average and each cohort. Report strict Unicode-preserving scoring first and separately label any script-normalized diagnostic. |
| Product, quantity, unit and pack-size accuracy | Deterministically align predicted and reference lines per recording, preserving repeated mentions. Report correct over reference lines for each field and report extra predicted lines separately. Report both abstentions and wrong matches. Normalize quantities via explicit catalogue conversion only. |
| Complete-line accuracy | Count a line correct only when product, quantity, sale unit and pack size match the ground truth. Report correct over expected, precision over predicted, F1 and percentage of exact orders. Unknown products and invented or extra lines remain visible. For deliberately ambiguous lines, report safe review routing separately. |
| Latency and operator correction | Measure end-to-end and per-stage latency with p50 and p95, sample size and failure rate. Compare review plus correction from upload through confirmation against manual listen-and-enter. Counterbalance paired workflow order and report median time and final error counts. |
| Cost per recording | Record audio minutes, billed token usage and provider attempts, estimates, unknown outcomes and total cost by stage. Report mean and p95 estimated cost with currency, rate date and assumptions. Reconcile with provider reports when available. |

Proposed pilot gate for founder review is at least 90% complete-line recall on resolvable holdout lines, zero ambiguous lines silently resolved to a wrong SKU, and at least 25% faster median total handling with no increase in final errors. Report language-specific gaps even if an aggregate meets its target. Every line still goes through human confirmation. Where the sample is small, describe confidence limits and avoid generalizing to all sellers, accents or audio conditions.

## Results

| Measure | Result |
| --- | --- |
| Consented inputs and verified ground truth | Pending |
| Transcription and language results | Pending |
| Product, quantity, unit, pack and full-line results | Pending |
| Latency, correction time and processing cost | Pending |

Likely failure modes to investigate include brand homophones, transliteration, numerals, mixed units, catalogues with similar pack variants, background speech, disfluencies, and hints producing terms the speaker did not say. Record actual observed limitations and effect sizes after the run. [Testing](../../TESTING.md) · [Data handling](../../SECURITY.md)
