import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const STORAGE_KEY = 'cookie_3d_v1';

const COLORS = {
  brown: 0x8a4f23,
  cream: 0xffd4a0,
  ink: 0x1e1814,
  red: 0xff6f7e,
  leaf: 0x7ec86c,
  gold: 0xf7c948,
};

const ACCESSORIES = [
  { id: 'none', label: '없음', reqLevel: 1 },
  { id: 'ribbon', label: '리본', reqLevel: 1 },
  { id: 'glasses', label: '선글라스', reqLevel: 2 },
  { id: 'leaf', label: '새싹', reqLevel: 3 },
  { id: 'halo', label: '천사링', reqLevel: 4 },
  { id: 'crown', label: '왕관', reqLevel: 5 },
];

const SKILLS = [
  { id: 'knead', label: '꾹꾹이', reqLevel: 1, quote: '야무지게 꾹꾹꾹... 폭신하군.' },
  { id: 'roll', label: '앞구르기', reqLevel: 2, quote: '데굴데굴! 3D 앞구르기 대성공!' },
  { id: 'highfive', label: '하이파이브', reqLevel: 3, quote: '짝! 간식 하나 값이다!' },
  { id: 'flip', label: '공중제비', reqLevel: 4, quote: '이 몸의 완벽한 3D 백플립!' },
  { id: 'beam', label: '우주냥이빔', reqLevel: 5, quote: '우주 최강 3D 쿠키 빔 발사!' },
];

const STAGES = [
  { level: 1, title: '아기 3D 쿠키' },
  { level: 2, title: '쪼꼬미 3D 쿠키' },
  { level: 3, title: '동글 3D 쿠키' },
  { level: 4, title: '대왕 3D 쿠키' },
  { level: 5, title: '우주 최강 신(神) 쿠키' },
];

const DEFAULT_STATE = {
  place: 'living',
  pose: 'sit',
  accessory: 'none',
  level: 1,
  exp: 0,
  full: 75,
  mood: 70,
  derp: 12,
  cupsBroken: 0,
  walkMeters: 0,
  soundOn: true,
};

let state = loadState();
let audioCtx = null;
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const el = {
  canvas: document.getElementById('cookie-canvas'),
  stage: document.getElementById('stage-3d'),
  speech: document.getElementById('speech-bubble'),
  log: document.getElementById('activity-log'),
  placeTabs: document.getElementById('place-tabs'),
  placeActions: document.getElementById('place-actions'),
  poseButtons: document.getElementById('pose-buttons'),
  accButtons: document.getElementById('acc-buttons'),
  skillButtons: document.getElementById('skill-buttons'),
  levelBadge: document.getElementById('level-badge'),
  stageLabel: document.getElementById('stage-label'),
  cupCount: document.getElementById('cup-count'),
  statFullVal: document.getElementById('stat-full-val'),
  statFullBar: document.getElementById('stat-full-bar'),
  statMoodVal: document.getElementById('stat-mood-val'),
  statMoodBar: document.getElementById('stat-mood-bar'),
  statDerpVal: document.getElementById('stat-derp-val'),
  statDerpBar: document.getElementById('stat-derp-bar'),
  expText: document.getElementById('exp-text'),
  expBar: document.getElementById('exp-bar'),
  soundToggle: document.getElementById('sound-toggle'),
  soundIcon: document.getElementById('sound-icon'),
  resetCamBtn: document.getElementById('reset-cam-btn'),
  toast: document.getElementById('toast'),
  btnFeed: document.getElementById('btn-feed'),
  btnPet: document.getElementById('btn-pet'),
  btnPlay: document.getElementById('btn-play'),
  btnSleep: document.getElementById('btn-sleep'),
  btnCall: document.getElementById('btn-call'),
  btnCup: document.getElementById('btn-cup'),
};

// --- Web Audio SFX (현실적인 씹기 & 골골송) ---
function ensureAudio() {
  if (!state.soundOn) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(f1, f2, dur, type = 'sine', gain = 0.06, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(gain, now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function playRealChew(delay = 0, intensity = 1) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const dur = 0.085 + Math.random() * 0.03;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const env = Math.sin((i / len) * Math.PI) ** 1.4;
    const grain = Math.random() < 0.045 ? (Math.random() * 2 - 1) * 1.4 : (Math.random() * 2 - 1) * 0.55;
    last = last * 0.52 + grain * 0.48;
    ch[i] = last * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520 + Math.random() * 180, now);
  const lg = ctx.createGain();
  lg.gain.setValueAtTime(0.3 * intensity, now);
  src.connect(lp);
  lp.connect(lg);
  lg.connect(ctx.destination);
  src.start(now);
}

function playPurr(duration = 0.72) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const carrier = ctx.createOscillator();
  carrier.type = 'sawtooth';
  carrier.frequency.setValueAtTime(64, now);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(175, now);
  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(26, now);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(0.055, now);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(0.075, now + 0.12);
  env.gain.exponentialRampToValueAtTime(0.001, now + duration);
  lfo.connect(lfoGain);
  lfoGain.connect(env.gain);
  carrier.connect(lp);
  lp.connect(env);
  env.connect(ctx.destination);
  carrier.start(now);
  lfo.start(now);
  carrier.stop(now + duration + 0.04);
  lfo.stop(now + duration + 0.04);
}

