import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  courseNeededResponse,
  examResponse,
  studyPlanResponse,
  studyTipsResponse,
} from '@/test/fixtures/chatResponses'
import {
  EMPTY_MESSAGE_ERROR,
  MAX_MESSAGE_LENGTH,
  TOO_LONG_MESSAGE_ERROR,
} from '@/utils/validation'

vi.mock('@/services/chat.service', () => ({
  sendChatMessage: vi.fn(),
}))

import { MessageInput } from '@/components/chat/MessageInput'
import { sendChatMessage } from '@/services/chat.service'
import { useChatStore } from '@/store/chatStore'

const mockedSend = vi.mocked(sendChatMessage)

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('MessageInput', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().reset()
    mockedSend.mockResolvedValue(examResponse)
  })

  it('renders the welcome placeholder, hint, counter, and send button', () => {
    render(<MessageInput />)

    const textarea = screen.getByLabelText('Ask Exam Assistant')
    expect(textarea).toHaveAttribute(
      'placeholder',
      'Ask about an exam date, study tips, or a revision plan (e.g., CSC 301)...',
    )
    expect(
      screen.getByText('Click a card above or enter a course code to begin.'),
    ).toBeInTheDocument()
    expect(screen.getByText('0 / 500')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
  })

  it('updates the live counter and allows typing beyond the limit', () => {
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')
    const message = 'a'.repeat(MAX_MESSAGE_LENGTH + 1)

    fireEvent.change(textarea, { target: { value: message } })

    expect(textarea).toHaveValue(message)
    const counter = screen.getByText('501 / 500')
    expect(counter).toHaveClass('text-light-error')
    expect(screen.getByRole('alert')).toHaveTextContent(
      TOO_LONG_MESSAGE_ERROR,
    )
  })

  it('blocks empty and over-limit submissions with inline errors', async () => {
    const user = userEvent.setup()
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')
    const send = screen.getByRole('button', { name: 'Send' })

    await user.click(send)
    expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_MESSAGE_ERROR)
    expect(mockedSend).not.toHaveBeenCalled()
    expect(useChatStore.getState().messages).toHaveLength(0)

    fireEvent.change(textarea, {
      target: { value: 'a'.repeat(MAX_MESSAGE_LENGTH + 1) },
    })
    await user.click(send)
    expect(screen.getByRole('alert')).toHaveTextContent(
      TOO_LONG_MESSAGE_ERROR,
    )
    expect(mockedSend).not.toHaveBeenCalled()
  })

  it('clears the validation error once the draft becomes valid', async () => {
    const user = userEvent.setup()
    render(<MessageInput />)

    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Ask Exam Assistant'), 'hello')
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  it('submits a trimmed message, clears the draft, and resets the counter', async () => {
    const user = userEvent.setup()
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, '  When is SWE4206?  ')
    await user.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => {
      expect(mockedSend).toHaveBeenCalledWith('When is SWE4206?', undefined)
    })
    expect(textarea).toHaveValue('')
    expect(screen.getByText('0 / 500')).toBeInTheDocument()
  })

  it('sends on Enter and inserts a newline on Shift+Enter', async () => {
    const user = userEvent.setup()
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, 'line one{Shift>}{Enter}{/Shift}line two')
    expect(textarea).toHaveValue('line one\nline two')
    expect(mockedSend).not.toHaveBeenCalled()

    await user.type(textarea, '{Enter}')
    await waitFor(() => {
      expect(mockedSend).toHaveBeenCalledWith('line one\nline two', undefined)
    })
  })

  it('does not send while an IME composition is active', () => {
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')
    fireEvent.change(textarea, { target: { value: '你好' } })

    fireEvent.keyDown(textarea, { key: 'Enter', isComposing: true })

    expect(mockedSend).not.toHaveBeenCalled()
  })

  it('disables send and ignores duplicate submits while loading', async () => {
    const pending = deferred<typeof examResponse>()
    mockedSend.mockReturnValueOnce(pending.promise)
    const user = userEvent.setup()
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, 'When is SWE4206?{Enter}')

    const send = screen.getByRole('button', { name: 'Send' })
    expect(send).toBeDisabled()
    expect(mockedSend).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(textarea, { key: 'Enter' })
    expect(mockedSend).toHaveBeenCalledTimes(1)

    await act(async () => {
      pending.resolve(examResponse)
      await pending.promise
    })

    expect(send).toBeEnabled()
  })

  it('focuses the composer and places the caret at the end when a prompt is inserted', async () => {
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant') as HTMLTextAreaElement
    const starter = 'Create a study plan for '

    act(() => {
      useChatStore.getState().insertPrompt(starter, 'study_plan')
    })

    expect(textarea).toHaveValue(starter)
    expect(textarea).toHaveFocus()
    expect(textarea.selectionStart).toBe(starter.length)
    expect(textarea.selectionEnd).toBe(starter.length)
    expect(mockedSend).not.toHaveBeenCalled()
  })

  it('switches to the course-code prompt after course_needed', async () => {
    mockedSend.mockResolvedValueOnce(courseNeededResponse)
    const user = userEvent.setup()
    render(<MessageInput />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, 'Give me study tips{Enter}')

    await waitFor(() => {
      expect(useChatStore.getState().pendingIntent).toBe('study_tips')
    })
    expect(textarea).toHaveAttribute('placeholder', 'Enter course code...')
    expect(screen.getByText('Example: SWE4206')).toBeInTheDocument()
  })

  it('shows response-specific hints for exam, tips, and plan responses', () => {
    useChatStore.setState({
      messages: [
        { id: 'u1', role: 'user', content: 'When is SWE4206?' },
        {
          id: 'a1',
          role: 'assistant',
          status: 'complete',
          response: examResponse,
        },
      ],
    })
    const { rerender } = render(<MessageInput />)
    expect(
      screen.getByText(
        'Date, time, and venue are shown verbatim from the supplied timetable.',
      ),
    ).toBeInTheDocument()

    useChatStore.setState({
      messages: [
        { id: 'u1', role: 'user', content: 'tips' },
        {
          id: 'a1',
          role: 'assistant',
          status: 'complete',
          response: studyTipsResponse,
        },
      ],
    })
    rerender(<MessageInput />)
    expect(
      screen.getByText(
        'Study tips are generated from the assistant response for your course.',
      ),
    ).toBeInTheDocument()

    useChatStore.setState({
      messages: [
        { id: 'u1', role: 'user', content: 'plan' },
        {
          id: 'a1',
          role: 'assistant',
          status: 'complete',
          response: studyPlanResponse,
        },
      ],
    })
    rerender(<MessageInput />)
    expect(
      screen.getByText(
        'Revision plans are only generated for upcoming examinations.',
      ),
    ).toBeInTheDocument()
  })
})
