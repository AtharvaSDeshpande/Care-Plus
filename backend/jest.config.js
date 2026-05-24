/**
 * Jest config — runs against the ESM source as-is (no Babel transform).
 * `--experimental-vm-modules` (in the npm script) lets Node import .js as ESM.
 *
 * `--runInBand` keeps Mongo memory-server use to a single process so we
 * don't spin up multiple in-memory clusters and exhaust the box.
 */
export default {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  transform: {},
  moduleFileExtensions: ['js', 'json'],
  setupFilesAfterEach: [],
  testTimeout: 30000,
  // Coverage opt-in via `--coverage`
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/config/db.js',
    '!src/seed/seed.js',
  ],
  // Force a clean process exit so the memory server's child can shut down
  forceExit: true,
};
