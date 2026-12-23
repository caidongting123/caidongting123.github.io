/* 蔡东廷 · 脑内星图 — 正式声音引擎（09 柔和深空序幕 → 无缝退入 00 展厅微电流底音 + 精密机械交互声）
   设计原则：
   1. 默认静音，零首屏流量（访客点击开启声音后才懒加载 352 KB 的 intro-cosmos.mp3）。
   2. 30 秒开场播放柔和深空序幕（与 7 段刻度、暂停、跳过实时同步）；
      进入第 7 幕尾声或探索态后，按同音高 C2-G2-D3 无缝淡入 00 展厅微电流底音（0 KB）。
   3. 开启声音后，全站悬停、切视图、拨刻度、进星球、切明暗均带配套精密机械与星际微声。 */
(() => {
'use strict';

const INTRO_SRC = 'assets/intro-cosmos.mp3?v=20261223f';
const HANDOFF_MS = 27600; // 第 7 幕尾声与 00 同音高无缝接轨点

let enabled = false;
let ctx = null;
let master = null;
let sfxGain = null;
let mediaGain = null;
let mediaWired = false;
let mp3Loaded = false;

// 00 展厅微电流底音（纯 Web Audio API，0 KB）
let droneBus = null;
let droneFilter = null;
let airBus = null;
let droneReady = false;
let droneOn = false;

// 镜头缩放 / 飞入穿梭 / 旋转轨道的实时物理动态音效（0 KB）
let motionBus = null;
let motionAirFilter = null;
let motionToneOsc = null;
let motionToneGain = null;
let motionPanner = null;
let motionReady = false;
let motionLevel = 0;
let prevCam = null;
let prevFrameTs = 0;
let lastWheelTickTs = 0;

const audioEl = new Audio();
audioEl.preload = 'none';
audioEl.crossOrigin = 'anonymous';

let phase = 'off'; // 'off' | 'intro' | 'ambient'
let lastPaused = false;
let lastElapsed = 0;
let lastActive = false;
let lastHoverTs = 0;
let wasPoint = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 3.2;

    master = ctx.createGain();
    master.gain.value = 0.84;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.85;

    mediaGain = ctx.createGain();
    mediaGain.gain.value = 0.92;

    try {
      const src = ctx.createMediaElementSource(audioEl);
      src.connect(mediaGain);
      mediaGain.connect(comp);
      mediaWired = true;
    } catch {
      mediaWired = false;
      audioEl.volume = 0.78;
    }

    sfxGain.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

/* ---------- 00：极简展厅暖低音 + 微不可察的模拟电流空气感 ---------- */
function initDrone() {
  if (droneReady) return;
  const c = ensureCtx();

  droneBus = c.createGain();
  droneBus.gain.value = 0.0001;

  droneFilter = c.createBiquadFilter();
  droneFilter.type = 'lowpass';
  droneFilter.frequency.value = document.documentElement.dataset.theme === 'light' ? 500 : 320;
  droneFilter.Q.value = 0.9;

  // 极慢呼吸调制
  const lfo = c.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.11;
  const lfoG = c.createGain();
  lfoG.gain.value = 72;
  lfo.connect(lfoG);
  lfoG.connect(droneFilter.frequency);
  lfo.start();

  // C2 + G2 + D3（与 intro-cosmos.mp3 结尾和弦完全同音高，无缝衔接）
  [
    { f: 65.41, t: 'sine', g: 0.30 },
    { f: 98.00, t: 'triangle', g: 0.11 },
    { f: 146.83, t: 'sine', g: 0.058 },
    { f: 130.81, t: 'sine', g: 0.062, det: 3.5 },
  ].forEach(cfg => {
    const o = c.createOscillator();
    o.type = cfg.t;
    o.frequency.value = cfg.f;
    if (cfg.det) o.detune.value = cfg.det;
    const g = c.createGain();
    g.gain.value = cfg.g;
    o.connect(g);
    g.connect(droneFilter);
    o.start();
  });

  // 微妙温暖的模拟房间微电流空气底噪（循环 3 秒柔和粉红噪声）
  const nLen = Math.floor(c.sampleRate * 3.0);
  const nBuf = c.createBuffer(2, nLen, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = nBuf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < nLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2) * 0.32;
    }
  }
  const airSrc = c.createBufferSource();
  airSrc.buffer = nBuf;
  airSrc.loop = true;
  const airLP = c.createBiquadFilter();
  airLP.type = 'bandpass';
  airLP.frequency.value = 340;
  airLP.Q.value = 0.55;
  airBus = c.createGain();
  airBus.gain.value = 0.055;
  airSrc.connect(airLP);
  airLP.connect(airBus);
  airBus.connect(droneBus);
  airSrc.start();

  droneFilter.connect(droneBus);
  droneBus.connect(sfxGain);
  droneReady = true;
}