function sfx(kind) {
  if (!state.soundOn) return;
  if (kind === 'eat') {
    playRealChew(0, 0.95);
    playRealChew(0.15, 1.05);
    playRealChew(0.32, 0.85);
  } else if (kind === 'purr') {
    playPurr(0.75);
  } else if (kind === 'meow') {
    playTone(540, 760, 0.14, 'triangle', 0.065);
    playTone(760, 460, 0.2, 'triangle', 0.055, 0.12);
  } else if (kind === 'play') {
    playTone(520, 880, 0.1, 'sine', 0.05);
    playTone(680, 1020, 0.12, 'sine', 0.045, 0.12);
  } else if (kind === 'cup') {
    playTone(900, 320, 0.14, 'triangle', 0.06);
    playTone(1400, 780, 0.1, 'sine', 0.05, 0.34);
  } else if (kind === 'levelup') {
    playTone(523, 523, 0.1, 'triangle', 0.07, 0);
    playTone(659, 659, 0.1, 'triangle', 0.07, 0.1);
    playTone(784, 784, 0.12, 'triangle', 0.07, 0.2);
    playTone(1046, 1046, 0.24, 'triangle', 0.07, 0.32);
  } else if (kind === 'ignore') {
    playTone(220, 180, 0.14, 'sine', 0.04);
  }
}

function showToast(msg) {
  el.toast.textContent = msg;
  try {
    if (el.toast.matches(':popover-open')) el.toast.hidePopover();
    el.toast.showPopover();
  } catch {
    el.toast.classList.add(':popover-open');
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    try { el.toast.hidePopover(); } catch { el.toast.classList.remove(':popover-open'); }
  }, 2300);
}

// --- Three.js 씬 세팅 ---
const renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfbf3e6);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const defaultCamPos = new THREE.Vector3(0, 2.2, 5.2);
camera.position.copy(defaultCamPos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 2.6;
controls.maxDistance = 8.2;
controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 0.9, 0);
controls.update();

// 조명
const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xceb291, 1.15);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff7e6, 1.25);
dirLight.position.set(3.5, 6.2, 4.2);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 16;
const s = 4;
dirLight.shadow.camera.left = -s;
dirLight.shadow.camera.right = s;
dirLight.shadow.camera.top = s;
dirLight.shadow.camera.bottom = -s;
scene.add(dirLight);

