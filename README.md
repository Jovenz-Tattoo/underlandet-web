# Underlandet Tattoo – webbsidan

Webbsidan för Underlandet Tattoo (Jovenz Mayor), Storgatan 67A, Sundsvall.
Ska ligga på **www.underlandettattoo.se**, på engelska (`/en/`, standard) och svenska (`/sv/`).

- **Kod:** GitHub (det här repot)
- **Hosting:** Cloudflare Pages – bygger om sidan av sig själv när `main` ändras
- **Bokningsformuläret:** FormSubmit – skickar förfrågan som mejl till `underlandet.tattoo@gmail.com`
- **Instagram-flödet:** hämtas varje natt kl. 00:00 av GitHub (se [INSTAGRAM.md](INSTAGRAM.md))

**Kostnad:** allt ovan är gratis. Bara domänen hos One.com kostar, som i dag.

---

## Lansera – steg för steg

Från läget att repot ligger på Gustavs GitHub tills sidan är ute på Jovenz domän.
Två korta möten med Jovenz, med ett dygns väntan emellan (för DNSSEC).

**G** = Gustav gör, **J** = Jovenz gör. Jovenz loggar alltid in och skriver sina
lösenord själv – Gustav guidar och får bara tillgång till GitHub-repot.

Mer detaljer (DNS-posterna, hur man backar om något går fel):
[DRIFTSATTNING.md](DRIFTSATTNING.md).

### Innan ni ses – fråga Jovenz

1. Använder han någon mejladress som slutar på `@underlandettattoo.se`? Eller bara Gmail?
   Domänen har mejl uppsatt hos One.com i dag. Svaret avgör steg 4 och 8.
2. Kan han logga in på One.com, Gmail och Instagram (och Facebook, för steg 7)?
3. Har han läst sidan och godkänt texter, priser och kontaktuppgifter?
   Vill han att musiken startar av sig själv?
4. Ta med mobilen till mötet (tvåstegsverifiering).

### Möte 1 – förbered (ca 1 timme, inget syns utåt än)

**Steg 1 – Allt sparat på GitHub (G)**

```powershell
git status
```

Ska visa "nothing to commit" och "up to date with 'origin/main'". Annars: committa och pusha först.

**Steg 2 – GitHub till Jovenz (G + J)**

1. **J:** skapa ett konto på <https://github.com/signup> med Gmail-adressen och slå på tvåstegsverifiering.
2. **G:** repot → *Settings → General → längst ner → Transfer ownership* → Jovenz användarnamn.
3. **J:** godkänn flytten i mejlet från GitHub.
4. **J:** *Settings → Change visibility → Private*.
5. **J:** *Settings → Collaborators → Add people* → Gustav. **G:** godkänn inbjudan i mejlet.
6. **J:** fliken **Actions** → slå på workflows om GitHub frågar.
7. **G:** peka din lokala kopia på nya adressen:

   ```powershell
   git remote set-url origin https://github.com/JOVENZ-ANVÄNDARNAMN/underlandet-web.git
   ```

**Steg 3 – Cloudflare Pages (J, med G bredvid)**

1. Skapa ett konto på <https://dash.cloudflare.com/sign-up> med Gmail-adressen, slå på tvåstegsverifiering.
2. *Workers & Pages → Create → Pages → Connect to Git* → logga in med GitHub →
   ge tillgång **bara** till repot `underlandet-web`.
3. Fyll i och tryck **Save and Deploy**:

   | Fält | Värde |
   |---|---|
   | Project name | `underlandet` |
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. När bygget är grönt: öppna `https://underlandet.pages.dev` och kolla
   - att den skickar vidare till `/en/`, och att alla sidor och språkbytet fungerar på dator och telefon
   - att `/finns-inte/` visar 404-sidan och `/about/` skickar vidare till `/en/about/`
   - **Skicka inte formuläret än** (det aktiveras i steg 6).

**Steg 4 – Domänen till Cloudflare, del 1 (J)**

