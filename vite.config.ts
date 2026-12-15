/// <reference types="vitest" />
/// <reference types="vite/client" />

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  // The app uses hash URLs; unknown real paths should return 404.
  appType: "mpa",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: false,
      workbox: {
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, url, request }) =>
              sameOrigin &&
              request.destination === "image" &&
              url.pathname.startsWith("/profile-media/"),
            handler: "CacheFirst",
            options: {
              cacheName: "profile-media-images",
              expiration: { maxAgeSeconds: 30 * 24 * 60 * 60, maxEntries: 120 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ sameOrigin, url, request }) =>
              sameOrigin &&
              request.destination === "image" &&
              url.pathname.startsWith("/steam/covers/"),
            handler: "CacheFirst",
            options: {
              cacheName: "steam-cover-images",
              expiration: { maxAgeSeconds: 90 * 24 * 60 * 60, maxEntries: 200 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ sameOrigin, url }) =>
              sameOrigin && url.pathname === "/steam/games.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "steam-data",
              expiration: { maxAgeSeconds: 7 * 24 * 60 * 60, maxEntries: 4 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/shared\.fastly\.steamstatic\.com\//,
            handler: "CacheFirst",
            options: {
              cacheName: "steam-remote-images",
              expiration: { maxAgeSeconds: 30 * 24 * 60 * 60, maxEntries: 120 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
        // Keep text resources and missing paths out of the app fallback.
        navigateFallbackAllowlist: [/^\/(?:\?.*)?$/],
      },
    }),
  ],
  test: {
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
