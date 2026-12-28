import { Bot } from 'lucide-react'

export function TypingIndicator() {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="flex items-start gap-gutter-md"
    >
      <div className="mt-6 flex size-8 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container">
        <Bot aria-hidden="true" className="size-[18px]" />
      </div>
      <div className="flex max-w-2xl flex-1 flex-col gap-gutter-sm">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          Exam Assistant
        </span>
        <div className="flex w-fit items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm">
          <span aria-hidden="true" className="flex items-center gap-1">
            <span className="size-2 animate-bounce rounded-full bg-light-primary [animation-delay:-0.3s]" />
            <span className="size-2 animate-bounce rounded-full bg-light-primary [animation-delay:-0.15s]" />
            <span className="size-2 animate-bounce rounded-full bg-light-primary" />
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Preparing your answer...
          </span>
        </div>
      </div>
    </div>
  )
}
