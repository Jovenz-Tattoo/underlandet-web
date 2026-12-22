import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isReturnVisit } from './boot'

/**
 * Sätter klassen "is-in" på alla element med klassen "reveal", "reveal-line"
 * eller [data-reveal] när de scrollas in i bild. Körs en gång per element.
 */
export function useRevealOnScroll() {
  useEffect(() => {
    const selector = '.reveal:not(.is-in), .reveal-line:not(.is-in), [data-reveal]:not(.is-in)'
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    const observeAll = () => document.querySelectorAll(selector).forEach((el) => io.observe(el))
    observeAll()
    // Fånga även element som läggs till senare (t.ex. "Visa fler")
    const mo = new MutationObserver(observeAll)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}

/**
 * Talar om för knapparna (.btn) var pekaren går in, så att hover-färgen
 * kan sprida sig som bläck från just den punkten (se .btn::before i CSS).
 */
export function useInkButtons() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>('.btn')
      if (!b) return
      const r = b.getBoundingClientRect()
      b.style.setProperty('--x', `${e.clientX - r.left}px`)
      b.style.setProperty('--y', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointerover', onMove, { passive: true })
    document.addEventListener('pointerout', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointerover', onMove)
      document.removeEventListener('pointerout', onMove)
    }
  }, [])
}

/**
 * Lätt 3D-lutning mot pekaren på arbetena (.tilt), max några grader, plus
 * --mx/--my för ett ljussken som följer pekaren. Bara med mus, inte touch.
 */
export function useTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const MAX = 4 // grader
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.tilt')
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.style.setProperty('--ry', `${((x - 0.5) * MAX * 2).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - y) * MAX * 2).toFixed(2)}deg`)
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }
    const onOut = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.tilt')
      if (!el || el.contains(e.relatedTarget as Node)) return
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
    }
  }, [])
}

/**
 * Får bildbandet i studiodelen (.marquee__row) att gå lite fortare medan man
 * scrollar och sedan mjukt sakta in till normal fart.
 */
export function useScrollBoost(selector: string) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const anims = () =>
      [...document.querySelectorAll<HTMLElement>(selector)].flatMap((el) => el.getAnimations())
    let lastY = window.scrollY
    let lastT = performance.now()
    let rate = 1
    let target = 1
    let raf = 0
    const tick = () => {
      rate += (target - rate) * 0.08
      target += (1 - target) * 0.05 // tillbaka mot normal fart
      anims().forEach((a) => (a.playbackRate = rate))
      raf = Math.abs(rate - 1) > 0.01 ? requestAnimationFrame(tick) : 0
      if (!raf) anims().forEach((a) => (a.playbackRate = 1))
    }
    const onScroll = () => {
      const now = performance.now()
      const v = Math.abs(window.scrollY - lastY) / Math.max(16, now - lastT) // px per ms
      lastY = window.scrollY
      lastT = now
      target = Math.min(4, 1 + v * 2.5)
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [selector])
}

/** Hur långt sidan är scrollad (px), uppdaterat max en gång per frame. */
/**
 * false när sidan förrenderas och när React tar över den färdiga HTML:en,
 * true direkt efteråt. För sådant som bara webbläsaren vet (dagens datum,
 * sessionStorage) – annars skiljer sig förrenderingen från första ritningen.
 */
const noop = () => () => {}
export function useClient() {
  return useSyncExternalStore(noop, () => true, () => false)
}

export function useScrollY() {
  // 0 vid förrendering; rätt läge sätts innan första bildrutan ritas
  const [y, setY] = useState(0)
  useLayoutEffect(() => setY(window.scrollY), [])
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setY(window.scrollY))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  return y
}

/**
 * Parallax: flyttar elementet lite långsammare än scrollen.
 * speed 0.1 = rör sig 10 % av scroll-avståndet relativt mitten av skärmen.
 */
export function useParallax<T extends HTMLElement>(speed = 0.1) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const update = () => {
      const r = el.parentElement!.getBoundingClientRect()
      const offset = r.top + r.height / 2 - window.innerHeight / 2
      el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [speed])
  return ref
}

/**
 * Mjuk, jämn scroll när man klickar på en länk till en del av samma sida
 * (#om-studion, #fragor, Start …). Kommer man från en annan sida med t.ex.
 * /#om glider sidan ner dit efter laddning. Scrollar man själv avbryts den.
 */
export function useSmoothAnchors() {
  useEffect(() => {
    let raf = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
    const stop = () => cancelAnimationFrame(raf)

    const targetY = (hash: string) => {
      if (hash === '#top' || hash === '') return 0
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!el) return null
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      return el.getBoundingClientRect().top + window.scrollY - pad
    }

    const glide = (to: number) => {
      stop()
      const from = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      const end = Math.max(0, Math.min(to, max))
      const dist = end - from
      if (reduced || Math.abs(dist) < 2) {
        window.scrollTo({ top: end, behavior: 'instant' })
        return
      }
      const duration = Math.min(1300, Math.max(600, Math.abs(dist) * 0.4))
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        window.scrollTo({ top: from + dist * ease(t), behavior: 'instant' })
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target === '_blank') return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      // Annan sida: avbryt en pågående glidning så att den inte fortsätter på nya sidan
      if (url.pathname !== location.pathname) return stop()
      const y = targetY(url.hash)
      if (y === null) return
      e.preventDefault()
      history.pushState(null, '', url.hash === '#top' ? url.pathname : url.hash || url.pathname)
      // En bildruta senare, så att mobilmenyn hinner stängas och släppa scrollen
      requestAnimationFrame(() => glide(targetY(url.hash) ?? y))
    }

    // Kom man hit med en #-länk från en annan sida: glid dit när sidan har ritats
    let timer = 0
    // Bara när man kommer via en länk med #avsnitt – vid omladdning står man kvar (boot.ts)
    if (location.hash && !isReturnVisit()) {
      timer = window.setTimeout(() => {
        const y = targetY(location.hash)
        if (y !== null) glide(y)
      }, 350)
    }

    document.addEventListener('click', onClick)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('popstate', stop)
    return () => {
      window.removeEventListener('popstate', stop)
      stop()
      clearTimeout(timer)
      document.removeEventListener('click', onClick)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
  }, [])
}
