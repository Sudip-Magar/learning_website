/* Laravel Lab: page shell, lessons, editor, runners and panels. */
(function () {
  const LAB = window.LAB;
  const PHP_WASM = 'https://cdn.jsdelivr.net/npm/php-wasm@0.2.0/PhpWeb.mjs';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

  /* ------------------------------------------------------------ storage */
  const KEY = 'laravelLab.v1';
  let store = { done: {}, code: {}, steps: {}, hints: {}, last: null };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  /* ------------------------------------------------------------ lessons */
  let lessons = [], byId = {}, trackById = {};
  function indexLessons() {
    lessons = [];
    for (const t of LAB.tracks) {
      trackById[t.id] = t;
      t.lessons.forEach((l, i) => { l.track = t.id; l.index = i; lessons.push(l); byId[l.id] = l; });
    }
  }
  const doneCount = (t) => t.lessons.filter((l) => store.done[l.id]).length;
  const firstOpen = (t) => t.lessons.find((l) => !store.done[l.id]) || t.lessons[0];
  const GROUPS = [
    { id: 'web', title: 'Web basics' },
    { id: 'libs', title: 'CSS & JS libraries' },
    { id: 'react', title: 'React & Next.js' },
    { id: 'laravel', title: 'PHP & Laravel' },
  ];
  const groupOf = (t) => t.group || 'laravel';
  const tracksIn = (g) => LAB.tracks.filter((t) => groupOf(t) === g && t.lessons.length);
  const FRAME_KINDS = ['web', 'react', 'next'];
  const isFrame = (l) => FRAME_KINDS.includes(l.kind);

  /* ------------------------------------------------------------ PHP runtime */
  let phpPromise = null;
  function getPhp() {
    if (!phpPromise) {
      phpPromise = (async () => {
        const { PhpWeb } = await import(PHP_WASM);
        const php = new PhpWeb({ version: '8.4' });
        await new Promise((resolve, reject) => {
          php.addEventListener('ready', resolve, { once: true });
          setTimeout(() => reject(new Error('The PHP runtime did not start within 2 minutes. Check your connection and reload.')), 120000);
        });
        return php;
      })();
      phpPromise.catch(() => { phpPromise = null; });
    }
    return phpPromise;
  }
  let chain = Promise.resolve();
  function runPhp(script) {
    const job = chain.then(async () => {
      const php = await getPhp();
      const out = [];
      const onOut = (e) => out.push(...(Array.isArray(e.detail) ? e.detail : [e.detail]));
      php.addEventListener('output', onOut);
      php.addEventListener('error', onOut);
      try {
        await php.refresh();
        await php.run(script);
        await new Promise((r) => setTimeout(r, 0));
      } finally {
        php.removeEventListener('output', onOut);
        php.removeEventListener('error', onOut);
      }
      return out.join('');
    });
    chain = job.catch(() => {});
    return job;
  }
  const preludeCache = {};
  function getPrelude(name) {
    if (location.protocol === 'file:' && LAB.preludes && LAB.preludes[name]) return Promise.resolve(LAB.preludes[name]);
    return (preludeCache[name] ??= fetch('preludes/' + name + '.php.txt').then((r) => {
      if (!r.ok) throw new Error('Could not load preludes/' + name + '.php.txt');
      return r.text();
    }).catch((e) => {
      delete preludeCache[name];
      if (LAB.preludes && LAB.preludes[name]) return LAB.preludes[name];
      throw e;
    }));
  }
  async function phpScript(lesson, code, tests, after, extra) {
    const names = ['base', ...(lesson.prelude || (lesson.kind === 'livewire' ? ['laravel', 'livewire'] : []))];
    const preludes = await Promise.all(names.map(getPrelude));
    if (extra) preludes.push('<?php\n' + extra);
    return LAB.buildPhp({ preludes, code, tests: tests || '', after: after || '' });
  }

  /* ------------------------------------------------------------ toast & modal */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }
  function confirmBox(title, text, okLabel) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'modal-back';
      back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mh"><h3 id="mh">${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="btn" data-a="0">Cancel</button><button class="btn primary" data-a="1">${esc(okLabel)}</button></div></div>`;
      const close = (v) => { back.remove(); resolve(v); };
      back.addEventListener('click', (e) => { if (e.target === back) close(false); const a = e.target.closest('[data-a]'); if (a) close(a.dataset.a === '1'); });
      back.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(false); });
      document.body.appendChild(back);
      $('[data-a="1"]', back).focus();
    });
  }

  /* ------------------------------------------------------------ header */
  function renderHeader(activeTrack) {
    const activeGroup = activeTrack && trackById[activeTrack] ? groupOf(trackById[activeTrack]) : null;
    $('#topNav').innerHTML = GROUPS.filter((g) => tracksIn(g.id).length).map((g) => {
      const ts = tracksIn(g.id);
      const t = (activeGroup === g.id && trackById[activeTrack]) || ts.find((x) => doneCount(x) < x.lessons.length) || ts[0];
      return `<a href="#${firstOpen(t).id}" title="${esc(ts.map((x) => x.title).join(', '))}" ${g.id === activeGroup ? 'aria-current="true"' : ''}>${esc(g.title)}</a>`;
    }).join('');
    const done = lessons.filter((l) => store.done[l.id]).length;
    $('#topProgress').innerHTML = `<b>${done}</b><span class="long"> of ${lessons.length} lessons done</span><span class="short">/${lessons.length}</span>`;
  }

  /* ------------------------------------------------------------ home */
  function renderHome() {
    current && current.dispose();
    current = null;
    renderHeader(null);
    document.body.classList.remove('in-lesson');
    $('#menuBtn').style.visibility = 'hidden';
    document.title = 'Code Lab';
    const last = store.last && byId[store.last];
    const next = last && !store.done[last.id] ? last : lessons.find((l) => !store.done[l.id]) || lessons[0];
    $('#app').innerHTML = `
      <section class="home-hero">
        <div>
          <h1>Learn web development by writing it, and watch what it does</h1>
          <p>Every lesson explains how a feature works under the hood, then hands you the keyboard. You write real HTML, CSS, JavaScript, React, Next.js, PHP and Laravel code, run it in your browser, and the checks tell you when it works.</p>
          <p>Next to your code you see the live page, the console, what the server rendered, the database tables, and each request going over the wire.</p>
          <div class="cta">
            ${next ? `<a class="btn primary" href="#${next.id}">${store.last ? 'Continue' : 'Start'}: ${esc(next.title)}</a>` : ''}
            <a class="btn" href="#tracks">See all tracks</a>
          </div>
        </div>
        <div class="bench" aria-label="Example: a lesson run">
          <div class="bench-head"><i></i><i></i><i></i>&nbsp; spatie-assign.php</div>
          <div class="bench-body">
<pre class="bench-code"><span class="k">$writer</span> = Role::create([
  <span class="s">'name'</span> => <span class="s">'writer'</span>]);
<span class="k">$writer</span>->givePermissionTo(
  <span class="s">'edit articles'</span>);

<span class="k">$ana</span>->assignRole(<span class="s">'writer'</span>);
<span class="k">$ana</span>->can(<span class="s">'edit articles'</span>);
<span class="c">// true</span></pre>
            <div class="bench-out">
              <div class="row"><span class="badge ok">✓</span> Ana can edit articles</div>
              <div class="row"><span class="badge">trace</span> Gate: can User #1 'edit articles'? → ALLOWED</div>
              <table><tr><th colspan="3">model_has_roles</th></tr><tr><th>role_id</th><th>model_type</th><th>model_id</th></tr><tr><td>1</td><td>User</td><td>1</td></tr></table>
            </div>
          </div>
        </div>
      </section>
      <section class="tracks" id="tracks">
        ${GROUPS.filter((g) => tracksIn(g.id).length).map((g) => `<h2 id="group-${g.id}">${esc(g.title)}</h2>
        <div class="track-grid">
          ${tracksIn(g.id).map((t) => {
            const d = doneCount(t);
            return `<article class="track">
              <h3>${esc(t.title)} <small>${d} / ${t.lessons.length}</small></h3>
              <p>${esc(t.blurb || '')}</p>
              <div class="meter" role="img" aria-label="${d} of ${t.lessons.length} done"><span style="width:${(d / t.lessons.length) * 100}%"></span></div>
              <ul class="lesson-list">${t.lessons.map((l) => `<li><a href="#${l.id}"><span class="dot ${store.done[l.id] ? 'done' : ''}"></span>${esc(l.title)}</a></li>`).join('')}</ul>
            </article>`;
          }).join('')}
        </div>`).join('')}
      </section>
      <section class="home-note">
        <p>HTML, CSS and JavaScript lessons run in a real browser frame next to the editor. React and Next.js code is compiled in your browser with Babel; React 19 loads from a CDN. PHP runs inside your browser with WebAssembly (php-wasm, PHP 8.4): the first PHP lesson downloads about 13 MB once.</p>
        <p>Next.js, Laravel, Livewire and the Laravel packages run on small teaching versions of their real APIs, so the code you write is the code you'd write in a real app. Each lesson's "real project" section shows the real install steps, files and commands.</p>
        <p>Progress and your code are saved in this browser.</p>
      </section>`;
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------ editor */
  function makeEditor(host, onChange, onRun) {
    let docs = {}, active = null, cm = null, ta = null, values = {};
    if (window.CodeMirror) {
      cm = window.CodeMirror(host, {
        lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true,
        extraKeys: {
          'Ctrl-Enter': onRun, 'Cmd-Enter': onRun,
          Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(c.getOption('indentUnit')))),
          'Shift-Tab': (c) => c.indentSelection('subtract'),
        },
      });
      cm.on('change', () => active && onChange(active, cm.getValue()));
    } else {
      ta = document.createElement('textarea');
      ta.className = 'plain';
      ta.spellcheck = false;
      ta.setAttribute('aria-label', 'Code editor');
      host.appendChild(ta);
      ta.addEventListener('input', () => { values[active] = ta.value; onChange(active, ta.value); });
      ta.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); }
        if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); values[active] = ta.value; onChange(active, ta.value); }
      });
    }
    return {
      open(key, value, mode) {
        if (cm) {
          const unit = /php/.test(mode) ? 4 : 2;
          cm.setOption('indentUnit', unit); cm.setOption('tabSize', unit);
          if (!docs[key]) docs[key] = window.CodeMirror.Doc(value, mode);
          active = key;
          cm.swapDoc(docs[key]);
          setTimeout(() => cm.refresh(), 0);
        } else {
          values[key] ??= value;
          active = key;
          ta.value = values[key];
        }
      },
      set(key, value) {
        if (cm) { if (docs[key]) docs[key].setValue(value); }
        else { values[key] = value; if (key === active) ta.value = value; }
      },
      refresh() { cm && cm.refresh(); },
      focus() { cm ? cm.focus() : ta.focus(); },
    };
  }

  /* ------------------------------------------------------------ JS checks helper */
  function makeTester(host, sim) {
    const results = [];
    const el = (s) => {
      const e = typeof s === 'string' ? host.querySelector(s) : s;
      if (!e) throw new Error('Nothing in the page matches ' + s);
      return e;
    };
    const settle = async (ms) => {
      await new Promise((r) => setTimeout(r, ms ?? (sim ? 220 : 40)));
      if (sim) await sim.idle();
      if (window.Alpine) await new Promise((r) => window.Alpine.nextTick(r));
      await new Promise((r) => setTimeout(r, 10));
    };
    const t = {
      root: host, sim, results,
      $: (s) => host.querySelector(s),
      $$: (s) => [...host.querySelectorAll(s)],
      text: (s) => ((s ? host.querySelector(s) : host)?.textContent || '').replace(/\s+/g, ' ').trim(),
      visible(s) {
        const e = typeof s === 'string' ? host.querySelector(s) : s;
        if (!e) return false;
        for (let n = e; n && n !== host; n = n.parentElement) if (getComputedStyle(n).display === 'none' || n.hidden) return false;
        return true;
      },
      async click(s) { el(s).click(); await settle(); },
      async type(s, value) {
        const e = el(s);
        e.focus && e.focus();
        e.value = value;
        e.dispatchEvent(new Event('input', { bubbles: true }));
        e.dispatchEvent(new Event('change', { bubbles: true }));
        e.blur && e.blur();
        e.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        await settle();
      },
      async tick(s, on = true) { const e = el(s); e.checked = on; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await settle(); },
      async select(s, value) { const e = el(s); e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await settle(); },
      async press(s, key) { el(s).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); await settle(); },
      async submit(s) { const f = el(s); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await settle(); },
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      settle,
      data: () => (sim && sim.snapshot ? sim.snapshot.data : null),
      log: [],
      ok(cond, msg) { results.push({ ok: !!cond, msg }); return !!cond; },
    };
    return t;
  }

  async function runJsChecks(lesson, host, sim, t) {
    try {
      await lesson.tests(t);
    } catch (e) {
      t.results.push({ ok: false, msg: 'A check could not finish: ' + (e && e.message || e) });
    }
    if (sim && sim.lastError) t.results.push({ ok: false, msg: 'Your component returned an error: ' + sim.lastError });
    return t.results;
  }

  /* ------------------------------------------------------------ Alpine mounting */
  function mountHtml(host, html) {
    if (window.Alpine && window.Alpine.destroyTree) [...host.children].forEach((c) => { try { window.Alpine.destroyTree(c); } catch (e) {} });
    host.innerHTML = '';
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const scripts = [...tpl.content.querySelectorAll('script')];
    scripts.forEach((s) => s.remove());
    const errors = [];
    for (const s of scripts) {
      if (s.src) continue;
      const orig = document.addEventListener;
      document.addEventListener = function (type, fn, ...rest) {
        if (type === 'alpine:init' && window.Alpine) { fn(); return; }
        return orig.call(this, type, fn, ...rest);
      };
      try { new Function(s.textContent)(); } catch (e) { errors.push(e); } finally { document.addEventListener = orig; }
    }
    host.appendChild(tpl.content);
    if (errors.length) {
      const box = document.createElement('div');
      box.className = 'lw-error';
      box.textContent = 'Script error: ' + errors.map((e) => e.message).join('\n');
      host.appendChild(box);
    }
    return errors;
  }

  /* ------------------------------------------------------------ lesson view */
  let current = null;

  const FILES = {
    php: (l) => [{ key: 'php', name: l.file || 'main.php', mode: 'application/x-httpd-php' }],
    alpine: (l) => [{ key: 'html', name: l.file || 'index.html', mode: 'htmlmixed' }],
    livewire: (l) => [
      { key: 'php', name: 'app/Livewire/' + (l.component || 'Component') + '.php', mode: 'application/x-httpd-php' },
      { key: 'blade', name: 'resources/views/livewire/' + kebab(l.component || 'component') + '.blade.php', mode: 'htmlmixed' },
    ],
  };
  const DEFAULT_FILE = { web: 'index.html', react: 'App.jsx', next: 'app/page.jsx' };
  const modeFor = (name) => /\.php$/.test(name) ? 'application/x-httpd-php' : /\.html?$/.test(name) ? 'htmlmixed' : /\.css$/.test(name) ? 'css' : /\.jsx$/.test(name) ? 'jsx' : 'javascript';
  const asFiles = (l, v) => {
    if (isFrame(l)) return typeof v === 'string' ? { [DEFAULT_FILE[l.kind]]: v } : { ...(v || {}) };
    return l.kind === 'livewire' ? { ...v } : l.kind === 'alpine' ? { html: v } : { php: v };
  };
  LAB.asFiles = (l, v) => asFiles(l, v);
  for (const k of FRAME_KINDS) FILES[k] = (l) => {
    const names = [...new Set([...Object.keys(asFiles(l, l.starter)), ...Object.keys(asFiles(l, l.solution))])];
    return names.map((n) => ({ key: n, name: n, mode: modeFor(n) }));
  };

  function renderLesson(lesson) {
    current && current.dispose();
    store.last = lesson.id;
    save();
    const track = trackById[lesson.track];
    renderHeader(track.id);
    document.body.classList.add('in-lesson');
    $('#menuBtn').style.visibility = '';
    document.title = lesson.title + ' · Code Lab';
    const pos = lessons.indexOf(lesson);
    const prev = lessons[pos - 1], next = lessons[pos + 1];
    const files = FILES[lesson.kind](lesson);
    const starter = asFiles(lesson, lesson.starter);
    const solution = asFiles(lesson, lesson.solution);
    const code = Object.assign({}, starter, store.code[lesson.id] || {});
    const stepsTicked = store.steps[lesson.id] || [];
    const hintsShown = store.hints[lesson.id] || 0;

    const panels = lesson.kind === 'php'
      ? [['checks', 'Checks'], ['output', 'Output'], ['trace', 'What happened'], ['tables', 'Database']]
      : lesson.kind === 'next' ? [['preview', 'Preview'], ['trace', 'What happened'], ['console', 'Console'], ['checks', 'Checks']]
      : isFrame(lesson) ? [['preview', 'Preview'], ['console', 'Console'], ['checks', 'Checks']]
      : lesson.kind === 'alpine'
        ? [['preview', 'Preview'], ['checks', 'Checks']]
        : [['preview', 'Preview'], ['network', 'Network'], ['checks', 'Checks'], ['tables', 'Database']];

    $('#app').innerHTML = `
      <div class="lesson view-guide" id="lesson">
        <nav class="rail" id="rail" aria-label="Lessons">
          <div class="rail-groups">${GROUPS.filter((g) => tracksIn(g.id).length).map((g) => `<a href="#${firstOpen(tracksIn(g.id)[0]).id}" class="${g.id === groupOf(track) ? 'on' : ''}">${esc(g.title)}</a>`).join('')}</div>
          ${tracksIn(groupOf(track)).map((t) => `<h4>${esc(t.title)}</h4>${t.lessons.map((l) => `<a href="#${l.id}" ${l.id === lesson.id ? 'aria-current="true"' : ''}><span class="dot ${store.done[l.id] ? 'done' : ''}" data-dot="${l.id}"></span>${esc(l.title)}</a>`).join('')}`).join('')}
        </nav>
        <article class="guide" id="guide">
          <div class="crumb">${esc(track.title)} · lesson ${lesson.index + 1} of ${track.lessons.length}</div>
          <h1>${esc(lesson.title)}</h1>
          <h2><span class="num">1</span> How it works</h2>
          <div class="prose">${lesson.intro || ''}</div>
          <h2><span class="num">2</span> Your task</h2>
          <ol class="steps">${(lesson.steps || []).map((s, i) => `<li class="${stepsTicked[i] ? 'ticked' : ''}"><input type="checkbox" data-step="${i}" aria-label="Mark step ${i + 1} done" ${stepsTicked[i] ? 'checked' : ''}><div class="body">${s}</div></li>`).join('')}</ol>
          <p class="empty desk-only" style="margin-top:10px">Press <b>Run</b> or <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to check your work.</p>
          <div class="section-actions m-only"><button class="btn primary" data-goto="code">Write the code →</button></div>
          <div class="done-banner ${store.done[lesson.id] ? 'show' : ''}" id="doneBanner">
            <strong>Lesson complete.</strong> Every check passes.
            ${lesson.try && lesson.try.length ? ' Try the experiments below before moving on.' : ''}
            ${next ? `<div class="section-actions"><a class="btn dark small" href="#${next.id}">Next: ${esc(next.title)}</a></div>` : ''}
          </div>
          ${lesson.try && lesson.try.length ? `<h2><span class="num">+</span> Try this</h2><ul>${lesson.try.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
          <h2><span class="num">3</span> Stuck?</h2>
          <div class="hint-box" id="hints"></div>
          <div class="section-actions">
            <button class="btn small" id="hintBtn"></button>
            <button class="btn small ghost" id="solBtn">Show the solution</button>
          </div>
          <div id="solution"></div>
          <details class="real" open><summary>${esc(track.realTitle || 'In a real Laravel app')}</summary><div class="inner prose">${lesson.real || ''}</div></details>
          <div class="lesson-foot">
            ${prev ? `<a class="btn small" href="#${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}
            ${next ? `<a class="btn small" href="#${next.id}">${esc(next.title)} →</a>` : ''}
          </div>
        </article>
        <section class="work" aria-label="Workbench">
          <div class="toolbar">
            <div class="file-tabs" role="tablist" aria-label="Files">${files.map((f, i) => `<button class="file-tab" role="tab" data-file="${f.key}" aria-selected="${i === 0}">${esc(f.name)}</button>`).join('')}</div>
            <button class="btn small ghost" id="resetBtn" title="Put the starter code back">Reset</button>
          </div>
          <div class="editor-wrap" id="editor"></div>
          <div class="run-bar">
            <button class="btn primary" id="runBtn">Run ▶</button>
            <span class="status" id="status">${lesson.kind === 'php' ? 'PHP loads the first time you press Run.' : lesson.kind === 'react' || lesson.kind === 'next' ? 'Your JSX is compiled in the browser when you press Run.' : 'Press Run to see it work.'}</span>
          </div>
          <div class="panels">
            <div class="panel-tabs" role="tablist" aria-label="Results">${panels.map(([k, label], i) => `<button class="panel-tab" role="tab" data-panel="${k}" aria-selected="${i === 0}">${label} <span class="badge" data-badge="${k}" hidden></span></button>`).join('')}</div>
            <div class="panel-body" id="panelBody">
              ${panels.map(([k], i) => `<div data-pane="${k}" ${i === 0 ? '' : 'hidden'}>${paneIntro(k, lesson)}</div>`).join('')}
            </div>
          </div>
        </section>
        <nav class="m-tabs" aria-label="Lesson views">
          <button data-goto="guide" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>Learn</button>
          <button data-goto="code" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>Code</button>
          <button data-goto="result" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 9h18"/></svg>Result <span class="badge" data-badge="m-result" hidden></span></button>
        </nav>
      </div>`;

    const state = { lesson, code, running: false, sim: null, previewHost: null, log: [] };
    const editor = makeEditor($('#editor'), (key, value) => {
      state.code[key] = value;
      clearTimeout(state.saveT);
      state.saveT = setTimeout(() => { store.code[lesson.id] = { ...state.code }; save(); }, 300);
      if (lesson.kind === 'web') { clearTimeout(state.liveT); state.liveT = setTimeout(() => run(state, { quiet: true, live: true }), 700); }
    }, () => run(state));
    state.editor = editor;
    const openFile = (key) => {
      const f = files.find((x) => x.key === key);
      $$('.file-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.file === key)));
      editor.open(key, state.code[key] ?? '', f.mode);
    };
    openFile(files[0].key);
    $$('.file-tab').forEach((b) => b.addEventListener('click', () => openFile(b.dataset.file)));
    $$('.panel-tab').forEach((b) => b.addEventListener('click', () => showPane(b.dataset.panel)));
    $('#runBtn').addEventListener('click', () => run(state));
    state.setView = (v) => {
      const el = $('#lesson');
      if (!el) return;
      el.classList.remove('view-guide', 'view-code', 'view-result');
      el.classList.add('view-' + v);
      $$('.m-tabs [data-goto]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.goto === v)));
      if (v === 'code') setTimeout(() => editor.refresh(), 0);
    };
    $$('[data-goto]').forEach((b) => b.addEventListener('click', () => state.setView(b.dataset.goto)));
    $('#resetBtn').addEventListener('click', async () => {
      if (!(await confirmBox('Reset this lesson’s code?', 'Your code for this lesson is replaced by the starter code. This cannot be undone.', 'Reset code'))) return;
      Object.assign(state.code, starter);
      for (const f of files) editor.set(f.key, starter[f.key] ?? '');
      delete store.code[lesson.id];
      save();
      toast('Starter code restored');
    });
    $$('[data-step]').forEach((cb) => cb.addEventListener('change', () => {
      const arr = store.steps[lesson.id] || [];
      arr[Number(cb.dataset.step)] = cb.checked;
      store.steps[lesson.id] = arr;
      cb.closest('li').classList.toggle('ticked', cb.checked);
      save();
    }));

    // hints
    const hints = lesson.hints || [];
    const drawHints = () => {
      const n = store.hints[lesson.id] || 0;
      $('#hints').innerHTML = hints.slice(0, n).map((h, i) => `<div class="hint"><b>Hint ${i + 1}.</b> ${h}</div>`).join('');
      const btn = $('#hintBtn');
      btn.hidden = n >= hints.length;
      btn.textContent = n === 0 ? `Show a hint (${hints.length} available)` : `Show hint ${n + 1} of ${hints.length}`;
    };
    $('#hintBtn').addEventListener('click', () => { store.hints[lesson.id] = Math.min(hints.length, (store.hints[lesson.id] || 0) + 1); save(); drawHints(); });
    drawHints();
    $('#solBtn').addEventListener('click', () => {
      const box = $('#solution');
      if (box.innerHTML) { box.innerHTML = ''; $('#solBtn').textContent = 'Show the solution'; return; }
      $('#solBtn').textContent = 'Hide the solution';
      box.innerHTML = files.map((f) => `<p class="empty" style="margin:14px 0 6px"><code>${esc(f.name)}</code></p><pre><code>${esc(solution[f.key] || '')}</code></pre>`).join('') +
        `<div class="section-actions"><button class="btn small" id="loadSol">Load the solution into the editor</button></div>`;
      $('#loadSol').addEventListener('click', async () => {
        if (!(await confirmBox('Replace your code with the solution?', 'Your current code for this lesson will be overwritten. Reading the solution first and typing it yourself sticks better.', 'Load solution'))) return;
        for (const f of files) { state.code[f.key] = solution[f.key] || ''; editor.set(f.key, state.code[f.key]); }
        store.code[lesson.id] = { ...state.code };
        save();
        toast('Solution loaded. Press Run.');
      });
    });

    // preview tools for livewire
    if (lesson.kind === 'livewire') setupLivewirePane(state);
    if (lesson.kind === 'alpine') state.previewHost = $('[data-pane=preview] .preview-host');
    if (isFrame(lesson)) setupFramePane(state);

    $('#rail').addEventListener('click', (e) => { if (e.target.closest('a')) closeRail(); });
    $('#guide').scrollTop = 0;
    const here = $('#rail a[aria-current=true]');
    if (here) $('#rail').scrollTop = here.offsetTop - 120;

    current = {
      lesson,
      dispose() {
        clearTimeout(state.saveT);
        clearTimeout(state.liveT);
        state.frame && state.frame.destroy();
        state.disposed = true;
        store.code[lesson.id] = { ...state.code };
        save();
        state.sim && state.sim.destroy();
      },
    };
    if (lesson.kind !== 'php') setTimeout(() => run(state, { quiet: true }), 50);
  }

  function paneIntro(k, lesson) {
    switch (k) {
      case 'checks': return '<p class="empty">Run your code to see which checks pass.</p>';
      case 'output': return '<p class="empty">Whatever your code echoes appears here.</p>';
      case 'trace': if (lesson.kind === 'next') return '<p class="empty">What the Next.js server and the browser did: which route matched, which components rendered on the server, which went to the browser, server actions and route handlers.</p>';
        return '<p class="empty">A step-by-step story of what the framework did during your run: middleware, gate decisions, events, queries.</p>';
      case 'tables': return '<p class="empty">The in-memory database, table by table, after your code ran.</p>';
      case 'preview': if (isFrame(lesson)) return framePaneHtml(lesson);
        return lesson.kind === 'livewire'
        ? `<div class="preview-tools"><label>Network delay <select id="latency"><option value="0">none</option><option value="400" selected>400 ms</option><option value="1200">1.2 s</option></select></label><button class="btn small ghost" id="tamperBtn" title="Change the stored snapshot the way someone could in DevTools">Tamper with the snapshot</button><button class="btn small ghost" id="remountBtn">Remount</button></div><div class="preview-host" aria-live="polite"></div>`
        : '<div class="preview-host" aria-live="polite"></div>';
      case 'console': return '<p class="empty">console.log() output, errors and network requests from the preview show up here.</p><ol class="console" id="console"></ol>';
      case 'network': return '<p class="empty">Each server round-trip appears here: what the browser sent, what PHP did, and what came back.</p><ol class="net" id="net"></ol>';
    }
    return '';
  }

  function showPane(k) {
    $$('.panel-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.panel === k)));
    $$('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== k; });
  }
  function badge(k, text, cls) {
    const b = $(`[data-badge="${k}"]`);
    if (!b) return;
    b.hidden = text === '' || text == null;
    b.textContent = text;
    b.className = 'badge' + (cls ? ' ' + cls : '');
    if (k === 'checks') badge('m-result', text, cls);
  }
  function setStatus(text, cls) {
    const s = $('#status');
    if (!s) return;
    s.textContent = text;
    s.className = 'status' + (cls ? ' ' + cls : '');
  }

  /* ------------------------------------------------------------ panes */
  function drawChecks(checks, note) {
    const pane = $('[data-pane=checks]');
    if (!pane) return;
    const okN = checks.filter((c) => c.ok).length;
    pane.innerHTML = (note ? `<p class="empty">${note}</p>` : '') + (checks.length
      ? `<ul class="checks">${checks.map((c) => `<li class="${c.ok ? 'ok' : 'bad'}"><span class="mark">${c.ok ? '✓' : '✗'}</span><span>${esc(c.msg)}</span></li>`).join('')}</ul>`
      : '<p class="empty">No checks ran.</p>');
    badge('checks', checks.length ? `${okN}/${checks.length}` : '', checks.length && okN === checks.length ? 'ok' : 'bad');
  }
  function drawOutput(text) {
    const pane = $('[data-pane=output]');
    if (!pane) return;
    pane.innerHTML = text.trim() ? `<pre class="output">${esc(text)}</pre>` : '<p class="empty">Your code did not echo anything.</p>';
    badge('output', text.trim() ? '•' : '');
  }
  const KIND = { ok: 'ok', deny: 'deny', sql: 'sql', event: 'event', step: 'step', info: 'info' };
  function traceHtml(trace) {
    return `<ol class="trace">${trace.map((t) => `<li><span class="k k-${KIND[t.kind] || 'info'}">${esc(t.kind || 'info')}</span><span>${esc(t.msg)}</span></li>`).join('')}</ol>`;
  }
  function drawTrace(trace) {
    const pane = $('[data-pane=trace]');
    if (!pane) return;
    pane.innerHTML = trace && trace.length ? traceHtml(trace) : '<p class="empty">Nothing was traced in this run.</p>';
    badge('trace', trace && trace.length ? String(trace.length) : '');
  }
  function drawTables(tables) {
    const pane = $('[data-pane=tables]');
    if (!pane) return;
    if (!tables || !Object.keys(tables).length) { pane.innerHTML = '<p class="empty">No tables yet. Create one with <code>Schema::create()</code>.</p>'; badge('tables', ''); return; }
    let count = 0;
    pane.innerHTML = `<div class="db">${Object.entries(tables).map(([db, tbls]) => `
      <section><div class="db-name">${esc(db)}</div><div class="db-tables">${Object.entries(tbls || {}).map(([name, t]) => {
        const rows = Array.isArray(t) ? t : (t.rows || []);
        const cols = Array.isArray(t) ? [...new Set(rows.flatMap((r) => Object.keys(r)))] : (t.columns || []);
        count++;
        return `<div class="db-table"><h5>${esc(name)} <small>${rows.length} row${rows.length === 1 ? '' : 's'}</small></h5>${rows.length
          ? `<div class="scroll"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => r[c] === null || r[c] === undefined ? '<td class="null">null</td>' : `<td title="${esc(typeof r[c] === 'object' ? JSON.stringify(r[c]) : r[c])}">${esc(typeof r[c] === 'object' ? JSON.stringify(r[c]) : r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
          : `<div class="none">empty · columns: ${cols.map(esc).join(', ')}</div>`}</div>`;
      }).join('') || '<div class="none">no tables</div>'}</div></section>`).join('')}</div>`;
    badge('tables', String(count));
  }

  /* ------------------------------------------------------------ frame pane (web, react, next) */
  function framePaneHtml(lesson) {
    const bar = lesson.kind === 'next'
      ? `<div class="addr"><button class="icon-btn sm" data-nav="back" aria-label="Back">←</button><button class="icon-btn sm" data-nav="forward" aria-label="Forward">→</button><button class="icon-btn sm" data-nav="reload" aria-label="Reload">⟳</button><form class="addr-form"><span class="host">localhost:3000</span><input id="addrInput" aria-label="Address" value="${esc(lesson.startUrl || '/')}" spellcheck="false" autocomplete="off"></form><span class="addr-title" id="addrTitle"></span></div>`
      : `<div class="addr vp-bar"><span class="vp-label">Width</span>${[['', 'Full'], ['768', 'Tablet 768'], ['375', 'Phone 375']].map(([w, l], i) => `<button class="vp ${i === 0 ? 'on' : ''}" data-vp="${w}">${l}</button>`).join('')}<span class="addr-title" id="addrTitle"></span></div>`;
    return `<div class="frame-pane">${bar}<div class="frame-host" id="frameHost"></div></div>`;
  }
  function setupFramePane(state) {
    const pane = $('[data-pane=preview]');
    pane.classList.add('fill');
    $$('[data-vp]', pane).forEach((b) => b.addEventListener('click', () => {
      $$('[data-vp]', pane).forEach((x) => x.classList.toggle('on', x === b));
      state.vp = b.dataset.vp ? Number(b.dataset.vp) : null;
      if (state.frame) state.frame.iframe.style.width = state.vp ? state.vp + 'px' : '';
    }));
    const nav = (fn) => { const w = state.frame && state.frame.win && state.frame.win.__labNext; if (w) fn(w); };
    $$('[data-nav]', pane).forEach((b) => b.addEventListener('click', () => nav((n) => n[b.dataset.nav]())));
    const form = $('.addr-form', pane);
    form && form.addEventListener('submit', (e) => {
      e.preventDefault();
      let v = $('#addrInput').value.trim().replace(/^https?:\/\/localhost:3000/, '') || '/';
      if (!v.startsWith('/')) v = '/' + v;
      nav((n) => n.navigate(v));
    });
  }
  const consoleLine = (e) => `<li class="lv-${esc(e.level)}">${e.side && e.side !== 'browser' ? `<span class="side side-${esc(e.side)}">${esc(e.side)}</span>` : e.level === 'net' ? '<span class="side side-net">fetch</span>' : ''}<pre>${esc(e.text)}</pre>${e.where ? `<span class="src">${esc(e.where)}</span>` : ''}</li>`;
  function drawConsole(logs) {
    const list = $('#console');
    if (!list) return;
    list.innerHTML = logs.map(consoleLine).join('');
    const errs = logs.filter((l) => l.level === 'error').length;
    badge('console', logs.length ? String(logs.length) : '', errs ? 'bad' : '');
    const intro = list.previousElementSibling;
    if (intro) intro.hidden = logs.length > 0;
  }
  function drawFrameTrace(trace) {
    const pane = $('[data-pane=trace]');
    if (!pane) return;
    pane.innerHTML = trace.length ? traceHtml(trace) : '<p class="empty">Nothing happened yet.</p>';
    badge('trace', trace.length ? String(trace.length) : '');
  }
  async function runFrame(state, opts) {
    const lesson = state.lesson;
    if ((lesson.kind === 'react' || lesson.kind === 'next') && !window.Babel) setStatus('Loading the JSX compiler (Babel, about 3 MB, cached afterwards)…');
    const host = $('#frameHost');
    const files = { ...state.code };
    const prevScroll = opts.live && state.frame ? (() => { try { return state.frame.win.scrollY; } catch (e) { return 0; } })() : 0;
    const old = state.frame;
    const logs = [], trace = [];
    let drawT;
    const redraw = () => { clearTimeout(drawT); drawT = setTimeout(() => { if (state.frame === frame || !frame) { drawConsole(logs); if (lesson.kind === 'next') drawFrameTrace(trace); } }, 30); };
    let frame = null;
    const f = await LAB.mountFrame(host, lesson, files, {
      width: state.vp,
      onLog: (e) => { logs.push(e); redraw(); },
      onTrace: (e) => { trace.push(e); redraw(); },
      onUrl: (u, title) => { const i = $('#addrInput'); if (i && document.activeElement !== i) i.value = u; const t = $('#addrTitle'); if (t) t.textContent = title || ''; },
    });
    frame = f;
    if (state.disposed) { f.destroy(); return []; }
    old && old.destroy();
    state.frame = f;
    if (prevScroll) try { f.win.scrollTo(0, prevScroll); } catch (e) {}
    const t = $('#addrTitle');
    if (t && lesson.kind !== 'next') t.textContent = (f.doc && f.doc.title) || '';
    drawConsole(logs);
    if (lesson.kind === 'next') drawFrameTrace(trace);
    if (opts.quiet) return [];
    // checks run on a separate hidden copy, so clicking around in the preview doesn't affect them
    const hidden = document.createElement('div');
    hidden.className = 'check-host frame-check';
    document.body.appendChild(hidden);
    let checks;
    let cf;
    try {
      cf = await LAB.mountFrame(hidden, lesson, files, {});
      if (cf.compileErrors.length) checks = cf.compileErrors.map((e) => ({ ok: false, msg: `${e.file}${e.line ? ':' + e.line : ''} does not compile: ${String(e.message).split('\n')[0]}` }));
      else {
        const tt = LAB.makeFrameTester(cf);
        await tt.settle();
        checks = await runJsChecks(lesson, null, null, tt);
      }
    } finally { cf && cf.destroy(); hidden.remove(); }
    return checks;
  }

  /* ------------------------------------------------------------ Livewire pane */
  function setupLivewirePane(state) {
    state.previewHost = $('[data-pane=preview] .preview-host');
    $('#tamperBtn').addEventListener('click', () => {
      if (!state.sim || !state.sim.snapshot) return toast('Run the component first');
      const key = state.sim.tamper();
      toast(key ? `Changed "${key}" inside the stored snapshot. Now click something in the preview.` : 'This component has no public data to tamper with.');
    });
    $('#remountBtn').addEventListener('click', () => run(state, { previewOnly: true }));
  }
  function drawNet(state) {
    const net = $('#net');
    if (!net) return;
    const pretty = (o) => JSON.stringify(o, null, 2);
    net.innerHTML = state.log.slice().reverse().map((e) => {
      const res = e.response.ok ? { snapshot: e.response.snapshot, effects: { ...e.response.effects, html: e.response.effects.html == null ? null : (e.response.effects.html.length > 600 ? e.response.effects.html.slice(0, 600) + '…' : e.response.effects.html) } } : { error: e.response.error };
      return `<li><details ${e === state.log[state.log.length - 1] ? 'open' : ''}><summary><span class="m">#${e.n} POST /livewire/update</span><span class="lbl">${esc(e.label)}</span><span class="t ${e.response.ok ? '' : 'st-bad'}">${e.response.ok ? '200' : 'error'} · ${e.ms} ms${e.latency ? ' incl. ' + e.latency + ' ms delay' : ''}</span></summary>
        <div class="inner">
          <div><h6>Request payload (browser → server)</h6><pre>${esc(pretty(e.isMount ? e.payload : { snapshot: e.payload.snapshot, updates: e.payload.updates, calls: e.payload.calls }))}</pre></div>
          <div><h6>What PHP did</h6>${traceHtml(e.trace)}</div>
          <div><h6>Response (server → browser)</h6><pre>${esc(pretty(res))}</pre></div>
          ${e.output.trim() ? `<div><h6>Echoed output</h6><pre>${esc(e.output)}</pre></div>` : ''}
        </div></details></li>`;
    }).join('');
    badge('network', String(state.log.length));
  }
  const componentClass = (php, fallback) => {
    const m = php.match(/class\s+(\w+)\s+extends\s+\\?(?:Livewire\\)?Component\b/);
    const ns = php.match(/^\s*namespace\s+([\w\\]+)\s*;/m);
    const name = m ? m[1] : fallback;
    return ns ? ns[1] + '\\' + name : name;
  };
  function makeSim(state, host, latency, log) {
    const lesson = state.lesson;
    return new LAB.LivewireSim({
      host,
      className: () => componentClass(state.code.php || '', lesson.component),
      blade: () => state.code.blade || '',
      latency: () => latency,
      /* lesson.setup (models, tables, seed rows) runs before every request; the database itself is carried
         from one request to the next, so it behaves like a real database between Livewire round-trips. */
      run: async (after, sim) => {
        const setup = String(lesson.setup || '').replace(/^\s*<\?php\b/, '');
        const restore = sim.dbState ? "\nDB::$databases = unserialize(base64_decode('" + sim.dbState + "'));" : '';
        const keep = "\nlab_panel('__db', base64_encode(serialize(DB::$databases)));";
        const parsed = LAB.parseOutput(await runPhp(await phpScript(lesson, state.code.php || '', '', after + keep, setup + restore)));
        if (parsed.panels.__db) sim.dbState = parsed.panels.__db;
        return parsed;
      },
      onLog: log,
      onRedirect: (url) => toast('The component redirected to ' + url),
    });
  }

  /* ------------------------------------------------------------ run */
  async function run(state, opts = {}) {
    if (state.running) { if (opts.live) { clearTimeout(state.liveT); state.liveT = setTimeout(() => run(state, opts), 400); } return; }
    if (state.disposed) return;
    state.running = true;
    const lesson = state.lesson;
    const btn = $('#runBtn');
    btn && (btn.disabled = true);
    try {
      if (lesson.kind === 'php' || lesson.kind === 'livewire') {
        if (!phpPromise) setStatus('Loading PHP for the first time (about 13 MB, cached afterwards)…');
        await getPhp();
      }
      setStatus(opts.quiet ? 'Starting…' : 'Running…');
      let checks = [];
      if (lesson.kind === 'php') {
        const script = await phpScript(lesson, state.code.php || '', lesson.tests);
        const t0 = performance.now();
        const parsed = LAB.parseOutput(await runPhp(script));
        checks = parsed.checks;
        if (!parsed.finished) checks.push({ ok: false, msg: 'Your script stopped with a fatal error before the checks finished. Read the Output tab.' });
        drawOutput(parsed.output);
        drawTrace(parsed.panels.trace);
        drawTables(parsed.panels.tables);
        drawChecks(checks);
        state.lastMs = Math.round(performance.now() - t0);
      } else if (isFrame(lesson)) {
        checks = await runFrame(state, opts);
        if (!opts.quiet) drawChecks(checks);
      } else if (lesson.kind === 'alpine') {
        const html = state.code.html || '';
        mountHtml(state.previewHost, html);
        if (!opts.quiet) {
          const hidden = document.createElement('div');
          hidden.className = 'check-host';
          document.body.appendChild(hidden);
          mountHtml(hidden, html);
          await new Promise((r) => setTimeout(r, 60));
          checks = await runJsChecks(lesson, hidden, null, makeTester(hidden, null));
          if (window.Alpine && window.Alpine.destroyTree) [...hidden.children].forEach((c) => { try { window.Alpine.destroyTree(c); } catch (e) {} });
          hidden.remove();
          drawChecks(checks);
        }
      } else if (lesson.kind === 'livewire') {
        state.sim && state.sim.destroy();
        state.previewHost.innerHTML = '';
        state.log = [];
        drawNet(state);
        const latency = Number(($('#latency') || {}).value || 0);
        state.sim = makeSim(state, state.previewHost, latency, (e) => { state.log.push(e); drawNet(state); if (e.tables) drawTables(e.tables); if (e.response.ok === false && !opts.quiet) showPane('network'); });
        $('#latency').onchange = () => { if (state.sim) state.sim.o.latency = () => Number($('#latency').value); };
        await state.sim.mount();
        if (!opts.quiet && !opts.previewOnly) {
          const hidden = document.createElement('div');
          hidden.className = 'check-host';
          document.body.appendChild(hidden);
          const log = [];
          const sim = makeSim(state, hidden, 0, (e) => log.push(e));
          const tt = makeTester(hidden, sim);
          tt.log = log;
          const first = await sim.mount();
          checks = first.response.ok ? await runJsChecks(lesson, hidden, sim, tt) : [{ ok: false, msg: 'The component could not mount: ' + first.response.error }];
          sim.destroy();
          hidden.remove();
          drawChecks(checks);
        }
      }
      if (opts.live) {
        setStatus('Preview updated as you typed. Press Run to check.');
      } else if (opts.quiet || opts.previewOnly) {
        setStatus('Ready. Interact with the preview, then press Run to check.');
      } else {
        const okN = checks.filter((c) => c.ok).length;
        const passed = checks.length > 0 && okN === checks.length;
        setStatus(passed ? `All ${checks.length} checks pass.` : `${okN} of ${checks.length} checks pass.`, passed ? 'ok' : 'bad');
        if (lesson.kind === 'php') showPane(passed ? (($('[data-badge=output]') || {}).hidden === false ? 'output' : 'checks') : 'checks');
        if (!passed && lesson.kind !== 'php') showPane('checks');
        if (passed) complete(lesson);
        if (isPhone() && state.setView && $('#lesson.view-code')) state.setView('result');
      }
    } catch (e) {
      setStatus(String(e && e.message || e), 'bad');
      drawChecks([{ ok: false, msg: String(e && e.message || e) }]);
    } finally {
      state.running = false;
      btn && (btn.disabled = false);
    }
  }

  function complete(lesson) {
    const first = !store.done[lesson.id];
    store.done[lesson.id] = Date.now();
    save();
    $('#doneBanner') && $('#doneBanner').classList.add('show');
    const dot = $(`[data-dot="${lesson.id}"]`);
    dot && dot.classList.add('done');
    renderHeader(lesson.track);
    if (first) toast('Lesson complete: ' + lesson.title);
  }

  const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

  /* ------------------------------------------------------------ rail toggle */
  function closeRail() { const r = $('#rail'); r && r.classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }

  /* ------------------------------------------------------------ router */
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && byId[id]) renderLesson(byId[id]);
    else if (id === 'tracks') { renderHome(); const t = $('#tracks'); t && t.scrollIntoView(); }
    else renderHome();
  }

  document.addEventListener('DOMContentLoaded', () => {
    indexLessons();
    // A <form> in a preview without wire:submit / @submit.prevent would do a real browser
    // submit and reload the whole lab. Block that (bubble phase, after Livewire and Alpine ran).
    document.addEventListener('submit', (e) => {
      if (!e.target.closest('.preview-host, .check-host')) return;
      if (!e.defaultPrevented) toast('The form tried a normal browser submit. Add wire:submit or @submit.prevent.');
      e.preventDefault();
    });
    $('#menuBtn').addEventListener('click', () => {
      const r = $('#rail');
      if (!r) return;
      const open = r.classList.toggle('open');
      $('#menuBtn').setAttribute('aria-expanded', String(open));
    });
    // Hosts sometimes inject a floating badge at the bottom of the page (e.g. "Powered by Netlify").
    // On phones it would cover the Learn / Code / Result tab bar, so lift the bar above it.
    const OWN = new Set(['app', 'toast']);
    const measureHostBadge = () => {
      let lift = 0;
      const consider = (el) => {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.height < 140 && r.bottom > innerHeight - 40) lift = Math.max(lift, Math.ceil(innerHeight - r.top + 6));
        return true;
      };
      for (const el of document.body.children) {
        if (OWN.has(el.id) || /^(SCRIPT|STYLE|HEADER|MAIN)$/.test(el.tagName) || el.matches('.check-host, .modal-back')) continue;
        if (consider(el)) continue;
        // the badge may sit inside a wrapper element (or a custom element)
        [...el.querySelectorAll('*')].slice(0, 60).forEach(consider);
      }
      document.documentElement.style.setProperty('--host-badge', lift + 'px');
    };
    new MutationObserver(() => requestAnimationFrame(measureHostBadge)).observe(document.body, { childList: true });
    window.addEventListener('resize', measureHostBadge);
    setTimeout(measureHostBadge, 1500);
    setTimeout(measureHostBadge, 5000);

    // tap outside the open lesson drawer closes it
    document.addEventListener('click', (e) => {
      const r = $('#rail');
      if (r && r.classList.contains('open') && !e.target.closest('#rail, #menuBtn')) closeRail();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeRail(); });
    window.addEventListener('hashchange', route);
    window.addEventListener('beforeunload', () => current && current.dispose());
    route();
    // warm up PHP in the background once the page is idle
    const warm = () => getPhp().catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 }); else setTimeout(warm, 2500);
  });
})();
