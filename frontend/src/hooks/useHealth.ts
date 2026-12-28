import { useEffect } from 'react'
import { useChatStore } from '@/store/chatStore'

export const HEALTH_REFRESH_THROTTLE_MS = 30_000

export function useHealth() {
  const health = useChatStore((state) => state.health)
  const checkHealth = useChatStore((state) => state.checkHealth)

  useEffect(() => {
    let lastCheckAt = 0

    const runCheck = () => {
      lastCheckAt = Date.now()
      void checkHealth()
    }

    const refreshThrottled = () => {
      if (Date.now() - lastCheckAt < HEALTH_REFRESH_THROTTLE_MS) return
      runCheck()
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshThrottled()
      }
    }

    runCheck()
    window.addEventListener('focus', refreshThrottled)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('focus', refreshThrottled)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [checkHealth])

  return { health }
}
