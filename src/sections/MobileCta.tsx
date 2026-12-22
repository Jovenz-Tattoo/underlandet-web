import { useEffect, useState } from 'react'
import { useScrollY } from '../hooks'
import { useLocalize, useT } from '../i18n'

/**
 * "Boka tid"-knapp som ligger fast längst ner på mobilen och leder till
 * bokningssidan /kontakt/. Syns efter hero-delen. Göms när en sektion med en
 * egen boka-knapp (data-cta-stop) eller sidfoten är i bild eller har passerats,
 * så att det inte står två knappar på skärmen och sidfotens länkar inte täcks.
 * Visas inte på bokningssidan (Site.tsx).
 */
export default function MobileCta() {
  const t = useT({ en: 'Book now', sv: 'Boka tid' })
  const link = useLocalize()
  const y = useScrollY()
  const [stopped, setStopped] = useState(false)

  useEffect(() => {
    // Det som kommer först på sidan: avslutningen med boka-knapp, annars sidfoten
    const el = document.querySelector('[data-cta-stop], .footer')
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => setStopped(e.isIntersecting || e.boundingClientRect.top < 0),
      { rootMargin: '0px 0px -20% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const show = typeof window !== 'undefined' && y > window.innerHeight * 0.8 && !stopped

  return (
    <a
      href={link('/kontakt/')}
      className={`mobile-cta btn btn--solid${show ? ' is-visible' : ''}`}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
    >
      {t} <span className="arrow">→</span>
    </a>
  )
}
