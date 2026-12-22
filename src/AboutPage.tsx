import type { CSSProperties } from 'react'
import { useParallax } from './hooks'
import { contact } from './data'
import { useT } from './i18n'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** Studiobilder i tre storlekar (public/media/studio/<namn>-sm|md|lg.webp). */
const set = (name: string) =>
  `/media/studio/${name}-sm.webp 640w, /media/studio/${name}-md.webp 1100w, /media/studio/${name}-lg.webp 2000w`

/** Hjältebilden – hämtas i förväg innan man byter till sidan (se Site.tsx). */
export const ABOUT_HERO = '/media/studio/07-sittning-fanan-md.webp'

/*
 * Innehållet kommer från gamla sajtens sidor "About" och "Tattoo"
 * (underlandettattoo.se/about/ och /tattoo-2/), omskrivet på båda språken.
 */
const T = {
  en: {
    hero: 'About Jovenz Mayor',
    heroAlt: 'Jovenz tattooing a client under the Mayor flag',
    title: 'About',
    welcome: 'Jovenz Mayor',
    intro: ['From the Philippines', 'to Sundsvall.'],
    introText:
      'I’m a trained artist who has been tattooing since 2012 – and at Underlandet in Sundsvall since 2014. Here’s my story, what goes into the price of a tattoo, and how booking with a deposit works.',

    pathLabel: '01 — My path',
    pathTitle: 'From canvas to skin',
    pathLead: 'Painting came first. The needle came later – but the drawing has always been at the heart of it.',
    path: [
      {
        when: 'PH',
        title: 'Art school in Manila',
        text: 'A Bachelor of Fine Arts in painting at the University of Santo Tomas, followed by a Master of Fine Arts in visual communication.',
      },
      {
        when: '2012',
        title: 'The first tattoos',
        text: 'I started tattooing with the help of my friend Egg Fiasco.',
      },
      {
        when: '2013',
        title: 'Moving to Sweden',
        text: 'I moved to Sweden and worked as a tattoo artist at Barkarby Tattoo Studio in Stockholm.',
      },
      {
        when: '2014',
        title: 'Underlandet, Sundsvall',
        text: `I moved to Sundsvall and started at Underlandet Tattoo. Today it’s my private studio on ${contact.address}.`,
      },
    ],

    craftAlt: 'Jovenz tattooing a client’s upper arm',
    craftLabel: '02 — The craft',
    craftTitle: 'Art in living skin',
    quote: '“A tattoo lives in the skin – it’s always more than meets the eye.”',
    craftText:
      'I love custom work: designs drawn from scratch, in black and grey or in colour – from graffiti style to realism – and I’m always keen to try new styles. Away from the studio I’m a proud dad to Seth and Liam, married to Monica, and my free time belongs to the family.',
    styles: 'Styles',
    styleList: 'Custom · Black & grey · Colour · Graffiti · Realism',
    education: 'Education',
    educationText: 'BFA & MFA, University of Santo Tomas',
    family: 'Family',
    familyText: 'Monica, Seth and Liam',

    priceLabel: '03 — The price',
    priceTitle: 'What you pay for',
    priceLead:
      'A tattoo is craftsmanship, like any other trade. This is what goes into the price – and why it’s worth it.',
    costs: [
      {
        title: 'Experience',
        text: 'You pay for the skill – the years of practice that make a tattoo hold up for life. An experienced artist usually costs more than someone just starting out.',
      },
      {
        title: 'Your design',
        text: 'Much of the work happens before the needle comes out. I spend time drawing your design and finding the right placement – even when I tattoo freehand.',
      },
      {
        title: 'Materials and hygiene',
        text: 'Needles are single-use, the equipment is disinfected before and after, and you go home with a dressing. The same materials are needed whether it takes ten minutes or an hour – which is why there’s a minimum price.',
      },
      {
        title: 'A legal studio',
        text: 'Rent, insurance and taxes are part of the price. Tattooing is a high-risk trade, and running it legally and safely costs money.',
      },
    ],
    noteTitle: 'Cheap can turn out expensive',
    note: 'Fixing or covering a bad tattoo costs more than getting it right the first time. If a price looks suspiciously low, ask yourself why. A tattoo stays with you for life, so think of it as an investment – and rather than haggling, give yourself a little more time to save up. Beautiful tattoos are worth the wait.',

    depositLabel: '04 — Deposit',
    depositTitle: 'Deposit and cancellations',
    depositLead: 'Any questions? Feel free to ask me before your appointment.',
    sms: 'Send a text',
    deposit: [
      {
        title: 'What is a deposit?',
        text: 'The amount you pay to book your appointment. It comes off the price when you pay for your last session – so it’s not an extra cost.',
      },
      {
        title: 'Why a deposit?',
        text: 'It covers the time I put in before you arrive: messages, consultation, sketches and revisions.',
      },
      {
        title: 'No refunds',
        text: 'Deposits and finished tattoos are not refunded. If you don’t show up or cancel, the deposit is lost.',
      },
      {
        title: 'Ill or something came up?',
        text: 'Get in touch and we’ll find a new time.',
      },
    ],
  },
  sv: {
    hero: 'Om Jovenz Mayor',
    heroAlt: 'Jovenz tatuerar en kund under Mayor-fanan',
    title: 'Om mig',
    welcome: 'Jovenz Mayor',
    intro: ['Från Filippinerna', 'till Sundsvall.'],
    introText:
      'Jag är utbildad konstnär och har tatuerat sedan 2012 – på Underlandet i Sundsvall sedan 2014. Här är min historia, vad priset på en tatuering består av och hur bokning med handpenning går till.',

    pathLabel: '01 — Min väg',
    pathTitle: 'Från duk till hud',
    pathLead: 'Måleriet kom först. Nålen kom senare – men teckningen har alltid varit grunden.',
    path: [
      {
        when: 'PH',
        title: 'Konststudier i Manila',
        text: 'Kandidatexamen i fine arts med inriktning måleri vid University of Santo Tomas, och därefter en master i fine arts med inriktning visuell kommunikation.',
      },
      {
        when: '2012',
        title: 'De första tatueringarna',
        text: 'Jag började tatuera med hjälp av min vän Egg Fiasco.',
      },
      {
        when: '2013',
        title: 'Flytten till Sverige',
        text: 'Jag flyttade till Sverige och tatuerade på Barkarby Tattoo Studio i Stockholm.',
      },
      {
        when: '2014',
        title: 'Underlandet, Sundsvall',
        text: `Jag flyttade till Sundsvall och började på Underlandet Tattoo. I dag är det min privata studio på ${contact.address}.`,
      },
    ],

    craftAlt: 'Jovenz tatuerar en kunds överarm',
    craftLabel: '02 — Hantverket',
    craftTitle: 'Konst i levande hud',
    quote: '”En tatuering lever i huden – den är alltid mer än det man ser.”',
    craftText:
      'Jag älskar custom-arbeten: motiv som ritas från grunden, i svart och grått eller i färg – från graffiti-stil till realism – och jag testar gärna nya stilar. Utanför studion är jag stolt pappa till Seth och Liam, gift med Monica, och min lediga tid går till familjen.',
    styles: 'Stilar',
    styleList: 'Custom · Black & grey · Färg · Graffiti · Realism',
    education: 'Utbildning',
    educationText: 'Kandidat och master i fine arts, University of Santo Tomas',
    family: 'Familj',
    familyText: 'Monica, Seth och Liam',

    priceLabel: '03 — Priset',
    priceTitle: 'Vad du betalar för',
    priceLead:
      'En tatuering är ett hantverk, precis som andra hantverk. Det här är vad priset består av – och varför det är värt det.',
    costs: [
      {
        title: 'Erfarenhet',
        text: 'Du betalar för kunnandet – åren av övning som gör att tatueringen håller hela livet. En erfaren tatuerare kostar ofta mer än någon som är ny i yrket.',
      },
      {
        title: 'Din design',
        text: 'Mycket av jobbet sker innan nålen är framme. Jag lägger tid på att rita ditt motiv och hitta rätt placering – även när jag tatuerar på frihand.',
      },
      {
        title: 'Material och hygien',
        text: 'Nålarna är engångs, utrustningen desinficeras före och efter, och du går hem med förband. Samma material går åt oavsett om det tar tio minuter eller en timme – därför finns ett minimipris.',
      },
      {
        title: 'En laglig studio',
        text: 'Hyra, försäkring och skatt ingår i priset. Tatuering är en riskbransch, och att driva den lagligt och tryggt kostar.',
      },
    ],
    noteTitle: 'Billigt kan bli dyrt',
    note: 'Att laga eller täcka en misslyckad tatuering kostar mer än att göra rätt från början. Verkar priset misstänkt lågt – fråga dig varför. En tatuering följer med dig hela livet, så se den som en investering – och spara hellre lite längre än att pruta. Fina tatueringar är värda att vänta på.',

    depositLabel: '04 — Handpenning',
    depositTitle: 'Handpenning och avbokning',
    depositLead: 'Undrar du något? Fråga gärna innan din bokade tid.',
    sms: 'Skicka sms',
    deposit: [
      {
        title: 'Vad är handpenning?',
        text: 'Summan du betalar för att boka din tid. Den dras av från priset när du betalar sista sittningen – den är alltså ingen extra kostnad.',
      },
      {
        title: 'Varför handpenning?',
        text: 'Den täcker tiden jag lägger innan du kommer: meddelanden, konsultation, skisser och ändringar.',
      },
      {
        title: 'Ingen återbetalning',
        text: 'Handpenning och färdiga tatueringar betalas inte tillbaka. Uteblir du eller avbokar förlorar du handpenningen.',
      },
      {
        title: 'Sjuk eller har något hänt?',
        text: 'Hör av dig så bokar vi en ny tid.',
      },
    ],
  },
}

