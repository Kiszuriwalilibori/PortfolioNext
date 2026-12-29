import { test, expect, Page } from "@playwright/test";

const ROUTES_TO_CHECK = [
    { name: "project-detail", path: "/projects/portfolio-next" },
];

async function waitForStableUI(page: Page) {
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
}

test.describe("Audyt regresji wizualnej dla ToNext i ToPrevious w projektach", () => {
    for (const route of ROUTES_TO_CHECK) {
        test(`Strona [${route.name}] (${route.path}) — ToNext i ToPrevious test regresji`, async ({ page }) => {
            const consoleErrors: string[] = [];
            const failedRequests: string[] = [];

            page.on("console", msg => {
                if (msg.type() === "error") {
                    consoleErrors.push(msg.text());
                }
            });

            page.on("pageerror", err => {
                consoleErrors.push(err.message);
            });

            page.on("response", response => {
                if (response.status() >= 400 && !response.url().includes("favicon")) {
                    failedRequests.push(`${response.status()} ${response.url()}`);
                }
            });

            await page.goto(route.path);
            await waitForStableUI(page);

            expect(consoleErrors, `Błędy w konsoli na ${route.path}`).toEqual([]);
            expect(failedRequests, `Błędy sieciowe na ${route.path}`).toEqual([]);

            // Verify ToNext and ToPrevious buttons are visible and rendered correctly
            const nextButton = page.locator('#Next\\ Button');
            const prevButton = page.locator('#Previous\\ Button');

            if (await nextButton.count() > 0) {
                await expect(nextButton).toBeVisible();
            }
            if (await prevButton.count() > 0) {
                await expect(prevButton).toBeVisible();
            }

            await expect(page).toHaveScreenshot(`${route.name}-project-nav-buttons.png`);
        });
    }
});



