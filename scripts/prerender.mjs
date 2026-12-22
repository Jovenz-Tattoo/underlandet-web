/**
 * Förrendering (körs av "npm run build" efter vite build).
 *
 * Ritar startsidan och undersidorna (Studion, Om mig, Boka, Galleri) till färdig
 * HTML i dist/, på engelska (/en/, /en/studio/ …) och svenska (/sv/,
 * /sv/studion/ …), adresserna från src/routes.ts. Innehållet syns
 * direkt när sidan öppnas – innan JavaScriptet har laddat – och så att Google
 * hittar båda språken. React tar sedan över samma HTML (src/start.tsx) utan att
 * rita om något. Titlar och beskrivningar i <head> kommer från src/meta.ts.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const { render, META, SITE, SLUGS, langRedirectScript } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)

// Laddar man om en bit ner: stå kvar där redan innan JavaScriptet laddat, med
// menyn och det som syns i sitt färdiga läge (samma regler som boot.ts/Header).
const restore = `<script>(function(){try{
var n=performance.getEntriesByType('navigation')[0];
if(!n||(n.type!=='reload'&&n.type!=='back_forward'))return;
var y=Number(sessionStorage.getItem('scroll:'+location.pathname));
if(!(y>0))return;
history.scrollRestoration='manual';
window.scrollTo({top:y,behavior:'instant'});
var h=document.querySelector('.header');
if(h){if(scrollY>40)h.classList.add('is-solid');if(scrollY>160)h.classList.add('is-compact')}
var vh=innerHeight;
document.querySelectorAll('.reveal,.reveal-line,[data-reveal]').forEach(function(e){var r=e.getBoundingClientRect();if(r.bottom>0&&r.top<vh)e.classList.add('is-in')});
}catch(e){}})()</script>`

// Mallarna från vite build (dist/index.html, dist/studion/ …). De läses in här
// och tas sedan bort: sidorna skrivs till sina riktiga adresser nedan.
const templates = {
  home: await readFile('dist/index.html', 'utf8'),
  studio: await readFile('dist/studion/index.html', 'utf8'),
  about: await readFile('dist/om/index.html', 'utf8'),
  contact: await readFile('dist/kontakt/index.html', 'utf8'),
  gallery: await readFile('dist/galleri/index.html', 'utf8'),
}

const url = (lang, route) => `${SITE}${SLUGS[route][lang]}`
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Byter ett värde i <head>; säger till om mallen inte ser ut som väntat. */
function set(html, re, value, what) {
  if (!re.test(html)) throw new Error(`Hittade inte ${what} i mallen`)
  return html.replace(re, (_, start) => start + value)
}