// --- 쿠키 3D 얼굴 텍스처 (캔버스: 갈색 무늬 경계선에 눈이 딱 얹힘 + ω 입) ---
function createCookieFaceTexture(blink = false, expr = 'normal') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // 살구색 베이스
  ctx.fillStyle = '#ffd4a0';
  ctx.fillRect(0, 0, 512, 512);

  // 갈색 머리 두건 무늬 (중앙 ^ 모양으로 내려오고 눈 아래쪽 라인 통과)
  ctx.fillStyle = '#8a4f23';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(512, 0);
  ctx.lineTo(512, 290);
  ctx.quadraticCurveTo(360, 295, 292, 272);
  ctx.quadraticCurveTo(268, 256, 256, 232);
  ctx.quadraticCurveTo(244, 256, 220, 272);
  ctx.quadraticCurveTo(152, 295, 0, 290);
  ctx.closePath();
  ctx.fill();

  // 경계선 잉크
  ctx.strokeStyle = '#121010';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.quadraticCurveTo(152, 295, 220, 272);
  ctx.quadraticCurveTo(244, 256, 256, 232);
  ctx.quadraticCurveTo(268, 256, 292, 272);
  ctx.quadraticCurveTo(360, 295, 512, 290);
  ctx.stroke();

  // 눈 (경계선에 딱 얹혀있게 배치!)
  ctx.fillStyle = '#121010';
  ctx.strokeStyle = '#121010';
  if (blink || expr === 'sleep') {
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(182, 268);
    ctx.quadraticCurveTo(205, 292, 228, 268);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(284, 268);
    ctx.quadraticCurveTo(307, 292, 330, 268);
    ctx.stroke();
  } else if (expr === 'happy') {
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(182, 274);
    ctx.quadraticCurveTo(205, 240, 228, 274);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(284, 274);
    ctx.quadraticCurveTo(307, 240, 330, 274);
    ctx.stroke();
  } else {
    // 원본 세로 까만 점눈
    ctx.beginPath();
    ctx.ellipse(205, 268, 17, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(307, 268, 17, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 귀여운 ω 입
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(228, 306);
  ctx.quadraticCurveTo(240, 328, 256, 308);
  ctx.quadraticCurveTo(272, 328, 284, 306);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const faceTexNormal = createCookieFaceTexture(false, 'normal');
const faceTexBlink = createCookieFaceTexture(true, 'normal');
const faceTexHappy = createCookieFaceTexture(false, 'happy');
const faceTexSleep = createCookieFaceTexture(false, 'sleep');

// --- 3D 쿠키 캐릭터 조립 ---
const cookieRoot = new THREE.Group();
scene.add(cookieRoot);

const cookieBodyGroup = new THREE.Group();
cookieRoot.add(cookieBodyGroup);

const matCream = new THREE.MeshStandardMaterial({ color: COLORS.cream, roughness: 0.72 });
const matBrown = new THREE.MeshStandardMaterial({ color: COLORS.brown, roughness: 0.78 });
const matInk = new THREE.MeshStandardMaterial({ color: COLORS.ink, roughness: 0.55 });
const matGold = new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.25, metalness: 0.72 });

// 살구색 몸통
const bodyGeo = new THREE.SphereGeometry(0.72, 32, 24);
const bodyMesh = new THREE.Mesh(bodyGeo, matCream);
bodyMesh.position.set(0, 0.62, 0);
bodyMesh.scale.set(1.08, 0.86, 1.0);
bodyMesh.castShadow = true;
bodyMesh.receiveShadow = true;
cookieBodyGroup.add(bodyMesh);

// 등 뒤 짧고 두꺼운 갈색 줄무늬 3개!
const stripeGroup = new THREE.Group();
for (let i = 0; i < 3; i += 1) {
  const stripe = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.085, 0.28, 8, 12),
    matBrown
  );
  stripe.rotation.z = Math.PI / 2;
  stripe.position.set(0, 0.84 - i * 0.19, -0.63 + Math.abs(i - 1) * 0.04);
  stripe.rotation.x = 0.25 - i * 0.18;
  stripe.castShadow = true;
  stripeGroup.add(stripe);
}
cookieBodyGroup.add(stripeGroup);

// 발 4개 (식빵 자세일 때 완전히 숨김!)
const pawsGroup = new THREE.Group();
const pawFL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), matCream);
pawFL.scale.set(1, 0.62, 1.25);
pawFL.position.set(-0.34, 0.13, 0.45);
pawFL.castShadow = true;
const pawFR = pawFL.clone();
pawFR.position.set(0.34, 0.13, 0.45);
const pawBL = pawFL.clone();
pawBL.position.set(-0.42, 0.13, -0.35);
const pawBR = pawFL.clone();
pawBR.position.set(0.42, 0.13, -0.35);
pawsGroup.add(pawFL, pawFR, pawBL, pawBR);
cookieBodyGroup.add(pawsGroup);

// 꼬리 (살구색)
const tailPivot = new THREE.Group();
tailPivot.position.set(0, 0.46, -0.66);
const tailMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.52, 10, 14), matCream);
tailMesh.position.set(0, 0.24, -0.18);
tailMesh.rotation.x = -0.65;
tailMesh.castShadow = true;
tailPivot.add(tailMesh);
cookieBodyGroup.add(tailPivot);

// 머리 그룹
const headGroup = new THREE.Group();
headGroup.position.set(0, 1.38, 0.18);
cookieBodyGroup.add(headGroup);

const headGeo = new THREE.SphereGeometry(0.62, 32, 24);
const faceMat = new THREE.MeshStandardMaterial({ map: faceTexNormal, roughness: 0.72 });
const headMesh = new THREE.Mesh(headGeo, faceMat);
headMesh.scale.set(1.18, 0.9, 0.96);
headMesh.rotation.y = -Math.PI / 2;
headMesh.castShadow = true;
headMesh.receiveShadow = true;
headGroup.add(headMesh);

// 갈색 뾰족 귀 2개
const earGeo = new THREE.ConeGeometry(0.27, 0.48, 20);
const earL = new THREE.Mesh(earGeo, matBrown);
earL.position.set(-0.44, 0.48, -0.02);
earL.rotation.z = 0.28;
earL.castShadow = true;
const earR = new THREE.Mesh(earGeo, matBrown);
earR.position.set(0.44, 0.48, -0.02);
earR.rotation.z = -0.28;
earR.castShadow = true;
headGroup.add(earL, earR);

