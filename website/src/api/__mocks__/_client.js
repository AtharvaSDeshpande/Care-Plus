/**
 * Manual mock for ../_client.js used by Jest tests.
 *
 * Activated explicitly via `jest.mock('../api/_client.js')` (or relative
 * equivalent) at the top of each test file. Replaces the fetch-based HTTP
 * client with jest.fn() stubs you can override per scenario.
 */
const fns = ['get', 'post', 'patch', 'del'];
const noop = () => Promise.resolve({});
export const api = Object.fromEntries(fns.map((m) => [m, jest.fn(noop)]));

let store = {};
export const tokenStore = {
  get: () => ({ access: store.access || null, refresh: store.refresh || null }),
  set: (next) => {
    if (next.access !== undefined) store.access = next.access;
    if (next.refresh !== undefined) store.refresh = next.refresh;
    if (next.user !== undefined) store.user = next.user;
  },
  user: () => store.user || null,
  clear: () => {
    store = {};
  },
};

const listeners = new Set();
export const onAuthLost = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const __resetMock = () => {
  store = {};
  fns.forEach((m) => api[m].mockReset().mockImplementation(noop));
};
