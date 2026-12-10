import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createHighlightedMap,
  extractPanelConfig,
  getHighlightedAnnotationIds,
  getHighlightedContentUrls,
  getHighlightedSelectors,
  hideHighlightIn,
  highlightedAnnotationTargets,
  highlightedAnnotationViews,
  highlightKey,
  isBookmarkingAnnotation
} from './bookmarking.ts'
import { TidoContentStateTarget } from '@/types'

// the item of the bookmarks, loaded by extractPanelConfig for the views of a highlighted annotation
const initItem = vi.fn()
vi.mock('@/store/DataStore.tsx', () => ({ useDataStore: { getState: () => ({ initItem }) } }))

// the annotation of a bookmark given as a string, fetched by extractPanelConfig
const apiRequest = vi.fn((): Promise<unknown> => Promise.reject(new Error('not found')))
vi.mock('@/utils/api.ts', () => ({ apiRequest: (...args: unknown[]) => apiRequest(...(args as [])) }))

const COLLECTION = 'https://example.org/collection.json'
const MANIFEST = 'https://example.org/manifest.json'
const ITEM = 'https://example.org/item-1.json'

function target(annotation?: TidoContentStateTarget['state']['annotation']): TidoContentStateTarget {
  return {
    id: ITEM,
    type: 'Item',
    state: { ...(annotation && { annotation }) },
    partOf: { id: MANIFEST, type: 'Manifest', partOf: { id: COLLECTION, type: 'Collection' } }
  }
}

describe('extractPanelConfig', () => {
  const itemData = {
    id: ITEM,
    contents: ['transcription', 'Lesetext'].map(type => ({ id: `https://example.org/${type}.html`, contentType: `text/html;type=${type}` }))
  }
  // state.views: what was changed on the panel views, by view key
  const bookmarkedViews = [{ view: 'image' as const, visible: false }, { view: 'text' as const, activeContentType: 'transcription' }]

  it('highlights the annotation fetched from the string when it is a bookmarking annotation', async () => {
    const BOOKMARK = 'https://example.org/bookmarks/bookmark-1.json'
    const bookmarkingAnnotation = {
      id: BOOKMARK,
      type: 'Annotation',
      target: [{ source: { id: 'https://example.org/other.html' }, purpose: 'bookmarking', selector: { type: 'CssSelector', value: '#w1' } }]
    }
    apiRequest.mockResolvedValueOnce(bookmarkingAnnotation)
    initItem.mockResolvedValueOnce({ id: ITEM, contents: [] })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const config = await extractPanelConfig(target(BOOKMARK))
    warn.mockRestore()

    expect(apiRequest).toHaveBeenCalledWith(BOOKMARK)
    expect(config.highlightedAnnotation).toEqual(bookmarkingAnnotation)
    expect(config.selectedAnnotationId).toBeNull()
  })

  it('selects the annotation of the string when the fetched one is no bookmarking annotation, or cannot be fetched', async () => {
    const ID = 'https://example.org/annotation-1'
    apiRequest.mockResolvedValueOnce({ id: ID, body: { value: 'a note' }, target: [{ source: 'https://example.org/text.html', purpose: 'bookmarking' }] })
    expect(await extractPanelConfig(target(ID))).toMatchObject({ selectedAnnotationId: ID, highlightedAnnotation: null })

    apiRequest.mockRejectedValueOnce(new Error('404'))
    expect(await extractPanelConfig(target(ID))).toMatchObject({ selectedAnnotationId: ID, highlightedAnnotation: null })
  })

  it('selects the annotation given by its id, with state.views as they are', async () => {
    const bookmarked = target('https://example.org/annotation-1')
    bookmarked.state.views = bookmarkedViews
    const config = await extractPanelConfig(bookmarked)

    expect(config.selectedAnnotationId).toBe('https://example.org/annotation-1')
    expect(config.highlightedAnnotation).toBeNull()
    expect(config.views).toEqual(bookmarkedViews)
    expect(config.annotationViews).toEqual([])
  })

  it('gives no views when the bookmark has none', async () => {
    expect(await extractPanelConfig(target('https://example.org/annotation-1'))).toMatchObject({ views: [], annotationViews: [] })
  })

  it('highlights the annotation given whole, with the views of the texts of the item it targets', async () => {
    initItem.mockResolvedValueOnce(itemData)
    const annotation = {
      id: 'https://example.org/annotation-2',
      target: [{ source: { id: 'https://example.org/Lesetext.html' }, selector: { type: 'CssSelector', value: '#w1' } }]
    } as unknown as Annotation
    const bookmarked = target(annotation)
    bookmarked.state.views = bookmarkedViews
    const config = await extractPanelConfig(bookmarked)

    expect(initItem).toHaveBeenCalledWith(ITEM)
    expect(config.highlightedAnnotation).toEqual(annotation)
    expect(config.selectedAnnotationId).toBeNull()
    expect(config.views).toEqual(bookmarkedViews)
    expect(config.annotationViews).toEqual([
      { view: 'text', contentTypes: ['transcription', 'Lesetext'], activeContentType: 'Lesetext', visible: true },
      { view: 'annotations', visible: true },
    ])
  })

  it('gives no views of the annotation when it targets no text of the item, or the item cannot be loaded', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const annotation = { id: 'https://example.org/annotation-3', target: [{ source: 'https://example.org/other.html' }] } as unknown as Annotation
    const bookmarked = target(annotation)
    bookmarked.state.views = bookmarkedViews

    initItem.mockResolvedValueOnce(itemData)
    expect(await extractPanelConfig(bookmarked)).toMatchObject({ views: bookmarkedViews, annotationViews: [] })
    initItem.mockRejectedValueOnce(new Error('not found'))
    expect(await extractPanelConfig(bookmarked)).toMatchObject({ views: bookmarkedViews, annotationViews: [] })
    expect(warn).toHaveBeenCalledTimes(3)
    warn.mockRestore()
  })

  it('has neither without an annotation', async () => {
    const config = await extractPanelConfig(target())

    expect(config.selectedAnnotationId).toBeNull()
    expect(config.highlightedAnnotation).toBeNull()
    expect(config.item).toBe(ITEM)
    expect(config.manifest).toBe(MANIFEST)
    expect(config.collection).toBe(COLLECTION)
  })
})

