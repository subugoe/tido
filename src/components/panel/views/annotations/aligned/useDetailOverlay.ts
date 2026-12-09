import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { SelectedAnnotation } from '@/types'
import { getItemHeight, getMemberIds } from '@/utils/aligned-layout.ts'
import * as detailOverlay from '@/utils/detail-overlay.ts'

interface Options {
  layoutReady: boolean
  lookup: AlignedColumnLookup
  // the annotation of the column the selection hangs off
  selectedRoot: string | null
  // the ids of every annotation shown in the column
  shownIds: Set<string>
  scrollTextToEntry: (annotationId: string) => void
}

// The detail overlay of the aligned column: at most one, laid over the aligned item it stands for. Several
// of its rows may be open, one of them selected. It follows the selection and the selection follows it -
// the selected annotation is what the overlay shows deepest down. Its state is mirrored in a ref, so a handler can work out the next state and act
// on it (focus, selection) in one go.
export function useDetailOverlay({ layoutReady, lookup, selectedRoot, shownIds, scrollTextToEntry }: Options) {
  const { annotationsById, entriesById, itemByAnnotation, parentOf } = lookup
  const { panelId, panelState, selectedAnnotation, setSelectedAnnotation } = usePanel()
  const [overlay, setOverlayValue] = useState<DetailOverlay | null>(null)
  const overlayRef = useRef(overlay)
  const [focusRequest, setFocusRequest] = useState(0)
  // an annotation of the aligned item the last overlay was opened from - the focus goes back there on closing
  const openedFromIdRef = useRef<string | null>(null)
  const setOpenedFromId = (id: string | null) => { openedFromIdRef.current = id }
  const listRef = useRef<HTMLDivElement>(null)

  const setOverlay = useCallback((next: DetailOverlay | null) => {
    overlayRef.current = next
    setOverlayValue(next)
    return next
  }, [])

  // Closes the overlay and forgets where it was opened from - the focus goes nowhere.
  const reset = useCallback(() => {
    setOverlay(null)
    setOpenedFromId(null)
  }, [setOverlay])

  const requestFocus = useCallback(() => setFocusRequest((n) => n + 1), [])

  const select = useCallback((annotation: Annotation | null, contentUrl?: string) => {
    if (!annotation) return
    setSelectedAnnotation({ annotation, origin: 'annotation', contentUrl })
  }, [])

  // The selection is what the overlay shows deepest down: the open child annotation of its selected row,
  // else that row - with no row selected there is none. A child annotation is selected in the text of
  // the annotation it hangs off, which is the one that leads then.
  const selectDeepest = useCallback((next: DetailOverlay | null) => {
    const row = next?.selectedRow
    if (!row) {
      setSelectedAnnotation(null)
      return
    }
    select(annotationsById.get(next.openChild ?? row) ?? null, entriesById.get(row)?.contentUrl)
  }, [annotationsById, entriesById, select])

  // The detail overlay closes when the panel moves on to another TextAPI item.
  useEffect(reset, [panelState?.item?.id])

  // The overlay follows the selection: whatever selects an annotation of the column - its entry, its
  // target in the text, the popover, the config or a bookmark - opens the overlay of its aligned item, with its
  // row open and selected; rows open next to it stay open. A selected child annotation opens the overlay of the annotation it hangs off, with the
  // child annotation of the first level on its way down open in the column - there is no deeper level.
  // Taking the selection away collapses the selected row: a group stays open, a single annotation closes.
  // Only a change of the selection does this - a regrouping of the column keeps the overlay as it is.
  // A selection whose annotation is not in the column yet - made before its text had rendered its
  // target, as one from the config - waits for a layout that has it.
  const appliedSelectionRef = useRef<SelectedAnnotation | null>(null)
  useEffect(() => {
    const annotation = selectedAnnotation?.annotation
    if (!layoutReady) {
      appliedSelectionRef.current = null
      return
    }
    if (appliedSelectionRef.current === selectedAnnotation) return
    if (!annotation) {
      appliedSelectionRef.current = selectedAnnotation
      const open = overlayRef.current
      if (open) setOverlay(detailOverlay.isGroupOverlay(open) ? detailOverlay.selectRow(open, null) : null)
      return
    }

    const chain = detailOverlay.getAncestorChain(annotation.id, parentOf, (id) => itemByAnnotation.has(id))
    if (chain.length === 0) return
    appliedSelectionRef.current = selectedAnnotation

    const [root, child] = chain
    const prev = overlayRef.current
    let next = detailOverlay.openOverlay(prev, getMemberIds(itemByAnnotation.get(root)), root)
    if (child) next = detailOverlay.setOpenChild(next, root, child)
    setOverlay(next)
    const opened = next?.key !== prev?.key
    if (opened) setOpenedFromId(root)

    // the focus moves along only for what the user did - not for a selection made on load - and
    // only to an overlay that was not open yet, so it stays on a row the user opened
    const byUser = selectedAnnotation.origin === 'annotation' || selectedAnnotation.origin === 'text'
    if (byUser && opened) requestFocus()
  }, [selectedAnnotation, layoutReady, itemByAnnotation])

  // A filter that takes members away takes them out of the overlay too - and the selection with the
  // member it hangs off. A single annotation left in the overlay is open only as the selected one.
  // Only a change of the filters does this - a change of the selection is handled above.
  useEffect(() => {
    const prev = overlayRef.current
    const next = setOverlay(detailOverlay.pruneOverlay(prev, (id) => shownIds.has(id)))
    if (selectedRoot && prev?.annotationIds.includes(selectedRoot) && !shownIds.has(selectedRoot)) {
      setSelectedAnnotation(null)
      return
    }
    if (next && !detailOverlay.isGroupOverlay(next) && next.selectedRow !== selectedRoot) setOverlay(null)
  }, [shownIds])

  // The aligned item the overlay is attached to: the one holding the selected member, else its selected row,
  // else any member - it re-attaches when the column regroups. With none of them left in the
  // column the overlay closes.
  const anchorItem = useMemo(() => {
    if (!overlay) return null
    const preferred = detailOverlay.getAnchorId(overlay, selectedAnnotation?.annotation?.id)
    return itemByAnnotation.get(preferred)
      ?? overlay.annotationIds.map((id) => itemByAnnotation.get(id)).find(Boolean)
      ?? null
  }, [overlay, selectedAnnotation, itemByAnnotation])

  useEffect(() => {
    if (layoutReady && overlay && !anchorItem) setOverlay(null)
  }, [layoutReady, overlay, anchorItem])

  const anchor = useMemo<OverlayAnchor | null>(() => anchorItem
    ? { y: anchorItem.y, height: getItemHeight(anchorItem) }
    : null, [anchorItem])

  // The focus goes back to the aligned item the overlay was opened from, without scrolling anything there -
  // the column follows the text.
  const focusOpenedFromItem = () => requestAnimationFrame(() => {
    const id = openedFromIdRef.current
    if (!id) return
    const entry = listRef.current?.querySelector(`[data-annotation="${CSS.escape(id)}"]`)
    const button = entry?.closest('[data-aligned-item]')?.querySelector(':scope > button') as HTMLElement | null
    button?.focus({ preventScroll: true })
  })

  // A closed overlay leaves nothing selected.
  const close = () => {
    setOverlay(null)
    setSelectedAnnotation(null)
    focusOpenedFromItem()
  }

  const focusInPanel = (selector: string) => requestAnimationFrame(() => {
    const button = document.getElementById(panelId)?.querySelector(selector) as HTMLElement | null
    button?.focus()
  })

  // Rebuilt on every render: each action works on the latest state through the ref, and the
  // child annotation column calls into the latest ones (see usePublishChildAnnotationColumn).
  const overlayActions: DetailOverlayActions = {
    close,
    // Several rows may be open, one of them selected. A click on the selected row collapses it and takes
    // the selection away; a click on any other row - collapsed or open - selects it: the selection moves
    // over and the rows open stay open.
    toggleRow: (annotationId) => {
      if (overlayRef.current?.selectedRow === annotationId) {
        selectDeepest(setOverlay(detailOverlay.selectRow(overlayRef.current, null)))
        return
      }
      // selecting a row's annotation opens and selects the row through the selection
      select(annotationsById.get(annotationId) ?? null, entriesById.get(annotationId)?.contentUrl)
    },
    setOpenChild: (rowId, child) => {
      selectDeepest(setOverlay(detailOverlay.setOpenChild(overlayRef.current, rowId, child)))
    },
    escape: () => {
      const prev = overlayRef.current
      const next = detailOverlay.closeDeepest(prev)
      if (!next) {
        close()
        return
      }
      setOverlay(next)
      selectDeepest(next)
      // the focus may have been in what just closed - it goes to the button that opens it again
      const closedChild = prev?.openChild
      const collapsedRow = prev?.selectedRow ?? prev?.openRows[0]
      if (closedChild) focusInPanel(`[data-child-annotation-link="${CSS.escape(closedChild)}"] > button`)
      else if (collapsedRow) focusInPanel(`[data-annotation-row="${CSS.escape(collapsedRow)}"] > button`)
    },
    backToItem: () => {
      if (overlay) scrollTextToEntry(detailOverlay.getAnchorId(overlay, selectedAnnotation?.annotation?.id))
    }
  }

  // A click on the annotations view outside of an aligned item deselects and closes the overlay.
  // Looked up in the DOM, not through the scroller: the annotations view hands its container to the
  // scroller in its own effect, which runs after this one on mount.
  useEffect(() => {
    const annotationsContainer = document.getElementById(panelId)?.querySelector('[data-annotations-scroll-container]') as HTMLElement | null
    if (!annotationsContainer) return
    const controller = new AbortController()

    annotationsContainer.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('[data-annotation], [data-annotation-group]')) return
      setSelectedAnnotation(null)
      reset()
    }, { signal: controller.signal })

    return () => controller.abort()
  }, [panelId])

  // An entry opens its overlay - also when it is selected already, as its overlay may have been closed.
  const onSelect = useCallback((entry: AlignedEntry) => {
    const id = entry.annotation.id
    if (selectedAnnotation?.annotation?.id === id) {
      const item = itemByAnnotation.get(id)
      if (!item) return
      setOverlay(detailOverlay.openOverlay(overlayRef.current, getMemberIds(item), id))
      setOpenedFromId(id)
      requestFocus()
      return
    }
    select(entry.annotation, entry.contentUrl)
  }, [selectedAnnotation, select, itemByAnnotation])

  // A group opens as one overlay, replacing whatever was open. Opening it selects nothing: a selection
  // hanging off a member stays, with its row open - any other one is taken away.
  const onOpenGroup = useCallback((item: AlignedItem) => {
    const ids = getMemberIds(item)
    const row = selectedRoot && ids.includes(selectedRoot) ? selectedRoot : null
    const prev = overlayRef.current
    const sameGroup = prev?.key === detailOverlay.getOverlayKey(ids)
    const selectedId = selectedAnnotation?.annotation?.id
    let next = detailOverlay.openOverlay(sameGroup ? prev : null, ids, row)
    if (row && selectedId !== row) next = detailOverlay.setOpenChild(next, row, selectedId)
    setOverlay(next)
    if (!row && selectedAnnotation) setSelectedAnnotation(null)
    setOpenedFromId(ids[0])
    requestFocus()
  }, [selectedAnnotation, selectedRoot])

  return { overlay, anchorItem, anchor, focusRequest, listRef, overlayActions, onSelect, onOpenGroup }
}