// --- 3D 악세서리 그룹들 ---
const accNodes = {};

// 리본
const ribbonG = new THREE.Group();
ribbonG.position.set(0, -0.46, 0.54);
const bowL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), new THREE.MeshStandardMaterial({ color: COLORS.red, roughness: 0.5 }));
bowL.scale.set(1.3, 0.9, 0.65);
bowL.position.set(-0.15, 0, 0);
const bowR = bowL.clone();
bowR.position.set(0.15, 0, 0);
const bowMid = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshStandardMaterial({ color: 0xff9aa5, roughness: 0.45 }));
ribbonG.add(bowL, bowR, bowMid);
accNodes.ribbon = ribbonG;
headGroup.add(ribbonG);

// 선글라스
const glassesG = new THREE.Group();
glassesG.position.set(0, 0.04, 0.59);
const lensGeo = new THREE.BoxGeometry(0.32, 0.2, 0.06);
const lensL = new THREE.Mesh(lensGeo, matInk);
lensL.position.set(-0.22, 0, 0);
const lensR = lensL.clone();
lensR.position.set(0.22, 0, 0);
const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.05), matGold);
glassesG.add(lensL, lensR, bridge);
accNodes.glasses = glassesG;
headGroup.add(glassesG);

// 새싹 (잎 2장!)
const leafG = new THREE.Group();
leafG.position.set(0, 0.56, 0);
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 10), matInk);
stem.position.set(0, 0.1, 0);
const leafMat = new THREE.MeshStandardMaterial({ color: COLORS.leaf, roughness: 0.55 });
const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), leafMat);
l1.scale.set(1.45, 0.42, 0.72);
l1.position.set(-0.18, 0.24, 0);
l1.rotation.z = 0.48;
const l2 = l1.clone();
l2.position.set(0.18, 0.24, 0);
l2.rotation.z = -0.48;
leafG.add(stem, l1, l2);
accNodes.leaf = leafG;
headGroup.add(leafG);

// 천사링 (머리 위에 정확히 둥둥!)
const haloG = new THREE.Group();
haloG.position.set(0, 0.92, 0);
const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 14, 36), matGold);
haloRing.rotation.x = Math.PI / 2;
haloG.add(haloRing);
accNodes.halo = haloG;
headGroup.add(haloG);

// 왕관 (머리 위에 정확히 둥둥!)
const crownG = new THREE.Group();
crownG.position.set(0, 0.78, 0);
const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.22, 16), matGold);
const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshStandardMaterial({ color: 0xff6b7e }));
gem.position.set(0, 0, 0.27);
crownG.add(crownBase, gem);
for (let i = 0; i < 4; i += 1) {
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 12), matGold);
  const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
  spike.position.set(Math.cos(a) * 0.21, 0.16, Math.sin(a) * 0.21);
  crownG.add(spike);
}
accNodes.crown = crownG;
headGroup.add(crownG);

function updateAccessories() {
  Object.entries(accNodes).forEach(([key, node]) => {
    node.visible = state.accessory === key;
  });
}

// --- 3D 환경 3곳 (거실 / 주방 / 밖) ---
const ground = new THREE.Mesh(
  new THREE.CylinderGeometry(5.5, 5.5, 0.2, 48),
  new THREE.MeshStandardMaterial({ color: 0xe6cca9, roughness: 0.92 })
);
ground.position.y = -0.1;
ground.receiveShadow = true;
scene.add(ground);

// 거실 그룹
const livingGroup = new THREE.Group();
const rug = new THREE.Mesh(
  new THREE.CylinderGeometry(1.5, 1.5, 0.04, 40),
  new THREE.MeshStandardMaterial({ color: 0xf4dfd0, roughness: 0.95 })
);
rug.position.y = 0.02;
rug.receiveShadow = true;
livingGroup.add(rug);

// 소파
const sofaMat = new THREE.MeshStandardMaterial({ color: 0xe6ab9b, roughness: 0.85 });
const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.85), sofaMat);
sofaBase.position.set(-2.0, 0.21, -0.5);
sofaBase.castShadow = true;
sofaBase.receiveShadow = true;
const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 0.24), sofaMat);
sofaBack.position.set(-2.0, 0.68, -0.82);
sofaBack.castShadow = true;
livingGroup.add(sofaBase, sofaBack);

