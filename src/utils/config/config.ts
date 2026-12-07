import { defaultConfig } from '@/utils/config/default-config.ts'

import enTranslations from '../../../public/translations/en.json'
import deTranslations from '../../../public/translations/de.json'
import { TidoConfig, PanelConfig, PanelView, TidoContentState, TidoContentStateTarget } from '@/types'
import { apiRequest } from '@/utils/api.ts'
import { decodeState, extractPanelConfig, getHighlightedContentUrls, hasContentState, isUrl } from '@/utils/bookmarking.ts'
import { useDataStore } from '@/store/DataStore.tsx'
import { TFunction } from 'i18next'
import { translateError } from '@/utils/custom-error.ts'
import { applyViewOverrides, showAnnotations, viewsOpeningContents } from '@/utils/panel-views.ts'

type ValidationResult<T> = {
  result: T;
  errors: Record<string, string | object>;
};

function validateAllowNewCollections(input: unknown): ValidationResult<TidoConfig['allowNewCollections']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['allowNewCollections'] = 'must be a boolean'
        return defaultConfig.allowNewCollections
      })()
  return { result, errors }
}

function validateContainer(input: unknown): ValidationResult<TidoConfig['container']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'string'
      ? input
      : (() => {
        if (input !== undefined)
          errors['container'] = 'must be a string'
        return defaultConfig.container
      })()
  return { result, errors }
}

function validateGlobalTree(input: unknown): ValidationResult<TidoConfig['showGlobalTree']> {
  const errors: Record<string, string> = {}
  const result =
      typeof input === 'boolean'
        ? input
        : (() => {
          if (input !== undefined)
            errors['showGlobalTree'] = 'must be a boolean'
          return defaultConfig.showGlobalTree
        })()
  return { result, errors }
}

function validateShowThemeToggle(input: unknown): ValidationResult<TidoConfig['showThemeToggle']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showThemeToggle'] = 'must be a boolean'
        return defaultConfig.showThemeToggle
      })()
  return { result, errors }
}

function validateShowPanelPlaceholder(input: unknown): ValidationResult<TidoConfig['showPanelPlaceholder']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showPanelPlaceholder'] = 'must be a boolean'
        return defaultConfig.showPanelPlaceholder
      })()
  return { result, errors }
}

function validateShowSynopsisNavigation(input: unknown): ValidationResult<TidoConfig['showSynopsisNavigation']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showSynopsisNavigation'] = 'must be a boolean'
        return defaultConfig.showSynopsisNavigation
      })()
  return { result, errors }
}

// The default of showContentTypesToggle - the one of the text view of the default panel views
const DEFAULT_SHOW_CONTENT_TYPES_TOGGLE = defaultConfig.panelViews
  .find(view => view.view === 'text')?.showContentTypesToggle ?? true

// showHeader of a view: a boolean, read with the default true. An invalid value is reported and left out.
function validateShowHeader(view: PanelView, path: string, errors: Record<string, string>): PanelView {
  if (!view || view.showHeader === undefined || typeof view.showHeader === 'boolean') return view
  errors[`${path}.showHeader`] = 'must be a boolean'
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { showHeader, ...rest } = view
  return rest
}

// The options of each view of panel views (the global panelViews or panels[i].views, named by path): a text
// view gets the default of an option it does not set, an invalid value is reported and replaced by it. An
// annotations view after the first is reported - it is kept, so the view keys of bookmarks stay valid.
function validateViewOptions(views: PanelView[], path: string): ValidationResult<PanelView[]> {
  const errors: Record<string, string> = {}
  const firstAnnotations = views.findIndex(view => view?.view === 'annotations')

  const result = views.map((configured, i) => {
    if (configured?.view === 'annotations' && i !== firstAnnotations) {
      errors[`${path}[${i}]`] = 'only the first annotations view counts - this one is ignored'
    }
    const view = validateShowHeader(configured, `${path}[${i}]`, errors)
    if (view?.view !== 'text') return view

    const { showContentTypesToggle } = view
    if (typeof showContentTypesToggle === 'boolean') return view
    if (showContentTypesToggle !== undefined) errors[`${path}[${i}].showContentTypesToggle`] = 'must be a boolean'
    return { ...view, showContentTypesToggle: DEFAULT_SHOW_CONTENT_TYPES_TOGGLE }
  })

  return { result, errors }
}

