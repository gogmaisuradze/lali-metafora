/* ==========================================================================
   METAPHORA — Virtual Booklet Controller
   ========================================================================== */
(() => {
  const pages = Array.from(document.querySelectorAll('.page'));
  const totalPages = pages.length;
  const bookletEl = document.getElementById('booklet');
  const tocListEl = document.getElementById('tocList');
  const tocDrawer = document.getElementById('tocDrawer');
  const tocBackdrop = document.getElementById('tocBackdrop');
  const pageCounter = document.getElementById('pageCounter');
  const progressFill = document.getElementById('progressFill');

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sidePrevBtn = document.getElementById('sidePrevBtn');
  const sideNextBtn = document.getElementById('sideNextBtn');
  const modeBookletBtn = document.getElementById('modeBookletBtn');
  const modeScrollBtn = document.getElementById('modeScrollBtn');
  const spreadToggleBtn = document.getElementById('spreadToggleBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIconSun = document.getElementById('themeIconSun');
  const themeIconMoon = document.getElementById('themeIconMoon');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const printBtn = document.getElementById('printBtn');
  const tocOpenBtn = document.getElementById('tocOpenBtn');
  const tocCloseBtn = document.getElementById('tocCloseBtn');
  const brandHomeBtn = document.getElementById('brandHomeBtn');
  const restartBtn = document.getElementById('restartBtn');

  let currentPage = 1;
  let mode = 'booklet'; // 'booklet' | 'scroll'
  let spreadMode = false;
  let isLightTheme = false;

  /* ========================================================================
     Theme Toggle (Dark Midnight Navy <-> Warm Ivory Cream)
     ======================================================================== */
  function applyTheme(light) {
    isLightTheme = !!light;
    document.body.classList.toggle('theme-light', isLightTheme);
    if (themeIconSun && themeIconMoon && themeToggleLabel) {
      themeIconSun.style.display = isLightTheme ? 'none' : 'block';
      themeIconMoon.style.display = isLightTheme ? 'block' : 'none';
      themeToggleLabel.textContent = isLightTheme ? 'მუქი' : 'ნათელი';
    }
    if (themeToggleBtn) {
      themeToggleBtn.classList.toggle('active', isLightTheme);
    }
    try {
      localStorage.setItem('metaphora_theme', isLightTheme ? 'light' : 'dark');
    } catch (_) {}
  }

  try {
    if (localStorage.getItem('metaphora_theme') === 'light') {
      isLightTheme = true;
    }
  } catch (_) {}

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

  // Cache original HTML once for every typable element
  const allTypables = Array.from(document.querySelectorAll(TYPE_SELECTOR));
  allTypables.forEach((el) => {
    el.dataset.origHtml = el.innerHTML;
  });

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
    isTyping = false;
    pages.forEach(restorePageContent);
  }

  // Split HTML into atomic tokens: full <tags>, HTML entities (&amp;), or single characters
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
      // Handle surrogate pairs / unicode properly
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
        return;
      }

      const el = items[idx++];
      const origHtml = el.dataset.origHtml || '';
      const tokens = tokenizeHtml(origHtml);
      const visibleLen = tokens.filter((t) => t.type === 'char').length;

      // Headings type crisply (1 char/tick); longer body paragraphs type briskly (2-4 chars/tick)
      const isHeading = el.matches('h1, h2, .cover-title-ka, .split-title-ka, .eyebrow-label, .cover-kicker, .cover-motto, .reflection-motto, .backcover-brand');
      const stepDelay = isHeading ? 18 : 11;
      const charsPerTick = isHeading ? 1 : (visibleLen > 90 ? 4 : visibleLen > 40 ? 3 : 2);

      el.classList.remove('tw-pending');
      el.classList.add('tw-typing');

      let tPos = 0;
      let built = '';

      function tick() {
        if (sessionId !== typingSessionId) return;
        let emitted = 0;
        while (tPos < tokens.length && emitted < charsPerTick) {
          const tok = tokens[tPos++];
          built += tok.val;
          if (tok.type === 'char') emitted++;
        }
        // Flush any trailing tags immediately
        while (tPos < tokens.length && tokens[tPos].type === 'tag') {
          built += tokens[tPos++].val;
        }
        el.innerHTML = built;

        if (tPos < tokens.length) {
          const timerId = setTimeout(tick, stepDelay);
          typingTimers.push(timerId);
        } else {
          el.innerHTML = origHtml;
          el.classList.remove('tw-typing');
          const pauseId = setTimeout(typeNextElement, isHeading ? 55 : 22);
          typingTimers.push(pauseId);
        }
      }

      tick();
    }

    const startId = setTimeout(typeNextElement, 90);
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
    visiblePages.forEach((p) => typePageElements(p, sessionId));
  }

  // Click/tap inside booklet while typing completes the current page instantly
  bookletEl.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    if (isTyping) {
      finishAllTyping();
    }
  });

  window.addEventListener('beforeprint', finishAllTyping);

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
      li.innerHTML = `
        <button type="button">
          <span class="toc-num">${pad(pNum)}</span>
          <span class="toc-label">
            <span class="toc-label-ka">${page.dataset.titleKa || ''}</span>
            <span class="toc-label-en">${page.dataset.titleEn || ''}</span>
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

  /* Event Bindings */
  prevBtn.addEventListener('click', prevPage);
  nextBtn.addEventListener('click', nextPage);
  sidePrevBtn.addEventListener('click', prevPage);
  sideNextBtn.addEventListener('click', nextPage);

  modeBookletBtn.addEventListener('click', () => {
    mode = 'booklet';
    modeBookletBtn.classList.add('active');
    modeScrollBtn.classList.remove('active');
    render(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  modeScrollBtn.addEventListener('click', () => {
    mode = 'scroll';
    modeScrollBtn.classList.add('active');
    modeBookletBtn.classList.remove('active');
    render(false);
    setTimeout(() => {
      pages[currentPage - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  });

  spreadToggleBtn.addEventListener('click', () => {
    spreadMode = !spreadMode;
    render(true);
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      applyTheme(!isLightTheme);
    });
  }

  printBtn.addEventListener('click', () => {
    finishAllTyping();
    window.print();
  });
  tocOpenBtn.addEventListener('click', openTOC);
  tocCloseBtn.addEventListener('click', closeTOC);
  tocBackdrop.addEventListener('click', closeTOC);
  brandHomeBtn.addEventListener('click', () => goToPage(1));
  if (restartBtn) restartBtn.addEventListener('click', () => goToPage(1));

  /* Keyboard Navigation */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTOC();
      return;
    }
    if (mode !== 'booklet') return;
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

  /* Touch Swipe Support for Mobile QR Scanning */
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

  /* Auto-reveal author photo if assets/lali-badridze.jpg is added */
  const authorPhoto = document.getElementById('authorPhoto');
  if (authorPhoto && authorPhoto.getAttribute('src')) {
    authorPhoto.addEventListener('load', () => {
      authorPhoto.style.display = 'block';
    });
    authorPhoto.addEventListener('error', () => {
      authorPhoto.style.display = 'none';
    });
  }

  /* Restore page from hash if present */
  const hashMatch = window.location.hash.match(/^#page-(\d+)$/);
  if (hashMatch) {
    const parsed = parseInt(hashMatch[1], 10);
    if (parsed >= 1 && parsed <= totalPages) currentPage = parsed;
  }

  applyTheme(isLightTheme);
  buildTOC();
  render(true);
})();
