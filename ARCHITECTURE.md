# VoiceOrder architecture

## Deployable and module boundaries

Use React, Vite and strict TypeScript for the mobile-first UI, with Tailwind and shadcn/ui when the UI milestone needs them. Express and TypeScript own auth checks, upload processing, OpenAI calls, catalogue matching and order actions. Supabase Auth, PostgreSQL and a private Storage bucket provide identity, persistence and audio storage. Serve the built frontend from Express for the first deployment. This is a proposal to use a single origin and avoid a separate frontend deployment. Use versioned SQL migrations and authenticated Supabase requests with row-level security. Defer Prisma until a concrete need justifies a second data access path.

```mermaid
flowchart LR
  O[Distributor operator] --> W[React PWA and Express API]
  W --> A[Supabase Auth]
  W --> D[(Postgres and private audio storage)]
  W --> S[OpenAI file transcription]
  W --> E[OpenAI structured extraction]
  E --> M[Catalogue matching and review]
  M --> C[Operator confirmation]
  C --> X[JSON CSV and demo acknowledgment]
```

## OpenAI configuration and verified API

Official sources checked December 3, 2026. Availability for the project's actual API account still requires an authenticated smoke test.

| Item | Decision or verified documentation |
| --- | --- |
| File transcription | `POST https://api.openai.com/v1/audio/transcriptions`, multipart form, `gpt-transcribe`, JSON response with transcript text. The model page lists US$0.0045 per audio minute. The older GPT-4o transcription models and Whisper have a documented February 26, 2027 shutdown. [File guide](https://developers.openai.com/api/docs/guides/speech-to-text) · [Model and pricing](https://developers.openai.com/api/docs/models/gpt-transcribe) · [Deprecations](https://developers.openai.com/api/docs/deprecations) |
| Formats and limits | Provider limit 25 MB. Documented accepted formats are FLAC, MP3, MP4, MPEG, MPGA, M4A, Ogg, WAV and WebM. Validate type and decoded duration locally. Test real WhatsApp-exported Ogg/Opus and record browser audio using negotiated supported formats. A filename or browser MIME claim is insufficient evidence. [Transcriptions API](https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create) |
| Vocabulary and languages | `gpt-transcribe` supports `prompt`, `keywords` and `languages`. Use multipart array fields `keywords[]` and `languages[]`; the modern model uses plural `languages` in place of `language`. Start with no hints. Compare relevant small hint lists on development recordings, then freeze the configuration for holdout. The docs describe multilingual and code-switching support. Accuracy for `mr`, `hi` and `en` recordings and overlapping speech remains an empirical question. Provider log probabilities are unavailable for this model. [Prompting and language hints](https://developers.openai.com/api/docs/guides/speech-to-text) · [Transcription fields](https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create) |
| Structured extraction | Start with configurable `gpt-5-mini` on the Responses API with strict JSON Schema and `store: false`. The listed standard rates are US$0.25/million uncached input tokens and US$2/million output tokens. Treat refusals, incomplete responses and schema failures as explicit review or recoverable processing states. [Model and pricing](https://developers.openai.com/api/docs/models/gpt-5-mini) · [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) · [Data controls](https://developers.openai.com/api/docs/guides/your-data) |

The adapter exposes `transcribe(audio, options)`, `getProviderName()` and `getCapabilities()`. Its output carries the unmodified transcript, detected languages when present, sanitized request metadata and optional normalized usage. `OpenAISpeechProvider` uses Node's native `fetch` and multipart `FormData` for one direct request. It replaces the original filename in the multipart request and converts transport errors to application error categories. It expects a recording preflighted by the server. It checks byte size, duration metadata and filename extension as a second boundary. Actual codec detection, the ledger and retries belong to the upload and processing layers. Keep the default model and supported options tied to capabilities. Changing a model requires a small compatibility and cost check.

## Draft, matching and confirmation

1. Validate the operator, retailer, format, duration, and remaining budget. Create or retrieve the same workspace-scoped processing attempt using a client key and a trusted hash of its intended input. Reject reusing a key for different input. Use a private audio object key scoped to the workspace and request.
2. Transcribe and save the original result. Pass the transcript as untrusted input to the extraction model. The extraction schema contains mentions, nullable quantities and units, pack-size text, original evidence snippets and warnings. Application code verifies evidence belongs to the transcript. Extracted lines carry no authoritative SKU, price, availability or tax.
3. Normalize Devanagari and Latin spellings and digits while preserving original text. Apply exact product, alias, and brand matches first. Rank fuzzy candidates for review within compatible packaging. Multiple plausible packs or a missing unit require a decision. Derive base quantities from validated catalogue conversions only. A `case` and a `piece` remain different sale units even when their product name matches.
4. Confirm all reviewed lines in one PostgreSQL transaction. Derive workspace and operator from a verified session. Revalidate catalogue state, allowable decimals and catalogue version. Lock the draft, require its expected version and enforce one confirmed order per draft. Preserve suggestions separately from the immutable confirmation snapshot.
5. Export an authorized confirmed order or hand it to the local demo adapter. Persist a unique dispatch key per order and destination. Transcription success alone cannot confirm or dispatch an order.

## Proposed data and HTTP shape

Core tables are `workspaces`, `memberships`, `retailers`, `catalogue_products`, `catalogue_aliases`, `catalogue_packs`, `order_drafts`, `draft_suggestions`, `processing_attempts`, `confirmed_orders`, `confirmed_lines` and `export_receipts`. Foreign keys include workspace boundaries where records reference one another. Index by workspace and current status, and enforce unique SKU, idempotency key, and confirmed order per draft. Use SQL transactions for claim, confirmation and budget reservation.

The proposed catalogue separates product identity from sale packaging. A product has `sku`, `name`, `brand`, `category` and `active`. An alias carries original text, a normalized search key and an optional language code. A packaging record holds decimal `packSize`, `packUnit`, `saleUnit` and optional positive whole `unitsPerCase`. Qualify rows and packaging keys by workspace. Preserve non-unique alias collisions for human review. Validated price in paise and GST can be added later with source and effective date. Ask for a private sample with at least one SKU sold in more than one pack or sale unit before writing the migration.

| Route | Purpose |
| --- | --- |
| `POST /api/drafts` and `POST /api/drafts/:id/audio` | Create or reuse a draft and attach a validated audio object |
| `POST /api/drafts/:id/process` and `GET /api/drafts/:id` | Claim a processing attempt, run bounded stages, read current state and results |
| `POST /api/drafts/:id/confirm` | Confirm corrected lines by draft version and idempotency key |
| `GET /api/orders/:id/export?format=json` or `format=csv` | Read an authorized confirmed version as an attachment |

Start with a bounded request-driven pipeline. Persist stage results, claim attempts with an expiring lease and fencing token, and test recovery. A paused or expired attempt can resume from its last committed stage. Do not retry an ambiguous provider timeout automatically if that could cause another charge. For eligible transient errors use one controlled retry with capped exponential jitter and respect provider reset hints. Record each request and assumed usage in a shared budget ledger. Protect against a late attempt overwriting a later result. Rate limits and app-wide usage enforcement run on the server. [OpenAI rate limits](https://developers.openai.com/api/docs/guides/rate-limits)
