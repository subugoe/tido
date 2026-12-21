import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getScrollLeftToShow, onScrollEnd } from './dom.ts'

// The panel element only has to dispatch events here, which a plain EventTarget does in Node.
function createRoot() {
  return new EventTarget() as unknown as Element
}

function stubWindow(supportsScrollEnd: boolean) {
  vi.stubGlobal('window', {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    ...(supportsScrollEnd && { onscrollend: null }),
  })
}

describe('onScrollEnd', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  describe.each([true, false])('scrollend supported: %s', (supportsScrollEnd) => {
    beforeEach(() => stubWindow(supportsScrollEnd))

    it('runs right after a short wait when nothing scrolls', () => {
      const callback = vi.fn()
      onScrollEnd(createRoot(), callback)

      vi.advanceTimersByTime(149)
      expect(callback).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      expect(callback).toHaveBeenCalledTimes(1)
    })

    it('runs at the latest after the hard limit when the scrolling does not stop', () => {
      const callback = vi.fn()
      const root = createRoot()
      onScrollEnd(root, callback)

      for (let t = 0; t < 2900; t += 100) {
        root.dispatchEvent(new Event('scroll'))
        vi.advanceTimersByTime(100)
      }
      expect(callback).not.toHaveBeenCalled()
      vi.advanceTimersByTime(100)
      expect(callback).toHaveBeenCalledTimes(1)
    })
  })

  it('waits for scrollend however long the scroll takes, when scrollend is supported', () => {
    stubWindow(true)
    const callback = vi.fn()
    const root = createRoot()
    onScrollEnd(root, callback)

    root.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(1000)
    expect(callback).not.toHaveBeenCalled()

    root.dispatchEvent(new Event('scrollend'))
    vi.advanceTimersByTime(150)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('treats a scroll chained right after a scrollend as part of the same scrolling', () => {
    stubWindow(true)
    const callback = vi.fn()
    const root = createRoot()
    onScrollEnd(root, callback)

    root.dispatchEvent(new Event('scroll'))
    root.dispatchEvent(new Event('scrollend'))
    vi.advanceTimersByTime(100)
    root.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(500)
    expect(callback).not.toHaveBeenCalled()

    root.dispatchEvent(new Event('scrollend'))
    vi.advanceTimersByTime(150)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('runs once the scroll events have stopped, when scrollend is not supported', () => {
    stubWindow(false)
    const callback = vi.fn()
    const root = createRoot()
    onScrollEnd(root, callback)

    for (let i = 0; i < 5; i++) {
      root.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(100)
    }
    expect(callback).not.toHaveBeenCalled()
    vi.advanceTimersByTime(50)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('runs only once and stops listening afterwards', () => {
    stubWindow(true)
    const callback = vi.fn()
    const root = createRoot()
    onScrollEnd(root, callback)

    root.dispatchEvent(new Event('scroll'))
    root.dispatchEvent(new Event('scrollend'))
    vi.advanceTimersByTime(150)
    root.dispatchEvent(new Event('scroll'))
    root.dispatchEvent(new Event('scrollend'))
    vi.advanceTimersByTime(5000)
    expect(callback).toHaveBeenCalledTimes(1)
  })
})

describe('getScrollLeftToShow', () => {
  // a view 100px wide starting at x = 0, scrolled 50px to the right, which can scroll up to 400px
  const view = { left: 0, right: 100 }
  const scrollLeft = 50
  const maxScrollLeft = 400

  it('keeps the scrollLeft while the target is fully in view', () => {
    expect(getScrollLeftToShow({ left: 10, right: 90 }, view, scrollLeft, maxScrollLeft)).toBe(scrollLeft)
  })

  it('centres a target off to the right', () => {
    // 200px to the right of the view start, 20px wide: centred at 210, so the view starts at 160
    expect(getScrollLeftToShow({ left: 200, right: 220 }, view, scrollLeft, maxScrollLeft)).toBe(50 + 200 - 40)
  })

  it('centres a target off to the left, clamped at 0', () => {
    expect(getScrollLeftToShow({ left: -40, right: -20 }, view, scrollLeft, maxScrollLeft)).toBe(0)
  })

  it('centres a target that is only partly in view', () => {
    expect(getScrollLeftToShow({ left: 90, right: 110 }, view, scrollLeft, maxScrollLeft)).toBe(50 + 90 - 40)
  })

  it('clamps to the scroll range', () => {
    expect(getScrollLeftToShow({ left: 1000, right: 1020 }, view, scrollLeft, maxScrollLeft)).toBe(maxScrollLeft)
  })

  it('keeps the scrollLeft for a target wider than the view that covers part of it', () => {
    expect(getScrollLeftToShow({ left: -100, right: 150 }, view, scrollLeft, maxScrollLeft)).toBe(scrollLeft)
  })

  it('puts the start of a target wider than the view at its left edge when off screen', () => {
    expect(getScrollLeftToShow({ left: 200, right: 450 }, view, scrollLeft, maxScrollLeft)).toBe(250)
  })

  it('stays at 0 in a text that cannot scroll sideways', () => {
    expect(getScrollLeftToShow({ left: 200, right: 220 }, view, 0, 0)).toBe(0)
  })
})
