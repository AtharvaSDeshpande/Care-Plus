/**
 * Babel is only used by Jest (for JSX + ESM transpilation in jsdom). Vite
 * keeps using its own SWC-based React plugin for the dev/prod build, so
 * this config has zero impact on `npm run build`.
 */
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
