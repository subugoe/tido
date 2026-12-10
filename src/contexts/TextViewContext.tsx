import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react'
import { apiRequest } from '@/utils/api.ts'
import { sanitize } from '@/utils/text-sanitize.ts'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useErrorBoundary } from 'react-error-boundary'
import { logError } from '@/utils/custom-error.ts'
import { chooseContentType, textSources } from '@/utils/panel-views.ts'
import { useHighlightedTargetsInText } from '@/components/panel/views/text/useHighlightedTargetsInText.ts'

type State = {
  // the key of the view in the panel
  viewKey: number
  // translation keys of the problems found for this text, each one listed once
  textWarnings: string[]
  addTextWarning: (key: string) => void
  removeTextWarning: (key: string) => void
  clearTextWarnings: () => void
  contentTypes: string[]
  // the configured content types of a view that offers none of them on this item, otherwise empty
  missingContentTypes: string[]
  activeContentType: string
  // whether the header names the content type and offers to switch it: the view's showContentTypesToggle
  showContentTypesToggle: boolean
  // whether the view shows its header at all: the view's showHeader
  showHeader: boolean
  // the url the current text was loaded from - always set together with text, so both describe the same content
  activeContentUrl: string
  setActiveContentType: (contentType: string) => void
  label: string
  text: string
  loadingText: boolean
  setLoadingText: (value: boolean) => void
  visible: boolean
  // the element holding the rendered text - set by the renderer once the text is in the document
  setRenderedText: (text: Element) => void
}

const TextViewContext = createContext<State>(null)

export const TextViewProvider = ({
  viewKey,
  visible,
  children
}: {
  viewKey: number
  visible: boolean
  children: ReactNode
}) => {
  const {
    panelState,
    loading: loadingPanel,
    usePanelTranslation,
    updatePanel,
    annotationsError,
    hideHighlight
  } = usePanel()
  const view = panelState.panelViews.find(v => v.key === viewKey)
  const { activeContentType, label } = view ?? {}
  const showContentTypesToggle = view?.showContentTypesToggle ?? true
  const showHeader = view?.showHeader ?? true
  const contentTypes = useMemo(() => view?.contentTypes ?? [], [view?.contentTypes])
  // A view restricted to content types the item does not offer shows a notice instead of a text
  const missingContentTypes = useMemo(
    () => loadingPanel ? [] : view?.missingContentTypes ?? [],
    [loadingPanel, view?.missingContentTypes]
  )
  const hasMissingContentTypes = missingContentTypes.length > 0
  const { showBoundary } = useErrorBoundary()
  const { t } = usePanelTranslation()

  const [textWarnings, setTextWarnings] = useState<string[]>([])

  // Stable, so effects and listeners that hold on to them do not have to be rebound. Adding a
  // warning that is already listed keeps the state as is - the same problem found again (e.g. on
  // every hover) neither re-renders nor brings back a warning the visitor has not dismissed.
  const addTextWarning = useCallback((key: string) => {
    setTextWarnings(current => current.includes(key) ? current : [...current, key])
  }, [])

  const removeTextWarning = useCallback((key: string) => {
    setTextWarnings(current => current.includes(key) ? current.filter(k => k !== key) : current)
  }, [])

  const clearTextWarnings = useCallback(() => setTextWarnings([]), [])
  // const [matchedAnnotationsMap, setMatchedAnnotationsMap] = useState<MatchedAnnotationsMap>(null)
  // The loaded text and the url it was loaded from, kept in one state so they always change together:
  // a renderer never gets the url of a new text with the html of the previous one, or the other way round.
  const [content, setContent] = useState<{ url: string | null, text: string }>({ url: null, text: '' })
  const contentRef = useRef(content)
  contentRef.current = content
  const { url: activeContentUrl, text } = content
  const [loadingText, setLoadingText] = useState(false)
  const [renderedText, setRenderedText] = useState<Element | null>(null)
  // the targets of the highlighted annotation of a bookmarked state in the text
  useHighlightedTargetsInText({ viewKey, contentUrl: activeContentUrl, renderedText, loading: loadingText })

  // The content url of the active item for the active content type. Depending on this value (instead
  // of only on the panel loading state) makes the text reload whenever the item actually changes -
  // the loading flag alone can miss a transition when two navigations overlap.
  const contentUrl = useMemo(
    () => panelState ? textSources(panelState).find(source => source.viewKey === viewKey)?.contentUrl : undefined,
    [panelState, viewKey]
  )

  useEffect(() => {
    // Ignore responses of outdated requests: when the content url changes while a fetch is still in
    // flight, its late response must not overwrite the text of the newer one.
    let stale = false

    async function updateText(url: string) {
      clearTextWarnings()
      try {
        const response = await apiRequest<string>(url)
        if (stale) return
        const { output, removed } = sanitize(response)

        // Normally the loading is set to false when a text has finished rendering in TextRenderer.
        // When the same text is loaded again from the same url it won't rerender, so the loading
        // would stay true. This is a fix for that.
        const current = contentRef.current
        if (current.url === url && current.text === output) setLoadingText(false)
        else setContent({ url, text: output })

        if (removed.length > 0) {
          addTextWarning('text_not_displayed_correctly')
          console.error('Removed HTML elements during text sanitization: ', removed)
        }
      } catch (e) {
        if (stale) return
        showBoundary(e)
        logError(e, t)
      }
    }

    if (hasMissingContentTypes) {
      clearTextWarnings()
      setContent({ url: null, text: '' })
      setLoadingText(false)
      return () => { stale = true }
    }

    if (loadingPanel || !panelState || !activeContentType) {
      setLoadingText(true)
      return () => { stale = true }
    }

    if (!contentUrl) {
      showBoundary(t('no_content_found'))
      return () => { stale = true }
    }

    updateText(contentUrl)

    return () => { stale = true }

  }, [loadingPanel, activeContentType, contentUrl, hasMissingContentTypes])

  // The text is shown without annotations when they could not be loaded - the annotations view shows the
  // error itself, this tells a visitor who has it closed. Listed again with every new text, as
  // loading one clears the warnings of the previous.
  useEffect(() => {
    if (annotationsError) addTextWarning('annotations_loading_error')
  }, [annotationsError, text, addTextWarning])

  // A choice of the user: it becomes the preferred content type of the view, kept on every following item
  function setActiveContentType(type: string) {
    // the text switched away from no longer shows the highlight - the new text shows its own once it is rendered
    if (type !== activeContentType && activeContentUrl) hideHighlight([{ viewKey, contentUrl: activeContentUrl }])
    updatePanel({ panelViews: chooseContentType(panelState.panelViews, viewKey, type) })
  }

  return (
    <TextViewContext.Provider value={{
      viewKey,
      textWarnings,
      addTextWarning,
      removeTextWarning,
      clearTextWarnings,
      contentTypes,
      missingContentTypes,
      activeContentType,
      showContentTypesToggle,
      showHeader,
      activeContentUrl,
      setActiveContentType,
      label,
      text,
      loadingText,
      setLoadingText,
      visible,
      setRenderedText
    }}>
      {children}
    </TextViewContext.Provider>
  )
}

export const useTextView = () => {
  const context = useContext(TextViewContext)

  if (context === undefined)
    throw new Error('useText must be used within a TextViewProvider')

  return context
}
