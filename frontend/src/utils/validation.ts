export const MAX_MESSAGE_LENGTH = 500

export const EMPTY_MESSAGE_ERROR = 'Please enter a message.'
export const TOO_LONG_MESSAGE_ERROR =
  'Message must not exceed 500 characters.'

export type ValidationResult =
  | { ok: true; value: string }
  | { ok: false; error: string }

export function validateMessage(raw: string): ValidationResult {
  const trimmed = raw.trim()

  if (!trimmed) {
    return { ok: false, error: EMPTY_MESSAGE_ERROR }
  }

  // The backend checks the raw message length before trimming.
  if (raw.length > MAX_MESSAGE_LENGTH) {
    return { ok: false, error: TOO_LONG_MESSAGE_ERROR }
  }

  return { ok: true, value: trimmed }
}

export function isOverLimit(value: string): boolean {
  return value.length > MAX_MESSAGE_LENGTH
}
