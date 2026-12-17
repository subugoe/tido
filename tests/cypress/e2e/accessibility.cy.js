import { panelSelectors } from '../support/panel-helpers'

// axe-core checks (WCAG 2.1 A/AA) of the main UI states. Each state waits until its content is
// rendered, so axe sees what a user sees. Violations are printed to the terminal with their rule id.
//
// KNOWN lists rules that currently fail in a state. They are skipped so the check still guards every
// other rule; remove a rule once it is fixed, never add one to make a new violation pass.

const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181'
const collection = `${apiUrl}/example/collections/example.json`
const baseConfig = `panels[0].collection=${collection}`

// button-name: the icon-only buttons of the rail (menu, new panel, share, settings), the item
// navigation (previous/next) and a Radix menu trigger have no accessible name - their tooltip is
// not one. color-contrast: the label of the "system" theme button in the settings.
const KNOWN = {
  panel: ['button-name'],
  panelDark: ['button-name'],
  annotations: ['button-name'],
  metadata: [],
  settings: ['button-name', 'color-contrast'],
}

// Waits until the annotations are matched to the text: only then do targets get their highlight and link
// styles, which axe has to see to check their contrast. The annotations toggle is enabled at that point and
// fades in from half opacity - axe would measure the label mid-transition.
const visitAndWait = (config) => {
  cy.visit(`/e2e.html?${config}`)
  cy.get(panelSelectors.panel).should('be.visible')
  cy.get(panelSelectors.textContainer).find('[data-annotation-ids]').should('exist')
  cy.get(panelSelectors.annotationsToggle).should('be.enabled').and('have.css', 'opacity', '1')
}

describe('Accessibility', () => {
  it('panel with text', () => {
    visitAndWait(baseConfig)
    cy.checkAccessibility('.tido', { skipRules: KNOWN.panel })
  })

  it('panel with text in dark mode', () => {
    visitAndWait(`${baseConfig}&theme[mode]=dark`)
    cy.checkAccessibility('.tido', { skipRules: KNOWN.panelDark })
  })

  it('panel with annotations list', () => {
    visitAndWait(`${baseConfig}&annotations.defaultMode=list`)
    cy.get(panelSelectors.annotationsToggle).first().click()
    cy.get(panelSelectors.annotationsView).should('be.visible')
    cy.get(panelSelectors.annotationsLoading).should('not.exist')
    cy.checkAccessibility('.tido', { skipRules: KNOWN.annotations })
  })

  it('metadata opened', () => {
    visitAndWait(baseConfig)
    cy.get('[data-cy="metadata-toggle"]').first().click()
    cy.get('[data-cy="metadata-content"]').should('be.visible')
    // The popover fades and zooms in - axe would measure the text contrast mid-transition
    cy.get('[data-cy="metadata-content"]').closest('[data-slot="popover-content"]')
      .should('have.css', 'opacity', '1')
      .and('have.css', 'transform', 'none')
    cy.checkAccessibility('.tido', { skipRules: KNOWN.metadata })
  })

  it('settings sidebar opened', () => {
    visitAndWait(baseConfig)
    cy.get('[data-cy="settings"]').click()
    cy.get('[data-cy="rail-title"]').should('be.visible')
    cy.checkAccessibility('.tido', { skipRules: KNOWN.settings })
  })
})
