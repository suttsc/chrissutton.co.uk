import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: 'tests',
    fullyParallel: true,
    use: { baseURL: 'http://localhost:4321' },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 800 } } },
        { name: 'phone', use: devices['Pixel 7'] },
    ],
    webServer: { command: 'npm run build && npm run preview -- --ignore-lock', url: 'http://localhost:4321' },
});
