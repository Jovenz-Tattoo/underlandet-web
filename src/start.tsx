import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import Site from './Site.tsx'
import { bootScroll } from './boot'
import { initLang, langOf } from './i18n'

/** Startar sajten i webbläsaren (main.tsx och studio-main.tsx). */
export function start() {
  bootScroll()
  // Språket följer adressen (/sv/ = svenska, /en/ = engelska), samma som vid förrenderingen
  const lang = langOf(location.pathname)
  initLang(lang)
  document.documentElement.lang = lang
  const root = document.getElementById('root')!
  const app = (
    <StrictMode>
      <Site />
    </StrictMode>
  )
  // Byggd sida: HTML:en finns redan (förrenderad) – React tar över den utan att
  // rita om. Under utveckling finns bara reservtexten, då ritas allt från början.
  if (root.querySelector('[data-fallback]')) createRoot(root).render(app)
  else
    hydrateRoot(root, app, {
      onRecoverableError: (e) => console.warn('[förrendering]', e),
    })
}
