import React, { ReactNode, createContext, useContext, useState, FC, useCallback, useEffect, useMemo, useRef, SetStateAction, Dispatch } from 'react'
import { usePanelStore } from '@/store/PanelStore.tsx'
import { useDataStore } from '@/store/DataStore.tsx'

import { getAnnotationPage, getFirstItem, getFirstManifest } from '@/utils/api.ts'
import { isNewManifest } from '@/utils/panel.ts'
import { configureViews, hasAnnotations, resolveViews, showAnnotations, visibleTextSources } from '@/utils/panel-views.ts'
import { getAssets } from '@/utils/support-styling.ts'
import { PanelResizer } from '@/utils/panel-resizer.ts'
import { FilterNodeWithSelection, HighlightedMap, PanelConfig, SelectedAnnotation, ViewText } from '@/types'
import { createHighlightedMap, getHighlightedAnnotationIds, hideHighlightIn } from '@/utils/bookmarking.ts'
import { useTranslation, UseTranslationResponse } from 'react-i18next'
import { getCollectionSlug } from '@/utils/tree.ts'
import { setColors } from '@/utils/witness-colors.ts'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { resolvePanelResources } from '@/utils/panel-resolve.ts'
import { Scroller } from '@/utils/scroller.ts'
import { CustomError, logError } from '@/utils/custom-error.ts'
import { getActiveAnnotationTypes, initConfiguredFilters, sameTargets, updateMatchedMaps } from '@/utils/panel-state.ts'
import { useSynopsisStore } from '@/store/SynopsisStore.tsx'
import { useAnnotationsPending, useFilteredAnnotations } from '@/contexts/AnnotationsContext.tsx'
import { getPageAnnotations, getPageWitnesses } from '@/utils/annotation-data.ts'

const PanelContext = createContext<PanelContextType | undefined>(undefined)

export interface PanelContextType {
  panelId: string
  panelState: PanelState | null
  loading: boolean
  updatePanel: (data: Partial<PanelState>) => void
  // shows the annotations view, together with the given changes
  openAnnotations: (data?: Partial<PanelState>) => void
  remove: () => void
  // The outermost element of this panel - the one that goes fullscreen, and the one portalled content
  // (popovers, dropdowns, tooltips) must render into, since only the fullscreen element gets painted.
  panelRootRef: React.RefObject<HTMLDivElement>
  isFullscreen: boolean
  enterFullscreen: () => void
  resizer: PanelResizer
  initResizer: (el: HTMLElement, initialWidth?: number | string) => void
  hoveredAnnotation: string | null
  setHoveredAnnotation: (value: string | null) => void,
  annotationFilters: FilterNodeWithSelection[],
  setAnnotationFilters:  Dispatch<SetStateAction<FilterNodeWithSelection[]>>,
  selectedAnnotationTypes: AnnotationTypesDict | null,
  setSelectedAnnotationTypes: Dispatch<SetStateAction<AnnotationTypesDict | null>>,
  // The types the renderers actually filter with - selectedAnnotationTypes with configured filters,
  // dynamicAnnotationTypes otherwise. Derived, never set directly.
  activeAnnotationTypes: AnnotationTypesDict | null,
  // Every annotation type the panel has come across so far, with its selection state. Aggregated: item
  // navigation extends the list with newly discovered types instead of replacing it, so a type the user
  // deselected keeps that state when a later item contains it again.
  dynamicAnnotationTypes: DynamicAnnotationType[],
  setDynamicAnnotationTypes: Dispatch<SetStateAction<DynamicAnnotationType[]>>,
  setError : (error: CustomError | null) => void,
  annotations: Annotation[] | null,
  selectedAnnotation: SelectedAnnotation | null,
  setSelectedAnnotation: (value: SelectedAnnotation | null) => void
  // An annotation given whole by a bookmarked state, and per content url whether its targets are highlighted
  // there: each text highlights its targets in it and scrolls to them
  highlightedMap: HighlightedMap | null
  // The texts of the content urls no longer show the highlight: switching the content type of a text view and
  // switching text views off in the panel header. Hiding it in any text also takes the highlighted annotation off
  // the panel state, so the share link no longer gives it.
  hideHighlight: (texts: ViewText[]) => void
  // Removes the highlight from all texts and annotations of the panel: the "x" of the highlight badge in the footer
  clearHighlight: () => void
  // how many elements the highlight marks in all texts and annotation bodies of the panel - the sum of the counts
  // they report
  highlightedTargetsCount: number
  // A text view or an annotation body reports how many of its elements the highlight marks - 0 once it no longer
  // shows it. The key tells them apart: highlightKey for a text, the annotation id for a body (see
  // annotationHighlightKey), so an annotation shown twice is counted once.
  reportHighlightedTargetsCount: (key: string, count: number) => void
  showTextOptions: boolean,
  setShowTextOptions: (value: boolean) => void,
  usePanelTranslation: () =>  UseTranslationResponse<'common', undefined>
  witnesses: WitnessWithColor[]
  selectedWitnesses: WitnessWithColor[]
  setSelectedWitnesses: (witnesses: WitnessWithColor[]) => void
  init: (config: PanelConfig) => void,
  annotationsMode: AnnotationsMode,
  setAnnotationsMode: (mode: AnnotationsMode) => void,
  getScroller: () => Scroller,
  error: CustomError | null,
  annotationsError: CustomError | null,
  annotationsLoading: boolean
  matchedAnnotationsMaps: {[contentUrl: string]: MatchedAnnotationsMap}
  updateMatchedAnnotationsMap: (contentUrl: string, map: MatchedAnnotationsMap) => void
  // Filtered annotations of the visible text views, in panelViews order. Computed by useFilteredAnnotations
  // (AnnotationsContext), read by the annotations view list and the header badge.
  filteredAnnotations: Annotation[]
  // True while filteredAnnotations is not final yet, e.g. after navigating until the new text is matched
  annotationsPending: boolean
  // Discovered annotation types keyed per text (contentUrl), used only when no annotation filters are
  // configured. The flat annotationFilters list is derived from these entries.
  annotationTypesBySource: {[contentUrl: string]: FilterNodeWithSelection[]}
  updateAnnotationTypesBySource: (contentUrl: string, types: FilterNodeWithSelection[]) => void
  // sync target elements per content url (source). Unordered - PanelContent aggregates the entries in
  // panelViews order.
  syncedTargetsMap: {[contentUrl: string]: HTMLElement[]}
  addSyncedTargets: (targets: HTMLElement[], source: string) => void
  // the sync targets aggregated across the visible text views (in panelViews order)
  syncedTargets: HTMLElement[]
  setSyncedTargets: (targets: HTMLElement[]) => void
}

