# Driftsättning – checklista

Från WordPress hos One.com till den nya sajten på Cloudflare Pages, med Jovenz
domän `underlandettattoo.se`. Bocka av uppifrån och ned.

**Regel:** Jovenz loggar in och skriver sina lösenord själv. Du guidar. Det enda du
får är tillgång till GitHub-repot som collaborator.

**Kostnad efteråt:** bara domänen hos One.com. GitHub, Cloudflare, FormSubmit och
Instagram är gratis.

---

## Läget i dag (kontrollerat 2026-12-10)

| Del | Läge |
| --- | --- |
| Domänen | Registrerad hos One.com, **löper ut 2027-09-14** |
| DNS | One.com (`ns01.one.com`, `ns02.one.com`) |
| **DNSSEC** | **På. Måste stängas av innan namnservrarna byts (steg B3).** |
| Sajten | WordPress hos One.com, IP `46.30.215.67` och `2a02:2350:5:111:1e:a869:1a09:1b19` |
| Mejl på domänen | Uppsatt hos One.com (MX, SPF med Outlook, DKIM). Om det används vet vi inte. |
| Bokningsformuläret | Går till `underlandet.tattoo@gmail.com` och påverkas inte |

---

## 0. Fråga Jovenz först (innan ni ses)

- [ ] **Mejl:** använder han någon adress som slutar på `@underlandettattoo.se` (info@, kontakt@ …)? Eller bara Gmail?
- [ ] **Konton på den adressen:** är Meta/Instagram, Google Företagsprofil, banken, Swish eller annat registrerat på en adress på domänen?
      Om ja: byt de kontona till Gmail **innan** mejlet hos One.com sägs upp.
- [ ] **One.com:** kan han logga in? Vad ingår i paketet (domän, webbhotell, mejl), och när förnyas det?
- [ ] **Gmail:** kan han logga in på `underlandet.tattoo@gmail.com`?
- [ ] **Instagram:** är kontot professionellt (Företag/Kreatör)? Har han Facebook-inloggningen? (Behövs först i steg D2.)
- [ ] **Innehållet:** har han läst sajten och godkänt texter, priser, handpenning och kontaktuppgifter?
- [ ] **Mobilen med** till mötet, för tvåstegsverifiering.

**Svaret på första frågan avgör vägen:**
- **Bara Gmail** → hoppa över allt som är märkt *(mejl)*.
- **Mejl på domänen** → gör även stegen märkta *(mejl)*, annars slutar mejlet fungera.

---

## Möte 1 (cirka 1 timme) – förbered, ingenting syns utåt än

### A1. GitHub
- [ ] Jovenz skapar ett konto på github.com med sin Gmail och slår på tvåstegsverifiering.
- [ ] Du: repot `underlandet-web` → *Settings → General → Transfer ownership* → hans användarnamn.
- [ ] Jovenz godkänner överföringen i mejlet från GitHub.
- [ ] Jovenz: repot → *Settings → Change visibility → **Private***.
- [ ] Jovenz: *Settings → Collaborators → Add people* → ditt konto. Du godkänner.
- [ ] Jovenz: fliken *Actions* → slå på workflows om GitHub frågar.

### A2. Cloudflare Pages
- [ ] Jovenz skapar ett konto på cloudflare.com med sin Gmail och slår på tvåstegsverifiering.
- [ ] *Workers & Pages → Create → Pages → Connect to Git* → logga in med GitHub → välj `underlandet-web`.
- [ ] Project name `underlandet`, branch `main`, preset *None*, build command `npm run build`, output `dist` → *Save and Deploy*.
- [ ] Vänta tills bygget är grönt. Sajten finns då på `https://underlandet.pages.dev`
      (är namnet upptaget får adressen ett tillägg: använd den).

