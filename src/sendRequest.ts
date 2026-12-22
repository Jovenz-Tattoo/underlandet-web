/**
 * Skickar bokningsförfrågan som mejl till studion via FormSubmit
 * (formsubmit.co – gratis, ingen egen server behövs).
 *
 * Formuläret skickas i en dold ram, så sidan laddas inte om. Bilderna skickas
 * som bilagor; de förminskas först så att de tillsammans håller sig under
 * FormSubmits gräns på 10 MB.
 *
 * OBS: Första gången formuläret används skickar FormSubmit ett mejl till
 * studions adress med en länk som måste bekräftas. Innan dess kommer inga
 * förfrågningar fram.
 */
import { contact } from './data'

/**
 * Vart förfrågan skickas. Efter aktiveringen visar FormSubmit en slumpkod
 * (t.ex. "a1b2c3…") som kan stå här i stället för mejladressen – då syns
 * adressen inte i sajtens kod. Mejlen kommer fram till samma adress ändå.
 */
const FORM_ID: string = contact.email
const ENDPOINT = `https://formsubmit.co/${FORM_ID}`

/*
 * Gick förfrågan fram skickar FormSubmit den dolda ramen vidare till vår egen
 * sida /skickat/ (_next, public/skickat/index.html). Bara då räknas den som
 * skickad. Stannar ramen på FormSubmits sida (t.ex. "aktivera formuläret" eller
 * ett fel) får besökaren ett felmeddelande med studions nummer i stället för ett
 * falskt "Tack!". /skickat/ får visas i en ram på den egna sajten (dist/_headers).
 */
const doneUrl = () => new URL(`${import.meta.env.BASE_URL}skickat/`, location.origin).href
/** Så länge vi väntar på att FormSubmits sida ska skicka vidare till /skickat/ */
const REDIRECT_WAIT = 8000
const MAX_SIDE = 1800 // px, längsta sidan
const QUALITY = 0.82

/** Gör en bild mindre (JPEG, längsta sidan max 1800 px). Klarar den inte det: originalet. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    bmp.close()
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', QUALITY))
    if (!blob || blob.size >= file.size) return file
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
    return new File([blob], name, { type: 'image/jpeg' })
  } catch {
    return file
  }
}

/** FormSubmit tar emot högst 10 MB. Lite marginal för texten. */
const MAX_TOTAL = 9.5 * 1024 * 1024

export async function sendRequest(fields: Record<string, string>, files: File[]) {
  // Bilder som inte går att förminska (t.ex. HEIC i vissa webbläsare) kan bli
  // för stora tillsammans. Ta med så många som får plats, så att själva
  // förfrågan alltid kommer fram, och skriv i mejlet hur många som saknas.
  const images: File[] = []
  let total = 0
  let skipped = 0
  for (const img of await Promise.all(files.map(shrink))) {
    if (total + img.size > MAX_TOTAL) skipped++
    else {
      images.push(img)
      total += img.size
    }
  }
  if (skipped) fields = { ...fields, Obs: `${skipped} bild(er) var för stora och kom inte med – be kunden skicka dem igen.` }

  const frame = document.createElement('iframe')
  frame.name = `formsubmit-${Date.now()}`
  frame.hidden = true
  document.body.append(frame)

  const form = document.createElement('form')
  form.method = 'POST'
  form.action = ENDPOINT
  form.enctype = 'multipart/form-data'
  form.target = frame.name
  form.hidden = true

  const add = (name: string, value: string) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  for (const [k, v] of Object.entries(fields)) add(k, v)
  add('_subject', `Bokningsförfrågan – ${fields.Namn}`)
  add('_replyto', fields.email) // svara direkt till kunden
  add('_template', 'table')
  const done = doneUrl()
  add('_next', done)
  add('_captcha', 'false') // ingen robotsida – skräppost stoppas av _honey nedan
  add('_honey', '')

  // En filruta per bild (FormSubmit tar emot flera filrutor)
  images.forEach((img, i) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.name = `Bild ${i + 1}`
    const dt = new DataTransfer()
    dt.items.add(img)
    input.files = dt.files
    form.append(input)
  })

  document.body.append(form)
  await new Promise<void>((resolve, reject) => {
    let wait = 0
    const finish = (ok: boolean) => {
      window.clearTimeout(timer)
      window.clearTimeout(wait)
      if (ok) resolve()
      else reject(new Error('not delivered'))
    }
    const timer = window.setTimeout(() => finish(false), 45000)
    frame.addEventListener('load', () => {
      let href: string | null
      try {
        href = frame.contentWindow?.location.href ?? ''
      } catch {
        href = null // FormSubmits egen sida (annan domän) går inte att läsa
      }
      if (href === null) {
        // FormSubmit visar en egen sida. Skickar den inte vidare till
        // /skickat/ snart gick förfrågan inte fram.
        window.clearTimeout(wait)
        wait = window.setTimeout(() => finish(false), REDIRECT_WAIT)
      } else if (href.split(/[?#]/)[0].replace(/(\/index\.html|\.html)$/, '/') === done) {
        finish(true)
      }
      // Annars: den tomma ramen (about:blank), som t.ex. Firefox laddar först
    })
    form.submit()
  }).finally(() => {
    form.remove()
    window.setTimeout(() => frame.remove(), 1000)
  })
}
