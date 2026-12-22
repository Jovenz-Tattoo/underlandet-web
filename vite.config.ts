import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { langRedirectScript } from './src/routes.ts'

/**
 * Mappen sajten ligger i. '/' för den riktiga sajten. Förhandsversionen på
 * GitHub Pages ligger i en undermapp och byggs med BASE_PATH=/underlandet-web/
 * (.github/workflows/pages.yml).
 */
const base = process.env.BASE_PATH || '/'

/**
 * Undermapp: sökvägar till bilder, musik och typsnitt står som '/media/…' i
 * koden. Här får de mappen framför sig, och sidorna märks så att Google inte
 * indexerar förhandsversionen. Gör ingenting när sajten ligger i roten.
 */
function subfolder(): Plugin {
  const root = base.replace(/\/$/, '')
  // Efter citattecken, parentes eller mellanslag (srcset: "a.webp 640w, /media/b.webp 1100w")
  const paths = /(["'`(\s])\/(media|fonts)\//g
  return {
    name: 'underlandet-subfolder',
    apply: () => base !== '/',
    transform(code, id) {
      if (id.includes('node_modules') || !/\.(tsx?|json)$/.test(id.split('?')[0])) return
      if (!paths.test(code)) return
      return { code: code.replace(paths, `$1${root}/$2/`), map: null }
    },
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html
          .replace(paths, `$1${root}/$2/`)
          .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'),
    },
  }
}

/** Lägger in språkskriptet (src/routes.ts) där mallarna har <script data-lang-redirect>. */
function langRedirect(): Plugin {
  const script = langRedirectScript(base.replace(/\/$/, ''))
  return {
    name: 'underlandet-lang-redirect',
    transformIndexHtml: (html) => html.replace('<script data-lang-redirect></script>', `<script>${script}</script>`),
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), subfolder(), langRedirect()],
  build: {
    // Startsidan och undersidorna /studion/, /om/, /kontakt/ och /galleri/
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        studion: resolve(import.meta.dirname, 'studion/index.html'),
        om: resolve(import.meta.dirname, 'om/index.html'),
        kontakt: resolve(import.meta.dirname, 'kontakt/index.html'),
        galleri: resolve(import.meta.dirname, 'galleri/index.html'),
      },
    },
  },
})
