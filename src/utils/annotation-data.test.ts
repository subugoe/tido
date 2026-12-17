import { describe, expect, it } from 'vitest'
import { getLinkUrl, hasExternalLink, hasMotivation, isLinkingAnnotation, isVariantAnnotation } from '@/utils/annotation-data.ts'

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
  const linking = (fields: Partial<Annotation>) => annotation({ motivation: 'linking', ...fields })

  it('takes the id of a resource body, else its source', () => {
    expect(getLinkUrl(linking({ body: { id: 'https://a.org/', source: 'https://b.org/' } }))).toBe('https://a.org/')
    expect(getLinkUrl(linking({ body: { source: 'https://b.org/' } }))).toBe('https://b.org/')
    expect(getLinkUrl(linking({ body: { source: { id: 'https://c.org/' } as AnnotationTargetSource } }))).toBe('https://c.org/')
  })

  it('takes the first link of a textual body', () => {
    const body = { value: '<p>See <a class="x" href="https://d.org/page">here</a> or <a href="https://x.org/">there</a></p>' }
    expect(getLinkUrl(linking({ body }))).toBe('https://d.org/page')
  })

  it('takes a textual body that is a URL itself', () => {
    expect(getLinkUrl(linking({ body: { value: ' https://e.org/ ' } }))).toBe('https://e.org/')
  })

  it('resolves a relative link against the id of the annotation', () => {
    const body = { value: '<a href="/wiki/Gatsby">Gatsby</a>' }
    expect(getLinkUrl(linking({ id: 'https://f.org/annotations/1', body }))).toBe('https://f.org/wiki/Gatsby')
  })

  it('is undefined for a link that is not http(s)', () => {
    expect(getLinkUrl(linking({ body: { value: '<a href="javascript:alert(1)">Click</a>' } }))).toBeUndefined()
  })

  it('is undefined when the body holds no link', () => {
    expect(getLinkUrl(linking({ body: { value: 'Two ↔ Zwei' } }))).toBeUndefined()
    expect(getLinkUrl(linking({}))).toBeUndefined()
  })

  it('never looks for a link in an annotation without the motivation linking', () => {
    expect(getLinkUrl(annotation({ motivation: 'commenting', body: { value: '<a href="https://d.org/">here</a>' } }))).toBeUndefined()
    expect(getLinkUrl(annotation({ body: { value: 'https://e.org/' } }))).toBeUndefined()
    expect(getLinkUrl(null)).toBeUndefined()
  })
})

describe('hasExternalLink', () => {
  it('is true where a linking annotation has an http(s) link to open', () => {
    expect(hasExternalLink(annotation({ motivation: 'linking', body: { value: 'https://e.org/' } as EmbeddedTextualBody }))).toBe(true)
  })

  it('is false for an unsafe link, any other annotation and nothing', () => {
    expect(hasExternalLink(annotation({ motivation: 'linking', body: { value: '<a href="javascript:alert(1)">x</a>' } as EmbeddedTextualBody }))).toBe(false)
    expect(hasExternalLink(annotation({ motivation: 'commenting', body: { value: 'https://e.org/' } as EmbeddedTextualBody }))).toBe(false)
    expect(hasExternalLink(null)).toBe(false)
  })
})

describe('isVariantAnnotation', () => {
  it('is true for an annotation of the type Variant only', () => {
    expect(isVariantAnnotation(annotation({ body: { value: '', annotationType: 'Variant' } as EmbeddedTextualBody }))).toBe(true)
    expect(isVariantAnnotation(annotation({ body: { value: '', annotationType: 'Comment' } as EmbeddedTextualBody }))).toBe(false)
    expect(isVariantAnnotation(null)).toBe(false)
  })
})
