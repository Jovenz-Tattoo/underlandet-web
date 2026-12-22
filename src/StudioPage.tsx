import { useCallback, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useParallax } from './hooks'
import { contact } from './data'
import { useLang, useT } from './i18n'
import type { Lang } from './i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** Studiobilder i tre storlekar (public/media/studio/<namn>-sm|md|lg.webp). */
const set = (name: string) =>
  `/media/studio/${name}-sm.webp 640w, /media/studio/${name}-md.webp 1100w, /media/studio/${name}-lg.webp 2000w`

// Rutorna i galleriet: arbetsrummet är stort (två kolumner), övriga är stående
const SIZES_WIDE = '(max-width: 900px) 100vw, 66vw'
const SIZES_TALL = '(max-width: 520px) 100vw, (max-width: 900px) 50vw, 45vw'

type Text = Record<Lang, string>

/** title: kort text som visas på bilden; alt: beskrivning för skärmläsare och Google */
const photo = (name: string, title: Text, alt: Text, w: number, h: number, wide = false) => ({
  src: `/media/studio/${name}-md.webp`,
  srcSet: set(name),
  sizes: wide ? SIZES_WIDE : SIZES_TALL,
  large: `/media/studio/${name}-lg.webp`,
  title,
  alt,
  w,
  h,
})

const photos = [
  photo(
    '03-arbetsrummet',
    { sv: 'Arbetsrummet', en: 'The workroom' },
    { sv: 'Arbetsrummet med väggar täckta av skisser', en: 'The workroom, its walls covered in sketches' },
    1284,
    949,
    true,
  ),
  photo(
    '07-sittning-fanan',
    { sv: 'Under Mayor-fanan', en: 'Under the Mayor flag' },
    { sv: 'Jovenz tatuerar en kund under Mayor-fanan', en: 'Jovenz tattooing a client under the Mayor flag' },
    1284,
    1724,
  ),
  photo(
    '04-rott-ljus',
    { sv: 'Rött ljus', en: 'Red light' },
    { sv: 'Britsen och Mayor-fanan i rött ljus', en: 'The tattoo bench and the Mayor flag in red light' },
    1500,
    2000,
  ),
  photo(
    '01-sittning-massan',
    { sv: 'Sittning', en: 'In session' },
    { sv: 'Jovenz tatuerar en kunds överarm', en: 'Jovenz tattooing a client’s upper arm' },
    1087,
    1417,
  ),
  photo(
    '02-utmarkelse',
    { sv: 'Tatueringsmässan', en: 'Tattoo convention' },
    { sv: 'Utmärkelse från Sundsvalls tatueringsmässa', en: 'Award from the Sundsvall tattoo convention' },
    1148,
    1561,
  ),
]

/** Studiohjältens bild – hämtas i förväg innan man byter till sidan (se Site.tsx). */
export const STUDIO_HERO = '/media/studio/03-arbetsrummet-md.webp'

const T = {
  en: {
    hero: 'The studio',
    heroAlt: 'The workroom at Underlandet with the Mayor flag and sketches on the walls',
    title: 'Studio',
    welcome: 'Come on in',
    intro: ['A room of my own', 'in the heart of Sundsvall.'],
    introText: (address: string) =>
      `Underlandet is my private studio on ${address}. This is where I draw, tattoo and welcome you in peace and quiet – with time set aside just for your tattoo.`,
    waitingAlt: 'The waiting room with a sofa, framed sketches and the Mayor sign in neon',
    waiting: 'The waiting room',
    arrive: 'When you arrive',
    arriveText:
      'This is where we go through your idea, look at the sketch and adjust it until it feels right – before the needle is even out.',
    address: 'Address',
    booking: 'Booking',
    bookingHow: 'Text or the form',
    artist: 'Artist',
    neonAlt: 'The workbench with inks and tools under a purple TATTOO neon sign',
    workroom: 'The workroom',
    happens: 'Where it happens',
    quote: '“The walls are my sketchbook.”',
    workText:
      'The workroom is full of sketches, old and new, pinned straight onto the walls. The bench and work surfaces are wrapped in plastic before every client, and you sit comfortably under good light while I work.',
    gallery: 'Photos from the studio',
    photos: 'Photos',
    from: 'From the studio',
    more: 'More on Instagram',
    open: (title: string) => `View the photo “${title}” larger`,
    zoom: 'Enlarge +',
    prev: 'Previous',
    next: 'Next',
    close: 'Close',
  },
  sv: {
    hero: 'Studion',
    heroAlt: 'Arbetsrummet på Underlandet med Mayor-fanan och skisser på väggarna',
    title: 'Studion',
    welcome: 'Välkommen in',
    intro: ['Ett eget rum', 'mitt i Sundsvall.'],
    introText: (address: string) =>
      `Underlandet är min privata studio på ${address}. Här ritar jag, tatuerar och tar emot dig i lugn och ro – med tid för just din tatuering.`,
    waitingAlt: 'Väntrummet med soffa, inramade skisser och Mayor-skylten i neon',
    waiting: 'Väntrummet',
    arrive: 'När du kommer hit',
    arriveText:
      'Här går vi igenom idén, tittar på skissen och justerar tills den känns rätt – innan nålen ens är framme.',
    address: 'Adress',
    booking: 'Bokning',
    bookingHow: 'Sms eller formulär',
    artist: 'Tatuerare',
    neonAlt: 'Arbetsbänken med färger och verktyg under en lila TATTOO-neonskylt',
    workroom: 'Arbetsrummet',
    happens: 'Där det händer',
    quote: '”Väggarna är min skissbok.”',
    workText:
      'Arbetsrummet är fullt av skisser, gamla och nya, uppsatta direkt på väggen. Britsen och arbetsytorna plastas in inför varje kund, och du sitter bekvämt under bra ljus medan jag jobbar.',
    gallery: 'Bilder från studion',
    photos: 'Bilder',
    from: 'Från studion',
    more: 'Mer på Instagram',
    open: (title: string) => `Visa bilden ${title} i större format`,
    zoom: 'Förstora +',
    prev: 'Föregående',
    next: 'Nästa',
    close: 'Stäng',
  },
}

