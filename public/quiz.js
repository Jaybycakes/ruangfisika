/* ============================================================
   quiz.js — bilingual MCQ engine for Ruang Fisika.
   Needs quiz-bank.js (Indonesian, with answers) and
   quiz-bank-en.js (English, same order). Styles live in rf-shared.css.

   Unit pages:    initQuiz('vektor', 'quiz-container')
   Custom quiz:   RFQuiz.create({ container, units: [...], max: 50 })
   ============================================================ */
(function () {
  'use strict';

  const BANK_ALIAS = { 'cahaya-optik': 'optik' };
  const bankId = id => BANK_ALIAS[id] || id;
  const lang = () => (window.RF ? window.RF.lang : (localStorage.getItem('rf-lang') === 'en' ? 'en' : 'id'));
  const T = (idText, enText) => (lang() === 'en' ? enText : idText);
  const LS = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function unitName(id) {
    const u = window.RF && window.RF.UNITS.find(x => x.bank === id);
    return u ? (lang() === 'en' ? u.en_t : u.id_t) : id;
  }
  function getQ(unit, i) {
    const base = window.QUIZ_BANKS[unit][i];
    const en = lang() === 'en' && window.QUIZ_BANKS_EN && window.QUIZ_BANKS_EN[unit] && window.QUIZ_BANKS_EN[unit][i];
    return { q: en ? en.q : base.q, opts: en ? en.opts : base.opts, ans: base.ans };
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function grade(pct) {
    if (pct >= 90) return { icon: '🌟', t: T('Luar Biasa!', 'Outstanding!'), m: T('Kamu sudah menguasai materi ini dengan sangat baik.', 'You have mastered this material.'), c: 'var(--green)' };
    if (pct >= 75) return { icon: '👍', t: T('Bagus!', 'Great job!'), m: T('Pemahamanmu sudah baik. Tinjau soal yang salah untuk menyempurnakannya.', 'Good understanding. Review the ones you missed to make it perfect.'), c: 'var(--green)' };
    if (pct >= 55) return { icon: '🙂', t: T('Cukup Baik', 'Not bad'), m: T('Terus berlatih — coba ulangi soal yang salah.', 'Keep practising — try the questions you missed again.'), c: 'var(--amber)' };
    return { icon: '📚', t: T('Perlu Belajar Lagi', 'Keep studying'), m: T('Pelajari kembali materinya di simulasi, lalu coba lagi.', 'Revisit the simulation and the reference, then try again.'), c: 'var(--red)' };
  }

  function create(opts) {
    const container = typeof opts.container === 'string' ? document.getElementById(opts.container) : opts.container;
    if (!container || !window.QUIZ_BANKS) return null;
    const units = (opts.units || []).map(bankId).filter(u => window.QUIZ_BANKS[u]);
    const min = opts.min || 5;
    let max = opts.max || 20;
    const storeKey = opts.storeKey || (units.length === 1 ? 'rf-quiz-best:' + units[0] : null);
    container.setAttribute('data-rf-notr', '');
    container.classList.add('quiz-wrap');

    const pool = () => units.flatMap(u => window.QUIZ_BANKS[u].map((_, i) => ({ u, i })));
    let n = opts.defaultN || 10;
    let phase = 'setup', questions = [], answers = [], current = 0, answered = false, lastResult = null, retryRound = false;
    let attempts = 0;

    function poolMax() { return Math.max(min, Math.min(max, pool().length)); }

    function build(list, retry) {
      if (!list.length) { phase = 'setup'; render(); return; } // nothing to ask: stay on the setup screen
      retryRound = !!retry;
      questions = list.map(x => ({ u: x.u, i: x.i, order: shuffle(window.QUIZ_BANKS[x.u][x.i].opts.map((_, k) => k)) }));
      answers = new Array(questions.length).fill(null);
      current = 0; answered = false; phase = 'question';
      render();
      container.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function start(count) {
      n = Math.max(min, Math.min(poolMax(), count || n));
      // spread questions evenly across the chosen units
      const byUnit = units.map(u => shuffle(window.QUIZ_BANKS[u].map((_, i) => ({ u, i }))));
      const picked = [];
      while (picked.length < n && byUnit.some(a => a.length)) {
        for (const a of shuffle(byUnit)) { if (a.length && picked.length < n) picked.push(a.pop()); }
      }
      build(shuffle(picked));
    }

    function score() { return answers.reduce((s, a, k) => s + (a !== null && a === window.QUIZ_BANKS[questions[k].u][questions[k].i].ans ? 1 : 0), 0); }

    function renderSetup() {
      const best = storeKey && LS.get(storeKey);
      const m = poolMax();
      if (n > m) n = m;
      container.innerHTML = `
        <div class="qz-center">
          <div class="qz-icon">📝</div>
          <h3 class="qz-title">${esc(opts.title ? opts.title() : T('Kuis Unit Ini', 'Unit Quiz'))}</h3>
          <p class="qz-desc">${esc(opts.desc ? opts.desc() : T('Uji pemahamanmu dengan soal pilihan ganda acak. Pilih jumlah soal, lalu mulai.', 'Test yourself with randomised multiple-choice questions. Choose how many, then start.'))}</p>
          ${best ? `<div class="qz-best">🏆 ${T('Skor terbaik', 'Best score')}: ${best.pct}% (${best.score}/${best.total})</div>` : ''}
          <div class="qz-count">
            <input type="range" min="${min}" max="${m}" step="1" value="${n}" aria-label="${T('Jumlah soal', 'Number of questions')}">
            <span class="qz-badge"><span data-n>${n}</span> ${T('soal', 'Qs')}</span>
          </div>
          <div class="qz-row"><button type="button" class="qz-btn" data-act="start" ${units.length ? '' : 'disabled'}>${T('Mulai Kuis', 'Start Quiz')} ▶</button></div>
          <div class="qz-hint">${T('Tips: tekan', 'Tip: press')} <kbd>1</kbd>–<kbd>4</kbd> ${T('untuk menjawab dan', 'to answer and')} <kbd>Enter</kbd> ${T('untuk lanjut.', 'to continue.')}</div>
        </div>`;
      const r = container.querySelector('input[type=range]');
      r.addEventListener('input', () => { n = +r.value; container.querySelector('[data-n]').textContent = n; });
      container.querySelector('[data-act=start]').addEventListener('click', () => start(n));
    }

    function renderQuestion() {
      const item = questions[current];
      const q = getQ(item.u, item.i);
      const chosen = answers[current];
      const total = questions.length;
      const done = answered ? current + 1 : current;
      container.innerHTML = `
        <div class="qz-top">
          <div class="qz-bar"><div style="width:${(done / total * 100).toFixed(1)}%"></div></div>
          <span class="qz-prog">${current + 1} / ${total}</span>
          <span class="qz-score-live">✓ ${score()}</span>
        </div>
        ${units.length > 1 ? `<div class="qz-tag">${esc(unitName(item.u))}</div>` : ''}
        <div class="quiz-question">${esc(q.q)}</div>
        <div class="qz-opts">${item.order.map((orig, k) => {
          let cls = '';
          if (answered) cls = orig === q.ans ? 'is-correct' : (orig === chosen ? 'is-wrong' : 'is-dim');
          return `<button type="button" class="quiz-opt ${cls}" data-k="${k}" ${answered ? 'disabled' : ''}><span class="qz-letter">${LETTERS[k]}</span><span>${esc(q.opts[orig])}</span></button>`;
        }).join('')}</div>
        <div class="qz-feedback">
          ${answered ? `<span class="qz-fb ${chosen === q.ans ? 'ok' : 'no'}">${chosen === q.ans ? T('✓ Benar!', '✓ Correct!') : T('✗ Kurang tepat. Jawaban benar: ', '✗ Not quite. Correct answer: ') + (chosen === q.ans ? '' : LETTERS[item.order.indexOf(q.ans)])}</span>
          <button type="button" class="qz-btn" data-act="next">${current + 1 < total ? T('Lanjut', 'Next') + ' →' : T('Lihat Hasil', 'See Results')}</button>` : ''}
        </div>`;
      container.querySelectorAll('.quiz-opt').forEach(b => b.addEventListener('click', () => pick(+b.dataset.k)));
      const nx = container.querySelector('[data-act=next]');
      if (nx) { nx.addEventListener('click', next); nx.focus({ preventScroll: true }); }
    }

    function pick(k) {
      if (answered || phase !== 'question') return;
      answers[current] = questions[current].order[k];
      answered = true;
      renderQuestion();
    }
    function next() {
      if (!answered) return;
      if (current + 1 < questions.length) { current++; answered = false; renderQuestion(); }
      else finish();
    }

    function finish() {
      phase = 'result';
      const s = score(), total = questions.length, pct = Math.round(s / total * 100);
      let newBest = false;
      // A "retry missed" round is practice only: it doesn't count as a best score, an attempt or a finished quiz.
      if (storeKey && !retryRound) {
        const best = LS.get(storeKey);
        if (!best || pct > best.pct || (pct === best.pct && total > best.total)) {
          LS.set(storeKey, { pct, score: s, total, at: Date.now() });
          newBest = true;
        }
      }
      lastResult = { newBest };
      // Count finished quizzes in Vercel Web Analytics (no personal data: unit, question count and score band only).
      try {
        if (typeof window.va === 'function' && !retryRound) {
          window.va('event', { name: 'quiz_complete', data: { unit: storeKey ? storeKey.replace('rf-quiz-best:', '').replace(/^kelas-.*/, 'kelas') : 'custom', questions: total, pct: Math.round(pct / 10) * 10 } });
        }
      } catch (e) { /* analytics is optional */ }
      if (!retryRound) attempts++;
      if (typeof opts.onFinish === 'function') {
        try { opts.onFinish({ score: s, total, pct, attempt: attempts, retry: retryRound }); } catch (e) { /* caller's problem */ }
      }
      render();
    }

    function renderResult() {
      const s = score(), total = questions.length, pct = Math.round(s / total * 100);
      const g = grade(pct);
      const wrong = questions.filter((q, k) => answers[k] !== window.QUIZ_BANKS[q.u][q.i].ans);
      let breakdown = '';
      if (units.length > 1) {
        const per = {};
        questions.forEach((q, k) => {
          per[q.u] = per[q.u] || { r: 0, t: 0 };
          per[q.u].t++;
          if (answers[k] === window.QUIZ_BANKS[q.u][q.i].ans) per[q.u].r++;
        });
        breakdown = `<div class="qz-section"><div class="qz-section-title">${T('Skor per Unit', 'Score by Unit')}</div>${
          Object.entries(per).map(([u, v]) => {
            const p = Math.round(v.r / v.t * 100), c = p >= 75 ? 'var(--green)' : p >= 55 ? 'var(--amber)' : 'var(--red)';
            return `<div class="qz-break"><span>${esc(unitName(u))}</span><div class="qz-break-bar"><div style="width:${p}%;background:${c}"></div></div><b style="color:${c};font-family:var(--mono)">${v.r}/${v.t}</b></div>`;
          }).join('')}</div>`;
      }
      const review = `<div class="qz-section"><div class="qz-section-title">${T('Tinjau Jawaban', 'Review Answers')}</div>${
        questions.map((item, k) => {
          const q = getQ(item.u, item.i), a = answers[k], ok = a === q.ans;
          return `<div class="qz-review ${ok ? 'ok' : 'no'}">
            <div class="qz-review-q">${k + 1}. ${esc(q.q)}</div>
            <div class="qz-review-a">${ok
              ? `<b class="ok">✓ ${esc(q.opts[q.ans])}</b>`
              : `${T('Jawabanmu', 'Your answer')}: <b class="no">${a === null ? '—' : esc(q.opts[a])}</b><br>${T('Jawaban benar', 'Correct answer')}: <b class="ok">${esc(q.opts[q.ans])}</b>`}</div>
          </div>`;
        }).join('')}</div>`;
      container.innerHTML = `
        <div class="qz-center">
          <div class="qz-icon">${g.icon}</div>
          <div class="qz-title" style="color:${g.c}">${g.t}</div>
          <div class="qz-result-score" style="color:${g.c}">${s} / ${total}</div>
          <div class="qz-result-pct" style="color:${g.c}">${pct}%</div>
          <div class="qz-result-bar"><div style="width:${pct}%;background:${g.c}"></div></div>
          ${lastResult && lastResult.newBest && storeKey ? `<div class="qz-best">🏆 ${T('Skor terbaik baru tersimpan!', 'New best score saved!')}</div>` : ''}
          <div class="qz-result-msg">${g.m}</div>
          <div class="qz-row">
            <button type="button" class="qz-btn" data-act="again">${T('Ulangi Kuis', 'Try Again')} ↺</button>
            ${wrong.length && wrong.length < total ? `<button type="button" class="qz-btn qz-ghost" data-act="wrong">${T('Ulangi yang Salah', 'Retry Missed')} (${wrong.length})</button>` : ''}
            <button type="button" class="qz-btn qz-ghost" data-act="setup">${opts.setupLabel ? opts.setupLabel() : T('Ubah Jumlah Soal', 'Change Number')}</button>
          </div>
        </div>
        ${breakdown}${review}`;
      container.querySelector('[data-act=again]').addEventListener('click', () => start(questions.length));
      const w = container.querySelector('[data-act=wrong]');
      if (w) w.addEventListener('click', () => { lastResult = null; build(shuffle(wrong.map(q => ({ u: q.u, i: q.i }))), true); });
      container.querySelector('[data-act=setup]').addEventListener('click', () => { phase = 'setup'; if (opts.onSetup) opts.onSetup(); render(); });
    }

    function render() {
      if (phase === 'setup') renderSetup();
      else if (phase === 'question') renderQuestion();
      else renderResult();
    }

    function onKey(e) {
      if (phase !== 'question' || !container.offsetParent) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return; // leave Ctrl+C and other shortcuts alone
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
      const k = e.key.toLowerCase();
      const idx = '1234'.indexOf(k) !== -1 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (!answered && idx !== -1 && k.length === 1) { e.preventDefault(); pick(idx); }
      else if (answered && (k === 'enter' || k === 'arrowright' || k === ' ')) {
        if (e.target && e.target.closest && e.target.closest('[data-act=next]') && k !== 'arrowright') return; // button handles it
        e.preventDefault(); next();
      }
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('rf:lang', render);

    render();
    return {
      setUnits(list) { units.length = 0; list.map(bankId).filter(u => window.QUIZ_BANKS[u]).forEach(u => units.push(u)); if (phase === 'setup') render(); },
      setMax(m) { max = m; if (phase === 'setup') render(); },
      start, render,
      get phase() { return phase; },
      poolSize() { return pool().length; },
    };
  }

  window.RFQuiz = { create, getQ, bankId };
  window.initQuiz = function (unitId, containerId) {
    return create({ container: containerId, units: [unitId], max: 20 });
  };
})();
