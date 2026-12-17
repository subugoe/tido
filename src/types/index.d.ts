import React from 'react'

declare global {
  declare module '*.css';

  type AnnotationsMode = 'aligned' | 'list'

  // TIDO extensions of the Annotation API types in annotation.d.ts. The spec describes the base shape
  // of annotations, the fields added here are not part of it but are delivered by TIDO projects.
  // Read bodies, targets and pages through the helpers in utils/annotation-data.ts, which normalise
  // the spec shapes to these types.

  // A witness of the text, listed in the `partOf.refs` of an annotation page.
  interface Witness {
    idno: string
    idnoAlt: string
    title: string
  }

  interface WitnessWithColor extends Witness {
    bgColor: string
    color: string
  }

  // The collection an annotation page is part of, extended by its label and the witnesses it refers to.
  interface AnnotationPagePartOf extends EmbeddedAnnotationCollection {
    label?: string
    refs?: Witness[]
  }

  // Fields of an annotation delivered by projects although the Annotation API schema does not list them.
  interface Annotation {
    // the W3C motivation, e.g. 'linking'
    motivation?: string | string[]
    // a short text naming the annotation - where given, the views name a collapsed annotation by it
    // instead of its body text
    description?: string
  }

  // Body holding the annotation content. Variant bodies list the witnesses (`idno`s) they apply to.
  interface AnnotationTextualBody extends EmbeddedTextualBody {
    type?: 'TextualBody'
    witnesses?: string[]
  }

  // Body referencing another resource, e.g. the text or annotation a cross reference points at.
  interface AnnotationResourceBody extends Omit<SpecificResource, 'source' | 'selector'> {
    annotationType?: string | null
    format?: string
    source: AnnotationTargetSource
    selector?: CssSelector
  }

  type AnnotationBody = AnnotationTextualBody | AnnotationResourceBody

  interface AnnotationTargetBase extends Omit<SpecificResource, 'selector'> {
    format?: string
    language?: string
    motivation?: string
  }

  // Target referencing a text content file: the selector applies to that file's DOM directly.
  // `format` is absent on older data, so anything that is not `application/ld+json` is read this way.
  // A target given as plain IRI in the spec has no selector.
  interface HtmlAnnotationTarget extends AnnotationTargetBase {
    format?: 'text/html'
    selector?: CssSelector | RangeSelector
  }

  // Target referencing another annotation (annotation in annotation): the JsonPathSelector points at
  // the field of the referenced annotation that holds the markup (`$.body.value`), and `refinedBy`
  // carries the CssSelector that applies within that markup.
  interface AnnotationInAnnotationTarget extends AnnotationTargetBase {
    format: 'application/ld+json'
    selector: JsonPathSelector
  }

  type AnnotationTarget = HtmlAnnotationTarget | AnnotationInAnnotationTarget

  interface AnnotationTypesDict {
    [annotationType: string]: string[]
  }

  // One annotation type the panel has discovered, with the selection state the user gave it.
  interface DynamicAnnotationType {
    type: string
    selected: boolean
  }

  interface Content {
    id: string
    contentType: string
    integrity: DataIntegrity | null
  }

  type JsonPathSelector = {
    type: 'JsonPathSelector'
    value: string,
    conformsTo?: string
    refinedBy: CssSelector
  }

  interface CrossRefInfo {
    collection: string,
    manifest: string,
    item: string,
    contentType: string,
    refItemData: Item,
    selector?: string,
    selectedAnnotation?: SelectedAnnotation,
    manifestLabel?: string,
    itemLabel?: string,
    textType: 'text' | 'annotation',     // referenced text
  }

  interface DataIntegrity {
    type: string
    value: string
  }

  interface PanelState {
    id: string
    collectionId: string | null
    manifest: Manifest | null
    item: Item | null
    imageUrl?: string
    activeTargetIndex: number
    config: PanelConfig
    selectedAnnotation?: SelectedAnnotation
    // the annotation of a bookmarked state whose targets the panel highlights - mirrored from the highlighted map of
    // the panel (PanelContext), null once the highlight is removed or hidden in any text, or the panel goes to another
    // item. The share link gives it, so the link opens the highlight again.
    highlightedAnnotation?: Annotation | null
    panelViews: PanelViewState[]
  }


  // we want nestedMatchedAnnotationsMap to be accessible to every annotation.
  // since some childAnnotations are not mounted yet, we can't know the HTMLElement of their targets
  // We would need to maintain 'target': Element[] synchronized among all annotations -> that would require to update
  // state `nestedMatchedAnnotationsMap`, which is not a good practice.
  // Therefore, let's keep `target`: string[], also an Array of selectors
  interface MatchedAnnotationsMap {
    [annotationId: string]: {
      target: Element[],
      filtered?: boolean,
      annotation: Annotation,
      nestedAnnotations: Annotation[]
    }
  }

  interface MergedAnnotationEntry {
    target: Element
    annotations: Annotation[]
    filtered: boolean[],
    parents: Element[]
  }

  type RangeSelector = {
    type: 'RangeSelector'
    startSelector: CssSelector
    endSelector: CssSelector
  }

  type SuccessResponse<T> = {
    success: true
    data: T
  }

  type ErrorResponse = {
    success: false
    message: string
    code: number
  }

  type HttpResponse<T> = SuccessResponse<T> | ErrorResponse

  interface TreeNode {
    id: string,
    key: string
    label: string,
    type: string,
    leaf?: boolean,
    expanded?: boolean,
    children: TreeNode[]
  }

  interface CollectionMap {
    [key: string]: Collection
  }

  interface DropdownOption {
    id: string
    label: string
  }

  interface SyncedTargetRef {
    source: AnnotationTargetSource
    selector: string
  }

  // The synced targets of a sync target, grouped by the sync annotation they come from: one entry per
  // sync annotation that contains the sync target, keyed by the annotation id, in the order of the
  // annotations. Use flattenSyncedTargets for all of them in one list.
  type SyncedTargetsMap = Record<string, SyncedTargetRef[]>

  // The sync connection currently navigated to. Established by clicking a sync target, scrolling a
  // panel, choosing witnesses in a synopsis popover or the TargetNavigation arrows. Every renderer
  // highlights the connection's targets that live in its own text and scrolls its one into alignment.
  interface SynopsisConnection {
    // the target the connection was navigated from - the clicked, scrolled-to or arrow-navigated element
    navigatedTarget: HTMLElement | null
    // the targets it is synced with, grouped by sync connection and kept as selector refs: each
    // renderer resolves the ones of its own source within its own DOM, so a source rendered in several
    // panels is handled everywhere
    otherSyncedTargets: SyncedTargetsMap
    // y-position of navigatedTarget within its scroll container's visible height (ignoring scroll
    // position), so every panel can scroll its own synced target to the same y-position
    yPos: number
    source?: string
  }

  // How a label of the panel breadcrumb looks - the manifest and the item label are styled alike
  interface LabelStyleProps {
    variant?: 'outline' | 'ghost'
    className?: string
  }

  // Aligned annotations - see utils/aligned-layout.ts and utils/detail-overlay.ts

  // One annotation of the aligned column with the position of its target.
  interface AlignedEntry {
    annotation: Annotation
    contentUrl: string
    // position of the text in the panel (panelViews order), breaks ties between equal tops
    textIndex: number
    // top and bottom of the target in the coordinates of the annotations view
    top: number
    bottom: number
    // top of the target within the scrolled content of its own text
    textTop: number
  }

  // An aligned item: a single entry at its target, or a group of entries whose own place was taken.
  interface AlignedItem {
    // the id of the first member - stable as long as that member stays first
    id: string
    // top of the aligned item in the coordinates of the annotations view
    y: number
    members: AlignedEntry[]
  }

  // A visible text of the panel with the annotations the aligned column shows for it.
  interface AlignedTextAnnotations {
    contentUrl: string
    annotations: Annotation[]
  }

  // The annotations of the aligned column looked up by id - what the detail overlay and the
  // child annotation column work out what to show from.
  interface AlignedColumnLookup {
    annotationsById: Map<string, Annotation>
    entriesById: Map<string, AlignedEntry>
    // the aligned item each entry stands in
    itemByAnnotation: Map<string, AlignedItem>
    // the annotation a child annotation hangs off, null for one of the column
    parentOf: (id: string) => string | null
  }

  // The child annotations of an annotation, in data order.
  type ChildrenOf = (annotationId: string) => Annotation[]

  interface DetailOverlay {
    // stable for the same set of annotations
    key: string
    // the annotations of the column the overlay shows, in column order - a snapshot of the aligned item
    // it was opened from, kept when the column regroups
    annotationIds: string[]
    // the rows whose body is shown, by annotation id, in the order they were opened - a single
    // annotation's row is always shown
    openRows: string[]
    // the open row that carries the selection - at most one, a single annotation's row always
    selectedRow: string | null
    // the child annotation of the selected row open in the column next to the list - there is one level of them
    openChild: string | null
  }

  // The edge of the view the detail overlay sticks to while its aligned item is out of view.
  type OverlayEdge = 'top' | 'bottom' | null

  // Where the aligned item the detail overlay is attached to stands in the aligned list.
  interface OverlayAnchor {
    y: number
    height: number
  }

  interface DetailOverlayActions {
    close: () => void
    // a row of a group was clicked
    toggleRow: (annotationId: string) => void
    // a child annotation was clicked below a row: child is the child annotation open below the row afterwards, or null
    setOpenChild: (rowId: string, child: string | null) => void
    escape: () => void
    // brings the aligned item the overlay belongs to back into view
    backToItem: () => void
  }

  // What the detail overlay in the aligned annotations list hands to the child annotation column next to
  // the list: the child annotation open in the overlay and how to close it.
  interface ChildAnnotationColumnModel {
    // the annotation of the aligned column the child annotation hangs off
    rootId: string
    // the open child annotation - there is one level of them
    childId: string
    annotationsById: Map<string, Annotation>
    // the text the annotation of the aligned column belongs to, so the column can keep it in place
    rootContentUrl: string | null
    close: () => void
    showInText: () => void
    escape: () => void
  }
}

