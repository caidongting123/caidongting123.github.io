/* 蔡东廷 · 上帝视角 — 自由旋转 / 连续缩放的知识世界
   没有层级菜单：对准哪里、滚近哪里，细节就在哪里浮出来。
   同一份数据，三种隐喻：A 星系 · B 神经元 · C 供应链全局，可互相变形。 */
(() => {
'use strict';
const { QL, PLANETS, WORMHOLES, VIEWS } = window.DT_DATA;
const ALL_FRAGS = PLANETS.flatMap(p => p.frags);
const FRAG_COUNT = ALL_FRAGS.length;
PLANETS.forEach(p => p.frags.forEach(f => { f.key = p.id + ':' + f.id; f.worms = []; }));
WORMHOLES.forEach(([a, b]) => { const fa = ALL_FRAGS.find(f => f.key === a), fb = ALL_FRAGS.find(f => f.key === b); if (fa && fb) { fa.worms.push(b); fb.worms.push(a); } });
const THEMES = {
  dark: {
    mode: 'dark',
    sil: '232,238,246',
    acc: '236,82,40',
    accText: '255,224,212',
    accSoft: '255,214,200',
    discBg: '5,6,8',
    cardBg: 'rgba(5,6,8,.88)',
    shadow: '#050608',
    bgStops: ['#11151d', '#08090d', '#050608'],
    edgeBoost: 1,
    silkBoost: 1,
    starAlpha: 1,
  },
  light: {
    mode: 'light',
    sil: '17,20,25',
    acc: '201,58,20',
    accText: '168,43,10',
    accSoft: '168,43,10',
    discBg: '235,232,225',
    cardBg: 'rgba(248,246,242,.96)',
    shadow: '#DDD9D0',
    bgStops: ['#E6E3DC', '#DDD9D0', '#CFCAC0'],
    edgeBoost: 1.55,
    silkBoost: 1.65,
    starAlpha: 0.28,
  },
};
const initialTheme = (() => {
  const qt = new URLSearchParams(location.search).get('theme');
  if (qt === 'light' || qt === 'dark') return qt;
  try { const st = localStorage.getItem('dt-theme'); if (st === 'light' || st === 'dark') return st; } catch {}
  return 'dark';
})();
let TH = THEMES[initialTheme], SIL = TH.sil, ACC = TH.acc;
document.documentElement.dataset.theme = TH.mode;
const SANS = '"Inter","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const MONO = '"JetBrains Mono","Cascadia Mono",Consolas,monospace';
const TAU = Math.PI * 2;

/* ---------- seeded random ---------- */
let seed = 20261221;
function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rdir() { const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - u * u); return [r * Math.cos(a), u, r * Math.sin(a)]; }
function fibPts(n) { const o = [], ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = ga * i; o.push([Math.cos(t) * r, y, Math.sin(t) * r]); } return o; }
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ======================= 三种隐喻的空间布局 ======================= */
const V = 3; // 0 星系 1 神经元 2 供应链全局
const NODES = [], EDGES = [], BY = {};
function node(o) { o.p = [0, 0, 0]; NODES.push(o); BY[o.id] = o; return o; }

const L_NEU = {
  know: [-265, 35, 130],
  scapp: [-175, 25, 385],
  factory: [-255, 75, -135],
  ai: [-185, -15, -390],
  id: [215, 85, -335],
  mind: [200, 175, 225],
  lab: [240, -30, -20],
  life: [275, -180, 310],
};
const SIDE = {}; PLANETS.forEach(p => { SIDE[p.id] = p.side || 1; });
const ME = node({ id: 'me', type: 'me', label: '蔡东廷', sub: 'DONGTING CAI', r: 14, pos: [[0, 0, 0], [0, -330, -150], [0, 860, -260]] });
const MAIN_PLANETS = PLANETS.filter(p => p.id !== 'life');
PLANETS.forEach((p, i) => {
  const isLife = p.id === 'life';
  const mi = MAIN_PLANETS.indexOf(p);
  const a = isLife ? Math.PI * 0.72 : mi / MAIN_PLANETS.length * TAU - Math.PI * 0.18;
  const gal = isLife ? [Math.cos(a) * 720, -110, Math.sin(a) * 720] : [Math.cos(a) * 575, Math.sin(mi * 2 + 1) * 72, Math.sin(a) * 575];
  const initC = [0, 0, 0];
  const sys = node({ id: p.id, type: 'sys', label: p.name, sub: `${p.code} · ${String(p.frags.length).padStart(2, '0')}`, en: p.en, r: p.r || 32, bloom: 0, pos: [gal, L_NEU[p.id], initC], planet: p });
  const n = p.frags.length;
  const fp = fibPts(n), rot = rnd() * TAU;
  const spread = isLife ? 95 : (p.r >= 38 ? 150 : 128);
  p.frags.forEach((f, j) => {
    let d = fp[j]; d = [d[0] * Math.cos(rot) - d[2] * Math.sin(rot), d[1], d[0] * Math.sin(rot) + d[2] * Math.cos(rot)];
    const g = add3(gal, [d[0] * spread, d[1] * (isLife ? 56 : 86), d[2] * spread]);
    const jr = isLife ? 52 + rnd() * 24 : 74 + rnd() * 38, nd = norm3(add3(d, mul3(rdir(), .32)));
    const ne = add3(L_NEU[p.id], mul3(nd, jr));
    if (SIDE[p.id] * ne[0] < 48) ne[0] = SIDE[p.id] * (48 + rnd() * 48);
    node({ id: f.key, type: 'frag', label: f.n, sub: f.f, r: isLife ? 7.5 : 9, pos: [g, ne, [...g]], frag: f, sys });
  });
});
const VIEW_Y = [-80, 65, -25, 90];
VIEWS.forEach((v, k) => {
  const a = k / VIEWS.length * TAU + .65;
  node({ id: v.id, type: 'view', label: v.label, r: 11, pos: [[Math.cos(a) * 215, VIEW_Y[k % VIEW_Y.length], Math.sin(a) * 215], [(k % 2 ? 1 : -1) * 18, 28 + (k % 2) * 34, -180 + k * 120], [-420 + k * 280, 860, 60]], view: v });
});

/* ======================= C 供应链全局：CPIM 计划层级 × 工厂分层（ISA-95） ======================= */
const LAYERS = [
  { y: 860, cn: '原则', en: 'PRINCIPLES', hz: '碎片沉淀成的判断', tag: '' },
  { y: 540, cn: '战略', en: 'STRATEGY', hz: '年 / 季度', tag: 'ERP · L4 经营计划' },
  { y: 220, cn: '战术', en: 'TACTICAL', hz: '月 / 周', tag: 'ERP · L4 计划' },
  { y: -100, cn: '运营', en: 'OPERATIONAL', hz: '周 / 日', tag: '金蝶云星空 · ERP' },
  { y: -420, cn: '执行', en: 'EXECUTION', hz: '班次 / 小时', tag: 'MES · L3 现场' },
  { y: -740, cn: '地基', en: 'FOUNDATION', hz: 'CPIM · 设计训练', tag: '知识底座' },
];
const MODS = [
  ['m-bp', '经营计划', 'BUSINESS PLAN', 1, -400], ['m-sop', 'S&OP 销售与运营', 'S&OP', 1, 0], ['m-rp', '资源计划', 'RESOURCE PLAN', 1, 400],
  ['m-dm', '需求管理', 'DEMAND MGMT', 2, -400], ['m-mps', 'MPS 主生产计划', 'MPS', 2, 0], ['m-rccp', '粗能力计划', 'RCCP', 2, 400],
  ['m-mrp', 'MRP 物料需求', 'MRP', 3, -520], ['m-mdm', '主数据 · BOM', 'MASTER DATA', 3, -260], ['m-crp', '细能力计划', 'CRP', 3, 0], ['m-pur', '采购与 SRM', 'PURCHASING', 3, 260], ['m-inv', '库存与齐套', 'INVENTORY', 3, 520],
  ['m-pac', '车间作业 · 产线', 'SHOP FLOOR · PAC', 4, -420], ['m-wh', '仓库备料', 'WAREHOUSE', 4, -140], ['m-qc', '质量 · 测试', 'QUALITY', 4, 140], ['m-dist', '配送', 'DISTRIBUTION', 4, 420],
];
MODS.forEach(([id, label, en, l, x]) => { const p = [x, LAYERS[l].y, -120]; node({ id, type: 'mod', label, sub: en, r: 10, pos: [p, p, p], layer: l, kids: 0 }); });
// 45 个碎片全部按实际位置落层（核心模块 17 / 左侧方法与设计 13 / 右侧反馈与表达 7 / 地基 5 / 生活 3）
const C_AT = {
  'know:hierarchy': 'm-sop', 'ai:rules': 'm-sop', 'ai:venture': 'm-rp', 'know:ref': 'm-bp',
  'know:liu': 'm-dm', 'scapp:netting': 'm-dm', 'factory:vsm': 'm-rccp',
  'know:imm': 'm-mrp', 'scapp:bom': 'm-mrp', 'scapp:master': 'm-mdm', 'scapp:srm': 'm-pur',
  'factory:flp': 'm-pac', 'factory:line-stop': 'm-pac',
  'factory:pick': 'm-wh',
  'factory:test': 'm-qc', 'factory:conflict': 'm-qc', 'factory:quality': 'm-qc',
};
const C_LEFT = {
  'mind:notes': 860, 'mind:unhook': 860,
  'id:why': 540,
  'id:foam': 220, 'mind:concrete': 220,
  'id:exploded': -100, 'mind:trace': -100, 'mind:cup': -100, 'mind:evidence': -100,
  'id:grip': -420, 'id:ui': -420, 'mind:empathy': -420, 'mind:critical': -420,
};
const C_RIGHT = {
  'ai:agent': 540,
  'ai:tools': 220,
  'ai:proto': -100, 'lab:ep01': -100, 'lab:taste': -100,
  'lab:ep02': -420, 'lab:xhs': -420,
};
const C_FIX = {
  'know:cpim': [-440, -740, 80], 'know:polyu': [-220, -740, 80], 'know:ie': [0, -740, 80], 'id:if': [220, -740, 80], 'lab:craft': [440, -740, 80],
  'life:football': [960, -780, -140], 'life:cycling': [1120, -780, 30], 'life:next': [990, -780, 210],
};
{
  const byMod = {}; Object.entries(C_AT).forEach(([k, m]) => (byMod[m] = byMod[m] || []).push(k));
  Object.entries(byMod).forEach(([m, ks]) => { BY[m].kids = ks.length; ks.forEach((k, i) => { const mp = BY[m].pos[2]; BY[k].pos[2] = [mp[0] + (i - (ks.length - 1) / 2) * 105, mp[1], 75 + (i % 2) * 85]; }); });
  const byLY = {}; Object.entries(C_LEFT).forEach(([k, y]) => { byLY[y] = byLY[y] || 0; BY[k].pos[2] = [-930 - (byLY[y] % 2) * 80, y, -160 + byLY[y] * 145]; byLY[y]++; });
  const byRY = {}; Object.entries(C_RIGHT).forEach(([k, y]) => { byRY[y] = byRY[y] || 0; BY[k].pos[2] = [880 + (byRY[y] % 2) * 60, y, -90 + byRY[y] * 165]; byRY[y]++; });
  Object.entries(C_FIX).forEach(([k, p]) => { BY[k].pos[2] = p; });
  PLANETS.forEach((p, i) => { BY[p.id].pos[2] = [-840 + i * 240, 1200, -320]; });
  ME.pos[2] = [0, 860, -260];
}

