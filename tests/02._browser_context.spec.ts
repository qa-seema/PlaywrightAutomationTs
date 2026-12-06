import { test, expect } from '@playwright/test';

test('Login test using baseURL config', async ({ page }) => {

  // login using the configured base URL 
  await page.goto('/login');

  // Assert the page title matches EventHub
  await expect(page).toHaveTitle(/EventHub/);

  // Assert the email field is visible
  await expect(page.locator('#email')).toBeVisible();

  //Assert the Sign In button is visible
  await expect(page.locator('//button[text()="Sign In"]')).toBeVisible();
});

test('Email field test on page fixture and isolated browser', async ({ page, browser }) => {

  // open the login page
  await page.goto('/login');

  // fill the email field
  await page.locator('#email').fill('beginner@sample.com');

  //Assert email field value.
  await expect(page.locator('#email')).toHaveValue('beginner@sample.com');

  // isolated browser context 
  const context = await browser.newContext();
  const page1 = await context.newPage();

  // open the login page with the full application URL
  await page1.goto('https://eventhub.rahulshettyacademy.com/login');

  //Assert  the Sign in to EventHub heading is visible
  await expect(page1.locator('//h1[text()="Sign in to EventHub"]')).toBeVisible();

  // assert email field starts empty.
  await expect(page1.locator('#email')).toBeEmpty();

  //Close the isolated context when finished.
  await context.close();
  
});
