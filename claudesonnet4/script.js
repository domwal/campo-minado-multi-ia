class Minesweeper {
    constructor() {
        this.board = [];
        this.rows = 9;
        this.cols = 9;
        this.mineCount = 10;
        this.revealedCells = 0;
        this.flaggedCells = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.initializeGame();
        this.attachEventListeners();
    }
    
    initializeGame() {
        this.createBoard();
        this.renderBoard();
        this.updateBombCounter();
        this.updateTimer();
        this.updateStatusMessage('');
        this.updateResetButton('😊');
    }
    
    createBoard() {
        this.board = [];
        for (let row = 0; row < this.rows; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.board[row][col] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
            }
        }
    }
    
    placeMines(excludeRow = -1, excludeCol = -1) {
        let minesPlaced = 0;
        
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            // Não colocar mina na primeira célula clicada ou se já há uma mina
            if ((row === excludeRow && col === excludeCol) || this.board[row][col].isMine) {
                continue;
            }
            
            this.board[row][col].isMine = true;
            minesPlaced++;
        }
        
        this.calculateNeighborMines();
    }
    
    calculateNeighborMines() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.board[row][col].isMine) {
                    this.board[row][col].neighborMines = this.countNeighborMines(row, col);
                }
            }
        }
    }
    
    countNeighborMines(row, col) {
        let count = 0;
        
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                
                if (newRow >= 0 && newRow < this.rows && 
                    newCol >= 0 && newCol < this.cols &&
                    this.board[newRow][newCol].isMine) {
                    count++;
                }
            }
        }
        
        return count;
    }
    
    renderBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                gameBoard.appendChild(cell);
            }
        }
    }
    
    revealCell(row, col) {
        if (this.gameOver || this.gameWon || 
            this.board[row][col].isRevealed || 
            this.board[row][col].isFlagged) {
            return;
        }
        
        // Se é o primeiro clique, colocar as minas
        if (this.firstClick) {
            this.placeMines(row, col);
            this.startTimer();
            this.firstClick = false;
        }
        
        const cell = this.board[row][col];
        cell.isRevealed = true;
        this.revealedCells++;
        
        const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        cellElement.classList.add('revealed');
        
        if (cell.isMine) {
            // Game Over
            this.gameOver = true;
            this.stopTimer();
            cellElement.classList.add('mine-clicked');
            cellElement.textContent = '💣';
            this.revealAllMines();
            this.updateStatusMessage('💥 Você perdeu! Clique no botão para tentar novamente.', 'lose');
            this.updateResetButton('😵');
        } else {
            // Mostrar número de minas vizinhas
            if (cell.neighborMines > 0) {
                cellElement.textContent = cell.neighborMines;
                cellElement.classList.add(`num-${cell.neighborMines}`);
            } else {
                // Se não há minas vizinhas, revelar células adjacentes automaticamente
                this.revealAdjacentCells(row, col);
            }
            
            // Verificar vitória
            this.checkWin();
        }
    }
    
    revealAdjacentCells(row, col) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                
                if (newRow >= 0 && newRow < this.rows && 
                    newCol >= 0 && newCol < this.cols) {
                    this.revealCell(newRow, newCol);
                }
            }
        }
    }
    
    toggleFlag(row, col) {
        if (this.gameOver || this.gameWon || this.board[row][col].isRevealed) {
            return;
        }
        
        const cell = this.board[row][col];
        const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        
        if (cell.isFlagged) {
            cell.isFlagged = false;
            cellElement.classList.remove('flagged');
            cellElement.textContent = '';
            this.flaggedCells--;
        } else {
            cell.isFlagged = true;
            cellElement.classList.add('flagged');
            cellElement.textContent = '🚩';
            this.flaggedCells++;
        }
        
        this.updateBombCounter();
    }
    
    revealAllMines() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.board[row][col];
                if (cell.isMine && !cell.isRevealed) {
                    const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    cellElement.classList.add('mine');
                    cellElement.textContent = '💣';
                }
            }
        }
    }
    
    checkWin() {
        const totalCells = this.rows * this.cols;
        const cellsToReveal = totalCells - this.mineCount;
        
        if (this.revealedCells === cellsToReveal) {
            this.gameWon = true;
            this.stopTimer();
            this.updateStatusMessage('🎉 Parabéns! Você venceu!', 'win');
            this.updateResetButton('😎');
            
            // Marcar todas as minas automaticamente
            for (let row = 0; row < this.rows; row++) {
                for (let col = 0; col < this.cols; col++) {
                    const cell = this.board[row][col];
                    if (cell.isMine && !cell.isFlagged) {
                        cell.isFlagged = true;
                        const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                        cellElement.classList.add('flagged');
                        cellElement.textContent = '🚩';
                        this.flaggedCells++;
                    }
                }
            }
            this.updateBombCounter();
        }
    }
    
    resetGame() {
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.revealedCells = 0;
        this.flaggedCells = 0;
        this.timer = 0;
        this.stopTimer();
        
        this.initializeGame();
    }
    
    changeDifficulty(difficulty) {
        const config = this.difficulties[difficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.mineCount = config.mines;
        
        this.resetGame();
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
    
    updateBombCounter() {
        const remaining = this.mineCount - this.flaggedCells;
        document.getElementById('bomb-count').textContent = remaining.toString().padStart(3, '0');
    }
    
    updateTimer() {
        document.getElementById('timer').textContent = this.timer.toString().padStart(3, '0');
    }
    
    updateStatusMessage(message, type = '') {
        const statusElement = document.getElementById('status-message');
        statusElement.textContent = message;
        statusElement.className = `status-message ${type}`;
    }
    
    updateResetButton(emoji) {
        document.querySelector('.reset-button .emoji').textContent = emoji;
    }
    
    attachEventListeners() {
        const gameBoard = document.getElementById('game-board');
        const resetButton = document.getElementById('reset-btn');
        const difficultySelect = document.getElementById('difficulty');
        
        // Cliques no tabuleiro
        gameBoard.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.revealCell(row, col);
            }
        });
        
        // Clique direito para bandeira
        gameBoard.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (e.target.classList.contains('cell')) {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                this.toggleFlag(row, col);
            }
        });
        
        // Botão reset
        resetButton.addEventListener('click', () => {
            this.resetGame();
        });
        
        // Seletor de dificuldade
        difficultySelect.addEventListener('change', (e) => {
            this.changeDifficulty(e.target.value);
        });
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});