import { render, screen, act } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppShellSkeleton, CardGridSkeleton, LoadingStatus, SkeletonContainer } from './skeleton'

describe('Skeleton components', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('marca o container com aria-busy, inert e aria-hidden', () => {
    const { container } = render(
      <SkeletonContainer>
        <CardGridSkeleton count={2} showAvatar />
      </SkeletonContainer>,
    )

    const skeleton = container.querySelector('.skeleton')
    expect(skeleton).not.toBeNull()
    expect(skeleton).toHaveAttribute('aria-busy', 'true')
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton).toHaveAttribute('inert')
  })

  it('anuncia carregamento no LoadingStatus fora do container e limpa ao terminar', () => {
    vi.useFakeTimers()
    const { rerender } = render(<LoadingStatus loading={true} message="Carregando fichas..." />)

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('')

    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(status).toHaveTextContent('Carregando fichas...')

    rerender(<LoadingStatus loading={false} message="Carregando fichas..." />)
    expect(status).toHaveTextContent('')
  })

  it('renderiza AppShellSkeleton com região de status acessível', () => {
    vi.useFakeTimers()
    const { container } = render(<AppShellSkeleton />)

    act(() => {
      vi.advanceTimersByTime(100)
    })

    expect(screen.getByRole('status')).toHaveTextContent('Verificando sessão...')
    expect(container.querySelector('.skeleton[aria-busy="true"]')).not.toBeNull()
  })
})
