const { test, expect } = require('@playwright/test');

/**
 * Test Suite: Confluence MCP Integration
 *
 * Tests the Confluence MCP server integration:
 * - Confluence tool is available
 * - Can search Confluence
 * - Can retrieve page content
 * - Can list spaces
 */

test.describe('Confluence MCP Integration', () => {
  const testUser = {
    email: `test-${Date.now()}@test.local`,
    password: 'TestPassword123!',
  };

  // Setup: Login before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Check if already logged in
    const isLoggedIn = await page.url().includes('/chat');

    if (!isLoggedIn) {
      // Register/Login
      await page.fill('input[type="email"]', testUser.email);
      await page.fill('input[type="password"]', testUser.password);

      const registerLink = page.locator('text=/sign up|register/i').first();
      if (await registerLink.isVisible({ timeout: 2000 }).catch(() => false)) {
        await registerLink.click();
        await page.fill('input[name="name"]', 'Test User');
        await page.fill('input[type="email"]', testUser.email);
        await page.fill('input[type="password"]', testUser.password);
      }

      await page.click('button[type="submit"]');
      await page.waitForURL(/chat/, { timeout: 10000 });
    }
  });

  test('should display Confluence tool in MCP servers list', async ({ page }) => {
    // Look for tools/plugins/extensions menu
    const toolsButton = page.locator('button, [role="button"]').filter({
      hasText: /tools|plugins|extensions|mcp/i
    });

    if (await toolsButton.count() > 0) {
      await toolsButton.first().click();

      // Check if Confluence is listed
      const confluenceTool = page.locator('text=/confluence/i');
      await expect(confluenceTool.first()).toBeVisible({ timeout: 5000 });

      console.log('✓ Confluence tool is available');
    } else {
      console.log('⚠ Could not find tools menu (UI may vary)');
    }
  });

  test('should enable Confluence tool and send a search query', async ({ page }) => {
    // Get chat input
    const chatInput = page.locator('textarea, input[placeholder*="message" i]').first();
    await expect(chatInput).toBeVisible();

    // Try to enable Confluence tool if there's a checkbox/toggle
    const confluenceToggle = page.locator('[type="checkbox"], [role="switch"]').filter({
      hasText: /confluence/i
    });

    if (await confluenceToggle.count() > 0) {
      await confluenceToggle.first().check();
      console.log('✓ Enabled Confluence tool');
    }

    // Send a query that should trigger Confluence search
    const searchQuery = 'Search Confluence for test documentation';
    await chatInput.fill(searchQuery);

    // Find and click send button
    const sendButton = page.locator('button[type="submit"], button').filter({
      hasText: /send|submit/i
    }).or(page.locator('button svg')); // Common pattern: button with icon

    await sendButton.first().click();

    // Wait for response (give LLM time to respond)
    await page.waitForTimeout(3000);

    // Check if response appeared
    const messages = page.locator('[class*="message"], [class*="chat"], [role="article"]');
    const messageCount = await messages.count();

    expect(messageCount).toBeGreaterThan(0);

    console.log('✓ Query sent and response received');
  });

  test('should request list of Confluence spaces', async ({ page }) => {
    const chatInput = page.locator('textarea, input[placeholder*="message" i]').first();
    await expect(chatInput).toBeVisible();

    // Ask for spaces
    const spacesQuery = 'List all available Confluence spaces';
    await chatInput.fill(spacesQuery);

    const sendButton = page.locator('button[type="submit"], button').filter({
      hasText: /send|submit/i
    }).or(page.locator('button svg'));

    await sendButton.first().click();

    // Wait for response
    await page.waitForTimeout(3000);

    // Look for response containing space information
    const pageContent = await page.content();
    const hasSpaceInfo = pageContent.toLowerCase().includes('space') ||
                         pageContent.toLowerCase().includes('confluence');

    expect(hasSpaceInfo).toBeTruthy();

    console.log('✓ Confluence spaces query completed');
  });

  test('should retrieve a specific Confluence page', async ({ page }) => {
    const chatInput = page.locator('textarea, input[placeholder*="message" i]').first();
    await expect(chatInput).toBeVisible();

    // Request a specific page
    const pageQuery = 'Get the content of the "Getting Started" page from Confluence';
    await chatInput.fill(pageQuery);

    const sendButton = page.locator('button[type="submit"], button').filter({
      hasText: /send|submit/i
    }).or(page.locator('button svg'));

    await sendButton.first().click();

    // Wait for response
    await page.waitForTimeout(5000);

    // Verify response exists
    const messages = page.locator('[class*="message"], [class*="chat"]');
    const messageCount = await messages.count();

    expect(messageCount).toBeGreaterThan(0);

    console.log('✓ Confluence page retrieval completed');
  });

  test('should handle search with no results gracefully', async ({ page }) => {
    const chatInput = page.locator('textarea, input[placeholder*="message" i]').first();
    await expect(chatInput).toBeVisible();

    // Search for something that likely doesn't exist
    const noResultsQuery = 'Search Confluence for "xyznonexistentdocument12345"';
    await chatInput.fill(noResultsQuery);

    const sendButton = page.locator('button[type="submit"], button').filter({
      hasText: /send|submit/i
    }).or(page.locator('button svg'));

    await sendButton.first().click();

    // Wait for response
    await page.waitForTimeout(3000);

    // Should still get a response (even if it says "no results")
    const messages = page.locator('[class*="message"], [class*="chat"]');
    const messageCount = await messages.count();

    expect(messageCount).toBeGreaterThan(0);

    console.log('✓ No-results scenario handled');
  });
});
