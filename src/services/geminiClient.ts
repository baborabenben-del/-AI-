import { GENERATION_MODES } from '../data/musicCatalog';
import type { GenerationModeId } from '../data/musicCatalog';
import { getAuthIdToken } from '../lib/firebase';

export interface GeminiRequestOptions {
  prompt: string;
  systemInstruction?: string;
  mode: GenerationModeId;
  fast?: boolean;
  skipModeDirective?: boolean;
  maxOutputTokens?: number;
  expectJson?: boolean;
  jsonSchema?: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface GeminiStreamOptions extends GeminiRequestOptions {
  onDelta: (delta: string, accumulated: string) => void;
  onReset?: () => void;
}

export interface KeyPoolStatus {
  poolSize: number;
  availableCount: number;
  autoFailoverEnabled: boolean;
}

interface GeminiResponsePayload {
  text?: string;
  error?: string;
}

interface GeminiStreamEvent {
  delta?: string;
  done?: boolean;
  reset?: boolean;
  error?: string;
}

function buildCombinedSystem(
  mode: GenerationModeId,
  systemInstruction?: string,
  skipModeDirective?: boolean,
): string | undefined {
  if (skipModeDirective) {
    return systemInstruction;
  }
  const modeMeta =
    GENERATION_MODES.find((m) => m.id === mode) ?? GENERATION_MODES[0];
  return systemInstruction
    ? `${modeMeta.systemDirective}\n\n${systemInstruction}`
    : modeMeta.systemDirective;
}

async function safeFetch(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error('មិនអាចភ្ជាប់ទៅកាន់ Server បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ឬសាកល្បងម្តងទៀត។');
  }
}

async function authenticatedFetch(
  url: string,
  init: RequestInit,
): Promise<Response> {
  const token = await getAuthIdToken(false);
  if (!token) {
    throw new Error('សូម Sign in ជាមួយ Google ជាមុនសិន ដើម្បីប្រើប្រាស់ AI។');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);

  let response = await safeFetch(url, { ...init, headers });

  if (response.status === 401) {
    const refreshed = await getAuthIdToken(true);
    if (refreshed) {
      headers.set('Authorization', `Bearer ${refreshed}`);
      response = await safeFetch(url, { ...init, headers });
    }
  }

  return response;
}

export async function fetchKeyPoolStatus(): Promise<KeyPoolStatus> {
  const response = await authenticatedFetch('/api/keys/status', {
    method: 'GET',
  });
  let payload: Partial<KeyPoolStatus> & { error?: string } = {};
  try {
    payload = (await response.json()) as Partial<KeyPoolStatus> & { error?: string };
  } catch {
    // Ignore non-JSON error body
  }
  if (!response.ok) {
    throw new Error(
      payload.error || `មិនអាចពិនិត្យស្ថានភាព API Key បានទេ (HTTP ${response.status})។`,
    );
  }
  return {
    poolSize: Number(payload.poolSize ?? 0),
    availableCount: Number(payload.availableCount ?? 0),
    autoFailoverEnabled: Boolean(payload.autoFailoverEnabled),
  };
}

export async function generateWithGemini(
  options: GeminiRequestOptions,
): Promise<string> {
  const response = await authenticatedFetch('/api/gemini/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: options.signal,
    body: JSON.stringify({
      prompt: options.prompt,
      systemInstruction: buildCombinedSystem(
        options.mode,
        options.systemInstruction,
        options.skipModeDirective,
      ),
      mode: options.mode,
      fast: options.fast === true,
      maxOutputTokens: options.maxOutputTokens,
      expectJson: options.expectJson ?? false,
      jsonSchema: options.jsonSchema,
    }),
  });

  let payload: GeminiResponsePayload = {};
  try {
    payload = (await response.json()) as GeminiResponsePayload;
  } catch {
    // Non-JSON error body from proxy/network
  }

  if (!response.ok) {
    throw new Error(
      payload.error || `មិនអាចភ្ជាប់ទៅសេវាកម្ម AI បានទេ (HTTP ${response.status})។`,
    );
  }

  if (!payload.text) {
    throw new Error('មិនទទួលបានលទ្ធផលអត្ថបទពី AI ទេ។ សូមព្យាយាមម្តងទៀត។');
  }

  return payload.text;
}

export async function streamWithGemini(
  options: GeminiStreamOptions,
): Promise<string> {
  const response = await authenticatedFetch('/api/gemini/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: options.signal,
    body: JSON.stringify({
      prompt: options.prompt,
      systemInstruction: buildCombinedSystem(
        options.mode,
        options.systemInstruction,
        options.skipModeDirective,
      ),
      mode: options.mode,
      fast: options.fast === true,
      maxOutputTokens: options.maxOutputTokens,
    }),
  });

  if (!response.ok) {
    let payload: GeminiResponsePayload = {};
    try {
      payload = (await response.json()) as GeminiResponsePayload;
    } catch {
      // Ignore non-JSON body
    }
    throw new Error(
      payload.error || `មិនអាចភ្ជាប់ទៅសេវាកម្ម AI បានទេ (HTTP ${response.status})។`,
    );
  }

  if (!response.body) {
    throw new Error('កម្មវិធីរុករកមិនគាំទ្រការបង្ហាញលទ្ធផលផ្ទាល់ (streaming) ទេ។');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';
  let sawDone = false;

  const processFrame = (frame: string): boolean => {
    const dataLines = frame
      .split(/\r?\n/)
      .filter((entry) => entry.startsWith('data:'))
      .map((entry) => entry.slice(5).trim());
    if (dataLines.length === 0) return false;

    const rawJson = dataLines.join('\n');
    if (!rawJson) return false;

    let parsed: GeminiStreamEvent;
    try {
      parsed = JSON.parse(rawJson) as GeminiStreamEvent;
    } catch {
      return false;
    }

    if (parsed.error) {
      throw new Error(parsed.error);
    }
    if (parsed.reset) {
      accumulated = '';
      options.onReset?.();
    }
    if (parsed.delta) {
      accumulated += parsed.delta;
      options.onDelta(parsed.delta, accumulated);
    }
    if (parsed.done) {
      sawDone = true;
      return true;
    }
    return false;
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        if (processFrame(frame)) {
          return accumulated;
        }
      }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const frame of buffer.split(/\r?\n\r?\n/)) {
        if (processFrame(frame)) {
          return accumulated;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (!sawDone) {
    throw new Error('ការតភ្ជាប់ត្រូវបានផ្តាច់មុនពេលទំនុកច្រៀងបង្កើតចប់។ សូមព្យាយាមម្តងទៀត។');
  }

  if (!accumulated.trim()) {
    throw new Error('មិនទទួលបានលទ្ធផលអត្ថបទពី AI ទេ។ សូមព្យាយាមម្តងទៀត។');
  }

  return accumulated;
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}
