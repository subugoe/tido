import { FC } from 'react'
import { useDataStore } from '@/store/DataStore.tsx'
import NavigationButton from '@/components/panel/navigation/NavigationButton.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { logError } from '@/utils/custom-error.ts'
import { getAdjacentTarget } from '@/utils/item-navigation.ts'

const NextItemButton: FC = () => {
  const { panelState, init, usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()
  const manifests = useDataStore(state => state.collections[panelState?.collectionId]?.manifests)

  const target = getAdjacentTarget('next', panelState ?? {}, manifests)

  async function navigate() {
    if (!target) return

    // At the end of a manifest the next one opens - without an item init loads its first one
    await init('item' in target
      ? { collection: target.collection, manifest: target.manifest, item: target.item }
      : { collection: target.collection, manifest: target.manifest })
  }

  return <NavigationButton
    isDisabled={!target}
    navigate={() => navigate().catch(e => logError(e, t))}
    dataCy="next-item-button"
    tooltipKey="next_item"
  />

}

export default NextItemButton
