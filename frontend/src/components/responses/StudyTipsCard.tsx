import { BookOpen, Brain, Lightbulb, ListChecks } from 'lucide-react'
import type { ChatResponse } from '@/types/chat.types'

export type StudyTipsResponse = Extract<ChatResponse, { type: 'study_tips' }>

export interface StudyTipsCardProps {
  exam: StudyTipsResponse['exam']
  tips: StudyTipsResponse['tips']
  note?: StudyTipsResponse['note']
}

export function StudyTipsCard({ exam, tips, note }: StudyTipsCardProps) {
  return (
    <article
      aria-label={`Study tips for ${exam.code}`}
      className="flex min-w-0 animate-surface-enter flex-col gap-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm sm:p-gutter-xl"
    >
      <header className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-lg">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary-container px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary-container">
            <Lightbulb aria-hidden="true" className="size-3.5" />
            <span>Study tips</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-accent-container px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-accent-container">
            {exam.code}
          </span>
        </div>

        <h2 className="text-balance break-words font-headline text-title-md text-light-on-surface sm:text-headline-md">
          {exam.title}
        </h2>
      </header>

      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <ListChecks
            aria-hidden="true"
            className="size-[18px] shrink-0 text-light-primary"
          />
          <h3 className="font-title text-title-md text-light-on-surface">
            Topics to focus on
          </h3>
        </div>
        <ul className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          {exam.topics.map((topic, index) => (
            <li
              key={`${index}-${topic}`}
              className="min-w-0 break-words rounded-sm bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
            >
              {topic}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <Brain
            aria-hidden="true"
            className="size-[18px] shrink-0 text-light-primary"
          />
          <h3 className="font-title text-title-md text-light-on-surface">
            Recommended preparation
          </h3>
        </div>
        <ul className="flex max-w-prose list-disc flex-col gap-gutter-sm pl-gutter-xl font-body text-body-md text-light-on-surface">
          {tips.preparation.map((item, index) => (
            <li key={`${index}-${item}`} className="break-words">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-gutter-sm rounded-sm border border-light-outline-variant bg-accent-container/60 p-gutter-lg">
        <div className="flex items-center gap-gutter-sm">
          <BookOpen
            aria-hidden="true"
            className="size-[18px] shrink-0 text-on-accent-container"
          />
          <h3 className="font-title text-title-md text-light-on-surface">
            Revision suggestions
          </h3>
        </div>
        <ul className="flex max-w-prose list-disc flex-col gap-gutter-xs pl-gutter-xl font-body text-body-sm text-light-on-surface">
          {tips.revision.map((item, index) => (
            <li key={`${index}-${item}`} className="break-words">
              {item}
            </li>
          ))}
        </ul>
      </section>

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
