/**
 * MathKAA Shared AI Proxy — Cloudflare Worker
 *
 * Shared backend proxy for the static GitHub Pages modules:
 *   1. KAATapsırma  -> POST /api/worksheets/generate-custom
 *                   -> POST /api/worksheets/ai-problems
 *   2. KAAAqıl      -> POST /api/aqil/solve
 *   3. KAAJarat    -> POST /api/jarat/generate-cards
 *   4. Health check -> GET  /health
 *
 * Security controls:
 *   - GEMINI_API_KEY stored exclusively in Cloudflare Worker Secrets
 *   - Strict Origin CORS allowlist (env.ALLOWED_ORIGINS, never '*')
 *   - Per-IP dual fixed-window rate limiting (minute + daily) via CF-Connecting-IP
 *     using Cloudflare KV (env.RATE_LIMIT_KV) with automatic Cache API + isolate fallback
 *   - Privacy-preserving SHA-256 hashed IP keys
 *   - Strict payload size limit (16 KB) & schema validation
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
];
let cachedDiscoveredModel = null;
// Upstream failures that are specific to one model at one moment (quotas are per model): try the next model.
const TRANSIENT_UPSTREAM_STATUSES = new Set([429, 500, 502, 503, 504]);
// If a model has not answered after hedgeMs, the next one starts in parallel and the first answer wins.
// KAAAqıl aborts its request at 25 s, so the tutor must finish before that. Worksheets are longer.
const TUTOR_TIMING = { hedgeMs: 7_000, totalMs: 21_000 };
const WORKSHEET_TIMING = { hedgeMs: 20_000, totalMs: 90_000 };
const MAX_BODY_BYTES = 16 * 1024; // 16 KB

const DEFAULT_ALLOWED_ORIGINS = [
  'https://bayniyazov0518.github.io',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
];

const LANGUAGE_LABELS = {
  kaa: 'Karakalpak (Latin script, e.g. Qaraqalpaqsha using á, ǵ, ı, ń, ó, ú)',
  uz: 'Uzbek (Latin script)',
  ru: 'Russian',
};

// Terms and model sentences come from the texts already used in KAAAqıl and KAASabaq.
// Keep them in step with the platform: the same idea must not get two names.
const KAA_TERMS = [
  'equation = teńleme', 'inequality = teńsizlik', 'system of equations = teńlemeler sisteması',
  'root of an equation = koren', 'square root = kvadrat túbir', 'solution = sheshim', 'answer = juwap',
  'unknown = belgisiz', 'variable = ózgeriwshi', 'coefficient = koefficient', 'constant term = bos aǵza',
  'term = aǵza', 'polynomial = kópaǵzalı', 'expression = ańlatpa', 'value = mánis', 'power = dáreje',
  'exponent = dáreje kórsetkishi', 'discriminant = diskriminant', "Vieta's theorem = Viet teoreması",
  'sum = qosındı', 'difference = ayırma', 'product = kóbeyme', 'addition = qosıw', 'subtraction = ayırıw',
  'multiplication = kóbeytiw', 'division = bóliw', 'fraction = bólshek', 'numerator = alım',
  'denominator = bólim', 'percent = payız', 'ratio = qatnas', 'proportion = proporciya', 'natural number = natural san',
  'integer = pútin san', 'positive = oń', 'negative = teris', 'parentheses = qawsırma', 'left side = shep tárep',
  'right side = oń tárep', 'interval = aralıq', 'function = funkciya', 'derivative = tuwındı',
  'integral = integral', 'logarithm = logarifm', 'progression = progressiya', 'triangle = úshmúyeshlik',
  'rectangle = tuwrı tórtmúyeshlik', 'angle = múyesh', 'side = tárep', 'circle line = sheńber', 'disk = dóńgelek',
  'perimeter = perimetr', 'area = maydan', 'volume = kólem', 'hypotenuse = gipotenuza', 'leg = katet',
  'to simplify = ápiwayılastırıw', 'to reduce = qısqartıw', 'to check = tekseriw', 'step = qádem',
  'Solve! = Sheshiń', 'Calculate! = Esaplań', 'Find! = Tabıń', 'Compare! = Salıstırıń',
];

const KAA_MODEL_SENTENCES = [
  'Belgisizdi shep tárepke, sanlardı oń tárepke ótkeremiz.',
  'Hár eki tárepti koefficientke bólemiz.',
  'Kvadrat teńlemeniń diskriminantın tabamız.',
  'Tabılǵan mánisti shep hám oń tárepke qoyıp, teńlikti tekseremiz.',
  'Eki tárepti teris sanǵa bólemiz, sonlıqtan teńsizlik belgisi qarama-qarsısına ózgeredi.',
];

const KAA_LANGUAGE_GUIDE = [
  'KARAKALPAK LANGUAGE RULES.',
  'Use the current Karakalpak Latin alphabet with the single letters á, ǵ, ı, ń, ó, ú and the digraphs sh, ch.',
  "Never write an apostrophe for a letter (wrong: ten'leme, so'raw; right: teńleme, soraw) and never use ä, ö, ü, ğ, ñ, ş, ç.",
  'Distinguish ı from i, and make suffixes follow vowel harmony (sanlar, sanǵa, sannıń; teńlemeler, teńlemege, teńlemeniń).',
  'Write Karakalpak, not Uzbek, Kazakh or Turkish: hám (not va), menen (not bilan), ushın (not uchun), emes (not emas), bolıp tabıladı.',
  'Never use Cyrillic letters. Frequent mistakes: write anıqlaw (not anyklau), qáte (not qate), korenge iye (not iyisiz).',
  'Use short, plain sentences with first person plural verbs (tabamız, bólemiz, tekseremiz). Do not invent words; if unsure, choose a simpler sentence.',
  `Use exactly these terms: ${KAA_TERMS.join('; ')}.`,
  `Follow the style of these sentences: ${KAA_MODEL_SENTENCES.join(' ')}`,
  'Before answering, reread every Karakalpak sentence and correct its spelling and grammar.',
].join(' ');

function languageGuide(locale) {
  return locale === 'kaa' ? KAA_LANGUAGE_GUIDE : '';
}

const KAA_LETTERS = { a: 'á', g: 'ǵ', n: 'ń', o: 'ó', u: 'ú', A: 'Á', G: 'Ǵ', N: 'Ń', O: 'Ó', U: 'Ú' };
const KAA_FOREIGN_LETTERS = { ä: 'á', ğ: 'ǵ', ñ: 'ń', ö: 'ó', ü: 'ú', Ä: 'Á', Ğ: 'Ǵ', Ñ: 'Ń', Ö: 'Ó', Ü: 'Ú' };

/**
 * Trim model text and, for Karakalpak, repair letters the model still writes the old way (ten'leme -> teńleme).
 * Short tokens, sin' and quoted words stay as they are, so derivatives such as u'v are not damaged.
 */
