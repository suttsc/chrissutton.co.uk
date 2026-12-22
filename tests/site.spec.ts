import { expect, test, type Page } from '@playwright/test';

async function isMoving(page: Page): Promise<boolean> {
    const canvas = page.locator('#squares');
    const before = await canvas.screenshot();
    await page.waitForTimeout(400);

    return !before.equals(await canvas.screenshot());
}

for (const path of ['/', '/about/']) {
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

test('the header links to the CV', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'About' }).click();

    await expect(page).toHaveURL('/about/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chris Sutton');
    await expect(page.getByText('Lead PHP and Laravel Developer')).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('£');
});
