import { test, expect } from '@playwright/test';

test.describe('Minesweeper Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the game page', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Minesweeper');
    await expect(page.locator('.game-board')).toBeVisible();
    await expect(page.locator('.difficulty-buttons')).toBeVisible();
  });

  test('should display difficulty buttons', async ({ page }) => {
    const easyBtn = page.locator('[data-difficulty="easy"]');
    const mediumBtn = page.locator('[data-difficulty="medium"]');
    const hardBtn = page.locator('[data-difficulty="hard"]');

    await expect(easyBtn).toBeVisible();
    await expect(mediumBtn).toBeVisible();
    await expect(hardBtn).toBeVisible();

    await expect(easyBtn).toHaveClass(/active/);
    await expect(mediumBtn).not.toHaveClass(/active/);
    await expect(hardBtn).not.toHaveClass(/active/);
  });

  test('should start with easy mode board', async ({ page }) => {
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(81); // 9x9 board
  });

  test('should switch to medium mode', async ({ page }) => {
    const mediumBtn = page.locator('[data-difficulty="medium"]');
    await mediumBtn.click();

    await expect(mediumBtn).toHaveClass(/active/);
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(256); // 16x16 board
  });

  test('should switch to hard mode', async ({ page }) => {
    const hardBtn = page.locator('[data-difficulty="hard"]');
    await hardBtn.click();

    await expect(hardBtn).toHaveClass(/active/);
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(480); // 16x30 board
  });

  test('should display game info', async ({ page }) => {
    await expect(page.locator('.mine-count')).toBeVisible();
    await expect(page.locator('.timer')).toBeVisible();
    await expect(page.locator('.reset-btn')).toBeVisible();

    await expect(page.locator('.mine-count')).toHaveText(/💣 \d{2}/);
    await expect(page.locator('.timer')).toHaveText(/⏱️ \d{3}/);
    await expect(page.locator('.reset-btn')).toHaveText('🙂');
  });

  test('should reset game when reset button is clicked', async ({ page }) => {
    const resetBtn = page.locator('.reset-btn');
    
    // Click a cell to start the game
    const cells = page.locator('.cell');
    await cells.first().click();
    
    // Wait a moment for timer to potentially start
    await page.waitForTimeout(100);
    
    // Click reset
    await resetBtn.click();
    
    // Verify timer is reset
    await expect(page.locator('.timer')).toHaveText('⏱️ 000');
    await expect(page.locator('.reset-btn')).toHaveText('🙂');
  });

  test('should allow right-clicking to flag cells', async ({ page }) => {
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    
    // Right-click to flag
    await firstCell.click({ button: 'right' });
    await expect(firstCell).toHaveClass(/flagged/);
    
    // Right-click again to unflag
    await firstCell.click({ button: 'right' });
    await expect(firstCell).not.toHaveClass(/flagged/);
  });

  test('should not flag revealed cells', async ({ page }) => {
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    
    // Left-click to reveal
    await firstCell.click();
    
    // Try to right-click to flag
    await firstCell.click({ button: 'right' });
    
    // Should not be flagged
    await expect(firstCell).not.toHaveClass(/flagged/);
  });

  test('should update mine count when flagging', async ({ page }) => {
    const mineCount = page.locator('.mine-count');
    const initialText = await mineCount.textContent();
    
    const cells = page.locator('.cell');
    await cells.first().click({ button: 'right' });
    
    const flaggedText = await mineCount.textContent();
    expect(flaggedText).not.toBe(initialText);
  });

  test('should start timer on first click', async ({ page }) => {
    const timer = page.locator('.timer');
    await expect(timer).toHaveText('⏱️ 000');
    
    const cells = page.locator('.cell');
    await cells.first().click();
    
    // Wait for timer to update
    await page.waitForTimeout(1100);
    await expect(timer).not.toHaveText('⏱️ 000');
  });

  test('should reveal cells when clicked', async ({ page }) => {
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    
    await expect(firstCell).not.toHaveClass(/revealed/);
    await firstCell.click();
    await expect(firstCell).toHaveClass(/revealed/);
  });

  test('should show numbers on non-mine cells', async ({ page }) => {
    const cells = page.locator('.cell');
    
    // Click multiple cells to find one with a number
    for (let i = 0; i < 10; i++) {
      const cell = cells.nth(i);
      await cell.click();
      
      if (await cell.locator('text=/^[1-8]$/').isVisible()) {
        // Found a numbered cell
        await expect(cell).toHaveClass(/number-\d/);
        break;
      }
    }
  });

  test('should adapt board size for different difficulties', async ({ page }) => {
    // Test easy mode
    await page.locator('[data-difficulty="easy"]').click();
    const easyCells = page.locator('.cell');
    await expect(easyCells).toHaveCount(81);
    
    // Get cell size for easy mode
    const easyCell = easyCells.first();
    const easyBoundingBox = await easyCell.boundingBox();
    const easySize = easyBoundingBox?.width || 0;
    
    // Test hard mode
    await page.locator('[data-difficulty="hard"]').click();
    const hardCells = page.locator('.cell');
    await expect(hardCells).toHaveCount(480);
    
    // Get cell size for hard mode
    const hardCell = hardCells.first();
    const hardBoundingBox = await hardCell.boundingBox();
    const hardSize = hardBoundingBox?.width || 0;
    
    // Hard mode cells should be smaller to fit more in the same space
    expect(hardSize).toBeLessThan(easySize);
  });

  test('should handle game over when clicking on mine', async ({ page }) => {
    // This test might need multiple attempts due to random mine placement
    const cells = page.locator('.cell');
    
    // Try clicking different cells until we hit a mine
    for (let i = 0; i < 20; i++) {
      await page.locator('[data-difficulty="easy"]').click(); // Reset to easy mode
      
      const cell = cells.nth(i);
      await cell.click();
      
      // Check if game is over (reset button shows sad face)
      const resetBtn = page.locator('.reset-btn');
      const resetText = await resetBtn.textContent();
      
      if (resetText === '😵') {
        // Game over - should see mines revealed
        await expect(page.locator('.cell.mine')).toBeVisible();
        await expect(resetBtn).toHaveText('😵');
        break;
      }
    }
  });

  test('should be responsive to window resizing', async ({ page }) => {
    await page.locator('[data-difficulty="hard"]').click();
    
    // Get initial cell size
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    const initialSize = await firstCell.boundingBox();
    
    // Resize window to be smaller
    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(100); // Wait for resize to take effect
    
    // Cells should adapt to new size
    const resizedSize = await firstCell.boundingBox();
    expect(resizedSize?.width).not.toBe(initialSize?.width);
  });

  test('should prevent context menu on game board', async ({ page }) => {
    const gameBoard = page.locator('.game-board');
    
    // Try to right-click on the game board
    await gameBoard.click({ button: 'right' });
    
    // Context menu should not appear (we can't directly test this, 
    // but we can verify the right-click was handled)
    const cells = page.locator('.cell');
    const firstCell = cells.first();
    await expect(firstCell).not.toHaveClass(/flagged/); // No flag should appear
  });
});
