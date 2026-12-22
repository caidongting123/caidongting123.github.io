/* 蔡东廷 · 脑内星图导演脚本（全局双主题 · 30s 七段物理刻度 · 极简联系浮层 · 随机探索） */
(() => {
'use strict';

const REEL_DUR = 30000; // ms
const IDLE_CYCLE_MS = 6500;
const PUBLIC_EMAIL = 'caidongting123@gmail.com';
const QR_META = {
  wechat: { src: 'assets/qr-wechat.png', cap: '微信扫一扫添加好友' },
  xhs: { src: 'assets/qr-xhs.png', cap: '小红书扫码打开「FutureLab 工业 Ai」' },
};

const DATA = window.DT_DATA || { PLANETS: [] };
const PLANETS = DATA.PLANETS;
const ALL_FRAGS = PLANETS.flatMap(p =>
  (p.frags || []).map(f => ({ key: `${p.id}:${f.id}`, sysId: p.id, name: f.n, hasImg: !!f.img }))
);

const CURIOUS_HOOKS = [
  { id: 'scapp', text: '预测 100、已下单 70，为什么不能加起来？', sub: '点这里拆开看 · 需求冲销' },
  { id: 'know', text: '只盯优先级计划表，漏掉哪条线就会排不下？', sub: '点这里拆开看 · 计划双轨' },
  { id: 'id', text: '12 个蓝色泡沫模型，怎么影响了我写软件？', sub: '点这里拆开看 · 原型习惯' },
  { id: 'lab', text: '包豪斯与功能主义，怎么落到了我的界面里？', sub: '点这里拆开看 · 审美墙' },
  { id: 'ai', text: 'AI 写代码越来越快，什么反而更稀缺？', sub: '点这里拆开看 · 工具链实战' },
  { id: 'factory', text: '为什么我删掉了给仓库做的手机界面？', sub: '点这里拆开看 →' },
];

const BEATS = [
  {
    at: 0, end: 4000, num: '01', short: '星系',
    kicker: '01 / 07 · 蔡东廷 · 脑内星图',
    sub: '从画一台蓝牙音箱，到搭一家机器人厂的供应链。',
    run(W) {
      document.body.classList.remove('reel-closeup');
      window.__INTRO_BEAM__ = null;
      window.__HOOK_WHISPER__ = null;
      W.setView(0, 0.01);
      W.flyCam([0, 0, 0], 2100, 0.14, 0.36, 0.01);
      requestAnimationFrame(() => {
        if (!reelActive || paused) return;
        W.flyCam([0, 0, 0], 1480, 0.50, 0.34, 3.6);
      });
    },
  },
  {
    at: 4000, end: 8200, num: '02', short: '跨界光',
    kicker: '02 / 07 · 一条跨界的光',
    sub: '大学拆开的零件树，几年后在工厂变成了 BOM 算料。',
    run(W) {
      document.body.classList.remove('reel-closeup');
      window.__HOOK_WHISPER__ = null;
      W.setView(0, 0.45);
      W.flyCam([0, 0, 0], 1420, 0.80, 0.30, 3.6);
      window.__INTRO_BEAM__ = {
        a: 'id:exploded',
        b: 'scapp:bom',
        v: 'v-link',
        la: '工业设计 · 音箱分解图',
        lb: '供应链数字化 · BOM 算料',
        lv: '跨界碎片连起来，才成方案',
        t0: performance.now(),
        alpha: 1,
      };
    },
  },
  {
    at: 8200, end: 12600, num: '03', short: '留纸单',
    kicker: '03 / 07 · 现场作品 · 留住纸单',
    sub: '去货架间聊完，我删掉了手机界面——留住 A4 纸单，只用四池同步状态。',
    run(W) {
      fadeOutBeam();
      window.__HOOK_WHISPER__ = null;
      document.body.classList.add('reel-closeup');
      if (W.variant !== 0) W.setView(0, 0.01);
      W.focusNode('factory:pick', 95, 1.45);
    },
  },
  {
    at: 12600, end: 17000, num: '04', short: '3D排拉',
    kicker: '04 / 07 · 现场作品 · 3D 排拉工具',
    sub: '98 道工序、19 个工位，直接搬进可拖拽的 3D 产线里预演。',
    run(W) {
      window.__INTRO_BEAM__ = null;
      window.__HOOK_WHISPER__ = null;
      document.body.classList.add('reel-closeup');
      if (W.variant !== 0) W.setView(0, 0.01);
      W.focusNode('factory:flp', 95, 1.45);
    },
  },
  {
    at: 17000, end: 21400, num: '05', short: '神经元',
    kicker: '05 / 07 · 同一批碎片 · 神经元视角',
    sub: '45° 看同一批碎片：左脑算系统与逻辑，右脑想体验与表达。',
    run(W) {
      document.body.classList.remove('reel-closeup');
      window.__INTRO_BEAM__ = null;
      window.__HOOK_WHISPER__ = null;
      W.setView(1, 1.45);
    },
  },
  {
    at: 21400, end: 26000, num: '06', short: '供应链',
    kicker: '06 / 07 · 同一批碎片 · 供应链全局',
    sub: '再按战略、战术、运营、执行六层展开，每块碎片都落回真实工厂。',
    run(W) {
      document.body.classList.remove('reel-closeup');
      window.__INTRO_BEAM__ = null;
      window.__HOOK_WHISPER__ = null;
      W.setView(2, 1.45);
    },
  },
  {
    at: 26000, end: 30000, num: '07', short: '探索',
    kicker: '07 / 07 · 交给你来探索',
    sub: '8 个领域、45 块碎片。挑一颗好奇的星球，或点下方「随机逛一个」。',
    run(W) {
      document.body.classList.remove('reel-closeup');
      window.__INTRO_BEAM__ = null;
      W.setView(0, 1.4);
      fadeInHook(CURIOUS_HOOKS[0]);
    },
  },
];

const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLbl = document.getElementById('themeToggleLbl');
const brandBtn = document.getElementById('brandBtn');
const contactBtn = document.getElementById('contactBtn');
const contactScrim = document.getElementById('contactScrim');
const contactCard = document.getElementById('contactCard');
const contactClose = document.getElementById('contactClose');
const copyEmailBtn = document.getElementById('copyEmailBtn');
const ccQrPanel = document.getElementById('ccQrPanel');
const ccQrImg = document.getElementById('ccQrImg');
const ccQrCap = document.getElementById('ccQrCap');
const ccStatus = document.getElementById('ccStatus');

const reelHud = document.getElementById('reelHud');
const reelScrim = document.getElementById('reelScrim');
const reelCard = document.getElementById('reelCard');
const reelKicker = document.getElementById('reelKicker');
const reelTime = document.getElementById('reelTime');
const reelSub = document.getElementById('reelSub');
const dialRail = document.getElementById('dialRail');
const pauseBtn = document.getElementById('pauseReel');
const pauseTxt = document.getElementById('pauseTxt');
const skipReelBtn = document.getElementById('skipReel');

const exploreHud = document.getElementById('exploreHud');
const expDots = document.getElementById('expDots');
const expCount = document.getElementById('expCount');
const replayReelBtn = document.getElementById('replayReelBtn');
const tourBtn = document.getElementById('tourBtn');
const tourLabel = document.getElementById('tourLabel');

let reelActive = false;
let paused = false;
let pausedByContact = false;
let elapsed = 0;
let curBeat = -1;
let lastTs = 0;
let beamFadeRaf = 0;
let hookFadeRaf = 0;
let idleTimer = 0;
let idleIdx = 0;
let randomBag = [];
let lastRandomKey = null;
let hasRandomClicked = false;
let qrMode = null;
const visited = new Set();

/* ---------- 全局主题切换联动 ---------- */
function syncThemeButton(mode) {
  if (!themeToggleBtn) return;
  themeToggleLbl.textContent = mode === 'light' ? '纸白' : '深空';
  themeToggleBtn.dataset.theme = mode;
  themeToggleBtn.setAttribute('aria-pressed', String(mode === 'light'));
}
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    if (!window.__WORLD__) return;
    window.__WORLD__.setTheme(window.__WORLD__.theme === 'light' ? 'dark' : 'light');
  });
}
window.addEventListener('world:theme', e => syncThemeButton(e.detail.theme));
if (window.__WORLD__) syncThemeButton(window.__WORLD__.theme);

