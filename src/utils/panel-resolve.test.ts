import { describe, expect, it, vi } from 'vitest'
import { CustomError } from '@/utils/custom-error.ts'
import { PanelConfig } from '@/types'
import { PanelLoaders, resolvePanelResources } from '@/utils/panel-resolve.ts'

const base = 'http://api.test'
vi.stubGlobal('window', { location: { origin: base } })
const itemUrl = (name: string) => `${base}/items/${name}.json`
const manifestUrl = (name: string) => `${base}/manifests/${name}.json`
const collectionUrl = (name: string) => `${base}/collections/${name}.json`

const html = [{ id: `${base}/content.html`, contentType: 'text/html;type=transcription' }] as Content[]
const item = (name: string, contents: Content[] = html) => ({ id: itemUrl(name), contents }) as Item
const manifest = (name: string) => ({ id: manifestUrl(name), items: [itemUrl(`${name}-1`)] }) as Manifest
const collection = (name: string) => ({ id: collectionUrl(name), manifests: [manifestUrl(`${name}-m1`)] }) as unknown as Collection

// Loaders that build the requested resource from its URL and record every call, so a test can check
// what was looked up from where.
const stubLoaders = (overrides: Partial<PanelLoaders> = {}) => {
  const calls: string[] = []
  const loaders: PanelLoaders = {
    getItem: async (url) => { calls.push(`item ${url}`); return item(url.split('/').pop()!.replace('.json', '')) },
    getManifest: async (url) => { calls.push(`manifest ${url}`); return manifest(url.split('/').pop()!.replace('.json', '')) },
    getCollection: async (url) => { calls.push(`collection ${url}`); return collection(url.split('/').pop()!.replace('.json', '')) },
    getFirstManifest: async (c) => { calls.push(`first manifest of ${c.id}`); return manifest(`${c.id.split('/').pop()!.replace('.json', '')}-m1`) },
    getFirstItem: async (m) => { calls.push(`first item of ${m.id}`); return item(`${m.id.split('/').pop()!.replace('.json', '')}-1`) },
    ...overrides,
  }
  return { loaders, calls }
}

// The tests leave out what PanelConfig requires, to check the rules for each missing part
const resolve = (config: Partial<PanelConfig>, loaders: PanelLoaders) => resolvePanelResources(config as PanelConfig, loaders)

const errorMessage = (result: Awaited<ReturnType<typeof resolvePanelResources>>) =>
  'error' in result ? (result.error as CustomError).message : null

describe('resolvePanelResources', () => {
  it('uses item, manifest and collection as configured', async () => {
    const { loaders, calls } = stubLoaders()
    const result = await resolve(
      { collection: collectionUrl('c'), manifest: manifestUrl('m'), item: itemUrl('i') },
      loaders
    )

    expect(result).toMatchObject({ item: { id: itemUrl('i') }, manifest: { id: manifestUrl('m') }, collection: { id: collectionUrl('c') } })
    expect(calls).toEqual([`collection ${collectionUrl('c')}`, `manifest ${manifestUrl('m')}`, `item ${itemUrl('i')}`])
  })

  it('opens the first item of a configured manifest', async () => {
    const { loaders } = stubLoaders()
    const result = await resolve({ manifest: manifestUrl('m') }, loaders)

    expect(result).toMatchObject({ item: { id: itemUrl('m-1') }, manifest: { id: manifestUrl('m') } })
    expect(result).not.toHaveProperty('collection.id')
  })

  it('opens the first item of the first manifest of a configured collection', async () => {
    const { loaders, calls } = stubLoaders()
    const result = await resolve({ collection: collectionUrl('c') }, loaders)

    expect(result).toMatchObject({ item: { id: itemUrl('c-m1-1') }, manifest: { id: manifestUrl('c-m1') } })
    expect(calls.slice(1)).toEqual([`first manifest of ${collectionUrl('c')}`, `first item of ${manifestUrl('c-m1')}`])
  })

  it('takes the first manifest of the collection for a configured item without manifest', async () => {
    const { loaders } = stubLoaders()
    const result = await resolve({ collection: collectionUrl('c'), item: itemUrl('i') }, loaders)

    expect(result).toMatchObject({ item: { id: itemUrl('i') }, manifest: { id: manifestUrl('c-m1') } })
  })

  it.each([
    ['item', { item: 'http://' }, 'error_invalid_item_url'],
    ['manifest', { manifest: 'http://' }, 'error_invalid_manifest_url'],
    ['collection', { collection: 'http://' }, 'error_invalid_collection_url'],
  ])('rejects a malformed %s URL, before loading anything', async (_, config, message) => {
    const { loaders, calls } = stubLoaders()
    const result = await resolve(config, loaders)

    expect(errorMessage(result)).toBe(message)
    expect((result as { error: CustomError }).error.options).toEqual({ url: Object.values(config)[0] })
    expect(calls).toEqual([])
  })

  it('accepts well-formed URLs of any shape, since DTS ones do not follow the TextAPI pattern', async () => {
    const { loaders } = stubLoaders()
    const result = await resolve({ item: `${base}/dts/resource?id=x` }, loaders)

    expect(errorMessage(result)).toBeNull()
  })

  it('fails when the config names neither a collection nor a manifest nor an item', async () => {
    const { loaders } = stubLoaders()
    expect(errorMessage(await resolve({}, loaders))).toBe('something_went_completely_wrong')
  })

  it('fails when the item has no content TIDO can render', async () => {
    const { loaders } = stubLoaders({
      getItem: async () => item('i', [{ id: `${base}/content.pdf`, contentType: 'application/pdf' } as Content]),
    })
    expect(errorMessage(await resolve({ item: itemUrl('i') }, loaders))).toBe('error_no_supported_content_types')
  })

  it('passes on a failing loader', async () => {
    const { loaders } = stubLoaders({ getManifest: async () => { throw new Error('network down') } })
    await expect(resolve({ manifest: manifestUrl('m') }, loaders)).rejects.toThrow('network down')
  })
})
