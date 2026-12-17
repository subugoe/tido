import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import TooltipItem from '@/components/panel/views/annotations/popover/items/TooltipItem.tsx'

const link = '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on <b>Wikipedia</b></a>'

describe('TooltipItem', () => {
  it('makes the whole item of a linking annotation the link, opening in a new tab', () => {
    renderInPanel(<TooltipItem annotation={createAnnotation({ html: link, motivation: 'linking' })} />)

    const item = screen.getByRole('link')
    expect(item).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Gatsby')
    expect(item).toHaveAttribute('target', '_blank')
    expect(item).toHaveAttribute('rel', 'noopener noreferrer')
    expect(item).toHaveTextContent('Gatsby on Wikipedia')
    expect(item).toHaveTextContent('open_in_new_tab')
    // no markup of the body: the bold part would stand as an element of its own
    expect(within(item).queryByText('Wikipedia', { exact: true })).not.toBeInTheDocument()
  })

  it('shows a linking annotation without an http(s) link as text, not as a link', () => {
    renderInPanel(<TooltipItem annotation={createAnnotation({ html: '<a href="javascript:alert(1)">Unsafe</a>', motivation: 'linking' })} />)

    expect(screen.getByText('Unsafe')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByText('open_in_new_tab')).not.toBeInTheDocument()
  })

  it('renders the body of any other annotation as it is delivered', () => {
    renderInPanel(<TooltipItem annotation={createAnnotation({ html: link })} />)

    expect(screen.getByRole('link', { name: 'Gatsby on Wikipedia' })).not.toHaveAttribute('target')
    expect(screen.queryByText('open_in_new_tab')).not.toBeInTheDocument()
  })
})
