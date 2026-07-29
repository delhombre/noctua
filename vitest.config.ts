import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Some suites import helpers out of .tsx modules, and Vite 8 parses those
  // through rolldown, which will not read JSX without being told to. The other
  // two Next apps already declare this plugin for the same reason.
  plugins: [react()],
  test: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@tests": path.resolve(import.meta.dirname, "./tests"),
    },
    environment: "node",
    globals: true,
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
  },
});
