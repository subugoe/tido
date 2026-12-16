// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { getAnnotationLabel, getAnnotationSummary } from '@/components/panel/views/annotations/aligned/annotation-labels.ts'

function annotation(overrides: Partial<Annotation> = {}): Annotation {
  return {
    id: 'https://example.org/annotations/1',
    created: '2026-01-01',
    modified: '2026-01-01',
    target: 'https://example.org/target',
    body: { type: 'TextualBody', value: '<p>The <b>post-war</b>\n wasteland</p>', format: 'text/html' } as EmbeddedTextualBody,
    ...overrides,
  }
}

describe('getAnnotationSummary', () => {
  it('names the annotation by its description where it has one', () => {
    expect(getAnnotationSummary(annotation({ description: '  A short\n description ' }))).toBe('A short description')
  })

  it('falls back to the text of the body without a description', () => {
    expect(getAnnotationSummary(annotation())).toBe('The post-war wasteland')
  })

  it('falls back to the text of the body for an empty description', () => {
    expect(getAnnotationSummary(annotation({ description: '   ' }))).toBe('The post-war wasteland')
  })

  it('leaves the body text to getAnnotationLabel', () => {
    expect(getAnnotationLabel(annotation({ description: 'A short description' }))).toBe('The post-war wasteland')
  })
})
