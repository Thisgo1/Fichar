import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from './api'
import {
  createSheet,
  deleteSheet,
  getSheet,
  listSheets,
  listTemplates,
  updateSheet,
} from './sheets-api'

vi.mock('./api', () => ({
  apiFetch: vi.fn(),
}))

const apiMock = vi.mocked(apiFetch)

beforeEach(() => {
  apiMock.mockReset()
})

describe('sheets-api', () => {
  it('lista templates de ficha', async () => {
    apiMock.mockResolvedValueOnce([{ id: 'tpl-1' }])
    const result = await listTemplates()
    expect(apiMock).toHaveBeenCalledWith('/templates')
    expect(result).toHaveLength(1)
  })

  it('lista as fichas do usuário', async () => {
    apiMock.mockResolvedValueOnce([])
    await listSheets()
    expect(apiMock).toHaveBeenCalledWith('/sheets')
  })

  it('busca uma ficha por id', async () => {
    apiMock.mockResolvedValueOnce({ id: 's1' })
    await getSheet('s1')
    expect(apiMock).toHaveBeenCalledWith('/sheets/s1')
  })

  it('cria ficha com POST em /sheets', async () => {
    const payload = { name: 'Gandalf', templateId: 'tpl-1', values: { level: 5 } }
    apiMock.mockResolvedValueOnce({ id: 's1' })
    await createSheet(payload)
    expect(apiMock).toHaveBeenCalledWith('/sheets', { method: 'POST', body: payload })
  })

  it('atualiza ficha com PUT em /sheets/:id', async () => {
    const payload = { name: 'Gandalf', values: { level: 6 } }
    apiMock.mockResolvedValueOnce({ id: 's1' })
    await updateSheet('s1', payload)
    expect(apiMock).toHaveBeenCalledWith('/sheets/s1', { method: 'PUT', body: payload })
  })

  it('remove ficha com DELETE em /sheets/:id', async () => {
    apiMock.mockResolvedValueOnce(undefined)
    await deleteSheet('s1')
    expect(apiMock).toHaveBeenCalledWith('/sheets/s1', { method: 'DELETE' })
  })
})
