import { expect, test } from '@playwright/test';

const publicRoutes = [
    '/',
    '/about',
    '/experience',
    '/organizations',
    '/projects',
    '/certificates',
    '/documentation',
    '/blog',
    '/contact',
];

test.describe('public pages', () => {
    for (const route of publicRoutes) {
        test(`${route} renders without a server error`, async ({ page }) => {
            const response = await page.goto(route);

            expect(response?.status(), `HTTP status for ${route}`).toBe(200);
            await expect(page.locator('#main-content')).toBeVisible();
        });
    }

    test('project case study opens from the project list', async ({ page }) => {
        const listingResponse = await page.goto('/projects');

        expect(listingResponse?.status()).toBe(200);
        const caseStudyLink = page.getByRole('link', { name: 'System Analysis: SRS & UML' }).first();
        await expect(caseStudyLink).toBeVisible();
        await caseStudyLink.click();
        await expect(page).toHaveURL(/\/projects\/system-analysis-requirements-engineering$/);
        await expect(page.getByRole('main')).toContainText('System Analysis: SRS & UML');
        await expect(page.locator('main img').first()).toBeVisible();
    });

    test('guest access to the admin area returns to login', async ({ page }) => {
        const response = await page.goto('/admin');

        expect(response?.status()).toBe(200);
        await expect(page).toHaveURL(/\/login$/);
        await expect(page.getByRole('main')).toBeVisible();
    });

    test('public responses include the expected browser security headers', async ({ request }) => {
        const response = await request.get('/');
        const headers = response.headers();

        expect(response.status()).toBe(200);
        expect(headers['x-content-type-options']).toBe('nosniff');
        expect(headers['x-frame-options']).toBe('SAMEORIGIN');
        expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
        expect(headers['content-security-policy']).toContain("default-src 'self'");
    });
});

test('mobile viewport has no horizontal page overflow', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1024) > 600, 'Mobile viewport check');

    for (const route of ['/', '/projects', '/certificates', '/contact']) {
        const response = await page.goto(route);

        expect(response?.status(), `HTTP status for ${route}`).toBe(200);
        await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
            .toBeLessThanOrEqual(1);
    }
});
