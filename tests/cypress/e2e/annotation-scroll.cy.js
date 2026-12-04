import { panelSelectors } from '../support/panel-helpers'
import { assertEntryAtTarget, assertNoOverlappingItems, isGrouped, itemOf } from '../support/aligned-helpers'

describe('Annotation scrolling and alignment', () => {

  const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181';
  const collection = `${apiUrl}/example/collections/example.json`;
  const manifest = `${apiUrl}/example/manifests/book2.json`;

  // Aligned mode is what positions every annotation card against its target in the text - the list
  // mode renders the cards in normal flow instead. Both react to a selection the same way: the
  // annotations view scrolls to the card first and the text is lined up with it afterwards, so the tests
  // below run the shared parts of that in either mode.
  const configFor = (mode) => `annotations.defaultMode=${mode}&panels[0].collection=${collection}&panels[0].manifest=${manifest}`;

  // Chapter 1 carries the long transcription the single view tests scroll through; Chapter 2 carries
  // a long list of annotations against a diplomatic text short enough that it never scrolls itself.
  const chapter1 = {
    item: `${apiUrl}/example/items/book2-page1.json`,
    label: 'Page 1',
    ready: '#watery-part',
  }
  const chapter2 = {
    item: `${apiUrl}/example/items/book2-page2.json`,
    label: 'Page 2',
    ready: '#carpet-bag',
  }

  const cardFor = (annotation, page = 'page1') => `[data-annotation="${apiUrl}/example/book2/${page}/rev1/${annotation}"]`

  // "watery part of the world" sits in the first paragraph of Chapter 1, roughly halfway down the
  // transcription, so it is off screen until the text is scrolled to it.
  const targetSelector = '#watery-part'
  const card = cardFor('annotation-19')

  // "Narcissus" sits several paragraphs further down, so selecting it means moving on from the
  // position "watery part of the world" left the text and the annotations view in.
  const secondTargetSelector = '#narcissus'
  const secondCard = cardFor('annotation-29')

  // "meditation and water are wedded for ever" closes the paragraph just above "Narcissus", so
  // selecting it means moving the selection back up the text.
  const thirdTargetSelector = '#meditation-water'
  const thirdCard = cardFor('annotation-28')

  // "stuffed a shirt or two" opens Chapter 2 and is spelled out as its own target in the diplomatic
  // text only, so clicking it is only possible in a view showing that content type. That text is
  // three paragraphs long, so it stays put no matter how far the annotations view is scrolled.
  const shirtTargetSelector = '#dipl-shirt'
  const shirtCard = cardFor('annotation-diplomatic-1', 'page2')

  // "Lazarus" sits near the end of Chapter 2's transcription, so a panel that opens with this
  // annotation already selected has to scroll both the annotations view and the text to reach it.
  const lazarusTargetSelector = '#lazarus'
  const lazarusAnnotationId = `${apiUrl}/example/book2/page2/rev1/annotation-24`
  const lazarusCard = cardFor('annotation-24', 'page2')
  const preselectedLazarusConfig = `&panels[0].selectedAnnotationId=${lazarusAnnotationId}`

  // Halfway down Chapter 1's diplomatic text, far enough from both ends that the view can scroll
  // the target to wherever the card sits.
  const diplomaticMiddleTargetSelector = '#dipl-crowds'
  const diplomaticMiddleCard = cardFor('annotation-diplomatic-3')

  // Two text views side by side: the transcription on the left and the diplomatic text on the
  // right, the same pairing the example config ships.
  const twoTextViews = [
    { label: 'Text', view: 'text', activeContentType: 'transcription', contentTypes: ['diplomatic', 'transcription', 'translation'] },
    { label: 'Text', view: 'text', activeContentType: 'diplomatic', contentTypes: ['diplomatic', 'transcription', 'translation', 'normalized'] },
  ]
  const twoTextViewsConfig = [...twoTextViews, { view: 'annotations' }]
    .map((view) => `&panelViews[]=${encodeURIComponent(JSON.stringify(view))}`)
    .join('')

  // Chapter 1 of Pride and Prejudice - the first item of the first manifest of the example
  // collection, so opening the collection alone lands on it.
  const prideChapter1 = {
    label: 'Page 1',
    ready: '#truth',
  }

  // The body of Pride and Prejudice's first annotation spells out "most famous opening lines in
  // English literature" as its own target, and a CrossRef annotation hangs off that span pointing at
  // the first annotation of Moby-Dick, Chapter 1. Cross references are only recognised as such when
  // the config names the annotation type carrying them.
  const crossRefConfigFor = (mode) => `annotations.defaultMode=${mode}&annotations.crossRefContentType=CrossRef`
    + `&panels[0].collection=${collection}`
    + twoTextViewsConfig
  const crossRefSourceCard = `[data-annotation="${apiUrl}/example/book1/page1/rev1/annotation-1"]`
  const crossRefSpan = '[id="famous-opening-lines"]'

  // The referenced annotation and its target: "Ishmael" opens Chapter 1 of Moby-Dick, but sits well
  // below the Etymology and Extracts sections, so reaching it means scrolling both areas.
  const ishmaelCard = cardFor('annotation-1')
  const ishmaelTargetSelector = '#ishmael'

  const selectors = {
    ...panelSelectors,
    viewsMenu: '[data-cy="panel"]:first [data-cy="panel-views"]',
    detailOverlay: '[data-detail-overlay]',
    detailOverlayClose: '[data-cy="detail-overlay-close"]',
  }

  // A selection opens its card over the entry. The annotations view keeps following the text
  // underneath; closing the card shows the entry at its target.
  const closeDetailOverlay = (panel = () => cy.get(selectors.panel).first()) => {
    panel().find(selectors.detailOverlayClose).click()
    panel().find(selectors.detailOverlay).should('not.exist')
  }

  // Vertical distance from the top of the panel - the frame both the text and the annotations view live in.
  const yInPanel = (el, panel) => el.getBoundingClientRect().top - panel.getBoundingClientRect().top

  // Vertical distance from the top of the annotations view's viewport. With the annotations view at scrollTop 0 this
  // is also the card's own `top`, since the cards are positioned against this container and it
  // carries no vertical padding.
  const yInAnnotations = (el, annotationsScrollContainer) => el.getBoundingClientRect().top - annotationsScrollContainer.getBoundingClientRect().top

  // The overlay covers the annotations view while the annotations load and while the cards are being
  // positioned. Nothing about their placement is final until it is gone.
  const waitForAnnotations = () => {
    cy.get(selectors.annotationsView).should('be.visible')
    cy.get(selectors.annotationsLoading).should('not.exist')
  }

  // Flips the visibility toggle of one of the panel's views. The header holds one toggle per text or
  // image view in panelViews order, so index 1 is the second text view.
  const toggleView = (index) => {
    cy.get(selectors.viewsMenu).find(selectors.viewToggle).should('have.length', 2)
    cy.get(selectors.viewsMenu).find(selectors.viewToggle).eq(index).click()
  }

  // Puts the target at a given fraction of the text container height, measured from its top, so
  // the click starts from a scrolled position rather than from the top of the document.
  const scrollTargetTo = (target, fraction) => {
    cy.get(selectors.textContainer).then(($container) => {
      const container = $container[0]
      const targetEl = container.querySelector(target)
      const targetTop = targetEl.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop

      cy.wrap(container).scrollTo(0, targetTop - (container.clientHeight * fraction) + (targetEl.offsetHeight / 2), { duration: 1000 })
    })

    cy.get(selectors.textContainer).should(($container) => {
      const container = $container[0]
      const targetEl = container.querySelector(target)
      const targetMiddle = targetEl.getBoundingClientRect().top + (targetEl.offsetHeight / 2) - container.getBoundingClientRect().top

      expect(targetMiddle, `target sits at ${fraction * 100}% of the text height`)
        .to.be.closeTo(container.clientHeight * fraction, 2)
    })
  }

  // Puts the annotation card at a given fraction of the annotations view height, measured from its top, so
  // the click starts from a scrolled annotations view rather than from the top of the annotation list.
  const scrollCardIntoAnnotationsAt = (annotationCard, fraction) => {
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      const annotationsScrollContainer = $annotationsScrollContainer[0]
      const cardEl = itemOf(annotationsScrollContainer.querySelector(annotationCard))
      const cardTop = cardEl.getBoundingClientRect().top - annotationsScrollContainer.getBoundingClientRect().top + annotationsScrollContainer.scrollTop

      cy.wrap(annotationsScrollContainer).scrollTo(0, cardTop - (annotationsScrollContainer.clientHeight * fraction), { duration: 1000 })
    })

    cy.get(selectors.annotationsScrollContainer).should(($annotationsScrollContainer) => {
      const annotationsScrollContainer = $annotationsScrollContainer[0]
      const cardEl = itemOf(annotationsScrollContainer.querySelector(annotationCard))
      const cardY = cardEl.getBoundingClientRect().top - annotationsScrollContainer.getBoundingClientRect().top

      expect(cardY, `card sits at ${fraction * 100}% of the annotations view height`)
        .to.be.closeTo(annotationsScrollContainer.clientHeight * fraction, 2)
    })
  }

  // A selection made in the text syncs the annotations view to the text scroll position.
  const expectAnnotationsToFollowText = () => {
    cy.get(selectors.textContainer).then(($text) => {
      cy.get(selectors.annotationsScrollContainer).should(($annotationsScrollContainer) => {
        expect($annotationsScrollContainer[0].scrollTop, 'annotations view scrollTop follows text scrollTop')
          .to.be.closeTo($text[0].scrollTop, 1)
      })
    })
  }

  // The card - or the group it is shown in - sits in the visible part of the annotations view rather than
  // above or below it.
  const expectCardInsideAnnotations = (annotationCard) => {
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      cy.get(annotationCard).should(($card) => {
        const annotationsRect = $annotationsScrollContainer[0].getBoundingClientRect()
        const cardTop = itemOf($card[0]).getBoundingClientRect().top

        expect(cardTop, 'card is inside the annotations view viewport').to.be.within(annotationsRect.top, annotationsRect.bottom)
      })
    })
  }

  // The card ends up inside the visible part of the annotations view at its target: on its own at exactly
  // the target's height, in the group above it otherwise. The list mode has no groups, so there a
  // card always has to stand at its target.
  const expectCardAlignedWithTarget = (annotationCard, target, tolerance = 1) => {
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      cy.get(annotationCard).should(($card) => {
        const targetEl = $annotationsScrollContainer[0].closest(selectors.panel).querySelector(`${selectors.textContainer} ${target}`)
        assertEntryAtTarget($card[0], targetEl, $annotationsScrollContainer[0], tolerance)
      })
    })
  }

  // Clicks the entry of an annotation in the aligned column. An entry that is a member of a group is
  // reached through the group, which lists its members when clicked.
  const clickEntry = (annotationCard) => {
    cy.get(annotationCard).then(($card) => {
      if (!isGrouped($card[0])) {
        cy.wrap($card).click({ scrollBehavior: false })
        return
      }
      // a group opens as one card in the detail overlay, where the annotation's row is expanded
      cy.wrap(itemOf($card[0])).children('button').first().click({ scrollBehavior: false })
      cy.get(`[data-annotation-row="${$card.attr('data-annotation')}"] > button`).click()
    })
  }

  const expectNoOverlappingCards = () => {
    cy.get(selectors.annotationsScrollContainer).should(($annotationsScrollContainer) => assertNoOverlappingItems($annotationsScrollContainer[0]))
  }

  // Scrolls "watery part of the world" into the middle of the text and clicks it, which opens the
  // annotations view and aligns its card with the target. Test 1 asserts this end state; the tests after it
  // start from there.
  const selectFirstAnnotationInText = () => {
    scrollTargetTo(targetSelector, 0.5)

    // The target has to be clicked centred: Cypress scrolls a subject to the top of the container
    // before clicking, and there the content type toolbar floats over the text.
    cy.get(selectors.textContainer).find(targetSelector).click({ scrollBehavior: 'center' })

    waitForAnnotations()
    cy.get(card).should('have.attr', 'data-selected', 'true')
      .wait(100)
  }

  // Loads a chapter. Tests needing a different panel layout pass their own config on top, and the
  // ones covering the plain annotation list open the annotations view in list mode.
  const visitItem = ({ item, label, ready }, extraConfig = '', mode = 'aligned') => {
    cy.visit(`/e2e.html?${configFor(mode)}&panels[0].item=${item}${extraConfig}`)
    cy.get('[data-cy="item-label"]').contains(label)
    cy.get(selectors.textContainer).find(ready).should('exist')
  }

  it('Should click a target and open the annotations view + align the annotation with its target', () => {
    visitItem(chapter1)

    selectFirstAnnotationInText()

    expectAnnotationsToFollowText()
    expectCardAlignedWithTarget(card, targetSelector)
  })

  it('Should scroll the text to the target when the annotation is selected in the annotations view', () => {
    visitItem(chapter1)

    // Open the annotations view without touching the text, so the target is still off screen.
    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    cy.get(selectors.textContainer).its('0.scrollTop').should('equal', 0)

    // Bring the card 20% down the annotations view before selecting it, so the selection happens from a
    // scrolled annotations view position.
    scrollCardIntoAnnotationsAt(card, 0.2)

    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').as('annotationsScrollTopBeforeClick')

    clickEntry(card)
    cy.get(card).should('have.attr', 'data-selected', 'true')

    // Selecting in the annotations view marks the target in the text too.
    cy.get(selectors.textContainer).find(targetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // Scrolling the annotations view has taken the text - the leading one - along, so it already stands
    // where the card is.
    cy.get(selectors.textContainer).its('0.scrollTop').should('be.greaterThan', 200)

    // The selection moves nothing: the text already leads, so the annotations view stays where it was.
    cy.get('@annotationsScrollTopBeforeClick').then((scrollTopBeforeClick) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop')
        .should('equal', scrollTopBeforeClick)
    })

    expectCardAlignedWithTarget(card, targetSelector)
  })

  it('Should follow a second target clicked further down the text', () => {
    visitItem(chapter1)

    // Start from the end state of the first test: annotations view open, "watery part of the world"
    // selected and aligned in the middle of the panel.
    selectFirstAnnotationInText()

    // The selection opened its card over the entry.
    cy.get(selectors.detailOverlay).should('be.visible')

    // Move on to "Narcissus", a few paragraphs below, and leave it at 75% of the text height so
    // the click happens well away from where the previous selection sat.
    scrollTargetTo(secondTargetSelector, 0.75)

    // Clicking without Cypress re-scrolling keeps the target at the 75% position.
    cy.get(selectors.textContainer).find(secondTargetSelector).click({ scrollBehavior: false })

    cy.get(secondCard).should('have.attr', 'data-selected', 'true')
      .wait(100)
    cy.get(card).should('not.have.attr', 'data-selected', 'true')

    // The card switched to it, and the annotations view kept following the text underneath.
    cy.get(selectors.detailOverlay).find(`[data-annotation-row="${apiUrl}/example/book2/page1/rev1/annotation-29"]`).should('exist')
    expectAnnotationsToFollowText()

    // Closed, the entry stands at its target.
    closeDetailOverlay()
    expectAnnotationsToFollowText()
    expectCardAlignedWithTarget(secondCard, secondTargetSelector)

    // Now select the target sitting just above it, without scrolling the text first: once the
    // detail overlay is closed again, the entry stands on exactly the same y position as the target.
    cy.get(selectors.textContainer).find(thirdTargetSelector).click({ scrollBehavior: false })

    cy.get(thirdCard).should('have.attr', 'data-selected', 'true')
      .wait(100)
    cy.get(secondCard).should('not.have.attr', 'data-selected', 'true')

    closeDetailOverlay()
    expectAnnotationsToFollowText()
    expectCardAlignedWithTarget(thirdCard, thirdTargetSelector, 0)
  })

  it('Should scroll the annotations view back to the annotation when a target in the second text view is clicked', () => {
    // Chapter 2: a long list of annotations against a transcription that runs well past the fold,
    // and a diplomatic text of three paragraphs that never scrolls.
    visitItem(chapter2, twoTextViewsConfig)

    cy.get(selectors.textContainer).should('have.length', 2)
    cy.get(selectors.textContainer).eq(1).find(shirtTargetSelector).should('exist')

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // Scroll the annotations view at the very bottom, far away from where the diplomatic text target sits.
    cy.get(selectors.annotationsScrollContainer).scrollTo('bottom', { duration: 1000 })
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 0)
      .as('annotationsScrollTopAtBottom')

    // The card belongs to the first paragraph of the diplomatic text, so from the bottom of the
    // list it has been scrolled clean off the top - there is a real scroll to make.
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      cy.get(shirtCard).should(($card) => {
        const annotationsTop = $annotationsScrollContainer[0].getBoundingClientRect().top
        expect($card[0].getBoundingClientRect().bottom, 'card starts above the annotations view viewport')
          .to.be.lessThan(annotationsTop)
      })
    })

    // Scrolling the annotations view drags the text views along with it, but the diplomatic text is shorter
    // than its view, so the target has not moved and can be clicked where it stands.
    cy.get(selectors.textContainer).eq(1).its('0.scrollTop').should('equal', 0)
    cy.get(selectors.textContainer).eq(1).find(shirtTargetSelector).click({ scrollBehavior: false })

    cy.get(shirtCard).should('have.attr', 'data-selected', 'true')
      .wait(100)

    // The annotations view has to leave the bottom to bring the card back into view.
    cy.get('@annotationsScrollTopAtBottom').then((scrollTopAtBottom) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.lessThan', scrollTopAtBottom)
    })

    expectCardAlignedWithTarget(shirtCard, shirtTargetSelector, 0)
  })

  // Tests the bug in issue #1121 Bug: Overlap of annotations
  it('Should place the diplomatic annotation at the same position after its view is toggled off and on', () => {
    visitItem(chapter2, twoTextViewsConfig)

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // Nothing has scrolled the annotations view, so distances measured from its top edge are the cards' own
    // top values.
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('equal', 0)

    expectNoOverlappingCards()

    // Where the card lands in the freshly opened list is the reference the toggle has to reproduce.
    // It is read at runtime rather than pinned to a number, since the cards are as tall as the
    // machine's fonts make them.
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      cy.get(shirtCard).then(($card) => {
        cy.wrap(yInAnnotations(itemOf($card[0]), $annotationsScrollContainer[0])).as('shirtCardTopBeforeToggle')
      })
    })

    // The annotation targets the diplomatic text, so switching that view off takes its card out of
    // the annotations view entirely.
    toggleView(1)
    waitForAnnotations()
    cy.get(shirtCard).should('not.exist')

    // Switching it back on rebuilds the list and re-runs the alignment from scratch.
    toggleView(1)
    waitForAnnotations()
    cy.get(shirtCard).should('exist')

    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('equal', 0)

    // Same top as before: the rebuilt list has to measure the cards at the width they are rendered
    // at, otherwise they wrap a line taller than the stacking allowed for and the card is pushed
    // down.
    cy.get('@shirtCardTopBeforeToggle').then((topBeforeToggle) => {
      cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
        cy.get(shirtCard).should(($card) => {
          const top = yInAnnotations(itemOf($card[0]), $annotationsScrollContainer[0])
          expect(top, `card top ${top} vs ${topBeforeToggle} before the toggle`)
            .to.be.closeTo(topBeforeToggle, 0.5)
        })
      })
    })

    expectNoOverlappingCards()
  })

  it('Selecting an annotation of the second view makes that text the leading one', () => {
    visitItem(chapter1, twoTextViewsConfig)

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // Scroll the diplomatic text until its target stands in the middle of the view ...
    cy.get(selectors.textContainer).eq(1).then(($text) => {
      const text = $text[0]
      const targetEl = text.querySelector(diplomaticMiddleTargetSelector)
      const targetTop = targetEl.getBoundingClientRect().top - text.getBoundingClientRect().top + text.scrollTop
      cy.wrap(Math.round(targetTop - text.clientHeight / 2)).as('diplomaticScrollTop')
    })
    cy.get('@diplomaticScrollTop').then((diplomaticScrollTop) => {
      cy.get(selectors.textContainer).eq(1).scrollTo(0, diplomaticScrollTop, { duration: 500 })

      // ... then scroll the transcription to a different position: it leads now, and the annotations view
      // follows it. Once both texts are at rest the column groups anew for the diplomatic text, which
      // stands 150px further down: its entry stands at its target again.
      cy.get(selectors.textContainer).eq(0).scrollTo(0, diplomaticScrollTop - 150, { duration: 500 })
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.closeTo', diplomaticScrollTop - 150, 1)
      expectCardAlignedWithTarget(diplomaticMiddleCard, diplomaticMiddleTargetSelector)

      clickEntry(diplomaticMiddleCard)
      cy.get(diplomaticMiddleCard).should('have.attr', 'data-selected', 'true')

      // The diplomatic text leads: the annotations view takes over its scrollTop. Neither text moves.
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.closeTo', diplomaticScrollTop, 1)
      cy.get(selectors.textContainer).eq(1).its('0.scrollTop').should('be.closeTo', diplomaticScrollTop, 1)
      cy.get(selectors.textContainer).eq(0).its('0.scrollTop').should('be.closeTo', diplomaticScrollTop - 150, 1)
    })

    expectCardAlignedWithTarget(diplomaticMiddleCard, diplomaticMiddleTargetSelector)
  })

  it('Should open with the configured annotation already selected, scrolled to and aligned', () => {
    // selectedAnnotationId opens the annotations view on its own, so nothing here clicks anything.
    visitItem(chapter2, twoTextViewsConfig + preselectedLazarusConfig)
    waitForAnnotations()

    // 1. The annotation is the selected one, and its card is open in the detail overlay.
    cy.get(lazarusCard).should('have.attr', 'data-selected', 'true')
    cy.get(selectors.detailOverlay).find(`[data-annotation-row="${lazarusAnnotationId}"]`).should('exist')

    // 2. The transcription - the view the target lives in - scrolled down to it.
    cy.get(selectors.textContainer).eq(0).its('0.scrollTop').should('be.greaterThan', 0)

    // 3. The target itself is marked as selected in the text.
    cy.get(selectors.textContainer).eq(0).find(lazarusTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // 4. Once the detail overlay is closed, the annotations view follows the text down to the entry, which sits on
    // exactly the same y position as its target.
    closeDetailOverlay()
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 0)
    expectCardAlignedWithTarget(lazarusCard, lazarusTargetSelector, 0)
  })

  it('Should open a cross reference from annotation pointing to another annotation in a new panel, scrolledIntoView ' +
    '+ scroll its target and align it with its annotation', () => {
    // The collection on its own opens its first manifest and first item: Pride and Prejudice,
    // Chapter 1.
    cy.visit(`/e2e.html?${crossRefConfigFor('aligned')}`)
    cy.get('[data-cy="item-label"]').contains(prideChapter1.label)
    cy.get(selectors.textContainer).eq(0).find(prideChapter1.ready).should('exist')

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // The cross reference hangs off a span inside the annotation body, not off a target in the text -
    // so the click happens in the note of the annotation's card in the detail overlay.
    clickEntry(crossRefSourceCard)
    cy.get(selectors.detailOverlay).find(crossRefSpan).click()

    // The reference names where it points: the Moby-Dick manifest, item "1".
    cy.get(selectors.popover).should('be.visible').within(() => {
      cy.contains('p', 'Reference').should('exist')
      cy.contains('p', 'Moby-Dick').should('exist')
      cy.contains('p', '1').should('exist')
      cy.contains('button', 'Open in this Panel').should('exist')
      cy.contains('button', 'Open in new Panel').should('exist')
    })

    // The popover opens directly below the span it belongs to.
    cy.get(selectors.detailOverlay).find(crossRefSpan).then(($span) => {
      cy.get(selectors.popover).should(($popover) => {
        expect($popover[0].getBoundingClientRect().top, 'popover opens below the span')
          .to.be.greaterThan($span[0].getBoundingClientRect().bottom)
      })
    })

    cy.get(selectors.popover).contains('button', 'Open in new Panel').click()

    // a. The popover closes and b. the reference is opened next to the panel it was clicked in.
    cy.get(selectors.popover).should('not.exist')
    cy.get(selectors.panelsWrapper).find(selectors.panel).should('have.length', 2)

    const secondPanel = () => cy.get(selectors.panel).eq(1)

    // c. The new panel shows the referenced manifest and item.
    secondPanel().find('[data-cy="manifest-label"]').should('contain.text', 'Moby-Dick')
    secondPanel().find('[data-cy="item-label"]').should('contain.text', 'Page 1')

    // d. The annotations view scrolled down the list to the referenced annotation and selected it.
    secondPanel().find(ishmaelCard).should('have.attr', 'data-selected', 'true')

    // e. The target lives in the transcription, which is the first of the two text views the panel
    // was opened with. That view scrolled to the target and marks it as selected.
    secondPanel().find('[data-cy="content-type"]').eq(0).should('contain.text', 'transcription')
    secondPanel().find(selectors.textContainer).eq(0).find(ishmaelTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // f. The referenced annotation is open on the new panel's detail overlay. Once that is closed, both
    // areas have left their top and the entry sits at its target.
    secondPanel().find(selectors.detailOverlay).find(`[data-annotation-row="${apiUrl}/example/book2/page1/rev1/annotation-1"]`).should('exist')
    closeDetailOverlay(secondPanel)
    secondPanel().find(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 100)
    secondPanel().find(selectors.textContainer).eq(0).its('0.scrollTop').should('be.greaterThan', 100)

    secondPanel().should(($panel) => {
      const panel = $panel[0]
      const targetEl = panel.querySelectorAll(selectors.textContainer)[0].querySelector(ishmaelTargetSelector)
      assertEntryAtTarget(panel.querySelector(ishmaelCard), targetEl, panel.querySelector(selectors.annotationsScrollContainer))
    })
  })

  // The list mode renders the same cards in normal document flow, so there is no per card
  // positioning to check - but a selection has to move the annotations view and the text exactly as it does
  // in aligned mode. The tests below are the list mode counterparts of the ones above.

  it('Should scroll the text to the target when the annotation is selected in the list', () => {
    visitItem(chapter1, '', 'list')

    // Open the annotations view without touching the text, so the target is still off screen.
    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    cy.get(selectors.textContainer).its('0.scrollTop').should('equal', 0)

    // Bring the card 20% down the annotations view before selecting it, so the selection happens from a
    // scrolled annotations view position.
    scrollCardIntoAnnotationsAt(card, 0.2)

    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').as('annotationsScrollTopBeforeClick')

    cy.get(card).click({ scrollBehavior: false }).should('have.attr', 'data-selected', 'true')

    cy.get(selectors.textContainer).find(targetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // The text scrolls down to bring the target up to the card.
    cy.get(selectors.textContainer).its('0.scrollTop').should('be.greaterThan', 200)

    // Only the text moves: the card stays exactly where the annotations view was scrolled to.
    cy.get('@annotationsScrollTopBeforeClick').then((scrollTopBeforeClick) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop')
        .should('equal', scrollTopBeforeClick)
    })

    expectCardAlignedWithTarget(card, targetSelector)
  })

  it('Should scroll the list back to the annotation when its target is clicked in the text', () => {
    visitItem(chapter1, '', 'list')

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // The text has to be moved first: scrolling it drags the annotations view along with it, which would
    // undo the annotations view position the click is supposed to start from.
    scrollTargetTo(targetSelector, 0.5)

    // Park the annotations view at the very bottom, away from the card of the target about to be clicked.
    cy.get(selectors.annotationsScrollContainer).scrollTo('bottom', { duration: 1000 })
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 0)

    // From down there the card has been scrolled out of the annotations view viewport, so there is a real
    // scroll to make.
    cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
      cy.get(card).should(($card) => {
        const annotationsRect = $annotationsScrollContainer[0].getBoundingClientRect()
        expect($card[0].getBoundingClientRect().top, 'card sits outside the annotations view viewport')
          .to.not.be.within(annotationsRect.top, annotationsRect.bottom)
      })
    })

    cy.get(selectors.textContainer).its('0.scrollTop').as('textScrollTopBeforeClick')

    cy.get(selectors.textContainer).find(targetSelector).click({ scrollBehavior: false })

    cy.get(card).should('have.attr', 'data-selected', 'true')
      .wait(100)

    // The text stays where the user left it - the selection was made there, so moving it again
    // would pull it out from under them.
    cy.get('@textScrollTopBeforeClick').then((scrollTopBeforeClick) => {
      cy.get(selectors.textContainer).its('0.scrollTop').should('equal', scrollTopBeforeClick)
    })

    // Only the annotations view moves, and it moves far enough for the card to end up on exactly the same y
    // position as the clicked target - the same end state the aligned list positions its cards in.
    expectCardAlignedWithTarget(card, targetSelector, 0)
  })

  it('Should scroll the text and the annotation list independently of each other', () => {
    visitItem(chapter1, '', 'list')

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // Select in the text first: this is the state in which the aligned list keeps the annotations view glued
    // to the text scroll position, and the one the plain list has to stay out of.
    scrollTargetTo(targetSelector, 0.5)
    cy.get(selectors.textContainer).find(targetSelector).click({ scrollBehavior: false })
    cy.get(card).should('have.attr', 'data-selected', 'true')

    // The selection scrolls the list to the target, so wait for that scroll to settle - anything
    // measured while it is still running is a position on its way there.
    expectCardAlignedWithTarget(card, targetSelector, 0)

    // Scrolling the text leaves the list where it is.
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').then((annotationsScrollTopBefore) => {
      cy.get(selectors.textContainer).then(($text) => {
        cy.wrap($text[0]).scrollTo(0, $text[0].scrollTop + 400, { duration: 500 })
      })
      cy.wait(200)
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('equal', annotationsScrollTopBefore)
    })

    // And scrolling the list leaves the text where it is.
    cy.get(selectors.textContainer).its('0.scrollTop').then((textScrollTopBefore) => {
      cy.get(selectors.annotationsScrollContainer).then(($annotationsScrollContainer) => {
        cy.wrap($annotationsScrollContainer[0]).scrollTo(0, $annotationsScrollContainer[0].scrollTop + 400, { duration: 500 })
      })
      cy.wait(200)
      cy.get(selectors.textContainer).its('0.scrollTop').should('equal', textScrollTopBefore)
    })
  })

  it('Should open the list with the configured annotation already selected, scrolled to and aligned', () => {
    // selectedAnnotationId opens the annotations view on its own, so nothing here clicks anything.
    visitItem(chapter2, twoTextViewsConfig + preselectedLazarusConfig, 'list')
    waitForAnnotations()

    // 1. The annotations view scrolled down the list to the card instead of staying at the top.
    cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 0)
    expectCardInsideAnnotations(lazarusCard)

    // 2. The card is the selected one.
    cy.get(lazarusCard).should('have.attr', 'data-selected', 'true')
      .wait(100)

    // 3. The transcription - the view the target lives in - scrolled down to it.
    cy.get(selectors.textContainer).eq(0).its('0.scrollTop').should('be.greaterThan', 0)

    // 4. The target itself is marked as selected in the text.
    cy.get(selectors.textContainer).eq(0).find(lazarusTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // 5. The text was aligned with the card only after the annotations view had come to a stop, so both end
    // up on the same y position.
    expectCardAlignedWithTarget(lazarusCard, lazarusTargetSelector)
  })

  it('Should open a cross reference in a new panel in list mode, scrolled to and aligned', () => {
    cy.visit(`/e2e.html?${crossRefConfigFor('list')}`)
    cy.get('[data-cy="item-label"]').contains(prideChapter1.label)
    cy.get(selectors.textContainer).eq(0).find(prideChapter1.ready).should('exist')

    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()

    // The cross reference hangs off a span inside the annotation body in the annotations view, not off a
    // target in the text - so the click happens on the card.
    cy.get(crossRefSourceCard).find(crossRefSpan).click()
    cy.get(selectors.popover).should('be.visible')
    cy.get(selectors.popover).contains('button', 'Open in new Panel').click()

    cy.get(selectors.panelsWrapper).find(selectors.panel).should('have.length', 2)

    const secondPanel = () => cy.get(selectors.panel).eq(1)

    // The new panel opens on the referenced item with the referenced annotation selected.
    secondPanel().find('[data-cy="item-label"]').should('contain.text', 'Page 1')
    secondPanel().find(ishmaelCard).should('have.attr', 'data-selected', 'true')

    // The target lives in the transcription, the first of the two text views, which scrolled to it.
    secondPanel().find(selectors.textContainer).eq(0).find(ishmaelTargetSelector)
      .should('have.attr', 'data-annotation-selected', 'true')

    // Both areas left their top, and card and target sit on the same y position.
    secondPanel().find(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.greaterThan', 100)
    secondPanel().find(selectors.textContainer).eq(0).its('0.scrollTop').should('be.greaterThan', 100)

    secondPanel().should(($panel) => {
      const panel = $panel[0]
      const targetEl = panel.querySelectorAll(selectors.textContainer)[0].querySelector(ishmaelTargetSelector)
      const cardEl = panel.querySelector(ishmaelCard)
      const targetY = yInPanel(targetEl, panel)
      const cardY = yInPanel(cardEl, panel)

      expect(cardY, `card y ${cardY} vs target y ${targetY}`).to.be.closeTo(targetY, 1)
    })
  })
})