// 캣타워
const woodMat = new THREE.MeshStandardMaterial({ color: 0xc9a882, roughness: 0.88 });
const towerBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), woodMat);
towerBase.position.set(2.0, 0.07, -0.6);
const towerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.65, 16), new THREE.MeshStandardMaterial({ color: 0xd9c2a2 }));
towerPost.position.set(2.0, 0.9, -0.6);
towerPost.castShadow = true;
const towerTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), woodMat);
towerTop.position.set(2.0, 1.72, -0.6);
towerTop.castShadow = true;
livingGroup.add(towerBase, towerPost, towerTop);

// 선반 & 3D 깨뜨릴 물컵
const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.5), woodMat);
shelf.position.set(1.5, 1.0, 1.05);
shelf.castShadow = true;
livingGroup.add(shelf);

const shelfCup = new THREE.Mesh(
  new THREE.CylinderGeometry(0.16, 0.13, 0.34, 20),
  new THREE.MeshStandardMaterial({ color: 0x9fd2ee, transparent: true, opacity: 0.85, roughness: 0.18 })
);
shelfCup.position.set(1.5, 1.22, 1.05);
shelfCup.castShadow = true;
livingGroup.add(shelfCup);
scene.add(livingGroup);

// 주방 그룹
const kitchenGroup = new THREE.Group();
const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 1.0), new THREE.MeshStandardMaterial({ color: 0xcba37a, roughness: 0.8 }));
counter.position.set(0, 0.4, -1.7);
counter.receiveShadow = true;
counter.castShadow = true;
const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.42, 24), new THREE.MeshStandardMaterial({ color: 0xf08a6c, roughness: 0.45 }));
pot.position.set(0.85, 1.01, -1.7);
pot.castShadow = true;
const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.55), new THREE.MeshStandardMaterial({ color: 0xdeb485 }));
board.position.set(-0.65, 0.84, -1.65);
kitchenGroup.add(counter, pot, board);
scene.add(kitchenGroup);

// 밖 그룹
const outsideGroup = new THREE.Group();
const flowerColors = [0xffde59, 0xff8fa3, 0xffffff];
for (let i = 0; i < 8; i += 1) {
  const a = (i / 8) * Math.PI * 2;
  const r = 1.9 + (i % 2) * 0.7;
  const fl = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 12),
    new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length] })
  );
  fl.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
  outsideGroup.add(fl);
}
for (let i = 0; i < 3; i += 1) {
  const cloud = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })
  );
  cloud.scale.set(1.6, 0.65, 1);
  cloud.position.set(-2.2 + i * 2.2, 3.2 + (i % 2) * 0.35, -3.5);
  outsideGroup.add(cloud);
}
scene.add(outsideGroup);

function applyPlace(place) {
  state.place = place;
  livingGroup.visible = place === 'living';
  kitchenGroup.visible = place === 'kitchen';
  outsideGroup.visible = place === 'outside';

  if (place === 'living') {
    scene.background = new THREE.Color(0xfbf3e6);
    ground.material.color.setHex(0xe6cca9);
  } else if (place === 'kitchen') {
    scene.background = new THREE.Color(0xeaf5ee);
    ground.material.color.setHex(0xd8c3a5);
  } else {
    scene.background = new THREE.Color(0xbce6ff);
    ground.material.color.setHex(0x88c765);
  }

  el.placeTabs.querySelectorAll('.place-tab').forEach((t) => {
    t.setAttribute('aria-pressed', String(t.dataset.place === place));
  });
  cookieRoot.position.set(0, 0, 0);
  renderPlaceActions();
  saveState();
}

// --- 포즈 적용 ---
let activeSkillAnim = null;
let skillAnimTime = 0;
let cupFalling = false;
let cupFallTime = 0;
let currentExpr = 'normal';

function applyPose(pose) {
  state.pose = pose;
  cookieBodyGroup.rotation.set(0, 0, 0);
  cookieBodyGroup.position.set(0, 0, 0);
  bodyMesh.scale.set(1.08, 0.86, 1.0);
  bodyMesh.position.set(0, 0.62, 0);
  headGroup.position.set(0, 1.38, 0.18);
  headGroup.rotation.set(0, 0, 0);
  pawsGroup.visible = true;
  pawFR.position.set(0.34, 0.13, 0.45);
  stripeGroup.visible = true;
  stripeGroup.position.set(0, 0, 0);
  stripeGroup.rotation.set(0, 0, 0);
  currentExpr = 'normal';

  if (pose === 'loaf') {
    // 타원형 식빵 + 발 숨김!
    bodyMesh.scale.set(1.38, 0.72, 1.0);
    bodyMesh.position.set(0, 0.42, 0);
    headGroup.position.set(0, 0.88, 0.45);
    pawsGroup.visible = false;
    stripeGroup.position.set(0, -0.1, 0);
    currentExpr = 'sleep';
  } else if (pose === 'stretch') {
    bodyMesh.scale.set(0.95, 0.78, 1.45);
    bodyMesh.position.set(0, 0.56, -0.1);
    cookieBodyGroup.rotation.x = 0.25;
    headGroup.position.set(0, 0.92, 0.78);
    pawFL.position.set(-0.34, 0.08, 0.85);
    pawFR.position.set(0.34, 0.08, 0.85);
  } else if (pose === 'belly') {
    cookieBodyGroup.rotation.z = Math.PI;
    cookieBodyGroup.position.set(0, 1.25, 0);
    currentExpr = 'happy';
  } else if (pose === 'jump') {
    cookieBodyGroup.position.y = 0.55;
    currentExpr = 'happy';
  } else if (pose === 'swat') {
    pawFR.position.set(0.45, 0.72, 0.75);
  } else if (pose === 'back') {
    cookieBodyGroup.rotation.y = Math.PI;
  }

  faceMat.map = currentExpr === 'happy' ? faceTexHappy : currentExpr === 'sleep' ? faceTexSleep : faceTexNormal;
  el.poseButtons.querySelectorAll('.chip').forEach((c) => {
    c.setAttribute('aria-pressed', String(c.dataset.pose === pose));
  });
  saveState();
}

