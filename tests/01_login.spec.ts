import {test, expect} from '@playwright/test';

// open the EventHub login page (/login).
// Confirm the page shows the Sign in to EventHub heading, the email field with placeholder you@email.com,
// and the Sign In button.
test('Navigate to EventHub login page', async({ page }) => {
    await page.goto('/login');
    await expect(page.locator('//h1[text()="Sign in to EventHub"]')).toBeVisible();
    await expect(page.getByPlaceholder('you@email.com')).toBeVisible();
    await expect(page.locator('#login-btn')).toBeVisible();
})
// login-page smoke check that asserts the Password field is visible, 
// the URL contains /login, and the Sign in to EventHub heading is still visible.
test('Login smoke check', async({ page }) => {
    await page.goto('/login');
    await expect(page.locator('#password')).toBeVisible();
    await expect(page).toHaveURL(/login/);
    await expect(page.locator('//h1[text()="Sign in to EventHub"]')).toBeVisible();
})