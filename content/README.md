# Mazmun fayları

Platformanıń mazmunı usı jerde kodtan bólek turadı. Qáte tapsańız, tek usı fayllardı ózgertiń.

| Fayl | Ne bar |
|---|---|
| `puzzles.json` | KAAOray jumbaqları: soraw, juwap variantları, `answerIndex` (durıs juwaptıń ornı, 0 den baslanadı), túsindirme |
| `diagnostics.json` | KAABaha: `topics` ishinde klass, tema, kónlikpeler hám sorawlar. Hár qáte variantta `cause` (qátelik sebebi) bolıwı shárt. `graph` ta tuwrılar `[k, b]`, noqatlar `[x, y]` dep jazıladı. `testBank` KAASınawdıń sorawlar bankindegi 6 soraw |
| `labs.json` | KAALab katalogı: 15 kategoriya, 150 laboratoriya |
| `tools.json` | KAAQural katalogı |
| `../locales/kaa.json`, `uz.json`, `ru.json` | Interfeys tekstleri |

Ózgertkennen keyin iske túsiriń:

```
node scripts/build-content.mjs
```

Ol úsh til tolıq pa, ID qaytalanbay ma, juwap ornı durıs pa, fayl bar ma, sonı tekseredi hám platforma oqıytuǵın skriptlerdi jańalaydı. Qáte bolsa, qaysı jazıwda ekenin aytadı hám hesh nárse jazbaydı.
