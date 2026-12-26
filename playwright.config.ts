import { defineConfig } from "@playwright/test";

const port = 3200;
/** Real GPU rendering on a Mac. Elsewhere Chromium falls back to software, which is slower but works. */
const args = process.platform === "darwin" ? ["--use-angle=metal", "--ignore-gpu-blocklist"] : ["--enable-unsafe-swiftshader"];

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${port}`, channel: "chromium", launchOptions: { args }, trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1366, height: 768 } } },
  ],
  // Tests run against the production build: run `npm run build` first.
  webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: !process.env.CI },
});
