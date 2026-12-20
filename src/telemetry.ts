// Anonymous tool usage for the telemetry/ worker. Queued in localStorage so offline events survive; off when VITE_T_URL is unset (dev).
type Ev = { job: string; ok: boolean; ms: number; n: number } | { kind: string; ok: boolean }
type Q = (Ev & { id: number })[]

const url: string | undefined = import.meta.env.VITE_T_URL
const K = 'tq'
const read = (): Q => {
  try {
    return JSON.parse(localStorage[K]) || []
  } catch {
    return []
  }
}
// shortcut: keeps the newest 200, so a very long outage drops the oldest events
const write = (q: Q) => {
  try {
    localStorage[K] = JSON.stringify(q.slice(-200))
  } catch {}
}

let busy = false
let idle: ReturnType<typeof setTimeout>
const flush = () => {
  const q = read().slice(0, 20)
  if (busy || !q.length || !navigator.onLine) return
  busy = true
  // fetch, not sendBeacon: the status says what to drop. keepalive lets it outlive a closing tab.
  fetch(url!, { method: 'POST', body: JSON.stringify(q), keepalive: true })
    .then(
      (r) => {
        // 429 and 5xx keep events for later; 2xx and other 4xx drop them so bad data can't wedge the queue.
        if (r.status !== 429 && r.status < 500) {
          const sent = new Set(q.map((e) => e.id))
          write(read().filter((e) => !sent.has(e.id)))
        }
      },
      () => {},
    )
    .finally(() => (busy = false))
}

// id = ms * 1024 + random: time ordered so queries range scan the rowid, and unique enough to drop retried duplicates.
export const track = (e: Ev) => {
  if (!url) return
  write([...read(), { ...e, id: Date.now() * 1024 + Math.floor(Math.random() * 1024) }])
  clearTimeout(idle)
  idle = setTimeout(flush, 3e4)
}

// Total convert runs from the worker, undefined when off or unreachable.
export const uses = (): Promise<number | undefined> =>
  url
    ? fetch(url)
        .then((r) => (r.ok ? r.json() : undefined))
        .catch(() => undefined)
    : Promise.resolve(undefined)

if (url) {
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush())
  setTimeout(flush, 5e3)
}
