export interface CourseNeededCardProps {
  reply: string
  onInsertPrompt: (text: string) => void
}

const EXAMPLE_COURSE_CODE = 'SWE4206'

export function CourseNeededCard({
  reply,
  onInsertPrompt,
}: CourseNeededCardProps) {
  return (
    <article className="flex min-w-0 max-w-xl animate-surface-enter flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
      <p className="whitespace-pre-wrap text-pretty break-words font-body text-body-md text-light-on-surface">
        {reply}
      </p>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Example:
        </span>
        <button
          type="button"
          onClick={() => onInsertPrompt(EXAMPLE_COURSE_CODE)}
          className="inline-flex items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container transition-colors duration-state-change ease-state-change hover:bg-light-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {EXAMPLE_COURSE_CODE}
        </button>
      </div>
    </article>
  )
}
