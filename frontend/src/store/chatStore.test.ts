import type { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  courseNeededResponse,
  examResponse,
  studyTipsResponse,
} from '@/test/fixtures/chatResponses'
import { EMPTY_MESSAGE_ERROR } from '@/utils/validation'

vi.mock('@/services/chat.service', () => ({
  sendChatMessage: vi.fn(),
}))

vi.mock('@/services/health.service', () => ({
  getHealth: vi.fn(),
}))

import { sendChatMessage } from '@/services/chat.service'
import { getHealth } from '@/services/health.service'
import { useChatStore } from '@/store/chatStore'

const mockedSend = vi.mocked(sendChatMessage)
const mockedHealth = vi.mocked(getHealth)

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function apiError(status: number, code: string, message: string): AxiosError {
  return {
    isAxiosError: true,
    response: {
      status,
      statusText: '',
      headers: {},
      config: {},
      data: { error: { code, message } },
    },
  } as unknown as AxiosError
}

describe('useChatStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().reset()
    mockedHealth.mockResolvedValue('ready')
  })

  it('ignores invalid messages without calling the API', async () => {
    const result = await useChatStore.getState().sendMessage('   ')

    expect(result).toEqual({ status: 'invalid', error: EMPTY_MESSAGE_ERROR })
    expect(mockedSend).not.toHaveBeenCalled()
    expect(useChatStore.getState().messages).toEqual([])
  })

  it('adds the user message and loading entry, then stores the response', async () => {
    const pending = deferred<typeof examResponse>()
    mockedSend.mockReturnValue(pending.promise)

    const sendPromise = useChatStore
      .getState()
      .sendMessage('  When is SWE4206?  ')

    expect(useChatStore.getState().isLoading).toBe(true)
    expect(useChatStore.getState().messages).toMatchObject([
      { role: 'user', content: 'When is SWE4206?' },
      { role: 'assistant', status: 'loading' },
    ])
    expect(mockedSend).toHaveBeenCalledWith('When is SWE4206?', undefined)

    pending.resolve(examResponse)
    await sendPromise

    const state = useChatStore.getState()
    expect(state.isLoading).toBe(false)
    expect(state.pendingIntent).toBeNull()
    expect(state.messages[1]).toMatchObject({
      role: 'assistant',
      status: 'complete',
      response: examResponse,
    })
  })

  it('blocks concurrent sends while a request is loading', async () => {
    const pending = deferred<typeof examResponse>()
    mockedSend.mockReturnValue(pending.promise)

    const first = useChatStore.getState().sendMessage('first')
    const second = await useChatStore.getState().sendMessage('second')

    expect(second).toEqual({ status: 'ignored' })
    expect(mockedSend).toHaveBeenCalledTimes(1)
    expect(useChatStore.getState().messages).toHaveLength(2)

    pending.resolve(examResponse)
    await first
  })

  it('stores pending intent after course_needed and sends it with the next message', async () => {
    mockedSend.mockResolvedValueOnce(courseNeededResponse)
    await useChatStore
      .getState()
      .sendMessage('Give me study tips for SWE4206')
    expect(useChatStore.getState().pendingIntent).toBe('study_tips')

    mockedSend.mockResolvedValueOnce(studyTipsResponse)
    await useChatStore.getState().sendMessage('SWE4206')

    expect(mockedSend).toHaveBeenLastCalledWith('SWE4206', 'study_tips')
    expect(useChatStore.getState().pendingIntent).toBeNull()
  })

  it('uses and clears the quick-action intent hint', async () => {
    mockedSend.mockResolvedValue(studyTipsResponse)

    useChatStore.getState().insertPrompt('Give me study tips for ', 'study_tips')
    expect(useChatStore.getState().draft).toBe('Give me study tips for ')
    expect(useChatStore.getState().selectedIntentHint).toBe('study_tips')

    await useChatStore.getState().sendMessage('SWE4206')

    expect(mockedSend).toHaveBeenCalledWith('SWE4206', 'study_tips')
    expect(useChatStore.getState().selectedIntentHint).toBeNull()
  })

  it('prefers pending intent over the quick-action hint', async () => {
    mockedSend.mockResolvedValueOnce(courseNeededResponse)
    await useChatStore.getState().sendMessage('study tips')
    mockedSend.mockResolvedValueOnce(studyTipsResponse)

    useChatStore.getState().setSelectedIntentHint('study_plan')
    await useChatStore.getState().sendMessage('SWE4206')

    expect(mockedSend).toHaveBeenLastCalledWith('SWE4206', 'study_tips')
  })

  it('stores a normalized error on failure and retries without duplicating the user bubble', async () => {
    mockedSend.mockRejectedValueOnce(
      apiError(503, 'MODEL_UNAVAILABLE', 'The model is offline.'),
    )
    await useChatStore.getState().sendMessage('When is SWE4206?')

    const failedState = useChatStore.getState()
    expect(failedState.isLoading).toBe(false)
    expect(failedState.messages).toHaveLength(2)
    expect(failedState.messages[1]).toMatchObject({
      role: 'assistant',
      status: 'error',
      error: {
        title: 'Model currently unavailable',
        message: 'The model is offline.',
        code: 'MODEL_UNAVAILABLE',
        status: 503,
        retryable: true,
      },
      retry: { message: 'When is SWE4206?' },
    })
    expect(mockedHealth).toHaveBeenCalled()

    mockedSend.mockResolvedValueOnce(examResponse)
    await useChatStore.getState().retryLast()

    expect(mockedSend).toHaveBeenLastCalledWith('When is SWE4206?', undefined)
    expect(useChatStore.getState().messages).toHaveLength(2)
    expect(useChatStore.getState().messages[0]).toMatchObject({
      role: 'user',
      content: 'When is SWE4206?',
    })
    expect(useChatStore.getState().messages[1]).toMatchObject({
      role: 'assistant',
      status: 'complete',
      response: examResponse,
    })
    expect(useChatStore.getState().isLoading).toBe(false)
    expect(useChatStore.getState().isRetrying).toBe(false)
  })

  it('preserves the original intent when retrying', async () => {
    mockedSend.mockRejectedValueOnce(
      apiError(504, 'MODEL_TIMEOUT', 'The model timed out.'),
    )
    useChatStore.getState().setSelectedIntentHint('study_plan')
    await useChatStore.getState().sendMessage('SWE4206')

    mockedSend.mockResolvedValueOnce(courseNeededResponse)
    await useChatStore.getState().retryLast()

    expect(mockedSend).toHaveBeenLastCalledWith('SWE4206', 'study_plan')
  })

  it('does not refresh health for client validation errors', async () => {
    mockedSend.mockRejectedValueOnce(
      apiError(400, 'MESSAGE_TOO_LONG', 'Too long.'),
    )
    await useChatStore.getState().sendMessage('hello')

    expect(mockedHealth).not.toHaveBeenCalled()
  })

  it('does not retry when there is no error entry or a request is loading', async () => {
    await useChatStore.getState().retryLast()
    expect(mockedSend).not.toHaveBeenCalled()

    mockedSend.mockRejectedValueOnce(
      apiError(502, 'MODEL_BAD_RESPONSE', 'Bad response.'),
    )
    await useChatStore.getState().sendMessage('hello')

    const pending = deferred<typeof examResponse>()
    mockedSend.mockReturnValueOnce(pending.promise)
    const firstRetry = useChatStore.getState().retryLast()
    const secondRetry = useChatStore.getState().retryLast()
    await secondRetry

    expect(mockedSend).toHaveBeenCalledTimes(2)
    pending.resolve(examResponse)
    await firstRetry
  })

  it('checks health and maps ready or failures to status values', async () => {
    mockedHealth.mockResolvedValueOnce('ready')
    await useChatStore.getState().checkHealth()
    expect(useChatStore.getState().health).toBe('ready')

    mockedHealth.mockRejectedValueOnce(new Error('network down'))
    await useChatStore.getState().checkHealth()
    expect(useChatStore.getState().health).toBe('offline')
  })

  it('inserts a prompt into the draft, increments focus token, and never sends', () => {
    const before = useChatStore.getState().focusToken
    useChatStore.getState().insertPrompt('When is the exam for ', 'exam_lookup')

    expect(useChatStore.getState().draft).toBe('When is the exam for ')
    expect(useChatStore.getState().focusToken).toBe(before + 1)
    expect(useChatStore.getState().selectedIntentHint).toBe('exam_lookup')
    expect(mockedSend).not.toHaveBeenCalled()
  })
})
