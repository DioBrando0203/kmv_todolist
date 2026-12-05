export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(status: number, code: string, details?: unknown) {
    super(code)
    this.status = status
    this.code = code
    this.details = details
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (typeof options.body === 'string') headers.set('Content-Type', 'application/json')
  if (options.method && options.method !== 'GET') {
    const token = document.cookie.split('; ').find((cookie) => cookie.startsWith('csrftoken='))
    if (token) headers.set('X-CSRFToken', decodeURIComponent(token.slice('csrftoken='.length)))
  }
  const response = await fetch('/api' + path, { ...options, headers, credentials: 'same-origin' })
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new ApiError(response.status, error?.code ?? 'HTTP_ERROR', error?.details)
  }
  return (response.status === 204 ? undefined : await response.json()) as T
}
