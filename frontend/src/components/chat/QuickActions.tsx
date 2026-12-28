import {
  CalendarDays,
  CalendarRange,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react'
import type { Intent } from '@/types/chat.types'
import { cn } from '@/utils/cn'

interface QuickAction {
  id: string
  title: string
  description: string
  starter: string
  intent: Intent
  icon: LucideIcon
  iconTileClassName: string
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'find-exam',
    title: 'Find an Exam',
    description: 'Check exam date, time and venue.',
    starter: 'When is the exam for ',
    intent: 'exam_lookup',
    icon: CalendarDays,
    iconTileClassName:
      'bg-light-primary-container text-light-on-primary-container',
  },
  {
    id: 'study-tips',
    title: 'Study Tips',
    description: 'Get advice for your course.',
    starter: 'Give me study tips for ',
    intent: 'study_tips',
    icon: Lightbulb,
    iconTileClassName: 'bg-accent-container text-on-accent-container',
  },
  {
    id: 'study-plan',
    title: 'Study Plan',
    description: 'Build your revision schedule.',
    starter: 'Create a study plan for ',
    intent: 'study_plan',
    icon: CalendarRange,
    iconTileClassName:
      'bg-light-primary-container text-light-on-primary-container',
  },
]

export interface QuickActionsProps {
  onSelect: (starter: string, intent: Intent) => void
}

export function QuickActions({ onSelect }: QuickActionsProps) {
  return (
    <div
      role="group"
      aria-label="Quick actions"
      className="grid w-full grid-cols-1 items-stretch gap-gutter-lg text-left sm:grid-cols-3"
    >
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onSelect(action.starter, action.intent)}
            className="flex h-full flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-left shadow-sm transition-colors duration-state-change ease-state-change hover:border-accent hover:bg-accent-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-gutter-sm">
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-sm',
                  action.iconTileClassName,
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {action.title}
              </span>
            </span>
            <span className="text-pretty font-body text-body-sm text-light-on-surface-variant">
              {action.description}
            </span>
          </button>
        )
      })}
    </div>
  )
}
