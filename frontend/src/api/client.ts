import { useCallback, useEffect, useState } from 'react'
import { mockFetch, HttpError } from './mockServer'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const BASE = import.meta.env.VITE_API_URL ?? ''

function xsrf() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : ''
}

let csrfReady = false
async function http<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (USE_MOCK) return mockFetch<T>(method, path, body)
  // Laravel Sanctum (SPA, cookie de session) : récupérer le cookie CSRF une fois.
  if (method !== 'GET' && !csrfReady) { await fetch(`${BASE}/sanctum/csrf-cookie`, { credentials: 'include' }); csrfReady = true }
  const isForm = body instanceof FormData
  const res = await fetch(`${BASE}${path}`, {
    method, credentials: 'include',
    headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf(), ...(isForm || !body ? {} : { 'Content-Type': 'application/json' }) },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new HttpError(res.status, data.message ?? res.statusText)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  get: <T>(p: string) => http<T>('GET', p),
  post: <T>(p: string, b?: unknown) => http<T>('POST', p, b),
  put: <T>(p: string, b?: unknown) => http<T>('PUT', p, b),
  del: <T>(p: string) => http<T>('DELETE', p),
}

/** Chargement simple avec état : const { data, loading, error, reload } = useApi<T>('/api/...') */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(!!path)
  const [error, setError] = useState<Error | null>(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!path) return
    let alive = true
    setLoading(true)
    api.get<T>(path).then((d) => alive && (setData(d), setError(null))).catch((e) => alive && setError(e)).finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [path, tick])
  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, loading, error, reload, setData }
}
