(() => {
  const STORAGE_KEY = 'cookie_game_v4';

  // 원본 쿠키_그림.png 기준 팔레트
  const INK = '#121010';
  const COOKIE = {
    name: '쿠키',
    topColor: '#8a4f23',
    creamColor: '#ffd4a0',
    stripeColor: '#8a4f23',
    eyeColor: '#121010',
  };

  // 레벨업으로 해금되는 악세서리 목록
  const ACCESSORIES = [
    { id: 'none', label: '없음', reqLevel: 1 },
    { id: 'ribbon', label: '리본', reqLevel: 1 },
    { id: 'glasses', label: '선글라스', reqLevel: 2 },
    { id: 'leaf', label: '새싹', reqLevel: 3 },
    { id: 'halo', label: '천사링', reqLevel: 4 },
    { id: 'crown', label: '왕관', reqLevel: 5 },
  ];

  const POSE_META = {
    sit: {
      label: '앉기',
      anim: '',
      quote: '집사야, 눈 마주쳤으니까 밥 줘.',
      log: '동글동글 앉아서 딴생각 중입니다.',
    },
    loaf: {
      label: '식빵',
      anim: 'state-sleep',
      quote: '동그란 모닝빵 되는 중... 건드리지 마.',
      log: '몸을 완벽하게 동그랗게 말고 있습니다.',
    },
    stretch: {
      label: '기지개',
      anim: 'state-stretch',
      quote: '끄으으응... 허리 쭉 펴는 중.',
      log: '하찮고 쭉쭉한 기지개를 켜고 있습니다.',
    },
    belly: {
      label: '배까기',
      anim: 'state-belly',
      quote: '배 만져도 됨. (2초 뒤 물 수도 있음)',
      log: '동그란 살구색 배를 냅다 까고 있습니다.',
    },
    jump: {
      label: '폴짝',
      anim: 'state-jump',
      quote: '통통!! 이유 없이 뛰는 중이다!',
      log: '감자처럼 통통 뛰어오르고 있습니다.',
    },
    swat: {
      label: '앞발',
      anim: 'state-swat',
      quote: '저기 물컵... 톡 쳐도 되나?',
      log: '짧은 앞발을 들며 장난을 치고 있습니다.',
    },
    back: {
      label: '등돌림',
      anim: 'state-back',
      quote: '(들었지만 안 볼 거다.)',
      log: '등 갈색 줄무늬 3개를 대놓고 보여주고 있습니다.',
    },
  };

  const STAGES = [
    { level: 1, title: '아기 쿠키 (리본 착용 가능!)' },
    { level: 2, title: '쪼꼬미 쿠키 (선글라스 해금!)' },
    { level: 3, title: '동글 쿠키 (새싹 해금!)' },
    { level: 4, title: '대왕 쿠키 (천사링 해금!)' },
    { level: 5, title: '우주 최강 야르한 신(神) 쿠키' },
  ];

  const IDLE_THOUGHTS = [
    '집사야, 거기 있는 거 안다. 근데 안 갈 거다.',
    '방금 공기를 3분째 뚫어져라 쳐다봤다.',
    '내 등 줄무늬 3개, 은근 힙하지?',
    '오늘 할 일: 숨 쉬기, 동그랗게 말기, 물컵 보기.',
    '손에 츄르 없으면 말 걸지 마라.',
    '네가 핸드폰 보는 동안 난 뱃살을 접었다.',
    '방금 심오한 생각을 했다. ...까먹었다.',
  ];

  // 선반 위 깨뜨릴 수 있는 물건들 (순서대로 계속 등장!)
  const BREAKABLES = [
    { id: 'cup', name: '물컵', emoji: '🥛', fx: ['💧', '💥', '😈'], quote: '중력이 잘 작동하는지 확인 완료.' },
    { id: 'plant', name: '화분', emoji: '🪴', fx: ['🌿', '💥', '😈'], quote: '흙 좀 파고 싶었는데 잘 떨어졌네.' },
    { id: 'mug', name: '머그컵', emoji: '☕', fx: ['☕', '💥', '😈'], quote: '따뜻한 아메리카노... 바닥이 마셔라.' },
    { id: 'perfume', name: '향수병', emoji: '🧴', fx: ['✨', '💥', '😈'], quote: '집사야 이제 거실에서 좋은 냄새 난다!' },
    { id: 'glasses', name: '안경', emoji: '👓', fx: ['✨', '💥', '😈'], quote: '어이쿠, 안 보이겠네? 미안은 안 함.' },
  ];

  const DEFAULT_STATE = {
    started: false,
    place: 'living',
    pose: 'sit',
    accessory: 'none',
    level: 1,
    exp: 0,
    full: 75,
    mood: 70,
    derp: 12,
    ignore: 35,
    cupsBroken: 0,
    walkMeters: 0,
    soundOn: true,
    lastQuote: '집사야, 눈 마주쳤으니까 밥 줘.',
    lastLog: '쿠키가 거실 한가운데를 차지했습니다.',
  };

  const RECIPES = [
    { id: 'porridge', name: '참치죽', raw: '🐟', dishEmoji: '🥣', full: 32, mood: 16, derp: 5, quote: '부드럽고 따뜻하다... 합격.' },
    { id: 'salmon', name: '연어 스테이크', raw: '🐠', dishEmoji: '🍽️', full: 36, mood: 22, derp: 6, quote: '오! 미슐랭 3스타 연어다!' },
    { id: 'chicken', name: '닭가슴살 볼', raw: '🍗', dishEmoji: '🧆', full: 28, mood: 18, derp: 5, quote: '득근 쿠키 완성이다옹.' },
    { id: 'shrimp', name: '새우 볶음밥', raw: '🦐', dishEmoji: '🍤', full: 34, mood: 24, derp: 8, quote: '새우 탱글탱글 미쳤다!' },
    { id: 'mackerel', name: '고등어 구이', raw: '🐟', dishEmoji: '🔥', full: 35, mood: 20, derp: 7, quote: '집 나간 입맛도 돌아왔다.' },
    { id: 'catnip', name: '캣닙 수프', raw: '🌿', dishEmoji: '🍵', full: 20, mood: 35, derp: 18, quote: '어... 천장이 빙글빙글 도는 것 같아...' },
  ];

  const SKILLS = [
    { id: 'knead', label: '꾹꾹이', reqLevel: 1, pose: 'sit', anim: 'state-knead', sfx: 'purr', fx: ['🐾', '💗', '✨'], quote: '야무지게 꾹꾹꾹... 여기가 명당.' },
    { id: 'roll', label: '앞구르기', reqLevel: 2, pose: 'loaf', anim: 'state-roll', sfx: 'play', fx: ['🌀', '💨', '✨'], quote: '데굴데굴! 앗 좀 어지러운데?' },
    { id: 'highfive', label: '하이파이브', reqLevel: 3, pose: 'swat', anim: 'state-swat', sfx: 'nudge', fx: ['✋', '✨', '💥'], quote: '짝! 간식 하나 값이다!' },
    { id: 'flip', label: '공중제비', reqLevel: 4, pose: 'jump', anim: 'state-flip', sfx: 'levelup', fx: ['⭐', '✨', '🎉'], quote: '이 몸의 완벽한 백플립을 봐라!' },
    { id: 'beam', label: '우주냥이빔', reqLevel: 5, pose: 'sit', anim: 'state-beam', sfx: 'levelup', fx: ['⚡', '🌟', '🍪', '✨'], quote: '우주 최강 쿠키 빔 발사아아!!' },
  ];

  const TOYS = {
    feather: { name: '깃털', emoji: '🪶', fx: ['🪶', '✨', '💨'] },
    yarn: { name: '실뭉치', emoji: '🧶', fx: ['🧶', '✨', '🐾'] },
    mouse: { name: '쥐돌이', emoji: '🐭', fx: ['🐭', '💨', '⚡'] },
  };

  let state = loadState();
  let audioCtx = null;
  let animTimer = null;
  let toastTimer = null;
  let cupBusy = false;

  let activeMode = null;
  let churuBites = 0;
  let lastChuruBiteAt = 0;
  let churuDragging = false;
  let toyDragging = false;
  let activeToyId = 'feather';
  let activeRecipe = RECIPES[0];
  let petRubCount = 0;
  let lastPetMoveAt = 0;
  let lastPetPos = null;
  let laserDragging = false;
  let cupNudges = 0;
  let cookStep = 0;
  let chopCount = 0;
  let boilCount = 0;

  const el = {
    selectScreen: document.getElementById('select-screen'),
    playScreen: document.getElementById('play-screen'),
    heroCookieSvg: document.getElementById('hero-cookie-svg'),
    startBtn: document.getElementById('start-btn'),
    activeCatName: document.getElementById('active-cat-name'),
    levelBadge: document.getElementById('level-badge'),
    stageLabel: document.getElementById('stage-label'),
    switchCatBtn: document.getElementById('switch-cat-btn'),
    switchDialog: document.getElementById('switch-dialog'),
    placeTabs: document.getElementById('place-tabs'),
    placeActions: document.getElementById('place-actions'),
    roomStage: document.getElementById('room-stage'),
    catButton: document.getElementById('cat-button'),
    catStageSvg: document.getElementById('cat-stage-svg'),
    poseButtons: document.getElementById('pose-buttons'),
    accButtons: document.getElementById('acc-buttons'),
    skillButtons: document.getElementById('skill-buttons'),
    toyButtons: document.getElementById('toy-buttons'),
    toyItem: document.getElementById('toy-item'),
    speechBubble: document.getElementById('speech-bubble'),
    laserDot: document.getElementById('laser-dot'),
    fxLayer: document.getElementById('fx-layer'),
    tableCup: document.getElementById('table-cup'),
    cupHit: document.getElementById('cup-hit'),
    btnCupEmoji: document.getElementById('btn-cup-emoji'),
    churuStick: document.getElementById('churu-stick'),
    cookBoard: document.getElementById('cook-board'),
    boardFood: document.getElementById('board-food'),
    boardSlices: document.getElementById('board-slices'),
    cookKnife: document.getElementById('cook-knife'),
    cookPotUi: document.getElementById('cook-pot-ui'),
    cookPotBtn: document.getElementById('cook-pot-btn'),
    simmerLadle: document.getElementById('simmer-ladle'),
    interactionBanner: document.getElementById('interaction-banner'),
    interactionText: document.getElementById('interaction-text'),
    interactionDone: document.getElementById('interaction-done'),
    statFullVal: document.getElementById('stat-full-val'),
    statFullBar: document.getElementById('stat-full-bar'),
    statMoodVal: document.getElementById('stat-mood-val'),
    statMoodBar: document.getElementById('stat-mood-bar'),
    statDerpVal: document.getElementById('stat-derp-val'),
    statDerpBar: document.getElementById('stat-derp-bar'),
    statIgnoreVal: document.getElementById('stat-ignore-val'),
    statIgnoreBar: document.getElementById('stat-ignore-bar'),
    expText: document.getElementById('exp-text'),
    expBar: document.getElementById('exp-bar'),
    cupCount: document.getElementById('cup-count'),
    activityLog: document.getElementById('activity-log'),
    soundToggle: document.getElementById('sound-toggle'),
    soundIcon: document.getElementById('sound-icon'),
    shareBtn: document.getElementById('share-btn'),
    toast: document.getElementById('toast'),
    btnFeed: document.getElementById('btn-feed'),
    btnPet: document.getElementById('btn-pet'),
    btnPlay: document.getElementById('btn-play'),
    btnSleep: document.getElementById('btn-sleep'),
    btnCall: document.getElementById('btn-call'),
    btnCup: document.getElementById('btn-cup'),
  };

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

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  // --- 쿠키 손그림 머리 (눈이 무늬 시작 선 위에 딱 얹힘!) ---
  function cookieHead(expr = 'normal', staticPreview = false, acc = 'none', isBack = false) {
    const headShape = `M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 C 44 22 22 30 -3 30 C -28 30 -44 21 -46 8 Z`;
    const hoodShape = `M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 Q 32 10 17 7 Q 6 3 0 -4 Q -6 3 -17 7 Q -32 10 -46 8 Z`;

    let faceDetails = '';
    if (!isBack) {
      let eyes = '';
      if (expr === 'happy') {
        eyes = `
          <path d="M -22 5 Q -15 -3 -8 5" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M 8 5 Q 15 -3 22 5" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
        `;
      } else if (expr === 'sleep') {
        eyes = `
          <path d="M -22 5 Q -15 11 -8 5" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
          <path d="M 8 5 Q 15 11 22 5" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        `;
      } else if (expr === 'ignore') {
        eyes = `
          <line x1="-22" y1="1" x2="-9" y2="4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="-16" cy="5.5" rx="3.2" ry="4" fill="${INK}"/>
          <line x1="9" y1="4" x2="22" y2="1" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="14" cy="5.5" rx="3.2" ry="4" fill="${INK}"/>
        `;
      } else if (expr === 'play' || expr === 'eat') {
        eyes = `
          <ellipse cx="-15" cy="4" rx="5" ry="6.8" fill="${COOKIE.eyeColor}"/>
          <circle cx="-13.5" cy="1.5" r="2" fill="#fff"/>
          <ellipse cx="15" cy="4" rx="5" ry="6.8" fill="${COOKIE.eyeColor}"/>
          <circle cx="16.5" cy="1.5" r="2" fill="#fff"/>
        `;
      } else {
        eyes = `
          <g class="${staticPreview ? '' : 'cat-eyes-open'}">
            <ellipse cx="-15" cy="4" rx="4.4" ry="6.4" fill="${COOKIE.eyeColor}"/>
            <ellipse cx="15" cy="4" rx="4.4" ry="6.4" fill="${COOKIE.eyeColor}"/>
          </g>
        `;
      }

      const mouth =
        expr === 'eat'
          ? `<ellipse cx="0" cy="14.5" rx="5.8" ry="6.4" fill="#e07474" stroke="${INK}" stroke-width="3.2"/>`
          : `<path d="M -8 12 C -9 17 -3 19 0 13 C 3 19 9 17 8 11" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;

      faceDetails = `${eyes}${mouth}`;
    }

    // 업그레이드된 귀여운 악세서리 (새싹 잎 2개!)
    let accMarkup = '';
    if (acc === 'glasses' && !isBack) {
      accMarkup = `
        <g>
          <rect x="-28" y="-5" width="22" height="15" rx="7" fill="#232024" stroke="${INK}" stroke-width="3"/>
          <rect x="6" y="-5" width="22" height="15" rx="7" fill="#232024" stroke="${INK}" stroke-width="3"/>
          <path d="M -6 2 Q 0 -2 6 2" fill="none" stroke="#f2be42" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M -23 0 L -16 -2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
          <path d="M 11 0 L 18 -2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
        </g>
      `;
    } else if (acc === 'leaf') {
      // 귀여운 양쪽 2장 새싹!
      accMarkup = `
        <g transform="translate(0, -30)">
          <path d="M 0 3 Q 0 -9 0 -13" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 0 -12 C -12 -24 -24 -16 -18 -6 C -13 0 -4 -4 0 -12 Z" fill="#7ec86c" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M 0 -12 C 12 -24 24 -16 18 -6 C 13 0 4 -4 0 -12 Z" fill="#8fd678" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M -12 -11 Q -7 -12 -3 -12" fill="none" stroke="#4f8f41" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M 12 -11 Q 7 -12 3 -12" fill="none" stroke="#4f8f41" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;
    } else if (acc === 'halo') {
      accMarkup = `
        <g transform="translate(0, -54)">
          <g class="cat-crown">
            <ellipse cx="0" cy="0" rx="22" ry="6.5" fill="none" stroke="#f7cf54" stroke-width="6.5" opacity="0.38"/>
            <ellipse cx="0" cy="0" rx="20" ry="6" fill="none" stroke="#f2be42" stroke-width="4.2"/>
            <ellipse cx="0" cy="0" rx="20" ry="6" fill="none" stroke="#fff7c8" stroke-width="1.6"/>
            <text x="-27" y="-2" font-size="9" fill="#f7c948">✦</text>
            <text x="20" y="6" font-size="8" fill="#f7c948">✦</text>
          </g>
        </g>
      `;
    } else if (acc === 'crown') {
      accMarkup = `
        <g transform="translate(0, -49)">
          <g class="cat-crown">
            <path d="M -19 10 L -15 -9 L -7 2 L 0 -13 L 7 2 L 15 -9 L 19 10 Z" fill="#ffd154" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <rect x="-19" y="6" width="38" height="5" rx="2.5" fill="#f0b636" stroke="${INK}" stroke-width="2.4"/>
            <circle cx="0" cy="1" r="2.8" fill="#ff6b7e"/>
            <circle cx="-11" cy="3" r="2.1" fill="#6ab7ff"/>
            <circle cx="11" cy="3" r="2.1" fill="#6ab7ff"/>
            <text x="19" y="-8" font-size="9" fill="#f7c948">✦</text>
          </g>
        </g>
      `;
    } else if (acc === 'ribbon') {
      accMarkup = `
        <g transform="translate(0, 29)">
          <path d="M -2 2 L -9 14 L -1 12 Z" fill="#d94f5c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M 2 2 L 9 14 L 1 12 Z" fill="#d94f5c" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M 0 0 C -12 -10 -20 -4 -17 6 C -14 12 -6 8 0 0 Z" fill="#ff7380" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M 0 0 C 12 -10 20 -4 17 6 C 14 12 6 8 0 0 Z" fill="#ff7380" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
          <circle cx="-11" cy="0" r="1.8" fill="#ffd4d8"/>
          <circle cx="11" cy="0" r="1.8" fill="#ffd4d8"/>
          <circle cx="0" cy="1" r="5" fill="#ff96a0" stroke="${INK}" stroke-width="2.6"/>
        </g>
      `;
    }

    if (isBack) {
      return `
        <path d="${headShape}" fill="${COOKIE.topColor}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
        ${accMarkup}
      `;
    }

    return `
      <path d="${headShape}" fill="${COOKIE.creamColor}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${hoodShape}" fill="${COOKIE.topColor}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${headShape}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${faceDetails}
      ${accMarkup}
    `;
  }

  // --- 더 자연스럽고 하찮은 7가지 찹쌀떡 자세! (살구색 몸 + 짧고 두꺼운 등 갈색 줄무늬 3개) ---
  function buildCatSVG({ pose = 'sit', expr = 'normal', staticPreview = false, acc = state.accessory } = {}) {
    const body = COOKIE.creamColor;
    const stripe = COOKIE.stripeColor;

    if (staticPreview) {
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 142 142 Q 172 138 172 114" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 142 142 Q 172 138 172 114" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 68 152 C 62 124 78 96 110 96 C 142 96 158 124 152 152 C 148 164 72 164 68 152 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M 148 121 L 138 123" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 150 135 L 140 137" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 146 149 L 137 150" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <ellipse cx="90" cy="158" rx="12" ry="7.5" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <ellipse cx="130" cy="158" rx="12" ry="7.5" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <g transform="translate(110, 82) scale(1.05)">
              ${cookieHead('normal', true, 'none')}
            </g>
          </g>
        </svg>
      `;
    }

    if (pose === 'loaf') {
      // 타원형 식빵 자세 — 발 완전 숨김! 짧고 두꺼운 등 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 168 134 Q 186 130 184 114" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
            <path class="cat-tail" d="M 168 134 Q 186 130 184 114" fill="none" stroke="${body}" stroke-width="7.5" stroke-linecap="round"/>
            <!-- 통통하고 매끈한 타원형 식빵 몸통 (발 안 보임!) -->
            <ellipse cx="112" cy="124" rx="62" ry="35" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
            <!-- 등 뒤 짧고 두꺼운 갈색 줄무늬 3개 -->
            <path d="M 122 93 L 126 105" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 139 95 L 143 107" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 155 102 L 159 113" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <g transform="translate(82, 114) scale(0.9)">
              ${cookieHead(expr === 'normal' ? 'sleep' : expr, false, acc)}
            </g>
            <text x="158" y="68" font-family="Jua, sans-serif" font-size="18" fill="${INK}" opacity="0.65">z</text>
            <text x="172" y="52" font-family="Jua, sans-serif" font-size="22" fill="${INK}" opacity="0.46">Z</text>
          </g>
        </svg>
      `;
    }

    if (pose === 'stretch') {
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 158 96 Q 178 62 162 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 158 96 Q 178 62 162 46" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 42 152 C 36 144 46 138 72 136 C 98 134 114 86 148 88 C 172 90 176 118 164 152 C 160 160 144 160 142 152 L 138 132 Q 112 138 82 156 C 58 162 46 158 42 152 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 짧고 두꺼운 등 갈색 줄무늬 3개 -->
            <path d="M 114 113 L 118 122" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 130 98 L 134 109" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <path d="M 146 93 L 149 104" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
            <g transform="translate(76, 120) rotate(-6) scale(0.84)">
              ${cookieHead(expr, false, acc)}
            </g>
          </g>
        </svg>
      `;
    }

    if (pose === 'belly') {
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 168 138 Q 192 134 190 116" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
            <path class="cat-tail" d="M 168 138 Q 192 134 190 116" fill="none" stroke="${body}" stroke-width="7.5" stroke-linecap="round"/>
            <ellipse cx="96" cy="108" rx="9" ry="13" transform="rotate(-12 96 108)" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <ellipse cx="144" cy="108" rx="9" ry="13" transform="rotate(14 144 108)" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <ellipse cx="122" cy="134" rx="50" ry="26" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
            <path d="M 106 147 L 106 155" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 123 148 L 123 156" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 140 146 L 140 154" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <g transform="translate(72, 118) rotate(-18) scale(0.86)">
              ${cookieHead(expr === 'normal' ? 'happy' : expr, false, acc)}
            </g>
          </g>
        </svg>
      `;
    }

    if (pose === 'jump') {
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <ellipse cx="110" cy="166" rx="34" ry="6" fill="rgba(60,47,37,0.16)"/>
            <path class="cat-tail" d="M 148 106 Q 178 96 178 76" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
            <path class="cat-tail" d="M 148 106 Q 178 96 178 76" fill="none" stroke="${body}" stroke-width="7.5" stroke-linecap="round"/>
            <ellipse cx="82" cy="126" rx="10" ry="12" transform="rotate(24 82 126)" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <ellipse cx="136" cy="126" rx="10" ry="12" transform="rotate(-24 136 126)" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <ellipse cx="110" cy="108" rx="40" ry="28" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
            <path d="M 143 96 L 135 98" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 146 108 L 137 110" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 142 120 L 134 121" fill="none" stroke="${stripe}" stroke-width="9" stroke-linecap="round"/>
            <g transform="translate(106, 70) rotate(-6) scale(0.92)">
              ${cookieHead(expr === 'normal' ? 'play' : expr, false, acc)}
            </g>
          </g>
        </svg>
      `;
    }

    if (pose === 'swat') {
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 74 142 Q 46 138 48 112" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
            <path class="cat-tail" d="M 74 142 Q 46 138 48 112" fill="none" stroke="${body}" stroke-width="7.5" stroke-linecap="round"/>
            <path d="M 68 152 C 62 124 78 98 110 98 C 140 98 154 124 148 152 C 144 164 72 164 68 152 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M 73 123 L 82 125" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 71 136 L 80 138" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
            <path d="M 75 149 L 84 150" fill="none" stroke="${stripe}" stroke-width="9" stroke-linecap="round"/>
            <ellipse cx="94" cy="158" rx="12" ry="7.5" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
            <path d="M 136 122 Q 160 104 176 92 C 184 86 192 98 182 106 L 144 134 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <g transform="translate(110, 82) rotate(5) scale(1)">
              ${cookieHead(expr === 'normal' ? 'ignore' : expr, false, acc)}
            </g>
          </g>
        </svg>
      `;
    }

    if (pose === 'back') {
      // 등 정중앙 짧고 두꺼운 갈색 줄무늬 3개!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path d="M 64 148 C 58 114 78 90 110 90 C 142 90 162 114 156 148 C 152 162 68 162 64 148 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M 96 108 L 124 108" fill="none" stroke="${stripe}" stroke-width="11" stroke-linecap="round"/>
            <path d="M 94 125 L 126 125" fill="none" stroke="${stripe}" stroke-width="11" stroke-linecap="round"/>
            <path d="M 97 142 L 123 142" fill="none" stroke="${stripe}" stroke-width="10.5" stroke-linecap="round"/>
            <path class="cat-tail" d="M 110 149 Q 144 158 150 134" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 110 149 Q 144 158 150 134" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <g transform="translate(110, 76) scale(0.98)">
              ${cookieHead('normal', false, acc, true)}
            </g>
            <text x="158" y="56" font-family="Jua, sans-serif" font-size="24" fill="${INK}" opacity="0.6">…</text>
          </g>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <g class="cat-body-group">
          <path class="cat-tail" d="M 142 142 Q 172 138 172 114" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
          <path class="cat-tail" d="M 142 142 Q 172 138 172 114" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
          <path d="M 68 152 C 62 124 78 96 110 96 C 142 96 158 124 152 152 C 148 164 72 164 68 152 Z"
            fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M 148 121 L 138 123" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
          <path d="M 150 135 L 140 137" fill="none" stroke="${stripe}" stroke-width="10" stroke-linecap="round"/>
          <path d="M 146 149 L 137 150" fill="none" stroke="${stripe}" stroke-width="9.5" stroke-linecap="round"/>
          <ellipse cx="90" cy="158" rx="12" ry="7.5" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
          <ellipse cx="130" cy="158" rx="12" ry="7.5" fill="${body}" stroke="${INK}" stroke-width="3.8"/>
          <g transform="translate(110, 82) scale(1.05)">
            ${cookieHead(expr, false, acc)}
          </g>
        </g>
      </svg>
    `;
  }

  // --- 효과음 ---
  function ensureAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 실제 음식 씹는 소리: 인위적인 사인파 삐-뽀 음 없이, 필터링된 미세 노이즈와 입안 공명만 조합
  function playRealChew(delay = 0, intensity = 1) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const dur = 0.085 + Math.random() * 0.03;
    const len = Math.floor(ctx.sampleRate * dur);

    // 1) 촉촉하고 자연스러운 씹는 질감 노이즈 버퍼 (알갱이감)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const env = Math.sin(t * Math.PI) ** 1.4;
      const white = Math.random() * 2 - 1;
      // 약한 저역 스무딩 + 간헐적 미세 클릭(실제 음식 질감)
      const grain = Math.random() < 0.045 ? (Math.random() * 2 - 1) * 1.4 : white * 0.55;
      last = last * 0.52 + grain * 0.48;
      ch[i] = last * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    // 2) 부드러운 저음 입안 공명 (lowpass)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520 + Math.random() * 180, now);
    lp.Q.value = 0.9;

    const lpGain = ctx.createGain();
    lpGain.gain.setValueAtTime(0.32 * intensity, now);

    // 3) 살짝 선명한 앞니/입술 텍스처 (bandpass)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450 + Math.random() * 550, now);
    bp.Q.value = 1.2;

    const bpGain = ctx.createGain();
    bpGain.gain.setValueAtTime(0.11 * intensity, now);

    src.connect(lp);
    lp.connect(lpGain);
    lpGain.connect(ctx.destination);

    src.connect(bp);
    bp.connect(bpGain);
    bpGain.connect(ctx.destination);

    src.start(now);
  }

  // 실제 나무 도마에 칼이 닿는 '톡!' 소리
  function playChop() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.055);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.16));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480 + Math.random() * 140, now);
    bp.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  // 냄비 보글보글 끓는 소리
  function playBubble() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i += 1) {
      const start = now + i * 0.09 + Math.random() * 0.03;
      const base = 240 + Math.random() * 220;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, start + 0.055);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.045, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.06);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.065);
    }
  }

  function playPurr(duration = 0.72) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 진짜 고양이 골골송 느낌: 26Hz 진폭 변조(LFO) + 따뜻한 저음 허밍
    const carrier = ctx.createOscillator();
    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(64, now);
    carrier.frequency.linearRampToValueAtTime(56, now + duration);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(175, now);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26, now);

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.055, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.075, now + 0.12);
    env.gain.exponentialRampToValueAtTime(0.001, now + duration);

    lfo.connect(lfoDepth);
    lfoDepth.connect(env.gain);
    carrier.connect(lowpass);
    lowpass.connect(env);
    env.connect(ctx.destination);

    carrier.start(now);
    lfo.start(now);
    carrier.stop(now + duration + 0.04);
    lfo.stop(now + duration + 0.04);
  }

  function sfx(kind) {
    if (!state.soundOn) return;
    switch (kind) {
      case 'meow':
        playTone(540, 760, 0.14, 'triangle', 0.07);
        playTone(760, 460, 0.2, 'triangle', 0.06, 0.12);
        break;
      case 'purr':
        playPurr(0.75);
        break;
      case 'eat':
        // 자연스럽고 현실적인 아작/오물 씹기 리듬
        playRealChew(0, 0.95);
        playRealChew(0.14 + Math.random() * 0.04, 1.05);
        playRealChew(0.31 + Math.random() * 0.05, 0.85);
        break;
      case 'chop':
        playChop();
        break;
      case 'cook':
        playBubble();
        break;
      case 'walk':
        playTone(190, 110, 0.06, 'triangle', 0.05, 0);
        playTone(210, 120, 0.06, 'triangle', 0.045, 0.11);
        break;
      case 'play':
        playTone(520, 880, 0.1, 'sine', 0.05);
        playTone(680, 1020, 0.12, 'sine', 0.045, 0.12);
        break;
      case 'cup':
        playTone(900, 320, 0.14, 'triangle', 0.06);
        playTone(1400, 780, 0.1, 'sine', 0.05, 0.36);
        playTone(420, 160, 0.18, 'sawtooth', 0.03, 0.42);
        break;
      case 'nudge':
        playTone(440, 360, 0.08, 'triangle', 0.05);
        break;
      case 'levelup':
        playTone(523, 523, 0.1, 'triangle', 0.07, 0);
        playTone(659, 659, 0.1, 'triangle', 0.07, 0.1);
        playTone(784, 784, 0.12, 'triangle', 0.07, 0.2);
        playTone(1046, 1046, 0.26, 'triangle', 0.07, 0.32);
        break;
      case 'ignore':
        playTone(220, 180, 0.16, 'sine', 0.04);
        break;
      default:
        break;
    }
  }

  function showToast(message) {
    el.toast.textContent = message;
    try {
      if (el.toast.matches(':popover-open')) el.toast.hidePopover();
      el.toast.showPopover();
    } catch {
      el.toast.classList.add(':popover-open');
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      try {
        el.toast.hidePopover();
      } catch {
        el.toast.classList.remove(':popover-open');
      }
    }, 2400);
  }

  function spawnFX(symbols, count = 4, baseX = null, baseY = null) {
    for (let i = 0; i < count; i += 1) {
      const node = document.createElement('span');
      node.className = 'fx-item';
      node.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const left = baseX !== null ? baseX + (Math.random() - 0.5) * 14 : 34 + Math.random() * 32;
      const top = baseY !== null ? baseY + (Math.random() - 0.5) * 14 : 42 + Math.random() * 24;
      const drift = (Math.random() - 0.5) * 76;
      node.style.left = `${left}%`;
      node.style.top = `${top}%`;
      node.style.setProperty('--drift', `${drift}px`);
      node.style.animationDelay = `${i * 0.08}s`;
      el.fxLayer.appendChild(node);
      setTimeout(() => node.remove(), 1400);
    }
  }

  function updatePoseChips() {
    el.poseButtons.querySelectorAll('.pose-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.pose === state.pose));
    });
  }

  function renderAccChips() {
    el.accButtons.innerHTML = '';
    ACCESSORIES.forEach((item) => {
      const unlocked = state.level >= item.reqLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `acc-chip${unlocked ? '' : ' locked'}`;
      btn.dataset.acc = item.id;
      btn.setAttribute('aria-pressed', String(state.accessory === item.id));
      btn.textContent = unlocked ? item.label : `🔒${item.label} Lv.${item.reqLevel}`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          showToast(`Lv.${item.reqLevel} 달성하면 [${item.label}] 해금돼요! 🍪`);
          sfx('ignore');
          return;
        }
        state.accessory = item.id;
        saveState();
        sfx('play');
        spawnFX(['✨', '🎀'], 3);
        setCatPose(state.pose);
        renderAccChips();
        showToast(item.id === 'none' ? '악세서리를 뺐어요!' : `[${item.label}] 장착 완료!`);
      });
      el.accButtons.appendChild(btn);
    });
  }

  function renderSkillChips() {
    el.skillButtons.innerHTML = '';
    SKILLS.forEach((sk) => {
      const unlocked = state.level >= sk.reqLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `skill-chip${unlocked ? '' : ' locked'}`;
      btn.dataset.skill = sk.id;
      btn.textContent = unlocked ? sk.label : `🔒${sk.label} Lv.${sk.reqLevel}`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          showToast(`Lv.${sk.reqLevel} 달성하면 [${sk.label}] 기술을 배워요!`);
          sfx('ignore');
          return;
        }
        clearMode();
        state.mood = clamp(state.mood + 10, 0, 100);
        state.derp = clamp(state.derp + 8, 0, 999);
        gainExp(10);
        sfx(sk.sfx);
        spawnFX(sk.fx, 5);
        setCatPose(sk.pose, { expr: 'happy', animClass: sk.anim, tempMs: 1100 });
        say(sk.quote, `기술 발동! [${sk.label}]`);
        renderStats();
        saveState();
      });
      el.skillButtons.appendChild(btn);
    });
  }

  function setCatPose(pose, { expr = 'normal', animClass, tempMs = 0 } = {}) {
    const meta = POSE_META[pose] || POSE_META.sit;
    state.pose = pose;
    el.catStageSvg.innerHTML = buildCatSVG({ pose, expr, acc: state.accessory });
    el.catStageSvg.className = 'cat-svg-holder';
    const cls = animClass !== undefined ? animClass : meta.anim;
    if (cls) {
      void el.catStageSvg.offsetWidth;
      el.catStageSvg.classList.add(cls);
    }
    updatePoseChips();
    clearTimeout(animTimer);
    if (tempMs > 0) {
      animTimer = setTimeout(() => {
        el.catStageSvg.className = 'cat-svg-holder';
        const resetMeta = POSE_META[state.pose] || POSE_META.sit;
        el.catStageSvg.innerHTML = buildCatSVG({ pose: state.pose, expr: 'normal', acc: state.accessory });
        if (resetMeta.anim) el.catStageSvg.classList.add(resetMeta.anim);
      }, tempMs);
    }
  }

  function say(quote, logText) {
    state.lastQuote = quote;
    if (logText) state.lastLog = logText;
    el.speechBubble.textContent = quote;
    if (logText) el.activityLog.textContent = logText;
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
      const unlockedAcc = ACCESSORIES.find((a) => a.reqLevel === state.level);
      const unlockedSkill = SKILLS.find((s) => s.reqLevel === state.level);
      sfx('levelup');
      spawnFX(['✨', '👑', '🎉', '🍪'], 6);
      renderAccChips();
      renderSkillChips();
      setCatPose(state.pose, { expr: 'happy', animClass: 'state-happy', tempMs: 1100 });
      const parts = [];
      if (unlockedAcc) parts.push(`악세서리 [${unlockedAcc.label}]`);
      if (unlockedSkill) parts.push(`기술 [${unlockedSkill.label}]`);
      const msg = parts.length
        ? `레벨 업! Lv.${state.level} — ${parts.join(' · ')} 해금!`
        : `레벨 업! Lv.${state.level}`;
      showToast(msg);
      say('오호... 내 야르함이 한 단계 진화했다!', msg);
    }
  }

  function renderStats() {
    el.activeCatName.textContent = COOKIE.name;
    el.levelBadge.textContent = `Lv.${state.level}`;
    el.stageLabel.textContent = (STAGES[state.level - 1] || STAGES[0]).title;

    el.statFullVal.textContent = `${Math.round(state.full)}%`;
    el.statFullBar.style.width = `${clamp(state.full, 0, 100)}%`;

    el.statMoodVal.textContent = `${Math.round(state.mood)}%`;
    el.statMoodBar.style.width = `${clamp(state.mood, 0, 100)}%`;

    el.statDerpVal.textContent = `${Math.round(state.derp)}`;
    el.statDerpBar.style.width = `${clamp(state.derp, 0, 100)}%`;

    el.statIgnoreVal.textContent = `${Math.round(state.ignore)}%`;
    el.statIgnoreBar.style.width = `${clamp(state.ignore, 0, 100)}%`;

    el.expText.textContent = state.level >= 5 ? 'MAX (신계)' : `${Math.round(state.exp)} / 100`;
    el.expBar.style.width = state.level >= 5 ? '100%' : `${clamp(state.exp, 0, 100)}%`;
    el.cupCount.textContent = String(state.cupsBroken);

    el.soundIcon.textContent = state.soundOn ? '🔊' : '🔇';
    el.soundToggle.setAttribute('aria-pressed', String(state.soundOn));
  }

  function clearMode() {
    activeMode = null;
    churuDragging = false;
    toyDragging = false;
    laserDragging = false;
    lastPetPos = null;
    el.roomStage.classList.remove('interactive-active');
    el.interactionBanner.hidden = true;
    el.churuStick.hidden = true;
    el.toyItem.hidden = true;
    el.cupHit.hidden = true;
    el.cookBoard.hidden = true;
    el.cookPotUi.hidden = true;
    el.tableCup.classList.remove('ready-nudge', 'nudge-1', 'nudge-2');
    el.laserDot.classList.remove('live');
    el.catButton.style.transform = 'translateX(-50%)';
    el.catButton.classList.remove('on-sofa', 'on-tower');
    cupNudges = 0;
  }

  function enterMode(mode, bannerText) {
    clearMode();
    activeMode = mode;
    el.roomStage.classList.add('interactive-active');
    el.interactionText.textContent = bannerText;
    el.interactionBanner.hidden = false;
  }

  function showScreen(mode) {
    clearMode();
    if (mode === 'play') {
      el.selectScreen.hidden = true;
      el.playScreen.hidden = false;
      el.speechBubble.textContent = state.lastQuote;
      el.activityLog.textContent = state.lastLog;
      const curPlace = state.place || 'living';
      el.roomStage.dataset.place = curPlace;
      el.placeTabs.querySelectorAll('.place-tab').forEach((tab) => {
        tab.setAttribute('aria-pressed', String(tab.dataset.place === curPlace));
      });
      renderPlaceActions();
      renderAccChips();
      renderSkillChips();
      renderShelfItem();
      setCatPose(state.pose || 'sit');
      renderStats();
    } else {
      el.selectScreen.hidden = false;
      el.playScreen.hidden = true;
      el.heroCookieSvg.innerHTML = buildCatSVG({ staticPreview: true });
    }
  }

  // --- 직접 조작 1) 츄르 끌어다 먹이기 ---
  function startFeedMode() {
    churuBites = 0;
    enterMode('feed', '츄르를 끌어 쿠키 입에 가져다 대세요! (0/3)');
    setCatPose('sit', { expr: 'play' });
    el.churuStick.hidden = false;
    el.churuStick.style.left = '64px';
    el.churuStick.style.top = '184px';
    say('오!! 그거 츄르지? 빨리 내 입으로 가져와!!', '츄르를 손가락으로 끌어서 입 근처에 문질러 주세요.');
  }

  function moveChuru(clientX, clientY) {
    const rect = el.roomStage.getBoundingClientRect();
    const x = clamp(clientX - rect.left, 28, rect.width - 28);
    const y = clamp(clientY - rect.top, 46, rect.height - 46);
    el.churuStick.style.left = `${x}px`;
    el.churuStick.style.top = `${y}px`;

    const mouthX = rect.width * 0.5;
    const mouthY = rect.height - 115;
    const dist = Math.hypot(x - mouthX, y - mouthY);

    const now = Date.now();
    if (dist < 62 && now - lastChuruBiteAt > 480) {
      lastChuruBiteAt = now;
      churuBites += 1;
      state.full = clamp(state.full + 8, 0, 100);
      state.mood = clamp(state.mood + 4, 0, 100);
      state.derp = clamp(state.derp + 2, 0, 999);
      gainExp(12);
      sfx('eat');
      spawnFX(['🐟', '😋', '✨'], 3, 50, 56);
      setCatPose('sit', { expr: 'eat', animClass: 'state-eat', tempMs: 420 });
      el.interactionText.textContent = `냠냠! 계속 가져다 대세요! (${churuBites}/3)`;
      renderStats();
      saveState();

      if (churuBites >= 3) {
        say('음... 잘 먹었다! 한 개 더 뜯어와.', '쿠키가 직접 받아먹은 츄르에 만족했습니다!');
        showToast('츄르 다 먹었다! 배부름 쑥쑥 🐟');
        clearMode();
      }
    }
  }

  el.churuStick.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    churuDragging = true;
    el.churuStick.setPointerCapture(e.pointerId);
    moveChuru(e.clientX, e.clientY);
  });

  el.churuStick.addEventListener('pointermove', (e) => {
    if (!churuDragging || activeMode !== 'feed') return;
    moveChuru(e.clientX, e.clientY);
  });

  el.churuStick.addEventListener('pointerup', () => { churuDragging = false; });
  el.churuStick.addEventListener('pointercancel', () => { churuDragging = false; });

  // --- 직접 조작 2) 배 문질러 쓰다듬기 ---
  function startPetMode() {
    petRubCount = 0;
    lastPetPos = null;
    enterMode('pet', '쿠키 위를 손가락으로 살살 문질러 주세요!');
    setCatPose('belly', { expr: 'happy', animClass: 'state-belly' });
    say('오... 거기 배! 직접 살살 문질러봐라.', '쿠키 머리나 배를 문질문질 해주세요!');
  }

  function handleRub(clientX, clientY) {
    if (activeMode !== 'pet') return;
    const now = Date.now();
    if (lastPetPos) {
      const d = Math.hypot(clientX - lastPetPos.x, clientY - lastPetPos.y);
      if (d > 22 && now - lastPetMoveAt > 240) {
        lastPetMoveAt = now;
        lastPetPos = { x: clientX, y: clientY };
        petRubCount += 1;
        state.mood = clamp(state.mood + 5, 0, 100);
        state.ignore = clamp(state.ignore - 3, 0, 100);
        state.derp = clamp(state.derp + 1, 0, 999);
        gainExp(7);
        sfx('purr');
        const rect = el.roomStage.getBoundingClientRect();
        spawnFX(['💗', '💕', '✨'], 2, ((clientX - rect.left) / rect.width) * 100, ((clientY - rect.top) / rect.height) * 100);
        el.interactionText.textContent = `골골골... 더 문질러 주세요! (${petRubCount}/5)`;
        renderStats();
        saveState();

        if (petRubCount >= 5) {
          say('골골골골... 합격이다 집사야!', '쿠키가 손길을 맘껏 즐겼습니다!');
          showToast('쓰다듬기 완료! 기분 최고 💗');
          clearMode();
        }
      }
    } else {
      lastPetPos = { x: clientX, y: clientY };
    }
  }

  // --- 직접 조작 3) 레이저 쏘기 ---
  function startLaserMode() {
    enterMode('laser', '방 안을 터치해 끌면 쿠키가 레이저를 쫓아가요!');
    setCatPose('jump', { expr: 'play', animClass: 'state-jump' });
    el.laserDot.classList.remove('active');
    el.laserDot.classList.add('live');
    el.laserDot.style.left = '68%';
    el.laserDot.style.top = '64%';
    say('저 빨간 점 어디로 갈 건지 움직여봐라!', '손가락으로 방 안을 움직여 레이저를 조종하세요!');
  }

  function moveLaser(clientX, clientY) {
    const rect = el.roomStage.getBoundingClientRect();
    const x = clamp(clientX - rect.left, 16, rect.width - 16);
    const y = clamp(clientY - rect.top, 44, rect.height - 26);
    el.laserDot.style.left = `${x}px`;
    el.laserDot.style.top = `${y}px`;
    const offset = clamp((x - rect.width * 0.5) * 0.42, -72, 72);
    el.catButton.style.transform = `translateX(calc(-50% + ${offset}px))`;

    const now = Date.now();
    if (now - lastPetMoveAt > 360) {
      lastPetMoveAt = now;
      state.mood = clamp(state.mood + 3, 0, 100);
      state.full = clamp(state.full - 1, 10, 100);
      state.derp = clamp(state.derp + 2, 0, 999);
      gainExp(5);
      sfx('play');
      renderStats();
      saveState();
    }
  }

  el.roomStage.addEventListener('pointerdown', (e) => {
    if (activeMode === 'laser') {
      laserDragging = true;
      moveLaser(e.clientX, e.clientY);
    } else if (activeMode === 'pet') {
      lastPetPos = { x: e.clientX, y: e.clientY };
    }
  });

  el.roomStage.addEventListener('pointermove', (e) => {
    if (activeMode === 'laser' && laserDragging) {
      moveLaser(e.clientX, e.clientY);
    } else if (activeMode === 'pet' && e.buttons !== 0) {
      handleRub(e.clientX, e.clientY);
    }
  });

  el.roomStage.addEventListener('pointerup', () => {
    laserDragging = false;
    lastPetPos = null;
  });

  el.roomStage.addEventListener('pointercancel', () => {
    laserDragging = false;
    lastPetPos = null;
  });

  // --- 직접 조작 4) 선반 위 물건 3번 톡톡 밀어 깨뜨리기 ---
  function getCurrentBreakable() {
    return BREAKABLES[state.cupsBroken % BREAKABLES.length];
  }

  function renderShelfItem() {
    const item = getCurrentBreakable();
    if (item.id === 'cup') {
      el.tableCup.innerHTML = '<div class="cup-glass"><div class="cup-water"></div></div>';
    } else {
      el.tableCup.textContent = item.emoji;
    }
    if (el.btnCupEmoji) el.btnCupEmoji.textContent = item.emoji;
  }

  function startCupMode() {
    if (cupBusy) return;
    const item = getCurrentBreakable();
    cupNudges = 0;
    renderShelfItem();
    enterMode('cup', `선반 위 ${item.name}을(를) 직접 3번 톡톡 밀어보세요! (0/3)`);
    setCatPose('swat', { expr: 'ignore', animClass: '' });
    el.cupHit.hidden = false;
    el.tableCup.classList.add('ready-nudge');
    say(`자, 네 손으로 직접 ${item.name}을(를) 톡톡 쳐봐라.`, `오른쪽 선반 위 ${item.name}을(를) 터치해서 끝까지 밀어보세요!`);
  }

  el.cupHit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeMode !== 'cup' || cupBusy) return;
    const item = getCurrentBreakable();
    cupNudges += 1;
    el.tableCup.classList.remove('nudge-1', 'nudge-2');

    if (cupNudges === 1) {
      el.tableCup.classList.add('nudge-1');
      sfx('nudge');
      el.interactionText.textContent = '오... 흔들린다! 한 번 더! (1/3)';
      say('오... 살짝 움직였어! 더 밀어봐!', `${item.name}을(를) 끝으로 살짝 밀었습니다. (1/3)`);
    } else if (cupNudges === 2) {
      el.tableCup.classList.add('nudge-2');
      sfx('nudge');
      el.interactionText.textContent = '아슬아슬... 마지막 한 방! (2/3)';
      say('딱 1밀리만 더 치면 떨어진다...!', `${item.name}이(가) 선반 끝에 매달려 있습니다! (2/3)`);
    } else {
      cupBusy = true;
      el.cupHit.hidden = true;
      el.tableCup.classList.remove('ready-nudge');
      state.cupsBroken += 1;
      state.mood = clamp(state.mood + 16, 0, 100);
      state.derp = clamp(state.derp + 15, 0, 999);
      state.ignore = clamp(state.ignore + 8, 0, 100);
      gainExp(28);
      sfx('cup');
      spawnFX(item.fx, 5, 78, 48);
      setCatPose('swat', { expr: 'ignore', animClass: 'state-swat', tempMs: 1100 });

      el.tableCup.classList.remove('falling');
      void el.tableCup.offsetWidth;
      el.tableCup.classList.add('falling');

      say(item.quote, `쨍그랑! ${item.name}을(를) 깨뜨렸습니다. (누적 ${state.cupsBroken}개)`);
      renderStats();
      saveState();

      setTimeout(() => {
        el.tableCup.classList.remove('falling');
        renderShelfItem();
        cupBusy = false;
        clearMode();
      }, 1200);
    }
  });

  // --- 식빵 굽기 & 이름 부르기 ---
  function actSleep() {
    clearMode();
    state.mood = clamp(state.mood + 10, 0, 100);
    state.full = clamp(state.full - 4, 0, 100);
    state.derp = clamp(state.derp + 6, 0, 999);
    gainExp(18);
    sfx('purr');
    spawnFX(['💤', '🍞', '✨'], 3);
    say('노릇노릇 타원형 식빵 되는 중... 발은 숨겼다.', '쿠키가 발을 숨기고 타원형 식빵을 굽습니다.');
    setCatPose('loaf', { expr: 'sleep', animClass: 'state-sleep' });
    renderStats();
    saveState();
  }

  function actCall() {
    clearMode();
    const ignored = Math.random() < 0.52;
    if (ignored) {
      state.ignore = clamp(state.ignore + 14, 0, 100);
      state.derp = clamp(state.derp + 7, 0, 999);
      gainExp(14);
      sfx('ignore');
      spawnFX(['💢', '…', '🙄'], 3);
      say('(쿠키: 들었지만 등 돌릴 거다.)', '등 돌리고 무시당했습니다! 갈색 줄무늬 3개만 보입니다.');
      setCatPose('back', { animClass: 'state-back' });
    } else {
      state.mood = clamp(state.mood + 12, 0, 100);
      state.ignore = clamp(state.ignore - 10, 0, 100);
      gainExp(18);
      sfx('meow');
      spawnFX(['🎵', '💗', '✨'], 3);
      say('왜 불렀냐옹? (기지개 켜면서 대답함)', '기적적으로 쿠키가 대답했습니다!');
      setCatPose('stretch', { expr: 'happy', animClass: 'state-stretch' });
    }
    renderStats();
    saveState();
  }

  // --- 장소별 기능: 거실(소파/캣타워), 주방(요리), 밖(산책) ---
  const KITCHEN_DISHES = ['참치죽', '연어 수프', '고등어 구이', '닭가슴살 볼'];
  const WALK_EVENTS = [
    { fx: ['🦋', '✨'], quote: '우와 나비다!! 잡는다!!', log: '나비를 쫓다가 3미터 만에 지쳤습니다.' },
    { fx: ['☀️', '💛'], quote: '햇살 딱 좋다... 누워야겠다.', log: '따뜻한 햇빛 아래서 잠깐 광합성했습니다.' },
    { fx: ['🌼', '💨'], quote: '민들레 씨앗이 내 코에 붙었다!', log: '꽃향기를 맡고 재채기를 했습니다.' },
    { fx: ['🐈', '✨'], quote: '동네 고양이랑 눈싸움해서 이겼다.', log: '당당하게 10m 더 걸었습니다.' },
    { fx: ['🍃', '🐾'], quote: '바스락... 이 나뭇잎 마음에 든다.', log: '바람 부는 산책길을 신나게 걸었습니다.' },
  ];

  function resetCatSpot() {
    el.catButton.classList.remove('on-sofa', 'on-tower');
  }

  function renderPlaceActions() {
    const place = state.place || 'living';
    el.placeActions.innerHTML = '';

    if (place === 'living') {
      const sofaBtn = document.createElement('button');
      sofaBtn.type = 'button';
      sofaBtn.className = 'place-action-btn';
      sofaBtn.textContent = '🛋️ 소파에서 쉬기';
      sofaBtn.addEventListener('click', actSofa);

      const towerBtn = document.createElement('button');
      towerBtn.type = 'button';
      towerBtn.className = 'place-action-btn';
      towerBtn.textContent = '🪵 캣타워 오르기';
      towerBtn.addEventListener('click', actTower);

      el.placeActions.append(sofaBtn, towerBtn);
    } else if (place === 'kitchen') {
      const scroll = document.createElement('div');
      scroll.className = 'recipe-scroll';
      RECIPES.forEach((recipe) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'recipe-btn';
        btn.textContent = `${recipe.dishEmoji} ${recipe.name}`;
        btn.addEventListener('click', () => startCookMode(recipe));
        scroll.appendChild(btn);
      });
      el.placeActions.appendChild(scroll);
    } else {
      const walkBtn = document.createElement('button');
      walkBtn.type = 'button';
      walkBtn.className = 'place-action-btn';
      walkBtn.textContent = `🐾 산책 나가기 (+10m · 누적 ${state.walkMeters || 0}m)`;
      walkBtn.addEventListener('click', actWalk);
      el.placeActions.appendChild(walkBtn);
    }
  }

  function setPlace(place) {
    clearMode();
    resetCatSpot();
    state.place = place;
    cookStep = 0;
    el.roomStage.dataset.place = place;
    el.placeTabs.querySelectorAll('.place-tab').forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.place === place));
    });
    renderPlaceActions();
    saveState();

    if (place === 'living') {
      say('역시 집이 최고야. 소파랑 캣타워 다 내 거.', '거실로 이동했습니다.');
    } else if (place === 'kitchen') {
      say('오... 주방이다! 직접 썰어서 맛있게 끓여줘!', '주방으로 이동했습니다. 쿠키 요리를 시작해 보세요!');
    } else {
      say('바람 냄새 좋다!! 산책 가자!', '밖으로 나왔습니다. 함께 걸어보세요!');
    }
  }

  function actSofa() {
    clearMode();
    resetCatSpot();
    el.catButton.classList.add('on-sofa');
    state.mood = clamp(state.mood + 12, 0, 100);
    state.derp = clamp(state.derp + 5, 0, 999);
    gainExp(14);
    sfx('purr');
    spawnFX(['💤', '💗', '✨'], 3, 28, 56);
    setCatPose('loaf', { expr: 'sleep', animClass: 'state-sleep' });
    say('소파 푹신해... 이제 여기 내 지정석.', '쿠키가 소파 위에서 골골거리며 쉽니다.');
    renderStats();
    saveState();
  }

  function actTower() {
    clearMode();
    resetCatSpot();
    el.catButton.classList.add('on-tower');
    state.mood = clamp(state.mood + 14, 0, 100);
    state.ignore = clamp(state.ignore + 8, 0, 100);
    state.derp = clamp(state.derp + 7, 0, 999);
    gainExp(18);
    sfx('play');
    spawnFX(['👑', '✨', '🐾'], 3, 82, 34);
    setCatPose('sit', { expr: 'ignore', animClass: 'state-happy', tempMs: 700 });
    say('높으니까 집사가 개미만 하네. 크크.', '쿠키가 캣타워 꼭대기에 올라갔습니다!');
    renderStats();
    saveState();
  }

  // --- 주방 직접 요리: 칼로 썰기 -> 냄비 저어 끓이기 -> 완성! ---
  const RAW_FOODS = ['🐟', '🥕', '🥩', '🦐'];

  function startCookMode(recipe = RECIPES[0]) {
    activeRecipe = recipe;
    cookStep = 1;
    chopCount = 0;
    boilCount = 0;
    enterMode('cook', `[${recipe.name}] 재료(${recipe.raw})를 칼로 4번 썰어요! (0/4)`);
    el.cookBoard.hidden = false;
    el.cookPotUi.hidden = true;
    el.boardFood.textContent = recipe.raw;
    el.boardFood.classList.remove('chopped');
    el.boardSlices.innerHTML = '';
    setCatPose('sit', { expr: 'play' });
    say(`오!! [${recipe.name}] 해주는 거야?!`, `도마 위 칼을 눌러 ${recipe.name} 재료를 직접 썰어주세요!`);
  }

  el.cookKnife.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeMode !== 'cook' || cookStep !== 1) return;
    chopCount += 1;
    sfx('chop');

    el.cookKnife.classList.remove('swing');
    void el.cookKnife.offsetWidth;
    el.cookKnife.classList.add('swing');

    el.boardFood.classList.remove('chopped');
    void el.boardFood.offsetWidth;
    el.boardFood.classList.add('chopped');

    const mark = document.createElement('span');
    mark.className = 'slice-mark';
    el.boardSlices.appendChild(mark);
    spawnFX(['✨', '💨'], 2, 50, 74);

    if (chopCount < 4) {
      el.interactionText.textContent = `탁탁! 계속 썰어주세요! (${chopCount}/4)`;
    } else {
      cookStep = 2;
      el.interactionText.textContent = '다 썰었다! 냄비에 넣어 끓여요!';
      say('와 잘 썬다! 이제 냄비에 넣고 끓여줘!', '재료를 냄비로 옮기는 중...');
      setTimeout(() => {
        if (activeMode !== 'cook') return;
        el.cookBoard.hidden = true;
        el.cookPotUi.hidden = false;
        el.interactionText.textContent = `냄비(🍲)를 4번 저어 [${activeRecipe.name}] 완성! (0/4)`;
      }, 480);
    }
  });

  el.cookPotBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeMode !== 'cook' || cookStep !== 2) return;
    boilCount += 1;
    sfx('cook');

    el.simmerLadle.classList.remove('stir');
    void el.simmerLadle.offsetWidth;
    el.simmerLadle.classList.add('stir');

    spawnFX(['♨️', '🫧', '✨'], 3, 50, 62);

    if (boilCount < 4) {
      el.interactionText.textContent = `보글보글! 계속 휘저어 주세요! (${boilCount}/4)`;
      say('냄새 미쳤다... 빨리 익혀줘!', `[${activeRecipe.name}] 끓이는 중 (${boilCount}/4)`);
    } else {
      const r = activeRecipe;
      cookStep = 0;
      state.full = clamp(state.full + r.full, 0, 100);
      state.mood = clamp(state.mood + r.mood, 0, 100);
      state.derp = clamp(state.derp + r.derp, 0, 999);
      gainExp(32);
      sfx('eat');
      spawnFX([r.dishEmoji, '💗', '😋', '✨'], 5, 52, 54);
      setCatPose('sit', { expr: 'eat', animClass: 'state-eat', tempMs: 1200 });
      say(r.quote, `[${r.name}] 완성! 배부름 +${r.full}, 기분 +${r.mood}`);
      showToast(`${r.dishEmoji} [${r.name}] 완성! 쿠키가 맛있게 먹었어요!`);
      clearMode();
      renderStats();
      saveState();
    }
  });

  // --- 직접 끌어당겨 노는 장난감 (깃털 / 실뭉치 / 쥐돌이) ---
  function startToyMode(toyId) {
    const toy = TOYS[toyId] || TOYS.feather;
    activeToyId = toyId;
    enterMode('toy', `[${toy.name}]을(를) 손가락으로 끌어 흔들어주세요!`);
    el.toyItem.textContent = toy.emoji;
    el.toyItem.hidden = false;
    el.toyItem.style.left = '68%';
    el.toyItem.style.top = '54%';
    setCatPose('jump', { expr: 'play', animClass: 'state-jump' });
    say(`오!! [${toy.name}]이다!! 빨리 이리저리 흔들어줘!!`, `[${toy.name}]을(를) 직접 끌어서 쿠키를 유인해보세요!`);
  }

  function moveToy(clientX, clientY) {
    const rect = el.roomStage.getBoundingClientRect();
    const x = clamp(clientX - rect.left, 28, rect.width - 28);
    const y = clamp(clientY - rect.top, 48, rect.height - 46);
    el.toyItem.style.left = `${x}px`;
    el.toyItem.style.top = `${y}px`;

    // 쿠키가 장난감을 따라 좌우로 쫓아감!
    const offset = clamp((x - rect.width * 0.5) * 0.55, -80, 80);
    el.catButton.style.transform = `translateX(calc(-50% + ${offset}px))`;

    const now = Date.now();
    if (now - lastPetMoveAt > 360) {
      lastPetMoveAt = now;
      const toy = TOYS[activeToyId] || TOYS.feather;
      state.mood = clamp(state.mood + 4, 0, 100);
      state.full = clamp(state.full - 1, 10, 100);
      state.derp = clamp(state.derp + 2, 0, 999);
      gainExp(6);
      sfx('play');
      spawnFX(toy.fx, 2, (x / rect.width) * 100, (y / rect.height) * 100);
      renderStats();
      saveState();
    }
  }

  el.toyItem.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    toyDragging = true;
    el.toyItem.setPointerCapture(e.pointerId);
    moveToy(e.clientX, e.clientY);
  });

  el.toyItem.addEventListener('pointermove', (e) => {
    if (!toyDragging || activeMode !== 'toy') return;
    moveToy(e.clientX, e.clientY);
  });

  el.toyItem.addEventListener('pointerup', () => { toyDragging = false; });
  el.toyItem.addEventListener('pointercancel', () => { toyDragging = false; });

  el.toyButtons.addEventListener('click', (e) => {
    const chip = e.target.closest('.toy-chip');
    if (!chip) return;
    startToyMode(chip.dataset.toy);
  });

  function actWalk() {
    state.walkMeters = (state.walkMeters || 0) + 10;
    state.mood = clamp(state.mood + 14, 0, 100);
    state.full = clamp(state.full - 4, 10, 100);
    state.ignore = clamp(state.ignore - 5, 0, 100);
    state.derp = clamp(state.derp + 5, 0, 999);
    gainExp(18);
    sfx('walk');
    const ev = WALK_EVENTS[Math.floor(Math.random() * WALK_EVENTS.length)];
    spawnFX(ev.fx, 4);
    setCatPose('jump', { expr: 'play', animClass: 'state-jump' });
    say(ev.quote, `${ev.log} (누적 산책 ${state.walkMeters}m)`);
    renderPlaceActions();
    renderStats();
    saveState();
  }

  el.placeTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.place-tab');
    if (!tab) return;
    setPlace(tab.dataset.place);
  });

  el.poseButtons.addEventListener('click', (e) => {
    const chip = e.target.closest('.pose-chip');
    if (!chip) return;
    clearMode();
    const pose = chip.dataset.pose;
    const meta = POSE_META[pose];
    if (!meta) return;
    state.derp = clamp(state.derp + 2, 0, 999);
    setCatPose(pose);
    say(meta.quote, meta.log);
    sfx(pose === 'back' ? 'ignore' : pose === 'loaf' ? 'purr' : pose === 'jump' ? 'play' : 'meow');
    spawnFX(['✨', '🐾'], 2);
    renderStats();
    saveState();
  });

  el.catButton.addEventListener('click', () => {
    if (activeMode) return;
    state.mood = clamp(state.mood + 6, 0, 100);
    state.derp = clamp(state.derp + 2, 0, 999);
    gainExp(6);
    sfx('purr');
    spawnFX(['💗', '✨'], 2);
    setCatPose(state.pose, { expr: 'happy', animClass: 'state-happy', tempMs: 650 });
    renderStats();
    saveState();
  });

  el.interactionDone.addEventListener('click', () => {
    clearMode();
    setCatPose(state.pose);
    showToast('놀기 완료!');
  });

  async function handleShare() {
    const shareUrl = location.href.startsWith('http')
      ? location.href
      : 'https://jamjamjal25-beep.github.io/fish/';
    const shareText = state.started
      ? `나 지금 [쿠키 키우기](Lv.${state.level}) 하는 중! 벌써 물컵 ${state.cupsBroken}개 깼어... 너도 키워봐 🍪`
      : '살구색 몸에 등 갈색 줄무늬 3개가 매력인 쿠키 키우기! 같이 해볼래? 🍪';

    if (navigator.share) {
      try {
        await navigator.share({ title: '쿠키 키우기', text: shareText, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      showToast('링크 복사 완료! 친구한테 붙여넣기 해줘 🍪');
    } catch {
      showToast(`링크: ${shareUrl}`);
    }
  }

  el.startBtn.addEventListener('click', () => {
    state = {
      ...DEFAULT_STATE,
      started: true,
      soundOn: state.soundOn,
    };
    saveState();
    sfx('meow');
    showScreen('play');
    spawnFX(['✨', '🍪', '💗'], 5);
  });

  el.switchCatBtn.addEventListener('click', () => {
    el.switchDialog.showModal();
  });

  el.switchDialog.addEventListener('close', () => {
    const choice = el.switchDialog.returnValue;
    el.switchDialog.returnValue = '';
    if (choice === 'confirm') {
      state = { ...DEFAULT_STATE, soundOn: state.soundOn };
      saveState();
      showScreen('select');
    }
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    el.switchDialog.addEventListener('pointerdown', (e) => {
      const r = el.switchDialog.getBoundingClientRect();
      pressedOutside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    });
    el.switchDialog.addEventListener('pointerup', (e) => {
      const r = el.switchDialog.getBoundingClientRect();
      const outside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (pressedOutside && outside) el.switchDialog.close();
    });
  }

  el.soundToggle.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    saveState();
    renderStats();
    showToast(state.soundOn ? '효과음 켜짐 🔊' : '효과음 꺼짐 🔇');
  });

  el.shareBtn.addEventListener('click', handleShare);
  el.btnFeed.addEventListener('click', startFeedMode);
  el.btnPet.addEventListener('click', startPetMode);
  el.btnPlay.addEventListener('click', startLaserMode);
  el.btnSleep.addEventListener('click', actSleep);
  el.btnCall.addEventListener('click', actCall);
  el.btnCup.addEventListener('click', startCupMode);

  setInterval(() => {
    if (!state.started || el.playScreen.hidden || activeMode) return;
    state.full = clamp(state.full - 1.5, 10, 100);
    state.mood = clamp(state.mood - 0.8, 15, 100);
    state.ignore = clamp(state.ignore + 1.2, 0, 100);
    if (Math.random() < 0.35) {
      el.speechBubble.textContent = IDLE_THOUGHTS[Math.floor(Math.random() * IDLE_THOUGHTS.length)];
    }
    renderStats();
    saveState();
  }, 14000);

  renderStats();
  showScreen(state.started ? 'play' : 'select');
})();
