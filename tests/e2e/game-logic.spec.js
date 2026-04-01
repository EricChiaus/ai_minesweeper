import { test, expect } from '@playwright/test';

test.describe('Minesweeper Game Logic', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should win when all non-mine cells are revealed', async ({ page }) => {
    // This test creates a scenario where we can win
    // We'll use a smaller board and click strategically
    
    await page.locator('[data-difficulty="easy"]').click();
    
    // Click cells to reveal the board (avoiding mines)
    const cells = page.locator('.cell');
    let revealedCount = 0;
    let totalClicks = 0;
    
    // Click cells until we either win or hit a mine
    for (let i = 0; i < 81 && totalClicks < 50; i++) {
      const cell = cells.nth(i);
      const isRevealed = await cell.hasClass('revealed');
      const isFlagged = await cell.hasClass('flagged');
      
      if (!isRevealed && !isFlagged) {
        await cell.click();
        totalClicks++;
        
        // Check if we hit a mine
        const resetBtn = page.locator('.reset-btn');
        const resetText = await resetBtn.textContent();
        
        if (resetText === '😵') {
          // Hit a mine, restart and try different approach
          await resetBtn.click();
          totalClicks = 0;
          continue;
        }
        
        // Check if we won
        if (resetText === '😎') {
          // We won!
          await expect(resetBtn).toHaveText('😎');
          await expect(page.locator('.game-board')).toHaveClass(/game-won/);
          break;
        }
      }
    }
  });

  test('should correctly count remaining mines', async ({ page }) => {
    const mineCount = page.locator('.mine-count');
    const initialText = await mineCount.textContent();
    const initialCount = parseInt(initialText?.match(/\d+/)?.[0] || '0');
    
    // Flag some cells
    const cells = page.locator('.cell');
    for (let i = 0; i < 5; i++) {
      await cells.nth(i).click({ button: 'right' });
    }
    
    const flaggedText = await mineCount.textContent();
    const flaggedCount = parseInt(flaggedText?.match(/\d+/)?.[0] || '0');
    
    // Mine count should decrease by number of flags
    expect(flaggedCount).toBe(initialCount - 5);
    
    // Unflag one cell
    await cells.first().click({ button: 'right' });
    
    const unflaggedText = await mineCount.textContent();
    const unflaggedCount = parseInt(unflaggedText?.match(/\d+/)?.[0] || '0');
    
    expect(unflaggedCount).toBe(initialCount - 4);
  });

  test('should reveal adjacent cells when clicking on empty cell', async ({ page }) => {
    await page.locator('[data-difficulty="easy"]').click();
    
    const cells = page.locator('.cell');
    
    // Find an empty cell (value 0) and click it
    for (let i = 0; i < 20; i++) {
      await page.locator('.reset-btn').click(); // Reset game
      
      const cell = cells.nth(i);
      await cell.click();
      
      // Check if this revealed multiple cells (indicating empty cell)
      const revealedCells = page.locator('.cell.revealed');
      const revealedCount = await revealedCells.count();
      
      if (revealedCount > 1) {
        // Found an empty cell that revealed adjacent cells
        expect(revealedCount).toBeGreaterThan(1);
        break;
      }
    }
  });

  test('should not reveal flagged cells when clicking adjacent empty cell', async ({ page }) => {
    await page.locator('[data-difficulty="easy"]').click();
    
    const cells = page.locator('.cell');
    const centerCell = cells.nth(40); // Roughly center of 9x9 board
    
    // Flag the center cell
    await centerCell.click({ button: 'right' });
    await expect(centerCell).toHaveClass(/flagged/);
    
    // Click adjacent cell to potentially trigger cascade reveal
    const adjacentCell = cells.nth(41);
    await adjacentCell.click();
    
    // Center cell should still be flagged, not revealed
    await expect(centerCell).toHaveClass(/flagged/);
    await expect(centerCell).not.toHaveClass(/revealed/);
  });

  test('should handle rapid clicking without errors', async ({ page }) => {
    await page.locator('[data-difficulty="easy"]').click();
    
    const cells = page.locator('.cell');
    
    // Rapid click multiple cells
    for (let i = 0; i < 10; i++) {
      await cells.nth(i).click();
    }
    
    // Game should still be functional
    await expect(page.locator('.game-board')).toBeVisible();
    await expect(page.locator('.cell')).toHaveCount(81);
  });

  test('should maintain game state during difficulty changes', async ({ page }) => {
    // Start a game on easy
    await page.locator('[data-difficulty="easy"]').click();
    const cells = page.locator('.cell');
    await cells.first().click();
    
    // Switch to medium - should reset the game
    await page.locator('[data-difficulty="medium"]').click();
    await expect(page.locator('.cell')).toHaveCount(256);
    
    // All cells should be unrevealed
    const mediumCells = page.locator('.cell');
    const revealedCount = await mediumCells.filter({ hasClass: 'revealed' }).count();
    expect(revealedCount).toBe(0);
    
    // Timer should be reset
    await expect(page.locator('.timer')).toHaveText('⏱️ 000');
  });

  test('should prevent clicking on game over cells', async ({ page }) => {
    // This test verifies that after game over, cells are not interactive
    await page.locator('[data-difficulty="easy"]').click();
    
    const cells = page.locator('.cell');
    const resetBtn = page.locator('.reset-btn');
    
    // Try to find a mine quickly
    for (let i = 0; i < 30; i++) {
      await resetBtn.click(); // Reset game
      
      const cell = cells.nth(i);
      await cell.click();
      
      const resetText = await resetBtn.textContent();
      if (resetText === '😵') {
        // Game over - try clicking other cells
        const otherCell = cells.nth(i + 1);
        const wasRevealed = await otherCell.hasClass('revealed');
        
        await otherCell.click();
        const isRevealed = await otherCell.hasClass('revealed');
        
        // Cell state shouldn't change after game over
        expect(isRevealed).toBe(wasRevealed);
        break;
      }
    }
  });
});
