/* ===== gallery.js：现场影像滑动相册 + 点击放大 =====
   修改照片只看下面的 PHOTOS 数组：title 是小标题，caption 是图说，src 是图片地址。
   想换图：把新图上传到任意图床拿到直链，把地址填进 src 即可；增删对象会自动调整圆点和计数。
*/
const PHOTOS=[
  {
    src:'https://aka.doubaocdn.com/s/XAgvl1mQLe',
    title:'它们在笼子里看着你',
    caption:'两只小花狗挤在同一只笼子里，人一靠近，眼睛就跟着移动。领养日现场，这样的笼子并排摆了十几只。'
  },
  {
    src:'https://aka.doubaocdn.com/s/qVxXVFjCqH',
    title:'伸出来的那只前爪',
    caption:'一只黄毛小狗把前爪从笼网缝里伸出来，爪垫还带着土。它没有叫，只是把爪子搭在铁丝上等人。'
  },
  {
    src:'https://aka.doubaocdn.com/s/3UDVmFcMDs',
    title:'台阶下的橘猫',
    caption:'橘猫蜷在水泥台阶下的阴影里。街角的猫往往不缺口粮，缺的是绝育、驱虫和一个稳定的家。'
  },
  {
    src:'https://aka.doubaocdn.com/s/SGbmdVx7HV',
    title:'晒得到太阳的中午',
    caption:'寄养点外的木桌上，两只猫摊开四肢睡着，桌下还有一只在打盹。有人照看的日子，它们才敢这样睡。'
  },
  {
    src:'https://aka.doubaocdn.com/s/vPW4T1GRaE',
    title:'院门口的那条链子',
    caption:'村里常见的看家狗，被铁链拴在院门口，见人便摇尾巴。它们不算严格意义上的流浪动物，却同样需要免疫与绝育。'
  },
  {
    src:'https://aka.doubaocdn.com/s/WtueNrtEZG',
    title:'铁门外的一群',
    caption:'铁艺大门前，几只狗挤在一起张望。救助点门口常常这样热闹，热闹背后是有限的笼位和口粮。'
  },
  {
    src:'https://aka.doubaocdn.com/s/GuUd5uaNvS',
    title:'商场里的领养日',
    caption:'商场中庭，笼子排成人流中的一角，志愿者在笼边一遍遍讲“领养不弃养”。把领养搬进商圈，是让更多人看见它们的一种办法。'
  },
  {
    src:'https://aka.doubaocdn.com/s/sTiANwcsPN',
    title:'进村的那条土路',
    caption:'志愿者沿村道步行前往村中的救助点。很多救助发生在看不见的地方：一趟车、几袋粮、一次疫苗，都要人自己走过去。'
  },
  {
    src:'https://aka.doubaocdn.com/s/lSUVcbkd0U',
    title:'处理之后的休息',
    caption:'一只狗趴着休息，口鼻周围留有用药后的痕迹。伤情判断、用药和剂量都不该由志愿者凭经验决定，应交由执业兽医处理。'
  }
];

(function(){
  const track=document.getElementById('photoTrack');
  if(!track)return;
  const dotsBox=document.getElementById('photoDots');
  const totalEl=document.getElementById('photoTotal');
  const lightbox=document.getElementById('lightbox');
  const lbImg=document.getElementById('lbImg');
  const lbCap=document.getElementById('lbCap');
  const lbClose=document.getElementById('lbClose');

  /* 生成卡片 */
  PHOTOS.forEach(function(p,i){
    const fig=document.createElement('figure');
    fig.className='shot';
    fig.innerHTML='<img src="'+p.src+'" alt="'+p.title+'" loading="lazy" />'+
      '<figcaption><b>'+p.title+'</b>'+p.caption+'</figcaption>';
    fig.addEventListener('click',function(){open(i);});
    track.appendChild(fig);
  });
  if(totalEl)totalEl.textContent=PHOTOS.length;

  /* 圆点 */
  PHOTOS.forEach(function(_,i){
    const d=document.createElement('i');
    if(i===0)d.className='on';
    dotsBox.appendChild(d);
  });
  const dots=Array.prototype.slice.call(dotsBox.children);

  /* 滑动时高亮当前圆点 */
  let ticking=false;
  track.addEventListener('scroll',function(){
    if(ticking)return;
    ticking=true;
    requestAnimationFrame(function(){
      const cards=Array.prototype.slice.call(track.children);
      const center=track.scrollLeft+track.clientWidth/2;
      let best=0,bestDist=Infinity;
      cards.forEach(function(c,i){
        const mid=c.offsetLeft+c.offsetWidth/2;
        const dist=Math.abs(mid-center);
        if(dist<bestDist){bestDist=dist;best=i;}
        c.classList.toggle('active',dist===bestDist);
      });
      dots.forEach(function(d,i){d.className=i===best?'on':'';});
      ticking=false;
    });
  });

  /* 点击放大 */
  let current=0;
  function open(i){
    current=i;
    const p=PHOTOS[i];
    lbImg.src=p.src;
    lbImg.alt=p.title;
    lbCap.innerHTML='<strong>'+p.title+'</strong><br />'+p.caption;
    lightbox.classList.add('open');
    document.body.style.overflow='hidden';
  }
  function close(){
    lightbox.classList.remove('open');
    document.body.style.overflow='';
  }
  lbClose.addEventListener('click',close);
  lightbox.addEventListener('click',function(e){if(e.target===lightbox)close();});
  window.addEventListener('keydown',function(e){
    if(!lightbox.classList.contains('open'))return;
    if(e.key==='Escape')close();
    if(e.key==='ArrowRight')open((current+1)%PHOTOS.length);
    if(e.key==='ArrowLeft')open((current-1+PHOTOS.length)%PHOTOS.length);
  });

  /* 桌面端：滚轮横向滚动 */
  track.addEventListener('wheel',function(e){
    if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
      track.scrollLeft+=e.deltaY;
      e.preventDefault();
    }
  },{passive:false});
})();
