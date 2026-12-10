import {
  ANNOTATION_IDS_ATTRIBUTE,
  ANNOTATION_BASE_STYLE,
  ANNOTATION_HOVER_CLASSES,
  NESTED_TARGET_HOVER_CLASSES,
  SELECTED_ANNOTATION_CLASSES,
  SELECTED_ANNOTATION_ATTRIBUTE,
  HIGHLIGHTING_STYLE,
  CROSS_REF_TARGET_STYLE,
  CROSS_REF_ATTRIBUTE,
  CROSS_REF_REL_ATTRIBUTE,
  CROSS_REF_REL_STYLE,
  SYNOPSIS_SELECTED_STYLE,
  SYNOPSIS_HOVER_STYLE,
  SYNC_HIGHLIGHT_STYLE,
  SYNC_TARGET_HOVER_STYLE,
  SYNC_ANNOTATION_ID_ATTRIBUTE,
  ACTIVE_TARGET_STYLE,
  BOOKMARKED_TARGET_STYLE
} from './constants'
import { AnnotationsConfig, FilterNodeWithSelection, FilterType, PanelViewState } from '@/types'
import { getAnnotationType } from '@/utils/annotation-data.ts'
import { visibleTextSources } from '@/utils/panel-views.ts'
import { apiRequest } from '@/utils/api.ts'

function addAnnotationId(target: Element, id: string) {
  const ids = getAnnotationIds(target)
  ids.push(id)
  target.setAttribute(ANNOTATION_IDS_ATTRIBUTE, [...new Set(ids)].join())
}

function removeAnnotationIds(target: Element) {
  target.removeAttribute(ANNOTATION_IDS_ATTRIBUTE)
}

function addAnnotationBaseStyle(target: Element) {
  target.classList.add(...ANNOTATION_BASE_STYLE)
}

function removeAnnotationBaseStyle(target: Element) {
  target.classList.remove(...ANNOTATION_BASE_STYLE)
}


function addHighlightStyle(target: Element) {
  target.classList.add(...HIGHLIGHTING_STYLE)
}

function addSyncHighlightStyle(target: Element) {
  target.classList.add(...SYNC_HIGHLIGHT_STYLE)
}

function addSyncHoverStyle(target: Element) {
  target.classList.add(...SYNC_TARGET_HOVER_STYLE)
}

function addSyncAnnotationId(target: Element, id: string) {
  target.setAttribute(SYNC_ANNOTATION_ID_ATTRIBUTE, id)
}

function removeHighlightStyle(target: Element) {
  target.classList.remove(...HIGHLIGHTING_STYLE)
}

function removeSyncHighlightStyle(target: Element) {
  target.classList.remove(...SYNC_HIGHLIGHT_STYLE)
}

function removeSyncHoverStyle(target: Element) {
  target.classList.remove(...SYNC_TARGET_HOVER_STYLE)
}

function addHoverStyle(target: Element) {
  target.classList.add(...ANNOTATION_HOVER_CLASSES)
}

function addNestedTargetStyle(target: Element) {
  target.classList.add(...NESTED_TARGET_HOVER_CLASSES)
}

function removeNestedTargetStyle(target: Element) {
  target.classList.remove(...NESTED_TARGET_HOVER_CLASSES)
}

function removeHoverStyle(target: Element) {
  target.classList.remove(...ANNOTATION_HOVER_CLASSES)
}

function addSelectedStyle(target: Element) {
  target.classList.add(...SELECTED_ANNOTATION_CLASSES)
  target.setAttribute(SELECTED_ANNOTATION_ATTRIBUTE, 'true')
}

function addActiveTargetStyle(target: Element) {
  target.classList.add(...ACTIVE_TARGET_STYLE)
}

function removeActiveTargetStyle(target: Element) {
  target.classList.remove(...ACTIVE_TARGET_STYLE)
}

function addBookmarkedTargetStyle(target: Element) {
  target.classList.add(...BOOKMARKED_TARGET_STYLE)
}

