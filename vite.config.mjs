import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "build",
    emptyOutDir: true
  },
  server: {
    host: "127.0.0.1",
    port: 3000
  },
  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/**/*.test.{js,jsx,ts,tsx}"],
    setupFiles: ["./src/setupTests.js"]
  }
});
