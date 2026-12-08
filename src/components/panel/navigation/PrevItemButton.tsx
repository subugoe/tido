import { FC } from 'react'
import NavigationButton from '@/components/panel/navigation/NavigationButton.tsx'
import { useDataStore } from '@/store/DataStore.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { logError } from '@/utils/custom-error.ts'
import { getAdjacentTarget, getLastItemId } from '@/utils/item-navigation.ts'

const PrevItemButton: FC = () => {
  const { panelState, init, usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()
  const manifests = useDataStore(state => state.collections[panelState?.collectionId]?.manifests)

  const target = getAdjacentTarget('prev', panelState ?? {}, manifests)

  async function navigate() {
    if (!target) return

    if ('item' in target) {
      await init({ collection: target.collection, manifest: target.manifest, item: target.item })
      return
    }

    // At the start of a manifest the previous one opens on its last item, which needs that manifest loaded
    const prevManifest = await useDataStore.getState().initManifest(target.manifest)
    const item = getLastItemId(prevManifest)
    if (!item) return

    await init({ collection: target.collection, manifest: target.manifest, item })
  }

  return <NavigationButton
    isPrev={true}
    isDisabled={!target}
    navigate={() => navigate().catch(e => logError(e, t))}
    dataCy="prev-item-button"
    tooltipKey="previous_item"
  />

}

export default PrevItemButton
