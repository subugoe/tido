import { getAnnotationTargets } from '@/utils/annotation-data.ts'
import { getSelectorValue, getSource } from '@/utils/annotations.ts'
import { queryTargetElements } from '@/utils/dom.ts'

// The layout of the aligned annotations view: every annotation of the panel's visible texts in one
// column, each entry at the height its target has on screen. Positions are measured in the
// coordinate system of the target's own text (its top within the scrolled content), so they do not
// depend on how far a text is scrolled and are only measured again when the layout of a text or the
// annotations view changes. The column follows the leading text; a text scrolled apart from it - by
// the user or the synopsis - has its entries moved by that distance (its shift). The aligned items are
// grouped again when a shift changes, from the measured positions without measuring - scrolling the
// texts together and selecting change nothing.

// Height of an entry, of a group and the gap below each - an entry and a group are equally tall. The
// group height also caps the span of a group: it takes only the targets within its own height, so a
// dense passage becomes several groups.
export const ALIGNED_ENTRY_HEIGHT = 36
export const ALIGNED_GROUP_HEIGHT = 36
export const ALIGNED_ITEM_GAP = 4

interface AlignedLayoutOptions {
  entryHeight?: number
  groupHeight?: number
  gap?: number
  // How far each text is scrolled past the leading one (its scrollTop minus the leading text's),
  // by content url - see getTextShifts. A text missing here counts as scrolled along with it.
  shifts?: Record<string, number>
}

// Where an entry stands in the column: at the height its target has on screen while the column
// follows the leading text - the top of the target in its own text, moved by how far that text is
// scrolled past the leading one.
export function getEntryY(entry: Pick<AlignedEntry, 'top' | 'contentUrl'>, shifts?: Record<string, number>): number {
  return entry.top - (shifts?.[entry.contentUrl] ?? 0)
}

// The amount a shift has to change by before the column regroups - smaller ones are rounding and
// the frame a text lags behind while it is scrolled along.
const SHIFT_THRESHOLD = 4

// How far each text is scrolled past the leading text, by content url. The leading text itself is
// at 0 - the column takes its scrollTop, so its entries stand at their targets anyway.
export function getTextShifts(textScrollTops: Record<string, number>, leadUrl: string | null): Record<string, number> {
  const leadScrollTop = leadUrl ? textScrollTops[leadUrl] : undefined
  const shifts: Record<string, number> = {}
  Object.entries(textScrollTops).forEach(([contentUrl, scrollTop]) => {
    shifts[contentUrl] = leadScrollTop === undefined ? 0 : Math.round(scrollTop - leadScrollTop)
  })
  return shifts
}

// Whether the column has to regroup for the new shifts: a text moved against the leading one by
// more than the threshold, or the texts changed.
export function shiftsChanged(prev: Record<string, number>, next: Record<string, number>, threshold = SHIFT_THRESHOLD): boolean {
  const urls = new Set([...Object.keys(prev), ...Object.keys(next)])
  for (const url of urls) {
    if (!(url in prev) || !(url in next)) return true
    if (Math.abs(prev[url] - next[url]) > threshold) return true
  }
  return false
}

// Whether an aligned item is a group of entries rather than a single one.
export function isGroupItem(item: Pick<AlignedItem, 'members'>): boolean {
  return item.members.length > 1
}

// The ids of the annotations an aligned item stands for, in column order.
export function getMemberIds(item: Pick<AlignedItem, 'members'>): string[] {
  return item.members.map((entry) => entry.annotation.id)
}

// The height an aligned item takes in the column - the group height for a group, the entry height for a single entry.
export function getItemHeight(item: Pick<AlignedItem, 'members'>, entryHeight = ALIGNED_ENTRY_HEIGHT, groupHeight = ALIGNED_GROUP_HEIGHT): number {
  return isGroupItem(item) ? groupHeight : entryHeight
}

export function getEntryKey(entry: Pick<AlignedEntry, 'contentUrl' | 'annotation'>): string {
  return `${entry.contentUrl}|${entry.annotation.id}`
}

// Sorts the entries by the height of their target on screen (see getEntryY) - by text order on a
// tie - and stacks them into aligned items. An entry that would have to be pushed below its target becomes a
// member of the aligned item above - an entry stands either exactly at its target or in the group above
// it. An aligned item that becomes a group grows to the group height, and with it the area whose targets
// join it - the group covers the targets it collects. Targets above the start of the column - a text
// scrolled further than the leading one - gather in the aligned item at its top.
export function layoutAligned(entries: AlignedEntry[], options: AlignedLayoutOptions = {}): AlignedItem[] {
  const entryHeight = options.entryHeight ?? ALIGNED_ENTRY_HEIGHT
  const groupHeight = options.groupHeight ?? ALIGNED_GROUP_HEIGHT
  const gap = options.gap ?? ALIGNED_ITEM_GAP
  const { shifts } = options

  const positioned = entries.map((entry) => ({ entry, top: getEntryY(entry, shifts) }))
  positioned.sort((a, b) => (a.top - b.top) || (a.entry.textIndex - b.entry.textIndex))

  const items: AlignedItem[] = []
  let bottom = 0

  positioned.forEach(({ entry, top }) => {
    const y = Math.max(top, bottom)
    const previous = items[items.length - 1]

    if (previous && y > top) {
      previous.members.push(entry)
      bottom = previous.y + getItemHeight(previous, entryHeight, groupHeight) + gap
      return
    }

    items.push({ id: getEntryKey(entry), y, members: [entry] })
    bottom = y + entryHeight + gap
  })

  return items
}

interface AlignedText {
  contentUrl: string
  container: HTMLElement
  annotations: Annotation[]
}

interface AlignedMeasurement {
  entries: AlignedEntry[]
  // the scroll height the annotations view needs so it can follow every text to its end
  innerHeight: number
}

// The elements the annotation targets in this text. A selector may match several elements - a
// passage spanning paragraphs - and all of them belong to the target.
function getTargetElements(annotation: Annotation, contentUrl: string, container: HTMLElement): Element[] {
  return getAnnotationTargets(annotation)
    .filter((target) => getSource(target).id === contentUrl)
    .flatMap((target) => {
      const selector = getSelectorValue(target)
      return selector ? queryTargetElements(container, selector) : []
    })
}

// Measures the targets of every text against the annotations view. A target's position is its top within
// the scrolled content of its text, shifted by how far the text's viewport starts below the
// annotations view's - so with its scrollTop equal to the text's scrollTop the entry and its target
// stand at the same height on screen.
export function measureAligned(texts: AlignedText[], annotationsView: HTMLElement): AlignedMeasurement {
  const viewTop = annotationsView.getBoundingClientRect().top
  const entries: AlignedEntry[] = []
  let innerHeight = 0

  texts.forEach(({ contentUrl, container, annotations }, textIndex) => {
    const containerTop = container.getBoundingClientRect().top
    const offset = containerTop - viewTop
    const toText = (viewportY: number) => viewportY - containerTop + container.scrollTop
    const toView = (viewportY: number) => toText(viewportY) + offset

    innerHeight = Math.max(innerHeight, container.scrollHeight + offset)

    annotations.forEach((annotation) => {
      const elements = getTargetElements(annotation, contentUrl, container)
      if (elements.length === 0) return

      let top = Infinity
      let bottom = -Infinity
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect()
        top = Math.min(top, rect.top)
        bottom = Math.max(bottom, rect.bottom)
      })

      entries.push({ annotation, contentUrl, textIndex, top: toView(top), bottom: toView(bottom), textTop: toText(top) })
    })
  })

  return { entries, innerHeight }
}
