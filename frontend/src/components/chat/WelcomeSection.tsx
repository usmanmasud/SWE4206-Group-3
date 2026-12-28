import { Sparkles } from 'lucide-react'

export function WelcomeSection() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="flex flex-col items-center text-center"
    >
      <div className="flex max-w-xl flex-col items-center gap-gutter-md">
        <div className="flex size-14 items-center justify-center rounded-lg bg-light-primary-container text-light-on-primary-container">
          <Sparkles aria-hidden="true" className="size-7" />
        </div>
        <h2
          id="welcome-heading"
          className="text-balance font-headline text-headline-lg text-light-on-surface"
        >
          Your Exams, Made Easier.
        </h2>
        <p className="max-w-prose text-pretty font-body text-body-lg text-light-on-surface-variant">
          Ask about your exams, get study tips and create a revision plan.
        </p>
      </div>
    </section>
  )
}
