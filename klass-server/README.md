# KAAKlass serveri

Muǵallim hám oqıwshı akkauntları, klasslar, tapsırmalar hám nátiyjeler. Bir kod eki jerde isleydi: óz kompyuterińizde hám Cloudflare'de.

## 1. Óz kompyuterińizde iske túsiriw

Kerek: [Node.js](https://nodejs.org) 22.13 yamasa onnan jańa. Basqa hesh nárse ornatılmaydı.

**Windows:** bas papkadaǵı `MathKAA-lokal.bat` faylın eki ret basıń. Brauzer KAAKlass bólimin ózi ashadı. Qara aynanı jappań, jabılsa sayt toqtaydı.

**Mac, Linux yamasa terminal arqalı:**

```
node klass-server/dev.mjs
```

Brauzerde `http://localhost:5200/#klass` ashıń. Toqtatıw: `Ctrl+C`.

- **Muǵallim:** «Kiriw» → «Muǵallim» → «Sınaw ushın kiriw». `ustaz1` akkauntı tayar turadı. Google ornına tek lokal túrde isleydi.
- **Oqıwshı:** basqa brauzerde yamasa jasırın aynada (Ctrl+Shift+N) klass kodın jazıń.
- **Administrator:** sınaw akkauntı `admin`. «Profil» betinde waqıtsha parol beriw shıǵadı.

Maǵlıwmatlar `klass-server/.local/` papkasında turadı, ol GitHub'qa jiberilmeydi. Bárin tazalaw ushın usı papkanı óshiriń. Server tek usı kompyuterden ashıladı, telefonnan kirip bolmaydı.

## 2. Cloudflare'ge jaylastırıw

Kod ózgermeydi. `klass-server` papkasında terminal ashıń.

1. Bazanı jaratıń, shıqqan `database_id` di `wrangler.toml` faylına jazıń:
   ```
   npx wrangler login
   npx wrangler d1 create mathkaa-klass
   ```
2. Kestelerdi jaratıń:
   ```
   npx wrangler d1 execute mathkaa-klass --remote --file schema.sql
   ```
3. Google túymesi ushın [Google Cloud](https://console.cloud.google.com/auth/clients) ishinde **Web application** túrindegi OAuth client jaratıń. «Authorized JavaScript origins»: `https://bayniyazov0518.github.io`. Client ID di eki jerge jazıń: `wrangler.toml` (`GOOGLE_CLIENT_ID`) hám `core/klass-server-config.js`. Client secret kerek emes.
4. Serverdi jiberiń, keyin qupıya sózdi qoyıń (keminde 32 belgi, tosattan tańlanǵan):
   ```
   npx wrangler deploy
   npx wrangler secret put PEPPER
   ```
   `PEPPER` di hesh kimge bermeń hám keyin ózgertpeń: ózgertilse, barlıq oqıwshınıń paroli islemey qaladı. Nusqasın parol saqlaytuǵın jerge jazıp qoyıń.
5. Shıqqan adresti `/api` penen `core/klass-server-config.js` ishine jazıń: `https://mathkaa-klass.….workers.dev/api`. Parol umıtılǵanda jazılatuǵın siltemeni de (`MATHKAA_ADMIN_CONTACT`) usı jerge qoyıń.
6. Administrator bolıw: saytqa muǵallim bolıp bir márte kiriń, keyin nomerińizdi tabıń hám qoyıń:
   ```
   npx wrangler d1 execute mathkaa-klass --remote --command "SELECT name, google_sub FROM users WHERE role = 'teacher'"
   npx wrangler secret put ADMIN_SUBS
   ```

5-qádemge shekem sayt burınǵıday, serversiz isleydi. Biykar etiw ushın adresti qayta bos qaldırıw jetkilikli.

**Ashıwdan aldın:** balalardıń akkauntı boyınsha nızam talabın hám ata-ana ruqsatın yurist penen anıqlań.

## Ne saqlanadı

| Saqlanadı | Saqlanbaydı |
|---|---|
| Profil atı, iconka, ról, login | Email, familiya, telefon, mektep, súwret |
| Paroldiń izi (qayta oqılmaydı), eske salıw sózi | Paroldiń ózi |
| Google akkauntınıń nomeri | Haqıyqıy at (tek muǵallim brauzerinde) |
| Bas bettegi sheńber rekordı: jazılǵan at, procent hám waqıt | Kim sızǵanı, sızıqtıń ózi |
| Klass, tapsırma, test, juwaplar hám ball | Video hám úlken fayllar (bir test 400 KB tan aspaydı) |

Nátiyjeler 1-avgustqa shekem saqlanadı, keyin hár kúngi avtomat tazalaw óshiredi.

## Fayllar

| Fayl | Wazıypası |
|---|---|
| `worker.mjs` | Barlıq soraw hám ruqsat tekseriwi |
| `identity.mjs` | Google belgisin, paroldi hám kiriw belgisin tekseriw |
| `tests-on-server.mjs` | Testti juwapsız jiberiw hám tekseriw |
| `schema.sql` | Baza kesteleri |
| `dev.mjs`, `local-db.mjs` | Lokal iske túsiriw, Cloudflare'ge ketpeydi |
| `window.mjs`, `errors.mjs` | Járdemshi fayllar |

## Sheńber rekordı

Bas bette sheńberdi eń anıq sızǵan adamnıń atı kórinedi, akkaunt kerek emes. Procentti server sızıqtıń noqatlarınan ózi esaplaydı. Orınsız attı administrator óshiredi: akkauntına kirip, bas bettegi rekord qasındaǵı ✕ túymesin basadı, sonda aldınǵı rekord qaytadı.

Tekseriw: `node tests/klass-server.mjs` hám `node tests/kaaklass-server-browser.mjs` (Playwright kerek).
