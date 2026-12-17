import { FC, useEffect, useRef, useState } from 'react'
import { validateCrossRefNode } from '@/utils/cross-ref.ts'
import { CustomError } from '@/utils/custom-error.ts'
import CrossRefLink from '@/components/panel/views/annotations/popover/cross-ref/CrossRefLink.tsx'
import { apiRequest } from '@/utils/api.ts'
import { getCrossRefInfo } from '@/utils/annotations.ts'
import { findContentByType } from '@/utils/panel-views.ts'
import LinkAction from '@/components/panel/views/annotations/LinkAction.tsx'

interface Props {
  annotation: Annotation
  onSelect: () => void,
}

const CrossRefItem: FC<Props> = ({ annotation, onSelect }) => {
  const [error, setError] = useState<CustomError>(null)
  const [loading, setLoading] = useState(false)

  const extendedCrossRefInfoRef = useRef<CrossRefInfo>(null)
  const loadedData = useRef<boolean>(null)

  useEffect(() => {

    async function readData(annotation: Annotation) {

      // read crossRefLabels
      if (!error && !loadedData.current) {
        setLoading(true)
        try {
          const crossRefInfo = await getCrossRefInfo(annotation)
          const { manifestData, itemData } = await validateCrossRefNode(crossRefInfo)
          const newItemLabel = itemData.titles?.length > 0 && itemData.titles?.[0] || ''
          extendedCrossRefInfoRef.current = {
            ...crossRefInfo,
            manifestLabel: ((manifestData as Manifest).titles?.length > 0 && (manifestData as Manifest).titles?.[0]) ?? '',
            itemLabel: newItemLabel
          }
          if (crossRefInfo.textType === 'text') {
            // for cross ref referring to text part. Throw error when referenced el cannot be found due to a false selector
            const content = findContentByType(itemData.contents, crossRefInfo.contentType)
            const parser = new DOMParser()
            const referencedText: string = await apiRequest(content.id)
            const textEl = parser.parseFromString(referencedText, 'text/html')
            const targetExists = textEl.querySelector(crossRefInfo.selector)
            if (!targetExists) setError(new CustomError('cross_ref_error_title', 'referenced_element_not_found'))
          }

          loadedData.current = true
        } catch(e) {
          setError(new CustomError(e.name, e.message, e.options))
        } finally {
          setLoading(false)
        }
      }
    }

    readData(annotation)
  }, [])

  // the link of a linking annotation opens beside the cross reference
  return <div className="flex items-start gap-1">
    <div className="min-w-0 flex-1">
      <CrossRefLink
        crossRefInfo={extendedCrossRefInfoRef.current}
        error={error}
        loading={loading}
        onSelect={onSelect}
      />
    </div>
    <LinkAction annotation={annotation} />
  </div>

}

export default CrossRefItem
