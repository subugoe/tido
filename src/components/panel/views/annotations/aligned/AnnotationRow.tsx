import { FC, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronRight, CornerDownRight } from 'lucide-react'
import { useHoverAnnotationsHandlers, useIsAnnotationHovered } from '@/contexts/TextContext.tsx'
import { useVariantWitnesses } from '@/components/panel/views/annotations/VariantContent.tsx'
import WitnessChip from '@/components/panel/views/annotations/WitnessChip.tsx'
import { cn } from '@/lib/utils.ts'
import { getAnnotationHeaderText } from '@/utils/annotation-labels.ts'
import { useAnnotationLabels } from '@/components/panel/views/annotations/useAnnotationLabels.ts'
import TypeBadge from '@/components/panel/views/annotations/TypeBadge.tsx'
import { getFrameClass, SELECTED_FRAME_CLASS } from '@/components/panel/views/annotations/aligned/frame.ts'
import AnnotationBody from '@/components/panel/views/annotations/aligned/AnnotationBody.tsx'
import LinkAction from '@/components/panel/views/annotations/LinkAction.tsx'
import { hasExternalLink, isVariantAnnotation } from '@/utils/annotation-data.ts'

interface Props {
  annotation: Annotation
  expanded: boolean
  // the open row carrying the selection - defaults to expanded, where only one row opens at a time
  selected?: boolean
  // Marks the row while its annotation is hovered elsewhere, e.g. at its target in the text.
  // Off while the pointer is in the detail overlay, whose own hover would mark every row of a group -
  // a row the pointer is on still shows its hover.
  showTextHover?: boolean
  childrenOf: ChildrenOf
  onToggle: () => void
  // With this the open row lists its child annotations, each one opening the column that shows
  // it. Without it the row leaves them to the next column.
  onOpenChild?: (child: Annotation) => void
  // the child annotation whose column is open
  openChildId?: string | null
}

// A child annotation listed under a body: opens - or closes - the column that shows it. Open, it is the
// selected annotation, and the link marks the way from the row to the column.
const ChildAnnotationLink: FC<{ annotation: Annotation, open: boolean, onOpen: () => void }> = ({ annotation, open, onOpen }) => {
  const { onMouseEnter, onMouseLeave } = useHoverAnnotationsHandlers([annotation.id])
  const { typeLabel, summary, title } = useAnnotationLabels(annotation)

  return <li data-child-annotation-link={annotation.id}>
    <button
      type="button"
      aria-expanded={open}
      aria-label={title}
      onClick={onOpen}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'flex w-full min-h-8 items-center gap-2 rounded-md border px-1.5 text-left text-sm cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-primary',
        // open is selected; hovered: the 1px border
        open ? SELECTED_FRAME_CLASS : 'border-transparent hover:border-primary'
      )}
    >
      <CornerDownRight size={14} aria-hidden className="shrink-0 text-muted-foreground" />
      <span aria-hidden className="shrink-0 text-xs text-muted-foreground">{typeLabel}</span>
      <span aria-hidden className="min-w-0 flex-1 truncate">{summary}</span>
    </button>
  </li>
}

// The content of an annotation: its body and, with onOpenChild, the list of its child annotations.
export const RowBody: FC<{
  annotation: Annotation
  childrenOf: ChildrenOf
  onOpenChild?: (child: Annotation) => void
  openChildId?: string | null
  // off where the row header shows the witnesses of a variant already
  showWitnesses?: boolean
}> = ({ annotation, childrenOf, onOpenChild, openChildId, showWitnesses = true }) => {
  const { t } = useTranslation()
  const children = childrenOf(annotation.id)

  return <>
    <AnnotationBody annotation={annotation} showWitnesses={showWitnesses} />

    {onOpenChild && children.length > 0 && <section>
      <h4 className="mb-1 text-xs font-medium text-muted-foreground">{t('child_annotations_list', { count: children.length })}</h4>
      <ul className="flex flex-col gap-0.5">
        {children.map((child) => <ChildAnnotationLink
          key={child.id}
          annotation={child}
          open={openChildId === child.id}
          onOpen={() => onOpenChild(child)}
        />)}
      </ul>
    </section>}
  </>
}

// One annotation in the detail overlay or in a column: a header that expands its body. Collapsed, the header
// names the annotation by its summary; open, it keeps the description, if there is one. Selected - itself or
// a child annotation of it - it shows a 2px frame around its header and body; open but not selected, a
// quiet 1px frame. Hovered, it shows a 1px frame in the primary color.
const AnnotationRow: FC<Props> = ({ annotation, expanded, selected = expanded, showTextHover = true, childrenOf, onToggle, onOpenChild, openChildId }) => {
  const { onMouseEnter, onMouseLeave } = useHoverAnnotationsHandlers([annotation.id])
  const isHovered = useIsAnnotationHovered(annotation.id)
  const { typeLabel, title } = useAnnotationLabels(annotation)
  const bodyId = useId()
  // the pointer is on this row - its hover always shows, overlay or not
  const [pointerOnRow, setPointerOnRow] = useState(false)

  const headerText = useMemo(() => getAnnotationHeaderText(annotation, expanded), [annotation, expanded])
  const children = childrenOf(annotation.id)
  const isVariant = isVariantAnnotation(annotation)
  const witnesses = useVariantWitnesses(annotation)
  const hasLink = useMemo(() => hasExternalLink(annotation), [annotation])

  // the pointer is on the row, or - outside of the overlay - its annotation is hovered elsewhere
  const hovered = pointerOnRow || (showTextHover && isHovered)

  return <li
    data-annotation-row={annotation.id}
    data-hovered={hovered || undefined}
    data-selected={selected || undefined}
    onMouseEnter={() => { setPointerOnRow(true); onMouseEnter() }}
    onMouseLeave={() => { setPointerOnRow(false); onMouseLeave() }}
    className={cn(
      'relative rounded-md border',
      // selected, else hovered: the 1px border, else open: a quiet border around header and body
      getFrameClass(selected, hovered, expanded ? 'border-border' : 'border-transparent')
    )}
  >
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={bodyId}
      aria-label={title}
      onClick={onToggle}
      className={cn(
        'flex w-full min-h-8 items-center gap-2 rounded-md px-1.5 text-left text-sm cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-primary',
        // room for the link action laid over the end of the header
        hasLink && 'pr-9'
      )}
    >
      {expanded ? <ChevronDown size={14} aria-hidden className="shrink-0" /> : <ChevronRight size={14} aria-hidden className="shrink-0" />}
      <TypeBadge label={typeLabel} />
      <span aria-hidden className="min-w-0 flex-1 truncate">{headerText}</span>
      <span aria-hidden className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
        {isVariant && witnesses.map((witness) => <WitnessChip idno={witness} key={witness} />)}
        {children.length > 0 && <span>↳ {children.length}</span>}
      </span>
    </button>
    {/* the link of a linking annotation opens beside the toggle - a link must not be inside the button */}
    <LinkAction annotation={annotation} className="absolute top-0.5 right-0.5" />

    {/* the body starts where the text of the type label does: header padding, chevron, gap, badge padding */}
    {expanded && <div id={bodyId} className="flex flex-col gap-2 pl-8.5 pr-1.5 pb-2 pt-1">
      <RowBody annotation={annotation} childrenOf={childrenOf} onOpenChild={onOpenChild} openChildId={openChildId} showWitnesses={!isVariant} />
    </div>}
  </li>
}

export default AnnotationRow
