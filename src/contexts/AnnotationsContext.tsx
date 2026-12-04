import { createContext, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getFilteredAnnotations } from '@/utils/annotations.ts'
import { hasAnnotations, visibleTextSources } from '@/utils/panel-views.ts'
import { PanelViewState } from '@/types'
import { getAnnotationType } from '@/utils/annotation-data.ts'
import { CustomError } from '@/utils/custom-error.ts'

type MatchedMaps = {[id: string]: MatchedAnnotationsMap}

type State = {
  // Computed in PanelContext via useFilteredAnnotations, passed through for the annotations view components
  filteredAnnotations: Annotation[],
  matchedMaps: MatchedMaps,
  updateMatchedMap: (id: string, map: MatchedAnnotationsMap) => void,
  alignmentLoading: boolean,
  setAlignmentLoading: (value: boolean) => void
}

const AnnotationsContext = createContext<State>(null)

// Deduplicated in case two views show the same text.
export function getVisibleContentUrls(panelViews: PanelViewState[] | undefined, item: Item | undefined): string[] {
  return [...new Set(visibleTextSources({ panelViews: panelViews ?? [], item: item ?? null }).map(source => source.contentUrl))]
}

// Derives the filtered annotations of the visible text views (in panelViews order), without tooltip types.
// It is called from PanelProvider, so the result is part of PanelContext and available outside the annotations view
// (e.g. for the header badge). The previous list is kept as long as it holds the same annotations in the
// same order - switching views often leads to the same list again, and a new one would make the annotations view
// lay out its cards again for nothing.
export function useFilteredAnnotations(
  textMatchedMaps: MatchedMaps,
  panelViews: PanelViewState[] | undefined,
  item: Item | undefined,
  tooltipTypes: string[] | undefined
): Annotation[] {
  const previous = useRef<Annotation[]>([])

  return useMemo(() => {
    const annotations = getVisibleContentUrls(panelViews, item).flatMap(contentUrl => {
      const map = textMatchedMaps[contentUrl]
      if (!map) return []
      return getFilteredAnnotations(map).filter(a => !(tooltipTypes ?? []).includes(getAnnotationType(a)))
    })

    const unchanged = annotations.length === previous.current.length
      && annotations.every((annotation, i) => annotation === previous.current[i])
    if (!unchanged) previous.current = annotations
    return previous.current
  }, [textMatchedMaps, panelViews, item, tooltipTypes])
}

// True while the filtered annotations are not final yet: the panel is still loading, or a visible text has
// not been matched against the item's annotations. Without an annotation collection, when it could not be
// loaded or when the panel has no annotations view (see hasAnnotations), no match is waited for.
export function useAnnotationsPending(
  textMatchedMaps: MatchedMaps,
  panelViews: PanelViewState[] | undefined,
  item: Item | undefined,
  loading: boolean,
  annotationsError: CustomError | null
): boolean {
  return useMemo(() => {
    if (loading) return true
    if (!item?.annotationCollection || annotationsError || !hasAnnotations(panelViews ?? [])) return false
    return getVisibleContentUrls(panelViews, item).some(contentUrl => !textMatchedMaps[contentUrl])
  }, [textMatchedMaps, panelViews, item, loading, annotationsError])
}

export const AnnotationsProvider = ({ children }: { children: ReactNode }) => {
  const { annotationsMode, filteredAnnotations } = usePanel()
  const [alignmentLoading, setAlignmentLoading] = useState(false)
  const [matchedMaps, setMatchedMaps ] = useState<MatchedMaps>({})

  // The aligned list loads until it has positioned its cards against their targets - it ends the loading
  // itself. Without annotations to list it is not shown at all (EmptyAnnotations is), so there is nothing to
  // wait for: e.g. when no text view is visible, as only the annotations of visible texts are listed.
  const hasFilteredAnnotations = filteredAnnotations.length > 0
  useEffect(() => {
    setAlignmentLoading(annotationsMode === 'aligned' && hasFilteredAnnotations)
  }, [annotationsMode, hasFilteredAnnotations])

  function updateMatchedMap(id: string, map: MatchedAnnotationsMap) {
    setMatchedMaps((prev) => {
      if (map === null) {
        if (prev[id]) {
          // When annotations from the given content url should disappear, remove that key and return the rest
          return Object.keys(prev).reduce((acc: {[contentUrl: string]: MatchedAnnotationsMap}, key) => {
            if (key !== id) acc[key] = prev[key]
            return acc
          }, {})
        }
        // If the given content url was present at all and the caller is trying to add "null" as map,
        // avoid it and return the old value
        return prev
      }

      // If a new value for a map exists, just update it
      return {
        ...prev,
        [id]: map
      }
    })
  }

  return (
    <AnnotationsContext.Provider value={{
      filteredAnnotations,
      matchedMaps,
      updateMatchedMap,
      alignmentLoading,
      setAlignmentLoading
    }}>
      {children}
    </AnnotationsContext.Provider>
  )
}

export const useAnnotations = () => {
  const context = useContext(AnnotationsContext)

  if (context === undefined)
    throw new Error('useAnnotations must be used within a AnnotationsProvider')

  return context
}
