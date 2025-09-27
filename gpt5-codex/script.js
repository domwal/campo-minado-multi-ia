const difficulties = {
  facil: { rows: 9, cols: 9, mines: 10 },
  medio: { rows: 16, cols: 16, mines: 40 },
  dificil: { rows: 24, cols: 24, mines: 99 },
};

const boardElement = document.querySelector("#board");
const difficultySelect = document.querySelector("#difficulty");
const newGameButton = document.querySelector("#new-game");
const mineCountElement = document.querySelector("#mine-count");
const timerElement = document.querySelector("#timer");
const messageElement = document.querySelector("#message");
const cellTemplate = document.querySelector("#cell-template");

let board = [];
let rows = 0;
let cols = 0;
let mineTotal = 0;
let flagsUsed = 0;
let cellsRevealed = 0;
let firstMove = true;
let gameOver = false;
let timerInterval = null;
let startTime = null;

function init() {
  newGameButton.addEventListener("click", () => setupGame());
  difficultySelect.addEventListener("change", () => setupGame());
  setupGame();
}

function setupGame() {
  const { rows: r, cols: c, mines } = difficulties[difficultySelect.value];
  rows = r;
  cols = c;
  mineTotal = mines;
  flagsUsed = 0;
  cellsRevealed = 0;
  firstMove = true;
  gameOver = false;
  board = [];
  boardElement.innerHTML = "";
  boardElement.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  updateMineCounter();
  resetTimer();
  showMessage("Boa sorte!", "info");

  for (let row = 0; row < rows; row += 1) {
    const currentRow = [];
    for (let col = 0; col < cols; col += 1) {
      const cell = createCell(row, col);
      currentRow.push(cell);
      boardElement.appendChild(cell.element);
    }
    board.push(currentRow);
  }
}

function createCell(row, col) {
  const cellData = {
    row,
    col,
    isMine: false,
    adjacentMines: 0,
    isRevealed: false,
    isFlagged: false,
    element: cellTemplate.content.firstElementChild.cloneNode(true),
  };

  cellData.element.dataset.row = row;
  cellData.element.dataset.col = col;
  cellData.element.addEventListener("click", () => onCellClick(cellData));
  cellData.element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    onCellRightClick(cellData);
  });

  let touchTimeoutId = null;
  let touchHandled = false;

  cellData.element.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) {
        return;
      }
      event.preventDefault();
      touchHandled = false;
      touchTimeoutId = window.setTimeout(() => {
        onCellRightClick(cellData);
        touchHandled = true;
        touchTimeoutId = null;
      }, 450);
    },
    { passive: false }
  );

  cellData.element.addEventListener(
    "touchend",
    (event) => {
      event.preventDefault();
      if (touchTimeoutId !== null) {
        window.clearTimeout(touchTimeoutId);
        touchTimeoutId = null;
      }

      if (!touchHandled) {
        onCellClick(cellData);
      }
    },
    { passive: false }
  );

  cellData.element.addEventListener(
    "touchmove",
    (event) => {
      if (touchTimeoutId === null) {
        return;
      }
      const touch = event.touches[0];
      const target = document.elementFromPoint(touch.clientX, touch.clientY);
      if (target !== cellData.element) {
        window.clearTimeout(touchTimeoutId);
        touchTimeoutId = null;
      }
    },
    { passive: false }
  );

  updateCellAria(cellData);

  return cellData;
}

function onCellClick(cell) {
  if (gameOver || cell.isFlagged || cell.isRevealed) {
    return;
  }

  if (firstMove) {
    placeMines(cell);
    calculateAdjacentCounts();
    firstMove = false;
    startTimer();
  }

  revealCell(cell);
}

function onCellRightClick(cell) {
  if (gameOver || cell.isRevealed) {
    return;
  }

  cell.isFlagged = !cell.isFlagged;
  cell.element.dataset.state = cell.isFlagged ? "flagged" : "hidden";
  cell.element.textContent = cell.isFlagged ? "🚩" : "";
  flagsUsed += cell.isFlagged ? 1 : -1;
  updateMineCounter();
  updateCellAria(cell);
}

function placeMines(firstCell) {
  const availablePositions = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const isFirstCell = row === firstCell.row && col === firstCell.col;
      if (!isFirstCell) {
        availablePositions.push({ row, col });
      }
    }
  }

  shuffle(availablePositions);

  const minesToPlace = Math.min(mineTotal, availablePositions.length);

  for (let i = 0; i < minesToPlace; i += 1) {
    const position = availablePositions[i];
    board[position.row][position.col].isMine = true;
  }
}

function calculateAdjacentCounts() {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const cell = board[row][col];
      if (cell.isMine) {
        continue;
      }
      const neighbors = getNeighbors(cell);
      cell.adjacentMines = neighbors.filter((neighbor) => neighbor.isMine).length;
    }
  }
}