/* ---------- edges（每条边在每种隐喻里都有自己的弯曲方式） ---------- */
function edge(a, b, type) {
  const A = BY[a], B = BY[b], ctrl = [];
  for (let v = 0; v < V; v++) {
    const pa = A.pos[v], pb = B.pos[v], mid = lerp3(pa, pb, .5), L = Math.hypot(...sub3(pb, pa));
    let c = mid;
    if (v === 0) { if (type === 'compose') c = mul3(mid, .45); else if (type === 'worm') c = add3(mid, [0, L * .35, 0]); }
    if (v === 1) {
      const sd = SIDE[A.type === 'sys' ? A.id : A.sys ? A.sys.id : ''] || 0;
      if (type === 'worm') c = [0, 150, (pa[2] + pb[2]) * .3];            // 跨半球：穿过胼胝体
      else if (type === 'compose') c = [pa[0] * .3, (pa[1] + pb[1]) * .5 + 40, pa[2] * .6];
      else if (type === 'hub') c = [pb[0] * .25, -90, pb[2] * .3 - 60];
      else if (type === 'core') c = mid;
      else c = sd < 0 ? mid : add3(mid, mul3(rdir(), L * .55));           // 左脑直线推理，右脑曲线联想
    }
    if (v === 2) {
      if (type === 'fb') c = add3(mid, [110, 0, 0]);
      else if (type === 'compose') c = [pa[0] * .4, (pa[1] + pb[1]) * .5, 300];
      else if (type === 'worm') c = add3(mid, [0, 40, 340]);
      else c = mid;
    }
    ctrl.push(c);
  }
  const e = { a: A, b: B, type, ctrl, c: [0, 0, 0], ph: rnd(), side: SIDE[A.type === 'sys' ? A.id : A.sys ? A.sys.id : ''] || 0 };
  EDGES.push(e); return e;
}
PLANETS.forEach(p => { edge('me', p.id, 'hub'); p.frags.forEach(f => edge(p.id, f.key, 'branch')); });
VIEWS.forEach(v => { v.from.forEach(k => edge(k, v.id, 'compose')); edge(v.id, 'me', 'core'); });
WORMHOLES.forEach(([a, b]) => edge(a, b, 'worm'));
Object.entries(C_AT).forEach(([k, m]) => edge(k, m, 'attach'));
[['m-bp', 'm-sop'], ['m-sop', 'm-dm'], ['m-sop', 'm-mps'], ['m-rp', 'm-rccp'], ['m-dm', 'm-mps'], ['m-mps', 'm-rccp'], ['m-mps', 'm-mrp'], ['m-mrp', 'm-mdm'], ['m-mrp', 'm-crp'], ['m-mrp', 'm-pur'], ['m-mrp', 'm-inv'], ['m-crp', 'm-pac'], ['m-pur', 'm-wh'], ['m-inv', 'm-wh'], ['m-wh', 'm-pac'], ['m-pac', 'm-qc'], ['m-inv', 'm-dist']].forEach(([a, b]) => edge(a, b, 'flow'));
[['m-qc', 'ai:proto'], ['m-wh', 'lab:xhs'], ['m-mrp', 'ai:agent'], ['m-mdm', 'ai:tools'], ['m-pac', 'lab:ep01'], ['lab:ep01', 'm-sop'], ['ai:agent', 'm-sop'], ['lab:ep02', 'm-bp']].forEach(([a, b]) => edge(a, b, 'fb'));
const LINKS = []; WORMHOLES.forEach(([a, b]) => { const x = a.split(':')[0], y = b.split(':')[0], k = [x, y].sort().join('-'); if (!LINKS.some(l => l.k === k)) LINKS.push({ k, a: BY[x], b: BY[y] }); });

/* ---------- 氛围点云（每种隐喻一套形状） ---------- */
const AMB = [];
for (let i = 0; i < 3000; i++) {
  let g, n, t;
  // A 星系：盘面尘埃 + 远处星壳
  if (i < 2100) { const r = 180 + Math.pow(rnd(), .7) * 950, a = rnd() * TAU; g = [Math.cos(a) * r, (rnd() + rnd() + rnd() - 1.5) * 34, Math.sin(a) * r]; }
  else g = mul3(rdir(), 1900 + rnd() * 900);
  // B 神经元：带脑沟和左右半球缝的脑形
  { let x, y, z, side = i % 2 ? 1 : -1;
    for (let tries = 0; tries < 14; tries++) {
      const d = rdir(), k = i % 7 === 0 ? .5 + rnd() * .4 : 1;
      x = side * 140 + d[0] * 235 * k; y = d[1] * 340 * k; z = d[2] * 600 * k;
      if (side * x < 34) continue;
      if (y < -250) y = -250 + (y + 250) * .3;
      const fold = Math.sin(x * .034 + Math.sin(z * .013) * 2.2) * Math.sin(y * .03 + z * .01) + .55 * Math.sin(z * .024 + y * .017);
      if (Math.abs(fold) < .13 || rnd() < .1) break;
    }
    n = [x, y, z]; }
  // C 供应链全局：点阵铺成的分层平面（一半吸附在网格线上）
  { const L = LAYERS[i % LAYERS.length]; let x = (rnd() * 2 - 1) * 640, z = (rnd() * 2 - 1) * 300;
    if (rnd() < .6) { if (rnd() < .5) x = Math.round(x / 80) * 80; else z = Math.round(z / 60) * 60; }
    t = [x, L.y + (rnd() - .5) * 5, z]; }
  AMB.push({ pos: [g, n, t], p: [0, 0, 0], a: .25 + rnd() * .6 });
}
const PT_SYS = fibPts(240).map(p => [...p, rnd()]), PT_FRAG = fibPts(70).map(p => [...p, rnd()]), PT_ME = fibPts(160).map(p => [...p, rnd()]), PT_DENSE = fibPts(520).map(p => [...p, rnd()]);
const STARS = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), a: .1 + rnd() * .4, tw: rnd() * TAU }));

/* ======================= 实物 / 截图（自动从 DT_DATA 读取，只在推到最近或再点一次时浮现） ======================= */
const IMGS = {};
let imgP = 0, imgErr = 0;
ALL_FRAGS.forEach(f => {
  if (!f.img) return;
  const o = IMGS[f.key] = { cap: f.cap || f.n, src: f.img, ready: false, img: new Image() };
  o.img.onerror = () => { imgErr++; };
  o.img.onload = () => {
    const w = o.img.naturalWidth, h = o.img.naturalHeight, cols = w >= h ? 78 : 52, rows = Math.max(8, Math.round(cols * h / w));
    const c = document.createElement('canvas'); c.width = cols; c.height = rows; const g = c.getContext('2d'); g.drawImage(o.img, 0, 0, cols, rows);
    const d = g.getImageData(0, 0, cols, rows).data, lum = i => (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11);
    const bgL = (lum(0) + lum((cols - 1) * 4) + lum((rows - 1) * cols * 4) + lum(((rows - 1) * cols + cols - 1) * 4)) / 4;
    o.pts = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const ct = Math.abs(lum((y * cols + x) * 4) - bgL) / 255;
      if (ct > .06 || rnd() < .12) { const sp = PT_DENSE[o.pts.length % PT_DENSE.length]; o.pts.push({ gx: (x + .5) / cols - .5, gy: (y + .5) / rows - .5, a: .18 + .82 * Math.min(1, ct * 2.4), st: rnd(), sp }); }
    }
    Object.assign(o, { w, h, cols, ready: true });
  };
  o.img.src = f.img;
});

