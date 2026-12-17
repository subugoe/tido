import { FC, MouseEvent, useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Button } from '@/components/ui/button.tsx'
import AnnotationBodyContent from '@/components/panel/views/annotations/AnnotationBodyContent.tsx'
import { getAnnotationType, getLinkUrl, getTextualBody } from '@/utils/annotation-data.ts'
import { getAnnotationBodyKind } from '@/utils/annotation-labels.ts'

interface Props {
  annotation: Annotation | null
}

const ITEM_CLASS = 'flex flex-col px-3 py-1.5 min-w-80 max-w-95 border border-border rounded-lg'

// A tooltip annotation in the popover. A linking one shows its text only, and the whole item opens its
// link in a new tab - a tooltip has nothing else to do on click, so the item is the link.
const TooltipItem: FC<Props> = ({ annotation }) => {
  const { annotations: annotationsConfig } = useConfig()
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()
  const type = getAnnotationType(annotation)
  const typeLabel = annotationsConfig?.types?.[type]?.label ?? type
  const content = getTextualBody(annotation)?.value
  const isLinking = getAnnotationBodyKind(annotation) === 'linking'
  const url = useMemo(() => getLinkUrl(annotation), [annotation])

  const badge = <Badge
    variant="muted"
    className="ml-auto self-start truncate group-hover:invisible group-focus-visible:invisible">
    {typeLabel}
  </Badge>

  if (isLinking && url) return <a
    data-cy="popover-tooltip-item"
    data-annotation={annotation.id}
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    title={url}
    className={`relative group cursor-pointer hover:border-primary ${ITEM_CLASS}`}
    onClick={(e: MouseEvent) => e.stopPropagation()}
  >
    <div className="flex align-start gap-4">
      <div className="overflow-hidden text-sm"><AnnotationBodyContent annotation={annotation} /></div>
      {/* the wrapper is as tall as the item's text: the badge stays at the top, the icon in the middle */}
      <div className="ml-auto flex min-w-0 gap-2">
        {badge}
        {/* marks the item as a link right away. It sits exactly where the icon of the hover button below
            shows - button inset right-2 + px-1.5 = 14px, the item's padding is 12px: mr-0.5 - and both are
            centered vertically in the item, so the icon keeps its place while the button is laid over it. */}
        <ExternalLink
          aria-hidden
          data-cy="tooltip-link-icon"
          className="self-center mr-0.5 size-4 shrink-0 text-muted-foreground group-hover:invisible group-focus-visible:invisible"
        />
      </div>
      {/* styled as a button - a span, as a button must not be nested in a link */}
      <Button asChild size="xs" data-cy="tooltip-open-button" className="absolute top-1/2 right-2 -translate-y-1/2 hidden group-hover:flex group-focus-visible:flex">
        <span>{t('open_in_new_tab')} <ExternalLink /></span>
      </Button>
    </div>
  </a>

  return <div className={ITEM_CLASS} data-cy="popover-tooltip-item" data-annotation={annotation?.id}>
    <div className="flex align-start gap-4">
      {isLinking
        ? <div className="overflow-hidden text-sm"><AnnotationBodyContent annotation={annotation} /></div>
        : <div
          className="overflow-hidden text-sm"
          dangerouslySetInnerHTML={{ __html: content }}
        />}
      {badge}
    </div>
  </div>
}

export default TooltipItem