const TEXT_1 = 'https://example.org/text-1.html'
const TEXT_2 = 'https://example.org/text-2.html'

const highlighted = {
  id: 'https://example.org/annotation-3',
  target: [
    { source: TEXT_1, selector: { type: 'CssSelector', value: '#w1' } },
    { source: { id: TEXT_1 }, selector: { type: 'CssSelector', value: '#w2' } },
    { source: TEXT_2, selector: { type: 'CssSelector', value: '#w3' } }
  ]
} as unknown as Annotation

describe('createHighlightedMap', () => {
  it('displays the highlight in the texts shown that the annotation targets, each in its view', () => {
    const map = createHighlightedMap(highlighted, [
      { viewKey: 0, contentUrl: TEXT_1 },
      { viewKey: 1, contentUrl: TEXT_2 },
      { viewKey: 2, contentUrl: 'https://example.org/other.html' }
    ])

    expect(map.annotation).toBe(highlighted)
    expect(map.display).toEqual({
      [highlightKey({ viewKey: 0, contentUrl: TEXT_1 })]: true,
      [highlightKey({ viewKey: 1, contentUrl: TEXT_2 })]: true
    })
  })
})

describe('hideHighlightIn', () => {
  const shown = [{ viewKey: 0, contentUrl: TEXT_1 }, { viewKey: 1, contentUrl: TEXT_2 }]

  it('hides the highlight in the given texts and keeps it in the others', () => {
    const map = hideHighlightIn(createHighlightedMap(highlighted, shown), [shown[0]])

    expect(map?.display).toEqual({ [highlightKey(shown[0])]: false, [highlightKey(shown[1])]: true })
  })

  it('keeps the same map when none of the texts shows the highlight', () => {
    const map = createHighlightedMap(highlighted, shown)

    expect(hideHighlightIn(map, [{ viewKey: 5, contentUrl: TEXT_1 }])).toBe(map)
    expect(hideHighlightIn(null, shown)).toBeNull()
  })

  it('is gone once no text shows it and it targets no annotation body', () => {
    expect(hideHighlightIn(createHighlightedMap(highlighted, shown), shown)).toBeNull()
  })

  it('stays while it targets the body of an annotation', () => {
    const withBody = {
      ...highlighted,
      target: [
        ...(highlighted.target as unknown[]),
        {
          source: 'https://example.org/annotation-1',
          format: 'application/ld+json',
          selector: { type: 'JsonPathSelector', value: '$.body.value', refinedBy: { type: 'CssSelector', value: '#in-body' } }
        }
      ]
    } as unknown as Annotation

    expect(hideHighlightIn(createHighlightedMap(withBody, shown), shown)).not.toBeNull()
  })
})

