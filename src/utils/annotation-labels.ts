import { getAnnotationType, getTextualBody } from '@/utils/annotation-data.ts'
import { AnnotationTypeConfigMap } from '@/types'

// How the views name an annotation: by its type and by a short text - its description where the API
// gives one, else the text of its body.

// A text on one line: runs of whitespace, line breaks included, become one space.
export function toOneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

// The text of an annotation's textual body on one line, without markup.
export function getAnnotationBodyText(annotation: Annotation): string {
  const html = getTextualBody(annotation)?.value
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return toOneLine(doc.body.textContent ?? '')
}

// The description of an annotation on one line, or undefined where the API gives none (or an empty one).
export function getAnnotationDescription(annotation: Annotation): string | undefined {
  return annotation.description ? toOneLine(annotation.description) || undefined : undefined
}

// The text that names an annotation where it is collapsed or cannot open: its description, else its body text.
export function getAnnotationSummary(annotation: Annotation): string {
  return getAnnotationDescription(annotation) ?? getAnnotationBodyText(annotation)
}

// The text in the header of an annotation that can open. Collapsed it is the summary; open the body shows
// below, so the header keeps the description only - without one it stays empty rather than repeat the body.
export function getAnnotationHeaderText(annotation: Annotation, expanded: boolean): string {
  return expanded ? getAnnotationDescription(annotation) ?? '' : getAnnotationSummary(annotation)
}

// The name of an annotation's type: its label from the config, else the type itself.
export function getTypeLabel(annotation: Annotation, types: AnnotationTypeConfigMap | undefined): string {
  const type = getAnnotationType(annotation) ?? ''
  return types?.[type]?.label ?? type
}

// An annotation named by its type and its summary, e.g. "Comment: the post-war wasteland".
export function getAnnotationTitle(typeLabel: string, summary: string): string {
  return `${typeLabel}: ${summary}`
}
