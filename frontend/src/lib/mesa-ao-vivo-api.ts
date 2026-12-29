import { apiFetch, API_URL } from './api'
import { getToken } from '../auth/token-storage'
import type { CharacterBuild } from '../data/pixel-creator-assets'
import type { MapaObjetoTipo, MesaAoVivoDto } from '../mesas/types'

export function getMesaAoVivo(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo`)
}

export function aplicarDanoCura(
  mesaId: string,
  input: {
    alvoTipo: 'MEMBRO' | 'COMBATENTE'
    alvoId: string
    tipo: 'dano' | 'cura' | 'hpTemp'
    valor: number
    ator?: string
    motivo?: string | null
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/dano-cura`, {
    method: 'POST',
    body: input,
  })
}

export function toggleCondicao(
  mesaId: string,
  input: { alvoTipo: 'MEMBRO' | 'COMBATENTE'; alvoId: string; condicao: string },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/condicoes`, {
    method: 'POST',
    body: input,
  })
}

export function cycleDeathSave(
  mesaId: string,
  input: { membroId: string; campo: 'sucessos' | 'falhas' },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/death-saves`, {
    method: 'POST',
    body: input,
  })
}

export function addMonstro(
  mesaId: string,
  input: { sheetId: string } | { nome: string; hpMax: number; ca?: number; dex?: number },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros`, {
    method: 'POST',
    body: input,
  })
}

export function toggleMonstroPosicionado(
  mesaId: string,
  combatenteId: string,
  posicionado: boolean,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros/${combatenteId}`, {
    method: 'PATCH',
    body: { posicionado },
  })
}

export function removeMonstro(mesaId: string, combatenteId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros/${combatenteId}`, {
    method: 'DELETE',
  })
}

export function rolarIniciativa(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/rolar`, { method: 'POST' })
}

export function iniciarIniciativaManual(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/iniciar`, { method: 'POST' })
}

export function editarIniciativa(
  mesaId: string,
  combatenteId: string,
  iniciativa: number,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/${combatenteId}`, {
    method: 'PATCH',
    body: { iniciativa },
  })
}

export function proximoTurno(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/proximo-turno`, {
    method: 'POST',
  })
}

export function encerrarIniciativa(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/encerrar`, {
    method: 'POST',
  })
}

export function aplicarDescanso(mesaId: string, tipo: 'CURTO' | 'LONGO'): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/descanso`, {
    method: 'POST',
    body: { tipo },
  })
}

export function atacar(
  mesaId: string,
  input: {
    atorNome: string
    alvoTipo: 'MEMBRO' | 'COMBATENTE'
    alvoId: string
    nomeAtaque: string
    bonusAtaque: number
    formulaDano: string
    aplicarDano?: boolean
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/atacar`, {
    method: 'POST',
    body: input,
  })
}

export function createRecurso(
  mesaId: string,
  input: { membroId: string; nome: string; max: number; descanso: 'CURTO' | 'LONGO' },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/recursos`, {
    method: 'POST',
    body: input,
  })
}

export function updateRecurso(
  mesaId: string,
  recursoId: string,
  input: { delta?: number; atual?: number },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/recursos/${recursoId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteRecurso(mesaId: string, recursoId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/recursos/${recursoId}`, {
    method: 'DELETE',
  })
}

export function addMembroItem(
  mesaId: string,
  input: {
    membroId: string
    sheetId?: string
    nome?: string
    tipo?: string
    quantidade?: number
    equipado?: boolean
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/itens`, {
    method: 'POST',
    body: input,
  })
}

export function updateMembroItem(
  mesaId: string,
  itemId: string,
  input: { delta?: number; quantidade?: number; equipado?: boolean; sintonizado?: boolean },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/itens/${itemId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteMembroItem(mesaId: string, itemId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/itens/${itemId}`, {
    method: 'DELETE',
  })
}

export function addMembroMagia(
  mesaId: string,
  input: {
    membroId: string
    sheetId?: string
    nome?: string
    nivel?: number
    escola?: string
    preparada?: boolean
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/magias`, {
    method: 'POST',
    body: input,
  })
}

export function updateMembroMagia(
  mesaId: string,
  magiaId: string,
  input: { preparada?: boolean; lancar?: boolean },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/magias/${magiaId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteMembroMagia(mesaId: string, magiaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/magias/${magiaId}`, {
    method: 'DELETE',
  })
}

export function createMapa(
  mesaId: string,
  input: {
    nome: string
    presetId?: string | null
    larguraCols?: number
    alturaRows?: number
    escalaMetros?: number
    gridVisivel?: boolean
    gridOpacidade?: number
    ativar?: boolean
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas`, {
    method: 'POST',
    body: input,
  })
}

export function updateMapa(
  mesaId: string,
  mapaId: string,
  input: {
    nome?: string
    presetId?: string | null
    larguraCols?: number
    alturaRows?: number
    escalaMetros?: number
    gridVisivel?: boolean
    gridOpacidade?: number
    escuroAtivo?: boolean
    imagemOffsetX?: number
    imagemOffsetY?: number
    imagemEscala?: number
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function uploadMapaImagem(
  mesaId: string,
  mapaId: string,
  dataUrl: string,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`, {
    method: 'PUT',
    body: { dataUrl },
  })
}

