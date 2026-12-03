export interface SpeechRecording {
  file: File;
  // Set by server-side media inspection before dispatch.
  durationSeconds: number;
}

export interface TranscriptionOptions {
  prompt?: string;
  keywords?: readonly string[];
  languages?: readonly string[];
  signal?: AbortSignal;
}

export interface SpeechCapabilities {
  fileExtensions: readonly string[];
  maxBytes: number;
  maxDurationSeconds: number;
  supportsContextHints: boolean;
}

export type SpeechUsage =
  | { type: 'duration'; seconds: number }
  | { type: 'tokens'; inputTokens: number; outputTokens: number; audioInputTokens: number | null; textInputTokens: number | null };

export interface Transcription {
  text: string;
  detectedLanguages: readonly string[];
  model: string;
  requestId: string | null;
  usage: SpeechUsage | null;
}

export interface SpeechProvider {
  getProviderName(): string;
  getCapabilities(): SpeechCapabilities;
  transcribe(recording: SpeechRecording, options?: TranscriptionOptions): Promise<Transcription>;
}

type SpeechFailure = 'invalid_audio' | 'unsupported_audio' | 'invalid_options' | 'cancelled' | 'timeout'
  | 'unavailable' | 'rate_limited' | 'provider_rejected' | 'invalid_response';

interface FailureDetails {
  upstreamOutcome: 'not_sent' | 'rejected' | 'unknown';
  status?: number;
  retryAfterMs?: number;
  requestId?: string;
}

export class SpeechError extends Error {
  readonly code: SpeechFailure;
  readonly details: Readonly<FailureDetails>;

  constructor(code: SpeechFailure, message: string, details: FailureDetails) {
    super(message);
    this.name = 'SpeechError';
    this.code = code;
    this.details = details;
  }
}
