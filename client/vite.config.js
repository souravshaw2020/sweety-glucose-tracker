import { defineConfig } from "vitest/config";

import react from "@vitejs/plugin-react";

import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    port: 5173,
    strictPort: true,
  },

  test: {
    environment: "jsdom",

    globals: false,

    setupFiles: ["./src/tests/setup.js"],

    include: ["src/tests/**/*.test.js", "src/tests/**/*.test.jsx"],

    clearMocks: true,

    restoreMocks: true,

    testTimeout: 10000,

    coverage: {
      provider: "v8",

      reporter: ["text", "html", "json"],

      reportsDirectory: "./coverage",

      include: ["src/**/*.{js,jsx}"],

      exclude: ["src/tests/**", "src/main.jsx"],
    },
  },
});
