// Hittar det senaste drop-in-inlägget och tolkar dag, tid och detaljer ur texten.
// Används av scripts/instagram.mjs. Exempel på text som förstås:
//   "DROP-IN FREDAG\n27e November 2026 KL 16-20\n\nsmå-mellan storlek\nFlash available"
//   "Drop in imorgon lördag kl 12.00–17.00!"

const MONTHS = {
  jan: 1, januari: 1, january: 1, feb: 2, februari: 2, february: 2, mar: 3, mars: 3, march: 3,
  apr: 4, april: 4, maj: 5, may: 5, jun: 6, juni: 6, june: 6, jul: 7, juli: 7, july: 7,
  aug: 8, augusti: 8, august: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10,
  oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
}
const WEEKDAYS = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag']

const pad = (n) => String(n).padStart(2, '0')
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Vilken dag drop-in gäller, utifrån texten och när inlägget lades upp. */
function parseDate(text, posted) {
  const t = text.toLowerCase()

  // "27e november 2026", "27 nov", "27:e november"
  const m = t.match(/(\d{1,2})(?::?e|:a)?\s+([a-zåäö]{3,9})\.?(?:\s+(\d{4}))?/)
  if (m && MONTHS[m[2]]) {
    const year = m[3] ? +m[3] : posted.getFullYear()
    const d = new Date(year, MONTHS[m[2]] - 1, +m[1])
    if (!m[3] && d < posted) d.setFullYear(year + 1) // t.ex. postat i dec om januari
    return { date: iso(d), certain: true }
  }

  // "27/11"
  const s = t.match(/\b(\d{1,2})\/(\d{1,2})\b/)
  if (s) {
    const d = new Date(posted.getFullYear(), +s[2] - 1, +s[1])
    if (d < posted) d.setFullYear(d.getFullYear() + 1)
    return { date: iso(d), certain: true }
  }

  if (/\bidag\b/.test(t)) return { date: iso(posted), certain: true }
  if (/\bimorgon\b/.test(t)) {
    const d = new Date(posted)
    d.setDate(d.getDate() + 1)
    return { date: iso(d), certain: true }
  }

  // "fredag" → närmaste fredag från och med postdagen
  const w = WEEKDAYS.findIndex((day) => t.includes(day))
  if (w >= 0) {
    const d = new Date(posted)
    d.setDate(d.getDate() + ((w - d.getDay() + 7) % 7))
    return { date: iso(d), certain: true }
  }

  return { date: iso(posted), certain: false }
}

/** "kl 16-20", "kl. 12.00–17.00", "16:00 - 20:00" */
function parseTime(text) {
  const m = text.match(/(?:kl\.?\s*)?(\d{1,2})(?:[.:](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[.:](\d{2}))?/i)
  if (!m || +m[1] > 24 || +m[3] > 24) return null
  const fmt = (h, min) => (min && min !== '00' ? `${h}.${min}` : h)
  return { from: fmt(m[1], m[2]), to: fmt(m[3], m[4]) }
}

/** Korta rader som beskriver erbjudandet, utan rubrik, datum, hashtags och hälsningar. */
function parseDetails(text) {
  return text
    .split('\n')
    .map((l) => l.replace(/#[\p{L}\d_]+/gu, '').replace(/\p{Extended_Pictographic}/gu, '').trim())
    .filter((l) => l.length > 2 && l.length < 80)
    .filter((l) => !/drop[\s-]?in|vi ses|see you|^kl\b|\d{4}/i.test(l))
    .filter((l) => !Object.keys(MONTHS).some((mo) => new RegExp(`\\d+\\S*\\s+${mo}\\b`, 'i').test(l)))
    .slice(0, 2)
    .map((l) => l[0].toUpperCase() + l.slice(1).replace(/\s+/g, ' '))
}

/**
 * meta: { [id]: { href, caption, date (ISO-tid för inlägget) } }
 * Returnerar senaste drop-in eller null.
 */
export function findDropIn(meta) {
  const hits = Object.entries(meta)
    .filter(([, m]) => m.date && /drop[\s-]?in/i.test(m.caption ?? ''))
    .sort(([, a], [, b]) => b.date.localeCompare(a.date))
  if (!hits.length) return null

  const [id, m] = hits[0]
  const posted = new Date(m.date)
  const { date, certain } = parseDate(m.caption, posted)
  return {
    id,
    href: m.href,
    posted: m.date.slice(0, 10),
    date,
    certain, // false = ingen dag i texten, visas då bara några dagar efter inlägget
    time: parseTime(m.caption),
    details: parseDetails(m.caption),
  }
}
