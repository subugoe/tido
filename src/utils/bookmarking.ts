import { viewOverrides } from '@/utils/panel-views.ts'
import { HighlightedMap, ViewText, PanelConfig, PanelView, TidoContentState, TidoContentStatePanelState, TidoContentStateTarget } from '@/types'
import { getAnnotationTargets } from '@/utils/annotation-data.ts'
import { getSelectorValue, getSource } from '@/utils/annotations.ts'

function hasContentState() {
  const params = new URL(window.location.href).searchParams
  return params.get('tido')
}

function isUrl(str: string): boolean {
  try {
    new URL(str)
    return true
  } catch {
    return false
  }
}

async function encodeState(state: TidoContentState): Promise<string> {
  const jsonStr = JSON.stringify(state)
  const input = new TextEncoder().encode(jsonStr)

  // GZIP-compress the bytes
  const cs = new CompressionStream('gzip')
  const writer = cs.writable.getWriter()
  writer.write(input)
  writer.close()
  const compressedBuffer = await new Response(cs.readable).arrayBuffer()

  // Base64 encode the compressed bytes
  const base64 = btoa(String.fromCharCode(...new Uint8Array(compressedBuffer)))

  // Convert to Base64URL (replace + and /, remove =)
  const base64url = base64.replace(/\+/g, '-').replace(/\//g, '_')
  const base64urlNoPadding = base64url.replace(/=+$/, '')

  return base64urlNoPadding
}

async function decodeState(encoded: string): Promise<TidoContentState> {
  // Convert Base64URL → Base64
  let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')

  // Add padding if needed (length must be a multiple of 4)
  const paddingNeeded = (4 - (base64.length % 4)) % 4
  if (paddingNeeded) base64 += '='.repeat(paddingNeeded)

  // Base64 → Uint8Array
  const binary = atob(base64)
  const compressedBytes = Uint8Array.from(binary, c => c.charCodeAt(0))

  // GZIP-decompress
  const ds = new DecompressionStream('gzip')
  const decompressedStream = new Blob([compressedBytes]).stream().pipeThrough(ds)
  const jsonStr = await new Response(decompressedStream).text()

  // Parse JSON
  return JSON.parse(jsonStr)
}

// A panel as a bookmark holds it - its views only carry what was changed on them, by view key
type BookmarkedPanel = Omit<PanelConfig, 'views'> & { views: Partial<PanelView>[] }

function extractPanelConfig(target: TidoContentStateTarget): BookmarkedPanel {
  const result: BookmarkedPanel = {
    item: null,
    manifest: null,
    collection: null,
    selectedAnnotationId: null,
    highlightedAnnotation: null,
    views: []
  }

  function traverse(t: TidoContentStateTarget) {
    if (!t || !t.id || !isUrl(t.id) || !t.type) return

    if (t.type === 'Item') {
      result.item = t.id
      const annotation = t.state?.annotation
      if (typeof annotation === 'string') result.selectedAnnotationId = annotation
      else if (annotation && typeof annotation === 'object') result.highlightedAnnotation = annotation
      if (t.state?.views) result.views = t.state.views
    } else if (t.type === 'Manifest') {
      result.manifest = t.id
    } else if (t.type === 'Collection') {
      result.collection = t.id
    }

    if (t.partOf) {
      traverse(t.partOf)
    }
  }

  traverse(target)
  return result
}

// The targets of the highlighted annotation that can be highlighted: those with a text and a selector
function highlightedTargets(annotation: Annotation): { contentUrl: string, selector: string }[] {
  return getAnnotationTargets(annotation)
    .filter((target) => !!target)
    .map((target) => ({ contentUrl: getSource(target)?.id, selector: getSelectorValue(target) }))
    .filter((target) => !!target.contentUrl && !!target.selector)
}

// the content urls of the texts the highlighted annotation targets, each one once
function getHighlightedContentUrls(annotation: Annotation): string[] {
  return [...new Set(highlightedTargets(annotation).map(({ contentUrl }) => contentUrl))]
}

// the key of a text in the display of the highlighted map: its view and its content url
function highlightKey({ viewKey, contentUrl }: ViewText): string {
  return `${viewKey}|${contentUrl}`
}

// The highlighted map of an annotation given by a bookmarked state: the texts the panel shows at first - each one
// in its view - show the highlight when the annotation targets them (the panel views of the bookmarked state open
// all of them, see viewsOpeningContents in config.ts). Only these: a text not in the map (another content type of a view) never shows it.
function createHighlightedMap(annotation: Annotation, shownTexts: ViewText[]): HighlightedMap {
  const targetedUrls = new Set(highlightedTargets(annotation).map(({ contentUrl }) => contentUrl))
  const display: HighlightedMap['display'] = {}
  shownTexts
    .filter(({ contentUrl }) => targetedUrls.has(contentUrl))
    .forEach((text) => { display[highlightKey(text)] = true })
  return { annotation, display }
}

// The selectors of the targets to highlight in the text of the view - none for a text that is not in the map, with
// both its view and its content url, or that the highlight was removed from
function getHighlightedSelectors(map: HighlightedMap | null, viewKey: number, contentUrl: string | null): string[] {
  if (!map || !contentUrl || !map.display[highlightKey({ viewKey, contentUrl })]) return []
  return highlightedTargets(map.annotation)
    .filter((target) => target.contentUrl === contentUrl)
    .map((target) => target.selector)
}

function createContentState(panelStates: PanelState[]): TidoContentState {

  const target: TidoContentStateTarget[] = panelStates.map(({ selectedAnnotation, item, manifest, collectionId, panelViews }) => {
    const state: TidoContentStatePanelState = {}

    if (selectedAnnotation) {
      state.annotation = selectedAnnotation.annotation.id
    }

    if (panelViews) {
      state.views = viewOverrides(panelViews)
    }

    return {
      id: item.id,
      type: 'Item',
      ...(state && { state }),
      partOf: {
        id: manifest.id,
        type: 'Manifest',
        partOf: {
          id: collectionId,
          type: 'Collection'
        }
      }
    }
  })

  return {
    type: 'Annotation',
    motivation: ['contentState'],
    target
  }
}


export {
  hasContentState,
  isUrl,
  decodeState,
  encodeState,
  extractPanelConfig,
  createContentState,
  createHighlightedMap,
  getHighlightedContentUrls,
  getHighlightedSelectors,
  highlightKey
}
