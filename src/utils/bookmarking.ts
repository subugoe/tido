import { getContentType, getContentTypes, viewOverrides } from '@/utils/panel-views.ts'
import { useDataStore } from '@/store/DataStore.tsx'
import { apiRequest } from '@/utils/api.ts'
import { HighlightedMap, ViewText, PanelConfig, PanelView, TidoContentState, TidoContentStatePanelState, TidoContentStateTarget } from '@/types'
import { getAnnotationTargets } from '@/utils/annotation-data.ts'
import { getSelectorValue, getSource, isAnnotationTarget } from '@/utils/annotations.ts'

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

// A panel as a bookmark holds it. Its views are state.views as they are, which only carry what was changed on the
// panel views, by view key. The views of the highlighted annotation are complete views: a text view for each text of
// its item it targets and the annotations - none when it targets no text of its item.
type BookmarkedPanel = Omit<PanelConfig, 'views'> & { views: Partial<PanelView>[], annotationViews: PanelView[] }

// The panel config of a bookmarked panel, as the content state gives it
async function extractPanelConfig(target: TidoContentStateTarget): Promise<BookmarkedPanel> {
  const result: BookmarkedPanel = {
    item: null,
    manifest: null,
    collection: null,
    selectedAnnotationId: null,
    highlightedAnnotation: null,
    views: [],
    annotationViews: []
  }

  async function traverse(t: TidoContentStateTarget) {
    if (!t || !t.id || !isUrl(t.id) || !t.type) return

    if (t.type === 'Item') {
      result.item = t.id
      const annotation = t.state?.annotation
      if (typeof annotation === 'string') {
        // A string is fetched: an annotation without body that targets with the purpose 'bookmarking' is highlighted.
        // Else - or when it cannot be fetched - it is the id of an annotation of the item, which is selected.
        const fetched = isUrl(annotation) ? await apiRequest<Annotation>(annotation).catch((): null => null) : null
        if (fetched && isBookmarkingAnnotation(fetched)) result.highlightedAnnotation = fetched
        else result.selectedAnnotationId = annotation
      } else if (annotation && typeof annotation === 'object') {
        // an annotation given whole is highlighted - the share link gives the highlighted annotation this way
        result.highlightedAnnotation = annotation
      }

      if (t.state?.views) result.views = t.state.views
      if (result.highlightedAnnotation) result.annotationViews = await highlightedAnnotationViews(result.highlightedAnnotation, t.id)
    } else if (t.type === 'Manifest') {
      result.manifest = t.id
    } else if (t.type === 'Collection') {
      result.collection = t.id
    }

    if (t.partOf) {
      await traverse(t.partOf)
    }
  }

  await traverse(target)
  return result
}

// An annotation made for bookmarking: it has no body, and a target with the purpose 'bookmarking'
function isBookmarkingAnnotation(annotation: Annotation): boolean {
  const body = annotation.body
  const hasBody = Array.isArray(body) ? body.length > 0 : !!body
  return !hasBody && getAnnotationTargets(annotation).some((target) => {
    const purpose = (target as { purpose?: string | string[] | null })?.purpose
    return Array.isArray(purpose) ? purpose.includes('bookmarking') : purpose === 'bookmarking'
  })
}

// The targets of the highlighted annotation in texts that can be highlighted: those with a text and a selector
function highlightedTargets(annotation: Annotation): { contentUrl: string, selector: string }[] {
  return getAnnotationTargets(annotation)
    .filter((target) => !!target && !isAnnotationTarget(target))
    .map((target) => ({ contentUrl: getSource(target)?.id, selector: getSelectorValue(target) }))
    .filter((target) => !!target.contentUrl && !!target.selector)
}

// The targets of the highlighted annotation in the bodies of other annotations (format application/ld+json): the
// id of the annotation and the css selector within its body (the refinedBy of its JsonPathSelector)
function highlightedAnnotationTargets(annotation: Annotation): { annotationId: string, selector: string }[] {
  return getAnnotationTargets(annotation)
    .filter((target) => !!target && isAnnotationTarget(target))
    .map((target) => ({ annotationId: getSource(target)?.id, selector: getSelectorValue(target) }))
    .filter((target) => !!target.annotationId && !!target.selector)
}

// the ids of the annotations the highlighted annotation targets, each one once - the first one of the item is selected
function getHighlightedAnnotationIds(annotation: Annotation): string[] {
  return [...new Set(highlightedAnnotationTargets(annotation).map(({ annotationId }) => annotationId))]
}

// the content urls of the texts the highlighted annotation targets, each one once
function getHighlightedContentUrls(annotation: Annotation): string[] {
  return [...new Set(highlightedTargets(annotation).map(({ contentUrl }) => contentUrl))]
}


