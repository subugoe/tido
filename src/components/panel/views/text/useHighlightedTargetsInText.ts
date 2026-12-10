import { useEffect, useState } from 'react'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { getHighlightedSelectors, highlightKey } from '@/utils/bookmarking.ts'
import { addBookmarkedTargetStyle, findBookmarkedTargets, removeBookmarkedTargetStyle } from '@/utils/text.ts'
import { scrollProgrammatically } from '@/utils/dom.ts'
import { reportAnnotationError } from '@/utils/annotation-errors.ts'

const NO_TARGETS: string[] = []

// how long the text view is given to settle before it scrolls to the highlighted targets
const HIGHLIGHT_SCROLL_DELAY = 200

interface Props {
  // the key of the view showing the text
  viewKey: number
  // the url the text was loaded from
  contentUrl: string | null
  // the element holding the text once it is rendered
  renderedText: Element | null
  // whether the text is still loading - the targets are looked for once it is rendered
  loading: boolean
}

// The targets of the highlighted annotation of a bookmarked state in the text of a text view get the bookmarked
// style - as long as the highlighted map displays them in this text. Of the targets only those in this text count,
// the others belong to other texts, which highlight their own. Once styled, the upper most target is scrolled to the
// middle of the text view. How many elements are highlighted is reported to the panel, which shows the count of all
// its texts in the footer (see HighlightBadge).
export function useHighlightedTargetsInText({ viewKey, contentUrl, renderedText, loading }: Props) {
  const { highlightedMap, reportHighlightedTargetsCount } = usePanel()
  const [selectors, setSelectors] = useState<string[]>(NO_TARGETS)

  // the selectors of the targets in this text, once it is rendered (loading is false again, see TextViewContent)
  useEffect(() => {
    if (loading) {
      setSelectors(NO_TARGETS)
      return
    }

    const found = getHighlightedSelectors(highlightedMap, viewKey, contentUrl)
    setSelectors(found.length > 0 ? found : NO_TARGETS)
  }, [highlightedMap, viewKey, contentUrl, loading])

  // Gives the elements of the targets the bookmarked style and, after a short delay that lets the text view settle,
  // scrolls the upper most of them to the middle of the text. The cleanup removes the style again.
  useEffect(() => {
    if (!renderedText || selectors.length === 0) return
    const key = highlightKey({ viewKey, contentUrl })

    const elements = findBookmarkedTargets(renderedText, selectors, (selector) =>
      reportAnnotationError(contentUrl, 'styling', new Error(`Invalid selector of the highlighted annotation: ${selector}`), highlightedMap?.annotation))

    elements.forEach((el) => addBookmarkedTargetStyle(el))
    reportHighlightedTargetsCount(key, elements.length)

    const scrollTimeout = setTimeout(() => {
      const scrollContainer = renderedText.closest('[data-text-container]') as HTMLElement | null
      if (!scrollContainer || elements.length === 0) return

      const containerRect = scrollContainer.getBoundingClientRect()
      const upperMostRect = elements
        .map((el) => el.getBoundingClientRect())
        .reduce((upperMost, rect) => rect.top < upperMost.top ? rect : upperMost)
      // the middle of the target lands at the middle of the text view
      const offset = upperMostRect.top - containerRect.top - (containerRect.height - upperMostRect.height) / 2
      scrollProgrammatically(scrollContainer, scrollContainer.scrollTop + offset)
    }, HIGHLIGHT_SCROLL_DELAY)

    return () => {
      clearTimeout(scrollTimeout)
      elements.forEach((el) => removeBookmarkedTargetStyle(el))
      reportHighlightedTargetsCount(key, 0)
    }
  }, [selectors, renderedText])
}
