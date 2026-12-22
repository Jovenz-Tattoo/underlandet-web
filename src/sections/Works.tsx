import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { works } from '../data'
import { styleName, useLang, useT } from '../i18n'

const ALL = '' // filtret "Alla" / "All"
const PAGE = 24 // så många bilder visas åt gången, fler med "Visa fler"
// Två grupper av filter: hur den är gjord (stil) och vad den föreställer (motiv).
// En tatuering har en stil men kan ha flera motiv. Tomma grupper visas inte.
const STYLES = ['Black & grey', 'Realism', 'Fine line', 'Blackwork', 'Färg', 'Japanskt']
const MOTIFS = ['Porträtt', 'Djur', 'Blommor', 'Dödskallar', 'Ornament', 'Symboler', 'Landskap', 'Graffiti & text', 'Popkultur', 'Stora verk']
const matches = (w: (typeof works)[number], f: string) => f === ALL || w.style === f || w.tags.includes(f)
const countOf = (f: string) => works.filter((w) => matches(w, f)).length
const groups = [
  { key: 'style' as const, items: [ALL, ...STYLES, ...new Set(works.map((w) => w.style).filter((s) => !STYLES.includes(s)))] },
  { key: 'motif' as const, items: [...MOTIFS, ...new Set(works.flatMap((w) => w.tags).filter((t) => !MOTIFS.includes(t)))] },
].map((g) => ({ ...g, items: g.items.filter((f) => countOf(f) > 0) }))

const T = {
  en: {
    title: 'Work',
    filter: 'Filter the work',
    style: 'Style',
    motif: 'Motif',
    all: 'All',
    open: (n: number) => `View tattoo ${n} larger`,
    alt: 'Tattoo',
    zoom: 'Enlarge +',
    prev: 'Previous',
    next: 'Next',
    close: 'Close',
    more: 'Show more',
    left: (n: number, total: number) => `Showing ${n} of ${total}`,
  },
  sv: {
    title: 'Arbeten',
    filter: 'Filtrera arbetena',
    style: 'Stil',
    motif: 'Motiv',
    all: 'Alla',
    open: (n: number) => `Visa tatuering ${n} i större format`,
    alt: 'Tatuering',
    zoom: 'Förstora +',
    prev: 'Föregående',
    next: 'Nästa',
    close: 'Stäng',
    more: 'Visa fler',
    left: (n: number, total: number) => `Visar ${n} av ${total}`,
  },
}

/**
 * Arbetena på gallerisidan (/galleri/): filter per stil, bildtext under varje bild och lightbox. Rubriken ligger i GalleryPage.tsx.
 */
export default function Works() {
  const lang = useLang()
  const t = useT(T)
  const [filter, setFilter] = useState(ALL)
  const [current, setCurrent] = useState<number | null>(null)
  const shown = works.filter((w) => matches(w, filter))
  const total = shown.length
  // Hur många som visas just nu – börjar om när filtret byts
  const [count, setCount] = useState(PAGE)
  const visible = shown.slice(0, count)


  // Telefon (ingen hover): första trycket visar bilden i färg en stund,
  // ett tryck till medan den är i färg öppnar den i stort format.
  const [lit, setLit] = useState<number | null>(null)
  const litTimer = useRef(0)
  useEffect(() => () => clearTimeout(litTimer.current), [])

  // Filtren ligger precis under menyn, hur hög den än är just nu (lägre när
  // man scrollat, högre när drop-in-raden visas)
  const barRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.header')
    const bar = barRef.current
    if (!header || !bar) return
    const ro = new ResizeObserver(() => bar.style.setProperty('--sticky-top', `${header.offsetHeight}px`))
    ro.observe(header)
    return () => ro.disconnect()
  }, [])
  const onWorkClick = (i: number) => {
    const touch = window.matchMedia('(hover: none)').matches
    if (touch && lit !== i) {
      setLit(i)
      clearTimeout(litTimer.current)
      litTimer.current = window.setTimeout(() => setLit(null), 2200)
      return
    }
    clearTimeout(litTimer.current)
    setLit(null)
    setCurrent(i)
  }

  // Byt filter: stäng ev. färglagd bild och scrolla upp till filtren om man är långt ner
  const pick = (s: string) => {
    setFilter(s)
    setCount(PAGE)
    setLit(null)
    const bar = document.getElementById('arbeten')
    const top = bar ? bar.getBoundingClientRect().top : 0
    if (top < 0) bar?.scrollIntoView({ behavior: 'smooth' })
  }

  const close = useCallback(() => setCurrent(null), [])
  const step = useCallback(
    (dir: number) => setCurrent((c) => (c === null ? c : (c + dir + total) % total)),
    [total],
  )

  // Tangentbord i lightboxen: ← → Esc
  useEffect(() => {
    if (current === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [current, close, step])

  return (
    <section className="works works--page container" id="arbeten" aria-label={t.title}>
      <div ref={barRef} className="filters--sticky" role="group" aria-label={t.filter}>
        {groups.map((g) => (
          <div key={g.key} className="filters filters__row" role="group" aria-label={t[g.key]}>
            <span className="filters__label" aria-hidden="true">{t[g.key]}</span>
            {g.items.map((s) => (
              <button
                key={s}
                className={`chip${filter === s ? ' is-active' : ''}`}
                aria-pressed={filter === s}
                onClick={() => pick(s)}
              >
                {s === ALL ? t.all : styleName(s, lang)}
                <span className="chip__count">{countOf(s)}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* key: rutorna tonar in på nytt när filtret byts */}
      <div className="works__grid" key={filter}>
        {visible.map((w, i) => (
          <figure key={w.src} className="gp-item">
            <button
              className="work reveal tilt"
              data-lit={lit === i || undefined}
              style={{ '--d': `${(i % 3) * 0.08}s` } as CSSProperties}
              onClick={() => onWorkClick(i)}
              aria-label={t.open(i + 1)}
            >
              <img
                src={w.src}
                srcSet={w.srcSet}
                sizes="(max-width: 760px) 50vw, (max-width: 1240px) 33vw, 400px"
                alt={w.about[lang]}
                loading="lazy"
              />
              <span className="work__meta">
                <span>{styleName(w.style, lang)}</span>
                <span className="work__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="work__zoom" aria-hidden="true">{t.zoom}</span>
              </span>
            </button>
            <figcaption className="gp-item__caption">
              <span className="gp-item__num">{String(i + 1).padStart(2, '0')}</span>
              <span>{w.about[lang]}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {count < total && (
        <div className="works__more">
          <span className="works__left">{t.left(visible.length, total)}</span>
          <button className="btn btn--ghost" onClick={() => setCount((c) => c + PAGE)}>
            {t.more} <span className="arrow">↓</span>
          </button>
        </div>
      )}

      {current !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={close}>
          <img
            key={current}
            src={shown[current].large}
            alt={shown[current].about[lang]}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="lightbox__btn lightbox__prev"
            aria-label={t.prev}
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
          >
            ←
          </button>
          <button
            className="lightbox__btn lightbox__next"
            aria-label={t.next}
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
          >
            →
          </button>
          <button className="lightbox__btn lightbox__close" aria-label={t.close} onClick={close}>
            ✕
          </button>
          <span className="lightbox__caption">
            {styleName(shown[current].style, lang)} · {shown[current].about[lang]}
          </span>
          <span className="lightbox__count">
            {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      )}
    </section>
  )
}
