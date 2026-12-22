// Gör om originalen i media-src/ till små webbfiler i public/media/.
// Kör: npm run media
import { mkdir, readdir, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import sharp from 'sharp'
import ffmpeg from 'ffmpeg-static'

const SRC = 'media-src'
const OUT = 'public/media'

// Bilder med svarta kanter i originalet (px som skärs bort). Annars syns kanten
// som ett glapp mellan bilden och sektionen bredvid.
const TRIM = {
  '06-neonskylt.jpg': { top: 10, bottom: 8 }, // nytt namn så att webbläsare inte visar den gamla versionen med svart kant
}

async function img(src, out, width, quality = 72) {
  await mkdir(path.dirname(out), { recursive: true })
  let pipe = sharp(src).rotate() // följ mobilens rotationsinfo (EXIF)
  const trim = TRIM[path.basename(src)]
  if (trim) {
    const { width: w, height: h } = await pipe.metadata()
    pipe = sharp(await pipe.toBuffer()).extract({ left: 0, top: trim.top, width: w, height: h - trim.top - trim.bottom })
  }
  await pipe
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(out)
}

// Tatueringarna i galleriet och bannern: se scripts/works.mjs (npm run works)

// Studiobilder till undersidan /studion/: tre storlekar som srcset väljer mellan.
// "lg" är originalets fulla upplösning (förstoras aldrig).
for (const f of (await readdir(`${SRC}/studio`)).filter((f) => f.endsWith('.jpg'))) {
  const name = f.replace('.jpg', '')
  await img(`${SRC}/studio/${f}`, `${OUT}/studio/${name}-sm.webp`, 640, 74)
  await img(`${SRC}/studio/${f}`, `${OUT}/studio/${name}-md.webp`, 1100, 76)
  await img(`${SRC}/studio/${f}`, `${OUT}/studio/${name}-lg.webp`, 2000, 80)
}

// Bilder från tatueringsmässan (Utmärkelser på /studion/): samma tre storlekar.
for (const f of (await readdir(`${SRC}/awards`)).filter((f) => f.endsWith('.jpg'))) {
  const name = f.replace('.jpg', '')
  await img(`${SRC}/awards/${f}`, `${OUT}/awards/${name}-sm.webp`, 640, 74)
  await img(`${SRC}/awards/${f}`, `${OUT}/awards/${name}-md.webp`, 1100, 76)
  await img(`${SRC}/awards/${f}`, `${OUT}/awards/${name}-lg.webp`, 2000, 80)
}
if (process.argv.includes('--images')) process.exit(0)

// Loggan visas som störst ~560 px (hero) – liten version till sidfoten (150 px)
await img(`${SRC}/logo.png`, `${OUT}/logo.webp`, 1120, 80)
await img(`${SRC}/logo.png`, `${OUT}/logo-sm.webp`, 320, 82)
await img(`${SRC}/signature.png`, `${OUT}/signature.webp`, 400, 85)
// Porträttet har genomskinlig bakgrund: lägg det på samma nästan svarta färg som
// rutan bakom (#050505) och spara i högre kvalitet, annars blir den mörka
// toningen randig
await mkdir(OUT, { recursive: true })
await sharp(`${SRC}/jovenz.png`)
  .resize({ width: 1100, withoutEnlargement: true })
  .flatten({ background: '#050505' })
  .webp({ quality: 88, effort: 6, smartSubsample: true })
  .toFile(`${OUT}/jovenz.webp`)

// Video: 720p H.264 i 30 bilder/s, lägre bitrate, "faststart" så den börjar
// spelas direkt. Inget ljudspår – videon spelas alltid utan ljud.
const run = (args) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...args])
run([
  '-i', `${SRC}/hero.mp4`,
  '-vf', 'scale=-2:720,fps=30',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p',
  '-an',
  '-movflags', '+faststart',
  `${OUT}/hero.mp4`,
])
// Bakgrundsmusiken: 96 kbit/s räcker på låg volym. Utan omslagsbild och taggar.
run(['-i', `${SRC}/soundtrack.mp3`, '-vn', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', `${OUT}/soundtrack.mp3`])
// Stillbild som visas medan videon laddar
run(['-ss', '1.5', '-i', `${SRC}/hero.mp4`, '-frames:v', '1', '-vf', 'scale=-2:720', `${OUT}/hero-poster.png`])
await img(`${OUT}/hero-poster.png`, `${OUT}/hero-poster.webp`, 1280, 60)
await import('node:fs/promises').then((fs) => fs.rm(`${OUT}/hero-poster.png`))

const size = async (p) => (await stat(p)).size
console.log('hero.mp4:', ((await size(`${OUT}/hero.mp4`)) / 1e6).toFixed(2), 'MB')
console.log('Klart!')