/* ======================= canvas / camera ======================= */
const cvs = document.getElementById('world'), ctx = cvs.getContext('2d');
let W = 0, H = 0, DPR = 1, F = 900, portrait = false, bg;
function makeBg() {
  if (!W || !H) return;
  bg = ctx.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .8);
  bg.addColorStop(0, TH.bgStops[0]); bg.addColorStop(.55, TH.bgStops[1]); bg.addColorStop(1, TH.bgStops[2]);
}
function applyTheme(mode) {
  const m = mode === 'light' ? 'light' : 'dark';
  TH = THEMES[m]; SIL = TH.sil; ACC = TH.acc;
  document.documentElement.dataset.theme = m;
  try { localStorage.setItem('dt-theme', m); } catch {}
  makeBg();
  window.dispatchEvent(new CustomEvent('world:theme', { detail: { theme: m } }));
}
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  portrait = W < 760 || W / H < .8;
  F = portrait ? W * 1.25 : Math.min(W * 1.05, H * 1.05);
  makeBg();
}
const HOME = [{ T: [0, 0, 0], d: 1560, yaw: .48, pitch: .36 }, { T: [0, 10, 0], d: 1780, yaw: .52, pitch: .38 }, { T: [0, 40, 0], d: 2850, yaw: .34, pitch: .24 }];
const cam = { T: [0, 0, 0], d: 2600, yaw: .2, pitch: .5 };
let C = [0, 0, 0], fw = [0, 0, 1], rt = [1, 0, 0], up = [0, 1, 0];
function basis() {
  const cp = Math.cos(cam.pitch);
  C = [cam.T[0] + cam.d * cp * Math.sin(cam.yaw), cam.T[1] + cam.d * Math.sin(cam.pitch), cam.T[2] + cam.d * cp * Math.cos(cam.yaw)];
  fw = norm3(sub3(cam.T, C)); rt = norm3(cross3(fw, [0, 1, 0])); up = cross3(rt, fw);
}
function proj(p) {
  const v = sub3(p, C), z = dot3(v, fw);
  if (z < 8) return null;
  const s = F / z;
  return [W / 2 + dot3(v, rt) * s, H / 2 - dot3(v, up) * s, s, z];
}
function fog(z) { return Math.max(.12, Math.min(1, 1.3 - z / (cam.d * 2.1))); }
function rayPoint(sx, sy) { // 屏幕点 → 目标平面上的世界点
  const dx = (sx - W / 2) / F, dy = -(sy - H / 2) / F;
  const dir = norm3(add3(fw, add3(mul3(rt, dx), mul3(up, dy))));
  const t = cam.d / dot3(dir, fw);
  return add3(C, mul3(dir, t));
}

/* ======================= state ======================= */
let mix = [1, 0, 0], morph = null, vCur = 0;
let T = 0, last = performance.now(), idle = 0;
let vel = { yaw: 0, pitch: 0 }, zoomQ = { k: 0, P: null }, fly = null;
let hover = null, focus = null, HITS = [], lastFocusId = null;
const loc = document.getElementById('loc'), tele = document.getElementById('tele');

function emitVisit(n) {
  if (!n) return;
  const sysId = n.type === 'sys' ? n.id : (n.sys ? n.sys.id : null);
  window.dispatchEvent(new CustomEvent('world:visit', { detail: { id: n.id, sys: sysId, type: n.type } }));
}
function setVariant(v, dur = 1.9) {
  if (v === vCur && !morph) return;
  vCur = v; morph = { from: [...mix], t0: T, dur };
  document.querySelectorAll('#metaphors button').forEach(b => b.classList.toggle('on', +b.dataset.v === v));
  flyTo(HOME[v].T, HOME[v].d, HOME[v], dur);
}
function flyTo(T1, d1, angles, dur = 1.3, nodeRef = null) {
  let y1 = angles ? angles.yaw : cam.yaw; y1 = cam.yaw + Math.atan2(Math.sin(y1 - cam.yaw), Math.cos(y1 - cam.yaw));
  fly = { T0: [...cam.T], d0: cam.d, T1, d1, yaw0: cam.yaw, pitch0: cam.pitch, yaw1: y1, pitch1: angles ? angles.pitch : cam.pitch, t0: T, dur, node: nodeRef };
  zoomQ.k = 0; vel.yaw = vel.pitch = 0;
}
function flyToNode(n) {
  emitVisit(n);
  if (n.type === 'frag' && focus === n && IMGS[n.id]) {
    if (imgP < .8) return flyTo(null, 95, null, .85, n);
    return;
  }
  const d = { me: 1150, sys: 440, frag: 150, view: 360, mod: 430 }[n.type];
  flyTo(null, d, null, 1.25, n);
}

/* ======================= drawing helpers ======================= */
function sphere(cx, cy, r, pts, spin, a, o = {}) {
  const cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(.45), st = Math.sin(.45);
  const size = o.size || Math.max(.8, Math.min(2, r / 50));
  ctx.fillStyle = `rgb(${o.color || SIL})`;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], x = p[0] * cs - p[2] * ss, z = p[0] * ss + p[2] * cs, y2 = p[1] * ct - z * st, z2 = p[1] * st + z * ct;
    ctx.globalAlpha = Math.min(1, a * (.15 + .85 * (z2 + 1) / 2));
    ctx.fillRect(cx + x * r - size / 2, cy + y2 * r - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}
function rings(x, y, r, a) {
  for (let k = 0; k < 3; k++) { const ph = (T * .55 + k / 3) % 1; ctx.strokeStyle = `rgba(${ACC},${a * (1 - ph) * .75})`; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(x, y, r * (1 + ph * 1.8), 0, TAU); ctx.stroke(); }
  ctx.fillStyle = `rgba(${ACC},${a})`; ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * .32), 0, TAU); ctx.fill();
}
function silk(ax, ay, bx, by, a, sd = 0) {
  a = Math.min(1, a * TH.silkBoost);
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (L < 40 || a < .01) return;
  const nx = -dy / L, ny = dx / L, N = 14, SN = 40, amp = Math.min(L * .16, 120), rows = [];
  for (let k = 0; k < N; k++) {
    const kk = k / (N - 1) * 2 - 1, row = [];
    for (let s = 0; s <= SN; s++) { const t = s / SN, env = Math.pow(Math.sin(Math.PI * t), 1.15), w = amp * kk * env * (.7 + .3 * Math.sin(T * 1.05 + k * .55 + t * 5.5 + sd)) + amp * .2 * env * Math.sin(T * .75 + t * 8 + k * .9 + sd); row.push([ax + dx * t + nx * w, ay + dy * t + ny * w, env]); }
    rows.push(row);
  }
  ctx.lineWidth = .55; ctx.strokeStyle = `rgba(${SIL},${a * .16})`;
  for (const row of rows) { ctx.beginPath(); row.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
  ctx.strokeStyle = `rgba(${SIL},${a * .06})`; ctx.beginPath();
  for (let k = 0; k < N - 1; k++) for (let s = 1; s < SN; s += 3) { ctx.moveTo(rows[k][s][0], rows[k][s][1]); ctx.lineTo(rows[k + 1][s + 1][0], rows[k + 1][s + 1][1]); }
  ctx.stroke();
  ctx.fillStyle = `rgb(${SIL})`;
  for (const row of rows) for (let s = 0; s <= SN; s += 2) { const p = row[s]; ctx.globalAlpha = a * (.15 + .5 * p[2]); ctx.fillRect(p[0] - .6, p[1] - .6, 1.2, 1.2); }
  ctx.globalAlpha = 1;
}
function bez(a, c, b, t) { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]]; }
function wrapText(text, maxW) {
  const out = []; let line = '';
  for (const ch of text) { const t = line + ch; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = ch; } else line = t; }
  if (line) out.push(line);
  // 避免标点落在行首
  for (let i = 1; i < out.length; i++) if (/^[，。、；：？！）”]/.test(out[i])) { out[i - 1] += out[i][0]; out[i] = out[i].slice(1); }
  return out.filter(Boolean);
}
function overlaps(r, list) { return list.some(o => r[0] < o[0] + o[2] && r[0] + r[2] > o[0] && r[1] < o[1] + o[3] && r[1] + r[3] > o[1]); }

