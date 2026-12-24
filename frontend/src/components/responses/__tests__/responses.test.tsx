import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  CourseNeededCard,
  CourseNotFoundCard,
  ErrorCard,
  ExamResultCard,
  ExamStatusCard,
  HelpMessage,
  ResponseRenderer,
  StudyPlanCard,
  StudyTipsCard,
} from '../index'
import {
  COURSE_NEEDED_RESPONSE,
  COURSE_NOT_FOUND_RESPONSE,
  CSC301_EXAM,
  EXAM_CSC301_RESPONSE,
  EXAM_PASSED_RESPONSE,
  EXAM_SWE4206_RESPONSE,
  EXAM_TODAY_RESPONSE,
  HELP_RESPONSE,
  STUDY_PLAN_RESPONSE,
  STUDY_TIPS_RESPONSE,
  SWE4206_EXAM,
} from './fixtures'

describe('ResponseRenderer', () => {
  it('routes all 8 ChatResponse types accurately', () => {
    const onInsertPrompt = vi.fn()
    const { rerender } = render(
      <ResponseRenderer
        response={HELP_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText(HELP_RESPONSE.reply)).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={COURSE_NEEDED_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText(COURSE_NEEDED_RESPONSE.reply)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'SWE4206' })).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={COURSE_NOT_FOUND_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(
      screen.getByText(COURSE_NOT_FOUND_RESPONSE.reply),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Course not found in examination data'),
    ).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={EXAM_SWE4206_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText(EXAM_SWE4206_RESPONSE.reply)).toBeInTheDocument()
    expect(screen.getByText('Timetable record')).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={STUDY_TIPS_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText(STUDY_TIPS_RESPONSE.reply)).toBeInTheDocument()
    expect(screen.getByText(STUDY_TIPS_RESPONSE.note)).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={STUDY_PLAN_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText(STUDY_PLAN_RESPONSE.reply)).toBeInTheDocument()
    expect(screen.getByText(STUDY_PLAN_RESPONSE.note)).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={EXAM_PASSED_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText('Exam date has passed')).toBeInTheDocument()
    expect(screen.getByText(EXAM_PASSED_RESPONSE.reply)).toBeInTheDocument()

    rerender(
      <ResponseRenderer
        response={EXAM_TODAY_RESPONSE}
        onInsertPrompt={onInsertPrompt}
      />,
    )
    expect(screen.getByText('Exam is today')).toBeInTheDocument()
    expect(screen.getByText(EXAM_TODAY_RESPONSE.reply)).toBeInTheDocument()
  })
})

describe('ExamResultCard', () => {
  it('renders SWE4206 fields verbatim and omits ISO date and topics', () => {
    const { container } = render(<ExamResultCard exam={SWE4206_EXAM} />)

    expect(screen.getByText('SWE4206')).toBeInTheDocument()
    expect(screen.getByText('Timetable record')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: SWE4206_EXAM.title }),
    ).toBeInTheDocument()
    expect(screen.getByText(SWE4206_EXAM.dateLabel)).toBeInTheDocument()
    expect(screen.getByText(SWE4206_EXAM.time)).toBeInTheDocument()
    expect(screen.getByText(SWE4206_EXAM.venue)).toBeInTheDocument()

    expect(screen.queryByText(SWE4206_EXAM.date)).not.toBeInTheDocument()
    for (const topic of SWE4206_EXAM.topics) {
      expect(screen.queryByText(topic)).not.toBeInTheDocument()
    }

    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('renders CSC301 en-dash time and comma-separated venue verbatim', () => {
    render(<ExamResultCard exam={EXAM_CSC301_RESPONSE.exam} />)

    expect(screen.getByText('CSC301')).toBeInTheDocument()
    expect(screen.getByText('09:00 AM – 12:00 PM')).toBeInTheDocument()
    expect(
      screen.getByText('Main Science Hall B, Room 204'),
    ).toBeInTheDocument()
    expect(screen.queryByText(CSC301_EXAM.date)).not.toBeInTheDocument()
  })
})

