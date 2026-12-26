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
  const solve = async (locale = 'kaa', extra = {}, route = 'aqil/solve') => {
    const response = await worker.fetch(new Request(`https://proxy.test/api/${route}`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ problem: '2x + 5 = 17', locale, ...extra }),
    }), { GEMINI_API_KEY: 'test', RATE_LIMIT_PER_MIN: '50' });
    return { response, body: await response.json() };
  };
  try {
    await run({ solve, called, aborted, sent });
  } finally {
    globalThis.fetch = realFetch;
    console.warn = realWarn;
  }
}

for (const status of [429, 500, 502, 503, 504]) {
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

await withWorker(() => 400, async ({ solve, called }) => {
  assert.equal((await solve()).response.status, 502);
  assert.equal(called.length, 1);
});
console.log('PASS AI proxy still stops on request errors');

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

const question = (prompt, formulaLatex, answerLatex, solutionSteps) =>
  ({ prompt, formulaLatex, answerLatex, solutionSteps, difficulty: 'easy', points: 2 });
const QUESTIONS = [
  question('Kitaptıń \\frac{2}{9} bólegin, soń $\\frac{x+1}{9}$ bólegin oqıdı.', '\\frac{2}{9} + \\frac{4}{9} = \\frac{2}{3}', '\\frac{2}{3}',
    ['Bólsheklerdi qosamız: \\frac{2}{9} + \\frac{4}{9}.', '\\frac{6}{9} = \\frac{2}{3}']),
  question('Teńlemeni sheshiń.', 'x - 4 = 3', '3', ['x = 7']),
];
for (const [route, extra, pick] of [
  ['worksheets/ai-problems', { count: 2 }, body => body.problems],
  ['worksheets/generate-custom', { customTopic: 'Bólshekler', questionCount: 2 }, body => body.variants[0].questions],
]) {
  await withWorker(() => 200, async ({ solve }) => {
    const [verbal, equation] = pick((await solve('kaa', extra, route)).body);
    assert.equal(verbal.prompt, 'Kitaptıń 2/9 bólegin, soń (x+1)/9 bólegin oqıdı.');
    assert.equal(verbal.formulaLatex, '\\frac{2}{9} + \\frac{4}{9}');
    assert.equal(verbal.answerLatex, '\\frac{2}{3}');
    assert.deepEqual(verbal.solutionSteps, ['Bólsheklerdi qosamız: 2/9 + 4/9.', '\\frac{6}{9} = \\frac{2}{3}']);
    assert.equal(equation.formulaLatex, 'x - 4 = 3');
  }, { problems: QUESTIONS, variants: [{ code: 'A', questions: QUESTIONS }] });
}
console.log('PASS AI worksheets hide the answer and show readable math in text');

await withWorker(() => 200, async () => {
  const { default: worker } = await import(`../cloudflare-worker/worker.mjs?case=${loads++}`);
  const remaining = async ip => {
    const response = await worker.fetch(new Request('https://proxy.test/api/aqil/solve', {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
      body: JSON.stringify({ problem: '2x + 5 = 17', locale: 'kaa' }),
    }), { GEMINI_API_KEY: 'test' });
    return Number(response.headers.get('X-RateLimit-Remaining-Day'));
  };
  // One /64 shares a limit, however its addresses are written.
  assert.equal(await remaining('2001:db8:0:1::1'), 59);
  assert.equal(await remaining('2001:DB8:0:1:ffff:2:3:4'), 58);
  assert.equal(await remaining('2001:0db8:0000:0001::9'), 57);
  assert.equal(await remaining('2001:db8:0:2::1'), 59);
  assert.equal(await remaining('2001:db8::1'), 59);
  assert.equal(await remaining('192.0.2.1'), 59);
  assert.equal(await remaining('192.0.2.2'), 59);
  assert.equal(await remaining('::ffff:192.0.2.1'), 58);
});
console.log('PASS AI proxy counts one IPv6 /64 network as one visitor');

const pair = (promptLatex, answerLatex) => ({ prompt: '', promptLatex, answer: '', answerLatex });
const CARDS = {
  pairs: [pair('2 + 3 = 5', '5'), pair('$2x = 6$', 'x = 3'), pair('1 + 4', ' 5 '), pair('4 + 4', '8'), pair('9', ''), null, pair('3 \\cdot 3', '9')],
  exitTicket: { prompt1: "Ten'lemeni sheshiń", formula1Latex: 'x + 1 = 3', answer1Latex: 'x = 2', prompt2: 'Esaplań', formula2Latex: '6 : 2 = 3', answer2Latex: '3' },
  reference: { ruleTitle: 'Qaǵıyda', ruleSummary: 'Bólshek \\frac{1}{2} mánisi', mainFormulaLatex: 'S = ab', steps: ['a', 5, 'b'], examplePrompt: 'Mısal', exampleLatex: 'S = 6' },
  errorSpots: [
    { taskPrompt: 'Esaplań', wrongWorkLatex: '2^3 = 6', correctExplanation: 'Dáreje kóbeytiw emes.', correctLatex: '2^3 = 8' },
    { taskPrompt: 'Esaplań', wrongWorkLatex: '1 + 1 = 2', correctExplanation: '-', correctLatex: '1 + 1 = 2' },
  ],
  tieredCards: [
    { tier: 'C', prompt: 'c', formulaLatex: '', hint: '', answer: '3' }, { tier: 'A', prompt: 'a', formulaLatex: '2 + 2 = 4', hint: 'h', answer: '4' },
    { tier: 'A', prompt: 'answer is missing', formulaLatex: '', hint: '', answer: '' },
  ],
};
const changing = { now: null, toJSON() { return this.now; } };
const cards = (format, extra = {}) => ['kaa', { topic: 'Teńlemeler', format, grade: 7, ...extra }, 'jarat/generate-cards'];
await withWorker(() => 200, async ({ solve, called, sent }) => {
  const patch = async format => (await solve(...cards(format))).body.deckPatch;
  for (const format of ['matching', 'domino']) {
    const { title, subtitle, pairs } = await patch(format);
    assert.equal(title, 'Teńlemeler');
    assert.equal(subtitle, '7-klass · KAAAqıl járdeminde tayarlanǵan');
    // The repeated answer, the empty answer and the null are gone; the printed question has no answer in it.
    assert.deepEqual(pairs.map(item => [item.promptLatex, item.answerLatex]),
      [['2 + 3', '5'], ['2x = 6', 'x = 3'], ['4 + 4', '8'], ['3 \\cdot 3', '9']]);
  }
  const { exitTicket } = await patch('exit_ticket');
  assert.equal(exitTicket.prompt1, 'Teńlemeni sheshiń');
  assert.equal(exitTicket.formula2Latex, '6 : 2');
  assert.equal(exitTicket.answerKey, '1) $x = 2$   |   2) $3$');
  const { reference } = await patch('reference');
  assert.equal(reference.ruleSummary, 'Bólshek 1/2 mánisi');
  assert.deepEqual(reference.steps, ['a', 'b']);
  assert.deepEqual((await patch('error_spot')).errorSpots.map(item => [item.title, item.correctLatex]), [['1-kartoshka', '2^3 = 8']]);
  assert.deepEqual((await patch('tiered')).tieredCards.map(item => [item.tier, item.formulaLatex]), [['A', '2 + 2'], ['C', '']]);
  assert.match(sent[0].systemInstruction.parts[0].text, /KARAKALPAK LANGUAGE RULES/);
  const before = called.length;
  for (const bad of [cards('constructor'), cards('other'), cards('domino', { topic: ' ' })]) {
    assert.equal((await solve(...bad)).response.status, 400);
  }
  assert.equal(called.length, before, 'A bad request must not reach the model');
}, CARDS);
for (const empty of [{}, { pairs: 'x' }, { pairs: CARDS.pairs.slice(0, 3) }, null]) {
  await withWorker(() => 200, async ({ solve }) => {
    for (const format of ['matching', 'exit_ticket', 'reference', 'error_spot', 'tiered']) {
      assert.equal((await solve(...cards(format))).response.status, 502);
    }
  }, empty);
}
// The first answer is too short, the second one is good. A bare list is accepted as well.
for (const answers of [[{ pairs: CARDS.pairs.slice(0, 2) }, CARDS], [CARDS.pairs, CARDS], [[CARDS], {}], [CARDS, { pairs: 'x' }]]) {
  await withWorker((_, call) => { Object.assign(changing, { now: answers[Math.min(call, answers.length) - 1] }); return 200; }, async ({ solve, called }) => {
    assert.equal((await solve(...cards('domino', { count: 6 }))).body.deckPatch.pairs.length, 4);
    assert.equal(called.length, answers.length);
  }, changing);
}
await withFastClock(() => withWorker(() => 200, async ({ solve, called }) => {
  const { body } = await solve(...cards('domino'));
  assert.match(body.error, /incomplete card set \(pairs: \d\)/);
  assert.ok(called.length <= 2);
}, { pairs: CARDS.pairs.slice(0, 1) }));
// The second try only fills the gaps, x = 5 and 5 count as one answer, and a stray & is removed.
await withWorker((_, call) => { changing.now = { pairs: call === 1 ? [pair('1 + & 4', '5'), pair('6', '6'), pair('7', '7')] : [pair('x = 5', 'x = 5'), pair('8', '8'), pair('9', '9')] }; return 200; }, async ({ solve, sent }) => {
  const { pairs } = (await solve(...cards('domino', { count: 6 }))).body.deckPatch;
  assert.deepEqual(pairs.map(item => item.answerLatex), ['5', '6', '7', '8', '9']);
  assert.deepEqual(pairs.map(item => item.id), ['ai-p-0', 'ai-p-1', 'ai-p-2', 'ai-p-3', 'ai-p-4']);
  assert.equal(pairs[0].promptLatex, '1 + 4');
  assert.match(sent[1].contents[0].parts[0].text, /already taken, use others: 5; 6; 7$/);
  assert.deepEqual(sent[0].generationConfig.responseSchema.propertyOrdering, ['answerPlan', 'pairs']);
}, changing);
// A full first answer is not asked for twice.
await withWorker(() => 200, async ({ solve, called }) => {
  await solve(...cards('domino', { count: 5 }));
  assert.equal(called.length, 1);
}, CARDS);
console.log('PASS AI cards for KAAJarat: six formats, no repeated answers, bad input refused');
