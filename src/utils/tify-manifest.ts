// Tify only loads a IIIF Presentation manifest from a URL, while a TextAPI item carries a single
// image (a plain file or an Image API info.json). Wrap that image in a one-canvas manifest and give
// Tify a blob URL for it, so both image kinds work without a server-side manifest.

const infoJsonSuffix = /\/info\.json(?:\?.*)?$/

function createTifyManifest(imageUrl: string, label?: string) {
  const serviceId = imageUrl.replace(infoJsonSuffix, '').replace(/\/$/, '')
  const isIiif = serviceId !== imageUrl.replace(/\/$/, '')
  const canvasId = `${imageUrl}#canvas`

  return {
    '@context': 'http://iiif.io/api/presentation/3/context.json',
    id: imageUrl,
    type: 'Manifest',
    label: { none: [label || 'Image'] },
    items: [
      {
        id: canvasId,
        type: 'Canvas',
        items: [
          {
            type: 'AnnotationPage',
            items: [
              {
                type: 'Annotation',
                motivation: 'painting',
                target: canvasId,
                body: isIiif
                  ? {
                    id: `${serviceId}/full/full/0/default.jpg`,
                    type: 'Image',
                    service: [{ id: serviceId, type: 'ImageService3' }],
                  }
                  : { id: imageUrl, type: 'Image' },
              },
            ],
          },
        ],
      },
    ],
  }
}

function createTifyManifestUrl(imageUrl: string, label?: string): string {
  const manifest = JSON.stringify(createTifyManifest(imageUrl, label))
  return URL.createObjectURL(new Blob([manifest], { type: 'application/json' }))
}

export { createTifyManifest, createTifyManifestUrl }
