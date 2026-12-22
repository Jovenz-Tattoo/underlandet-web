import type { CSSProperties } from 'react'
import { contact } from '../data'
import { useT } from '../i18n'

const T = {
  en: { address: 'Address', contact: 'Contact', follow: 'Follow', top: 'Back to top' },
  sv: { address: 'Adress', contact: 'Kontakt', follow: 'Följ', top: 'Till toppen' },
}

export default function Footer() {
  const t = useT(T)
  return (
    <footer className="footer container">
      <div className="footer__top">
        <div className="footer__brand reveal">
          <img className="footer__logo" src="/media/logo-sm.webp" alt="Underlandet & Mayor" loading="lazy" width={320} height={198} />
        </div>
        <div className="reveal" style={{ '--d': '0.1s' } as CSSProperties}>
          <h4>{t.address}</h4>
          <p>
            <a href={contact.mapHref} target="_blank" rel="noreferrer">
              {contact.address}
              <br />
              {contact.city}
            </a>
          </p>
        </div>
        <div className="reveal" style={{ '--d': '0.2s' } as CSSProperties}>
          <h4>{t.contact}</h4>
          <p>
            <a href={contact.phoneHref}>{contact.phone}</a>
            <br />
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
        </div>
        <div className="reveal" style={{ '--d': '0.3s' } as CSSProperties}>
          <h4>{t.follow}</h4>
          <p>
            <a href={contact.instagramHref} target="_blank" rel="noreferrer">
              Instagram
              <br />
              {contact.instagram}
            </a>
          </p>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="footer__credits">
          <span>© 2026 Underlandet Tattoo</span>
        </div>
        <button className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          {t.top} ↑
        </button>
      </div>
    </footer>
  )
}
