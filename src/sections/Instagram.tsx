import { useEffect, useRef, useState } from 'react'
import { contact } from '../data'
import posts from '../instagram.json'
import { useClient } from '../hooks'
import { styleName, useLang, useT } from '../i18n'

// Listan skapas av "npm run instagram" (körs varje natt kl. 00) – nyaste inlägget först.
// Datum visas alltid i svensk tid, oavsett var besökaren befinner sig.
// "text" är bildtexten på svenska, "textEn" på engelska (captions.json).
// Månadsnamnen står här i stället för att hämtas från webbläsaren: olika
// webbläsare förkortar olika ("sep."/"sept."), och då skiljer sig förrenderingen
// från första ritningen så att hela sidan ritas om.
const MONTHS = {
  sv: ['jan.', 'feb.', 'mars', 'apr.', 'maj', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}
const parts = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'numeric', timeZone: 'Europe/Stockholm' })
const dateFmt = (lang: keyof typeof MONTHS) => ({
  format(date: Date | number) {
    const p = Object.fromEntries(parts.formatToParts(date).map((x) => [x.type, x.value]))
    return `${p.day} ${MONTHS[lang][Number(p.month) - 1]}`
  },
})
const fmt = { en: dateFmt('en'), sv: dateFmt('sv') }

const T = {
  en: {
    eyebrow: 'Fresh from the studio',
    title: 'Latest on Instagram',
    prev: 'Previous',
    next: 'Next',
    alt: 'Tattoo from Underlandet',
    isNew: 'New',
    video: 'Video',
    openVideo: 'Watch the video ↗',
    openPost: 'See the post ↗',
    more: ['More work', 'on Instagram'],
  },
  sv: {
    eyebrow: 'Nytt i studion',
    title: 'Senast på Instagram',
    prev: 'Föregående',
    next: 'Nästa',
    alt: 'Tatuering från Underlandet',
    isNew: 'Nytt',
    video: 'Video',
    openVideo: 'Se videon ↗',
    openPost: 'Se inlägget ↗',
    more: ['Fler arbeten', 'på Instagram'],
  },
}

type Post = (typeof posts)[number] & { textEn?: string }
const DAY = 864e5
const NEW_FOR = 3 * DAY // "Nytt" i hörnet i tre dygn efter att inlägget lades upp

export default function Instagram() {
  const lang = useLang()
  const t = useT(T)
  const track = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ progress: 0, atStart: true, atEnd: false, visible: 1 })
  // "Nytt"-märket beror på dagens datum – visas först i webbläsaren
  const client = useClient()
  const [now] = useState(() => Date.now())

  // Håll pilar och förloppslinje i synk med var i raden man är
  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      setPos({
        progress: max > 0 ? el.scrollLeft / max : 1,
        atStart: el.scrollLeft < 4,
        atEnd: el.scrollLeft > max - 4,
        visible: max > 0 ? el.clientWidth / el.scrollWidth : 1,
      })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Bläddra ungefär så många kort som syns
  const scroll = (dir: number) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  if (!posts.length) return null

  return (
    <section className="ig" id="instagram" aria-label={t.title}>
      <div className="container section-head">
        <div>
          <span className="eyebrow reveal">{t.eyebrow}</span>
          <h2 className="h-display section-head__title reveal-line">
            <span>{t.title}</span>
          </h2>
        </div>
        <div className="ig__controls reveal">
          <button
            className="ig__arrow"
            aria-label={t.prev}
            disabled={pos.atStart}
            onClick={() => scroll(-1)}
          >
            ←
          </button>
          <button className="ig__arrow" aria-label={t.next} disabled={pos.atEnd} onClick={() => scroll(1)}>
            →
          </button>
          <a className="text-link" href={contact.instagramHref} target="_blank" rel="noreferrer">
            {contact.instagram} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div
        className="ig__track reveal"
        ref={track}
        // Tona ut kanten bara åt det håll där det finns fler kort
        data-fade-l={!pos.atStart || undefined}
        data-fade-r={!pos.atEnd || undefined}
      >
        {(posts as Post[]).map((p) => {
          // Utan engelsk text visas ingen text alls på engelska (hellre än svenska)
          const text = lang === 'en' ? p.textEn : p.text
          const posted = Date.parse(p.time)
          const isNew = client && now - posted < NEW_FOR
          return (
            <a
              key={p.id}
              className="ig-card"
              href={p.href}
              target="_blank"
              rel="noreferrer"
            >
              <div className="ig-card__media">
                <img src={p.src} alt={text || t.alt} loading="lazy" />
                {isNew && <span className="ig-card__new">{t.isNew}</span>}
                {p.video && (
                  <span className="ig-card__video" aria-label={t.video}>
                    ▶
                  </span>
                )}
                <span className="ig-card__open">{p.video ? t.openVideo : t.openPost}</span>
              </div>
              <div className="ig-card__meta">
                <time dateTime={p.time}>{fmt[lang].format(posted)}</time>
                {p.style && <span>{styleName(p.style, lang)}</span>}
              </div>
              {text && <p className="ig-card__text">{text}</p>}
            </a>
          )
        })}

        <a
          className="ig-card ig-card--more"
          href={contact.instagramHref}
          target="_blank"
          rel="noreferrer"
        >
          <div className="ig-card__media">
            <span className="ig-card__more-text">
              {t.more[0]}
              <br />
              {t.more[1]}
            </span>
            <span className="ig-card__more-handle">{contact.instagram} ↗</span>
          </div>
        </a>
      </div>

      <div className="container">
        <div className="ig__progress" aria-hidden="true">
          <span
            style={{
              width: `${pos.visible * 100}%`,
              transform: `translateX(${(pos.progress * (1 - pos.visible) * 100) / pos.visible}%)`,
            }}
          />
        </div>
      </div>
    </section>
  )
}
