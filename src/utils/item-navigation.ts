// Where the previous and next item buttons of a panel lead. Within a manifest that is the neighbouring
// item. At the edge of a manifest it is the neighbouring manifest of the collection - its first item going
// forward, its last item going back.

import { getIdFromElement } from '@/utils/api.ts'

type Direction = 'next' | 'prev'

type AdjacentTarget =
  | { collection: string, manifest: string, item: string }
  | { collection: string, manifest: string, edge: 'first' | 'last' }

interface NavigationState {
  collectionId?: string | null
  manifest?: Manifest | null
  item?: Item | null
}

// Null when there is nothing in that direction, or the panel does not show a collection, manifest and item
function getAdjacentTarget(
  direction: Direction,
  { collectionId, manifest, item }: NavigationState,
  manifests: (string | { id: string })[] | undefined
): AdjacentTarget | null {
  if (!collectionId || !manifest || !item) return null

  const items = manifest.items ?? []
  const itemIndex = items.findIndex(entry => getIdFromElement(entry) === item.id)
  if (itemIndex === -1) return null

  const step = direction === 'next' ? 1 : -1
  const adjacentItem = items[itemIndex + step]
  if (adjacentItem) {
    return { collection: collectionId, manifest: manifest.id, item: getIdFromElement(adjacentItem) }
  }

  const manifestIndex = (manifests ?? []).findIndex(entry => getIdFromElement(entry) === manifest.id)
  const adjacentManifest = manifestIndex === -1 ? undefined : manifests![manifestIndex + step]
  if (!adjacentManifest) return null

  return {
    collection: collectionId,
    manifest: getIdFromElement(adjacentManifest),
    edge: direction === 'next' ? 'first' : 'last',
  }
}

function getLastItemId(manifest: Manifest): string | null {
  const items = manifest.items ?? []
  return items.length > 0 ? getIdFromElement(items[items.length - 1]) : null
}

export type { AdjacentTarget, Direction }
export { getAdjacentTarget, getLastItemId }
