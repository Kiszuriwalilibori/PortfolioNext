import { test, expect } from "@playwright/test";
import { waitForStablePage } from "./helpers/waitForStablePage";

const ROUTES = [
    { name: "home", path: "/" },
    { name: "about", path: "/about" },
    { name: "skills", path: "/skills" },
    { name: "projects", path: "/projects" },
    { name: "career", path: "/career" },
    { name: "contact", path: "/contact" },
    { name: "privacy", path: "/privacy" },
    { name: "project-detail", path: "/projects/portfolio-next" },
];

const BREAKPOINTS = [
    { name: "below-sm", width: 575 },
    { name: "at-sm", width: 576 },
    { name: "below-md", width: 767 },
    { name: "at-md", width: 768 },
    { name: "at-lg", width: 991 },
    { name: "at-xl", width: 1024 },
    { name: "large", width: 1500 },
];

test.describe("Responsive regression — breakpoint boundaries", () => {
    for (const route of ROUTES) {
        for (const breakpoint of BREAKPOINTS) {
            test(`${route.name} — ${breakpoint.name} (${breakpoint.width}px)`, async ({ page }) => {
                await page.setViewportSize({
                    width: breakpoint.width,
                    height: 900,
                });

                const pageErrors: string[] = [];

                page.on("pageerror", error => {
                    pageErrors.push(error.message);
                });

                await page.goto(route.path, {
                    waitUntil: "domcontentloaded",
                });

                await waitForStablePage(page);

                await expect(page.locator("body")).toBeVisible();

                expect(pageErrors, `JavaScript errors on ${route.path} at ${breakpoint.width}px`).toEqual([]);

                await expect(page).toHaveScreenshot(`${route.name}-${breakpoint.name}.png`);
            });
        }
    }
});
