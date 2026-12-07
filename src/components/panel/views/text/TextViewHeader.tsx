import { FC } from 'react'
import ContentTypesToggle from '@/components/panel/views/text/ContentTypesToggle.tsx'
import TemporaryHighlight from '@/components/panel/views/text/TemporaryHighlight.tsx'
import ViewHeader from '@/components/panel/views/ViewHeader.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useTextView } from '@/contexts/TextViewContext.tsx'
import { useConfig } from '@/contexts/ConfigContext.tsx'

// The toolbar of a text view, like the one of the annotations view. It stands above the text, which scrolls
// below it - in the aligned mode the annotations scroll in lockstep with the texts (same scrollTop), so the
// scroll containers of the views start at the same height below their headers of the same height.
// The label of the view on the left, like in the annotations view, the content type it shows on the right.
// Shown also without the content type toggle. A view with showHeader false leaves it out completely - the aligned
// annotations then make up for the text starting higher than their list (see getAlignedTop).
const TextViewHeader: FC = () => {
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()
  const { label, showHeader } = useTextView()
  // the global switch for the content type toggles of all text views - each view can leave its own out
  // with showContentTypesToggle, see ContentTypesToggle
  const { showContentTypeToggle: showContentTypeToggles } = useConfig()

  if (!showHeader) return null

  return <ViewHeader data-cy="text-view-header">
    <div className="flex items-center min-w-0 mr-auto">
      <span className="text-xs font-medium truncate" data-cy="text-view-label">{ t(label ?? 'text') }</span>
      {/* right of the label, while the text has a temporary highlight */}
      <TemporaryHighlight />
    </div>
    { showContentTypeToggles && <ContentTypesToggle /> }
  </ViewHeader>
}

export default TextViewHeader