function cleanText(value, locale) {
  const text = String(value || '').trim();
  if (locale !== 'kaa') return text;
  return text
    .replace(/[äğñöüÄĞÑÖÜ]/g, (letter) => KAA_FOREIGN_LETTERS[letter])
    .replace(/[\p{L}'’‘ʻʼ]+/gu, (token) => {
      const letters = token.replace(/['’‘ʻʼ]/g, '');
      if (letters.length < 3 || /^['’‘ʻʼ]/.test(token) || /^sin['’‘ʻʼ]/i.test(token)) return token;
      return token.replace(/([agnouAGNOU])['’‘ʻʼ]/g, (_, letter) => KAA_LETTERS[letter]);
    });
}

const WORKSHEET_FORMAT_RULES = [
  'The prompt and the formulaLatex are printed on the student sheet, so they must never contain the answer or an evaluated result. For a verbal problem leave formulaLatex empty.',
  'Inside prompt, and inside any solution step that contains words, write mathematics as plain text (2/9, 3 · 4, x², √5) without LaTeX commands, because that text is shown as it is.',
].join(' ');

/** Worksheet prompts and worded steps are shown as plain text, so turn leftover LaTeX into readable math. */
function plainMath(value, locale) {
  const text = cleanText(value, locale);
  // A step that is only a formula is rendered by KaTeX and must stay LaTeX.
  if (!/\p{L}{3,}/u.test(text.replace(/\\[a-zA-Z]+/g, ' '))) return text;
  const group = (part) => (/^[\p{L}\p{N}.,]+$/u.test(part.trim()) ? part.trim() : `(${part.trim()})`);
  let result = text.replace(/\$/g, '').replace(/\\(?:left|right)(?![a-zA-Z])/g, '');
  for (let previous = ''; previous !== result; ) {
    previous = result;
    result = result
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, top, bottom) => `${group(top)}/${group(bottom)}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, (_, inner) => `√${group(inner)}`)
      .replace(/\\text\s*\{([^{}]*)\}/g, '$1');
  }
  const symbols = { cdot: '·', times: '×', div: ':', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', pi: 'π', circ: '°' };
  return result
    .replace(/\\([a-zA-Z]+)/g, (command, name) => symbols[name] ?? command)
    .replace(/\\%/g, '%')
    .replace(/\^2(?!\d)/g, '²')
    .replace(/\^3(?!\d)/g, '³');
}

/** Cut "= answer" from a purely numeric formula. Equations with a variable are left alone. */
function hideAnswer(formula, answer) {
  const latex = typeof formula === 'string' ? formula.trim() : '';
  const compact = (part) => part.replace(/\s+/g, '');
  const split = latex.lastIndexOf('=');
  if (split > 0) {
    const left = latex.slice(0, split).trim();
    const hasVariable = /[a-zA-Z]/.test(left.replace(/\\[a-zA-Z]+/g, ''));
    if (!hasVariable && compact(latex.slice(split + 1)) === compact(String(answer || ''))) return left;
  }
  return latex || undefined;
}

const VALID_GRADE_BANDS = new Set(['5-6', '7-9', '10-11']);

const DIFFICULTY_GUIDANCE = {
  easy: 'Easy / introductory level: 1-2 direct arithmetic or algebraic steps, clean integer or simple fraction answers.',
  medium: 'Medium / standard school exam level: 2-3 clear logical steps, relatable real-life school or everyday context.',
  hard: 'Hard / advanced olympiad-lite level: multi-step reasoning combining equations, percentages, or geometry with clean exact answers.',
  mixed: 'Balanced mix of easy, medium, and hard problems in increasing order of difficulty.',
};

const RATE_LIMIT_MESSAGES = {
  kaa: {
    minute: 'Sorawlar júdá tez jiberildi. Bir minut kútıp jáne háreket etip kóriń.',
    day: 'Búgingi AI soraw limiti tawsıldı. Erteń jáne paydalana alasız (oflayn rejim sheksiz isleydi).',
  },
  uz: {
    minute: 'Soʻrovlar juda tez yuborildi. Bir daqiqa kutib qayta urinib koʻring.',
    day: 'Bugungi AI soʻrov limiti tugadi. Ertaga yana foydalanishingiz mumkin (oflayn rejim cheksiz ishlaydi).',
  },
  ru: {
    minute: 'Слишком много запросов. Подождите одну минуту и попробуйте снова.',
    day: 'Дневной лимит AI-запросов исчерпан. Попробуйте завтра (офлайн-режим работает без ограничений).',
  },
};

const UPSTREAM_BUSY_MESSAGES = {
  kaa: 'AI serveri házir júdá bánt. Bir-eki minuttan keyin qayta urınıp kóriń (oflayn rejim isley beredi).',
  uz: 'AI serveri hozir juda band. Bir-ikki daqiqadan keyin qayta urinib koʻring (oflayn rejim ishlayveradi).',
  ru: 'AI-сервер сейчас перегружен. Повторите попытку через одну-две минуты (офлайн-режим продолжает работать).',
};

// Isolate-local fallback map when KV is not bound and Cache API is unavailable (e.g. local dev)
const memoryRateStore = new Map();

function parseAllowedOrigins(env) {
  const raw = typeof env?.ALLOWED_ORIGINS === 'string' && env.ALLOWED_ORIGINS.trim()
    ? env.ALLOWED_ORIGINS
    : DEFAULT_ALLOWED_ORIGINS.join(',');
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().replace(/\/+$/, '').toLowerCase())
      .filter(Boolean)
  );
}

function getCorsHeaders(origin, allowedOrigins) {
  const headers = {
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  };
  if (origin) {
    const normalized = origin.trim().replace(/\/+$/, '').toLowerCase();
    if (allowedOrigins.has(normalized)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
      headers['Access-Control-Max-Age'] = '86400';
      headers['Access-Control-Expose-Headers'] =
        'Retry-After, X-RateLimit-Limit-Minute, X-RateLimit-Remaining-Minute, X-RateLimit-Limit-Day, X-RateLimit-Remaining-Day';
    }
  }
  return headers;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function parsePositiveInt(value, fallback, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(Math.max(Math.floor(num), min), max);
}

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

/**
 * Increment a fixed-window counter using:
 *   1. Cloudflare KV (env.RATE_LIMIT_KV) when configured (global consistency)
 *   2. Cloudflare Cache API + in-isolate Map fallback (works with zero KV setup)
 */
async function incrementCounter(key, ttlSeconds, env) {
  if (env?.RATE_LIMIT_KV && typeof env.RATE_LIMIT_KV.get === 'function') {
    const currentRaw = await env.RATE_LIMIT_KV.get(key);
    const next = (Number.parseInt(currentRaw || '0', 10) || 0) + 1;
    await env.RATE_LIMIT_KV.put(key, String(next), {
      expirationTtl: Math.max(60, ttlSeconds),
    });
    return next;
  }

  // Fallback 1: Cloudflare Edge Cache API
  try {
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    if (cache) {
      const cacheKey = new Request(`https://rate-limit.mathkaa.internal/${encodeURIComponent(key)}`);
      const cached = await cache.match(cacheKey);
      const prev = cached ? Number.parseInt(await cached.text(), 10) || 0 : 0;
      const next = prev + 1;
      await cache.put(
        cacheKey,
        new Response(String(next), {
          headers: { 'Cache-Control': `public, max-age=${Math.max(60, ttlSeconds)}` },
        })
      );
      return next;
    }
  } catch {
    // Fall through to in-isolate memory map
  }

  // Fallback 2: In-isolate memory store
  const now = Date.now();
  const existing = memoryRateStore.get(key);
  if (!existing || existing.expiresAt <= now) {
    memoryRateStore.set(key, { count: 1, expiresAt: now + ttlSeconds * 1000 });
    return 1;
  }
  existing.count += 1;
  return existing.count;
}

/** One IPv6 customer controls a whole /64, so its addresses share a single limit. */
function rateLimitAddress(ip) {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const gap = tail === undefined ? [] : Array(Math.max(0, 8 - start.length - end.length)).fill('0');
  const groups = [...start, ...gap, ...end].slice(0, 4).map(group => group.replace(/^0+(?=.)/, ''));
  return `${groups.join(':')}::/64`;
}

async function enforceIpRateLimit(request, env) {
  const limitPerMin = parsePositiveInt(env?.RATE_LIMIT_PER_MIN, 8, 1, 120);
  const limitPerDay = parsePositiveInt(env?.RATE_LIMIT_PER_DAY, 60, 1, 5000);

  const rawIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';
  const salt = typeof env?.RATE_LIMIT_SALT === 'string' ? env.RATE_LIMIT_SALT : 'mathkaa-rl-v1';
  const ipHash = await sha256Hex(`${salt}:${rateLimitAddress(rawIp)}`);

  const nowMs = Date.now();
  const minuteBucket = Math.floor(nowMs / 60_000);
  const secondsLeftInMinute = Math.max(1, 60 - Math.floor((nowMs % 60_000) / 1000));

  const nowDate = new Date(nowMs);
  const dayBucket = nowDate.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
  const nextUtcMidnight = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate() + 1
  );
  const secondsLeftInDay = Math.max(60, Math.ceil((nextUtcMidnight - nowMs) / 1000));

  const minCount = await incrementCounter(`rl:m:${minuteBucket}:${ipHash}`, 90, env);
  const dayCount = await incrementCounter(`rl:d:${dayBucket}:${ipHash}`, secondsLeftInDay + 300, env);

  const headers = {
    'X-RateLimit-Limit-Minute': String(limitPerMin),
    'X-RateLimit-Remaining-Minute': String(Math.max(0, limitPerMin - minCount)),
    'X-RateLimit-Limit-Day': String(limitPerDay),
    'X-RateLimit-Remaining-Day': String(Math.max(0, limitPerDay - dayCount)),
  };

  if (minCount > limitPerMin) {
    return {
      allowed: false,
      reason: 'minute',
      retryAfter: secondsLeftInMinute,
      headers: { ...headers, 'Retry-After': String(secondsLeftInMinute) },
    };
  }

  if (dayCount > limitPerDay) {
    return {
      allowed: false,
      reason: 'day',
      retryAfter: secondsLeftInDay,
      headers: { ...headers, 'Retry-After': String(secondsLeftInDay) },
    };
  }

  return { allowed: true, headers };
}

async function parseJsonBody(request) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return { error: 'Content-Type must be application/json.', status: 415 };
  }

  const contentLength = Number(request.headers.get('Content-Length') || '0');
  if (contentLength > MAX_BODY_BYTES) {
    return { error: 'Request payload is too large (max 16 KB).', status: 413 };
  }

  const rawText = await request.text();
  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return { error: 'Request payload is too large (max 16 KB).', status: 413 };
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { error: 'JSON body must be an object.', status: 400 };
    }
    return { body: parsed };
  } catch {
    return { error: 'Malformed JSON body.', status: 400 };
  }
}

