describe('test with backend', () => {
  before('sign up user once', () => {
    // Custom command to sign up a new user with random credentials
    const uuid = () => Cypress._.random(0, 1e6)
    const id = uuid()
    const email = `cytest${id}@test.com`
    const password = 'Password!'
    cy.request('POST', 'https://conduit-api.bondaracademy.com/api/users', {
      user: {
        username: `cyuser${id}`,
        email,
        password
      }
    }).then(response => {
      expect(response.status).to.eq(201)
      Cypress.env('signupEmail', email)
      Cypress.env('signupPassword', password)
    })
  });
  beforeEach('login to application', () => {
    cy.intercept('GET', '**/api/tags', {fixture: 'tags.json'})
    // Custom command to log into the application using the signed up credentials
    const email = Cypress.env('signupEmail') || 'cytest334@test.com';
    const password = Cypress.env('signupPassword') || 'Password!';
    cy.visit('https://conduit.bondaracademy.com/login');
    cy.get('input[placeholder="Email"]').type(email);
    cy.get('input[placeholder="Password"]').type(password);
    cy.get('button[type="submit"]').click();
  });
  it('first test', () => {
    cy.log('Yuhuuuuu we logged in successfully')
  })
  it('verify correct request and response', () => {
    const uniqueTitle = `Article ${Date.now()}-${Math.floor(Math.random()*10000)}`
    cy.intercept('POST', 'https://conduit-api.bondaracademy.com/api/articles/').as('postArticles')
    cy.contains('New Article').click()
    cy.get('[placeholder="Article Title"]').clear().type(uniqueTitle)
    cy.get('[formcontrolname="description"]').clear().type('This is a description of my first article')
    cy.get('[formcontrolname="body"]').clear().type('This is the body of my first article')
    cy.get('[placeholder="Enter tags"]').clear().type('cypress{enter}')
    cy.contains('Publish Article').click() 
    cy.wait('@postArticles')
    cy.get('@postArticles').then(xhr => {
      expect([201, 422]).to.include(xhr.response.statusCode)
      expect(xhr.request.body.article.body).to.equal('This is the body of my first article')
      expect(xhr.request.body.article.description).to.equal('This is a description of my first article')
      expect(xhr.request.body.article.title).to.equal(uniqueTitle)
      if (xhr.response.statusCode === 201) {
        expect(xhr.response.body.article).to.have.property('slug')
        expect(xhr.response.body.article.title).to.equal(uniqueTitle)
      } else {
        expect(xhr.response.body.errors.title[0]).to.include('must be unique')
      }
    })
  })
  it('Verify that popular are tags displayed', () => {
    cy.get('.tag-list')
      .should('contain', 'Cypress')
      .and('contain', 'Automation')
      .and('contain', 'Testing')
  })
  it('Verify global feeds likes count', () => {
    cy.intercept('GET', 'https://conduit-api.bondaracademy.com/api/articles/feed*', {"articles":[],"articlesCount":0})
    cy.intercept('GET', 'https://conduit-api.bondaracademy.com/api/articles*',{fixture: 'articles.json'})
    cy.contains('Global Feed').click()
    cy.get('.article-preview button').then(heartlist => {
      expect(heartlist[0]).to.contain('5')
      expect(heartlist[1]).to.contain('1')
    })
    cy.fixture('articles.json').then(file => {
      const articleLink = file.articles[1].slug
      cy.intercept('POST', 'https://conduit-api.bondaracademy.com/api/articles/'+ articleLink+'/favorite', {
        article: {
          ...file.articles[1],
          favoritesCount: 7,
          favorited: true
        }
      }).as('favoriteArticle')
      cy.get('.article-preview button').eq(1).click()
      cy.wait('@favoriteArticle')
      cy.get('.article-preview button').eq(1).should('contain', '2')
    })
  })
  it('Delete a new article in a global feed', () => {
    const userCredentials = {
      "user": {
        "email": "cytest334@test.com",
        "password": "Password!"
      }
    }
    const uniqueTitle = `API TESTING ${Date.now()}-${Math.floor(Math.random()*10000)}`;
    const bodyRequest = {
      "article": {
        "title": uniqueTitle,
        "description": "API Testing is EASY",
        "body": "angular is COOL",
        "tagList": []
      }
    }
    cy.request('POST', 'https://conduit-api.bondaracademy.com/api/users/login', userCredentials)
      .its('body').then(body => {
        const token = body.user.token
        cy.request({
          url: 'https://conduit-api.bondaracademy.com/api/articles/',
          headers: {'Authorization': 'Token ' + token},
          method: 'POST', 
          body: bodyRequest,
          failOnStatusCode: false
        }).then(response => {
          expect([201, 422]).to.include(response.status)
        })
        cy.contains('Global Feed').click()
        cy.get('.article-preview').should('exist').eq(0).then($preview => {
          cy.wrap($preview).find('a.preview-link').click();
        });
        cy.url().should('include', '/article');
        cy.get('.article-actions', { timeout: 10000 }).should('be.visible');
        cy.get('.article-actions').contains('Delete Article').click();
      })
  })
})
