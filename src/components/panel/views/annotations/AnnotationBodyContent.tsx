import { FC, useMemo } from 'react'
import GenericTextRenderer from '@/components/panel/renderers/text/GenericTextRenderer.tsx'
import VariantContent from '@/components/panel/views/annotations/VariantContent.tsx'
import { getTextualBody } from '@/utils/annotation-data.ts'
import { getAnnotationBodyKind, getLinkingBodyText } from '@/utils/annotation-labels.ts'

interface Props {
  annotation: Annotation
  // called when a target of a child annotation in the body is clicked
  onSelect?: () => void
  onUpdateMatchedAnnotationsMap?: (source: string, map: MatchedAnnotationsMap) => void
  // off where the witnesses of a variant are shown elsewhere, e.g. in the header of an annotation row
  showWitnesses?: boolean
}

// The body of an annotation as the annotation views show it, by its kind (see getAnnotationBodyKind) - the
// markup of any other annotation with the targets of child annotations in it.
const AnnotationBodyContent: FC<Props> = ({ annotation, onSelect, onUpdateMatchedAnnotationsMap, showWitnesses = true }) => {
  const kind = getAnnotationBodyKind(annotation)
  const linkingText = useMemo(() => kind === 'linking' ? getLinkingBodyText(annotation) : '', [annotation, kind])

  if (kind === 'variant') return <VariantContent
    annotation={annotation}
    onSelect={onSelect}
    onUpdateMatchedAnnotationsMap={onUpdateMatchedAnnotationsMap}
    showWitnesses={showWitnesses}
  />

  if (kind === 'linking') return <p data-cy="linking-body" className="break-words">{linkingText}</p>

  return <GenericTextRenderer
    htmlString={getTextualBody(annotation)?.value}
    source={annotation.id}
    sourceType="annotation"
    ignoreFilters={true}
    onSelect={onSelect}
    onUpdateMatchedAnnotationsMap={onUpdateMatchedAnnotationsMap}
  />
}

export default AnnotationBodyContent
