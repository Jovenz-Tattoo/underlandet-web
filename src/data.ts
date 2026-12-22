import list from './works.json'
export const contact = {
  phone: '+46 73 631 27 50',
  phoneHref: 'tel:+46736312750',
  sms: 'sms:+46736312750',
  email: 'underlandet.tattoo@gmail.com',
  address: 'Storgatan 67A',
  city: 'Sundsvall',
  mapHref: 'https://maps.google.com/?q=Storgatan+67A,+Sundsvall',
  instagram: '@underlandettattoo',
  instagramHref: 'https://www.instagram.com/underlandettattoo/',
}

/** Menyn. "href" leder till en egen undersida i stället för en sektion på startsidan. */
export const nav: { id: string; label: { en: string; sv: string }; href?: string }[] = [
  { id: 'top', label: { en: 'Home', sv: 'Start' } },
  { id: 'om', label: { en: 'About', sv: 'Om' }, href: '/om/' },
  { id: 'galleri', label: { en: 'Gallery', sv: 'Galleri' }, href: '/galleri/' },
  { id: 'studion', label: { en: 'Studio', sv: 'Studion' }, href: '/studion/' },
]

/**
 * Arbetena i galleriet och den rörliga bannern på startsidan. Listan och
 * bildtexterna skrivs i media-src/works.json – kör npm run works så görs
 * bilderna (public/media/works/<id>-sm/md/lg.webp) och src/works.json.
 */
export const works = list.map((w) => ({
  src: `/media/works/${w.id}-sm.webp`,
  srcSet: `/media/works/${w.id}-sm.webp 480w, /media/works/${w.id}-md.webp 900w`,
  large: `/media/works/${w.id}-lg.webp`,
  style: w.style,
  tags: w.tags,
  about: { sv: w.sv, en: w.en },
  featured: 'featured' in w && w.featured === true,
}))
