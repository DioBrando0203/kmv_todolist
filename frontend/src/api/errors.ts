// Errors from Django keep the fixed shape {code, message, details} (DJ-09). The client turns every
// failure into ApiError; network failures use status 0 and NETWORK_ERROR (FA-12).
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: Record<string, unknown>

  constructor(status: number, code: string, message: string, details: Record<string, unknown> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function hasCode(error: unknown, ...codes: string[]): boolean {
  return isApiError(error) && codes.includes(error.code)
}

export const NETWORK_ERROR = 'NETWORK_ERROR'
