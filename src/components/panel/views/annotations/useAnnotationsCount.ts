import { usePanel } from '@/contexts/PanelContext.tsx'

// The number of annotations the panel shows, or null while they are still being loaded and matched - when
// navigating to another item the old count would otherwise stand until the new one is known, while the
// views below already show that they load. The header shows a skeleton for it then.
export function useAnnotationsCount(): number | null {
  const { filteredAnnotations, annotationsPending } = usePanel()
  return annotationsPending ? null : filteredAnnotations.length
}