/* 极简矢量图标：全景时只用图标引起好奇，文字只在悬停或靠近时浮现 */
function drawSysIcon(id, x, y, r, alpha, hov) {
  if (alpha < .02) return;
  const br = Math.max(12, Math.min(36, r * .62));
  const s = Math.max(8, Math.min(26, r * .42));
  ctx.save();
  ctx.translate(x, y);
  // 暗色内衬圆盘 + 细圈，让图标在点阵球上清晰易认
  ctx.beginPath(); ctx.arc(0, 0, br, 0, TAU);
  ctx.fillStyle = `rgba(${TH.discBg},${(TH.mode === 'light' ? .92 : .72) * alpha})`; ctx.fill();
  ctx.lineWidth = hov ? 1.2 : .8;
  ctx.strokeStyle = hov ? `rgba(${ACC},${.85 * alpha})` : `rgba(${SIL},${.26 * alpha})`;
  ctx.stroke();

  const lw = hov ? 1.55 : 1.25;
  ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${SIL},${(hov ? 1 : .9) * alpha})`;
  ctx.fillStyle = `rgba(${ACC},${alpha})`;
  const dot = (px, py, rad) => { ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fill(); };

  if (id === 'know') {
    // 供应链知识体系：三层叠放书页 / 知识阶梯 + 顶部朱红节点
    ctx.beginPath();
    ctx.moveTo(0, -s * .56); ctx.lineTo(s * .68, -s * .2); ctx.lineTo(0, s * .14); ctx.lineTo(-s * .68, -s * .2); ctx.closePath();
    ctx.moveTo(-s * .62, s * .12); ctx.lineTo(0, s * .42); ctx.lineTo(s * .62, s * .12);
    ctx.moveTo(-s * .54, s * .4); ctx.lineTo(0, s * .68); ctx.lineTo(s * .54, s * .4);
    ctx.stroke();
    dot(0, -s * .2, Math.max(2, s * .14));
  } else if (id === 'scapp') {
    const pts = [[0, -s * .62], [s * .62, s * .44], [-s * .62, s * .44]];
    const cr = Math.max(2.2, s * .2);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke();
    pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p[0], p[1], cr, 0, TAU);
      ctx.fillStyle = i === 0 ? `rgba(${ACC},${alpha})` : `rgb(${TH.discBg})`;
      ctx.fill(); ctx.stroke();
    });
  } else if (id === 'factory') {
    ctx.beginPath();
    ctx.moveTo(-s * .52, s * .68); ctx.lineTo(s * .52, s * .68);
    ctx.moveTo(0, s * .68); ctx.lineTo(-s * .35, s * .05); ctx.lineTo(s * .32, -s * .44);
    ctx.moveTo(s * .32, -s * .44); ctx.lineTo(s * .66, -s * .6);
    ctx.moveTo(s * .32, -s * .44); ctx.lineTo(s * .62, -s * .16);
    ctx.stroke();
    dot(-s * .35, s * .05, Math.max(2, s * .14));
  } else if (id === 'ai') {
    const k = s * .78, c = s * .14;
    ctx.beginPath();
    ctx.moveTo(0, -k); ctx.quadraticCurveTo(c, -c, k, 0);
    ctx.quadraticCurveTo(c, c, 0, k);
    ctx.quadraticCurveTo(-c, c, -k, 0);
    ctx.quadraticCurveTo(-c, -c, 0, -k);
    ctx.stroke();
    dot(0, 0, Math.max(1.8, s * .13));
    ctx.fillStyle = `rgba(${SIL},${.75 * alpha})`;
    dot(s * .56, -s * .56, Math.max(1.1, s * .07));
    dot(-s * .56, s * .56, Math.max(1.1, s * .07));
  } else if (id === 'id') {
    const k = s * .72, hw = k * .866, hh = k * .5;
    ctx.beginPath();
    ctx.moveTo(0, -k); ctx.lineTo(hw, -hh); ctx.lineTo(hw, hh);
    ctx.lineTo(0, k); ctx.lineTo(-hw, hh); ctx.lineTo(-hw, -hh); ctx.closePath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -k);
    ctx.moveTo(0, 0); ctx.lineTo(hw, hh);
    ctx.moveTo(0, 0); ctx.lineTo(-hw, hh);
    ctx.stroke();
    dot(0, -k, Math.max(1.8, s * .12));
  } else if (id === 'mind') {
    const w = s * .78, h = s * .42;
    ctx.beginPath();
    ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -h * 1.45, w, 0);
    ctx.quadraticCurveTo(0, h * 1.45, -w, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, Math.max(2.6, s * .24), 0, TAU); ctx.stroke();
    dot(0, 0, Math.max(1.4, s * .09));
  } else if (id === 'lab') {
    const wx = s * .72, wy = s * .54, t = s * .24;
    ctx.beginPath();
    ctx.moveTo(-wx, -wy + t); ctx.lineTo(-wx, -wy); ctx.lineTo(-wx + t, -wy);
    ctx.moveTo(wx - t, -wy); ctx.lineTo(wx, -wy); ctx.lineTo(wx, -wy + t);
    ctx.moveTo(wx, wy - t); ctx.lineTo(wx, wy); ctx.lineTo(wx - t, wy);
    ctx.moveTo(-wx + t, wy); ctx.lineTo(-wx, wy); ctx.lineTo(-wx, wy - t);
    ctx.moveTo(-s * .16, -s * .22); ctx.lineTo(s * .26, 0); ctx.lineTo(-s * .16, s * .22); ctx.closePath();
    ctx.stroke();
    dot(wx - s * .18, -wy + s * .18, Math.max(1.4, s * .09));
  } else if (id === 'life') {
    const rr = s * .68;
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.stroke();
    dot(0, 0, Math.max(1.9, s * .13));
  }
  ctx.restore();
}

/* 悬停微提示：全屏同一时刻最多只亮一个，永不堆叠 */
function drawWhisper(x, y, title, sub, isAcc) {
  ctx.save();
  ctx.font = `500 ${portrait ? 12 : 13}px ${SANS}`;
  const tw = ctx.measureText(title).width;
  ctx.font = `${portrait ? 9 : 10}px ${MONO}`;
  const sw = sub ? ctx.measureText(sub).width : 0;
  const bw = Math.max(tw, sw) + 26, bh = sub ? 44 : 28;
  let bx = Math.max(14, Math.min(W - 14 - bw, x - bw / 2));
  let by = Math.max(72, Math.min(H - 46 - bh, y));
  ctx.fillStyle = TH.cardBg;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 8);
  else ctx.rect(bx, by, bw, bh);
  ctx.fill();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = isAcc ? `rgba(${ACC},.65)` : `rgba(${SIL},.38)`;
  ctx.lineWidth = .9;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.font = `500 ${portrait ? 12 : 13}px ${SANS}`;
  ctx.fillStyle = isAcc ? `rgb(${TH.accText})` : `rgba(${SIL},.96)`;
  ctx.fillText(title, bx + bw / 2, by + 18);
  if (sub) {
    ctx.font = `${portrait ? 9 : 10}px ${MONO}`;
    ctx.fillStyle = `rgba(${SIL},${TH.mode === 'light' ? .78 : .5})`;
    ctx.fillText(sub, bx + bw / 2, by + 34);
  }
  ctx.restore();
}

/* ======================= render ======================= */
function render() {
  basis();
  HITS = [];
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (const s of STARS) { ctx.fillStyle = `rgba(${SIL},${s.a * TH.starAlpha * (.6 + .4 * Math.sin(T + s.tw))})`; ctx.fillRect(s.x * W, s.y * H, 1, 1); }

  // positions by mix (+ hover bloom on sys children)
  const bob = T * .6;
  for (const n of NODES) { n.p = [0, 0, 0]; for (let v = 0; v < V; v++) if (mix[v] > 1e-4) n.p = add3(n.p, mul3(n.pos[v], mix[v])); if (n.type === 'frag') n.p[1] += Math.sin(bob + n.r * 3 + n.pos[0][0] * .01) * 3; }
  for (const n of NODES) if (n.type === 'frag' && n.sys && n.sys.bloom > 0.002) {
    n.p = add3(n.sys.p, mul3(sub3(n.p, n.sys.p), 1 + 0.22 * n.sys.bloom));
  }
  for (const n of NODES) n.P = proj(n.p);
  for (const e of EDGES) { e.c = [0, 0, 0]; for (let v = 0; v < V; v++) if (mix[v] > 1e-4) e.c = add3(e.c, mul3(e.ctrl[v], mix[v])); }

  // 景深：只有视线落点附近是清晰的，远处和贴脸的东西自动退后
  const R0 = Math.max(240, cam.d * .55), R1 = Math.max(280, cam.d * .9);
  const dof = (p, z) => (1 - .9 * smooth((Math.hypot(p[0] - cam.T[0], p[1] - cam.T[1], p[2] - cam.T[2]) - R0) / R1)) * smooth((z - cam.d * .22) / (cam.d * .25));
  for (const n of NODES) n.k = n.P ? dof(n.p, n.P[3]) : 0;

  // ambient cloud
  ctx.fillStyle = `rgb(${SIL})`;
  for (const a of AMB) {
    let p = [0, 0, 0]; for (let v = 0; v < V; v++) if (mix[v] > 1e-4) p = add3(p, mul3(a.pos[v], mix[v]));
    const P = proj(p); if (!P || P[0] < -5 || P[0] > W + 5 || P[1] < -5 || P[1] > H + 5) continue;
    ctx.globalAlpha = a.a * fog(P[3]) * (.55 + .45 * mix[1]); const sz = Math.max(.7, Math.min(1.8, P[2] * 1.4)); ctx.fillRect(P[0], P[1], sz, sz);
  }
  ctx.globalAlpha = 1;

  // focus: 视野中心附近、离得够近的碎片
  const Rmax = F / 95 * 9;
  focus = null; let bd = 1e9;
  for (const n of NODES) if (n.type === 'frag' && n.P) { const px = n.P[2] * n.r; const dc = Math.hypot(n.P[0] - W / 2, n.P[1] - H / 2); if (px > Rmax * .18 && n.k > .5 && dc < Math.min(W, H) * .3 && dc < bd) { bd = dc; focus = n; } }
  const fA = focus ? smooth((focus.P[2] * focus.r - Rmax * .26) / (Rmax * .35)) : 0;
  if (focus && fA > .35) { if (lastFocusId !== focus.id) { lastFocusId = focus.id; emitVisit(focus); } }
  else lastFocusId = null;
  imgP = 0; if (focus && fA > .3) { const im = IMGS[focus.id]; if (im && im.ready) imgP = smooth((focus.P[2] * focus.r - Rmax * .66) / (Rmax * .28)); }
  const hoverSys = hover && hover.type === 'sys' ? hover : null;

  // edges
  for (const e of EDGES) {
    const SEG = e.type === 'branch' ? 10 : 18, pts = [];
    for (let i = 0; i <= SEG; i++) { const P = proj(bez(e.a.p, e.c, e.b.p, i / SEG)); if (!P) { pts.length = 0; break; } pts.push(P); }
    if (pts.length < 2) continue;
    const z = (pts[0][3] + pts[pts.length - 1][3]) / 2, fg = fog(z) * Math.max(.08, Math.min(e.a.k, e.b.k));
    const hot = (hover && (e.a === hover || e.b === hover)) || (focus && (e.a === focus || e.b === focus));
    let col = SIL, a = .14, dash = [2, 5], lw = .7;
    const cOnly = e.type === 'attach' || e.type === 'flow' || e.type === 'fb';
    const vm = cOnly ? mix[2] : (e.type === 'branch' || e.type === 'hub' ? 1 - .88 * mix[2] : 1);
    if (vm < .02) continue;
    if (e.type === 'hub') { a = .12; dash = [1, 6]; }
    if (e.type === 'attach') { a = .32; dash = [1, 3]; }
    if (e.type === 'flow') { a = .34; dash = []; lw = 1; }
    if (e.type === 'fb') { col = ACC; a = .45; dash = [4, 4]; lw = .9; }
    if (e.type === 'branch') { a = .16; dash = mix[1] > .5 ? (e.side < 0 ? [5, 3] : []) : [2, 5]; if (mix[1] > .5 && e.side > 0) a = .2; }
    if (e.type === 'compose') { a = .2; dash = [3, 4]; }
    if (e.type === 'core') { a = .14; dash = [1, 4]; }
    if (e.type === 'worm') { col = ACC; a = .5; dash = [3, 5]; lw = .9; }
    if (hot) a = Math.min(1, a * 2.6);
    ctx.save(); ctx.setLineDash(dash); ctx.lineDashOffset = -T * 10; ctx.strokeStyle = `rgba(${col},${Math.min(1, a * fg * vm * TH.edgeBoost)})`; ctx.lineWidth = lw;
    ctx.beginPath(); pts.forEach((P, i) => i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])); ctx.stroke(); ctx.restore();
    // pulses: 碎片向世界观流动 / 虫洞信号 / 神经放电 / 计划往下、数据往回
    if (e.type === 'compose' || e.type === 'worm' || e.type === 'flow' || e.type === 'fb' || (e.type === 'branch' && mix[1] > .3)) {
      const sp = e.type === 'compose' ? .16 : e.type === 'flow' ? .3 : .22, t = (T * sp + e.ph) % 1;
      const P = proj(bez(e.a.p, e.c, e.b.p, t));
      if (P) { ctx.fillStyle = `rgba(${ACC},${.9 * fg * vm})`; ctx.beginPath(); ctx.arc(P[0], P[1], Math.max(1.2, Math.min(2.6, P[2] * 2.2)), 0, TAU); ctx.fill(); }
    }
  }

  // C：层级平面的极简轮廓与紧凑单行代号（全景不堆文字）
  if (mix[2] > .02) {
    const ma = mix[2];
    LAYERS.forEach((L, li) => {
      const cs = [[-640, L.y, -300], [640, L.y, -300], [640, L.y, 300], [-640, L.y, 300]].map(proj);
      if (cs.some(c => !c)) return;
      ctx.save(); ctx.setLineDash(li === 0 || li === 5 ? [1, 5] : [3, 5]); ctx.strokeStyle = `rgba(${SIL},${.22 * ma * fog(cs[3][3])})`; ctx.lineWidth = .8;
      ctx.beginPath(); cs.forEach((c, i) => i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1])); ctx.closePath(); ctx.stroke(); ctx.restore();
      const la = ma * Math.min(1, fog(cs[3][3]) * 1.1), P = cs[3];
      ctx.textAlign = 'right'; ctx.font = `500 ${portrait ? 10 : 11}px ${MONO}`;
      ctx.fillStyle = `rgba(${SIL},${.62 * la})`;
      ctx.fillText(`L${li} ${L.cn}`, P[0] - 12, P[1] + 4);
    });
  }

  // 神经元：胼胝体（左右脑之间的纤维桥）+ 极轻的外侧英文标示
  if (mix[1] > .02) {
    const ma = mix[1];
    for (let k = 0; k < 28; k++) {
      const z = -280 + k * 20, y0 = 30 + 40 * Math.cos(z / 300 * Math.PI / 2), pts = [];
      for (let i = 0; i <= 12; i++) { const P = proj(bez([-125, y0 - 30, z], [0, y0 + 80, z * .9], [125, y0 - 30, z], i / 12)); if (!P) { pts.length = 0; break; } pts.push(P); }
      if (pts.length < 2) continue;
      ctx.strokeStyle = `rgba(${SIL},${.16 * ma * fog(pts[6][3])})`; ctx.lineWidth = .6;
      ctx.beginPath(); pts.forEach((P, i) => i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])); ctx.stroke();
      if (k % 4 === 1) { const t = (T * .35 + k * .13) % 1, i = Math.floor(t * 12), P = pts[i]; ctx.fillStyle = `rgba(${ACC},${.8 * ma})`; ctx.beginPath(); ctx.arc(P[0], P[1], 1.5, 0, TAU); ctx.fill(); }
    }
    const la = ma * (1 - smooth((950 - cam.d) / 300));
    if (la > .02 && !portrait) [[[-620, 0, -40], 'L · LOGIC'], [[620, 0, -40], 'R · DESIGN']].forEach(([p, t]) => {
      const P = proj(p); if (!P) return;
      ctx.textAlign = 'center'; ctx.font = `9.5px ${MONO}`; ctx.fillStyle = `rgba(${SIL},${(TH.mode === 'light' ? .68 : .36) * la})`; ctx.fillText(t, P[0], P[1]);
    });
  }

  // silk beams between linked systems（无悬停时两条错峰呼吸，画面更有生命感）
  const sa = 1 - mix[2];
  if (sa > .02) {
    if (hoverSys) {
      LINKS.filter(l => l.a === hoverSys || l.b === hoverSys).forEach((l, k) => { if (l.a.P && l.b.P) silk(l.a.P[0], l.a.P[1], l.b.P[0], l.b.P[1], .85 * sa, k); });
    } else {
      const idx = Math.floor(T / 6) % LINKS.length;
      const cyc1 = T % 6, cyc2 = (T + 3) % 6;
      [[LINKS[idx], cyc1, 0], [LINKS[(idx + 3) % LINKS.length], cyc2, 2.3]].forEach(([l, cyc, sd]) => {
        if (l && l.a.P && l.b.P) silk(l.a.P[0], l.a.P[1], l.b.P[0], l.b.P[1], .6 * sa * smooth(cyc / 1.1) * (1 - smooth((cyc - 4.8) / 1.1)), sd);
      });
    }
  }

  // 可选开场光束（仅在 openings.html 设置 window.__INTRO_BEAM__ 时激活；world.html 默认完全不触发）
  const ib = window.__INTRO_BEAM__;
  if (ib) {
    const A = BY[ib.a], B = BY[ib.b], Vw = BY[ib.v];
    const ba = ib.alpha !== undefined ? ib.alpha : 1;
    if (A && B && Vw && A.P && B.P && Vw.P && ba > .02) {
      silk(A.P[0], A.P[1], B.P[0], B.P[1], .92 * ba, 1.1);
      ctx.save(); ctx.setLineDash([3, 4]); ctx.lineDashOffset = -T * 18; ctx.lineWidth = 1.1;
      ctx.strokeStyle = `rgba(${ACC},${.78 * ba})`;
      ctx.beginPath(); ctx.moveTo(A.P[0], A.P[1]); ctx.lineTo(Vw.P[0], Vw.P[1]); ctx.moveTo(B.P[0], B.P[1]); ctx.lineTo(Vw.P[0], Vw.P[1]); ctx.stroke();
      ctx.restore();
      rings(A.P[0], A.P[1], 14, .85 * ba);
      rings(B.P[0], B.P[1], 14, .85 * ba);
      rings(Vw.P[0], Vw.P[1], 18, .95 * ba);
    }
  }

  // nodes back-to-front
  const vis = NODES.filter(n => n.P).sort((a, b) => b.P[3] - a.P[3]);
  for (const n of vis) {
    const [x, y, s, z] = n.P, r = n.r * s, hov = hover === n;
    const fg = fog(z) * n.k * (n.type === 'mod' ? mix[2] : n.type === 'sys' ? 1 - mix[2] : 1);
    if (fg < .02) continue;
    if (x < -r - 40 || x > W + r + 40 || y < -r - 40 || y > H + r + 40) continue;
    if (n.type === 'mod') {
      const h = Math.max(5, Math.min(26, r)); ctx.save(); ctx.setLineDash([2, 2]); ctx.strokeStyle = `rgba(${SIL},${(hov ? .95 : .6) * fg})`; ctx.strokeRect(x - h, y - h * .6, h * 2, h * 1.2); ctx.restore();
      ctx.fillStyle = `rgba(${n.kids ? ACC : SIL},${(n.kids ? .9 : .4) * fg})`; ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, h * .14), 0, TAU); ctx.fill();
    }
    if (n.type === 'me') { sphere(x, y, r, PT_ME, T * .3, .58 * fg); rings(x, y, Math.min(22, Math.max(4, r * .4)), .9 * fg); }
    else if (n.type === 'sys') {
      // 大气光晕 + 纤细斜轨环 + 点阵球 + 极简矢量图标
      const halo = ctx.createRadialGradient(x, y, r * .2, x, y, r * 2.1);
      halo.addColorStop(0, hov ? `rgba(${ACC},${.16 * fg})` : `rgba(${SIL},${.065 * fg})`);
      halo.addColorStop(1, `rgba(${TH.discBg},0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, TAU); ctx.fill();
      const ringA = fg * (1 - smooth((r - 120) / 60));
      if (ringA > .02) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(-.24); ctx.setLineDash([2, 4]);
        ctx.strokeStyle = hov ? `rgba(${ACC},${.5 * ringA})` : `rgba(${SIL},${.22 * ringA})`;
        ctx.lineWidth = .75; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.48, r * .42, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      sphere(x, y, r, PT_SYS, T * .12 + n.r, (hov ? .95 : .74) * fg);
      const iconA = fg * (1 - smooth((r - 95) / 55));
      drawSysIcon(n.id, x, y, r, iconA, hov);
      if (hov) rings(x, y, Math.max(r * .72, 16), .75);
    }
    else if (n.type === 'frag') {
      if (r < 2.2) { ctx.fillStyle = `rgba(${SIL},${.8 * fg})`; ctx.fillRect(x - 1, y - 1, 2, 2); }
      else sphere(x, y, r, r > 34 ? PT_DENSE : PT_FRAG, T * .35 + n.pos[0][0], (focus === n || hov ? 1 : .8) * fg * (n === focus ? 1 - imgP : 1));
      if (n.frag.worms.length && r > 3) { ctx.fillStyle = `rgba(${ACC},${fg})`; ctx.beginPath(); ctx.arc(x + r * .9, y - r * .9, Math.max(1.3, Math.min(3.2, r * .13)), 0, TAU); ctx.fill(); }
    } else if (n.type === 'view') {
      const rv = Math.min(r, 15);
      // 菱形橙色信标，代表碎片汇成的判断
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = `rgba(${ACC},${(hov ? 1 : .82) * fg})`; ctx.lineWidth = hov ? 1.4 : 1;
      ctx.strokeRect(-rv * .58, -rv * .58, rv * 1.16, rv * 1.16);
      ctx.restore();
      ctx.fillStyle = `rgba(${ACC},${fg})`; ctx.beginPath(); ctx.arc(x, y, Math.max(2, rv * .26), 0, TAU); ctx.fill();
      const ph = (T * .4 + n.r) % 1;
      ctx.strokeStyle = `rgba(${ACC},${(1 - ph) * (hov ? .75 : .48) * fg})`;
      ctx.lineWidth = .9;
      ctx.beginPath(); ctx.arc(x, y, Math.max(5, rv) * (.9 + ph * 1.7), 0, TAU); ctx.stroke();
    }
    if (n.type === 'mod' && mix[2] < .5) continue;
    HITS.push({ n, x, y, r: Math.max(r + 10, n.type === 'sys' ? 26 : n.type === 'frag' ? 12 : 18) });
  }

  // labels：全景保持沉默，只在靠近或悬停时显示必要文字
  const placed = [];
  const lab = (n, lines, x, y, alpha) => {
    ctx.textAlign = 'center';
    let w = 0; lines.forEach(l => { ctx.font = l.f; w = Math.max(w, ctx.measureText(l.t).width); });
    const h = lines.reduce((a, l) => a + l.h, 0), rect = [x - w / 2 - 4, y - 12, w + 8, h + 4];
    if (overlaps(rect, placed)) return false;
    placed.push(rect); let yy = y;
    lines.forEach(l => { ctx.font = l.f; ctx.fillStyle = `rgba(${l.c || SIL},${alpha * l.a})`; ctx.fillText(l.t, x, yy); yy += l.h; });
    return true;
  };
  // 焦点碎片的标注先占位
  if (focus && fA > .02) drawFocus(focus, fA, placed);
  const fs = portrait ? .88 : 1;
  for (const n of [...vis].reverse()) {
    const [x, y, s, z] = n.P, r = n.r * s, fg = fog(z) * n.k, hov = hover === n;
    if (n === focus && fA > .3) continue;
    if (hov) continue; // 悬停节点统一交给最顶层的 whisper 气泡绘制
    if (fg < .05) continue;
    if (x < 0 || x > W || y < 50 || y > H - 30) continue;
    if (n.type === 'mod' && cam.d <= 1450) {
      const a = fg * mix[2] * smooth((1450 - cam.d) / 300);
      if (a > .04) lab(n, [{ t: n.label, f: `500 ${12 * fs}px ${SANS}`, a: n.kids ? .9 : .58, h: 14 }, { t: n.sub + (n.kids ? ` · ${n.kids}` : ''), f: `${9 * fs}px ${MONO}`, a: .4, h: 11 }], x, y - Math.max(5, Math.min(26, r)) * .6 - 18, a);
    } else if (n.type === 'view' && cam.d < 620) {
      const a = fg * smooth((620 - cam.d) / 220);
      if (a > .04) lab(n, [{ t: n.label, f: `500 ${12.5 * fs}px ${SANS}`, a: .95, h: 14, c: TH.accSoft }], x, y + Math.max(8, Math.min(r, 18)) + 18, a);
    } else if (n.type === 'frag' && cam.d <= 920) {
      const a = fg * smooth((920 - cam.d) / 260) * smooth((s * 60 - 55) / 45);
      if (a > .04) {
        const lines = [{ t: n.label, f: `500 ${12 * fs}px ${SANS}`, a: .9, h: 14 }];
        if (s * 60 > 180) lines.push({ t: n.sub, f: `${9.5 * fs}px ${MONO}`, a: .4, h: 12 });
        lab(n, lines, x, y + Math.max(r, 3) + 15, a);
      }
    }
  }
  // 悬停微提示（画在最顶层，绝不被其它文字遮挡）
  if (hover && hover.P && !(hover === focus && fA > .3)) {
    const [hx, hy, hs] = hover.P, hr = hover.r * hs;
    const wy = hy + (hover.type === 'sys' ? Math.max(hr * .85, 28) + 18 : hover.type === 'mod' ? Math.max(8, Math.min(26, hr)) * .6 + 18 : Math.max(hr, 10) + 16);
    if (hover.type === 'sys') drawWhisper(hx, wy, hover.label, `${hover.planet.code} · ${String(hover.planet.frags.length).padStart(2, '0')} FRAGS`, false);
    else if (hover.type === 'me') drawWhisper(hx, wy, '蔡东廷', `DONGTING CAI · ${PLANETS.length} SYSTEMS`, true);
    else if (hover.type === 'view') drawWhisper(hx, wy, hover.label, 'WORLDVIEW', true);
    else if (hover.type === 'mod') drawWhisper(hx, wy, hover.label, hover.sub + (hover.kids ? ` · ${hover.kids} 个碎片` : ' · 待补实践'), hover.kids > 0);
    else if (hover.type === 'frag') drawWhisper(hx, wy, hover.label, hover.sub, !!IMGS[hover.id]);
  }
  // 可选好奇反问气泡（仅在 director.html 设置 window.__HOOK_WHISPER__ 时激活；悬停或聚焦时自动退场）
  const hw = window.__HOOK_WHISPER__;
  if (hw && !hover && !focus) {
    const hn = BY[hw.id];
    const ha = hw.alpha !== undefined ? hw.alpha : 1;
    if (hn && hn.P && ha > .03) {
      const [hx, hy, hs] = hn.P, hr = hn.r * hs;
      // 仅画外扩脉冲圈，不画实心圆点，避免遮住星球极简矢量图标
      const ringBase = Math.max(hr * .82, 20);
      for (let k = 0; k < 3; k++) {
        const ph = (T * .55 + k / 3) % 1;
        ctx.strokeStyle = `rgba(${ACC},${.9 * ha * (1 - ph) * .78})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath(); ctx.arc(hx, hy, ringBase * (1 + ph * 1.65), 0, TAU); ctx.stroke();
      }
      const bh = hw.sub ? 44 : 28;
      const preferAbove = hy > H - 190 || hy > H * .56;
      const rawY = preferAbove ? hy - Math.max(hr * .85, 26) - 18 - bh : hy + Math.max(hr * .85, 26) + 18;
      const wy = Math.max(82, Math.min(H - 114 - bh, rawY));
      ctx.save(); ctx.globalAlpha = ha;
      drawWhisper(hx, wy, hw.text, hw.sub, true);
      ctx.restore();
    }
  }
  if (ib) {
    const A = BY[ib.a], B = BY[ib.b], Vw = BY[ib.v];
    const el = (performance.now() - ib.t0) / 1000;
    const ba = ib.alpha !== undefined ? ib.alpha : 1;
    if (A && B && Vw && A.P && B.P && Vw.P && ba > .12 && !hover) {
      ctx.save(); ctx.globalAlpha = ba;
      // 根据节点相对位置决定气泡朝上还是朝下，避免三张气泡互相遮挡
      const items = [
        { ok: el > .25, n: A, title: ib.la || '工业设计 · 音箱分解图', sub: 'FRAGMENT', acc: false, ox: -24, oy: A.P[1] < H * .5 ? -72 : 24 },
        { ok: el > .95, n: B, title: ib.lb || '供应链 · BOM 算料', sub: 'FRAGMENT', acc: false, ox: 24, oy: B.P[1] < H * .5 ? -72 : 24 },
        { ok: el > 1.75, n: Vw, title: ib.lv || '跨界碎片连起来，才成方案', sub: 'WORLDVIEW', acc: true, ox: 0, oy: 28 },
      ];
      const boxes = [];
      items.forEach(it => {
        if (!it.ok) return;
        let tx = it.n.P[0] + it.ox, ty = it.n.P[1] + it.oy;
        for (const b of boxes) {
          if (Math.abs(tx - b[0]) < 190 && Math.abs(ty - b[1]) < 52) ty += ty >= b[1] ? 56 : -56;
        }
        boxes.push([tx, ty]);
        drawWhisper(tx, ty, it.title, it.sub, it.acc);
      });
      ctx.restore();
    }
  }

  // locator（被动显示你正在看哪里，不是菜单）
  let near = null, nb = 1e9;
  for (const n of NODES) if (n.type === 'sys' && n.P && n.k > .4) { const d = Math.hypot(n.P[0] - W / 2, n.P[1] - H / 2); if (d < nb) { nb = d; near = n; } }
  const locTxt = focus && fA > .3 ? `<em>${focus.sys.label}</em><span>›</span><em>${focus.label}</em>` : near && cam.d < 1000 && nb < Math.min(W, H) * .4 ? `靠近 <em>${near.label}</em>` : '全景';
  if (loc._t !== locTxt) { loc.innerHTML = locTxt; loc._t = locTxt; }
}

/* 焦点碎片：四段来龙去脉像星图标注一样浮在它周围 */
function drawFocus(n, a, placed) {
  const [fx, fy, s] = n.P, R = n.r * s, f = n.frag, im = IMGS[f.key], p = imgP;
  const bw = portrait ? (W - 44) / 2 : Math.min(280, W * .2), fsz = portrait ? 11.5 : 13.5, lh = portrait ? 18 : 21;
  let iw = 0, ih = 0;
  if (im && im.ready) { iw = portrait ? W - 56 : Math.min(W * .32, 480); ih = iw * im.h / im.w; const mh = portrait ? H * .32 : H * .54; if (ih > mh) { ih = mh; iw = ih * im.w / im.h; } }
  const halfW = Math.max(R, iw * p / 2), halfH = Math.max(R, ih * p / 2);
  // title
  ctx.textAlign = 'center';
  ctx.font = `10px ${MONO}`; ctx.fillStyle = `rgba(${SIL},${(TH.mode === 'light' ? .72 : .45) * a})`; ctx.fillText(`${n.sys.planet.code} · ${n.sys.label}`, fx, fy - halfH - (portrait ? 30 : 40));
  ctx.font = `500 ${portrait ? 16 : 20}px ${SANS}`; ctx.fillStyle = `rgba(${SIL},${a})`; ctx.fillText(f.n, fx, fy - halfH - (portrait ? 12 : 16));
  placed.push([fx - 160, fy - halfH - 56, 320, 50]);
  // core readout（图像浮现时退场）
  const ka = a * (1 - smooth(p * 2));
  if (ka > .02) { ctx.save(); ctx.shadowColor = TH.shadow; ctx.shadowBlur = 12; ctx.font = `500 ${Math.max(14, Math.min(30, R * .42))}px ${MONO}`; ctx.fillStyle = `rgba(${SIL},${ka})`; ctx.fillText(f.k, fx, fy + Math.min(10, R * .14)); ctx.restore(); }
  if (p > .01) drawEvidence(im, fx, fy, iw, ih, p, R, a);
  let below = fy + halfH + 18 + (p > .5 ? 20 : 0);
  ctx.textAlign = 'center'; ctx.font = `${portrait ? 9 : 10}px ${MONO}`; ctx.fillStyle = `rgba(${SIL},${(TH.mode === 'light' ? .74 : .42) * a})`; ctx.fillText(f.f, fx, below);
  if (im && im.ready && p < .15) { below += 18; ctx.fillStyle = `rgba(${ACC},${.85 * a * (1 - p / .15) * (.6 + .4 * Math.sin(T * 3))})`; ctx.fillText('继续推近或再点一次 · 这里有实物 / 截图', fx, below); }
  placed.push([fx - halfW, fy - halfH, halfW * 2, halfH * 2 + 44]);
  const offX = Math.max(portrait ? 0 : 120, R * 1.9, iw * p / 2 + 40), offY = Math.max(portrait ? R + 40 : 70, R * 1.25);
  for (let q = 0; q < 4; q++) {
    const left = q % 2 === 0, top = q < 2;
    ctx.font = `${fsz}px ${SANS}`;
    const lines = wrapText(f.q[q], bw), h = 22 + lines.length * lh;
    let bx = portrait ? (left ? 16 : W / 2 + 6) : (left ? fx - offX - bw : fx + offX);
    let by;
    if (portrait) by = top ? fy - halfH - 44 - h - (p > .5 ? 10 : 0) : fy + halfH + 34 + (p > .5 ? 24 : 0);
    else { const b0 = top ? fy - offY - h : fy + offY, b1 = top ? fy - ih / 2 - 6 : fy + 18; by = b0 + (b1 - b0) * p; }
    bx = Math.max(16, Math.min(W - 16 - bw, bx)); by = Math.max(portrait ? 150 : 96, Math.min(H - 48 - h, by));
    // leader line
    const ax = left ? bx + bw + 8 : bx - 8, ay = by + 6;
    const ang = Math.atan2(ay - fy, ax - fx), rr = p > .3 ? 0 : R + 6;
    const sx = p > .3 ? (left ? fx - iw / 2 - 4 : fx + iw / 2 + 4) : fx + Math.cos(ang) * rr, sy = p > .3 ? ay : fy + Math.sin(ang) * rr;
    const ex = portrait ? bx + 30 : ax, ey = portrait ? (top ? by + h + 6 : by - 8) : ay;
    if (!(portrait && p > .3)) { ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = `rgba(${SIL},${.4 * a})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.restore();
      ctx.fillStyle = `rgba(${ACC},${a})`; ctx.beginPath(); ctx.arc(sx, sy, 2, 0, TAU); ctx.fill(); }
    // text
    ctx.textAlign = 'left';
    ctx.font = `${portrait ? 10 : 11}px ${MONO}`; ctx.fillStyle = `rgba(${ACC},${a})`; ctx.fillText(QL[q], bx, by + 10);
    ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = `rgba(${SIL},${.18 * a})`; ctx.beginPath(); const lw = ctx.measureText(QL[q]).width; ctx.moveTo(bx + lw + 10, by + 6); ctx.lineTo(bx + bw, by + 6); ctx.stroke(); ctx.restore();
    ctx.font = `${fsz}px ${SANS}`;
    ctx.save(); ctx.shadowColor = TH.shadow; ctx.shadowBlur = 8;
    lines.forEach((l, i) => { ctx.fillStyle = `rgba(${SIL},${(TH.mode === 'light' ? .94 : .8) * a})`; ctx.fillText(l, bx, by + 30 + i * lh); });
    ctx.restore();
    placed.push([bx - 4, by - 6, bw + 8, h + 8]);
  }
  // worldview this fragment feeds
  const vs = VIEWS.filter(v => v.from.includes(f.key)).map(v => v.label);
  const extra = [...(f.worms || []).map(k => '虫洞 → ' + BY[k].label), ...vs.map(v => '汇入世界观 · ' + v)];
  if (extra.length && !portrait) {
    ctx.textAlign = 'center'; ctx.font = `11px ${MONO}`; ctx.fillStyle = `rgba(${ACC},${.85 * a})`;
    extra.forEach((t, i) => ctx.fillText(t, fx, Math.min(H - 54 - (extra.length - 1 - i) * 16, below + 26 + i * 17)));
  }
}

