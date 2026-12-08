import { FC } from 'react'
import FilterTree from '@/components/panel/views/annotations/filters/FilterTree.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getSelectedTypesFromNode } from '@/utils/annotations.ts'
import { selectFilterRoot, toggleRootChild } from '@/utils/filter-tree.ts'
import { FilterNodeWithSelection } from '@/types'

// The delay before the renderers get the new selection - the checkbox or tab is updated first
const APPLY_DELAY = 100

// Configured filters with rootSelectionRule 'single': one tab per root node, only the active root filters.
// The active root is the selected one - it is read from the filters, never kept apart from them.
const SingleRootFilter: FC = () => {
  const { setSelectedAnnotationTypes, annotationFilters, setAnnotationFilters } = usePanel()
  const activeRootIndex = Math.max(0, annotationFilters.findIndex(node => node.selected))

  function apply(filters: FilterNodeWithSelection[], rootIndex: number) {
    setAnnotationFilters(filters)
    setTimeout(() => setSelectedAnnotationTypes(getSelectedTypesFromNode(filters[rootIndex])), APPLY_DELAY)
  }

  function handleToggle(path: number[]) {
    apply(toggleRootChild(annotationFilters, activeRootIndex, path), activeRootIndex)
  }

  function handleTabChange(value: string) {
    const index = Number(value)
    apply(selectFilterRoot(annotationFilters, index), index)
  }

  return (
    <Tabs value={String(activeRootIndex)} onValueChange={handleTabChange}>
      <div className="overflow-x-auto">
        <TabsList>
          {annotationFilters.map((node, index) => (
            <TabsTrigger key={index} value={String(index)}>
              {node.label || `Filter ${index + 1}`}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {annotationFilters.map((node, index) => (
        <TabsContent key={index} value={String(index)}>
          <div className="border border-border rounded-xl p-2">
            <FilterTree nodes={node.items} onToggle={handleToggle} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}

export default SingleRootFilter
