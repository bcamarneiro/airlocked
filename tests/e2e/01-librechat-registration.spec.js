const { test, expect } = require('@playwright/test');

/**
 * Test Suite: LibreChat Registration and Login
 *
 * Tests basic LibreChat functionality:
 * - User registration
 * - User login
 * - Main chat interface loads
 */

test.describe('LibreChat Registration and Authentication', () => {
  const testUser = {
    name: 'Test User',
    email: `test-${Date.now()}@test.local`,
    password: 'TestPassword123!',
  };

  test('should display registration page', async ({ page }) => {
    await page.goto('/');

    // Check if we're on login/register page
    await expect(page).toHaveTitle(/LibreChat/);

    // Look for registration elements
    const hasRegisterLink = await page.locator('text=/sign up|register/i').count() > 0;
    const hasEmailInput = await page.locator('input[type="email"]').count() > 0;

    expect(hasRegisterLink || hasEmailInput).toBeTruthy();
  });

  test('should register a new user', async ({ page }) => {
    await page.goto('/');

    // Navigate to registration if needed
    const registerLink = page.locator('text=/sign up|register/i').first();
    if (await registerLink.isVisible({ timeout: 2000 }).catch(() => false)) {
      await registerLink.click();
      await page.waitForURL(/register/i, { timeout: 5000 });
    }

    // Fill registration form
    await page.fill('input[name="name"], input[placeholder*="name" i]', testUser.name);
    await page.fill('input[type="email"], input[name="email"]', testUser.email);
    await page.fill('input[type="password"], input[name="password"]', testUser.password);

    // Submit registration
    await page.click('button[type="submit"]');

    // Wait for successful registration (redirect to chat or login)
    await page.waitForURL(/chat|login/, { timeout: 10000 });

    console.log(`✓ Registered user: ${testUser.email}`);
  });

  test('should login with registered user', async ({ page }) => {
    await page.goto('/');

    // Fill login form
    await page.fill('input[type="email"], input[name="email"]', testUser.email);
    await page.fill('input[type="password"], input[name="password"]', testUser.password);

    // Submit login
    await page.click('button[type="submit"]');

    // Wait for chat interface to load
    await page.waitForURL(/chat/, { timeout: 10000 });

    // Verify we're in the chat interface
    const chatInput = page.locator('textarea, input[placeholder*="message" i]');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    console.log('✓ Successfully logged in');
  });

  test('should display main chat interface', async ({ page, context }) => {
    // Login first
    await page.goto('/');
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/chat/, { timeout: 10000 });

    // Verify chat interface elements
    const chatInput = page.locator('textarea, input[placeholder*="message" i]');
    await expect(chatInput).toBeVisible();

    // Check for model/endpoint selector
    const hasModelSelector = await page.locator('button, select').filter({
      hasText: /model|endpoint|Test LLM/i
    }).count() > 0;

    expect(hasModelSelector).toBeTruthy();

    console.log('✓ Chat interface loaded successfully');
  });
});
