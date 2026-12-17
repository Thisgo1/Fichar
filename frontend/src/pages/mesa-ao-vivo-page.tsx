import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  addMonstro,
  aplicarDanoCura,
  aplicarDescanso,
  atacar,
  createRecurso,
  cycleDeathSave,
  deleteRecurso,
  editarIniciativa,
  encerrarIniciativa,
  getMesaAoVivo,
  proximoTurno,
  removeMonstro,
  rolarIniciativa,
  subscribeMesaAoVivo,
  toggleCondicao,
  toggleMonstroPosicionado,
  updateRecurso,
} from '../lib/mesa-ao-vivo-api'
import type { AcaoPadraoDto, CombatenteDto, MembroAoVivoDto, MesaAoVivoDto } from '../mesas/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const CONDICOES = ['Concentrando', 'Envenenado', 'Caído', 'Atordoado']

function hpBarColor(hp: number, hpMax: number): string {
  const pct = Math.round((hp / hpMax) * 100)
  if (pct < 35) return 'bg-destructive'
  if (pct < 65) return 'bg-amber-500'
  return 'bg-emerald-600'
}

function saudeTexto(hp: number, hpMax: number): string {
  if (hp <= 0) return 'Caído'
  const ratio = hp / hpMax
  if (ratio > 0.75) return 'Saudável'
  if (ratio > 0.35) return 'Ferido'
  return 'Crítico'
}

