import type { ReactNode } from 'react'
import {
  BookOpen,
  Calendar,
  CalendarX,
  CircleAlert,
  Clock,
  Lightbulb,
  ListChecks,
  MapPin,
  RotateCw,
  SearchX,
} from 'lucide-react'
import type { ChatResponse } from '@/types/chat.types'
import { cn } from '@/utils/cn'
import type { ErrorCardProps, ResponseRendererProps } from './responseContract'

const CARD_CLASS =
  'flex flex-col gap-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl'

function LeadReply({ reply }: { reply: string }) {
  return (
    <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface">
      {reply}
    </p>
  )
}

function CodeBadge({ code }: { code: string }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container">
      {code}
    </span>
  )
}

function NoteFooter({ note }: { note: string }) {
  return (
    <p className="font-body text-body-sm text-light-on-surface-variant">
      {note}
    </p>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-gutter-xs rounded-sm bg-light-surface-container-low p-gutter-md">
      <span className="flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
        {icon}
        {label}
      </span>
      <span className="break-words font-body text-body-md text-light-on-surface">
        {value}
      </span>
    </div>
  )
}

function ExamMetaGrid({
  dateLabel,
  time,
  venue,
}: {
  dateLabel: string
  time: string
  venue: string
}) {
  return (
    <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
      <InfoRow
        icon={<Calendar aria-hidden="true" className="size-4" />}
        label="Examination date"
        value={dateLabel}
      />
      <InfoRow
        icon={<Clock aria-hidden="true" className="size-4" />}
        label="Time"
        value={time}
      />
      <InfoRow
        icon={<MapPin aria-hidden="true" className="size-4" />}
        label="Venue"
        value={venue}
      />
    </div>
  )
}

function ExamResultCard({
  exam,
}: {
  exam: Extract<ChatResponse, { type: 'exam' }>['exam']
}) {
  return (
    <article className={CARD_CLASS} aria-label={`Exam details for ${exam.code}`}>
      <header className="flex flex-col gap-gutter-xs">
        <CodeBadge code={exam.code} />
        <h2 className="text-balance font-title text-title-md text-light-on-surface sm:text-headline-sm">
          {exam.title}
        </h2>
      </header>
      <ExamMetaGrid
        dateLabel={exam.dateLabel}
        time={exam.time}
        venue={exam.venue}
      />
    </article>
  )
}