function head(html, lang, route) {
  const m = META[lang][route]
  const other = lang === 'sv' ? 'en' : 'sv'
  html = set(html, /(<html lang=")[a-z]+/, lang, '<html lang>')
  html = set(html, /(<title>)[^<]*/, esc(m.title), '<title>')
  html = set(html, /(<meta\s+name="description"\s+content=")[^"]*/, esc(m.description), 'description')
  html = set(html, /(<link rel="canonical" href=")[^"]*/, url(lang, route), 'canonical')
  html = set(html, /(<meta property="og:url" content=")[^"]*/, url(lang, route), 'og:url')
  html = set(html, /(<meta property="og:locale" content=")[^"]*/, lang === 'sv' ? 'sv_SE' : 'en_GB', 'og:locale')
  html = set(html, /(<meta property="og:locale:alternate" content=")[^"]*/, lang === 'sv' ? 'en_GB' : 'sv_SE', 'og:locale:alternate')
  html = set(html, /(<meta property="og:title" content=")[^"]*/, esc(m.ogTitle), 'og:title')
  html = set(html, /(<meta\s+property="og:description"\s+content=")[^"]*/, esc(m.ogDescription), 'og:description')
  html = set(html, /(<meta property="og:image:alt" content=")[^"]*/, esc(m.ogImageAlt), 'og:image:alt')
  if (route === 'home') {
    // Strukturerad data (TattooParlor): beskrivning och yrkestitel på sidans språk
    html = set(html, /("@type": "TattooParlor",[\s\S]*?"description": ")[^"]*/, META.ld[lang].description, 'ld-description')
    html = set(html, /("jobTitle": ")[^"]*/, META.ld[lang].jobTitle, 'jobTitle')
  }
  // Talar om för Google att sidan finns på båda språken (engelska är standard)
  const alternates = [
    `<link rel="alternate" hreflang="${lang}" href="${url(lang, route)}" />`,
    `<link rel="alternate" hreflang="${other}" href="${url(other, route)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${url('en', route)}" />`,
  ].join('\n    ')
  return html.replace(/(<link rel="canonical"[^>]*>)/, `$1\n    ${alternates}`)
}

// Varje sida på båda språken, t.ex. /en/about/ → dist/en/about/index.html
const pages = Object.entries(SLUGS).flatMap(([route, slugs]) =>
  Object.entries(slugs).map(([lang, path]) => ({ path, route, lang, file: `dist${path}index.html` })),
)

// Mallarnas mappar ska inte finnas kvar som egna sidor
for (const dir of ['studion', 'om', 'kontakt', 'galleri']) await rm(`dist/${dir}`, { recursive: true, force: true })

for (const { path, route, lang, file } of pages) {
  const html = head(templates[route], lang, route)
  const app = render(path)
    // React skriver inte ut "muted" – utan det startar webbläsaren inte videon
    // av sig själv innan JavaScriptet laddat
    .replace(/<video(?![^>]*\smuted)/g, '<video muted=""')
  const out = html.replace(/<div id="root"><!--app-->[\s\S]*?<!--\/app--><\/div>/, `<div id="root">${app}</div>${restore}`)
  if (out === html) throw new Error(`Hittade inte <div id="root"> i mallen för ${path}`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, out)
  console.log(`förrenderad: ${path} (${(app.length / 1024).toFixed(0)} kB HTML)`)
}

// Roten (/): skickar vidare till startsidan på sparat språk, annars engelska.
// På Cloudflare Pages sker det redan på servern (public/_redirects); den här
// sidan är reserv för värdar utan _redirects (t.ex. förhandsversionen).
const root = (process.env.BASE_PATH || '/').replace(/\/$/, '')
await writeFile(
  'dist/index.html',
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Underlandet Tattoo</title>
    <link rel="canonical" href="${url('en', 'home')}" />
    <meta name="theme-color" content="#0a0a0a" />
    <style>html { background: #0a0a0a; }</style>
    <script>${langRedirectScript(root)}</script>
    <noscript><meta http-equiv="refresh" content="0; url=${root}${SLUGS.home.en}" /></noscript>
  </head>
  <body>
    <p style="font-family: system-ui, sans-serif; color: #f2eee8; text-align: center; margin-top: 30vh">
      <a href="${root}${SLUGS.home.en}" style="color: inherit">Underlandet Tattoo – English</a> ·
      <a href="${root}${SLUGS.home.sv}" style="color: inherit">Svenska</a>
    </p>
  </body>
</html>
`,
)

// Sitemap för Google: varje sida på båda språken, med kopplingen mellan dem
const sitemapUrls = Object.values(SLUGS).flatMap((slugs) =>
  Object.values(slugs).map(
    (path) => `  <url>
    <loc>${SITE}${path}</loc>
${['en', 'sv'].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${slugs[l]}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${slugs.en}" />
  </url>`,
  ),
)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<!-- Skapas av scripts/prerender.mjs från src/routes.ts -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join('\n')}
</urlset>
`,
)

// 404-sida för adresser som inte finns. Utan den visar vissa värdar (t.ex.
// Cloudflare Pages) startsidan i stället, och Google ser då samma sida på
// massor av adresser. noindex: sidan ska aldrig synas i sökresultat.
const css = templates.home.match(/href="([^"]*\/assets\/[^"]+\.css)"/)?.[1]
await writeFile(
  'dist/404.html',
  `<!doctype html>
<html lang="sv">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#0a0a0a" />
    <title>Sidan finns inte – Underlandet Tattoo</title>
    <link rel="icon" type="image/png" sizes="32x32" href="${root}/favicon-32.png" />
    ${css ? `<link rel="stylesheet" href="${css}" />` : ''}
    <style>
      html { background: #0a0a0a; }
      .nf { min-height: 100vh; display: grid; place-items: center; text-align: center; padding: 24px; }
      .nf img { width: min(320px, 70vw); height: auto; margin: 0 auto 32px; display: block; }
      .nf p { color: var(--grey, #9a958e); margin: 0 0 8px; }
      .nf__links { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 28px; }
    </style>
  </head>
  <body>
    <main class="nf">
      <div>
        <img src="${root}/media/logo-sm.webp" alt="Underlandet Tattoo" width="320" height="198" />
        <h1 class="h-display" style="font-size: clamp(2rem, 6vw, 3.5rem); margin: 0 0 16px">404</h1>
        <p lang="sv">Sidan finns inte, eller har flyttat.</p>
        <p lang="en">This page doesn’t exist, or has moved.</p>
        <div class="nf__links">
          <a class="btn btn--solid" href="${root}${SLUGS.home.sv}" lang="sv">Till startsidan</a>
          <a class="btn btn--ghost" href="${root}${SLUGS.home.en}" lang="en">Home page</a>
        </div>
      </div>
    </main>
  </body>
</html>
`,
)
console.log('404-sida: dist/404.html')

// ---------- Säkerhet och cache: dist/_headers (Cloudflare Pages / Netlify) ----------
// Content-Security-Policy: sidan får bara köra sin egen kod. Skripten som står
// direkt i HTML:en (språkvalet, scrolläget) tillåts med sin exakta kontrollsumma,
// så ett skript som någon lyckats smyga in på sidan körs inte. Summorna räknas
// fram här vid varje bygge, så de stämmer alltid med HTML:en.
// Formuläret postar till FormSubmit i en dold ram (src/sendRequest.ts).
// cloudflareinsights: Cloudflares besöksstatistik, om den slås på.
const { createHash } = await import('node:crypto')
const hashes = new Set()
for (const file of [...pages.map((p) => p.file), 'dist/index.html', 'dist/404.html']) {
  const html = await readFile(file, 'utf8')
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    hashes.add(`'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`)
  }
}
const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(' ')} https://static.cloudflareinsights.com`,
  "style-src 'self' 'unsafe-inline'", // style-attribut (animationer, positioner)
  "img-src 'self' data: blob:", // blob: förhandsbilderna i formuläret
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src 'self' https://formsubmit.co", // 'self': FormSubmit skickar ramen till /skickat/ (sendRequest.ts)
  "form-action 'self' https://formsubmit.co", // 'self': även vidareskickningen efter formuläret
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ')
await writeFile(
  'dist/_headers',
  `# Skapas av scripts/prerender.mjs vid varje bygge – ändra där, inte här.

/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000

# Filer med kontrollsumma i namnet ändras aldrig – spara dem ett år
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# Bilder, video och musik kan bytas ut under samma namn – ett dygn, sedan kontroll i bakgrunden
/media/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

# Kvittot efter bokningsformuläret: tom sida som visas i en dold ram på den
# egna sajten (src/sendRequest.ts). Får därför inte ha ramförbudet ovan.
/skickat/
  ! Content-Security-Policy
  ! X-Frame-Options
/skickat/*
  ! Content-Security-Policy
  ! X-Frame-Options

# Testadresserna hos Cloudflare (*.pages.dev) ska inte synas i Google – bara den riktiga domänen
https://:project.pages.dev/*
  X-Robots-Tag: noindex
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`,
)
console.log(`_headers: ${hashes.size} inbäddade skript tillåtna`)

await rm('dist-ssr', { recursive: true, force: true })
