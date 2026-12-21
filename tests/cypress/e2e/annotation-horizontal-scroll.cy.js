import { panelSelectors } from '../support/panel-helpers'
import { isGrouped, itemOf } from '../support/aligned-helpers'

describe('Horizontal scrolling to a selected annotation', () => {

  const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181'
  const manifest = `${apiUrl}/example/manifests/wide-text.json`
  const item = `${apiUrl}/example/items/wide-text-page.json`

  // The item's text is a <pre> of forty unwrapped lines, each far wider than any text view.
  // "at the far right end" (#far-right) closes line 2, so it is off to the right until the text is
  // scrolled sideways. "08 at the start" (#line-start) opens line 8, so it is in view at scrollLeft 0.
  const farRightTarget = '#far-right'
  const lineStartTarget = '#line-start'
  const farRightId = `${apiUrl}/example/wide-text/annotation-1`
  const lineStartId = `${apiUrl}/example/wide-text/annotation-2`
  const cardFor = (id) => `[data-annotation="${id}"]`

  const selectors = {
    ...panelSelectors,
    detailOverlay: '[data-detail-overlay]',
    detailOverlayClose: '[data-cy="detail-overlay-close"]',
  }

  const configFor = (mode) => {
    const params = new URLSearchParams()
    params.set('annotations.defaultMode', mode)
    params.set('panels[0].manifest', manifest)
    params.set('panels[0].item', item)
    return params
  }

  const waitForAnnotations = () => {
    cy.get(selectors.annotationsView).should('be.visible')
    cy.get(selectors.annotationsLoading).should('not.exist')
  }

  const visit = (params) => {
    cy.visit(`/e2e.html?${params.toString()}`)
    cy.get(selectors.textContainer).find(farRightTarget).should('exist')
  }

  const open = (mode) => {
    visit(configFor(mode))
    cy.get(selectors.annotationsToggle).click()
    waitForAnnotations()
  }

  // The visible part of the text view, without its border and vertical scrollbar, in viewport
  // coordinates - the frame the scroll helper brings a target into.
  const viewOf = (text) => {
    const left = text.getBoundingClientRect().left + text.clientLeft
    return { left, right: left + text.clientWidth }
  }

  const expectTargetShownSideways = (target) => {
    cy.get(selectors.textContainer).should(($text) => {
      const text = $text[0]
      const { left, right } = text.querySelector(target).getBoundingClientRect()
      const view = viewOf(text)

      expect(left, `${target} starts inside the text view`).to.be.at.least(view.left - 1)
      expect(right, `${target} ends inside the text view`).to.be.at.most(view.right + 1)
    })
  }

  const expectTargetOffToTheRight = (target) => {
    cy.get(selectors.textContainer).should(($text) => {
      const text = $text[0]
      expect(text.scrollWidth, 'the text is wider than its view').to.be.greaterThan(text.clientWidth)
      expect(text.querySelector(target).getBoundingClientRect().left, `${target} lies off to the right`)
        .to.be.greaterThan(viewOf(text).right)
    })
  }

  // Selects an annotation through its card: in the list by clicking it, in the aligned column by
  // clicking its entry, or - for a member of a group - its row in the group's overlay. Neither moves
  // the annotations view or the text first, so only the selection scrolls.
  const selectCard = (mode, id) => {
    if (mode === 'list') {
      cy.get(cardFor(id)).click({ scrollBehavior: false })
    } else {
      cy.get(`[data-aligned-list] ${cardFor(id)}`).then(($entry) => {
        if (!isGrouped($entry[0])) {
          cy.wrap($entry).click({ scrollBehavior: false })
          return
        }
        cy.wrap(itemOf($entry[0])).children('button').first().click({ scrollBehavior: false })
        cy.get(`[data-annotation-row="${id}"] > button`).click()
      })
    }
    cy.get(cardFor(id)).should('have.attr', 'data-selected', 'true')
  }

  // The aligned column opens a selection as an overlay over its entry, which covers the other entries.
  const closeOverlay = (mode) => {
    if (mode !== 'aligned') return
    cy.get(selectors.detailOverlayClose).click()
    cy.get(selectors.detailOverlay).should('not.exist')
  }

  // The next item of the manifest is just as wide and tall. "01 page two" (#page2-start) opens its
  // first line, so it is in view only when the text starts at the top left.
  describe('navigating to another item', () => {
    it('Starts the text of the next item at the top left after the previous one was scrolled to the bottom right', () => {
      visit(configFor('list'))

      cy.get(selectors.textContainer).scrollTo('bottomRight')
      cy.get(selectors.textContainer).should(($text) => {
        expect($text[0].scrollLeft, 'scrolled to the right').to.be.greaterThan(0)
        expect($text[0].scrollTop, 'scrolled down').to.be.greaterThan(0)
      })

      cy.get(selectors.nextItemButton).click()
      cy.get(selectors.itemLabel).should('contain', 'Page 2')
      cy.get(selectors.textContainer).find('#page2-start').should('exist')

      cy.get(selectors.textContainer).should(($text) => {
        const text = $text[0]
        // page 2 is as wide and tall as page 1, so it could have kept page 1's position on both axes
        expect(text.scrollWidth, 'the text is wider than its view').to.be.greaterThan(text.clientWidth)
        expect(text.scrollHeight, 'the text is taller than its view').to.be.greaterThan(text.clientHeight)
        expect(text.scrollLeft, 'scrollLeft').to.equal(0)
        expect(text.scrollTop, 'scrollTop').to.equal(0)
      })
      expectTargetShownSideways('#page2-start')
    })
  })

  ;['list', 'aligned'].forEach((mode) => {
    describe(`${mode} mode`, () => {
      it('Scrolls the text sideways to a target off to the right when its annotation is selected', () => {
        open(mode)
        cy.get(selectors.textContainer).its('0.scrollLeft').should('equal', 0)
        expectTargetOffToTheRight(farRightTarget)

        selectCard(mode, farRightId)

        cy.get(selectors.textContainer).find(farRightTarget).should('have.attr', 'data-annotation-selected', 'true')
        cy.get(selectors.textContainer).its('0.scrollLeft').should('be.greaterThan', 0)
        expectTargetShownSideways(farRightTarget)
      })

      it('Scrolls the text back to a target at the start of a line', () => {
        open(mode)
        selectCard(mode, farRightId)
        expectTargetShownSideways(farRightTarget)
        closeOverlay(mode)

        selectCard(mode, lineStartId)

        expectTargetShownSideways(lineStartTarget)
        cy.get(selectors.textContainer).its('0.scrollLeft').should('be.lessThan', 1)
      })

      it('Leaves the text where it is sideways when the selected target is already in view', () => {
        open(mode)
        expectTargetShownSideways(lineStartTarget)

        selectCard(mode, lineStartId)

        cy.get(selectors.textContainer).find(lineStartTarget).should('have.attr', 'data-annotation-selected', 'true')
        // long enough for a smooth scroll to have started, had one been made
        cy.wait(300)
        cy.get(selectors.textContainer).its('0.scrollLeft').should('equal', 0)
      })

      it('Opens with a configured annotation scrolled into view sideways', () => {
        // selectedAnnotationId opens the annotations view on its own
        const params = configFor(mode)
        params.set('panels[0].selectedAnnotationId', farRightId)
        visit(params)
        waitForAnnotations()

        cy.get(cardFor(farRightId)).should('have.attr', 'data-selected', 'true')
        cy.get(selectors.textContainer).its('0.scrollLeft').should('be.greaterThan', 0)
        expectTargetShownSideways(farRightTarget)
      })
    })
  })
})
