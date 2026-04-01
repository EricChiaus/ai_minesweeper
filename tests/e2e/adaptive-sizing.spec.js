import { test, expect } from '@playwright/test';

test.describe('Minesweeper Adaptive Sizing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should adapt cell sizes for different screen sizes', async ({ page }) => {
    // Test on large screen
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.locator('[data-difficulty="hard"]').click();
    
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    const largeScreenSize = await firstCell.boundingBox();
    
    // Test on medium screen
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(100); // Wait for resize adaptation
    
    const mediumScreenSize = await firstCell.boundingBox();
    
    // Test on small screen
    await page.setViewportSize({ width: 640, height: 480 });
    await page.waitForTimeout(100);
    
    const smallScreenSize = await firstCell.boundingBox();
    
    // Cell sizes should decrease as screen gets smaller
    expect(largeScreenSize?.width).toBeGreaterThan(mediumScreenSize?.width || 0);
    expect(mediumScreenSize?.width).toBeGreaterThan(smallScreenSize?.width || 0);
    
    // Even on small screen, cells should still be usable (minimum size)
    expect(smallScreenSize?.width).toBeGreaterThanOrEqual(20);
  });

  test('should fit hard mode board within viewport', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.locator('[data-difficulty="hard"]').click();
    
    const gameBoard = page.locator('.game-board');
    const boardBoundingBox = await gameBoard.boundingBox();
    const viewportBoundingBox = await page.locator('body').boundingBox();
    
    // Board should fit within viewport
    expect(boardBoundingBox?.width).toBeLessThanOrEqual(viewportBoundingBox?.width || 0);
    expect(boardBoundingBox?.height).toBeLessThanOrEqual(viewportBoundingBox?.height || 0);
  });

  test('should maintain aspect ratio and usability across difficulties', async ({ page }) => {
    const difficulties = ['easy', 'medium', 'hard'];
    const cellSizes = [];
    
    for (const difficulty of difficulties) {
      await page.locator(`[data-difficulty="${difficulty}"]`).click();
      await page.waitForTimeout(100);
      
      const cells = page.locator('.cell');
      const firstCell = cells.first();
      const boundingBox = await firstCell.boundingBox();
      
      cellSizes.push({
        difficulty,
        width: boundingBox?.width || 0,
        height: boundingBox?.height || 0
      });
    }
    
    // All cells should be square (aspect ratio 1:1)
    for (const size of cellSizes) {
      expect(size.width).toBe(size.height);
    }
    
    // Hard mode should have smallest cells
    expect(cellSizes[2].width).toBeLessThan(cellSizes[0].width);
    expect(cellSizes[2].width).toBeLessThan(cellSizes[1].width);
  });

  test('should handle extreme viewport sizes', async ({ page }) => {
    // Test very wide viewport
    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.locator('[data-difficulty="hard"]').click();
    
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    const wideViewportSize = await firstCell.boundingBox();
    
    // Test very narrow viewport
    await page.setViewportSize({ width: 320, height: 568 });
    await page.waitForTimeout(100);
    
    const narrowViewportSize = await firstCell.boundingBox();
    
    // Should still work on extreme sizes
    expect(wideViewportSize?.width).toBeGreaterThan(0);
    expect(narrowViewportSize?.width).toBeGreaterThanOrEqual(20); // Minimum size
    expect(narrowViewportSize?.width).toBeLessThanOrEqual(40); // Maximum size
  });

  test('should adapt font size with cell size', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.locator('[data-difficulty="easy"]').click();
    
    // Get computed font size for large cells
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    const largeFontSize = await firstCell.evaluate(el => 
      window.getComputedStyle(el).fontSize
    );
    
    // Resize to smaller viewport
    await page.setViewportSize({ width: 640, height: 480 });
    await page.waitForTimeout(100);
    
    const smallFontSize = await firstCell.evaluate(el => 
      window.getComputedStyle(el).fontSize
    );
    
    // Font size should scale with cell size
    expect(parseFloat(smallFontSize)).toBeLessThan(parseFloat(largeFontSize));
  });
});
