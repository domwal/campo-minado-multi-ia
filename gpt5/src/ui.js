import { MinesweeperGame } from './game.js';
import { getBest, setBest } from './storage.js';

let game=null; let timerInterval=null; let seconds=0; let focusX=0; let focusY=0;

const boardEl = document.getElementById('board');
const difficultyEl = document.getElementById('difficulty');
const minesLeftEl = document.getElementById('mines-left');
const timerEl = document.getElementById('timer');
const messageEl = document.getElementById('message');
const bestTimeEl = document.getElementById('best-time');
const toggleThemeBtn = document.getElementById('toggle-theme');

const customControls = document.getElementById('custom-controls');
const customWidth = document.getElementById('custom-width');
const customHeight = document.getElementById('custom-height');
const customMines = document.getElementById('custom-mines');

function diffParams(){
  switch(difficultyEl.value){
    case 'beginner': return {w:9,h:9,m:10,key:'beginner'};
    case 'intermediate': return {w:16,h:16,m:40,key:'intermediate'};
    case 'expert': return {w:30,h:16,m:99,key:'expert'};
    case 'custom': {
      const w=Math.max(5,Math.min(50, +customWidth.value||10));
      const h=Math.max(5,Math.min(30, +customHeight.value||10));
      const maxM = w*h - 9; // reservar area segura
      const m=Math.max(1,Math.min(maxM, +customMines.value||10));
      customMines.max = String(maxM);
      return {w,h,m,key:`custom-${w}x${h}-${m}`};
    }
  }
}

function buildBoard(){
  boardEl.innerHTML='';
  boardEl.style.gridTemplateColumns=`repeat(${game.width}, var(--cell-size))`;
  for (let y=0;y<game.height;y++){
    for (let x=0;x<game.width;x++){
      const btn=document.createElement('button');
      btn.className='cell';
      btn.setAttribute('data-x',x); btn.setAttribute('data-y',y);
      btn.setAttribute('role','gridcell');
      btn.setAttribute('aria-label','coberta');
      btn.addEventListener('click', onCellClick);
      btn.addEventListener('contextmenu', e=>{ e.preventDefault(); toggleFlag(x,y); });
      btn.addEventListener('mousedown', e=>{ if(e.button===1){ e.preventDefault(); game.chord(x,y); updateAllCells(); postMove(); }});
      boardEl.appendChild(btn);
    }
  }
  focusX=0; focusY=0; focusCell(0,0);
}

function onCellClick(e){
  const x=+e.currentTarget.getAttribute('data-x');
  const y=+e.currentTarget.getAttribute('data-y');
  revealCell(x,y);
}

function revealCell(x,y){
  const res=game.reveal(x,y);
  updateAllCells();
  postMove();
  if(res && res.mine){
    messageEl.textContent='💥 Boom! Você perdeu.';
  } else if (game.win){
    messageEl.textContent='🎉 Vitória!';
    const diffKey=diffParams().key;
    if(game.firstMoveDone){
      setBest(diffKey, seconds);
      renderBest();
    }
  }
}

function toggleFlag(x,y){
  game.toggleFlag(x,y);
  updateAllCells();
  postMove();
}

function updateAllCells(){
  const cells=boardEl.querySelectorAll('.cell');
  cells.forEach(btn=>{
    const x=+btn.getAttribute('data-x');
    const y=+btn.getAttribute('data-y');
    const c=game.board[y][x];
    btn.classList.toggle('revealed', c.r);
    btn.classList.toggle('flag', c.f);
    btn.classList.toggle('mine', c.mine);
    btn.textContent='';
    if(c.r){
      if(c.mine){
        btn.textContent='';
        btn.setAttribute('aria-label','mina');
      } else if (c.n>0){
        btn.textContent=c.n;
        btn.classList.add('number-'+c.n);
        btn.setAttribute('aria-label',`aberta ${c.n}`);
      } else {
        btn.setAttribute('aria-label','vazia');
      }
    } else if (c.f){
      btn.setAttribute('aria-label','bandeira');
    } else {
      btn.setAttribute('aria-label','coberta');
    }
  });
}

function postMove(){
  minesLeftEl.textContent = Math.max(0, game.totalMines - game.flags);
  if(!game.alive){ stopTimer(); disableBoard(); }
}

function disableBoard(){
  boardEl.querySelectorAll('.cell').forEach(c=>c.disabled=true);
}

function enableBoard(){
  boardEl.querySelectorAll('.cell').forEach(c=>c.disabled=false);
}

function startTimer(){
  stopTimer(); seconds=0; timerEl.textContent='0';
  timerInterval=setInterval(()=>{ seconds++; timerEl.textContent=String(seconds); },1000);
}
function stopTimer(){ if(timerInterval){ clearInterval(timerInterval); timerInterval=null; } }

function newGame(){
  const {w,h,m}=diffParams();
  game=new MinesweeperGame({ width:w, height:h, mines:m });
  buildBoard();
  minesLeftEl.textContent=m;
  timerEl.textContent='0';
  messageEl.textContent='';
  startTimer();
  enableBoard();
  renderBest();
}

function renderBest(){
  const diffKey=diffParams().key; const best=getBest(diffKey);
  bestTimeEl.textContent = best != null ? best + 's' : '--';
}

// Dificuldade change
difficultyEl.addEventListener('change', ()=>{
  const isCustom = difficultyEl.value==='custom';
  customControls.hidden = !isCustom;
  newGame();
});
['input','change'].forEach(ev=>{
  customWidth.addEventListener(ev, ()=>difficultyEl.value==='custom' && newGame());
  customHeight.addEventListener(ev, ()=>difficultyEl.value==='custom' && newGame());
  customMines.addEventListener(ev, ()=>difficultyEl.value==='custom' && newGame());
});

document.getElementById('new-game').addEventListener('click', newGame);

// Tema
function toggleTheme(){
  const html=document.documentElement; const dark=html.getAttribute('data-theme')==='dark';
  html.setAttribute('data-theme', dark?'light':'dark');
  toggleThemeBtn.setAttribute('aria-pressed', String(!dark));
  toggleThemeBtn.textContent = dark ? '🌙' : '☀️';
}
 toggleThemeBtn.addEventListener('click', toggleTheme);

// Teclado
boardEl.addEventListener('keydown', e=>{
  if(!game) return;
  let handled=true;
  switch(e.key){
    case 'ArrowUp': focusY = (focusY-1+game.height)%game.height; break;
    case 'ArrowDown': focusY = (focusY+1)%game.height; break;
    case 'ArrowLeft': focusX = (focusX-1+game.width)%game.width; break;
    case 'ArrowRight': focusX = (focusX+1)%game.width; break;
    case 'f': case 'F': toggleFlag(focusX,focusY); break;
    case ' ': case 'Enter': revealCell(focusX,focusY); break;
    default: handled=false;
  }
  if(handled){ e.preventDefault(); focusCell(focusX,focusY); }
});

function focusCell(x,y){
  const btn=boardEl.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`); if(btn) btn.focus();
}

// inicial
newGame();

// acessibilidade: permitir tab para entrar no grid, depois setas
boardEl.setAttribute('tabindex','0');
