import { FilterNodeWithSelection, FilterType } from '@/types'

const updateNodesSelection = (path: number[], items: FilterNodeWithSelection[], selected?: boolean): FilterNodeWithSelection[] => {
  const clonedItems = JSON.parse(JSON.stringify(items))
  let current: FilterNodeWithSelection[] = clonedItems

  for (let i = 0; i < path.length - 1; i++) {
    current = current[path[i]].items!
  }

  const lastIndex = path[path.length - 1]
  const newSelected = selected === undefined ? !current[lastIndex].selected : !current[lastIndex].selected

  updateNodeSelection(current[lastIndex], newSelected)

  return clonedItems
}

function updateNodeSelection(node: FilterNodeWithSelection, selected: boolean) {
  node.selected = selected
  if (node.items) {
    node.items.forEach(item => updateNodeSelection(item, selected))
  }
}

function getTypeValue(type: FilterType) {
  if (typeof type === 'object') {
    return Object.keys(type)[0] ?? null
  }
  return type
}

// Carries the selection of the filter nodes over to the discovered annotation types. Only the types the
// nodes list change; types discovered on other items keep the state the user gave them.
function applySelectionToDynamicTypes(filters: FilterNodeWithSelection[], dynamicTypes: DynamicAnnotationType[]): DynamicAnnotationType[] {
  const selection = new Map<string, boolean>()
  filters.forEach(node => (node.types ?? []).forEach(type => selection.set(type as string, !!node.selected)))

  return dynamicTypes.map(entry => (
    selection.has(entry.type) ? { ...entry, selected: selection.get(entry.type)! } : entry
  ))
}

export {
  updateNodesSelection,
  updateNodeSelection,
  getTypeValue,
  applySelectionToDynamicTypes
}
