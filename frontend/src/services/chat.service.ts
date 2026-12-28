import { api } from '@/services/api'
import type {
  ChatResponse,
  Intent,
  SendChatRequest,
} from '@/types/chat.types'

export async function sendChatMessage(
  message: string,
  intent?: Intent,
): Promise<ChatResponse> {
  const payload: SendChatRequest = intent ? { message, intent } : { message }
  const { data } = await api.post<ChatResponse>('/api/chat', payload)
  return data
}
