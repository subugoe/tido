import { FC, MouseEvent, useEffect, useState } from 'react'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { ExternalLink } from 'lucide-react'
import { getAnnotationType, getLinkUrl, getTextualBody } from '@/utils/annotation-data.ts'

interface Props {
  annotation: Annotation
}

// A tooltip item of an annotation with the motivation 'linking': shows its body like BaseItem and
// opens the link it points at in a new tab.
const LinkItem: FC<Props> = ({ annotation }) => {
  const { annotations: annotationsConfig } = useConfig()
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()

  console.log('annotation', annotation)

  const [text, setText] = useState('')

  const type = getAnnotationType(annotation)
  const typeLabel = type ? annotationsConfig?.types?.[type]?.label ?? type : null
  const content = getTextualBody(annotation)?.value
  const url = getLinkUrl(annotation)

  useEffect(() => {
    if (!content) {
      setText(url ?? '')
      return
    }
    const parser = new DOMParser()
    const doc = parser.parseFromString(content, 'text/html')
    setText(doc.body.textContent ?? '')
  }, [content, url])

  return (
    <a
      data-cy="popover-link-item"
      data-annotation={annotation.id}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={url}
      className="relative group flex flex-col px-2 py-1.5 min-w-80 max-w-95 rounded-lg border border-border cursor-pointer hover:border-primary"
      onClick={(e: MouseEvent) => e.stopPropagation()}
    >
      <div className="flex gap-4">
        <div className="whitespace-nowrap truncate overflow-hidden text-sm">{text}</div>
        {typeLabel && <Badge variant="muted" className="ml-auto truncate group-hover:invisible group-focus-visible:invisible">{typeLabel}</Badge>}
        {/* styled as BaseItem's button - a span, as a button must not be nested in a link */}
        <Button asChild size="xs" className="absolute top-1.5 right-2 hidden group-hover:flex group-focus-visible:flex">
          <span>{t('open_in_new_tab')} <ExternalLink /></span>
        </Button>
      </div>
    </a>
  )
}

export default LinkItem
