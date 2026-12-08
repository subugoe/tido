// Pure state transitions and derivations of the panel (PanelContext). The provider keeps the React state
// and calls these, so the rules can be tested without rendering a panel.

import { AnnotationFiltersConfig, FilterNodeWithSelection } from '@/types'
import { getSelectedTypes } from '@/utils/annotations.ts'
import { updateNodeSelection } from '@/utils/filter-tree.ts'

type MatchedMaps = { [contentUrl: string]: MatchedAnnotationsMap }

// Sets the matched annotations of one text. A null map removes the text's entry. Returns `prev` itself when
// nothing changes, so React can skip the update.
function updateMatchedMaps(prev: MatchedMaps, contentUrl: string, map: MatchedAnnotationsMap | null): MatchedMaps {
  if (map === null) {
    if (!(contentUrl in prev)) return prev

    const next = { ...prev }
    delete next[contentUrl]
    return next
  }

  return { ...prev, [contentUrl]: map }
}

// The initial state of configured annotation filters: with the "single" rule only the root at selectedIndex
// is selected (its children all are), otherwise every node is. Works on a copy - the configured nodes are
// shared by all panels and must keep their original state.
function initConfiguredFilters(config: AnnotationFiltersConfig): {
  filters: FilterNodeWithSelection[]
  selectedTypes: AnnotationTypesDict
} {
  const filters: FilterNodeWithSelection[] = JSON.parse(JSON.stringify(config.items))

  filters.forEach((node, i) => {
    if (config.rootSelectionRule === 'single') {
      node.selected = i === config.selectedIndex
      node.items?.forEach(item => updateNodeSelection(item, true))
    } else {
      updateNodeSelection(node, true)
    }
  })

  return { filters, selectedTypes: getSelectedTypes({ ...config, items: filters }) }
}

// The annotation types the renderers filter with. With configured filters that is the selection made in
// them. Without, it is every discovered type the user left selected - a Variant stands for all witnesses.
// Null means no filtering at all: nothing has been discovered yet.
function getActiveAnnotationTypes(
  hasConfiguredFilters: boolean,
  selectedTypes: AnnotationTypesDict | null,
  dynamicTypes: DynamicAnnotationType[],
  witnesses: Witness[]
): AnnotationTypesDict | null {
  if (hasConfiguredFilters) return selectedTypes
  if (dynamicTypes.length === 0) return null

  const types: AnnotationTypesDict = {}
  dynamicTypes
    .filter(entry => entry.selected)
    .forEach(entry => {
      types[entry.type] = entry.type === 'Variant' ? witnesses.map(witness => witness.idno) : []
    })

  return types
}

// Whether two target lists hold the same elements in the same order. A missing list is never the same.
function sameTargets<T>(a: T[] | undefined, b: T[]): boolean {
  return !!a && a.length === b.length && a.every((target, i) => target === b[i])
}

export {
  updateMatchedMaps,
  initConfiguredFilters,
  getActiveAnnotationTypes,
  sameTargets,
}
