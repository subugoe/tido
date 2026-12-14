import { FC, MutableRefObject } from 'react'
import ViewHeader from '@/components/panel/views/ViewHeader.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import ImageActionButtons from '@/components/panel/views/image/ImageActionButtons.tsx'
import { TifyControls } from '@/components/panel/renderers/image/TifyRenderer.tsx'

interface Props {
  label?: string
  showActions: boolean
  controlsRef: MutableRefObject<TifyControls | null>
}

// The toolbar of an image view, like the ones of the text and annotations views: the label of the view
// on the left, the image actions on the right. Unlike those it pushes the image down - images do not
// scroll in lockstep with the other views, so the viewer can start below it.
const ImageViewHeader: FC<Props> = ({ label, showActions, controlsRef }) => {
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()

  return <ViewHeader data-cy="image-view-header">
    <span className="text-xs font-medium truncate mr-auto" data-cy="image-view-label">{ t(label || 'image') }</span>
    { showActions && <ImageActionButtons controlsRef={controlsRef} /> }
  </ViewHeader>
}

export default ImageViewHeader
