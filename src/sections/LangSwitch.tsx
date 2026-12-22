import { currentPath, localize, switchLang, useLang } from '../i18n'
import type { Lang } from '../i18n'

const options: { id: Lang; short: string; name: string }[] = [
  { id: 'en', short: 'EN', name: 'English' },
  { id: 'sv', short: 'SV', name: 'Svenska' },
]

/**
 * "EN / SV" i menyn. className "lang-switch--menu": större, i mobilmenyn.
 * Riktiga länkar till samma sida på det andra språket, så att sökmotorer kan
 * följa dem. Ett klick byter ändå direkt utan omladdning (switchLang).
 */
export default function LangSwitch({ className = '', tabIndex }: { className?: string; tabIndex?: number }) {
  const lang = useLang()
  const path = currentPath()
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={lang === 'en' ? 'Language' : 'Språk'}>
      {options.map((o, i) => (
        <span key={o.id} className="lang-switch__item">
          {i > 0 && (
            <span className="lang-switch__sep" aria-hidden="true">
              /
            </span>
          )}
          <a
            href={localize(path, o.id)}
            hrefLang={o.id}
            lang={o.id}
            className={`lang-switch__btn${lang === o.id ? ' is-active' : ''}`}
            aria-current={lang === o.id ? 'true' : undefined}
            aria-label={o.name}
            title={o.name}
            tabIndex={tabIndex}
            onClick={(e) => {
              e.preventDefault()
              switchLang(o.id)
            }}
          >
            {o.short}
          </a>
        </span>
      ))}
    </div>
  )
}