/* 证据浮现：碎片的粒子散开、重组成图像，最后才显出原图。不弹窗、不离开这片空间 */
function drawEvidence(im, cx, cy, iw, ih, p, R, a) {
  const cell = iw / im.cols, sz = Math.max(1, cell * .62), photoA = smooth((p - .8) / .2);
  ctx.fillStyle = `rgb(${SIL})`;
  for (const q of im.pts) {
    const t = smooth(p * 1.5 - q.st * .5);
    const x0 = cx + q.sp[0] * R, y0 = cy + q.sp[1] * R, tx = cx + q.gx * iw, ty = cy + q.gy * ih;
    ctx.globalAlpha = a * q.a * (.3 + .7 * t) * (1 - photoA * .92);
    ctx.fillRect(x0 + (tx - x0) * t - sz / 2, y0 + (ty - y0) * t - sz / 2, sz, sz);
  }
  ctx.globalAlpha = 1;
  if (photoA > .01) { ctx.globalAlpha = photoA * a * .95; ctx.drawImage(im.img, cx - iw / 2, cy - ih / 2, iw, ih); ctx.globalAlpha = 1; }
  const fa = a * smooth((p - .45) / .5), x = cx - iw / 2, y = cy - ih / 2;
  if (fa > .02) {
    ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = `rgba(${SIL},${.25 * fa})`; ctx.strokeRect(x - 6, y - 6, iw + 12, ih + 12); ctx.restore();
    ctx.strokeStyle = `rgba(${ACC},${.9 * fa})`; ctx.lineWidth = 1.2; ctx.beginPath();
    [[x - 6, y - 6, 1, 1], [x + iw + 6, y - 6, -1, 1], [x - 6, y + ih + 6, 1, -1], [x + iw + 6, y + ih + 6, -1, -1]].forEach(([px, py, dx, dy]) => { ctx.moveTo(px + dx * 12, py); ctx.lineTo(px, py); ctx.lineTo(px, py + dy * 12); });
    ctx.stroke(); ctx.lineWidth = 1;
    ctx.textAlign = 'left'; ctx.font = `10px ${MONO}`; ctx.fillStyle = `rgba(${ACC},${.85 * fa})`; ctx.fillText('EVIDENCE', x - 6, y + ih + 22);
    ctx.fillStyle = `rgba(${SIL},${(TH.mode === 'light' ? .82 : .6) * fa})`; ctx.font = `${portrait ? 10.5 : 11.5}px ${SANS}`; ctx.fillText(im.cap, x + 60, y + ih + 22);
  }
}

