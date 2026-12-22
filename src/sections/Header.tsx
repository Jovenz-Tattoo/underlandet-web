import { useEffect, useState } from 'react'
import { nav } from '../data'
import { useScrollY } from '../hooks'
import { localize, useLang, useT } from '../i18n'
import SoundButton from './SoundButton'
import DropInBanner from './DropInBanner'
import LangSwitch from './LangSwitch'

type Props = {
  /** Undersidor: '/en/' (eller '/sv/') så att menyn leder tillbaka till startsidans sektioner */
  home?: string
  /** Undersidor: vilken menypunkt som ska vara markerad */
  current?: string
  /** Under ett sidbyte: menyn ser ut som på sidan man lämnar tills bytet är klart */
  frozen?: { y: number; progress: number } | null
}

const T = {
  en: { brand: 'Underlandet – back to top', menu: 'Main menu', book: 'Book now', open: 'Open menu', close: 'Close menu' },
  sv: { brand: 'Underlandet – till toppen', menu: 'Huvudmeny', book: 'Boka tid', open: 'Öppna meny', close: 'Stäng meny' },
}

export default function Header({ home = '', current = '', frozen = null }: Props) {
  const lang = useLang()
  const t = useT(T)
  // Start på en undersida leder bara till startsidan (utan #top)
  const linkTo = (n: (typeof nav)[number]) =>
    n.href ? localize(n.href, lang) : home && n.id === 'top' ? home : `${home}#${n.id}`

  const liveY = useScrollY()
  const y = frozen ? frozen.y : liveY
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(current)

  // Markera den sektion man är i
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id
          // Släck markeringen när man lämnar sektionen (t.ex. in i Instagram-delen)
          if (e.isIntersecting) setActive(id)
          else setActive((a) => (a === id ? '' : a))
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    // Bara sektioner på den här sidan. Studion (egen undersida) markeras bara
    // när man är på studiosidan, inte när man scrollar förbi studion-delen.
    nav.forEach(({ id, href }) => {
      if (href) return
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const html = document.documentElement
    html.style.overflow = open ? 'hidden' : ''
    if (!open) return
    // Stäng med Esc, och om skärmen blir så bred att menyknappen försvinner (t.ex. surfplattan vrids)
    const wide = window.matchMedia('(min-width: 1200px) and (hover: hover), (min-width: 1200px) and (pointer: fine)')
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onWide = () => wide.matches && close()
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      html.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  // Menyn följer alltid med; den blir mörk efter 40 px och lite lägre efter 160 px
  const cls = ['header', y > 40 && 'is-solid', y > 160 && 'is-compact'].filter(Boolean).join(' ')
  // Hur långt ner på sidan man är (0–1), visas som en tunn linje under menyn
  const max = typeof document === 'undefined' ? 0 : document.documentElement.scrollHeight - window.innerHeight
  const progress = frozen ? frozen.progress : max > 0 ? Math.min(1, y / max) : 0

  return (
    <>
      <header className={cls}>
        <DropInBanner />
        <div className="container header__inner">
          <a href={home || '#top'} className="header__brand" onClick={() => setOpen(false)} aria-label={t.brand}>
            <img src="/media/wordmark.webp" alt="Underlandet" width={363} height={96} />
          </a>
          <nav className="header__nav" aria-label={t.menu}>
            {nav.map((n) => (
              <a
                key={n.id}
                href={linkTo(n)}
                className={`header__link${active === n.id ? ' is-active' : ''}`}
              >
                {n.label[lang]}
              </a>
            ))}
            <SoundButton />
            <LangSwitch />
            <a href={localize('/kontakt/', lang)} className="btn header__cta">
              {t.book}
            </a>
          </nav>
          <div className="header__mobile">
            <SoundButton className="sound-btn--compact" />
            <button
              className={`burger${open ? ' is-open' : ''}`}
              aria-label={open ? t.close : t.open}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <span
          className="header__progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
      </header>

      <div className={`mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        {nav.map((n) => (
          <a key={n.id} href={linkTo(n)} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            {n.label[lang]}
          </a>
        ))}
        <a
          href={localize('/kontakt/', lang)}
          className="btn btn--solid"
          onClick={() => setOpen(false)}
          tabIndex={open ? 0 : -1}
        >
          {t.book} <span className="arrow">→</span>
        </a>
        <LangSwitch className="lang-switch--menu" tabIndex={open ? 0 : -1} />
      </div>
    </>
  )
}
