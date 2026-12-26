import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AxiosError } from 'axios'
import {
  courseNeededResponse,
  examResponse,
  studyTipsResponse,
  swe4206Exam,
} from '@/test/fixtures/chatResponses'

vi.mock('@/services/chat.service', () => ({
  sendChatMessage: vi.fn(),
}))

vi.mock('@/services/health.service', () => ({
  getHealth: vi.fn(),
}))

import App from '@/App'
import { sendChatMessage } from '@/services/chat.service'
import { getHealth } from '@/services/health.service'
import { useChatStore } from '@/store/chatStore'

const mockedSend = vi.mocked(sendChatMessage)
const mockedHealth = vi.mocked(getHealth)

describe('App integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().reset()
    mockedHealth.mockResolvedValue('ready')
    mockedSend.mockResolvedValue(examResponse)
  })

  it('renders the shell, health badge, welcome view, and composer', async () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Exam Assistant' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('status', { name: 'Local AI Ready' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Your Exams, Made Easier.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Quick actions' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Ask Exam Assistant')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument()
  })

  it('inserts a quick-action starter, focuses the composer, and sends it with the intent', async () => {
    const user = userEvent.setup()
    mockedSend.mockResolvedValueOnce(studyTipsResponse)
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Study Tips/ }))

    const textarea = screen.getByLabelText('Ask Exam Assistant')
    expect(textarea).toHaveValue('Give me study tips for ')
    expect(textarea).toHaveFocus()
    expect(mockedSend).not.toHaveBeenCalled()

    await user.type(textarea, 'SWE4206')
    await user.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => {
      expect(mockedSend).toHaveBeenCalledWith(
        'Give me study tips for SWE4206',
        'study_tips',
      )
    })
    expect(
      await screen.findByText(swe4206Exam.title),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Your Exams, Made Easier.' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText('Give me study tips for SWE4206'),
    ).toBeInTheDocument()
  })

  it('preserves course_needed intent for the follow-up course code', async () => {
    const user = userEvent.setup()
    mockedSend
      .mockResolvedValueOnce(courseNeededResponse)
      .mockResolvedValueOnce(studyTipsResponse)
    render(<App />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, 'Give me study tips{Enter}')
    await waitFor(() => {
      expect(useChatStore.getState().pendingIntent).toBe('study_tips')
    })
    expect(textarea).toHaveAttribute('placeholder', 'Enter course code...')

    await user.type(textarea, 'SWE4206{Enter}')

    await waitFor(() => {
      expect(mockedSend).toHaveBeenLastCalledWith('SWE4206', 'study_tips')
    })
    expect(
      await screen.findByText(swe4206Exam.title),
    ).toBeInTheDocument()
    expect(useChatStore.getState().pendingIntent).toBeNull()
  })

  it('shows an error card and recovers through retry without duplicating the user message', async () => {
    const user = userEvent.setup()
    const error = {
      isAxiosError: true,
      response: {
        status: 503,
        statusText: '',
        headers: {},
        config: {},
        data: {
          error: {
            code: 'MODEL_UNAVAILABLE',
            message: 'The model is currently unavailable.',
          },
        },
      },
    } as unknown as AxiosError
    mockedSend.mockRejectedValueOnce(error)
    render(<App />)
    const textarea = screen.getByLabelText('Ask Exam Assistant')

    await user.type(textarea, 'When is SWE4206?{Enter}')

    expect(
      await screen.findByText('Model currently unavailable'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('The model is currently unavailable.'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('When is SWE4206?')).toHaveLength(1)

    mockedSend.mockResolvedValueOnce(examResponse)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByText(swe4206Exam.dateLabel),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Model currently unavailable'),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('When is SWE4206?')).toHaveLength(1)
    await waitFor(() => {
      expect(mockedHealth.mock.calls.length).toBeGreaterThanOrEqual(2)
    })
  })
})
