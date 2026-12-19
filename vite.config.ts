/// <reference types="vitest/config" />
/// <reference types="vite/client" />

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { publicPages } from "./scripts/publicPages";

// https://vitejs.dev/config/
export default defineConfig({
  // Public pages are real files. Never rewrite missing paths to the home page.
  appType: "mpa",
  plugins: [
    react(),
    publicPages(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: false,
      workbox: {
        // Keep article HTML, Markdown and discovery files on the network.
        globPatterns: ["**/*.{js,css}", "index.html"],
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
              cacheName: "steam-gallery-v2",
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
    include: ["src/**/*.{test,spec}.{ts,tsx}", "scripts/*.spec.ts"],
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
