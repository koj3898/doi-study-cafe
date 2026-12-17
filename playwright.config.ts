import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  // 로컬에 설치된 Chrome을 쓰려면 PW_CHANNEL=chrome
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000", channel: process.env.PW_CHANNEL },
  projects: [
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 1180, height: 820 }, hasTouch: true } },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  // E2E_BASE_URL(배포 주소)을 주면 로컬 서버를 띄우지 않는다
  webServer: process.env.E2E_BASE_URL ? undefined : { command: "npm run build && npm run start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI, timeout: 420_000 },
});