describe('StudyTipsCard', () => {
  it('renders course details, topics, preparation, revision, and note', () => {
    render(
      <StudyTipsCard
        exam={STUDY_TIPS_RESPONSE.exam}
        tips={STUDY_TIPS_RESPONSE.tips}
        note={STUDY_TIPS_RESPONSE.note}
      />,
    )

    expect(screen.getByText('Study tips')).toBeInTheDocument()
    expect(screen.getByText('SWE4206')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: SWE4206_EXAM.title }),
    ).toBeInTheDocument()

    for (const topic of SWE4206_EXAM.topics) {
      expect(screen.getByText(topic)).toBeInTheDocument()
    }
    for (const item of STUDY_TIPS_RESPONSE.tips.preparation) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    for (const item of STUDY_TIPS_RESPONSE.tips.revision) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    expect(screen.getByText(STUDY_TIPS_RESPONSE.note)).toBeInTheDocument()
    expect(screen.getAllByRole('list')).toHaveLength(3)
  })

  it('handles variable list lengths gracefully', () => {
    render(
      <StudyTipsCard
        exam={CSC301_EXAM}
        tips={{
          preparation: ['Single prep item'],
          revision: ['First revision item', 'Second revision item'],
        }}
        note="Short note"
      />,
    )

    expect(screen.getByText('Single prep item')).toBeInTheDocument()
    expect(screen.getByText('First revision item')).toBeInTheDocument()
    expect(screen.getByText('Second revision item')).toBeInTheDocument()
    expect(screen.getByText('Short note')).toBeInTheDocument()
  })
})

describe('StudyPlanCard', () => {
  it('renders exact number of days, multiple topics, final review, and note', () => {
    render(
      <StudyPlanCard
        exam={STUDY_PLAN_RESPONSE.exam}
        plan={STUDY_PLAN_RESPONSE.plan}
        note={STUDY_PLAN_RESPONSE.note}
      />,
    )

    expect(screen.getByText('Revision plan')).toBeInTheDocument()
    expect(screen.getByText('4-day study schedule')).toBeInTheDocument()
    expect(screen.getByText('4 days remaining')).toBeInTheDocument()
    expect(screen.getByText(CSC301_EXAM.dateLabel)).toBeInTheDocument()
    expect(screen.getByText(STUDY_PLAN_RESPONSE.note)).toBeInTheDocument()

    const scheduleList = screen.getByRole('list', {
      name: 'Daily revision schedule',
    })
    const dayItems = scheduleList.querySelectorAll(':scope > li')
    expect(dayItems).toHaveLength(STUDY_PLAN_RESPONSE.plan.days.length)

    for (const day of STUDY_PLAN_RESPONSE.plan.days) {
      expect(screen.getByText(`Day ${day.day}`)).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: day.title }),
      ).toBeInTheDocument()
    }

    const day1 = within(dayItems[0] as HTMLElement)
    expect(
      day1.getByText('Asymptotic notation & recurrences'),
    ).toBeInTheDocument()
    expect(
      day1.getByText('Trees, heaps & graph traversal'),
    ).toBeInTheDocument()
    expect(
      day1.getByText('Review Big-O bounds and Master Theorem examples.'),
    ).toBeInTheDocument()
    expect(
      day1.getByText('Draw BFS and DFS traversal trees.'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Final review' }),
    ).toBeInTheDocument()
  })

  it('uses singular label when 1 day remains', () => {
    render(
      <StudyPlanCard
        exam={SWE4206_EXAM}
        plan={{
          daysRemaining: 1,
          days: [
            {
              day: 1,
              date: '2027-01-14',
              title: 'Final review',
              topics: ['Open-source licensing & compliance'],
              activities: ['Review summary table.'],
            },
          ],
        }}
      />,
    )

    expect(screen.getByText('1 day remaining')).toBeInTheDocument()
    expect(screen.getByText('1-day study schedule')).toBeInTheDocument()
    const scheduleList = screen.getByRole('list', {
      name: 'Daily revision schedule',
    })
    expect(scheduleList.querySelectorAll(':scope > li')).toHaveLength(1)
  })
})

