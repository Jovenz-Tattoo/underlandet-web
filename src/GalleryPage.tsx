import type { CSSProperties } from 'react'
import { useParallax } from './hooks'
import { contact } from './data'
import { useT } from './i18n'
import Works from './sections/Works'
import IdeaCta from './sections/IdeaCta'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** Studiobilder i tre storlekar (public/media/studio/<namn>-sm|md|lg.webp). */
const set = (name: string) =>
  `/media/studio/${name}-sm.webp 640w, /media/studio/${name}-md.webp 1100w, /media/studio/${name}-lg.webp 2000w`

/** Hjältebilden: arbetsbänken under TATTOO-neonen. Hämtas i förväg innan man byter till sidan (Site.tsx). */
export const GALLERY_HERO = '/media/studio/06-neonskylt-md.webp'


const T = {
  en: {
    hero: 'Gallery',
    heroAlt: 'The workbench with inks and tools under a purple TATTOO neon sign',
    title: 'Gallery',
    welcome: 'My work',
    intro: ['Drawn for you,', 'tattooed for life.'],
    introText:
      'Tattoos I’ve done over the years – realism, black & grey, fine line, blackwork, Japanese and colour. Every design is drawn from scratch for the person wearing it.',
    label: 'Work',
    heading: 'Tattoos',
    insta: 'More on Instagram',
  },
  sv: {
    hero: 'Galleri',
    heroAlt: 'Arbetsbänken med färger och verktyg under en lila TATTOO-neonskylt',
    title: 'Galleri',
    welcome: 'Mina arbeten',
    intro: ['Ritat för dig,', 'tatuerat för livet.'],
    introText:
      'Tatueringar jag har gjort genom åren – realism, black & grey, fine line, blackwork, japanskt och färg. Varje motiv ritas från grunden för den som ska bära det.',
    label: 'Arbeten',
    heading: 'Tatueringar',
    insta: 'Mer på Instagram',
  },
}

/** Undersidan Galleri: hans arbeten. Meny, sidfot och ljud ligger i Site.tsx. */
export default function GalleryPage() {
  const t = useT(T)
  const heroRef = useParallax<HTMLImageElement>(0.12)

  return (
    <main>
      <section className="sp-hero" aria-label={t.hero}>
        <img
          ref={heroRef}
          className="sp-hero__img"
          src={GALLERY_HERO}
          srcSet={set('06-neonskylt')}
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
          {t.introText}
        </p>
      </section>

      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow reveal">{t.label}</span>
            <h2 className="h-display section-head__title reveal-line">
              <span>{t.heading}</span>
            </h2>
          </div>
          <a className="text-link reveal" href={contact.instagramHref} target="_blank" rel="noreferrer">
            {t.insta} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <Works />

      <IdeaCta />
    </main>
  )
}
