export interface HelpMessageProps {
  reply: string
}

export function HelpMessage({ reply }: HelpMessageProps) {
  return (
    <div className="min-w-0 max-w-prose animate-surface-enter rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
      <p className="whitespace-pre-wrap text-pretty break-words font-body text-body-md text-light-on-surface">
        {reply}
      </p>
    </div>
  )
}
