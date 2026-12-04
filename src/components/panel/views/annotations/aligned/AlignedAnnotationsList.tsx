import { FC, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { usePanel } from '@/contexts/PanelContext.tsx'
import * as detailOverlay from '@/utils/detail-overlay.ts'
import { cn } from '@/lib/utils.ts'
import AlignedItemView from '@/components/panel/views/annotations/aligned/AlignedItemView.tsx'
import AlignedDetailOverlay from '@/components/panel/views/annotations/aligned/AlignedDetailOverlay.tsx'
import { useAlignedAnnotations } from '@/components/panel/views/annotations/aligned/useAlignedAnnotations.ts'
import { useTextShifts } from '@/components/panel/views/annotations/aligned/useTextShifts.ts'
import { useAlignedLayout } from '@/components/panel/views/annotations/aligned/useAlignedLayout.ts'
import { useLeadFollowsSelection } from '@/components/panel/views/annotations/aligned/useLeadFollowsSelection.ts'
import { useDetailOverlay } from '@/components/panel/views/annotations/aligned/useDetailOverlay.ts'
import { usePublishChildAnnotationColumn } from '@/components/panel/views/annotations/aligned/usePublishChildAnnotationColumn.ts'

interface Props {
  // the element the detail overlay is rendered into - over the list, outside of what scrolls
  overlayHost: HTMLElement | null
}

// The aligned annotations column: one entry per annotation at the height its target has on screen.
// The targets are only measured again when the layout of a text or the annotations view changes;
// the aligned items are grouped again when a text is scrolled apart from the leading one (see
// aligned-layout.ts) or another text leads - never while the texts scroll together. The annotations
// view follows the leading text (see Scroller). A selected annotation opens as an overlay over the aligned item
// that shows it.
const AlignedAnnotationsList: FC<Props> = ({ overlayHost }) => {
  const { selectedAnnotation, getScroller } = usePanel()
  const { textAnnotations, shownIds, annotationsById, childrenById, parentOf } = useAlignedAnnotations()
  const { shifts, followLead } = useTextShifts(textAnnotations)
  const { layout, entriesById, itemByAnnotation } = useAlignedLayout(textAnnotations, shifts)
  const layoutReady = layout !== null

  // The annotation of the column a selection hangs off - the selected one itself, if it stands there.
  const rootOf = useCallback((id: string | undefined) => {
    if (!id) return null
    return detailOverlay.getAncestorChain(id, parentOf, (candidate) => entriesById.has(candidate))[0] ?? null
  }, [parentOf, entriesById])
  const selectedRoot = rootOf(selectedAnnotation?.annotation?.id)

  const { scrollTextToEntry } = useLeadFollowsSelection({ entriesById, rootOf, followLead, layoutReady })

  const lookup = useMemo<AlignedColumnLookup>(
    () => ({ annotationsById, entriesById, itemByAnnotation, parentOf }),
    [annotationsById, entriesById, itemByAnnotation, parentOf]
  )

  const { overlay, anchorItem, anchor, focusRequest, listRef, overlayActions, onSelect, onOpenGroup } = useDetailOverlay({
    layoutReady, lookup, selectedRoot, shownIds, scrollTextToEntry
  })

  usePublishChildAnnotationColumn({ overlay, lookup, overlayActions, scrollTextToEntry })

  const childrenOf = useCallback((id: string) => childrenById.get(id) ?? [], [childrenById])

  if (!layout) return null

  return <>
    <div
      ref={listRef}
      data-aligned-list
      // with an overlay open the other aligned items step back, but stay usable
      className={cn('relative', overlay && '[&>[data-aligned-item]:not([data-open])]:opacity-50')}
      style={{ height: layout.innerHeight }}
    >
      {layout.items.map((item) => <AlignedItemView
        key={item.id}
        item={item}
        childrenOf={childrenOf}
        onSelect={onSelect}
        onOpenGroup={onOpenGroup}
        open={item === anchorItem}
      />)}
    </div>
    {overlayHost && createPortal(<AlignedDetailOverlay
      overlay={overlay}
      anchor={anchor}
      listRef={listRef}
      scrollContainer={getScroller().getAnnotations()}
      annotationsById={annotationsById}
      childrenOf={childrenOf}
      actions={overlayActions}
      focusRequest={focusRequest}
    />, overlayHost)}
  </>
}

export default AlignedAnnotationsList
