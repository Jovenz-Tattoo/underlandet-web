// Instagram-flödet på sidan ("Senast på Instagram").
//
// Körs automatiskt varje natt (00:00) av GitHub Actions (.github/workflows/instagram.yml)
// och går också att köra för hand:  npm run instagram
//
// 1. Hämta: finns INSTAGRAM_TOKEN hämtas de senaste inläggen via Instagrams
//    officiella API och nya bilder sparas i media-src/instagram/.
//    Utan token används bara de bilder som redan finns där.
// 2. Välj: nyaste först, hoppar över dolda inlägg, inlägg som inte är
//    tatueringar (t.ex. drop-in-affischer) och bilder som är nästan likadana
//    som en som redan visas (i Arbeten eller i flödet).
// 3. Bygg: små webp-bilder i public/media/instagram/ + listan src/instagram.json
//    (högst 15 inlägg, nyaste först – de äldsta försvinner när nya kommer).
// 4. Rensa: gamla originalbilder tas bort när flödet är fullt.
//
// Styr enskilda inlägg i media-src/instagram/captions.json (nyckel = inläggs-id):
//   "hide": true        visa inte inlägget
//   "text": "…"         egen kort text under bilden
//   "textEn": "…"       samma text på engelska (utan den visas ingen text på engelska)
//   "style": "Realism"  stil som visas bredvid datumet
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { findDropIn } from './dropin.mjs'
import { API } from './instagram-api.mjs'

const SRC = 'media-src/instagram'
const OUT = 'public/media/instagram'
const WORKS = 'public/media/works'
const MAX = 15 // så många inlägg visas på sidan – kommer nya försvinner de äldsta
const KEEP_EXTRA = 10 // originalbilder som sparas utöver de som visas (reserv om ett inlägg döljs)
const FETCH = 40 // så många av de senaste inläggen hämtas från Instagram

const readJson = async (p, fallback) =>
  existsSync(p) ? JSON.parse(await readFile(p, 'utf8')) : fallback

const settings = await readJson(`${SRC}/captions.json`, {})
const skipWords = settings._skipWords ?? []
const meta = await readJson(`${SRC}/posts.json`, {}) // sparad info om hämtade inlägg

/** "2026-11-30" i svensk tid för en tidpunkt */
const swedishDate = (t) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm' }).format(new Date(t))

// Finns bilden redan (kanske under ett annat datum i namnet)?
const existing = (await readdir(SRC)).filter((f) => f.endsWith('.jpg'))
const hasFile = (code) => existing.some((f) => f.slice(11).replace(/\.jpe?g$/i, '') === code)

// ---------- 1. Hämta nya inlägg ----------
const token = process.env.INSTAGRAM_TOKEN
if (token) {
  let url = `${API}/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}&limit=25&access_token=${token}`
  const items = []
  while (url && items.length < FETCH) {
    const res = await fetch(url)
    const body = await res.json()
    if (!res.ok) {
      // 190 = tokenen är ogiltig/utgången. Sidan behåller de inlägg den redan har.
      const hint = body.error?.code === 190 ? ' Tokenen fungerar inte – koppla om enligt INSTAGRAM.md.' : ''
      throw new Error(`Instagram svarade ${res.status}: ${body.error?.message ?? ''}${hint}`)
    }
    items.push(...body.data)
    url = body.paging?.next
  }

  let added = 0
  for (const m of items.slice(0, FETCH)) {
    const code = m.permalink?.match(/\/(?:p|reel|tv)\/([^/?]+)/)?.[1] ?? m.id
    // Filnamnet får dagen i svensk tid (ett inlägg kl. 00.30 hör till rätt dag)
    const file = `${SRC}/${swedishDate(m.timestamp)}-${code}.jpg`
    // Video → omslagsbild. Karusell → första bilden.
    const first = m.media_type === 'CAROUSEL_ALBUM' ? m.children?.data?.[0] ?? m : m
    const img = first.media_type === 'VIDEO' ? first.thumbnail_url : first.media_url
    meta[code] = {
      ...meta[code],
      href: m.permalink,
      date: new Date(m.timestamp).toISOString(),
      video: m.media_type === 'VIDEO' || first.media_type === 'VIDEO',
      caption: m.caption ?? '',
    }
    if (existsSync(file) || hasFile(code) || !img) continue
    const res = await fetch(img)
    if (!res.ok) continue
    // Spara högst 1440 px bred – räcker gott och håller repot litet
    const buf = Buffer.from(await res.arrayBuffer())
    await sharp(buf).rotate().resize({ width: 1440, withoutEnlargement: true }).jpeg({ quality: 85, mozjpeg: true }).toFile(file)
    added++
  }
  await writeFile(`${SRC}/posts.json`, JSON.stringify(meta, null, 2) + '\n')
  console.log(`Hämtade ${items.length} inlägg från Instagram, ${added} nya bilder.`)
} else {
  console.log('Ingen INSTAGRAM_TOKEN – bygger från bilderna som redan finns.')
}

