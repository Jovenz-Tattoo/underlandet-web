import type { Lang } from './i18n'

/**
 * Titel och texter i <head> för varje sida och språk. Används av Site.tsx
 * (document.title) och av förrenderingen (scripts/prerender.mjs), som skriver
 * in dem i den färdiga HTML:en. <head> i index.html och studion/index.html
 * används bara under utveckling – ändra texterna här.
 */

export type { Route } from './routes'
import type { Route } from './routes'

export const SITE = 'https://www.underlandettattoo.se'

export const META: Record<Lang, Record<Route, {
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  ogImageAlt: string
}>> & { ld: Record<Lang, { description: string; jobTitle: string }> } = {
  en: {
    home: {
      title: 'Tattoo Studio in Sundsvall – Underlandet Tattoo | Jovenz Mayor',
      description:
        'Tattoos in Sundsvall by Jovenz Mayor. Custom designs from scratch in my private studio on Storgatan 67A – realism, black & grey, fine line and colour.',
      ogTitle: 'Underlandet Tattoo – Tattoo Studio in Sundsvall',
      ogDescription:
        'Custom tattoos by Jovenz Mayor in a private studio on Storgatan 67A. Every tattoo starts with a sketch.',
      ogImageAlt: 'Underlandet and Mayor Tattoo Artist – logos',
    },
    studio: {
      title: 'The Studio – Underlandet Tattoo, Storgatan 67A, Sundsvall',
      description:
        'Step inside Underlandet – Jovenz Mayor’s private tattoo studio on Storgatan 67A in Sundsvall. The waiting room, the workroom and photos from the studio.',
      ogTitle: 'The Studio – Underlandet Tattoo in Sundsvall',
      ogDescription:
        'Sketches on the walls, neon in the corners and ink in the air. Step inside the studio on Storgatan 67A.',
      ogImageAlt: 'The waiting room at Underlandet with the Mayor sign in neon',
    },
    about: {
      title: 'About Jovenz Mayor – Underlandet Tattoo, Sundsvall',
      description:
        'Jovenz Mayor – trained artist from the Philippines, tattooing since 2012 and at Underlandet in Sundsvall since 2014. What goes into the price, and how deposits work.',
      ogTitle: 'About Jovenz Mayor – Underlandet Tattoo',
      ogDescription: 'From painting in Manila to tattooing in Sundsvall. My story, my prices and how booking works.',
      ogImageAlt: 'Jovenz tattooing a client under the Mayor flag',
    },
    contact: {
      title: 'Book a Tattoo – Underlandet Tattoo, Sundsvall',
      description:
        'Book a tattoo with Jovenz Mayor at Underlandet in Sundsvall. Send your idea with reference images – I’ll get back to you within a couple of days.',
      ogTitle: 'Book a Tattoo – Underlandet Tattoo',
      ogDescription: 'Send your idea, I draw the sketch, and we book a time in the studio on Storgatan 67A.',
      ogImageAlt: 'Underlandet and Mayor Tattoo Artist – logos',
    },
    gallery: {
      title: 'Tattoo Gallery, Sundsvall – Jovenz Mayor | Underlandet Tattoo',
      description:
        'Tattoos by Jovenz Mayor at Underlandet in Sundsvall – realism, black & grey, fine line, blackwork, Japanese and colour. Every design drawn from scratch.',
      ogTitle: 'Gallery – Underlandet Tattoo',
      ogDescription: 'Tattoos by Jovenz Mayor – from fine line to full back pieces.',
      ogImageAlt: 'A dragon across the whole back – four sessions, 15 hours',
    },
  },
  sv: {
    home: {
      title: 'Tatuering i Sundsvall – Underlandet Tattoo | Jovenz Mayor',
      description:
        'Tatuering i Sundsvall av Jovenz Mayor. Custom tatueringar från grunden i min privata studio på Storgatan 67A – realism, black & grey, fine line och färg.',
      ogTitle: 'Underlandet Tattoo – Tatuering i Sundsvall',
      ogDescription:
        'Custom tatueringar av Jovenz Mayor i privat studio på Storgatan 67A. Varje tatuering börjar med en skiss.',
      ogImageAlt: 'Underlandet och Mayor Tattoo Artist – logotyper',
    },
    studio: {
      title: 'Studion – Underlandet Tattoo, Storgatan 67A i Sundsvall',
      description:
        'Titta in i Underlandet – Jovenz Mayors privata tatueringsstudio på Storgatan 67A i Sundsvall. Väntrum, arbetsrum och bilder från studion.',
      ogTitle: 'Studion – Underlandet Tattoo i Sundsvall',
      ogDescription:
        'Skisser på väggarna, neon i hörnen och bläck i luften. Titta in i studion på Storgatan 67A.',
      ogImageAlt: 'Väntrummet på Underlandet med Mayor-skylten i neon',
    },
    about: {
      title: 'Om Jovenz Mayor – Underlandet Tattoo i Sundsvall',
      description:
        'Jovenz Mayor – utbildad konstnär från Filippinerna, tatuerar sedan 2012 och på Underlandet i Sundsvall sedan 2014. Vad priset består av och hur handpenning fungerar.',
      ogTitle: 'Om Jovenz Mayor – Underlandet Tattoo',
      ogDescription: 'Från måleri i Manila till tatuering i Sundsvall. Min historia, mina priser och hur bokning går till.',
      ogImageAlt: 'Jovenz tatuerar en kund under Mayor-fanan',
    },
    contact: {
      title: 'Boka tatuering – Underlandet Tattoo i Sundsvall',
      description:
        'Boka tatuering hos Jovenz Mayor på Underlandet i Sundsvall. Skicka din idé med referensbilder – jag svarar inom ett par dagar.',
      ogTitle: 'Boka tatuering – Underlandet Tattoo',
      ogDescription: 'Skicka din idé, jag ritar skissen och vi bokar en tid i studion på Storgatan 67A.',
      ogImageAlt: 'Underlandet och Mayor Tattoo Artist – logotyper',
    },
    gallery: {
      title: 'Tatueringar i Sundsvall – galleri | Underlandet Tattoo',
      description:
        'Tatueringar av Jovenz Mayor på Underlandet i Sundsvall – realism, black & grey, fine line, blackwork, japanskt och färg. Varje motiv ritat från grunden.',
      ogTitle: 'Galleri – Underlandet Tattoo',
      ogDescription: 'Tatueringar av Jovenz Mayor – från fine line till hela ryggstycken.',
      ogImageAlt: 'Drake över hela ryggen – fyra sittningar, 15 timmar',
    },
  },
  // Strukturerad data för Google (TattooParlor i index.html)
  ld: {
    en: {
      description: 'Private tattoo studio in central Sundsvall. Custom tattoos – realism, black & grey, fine line and colour.',
      jobTitle: 'Tattoo artist',
    },
    sv: {
      description: 'Privat tatueringsstudio i centrala Sundsvall. Custom tatueringar – realism, black & grey, fine line och färg.',
      jobTitle: 'Tatuerare',
    },
  },
}