/* ======================= loop ======================= */
let tn = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; idle += dt;
  if (morph) { const t = Math.min(1, (T - morph.t0) / morph.dur), e = ease(t); mix = morph.from.map((w, v) => w + ((v === vCur ? 1 : 0) - w) * e); if (t >= 1) morph = null; }
  if (fly) {
    const t = Math.min(1, (T - fly.t0) / fly.dur), e = ease(t);
    const T1 = fly.node ? fly.node.p : fly.T1;
    cam.T = lerp3(fly.T0, T1, e);
    cam.d = Math.exp(Math.log(fly.d0) + (Math.log(fly.d1) - Math.log(fly.d0)) * e);
    cam.yaw = fly.yaw0 + (fly.yaw1 - fly.yaw0) * e; cam.pitch = fly.pitch0 + (fly.pitch1 - fly.pitch0) * e;
    if (t >= 1) fly = null;
  }
  // 惯性旋转
  if (!drag) { cam.yaw += vel.yaw; cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + vel.pitch)); vel.yaw *= .93; vel.pitch *= .93; }
  if (!drag && !fly && idle > 3.5 && cam.d > 700) cam.yaw += dt * .045 * smooth((idle - 3.5) / 2);
  // 平滑缩放（锚定在光标下的点）
  if (Math.abs(zoomQ.k) > 1e-4) {
    let step = zoomQ.k * Math.min(1, dt * 12); const nd = Math.max(95, Math.min(4200, cam.d * Math.exp(step))); step = Math.log(nd / cam.d);
    if (zoomQ.node && step < 0) cam.T = lerp3(cam.T, zoomQ.node.p, Math.min(1, -step * 1.7));
    else cam.T = add3(zoomQ.P, mul3(sub3(cam.T, zoomQ.P), Math.exp(step)));
    cam.d = nd; zoomQ.k -= step === 0 ? zoomQ.k : zoomQ.k * Math.min(1, dt * 12);
  }
  // 悬停星球微绽放（子碎片轻柔外推，勾起探索欲）
  const bk = Math.min(1, dt * 6);
  for (const n of NODES) if (n.type === 'sys') n.bloom += ((hover === n ? 1 : 0) - n.bloom) * bk;
  render();
  if (++tn % 6 === 0) {
    const f = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(0).padStart(4, '0');
    tele.textContent = `TARGET ${f(cam.T[0])} ${f(cam.T[1])} ${f(cam.T[2])}\nDIST ${cam.d.toFixed(0).padStart(4, '0')}  YAW ${(cam.yaw % TAU).toFixed(2)}  PITCH ${cam.pitch.toFixed(2)}\nNODES ${PLANETS.length} · ${FRAG_COUNT} · ${VIEWS.length}  EDGES ${EDGES.length}`;
  }
  requestAnimationFrame(frame);
}

