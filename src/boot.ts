/**
 * Lugn sidstart.
 *
 * Laddar man om en bit ner på sidan ska man stå kvar där från första bilden,
 * utan att sidan först ritas överst och sedan glider/hoppar ner, och utan att
 * menyn, bilder och texter animeras in på nytt. Under de första bildrutorna har
 * <html> klassen "is-loading" (sätts redan i index.html) som stänger av alla
 * övergångar, så att allt ritas direkt i sitt rätta läge.
 */
import { safeGet, safeSet } from './storage'

const key = () => `scroll:${location.pathname}`
let restored: number | null = null

/** Omladdning eller bakåt/framåt (inte en ny länk eller adress). */
export function isReturnVisit() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  return nav?.type === 'reload' || nav?.type === 'back_forward'
}

/** Körs innan React ritar något (main.tsx / studio-main.tsx). */
export function bootScroll() {
  history.scrollRestoration = 'manual'
  window.addEventListener('pagehide', () => safeSet('session', key(), String(Math.round(window.scrollY))))

  // Omladdning stannar där man var – även om adressen har t.ex. #fragor från menyn
  const saved = Number(safeGet('session', key()))
  if (!isReturnVisit() || !(saved > 0)) return

  // Sidan finns inte än – ge den höjd så att webbläsaren kan stå på rätt ställe
  // redan när komponenterna läser av scrollen första gången
  document.body.style.minHeight = `${saved + window.innerHeight}px`
  window.scrollTo({ top: saved, behavior: 'instant' })
  restored = saved
}

/** Körs när sidan har ritats första gången (Site.tsx). */
export function settleBoot() {
  const html = document.documentElement
  if (restored !== null) {
    document.body.style.minHeight = ''
    window.scrollTo({ top: restored, behavior: 'instant' })
    // Det som redan syns ska stå färdigt, inte animeras in en gång till
    const vh = window.innerHeight
    document.querySelectorAll('.reveal, .reveal-line, [data-reveal]').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.bottom > 0 && r.top < vh) el.classList.add('is-in')
    })
    restored = null
  }
  // Släpp övergångarna när första bildrutorna är ritade
  requestAnimationFrame(() =>
    requestAnimationFrame(() => setTimeout(() => html.classList.remove('is-loading'), 120)),
  )
}