// --- UI 렌더링 ---
function renderAccButtons() {
  el.accButtons.innerHTML = '';
  ACCESSORIES.forEach((item) => {
    const unlocked = state.level >= item.reqLevel;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip${unlocked ? '' : ' locked'}${state.accessory === item.id ? ' acc-active' : ''}`;
    btn.textContent = unlocked ? item.label : `🔒${item.label} Lv.${item.reqLevel}`;
    btn.addEventListener('click', () => {
      if (!unlocked) {
        showToast(`Lv.${item.reqLevel} 달성하면 [${item.label}] 해금!`);
        sfx('ignore');
        return;
      }
      state.accessory = item.id;
      updateAccessories();
      renderAccButtons();
      sfx('play');
      saveState();
    });
    el.accButtons.appendChild(btn);
  });
}

function renderSkillButtons() {
  el.skillButtons.innerHTML = '';
  SKILLS.forEach((sk) => {
    const unlocked = state.level >= sk.reqLevel;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip${unlocked ? '' : ' locked'}`;
    btn.textContent = unlocked ? sk.label : `🔒${sk.label} Lv.${sk.reqLevel}`;
    btn.addEventListener('click', () => {
      if (!unlocked) {
        showToast(`Lv.${sk.reqLevel} 달성하면 [${sk.label}] 기술을 배워요!`);
        sfx('ignore');
        return;
      }
      activeSkillAnim = sk.id;
      skillAnimTime = 0;
      state.mood = clamp(state.mood + 10, 0, 100);
      state.derp = clamp(state.derp + 8, 0, 999);
      gainExp(14);
      sfx(sk.id === 'knead' ? 'purr' : 'levelup');
      say(sk.quote, `3D 기술 발동! [${sk.label}]`);
      renderStats();
      saveState();
    });
    el.skillButtons.appendChild(btn);
  });
}

function renderPlaceActions() {
  el.placeActions.innerHTML = '';
  if (state.place === 'living') {
    const sofa = document.createElement('button');
    sofa.className = 'place-action-btn';
    sofa.textContent = '🛋️ 소파에서 쉬기';
    sofa.addEventListener('click', () => {
      cookieRoot.position.set(-2.0, 0.42, -0.45);
      applyPose('loaf');
      sfx('purr');
      gainExp(14);
      say('3D 소파도 완전 푹신하네~', '소파 위로 올라가 식빵을 굽습니다.');
      renderStats();
    });
    const tower = document.createElement('button');
    tower.className = 'place-action-btn';
    tower.textContent = '🪵 캣타워 오르기';
    tower.addEventListener('click', () => {
      cookieRoot.position.set(2.0, 1.78, -0.6);
      applyPose('sit');
      sfx('play');
      gainExp(18);
      say('높다!! 집사야 내려다보는 기분 최고!', '캣타워 꼭대기에 올라갔습니다.');
      renderStats();
    });
    el.placeActions.append(sofa, tower);
  } else if (state.place === 'kitchen') {
    const cook = document.createElement('button');
    cook.className = 'place-action-btn';
    cook.textContent = '🍲 주방에서 쿠키 요리 만들기';
    cook.addEventListener('click', () => {
      state.full = clamp(state.full + 30, 0, 100);
      state.mood = clamp(state.mood + 18, 0, 100);
      gainExp(30);
      sfx('eat');
      applyPose('sit');
      say('오! 방금 끓인 연어 수프 맛있다!', '주방에서 만든 요리를 쿠키가 먹었습니다.');
      showToast('🍲 요리 완성! 배부름 +30');
      renderStats();
      saveState();
    });
    el.placeActions.append(cook);
  } else {
    const walk = document.createElement('button');
    walk.className = 'place-action-btn';
    walk.textContent = `🐾 산책 나가기 (+10m · 누적 ${state.walkMeters}m)`;
    walk.addEventListener('click', () => {
      state.walkMeters += 10;
      state.mood = clamp(state.mood + 14, 0, 100);
      state.derp = clamp(state.derp + 5, 0, 999);
      gainExp(18);
      sfx('play');
      applyPose('jump');
      say('밖에서 뛰니까 완전 상쾌하다!', `산책 +10m! 누적 ${state.walkMeters}m`);
      renderPlaceActions();
      renderStats();
      saveState();
    });
    el.placeActions.append(walk);
  }
}

