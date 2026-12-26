import { useEffect, useRef } from 'react'
import { ChatMessage } from '@/components/chat/ChatMessage'
import { QuickActions } from '@/components/chat/QuickActions'
import { WelcomeSection } from '@/components/chat/WelcomeSection'
import { useChatStore } from '@/store/chatStore'

export function ChatContainer() {
  const messages = useChatStore((state) => state.messages)
  const isRetrying = useChatStore((state) => state.isRetrying)
  const retryLast = useChatStore((state) => state.retryLast)
  const insertPrompt = useChatStore((state) => state.insertPrompt)

  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messages.length === 0) return
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'end',
    })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-gutter-lg py-section sm:px-page-margin">
        <div className="flex flex-col items-center gap-section py-gutter-xl">
          <WelcomeSection />
          <QuickActions
            onSelect={(starter, intent) => insertPrompt(starter, intent)}
          />
        </div>
      </div>
    )
  }

  return (
    <section
      id="conversation-stream"
      aria-label="Conversation"
      aria-live="polite"
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-gutter-xl px-gutter-lg py-gutter-xl sm:px-page-margin sm:py-section"
    >
      {messages.map((entry) => (
        <ChatMessage
          key={entry.id}
          entry={entry}
          isRetrying={isRetrying}
          onRetry={() => {
            void retryLast()
          }}
          onInsertPrompt={insertPrompt}
        />
      ))}
      <div ref={endRef} aria-hidden="true" className="scroll-mb-36" />
    </section>
  )
}