1. One.com → WordPress/webbhotell → *Backup* → ladda ned en kopia av gamla sidan.
2. Cloudflare → *Add a domain* → `underlandettattoo.se` → planen **Free**.
3. Kolla att Cloudflare har fått med alla DNS-poster, **även mejlposterna** (MX, SPF, DKIM).
   Listan att jämföra med står i [DRIFTSATTNING.md](DRIFTSATTNING.md) (B2).
4. Skriv upp Cloudflares två namnservrar. **Byt inte än.**
5. One.com → DNS-inställningar → **stäng av DNSSEC**.
   Byts namnservrarna medan DNSSEC är på slutar både sidan och mejlet att fungera.

Mötet är slut. **Vänta till nästa dag.**
(Klart när <https://internetstiftelsen.se/sok-doman/> visar `unsigned delegation`.)

### Möte 2 – lansera (ca 30 min)

**Steg 5 – Domänen till Cloudflare, del 2 (J)**

1. One.com → domänen → *Namnservrar* → egna → Cloudflares två från steg 4.
2. Vänta tills Cloudflare visar domänen som **Active** (oftast under en timme).
   Gamla sidan syns som vanligt under tiden.
3. Pages-projektet → *Custom domains* → lägg till `www.underlandettattoo.se`
   och sedan `underlandettattoo.se`. Godkänn att de gamla posterna ersätts.
4. *Rules → Redirect Rules → Create rule → Wildcard pattern*:
   `https://underlandettattoo.se/*` → `https://www.underlandettattoo.se/${1}`, **301**.
5. *SSL/TLS* → **Full (strict)** och **Always Use HTTPS: på**.
   *Email Address Obfuscation: av* och *Rocket Loader: av* (de stör sidan).
6. Kolla att `underlandettattoo.se` hamnar på `https://www.underlandettattoo.se/en/`,
   att alla sidor fungerar på telefonen och att mejlet på domänen fungerar (om det används).

**Steg 6 – Bokningsformuläret (J + G)**

1. Skicka en testförfrågan **med en bild** från <https://www.underlandettattoo.se/sv/kontakt/>.
   Sidan visar ett fel – det är väntat första gången.
2. **J:** öppna mejlet från FormSubmit i Gmail (kolla skräpposten) och klicka **Activate Form**.
3. Skicka en ny förfrågan med en bild. Nu ska sidan visa **"Tack!"** och mejlet
   komma fram med bilden som bilaga.
4. Visar sidan fel fast mejlet kom fram: säg till Gustav.

**Går något fel i steg 5–6:** ta bort de två custom domains i Pages och lägg
tillbaka de gamla A- och AAAA-posterna (DRIFTSATTNING.md, B2). Då syns gamla
sidan igen inom några minuter.

### Efteråt (samma dag eller senare)

**Steg 7 – Instagram (J, med G bredvid)**

Följ [INSTAGRAM.md](INSTAGRAM.md), steg 2–4. Jovenz loggar in själv – inget
lösenord behöver delas. Klart när *Actions → Instagram-flöde → Run workflow* blir grönt.

**Steg 8 – Google och One.com (J)**

1. [Search Console](https://search.google.com/search-console) → lägg till domänen →
   bekräfta via Cloudflare → skicka in `https://www.underlandettattoo.se/sitemap.xml`.
2. Uppdatera webbadressen i Google-företagsprofilen och i Instagram-bion.
3. One.com: **behåll domänen** (automatisk förnyelse på – den löper ut 2027-09-14).
   - **Bara Gmail:** säg upp webbhotellet, inte domänen.
   - **Mejl på domänen:** fråga One.com först om mejlet finns kvar utan webbhotellet.

### Checklista

- [ ] Frågat Jovenz om mejl, inloggningar och texterna
- [ ] Allt pushat till `main` (G)
- [ ] Repot flyttat till Jovenz, privat, Gustav tillagd, Actions påslaget
- [ ] Cloudflare Pages grönt, `underlandet.pages.dev` fungerar
- [ ] Backup av gamla sidan, DNS-poster kontrollerade
- [ ] DNSSEC avstängt – och väntat ett dygn
- [ ] Namnservrar bytta, domänen Active, www och utan www fungerar
- [ ] Formuläret aktiverat, testförfrågan med bild kom fram
- [ ] `INSTAGRAM_TOKEN` inlagd, Instagram-flödet grönt
- [ ] Search Console, Google-profil och Instagram-bio uppdaterade
- [ ] One.com: domänen kvar, webbhotellet uppsagt (om bara Gmail)

---

## Efter lansering

| Vad | Hur |
|---|---|
| Ändra något på sidan | Ändra koden, pusha till `main`. Cloudflare bygger om på ett par minuter. |
| Nya Instagram-inlägg | Sköter sig själv varje natt kl. 00:00. Högst 15 visas. |
| Dölja ett inlägg eller ge det text | `media-src/instagram/captions.json` (se [INSTAGRAM.md](INSTAGRAM.md)). Nya inlägg visas med bild och datum, utan text, tills någon skriver en. |
| Drop-in | Visas som banner när Jovenz lägger ut ett inlägg som nämner "drop-in". Förhandsvisa: lägg till `?dropin=preview` i adressen. |
| Instagram slutar fungera | GitHub mejlar Jovenz. Gör om steg 2–3 i [INSTAGRAM.md](INSTAGRAM.md). |
| Instagram-API:ts version | `scripts/instagram-api.mjs`. Meta stänger versioner efter ca två år – nuvarande (v27.0) räcker till ungefär slutet av 2028. |
| Fler gamla adresser som ska skickas vidare | `public/_redirects`. |
| Dölja mejladressen i koden | Efter aktiveringen: sätt FormSubmits slumpkod som `FORM_ID` i `src/sendRequest.ts`. |

---

## Sidorna

| Engelska | Svenska | Innehåll |
| --- | --- | --- |
| `/en/` | `/sv/` | Startsidan: video, intro, bannern med verk, Instagram, Bra att veta |
| `/en/gallery/` | `/sv/galleri/` | Alla verk, filter på stil och motiv, "Visa fler" |
| `/en/studio/` | `/sv/studion/` | Studion med bilder |
| `/en/about/` | `/sv/om/` | Om Jovenz, priser och handpenning |
| `/en/contact/` | `/sv/kontakt/` | Bokningsformuläret |
| `/404.html` | | Sidan för adresser som inte finns |

- **Adresser:** står på ett enda ställe, `src/routes.ts`. Allt annat (länkar,
  språkväxlaren, förrenderingen, sitemap, skriptet i `<head>`) läser därifrån.
  I koden länkar man med de svenska namnen utan språk, t.ex. `link('/kontakt/')`.
- **Språk:** engelska är standard. Roten `/` skickar vidare till `/en/`
  (`public/_redirects`). Den som har valt svenska med språkväxlaren hamnar på `/sv/`
  nästa gång, och på samma sida på svenska om hen följer en engelsk länk.
- **Sidbyten:** alla sidor är samma React-app (`src/Site.tsx`). Klickar man på en
  intern länk byts sidan utan omladdning, så att musiken fortsätter. Länkarna är
  vanliga `<a href>`, så sökmotorer och besökare utan JavaScript kan följa dem.
- **Förrendering:** `npm run build` ritar alla tio sidor till färdig HTML
  (`scripts/prerender.mjs`). Därför syns innehållet direkt och Google kan läsa allt.

## SEO

- Titel, beskrivning och delningstexter för varje sida och språk: `src/meta.ts`.
- Varje sida har `canonical` och `hreflang` (sv, en, x-default). De skrivs in av förrenderingen.
- `sitemap.xml` skapas vid bygget från `src/routes.ts`, och `public/robots.txt` pekar på den.
- Startsidan har strukturerad data (`TattooParlor`) med adress, telefon och Instagram (`index.html`).
- Delningsbild: `public/og-image.jpg` (1200×630).
- Domänen står i `src/meta.ts` (`SITE`), `index.html`, `robots.txt` och `sitemap.xml`.

## Bilder och media

| Kommando | Vad det gör |
| --- | --- |
| `npm run works` | Galleriets verk: `media-src/works.json` → webp i tre storlekar (480, 900, 1600 px) + `src/works.json` |
| `npm run instagram` | Instagram-flödet (se nedan) |
| `npm run media` | Studiobilder, logga, porträtt, startvideon och musiken |

Originalen ligger i `media-src/`, och de färdiga filerna i `public/media/`.
Bilderna laddas först när de närmar sig skärmen (`loading="lazy"`), och telefoner
får de mindre storlekarna (`srcset`).

## Instagram – hämtas varje natt kl. 00:00

`.github/workflows/instagram.yml` hämtar de senaste inläggen varje natt kl. 00:00
svensk tid. Högst 15 inlägg visas, nyaste först. Kommer nya försvinner de äldsta, och gamla originalbilder rensas bort.
Nya bilder committas till `main`, och hostingen bygger om sajten.
Tills Instagram är kopplat hoppar jobbet över sig självt, och sajten visar de
inlägg som redan finns i `src/instagram.json`.

**Koppla in:** följ [INSTAGRAM.md](INSTAGRAM.md). Det görs en gång: lägg in
hemligheten `INSTAGRAM_TOKEN` i GitHub. Tokenen förnyas sedan av sig själv.

## Bokningsformuläret → mejl

Formuläret på `/kontakt/` skickar förfrågan som mejl till
`underlandet.tattoo@gmail.com` via [FormSubmit](https://formsubmit.co), som är
gratis och inte behöver någon server (`src/sendRequest.ts`). Referensbilderna
förminskas i webbläsaren och följer med som bilagor. Svarar man på mejlet går
svaret direkt till kunden. Skräppost stoppas med ett dolt fält.

**Engångsaktivering när sajten är live:**

1. Skicka en testförfrågan från den riktiga sajten.
2. FormSubmit skickar ett mejl till `underlandet.tattoo@gmail.com`. Klicka på
   **Activate Form** i det mejlet. Innan dess kommer inga förfrågningar fram.
3. Valfritt: FormSubmit visar sedan en slumpkod. Sätt den som `FORM_ID` i
   `src/sendRequest.ts`, så syns inte mejladressen i sajtens kod.

## Bygga och köra lokalt

```
npm install
npm run dev       # utveckling, http://localhost:5173
npm run build     # färdig sajt i dist/
npm run preview   # visa dist/, http://localhost:4173
```

## Säkerhet

Sajten är statiska filer. Den har ingen server, databas, inloggning eller
admin-sida som kan hackas, och inga hemligheter i koden.

- **Säkerhetshuvuden** (`dist/_headers`, skapas av `scripts/prerender.mjs`). Sidan får
  bara köra sin egen kod. Skripten som står direkt i HTML:en tillåts med sin exakta
  kontrollsumma, som räknas om vid varje bygge. Sidan kan inte visas inuti
  någon annans sajt (skydd mot klickkapning), och den får inte använda kamera,
  mikrofon eller position.
- **Formuläret** skickar bara till FormSubmit. Fälten har maxlängd, bara bilder
  under 40 MB tas emot (högst 6), och ett dolt fält stoppar robotar.
- **Instagram-nyckeln** finns bara som hemlighet i GitHub. Den förnyade nyckeln sparas
  krypterad (AES-256-GCM) i `.github/instagram-token.json` och maskeras i loggarna.
  Bara steget som pushar nya inlägg får skriva till repot.
- **Bilderna** sparas utan metadata (inga GPS-positioner eller kamerauppgifter).
- `npm audit`: 0 sårbarheter (december 2026).

