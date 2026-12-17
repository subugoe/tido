import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import { TextProvider } from '@/contexts/TextContext.tsx'
import AlignedItemView from '@/components/panel/views/annotations/aligned/AlignedItemView.tsx'

function renderSingle(annotation: Annotation) {
  const entry: AlignedEntry = { annotation, contentUrl: 'https://example.org/content', textIndex: 0, top: 0, bottom: 10, textTop: 0 }
  const item: AlignedItem = { id: annotation.id, y: 0, members: [entry] }
  renderInPanel(<TextProvider>
    <AlignedItemView item={item} childrenOf={() => []} onSelect={() => {}} onOpenGroup={() => {}} />
  </TextProvider>)
}

describe('AlignedItemView', () => {
  it('shows the description of a single entry and names it by it', () => {
    renderSingle(createAnnotation({ description: 'A short\n description' }))

    expect(screen.getByRole('button', { name: 'Comment: A short description' })).toHaveTextContent('A short description')
  })

  it('names a single entry without a description by its body text, but shows only its type', () => {
    renderSingle(createAnnotation())

    expect(screen.getByRole('button', { name: 'Comment: The body text' })).toHaveTextContent(/^Comment$/)
  })
})
