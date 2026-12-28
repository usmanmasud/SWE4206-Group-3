import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/services/health.service', () => ({
  getHealth: vi.fn(),
}))

import { getHealth } from '@/services/health.service'
import {
  HEALTH_REFRESH_THROTTLE_MS,
  useHealth,
} from '@/hooks/useHealth'
import { useChatStore } from '@/store/chatStore'

const mockedHealth = vi.mocked(getHealth)

describe('useHealth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))
    useChatStore.getState().reset()
    mockedHealth.mockResolvedValue('ready')
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('checks health on mount and updates the store', async () => {
    const { result } = renderHook(() => useHealth())

    expect(result.current.health).toBe('checking')
    await act(async () => {
      await Promise.resolve()
    })

    expect(mockedHealth).toHaveBeenCalledTimes(1)
    expect(result.current.health).toBe('ready')
  })

  it('refreshes health on focus after the throttle window', async () => {
    renderHook(() => useHealth())
    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    expect(mockedHealth).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(HEALTH_REFRESH_THROTTLE_MS)
    mockedHealth.mockResolvedValueOnce('offline')
    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    await act(async () => {
      await Promise.resolve()
    })

    expect(mockedHealth).toHaveBeenCalledTimes(2)
    expect(useChatStore.getState().health).toBe('offline')
  })

  it('removes listeners on unmount', async () => {
    const { unmount } = renderHook(() => useHealth())
    await act(async () => {
      await Promise.resolve()
    })
    unmount()

    vi.advanceTimersByTime(HEALTH_REFRESH_THROTTLE_MS)
    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    expect(mockedHealth).toHaveBeenCalledTimes(1)
  })
})
