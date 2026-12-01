import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  use: {
    baseURL: 'http://127.0.0.1:4321/mega-urutora-giga/',
  },
  webServer: {
    command: 'npm run preview -- --port 4321 --host 127.0.0.1',
    url: 'http://127.0.0.1:4321/mega-urutora-giga/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
