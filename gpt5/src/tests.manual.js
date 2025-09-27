// Testes simples manuais (abra no console do browser)
import { MinesweeperGame } from './game.js';

function assert(name, cond){ if(!cond) console.error('FAIL', name); else console.log('OK', name); }

(function testGeneration(){
  const g=new MinesweeperGame({ width:9, height:9, mines:10 });
  g.reveal(0,0); // força geração
  let mineCount=0; for(let y=0;y<g.height;y++) for(let x=0;x<g.width;x++) if(g.board[y][x].mine) mineCount++;
  assert('Número de minas', mineCount===10);
})();

(function testFlood(){
  const g=new MinesweeperGame({ width:5, height:5, mines:1 });
  // colocar mina manualmente depois do primeiro reveal para controle
  g.placeMines = ()=>{}; // no-op
  g.firstMoveDone=true;
  g.board[2][2].mine=true;
  // recalcular numeros
  for(let y=0;y<g.height;y++) for(let x=0;x<g.width;x++) if(!g.board[y][x].mine){
    let c=0; [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dx,dy])=>{ const nx=x+dx, ny=y+dy; if(nx>=0&&nx<5&&ny>=0&&ny<5 && g.board[ny][nx].mine) c++; });
    g.board[y][x].n=c;
  }
  g.reveal(0,0);
  assert('Flood revela diversas células', g.revealedCount>5);
})();
