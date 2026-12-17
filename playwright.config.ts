import { defineConfig } from "@playwright/test";

// Uses the installed Google Chrome, which GitHub's runners also have.
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:4173", channel: "chrome", contextOptions: { reducedMotion: "reduce" } },
  webServer: { command: "npm run preview -- --port 4173 --strictPort", url: "http://localhost:4173" },
});
