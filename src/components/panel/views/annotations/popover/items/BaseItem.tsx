import { FC, MouseEvent, useMemo } from 'react'
import { Badge } from '@/components/ui/badge.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { MoveRight } from 'lucide-react'
import { useAnnotationLabels } from '@/components/panel/views/annotations/useAnnotationLabels.ts'
import LinkAction from '@/components/panel/views/annotations/LinkAction.tsx'
import { hasExternalLink } from '@/utils/annotation-data.ts'

interface Props {
  annotation: Annotation | null,
  source: string,
  onSelect?: (source: string) => void,
}

const BaseItem: FC<Props> = ({ annotation, source, onSelect }) => {
  const { openAnnotations, selectedAnnotation, usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()

  // the popover has no expanded state: the item names the annotation by its summary - its description, else its body text
  const { typeLabel, summary } = useAnnotationLabels(annotation)
  const isSelected = selectedAnnotation?.annotation.id === annotation.id
  // the link of a linking annotation stays beside the badge - the hover button moves left of it
  const hasLink = useMemo(() => hasExternalLink(annotation), [annotation])

  function handleSelection(e: MouseEvent) {
    e.stopPropagation()
    openAnnotations({ selectedAnnotation: isSelected ? null : {
      annotation,
      origin: source.endsWith('.html') ? 'text' : 'annotation',
      contentUrl: source
    } })

    if (onSelect) onSelect(source)
  }

  return (
    <div
      data-cy="popover-annotation-item"
      data-annotation={annotation.id}
      className={`relative group flex flex-col px-2 py-1.5 min-w-80 max-w-95 rounded-lg border border-border cursor-pointer
        ${isSelected ? 'shadow-md bg-background outline-primary outline-2' : 'hover:border-primary'}`}
      {...(isSelected ? { 'data-selected': '' } : {})}
      onClick={(e) => handleSelection(e)}
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0 truncate text-sm">{summary}</div>
        {/* only the summary gives way to a long text: badge and link keep their width inside the item */}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Badge variant="muted" className="group-hover:not-group-data-selected:invisible">{typeLabel}</Badge>
          <LinkAction annotation={annotation} className="-my-1 -mr-1" />
        </div>
        <Button size="xs" className={`absolute top-1.5 ${hasLink ? 'right-9' : 'right-2'} hidden group-hover:not-group-data-selected:flex`}>
          {t('show_in_annotations')} <MoveRight />
        </Button>
      </div>
    </div>
  )
}

export default BaseItem
