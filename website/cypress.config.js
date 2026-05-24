import { defineConfig } from 'cypress';

/**
 * Cypress E2E configuration.
 *
 * Assumes:
 *   - The frontend dev server is reachable at http://localhost:5173
 *   - The backend API server is reachable at http://localhost:4000
 *
 * Run both before invoking Cypress:
 *   (terminal 1)  cd backend && npm run dev
 *   (terminal 2)  npm run dev
 *   (terminal 3)  npm run cypress:open   # or cypress:run for headless
 */
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx}',
    video: false,
    screenshotOnRunFailure: false,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    viewportWidth: 1280,
    viewportHeight: 800,
    env: {
      API_URL: 'http://localhost:4000',
    },
  },
});