// ---------- Drop-in ----------
// Senaste inlägget som nämner drop-in visas som en banner överst på sidan
// (sidan döljer den själv när dagen har passerat).
const dropIn = findDropIn(meta)
await writeFile('src/dropin.json', JSON.stringify(dropIn, null, 2) + '\n')
console.log(dropIn ? `Drop-in: ${dropIn.date} ${dropIn.time ? `kl ${dropIn.time.from}–${dropIn.time.to}` : ''}` : 'Ingen drop-in hittad.')

// ---------- 2. Välj vilka som visas ----------
// Liten "fingeravtryck" av bilden (dHash) för att hitta nästan likadana bilder
async function fingerprint(path) {
  const px = await sharp(path).greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer()
  let bits = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += px[y * 9 + x] > px[y * 9 + x + 1] ? 1 : 0
  return bits
}
const distance = (a, b) => [...a].filter((c, i) => c !== b[i]).length
const SAME = 8 // max antal olika bitar (av 64) för att räknas som samma bild

const seen = []
for (const f of (await readdir(WORKS)).filter((f) => f.endsWith('-sm.webp'))) {
  seen.push(await fingerprint(`${WORKS}/${f}`))
}

// Exakt tidpunkt om den är känd, annars mitt på dagen svensk tid (vintertid)
const postTime = (f, id) => meta[id]?.date ?? new Date(`${f.slice(0, 10)}T12:00:00+01:00`).toISOString()
const idOf = (f) => f.slice(11).replace(/\.jpe?g$/i, '')

// Nyaste först, efter exakt tid (flera inlägg samma dag hamnar i rätt ordning)
const files = (await readdir(SRC))
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.jpe?g$/i.test(f))
  .sort((a, b) => postTime(b, idOf(b)).localeCompare(postTime(a, idOf(a))))
const chosen = []
const skipped = []
for (const f of files) {
  if (chosen.length >= MAX) break
  const id = f.slice(11).replace(/\.jpe?g$/i, '')
  const s = settings[id] ?? {}
  const caption = (meta[id]?.caption ?? '').toLowerCase()
  if (s.hide) continue
  if (skipWords.some((w) => caption.includes(w.toLowerCase()))) {
    skipped.push(`${id} (inte en tatuering)`)
    continue
  }
  const fp = await fingerprint(`${SRC}/${f}`)
  if (seen.some((h) => distance(h, fp) <= SAME)) {
    skipped.push(`${id} (liknar en bild som redan visas)`)
    continue
  }
  seen.push(fp)
  chosen.push({ f, id, s })
}
if (skipped.length) console.log('Hoppade över:', skipped.join(', '))

// ---------- 3. Bygg bilder och lista ----------
await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })
const posts = []
for (const { f, id, s } of chosen) {
  await sharp(`${SRC}/${f}`)
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 74, effort: 6 })
    .toFile(`${OUT}/${id}.webp`)
  posts.push({
    id,
    date: f.slice(0, 10),
    time: postTime(f, id), // exakt tid → "Nytt" i tre dygn och rätt datum på sidan
    src: `/media/instagram/${id}.webp`,
    href: meta[id]?.href ?? `https://www.instagram.com/p/${id}/`,
    video: meta[id]?.video ?? false,
    style: s.style ?? '',
    text: s.text ?? '',
    textEn: s.textEn ?? '',
  })
}

await writeFile('src/instagram.json', JSON.stringify(posts, null, 2) + '\n')

// ---------- 4. Rensa gamla originalbilder ----------
// Bilderna som visas + några äldre i reserv sparas i media-src/instagram/.
// Resten tas bort, så att repot inte växer för varje nytt inlägg.
// (Bara när flödet är fullt – annars behövs alla bilder som finns.)
if (chosen.length >= MAX) {
  const oldestShown = files.indexOf(chosen[chosen.length - 1].f)
  const old = files.slice(oldestShown + 1 + KEEP_EXTRA)
  for (const f of old) await rm(`${SRC}/${f}`)
  if (old.length) console.log(`Tog bort ${old.length} gamla originalbilder.`)
}
console.log(`Klart! ${posts.length} inlägg på sidan, nyast ${posts[0]?.date ?? '–'}`)
