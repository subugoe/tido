import { FC, useEffect, useRef } from 'react'
import TextRenderer from '@/components/panel/renderers/text/TextRenderer.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import Loading from '@/components/ui/loading.tsx'
import TextViewHeader from '@/components/panel/views/text/TextViewHeader.tsx'
import TextViewWarning from '@/components/panel/views/text/TextViewWarning.tsx'
import { useTextView } from '@/contexts/TextViewContext.tsx'
import MissingContentTypes from '@/components/panel/views/text/MissingContentTypes.tsx'

const TextViewContent: FC = () => {
  const { panelState, getScroller } = usePanel()
  const { activeContentUrl, loadingText, setLoadingText, setRenderedText, missingContentTypes } = useTextView()
  const scrollContainer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const url = activeContentUrl
    if (!scrollContainer.current || !url) return
    const scroller = getScroller()
    scroller.setText(url, scrollContainer.current)
    scroller.startText(url)
    return () => scroller.stopText(url)
  }, [scrollContainer.current, activeContentUrl])

  // A new item starts at the top left of its text, also when the previous one was left scrolled
  // down and off to the side.
  useEffect(() => {
    if (!scrollContainer.current) return
    scrollContainer.current.scrollTop = 0
    scrollContainer.current.scrollLeft = 0
  }, [panelState.item])

  function onReady(text: Element) {
    setRenderedText(text)
    setLoadingText(false)
  }

  // The header stays while the text loads, like in the image and annotations views: the view keeps its
  // label and toolbar (e.g. the content type just chosen) and does not jump once the text is there.
  return <>
    <TextViewHeader />
    <div className="relative flex flex-col flex-1 min-h-0 w-full">
      { missingContentTypes.length > 0 && <MissingContentTypes /> }
      {/* the text scrolls below the header */}
      <div data-text-container ref={scrollContainer} hidden={missingContentTypes.length > 0} tabIndex={-1}
        className="flex-1 min-h-0 w-full overflow-auto [overflow-anchor:none] px-3 focus:outline-none">
        <TextRenderer onReady={onReady} />
      </div>
      <div data-text-warning className="absolute w-full bottom-0 z-10 flex flex-col items-center justify-center">
        <TextViewWarning />
      </div>
      { loadingText && <div data-cy="text-loading" className="absolute z-10 bg-background left-0 top-0 w-full h-full">
        <Loading />
      </div> }
    </div>
  </>
}

export default TextViewContent
