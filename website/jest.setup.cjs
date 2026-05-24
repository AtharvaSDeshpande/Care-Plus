require('@testing-library/jest-dom');

// React 18 wants this flag so RTL knows it's inside an act() boundary.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Polyfill the fetch + DOM bits that aren't in jsdom but the app touches at import-time.
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = (q) => ({
      matches: false,
      media: q,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  }
  if (!window.scrollTo) window.scrollTo = () => {};
  // framer-motion's whileInView and the IntersectionObserver-driven sticky
  // scroll behaviours need a polyfill in jsdom.
  if (!window.IntersectionObserver) {
    class IO {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    }
    window.IntersectionObserver = IO;
    globalThis.IntersectionObserver = IO;
  }
  if (!window.ResizeObserver) {
    class RO {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = RO;
    globalThis.ResizeObserver = RO;
  }
}
