import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadFirebaseProjectId(): string | null {
  try {
    const candidates = [
      path.resolve(__dirname, 'firebase-applet-config.json'),
      path.resolve(process.cwd(), 'firebase-applet-config.json'),
    ];
    const configPath = candidates.find((p) => fs.existsSync(p));
    if (!configPath) return null;
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    const id = typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
    if (!id || id === 'remixed-project-id') return null;
    return id;
  } catch {
    return null;
  }
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();
const adminApp = FIREBASE_PROJECT_ID
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: FIREBASE_PROJECT_ID })
  : null;
const adminAuth = adminApp ? getAuth(adminApp) : null;

interface AuthenticatedRequest extends Request {
  authUid?: string;
  authEmail?: string;
}

async function requireGoogleAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (!adminAuth) {
    res.status(503).json({
      error: 'មិនទាន់បានកំណត់ Firebase Authentication នៅលើ Server ទេ។',
    });
    return;
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'សូម Sign in ជាមួយ Google ជាមុនសិន។',
    });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      error: 'Token គណនីមិនត្រឹមត្រូវទេ។ សូម Sign in ម្តងទៀត។',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.uid || decoded.email_verified === false) {
      res.status(403).json({
        error: 'គណនី Google នេះមិនទាន់បានផ្ទៀងផ្ទាត់អ៊ីមែលទេ។',
      });
      return;
    }
    req.authUid = decoded.uid;
    req.authEmail = decoded.email;
    next();
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'unknown';
    console.error('Auth verification failed:', code);
    if (
      code.includes('internal-error') ||
      code.includes('network') ||
      code.includes('unavailable')
    ) {
      res.status(503).json({
        error: 'មិនអាចផ្ទៀងផ្ទាត់គណនី Google បានបណ្តោះអាសន្ន។ សូមព្យាយាមម្តងទៀត។',
      });
      return;
    }
    res.status(401).json({
      error: 'Session ផុតកំណត់ ឬមិនត្រឹមត្រូវ។ សូម Sign in ជាមួយ Google ម្តងទៀត។',
    });
  }
}

interface ModelRoute {
  model: string;
  thinkingLevel: 'minimal' | 'low' | 'medium';
}

const ROUTE_BY_MODE: Record<string, ModelRoute> = {
  flash: { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
  studio: { model: 'gemini-3.5-flash-lite', thinkingLevel: 'low' },
  ultra: { model: 'gemini-3.5-flash-lite', thinkingLevel: 'medium' },
};

interface GenerateBody {
  prompt?: unknown;
  systemInstruction?: unknown;
  mode?: unknown;
  expectJson?: unknown;
  jsonSchema?: unknown;
  fast?: unknown;
  maxOutputTokens?: unknown;
}

interface InteractionStreamEvent {
  event_type?: string;
  delta?: { type?: string; text?: string };
  error?: { message?: string; code?: string | number; status?: string };
  interaction?: {
    status?: string;
    error?: { message?: string; code?: string | number; status?: string };
  };
}

interface KeyEntry {
  apiKey: string;
  client: GoogleGenAI;
  cooldownUntil: number;
}

let keyPoolSignature = '';
let keyPool: KeyEntry[] = [];
let nextKeyIndex = 0;

function collectConfiguredKeys(): string[] {
  const rawValues: string[] = [];

  if (process.env.GEMINI_API_KEY) {
    rawValues.push(process.env.GEMINI_API_KEY);
  }
  if (process.env.GEMINI_API_KEYS) {
    rawValues.push(...process.env.GEMINI_API_KEYS.split(/[\s,;]+/));
  }
  for (let i = 2; i <= 10; i += 1) {
    const val = process.env[`GEMINI_API_KEY_${i}`];
    if (val) rawValues.push(val);
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of rawValues) {
    const cleaned = item.trim().replace(/^["']|["']$/g, '');
    if (!cleaned || cleaned === 'MY_GEMINI_API_KEY' || seen.has(cleaned)) continue;
    seen.add(cleaned);
    result.push(cleaned);
  }
  return result;
}

function syncKeyPool(): KeyEntry[] {
  const configured = collectConfiguredKeys();
  const signature = configured.join('\0');
  if (signature !== keyPoolSignature) {
    const existingByKey = new Map(keyPool.map((entry) => [entry.apiKey, entry]));
    keyPool = configured.map(
      (apiKey) =>
        existingByKey.get(apiKey) ?? {
          apiKey,
          client: new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          }),
          cooldownUntil: 0,
        },
    );
    keyPoolSignature = signature;
    nextKeyIndex = 0;
  }
  return keyPool;
}

function getOrderedCandidates(): KeyEntry[] {
  const pool = syncKeyPool();
  if (pool.length === 0) return [];

  const now = Date.now();
  const start = nextKeyIndex % pool.length;
  nextKeyIndex = (nextKeyIndex + 1) % pool.length;

  const healthy: KeyEntry[] = [];
  const cooling: KeyEntry[] = [];

  for (let offset = 0; offset < pool.length; offset += 1) {
    const entry = pool[(start + offset) % pool.length];
    if (entry.cooldownUntil <= now) {
      healthy.push(entry);
    } else {
      cooling.push(entry);
    }
  }

  cooling.sort((a, b) => a.cooldownUntil - b.cooldownUntil);
  return [...healthy, ...cooling];
}

function markKeyFailure(entry: KeyEntry, status: number, message: string) {
  const lower = message.toLowerCase();
  const now = Date.now();
  if (status === 400 && message.includes('API_KEY_INVALID')) {
    entry.cooldownUntil = now + 5 * 60 * 1000;
  } else if (status === 403) {
    entry.cooldownUntil = now + 5 * 60 * 1000;
  } else if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    entry.cooldownUntil = now + 60 * 1000;
  } else if (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable')
  ) {
    entry.cooldownUntil = now + 20 * 1000;
  }
}