### A3. Testa på pages.dev
- [ ] `https://underlandet.pages.dev/` skickar vidare till `/en/`.
- [ ] Alla sidor, språkbyte EN/SV, galleriet och musiken fungerar på dator **och** telefon.
- [ ] `curl -sI https://underlandet.pages.dev/en/` innehåller `content-security-policy` och `x-robots-tag: noindex`.
- [ ] Skicka **inte** formuläret än (det aktiveras i C4).

### B1. Säkerhetskopia av den gamla sajten
- [ ] One.com-panelen → WordPress/webbhotell → *Backup* → ladda ned filer och databas. Spara hos Jovenz.

### B2. Lägg till domänen i Cloudflare
- [ ] Cloudflare → *Add a domain* → `underlandettattoo.se` → planen **Free**.
- [ ] Kontrollera att posterna nedan finns i Cloudflares DNS-lista, och lägg till de som saknas:

| Typ | Namn | Innehåll | Moln |
| --- | --- | --- | --- |
| A | `@` | `46.30.215.67` | orange |
| AAAA | `@` | `2a02:2350:5:111:1e:a869:1a09:1b19` | orange |
| A | `www` | `46.30.215.67` | orange |
| AAAA | `www` | `2a02:2350:5:111:1e:a869:1a09:1b19` | orange |
| MX *(mejl)* | `@` | `mx1.pub.mailpod11-cph3.one.com`, prio 10 | – |
| MX *(mejl)* | `@` | `mx2.pub.mailpod11-cph3.one.com`, prio 10 | – |
| MX *(mejl)* | `@` | `mx3.pub.mailpod11-cph3.one.com`, prio 10 | – |
| MX *(mejl)* | `@` | `mx4.pub.mailpod11-cph3.one.com`, prio 10 | – |
| TXT *(mejl)* | `@` | `v=spf1 include:_custspf.one.com include:spf.protection.outlook.com ~all` | – |
| CNAME *(mejl)* | `rsa1._domainkey` | `rsa1.dkim.c6fib1huy.service.one` | **grått** |
| CNAME *(mejl)* | `rsa2._domainkey` | `rsa2.dkim.c6fib1huy.service.one` | **grått** |

- [ ] Skriv upp Cloudflares två namnservrar (`…ns.cloudflare.com`). **Byt inte än.**

### B3. Stäng av DNSSEC hos One.com
- [ ] One.com-panelen → DNS-inställningar → **DNSSEC → av**.
- [ ] Mötet är slut. **Vänta.** Byts namnservrarna medan DNSSEC är på slutar sajten
      (och mejlet) att fungera för de flesta.

---

## Mellan mötena – kontrollera (du kan göra det själv)

- [ ] `whois underlandettattoo.se`, eller <https://internetstiftelsen.se/sok-doman/>, visar
      `dnssec: unsigned delegation`.
- [ ] Efter det har det gått **minst 2 timmar**. Det enklaste är att vänta till nästa dag.

---

## Möte 2 (cirka 30 min) – byt till Cloudflare och den nya sajten

### B4. Byt namnservrar
- [ ] One.com-panelen → domänen → *Namnservrar* → egna namnservrar → Cloudflares två från B2.
      (Hittar ni inte valet: One.coms chattsupport.)
- [ ] Vänta tills Cloudflare visar domänen som **Active** (oftast under en timme). Den gamla
      sajten syns som vanligt under tiden.
- [ ] *(mejl)* Skicka ett mejl till och från adressen på domänen. Det ska fungera som förut.

### C1. Koppla den nya sajten
- [ ] Pages-projektet → *Custom domains* → `www.underlandettattoo.se` → godkänn att de gamla `www`-posterna ersätts.
- [ ] *Custom domains* → `underlandettattoo.se` → godkänn på samma sätt.
- [ ] *Rules → Redirect Rules → Create rule* → *Wildcard pattern*:
      `https://underlandettattoo.se/*` → `https://www.underlandettattoo.se/${1}`, **301**, behåll query string.

