import type { ReactNode } from 'react'

export interface AppLayoutProps {
  header?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export function AppLayout({ header, children, footer }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-light-surface font-body text-light-on-surface">
      {header}
      <main className="flex w-full flex-1 flex-col">{children}</main>
      {footer}
    </div>
  )
}
