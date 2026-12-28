const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'lory_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  body?: unknown

  constructor(status: number, message: string, body?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type HttpOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  /** не диспатчить auth:unauthorized при 401 (например, для /auth/login) */
  skipAuthEvent?: boolean
  /** не отправлять Authorization (например, для /auth/login, /auth/register) */
  skipAuthHeader?: boolean
}

export async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const { body, skipAuthEvent, skipAuthHeader, headers, ...rest } = options

  const token = skipAuthHeader ? null : getToken()

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401 && !skipAuthEvent) {
    setToken(null)
    window.dispatchEvent(new CustomEvent('auth:unauthorized'))
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null)
    let message = res.statusText

    if (errorBody && typeof errorBody === 'object') {
      const raw = (errorBody as { message?: string | string[] }).message
      if (Array.isArray(raw)) message = raw[0] ?? message
      else if (typeof raw === 'string') message = raw
    }

    throw new ApiError(res.status, message, errorBody)
  }

  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}