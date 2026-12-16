import type { ApiResponse } from '../types/auth'

const isVercelHost =
  typeof window !== 'undefined' && window.location.hostname.endsWith('vercel.app')

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (isVercelHost
    ? 'https://zubcetsxpiabvwrsvrrt.supabase.co/functions/v1/api'
    : '/api/v1')

const TOKEN_KEY = 'greentrack_token'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getStoredToken()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> | undefined),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const json = await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(
      json?.message || 'Terjadi kesalahan pada server.',
      res.status,
      json?.errors
    )
  }

  return json as ApiResponse<T>
}
