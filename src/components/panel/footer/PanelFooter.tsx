import { FC, useState } from 'react'
import { Info } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.tsx'

import Metadata from '@/components/metadata/Metadata.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { PANEL_FOOTER_HEIGHT } from '@/utils/constants.ts'
import SyncTargetNavigation from '@/components/panel/synopsis/TargetNavigation.tsx'
import HighlightBadge from '@/components/panel/footer/HighlightBadge.tsx'

const PanelFooter: FC = () => {
  const { usePanelTranslation, panelRootRef } = usePanel()
  const { t } = usePanelTranslation()
  const [showMetadataModal, setShowMetadataModal] = useState(false)
  const handleOpenChange = (open: boolean) => {
    setShowMetadataModal(open)
  }

  return (
    <div
      className="relative flex items-center border-t border-border px-2 bg-background"
      style={{ height: `${PANEL_FOOTER_HEIGHT}px` }}
    >
      <div className="absolute h-full left-2 flex items-center gap-2">
        <Popover open={showMetadataModal} onOpenChange={handleOpenChange} modal={true}>
          <PopoverTrigger asChild>
            <Button
              onClick={() => setShowMetadataModal(!showMetadataModal)}
              variant={showMetadataModal ? 'secondary' : 'outline'}
              size={'xs'}
              title={t('metadata')}
              data-cy="metadata-toggle"
            >
              {<Info />}
              <span className="@max-[560px]/panel:hidden">Metadata</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            collisionPadding={8}
            className="w-[min(400px,calc(100vw-2rem))] p-0 overflow-hidden"
            container={panelRootRef.current}
          >
            <Metadata onClose={() => setShowMetadataModal(false)} />
          </PopoverContent>
        </Popover>
        {/* right of the metadata, while a text of the panel has the highlight of a bookmarked state */}
        <HighlightBadge />
      </div>
      <div className="mx-auto">
        <SyncTargetNavigation />
      </div>
    </div>
  )
}

export default PanelFooter
