import type { Page } from "@playwright/test";

export async function waitForStablePage(page: Page) {
    // Wyłącz animacje i przejścia CSS.
    await page.addStyleTag({
        content: `
            *,
            *::before,
            *::after {
                animation: none !important;
                transition: none !important;
                scroll-behavior: auto !important;
                caret-color: transparent !important;
            }
        `,
    });

    // Zakończ aktywne animacje Web Animations API.
    await page.evaluate(() => {
        document.getAnimations().forEach(animation => {
            animation.cancel();
        });
    });

    // Poczekaj na fonty.
    await page.evaluate(() => document.fonts.ready);

    // Wymuś pobranie obrazów lazy-loaded.
    await page.evaluate(() => {
        document.querySelectorAll("img[loading='lazy']").forEach(img => {
            (img as HTMLImageElement).loading = "eager";
        });
    });

    // Poczekaj na załadowanie i dekodowanie wszystkich obrazów.
    await page.waitForFunction(
        async () => {
            const images = Array.from(document.images);

            return Promise.all(
                images.map(async image => {
                    if (!image.complete) {
                        await new Promise<void>(resolve => {
                            image.addEventListener("load", () => resolve(), { once: true });
                            image.addEventListener("error", () => resolve(), { once: true });
                        });
                    }

                    if (image.naturalWidth === 0) {
                        return false;
                    }

                    try {
                        await image.decode();
                        return true;
                    } catch {
                        return false;
                    }
                })
            ).then(results => results.every(Boolean));
        },
        { timeout: 30_000 }
    );

    // Wróć na początek strony po ewentualnych operacjach związanych z obrazami.
    await page.evaluate(() => window.scrollTo(0, 0));
}