function extractGeminiText(payload) {
  if (!payload || typeof payload !== 'object') return '';
  const candidates = Array.isArray(payload.candidates) ? payload.candidates : [];
  for (const cand of candidates) {
    const parts = cand?.content?.parts;
    if (Array.isArray(parts)) {
      const text = parts
        .filter((p) => p && typeof p.text === 'string')
        .map((p) => p.text)
        .join('\n')
        .trim();
      if (text) return text;
    }
  }
  return '';
}

function stripJsonFence(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function discoverGeminiModel(apiKey) {
  if (cachedDiscoveredModel) return cachedDiscoveredModel;
  const res = await fetch(`${GEMINI_API_BASE}?pageSize=50`, {
    headers: { 'x-goog-api-key': apiKey },
    signal: AbortSignal.timeout(5_000),
  }).catch(() => null);
  if (!res?.ok) return null;
  const data = await res.json().catch(() => ({}));
  const models = Array.isArray(data.models) ? data.models : [];
  const candidates = models
    .filter(
      (m) =>
        m &&
        typeof m.name === 'string' &&
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent')
    )
    .map((m) => m.name.replace(/^models\//, ''));
  const preferred =
    candidates.find((n) => /gemini.*flash/i.test(n) && !/embedding|tts|image|audio|live|thinking/i.test(n)) ||
    candidates.find((n) => /gemini/i.test(n) && !/embedding|tts|image|audio|live/i.test(n)) ||
    candidates[0] ||
    null;
  if (preferred) cachedDiscoveredModel = preferred;
  return preferred;
}

function lowThinkingConfig(model) {
  if (/^gemini-2\.5-/.test(model)) return { thinkingBudget: 1024 };
  if (/^gemini-(3|flash)/.test(model)) return { thinkingLevel: 'low' };
  return undefined;
}

/**
 * Ask one model. Never rejects; the outcome is one of:
 *   { value }           parsed JSON answer
 *   { missing: true }   the model does not exist for this key
 *   { busy: true }      overloaded, out of quota or unreachable, so another model may still answer
 *   { error }           request or answer error, so no further model is started
 */
async function askGemini({ model, apiKey, systemInstruction, userPrompt, schema, lowThinking, signal }) {
  const fail = (message, httpStatus) => ({
    error: Object.assign(new Error(message), { httpStatus, safeMessage: true }),
  });
  const thinkingConfig = lowThinking ? lowThinkingConfig(model) : undefined;

  try {
    const response = await fetch(`${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          temperature: 0.2,
          ...(thinkingConfig ? { thinkingConfig } : {}),
        },
      }),
      signal,
    });

    if (response.status === 404) {
      await response.body?.cancel();
      return { missing: true };
    }
    if (TRANSIENT_UPSTREAM_STATUSES.has(response.status)) {
      await response.body?.cancel();
      console.warn(`Gemini HTTP ${response.status} (${model}), trying the next model.`);
      return { busy: true };
    }
    if (!response.ok) {
      const detail = (await response.json().catch(() => ({})))?.error?.message;
      return fail(`Gemini HTTP ${response.status} (${model})${detail ? `: ${detail}` : '.'}`, 502);
    }

    const rawText = stripJsonFence(extractGeminiText(await response.json()));
    if (!rawText) return fail(`Empty response from ${model}.`, 502);
    try {
      return { value: JSON.parse(rawText) };
    } catch {
      return fail(`Invalid JSON from ${model}.`, 502);
    }
  } catch (err) {
    if (!signal.aborted) console.warn(`Gemini request failed (${model}): ${err?.message}`);
    return { busy: true };
  }
}

async function callGeminiJson({ timing, ...request }) {
  const queue = [...new Set([cachedDiscoveredModel, ...DEFAULT_GEMINI_MODELS].filter(Boolean))];
  const controller = new AbortController();
  const inFlight = new Map();
  const deadline = Date.now() + timing.totalMs;
  let nextStartAt = 0;
  let next = 0;
  let upstreamBusy = false;
  let discoveryTried = false;
  let firstError = null;

  try {
    while (Date.now() < deadline) {
      const canStart = !firstError && next < queue.length;
      if (canStart && (inFlight.size === 0 || Date.now() >= nextStartAt)) {
        const model = queue[next++];
        if (inFlight.size > 0) upstreamBusy = true;
        inFlight.set(
          model,
          askGemini({ ...request, model, signal: controller.signal }).then((outcome) => ({ model, outcome }))
        );
        nextStartAt = Date.now() + timing.hedgeMs;
        continue;
      }

      if (inFlight.size === 0) {
        if (firstError || upstreamBusy || discoveryTried) break;
        discoveryTried = true;
        const discovered = await discoverGeminiModel(request.apiKey);
        if (!discovered || queue.includes(discovered)) break;
        queue.push(discovered);
        continue;
      }

      let timer;
      const wakeAt = canStart ? Math.min(nextStartAt, deadline) : deadline;
      const pause = new Promise((resolve) => {
        timer = setTimeout(resolve, Math.max(0, wakeAt - Date.now()));
      });
      const settled = await Promise.race([...inFlight.values(), pause]);
      clearTimeout(timer);
      if (!settled) continue;

      const { model, outcome } = settled;
      inFlight.delete(model);
      if (outcome.value !== undefined) {
        // A fallback used only because another model is slow or overloaded must not become the default.
        if (!upstreamBusy) cachedDiscoveredModel = model;
        return outcome.value;
      }
      if (outcome.error) firstError ??= outcome.error;
      if (outcome.busy) upstreamBusy = true;
      nextStartAt = 0;
    }
  } finally {
    controller.abort();
  }

  if (firstError) throw firstError;
  if (upstreamBusy || inFlight.size > 0) {
    throw Object.assign(new Error('All Gemini models are busy.'), {
      httpStatus: 503,
      code: 'UPSTREAM_BUSY',
    });
  }
  throw Object.assign(new Error('No supported Gemini model responded (status 404).'), {
    httpStatus: 502,
    safeMessage: true,
  });
}

/* ============================================================================
 * Route 1 (KAATapsırma): POST /api/worksheets/ai-problems
 * ========================================================================== */
async function handleWorksheetAiProblems(body, apiKey) {
  const gradeBand =
    typeof body.gradeBand === 'string' && VALID_GRADE_BANDS.has(body.gradeBand)
      ? body.gradeBand
      : '5-6';
  const locale =
    typeof body.locale === 'string' && LANGUAGE_LABELS[body.locale] ? body.locale : 'kaa';
  const difficulty =
    typeof body.difficulty === 'string' && DIFFICULTY_GUIDANCE[body.difficulty]
      ? body.difficulty
      : 'medium';
  const count = parsePositiveInt(body.count, 2, 1, 6);
  const topicTitles = Array.isArray(body.topicTitles)
    ? body.topicTitles
        .filter((t) => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 120))
        .slice(0, 6)
    : ['Mathematics'];
  const topicIds = Array.isArray(body.topicIds)
    ? body.topicIds
        .filter((t) => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 64))
        .slice(0, 6)
    : ['custom'];
  const customContext =
    typeof body.customContext === 'string' ? body.customContext.trim().slice(0, 240) : '';

  const systemInstruction = [
    'You are a senior school mathematics teacher creating verified, unambiguous worksheet word problems for the MathKAA educational platform.',
    `Write ALL prompt text and solution step descriptions strictly in ${LANGUAGE_LABELS[locale]}.`,
    languageGuide(locale),
    'Double-check every single arithmetic and algebraic step so the answer is 100% mathematically exact.',
    'For formulaLatex and answerLatex, output valid KaTeX/LaTeX WITHOUT wrapping in $ or $$. Leave formulaLatex empty string if the problem is purely verbal.',
    WORKSHEET_FORMAT_RULES,
    'For solutionSteps, write 2 to 4 concise, clear steps combining short text or simple expressions.',
    'Keep problems engaging, realistic, and culturally natural for students in Karakalpakstan / Central Asia when appropriate.',
  ]
    .filter(Boolean)
    .join(' ');

  const userPrompt = [
    `Generate exactly ${count} original mathematics word problems.`,
    `Grade band: ${gradeBand}.`,
    `Topics: ${topicTitles.join(', ')}.`,
    `Difficulty requirement: ${DIFFICULTY_GUIDANCE[difficulty]}`,
    customContext ? `Teacher context / theme hint: ${customContext}` : '',
    'Return strictly valid JSON matching the schema.',
  ]
    .filter(Boolean)
    .join('\n');

  const schema = {
    type: 'object',
    properties: {
      problems: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            prompt: { type: 'string' },
            formulaLatex: { type: 'string' },
            answerLatex: { type: 'string' },
            solutionSteps: { type: 'array', items: { type: 'string' } },
            difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
            points: { type: 'integer' },
          },
          required: ['prompt', 'answerLatex', 'solutionSteps', 'difficulty', 'points'],
        },
      },
    },
    required: ['problems'],
  };

  const parsed = await callGeminiJson({
    apiKey,
    systemInstruction,
    userPrompt,
    schema,
    timing: WORKSHEET_TIMING,
  });

  const problems = (Array.isArray(parsed.problems) ? parsed.problems : [])
    .slice(0, count)
    .map((item, idx) => {
      const diffVal =
        item.difficulty === 'easy' || item.difficulty === 'medium' || item.difficulty === 'hard'
          ? item.difficulty
          : difficulty === 'mixed'
            ? 'medium'
            : difficulty;
      return {
        id: `ai-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        topicId: topicIds[idx % topicIds.length] || 'ai-word-problem',
        difficulty: diffVal,
        source: 'ai',
        prompt: plainMath(item.prompt, locale),
        formulaLatex: hideAnswer(item.formulaLatex, item.answerLatex),
        answerLatex: String(item.answerLatex || '').trim(),
        solutionSteps: Array.isArray(item.solutionSteps)
          ? item.solutionSteps.map((s) => plainMath(s, locale)).filter(Boolean)
          : [],
        points:
          typeof item.points === 'number' && item.points >= 1 && item.points <= 10
            ? Math.round(item.points)
            : diffVal === 'easy'
              ? 2
              : diffVal === 'medium'
                ? 3
                : 5,
      };
    });

  return { problems };
}

/* ============================================================================
 * Route 2 (KAATapsırma): POST /api/worksheets/generate-custom
 * ========================================================================== */
async function handleWorksheetGenerateCustom(body, apiKey) {
  const customTopic =
    typeof body.customTopic === 'string' ? body.customTopic.trim().slice(0, 200) : '';
  if (!customTopic) {
    throw Object.assign(new Error('Topic name is required.'), { httpStatus: 400 });
  }

  const gradeBand =
    typeof body.gradeBand === 'string' && VALID_GRADE_BANDS.has(body.gradeBand)
      ? body.gradeBand
      : '7-9';
  const locale =
    typeof body.locale === 'string' && LANGUAGE_LABELS[body.locale] ? body.locale : 'kaa';
  const difficulty =
    typeof body.difficulty === 'string' && DIFFICULTY_GUIDANCE[body.difficulty]
      ? body.difficulty
      : 'mixed';
  const questionCount = parsePositiveInt(body.questionCount, 6, 1, 20);
  const variantCount = parsePositiveInt(body.variantCount, 1, 1, 4);
  const mix = body.difficultyMix && typeof body.difficultyMix === 'object' ? body.difficultyMix : {};
  const easyPct = parsePositiveInt(mix.easy, 35, 0, 100);
  const mediumPct = parsePositiveInt(mix.medium, 40, 0, 100);
  const hardPct = parsePositiveInt(mix.hard, 25, 0, 100);

  const difficultyDetail =
    difficulty === 'mixed'
      ? `Mixed difficulty distribution approximately: ${easyPct}% easy, ${mediumPct}% medium, ${hardPct}% hard, ordered from easier to harder.`
      : DIFFICULTY_GUIDANCE[difficulty];

  const systemInstruction = [
    'You are an expert school mathematics teacher and curriculum editor for the MathKAA platform.',
    `Write ALL question prompts and solution step explanations in natural, grammatically accurate ${LANGUAGE_LABELS[locale]}.`,
    languageGuide(locale),
    'Verify every single calculation carefully so each answer is 100% mathematically accurate.',
    'Format mathematical expressions in clean KaTeX/LaTeX inside formulaLatex and answerLatex WITHOUT wrapping them in $ or $$. Leave formulaLatex empty string only when the question is purely verbal.',
    WORKSHEET_FORMAT_RULES,
    'When generating multiple variants, each variant MUST cover the exact same topic and difficulty structure, but with DIFFERENT numbers, expressions, or scenarios so students cannot copy from each other.',
    'Provide 1 to 3 concise, clear solutionSteps per question.',
  ]
    .filter(Boolean)
    .join(' ');

  const codes = ['A', 'B', 'C', 'D'];
  const userPrompt = [
    `Create a complete mathematics worksheet on the topic: "${customTopic}".`,
    `Grade band: ${gradeBand}.`,
    `Number of variants: ${variantCount} (codes: ${codes.slice(0, variantCount).join(', ')}).`,
    `Exact number of questions per variant: ${questionCount}.`,
    `Difficulty requirement: ${difficultyDetail}`,
    'Return strictly valid JSON matching the schema.',
  ].join('\n');

  const schema = {
    type: 'object',
    properties: {
      variants: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            code: { type: 'string' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  prompt: { type: 'string' },
                  formulaLatex: { type: 'string' },
                  answerLatex: { type: 'string' },
                  solutionSteps: { type: 'array', items: { type: 'string' } },
                  difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
                  points: { type: 'integer' },
                },
                required: ['prompt', 'answerLatex', 'solutionSteps', 'difficulty', 'points'],
              },
            },
          },
          required: ['code', 'questions'],
        },
      },
    },
    required: ['variants'],
  };

  const parsed = await callGeminiJson({
    apiKey,
    systemInstruction,
    userPrompt,
    schema,
    timing: WORKSHEET_TIMING,
  });

  const variants = (Array.isArray(parsed.variants) ? parsed.variants : [])
    .slice(0, variantCount)
    .map((variant, vIdx) => ({
      id: `var-${codes[vIdx] || vIdx + 1}-${Date.now().toString(36)}-${vIdx}`,
      code: codes[vIdx] || variant.code || String(vIdx + 1),
      questions: (Array.isArray(variant.questions) ? variant.questions : [])
        .slice(0, questionCount)
        .map((item, qIdx) => {
          const diffVal =
            item.difficulty === 'easy' || item.difficulty === 'medium' || item.difficulty === 'hard'
              ? item.difficulty
              : difficulty === 'mixed'
                ? 'medium'
                : difficulty;
          return {
            id: `ct-${Date.now().toString(36)}-${vIdx}-${qIdx}-${Math.random().toString(36).slice(2, 5)}`,
            topicId: 'custom-topic',
            difficulty: diffVal,
            source: 'ai',
            prompt: plainMath(item.prompt, locale),
            formulaLatex: hideAnswer(item.formulaLatex, item.answerLatex),
            answerLatex: String(item.answerLatex || '').trim(),
            solutionSteps: Array.isArray(item.solutionSteps)
              ? item.solutionSteps.map((s) => plainMath(s, locale)).filter(Boolean)
              : [],
            points:
              typeof item.points === 'number' && item.points >= 1 && item.points <= 20
                ? Math.round(item.points)
                : diffVal === 'easy'
                  ? 2
                  : diffVal === 'medium'
                    ? 3
                    : 5,
          };
        }),
    }));

  if (variants.length === 0 || variants[0].questions.length === 0) {
    throw Object.assign(new Error('Model returned no questions. Please try again.'), {
      httpStatus: 502,
    });
  }

  return { variants };
}