/* ---------- 7 段包豪斯物理刻度 ---------- */
const segEls = BEATS.map((b, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dial-seg';
  btn.dataset.beat = String(idx);
  btn.title = `跳到第 ${b.num} 幕 · ${b.short}`;
  btn.innerHTML = `
    <div class="dial-track"><div class="dial-fill"></div></div>
    <div class="dial-ticks" aria-hidden="true"><i class="maj"></i><i></i><i></i><i></i><i class="maj"></i></div>
    <div class="dial-lbl"><b>${b.num}</b><span>${b.short}</span></div>
  `;
  btn.addEventListener('click', () => jumpToBeat(idx));
  dialRail.appendChild(btn);
  return { btn, fill: btn.querySelector('.dial-fill') };
});

/* ---------- 8 点探索进度 ---------- */
const dotMap = new Map();
PLANETS.forEach(p => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'exp-dot';
  b.title = `${p.name}（点击飞往）`;
  b.setAttribute('aria-label', `飞往${p.name}`);
  b.dataset.sys = p.id;
  b.addEventListener('click', () => {
    stopReel(true);
    clearIdleHook();
    const W = window.__WORLD__;
    if (!W) return;
    if (W.variant === 2) {
      W.setView(0, 0.9);
      setTimeout(() => W.focusNode(p.id, 440, 1.15), 240);
    } else {
      W.focusNode(p.id, 440, 1.2);
    }
    markVisited(p.id);
  });
  expDots.appendChild(b);
  dotMap.set(p.id, b);
});
function markVisited(sysId) {
  if (!sysId || !dotMap.has(sysId)) return;
  visited.add(sysId);
  dotMap.get(sysId).classList.add('visited');
  expCount.textContent = `${visited.size} / ${PLANETS.length}`;
}

