/**
 * Stub for vite-plugin-pwa's virtual modules so Jest can import files
 * that pull in `virtual:pwa-register/react`. The runtime hook returns
 * inert tuples so the banner can mount but never actually triggers an
 * update flow.
 */
const useRegisterSW = () => ({
  offlineReady: [false, () => {}],
  needRefresh: [false, () => {}],
  updateServiceWorker: () => Promise.resolve(),
});

const registerSW = () => () => Promise.resolve();

module.exports = { useRegisterSW, registerSW };
