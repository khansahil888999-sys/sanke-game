const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let cols = 20, rows = 20;
let snake = [{x: Math.floor(cols/2), y: Math.floor(rows/2)}];
let dir = {x:1, y:0}, nextDir = {...dir};
let food = null, score = 0;
let highScore = Number(localStorage.getItem('snake_highscore') || 0);
let running = false, gameOver = false;
let stepInterval = 120, lastStepTime = 0;

// Elements
const scoreEl = document.getElementById('score');
const highEl = document.getElementById('highscore');
const gridSizeEl = document.getElementById('gridSize');
const gridSizeEl2 = document.getElementById('gridSize2');
const speedValueEl = document.getElementById('speedValue');

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', pauseGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('faster').addEventListener('click', ()=>{ if(stepInterval>40) stepInterval-=10; updateUI();});
document.getElementById('slower').addEventListener('click', ()=>{ stepInterval+=10; updateUI();});

updateUI();
placeFood();

window.addEventListener('keydown', e=>{
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key) || ["w","a","s","d","W","A","S","D"].includes(e.key)) e.preventDefault();
  switch(e.key){
    case 'ArrowUp': case 'w': case 'W': setDir(0,-1); break;
    case 'ArrowDown': case 's': case 'S': setDir(0,1); break;
    case 'ArrowLeft': case 'a': case 'A': setDir(-1,0); break;
    case 'ArrowRight': case 'd': case 'D': setDir(1,0); break;
    case ' ': togglePause(); break;
  }
});

function setDir(x,y){
  if(x === -dir.x && y === -dir.y) return;
  nextDir = {x,y};
  if(!running && !gameOver) startGame();
}

function startGame(){
  if(gameOver) { restartGame(); return; }
  running = true;
  lastStepTime = performance.now();
  requestAnimationFrame(loop);
}
function pauseGame(){ running = false; updateUI(); }
function togglePause(){
  running = !running;
  if(running){ lastStepTime = performance.now(); requestAnimationFrame(loop); }
  updateUI();
}
function restartGame(){
  snake = [{x: Math.floor(cols/2), y: Math.floor(rows/2)}];
  dir = {x:1, y:0}; nextDir = {...dir};
  score = 0; gameOver = false; running = true;
  placeFood(); updateUI(); lastStepTime = performance.now();
  requestAnimationFrame(loop);
}
function placeFood(){
  while(true){
    const fx = Math.floor(Math.random()*cols);
    const fy = Math.floor(Math.random()*rows);
    if(!snake.some(s=>s.x===fx && s.y===fy)){ food = {x:fx,y:fy}; break; }
  }
}
function loop(now){
  if(!running) return;
  if(now - lastStepTime >= stepInterval){ step(); lastStepTime = now; }
  draw(); if(running) requestAnimationFrame(loop);
}
function step(){
  dir = {...nextDir};
  const head = {...snake[0]};
  head.x += dir.x; head.y += dir.y;
  if(head.x<0||head.x>=cols||head.y<0||head.y>=rows){ endGame(); return; }
  if(snake.some(seg=>seg.x===head.x&&seg.y===head.y)){ endGame(); return; }
  snake.unshift(head);
  if(food && head.x===food.x && head.y===food.y){
    score += 10; placeFood();
    if(score % 50 === 0 && stepInterval > 40) stepInterval -= 6;
  } else snake.pop();
  updateUI();
}
function endGame(){
  running = false; gameOver = true;
  if(score > highScore){ highScore = score; localStorage.setItem('snake_highscore', String(highScore)); }
  updateUI(); draw(true);
}
function draw(showGameOver=false){
  const size = Math.min(canvas.width/cols, canvas.height/rows);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#071827'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle='rgba(255,255,255,0.03)'; ctx.lineWidth=1;
  for(let i=0;i<=cols;i++){const x=i*size; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke();}
  for(let j=0;j<=rows;j++){const y=j*size; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke();}
  if(food) drawCell(food.x,food.y,'#ef4444',size,true);
  for(let i=snake.length-1;i>=0;i--){
    const seg=snake[i];
    drawCell(seg.x,seg.y, i===0?'#16a34a':'#22c55e', size, i===0);
  }
  ctx.fillStyle='rgba(255,255,255,0.9)';
  ctx.font='12px Inter, sans-serif'; ctx.textAlign='left';
  ctx.fillText(`Score: ${score}`,8,16);
  if(gameOver||showGameOver){
    ctx.fillStyle='rgba(0,0,0,0.6)';
    ctx.fillRect(0,canvas.height/2-40,canvas.width,90);
    ctx.fillStyle='white'; ctx.font='28px Inter, sans-serif'; ctx.textAlign='center';
    ctx.fillText('Game Over',canvas.width/2,canvas.height/2);
    ctx.font='14px Inter, sans-serif';
    ctx.fillText(`Score: ${score} — High: ${highScore}`,canvas.width/2,canvas.height/2+26);
    ctx.fillText('Press Restart to play again',canvas.width/2,canvas.height/2+48);
  }
}
function drawCell(cx,cy,color,size,rounded){
  const px=cx*size, py=cy*size, pad=Math.max(1,Math.floor(size*0.08));
  const w=size-pad*1.5, h=size-pad*1.5;
  if(rounded){
    const r=Math.max(2,Math.floor(size*0.2));
    roundRect(ctx,px+pad/2,py+pad/2,w,h,r,color);
  } else { ctx.fillStyle=color; ctx.fillRect(px+pad/2,py+pad/2,w,h); }
}
function roundRect(ctx,x,y,width,height,radius,fillStyle){
  ctx.fillStyle=fillStyle; ctx.beginPath();
  ctx.moveTo(x+radius,y);
  ctx.arcTo(x+width,y,x+width,y+height,radius);
  ctx.arcTo(x+width,y+height,x,y+height,radius);
  ctx.arcTo(x,y+height,x,y,radius);
  ctx.arcTo(x,y,x+width,y,radius);
  ctx.closePath(); ctx.fill();
}
function updateUI(){
  scoreEl.textContent=score;
  highEl.textContent=highScore;
  gridSizeEl.textContent=cols;
  gridSizeEl2.textContent=rows;
  speedValueEl.textContent=stepInterval;
}
function resizeCanvas(){
  const dpr=window.devicePixelRatio||1;
  const cssSize=Math.min(420,Math.max(300,window.innerWidth*0.4));
  canvas.style.width=cssSize+'px';
  canvas.style.height=cssSize+'px';
  canvas.width=cssSize*dpr;
  canvas.height=cssSize*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  draw();
}
window.addEventListener('resize',resizeCanvas);
resizeCanvas();
draw();