/* ======================= input：完全自由的上帝视角 ======================= */
let drag = null; const ptrs = new Map();
function pick(x, y) { let best = null, bd = 1e9; for (const h of HITS) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r && d < bd) { bd = d; best = h.n; } } return best; }
function pickNear(x, y) { const pri = { frag: 0, view: 1, mod: 2, sys: 2, me: 3 }; let best = null, bs = 1e9; for (const h of HITS) { const d = Math.hypot(h.x - x, h.y - y); if (d < Math.max(h.r, 64)) { const sc = d + pri[h.n.type] * 18; if (sc < bs) { bs = sc; best = h.n; } } } return best; }
function zoomAt(sx, sy, k) {
  if (k < 0) { const n = pickNear(sx, sy); if (n) { if (zoomQ.node !== n) zoomQ.k = 0; zoomQ.node = n; } else { zoomQ.node = null; } }
  else zoomQ.node = null;
  zoomQ.P = rayPoint(sx, sy); zoomQ.k += k; fly = null; idle = 0;
}
cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('pointerdown', e => {
  cvs.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drag = { x: e.clientX, y: e.clientY, moved: 0, pan: e.button === 2 || e.shiftKey, t: performance.now() };
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag.pinch = Math.hypot(a.x - b.x, a.y - b.y); drag.mid = [(a.x + b.x) / 2, (a.y + b.y) / 2]; drag.moved = 99; }
  fly = null; idle = 0; vel.yaw = vel.pitch = 0;
  window.dispatchEvent(new CustomEvent('world:interact'));
});
cvs.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!drag) { hover = pick(e.clientX, e.clientY); cvs.classList.toggle('point', !!hover); return; }
  idle = 0;
  if (ptrs.size === 2 && drag.pinch) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mid = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    zoomAt(mid[0], mid[1], -Math.log(d / drag.pinch)); drag.pinch = d;
    panBy(mid[0] - drag.mid[0], mid[1] - drag.mid[1]); drag.mid = mid; return;
  }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (drag.moved < 4) return;
  cvs.classList.add('drag');
  if (drag.pan || e.shiftKey) panBy(dx, dy);
  else { vel.yaw = -dx * .0055; vel.pitch = dy * .0045; cam.yaw += vel.yaw; cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + vel.pitch)); }
});
function panBy(dx, dy) { const k = cam.d / F; cam.T = add3(cam.T, add3(mul3(rt, -dx * k), mul3(up, dy * k))); }
cvs.addEventListener('pointerup', e => {
  ptrs.delete(e.pointerId);
  if (!drag) return;
  const d = drag; if (ptrs.size === 0) drag = null; cvs.classList.remove('drag');
  if (d.moved < 4 && performance.now() - d.t < 500) { const n = pick(e.clientX, e.clientY); if (n) flyToNode(n); }
});
cvs.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); drag = null; });
cvs.addEventListener('pointerleave', () => { if (!drag) hover = null; });
addEventListener('wheel', e => { e.preventDefault(); const k = Math.max(-.6, Math.min(.6, e.deltaY * (e.deltaMode === 1 ? .05 : .0016))); zoomAt(e.clientX, e.clientY, k); window.dispatchEvent(new CustomEvent('world:interact')); }, { passive: false });
addEventListener('keydown', e => {
  if (e.key === '1' || e.key === '2' || e.key === '3') setVariant(+e.key - 1);
  if (e.key === 'Escape' || e.key.toLowerCase() === 'h') { flyTo(HOME[vCur].T, HOME[vCur].d, HOME[vCur], 1.4); window.dispatchEvent(new CustomEvent('world:home')); }
});
document.getElementById('metaphors').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setVariant(+b.dataset.v); });
document.getElementById('home').addEventListener('click', () => { flyTo(HOME[vCur].T, HOME[vCur].d, HOME[vCur], 1.4); window.dispatchEvent(new CustomEvent('world:home')); });
addEventListener('resize', resize);

