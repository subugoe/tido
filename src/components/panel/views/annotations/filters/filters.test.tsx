import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import FilterTree from '@/components/panel/views/annotations/filters/FilterTree.tsx'
import SingleRootFilter from '@/components/panel/views/annotations/filters/SingleRootFilter.tsx'
import { renderInPanel } from '@/test/render.tsx'
import { FilterNodeWithSelection } from '@/types'

describe('FilterTree', () => {
  const nodes = (): FilterNodeWithSelection[] => [
    { label: 'Entities', selected: true, items: [
      { types: ['Person'], selected: true },
      { types: ['Place'], selected: false },
    ] },
    { types: ['Comment'], selected: false },
  ]

  it('names a node by its label, else by the label of its type, else by the type itself', () => {
    renderInPanel(<FilterTree nodes={[
      { label: 'Own label', types: ['Person'] },
      { types: ['Person'] },
      { types: ['Place'] },
    ]} onToggle={vi.fn()} />, {
      config: { annotations: { types: { Person: { label: 'People' } } } as never },
    })

    expect(screen.getByRole('checkbox', { name: 'Own label' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'People' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Place' })).toBeInTheDocument()
  })

  it('lists the types of a node with several of them', () => {
    renderInPanel(<FilterTree nodes={[{ label: 'Names', types: ['Person', 'Place'] }]} onToggle={vi.fn()} />)
    expect(screen.getByText(/\(Person, Place\)/)).toBeInTheDocument()
  })

  it('shows the selection of each node', () => {
    renderInPanel(<FilterTree nodes={nodes()} onToggle={vi.fn()} />)

    expect(screen.getByRole('checkbox', { name: 'Entities' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Comment' })).not.toBeChecked()
  })

  it('shows children only once their parent is expanded', async () => {
    const user = userEvent.setup()
    renderInPanel(<FilterTree nodes={nodes()} onToggle={vi.fn()} />)

    expect(screen.queryByRole('checkbox', { name: 'Person' })).not.toBeInTheDocument()

    const expand = screen.getByRole('button', { name: 'expand' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    await user.click(expand)

    expect(screen.getByRole('button', { name: 'collapse' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('checkbox', { name: 'Person' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Place' })).not.toBeChecked()
  })

  it('reports the path of a toggled node', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    renderInPanel(<FilterTree nodes={nodes()} onToggle={onToggle} />)

    await user.click(screen.getByRole('checkbox', { name: 'Comment' }))
    expect(onToggle).toHaveBeenLastCalledWith([1])

    await user.click(screen.getByRole('button', { name: 'expand' }))
    await user.click(screen.getByRole('checkbox', { name: 'Place' }))
    expect(onToggle).toHaveBeenLastCalledWith([0, 1])
  })

  it('says so when there is nothing to filter', () => {
    renderInPanel(<FilterTree nodes={[]} onToggle={vi.fn()} />)
    expect(screen.getByText('no_annotation_filters')).toBeInTheDocument()
  })
})

describe('SingleRootFilter', () => {
  const roots = (): FilterNodeWithSelection[] => [
    { label: 'Editorial', selected: true, items: [{ types: ['Comment'], selected: true }] },
    { label: 'Entities', selected: false, items: [{ types: ['Person'], selected: true }] },
  ]

  it('shows the selected root as the active tab', () => {
    renderInPanel(<SingleRootFilter />, { panel: { annotationFilters: roots() } })

    expect(screen.getByRole('tab', { name: 'Editorial' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('checkbox', { name: 'Comment' })).toBeInTheDocument()
  })

  it('selects another root on a copy and filters by its types', async () => {
    const user = userEvent.setup()
    const input = roots()
    const { panel } = renderInPanel(<SingleRootFilter />, { panel: { annotationFilters: input } })

    await user.click(screen.getByRole('tab', { name: 'Entities' }))

    const next = vi.mocked(panel.setAnnotationFilters).mock.lastCall![0] as FilterNodeWithSelection[]
    expect(next).not.toBe(input)
    expect(next.map(root => root.selected)).toEqual([false, true])
    expect(input).toEqual(roots())
    await waitFor(() => expect(panel.setSelectedAnnotationTypes).toHaveBeenCalledWith({ Person: [] }))
  })

  it('toggles a node of the active root only', async () => {
    const user = userEvent.setup()
    const { panel } = renderInPanel(<SingleRootFilter />, { panel: { annotationFilters: roots() } })

    await user.click(screen.getByRole('checkbox', { name: 'Comment' }))

    const next = vi.mocked(panel.setAnnotationFilters).mock.lastCall![0] as FilterNodeWithSelection[]
    expect(next[0].items[0].selected).toBe(false)
    expect(next[1]).toEqual(roots()[1])
    await waitFor(() => expect(panel.setSelectedAnnotationTypes).toHaveBeenCalledWith({}))
  })

  it('falls back to the first root when none is selected', () => {
    const unselected = roots().map(root => ({ ...root, selected: false }))
    renderInPanel(<SingleRootFilter />, { panel: { annotationFilters: unselected } })

    expect(screen.getByRole('tab', { name: 'Editorial' })).toHaveAttribute('aria-selected', 'true')
  })
})
