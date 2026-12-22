import assert from 'node:assert/strict';

const ORIGIN = 'https://bayniyazov0518.github.io';
const SOLUTION = { summary: 'ok', finalAnswerLatex: 'x = 6', steps: [{ title: 't', explanation: 'e', formulaLatex: '2x = 12' }] };
const realFetch = globalThis.fetch;
const realWarn = console.warn;
let loads = 0;

// Each case loads a fresh worker, so the remembered model never leaks between cases.
async function withWorker(statusFor, run) {
  const { default: worker } = await import(`../cloudflare-worker/worker.mjs?case=${loads++}`);
  const called = [];
  globalThis.fetch = async url => {
    const model = /models\/([^:?]+):generateContent/.exec(String(url))?.[1];
    if (!model) return Response.json({ models: [] });
    called.push(model);
    const status = statusFor(model, called.length);
    if (status !== 200) return Response.json({ error: { message: 'upstream detail' } }, { status });
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(SOLUTION) }] } }] });
  };
  console.warn = () => {};
  const solve = async (locale = 'kaa') => {
    const response = await worker.fetch(new Request('https://proxy.test/api/aqil/solve', {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ problem: '2x + 5 = 17', locale }),
    }), { GEMINI_API_KEY: 'test' });
    return { response, body: await response.json() };
  };
  try {
    await run({ solve, called });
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
