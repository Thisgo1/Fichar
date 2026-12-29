import { forwardRef, useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export const PasswordInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function PasswordInput({ className, ...props }, ref) {
    const [visible, setVisible] = useState(false)

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          className={cn('pr-10', className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
          tabIndex={-1}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    )
  },
)

function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3
  label: string
  colorClass: string
} {
  if (!password) {
    return { score: 0, label: '', colorClass: '' }
  }
  let points = 0
  if (password.length >= 6) points++
  if (password.length >= 10) points++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points++
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) points++

  if (password.length < 6 || points <= 1) {
    return { score: 1, label: 'Fraca', colorClass: 'bg-destructive' }
  }
  if (points <= 3) {
    return { score: 2, label: 'Razoável', colorClass: 'bg-amber-500' }
  }
  return { score: 3, label: 'Forte', colorClass: 'bg-emerald-500' }
}

export function PasswordStrengthIndicator({ password }: { password: string }) {
  if (!password) return null
  const { score, label, colorClass } = getPasswordStrength(password)

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-3 gap-1">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={cn(
              'h-1.5 rounded-full transition-colors',
              score >= step ? colorClass : 'bg-muted',
            )}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Força da senha: {label}</p>
    </div>
  )
}
