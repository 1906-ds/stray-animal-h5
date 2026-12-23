/* ===== game.js：新闻游戏《小猫接食》 ===== */
/* ============================================================
   新闻游戏《小猫接食》：Canvas 街机式玩法
   修改手感/画面请看 app.js 中的 GAME_CONFIG 与 ITEMS；
   如需改小猫造型，修改 drawCat()。
   ============================================================ */
const canvas=document.getElementById('gameCanvas');
const ctx=canvas.getContext('2d');
const VIEW={w:360,h:470,ground:418};
let inView=true;

function fitCanvas(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=VIEW.w*dpr;
  canvas.height=VIEW.h*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
fitCanvas();
window.addEventListener('resize',fitCanvas);

const state={
  mode:'idle',score:0,lives:GAME_CONFIG.lives,timeLeft:GAME_CONFIG.duration,
  combo:0,bestCombo:0,caught:0,bad:0,missed:0,
  items:[],toasts:[],playerX:VIEW.w/2,dir:0,
  spawnTimer:0,elapsed:0,shake:0,lastTs:0
};

const scoreVal=document.getElementById('scoreVal');
const lifeVal=document.getElementById('lifeVal');
const comboVal=document.getElementById('comboVal');
const timeVal=document.getElementById('timeVal');
const tipLine=document.getElementById('tipLine');
const startOverlay=document.getElementById('startOverlay');
const overOverlay=document.getElementById('overOverlay');
const overTitle=document.getElementById('overTitle');
const overText=document.getElementById('overText');

function updateHud(){
  scoreVal.textContent=state.score;
  lifeVal.textContent='❤'.repeat(Math.max(0,state.lives))+'♡'.repeat(Math.max(0,GAME_CONFIG.lives-state.lives));
  comboVal.textContent='×'+(1+Math.min(state.combo,5));
  timeVal.textContent=Math.ceil(state.timeLeft);
}

/* ---------- 绘制 ---------- */
function drawSceneBg(){
  const g=ctx.createLinearGradient(0,0,0,VIEW.h);
  g.addColorStop(0,'#fef1e3');
  g.addColorStop(.55,'#fbe6d5');
  g.addColorStop(1,'#f4dcc8');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,VIEW.w,VIEW.h);

  // 远处楼房
  ctx.fillStyle='rgba(226,196,173,.55)';
  ctx.fillRect(18,246,54,120);
  ctx.fillRect(88,214,42,152);
  ctx.fillRect(250,232,58,134);
  ctx.fillRect(318,262,32,104);
  ctx.fillStyle='rgba(255,255,255,.35)';
  for(let y=254;y<350;y+=18){
    for(let x=26;x<66;x+=16){ctx.fillRect(x,y,7,8);}
  }

  // 街角墙面
  ctx.fillStyle='#f3ddc9';
  ctx.fillRect(0,356,VIEW.w,62);
  ctx.fillStyle='rgba(201,139,99,.28)';
  ctx.fillRect(0,356,VIEW.w,6);

  // 地面
  ctx.fillStyle='#e7c9ae';
  ctx.fillRect(0,VIEW.ground,VIEW.w,VIEW.h-VIEW.ground);
  ctx.fillStyle='rgba(255,255,255,.35)';
  ctx.fillRect(0,VIEW.ground,VIEW.w,4);
  ctx.strokeStyle='rgba(176,133,102,.45)';
  ctx.lineWidth=1;
  for(let x=14;x<VIEW.w;x+=44){
    ctx.beginPath();ctx.moveTo(x,VIEW.ground+18);ctx.lineTo(x+26,VIEW.ground+18);ctx.stroke();
  }

  // 小草
  ctx.strokeStyle='#9fb98f';ctx.lineWidth=2;
  [30,120,232,320].forEach(x=>{
    ctx.beginPath();ctx.moveTo(x,VIEW.ground);ctx.quadraticCurveTo(x-4,VIEW.ground-10,x-8,VIEW.ground-14);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x,VIEW.ground);ctx.quadraticCurveTo(x+5,VIEW.ground-8,x+9,VIEW.ground-13);ctx.stroke();
  });
}

