import React, { FC } from 'react'
import WitnessChip from '@/components/panel/views/annotations/WitnessChip.tsx'
import GenericTextRenderer from '@/components/panel/renderers/text/GenericTextRenderer.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getTextualBody } from '@/utils/annotation-data.ts'

interface Props {
  annotation: Annotation
  onSelect?: () => void
  onUpdateMatchedAnnotationsMap?: (source: string, map: MatchedAnnotationsMap) => void
  // off where the witnesses are shown elsewhere, e.g. in the header of a annotation row
  showWitnesses?: boolean
}

// The witnesses of a variant, narrowed to the ones the Variant filter lets through.
export const useVariantWitnesses = (annotation: Annotation): string[] => {
  const { activeAnnotationTypes } = usePanel()
  const { witnesses = [] } = getTextualBody(annotation) ?? {}
  return activeAnnotationTypes && activeAnnotationTypes['Variant']
    ? witnesses.filter(witness => activeAnnotationTypes['Variant'].includes(witness))
    : witnesses
}

const VariantContent: FC<Props> = React.memo(({ annotation, onSelect, onUpdateMatchedAnnotationsMap, showWitnesses = true }) => {
  const { value } = getTextualBody(annotation) ?? {}
  const filteredWitnesses = useVariantWitnesses(annotation)

  return <div className="flex">
    <div>
      <GenericTextRenderer
        htmlString={value}
        source={annotation.id}
        sourceType="annotation"
        ignoreFilters={true}
        onSelect={onSelect}
        onUpdateMatchedAnnotationsMap={onUpdateMatchedAnnotationsMap}
      />
    </div>
    {showWitnesses && <div className="ml-auto flex gap-1">
      {filteredWitnesses.map((witness, i) => <WitnessChip idno={witness} key={'witness' + i} />)}
    </div>}
  </div>
})

export default VariantContent