// The former panels[i].showSidebar, from before the annotations were a view: it becomes the visibility of
// the annotations view of the panel, taken from the global panel views when the panel has none of its own.
// The panel had annotations before, so it gets an annotations view when its panel views have none.
function migrateShowSidebar(panel: PanelConfig & { showSidebar?: unknown }, panelViews: PanelView[]): PanelConfig {
  const { showSidebar, ...rest } = panel
  if (typeof showSidebar !== 'boolean') return panel

  const views = panel.views?.length > 0 ? panel.views : panelViews
  const hasAnnotationsView = views.some(view => view?.view === 'annotations')
  const migrated = hasAnnotationsView
    ? showAnnotations(views, showSidebar)
    : [...views, { view: 'annotations' as const, visible: showSidebar }]

  return { ...rest, views: migrated }
}

function validatePanels(input: unknown, panelViews: PanelView[]): ValidationResult<TidoConfig['panels']> {
  const errors: Record<string, string> = {}
  const panels = Array.isArray(input) ? input as TidoConfig['panels'] : (() => {
    if (input !== undefined)
      errors['panels'] = 'must be an array'
    return defaultConfig.panels ?? []
  })()

  const result = panels.map((given, i) => {
    const isObject = typeof given === 'object' && given !== null
    if (isObject && 'showSidebar' in given) {
      errors[`panels[${i}].showSidebar`] = 'is no longer supported - set "visible" on the annotations view in panels[i].views or panelViews instead. Migrated for now.'
    }
    const panel = isObject ? migrateShowSidebar(given, panelViews) : given
    if (!Array.isArray(panel?.views)) return panel
    const views = validateViewOptions(panel.views, `panels[${i}].views`)
    Object.assign(errors, views.errors)
    return { ...panel, views: views.result }
  })

  return { result, errors }
}

function validateShowNewCollectionButton(input: unknown): ValidationResult<TidoConfig['showAddNewPanelButton']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showAddNewPanelButton'] = 'must be a boolean'
        return defaultConfig.showAddNewPanelButton
      })()
  return { result, errors }
}

function validateShowShareButton(input: unknown): ValidationResult<TidoConfig['showShareButton']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showShareButton'] = 'must be a boolean'
        return defaultConfig.showShareButton
      })()
  return { result, errors }
}

function validateShowCollectionTitle(input: unknown): ValidationResult<TidoConfig['showCollectionTitle']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showCollectionTitle'] = 'must be a boolean'
        return defaultConfig.showCollectionTitle
      })()
  return { result, errors }
}

function validateShowContentTypeToggle(input: unknown): ValidationResult<TidoConfig['showContentTypeToggle']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showContentTypeToggle'] = 'must be a boolean'
        return defaultConfig.showContentTypeToggle
      })()
  return { result, errors }
}

function validateTheme(input: unknown): ValidationResult<TidoConfig['theme']> {
  const errors: Record<string, string> = {}
  const inputObj = typeof input === 'object' && input !== null ? input as Record<string, unknown> : null
  const result = {
    primaryColor:
      inputObj && typeof inputObj['primaryColor'] === 'string'
        ? inputObj['primaryColor'] as string
        : (() => {
          if (input !== undefined && inputObj && inputObj['primaryColor'] !== undefined) errors['theme.primaryColor'] = 'must be a valid rgb, hex, hsl or oklch color'
          return defaultConfig.theme?.primaryColor
        })(),
    mode:
      inputObj && (inputObj['mode'] === 'light' || inputObj['mode'] === 'dark' || inputObj['mode'] === 'system')
        ? inputObj['mode'] as 'light' | 'dark' | 'system'
        : defaultConfig.theme.mode
  }
  return { result, errors }
}