function setDrone(on, tau = 0.45) {
  droneOn = !!on;
  if (!droneReady && !on) return;
  initDrone();
  const now = ctx.currentTime;
  droneBus.gain.cancelScheduledValues(now);
  droneBus.gain.setTargetAtTime(on ? 0.34 : 0.0001, now, tau);
}

/* ---------- 镜头缩放 / 穿梭飞行 / 轨道旋转连续声场（物理速度实时驱动） ---------- */
function initMotion() {
  if (motionReady) return;
  const c = ensureCtx();

  motionBus = c.createGain();
  motionBus.gain.value = 0.0001;

  // 2.5 秒循环温润立体声粉红噪声，经高 Q 柔性带通滤波形成「镜头穿梭深空气流」
  const len = Math.floor(c.sampleRate * 2.5);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.035;
      b1 = 0.980 * b1 + w * 0.045;
      b2 = 0.930 * b2 + w * 0.060;
      d[i] = (b0 + b1 + b2) * 0.45;
    }
  }
  const air = c.createBufferSource();
  air.buffer = buf;
  air.loop = true;

  motionAirFilter = c.createBiquadFilter();
  motionAirFilter.type = 'bandpass';
  motionAirFilter.frequency.value = 320;
  motionAirFilter.Q.value = 1.65;

  const airGain = c.createGain();
  airGain.gain.value = 0.78;
  air.connect(motionAirFilter);
  motionAirFilter.connect(airGain);
  airGain.connect(motionBus);
  air.start();

  // 柔和的多普勒共振音（推近音高上扬聚焦，拉远音高下沉开阔）
  motionToneOsc = c.createOscillator();
  motionToneOsc.type = 'sine';
  motionToneOsc.frequency.value = 220;
  motionToneGain = c.createGain();
  motionToneGain.gain.value = 0.0001;
  motionToneOsc.connect(motionToneGain);
  motionToneGain.connect(motionBus);
  motionToneOsc.start();

  if (c.createStereoPanner) {
    motionPanner = c.createStereoPanner();
    motionPanner.pan.value = 0;
    motionBus.connect(motionPanner);
    motionPanner.connect(sfxGain);
  } else {
    motionBus.connect(sfxGain);
  }
  motionReady = true;
}

function silenceMotion(tau = 0.09) {
  motionLevel = 0;
  if (!motionReady || !ctx || !motionBus) return;
  const now = ctx.currentTime;
  motionBus.gain.setTargetAtTime(0.0001, now, tau);
  motionToneGain.gain.setTargetAtTime(0.0001, now, tau);
}