function say(quote, log) {
  el.speech.textContent = quote;
  if (log) el.log.textContent = log;
}

function gainExp(amount) {
  if (state.level >= 5) {
    state.exp = 100;
    return;
  }
  state.exp += amount;
  if (state.exp >= 100) {
    state.exp -= 100;
    state.level += 1;
    sfx('levelup');
    renderAccButtons();
    renderSkillButtons();
    const acc = ACCESSORIES.find((a) => a.reqLevel === state.level);
    const sk = SKILLS.find((s) => s.reqLevel === state.level);
    showToast(`레벨 업 Lv.${state.level}! [${acc?.label || ''}] · [${sk?.label || ''}] 해금!`);
  }
}

function renderStats() {
  el.levelBadge.textContent = `Lv.${state.level}`;
  el.stageLabel.textContent = (STAGES[state.level - 1] || STAGES[0]).title;
  el.cupCount.textContent = String(state.cupsBroken);
  el.statFullVal.textContent = `${Math.round(state.full)}%`;
  el.statFullBar.style.width = `${clamp(state.full, 0, 100)}%`;
  el.statMoodVal.textContent = `${Math.round(state.mood)}%`;
  el.statMoodBar.style.width = `${clamp(state.mood, 0, 100)}%`;
  el.statDerpVal.textContent = `${Math.round(state.derp)}`;
  el.statDerpBar.style.width = `${clamp(state.derp, 0, 100)}%`;
  el.expText.textContent = state.level >= 5 ? 'MAX' : `${Math.round(state.exp)}/100`;
  el.expBar.style.width = state.level >= 5 ? '100%' : `${clamp(state.exp, 0, 100)}%`;
  el.soundIcon.textContent = state.soundOn ? '🔊' : '🔇';
  el.soundToggle.setAttribute('aria-pressed', String(state.soundOn));
}

// --- 이벤트 ---
el.placeTabs.addEventListener('click', (e) => {
  const tab = e.target.closest('.place-tab');
  if (!tab) return;
  applyPlace(tab.dataset.place);
});

el.poseButtons.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  cookieRoot.position.set(0, 0, 0);
  applyPose(chip.dataset.pose);
  sfx(chip.dataset.pose === 'loaf' ? 'purr' : chip.dataset.pose === 'back' ? 'ignore' : 'meow');
});

el.soundToggle.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  saveState();
  renderStats();
  showToast(state.soundOn ? '효과음 켜짐 🔊' : '효과음 꺼짐 🔇');
});

el.resetCamBtn.addEventListener('click', () => {
  camera.position.copy(defaultCamPos);
  controls.target.set(0, 0.9, 0);
  controls.update();
});

el.btnFeed.addEventListener('click', () => {
  cookieRoot.position.set(0, 0, 0);
  state.full = clamp(state.full + 22, 0, 100);
  state.mood = clamp(state.mood + 8, 0, 100);
  gainExp(20);
  sfx('eat');
  applyPose('sit');
  say('음... 3D 츄르도 맛있다!', '쿠키에게 츄르를 줬습니다.');
  renderStats();
  saveState();
});

el.btnPet.addEventListener('click', () => {
  state.mood = clamp(state.mood + 14, 0, 100);
  gainExp(15);
  sfx('purr');
  applyPose('belly');
  say('골골골... 배까지 보여줬다!', '쿠키를 쓰다듬어 골골송을 들었습니다.');
  renderStats();
  saveState();
});

el.btnPlay.addEventListener('click', () => {
  state.mood = clamp(state.mood + 16, 0, 100);
  state.derp = clamp(state.derp + 8, 0, 999);
  gainExp(20);
  sfx('play');
  activeSkillAnim = 'roll';
  skillAnimTime = 0;
  say('장난감 잡았다!! 데굴데굴!', '쿠키가 신나서 굴러다녔습니다.');
  renderStats();
  saveState();
});