function validateLang(input: unknown): ValidationResult<TidoConfig['lang']> {
  const errors: Record<string, string> = {}
  const result =
      typeof input === 'string'
        ? input
        : (() => {
          if (input !== undefined)
            errors['lang'] = 'lang must be a string'
          return defaultConfig.lang
        })()
  return { result, errors }
}

function validateTitle(input: unknown): ValidationResult<TidoConfig['title']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'string'
      ? input
      : (() => {
        if (input !== undefined)
          errors['title'] = 'title must be a string'
        return defaultConfig.title
      })()
  return { result, errors }
}

function validateTranslations(input: unknown): ValidationResult<TidoConfig['translations']> {
  const errors: Record<string, string> = {}
  const result =
      typeof input === 'object' && input !== null
        ? input as TidoConfig['translations']
        : (() => {
          if (input !== undefined)
            errors['translations'] = 'translations needs to be an object'
          return defaultConfig.translations
        })()
  return { result, errors }
}

function validateTree(input: unknown): ValidationResult<TidoConfig['tree']> {
  const errors: Record<string, string> = {}
  const inputObj = typeof input === 'object' && input !== null ? input as Record<string, unknown> : null
  if (input !== undefined && !inputObj) errors['tree'] = 'tree needs to be an object'

  const result = {
    showItemLevel:
      inputObj && typeof inputObj['showItemLevel'] === 'boolean'
        ? inputObj['showItemLevel'] as boolean
        : (() => {
          if (inputObj && inputObj['showItemLevel'] !== undefined) errors['tree.showItemLevel'] = 'must be a boolean'
          return defaultConfig.tree.showItemLevel
        })(),
    showRootNode:
      inputObj && typeof inputObj['showRootNode'] === 'boolean'
        ? inputObj['showRootNode'] as boolean
        : (() => {
          if (inputObj && inputObj['showRootNode'] !== undefined) errors['tree.showRootNode'] = 'must be a boolean'
          return defaultConfig.tree.showRootNode
        })()
  }
  return { result, errors }
}

function validatePanelViews(input: unknown): ValidationResult<TidoConfig['panelViews']> {
  const errors: Record<string, string> = {}

  if (input === undefined) {
    return { errors, result: defaultConfig.panelViews }
  }

  if (!Array.isArray(input)) {
    errors['panelViews'] = 'must be an array'
    return { errors, result: defaultConfig.panelViews }
  }

  if (input.length === 0) {
    errors['panelViews'] = 'must have at least 1 value'
    return { errors, result: defaultConfig.panelViews }
  }

  const views = validateViewOptions(input as TidoConfig['panelViews'], 'panelViews')
  return { errors: views.errors, result: views.result }
}

function validateHideEmptyViews(input: unknown): ValidationResult<TidoConfig['hideEmptyViews']> {
  const errors: Record<string, string> = {}
  const isViewType = (value: unknown) => value === 'image' || value === 'text'

  if (Array.isArray(input) && input.every(isViewType)) return { errors, result: input as TidoConfig['hideEmptyViews'] }
  if (input !== undefined) errors['hideEmptyViews'] = 'must be an array of "image" and "text"'
  return { errors, result: defaultConfig.hideEmptyViews }
}

function validateRootCollections(input: unknown): ValidationResult<TidoConfig['rootCollections']> {
  const errors: Record<string, string> = {}
  const result =
    Array.isArray(input)
      ? input as TidoConfig['rootCollections']
      : (() => {
        if (input !== undefined)
          errors['rootCollections'] = 'rootCollections needs to be an array'
        return defaultConfig.rootCollections
      })()
  return { result, errors }
}

function validateShowCrossRefLabels(input: unknown): ValidationResult<TidoConfig['showCrossRefLabels']> {
  const errors: Record<string, string> = {}
  const result =
    typeof input === 'boolean'
      ? input
      : (() => {
        if (input !== undefined)
          errors['showCrossRefLabels'] = 'must be a boolean'
        return defaultConfig.showCrossRefLabels
      })()
  return { result, errors }
}

