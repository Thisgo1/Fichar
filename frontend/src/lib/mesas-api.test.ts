import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from './api'
import {
  createMesa,
  deleteMesa,
  getConvitePreview,
  getMesa,
  joinMesa,
  listMesas,
  regenerarInvite,
  removeMember,
  renameMesa,
} from './mesas-api'

vi.mock('./api', () => ({
  apiFetch: vi.fn(),
}))

const apiMock = vi.mocked(apiFetch)

beforeEach(() => {
  apiMock.mockReset()
})

describe('mesas-api', () => {
  it('cria mesa', async () => {
    apiMock.mockResolvedValueOnce({ id: 'm1' })
    await createMesa({ name: 'Nova Aventura' })
    expect(apiMock).toHaveBeenCalledWith('/mesas', { method: 'POST', body: { name: 'Nova Aventura' } })
  })

  it('lista minhas mesas', async () => {
    apiMock.mockResolvedValueOnce([])
    await listMesas()
    expect(apiMock).toHaveBeenCalledWith('/mesas')
  })

  it('busca preview pelo código (código vai na URL)', async () => {
    apiMock.mockResolvedValueOnce({ mesaId: 'm1' })
    await getConvitePreview('K7X2MQ')
    expect(apiMock).toHaveBeenCalledWith('/mesas/convite/K7X2MQ')
  })

  it('entra na mesa', async () => {
    apiMock.mockResolvedValueOnce({ id: 'membro' })
    await joinMesa('m1', { sheetId: 's1', code: 'K7X2MQ' })
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1/membros', {
      method: 'POST',
      body: { sheetId: 's1', code: 'K7X2MQ' },
    })
  })

  it('carrega lobby', async () => {
    apiMock.mockResolvedValueOnce({ id: 'm1' })
    await getMesa('m1')
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1')
  })

  it('regenera convite', async () => {
    apiMock.mockResolvedValueOnce({ inviteCode: 'NOVO11' })
    await regenerarInvite('m1')
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1/regenerar-convite', { method: 'POST' })
  })

  it('remove membro', async () => {
    apiMock.mockResolvedValueOnce(undefined)
    await removeMember('m1', 'u2')
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1/membros/u2', { method: 'DELETE' })
  })

  it('renomeia mesa', async () => {
    apiMock.mockResolvedValueOnce({ id: 'm1' })
    await renameMesa('m1', 'Outro Nome')
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1', { method: 'PATCH', body: { name: 'Outro Nome' } })
  })

  it('extingue mesa', async () => {
    apiMock.mockResolvedValueOnce(undefined)
    await deleteMesa('m1')
    expect(apiMock).toHaveBeenCalledWith('/mesas/m1', { method: 'DELETE' })
  })
})
