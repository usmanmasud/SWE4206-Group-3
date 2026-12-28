import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppLayout } from '@/components/layout/AppLayout'

describe('AppLayout', () => {
  it('renders header, main content, and footer slots', () => {
    render(
      <AppLayout
        header={<header>Header content</header>}
        footer={<footer>Composer</footer>}
      >
        <p>Main content</p>
      </AppLayout>,
    )

    expect(screen.getByRole('banner')).toHaveTextContent('Header content')
    expect(screen.getByRole('main')).toHaveTextContent('Main content')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Composer')
  })
})
