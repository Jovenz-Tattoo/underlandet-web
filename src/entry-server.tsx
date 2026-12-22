import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import Site from './Site.tsx'
import { initLang, initPath, langOf } from './i18n'

export { META, SITE } from './meta'
export { SLUGS, langRedirectScript } from './routes'

/**
 * Förrendering: ritar en sida till färdig HTML när sajten byggs
 * (scripts/prerender.mjs). I webbläsaren tar React sedan över samma HTML
 * (main.tsx), så innehållet syns innan JavaScriptet har laddat.
 * Adresser under /sv/ ritas på svenska, under /en/ på engelska.
 */
export function render(path: string) {
  initLang(langOf(path))
  initPath(path)
  return renderToString(
    <StrictMode>
      <Site path={path} />
    </StrictMode>,
  )
}
