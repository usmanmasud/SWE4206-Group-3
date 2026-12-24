import { Calendar, CalendarRange, Hourglass } from 'lucide-react'
import type { ChatResponse } from '@/types/chat.types'
import { cn } from '@/utils/cn'

export type StudyPlanResponse = Extract<ChatResponse, { type: 'study_plan' }>

export interface StudyPlanCardProps {
  exam: StudyPlanResponse['exam']
  plan: StudyPlanResponse['plan']
  note?: StudyPlanResponse['note']
}

export function StudyPlanCard({ exam, plan, note }: StudyPlanCardProps) {
  const daysRemainingLabel =
    plan.daysRemaining === 1 ? '1 day remaining' : `${plan.daysRemaining} days remaining`

  return (
    <article
      aria-label={`Study plan for ${exam.code}`}
      className="flex min-w-0 animate-surface-enter flex-col gap-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl"
    >
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-lg">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary-container px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary-container">
            <CalendarRange aria-hidden="true" className="size-3.5" />
            <span>Revision plan</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container">
            {exam.code}
          </span>
          <span className="inline-flex items-center rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums text-light-on-surface">
            {plan.days.length}-day study schedule
          </span>
        </div>

        <h2 className="text-balance break-words font-headline text-title-md text-light-on-surface sm:text-headline-md">
          {exam.title}
        </h2>

        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <div className="flex items-center gap-gutter-sm rounded-sm bg-light-surface-container-low px-gutter-md py-gutter-sm">
            <Calendar
              aria-hidden="true"
              className="size-[18px] shrink-0 text-light-primary"
            />
            <div className="flex min-w-0 flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Examination date
              </span>
              <span className="break-words font-body text-body-md tabular-nums text-light-on-surface">
                {exam.dateLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm rounded-sm bg-accent-container/60 px-gutter-md py-gutter-sm">
            <Hourglass
              aria-hidden="true"
              className="size-[18px] shrink-0 text-on-accent-container"
            />
            <div className="flex min-w-0 flex-col">
              <span className="font-label text-label-sm text-on-accent-container">
                Time remaining
              </span>
              <span className="break-words font-body text-body-md tabular-nums text-light-on-surface">
                {daysRemainingLabel}
              </span>
            </div>
          </div>
        </div>
      </header>

      <ol
        aria-label="Daily revision schedule"
        className="flex flex-col gap-gutter-md"
      >
        {plan.days.map((day) => {
          const isFinalReview = day.title === 'Final review'

          return (
            <li
              key={`${day.day}-${day.date}`}
              className={cn(
                'grid min-w-0 grid-cols-1 gap-gutter-md rounded-sm border p-gutter-lg md:grid-cols-12 md:items-start',
                isFinalReview
                  ? 'border-accent/40 bg-accent-container/40'
                  : 'border-light-outline-variant bg-light-surface-container-low',
              )}
            >
              <div className="flex min-w-0 items-center gap-gutter-md md:col-span-4 md:items-start">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-light-primary font-mono text-mono-sm tabular-nums text-light-on-primary">
                  {day.day}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="font-label text-label-sm text-light-primary">
                    Day {day.day}
                  </span>
                  <h3 className="text-balance break-words font-title text-title-md text-light-on-surface">
                    {day.title}
                  </h3>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-gutter-sm sm:grid-cols-2 sm:gap-gutter-md md:col-span-8">
                <div className="flex min-w-0 flex-col gap-gutter-xs">
                  <h4 className="font-label text-label-md text-light-on-surface-variant">
                    Topics
                  </h4>
                  <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface">
                    {day.topics.map((topic, index) => (
                      <li
                        key={`${index}-${topic}`}
                        className="text-pretty break-words"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex min-w-0 flex-col gap-gutter-xs">
                  <h4 className="font-label text-label-md text-light-on-surface-variant">
                    Suggested activities
                  </h4>
                  <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface">
                    {day.activities.map((activity, index) => (
                      <li
                        key={`${index}-${activity}`}
                        className="text-pretty break-words"
                      >
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      {note ? (
        <footer className="border-t border-light-outline-variant pt-gutter-md">
          <p className="whitespace-pre-wrap break-words font-body text-body-sm text-light-on-surface-variant">
            {note}
          </p>
        </footer>
      ) : null}
    </article>
  )
}
