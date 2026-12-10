import { RefObject, useEffect, useMemo } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { annotationHighlightKey, highlightedAnnotationTargets } from '@/utils/bookmarking.ts'
import { addBookmarkedTargetStyle, findBookmarkedTargets, removeBookmarkedTargetStyle } from '@/utils/text.ts'
import { reportAnnotationError } from '@/utils/annotation-errors.ts'

// The targets of the highlighted annotation of a bookmarked state in the body of an annotation get the bookmarked
// style - as long as the panel has the highlighted annotation. For the two components showing the body of an
// annotation: the card in list mode (Annotation) and the body in aligned mode (AnnotationBody). The body is rendered by
// GenericTextRenderer, a child of theirs, whose effects run first - so it is in the element of the ref when this
// effect runs. How many elements are highlighted is reported to the panel, which shows the count of all its texts and
// annotation bodies in the footer (see HighlightBadge).
export function useHighlightedTargetsInAnnotation(bodyRef: RefObject<HTMLElement | null>, annotationId: string) {
  const { highlightedMap, reportHighlightedTargetsCount } = usePanel()

  // The selectors of the targets to highlight in the body of this annotation - as long as the panel has the
  // highlighted annotation, i.e. until it goes to another item
  const highlightedSelectors = useMemo(() => {
    if (!highlightedMap) return []
    return highlightedAnnotationTargets(highlightedMap.annotation)
      .filter((target) => target.annotationId === annotationId)
      .map((target) => target.selector)
  }, [highlightedMap, annotationId])

  useEffect(() => {
    const body = bodyRef.current
    if (!body || highlightedSelectors.length === 0) return

    const elements = findBookmarkedTargets(body, highlightedSelectors, (selector) =>
      reportAnnotationError(annotationId, 'styling', new Error(`Invalid selector of the highlighted annotation: ${selector}`), highlightedMap?.annotation))
    elements.forEach((el) => addBookmarkedTargetStyle(el))
    const key = annotationHighlightKey(annotationId)
    reportHighlightedTargetsCount(key, elements.length)

    return () => {
      elements.forEach((el) => removeBookmarkedTargetStyle(el))
      reportHighlightedTargetsCount(key, 0)
    }
  }, [bodyRef, annotationId, highlightedSelectors, highlightedMap, reportHighlightedTargetsCount])
}
