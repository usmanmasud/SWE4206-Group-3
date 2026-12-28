import { useChatStore } from '@/store/chatStore'

export function useChat() {
  const messages = useChatStore((state) => state.messages)
  const isLoading = useChatStore((state) => state.isLoading)
  const isRetrying = useChatStore((state) => state.isRetrying)
  const pendingIntent = useChatStore((state) => state.pendingIntent)
  const draft = useChatStore((state) => state.draft)
  const focusToken = useChatStore((state) => state.focusToken)
  const sendMessage = useChatStore((state) => state.sendMessage)
  const retryLast = useChatStore((state) => state.retryLast)
  const setDraft = useChatStore((state) => state.setDraft)
  const insertPrompt = useChatStore((state) => state.insertPrompt)

  return {
    messages,
    isLoading,
    isRetrying,
    pendingIntent,
    draft,
    focusToken,
    sendMessage,
    retryLast,
    setDraft,
    insertPrompt,
  }
}
