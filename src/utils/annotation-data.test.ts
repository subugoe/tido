import { describe, expect, it } from 'vitest'
import { getLinkUrl, hasMotivation, isLinkingAnnotation } from '@/utils/annotation-data.ts'

const annotation = (fields: Partial<Annotation>): Annotation => ({
  id: 'a', created: '', modified: '', target: 'http://example.org/text.html', ...fields
})

describe('isLinkingAnnotation', () => {
  it('is true for the motivation linking, given as string or in an array', () => {
    expect(isLinkingAnnotation(annotation({ motivation: 'linking' }))).toBe(true)
    expect(isLinkingAnnotation(annotation({ motivation: ['commenting', 'linking'] }))).toBe(true)
  })

  it('is false for other or missing motivations', () => {
    expect(isLinkingAnnotation(annotation({ motivation: 'commenting' }))).toBe(false)
    expect(isLinkingAnnotation(annotation({}))).toBe(false)
    expect(isLinkingAnnotation(null)).toBe(false)
  })

  it('hasMotivation checks any motivation', () => {
    expect(hasMotivation(annotation({ motivation: 'tagging' }), 'tagging')).toBe(true)
  })
})

describe('getLinkUrl', () => {
  it('takes the id of a resource body, else its source', () => {
    expect(getLinkUrl(annotation({ body: { id: 'https://a.org', source: 'https://b.org' } }))).toBe('https://a.org')
    expect(getLinkUrl(annotation({ body: { source: 'https://b.org' } }))).toBe('https://b.org')
    expect(getLinkUrl(annotation({ body: { source: { id: 'https://c.org' } as AnnotationTargetSource } }))).toBe('https://c.org')
  })

  it('takes the first link of a textual body', () => {
    const body = { value: '<p>See <a class="x" href="https://d.org/page">here</a></p>' }
    expect(getLinkUrl(annotation({ body }))).toBe('https://d.org/page')
  })

  it('takes a textual body that is a URL itself', () => {
    expect(getLinkUrl(annotation({ body: { value: ' https://e.org ' } }))).toBe('https://e.org')
  })

  it('is undefined when the body holds no link', () => {
    expect(getLinkUrl(annotation({ body: { value: 'Two ↔ Zwei' } }))).toBeUndefined()
    expect(getLinkUrl(annotation({}))).toBeUndefined()
  })
})
