import { panelSelectors } from '../support/panel-helpers'
import { assertEntryAtTarget, openAnnotationBody } from '../support/aligned-helpers'

// A cross reference opened in a new panel has to bring its target on screen. The new panel is built from
// the global panelViews and then the content holding the target is shown (see showContent):
//   - a view already showing it stays as it is (covered in annotation-scroll.cy.js)
//   - else the first text view offering its content type switches to it
//   - else a text view showing it is appended to the panel
//
// The source panel gets views of its own (panels[0].views), local first, so it keeps rendering the
// transcription of Pride and Prejudice whatever the global panelViews say. The body of its first
// annotation holds a CrossRef pointing at the first annotation of Moby-Dick, item "1", whose target
// (#ishmael) lives in the transcription.

const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181'
// The referenced element gets the cross ref style once it is on screen and the scrolling has stopped, and
// keeps it for CROSS_REF_REL_STYLE_DURATION (src/utils/constants.ts) - longer than the default command
// timeout, so waiting for it to be gone needs more time.
const crossRefStyle = 'bg-yellow-200'
const crossRefStyleDuration = 3000
const crossRefStyleTimeout = 8000
const collection = `${apiUrl}/example/collections/example.json`

const selectors = {
  ...panelSelectors,
}

const crossRefSourceAnnotation = `${apiUrl}/example/book1/page1/rev1/annotation-1`
const crossRefSpan = '[id="famous-opening-lines"]'
const crossRefSourceTarget = '#truth'
const ishmaelCard = `[data-annotation="${apiUrl}/example/book2/page1/rev1/annotation-1"]`
const ishmaelTargetSelector = '#ishmael'
// Only the diplomatic text of Moby-Dick, item "1", carries the original spelling note
const diplomaticOnly = '#dipl-note'

const sourcePanelViews = [{ label: 'Text', view: 'text', activeContentType: 'transcription', contentTypes: ['transcription'] }]

// every panel views list gets its annotations view, so the panels show annotations as they would by default
const viewParams = (key, views) => (views.length > 0 ? [...views, { view: 'annotations' }] : [])
  .map((view) => `${key}[]=${encodeURIComponent(JSON.stringify(view))}`)
  .join('&')

const visit = (globalViews = []) => cy.visit('/e2e.html?' + [
  'annotations.crossRefContentType=CrossRef',
  `panels[0].collection=${collection}`,
  viewParams('panels[0].views', sourcePanelViews),
  viewParams('panelViews', globalViews),
].filter(Boolean).join('&'))

const secondPanel = () => cy.get(selectors.panel).eq(1)

// Opens the cross reference of the source panel in a new panel and waits for the referenced item
const openCrossRefInNewPanel = () => {
  cy.get(selectors.panel).should('have.length', 1)
  cy.get(selectors.textContainer).eq(0).find(crossRefSourceTarget).should('exist')

  cy.get(selectors.annotationsToggle).click()
  cy.get(selectors.annotationsView).should('be.visible')
  cy.get(selectors.annotationsLoading).should('not.exist')

  // the body, and the cross reference in it, shows in the detail overlay of the annotation
  openAnnotationBody(crossRefSourceAnnotation).find(crossRefSpan).click()
  cy.get(selectors.popover).should('be.visible').contains('button', 'Open in new Panel').click()
  cy.get(selectors.popover).should('not.exist')

  cy.get(selectors.panel).should('have.length', 2)
  secondPanel().find('[data-cy="manifest-label"]').should('contain.text', 'Moby-Dick')
  secondPanel().find('[data-cy="item-label"]').should('contain.text', 'Page 1')
}

// The options of the content type menu of a view in the new panel - the menu is rendered in a portal
const expectOptions = (viewIndex, expected) => {
  secondPanel().find(selectors.contentType).eq(viewIndex).click()
  cy.get(selectors.contentTypesDropdown).find(selectors.contentTypeOption).as('options')
  cy.get('@options').should('have.length', expected.length)
  expected.forEach(([label, state], i) => {
    cy.get('@options').eq(i)
      .should('contain.text', label)
      .should('have.attr', 'data-state', state)
  })
  cy.get('body').type('{esc}')
  cy.get(selectors.contentTypesDropdown).should('not.exist')
}

