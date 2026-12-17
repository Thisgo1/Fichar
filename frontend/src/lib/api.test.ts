import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch } from './api'
import { setToken } from '../auth/token-storage'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('apiFetch', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('faz GET sem Authorization quando não há token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { status: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)

    const data = await apiFetch<{ status: string }>('/health')

    expect(data).toEqual({ status: 'ok' })
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('http://localhost:3000/health')
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
  })

  it('anexa Authorization Bearer quando há token salvo', async () => {
    setToken('tok123')
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/auth/me')

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok123')
  })

  it('envia body como JSON no POST', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, { id: '1' }))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/auth/register', { method: 'POST', body: { name: 'Gandalf' } })

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ name: 'Gandalf' }))
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json')
  })

  it('lança ApiError com a mensagem do servidor em respostas de erro', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(401, { error: 'Credenciais inválidas' }))
    vi.stubGlobal('fetch', fetchMock)

    const promise = apiFetch('/auth/login', { method: 'POST', body: {} })

    await expect(promise).rejects.toBeInstanceOf(ApiError)
    await expect(promise).rejects.toMatchObject({ status: 401, message: 'Credenciais inválidas' })
  })

  it('lança ApiError genérica quando o corpo do erro não é JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('oops', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiFetch('/boom')).rejects.toMatchObject({ status: 500, message: 'Erro inesperado' })
  })

  it('retorna undefined em respostas 204 sem corpo', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiFetch('/sheets/abc', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})
