import { useEffect, useState } from 'react'
import dropIn from '../dropin.json'
import { useClient } from '../hooks'
import { useLang } from '../i18n'
import type { Lang } from '../i18n'
import { safeGet, safeSet } from '../storage'

// dropin.json skrivs av "npm run instagram" (varje kväll) utifrån senaste
// Instagram-inlägget som nämner drop-in. Visas tills dagen har passerat.
// Förhandsvisa en gammal drop-in: lägg till ?dropin=preview i adressen.

type DropIn = {
  id: string
  href: string
  posted: string
  date: string
  certain: boolean
  time: { from: string; to: string } | null
  details: string[]
}

const KEY = 'underlandet-dropin-closed'
const DAY = 864e5

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const T = {
  en: { today: 'Today', tomorrow: 'Tomorrow', soon: 'Soon', locale: 'en-GB', cta: 'See the post', hide: 'Hide drop-in' },
  sv: { today: 'Idag', tomorrow: 'Imorgon', soon: 'Snart', locale: 'sv-SE', cta: 'Se inlägget', hide: 'Dölj drop-in' },
}

/** "Idag", "Imorgon", "Fredag 27 nov" / "Today", "Tomorrow", "Friday 27 Nov" */
function dayLabel(date: Date, today: number, lang: Lang) {
  const t = T[lang]
  const diff = Math.round((startOfDay(date) - today) / DAY)
  if (diff === 0) return t.today
  if (diff === 1) return t.tomorrow
  const s = new Intl.DateTimeFormat(t.locale, { weekday: 'long', day: 'numeric', month: 'short' }).format(date)
  return s[0].toUpperCase() + s.slice(1).replace('.', '')
}

/** "kl 16–20" / "16:00–20:00" (tiderna kommer som "16" eller "16.30") */
function timeLabel(time: { from: string; to: string }, lang: Lang) {
  if (lang === 'sv') return `kl ${time.from}–${time.to}`
  const hm = (s: string) => (s.includes('.') ? s.replace('.', ':') : `${s}:00`)
  return `${hm(time.from)}–${hm(time.to)}`
}

function getVisible(d: DropIn | null, now: number) {
  if (!d) return null
  if (new URLSearchParams(location.search).get('dropin') === 'preview') return d
  if (safeGet('session', KEY) === d.id) return null
  const today = startOfDay(new Date(now))
  // Utan säker dag i texten: visa i två dagar efter inlägget
  const last = d.certain ? startOfDay(parse(d.date)) : startOfDay(parse(d.posted)) + 2 * DAY
  return today <= last ? d : null
}

export default function DropInBanner() {
  // Beror på dagens datum och sessionStorage – avgörs i webbläsaren, inte vid förrenderingen
  const client = useClient()
  const lang = useLang()
  const t = T[lang]
  const [now] = useState(() => Date.now())
  const [closed, setClosed] = useState(false)
  const d = client && !closed ? getVisible(dropIn as DropIn | null, now) : null

  // Låt sidan veta att bannern finns (så att ankarlänkar hamnar rätt)
  useEffect(() => {
    document.documentElement.classList.toggle('has-dropin', !!d)
  }, [d])

  if (!d) return null

  const today = startOfDay(new Date(now))
  const when = d.certain ? dayLabel(parse(d.date), today, lang) : t.soon
  const isToday = d.certain && startOfDay(parse(d.date)) === today

  const close = () => {
    safeSet('session', KEY, d.id)
    setClosed(true)
  }

  return (
    <div className={`dropin${isToday ? ' is-today' : ''}`} role="region" aria-label="Drop-in">
      <a className="dropin__link" href={d.href} target="_blank" rel="noreferrer">
        <span className="dropin__tag">
          <span className="dropin__dot" aria-hidden="true" />
          Drop-in
        </span>
        <span className="dropin__when">
          {when}
          {d.time && ` · ${timeLabel(d.time, lang)}`}
        </span>
        {/* Detaljerna kommer ordagrant från inlägget (oftast på svenska) – bara på svenska */}
        {lang === 'sv' && d.details[0] && <span className="dropin__details">{d.details[0]}</span>}
        <span className="dropin__cta">
          {t.cta} <span aria-hidden="true">→</span>
        </span>
      </a>
      <button className="dropin__close" onClick={close} aria-label={t.hide}>
        ✕
      </button>
    </div>
  )
}
