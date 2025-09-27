// JavaScript for Minesweeper

const boardSize = 10; // 10x10 grid
const mineCount = 20;
const board = [];

function initGame() {
    const gameBoard = document.getElementById('game-board');
    gameBoard.style.gridTemplateColumns = `repeat(${boardSize}, 30px)`;
    gameBoard.style.gridTemplateRows = `repeat(${boardSize}, 30px)`;

    // Initialize board
    for (let i = 0; i < boardSize; i++) {
        board[i] = [];
        for (let j = 0; j < boardSize; j++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = i;
            cell.dataset.col = j;
            cell.addEventListener('click', () => revealCell(i, j));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                toggleFlag(i, j);
            });
            gameBoard.appendChild(cell);
            board[i][j] = { mine: false, revealed: false, flagged: false, element: cell };
        }
    }

    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
        const row = Math.floor(Math.random() * boardSize);
        const col = Math.floor(Math.random() * boardSize);
        if (!board[row][col].mine) {
            board[row][col].mine = true;
            minesPlaced++;
        }
    }
}

function revealCell(row, col) {
    const cell = board[row][col];
    if (cell.revealed || cell.flagged) return;

    cell.revealed = true;
    cell.element.classList.add('revealed');

    if (cell.mine) {
        cell.element.classList.add('mine');
        alert('Game Over!');
        return;
    }

    const adjacentMines = countAdjacentMines(row, col);
    if (adjacentMines > 0) {
        cell.element.textContent = adjacentMines;
    } else {
        // Reveal adjacent cells
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                if (isValidCell(newRow, newCol)) {
                    revealCell(newRow, newCol);
                }
            }
        }
    }
}

function toggleFlag(row, col) {
    const cell = board[row][col];
    if (cell.revealed) return;

    cell.flagged = !cell.flagged;
    cell.element.classList.toggle('flagged');
}

function countAdjacentMines(row, col) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const newRow = row + i;
            const newCol = col + j;
            if (isValidCell(newRow, newCol) && board[newRow][newCol].mine) {
                count++;
            }
        }
    }
    return count;
}

function isValidCell(row, col) {
    return row >= 0 && row < boardSize && col >= 0 && col < boardSize;
}

// Initialize the game
initGame();