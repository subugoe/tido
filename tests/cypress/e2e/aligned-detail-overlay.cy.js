import { panelSelectors } from '../support/panel-helpers'
import { isGrouped, openEntry, itemOf } from '../support/aligned-helpers'

// The detail overlay of the aligned annotations view: a selected annotation or an opened group shows as
// one overlay laid over its item, moving with it while the column keeps following the text.
describe('Aligned annotations detail overlay', () => {
  const apiUrl = Cypress.env('API_URL') || 'http://localhost:8181'
  const collection = `${apiUrl}/example/collections/example.json`
  const manifest = `${apiUrl}/example/manifests/book2.json`
  const item = `${apiUrl}/example/items/book2-page1.json`
  const annotationId = (name) => `${apiUrl}/example/book2/page1/rev1/${name}`

  const twoTextViews = [
    { label: 'Text', view: 'text', activeContentType: 'transcription', contentTypes: ['diplomatic', 'transcription'] },
    { label: 'Text', view: 'text', activeContentType: 'diplomatic', contentTypes: ['diplomatic', 'transcription'] },
    { view: 'annotations' },
  ].map((view) => `&panelViews[]=${encodeURIComponent(JSON.stringify(view))}`).join('')

  const selectors = {
    ...panelSelectors,
    overlay: '[data-detail-overlay]',
    overlayHeader: '[data-cy="detail-overlay-header"]',
    overlayClose: '[data-cy="detail-overlay-close"]',
    back: '[data-cy="detail-overlay-back"]',
    body: '[data-cy="annotation-body"]',
  }

  const overlay = () => cy.get(selectors.overlay)
  const row = (id) => `[data-annotation-row="${id}"]`

  // "watery part of the world" and "Narcissus" - two annotations of the transcription a few
  // paragraphs apart.
  const watery = annotationId('annotation-19')
  const narcissus = annotationId('annotation-29')

  const open = (extraConfig = '') => {
    cy.visit(`/e2e.html?annotations.defaultMode=aligned&panels[0].collection=${collection}&panels[0].manifest=${manifest}&panels[0].item=${item}${twoTextViews}${extraConfig}`)
    cy.get(selectors.textContainer).should('have.length', 2)
    cy.get(selectors.textContainer).eq(0).find('#watery-part').should('exist')
    cy.get(selectors.annotationsToggle).click()
    cy.get(selectors.annotationsLoading).should('not.exist')
    cy.get('[data-aligned-list]').should('exist')
  }


  // the item an annotation stands in: its entry, or the group it is a member of
  const itemFor = (id) => cy.get(`[data-aligned-list] [data-annotation="${id}"]`).then(($entry) => cy.wrap(itemOf($entry[0])))

  it('Opens an overlay over the entry with its body, and moves the focus to it', () => {
    open()
    openEntry(watery)

    overlay().should('be.visible')
    cy.get(selectors.overlay).should('have.length', 1)
    // a single annotation shows its body right away, without a row to expand
    overlay().find(row(watery)).find(selectors.body).should('contain.text', 'deliberately vague')
    cy.get(`[data-annotation="${watery}"]`).should('have.attr', 'data-selected', 'true')
    cy.get(selectors.textContainer).eq(0).find('#watery-part').should('have.attr', 'data-annotation-selected', 'true')

    // the overlay lies over the item it was opened from, the header where the item stands
    itemFor(watery).then(($item) => {
      overlay().should(($overlay) => {
        expect($overlay[0].getBoundingClientRect().top).to.be.closeTo($item[0].getBoundingClientRect().top, 1)
        expect($overlay[0].getBoundingClientRect().left).to.be.closeTo($item[0].getBoundingClientRect().left, 1)
      })
    })

    // the header takes the focus - or, for a member of a group, the row openEntry expanded
    cy.get(`[data-annotation="${watery}"]`).then(($entry) => {
      if (isGrouped($entry[0])) cy.focused().should('match', `${row(watery)} > button`)
      else cy.focused().should('have.attr', 'data-cy', 'detail-overlay-header')
    })
  })

  it('Shows one overlay at a time and switches it to the next selection', () => {
    open()
    openEntry(watery)

    // the column stays usable around the overlay: the next entry is selected through its target
    cy.get(selectors.textContainer).eq(0).find('#narcissus').click({ scrollBehavior: 'center' })
    cy.get(selectors.overlay).should('have.length', 1)
    overlay().find(row(narcissus)).should('exist')
    overlay().find(row(watery)).should('not.exist')
  })

  it('Opens a group as one overlay without a selection; several rows open, one of them selected', () => {
    open()
    openEntry(watery)

    cy.get('[data-annotation-group]').then(($groups) => {
      // a group watery is not a member of: opening it takes the selection away
      const $group = [...$groups].map((g) => Cypress.$(g)).find(($g) => $g.find(`[data-annotation="${watery}"]`).length === 0)
      const members = [...$group[0].querySelectorAll('[data-annotation]')].map((el) => el.getAttribute('data-annotation'))
      cy.wrap($group).children('button').click({ scrollBehavior: 'center', force: true })

      cy.get(selectors.overlay).should('have.length', 1)
      overlay().find('[data-annotation-row]').should('have.length', members.length)
      overlay().find('[data-annotation-row] > button[aria-expanded="true"]').should('have.length', 0)
      cy.get('[data-aligned-list] [data-selected]').should('not.exist')

      // a row selects its annotation; the next one opens next to it and takes the selection over
      overlay().find(row(members[0])).find('> button').click()
      overlay().find(row(members[0])).find('> button').should('have.attr', 'aria-expanded', 'true')
      cy.get(`[data-annotation="${members[0]}"]`).should('have.attr', 'data-selected', 'true')

      overlay().find(row(members[1])).find('> button').click()
      overlay().find(row(members[1])).find('> button').should('have.attr', 'aria-expanded', 'true')
      overlay().find(row(members[0])).find('> button').should('have.attr', 'aria-expanded', 'true')
      overlay().find(row(members[0])).should('not.have.attr', 'data-selected')
      cy.get(`[data-annotation="${members[1]}"]`).should('have.attr', 'data-selected', 'true')

      // a row that is open already takes the selection back, both stay open
      overlay().find(row(members[0])).find('> button').click()
      overlay().find('[data-annotation-row] > button[aria-expanded="true"]').should('have.length', 2)
      cy.get(`[data-annotation="${members[0]}"]`).should('have.attr', 'data-selected', 'true')

      // collapsed, the selected row takes its selection with it - the other row and the group stay open
      overlay().find(row(members[0])).find('> button').click()
      overlay().find(row(members[0])).find('> button').should('have.attr', 'aria-expanded', 'false')
      overlay().find(row(members[1])).find('> button').should('have.attr', 'aria-expanded', 'true')
      cy.get('[data-aligned-list] [data-selected]').should('not.exist')
      overlay().should('exist')

      // Escape takes one level at a time: the selected row, the rows still open, then the overlay
      overlay().find(row(members[0])).find('> button').click()
      cy.focused().type('{esc}')
      overlay().find(row(members[0])).find('> button').should('have.attr', 'aria-expanded', 'false')
      overlay().find(row(members[0])).find('> button').should('have.focus')
      cy.get('[data-aligned-list] [data-selected]').should('not.exist')
      cy.focused().type('{esc}')
      overlay().find('[data-annotation-row] > button[aria-expanded="true"]').should('have.length', 0)
      cy.focused().type('{esc}')
      overlay().should('not.exist')
    })
  })

  it('Keeps a selection that is a member of the group it opens, with its row expanded', () => {
    open()
    cy.get('[data-annotation-group]').first().then(($group) => {
      const member = $group[0].querySelector('[data-annotation]').getAttribute('data-annotation')
      openEntry(member)
      // the group opened again from the column, under its overlay
      cy.wrap($group).children('button').click({ force: true })
      cy.get(`[data-annotation="${member}"]`).should('have.attr', 'data-selected', 'true')
      overlay().find(row(member)).find('> button').should('have.attr', 'aria-expanded', 'true')
    })
  })

  it('Leaves nothing selected once closed and gives the focus back to the item it was opened from', () => {
    open()
    openEntry(watery)
    overlay().find(selectors.overlayClose).click()

    overlay().should('not.exist')
    cy.get(`[data-annotation="${watery}"]`).should('not.have.attr', 'data-selected')
    cy.get(selectors.textContainer).eq(0).find('#watery-part').should('not.have.attr', 'data-annotation-selected')
    itemFor(watery).then(($item) => {
      cy.focused().should(($focused) => expect($focused[0]).to.equal($item[0].querySelector(':scope > button')))
    })
  })

  it('Closes the overlay on Escape, on a click into the empty column and when its target is clicked again', () => {
    open()
    openEntry(watery)
    cy.focused().type('{esc}')
    // a member of a group gives up its row first, then the overlay closes
    cy.get(`[data-annotation="${watery}"]`).should('not.have.attr', 'data-selected')
    cy.get(`[data-annotation="${watery}"]`).then(($entry) => {
      if (isGrouped($entry[0])) cy.focused().type('{esc}')
    })
    overlay().should('not.exist')

    openEntry(watery)
    overlay().should('exist')
    // the padding left of the items belongs to the column, not to an entry - clear of the resize
    // handle on the edge of the pane
    cy.get(selectors.annotationsScrollContainer).then(($view) => {
      cy.wrap($view).click(6, $view[0].clientHeight / 2)
    })
    overlay().should('not.exist')
    cy.get(`[data-annotation="${watery}"]`).should('not.have.attr', 'data-selected')

    // a second click on the target takes the selection away: a single annotation's overlay closes, the
    // overlay of a group stays open with its row collapsed
    cy.get(selectors.textContainer).eq(0).find('#watery-part').click({ scrollBehavior: 'center' })
    overlay().should('exist')
    cy.get(selectors.textContainer).eq(0).find('#watery-part').click({ scrollBehavior: 'center' })
    cy.get(`[data-annotation="${watery}"]`).should('not.have.attr', 'data-selected')
    cy.get(`[data-annotation="${watery}"]`).then(($entry) => {
      if (isGrouped($entry[0])) overlay().find('[data-annotation-row] > button[aria-expanded="true"]').should('have.length', 0)
      else overlay().should('not.exist')
    })
  })

  it('Moves with its item while the text scrolls, and sticks to the edge once the item is gone', () => {
    open()
    openEntry(watery)
    overlay().should('be.visible')

    // a little further: the column follows the text and the overlay follows its item
    cy.get(selectors.textContainer).eq(0).then(($text) => {
      cy.wrap($text).scrollTo(0, $text[0].scrollTop + 60, { duration: 200 })
    })
    cy.get(selectors.textContainer).eq(0).then(($text) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.closeTo', $text[0].scrollTop, 1)
    })
    itemFor(watery).then(($item) => {
      overlay().should(($overlay) => expect($overlay[0].getBoundingClientRect().top).to.be.closeTo($item[0].getBoundingClientRect().top, 1))
    })
    overlay().find(selectors.back).should('not.exist')

    // far beyond: the overlay stays at the top of the view and leads back to its entry
    cy.get(selectors.textContainer).eq(0).then(($text) => {
      cy.wrap($text).scrollTo(0, $text[0].scrollTop + 2000, { duration: 200, ensureScrollable: false })
    })
    overlay().should('have.attr', 'data-edge', 'top')
    cy.get(selectors.annotationsScrollContainer).then(($view) => {
      overlay().should(($overlay) => expect($overlay[0].getBoundingClientRect().top).to.be.closeTo($view[0].getBoundingClientRect().top, 1))
    })
    overlay().find(selectors.back).click()
    overlay().should('not.have.attr', 'data-edge')
  })

  it('Cuts a long body after six lines and shows it in full on demand', () => {
    // make the body of "watery part of the world" long enough to be cut
    cy.intercept('GET', '**/annotationPage/book2-page1.json', (req) => {
      req.continue((res) => {
        const annotation = res.body.items.find((a) => a.id === watery)
        annotation.body.value = `<p>${'The watery part of the world draws every land walker down to the sea. '.repeat(8)}</p>`
      })
    })
    open()
    openEntry(watery)

    const body = () => overlay().find(row(watery)).find(selectors.body)
    body().should(($body) => expect($body[0].scrollHeight).to.be.greaterThan($body[0].clientHeight))
    overlay().find(row(watery)).contains('button', 'Show full text')
      .should('have.attr', 'aria-expanded', 'false')
      .click()
      .should('have.attr', 'aria-expanded', 'true')
      .and('contain.text', 'Show less')
    body().should(($body) => expect($body[0].scrollHeight).to.equal($body[0].clientHeight))
  })

  it('Moves the entries of a text that does not lead to where its targets stand', () => {
    open()
    const diplomatic = annotationId('annotation-diplomatic-3')
    const entry = () => cy.get(`[data-aligned-list] [data-annotation="${diplomatic}"]`)
    // the item of the diplomatic entry stands at its target on screen - a member of a group stands
    // at it as long as its target lies within the group (group height and gap). Retried, as the
    // column groups anew only once the texts have come to rest.
    const standsAtTarget = () => entry().should(($entry) => {
      const target = Cypress.$(`[data-annotation-ids*="${diplomatic}"]`)[0]
      const offset = itemOf($entry[0]).getBoundingClientRect().top - target.getBoundingClientRect().top
      if (isGrouped($entry[0])) expect(offset, 'target within its group').to.be.within(-36, 1)
      else expect(offset, 'entry at its target').to.be.closeTo(0, 1)
    })

    // both texts at their top: the entry stands at its target
    standsAtTarget()

    // the transcription leads further down while the diplomatic text stays: once the texts are at
    // rest, the column groups again and the diplomatic entry stands at its target on screen
    cy.get(selectors.textContainer).eq(0).scrollTo(0, 600, { duration: 300 })
    cy.get(selectors.textContainer).eq(1).its('0.scrollTop').should('equal', 0)
    cy.get(selectors.textContainer).eq(0).then(($text) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.closeTo', $text[0].scrollTop, 1)
    })
    standsAtTarget()

    // scrolled along, the diplomatic text leads itself: its entry still stands at its target
    cy.get(selectors.textContainer).eq(1).scrollTo(0, 600, { duration: 300, ensureScrollable: false })
    cy.get(selectors.textContainer).eq(1).then(($text) => {
      cy.get(selectors.annotationsScrollContainer).its('0.scrollTop').should('be.closeTo', $text[0].scrollTop, 1)
    })
    standsAtTarget()
  })

  describe('Child annotations', () => {
    // The Great Gatsby, Page 2: annotation-1 targets #valley in the transcription, and a chain of
    // annotations hangs off it, each one targeting the body of the one before.
    const gatsby = (name) => `${apiUrl}/example/book3/page2/rev1/${name}`
    const root = gatsby('annotation-1')
    const level2 = gatsby('annotation-L2-1')
    const level3 = gatsby('annotation-L3-1')

    beforeEach(() => {
      // The page is short enough to fit its view. Paragraphs around it make it scroll, so a text
      // that has to keep its place while columns open has room to be scrolled back to it.
      const filler = '<p>Filler paragraph that makes the transcription long enough to scroll. </p>'.repeat(30)
      cy.intercept('GET', '**/html/book3-page2_transcription.html', (req) => {
        req.continue((res) => {
          res.body = res.body.replace('<body>', `<body>${filler}`).replace('</body>', `${filler}</body>`)
        })
      })
      const view = encodeURIComponent(JSON.stringify({ label: 'Text', view: 'text', activeContentType: 'transcription' }))
      const annotationsView = encodeURIComponent(JSON.stringify({ view: 'annotations' }))
      cy.request(collection).its('body.manifests').then((manifests) => {
        cy.request(manifests[2]).its('body.items').then((items) => {
          cy.visit(`/e2e.html?annotations.defaultMode=aligned&panels[0].collection=${collection}&panelViews[]=${view}&panelViews[]=${annotationsView}&panels[0].manifest=${manifests[2]}&panels[0].item=${items[1]}`)
        })
      })
      cy.get(selectors.textContainer).find('#valley').should('exist')
      cy.get(selectors.annotationsToggle).click()
      cy.get(selectors.annotationsLoading).should('not.exist')
      openEntry(root)
    })

    const column = () => cy.get('[data-child-annotation-column]')
    const link = (id) => overlay().find(`[data-child-annotation-link="${id}"] > button`)
    const rect = ($el) => $el[0].getBoundingClientRect()

    it('Lists the child annotations under the body and opens the chosen one in a column right of the list', () => {
      overlay().find(row(root)).contains('h4', 'Child annotations (1)')
      column().should('not.exist')

      link(level2).click()
      link(level2).should('have.attr', 'aria-expanded', 'true')

      // the column shows the chosen child annotation with its body - one level only, so none of its own
      // child annotations, though it has one
      column().should('be.visible')
      column().find('nav').should('contain.text', 'post-war wasteland tradition')
      column().find('[data-cy="column-body"]').find(selectors.body).should('contain.text', 'post-war wasteland tradition')
      column().find('[data-cy="column-show-in-text"]').should('contain.text', 'Show in text')
      column().find(`[data-child-annotation-link="${level3}"]`).should('not.exist')
      column().find('h4').should('not.exist')

      // right of the aligned list, under the header of the annotations view, which spans both
      column().then(($column) => {
        cy.get('[data-aligned-list]').should(($list) => {
          expect(rect($column).left, 'right of the list').to.be.at.least(rect($list).right - 1)
        })
        cy.get(selectors.annotationsHeader).should(($header) => {
          expect(rect($header).right, 'header over the column').to.be.closeTo(rect($column).right, 1)
        })
      })
    })

    it('Takes its room from the text, not from the panel', () => {
      cy.get('[data-cy="panel-container"]').then(($panel) => {
        const panelWidth = rect($panel).width
        cy.get(selectors.textContainer).then(($text) => {
          const textWidth = rect($text).width
          link(level2).click()
          column().should('be.visible')
          cy.get('[data-cy="panel-container"]').should(($after) => expect(rect($after).width).to.be.closeTo(panelWidth, 1))
          cy.get(selectors.textContainer).should(($after) => expect(rect($after).width).to.be.lessThan(textWidth - 1))

          // closed, the text gets its width back
          column().find('[data-cy="column-close"]').click()
          column().should('not.exist')
          link(level2).should('have.attr', 'aria-expanded', 'false')
          cy.get(selectors.textContainer).should(($after) => expect(rect($after).width).to.be.closeTo(textWidth, 1))
        })
      })
    })

    it('Opens a child annotation when its target is clicked in the body', () => {
      overlay().find(row(root)).find(selectors.body).find('#ash-valley-decay').click()
      column().should('be.visible')
      link(level2).should('have.attr', 'aria-expanded', 'true')
    })

    it('Opens no level below the column', () => {
      link(level2).click()
      // the target of the next child annotation in the body of the column selects it, and the column
      // stays with the child annotation it hangs off
      column().find('[data-cy="column-body"]').find('#wasteland-tradition').click()
      column().should('have.length', 1).find('nav').should('contain.text', 'post-war wasteland tradition')
      link(level2).should('have.attr', 'aria-expanded', 'true')
    })

    it('Keeps the annotation in its text where it stood when the column opens', () => {
      cy.get(selectors.textContainer).find('#valley').then(($target) => {
        const before = $target[0].getBoundingClientRect().top
        link(level2).click()
        column().should('be.visible')
        cy.get(selectors.textContainer).find('#valley').should(($after) => {
          expect($after[0].getBoundingClientRect().top).to.be.closeTo(before, 1)
        })
      })
    })

    it('Closes the column on Escape, then the overlay', () => {
      link(level2).click()
      column().should('be.visible')
      column().find('[data-cy="column-close"]').focus()

      cy.focused().type('{esc}')
      column().should('not.exist')
      link(level2).should('have.attr', 'aria-expanded', 'false').and('have.focus')

      cy.focused().type('{esc}')
      overlay().should('not.exist')
      cy.get('[data-aligned-list] [data-selected]').should('not.exist')
    })
  })
})