// Records in the app when the referenced element gets the cross ref style and when it loses it again,
// whether it lay fully within its container (text view, annotations view or its detail overlay) when it got it, and the time
// of every scroll. Install it right before picking the popover action: the element only renders after.
const trackCrossRefStyle = (target) => {
  cy.window().then((win) => {
    const track = { scrolls: [] }
    const isOnScreen = (el) => {
      const container = el.closest('[data-text-container], [data-annotations-scroll-container], [data-annotations-view]').getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      return rect.top >= container.top - 1 && rect.bottom <= container.bottom + 1
    }
    win.document.addEventListener('scroll', () => track.scrolls.push(win.performance.now()), { capture: true, passive: true })
    new win.MutationObserver((mutations) => {
      const now = win.performance.now()
      mutations.forEach(({ target: el }) => {
        if (!el.matches?.(target)) return
        const hasStyle = el.classList.contains(crossRefStyle)
        if (hasStyle && track.addedAt === undefined) {
          track.addedAt = now
          track.onScreenWhenAdded = isOnScreen(el)
        }
        if (!hasStyle && track.addedAt !== undefined && track.removedAt === undefined) track.removedAt = now
      })
    }).observe(win.document.body, { subtree: true, attributes: true, attributeFilter: ['class'] })
    win.crossRefStyleTrack = track
  })
}

// The countdown of the cross ref style starts once the referenced element is on screen and the scrolling
// has stopped, not when the link was clicked: the element only gets the style after the scroll that
// brought it there, is on screen by then, nothing scrolls while it shows, and it keeps it the full time.
const expectCrossRefStyleShownOnScreen = () => {
  cy.window().its('crossRefStyleTrack.removedAt', { timeout: crossRefStyleTimeout }).should('be.a', 'number')
  cy.window().its('crossRefStyleTrack').then(({ addedAt, removedAt, onScreenWhenAdded, scrolls }) => {
    expect(scrolls.some(t => t < addedAt), 'scrolled to the element before it got the style').to.be.true
    expect(onScreenWhenAdded, 'on screen when it got the style').to.be.true
    expect(scrolls.filter(t => t > addedAt && t < removedAt), 'scrolls while the style showed').to.be.empty
    // the timer never fires early, the observer reports a few ms late at most
    expect(removedAt - addedAt, 'time the style showed').to.be.at.least(crossRefStyleDuration - 20)
  })
}

const annotationRef = {
  annotationId: `${apiUrl}/example/book1/page1/rev1/annotation-10`,
  span: '[id="information-network"]',
  target: '#dipl-crowds',
  referencedAnnotationId: `${apiUrl}/example/book2/page1/rev1/annotation-diplomatic-3`,
}

// The aligned column may show the referenced annotation only as a member of a group: it is marked as the
// referenced element where it shows once selected, as its row in the detail overlay.
annotationRef.referencedRow = `[data-detail-overlay] [data-annotation-row="${annotationRef.referencedAnnotationId}"]`

const panelAt = (index) => cy.get(selectors.panel).eq(index)

// Both panels - the source one and a new one - show the transcription only, in aligned mode
const visitAligned = () => cy.visit('/e2e.html?' + [
  'annotations.crossRefContentType=CrossRef',
  'annotations.defaultMode=aligned',
  `panels[0].collection=${collection}`,
  viewParams('panels[0].views', sourcePanelViews),
  viewParams('panelViews', sourcePanelViews),
].join('&'))

// The panel went to Moby-Dick, item "1": its transcription view stays, a diplomatic view is appended to it
const expectAppendedDiplomaticView = (panelIndex) => {
  panelAt(panelIndex).find('[data-cy="manifest-label"]').should('contain.text', 'Moby-Dick')
  panelAt(panelIndex).find('[data-cy="item-label"]').should('contain.text', 'Page 1')
  panelAt(panelIndex).find(selectors.textContainer).should('have.length', 2)
  panelAt(panelIndex).find('[data-cy="text-view-label"]').eq(0).should('contain.text', 'Text')
  panelAt(panelIndex).find(selectors.textContainer).eq(0).find(diplomaticOnly).should('not.exist')
  panelAt(panelIndex).find(selectors.contentType).eq(1).should('contain.text', 'diplomatic')
  panelAt(panelIndex).find(selectors.textContainer).eq(1).find(diplomaticOnly).should('exist')
}

