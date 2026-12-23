/* ============================================================
   数据观察（第六章）：数据与手绘 SVG 图表
   - 零依赖，不加载任何图表库，保证 H5 轻量
   - 所有数字来自公开来源，见页面“公开资料标注”第 6—8 条
   - 修改数据：只改下面 DATA 里的数值与说明文字，图表自动重绘
   ============================================================ */
(function () {
  'use strict';

  var INK = '#43312a', MUTED = '#75625a', DEEP = '#4f6f63', ORANGE = '#e8895b', GREEN = '#5f8b7e', LINE = '#eadcd2';

  /* ---------- 数据 ---------- */
  var DATA = {
    // 图1：2024 年城镇宠物犬猫数量（万只）
    dogCat: [
      { key: 'dog', label: '犬', v: 5258, color: ORANGE, d: '2024 年我国城镇宠物犬 5258 万只；犬猫合计 12411 万只，较 2023 年增长 2.1%。' },
      { key: 'cat', label: '猫', v: 7153, color: DEEP, d: '2024 年我国城镇宠物猫 7153 万只，数量已明显超过犬，猫的救助与绝育压力更集中在社区层面。' }
    ],
    // 图2：家猫的城乡分布与散养规模（万只）
    homeCat: [
      { key: 'urban', label: '城镇家猫', v: 3787, color: ORANGE, d: '研究估算全国城镇家猫约 3787 万只。城镇也是遗弃、走失与流浪猫问题最集中的地方。' },
      { key: 'rural', label: '乡村家猫', v: 2360, color: GREEN, d: '研究估算乡村家猫约 2360 万只，半散养比例更高，绝育与免疫的覆盖往往更弱。' },
      { key: 'free', label: '其中散养', v: 2900, color: '#c9a58e', dash: true, d: '约 2900 万只家猫处于散养状态。散养猫与流浪猫高度重叠，是“无序繁殖”的主要来源，也是 TNR 需要覆盖的对象。' }
    ],
    // 图3：宠物来源（2024，多选）
    fromWhere: [
      { key: 'buy', label: '购买', v: 67.2, exact: true, color: ORANGE, d: '67.2% 的宠主通过购买获得宠物。这也解释了为什么“领养替代购买”需要反复讲。' },
      { key: 'gift', label: '亲友赠送', v: 33.1, exact: true, color: GREEN, d: '33.1% 来自亲友赠送。赠予之前，同样需要确认对方是否有长期照护能力。' },
      { key: 'adopt', label: '领养机构', v: 20, low: true, color: DEEP, d: '从领养机构领养的比例低于 20%。救助点的笼位有限，领养率直接决定它们能待多久。' },
      { key: 'pick', label: '捡获流浪动物', v: 20, low: true, color: '#8a9c94', d: '捡获流浪动物的比例低于 20%。捡回家只是第一步，免疫、驱虫、绝育和登记同样要做。' },
      { key: 'breed', label: '自行繁育', v: 20, low: true, color: '#c9a58e', d: '自行繁育的比例低于 20%。非专业繁育是无序繁殖与遗弃的源头之一。' }
    ]
  };

  /* ---------- 工具 ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function svg(inner, w, h) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="数据图表">' + inner + '</svg>';
  }

  /* 图1：纵向柱状 */
  function chartBars(items) {
    var W = 320, H = 196, base = 158, max = 8000, top = 34;
    var n = items.length, bw = 56, gap = (W - n * bw) / (n + 1);
    var g = '';
    // 网格线
    for (var i = 0; i <= 2; i++) {
      var y = base - (base - top) * i / 2;
      g += '<line x1="6" y1="' + y + '" x2="314" y2="' + y + '" stroke="' + LINE + '" stroke-width="1" stroke-dasharray="' + (i ? '3 4' : '0') + '"/>';
      g += '<text x="6" y="' + (y - 5) + '" font-size="9" fill="' + MUTED + '">' + (max * i / 2).toLocaleString() + '</text>';
    }
    items.forEach(function (it, idx) {
      var x = gap + idx * (bw + gap);
      var hh = (base - top) * it.v / max;
      g += '<rect class="c-bar" data-key="' + it.key + '" data-kind="dogCat" x="' + x + '" y="' + (base - 0.001) + '" width="' + bw + '" height="0.001" rx="8" fill="' + it.color + '" data-h="' + hh.toFixed(1) + '"/>';
      g += '<text x="' + (x + bw / 2) + '" y="' + (base - hh - 9) + '" font-size="15" font-weight="700" text-anchor="middle" fill="' + INK + '">' + it.v.toLocaleString() + '</text>';
      g += '<text x="' + (x + bw / 2) + '" y="' + (base + 18) + '" font-size="12" text-anchor="middle" fill="' + MUTED + '">' + esc(it.label) + '</text>';
    });
    g += '<line x1="6" y1="' + base + '" x2="314" y2="' + base + '" stroke="' + LINE + '"/>';
    g += '<text x="314" y="' + (base + 34) + '" font-size="9.5" text-anchor="end" fill="' + MUTED + '">单位：万只</text>';
    return svg(g, W, H);
  }

  /* 图2 / 图3：横向条形 */
  function chartRows(items, opt) {
    var W = 320, rh = 30, top = 10, labelW = opt.labelW || 92, barMax = W - labelW - 52;
    var max = opt.max, H = top + items.length * rh + 14;
    var g = '';
    items.forEach(function (it, idx) {
      var y = top + idx * rh;
      var w = barMax * it.v / max;
      var color = it.color;
      var dash = it.dash ? ' stroke-dasharray="5 3" stroke="' + color + '" stroke-width="1.4" fill="#f7ece4"' : ' fill="' + color + '"';
      if (opt.pct) dash = ' fill="' + color + '"';
      g += '<text x="0" y="' + (y + 17) + '" font-size="11" fill="' + INK + '">' + esc(it.label) + '</text>';
      g += '<rect class="c-bar" data-key="' + it.key + '" data-kind="' + opt.kind + '" x="' + labelW + '" y="' + (y + 3) + '" width="0.001" height="18" rx="6" data-w="' + w.toFixed(1) + '"' + dash + '/>';
      var lab = it.low ? '低于 20%' : (it.v.toLocaleString() + (opt.pct ? '%' : ''));
      g += '<text x="' + (labelW + w + 8) + '" y="' + (y + 17) + '" font-size="11" font-weight="700" fill="' + (it.low ? MUTED : INK) + '">' + lab + '</text>';
    });
    if (opt.noteBottom) {
      g += '<line x1="' + labelW + '" y1="' + (top + 2 * rh - 4) + '" x2="' + (W - 6) + '" y2="' + (top + 2 * rh - 4) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    }
    return svg(g, W, H);
  }

  /* ---------- 渲染 ---------- */
  var FLAT = {};
  function flat(items) { items.forEach(function (i) { FLAT[i.key] = i; }); }

  function mount() {
    flat(DATA.dogCat); flat(DATA.homeCat); flat(DATA.fromWhere);
    var c1 = document.getElementById('chartDogCat');
    var c2 = document.getElementById('chartHomeCat');
    var c3 = document.getElementById('chartFromWhere');
    if (!c1 || !c2 || !c3) return;
    c1.innerHTML = chartBars(DATA.dogCat);
    c2.innerHTML = chartRows(DATA.homeCat, { kind: 'homeCat', max: 4200, noteBottom: true });
    c3.innerHTML = chartRows(DATA.fromWhere, { kind: 'fromWhere', max: 100, pct: true, labelW: 84 });

    // 点击条形 → 更新对应说明
    ['chartDogCat', 'chartHomeCat', 'chartFromWhere'].forEach(function (id) {
      var box = document.getElementById(id);
      var panel = document.querySelector('.chart-detail[data-for="' + id + '"]');
      box.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('.c-bar') : null;
        if (!el || !panel) return;
        var it = FLAT[el.getAttribute('data-key')];
        if (!it) return;
        Array.prototype.forEach.call(box.querySelectorAll('.c-bar'), function (b) { b.classList.remove('on'); });
        el.classList.add('on');
        panel.textContent = it.d;
        panel.style.animation = 'none';
        void panel.offsetWidth;
        panel.style.animation = 'pop .25s ease';
      });
    });

    // 进入视口后条形生长
    var done = false;
    function grow() {
      if (done) return; done = true;
      Array.prototype.forEach.call(document.querySelectorAll('.c-bar'), function (r) {
        var targetW = parseFloat(r.getAttribute('data-w') || '0');
        var targetH = parseFloat(r.getAttribute('data-h') || '0');
        var t0 = null, dur = 760, delay = Math.random() * 160;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, Math.max(0, (ts - t0 - delay) / dur));
          var k = 1 - Math.pow(1 - p, 3);
          if (targetW) r.setAttribute('width', Math.max(0.001, targetW * k));
          if (targetH) { r.setAttribute('height', Math.max(0.001, targetH * k)); r.setAttribute('y', (158 - targetH * k)); }
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }
    var cards = document.querySelectorAll('.chart-card');
    if (cards.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { grow(); io.disconnect(); } });
      }, { threshold: 0.25, rootMargin: '0px 0px -60px 0px' });
      Array.prototype.forEach.call(cards, function (c) { io.observe(c); });
    } else { grow(); }
  }

  /* ---------- 现场短片：自定义播放层 ---------- */
  function mountClip() {
    var v = document.getElementById('clipVideo');
    var layer = document.getElementById('clipLayer');
    var btn = document.getElementById('clipPlay');
    if (!v || !layer || !btn) return;
    btn.addEventListener('click', function () {
      v.play();
      layer.classList.add('gone');
    });
    v.addEventListener('play', function () { layer.classList.add('gone'); });
    v.addEventListener('pause', function () {
      if (v.currentTime < 0.2) layer.classList.remove('gone');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mount(); mountClip(); });
  } else { mount(); mountClip(); }
})();
