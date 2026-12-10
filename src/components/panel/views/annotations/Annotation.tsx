import React, { FC, useEffect, useRef, useState } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import VariantContent from '@/components/panel/views/annotations/VariantContent.tsx'
import { useIsAnnotationHovered, useSetHoveredAnnotations } from '@/contexts/TextContext.tsx'
import { Button } from '@/components/ui/button.tsx'
import { useTranslation } from 'react-i18next'

import AnnotationFooter from '@/components/panel/views/annotations/AnnotationFooter.tsx'
import { useAnnotations } from '@/contexts/AnnotationsContext.tsx'

import { useConfig } from '@/contexts/ConfigContext.tsx'
import { ChevronDown, ChevronUp } from 'lucide-react'
import GenericTextRenderer from '@/components/panel/renderers/text/GenericTextRenderer.tsx'
import { flipMatchedAnnotationsMap } from '@/utils/text.ts'
import { useHighlightedTargetsInAnnotation } from '@/components/panel/views/annotations/useHighlightedTargetsInAnnotation.ts'
import { getSource } from '@/utils/annotations.ts'
import { getAnnotationTargets, getAnnotationType, getTextualBody } from '@/utils/annotation-data.ts'

const THRESHOLD_LONG_ANNOTATION_BODY_HEIGHT = 72

interface Props {
  data: Annotation
  top?: number,
  onToggle?: (annotation: Annotation) => void
  isNested?: boolean
}