describe('CourseNeededCard', () => {
  it('calls onInsertPrompt with SWE4206 when example chip is clicked', async () => {
    const user = userEvent.setup()
    const onInsertPrompt = vi.fn()

    render(
      <CourseNeededCard
        reply={COURSE_NEEDED_RESPONSE.reply}
        onInsertPrompt={onInsertPrompt}
      />,
    )

    expect(screen.getByText(COURSE_NEEDED_RESPONSE.reply)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'SWE4206' }))
    expect(onInsertPrompt).toHaveBeenCalledTimes(1)
    expect(onInsertPrompt).toHaveBeenCalledWith('SWE4206')
  })
})

describe('CourseNotFoundCard', () => {
  it('shows course code, reply, and static guidance with no fabricated exam fields', () => {
    render(
      <CourseNotFoundCard
        courseCode={COURSE_NOT_FOUND_RESPONSE.courseCode}
        reply={COURSE_NOT_FOUND_RESPONSE.reply}
      />,
    )

    expect(
      screen.getByRole('heading', {
        name: 'Course not found in examination data',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('ZZZ9999')).toBeInTheDocument()
    expect(
      screen.getByText(COURSE_NOT_FOUND_RESPONSE.reply),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/Examination [Dd]ate/i),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/^Time$/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Venue$/i)).not.toBeInTheDocument()
  })
})

describe('ExamStatusCard', () => {
  it('renders passed variant with study tips prompt button', async () => {
    const user = userEvent.setup()
    const onInsertPrompt = vi.fn()

    render(
      <ExamStatusCard
        variant="passed"
        exam={EXAM_PASSED_RESPONSE.exam}
        reply={EXAM_PASSED_RESPONSE.reply}
        onInsertPrompt={onInsertPrompt}
      />,
    )

    expect(screen.getByText('Past examination')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Exam date has passed' }),
    ).toBeInTheDocument()
    expect(screen.getByText(EXAM_PASSED_RESPONSE.reply)).toBeInTheDocument()
    expect(
      screen.getByText('A revision plan cannot be created for a past exam.'),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Ask for SWE4206 study tips' }),
    )
    expect(onInsertPrompt).toHaveBeenCalledTimes(1)
    expect(onInsertPrompt).toHaveBeenCalledWith(
      'Give me study tips for SWE4206.',
    )
  })

  it('renders today variant without study tips button', () => {
    const onInsertPrompt = vi.fn()

    render(
      <ExamStatusCard
        variant="today"
        exam={EXAM_TODAY_RESPONSE.exam}
        reply={EXAM_TODAY_RESPONSE.reply}
        onInsertPrompt={onInsertPrompt}
      />,
    )

    expect(screen.getByText('Exam today')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Exam is today' }),
    ).toBeInTheDocument()
    expect(screen.getByText(EXAM_TODAY_RESPONSE.reply)).toBeInTheDocument()
    expect(
      screen.getByText('There are no days left to plan.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /study tips/i }),
    ).not.toBeInTheDocument()
  })
})

describe('HelpMessage', () => {
  it('renders the backend reply', () => {
    render(<HelpMessage reply={HELP_RESPONSE.reply} />)
    expect(screen.getByText(HELP_RESPONSE.reply)).toBeInTheDocument()
  })
})

describe('ErrorCard', () => {
  it('renders title, message, reassurance text, and handles retry clicks', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { container } = render(
      <ErrorCard
        title="Model unavailable"
        message="The local language model could not be reached. Please verify the service is running and retry."
        onRetry={onRetry}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Model unavailable' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/The local language model could not be reached/),
    ).toBeInTheDocument()
    expect(screen.getByText('Your question was not lost.')).toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Try again' })
    expect(button).toBeEnabled()
    await user.click(button)
    expect(onRetry).toHaveBeenCalledTimes(1)

    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('disables retry button while isRetrying is true', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    render(
      <ErrorCard
        title="Request timed out"
        message="The assistant took too long to respond."
        isRetrying
        onRetry={onRetry}
      />,
    )

    const button = screen.getByRole('button', { name: 'Try again' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await user.click(button)
    expect(onRetry).not.toHaveBeenCalled()
  })
})
