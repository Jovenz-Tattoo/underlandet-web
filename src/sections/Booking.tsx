import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, DragEvent, FormEvent, ReactNode } from 'react'
import { contact } from '../data'
import { sendRequest } from '../sendRequest'
import { useLang, useT } from '../i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const T = {
  en: {
    label: 'Booking',
    title: 'How to book',
    steps: [
      { title: 'Send your idea', text: 'Fill in the form with reference images, placement and size.' },
      { title: 'I draw it', text: 'I create a one-of-a-kind sketch that we fine-tune together.' },
      { title: 'The tattoo', text: 'Done calmly in my private studio. You’ll go home with aftercare advice.' },
    ],
    ways: ['Text · bookings', 'Call', 'Email', 'Instagram · DM', 'Visit the studio'],
    reach: 'You can also reach me here',
    thanks: 'Thank you!',
    sent: 'Your request has been sent to me. I’ll get back to you within a couple of days.',
    again: 'Send another',
    formTitle: 'Send me a request',
    intro: (email: string) => `Goes straight to me at ${email}. I’ll get back to you within a couple of days.`,
    name: 'Name *',
    namePh: 'First and last name',
    phone: 'Phone',
    email: 'Email *',
    emailPh: 'name@email.com',
    placement: 'Placement',
    placementPh: 'e.g. forearm',
    size: 'Approximate size',
    sizePh: 'e.g. 10 cm',
    idea: 'Describe your idea *',
    ideaPh: 'Subject, style, black & grey or colour …',
    refs: 'Reference images',
    drop: '+ Drag images here or click to choose',
    hint: 'Up to 6 images. Tap × to remove one.',
    remove: (name: string) => `Remove ${name}`,
    removeTitle: 'Remove image',
    age: 'I am at least 18 years old *',
    error: 'Your request couldn’t be sent right now. Please try again, or text me on',
    sending: 'Sending …',
    submit: 'Send request',
  },
  sv: {
    label: 'Boka',
    title: 'Så bokar du',
    steps: [
      { title: 'Skicka din idé', text: 'Fyll i formuläret med referensbilder, placering och storlek.' },
      { title: 'Jag ritar', text: 'Jag tar fram en unik skiss som vi justerar tillsammans.' },
      { title: 'Tatueringen', text: 'I lugn och ro i min privata studio. Du får eftervårdsråd med dig hem.' },
    ],
    ways: ['Sms · tidsbokning', 'Ring', 'Mejl', 'Instagram · DM', 'Besök studion'],
    reach: 'Du når mig även här',
    thanks: 'Tack!',
    sent: 'Din förfrågan är skickad till mig. Jag svarar inom ett par dagar.',
    again: 'Fyll i igen',
    formTitle: 'Skicka en förfrågan till mig',
    intro: (email: string) => `Går direkt till mig på ${email}. Jag svarar inom ett par dagar.`,
    name: 'Namn *',
    namePh: 'Förnamn Efternamn',
    phone: 'Telefon',
    email: 'E-post *',
    emailPh: 'namn@mail.se',
    placement: 'Placering',
    placementPh: 't.ex. underarm',
    size: 'Ungefärlig storlek',
    sizePh: 't.ex. 10 cm',
    idea: 'Beskriv din idé *',
    ideaPh: 'Motiv, stil, svart eller färg …',
    refs: 'Referensbilder',
    drop: '+ Dra hit bilder eller klicka för att välja',
    hint: 'Upp till 6 bilder. Tryck på × för att ta bort en bild.',
    remove: (name: string) => `Ta bort ${name}`,
    removeTitle: 'Ta bort bilden',
    age: 'Jag är minst 18 år *',
    error: 'Det gick inte att skicka just nu. Försök igen, eller sms:a mig på',
    sending: 'Skickar …',
    submit: 'Skicka förfrågan',
  },
}

// Enkla linjeikoner (ärver textfärgen)
const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {path}
  </svg>
)

// Rubrikerna (label) står i T.ways, i samma ordning
const ways: { value: string; href: string; icon: ReactNode; tag?: string; external?: boolean }[] = [
  {
    value: contact.phone,
    href: contact.sms,
    icon: icon(<path d="M4 5h16v11H9l-5 4z" />),
  },
  {
    value: contact.phone,
    href: contact.phoneHref,
    icon: icon(
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
    ),
  },
  {
    value: contact.email,
    href: `mailto:${contact.email}`,
    icon: icon(
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 7 9 6 9-6" />
      </>,
    ),
  },
  {
    value: contact.instagram,
    href: 'https://ig.me/m/underlandettattoo',
    external: true,
    icon: icon(
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </>,
    ),
  },
  {
    value: `${contact.address}, ${contact.city}`,
    href: contact.mapHref,
    external: true,
    icon: icon(
      <>
        <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>,
    ),
  },
]

