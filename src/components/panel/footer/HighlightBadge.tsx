import { FC } from 'react'
import { X } from 'lucide-react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip.tsx'

// Shown in the panel footer, right of the metadata, while the panel has the highlight of a bookmarked state: how many
// parts are highlighted in all its texts and annotation bodies, and the button that removes the highlight from the
// whole panel by clearing the highlighted map.
const HighlightBadge: FC = () => {
  const { usePanelTranslation, panelRootRef, highlightedMap, highlightedTargetsCount, clearHighlight } = usePanel()
  const { t } = usePanelTranslation()

  if (!highlightedMap || highlightedTargetsCount === 0) return null

  return <div className="flex items-center gap-0.5 shrink-0" data-cy="temporary-highlight">
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          className="rounded-full px-1.5 leading-none tabular-nums bg-yellow-200 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100"
          data-cy="temporary-highlight-count">
          { highlightedTargetsCount }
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
          onClick={clearHighlight}
          data-cy="remove-temporary-highlight">
          <X />
        </Button>
      </TooltipTrigger>
      <TooltipContent container={panelRootRef.current}>{ t('remove_temporary_highlight') }</TooltipContent>
    </Tooltip>
  </div>
}

export default HighlightBadge
