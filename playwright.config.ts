import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: 0,
    workers: 1,
    reporter: [["html", { open: "never" }], ["list"]],

    use: {
        baseURL: "http://localhost:3010",
        colorScheme: "light",
        trace: "on-first-retry",
        screenshot: "only-on-failure",
    },

    expect: {
        toHaveScreenshot: {
            maxDiffPixelRatio: 0.01,
            animations: "disabled",
        },
    },

    projects: [
        {
            name: "mobile-xs",
            use: {
                ...devices["Pixel 5"],
                viewport: { width: 375, height: 812 },
            },
        },
        {
            name: "tablet-md",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 768, height: 1024 },
            },
        },
        {
            name: "laptop-lg",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1280, height: 800 },
            },
        },
        {
            name: "desktop-xl",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1920, height: 1080 },
            },
        },
    ],

    webServer: {
        command: "npm run dev -- --port 3010",
        url: "http://localhost:3010",
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
