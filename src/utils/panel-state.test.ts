import { describe, expect, it } from 'vitest'
import { AnnotationFiltersConfig, FilterNodeWithSelection } from '@/types'
import { getActiveAnnotationTypes, initConfiguredFilters, sameTargets, updateMatchedMaps } from '@/utils/panel-state.ts'

const map = (id: string) => ({ [id]: { target: [], annotation: { id } as Annotation, nestedAnnotations: [] } }) as MatchedAnnotationsMap

describe('updateMatchedMaps', () => {
  it('adds the map of a new text', () => {
    expect(updateMatchedMaps({}, 'text-a', map('1'))).toEqual({ 'text-a': map('1') })
  })

  it('replaces the map of a text and keeps the others', () => {
    const prev = { 'text-a': map('1'), 'text-b': map('2') }
    expect(updateMatchedMaps(prev, 'text-a', map('3'))).toEqual({ 'text-a': map('3'), 'text-b': map('2') })
  })

  it('removes the map of a text given null', () => {
    const prev = { 'text-a': map('1'), 'text-b': map('2') }
    expect(updateMatchedMaps(prev, 'text-a', null)).toEqual({ 'text-b': map('2') })
  })

  it('returns the previous object when null is given for a text without a map', () => {
    const prev = { 'text-a': map('1') }
    expect(updateMatchedMaps(prev, 'text-b', null)).toBe(prev)
  })

  it('does not change the previous object', () => {
    const prev = { 'text-a': map('1') }
    updateMatchedMaps(prev, 'text-a', null)
    updateMatchedMaps(prev, 'text-b', map('2'))
    expect(prev).toEqual({ 'text-a': map('1') })
  })
})

describe('initConfiguredFilters', () => {
  const items = () => [
    { label: 'Editorial', types: ['Comment'], items: [{ types: ['Person'] }, { types: ['Place'] }] },
    { label: 'Variants', types: [{ Variant: 'A' }, { Variant: 'B' }] },
  ]

  it('selects every node with the multiple rule', () => {
    const { filters, selectedTypes } = initConfiguredFilters({ rootSelectionRule: 'multiple', items: items() } as AnnotationFiltersConfig)

    expect(filters.map(node => node.selected)).toEqual([true, true])
    expect((filters[0].items as FilterNodeWithSelection[]).map(node => node.selected)).toEqual([true, true])
    expect(selectedTypes).toMatchObject({ Comment: [], Person: [], Place: [], Variant: ['A', 'B'] })
  })

  it('selects only the root at selectedIndex with the single rule, with all its children', () => {
    const { filters, selectedTypes } = initConfiguredFilters({ rootSelectionRule: 'single', selectedIndex: 1, items: items() } as AnnotationFiltersConfig)

    expect(filters.map(node => node.selected)).toEqual([false, true])
    expect((filters[0].items as FilterNodeWithSelection[]).map(node => node.selected)).toEqual([true, true])
    expect(selectedTypes).toEqual({ Variant: ['A', 'B'] })
  })

  it('leaves the configured nodes untouched, so panels do not share selection state', () => {
    const config = { rootSelectionRule: 'single', selectedIndex: 0, items: items() } as AnnotationFiltersConfig
    const { filters } = initConfiguredFilters(config)

    expect(filters[0]).not.toBe(config.items[0])
    expect(config.items).toEqual(items())
  })
})

describe('getActiveAnnotationTypes', () => {
  const witnesses = [{ idno: 'A' }, { idno: 'B' }] as Witness[]

  it('uses the selection of the configured filters', () => {
    const selected: AnnotationTypesDict = { Comment: [] }
    expect(getActiveAnnotationTypes(true, selected, [{ type: 'Person', selected: true }], witnesses)).toBe(selected)
  })

  it('does not filter before any type was discovered', () => {
    expect(getActiveAnnotationTypes(false, null, [], witnesses)).toBeNull()
  })

  it('keeps the selected discovered types, a Variant standing for all witnesses', () => {
    const dynamicTypes = [
      { type: 'Person', selected: true },
      { type: 'Place', selected: false },
      { type: 'Variant', selected: true },
    ]
    expect(getActiveAnnotationTypes(false, null, dynamicTypes, witnesses)).toEqual({ Person: [], Variant: ['A', 'B'] })
  })

  it('filters out everything when every discovered type is deselected', () => {
    expect(getActiveAnnotationTypes(false, null, [{ type: 'Person', selected: false }], witnesses)).toEqual({})
  })
})

describe('sameTargets', () => {
  const a = {}, b = {}

  it('is true for the same elements in the same order', () => {
    expect(sameTargets([a, b], [a, b])).toBe(true)
    expect(sameTargets([], [])).toBe(true)
  })

  it('is false for a different order, length or a missing list', () => {
    expect(sameTargets([a, b], [b, a])).toBe(false)
    expect(sameTargets([a], [a, b])).toBe(false)
    expect(sameTargets(undefined, [])).toBe(false)
  })
})