describe('getHighlightedSelectors', () => {
  const shownTexts = [{ viewKey: 0, contentUrl: TEXT_1 }, { viewKey: 1, contentUrl: TEXT_1 }, { viewKey: 2, contentUrl: TEXT_2 }]

  it('gives the selectors of the targets in the text', () => {
    const map = createHighlightedMap(highlighted, shownTexts)

    expect(getHighlightedSelectors(map, 0, TEXT_1)).toEqual(['#w1', '#w2'])
    expect(getHighlightedSelectors(map, 2, TEXT_2)).toEqual(['#w3'])
  })

  it('gives none for a view and content url that are not in the map together', () => {
    const map = createHighlightedMap(highlighted, shownTexts)

    // TEXT_2 is targeted, but view 0 did not show it at first
    expect(getHighlightedSelectors(map, 0, TEXT_2)).toEqual([])
    expect(getHighlightedSelectors(map, 5, TEXT_1)).toEqual([])
  })

  it('gives none for a text the highlight was removed from - in that view only', () => {
    const map = createHighlightedMap(highlighted, shownTexts)
    map.display[highlightKey({ viewKey: 0, contentUrl: TEXT_1 })] = false

    expect(getHighlightedSelectors(map, 0, TEXT_1)).toEqual([])
    expect(getHighlightedSelectors(map, 1, TEXT_1)).toEqual(['#w1', '#w2'])
  })

  it('gives none without a map or a text', () => {
    const map = createHighlightedMap(highlighted, shownTexts)

    expect(getHighlightedSelectors(null, 0, TEXT_1)).toEqual([])
    expect(getHighlightedSelectors(map, 0, null)).toEqual([])
  })
})

describe('the targets of a highlighted annotation', () => {
  it('reads a single target and a source given as object', () => {
    const annotation = {
      id: 'https://example.org/annotation-4',
      target: { source: { id: TEXT_1 }, selector: { type: 'CssSelector', value: '#w1' } }
    } as unknown as Annotation
    const map = createHighlightedMap(annotation, [{ viewKey: 0, contentUrl: TEXT_1 }])

    expect(getHighlightedSelectors(map, 0, TEXT_1)).toEqual(['#w1'])
  })

  it('leaves out targets without a source or a css selector', () => {
    const annotation = {
      id: 'https://example.org/annotation-5',
      target: [
        TEXT_1,
        { source: TEXT_1, selector: { type: 'XPathSelector', value: '/p[1]' } },
        { selector: { type: 'CssSelector', value: '#w9' } },
        { source: TEXT_1, selector: { type: 'CssSelector', value: '#w2' } }
      ]
    } as unknown as Annotation
    const map = createHighlightedMap(annotation, [{ viewKey: 0, contentUrl: TEXT_1 }])

    expect(getHighlightedSelectors(map, 0, TEXT_1)).toEqual(['#w2'])
  })
})

describe('targets in the body of another annotation', () => {
  const ANNOTATION_1 = 'https://example.org/annotation-1'
  const annotation = {
    id: 'https://example.org/annotation-6',
    target: [
      { source: TEXT_1, selector: { type: 'CssSelector', value: '#w1' } },
      {
        source: ANNOTATION_1,
        format: 'application/ld+json',
        selector: { type: 'JsonPathSelector', value: '$.body.value', refinedBy: { type: 'CssSelector', value: '#in-body' } }
      }
    ]
  } as unknown as Annotation

  it('gives the ids of the targeted annotations - not as texts', () => {
    expect(getHighlightedAnnotationIds(annotation)).toEqual([ANNOTATION_1])
    expect(getHighlightedContentUrls(annotation)).toEqual([TEXT_1])
  })

  it('gives the targeted annotations with the selectors in their bodies', () => {
    expect(highlightedAnnotationTargets(annotation)).toEqual([{ annotationId: ANNOTATION_1, selector: '#in-body' }])
  })
})

