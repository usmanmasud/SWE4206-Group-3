import { SearchX } from 'lucide-react'

export interface CourseNotFoundCardProps {
  courseCode: string
  reply: string
}

export function CourseNotFoundCard({
  courseCode,
  reply,
}: CourseNotFoundCardProps) {
  return (
    <article className="flex min-w-0 max-w-2xl animate-surface-enter flex-col gap-gutter-md rounded-md border border-warning bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex items-start gap-gutter-md">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-warning-container text-on-warning-container">
          <SearchX aria-hidden="true" className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <h2 className="text-balance break-words font-title text-title-md text-light-on-surface">
            Course not found in examination data
          </h2>
          <span className="inline-flex w-fit items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container">
            {courseCode}
          </span>
        </div>
      </div>

      <p className="whitespace-pre-wrap text-pretty break-words font-body text-body-md text-light-on-surface">
        {reply}
      </p>

      <p className="rounded-sm bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
        Check your course code spelling and try again with a course from your
        supplied timetable.
      </p>
    </article>
  )
}