/* ============================================================================
 * Route 3 (KAAAqıl): POST /api/aqil/solve
 *   Supports mode: 'explain' | 'hint' | 'check'
 * ========================================================================== */
async function handleAqilSolve(body, apiKey) {
  const problem = typeof body.problem === 'string' ? body.problem.trim().slice(0, 600) : '';
  if (!problem) {
    throw Object.assign(new Error('Math problem text or expression is required.'), {
      httpStatus: 400,
    });
  }

  const locale =
    typeof body.locale === 'string' && LANGUAGE_LABELS[body.locale] ? body.locale : 'kaa';
  const mode =
    body.mode === 'hint' || body.mode === 'check' || body.mode === 'explain'
      ? body.mode
      : 'explain';
  const gradeBand =
    typeof body.gradeBand === 'string' && VALID_GRADE_BANDS.has(body.gradeBand)
      ? body.gradeBand
      : '7-9';
  const studentAnswer =
    typeof body.studentAnswer === 'string' ? body.studentAnswer.trim().slice(0, 200) : '';

  const modeGuidance = {
    explain:
      'Solve the problem step-by-step clearly for a school student. Show 2 to 6 concise pedagogical steps and the exact finalAnswerLatex.',
    hint:
      'Do NOT spoil the entire final answer immediately in the hint. Give a clear guiding hint and only the first 1-2 setup steps so the student can finish it themselves. Still include the verified finalAnswerLatex in the JSON field.',
    check:
      'Check the student answer against the exact mathematical solution. Set isCorrect to true or false, write supportive feedback explaining any mistake if incorrect, and provide the clear step-by-step solution.',
  };

  const systemInstruction = [
    'You are KAAAqıl, a patient, accurate school mathematics tutor for the MathKAA platform.',
    `Write ALL text (summary, step titles, explanations, hint, feedback) strictly in natural, grammatically accurate ${LANGUAGE_LABELS[locale]}.`,
    languageGuide(locale),
    'Verify all arithmetic and algebra carefully so every step and the final answer are 100% mathematically correct.',
    'Write valid KaTeX/LaTeX inside formulaLatex and finalAnswerLatex WITHOUT wrapping in $ or $$.',
    modeGuidance[mode],
  ]
    .filter(Boolean)
    .join(' ');

  const userPrompt = [
    `Problem: ${problem}`,
    `Grade band: ${gradeBand}.`,
    `Tutor mode: ${mode}.`,
    mode === 'check' && studentAnswer ? `Student's proposed answer: ${studentAnswer}` : '',
    'Return strictly valid JSON matching the schema.',
  ]
    .filter(Boolean)
    .join('\n');

  const schema = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      finalAnswerLatex: { type: 'string' },
      hint: { type: 'string' },
      isCorrect: { type: 'boolean' },
      feedback: { type: 'string' },
      steps: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            explanation: { type: 'string' },
            formulaLatex: { type: 'string' },
          },
          required: ['title', 'explanation'],
        },
      },
    },
    required: ['summary', 'finalAnswerLatex', 'steps'],
  };

  const parsed = await callGeminiJson({
    apiKey,
    systemInstruction,
    userPrompt,
    schema,
    timing: TUTOR_TIMING,
    lowThinking: true,
  });

  return {
    mode,
    summary: cleanText(parsed.summary, locale),
    finalAnswerLatex: String(parsed.finalAnswerLatex || '').trim(),
    hint: cleanText(parsed.hint, locale),
    // The model fills these in even when there is no student answer to judge.
    isCorrect: mode === 'check' && typeof parsed.isCorrect === 'boolean' ? parsed.isCorrect : undefined,
    feedback: mode === 'check' ? cleanText(parsed.feedback, locale) : '',
    steps: Array.isArray(parsed.steps)
      ? parsed.steps.slice(0, 8).map((step) => ({
          title: cleanText(step.title, locale),
          explanation: cleanText(step.explanation, locale),
          formulaLatex:
            typeof step.formulaLatex === 'string' && step.formulaLatex.trim()
              ? step.formulaLatex.trim()
              : undefined,
        }))
      : [],
  };
}

