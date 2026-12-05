import { ApiError, NETWORK_ERROR } from './errors'
import type { ErrorBody } from './types'

// The only place that calls fetch (FE-02, FA-12): same-origin cookies, CSRF on writes, JSON and ApiError.
type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
type Query = Record<string, string | undefined>

interface RequestOptions {
  method?: Method
  body?: unknown
  query?: Query
  signal?: AbortSignal
}

function readCookie(name: string): string | null {
  const entry = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null
}

async function csrfToken(renew = false): Promise<string> {
  const current = readCookie('csrftoken')
  if (current && !renew) return current
  await send('/api/auth/csrf', {}, false)
  return readCookie('csrftoken') ?? ''
}

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') params.set(key, value)
  }
  const text = params.toString()
  return text ? `${path}?${text}` : path
}

function toApiError(status: number, data: unknown): ApiError {
  const body = (data ?? {}) as Partial<ErrorBody>
  return new ApiError(status, body.code ?? `HTTP_${status}`, body.message ?? '', body.details ?? {})
}

async function send<T>(path: string, options: RequestOptions, retryCsrf = true): Promise<T> {
  const method = options.method ?? 'GET'
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (method !== 'GET') headers['X-CSRFToken'] = await csrfToken()
  let body: BodyInit | undefined
  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }
  let response: Response
  try {
    response = await fetch(withQuery(path, options.query), {
      method,
      headers,
      body,
      credentials: 'same-origin',
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, NETWORK_ERROR, 'Network error')
  }
  if (response.status === 204) return undefined as T
  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new ApiError(0, NETWORK_ERROR, 'The server did not answer with JSON')
  }
  if (response.ok) return data as T
  const error = toApiError(response.status, data)
  if (retryCsrf && error.code === 'CSRF_FAILED') {
    await csrfToken(true)
    return send<T>(path, options, false)
  }
  throw error
}

export const api = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) => send<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown) => send<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => send<T>(path, { method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown) => send<T>(path, { method: 'PUT', body }),
}

/** Page query for the paginated endpoints (common/pagination.py). */
export function pageQuery(page: number, extra: Record<string, string | undefined> = {}) {
  return { ...extra, page: String(page) }
}