const Annotation: FC<Props> = React.memo(({ data, top, onToggle, isNested = false }) => {
  const { annotations: annotationsConfig } = useConfig()
  const { selectedAnnotation, setSelectedAnnotation, annotationsMode, annotations } = usePanel()
  const { updateMatchedMap } = useAnnotations()
  const setHoveredAnnotations = useSetHoveredAnnotations()

  // subscribed on its own id, so a hover anywhere else in the panel does not render this card
  const isHovered = useIsAnnotationHovered(data.id)
  const [isSelected, setIsSelected] = useState(false)
  const [isLong, setIsLong] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [showChildAnnotations, setShowChildAnnotations] = useState(false)
  const [childAnnotations, setChildAnnotations] = useState([])

  const ref = useRef(null)
  const annotationBodyRef = useRef(null)
  const targetsRef = useRef([])

  const { t } = useTranslation()

  const type = getAnnotationType(data)
  const typeLabel = annotationsConfig?.types?.[type]?.label ?? type

  useEffect(() => {
    setIsSelected(selectedAnnotation && selectedAnnotation.annotation.id === data.id)
  }, [data, selectedAnnotation])

  function openChildAnnotations() {
    // expand parentAnnotation of target when clicking it
    //  clicking at a target -> expands the nested annotations
    //    -> since the nested annotations are expanded, then we show the full parent annotation
    //      -> reason: makes easier the functionality of showing another selected target when clicking at another nested annotation whose target is not initially shown in parentAnnotation
    setIsExpanded(true)
    setShowChildAnnotations(true)
  }

  useEffect(() => {
    if (!annotationBodyRef.current) return
    const annotBodyHeight = annotationBodyRef.current.clientHeight
    if (annotBodyHeight > THRESHOLD_LONG_ANNOTATION_BODY_HEIGHT) setIsLong(true)
    const tooltipTypes = annotationsConfig?.tooltipTypes ?? []
    const children = annotations.filter((a) => {
      const childType = getAnnotationType(a)
      return a.target && getSource(getAnnotationTargets(a)[0]).id === data.id
        && childType !== 'CrossRef'
        && !tooltipTypes.includes(childType)
    })
    setChildAnnotations(children)
  }, [])

  // the targets of the highlighted annotation of a bookmarked state in the body
  useHighlightedTargetsInAnnotation(annotationBodyRef, data.id)

  function onUpdateMatchedMap(_source: string, map: MatchedAnnotationsMap){
    updateMatchedMap(data.id, map)
    targetsRef.current = flipMatchedAnnotationsMap(map).map(entry => entry.target)
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    // we should get the deepest level annotation as selected
    e.stopPropagation()

    // when clicking target inside an Annotation -> we have two click events (on Target and onAnnotation)
    // this function considers click on Annotation
    // if we have clicked a target -> we should not proceed further in its parentAnnotation, also in this function
    const clickedEl = e.target
    if (targetsRef.current.includes(clickedEl)) return

    if (selectedAnnotation && selectedAnnotation.annotation.id === data.id) {
      setIsSelected(false)
      setTimeout(() => setSelectedAnnotation(null), 100)
      return
    }

    setIsSelected(true)
    setTimeout(() => setSelectedAnnotation({
      annotation: data,
      origin: 'annotation'
    }), 100)
  }

  function handleMouseEnter() {
    setHoveredAnnotations([data.id])
  }

  function handleMouseLeave() {
    setHoveredAnnotations(null)
  }

  function expandNestedAnnotations() {
    setIsExpanded(true)
    setShowChildAnnotations(true)
    if (onToggle) onToggle(data)
  }

  function collapseNestedAnnotations() {
    setShowChildAnnotations(false)
    if (onToggle) onToggle(data)
  }

  function handleViewMore(e: React.MouseEvent) {
    e.stopPropagation()
    setIsExpanded(true)
    if (onToggle) onToggle(data)
  }

  function handleViewLess(e: React.MouseEvent) {
    e.stopPropagation()
    setIsExpanded(false)
    if (onToggle) onToggle(data)
  }

  function renderViewButton(viewType: 'view-more' | 'view-less') {
    return <Button className="mt-2 text-sm gap-1" size='xs' variant="ghostPrimary"
      onClick={(e) => viewType === 'view-more' ? handleViewMore(e) : handleViewLess(e)} >
      {viewType === 'view-more' ? t('view_more') : t('view_less')}
      {viewType === 'view-more' ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
    </Button>
  }


  return <div
    ref={ref}
    aria-label="annotation"
    data-annotation={data.id}
    {...(isSelected ? { 'data-selected': true } : {})}
    className={` flex flex-col pt-2 rounded-lg border border-border h-fit overflow-x-hidden transition-[top]
      ${annotationsMode === 'aligned' && !isNested ? 'absolute' : 'mb-2'}
      ${annotationsMode === 'aligned' ? 'w-[calc(100%-1.3rem)]': !isNested ? 'w-full': 'w-[calc(100%-0.3rem)]' }
      ${isSelected ? 'shadow-md bg-background outline-primary outline-2' : 'border-border hover:bg-background cursor-pointer'}
      ${isHovered ? 'border-primary' : ''}`}
    onClick={handleClick}
    onMouseEnter={handleMouseEnter}
    onMouseLeave={handleMouseLeave}
    style={{ top }}
  >
    <div className="px-3 pb-2">
      <Badge variant="muted" className="mb-1">{ typeLabel }</Badge>
      <div ref={annotationBodyRef} className={`transition-[height] duration-400 ease-in-out ${isLong && !isExpanded ? 'h-18 overflow-y-hidden' : 'h-fit'}`}  >
        { type === 'Variant' && <VariantContent annotation={data} onSelect={openChildAnnotations} onUpdateMatchedAnnotationsMap={onUpdateMatchedMap} /> }
        { type !== 'Variant' && <GenericTextRenderer
          htmlString={getTextualBody(data)?.value}
          source={data.id}
          sourceType="annotation"
          ignoreFilters={true}
          onSelect={openChildAnnotations}
          onUpdateMatchedAnnotationsMap={onUpdateMatchedMap}
        /> }
      </div>
      { isLong && !isExpanded && renderViewButton('view-more')}
      { isLong && isExpanded && renderViewButton('view-less') }
    </div>
    { childAnnotations.length > 0 && <AnnotationFooter
      nestedAnnotations={childAnnotations}
      onToggle={onToggle}
      showExpanded={showChildAnnotations}
      onExpand={expandNestedAnnotations}
      onCollapse={collapseNestedAnnotations}
    /> }
  </div>
})

export default Annotation
