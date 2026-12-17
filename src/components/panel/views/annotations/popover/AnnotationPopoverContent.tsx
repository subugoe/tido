import { FC, Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import TooltipItem from '@/components/panel/views/annotations/popover/items/TooltipItem.tsx'
import CrossRefItem from '@/components/panel/views/annotations/popover/items/CrossRefItem.tsx'
import LinkItem from '@/components/panel/views/annotations/popover/items/LinkItem.tsx'
import BaseItem from '@/components/panel/views/annotations/popover/items/BaseItem.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getAnnotationTargets, isLinkingAnnotation } from '@/utils/annotation-data.ts'
import { Button } from '@/components/ui/button.tsx'
import { X } from 'lucide-react'

interface Props {
  target: Element,
  source: string
  crossRefAnnotations: Annotation[],
  relatedAnnotations: Annotation[]
  tooltipAnnotations: Annotation[]
  // the synopsis item is provided as a child so syncTargets need not be drilled through here
  children?: ReactNode
  onClose: () => void,
  onBaseItemSelection?: () => void,
}


const AnnotationPopoverContent : FC<Props> = ({
  target,
  source,
  crossRefAnnotations,
  relatedAnnotations,
  tooltipAnnotations,
  children,
  onBaseItemSelection,
  onClose,
}) => {
  const { usePanelTranslation, panelId } = usePanel()
  const { t } = usePanelTranslation()

  const [loading, setLoading] = useState(true)

  const tooltipAnnotationsRef = useRef<Annotation[]>(null)
  const normalAnnotationsRef = useRef<Annotation[]>(null)

  const isSourceText = source.endsWith('.html')

  useEffect(() => {
    const panelEl = panelId ? document.getElementById(panelId) : null
    const deepestTargetAnnotation = (annotation: Annotation) =>
      getAnnotationTargets(annotation).some(t => Array.from(panelEl?.querySelectorAll((t.selector as CssSelector).value)
        ?? []).includes(target as Element))

    function sortByDirectTarget(a: Annotation, b: Annotation) {
      if (deepestTargetAnnotation(a) && !deepestTargetAnnotation(b)) return -1
      if (!deepestTargetAnnotation(a) && deepestTargetAnnotation(b)) return 1
      return 0
    }

    tooltipAnnotationsRef.current = tooltipAnnotations.sort(sortByDirectTarget)
    normalAnnotationsRef.current = relatedAnnotations.sort(sortByDirectTarget)

    setLoading(false)
  }, [target])


  function handleCrossRefSelection() {
    onClose()
  }

  function onBaseItemSelect(isSourceText: boolean) {
    // BaseItem's Popover is opened through target click in an Annotation
    if (!isSourceText) {
      onClose()
      onBaseItemSelection()
    }
  }


  // every area shows an annotation with the motivation 'linking' as a link, the others with its own item
  function renderItem(annotation: Annotation, renderDefault: () => ReactNode) {
    return isLinkingAnnotation(annotation) ? <LinkItem annotation={annotation} /> : renderDefault()
  }

  function renderLabel(label: string) {
    return <p data-cy="popover-section-label" className="py-1 mb-1 text-xs font-medium text-muted-foreground">{label}</p>
  }

  const annotationsCount = tooltipAnnotations.length + crossRefAnnotations.length + relatedAnnotations.length

  // the title row does not scroll - the content below it does, so the popover has one scrollbar
  // only and it starts below the title and the close button
  const titleRow = <div className="flex shrink-0 items-center justify-between gap-4">
    <h3 data-cy="annotation-popover-title" className="text-sm font-semibold">
      {t(annotationsCount === 1 ? 'annotation' : 'annotations')}
    </h3>
    {/* -mr-2.5 pulls the 28px wide button into the popover's padding, so the X is centered over the
        content's scrollbar (~6-11px wide) that runs along the right edge of the padding */}
    <Button
      variant="ghost"
      size="iconSm"
      onClick={onClose}
      className="-mr-2.5"
      aria-label="Close"
      data-cy="annotation-popover-close"
    >
      <X size={16} />
    </Button>
  </div>

  if (loading) return <>{titleRow}<div>Loading ...</div></>
  return <>
    {titleRow}
    <div
      data-cy="annotation-popover-content"
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pr-2 break-words"
      onClick={(e) => e.stopPropagation()}
    >
      {tooltipAnnotationsRef.current.length > 0 && (
        <div data-cy="popover-tooltip-section" className={crossRefAnnotations.length > 0 ? 'border-b border-border' : ''}>
          {renderLabel(t('tooltip'))}
          {tooltipAnnotationsRef.current.map((ta) => <div key={ta.id} className="mb-2">
            {renderItem(ta, () => <TooltipItem annotation={ta} />)}
          </div>)}
        </div>
      )}
      {crossRefAnnotations.length > 0 && <div data-cy="popover-reference-section" className="flex flex-col gap-1">
        {renderLabel(t('reference'))}
        {crossRefAnnotations.map((annotation, i) => <Fragment key={i}>
          {renderItem(annotation, () => <CrossRefItem annotation={annotation} onSelect={handleCrossRefSelection} />)}
        </Fragment>)}
      </div>}
      {normalAnnotationsRef.current.length > 0 && (
        <div data-cy="popover-annotations-section" className={`flex flex-col gap-2 ${(crossRefAnnotations.length > 0 || tooltipAnnotationsRef.current.length > 0) ? 'border-t pt-2 border-border' : ''}`}>
          {renderLabel(tooltipAnnotationsRef.current.length === 0 && crossRefAnnotations.length === 0 ? t('annotations') : t('more_annotations'))}
          {normalAnnotationsRef.current.map(na => <Fragment key={na.id}>
            {renderItem(na, () => <BaseItem annotation={na} source={source} onSelect={() => onBaseItemSelect(isSourceText)} />)}
          </Fragment>)}
        </div>
      )}
      {children && (
        <div data-cy="popover-synopsis-section" className={`flex flex-col gap-1 ${(crossRefAnnotations.length > 0 || tooltipAnnotationsRef.current?.length > 0 || normalAnnotationsRef.current?.length > 0) ? 'border-t pt-2 border-border' : ''}`}>
          {children}
        </div>
      )}
    </div>
  </>
}

export default AnnotationPopoverContent
