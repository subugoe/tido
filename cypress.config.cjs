const { defineConfig } = require('cypress');

module.exports = defineConfig({
  video: true,
  viewportWidth: 1400,
  viewportHeight: 800,
  experimentalSourceRewriting: true,
  chromeWebSecurity: false,
  screenshotsFolder: 'tests/cypress/screenshots',
  downloadsFolder: 'tests/cypress/downloads',
  fixturesFolder: 'tests/cypress/fixtures',
  videosFolder: 'tests/cypress/videos',
  e2e: {
    baseUrl: 'http://localhost:2222',
    specPattern: 'tests/cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'tests/cypress/support/e2e.js',
    defaultCommandTimeout: 4000,
    setupNodeEvents(on) {
      // Terminal output for cy.task - the accessibility checks report their violations with it
      on('task', {
        log(message) {
          console.log(message)
          return null
        },
        table(rows) {
          console.table(rows)
          return null
        },
      })
    },
  },
});
