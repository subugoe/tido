import { useEffect, useLayoutEffect, useRef } from 'react'
import { useSubAnnotationColumn } from '@/contexts/SubAnnotationColumnContext.tsx'

interface Options {
  overlay: DetailOverlay | null
  lookup: AlignedColumnLookup
  overlayActions: DetailOverlayActions
  scrollTextToEntry: (annotationId: string) => void
}

// A sub-annotation chosen below the open row opens in a column right of the aligned list. It goes to the
// column through a context, as the column stands next to the list, not in it.
export function usePublishSubAnnotationColumn({ overlay, lookup, overlayActions, scrollTextToEntry }: Options) {
  const { annotationsById, entriesById } = lookup
  const { setModel: setColumnModel } = useSubAnnotationColumn()
  // the row the open sub-annotation hangs off, and that sub-annotation - none without one
  const rootId = overlay?.openChild ? overlay.openRow : null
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
