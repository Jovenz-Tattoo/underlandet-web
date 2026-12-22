import { useSyncExternalStore } from 'react'
import { safeGet, safeRemove, safeSet } from './storage'

/**
 * Bakgrundsmusiken för hela sidan.
 *
 * - Försöker starta direkt när sidan laddas.
 * - Webbläsare blockerar ljud tills besökaren gjort något på sidan. Då försöker
 *   den igen vid varje klick, tryck, svep, scroll eller tangent tills det går.
 *   Obs: scroll med mushjul/styrplatta räknas inte som en handling i Chrome,
 *   Safari eller Firefox – på dator startar musiken då vid första klicket.
 *   På telefon startar den oftast vid första tryck eller svep.
 * - När den väl spelar fortsätter den tills besökaren själv stänger av den.
 *   Den pausas bara när fliken/appen inte syns och fortsätter när man kommer
 *   tillbaka (går det inte direkt: vid nästa handling).
 * - Volymen styrs via Web Audio (GainNode) – iPhone/iPad ignorerar annars
 *   audio.volume och spelar på full volym.
 * - När musiken startat av sig själv visas en kort text under ljudknappen
 *   om att den spelas och kan stängas av (useSoundHint).
 * - Kommer ihåg om besökaren stängt av ljudet (även nästa besök).
 */

const SRC = '/media/soundtrack.mp3'
const VOLUME = 0.32 // lagom bakgrundsnivå – filen är ganska högt mixad
const FADE_IN = 1800
const FADE_OUT = 600
const KEY = 'underlandet-sound'
const HINT_MS = 7000

/** playing = hörs · waiting = väntar på en handling · muted = avstängt av besökaren */
export type SoundState = 'playing' | 'waiting' | 'muted'

let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let gain: GainNode | null = null
let state: SoundState = 'waiting'
let raf = 0
let hint: false | 'playing' | 'waiting' = false
let hintTimer = 0
let listening = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function set(next: SoundState) {
  state = next
  emit()
}

function showHint(on: boolean) {
  clearTimeout(hintTimer)
  hint = on ? 'playing' : false
  emit()
  if (on) hintTimer = window.setTimeout(() => showHint(false), HINT_MS)
}

/** "Klicka var som helst för musik" – tills musiken startat */
function showNudge() {
  clearTimeout(hintTimer)
  hint = 'waiting'
  emit()
  hintTimer = window.setTimeout(() => {
    if (hint === 'waiting') {
      hint = false
      emit()
    }
  }, 9000)
}

function el() {
  if (!audio) {
    audio = new Audio(SRC)
    audio.loop = true
    audio.preload = 'none' // hämtas först när musiken ska spela
    audio.volume = 0
  }
  return audio
}

/** Kopplar ljudet genom en GainNode (en gång). Utan Web Audio: audio.volume. */
function graph() {
  if (ctx || gain) return
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  try {
    const a = el()
    ctx = new AC()
    gain = ctx.createGain()
    gain.gain.value = 0
    ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination)
    a.volume = 1 // nivån sätts av gain
  } catch {
    ctx = null
    gain = null
  }
}

const getVol = () => (gain ? gain.gain.value : el().volume)
const setVol = (v: number) => {
  // Avrundning kan ge t.ex. -0.0001, som webbläsaren inte accepterar
  const x = Math.min(1, Math.max(0, v))
  if (gain) gain.gain.value = x
  else el().volume = x
}

function fade(to: number, ms: number, done?: () => void) {
  cancelAnimationFrame(raf)
  // I en dold flik körs inga animationer – hoppa direkt till slutet
  if (document.hidden) {
    setVol(to)
    done?.()
    return
  }
  const from = getVol()
  const t0 = performance.now()
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / ms)
    setVol(from + (to - from) * (1 - Math.pow(1 - p, 3)))
    if (p < 1) raf = requestAnimationFrame(step)
    else done?.()
  }
  raf = requestAnimationFrame(step)
}

/** ctx.resume() kan vänta för evigt utan en handling – ge upp efter en stund */
function resumeCtx() {
  if (!ctx || ctx.state === 'running') return Promise.resolve()
  return Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))])
}

