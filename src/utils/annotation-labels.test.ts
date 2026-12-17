import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAnnotation } from '@/test/annotation.ts'
import {
  getAnnotationBodyKind,
  getAnnotationBodyText,
  getAnnotationDescription,
  getAnnotationHeaderText,
  getAnnotationSummary,
  getAnnotationTitle,
  getDisplayedBodyText,
  getLinkingBodyText,
  getTypeLabel,
  toOneLine,
} from '@/utils/annotation-labels.ts'

// The body text is read through DOMParser, which node lacks: the stand-in drops the tags, as the text
// content of the parsed body would.
class TagStrippingParser {
  parseFromString(html: string) {
    return { body: { textContent: html.replace(/<[^>]*>/g, '') } }
  }
}

beforeEach(() => {
  vi.stubGlobal('DOMParser', TagStrippingParser)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const html = '<p>The <b>post-war</b>\n wasteland</p>'

describe('toOneLine', () => {
  it('joins lines and runs of whitespace with one space', () => {
    expect(toOneLine('  A short\n\t description ')).toBe('A short description')
  })
})

describe('getAnnotationBodyText', () => {
  it('gives the body text on one line, without markup', () => {
    expect(getAnnotationBodyText(createAnnotation({ html }))).toBe('The post-war wasteland')
  })

  it('ignores the description', () => {
    expect(getAnnotationBodyText(createAnnotation({ html, description: 'A short description' }))).toBe('The post-war wasteland')
  })
})

describe('getAnnotationDescription', () => {
  it('gives the description on one line', () => {
    expect(getAnnotationDescription(createAnnotation({ description: '  A short\n description ' }))).toBe('A short description')
  })

  it('gives nothing without a description', () => {
    expect(getAnnotationDescription(createAnnotation())).toBeUndefined()
  })

  it('gives nothing for an empty description', () => {
    expect(getAnnotationDescription(createAnnotation({ description: '  ' }))).toBeUndefined()
  })
})

describe('getAnnotationSummary', () => {
  it('names the annotation by its description where it has one', () => {
    expect(getAnnotationSummary(createAnnotation({ html, description: 'A short description' }))).toBe('A short description')
  })

  it('falls back to the body text without a description', () => {
    expect(getAnnotationSummary(createAnnotation({ html }))).toBe('The post-war wasteland')
  })

  it('falls back to the body text for an empty description', () => {
    expect(getAnnotationSummary(createAnnotation({ html, description: '   ' }))).toBe('The post-war wasteland')
  })
})

describe('getAnnotationHeaderText', () => {
  it('gives the summary while collapsed', () => {
    expect(getAnnotationHeaderText(createAnnotation({ html }), false)).toBe('The post-war wasteland')
  })

  it('keeps the description while open', () => {
    expect(getAnnotationHeaderText(createAnnotation({ html, description: 'A short description' }), true)).toBe('A short description')
  })

  it('leaves the body text to the body while open without a description', () => {
    expect(getAnnotationHeaderText(createAnnotation({ html }), true)).toBe('')
  })
})

describe('getLinkingBodyText', () => {
  const link = '<a href="https://en.wikipedia.org/wiki/Gatsby">Gatsby on Wikipedia</a>'

  it('gives the text of the body, without its link', () => {
    expect(getLinkingBodyText(createAnnotation({ html: link, motivation: 'linking' }))).toBe('Gatsby on Wikipedia')
  })

  it('falls back to the description, then to the URL', () => {
    const empty = '<a href="https://en.wikipedia.org/wiki/Gatsby"></a>'
    expect(getLinkingBodyText(createAnnotation({ html: empty, motivation: 'linking', description: 'Gatsby' }))).toBe('Gatsby')
    expect(getLinkingBodyText(createAnnotation({ html: empty, motivation: 'linking' }))).toBe('https://en.wikipedia.org/wiki/Gatsby')
  })
})

describe('getAnnotationBodyKind', () => {
  it('shows a variant by its witnesses, also where it is linking', () => {
    expect(getAnnotationBodyKind(createAnnotation({ annotationType: 'Variant' }))).toBe('variant')
    expect(getAnnotationBodyKind(createAnnotation({ annotationType: 'Variant', motivation: 'linking' }))).toBe('variant')
  })

  it('shows a linking annotation by its text, any other by its markup', () => {
    expect(getAnnotationBodyKind(createAnnotation({ motivation: ['commenting', 'linking'] }))).toBe('linking')
    expect(getAnnotationBodyKind(createAnnotation({ motivation: 'commenting' }))).toBe('markup')
    expect(getAnnotationBodyKind(null)).toBe('markup')
  })
})

describe('getDisplayedBodyText', () => {
  const empty = '<a href="https://en.wikipedia.org/wiki/Gatsby"></a>'

  it('gives the text a linking annotation shows, its URL included', () => {
    expect(getDisplayedBodyText(createAnnotation({ html: empty, motivation: 'linking' }))).toBe('https://en.wikipedia.org/wiki/Gatsby')
  })

  it('gives the body text of any other annotation', () => {
    expect(getDisplayedBodyText(createAnnotation({ html, motivation: 'commenting' }))).toBe('The post-war wasteland')
    expect(getDisplayedBodyText(createAnnotation({ html: empty, motivation: 'commenting' }))).toBe('')
  })
})

describe('getAnnotationSummary of a linking annotation', () => {
  const empty = '<a href="https://en.wikipedia.org/wiki/Gatsby"></a>'

  it('names it by its description, else its body text, as any annotation', () => {
    expect(getAnnotationSummary(createAnnotation({ html: '<a href="https://a.org/">A link</a>', motivation: 'linking' }))).toBe('A link')
    expect(getAnnotationSummary(createAnnotation({ html: empty, motivation: 'linking', description: 'Gatsby' }))).toBe('Gatsby')
  })

  it('names it by its URL without either', () => {
    expect(getAnnotationSummary(createAnnotation({ html: empty, motivation: 'linking' }))).toBe('https://en.wikipedia.org/wiki/Gatsby')
  })

  it('leaves the summary of another annotation without text empty', () => {
    expect(getAnnotationSummary(createAnnotation({ html: empty }))).toBe('')
  })
})

describe('getTypeLabel', () => {
  const comment = createAnnotation({ annotationType: 'Comment' })

  it('gives the label of the type from the config', () => {
    expect(getTypeLabel(comment, { Comment: { label: 'Kommentar' } })).toBe('Kommentar')
  })

  it('falls back to the type itself', () => {
    expect(getTypeLabel(comment, undefined)).toBe('Comment')
  })
})

describe('getAnnotationTitle', () => {
  it('names the annotation by type label and summary', () => {
    expect(getAnnotationTitle('Comment', 'A short description')).toBe('Comment: A short description')
  })
})
