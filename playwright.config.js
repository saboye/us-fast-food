const fs = require('fs');
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

const winVenvPython = path.join(__dirname, '.venv', 'Scripts', 'python.exe');
const posixVenvPython = path.join(__dirname, '.venv', 'bin', 'python');
const pythonCmd = process.platform === 'win32'
  ? (fs.existsSync(winVenvPython) ? `"${winVenvPython}"` : 'python')
  : (fs.existsSync(posixVenvPython) ? `"${posixVenvPython}"` : 'python3');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `${pythonCmd} app.py`,
    url: 'http://127.0.0.1:5000',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
