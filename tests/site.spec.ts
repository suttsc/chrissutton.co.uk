import { expect, test, type Page } from '@playwright/test';

/** Reads the canvas itself, because a screenshot would include the page content on top of it. */
function drawing(page: Page): Promise<string> {
    return page.locator('#squares').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
}

async function isMoving(page: Page): Promise<boolean> {
    const before = await drawing(page);
    await page.waitForTimeout(400);

    return before !== (await drawing(page));
}

for (const path of ['/', '/about/', '/working-with-me/']) {
    test(`${path} loads without errors or sideways scrolling`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('response', (response) => {
            if (!response.ok()) errors.push(`${response.status()} ${response.url()}`);
        });

        await page.goto(path, { waitUntil: 'networkidle' });

        expect(errors).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    });
}

test('the squares scatter and tidy up again', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('#squares-toggle');

    await expect(button).toBeInViewport({ ratio: 1 });
    await button.click();
    await expect(button).toHaveText('Refactor');
    expect(await isMoving(page)).toBe(true);

    await button.click();
    await expect(button).toHaveText('Make a mess');
    await expect.poll(() => isMoving(page)).toBe(false);
});

test('the squares stay still with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#squares-toggle').click();

    expect(await isMoving(page)).toBe(false);
});

test('each scene forms and then hands over as the page scrolls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const canvas = page.locator('#squares');
    const scenes = page.locator('[data-scene]');
    const seen = [await drawing(page)];

    for (let index = 0; index < (await scenes.count()); index++) {
        await scenes.nth(index).evaluate((scene) => scene.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(100);
        await expect(canvas).toBeInViewport({ ratio: 0.8 });
        seen.push(await drawing(page));
    }

    expect(new Set(seen).size).toBe(6);
});

test('the introduction fades before the squares cross it, and comes back', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#hero');

    await page.locator('#story').evaluate((scene) => scene.scrollIntoView({ block: 'center' }));
    await expect(hero).toHaveCSS('opacity', '0');
    await page.evaluate(() => scrollTo(0, 0));
    await expect(hero).toHaveCSS('opacity', '1');
});

test('the header links to the CV', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'About' }).click();

    await expect(page).toHaveURL('/about/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chris Sutton');
    await expect(page.getByText('Lead PHP and Laravel Developer')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How I use AI' })).toBeVisible();
    await expect(page.getByText('PHP 8.5')).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('£');
});

test('the header links to the working with me page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Working with me' }).click();

    await expect(page).toHaveURL('/working-with-me/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How to work with me');
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(6);
});
