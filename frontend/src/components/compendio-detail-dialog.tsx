import { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type {
  AtaquePreset,
  ItemPreset,
  MagiaPreset,
  MonstroPreset,
  RecursoPreset,
} from '@/data/compendio-5e'
import {
  CONDICOES_5E_DETALHES,
  MAGIAS_DETALHES,
  MAESTRIAS_DETALHES,
  MONSTROS_DETALHES,
  RECURSOS_DETALHES,
  formatModifier,
  getNdMeta,
} from '@/data/compendio-5e-detalhes'
import { getItemDetalhes } from '@/data/compendio-itens-detalhes'
import { RPG_ILLUSTRATIONS, getRarityBadgeClass, inferRpgIllustration } from '@/data/rpg-card-illustrations'
import type { ClasseDetalhes } from '@/data/classes-5e-detalhes'
import { SUBCLASSES_DETALHES, type RacaDetalhes, type SubclasseDetalhes } from '@/data/subclasses-5e-detalhes'
import type {
  CocArmaPreset,
  CocOcupacaoPreset,
  CocPericiaPreset,
} from '@/data/compendio-coc7e'

export interface HabilidadeCompendioItem {
  nome: string
  origem: string
  nivel?: number
  descricao: string
}

export type CompendioSelectedItem =
  | { kind: 'monstro'; data: MonstroPreset }
  | { kind: 'magia'; data: MagiaPreset }
  | { kind: 'item'; data: ItemPreset }
  | { kind: 'recurso'; data: RecursoPreset }
  | { kind: 'ataque'; data: AtaquePreset }
  | { kind: 'condicao'; data: string }
  | { kind: 'raca'; data: RacaDetalhes }
  | { kind: 'classe'; data: ClasseDetalhes }
  | { kind: 'subclasse'; data: SubclasseDetalhes }
  | { kind: 'habilidade'; data: HabilidadeCompendioItem }
  | { kind: 'coc-ocupacao'; data: CocOcupacaoPreset }
  | { kind: 'coc-arma'; data: CocArmaPreset }
  | { kind: 'coc-pericia'; data: CocPericiaPreset }

function DetailBadge({
  children,
  variant = 'secondary',
  className = '',
}: {
  children: React.ReactNode
  variant?: 'secondary' | 'outline'
  className?: string
}) {
  const base =
    variant === 'outline'
      ? 'border border-border bg-background/70 text-foreground'
      : 'bg-secondary text-secondary-foreground'
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${base} ${className}`}>
      {children}
    </span>
  )
}

function getItemTitle(item: CompendioSelectedItem): string {
  return item.kind === 'condicao' ? item.data : item.data.nome
}

function buildPlainTextSummary(item: CompendioSelectedItem): string {
  switch (item.kind) {
    case 'monstro': {
      const m = item.data
      const det = MONSTROS_DETALHES[m.nome]
      const ndMeta = getNdMeta(m.nd)
      const lines = [
        `${m.nome} (ND ${m.nd} · ${ndMeta.xp} XP)`,
        m.tipo ?? '',
        `CA ${m.ca} · PV ${m.hpMax} · Iniciativa ${formatModifier(m.dex)}`,
      ]
      if (det) {
        lines.push(`Deslocamento: ${det.deslocamento}`)
        lines.push(
          `FOR ${det.atributos.for} (${formatModifier(det.atributos.for)}) | DES ${det.atributos.des} (${formatModifier(det.atributos.des)}) | CON ${det.atributos.con} (${formatModifier(det.atributos.con)}) | INT ${det.atributos.int} (${formatModifier(det.atributos.int)}) | SAB ${det.atributos.sab} (${formatModifier(det.atributos.sab)}) | CAR ${det.atributos.car} (${formatModifier(det.atributos.car)})`,
        )
        for (const a of det.acoes) lines.push(`${a.nome}: ${a.descricao}`)
      }
      return lines.filter(Boolean).join('\n')
    }
    case 'magia': {
      const mg = item.data
      const det = MAGIAS_DETALHES[mg.nome]
      const nivel = mg.nivel === 0 ? 'Truque' : `${mg.nivel}º Círculo`
      return [
        `${mg.nome} (${nivel} · ${mg.escola})`,
        mg.tempo ? `Tempo: ${mg.tempo}` : '',
        mg.alcance ? `Alcance: ${mg.alcance}` : '',
        mg.componentes ? `Componentes: ${mg.componentes}` : '',
        mg.duracao ? `Duração: ${mg.duracao}` : '',
        mg.classes ? `Classes: ${mg.classes}` : '',
        det?.descricao ?? '',
        det?.emNiveisSuperiores ? `Em níveis superiores: ${det.emNiveisSuperiores}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    }
    case 'item': {
      const it = item.data
      const det = getItemDetalhes(it)
      return [
        `${it.nome} (${it.tipo}${it.raridade ? ` · ${it.raridade}` : ''})`,
        det.sintonizacaoDetalhe ?? '',
        det.danoOuCura ? `Dano/Efeito: ${det.danoOuCura}` : '',
        det.cargas ? `Cargas: ${det.cargas}` : '',
        det.propriedades ? `Propriedades: ${det.propriedades}` : '',
        det.descricao,
      ]
        .filter(Boolean)
        .join('\n')
    }
    case 'recurso': {
      const r = item.data
      return `${r.nome} (Máx ${r.max} · Descanso ${r.descanso.toLowerCase()})\n${RECURSOS_DETALHES[r.nome]?.descricao ?? ''}`.trim()
    }
    case 'ataque': {
      const a = item.data
      const m = a.maestria ? MAESTRIAS_DETALHES[a.maestria] : ''
      return `${a.nome} (+${a.bonus} · Dano ${a.formula})${a.maestria ? `\nMaestria ${a.maestria}: ${m}` : ''}`
    }
    case 'condicao': {
      const det = CONDICOES_5E_DETALHES[item.data]
      return det ? `${item.data}: ${det.resumo}\n- ${det.efeitos.join('\n- ')}` : item.data
    }
    case 'coc-ocupacao': {
      const o = item.data
      return `${o.nome}\nPontos: ${o.pontos}\nCrédito: ${o.credito}\nPerícias: ${o.pericias}`
    }
    case 'coc-arma': {
      const w = item.data
      return `${w.nome} (${w.pericia})\nDano: ${w.dano} · Alcance: ${w.alcance} · Usos: ${w.usos} · Mun.: ${w.municao} · Defeito: ${w.defeito}`
    }
    case 'coc-pericia': {
      const s = item.data
      return `${s.nome} — Base ${s.baseLabel} (Bom ${Math.floor(s.base / 2)}% / Extremo ${Math.floor(s.base / 5)}%)`
    }
    case 'raca': {
      const r = item.data
      return `${r.nome} (${r.tamanho} · Desl. ${r.deslocamento})\n${r.resumo}\nTraços: ${r.tracos.join(', ')}`
    }
    case 'classe': {
      const c = item.data
      return [
        `${c.nome} (Dado de Vida ${c.dadoVida} · ${c.atributoPrincipal})`,
        c.resumo,
        ...c.habilidades.map((h) => `Nível ${h.nivel} — ${h.nome}: ${h.descricao}`),
      ].join('\n')
    }
    case 'subclasse': {
      const s = item.data
      return [
        `${s.nome} (${s.classe} · Nível ${s.nivelDesbloqueio} · ${s.papel})`,
        s.resumo,
        ...s.habilidades.map((h) => `Nível ${h.nivel} — ${h.nome}: ${h.descricao}`),
      ].join('\n')
    }
    case 'habilidade': {
      const h = item.data
      return `${h.nome} (${h.origem}${h.nivel ? ` · Nível ${h.nivel}` : ''})\n${h.descricao}`
    }
  }
}

