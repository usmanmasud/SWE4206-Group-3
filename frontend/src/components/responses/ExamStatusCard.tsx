import { BookOpen, CalendarX, History, Lightbulb } from 'lucide-react'
import type { ChatResponse } from '@/types/chat.types'

export type ExamStatusResponse = Extract<
  ChatResponse,
  { type: 'exam_passed' | 'exam_today' }
>

export interface ExamStatusCardProps {
  variant: 'passed' | 'today'
  exam: ExamStatusResponse['exam']
  reply: string
  onInsertPrompt: (text: string) => void
}

export function ExamStatusCard({
  variant,
  exam,
  reply,
  onInsertPrompt,
}: ExamStatusCardProps) {
  const isPassed = variant === 'passed'

  return (
    <article className="flex min-w-0 max-w-2xl animate-surface-enter flex-col gap-gutter-lg rounded-md border border-warning bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-lg">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container">
            {exam.code}
          </span>
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-warning-container px-gutter-md py-gutter-xs font-label text-label-sm text-on-warning-container">
            {isPassed ? (
              <History aria-hidden="true" className="size-3.5" />
            ) : (
              <CalendarX aria-hidden="true" className="size-3.5" />
            )}
            <span>{isPassed ? 'Past examination' : 'Exam today'}</span>
          </span>
        </div>

        <div className="flex items-start gap-gutter-md">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-warning-container text-on-warning-container">
            <CalendarX aria-hidden="true" className="size-5" />
          </div>
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <h2 className="text-balance break-words font-headline text-title-md text-light-on-surface sm:text-headline-md">
              {isPassed ? 'Exam date has passed' : 'Exam is today'}
            </h2>
            <p className="break-words font-body text-body-sm text-light-on-surface-variant">
              {exam.title}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-md">
        <p className="max-w-prose whitespace-pre-wrap text-pretty break-words font-body text-body-md text-light-on-surface">
          {reply}
        </p>

        <div className="flex items-start gap-gutter-sm rounded-sm bg-light-surface-container-low px-gutter-md py-gutter-md">
          <Lightbulb
            aria-hidden="true"
            className="mt-0.5 size-[18px] shrink-0 text-light-primary"
          />
          <p className="text-pretty break-words font-body text-body-sm text-light-on-surface">
            {isPassed
              ? 'You can still ask for general study tips for this course.'
              : 'There are no days left to plan.'}
          </p>
        </div>
      </div>

      {isPassed ? (
        <footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            A revision plan cannot be created for a past exam.
          </span>
          <button
            type="button"
            onClick={() =>
              onInsertPrompt(`Give me study tips for ${exam.code}.`)
            }
            className="inline-flex shrink-0 items-center justify-center gap-gutter-sm rounded-sm bg-light-primary-container px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary-container transition-colors duration-state-change ease-state-change hover:bg-light-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BookOpen aria-hidden="true" className="size-[18px]" />
            <span>Ask for {exam.code} study tips</span>
          </button>
        </footer>
      ) : null}
    </article>
  )
}
