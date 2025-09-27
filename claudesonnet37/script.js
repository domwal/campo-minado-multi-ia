// Configurações do jogo
const DIFFICULTY = {
    beginner: { rows: 9, cols: 9, mines: 10 },
    intermediate: { rows: 16, cols: 16, mines: 40 },
    expert: { rows: 16, cols: 30, mines: 99 }
};

// Classe principal do Campo Minado
class Minesweeper {
    constructor(difficulty = 'beginner') {
        this.difficulty = difficulty;
        this.rows = DIFFICULTY[difficulty].rows;
        this.cols = DIFFICULTY[difficulty].cols;
        this.totalMines = DIFFICULTY[difficulty].mines;
        this.minesLeft = this.totalMines;
        this.gameBoard = [];
        this.gameStarted = false;
        this.gameOver = false;
        this.revealedCells = 0;
        this.timer = null;
        this.seconds = 0;
        
        this.initializeGame();
        this.setupEventListeners();
    }

    // Inicializa o jogo
    initializeGame() {
        // Reseta variáveis
        clearInterval(this.timer);
        this.gameBoard = [];
        this.gameStarted = false;
        this.gameOver = false;
        this.revealedCells = 0;
        this.minesLeft = this.totalMines;
        this.seconds = 0;
        
        // Atualiza contadores
        document.getElementById('mines-count').textContent = this.minesLeft;
        document.getElementById('timer').textContent = '0';
        
        // Limpa mensagens
        const messageEl = document.getElementById('game-message');
        messageEl.className = 'hidden';
        messageEl.textContent = '';
        
        // Configura o tabuleiro com base na dificuldade
        const boardEl = document.getElementById('game-board');
        boardEl.style.gridTemplateColumns = `repeat(${this.cols}, 30px)`;
        boardEl.style.gridTemplateRows = `repeat(${this.rows}, 30px)`;
        boardEl.innerHTML = '';

        // Cria o tabuleiro vazio
        for (let i = 0; i < this.rows; i++) {
            this.gameBoard[i] = [];
            for (let j = 0; j < this.cols; j++) {
                this.gameBoard[i][j] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
                
                // Cria elemento da célula
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                boardEl.appendChild(cell);
            }
        }
        
        // Destaca botão de dificuldade ativo
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.difficulty === this.difficulty) {
                btn.classList.add('active');
            }
        });
    }
    
    // Adiciona bombas ao tabuleiro após o primeiro clique
    placeMines(firstClickRow, firstClickCol) {
        let minesPlaced = 0;
        
        while (minesPlaced < this.totalMines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            // Não coloca mina no primeiro clique ou onde já existe mina
            if ((row === firstClickRow && col === firstClickCol) || this.gameBoard[row][col].isMine) {
                continue;
            }
            
            this.gameBoard[row][col].isMine = true;
            minesPlaced++;
        }
        
        // Calcula número de minas vizinhas para cada célula
        this.calculateNeighborMines();
    }
    
    // Calcula o número de minas vizinhas para cada célula
    calculateNeighborMines() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.gameBoard[row][col].isMine) continue;
                
                let count = 0;
                
                // Verifica as 8 células vizinhas
                for (let r = Math.max(0, row - 1); r <= Math.min(this.rows - 1, row + 1); r++) {
                    for (let c = Math.max(0, col - 1); c <= Math.min(this.cols - 1, col + 1); c++) {
                        if (r === row && c === col) continue;
                        if (this.gameBoard[r][c].isMine) count++;
                    }
                }
                
                this.gameBoard[row][col].neighborMines = count;
            }
        }
    }
    
    // Inicia o timer do jogo
    startTimer() {
        this.timer = setInterval(() => {
            this.seconds++;
            document.getElementById('timer').textContent = this.seconds;
        }, 1000);
    }
    
    // Revela uma célula
    revealCell(row, col) {
        // Ignora se o jogo acabou ou se a célula já foi revelada/marcada
        if (this.gameOver || this.gameBoard[row][col].isRevealed || this.gameBoard[row][col].isFlagged) {
            return;
        }
        
        // Primeiro clique - inicia o jogo
        if (!this.gameStarted) {
            this.gameStarted = true;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        const cell = this.gameBoard[row][col];
        cell.isRevealed = true;
        this.revealedCells++;
        
        // Atualiza a aparência da célula
        const cellEl = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        cellEl.classList.add('revealed');
        
        // Se for uma mina, fim de jogo
        if (cell.isMine) {
            this.endGame(false);
            cellEl.classList.add('mine');
            return;
        }
        
        // Se tiver minas vizinhas, mostra o número
        if (cell.neighborMines > 0) {
            cellEl.classList.add(`number-${cell.neighborMines}`);
            cellEl.textContent = cell.neighborMines;
        } else {
            // Se não tiver minas vizinhas, revela células adjacentes (recurvidade)
            for (let r = Math.max(0, row - 1); r <= Math.min(this.rows - 1, row + 1); r++) {
                for (let c = Math.max(0, col - 1); c <= Math.min(this.cols - 1, col + 1); c++) {
                    if (r === row && c === col) continue;
                    if (!this.gameBoard[r][c].isRevealed) {
                        this.revealCell(r, c);
                    }
                }
            }
        }
        
        // Verifica se ganhou
        this.checkWin();
    }
    
    // Marca/desmarca uma célula com bandeira
    toggleFlag(row, col) {
        // Ignora se o jogo acabou ou se a célula já foi revelada
        if (this.gameOver || this.gameBoard[row][col].isRevealed) {
            return;
        }
        
        const cell = this.gameBoard[row][col];
        const cellEl = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        
        if (cell.isFlagged) {
            // Remove a bandeira
            cell.isFlagged = false;
            cellEl.classList.remove('flagged');
            this.minesLeft++;
        } else {
            // Adiciona a bandeira
            cell.isFlagged = true;
            cellEl.classList.add('flagged');
            this.minesLeft--;
        }
        
        // Atualiza o contador de minas
        document.getElementById('mines-count').textContent = this.minesLeft;
    }
    
    // Verifica se o jogador ganhou
    checkWin() {
        const totalCells = this.rows * this.cols;
        const cellsToReveal = totalCells - this.totalMines;
        
        if (this.revealedCells === cellsToReveal) {
            this.endGame(true);
        }
    }
    
    // Finaliza o jogo
    endGame(isWin) {
        this.gameOver = true;
        clearInterval(this.timer);
        
        // Revela todas as minas
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.gameBoard[row][col];
                if (cell.isMine && !cell.isFlagged) {
                    const cellEl = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                    if (!isWin) {
                        cellEl.classList.add('mine');
                    }
                }
                
                // Marca bandeiras erradas
                if (!cell.isMine && cell.isFlagged) {
                    const cellEl = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                    cellEl.classList.add('revealed');
                    cellEl.classList.remove('flagged');
                    cellEl.textContent = '❌';
                }
            }
        }
        
        // Exibe mensagem
        const messageEl = document.getElementById('game-message');
        if (isWin) {
            messageEl.textContent = 'Parabéns! Você venceu!';
            messageEl.className = 'win';
        } else {
            messageEl.textContent = 'Que pena! Você perdeu!';
            messageEl.className = 'lose';
        }
    }
    
    // Configura os eventos de clique e outros interações
    setupEventListeners() {
        const boardEl = document.getElementById('game-board');
        
        // Evento para revelar ou marcar células
        boardEl.addEventListener('click', (e) => {
            if (!e.target.classList.contains('cell')) return;
            const row = parseInt(e.target.dataset.row);
            const col = parseInt(e.target.dataset.col);
            this.revealCell(row, col);
        });
        
        // Evento para marcar bandeira (clique direito)
        boardEl.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (!e.target.classList.contains('cell')) return;
            const row = parseInt(e.target.dataset.row);
            const col = parseInt(e.target.dataset.col);
            this.toggleFlag(row, col);
        });
        
        // Botão de novo jogo
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.initializeGame();
        });
        
        // Botões de dificuldade
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.difficulty = btn.dataset.difficulty;
                this.rows = DIFFICULTY[this.difficulty].rows;
                this.cols = DIFFICULTY[this.difficulty].cols;
                this.totalMines = DIFFICULTY[this.difficulty].mines;
                this.initializeGame();
            });
        });
    }
}

// Inicia o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const game = new Minesweeper('beginner');
});