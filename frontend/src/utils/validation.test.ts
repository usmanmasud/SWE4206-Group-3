import { describe, expect, it } from 'vitest'
import {
  EMPTY_MESSAGE_ERROR,
  MAX_MESSAGE_LENGTH,
  TOO_LONG_MESSAGE_ERROR,
  isOverLimit,
  validateMessage,
} from '@/utils/validation'

describe('validateMessage', () => {
  it('rejects empty and whitespace-only messages', () => {
    expect(validateMessage('')).toEqual({
      ok: false,
      error: EMPTY_MESSAGE_ERROR,
    })
    expect(validateMessage('   \n\t ')).toEqual({
      ok: false,
      error: EMPTY_MESSAGE_ERROR,
    })
  })

  it('trims a valid message', () => {
    expect(validateMessage('  When is SWE4206?  ')).toEqual({
      ok: true,
      value: 'When is SWE4206?',
    })
  })

  it('accepts exactly 500 characters', () => {
    const message = 'a'.repeat(MAX_MESSAGE_LENGTH)
    expect(validateMessage(message)).toEqual({ ok: true, value: message })
    expect(isOverLimit(message)).toBe(false)
  })

  it('rejects messages longer than 500 characters', () => {
    const message = 'a'.repeat(MAX_MESSAGE_LENGTH + 1)
    expect(validateMessage(message)).toEqual({
      ok: false,
      error: TOO_LONG_MESSAGE_ERROR,
    })
    expect(isOverLimit(message)).toBe(true)
  })

  it('rejects over-limit raw input even when trimmed content is short', () => {
    const message = ` ${'a'.repeat(MAX_MESSAGE_LENGTH)} `
    expect(validateMessage(message)).toEqual({
      ok: false,
      error: TOO_LONG_MESSAGE_ERROR,
    })
  })

  it('reports empty before over-limit for whitespace-only long input', () => {
    expect(validateMessage(' '.repeat(MAX_MESSAGE_LENGTH + 1))).toEqual({
      ok: false,
      error: EMPTY_MESSAGE_ERROR,
    })
  })
})
