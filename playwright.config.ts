import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: false, // Bezpieczniejsze przy lokalnej bazie / Firebase
    forbidOnly: !!process.env.CI,
    retries: 0,
    workers: 1,
    reporter: [["html", { open: "never" }], ["list"]],

    use: {
        baseURL: "http://localhost:3000",
        colorScheme: "light", // Eliminuje czarne tło z trybu ciemnego
        trace: "on-first-retry",
        screenshot: "only-on-failure",
    },

    expect: {
        toHaveScreenshot: {
            maxDiffPixelRatio: 0.01, // Tolerancja 1% na wygładzanie czcionek
            animations: "disabled", // Zatrzymuje pulsowanie MUI Skeleton i ripple
        },
    },

    projects: [
        {
            name: "desktop-chrome",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1440, height: 900 },
            },
        },
        {
            name: "mobile-chrome",
            use: {
                ...devices["Pixel 7"],
                viewport: { width: 375, height: 812 },
            },
        },
    ],

    // Uruchamia serwer przed testami (zmień na "npm run build && npm run start" dla testów produkcyjnych)
    webServer: {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120 * 1000,
    },
});