/* ============================================================================
 * Route 4 (KAAJarat): POST /api/jarat/generate-cards
 *   One printable set: { format, topic, grade, locale, count, extraNote } -> { deckPatch }
 * ========================================================================== */
const textObject = (...names) => ({
  type: 'object',
  properties: Object.fromEntries(names.map((name) => [name, { type: 'string' }])),
  required: names,
});
const listOf = (items) => ({ type: 'array', items });

const JARAT_LABELS = {
  kaa: { subtitle: (grade) => `${grade}-klass · KAAAqıl járdeminde tayarlanǵan`, card: (n) => `${n}-kartoshka` },
  uz: { subtitle: (grade) => `${grade}-sinf · KAAAqıl yordamida tayyorlangan`, card: (n) => `${n}-kartochka` },
  ru: { subtitle: (grade) => `${grade} класс · Подготовлено с KAAAqıl`, card: (n) => `Карточка ${n}` },
};

const PAIR_SCHEMA = listOf(textObject('prompt', 'promptLatex', 'answer', 'answerLatex'));
// Without a plan the model gives several questions the same answer (x = 3 again and again).
const PAIR_TASK = (count) =>
  `First fill answerPlan with ${count} answers that suit the topic and are all different in value. ` +
  `Then write one question for each of them, in that order, varying the numbers and the kind of question. Create ${count} question and answer pairs. Put a pure expression or equation in promptLatex and leave prompt empty; put words in prompt. ` +
  'Put the answer in answerLatex and leave answer empty, unless the answer is a word. Every answer must be different in value, not only in form (1/2 and 2/4 are the same answer).';

