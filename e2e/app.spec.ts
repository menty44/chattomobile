import { expect, test } from '@playwright/test';

test('shows the onboarding slider and opens sign in', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Chat, connect, and move money.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();

  await page.getByRole('tab', { name: 'Go to slide 4' }).click();
  await expect(page.getByRole('button', { name: 'Get Started' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Create one' })).toBeVisible();
});

test('opens registration from the sign in screen', async ({ page }) => {
  await page.goto('/login');

  await page.getByRole('link', { name: 'Create one' }).click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
});
