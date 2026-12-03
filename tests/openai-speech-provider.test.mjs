import assert from 'node:assert/strict';
import test from 'node:test';
import { OpenAISpeechProvider } from '../src/speech/openai-speech-provider.ts';
import { SpeechError } from '../src/speech/speech-provider.ts';

const testKey = 'dummy-key-for-local-testing';
const recording = {
  // Synthetic bytes exercise multipart serialization only.
  file: new File(['test fixture'], 'private-name.ogg', { type: 'audio/ogg' }),
  durationSeconds: 2.5,
};

function provider(transport, config = {}) {
  return new OpenAISpeechProvider({ apiKey: testKey, ...config }, transport);
}

test('builds a direct multipart request and preserves the original transcript', async () => {
  const transcript = '  दोन केस of brand, एक packet  ';
  const adapter = provider(async (url, init) => {
    const request = new Request(url, init);
    assert.equal(request.url, 'https://api.openai.com/v1/audio/transcriptions');
    assert.equal(request.method, 'POST');
    assert.equal(request.headers.get('authorization'), `Bearer ${testKey}`);
    assert.equal(request.redirect, 'error');
    const body = await request.formData();
    const file = body.get('file');
    assert.equal(file.name, 'recording.ogg');
    assert.equal(file.type, 'audio/ogg');
    assert.equal(await file.text(), 'test fixture');
    assert.equal(body.get('model'), 'gpt-transcribe');
    assert.equal(body.get('response_format'), 'json');
    assert.equal(body.get('prompt'), 'FMCG order');
    assert.deepEqual(body.getAll('keywords[]'), ['ब्रँड', 'brand']);
    assert.deepEqual(body.getAll('languages[]'), ['mr', 'hi', 'en']);
    assert.equal(body.has('language'), false);
    return Response.json({ text: transcript, languages: [{ code: 'mr' }, { code: 'en' }], usage: { type: 'duration', seconds: 2.5 } }, {
      headers: { 'x-request-id': 'req_test' },
    });
  });
  assert.equal(adapter.getProviderName(), 'openai');
  assert.equal(adapter.getCapabilities().supportsContextHints, true);
  assert.deepEqual(await adapter.transcribe(recording, {
    prompt: 'FMCG order', keywords: ['ब्रँड', 'brand', 'brand'], languages: ['mr', 'hi', 'en'],
  }), {
    text: transcript, detectedLanguages: ['mr', 'en'], model: 'gpt-transcribe', requestId: 'req_test',
    usage: { type: 'duration', seconds: 2.5 },
  });
});

test('maps token usage and preserves a legitimately empty transcript', async () => {
  const adapter = provider(async () => Response.json({ text: '', usage: {
    type: 'tokens', input_tokens: 20, output_tokens: 0, input_token_details: { audio_tokens: 18, text_tokens: 2 },
  } }));
  assert.deepEqual(await adapter.transcribe(recording), {
    text: '', detectedLanguages: [], model: 'gpt-transcribe', requestId: null,
    usage: { type: 'tokens', inputTokens: 20, outputTokens: 0, audioInputTokens: 18, textInputTokens: 2 },
  });
});

test('reports missing billing usage and respects a configured model', async () => {
  const adapter = provider(async (_url, init) => {
    assert.equal(init.body.get('model'), 'configured-model');
    assert.equal(init.body.has('languages[]'), false);
    return Response.json({ text: 'a line' });
  }, { model: 'configured-model' });
  assert.equal((await adapter.transcribe(recording)).usage, null);
  await assert.rejects(adapter.transcribe(recording, { languages: ['mr'] }), { code: 'invalid_options' });
});

test('rejects bad inputs before dispatch', async () => {
  const adapter = provider(async () => assert.fail('Transport should not run.'));
  await assert.rejects(adapter.transcribe({ ...recording, durationSeconds: 91 }), { code: 'invalid_audio' });
  await assert.rejects(adapter.transcribe({ ...recording, file: new File([], 'empty.ogg') }), { code: 'invalid_audio' });
  await assert.rejects(adapter.transcribe({ ...recording, file: new File(['fixture'], 'audio.opus') }), { code: 'unsupported_audio' });
  await assert.rejects(adapter.transcribe(recording, { keywords: ['two\nlines'] }), { code: 'invalid_options' });
  await assert.rejects(adapter.transcribe(recording, { signal: AbortSignal.abort() }), (error) => {
    return error.code === 'cancelled' && error.details.upstreamOutcome === 'not_sent';
  });
  const bounded = provider(async () => assert.fail('Transport should not run.'), { maxBytes: 1 });
  await assert.rejects(bounded.transcribe(recording), { code: 'invalid_audio' });
});

test('surfaces a rate limit once and drops sensitive error bodies', async () => {
  let attempts = 0;
  const adapter = provider(async () => {
    attempts += 1;
    return new Response('private data in upstream error', {
      status: 429, headers: { 'retry-after': '3', 'x-request-id': 'req_limited' },
    });
  });
  await assert.rejects(adapter.transcribe(recording), (error) => {
    assert.ok(error instanceof SpeechError);
    assert.equal(error.code, 'rate_limited');
    assert.deepEqual(error.details, { upstreamOutcome: 'rejected', requestId: 'req_limited', status: 429, retryAfterMs: 3000 });
    assert.doesNotMatch(error.message, /private data/);
    return true;
  });
  assert.equal(attempts, 1);
});

test('separates a rejection from a transient error of unknown outcome', async () => {
  for (const [status, code, upstreamOutcome] of [
    [401, 'provider_rejected', 'rejected'], [503, 'unavailable', 'unknown'], [408, 'unavailable', 'unknown'],
  ]) {
    const adapter = provider(async () => new Response(null, { status }));
    await assert.rejects(adapter.transcribe(recording), (error) => {
      return error.code === code && error.details.status === status && error.details.upstreamOutcome === upstreamOutcome;
    });
  }
});

test('classifies timeout, cancellation and network failures without a retry', async () => {
  const waitingTransport = (_url, { signal }) => new Promise((_resolve, reject) => {
    const keepAlive = setTimeout(() => reject(new Error('Test did not receive abort.')), 2000);
    signal.addEventListener('abort', () => {
      clearTimeout(keepAlive);
      reject(signal.reason);
    }, { once: true });
  });
  await assert.rejects(provider(waitingTransport, { timeoutMs: 5 }).transcribe(recording), { code: 'timeout' });
  const controller = new AbortController();
  const pending = provider(waitingTransport).transcribe(recording, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { code: 'cancelled' });
  const failed = provider(async () => { throw new Error('Private details should stay outside the error.'); });
  await assert.rejects(failed.transcribe(recording), (error) => {
    return error.code === 'unavailable' && !error.message.includes('Private details');
  });
});

test('rejects malformed JSON, transcript, language and usage results', async () => {
  for (const response of [new Response('{'), Response.json({ text: 42 }), Response.json({ text: 'x', languages: ['mr'] }),
    Response.json({ text: 'x', usage: { type: 'duration', seconds: -1 } })]) {
    const adapter = provider(async () => response);
    await assert.rejects(adapter.transcribe(recording), (error) => {
      return error.code === 'invalid_response' && error.details.upstreamOutcome === 'unknown';
    });
  }
});
