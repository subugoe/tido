import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react'
import { apiRequest } from '@/utils/api.ts'
import { sanitize } from '@/utils/text-sanitize.ts'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { useErrorBoundary } from 'react-error-boundary'
import { logError } from '@/utils/custom-error.ts'
import { chooseContentType, textSources } from '@/utils/panel-views.ts'

type State = {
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
  // The selectors of the targets the highlighted annotation of the panel (given whole by a bookmarked state) has
  // in each text of the view, by its content url. Kept here, and not in the text, so they outlive switching the
  // content type: a highlight the user removed stays removed when the text is shown again. A text without an
  // entry has not been looked at yet - its annotations layer sets the entry once it has the text.
  highlightedTargetsBySource: {[contentUrl: string]: string[]}
  setHighlightedTargets: (contentUrl: string, selectors: string[]) => void
  // empties the highlighted targets of the text shown, for good
  removeHighlightedTargets: () => void
  // whether the text shown has highlighted targets - the badge and the button that removes them are shown
  showRemoveTemporaryHighlightButton: boolean
  // how many elements of the text the temporary highlight marks - a selector can match several, or none
  highlightedTargetsCount: number
  setHighlightedTargetsCount: (value: number) => void
}

const TextViewContext = createContext<State>(null)

interface HighlightedTargetsState {
  // the highlighted annotation the entries were made for
  annotation: Annotation | null
  bySource: {[contentUrl: string]: string[]}
}

const NO_HIGHLIGHTED_TARGETS: {[contentUrl: string]: string[]} = {}

export const TextViewProvider = ({
  viewKey,
  visible,
  children
}: {
  viewKey: number
  visible: boolean
  children: ReactNode
}) => {
  const { panelState, loading: loadingPanel, usePanelTranslation, updatePanel, annotationsError, highlightedAnnotation } = usePanel()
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
  // The entries belong to the highlighted annotation they were made for - a new one (a new bookmark) starts over,
  // and with none (the panel went to another item) there are no highlighted targets at all.
  const [highlighted, setHighlighted] = useState<HighlightedTargetsState>({ annotation: null, bySource: {} })
  const highlightedAnnotationRef = useRef(highlightedAnnotation)
  highlightedAnnotationRef.current = highlightedAnnotation
  const highlightedTargetsBySource = highlightedAnnotation && highlighted.annotation === highlightedAnnotation
    ? highlighted.bySource
    : NO_HIGHLIGHTED_TARGETS

  const setHighlightedTargets = useCallback((contentUrl: string, selectors: string[]) => {
    const annotation = highlightedAnnotationRef.current
    if (!annotation || !contentUrl) return
    setHighlighted(prev => ({
      annotation,
      bySource: { ...(prev.annotation === annotation ? prev.bySource : {}), [contentUrl]: selectors }
    }))
  }, [])

  const removeHighlightedTargets = useCallback(() => {
    setHighlightedTargets(contentRef.current.url, [])
  }, [setHighlightedTargets])

  const showRemoveTemporaryHighlightButton = (highlightedTargetsBySource[activeContentUrl]?.length ?? 0) > 0
  const [highlightedTargetsCount, setHighlightedTargetsCount] = useState(0)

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
    updatePanel({ panelViews: chooseContentType(panelState.panelViews, viewKey, type) })
  }

  return (
    <TextViewContext.Provider value={{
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
      highlightedTargetsBySource,
      setHighlightedTargets,
      removeHighlightedTargets,
      showRemoveTemporaryHighlightButton,
      highlightedTargetsCount,
      setHighlightedTargetsCount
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