describe('isBookmarkingAnnotation', () => {
  const target = { source: 'https://example.org/text.html' }
  const of = (annotation: object) => isBookmarkingAnnotation(annotation as unknown as Annotation)

  it('is an annotation without body with a target of the purpose bookmarking', () => {
    expect(of({ target: { ...target, purpose: 'bookmarking' } })).toBe(true)
    expect(of({ body: [], target: [target, { ...target, purpose: ['highlighting', 'bookmarking'] }] })).toBe(true)
  })

  it('is no annotation with a body, or without a target of the purpose bookmarking', () => {
    expect(of({ body: { value: 'a note' }, target: { ...target, purpose: 'bookmarking' } })).toBe(false)
    expect(of({ target: { ...target, purpose: 'highlighting' } })).toBe(false)
    expect(of({ target: 'https://example.org/text.html' })).toBe(false)
  })
})

describe('highlightedAnnotationViews', () => {
  const ITEM_2 = 'https://example.org/item-2.json'
  const contentTypes = ['transcription', 'Lesetext', 'diplomatic']
  const itemOf = (id: string, name: string) => ({
    id, contents: contentTypes.map(type => ({ id: `https://example.org/${name}/${type}.html`, contentType: `text/html;type=${type}` }))
  })
  const items: Record<string, object> = { [ITEM]: itemOf(ITEM, 'item-1'), [ITEM_2]: itemOf(ITEM_2, 'item-2') }
  const text = (name: string, type: string) => `https://example.org/${name}/${type}.html`
  const annotationOf = (...target: unknown[]) => ({ id: 'https://example.org/annotation-7', target }) as unknown as Annotation

  beforeEach(() => {
    initItem.mockReset()
    initItem.mockImplementation(async (url: string) => {
      if (!items[url]) throw new Error('not found')
      return items[url]
    })
  })

  it('retrieves the contents of a target from the item of its source, showing the content type of its content', async () => {
    const annotation = annotationOf(
      { source: { id: text('item-2', 'Lesetext'), item: ITEM_2 }, selector: { type: 'CssSelector', value: '#w1' } },
      { source: { id: text('item-2', 'diplomatic'), item: ITEM_2 }, selector: { type: 'CssSelector', value: '#w2' } },
      { source: { id: text('item-2', 'Lesetext'), item: ITEM_2 }, selector: { type: 'CssSelector', value: '#w3' } },
    )
    expect(await highlightedAnnotationViews(annotation, ITEM)).toEqual([
      { view: 'text', contentTypes, activeContentType: 'Lesetext', visible: true },
      { view: 'text', contentTypes, activeContentType: 'diplomatic', visible: true },
      { view: 'annotations', visible: true },
    ])
    expect(initItem).toHaveBeenCalledWith(ITEM_2)
    expect(initItem).not.toHaveBeenCalledWith(ITEM)
  })

  it('retrieves them from the item of the bookmark when the source gives none - with or without a selector', async () => {
    const annotation = annotationOf(
      { source: text('item-1', 'Lesetext'), selector: { type: 'XPathSelector', value: '/p[3]' } },
      text('item-1', 'transcription'),
    )
    expect((await highlightedAnnotationViews(annotation, ITEM)).map(view => view.activeContentType))
      .toEqual(['Lesetext', 'transcription', undefined])
  })

  it('leaves out targets whose item does not have them or cannot be loaded - none when no target is left', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const annotation = annotationOf(
      { source: { id: text('item-1', 'Lesetext'), item: ITEM_2 } },
      { source: { id: text('item-3', 'Lesetext'), item: 'https://example.org/item-3.json' } },
      { source: { id: text('item-2', 'diplomatic'), item: ITEM_2 } },
    )
    expect(await highlightedAnnotationViews(annotation, ITEM)).toHaveLength(2)
    expect(await highlightedAnnotationViews(annotationOf({ source: 'https://example.org/other.html' }), ITEM)).toEqual([])
    expect(await highlightedAnnotationViews(annotationOf({ source: 'https://example.org/other.html' }))).toEqual([])
    warn.mockRestore()
  })
})
