import { FC, RefObject, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useSetHoveredAnnotations } from '@/contexts/TextContext.tsx'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowUp, X } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { cn } from '@/lib/utils.ts'
import { isGroupOverlay, placeOverlay } from '@/utils/detail-overlay.ts'
import AnnotationRow, { RowBody } from '@/components/panel/views/annotations/aligned/AnnotationRow.tsx'
import { getAnnotationDescription, getAnnotationSummary, getAnnotationTitle } from '@/utils/annotation-labels.ts'
import { useTypeLabel } from '@/components/panel/views/annotations/useAnnotationLabels.ts'
import TypeBadge from '@/components/panel/views/annotations/TypeBadge.tsx'
import { getFrameClass } from '@/components/panel/views/annotations/aligned/frame.ts'
import { onEscapeKey } from '@/components/panel/views/annotations/aligned/keyboard.ts'
import GroupTitle, { useGroupName } from '@/components/panel/views/annotations/aligned/GroupTitle.tsx'

// The share of the annotations view an overlay may take at most. Its body scrolls beyond that.
const OVERLAY_MAX_HEIGHT_SHARE = 0.7

interface Placement {
  top: number
  left: number
  width: number
  maxHeight: number
  // the edge of the view the overlay sticks to while its aligned item is out of view
  edge: OverlayEdge
}

interface Props {
  overlay: DetailOverlay | null
  anchor: OverlayAnchor | null
  // the aligned list the anchor is measured in, and what scrolls it
  listRef: RefObject<HTMLElement>
  scrollContainer: HTMLElement | null
  annotationsById: Map<string, Annotation>
  childrenOf: ChildrenOf
  actions: DetailOverlayActions
  // asks the overlay's header to take the focus, with a counter so it can ask again
  focusRequest: number
}

