import { FC, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useTextView } from '@/contexts/TextViewContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip.tsx'

// Shown in the header of the text view while the text has a temporary highlight - the targets of an annotation
// given by a bookmarked state: how many parts are highlighted, and the button that removes the highlight.
// Once removed it is only hidden and keeps its room, so the content type left of it stays where it is. The
// room is given up with the next text.
const TemporaryHighlight: FC = () => {
  const { usePanelTranslation, panelRootRef } = usePanel()
  const {
    activeContentUrl,
    showRemoveTemporaryHighlightButton,
    removeHighlightedTargets,
    highlightedTargetsCount
  } = useTextView()
  const { t } = usePanelTranslation()
  // the count shown last, kept while hidden - it drops to 0 with the highlight
  const [keepsRoom, setKeepsRoom] = useState(false)
  const [shownCount, setShownCount] = useState(0)

  // before the effect below, so a new text that is highlighted right away takes the room again
  useEffect(() => {
    setKeepsRoom(false)
  }, [activeContentUrl])

  useEffect(() => {
    if (showRemoveTemporaryHighlightButton) setKeepsRoom(true)
  }, [showRemoveTemporaryHighlightButton])

  useEffect(() => {
    if (highlightedTargetsCount > 0) setShownCount(highlightedTargetsCount)
  }, [highlightedTargetsCount])

  if (!showRemoveTemporaryHighlightButton && !keepsRoom) return null

  // invisible takes the badge and the button out of the tab order and away from screen readers too
  return <div
    className={`flex items-center gap-0.5 shrink-0 ml-3 ${showRemoveTemporaryHighlightButton ? '' : 'invisible'}`}
    data-cy="temporary-highlight">
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          className="rounded-full px-1.5 leading-none tabular-nums bg-yellow-200 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100"
          data-cy="temporary-highlight-count">
          { shownCount }
        </Badge>
      </TooltipTrigger>
      <TooltipContent container={panelRootRef.current}>{ t('highlighted_targets') }</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="iconXs"
          aria-label={t('remove_temporary_highlight')}
          onClick={removeHighlightedTargets}
          data-cy="remove-temporary-highlight">
          <X />
        </Button>
      </TooltipTrigger>
      <TooltipContent container={panelRootRef.current}>{ t('remove_temporary_highlight') }</TooltipContent>
    </Tooltip>
  </div>
}

export default TemporaryHighlight
