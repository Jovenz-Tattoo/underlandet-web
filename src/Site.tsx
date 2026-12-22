import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useInkButtons, useRevealOnScroll, useSmoothAnchors, useTilt } from './hooks'
import { initSound } from './sound'
import { settleBoot } from './boot'
import { applyLang, currentLang, langOf, localize, routeOf, useLang } from './i18n'
import { META } from './meta'
import type { Route } from './meta'
import Header from './sections/Header'
import Footer from './sections/Footer'
import MobileCta from './sections/MobileCta'
import HomePage from './HomePage'
import StudioPage, { STUDIO_HERO } from './StudioPage'
import AboutPage, { ABOUT_HERO } from './AboutPage'
import ContactPage from './ContactPage'
import GalleryPage, { GALLERY_HERO } from './GalleryPage'

/**
 * Hela sajten: startsidan och Studion i samma app.
 *
 * Byter man sida laddas webbläsaren inte om – menyn står kvar, musiken
 * fortsätter och nya sidan sveper in underifrån (View Transitions, se
 * "Sidbyte" i index.css). Direktlänkar till t.ex. /en/studio/ fungerar som
 * vanligt eftersom varje sida är förrenderad och startar samma app. Engelska
 * sidor ligger under /en/ och svenska under /sv/ (src/routes.ts).
 */

/** Undersidornas hjältebilder (hämtas i förväg) och menypunkt som markeras */
const HERO: Partial<Record<Route, string>> = { studio: STUDIO_HERO, about: ABOUT_HERO, gallery: GALLERY_HERO }
const NAV_ID: Record<Route, string> = { home: '', studio: 'studion', about: 'om', contact: '', gallery: 'galleri' }

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Safari (och alla webbläsare på iPhone, som bygger på samma motor): sidbytes-
 * animationen hackar där, och videon på startsidan ritas som en ljus ruta under
 * bytet. Där tonar nya sidan i stället in med en enkel CSS-övergång.
 */
const webkit = () => {
  const ua = navigator.userAgent
  return /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua)
}

/** Enkel intoning av nya sidan (klassen tas bort när den är klar) */
function fadeIn() {
  const root = document.documentElement
  root.classList.remove('page-fade')
  void root.offsetWidth // starta om animationen om man byter snabbt flera gånger
  root.classList.add('page-fade')
  window.setTimeout(() => root.classList.remove('page-fade'), 450)
}

/** Hämtar en bild i förväg, men väntar som längst `ms` millisekunder. */
function preload(src: string, ms: number) {
  const img = new Image()
  img.src = src
  return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, ms))])
}

/** Scrollar direkt (utan animation) till #id, eller till toppen. */
function jumpTo(hash: string) {
  const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const top = el ? el.getBoundingClientRect().top + window.scrollY - pad : 0
  window.scrollTo({ top, behavior: 'instant' })
}

/** path: vilken sida som ritas vid förrenderingen (scripts/prerender.mjs) */
export default function Site({ path }: { path?: string }) {
  const [route, setRoute] = useState<Route>(() => routeOf(path ?? location.pathname))
  // Menyns läge (scroll och förloppslinje) från sidan man lämnar, under bytet
  const [frozen, setFrozen] = useState<{ y: number; progress: number } | null>(null)
  const current = useRef(route)
  useEffect(() => {
    current.current = route
  }, [route])

  // Första bildrutan är ritad: rätt scrolläge och sedan övergångarna på (boot.ts)
  useLayoutEffect(settleBoot, [])

  const lang = useLang()
  useLayoutEffect(() => {
    document.title = META[lang][route].title
  }, [lang, route])

  useRevealOnScroll()
  useInkButtons()
  useTilt()
  useSmoothAnchors()
  useEffect(initSound, [])

  useEffect(() => {
    let busy = false

    const go = async (url: URL, push: boolean) => {
      const next = routeOf(url.pathname)
      const nextLang = langOf(url.pathname)
      if (busy) return
      if (next === current.current) {
        // Bakåt till samma sida på det andra språket: byt bara texterna.
        // Annars t.ex. bakåt mellan #-länkar på samma sida – inget att göra.
        if (nextLang !== currentLang()) flushSync(() => applyLang(nextLang))
        return
      }
      busy = true
      const hero = HERO[next]
      if (hero) await preload(hero, 250)
      if (push) history.pushState(null, '', url.pathname + url.hash)

      // Ingen animation i en dold flik (webbläsaren avbryter den ändå)
      const animate =
        !!document.startViewTransition && !webkit() && !reduced() && document.visibilityState === 'visible'
      const max = document.documentElement.scrollHeight - window.innerHeight
      const header = { y: window.scrollY, progress: max > 0 ? Math.min(1, window.scrollY / max) : 0 }

      const swap = () => {
        flushSync(() => {
          setRoute(next)
          applyLang(nextLang)
          if (animate) setFrozen(header)
        })
        current.current = next
        jumpTo(url.hash)
      }
      if (animate) {
        const t = document.startViewTransition(swap)
        // Avbryts animationen (t.ex. fliken göms) byts sidan ändå – inga fel i konsolen
        t.ready.catch(() => {})
        await t.finished.catch(() => {})
        // Bytet är klart: nu går menyn mjukt över till nya sidans läge
        setFrozen(null)
      } else {
        swap()
        if (!reduced()) fadeIn()
      }
      busy = false
      // Hann man trycka bakåt/framåt under bytet: visa sidan som adressen nu pekar på
      if (routeOf(location.pathname) !== next) void go(new URL(location.href), false)
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      // Samma sida: hanteras av useSmoothAnchors
      if (routeOf(url.pathname) === routeOf(location.pathname) && langOf(url.pathname) === langOf(location.pathname)) return
      e.preventDefault()
      void go(url, true)
    }

    // Peka på en länk till en undersida: hämta bilden i förväg så att bytet blir direkt
    const onOver = (e: PointerEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      const hero = a && HERO[routeOf(new URL(a.href, location.href).pathname)]
      if (hero) void preload(hero, 0)
    }

    const onPop = () => void go(new URL(location.href), false)

    document.addEventListener('click', onClick)
    document.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('popstate', onPop)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  const sub = route !== 'home'

  return (
    <>
      <div className="grain" aria-hidden="true" />
      {/* key: menyn och knappen läser in sidans sektioner på nytt efter bytet */}
      <Header
        key={`header-${route}`}
        home={sub ? localize('/', lang) : ''}
        current={NAV_ID[route]}
        frozen={frozen}
      />
      {route === 'studio' ? (
        <StudioPage />
      ) : route === 'about' ? (
        <AboutPage />
      ) : route === 'contact' ? (
        <ContactPage />
      ) : route === 'gallery' ? (
        <GalleryPage />
      ) : (
        <HomePage />
      )}
      <Footer />
      {/* Boka-knappen behövs inte på bokningssidan */}
      {route !== 'contact' && <MobileCta key={`cta-${route}`} />}
    </>
  )
}