// The detail overlay: opened over the aligned item it shows, moving with it - the body of a single
// annotation, or the annotations of a group as rows.
// The list around it stays readable and usable - another aligned item switches the overlay to it.
const AlignedDetailOverlay: FC<Props> = ({ overlay, anchor, listRef, scrollContainer, annotationsById, childrenOf, actions, focusRequest }) => {
  const { t } = useTranslation()
  const getTypeLabel = useTypeLabel()
  const getGroupName = useGroupName()
  const setHoveredAnnotations = useSetHoveredAnnotations()
  const overlayRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLHeadingElement>(null)
  const headingId = useId()
  const bodyId = useId()
  const [placement, setPlacement] = useState<Placement | null>(null)
  // Where the pointer is: on a row of a group, elsewhere on the overlay, or outside of it.
  // While it is in the overlay, the hover the overlay sets marks the targets in the text only - its
  // rows show their own hover, so a group hovered as a whole does not light up every row.
  const [pointer, setPointer] = useState<'none' | 'overlay' | 'row'>('none')

  // Follows the aligned item on every scroll and every change of size - at most once a frame.
  useLayoutEffect(() => {
    const el = overlayRef.current
    const host = el?.parentElement
    const list = listRef.current
    if (!el || !host || !list || !anchor) return

    let frame = 0
    const place = () => {
      frame = 0
      const hostRect = host.getBoundingClientRect()
      const listRect = list.getBoundingClientRect()
      const maxHeight = Math.round(hostRect.height * OVERLAY_MAX_HEIGHT_SHARE)
      const overlayHeight = Math.min(el.offsetHeight, maxHeight)
      const itemTop = listRect.top - hostRect.top + anchor.y
      const { top, edge } = placeOverlay(itemTop, anchor.height, overlayHeight, hostRect.height)
      const next = { top, left: listRect.left - hostRect.left, width: listRect.width, maxHeight, edge }
      setPlacement((prev) => prev && prev.top === next.top && prev.left === next.left && prev.width === next.width
        && prev.maxHeight === next.maxHeight && prev.edge === next.edge ? prev : next)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(place) }

    place()
    const observer = new ResizeObserver(schedule)
    observer.observe(el)
    observer.observe(host)
    scrollContainer?.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scrollContainer?.removeEventListener('scroll', schedule)
    }
  }, [anchor?.y, anchor?.height, overlay?.key, scrollContainer])

  // The header takes the focus once the overlay is placed - hidden until then, it could not.
  const placed = placement !== null
  const focusedRequest = useRef(0)
  useEffect(() => {
    if (!placed || focusRequest === focusedRequest.current) return
    focusedRequest.current = focusRequest
    headerRef.current?.focus({ preventScroll: true })
  }, [focusRequest, placed])

  useEffect(() => {
    if (!overlay) setPlacement(null)
  }, [overlay])

  if (!overlay || !anchor) return null

  const annotations = overlay.annotationIds.map((id) => annotationsById.get(id)).filter(Boolean)
  if (annotations.length === 0) return null

  const isGroup = isGroupOverlay(overlay)
  // the annotation of a single overlay - for a group, its first member
  const firstAnnotation = annotations[0]
  const typeLabel = getTypeLabel(firstAnnotation)
  const selected = !isGroup
  const hovered = pointer === 'overlay'
  const description = getAnnotationDescription(firstAnnotation)
  const title = isGroup ? getGroupName(annotations.length) : getAnnotationTitle(typeLabel, getAnnotationSummary(firstAnnotation))

  const openChild = (rowId: string) => (child: Annotation) => {
    const open = overlay.selectedRow === rowId && overlay.openChild === child.id
    actions.setOpenChild(rowId, open ? null : child.id)
  }

  return <section
    ref={overlayRef}
    data-detail-overlay={overlay.key}
    data-edge={placement?.edge ?? undefined}
    aria-labelledby={headingId}
    onKeyDown={onEscapeKey(actions.escape)}
    onMouseOver={(e) => setPointer(isGroup && (e.target as Element).closest('[data-annotation-row]') ? 'row' : 'overlay')}
    onMouseLeave={() => setPointer('none')}
    data-hovered={hovered || undefined}
    data-selected={selected || undefined}
    className={cn(
      'pointer-events-auto absolute z-30 flex flex-col rounded-lg border bg-background shadow-lg',
      // a single annotation's overlay is its selection. A group's overlay shows only a hover;
      // its rows carry the selection.
      getFrameClass(selected, hovered, 'border-border'),
      // until it is measured it waits out of sight, so it never shows at the wrong place
      !placement && 'invisible'
    )}
    style={placement ? { top: placement.top, left: placement.left, width: placement.width, maxHeight: placement.maxHeight } : undefined}
  >
    {/* The header stands where the aligned item stands, so it hovers what the aligned item does: every member of
        a group, or the single annotation. */}
    <div
      className="flex shrink-0 items-center gap-1 pr-1"
      style={{ minHeight: anchor.height }}
      onMouseEnter={() => setHoveredAnnotations(overlay.annotationIds)}
      onMouseLeave={() => setHoveredAnnotations(null)}
    >
      <h3
        ref={headerRef}
        id={headingId}
        tabIndex={-1}
        data-cy="detail-overlay-header"
        aria-label={title}
        className="flex min-w-0 flex-1 items-center gap-2 px-2 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
      >
        {isGroup
          ? <GroupTitle count={annotations.length} />
          : <>
            <TypeBadge label={typeLabel} />
            {description && <span aria-hidden className="min-w-0 flex-1 truncate font-normal">{description}</span>}
          </>}
      </h3>
      {placement?.edge && <Button size="xs" variant="ghost" onClick={actions.backToItem} data-cy="detail-overlay-back">
        {placement.edge === 'top' ? <ArrowUp /> : <ArrowDown />}
        {t('back_to_entry')}
      </Button>}
      <Button size="iconSm" variant="ghost" aria-label={t('close_details')} onClick={actions.close} data-cy="detail-overlay-close">
        <X />
      </Button>
    </div>

    {/* A single annotation shows its body right away; a group lists its members as rows - several may be
        open, one of them selected. */}
    {/* the body starts where the text of the type label does: heading padding, badge padding */}
    {!isGroup && <div
      id={bodyId}
      data-annotation-row={firstAnnotation.id}
      onMouseEnter={() => setHoveredAnnotations([firstAnnotation.id])}
      onMouseLeave={() => setHoveredAnnotations(null)}
      className="flex min-h-0 flex-col gap-2 overflow-y-auto border-t border-border pl-3.5 pr-3 py-2"
    >
      <RowBody
        annotation={firstAnnotation}
        childrenOf={childrenOf}
        openChildId={overlay.openChild}
        onOpenChild={openChild(firstAnnotation.id)}
      />
    </div>}

    {isGroup && <ul id={bodyId} className="flex min-h-0 flex-col gap-0.5 overflow-y-auto border-t border-border px-1.5 py-1">
      {annotations.map((annotation) => <AnnotationRow
        key={annotation.id}
        annotation={annotation}
        expanded={overlay.openRows.includes(annotation.id)}
        selected={overlay.selectedRow === annotation.id}
        showTextHover={pointer === 'none'}
        childrenOf={childrenOf}
        onToggle={() => actions.toggleRow(annotation.id)}
        openChildId={overlay.selectedRow === annotation.id ? overlay.openChild : null}
        onOpenChild={openChild(annotation.id)}
      />)}
    </ul>}
  </section>
}

export default AlignedDetailOverlay
