/* ===== app.js：救助流程数据、界面交互、分享文案与环境音 ===== */

/* ============================================================
   救助流程数据：修改标题 title 和说明 detail 即可
   ============================================================ */
const rescueSteps=[
  {title:'01 安全观察',detail:'远距离观察动物状态、附近车流、人流和环境，避免突然靠近、追逐或惊吓动物。'},
  {title:'02 风险判断',detail:'判断动物是否受伤、病弱、护食或具有攻击性；如不确定，不要自行处理，联系社区、物业或专业救助组织。'},
  {title:'03 医疗与防疫',detail:'由兽医评估健康状况，必要时进行疫苗、驱虫、外伤处理或其他治疗。'},
  {title:'04 绝育与领养评估',detail:'适龄动物可由专业人员评估绝育；符合条件的个体优先寻找稳定领养家庭。'},
  {title:'05 社区共管',detail:'不适合领养的动物可纳入 TNR/TNVR 等社区共管方案，并持续记录位置、健康状态和志愿者参与情况。'},
  {title:'06 长期支持',detail:'通过文明养宠宣传、减少遗弃、科学投喂和志愿记录，降低流浪动物问题反复出现的可能。'}
];

/* ============================================================
   新闻游戏《小猫接食》配置区：后期可直接修改
   GAME_CONFIG 控制难度；ITEMS 控制掉落食物与科普提示
   type:'good' 加分；type:'bad' 扣一颗爱心
   ============================================================ */
const GAME_CONFIG={
  duration:60,      // 游戏时长（秒）
  lives:3,          // 爱心数量
  baseSpeed:125,    // 食物初始下落速度（逻辑像素/秒）
  speedUp:1.7,      // 每秒增加的下落速度
  spawnStart:780,   // 初始生成间隔（毫秒）
  spawnMin:430,     // 最小生成间隔
  badRate:0.32      // 危险食物出现概率
};

const ITEMS=[
  {label:'猫粮',type:'good',score:10,tip:'合格猫粮是相对稳妥的日常食物；街头投喂要控制份量并及时清理残余，避免动物聚集和卫生问题。'},
  {label:'清水',type:'good',score:8,tip:'清洁、新鲜的饮水是最安全的基础补充，比牛奶和含糖饮料更合适。'},
  {label:'罐头',type:'good',score:12,tip:'湿粮含水量较高，可作为临时补充；开罐后剩余食物要及时收走，防止变质。'},
  {label:'冻干',type:'good',score:12,tip:'宠物专用冻干可少量投喂，但不能替代主粮，也不能代替必要的就医和免疫。'},
  {label:'巧克力',type:'bad',score:0,tip:'巧克力含甲基黄嘌呤类物质，可能引起呕吐、心律异常、抽搐等严重后果。来源：ASPCA。'},
  {label:'洋葱',type:'bad',score:0,tip:'洋葱、大蒜、韭菜等葱属食物可能损伤犬猫红细胞，不应投喂。来源：ASPCA。'},
  {label:'葡萄',type:'bad',score:0,tip:'葡萄和葡萄干与犬类肾脏损伤相关，即使以前吃过没事也不建议再喂。来源：ASPCA。'},
  {label:'牛奶',type:'bad',score:0,tip:'多数犬猫乳糖不耐受，牛奶和乳制品可能造成腹泻等消化不适。来源：ASPCA。'},
  {label:'木糖醇',type:'bad',score:0,tip:'木糖醇常见于无糖口香糖和糕点，可能导致低血糖和肝损伤，务必避免。来源：ASPCA。'}
];

/* ===== 章节显现动画 ===== */
const revealObserver=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revealObserver.unobserve(e.target);}});
},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

/* ===== 热点提示 ===== */
const tipPanel=document.getElementById('tipPanel');
document.querySelectorAll('.hotspot').forEach(btn=>{
  btn.addEventListener('click',()=>{
    tipPanel.innerHTML='<strong>救助提示</strong><p>'+btn.dataset.tip+'</p>';
  });
});

/* ===== 渲染救助流程 ===== */
const stepList=document.getElementById('stepList');
rescueSteps.forEach((step,index)=>{
  const wrap=document.createElement('div');
  wrap.className='step';
  wrap.innerHTML='<button type="button"><span>'+step.title+'</span><span class="arrow">›</span></button><div class="detail">'+step.detail+'</div>';
  wrap.querySelector('button').addEventListener('click',()=>{
    wrap.classList.toggle('open');
  });
  stepList.appendChild(wrap);
});

