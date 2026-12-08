// The state of the detail overlay in the aligned annotations view: closed (null), or open over the aligned
// item it was opened from, showing one annotation or the annotations of a group. Plain functions over
// plain data, so every rule about what the overlay shows can be followed without the components
// around it.

export function getOverlayKey(annotationIds: string[]): string {
  return annotationIds.join('|')
}

export function isGroupOverlay(overlay: DetailOverlay): boolean {
  return overlay.annotationIds.length > 1
}

// The row an overlay shows when nothing more is asked of it: a single annotation always shows its own.
function defaultRow(annotationIds: string[]): string | null {
  return annotationIds.length === 1 ? annotationIds[0] : null
}

// Opens the overlay for the annotations of an aligned item, with the given row open. When the open overlay
// already holds that row - a member of its group selected, its snapshot surviving a regrouping - or
// stands for the same annotations, it stays and only that row opens. Anything else replaces it.
export function openOverlay(overlay: DetailOverlay | null, annotationIds: string[], row: string | null = null): DetailOverlay | null {
  if (annotationIds.length === 0) return overlay

  const staysOpen = overlay && (row ? overlay.annotationIds.includes(row) : overlay.key === getOverlayKey(annotationIds))
  if (staysOpen) return row ? setOpenRow(overlay, row) : overlay

  return {
    key: getOverlayKey(annotationIds),
    annotationIds,
    openRow: row ?? defaultRow(annotationIds),
    openChild: null
  }
}

// Shows the body of one row - the rows of a group are an accordion - or, with null, of none. The
// child annotation open below another row closes with it.
export function setOpenRow(overlay: DetailOverlay | null, row: string | null): DetailOverlay | null {
  if (!overlay) return overlay
  if (row !== null && !overlay.annotationIds.includes(row)) return overlay
  const openRow = row ?? defaultRow(overlay.annotationIds)
  if (openRow === overlay.openRow) return overlay
  return { ...overlay, openRow, openChild: null }
}

// Opens a child annotation of a row - replacing the one open - or, with null, closes it. The row itself
// opens too.
export function setOpenChild(overlay: DetailOverlay | null, row: string, child: string | null): DetailOverlay | null {
  if (!overlay || !overlay.annotationIds.includes(row)) return overlay
  return { ...overlay, openRow: row, openChild: child }
}

// What Escape closes, one level at a time: the open child annotation, else the open row of a
// group, else the overlay itself. The row of a single annotation is never collapsed - its overlay closes.
export function closeDeepest(overlay: DetailOverlay | null): DetailOverlay | null {
  if (!overlay) return overlay
  if (overlay.openRow && overlay.openChild !== null) return setOpenChild(overlay, overlay.openRow, null)
  if (overlay.openRow && isGroupOverlay(overlay)) return setOpenRow(overlay, null)
  return null
}

// Drops the members that are no longer shown - a filter took them away. An overlay left empty closes.
export function pruneOverlay(overlay: DetailOverlay | null, isShown: (annotationId: string) => boolean): DetailOverlay | null {
  if (!overlay) return overlay
  const annotationIds = overlay.annotationIds.filter(isShown)
  if (annotationIds.length === overlay.annotationIds.length) return overlay
  if (annotationIds.length === 0) return null

  const rowKept = overlay.openRow !== null && annotationIds.includes(overlay.openRow)
  return {
    key: getOverlayKey(annotationIds),
    annotationIds,
    openRow: rowKept ? overlay.openRow : defaultRow(annotationIds),
    openChild: rowKept ? overlay.openChild : null
  }
}

// The annotation the overlay is attached to in the column: the given selected annotation if the overlay
// holds it, else its open row, else its first member.
export function getAnchorId(overlay: DetailOverlay, selectedId: string | null | undefined): string {
  if (selectedId && overlay.annotationIds.includes(selectedId)) return selectedId
  return overlay.openRow ?? overlay.annotationIds[0]
}

// The chain from a root annotation of the column down to the given annotation, outermost first:
// [root, child, ..., annotation]. Empty when the annotation does not hang off a root.
export function getAncestorChain(annotationId: string, parentOf: (id: string) => string | null, isRoot: (id: string) => boolean): string[] {
  const chain: string[] = []
  const seen = new Set<string>()
  let current: string | null = annotationId

  while (current && !seen.has(current)) {
    seen.add(current)
    chain.unshift(current)
    if (isRoot(current)) return chain
    current = parentOf(current)
  }

  return []
}

// Where the overlay goes in a view of the given height: its header over the aligned item, the body below it -
// or, when there is no room below, flipped so it ends with the aligned item. Always inside the view: while
// the aligned item is scrolled out of it the overlay sticks to the edge it left by.
export function placeOverlay(itemTop: number, itemHeight: number, overlayHeight: number, viewHeight: number): { top: number, edge: OverlayEdge } {
  const top = itemTop + overlayHeight > viewHeight ? itemTop + itemHeight - overlayHeight : itemTop
  return { top: Math.max(0, Math.min(top, viewHeight - overlayHeight)), edge: getOverlayEdge(itemTop, itemHeight, viewHeight) }
}

// The edge of the view an aligned item left it by, or null while it is in view.
function getOverlayEdge(itemTop: number, itemHeight: number, viewHeight: number): OverlayEdge {
  if (itemTop + itemHeight <= 0) return 'top'
  if (itemTop >= viewHeight) return 'bottom'
  return null
}