// The annotation given whole by a bookmarked state, and per text it targets whether its targets are highlighted
// there - true until the user removes the highlight from the text. A text is keyed by its view and its content url
// (see highlightKey): two views can show the same content, each one keeps its own highlight.
export interface HighlightedMap {
  annotation: Annotation
  display: {[viewAndContentUrl: string]: boolean}
}

// a text shown in a text view of a panel
export interface ViewText {
  viewKey: number
  contentUrl: string
}

export interface PanelConfig {
  collection: string
  manifest?: string
  item?: string,
  views?: PanelView[]
  selectedAnnotationId?: string
  // an annotation given whole by a bookmarked state - its targets are highlighted in the texts of the panel
  highlightedAnnotation?: Annotation
  showSynopsisNavigation?: boolean
  // the width of each view relative to the others, one value per view: [1, 3] gives the first view
  // 1/4 and the second 3/4 of the room the views take in the panel
  viewsWidthRatio?: number[]
  // the panel takes the full width of the viewport
  showViewportWidth?: boolean
  // the kinds of views this panel leaves out on an item they have nothing to show for - overrides the global hideEmptyViews
  hideEmptyViews?: PanelViewType[]
}

// annotations: the annotations of the item, shown at the position of the view - a panel without one has no
// annotations: they are not loaded, highlighted or listed.
export type PanelViewType = 'text' | 'image' | 'annotations'