// The appended view scrolled down to the target, which lies fully within it
const expectScrolledTo = (panelIndex, target) => {
  panelAt(panelIndex).find(selectors.textContainer).eq(1).its('0.scrollTop').should('be.greaterThan', 0)
  panelAt(panelIndex).find(selectors.textContainer).eq(1).should(($container) => {
    const container = $container[0].getBoundingClientRect()
    const targetRect = $container[0].querySelector(target).getBoundingClientRect()
    expect(targetRect.top, 'target below the top of the view').to.be.at.least(container.top)
    expect(targetRect.bottom, 'target above the bottom of the view').to.be.at.most(container.bottom)
  })
}

// The referenced annotation is selected - open in the detail overlay - its target in the appended view, and
// the entry of the annotation stands at its target
const expectReferencedAnnotationSelected = (panelIndex) => {
  panelAt(panelIndex).find(annotationRef.referencedRow).should('have.attr', 'data-selected', 'true')
  // the row is marked as the referenced element only briefly, once it is on screen
  expectCrossRefStyleShownOnScreen()
  panelAt(panelIndex).find(selectors.textContainer).eq(1).find(annotationRef.target)
    .should('have.attr', 'data-annotation-selected', 'true')
  expectScrolledTo(panelIndex, annotationRef.target)
  panelAt(panelIndex).should(($panel) => {
    const entry = $panel[0].querySelector(`[data-aligned-list] [data-annotation="${annotationRef.referencedAnnotationId}"]`)
    const target = $panel[0].querySelectorAll(selectors.textContainer)[1].querySelector(annotationRef.target)
    assertEntryAtTarget(entry, target, $panel[0].querySelector(selectors.annotationsScrollContainer), 1)
  })
}

