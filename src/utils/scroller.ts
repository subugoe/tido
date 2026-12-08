import { isProgrammaticScroll } from '@/utils/dom.ts'

export const SYNC_SCROLL_THRESHOLD_TOP = 0.35
const SYNC_SCROLL_THRESHOLD_BOTTOM = 0.45

// How long a scrollTop we set ourselves stays muted: its scroll event fires a frame later and must
// not be taken for the user's scrolling and synced back.
const MUTE_DURATION = 120

// scrollTops this close count as equal - the browser keeps them in fractions of a pixel
const SCROLL_EPSILON = 1
// how far the browser may move a scrollTop we set (rounding, clamping) and it still counts as ours
const CLAMPED_SCROLL_TOLERANCE = 2

// Find the topmost target sitting in the scroll container's "focused" band - the strip of the
// visible area between SYNC_SCROLL_THRESHOLD_TOP and _BOTTOM, extended down to the container bottom
// when scrolled near the end. The band is part of the visible area, so a target overlapping it is on
// screen by definition. Used by the synopsis scroll listener.
export function findFocusedTarget(scrollContainer: HTMLElement, targets: Element[]): HTMLElement | undefined {
  const { top, bottom, height } = scrollContainer.getBoundingClientRect()

  const remainingScrollAmount = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight
  const isNearBottom = remainingScrollAmount <= height * (1 - SYNC_SCROLL_THRESHOLD_BOTTOM)

  const bandTop = top + height * SYNC_SCROLL_THRESHOLD_TOP
  const bandBottom = isNearBottom ? bottom : top + height * SYNC_SCROLL_THRESHOLD_BOTTOM

  let focusedTarget: HTMLElement | undefined
  let smallestTop = Infinity

  targets.forEach((target) => {
    const { top: targetTop, bottom: targetBottom } = target.getBoundingClientRect()
    if (targetTop >= bandBottom || targetBottom <= bandTop) return

    // the one closest to the top of the band, whatever order the targets come in
    if (targetTop < smallestTop) {
      smallestTop = targetTop
      focusedTarget = target as HTMLElement
    }
  })

  return focusedTarget
}

// Couples the aligned annotations view with the texts of the panel. The entries are positioned in
// the coordinates of their texts, so the annotations view shows them right as long as it has the scrollTop of
// the text it is read against: the leading text, the one the user scrolled last. Scrolling the
// annotations view scrolls the leading text along. The texts stay independent of each other - moving them
// together is the synopsis' business, and the scrolls it makes never change the leading text.
class Scroller {
  private annotationsScrollContainer: HTMLElement | null = null
  private texts: {[contentUrl: string]: HTMLElement} = {}
  private syncEnabled = false
  private leadUrl: string | null = null
  // scrollTops we set ourselves, per element, with the time until which their event is ignored
  private muted = new WeakMap<Element, { top: number, until: number }>()
  private handleAnnotationsScrollBound: EventListener
  private handleTextScrollBound: EventListener

  constructor() {
    this.handleAnnotationsScrollBound = this.handleAnnotationsScroll.bind(this)
    this.handleTextScrollBound = this.handleTextScroll.bind(this)
  }

  setAnnotations(element: HTMLElement) {
    if (this.annotationsScrollContainer === element) return
    this.stopAnnotations()
    this.annotationsScrollContainer = element
    this.startAnnotations()
  }

  getAnnotations() {
    return this.annotationsScrollContainer
  }

  setText(url: string, element: HTMLElement) {
    this.texts[url] = element
    element.setAttribute('data-content-url', url)
  }

  getText(contentUrl: string) {
    return this.texts[contentUrl]
  }

  getLead() {
    return this.leadUrl
  }

  setLead(contentUrl: string | null) {
    this.leadUrl = contentUrl
  }

  // Sets a scrollTop and mutes the scroll event it causes.
  private setScrollTop(el: HTMLElement, top: number) {
    if (Math.abs(el.scrollTop - top) < SCROLL_EPSILON) return
    this.muted.set(el, { top, until: performance.now() + MUTE_DURATION })
    el.scrollTop = top
  }

  private isMuted(el: HTMLElement) {
    const mute = this.muted.get(el)
    if (!mute) return false
    if (performance.now() > mute.until) {
      this.muted.delete(el)
      return false
    }
    // the browser may clamp the value we set, so a small difference still counts as ours
    return Math.abs(el.scrollTop - mute.top) < CLAMPED_SCROLL_TOLERANCE || el.scrollTop >= el.scrollHeight - el.clientHeight - SCROLL_EPSILON
  }

  // Gives the annotations view the scrollTop of the leading text.
  syncAnnotationsToLead() {
    const lead = this.leadUrl ? this.texts[this.leadUrl] : null
    if (!this.annotationsScrollContainer || !lead) return

    this.setScrollTop(this.annotationsScrollContainer, lead.scrollTop)
  }

  private handleAnnotationsScroll() {
    const container = this.annotationsScrollContainer
    const lead = this.leadUrl ? this.texts[this.leadUrl] : null
    if (!container || !lead) return
    if (this.isMuted(container) || isProgrammaticScroll(container)) return

    // Not marked as programmatic on purpose: for the synopsis this is the user scrolling the text,
    // so its parallel texts follow as they would on a scroll in the text itself.
    this.setScrollTop(lead, container.scrollTop)
  }

  private handleTextScroll(e: Event) {
    const text = e.currentTarget as HTMLElement
    const contentUrl = text.getAttribute('data-content-url')
    if (!contentUrl || this.isMuted(text)) return

    if (contentUrl !== this.leadUrl) {
      // A scroll we started - the synopsis aligning a parallel text, a selection - does not make a
      // text the leading one. Only the user's own scrolling does.
      if (isProgrammaticScroll(text)) return
      this.leadUrl = contentUrl
    }

    // The leading text is followed whoever scrolled it, so the entries stay at their targets.
    if (this.annotationsScrollContainer) this.setScrollTop(this.annotationsScrollContainer, text.scrollTop)
  }

  // The annotations view and texts are coupled only while the aligned annotation list is mounted - it positions
  // its entries against their targets. Everywhere else they scroll independently, so the listeners
  // stay off and a text view registering in the meantime does not turn them back on by itself.
  startSync() {
    this.syncEnabled = true
    this.startAnnotations()
    Object.keys(this.texts).forEach(contentUrl => this.startText(contentUrl))
  }

  stopSync() {
    this.syncEnabled = false
    this.stopAnnotations()
    Object.keys(this.texts).forEach(contentUrl => this.stopText(contentUrl))
  }

  startAnnotations() {
    if (!this.syncEnabled) return
    this.annotationsScrollContainer?.addEventListener('scroll', this.handleAnnotationsScrollBound, { passive: true })
  }

  stopAnnotations() {
    this.annotationsScrollContainer?.removeEventListener('scroll', this.handleAnnotationsScrollBound)
  }

  startText(contentUrl: string) {
    if (!this.syncEnabled) return
    this.texts[contentUrl]?.addEventListener('scroll', this.handleTextScrollBound, { passive: true })
  }

  stopText(contentUrl: string) {
    this.texts[contentUrl]?.removeEventListener('scroll', this.handleTextScrollBound)
  }
}

export {
  Scroller
}
