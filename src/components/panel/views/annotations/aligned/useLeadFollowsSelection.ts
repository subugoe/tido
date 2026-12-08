import { useEffect, useRef } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { SelectedAnnotation } from '@/types'
import { scrollProgrammatically } from '@/utils/dom.ts'
import { SYNC_SCROLL_THRESHOLD_TOP } from '@/utils/scroller.ts'

interface Options {
  entriesById: Map<string, AlignedEntry>
  // the annotation of the column a selection hangs off
  rootOf: (id: string | undefined) => string | null
  followLead: () => void
  layoutReady: boolean
}

// Whether the target of an entry lies within the visible part of its text.
function isInView(entry: AlignedEntry, text: HTMLElement) {
  return entry.textTop >= text.scrollTop && entry.textTop < text.scrollTop + text.clientHeight
}

// A selection only decides which text the annotations view is read against. The entries already
// stand at their targets on screen, so taking another text as the leading one moves nothing.
// Returns how to bring an entry's target into view, which makes its text lead.
export function useLeadFollowsSelection({ entriesById, rootOf, followLead, layoutReady }: Options) {
  const { selectedAnnotation, getScroller } = usePanel()

  // Scrolls the text of an entry until its target stands in the upper part of the view, and makes
  // that text the leading one - the annotations view follows it there.
  const scrollTextToEntry = (annotationId: string) => {
    const scroller = getScroller()
    const entry = entriesById.get(annotationId)
    const text = entry ? scroller.getText(entry.contentUrl) : null
    if (!entry || !text) return

    scroller.setLead(entry.contentUrl)
    const maxScrollTop = text.scrollHeight - text.clientHeight
    const top = Math.max(0, Math.min(entry.textTop - text.clientHeight * SYNC_SCROLL_THRESHOLD_TOP, maxScrollTop))
    if (Math.abs(top - text.scrollTop) < 1) {
      followLead()
      return
    }
    scrollProgrammatically(text, top)
  }

  // A selection whose entry is not in the column yet - made before its text had rendered its target,
  // as one from the config - waits for a layout that has it. Each selection is followed once: a
  // regrouping of the column scrolls nothing.
  const appliedSelectionRef = useRef<SelectedAnnotation | null>(null)
  useEffect(() => {
    if (!layoutReady) {
      appliedSelectionRef.current = null
      return
    }
    if (!selectedAnnotation?.annotation || appliedSelectionRef.current === selectedAnnotation) return
    const scroller = getScroller()
    const { origin, annotation, contentUrl } = selectedAnnotation

    // Selected in the annotations view or in a text: that text becomes the leading one - scrolled to
    // the target only if that is off screen by now, as when opening the annotations view narrowed the
    // text and its lines broke anew.
    const text = contentUrl ? scroller.getText(contentUrl) : null
    if ((origin === 'annotation' || origin === 'text') && text) {
      appliedSelectionRef.current = selectedAnnotation
      const entry = entriesById.get(rootOf(annotation.id) ?? annotation.id)
      if (entry && entry.contentUrl === contentUrl && !isInView(entry, text)) {
        scrollTextToEntry(entry.annotation.id)
        return
      }
      scroller.setLead(contentUrl)
      followLead()
      return
    }

    // From elsewhere - config, bookmark, cross reference: the text is scrolled to the target and
    // leads, so the annotations view follows it there. A child annotation goes to the annotation it hangs off.
    const rootId = rootOf(annotation.id) ?? annotation.id
    if (!entriesById.has(rootId)) return
    appliedSelectionRef.current = selectedAnnotation
    scrollTextToEntry(rootId)
  }, [selectedAnnotation, layoutReady, entriesById])

  return { scrollTextToEntry }
}
