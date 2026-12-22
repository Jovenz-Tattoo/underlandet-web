import type { CSSProperties } from 'react'
import { useParallax } from '../hooks'
import { useLocalize, useT } from '../i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const T = {
  en: {
    photo: 'Jovenz Mayor, tattoo artist at Underlandet',
    eyebrow: 'About me',
    quote: '“I love doing custom work and trying out new styles.”',
    text: "I have roots in the Philippines and my studio in Sundsvall. I create my own designs in both black and colour — graffiti style, realism and fine line. You bring the idea, I’ll draw the rest.",
    styles: 'Styles',
    styleList: 'Custom · Black & grey · Realism · Colour',
    from: 'From',
    signature: 'Jovenz Mayor’s signature',
    more: 'More about me, prices and deposits',
  },
  sv: {
    photo: 'Jovenz Mayor, tatuerare på Underlandet',
    eyebrow: 'Om mig',
    quote: '”Jag älskar att göra custom-arbeten och att testa nya stilar.”',
    text: 'Jag har rötter i Filippinerna och min studio i Sundsvall. Jag gör egna designer i både svart och färg — graffiti-stil, realism och fine line. Du tar med idén, jag ritar resten.',
    styles: 'Stilar',
    styleList: 'Custom · Black & grey · Realism · Färg',
    from: 'Från',
    signature: 'Jovenz Mayor signatur',
    more: 'Mer om mig, priser och handpenning',
  },
}

export default function Artist() {
  const t = useT(T)
  const link = useLocalize()
  const imgRef = useParallax<HTMLImageElement>(0.08)

  return (
    <section className="artist" id="om">
      <div className="artist__media" data-reveal>
        <img ref={imgRef} src="/media/jovenz.webp" alt={t.photo} loading="lazy" />
      </div>

      <div className="artist__body">
        <span className="eyebrow reveal">{t.eyebrow}</span>
        <h2 className="h-display artist__name reveal-line">
          <span>Jovenz Mayor</span>
        </h2>
        <p className="quote artist__quote reveal" style={d(0.1)}>
          {t.quote}
        </p>
        <p className="artist__text reveal" style={d(0.2)}>
          {t.text}
        </p>
        <dl className="facts reveal" style={d(0.3)}>
          <div>
            <dt>{t.styles}</dt>
            <dd>{t.styleList}</dd>
          </div>
          <div>
            <dt>{t.from}</dt>
            <dd>PH → SWE</dd>
          </div>
        </dl>
        <a className="text-link artist__more reveal" href={link('/om/')} style={d(0.35)}>
          {t.more} <span aria-hidden="true">→</span>
        </a>
        {/* Wrappern observeras – en helt bortklippt bild räknas inte som "synlig" */}
        <div data-reveal>
          <img
            className="artist__signature"
            src="/media/signature.webp"
            alt={t.signature}
            width={170}
            height={134}
          />
        </div>
      </div>
    </section>
  )
}
