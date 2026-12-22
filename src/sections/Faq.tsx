import { useState } from 'react'
import type { CSSProperties } from 'react'
import { contact } from '../data'
import { useT } from '../i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const sv = [
  {
    q: 'Hur bokar jag?',
    a: `Skicka din idé via bokningsformuläret, sms:a mig på ${contact.phone} eller mejla ${contact.email}. Bifoga gärna referensbilder, placering och ungefärlig storlek.`,
  },
  {
    q: 'Vad kostar en tatuering?',
    a: 'Det beror på storlek, placering och hur detaljerad den är. Skicka din idé så ger jag dig ett prisförslag innan något bokas.',
  },
  {
    q: 'Kan jag ta med en egen idé?',
    a: 'Ja, det är det bästa. Jag ritar allt från grunden utifrån din idé och vi justerar skissen tillsammans tills den känns rätt.',
  },
  {
    q: 'Tar du drop-in?',
    a: 'Ibland. Då och då har jag drop-in-dagar för små och mellanstora tatueringar, med färdiga flash-motiv eller din egen idé. Jag lägger ut dem på Instagram.',
  },
  {
    q: 'Finns det en åldersgräns?',
    a: 'Ja, du behöver vara minst 18 år för att boka.',
  },
  {
    q: 'Hur förbereder jag mig?',
    a: 'Sov ordentligt, ät innan du kommer och undvik alkohol dygnet före. Ha kläder som gör det lätt att komma åt platsen som ska tatueras.',
  },
  {
    q: 'Hur sköter jag tatueringen efteråt?',
    a: 'Jag ger dig eftervårdsråd att ta med hem. I korthet: tvätta varsamt med ljummet vatten, smörj tunt med en oparfymerad kräm, låt bli att klia och undvik bad, solarium och stark sol tills den har läkt.',
  },
]

const en = [
  {
    q: 'How do I book?',
    a: `Send me your idea through the booking form, text me on ${contact.phone} or email ${contact.email}. Reference images, placement and a rough size are a big help.`,
  },
  {
    q: 'How much does a tattoo cost?',
    a: "It depends on the size, placement and level of detail. Send me your idea and I’ll give you a quote before anything is booked.",
  },
  {
    q: 'Can I bring my own idea?',
    a: "Yes – that’s the best part. I draw everything from scratch based on your idea, and we adjust the sketch together until it feels right.",
  },
  {
    q: 'Do you do drop-ins?',
    a: 'Sometimes. Every now and then I hold drop-in days for small and medium-sized tattoos, with ready-made flash designs or your own idea. I announce them on Instagram.',
  },
  {
    q: 'Is there an age limit?',
    a: 'Yes, you need to be at least 18 to book.',
  },
  {
    q: 'How should I prepare?',
    a: 'Get a good night’s sleep, eat before you come and skip alcohol the day before. Wear clothes that give easy access to the spot being tattooed.',
  },
  {
    q: 'How do I take care of my tattoo?',
    a: "I’ll give you aftercare advice to take home. In short: wash it gently with lukewarm water, apply a thin layer of unscented lotion, don’t scratch, and avoid baths, sunbeds and strong sun until it has healed.",
  },
]

const T = {
  en: {
    eyebrow: 'Questions & answers',
    title: 'Good to know',
    lead: "Can’t find the answer? Text or email me and I’ll get back to you.",
    items: en,
  },
  sv: {
    eyebrow: 'Frågor & svar',
    title: 'Bra att veta',
    lead: 'Hittar du inte svaret? Sms:a eller mejla mig så hör jag av mig.',
    items: sv,
  },
}

export default function Faq() {
  // Bara en fråga öppen åt gången – öppnar man en ny stängs den förra
  const [open, setOpen] = useState<number | null>(null)
  const t = useT(T)
  const faq = t.items

  return (
    <section className="faq container" id="fragor">
      <div className="faq__head">
        <span className="eyebrow reveal">{t.eyebrow}</span>
        <h2 className="h-display section-head__title reveal-line">
          <span>{t.title}</span>
        </h2>
        <p className="faq__lead reveal" style={d(0.1)}>
          {t.lead}
        </p>
      </div>

      <div className="faq__list">
        {faq.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={i} className="faq__item reveal"
              data-open={isOpen || undefined} style={d(i * 0.05)}>
              <h3 className="faq__q">
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <span className="faq__icon" aria-hidden="true" />
                </button>
              </h3>
              <div
                className="faq__a"
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                inert={!isOpen}
              >
                <div className="faq__a-inner">
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
