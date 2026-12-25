import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // 相對路徑 base：才能部署在 GitHub Pages 子路徑
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["cats/*.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"],
      manifest: {
        id: "star-cat-todo",
        name: "lazy to do",
        short_name: "lazy to do",
        description: "解任務拿積分的可愛貓咪待辦清單",
        lang: "zh-Hant",
        start_url: ".",
        scope: ".",
        display: "standalone",
        theme_color: "#9E87DB",
        background_color: "#F9F6FF",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,ico,webmanifest}"],
      },
    }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
  },
});