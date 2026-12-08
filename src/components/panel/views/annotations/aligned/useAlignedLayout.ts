import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useAnnotations } from '@/contexts/AnnotationsContext.tsx'
import { getEntryKey, getItemHeight, layoutAligned, measureAligned } from '@/utils/aligned-layout.ts'
import { isProgrammaticScroll, observeWithChildren } from '@/utils/dom.ts'

interface Measurement {
  entries: AlignedEntry[]
  innerHeight: number
  // identifies the measurement, so one that changes nothing does not group again
  key: string
}

// The aligned items of the column and the scroll height it needs.
interface AlignedLayout {
  items: AlignedItem[]
  innerHeight: number
  // identifies the layout, so a grouping that changes nothing does not render again
  key: string
}

function getMeasurementKey(entries: AlignedEntry[], innerHeight: number) {
  return innerHeight + ';' + entries.map((e) => getEntryKey(e) + ':' + e.top).join(';')
}

function getLayoutKey(items: AlignedItem[], innerHeight: number) {
  return innerHeight + ';' + items.map((item) => item.y + ':' + item.members.map(getEntryKey).join(',')).join(';')
}

// Measures the targets of the visible texts and lays the aligned items out for them and the shifts.
// The targets are only measured again when the layout of a text or the annotations view changes; the
// aligned items are grouped again when the shifts change - never while the texts scroll together.
export function useAlignedLayout(textAnnotations: AlignedTextAnnotations[], shifts: Record<string, number>) {
  const { getScroller } = usePanel()
  const { setAlignmentLoading } = useAnnotations()
  const [measurement, setMeasurement] = useState<Measurement | null>(null)
  const frame = useRef(0)

  const measure = useCallback(() => {
    const scroller = getScroller()
    const annotationsContainer = scroller.getAnnotations()
    if (!annotationsContainer) return

    const texts = textAnnotations
      .map((t) => ({ ...t, container: scroller.getText(t.contentUrl) }))
      .filter((t) => t.container?.isConnected)

    const { entries, innerHeight } = measureAligned(texts, annotationsContainer)
    const key = getMeasurementKey(entries, innerHeight)

    setMeasurement((prev) => prev?.key === key ? prev : { entries, innerHeight, key })
    setAlignmentLoading(false)
  }, [textAnnotations])

  const scheduleMeasure = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(measure)
  }, [measure])

  // A resize is measured right in the observer's callback: the browser has laid the texts out anew
  // but not painted them yet, so the entries are committed into the same frame. Measured a frame
  // later, every frame of dragging a pane apart showed the reflowed text next to the entries of
  // the frame before.
  const measureNow = useCallback(() => {
    cancelAnimationFrame(frame.current)
    flushSync(measure)
  }, [measure])

  // Recompute on layout changes only: a text or the annotations view resized (panel or annotations width, text
  // content loaded, a view toggled), fonts loaded, the filters changed.
  useEffect(() => {
    const scroller = getScroller()
    const observer = new ResizeObserver(measureNow)

    const annotationsContainer = scroller.getAnnotations()
    if (annotationsContainer) observer.observe(annotationsContainer)

    textAnnotations.forEach(({ contentUrl }) => {
      const container = scroller.getText(contentUrl)
      if (container) observeWithChildren(observer, container)
    })

    document.fonts?.ready.then(scheduleMeasure)
    scheduleMeasure()

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [measureNow, scheduleMeasure, textAnnotations])

  // The aligned items for the measured targets and the shifts. The column is tall enough for the leading
  // text and for every aligned item - a text scrolled less than the leading one reaches further down.
  const layoutRef = useRef<AlignedLayout | null>(null)
  const layout = useMemo<AlignedLayout | null>(() => {
    if (!measurement) return null
    const items = layoutAligned(measurement.entries, { shifts })
    const last = items[items.length - 1]
    const innerHeight = Math.max(measurement.innerHeight, last ? last.y + getItemHeight(last) : 0)
    const key = getLayoutKey(items, innerHeight)
    if (layoutRef.current?.key !== key) layoutRef.current = { items, innerHeight, key }
    return layoutRef.current
  }, [measurement, shifts])

  // A new layout may have changed the annotations view's scroll range, and new shifts may stand for
  // another leading text, so it takes up the leading text's scrollTop again - in the same frame, so
  // the aligned items and the scrollTop change together - unless it is on its way there already.
  useLayoutEffect(() => {
    const annotationsContainer = getScroller().getAnnotations()
    if (!layout || !annotationsContainer || isProgrammaticScroll(annotationsContainer)) return
    getScroller().syncAnnotationsToLead()
  }, [layout, shifts])

  // The entries of the column by annotation id - what the detail overlay can show - and the aligned
  // item each of them stands in.
  const { entriesById, itemByAnnotation } = useMemo(() => {
    const entriesById = new Map<string, AlignedEntry>()
    const itemByAnnotation = new Map<string, AlignedItem>()
    layout?.items.forEach((item) => item.members.forEach((entry) => {
      entriesById.set(entry.annotation.id, entry)
      itemByAnnotation.set(entry.annotation.id, item)
    }))
    return { entriesById, itemByAnnotation }
  }, [layout])

  return { layout, entriesById, itemByAnnotation }
}
