# Cypress Backend API Testing

This project demonstrates end-to-end backend API testing using Cypress for the [Bondar Academy Conduit](https://conduit.bondaracademy.com/) application.

## What is tested?
- **User Signup and Login:** Automatically signs up a new user with random credentials and logs in before each test.
- **Article Creation:** Creates a new article with a unique title and verifies the request and response.
- **Popular Tags:** Checks that the popular tags ('Cypress', 'Automation', 'Testing') are displayed.
- **Global Feed Likes Count:** Verifies the like counts for articles in the global feed and tests favoriting functionality.
- **Delete Article (Intentional Negative Test):** Attempts to delete an article after creation and navigation.

## Positive Tests
- **Signup/Login:** Ensures a user can sign up and log in successfully.
- **Article Creation:** Verifies that a new article can be created and the backend responds with the correct status and data.
- **Tags Display:** Confirms that the expected tags are present on the page.
- **Likes Count:** Checks that the like counts are correct and updates after favoriting an article.

## Intentional Negative Test
- **Delete Article Navigation Error:**
  - The test tries to click the first article preview and navigate to the article detail page, then click the 'Delete Article' button.
  - Sometimes, Cypress throws a `detached DOM` error or fails to find the button because the page re-renders or navigation is slow.
  - This is intentional to demonstrate how UI changes and asynchronous rendering can affect test reliability.
  - The error shows the importance of waiting for elements to be visible and breaking up Cypress command chains.

## Why include this?
- It demonstrates both robust positive testing and a common pitfall in UI automation (detached DOM errors).
- Shows how to debug and improve test reliability in real-world scenarios.

## How to run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Open Cypress:
   ```bash
   npx cypress open
   ```
3. Run the tests in the Cypress UI or with:
   ```bash
   npx cypress run
   ```

## How to upload to GitHub
1. Initialize a git repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Cypress backend API tests"
   ```
2. Create a new repo on GitHub and follow the instructions to push your code:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin master
   ```

---

If you need help with the actual push or want a sample repo name, let me know!
