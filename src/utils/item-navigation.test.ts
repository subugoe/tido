import { describe, expect, it } from 'vitest'
import { getAdjacentTarget, getLastItemId } from '@/utils/item-navigation.ts'

const collectionId = 'http://api.test/collections/c.json'
const itemId = (name: string) => `http://api.test/items/${name}.json`
const manifestId = (name: string) => `http://api.test/manifests/${name}.json`

const manifest = (name: string, items: (string | { id: string })[]) => ({ id: manifestId(name), items }) as Manifest
const item = (name: string) => ({ id: itemId(name) }) as Item

// A collection of three manifests: m1 with items a, b; m2 with c; m3 with d, e
const m1 = manifest('m1', [itemId('a'), itemId('b')])
const m2 = manifest('m2', [itemId('c')])
const m3 = manifest('m3', [itemId('d'), itemId('e')])
const manifests = [m1.id, m2.id, m3.id]

describe('getAdjacentTarget', () => {
  it('leads to the neighbouring item within the manifest', () => {
    expect(getAdjacentTarget('next', { collectionId, manifest: m1, item: item('a') }, manifests))
      .toEqual({ collection: collectionId, manifest: m1.id, item: itemId('b') })
    expect(getAdjacentTarget('prev', { collectionId, manifest: m3, item: item('e') }, manifests))
      .toEqual({ collection: collectionId, manifest: m3.id, item: itemId('d') })
  })

  it('leads to the first item of the next manifest at the end of a manifest', () => {
    expect(getAdjacentTarget('next', { collectionId, manifest: m1, item: item('b') }, manifests))
      .toEqual({ collection: collectionId, manifest: m2.id, edge: 'first' })
  })

  it('leads to the last item of the previous manifest at the start of a manifest', () => {
    expect(getAdjacentTarget('prev', { collectionId, manifest: m3, item: item('d') }, manifests))
      .toEqual({ collection: collectionId, manifest: m2.id, edge: 'last' })
  })

  it('has nothing after the last item of the last manifest, or before the first of the first', () => {
    expect(getAdjacentTarget('next', { collectionId, manifest: m3, item: item('e') }, manifests)).toBeNull()
    expect(getAdjacentTarget('prev', { collectionId, manifest: m1, item: item('a') }, manifests)).toBeNull()
  })

  it('has nothing for an item that is not in its manifest', () => {
    expect(getAdjacentTarget('next', { collectionId, manifest: m1, item: item('x') }, manifests)).toBeNull()
  })

  it('has nothing beyond the manifest while the collection manifests are unknown', () => {
    expect(getAdjacentTarget('next', { collectionId, manifest: m1, item: item('b') }, undefined)).toBeNull()
    expect(getAdjacentTarget('next', { collectionId, manifest: m1, item: item('a') }, undefined))
      .toEqual({ collection: collectionId, manifest: m1.id, item: itemId('b') })
  })

  it.each([
    ['collection', { manifest: m1, item: item('a') }],
    ['manifest', { collectionId, item: item('a') }],
    ['item', { collectionId, manifest: m1 }],
  ])('has nothing without a %s', (_, state) => {
    expect(getAdjacentTarget('next', state, manifests)).toBeNull()
  })

  it('reads items and manifests given as objects', () => {
    const embedded = manifest('m1', [{ id: itemId('a') }, { id: itemId('b') }])
    const embeddedManifests = manifests.map(id => ({ id }))

    expect(getAdjacentTarget('next', { collectionId, manifest: embedded, item: item('a') }, embeddedManifests))
      .toEqual({ collection: collectionId, manifest: m1.id, item: itemId('b') })
    expect(getAdjacentTarget('next', { collectionId, manifest: embedded, item: item('b') }, embeddedManifests))
      .toEqual({ collection: collectionId, manifest: m2.id, edge: 'first' })
  })
})

describe('getLastItemId', () => {
  it('returns the id of the last item, given as string or object', () => {
    expect(getLastItemId(m3)).toBe(itemId('e'))
    expect(getLastItemId(manifest('m', [{ id: itemId('a') }, { id: itemId('z') }]))).toBe(itemId('z'))
  })

  it('returns null for a manifest without items', () => {
    expect(getLastItemId(manifest('m', []))).toBeNull()
    expect(getLastItemId({ id: manifestId('m') } as Manifest)).toBeNull()
  })
})