function updateMotionAudio(nowMs) {
  const W = window.__WORLD__;
  if (!W || !enabled || document.hidden) {
    if (motionLevel > 0.001) silenceMotion(0.08);
    prevCam = W ? W.cam : null;
    prevFrameTs = nowMs;
    return;
  }
  const cam = W.cam;
  if (!prevCam || !prevFrameTs) {
    prevCam = cam;
    prevFrameTs = nowMs;
    return;
  }
  const dt = Math.max(0.008, Math.min(0.08, (nowMs - prevFrameTs) / 1000));
  prevFrameTs = nowMs;

  // 1. 对数缩放速度（前进推近 < 0，后退拉远 > 0）
  const dLog = Math.log(Math.max(40, cam.d) / Math.max(40, prevCam.d));
  const vz = dLog / dt; // ~ -3.5..+3.5 (1/s)

  // 2. 轨道旋转速度与空间平移速度
  let dYaw = cam.yaw - prevCam.yaw;
  if (dYaw > Math.PI) dYaw -= Math.PI * 2;
  if (dYaw < -Math.PI) dYaw += Math.PI * 2;
  const dPitch = cam.pitch - prevCam.pitch;
  const dT = Math.hypot(cam.T[0] - prevCam.T[0], cam.T[1] - prevCam.T[1], cam.T[2] - prevCam.T[2]);
  const vOrbit = Math.hypot(dYaw, dPitch) / dt;
  const vPan = (dT / Math.max(160, cam.d)) / dt;
  prevCam = cam;

  // 忽略闲置缓慢自转（world.js 闲置自转约 0.045 rad/s）
  const zoomMag = Math.max(0, Math.abs(vz) - 0.055);
  const orbitMag = Math.max(0, vOrbit - 0.14);
  const panMag = Math.max(0, vPan - 0.09);

  // 序幕播放时降低比例避免盖过配乐，自由探索时完整呈现穿梭感
  const phaseScale = phase === 'intro' ? 0.36 : 1.0;
  const raw = Math.min(1.0, (zoomMag * 0.58 + panMag * 0.42 + orbitMag * 0.16) * phaseScale);

  if (raw < 0.015 && motionLevel < 0.005) {
    return;
  }

  initMotion();
  const c = ctx;
  const t = c.currentTime;
  motionLevel += (raw - motionLevel) * Math.min(1, dt * 11);

  // 距离归一化：0 = 最远全景(2400+), 1 = 贴近碎片(95)
  const closeness = Math.max(0, Math.min(1, 1 - Math.log(Math.max(95, cam.d) / 95) / Math.log(2400 / 95)));
  const isZoomIn = vz < -0.04;
  const isZoomOut = vz > 0.04;

  // 推近聚焦：滤波器上扬通透；拉远退回深空：滤波器下沉宽阔；旋转：柔和中低频气流
  let filterHz = 220 + closeness * 260;
  if (isZoomIn) filterHz = 280 + closeness * 380 + Math.min(280, zoomMag * 120);
  else if (isZoomOut) filterHz = Math.max(130, 320 - Math.min(170, zoomMag * 85) + closeness * 110);

  // 多普勒柔和共鸣音高（仅在明显缩放或飞入时浮现，极轻不抢耳）
  const dopplerHz = isZoomIn
    ? 196 + closeness * 196 + Math.min(90, zoomMag * 36)
    : isZoomOut
      ? Math.max(98, 220 + closeness * 90 - Math.min(95, zoomMag * 42))
      : 146.8 + closeness * 110;

  const targetBusGain = motionLevel < 0.008 ? 0.0001 : Math.min(0.40, motionLevel * 0.38);
  const zoomRatio = Math.min(1, zoomMag * 0.72 + panMag * 0.48);
  const targetToneGain = (motionLevel < 0.01 || zoomRatio < 0.04) ? 0.0001 : Math.min(0.14, motionLevel * zoomRatio * 0.15);

  motionBus.gain.setTargetAtTime(targetBusGain, t, 0.055);
  motionAirFilter.frequency.setTargetAtTime(filterHz, t, 0.065);
  motionToneOsc.frequency.setTargetAtTime(dopplerHz, t, 0.075);
  motionToneGain.gain.setTargetAtTime(targetToneGain, t, 0.065);

  if (motionPanner) {
    const panVal = Math.max(-0.55, Math.min(0.55, -dYaw * 6.5));
    motionPanner.pan.setTargetAtTime(Math.abs(dYaw) > 0.003 ? panVal : 0, t, 0.08);
  }
}

/* ---------- 滚轮精细调焦微声（类似 Leica / Braun 镜头对焦环阻尼刻度） ---------- */
function playZoomTick(zoomingIn, camDist) {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastWheelTickTs < 78) return;
  lastWheelTickTs = nowMs;

  const c = ensureCtx();
  const t = c.currentTime;
  const closeness = Math.max(0, Math.min(1, 1 - Math.log(Math.max(95, camDist) / 95) / Math.log(2600 / 95)));
  const baseHz = (zoomingIn ? 660 : 460) + closeness * 480;
  const endHz = zoomingIn ? baseHz * 1.18 : baseHz * 0.82;
  tone(c, baseHz, t, 0.038, { type: 'sine', gain: 0.068, freqEnd: endHz, atk: 0.003 });
  clickNoise(c, t, 0.022, zoomingIn ? 1800 : 1200, 0.035);
}