/** Bokningsformuläret. Finns bara på den egna sidan /kontakt/ (ContactPage.tsx). */
export default function Booking() {
  const lang = useLang()
  const t = useT(T)
  const [files, setFiles] = useState<File[]>([])
  const [over, setOver] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(false)

  // Förhandsbilder (frigörs när listan ändras)
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])

  const removeFile = (i: number) => setFiles((prev) => prev.filter((_, j) => j !== i))

  const addFiles = (list: FileList | null) => {
    if (!list) return
    // Bara bilder, och inga jättefiler (de förminskas ändå innan de skickas)
    const imgs = Array.from(list).filter((f) => f.type.startsWith('image/') && f.size <= 40 * 1024 * 1024)
    setFiles((prev) => [...prev, ...imgs].slice(0, 6))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    addFiles(e.dataTransfer.files)
  }

  // Skickas som mejl till studion med bilderna som bilagor (sendRequest.ts)
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    const form = e.currentTarget
    const f = new FormData(form)
    const get = (k: string) => String(f.get(k) ?? '').trim()
    setSending(true)
    setError(false)
    try {
      await sendRequest(
        {
          Namn: get('name'),
          Telefon: get('phone') || '-',
          email: get('email'),
          Placering: get('placement') || '-',
          Storlek: get('size') || '-',
          Idé: get('idea'),
          Språk: lang === 'en' ? 'Engelska' : 'Svenska',
        },
        files,
      )
      form.reset()
      setFiles([])
      setSent(true)
    } catch {
      setError(true)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="booking booking--page" id="kontakt">
      <div className="container">
        <div className="booking__head">
          <span className="eyebrow reveal">{`Underlandet Tattoo — ${t.label}`}</span>
          <h1 className="h-display booking__title reveal-line">
            <span>{t.title}</span>
          </h1>
        </div>

        {/* Dator: steg + kontaktvägar till vänster, formuläret till höger.
            Telefon: steg → formulär → kontaktvägar. */}
        <div className="booking__grid">
          <ol className="steps booking__steps">
            {t.steps.map((s, i) => (
              <li key={i} className="step reveal" style={d(i * 0.1)}>
                <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="direct booking__direct reveal" style={d(0.2)}>
            <h3 className="eyebrow direct__heading">{t.reach}</h3>
            <ul className="direct__list">
              {ways.map((w, i) => (
                <li key={i}>
                  <a href={w.href} {...(w.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <span className="direct__icon" aria-hidden="true">
                      {w.icon}
                    </span>
                    <span className="direct__text">
                      <span className="direct__label">
                        {t.ways[i]}
                        {w.tag && <span className="direct__tag">{w.tag}</span>}
                      </span>
                      <span className="direct__value">{w.value}</span>
                    </span>
                    <span className="direct__arrow" aria-hidden="true">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

        <div className="form booking__form reveal" style={d(0.15)}>
          {sent ? (
            <div className="form__done">
              <h3 className="h-display">{t.thanks}</h3>
              <p>{t.sent}</p>
              <button className="btn btn--ghost" onClick={() => setSent(false)}>
                {t.again}
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <h3 className="h-display">{t.formTitle}</h3>
              <p className="form__intro">{t.intro(contact.email)}</p>

              <div className="form__row">
                <div className="field">
                  <label htmlFor="name">{t.name}</label>
                  <input id="name" name="name" required maxLength={100} placeholder={t.namePh} autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="phone">{t.phone}</label>
                  <input id="phone" name="phone" type="tel" maxLength={30} placeholder="07x-xxx xx xx" autoComplete="tel" />
                </div>
              </div>

              <div className="field">
                <label htmlFor="email">{t.email}</label>
                <input id="email" name="email" type="email" required maxLength={254} placeholder={t.emailPh} autoComplete="email" />
              </div>

              <div className="form__row">
                <div className="field">
                  <label htmlFor="placement">{t.placement}</label>
                  <input id="placement" name="placement" maxLength={100} placeholder={t.placementPh} />
                </div>
                <div className="field">
                  <label htmlFor="size">{t.size}</label>
                  <input id="size" name="size" maxLength={100} placeholder={t.sizePh} />
                </div>
              </div>

              <div className="field field--grow">
                <label htmlFor="idea">{t.idea}</label>
                <textarea
                  id="idea"
                  name="idea"
                  required
                  maxLength={5000}
                  placeholder={t.ideaPh}
                  onInput={(e) => {
                    // Skriver man mer än som får plats växer fältet (krymper aldrig,
                    // så en storlek man själv dragit fram ligger kvar)
                    const t = e.currentTarget
                    if (t.scrollHeight > t.clientHeight) t.style.height = `${t.scrollHeight + 2}px`
                  }}
                />
              </div>

              <div className="field">
                <span className="label">{t.refs}</span>
                <label
                  className={`dropzone${over ? ' is-over' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setOver(true)
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={onDrop}
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      addFiles(e.target.files)
                      e.target.value = '' // samma bild kan väljas igen efter att den tagits bort
                    }}
                  />
                  {t.drop}
                </label>
                <p className="field__hint">{t.hint}</p>
                {files.length > 0 && (
                  <ul className="files">
                    {files.map((f, i) => (
                      <li key={previews[i]} className="file">
                        <img src={previews[i]} alt={f.name} />
                        <button
                          type="button"
                          className="file__remove"
                          onClick={() => removeFile(i)}
                          aria-label={t.remove(f.name)}
                          title={t.removeTitle}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label className="check">
                <input type="checkbox" required /> {t.age}
              </label>

              {error && (
                <p className="form__error" role="alert">
                  {t.error}{' '}
                  <a href={contact.sms} className="nowrap">{contact.phone}</a>.
                </p>
              )}

              <button type="submit" className="btn btn--solid" disabled={sending} aria-busy={sending}>
                {sending ? t.sending : t.submit} {!sending && <span className="arrow">→</span>}
              </button>
            </form>
          )}
        </div>
        </div>
      </div>
    </section>
  )
}
