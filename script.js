// Simple Dino Run clone (canvas)
const cvs = document.getElementById('game');
const ctx = cvs.getContext('2d');
const startBtn = document.getElementById('startBtn');
const scoreEl = document.getElementById('score');

const WIDTH = cvs.width; const HEIGHT = cvs.height;

let dino = { x: 80, y: 300, w: 40, h: 50, vy:0, gravity:1.2, jump: -16, onGround:true };
let obstacle = { x: WIDTH + 50, y: 310, w: 30, h: 40, speed:6, type: 'cactus' };
// second obstacle type (tree)
const OBSTACLE_TYPES = [
  { type: 'cactus', w: 30, h: 40, color: '#b33', y: 310 },
  { type: 'tree', w: 36, h: 60, color: '#2a7', y: 290 }
];
let running = false; let frame = 0; let score = 0;

function reset(){
  dino.y = 300; dino.vy = 0; dino.onGround = true;
  obstacle.x = WIDTH + 50;
  obstacle.speed = 6;
  frame = 0; score = 0; updateScore();
}

function updateScore(){ scoreEl.textContent = 'Score: ' + Math.floor(score); }

function step(){
  if(!running) return;
  frame++;
  // physics
  dino.vy += dino.gravity;
  dino.y += dino.vy;
  if(dino.y >= 300){ dino.y = 300; dino.vy = 0; dino.onGround = true; }

  // obstacle movement
  obstacle.x -= obstacle.speed;
  if(obstacle.x < -obstacle.w){
  // pick a random obstacle type
  const o = OBSTACLE_TYPES[Math.floor(Math.random()*OBSTACLE_TYPES.length)];
  obstacle.type = o.type;
  obstacle.w = o.w; obstacle.h = o.h; obstacle.y = o.y;
  obstacle.color = o.color;
  obstacle.x = WIDTH + 30 + Math.random()*200;
  obstacle.speed += 0.2; // slowly increase difficulty
  }

  // collision
  if(rectIntersect(dino.x,dino.y,dino.w,dino.h, obstacle.x,obstacle.y,obstacle.w,obstacle.h)){
    running = false; // game over
    startBtn.textContent = 'Restart';
  }

  // scoring
  score += 0.1;
  updateScore();

  draw();
  requestAnimationFrame(step);
}

function rectIntersect(ax,ay,aw,ah, bx,by,bw,bh){
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function draw(){
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  // ground
  ctx.fillStyle = '#e9f0ff';
  ctx.fillRect(0, 360, WIDTH, 40);

  // dino
  ctx.fillStyle = '#222';
  ctx.fillRect(dino.x, dino.y, dino.w, dino.h);

  // obstacle
  ctx.fillStyle = obstacle.color || '#b33';
  // draw simple tree shape if type === 'tree'
  if(obstacle.type === 'tree'){
    // trunk
    ctx.fillStyle = '#6b3';
    ctx.fillRect(obstacle.x + obstacle.w/2 - 6, obstacle.y + 20, 12, obstacle.h - 20);
    // foliage
    ctx.fillStyle = obstacle.color || '#2a7';
    ctx.beginPath();
    ctx.ellipse(obstacle.x + obstacle.w/2, obstacle.y + 18, obstacle.w/1.2, 22, 0, 0, Math.PI*2);
    ctx.fill();
  } else {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
  }

  // small shadow
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(dino.x+4, 353, dino.w, 6);
}

// controls
window.addEventListener('keydown', e => { if(e.code === 'Space') jump(); });
window.addEventListener('pointerdown', () => jump());
startBtn.addEventListener('click', () => { if(!running){ reset(); running = true; startBtn.textContent = 'Running...'; requestAnimationFrame(step); }});

function jump(){
  if(!running) { reset(); running = true; startBtn.textContent = 'Running...'; requestAnimationFrame(step); }
  if(dino.onGround){ dino.vy = dino.jump; dino.onGround = false; }
}

// initial draw
reset(); draw();

// extra UI: open in new tab / copy link
const openNew = document.getElementById('openNew');
const copyLink = document.getElementById('copyLink');
openNew.addEventListener('click', () => {
  // open the current page in a new tab
  window.open(window.location.href, '_blank');
});
copyLink.addEventListener('click', async () => {
  try{
    await navigator.clipboard.writeText(window.location.href);
    copyLink.textContent = 'Copied!';
    setTimeout(()=> copyLink.textContent = 'Copy current link', 1500);
  }catch(e){
    copyLink.textContent = 'Unable to copy';
    setTimeout(()=> copyLink.textContent = 'Copy current link', 1500);
  }
});
