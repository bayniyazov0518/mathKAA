# MathKAA Shared AI Proxy (Cloudflare Worker)

Bul Cloudflare Worker **MathKAA** platformasınıń úsh bólimi — **KAATapsırma**, **KAAAqıl** hám **KAAJarat** ushın ortaq AI proxy bolıp isleydi. GitHub Pages sıyaqlı statik xostingte `GEMINI_API_KEY` gildi brauzerge shıǵarılmay, qáwipsiz túrde Cloudflare serverinde saqlanadı.

## Qorǵanıw hám sheklewler
- **GEMINI_API_KEY** tek Cloudflare Worker Secrets ishinde saqlanadı.
- **CORS tek ruqsat etilgen domenlerge**: standart boyınsha tek `https://bayniyazov0518.github.io` hám jergilikli `localhost` portları qabıl etiledi (`wrangler.toml` → `ALLOWED_ORIGINS`).
- **Hár bir IP ushın limit (`CF-Connecting-IP`)**:
  - Minutına: **8 soraw** (`RATE_LIMIT_PER_MIN`)
  - Kúnine: **60 soraw** (`RATE_LIMIT_PER_DAY`)
  - IPv6 adresleri `/64` tarmaǵı boyınsha birge sanaladı.
  - Limit asıp ketkende HTTP `429` hám `Retry-After` qaytadı.
- **Kiriw maǵlıwmatların tekseriw**: soraw kólemi maks. 16 KB, barlıq parametrler tekseriledi.

---

## 1-qádem: Worker-di jaylastırıw (Deploy)

### A-usıl: Wrangler CLI arqalı (usınıs etiledi)
```bash
cd cloudflare-worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

*(Qálewińiz boyınsha global KV sheklew ushın)*:
```bash
npx wrangler kv namespace create RATE_LIMIT_KV
```
Shıqqan `id` mánisin `wrangler.toml` faylındaǵı `[[kv_namespaces]]` bólimine qosıp, jáne `npx wrangler deploy` isletiń. (KV qosılmasa da, Worker avtomat túrde Cloudflare Cache arqalı IP limitin islete beredi.)

### B-usıl: Cloudflare Dashboard arqalı (terminal kerek emes)
1. `dash.cloudflare.com` → **Workers & Pages** → **Create Worker** (`mathkaa-ai-proxy`).
2. `worker.mjs` faylınıń kodın kóshirip qoyıń hám **Deploy** basıń.
3. **Settings → Variables and Secrets**:
   - **Secret** qosıń: `GEMINI_API_KEY` = sizdiń Gemini API gildińiz.
   - **Variables** qosıń (qálewińizge qaray): `ALLOWED_ORIGINS`, `RATE_LIMIT_PER_MIN`, `RATE_LIMIT_PER_DAY`.

Deploy bolǵannan keyin mısálı mınday adres alasız:
`https://mathkaa-ai-proxy.<sizdiń-subdomenińiz>.workers.dev`

---

## 2-qádem: KAATapsırma bólimin baylanıstırıw

GitHub Pages ushın build qılıwda (yamasa `.env.production` faylında) tómendegi ózgeriwshini kórsetiń:

```env
VITE_AI_PROXY_URL="https://mathkaa-ai-proxy.<sizdiń-subdomenińiz>.workers.dev"
```

Bul ózgeriwshi bos qaldırılsa, KAATapsırma lokal `/api/worksheets/...` jolın qollanadı.

---

## KAAJarat bólimin baylanıstırıw

KAAJarat `POST /api/jarat/generate-cards` jolın qollanadı (Worker 2.8 hám onnan joqarı). Adres jıynaw waqtında beriledi, `modules/kaa-jarat/README.md` faylındaǵı `Source build` bólimin qarań.

---

## 3-qádem: KAAAqıl bóliminen soraw jiberiw

`modules/kaa-aqil` ishinde tómendegi endpoint-ti shaqırasız:

```js
const AI_PROXY_URL = 'https://mathkaa-ai-proxy.<sizdiń-subdomenińiz>.workers.dev';

const res = await fetch(`${AI_PROXY_URL}/api/aqil/solve`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    problem: '2x + 5 = 17',
    mode: 'explain', // 'explain' | 'hint' | 'check'
    studentAnswer: '', // tek mode === 'check' bolǵanda
    gradeBand: '7-9',
    locale: 'kaa', // 'kaa' | 'uz' | 'ru'
  }),
});

const data = await res.json();
// data: { mode, summary, finalAnswerLatex, hint, isCorrect, feedback, steps: [{ title, explanation, formulaLatex }] }
```
