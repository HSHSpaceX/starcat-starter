/* Star cat · 浮动看板猫 starter（L2Dwidget 3.1.4 / Cubism 2 + hijiki/tororo + 6 个品种模型）
   用法：把本目录的 js/ 与 vendor/ 拷进你的网站根目录，然后在每个页面 </body> 前加：
   <script src="js/cat.js?v=1" defer></script>
   目录约定：cat.js 通过相对路径 vendor/l2dwidget/runner.html 拉起猫，两目录必须同级。
   可选自定义见 README.md（换猫、加模型、消息通知钩子、?catdebug=1 调试）。 */
(function () {
  'use strict';
  var MODELS = [
    { name: '黑猫', model: 'hijiki/hijiki.model.json' },
    { name: '白猫', model: 'tororo/tororo.model.json' },
    { name: '三花', model: 'calico/calico.model.json' },
    { name: '橘猫', model: 'orange/orange.model.json' },
    { name: '暹罗', model: 'siamese/siamese.model.json' },
    { name: '英短蓝猫', model: 'british/british.model.json' },
    { name: '布偶', model: 'ragdoll/ragdoll.model.json' },
    { name: '狸花', model: 'lihua/lihua.model.json' },
  ];
  var idx = 0, btn = null, wrap = null, bubble = null, sayTimer = null;
  /* 换猫选择持久化：跨页面保持上次选的猫。 */
  try {
    var storedIdx = parseInt(localStorage.getItem('catIdx'), 10);
    if (storedIdx >= 0 && storedIdx < MODELS.length) idx = storedIdx;
  } catch (e) {}
  var NAME = 'Star cat';
  var INTRO = '一只幻想居住在SpaceX的喵';
  var touch = 'ontouchstart' in window;
  var catHidden = false;
  try { catHidden = localStorage.getItem('catHidden') === '1'; } catch (e) {}
  function setCatHidden(v) {
    catHidden = v;
    try { if (v) localStorage.setItem('catHidden', '1'); else localStorage.removeItem('catHidden'); } catch (e) {}
    var w = document.getElementById('catWrap');
    var r = document.getElementById('catReopen');
    if (v) {
      if (w) { w.style.display = 'none'; w.classList.remove('cat-sleep'); }
      if (bubble) bubble.style.opacity = '0';
      if (sleepZzz) { clearInterval(sleepZzz); sleepZzz = null; }
      sleeping = false;
      ensureReopen();
    } else {
      if (r) r.remove();
      if (w) w.style.display = '';
      else mount();
      lastActivity = Date.now();
    }
  }
  function ensureReopen() {
    if (document.getElementById('catReopen')) return;
    var r = document.createElement('button');
    r.id = 'catReopen';
    r.type = 'button';
    r.textContent = '🐾';
    r.setAttribute('aria-label', '打开 ' + NAME + '（' + INTRO + '）');
    r.title = NAME + ' · ' + INTRO;
    r.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:2147483000;width:38px;height:38px;border-radius:50%;border:1px solid rgba(90,70,50,.25);background:rgba(255,253,248,.95);font-size:16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.12);';
    r.onclick = function () { setCatHidden(false); };
    document.body.appendChild(r);
  }
  var RUNNER = 'vendor/l2dwidget/runner.html?v=202612193500&model=';
  var DEBUGQ = /catdebug=1/.test(location.search) ? '&debug=1' : '';
  function runnerUrl(model) { return RUNNER + encodeURIComponent(model) + DEBUGQ + '&t=' + Date.now(); }

  /* —— 加载加速：cat.js 一执行就并行预热运行库与首只猫的 moc/贴图/动作（不阻塞 iframe 启动链），
        首次渲染完成后再空闲预取其余品种（每只间隔约 0.9s），切换几乎秒切。 —— */
  var BASE = 'vendor/l2dwidget/';
  var WARM = {};
  function warmFetch(url) {
    if (!url || WARM[url]) return;
    WARM[url] = 1;
    try { fetch(url).catch(function () {}); } catch (e) {}
  }
  function warmModel(modelPath) {
    var jurl = BASE + 'model/' + modelPath;
    if (WARM[jurl]) return;
    WARM[jurl] = 1;
    try {
      fetch(jurl).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var i = modelPath.lastIndexOf('/');
        var dir = BASE + 'model/' + (i < 0 ? '' : modelPath.slice(0, i + 1));
        warmFetch(dir + j.model);
        var tex = j.textures || [];
        for (var t = 0; t < tex.length; t++) warmFetch(dir + tex[t]);
        if (j.pose) warmFetch(dir + j.pose);
        var ms = (j.motions && j.motions.idle) || [];
        for (var k = 0; k < ms.length; k++) if (ms[k] && ms[k].file) warmFetch(dir + ms[k].file);
      }).catch(function () { WARM[jurl] = 0; });
    } catch (e) {}
  }
  function warmRuntime() {
    warmFetch(BASE + 'lib/L2Dwidget.min.js');
    warmFetch(BASE + 'lib/L2Dwidget.0.min.js');
  }
  function prefetchOthers() {
    if (catHidden) return;
    try {
      var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;
    } catch (e) {}
    for (var k = 1; k < MODELS.length; k++) {
      (function (mi, delay) {
        setTimeout(function () { if (!catHidden) warmModel(MODELS[mi].model); }, delay);
      })((idx + k) % MODELS.length, k * 900);
    }
  }
  if (!catHidden || DEBUGQ) { warmRuntime(); warmModel(MODELS[idx].model); }

  function switchCat() {
    idx = (idx + 1) % MODELS.length;
    lastActivity = Date.now();
    try { localStorage.setItem('catIdx', String(idx)); } catch (e) {}
    warmModel(MODELS[idx].model);
    var frame = document.getElementById('catFrame');
    if (frame) frame.src = runnerUrl(MODELS[idx].model);
    btn.textContent = '🐾 ' + MODELS[idx].name;
  }
  /* —— 互动：气泡 / 爱心 / 闲聊（父页渲染，避免 iframe 裁剪）—— */
  var MEOWS = ['喵~', '咪?', NAME + ' 在此!', '蹭蹭', '喵呜——'];
  var IDLE = ['…zzZ', '摸摸我?', NAME + ' 陪你写代码', '鼠标Moving~', '喵?', '今天也要加油喵'];
  function say(text, ms) {
    if (catHidden || !bubble) return;
    bubble.textContent = text;
    bubble.style.opacity = '1';
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { bubble.style.opacity = '0'; }, ms || 2200);
  }
  /* —— 链接悬停彩蛋：猫按链接类别弹不同台词 —— */
  var lastHoverLink = null, hoverCool = 0;
  var LINK_LINES = {
    general: function (t) { return '要去「' + t + '」看看喵~'; },
    user: function (t) { return '去「' + t + '」的主页逛逛喵~'; },
    friend: function (t) { return '串门时间！去「' + t + '」坐坐喵~'; },
    repo: function (t) { return '仓库「' + t + '」等你 star 喵~'; },
  };
  function linkCategory(a) {
    var href = a.getAttribute('href') || '';
    if (a.closest && a.closest('.footer-links')) return 'friend';
    if (/github\.com\/[^/]+\/[^/?#]+/.test(href)) return 'repo';
    if (/profile\.html\?username=/.test(href) || /^https?:\/\/(www\.)?github\.com\/[^/?#]+$/.test(href)) return 'user';
    return 'general';
  }
  document.addEventListener('mouseover', function (e) {
    if (catHidden) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a === btn) return;
    var now = Date.now();
    if (now - hoverCool < 1500 || a === lastHoverLink) return;
    lastHoverLink = a;
    hoverCool = now;
    var text = (a.textContent || '').trim().slice(0, 14);
    if (!text) return;
    say(LINK_LINES[linkCategory(a)](text), 2600);
  });

  /* —— 动作舞台效果：睡觉（蜷缩成团 + 变暗 + zzZ）、双击打滚（倒地翻滚，不再是整画面360°旋转）—— */
  var fxStyle = document.createElement('style');
  fxStyle.textContent = '#catWrap.cat-sleep{filter:saturate(.55) brightness(.88);transition:filter 1.2s;}' +
    '#catFrame{transform-origin:50% 92%;transition:transform .9s ease;}' +
    '#catWrap.cat-sleep #catFrame{transform:translate(16px,36px) scale(.78,.52) rotate(-10deg);transition:transform 1.1s cubic-bezier(.34,1.25,.64,1);}' +
    '#catWrap.cat-rolling #catFrame{animation:catRoll 2s ease-in-out;}' +
    '@keyframes catRoll{' +
    '0%{transform:translate(0,0) rotate(0deg);}' +
    '9%{transform:translate(2px,-10px) rotate(10deg);}' +
    '22%{transform:translate(-6px,-4px) rotate(-42deg);}' +
    '33%{transform:translate(-10px,2px) rotate(-86deg);}' +
    '43%{transform:translate(-2px,-2px) rotate(-68deg);}' +
    '52%{transform:translate(-12px,1px) rotate(-98deg);}' +
    '61%{transform:translate(-2px,-2px) rotate(-70deg);}' +
    '70%{transform:translate(-12px,1px) rotate(-96deg);}' +
    '84%{transform:translate(-3px,-7px) rotate(-30deg);}' +
    '93%{transform:translate(0,-2px) rotate(8deg);}' +
    '100%{transform:translate(0,0) rotate(0deg);}}';
  document.head.appendChild(fxStyle);

  var lastActivity = Date.now();
  var sleeping = false, sleepZzz = null;
  function wake() {
    if (!sleeping) return;
    sleeping = false;
    var w = document.getElementById('catWrap');
    if (w) w.classList.remove('cat-sleep');
    clearInterval(sleepZzz); sleepZzz = null;
    say('…?!', 1500);
  }
  function enterSleep() {
    if (sleeping) return;
    sleeping = true;
    var w = document.getElementById('catWrap');
    if (w) w.classList.add('cat-sleep');
    say('…zzZ', 2600);
    sleepZzz = setInterval(function () { if (sleeping) say('…zzZ', 2600); }, 4000);
  }
  setInterval(function () {
    if (!catHidden && !sleeping && Date.now() - lastActivity > 45000) enterSleep();
  }, 5000);
  function roll() {
    var w = document.getElementById('catWrap');
    if (!w || w.classList.contains('cat-rolling')) return;
    w.classList.add('cat-rolling');
    setTimeout(function () { w.classList.remove('cat-rolling'); }, 2050);
  }

  function catInteract(kind) {
    lastActivity = Date.now();
    if (kind === 'dbl') { wake(); say('小鱼干! 🐟 打滚谢恩!', 2600); hearts(3); roll(); }
    else { wake(); say(MEOWS[Math.floor(Math.random() * MEOWS.length)]); hearts(1); }
  }
  function hearts(n) {
    var w = document.getElementById('catWrap');
    if (!w) return;
    var r = w.getBoundingClientRect();
    for (var i = 0; i < (n || 1); i++) {
      (function () {
        var h = document.createElement('span');
        h.textContent = '💗';
        h.style.cssText = 'position:fixed;left:' + (r.left + 20 + Math.random() * Math.max(40, r.width - 40)) + 'px;top:' + (r.top + 30) + 'px;z-index:2147483646;font-size:14px;pointer-events:none;transition:transform 1.2s ease-out,opacity 1.2s;';
        document.body.appendChild(h);
        requestAnimationFrame(function () { h.style.transform = 'translateY(-70px)'; h.style.opacity = '0'; });
        setTimeout(function () { h.remove(); }, 1300);
      })();
    }
  }
  function bindInteractions() {
    bubble = document.createElement('div');
    bubble.style.cssText = 'position:fixed;right:160px;bottom:250px;z-index:9999;max-width:60vw;padding:6px 12px;border:1px solid rgba(90,70,50,.25);border-radius:12px;background:rgba(255,253,248,.95);color:#5a4632;font-size:12px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap;';
    document.body.appendChild(bubble);
    window.addEventListener('message', function (ev) {
      var d = ev.data || {};
      if (d.type !== 'catPing') return;
      catInteract(d.kind);
    });
    /* iframe 指针事件已穿透：猫区域点击/双击由父页按坐标判定。 */
    var lastTap = 0, tapTimer = null;
    function inCatRect(e) {
      if (!wrap) return false;
      var r = wrap.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }
    document.addEventListener('click', function (e) {
      if (btn && (e.target === btn || btn.contains(e.target))) return;
      if (!inCatRect(e)) return;
      var now = Date.now();
      if (now - lastTap < 350) {
        if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; }
        lastTap = 0;
        catInteract('dbl');
      } else {
        lastTap = now;
        tapTimer = setTimeout(function () { tapTimer = null; catInteract('click'); }, 300);
      }
    });
    setInterval(function () { if (Math.random() < 0.6) say(IDLE[Math.floor(Math.random() * IDLE.length)], 2600); }, 20000);
    setTimeout(function () { say('我是 ' + NAME + '，' + INTRO + '~ 点我有惊喜~', 4000); }, 4000);
  }
  function mount() {
    if (catHidden && !DEBUGQ) { ensureReopen(); return; }
    if (catHidden && DEBUGQ) { catHidden = false; try { localStorage.removeItem('catHidden'); } catch (e) {} }
    if (document.getElementById('catWrap')) return; /* 幂等：pageshow/idle/自愈多次触发只挂一次 */
    wrap = document.createElement('div');
    wrap.id = 'catWrap';
    wrap.style.cssText = 'position:fixed;right:0;bottom:0;width:150px;height:300px;z-index:2147483647;pointer-events:none;';
    var frame = document.createElement('iframe');
    frame.id = 'catFrame';
    frame.src = runnerUrl(MODELS[idx].model);
    frame.style.cssText = 'width:100%;height:100%;border:none;background:transparent;pointer-events:none;';
    frame.setAttribute('title', NAME + ' · ' + INTRO);
    frame.setAttribute('scrolling', 'no');
    wrap.appendChild(frame);

    btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '🐾 ' + MODELS[idx].name;
    btn.setAttribute('aria-label', '换一只猫');
    btn.style.cssText = 'position:absolute;right:100%;margin-right:8px;top:50%;transform:translateY(-50%);padding:6px 12px;border:1px solid rgba(90,70,50,.25);border-radius:999px;background:rgba(255,253,248,.95);color:#5a4632;font-size:12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.12);transition:opacity .25s;white-space:nowrap;';
    btn.style.opacity = '1'; btn.style.pointerEvents = 'auto';
    btn.addEventListener('click', switchCat);
    wrap.appendChild(btn);
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', '关闭看板猫');
    closeBtn.style.cssText = 'position:absolute;right:2px;top:2px;z-index:5;width:22px;height:22px;border-radius:50%;border:1px solid rgba(90,70,50,.25);background:rgba(255,253,248,.9);color:#5a4632;font-size:13px;line-height:1;cursor:pointer;pointer-events:auto;padding:0;';
    closeBtn.onclick = function () { setCatHidden(true); };
    wrap.appendChild(closeBtn);
    document.body.appendChild(wrap);

    bindInteractions();

    if (window.__catBadge) window.__catBadge.textContent = 'mounted · hidden:' + (catHidden ? 1 : 0) + ' · model:' + MODELS[idx].name;
  }
  /* 消息通知钩子（可选）：参考实现是在这里轮询你的未读数接口，
   有未读时在猫上方弹一个通知气泡。本站私信弹窗的写法可参考原仓库历史版本。 */

/* 自愈：wrap 被移除（如页面重渲染）时重新挂载；bfcache 回退同理。 */
  setInterval(function () { if (!catHidden && !document.getElementById('catWrap')) mount(); }, 3000);
  window.addEventListener('pageshow', function () { if (!catHidden && !document.getElementById('catWrap')) mount(); });
  /* 调试徽章（?catdebug=1）：显示 iframe 收到的坐标状态。 */
  if (DEBUGQ) {
    var badge = document.createElement('div');
    badge.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647;background:rgba(255,255,255,.92);border:1px solid #caa;font:11px/1.5 monospace;color:#333;padding:6px 8px;border-radius:8px;white-space:pre;pointer-events:none;';
    badge.textContent = 'cat debug: waiting…';
    window.__catBadge = badge;
    document.body.appendChild(badge);
    window.addEventListener('message', function (ev) {
      var d = ev.data || {};
      if (d.type !== 'catStats') return;
      badge.textContent = 'real:' + d.d.real + ' syn:' + d.d.syn + ' mode:' + d.d.mode + '\nx:' + d.d.x + ' y:' + d.d.y;
    });
  }
  /* 父页鼠标坐标转发进 iframe（50ms 节流）→ 猫眼神/头部跟随鼠标。 */
  var lastSent = 0;
  document.addEventListener('mousemove', function (e) {
    var now = Date.now();
    if (now - lastSent < 50) return;
    lastSent = now;
    lastActivity = Date.now();
    if (sleeping) wake();
    var f = document.getElementById('catFrame');
    if (!f || !f.contentWindow) return;
    var r = f.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    /* 方向投影：鼠标方向单位向量 × 4000px，恒落在画布外 → 引擎按方向映射，无死区。 */
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) { dx = 0; dy = -1; len = 1; }
    var S = 4000;
    var nx = cx + (dx / len) * S - r.left;
    var ny = cy + (dy / len) * S - r.top;
    try { f.contentWindow.postMessage({ type: 'catMouse', x: nx, y: ny }, '*'); } catch (err) {}
  }, { passive: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  /* 首屏渲染后空闲时预取其余品种（黑猫/白猫/三花…），之后切猫几乎不用等 */
  setTimeout(prefetchOthers, 2800);
  /* 自愈升级：wrap 被移除立即重挂；被设为 display:none 强制恢复显示。 */
  setInterval(function () {
    if (catHidden) return;
    var w = document.getElementById('catWrap');
    if (!w) { mount(); return; }
    try {
      var cs = getComputedStyle(w);
      if (cs.display === 'none' || cs.visibility === 'hidden') w.style.display = '';
    } catch (e) {}
  }, 2000);
  if (window.MutationObserver) {
    try {
      new MutationObserver(function () {
        if (!catHidden && !document.getElementById('catWrap')) mount();
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
})();