function removeBookmarkedTargetStyle(target: Element) {
  target.classList.remove(...BOOKMARKED_TARGET_STYLE)
}

// The elements of the selectors in the text or annotation body - scoped to it like in matchAnnotations, so the
// selectors find the same elements. An invalid selector finds none and is handed to onInvalid.
function findBookmarkedTargets(root: Element, selectors: string[], onInvalid: (selector: string) => void): HTMLElement[] {
  return selectors.flatMap((selector) => {
    try {
      return Array.from(root.querySelectorAll(`:scope ${selector}`)) as HTMLElement[]
    } catch {
      onInvalid(selector)
      return []
    }
  })
}

function removeSelectedStyle(target: Element) {
  target.classList.remove(...SELECTED_ANNOTATION_CLASSES)
  target.removeAttribute(SELECTED_ANNOTATION_ATTRIBUTE)
}

function getAnnotationIds(target: Element) {
  const value = target.getAttribute(ANNOTATION_IDS_ATTRIBUTE)
  if (!value) return []
  return value.split(',')
}

function getSyncAnnotationIds(target: Element) {
  const value = target.getAttribute(SYNC_ANNOTATION_ID_ATTRIBUTE) ?? ''
  return value.split(',')
}

function addCrossRefTargetStyle(target: Element) {
  target.classList.add(...CROSS_REF_TARGET_STYLE)
}

function addCrossReferencedElStyle(target: Element) {
  target.classList.add(...CROSS_REF_REL_STYLE)
}

function removeCrossReferencedElStyle(target: Element) {
  target.classList.remove(...CROSS_REF_REL_STYLE)
}

// Synopsis (synced target) highlight. Uses the cross-ref style for now, but kept separate
// so it can diverge later without affecting actual cross-references.
function addSynopsisStyle(target: Element) {
  target.classList.add(...CROSS_REF_REL_STYLE)
}

function removeSynopsisStyle(target: Element) {
  target.classList.remove(...CROSS_REF_REL_STYLE)
}

// The target a synopsis connection was opened from - stronger than the plain synopsis highlight.
function addSynopsisSelectedStyle(target: Element) {
  target.classList.add(...SYNOPSIS_SELECTED_STYLE)
}

function removeSynopsisSelectedStyle(target: Element) {
  target.classList.remove(...SYNOPSIS_SELECTED_STYLE)
}

// Hovered sync target - sits between the plain synopsis highlight and the selected one.
function addSynopsisHoverStyle(target: Element) {
  target.classList.add(...SYNOPSIS_HOVER_STYLE)
}

function removeSynopsisHoverStyle(target: Element) {
  target.classList.remove(...SYNOPSIS_HOVER_STYLE)
}


function partOfSelectedTargets(target: Element, selectedTargets: Element[]) {
  for (const t of selectedTargets) {
    if (t.contains(target)) return true
  }
  return false
}

function isCrossRefNested(crossRefNodes: Element[], node: Element) {
  let isNested = false
  crossRefNodes.forEach((crossRef) => {
    if (crossRef.contains(node)) {
      isNested = true
      return
    }
  })
  return isNested
}

function getRootCrossRefElements(root: Element) {
  // there might be cases when a cross ref includes other cross ref nodes
  // in the list we append only the parent cross ref node in such cases

  const result: Element[] = []
  function check(node: Element) {
    // Only process Element nodes (nodeType === 1)
    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.hasAttribute(CROSS_REF_ATTRIBUTE) && !isCrossRefNested(result, node)) {
        result.push(node)
      }

      if (isCrossRefRel(node)) {
        addCrossRefRelStyle(node)
      }

      // Recursively check all child nodes
      for (const child of node.children) {
        check(child)
      }
    }
  }

  check(root)

  return result
}

function isCrossRefRel(target: Element) {
  return target.getAttribute(CROSS_REF_REL_ATTRIBUTE) === 'true'
}

function addCrossRefRelStyle(target: Element) {
  target.classList.add(...CROSS_REF_REL_STYLE)
}


