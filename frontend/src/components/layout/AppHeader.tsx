import { GraduationCap } from 'lucide-react'
import { useHealth } from '@/hooks/useHealth'
import type { HealthStatus } from '@/types/chat.types'
import { cn } from '@/utils/cn'

interface StatusPresentation {
  fullLabel: string
  compactLabel: string
  className: string
  dotClassName: string
}

const STATUS_PRESENTATION: Record<HealthStatus, StatusPresentation> = {
  ready: {
    fullLabel: 'Local AI Ready',
    compactLabel: 'Ready',
    className: 'bg-success-container text-on-success-container',
    dotClassName: 'bg-success',
  },
  offline: {
    fullLabel: 'Local AI Offline',
    compactLabel: 'Offline',
    className: 'bg-warning-container text-on-warning-container',
    dotClassName: 'bg-warning',
  },
  checking: {
    fullLabel: 'Checking local AI...',
    compactLabel: 'Checking...',
    className: 'bg-light-surface-container-low text-light-on-surface-variant',
    dotClassName: 'animate-pulse bg-light-outline',
  },
}

export function HealthBadge({ health }: { health: HealthStatus }) {
  const presentation = STATUS_PRESENTATION[health]

  return (
    <span
      role="status"
      aria-label={presentation.fullLabel}
      className={cn(
        'inline-flex shrink-0 items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs font-label text-label-sm',
        presentation.className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-2 rounded-full', presentation.dotClassName)}
      />
      <span aria-hidden="true" className="hidden sm:inline">
        {presentation.fullLabel}
      </span>
      <span aria-hidden="true" className="sm:hidden">
        {presentation.compactLabel}
      </span>
    </span>
  )
}

export function AppHeader() {
  const { health } = useHealth()

  return (
    <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md sm:px-page-margin sm:py-gutter-lg">
        <div className="flex min-w-0 items-center gap-gutter-sm sm:gap-gutter-md">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary sm:size-10">
            <GraduationCap
              aria-hidden="true"
              className="size-5 sm:size-[22px]"
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <h1 className="font-headline text-title-md text-light-on-surface sm:text-headline-sm">
              Exam Assistant
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant sm:text-body-sm">
              <span className="sm:hidden">Exam prep assistant</span>
              <span className="hidden sm:inline">
                Your personal examination preparation assistant.
              </span>
            </p>
          </div>
        </div>

        <HealthBadge health={health} />
      </div>
    </header>
  )
}
