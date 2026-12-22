import assert from 'node:assert/strict';

const ORIGIN = 'https://bayniyazov0518.github.io';
const SOLUTION = { summary: 'ok', isCorrect: true, feedback: 'Good',  finalAnswerLatex: 'x = 6', steps: [{ title: 't', explanation: 'e', formulaLatex: '2x = 12' }] };
const realFetch = globalThis.fetch;
const realWarn = console.warn;
let loads = 0;

// Each case loads a fresh worker, so the remembered model never leaks between cases.
async function withWorker(statusFor, run, solution = SOLUTION) {
  const { default: worker } = await import(`../cloudflare-worker/worker.mjs?case=${loads++}`);
  const called = [];
  const aborted = [];
  const sent = [];
  globalThis.fetch = async (url, init) => {
    const model = /models\/([^:?]+):generateContent/.exec(String(url))?.[1];
    if (!model) return Response.json({ models: [] });
    called.push(model);
    sent.push(JSON.parse(init.body));
    const status = statusFor(model, called.length);
    if (status === 'hang') {
      return new Promise((_, reject) => init.signal.addEventListener('abort', () => {
        aborted.push(model);
        reject(init.signal.reason);
      }));
    }
    if (status !== 200) return Response.json({ error: { message: 'upstream detail' } }, { status });
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(solution) }] } }] });
  };
  console.warn = () => {};
  const solve = async (locale = 'kaa', extra = {}) => {
    const response = await worker.fetch(new Request('https://proxy.test/api/aqil/solve', {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ problem: '2x + 5 = 17', locale, ...extra }),
    }), { GEMINI_API_KEY: 'test' });
    return { response, body: await response.json() };
  };
  try {
    await run({ solve, called, aborted, sent });
  } finally {
    globalThis.fetch = realFetch;
    console.warn = realWarn;
  }
}

for (const status of [500, 502, 503, 504]) {
  await withWorker(model => (model === 'gemini-flash-latest' ? status : 200), async ({ solve, called }) => {
    const { response, body } = await solve();
    assert.equal(response.status, 200);
    assert.equal(body.finalAnswerLatex, 'x = 6');
    assert.equal(called.length, 2);
  });
}
console.log('PASS AI proxy uses the next model when one is overloaded');

await withWorker((model, call) => (call === 1 ? 503 : 200), async ({ solve, called }) => {
  await solve();
  await solve();
  assert.equal(called.at(-1), 'gemini-flash-latest');
});
console.log('PASS AI proxy returns to the preferred model after an overload');

await withWorker(() => 503, async ({ solve, called }) => {
  for (const [locale, text] of [['kaa', /júdá bánt/], ['uz', /juda band/], ['ru', /перегружен/]]) {
    const { response, body } = await solve(locale);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('Retry-After'), '60');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
    assert.equal(body.code, 'UPSTREAM_BUSY');
    assert.match(body.error, text);
  }
  assert.equal(new Set(called).size, called.length / 3);
});
console.log('PASS AI proxy reports a full overload in KAA, UZ and RU');

for (const [upstream, expected] of [[429, 429], [400, 502]]) {
  await withWorker(() => upstream, async ({ solve, called }) => {
    assert.equal((await solve()).response.status, expected);
    assert.equal(called.length, 1);
  });
}
console.log('PASS AI proxy still stops on quota and request errors');

// Run the worker's clock 100 times faster, so the real time limits are tested in milliseconds.
async function withFastClock(run) {
  const realNow = Date.now;
  const realSetTimeout = globalThis.setTimeout;
  const start = realNow();
  Date.now = () => start + (realNow() - start) * 100;
  globalThis.setTimeout = (callback, ms) => realSetTimeout(callback, ms / 100);
  try {
    await run(() => Date.now() - start);
  } finally {
    Date.now = realNow;
    globalThis.setTimeout = realSetTimeout;
  }
}

await withFastClock(elapsed => withWorker(model => (model === 'gemini-flash-latest' ? 'hang' : 200), async ({ solve, called, aborted }) => {
  const { response, body } = await solve();
  assert.equal(response.status, 200);
  assert.equal(body.finalAnswerLatex, 'x = 6');
  assert.equal(called.length, 2);
  assert.deepEqual(aborted, ['gemini-flash-latest']);
  assert.ok(elapsed() >= 6_900 && elapsed() < 20_000);
}));
console.log('PASS AI proxy starts another model when one is slow and cancels the loser');

await withFastClock(elapsed => withWorker(() => 'hang', async ({ solve, called, aborted }) => {
  const { response, body } = await solve();
  assert.equal(response.status, 503);
  assert.equal(body.code, 'UPSTREAM_BUSY');
  assert.equal(aborted.length, called.length);
  assert.ok(elapsed() < 25_000, 'must answer before KAAAqıl gives up at 25 s');
}));
console.log('PASS AI proxy answers before the KAAAqıl time limit when every model hangs');

await withWorker(() => 200, async ({ solve }) => {
  const explained = (await solve()).body;
  assert.equal('isCorrect' in explained, false);
  assert.equal(explained.feedback, '');
  assert.equal((await solve('kaa', { mode: 'check', studentAnswer: '6' })).body.isCorrect, true);
});
console.log('PASS AI proxy grades only when a student answer is being checked');

await withWorker(() => 200, async ({ solve, sent }) => {
  for (const locale of ['kaa', 'uz', 'ru']) await solve(locale);
  const [kaa, uz, ru] = sent.map(body => body.systemInstruction.parts[0].text);
  assert.match(kaa, /equation = teńleme/);
  for (const other of [uz, ru]) assert.doesNotMatch(other, /KARAKALPAK LANGUAGE RULES/);
});
console.log('PASS AI proxy sends Karakalpak spelling rules and terms only for KAA');

const MISSPELLED = {
  ...SOLUTION,
  summary: "Kvadrat ten'lemenin' koreni 5 ke ten' boladı.",
  hint: "Tuwındı: (uv)' = u'v + uv', f'(x), sin'x, 'san' sózi.",
  steps: [{ title: 'Teñleme', explanation: 'Sanlardıń qosındısı', formulaLatex: "f'(x) = u'v" }],
};
await withWorker(() => 200, async ({ solve }) => {
  const { body } = await solve('kaa');
  assert.equal(body.summary, 'Kvadrat teńlemeniń koreni 5 ke teń boladı.');
  assert.equal(body.hint, MISSPELLED.hint);
  assert.deepEqual(body.steps, [{ ...MISSPELLED.steps[0], title: 'Teńleme' }]);
  assert.equal((await solve('uz')).body.summary, MISSPELLED.summary);
}, MISSPELLED);
console.log('PASS AI proxy repairs Karakalpak letters without touching formulas or Uzbek');
