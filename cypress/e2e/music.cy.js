describe('Music', () => {
  beforeEach(() => {
    cy.visit('/music')
    cy.waitForLogoAnimations()
  })

  describe('meta tags', () => {
    it('title', () => {
      const title = 'Music | Ryan Rishi'
      cy.title().should('eq', title)
      cy.get('head meta[property="og:title"]').should('have.attr', 'content', title)
    })
  })

  it('renders the music page', () => {
    cy.get('h1').contains('Music').scrollIntoView()
    cy.percySnapshot('Music')
  })

  it('Senior Recital', () => {
    cy.get('h1').contains('Senior Recital').scrollIntoView()
  })

  it('Percussion Covers', () => {
    cy.get('h1').contains('Percussion Covers').scrollIntoView()
  })

  it('Lightbulb Ensemble', () => {
    cy.get('h1').contains('Lightbulb Ensemble').scrollIntoView()
  })

  it('Drumline', () => {
    cy.get('h1').contains('Drumline').scrollIntoView()
  })

  it('Recording', () => {
    cy.get('h1').contains('Recording').scrollIntoView()
  })

  describe('photo mosaic', () => {
    const dialog = '[role="dialog"][aria-label="Playing marimba on a dark stage"]'

    const openFirstPhoto = () => {
      cy.get('figure button').first().scrollIntoView()
      cy.get('figure button').first().click()
      cy.get(dialog).should('be.visible')
    }

    it('enlarges a photo with its caption', () => {
      openFirstPhoto()
      cy.get(dialog).within(() => {
        cy.get('img[alt="Playing marimba on a dark stage"]').should('be.visible')
        cy.contains('p', 'Senior Recital').should('be.visible')
      })
      cy.get(dialog).find('button').then(($button) => {
        const { top, bottom, left, right } = $button[0].getBoundingClientRect()
        cy.window().then((win) => {
          expect(top).to.be.at.least(0)
          expect(left).to.be.at.least(0)
          expect(bottom).to.be.at.most(win.innerHeight)
          expect(right).to.be.at.most(win.innerWidth)
        })
      })
      cy.get('html').should('have.css', 'overflow', 'hidden')
    })

    it('closes on Escape', () => {
      openFirstPhoto()
      cy.get('body').type('{esc}')
      cy.get(dialog).should('not.exist')
      cy.get('html').should('not.have.css', 'overflow', 'hidden')
    })

    it('closes on a click on the backdrop', () => {
      openFirstPhoto()
      cy.get(dialog).click('topLeft')
      cy.get(dialog).should('not.exist')
    })

    it('closes on a click on the enlarged photo', () => {
      openFirstPhoto()
      cy.get(dialog).find('button').click()
      cy.get(dialog).should('not.exist')
    })

    it('makes the page behind it inert', () => {
      openFirstPhoto()
      cy.get('header').closest('body > *').should('have.attr', 'inert')
      cy.get(dialog).should('not.have.attr', 'inert')
      cy.get('body').type('{esc}')
      cy.get('header').closest('body > *').should('not.have.attr', 'inert')
    })

    it('returns focus to the photo after it closes', () => {
      openFirstPhoto()
      cy.get('body').type('{esc}')
      cy.get(dialog).should('not.exist')
      cy.focused().find('img').should('have.attr', 'alt', 'Playing marimba on a dark stage')
    })

    it('keeps the photo and a long caption on screen after rotating to landscape', () => {
      const superBowl = '[role="dialog"][aria-label="Playing drum set on an outdoor stage at Santa Clara University"]'

      cy.viewport(375, 812)
      cy.get('img[alt="Playing drum set on an outdoor stage at Santa Clara University"]').scrollIntoView()
      cy.get('img[alt="Playing drum set on an outdoor stage at Santa Clara University"]').click()
      cy.get(superBowl).should('be.visible')
      cy.viewport(812, 375)

      cy.get(superBowl).find('button').should(($button) => {
        expect($button[0].getBoundingClientRect().bottom).to.be.at.most(375)
      })
      cy.get(superBowl).contains('p', 'Super Bowl 50').should(($caption) => {
        expect($caption[0].getBoundingClientRect().bottom).to.be.at.most(375)
      })
    })

    it('opens on tap on mobile', () => {
      cy.viewport('iphone-x')
      openFirstPhoto()
      cy.get(dialog).contains('p', 'Senior Recital').should('be.visible')
    })
  })
})
