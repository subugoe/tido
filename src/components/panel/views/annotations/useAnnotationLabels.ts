import { useMemo } from 'react'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import {
  getAnnotationDescription,
  getAnnotationSummary,
  getAnnotationTitle,
  getTypeLabel,
} from '@/utils/annotation-labels.ts'

// The name of an annotation's type, read from the config - as a function, for views naming several annotations.
export function useTypeLabel() {
  const { annotations: annotationsConfig } = useConfig()
  return (annotation: Annotation) => getTypeLabel(annotation, annotationsConfig?.types)
}

// Everything a view names one annotation by: its type label, its summary, its description and the
// title for assistive technology made of type label and summary.
export function useAnnotationLabels(annotation: Annotation) {
  const { annotations: annotationsConfig } = useConfig()
  const types = annotationsConfig?.types

  return useMemo(() => {
    const typeLabel = getTypeLabel(annotation, types)
    const summary = getAnnotationSummary(annotation)
    return {
      typeLabel,
      summary,
      description: getAnnotationDescription(annotation),
      title: getAnnotationTitle(typeLabel, summary),
    }
  }, [annotation, types])
}
