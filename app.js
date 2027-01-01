(() => {
  const STORAGE_KEY = 'useless_cat_game_v2';

  // 사용자가 보내준 쿠키_그림.png 스타일:
  // 두꺼운 손그림 검은 윤곽선(#121010) + 윗부분 갈색 두건(#8a4f23)이 눈 사이 ^ 모양으로 내려옴
  // + 아랫부분 살구 크림색(#ffd4a0) + 세로로 동그란 까만 점눈 + 귀여운 ω 입
  const INK = '#121010';

  const CATS = [
    {
      id: 'cookie',
      name: '쿠키',
      tagline: '원조 손그림 냥이! 눈 사이 ^ 무늬가 매력',
      topColor: '#8a4f23',
      creamColor: '#ffd4a0',
      bodyTop: '#8a4f23',
      pawColor: '#ffd4a0',
      tailColor: '#8a4f23',
      eyeColor: '#121010',
      defaultNames: ['쿠키', '초코', '모카', '브라우니', '감자'],
    },
    {
      id: 'cheese',
      name: '치즈 쿠키',
      tagline: '노릇노릇 구워진 새벽 4시 밥 도둑',
      topColor: '#dc8f36',
      creamColor: '#ffebc2',
      bodyTop: '#dc8f36',
      pawColor: '#ffebc2',
      tailColor: '#dc8f36',
      eyeColor: '#121010',
      defaultNames: ['치즈', '호박', '식빵', '인절미', '귤'],
    },
    {
      id: 'black',
      name: '깜이 쿠키',
      tagline: '어둠 속에서 ω 입만 동동 떠다님',
      topColor: '#363238',
      creamColor: '#f8e6ce',
      bodyTop: '#363238',
      pawColor: '#f8e6ce',
      tailColor: '#363238',
      eyeColor: '#121010',
      defaultNames: ['깜이', '연탄', '김밥', '짜장', '그림자'],
    },
    {
      id: 'strawberry',
      name: '딸기 쿠키',
      tagline: '아무 생각 없이 뒹굴거리는 찹쌀떡',
      topColor: '#d9888c',
      creamColor: '#fff1e6',
      bodyTop: '#d9888c',
      pawColor: '#fff1e6',
      tailColor: '#d9888c',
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
      log: '앞발을 몸 밑에 완벽하게 숨겼습니다.',
    },
    stretch: {
      label: '기지개',
      anim: 'state-stretch',
      quote: '끄으으응... 허리 펴는 중이다.',
      log: '고양이 액체설이 실시간으로 증명되고 있습니다.',
    },
    belly: {
      label: '배까기',
      anim: 'state-belly',
      quote: '배 만져도 된다. (단, 2초 뒤 물 수도 있음)',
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
      quote: '여기 있는 물건... 떨어져도 되나?',
      log: '장난기 가득한 앞발을 쭉 뻗고 있습니다.',
    },
    back: {
      label: '등돌림',
      anim: 'state-back',
      quote: '(들었지만 안 쳐다볼 거다.)',
      log: '집사에게 완벽한 뒤통수를 선물했습니다.',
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
    '나는 왜 이렇게 귀여울까? 과학적으로 미스터리다.',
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
    catButton: document.getElementById('cat-button'),
    catStageSvg: document.getElementById('cat-stage-svg'),
    poseButtons: document.getElementById('pose-buttons'),
    speechBubble: document.getElementById('speech-bubble'),
    laserDot: document.getElementById('laser-dot'),
    fxLayer: document.getElementById('fx-layer'),
    tableCup: document.getElementById('table-cup'),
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
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_STATE, ...parsed };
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

  // --- 쿠키 손그림 머리 SVG 조각 (원본 비율 그대로 재현!) ---
  // 기준 좌표: 중심 (0, 0), 가로 약 -48..+48, 세로 약 -44..+28
  function cookieHead(cat, expr = 'normal', staticPreview = false) {
    // 외곽 실루엣: 약간 비대칭의 귀염 뽀짝 손그림 귀 & 볼살!
    const headShape = `M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 C 44 22 22 30 -3 30 C -28 30 -44 21 -46 8 Z`;
    // 윗부분 갈색 두건 (눈 사이로 뾰족한 ^ 피크가 내려옴)
    const hoodShape = `M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 Q 25 14 14 9 Q 5 5 0 -4 Q -6 6 -15 9 Q -28 13 -46 8 Z`;

    let eyes = '';
    if (expr === 'happy') {
      eyes = `
        <path d="M -21 4 Q -15 -4 -9 4" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M 9 4 Q 15 -4 21 4" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
      `;
    } else if (expr === 'sleep') {
      eyes = `
        <path d="M -21 5 Q -15 11 -9 5" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M 9 5 Q 15 11 21 5" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      `;
    } else if (expr === 'ignore') {
      eyes = `
        <line x1="-22" y1="2" x2="-9" y2="5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="-16" cy="6" rx="3.2" ry="4" fill="${INK}"/>
        <line x1="9" y1="5" x2="22" y2="2" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="14" cy="6" rx="3.2" ry="4" fill="${INK}"/>
      `;
    } else if (expr === 'play' || expr === 'eat') {
      eyes = `
        <ellipse cx="-15" cy="4" rx="5.2" ry="7.2" fill="${cat.eyeColor}"/>
        <circle cx="-13.5" cy="1.5" r="2" fill="#fff"/>
        <ellipse cx="15" cy="4" rx="5.2" ry="7.2" fill="${cat.eyeColor}"/>
        <circle cx="16.5" cy="1.5" r="2" fill="#fff"/>
      `;
    } else {
      // 원본 쿠키_그림.png의 세로로 동그란 까만 점눈
      eyes = `
        <g class="${staticPreview ? '' : 'cat-eyes-open'}">
          <ellipse cx="-15" cy="4" rx="4.2" ry="6.4" fill="${cat.eyeColor}"/>
          <ellipse cx="15" cy="4" rx="4.2" ry="6.4" fill="${cat.eyeColor}"/>
        </g>
      `;
    }

    const mouth =
      expr === 'eat'
        ? `<ellipse cx="0" cy="14" rx="6" ry="6.8" fill="#e07474" stroke="${INK}" stroke-width="3.2"/>`
        : `<path d="M -8 12 C -9 17 -3 19 0 13 C 3 19 9 17 8 11" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;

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

  // --- 7가지 자세별 손그림 SVG 생성 ---
  function buildCatSVG(cat, { pose = 'sit', expr = 'normal', level = 1, staticPreview = false } = {}) {
    if (staticPreview) {
      // 선택 화면 카드는 쿠키 원본 얼굴을 큼직하고 똑같이!
      return `
        <svg viewBox="-56 -54 112 94" aria-hidden="true">
          ${cookieHead(cat, 'normal', true)}
        </svg>
      `;
    }

    const fat = level >= 3 ? 4 : 0;

    if (pose === 'loaf') {
      // 식빵 굽기 자세: 둥근 빵처럼 웅크린 몸 + 앞발 쏙 숨김
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <!-- 뒤로 숨은 꼬리 -->
            <path class="cat-tail" d="M 164 134 Q 186 126 178 108" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 164 134 Q 186 126 178 108" fill="none" stroke="${cat.tailColor}" stroke-width="8" stroke-linecap="round"/>
            <!-- 식빵 몸통 -->
            <path d="M 42 138 C 36 102 68 78 118 78 C 166 78 182 104 176 138 C 172 156 48 156 42 138 Z"
              fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 크림색 밑배 -->
            <path d="M 52 146 Q 112 136 168 145 C 158 156 62 156 52 146 Z" fill="${cat.creamColor}"/>
            <!-- 쿠키 얼굴 -->
            <g transform="translate(86, 104) scale(0.96)">
              ${cookieHead(cat, expr === 'normal' ? 'sleep' : expr)}
            </g>
            <!-- 떠다니는 Zzz -->
            <text x="150" y="64" font-family="Jua, sans-serif" font-size="18" fill="${INK}" opacity="0.65">z</text>
            <text x="166" y="48" font-family="Jua, sans-serif" font-size="22" fill="${INK}" opacity="0.48">Z</text>
            ${crownMarkup(level, 86, 48)}
          </g>
        </svg>
      `;
    }

    if (pose === 'stretch') {
      // 기지개 자세: 앞발 쭉 뻗고 엉덩이는 하늘로 솟음!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <!-- 하늘로 바짝 선 꼬리 -->
            <path class="cat-tail" d="M 164 84 Q 178 44 162 28" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
            <path class="cat-tail" d="M 164 84 Q 178 44 162 28" fill="none" stroke="${cat.tailColor}" stroke-width="8.5" stroke-linecap="round"/>
            <!-- 뒷다리 -->
            <path d="M 152 100 L 160 150 Q 160 158 148 156 L 142 114 Z" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <!-- 쭉 늘어난 등 -->
            <path d="M 74 134 C 98 118 122 86 154 84 C 172 82 178 106 164 118 C 138 136 102 152 72 148 Z"
              fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 앞발 쭉 뻗음 -->
            <path d="M 76 138 L 32 148 C 24 150 24 160 34 160 L 82 152 Z"
              fill="${cat.pawColor}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <!-- 머리 (낮게 숙임) -->
            <g transform="translate(76, 114) rotate(-8) scale(0.84)">
              ${cookieHead(cat, expr)}
            </g>
            ${crownMarkup(level, 72, 62)}
          </g>
        </svg>
      `;
    }

    if (pose === 'belly') {
      // 배까기(뒤집어 뒹굴기) 자세!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <!-- 살랑 꼬리 -->
            <path class="cat-tail" d="M 176 128 Q 198 118 192 94" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 176 128 Q 198 118 192 94" fill="none" stroke="${cat.tailColor}" stroke-width="8" stroke-linecap="round"/>
            <!-- 하늘로 든 네 발 -->
            <ellipse cx="96" cy="94" rx="10" ry="15" transform="rotate(-14 96 94)" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="122" cy="91" rx="10" ry="14" transform="rotate(10 122 91)" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="152" cy="100" rx="11" ry="16" transform="rotate(24 152 100)" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <!-- 통통한 몸통 & 크림색 배 -->
            <ellipse cx="126" cy="128" rx="54" ry="28" fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5"/>
            <ellipse cx="126" cy="124" rx="40" ry="20" fill="${cat.creamColor}"/>
            <!-- 쿠키 머리 (살짝 갸우뚱) -->
            <g transform="translate(68, 114) rotate(-24) scale(0.86)">
              ${cookieHead(cat, expr === 'normal' ? 'happy' : expr)}
            </g>
            ${crownMarkup(level, 58, 62)}
          </g>
        </svg>
      `;
    }

    if (pose === 'jump') {
      // 폴짝 공중 우다다 자세!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <!-- 바닥 그림자 -->
            <ellipse cx="110" cy="164" rx="42" ry="7" fill="rgba(60,47,37,0.16)"/>
            <!-- 바람선 -->
            <line x1="28" y1="74" x2="46" y2="74" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
            <line x1="20" y1="90" x2="42" y2="90" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.3"/>
            <!-- 꼬리 -->
            <path class="cat-tail" d="M 152 88 Q 186 72 184 50" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 152 88 Q 186 72 184 50" fill="none" stroke="${cat.tailColor}" stroke-width="8" stroke-linecap="round"/>
            <!-- 뻗은 앞발/뒷발 -->
            <ellipse cx="64" cy="112" rx="18" ry="8" transform="rotate(-24 64 112)" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="152" cy="116" rx="18" ry="8" transform="rotate(28 152 116)" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <!-- 몸통 -->
            <ellipse cx="112" cy="96" rx="44" ry="26" transform="rotate(-10 112 96)" fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5"/>
            <ellipse cx="112" cy="102" rx="28" ry="14" transform="rotate(-10 112 102)" fill="${cat.creamColor}"/>
            <!-- 쿠키 머리 -->
            <g transform="translate(88, 66) rotate(-6) scale(0.88)">
              ${cookieHead(cat, expr === 'normal' ? 'play' : expr)}
            </g>
            ${crownMarkup(level, 84, 16)}
          </g>
        </svg>
      `;
    }

    if (pose === 'swat') {
      // 앞발 쭉 뻗어 물컵 밀기 자세!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <path class="cat-tail" d="M 64 134 Q 34 128 38 98" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
            <path class="cat-tail" d="M 64 134 Q 34 128 38 98" fill="none" stroke="${cat.tailColor}" stroke-width="8" stroke-linecap="round"/>
            <!-- 몸통 -->
            <path d="M 64 148 C 60 114 78 96 108 98 C 136 100 146 122 142 150 Z"
              fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <ellipse cx="104" cy="134" rx="22" ry="16" fill="${cat.creamColor}"/>
            <!-- 버티는 발 -->
            <ellipse cx="86" cy="154" rx="13" ry="8" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <ellipse cx="122" cy="154" rx="13" ry="8" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
            <!-- 뻗은 앞발(물컵 가격!) -->
            <path d="M 134 114 L 186 86 C 194 82 198 94 190 99 L 138 128 Z"
              fill="${cat.pawColor}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
            <!-- 쿠키 머리 (장난기 가득) -->
            <g transform="translate(106, 76) rotate(7) scale(0.92)">
              ${cookieHead(cat, expr === 'normal' ? 'ignore' : expr)}
            </g>
            ${crownMarkup(level, 110, 22)}
          </g>
        </svg>
      `;
    }

    if (pose === 'back') {
      // 등 돌리고 완벽하게 무시하는 자세!
      return `
        <svg viewBox="0 0 220 180" aria-hidden="true">
          <g class="cat-body-group">
            <!-- 뒤통수 + 등 -->
            <path d="M 70 150 C 66 112 80 90 110 90 C 140 90 154 112 150 150 Z"
              fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 꼬리 (중앙에서 살랑) -->
            <path class="cat-tail" d="M 110 148 Q 148 156 154 128" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
            <path class="cat-tail" d="M 110 148 Q 148 156 154 128" fill="none" stroke="${cat.tailColor}" stroke-width="8.5" stroke-linecap="round"/>
            <!-- 뒤통수 머리 (귀만 보임) -->
            <g transform="translate(110, 74) scale(0.96)">
              <path d="M -46 8 C -49 -6 -43 -18 -36 -27 L -29 -39 C -27 -41 -22 -39 -15 -29 Q 0 -31 15 -28 L 28 -44 C 31 -46 35 -42 39 -26 C 46 -14 50 -2 47 10 C 44 22 22 30 -3 30 C -28 30 -44 21 -46 8 Z"
                fill="${cat.topColor}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
            </g>
            <!-- 무시 말줄임표 -->
            <text x="156" y="54" font-family="Jua, sans-serif" font-size="24" fill="${INK}" opacity="0.6">…</text>
            ${crownMarkup(level, 110, 22)}
          </g>
        </svg>
      `;
    }

    // 기본: sit (앉아있기)
    return `
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <g class="cat-body-group">
          <!-- 꼬리 -->
          <path class="cat-tail" d="M 142 140 Q 178 134 174 102 Q 172 90 162 96"
            fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path class="cat-tail" d="M 142 140 Q 178 134 174 102 Q 172 90 162 96"
            fill="none" stroke="${cat.tailColor}" stroke-width="8.5" stroke-linecap="round"/>
          <!-- 몸통 -->
          <ellipse cx="110" cy="134" rx="${42 + fat}" ry="${32 + fat * 0.6}" fill="${cat.bodyTop}" stroke="${INK}" stroke-width="4.5"/>
          <ellipse cx="110" cy="136" rx="${24 + fat * 0.5}" ry="${20 + fat * 0.4}" fill="${cat.creamColor}"/>
          <!-- 앞발 -->
          <ellipse cx="90" cy="156" rx="13" ry="8" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="130" cy="156" rx="13" ry="8" fill="${cat.pawColor}" stroke="${INK}" stroke-width="4"/>
          <!-- 쿠키 얼굴 (원본 손그림 그대로!) -->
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
        playTone(330, 230, 0.08, 'square', 0.03, 0.22);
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
      if (el.toast.matches(':popover-open')) {
        el.toast.hidePopover();
      }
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

  function spawnFX(symbols, count = 4) {
    for (let i = 0; i < count; i += 1) {
      const node = document.createElement('span');
      node.className = 'fx-item';
      node.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const left = 34 + Math.random() * 32;
      const top = 42 + Math.random() * 24;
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

  function showScreen(mode) {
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

  // --- 액션들 ---
  function actFeed() {
    state.full = clamp(state.full + 22, 0, 100);
    state.mood = clamp(state.mood + 8, 0, 100);
    state.derp = clamp(state.derp + 4, 0, 999);
    gainExp(18);
    sfx('eat');
    spawnFX(['🐟', '✨', '😋'], 4);
    const lines = [
      '음... 나쁘지 않군. 한 개 더 뜯어와.',
      '츄르의 민족으로서 합격점을 주겠다.',
      '냠냠... (다 먹고 바로 안 친한 척함)',
    ];
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}에게 츄르를 바쳤습니다. 배부름 +22`);
    setCatPose('sit', { expr: 'eat', animClass: 'state-eat', tempMs: 1200 });
    renderStats();
    saveState();
  }

  function actPet() {
    state.mood = clamp(state.mood + 14, 0, 100);
    state.ignore = clamp(state.ignore - 6, 0, 100);
    state.derp = clamp(state.derp + 3, 0, 999);
    gainExp(14);
    sfx('purr');
    spawnFX(['💗', '💕', '✨'], 4);
    const rollBelly = Math.random() < 0.65;
    const lines = rollBelly
      ? ['골골골... 배까지 보여줬다. 영광으로 알아라.', '거기 배... 딱 2초만 더 허락한다.']
      : ['골골골... 딱 3초만 더 허락한다.', '귀찮지만 네 손이 따뜻하긴 하네.'];
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}을(를) 쓰다듬었습니다. 기분 +14`);
    setCatPose(rollBelly ? 'belly' : 'sit', {
      expr: 'happy',
      animClass: rollBelly ? 'state-belly' : 'state-happy',
      tempMs: rollBelly ? 0 : 1100,
    });
    renderStats();
    saveState();
  }

  function actPlay() {
    state.mood = clamp(state.mood + 18, 0, 100);
    state.full = clamp(state.full - 7, 0, 100);
    state.derp = clamp(state.derp + 9, 0, 999);
    gainExp(20);
    sfx('play');
    spawnFX(['🔴', '💨', '⭐'], 4);
    el.laserDot.classList.remove('active');
    void el.laserDot.offsetWidth;
    el.laserDot.classList.add('active');
    const lines = [
      '저 빨간 점! 오늘 꼭 체포한다!',
      '잡았다!! ...어? 왜 아무것도 없지?',
      '집사야 저 빨간 벌레 어디서 났냐!',
    ];
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}이(가) 허공으로 폴짝 뛰었습니다!`);
    setCatPose('jump', { expr: 'play', animClass: 'state-jump' });
    renderStats();
    saveState();
  }

  function actSleep() {
    state.mood = clamp(state.mood + 10, 0, 100);
    state.full = clamp(state.full - 4, 0, 100);
    state.derp = clamp(state.derp + 6, 0, 999);
    gainExp(15);
    sfx('purr');
    spawnFX(['💤', '🍞', '✨'], 3);
    const lines = [
      '완벽한 식빵 굽는 중... 말 걸지 마라.',
      '꿈속에서 참치캔 400개를 따고 있다...',
      '노릇노릇... (앞발 완벽 수납 완료)',
    ];
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}이(가) 노릇한 식빵을 굽기 시작했습니다.`);
    setCatPose('loaf', { expr: 'sleep', animClass: 'state-sleep' });
    renderStats();
    saveState();
  }

  function actCall() {
    const ignored = Math.random() < 0.52;
    if (ignored) {
      state.ignore = clamp(state.ignore + 14, 0, 100);
      state.derp = clamp(state.derp + 7, 0, 999);
      gainExp(12);
      sfx('ignore');
      spawnFX(['💢', '…', '🙄'], 3);
      say(
        `(${state.catName}: 들었지만 등 돌릴 거다.)`,
        `완벽하게 등 돌리고 무시당했습니다! 무시력 +14`
      );
      setCatPose('back', { animClass: 'state-back' });
    } else {
      state.mood = clamp(state.mood + 12, 0, 100);
      state.ignore = clamp(state.ignore - 10, 0, 100);
      gainExp(16);
      sfx('meow');
      spawnFX(['🎵', '💗', '✨'], 3);
      say(
        `왜 불렀냐옹? (기지개 켜면서 대답함)`,
        `기적적으로 ${state.catName}이(가) 기지개를 켜며 대답했습니다!`
      );
      setCatPose('stretch', { expr: 'happy', animClass: 'state-stretch' });
    }
    renderStats();
    saveState();
  }

  function actCup() {
    if (cupBusy) return;
    cupBusy = true;
    state.cupsBroken += 1;
    state.mood = clamp(state.mood + 16, 0, 100);
    state.derp = clamp(state.derp + 15, 0, 999);
    state.ignore = clamp(state.ignore + 8, 0, 100);
    gainExp(24);
    sfx('cup');
    spawnFX(['💧', '💥', '😈'], 5);
    setCatPose('swat', { expr: 'ignore', animClass: 'state-swat', tempMs: 1100 });

    el.tableCup.classList.remove('falling');
    void el.tableCup.offsetWidth;
    el.tableCup.classList.add('falling');

    const lines = [
      '중력이 잘 작동하는지 확인해 봤다.',
      '눈 마주친 채로 툭. ...기분 최고.',
      '어이쿠, 내 앞발이 멋대로 움직였네.',
    ];
    say(
      lines[Math.floor(Math.random() * lines.length)],
      `쨍그랑! 물컵을 밀어뜨렸습니다. (누적 ${state.cupsBroken}개)`
    );
    renderStats();
    saveState();

    setTimeout(() => {
      el.tableCup.classList.remove('falling');
      cupBusy = false;
    }, 1350);
  }

  // --- 자세 칩 직접 클릭 ---
  el.poseButtons.addEventListener('click', (e) => {
    const chip = e.target.closest('.pose-chip');
    if (!chip) return;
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

  // --- 공유 ---
  async function handleShare() {
    const shareUrl = location.href.startsWith('http')
      ? location.href
      : 'https://jamjamjal25-beep.github.io/fish/';
    const shareText = state.started
      ? `나 지금 쓸데없는 고양이 [${state.catName}](Lv.${state.level}) 키우는 중! 벌써 물컵 ${state.cupsBroken}개 깼어... 너도 키워봐 🐾`
      : '귀여운 쿠키와 친구들을 키우는 쓸데없는 고양이 게임! 같이 해볼래? 🐾';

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
    const picked = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    el.catNameInput.value = picked;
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
  el.catButton.addEventListener('click', actPet);
  el.btnFeed.addEventListener('click', actFeed);
  el.btnPet.addEventListener('click', actPet);
  el.btnPlay.addEventListener('click', actPlay);
  el.btnSleep.addEventListener('click', actSleep);
  el.btnCall.addEventListener('click', actCall);
  el.btnCup.addEventListener('click', actCup);

  setInterval(() => {
    if (!state.started || el.playScreen.hidden) return;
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