describe('Cross reference views of a new panel', () => {

  // 1. The only global view shows the diplomatic text but offers every content type of the item, so it is
  // the first view offering the transcription: it switches to it instead of a view being appended.
  it('Should switch the first view offering the content type of the target to it', () => {
    visit([{ label: 'Text', view: 'text', activeContentType: 'diplomatic' }])
    openCrossRefInNewPanel()

    // a. The panel keeps its single view, now showing the transcription
    secondPanel().find(selectors.textContainer).should('have.length', 1)
    secondPanel().find(selectors.contentType).should('have.length', 1).and('contain.text', 'transcription')
    secondPanel().find(selectors.textContainer).eq(0).find(diplomaticOnly).should('not.exist')

    // b. The target is in that view and selected, together with its annotation in the annotations view
    secondPanel().find(ishmaelCard).should('have.attr', 'data-selected', 'true')
    secondPanel().find(selectors.textContainer).eq(0).find(ishmaelTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // c. The view still offers every content type of the item, the transcription being the chosen one
    expectOptions(0, [
      ['transcription', 'checked'],
      ['diplomatic', 'unchecked'],
      ['normalized', 'unchecked'],
    ])

    // d. The source panel is left alone
    cy.get(selectors.panel).eq(0).find(selectors.textContainer).should('have.length', 1)
      .find(crossRefSourceTarget).should('exist')
  })

  // 2. The only global view is restricted to the diplomatic text, so no view offers the transcription: a
  // text view showing it is appended after the configured one.
  it('Should append a text view showing the target when no view offers its content type', () => {
    visit([{ label: 'Text', view: 'text', activeContentType: 'diplomatic', contentTypes: ['diplomatic'] }])
    openCrossRefInNewPanel()

    // a. The configured view is kept as it is - a single content type, so it shows its label only - and
    // the appended one, labelled with the content type it was appended for, comes after it
    secondPanel().find(selectors.textContainer).should('have.length', 2)
    secondPanel().find('[data-cy="text-view-label"]').eq(0).should('contain.text', 'Text')
    secondPanel().find(selectors.textContainer).eq(0).find(diplomaticOnly).should('exist')
    secondPanel().find(selectors.contentType).eq(1).should('contain.text', 'transcription')
    secondPanel().find(selectors.textContainer).eq(1).find(diplomaticOnly).should('not.exist')
    secondPanel().find(selectors.textContainer).eq(0).find(ishmaelTargetSelector)
      .should('not.have.attr', 'data-annotation-selected')

    // b. The target is in the appended view and selected, together with its annotation in the annotations view
    secondPanel().find(ishmaelCard).should('have.attr', 'data-selected', 'true')
    secondPanel().find(selectors.textContainer).eq(1).find(ishmaelTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // c. The appended view has no configuration, so it offers every content type of the item
    expectOptions(1, [
      ['transcription', 'checked'],
      ['diplomatic', 'unchecked'],
      ['normalized', 'unchecked'],
    ])

    // d. The source panel is left alone
    cy.get(selectors.panel).eq(0).find(selectors.textContainer).should('have.length', 1)
  })
})

// "had not" in the transcription of Pride and Prejudice is the target of a CrossRef pointing straight into
// the diplomatic text of Moby-Dick, item "1": #dipl-phantom, in its last paragraph - far enough down that
// the text has to be scrolled to reach it.
describe('Cross reference opened in this panel', () => {

  const crossRefTarget = '#had-not'
  const referencedTarget = '#dipl-phantom'

  // The source panel shows the transcription only, so none of its views offers the diplomatic text: a text
  // view showing it is appended to the right of the panel's view, and the text is scrolled to the target.
  it('Should append a text view showing the referenced content and scroll to the target', () => {
    visit()
    cy.get(selectors.textContainer).eq(0).find(crossRefSourceTarget).should('exist')

    cy.get(selectors.textContainer).eq(0).find(crossRefTarget).click()
    cy.get(selectors.popover).should('be.visible').within(() => {
      cy.contains('p', 'Moby-Dick').should('exist')
      cy.get('[data-cy="popover-reference-section"]').should('contain.text', ', diplomatic')
    })
    trackCrossRefStyle(referencedTarget)
    cy.get(selectors.popover).contains('button', 'Open in this Panel').click()
    cy.get(selectors.popover).should('not.exist')

    // a. The same panel goes to the referenced item - no new panel is opened
    cy.get(selectors.panel).should('have.length', 1)
    cy.get('[data-cy="manifest-label"]').should('contain.text', 'Moby-Dick')
    cy.get('[data-cy="item-label"]').should('contain.text', 'Page 1')

    // b. The panel's own view keeps the transcription, the appended view to its right shows the diplomatic text
    cy.get(selectors.textContainer).should('have.length', 2)
    cy.get('[data-cy="text-view-label"]').eq(0).should('contain.text', 'Text')
    cy.get(selectors.textContainer).eq(0).find(diplomaticOnly).should('not.exist')
    cy.get(selectors.contentType).eq(1).should('contain.text', 'diplomatic')
    cy.get(selectors.textContainer).eq(1).find(diplomaticOnly).should('exist')

    // c. The appended view scrolled down to the target, which is marked as the referenced element
    // only briefly, once the text has been scrolled to it
    expectCrossRefStyleShownOnScreen()
    cy.get(selectors.textContainer).eq(1).its('0.scrollTop').should('be.greaterThan', 0)
    cy.get(selectors.textContainer).eq(1).should(($container) => {
      const container = $container[0].getBoundingClientRect()
      const target = $container[0].querySelector(referencedTarget).getBoundingClientRect()
      expect(target.top, 'target below the top of the view').to.be.at.least(container.top)
      expect(target.bottom, 'target above the bottom of the view').to.be.at.most(container.bottom)
    })
  })
})

// Cross references hanging off a span inside the body of an annotation in the annotations view of Pride and
// Prejudice, chapter 1 - both pointing into the diplomatic text of Moby-Dick, item "1", which the
// transcription only views of the panels do not offer, so a view showing it is appended:
//   - "neighbourhood in Regency England ..." (annotation-6) points at a text: #dipl-phantom
//   - "a node in the novel's information network" (annotation-10, "Mrs. Long") points at an annotation:
//     annotation-diplomatic-3, whose target #dipl-crowds sits halfway down the diplomatic text
describe('Cross reference in an annotation', () => {

  const textRef = {
    annotationId: `${apiUrl}/example/book1/page1/rev1/annotation-6`,
    span: '[id="neighbourhood-visiting"]',
    target: '#dipl-phantom',
  }
  // Clicks the span in the body of the source panel's annotation - shown in its detail overlay - and picks
  // the given action of the popover
  const openCrossRef = (ref, action) => {
    cy.get(selectors.textContainer).eq(0).find(crossRefSourceTarget).should('exist')
    cy.get(selectors.annotationsToggle).click()
    cy.get(selectors.annotationsView).should('be.visible')
    cy.get(selectors.annotationsLoading).should('not.exist')

    openAnnotationBody(ref.annotationId).find(ref.span).click()
    cy.get(selectors.popover).should('be.visible').within(() => {
      cy.contains('p', 'Moby-Dick').should('exist')
      cy.get('[data-cy="popover-reference-section"]').should('contain.text', ', diplomatic')
    })
    trackCrossRefStyle(ref.referencedRow ?? ref.target)
    cy.get(selectors.popover).contains('button', action).click()
    cy.get(selectors.popover).should('not.exist')
  }

  describe('pointing at a text', () => {

    it('Should append a view showing the referenced text to this panel and scroll to the target', () => {
      visitAligned()
      openCrossRef(textRef, 'Open in this Panel')

      cy.get(selectors.panel).should('have.length', 1)
      expectAppendedDiplomaticView(0)
      expectCrossRefStyleShownOnScreen()
      expectScrolledTo(0, textRef.target)
    })

    it('Should open a new panel with a view showing the referenced text appended and scroll to the target', () => {
      visitAligned()
      openCrossRef(textRef, 'Open in new Panel')

      cy.get(selectors.panel).should('have.length', 2)
      expectAppendedDiplomaticView(1)
      expectCrossRefStyleShownOnScreen()
      expectScrolledTo(1, textRef.target)

      // the source panel is left alone
      panelAt(0).find(selectors.textContainer).should('have.length', 1).find(crossRefSourceTarget).should('exist')
    })
  })

  describe('pointing at an annotation', () => {

    it('Should append a view showing the text of the referenced annotation to this panel, select it and align it with its target', () => {
      visitAligned()
      openCrossRef(annotationRef, 'Open in this Panel')

      cy.get(selectors.panel).should('have.length', 1)
      expectAppendedDiplomaticView(0)
      expectReferencedAnnotationSelected(0)
    })

    it('Should open a new panel with a view showing the text of the referenced annotation appended, select it and align it with its target', () => {
      visitAligned()
      openCrossRef(annotationRef, 'Open in new Panel')

      cy.get(selectors.panel).should('have.length', 2)
      expectAppendedDiplomaticView(1)
      expectReferencedAnnotationSelected(1)

      // the source panel is left alone
      panelAt(0).find(selectors.textContainer).should('have.length', 1).find(crossRefSourceTarget).should('exist')
    })
  })
})

// A cross reference on "returned she" in the transcription of Pride and Prejudice, chapter 1, pointing at
// annotation-diplomatic-3 of Moby-Dick, item "1" - the same annotation as the cross reference in an
// annotation above. The panel goes there, a diplomatic view is appended, the annotations view opens and scrolls
// down to the card.
describe('Cross reference in the text pointing at an annotation', () => {

  const crossRefTarget = '#returned-she'

  const openCrossRef = (action) => {
    cy.get(selectors.textContainer).eq(0).find(crossRefTarget).should('exist').click()
    cy.get(selectors.popover).should('be.visible').within(() => {
      cy.contains('p', 'Moby-Dick').should('exist')
      cy.get('[data-cy="popover-reference-section"]').should('contain.text', ', diplomatic')
    })
    trackCrossRefStyle(annotationRef.referencedRow)
    cy.get(selectors.popover).contains('button', action).click()
    cy.get(selectors.popover).should('not.exist')
  }

  it('Should append a view showing the text of the referenced annotation to this panel, select it and align it with its target', () => {
    visitAligned()
    openCrossRef('Open in this Panel')

    cy.get(selectors.panel).should('have.length', 1)
    expectAppendedDiplomaticView(0)
    expectReferencedAnnotationSelected(0)
  })

  it('Should open a new panel with a view showing the text of the referenced annotation appended, select it and align it with its target', () => {
    visitAligned()
    openCrossRef('Open in new Panel')

    cy.get(selectors.panel).should('have.length', 2)
    expectAppendedDiplomaticView(1)
    expectReferencedAnnotationSelected(1)

    // the source panel is left alone
    panelAt(0).find(selectors.textContainer).should('have.length', 1).find(crossRefSourceTarget).should('exist')
  })
})
