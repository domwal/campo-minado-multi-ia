class Minesweeper {
    constructor(boardSize = 10, minesCount = 10) {
        this.boardSize = boardSize;
        this.minesCount = minesCount;
        this.board = [];
        this.cells = [];
        this.isGameOver = false;
        this.isFirstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        this.flagsCount = 0;

        this.init();
    }

    init() {
        // Reset game state
        this.isGameOver = false;
        this.isFirstClick = true;
        this.timer = 0;
        this.flagsCount = 0;
        clearInterval(this.timerInterval);

        // Initialize empty board
        this.board = Array(this.boardSize).fill().map(() => 
            Array(this.boardSize).fill().map(() => ({
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                adjacentMines: 0
            }))
        );

        // Create DOM elements
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        this.cells = [];

        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                cell.addEventListener('click', () => this.handleClick(i, j));
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.handleRightClick(i, j);
                });

                boardElement.appendChild(cell);
                this.cells.push(cell);
            }
        }

        // Update display
        this.updateMinesCount();
        document.getElementById('timer').textContent = '0';
        document.getElementById('reset-button').textContent = '😊';
    }

    placeMines(firstClickRow, firstClickCol) {
        let minesPlaced = 0;
        while (minesPlaced < this.minesCount) {
            const row = Math.floor(Math.random() * this.boardSize);
            const col = Math.floor(Math.random() * this.boardSize);

            // Don't place mine on first click or where a mine already exists
            if ((row !== firstClickRow || col !== firstClickCol) && !this.board[row][col].isMine) {
                this.board[row][col].isMine = true;
                minesPlaced++;
            }
        }

        // Calculate adjacent mines
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.board[i][j].isMine) {
                    this.board[i][j].adjacentMines = this.countAdjacentMines(i, j);
                }
            }
        }
    }

    countAdjacentMines(row, col) {
        let count = 0;
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                if (newRow >= 0 && newRow < this.boardSize && 
                    newCol >= 0 && newCol < this.boardSize &&
                    this.board[newRow][newCol].isMine) {
                    count++;
                }
            }
        }
        return count;
    }

    handleClick(row, col) {
        if (this.isGameOver || this.board[row][col].isFlagged) return;

        if (this.isFirstClick) {
            this.isFirstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }

        if (this.board[row][col].isMine) {
            this.gameOver(false);
            return;
        }

        this.revealCell(row, col);
        this.checkWin();
    }

    handleRightClick(row, col) {
        if (this.isGameOver || this.board[row][col].isRevealed) return;

        const cell = this.board[row][col];
        cell.isFlagged = !cell.isFlagged;
        this.flagsCount += cell.isFlagged ? 1 : -1;
        
        // Update cell appearance
        this.cells[row * this.boardSize + col].classList.toggle('flagged');
        this.updateMinesCount();
    }

    revealCell(row, col) {
        const cell = this.board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;

        cell.isRevealed = true;
        const cellElement = this.cells[row * this.boardSize + col];
        cellElement.classList.add('revealed');

        if (cell.adjacentMines > 0) {
            cellElement.textContent = cell.adjacentMines;
            cellElement.dataset.number = cell.adjacentMines;
        } else {
            // Reveal adjacent cells if no mines nearby
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const newRow = row + i;
                    const newCol = col + j;
                    if (newRow >= 0 && newRow < this.boardSize && 
                        newCol >= 0 && newCol < this.boardSize) {
                        this.revealCell(newRow, newCol);
                    }
                }
            }
        }
    }

    gameOver(isWin) {
        this.isGameOver = true;
        clearInterval(this.timerInterval);
        
        // Reveal all mines
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j].isMine) {
                    const cellElement = this.cells[i * this.boardSize + j];
                    cellElement.classList.add('mine');
                    cellElement.textContent = '💣';
                }
            }
        }

        document.getElementById('reset-button').textContent = isWin ? '😎' : '😵';
    }

    checkWin() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = this.board[i][j];
                if (!cell.isMine && !cell.isRevealed) return;
            }
        }
        this.gameOver(true);
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            document.getElementById('timer').textContent = this.timer;
        }, 1000);
    }

    updateMinesCount() {
        document.getElementById('mines-count').textContent = 
            this.minesCount - this.flagsCount;
    }
}

// Initialize game
let game;

// Start new game when reset button is clicked
document.getElementById('reset-button').addEventListener('click', () => {
    game = new Minesweeper(10, 10);
});

// Start first game
game = new Minesweeper(10, 10);