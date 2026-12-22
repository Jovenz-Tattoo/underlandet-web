// Håller Instagram-tokenen vid liv utan att någon behöver göra något.
//
// Körs av GitHub Actions (.github/workflows/instagram.yml) före hämtningen.
// En Instagram-token gäller i 60 dagar men kan förnyas. Den förnyade tokenen
// sparas krypterad i .github/instagram-token.json i repot. Nyckeln tas fram
// ur hemligheten INSTAGRAM_TOKEN, så filen kan bara läsas av den som har
// hemligheten. Ägaren lägger alltså bara in INSTAGRAM_TOKEN en gång, och
// sedan förnyas tokenen själv. Se INSTAGRAM.md.
//
// Resultat: en giltig token i miljövariabeln INSTAGRAM_TOKEN för nästa steg.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { API } from './instagram-api.mjs'

const FILE = '.github/instagram-token.json'
const REFRESH_DAYS = 7 // förnya en gång i veckan (gränsen är 60 dagar)
const GUIDE = 'Koppla om Instagram enligt INSTAGRAM.md (steg 2–3).'

const secret = process.env.INSTAGRAM_TOKEN?.trim()
if (!secret) {
  console.log('::error::Hemligheten INSTAGRAM_TOKEN saknas. ' + GUIDE)
  process.exit(1)
}

/** Ser till att GitHub skriver *** i stället för tokenen om den skulle hamna i loggen. */
const mask = (t) => process.env.GITHUB_ACTIONS && console.log(`::add-mask::${t}`)

const key = createHash('sha256').update(`underlandet-instagram:${secret}`).digest()

function encrypt(text) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }
}

function decrypt({ iv, tag, data }) {
  const d = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'))
  d.setAuthTag(Buffer.from(tag, 'base64'))
  return Buffer.concat([d.update(Buffer.from(data, 'base64')), d.final()]).toString('utf8')
}

/** Fungerar tokenen? Returnerar användarnamnet, annars null. */
async function check(token) {
  try {
    const res = await fetch(`${API}/me?fields=username&access_token=${token}`)
    const body = await res.json()
    return res.ok ? body.username : null
  } catch {
    return null
  }
}

// 1. Den sparade (förnyade) tokenen, om den finns och hör till nuvarande hemlighet.
//    Har ägaren bytt hemlighet (kopplat om) går den inte att läsa, och då används hemligheten.
let stored = null
if (existsSync(FILE)) {
  try {
    const saved = JSON.parse(await readFile(FILE, 'utf8'))
    stored = { token: decrypt(saved), updated: saved.updated }
    mask(stored.token)
  } catch {
    console.log('Sparad token hör till en äldre koppling – använder hemligheten.')
  }
}

let token = null
let updated = null
let user = null
for (const c of [stored, { token: secret, updated: null }]) {
  if (!c) continue
  user = await check(c.token)
  if (user) {
    token = c.token
    updated = c.updated
    break
  }
}
if (!token) {
  console.log('::error::Instagram-tokenen fungerar inte längre (utgången eller borttagen). ' + GUIDE)
  // exitCode i stället för process.exit(): det senare kan krascha Node på Windows direkt efter fetch
  process.exitCode = 1
} else {
  console.log(`Kopplad till Instagram-kontot @${user}.`)
  await refreshAndShare()
}

async function refreshAndShare() {
  // 2. Förnya en gång i veckan. En helt ny token kan inte förnyas förrän den är
  //    ett dygn gammal – då försöker vi igen nästa natt.
  const age = updated ? (Date.now() - new Date(updated).getTime()) / 86_400_000 : Infinity
  if (age >= REFRESH_DAYS) {
    try {
      const res = await fetch(
        `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`,
      )
      const body = await res.json()
      if (!res.ok || !body.access_token) throw new Error(body.error?.message ?? `status ${res.status}`)
      token = body.access_token
      mask(token)
      await writeFile(FILE, JSON.stringify({ updated: new Date().toISOString(), ...encrypt(token) }, null, 2) + '\n')
      console.log(`Token förnyad (gäller ${Math.round((body.expires_in ?? 0) / 86_400)} dagar till).`)
    } catch (e) {
      console.log(`::warning::Kunde inte förnya tokenen i dag (${e.message}). Försöker igen i morgon.`)
    }
  }

  // 3. Lämna tokenen till nästa steg utan att den syns i loggen.
  if (process.env.GITHUB_ENV) await appendFile(process.env.GITHUB_ENV, `INSTAGRAM_TOKEN=${token}\n`)
}