function flipMatchedAnnotationsMap(map: MatchedAnnotationsMap): MergedAnnotationEntry[] {
  // Flip the map in favor of targets. Each result array item contains a unique target.
  // Each unique target can be used in multiple annotations. Therefore, annotations and filtered are equal sized arrays.

  const elementMap = new Map<Element, MergedAnnotationEntry>()

  for (const entry of Object.values(map)) {
    const { target, annotation, filtered } = entry

    for (const el of target) {
      let merged = elementMap.get(el)

      if (!merged) {
        merged = {
          target: el,
          annotations: [],
          filtered: [],
          parents: []
        }
        elementMap.set(el, merged)
      }

      merged.annotations.push(annotation)
      merged.filtered.push(filtered)
    }
  }

  return Array.from(elementMap.values())
}

function getParents(targets: Element[], target: Element) {
  const parents: Element[] = []
  for(const t of targets) {
    if (t.contains(target) && t !== target) {
      parents.push(t)
    }
  }
  return parents
}

function getTextTargets(flippedMatchedAnnotationsMap: MergedAnnotationEntry[]): HTMLElement[] {
  if (!flippedMatchedAnnotationsMap) return []

  return flippedMatchedAnnotationsMap.reduce((acc, curr) => {
    if (curr.filtered) acc.push(curr.target)
    return acc
  }, [])
}

function getHoveredAnnotationsIds(target: HTMLElement, targets: HTMLElement[]) {
  // a target may belong to multiple annotations -> we need to find all its related annotation ids, to be able to
  //  1. add hover style on the found annotations
  //  2. highlight the respective target of annotation
  const idsArray: string[] = []
  let parentEl = target

  while(true) {
    const foundTargets = targets.filter((t) => t.contains(parentEl))
    if (foundTargets.length === 0) break

    foundTargets.forEach((t) => {
      const annotIds = getAnnotationIds(t)
      if (annotIds) idsArray.push(...annotIds)
    })

    parentEl = parentEl.parentElement
  }
  return [...new Set(idsArray)]
}

function isSelected(target: Element) {
  return target.getAttribute(SELECTED_ANNOTATION_ATTRIBUTE) === 'true'
}

function assignNestedTargetsInFlippedMatched(targets: Element[], flippedMatchedAnnotationsMap: MergedAnnotationEntry[]) {
  const newFlippedMatchedAnnotationsMap = [...flippedMatchedAnnotationsMap]
  newFlippedMatchedAnnotationsMap.forEach(fa => {
    const target = fa.target as HTMLElement
    fa.parents = getParents(targets, target)
  })
  return newFlippedMatchedAnnotationsMap
}

function getTargetsHoveredAnnotations(hoveredAnnotations: string[], targets: Element[], matchedAnnotationsMap: MatchedAnnotationsMap) {
  // get all targets (even nested ones) which belong to hoveredAnnotations
  // it is not enough to just receive the targets of a hoveredAnnotation from the matchedAnnotationsMap
  // it might contain a nested target, which we would miss -> check if that target of hoveredAnnotation contains any of the targets from flippedMatchedMapp

  if (!hoveredAnnotations) return []
  const result: Element[] = []

  const annotationsTargets = hoveredAnnotations
    .filter(key => !!(matchedAnnotationsMap[key]))
    .map(key => matchedAnnotationsMap[key].target).flat()
  const uniqueAnnotationTargets = [...new Set(annotationsTargets)]

  targets?.forEach(t => {
    for(const annotTarget of uniqueAnnotationTargets) {
      if (annotTarget.contains(t)) result.push(t)
    }
  })

  return result
}

function isParentHovered(hoveredTargets: Element[], parentsEl: Element[]) {
  return parentsEl?.some(parent =>
    hoveredTargets.some(ht => ht.contains(parent))
  )
}


