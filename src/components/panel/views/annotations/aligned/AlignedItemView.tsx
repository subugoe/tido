import { FC, memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useHoverAnnotationsHandlers, useIsAnnotationHovered, useIsAnyAnnotationHovered } from '@/contexts/TextContext.tsx'
import { ALIGNED_GROUP_HEIGHT, ALIGNED_ENTRY_HEIGHT, getEntryKey, getMemberIds, isGroupItem } from '@/utils/aligned-layout.ts'
import { cn } from '@/lib/utils.ts'
import GroupTitle, { useGroupName } from '@/components/panel/views/annotations/aligned/GroupTitle.tsx'
import { useAnnotationLabels } from '@/components/panel/views/annotations/useAnnotationLabels.ts'
import TypeBadge from '@/components/panel/views/annotations/TypeBadge.tsx'
import LinkAction from '@/components/panel/views/annotations/LinkAction.tsx'
import { hasExternalLink } from '@/utils/annotation-data.ts'

// How far the second frame behind a group lies offset - it shows the group stands for several entries.
const STACK_OFFSET = 2

interface Props {
  item: AlignedItem
  childrenOf: ChildrenOf
  onSelect: (entry: AlignedEntry) => void
  onOpenGroup: (item: AlignedItem) => void
  // the detail overlay is open over this aligned item
  open?: boolean
}

interface EntryButtonProps {
  entry: AlignedEntry
  childrenOf: ChildrenOf
  onSelect: (entry: AlignedEntry) => void
}

// The selection has no look of its own here: a selected entry is the one its overlay is open over.
const EntryButton: FC<EntryButtonProps> = ({ entry, childrenOf, onSelect }) => {
  const { t } = useTranslation()
  const { selectedAnnotation } = usePanel()
  const { annotation } = entry
  const { typeLabel, summary, description, title } = useAnnotationLabels(annotation)
  const isSelected = selectedAnnotation?.annotation?.id === annotation.id
  const isHovered = useIsAnnotationHovered(annotation.id)
  const hoverHandlers = useHoverAnnotationsHandlers([annotation.id])
  const subCount = childrenOf(annotation.id).length
  const hasLink = useMemo(() => hasExternalLink(annotation), [annotation])

  const accessibleName = [
    title,
    subCount > 0 && t('child_annotations_count', { count: subCount })
  ].filter(Boolean).join(', ')

  return <>
    <button
      type="button"
      data-annotation={annotation.id}
      {...(isSelected ? { 'data-selected': true } : {})}
      aria-pressed={isSelected}
      aria-label={accessibleName}
      title={summary}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(entry)
      }}
      {...hoverHandlers}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg border px-2 text-left text-sm cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-primary/20',
        'bg-background/70 hover:bg-background',
        isHovered ? 'border-primary' : 'border-border',
        // room for the link action laid over the end of the entry
        hasLink && 'pr-9'
      )}
      style={{ height: ALIGNED_ENTRY_HEIGHT }}
    >
      <TypeBadge label={typeLabel} />
      {description && <span aria-hidden className="min-w-0 flex-1 truncate">{description}</span>}
      {subCount > 0 && <span aria-hidden className="ml-auto shrink-0 text-xs text-muted-foreground">↳ {subCount}</span>}
    </button>
    {/* the link of a linking annotation opens over the end of the entry - a link must not be inside the
        button. It keeps the hover of the entry, so the entry's frame stays marked while the pointer is on it. */}
    {hasLink && <span className="absolute top-1/2 right-0.5 -translate-y-1/2" {...hoverHandlers}>
      <LinkAction annotation={annotation} />
    </span>}
  </>
}

// One aligned item of the column: a single entry, or a group of the entries that would have been
// pushed away from their targets. An aligned item opens the detail overlay, laid over it.
const AlignedItemView: FC<Props> = memo(({ item, childrenOf, onSelect, onOpenGroup, open }) => {
  const getGroupName = useGroupName()

  const memberIds = useMemo(() => getMemberIds(item), [item])
  const hoverHandlers = useHoverAnnotationsHandlers(memberIds)
  const isGroup = isGroupItem(item)
  const containsHovered = useIsAnyAnnotationHovered(memberIds)

  if (!isGroup) {
    return <div className="absolute inset-x-0" style={{ top: item.y }} data-aligned-item={item.id} data-open={open || undefined}>
      <EntryButton entry={item.members[0]} childrenOf={childrenOf} onSelect={onSelect} />
    </div>
  }

  const groupName = getGroupName(item.members.length)

  return <div className="absolute inset-x-0" style={{ top: item.y }} data-aligned-item={item.id} data-annotation-group={item.id} data-open={open || undefined}>
    {/* a second frame lying offset behind the group: it stands for several entries. Both frames leave
        room for the offset, so the stack keeps to the width of the column and the gap below the aligned item. */}
    <span
      aria-hidden
      className="absolute rounded-lg border border-border bg-background"
      style={{ left: STACK_OFFSET, top: STACK_OFFSET, width: `calc(100% - ${STACK_OFFSET}px)`, height: ALIGNED_GROUP_HEIGHT }}
    />
    <button
      type="button"
      aria-expanded={!!open}
      aria-label={groupName}
      onClick={(e) => {
        e.stopPropagation()
        onOpenGroup(item)
      }}
      {...hoverHandlers}
      className={cn(
        // opaque, so the frame behind shows only where it stands out
        'relative flex items-center gap-2 rounded-lg border px-2 text-left text-sm cursor-pointer bg-background',
        containsHovered ? 'border-primary' : 'border-border'
      )}
      style={{ width: `calc(100% - ${STACK_OFFSET}px)`, height: ALIGNED_GROUP_HEIGHT }}
    >
      <GroupTitle count={item.members.length} />
    </button>
    {/* The members as entries of their own, never shown: the group stands for them in the column,
        but each annotation keeps an element carrying its id and selection state. */}
    <ul hidden className="hidden">
      {item.members.map((entry) => <li key={getEntryKey(entry)}>
        <EntryButton entry={entry} childrenOf={childrenOf} onSelect={onSelect} />
      </li>)}
    </ul>
  </div>
})

export default AlignedItemView
