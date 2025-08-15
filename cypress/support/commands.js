// Custom command to sign up a new user with random credentials
Cypress.Commands.add('signupNewUser', () => {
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
})

// Custom command to log into the application using the signed up credentials
Cypress.Commands.add('logintoApplication', () => {
  const email = Cypress.env('signupEmail') || 'cytest334@test.com';
  const password = Cypress.env('signupPassword') || 'Password!';
  cy.visit('https://conduit.bondaracademy.com/login');
  cy.get('input[placeholder="Email"]').type(email);
  cy.get('input[placeholder="Password"]').type(password);
  cy.get('button[type="submit"]').click();
});
