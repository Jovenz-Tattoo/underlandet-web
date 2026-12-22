# Koppla Instagram till sajten

Sajten visar de senaste inläggen från ditt Instagram under "Senast på Instagram".
Varje natt kl. 00:00 hämtar GitHub nya inlägg, och sajten byggs om av sig själv.
Det är gratis och behöver inget underhåll när det väl är kopplat.

Du gör det här **en gång**, cirka 15 minuter.

## 1. Sajten i ditt eget GitHub-konto

- Repot ska ligga i ditt GitHub-konto och sajten vara kopplad till Cloudflare Pages.
  Hur det görs står i [README.md](README.md) (steg 1–3).
- Öppna fliken **Actions** i repot. Visar GitHub en knapp för att slå på workflows, klicka på den.

## 2. Hämta en Instagram-nyckel (token)

Ditt Instagram-konto måste vara ett **professionellt konto** (Företag eller Kreatör).
Det ställer du in i Instagram-appen under *Inställningar → Kontotyp och verktyg*.

1. Gå till <https://developers.facebook.com> och logga in med Facebook.
   Första gången registrerar du dig som utvecklare (gratis).
2. **Mina appar → Skapa app.** Ge den ett namn, till exempel "Underlandet webb".
3. Välj användningsfallet för **Instagram** (att hantera meddelanden och innehåll på Instagram).
4. Öppna **API-konfiguration med Instagram-inloggning** (*API setup with Instagram login*).
5. Under **Generera åtkomsttokens**: klicka **Lägg till konto**, logga in med ditt
   Instagram och godkänn.
6. Klicka **Generera token** bredvid kontot och kopiera den långa texten.

Appen kan stå kvar i utvecklingsläge, så du behöver inte skicka in den för granskning.
Metas menyer byter ibland namn, men leta efter "Instagram" och "Generate token".

> Tokenen är en nyckel till ditt konto. Klistra bara in den i GitHub enligt nästa steg,
> aldrig i en fil eller ett mejl.

## 3. Lägg in nyckeln i GitHub

1. I repot: **Settings → Secrets and variables → Actions → New repository secret**.
2. Name: `INSTAGRAM_TOKEN`
3. Secret: klistra in tokenen. Klicka **Add secret**.

## 4. Testa

**Actions → Instagram-flöde → Run workflow.** Efter några minuter ska körningen vara grön,
och loggen visar `Kopplad till Instagram-kontot @dittnamn`. Har det kommit nya inlägg
syns de på sajten när hostingen har byggt klart.

Klart! Från och med nu sköter det sig självt.

---

## Bra att veta

- **Högst 15 inlägg visas**, nyaste först. Kommer ett nytt inlägg försvinner det äldsta från sidan.
  Gamla originalbilder rensas också bort, så att repot inte växer.
- **Tokenen förnyas själv.** En Instagram-token gäller i 60 dagar, men nattjobbet förnyar den
  varje vecka och sparar den krypterad i `.github/instagram-token.json`. Den filen kan bara
  läsas med din hemlighet i GitHub.
- **Om något slutar fungera** (till exempel om du byter lösenord eller tar bort appen)
  misslyckas nattjobbet och GitHub mejlar dig. Sajten visar då de inlägg den redan har.
  Gör om steg 2 och 3 (skriv över hemligheten `INSTAGRAM_TOKEN`), så fungerar det igen.
- **Dölj eller ändra ett inlägg** i `media-src/instagram/captions.json`
  (`"hide": true`, egen `"text"` eller `"style"`). Inlägg som nämner drop-in visas inte
  bland bilderna utan som en banner överst på sidan.
