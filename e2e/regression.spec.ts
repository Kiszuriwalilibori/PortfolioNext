import { test, expect, Page } from "@playwright/test";

// Lista ścieżek w Twojej aplikacji, które chcesz chronić podczas refaktoryzacji CSS -> MUI
const ROUTES_TO_CHECK = [
    { name: "home", path: "/" },
    // Dopisz tutaj kolejne swoje podstrony, np.:
    // { name: "login", path: "/login" },
    // { name: "dashboard", path: "/dashboard" },
];

async function waitForStableUI(page: Page) {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    // Krótka pauza na dokończenie wstrzykiwania stylów Emotion / MUI
    await page.waitForTimeout(300);
}

test.describe("Audyt regresji wizualnej i funkcjonalnej (CSS -> MUI)", () => {
    for (const route of ROUTES_TO_CHECK) {
        test(`Strona [${route.name}] (${route.path}) — brak błędów i zgodność wizualna`, async ({ page }) => {
            const consoleErrors: string[] = [];
            const failedRequests: string[] = [];

            // 1. Nasłuch na błędy konsoli (React hydration, MUI warnings, błędy JS)
            page.on("console", msg => {
                if (msg.type() === "error") {
                    consoleErrors.push(msg.text());
                }
            });

            page.on("pageerror", err => {
                consoleErrors.push(err.message);
            });

            // 2. Nasłuch na błędy sieciowe (404/500 z API, SWR, brakujące assety)
            page.on("response", response => {
                if (response.status() >= 400 && !response.url().includes("favicon")) {
                    failedRequests.push(`${response.status()} ${response.url()}`);
                }
            });

            await page.goto(route.path);
            await waitForStableUI(page);

            // 3. Weryfikacja braku błędów w tle
            expect(consoleErrors, `Błędy w konsoli na ${route.path}`).toEqual([]);
            expect(failedRequests, `Błędy sieciowe na ${route.path}`).toEqual([]);

            // 4. Zdjęcie bazowe / porównanie wizualne (piksel w piksel)
            await expect(page).toHaveScreenshot(`${route.name}.png`);
        });
    }
});