function StudyTipsCard({
  response,
}: {
  response: Extract<ChatResponse, { type: 'study_tips' }>
}) {
  const { exam, tips } = response
  return (
    <article className={CARD_CLASS} aria-label={`Study tips for ${exam.code}`}>
      <header className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary">
            <Lightbulb aria-hidden="true" className="size-5" />
            Study tips
          </span>
          <CodeBadge code={exam.code} />
        </div>
        <h2 className="text-balance font-title text-title-md text-light-on-surface sm:text-headline-sm">
          {exam.title}
        </h2>
      </header>

      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-lg text-light-primary">
          Topics to focus on
        </h3>
        <ul className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          {exam.topics.map((topic, index) => (
            <li
              key={`${topic}-${index}`}
              className="rounded-sm bg-light-surface-container-low p-gutter-md font-body text-body-sm text-light-on-surface"
            >
              {topic}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-lg text-light-primary">
          Recommended preparation
        </h3>
        <ul className="flex list-disc flex-col gap-gutter-xs pl-gutter-lg font-body text-body-sm text-light-on-surface">
          {tips.preparation.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-gutter-sm rounded-sm border border-light-outline-variant bg-accent-container/60 p-gutter-md">
        <h3 className="font-label text-label-lg text-light-primary">
          Revision suggestions
        </h3>
        <ul className="flex list-disc flex-col gap-gutter-xs pl-gutter-lg font-body text-body-sm text-light-on-surface">
          {tips.revision.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}

function StudyPlanCard({
  response,
}: {
  response: Extract<ChatResponse, { type: 'study_plan' }>
}) {
  const { exam, plan } = response
  const daysLabel = plan.daysRemaining === 1 ? 'day' : 'days'
  return (
    <article
      className={CARD_CLASS}
      aria-label={`Study plan for ${exam.code}`}
    >
      <header className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary">
            <ListChecks aria-hidden="true" className="size-5" />
            Revision plan
          </span>
          <CodeBadge code={exam.code} />
          <span className="inline-flex items-center rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface-variant">
            {plan.days.length}-day study schedule
          </span>
        </div>
        <h2 className="text-balance font-title text-title-md text-light-on-surface sm:text-headline-sm">
          {exam.title}
        </h2>
      </header>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        <InfoRow
          icon={<Calendar aria-hidden="true" className="size-4" />}
          label="Examination date"
          value={exam.dateLabel}
        />
        <InfoRow
          icon={<CalendarX aria-hidden="true" className="size-4" />}
          label="Time remaining"
          value={`${plan.daysRemaining} ${daysLabel} remaining`}
        />
      </div>

      <ol className="flex flex-col gap-gutter-md">
        {plan.days.map((day) => (
          <li
            key={`${day.day}-${day.date}`}
            className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant p-gutter-md sm:flex-row sm:gap-gutter-lg"
          >
            <div className="flex items-center gap-gutter-sm sm:w-36 sm:flex-col sm:items-start">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-light-primary-container font-mono text-mono-sm text-light-on-primary-container">
                {day.day}
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Day {day.day}
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {day.title}
                </span>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-label text-label-md text-light-on-surface-variant">
                  Topics
                </h3>
                <ul className="flex list-disc flex-col gap-gutter-xs pl-gutter-lg font-body text-body-sm text-light-on-surface">
                  {day.topics.map((topic, index) => (
                    <li key={`${topic}-${index}`}>{topic}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-label text-label-md text-light-on-surface-variant">
                  Suggested activities
                </h3>
                <ul className="flex list-disc flex-col gap-gutter-xs pl-gutter-lg font-body text-body-sm text-light-on-surface">
                  {day.activities.map((activity, index) => (
                    <li key={`${activity}-${index}`}>{activity}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </article>
  )
}

function CourseNeededCard({
  response,
  onInsertPrompt,
}: {
  response: Extract<ChatResponse, { type: 'course_needed' }>
  onInsertPrompt: (text: string) => void
}) {
  return (
    <article className={CARD_CLASS}>
      <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface">
        {response.reply}
      </p>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Example:
        </span>
        <button
          type="button"
          onClick={() => onInsertPrompt('SWE4206')}
          className="rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container transition-colors duration-state-change hover:bg-light-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          SWE4206
        </button>
      </div>
    </article>
  )
}

function CourseNotFoundCard({
  response,
}: {
  response: Extract<ChatResponse, { type: 'course_not_found' }>
}) {
  return (
    <article className="flex flex-col gap-gutter-md rounded-md border border-warning bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex items-start gap-gutter-md">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-warning-container text-on-warning-container">
          <SearchX aria-hidden="true" className="size-5" />
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-title text-title-md text-light-on-surface">
            Course not found in examination data
          </h2>
          <CodeBadge code={response.courseCode} />
        </div>
      </div>
      <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface">
        {response.reply}
      </p>
      <p className="font-body text-body-sm text-light-on-surface-variant">
        Check your course code spelling and try again with a course from your
        supplied timetable.
      </p>
    </article>
  )
}

function ExamStatusCard({
  response,
  onInsertPrompt,
}: {
  response: Extract<ChatResponse, { type: 'exam_passed' | 'exam_today' }>
  onInsertPrompt: (text: string) => void
}) {
  const isPassed = response.type === 'exam_passed'
  return (
    <article className="flex flex-col gap-gutter-md rounded-md border border-warning bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <CodeBadge code={response.exam.code} />
        <span className="inline-flex items-center gap-gutter-xs rounded-full bg-warning-container px-gutter-md py-gutter-xs font-label text-label-sm text-on-warning-container">
          <CalendarX aria-hidden="true" className="size-4" />
          {isPassed ? 'Past examination' : 'Exam today'}
        </span>
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="font-title text-title-md text-light-on-surface">
          {isPassed ? 'Exam date has passed' : 'Exam is today'}
        </h2>
        <p className="font-body text-body-md text-light-on-surface">
          {response.exam.title}
        </p>
      </div>
      <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface">
        {response.reply}
      </p>
      <p className="rounded-sm bg-warning-container/60 p-gutter-md font-body text-body-sm text-on-warning-container">
        {isPassed
          ? 'You can still ask for general study tips for this course.'
          : 'There are no days left to plan.'}
      </p>
      {isPassed ? (
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            A revision plan cannot be created for a past exam.
          </p>
          <button
            type="button"
            onClick={() =>
              onInsertPrompt(`Give me study tips for ${response.exam.code}.`)
            }
            className="inline-flex items-center gap-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:border-accent hover:bg-accent-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BookOpen aria-hidden="true" className="size-4" />
            Ask for {response.exam.code} study tips
          </button>
        </div>
      ) : null}
    </article>
  )
}

export function FallbackResponseRenderer({
  response,
  onInsertPrompt,
}: ResponseRendererProps) {
  switch (response.type) {
    case 'help':
      return (
        <div>
          <LeadReply reply={response.reply} />
        </div>
      )
    case 'course_needed':
      return (
        <CourseNeededCard
          response={response}
          onInsertPrompt={onInsertPrompt}
        />
      )
    case 'course_not_found':
      return <CourseNotFoundCard response={response} />
    case 'exam':
      return (
        <div className="flex flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <ExamResultCard exam={response.exam} />
        </div>
      )
    case 'study_tips':
      return (
        <div className="flex flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <StudyTipsCard response={response} />
          <NoteFooter note={response.note} />
        </div>
      )
    case 'study_plan':
      return (
        <div className="flex flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <StudyPlanCard response={response} />
          <NoteFooter note={response.note} />
        </div>
      )
    case 'exam_passed':
    case 'exam_today':
      return (
        <ExamStatusCard
          response={response}
          onInsertPrompt={onInsertPrompt}
        />
      )
  }
}

export function FallbackErrorCard({
  title,
  message,
  isRetrying = false,
  onRetry,
}: ErrorCardProps) {
  return (
    <article className="rounded-md border border-light-error bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex items-start gap-gutter-md">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-light-error-container text-light-on-error-container">
          <CircleAlert aria-hidden="true" className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
          <h2 className="font-title text-title-md text-light-on-surface">
            {title}
          </h2>
          <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface-variant">
            {message}
          </p>
        </div>
      </div>
      <div className="mt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Your question was not lost.
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:border-accent hover:bg-accent-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCw
            aria-hidden="true"
            className={cn('size-4', isRetrying && 'animate-spin')}
          />
          Try again
        </button>
      </div>
    </article>
  )
}