function revealCell(cell) {
  if (cell.isRevealed || cell.isFlagged) {
    return;
  }

  cell.isRevealed = true;
  cell.element.dataset.state = "revealed";
  cell.element.textContent = "";

  if (cell.isMine) {
    handleMineExplosion(cell);
    return;
  }

  cellsRevealed += 1;

  if (cell.adjacentMines > 0) {
    cell.element.textContent = cell.adjacentMines;
    cell.element.dataset.adjacent = String(cell.adjacentMines);
  } else {
    cell.element.dataset.state = "revealed-zero";
    floodReveal(cell);
  }

  updateCellAria(cell);
  checkWinCondition();
}

function floodReveal(cell) {
  const queue = [cell];

  while (queue.length > 0) {
    const current = queue.shift();

    getNeighbors(current).forEach((neighbor) => {
      if (neighbor.isRevealed || neighbor.isFlagged || neighbor.isMine) {
        return;
      }

      neighbor.isRevealed = true;
      neighbor.element.dataset.state = neighbor.adjacentMines === 0 ? "revealed-zero" : "revealed";
      cellsRevealed += 1;

      if (neighbor.adjacentMines > 0) {
        neighbor.element.textContent = neighbor.adjacentMines;
        neighbor.element.dataset.adjacent = String(neighbor.adjacentMines);
      } else {
        neighbor.element.textContent = "";
        queue.push(neighbor);
      }
      updateCellAria(neighbor);
    });
  }
}

function handleMineExplosion(cell) {
  gameOver = true;
  stopTimer();
  cell.element.dataset.state = "exploded";
  cell.element.textContent = "💥";
  showMessage("Kaboom! Você encontrou uma mina.", "error");
  revealAllMines();
  updateCellAria(cell);
}

function revealAllMines() {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const cell = board[row][col];
      if (!cell.isMine) {
        continue;
      }
      cell.element.dataset.state = cell.element.dataset.state === "exploded" ? "exploded" : "mine";
      if (cell.element.dataset.state !== "exploded") {
        cell.element.textContent = "💣";
      }
      updateCellAria(cell);
    }
  }
}

function checkWinCondition() {
  const totalCells = rows * cols;
  const safeCells = totalCells - mineTotal;

  if (cellsRevealed >= safeCells && !gameOver) {
    gameOver = true;
    stopTimer();
    showMessage("Parabéns! Você venceu!", "success");
    revealRemainingFlags();
  }
}

function revealRemainingFlags() {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const cell = board[row][col];
      if (cell.isMine) {
        cell.element.textContent = "🚩";
        cell.element.dataset.state = "flagged";
        updateCellAria(cell);
      }
    }
  }
  flagsUsed = mineTotal;
  updateMineCounter();
}

function getNeighbors(cell) {
  const neighbors = [];

  for (let deltaRow = -1; deltaRow <= 1; deltaRow += 1) {
    for (let deltaCol = -1; deltaCol <= 1; deltaCol += 1) {
      if (deltaRow === 0 && deltaCol === 0) {
        continue;
      }
      const newRow = cell.row + deltaRow;
      const newCol = cell.col + deltaCol;
      if (isInsideBoard(newRow, newCol)) {
        neighbors.push(board[newRow][newCol]);
      }
    }
  }

  return neighbors;
}

function isInsideBoard(row, col) {
  return row >= 0 && row < rows && col >= 0 && col < cols;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function updateMineCounter() {
  const remaining = mineTotal - flagsUsed;
  mineCountElement.textContent = `💣 ${formatCounter(remaining)}`;
}

function padNumber(number) {
  return number.toString().padStart(3, "0");
}

function formatCounter(value) {
  const limited = Math.min(Math.abs(value), 999);
  const digits = limited.toString().padStart(3, "0");
  return value < 0 ? `-${digits}` : digits;
}

function startTimer() {
  resetTimer();
  startTime = Date.now();
  timerInterval = window.setInterval(() => {
    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    timerElement.textContent = `⏱️ ${padNumber(Math.min(elapsedSeconds, 999))}`;
  }, 1000);
}

function stopTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  stopTimer();
  timerElement.textContent = "⏱️ 000";
}

function showMessage(message, type = "info") {
  if (!messageElement) {
    return;
  }

  messageElement.textContent = message;
  messageElement.dataset.type = type;
}

function updateCellAria(cell) {
  const position = `linha ${cell.row + 1}, coluna ${cell.col + 1}.`;
  let description = "Não revelada.";

  if (cell.isFlagged) {
    description = "Marcada com bandeira.";
  }

  if (cell.isRevealed) {
    if (cell.isMine) {
      description = "Continha uma mina.";
    } else if (cell.adjacentMines > 0) {
      description = `Revelada com ${cell.adjacentMines} minas adjacentes.`;
    } else {
      description = "Revelada e vazia.";
    }
  }

  cell.element.setAttribute("aria-label", `Célula ${position} ${description}`);
}

document.addEventListener("DOMContentLoaded", init);
