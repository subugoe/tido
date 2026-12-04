import { describe, expect, it } from 'vitest'
import { getTextShifts, layoutAligned, shiftsChanged } from '@/utils/aligned-layout.ts'

function entry(id: string, top: number, textIndex = 0): AlignedEntry {
  return { annotation: { id } as Annotation, contentUrl: 'text', textIndex, top, bottom: top + 10, textTop: top }
}

const options = { entryHeight: 30, groupHeight: 44, gap: 4 }

describe('layoutAligned', () => {
  it('places entries far enough apart at their targets', () => {
    const items = layoutAligned([entry('a', 0), entry('b', 40)], options)
    expect(items.map((s) => [s.y, s.members.length])).toEqual([[0, 1], [40, 1]])
  })

  it('collects a target within the height of a single entry into a group', () => {
    const items = layoutAligned([entry('a', 0), entry('b', 20)], options)
    expect(items.map((s) => s.members.map((m) => m.annotation.id))).toEqual([['a', 'b']])
  })

  it('grows the area of a group to the group height', () => {
    // 40 lies below a single entry (30 + 4) but within the group (44 + 4)
    const items = layoutAligned([entry('a', 0), entry('b', 20), entry('c', 40)], options)
    expect(items.map((s) => s.members.map((m) => m.annotation.id))).toEqual([['a', 'b', 'c']])
  })

  it('places the next entry below the group', () => {
    const items = layoutAligned([entry('a', 0), entry('b', 20), entry('c', 48)], options)
    expect(items.map((s) => [s.y, s.members.length])).toEqual([[0, 2], [48, 1]])
  })
})

describe('layoutAligned group span', () => {
  it('lets a group take only the targets within its own height', () => {
    // a dense passage: a target every 10px over 200px
    const entries = Array.from({ length: 21 }, (_, i) => entry(`e${i}`, i * 10))
    const items = layoutAligned(entries, options)

    expect(items.length).toBeGreaterThan(1)
    items.forEach((item) => {
      const tops = item.members.map((m) => m.top)
      // every member's target lies within the group height and gap below the group
      expect(Math.max(...tops) - item.y).toBeLessThan(options.groupHeight + options.gap)
      // an item starts at its first target - groups are never pushed below it
      expect(item.y).toBe(tops[0])
    })
  })
})

function entryIn(contentUrl: string, id: string, top: number, textIndex: number): AlignedEntry {
  return { annotation: { id } as Annotation, contentUrl, textIndex, top, bottom: top + 10, textTop: top }
}

describe('layoutAligned with texts scrolled apart', () => {
  it('lays a text out as it stands on screen: moved by how far it is scrolled past the leading one', () => {
    // B is scrolled 500px further than A: its target at 600 stands at 100 on screen
    const items = layoutAligned([entryIn('A', 'a', 100, 0), entryIn('B', 'b', 600, 1)], { ...options, shifts: { A: 0, B: 500 } })
    expect(items.map((s) => s.members.map((m) => m.annotation.id))).toEqual([['a', 'b']])
    expect(items[0].y).toBe(100)
  })

  it('does not group targets that only share their height within their own texts', () => {
    // both at 100 in their own text, but B is scrolled 500px further - its target is far up on screen
    const items = layoutAligned([entryIn('A', 'a', 600, 0), entryIn('B', 'b', 600, 1)], { ...options, shifts: { A: 0, B: 500 } })
    expect(items.map((s) => [s.y, s.members.map((m) => m.annotation.id)])).toEqual([[100, ['b']], [600, ['a']]])
  })

  it('gathers the targets above the start of the column in the item at its top', () => {
    const items = layoutAligned([entryIn('B', 'b1', 100, 1), entryIn('B', 'b2', 200, 1), entryIn('A', 'a', 400, 0)], { ...options, shifts: { A: 0, B: 500 } })
    expect(items.map((s) => [s.y, s.members.map((m) => m.annotation.id)])).toEqual([[0, ['b1', 'b2']], [400, ['a']]])
  })

  it('puts the entries of a text scrolled along with the leading one at their own tops', () => {
    const entries = [entryIn('A', 'a', 100, 0), entryIn('B', 'b', 300, 1)]
    expect(layoutAligned(entries, { ...options, shifts: { A: 0, B: 0 } })).toEqual(layoutAligned(entries, options))
  })
})

describe('getTextShifts', () => {
  it('measures every text against the leading one', () => {
    expect(getTextShifts({ A: 200, B: 700.4, C: 50 }, 'A')).toEqual({ A: 0, B: 500, C: -150 })
  })

  it('counts every text as scrolled along while there is no leading text', () => {
    expect(getTextShifts({ A: 200, B: 700 }, null)).toEqual({ A: 0, B: 0 })
  })
})

describe('shiftsChanged', () => {
  it('ignores a change within the threshold', () => {
    expect(shiftsChanged({ A: 0, B: 500 }, { A: 0, B: 503 }, 4)).toBe(false)
  })

  it('sees a text scrolled apart beyond the threshold', () => {
    expect(shiftsChanged({ A: 0, B: 500 }, { A: 0, B: 520 }, 4)).toBe(true)
  })

  it('sees a text coming or going', () => {
    expect(shiftsChanged({ A: 0 }, { A: 0, B: 0 })).toBe(true)
  })
})
