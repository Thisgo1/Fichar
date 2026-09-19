import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteSheet, listSheets } from '../lib/sheets-api'
import type { SheetDto } from '../sheets/types'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function summary(sheet: SheetDto): string {
  const { race, class: cls, level } = sheet.values as {
    race?: string
    class?: string
    level?: number
  }
  return [race, cls && `${cls} (nível ${level ?? '?'})`].filter(Boolean).join(' · ')
}

export function SheetsPage() {
  const [sheets, setSheets] = useState<SheetDto[] | null>(null)

  useEffect(() => {
    listSheets().then(setSheets)
  }, [])

  async function handleDelete(sheet: SheetDto): Promise<void> {
    if (!window.confirm(`Excluir a ficha "${sheet.name}"?`)) return
    await deleteSheet(sheet.id)
    setSheets(await listSheets())
  }

  if (sheets === null) {
    return <p className="text-muted-foreground">Carregando...</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Minhas fichas</h2>
        <Link to="/sheets/new" className={buttonVariants()}>
          Nova ficha
        </Link>
      </div>

      {sheets.length === 0 ? (
        <p className="text-muted-foreground">
          Nenhuma ficha ainda. Crie sua primeira ficha de personagem!
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sheets.map((sheet) => (
            <Card key={sheet.id}>
              <CardHeader>
                <CardTitle>{sheet.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">{summary(sheet) || 'Sem detalhes'}</p>
                <div className="flex gap-2">
                  <Link to={`/sheets/${sheet.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    Ver
                  </Link>
                  <Link to={`/sheets/${sheet.id}/edit`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    Editar
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(sheet)}>
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
