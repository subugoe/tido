import { useCallback, useMemo } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getVisibleContentUrls } from '@/contexts/AnnotationsContext.tsx'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { getFilteredAnnotations, getSource } from '@/utils/annotations.ts'
import { getAnnotationTargets, getAnnotationType } from '@/utils/annotation-data.ts'

// The annotation another one hangs off: the source of its first target, if that is an annotation of the panel.
function getParentId(annotation: Annotation, annotationsById: Map<string, Annotation>): string | null {
  const target = getAnnotationTargets(annotation)[0]
  const parentId = target ? getSource(target).id : null
  return parentId && annotationsById.has(parentId) ? parentId : null
}

// The annotations the aligned column works with: the ones shown for each visible text, and all
// annotations of the panel with their child annotations.
export function useAlignedAnnotations() {
  const { panelState, annotations, matchedAnnotationsMaps } = usePanel()
  const { annotations: annotationsConfig } = useConfig()

  const panelViews = panelState?.panelViews
  const tooltipTypes = annotationsConfig?.tooltipTypes
  const crossRefType = annotationsConfig?.crossRefContentType

  // The visible texts in panel order with the annotations shown for each of them.
  const textAnnotations = useMemo<AlignedTextAnnotations[]>(() => getVisibleContentUrls(panelViews, panelState?.item).map((contentUrl) => {
    const map = matchedAnnotationsMaps[contentUrl]
    const annotations = map
      ? getFilteredAnnotations(map).filter((a) => !(tooltipTypes ?? []).includes(getAnnotationType(a)))
      : []
    return { contentUrl, annotations }
  }), [panelViews, panelState?.item, matchedAnnotationsMaps, tooltipTypes])

  // The ids of every annotation shown in the column.
  const shownIds = useMemo(() => new Set(textAnnotations.flatMap((t) => t.annotations.map((a) => a.id))), [textAnnotations])

  // The child annotations of an annotation are the ones targeting its body - taken the way the
  // annotation card lists them, without cross references and tooltip types.
  const { annotationsById, childrenById } = useMemo(() => {
    const annotationsById = new Map<string, Annotation>()
    const childrenById = new Map<string, Annotation[]>()
    ;(annotations ?? []).forEach((annotation) => annotationsById.set(annotation.id, annotation))
    ;(annotations ?? []).forEach((annotation) => {
      const type = getAnnotationType(annotation)
      if (type === 'CrossRef' || type === crossRefType || (tooltipTypes ?? []).includes(type)) return
      const parentId = getParentId(annotation, annotationsById)
      if (!parentId) return
      childrenById.set(parentId, [...(childrenById.get(parentId) ?? []), annotation])
    })
    return { annotationsById, childrenById }
  }, [annotations, crossRefType, tooltipTypes])

  const parentOf = useCallback((id: string) => {
    const annotation = annotationsById.get(id)
    return annotation ? getParentId(annotation, annotationsById) : null
  }, [annotationsById])

  return { textAnnotations, shownIds, annotationsById, childrenById, parentOf }
}
