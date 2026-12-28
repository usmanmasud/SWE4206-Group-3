import { Calendar, Clock, MapPin } from 'lucide-react'
import type { ChatResponse } from '@/types/chat.types'

export interface ExamResultCardProps {
  exam: Extract<ChatResponse, { type: 'exam' }>['exam']
}

export function ExamResultCard({ exam }: ExamResultCardProps) {
  return (
    <article
      aria-label={`Examination details for ${exam.code}`}
      className="flex min-w-0 animate-surface-enter flex-col gap-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl"
    >
      <header className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="break-words font-mono text-headline-md tracking-tight text-light-primary">
            {exam.code}
          </span>
          <span className="inline-flex items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-label text-label-sm text-on-accent-container">
            Timetable record
          </span>
        </div>
        <h2 className="text-balance break-words font-headline text-title-md text-light-on-surface sm:text-headline-sm">
          {exam.title}
        </h2>
      </header>

      <div className="flex items-center gap-gutter-md rounded-sm border border-light-outline-variant bg-accent-container p-gutter-lg">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-light-primary text-light-on-primary">
          <Calendar aria-hidden="true" className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-accent-container">
            <span className="sm:hidden">Examination date</span>
            <span className="hidden sm:inline">Examination Date</span>
          </span>
          <p className="break-words font-title text-title-md tabular-nums text-light-on-surface">
            {exam.dateLabel}
          </p>
        </div>
      </div>

      <dl className="flex flex-col divide-y divide-light-outline-variant rounded-sm border border-light-outline-variant bg-light-surface-container-low">
        <div className="flex flex-col gap-gutter-xs px-gutter-lg py-gutter-md sm:flex-row sm:items-start sm:justify-between sm:gap-gutter-lg">
          <dt className="flex shrink-0 items-center gap-gutter-sm text-light-on-surface-variant">
            <Clock aria-hidden="true" className="size-4 text-light-primary" />
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Time
            </span>
          </dt>
          <dd className="min-w-0 break-words font-title text-title-md tabular-nums text-light-on-surface sm:text-right">
            {exam.time}
          </dd>
        </div>

        <div className="flex flex-col gap-gutter-xs px-gutter-lg py-gutter-md sm:flex-row sm:items-start sm:justify-between sm:gap-gutter-lg">
          <dt className="flex shrink-0 items-center gap-gutter-sm text-light-on-surface-variant">
            <MapPin aria-hidden="true" className="size-4 text-light-primary" />
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Venue
            </span>
          </dt>
          <dd className="min-w-0 break-words font-title text-title-md text-light-on-surface sm:text-right">
            {exam.venue}
          </dd>
        </div>
      </dl>
    </article>
  )
}