export function ativarMapa(mesaId: string, mapaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/ativar`, {
    method: 'POST',
  })
}

export function deleteMapa(mesaId: string, mapaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}`, {
    method: 'DELETE',
  })
}

export function upsertMapaPosicao(
  mesaId: string,
  mapaId: string,
  combatenteId: string,
  input: { col: number; row: number; tamanho?: number; visivel?: boolean },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${combatenteId}`, {
    method: 'PUT',
    body: input,
  })
}

export function removeMapaPosicao(
  mesaId: string,
  mapaId: string,
  combatenteId: string,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/posicoes/${combatenteId}`, {
    method: 'DELETE',
  })
}

export function updateMembroPixelAvatar(
  mesaId: string,
  membroId: string,
  pixelAvatar: CharacterBuild,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/membros/${membroId}/pixel-avatar`, {
    method: 'PATCH',
    body: { pixelAvatar },
  })
}

export function updateMapaFog(
  mesaId: string,
  mapaId: string,
  input: {
    ativo?: boolean
    modo?: 'revelar' | 'ocultar' | 'cobrir_tudo' | 'revelar_tudo'
    celulas?: Array<{ col: number; row: number }>
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/fog`, {
    method: 'PATCH',
    body: input,
  })
}

export function createMapaPing(
  mesaId: string,
  mapaId: string,
  input: { col: number; row: number; cor?: string },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/ping`, {
    method: 'POST',
    body: input,
  })
}

export function createMapaArea(
  mesaId: string,
  mapaId: string,
  input: {
    tipo: 'circulo' | 'cone' | 'linha' | 'cubo'
    origemCol: number
    origemRow: number
    alvoCol: number
    alvoRow: number
    cor?: string
    label?: string
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/areas`, {
    method: 'POST',
    body: input,
  })
}

export function deleteMapaArea(
  mesaId: string,
  mapaId: string,
  areaId: string,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/areas/${areaId}`, {
    method: 'DELETE',
  })
}

export function createMapaObjeto(
  mesaId: string,
  mapaId: string,
  input: {
    tipo: MapaObjetoTipo
    col: number
    row: number
    nome?: string
    visivel?: boolean
    aberto?: boolean
    nota?: string
    raioLuz?: number
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos`, {
    method: 'POST',
    body: input,
  })
}

export function updateMapaObjeto(
  mesaId: string,
  mapaId: string,
  objetoId: string,
  input: {
    col?: number
    row?: number
    nome?: string
    visivel?: boolean
    aberto?: boolean
    nota?: string | null
    raioLuz?: number
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos/${objetoId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteMapaObjeto(
  mesaId: string,
  mapaId: string,
  objetoId: string,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/objetos/${objetoId}`, {
    method: 'DELETE',
  })
}

const mapImageCache = new Map<string, Promise<string>>()

export function fetchMapaCustomImageUrl(
  mesaId: string,
  mapaId: string,
  updatedAt: string,
): Promise<string> {
  const cacheKey = `${mapaId}:${updatedAt}`
  const cached = mapImageCache.get(cacheKey)
  if (cached) return cached

  const promise = (async () => {
    const token = getToken()
    const headers: Record<string, string> = {}
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    const res = await fetch(`${API_URL}/mesas/${mesaId}/ao-vivo/mapas/${mapaId}/imagem`, {
      headers,
    })
    if (!res.ok) {
      throw new Error('Não foi possível carregar a imagem do mapa')
    }
    const blob = await res.blob()
    return URL.createObjectURL(blob)
  })().catch((err) => {
    mapImageCache.delete(cacheKey)
    throw err
  })

  mapImageCache.set(cacheKey, promise)
  return promise
}

export function subscribeMesaAoVivo(mesaId: string, onUpdate: () => void): () => void {
  if (typeof EventSource === 'undefined') {
    return () => {}
  }
  const token = getToken()
  if (!token) {
    return () => {}
  }

  let closed = false
  let source: EventSource | null = null

  void apiFetch<{ ticket: string }>(`/mesas/${mesaId}/ao-vivo/stream-ticket`, { method: 'POST' })
    .then(({ ticket }) => {
      if (closed) return
      const url = `${API_URL}/mesas/${mesaId}/ao-vivo/stream?ticket=${encodeURIComponent(ticket)}`
      source = new EventSource(url)
      source.addEventListener('update', onUpdate)
    })
    .catch(() => {
      // Falha silenciosa ao abrir stream; o estado continua acessível via requisições normais
    })

  return () => {
    closed = true
    if (source) {
      source.removeEventListener('update', onUpdate)
      source.close()
    }
  }
}
