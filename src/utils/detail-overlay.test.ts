import { describe, expect, it } from 'vitest'
import * as detailOverlay from '@/utils/detail-overlay.ts'

const group = ['a', 'b', 'c']

describe('openOverlay', () => {
  it('opens a single annotation with its row shown', () => {
    const overlay = detailOverlay.openOverlay(null, ['a'])
    expect(overlay).toMatchObject({ annotationIds: ['a'], selectedRow: 'a', openChild: null })
  })

  it('opens a group with no row expanded unless one is asked for', () => {
    expect(detailOverlay.openOverlay(null, group)?.selectedRow).toBeNull()
    expect(detailOverlay.openOverlay(null, group, 'b')?.selectedRow).toBe('b')
  })

  it('replaces the open overlay with another one', () => {
    const state = detailOverlay.openOverlay(detailOverlay.openOverlay(null, ['a']), ['x'])
    expect(state?.annotationIds).toEqual(['x'])
  })

  it('keeps the open group and expands the member asked for, next to the rows open', () => {
    const opened = detailOverlay.openOverlay(null, group, 'a')
    const state = detailOverlay.openOverlay(opened, ['b', 'c'], 'b')
    expect(state?.key).toBe(opened?.key)
    expect(state).toMatchObject({ selectedRow: 'b', openRows: ['a', 'b'] })
  })

  it('keeps the open overlay as it is when the same item opens again without a row', () => {
    const opened = detailOverlay.openOverlay(null, group, 'c')
    expect(detailOverlay.openOverlay(opened, group)).toBe(opened)
  })
})

describe('selectRow', () => {
  it('opens the row next to the ones open, moves the selection and closes the child annotation of the previous one', () => {
    let state = detailOverlay.setOpenChild(detailOverlay.openOverlay(null, group, 'a'), 'a', 'a1')
    state = detailOverlay.selectRow(state, 'b')
    expect(state).toMatchObject({ openRows: ['a', 'b'], selectedRow: 'b', openChild: null })
  })

  it('selects a row that is open already without opening it twice', () => {
    let state = detailOverlay.selectRow(detailOverlay.openOverlay(null, group, 'a'), 'b')
    state = detailOverlay.selectRow(state, 'a')
    expect(state).toMatchObject({ openRows: ['a', 'b'], selectedRow: 'a' })
  })

  it('collapses the selected row of a group with null, never the row of a single annotation', () => {
    const state = detailOverlay.selectRow(detailOverlay.openOverlay(null, group, 'a'), 'b')
    expect(detailOverlay.selectRow(state, null)).toMatchObject({ openRows: ['a'], selectedRow: null })
    expect(detailOverlay.selectRow(detailOverlay.openOverlay(null, ['a']), null)).toMatchObject({ openRows: ['a'], selectedRow: 'a' })
  })

  it('ignores a row the overlay does not hold', () => {
    const state = detailOverlay.openOverlay(null, group, 'a')
    expect(detailOverlay.selectRow(state, 'x')).toBe(state)
  })
})

describe('collapseRow', () => {
  it('collapses an open row that is not selected and keeps the selection', () => {
    const state = detailOverlay.selectRow(detailOverlay.openOverlay(null, group, 'a'), 'b')
    expect(detailOverlay.collapseRow(state, 'a')).toMatchObject({ openRows: ['b'], selectedRow: 'b' })
  })
})

describe('setOpenChild', () => {
  it('selects the row it opens a child annotation below, keeping the others open', () => {
    const state = detailOverlay.setOpenChild(detailOverlay.openOverlay(null, group, 'a'), 'b', 'b1')
    expect(state).toMatchObject({ openRows: ['a', 'b'], selectedRow: 'b', openChild: 'b1' })
  })
})

describe('closeDeepest', () => {
  it('closes the open child annotation, then the overlay', () => {
    let state = detailOverlay.setOpenChild(detailOverlay.openOverlay(null, ['a']), 'a', 'a1')
    expect(state?.openChild).toBe('a1')
    state = detailOverlay.closeDeepest(state)
    expect(state?.openChild).toBeNull()
    state = detailOverlay.closeDeepest(state)
    expect(state).toBeNull()
  })

  it('collapses the open row of a group before it closes the overlay', () => {
    let state = detailOverlay.setOpenChild(detailOverlay.openOverlay(null, group, 'b'), 'b', 'b1')
    state = detailOverlay.closeDeepest(state)
    expect(state).toMatchObject({ selectedRow: 'b', openChild: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toMatchObject({ annotationIds: group, selectedRow: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toBeNull()
  })

  it('collapses the selected row, then the rows still open, then closes the overlay', () => {
    let state = detailOverlay.selectRow(detailOverlay.openOverlay(null, group, 'a'), 'b')
    state = detailOverlay.closeDeepest(state)
    expect(state).toMatchObject({ openRows: ['a'], selectedRow: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toMatchObject({ openRows: [], selectedRow: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toBeNull()
  })
})

describe('pruneOverlay', () => {
  it('drops members that are no longer shown and keeps the open row if it stays', () => {
    const state = detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group, 'c'), (id) => id !== 'a')
    expect(state).toMatchObject({ annotationIds: ['b', 'c'], selectedRow: 'c', key: 'b|c' })
  })

  it('drops open rows that are no longer shown', () => {
    const opened = detailOverlay.selectRow(detailOverlay.openOverlay(null, group, 'a'), 'b')
    expect(detailOverlay.pruneOverlay(opened, (id) => id !== 'a')).toMatchObject({ openRows: ['b'], selectedRow: 'b' })
  })

  it('closes the overlay when no member is left', () => {
    expect(detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group), () => false)).toBeNull()
  })

  it('shows the last member of a group as a single annotation', () => {
    const state = detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group, 'a'), (id) => id === 'b')
    expect(state).toMatchObject({ annotationIds: ['b'], selectedRow: 'b' })
  })
})

describe('getAnchorId', () => {
  it('attaches to the selected member, else the open row, else the first member', () => {
    const overlay = detailOverlay.openOverlay(null, group, 'b')!
    expect(detailOverlay.getAnchorId(overlay, 'c')).toBe('c')
    expect(detailOverlay.getAnchorId(overlay, 'x')).toBe('b')
    expect(detailOverlay.getAnchorId({ ...overlay, selectedRow: null }, null)).toBe('a')
  })
})

describe('placeOverlay', () => {
  it('puts the header over the item when there is room below', () => {
    expect(detailOverlay.placeOverlay(100, 30, 200, 600)).toEqual({ top: 100, edge: null })
  })

  it('flips the overlay to end with the item when there is no room below', () => {
    expect(detailOverlay.placeOverlay(500, 30, 200, 600)).toEqual({ top: 330, edge: null })
  })

  it('keeps an overlay taller than the room above inside the view', () => {
    expect(detailOverlay.placeOverlay(100, 30, 400, 450)).toEqual({ top: 0, edge: null })
  })

  it('sticks to the edge the item left the view by', () => {
    expect(detailOverlay.placeOverlay(-200, 30, 200, 600)).toEqual({ top: 0, edge: 'top' })
    expect(detailOverlay.placeOverlay(700, 30, 200, 600)).toEqual({ top: 400, edge: 'bottom' })
  })
})
