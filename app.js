(() => {
  const STORAGE_KEY = 'useless_cat_game_v3';

  // 쿠키_그림.png + 사용자 수정 반영:
  // 1) 머리 위 갈색 두건(무늬) 위에 두 눈이 또렷하게 올라감
  // 2) 몸은 전부 살구색(#ffd4a0) + 등에 갈색 줄무늬 3개(#8a4f23)
  // 3) 두꺼운 손그림 검은 윤곽선(#121010)
  const INK = '#121010';

  const CATS = [
    {
      id: 'cookie',
      name: '쿠키',
      tagline: '살구색 몸에 등 갈색 줄무늬 3개가 포인트!',
      topColor: '#8a4f23',
      creamColor: '#ffd4a0',
      stripeColor: '#8a4f23',
      eyeColor: '#121010',
      defaultNames: ['쿠키', '초코', '모카', '브라우니', '감자'],
    },
    {
      id: 'cheese',
      name: '치즈 쿠키',
      tagline: '노릇노릇 구워진 새벽 4시 밥 도둑',
      topColor: '#dc8f36',
      creamColor: '#ffebc2',
      stripeColor: '#c97222',
      eyeColor: '#121010',
      defaultNames: ['치즈', '호박', '식빵', '인절미', '귤'],
    },
    {
      id: 'black',
      name: '깜이 쿠키',
      tagline: '어둠 속에서 ω 입만 동동 떠다님',
      topColor: '#3a353c',
      creamColor: '#f8e6ce',
      stripeColor: '#3a353c',
      eyeColor: '#121010',
      defaultNames: ['깜이', '연탄', '김밥', '짜장', '그림자'],
    },
    {
      id: 'strawberry',
      name: '딸기 쿠키',
      tagline: '아무 생각 없이 뒹굴거리는 찹쌀떡',
      topColor: '#d9888c',
      creamColor: '#fff1e6',
      stripeColor: '#c46c72',
      eyeColor: '#121010',
      defaultNames: ['딸기', '모찌', '우유', '피치', '말랑이'],
    },
  ];

  const POSE_META = {
    sit: {
      label: '앉기',
      anim: '',
      quote: '집사야, 눈 마주쳤으니까 밥 줘.',
      log: '얌전하게 앉아있지만 속으로는 딴생각 중입니다.',
    },
    loaf: {
      label: '식빵',
      anim: 'state-sleep',
      quote: '노릇노릇 식빵 굽는 중... 건드리지 마.',
      log: '앞발을 몸 밑에 숨기고 줄무늬 3개를 뽐내고 있습니다.',
    },
    stretch: {
      label: '기지개',
      anim: 'state-stretch',
      quote: '끄으으응... 허리 펴는 중이다.',
      log: '쭉 늘어난 등에 갈색 줄무늬 3개가 선명합니다.',
    },
    belly: {
      label: '배까기',
      anim: 'state-belly',
      quote: '살구색 배 만져도 된다. (2초 뒤 물 수도 있음)',
      log: '무방비하게 배를 까고 뒹굴거리는 중입니다.',
    },
    jump: {
      label: '폴짝',
      anim: 'state-jump',
      quote: '우다다다!! 중력 따위 무시한다!',
      log: '아무 이유 없이 허공으로 점프했습니다.',
    },
    swat: {
      label: '앞발',
      anim: 'state-swat',
      quote: '여기 있는 물컵... 떨어져도 되나?',
      log: '장난기 가득한 앞발을 쭉 뻗고 있습니다.',
    },
    back: {
      label: '등돌림',
      anim: 'state-back',
      quote: '(들었지만 안 쳐다볼 거다.)',
      log: '갈색 줄무늬 3개가 그려진 등을 보여주고 있습니다.',
    },
  };

  const STAGES = [
    { level: 1, title: '아기 쿠키 (하찮음 싹트는 중)' },
    { level: 2, title: '쪼꼬미 쿠키 (물컵 탐지 능력 획득)' },
    { level: 3, title: '빵실 쿠키 (식빵 장인 자격증 보유)' },
    { level: 4, title: '대왕 쿠키 (집사 무시 전문가)' },
    { level: 5, title: '우주 최강 쓸모없는 신(神) 쿠키' },
  ];

  const IDLE_THOUGHTS = [
    '집사야, 거기 있는 거 안다. 근데 안 갈 거다.',
    '방금 공기를 3분째 뚫어져라 쳐다봤다.',
    '내 등 줄무늬 3개, 직접 그린 거 티 나나?',
    '오늘 할 일: 숨 쉬기, 식빵 굽기, 물컵 보기.',
    '손에 츄르 없으면 말 걸지 마라.',
    '네가 핸드폰 보는 동안 난 뱃살을 접었다.',
    '방금 심오한 생각을 했다. ...까먹었다.',
  ];

  const RANDOM_NAMES = [
    '쿠키', '감자', '춘식', '두부', '호두', '김춘배', '만두',
    '대왕님', '고구마', '쪼꼬', '보리', '젤리', '우동', '어묵',
  ];

  const DEFAULT_STATE = {
    started: false,
    catId: 'cookie',
    catName: '쿠키',
    pose: 'sit',
    level: 1,
    exp: 0,
    full: 75,
    mood: 70,
    derp: 12,
    ignore: 35,
    cupsBroken: 0,
    soundOn: true,
    lastQuote: '집사야, 눈 마주쳤으니까 밥 줘.',
    lastLog: '쿠키가 거실 한가운데를 차지했습니다.',
  };

  let state = loadState();
  let selectedCatId = state.catId;
  let audioCtx = null;
  let animTimer = null;
  let toastTimer = null;
  let cupBusy = false;

  // 직접 조작 모드 상태: null | 'feed' | 'pet' | 'laser' | 'cup'
  let activeMode = null;
  let churuBites = 0;
  let lastChuruBiteAt = 0;
  let churuDragging = false;
  let petRubCount = 0;
  let lastPetMoveAt = 0;
  let lastPetPos = null;
  let laserDragging = false;
  let cupNudges = 0;

  const el = {
    selectScreen: document.getElementById('select-screen'),
    playScreen: document.getElementById('play-screen'),
    catGrid: document.querySelector('.cat-grid'),
    catNameInput: document.getElementById('cat-name-input'),
    randomNameBtn: document.getElementById('random-name-btn'),
    startBtn: document.getElementById('start-btn'),
    activeCatName: document.getElementById('active-cat-name'),
    levelBadge: document.getElementById('level-badge'),
    stageLabel: document.getElementById('stage-label'),
    switchCatBtn: document.getElementById('switch-cat-btn'),
    switchDialog: document.getElementById('switch-dialog'),
    roomStage: document.getElementById('room-stage'),
    catButton: document.getElementById('cat-button'),
    catStageSvg: document.getElementById('cat-stage-svg'),
    poseButtons: document.getElementById('pose-buttons'),
    speechBubble: document.getElementById('speech-bubble'),
    laserDot: document.getElementById('laser-dot'),
    fxLayer: document.getElementById('fx-layer'),
    tableCup: document.getElementById('table-cup'),
    cupHit: document.getElementById('cup-hit'),
    churuStick: document.getElementById('churu-stick'),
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

  function getCat(id) {
    return CATS.find((c) => c.id === id) || CATS[0];
  }

  // --- 쿠키 손그림 머리 SVG ---
  // 눈이 갈색 머리 무늬(hoodShape) 안에 또렷하게 올라가도록 경계선을 아래로, 눈을 위로 배치!
  function cookieHead(cat, expr = 'normal', staticPreview = false) {
    const headShape = `M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 C 44 22 22 30 -3 30 C -28 30 -44 21 -46 8 Z`;
    // 무늬(갈색 두건) 경계가 눈(y = -1) 아래쪽으로 충분히 내려오고, 중앙만 ^ 로 살짝 올라옴
    const hoodShape = `M -46 9 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 Q 26 15 11 10 Q 4 7 0 0 Q -4 7 -11 10 Q -26 15 -46 9 Z`;

    let eyes = '';
    if (expr === 'happy') {
      eyes = `
        <path d="M -22 -1 Q -15 -9 -8 -1" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M 8 -1 Q 15 -9 22 -1" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
      `;
    } else if (expr === 'sleep') {
      eyes = `
        <path d="M -22 -2 Q -15 4 -8 -2" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M 8 -2 Q 15 4 22 -2" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      `;
    } else if (expr === 'ignore') {
      eyes = `
        <line x1="-22" y1="-4" x2="-9" y2="-1" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="-16" cy="0" rx="3.2" ry="4" fill="${INK}"/>
        <line x1="9" y1="-1" x2="22" y2="-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="14" cy="0" rx="3.2" ry="4" fill="${INK}"/>
      `;
    } else if (expr === 'play' || expr === 'eat') {
      eyes = `
        <ellipse cx="-15" cy="-2" rx="5" ry="6.8" fill="${cat.eyeColor}"/>
        <circle cx="-13.5" cy="-4.5" r="2" fill="#fff"/>
        <ellipse cx="15" cy="-2" rx="5" ry="6.8" fill="${cat.eyeColor}"/>
        <circle cx="16.5" cy="-4.5" r="2" fill="#fff"/>
      `;
    } else {
      // 무늬 위에 또렷하게 올라간 까만 세로 점눈 + 중앙 고정 깜빡임
      eyes = `
        <g class="${staticPreview ? '' : 'cat-eyes-open'}">
          <ellipse cx="-15" cy="-2" rx="4.2" ry="6" fill="${cat.eyeColor}"/>
          <ellipse cx="15" cy="-2" rx="4.2" ry="6" fill="${cat.eyeColor}"/>
        </g>
      `;
    }

    const mouth =
      expr === 'eat'
        ? `<ellipse cx="0" cy="15" rx="6" ry="6.6" fill="#e07474" stroke="${INK}" stroke-width="3.2"/>`
        : `<path d="M -8 13 C -9 18 -3 20 0 14 C 3 20 9 18 8 12" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;

    return `
      <path d="${headShape}" fill="${cat.creamColor}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${hoodShape}" fill="${cat.topColor}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${headShape}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${eyes}
      ${mouth}
    `;
  }

  function crownMarkup(level, x = 0, y = -52, staticPreview = false) {
    if (staticPreview) return '';
    if (level >= 5) {
      return `
        <g class="cat-crown" transform="translate(${x}, ${y})">
          <path d="M -18 10 L -13 -10 L 0 2 L 13 -10 L 18 10 Z" fill="#f7c948" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="-13" cy="-11" r="2.6" fill="#ff7676"/>
          <circle cx="0" cy="0" r="2.6" fill="#70b5ff"/>
          <circle cx="13" cy="-11" r="2.6" fill="#ff7676"/>
        </g>
      `;
    }
    if (level >= 4) {
      return `
        <g class="cat-crown" transform="translate(${x}, ${y + 6})">
          <ellipse cx="0" cy="0" rx="18" ry="5.5" fill="none" stroke="#f2be42" stroke-width="4"/>
        </g>
      `;
    }
    return '';
  }

  // --- 7가지 자세 (전부 살구색 몸 + 등 갈색 줄무늬 3개!) ---
  function buildCatSVG(cat, { pose = 'sit', expr = 'normal', level = 1, staticPreview = false } = {}) {
    if (staticPreview) {
      return `
        <svg viewBox="-56 -54 112 94" aria-hidden="true">
          ${cookieHead(cat, 'normal', true)}
        </svg>
      `;
    }

    const body = cat.creamColor;
    const stripe = cat.stripeColor;
    const fat = level >= 3 ? 4 : 0;

    if (pose === 'loaf') {
      // 식빵 자세: 살구색 몸 + 등 위로 갈색 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 164 134 Q 186 126 178 108" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 164 134 Q 186 126 178 108" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 42 138 C 36 102 68 78 118 78 C 166 78 182 104 176 138 C 172 156 48 156 42 138 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 등 갈색 줄무늬 3개 -->
            <path d="M 118 81 Q 124 98 118 116" fill="none" stroke="${stripe}" stroke-width="7.5" stroke-linecap="round"/>
            <path d="M 136 82 Q 142 100 135 118" fill="none" stroke="${stripe}" stroke-width="7.5" stroke-linecap="round"/>
            <path d="M 153 89 Q 158 105 151 120" fill="none" stroke="${stripe}" stroke-width="7" stroke-linecap="round"/>
            <g transform="translate(82, 104) scale(0.95)">
              ${cookieHead(cat, expr === 'normal' ? 'sleep' : expr)}
            </g>
            <text x="150" y="62" font-family="Jua, sans-serif" font-size="18" fill="${INK}" opacity="0.65">z</text>
            <text x="166" y="46" font-family="Jua, sans-serif" font-size="22" fill="${INK}" opacity="0.48">Z</text>
            ${crownMarkup(level, 82, 48)}
          </g>
        </svg>
      `;
    }

    if (pose === 'stretch') {
      // 기지개: 살구색 몸 + 늘어난 등에 갈색 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 164 84 Q 178 44 162 28" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
            <path class="cat-tail" d="M 164 84 Q 178 44 162 28" fill="none" stroke="${body}" stroke-width="8.5" stroke-linecap="round"/>
            <path d="M 152 100 L 160 150 Q 160 158 148 156 L 142 114 Z" fill="${body}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <path d="M 74 134 C 98 118 122 86 154 84 C 172 82 178 106 164 118 C 138 136 102 152 72 148 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 등 갈색 줄무늬 3개 -->
            <path d="M 105 112 Q 112 122 108 132" fill="none" stroke="${stripe}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M 124 98 Q 132 110 128 122" fill="none" stroke="${stripe}" stroke-width="7" stroke-linecap="round"/>
            <path d="M 142 88 Q 150 100 146 112" fill="none" stroke="${stripe}" stroke-width="7" stroke-linecap="round"/>
            <path d="M 76 138 L 32 148 C 24 150 24 160 34 160 L 82 152 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <g transform="translate(76, 114) rotate(-8) scale(0.84)">
              ${cookieHead(cat, expr)}
            </g>
            ${crownMarkup(level, 72, 62)}
          </g>
        </svg>
      `;
    }

    if (pose === 'belly') {
      // 배까기: 통통한 살구색 배 + 옆구리(등)로 살짝 보이는 갈색 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 176 128 Q 198 118 192 94" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 176 128 Q 198 118 192 94" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <ellipse cx="96" cy="94" rx="10" ry="15" transform="rotate(-14 96 94)" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="122" cy="91" rx="10" ry="14" transform="rotate(10 122 91)" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="152" cy="100" rx="11" ry="16" transform="rotate(24 152 100)" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="126" cy="128" rx="54" ry="28" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
            <!-- 옆구리에 살짝 비치는 갈색 줄무늬 3개 -->
            <path d="M 106 141 Q 108 149 107 154" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <path d="M 126 142 Q 128 150 127 156" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <path d="M 146 140 Q 148 148 147 153" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <g transform="translate(68, 114) rotate(-24) scale(0.86)">
              ${cookieHead(cat, expr === 'normal' ? 'happy' : expr)}
            </g>
            ${crownMarkup(level, 58, 62)}
          </g>
        </svg>
      `;
    }

    if (pose === 'jump') {
      // 폴짝: 살구색 몸 + 등에 갈색 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <ellipse cx="110" cy="164" rx="42" ry="7" fill="rgba(60,47,37,0.16)"/>
            <line x1="28" y1="74" x2="46" y2="74" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
            <line x1="20" y1="90" x2="42" y2="90" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.3"/>
            <path class="cat-tail" d="M 152 88 Q 186 72 184 50" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 152 88 Q 186 72 184 50" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <ellipse cx="64" cy="112" rx="18" ry="8" transform="rotate(-24 64 112)" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="152" cy="116" rx="18" ry="8" transform="rotate(28 152 116)" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="112" cy="96" rx="44" ry="26" transform="rotate(-10 112 96)" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
            <!-- 등 갈색 줄무늬 3개 -->
            <path d="M 102 74 Q 108 86 105 97" fill="none" stroke="${stripe}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M 118 71 Q 124 83 121 95" fill="none" stroke="${stripe}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M 134 72 Q 139 83 136 93" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <g transform="translate(88, 66) rotate(-6) scale(0.88)">
              ${cookieHead(cat, expr === 'normal' ? 'play' : expr)}
            </g>
            ${crownMarkup(level, 84, 16)}
          </g>
        </svg>
      `;
    }

    if (pose === 'swat') {
      // 앞발 펀치: 살구색 몸 + 옆/등 갈색 줄무늬 3개
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 64 134 Q 34 128 38 98" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 64 134 Q 34 128 38 98" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 64 148 C 60 114 78 96 108 98 C 136 100 146 122 142 150 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 옆/등 갈색 줄무늬 3개 -->
            <path d="M 66 118 Q 76 118 82 122" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <path d="M 64 130 Q 74 130 80 134" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
            <path d="M 65 142 Q 74 142 80 145" fill="none" stroke="${stripe}" stroke-width="5.5" stroke-linecap="round"/>
            <ellipse cx="86" cy="154" rx="13" ry="8" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="122" cy="154" rx="13" ry="8" fill="${body}" stroke="${INK}" stroke-width="4"/>
            <path d="M 134 114 L 186 86 C 194 82 198 94 190 99 L 138 128 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <g transform="translate(106, 76) rotate(7) scale(0.92)">
              ${cookieHead(cat, expr === 'normal' ? 'ignore' : expr)}
            </g>
            ${crownMarkup(level, 110, 22)}
          </g>
        </svg>
      `;
    }

    if (pose === 'back') {
      // 등돌림: 살구색 등판에 갈색 줄무늬 3개가 대놓고 선명하게!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path d="M 70 150 C 66 112 80 90 110 90 C 140 90 154 112 150 150 Z"
              fill="${body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 등 정중앙 갈색 줄무늬 3개 -->
            <path d="M 88 108 Q 110 100 132 108" fill="none" stroke="${stripe}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 84 123 Q 110 115 136 123" fill="none" stroke="${stripe}" stroke-width="8.5" stroke-linecap="round"/>
            <path d="M 86 138 Q 110 131 134 138" fill="none" stroke="${stripe}" stroke-width="8" stroke-linecap="round"/>
            <path class="cat-tail" d="M 110 148 Q 148 156 154 128" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
            <path class="cat-tail" d="M 110 148 Q 148 156 154 128" fill="none" stroke="${body}" stroke-width="8.5" stroke-linecap="round"/>
            <g transform="translate(110, 74) scale(0.96)">
              <path d="M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 C 44 22 22 30 -3 30 C -28 30 -44 21 -46 8 Z"
                fill="${cat.topColor}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            </g>
            <text x="156" y="54" font-family="Jua, sans-serif" font-size="24" fill="${INK}" opacity="0.6">…</text>
            ${crownMarkup(level, 110, 22)}
          </g>
        </svg>
      `;
    }

    // 기본: sit (앉기) — 살구색 몸 + 옆구리(등)로 감기는 갈색 줄무늬 3개
    return `
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <g class="cat-body-group">
          <path class="cat-tail" d="M 142 140 Q 178 134 174 102 Q 172 90 162 96"
            fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path class="cat-tail" d="M 142 140 Q 178 134 174 102 Q 172 90 162 96"
            fill="none" stroke="${body}" stroke-width="8.5" stroke-linecap="round"/>
          <ellipse cx="110" cy="134" rx="${42 + fat}" ry="${32 + fat * 0.6}" fill="${body}" stroke="${INK}" stroke-width="4.5"/>
          <!-- 등/옆구리에서 넘어오는 갈색 줄무늬 3개 -->
          <path d="M 146 119 Q 134 120 128 124" fill="none" stroke="${stripe}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M 150 132 Q 137 132 130 136" fill="none" stroke="${stripe}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M 147 145 Q 135 145 129 148" fill="none" stroke="${stripe}" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="90" cy="156" rx="13" ry="8" fill="${body}" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="130" cy="156" rx="13" ry="8" fill="${body}" stroke="${INK}" stroke-width="4"/>
          <g transform="translate(110, 78) scale(1.06)">
            ${cookieHead(cat, expr)}
          </g>
          ${crownMarkup(level, 110, 24)}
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

  function sfx(kind) {
    if (!state.soundOn) return;
    switch (kind) {
      case 'meow':
        playTone(540, 760, 0.14, 'triangle', 0.07);
        playTone(760, 460, 0.2, 'triangle', 0.06, 0.12);
        break;
      case 'purr':
        playTone(115, 130, 0.16, 'sine', 0.055);
        playTone(125, 105, 0.18, 'sine', 0.045, 0.14);
        break;
      case 'eat':
        playTone(280, 190, 0.07, 'square', 0.03);
        playTone(300, 210, 0.07, 'square', 0.03, 0.11);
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

  function setCatPose(pose, { expr = 'normal', animClass, tempMs = 0 } = {}) {
    const cat = getCat(state.catId);
    const meta = POSE_META[pose] || POSE_META.sit;
    state.pose = pose;
    el.catStageSvg.innerHTML = buildCatSVG(cat, { pose, expr, level: state.level });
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
        el.catStageSvg.innerHTML = buildCatSVG(cat, { pose: state.pose, expr: 'normal', level: state.level });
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
      sfx('levelup');
      spawnFX(['✨', '👑', '🐟', '🎉'], 6);
      const stage = STAGES[state.level - 1];
      showToast(`레벨 업! ${stage.title}`);
      say('오호... 내 하찮음이 한 단계 진화했다.', `Lv.${state.level} 달성! ${stage.title}`);
    }
  }

  function renderSelectionCards() {
    el.catGrid.innerHTML = '';
    CATS.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-card';
      btn.setAttribute('aria-pressed', String(cat.id === selectedCatId));
      btn.innerHTML = `
        <div class="cat-card-svg">${buildCatSVG(cat, { staticPreview: true })}</div>
        <span class="cat-card-name">${cat.name}</span>
        <p class="cat-card-desc">${cat.tagline}</p>
      `;
      btn.addEventListener('click', () => {
        selectedCatId = cat.id;
        if (!el.catNameInput.value.trim()) {
          el.catNameInput.placeholder = `예: ${cat.defaultNames[0]}, ${cat.defaultNames[1]}`;
        }
        renderSelectionCards();
        sfx('meow');
      });
      el.catGrid.appendChild(btn);
    });
  }

  function renderStats() {
    el.activeCatName.textContent = state.catName;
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

  // --- 직접 조작 모드 관리 ---
  function clearMode() {
    activeMode = null;
    churuDragging = false;
    laserDragging = false;
    lastPetPos = null;
    el.roomStage.classList.remove('interactive-active');
    el.interactionBanner.hidden = true;
    el.churuStick.hidden = true;
    el.cupHit.hidden = true;
    el.tableCup.classList.remove('ready-nudge', 'nudge-1', 'nudge-2');
    el.laserDot.classList.remove('live');
    el.catButton.style.transform = 'translateX(-50%)';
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
      setCatPose(state.pose || 'sit');
      renderStats();
    } else {
      el.selectScreen.hidden = false;
      el.playScreen.hidden = true;
      selectedCatId = state.catId;
      renderSelectionCards();
    }
  }

  // --- 1) 츄르 직접 끌어다 먹이기 ---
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

    // 쿠키 입 위치 대략 (중앙, 하단에서 약 112px 위)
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
      gainExp(7);
      sfx('eat');
      spawnFX(['🐟', '😋', '✨'], 3, 50, 56);
      setCatPose('sit', { expr: 'eat', animClass: 'state-eat', tempMs: 420 });
      el.interactionText.textContent = `냠냠! 계속 가져다 대세요! (${churuBites}/3)`;
      renderStats();
      saveState();

      if (churuBites >= 3) {
        say('음... 잘 먹었다! 한 개 더 뜯어와.', `${state.catName}이(가) 직접 받아먹은 츄르에 만족했습니다!`);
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

  el.churuStick.addEventListener('pointerup', () => {
    churuDragging = false;
  });

  el.churuStick.addEventListener('pointercancel', () => {
    churuDragging = false;
  });

  // --- 2) 직접 손으로 쓰다듬기 (문지르기) ---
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
        gainExp(4);
        sfx('purr');
        const rect = el.roomStage.getBoundingClientRect();
        const px = ((clientX - rect.left) / rect.width) * 100;
        const py = ((clientY - rect.top) / rect.height) * 100;
        spawnFX(['💗', '💕', '✨'], 2, px, py);
        el.interactionText.textContent = `골골골... 더 문질러 주세요! (${petRubCount}/5)`;
        renderStats();
        saveState();

        if (petRubCount >= 5) {
          say('골골골골... 합격이다 집사야!', `${state.catName}이(가) 손길을 맘껏 즐겼습니다!`);
          showToast('쓰다듬기 완료! 기분 최고 💗');
          clearMode();
        }
      }
    } else {
      lastPetPos = { x: clientX, y: clientY };
    }
  }

  // --- 3) 직접 레이저 쏘기 (손가락 따라 이동) ---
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

    // 쿠키도 레이저 쪽으로 살짝 따라 이동!
    const offset = clamp((x - rect.width * 0.5) * 0.42, -72, 72);
    el.catButton.style.transform = `translateX(calc(-50% + ${offset}px))`;

    const now = Date.now();
    if (now - lastPetMoveAt > 360) {
      lastPetMoveAt = now;
      state.mood = clamp(state.mood + 3, 0, 100);
      state.full = clamp(state.full - 1, 10, 100);
      state.derp = clamp(state.derp + 2, 0, 999);
      gainExp(3);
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

  // --- 4) 물컵 직접 톡톡 밀기 (3번 누르면 떨어짐!) ---
  function startCupMode() {
    if (cupBusy) return;
    cupNudges = 0;
    enterMode('cup', '선반 위 물컵을 직접 3번 톡톡 밀어보세요! (0/3)');
    setCatPose('swat', { expr: 'ignore', animClass: '' });
    el.cupHit.hidden = false;
    el.tableCup.classList.add('ready-nudge');
    say('자, 네 손으로 직접 물컵을 톡톡 쳐봐라.', '오른쪽 선반 위 물컵을 터치해서 끝까지 밀어보세요!');
  }

  el.cupHit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeMode !== 'cup' || cupBusy) return;
    cupNudges += 1;
    el.tableCup.classList.remove('nudge-1', 'nudge-2');

    if (cupNudges === 1) {
      el.tableCup.classList.add('nudge-1');
      sfx('nudge');
      el.interactionText.textContent = '오... 흔들린다! 한 번 더! (1/3)';
      say('오... 살짝 움직였어! 더 밀어봐!', '물컵을 끝으로 살짝 밀었습니다. (1/3)');
    } else if (cupNudges === 2) {
      el.tableCup.classList.add('nudge-2');
      sfx('nudge');
      el.interactionText.textContent = '아슬아슬... 마지막 한 방! (2/3)';
      say('딱 1밀리만 더 치면 떨어진다...!', '물컵이 선반 끝에 매달려 있습니다! (2/3)');
    } else {
      cupBusy = true;
      el.cupHit.hidden = true;
      el.tableCup.classList.remove('ready-nudge');
      state.cupsBroken += 1;
      state.mood = clamp(state.mood + 16, 0, 100);
      state.derp = clamp(state.derp + 15, 0, 999);
      state.ignore = clamp(state.ignore + 8, 0, 100);
      gainExp(24);
      sfx('cup');
      spawnFX(['💧', '💥', '😈'], 5, 78, 48);
      setCatPose('swat', { expr: 'ignore', animClass: 'state-swat', tempMs: 1100 });

      el.tableCup.classList.remove('falling');
      void el.tableCup.offsetWidth;
      el.tableCup.classList.add('falling');

      say('중력이 잘 작동하는지 직접 확인 완료.', `쨍그랑! 물컵을 밀어뜨렸습니다. (누적 ${state.cupsBroken}개)`);
      renderStats();
      saveState();

      setTimeout(() => {
        el.tableCup.classList.remove('falling');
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
    gainExp(15);
    sfx('purr');
    spawnFX(['💤', '🍞', '✨'], 3);
    say('완벽한 식빵 굽는 중... 말 걸지 마라.', `${state.catName}이(가) 노릇한 식빵을 굽기 시작했습니다.`);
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
      gainExp(12);
      sfx('ignore');
      spawnFX(['💢', '…', '🙄'], 3);
      say(`(${state.catName}: 들었지만 등 돌릴 거다.)`, '등 돌리고 무시당했습니다! 갈색 줄무늬 3개만 보입니다.');
      setCatPose('back', { animClass: 'state-back' });
    } else {
      state.mood = clamp(state.mood + 12, 0, 100);
      state.ignore = clamp(state.ignore - 10, 0, 100);
      gainExp(16);
      sfx('meow');
      spawnFX(['🎵', '💗', '✨'], 3);
      say('왜 불렀냐옹? (기지개 켜면서 대답함)', `기적적으로 ${state.catName}이(가) 대답했습니다!`);
      setCatPose('stretch', { expr: 'happy', animClass: 'state-stretch' });
    }
    renderStats();
    saveState();
  }

  // --- 자세 칩 직접 클릭 ---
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
    sfx(pose === 'back' ? 'ignore' : pose === 'jump' ? 'play' : 'meow');
    spawnFX(['✨', '🐾'], 2);
    renderStats();
    saveState();
  });

  // --- 고양이 직접 터치 ---
  el.catButton.addEventListener('click', () => {
    if (activeMode) return;
    state.mood = clamp(state.mood + 6, 0, 100);
    state.derp = clamp(state.derp + 2, 0, 999);
    gainExp(5);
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

  // --- 공유 ---
  async function handleShare() {
    const shareUrl = location.href.startsWith('http')
      ? location.href
      : 'https://jamjamjal25-beep.github.io/fish/';
    const shareText = state.started
      ? `나 지금 쓸데없는 고양이 [${state.catName}](Lv.${state.level}) 키우는 중! 벌써 물컵 ${state.cupsBroken}개 깼어... 너도 키워봐 🐾`
      : '귀여운 쿠키와 친구들을 직접 만지고 놀아주는 쓸데없는 고양이 게임! 🐾';

    if (navigator.share) {
      try {
        await navigator.share({ title: '쓸데없는 고양이 키우기', text: shareText, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      showToast('링크 복사 완료! 친구한테 붙여넣기 해줘 🐾');
    } catch {
      showToast(`링크: ${shareUrl}`);
    }
  }

  el.randomNameBtn.addEventListener('click', () => {
    el.catNameInput.value = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    sfx('play');
  });

  el.startBtn.addEventListener('click', () => {
    const cat = getCat(selectedCatId);
    const customName = el.catNameInput.value.trim();
    state = {
      ...DEFAULT_STATE,
      started: true,
      catId: cat.id,
      catName: customName || cat.name,
      pose: 'sit',
      soundOn: state.soundOn,
      lastQuote: `안녕 집사. 나는 ${customName || cat.name}. 밥부터 줘.`,
      lastLog: `${customName || cat.name}이(가) 거실 한가운데를 차지했습니다.`,
    };
    saveState();
    sfx('meow');
    showScreen('play');
    spawnFX(['✨', '🐾', '💗'], 5);
  });

  el.switchCatBtn.addEventListener('click', () => {
    el.switchDialog.showModal();
  });

  el.switchDialog.addEventListener('close', () => {
    const choice = el.switchDialog.returnValue;
    el.switchDialog.returnValue = '';
    if (choice === 'confirm') {
      state.started = false;
      saveState();
      el.catNameInput.value = '';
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

  renderSelectionCards();
  renderStats();
  showScreen(state.started ? 'play' : 'select');
})();
