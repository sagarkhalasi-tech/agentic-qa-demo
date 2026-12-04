import { test, expect } from '@playwright/test';

test.describe('AI Ticket Triage UI', () => {
  test('should load the page successfully', async ({ page }) => {
    await page.goto('/');
    
    await expect(page).toHaveTitle(/AI Ticket Triage/);
    await expect(page.locator('h1')).toContainText('AI Ticket Triage');
  });

  test('should display all UI elements', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.getByTestId('ticket-input')).toBeVisible();
    await expect(page.getByTestId('classify-button')).toBeVisible();
    await expect(page.getByText('Try an example:')).toBeVisible();
  });

  test('should classify a ticket successfully', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('I cannot log into my account');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toBeVisible();
    await expect(page.getByTestId('result-priority')).toBeVisible();
    await expect(page.getByTestId('result-confidence')).toBeVisible();
    await expect(page.getByTestId('result-summary')).toBeVisible();
  });

  test('should handle example buttons', async ({ page }) => {
    await page.goto('/');
    
    await page.locator('.example-link[data-example="login"]').click();
    
    const textarea = page.getByTestId('ticket-input');
    await expect(textarea).not.toHaveValue('');
    
    const value = await textarea.inputValue();
    expect(value).toContain('log');
  });

  test('should validate empty input', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('classify-button').click();
    
    const textarea = page.getByTestId('ticket-input');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const validationMessage = await textarea.evaluate((el: any) => el.validationMessage);
    expect(validationMessage).toBeTruthy();
  });

  test('should classify billing tickets correctly', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('I was charged twice for my subscription');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toContainText('billing');
  });

  test('should classify account tickets correctly', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('I cannot access my account, password reset needed');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toContainText('account');
  });

  test('should classify technical tickets correctly', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('The app crashes when I try to export data');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toContainText('technical');
  });

  test('should classify feature requests correctly', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('Please add dark mode feature');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toContainText('feature-request');
  });

  test('should show confidence score as percentage', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('Billing issue');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    const confidence = await page.getByTestId('result-confidence').textContent();
    expect(confidence).toMatch(/\d+\.\d+%/);
  });

  test('should handle multiple classifications in sequence', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('Billing problem');
    await page.getByTestId('classify-button').click();
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toContainText('billing');
    
    await page.getByTestId('ticket-input').fill('I cannot access my account');
    await page.getByTestId('classify-button').click();
    await expect(page.getByTestId('result-category')).toContainText('account', { timeout: 10000 });
  });

  test('should disable button during classification', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('Test ticket');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('classify-button')).toBeDisabled();
  });

  test('should handle special characters in input', async ({ page }) => {
    await page.goto('/');
    
    await page.getByTestId('ticket-input').fill('Issue with <script>alert("test")</script>');
    await page.getByTestId('classify-button').click();
    
    await expect(page.getByTestId('result-container')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('result-category')).toBeVisible();
  });

  test('should cycle through all examples', async ({ page }) => {
    await page.goto('/');
    
    const examples = ['login', 'billing', 'bug', 'feature'];
    
    for (const example of examples) {
      await page.locator(`.example-link[data-example="${example}"]`).click();
      const value = await page.getByTestId('ticket-input').inputValue();
      expect(value.length).toBeGreaterThan(0);
    }
  });
});

test.describe('API Health Check', () => {
  test('should return healthy status', async ({ request }) => {
    const response = await request.get('/health');
    expect(response.ok()).toBeTruthy();
    
    const body = await response.json();
    expect(body).toEqual({ status: 'ok' });
  });
});