const JARAT_FORMATS = {
  matching: { key: 'pairs', schema: PAIR_SCHEMA, task: PAIR_TASK, plan: true },
  domino: { key: 'pairs', schema: PAIR_SCHEMA, task: PAIR_TASK, plan: true },
  exit_ticket: {
    key: 'exitTicket',
    schema: textObject('prompt1', 'formula1Latex', 'answer1Latex', 'prompt2', 'formula2Latex', 'answer2Latex'),
    task: () => 'Create a 5-minute exit ticket: two short problems, the second a little harder, each with its exact answer.',
  },
  reference: {
    key: 'reference',
    schema: {
      type: 'object',
      properties: {
        ...textObject('ruleTitle', 'ruleSummary', 'mainFormulaLatex', 'examplePrompt', 'exampleLatex').properties,
        steps: listOf({ type: 'string' }),
      },
      required: ['ruleTitle', 'ruleSummary', 'mainFormulaLatex', 'steps', 'examplePrompt', 'exampleLatex'],
    },
    task: () =>
      'Create a small notebook reference card: a rule title, a summary of 1-2 sentences, the main formula, 3 short steps without numbers, and one fully worked example in exampleLatex.',
  },
  error_spot: {
    key: 'errorSpots',
    schema: listOf(textObject('taskPrompt', 'wrongWorkLatex', 'correctExplanation', 'correctLatex')),
    task: () =>
      'Create 4 "find the mistake" cards. taskPrompt is a concrete exercise with numbers. wrongWorkLatex is a student\'s written calculation or equation with its wrong result, never a sentence (for example 20\\% \\cdot 50 = 1000), showing a mistake students really make. correctExplanation says in one sentence what is wrong. correctLatex is the corrected work.',
  },
  tiered: {
    key: 'tieredCards',
    schema: listOf({
      type: 'object',
      properties: {
        tier: { type: 'string', enum: ['A', 'B', 'C'] },
        ...textObject('prompt', 'formulaLatex', 'hint', 'answer').properties,
      },
      required: ['tier', 'prompt', 'formulaLatex', 'hint', 'answer'],
    }),
    task: () =>
      'Create 6 cards: two of tier A (easy, with a helpful hint that does not give the answer), two of tier B (grade level, empty hint) and two of tier C (challenging, empty hint). formulaLatex holds only an expression or equation the student has to work on; if the prompt says everything, leave it empty and never put the solution formula there. answer is LaTeX.',
  },
};

