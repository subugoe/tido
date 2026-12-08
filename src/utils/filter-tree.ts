import { FilterNodeWithSelection, FilterType } from '@/types'

// Toggles the node at the path (indices from the top level down) together with all its descendants.
// Returns a copy - the given items stay untouched.
const updateNodesSelection = (path: number[], items: FilterNodeWithSelection[]): FilterNodeWithSelection[] => {
  const clonedItems = structuredClone(items)
  let current: FilterNodeWithSelection[] = clonedItems

  for (let i = 0; i < path.length - 1; i++) {
    current = current[path[i]].items!
  }

  const node = current[path[path.length - 1]]
  updateNodeSelection(node, !node.selected)

  return clonedItems
}

// With rootSelectionRule 'single' exactly one root node is active: the one at the index. Returns new nodes.
function selectFilterRoot(roots: FilterNodeWithSelection[], index: number): FilterNodeWithSelection[] {
  return roots.map((root, i) => ({ ...root, selected: i === index }))
}

// Toggles a node below the root at rootIndex - the path starts at the children of that root. Returns new nodes.
function toggleRootChild(roots: FilterNodeWithSelection[], rootIndex: number, path: number[]): FilterNodeWithSelection[] {
  return roots.map((root, i) => (
    i === rootIndex ? { ...root, items: updateNodesSelection(path, root.items ?? []) } : root
  ))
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
  selectFilterRoot,
  toggleRootChild,
  updateNodeSelection,
  getTypeValue,
  applySelectionToDynamicTypes
}
