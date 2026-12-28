import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChatMessage } from '@/components/chat/ChatMessage'
import type { ChatEntry } from '@/store/chatStore'
import {
  chatResponseFixtures,
  courseNeededResponse,
  courseNotFoundResponse,
  examPassedResponse,
  examResponse,
  examTodayResponse,
  helpResponse,
  studyPlanResponse,
  studyTipsResponse,
  swe4206Exam,
} from '@/test/fixtures/chatResponses'

function renderAssistant(
  entry: ChatEntry,
  options: { isRetrying?: boolean; onRetry?: () => void; onInsertPrompt?: (text: string) => void } = {},
) {
  const onRetry = options.onRetry ?? vi.fn()
  const onInsertPrompt = options.onInsertPrompt ?? vi.fn()
  const result = render(
    <ChatMessage
      entry={entry}
      isRetrying={options.isRetrying ?? false}
      onRetry={onRetry}
      onInsertPrompt={onInsertPrompt}
    />,
  )
  return { ...result, onRetry, onInsertPrompt }
}

describe('ChatMessage', () => {
  it('renders a user message with its label and preserved whitespace', () => {
    renderAssistant({ id: 'u1', role: 'user', content: 'line one\nline two' })

    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText(/line one\s+line two/)).toHaveClass(
      'whitespace-pre-wrap',
    )
  })

  it('renders the loading state', () => {
    renderAssistant({ id: 'a1', role: 'assistant', status: 'loading' })

    expect(screen.getByText('Preparing your answer...')).toBeInTheDocument()
  })

  it('renders a complete response through the response boundary', () => {
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: examResponse,
    })

    expect(screen.getByText('Exam Assistant')).toBeInTheDocument()
    expect(
      screen.getByText(swe4206Exam.title),
    ).toBeInTheDocument()
    expect(screen.getByText(swe4206Exam.dateLabel)).toBeInTheDocument()
  })

  it('renders an error card and wires retry state and callback', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const errorEntry: ChatEntry = {
      id: 'a1',
      role: 'assistant',
      status: 'error',
      error: {
        title: 'Model currently unavailable',
        message: 'The local AI assistant is offline.',
        code: 'MODEL_UNAVAILABLE',
        status: 503,
        retryable: true,
      },
      retry: { message: 'When is SWE4206?' },
    }

    const { rerender } = renderAssistant(errorEntry, { onRetry })

    expect(
      screen.getByText('Model currently unavailable'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('The local AI assistant is offline.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Your question was not lost.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(
      <ChatMessage
        entry={errorEntry}
        isRetrying
        onRetry={onRetry}
        onInsertPrompt={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDisabled()
  })
})

describe('response types integration', () => {
  it('renders every backend response type', () => {
    for (const response of Object.values(chatResponseFixtures)) {
      const { unmount } = renderAssistant({
        id: 'a1',
        role: 'assistant',
        status: 'complete',
        response,
      })
      expect(document.body).toHaveTextContent(response.reply)
      unmount()
    }
  })

  it('renders help text verbatim', () => {
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: helpResponse,
    })
    expect(screen.getByText(helpResponse.reply)).toBeInTheDocument()
  })

  it('inserts the example course from course_needed without sending', async () => {
    const user = userEvent.setup()
    const onInsertPrompt = vi.fn()
    renderAssistant(
      {
        id: 'a1',
        role: 'assistant',
        status: 'complete',
        response: courseNeededResponse,
      },
      { onInsertPrompt },
    )

    expect(screen.getByText(courseNeededResponse.reply)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'SWE4206' }))
    expect(onInsertPrompt).toHaveBeenCalledWith('SWE4206')
  })

  it('renders course_not_found without fabricated exam facts', () => {
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: courseNotFoundResponse,
    })

    expect(
      screen.getByText('Course not found in examination data'),
    ).toBeInTheDocument()
    expect(screen.getByText('BIO1010')).toBeInTheDocument()
    expect(screen.getByText(courseNotFoundResponse.reply)).toBeInTheDocument()
    expect(screen.queryByText('Examination date')).not.toBeInTheDocument()
    expect(screen.queryByText('Venue')).not.toBeInTheDocument()
  })

  it('renders exam facts verbatim and hides raw metadata/topics', () => {
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: examResponse,
    })

    expect(screen.getByText('SWE4206')).toBeInTheDocument()
    expect(screen.getByText(swe4206Exam.title)).toBeInTheDocument()
    expect(screen.getByText(swe4206Exam.dateLabel)).toBeInTheDocument()
    expect(screen.getByText(swe4206Exam.time)).toBeInTheDocument()
    expect(screen.getByText(swe4206Exam.venue)).toBeInTheDocument()
    expect(screen.queryByText(swe4206Exam.date)).not.toBeInTheDocument()
    expect(
      screen.queryByText(swe4206Exam.topics[0]),
    ).not.toBeInTheDocument()
  })

  it('renders all study tips content and the note', () => {
    if (studyTipsResponse.type !== 'study_tips') {
      throw new Error('Expected study_tips fixture')
    }
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: studyTipsResponse,
    })

    expect(screen.getByText(studyTipsResponse.reply)).toBeInTheDocument()
    expect(screen.getByText(studyTipsResponse.exam.title)).toBeInTheDocument()
    for (const topic of studyTipsResponse.exam.topics) {
      expect(screen.getByText(topic)).toBeInTheDocument()
    }
    for (const item of studyTipsResponse.tips.preparation) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    for (const item of studyTipsResponse.tips.revision) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    expect(screen.getByText(studyTipsResponse.note)).toBeInTheDocument()
  })

  it('renders exactly the provided study plan days and all content', () => {
    if (studyPlanResponse.type !== 'study_plan') {
      throw new Error('Expected study_plan fixture')
    }
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: studyPlanResponse,
    })

    const { plan } = studyPlanResponse
    expect(screen.getByText(studyPlanResponse.reply)).toBeInTheDocument()
    expect(
      screen.getByText(`${plan.days.length}-day study schedule`),
    ).toBeInTheDocument()
    expect(screen.getByText('5 days remaining')).toBeInTheDocument()
    expect(screen.getAllByText(/^Day \d+$/)).toHaveLength(plan.days.length)
    expect(screen.getByText(studyPlanResponse.note)).toBeInTheDocument()

    for (const day of plan.days) {
      expect(screen.getByText(`Day ${day.day}`)).toBeInTheDocument()
      for (const topic of day.topics) {
        expect(screen.getAllByText(topic).length).toBeGreaterThanOrEqual(1)
      }
      for (const activity of day.activities) {
        expect(screen.getAllByText(activity).length).toBeGreaterThanOrEqual(1)
      }
    }
    expect(
      screen.getAllByText('Continuous integration & issue triage').length,
    ).toBeGreaterThanOrEqual(1)
  })

  it('renders exam_passed and inserts the study-tips prompt', async () => {
    const user = userEvent.setup()
    const onInsertPrompt = vi.fn()
    if (examPassedResponse.type !== 'exam_passed') {
      throw new Error('Expected exam_passed fixture')
    }
    renderAssistant(
      {
        id: 'a1',
        role: 'assistant',
        status: 'complete',
        response: examPassedResponse,
      },
      { onInsertPrompt },
    )

    expect(screen.getByText('Exam date has passed')).toBeInTheDocument()
    expect(screen.getByText(examPassedResponse.reply)).toBeInTheDocument()
    expect(
      screen.getByText('A revision plan cannot be created for a past exam.'),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Ask for SWE4206 study tips' }),
    )
    expect(onInsertPrompt).toHaveBeenCalledWith(
      'Give me study tips for SWE4206.',
    )
  })

  it('renders exam_today without a study-tips button', () => {
    renderAssistant({
      id: 'a1',
      role: 'assistant',
      status: 'complete',
      response: examTodayResponse,
    })

    expect(screen.getByText('Exam is today')).toBeInTheDocument()
    expect(screen.getByText(examTodayResponse.reply)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /study tips/i }),
    ).not.toBeInTheDocument()
  })
})
