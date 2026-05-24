/**
 * Jest config for the React frontend.
 *
 * - jsdom env so MUI / React Testing Library can mount components
 * - babel-jest for JSX + modern syntax
 * - The api/_client.js module imports `import.meta.env` (a Vite-only
 *   token). Tests opt into a manual mock at src/api/__mocks__/_client.js
 *   by calling `jest.mock('../api/_client.js')` at the top of the file.
 */
module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{js,jsx}'],
  // jest-dom registers `expect.extend(...)` — must run AFTER Jest's globals
  // are wired, so it goes in setupFilesAfterEnv.
  setupFilesAfterEnv: ['<rootDir>/jest.setup.cjs'],
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(@?react|@?testing-library|@mui|react-router|react-router-dom|@emotion)/)',
  ],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(png|jpg|jpeg|gif|svg|webp)$': '<rootDir>/src/__tests__/__mocks__/fileMock.cjs',
    // vite-plugin-pwa virtual modules don't exist outside Vite.
    '^virtual:pwa-register/react$': '<rootDir>/src/__tests__/__mocks__/pwaRegisterMock.cjs',
    '^virtual:pwa-register$': '<rootDir>/src/__tests__/__mocks__/pwaRegisterMock.cjs',
  },
};