/* ===== 分享文案：新增句子只需修改 quotes 数组 ===== */
const quotes=[
  '“如果你也想帮助街角的它们：科学投喂、注意防疫、适龄绝育，用领养替代购买。”',
  '“救助流浪动物不是一顿饭的事，而是安全、医疗、绝育、领养和社区支持的连续过程。”',
  '“文明对待动物，也包括保护自己和邻居的公共安全。科学善意，比冲动投喂更重要。”'
];
let quoteIndex=0;
const shareQuote=document.getElementById('shareQuote');
document.getElementById('genQuote').addEventListener('click',()=>{
  quoteIndex=(quoteIndex+1)%quotes.length;
  shareQuote.textContent=quotes[quoteIndex];
});
async function shareText(){
  const text=shareQuote.textContent+'｜融合新闻《街角的它们：流浪动物救助》';
  try{
    if(navigator.share){await navigator.share({title:'流浪动物救助融合新闻',text});return;}
    throw new Error('no-share');
  }catch(e){
    try{await navigator.clipboard.writeText(text);alert('文案已复制，可粘贴分享给同学或社区群。');}
    catch(err){alert('请长按复制当前分享文案。');}
  }
}
document.getElementById('shareBtn').addEventListener('click',shareText);

/* ================= 环境音：Web Audio 实时合成（无需音频文件） =================
   可改参数：AMBIENCE.volume 音量(0~1)、AMBIENCE.notes 音高列表、AMBIENCE.gapMin/gapMax 音型间隔(毫秒)
*/
const AMBIENCE={volume:0.22,notes:[261.63,293.66,329.63,392.00,440.00],gapMin:2000,gapMax:3600};
(function(){
  const btn=document.getElementById('ambBtn');
  if(!btn)return;
  const icon=document.getElementById('ambIcon'),label=document.getElementById('ambText'),box=document.getElementById('audioBox');
  const wave=document.getElementById('waveBars');
  let ctx=null,master=null,noise=null,timer=null,playing=false;

  function ensureCtx(){
    if(ctx)return ctx;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    ctx=new AC();
    master=ctx.createGain();
    master.gain.value=0;
    master.connect(ctx.destination);
    // 低幅“风”声：预生成4秒噪声缓冲并循环
    const len=Math.floor(ctx.sampleRate*4),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
    let last=0;
    for(let i=0;i<len;i++){const w=Math.random()*2-1;last=last*0.985+w*0.015;data[i]=last*0.9;}
    noise=ctx.createBufferSource();noise.buffer=buf;noise.loop=true;
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=820;
    const ng=ctx.createGain();ng.gain.value=0.5;
    noise.connect(lp);lp.connect(ng);ng.connect(master);
    return ctx;
  }
  // 单个柔和音：正弦波 + 快速起音 + 长衰减
  function chime(){
    if(!ctx||!playing)return;
    const t=ctx.currentTime;
    const f=AMBIENCE.notes[Math.floor(Math.random()*AMBIENCE.notes.length)];
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.type='sine';osc.frequency.value=f;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(0.9,t+0.03);
    g.gain.exponentialRampToValueAtTime(0.001,t+2.6);
    osc.connect(g);g.connect(master);
    osc.start(t);osc.stop(t+2.7);
  }
  function loopChime(){
    chime();
    timer=setTimeout(loopChime,AMBIENCE.gapMin+Math.random()*(AMBIENCE.gapMax-AMBIENCE.gapMin));
  }
  async function start(){
    if(!ensureCtx()){label.textContent='当前浏览器不支持音频合成';return;}
    try{await ctx.resume();}catch(e){}
    if(!noise.__started){noise.start();noise.__started=true;}
    playing=true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(AMBIENCE.volume,ctx.currentTime,0.6);
    loopChime();
    icon.textContent='❚❚';label.textContent='暂停环境音';
    box.classList.add('playing');
    if(wave)wave.setAttribute('aria-hidden','false');
  }
  function stop(){
    playing=false;
    if(timer){clearTimeout(timer);timer=null;}
    if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,0.35);}
    icon.textContent='▶';label.textContent='播放环境音';
    box.classList.remove('playing');
  }
  btn.addEventListener('click',function(){playing?stop():start();});
})();