/** Undersidan Studion. Meny, sidfot och ljud ligger i Site.tsx. */
export default function StudioPage() {
  const t = useT(T)
  const heroRef = useParallax<HTMLImageElement>(0.12)

  return (
    <main>
      <section className="sp-hero" aria-label={t.hero}>
        <img
          ref={heroRef}
          className="sp-hero__img"
          src="/media/studio/03-arbetsrummet-md.webp"
          srcSet={set('03-arbetsrummet')}
          sizes="100vw"
          alt={t.heroAlt}
          fetchPriority="high"
        />
        <div className="container sp-hero__body">
          <span className="eyebrow sp-hero__eyebrow reveal">Underlandet Tattoo</span>
          <h1 className="h-display sp-hero__title reveal-line">
            <span>{t.title}</span>
          </h1>
        </div>
      </section>

      <section className="intro container">
        <span className="eyebrow reveal">{t.welcome}</span>
        <h2 className="h-display intro__title">
          <span className="reveal-line">
            <span>{t.intro[0]}</span>
          </span>
          <span className="reveal-line" style={d(0.12)}>
            <span>{t.intro[1]}</span>
          </span>
        </h2>
        <p className="intro__text reveal" style={d(0.25)}>
          {t.introText(contact.address)}
        </p>
      </section>

      <section className="sp-split">
        <div className="sp-split__media" data-reveal>
          <img
            src="/media/studio/05-vantrummet-md.webp"
            srcSet={set('05-vantrummet')}
            sizes="(max-width: 900px) 100vw, 50vw"
            alt={t.waitingAlt}
            loading="lazy"
            width={1500}
            height={2000}
          />
        </div>
        <div className="sp-split__body">
          <span className="eyebrow reveal">{t.waiting}</span>
          <h2 className="h-display sp-split__title reveal-line">
            <span>{t.arrive}</span>
          </h2>
          <p className="sp-split__text reveal" style={d(0.1)}>
            {t.arriveText}
          </p>
          <dl className="facts reveal" style={d(0.2)}>
            <div>
              <dt>{t.address}</dt>
              <dd>
                <a href={contact.mapHref} target="_blank" rel="noreferrer">
                  {contact.address}, {contact.city}
                </a>
              </dd>
            </div>
            <div>
              <dt>{t.booking}</dt>
              <dd>{t.bookingHow}</dd>
            </div>
            <div>
              <dt>{t.artist}</dt>
              <dd>Jovenz Mayor</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="sp-split sp-split--rev">
        <div className="sp-split__media" data-reveal>
          <img
            src="/media/studio/06-neonskylt-md.webp"
            srcSet={set('06-neonskylt')}
            sizes="(max-width: 900px) 100vw, 50vw"
            alt={t.neonAlt}
            loading="lazy"
            width={1277}
            height={982}
          />
        </div>
        <div className="sp-split__body">
          <span className="eyebrow reveal">{t.workroom}</span>
          <h2 className="h-display sp-split__title reveal-line">
            <span>{t.happens}</span>
          </h2>
          <p className="quote sp-split__quote reveal" style={d(0.1)}>
            {t.quote}
          </p>
          <p className="sp-split__text reveal" style={d(0.2)}>
            {t.workText}
          </p>
        </div>
      </section>

      <Gallery />
    </main>
  )
}

function Gallery() {
  const lang = useLang()
  const t = useT(T)
  const [current, setCurrent] = useState<number | null>(null)
  const total = photos.length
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
    <section className="sp-gallery container" aria-label={t.gallery}>
      <div className="section-head">
        <div>
          <span className="eyebrow reveal">{t.photos}</span>
          <h2 className="h-display section-head__title reveal-line">
            <span>{t.from}</span>
          </h2>
        </div>
        <a className="text-link reveal" href={contact.instagramHref} target="_blank" rel="noreferrer">
          {t.more} <span aria-hidden="true">→</span>
        </a>
      </div>

      <div className="sp-gallery__grid">
        {photos.map((p, i) => (
          <button
            key={p.src}
            className={`sp-photo sp-photo--${'abcde'[i]} reveal`}
            style={d((i % 3) * 0.08)}
            onClick={() => setCurrent(i)}
            aria-label={t.open(p.title[lang])}
          >
            <img
              src={p.src}
              srcSet={p.srcSet}
              sizes={p.sizes}
              alt={p.alt[lang]}
              loading="lazy"
              width={p.w}
              height={p.h}
            />
            <span className="sp-photo__caption">
              <span>{p.title[lang]}</span>
              <span className="sp-photo__zoom" aria-hidden="true">{t.zoom}</span>
            </span>
          </button>
        ))}
      </div>

      {current !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={close}>
          <img
            key={current}
            src={photos[current].large}
            alt={photos[current].alt[lang]}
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
          <span className="lightbox__caption">{photos[current].title[lang]}</span>
          <span className="lightbox__count">
            {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      )}
    </section>
  )
}
