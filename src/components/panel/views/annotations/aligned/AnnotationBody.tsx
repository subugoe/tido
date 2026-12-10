import { FC, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import GenericTextRenderer from '@/components/panel/renderers/text/GenericTextRenderer.tsx'
import VariantContent from '@/components/panel/views/annotations/VariantContent.tsx'
import { getAnnotationType, getTextualBody } from '@/utils/annotation-data.ts'
import { cn } from '@/lib/utils.ts'
import { getAnnotationLabel } from '@/components/panel/views/annotations/aligned/annotation-labels.ts'
import { useHighlightedTargetsInAnnotation } from '@/components/panel/views/annotations/useHighlightedTargetsInAnnotation.ts'

// From this many characters on a body is cut after six lines and can be shown in full on demand.
const LONG_BODY_LENGTH = 320

// The body of an annotation, rendered the way the annotation card renders it - targets of
// child annotations and cross references in it work the same.
const AnnotationBody: FC<{ annotation: Annotation, showWitnesses?: boolean }> = ({ annotation, showWitnesses = true }) => {
  const { t } = useTranslation()
  const [full, setFull] = useState(false)
  const id = useId()
  const isLong = useMemo(() => getAnnotationLabel(annotation).length >= LONG_BODY_LENGTH, [annotation])
  const isVariant = getAnnotationType(annotation) === 'Variant'
  const clamped = isLong && !full
  const bodyRef = useRef<HTMLDivElement>(null)

  // the targets of the highlighted annotation of a bookmarked state in the body
  useHighlightedTargetsInAnnotation(bodyRef, annotation.id)

  return <div>
    <div
      ref={bodyRef}
      id={id}
      data-cy="annotation-body"
      // six lines of text-sm - the body is markup of any shape, so its height is cut, not its lines
      className={cn('text-sm', clamped && 'max-h-30 overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]')}
    >
      {isVariant
        ? <VariantContent annotation={annotation} showWitnesses={showWitnesses} />
        : <GenericTextRenderer htmlString={getTextualBody(annotation)?.value} source={annotation.id} sourceType="annotation" ignoreFilters={true} />}
    </div>
    {isLong && <button
      type="button"
      aria-expanded={full}
      aria-controls={id}
      onClick={() => setFull(!full)}
      className="mt-1 text-xs font-medium text-primary hover:underline cursor-pointer"
    >
      {full ? t('show_short_body') : t('show_full_body')}
    </button>}
  </div>
}

export default AnnotationBody
