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

// The row an overlay selects when nothing more is asked of it: a single annotation always selects its own.
function defaultRow(annotationIds: string[]): string | null {
  return annotationIds.length === 1 ? annotationIds[0] : null
}

// Opens the overlay for the annotations of an aligned item, with the given row open and selected. When the
// open overlay already holds that row - a member of its group selected, its snapshot surviving a
// regrouping - or stands for the same annotations, it stays: the rows open in it stay open and only the
// selection moves to that row. Anything else replaces it.
export function openOverlay(overlay: DetailOverlay | null, annotationIds: string[], row: string | null = null): DetailOverlay | null {
  if (annotationIds.length === 0) return overlay

  const staysOpen = overlay && (row ? overlay.annotationIds.includes(row) : overlay.key === getOverlayKey(annotationIds))
  if (staysOpen) return row ? selectRow(overlay, row) : overlay

  const selectedRow = row ?? defaultRow(annotationIds)
  return {
    key: getOverlayKey(annotationIds),
    annotationIds,
    openRows: selectedRow ? [selectedRow] : [],
    selectedRow,
    openChild: null
  }
}

// Selects one row and opens it - the rows open next to it stay open, the selection just moves over. The
// child annotation open below the previously selected row closes. With null the selected row collapses
// and nothing is selected - the row of a single annotation never collapses.
export function selectRow(overlay: DetailOverlay | null, row: string | null): DetailOverlay | null {
  if (!overlay) return overlay
  if (row === null) return overlay.selectedRow ? collapseRow(overlay, overlay.selectedRow) : overlay
  if (!overlay.annotationIds.includes(row)) return overlay
  if (row === overlay.selectedRow) return overlay
  const openRows = overlay.openRows.includes(row) ? overlay.openRows : [...overlay.openRows, row]
  return { ...overlay, openRows, selectedRow: row, openChild: null }
}

// Collapses one row; collapsed, it gives up the selection and the child annotation open below it. The row
// of a single annotation never collapses.
export function collapseRow(overlay: DetailOverlay | null, row: string): DetailOverlay | null {
  if (!overlay || !overlay.openRows.includes(row) || !isGroupOverlay(overlay)) return overlay
  const openRows = overlay.openRows.filter((id) => id !== row)
  if (row !== overlay.selectedRow) return { ...overlay, openRows }
  return { ...overlay, openRows, selectedRow: null, openChild: null }
}

// Opens a child annotation of a row - replacing the one open - or, with null, closes it. The row itself
// opens and is selected too.
export function setOpenChild(overlay: DetailOverlay | null, row: string, child: string | null): DetailOverlay | null {
  if (!overlay || !overlay.annotationIds.includes(row)) return overlay
  return { ...selectRow(overlay, row)!, openChild: child }
}

// What Escape closes, one level at a time: the open child annotation, else the selected row of a group,
// else the rows still open in a group, else the overlay itself. The row of a single annotation is never
// collapsed - its overlay closes.
export function closeDeepest(overlay: DetailOverlay | null): DetailOverlay | null {
  if (!overlay) return overlay
  if (overlay.selectedRow && overlay.openChild !== null) return setOpenChild(overlay, overlay.selectedRow, null)
  if (!isGroupOverlay(overlay)) return null
  if (overlay.selectedRow) return collapseRow(overlay, overlay.selectedRow)
  if (overlay.openRows.length > 0) return { ...overlay, openRows: [] }
  return null
}

// Drops the members that are no longer shown - a filter took them away. An overlay left empty closes.
export function pruneOverlay(overlay: DetailOverlay | null, isShown: (annotationId: string) => boolean): DetailOverlay | null {
  if (!overlay) return overlay
  const annotationIds = overlay.annotationIds.filter(isShown)
  if (annotationIds.length === overlay.annotationIds.length) return overlay
  if (annotationIds.length === 0) return null

  const rowKept = overlay.selectedRow !== null && annotationIds.includes(overlay.selectedRow)
  const selectedRow = rowKept ? overlay.selectedRow : defaultRow(annotationIds)
  const openRows = overlay.openRows.filter((id) => annotationIds.includes(id))
  return {
    key: getOverlayKey(annotationIds),
    annotationIds,
    openRows: selectedRow && !openRows.includes(selectedRow) ? [...openRows, selectedRow] : openRows,
    selectedRow,
    openChild: rowKept ? overlay.openChild : null
  }
}

// The annotation the overlay is attached to in the column: the given selected annotation if the overlay
// holds it, else its selected row, else its first member.
export function getAnchorId(overlay: DetailOverlay, selectedId: string | null | undefined): string {
  if (selectedId && overlay.annotationIds.includes(selectedId)) return selectedId
  return overlay.selectedRow ?? overlay.annotationIds[0]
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
