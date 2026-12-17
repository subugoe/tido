import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderInPanel } from '@/test/render.tsx'
import { createAnnotation } from '@/test/annotation.ts'
import { TextProvider } from '@/contexts/TextContext.tsx'
import AnnotationBodyContent from '@/components/panel/views/annotations/AnnotationBodyContent.tsx'

const link = '<p>See <a href="https://en.wikipedia.org/wiki/The_Great_Gatsby">The <b>Great</b> Gatsby</a></p>'

function renderBody(annotation: Annotation) {
  return renderInPanel(<TextProvider><AnnotationBodyContent annotation={annotation} /></TextProvider>)
}

describe('AnnotationBodyContent', () => {
  it('shows the body of a linking annotation as text only, without its markup', () => {
    renderBody(createAnnotation({ html: link, motivation: 'linking' }))

    expect(screen.getByText('See The Great Gatsby')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    // the bold markup would stand as an element of its own
    expect(screen.queryByText('Great', { exact: true })).not.toBeInTheDocument()
  })

  it('shows the URL of a linking annotation without text and description', () => {
    renderBody(createAnnotation({ html: '<a href="https://en.wikipedia.org/wiki/Gatsby"></a>', motivation: 'linking' }))

    expect(screen.getByText('https://en.wikipedia.org/wiki/Gatsby')).toBeInTheDocument()
  })

  it('renders the markup of any other annotation as it is delivered', () => {
    renderBody(createAnnotation({ html: link, motivation: 'commenting' }))

    const anchor = screen.getByRole('link', { name: 'The Great Gatsby' })
    expect(anchor).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
    expect(anchor).not.toHaveAttribute('target')
  })
})