el.btnSleep.addEventListener('click', () => {
  state.mood = clamp(state.mood + 10, 0, 100);
  gainExp(16);
  sfx('purr');
  applyPose('loaf');
  say('타원형 식빵 완성... 발은 숨겼다.', '쿠키가 발을 숨기고 식빵을 굽습니다.');
  renderStats();
  saveState();
});

el.btnCall.addEventListener('click', () => {
  const ignored = Math.random() < 0.5;
  if (ignored) {
    sfx('ignore');
    applyPose('back');
    say('(들었지만 등 돌릴 거다.)', '3D 줄무늬 3개만 보입니다!');
  } else {
    sfx('meow');
    applyPose('stretch');
    say('왜 불렀냐옹?', '기지개를 켜며 대답했습니다!');
  }
  gainExp(14);
  renderStats();
  saveState();
});

el.btnCup.addEventListener('click', () => {
  if (state.place !== 'living') applyPlace('living');
  if (cupFalling) return;
  cupFalling = true;
  cupFallTime = 0;
  state.cupsBroken += 1;
  state.mood = clamp(state.mood + 16, 0, 100);
  state.derp = clamp(state.derp + 15, 0, 999);
  gainExp(26);
  sfx('cup');
  applyPose('swat');
  say('쨍그랑!! 3D 중력 실험 완료!', `물컵을 깨뜨렸습니다! (누적 ${state.cupsBroken}개)`);
  renderStats();
  saveState();
});

// --- 리사이즈 & 렌더 루프 ---
function resize() {
  const w = el.stage.clientWidth || 340;
  const h = el.stage.clientHeight || 310;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();

let clock = new THREE.Clock();
let blinkTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  // 꼬리 살랑 + 숨쉬기
  tailPivot.rotation.z = Math.sin(t * 2.8) * 0.28;
  haloG.position.y = 0.92 + Math.sin(t * 2.6) * 0.05;
  crownG.position.y = 0.78 + Math.sin(t * 2.6) * 0.04;

  // 제자리 깜빡임
  blinkTimer += dt;
  if (currentExpr === 'normal') {
    const isBlinking = (blinkTimer % 4.2) > 4.02;
    const targetTex = isBlinking ? faceTexBlink : faceTexNormal;
    if (faceMat.map !== targetTex) faceMat.map = targetTex;
  }

  // 스킬 애니메이션 (3D 회전/점프!)
  if (activeSkillAnim) {
    skillAnimTime += dt;
    if (activeSkillAnim === 'roll' || activeSkillAnim === 'flip') {
      const p = Math.min(skillAnimTime / 0.85, 1);
      cookieBodyGroup.rotation.x = p * Math.PI * 2;
      if (activeSkillAnim === 'flip') {
        cookieBodyGroup.position.y = Math.sin(p * Math.PI) * 1.15;
      }
      if (p >= 1) {
        activeSkillAnim = null;
        applyPose(state.pose);
      }
    } else if (activeSkillAnim === 'knead') {
      const p = Math.min(skillAnimTime / 1.0, 1);
      cookieBodyGroup.scale.y = 1 + Math.sin(p * Math.PI * 6) * 0.08;
      if (p >= 1) {
        cookieBodyGroup.scale.y = 1;
        activeSkillAnim = null;
      }
    } else if (activeSkillAnim === 'highfive') {
      const p = Math.min(skillAnimTime / 0.65, 1);
      pawFR.position.y = 0.13 + Math.sin(p * Math.PI) * 0.95;
      if (p >= 1) {
        activeSkillAnim = null;
        applyPose(state.pose);
      }
    } else if (activeSkillAnim === 'beam') {
      const p = Math.min(skillAnimTime / 1.0, 1);
      cookieBodyGroup.position.y = Math.abs(Math.sin(p * Math.PI * 8)) * 0.25;
      if (p >= 1) {
        activeSkillAnim = null;
        cookieBodyGroup.position.y = 0;
      }
    }
  }

  // 물컵 낙하 애니메이션
  if (cupFalling) {
    cupFallTime += dt;
    shelfCup.position.x = 1.5 + cupFallTime * 0.9;
    shelfCup.position.y = Math.max(0.14, 1.22 - cupFallTime * cupFallTime * 4.5);
    shelfCup.rotation.z = -cupFallTime * 4.5;
    if (cupFallTime > 1.25) {
      cupFalling = false;
      shelfCup.position.set(1.5, 1.22, 1.05);
      shelfCup.rotation.set(0, 0, 0);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

// 초기화
applyPlace(state.place || 'living');
applyPose(state.pose || 'sit');
updateAccessories();
renderAccButtons();
renderSkillButtons();
renderStats();
animate();
