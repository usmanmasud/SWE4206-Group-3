import { beforeEach, describe, expect, it, vi } from 'vitest'
import { examResponse } from '@/test/fixtures/chatResponses'

vi.mock('@/services/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}))

import { api } from '@/services/api'
import { sendChatMessage } from '@/services/chat.service'
import { getHealth } from '@/services/health.service'

const mockedPost = vi.mocked(api.post)
const mockedGet = vi.mocked(api.get)

describe('sendChatMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('posts a message without intent when no intent is given', async () => {
    mockedPost.mockResolvedValue({ data: examResponse } as never)

    const result = await sendChatMessage('When is SWE4206?')

    expect(mockedPost).toHaveBeenCalledWith('/api/chat', {
      message: 'When is SWE4206?',
    })
    expect(result).toEqual(examResponse)
  })

  it('posts the pending intent when provided', async () => {
    mockedPost.mockResolvedValue({ data: examResponse } as never)

    await sendChatMessage('SWE4206', 'study_tips')

    expect(mockedPost).toHaveBeenCalledWith('/api/chat', {
      message: 'SWE4206',
      intent: 'study_tips',
    })
  })
})

describe('getHealth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns ready when the model is available', async () => {
    mockedGet.mockResolvedValue({
      data: { status: 'ok', model: 'ready' },
    } as never)

    await expect(getHealth()).resolves.toBe('ready')
    expect(mockedGet).toHaveBeenCalledWith('/api/health', { timeout: 5000 })
  })

  it('returns offline when the model is unavailable', async () => {
    mockedGet.mockResolvedValue({
      data: { status: 'ok', model: 'offline' },
    } as never)

    await expect(getHealth()).resolves.toBe('offline')
  })
})