/* ---------- Fisher-Yates 随机探索 ---------- */
function refillBag() {
  const pool = [...ALL_FRAGS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const curFocus = window.__WORLD__ && window.__WORLD__.focus;
  if (pool.length > 1 && (pool[0].key === lastRandomKey || pool[0].key === curFocus)) {
    const swapIdx = pool.findIndex(x => x.key !== lastRandomKey && x.key !== curFocus);
    if (swapIdx > 0) [pool[0], pool[swapIdx]] = [pool[swapIdx], pool[0]];
  }
  randomBag = pool;
}
function drawNextRandom() {
  if (!ALL_FRAGS.length) return null;
  if (!randomBag.length) refillBag();
  const curFocus = window.__WORLD__ && window.__WORLD__.focus;
  let item = randomBag.shift();
  if (item && (item.key === lastRandomKey || item.key === curFocus) && randomBag.length) {
    const alt = randomBag.shift();
    randomBag.push(item);
    item = alt;
  }
  if (item) lastRandomKey = item.key;
  return item;
}
function goRandomFrag() {
  const W = window.__WORLD__;
  if (!W) return null;
  stopReel(true);
  clearIdleHook();
  const item = drawNextRandom();
  if (!item) return null;
  W.focusNode(item.key, item.hasImg ? 95 : 145, 1.35);
  markVisited(item.sysId);
  if (!hasRandomClicked) {
    hasRandomClicked = true;
    tourLabel.textContent = '再随机一个';
  }
  tourBtn.classList.remove('spin');
  void tourBtn.offsetWidth;
  tourBtn.classList.add('spin');
  return item;
}

/* ---------- 光束与气泡柔化渐变 ---------- */
function fadeOutBeam() {
  cancelAnimationFrame(beamFadeRaf);
  const ib = window.__INTRO_BEAM__;
  if (!ib) return;
  const startA = ib.alpha !== undefined ? ib.alpha : 1;
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / 420);
    if (window.__INTRO_BEAM__ === ib) {
      ib.alpha = startA * (1 - p);
      if (p >= 1) window.__INTRO_BEAM__ = null;
      else beamFadeRaf = requestAnimationFrame(step);
    }
  };
  beamFadeRaf = requestAnimationFrame(step);
}
function fadeInHook(hook) {
  cancelAnimationFrame(hookFadeRaf);
  const obj = { id: hook.id, text: hook.text, sub: hook.sub, alpha: 0 };
  window.__HOOK_WHISPER__ = obj;
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / 520);
    if (window.__HOOK_WHISPER__ === obj) {
      obj.alpha = p * p * (3 - 2 * p);
      if (p < 1) hookFadeRaf = requestAnimationFrame(step);
    }
  };
  hookFadeRaf = requestAnimationFrame(step);
}
function clearIdleHook() {
  cancelAnimationFrame(hookFadeRaf);
  window.__HOOK_WHISPER__ = null;
}

