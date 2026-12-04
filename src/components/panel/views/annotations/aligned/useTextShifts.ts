import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getTextShifts, shiftsChanged } from '@/utils/aligned-layout.ts'

// How long a text has to stay put against the leading one before the column groups anew for it -
// so a text being scrolled apart, by the user or the synopsis, regroups once and not on every frame.
const SHIFT_SETTLE_MS = 150

// Couples the annotations view with the texts while the aligned column is shown, and keeps the shifts
// the aligned items are grouped for: how far each text is scrolled past the leading one, as they were
// applied last. A text scrolled apart from the leading one regroups once it has come to rest; another
// text taking the lead regroups at once, in the same frame the annotations view takes up its
// scrollTop, so nothing moves on screen.
export function useTextShifts(textAnnotations: AlignedTextAnnotations[]) {
  const { getScroller } = usePanel()
  const [shifts, setShifts] = useState<Record<string, number>>({})
  const shiftsRef = useRef(shifts)
  const appliedLead = useRef<string | null>(null)

  useEffect(() => {
    const scroller = getScroller()
    scroller.startSync()
    return () => scroller.stopSync()
  }, [])

  // The leading text starts as the first visible one and falls back to it when it is hidden.
  useEffect(() => {
    const scroller = getScroller()
    const urls = textAnnotations.map((t) => t.contentUrl)
    const lead = scroller.getLead()
    if (!lead || !urls.includes(lead)) scroller.setLead(urls[0] ?? null)
  }, [textAnnotations])

  const readShifts = useCallback(() => {
    const scroller = getScroller()
    const scrollTops: Record<string, number> = {}
    textAnnotations.forEach(({ contentUrl }) => {
      const el = scroller.getText(contentUrl)
      if (el) scrollTops[contentUrl] = el.scrollTop
    })
    return getTextShifts(scrollTops, scroller.getLead())
  }, [textAnnotations])

  // Groups the aligned items for the current shifts. Says whether that changed anything.
  const applyShifts = useCallback(() => {
    appliedLead.current = getScroller().getLead()
    const next = readShifts()
    // any change regroups here - the threshold only decides whether a scroll is worth waiting for
    if (!shiftsChanged(shiftsRef.current, next, 0)) return false
    shiftsRef.current = next
    setShifts(next)
    return true
  }, [readShifts])

  useEffect(() => {
    const scroller = getScroller()
    const annotationsContainer = scroller.getAnnotations()
    const elements = [annotationsContainer, ...textAnnotations.map(({ contentUrl }) => scroller.getText(contentUrl))].filter(Boolean)
    let timer: ReturnType<typeof setTimeout> | undefined

    // The scroller's own listeners were added first, so the leading text is already up to date here.
    const onScroll = () => {
      clearTimeout(timer)
      if (scroller.getLead() !== appliedLead.current) {
        flushSync(applyShifts)
        return
      }
      if (!shiftsChanged(shiftsRef.current, readShifts())) return
      timer = setTimeout(applyShifts, SHIFT_SETTLE_MS)
    }

    elements.forEach((el) => el.addEventListener('scroll', onScroll, { passive: true }))
    applyShifts()

    return () => {
      elements.forEach((el) => el.removeEventListener('scroll', onScroll))
      clearTimeout(timer)
    }
  }, [textAnnotations, applyShifts, readShifts])

  // For a leading text set without scrolling it: the aligned items regroup for it, or - when that changes
  // nothing - the annotations view just takes up its scrollTop.
  const followLead = () => {
    if (!applyShifts()) getScroller().syncAnnotationsToLead()
  }

  return { shifts, followLead }
}
