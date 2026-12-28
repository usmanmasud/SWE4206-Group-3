import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, CircleAlert } from 'lucide-react'
import { useChatStore } from '@/store/chatStore'
import type { ChatEntry } from '@/store/chatStore'
import type { ChatResponse, Intent } from '@/types/chat.types'
import { cn } from '@/utils/cn'
import {
  MAX_MESSAGE_LENGTH,
  TOO_LONG_MESSAGE_ERROR,
  isOverLimit,
  validateMessage,
} from '@/utils/validation'

interface ComposerCopy {
  placeholder: string
  hint: string
}

const WELCOME_COPY: ComposerCopy = {
  placeholder:
    'Ask about an exam date, study tips, or a revision plan (e.g., CSC 301)...',
  hint: 'Click a card above or enter a course code to begin.',
}

const COURSE_NEEDED_COPY: ComposerCopy = {
  placeholder: 'Enter course code...',
  hint: 'Example: SWE4206',
}

const DEFAULT_COPY: ComposerCopy = {
  placeholder: 'Ask another question...',
  hint: 'Only courses in the supplied examination data file can be answered.',
}

function getComposerCopy(
  messages: ChatEntry[],
  pendingIntent: Intent | null,
): ComposerCopy {
  if (pendingIntent) return COURSE_NEEDED_COPY
  if (messages.length === 0) return WELCOME_COPY

  const lastEntry = messages[messages.length - 1]
  if (lastEntry?.role === 'assistant' && lastEntry.status === 'error') {
    return DEFAULT_COPY
  }

  let lastResponse: ChatResponse | undefined
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const entry = messages[index]
    if (entry.role === 'assistant' && entry.status === 'complete') {
      lastResponse = entry.response
      break
    }
  }

  if (!lastResponse) return DEFAULT_COPY

  switch (lastResponse.type) {
    case 'exam':
      return {
        placeholder: 'Ask another question...',
        hint: 'Date, time, and venue are shown verbatim from the supplied timetable.',
      }
    case 'study_tips':
      return {
        placeholder: 'Ask another question...',
        hint: 'Study tips are generated from the assistant response for your course.',
      }
    case 'study_plan':
    case 'exam_passed':
    case 'exam_today':
      return {
        placeholder: 'Ask another question...',
        hint: 'Revision plans are only generated for upcoming examinations.',
      }
    default:
      return DEFAULT_COPY
  }
}

export function MessageInput() {
  const id = useId()
  const textareaId = `${id}-input`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  const draft = useChatStore((state) => state.draft)
  const focusToken = useChatStore((state) => state.focusToken)
  const isLoading = useChatStore((state) => state.isLoading)
  const pendingIntent = useChatStore((state) => state.pendingIntent)
  const messages = useChatStore((state) => state.messages)
  const setDraft = useChatStore((state) => state.setDraft)
  const sendMessage = useChatStore((state) => state.sendMessage)

  const [submitError, setSubmitError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const wasLoadingRef = useRef(false)

  const { placeholder, hint } = getComposerCopy(messages, pendingIntent)
  const overLimit = isOverLimit(draft)
  const draftValidation = validateMessage(draft)
  const error = overLimit
    ? TOO_LONG_MESSAGE_ERROR
    : submitError && !draftValidation.ok
      ? submitError
      : null

  useEffect(() => {
    if (focusToken === 0) return
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus()
    const end = textarea.value.length
    textarea.setSelectionRange(end, end)
  }, [focusToken])

  useEffect(() => {
    if (wasLoadingRef.current && !isLoading) {
      textareaRef.current?.focus()
    }
    wasLoadingRef.current = isLoading
  }, [isLoading])

  const submit = () => {
    if (isLoading) return

    const validation = validateMessage(draft)
    if (!validation.ok) {
      setSubmitError(validation.error)
      return
    }

    const raw = draft
    setSubmitError(null)
    setDraft('')
    void sendMessage(raw)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  const handleChange = (value: string) => {
    setDraft(value)
    setSubmitError(null)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  return (
    <div>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20"
      >
        <label htmlFor={textareaId} className="sr-only">
          Ask Exam Assistant
        </label>
        <textarea
          ref={textareaRef}
          id={textareaId}
          rows={2}
          value={draft}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-describedby={`${hintId} ${errorId}`}
          aria-invalid={error ? true : undefined}
          className="w-full resize-none border-0 bg-transparent p-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
        />

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-xs">
          <span
            id={hintId}
            className="font-body text-body-sm text-light-on-surface-variant"
          >
            {hint}
          </span>

          <div className="ml-auto flex items-center gap-gutter-md">
            <span
              className={cn(
                'font-mono text-mono-sm tabular-nums',
                overLimit
                  ? 'text-light-error'
                  : 'text-light-on-surface-variant',
              )}
            >
              {draft.length} / {MAX_MESSAGE_LENGTH}
            </span>
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>Send</span>
              <ArrowUp aria-hidden="true" className="size-[18px]" />
            </button>
          </div>
        </div>
      </form>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-gutter-xs flex items-center gap-gutter-xs font-body text-body-sm text-light-error"
        >
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        <span id={errorId} hidden />
      )}
    </div>
  )
}
