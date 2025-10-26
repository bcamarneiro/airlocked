// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright configuration for ARM64 (Apple Silicon) testing
 * Simplified configuration without Confluence dependency
 */
module.exports = defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/01-librechat-basic.spec.js', // Only run basic tests

  // Maximum time one test can run
  timeout: 60 * 1000,

  // Test execution settings
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,

  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'test-results/html' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list']
  ],

  // Shared settings for all tests
  use: {
    baseURL: 'http://localhost:3080',
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },

  // Test projects
  projects: [
    {
      name: 'setup',
      testMatch: /global\.setup\.arm64\.js/,
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        contextOptions: {
          permissions: ['clipboard-read', 'clipboard-write'],
        }
      },
      dependencies: ['setup'],
    },
  ],

  // Web server configuration
  webServer: {
    command: 'echo "Assuming ARM64 services are already running via docker-compose.arm64.yml"',
    url: 'http://localhost:3080/api/health',
    timeout: 120 * 1000,
    reuseExistingServer: true,
  },
});
