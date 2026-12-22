// Bilderna i galleriet och i den rörliga bannern på startsidan.
//
// Listan finns i media-src/works.json: en rad per tatuering med
//   id        filnamnet på sidan, t.ex. "wa-d072"
//   file      originalet, sökväg i media-src/ (HEIC, JPG eller PNG går bra)
//   style     stilen (Black & grey, Realism, Fine line, Blackwork, Färg, Japanskt)
//   tags      motiv, en eller flera (Porträtt, Djur, Blommor, Dödskallar, Ornament,
//             Symboler, Landskap, Graffiti & text, Popkultur, Stora verk)
//   sv / en   bildtexten på svenska och engelska
//   featured  true = visas även i den rörliga bannern på startsidan
// Ordningen i listan är ordningen på sidan.
//
// Kör: npm run works
// Gör tre lätta WebP-storlekar av varje bild (bara de som saknas) och skriver
// src/works.json som sidan läser. Originalen är stora och ligger utanför git.
//
// Nya bilder: lägg originalen i media-src/whatsapp/ (eller en egen mapp), lägg
// till en rad per bild i media-src/works.json och kör npm run works.
import { existsSync } from 'node:fs'
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import sharp from 'sharp'
import decode from 'heic-decode'

const OUT = 'public/media/works'
// Rutnätet: liten till mobil, mellan till stora/skarpa skärmar (srcset väljer).
// Stor till förstoringen (lightboxen).
const SIZES = [
  ['sm', 480, 68],
  ['md', 900, 70],
  ['lg', 1600, 76],
]

const list = JSON.parse(await readFile('media-src/works.json', 'utf8'))
const ids = new Set()
for (const w of list) {
  if (ids.has(w.id)) throw new Error(`Samma id två gånger: ${w.id}`)
  ids.add(w.id)
}

/** Läser originalet. sharp klarar inte alla iPhone-bilder (HEIC), då tar heic-decode över. */
async function load(file) {
  if (/\.heic$/i.test(file)) {
    try {
      const img = sharp(file).rotate()
      await img.clone().toBuffer()
      return img
    } catch {
      const { width, height, data } = await decode({ buffer: await readFile(file) })
      return sharp(Buffer.from(data), { raw: { width, height, channels: 4 } })
    }
  }
  return sharp(file).rotate()
}

async function build(w) {
  const outs = SIZES.map(([name]) => `${OUT}/${w.id}-${name}.webp`)
  if (outs.every((o) => existsSync(o))) return false
  const img = (await load(`media-src/${w.file}`)).flatten({ background: '#000' })
  for (const [name, width, quality] of SIZES) {
    await img
      .clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(`${OUT}/${w.id}-${name}.webp`)
  }
  return true
}

let i = 0
let made = 0
const workers = Array.from({ length: Math.max(2, Math.min(6, os.cpus().length - 1)) }, async () => {
  while (i < list.length) {
    const w = list[i++]
    try {
      if (await build(w)) made++
    } catch (e) {
      console.error(`${w.id} (${w.file}): ${e.message}`)
      process.exitCode = 1
    }
  }
})
await Promise.all(workers)

// Ta bort bilder som inte längre finns i listan
for (const f of await readdir(OUT)) {
  const id = f.replace(/-(sm|md|lg)\.webp$/, '')
  if (!ids.has(id)) await rm(`${OUT}/${f}`)
}

await writeFile(
  'src/works.json',
  JSON.stringify(list.map(({ id, style, tags = [], sv, en, featured }) => ({ id, style, tags, sv, en, ...(featured && { featured }) })), null, 1) + '\n',
)
console.log(`${list.length} arbeten, ${made} nya bilder gjorda.`)
