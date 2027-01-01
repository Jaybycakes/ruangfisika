/* ============================================================
   rf-shared.js — shared runtime for every simulation page.
   Load in <head> after rf-i18n.js and before any page script:
   - theme (light/dark, shared with the dashboard via "fi-theme")
   - language ID/EN (shared via "rf-lang"), translating DOM text,
     attributes and canvas labels through the RF_DICT dictionary
   - consistent header/toolbar, tab memory, prev/next unit pager,
     projector mode and fullscreen for teachers
   ============================================================ */
(function () {
  'use strict';

  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // Curriculum order (matches the dashboard). `bank` = quiz bank key, `id` = dashboard route id.
  const UNITS = [
    { id: 'pengukuran',        file: 'unit1-pengukuran',         bank: 'pengukuran',        sem: 1, id_t: 'Pengukuran & Besaran', en_t: 'Measurement & Quantities' },
    { id: 'vektor',            file: 'unit2-vektor',             bank: 'vektor',            sem: 1, id_t: 'Vektor',               en_t: 'Vectors' },
    { id: 'gerak-lurus',       file: 'unit3-gerak-lurus',        bank: 'gerak-lurus',       sem: 1, id_t: 'Gerak Lurus',          en_t: 'Linear Motion' },
    { id: 'gerak-parabola',    file: 'unit6-gerak-parabola',     bank: 'gerak-parabola',    sem: 1, id_t: 'Gerak Parabola',       en_t: 'Projectile Motion' },
    { id: 'hukum-newton',      file: 'unit7-hukum-newton',       bank: 'hukum-newton',      sem: 1, id_t: 'Hukum Newton',         en_t: "Newton's Laws" },
    { id: 'dinamika-rotasi',   file: 'unit8-dinamika-rotasi',    bank: 'dinamika-rotasi',   sem: 1, id_t: 'Dinamika Rotasi',      en_t: 'Rotational Dynamics' },
    { id: 'usaha-energi',      file: 'unit9-usaha-energi',       bank: 'usaha-energi',      sem: 1, id_t: 'Usaha & Energi',       en_t: 'Work & Energy' },
    { id: 'momentum-impuls',   file: 'unit10-momentum-impuls',   bank: 'momentum-impuls',   sem: 2, id_t: 'Momentum & Impuls',    en_t: 'Momentum & Impulse' },
    { id: 'getaran-harmonis',  file: 'unit4-getaran-harmonis',   bank: 'getaran-harmonis',  sem: 2, id_t: 'Getaran Harmonis',     en_t: 'Simple Harmonic Motion' },
    { id: 'gelombang',         file: 'unit11-gelombang',         bank: 'gelombang',         sem: 2, id_t: 'Gelombang Mekanik',    en_t: 'Mechanical Waves' },
    { id: 'optik',             file: 'unit12-cahaya-optik',      bank: 'optik',             sem: 2, id_t: 'Cahaya & Optik',       en_t: 'Light & Optics' },
    { id: 'listrik-statis',    file: 'unit5-listrik-statis',     bank: 'listrik-statis',    sem: 2, id_t: 'Listrik Statis',       en_t: 'Electrostatics' },
    { id: 'energi-terbarukan', file: 'unit13-energi-terbarukan', bank: 'energi-terbarukan', sem: 2, id_t: 'Energi Terbarukan',    en_t: 'Renewable Energy' },
    { id: 'pemanasan-global',  file: 'unit14-pemanasan-global',  bank: 'pemanasan-global',  sem: 2, id_t: 'Pemanasan Global',     en_t: 'Global Warming' },
  ];
  // Kurikulum Merdeka phase: E = kelas 10, F = kelas 11–12.
  const PHASE_E = ['pengukuran', 'energi-terbarukan', 'pemanasan-global'];
  UNITS.forEach(u => { u.phase = PHASE_E.includes(u.id) ? 'E' : 'F'; });
  UNITS.forEach((u, i) => { u.n = i + 1; u.href = '/' + u.file + '.html'; });

  const fileName = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const unit = UNITS.find(u => u.file === fileName) || null;

  const root = document.documentElement;
  const origMatchMedia = window.matchMedia ? window.matchMedia.bind(window) : null;
  const osDark = () => !!(origMatchMedia && origMatchMedia('(prefers-color-scheme: dark)').matches);

  const state = {
    theme: LS.get('fi-theme', null) || (osDark() ? 'dark' : 'light'),
    lang: LS.get('rf-lang', 'id') === 'en' ? 'en' : 'id',
    proj: LS.get('rf-proj', '0') === '1',
  };

  root.classList.add('rf');
  if (unit && unit.n === 13) root.classList.add('rf-u13');
  root.setAttribute('data-theme', state.theme);
  root.classList.toggle('dark', state.theme === 'dark');
  root.classList.toggle('rf-proj', state.proj);
  root.lang = state.lang;

  // Page scripts ask matchMedia('(prefers-color-scheme:dark)') to pick canvas colours.
  // Answer with the chosen theme so canvases follow the toggle.
  if (origMatchMedia) {
    window.matchMedia = function (q) {
      const m = /prefers-color-scheme\s*:\s*(dark|light)/.exec(String(q));
      if (!m) return origMatchMedia(q);
      return {
        matches: state.theme === m[1], media: q, onchange: null,
        addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
        dispatchEvent() { return false; },
      };
    };
  }

  /* ───────────── Translation engine ───────────── */
  const DICT = window.RF_DICT || {};
  const PATTERNS = window.RF_PATTERNS || [];
  const NUM = /\d+(?:\.\d+)?/g;
  const cache = new Map();

  function trCore(key) {
    let r = DICT[key];
    if (r !== undefined) return r;
    const nums = [];
    const tk = key.replace(NUM, m => { nums.push(m); return '{}'; });
    if (nums.length && DICT[tk] !== undefined) {
      let i = 0;
      return DICT[tk].replace(/\{\}/g, () => (i < nums.length ? nums[i++] : ''));
    }
    // "1. Text", "✓ Text", "🟢 Text": translate the part after a numbering/emoji prefix
    const pm = /^(\d+\.\s+|[^\p{L}\p{N}(\[{|'"]+\s*)(\p{L}.*)$/u.exec(key);
    if (pm) { const rest = trCore(pm[2]); if (rest !== undefined) return pm[1] + rest; }
    let out = key, hit = false;
    for (const [re, rep] of PATTERNS) {
      re.lastIndex = 0;
      if (re.test(out)) { re.lastIndex = 0; out = out.replace(re, rep); hit = true; }
    }
    return hit ? out : undefined;
  }

  function tr(s) {
    if (s == null) return s;
    s = String(s);
    if (!/[A-Za-z]/.test(s)) return s;
    let hit = cache.get(s);
    if (hit !== undefined) return hit;
    let out = s;
    if (s.indexOf('\n') !== -1) {
      const whole = trCore(s.trim().replace(/[ \t ]+/g, ' '));
      out = whole !== undefined ? whole : s.split('\n').map(tr).join('\n');
    } else {
      const lead = s.match(/^\s*/)[0];
      const trail = s.slice(lead.length).match(/\s*$/)[0];
      const core = s.slice(lead.length, s.length - trail.length);
      const r = trCore(core.replace(/\s+/g, ' '));
      if (r !== undefined) out = lead + r + trail;
    }
    if (cache.size > 20000) cache.clear();
    cache.set(s, out);
    return out;
  }
  const T = (idText, enText) => (state.lang === 'en' ? enText : idText);

  // Canvas labels
  const CP = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (CP) {
    ['fillText', 'strokeText'].forEach(fn => {
      const orig = CP[fn];
      CP[fn] = function (t, ...rest) { return orig.call(this, state.lang === 'en' ? tr(t) : t, ...rest); };
    });
    const mt = CP.measureText;
    CP.measureText = function (t) { return mt.call(this, state.lang === 'en' ? tr(t) : t); };
  }

  // DOM text
  const origText = new WeakMap();   // Text node -> original (Indonesian) text
  const lastWritten = new WeakMap(); // Text node -> what we last wrote
  const origAttr = new WeakMap();   // Element -> {attr: original}
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function skipEl(el) {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (SKIP[e.tagName] || (e.hasAttribute && e.hasAttribute('data-rf-notr'))) return true;
    }
    return false;
  }
  function trText(n) {
    const cur = n.data;
    let o = origText.get(n);
    if (o === undefined || (cur !== lastWritten.get(n) && cur !== o)) { o = cur; origText.set(n, o); }
    const want = state.lang === 'en' ? tr(o) : o;
    if (cur !== want) n.data = want;
    lastWritten.set(n, want);
  }
  function trAttrs(el) {
    let store = origAttr.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      if (!store) { store = {}; origAttr.set(el, store); }
      const cur = el.getAttribute(a);
      if (store[a] === undefined || (cur !== store[a + ':w'] && cur !== store[a])) store[a] = cur;
      const want = state.lang === 'en' ? tr(store[a]) : store[a];
      if (cur !== want) el.setAttribute(a, want);
      store[a + ':w'] = want;
    }
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { if (!skipEl(node.parentElement)) trText(node); return; }
    if (node.nodeType !== 1 || skipEl(node)) return;
    trAttrs(node);
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode(n) {
        if (n.nodeType === 1) return (SKIP[n.tagName] || n.hasAttribute('data-rf-notr')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    node.querySelectorAll('[title],[placeholder],[aria-label]').forEach(trAttrs);
    let n; while ((n = tw.nextNode())) trText(n);
  }

  let titleOrig = null;
  function trTitle() {
    if (unit) {
      document.title = T(`Unit ${unit.n}: ${unit.id_t} — Ruang Fisika`, `Unit ${unit.n}: ${unit.en_t} — Ruang Fisika`);
      return;
    }
    if (titleOrig == null) titleOrig = document.title;
    document.title = state.lang === 'en' ? tr(titleOrig) : titleOrig;
  }

  let observer = null;
  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(muts => {
      for (const m of muts) {
        if (m.type === 'characterData') { if (!skipEl(m.target.parentElement)) trText(m.target); }
        else if (m.type === 'attributes') { if (!skipEl(m.target)) trAttrs(m.target); }
        else m.addedNodes.forEach(walk);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ───────────── Redraw helpers ───────────── */
  function redraw() {
    window.dispatchEvent(new Event('resize'));
    if (window.Chart && window.Chart.instances) {
      Object.values(window.Chart.instances).forEach(c => { try { c.update('none'); } catch (e) {} });
    }
  }

  function setLang(l) {
    state.lang = l === 'en' ? 'en' : 'id';
    LS.set('rf-lang', state.lang);
    root.lang = state.lang;
    cache.clear();
    walk(document.body);
    trTitle();
    renderChrome();
    window.dispatchEvent(new CustomEvent('rf:lang', { detail: state.lang }));
    redraw();
  }
  function setTheme(t) {
    state.theme = t === 'dark' ? 'dark' : 'light';
    LS.set('fi-theme', state.theme);
    root.setAttribute('data-theme', state.theme);
    root.classList.toggle('dark', state.theme === 'dark');
    renderChrome();
    window.dispatchEvent(new CustomEvent('rf:theme', { detail: state.theme }));
    redraw();
  }
  function setProj(on) {
    state.proj = !!on;
    LS.set('rf-proj', state.proj ? '1' : '0');
    root.classList.toggle('rf-proj', state.proj);
    renderChrome();
    toast(state.proj ? T('Mode proyektor aktif — teks diperbesar', 'Projector mode on — larger text')
                     : T('Mode proyektor nonaktif', 'Projector mode off'));
    requestAnimationFrame(redraw);
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
  }

  let toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!document.body) return;
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'rf-toast'; toastEl.setAttribute('data-rf-notr', ''); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  /* ───────────── Header / pager ───────────── */
  const I = {
    atom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    proj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const title = u => (state.lang === 'en' ? u.en_t : u.id_t);

  let headerEl = null;
  function renderHeader(el) {
    headerEl = el || headerEl || document.getElementById('rf-header');
    if (!headerEl) return;
    headerEl.className = 'rf-header';
    headerEl.setAttribute('data-rf-notr', '');
    const prev = unit && UNITS[unit.n - 2], next = unit && UNITS[unit.n];
    const crumb = unit
      ? `<span class="rf-unit-badge">${T('Unit', 'Unit')} ${unit.n}</span><span class="rf-unit-badge rf-hide-sm" title="Kurikulum Merdeka">${unit.phase === 'E' ? T('Fase E · Kelas 10', 'Phase E · Grade 10') : T('Fase F · Kelas 11–12', 'Phase F · Grades 11–12')}</span><span class="rf-unit-title">${esc(title(unit))}</span>`
      : `<span class="rf-unit-title">${esc(headerEl.getAttribute('data-title-' + state.lang) || '')}</span>`;
    headerEl.innerHTML = `
      <a class="rf-brand" href="/" title="${T('Beranda', 'Home')}">
        <span class="rf-logo">${I.atom}</span>
        <span class="rf-brand-text"><span class="rf-brand-name" style="display:block">${T('Ruang Fisika', 'Ruang Fisika')}</span>
        <span class="rf-brand-sub" style="display:block">${T('Fisika SMA · Kurikulum Merdeka', 'High School Physics · Merdeka Curriculum')}</span></span>
      </a>
      <span class="rf-crumb-sep">›</span>
      <div class="rf-crumb">${crumb}</div>
      <div class="rf-tools">
        ${unit ? `
        <a class="rf-btn rf-btn-ghost rf-hide-sm" ${prev ? `href="${prev.href}"` : 'aria-disabled="true"'} title="${prev ? T('Sebelumnya: ', 'Previous: ') + esc(title(prev)) : ''}" aria-label="${T('Unit sebelumnya', 'Previous unit')}">${I.left}</a>
        <a class="rf-btn rf-btn-ghost rf-hide-sm" ${next ? `href="${next.href}"` : 'aria-disabled="true"'} title="${next ? T('Berikutnya: ', 'Next: ') + esc(title(next)) : ''}" aria-label="${T('Unit berikutnya', 'Next unit')}">${I.right}</a>
        <span class="rf-divider rf-hide-sm"></span>` : ''}
        <div class="rf-seg" role="group" aria-label="${T('Bahasa', 'Language')}">
          <button type="button" data-lang="id" aria-pressed="${state.lang === 'id'}" title="Bahasa Indonesia">ID</button>
          <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}" title="English">EN</button>
        </div>
        <button type="button" class="rf-btn" data-act="theme" title="${state.theme === 'dark' ? T('Mode terang', 'Light mode') : T('Mode gelap', 'Dark mode')}" aria-label="${T('Ganti tema', 'Toggle theme')}">${state.theme === 'dark' ? I.sun : I.moon}</button>
        <button type="button" class="rf-btn rf-hide-sm" data-act="proj" aria-pressed="${state.proj}" title="${T('Mode proyektor (teks besar)', 'Projector mode (large text)')}">${I.proj}<span class="rf-hide-md">${T('Proyektor', 'Projector')}</span></button>
        <button type="button" class="rf-btn rf-hide-sm" data-act="full" title="${T('Layar penuh', 'Fullscreen')}" aria-label="${T('Layar penuh', 'Fullscreen')}">${I.full}</button>
        ${unit ? `<a class="rf-btn rf-hide-sm" href="/panduan/${unit.id}" title="${T('Panduan guru untuk unit ini', 'Teacher guide for this unit')}">${I.book}<span class="rf-hide-md">${T('Panduan Guru', 'Teacher Guide')}</span></a>` : ''}
        <a class="rf-btn" href="/" title="${T('Kembali ke beranda', 'Back to home')}">${I.home}<span class="rf-hide-md">${T('Beranda', 'Home')}</span></a>
      </div>`;
    headerEl.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    headerEl.querySelector('[data-act="theme"]').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
    headerEl.querySelector('[data-act="proj"]').addEventListener('click', () => setProj(!state.proj));
    headerEl.querySelector('[data-act="full"]').addEventListener('click', toggleFullscreen);
  }

  let pagerEl = null;
  function renderPager() {
    if (!unit || !document.body) return;
    if (!pagerEl) {
      pagerEl = document.createElement('nav');
      pagerEl.className = 'rf-pager';
      pagerEl.setAttribute('data-rf-notr', '');
      pagerEl.setAttribute('aria-label', 'Unit');
      const content = Array.from(document.body.children).filter(e => !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && e.id !== 'print-area');
      const last = content[content.length - 1];
      document.body.insertBefore(pagerEl, last ? last.nextSibling : null);
      const foot = document.createElement('div');
      foot.className = 'rf-footer';
      foot.setAttribute('data-rf-notr', '');
      document.body.insertBefore(foot, pagerEl.nextSibling);
    }
    const prev = UNITS[unit.n - 2], next = UNITS[unit.n];
    pagerEl.innerHTML =
      (prev ? `<a class="rf-prev" href="${prev.href}"><span class="rf-pager-k">← ${T('Unit sebelumnya', 'Previous unit')}</span><span class="rf-pager-t">${prev.n}. ${esc(title(prev))}</span></a>` : '') +
      (next ? `<a class="rf-next" href="${next.href}"><span class="rf-pager-k">${T('Unit berikutnya', 'Next unit')} →</span><span class="rf-pager-t">${next.n}. ${esc(title(next))}</span></a>` : '');
    pagerEl.nextSibling.textContent = T(`Ruang Fisika · Unit ${unit.n} dari ${UNITS.length}`, `Ruang Fisika · Unit ${unit.n} of ${UNITS.length}`);
  }

  function renderChrome() { renderHeader(); renderPager(); }

  /* ───────────── Tab memory ───────────── */
  function initTabs() {
    const bar = document.querySelector('.rf-tabs');
    if (!bar || !unit) return;
    const key = 'rf-tab:' + unit.id;
    const tabs = () => Array.from(bar.children);
    bar.addEventListener('click', e => {
      const t = e.target.closest('.rf-tabs > *');
      if (t) LS.set(key, String(tabs().indexOf(t)));
    });
    // /unitX.html#kuis opens the quiz tab directly (dashboard "Quiz" buttons)
    const wantsQuiz = /^#(kuis|quiz)$/i.test(location.hash);
    const saved = wantsQuiz ? tabs().length - 1 : parseInt(LS.get(key, '0'), 10);
    if (saved > 0 && tabs()[saved]) {
      window.addEventListener('load', () => setTimeout(() => {
        const t = tabs()[saved];
        if (t && !t.classList.contains('active')) t.click();
      }, 60));
    }
  }

  function markVisited() {
    if (!unit) return;
    let v = [];
    try { v = JSON.parse(LS.get('rf-visited', '[]')) || []; } catch (e) {}
    if (v.indexOf(unit.id) === -1) { v.push(unit.id); LS.set('rf-visited', JSON.stringify(v)); }
  }

  window.RF = {
    UNITS, unit, LS, tr, T, toast,
    get lang() { return state.lang; },
    get theme() { return state.theme; },
    setLang, setTheme, setProj, renderHeader, redraw,
  };

  function onReady() {
    if (!headerEl) {
      const h = document.getElementById('rf-header') || document.querySelector('body > header');
      if (h) renderHeader(h);
    }
    renderPager();
    initTabs();
    markVisited();
    trTitle();
    if (state.lang === 'en') walk(document.body);
    startObserver();
  }
  // Offline support: saves every simulation after the first visit (see /sw.js).
  if ('serviceWorker' in navigator && location.protocol === 'https:') { window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); }); }
  /* Class-quiz scores finished without internet wait in a queue (see kelas.html); send them from any page once online. */
  window.addEventListener('load', function () {
    if (/\/kelas\.html$/.test(location.pathname)) return; // the class page sends its own queue
    var q; try { q = JSON.parse(localStorage.getItem('rf-kelas-antre')) || []; } catch (e) { q = []; }
    if (!q.length || !navigator.onLine) return;
    q.reduce(function (p, item) {
      return p.then(function () {
        return fetch('/api/kelas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(item) }).then(function (r) {
          if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) {
            var left; try { left = JSON.parse(localStorage.getItem('rf-kelas-antre')) || []; } catch (e) { left = []; }
            localStorage.setItem('rf-kelas-antre', JSON.stringify(left.filter(function (x) { return x.id !== item.id; })));
          } else throw new Error('retry later');
        });
      });
    }, Promise.resolve()).catch(function () {});
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady);
  else onReady();

  // Keep in sync if another tab (e.g. the dashboard) changes language or theme.
  window.addEventListener('storage', e => {
    if (e.key === 'rf-lang' && e.newValue && e.newValue !== state.lang) setLang(e.newValue);
    if (e.key === 'fi-theme' && e.newValue && e.newValue !== state.theme) setTheme(e.newValue);
  });
})();
