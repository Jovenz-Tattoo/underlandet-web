import type { CSSProperties } from 'react'
import { useLocalize, useT } from '../i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const T = {
  en: {
    label: 'Your turn',
    title: ['Have an idea?', 'I’ll draw it.'],
    text: 'Send me your idea with a few reference images and I’ll get back to you with a sketch and a price.',
    book: 'Book now',
  },
  sv: {
    label: 'Din tur',
    title: ['Har du en idé?', 'Jag ritar den.'],
    text: 'Skicka din idé med några referensbilder så återkommer jag med en skiss och ett pris.',
    book: 'Boka tid',
  },
}

/**
 * "Har du en idé? Jag ritar den." med en Boka tid-knapp – avslutar startsidan
 * och Galleri.
 * data-cta-stop: den fasta boka-knappen på mobil göms här (MobileCta.tsx).
 */
export default function IdeaCta() {
  const t = useT(T)
  const link = useLocalize()

  return (
    <section className="intro gp-cta container" data-cta-stop>
      <span className="eyebrow reveal">{t.label}</span>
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
      <a href={link('/kontakt/')} className="btn btn--solid gp-cta__btn reveal" style={d(0.35)}>
        {t.book} <span className="arrow">→</span>
      </a>
    </section>
  )
}
