import { describe, expect, it } from 'vitest'

import { createTifyManifest } from '@/utils/tify-manifest.ts'

const body = (manifest: ReturnType<typeof createTifyManifest>) =>
  manifest.items[0].items[0].items[0].body

describe('createTifyManifest', () => {
  it('wraps an Image API info.json in a service-backed canvas', () => {
    const imageUrl = 'https://example.org/iiif/1234/info.json'
    const manifest = createTifyManifest(imageUrl, 'Page 1')

    expect(manifest.type).toBe('Manifest')
    expect(manifest.label).toEqual({ none: ['Page 1'] })
    expect(manifest.items[0].type).toBe('Canvas')
    expect(body(manifest)).toMatchObject({
      id: 'https://example.org/iiif/1234/full/full/0/default.jpg',
      type: 'Image',
      service: [{ id: 'https://example.org/iiif/1234', type: 'ImageService3' }],
    })
  })

  it('uses a plain image directly when there is no info.json', () => {
    const imageUrl = 'https://example.org/images/page1.jpg'
    const manifest = createTifyManifest(imageUrl)

    expect(body(manifest)).toEqual({ id: imageUrl, type: 'Image' })
    expect(manifest.label).toEqual({ none: ['Image'] })
  })

  it('drops a query string from the info.json service id', () => {
    const manifest = createTifyManifest('https://example.org/iiif/1234/info.json?x=1')
    const imageBody = body(manifest)

    expect('service' in imageBody && imageBody.service[0].id).toBe('https://example.org/iiif/1234')
  })
})
