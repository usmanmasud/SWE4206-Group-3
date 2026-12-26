import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuickActions } from '@/components/chat/QuickActions'
import { WelcomeSection } from '@/components/chat/WelcomeSection'
import { TypingIndicator } from '@/components/chat/TypingIndicator'

describe('WelcomeSection', () => {
  it('renders the welcome heading and supporting copy', () => {
    render(<WelcomeSection />)

    const region = screen.getByRole('region', {
      name: 'Your Exams, Made Easier.',
    })
    expect(region).toBeInTheDocument()
    expect(
      screen.getByText(
        'Ask about your exams, get study tips and create a revision plan.',
      ),
    ).toBeInTheDocument()
  })
})

describe('QuickActions', () => {
  it('renders all three quick actions and calls onSelect with starter and intent', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<QuickActions onSelect={onSelect} />)

    expect(
      screen.getByRole('group', { name: 'Quick actions' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Find an Exam/ }))
    expect(onSelect).toHaveBeenLastCalledWith(
      'When is the exam for ',
      'exam_lookup',
    )

    await user.click(screen.getByRole('button', { name: /Study Tips/ }))
    expect(onSelect).toHaveBeenLastCalledWith(
      'Give me study tips for ',
      'study_tips',
    )

    await user.click(screen.getByRole('button', { name: /Study Plan/ }))
    expect(onSelect).toHaveBeenLastCalledWith(
      'Create a study plan for ',
      'study_plan',
    )

    expect(onSelect).toHaveBeenCalledTimes(3)
    expect(
      screen.getByText('Check exam date, time and venue.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Get advice for your course.')).toBeInTheDocument()
    expect(
      screen.getByText('Build your revision schedule.'),
    ).toBeInTheDocument()
  })
})

describe('TypingIndicator', () => {
  it('announces that the assistant is preparing an answer', () => {
    const { container } = render(<TypingIndicator />)

    const liveRegion = screen.getByText('Preparing your answer...').closest(
      '[aria-live="polite"]',
    )
    expect(liveRegion).toBeInTheDocument()
    expect(screen.getByText('Exam Assistant')).toBeInTheDocument()
    expect(container.querySelectorAll('.animate-bounce')).toHaveLength(3)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
