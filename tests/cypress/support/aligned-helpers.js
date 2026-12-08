// Helpers for the aligned annotations column. Every annotation has an entry there, either on its
// own - then it stands exactly at the height of its target - or as a member of a group, when its
// own place was taken: the group stands above the target then. A collapsed group keeps its members
// in the DOM, hidden, so an entry can always be looked up by its annotation.

// Mirror ALIGNED_ENTRY_HEIGHT and ALIGNED_ITEM_GAP in src/utils/aligned-layout.ts. Groups are
// equally tall, so the entry height is the least distance between two items.
export const ALIGNED_ENTRY_HEIGHT = 36
export const ALIGNED_ITEM_GAP = 4

/**
 * The element an entry is shown as: the entry itself, or the group it is a member of.
 * @param {HTMLElement} entryEl
 * @returns {HTMLElement}
 */
export function itemOf(entryEl) {
  return entryEl.parentElement.closest('[data-annotation-group]') ?? entryEl
}

/**
 * Whether the entry is a member of a group rather than standing on its own.
 * @param {HTMLElement} entryEl
 */
export function isGrouped(entryEl) {
  return itemOf(entryEl) !== entryEl
}

/**
 * Opens the detail overlay of an annotation: through its entry, or - for a member of a group -
 * through the group's overlay, where its row is expanded. Either way the annotation is selected after.
 * @param {string} annotationId
 */
export function openEntry(annotationId) {
  cy.get(`[data-aligned-list] [data-annotation="${annotationId}"]`).then(($entry) => {
    // Cypress scrolls the annotations view to the entry first - the leading text comes along
    if (!isGrouped($entry[0])) {
      cy.wrap($entry).click({ scrollBehavior: 'center' })
      return
    }
    cy.wrap(itemOf($entry[0])).children('button').first().click({ scrollBehavior: 'center' })
    cy.get(`[data-annotation-row="${annotationId}"] > button`).click()
  })
}

/**
 * Opens the annotation in the detail overlay and yields its body there - the aligned column shows an
 * annotation's body, and the links in it, only in the overlay.
 * @param {string} annotationId
 */
export function openAnnotationBody(annotationId) {
  openEntry(annotationId)
  return cy.get(`[data-detail-overlay] [data-annotation-row="${annotationId}"] [data-cy="annotation-body"]`)
}

/**
 * Asserts, synchronously (use inside a `.should` callback), that the entry is shown at its target:
 * on its own at the target's height, in a group above it otherwise - and that what shows it lies
 * inside the visible part of the annotations view.
 * @param {HTMLElement} entryEl
 * @param {HTMLElement} targetEl
 * @param {HTMLElement} annotationsEl the annotations scroll container
 * @param {number} tolerance how far a single entry may stand off its target, 0 for exactly
 */
export function assertEntryAtTarget(entryEl, targetEl, annotationsEl, tolerance = 0) {
  const item = itemOf(entryEl)
  const itemY = item.getBoundingClientRect().top
  const targetY = targetEl.getBoundingClientRect().top
  const annotationsRect = annotationsEl.getBoundingClientRect()

  expect(itemY, 'entry is inside the annotations view viewport').to.be.within(annotationsRect.top, annotationsRect.bottom)

  if (item === entryEl) {
    expect(itemY, `entry y ${itemY} vs target y ${targetY}`).to.be.closeTo(targetY, tolerance)
  } else {
    expect(itemY, `group y ${itemY} stands above target y ${targetY}`).to.be.at.most(targetY + tolerance)
  }
}

/**
 * Asserts, synchronously, that no two aligned items of the column overlap: each one starts at least an
 * entry height and a gap below the one above it.
 * @param {HTMLElement} annotationsEl the annotations scroll container
 */
export function assertNoOverlappingItems(annotationsEl) {
  const list = annotationsEl.querySelector('[data-aligned-list]')
  const tops = [...list.children].map((item) => item.getBoundingClientRect().top).sort((a, b) => a - b)

  tops.slice(1).forEach((top, i) => {
    expect(top - tops[i], 'aligned item starts below the one above it').to.be.at.least(ALIGNED_ENTRY_HEIGHT + ALIGNED_ITEM_GAP - 1)
  })
}
