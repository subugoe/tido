function waitForElementInDom(selector: string, textSelector: string, callback: (el: Element) => void) {
  // selector: refers to a container element
  // textSelector: refers to a text part inside the container element

  const el = selector.startsWith('#') ? document.getElementById(selector.slice(1)) : document.querySelector(selector)
  if (el && el.querySelector(textSelector)) {
    callback(el)
    return
  }

  const observer = new MutationObserver((_mutations, obs) => {
    const el = selector.startsWith('#') ? document.getElementById(selector.slice(1)) : document.querySelector(selector)
    if (el && el.querySelector(textSelector)) {
      callback(el)
      obs.disconnect()  // Stop observing once found
    }
  })

  observer.observe(document.body, {
    childList: true,
    subtree: true
  })
}

// Scrolling a container from code emits exactly the same scroll events as the user's own scrolling:
// a scroll event is trusted either way and carries nothing to tell the two apart. So a container we
// scroll carries this attribute as "true" from the moment we start the scroll, and as "false" once
// the browser fires scrollend. A scroll listener that only cares about the user's own scrolling skips
// the scroll events in between (see isProgrammaticScroll).
const PROGRAMMATIC_SCROLL_ATTRIBUTE = 'data-programmatic-scroll'

// Without scrollend (Safari below 18.2) our scroll counts as ended once the container has had no
// scroll event for this long.
const SCROLL_END_FALLBACK_DELAY = 100

// Browsers without scrollend: lifts the pending fallback of the container's previous scroll of ours.
const pendingScrollEndFallbacks = new WeakMap<Element, () => void>()

function unmarkWhenScrollStops(container: Element) {
  pendingScrollEndFallbacks.get(container)?.()

  let timer = 0
  const onScrollFallback = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(unmark, SCROLL_END_FALLBACK_DELAY)
  }

  function unmark() {
    cancel()
    container.setAttribute(PROGRAMMATIC_SCROLL_ATTRIBUTE, 'false')
  }

  function cancel() {
    window.clearTimeout(timer)
    container.removeEventListener('scroll', onScrollFallback)
    pendingScrollEndFallbacks.delete(container)
  }

  container.addEventListener('scroll', onScrollFallback, { passive: true })
  pendingScrollEndFallbacks.set(container, cancel)
  // the timer is started before the scroll too, so a scrollTo that moves nothing - and so fires no
  // scroll event - still lifts the mark instead of leaving the container marked for good. A real
  // scroll fires its first scroll event within a frame, long before the timer runs out.
  onScrollFallback()
}

// Scrolls the container to top as a scroll of ours. Returns the scrollTop the container ends up at -
// top clamped to its scroll range.
function scrollProgrammatically(container: Element, top: number, behavior: ScrollBehavior = 'smooth'): number {
  const maxScrollTop = container.scrollHeight - container.clientHeight
  const targetTop = Math.max(0, Math.min(top, maxScrollTop))

  // already there - a scroll that moves nothing never reaches scrollend, so the container would stay
  // marked and the user's own scrolling of it would be ignored from then on
  if (Math.abs(targetTop - container.scrollTop) < 1) return container.scrollTop

  markAsOurs(container)
  container.scrollTo({ top: targetTop, behavior })

  return targetTop
}

// Marks the scroll about to start in the container as ours until it ends. Only for a scroll that
// moves the container - one that moves nothing never reaches scrollend and would keep the mark.
function markAsOurs(container: Element) {
  container.setAttribute(PROGRAMMATIC_SCROLL_ATTRIBUTE, 'true')
  if ('onscrollend' in window) {
    container.addEventListener('scrollend', () => container.setAttribute(PROGRAMMATIC_SCROLL_ATTRIBUTE, 'false'), { once: true })
  } else {
    unmarkWhenScrollStops(container)
  }
}

interface HorizontalSpan {
  left: number
  right: number
}

// The scrollLeft that shows a target in its scroll container, both spans in viewport coordinates
// (the container's span is its visible area). The scrollLeft stays as it is while the target is shown:
// fully inside the view, or - when it is wider than the view - covering part of it. Otherwise the
// target is centred, or its start put at the left edge when it is wider than the view. Clamped to
// 0..maxScrollLeft.
function getScrollLeftToShow(target: HorizontalSpan, view: HorizontalSpan, scrollLeft: number, maxScrollLeft: number): number {
  const viewWidth = view.right - view.left
  const targetWidth = target.right - target.left
  const isWider = targetWidth > viewWidth

  const isShown = isWider
    ? target.left < view.right && target.right > view.left
    : target.left >= view.left && target.right <= view.right
  if (isShown) return scrollLeft

  const offset = target.left - view.left
  const desired = isWider ? scrollLeft + offset : scrollLeft + offset - (viewWidth - targetWidth) / 2
  return Math.max(0, Math.min(desired, Math.max(0, maxScrollLeft)))
}

