import { describe, expect, it } from 'vitest'
import { applySelectionToDynamicTypes, updateNodesSelection } from '@/utils/filter-tree.ts'

describe('applySelectionToDynamicTypes', () => {
  const dynamicTypes = [
    { type: 'Person', selected: true },
    { type: 'Place', selected: true },
    { type: 'Variant', selected: false },
  ]

  it('takes the selection of the nodes for the types they list', () => {
    const filters = [
      { types: ['Person'], selected: false },
      { types: ['Variant'], selected: true },
    ]
    expect(applySelectionToDynamicTypes(filters, dynamicTypes)).toEqual([
      { type: 'Person', selected: false },
      { type: 'Place', selected: true },
      { type: 'Variant', selected: true },
    ])
  })

  it('keeps the state of types discovered on other items', () => {
    const otherItem = { type: 'Date', selected: false }
    const result = applySelectionToDynamicTypes([{ types: ['Person'], selected: true }], [...dynamicTypes, otherItem])

    expect(result.at(-1)).toBe(otherItem)
  })

  it('treats a node without selection as deselected', () => {
    expect(applySelectionToDynamicTypes([{ types: ['Place'] }], dynamicTypes)[1]).toEqual({ type: 'Place', selected: false })
  })

  it('selects a type again after it was deselected', () => {
    const filters = [{ types: ['Person'], selected: true }]
    const deselected = applySelectionToDynamicTypes(updateNodesSelection([0], filters), dynamicTypes)
    const reselected = applySelectionToDynamicTypes(filters, deselected)

    expect(deselected[0].selected).toBe(false)
    expect(reselected[0].selected).toBe(true)
  })

  it('changes nothing without filter nodes, and leaves its input alone', () => {
    const input = dynamicTypes.map(entry => ({ ...entry }))
    expect(applySelectionToDynamicTypes([], input)).toEqual(dynamicTypes)
    applySelectionToDynamicTypes([{ types: ['Person'], selected: false }], input)
    expect(input).toEqual(dynamicTypes)
  })
})

describe('updateNodesSelection', () => {
  const filters = () => [
    { types: ['Comment'], selected: true, items: [{ types: ['Person'], selected: true }, { types: ['Place'], selected: true }] },
  ]

  it('toggles a node with all its children, on a copy', () => {
    const input = filters()
    const result = updateNodesSelection([0], input)

    expect(result[0].selected).toBe(false)
    expect(result[0].items?.map(node => (node as { selected?: boolean }).selected)).toEqual([false, false])
    expect(input).toEqual(filters())
  })

  it('toggles a nested node by its path', () => {
    const result = updateNodesSelection([0, 1], filters())
    expect(result[0].items?.map(node => (node as { selected?: boolean }).selected)).toEqual([true, false])
  })
})
