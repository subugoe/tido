import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import { TextProvider } from '@/contexts/TextContext.tsx'
import AnnotationRow from '@/components/panel/views/annotations/aligned/AnnotationRow.tsx'

function renderRow(annotation: Annotation, expanded: boolean) {
  renderInPanel(<TextProvider>
    <ul><AnnotationRow annotation={annotation} expanded={expanded} childrenOf={() => []} onToggle={() => {}} /></ul>
  </TextProvider>)
}

describe('AnnotationRow', () => {
  it('names a collapsed row by its description', () => {
    renderRow(createAnnotation({ description: 'A short description' }), false)

    expect(screen.getByRole('button', { name: 'Comment: A short description', expanded: false })).toHaveTextContent('A short description')
  })

  it('keeps the description in the header of an open row', () => {
    renderRow(createAnnotation({ description: 'A short description' }), true)

    expect(screen.getByRole('button', { name: 'Comment: A short description', expanded: true })).toHaveTextContent('A short description')
  })

  it('names a collapsed row without a description by its body text', () => {
    renderRow(createAnnotation(), false)

    expect(screen.getByRole('button', { name: 'Comment: The body text', expanded: false })).toHaveTextContent('The body text')
  })

  it('leaves the body text out of the header of an open row without a description', () => {
    renderRow(createAnnotation(), true)

    expect(screen.getByRole('button', { name: 'Comment: The body text', expanded: true })).not.toHaveTextContent('The body text')
  })

  it('opens the link of a linking annotation beside the toggle, without toggling the row', async () => {
    const onToggle = vi.fn()
    renderInPanel(<TextProvider>
      <ul><AnnotationRow annotation={createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on Wikipedia</a>', motivation: 'linking' })} expanded={false} childrenOf={() => []} onToggle={onToggle} /></ul>
    </TextProvider>)

    const action = screen.getByRole('link', { name: 'open_in_new_tab' })
    expect(action).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Gatsby')
    expect(screen.getByRole('button', { expanded: false })).not.toContainElement(action)

    await userEvent.click(action)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('shows the body of an open linking row as text only', () => {
    renderRow(createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on Wikipedia</a>', motivation: 'linking' }), true)

    expect(screen.getByText('Gatsby on Wikipedia')).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('has no link action for another annotation', () => {
    renderRow(createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on Wikipedia</a>' }), false)

    expect(screen.queryByRole('link', { name: 'open_in_new_tab' })).not.toBeInTheDocument()
  })
})
