import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  // 로컬에 설치된 Chrome을 쓰려면 PW_CHANNEL=chrome
  use: { baseURL: "http://localhost:3000", channel: process.env.PW_CHANNEL },
  projects: [
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 1180, height: 820 }, hasTouch: true } },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: "npm run build && npm run start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI, timeout: 180_000 },
});
