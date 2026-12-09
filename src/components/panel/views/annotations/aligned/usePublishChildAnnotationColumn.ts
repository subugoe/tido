import { useEffect, useLayoutEffect, useRef } from 'react'
import { useChildAnnotationColumn } from '@/contexts/ChildAnnotationColumnContext.tsx'

interface Options {
  overlay: DetailOverlay | null
  lookup: AlignedColumnLookup
  overlayActions: DetailOverlayActions
  scrollTextToEntry: (annotationId: string) => void
}

// A child annotation chosen below the selected row opens in a column right of the aligned list. It goes to the
// column through a context, as the column stands next to the list, not in it.
export function usePublishChildAnnotationColumn({ overlay, lookup, overlayActions, scrollTextToEntry }: Options) {
  const { annotationsById, entriesById } = lookup
  const { setModel: setColumnModel } = useChildAnnotationColumn()
  // the row the open child annotation hangs off, and that child annotation - none without one
  const rootId = overlay?.openChild ? overlay.selectedRow : null
  const childId = rootId ? overlay.openChild : null
  // The column calls back into the latest render's handlers, not the ones of the render that published it.
  const latestHandlers = useRef({ overlayActions, scrollTextToEntry })
  useLayoutEffect(() => {
    latestHandlers.current = { overlayActions, scrollTextToEntry }
  })

  useEffect(() => {
    if (!rootId) {
      setColumnModel(null)
      return
    }
    setColumnModel({
      rootId,
      childId,
      annotationsById,
      rootContentUrl: entriesById.get(rootId)?.contentUrl ?? null,
      close: () => latestHandlers.current.overlayActions.setOpenChild(rootId, null),
      showInText: () => latestHandlers.current.scrollTextToEntry(rootId),
      escape: () => latestHandlers.current.overlayActions.escape()
    })
  }, [rootId, childId, annotationsById, entriesById, setColumnModel])

  useEffect(() => () => setColumnModel(null), [])
}
