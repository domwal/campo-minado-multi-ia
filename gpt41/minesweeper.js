const ROWS = 9;
const COLS = 9;
const MINES = 10;

let board = [];
let revealed = [];
let flagged = [];
let gameOver = false;

function initBoard() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    revealed = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    flagged = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    gameOver = false;
    placeMines();
    calculateNumbers();
    renderBoard();
}

function placeMines() {
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        let r = Math.floor(Math.random() * ROWS);
        let c = Math.floor(Math.random() * COLS);
        if (board[r][c] !== 'M') {
            board[r][c] = 'M';
            minesPlaced++;
        }
    }
}

function calculateNumbers() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === 'M') continue;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    let nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === 'M') {
                        count++;
                    }
                }
            }
            board[r][c] = count;
        }
    }
}

function renderBoard() {
    const gameDiv = document.getElementById('game');
    gameDiv.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (revealed[r][c]) {
                cell.classList.add('open');
                if (board[r][c] === 'M') {
                    cell.classList.add('mine');
                    cell.textContent = '💣';
                } else if (board[r][c] > 0) {
                    cell.textContent = board[r][c];
                }
            } else if (flagged[r][c]) {
                cell.classList.add('flag');
                cell.textContent = '🚩';
            }
            cell.onclick = () => handleCellClick(r, c);
            cell.oncontextmenu = (e) => {
                e.preventDefault();
                handleCellRightClick(r, c);
            };
            gameDiv.appendChild(cell);
        }
        const br = document.createElement('br');
        gameDiv.appendChild(br);
    }
}

function handleCellClick(r, c) {
    if (gameOver || revealed[r][c] || flagged[r][c]) return;
    if (board[r][c] === 'M') {
        revealed[r][c] = true;
        gameOver = true;
        revealAllMines();
        alert('Game Over!');
    } else {
        revealCell(r, c);
        if (checkWin()) {
            gameOver = true;
            alert('Você venceu!');
        }
    }
    renderBoard();
}

function handleCellRightClick(r, c) {
    if (gameOver || revealed[r][c]) return;
    flagged[r][c] = !flagged[r][c];
    renderBoard();
}

function revealCell(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS || revealed[r][c] || flagged[r][c]) return;
    revealed[r][c] = true;
    if (board[r][c] === 0) {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr !== 0 || dc !== 0) {
                    revealCell(r + dr, c + dc);
                }
            }
        }
    }
}

function revealAllMines() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === 'M') {
                revealed[r][c] = true;
            }
        }
    }
}

function checkWin() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] !== 'M' && !revealed[r][c]) {
                return false;
            }
        }
    }
    return true;
}

document.getElementById('restart').onclick = initBoard;
window.onload = initBoard;
