import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize the cloud client lazily so the app can start without an API key.
let audioAi: GoogleGenAI | null = null;

function getAudioAi(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.');
  if (!audioAi) {
    audioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return audioAi;
}

const ALLOWED_VOICES = new Set(['Charon', 'Puck', 'Kore', 'Fenrir', 'Zephyr']);
const MAX_CACHE_ENTRIES = 64;
const CACHE_DIR = path.resolve(__dirname, '.tts-cache');

// In-memory + persistent disk cache so restarts never waste free-tier TTS quota
const ttsCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();
let rateLimitUntil = 0;

try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch {
  // Ignore if filesystem is read-only
}

function cacheKeyHash(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex').slice(0, 24);
}

function readCachedAudio(key: string): string | null {
  const mem = ttsCache.get(key);
  if (mem) return mem;
  const filePath = path.join(CACHE_DIR, `${cacheKeyHash(key)}.wav.b64`);
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      if (data) {
        if (ttsCache.size >= MAX_CACHE_ENTRIES) {
          const oldest = ttsCache.keys().next().value;
          if (oldest) ttsCache.delete(oldest);
        }
        ttsCache.set(key, data);
        return data;
      }
    }
  } catch {
    // Ignore disk read error
  }
  return null;
}

function writeCachedAudio(key: string, data: string): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, data);
  const filePath = path.join(CACHE_DIR, `${cacheKeyHash(key)}.wav.b64`);
  try {
    fs.writeFileSync(filePath, data, 'utf8');
  } catch {
    // Ignore disk write error
  }
}

function parseRetryAfterMs(message: string): number {
  const hMatch = message.match(/(\d+)h/i);
  const mMatch = message.match(/(\d+)m/i);
  const sMatch = message.match(/(\d+)s/i);
  const hours = hMatch ? Number(hMatch[1]) : 0;
  const mins = mMatch ? Number(mMatch[1]) : 0;
  const secs = sMatch ? Number(sMatch[1]) : 0;
  const total = (hours * 3600 + mins * 60 + secs) * 1000;
  if (total > 0) return Math.min(total, 24 * 3600 * 1000);
  // Default short cooldown for per-minute limits
  return 25 * 1000;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const lang = req.body?.lang === 'fa' ? 'fa' : 'en';
      const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Charon';
      const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';
      const style =
        typeof req.body?.style === 'string' && req.body.style.trim().length > 0
          ? req.body.style.trim().slice(0, 140)
          : lang === 'fa'
            ? 'Warm, charismatic, prestigious Persian narrator introducing an impressive statistics and creative portfolio with calm confidence'
            : 'Warm, charismatic, prestigious narrator introducing an impressive statistics and creative portfolio with calm confidence';

      if (!rawText || rawText.length > 600) {
        res.status(400).json({ error: 'Text must be between 1 and 600 characters.' });
        return;
      }

      const cacheKey = `${lang}:${voice}:${style}:${rawText}`;
      const cached = readCachedAudio(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Voice service is not configured. Check GEMINI_API_KEY in Settings > Secrets.',
          code: 'MISSING_KEY',
        });
        return;
      }

      // Guard against hammering upstream API during an active free-tier cooldown
      if (Date.now() < rateLimitUntil) {
        const retryAfterMs = rateLimitUntil - Date.now();
        res.status(429).json({
          error: 'Free-tier voice quota reached. Using browser speech fallback.',
          code: 'RATE_LIMITED',
          retryAfterMs,
        });
        return;
      }

      let pending = inFlight.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          const interaction = await getAudioAi().interactions.create({
            model: 'gemini-3.8-flash-lite-tts',
            input: [
              {
                type: 'text',
                text: rawText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: lang === 'fa' ? 'fa-IR' : 'en-US',
                  voice,
                },
              ],
            },
            store: false,
          });
          const audioData = interaction.output_audio?.data;
          if (!audioData) {
            throw new Error('No audio returned by voice model.');
          }
          writeCachedAudio(cacheKey, audioData);
          return audioData;
        })().finally(() => {
          inFlight.delete(cacheKey);
        });
        inFlight.set(cacheKey, pending);
      }

      const audioData = await pending;
      res.json({ audioBase64: audioData, mimeType: 'audio/wav', cached: false });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : 'Unable to synthesize speech right now.';
      const isRateLimit =
        status === 429 || /rate limit|quota|resource_exhausted/i.test(message);

      if (isRateLimit) {
        const retryAfterMs = parseRetryAfterMs(message);
        rateLimitUntil = Date.now() + retryAfterMs;
        console.warn(`[/api/tts rate-limited] cooling down for ${Math.round(retryAfterMs / 1000)}s`);
        res.status(429).json({
          error: 'Free-tier voice quota reached. Using browser speech fallback.',
          code: 'RATE_LIMITED',
          retryAfterMs,
        });
        return;
      }

      console.error('[/api/tts error]', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AMIRALI.OS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
