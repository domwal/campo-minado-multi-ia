import { createMatrix, shuffleInPlace, neighbors } from './utils.js';

export class MinesweeperGame {
  constructor({ width, height, mines }) {
    this.width = width; this.height = height; this.totalMines = mines;
    this.firstMoveDone = false;
    this.board = createMatrix(width, height, () => ({ mine:false, r:false, f:false, n:0 }));
    this.revealedCount = 0;
    this.flags = 0;
    this.alive = true;
    this.win = false;
  }

  placeMines(excludeX, excludeY) {
    const cells = [];
    for (let y=0;y<this.height;y++) for (let x=0;x<this.width;x++) {
      // evitar área segura de 3x3 ao redor do primeiro clique
      if (Math.abs(x-excludeX)<=1 && Math.abs(y-excludeY)<=1) continue;
      cells.push([x,y]);
    }
    shuffleInPlace(cells);
    for (let i=0;i<this.totalMines && i<cells.length;i++) {
      const [mx,my]=cells[i];
      this.board[my][mx].mine = true;
    }
    // calcular adjacencias
    for (let y=0;y<this.height;y++) for (let x=0;x<this.width;x++) {
      const cell = this.board[y][x];
      if (cell.mine) { cell.n = -1; continue; }
      let count = 0;
      for (const [nx,ny] of neighbors(x,y,this.width,this.height)) {
        if (this.board[ny][nx].mine) count++;
      }
      cell.n = count;
    }
  }

  inBounds(x,y){ return x>=0 && x<this.width && y>=0 && y<this.height; }

  reveal(x,y) {
    if (!this.alive) return;
    const cell = this.board[y][x];
    if (!this.firstMoveDone) {
      this.placeMines(x,y);
      this.firstMoveDone = true;
    }
    if (cell.r || cell.f) return;
    cell.r = true;
    this.revealedCount++;
    if (cell.mine) {
      this.alive = false; this.win = false;
      this.revealAllMines();
      return { mine:true };
    }
    if (cell.n === 0) this.flood(x,y);
    this.checkWin();
    return { mine:false };
  }

  toggleFlag(x,y){
    if (!this.alive) return;
    const cell = this.board[y][x];
    if (cell.r) return;
    cell.f = !cell.f;
    this.flags += cell.f ? 1 : -1;
  }

  flood(x,y){
    const stack=[[x,y]];
    const visited=new Set();
    while(stack.length){
      const [cx,cy]=stack.pop();
      const key=cx+','+cy; if (visited.has(key)) continue; visited.add(key);
      for (const [nx,ny] of neighbors(cx,cy,this.width,this.height)){
        const c=this.board[ny][nx];
        if (!c.r && !c.f){
          c.r=true; this.revealedCount++; if (c.n===0) stack.push([nx,ny]);
        }
      }
    }
  }

  chord(x,y){
    const cell=this.board[y][x];
    if(!cell.r || cell.n<=0) return;
    let surroundingFlags=0;
    for(const [nx,ny] of neighbors(x,y,this.width,this.height)) if(this.board[ny][nx].f) surroundingFlags++;
    if(surroundingFlags===cell.n){
      for(const [nx,ny] of neighbors(x,y,this.width,this.height)){
        const c=this.board[ny][nx];
        if(!c.r && !c.f) this.reveal(nx,ny);
      }
    }
  }

  revealAllMines(){
    for(let y=0;y<this.height;y++) for(let x=0;x<this.width;x++){
      const c=this.board[y][x];
      if(c.mine) c.r=true;
    }
  }

  checkWin(){
    const safeCells = this.width*this.height - this.totalMines;
    if(this.revealedCount>=safeCells){ this.alive=false; this.win=true; }
  }
}
