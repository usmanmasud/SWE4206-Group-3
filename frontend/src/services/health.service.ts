import { api } from '@/services/api'
import type { HealthResponse, HealthStatus } from '@/types/chat.types'

const HEALTH_TIMEOUT_MS = 5_000

export async function getHealth(): Promise<HealthStatus> {
  const { data } = await api.get<HealthResponse>('/api/health', {
    timeout: HEALTH_TIMEOUT_MS,
  })

  return data.model === 'ready' ? 'ready' : 'offline'
}
