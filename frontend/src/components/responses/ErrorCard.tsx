import { CircleAlert, RotateCw } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface ErrorCardProps {
  title: string
  message: string
  isRetrying?: boolean
  onRetry: () => void
}

export function ErrorCard({
  title,
  message,
  isRetrying = false,
  onRetry,
}: ErrorCardProps) {
  return (
    <article className="min-w-0 animate-surface-enter rounded-md border border-light-error bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex items-start gap-gutter-md">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-light-error-container text-light-on-error-container">
          <CircleAlert aria-hidden="true" className="size-5" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
          <h2 className="break-words font-title text-title-md text-light-on-surface">
            {title}
          </h2>
          <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface-variant">
            {message}
          </p>
        </div>
      </div>

      <footer className="mt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Your question was not lost.
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
          className="inline-flex shrink-0 items-center justify-center gap-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change ease-state-change hover:border-accent hover:bg-accent-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCw
            aria-hidden="true"
            className={cn('size-4', isRetrying && 'animate-spin')}
          />
          <span>Try again</span>
        </button>
      </footer>
    </article>
  )
}