/* ---------- 配套柔和深空 × 精密机械交互微声（0 KB 实时合成） ---------- */
function tone(c, freq, start, dur, { type = 'sine', gain = 0.12, lp = 0, freqEnd = 0, atk = 0.005 } = {}) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (freqEnd > 0) o.frequency.exponentialRampToValueAtTime(freqEnd, start + dur * 0.85);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  let node = o;
  if (lp > 0) {
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
    node.connect(f); node = f;
  }
  node.connect(g);
  g.connect(sfxGain);
  o.start(start);
  o.stop(start + dur + 0.03);
}

function clickNoise(c, start, dur = 0.02, bp = 2600, gain = 0.055) {
  const len = Math.max(64, Math.floor(c.sampleRate * dur));
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
  const src = c.createBufferSource();
  src.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = bp; f.Q.value = 1.9;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(sfxGain);
  src.start(start);
}

function playSfx(kind) {
  if (!enabled) return;
  const c = ensureCtx();
  const t = c.currentTime;

  if (kind === 'hover') {
    // 极轻轨道星鸣
    tone(c, 1480, t, 0.16, { type: 'sine', gain: 0.048, freqEnd: 1760, atk: 0.006 });
  } else if (kind === 'detent') {
    // 柔和精密腕表卡扣
    tone(c, 2100, t, 0.026, { type: 'triangle', gain: 0.11, freqEnd: 880, lp: 3200, atk: 0.0015 });
    clickNoise(c, t, 0.018, 2400, 0.042);
  } else if (kind === 'view') {
    // 丝滑低频空间跃迁 + 柔五度提示
    tone(c, 112, t, 0.34, { type: 'sine', gain: 0.13, freqEnd: 72, atk: 0.016 });
    tone(c, 523.25, t + 0.02, 0.28, { type: 'sine', gain: 0.068, lp: 2000, atk: 0.008 });
    tone(c, 783.99, t + 0.075, 0.32, { type: 'sine', gain: 0.055, lp: 2200, atk: 0.01 });
  } else if (kind === 'select') {
    // 进星球/随机落点锁定微声
    tone(c, 98, t, 0.36, { type: 'sine', gain: 0.12, freqEnd: 65.41, atk: 0.012 });
    tone(c, 523.25, t + 0.015, 0.30, { type: 'sine', gain: 0.068, atk: 0.008 });
    tone(c, 1046.5, t + 0.065, 0.34, { type: 'sine', gain: 0.048, atk: 0.01 });
  } else if (kind === 'theme') {
    const isLight = document.documentElement.dataset.theme === 'light';
    tone(c, isLight ? 440 : 587.3, t, 0.24, { type: 'sine', gain: 0.075, freqEnd: isLight ? 659.25 : 392, atk: 0.008 });
  }
}

/* ---------- 懒加载并控制 09 序幕播放与无缝淡出 ---------- */
function ensureMp3() {
  if (mp3Loaded) return;
  audioEl.preload = 'auto';
  audioEl.src = INTRO_SRC;
  mp3Loaded = true;
}

function fadeMediaTo(target, sec = 0.28, onDone = null) {
  if (mediaWired && ctx && mediaGain) {
    const now = ctx.currentTime;
    mediaGain.gain.cancelScheduledValues(now);
    mediaGain.gain.setValueAtTime(Math.max(0.0001, mediaGain.gain.value), now);
    mediaGain.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + sec);
  } else {
    audioEl.volume = Math.max(0, Math.min(1, target));
  }
  if (onDone) setTimeout(onDone, sec * 1000 + 30);
}

