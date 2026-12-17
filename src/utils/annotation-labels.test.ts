import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAnnotation } from '@/test/annotation.ts'
import {
  getAnnotationBodyText,
  getAnnotationDescription,
  getAnnotationHeaderText,
  getAnnotationSummary,
  getAnnotationTitle,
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
