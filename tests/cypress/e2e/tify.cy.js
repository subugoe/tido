const manifest = 'http://localhost:8181/example/manifests/tify-iiif.json'
const item = 'http://localhost:8181/example/items/tify-iiif-page.json'
const imageContainer = '[data-image-container]'
const header = '[data-cy="image-view-header"]'

describe('The image view is rendered by Tify', () => {
  it('mounts Tify with the IIIF image service', () => {
    cy.visit(`/e2e.html?panels[0].manifest=${manifest}&panels[0].item=${item}`)
    cy.get(`${imageContainer} .tify`, { timeout: 20000 }).should('be.visible')
    cy.get(`${imageContainer} .tify-media`).should('exist')
    cy.get(`${imageContainer} .openseadragon-canvas`, { timeout: 20000 }).should('exist')
  })

  it('renders the TIDO image actions and the controls of Tify', () => {
    cy.visit(`/e2e.html?panels[0].manifest=${manifest}&panels[0].item=${item}`)
    cy.get(header).should('be.visible')
    cy.get('[data-cy="image-view-label"]').should('contain', 'Image')
    cy.get(`${header} button[title="Zoom In"]`).should('be.visible')
    cy.get(`${imageContainer} .tify-media-buttons.-controls`).should('be.visible')
    cy.get(`${imageContainer} .tify-media-buttons.-controls button[title="Rotate"]`).should('be.visible')
    cy.get(`${imageContainer} .tify-media-buttons.-controls button[aria-label="Toggle image filters"]`).should('be.visible')
    // page navigation is TIDO's job - the panel already has it
    cy.get(`${imageContainer} .tify-media-buttons.-pagination`).should('not.be.visible')
  })

  it('keeps the image view working when the forwarded zoom action is used', () => {
    cy.visit(`/e2e.html?panels[0].manifest=${manifest}&panels[0].item=${item}`)
    cy.get(`${imageContainer} .openseadragon-canvas`, { timeout: 20000 }).should('exist')
    cy.get(`${header} button[title="Zoom In"]`).click()
    cy.get(`${imageContainer} .openseadragon-canvas`).should('exist')
  })

  it('follows the dark theme', () => {
    cy.visit(`/e2e.html?panels[0].manifest=${manifest}&panels[0].item=${item}&theme[mode]=dark`)
    cy.get(`${imageContainer} .tify`, { timeout: 20000 }).should('have.class', '-dark')
    cy.get(`${imageContainer} .tify`).should($tify => {
      expect(window.getComputedStyle($tify[0]).colorScheme).to.equal('dark')
    })
  })
})