function startIntroAt(sec) {
  ensureCtx();
  ensureMp3();
  phase = 'intro';
  setDrone(false, 0.28);

  const clamped = Math.max(0, Math.min(29.4, sec));
  if (mediaWired && ctx && mediaGain) {
    const now = ctx.currentTime;
    mediaGain.gain.cancelScheduledValues(now);
    mediaGain.gain.setValueAtTime(0.0001, now);
    mediaGain.gain.linearRampToValueAtTime(0.92, now + 0.28);
  }
  if (audioEl.readyState >= 1) {
    try { audioEl.currentTime = clamped; } catch {}
  } else {
    audioEl.addEventListener('loadedmetadata', () => {
      if (enabled && phase === 'intro') {
        try { audioEl.currentTime = clamped; } catch {}
      }
    }, { once: true });
  }
  // 必须在点击事件同步调用 play()，确保手机 Safari / 微信内置浏览器与远程 HTTPS 均立刻起播
  audioEl.play().catch(() => {});
}

function enterAmbient(fadeOutSec = 0.85) {
  phase = 'ambient';
  if (enabled) setDrone(true, 0.72);
  if (!audioEl.paused) {
    fadeMediaTo(0.0001, fadeOutSec, () => {
      if (phase !== 'intro') {
        try { audioEl.pause(); } catch {}
      }
    });
  }
}

/* ---------- 总开关（默认关闭，点击开启/关闭） ---------- */
function setEnabled(next) {
  enabled = !!next;
  syncButtons();
  if (!enabled) {
    phase = 'off';
    setDrone(false, 0.14);
    silenceMotion(0.08);
    fadeMediaTo(0.0001, 0.16, () => {
      if (!enabled) { try { audioEl.pause(); } catch {} }
    });
    return;
  }
  ensureCtx();
  playSfx('detent');
  const D = window.__DIRECTOR__;
  if (D && D.active && !D.paused && D.elapsed < HANDOFF_MS) {
    startIntroAt(D.elapsed / 1000);
  } else if (D && D.active && D.paused && D.elapsed < HANDOFF_MS) {
    ensureMp3();
    phase = 'intro';
    setDrone(false, 0.2);
  } else {
    enterAmbient(0.2);
  }
  lastPaused = D ? D.paused : false;
  lastElapsed = D ? D.elapsed : 0;
  lastActive = D ? D.active : false;
}

function syncButtons() {
  const topBtn = document.getElementById('soundToggleBtn');
  const topLbl = document.getElementById('soundToggleLbl');
  if (topBtn) {
    topBtn.classList.toggle('is-on', enabled);
    topBtn.setAttribute('aria-pressed', String(enabled));
    topBtn.title = enabled ? '关闭声音（当前：09 深空序幕 + 00 展厅底音）' : '开启声音（默认静音）';
  }
  if (topLbl) topLbl.textContent = enabled ? '有声' : '静音';

  const reelBtn = document.getElementById('reelSoundBtn');
  const reelTxt = document.getElementById('reelSoundTxt');
  if (reelBtn) {
    reelBtn.classList.toggle('is-on', enabled);
    reelBtn.setAttribute('aria-pressed', String(enabled));
  }
  if (reelTxt) reelTxt.textContent = enabled ? '静音' : '配乐';
}

/* ---------- 帧循环：与 30 秒开场精准联动 & 镜头缩放穿梭/悬停微声检测 ---------- */
function tick(nowMs) {
  const D = window.__DIRECTOR__;
  if (enabled && D) {
    // 1. 重看 30 秒开场（从未激活变成激活，或进度被重置到开头）
    if (D.active && !lastActive && D.elapsed < HANDOFF_MS) {
      startIntroAt(D.elapsed / 1000);
    }

    if (D.active) {
      // 2. 暂停 / 恢复
      if (D.paused && !lastPaused && phase === 'intro') {
        try { audioEl.pause(); } catch {}
      } else if (!D.paused && lastPaused && phase === 'intro' && D.elapsed < HANDOFF_MS) {
        startIntroAt(D.elapsed / 1000);
      }

      // 3. 点击 7 段刻度跳幕
      if (!D.paused && Math.abs(D.elapsed - lastElapsed) > 1050) {
        if (D.elapsed < HANDOFF_MS) startIntroAt(D.elapsed / 1000);
        else enterAmbient(0.5);
      }

      // 4. 第 7 幕尾声：无缝交接给同音高 00 展厅微电流底音
      if (!D.paused && phase === 'intro' && D.elapsed >= HANDOFF_MS) {
        enterAmbient(1.4);
      }
    } else if (lastActive && phase === 'intro') {
      // 5. 开场自然播完或被跳过/拖拽打断 → 平滑淡入 00 探索底音
      enterAmbient(0.55);
    }

    lastPaused = D.paused;
    lastElapsed = D.elapsed;
    lastActive = D.active;
  }

  // 实时镜头缩放 / 飞入穿梭 / 旋转轨道声音
  updateMotionAudio(nowMs || performance.now());

  // 悬停星球 / 碎片微声
  const cvs = document.getElementById('world');
  if (cvs) {
    const isPoint = cvs.classList.contains('point');
    if (isPoint && !wasPoint && enabled) {
      const now = performance.now();
      if (now - lastHoverTs > 200) {
        lastHoverTs = now;
        playSfx('hover');
      }
    }
    wasPoint = isPoint;
  }

  requestAnimationFrame(tick);
}