/* 只读测试钩子 + director.html 导演控制接口 */
window.__WORLD__ = {
  get cam() { return { ...cam, T: [...cam.T] }; },
  get focus() { return focus && focus.id; },
  get variant() { return vCur; },
  get busy() { return !!fly || !!morph; },
  get imgP() { return imgP; },
  get imgTotal() { return Object.keys(IMGS).length; },
  get imgReady() { return Object.values(IMGS).filter(o => o.ready).length; },
  get imgErr() { return imgErr; },
  get systems() { return PLANETS.length; },
  get frags() { return FRAG_COUNT; },
  get theme() { return TH.mode; },
  setTheme(m) { applyTheme(m); return TH.mode; },
  project(id) { basis(); const P = proj(BY[id].p); return P && [P[0], P[1]]; },
  setView(v, dur = 1.8) { setVariant(v, dur); },
  flyCam(T1, d1, yaw1, pitch1, dur = 1.3) { flyTo(T1, d1, { yaw: yaw1, pitch: pitch1 }, dur, null); },
  focusNode(id, d = 150, dur = 1.25) { const n = BY[id]; if (!n) return false; emitVisit(n); flyTo(null, d, null, dur, n); return true; },
};

/* boot */
resize();
const qv = +new URLSearchParams(location.search).get('v') || 0;
vCur = Math.max(0, Math.min(2, qv)); mix = [0, 0, 0]; mix[vCur] = 1;
document.querySelectorAll('#metaphors button').forEach(b => b.classList.toggle('on', +b.dataset.v === vCur));
cam.T = [...HOME[vCur].T]; cam.d = HOME[vCur].d * 1.5; cam.yaw = HOME[vCur].yaw - .5; cam.pitch = HOME[vCur].pitch + .2;
flyTo(HOME[vCur].T, HOME[vCur].d, HOME[vCur], 2.2);
requestAnimationFrame(t => { last = t; frame(t); });
})();
