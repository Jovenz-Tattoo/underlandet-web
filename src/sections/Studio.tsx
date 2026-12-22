import { contact, works } from '../data'
import { useLocalize, useT } from '../i18n'

// Två rader bilder som glider åt varsitt håll – en "vägg" av arbeten.
// Bara de utvalda (featured i media-src/works.json), så att startsidan inte
// laddar hela galleriet. Listan dubbleras så att loopen blir sömlös.
const featured = works.filter((w) => w.featured)
const half = Math.ceil(featured.length / 2)
const rowA = featured.slice(0, half)
const rowB = featured.slice(half)

const T = {
  en: { label: 'The studio', eyebrow: 'The studio', visit: 'Step inside the studio', map: 'View map' },
  sv: { label: 'Studion', eyebrow: 'Studion', visit: 'Titta in i studion', map: 'Visa karta' },
}

export default function Studio() {
  const t = useT(T)
  const link = useLocalize()
  return (
    <section className="studio" id="studion" aria-label={t.label}>
      <div className="marquee" aria-hidden="true">
        {[rowA, rowB].map((row, r) => (
          <div key={r} className={`marquee__row${r ? ' marquee__row--rev' : ''}`}>
            {[...row, ...row].map((w, i) => (
              <img key={i} src={w.src} alt="" loading="lazy" />
            ))}
          </div>
        ))}
      </div>

      <div className="studio__card reveal">
        <span className="eyebrow">{t.eyebrow}</span>
        <h3 className="h-display">
          {contact.address}, {contact.city}
        </h3>
        <div className="studio__links">
          <a className="text-link" href={link('/studion/')}>
            {t.visit} <span aria-hidden="true">→</span>
          </a>
          <a className="text-link" href={contact.mapHref} target="_blank" rel="noreferrer">
            {t.map} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
