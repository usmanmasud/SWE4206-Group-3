import { Bot, CloudOff } from 'lucide-react'
import { ErrorCard, ResponseRenderer } from '@/components/chat/ResponseBoundary'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import type { ChatEntry } from '@/store/chatStore'
import { cn } from '@/utils/cn'

export interface ChatMessageProps {
  entry: ChatEntry
  isRetrying: boolean
  onRetry: () => void
  onInsertPrompt: (text: string) => void
}

function UserMessage({ content }: { content: string }) {
  return (
    <div className="flex flex-col items-end gap-gutter-xs">
      <span className="px-gutter-xs font-label text-label-sm text-light-on-surface-variant">
        You
      </span>
      <div className="max-w-[85%] rounded-lg bg-light-primary px-gutter-lg py-gutter-md text-light-on-primary shadow-sm sm:max-w-xl">
        <p className="whitespace-pre-wrap break-words font-body text-body-md">
          {content}
        </p>
      </div>
    </div>
  )
}

function AssistantAvatar({ connectivityError }: { connectivityError?: boolean }) {
  return (
    <div
      className={cn(
        'mt-6 flex size-8 shrink-0 items-center justify-center rounded-full',
        connectivityError
          ? 'bg-light-error-container text-light-on-error-container'
          : 'bg-light-primary-container text-light-on-primary-container',
      )}
    >
      {connectivityError ? (
        <CloudOff aria-hidden="true" className="size-[18px]" />
      ) : (
        <Bot aria-hidden="true" className="size-[18px]" />
      )}
    </div>
  )
}

export function ChatMessage({
  entry,
  isRetrying,
  onRetry,
  onInsertPrompt,
}: ChatMessageProps) {
  if (entry.role === 'user') {
    return <UserMessage content={entry.content} />
  }

  if (entry.status === 'loading') {
    return <TypingIndicator />
  }

  if (entry.status === 'error') {
    const connectivityError =
      entry.error.status === undefined ||
      entry.error.status >= 500 ||
      (entry.error.code?.startsWith('MODEL_') ?? false)

    return (
      <div className="flex items-start gap-gutter-md">
        <AssistantAvatar connectivityError={connectivityError} />
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Exam Assistant
          </span>
          <ErrorCard
            title={entry.error.title}
            message={entry.error.message}
            isRetrying={isRetrying}
            onRetry={onRetry}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-gutter-md">
      <AssistantAvatar />
      <div className="flex min-w-0 max-w-3xl flex-1 flex-col gap-gutter-sm">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          Exam Assistant
        </span>
        <ResponseRenderer
          response={entry.response}
          onInsertPrompt={onInsertPrompt}
        />
      </div>
    </div>
  )
}
