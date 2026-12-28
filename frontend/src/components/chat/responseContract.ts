import type { ChatResponse } from '@/types/chat.types'

export interface ResponseRendererProps {
  response: ChatResponse
  onInsertPrompt: (text: string) => void
}

export interface ErrorCardProps {
  title: string
  message: string
  isRetrying?: boolean
  onRetry: () => void
}
