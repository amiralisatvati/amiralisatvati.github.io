export interface TtsResult {
  source: 'cloud' | 'browser';
  audioBase64?: string;
  mimeType?: string;
  notice?: string;
}

const clientCache = new Map<string, { audioBase64: string; mimeType: string }>();
const inFlight = new Map<string, Promise<TtsResult>>();
const COOLDOWN_KEY = 'amirali_tts_cooldown_until';

function getCooldownUntil(): number {
  try {
    return Number(window.sessionStorage.getItem(COOLDOWN_KEY) || 0);
  } catch {
    return 0;
  }
}

function setCooldownUntil(ts: number) {
  try {
    window.sessionStorage.setItem(COOLDOWN_KEY, String(ts));
  } catch {
    // Ignore storage errors
  }
}

export function stopBrowserSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function speakWithBrowser(
  text: string,
  lang: 'en' | 'fa',
  onEnd: () => void,
  onError: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    stopBrowserSpeech();
    // Strip vowel diacritics for cleaner browser TTS rendering if needed
    const cleanText = text.replace(/[\u064B-\u0652]/g, '');
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = lang === 'fa' ? 'fa-IR' : 'en-US';
    utter.rate = lang === 'fa' ? 0.96 : 1.0;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'fa' ? 'fa' : 'en')) ||
      voices.find((v) => lang === 'fa' && /persian|farsi/i.test(v.name));
    if (match) utter.voice = match;

    utter.onend = onEnd;
    utter.onerror = onError;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export async function fetchTtsWithCache(
  params: { text: string; lang: 'en' | 'fa'; voice: string; style: string },
  signal?: AbortSignal
): Promise<TtsResult> {
  if (import.meta.env.PROD) {
    return {
      source: 'browser',
      notice:
        params.lang === 'fa'
          ? 'نسخهٔ ایستا از صدای داخلی مرورگر استفاده می‌کند.'
          : 'Static hosting uses the browser voice.',
    };
  }

  const key = `${params.lang}:${params.voice}:${params.style}:${params.text}`;
  const cached = clientCache.get(key);
  if (cached) {
    return { source: 'cloud', ...cached };
  }

  // Respect known active cooldown without hitting /api/tts again
  if (Date.now() < getCooldownUntil()) {
    return {
      source: 'browser',
      notice:
        params.lang === 'fa'
          ? 'سهمیه رایگان سرویس صوتی پر شد — پخش با صدای مرورگر'
          : 'Free-tier voice quota reached — using browser voice',
    };
  }

  const existing = inFlight.get(key);
  if (existing) return existing;

  const task = (async (): Promise<TtsResult> => {
    const resp = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal,
    });

    const payload = (await resp.json().catch(() => ({}))) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
      code?: string;
      retryAfterMs?: number;
    };

    if (resp.status === 429 || payload.code === 'RATE_LIMITED') {
      const waitMs =
        typeof payload.retryAfterMs === 'number' && payload.retryAfterMs > 0
          ? payload.retryAfterMs
          : 60 * 1000;
      setCooldownUntil(Date.now() + waitMs);
      return {
        source: 'browser',
        notice:
          params.lang === 'fa'
            ? 'سهمیه رایگان سرویس صوتی پر شد — پخش با صدای مرورگر'
            : 'Free-tier voice quota reached — using browser voice',
      };
    }

    if (!resp.ok || !payload.audioBase64) {
      throw new Error(payload.error || 'Voice synthesis failed.');
    }

    const entry = {
      audioBase64: payload.audioBase64,
      mimeType: payload.mimeType || 'audio/wav',
    };
    clientCache.set(key, entry);
    return { source: 'cloud', ...entry };
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, task);
  return task;
}
