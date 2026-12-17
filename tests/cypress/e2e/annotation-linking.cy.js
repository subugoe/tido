import { panelSelectors } from '../support/panel-helpers'
import { openEntry } from '../support/aligned-helpers'

// Annotations with the motivation 'linking' show their body as text and open their link in a new tab
// through a link action - in the popover, in the list and in the aligned column. Any other annotation
// keeps its body as it is delivered.
describe('Linking annotations', () => {

  const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181'
  const collection = `${apiUrl}/example/collections/example.json`
  const manifest = `${apiUrl}/example/manifests/book3.json`
  const item = `${apiUrl}/example/items/book3-page1.json`
  const annotation = (id) => `${apiUrl}/example/book3/page1/rev1/${id}`

  // the linking annotations of The Great Gatsby, page 1
  const wikipedia = annotation('annotation-link-1') // linking, at #buchanans
  const commentingAndLinking = annotation('annotation-link-2') // commenting and linking, at #father
  const unsafe = annotation('annotation-link-3') // linking to javascript:, at #father
  const comment = annotation('annotation-4') // commenting with a link in its body, at #buchanans

  const selectors = {
    ...panelSelectors,
    linkAction: '[data-cy="annotation-link-action"]',
    popoverContent: '[data-cy="annotation-popover-content"]',
    popoverItem: '[data-cy="popover-annotation-item"]',
    tooltipItem: '[data-cy="popover-tooltip-item"]',
    tooltipLinkIcon: '[data-cy="tooltip-link-icon"]',
    tooltipOpenButton: '[data-cy="tooltip-open-button"]',
  }

  const open = (mode, { tooltipTypes = [] } = {}) => {
    const params = new URLSearchParams()
    params.set('annotations.defaultMode', mode)
    tooltipTypes.forEach((type) => params.append('annotations.tooltipTypes[]', type))
    params.set('panels[0].collection', collection)
    params.set('panels[0].manifest', manifest)
    params.set('panels[0].item', item)
    params.append('panelViews[]', JSON.stringify({
      label: 'Text',
      view: 'text',
      activeContentType: 'transcription',
      contentTypes: ['transcription', 'diplomatic', 'normalized'],
    }))
    params.append('panelViews[]', JSON.stringify({ view: 'annotations', visible: true }))

    cy.visit(`/e2e.html?${params.toString()}`)
    cy.get(selectors.itemLabel).contains('Page 1')
  }

  // Cypress cannot follow a link into a new tab: the click goes through to the app, the navigation does not
  const clickWithoutNavigating = ($link) => {
    $link.on('click', (e) => e.preventDefault())
    cy.wrap($link).click()
  }

  const target = (selector) => cy.get(selectors.textContainer).find(selector)
  const card = (id) => cy.get(selectors.annotationsView).find(`[data-annotation="${id}"]`)

  describe('in the list', () => {
    beforeEach(() => open('list'))

    it('shows the body of a linking annotation as text and its link as an action', () => {
      card(wikipedia).should('contain.text', 'The Great Gatsby on Wikipedia')
      card(wikipedia).find('[data-text-wrapper], a:not([data-cy])').should('not.exist')
      card(wikipedia).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
        .and('have.attr', 'target', '_blank')
        .and('have.attr', 'rel', 'noopener noreferrer')
    })

    it('keeps the type of an annotation that is commenting and linking', () => {
      card(commentingAndLinking).should('contain.text', 'Comment')
        .and('contain.text', 'Nick Carraway on Wikipedia')
      card(commentingAndLinking).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/Nick_Carraway')
    })

    it('does not select the annotation when its link is opened', () => {
      card(wikipedia).find(selectors.linkAction).then(clickWithoutNavigating)
      card(wikipedia).should('not.have.attr', 'data-selected')
    })

    it('has no link action for a link that is not http(s)', () => {
      card(unsafe).should('contain.text', 'An unsafe link')
      card(unsafe).find(selectors.linkAction).should('not.exist')
      card(unsafe).find('a').should('not.exist')
    })

    it('leaves the body of any other annotation as it is delivered', () => {
      card(comment).find(selectors.linkAction).should('not.exist')
      card(comment).find('a[href="https://en.wikipedia.org/wiki/Great_Neck,_New_York"]')
        .should('not.have.attr', 'target')
    })
  })

  describe('in the aligned column', () => {
    beforeEach(() => open('aligned'))

    const row = (id) => cy.get(`[data-detail-overlay] [data-annotation-row="${id}"]`)

    it('shows the link action beside the entry and the row of a linking annotation', () => {
      cy.get(`[data-aligned-list] [data-annotation="${wikipedia}"]`).parent().find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')

      openEntry(wikipedia)
      row(wikipedia).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
      row(wikipedia).find('[data-cy="annotation-body"]')
        .should('contain.text', 'The Great Gatsby on Wikipedia')
        .find('a').should('not.exist')
    })

    it('does not toggle the row when its link is opened', () => {
      openEntry(wikipedia)
      row(wikipedia).find('> button').should('have.attr', 'aria-expanded', 'true')
      row(wikipedia).find(selectors.linkAction).then(clickWithoutNavigating)
      row(wikipedia).find('> button').should('have.attr', 'aria-expanded', 'true')
    })

    it('has no link action for any other annotation', () => {
      openEntry(comment)
      row(comment).find(selectors.linkAction).should('not.exist')
    })
  })

  // A target opens the popover only with more than one annotation: #buchanans and #father have two each.
  describe('in the popover', () => {
    beforeEach(() => open('list'))

    const popoverItem = (id) => cy.get(selectors.popoverContent).find(`${selectors.popoverItem}[data-annotation="${id}"]`)

    it('shows a linking annotation of a target with its link action, any other without', () => {
      target('#buchanans').click()

      popoverItem(wikipedia).should('contain.text', 'The Great Gatsby on Wikipedia')
      popoverItem(wikipedia).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
        .and('have.attr', 'target', '_blank')
      popoverItem(comment).find(selectors.linkAction).should('not.exist')
    })

    it('has no link action for a link that is not http(s)', () => {
      target('#father').click()

      popoverItem(commentingAndLinking).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/Nick_Carraway')
      popoverItem(unsafe).should('contain.text', 'An unsafe link')
      popoverItem(unsafe).find(selectors.linkAction).should('not.exist')
    })

    it('does not select the annotation when its link is opened', () => {
      target('#buchanans').click()

      popoverItem(wikipedia).find(selectors.linkAction).then(clickWithoutNavigating)
      popoverItem(wikipedia).should('not.have.attr', 'data-selected')
      card(wikipedia).should('not.have.attr', 'data-selected')
    })
  })

  describe('as tooltip in the popover', () => {
    // the Reference type of the Wikipedia link configured as tooltip type
    beforeEach(() => open('list', { tooltipTypes: ['Reference'] }))

    it('makes the whole tooltip item the link, with the open in a new tab overlay instead of the link action', () => {
      target('#buchanans').click()

      cy.get(`${selectors.tooltipItem}[data-annotation="${wikipedia}"]`).as('tooltip')
      cy.get('@tooltip').should('match', 'a')
        .and('have.attr', 'href', 'https://en.wikipedia.org/wiki/The_Great_Gatsby')
        .and('have.attr', 'target', '_blank')
        .and('have.attr', 'rel', 'noopener noreferrer')
        .and('contain.text', 'The Great Gatsby on Wikipedia')
      cy.get('@tooltip').find(selectors.linkAction).should('not.exist')
    })

    it('shows the external link icon right away, centered, where the open in a new tab button shows its icon', () => {
      target('#buchanans').click()

      cy.get(`${selectors.tooltipItem}[data-annotation="${wikipedia}"]`).as('tooltip')
      cy.get('@tooltip').find(selectors.tooltipLinkIcon).should('be.visible')
      // Cypress cannot trigger CSS :hover: the button is shown as the hover shows it, to compare the icons
      cy.get('@tooltip').find(selectors.tooltipOpenButton).invoke('css', 'display', 'flex')
      cy.get('@tooltip').then(($tooltip) => {
        const icon = $tooltip.find(selectors.tooltipLinkIcon)[0].getBoundingClientRect()
        const buttonIcon = $tooltip.find(`${selectors.tooltipOpenButton} svg`)[0].getBoundingClientRect()
        expect(buttonIcon.left).to.be.closeTo(icon.left, 0.5)
        expect(buttonIcon.top).to.be.closeTo(icon.top, 0.5)
        expect(buttonIcon.width).to.be.closeTo(icon.width, 0.5)
        // both centered vertically in the item
        const item = $tooltip[0].getBoundingClientRect()
        expect(icon.top + icon.height / 2).to.be.closeTo(item.top + item.height / 2, 0.5)
      })
    })

    it('keeps the link action for a linking annotation that is not a tooltip', () => {
      target('#father').click()

      cy.get(`${selectors.popoverItem}[data-annotation="${commentingAndLinking}"]`).find(selectors.linkAction)
        .should('have.attr', 'href', 'https://en.wikipedia.org/wiki/Nick_Carraway')
    })

    it('shows a linking tooltip without an http(s) link as text, not as a link', () => {
      target('#father').click()

      cy.get(`${selectors.tooltipItem}[data-annotation="${unsafe}"]`)
        .should('not.match', 'a')
        .and('contain.text', 'An unsafe link')
        .find('a').should('not.exist')
    })
  })
})