/* ---------- 绑定按钮与全站交互微声 ---------- */
document.getElementById('soundToggleBtn')?.addEventListener('click', () => setEnabled(!enabled));
document.getElementById('reelSoundBtn')?.addEventListener('click', () => setEnabled(!enabled));

document.getElementById('metaphors')?.addEventListener('click', e => {
  if (e.target.closest('[data-v]')) playSfx('view');
});
document.getElementById('dialRail')?.addEventListener('click', e => {
  if (e.target.closest('.dial-seg')) playSfx('detent');
});
document.getElementById('pauseReel')?.addEventListener('click', () => playSfx('detent'));
document.getElementById('skipReel')?.addEventListener('click', () => playSfx('detent'));
document.getElementById('home')?.addEventListener('click', () => playSfx('view'));
document.getElementById('tourBtn')?.addEventListener('click', () => playSfx('select'));
document.getElementById('expDots')?.addEventListener('click', e => {
  if (e.target.closest('.exp-dot')) playSfx('select');
});
document.getElementById('contactBtn')?.addEventListener('click', () => playSfx('detent'));
document.getElementById('brandBtn')?.addEventListener('click', () => playSfx('detent'));
document.getElementById('contactClose')?.addEventListener('click', () => playSfx('detent'));
document.getElementById('contactCard')?.addEventListener('click', e => {
  if (e.target.closest('.cc-btn')) playSfx('hover');
});
document.getElementById('world')?.addEventListener('pointerup', () => {
  if (wasPoint) playSfx('select');
});
window.addEventListener('wheel', e => {
  if (!enabled || !window.__WORLD__) return;
  playZoomTick(e.deltaY < 0, window.__WORLD__.cam.d);
}, { passive: true });

window.addEventListener('world:theme', e => {
  if (droneReady && droneFilter && ctx) {
    droneFilter.frequency.setTargetAtTime(e.detail.theme === 'light' ? 500 : 320, ctx.currentTime, 0.28);
  }
  playSfx('theme');
});
window.addEventListener('world:visit', () => {
  if (window.__DIRECTOR__ && !window.__DIRECTOR__.active) playSfx('select');
});

// 切走浏览器标签页自动静音暂停，回来恢复
document.addEventListener('visibilitychange', () => {
  if (!enabled) return;
  if (document.hidden) {
    if (droneReady && droneBus && ctx) droneBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    silenceMotion(0.08);
    if (!audioEl.paused) { try { audioEl.pause(); } catch {} }
  } else {
    if (phase === 'ambient') setDrone(true, 0.35);
    else if (phase === 'intro' && window.__DIRECTOR__ && !window.__DIRECTOR__.paused) {
      audioEl.play().catch(() => {});
    }
  }
});

syncButtons();
requestAnimationFrame(tick);

window.__SOUND__ = {
  get enabled() { return enabled; },
  get phase() { return phase; },
  get droneOn() { return droneOn; },
  get motionLevel() { return Number(motionLevel.toFixed(3)); },
  get motionReady() { return motionReady; },
  get mp3Loaded() { return mp3Loaded; },
  get audioDuration() { return audioEl.duration; },
  setEnabled,
  playSfx,
};
})();