export interface PanelView {
  activeContentType?: string
  contentTypes?: string[]
  label?: string
  // whether a text view names its content type in its header, with the dropdown to switch it - default true
  showContentTypesToggle?: boolean
  // whether a view shows its header - its label, the content type toggle of a text view, the zoom buttons of an
  // image view, the count, filters and mode toggle of the annotations view. Default true.
  showHeader?: boolean
  view: PanelViewType
  visible?: boolean
  // set by the panel from its viewsWidthRatio config - the share of the panel width this view gets
  widthRatio?: number
}

// A view of a panel as it is shown on the current item (the "view state" of CONTEXT.md) - only ever made
// by utils/panel-views.ts, never written back into the configuration.
// For a text view, contentTypes are the content types it offers on the current item (can be empty) and
// activeContentType the one it shows (undefined when it offers none), decided from the preferred and the
// configured one. Which content that is, is read with textSources / visibleTextSources.
export interface PanelViewState extends PanelView {
  // the view key: its position among the configured panel views, continued for appended views
  key: number
  // a text view the panel gained while open (synopsis, cross-reference), without a configured panel view
  appended?: boolean
  // not shown on the current item, as it has nothing to show there and its kind is in hideEmptyViews
  omitted?: boolean
  // the last deliberate decision on the content type: the configured activeContentType at first, replaced
  // by every choice of the user, a cross-reference, a synopsis selection or a bookmark, never by a fallback -
  // so it is kept on items that do not offer it. Read for the active content type and by the bookmark.
  preferredContentType?: string
  // the configured content types of a text view when the current item offers none of them
  missingContentTypes?: string[]
}

