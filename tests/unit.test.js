const MinesweeperLogic = require('../game-logic.js');

describe('Minesweeper Logic Tests', () => {
    let game;
    
    beforeEach(() => {
        game = new MinesweeperLogic('easy');
    });
    
    describe('Game Initialization', () => {
        test('should initialize with correct dimensions for easy mode', () => {
            expect(game.rows).toBe(9);
            expect(game.cols).toBe(9);
            expect(game.totalMines).toBe(10);
        });
        
        test('should initialize with correct dimensions for medium mode', () => {
            const mediumGame = new MinesweeperLogic('medium');
            expect(mediumGame.rows).toBe(16);
            expect(mediumGame.cols).toBe(16);
            expect(mediumGame.totalMines).toBe(40);
        });
        
        test('should initialize with correct dimensions for hard mode', () => {
            const hardGame = new MinesweeperLogic('hard');
            expect(hardGame.rows).toBe(16);
            expect(hardGame.cols).toBe(30);
            expect(hardGame.totalMines).toBe(99);
        });
        
        test('should initialize empty board', () => {
            expect(game.board.length).toBe(9);
            expect(game.board[0].length).toBe(9);
            expect(game.board.every(row => row.every(cell => cell === 0))).toBe(true);
        });
        
        test('should initialize revealed and flagged arrays', () => {
            expect(game.revealed.every(row => row.every(cell => cell === false))).toBe(true);
            expect(game.flagged.every(row => row.every(cell => cell === false))).toBe(true);
        });
    });
    
    describe('Cell Validation', () => {
        test('should validate cells within bounds', () => {
            expect(game.isValidCell(0, 0)).toBe(true);
            expect(game.isValidCell(8, 8)).toBe(true);
            expect(game.isValidCell(4, 4)).toBe(true);
        });
        
        test('should reject cells out of bounds', () => {
            expect(game.isValidCell(-1, 0)).toBe(false);
            expect(game.isValidCell(0, -1)).toBe(false);
            expect(game.isValidCell(9, 0)).toBe(false);
            expect(game.isValidCell(0, 9)).toBe(false);
            expect(game.isValidCell(-1, -1)).toBe(false);
            expect(game.isValidCell(9, 9)).toBe(false);
        });
    });
    
    describe('Mine Placement', () => {
        test('should place correct number of mines', () => {
            game.placeMines(4, 4);
            let mineCount = 0;
            for (let row = 0; row < game.rows; row++) {
                for (let col = 0; col < game.cols; col++) {
                    if (game.board[row][col] === -1) mineCount++;
                }
            }
            expect(mineCount).toBe(10);
        });
        
        test('should not place mine on excluded cell', () => {
            game.placeMines(4, 4);
            expect(game.board[4][4]).not.toBe(-1);
        });
        
        test('should update adjacent cells with mine counts', () => {
            // Create a simple test scenario - manually place one mine
            game.board[4][4] = -1; // Place a mine manually
            
            // Manually update adjacent cells count
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const newRow = 4 + dr;
                    const newCol = 4 + dc;
                    if (game.isValidCell(newRow, newCol) && game.board[newRow][newCol] !== -1) {
                        game.board[newRow][newCol]++;
                    }
                }
            }
            
            // Check adjacent cells have correct counts
            expect(game.getAdjacentMineCount(3, 3)).toBe(1);
            expect(game.getAdjacentMineCount(3, 4)).toBe(1);
            expect(game.getAdjacentMineCount(4, 3)).toBe(1);
        });
    });
    
    describe('Flag Operations', () => {
        test('should toggle flag on cell', () => {
            game.toggleFlag(0, 0);
            expect(game.flagged[0][0]).toBe(true);
            
            game.toggleFlag(0, 0);
            expect(game.flagged[0][0]).toBe(false);
        });
        
        test('should not flag revealed cell', () => {
            game.revealed[0][0] = true;
            game.toggleFlag(0, 0);
            expect(game.flagged[0][0]).toBe(false);
        });
    });
    
    describe('Cell Revealing', () => {
        beforeEach(() => {
            // Set up a test board
            game.board[1][1] = -1; // Mine
            game.board[0][0] = 1; // Adjacent to mine
            game.board[2][2] = 0; // Empty cell
        });
        
        test('should reveal single cell', () => {
            game.revealCell(0, 0);
            expect(game.revealed[0][0]).toBe(true);
        });
        
        test('should not reveal flagged cell', () => {
            game.flagged[0][0] = true;
            game.revealCell(0, 0);
            expect(game.revealed[0][0]).toBe(false);
        });
        
        test('should reveal adjacent empty cells', () => {
            game.revealCell(2, 2);
            // Should reveal the empty cell and potentially adjacent empty cells
            expect(game.revealed[2][2]).toBe(true);
        });
        
        test('should not reveal out of bounds cells', () => {
            game.revealCell(-1, -1);
            // Should not crash and board should remain unchanged
            expect(game.revealed.every(row => row.every(cell => cell === false))).toBe(true);
        });
    });
    
    describe('Win Condition', () => {
        test('should detect win when all non-mine cells are revealed', () => {
            // Place mines first
            game.placeMines(0, 0);
            
            // Simulate revealing all non-mine cells
            for (let row = 0; row < game.rows; row++) {
                for (let col = 0; col < game.cols; col++) {
                    if (game.board[row][col] !== -1) {
                        game.revealed[row][col] = true;
                    }
                }
            }
            expect(game.checkWin()).toBe(true);
        });
        
        test('should not win when some non-mine cells remain hidden', () => {
            // Reveal some but not all non-mine cells
            game.revealed[0][0] = true;
            game.revealed[1][1] = true;
            expect(game.checkWin()).toBe(false);
        });
    });
    
    describe('Adjacent Mine Count', () => {
        beforeEach(() => {
            // Set up a test board with known mine positions
            game.board[0][0] = -1;
            game.board[0][1] = -1;
            game.board[1][0] = -1;
        });
        
        test('should count adjacent mines correctly', () => {
            expect(game.getAdjacentMineCount(1, 1)).toBe(3); // Adjacent to 3 mines
            expect(game.getAdjacentMineCount(0, 2)).toBe(1); // Adjacent to 1 mine (0,1)
            expect(game.getAdjacentMineCount(2, 1)).toBe(1); // Adjacent to 1 mine (1,0)
            expect(game.getAdjacentMineCount(3, 3)).toBe(0); // No adjacent mines
        });
    });
    
    describe('Different Difficulty Levels', () => {
        test('should handle medium difficulty correctly', () => {
            const mediumGame = new MinesweeperLogic('medium');
            mediumGame.placeMines(8, 8);
            
            let mineCount = 0;
            for (let row = 0; row < mediumGame.rows; row++) {
                for (let col = 0; col < mediumGame.cols; col++) {
                    if (mediumGame.board[row][col] === -1) mineCount++;
                }
            }
            expect(mineCount).toBe(40);
        });
        
        test('should handle hard difficulty correctly', () => {
            const hardGame = new MinesweeperLogic('hard');
            hardGame.placeMines(8, 15);
            
            let mineCount = 0;
            for (let row = 0; row < hardGame.rows; row++) {
                for (let col = 0; col < hardGame.cols; col++) {
                    if (hardGame.board[row][col] === -1) mineCount++;
                }
            }
            expect(mineCount).toBe(99);
        });
    });
});