/**
 * Försöker spela. true = det hörs nu.
 * play() och resume() anropas direkt (synkront) – iPhone kräver att de körs
 * i själva tryckhändelsen, inte efter en väntan.
 */
async function start() {
  const a = el()
  try {
    graph()
    const playing = a.play()
    const resumed = resumeCtx()
    await playing
    await resumed
    // Elementet spelar men Web Audio är fortfarande låst → inget hörs
    if (ctx && ctx.state !== 'running') {
      a.pause()
      return false
    }
    if (state !== 'playing') {
      set('playing')
      fade(VOLUME, FADE_IN)
    }
    return true
  } catch {
    return false // blockerat av webbläsaren
  }
}

// Händelser som kan ge webbläsaren tillåtelse att spela (klick, tryck, tangent)
const GESTURES = ['pointerdown', 'mousedown', 'pointerup', 'click', 'keydown', 'touchend'] as const
// Händelser som inte ger tillåtelse – då visas en uppmaning att klicka
const NUDGES = ['wheel', 'scroll', 'touchmove', 'mousemove'] as const

/** Har besökaren just klickat/tryckt (så att ljud är tillåtet)? */
function hasActivation() {
  const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation
  return ua ? ua.isActive : true // okänt i äldre webbläsare – försök ändå
}

/**
 * Väntar på första klick/tryck/tangent och startar då. Varje sådan händelse
 * gör ett eget försök direkt (inget försök blockerar ett annat).
 * Scroll/musrörelse innan dess visar en uppmaning att klicka.
 */
function waitForGesture(withHint: boolean) {
  if (listening) return
  listening = true
  const opts = { capture: true, passive: true } as const
  const stop = () => {
    listening = false
    GESTURES.forEach((g) => window.removeEventListener(g, go, true))
    NUDGES.forEach((g) => window.removeEventListener(g, nudge, true))
  }
  const go = (e: Event) => {
    // Ljudknappen sköter sig själv – annars skulle klicket starta och sedan stänga av
    if ((e.target as Element | null)?.closest?.('[data-sound-toggle]')) return
    if (state !== 'waiting') return stop()
    if (!hasActivation()) return
    start().then((ok) => {
      if (!ok || !listening) return
      stop()
      if (withHint) showHint(true)
      else showHint(false)
    })
  }
  let nudged = false
  const nudge = () => {
    if (state !== 'waiting') return stop()
    if (nudged) return
    nudged = true
    // Kanske tillåter webbläsaren ändå (t.ex. Chrome på en sida man besökt förut)
    if (hasActivation()) start()
    showNudge()
  }
  GESTURES.forEach((g) => window.addEventListener(g, go, opts))
  NUDGES.forEach((g) => window.addEventListener(g, nudge, opts))
}

export function initSound() {
  if (typeof window === 'undefined' || audio) return

  // Pausa när fliken/appen inte syns, fortsätt när man kommer tillbaka
  document.addEventListener('visibilitychange', () => {
    if (state !== 'playing') return
    if (document.hidden) {
      fade(0, 0, () => audio?.pause())
    } else {
      start().then((ok) => {
        if (!ok) {
          set('waiting')
          waitForGesture(false)
        }
      })
    }
  })

  if (safeGet('local', KEY) === 'off') {
    el()
    set('muted')
    return
  }
  // Vänta tills sidan har laddat klart (video, bilder, typsnitt) innan musiken
  // (2 MB) börjar hämtas – annars konkurrerar den med det som syns först
  const begin = () =>
    start().then((ok) => {
      if (ok) showHint(true)
      else waitForGesture(true)
    })
  if (document.readyState === 'complete') begin()
  else window.addEventListener('load', begin, { once: true })
}

export function toggleSound() {
  showHint(false)
  if (state === 'muted' || state === 'waiting') {
    safeRemove('local', KEY)
    // Klicket räknas som besökarens handling, så nu får ljudet spelas
    start()
  } else {
    safeSet('local', KEY, 'off')
    set('muted')
    fade(0, FADE_OUT, () => audio?.pause())
  }
}

/** 'playing' en stund efter att musiken startat av sig själv, 'waiting' när
 * besökaren scrollat men inte klickat än (uppmaning att klicka). */
export function useSoundHint() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => hint,
    () => false as const,
  )
}

export function useSound() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}