// Scrolls a text view to one of its targets - the one scroll both annotation modes make when a
// selection moves the text. Vertically to top, which each mode decides: the list puts the target at
// the height of its card, the aligned list in the upper part of the view. Horizontally just far
// enough to show the target, which a text wider than its view (a table, long lines) may hold off to
// the side - without a target element the scrollLeft stays. Marked as a scroll of ours, so neither
// the scroller nor the synopsis takes it for the user's scrolling. Returns the position the text
// ends up at, clamped to its scroll range.
function scrollTextToTarget(
  text: HTMLElement,
  targetEl: HTMLElement | null,
  top: number
): { top: number, left: number } {
  const maxScrollTop = text.scrollHeight - text.clientHeight
  const position = {
    top: Math.max(0, Math.min(top, maxScrollTop)),
    left: text.scrollLeft,
  }

  if (targetEl) {
    const { left: targetLeft, right: targetRight } = targetEl.getBoundingClientRect()
    // the visible area of the text, without its border and vertical scrollbar
    const viewLeft = text.getBoundingClientRect().left + text.clientLeft
    position.left = getScrollLeftToShow(
      { left: targetLeft, right: targetRight },
      { left: viewLeft, right: viewLeft + text.clientWidth },
      text.scrollLeft,
      text.scrollWidth - text.clientWidth
    )
  }

  const moves = Math.abs(position.top - text.scrollTop) >= 1 || Math.abs(position.left - text.scrollLeft) >= 1
  if (!moves) return { top: text.scrollTop, left: text.scrollLeft }

  markAsOurs(text)
  text.scrollTo({ ...position, behavior: 'smooth' })
  return position
}

// Whether this container is in the middle of a scroll that we started ourselves.
function isProgrammaticScroll(container: Element): boolean {
  return container.getAttribute(PROGRAMMATIC_SCROLL_ATTRIBUTE) === 'true'
}

// Scrolls the target to the vertical center of the container if it is out of view. Returns the
// scrollTop the container ends up at (the current scrollTop when no scroll was needed), so callers
// can derive the target's final y-position within the container.
function scrollIntoViewIfNeeded(target: HTMLElement, container: HTMLElement): number {
  const { bottom: targetBottom, top: targetTop } = target.getBoundingClientRect()
  const { top: containerTop, height: containerHeight } = container.getBoundingClientRect()

  const offsetTop = targetTop - containerTop + container.scrollTop
  const targetHeight = target.offsetHeight

  // Desired scrollTop to bring the element to the vertical center
  const desiredScrollTop = offsetTop - (containerHeight / 2) + (targetHeight / 2)

  // Allow scrollTop be in containers scroll range
  const maxScrollTop = container.scrollHeight - container.clientHeight
  const finalScrollTop = Math.max(0, Math.min(desiredScrollTop, maxScrollTop))

  if (targetBottom > containerHeight || targetTop < containerTop) {
    return scrollProgrammatically(container, finalScrollTop)
  }
  return container.scrollTop
}

// Hard limit for onScrollEnd: the callback runs at the latest after this long, also when the
// scrolling does not come to rest (e.g. the user keeps scrolling).
const SCROLL_END_TIMEOUT = 3000
// Without scrollend the scrolling counts as stopped once the container has stayed quiet this long.
const SCROLL_QUIET_TIMEOUT = 150

// Runs the callback once every scroll inside root has come to rest. Scroll events do not bubble, so
// they are listened to in the capture phase, which catches the scrolling of any container in root.
// After each scrollend (or, without scrollend, after each scroll event) it waits SCROLL_QUIET_TIMEOUT
// for a follow-up scroll, so chained scrolls (an annotations view card, then the text aligned to it) count as
// one. When nothing scrolls at all - the target was on screen already - it runs after that wait too.
function onScrollEnd(root: Element, callback: () => void) {
  const supportsScrollEnd = 'onscrollend' in window
  const listeners = new AbortController()
  let quietTimer = window.setTimeout(done, SCROLL_QUIET_TIMEOUT)
  const hardTimer = window.setTimeout(done, SCROLL_END_TIMEOUT)

  function waitForQuiet() {
    window.clearTimeout(quietTimer)
    quietTimer = window.setTimeout(done, SCROLL_QUIET_TIMEOUT)
  }

  // with scrollend a scroll in progress only holds the callback back, scrollend starts the wait;
  // without it (Safari below 18.2) every scroll event restarts the wait
  function onScroll() {
    if (supportsScrollEnd) window.clearTimeout(quietTimer)
    else waitForQuiet()
  }

  function done() {
    window.clearTimeout(quietTimer)
    window.clearTimeout(hardTimer)
    listeners.abort()
    callback()
  }

  const { signal } = listeners
  root.addEventListener('scroll', onScroll, { capture: true, passive: true, signal })
  if (supportsScrollEnd) root.addEventListener('scrollend', waitForQuiet, { capture: true, signal })
}

// Runs the callback once the element is on screen and the scrolling inside root has stopped -
// whichever container in root scrolls it there and whenever that scroll starts. The observer only
// reports the element once it shows within the viewport and every scroll container around it.
function onScrolledIntoView(el: Element, root: Element, callback: () => void) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    onScrollEnd(root, callback)
  })
  observer.observe(el)
}

function validateSelector(selector: string) {
  return selector.startsWith('#') || selector.startsWith('.')
}

// The elements a target selector matches within a text, scoped to it like in matchAnnotations. An
// invalid selector matches nothing.
function queryTargetElements(container: Element, selector: string): Element[] {
  try {
    return Array.from(container.querySelectorAll(`:scope ${selector}`))
  } catch {
    return []
  }
}

// Observes an element and its children: a container keeps its size when its content grows, its
// children do not.
function observeWithChildren(observer: ResizeObserver, el: Element) {
  observer.observe(el)
  Array.from(el.children).forEach((child) => observer.observe(child))
}

export { waitForElementInDom, scrollIntoViewIfNeeded, validateSelector, queryTargetElements, scrollProgrammatically, scrollTextToTarget, getScrollLeftToShow, isProgrammaticScroll, onScrollEnd, onScrolledIntoView, observeWithChildren }