### C2. Inställningar i Cloudflare
- [ ] *SSL/TLS* → **Full (strict)**.
- [ ] *SSL/TLS → Edge Certificates* → **Always Use HTTPS: på**.
- [ ] *Scrape Shield / Security* → **Email Address Obfuscation: av**.
- [ ] *Speed → Optimization* → **Rocket Loader: av**.

### C3. Testa den riktiga domänen
- [ ] `underlandettattoo.se` → `https://www.underlandettattoo.se/` → `/en/`
- [ ] `https://www.underlandettattoo.se/about/` → `/en/about/` (gammal WordPress-adress)
- [ ] `https://www.underlandettattoo.se/product/test/` → 404-sidan
- [ ] `curl -sI https://www.underlandettattoo.se/en/` har `content-security-policy` och **inget** `x-robots-tag`
- [ ] Alla sidor på telefonen, på båda språken
- [ ] *(mejl)* Mejl till och från domänens adress fungerar fortfarande

### C4. Aktivera bokningsformuläret
- [ ] Skicka en testförfrågan **med en bild** från `https://www.underlandettattoo.se/sv/kontakt/`.
- [ ] Jovenz öppnar mejlet från FormSubmit i Gmail och klickar **Activate Form**.
- [ ] Skicka en förfrågan till. Sidan ska visa "Tack!" och mejlet komma fram i Gmail med bilden som bilaga.
      (Första testet i punkten ovan visar ett fel på sidan – det är väntat innan aktiveringen.)

**Om något går fel i C1–C3:** ta bort de två custom domains i Pages och lägg tillbaka
A- och AAAA-posterna från tabellen i B2. Då syns den gamla sajten igen inom några
minuter. Mejlet påverkas inte.

---

## Efteråt (samma dag eller senare)

### D1. Google
- [ ] [Search Console](https://search.google.com/search-console) → *Lägg till egendom → Domän* → `underlandettattoo.se`
      → lägg Googles TXT-post i Cloudflare DNS → *Verifiera*.
- [ ] *Sitemaps* → `https://www.underlandettattoo.se/sitemap.xml`.
- [ ] Google Företagsprofil: webbplats `https://www.underlandettattoo.se/`, och samma adress och telefon som på sajten.

### D2. Instagram (när Jovenz vill)
- [ ] Följ [INSTAGRAM.md](INSTAGRAM.md): Meta-app → token → GitHub-hemligheten `INSTAGRAM_TOKEN`.
- [ ] *Actions → Instagram-flöde → Run workflow* är grön. Sedan hämtas nya inlägg varje natt kl. 00:00.

### D3. One.com
- [ ] Automatisk förnyelse av domänen är **på** (löper ut 2027-09-14).
- [ ] **Bara Gmail:** säg upp webbhotellet. Behåll bara domänen.
- [ ] *(mejl)* Fråga One.com först om mejlet finns kvar utan webbhotellet. Byt i så fall till ett paket med bara mejl.
- [ ] Bara Gmail: ta bort MX-, SPF- och DKIM-posterna i Cloudflare. Lägg i stället in en
      TXT-post på `@` med `v=spf1 -all`, så att ingen kan skicka mejl i domänens namn.

### D4. Valfritt
- [ ] Slå på DNSSEC igen: *Cloudflare → DNS → Settings → Enable DNSSEC*, och lägg in
      DS-posten hos One.com (om One.com tillåter det).
- [ ] *Cloudflare → Analytics → Web Analytics* (gratis, utan cookies).

---

## Det här sköts sedan av sig självt

- **Push till `main`** → Cloudflare bygger och publicerar på ett par minuter.
- **Instagram** hämtas varje natt kl. 00:00, och sajten byggs om när det finns nya inlägg.
- **Omdirigeringar** (`public/_redirects`), **säkerhet och cache** (`dist/_headers`),
  **404-sidan** och **sitemap** skapas vid varje bygge.
- **Förhandsversionen** på GitHub Pages stänger av sig själv när repot blir privat.
