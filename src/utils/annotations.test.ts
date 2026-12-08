import { describe, expect, it } from 'vitest'
import { FilterNodeWithSelection } from '@/types'
import { getSelectedTypesFromFilters } from '@/utils/annotations.ts'

const witnesses = [{ idno: 'A' }, { idno: 'B' }, { idno: 'C' }] as Witness[]

describe('getSelectedTypesFromFilters', () => {
  it('collects the types of the selected nodes', () => {
    const filters: FilterNodeWithSelection[] = [
      { types: ['Person'], selected: true },
      { types: ['Place'], selected: false },
    ]
    expect(getSelectedTypesFromFilters(filters, witnesses)).toEqual({ Person: [] })
  })

  it('collects the selected children of a node', () => {
    const filters: FilterNodeWithSelection[] = [
      { label: 'Entities', selected: false, items: [{ types: ['Person'], selected: true }, { types: ['Place'], selected: false }] as FilterNodeWithSelection[] },
    ]
    expect(getSelectedTypesFromFilters(filters, witnesses)).toEqual({ Person: [] })
  })

  it('keeps only known witnesses of a Variant node, in the order of the witnesses', () => {
    const filters: FilterNodeWithSelection[] = [
      { types: [{ Variant: 'C' }, { Variant: 'A' }, { Variant: 'X' }], selected: true },
    ]
    expect(getSelectedTypesFromFilters(filters, witnesses)).toEqual({ Variant: ['A', 'C'] })
  })

  it('merges Variant witnesses of several nodes', () => {
    const filters: FilterNodeWithSelection[] = [
      { types: [{ Variant: 'A' }], selected: true },
      { types: [{ Variant: 'B' }], selected: true },
      { types: [{ Variant: 'C' }], selected: false },
    ]
    expect(getSelectedTypesFromFilters(filters, witnesses)).toEqual({ Variant: ['A', 'B'] })
  })

  it('has no types without selected nodes', () => {
    expect(getSelectedTypesFromFilters([], witnesses)).toEqual({})
    expect(getSelectedTypesFromFilters([{ types: ['Person'], selected: false }], witnesses)).toEqual({})
  })
})
