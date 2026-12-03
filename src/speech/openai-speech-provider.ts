import { SpeechError, type SpeechCapabilities, type SpeechProvider, type SpeechRecording, type SpeechUsage, type Transcription, type TranscriptionOptions } from './speech-provider.ts';

const transcriptionUrl = 'https://api.openai.com/v1/audio/transcriptions';
const fileExtensions = ['flac', 'mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'ogg', 'wav', 'webm'] as const;
const providerSizeLimit = 25_000_000;

interface OpenAISpeechConfig {
  apiKey: string;
  model?: string;
  maxBytes?: number;
  maxDurationSeconds?: number;
  timeoutMs?: number;
}

export class OpenAISpeechProvider implements SpeechProvider {
  readonly #apiKey: string;
  readonly #model: string;
  readonly #maxBytes: number;
  readonly #maxDurationSeconds: number;
  readonly #timeoutMs: number;
  readonly #fetch: typeof fetch;

  constructor(config: OpenAISpeechConfig, transport: typeof fetch = fetch) {
    this.#apiKey = config.apiKey.trim();
    this.#model = config.model?.trim() ?? 'gpt-transcribe';
    this.#maxBytes = config.maxBytes ?? 8 * 1024 * 1024;
    this.#maxDurationSeconds = config.maxDurationSeconds ?? 90;
    this.#timeoutMs = config.timeoutMs ?? 30_000;
    this.#fetch = transport;

    if (!this.#apiKey || !/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(this.#model)) {
      throw new TypeError('OpenAI speech requires a server API key and valid model ID.');
    }
    if (!isPositiveInteger(this.#maxBytes) || this.#maxBytes > providerSizeLimit
      || !isPositiveInteger(this.#maxDurationSeconds) || !isPositiveInteger(this.#timeoutMs) || this.#timeoutMs > 120_000) {
      throw new RangeError('OpenAI speech requires valid upload, duration and timeout limits.');
    }
  }

  getProviderName(): string {
    return 'openai';
  }

  getCapabilities(): SpeechCapabilities {
    return {
      fileExtensions: [...fileExtensions],
      maxBytes: this.#maxBytes,
      maxDurationSeconds: this.#maxDurationSeconds,
      supportsContextHints: this.#model === 'gpt-transcribe',
    };
  }

  async transcribe(recording: SpeechRecording, options: TranscriptionOptions = {}): Promise<Transcription> {
    if (options.signal?.aborted) {
      throw new SpeechError('cancelled', 'Transcription was cancelled before dispatch.', { upstreamOutcome: 'not_sent' });
    }
    const { file, durationSeconds } = recording;
    if (file.size === 0 || file.size > this.#maxBytes || !Number.isFinite(durationSeconds)
      || durationSeconds <= 0 || durationSeconds > this.#maxDurationSeconds) {
      throw new SpeechError('invalid_audio', 'The recording is empty or outside the configured size or duration limits.', { upstreamOutcome: 'not_sent' });
    }
    const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1].toLowerCase();
    if (!fileExtensions.some((supported) => supported === extension)) {
      throw new SpeechError('unsupported_audio', 'The filename does not identify a supported audio container.', { upstreamOutcome: 'not_sent' });
    }

    const body = new FormData();
    body.set('file', file, `recording.${extension}`);
    body.set('model', this.#model);
    body.set('response_format', 'json');
    addHints(body, options, this.getCapabilities().supportsContextHints);

    const deadline = AbortSignal.timeout(this.#timeoutMs);
    const signal = options.signal ? AbortSignal.any([options.signal, deadline]) : deadline;
    let details: { upstreamOutcome: 'unknown'; requestId?: string } = { upstreamOutcome: 'unknown' };
    try {
      const response = await this.#fetch(transcriptionUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.#apiKey}` },
        body,
        signal,
        redirect: 'error',
      });
      const header = response.headers.get('x-request-id');
      const requestId = header && /^[a-z0-9_-]{1,128}$/i.test(header) ? header : null;
      details = requestId ? { ...details, requestId } : details;
      if (!response.ok) {
        const status = response.status;
        await response.body?.cancel();
        if (status === 429) {
          const retryAfterMs = parseRetryAfter(response.headers.get('retry-after'));
          throw new SpeechError('rate_limited', 'OpenAI limited transcription requests.', { ...details, status, retryAfterMs, upstreamOutcome: 'rejected' });
        }
        if (status === 408 || status >= 500) {
          throw new SpeechError('unavailable', 'OpenAI could not confirm the transcription.', { ...details, status });
        }
        throw new SpeechError('provider_rejected', 'OpenAI rejected the transcription request.', { ...details, status, upstreamOutcome: 'rejected' });
      }

      const payload: unknown = await response.json();
      if (!isRecord(payload) || typeof payload.text !== 'string') {
        throw new SpeechError('invalid_response', 'OpenAI returned an invalid transcription response.', details);
      }
      return {
        text: payload.text,
        detectedLanguages: readLanguages(payload.languages),
        model: this.#model,
        requestId,
        usage: readUsage(payload.usage),
      };
    } catch (error) {
      if (error instanceof SpeechError) throw error;
      if (options.signal?.aborted) throw new SpeechError('cancelled', 'Transcription was cancelled.', details);
      if (deadline.aborted) throw new SpeechError('timeout', 'Transcription timed out.', details);
      if (error instanceof SyntaxError || error instanceof InvalidProviderData) {
        throw new SpeechError('invalid_response', 'OpenAI returned an invalid transcription response.', details);
      }
      throw new SpeechError('unavailable', 'A network error prevented confirming the transcription.', details);
    }
  }
}

function addHints(body: FormData, options: TranscriptionOptions, supported: boolean): void {
  const prompt = options.prompt?.trim();
  const keywords = options.keywords ?? [];
  const languages = options.languages ?? [];
  if (!prompt && keywords.length === 0 && languages.length === 0) return;

  if (!supported || (prompt?.length ?? 0) > 1500 || keywords.length > 40 || languages.length > 8
    || keywords.some((term) => !term.trim() || term.length > 120 || /[<>\r\n]/.test(term))
    || languages.some((language) => !/^[a-z]{2}$/.test(language))) {
    throw new SpeechError('invalid_options', 'One or more transcription hints exceed the application limits or are unsupported.', { upstreamOutcome: 'not_sent' });
  }
  if (prompt) body.set('prompt', prompt);
  for (const keyword of new Set(keywords.map((term) => term.trim()))) body.append('keywords[]', keyword);
  for (const language of new Set(languages)) body.append('languages[]', language);
}

class InvalidProviderData extends Error {}

function readLanguages(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new InvalidProviderData();
  return value.map((language: unknown) => {
    if (!isRecord(language) || typeof language.code !== 'string' || !/^[a-z]{2}$/i.test(language.code)) throw new InvalidProviderData();
    return language.code.toLowerCase();
  });
}

function readUsage(value: unknown): SpeechUsage | null {
  if (value === undefined) return null;
  if (!isRecord(value)) throw new InvalidProviderData();
  if (value.type === 'duration' && typeof value.seconds === 'number' && Number.isFinite(value.seconds) && value.seconds >= 0) {
    return { type: 'duration', seconds: value.seconds };
  }
  if (value.type === 'tokens' && isCount(value.input_tokens) && isCount(value.output_tokens)) {
    const parts = value.input_token_details;
    if (parts !== undefined && !isRecord(parts)) throw new InvalidProviderData();
    const audioInputTokens = parts?.audio_tokens ?? null;
    const textInputTokens = parts?.text_tokens ?? null;
    if ((audioInputTokens !== null && !isCount(audioInputTokens)) || (textInputTokens !== null && !isCount(textInputTokens))) {
      throw new InvalidProviderData();
    }
    return {
      type: 'tokens',
      inputTokens: value.input_tokens,
      outputTokens: value.output_tokens,
      audioInputTokens,
      textInputTokens,
    };
  }
  throw new InvalidProviderData();
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const milliseconds = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return Number.isSafeInteger(milliseconds) ? Math.max(0, milliseconds) : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}
