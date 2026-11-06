// Works out which collection, manifest and item a panel shows from its config: loads what the config names
// and fills in what it leaves out from the parent (the first manifest of the collection, the first item of
// the manifest). The loaders are passed in, so the rules can be tested without fetching.

import { PanelConfig } from '@/types'
import { isValidUrl } from '@/utils/api-validate.ts'
import { CustomError } from '@/utils/custom-error.ts'
import { getContentTypes } from '@/utils/panel-views.ts'

interface PanelLoaders {
  getItem: (url: string) => Promise<Item>
  getManifest: (url: string) => Promise<Manifest>
  getCollection: (url: string) => Promise<Collection>
  getFirstManifest: (collection: Collection) => Promise<Manifest>
  getFirstItem: (manifest: Manifest) => Promise<Item>
}

interface PanelResources {
  item: Item
  manifest: Manifest
  // undefined when the config names no collection
  collection?: Collection
}

const panelError = (message: string, options?: { url: string }) => ({
  error: new CustomError('panel_init_error', message, options)
})

async function resolvePanelResources(
  config: PanelConfig,
  loaders: PanelLoaders
): Promise<PanelResources | { error: CustomError }> {
  let item: Item | undefined, manifest: Manifest | undefined, collection: Collection | undefined

  // 1. Load what the config names, collections and manifests first so their embedded items are
  // available when the item url is not fetchable itself (DTS). The DataStore fetches and validates
  // each url, so only well-formedness is checked here.
  if (config.collection) {
    if (!isValidUrl(config.collection)) return panelError('error_invalid_collection_url', { url: config.collection })
    collection = await loaders.getCollection(config.collection)
  }

  if (config.manifest) {
    if (!isValidUrl(config.manifest)) return panelError('error_invalid_manifest_url', { url: config.manifest })
    manifest = await loaders.getManifest(config.manifest)
  }

  if (config.item) {
    if (!isValidUrl(config.item)) return panelError('error_invalid_item_url', { url: config.item })
    item = await loaders.getItem(config.item)
  }

  // 2. Fill in what is missing from the parent
  if (item) {
    if (collection && !manifest) manifest = await loaders.getFirstManifest(collection)
  } else {
    if (!collection && !manifest) return panelError('something_went_completely_wrong')

    if (!manifest) manifest = await loaders.getFirstManifest(collection!)
    item = await loaders.getFirstItem(manifest)
  }

  // 3. The panel can only show an item with content it can render
  if (getContentTypes(item.contents).length === 0) return panelError('error_no_supported_content_types')

  return { item, manifest: manifest!, collection }
}

export type { PanelLoaders, PanelResources }
export { resolvePanelResources }
