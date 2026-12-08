import { describe, expect, it } from 'vitest'
import * as detailOverlay from '@/utils/detail-overlay.ts'

const group = ['a', 'b', 'c']

describe('openOverlay', () => {
  it('opens a single annotation with its row shown', () => {
    const overlay = detailOverlay.openOverlay(null, ['a'])
    expect(overlay).toMatchObject({ annotationIds: ['a'], openRow: 'a', openChild: null })
  })

  it('opens a group with no row expanded unless one is asked for', () => {
    expect(detailOverlay.openOverlay(null, group)?.openRow).toBeNull()
    expect(detailOverlay.openOverlay(null, group, 'b')?.openRow).toBe('b')
  })

  it('replaces the open overlay with another one', () => {
    const state = detailOverlay.openOverlay(detailOverlay.openOverlay(null, ['a']), ['x'])
    expect(state?.annotationIds).toEqual(['x'])
  })

  it('keeps the open group and expands the member asked for', () => {
    const opened = detailOverlay.openOverlay(null, group, 'a')
    const state = detailOverlay.openOverlay(opened, ['b', 'c'], 'b')
    expect(state?.key).toBe(opened?.key)
    expect(state?.openRow).toBe('b')
  })

  it('keeps the open overlay as it is when the same item opens again without a row', () => {
    const opened = detailOverlay.openOverlay(null, group, 'c')
    expect(detailOverlay.openOverlay(opened, group)).toBe(opened)
  })
})

describe('setOpenRow', () => {
  it('shows one row at a time and closes what was open below the previous one', () => {
    let state = detailOverlay.setOpenChild(detailOverlay.openOverlay(null, group, 'a'), 'a', 'a1')
    state = detailOverlay.setOpenRow(state, 'b')
    expect(state).toMatchObject({ openRow: 'b', openChild: null })
  })

  it('collapses a group row, never the row of a single annotation', () => {
    expect(detailOverlay.setOpenRow(detailOverlay.openOverlay(null, group, 'a'), null)?.openRow).toBeNull()
    expect(detailOverlay.setOpenRow(detailOverlay.openOverlay(null, ['a']), null)?.openRow).toBe('a')
  })

  it('ignores a row the overlay does not hold', () => {
    const state = detailOverlay.openOverlay(null, group, 'a')
    expect(detailOverlay.setOpenRow(state, 'x')).toBe(state)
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
    expect(state).toMatchObject({ openRow: 'b', openChild: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toMatchObject({ annotationIds: group, openRow: null })
    state = detailOverlay.closeDeepest(state)
    expect(state).toBeNull()
  })
})

describe('pruneOverlay', () => {
  it('drops members that are no longer shown and keeps the open row if it stays', () => {
    const state = detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group, 'c'), (id) => id !== 'a')
    expect(state).toMatchObject({ annotationIds: ['b', 'c'], openRow: 'c', key: 'b|c' })
  })

  it('closes the overlay when no member is left', () => {
    expect(detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group), () => false)).toBeNull()
  })

  it('shows the last member of a group as a single annotation', () => {
    const state = detailOverlay.pruneOverlay(detailOverlay.openOverlay(null, group, 'a'), (id) => id === 'b')
    expect(state).toMatchObject({ annotationIds: ['b'], openRow: 'b' })
  })
})

describe('getAnchorId', () => {
  it('attaches to the selected member, else the open row, else the first member', () => {
    const overlay = detailOverlay.openOverlay(null, group, 'b')!
    expect(detailOverlay.getAnchorId(overlay, 'c')).toBe('c')
    expect(detailOverlay.getAnchorId(overlay, 'x')).toBe('b')
    expect(detailOverlay.getAnchorId({ ...overlay, openRow: null }, null)).toBe('a')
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
