import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4399';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL,
    launchOptions: { args: ['--host-resolver-rules=MAP *.umami.is ~NOTFOUND'] },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4399 --ignore-lock',
    url: baseURL,
    timeout: 300_000,
  },
});
