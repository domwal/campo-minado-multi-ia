const BOARD_SIZE = 10;
const NUM_MINES = 10;

let board = [];
let mines = [];
let revealed = [];
let flagged = [];
let gameOver = false;
let timer = 0;
let timerInterval;

function initBoard() {
    board = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));
    revealed = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(false));
    flagged = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(false));
    mines = [];
    gameOver = false;
    timer = 0;
    clearInterval(timerInterval);
    document.getElementById('timer').textContent = 'Tempo: 0';
}

function placeMines(firstClickX, firstClickY) {
    let minesPlaced = 0;
    while (minesPlaced < NUM_MINES) {
        const x = Math.floor(Math.random() * BOARD_SIZE);
        const y = Math.floor(Math.random() * BOARD_SIZE);
        if ((x !== firstClickX || y !== firstClickY) && !mines.some(m => m.x === x && m.y === y)) {
            mines.push({ x, y });
            board[x][y] = 'mine';
            minesPlaced++;
        }
    }
    // Calculate numbers
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] !== 'mine') {
                board[i][j] = countAdjacentMines(i, j);
            }
        }
    }
}

function countAdjacentMines(x, y) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const nx = x + i;
            const ny = y + j;
            if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === 'mine') {
                count++;
            }
        }
    }
    return count;
}

function revealCell(x, y) {
    if (revealed[x][y] || flagged[x][y] || gameOver) return;

    revealed[x][y] = true;

    if (board[x][y] === 'mine') {
        gameOver = true;
        revealAllMines();
        alert('Você perdeu!');
        return;
    }

    if (board[x][y] === 0) {
        // Reveal adjacent cells
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const nx = x + i;
                const ny = y + j;
                if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                    revealCell(nx, ny);
                }
            }
        }
    }
}

function revealAllMines() {
    mines.forEach(mine => {
        revealed[mine.x][mine.y] = true;
    });
}

function flagCell(x, y) {
    if (revealed[x][y] || gameOver) return;
    flagged[x][y] = !flagged[x][y];
}

function checkWin() {
    let revealedCount = 0;
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (revealed[i][j]) revealedCount++;
        }
    }
    return revealedCount === BOARD_SIZE * BOARD_SIZE - NUM_MINES;
}

function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        document.getElementById('timer').textContent = `Tempo: ${timer}`;
    }, 1000);
}

function updateDisplay() {
    let flagCount = 0;
    flagged.forEach(row => row.forEach(cell => { if (cell) flagCount++; }));
    document.getElementById('mineCount').textContent = `Minas: ${NUM_MINES - flagCount}`;
}

function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.x = i;
            cell.dataset.y = j;
            if (revealed[i][j]) {
                cell.classList.add('revealed');
                if (board[i][j] === 'mine') {
                    cell.textContent = '💣';
                    cell.classList.add('mine');
                } else if (board[i][j] > 0) {
                    cell.textContent = board[i][j];
                    cell.dataset.number = board[i][j];
                }
            } else if (flagged[i][j]) {
                cell.classList.add('flagged');
                cell.textContent = '🚩';
            } else {
                cell.classList.add('hidden');
            }
            boardEl.appendChild(cell);
        }
    }
    updateDisplay();
}

function newGame() {
    initBoard();
    renderBoard();
}

document.getElementById('newGame').addEventListener('click', newGame);

document.getElementById('board').addEventListener('click', function(e) {
    if (gameOver) return;
    const cell = e.target;
    if (!cell.classList.contains('cell')) return;
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);
    if (mines.length === 0) {
        placeMines(x, y);
        startTimer();
    }
    revealCell(x, y);
    renderBoard();
    if (checkWin()) {
        clearInterval(timerInterval);
        alert('Você venceu!');
        gameOver = true;
    }
});

document.getElementById('board').addEventListener('contextmenu', function(e) {
    e.preventDefault();
    if (gameOver) return;
    const cell = e.target;
    if (!cell.classList.contains('cell')) return;
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);
    flagCell(x, y);
    renderBoard();
});

// Initialize
newGame();