export function CompendioDetailDialog({
  item,
  onClose,
}: {
  item: CompendioSelectedItem | null
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (item) {
      setCopied(false)
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal()
        } else {
          dialog.setAttribute('open', '')
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close()
      } else {
        dialog.removeAttribute('open')
      }
    }
  }, [item])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }

    let pressedOutside = false
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = outside(e)
    }
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        if (typeof dialog.close === 'function') dialog.close()
        else onClose()
      }
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [onClose])

  function handleDialogClose() {
    const dialog = dialogRef.current
    if (dialog) dialog.returnValue = ''
    onClose()
  }

  async function handleCopy() {
    if (!item || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary(item))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard permission denied or unavailable
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(92vw,42rem)] max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
    >
      {item && (
        <div className="flex flex-col">
          <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card/95 px-5 py-4 backdrop-blur">
            <div className="space-y-1">
              <h1 id={titleId} className="text-lg font-bold leading-tight">
                {getItemTitle(item)}
              </h1>
              {item.kind === 'monstro' && item.data.tipo && (
                <p className="text-xs italic text-muted-foreground">{item.data.tipo}</p>
              )}
              {item.kind === 'magia' && (
                <p className="text-xs text-muted-foreground">
                  {item.data.nivel === 0 ? 'Truque' : `${item.data.nivel}º Círculo`} · {item.data.escola}
                  {item.data.fonte ? ` · ${item.data.fonte}` : ''}
                </p>
              )}
              {item.kind === 'item' && (
                <p className="text-xs text-muted-foreground">
                  {item.data.tipo}
                  {item.data.raridade ? ` · ${item.data.raridade}` : ''}
                  {item.data.fonte ? ` · ${item.data.fonte}` : ''}
                </p>
              )}
              {item.kind === 'coc-arma' && (
                <p className="text-xs text-muted-foreground">
                  {item.data.pericia} · Era: {item.data.era}
                </p>
              )}
              {item.kind === 'raca' && (
                <p className="text-xs text-muted-foreground">
                  Raça · {item.data.tamanho} · Deslocamento {item.data.deslocamento}
                </p>
              )}
              {item.kind === 'classe' && (
                <p className="text-xs text-muted-foreground">
                  Classe · Dado de Vida {item.data.dadoVida} · {item.data.atributoPrincipal}
                </p>
              )}
              {item.kind === 'subclasse' && (
                <p className="text-xs text-muted-foreground">
                  Subclasse de {item.data.classe} · Nível {item.data.nivelDesbloqueio}+ · {item.data.papel}
                </p>
              )}
              {item.kind === 'habilidade' && (
                <p className="text-xs text-muted-foreground">
                  {item.data.origem}
                  {item.data.nivel ? ` · Nível ${item.data.nivel}` : ''}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCopy}
                aria-label="Copiar resumo"
              >
                {copied ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                autoFocus
                aria-label="Fechar detalhes"
                onClick={() => {
                  const dialog = dialogRef.current
                  if (dialog && typeof dialog.close === 'function') dialog.close()
                  else onClose()
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </header>

          <div className="space-y-4 p-5 text-sm">
            {item.kind === 'monstro' && <MonstroDetailBody monster={item.data} />}
            {item.kind === 'magia' && <MagiaDetailBody spell={item.data} />}
            {item.kind === 'item' && <ItemDetailBody item={item.data} />}
            {item.kind === 'recurso' && <RecursoDetailBody resource={item.data} />}
            {item.kind === 'ataque' && <AtaqueDetailBody attack={item.data} />}
            {item.kind === 'condicao' && <CondicaoDetailBody name={item.data} />}
            {item.kind === 'raca' && <RacaDetailBody race={item.data} />}
            {item.kind === 'classe' && <ClasseDetailBody cls={item.data} />}
            {item.kind === 'subclasse' && <SubclasseDetailBody sub={item.data} />}
            {item.kind === 'habilidade' && <HabilidadeDetailBody ability={item.data} />}
            {item.kind === 'coc-ocupacao' && <CocOcupacaoDetailBody occupation={item.data} />}
            {item.kind === 'coc-arma' && <CocArmaDetailBody weapon={item.data} />}
            {item.kind === 'coc-pericia' && <CocPericiaDetailBody skill={item.data} />}
          </div>
        </div>
      )}
    </dialog>
  )
}

function MonstroDetailBody({ monster }: { monster: MonstroPreset }) {
  const details = MONSTROS_DETALHES[monster.nome]
  const ndMeta = getNdMeta(monster.nd)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Classe de Armadura</div>
          <div className="text-base font-bold">{monster.ca}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Pontos de Vida</div>
          <div className="text-base font-bold">{monster.hpMax}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Iniciativa (DES)</div>
          <div className="text-base font-bold">
            {formatModifier(monster.dex)}{' '}
            <span className="text-xs font-normal text-muted-foreground">({monster.dex})</span>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Desafio (ND)</div>
          <div className="text-base font-bold">
            {monster.nd}{' '}
            <span className="text-xs font-normal text-muted-foreground">
              ({ndMeta.xp > 0 ? `${ndMeta.xp.toLocaleString('pt-BR')} XP` : '—'} · Prof +{ndMeta.prof})
            </span>
          </div>
        </div>
      </div>

      {details && (
        <>
          <div className="border-y border-primary/30 py-2 text-xs">
            <span className="font-semibold text-primary">Deslocamento:</span> {details.deslocamento}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {(
              [
                ['FOR', details.atributos.for],
                ['DES', details.atributos.des],
                ['CON', details.atributos.con],
                ['INT', details.atributos.int],
                ['SAB', details.atributos.sab],
                ['CAR', details.atributos.car],
              ] as const
            ).map(([label, val]) => (
              <div key={label} className="rounded-lg border border-border bg-background/60 p-2 text-center">
                <div className="text-[10px] font-bold uppercase text-muted-foreground">{label}</div>
                <div className="text-sm font-bold">{formatModifier(val)}</div>
                <div className="text-[11px] text-muted-foreground">{val}</div>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-xs">
            {details.salvaguardas && (
              <p>
                <span className="font-semibold">Salvaguardas:</span> {details.salvaguardas}
              </p>
            )}
            {details.pericias && (
              <p>
                <span className="font-semibold">Perícias:</span> {details.pericias}
              </p>
            )}
            {details.vulnerabilidades && (
              <p>
                <span className="font-semibold">Vulnerabilidades:</span> {details.vulnerabilidades}
              </p>
            )}
            {details.resistencias && (
              <p>
                <span className="font-semibold">Resistências:</span> {details.resistencias}
              </p>
            )}
            {details.imunidades && (
              <p>
                <span className="font-semibold">Imunidades:</span> {details.imunidades}
              </p>
            )}
            <p>
              <span className="font-semibold">Sentidos:</span> {details.sentidos}
            </p>
            <p>
              <span className="font-semibold">Idiomas:</span> {details.idiomas}
            </p>
          </div>

          {details.tracos && details.tracos.length > 0 && (
            <section className="space-y-2 border-t border-border pt-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Traços</h2>
              <div className="space-y-2">
                {details.tracos.map((t) => (
                  <p key={t.nome} className="text-xs leading-relaxed">
                    <span className="font-bold italic">{t.nome}.</span> {t.descricao}
                  </p>
                ))}
              </div>
            </section>
          )}

          {details.acoes && details.acoes.length > 0 && (
            <section className="space-y-2 border-t border-border pt-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Ações</h2>
              <div className="space-y-2">
                {details.acoes.map((a) => (
                  <p key={a.nome} className="text-xs leading-relaxed">
                    <span className="font-bold italic">{a.nome}.</span> {a.descricao}
                  </p>
                ))}
              </div>
            </section>
          )}

          {details.reacoes && details.reacoes.length > 0 && (
            <section className="space-y-2 border-t border-border pt-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Reações</h2>
              <div className="space-y-2">
                {details.reacoes.map((r) => (
                  <p key={r.nome} className="text-xs leading-relaxed">
                    <span className="font-bold italic">{r.nome}.</span> {r.descricao}
                  </p>
                ))}
              </div>
            </section>
          )}

          {details.acoesLendarias && details.acoesLendarias.length > 0 && (
            <section className="space-y-2 border-t border-border pt-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Ações Lendárias</h2>
              <div className="space-y-2">
                {details.acoesLendarias.map((a) => (
                  <p key={a.nome} className="text-xs leading-relaxed">
                    <span className="font-bold italic">{a.nome}.</span> {a.descricao}
                  </p>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function MagiaDetailBody({ spell }: { spell: MagiaPreset }) {
  const details = MAGIAS_DETALHES[spell.nome]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <DetailBadge>{spell.nivel === 0 ? 'Truque' : `${spell.nivel}º Círculo`}</DetailBadge>
        <DetailBadge variant="outline">{spell.escola}</DetailBadge>
        {spell.concentracao && <DetailBadge variant="outline">Concentração</DetailBadge>}
        {spell.ritual && <DetailBadge variant="outline">Ritual</DetailBadge>}
      </div>

      <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-muted-foreground">Tempo de Conjuração</dt>
          <dd>{spell.tempo ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Alcance</dt>
          <dd>{spell.alcance ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Componentes</dt>
          <dd>{spell.componentes ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Duração</dt>
          <dd>{spell.duracao ?? '—'}</dd>
        </div>
        {spell.classes && (
          <div className="sm:col-span-2">
            <dt className="font-semibold text-muted-foreground">Classes</dt>
            <dd>{spell.classes}</dd>
          </div>
        )}
      </dl>

      {details && (
        <div className="space-y-3 text-xs leading-relaxed">
          <p>{details.descricao}</p>
          {details.emNiveisSuperiores && (
            <p className="rounded-lg border border-border bg-muted/30 p-3">
              <span className="font-bold">
                {spell.nivel === 0 ? 'Aprimoramento de Truque: ' : 'Em Círculos Superiores: '}
              </span>
              {details.emNiveisSuperiores}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ItemDetailBody({ item }: { item: ItemPreset }) {
  const det = getItemDetalhes(item)
  const artKey = inferRpgIllustration({
    name: item.nome,
    kind: 'ITEM',
    typeOrSchool: item.tipo,
    description: det.descricao,
  })
  const art = RPG_ILLUSTRATIONS[artKey]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/20 p-3">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-gradient-to-b ${art.glowClass} ${art.accentClass}`}
        >
          {art.render('h-11 w-11')}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <DetailBadge>{item.tipo}</DetailBadge>
          {item.raridade && item.raridade !== 'Nenhum' && (
            <DetailBadge variant="outline" className={getRarityBadgeClass(item.raridade)}>
              {item.raridade}
            </DetailBadge>
          )}
          {(item.sintonizacao || det.sintonizacaoDetalhe) && (
            <DetailBadge variant="outline">{det.sintonizacaoDetalhe ?? 'Requer Sintonização'}</DetailBadge>
          )}
          <DetailBadge variant="outline">Qtd. padrão: {item.quantidade}</DetailBadge>
          {item.fonte && <DetailBadge variant="outline">{item.fonte}</DetailBadge>}
        </div>
      </div>

      {(det.danoOuCura || det.propriedades || det.cargas || det.peso || det.valor) && (
        <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs sm:grid-cols-2">
          {det.danoOuCura && (
            <div>
              <dt className="font-semibold text-muted-foreground">Dano / Cura</dt>
              <dd className="font-semibold">{det.danoOuCura}</dd>
            </div>
          )}
          {det.propriedades && (
            <div>
              <dt className="font-semibold text-muted-foreground">Propriedades</dt>
              <dd>{det.propriedades}</dd>
            </div>
          )}
          {det.cargas && (
            <div>
              <dt className="font-semibold text-muted-foreground">Cargas / Usos</dt>
              <dd>{det.cargas}</dd>
            </div>
          )}
          {det.valor && (
            <div>
              <dt className="font-semibold text-muted-foreground">Valor Estimado</dt>
              <dd>{det.valor}</dd>
            </div>
          )}
          {det.peso && (
            <div>
              <dt className="font-semibold text-muted-foreground">Peso</dt>
              <dd>{det.peso}</dd>
            </div>
          )}
        </dl>
      )}

      <section className="space-y-1.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Descrição</h2>
        <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
          {det.descricao}
        </p>
      </section>
    </div>
  )
}

function RecursoDetailBody({ resource }: { resource: RecursoPreset }) {
  const det = RECURSOS_DETALHES[resource.nome]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <DetailBadge>Máximo padrão: {resource.max}</DetailBadge>
        <DetailBadge variant="outline">Recupera em Descanso {resource.descanso.toLowerCase()}</DetailBadge>
        {resource.classe && <DetailBadge variant="outline">{resource.classe}</DetailBadge>}
        {resource.fonte && <DetailBadge variant="outline">{resource.fonte}</DetailBadge>}
      </div>
      <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
        {det?.descricao ?? 'Recurso de classe rastreável na ficha e na Mesa ao Vivo.'}
      </p>
    </div>
  )
}

function AtaqueDetailBody({ attack }: { attack: AtaquePreset }) {
  const masteryDesc = attack.maestria ? MAESTRIAS_DETALHES[attack.maestria] : undefined
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Bônus de Ataque</div>
          <div className="text-base font-bold">+{attack.bonus}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Fórmula de Dano</div>
          <div className="text-base font-bold">{attack.formula}</div>
        </div>
        {attack.maestria && (
          <div className="col-span-2 rounded-lg border border-border bg-muted/40 p-2.5 sm:col-span-1">
            <div className="text-[11px] font-medium uppercase text-muted-foreground">Maestria / Prop.</div>
            <div className="text-sm font-bold">{attack.maestria}</div>
          </div>
        )}
      </div>

      {masteryDesc && (
        <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
          <span className="font-bold">Efeito ({attack.maestria}): </span>
          {masteryDesc}
        </div>
      )}
    </div>
  )
}

function CondicaoDetailBody({ name }: { name: string }) {
  const det = CONDICOES_5E_DETALHES[name]
  if (!det) {
    return <p className="text-xs text-muted-foreground">Condição de D&amp;D 5e / 2024.</p>
  }
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{det.resumo}</p>
      <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
        {det.efeitos.map((ef) => (
          <li key={ef}>{ef}</li>
        ))}
      </ul>
    </div>
  )
}

function CocOcupacaoDetailBody({ occupation }: { occupation: CocOcupacaoPreset }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-muted/40 p-3">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Pontos de Perícia</div>
          <div className="text-sm font-bold">{occupation.pontos}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-3">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Nível de Crédito</div>
          <div className="text-sm font-bold">{occupation.credito}</div>
        </div>
      </div>
      <div className="space-y-1.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Perícias da Ocupação</h2>
        <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
          {occupation.pericias}
        </p>
      </div>
    </div>
  )
}

function CocArmaDetailBody({ weapon }: { weapon: CocArmaPreset }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Dano</div>
          <div className="text-sm font-bold">{weapon.dano}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Alcance Base</div>
          <div className="text-sm font-bold">{weapon.alcance}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Usos / Rodada</div>
          <div className="text-sm font-bold">{weapon.usos}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Munição</div>
          <div className="text-sm font-bold">{weapon.municao}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Defeito</div>
          <div className="text-sm font-bold">{weapon.defeito}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Era</div>
          <div className="text-sm font-bold">{weapon.era}</div>
        </div>
      </div>
    </div>
  )
}

function CocPericiaDetailBody({ skill }: { skill: CocPericiaPreset }) {
  const bom = Math.floor(skill.base / 2)
  const extremo = Math.floor(skill.base / 5)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Regular (Base)</div>
          <div className="text-base font-bold">{skill.baseLabel}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Bom (1/2)</div>
          <div className="text-base font-bold">{bom}%</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Extremo (1/5)</div>
          <div className="text-base font-bold">{extremo}%</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {skill.incomum && <DetailBadge variant="outline">Perícia Incomum</DetailBadge>}
        {skill.moderna && <DetailBadge variant="outline">Era Moderna</DetailBadge>}
        {!skill.incomum && !skill.moderna && <DetailBadge variant="outline">Perícia Padrão (1920s / Moderna)</DetailBadge>}
      </div>
    </div>
  )
}

function RacaDetailBody({ race }: { race: RacaDetalhes }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Tamanho</div>
          <div className="text-sm font-bold">{race.tamanho}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-2.5">
          <div className="text-[11px] font-medium uppercase text-muted-foreground">Deslocamento</div>
          <div className="text-sm font-bold">{race.deslocamento}</div>
        </div>
      </div>

      <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
        {race.resumo}
      </p>

      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Traços &amp; Habilidades Raciais</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
          {race.tracos.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function ClasseDetailBody({ cls }: { cls: ClasseDetalhes }) {
  const subclasses = Object.values(SUBCLASSES_DETALHES).filter((s) => s.classe === cls.nome)

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-muted-foreground">Dado de Vida</dt>
          <dd className="font-semibold">{cls.dadoVida}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Atributo Principal</dt>
          <dd>{cls.atributoPrincipal}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Salvaguardas</dt>
          <dd>{cls.salvaguardas}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">Armaduras</dt>
          <dd>{cls.armaduras}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-semibold text-muted-foreground">Armas</dt>
          <dd>{cls.armas}</dd>
        </div>
      </dl>

      <p className="text-xs leading-relaxed">{cls.resumo}</p>

      <section className="space-y-2 border-t border-border pt-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Habilidades de Classe</h2>
        <div className="space-y-2">
          {cls.habilidades.map((h) => (
            <div key={h.nome} className="rounded-lg border border-border bg-muted/20 p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{h.nome}</span>
                <DetailBadge variant="outline">Nível {h.nivel}</DetailBadge>
              </div>
              <p className="mt-1 text-muted-foreground">{h.descricao}</p>
            </div>
          ))}
        </div>
      </section>

      {subclasses.length > 0 && (
        <section className="space-y-2 border-t border-border pt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
            Subclasses ({subclasses.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {subclasses.map((s) => (
              <DetailBadge key={s.nome} variant="outline">
                {s.nome}
              </DetailBadge>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function SubclasseDetailBody({ sub }: { sub: SubclasseDetalhes }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <DetailBadge>{sub.classe}</DetailBadge>
        <DetailBadge variant="outline">Desbloqueio: Nível {sub.nivelDesbloqueio}</DetailBadge>
        <DetailBadge variant="outline">{sub.papel}</DetailBadge>
      </div>

      <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
        {sub.resumo}
      </p>

      <section className="space-y-2 border-t border-border pt-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary">Habilidades da Subclasse</h2>
        <div className="space-y-2">
          {sub.habilidades.map((h) => (
            <div key={h.nome} className="rounded-lg border border-border bg-muted/20 p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{h.nome}</span>
                <DetailBadge variant="outline">Nível {h.nivel}</DetailBadge>
              </div>
              <p className="mt-1 text-muted-foreground">{h.descricao}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function HabilidadeDetailBody({ ability }: { ability: HabilidadeCompendioItem }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <DetailBadge>{ability.origem}</DetailBadge>
        {ability.nivel && <DetailBadge variant="outline">Nível {ability.nivel}</DetailBadge>}
      </div>
      <p className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
        {ability.descricao}
      </p>
    </div>
  )
}
