import { create } from 'zustand'
import { sendChatMessage } from '@/services/chat.service'
import { getHealth } from '@/services/health.service'
import type {
  ChatResponse,
  HealthStatus,
  Intent,
} from '@/types/chat.types'
import { normalizeApiError, type NormalizedError } from '@/utils/errors'
import { validateMessage } from '@/utils/validation'

export interface UserEntry {
  id: string
  role: 'user'
  content: string
}

export interface RetryPayload {
  message: string
  intent?: Intent
}

export type AssistantEntry =
  | { id: string; role: 'assistant'; status: 'loading' }
  | {
      id: string
      role: 'assistant'
      status: 'complete'
      response: ChatResponse
    }
  | {
      id: string
      role: 'assistant'
      status: 'error'
      error: NormalizedError
      retry: RetryPayload
    }

export type ChatEntry = UserEntry | AssistantEntry

export type SendMessageResult =
  | { status: 'sent' }
  | { status: 'invalid'; error: string }
  | { status: 'ignored' }

export interface ChatDataState {
  messages: ChatEntry[]
  isLoading: boolean
  isRetrying: boolean
  pendingIntent: Intent | null
  selectedIntentHint: Intent | null
  health: HealthStatus
  draft: string
  focusToken: number
}

export interface ChatActions {
  sendMessage: (raw: string) => Promise<SendMessageResult>
  retryLast: () => Promise<void>
  checkHealth: () => Promise<void>
  setDraft: (value: string) => void
  insertPrompt: (text: string, intentHint?: Intent) => void
  setSelectedIntentHint: (intent: Intent | null) => void
  reset: () => void
}

export type ChatState = ChatDataState & ChatActions

export const initialChatState: ChatDataState = {
  messages: [],
  isLoading: false,
  isRetrying: false,
  pendingIntent: null,
  selectedIntentHint: null,
  health: 'checking',
  draft: '',
  focusToken: 0,
}

let nextEntryId = 0

function createEntryId(prefix: 'user' | 'assistant'): string {
  nextEntryId += 1
  return `${prefix}-${nextEntryId}`
}

function errorMayAffectHealth(error: NormalizedError): boolean {
  if (error.status === undefined) return true
  if (error.status >= 500) return true
  return error.code?.startsWith('MODEL_') ?? false
}

function refreshHealthIfRelevant(
  error: NormalizedError,
  checkHealth: () => Promise<void>,
) {
  if (errorMayAffectHealth(error)) {
    void checkHealth()
  }
}

export const useChatStore = create<ChatState>((set, get) => ({
  ...initialChatState,

  sendMessage: async (raw) => {
    if (get().isLoading) {
      return { status: 'ignored' }
    }

    const validation = validateMessage(raw)
    if (!validation.ok) {
      return { status: 'invalid', error: validation.error }
    }

    const message = validation.value
    const state = get()
    const intent = state.pendingIntent ?? state.selectedIntentHint ?? undefined
    const assistantId = createEntryId('assistant')
    const userEntry: UserEntry = {
      id: createEntryId('user'),
      role: 'user',
      content: message,
    }
    const loadingEntry: AssistantEntry = {
      id: assistantId,
      role: 'assistant',
      status: 'loading',
    }

    set({
      messages: [...state.messages, userEntry, loadingEntry],
      isLoading: true,
      isRetrying: false,
      selectedIntentHint: null,
    })

    try {
      const response = await sendChatMessage(message, intent)
      set((current) => ({
        messages: current.messages.map((entry) =>
          entry.id === assistantId
            ? {
                id: assistantId,
                role: 'assistant',
                status: 'complete',
                response,
              }
            : entry,
        ),
        isLoading: false,
        isRetrying: false,
        pendingIntent:
          response.type === 'course_needed' ? response.intent : null,
      }))
    } catch (error) {
      const normalized = normalizeApiError(error)
      const retry: RetryPayload = intent ? { message, intent } : { message }
      set((current) => ({
        messages: current.messages.map((entry) =>
          entry.id === assistantId
            ? {
                id: assistantId,
                role: 'assistant',
                status: 'error',
                error: normalized,
                retry,
              }
            : entry,
        ),
        isLoading: false,
        isRetrying: false,
      }))
      refreshHealthIfRelevant(normalized, get().checkHealth)
    }

    return { status: 'sent' }
  },

  retryLast: async () => {
    if (get().isLoading) return

    const errorEntry = [...get().messages]
      .reverse()
      .find(
        (entry): entry is Extract<AssistantEntry, { status: 'error' }> =>
          entry.role === 'assistant' && entry.status === 'error',
      )

    if (!errorEntry) return

    const { id: assistantId, retry } = errorEntry

    set((current) => ({
      messages: current.messages.map((entry) =>
        entry.id === assistantId
          ? { id: assistantId, role: 'assistant', status: 'loading' }
          : entry,
      ),
      isLoading: true,
      isRetrying: true,
      selectedIntentHint: null,
    }))

    try {
      const response = await sendChatMessage(retry.message, retry.intent)
      set((current) => ({
        messages: current.messages.map((entry) =>
          entry.id === assistantId
            ? {
                id: assistantId,
                role: 'assistant',
                status: 'complete',
                response,
              }
            : entry,
        ),
        isLoading: false,
        isRetrying: false,
        pendingIntent:
          response.type === 'course_needed' ? response.intent : null,
      }))
    } catch (error) {
      const normalized = normalizeApiError(error)
      set((current) => ({
        messages: current.messages.map((entry) =>
          entry.id === assistantId
            ? {
                id: assistantId,
                role: 'assistant',
                status: 'error',
                error: normalized,
                retry,
              }
            : entry,
        ),
        isLoading: false,
        isRetrying: false,
      }))
      refreshHealthIfRelevant(normalized, get().checkHealth)
    }
  },

  checkHealth: async () => {
    try {
      const status = await getHealth()
      set({ health: status })
    } catch {
      set({ health: 'offline' })
    }
  },

  setDraft: (value) => set({ draft: value }),

  insertPrompt: (text, intentHint) =>
    set((current) => ({
      draft: text,
      focusToken: current.focusToken + 1,
      selectedIntentHint: intentHint ?? current.selectedIntentHint,
    })),

  setSelectedIntentHint: (intent) => set({ selectedIntentHint: intent }),

  reset: () => set({ ...initialChatState }),
}))
