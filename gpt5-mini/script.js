// Campo Minado - JavaScript
'use strict';

const boardEl = document.getElementById('board');
const rowsInput = document.getElementById('rows');
const colsInput = document.getElementById('cols');
const minesInput = document.getElementById('mines');
const resetBtn = document.getElementById('reset');
const mineCountEl = document.getElementById('mineCount');
const timerEl = document.getElementById('timer');

let rows = parseInt(rowsInput.value, 10);
let cols = parseInt(colsInput.value, 10);
let mines = parseInt(minesInput.value, 10);

let board = [];
let revealedCount = 0;
let flagsLeft = 0;
let started = false;
let timer = null;
let timeElapsed = 0;

function createEmptyBoard(r, c) {
  const b = new Array(r).fill(null).map(() => new Array(c).fill(0));
  return b;
}

function placeMines(r, c, m, safeRow, safeCol) {
  const coords = [];
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      // skip safe cell and its neighbors
      if (Math.abs(i - safeRow) <= 1 && Math.abs(j - safeCol) <= 1) continue;
      coords.push([i, j]);
    }
  }
  shuffle(coords);
  const minesPlaced = coords.slice(0, m);
  for (const [x, y] of minesPlaced) {
    board[x][y] = 'M';
  }
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function computeHints(r, c) {
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      if (board[i][j] === 'M') continue;
      let count = 0;
      for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          if (di === 0 && dj === 0) continue;
          const ni = i + di, nj = j + dj;
          if (ni >= 0 && ni < r && nj >= 0 && nj < c && board[ni][nj] === 'M') count++;
        }
      }
      board[i][j] = count;
    }
  }
}

function renderBoard(r, c) {
  boardEl.innerHTML = '';
  boardEl.style.gridTemplateColumns = `repeat(${c}, auto)`;
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = i;
      cell.dataset.col = j;
      cell.tabIndex = 0;
      cell.addEventListener('click', onCellClick);
      cell.addEventListener('contextmenu', onCellRightClick);
      cell.addEventListener('keydown', onCellKeyDown);
      boardEl.appendChild(cell);
    }
  }
}

function startTimer() {
  timeElapsed = 0;
  timerEl.textContent = `Tempo: 0`;
  timer = setInterval(() => {
    timeElapsed++;
    timerEl.textContent = `Tempo: ${timeElapsed}`;
  }, 1000);
}

function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
}

function updateMineCount() {
  mineCountEl.textContent = `Minas: ${flagsLeft}`;
}

function newGame() {
  rows = clamp(parseInt(rowsInput.value, 10), 5, 30);
  cols = clamp(parseInt(colsInput.value, 10), 5, 30);
  mines = clamp(parseInt(minesInput.value, 10), 1, rows * cols - 1);

  board = createEmptyBoard(rows, cols);
  revealedCount = 0;
  flagsLeft = mines;
  started = false;
  stopTimer();
  updateMineCount();
  renderBoard(rows, cols);
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function onCellClick(e) {
  const el = e.currentTarget;
  const r = parseInt(el.dataset.row, 10);
  const c = parseInt(el.dataset.col, 10);

  if (!started) {
    // first click: place mines avoiding this cell and neighbors
    placeMines(rows, cols, mines, r, c);
    computeHints(rows, cols);
    started = true;
    startTimer();
  }

  revealCell(r, c);
}

function revealCell(r, c) {
  const el = findCellEl(r, c);
  if (!el || el.classList.contains('revealed') || el.classList.contains('flag')) return;

  const val = board[r][c];
  if (val === 'M') {
    // hit mine
    el.classList.add('revealed', 'mine');
    el.textContent = '💣';
    gameOver(false);
    return;
  }

  el.classList.add('revealed');
  revealedCount++;
  if (val > 0) {
    el.textContent = val;
    el.classList.add(`hint-${val}`);
  } else {
    // empty -> flood fill
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        if (di === 0 && dj === 0) continue;
        const ni = r + di, nj = c + dj;
        if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) {
          revealCell(ni, nj);
        }
      }
    }
  }

  checkWin();
}

function findCellEl(r, c) {
  return boardEl.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
}

function onCellRightClick(e) {
  e.preventDefault();
  const el = e.currentTarget;
  const r = parseInt(el.dataset.row, 10);
  const c = parseInt(el.dataset.col, 10);
  toggleFlag(el, r, c);
}

function onCellKeyDown(e) {
  const el = e.currentTarget;
  if (e.key === 'Enter') onCellClick({ currentTarget: el });
  if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggleFlag(el, parseInt(el.dataset.row, 10), parseInt(el.dataset.col, 10)); }
}

function toggleFlag(el, r, c) {
  if (el.classList.contains('revealed')) return;
  if (el.classList.contains('flag')) {
    el.classList.remove('flag');
    el.textContent = '';
    flagsLeft++;
  } else {
    if (flagsLeft <= 0) return;
    el.classList.add('flag');
    el.textContent = '🚩';
    flagsLeft--;
  }
  updateMineCount();
}

function gameOver(won) {
  // reveal all mines
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (board[i][j] === 'M') {
        const el = findCellEl(i, j);
        if (el && !el.classList.contains('revealed')) {
          el.classList.add('revealed', 'mine');
          el.textContent = '💣';
        }
      }
    }
  }

  stopTimer();
  started = false;
  setTimeout(() => {
    alert(won ? `Você venceu em ${timeElapsed} segundos!` : 'Boom! Você perdeu.');
  }, 50);
}

function checkWin() {
  const totalCells = rows * cols;
  if (revealedCount === totalCells - mines) {
    gameOver(true);
  }
}

resetBtn.addEventListener('click', newGame);
rowsInput.addEventListener('change', () => { minesInput.max = rowsInput.value * colsInput.value - 1; });
colsInput.addEventListener('change', () => { minesInput.max = rowsInput.value * colsInput.value - 1; });

// init
newGame();
