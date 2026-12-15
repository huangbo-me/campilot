import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/browser',
  outputDir: './test-results/playwright',
  use: {
    actionTimeout: 5500,
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:5196',
    viewport: { width: 1440, height: 900 },
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5196 --strictPort',
    url: 'http://127.0.0.1:5196',
    reuseExistingServer: false,
  },
  workers: 1,
})