function drawCat(x,openMouth){
  const bob=Math.sin(performance.now()/260)*1.6;
  const g=VIEW.ground;
  ctx.save();
  ctx.fillStyle='rgba(67,49,42,.13)';
  ctx.beginPath();ctx.ellipse(x,g+8,40,8,0,0,Math.PI*2);ctx.fill();

  // 尾巴
  ctx.strokeStyle='#c98b63';ctx.lineWidth=9;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x+28,g-24);ctx.quadraticCurveTo(x+56,g-40,x+44,g-66);ctx.stroke();

  // 身体
  ctx.fillStyle='#cf936b';
  ctx.beginPath();ctx.ellipse(x,g-28+bob,33,25,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f3dccb';
  ctx.beginPath();ctx.ellipse(x+2,g-22+bob,18,14,0,0,Math.PI*2);ctx.fill();

  // 头
  const hx=x, hy=g-66+bob;
  ctx.fillStyle='#cf936b';
  ctx.beginPath();ctx.arc(hx,hy,25,0,Math.PI*2);ctx.fill();

  // 耳朵
  ctx.beginPath();ctx.moveTo(hx-23,hy-8);ctx.lineTo(hx-20,hy-34);ctx.lineTo(hx-3,hy-20);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(hx+23,hy-8);ctx.lineTo(hx+20,hy-34);ctx.lineTo(hx+3,hy-20);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f0b9a0';
  ctx.beginPath();ctx.moveTo(hx-19,hy-12);ctx.lineTo(hx-17,hy-27);ctx.lineTo(hx-7,hy-19);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(hx+19,hy-12);ctx.lineTo(hx+17,hy-27);ctx.lineTo(hx+7,hy-19);ctx.closePath();ctx.fill();

  // 眼睛
  ctx.fillStyle='#43312a';
  ctx.beginPath();ctx.ellipse(hx-9,hy-2,3.2,4.2,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(hx+9,hy-2,3.2,4.2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(hx-8,hy-4,1.2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(hx+10,hy-4,1.2,0,Math.PI*2);ctx.fill();

  // 鼻子与嘴
  ctx.fillStyle='#e8895b';
  ctx.beginPath();ctx.moveTo(hx,hy+7);ctx.lineTo(hx-3.4,hy+4);ctx.lineTo(hx+3.4,hy+4);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#a86f52';ctx.lineWidth=1.4;
  if(openMouth){
    ctx.fillStyle='#c25f4c';
    ctx.beginPath();ctx.ellipse(hx,hy+13,5.5,4.5,0,0,Math.PI*2);ctx.fill();
  }else{
    ctx.beginPath();ctx.arc(hx-3,hy+9,3,0.2,Math.PI-0.2);ctx.stroke();
    ctx.beginPath();ctx.arc(hx+3,hy+9,3,0.2,Math.PI-0.2);ctx.stroke();
  }

  // 胡须
  ctx.strokeStyle='rgba(120,86,66,.55)';ctx.lineWidth=1;
  [[-1,-6],[1,6]].forEach(([dir,yy])=>{
    for(let i=-1;i<=1;i++){
      ctx.beginPath();
      ctx.moveTo(hx+dir*10,hy+yy+2);
      ctx.lineTo(hx+dir*30,hy+yy+i*5);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawItem(it){
  ctx.save();
  const isGood=it.type==='good';
  const base=isGood?'#5f8b7e':'#c2604f';
  ctx.shadowColor='rgba(67,49,42,.18)';
  ctx.shadowBlur=8;
  ctx.shadowOffsetY=3;
  ctx.fillStyle=base;
  ctx.beginPath();ctx.arc(it.x,it.y,21,0,Math.PI*2);ctx.fill();
  ctx.shadowColor='transparent';
  ctx.strokeStyle=isGood?'rgba(255,255,255,.85)':'rgba(255,255,255,.75)';
  ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(it.x,it.y,21,0,Math.PI*2);ctx.stroke();

  ctx.fillStyle='#fff';
  ctx.font='600 12px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(it.label,it.x,it.y+0.5);

  if(!isGood){
    ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(it.x-10,it.y-16);ctx.lineTo(it.x+10,it.y-16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawToasts(){
  state.toasts.forEach(t=>{
    ctx.save();
    ctx.globalAlpha=Math.max(0,t.life);
    ctx.fillStyle=t.color;
    ctx.font='800 16px -apple-system,sans-serif';
    ctx.textAlign='center';
    ctx.fillText(t.text,t.x,t.y-t.rise);
    ctx.restore();
  });
}

function render(){
  ctx.save();
  if(state.shake>0){
    ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);
  }
  drawSceneBg();
  state.items.forEach(drawItem);
  drawCat(state.playerX,state.items.some(i=>Math.abs(i.x-state.playerX)<46&&i.y>300&&i.y<400));
  drawToasts();
  if(state.mode==='playing'&&state.combo>=3){
    ctx.fillStyle='rgba(79,111,99,.9)';
    ctx.font='700 13px -apple-system,sans-serif';
    ctx.textAlign='center';
    ctx.fillText('连击 '+state.combo+' 次 · 科学投喂进行中',VIEW.w/2,36);
  }
  ctx.restore();
}

/* ---------- 逻辑 ---------- */
function spawnItem(){
  const bad=Math.random()<GAME_CONFIG.badRate;
  const pool=ITEMS.filter(i=>i.type===(bad?'bad':'good'));
  const base=pool[Math.floor(Math.random()*pool.length)];
  const speed=GAME_CONFIG.baseSpeed+state.elapsed*GAME_CONFIG.speedUp+Math.random()*24;
  state.items.push({
    label:base.label,type:base.type,score:base.score,tip:base.tip,
    x:36+Math.random()*(VIEW.w-72),y:-26,vy:speed
  });
}

function eatItem(it){
  if(it.type==='good'){
    state.combo++;state.bestCombo=Math.max(state.bestCombo,state.combo);state.caught++;
    const gain=it.score+Math.min(state.combo-1,5)*2;
    state.score+=gain;
    state.toasts.push({x:it.x,y:it.y,text:'+'+gain,color:'#3f6b5e',life:.9,rise:0});
    tipLine.textContent='✅ 接住「'+it.label+'」：'+it.tip;
  }else{
    state.bad++;state.combo=0;state.lives--;state.shake=12;
    state.score=Math.max(0,state.score-8);
    state.toasts.push({x:it.x,y:it.y,text:'-1 ♥',color:'#b85c4a',life:1,rise:0});
    tipLine.textContent='⚠️ 危险「'+it.label+'」：'+it.tip;
    if(state.lives<=0){endGame('爱心用完了');}
  }
  updateHud();
}

function update(dt){
  state.elapsed+=dt;
  state.timeLeft-=dt;
  if(state.timeLeft<=0){state.timeLeft=0;endGame('时间到');return;}

  state.spawnTimer-=dt*1000;
  if(state.spawnTimer<=0){
    spawnItem();
    const gap=Math.max(GAME_CONFIG.spawnMin,GAME_CONFIG.spawnStart-state.elapsed*8);
    state.spawnTimer=gap*(0.8+Math.random()*0.5);
  }

  // 键盘 / 按钮移动
  if(state.dir!==0){
    state.playerX+=state.dir*260*dt;
  }
  const half=42;
  state.playerX=Math.max(half,Math.min(VIEW.w-half,state.playerX));

  for(let i=state.items.length-1;i>=0;i--){
    const it=state.items[i];
    it.y+=it.vy*dt;
    const hit=Math.abs(it.x-state.playerX)<44&&it.y>296&&it.y<412;
    if(hit){
      eatItem(it);
      state.items.splice(i,1);
      continue;
    }
    if(it.y>VIEW.h+26){
      if(it.type==='good'){state.missed++;state.combo=0;}
      state.items.splice(i,1);
    }
  }

  state.toasts.forEach(t=>{t.life-=dt*1.2;t.rise+=dt*30;});
  state.toasts=state.toasts.filter(t=>t.life>0);
  if(state.shake>0)state.shake=Math.max(0,state.shake-dt*40);
  updateHud();
}

function loop(ts){
  if(!state.lastTs)state.lastTs=ts;
  let dt=(ts-state.lastTs)/1000;
  state.lastTs=ts;
  dt=Math.min(dt,0.05);

  if(state.mode==='playing'&&!document.hidden&&inView){
    update(dt);
  }
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- 开始 / 结束 ---------- */
function startGame(){
  state.mode='playing';
  state.score=0;state.lives=GAME_CONFIG.lives;state.timeLeft=GAME_CONFIG.duration;
  state.combo=0;state.bestCombo=0;state.caught=0;state.bad=0;state.missed=0;
  state.items=[];state.toasts=[];state.elapsed=0;state.spawnTimer=400;
  state.playerX=VIEW.w/2;state.dir=0;state.shake=0;state.lastTs=0;
  startOverlay.classList.add('hidden');
  overOverlay.classList.add('hidden');
  tipLine.textContent='接住食物时，这里会显示对应的科学投喂提示。';
  updateHud();
}

function endGame(reason){
  state.mode='over';
  state.dir=0;
  state.timeLeft=Math.max(0,state.timeLeft);
  updateHud();
  const s=state.score;
  let title,text;
  if(s>=220){title='优秀投喂人';text='你接住了大部分安全食物，也避开了危险食物。';}
  else if(s>=120){title='合格投喂人';text='基本掌握了安全食物与危险食物的区别，再注意别漏接。';}
  else{title='还需练习';text='街头投喂先分清能不能吃，再谈喂多少。';}
  overTitle.textContent=reason+' · '+title;
  overText.innerHTML='得分 <strong>'+s+'</strong><br>安全食物 '+state.caught+' 份 · 危险食物 '+state.bad+' 份 · 最长连击 '+state.bestCombo+
    '<br><span style="font-size:12.5px;color:#75625a">提醒：投喂只是救助的一环，还要配合防疫、绝育、领养评估和社区共管。</span>';
  overOverlay.classList.remove('hidden');
}

document.getElementById('startBtn').addEventListener('click',startGame);
document.getElementById('againBtn').addEventListener('click',startGame);

/* ---------- 触屏 / 鼠标 / 键盘操作 ---------- */
let dragging=false;
function pointerToX(e){
  const rect=canvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*VIEW.w;
  return Math.max(42,Math.min(VIEW.w-42,x));
}
canvas.addEventListener('pointerdown',e=>{
  if(state.mode!=='playing')return;
  dragging=true;
  state.playerX=pointerToX(e);
  if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(state.mode!=='playing')return;
  if(e.pointerType==='mouse'||dragging){state.playerX=pointerToX(e);}
});
canvas.addEventListener('pointerup',()=>{dragging=false;});
canvas.addEventListener('pointercancel',()=>{dragging=false;});

function holdPad(id,dir){
  const el=document.getElementById(id);
  const start=e=>{e.preventDefault();if(state.mode==='playing')state.dir=dir;};
  const stop=()=>{if(state.dir===dir)state.dir=0;};
  el.addEventListener('pointerdown',start);
  el.addEventListener('pointerup',stop);
  el.addEventListener('pointerleave',stop);
  el.addEventListener('pointercancel',stop);
}
holdPad('padLeft',-1);
holdPad('padRight',1);

window.addEventListener('keydown',e=>{
  if(state.mode!=='playing')return;
  if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){state.dir=-1;e.preventDefault();}
  if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){state.dir=1;e.preventDefault();}
});
window.addEventListener('keyup',e=>{
  if(['ArrowLeft','ArrowRight','a','A','d','D'].includes(e.key))state.dir=0;
});

/* 离开游戏区域自动暂停计时，回到区域继续 */
const gameSection=document.getElementById('game');
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
    entries.forEach(en=>{inView=en.isIntersecting;});
  },{threshold:0.25}).observe(gameSection);
}

updateHud();

/* 调试入口：在浏览器控制台可查看或修改游戏状态，例如 STRAY_GAME.state.score */
window.STRAY_GAME={state:state,config:GAME_CONFIG,items:ITEMS,start:startGame};
