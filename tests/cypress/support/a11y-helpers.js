// Accessibility checks with axe-core (via cypress-axe).
//
// `cy.checkAccessibility()` runs the WCAG 2.1 A/AA rules against the TIDO root and fails on any
// violation, printing each one (rule, impact, affected nodes) to the terminal. Pass `skipRules`
// for violations that are known and tracked, so the check still catches every other rule.

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

const logViolations = (violations) => {
  cy.task('log', `${violations.length} accessibility violation(s):`)
  cy.task('table', violations.map(({ id, impact, description, nodes }) => ({
    rule: id,
    impact,
    description,
    nodes: nodes.length,
    targets: nodes.map((node) => node.target.join(' ')).join(', '),
  })))
}

Cypress.Commands.add('checkAccessibility', (context = '.tido', { skipRules = [] } = {}) => {
  cy.injectAxe()
  cy.checkA11y(context, {
    runOnly: { type: 'tag', values: WCAG_TAGS },
    rules: Object.fromEntries(skipRules.map((id) => [id, { enabled: false }])),
  }, logViolations)
})
