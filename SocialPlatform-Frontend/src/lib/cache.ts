type Entry<T> = {
  exp: number
  data?: T
  inflight?: Promise<T>
}
export type Fetcher<T> = () => Promise<T>

const store = new Map<string, Entry<any>>()
type CacheEvent = "set" | "invalidate" | "clear"
const listeners = new Map<CacheEvent, Set<(p?: any) => void>>()

function emit(ev: CacheEvent, payload?: any) {
  const set = listeners.get(ev)
  if (!set) return
  for (const fn of set) {
    try { fn(payload) } catch {}
  }
}

export const cache = {
  get<T>(key: string): T | undefined {
    const e = store.get(key)
    if (!e) return undefined
    if (Date.now() > e.exp) return undefined
    return e.data as T
  },

  has(key: string): boolean {
    const e = store.get(key)
    return !!e && Date.now() <= e.exp && e.data !== undefined
  },

  set<T>(key: string, value: T, ttlMs: number): void {
    store.set(key, { exp: Date.now() + ttlMs, data: value })
    emit("set", { key })
  },

  async remember<T>(key: string, ttlMs: number, fetcher: Fetcher<T>): Promise<T> {
    const now = Date.now()
    const e = store.get(key)
    if (e && e.data !== undefined && now <= e.exp) {
      return e.data as T
    }
    if (e?.inflight) {
      return e.inflight
    }
    const p = fetcher()
      .then((v) => {
        store.set(key, { exp: Date.now() + ttlMs, data: v })
        emit("set", { key })
        return v
      })
      .finally(() => {
        const cur = store.get(key)
        if (cur && cur.inflight) {
          store.set(key, { exp: cur.exp, data: cur.data })
        }
      })
    store.set(key, { exp: now + ttlMs, inflight: p })
    return p
  },

  async rememberJson<T>(key: string, ttlMs: number, fetcher: Fetcher<any>): Promise<T> {
    return this.remember<T>(key, ttlMs, async () => {
      const v = await fetcher()
      return JSON.parse(JSON.stringify(v))
    })
  },

  del(key: string) {
    const ok = store.delete(key)
    if (ok) emit("invalidate", { key })
  },

  delPrefix(prefix: string) {
    let touched = false
    for (const k of Array.from(store.keys())) {
      if (k.startsWith(prefix)) {
        store.delete(k)
        touched = true
      }
    }
    if (touched) emit("invalidate", { prefix })
  },

  delBy(test: (key: string, entry: Entry<any>) => boolean) {
    let touched = false
    for (const [k, v] of Array.from(store.entries())) {
      if (test(k, v)) {
        store.delete(k)
        touched = true
      }
    }
    if (touched) emit("invalidate", { filter: true })
  },

  keys(): string[] {
    return Array.from(store.keys())
  },

  clear() {
    if (store.size === 0) return
    store.clear()
    emit("clear")
  },

  on(ev: CacheEvent, fn: (p?: any) => void) {
    if (!listeners.has(ev)) listeners.set(ev, new Set())
    listeners.get(ev)!.add(fn)
    return () => this.off(ev, fn)
  },

  off(ev: CacheEvent, fn: (p?: any) => void) {
    const set = listeners.get(ev)
    if (!set) return
    set.delete(fn)
    if (set.size === 0) listeners.delete(ev)
  },
}
