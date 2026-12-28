import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AxiosError } from 'axios'
import { examResponse } from '@/test/fixtures/chatResponses'

vi.mock('@/services/chat.service', () => ({
  sendChatMessage: vi.fn(),
}))

vi.mock('@/services/health.service', () => ({
  getHealth: vi.fn(),
}))

import { ChatContainer } from '@/components/chat/ChatContainer'
import { sendChatMessage } from '@/services/chat.service'
import { useChatStore, type ChatEntry } from '@/store/chatStore'

const mockedSend = vi.mocked(sendChatMessage)

describe('ChatContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().reset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the welcome view on empty conversation and inserts quick-action prompts', async () => {
    const user = userEvent.setup()
    render(<ChatContainer />)

    expect(
      screen.getByRole('heading', { name: 'Your Exams, Made Easier.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Quick actions' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Study Tips/ }))

    expect(useChatStore.getState().draft).toBe('Give me study tips for ')
    expect(useChatStore.getState().selectedIntentHint).toBe('study_tips')
    expect(useChatStore.getState().focusToken).toBe(1)
    expect(useChatStore.getState().messages).toEqual([])
    expect(mockedSend).not.toHaveBeenCalled()
  })

  it('renders the conversation stream and loading indicator after the first message', () => {
    const messages: ChatEntry[] = [
      { id: 'u1', role: 'user', content: 'When is SWE4206?' },
      { id: 'a1', role: 'assistant', status: 'loading' },
    ]
    useChatStore.setState({ messages })

    render(<ChatContainer />)

    expect(
      screen.getByRole('region', { name: 'Conversation' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Your Exams, Made Easier.' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('When is SWE4206?')).toBeInTheDocument()
    expect(screen.getByText('Preparing your answer...')).toBeInTheDocument()
  })

  it('retries a failed request without duplicating the user message', async () => {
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
            message: 'The model is offline.',
          },
        },
      },
    } as unknown as AxiosError

    mockedSend.mockRejectedValueOnce(error)
    render(<ChatContainer />)

    await act(async () => {
      await useChatStore.getState().sendMessage('When is SWE4206?')
    })

    expect(
      await screen.findByText('Model currently unavailable'),
    ).toBeInTheDocument()
    expect(screen.getByText('The model is offline.')).toBeInTheDocument()
    expect(screen.getAllByText('When is SWE4206?')).toHaveLength(1)

    mockedSend.mockResolvedValueOnce(examResponse)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => {
      expect(
        screen.getByText(
          'Open-Source Software Development and Applications',
        ),
      ).toBeInTheDocument()
    })
    expect(
      screen.queryByText('Model currently unavailable'),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('When is SWE4206?')).toHaveLength(1)
    expect(mockedSend).toHaveBeenLastCalledWith('When is SWE4206?', undefined)
  })

  it('scrolls to the newest entry when messages change', () => {
    const scrollIntoView = vi.fn()
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })

    useChatStore.setState({
      messages: [{ id: 'u1', role: 'user', content: 'First message' }],
    })
    render(<ChatContainer />)

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'end',
    })

    act(() => {
      useChatStore.setState({
        messages: [
          { id: 'u1', role: 'user', content: 'First message' },
          { id: 'a1', role: 'assistant', status: 'loading' },
        ],
      })
    })

    expect(scrollIntoView).toHaveBeenCalledTimes(2)
  })

  it('uses instant scrolling when reduced motion is preferred', () => {
    const scrollIntoView = vi.fn()
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    })

    useChatStore.setState({
      messages: [{ id: 'u1', role: 'user', content: 'First message' }],
    })
    render(<ChatContainer />)

    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: 'auto',
      block: 'end',
    })
  })
})