function shouldFailoverKey(status: number, message = ''): boolean {
  if (
    status === 403 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  ) {
    return true;
  }
  if (status === 400 && message.includes('API_KEY_INVALID')) {
    return true;
  }
  const lower = message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('resource_exhausted') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('quota')
  );
}

function parseMaxOutputTokens(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  const rounded = Math.round(value);
  if (rounded <= 0) return undefined;
  return Math.min(8192, Math.max(64, rounded));
}

function resolveModelRoute(body: GenerateBody): ModelRoute {
  if (body.fast === true) {
    return ROUTE_BY_MODE.flash;
  }
  const modeKey = typeof body.mode === 'string' ? body.mode : 'flash';
  return ROUTE_BY_MODE[modeKey] ?? ROUTE_BY_MODE.flash;
}

function statusFromCode(code: unknown): number | null {
  if (typeof code === 'number' && code >= 400 && code < 600) {
    return code;
  }
  if (typeof code === 'string') {
    const normalized = code.toLowerCase();
    if (normalized.includes('invalid_argument')) return 400;
    if (normalized.includes('permission_denied') || normalized.includes('unauthenticated')) return 403;
    if (normalized.includes('resource_exhausted') || normalized.includes('rate_limit')) return 429;
    if (normalized.includes('unavailable') || normalized.includes('overloaded')) return 503;
    if (normalized.includes('deadline_exceeded') || normalized.includes('timeout')) return 504;
    if (normalized.includes('internal')) return 500;
  }
  return null;
}

function formatFriendlyError(status: number, rawMessage: string): string {
  if (rawMessage === 'NO_CONFIGURED_KEYS') {
    return 'មិនទាន់បានកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets ទេ។';
  }
  const lower = rawMessage.toLowerCase();
  if (status === 400 && rawMessage.includes('API_KEY_INVALID')) {
    return 'API Key មិនត្រឹមត្រូវទេ។ សូមពិនិត្យ GEMINI_API_KEY នៅក្នុង Settings > Secrets។';
  }
  if (status === 403) {
    return 'គ្មានសិទ្ធិប្រើប្រាស់ Gemini API ទេ។ សូមពិនិត្យ API Key នៅក្នុង Settings > Secrets។';
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return 'សំណើច្រើនពេក ឬអស់កូតាប្រើប្រាស់បណ្តោះអាសន្ន។ សូមរង់ចាំបន្តិចហើយព្យាយាមម្តងទៀត។';
  }
  if (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    lower.includes('high demand') ||
    lower.includes('service_unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable')
  ) {
    return 'ម៉ាស៊ីន AI កំពុងមមាញឹកខ្លាំងបណ្តោះអាសន្ន។ សូមរង់ចាំបន្តិចហើយព្យាយាមម្តងទៀត។';
  }
  if (lower.includes('incomplete') || lower.includes('interrupted')) {
    return 'ការបង្កើតត្រូវបានរំខានកណ្តាលទី។ សូមចុចបង្កើតម្តងទៀត។';
  }
  return rawMessage;
}

