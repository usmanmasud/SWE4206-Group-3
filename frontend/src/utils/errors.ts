import { isAxiosError } from 'axios'
import type { ApiErrorBody } from '@/types/chat.types'

export interface NormalizedError {
  title: string
  message: string
  code?: string
  status?: number
  retryable: boolean
}

const TITLES_BY_CODE: Record<string, string> = {
  MODEL_UNAVAILABLE: 'Model currently unavailable',
  MODEL_TIMEOUT: 'The assistant took too long to answer',
  MODEL_BAD_RESPONSE: 'The assistant could not answer',
  INTERNAL_ERROR: 'The assistant could not answer',
  NOT_FOUND: 'Service not found',
  INVALID_REQUEST: 'Could not send your message',
  EMPTY_MESSAGE: 'Could not send your message',
  MESSAGE_TOO_LONG: 'Could not send your message',
}

const FALLBACK_REQUEST_ERROR: NormalizedError = {
  title: 'Could not reach the assistant',
  message: 'The request could not be completed. Please try again.',
  retryable: true,
}

function isApiErrorBody(data: unknown): data is ApiErrorBody {
  if (typeof data !== 'object' || data === null) return false
  const error = (data as { error?: unknown }).error
  if (typeof error !== 'object' || error === null) return false
  const { code, message } = error as { code?: unknown; message?: unknown }
  return typeof code === 'string' && typeof message === 'string'
}

export function normalizeApiError(error: unknown): NormalizedError {
  if (isAxiosError(error)) {
    if (!error.response) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return {
          title: 'The assistant took too long to answer',
          message: 'The request timed out. Please try again.',
          retryable: true,
        }
      }

      return {
        title: 'Could not reach the assistant',
        message:
          'Check your connection and make sure the Exam Assistant backend is running, then try again.',
        retryable: true,
      }
    }

    const { status, data } = error.response

    if (isApiErrorBody(data)) {
      const { code, message } = data.error
      return {
        title: TITLES_BY_CODE[code] ?? 'Something went wrong',
        message,
        code,
        status,
        retryable: status >= 500,
      }
    }

    return {
      ...FALLBACK_REQUEST_ERROR,
      status,
      retryable: status >= 500,
    }
  }

  return {
    title: 'Something went wrong',
    message: 'Something went wrong. Please try again.',
    retryable: true,
  }
}
