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

    it('opens on tap on mobile', () => {
      cy.viewport('iphone-x')
      openFirstPhoto()
      cy.get(dialog).contains('p', 'Senior Recital').should('be.visible')
    })
  })
})
