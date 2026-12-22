import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { SLUGS, langOfPath, routeOfPath } from './routes'
import type { Lang, Route } from './routes'

/**
 * Språk: engelska (standard) och svenska.
 *
 * Språket följer adressen: /en/, /en/studio/ … är engelska och /sv/,
 * /sv/studion/ … svenska (adresserna står i src/routes.ts). Roten / skickar
 * vidare till /en/. Alla sidor förrenderas (scripts/prerender.mjs), så att
 * Google hittar båda språken. Språkväxlaren byter texterna direkt och byter
 * adress utan omladdning. Valet sparas, och nästa gång skickar ett litet
 * skript i <head> besökaren till rätt adress innan något har ritats.
 */

export type { Lang } from './routes'

/** Samma nyckel som i skriptet i <head> (langRedirectScript i routes.ts) */
const KEY = 'underlandet-lang'

/**
 * Sajtens mapp: '' på den riktiga sajten, '/underlandet-web' när den ligger i
 * en undermapp (förhandsversionen på GitHub Pages, se vite.config.ts).
 */
const ROOT = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Adressen utan mappen, t.ex. '/underlandet-web/sv/om/' → '/sv/om/' */
const stripRoot = (path: string) =>
  ROOT && (path === ROOT || path.startsWith(`${ROOT}/`)) ? path.slice(ROOT.length) || '/' : path

/** Språket för en adress, t.ex. '/sv/studion/' → 'sv', '/en/studio/' → 'en' */
export const langOf = (path: string): Lang => langOfPath(stripRoot(path))

/** Vilken sida en adress visar, t.ex. '/en/about/' → 'about' (src/routes.ts) */
export const routeOf = (path: string): Route => routeOfPath(stripRoot(path))

/**
 * Samma sida på ett visst språk: '/studion/#galleri' → '/en/studio/#galleri'
 * eller '/sv/studion/#galleri'. Tar både länknamn och riktiga adresser.
 */
export const localize = (path: string, l: Lang) => {
  const hash = path.match(/#.*$/)?.[0] ?? ''
  return ROOT + SLUGS[routeOf(path.replace(/#.*$/, ''))][l] + hash
}

let lang: Lang = 'en'
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const get = () => lang

/** Språket just nu (utanför React). */
export const currentLang = get

/** Sätts från adressen innan något ritas (start.tsx och entry-server.tsx). */
export function initLang(l: Lang) {
  lang = l
}

/** Sidan som förrenderas just nu (entry-server.tsx). I webbläsaren: adressfältet. */
let ssrPath = '/'
export function initPath(p: string) {
  ssrPath = p
}
export const currentPath = () => (typeof location === 'undefined' ? ssrPath : location.pathname)

/** Valt språk. Samma värde vid förrenderingen som när React tar över sidan. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, get, get)
}

/** Texterna för valt språk ur en ordlista { en: …, sv: … }. */
export function useT<T>(dict: Record<Lang, T>): T {
  return dict[useLang()]
}

/** Gör interna länkar (/studion/ …) till rätt språk. */
export function useLocalize() {
  const l = useLang()
  return (path: string) => localize(path, l)
}

/** Byter språk i appen (t.ex. bakåt till en adress på det andra språket). */
export function applyLang(next: Lang) {
  if (next === lang) return
  lang = next
  document.documentElement.lang = next
  listeners.forEach((fn) => fn())
}

/**
 * Elementet man tittar på just nu (överst under menyn), så att det står kvar
 * på samma ställe när texterna ovanför blir längre eller kortare.
 */
function anchor() {
  if (window.scrollY < 1) return null
  const top = (document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0) + 8
  const els = document.querySelectorAll<HTMLElement>(
    'main h1, main h2, main h3, main p, main li, main img, main button, footer',
  )
  for (const el of els) {
    const r = el.getBoundingClientRect()
    if (r.height > 0 && r.top >= top) return el
  }
  return null
}

/** Språkväxlaren: byter direkt, byter adress, sparar valet och håller sidan still. */
export function switchLang(next: Lang) {
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Privat läge e.d. – bytet fungerar ändå, men sparas inte
  }
  if (next === lang) return
  const el = anchor()
  const before = el?.getBoundingClientRect().top ?? 0
  // replaceState: bakåtknappen ska inte växla språk fram och tillbaka
  history.replaceState(history.state, '', localize(location.pathname, next) + location.search + location.hash)
  flushSync(() => applyLang(next))
  if (el) {
    const diff = el.getBoundingClientRect().top - before
    if (Math.abs(diff) >= 1) window.scrollBy({ top: diff, behavior: 'instant' })
  }
}

/** Stilarna (arbeten och Instagram) heter likadant på båda språken utom dessa. */
const STYLE_EN: Record<string, string> = {
  Färg: 'Colour',
  Japanskt: 'Japanese',
  Uppfräschning: 'Touch-up',
  Porträtt: 'Portraits',
  Djur: 'Animals',
  Blommor: 'Flowers',
  Dödskallar: 'Skulls',
  Ornament: 'Ornaments',
  Symboler: 'Symbols',
  Landskap: 'Places',
  'Graffiti & text': 'Graffiti & lettering',
  Popkultur: 'Pop culture',
  'Stora verk': 'Large pieces',
}

export const styleName = (style: string, l: Lang) => (l === 'en' ? (STYLE_EN[style] ?? style) : style)
