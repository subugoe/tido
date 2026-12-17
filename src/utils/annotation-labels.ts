import { getAnnotationType, getLinkUrl, getTextualBody, isLinkingAnnotation, isVariantAnnotation } from '@/utils/annotation-data.ts'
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

// The body of an annotation with the motivation 'linking' as the views show it: the link is opened by its
// own action, so only the text counts - its body text, else its description, else the URL it points at.
export function getLinkingBodyText(annotation: Annotation): string {
  return getAnnotationBodyText(annotation) || getAnnotationDescription(annotation) || getLinkUrl(annotation) || ''
}

// How the views show the body of an annotation: a variant by its witnesses and readings, a linking
// annotation by its text only - its link opens through the link action - and any other by its markup.
export type AnnotationBodyKind = 'variant' | 'linking' | 'markup'

export function getAnnotationBodyKind(annotation: Annotation | null | undefined): AnnotationBodyKind {
  if (isVariantAnnotation(annotation)) return 'variant'
  if (isLinkingAnnotation(annotation)) return 'linking'
  return 'markup'
}

// The text of the body as the views show it, e.g. to tell whether it is long: the text of a linking
// annotation as getLinkingBodyText gives it, else the body text.
export function getDisplayedBodyText(annotation: Annotation): string {
  return getAnnotationBodyKind(annotation) === 'linking' ? getLinkingBodyText(annotation) : getAnnotationBodyText(annotation)
}

// The text that names an annotation where it is collapsed or cannot open: its description, else its body text -
// and for a linking annotation without either the URL it points at.
export function getAnnotationSummary(annotation: Annotation): string {
  const summary = getAnnotationDescription(annotation) ?? getAnnotationBodyText(annotation)
  if (summary || !isLinkingAnnotation(annotation)) return summary
  return getLinkUrl(annotation) ?? ''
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