export function MesaAoVivoPage() {
  const { id } = useParams<{ id: string }>()
  const [mesa, setMesa] = useState<MesaAoVivoDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const [acaoAlvo, setAcaoAlvo] = useState<string>('')
  const [acaoTipo, setAcaoTipo] = useState<'dano' | 'cura' | 'hpTemp'>('dano')
  const [acaoValor, setAcaoValor] = useState<number>(5)
  const [acaoMotivo, setAcaoMotivo] = useState<string>('')

  const [atkAtor, setAtkAtor] = useState<string>('Thorin')
  const [atkAlvo, setAtkAlvo] = useState<string>('')
  const [atkNome, setAtkNome] = useState<string>('Ataque Corpo a Corpo')
  const [atkBonus, setAtkBonus] = useState<number>(5)
  const [atkFormula, setAtkFormula] = useState<string>('1d8+3')

  useEffect(() => {
    if (!id) return
    getMesaAoVivo(id)
      .then((data) => {
        setMesa(data)
        if (data.membros[0]) {
          setAcaoAlvo(`MEMBRO:${data.membros[0].id}`)
          setAtkAtor(data.membros[0].nome)
          setAtkAlvo(`MEMBRO:${data.membros[0].id}`)
        }
      })
      .catch(() => setError('Não foi possível carregar a mesa ao vivo.'))

    return subscribeMesaAoVivo(id, () => {
      getMesaAoVivo(id).then(setMesa).catch(() => {})
    })
  }, [id])

  async function runAction(fn: () => Promise<MesaAoVivoDto>): Promise<void> {
    setAviso(null)
    try {
      const updated = await fn()
      setMesa(updated)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao executar ação'
      setAviso(message)
    }
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>
  }

  if (!mesa) {
    return <p className="text-muted-foreground">Carregando mesa ao vivo...</p>
  }

  const isMestre = mesa.role === 'MESTRE'
  const combatenteAtual = mesa.combateAtivo ? mesa.iniciativa[mesa.turnoAtual] : undefined

  const alvosDisponiveis = [
    ...mesa.membros.map((m) => ({ key: `MEMBRO:${m.id}`, label: m.nome })),
    ...mesa.membros.flatMap((m) =>
      m.familiares.map((f) => ({ key: `COMBATENTE:${f.id}`, label: `🐾 ${f.nome}` })),
    ),
    ...mesa.monstros.map((g) => ({ key: `COMBATENTE:${g.id}`, label: `👹 ${g.nome}` })),
  ]

  function handleArbitrario(e: React.FormEvent): void {
    e.preventDefault()
    if (!id || !acaoAlvo) return
    const [alvoTipo, alvoId] = acaoAlvo.split(':') as ['MEMBRO' | 'COMBATENTE', string]
    runAction(() =>
      aplicarDanoCura(id, {
        alvoTipo,
        alvoId,
        tipo: acaoTipo,
        valor: Math.max(1, acaoValor || 1),
        ator: 'Mestre',
        motivo: acaoMotivo.trim() || null,
      }),
    )
    setAcaoMotivo('')
  }

  function handleAtacar(e: React.FormEvent): void {
    e.preventDefault()
    if (!id || !atkAlvo) return
    const [alvoTipo, alvoId] = atkAlvo.split(':') as ['MEMBRO' | 'COMBATENTE', string]
    runAction(() =>
      atacar(id, {
        atorNome: atkAtor.trim() || 'Mestre',
        alvoTipo,
        alvoId,
        nomeAtaque: atkNome.trim() || 'Ataque',
        bonusAtaque: atkBonus,
        formulaDano: atkFormula.trim() || '1d6',
        aplicarDano: true,
      }),
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{mesa.name} — Ao Vivo</h2>
          <p className="text-xs text-muted-foreground">
            {mesa.combateAtivo
              ? `Rodada ${mesa.rodada} · Vez de: ${combatenteAtual?.nome ?? '—'}`
              : 'Fora de combate'}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to={`/mesas/${mesa.id}`}>Voltar ao lobby</Link>
        </Button>
      </div>

      {isMestre && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3">
          <Button size="sm" variant="outline" onClick={() => runAction(() => rolarIniciativa(mesa.id))}>
            Rolar iniciativa
          </Button>
          <Button
            size="sm"
            disabled={!mesa.combateAtivo}
            onClick={() => runAction(() => proximoTurno(mesa.id))}
          >
            Próximo turno ▶
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!mesa.combateAtivo}
            onClick={() => runAction(() => encerrarIniciativa(mesa.id))}
          >
            Encerrar iniciativa
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => runAction(() => aplicarDescanso(mesa.id, 'CURTO'))}
          >
            Descanso curto
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => runAction(() => aplicarDescanso(mesa.id, 'LONGO'))}
          >
            Descanso longo
          </Button>
        </div>
      )}

      {aviso && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          <span>{aviso}</span>
          <Button size="sm" variant="ghost" onClick={() => setAviso(null)}>
            Fechar
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Participantes</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {mesa.membros.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum participante na mesa.</p>
              ) : (
                mesa.membros.map((m) => (
                  <div key={m.id} className="flex flex-col gap-2">
                    <MembroCard
                      membro={m}
                      isTurn={combatenteAtual?.membroId === m.id && combatenteAtual?.tipo === 'MEMBRO'}
                      isMestre={isMestre}
                      onDanoCura={(tipo, valor) =>
                        runAction(() =>
                          aplicarDanoCura(mesa.id, {
                            alvoTipo: 'MEMBRO',
                            alvoId: m.id,
                            tipo,
                            valor,
                            ator: 'Mestre',
                          }),
                        )
                      }
                      onToggleCondicao={(condicao) =>
                        runAction(() =>
                          toggleCondicao(mesa.id, {
                            alvoTipo: 'MEMBRO',
                            alvoId: m.id,
                            condicao,
                          }),
                        )
                      }
                      onDeathSave={(campo) =>
                        runAction(() => cycleDeathSave(mesa.id, { membroId: m.id, campo }))
                      }
                      onCreateRecurso={(nome, max, descanso) =>
                        runAction(() => createRecurso(mesa.id, { membroId: m.id, nome, max, descanso }))
                      }
                      onUpdateRecurso={(recursoId, delta) =>
                        runAction(() => updateRecurso(mesa.id, recursoId, { delta }))
                      }
                      onDeleteRecurso={(recursoId) =>
                        runAction(() => deleteRecurso(mesa.id, recursoId))
                      }
                      onQuickAttack={(acao) => {
                        setAtkAtor(m.nome)
                        setAtkNome(acao.nome)
                        setAtkBonus(acao.bonusAtaque)
                        setAtkFormula(acao.formulaDano)
                      }}
                    />
                    {m.familiares.map((f) => (
                      <div key={f.id} className="ml-6 border-l-2 pl-3">
                        <CombatenteCard
                          combatente={f}
                          prefix="🐾 "
                          isTurn={combatenteAtual?.id === f.id}
                          isMestre={isMestre}
                          onDanoCura={(tipo, valor) =>
                            runAction(() =>
                              aplicarDanoCura(mesa.id, {
                                alvoTipo: 'COMBATENTE',
                                alvoId: f.id,
                                tipo,
                                valor,
                                ator: 'Mestre',
                              }),
                            )
                          }
                          onToggleCondicao={(condicao) =>
                            runAction(() =>
                              toggleCondicao(mesa.id, {
                                alvoTipo: 'COMBATENTE',
                                alvoId: f.id,
                                condicao,
                              }),
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {isMestre && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Rolagem de Ataque & Dano</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAtacar} className="flex flex-wrap items-end gap-2">
                  <label className="flex flex-col gap-1 text-xs">
                    Ator
                    <input
                      type="text"
                      className="w-28 rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={atkAtor}
                      onChange={(e) => setAtkAtor(e.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    Alvo
                    <select
                      aria-label="Alvo do ataque"
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={atkAlvo}
                      onChange={(e) => setAtkAlvo(e.target.value)}
                    >
                      {alvosDisponiveis.map((a) => (
                        <option key={a.key} value={a.key}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex min-w-32 flex-1 flex-col gap-1 text-xs">
                    Ataque
                    <input
                      type="text"
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={atkNome}
                      onChange={(e) => setAtkNome(e.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    Bônus
                    <input
                      type="number"
                      className="w-16 rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={atkBonus}
                      onChange={(e) => setAtkBonus(Number(e.target.value))}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    Dano
                    <input
                      type="text"
                      className="w-24 rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={atkFormula}
                      onChange={(e) => setAtkFormula(e.target.value)}
                    />
                  </label>
                  <Button type="submit" size="sm">
                    Rolar Ataque
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {isMestre && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Ação Arbitrária</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleArbitrario} className="flex flex-wrap items-end gap-2">
                  <label className="flex flex-col gap-1 text-xs">
                    Alvo
                    <select
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={acaoAlvo}
                      onChange={(e) => setAcaoAlvo(e.target.value)}
                    >
                      {alvosDisponiveis.map((a) => (
                        <option key={a.key} value={a.key}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    Tipo
                    <select
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={acaoTipo}
                      onChange={(e) => setAcaoTipo(e.target.value as 'dano' | 'cura' | 'hpTemp')}
                    >
                      <option value="dano">Dano</option>
                      <option value="cura">Cura</option>
                      <option value="hpTemp">HP Temp</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    Valor
                    <input
                      type="number"
                      min={1}
                      className="w-20 rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={acaoValor}
                      onChange={(e) => setAcaoValor(Number(e.target.value))}
                    />
                  </label>
                  <label className="flex min-w-36 flex-1 flex-col gap-1 text-xs">
                    Motivo
                    <input
                      type="text"
                      placeholder="ex.: Bola de Fogo"
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={acaoMotivo}
                      onChange={(e) => setAcaoMotivo(e.target.value)}
                    />
                  </label>
                  <Button type="submit" size="sm">
                    Aplicar
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {isMestre && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Bestiário do Mestre</CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      runAction(() => addMonstro(mesa.id, { nome: 'Ogro', hpMax: 59, ca: 11, dex: 8 }))
                    }
                  >
                    + Ogro
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      runAction(() => addMonstro(mesa.id, { nome: 'Goblin', hpMax: 7, ca: 15, dex: 14 }))
                    }
                  >
                    + Goblin
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {mesa.monstros.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum monstro adicionado ainda.</p>
                ) : (
                  mesa.monstros.map((g) => (
                    <CombatenteCard
                      key={g.id}
                      combatente={g}
                      prefix="👹 "
                      isTurn={combatenteAtual?.id === g.id}
                      isMestre={isMestre}
                      onDanoCura={(tipo, valor) =>
                        runAction(() =>
                          aplicarDanoCura(mesa.id, {
                            alvoTipo: 'COMBATENTE',
                            alvoId: g.id,
                            tipo,
                            valor,
                            ator: 'Mestre',
                          }),
                        )
                      }
                      onToggleCondicao={(condicao) =>
                        runAction(() =>
                          toggleCondicao(mesa.id, {
                            alvoTipo: 'COMBATENTE',
                            alvoId: g.id,
                            condicao,
                          }),
                        )
                      }
                      extraActions={
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              runAction(() => toggleMonstroPosicionado(mesa.id, g.id, !g.posicionado))
                            }
                          >
                            {g.posicionado ? 'Retirar de cena' : 'Posicionar'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => runAction(() => removeMonstro(mesa.id, g.id))}
                          >
                            Remover
                          </Button>
                        </div>
                      }
                    />
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Ordem de Iniciativa {mesa.combateAtivo ? `· Rodada ${mesa.rodada}` : ''}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!mesa.combateAtivo || mesa.iniciativa.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum combate ativo.</p>
              ) : (
                <ol className="flex flex-col gap-1.5">
                  {mesa.iniciativa.map((c, idx) => {
                    const isTurn = idx === mesa.turnoAtual
                    const statusTxt =
                      c.tipo === 'MONSTRO' && !isMestre
                        ? saudeTexto(c.hpAtual, c.hpMax)
                        : `${c.hpAtual}/${c.hpMax} PV`
                    return (
                      <li
                        key={c.id}
                        className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-sm ${
                          isTurn ? 'border-primary bg-primary/10 font-semibold' : ''
                        }`}
                      >
                        <span>
                          {isTurn ? '▶ ' : ''}
                          {c.tipo === 'MONSTRO' ? '👹 ' : c.tipo === 'FAMILIAR' ? '🐾 ' : ''}
                          {c.nome}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{statusTxt}</span>
                          {isMestre ? (
                            <input
                              type="number"
                              aria-label={`Iniciativa de ${c.nome}`}
                              className="w-14 rounded border bg-background px-1.5 py-0.5 text-center text-xs"
                              defaultValue={c.iniciativa}
                              onBlur={(e) => {
                                const val = Number(e.target.value)
                                if (val !== c.iniciativa) {
                                  runAction(() => editarIniciativa(mesa.id, c.id, val))
                                }
                              }}
                            />
                          ) : (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-xs">{c.iniciativa}</span>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Log da Mesa</CardTitle>
            </CardHeader>
            <CardContent>
              {mesa.eventos.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum evento registrado.</p>
              ) : (
                <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto text-xs">
                  {mesa.eventos.map((ev) => (
                    <li
                      key={ev.id}
                      className={
                        ev.tipo === 'dano'
                          ? 'text-destructive'
                          : ev.tipo === 'cura'
                            ? 'text-emerald-700'
                            : ev.tipo === 'alerta'
                              ? 'font-semibold text-amber-700'
                              : 'text-muted-foreground'
                      }
                    >
                      {ev.texto}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function MembroCard({
  membro,
  isTurn,
  isMestre,
  onDanoCura,
  onToggleCondicao,
  onDeathSave,
  onCreateRecurso,
  onUpdateRecurso,
  onDeleteRecurso,
  onQuickAttack,
}: {
  membro: MembroAoVivoDto
  isTurn: boolean
  isMestre: boolean
  onDanoCura: (tipo: 'dano' | 'cura' | 'hpTemp', valor: number) => void
  onToggleCondicao: (condicao: string) => void
  onDeathSave: (campo: 'sucessos' | 'falhas') => void
  onCreateRecurso: (nome: string, max: number, descanso: 'CURTO' | 'LONGO') => void
  onUpdateRecurso: (recursoId: string, delta: number) => void
  onDeleteRecurso: (recursoId: string) => void
  onQuickAttack: (acao: AcaoPadraoDto) => void
}) {
  const [recNome, setRecNome] = useState('')
  const [recMax, setRecMax] = useState(2)
  const [recDescanso, setRecDescanso] = useState<'CURTO' | 'LONGO'>('LONGO')
  const recursos = membro.recursos ?? []
  const itens = membro.itens ?? []
  const magias = membro.magias ?? []
  const acoesPadrao = membro.acoesPadrao ?? []
  const pct = Math.max(0, Math.min(100, Math.round((membro.hpAtual / membro.hpMax) * 100)))
  return (
    <div
      className={`flex flex-col gap-2 rounded-lg border p-3 ${
        isTurn ? 'border-primary ring-1 ring-primary' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold">{membro.nome}</span>
          {membro.ca !== null && (
            <span className="rounded bg-secondary px-1.5 py-0.5 text-xs">CA {membro.ca}</span>
          )}
          {membro.hpTemp > 0 && (
            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-xs text-sky-800">
              +{membro.hpTemp} Temp
            </span>
          )}
          {membro.hpAtual === 0 && (
            <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-xs font-semibold text-destructive">
              CAÍDO
            </span>
          )}
          {membro.condicoes.map((c) => (
            <button
              key={c}
              type="button"
              disabled={!isMestre}
              onClick={() => onToggleCondicao(c)}
              className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900"
            >
              {c}
              {isMestre ? ' ×' : ''}
            </button>
          ))}
        </div>
        <span className="text-sm font-medium tabular-nums">
          {membro.hpAtual}/{membro.hpMax} PV
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${hpBarColor(membro.hpAtual, membro.hpMax)}`} style={{ width: `${pct}%` }} />
      </div>

      {isMestre && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="outline" onClick={() => onDanoCura('dano', 1)}>
              −1
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDanoCura('dano', 5)}>
              −5
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDanoCura('cura', 5)}>
              +5
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDanoCura('hpTemp', 5)}>
              +5 Temp
            </Button>
          </div>
          <select
            aria-label={`Condições de ${membro.nome}`}
            className="rounded border bg-background px-2 py-1 text-xs"
            value=""
            onChange={(e) => {
              if (e.target.value) onToggleCondicao(e.target.value)
            }}
          >
            <option value="">+ condição</option>
            {CONDICOES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {membro.hpAtual === 0 && (
        <div className="flex items-center justify-between border-t pt-2 text-xs">
          <span>Testes contra a morte:</span>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={!isMestre}
              onClick={() => onDeathSave('sucessos')}
              className="underline"
            >
              Sucessos: {membro.deathSaves.sucessos}/3
            </button>
            <button
              type="button"
              disabled={!isMestre}
              onClick={() => onDeathSave('falhas')}
              className="underline"
            >
              Falhas: {membro.deathSaves.falhas}/3
            </button>
          </div>
        </div>
      )}

      {(recursos.length > 0 || isMestre) && (
        <div className="flex flex-col gap-1.5 border-t pt-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {recursos.map((r) => (
              <div key={r.id} className="flex items-center gap-1 rounded border bg-muted/40 px-2 py-0.5">
                <span className="font-medium">{r.nome}:</span>
                <span className="tabular-nums">
                  {r.atual}/{r.max}
                </span>
                <span className="text-[10px] text-muted-foreground">({r.descanso === 'CURTO' ? 'C' : 'L'})</span>
                {isMestre && (
                  <>
                    <button type="button" className="px-1 underline" onClick={() => onUpdateRecurso(r.id, -1)}>
                      −
                    </button>
                    <button type="button" className="px-1 underline" onClick={() => onUpdateRecurso(r.id, 1)}>
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={`Remover ${r.nome}`}
                      className="px-1 text-destructive"
                      onClick={() => onDeleteRecurso(r.id)}
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
          {isMestre && (
            <form
              className="flex flex-wrap items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault()
                if (!recNome.trim()) return
                onCreateRecurso(recNome.trim(), Math.max(1, recMax || 1), recDescanso)
                setRecNome('')
              }}
            >
              <input
                type="text"
                placeholder="+ recurso (ex.: Espaços 1º)"
                className="w-40 rounded border bg-background px-1.5 py-0.5 text-xs"
                value={recNome}
                onChange={(e) => setRecNome(e.target.value)}
              />
              <input
                type="number"
                min={1}
                max={99}
                className="w-12 rounded border bg-background px-1.5 py-0.5 text-xs"
                value={recMax}
                onChange={(e) => setRecMax(Number(e.target.value))}
              />
              <select
                className="rounded border bg-background px-1.5 py-0.5 text-xs"
                value={recDescanso}
                onChange={(e) => setRecDescanso(e.target.value as 'CURTO' | 'LONGO')}
              >
                <option value="CURTO">Desc. Curto</option>
                <option value="LONGO">Desc. Longo</option>
              </select>
              <Button type="submit" size="sm" variant="ghost">
                Adicionar
              </Button>
            </form>
          )}
        </div>
      )}

      {(acoesPadrao.length > 0 || itens.length > 0 || magias.length > 0 || membro.equipamentoTexto) && (
        <details className="border-t pt-2 text-xs">
          <summary className="cursor-pointer font-medium text-muted-foreground">
            Arsenal, Magias & Ataques ({itens.length} itens · {magias.length} magias)
          </summary>
          <div className="mt-2 flex flex-col gap-1.5">
            {isMestre && acoesPadrao.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {acoesPadrao.map((a) => (
                  <Button
                    key={a.nome}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onQuickAttack(a)}
                  >
                    ⚔️ {a.nome} ({a.bonusAtaque >= 0 ? `+${a.bonusAtaque}` : a.bonusAtaque} · {a.formulaDano})
                  </Button>
                ))}
              </div>
            )}
            {membro.equipamentoTexto && (
              <p className="text-muted-foreground">
                <strong>Equipamento:</strong> {membro.equipamentoTexto}
              </p>
            )}
            {itens.length > 0 && (
              <p>
                <strong>Itens:</strong> {itens.map((i) => `${i.nome}${i.tipo ? ` (${i.tipo})` : ''}`).join(', ')}
              </p>
            )}
            {magias.length > 0 && (
              <p>
                <strong>Magias:</strong> {magias.map((mg) => `${mg.nome} (${mg.nivel}º)`).join(', ')}
              </p>
            )}
          </div>
        </details>
      )}
    </div>
  )
}

function CombatenteCard({
  combatente,
  prefix,
  isTurn,
  isMestre,
  onDanoCura,
  onToggleCondicao,
  extraActions,
}: {
  combatente: CombatenteDto
  prefix: string
  isTurn: boolean
  isMestre: boolean
  onDanoCura: (tipo: 'dano' | 'cura' | 'hpTemp', valor: number) => void
  onToggleCondicao: (condicao: string) => void
  extraActions?: React.ReactNode
}) {
  const pct = Math.max(0, Math.min(100, Math.round((combatente.hpAtual / combatente.hpMax) * 100)))
  return (
    <div
      className={`flex flex-col gap-2 rounded-lg border p-3 ${
        isTurn ? 'border-primary ring-1 ring-primary' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold">
            {prefix}
            {combatente.nome}
          </span>
          {combatente.ca !== null && (
            <span className="rounded bg-secondary px-1.5 py-0.5 text-xs">CA {combatente.ca}</span>
          )}
          {combatente.hpAtual === 0 && (
            <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-xs font-semibold text-destructive">
              CAÍDO
            </span>
          )}
          {combatente.condicoes.map((c) => (
            <button
              key={c}
              type="button"
              disabled={!isMestre}
              onClick={() => onToggleCondicao(c)}
              className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900"
            >
              {c}
            </button>
          ))}
        </div>
        <span className="text-sm font-medium tabular-nums">
          {combatente.hpAtual}/{combatente.hpMax} PV
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full ${hpBarColor(combatente.hpAtual, combatente.hpMax)}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {isMestre && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="outline" onClick={() => onDanoCura('dano', 1)}>
              −1
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDanoCura('dano', 5)}>
              −5
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDanoCura('cura', 5)}>
              +5
            </Button>
          </div>
          {extraActions}
        </div>
      )}
    </div>
  )
}
