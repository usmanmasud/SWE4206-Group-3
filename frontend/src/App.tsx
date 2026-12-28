import { ChatContainer } from '@/components/chat/ChatContainer'
import { MessageInput } from '@/components/chat/MessageInput'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppLayout } from '@/components/layout/AppLayout'

function App() {
  return (
    <AppLayout
      header={<AppHeader />}
      footer={
        <footer
          id="composer"
          className="sticky bottom-0 z-20 border-t border-light-outline-variant bg-light-surface/95"
        >
          <div className="mx-auto max-w-4xl px-gutter-lg py-gutter-md sm:px-page-margin sm:py-gutter-lg">
            <MessageInput />
          </div>
        </footer>
      }
    >
      <ChatContainer />
    </AppLayout>
  )
}

export default App