function validateAnnotations(input: unknown, defaultCfg: Partial<TidoConfig>): ValidationResult<TidoConfig['annotations']> {
  const result = (typeof input === 'object' && input !== null ? input : {}) as Partial<TidoConfig['annotations']>
  const defaultMode = defaultCfg.annotations?.defaultMode

  let errors: Record<string, object> = {
    annotations: {}
  }

  if (result?.singleMode && !['aligned', 'list'].includes(result.singleMode)) {
    (errors['annotations'] as Record<string, string>)['mode'] = 'mode is a value either "aligned" or "list"'
    result.defaultMode = defaultMode
  }

  if (!result.singleMode && !result.defaultMode) {
    result.defaultMode = defaultMode
  }

  if (!result.tooltipTypes) {
    result.tooltipTypes = []
  }

  if (!Array.isArray(result.disableHighlighting) || result.disableHighlighting.some(t => typeof t !== 'string')) {
    if (result.disableHighlighting !== undefined) {
      (errors['annotations'] as Record<string, string>)['disableHighlighting'] = 'must be an array of strings'
    }
    result.disableHighlighting = []
  }

  result.crossRefContentType = typeof result.crossRefContentType === 'string'
    ? result.crossRefContentType
    : (() => {
      if (result.crossRefContentType !== undefined)
        (errors['annotations'] as Record<string, string>)['crossRefContentType'] = 'must be a string'
      return 'CrossRef'
    })()

  if (result.filters && !result.filters.rootSelectionRule) result.filters.rootSelectionRule = 'multiple'
  if (result.filters && result.filters.rootSelectionRule === 'single' && result.filters.selectedIndex === undefined) {
    result.filters.selectedIndex = 0
  }

  if (result.filters?.selectedIndex) {
    const { selectedIndex, items } = result.filters
    const itemsLength = items?.length ?? 0
    const isValidIndex = Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < itemsLength

    if (!isValidIndex) {
      if (itemsLength > 0) {
        (errors['annotations'] as Record<string, string>)['selectedIndex'] = `must be between 0 and ${itemsLength - 1}`
        result.filters.selectedIndex = 0
      } else {
        (errors['annotations'] as Record<string, string>)['selectedIndex'] = 'must be an integer'
        delete result.filters.selectedIndex
      }
    }
  }

  if (result.disableSynopsisSelection !== undefined && typeof result.disableSynopsisSelection !== 'boolean') {
    (errors['annotations'] as Record<string, string>)['disableSynopsisSelection'] = 'must be a boolean'
    delete result.disableSynopsisSelection
  }

  if (Object.keys(errors.annotations).length === 0) errors = {}

  return { result: result as TidoConfig['annotations'], errors }
}

type I18nConfig = {
  lang: TidoConfig['lang'];
  translations: TidoConfig['translations'];
}

// Validating and merging the i18n part of the config on its own, so that i18n can be initialised
// before mergeAndValidateConfig runs. That function fetches collections and manifests, which throw
// translated errors, so the language and the translations have to be known before it starts. The
// result is passed back into mergeAndValidateConfig instead of being validated there a second time.
export function mergeAndValidateI18nConfig(
  userConfig: Partial<TidoConfig>
): I18nConfig & { errors: Record<string, string | object> } {
  const lang = validateLang(userConfig.lang)
  const translations = validateTranslations(userConfig.translations)

  const mergedTranslations = {
    en: deepMerge(enTranslations, translations.result.en ?? {}),
    de: deepMerge(deTranslations, translations.result.de ?? {}),
    ...Object.keys(translations.result)
      .filter(key => key !== 'en' && key !== 'de')
      .reduce((acc, cur) => {
        acc[cur] = translations.result[cur]
        return acc
      }, {} as Record<string, unknown>)
  } as TidoConfig['translations']

  return {
    lang: lang.result,
    translations: mergedTranslations,
    errors: { ...lang.errors, ...translations.errors }
  }
}

