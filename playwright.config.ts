import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  snapshotPathTemplate: "{testDir}/snapshots/{arg}-{platform}{ext}",
  use: { baseURL: "http://127.0.0.1:4173", colorScheme: "light" },
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
  },
});