/** Undersidan Om mig. Meny, sidfot och ljud ligger i Site.tsx. */
export default function AboutPage() {
  const t = useT(T)
  const heroRef = useParallax<HTMLImageElement>(0.12)

  return (
    <main>
      <section className="sp-hero" aria-label={t.hero}>
        <img
          ref={heroRef}
          className="sp-hero__img sp-hero__img--top"
          src={ABOUT_HERO}
          srcSet={set('07-sittning-fanan')}
          sizes="100vw"
          alt={t.heroAlt}
          fetchPriority="high"
        />
        <div className="container sp-hero__body">
          <span className="eyebrow sp-hero__eyebrow reveal">Underlandet Tattoo</span>
          <h1 className="h-display sp-hero__title reveal-line">
            <span>{t.title}</span>
          </h1>
        </div>
      </section>

      <section className="intro container">
        <span className="eyebrow reveal">{t.welcome}</span>
        <h2 className="h-display intro__title">
          <span className="reveal-line">
            <span>{t.intro[0]}</span>
          </span>
          <span className="reveal-line" style={d(0.12)}>
            <span>{t.intro[1]}</span>
          </span>
        </h2>
        <p className="intro__text reveal" style={d(0.25)}>
          {t.introText}
        </p>
      </section>

      <section className="ap-cols container" aria-label={t.pathTitle}>
        <div className="ap-cols__head">
          <span className="eyebrow reveal">{t.pathLabel}</span>
          <h2 className="h-display section-head__title reveal-line">
            <span>{t.pathTitle}</span>
          </h2>
          <p className="ap-cols__lead reveal" style={d(0.1)}>
            {t.pathLead}
          </p>
        </div>
        <ol className="steps ap-steps">
          {t.path.map((s, i) => (
            <li key={s.when} className="step reveal" style={d(i * 0.06)}>
              <span className="step__num">{s.when}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="sp-split">
        <div className="sp-split__media" data-reveal>
          <img
            src="/media/studio/01-sittning-massan-md.webp"
            srcSet={set('01-sittning-massan')}
            sizes="(max-width: 900px) 100vw, 50vw"
            alt={t.craftAlt}
            loading="lazy"
            width={1087}
            height={1417}
          />
        </div>
        <div className="sp-split__body">
          <span className="eyebrow reveal">{t.craftLabel}</span>
          <h2 className="h-display sp-split__title reveal-line">
            <span>{t.craftTitle}</span>
          </h2>
          <p className="quote sp-split__quote reveal" style={d(0.1)}>
            {t.quote}
          </p>
          <p className="sp-split__text reveal" style={d(0.2)}>
            {t.craftText}
          </p>
          <dl className="facts reveal" style={d(0.3)}>
            <div>
              <dt>{t.styles}</dt>
              <dd>{t.styleList}</dd>
            </div>
            <div>
              <dt>{t.education}</dt>
              <dd>{t.educationText}</dd>
            </div>
            <div>
              <dt>{t.family}</dt>
              <dd>{t.familyText}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="ap-price container" aria-label={t.priceTitle}>
        <div className="ap-price__head">
          <span className="eyebrow reveal">{t.priceLabel}</span>
          <h2 className="h-display section-head__title reveal-line">
            <span>{t.priceTitle}</span>
          </h2>
          <p className="ap-cols__lead reveal" style={d(0.1)}>
            {t.priceLead}
          </p>
        </div>
        <ul className="ap-cards">
          {t.costs.map((c, i) => (
            <li key={c.title} className="ap-card reveal" style={d(i * 0.08)}>
              <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
        <div className="ap-note reveal">
          <h3 className="quote">{t.noteTitle}</h3>
          <p>{t.note}</p>
        </div>
      </section>

      <section className="ap-cols container" aria-label={t.depositTitle}>
        <div className="ap-cols__head">
          <span className="eyebrow reveal">{t.depositLabel}</span>
          <h2 className="h-display section-head__title reveal-line">
            <span>{t.depositTitle}</span>
          </h2>
          <p className="ap-cols__lead reveal" style={d(0.1)}>
            {t.depositLead}
          </p>
          <a className="text-link reveal" href={contact.sms} style={d(0.2)}>
            {t.sms} <span aria-hidden="true">→</span>
          </a>
        </div>
        <ol className="steps ap-steps">
          {t.deposit.map((s, i) => (
            <li key={s.title} className="step reveal" style={d(i * 0.06)}>
              <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

    </main>
  )
}
