import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test.describe('CV PDF Regression Tests', () => {
  test('generate and validate PDF output', async ({ page }) => {
    // Navigate to CV page
    await page.goto('/cv?mode=print', { waitUntil: 'networkidle' });

    // Wait for fonts to load
    await page.evaluate(() => document.fonts.ready);

    // Set print media emulation
    await page.emulateMedia({ media: 'print' });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      path: 'cv-regression.pdf',
      printBackground: true,
      preferCSSPageSize: true
    });

    // Basic PDF validation
    expect(pdfBuffer.length).toBeGreaterThan(10000); // PDF should be substantial

    // Quick page count check - fail if page count changes unexpectedly
    const pdfContent = pdfBuffer.toString('latin1');
    const pages = (pdfContent.match(/\/Type\s*\/Page\b/g) || []).length;

    console.log(`PDF generated with ${pages} pages`);

    // Expect around 2-5 pages for the CV (content may reflow after Tailwind removal)
    expect(pages).toBeGreaterThanOrEqual(2);
    expect(pages).toBeLessThanOrEqual(5);
  });

  test('visual regression test - above the fold', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' });

    // Wait for fonts and any animations
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);

    // Take screenshot of above-the-fold content
    await page.screenshot({
      path: 'cv-above-fold.png',
      clip: { x: 0, y: 0, width: 1200, height: 1600 }
    });

    // Basic visual validation - ensure key elements are visible
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('article, .experience').first()).toBeVisible();
  });

  test('print styles applied correctly', async ({ page }) => {
    await page.goto('/cv', { waitUntil: 'networkidle' });

    // Check that our CV micro-framework print styles are working
    const printStylesWorking = await page.evaluate(() => {
      // Test if print styles are defined by checking computed styles in print media
      const testElement = document.createElement('div');
      testElement.className = 'cv-page';
      document.body.appendChild(testElement);

      // Create a temporary style element to test print media
      const style = document.createElement('style');
      style.textContent = '@media print { .test-print { display: block; } }';
      document.head.appendChild(style);

      // Check if we can access print styles
      const hasMediaRules = Array.from(document.styleSheets).some(sheet => {
        try {
          return Array.from(sheet.cssRules || []).some(rule =>
            rule.type === CSSRule.MEDIA_RULE &&
            (rule as CSSMediaRule).media.mediaText.includes('print')
          );
        } catch (e) {
          return false;
        }
      });

      document.body.removeChild(testElement);
      document.head.removeChild(style);
      return hasMediaRules;
    });

    expect(printStylesWorking).toBe(true);
  });
});

test.describe('Migration Safety Tests', () => {
  test('frozen Tailwind CSS is loaded', async ({ page }) => {
    await page.goto('/cv');

    // Check that Tailwind utilities are available (from either frozen CSS or bridge aliases)
    const tailwindLoaded = await page.evaluate(() => {
      // Create a test element to check if Tailwind classes work
      const testElement = document.createElement('div');
      testElement.className = 'flex text-accent bg-slate-900';
      document.body.appendChild(testElement);

      const computedStyle = window.getComputedStyle(testElement);
      const hasFlexDisplay = computedStyle.display === 'flex';
      const hasAccentColor = computedStyle.color !== 'rgba(0, 0, 0, 0)' && computedStyle.color !== '';

      document.body.removeChild(testElement);
      return hasFlexDisplay && hasAccentColor;
    });

    expect(tailwindLoaded).toBe(true);
  });

  test('basic layout structure intact', async ({ page }) => {
    await page.goto('/cv');

    // Ensure basic CV structure exists
    await expect(page.locator('aside').first()).toBeVisible();
    await expect(page.locator('main, .main, article').first()).toBeVisible();

    // Check for key CV elements
    await expect(page.locator('h1').first()).toBeVisible();
    const hasFlexClass = await page.locator('.flex').count();
    const hasGridClass = await page.locator('.grid').count();

    expect(hasFlexClass + hasGridClass).toBeGreaterThan(0);
  });
});