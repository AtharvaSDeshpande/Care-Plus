import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'care-mark.svg',
        'care-mark-maskable.svg',
        'apple-touch-icon.png',
      ],
      manifest: {
        id: '/',
        name: 'CarePlus — Continuous Health Custody',
        short_name: 'CarePlus',
        description:
          'Predictive, custody-first healthcare for urban professionals. Track your health, manage your reports, and book home visits on your hours.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f5f7f8',
        theme_color: '#00796b',
        lang: 'en',
        categories: ['health', 'medical', 'lifestyle'],
        icons: [
          { src: '/care-mark-64.png', sizes: '64x64', type: 'image/png' },
          { src: '/care-mark-96.png', sizes: '96x96', type: 'image/png' },
          { src: '/care-mark-128.png', sizes: '128x128', type: 'image/png' },
          { src: '/care-mark-144.png', sizes: '144x144', type: 'image/png' },
          { src: '/care-mark-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/care-mark-256.png', sizes: '256x256', type: 'image/png' },
          { src: '/care-mark-384.png', sizes: '384x384', type: 'image/png' },
          { src: '/care-mark-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/care-mark-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/care-mark-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/care-mark.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
        shortcuts: [
          {
            name: 'Book a Visit',
            short_name: 'Book',
            description: 'Book a doctor or lab home visit in seconds',
            url: '/book',
            icons: [{ src: '/care-mark-192.png', sizes: '192x192' }],
          },
          {
            name: 'Talk to a Doctor',
            short_name: 'Doctor',
            description: 'Video or chat with a doctor in 5 minutes',
            url: '/talk-to-doctor',
            icons: [{ src: '/care-mark-192.png', sizes: '192x192' }],
          },
          {
            name: 'Emergency Help',
            short_name: 'SOS',
            description: 'Get emergency help — 24×7',
            url: '/emergency',
            icons: [{ src: '/care-mark-192.png', sizes: '192x192' }],
          },
          {
            name: 'My Health',
            short_name: 'My Health',
            description: 'See how your health is doing this week',
            url: '/health',
            icons: [{ src: '/care-mark-192.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/sw\.js$/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        // Disable the dev-mode service worker when E2E tests run, since SW
        // interception stalls Cypress's page-load event. Production builds
        // keep the SW (registerType: 'autoUpdate' above).
        enabled: process.env.DISABLE_PWA !== 'true',
        type: 'module',
      },
    }),
  ],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          mui: ['@mui/material', '@mui/lab'],
          'mui-icons': ['@mui/icons-material'],
          'mui-pickers': ['@mui/x-date-pickers'],
          motion: ['framer-motion'],
          dates: ['date-fns'],
          faker: ['@faker-js/faker'],
        },
      },
    },
  },
});
