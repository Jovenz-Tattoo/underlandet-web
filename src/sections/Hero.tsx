import { useEffect, useRef } from 'react'
import { contact } from '../data'
import { useScrollY } from '../hooks'
import { useLocalize, useT } from '../i18n'

const T = {
  en: {
    logo: 'Underlandet – Tattoo and piercing, Sundsvall · Mayor Tattoo Artist',
    book: 'Book now',
    works: 'See my work',
    scroll: 'Scroll down',
    scrollShort: 'Scroll',
  },
  sv: {
    logo: 'Underlandet – Tatuering och piercing, Sundsvall · Mayor Tattoo Artist',
    book: 'Boka tid',
    works: 'Se arbeten',
    scroll: 'Skrolla ner',
    scrollShort: 'Skrolla',
  },
}

// Videon är alltid tyst – musiken på sidan styrs av ljudknappen i menyn (sound.ts)
export default function Hero() {
  const t = useT(T)
  const link = useLocalize()
  const y = useScrollY()
  const videoRef = useRef<HTMLVideoElement>(null)

  // iPhone spelar bara upp automatiskt om videon har attributet "muted" i
  // HTML:en. React sätter bara egenskapen, så efter ett sidbyte till startsidan
  // blev videon stående som en tom ruta. Sätt attributet och starta den själv.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = true
    v.setAttribute('muted', '')
    if (v.paused) v.play().catch(() => {})
  }, [])

  // Innehållet glider uppåt och tonar ut när man scrollar förbi hero
  const vh = (typeof window !== 'undefined' && window.innerHeight) || 800
  const progress = Math.min(y / vh, 1)

  return (
    <section className="hero" id="top">
      <div className="hero__media" style={{ transform: `translate3d(0, ${y * 0.35}px, 0)` }}>
        <video
          ref={videoRef}
          className="hero__video"
          src="/media/hero.mp4"
          poster="/media/hero-poster.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      </div>

      <div
        className="hero__content"
        style={{
          transform: `translate3d(0, ${progress * -80}px, 0)`,
          opacity: 1 - progress * 1.3,
        }}
      >
        <h1 style={{ margin: 0 }}>
          <img
            className="hero__logo"
            src="/media/logo.webp"
            alt={t.logo}
            width={1200}
            height={741}
          />
        </h1>
        <p className="hero__tagline">
          Custom tattoos · {contact.address}, {contact.city}
        </p>
        <div className="hero__actions">
          <a href={link('/kontakt/')} className="btn btn--solid">
            {t.book}
          </a>
          <a href={link('/galleri/')} className="btn btn--ghost">
            {t.works}
          </a>
        </div>
      </div>

      <a href="#om-studion" className="hero__scroll" aria-label={t.scroll}>
        <span className="hero__scroll-text">{t.scrollShort}</span>
        <span className="hero__scroll-line" />
      </a>
    </section>
  )
}
