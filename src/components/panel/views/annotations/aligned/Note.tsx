import { FC, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import GenericTextRenderer from '@/components/panel/renderers/text/GenericTextRenderer.tsx'
import VariantContent from '@/components/panel/views/annotations/VariantContent.tsx'
import { getAnnotationType, getTextualBody } from '@/utils/annotation-data.ts'
import { cn } from '@/lib/utils.ts'
import { getAnnotationLabel } from '@/components/panel/views/annotations/aligned/annotation-labels.ts'

// From this many characters on a note is cut after six lines and can be shown in full on demand.
const LONG_NOTE_LENGTH = 320

// The note of an annotation, rendered the way the annotation card renders it - targets of
// sub-annotations and cross references in it work the same.
const Note: FC<{ annotation: Annotation, showWitnesses?: boolean }> = ({ annotation, showWitnesses = true }) => {
  const { t } = useTranslation()
  const [full, setFull] = useState(false)
  const id = useId()
  const isLong = useMemo(() => getAnnotationLabel(annotation).length >= LONG_NOTE_LENGTH, [annotation])
  const isVariant = getAnnotationType(annotation) === 'Variant'
  const clamped = isLong && !full

  return <div>
    <div
      id={id}
      data-cy="annotation-note"
      // six lines of text-sm - the note is markup of any shape, so its height is cut, not its lines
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
      {full ? t('show_short_note') : t('show_full_note')}
    </button>}
  </div>
}

export default Note