export interface TreeConfig {
  showItemLevel: boolean
  // shows the root node of a tree with a single root, otherwise its children are the top level
  showRootNode: boolean
}

export interface ThemeConfig {
  primaryColor: string,
  mode: 'light' | 'dark' | 'system'
}


export interface Translation {
  [key: string]: string
}
export interface TranslationNamespace {
  [key: 'common' | string]: Translation
}

export interface TranslationsConfig {
  [key: string]: TranslationNamespace
}

export interface TidoConfig {
  allowNewCollections: boolean
  container: string
  lang: string
  rootCollections: string[]
  showAddNewPanelButton: boolean
  showCollectionTitle: boolean
  showContentTypeToggle: boolean
  showGlobalTree: boolean
  showPanelPlaceholder: boolean
  showShareButton: boolean
  showThemeToggle: boolean
  showCrossRefLabels: boolean
  showSynopsisNavigation: boolean
  panels: PanelConfig[]
  theme: ThemeConfig
  title: string
  translations: TranslationsConfig,
  tree: TreeConfig,
  panelViews: PanelView[],
  // the kinds of views a panel leaves out on an item they have nothing to show for: an image view on an item
  // without image, a text view on an item offering none of its content types
  hideEmptyViews: PanelViewType[]
  annotations: AnnotationsConfig
}


export interface AnnotationTypeConfig {
  label?: string
}

export interface AnnotationTypeConfigMap {
  [type: string]: AnnotationTypeConfig
}

export interface AnnotationsConfig {
  filters?: AnnotationFiltersConfig
  types?: AnnotationTypeConfigMap,
  tooltipTypes?: string[]
  singleMode?: AnnotationsMode,
  defaultMode?: AnnotationsMode,
  crossRefContentType?: string,
  disableHighlighting?: string[]
  disableSynopsisSelection?: boolean
}

export interface AnnotationFiltersConfig {
  rootSelectionRule: SelectionRule
  selectedIndex?: number
  items: FilterNode[]
}

export type VariantType = { Variant: string }
export type FilterType = string | VariantType

export interface FilterNode {
  types?: FilterType[]
  label?: string
  items?: FilterNode[]
}

export interface FilterNodeWithSelection extends Omit<FilterNode, 'items'> {
  selected?: boolean
  items?: FilterNodeWithSelection[]
}

export interface TidoProps {
  config: Partial<TidoConfig>,
  onReady?: () => void;
  theme?: ThemeConfig['mode'],
  onThemeChange?: (theme: ThemeConfig['mode']) => void;
}

export interface TidoContentState {
  type: 'Annotation'
  motivation: ['contentState']
  target: TidoContentStateTarget[]
}

export interface TidoContentStateTarget {
  id: string
  type: 'Item' | 'Manifest' | 'Collection'
  partOf?: TidoContentStateTarget
  state?: TidoContentStatePanelState
}

export interface TidoContentStatePanelState {
  // the views of the panel by view key, as partials of the panel views they override. Their activeContentType
  // is the preferred content type of the view.
  views?: Partial<PanelView>[]
  // the id of an annotation of the item, which is selected - or an annotation given whole, whose targets
  // are highlighted
  annotation?: string | Annotation
}

// "config" refers to a selectedAnnotationId given in the config, "bookmarking" to a selection
// restored from a bookmarked state, "cross-ref" to following a cross reference inside an annotation
export interface SelectedAnnotation {
  annotation: Annotation,
  origin: 'text' | 'annotation' | 'bookmarking' | 'config' | 'cross-ref',
  contentUrl?: string
}

export type SelectionRule = 'single' | 'multiple'

export interface TidoInstance {
  onReady?: () => void,
  setTheme?: (newTheme: ThemeConfig['mode']) => void,
  onThemeChange?: (newTheme: ThemeConfig['mode']) => void,
}
export declare class Tido extends React.Component<TidoProps, never> {}
export declare function encodeState(state: TidoContentState): Promise<string>
export declare function decodeState(encoded: string): Promise<TidoContentState>

export interface GetShareUrlOptions {
  // the url the state is added to as "tido" param - the current location by default
  baseUrl?: string
}
export declare function getShareUrl(options?: GetShareUrlOptions): Promise<string>

export {}