export async function mergeAndValidateConfig(
  userConfig: Partial<TidoConfig>, defaultConfig: Partial<TidoConfig>, i18nConfig: I18nConfig, t: TFunction
): Promise<{ config: TidoConfig; errors: Record<string, object | string> }> {

  const allowNewCollections = validateAllowNewCollections(userConfig.allowNewCollections)
  const container = validateContainer(userConfig.container)
  const panelViews = validatePanelViews(userConfig.panelViews)
  const hideEmptyViews = validateHideEmptyViews(userConfig.hideEmptyViews)
  const panels = validatePanels(userConfig.panels, panelViews.result)
  const showAddNewPanelButton = validateShowNewCollectionButton(userConfig.showAddNewPanelButton)
  const showCollectionTitle = validateShowCollectionTitle(userConfig.showCollectionTitle)
  const showContentTypeToggle = validateShowContentTypeToggle(userConfig.showContentTypeToggle)
  const showGlobalTree = validateGlobalTree(userConfig.showGlobalTree)
  const showPanelPlaceholder = validateShowPanelPlaceholder(userConfig.showPanelPlaceholder)
  const showShareButton = validateShowShareButton(userConfig.showShareButton)
  const showThemeToggle = validateShowThemeToggle(userConfig.showThemeToggle)
  const showCrossRefLabels = validateShowCrossRefLabels(userConfig.showCrossRefLabels)
  const showSynopsisNavigation = validateShowSynopsisNavigation(userConfig.showSynopsisNavigation)
  const rootCollections = validateRootCollections(userConfig.rootCollections)
  const title = validateTitle(userConfig.title)
  const theme = validateTheme(userConfig.theme)
  const tree = validateTree(userConfig.tree)
  const annotations = validateAnnotations(userConfig.annotations, defaultConfig)


  const errors = {
    ...allowNewCollections.errors,
    ...container.errors,
    ...panels.errors,
    ...rootCollections.errors,
    ...showAddNewPanelButton.errors,
    ...showCollectionTitle.errors,
    ...showContentTypeToggle.errors,
    ...showGlobalTree.errors,
    ...showPanelPlaceholder.errors,
    ...showShareButton.errors,
    ...showThemeToggle.errors,
    ...showCrossRefLabels.errors,
    ...showSynopsisNavigation.errors,
    ...theme.errors,
    ...title.errors,
    ...tree.errors,
    ...panelViews.errors,
    ...hideEmptyViews.errors,
    ...annotations.errors
  }

  let panelsFromContentState: PanelConfig[] | undefined
  const contentStateValue = hasContentState()

  if (contentStateValue) {
    try {
      let contentState: TidoContentState | null = null
      if (isUrl(contentStateValue)) {
        contentState = await apiRequest<TidoContentState>(contentStateValue)
      } else {
        contentState = await decodeState(contentStateValue)
      }

      if (contentState) {
        console.info('Received Content State from URL: ', contentState)
        panelsFromContentState = await Promise.all(contentState.target.map(async (target: TidoContentStateTarget, i) => {
          let manifestIndex: number | null = null
          let itemIndex: number | null = null

          const { collection, manifest, item, selectedAnnotationId, highlightedAnnotation, views: bookmarkedViews } = extractPanelConfig(target)

          console.log('highlighted annotation in Panel', highlightedAnnotation)

          if (!collection) return null

          const collectionData = await useDataStore.getState().initCollection(collection)
          manifestIndex = collectionData.manifests.findIndex(m => {
            const id = typeof m === 'object' ? m.id : m
            return id === manifest
          })

          if (manifestIndex === -1) {
            console.error(`Bookmarking Error: the provided manifest (${manifest}) could not be found in collection (${collection})`)
          }

          const manifestData = await useDataStore.getState().initManifest(manifest)
          itemIndex = manifestData.items?.findIndex(i => {
            const id = typeof i === 'object' ? i.id : i
            return id === item
          }) ?? -1

          if (itemIndex === -1) {
            console.error(`Bookmarking Error: the provided item (${item}) could not be found in manifest (${manifest})`)
          }

          // The bookmark overrides the views of the panel config, local first - else the global panelViews. The
          // widths and the rules of the panel are not part of the bookmark, so they come from the panel config.
          const { views: panelViewsConfig, viewsWidthRatio, showViewportWidth, hideEmptyViews: panelHideEmptyViews } = panels.result?.[i] ?? {}
          const configuredViews = panelViewsConfig?.length > 0 ? panelViewsConfig : panelViews.result
          let resultViews = bookmarkedViews.length > 0 ? applyViewOverrides(configuredViews, bookmarkedViews) : panelViewsConfig

          // The texts of the item the highlighted annotation targets are opened in the panel, also when its views do
          // not show them: a view showing one becomes visible, else a text view showing it is appended.
          if (highlightedAnnotation && itemIndex > -1) {
            const itemData = await useDataStore.getState().initItem(item)
            const opened = viewsOpeningContents({
              configured: resultViews ?? configuredViews,
              hideEmptyViews: panelHideEmptyViews ?? hideEmptyViews.result
            }, itemData, getHighlightedContentUrls(highlightedAnnotation))
            if (opened !== (resultViews ?? configuredViews)) resultViews = opened
          }

          return {
            collection,
            ...(viewsWidthRatio && { viewsWidthRatio }),
            ...(showViewportWidth && { showViewportWidth }),
            ...(panelHideEmptyViews && { hideEmptyViews: panelHideEmptyViews }),
            ...(itemIndex > -1 && { item }),
            ...(manifestIndex > -1 && { manifest }),
            ...(selectedAnnotationId && { selectedAnnotationId }),
            ...(highlightedAnnotation && { highlightedAnnotation }),
            ...(resultViews && { views: resultViews })
          }
        }))
      }
    } catch (e) {
      const { title, message } = e instanceof Error ? translateError(e, t) : { title: null, message: String(e) }
      console.error(`Bookmarking Error: Unexpected error during reading from the bookmarking string - ${title ? `${title}: ` : ''}${message}`)
    }
  }

  const collectionsFromState = panelsFromContentState
    ?.filter(p => p.collection)
    .map(p => p.collection) ?? []

  const mergedRootCollections = [...new Set([
    ...rootCollections.result,
    ...collectionsFromState
  ])]

  const config: TidoConfig = {
    allowNewCollections: allowNewCollections.result,
    container: container.result,
    panels: panelsFromContentState ?? panels.result,
    lang: i18nConfig.lang,
    rootCollections: mergedRootCollections,
    showAddNewPanelButton: showAddNewPanelButton.result,
    showCollectionTitle: showCollectionTitle.result,
    showContentTypeToggle: showContentTypeToggle.result,
    showGlobalTree: showGlobalTree.result,
    showPanelPlaceholder: showPanelPlaceholder.result,
    showShareButton: showShareButton.result,
    showThemeToggle: showThemeToggle.result,
    showCrossRefLabels: showCrossRefLabels.result,
    showSynopsisNavigation: showSynopsisNavigation.result,
    theme: theme.result,
    title: title.result,
    translations: i18nConfig.translations,
    tree: tree.result,
    panelViews: panelViews.result,
    hideEmptyViews: hideEmptyViews.result,
    annotations: annotations.result
  }

  return { config, errors }
}

function deepMerge<T extends Record<string, unknown>>(objectA: T, objectB: Partial<T>): T {
  const result = { ...objectA }

  for (const key in objectB) {
    if (Object.hasOwn(objectB, key)) {
      const k = key as keyof T
      if (objectB[k] instanceof Object && objectA[key] instanceof Object) {
        result[k] = deepMerge(objectA[key] as Record<string, unknown>, objectB[k] as Record<string, unknown>) as T[keyof T]
      } else {
        result[k] = objectB[k] as T[keyof T]
      }
    }
  }

  return result
}
