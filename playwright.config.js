const { defineConfig } = require('@playwright/test');
const testConfig = require('./config/test-config');

module.exports = defineConfig({
  testDir: '.',
  testMatch: ['engines/**/*.spec.js'],

  timeout: testConfig.testTimeoutMs,
  workers: 1,
  fullyParallel: false,

  forbidOnly: false,
  retries: 0,

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  }
});