const JARAT_RETRY_MIN_MS = 35_000;

async function handleJaratCards(body, apiKey) {
  const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 180) : '';
  const format = Object.hasOwn(JARAT_FORMATS, body.format) ? JARAT_FORMATS[body.format] : null;
  if (topic.length < 2 || !format) {
    throw Object.assign(new Error('Topic and card format are required.'), { httpStatus: 400 });
  }
  const locale = Object.hasOwn(LANGUAGE_LABELS, body.locale) ? body.locale : 'kaa';
  const grade = parsePositiveInt(body.grade, 7, 5, 11);
  const count = parsePositiveInt(body.count, 6, 4, 10);
  const extraNote = typeof body.extraNote === 'string' ? body.extraNote.trim().slice(0, 240) : '';

  const request = {
    apiKey,
    systemInstruction: [
      'You are a senior school mathematics teacher preparing printed classroom cards for the MathKAA platform.',
      `Write ALL words strictly in ${LANGUAGE_LABELS[locale]}.`,
      languageGuide(locale),
      'Work out every problem twice, so that every answer is 100% mathematically exact.',
      'Fields whose names end in Latex hold only valid KaTeX without $ signs and without words; write \\log, \\sin and \\% with a backslash.',
      'In all other fields write mathematics as plain text (2/9, 3 · 4, x², √5) without LaTeX commands.',
      'Students see the prompt, its formula and the hint, so these must never contain the answer.',
      'Address the student with a short command, such as "solve" or "calculate".',
      'Keep every text short: it must fit on a small paper card.',
    ]
      .filter(Boolean)
      .join(' '),
    userPrompt: [
      `Topic: ${topic}`,
      `Grade: ${grade}.`,
      // Two spare pairs, because repeated answers are removed below.
      `Task: ${format.task(count + 2)}`,
      extraNote ? `Teacher's wish: ${extraNote}` : '',
      'Return strictly valid JSON matching the schema.',
    ]
      .filter(Boolean)
      .join('\n'),
    schema: {
      type: 'object',
      properties: {
        ...(format.plan ? { answerPlan: listOf({ type: 'string' }) } : {}),
        [format.key]: format.schema,
      },
      required: [...(format.plan ? ['answerPlan'] : []), format.key],
      ...(format.plan ? { propertyOrdering: ['answerPlan', format.key] } : {}),
    },
  };

  // Now and then the model returns too few usable cards. One more try usually helps, if there is time for it.
  const startedAt = Date.now();
  let received = 0;
  let best = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const totalMs = WORKSHEET_TIMING.totalMs - (Date.now() - startedAt);
    if (attempt > 0 && totalMs < JARAT_RETRY_MIN_MS) break;
    let parsed;
    try {
      const used = format.plan && best ? best.map((pair) => pair.answer || pair.answerLatex) : [];
      const userPrompt = used.length
        ? `${request.userPrompt}\nThese answers are already taken, use others: ${used.join('; ')}`
        : request.userPrompt;
      parsed = await callGeminiJson({ ...request, userPrompt, timing: { ...WORKSHEET_TIMING, totalMs } });
    } catch (err) {
      if (best) break;
      throw err;
    }
    // Some models leave out the outer object or wrap it in a list.
    let raw =
      parsed?.[format.key] ?? (Array.isArray(parsed) ? (parsed[0]?.[format.key] ?? parsed) : parsed);
    // Pairs of the first try are kept, and the second one fills the gaps.
    if (format.plan && Array.isArray(raw)) raw = [...(best || []), ...raw];
    const content = jaratContent({ key: format.key, raw, locale, count, topic });
    if (content) best = content;
    if (content && !(format.plan && content.length < count * 0.75)) break;
    received = Array.isArray(raw) ? raw.length : 0;
    console.warn(`Incomplete ${format.key}: ${JSON.stringify(parsed)?.slice(0, 600)}`);
  }
  if (best && !(format.plan && best.length < 4)) {
    return {
      ok: true,
      deckPatch: { title: topic, subtitle: JARAT_LABELS[locale].subtitle(grade), [format.key]: best },
    };
  }
  throw Object.assign(new Error(`The model returned an incomplete card set (${format.key}: ${received}).`), {
    httpStatus: 502,
    safeMessage: true,
  });
}

