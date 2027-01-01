(() => {
  const STORAGE_KEY = 'useless_cat_game_v1';

  const CATS = [
    {
      id: 'cheese',
      name: '치즈',
      tagline: '새벽 4시에 배고프다고 우는 전문가',
      fur: '#f5b36b',
      furDark: '#df8c3d',
      belly: '#fff1dd',
      earInner: '#f4a8a8',
      nose: '#d97a7a',
      eyeColor: '#3a2c22',
      pattern: 'tabby',
      defaultNames: ['치즈', '호박', '감귤', '식빵', '노랑이'],
    },
    {
      id: 'black',
      name: '깜이',
      tagline: '어둠 속에서 눈만 떠서 놀라게 함',
      fur: '#3d3942',
      furDark: '#262329',
      belly: '#57515e',
      earInner: '#b57b88',
      nose: '#7f6973',
      eyeColor: '#f5d259',
      pattern: 'tuxedo',
      defaultNames: ['깜이', '연탄', '김밥', '그림자', '짜장'],
    },
    {
      id: 'white',
      name: '말랑이',
      tagline: '아무것도 안 하고 식빵만 굽는 명장',
      fur: '#fffaf2',
      furDark: '#e9dfd0',
      belly: '#ffffff',
      earInner: '#f6bcc4',
      nose: '#ea9aa4',
      eyeColor: '#4c5f70',
      pattern: 'solid',
      defaultNames: ['말랑이', '백설기', '두부', '솜사탕', '찹쌀'],
    },
    {
      id: 'calico',
      name: '삼색이',
      tagline: '집사 무시하기 레벨 만렙 보유',
      fur: '#fff6ea',
      furDark: '#d98c53',
      belly: '#ffffff',
      earInner: '#f4b2b7',
      nose: '#df8d95',
      eyeColor: '#3d2f24',
      pattern: 'calico',
      defaultNames: ['삼색이', '얼룩', '인절미', '모찌', '대장'],
    },
  ];

  const STAGES = [
    { level: 1, title: '아기 냥이 (하찮음 싹트는 중)' },
    { level: 2, title: '쪼꼬미 냥이 (물컵 탐지 능력 획득)' },
    { level: 3, title: '빵실 냥이 (식빵 장인 자격증 보유)' },
    { level: 4, title: '대왕 식빵 냥이 (집사 무시 전문가)' },
    { level: 5, title: '우주 최강 쓸모없는 신(神) 냥이' },
  ];

  const IDLE_THOUGHTS = [
    '집사야, 거기 있는 거 안다. 근데 안 갈 거다.',
    '방금 공기를 3분째 뚫어져라 쳐다봤다.',
    '나는 왜 이렇게 귀여울까? 과학적으로 미스터리다.',
    '오늘 할 일: 숨 쉬기, 하품하기, 물컵 보기.',
    '손에 츄르 없으면 말 걸지 마라.',
    '네가 열심히 일하는 동안 난 뱃살을 접었다.',
    '딱 1초만 더 쳐다보면 도망갈 거다.',
    '방금 심오한 생각을 했다. ...까먹었다.',
  ];

  const RANDOM_NAMES = [
    '감자', '춘식', '두부', '호두', '김춘배', '만두',
    '대왕님', '고구마', '쪼꼬', '보리', '나비', '젤리',
    '쌀떡', '단무지', '우동', '봉지', '어묵', '팥빵',
  ];

  const DEFAULT_STATE = {
    started: false,
    catId: 'cheese',
    catName: '치즈',
    level: 1,
    exp: 0,
    full: 75,
    mood: 70,
    derp: 12,
    ignore: 35,
    cupsBroken: 0,
    soundOn: true,
    lastQuote: '집사야, 눈 마주쳤으니까 밥 줘.',
    lastLog: '아무것도 안 했는데도 이미 귀여움이 초과되었습니다.',
  };

  let state = loadState();
  let selectedCatId = state.catId;
  let audioCtx = null;
  let animTimer = null;
  let toastTimer = null;
  let cupBusy = false;

  // DOM 참조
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

  // --- 저장 / 불러오기 ---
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
      // ignore storage errors
    }
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function getCat(id) {
    return CATS.find((c) => c.id === id) || CATS[0];
  }

  // --- 고양이 SVG 생성 ---
  function buildCatSVG(cat, { expr = 'normal', level = 1, staticPreview = false } = {}) {
    const isChubby = level >= 3;
    const bodyRx = isChubby ? 50 : 44;
    const bodyRy = isChubby ? 42 : 38;

    let patternHead = '';
    let patternBody = '';

    if (cat.pattern === 'tabby') {
      patternHead = `
        <path d="M88 53 Q100 62 112 53" stroke="${cat.furDark}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M93 50 Q100 56 107 50" stroke="${cat.furDark}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M62 79 L72 80 M63 87 L73 86 M138 79 L128 80 M137 87 L127 86" stroke="${cat.furDark}" stroke-width="3.2" stroke-linecap="round"/>
      `;
      patternBody = `
        <ellipse cx="100" cy="138" rx="${bodyRx * 0.52}" ry="${bodyRy * 0.52}" fill="${cat.belly}"/>
        <path d="M68 124 L80 128 M132 124 L120 128" stroke="${cat.furDark}" stroke-width="4" stroke-linecap="round"/>
      `;
    } else if (cat.pattern === 'tuxedo') {
      patternBody = `
        <ellipse cx="100" cy="134" rx="20" ry="26" fill="#fffaf2"/>
      `;
      patternHead = `
        <path d="M92 91 Q100 84 108 91 Q100 100 92 91 Z" fill="#fffaf2" opacity="0.85"/>
      `;
    } else if (cat.pattern === 'calico') {
      patternHead = `
        <ellipse cx="73" cy="64" rx="18" ry="16" fill="#df8c3d"/>
        <ellipse cx="128" cy="68" rx="16" ry="14" fill="#3e3632"/>
      `;
      patternBody = `
        <ellipse cx="100" cy="138" rx="${bodyRx * 0.5}" ry="${bodyRy * 0.5}" fill="${cat.belly}"/>
        <ellipse cx="126" cy="128" rx="16" ry="15" fill="#df8c3d"/>
        <ellipse cx="74" cy="140" rx="13" ry="12" fill="#3e3632"/>
      `;
    } else {
      patternBody = `
        <ellipse cx="100" cy="138" rx="${bodyRx * 0.5}" ry="${bodyRy * 0.5}" fill="${cat.belly}"/>
      `;
    }

    let eyesMarkup = '';
    if (expr === 'happy') {
      eyesMarkup = `
        <path d="M77 83 Q84 74 91 83" stroke="${cat.eyeColor}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M109 83 Q116 74 123 83" stroke="${cat.eyeColor}" stroke-width="4" stroke-linecap="round" fill="none"/>
      `;
    } else if (expr === 'sleep') {
      eyesMarkup = `
        <path d="M77 84 Q84 90 91 84" stroke="${cat.eyeColor}" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        <path d="M109 84 Q116 90 123 84" stroke="${cat.eyeColor}" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expr === 'ignore') {
      eyesMarkup = `
        <line x1="76" y1="81" x2="91" y2="83" stroke="${cat.eyeColor}" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="81" cy="84" r="3" fill="${cat.eyeColor}"/>
        <line x1="109" y1="83" x2="124" y2="81" stroke="${cat.eyeColor}" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="114" cy="84" r="3" fill="${cat.eyeColor}"/>
      `;
    } else if (expr === 'play' || expr === 'eat') {
      eyesMarkup = `
        <circle cx="84" cy="82" r="7" fill="${cat.eyeColor}"/>
        <circle cx="86" cy="79.5" r="2.4" fill="#fff"/>
        <circle cx="116" cy="82" r="7" fill="${cat.eyeColor}"/>
        <circle cx="118" cy="79.5" r="2.4" fill="#fff"/>
      `;
    } else {
      eyesMarkup = `
        <g class="${staticPreview ? '' : 'cat-eyes-open'}">
          <circle cx="84" cy="82" r="5.6" fill="${cat.eyeColor}"/>
          <circle cx="86" cy="80" r="1.8" fill="#fff"/>
          <circle cx="116" cy="82" r="5.6" fill="${cat.eyeColor}"/>
          <circle cx="118" cy="80" r="1.8" fill="#fff"/>
        </g>
      `;
    }

    const mouthMarkup =
      expr === 'eat'
        ? `<ellipse cx="100" cy="96" rx="5.5" ry="6.2" fill="#d97070"/>`
        : `<path d="M92 94 Q96 99 100 94 Q104 99 108 94" stroke="#4f3e32" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;

    const crownMarkup =
      !staticPreview && level >= 5
        ? `
          <g class="cat-crown">
            <path d="M80 42 L86 24 L100 35 L114 24 L120 42 Z" fill="#f7c948" stroke="#c8941e" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="86" cy="23" r="2.5" fill="#ff7676"/>
            <circle cx="100" cy="33" r="2.5" fill="#70b5ff"/>
            <circle cx="114" cy="23" r="2.5" fill="#ff7676"/>
          </g>
        `
        : !staticPreview && level >= 4
        ? `
          <g class="cat-crown">
            <ellipse cx="100" cy="28" rx="18" ry="5" fill="none" stroke="#f2be42" stroke-width="3.5"/>
          </g>
        `
        : '';

    const blushOpacity = expr === 'happy' || expr === 'eat' ? 0.65 : 0.34;
    const earStroke = cat.pattern === 'solid' ? '#d9ccba' : '#4a3a2e';

    return `
      <svg viewBox="0 0 200 180" aria-hidden="true">
        <g class="${staticPreview ? '' : 'cat-body-group'}">
          <!-- 꼬리 -->
          <path class="${staticPreview ? '' : 'cat-tail'}"
            d="M135 142 Q168 136 164 106 Q162 96 153 101"
            fill="none" stroke="${cat.fur}" stroke-width="14" stroke-linecap="round"/>
          <path class="${staticPreview ? '' : 'cat-tail'}"
            d="M135 142 Q168 136 164 106 Q162 96 153 101"
            fill="none" stroke="${earStroke}" stroke-width="2.5" stroke-linecap="round" opacity="0.28"/>

          <!-- 몸통 -->
          <ellipse cx="100" cy="134" rx="${bodyRx}" ry="${bodyRy}" fill="${cat.fur}" stroke="${earStroke}" stroke-width="2.8"/>
          ${patternBody}

          <!-- 앞발 -->
          <ellipse cx="82" cy="160" rx="12" ry="8" fill="${cat.fur}" stroke="${earStroke}" stroke-width="2.5"/>
          <ellipse cx="118" cy="160" rx="12" ry="8" fill="${cat.fur}" stroke="${earStroke}" stroke-width="2.5"/>

          <!-- 귀 -->
          <path d="M63 72 L58 38 L88 54 Z" fill="${cat.pattern === 'calico' ? '#df8c3d' : cat.fur}" stroke="${earStroke}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M67 64 L64 46 L81 55 Z" fill="${cat.earInner}"/>
          <path d="M137 72 L142 38 L112 54 Z" fill="${cat.pattern === 'calico' ? '#3e3632' : cat.fur}" stroke="${earStroke}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M133 64 L136 46 L119 55 Z" fill="${cat.earInner}"/>

          <!-- 얼굴 -->
          <ellipse cx="100" cy="82" rx="43" ry="34" fill="${cat.fur}" stroke="${earStroke}" stroke-width="2.8"/>
          ${patternHead}

          <!-- 볼터치 -->
          <ellipse cx="69" cy="91" rx="8" ry="4.5" fill="#f29aa2" opacity="${blushOpacity}"/>
          <ellipse cx="131" cy="91" rx="8" ry="4.5" fill="#f29aa2" opacity="${blushOpacity}"/>

          <!-- 눈 -->
          ${eyesMarkup}

          <!-- 코 & 입 -->
          <path d="M95 89 L105 89 L100 94 Z" fill="${cat.nose}"/>
          ${mouthMarkup}

          <!-- 수염 -->
          <g stroke="#4f3e32" stroke-width="1.8" stroke-linecap="round" opacity="0.5">
            <line x1="56" y1="84" x2="40" y2="81"/>
            <line x1="56" y1="90" x2="41" y2="92"/>
            <line x1="144" y1="84" x2="160" y2="81"/>
            <line x1="144" y1="90" x2="159" y2="92"/>
          </g>

          ${crownMarkup}
        </g>
      </svg>
    `;
  }

  // --- 효과음 (Web Audio API) ---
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

  // --- 토스트 (popover="manual") ---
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

  // --- 파티클 ---
  function spawnFX(symbols, count = 4) {
    for (let i = 0; i < count; i += 1) {
      const node = document.createElement('span');
      node.className = 'fx-item';
      node.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const left = 36 + Math.random() * 28;
      const top = 44 + Math.random() * 22;
      const drift = (Math.random() - 0.5) * 76;
      node.style.left = `${left}%`;
      node.style.top = `${top}%`;
      node.style.setProperty('--drift', `${drift}px`);
      node.style.animationDelay = `${i * 0.08}s`;
      el.fxLayer.appendChild(node);
      setTimeout(() => node.remove(), 1400);
    }
  }

  // --- 고양이 표정/애니메이션 적용 ---
  function setCatExpression(expr, stateClass = '', revertMs = 1500) {
    const cat = getCat(state.catId);
    el.catStageSvg.innerHTML = buildCatSVG(cat, { expr, level: state.level });
    el.catStageSvg.className = 'cat-svg-holder';
    if (stateClass) {
      // reflow로 연속 클릭 시 애니메이션 재시작
      void el.catStageSvg.offsetWidth;
      el.catStageSvg.classList.add(stateClass);
    }
    clearTimeout(animTimer);
    if (revertMs > 0) {
      animTimer = setTimeout(() => {
        el.catStageSvg.className = 'cat-svg-holder';
        el.catStageSvg.innerHTML = buildCatSVG(cat, { expr: 'normal', level: state.level });
      }, revertMs);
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

  // --- 렌더링 ---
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
      setCatExpression('normal', '', 0);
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
    setCatExpression('eat', 'state-eat', 1200);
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
    const lines = [
      '골골골... 딱 3초만 더 허락한다.',
      '거기 턱 밑... 오... 그래, 계속 해라.',
      '귀찮지만 네 손이 따뜻하긴 하네.',
      '쓰다듬는 건 좋지만 물릴 각오는 해라.',
    ];
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}을(를) 쓰다듬었습니다. 기분 +14`);
    setCatExpression('happy', 'state-happy', 1100);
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
    say(lines[Math.floor(Math.random() * lines.length)], `${state.catName}이(가) 허공을 향해 전력 질주했습니다.`);
    setCatExpression('play', 'state-play', 1400);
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
    setCatExpression('sleep', 'state-sleep', 2200);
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
        `(${state.catName}: 들었지만 안 갈 거다.)`,
        `귀만 쫑긋하고 완벽하게 무시당했습니다! 무시력 +14`
      );
      setCatExpression('ignore', 'state-ignore', 1300);
    } else {
      state.mood = clamp(state.mood + 12, 0, 100);
      state.ignore = clamp(state.ignore - 10, 0, 100);
      gainExp(16);
      sfx('meow');
      spawnFX(['🎵', '💗', '✨'], 3);
      say(
        `왜 불렀냐옹? (혹시 간식?)`,
        `기적적으로 ${state.catName}이(가) 대답했습니다!`
      );
      setCatExpression('happy', 'state-happy', 1100);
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
    setCatExpression('ignore', 'state-swat', 1100);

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

  // --- 공유하기 ---
  async function handleShare() {
    const shareUrl = location.href.startsWith('http')
      ? location.href
      : 'https://jamjamjal25-beep.github.io/fish/';
    const shareText = state.started
      ? `나 지금 쓸데없는 고양이 [${state.catName}](Lv.${state.level}) 키우는 중! 벌써 물컵 ${state.cupsBroken}개 깼어... 너도 키워봐 🐾`
      : '아무짝에도 쓸모없지만 너무 귀여운 고양이 키우기 게임! 같이 해볼래? 🐾';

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

  // --- 이벤트 연결 ---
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

  // light-dismiss fallback for browsers without <dialog closedby>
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

  // 가벼운 자동 흐름 (절대 죽지 않음!)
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

  // 초기 화면
  renderSelectionCards();
  renderStats();
  showScreen(state.started ? 'play' : 'select');
})();