interface PanelProviderProps {
  children?: ReactNode
  panelId: string,
  onLoaded?: () => void,
}

const PanelProvider: FC<PanelProviderProps> = ({ children, panelId, onLoaded }) => {
  const tidoConfig = useConfig()
  const { annotations: annotationsConfig } = tidoConfig

  const panelRootRef = useRef<HTMLDivElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const [loading, setLoading] = useState(true)
  const [resizer, setResizer] = useState<PanelResizer | null>(null)

  // without this listener isFullscreen would stay true while the panel is no longer fullscreen.
  useEffect(() => {
    const handler = () => setIsFullscreen(document.fullscreenElement === panelRootRef.current)
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  function enterFullscreen() {
    panelRootRef.current?.requestFullscreen()
  }

  const [hoveredAnnotation, setHoveredAnnotation] = useState(null)
  const [matchedAnnotationsMaps, setMatchedAnnotationsMaps] = useState<{[contentUrl: string]: MatchedAnnotationsMap}>({})
  const [annotationTypesBySource, setAnnotationTypesBySource] = useState<{[contentUrl: string]: FilterNodeWithSelection[]}>({})
  const [annotationFilters, setAnnotationFilters] = useState<FilterNodeWithSelection[]>( null)
  const [selectedAnnotationTypes, setSelectedAnnotationTypes] = useState<AnnotationTypesDict | null>(null)
  const [dynamicAnnotationTypes, setDynamicAnnotationTypes] = useState<DynamicAnnotationType[]>([])
  const [showTextOptions, setShowTextOptions] = useState(false)
  const [annotations, setAnnotations] = useState<Annotation[] | null>(null)
  const [highlightedMap, setHighlightedMap] = useState<HighlightedMap | null>(null)
  // the highlighted elements per text and annotation body, by their key (see reportHighlightedTargetsCount)
  const [highlightedTargetsCounts, setHighlightedTargetsCounts] = useState<{[key: string]: number}>({})
  const [witnesses, setWitnesses] = useState<WitnessWithColor[]>([])
  const [selectedWitnesses, setSelectedWitnesses] = useState<WitnessWithColor[]>([])
  const [annotationsMode, setAnnotationsMode] = useState<AnnotationsMode>(annotationsConfig.singleMode ?? annotationsConfig.defaultMode)
  const [error, setError] = useState<CustomError>(null)
  const [annotationsError, setAnnotationsError] = useState<CustomError>(null)
  const scroller = useRef<Scroller>(null)
  const [annotationsLoading, setAnnotationsLoading] = useState(false)

  const [syncedTargetsMap, setSyncedTargetsMap] = useState<{[contentUrl: string]: HTMLElement[]}>({})
  const [syncedTargets, setSyncedTargets] = useState<HTMLElement[]>([])

  const { t } = useTranslation()

  const getCollection = useDataStore(state => state.initCollection)
  const getManifest = useDataStore(state => state.initManifest)
  const getItem = useDataStore(state => state.initItem)
  const panelState = usePanelStore(state => state.getPanel(panelId))

  const filteredAnnotations = useFilteredAnnotations(
    matchedAnnotationsMaps,
    panelState?.panelViews,
    panelState?.item,
    annotationsConfig?.tooltipTypes
  )

  const annotationsPending = useAnnotationsPending(
    matchedAnnotationsMaps,
    panelState?.panelViews,
    panelState?.item,
    loading,
    annotationsError
  )

  const hideHighlight = useCallback((texts: ViewText[]) => {
    // only when one of the texts shows the highlight - else nothing is hidden
    if (!highlightedMap || hideHighlightIn(highlightedMap, texts) === highlightedMap) return
    setHighlightedMap(previous => hideHighlightIn(previous, texts))
    usePanelStore.getState().updatePanel(panelId, { highlightedAnnotation: null })
  }, [highlightedMap, panelId])

  const clearHighlight = useCallback(() => {
    setHighlightedMap(null)
    usePanelStore.getState().updatePanel(panelId, { highlightedAnnotation: null })
  }, [panelId])

  const reportHighlightedTargetsCount = useCallback((key: string, count: number) => {
    setHighlightedTargetsCounts(previous => {
      if ((previous[key] ?? 0) === count) return previous
      const counts = { ...previous }
      if (count > 0) counts[key] = count
      else delete counts[key]
      return counts
    })
  }, [])

  const highlightedTargetsCount = useMemo(
    () => Object.values(highlightedTargetsCounts).reduce((sum, count) => sum + count, 0),
    [highlightedTargetsCounts]
  )

  function usePanelTranslation(): UseTranslationResponse<'common', never> {
    const ns = panelState?.collectionId ? getCollectionSlug(panelState.collectionId) : 'common'
    return useTranslation(ns)
  }

  async function init(config: PanelConfig) {
    setLoading(true)
    setAnnotationsLoading(true)
    setError(null)
    setAnnotationsError(null)
    setMatchedAnnotationsMaps({})
    setSyncedTargetsMap({})
    setSyncedTargets([])
    setSelectedAnnotation(null)
    // set again once the views of the item are known
    setHighlightedMap(null)
    updatePanel({ highlightedAnnotation: null })

    if (!annotationsConfig.filters) {
      // Clear the per-text discovered types so a new item starts from a clean slate; the visible filter
      // list is derived from these in MultipleRootFilter.
      setAnnotationTypesBySource({})
    }

    try {
      // 1.-3. Work out the collection, manifest and item to show, loading what the config leaves out
      const resolved = await resolvePanelResources(config, {
        getItem, getManifest, getCollection, getFirstManifest, getFirstItem
      })

      if ('error' in resolved) {
        setError(resolved.error)
        return
      }

      const { item, manifest, collection } = resolved
      const { assets } = manifest

      if (assets && assets.length > 0 && isNewManifest(manifest)) {
        // Assets can be loaded for a new manifest
        await getAssets(assets)
      }

      // 4. We discover the "views" config, local first: the views of the panel config (key "views") when
      // given, else the global config (root key "panelViews"). On every item each view is resolved from this
      // configuration - the views of the previous item only hand over what the user changed (see resolveViews).
      // The navigation only hands over where to go, so without views in the given config the panel keeps
      // the views it was opened with.
      const configuredViews = configureViews(tidoConfig, {
        views: config.views ?? panelState.config?.views,
        viewsWidthRatio: config.viewsWidthRatio ?? panelState.config?.viewsWidthRatio,
        hideEmptyViews: config.hideEmptyViews ?? panelState.config?.hideEmptyViews,
      })
      const resultPanelViews = resolveViews({
        ...configuredViews,
        item,
        previous: panelState.panelViews,
      })

      // 5. We update the panel state with the data.
      updatePanel({
        collectionId: collection?.id ?? null,
        manifest,
        item,
        panelViews: resultPanelViews,
      })

      // Only the config of a bookmarked state has the highlighted annotation: the texts shown now - each one in its
      // view - show its highlight when it targets them. Any other config - the next or previous item, another
      // manifest - leaves the panel without one.
      if (config.highlightedAnnotation) {
        const shownTexts = visibleTextSources({ panelViews: resultPanelViews, item })
          .map(({ viewKey, contentUrl }) => ({ viewKey, contentUrl }))
        setHighlightedMap(createHighlightedMap(config.highlightedAnnotation, shownTexts))
        // the panel state holds the highlighted annotation for the share link (see createContentState)
        updatePanel({ highlightedAnnotation: config.highlightedAnnotation })
      }

      if (!hasAnnotations(resultPanelViews)) {
        // 6. A panel without an annotations view has no annotations: nothing is loaded, highlighted or selected
        setAnnotations(null)
        setAnnotationsLoading(false)
      } else if (item.annotationCollection) {
        // 6. Retrieve annotation data
        // Get an array of annotations and set up the witnesses
        // Update annotations data separately for progressive loading (still show text if annotations are broken)

        try {
          const page = await getAnnotationPage(item.annotationCollection)
          const annotations = getPageAnnotations(page)
          const witnesses = getPageWitnesses(page)

          if (witnesses.length > 0) {
            const witnessesWithColor = setColors(witnesses)
            setWitnesses(witnessesWithColor)
            setSelectedWitnesses(witnessesWithColor)
          }

          setAnnotations(annotations)
          if (config.selectedAnnotationId) {
            openAnnotations({ selectedAnnotation: {
              annotation: annotations.find(a => a.id === config.selectedAnnotationId) ?? null,
              origin: 'config'
            } })
          } else if (config.highlightedAnnotation) {
            // The highlighted annotation of a bookmarked state can target the body of an annotation of the item: that
            // annotation is selected - the first one of the item when it targets several - and its target in the
            // body is highlighted (see GenericTextRenderer)
            const referenced = getHighlightedAnnotationIds(config.highlightedAnnotation)
              .map(id => annotations.find(a => a.id === id))
              .find(Boolean)
            if (referenced) openAnnotations({ selectedAnnotation: { annotation: referenced, origin: 'bookmarking' } })
          }
        } catch (e) {
          logError(e, t)
          setAnnotationsError(e)
        } finally {
          setTimeout(() => setAnnotationsLoading(false), 500)
        }
      } else {
        setAnnotationsLoading(false)
      }

      if (collection.annotationCollection) {
        // keep this panel's own sync annotations locally (exposed via context) and also
        // append them into the global (deduped) store, so every GenericTextRenderer can build
        // its local syncMap from the global set plus its own panel's annotations
        const page = await getAnnotationPage(collection.annotationCollection)
        const newSyncAnnotations = getPageAnnotations(page)
        useSynopsisStore.getState().addSyncAnnotations(newSyncAnnotations)
      }

    } catch (e) {
      logError(e, t)
      setError(new CustomError('panel_init_error', e.message, e.options))
    } finally {
      // add a timeout to wait until updatePanel() is finished
      setTimeout(() => {
        onLoaded()
        setLoading(false)
      }, 100)
    }
  }


  // Stable, so an effect that publishes a text's sync targets can depend on it without rerunning on
  // every render of this provider - the state setter it closes over is the only thing it needs.
  const addSyncedTargets = useCallback((targets: HTMLElement[], source: string) => {
    if (!source) return
    setSyncedTargetsMap((prev) => {
      const next = targets ?? []
      return sameTargets(prev[source], next) ? prev : { ...prev, [source]: next }
    })
  }, [])

  function updateMatchedAnnotationsMap(contentUrl: string, map: MatchedAnnotationsMap) {
    setMatchedAnnotationsMaps(prev => updateMatchedMaps(prev, contentUrl, map))
  }

  // Store the annotation types a text discovered under its contentUrl. Keying per text lets the flat
  // annotationFilters be re-derived, and lets a text's types be dropped when its view is hidden.
  function updateAnnotationTypesBySource(contentUrl: string, types: FilterNodeWithSelection[]) {
    setAnnotationTypesBySource(prev => ({ ...prev, [contentUrl]: types }))
  }

  useEffect(() => {
    if (annotationsConfig.filters) {
      const { filters, selectedTypes } = initConfiguredFilters(annotationsConfig.filters)
      setAnnotationFilters(filters)
      setSelectedAnnotationTypes(selectedTypes)
    }
  }, [])

  // What the renderers filter with, in the dict shape isFiltered and the annotations view expect
  const activeAnnotationTypes = useMemo<AnnotationTypesDict | null>(
    () => getActiveAnnotationTypes(!!annotationsConfig.filters, selectedAnnotationTypes, dynamicAnnotationTypes, witnesses),
    [annotationsConfig.filters, selectedAnnotationTypes, dynamicAnnotationTypes, witnesses]
  )

  useEffect(() => {
    init(panelState.config)
  }, [panelState.config, panelId])


  function updatePanel(data: Partial<PanelState>) {
    usePanelStore.getState().updatePanel(panelId, data)
  }

  // Shows the annotations view of the panel, together with the given changes - from the current views in
  // the store, so it does not undo a change of the views made in the same tick
  function openAnnotations(data: Partial<PanelState> = {}) {
    const panelViews = usePanelStore.getState().getPanel(panelId)?.panelViews ?? []
    updatePanel({ ...data, panelViews: showAnnotations(panelViews, true) })
  }

  function remove() {
    usePanelStore.getState().removePanel(panelId)
  }

  function initResizer(el: HTMLElement, initialWidth?: number | string) {
    setResizer(new PanelResizer(el, initialWidth))
  }

  function getScroller() {
    if (!scroller.current) {
      scroller.current = new Scroller()
    }
    return scroller.current
  }

  function setSelectedAnnotation(selectedAnnotation: SelectedAnnotation | null) {
    updatePanel({ selectedAnnotation })
  }

  return (
    <PanelContext.Provider value={{
      panelId,
      panelState,
      updatePanel,
      openAnnotations,
      loading,
      remove,
      panelRootRef,
      isFullscreen,
      enterFullscreen,
      resizer,
      initResizer,
      hoveredAnnotation,
      setHoveredAnnotation,
      annotationFilters,
      setAnnotationFilters,
      selectedAnnotationTypes,
      setSelectedAnnotationTypes,
      activeAnnotationTypes,
      dynamicAnnotationTypes,
      setDynamicAnnotationTypes,
      annotations,
      selectedAnnotation: panelState.selectedAnnotation,
      setSelectedAnnotation,
      highlightedMap,
      hideHighlight,
      clearHighlight,
      highlightedTargetsCount,
      reportHighlightedTargetsCount,
      showTextOptions,
      setShowTextOptions,
      usePanelTranslation,
      witnesses,
      selectedWitnesses,
      setSelectedWitnesses,
      init,
      annotationsMode,
      setAnnotationsMode,
      getScroller: getScroller,
      error,
      setError,
      annotationsError,
      annotationsLoading,
      matchedAnnotationsMaps,
      updateMatchedAnnotationsMap,
      filteredAnnotations,
      annotationsPending,
      annotationTypesBySource,
      updateAnnotationTypesBySource,
      syncedTargetsMap,
      addSyncedTargets,
      syncedTargets,
      setSyncedTargets,
    }}>
      <div
        ref={panelRootRef}
        data-fullscreen={isFullscreen || undefined}
        className="flex items-stretch shrink-0 [&:fullscreen]:bg-background"
      >
        {children}
      </div>
    </PanelContext.Provider>
  )
}

function usePanel(): PanelContextType {
  const context =  useContext(PanelContext)
  if (!context) {
    throw new Error('usePanel must be used inside the PanelProvider')
  }

  return context
}

export { PanelContext, PanelProvider, usePanel }
