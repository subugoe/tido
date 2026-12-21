import { FC, MutableRefObject, ReactElement } from 'react'

import { TifyControls } from '@/components/panel/renderers/image/TifyRenderer.tsx'

import { Maximize, Minimize, ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'

interface ImageActions {
  icon: ReactElement
  tooltip: string
  onClick: () => void
}

interface Props {
  controlsRef: MutableRefObject<TifyControls | null>
}

// The actions of the image view header. They are forwarded to the image renderer (Tify) through the
// controls ref, which the renderer fills once its viewer is ready.
const ImageActionButtons: FC<Props> = ({ controlsRef }) => {
  const actions: ImageActions[] = [
    {
      icon: <ZoomIn />,
      tooltip: 'Zoom In',
      onClick: () => controlsRef.current?.zoomIn(),
    },

    {
      icon: <ZoomOut />,
      tooltip: 'Zoom Out',
      onClick: () => controlsRef.current?.zoomOut(),
    },
    {
      icon: <Maximize />,
      tooltip: 'Toggle full page',
      onClick: () => controlsRef.current?.toggleFullscreen(),
    },
    {
      icon: <Minimize />,
      tooltip: 'Show base position of image',
      onClick: () => controlsRef.current?.reset(),
    },
  ]

  return (
    <div className="flex items-center gap-0.5">
      {actions.map((action, i) => (
        <Button
          variant="ghost"
          size="iconSm"
          key={i}
          title={action.tooltip}
          onClick={action.onClick}
        >
          {action.icon}
        </Button>
      ))}
    </div>
  )
}
export default ImageActionButtons
