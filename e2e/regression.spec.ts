import { test, expect, Page } from "@playwright/test";

const ROUTES_TO_CHECK = [
    { name: "home", path: "/" },
    { name: "about", path: "/about" },
    { name: "skills", path: "/skills" },
    { name: "projects", path: "/projects" },
    { name: "career", path: "/career" },
    { name: "contact", path: "/contact" },
    { name: "privacy", path: "/privacy" },
    { name: "project-detail", path: "/projects/portfolio-next" },
];

// async function waitForStableUI(page: Page) {
//     await page.waitForLoadState("networkidle");
//     await page.evaluate(() => document.fonts.ready);
//     await page.waitForTimeout(300);
// }
async function waitForStableUI(page: Page) {
    await page.locator("h1").first().waitFor({ state: "visible" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
}
test.describe("Audyt regresji wizualnej i funkcjonalnej", () => {
    for (const route of ROUTES_TO_CHECK) {
        test(`Strona [${route.name}] (${route.path}) — brak błędów i zgodność wizualna`, async ({ page }) => {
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

            await expect(page).toHaveScreenshot(`${route.name}.png`);
        });
    }

    test("Interakcja: otwarcie menu nawigacji mobilnej / szuflady", async ({ page }) => {
        await page.goto("/about");
        await waitForStableUI(page);

        const menuToggler = page.locator('button[aria-label*="navigation menu"], button[aria-label*="Open navigation menu"]').first();

        if (await menuToggler.isVisible()) {
            await menuToggler.click();
            await page.waitForTimeout(500);
            await expect(page).toHaveScreenshot("navigation-menu-open.png");
        }
    });

    test("Interakcja: formularz kontaktowy - walidacja pustych pól", async ({ page }) => {
        await page.goto("/contact");
        await waitForStableUI(page);

        const submitButton = page.locator('button[type="submit"], button:has-text("Send"), button:has-text("Submit")').first();

        if (await submitButton.isVisible()) {
            await submitButton.click();
            await page.waitForTimeout(300);
            await expect(page).toHaveScreenshot("contact-form-validation.png");
        }
    });

    test("Interakcja: otwarcie modala / edytora komentarza lub akcji projektu", async ({ page }) => {
        await page.goto("/projects/portfolio-next");
        await waitForStableUI(page);

        const commentButton = page.locator('button:has-text("Add comment"), button:has-text("Comment"), button:has-text("Add")').first();

        if (await commentButton.isVisible()) {
            await commentButton.click();
            await page.waitForTimeout(500);
            await expect(page).toHaveScreenshot("comment-dialog-open.png");
        }
    });
});

test("LoadingIndicator - stan ładowania komponentu", async ({ page }) => {
    await page.route("**/api/comments**", () => {
        // Keep request pending by not fulfilling or aborting immediately
    });

    await page.goto("/projects/portfolio-next");

    const progressbar = page.locator('[role="progressbar"]').first();
    await expect(progressbar).toBeVisible();

    await expect(page).toHaveScreenshot("loading-indicator.png");
});
