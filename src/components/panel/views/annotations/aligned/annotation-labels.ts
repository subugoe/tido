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

// The text that names an annotation while it is collapsed: its description where the API gives one,
// else - as before - the text of its body. Open, a row shows the body itself.
export function getAnnotationSummary(annotation: Annotation): string {
  const description = annotation.description?.replace(/\s+/g, ' ').trim()
  return description || getAnnotationLabel(annotation)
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
