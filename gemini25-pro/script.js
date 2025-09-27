document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.querySelector('.game-board');
    const mineCountSpan = document.querySelector('.mine-count');
    const resetButton = document.querySelector('.reset-button');

    const BOARD_SIZE = 10;
    const MINE_COUNT = 10;

    let board = [];
    let gameOver = false;
    let flagsPlaced = 0;

    function initGame() {
        gameOver = false;
        flagsPlaced = 0;
        board = createBoard();
        placeMines();
        calculateNeighborMines();
        renderBoard();
        updateMineCount();
    }

    function createBoard() {
        const newBoard = [];
        for (let row = 0; row < BOARD_SIZE; row++) {
            newBoard.push([]);
            for (let col = 0; col < BOARD_SIZE; col++) {
                newBoard[row].push({
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0,
                    element: null
                });
            }
        }
        return newBoard;
    }

    function placeMines() {
        let minesToPlace = MINE_COUNT;
        while (minesToPlace > 0) {
            const row = Math.floor(Math.random() * BOARD_SIZE);
            const col = Math.floor(Math.random() * BOARD_SIZE);

            if (!board[row][col].isMine) {
                board[row][col].isMine = true;
                minesToPlace--;
            }
        }
    }

    function calculateNeighborMines() {
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (board[row][col].isMine) continue;

                let count = 0;
                for (let r = -1; r <= 1; r++) {
                    for (let c = -1; c <= 1; c++) {
                        if (r === 0 && c === 0) continue;
                        const newRow = row + r;
                        const newCol = col + c;

                        if (newRow >= 0 && newRow < BOARD_SIZE && newCol >= 0 && newCol < BOARD_SIZE && board[newRow][newCol].isMine) {
                            count++;
                        }
                    }
                }
                board[row][col].neighborMines = count;
            }
        }
    }

    function renderBoard() {
        gameBoard.innerHTML = '';
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                const cellElement = document.createElement('div');
                cellElement.classList.add('cell');
                cellElement.dataset.row = row;
                cellElement.dataset.col = col;

                cellElement.addEventListener('click', handleCellClick);
                cellElement.addEventListener('contextmenu', handleContextMenu);

                board[row][col].element = cellElement;
                gameBoard.appendChild(cellElement);
            }
        }
    }

    function handleCellClick(event) {
        if (gameOver) return;

        const cellElement = event.target;
        const row = parseInt(cellElement.dataset.row);
        const col = parseInt(cellElement.dataset.col);
        const cell = board[row][col];

        if (cell.isFlagged || cell.isRevealed) return;

        if (cell.isMine) {
            endGame(false);
            return;
        }

        revealCell(row, col);
        checkWinCondition();
    }

    function handleContextMenu(event) {
        event.preventDefault();
        if (gameOver) return;

        const cellElement = event.target;
        const row = parseInt(cellElement.dataset.row);
        const col = parseInt(cellElement.dataset.col);
        const cell = board[row][col];

        if (cell.isRevealed) return;

        cell.isFlagged = !cell.isFlagged;
        if (cell.isFlagged) {
            flagsPlaced++;
            cell.element.classList.add('flagged');
        } else {
            flagsPlaced--;
            cell.element.classList.remove('flagged');
        }
        updateMineCount();
    }

    function revealCell(row, col) {
        if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;

        const cell = board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;

        cell.isRevealed = true;
        cell.element.classList.add('revealed');

        if (cell.neighborMines > 0) {
            cell.element.textContent = cell.neighborMines;
            cell.element.classList.add(`c${cell.neighborMines}`);
        } else {
            for (let r = -1; r <= 1; r++) {
                for (let c = -1; c <= 1; c++) {
                    if (r === 0 && c === 0) continue;
                    revealCell(row + r, col + c);
                }
            }
        }
    }

    function endGame(isWin) {
        gameOver = true;
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (board[row][col].isMine) {
                    board[row][col].element.classList.add('mine');
                }
            }
        }

        setTimeout(() => {
            if (isWin) {
                alert('Você venceu!');
            } else {
                alert('Você perdeu!');
            }
        }, 100);
    }

    function checkWinCondition() {
        let revealedCount = 0;
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (board[row][col].isRevealed) {
                    revealedCount++;
                }
            }
        }

        if (revealedCount === BOARD_SIZE * BOARD_SIZE - MINE_COUNT) {
            endGame(true);
        }
    }

    function updateMineCount() {
        mineCountSpan.textContent = `Minas: ${MINE_COUNT - flagsPlaced}`;
    }

    resetButton.addEventListener('click', initGame);

    initGame();
});
