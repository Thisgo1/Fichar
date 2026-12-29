import { getToken, setToken } from '../auth/token-storage'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    const message = await response
      .json()
      .then((body: { error?: string }) => body.error ?? 'Erro inesperado')
      .catch(() => 'Erro inesperado')
    throw new ApiError(response.status, message)
  }

  const refreshedToken = response.headers.get('X-Auth-Token')
  if (refreshedToken) {
    setToken(refreshedToken)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
