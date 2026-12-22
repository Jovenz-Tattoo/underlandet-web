// Bilden som visas när länken delas (Facebook, sms, Messenger m.fl.): 1200×630.
// Kör: node scripts/og-image.mjs
import sharp from 'sharp'

const W = 1200
const H = 630
const bg = await sharp('public/media/hero-poster.webp')
  .resize(W, H, { fit: 'cover' })
  .modulate({ brightness: 0.45, saturation: 0.6 })
  .toBuffer()
const logo = await sharp('public/media/logo.webp').resize({ width: 640 }).toBuffer()
const { height: lh } = await sharp(logo).metadata()

await sharp(bg)
  .composite([{ input: logo, left: Math.round((W - 640) / 2), top: Math.round((H - lh) / 2) }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-image.jpg')
console.log('public/og-image.jpg klar')