// Extract the annotation type filters occurring in a single text's matched annotations. Used when no
// annotation filters were configured: each text contributes its own types (skipping tooltip types and
// the cross reference content type), which PanelContext keys by the text's contentUrl. The flat,
// deduplicated annotationFilters list is then derived from those per-contentUrl entries, so a text's
// types can be dropped again when its view is hidden.
function getDiscoveredAnnotationTypes(
  matchedAnnotationsMap: MatchedAnnotationsMap,
  annotationsConfig: AnnotationsConfig
): FilterNodeWithSelection[] {
  const tooltipTypes = annotationsConfig?.tooltipTypes ?? []
  const types = Object
    .values(matchedAnnotationsMap)
    .map(item => getAnnotationType(item.annotation))
    .filter(type => type !== undefined && !tooltipTypes.includes(type) && type !== annotationsConfig?.crossRefContentType)

  return [...new Set(types)].map(type => ({ types: [type], selected: true }))
}

// Collect the unique annotation types discovered across the currently visible text views. Used (when no
// annotation filters were configured) both to build the visible filter list and to decide whether the
// Filters button has anything to show.
function getVisibleAnnotationTypes(
  annotationTypesBySource: { [contentUrl: string]: FilterNodeWithSelection[] },
  panelViews: PanelViewState[],
  item: Item | null
): FilterType[] {
  const visibleContentUrls = new Set(visibleTextSources({ panelViews, item }).map(source => source.contentUrl))

  const types = Object
    .entries(annotationTypesBySource)
    .filter(([contentUrl]) => visibleContentUrls.has(contentUrl))
    .flatMap(([, nodes]) => nodes)
    .flatMap(node => node.types ?? [])

  return [...new Set(types)]
}


// Inflight map tracks ongoing text fetches by content url. When several witness checks request the same
// text (e.g. several synced targets of one text) before the first fetch completes, they share the same
// promise instead of firing duplicate requests. Entries are cleaned up once the promise settles, so no
// parsed text is kept in memory.
const inflightParsedTexts = new Map<string, Promise<Document>>()

async function getParsedText(url: string): Promise<Document> {
  if (inflightParsedTexts.has(url)) return inflightParsedTexts.get(url)!

  const promise = (async () => {
    const html = await apiRequest<string>(url)
    return new DOMParser().parseFromString(`${html}`, 'text/html')
  })()

  inflightParsedTexts.set(url, promise)
  try {
    return await promise
  } finally {
    inflightParsedTexts.delete(url)
  }
}

export {
  getParsedText,
  addAnnotationId,
  removeAnnotationIds,
  addAnnotationBaseStyle,
  removeAnnotationBaseStyle,
  addHoverStyle,
  addNestedTargetStyle,
  removeNestedTargetStyle,
  removeHoverStyle,
  addSelectedStyle,
  removeSelectedStyle,
  addHighlightStyle,
  addSyncHighlightStyle,
  removeHighlightStyle,
  removeSyncHighlightStyle,
  removeSyncHoverStyle,
  getAnnotationIds,
  getSyncAnnotationIds,
  getRootCrossRefElements,
  flipMatchedAnnotationsMap,
  getTextTargets,
  getHoveredAnnotationsIds,
  isSelected,
  getParents,
  partOfSelectedTargets,
  assignNestedTargetsInFlippedMatched,
  getTargetsHoveredAnnotations,
  isParentHovered,
  addCrossRefTargetStyle,
  addCrossReferencedElStyle,
  removeCrossReferencedElStyle,
  addSynopsisStyle,
  removeSynopsisStyle,
  addSynopsisSelectedStyle,
  removeSynopsisSelectedStyle,
  addSynopsisHoverStyle,
  removeSynopsisHoverStyle,
  addSyncHoverStyle,
  addSyncAnnotationId,
  addActiveTargetStyle,
  removeActiveTargetStyle,
  addBookmarkedTargetStyle,
  removeBookmarkedTargetStyle,
  findBookmarkedTargets,
  getDiscoveredAnnotationTypes,
  getVisibleAnnotationTypes
}
