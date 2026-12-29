import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

const THEME_KEY = 'fichar_theme'

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    const saved = window.localStorage.getItem(THEME_KEY)
    return saved ? saved === 'dark' : true
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    window.localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      aria-label={dark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
      onClick={() => setDark((d) => !d)}
      className="fixed bottom-[4.5rem] right-3 z-50 rounded-full border-white/60 bg-white/80 shadow-lg backdrop-blur-md sm:bottom-4 sm:right-4 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100"
    >
      {dark ? <Sun className="size-3.5 text-amber-400" /> : <Moon className="size-3.5 text-indigo-600" />}
      {dark ? 'Claro' : 'Escuro'}
    </Button>
  )
}
