import { FC, MouseEvent, useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { getLinkUrl } from '@/utils/annotation-data.ts'
import { cn } from '@/lib/utils.ts'

interface Props {
  annotation: Annotation
  className?: string
}

// Opens the link of an annotation with the motivation 'linking' in a new tab - every view showing an
// annotation places it beside the annotation's type. Renders nothing for any other annotation and where
// the link is not an http(s) URL. A click only opens the link: it does not select or open the annotation.
const LinkAction: FC<Props> = ({ annotation, className }) => {
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()
  const url = useMemo(() => getLinkUrl(annotation), [annotation])

  if (!url) return null

  return <Button asChild variant="ghost" size="iconSm" className={cn('text-muted-foreground hover:text-foreground', className)}>
    <a
      data-cy="annotation-link-action"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={url}
      aria-label={t('open_in_new_tab')}
      onClick={(e: MouseEvent) => e.stopPropagation()}
    >
      <ExternalLink aria-hidden />
    </a>
  </Button>
}

export default LinkAction
