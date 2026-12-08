/* Livewire Lite, browser half. Mirrors what livewire.js does in a real app:
   it reads wire:* attributes, keeps the last snapshot, sends
   {snapshot, updates, calls} to the server, then morphs the returned HTML
   into the page with Alpine's morph plugin (the same one Livewire uses). */
(function () {
  const LAB = window.LAB;
  const sims = new Set();

  function parseCall(expr) {
    const m = String(expr).trim().match(/^([\w$]+)\s*(?:\(([\s\S]*)\))?$/);
    if (!m) throw new Error('Cannot parse wire action: ' + expr);
    let params = [];
    if (m[2] && m[2].trim()) {
      try { params = new Function('return [' + m[2] + ']')(); }
      catch (e) { throw new Error('Cannot read the arguments in "' + expr + '": ' + e.message); }
    }
    return { method: m[1], params };
  }

  function modifiers(attrName) { return attrName.split('.').slice(1); }

  function findAttr(el, prefix) {
    if (!el || !el.attributes) return null;
    for (const a of el.attributes) if (a.name === prefix || a.name.startsWith(prefix + '.')) return a;
    return null;
  }

  function closestWithAttr(el, prefix, stop) {
    while (el && el !== stop) {
      const a = findAttr(el, prefix);
      if (a) return { el, attr: a };
      el = el.parentElement;
    }
    return null;
  }

  class LivewireSim {
    /* opts: { host, className, php, blade, run(after)->Promise<parsed>, onLog(entry), latency() } */
    constructor(opts) {
      this.o = opts;
      this.host = opts.host;
      this.snapshot = null;
      this.pending = {};
      this.queue = [];
      this.busy = false;
      this.requests = 0;
      this.listeners = {};
      this.jsListeners = {};
      this.data = window.Alpine ? window.Alpine.reactive({}) : {};
      this.idleWaiters = [];
      this.debounce = {};
      this.lastError = null;
      this.onDomEvent = this.onDomEvent.bind(this);
      for (const t of ['click', 'submit', 'input', 'change', 'keydown', 'focusout']) this.host.addEventListener(t, this.onDomEvent, true);
      sims.add(this);
    }

    destroy() {
      for (const t of ['click', 'submit', 'input', 'change', 'keydown', 'focusout']) this.host.removeEventListener(t, this.onDomEvent, true);
      sims.delete(this);
      clearInterval(this.pollTimer);
    }

    get root() { return this.host.firstElementChild; }

    idle() {
      if (!this.busy && !this.queue.length) return Promise.resolve();
      return new Promise((r) => this.idleWaiters.push(r));
    }

    mount() { return this.request({ type: 'mount', params: {} }, 'mount'); }

    call(method, params = []) { return this.request({ calls: [{ method, params }] }, method + '(' + params.map((p) => JSON.stringify(p)).join(', ') + ')'); }

    set(prop, value) { this.pending[prop] = value; this.data[prop] = value; }

    tamper() {
      if (!this.snapshot) return null;
      const keys = Object.keys(this.snapshot.data);
      const key = keys.find((k) => typeof this.snapshot.data[k] === 'number') || keys[0];
      if (key === undefined) return null;
      const v = this.snapshot.data[key];
      this.snapshot.data[key] = typeof v === 'number' ? v + 1000 : typeof v === 'string' ? v + ' (edited in DevTools)' : ['tampered'];
      return key;
    }

    request(extra, label) {
      return new Promise((resolve) => {
        this.queue.push({ extra, label, resolve });
        this.pump();
      });
    }

    async pump() {
      if (this.busy) return;
      const job = this.queue.shift();
      if (!job) { const w = this.idleWaiters.splice(0); w.forEach((r) => r()); return; }
      this.busy = true;
      const isMount = job.extra.type === 'mount';
      const payload = isMount ? { type: 'mount', params: job.extra.params } : { snapshot: this.snapshot, updates: { ...this.pending, ...(job.extra.updates || {}) }, calls: job.extra.calls || [] };
      if (!isMount) this.pending = {};
      const targets = (payload.calls || []).map((c) => c.method).concat(Object.keys(payload.updates || {}));
      this.setLoading(true, targets);
      const started = performance.now();
      const latency = this.o.latency ? this.o.latency() : 0;
      if (latency) await new Promise((r) => setTimeout(r, latency));
      let parsed, res;
      try {
        const after = "if (!$__lab_error) { Livewire::handle(" + JSON.stringify(this.o.className()) + ", json_decode(base64_decode('" + LAB.b64(JSON.stringify(payload)) + "'), true), base64_decode('" + LAB.b64(this.o.blade()) + "')); } else { lab_panel('livewire', ['ok' => false, 'error' => trim(lab_format_error($__lab_error))]); }";
        parsed = await this.o.run(after, this);
        res = parsed.panels.livewire || { ok: false, error: (parsed.output || 'The PHP run stopped before Livewire could answer (fatal error?).').trim() };
      } catch (e) {
        parsed = { output: '', panels: {} };
        res = { ok: false, error: String(e && e.message || e) };
      }
      const ms = Math.round(performance.now() - started);
      this.requests++;
      const entry = { n: this.requests, label: job.label, isMount, payload, response: res, trace: parsed.panels.trace || [], tables: parsed.panels.tables || null, output: parsed.output || '', ms, latency };
      if (res.ok) {
        this.lastError = null;
        this.apply(res);
      } else {
        this.lastError = res.error;
        this.showError(res.error);
      }
      this.setLoading(false, targets);
      this.o.onLog && this.o.onLog(entry);
      this.busy = false;
      job.resolve(entry);
      this.pump();
    }

    apply(res) {
      this.snapshot = res.snapshot;
      for (const k of Object.keys(this.data)) if (!(k in res.snapshot.data)) delete this.data[k];
      Object.assign(this.data, JSON.parse(JSON.stringify(res.snapshot.data)));
      this.listeners = res.effects.listeners || {};
      const html = res.effects.html;
      if (html != null) {
        const errBox = this.host.querySelector(':scope > .lw-error');
        if (errBox) errBox.remove();
        const current = this.root;
        if (current && window.Alpine && window.Alpine.morph) {
          window.Alpine.morph(current, html, { key: (el) => el.getAttribute && (el.getAttribute('wire:key') || el.id) });
        } else {
          this.host.innerHTML = html;
        }
        this.syncModels();
        this.setupPoll();
      }
      for (const d of res.effects.dispatches || []) {
        // dispatch('saved', count: 2) arrives as {count: 2}; dispatch('saved', 2) as [2]
        const named = d.params && !Array.isArray(d.params);
        const list = named ? Object.values(d.params) : (d.params || []);
        const detail = named ? d.params : (list.length === 1 ? list[0] : list);
        window.dispatchEvent(new CustomEvent(d.name, { detail }));
        (this.jsListeners[d.name] || []).forEach((cb) => cb(detail));
        if (this.listeners[d.name]) setTimeout(() => this.call(this.listeners[d.name], list), 0);
      }
      if (res.effects.redirect) this.o.onRedirect && this.o.onRedirect(res.effects.redirect);
    }

    showError(msg) {
      let box = this.host.querySelector(':scope > .lw-error');
      if (!box) { box = document.createElement('div'); box.className = 'lw-error'; this.host.appendChild(box); }
      box.textContent = msg;
    }

    syncModels() {
      const root = this.root;
      if (!root) return;
      const els = [root, ...root.querySelectorAll('*')];
      for (const el of els) {
        const a = findAttr(el, 'wire:model');
        if (!a) continue;
        const v = this.get(a.value);
        if (el.type === 'checkbox') {
          el.checked = Array.isArray(v) ? v.map(String).includes(el.value) : !!v;
        } else if (el.type === 'radio') {
          el.checked = String(v) === el.value;
        } else if (el !== document.activeElement || String(el.value) !== String(v ?? '')) {
          if (el !== document.activeElement) el.value = v ?? '';
        }
      }
    }

    get(path) {
      return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), this.snapshot ? this.snapshot.data : undefined);
    }

    setLoading(on, targets) {
      const root = this.root;
      this.host.classList.toggle('lw-busy', on);
      if (!root) return;
      for (const el of [root, ...root.querySelectorAll('*')]) {
        const a = findAttr(el, 'wire:loading');
        if (!a) continue;
        const target = el.getAttribute('wire:target');
        const applies = !target || target.split(',').map((s) => s.trim().replace(/\(.*$/, '')).some((t) => targets.includes(t));
        const mods = modifiers(a.name);
        const active = on && applies;
        if (mods.includes('attr')) { if (active) el.setAttribute(a.value, a.value); else el.removeAttribute(a.value); }
        else if (mods.includes('class')) { a.value.split(/\s+/).filter(Boolean).forEach((c) => el.classList.toggle(c, mods.includes('remove') ? !active : active)); }
        else if (mods.includes('remove')) el.style.display = active ? 'none' : '';
        else el.style.display = active ? (mods.includes('flex') ? 'flex' : mods.includes('block') ? 'block' : 'inline-block') : 'none';
      }
    }

    setupPoll() {
      clearInterval(this.pollTimer);
      const root = this.root;
      if (!root) return;
      const el = [root, ...root.querySelectorAll('*')].find((e) => findAttr(e, 'wire:poll'));
      if (!el) return;
      const a = findAttr(el, 'wire:poll');
      const m = a.name.match(/\.(\d+)(ms|s)/);
      const every = m ? Number(m[1]) * (m[2] === 's' ? 1000 : 1) : 2500;
      this.pollTimer = setInterval(() => {
        if (!document.body.contains(this.host)) return clearInterval(this.pollTimer);
        if (!this.busy && !this.queue.length) {
          const c = a.value ? parseCall(a.value) : { method: '$refresh', params: [] };
          this.request({ calls: [c] }, 'poll ' + c.method);
        }
      }, Math.max(every, 750));
    }

    onDomEvent(ev) {
      const type = ev.type;
      try {
        if (type === 'click') {
          const hit = closestWithAttr(ev.target, 'wire:click', this.host);
          if (!hit) return;
          const mods = modifiers(hit.attr.name);
          if (mods.includes('prevent') || hit.el.tagName === 'A') ev.preventDefault();
          if (mods.includes('stop')) ev.stopPropagation();
          const confirmMsg = hit.el.getAttribute('wire:confirm');
          if (confirmMsg && !window.confirm(confirmMsg)) return;
          const c = parseCall(hit.attr.value);
          this.request({ calls: [c] }, c.method + '(' + c.params.map((p) => JSON.stringify(p)).join(', ') + ')');
        } else if (type === 'submit') {
          const a = findAttr(ev.target, 'wire:submit');
          if (!a) return;
          ev.preventDefault();
          const c = parseCall(a.value);
          this.request({ calls: [c] }, c.method + '() via wire:submit');
        } else if (type === 'keydown') {
          for (const a of ev.target.attributes || []) {
            if (!a.name.startsWith('wire:keydown')) continue;
            const key = a.name.split('.')[1];
            const map = { enter: 'Enter', escape: 'Escape', space: ' ', tab: 'Tab' };
            if (key && (map[key] || key) !== ev.key) continue;
            ev.preventDefault();
            const c = parseCall(a.value);
            this.request({ calls: [c] }, c.method + '() via wire:keydown' + (key ? '.' + key : ''));
          }
        } else {
          const a = findAttr(ev.target, 'wire:model');
          if (!a) return;
          const mods = modifiers(a.name);
          const el = ev.target;
          let value = el.value;
          if (el.type === 'checkbox') {
            const cur = this.get(a.value);
            value = Array.isArray(cur) ? (el.checked ? [...new Set([...cur, el.value])] : cur.filter((x) => String(x) !== el.value)) : el.checked;
          } else if (el.type === 'number' || el.type === 'range') value = el.value === '' ? null : Number(el.value);
          if (type === 'focusout' && !mods.includes('blur')) return;
          if (type === 'input' && (mods.includes('blur') || mods.includes('change') || mods.includes('lazy'))) { this.pending[a.value] = value; this.data[a.value] = value; return; }
          if (type === 'change' && el.type !== 'checkbox' && el.type !== 'radio' && el.tagName !== 'SELECT' && !mods.includes('change') && !mods.includes('lazy')) return;
          this.pending[a.value] = value;
          this.setLocal(a.value, value);
          const live = mods.includes('live') || mods.includes('blur') || mods.includes('change') || mods.includes('lazy');
          if (!live) return;
          const dm = a.name.match(/debounce\.?(\d+)?(ms|s)?/);
          const wait = mods.includes('live') && type === 'input' ? (dm && dm[1] ? Number(dm[1]) * (dm[2] === 's' ? 1000 : 1) : 150) : 0;
          clearTimeout(this.debounce[a.value]);
          this.debounce[a.value] = setTimeout(() => this.request({}, 'update ' + a.value + (mods.length ? ' (wire:model.' + mods.join('.') + ')' : '')), wait);
        }
      } catch (e) {
        this.showError(String(e.message || e));
      }
    }

    setLocal(path, value) {
      const keys = String(path).split('.');
      let o = this.data;
      for (let i = 0; i < keys.length - 1; i++) { if (o[keys[i]] == null || typeof o[keys[i]] !== 'object') o[keys[i]] = {}; o = o[keys[i]]; }
      o[keys[keys.length - 1]] = value;
    }

    /* $wire for Alpine: $wire.count, $wire.count = 5, $wire.increment(), $wire.$set(), $wire.$refresh(), $wire.on() */
    wire() {
      const sim = this;
      return new Proxy({}, {
        get(_, prop) {
          if (prop === '$set') return (p, v) => { sim.set(p, v); return sim.request({}, '$set ' + p); };
          if (prop === '$refresh') return () => sim.request({ calls: [{ method: '$refresh', params: [] }] }, '$refresh');
          if (prop === '$toggle') return (p) => sim.request({ calls: [{ method: '$toggle', params: [p] }] }, '$toggle ' + p);
          if (prop === '$call' || prop === 'call') return (m, ...a) => sim.call(m, a);
          if (prop === 'on' || prop === '$on') return (ev, cb) => { (sim.jsListeners[ev] ||= []).push(cb); };
          if (prop === '$get') return (p) => sim.data[p];
          if (prop === '$el') return sim.root;
          if (prop === '$id') return sim.snapshot && sim.snapshot.memo.id;
          if (typeof prop === 'symbol') return undefined;
          if (prop in sim.data) return sim.data[prop];
          if (prop === 'then') return undefined;
          return (...args) => sim.call(prop, args);
        },
        set(_, prop, value) { sim.set(prop, value); return true; },
      });
    }
  }

  document.addEventListener('alpine:init', () => {
    window.Alpine.magic('wire', (el) => {
      for (const sim of sims) if (sim.host.contains(el)) return sim.wire();
      // the component is being torn down (or not mounted yet): answer harmlessly instead of throwing
      return new Proxy({}, { get: (_, p) => (typeof p === 'symbol' || p === 'then' ? undefined : '') });
    });
  });

  LAB.LivewireSim = LivewireSim;
  LAB.parseWireCall = parseCall;
})();
