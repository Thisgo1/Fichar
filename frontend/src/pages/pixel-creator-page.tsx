import { Link } from 'react-router-dom'
import { ArrowLeft, Palette } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { PixelCharacterBuilder } from '@/components/pixel-character-builder'

export function PixelCreatorPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-none">Montador Pixel Art</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Protótipo estilo Picrew · Sprites 128×128 em camadas com itens do Compêndio
            </p>
          </div>
        </div>
        <Link to="/" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Voltar para Home
        </Link>
      </div>

      <PixelCharacterBuilder />
    </main>
  )
}
