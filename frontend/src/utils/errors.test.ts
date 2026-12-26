import type { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { normalizeApiError } from '@/utils/errors'

function axiosError({
  status,
  data,
  code,
}: {
  status?: number
  data?: unknown
  code?: string
}): AxiosError {
  return {
    isAxiosError: true,
    code,
    response:
      status === undefined
        ? undefined
        : {
            status,
            statusText: '',
            headers: {},
            config: {},
            data,
          },
  } as unknown as AxiosError
}

describe('normalizeApiError', () => {
  it('uses backend error code and message for model failures', () => {
    const result = normalizeApiError(
      axiosError({
        status: 503,
        data: {
          error: {
            code: 'MODEL_UNAVAILABLE',
            message:
              'The local AI assistant could not process your request right now.',
          },
        },
      }),
    )

    expect(result).toEqual({
      title: 'Model currently unavailable',
      message:
        'The local AI assistant could not process your request right now.',
      code: 'MODEL_UNAVAILABLE',
      status: 503,
      retryable: true,
    })
  })

  it('treats 400 validation errors as non-retryable', () => {
    const result = normalizeApiError(
      axiosError({
        status: 400,
        data: {
          error: {
            code: 'MESSAGE_TOO_LONG',
            message:
              'Your message is too long. Please keep it to 500 characters or fewer.',
          },
        },
      }),
    )

    expect(result.title).toBe('Could not send your message')
    expect(result.code).toBe('MESSAGE_TOO_LONG')
    expect(result.message).toContain('500 characters')
    expect(result.retryable).toBe(false)
  })

  it('handles network failures with no response', () => {
    const result = normalizeApiError(axiosError({ code: 'ERR_NETWORK' }))

    expect(result.title).toBe('Could not reach the assistant')
    expect(result.retryable).toBe(true)
    expect(result.message).toContain('backend is running')
  })

  it('handles client timeouts', () => {
    const result = normalizeApiError(axiosError({ code: 'ECONNABORTED' }))

    expect(result.title).toBe('The assistant took too long to answer')
    expect(result.retryable).toBe(true)
  })

  it('falls back to a generic retryable error for unknown failures', () => {
    const result = normalizeApiError(new Error('boom'))

    expect(result.title).toBe('Something went wrong')
    expect(result.message).toBe('Something went wrong. Please try again.')
    expect(result.retryable).toBe(true)
  })
})