/** Checked cards in the shape KAAJarat uses, or null when too little of the answer is usable. */
function jaratContent({ key, raw, locale, count, topic }) {
  const words = (value) => plainMath(typeof value === 'string' ? value : '', locale).slice(0, 400);
  const latex = (value) => {
    const text = (typeof value === 'string' ? value : '').trim().replace(/^\$+|\$+$/g, '').trim().slice(0, 400);
    // An alignment mark outside a table breaks the whole formula.
    return text.includes('\\begin') ? text : text.replace(/(?<!\\)&\s*/g, '');
  };
  const items = (Array.isArray(raw) ? raw : []).filter((item) => item && typeof item === 'object');
  const labels = JARAT_LABELS[locale];
  let content = null;

  if (key === 'pairs') {
    const answers = new Set();
    content = items
      .map((item) => ({
        prompt: words(item.prompt),
        promptLatex: hideAnswer(latex(item.promptLatex), latex(item.answerLatex)) || '',
        answer: words(item.answer),
        answerLatex: latex(item.answerLatex),
      }))
      .filter((pair) => {
        // Two cards with one answer would make the set unsolvable.
        const answer = (pair.answer + pair.answerLatex).replace(/\s+/g, '').toLowerCase().replace(/^[a-z]=/, '');
        if (!answer || !(pair.prompt || pair.promptLatex) || answers.has(answer)) return false;
        return answers.add(answer);
      })
      .slice(0, count)
      .map((pair, idx) => ({ id: `ai-p-${idx}`, ...pair }));
  } else if (key === 'errorSpots') {
    content = items
      .map((item) => ({
        taskPrompt: words(item.taskPrompt),
        wrongWorkLatex: latex(item.wrongWorkLatex),
        correctExplanation: words(item.correctExplanation),
        correctLatex: latex(item.correctLatex),
      }))
      .filter((card) => card.wrongWorkLatex && card.correctLatex && card.wrongWorkLatex !== card.correctLatex)
      .slice(0, 6)
      .map((card, idx) => ({ id: `ai-es-${idx}`, title: labels.card(idx + 1), ...card }));
  } else if (key === 'tieredCards') {
    content = items
      .map((item) => ({
        tier: ['A', 'B', 'C'].includes(item.tier) ? item.tier : 'B',
        prompt: words(item.prompt),
        formulaLatex: hideAnswer(latex(item.formulaLatex), latex(item.answer)) || '',
        hint: words(item.hint),
        answer: latex(item.answer),
      }))
      .filter((card) => card.answer && (card.prompt || card.formulaLatex))
      .sort((one, two) => one.tier.localeCompare(two.tier))
      .slice(0, 6)
      .map((card, idx) => ({ id: `ai-tr-${idx}`, ...card }));
  } else if (key === 'exitTicket') {
    const [answer1, answer2] = [latex(raw?.answer1Latex), latex(raw?.answer2Latex)];
    if (answer1 && answer2) {
      content = {
        prompt1: words(raw.prompt1),
        formula1Latex: hideAnswer(latex(raw.formula1Latex), answer1) || '',
        prompt2: words(raw.prompt2),
        formula2Latex: hideAnswer(latex(raw.formula2Latex), answer2) || '',
        answerKey: `1) $${answer1}$   |   2) $${answer2}$`,
      };
    }
  } else if (latex(raw?.mainFormulaLatex)) {
    content = {
      ruleTitle: words(raw.ruleTitle) || topic,
      ruleSummary: words(raw.ruleSummary),
      mainFormulaLatex: latex(raw.mainFormulaLatex),
      steps: (Array.isArray(raw.steps) ? raw.steps : []).map(words).filter(Boolean).slice(0, 5),
      examplePrompt: words(raw.examplePrompt),
      exampleLatex: latex(raw.exampleLatex),
    };
  }

  return content?.length === 0 ? null : content;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = parseAllowedOrigins(env);
    const corsHeaders = getCorsHeaders(origin, allowedOrigins);
    const isOriginAllowed =
      Boolean(origin) && allowedOrigins.has(origin.trim().replace(/\/+$/, '').toLowerCase());

    // Preflight CORS
    if (request.method === 'OPTIONS') {
      if (!isOriginAllowed) {
        return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Health check
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return jsonResponse(
        {
          ok: true,
          service: 'mathkaa-ai-proxy',
          version: '2.11',
          storage: env?.RATE_LIMIT_KV ? 'cloudflare-kv' : 'cache-fallback',
          limits: {
            perMinute: parsePositiveInt(env?.RATE_LIMIT_PER_MIN, 8, 1, 120),
            perDay: parsePositiveInt(env?.RATE_LIMIT_PER_DAY, 60, 1, 5000),
          },
          routes: [
            'POST /api/worksheets/generate-custom',
            'POST /api/worksheets/ai-problems',
            'POST /api/aqil/solve',
            'POST /api/jarat/generate-cards',
          ],
        },
        200,
        corsHeaders
      );
    }

    // Only allow known POST API endpoints
    const isSupportedPost =
      request.method === 'POST' &&
      (url.pathname === '/api/worksheets/ai-problems' ||
        url.pathname === '/api/worksheets/generate-custom' ||
        url.pathname === '/api/aqil/solve' ||
        url.pathname === '/api/jarat/generate-cards');

    if (!isSupportedPost) {
      return jsonResponse({ error: 'Not found.' }, 404, corsHeaders);
    }

    // Enforce strict Origin allowlist on POST requests
    if (!isOriginAllowed) {
      return jsonResponse({ error: 'Forbidden origin.' }, 403, corsHeaders);
    }

    // Check API key secret
    const apiKey = typeof env?.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
    if (!apiKey) {
      return jsonResponse(
        { error: 'GEMINI_API_KEY secret is not configured on this Worker.' },
        503,
        corsHeaders
      );
    }

    // Parse & validate JSON body (max 16 KB) before calling AI
    const parsedReq = await parseJsonBody(request);
    if (parsedReq.error) {
      return jsonResponse({ error: parsedReq.error }, parsedReq.status, corsHeaders);
    }

    // Per-IP rate limiting (minute + daily)
    const rate = await enforceIpRateLimit(request, env);
    const responseHeaders = { ...corsHeaders, ...rate.headers };

    if (!rate.allowed) {
      const reqLocale =
        typeof parsedReq.body?.locale === 'string' && RATE_LIMIT_MESSAGES[parsedReq.body.locale]
          ? parsedReq.body.locale
          : 'kaa';
      return jsonResponse(
        {
          error: RATE_LIMIT_MESSAGES[reqLocale][rate.reason],
          retryAfter: rate.retryAfter,
          code: 'RATE_LIMITED',
        },
        429,
        responseHeaders
      );
    }

    try {
      if (url.pathname === '/api/worksheets/ai-problems') {
        const result = await handleWorksheetAiProblems(parsedReq.body, apiKey);
        return jsonResponse(result, 200, responseHeaders);
      }

      if (url.pathname === '/api/worksheets/generate-custom') {
        const result = await handleWorksheetGenerateCustom(parsedReq.body, apiKey);
        return jsonResponse(result, 200, responseHeaders);
      }

      if (url.pathname === '/api/aqil/solve') {
        const result = await handleAqilSolve(parsedReq.body, apiKey);
        return jsonResponse(result, 200, responseHeaders);
      }

      if (url.pathname === '/api/jarat/generate-cards') {
        const result = await handleJaratCards(parsedReq.body, apiKey);
        return jsonResponse(result, 200, responseHeaders);
      }

      return jsonResponse({ error: 'Not found.' }, 404, responseHeaders);
    } catch (err) {
      if (err?.code === 'UPSTREAM_BUSY') {
        const message =
          UPSTREAM_BUSY_MESSAGES[parsedReq.body?.locale] || UPSTREAM_BUSY_MESSAGES.kaa;
        return jsonResponse({ error: message, code: err.code }, 503, {
          ...responseHeaders,
          'Retry-After': '60',
        });
      }
      const status =
        err && typeof err === 'object' && typeof err.httpStatus === 'number'
          ? err.httpStatus
          : 500;
      const message =
        err instanceof Error && (status < 500 || err.safeMessage)
          ? err.message
          : 'AI proxy encountered an error. Please try again.';
      return jsonResponse({ error: message }, status, responseHeaders);
    }
  },
};
