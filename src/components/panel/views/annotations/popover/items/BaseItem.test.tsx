import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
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
})
