import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/services/health.service', () => ({
  getHealth: vi.fn(),
}))

import { AppHeader, HealthBadge } from '@/components/layout/AppHeader'
import { getHealth } from '@/services/health.service'
import type { HealthStatus } from '@/types/chat.types'
import { useChatStore } from '@/store/chatStore'

const mockedHealth = vi.mocked(getHealth)

describe('AppHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().reset()
  })

  it('renders brand content and shows the checking status while health resolves', async () => {
    let resolveHealth!: (status: HealthStatus) => void
    mockedHealth.mockReturnValue(
      new Promise<HealthStatus>((resolve) => {
        resolveHealth = resolve
      }),
    )

    render(<AppHeader />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Exam Assistant' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: 'Checking local AI...' }),
    ).toBeInTheDocument()

    await act(async () => {
      resolveHealth('ready')
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(
        screen.getByRole('status', { name: 'Local AI Ready' }),
      ).toBeInTheDocument()
    })
  })

  it('shows offline status when the model is offline', async () => {
    mockedHealth.mockResolvedValue('offline')

    render(<AppHeader />)

    const badge = await screen.findByRole('status', {
      name: 'Local AI Offline',
    })
    expect(badge).toHaveClass('bg-warning-container')
  })

  it('treats failed health requests as offline', async () => {
    mockedHealth.mockRejectedValue(new Error('network down'))

    render(<AppHeader />)

    expect(
      await screen.findByRole('status', { name: 'Local AI Offline' }),
    ).toBeInTheDocument()
  })
})

describe('HealthBadge', () => {
  it('renders all badge variants with accessible labels', () => {
    const { rerender } = render(<HealthBadge health="ready" />)
    expect(
      screen.getByRole('status', { name: 'Local AI Ready' }),
    ).toBeInTheDocument()

    rerender(<HealthBadge health="offline" />)
    expect(
      screen.getByRole('status', { name: 'Local AI Offline' }),
    ).toBeInTheDocument()

    rerender(<HealthBadge health="checking" />)
    expect(
      screen.getByRole('status', { name: 'Checking local AI...' }),
    ).toBeInTheDocument()
  })
})
