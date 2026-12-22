import type { CSSProperties } from 'react'
import { useT } from '../i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const T = {
  en: {
    title: ['Every tattoo starts', 'with a sketch.'],
    text: 'My private studio in central Sundsvall. I draw everything from scratch — black and grey, colour, realism, fine line and graffiti.',
  },
  sv: {
    title: ['Varje tatuering börjar', 'med en skiss.'],
    text: 'Min privata studio i centrala Sundsvall. Jag ritar allt från grunden — svart och färg, realism, fine line och graffiti.',
  },
}

export default function Intro() {
  const t = useT(T)
  return (
    <section className="intro container" id="om-studion">
      <span className="eyebrow reveal">Underlandet Tattoo</span>
      <h2 className="h-display intro__title">
        <span className="reveal-line">
          <span>{t.title[0]}</span>
        </span>
        <span className="reveal-line" style={d(0.12)}>
          <span>{t.title[1]}</span>
        </span>
      </h2>
      <p className="intro__text reveal" style={d(0.25)}>
        {t.text}
      </p>
    </section>
  )
}
