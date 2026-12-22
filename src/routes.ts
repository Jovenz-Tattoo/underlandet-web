/**
 * Sidornas adresser på båda språken. Den enda platsen där de står.
 *
 * Används av appen (i18n.ts, Site.tsx), förrenderingen (scripts/prerender.mjs),
 * sitemapen och skriptet i <head> som skickar besökaren till sitt valda språk
 * (vite.config.ts). Inga importer här: vite.config.ts läser filen också.
 *
 * I koden länkar man med de svenska namnen utan språk, t.ex. link('/kontakt/').
 * De blir /en/contact/ eller /sv/kontakt/ beroende på språket.
 */
/** Språken. Engelska är standard (DEFAULT_LANG). */
export type Lang = 'en' | 'sv'

/** Sidorna. */
export type Route = 'home' | 'studio' | 'about' | 'contact' | 'gallery'

export const SLUGS: Record<Route, Record<Lang, string>> = {
  home: { en: '/en/', sv: '/sv/' },
  about: { en: '/en/about/', sv: '/sv/om/' },
  gallery: { en: '/en/gallery/', sv: '/sv/galleri/' },
  studio: { en: '/en/studio/', sv: '/sv/studion/' },
  contact: { en: '/en/contact/', sv: '/sv/kontakt/' },
}

/** Standardspråket: dit kommer den som besöker sajten första gången. */
export const DEFAULT_LANG: Lang = 'en'

const PREFIX = /^\/(en|sv)(?=\/|$)/

/** Språket för en adress (utan sajtens mapp): '/sv/om/' → 'sv'. Annars standardspråket. */
export const langOfPath = (path: string): Lang => (PREFIX.exec(path)?.[1] as Lang | undefined) ?? DEFAULT_LANG

/**
 * Vilken sida en adress (utan sajtens mapp) visar. Tar både riktiga adresser
 * ('/en/about/', '/sv/om/') och länknamnen i koden ('/om/', '/kontakt/').
 */
export function routeOfPath(path: string): Route {
  const rest = (path.split(/[?#]/)[0].replace(PREFIX, '') || '/').replace(/\/?$/, '/')
  for (const [route, s] of Object.entries(SLUGS) as [Route, Record<Lang, string>][]) {
    if (rest === s.en.replace(PREFIX, '') || rest === s.sv.replace(PREFIX, '')) return route
  }
  return 'home'
}

/**
 * Skriptet i <head> (läggs in av vite.config.ts), körs innan något ritas:
 * - roten (/) → startsidan på sparat språk, annars standardspråket
 * - sparat språk ≠ sidans språk → samma sida på det sparade språket
 * - gamla länkar till formuläret (/#kontakt) → bokningssidan
 * root: sajtens mapp ('' eller t.ex. '/underlandet-web').
 */
export function langRedirectScript(root: string) {
  const pairs = Object.values(SLUGS).map((s) => [s.en, s.sv])
  return `(function(){try{
var R=${JSON.stringify(root)},P=${JSON.stringify(pairs)},C=${JSON.stringify(SLUGS.contact)},H=${JSON.stringify(SLUGS.home)};
var p=location.pathname;if(R&&p.indexOf(R)===0)p=p.slice(R.length)||'/';
if(p.charAt(p.length-1)!=='/'&&p.indexOf('.')<0)p+='/';
var m=/^\\/(en|sv)\\//.exec(p),cur=m?m[1]:null,want=null;
try{want=localStorage.getItem('underlandet-lang')}catch(e){}
if(want!=='en'&&want!=='sv')want=null;
var lang=want||cur||${JSON.stringify(DEFAULT_LANG)},to=null,hash=location.hash;
if(hash==='#kontakt'){to=C[lang];hash=''}
else if(!cur){if(p==='/'||p==='/index.html/')to=H[lang]}
else if(want&&want!==cur){for(var i=0;i<P.length;i++)if(P[i][cur==='en'?0:1]===p)to=P[i][want==='en'?0:1]}
if(to&&to!==p)location.replace(R+to+location.search+hash);
}catch(e){}})()`
}
