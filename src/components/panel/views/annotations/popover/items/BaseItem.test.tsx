import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import BaseItem from '@/components/panel/views/annotations/popover/items/BaseItem.tsx'

// The item is a clickable card without a role of its own, so it is found by its text.
function renderItem(annotation: Annotation) {
  renderInPanel(<BaseItem annotation={annotation} source="https://example.org/content.html" />)
}

describe('BaseItem', () => {
  it('names the annotation by its description', () => {
    renderItem(createAnnotation({ description: 'A short description' }))

    expect(screen.getByText('A short description')).toBeInTheDocument()
    expect(screen.queryByText('The body text')).not.toBeInTheDocument()
  })

  it('falls back to the body text without a description', () => {
    renderItem(createAnnotation({ html: '<p>The <b>body</b>\n text</p>' }))

    expect(screen.getByText('The body text')).toBeInTheDocument()
  })

  it('shows the type label', () => {
    renderItem(createAnnotation({ annotationType: 'Comment' }))

    expect(screen.getByText('Comment')).toBeInTheDocument()
  })

  it('opens the link of a linking annotation without selecting it', async () => {
    const openAnnotations = vi.fn()
    const annotation = createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on Wikipedia</a>', motivation: 'linking' })
    renderInPanel(<BaseItem annotation={annotation} source="https://example.org/content.html" />, { panel: { openAnnotations } })

    expect(screen.getByText('Gatsby on Wikipedia')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'open_in_new_tab' }))

    expect(openAnnotations).not.toHaveBeenCalled()
  })

  it('has no link action for another annotation', () => {
    renderItem(createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby</a>' }))

    expect(screen.queryByRole('link', { name: 'open_in_new_tab' })).not.toBeInTheDocument()
  })
})