/* ---------- 序幕播放引擎 ---------- */
function fmtTime(ms) {
  const s = Math.max(0, Math.min(30, Math.floor(ms / 1000)));
  return `00:${String(s).padStart(2, '0')}`;
}
function setPaused(next) {
  paused = !!next;
  reelCard.classList.toggle('paused', paused);
  pauseBtn.classList.toggle('is-paused', paused);
  pauseTxt.textContent = paused ? '继续' : '暂停';
  if (!paused) lastTs = performance.now();
}
function applyBeat(idx, immediateText = false) {
  const b = BEATS[idx];
  curBeat = idx;
  reelKicker.textContent = b.kicker;
  if (immediateText || reelSub.textContent === b.sub) {
    reelSub.classList.remove('swap');
    reelSub.textContent = b.sub;
  } else {
    reelSub.classList.add('swap');
    setTimeout(() => { reelSub.textContent = b.sub; reelSub.classList.remove('swap'); }, 120);
  }
  if (window.__WORLD__) b.run(window.__WORLD__);
}
function updateDialUI() {
  reelTime.textContent = `${fmtTime(elapsed)} / 00:30`;
  BEATS.forEach((b, i) => {
    const { btn, fill } = segEls[i];
    btn.classList.toggle('done', elapsed >= b.end);
    btn.classList.toggle('active', i === curBeat);
    if (elapsed >= b.end) fill.style.width = '100%';
    else if (elapsed <= b.at) fill.style.width = '0%';
    else fill.style.width = `${(((elapsed - b.at) / (b.end - b.at)) * 100).toFixed(2)}%`;
  });
}
function showExploreHud() {
  document.body.classList.remove('reel-closeup');
  reelHud.classList.add('out');
  reelScrim.classList.add('out');
  exploreHud.classList.add('on');
}
function hideExploreHud() {
  exploreHud.classList.remove('on');
  reelHud.classList.remove('out');
  reelScrim.classList.remove('out');
}
function stopReel(clearHook = false) {
  if (!reelActive) return;
  reelActive = false;
  setPaused(false);
  pausedByContact = false;
  fadeOutBeam();
  document.body.classList.remove('reel-closeup');
  if (clearHook) clearIdleHook();
  showExploreHud();
  const curFocus = window.__WORLD__ && window.__WORLD__.focus;
  if (curFocus && curFocus.includes(':')) markVisited(curFocus.split(':')[0]);
  startIdleCycle();
}
function startReel(startBeatNum = 1) {
  stopIdleCycle();
  clearIdleHook();
  document.body.classList.remove('reel-closeup');
  window.__INTRO_BEAM__ = null;
  const idx = Math.max(0, Math.min(BEATS.length - 1, startBeatNum - 1));
  reelActive = true;
  setPaused(false);
  pausedByContact = false;
  hideExploreHud();
  elapsed = BEATS[idx].at;
  applyBeat(idx, true);
  updateDialUI();
  lastTs = performance.now();
}
function jumpToBeat(idx) {
  const safe = Math.max(0, Math.min(BEATS.length - 1, idx));
  stopIdleCycle();
  if (!reelActive) {
    reelActive = true;
    hideExploreHud();
  }
  elapsed = BEATS[safe].at;
  applyBeat(safe, true);
  updateDialUI();
  lastTs = performance.now();
}

/* ---------- 闲置好奇反问轮播 ---------- */
function stopIdleCycle() {
  if (idleTimer) { clearInterval(idleTimer); idleTimer = 0; }
}
function startIdleCycle() {
  stopIdleCycle();
  idleTimer = setInterval(() => {
    const W = window.__WORLD__;
    if (!W || reelActive || !contactCard.hidden) return;
    const isOverview = W.variant === 0 && W.cam.d > 1100 && !W.focus;
    if (!isOverview) { if (window.__HOOK_WHISPER__) clearIdleHook(); return; }
    const hook = CURIOUS_HOOKS[idleIdx % CURIOUS_HOOKS.length];
    idleIdx++;
    fadeInHook(hook);
  }, IDLE_CYCLE_MS);
}

/* ---------- 主帧循环（计时 + 近景淡出） ---------- */
function tick(now) {
  if (reelActive && !paused) {
    const dt = Math.min(100, Math.max(0, now - lastTs));
    elapsed += dt;
    if (elapsed >= REEL_DUR) {
      elapsed = REEL_DUR;
      updateDialUI();
      reelActive = false;
      setPaused(false);
      showExploreHud();
      idleIdx = 1;
      startIdleCycle();
    } else {
      const idx = BEATS.findIndex(b => elapsed >= b.at && elapsed < b.end);
      if (idx !== -1 && idx !== curBeat) applyBeat(idx, false);
      updateDialUI();
    }
  }
  lastTs = now;
  const W = window.__WORLD__;
  if (W) {
    const deep = W.cam.d < 400;
    document.body.classList.toggle('deep', deep);
    if ((deep || W.variant !== 0 || W.cam.d <= 1100) && !reelActive && window.__HOOK_WHISPER__) {
      clearIdleHook();
    }
  }
  requestAnimationFrame(tick);
}

