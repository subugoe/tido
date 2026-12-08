import { useConfig } from '@/contexts/ConfigContext.tsx'
import { getAnnotationType, getTextualBody } from '@/utils/annotation-data.ts'

// How the aligned items, the detail overlay and the child annotation column name an annotation.

// The text of an annotation on one line: its textual body without markup.
export function getAnnotationLabel(annotation: Annotation): string {
  const html = getTextualBody(annotation)?.value
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

// The name of an annotation's type: its label from the config, else the type itself.
export function useTypeLabel() {
  const { annotations: annotationsConfig } = useConfig()
  return (annotation: Annotation) => {
    const type = getAnnotationType(annotation) ?? ''
    return annotationsConfig?.types?.[type]?.label ?? type
  }
}

// An annotation named by its type and its text, e.g. "Comment: the post-war wasteland".
export function getAnnotationTitle(typeLabel: string, label: string): string {
  return `${typeLabel}: ${label}`
}
