import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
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
})