// The item a target of a highlighted annotation is part of: the one its source gives (source.item), else the item of
// the bookmark - loaded for its contents. Null when there is none or it cannot be loaded.
async function targetItem(itemUrl: string | null | undefined): Promise<Item | null> {
  if (!itemUrl) return null
  try {
    return await useDataStore.getState().initItem(itemUrl)
  } catch (e) {
    console.warn(`Bookmarking: the item (${itemUrl}) of a target of the highlighted annotation could not be loaded - the target is left out.`, e)
    return null
  }
}

// The views of a panel showing a highlighted annotation, which have priority over the configured and bookmarked views:
// a text view for each text it targets, in the order of its targets, followed by a visible annotations view. The
// contents of a target are retrieved from its item: the one of its source (source.item), else the item of the
// bookmark. Its text view offers the content types of that item and shows the one of the content whose id is the
// source - with or without a selector, ignoring a fragment. None when no target is a text of its item, which is
// logged with the sources of the targets.
async function highlightedAnnotationViews(annotation: Annotation, bookmarkedItemUrl?: string | null): Promise<PanelView[]> {
  const sources = getAnnotationTargets(annotation)
    .filter((target) => !!target && !isAnnotationTarget(target))
    .map((target) => getSource(target))
    .filter((source) => typeof source?.id === 'string' && source.id.length > 0)

  const views: PanelView[] = []
  for (const source of sources) {
    const item = await targetItem(source.item ?? bookmarkedItemUrl)
    const contentTypes = getContentTypes(item?.contents ?? [])
    // the content type of the content whose id is the source: 'Lesetext' for { contentType: 'text/html;type=Lesetext' }
    const content = item?.contents?.find(c => c.id === source.id)
    const activeContentType = content ? getContentType(content) : undefined
    // a target not in the contents of its item is left out, a text targeted twice gets one view
    if (!activeContentType || !contentTypes.includes(activeContentType)) continue
    if (views.some(view => view.activeContentType === activeContentType)) continue
    views.push({ view: 'text', contentTypes, activeContentType, visible: true })
  }

  if (views.length === 0) {
    console.warn('Bookmarking: no target of the highlighted annotation is a text of its item - the panel keeps its views.',
      { bookmarkedItem: bookmarkedItemUrl, targetSources: sources.map(({ id, item }) => ({ id, item })) })
    return []
  }

  return [...views, { view: 'annotations', visible: true }]
}

// the key of a text in the display of the highlighted map: its view and its content url
function highlightKey({ viewKey, contentUrl }: ViewText): string {
  return `${viewKey}|${contentUrl}`
}

// the key of an annotation body in the count of highlighted elements of the panel - apart from the keys of the texts
function annotationHighlightKey(annotationId: string): string {
  return `annotation|${annotationId}`
}

// The highlighted map of an annotation given by a bookmarked state: the texts the panel shows at first - each one
// in its view - show the highlight when the annotation targets them (the panel views of the bookmarked state open
// all of them, see highlightedAnnotationViews). Only these: a text not in the map (another content type of a view) never shows it.
function createHighlightedMap(annotation: Annotation, shownTexts: ViewText[]): HighlightedMap {
  const targetedUrls = new Set(highlightedTargets(annotation).map(({ contentUrl }) => contentUrl))
  const display: HighlightedMap['display'] = {}
  shownTexts
    .filter(({ contentUrl }) => targetedUrls.has(contentUrl))
    .forEach((text) => { display[highlightKey(text)] = true })
  return { annotation, display }
}

// The highlighted map once the given texts no longer show the highlight - the same map when none of them shows it.
// When no text shows it any more and it targets no annotation body, the highlight is gone: null, as when it is
// removed with the "x" of the badge - so the share link gives the selected annotation again instead of it.
function hideHighlightIn(map: HighlightedMap | null, texts: ViewText[]): HighlightedMap | null {
  if (!map) return map
  const shown = texts.map(highlightKey).filter(key => map.display[key])
  if (shown.length === 0) return map
  const display = { ...map.display }
  shown.forEach(key => { display[key] = false })
  const anyShown = Object.values(display).some(Boolean) || highlightedAnnotationTargets(map.annotation).length > 0
  return anyShown ? { ...map, display } : null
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

  const target: TidoContentStateTarget[] = panelStates.map(({ selectedAnnotation, highlightedAnnotation, item, manifest, collectionId, panelViews }) => {
    const state: TidoContentStatePanelState = {}

    // A highlighted annotation is given whole - its id need not be fetchable - so the link opens its highlight
    // again. It goes before the selected annotation: the state holds one annotation, and opening the highlight
    // selects the annotation it targets in its body anyway (see PanelContext).
    if (highlightedAnnotation) {
      state.annotation = highlightedAnnotation
    } else if (selectedAnnotation?.annotation) {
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
  annotationHighlightKey,
  createContentState,
  createHighlightedMap,
  getHighlightedAnnotationIds,
  getHighlightedContentUrls,
  getHighlightedSelectors,
  hideHighlightIn,
  highlightedAnnotationTargets,
  highlightedAnnotationViews,
  highlightKey,
  isBookmarkingAnnotation
}
