import { toggleSound, useSound, useSoundHint } from '../sound'
import { useT } from '../i18n'

const T = {
  en: {
    off: 'Turn the music off',
    on: 'Turn the music on',
    labelOn: 'Sound on',
    labelOff: 'Sound off',
    hasMusic: 'This site has music',
    isOn: 'The music is on',
    tapAnywhere: 'Tap anywhere to start it',
    tapHere: 'Tap here to turn it off',
  },
  sv: {
    off: 'Stäng av musiken',
    on: 'Sätt på musiken',
    labelOn: 'Ljud på',
    labelOff: 'Ljud av',
    hasMusic: 'Sidan har musik',
    isOn: 'Musiken är på',
    tapAnywhere: 'Tryck var som helst för att starta',
    tapHere: 'Tryck här för att stänga av',
  },
}

/** Ljudknappen i menyn: rörliga staplar när musiken spelar, platt linje när den är av. */
export default function SoundButton({ className = '' }: { className?: string }) {
  const t = useT(T)
  const state = useSound()
  const on = state === 'playing'
  const kind = useSoundHint()
  // "Musiken är på" efter autostart, eller "Tryck var som helst" om man
  // scrollat innan webbläsaren tillåtit ljud
  const waiting = kind === 'waiting' && state === 'waiting'
  const hint = (kind === 'playing' && on) || waiting

  return (
    <button
      type="button"
      data-sound-toggle
      className={`sound-btn sound-btn--${state}${hint ? ' has-hint' : ''} ${className}`}
      onClick={toggleSound}
      aria-pressed={on}
      aria-label={on ? t.off : t.on}
      title={on ? t.off : t.on}
    >
      <span className="sound-btn__icon" aria-hidden="true">
        <span className="sound-btn__eq">
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="sound-btn__label" aria-hidden="true">
        <span className="sound-btn__on">{t.labelOn}</span>
        <span className="sound-btn__off">{t.labelOff}</span>
      </span>
      {/* Kort headsup om musiken */}
      <span className="sound-hint" aria-hidden={!hint}>
        <span className="sound-hint__title">{waiting ? t.hasMusic : t.isOn}</span>
        <span className="sound-hint__text">
          {waiting ? t.tapAnywhere : t.tapHere}
        </span>
      </span>
    </button>
  )
}
