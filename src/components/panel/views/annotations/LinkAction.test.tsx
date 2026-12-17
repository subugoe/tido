import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import LinkAction from '@/components/panel/views/annotations/LinkAction.tsx'

const link = '<a href="https://en.wikipedia.org/wiki/The_Great_Gatsby">The Great Gatsby on Wikipedia</a>'

describe('LinkAction', () => {
  it('opens the link of a linking annotation in a new tab', () => {
    renderInPanel(<LinkAction annotation={createAnnotation({ html: link, motivation: 'linking' })} />)

    const action = screen.getByRole('link', { name: 'open_in_new_tab' })
    expect(action).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
    expect(action).toHaveAttribute('target', '_blank')
    expect(action).toHaveAttribute('rel', 'noopener noreferrer')
    expect(action).toHaveAttribute('title', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
  })

  it('does not pass the click on, so the annotation around it is not selected', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderInPanel(<div onClick={onClick}>
      <LinkAction annotation={createAnnotation({ html: link, motivation: 'linking' })} />
    </div>)

    await user.click(screen.getByRole('link', { name: 'open_in_new_tab' }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders nothing for an annotation without the motivation linking', () => {
    renderInPanel(<LinkAction annotation={createAnnotation({ html: link, motivation: 'commenting' })} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('renders nothing where the link is not an http(s) URL', () => {
    renderInPanel(<LinkAction annotation={createAnnotation({ html: '<a href="javascript:alert(1)">Click</a>', motivation: 'linking' })} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
