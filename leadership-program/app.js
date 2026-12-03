/* ==========================================================================
   METAPHORA — Virtual Booklet Controller (KA / EN + Light/Dark + Typewriter)
   ========================================================================== */
(() => {
  const pages = Array.from(document.querySelectorAll('.page'));
  const totalPages = pages.length;
  const bookletEl = document.getElementById('booklet');
  const tocListEl = document.getElementById('tocList');
  const tocDrawer = document.getElementById('tocDrawer');
  const tocBackdrop = document.getElementById('tocBackdrop');
  const tocTitle = document.getElementById('tocTitle');
  const pageCounter = document.getElementById('pageCounter');
  const progressFill = document.getElementById('progressFill');

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sidePrevBtn = document.getElementById('sidePrevBtn');
  const sideNextBtn = document.getElementById('sideNextBtn');
  const modeToggleBtn = document.getElementById('modeToggleBtn');
  const modeIconScroll = document.getElementById('modeIconScroll');
  const modeIconBooklet = document.getElementById('modeIconBooklet');
  const modeToggleLabel = document.getElementById('modeToggleLabel');
  const langToggleBtn = document.getElementById('langToggleBtn');
  const langToggleLabel = document.getElementById('langToggleLabel');
  const spreadToggleBtn = document.getElementById('spreadToggleBtn');
  const spreadToggleLabel = document.getElementById('spreadToggleLabel');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIconSun = document.getElementById('themeIconSun');
  const themeIconMoon = document.getElementById('themeIconMoon');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIconOn = document.getElementById('soundIconOn');
  const soundIconOff = document.getElementById('soundIconOff');
  const soundToggleLabel = document.getElementById('soundToggleLabel');
  const tocOpenBtn = document.getElementById('tocOpenBtn');
  const tocOpenLabel = document.getElementById('tocOpenLabel');
  const tocCloseBtn = document.getElementById('tocCloseBtn');
  const brandHomeBtn = document.getElementById('brandHomeBtn');
  const replaySealBtn = document.getElementById('replaySealBtn');
  const restartBtn = document.getElementById('restartBtn');
  const sealOverlay = document.getElementById('sealOverlay');
  const envelopeScene = document.getElementById('envelopeScene');
  const envelopeStage = document.getElementById('envelopeStage');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const envHint = document.getElementById('envHint');
  const envFlyerKa = document.getElementById('envFlyerKa');

  const replaySealLabel = replaySealBtn ? replaySealBtn.querySelector('span') : null;
  let currentPage = 1;
  let mode = 'booklet'; // 'booklet' | 'scroll'
  let spreadMode = false;
  let isLightTheme = false;
  let currentLang = 'ka'; // 'ka' | 'en'
  let soundEnabled = true;
  let sharedAudioCtx = null;
  let isSealed = !!sealOverlay;
  let sealOpening = false;

  /* ========================================================================
     Full Executive English Translation Dictionary (All 14 Pages)
     ======================================================================== */
  const EN_TEXT = {
    'p1.sub_title': 'Executive Edition · Tbilisi',
    'p1.subtitle': 'From Self-Discovery to the Development<br />of People and Organizations',

    'p2.eyebrow': 'Program Concept',
    'p2.title': 'Leadership Begins From<br />Your Inner Core.',
    'p2.lead': 'Leadership is far more than a title, a status, or the authority to make decisions.',
    'p2.b1': 'Behind every leader stands a human being — shaped by personal experience, values, beliefs, emotions, patterns of thought, and often unconscious behavioral mechanisms.',
    'p2.b2': 'It is this inner world that determines how a leader makes decisions, connects with people, responds to crisis, and shapes the environment for those around them.',
    'p2.b3': '<strong>THE HUMAN DIMENSION OF LEADERSHIP</strong> is an intensive development program for those who wish to begin the next stage of their leadership through deeper self-understanding.',
    'p2.b4': 'This is not merely a course in managerial skills. It is an intellectual, psychological, and personal development journey that empowers individuals to think more deeply, know themselves more clearly, broaden their perspective, and exercise their influence consciously.',

    'p3.eyebrow': 'Core Philosophy',
    'p3.sub': 'Beyond Title and Status',
    'p3.b1': 'Who is the person behind the title and professional status? What drives their decisions? What governs their reactions? How does personal experience shape their relationships? Where lie their greatest strengths — and what remains unseen?',
    'p3.quote': 'A leader cannot cultivate a growth-oriented environment without first being ready to evolve from within.',
    'p3.b2': 'Self-awareness is more than listing strengths and weaknesses. It is a conscious understanding of one’s own thinking, emotions, values, and behavioral patterns.',

    'p4.eyebrow': 'Program Objective',
    'p4.sub_ka': 'Personal &amp; Professional Growth',
    'p4.intro': 'The program empowers participants to step into a new dimension of personal and professional growth — becoming not only more effective executives, but more self-aware, intellectually agile, confident, emotionally mature, and inwardly resilient individuals.',
    'p4.kicker': 'The program cultivates:',
    'p4.l1': 'Critical, analytical, and strategic thinking;',
    'p4.l2': 'Clear awareness of personal capacities and blind spots;',
    'p4.l3': 'Emotional intelligence and inner resilience;',
    'p4.l4': 'Deeper understanding of human behavior and motivation;',
    'p4.l5': 'Grounded, deliberate decision-making in complex situations;',
    'p4.l6': 'Conscious and responsible use of personal influence;',
    'p4.l7': 'The ability to foster the growth of people and organizations.',

    'p5.eyebrow': 'Target Audience',
    'p5.intro': 'Designed for professionals who already carry leadership experience and responsibility, and are ready for even greater responsibility.',
    'p5.l1': 'Company founders and business owners;',
    'p5.l2': 'CEOs and managing directors;',
    'p5.l3': 'Board members and senior advisors;',
    'p5.l4': 'Senior and mid-level executives;',
    'p5.l5': 'Department heads and team leaders;',
    'p5.l6': 'HR directors and organizational development leaders;',
    'p5.l7': 'Entrepreneurs and business development leaders.',
    'p5.callout': 'Especially crafted for leaders who have already achieved professional success, yet recognize that the next stage of growth requires more than acquiring new technical knowledge.',

    'p6.eyebrow': 'Core Pillars',
    'p6.c1_t': 'Self-Awareness',
    'p6.c1_d': 'Deepening self-knowledge and gaining clarity over personal traits, core values, motives, and behavioral patterns.',
    'p6.c2_t': 'Intellectual Growth',
    'p6.c2_d': 'Sharpening critical, analytical, and strategic thinking, cognitive agility, and the capacity to see multiple perspectives.',
    'p6.c3_t': 'Emotional Intelligence',
    'p6.c3_d': 'Recognizing and regulating emotions, strengthening inner stability, psychological flexibility, and composure under pressure.',
    'p6.c4_t': 'Confidence &amp; Inner Strength',
    'p6.c4_d': 'Cultivating grounded confidence, standing by one’s convictions, harnessing personal resources, and owning responsibility.',
    'p6.c5_t': 'Human Relations &amp; Influence',
    'p6.c5_d': 'Understanding human psychology, building authentic trust, navigating complex relationships, and communicating with impact.',
    'p6.c6_t': 'Organizational Development',
    'p6.c6_d': 'Developing high-trust teams, shaping healthy organizational culture, and creating spaces where people take ownership and initiative.',

    'p7.eyebrow': 'Program Architecture',
    'p7.p1_sub': 'The Inner Leader',
    'p7.p1_desc': 'The first module explores the leader’s inner landscape: self-awareness, personal patterns, emotions, cognition, decision-making, and inner resources.',
    'p7.p1_meta': '6 Sessions',
    'p7.p2_sub': 'The Human Side of Leadership',
    'p7.p2_desc': 'The second module focuses on human psychology, group dynamics, relationships, influence, organizational culture, and the responsibility of leadership.',
    'p7.p2_meta': '6 Sessions',
    'p7.banner': '12 Intensive Sessions &nbsp;·&nbsp; 36 Hours Total',

    'p8.eyebrow': 'Methodology',
    'p8.intro': 'This program goes far beyond lectures and theory. Its defining value is experiential learning — participants examine themselves, observe their own behavior, test assumptions, engage in group dynamics, and practice new ways of leading.',
    'p8.l1': 'Psychological and psychotherapeutic methods for self-discovery;',
    'p8.l2': 'Art-therapeutic and creative techniques;',
    'p8.l3': 'Elements of psychodrama;',
    'p8.l4': 'Executive coaching instruments;',
    'p8.l5': 'Metaphorical and narrative practices;',
    'p8.l6': 'Group work and peer-level executive dialogue;',
    'p8.l7': 'Real business cases and simulations;',
    'p8.l8': 'Structured individual reflection.',
    'p8.disclaimer': 'All applied methods serve personal and leadership development and do not constitute clinical psychotherapy.',

    'p9.eyebrow': 'Signature Components',
    'p9.c1_sub': 'Your Leadership Mirror',
    'p9.c1': 'A clear understanding of your leadership style, core strengths, growth edges, and real impact on others.',
    'p9.c2_sub': 'Executive Dilemmas in Action',
    'p9.c2': 'Exploring real-world executive dilemmas and reframing challenges from multiple strategic and human angles.',
    'p9.c3': 'Clarifying and structuring your personal priorities for sustained leadership development.',
    'p9.c4_sub': 'Guiding Principles &amp; Vision',
    'p9.c4': 'Articulating your own leadership values, guiding principles, and long-term personal vision.',

    'p10.eyebrow': 'Program Intensity',
    'p10.sub_ka': 'Challenge as an Opportunity for Growth',
    'p10.lead': 'This program is not for those simply seeking another certificate.',
    'p10.b1': '<strong>THE HUMAN DIMENSION OF LEADERSHIP</strong> calls for genuine commitment, time, focus, intellectual engagement, and honest work with oneself.',
    'p10.b2': 'Participants will question established assumptions, analyze complex dilemmas, listen deeply to contrasting viewpoints, and translate insights directly into their professional environments.',
    'p10.b3': 'The program is grounded in strict confidentiality, mutual respect, and the protection of personal boundaries.',
    'p10.b4': 'No one receives pre-packaged answers to every question here. Instead, participants learn to ask deep, meaningful questions, see broader possibilities, and make truly conscious decisions.',

    'p11.eyebrow': 'Program Authors',
    'p11.name_sub': 'Program Co-Author &amp; Lead Facilitator',
    'p11.roles': 'Master of Business Administration (MBA), Internationally Accredited Psychotherapist, Corporate Trainer, and Motivational Speaker.',
    'p11.b1': 'President of the Positive Psychotherapy Association of Georgia, Director of IDC — Official Center of the Wiesbaden Academy of Psychotherapy, and Co-founder of Metaphora, a space for personal and organizational development.',
    'p11.b2': 'Lecturer at the University of Georgia; lead instructor of the course “The Psychology of Achieving Success.”',
    'p11.b3': 'Author of certificate programs in conscious leadership, unconscious management, and organizational psychology.',

    'p11b.eyebrow': 'Program Authors',
    'p11b.name_sub': 'Program Co-Author &amp; Lead Facilitator',
    'p11b.roles': 'Personal &amp; Organizational Development Trainer · Facilitator · Coach &amp; Learning Experience Designer',
    'p11b.b1': 'Graduate of Florida Gulf Coast University (USA) in Sociology and Gender Studies.',
    'p11b.b2': 'Member of the Europe Region Committee of the World Association of Girl Guides and Girl Scouts (WAGGGS).',
    'p11b.b3': 'Co-founder of Metaphora, a multifunctional space for personal and organizational development.',
    'p11b.b4': 'Author of handbooks and original educational programs in the field of non-formal education.',

    'p12.eyebrow': 'Program Information',
    'p12.k1': 'Format',
    'p12.k2': 'Duration',
    'p12.v2': '12 Sessions',
    'p12.k3': 'Total Hours',
    'p12.v3': '36 Hours',
    'p12.k4': 'Schedule',
    'p12.v4': 'Once per week<span class="detail-sub">3 hours per session</span>',
    'p12.k5': 'Location',
    'p12.v5': 'Metaphora, Tbilisi',
    'p12.k6': 'Investment',
    'p12.v6': '2,950 GEL',
    'p12.k7': 'Admission',
    'p12.v7': 'Application &amp; Personal Interview',
    'p12.lim_k': 'Limited Seats',
    'p12.lim_d': 'The cohort is carefully curated through individual applications and a personal interview with the program author.',

    'p13.sub_ka': 'True leadership begins with knowing yourself',
    'p13.b1': 'Perhaps you already know how to run a business, make strategic decisions, build plans, and deliver results.',
    'p13.q': 'Yet how well do you truly know the person doing all of it?<br />How clearly do you understand what shapes your reactions, choices, relationships, and influence?',
    'p13.b2': 'Leadership does not end when you master managing others. That is precisely where the deeper journey begins: getting to know and developing yourself.',
    'p13.b3': '<strong>THE HUMAN DIMENSION OF LEADERSHIP</strong> is a challenge for those ready to move beyond conventional success and uncover entirely new dimensions of themselves and their leadership.',
    'p13.b4': 'This is not simply a development course — it is a bold, adventurous journey filled with experiments, unexpected experiences, unconventional activities, improvisation, intellectual provocations, and rare challenges.',
    'p13.closing': 'Organizational growth begins with the growth of people, and a leader’s growth begins within.<br /><strong>Here leadership is not taught — here it is discovered within yourself.</strong>',

    'p14.tagline': 'A space for ideas, people, and new possibilities for growth.'
  };

  const UI_TEXT = {
    ka: {
      booklet: 'ბუკლეტი',
      scroll: 'სქროლი',
      light: 'ნათელი',
      dark: 'მუქი',
      soundOn: 'ხმა',
      soundOff: 'უხმო',
      spread: 'გაშლა',
      contents: 'სარჩევი',
      tocTitle: 'Contents · სარჩევი',
      prev: '← წინა',
      next: 'შემდეგი →',
      restart: 'თავიდან დათვალიერება',
      regHeading: 'პროგრამაზე რეგისტრაცია',
      regNamePh: 'სახელი და გვარი',
      regPhonePh: 'ტელეფონის ნომერი (მაგ: 599 12 34 56)',
      regSubmit: 'რეგისტრაცია',
      regSending: 'იგზავნება...',
      regErrName: 'გთხოვთ მიუთითოთ სახელი და გვარი.',
      regErrPhone: 'გთხოვთ მიუთითოთ სწორი ტელეფონის ნომერი.',
      regSuccessTitle: 'წარმატებით დარეგისტრირდით!',
      regSuccessSub: 'მადლობა ინტერესისთვის — ჩვენი გუნდი მალე დაგიკავშირდებათ.'
    },
    en: {
      booklet: 'Booklet',
      scroll: 'Scroll',
      light: 'Light',
      dark: 'Dark',
      soundOn: 'Sound',
      soundOff: 'Muted',
      spread: 'Spread',
      contents: 'Contents',
      tocTitle: 'Contents',
      prev: '← Prev',
      next: 'Next →',
      restart: 'Read Again',
      regHeading: 'Program Registration',
      regNamePh: 'Full Name',
      regPhonePh: 'Phone Number (e.g. 599 12 34 56)',
      regSubmit: 'Register',
      regSending: 'Submitting...',
      regErrName: 'Please enter your full name.',
      regErrPhone: 'Please enter a valid phone number.',
      regSuccessTitle: 'Successfully Registered!',
      regSuccessSub: 'Thank you for your interest — our team will contact you shortly.'
    }
  };

  // Cache original Georgian HTML for every translatable node
  const i18nNodes = Array.from(document.querySelectorAll('[data-i18n]'));
  const KA_TEXT = {};
  i18nNodes.forEach((el) => {
    KA_TEXT[el.dataset.i18n] = el.innerHTML;
  });

  /* ========================================================================
     Theme Toggle (Dark Midnight Navy <-> Warm Ivory Cream)
     ======================================================================== */
  function updateThemeButtonText() {
    if (themeIconSun && themeIconMoon) {
      themeIconSun.style.display = isLightTheme ? 'none' : 'block';
      themeIconMoon.style.display = isLightTheme ? 'block' : 'none';
    }
    if (themeToggleBtn) {
      themeToggleBtn.classList.toggle('active', isLightTheme);
    }
  }

  function applyTheme(light) {
    isLightTheme = !!light;
    document.body.classList.toggle('theme-light', isLightTheme);
    updateThemeButtonText();
    try {
      localStorage.setItem('metaphora_theme', isLightTheme ? 'light' : 'dark');
    } catch (_) {}
  }

  try {
    if (localStorage.getItem('metaphora_lang') === 'en') currentLang = 'en';
    if (localStorage.getItem('metaphora_sound') === 'off') soundEnabled = false;
  } catch (_) {}

  function getAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  }

  function updateSoundButtonText() {
    if (soundIconOn && soundIconOff) {
      soundIconOn.style.display = soundEnabled ? 'block' : 'none';
      soundIconOff.style.display = soundEnabled ? 'none' : 'block';
    }
    if (soundToggleBtn) {
      soundToggleBtn.classList.toggle('active', soundEnabled);
    }
  }

  let pageVoiceAudio = null;
  const clickFiles = [
    'assets/click_var2_soft.mp3',
    'assets/click_var1_crisp.mp3',
    'assets/click_var3_deep.mp3',
    'assets/click_var4_snap.mp3'
  ];
  const clickBuffers = [];
  let clicksPreloaded = false;
  let lastClickMs = 0;
  let clickIdx = 0;

  function preloadClickBuffers() {
    if (clicksPreloaded) return;
    clicksPreloaded = true;
    const ctx = getAudioCtx();
    if (!ctx) return;
    clickFiles.forEach((url, i) => {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          clickBuffers[i] = decoded;
        })
        .catch(() => {});
    });
  }

  function startTwTypingAudio() {
    preloadClickBuffers();
  }

  function stopTwTypingAudio() {
    // Individual key-clicks naturally end in <40ms with zero loop cutoff
  }

  function stopPageNarration() {
    if (!pageVoiceAudio) return;
    try {
      pageVoiceAudio.pause();
      pageVoiceAudio.currentTime = 0;
    } catch (_) {}
  }

  function playPageNarration(pageNum, lang) {
    stopPageNarration();
    if (!soundEnabled || isSealed || mode !== 'booklet') return;
    const cacheBust = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') ? `&cb=${Date.now()}` : '';
    const file = `assets/audio/${lang}/page-${String(pageNum).padStart(2, '0')}.mp3?v=5${cacheBust}`;
    try {
      if (!pageVoiceAudio) {
        pageVoiceAudio = new Audio();
      }
      pageVoiceAudio.src = file;
      pageVoiceAudio.volume = 0.92;
      pageVoiceAudio.currentTime = 0;
      const p = pageVoiceAudio.play();
      if (p !== undefined) p.catch(() => {});
    } catch (_) {}
  }

  function playTypeClick() {
    if (!soundEnabled || isSealed) return;
    const now = performance.now();
    // Calm, unhurried, pleasant tkac-tkuc rhythm (~105–135ms spacing)
    if (now - lastClickMs < 110 + (clickIdx % 3) * 12) return;
    lastClickMs = now;

    try {
      const ctx = getAudioCtx();
      if (!ctx || ctx.state !== 'running') return;
      const available = clickBuffers.filter(Boolean);
      if (!available.length) return;

      const buf = available[clickIdx % available.length];
      clickIdx++;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 0.94 + Math.random() * 0.1;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3400; // Warm, pleasant woody tone

      const gain = ctx.createGain();
      gain.gain.value = 0.085; // Gentle, never overpowers narration

      src.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
    } catch (_) {}
  }

  /* ========================================================================
     Live Typewriter Reveal Engine (HTML-Safe, Click-to-Complete)
     ======================================================================== */
  const TYPE_SELECTOR = [
    '.eyebrow-label',
    '.cover-kicker',
    'h1',
    'h2',
    '.cover-title-ka',
    '.split-title-ka',
    '.section-sub-ka',
    '.reflection-sub-ka',
    '.cover-subtitle',
    '.cover-motto',
    '.cover-program-type',
    '.p02-lead',
    '.section-intro',
    '.challenge-lead',
    '.sub-kicker',
    '.body-ka',
    '.pull-quote',
    '.diamond-list li',
    '.pillar-en',
    '.pillar-ka',
    '.pillar-desc',
    '.dim-part',
    '.dim-en',
    '.dim-ka',
    '.dim-meta',
    '.summary-banner',
    '.comp-en',
    '.comp-sub-ka',
    '.comp-ka',
    '.author-name-ka',
    '.author-roles',
    '.author-bio p',
    '.detail-val',
    '.limited-kicker',
    '.limited-desc',
    '.reflection-q',
    '.reflection-closing',
    '.backcover-tagline',
    '.backcover-city',
    '.method-disclaimer'
  ].join(', ');

  let typingSessionId = 0;
  let typingTimers = [];
  let isTyping = false;

  const allTypables = Array.from(document.querySelectorAll(TYPE_SELECTOR));
  function snapshotTypables() {
    allTypables.forEach((el) => {
      el.dataset.origHtml = el.innerHTML;
    });
  }
  snapshotTypables();

  function clearTypingTimers() {
    typingTimers.forEach((id) => clearTimeout(id));
    typingTimers = [];
  }

  function restorePageContent(pageEl) {
    const items = pageEl.querySelectorAll(TYPE_SELECTOR);
    items.forEach((el) => {
      if (el.dataset.origHtml !== undefined) {
        el.innerHTML = el.dataset.origHtml;
      }
      el.classList.remove('tw-pending', 'tw-typing');
    });
  }

  function finishAllTyping() {
    typingSessionId += 1;
    clearTypingTimers();
    stopTwTypingAudio();
    isTyping = false;
    pages.forEach(restorePageContent);
  }

  function tokenizeHtml(html) {
    const tokens = [];
    let i = 0;
    while (i < html.length) {
      if (html[i] === '<') {
        const end = html.indexOf('>', i);
        if (end !== -1) {
          tokens.push({ type: 'tag', val: html.slice(i, end + 1) });
          i = end + 1;
          continue;
        }
      }
      if (html[i] === '&') {
        const semi = html.indexOf(';', i);
        if (semi !== -1 && semi - i <= 8) {
          tokens.push({ type: 'char', val: html.slice(i, semi + 1) });
          i = semi + 1;
          continue;
        }
      }
      const cp = html.codePointAt(i);
      const ch = String.fromCodePoint(cp);
      tokens.push({ type: 'char', val: ch });
      i += ch.length;
    }
    return tokens;
  }

  function typePageElements(pageEl, sessionId) {
    const items = Array.from(pageEl.querySelectorAll(TYPE_SELECTOR));
    if (!items.length) return;

    items.forEach((el) => {
      el.innerHTML = '';
      el.classList.add('tw-pending');
      el.classList.remove('tw-typing');
    });

    isTyping = true;
    let idx = 0;

    function typeNextElement() {
      if (sessionId !== typingSessionId) return;
      if (idx >= items.length) {
        isTyping = false;
        stopTwTypingAudio();
        return;
      }

      const el = items[idx++];
      const origHtml = el.dataset.origHtml || '';
      const tokens = tokenizeHtml(origHtml);

      const isHeading = el.matches('h1, h2, .cover-title-ka, .split-title-ka, .eyebrow-label, .cover-kicker, .cover-motto, .reflection-motto, .backcover-brand');
      const baseSpeed = isHeading ? 28 : 22;

      el.classList.remove('tw-pending');
      el.classList.add('tw-typing');

      let tPos = 0;
      let built = '';

      function tick() {
        if (sessionId !== typingSessionId) return;
        let lastChar = '';
        // Emit exactly 1 visible character per tick (matching metaphora.ge cadence)
        while (tPos < tokens.length) {
          const tok = tokens[tPos++];
          built += tok.val;
          if (tok.type === 'char') {
            lastChar = tok.val;
            break;
          }
        }
        // Flush any immediately following HTML tags atomically
        while (tPos < tokens.length && tokens[tPos].type === 'tag') {
          built += tokens[tPos++].val;
        }
        el.innerHTML = built;
        if (lastChar && lastChar.trim()) playTypeClick();

        if (tPos < tokens.length) {
          let delay = baseSpeed;
          if (lastChar === '.' || lastChar === '!' || lastChar === '?') delay = 90;
          else if (lastChar === ',' || lastChar === ';' || lastChar === ':' || lastChar === '—') delay = 45;
          const timerId = setTimeout(tick, delay);
          typingTimers.push(timerId);
        } else {
          el.innerHTML = origHtml;
          el.classList.remove('tw-typing');
          const pauseId = setTimeout(typeNextElement, isHeading ? 110 : 60);
          typingTimers.push(pauseId);
        }
      }

      tick();
    }

    const startId = setTimeout(typeNextElement, 80);
    typingTimers.push(startId);
  }

  function animateVisiblePages() {
    finishAllTyping();
    if (mode !== 'booklet') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sessionId = ++typingSessionId;
    const visiblePages = pages.filter(
      (p) => p.classList.contains('is-current') || p.classList.contains('is-pair')
    );
    startTwTypingAudio();
    visiblePages.forEach((p) => typePageElements(p, sessionId));
    playPageNarration(currentPage, currentLang);
  }

  bookletEl.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    if (isTyping) finishAllTyping();
  });

  window.addEventListener('beforeprint', () => {
    finishAllTyping();
    stopPageNarration();
  });

  /* ========================================================================
     Language Switcher (KA / EN)
     ======================================================================== */
  function applyLanguage(lang, reanimate = true) {
    finishAllTyping();
    currentLang = lang === 'en' ? 'en' : 'ka';
    document.documentElement.lang = currentLang;

    // Update all content nodes
    i18nNodes.forEach((el) => {
      const key = el.dataset.i18n;
      const html = currentLang === 'en'
        ? (EN_TEXT[key] !== undefined ? EN_TEXT[key] : KA_TEXT[key])
        : KA_TEXT[key];
      el.innerHTML = html;
    });

    // Re-snapshot origHtml for typewriter
    snapshotTypables();

    // Update UI chrome labels
    const t = UI_TEXT[currentLang];
    updateModeButtonText();
    if (langToggleBtn) {
      langToggleBtn.classList.toggle('active', currentLang === 'en');
      langToggleBtn.title = currentLang === 'ka' ? 'Switch to English' : 'ქართულზე გადასვლა';
    }
    if (spreadToggleLabel) spreadToggleLabel.textContent = t.spread;
    if (replaySealLabel) replaySealLabel.textContent = currentLang === 'en' ? 'Seal' : 'ბეჭედი';
    if (tocOpenLabel) tocOpenLabel.textContent = 'Contents · სარჩევი';
    if (tocTitle) tocTitle.textContent = 'Contents · სარჩევი';
    prevBtn.textContent = t.prev;
    nextBtn.textContent = t.next;
    if (restartBtn) restartBtn.textContent = t.restart;
    if (envHint) envHint.textContent = currentLang === 'en' ? 'Tap the seal to open' : 'დააჭირეთ ბეჭედს გასახსნელად';
    if (envFlyerKa) envFlyerKa.textContent = currentLang === 'en' ? 'Executive Edition · Tbilisi' : 'ლიდერობის ადამიანური განზომილება';

    const regHeading = document.getElementById('regHeading');
    const regName = document.getElementById('regName');
    const regPhone = document.getElementById('regPhone');
    const regSubmitBtn = document.getElementById('regSubmitBtn');
    const regSuccessTitle = document.getElementById('regSuccessTitle');
    const regSuccessSub = document.getElementById('regSuccessSub');
    if (regHeading) regHeading.textContent = t.regHeading;
    if (regName) regName.placeholder = t.regNamePh;
    if (regPhone) regPhone.placeholder = t.regPhonePh;
    if (regSubmitBtn && !regSubmitBtn.disabled) regSubmitBtn.textContent = t.regSubmit;
    if (regSuccessTitle) regSuccessTitle.textContent = t.regSuccessTitle;
    if (regSuccessSub) regSuccessSub.textContent = t.regSuccessSub;

    updateThemeButtonText();
    updateSoundButtonText();

    try {
      localStorage.setItem('metaphora_lang', currentLang);
    } catch (_) {}

    buildTOC();
    render(reanimate);
  }

  /* ========================================================================
     Table of Contents & Navigation
     ======================================================================== */
  const pad = (n) => String(n).padStart(2, '0');

  function buildTOC() {
    tocListEl.innerHTML = '';
    pages.forEach((page, idx) => {
      const pNum = idx + 1;
      const li = document.createElement('li');
      li.className = 'toc-item';
      li.dataset.page = pNum;

      const primary = currentLang === 'en'
        ? (page.dataset.titleEn || '')
        : (page.dataset.titleKa || '');
      const secondary = currentLang === 'en'
        ? ''
        : (page.dataset.titleEn || '');

      li.innerHTML = `
        <button type="button">
          <span class="toc-num">${pad(pNum)}</span>
          <span class="toc-label">
            <span class="toc-label-ka">${primary}</span>
            ${secondary ? `<span class="toc-label-en">${secondary}</span>` : ''}
          </span>
        </button>
      `;
      li.querySelector('button').addEventListener('click', () => {
        goToPage(pNum);
        closeTOC();
      });
      tocListEl.appendChild(li);
    });
  }

  function isSpreadActive() {
    return mode === 'booklet' && spreadMode && window.innerWidth >= 1080;
  }

  function render(shouldAnimate = true) {
    const spread = isSpreadActive();
    document.body.classList.toggle('mode-booklet', mode === 'booklet');
    document.body.classList.toggle('mode-scroll', mode === 'scroll');
    document.body.classList.toggle('layout-spread', spread);
    spreadToggleBtn.classList.toggle('active', spreadMode);

    pages.forEach((p) => {
      p.classList.remove('is-current', 'is-pair', 'is-left', 'is-right');
    });
    bookletEl.classList.remove('is-single-cover');

    let labelText = `${pad(currentPage)} / ${pad(totalPages)}`;

    if (mode === 'booklet') {
      if (spread) {
        if (currentPage === 1 || currentPage === totalPages) {
          pages[currentPage - 1].classList.add('is-current');
          bookletEl.classList.add('is-single-cover');
        } else {
          const leftPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
          const rightPage = Math.min(leftPage + 1, totalPages);
          pages[leftPage - 1].classList.add('is-current', 'is-left');
          if (rightPage !== leftPage) {
            pages[rightPage - 1].classList.add('is-pair', 'is-right');
            labelText = `${pad(leftPage)}–${pad(rightPage)} / ${pad(totalPages)}`;
          }
        }
      } else {
        pages[currentPage - 1].classList.add('is-current');
      }
    }

    pageCounter.textContent = labelText;
    progressFill.style.width = `${(currentPage / totalPages) * 100}%`;

    const atStart = currentPage <= 1;
    const atEnd = currentPage >= totalPages;

    prevBtn.disabled = atStart;
    sidePrevBtn.disabled = atStart;
    nextBtn.disabled = atEnd;
    sideNextBtn.disabled = atEnd;

    tocListEl.querySelectorAll('.toc-item').forEach((item) => {
      const p = Number(item.dataset.page);
      item.classList.toggle('active', p === currentPage);
    });

    if (window.location.hash !== `#page-${currentPage}`) {
      history.replaceState(null, '', `#page-${currentPage}`);
    }

    if (shouldAnimate && mode === 'booklet') {
      animateVisiblePages();
    } else if (mode === 'scroll') {
      finishAllTyping();
      stopPageNarration();
    }
  }

  function goToPage(num) {
    const target = Math.max(1, Math.min(totalPages, num));
    currentPage = target;
    render(true);
    if (mode === 'scroll') {
      pages[target - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function nextPage() {
    if (isSpreadActive()) {
      if (currentPage === 1) {
        goToPage(2);
      } else {
        const leftPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(Math.min(totalPages, leftPage + 2));
      }
    } else {
      goToPage(currentPage + 1);
    }
  }

  function prevPage() {
    if (isSpreadActive()) {
      if (currentPage === totalPages) {
        goToPage(totalPages - 2);
      } else if (currentPage <= 2) {
        goToPage(1);
      } else {
        const leftPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(Math.max(1, leftPage - 2));
      }
    } else {
      goToPage(currentPage - 1);
    }
  }

  function openTOC() {
    tocDrawer.classList.add('open');
    tocBackdrop.classList.add('open');
  }

  function closeTOC() {
    tocDrawer.classList.remove('open');
    tocBackdrop.classList.remove('open');
  }

  function updateModeButtonText() {
    const t = UI_TEXT[currentLang];
    const isScroll = mode === 'scroll';
    if (modeIconScroll && modeIconBooklet && modeToggleLabel) {
      modeIconBooklet.style.display = isScroll ? 'none' : 'block';
      modeIconScroll.style.display = isScroll ? 'block' : 'none';
      modeToggleLabel.textContent = isScroll ? t.scroll : t.booklet;
    }
    if (modeToggleBtn) {
      modeToggleBtn.classList.toggle('active', isScroll);
    }
  }

  /* Event Bindings */
  prevBtn.addEventListener('click', prevPage);
  nextBtn.addEventListener('click', nextPage);
  sidePrevBtn.addEventListener('click', prevPage);
  sideNextBtn.addEventListener('click', nextPage);

  if (modeToggleBtn) {
    modeToggleBtn.addEventListener('click', () => {
      if (mode === 'booklet') {
        mode = 'scroll';
        updateModeButtonText();
        render(false);
        setTimeout(() => {
          pages[currentPage - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      } else {
        mode = 'booklet';
        updateModeButtonText();
        render(true);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
  }

  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'ka' ? 'en' : 'ka', true);
    });
  }

  spreadToggleBtn.addEventListener('click', () => {
    spreadMode = !spreadMode;
    render(true);
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      applyTheme(!isLightTheme);
    });
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        getAudioCtx();
        if (isTyping) startTwTypingAudio();
        playPageNarration(currentPage, currentLang);
      } else {
        stopTwTypingAudio();
        stopPageNarration();
      }
      updateSoundButtonText();
      try {
        localStorage.setItem('metaphora_sound', soundEnabled ? 'on' : 'off');
      } catch (_) {}
    });
  }

  tocOpenBtn.addEventListener('click', openTOC);
  tocCloseBtn.addEventListener('click', closeTOC);
  tocBackdrop.addEventListener('click', closeTOC);
  brandHomeBtn.addEventListener('click', () => goToPage(1));
  if (restartBtn) restartBtn.addEventListener('click', () => goToPage(1));

  /* Keyboard Navigation */
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.closest('input, textarea, select')) return;
    if (e.key === 'Escape') {
      closeTOC();
      return;
    }
    if (isSealed || mode !== 'booklet') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      nextPage();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prevPage();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToPage(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToPage(totalPages);
    }
  });

  /* Touch Swipe Support */
  let touchStartX = 0;
  let touchStartY = 0;
  bookletEl.addEventListener('touchstart', (e) => {
    if (mode !== 'booklet' || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  bookletEl.addEventListener('touchend', (e) => {
    if (mode !== 'booklet' || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) nextPage();
      else prevPage();
    }
  }, { passive: true });

  window.addEventListener('resize', () => render(false));

  /* ========================================================================
     Wax-Seal Envelope Opening Sequence
     ======================================================================== */
  function playWaxCrackSound() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const t = ctx.currentTime;

      // Crisp short wax snap
      const snapLen = Math.floor(ctx.sampleRate * 0.045);
      const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
      const snapData = snapBuf.getChannelData(0);
      for (let i = 0; i < snapLen; i++) {
        snapData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (snapLen * 0.18));
      }
      const snapSrc = ctx.createBufferSource();
      snapSrc.buffer = snapBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, t);
      bp.Q.setValueAtTime(1.4, t);
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.28, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      snapSrc.connect(bp);
      bp.connect(snapGain);
      snapGain.connect(ctx.destination);
      snapSrc.start(t);

      // Soft paper slide as flyer rises (at +0.82s)
      const slideLen = Math.floor(ctx.sampleRate * 0.48);
      const slideBuf = ctx.createBuffer(1, slideLen, ctx.sampleRate);
      const slideData = slideBuf.getChannelData(0);
      for (let i = 0; i < slideLen; i++) {
        const env = Math.sin((i / slideLen) * Math.PI);
        slideData[i] = (Math.random() * 2 - 1) * env * 0.13;
      }
      const slideSrc = ctx.createBufferSource();
      slideSrc.buffer = slideBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, t + 0.82);
      const slideGain = ctx.createGain();
      slideGain.gain.setValueAtTime(0.18, t + 0.82);
      slideSrc.connect(lp);
      lp.connect(slideGain);
      slideGain.connect(ctx.destination);
      slideSrc.start(t + 0.82);
    } catch (_) {}
  }

  let sealTimers = [];
  function clearSealTimers() {
    sealTimers.forEach((id) => clearTimeout(id));
    sealTimers = [];
  }

  function dismissEnvelopeImmediately() {
    clearSealTimers();
    isSealed = false;
    sealOpening = false;
    document.body.classList.remove('is-sealed');
    if (sealOverlay) sealOverlay.classList.add('is-hidden');
  }

  function resetEnvelopeState() {
    clearSealTimers();
    finishAllTyping();
    stopPageNarration();
    sealOpening = false;
    isSealed = true;
    currentPage = 1;
    if (envelopeScene) {
      envelopeScene.classList.remove(
        'state-press',
        'state-cracking',
        'state-flap-open',
        'state-rising',
        'state-expand'
      );
    }
    document.body.classList.add('is-sealed');
    if (sealOverlay) sealOverlay.classList.remove('is-hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function triggerSealOpen() {
    if (!isSealed || sealOpening || !envelopeScene || !sealOverlay) return;
    sealOpening = true;
    clearSealTimers();
    preloadClickBuffers();
    playWaxCrackSound();

    // 1. Tactile press & glowing SVG fracture crack
    envelopeScene.classList.add('state-press');

    // 2. Wax seal shatters into 3 shards + 14 falling crumbs + shockwave
    sealTimers.push(setTimeout(() => {
      envelopeScene.classList.add('state-cracking');
    }, 140));

    // 3. Top triangular flap hinges open in 3D revealing gold foil inner lining
    sealTimers.push(setTimeout(() => {
      envelopeScene.classList.add('state-flap-open');
    }, 430));

    // 4. Full-art flyer card glides upward out of the pocket
    sealTimers.push(setTimeout(() => {
      envelopeScene.classList.add('state-rising');
    }, 840));

    // 5. Envelope recedes & flyer expands smoothly toward Page 01
    sealTimers.push(setTimeout(() => {
      envelopeScene.classList.add('state-expand');
    }, 1500));

    // 6. Seamless reveal into interactive Page 01 + Metaphora typewriter & narration
    sealTimers.push(setTimeout(() => {
      document.body.classList.remove('is-sealed');
      sealOverlay.classList.add('is-hidden');
      isSealed = false;
      sealOpening = false;
      render(true);
    }, 2050));
  }

  if (replaySealBtn) {
    replaySealBtn.addEventListener('click', resetEnvelopeState);
  }

  if (waxSealBtn) {
    waxSealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSealOpen();
    });
  }
  if (envelopeStage) {
    envelopeStage.addEventListener('click', triggerSealOpen);
  }

  /* ========================================================================
     Confetti Celebration & IDC Group Registration Form
     ======================================================================== */
  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#E4C98B', '#C9A65E', '#F3EEE4', '#8C6E34', '#FFFFFF', '#D9A74A', '#2B4C7E'];
    const pieces = Array.from({ length: 140 }, () => {
      const angle = (Math.random() * Math.PI) - Math.PI; // upward fan
      const speed = 5 + Math.random() * 11;
      return {
        x: w * (0.25 + Math.random() * 0.5),
        y: h * 0.62,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
        vy: Math.sin(angle) * speed - 3,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        alpha: 1
      };
    });

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      pieces.forEach((p) => {
        p.vy += 0.22; // gravity
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (frame > 95) p.alpha -= 0.018;
        if (p.alpha > 0 && p.y < h + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });
      frame++;
      if (alive > 0 && frame < 220) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(step);
  }

  const regForm = document.getElementById('regForm');
  const regNameInput = document.getElementById('regName');
  const regPhoneInput = document.getElementById('regPhone');
  const regErrorEl = document.getElementById('regError');
  const regSubmitBtn = document.getElementById('regSubmitBtn');
  const regSuccessEl = document.getElementById('regSuccess');

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const t = UI_TEXT[currentLang];
      const fullName = regNameInput ? regNameInput.value.trim() : '';
      const rawPhone = regPhoneInput ? regPhoneInput.value.trim() : '';

      if (regErrorEl) {
        regErrorEl.textContent = '';
        regErrorEl.classList.remove('show');
      }

      if (fullName.length < 2) {
        if (regErrorEl) {
          regErrorEl.textContent = t.regErrName;
          regErrorEl.classList.add('show');
        }
        if (regNameInput) regNameInput.focus();
        return;
      }

      let cleanPhone = rawPhone.replace(/[\s\-()+]/g, '');
      if (cleanPhone.startsWith('995') && cleanPhone.length === 12) {
        cleanPhone = cleanPhone.slice(3);
      }
      if (!/^\d{6,15}$/.test(cleanPhone)) {
        if (regErrorEl) {
          regErrorEl.textContent = t.regErrPhone;
          regErrorEl.classList.add('show');
        }
        if (regPhoneInput) regPhoneInput.focus();
        return;
      }

      const formattedPhone = /^5\d{8}$/.test(cleanPhone) ? `+995 ${cleanPhone}` : rawPhone;

      if (regSubmitBtn) {
        regSubmitBtn.disabled = true;
        regSubmitBtn.textContent = t.regSending;
      }

      const eventId = 'lead.' + Date.now() + '.' + Math.random().toString(36).slice(2);
      try {
        await fetch('https://meticulous-oyster.pikapod.net/webhook/registration', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            dob: '—',
            phone: formattedPhone,
            course: 'The Human Dimension of Leadership — Metaphora (ვირტუალური ბუკლეტი)',
            type: 'registration',
            timestamp: new Date().toISOString(),
            event_id: eventId,
            event_source_url: window.location.href
          })
        });
      } catch (err) {
        console.error('Registration webhook error:', err);
      }

      regForm.style.display = 'none';
      if (regSuccessEl) regSuccessEl.style.display = 'block';
      launchConfetti();
    });
  }

  /* Restore page from hash if present */
  const hashMatch = window.location.hash.match(/^#page-(\d+)$/);
  if (hashMatch) {
    const parsed = parseInt(hashMatch[1], 10);
    if (parsed >= 1 && parsed <= totalPages) {
      currentPage = parsed;
      if (parsed > 1) dismissEnvelopeImmediately();
    }
  }

  applyTheme(isLightTheme);
  applyLanguage(currentLang, !isSealed);
})();
