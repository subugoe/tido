import { ReactElement, ReactNode, createRef } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { I18nextProvider, UseTranslationResponse } from 'react-i18next'
import i18next from 'i18next'
import { vi } from 'vitest'

import { PanelContext, PanelContextType } from '@/contexts/PanelContext.tsx'
import { ConfigContext } from '@/contexts/ConfigContext.tsx'
import { defaultConfig } from '@/utils/config/default-config.ts'
import { TidoConfig } from '@/types'

// Translation stand-in: every key is rendered as is, with its interpolation values appended, so
// tests assert on the keys - independent of the translation files.
export function t(key: string, values?: Record<string, unknown>): string {
  return values ? `${key} ${JSON.stringify(values)}` : key
}

// For components that call useTranslation() themselves: without resources every key comes back as is
const i18n = i18next.createInstance()
i18n.init({ lng: 'en', resources: {}, initAsync: false })

const translation = { t, i18n: {}, ready: true } as unknown as UseTranslationResponse<'common', undefined>

export function createPanelState(overrides: Partial<PanelState> = {}): PanelState {
  return {
    id: 'panel-1',
    collectionId: null,
    manifest: null,
    item: null,
    activeTargetIndex: 0,
    config: { collection: '' },
    panelViews: [],
    ...overrides,
  }
}

// A panel context with inert defaults - a test passes only what the component under test reads.
// Setters are spies, so a test can assert on how the component updates the panel.
export function createPanelContext(overrides: Partial<PanelContextType> = {}): PanelContextType {
  return {
    panelId: 'panel-1',
    panelState: createPanelState(),
    loading: false,
    updatePanel: vi.fn(),
    openAnnotations: vi.fn(),
    remove: vi.fn(),
    panelRootRef: createRef<HTMLDivElement>(),
    isFullscreen: false,
    enterFullscreen: vi.fn(),
    resizer: null,
    initResizer: vi.fn(),
    hoveredAnnotation: null,
    setHoveredAnnotation: vi.fn(),
    annotationFilters: [],
    setAnnotationFilters: vi.fn(),
    selectedAnnotationTypes: null,
    setSelectedAnnotationTypes: vi.fn(),
    activeAnnotationTypes: null,
    dynamicAnnotationTypes: [],
    setDynamicAnnotationTypes: vi.fn(),
    setError: vi.fn(),
    annotations: null,
    selectedAnnotation: null,
    setSelectedAnnotation: vi.fn(),
    highlightedMap: null,
    hideHighlight: vi.fn(),
    clearHighlight: vi.fn(),
    highlightedTargetsCount: 0,
    reportHighlightedTargetsCount: vi.fn(),
    showTextOptions: false,
    setShowTextOptions: vi.fn(),
    usePanelTranslation: () => translation,
    witnesses: [],
    selectedWitnesses: [],
    setSelectedWitnesses: vi.fn(),
    init: vi.fn(),
    annotationsMode: 'list' as AnnotationsMode,
    setAnnotationsMode: vi.fn(),
    getScroller: vi.fn(),
    error: null,
    annotationsError: null,
    annotationsLoading: false,
    matchedAnnotationsMaps: {},
    updateMatchedAnnotationsMap: vi.fn(),
    filteredAnnotations: [],
    annotationsPending: false,
    annotationTypesBySource: {},
    updateAnnotationTypesBySource: vi.fn(),
    syncedTargetsMap: {},
    addSyncedTargets: vi.fn(),
    syncedTargets: [],
    setSyncedTargets: vi.fn(),
    ...overrides,
  }
}

interface ProvidersOptions {
  panel?: Partial<PanelContextType>
  config?: Partial<TidoConfig>
}

export function renderInPanel(ui: ReactElement, { panel, config, ...options }: ProvidersOptions & RenderOptions = {}) {
  const panelContext = createPanelContext(panel)
  const tidoConfig = { ...defaultConfig, ...config }

  const Providers = ({ children }: { children: ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <ConfigContext.Provider value={tidoConfig}>
        <PanelContext.Provider value={panelContext}>{children}</PanelContext.Provider>
      </ConfigContext.Provider>
    </I18nextProvider>
  )

  return { panel: panelContext, ...render(ui, { wrapper: Providers, ...options }) }
}
