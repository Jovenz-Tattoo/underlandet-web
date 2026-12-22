/**
 * localStorage/sessionStorage som inte kraschar sidan. Med "blockera alla
 * cookies" kastar webbläsaren fel redan när man läser window.localStorage.
 */
type Kind = 'local' | 'session'

const store = (kind: Kind): Storage | null => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

export function safeGet(kind: Kind, key: string): string | null {
  try {
    return store(kind)?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function safeSet(kind: Kind, key: string, value: string) {
  try {
    store(kind)?.setItem(key, value)
  } catch {
    /* lagring blockerad – inget att göra */
  }
}

export function safeRemove(kind: Kind, key: string) {
  try {
    store(kind)?.removeItem(key)
  } catch {
    /* lagring blockerad */
  }
}