function extractErrorStatus(err: unknown): number {
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const direct = statusFromCode(record.status) ?? statusFromCode(record.code);
    if (direct !== null) return direct;
    if (record.error && typeof record.error === 'object') {
      const inner = record.error as Record<string, unknown>;
      const nested = statusFromCode(inner.code) ?? statusFromCode(inner.status);
      if (nested !== null) return nested;
    }
  }
  const msg = extractErrorMessage(err).toLowerCase();
  if (msg.includes('503') || msg.includes('high demand') || msg.includes('unavailable') || msg.includes('overloaded')) {
    return 503;
  }
  if (msg.includes('429') || msg.includes('resource_exhausted')) {
    return 429;
  }
  return 500;
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message) {
      return record.message;
    }
    if (record.error && typeof record.error === 'object') {
      const inner = record.error as Record<string, unknown>;
      if (typeof inner.message === 'string' && inner.message) {
        return inner.message;
      }
    }
  }
  return 'មិនអាចភ្ជាប់ទៅសេវាកម្ម Gemini AI បានទេ។';
}

function isRetryableStatus(status: number, message = ''): boolean {
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const lower = message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('resource_exhausted') ||
    lower.includes('deadline_exceeded')
  );
}

async function runInteractionAcrossKeys(
  params: Parameters<GoogleGenAI['interactions']['create']>[0],
) {
  const candidates = getOrderedCandidates();
  if (candidates.length === 0) {
    throw new Error('NO_CONFIGURED_KEYS');
  }

  let lastErr: unknown = null;
  const maxAttempts = Math.max(candidates.length, 2);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const entry = candidates[attempt % candidates.length];
    try {
      const result = await entry.client.interactions.create(params);
      entry.cooldownUntil = 0;
      return result;
    } catch (err) {
      lastErr = err;
      const status = extractErrorStatus(err);
      const message = extractErrorMessage(err);
      const isPermanentKeyErr =
        (status === 400 && message.includes('API_KEY_INVALID')) || status === 403;
      if (isPermanentKeyErr && candidates.length === 1) {
        throw err;
      }
      if (!shouldFailoverKey(status, message)) {
        throw err;
      }
      markKeyFailure(entry, status, message);
      const hasMoreAttempts = attempt + 1 < maxAttempts;
      if (!hasMoreAttempts) {
        throw err;
      }
      const delayMs = candidates.length > 1 && attempt + 1 < candidates.length ? 150 : Math.pow(2, attempt) * 600;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const pool = syncKeyPool();
    res.json({
      ok: true,
      authReady: Boolean(adminAuth),
      keysConfigured: pool.length > 0,
    });
  });

  app.get('/api/keys/status', requireGoogleAuth, (_req: AuthenticatedRequest, res: Response) => {
    const pool = syncKeyPool();
    const now = Date.now();
    const availableCount = pool.filter((entry) => entry.cooldownUntil <= now).length;
    res.json({
      poolSize: pool.length,
      availableCount,
      autoFailoverEnabled: pool.length > 1,
    });
  });

  app.post('/api/gemini/generate', requireGoogleAuth, async (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body ?? {}) as GenerateBody;

    if (typeof body.prompt !== 'string' || !body.prompt.trim()) {
      res.status(400).json({ error: 'សូមបញ្ចូលព័ត៌មានបញ្ជា (prompt) មុនពេលបង្កើត។' });
      return;
    }

    if (body.prompt.length > 24000) {
      res.status(400).json({ error: 'អត្ថបទបញ្ចូលវែងពេក។ សូមកាត់បន្ថយប្រវែងហើយព្យាយាមម្តងទៀត។' });
      return;
    }

    const systemInstruction =
      typeof body.systemInstruction === 'string' && body.systemInstruction.trim()
        ? body.systemInstruction.slice(0, 12000)
        : undefined;

    const route = resolveModelRoute(body);

    const expectJson = body.expectJson === true;
    const jsonSchema =
      expectJson && body.jsonSchema && typeof body.jsonSchema === 'object'
        ? (body.jsonSchema as Record<string, unknown>)
        : undefined;

    if (syncKeyPool().length === 0) {
      res.status(503).json({
        error: 'មិនទាន់បានកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets ទេ។',
      });
      return;
    }

    try {
      const generationConfig: Record<string, unknown> = {
        thinking_level: route.thinkingLevel,
      };
      const maxOutputTokens = parseMaxOutputTokens(body.maxOutputTokens);
      if (maxOutputTokens !== undefined) {
        generationConfig.max_output_tokens = maxOutputTokens;
      }

      const requestParams: Record<string, unknown> = {
        model: route.model,
        input: body.prompt,
        store: false,
        generation_config: generationConfig,
      };

      if (systemInstruction) {
        requestParams.system_instruction = systemInstruction;
      }

      if (expectJson) {
        requestParams.response_format = jsonSchema
          ? { type: 'text', mime_type: 'application/json', schema: jsonSchema }
          : { type: 'text', mime_type: 'application/json' };
      }

      const interaction = await runInteractionAcrossKeys(
        requestParams as Parameters<GoogleGenAI['interactions']['create']>[0],
      );

      const text =
        interaction && typeof interaction === 'object' && 'output_text' in interaction
          ? (interaction.output_text ?? '')
          : '';

      if (!text.trim()) {
        res.status(502).json({
          error: 'មិនទទួលបានលទ្ធផលអត្ថបទពី AI ទេ។ សូមព្យាយាមម្តងទៀត។',
        });
        return;
      }

      res.json({ text: text.trim() });
    } catch (err) {
      const status = extractErrorStatus(err);
      const rawMessage = extractErrorMessage(err);
      res.status(status).json({ error: formatFriendlyError(status, rawMessage) });
    }
  });

  app.post('/api/gemini/stream', requireGoogleAuth, async (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body ?? {}) as GenerateBody;

    if (typeof body.prompt !== 'string' || !body.prompt.trim()) {
      res.status(400).json({ error: 'សូមបញ្ចូលព័ត៌មានបញ្ជា (prompt) មុនពេលបង្កើត។' });
      return;
    }

    if (body.prompt.length > 24000) {
      res.status(400).json({ error: 'អត្ថបទបញ្ចូលវែងពេក។ សូមកាត់បន្ថយប្រវែងហើយព្យាយាមម្តងទៀត។' });
      return;
    }

    const systemInstruction =
      typeof body.systemInstruction === 'string' && body.systemInstruction.trim()
        ? body.systemInstruction.slice(0, 12000)
        : undefined;

    const candidates = getOrderedCandidates();
    if (candidates.length === 0) {
      res.status(503).json({
        error: 'មិនទាន់បានកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets ទេ។',
      });
      return;
    }

    const route = resolveModelRoute(body);
    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const heartbeat = setInterval(() => {
      if (!clientClosed && !res.writableEnded) {
        res.write(': keep-alive\n\n');
      }
    }, 12000);

    try {
      const generationConfig: Record<string, unknown> = {
        thinking_level: route.thinkingLevel,
      };
      const maxOutputTokens = parseMaxOutputTokens(body.maxOutputTokens);
      if (maxOutputTokens !== undefined) {
        generationConfig.max_output_tokens = maxOutputTokens;
      }

      const requestParams: Record<string, unknown> = {
        model: route.model,
        input: body.prompt,
        store: false,
        stream: true,
        generation_config: generationConfig,
      };

      if (systemInstruction) {
        requestParams.system_instruction = systemInstruction;
      }

      const maxAttempts = Math.max(candidates.length, 3);
      let attempt = 0;

      while (!clientClosed && attempt < maxAttempts) {
        const entry = candidates[attempt % candidates.length];
        let receivedAnyText = false;
        let completed = false;
        let streamErr: { status: number; message: string; retryable: boolean } | null = null;

        try {
          const stream = (await entry.client.interactions.create(
            requestParams as Parameters<GoogleGenAI['interactions']['create']>[0],
          )) as AsyncIterable<InteractionStreamEvent>;

          for await (const event of stream) {
            if (clientClosed) break;

            if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
              receivedAnyText = true;
              writeEvent({ delta: event.delta.text });
              continue;
            }

            if (event.event_type === 'error') {
              const status = extractErrorStatus(event);
              const message = extractErrorMessage(event.error ?? event);
              streamErr = {
                status,
                message,
                retryable: shouldFailoverKey(status, message) || isRetryableStatus(status, message),
              };
              break;
            }

            if (
              event.event_type === 'interaction.failed' ||
              event.event_type === 'interaction.cancelled' ||
              event.event_type === 'interaction.incomplete'
            ) {
              const errObj = event.interaction?.error ?? event.error ?? event;
              const status = extractErrorStatus(errObj);
              const message = extractErrorMessage(errObj) || `Stream ${event.event_type}`;
              streamErr = {
                status,
                message,
                retryable:
                  event.event_type === 'interaction.incomplete' ||
                  shouldFailoverKey(status, message) ||
                  isRetryableStatus(status, message),
              };
              break;
            }

            if (event.event_type === 'interaction.status_update') {
              const st = event.interaction?.status?.toLowerCase();
              if (st === 'failed' || st === 'cancelled' || st === 'incomplete') {
                const errObj = event.interaction?.error ?? event.error ?? event;
                const status = extractErrorStatus(errObj);
                const message = extractErrorMessage(errObj) || `Stream ${st}`;
                streamErr = {
                  status,
                  message,
                  retryable:
                    st === 'incomplete' ||
                    shouldFailoverKey(status, message) ||
                    isRetryableStatus(status, message),
                };
                break;
              }
            }

            if (event.event_type === 'interaction.completed') {
              const st = event.interaction?.status?.toLowerCase();
              if (!st || st === 'completed') {
                completed = true;
              } else {
                const errObj = event.interaction?.error ?? event.error ?? event;
                const status = extractErrorStatus(errObj);
                const message = extractErrorMessage(errObj) || `Stream ${st}`;
                streamErr = {
                  status,
                  message,
                  retryable:
                    st === 'incomplete' ||
                    shouldFailoverKey(status, message) ||
                    isRetryableStatus(status, message),
                };
              }
            }
          }
        } catch (err) {
          const status = extractErrorStatus(err);
          const message = extractErrorMessage(err);
          streamErr = {
            status,
            message,
            retryable: shouldFailoverKey(status, message) || isRetryableStatus(status, message),
          };
        }

        if (clientClosed) break;

        if (!streamErr && completed && receivedAnyText) {
          entry.cooldownUntil = 0;
          writeEvent({ done: true });
          break;
        }

        if (!streamErr && !completed) {
          streamErr = {
            status: 503,
            message: 'Stream incomplete: connection ended before completion.',
            retryable: true,
          };
        } else if (!streamErr && !receivedAnyText) {
          streamErr = {
            status: 502,
            message: 'Empty response from model.',
            retryable: attempt === 0,
          };
        }

        if (streamErr) {
          if (shouldFailoverKey(streamErr.status, streamErr.message)) {
            markKeyFailure(entry, streamErr.status, streamErr.message);
          }

          if (streamErr.retryable && attempt + 1 < maxAttempts) {
            attempt += 1;
            const delayMs =
              candidates.length > 1 && attempt < candidates.length ? 150 : attempt * 800;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            if (clientClosed) break;
            if (receivedAnyText) {
              writeEvent({ reset: true });
            }
            continue;
          }

          const friendly =
            streamErr.message === 'Empty response from model.'
              ? 'មិនទទួលបានលទ្ធផលអត្ថបទពី AI ទេ។ សូមព្យាយាមម្តងទៀត។'
              : formatFriendlyError(streamErr.status, streamErr.message);
          writeEvent({ error: friendly });
        }
        break;
      }
    } finally {
      clearInterval(heartbeat);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^\/(?!api\/).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  syncKeyPool();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
