class Minesweeper {
    constructor() {
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.currentDifficulty = 'easy';
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.newGame();
    }
    
    initializeElements() {
        this.gameBoard = document.getElementById('gameBoard');
        this.resetBtn = document.querySelector('.reset-btn');
        this.mineCount = document.querySelector('.mine-count');
        this.timerDisplay = document.querySelector('.timer');
        this.difficultyBtns = document.querySelectorAll('.diff-btn');
    }
    
    setupEventListeners() {
        this.resetBtn.addEventListener('click', () => this.newGame());
        
        this.difficultyBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentDifficulty = e.target.dataset.difficulty;
                this.updateDifficultyButtons();
                this.newGame();
            });
        });
        
        // Prevent right-click context menu on game board
        this.gameBoard.addEventListener('contextmenu', (e) => e.preventDefault());

        window.addEventListener('resize', () => this.updateDifficultyAvailability());
        this.updateDifficultyAvailability();
    }

    updateDifficultyAvailability() {
        const MIN_CELL_SIZE = 20;

        this.difficultyBtns.forEach(btn => {
            const difficulty = btn.dataset.difficulty;
            const cols = this.difficulties[difficulty].cols;
            // Minimum viewport width needed so cells are at least MIN_CELL_SIZE px wide:
            // cellSize = floor(innerWidth * 0.9 / cols) - 2 >= MIN_CELL_SIZE
            // => innerWidth >= (MIN_CELL_SIZE + 2) * cols / 0.9
            const minWidth = Math.ceil((MIN_CELL_SIZE + 2) * cols / 0.9);
            const tooSmall = window.innerWidth < minWidth;

            btn.disabled = tooSmall;
            btn.title = tooSmall
                ? `Requires ${minWidth}px screen width (yours: ${window.innerWidth}px)`
                : '';
        });

        // If the active difficulty just became unavailable, fall back to easy
        const currentBtn = [...this.difficultyBtns].find(
            btn => btn.dataset.difficulty === this.currentDifficulty
        );
        if (currentBtn?.disabled) {
            this.currentDifficulty = 'easy';
            this.updateDifficultyButtons();
            this.newGame();
        }
    }
    
    updateDifficultyButtons() {
        this.difficultyBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.difficulty === this.currentDifficulty);
        });
    }
    
    newGame() {
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.stopTimer();
        this.updateTimer();
        
        const { rows, cols, mines } = this.difficulties[this.currentDifficulty];
        this.rows = rows;
        this.cols = cols;
        this.totalMines = mines;
        
        this.board = Array(rows).fill().map(() => Array(cols).fill(0));
        this.revealed = Array(rows).fill().map(() => Array(cols).fill(false));
        this.flagged = Array(rows).fill().map(() => Array(cols).fill(false));
        
        this.updateMineCount();
        this.updateResetButton();
        this.renderBoard();
        this.updateDifficultyButtons();
    }
    
    placeMines(excludeRow, excludeCol) {
        const { mines } = this.difficulties[this.currentDifficulty];
        let minesPlaced = 0;
        
        while (minesPlaced < mines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            // Don't place mine on first click or if already has mine
            if ((row === excludeRow && col === excludeCol) || this.board[row][col] === -1) {
                continue;
            }
            
            this.board[row][col] = -1;
            minesPlaced++;
            
            // Update adjacent cells
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (this.isValidCell(newRow, newCol) && this.board[newRow][newCol] !== -1) {
                        this.board[newRow][newCol]++;
                    }
                }
            }
        }
    }
    
    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }
    
    renderBoard() {
        this.gameBoard.innerHTML = '';
        
        // Calculate adaptive cell size
        const maxBoardWidth = window.innerWidth * 0.9;
        const maxBoardHeight = window.innerHeight * 0.6;
        const cellSize = Math.min(
            Math.floor(maxBoardWidth / this.cols) - 2,
            Math.floor(maxBoardHeight / this.rows) - 2,
            40 // Maximum cell size
        );
        const finalCellSize = Math.max(cellSize, 20); // Minimum cell size
        
        // Set CSS variable for cell size
        this.gameBoard.style.setProperty('--cell-size', `${finalCellSize}px`);
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, ${finalCellSize}px)`;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.handleRightClick(row, col);
                });
                
                this.gameBoard.appendChild(cell);
            }
        }
    }
    
    handleCellClick(row, col) {
        if (this.gameOver || this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }
        
        if (this.firstClick) {
            this.firstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        this.revealCell(row, col);
        
        if (this.board[row][col] === -1) {
            this.endGame(false);
        } else {
            this.checkWin();
        }
    }
    
    handleRightClick(row, col) {
        if (this.gameOver || this.revealed[row][col]) {
            return;
        }
        
        this.flagged[row][col] = !this.flagged[row][col];
        this.updateCell(row, col);
        this.updateMineCount();
    }
    
    revealCell(row, col) {
        if (!this.isValidCell(row, col) || this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }
        
        this.revealed[row][col] = true;
        this.updateCell(row, col);
        
        // If cell is empty (0), reveal all adjacent cells
        if (this.board[row][col] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    this.revealCell(row + dr, col + dc);
                }
            }
        }
    }
    
    updateCell(row, col) {
        const cell = this.getCellElement(row, col);
        if (!cell) return;
        
        cell.className = 'cell';
        
        if (this.flagged[row][col]) {
            cell.classList.add('flagged');
        } else if (this.revealed[row][col]) {
            cell.classList.add('revealed');
            
            if (this.board[row][col] === -1) {
                cell.classList.add('mine');
            } else if (this.board[row][col] > 0) {
                cell.textContent = this.board[row][col];
                cell.classList.add(`number-${this.board[row][col]}`);
            }
        }
    }
    
    getCellElement(row, col) {
        return this.gameBoard.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }
    
    updateMineCount() {
        const flaggedCount = this.flagged.flat().filter(f => f).length;
        const remainingMines = this.totalMines - flaggedCount;
        this.mineCount.textContent = `💣 ${remainingMines.toString().padStart(2, '0')}`;
    }
    
    updateTimer() {
        this.timerDisplay.textContent = `⏱️ ${this.timer.toString().padStart(3, '0')}`;
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateResetButton() {
        this.resetBtn.textContent = this.gameWon ? '😎' : this.gameOver ? '😵' : '🙂';
    }
    
    checkWin() {
        let revealedCount = 0;
        let correctFlags = 0;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.revealed[row][col]) revealedCount++;
                if (this.flagged[row][col] && this.board[row][col] === -1) correctFlags++;
            }
        }
        
        const totalCells = this.rows * this.cols;
        const nonMineCells = totalCells - this.totalMines;
        
        if (revealedCount === nonMineCells) {
            this.endGame(true);
        }
    }
    
    endGame(won) {
        this.gameOver = true;
        this.gameWon = won;
        this.stopTimer();
        this.updateResetButton();
        
        // Reveal all mines
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] === -1) {
                    this.revealed[row][col] = true;
                    this.updateCell(row, col);
                }
            }
        }
        
        // Update game board class for styling
        this.gameBoard.parentElement.classList.toggle('game-won', won);
        this.gameBoard.parentElement.classList.toggle('game-lost', !won);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});
