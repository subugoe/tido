interface AnnotationOptions extends Partial<Annotation> {
  // the markup of the textual body
  html?: string
  // the type of the annotation, carried by its body
  annotationType?: string
}

// An annotation for tests: a textual body holding `html` of the type `annotationType`, everything else from `overrides`.
export function createAnnotation({ html = '<p>The body text</p>', annotationType = 'Comment', ...overrides }: AnnotationOptions = {}): Annotation {
  return {
    id: 'https://example.org/annotations/1',
    created: '2026-01-01',
    modified: '2026-01-01',
    target: 'https://example.org/target',
    body: { type: 'TextualBody', value: html, format: 'text/html', annotationType } as EmbeddedTextualBody,
    ...overrides,
  }
}