/* ---------- 极简联系浮层与二维码展开 ---------- */
function setQr(mode) {
  qrMode = mode;
  contactCard.querySelectorAll('[data-qr]').forEach(btn => {
    const on = btn.dataset.qr === mode;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  if (!mode) {
    ccQrPanel.hidden = true;
    ccQrImg.removeAttribute('src');
    ccStatus.textContent = '点微信 / 小红书展开扫码，或一键复制邮箱';
    return;
  }
  const info = QR_META[mode];
  ccQrImg.src = info.src;
  ccQrImg.alt = info.cap;
  ccQrCap.textContent = info.cap;
  ccQrPanel.hidden = false;
  ccStatus.textContent = info.cap;
}
function setContactOpen(open) {
  contactCard.hidden = !open;
  contactScrim.classList.toggle('open', open);
  contactBtn.setAttribute('aria-expanded', String(open));
  if (open) {
    if (reelActive && !paused) { setPaused(true); pausedByContact = true; }
  } else {
    setQr(null);
    if (pausedByContact) {
      pausedByContact = false;
      if (reelActive) setPaused(false);
    }
  }
}

contactBtn.addEventListener('click', () => setContactOpen(contactCard.hidden));
brandBtn.addEventListener('click', () => setContactOpen(true));
contactClose.addEventListener('click', () => setContactOpen(false));
contactScrim.addEventListener('click', () => setContactOpen(false));
contactCard.querySelectorAll('[data-qr]').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.qr;
    setQr(qrMode === next ? null : next);
  });
});
copyEmailBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(PUBLIC_EMAIL); } catch {}
  ccStatus.textContent = `已复制 ${PUBLIC_EMAIL} ✓`;
  const old = copyEmailBtn.textContent;
  copyEmailBtn.textContent = '已复制 ✓';
  setTimeout(() => { copyEmailBtn.textContent = old; }, 1600);
});

/* ---------- 交互与键盘 ---------- */
pauseBtn.addEventListener('click', () => { if (reelActive) setPaused(!paused); });
skipReelBtn.addEventListener('click', () => stopReel(true));
replayReelBtn.addEventListener('click', () => startReel(1));
tourBtn.addEventListener('click', () => goRandomFrag());

window.addEventListener('world:interact', () => {
  if (reelActive && !paused) stopReel(true);
});
document.getElementById('metaphors').addEventListener('click', e => {
  if (e.target.closest('[data-v]')) {
    if (reelActive) stopReel(true);
    clearIdleHook();
  }
});
document.getElementById('home').addEventListener('click', () => {
  if (reelActive) stopReel(true);
});
window.addEventListener('world:visit', e => {
  if (reelActive) return; // 序幕自动飞入不污染用户的 0 / 8 探索计数
  const d = e.detail;
  if (d && d.sys) markVisited(d.sys);
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !contactCard.hidden) {
    e.stopPropagation();
    setContactOpen(false);
    return;
  }
  if (e.code === 'Space' && reelActive && contactCard.hidden) {
    e.preventDefault();
    setPaused(!paused);
  }
}, true);

/* ---------- 调试状态接口 ---------- */
window.__DIRECTOR__ = {
  get active() { return reelActive; },
  get paused() { return paused; },
  get elapsed() { return Math.round(elapsed); },
  get beat() { return curBeat; },
  get drawerOpen() { return !contactCard.hidden; },
  get qrMode() { return qrMode; },
  get theme() { return window.__WORLD__ && window.__WORLD__.theme; },
  get visitedCount() { return visited.size; },
  get visited() { return [...visited]; },
  get hook() { return window.__HOOK_WHISPER__ && window.__HOOK_WHISPER__.id; },
  get lastRandom() { return lastRandomKey; },
  get totalFrags() { return ALL_FRAGS.length; },
  pickRandom: () => goRandomFrag(),
  skip: () => stopReel(true),
  replay: () => startReel(1),
};

/* ---------- 启动 ---------- */
const params = new URLSearchParams(location.search);
const qSkip = params.get('skip') === '1';
const qBeat = parseInt(params.get('beat'), 10);

if (qSkip) {
  reelActive = false;
  window.__INTRO_BEAM__ = null;
  window.__HOOK_WHISPER__ = null;
  showExploreHud();
  startIdleCycle();
  if (window.__WORLD__) window.__WORLD__.setView(0, 0.01);
} else if (qBeat >= 1 && qBeat <= BEATS.length) {
  startReel(qBeat);
} else {
  startReel(1);
}
lastTs = performance.now();
requestAnimationFrame(tick);
})();
