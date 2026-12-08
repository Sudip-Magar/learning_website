/* Frame runtime: runs 'web', 'react' and 'next' lessons inside a same-origin <iframe>.
   - web:   index.html + *.css + *.js (+ CDN libs: bootstrap, jquery, tailwind)
   - react: *.jsx compiled by Babel in this page, loaded as ES modules, React 19 from esm.sh
   - next:  app/ router files run by js/runtime/next.mjs ("Next Lite")
   Each frame reports console lines, trace lines and "ready" back through LAB.frameHooks[id]. */
(function () {
  const LAB = window.LAB;
  const REACT = '19.1.0';
  const ESM = 'https://esm.sh/';
  const BABEL = 'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.10/babel.min.js';
  const LIBS = {
    bootstrap: {
      css: ['https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css', 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css'],
      js: ['https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js'],
    },
    jquery: { js: ['https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js'] },
    tailwind: { js: ['https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11/dist/index.global.js'] },
  };
  const BARE = {
    react: `${ESM}react@${REACT}?dev`,
    'react/jsx-runtime': `${ESM}react@${REACT}/jsx-runtime?dev`,
    'react/jsx-dev-runtime': `${ESM}react@${REACT}/jsx-dev-runtime?dev`,
    'react-dom': `${ESM}react-dom@${REACT}?dev`,
    'react-dom/client': `${ESM}react-dom@${REACT}/client?dev`,
  };
  const NEXT_MODULES = ['next/link', 'next/navigation', 'next/cache', 'next/headers', 'next/image', 'next/server'];

  LAB.frameHooks = {};
  let frameSeq = 0;
  const abs = (p) => new URL(p, location.href).href;

  /* ------------------------------------------------------------ Babel */
  let babelP = null;
  LAB.loadBabel = function () {
    if (window.Babel) return Promise.resolve(window.Babel);
    return (babelP ??= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = BABEL;
      s.onload = () => resolve(window.Babel);
      s.onerror = () => { babelP = null; reject(new Error('Could not download the JSX compiler (Babel). Check your connection.')); };
      document.head.appendChild(s);
    }));
  };

  /* ------------------------------------------------------------ module graph */
  const norm = (p) => {
    const out = [];
    for (const part of p.split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') out.pop(); else out.push(part);
    }
    return '/' + out.join('/');
  };
  const dirOf = (p) => p.slice(0, p.lastIndexOf('/')) || '/';
  const isCode = (p) => /\.(jsx?|mjs|tsx?)$/.test(p);

  /** Compile every code file. Returns { modules: {path: {code, directive, exports}}, errors: [{file, line, message}] } */
  function compileAll(files, kind) {
    const B = window.Babel;
    const paths = Object.keys(files);
    const resolveFile = (spec, from) => {
      let base;
      if (spec.startsWith('./') || spec.startsWith('../')) base = norm(dirOf(from) + '/' + spec);
      else if (spec.startsWith('@/')) base = norm(spec.slice(1));
      else if (spec.startsWith('/')) base = norm(spec);
      else return null;
      for (const c of [base, base + '.jsx', base + '.js', base + '.mjs', base + '/index.jsx', base + '/index.js']) if (paths.includes(c)) return c;
      return undefined;
    };
    const modules = {}, errors = [];
    for (const path of paths) {
      if (!isCode(path)) continue;
      const meta = { directive: null, exports: [], cssImports: [] };
      const plugin = ({ types: t }) => {
        const rewrite = (srcPath) => {
          if (!srcPath || !srcPath.node) return;
          const spec = srcPath.node.value;
          if (/\.css$/.test(spec)) return 'css';
          if (BARE[spec] || NEXT_MODULES.includes(spec)) return;
          if (spec.startsWith('next/')) throw srcPath.buildCodeFrameError(`Module not found: Can't resolve '${spec}'. The lab supports ${NEXT_MODULES.join(', ')}.`);
          const r = resolveFile(spec, path);
          if (r === null) throw srcPath.buildCodeFrameError(`Module not found: Can't resolve '${spec}'. Only react, react-dom${kind === 'next' ? ', next/*' : ''} and your own files can be imported here (npm packages are not installed in the lab).`);
          if (r === undefined) throw srcPath.buildCodeFrameError(`Module not found: Can't resolve '${spec}' from ${path.slice(1)}. Check the file name and the relative path.`);
          srcPath.replaceWith(t.stringLiteral('@lab' + r));
        };
        const actionName = (p) => (p.node.id && p.node.id.name) || (p.parentPath.isVariableDeclarator() && p.parentPath.node.id.name) || 'action';
        const hasUseServer = (body) => body && body.directives && body.directives.some((d) => d.value.value === 'use server');
        return {
          visitor: {
            Program(p) { const d = p.node.directives.map((x) => x.value.value); meta.directive = d.includes('use client') ? 'client' : d.includes('use server') ? 'server' : null; },
            ImportDeclaration(p) { if (rewrite(p.get('source')) === 'css') p.remove(); },
            ExportAllDeclaration(p) { rewrite(p.get('source')); },
            ExportNamedDeclaration(p) {
              if (p.node.source) rewrite(p.get('source'));
              const d = p.node.declaration;
              if (d && d.id) meta.exports.push(d.id.name);
              if (d && d.declarations) d.declarations.forEach((x) => x.id.name && meta.exports.push(x.id.name));
              (p.node.specifiers || []).forEach((s) => meta.exports.push(s.exported.name || s.exported.value));
            },
            ExportDefaultDeclaration() { meta.exports.push('default'); },
            CallExpression(p) { if (p.node.callee.type === 'Import' && p.node.arguments[0] && p.node.arguments[0].type === 'StringLiteral') rewrite(p.get('arguments.0')); },
            Function(p) {
              if (meta.directive === 'server' || p.node._lab || !hasUseServer(p.node.body)) return;
              p.node._lab = true;
              const name = actionName(p);
              if (p.isFunctionDeclaration()) {
                const stmt = p.parentPath.isExportDeclaration() ? p.parentPath : p;
                stmt.insertAfter(t.expressionStatement(t.assignmentExpression('=', t.identifier(name), t.callExpression(t.identifier('__labAction'), [t.identifier(name), t.stringLiteral(name), t.stringLiteral(path)]))));
              } else {
                p.replaceWith(t.callExpression(t.identifier('__labAction'), [p.node, t.stringLiteral(name), t.stringLiteral(path)]));
              }
            },
          },
        };
      };
      try {
        const out = B.transform(files[path], {
          filename: path.slice(1),
          sourceType: 'module',
          retainLines: true,
          presets: [['react', { runtime: 'automatic', development: false }]],
          plugins: [plugin],
        });
        modules[path] = { code: out.code, ...meta };
      } catch (e) {
        const loc = e.loc || {};
        errors.push({ file: path.slice(1), line: loc.line, message: String(e.message || e).replace(/^\/?[\w/.\[\]()-]+:\s*/, '') });
      }
    }
    return { modules, errors };
  }

  /** Turn compiled modules into blob URLs and an import map. */
  function linkModules(modules, kind, urls) {
    const imports = { ...BARE };
    const mk = (code) => { const u = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); urls.push(u); return u; };
    if (kind === 'next') {
      const rt = abs('js/runtime/next.mjs');
      imports['@lab-next'] = rt;
      const re = {
        'next/link': `export { Link as default } from '${rt}';`,
        'next/navigation': `export { useRouter, usePathname, useSearchParams, useParams, notFound, redirect, permanentRedirect } from '${rt}';`,
        'next/cache': `export { revalidatePath, revalidateTag, unstable_noStore } from '${rt}';`,
        'next/headers': `export { cookies, headers } from '${rt}';`,
        'next/image': `export { Image as default } from '${rt}';`,
        'next/server': `export { NextResponse, NextRequest } from '${rt}';`,
      };
      for (const k of NEXT_MODULES) imports[k] = mk(re[k]);
    }
    const files = {};
    for (const [path, m] of Object.entries(modules)) {
      let code = m.code + `\n//# sourceURL=lab:///${path.slice(1)}`;
      if (m.directive === 'client') code = `import * as __labSelf from '@lab${path}';\n` + code + `\n;window.__labMarkClient && window.__labMarkClient(__labSelf, ${JSON.stringify(path)});`;
      if (m.directive === 'server') {
        imports['@lab~server' + path] = mk(code);
        const ex = [...new Set(m.exports)];
        code = `import * as m from '@lab~server${path}';\n` + ex.map((n) => n === 'default'
          ? `export default window.__labAction(m.default, 'default', ${JSON.stringify(path)});`
          : `export const ${n} = window.__labAction(m.${n}, ${JSON.stringify(n)}, ${JSON.stringify(path)});`).join('\n');
      }
      const u = mk(code);
      imports['@lab' + path] = u;
      files[u] = path.slice(1);
    }
    return { imports, blobFiles: files };
  }

  /* ------------------------------------------------------------ document */
  const escScript = (s) => String(s).replace(/<\/script/gi, '<\\/script');

  function bootstrapScript(id, opts) {
    return `<script>${escScript(`(${frameBoot.toString()})(${JSON.stringify(id)}, ${JSON.stringify(opts)});`)}</script>`;
  }

  /* This function is serialized into the frame; it cannot use anything from the outer scope. */
  function frameBoot(id, opts) {
    var hook = parent.LAB.frameHooks[id];
    if (!hook) return;
    window.__labHook = hook;
    window.__labBusy = 0;
    window.__labSide = 'browser';
    var tag = function (v) { return Object.prototype.toString.call(v).slice(8, -1); };
    function fmt(v, d) {
      d = d || 0;
      if (v === null) return 'null';
      var ty = typeof v;
      if (ty === 'undefined') return 'undefined';
      if (ty === 'string') return d ? JSON.stringify(v) : v;
      if (ty === 'number' || ty === 'boolean' || ty === 'bigint') return String(v);
      if (ty === 'symbol') return v.toString();
      if (ty === 'function') return (/^class\b/.test(Function.prototype.toString.call(v)) ? 'class ' : 'ƒ ') + (v.name || 'anonymous') + (/^class\b/.test(Function.prototype.toString.call(v)) ? '' : '()');
      var t = tag(v);
      if (v.nodeType === 1) return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + (typeof v.className === 'string' && v.className.trim() ? '.' + v.className.trim().split(/\s+/).join('.') : '') + '>';
      if (v.nodeType) return '#' + (v.nodeName || 'node').toLowerCase().replace(/^#/, '');
      if (t === 'Error' || v instanceof Error || (v && typeof v.message === 'string' && typeof v.stack === 'string')) return (v.name || 'Error') + ': ' + v.message;
      if (t === 'Date') return isNaN(v) ? 'Invalid Date' : v.toISOString();
      if (t === 'RegExp') return String(v);
      if (t === 'Promise') return 'Promise {…}';
      if (d > 2) return Array.isArray(v) ? '[…]' : '{…}';
      if (Array.isArray(v)) { var a = v.slice(0, 30).map(function (x) { return fmt(x, d + 1); }); if (v.length > 30) a.push('… ' + (v.length - 30) + ' more'); return '[' + a.join(', ') + ']'; }
      if (t === 'Map') return 'Map(' + v.size + ') {' + Array.from(v).slice(0, 20).map(function (e) { return fmt(e[0], d + 1) + ' => ' + fmt(e[1], d + 1); }).join(', ') + '}';
      if (t === 'Set') return 'Set(' + v.size + ') {' + Array.from(v).slice(0, 20).map(function (e) { return fmt(e, d + 1); }).join(', ') + '}';
      if (t === 'FormData' || t === 'URLSearchParams') { var p = []; v.forEach(function (val, k) { p.push(k + ': ' + fmt(val, d + 1)); }); return t + ' {' + p.join(', ') + '}'; }
      if (t === 'Response') return 'Response {status: ' + v.status + ', ok: ' + v.ok + '}';
      var keys;
      try { keys = Object.keys(v); } catch (e) { return '{…}'; }
      var name = v.constructor && v.constructor.name && v.constructor.name !== 'Object' ? v.constructor.name + ' ' : '';
      var parts = keys.slice(0, 25).map(function (k) { return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + fmt(v[k], d + 1); });
      if (keys.length > 25) parts.push('…');
      return name + (parts.length ? '{ ' + parts.join(', ') + ' }' : '{}');
    }
    window.__labFmt = fmt;
    var where = function (file, line) {
      if (!file) return '';
      var f = (hook.blobFiles && hook.blobFiles[file]) || String(file).replace(/^lab:\/\/\//, '').replace(/^.*\/(?=[^/]+$)/, '');
      if (/^about:srcdoc/.test(file)) f = 'index.html';
      return f + (line ? ':' + line : '');
    };
    window.__labWhere = where;
    ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
      var orig = console[level];
      console[level] = function () {
        if (window.__labMute) return;
        if (typeof arguments[0] === 'string' && /^The browser build of Tailwind CSS/.test(arguments[0])) return;
        if (window.__labSide === 'server' && typeof arguments[0] === 'string' && /^Invalid hook call/.test(arguments[0])) return;
        var args = Array.prototype.slice.call(arguments);
        var text;
        if (typeof args[0] === 'string' && /%[sdoOic]/.test(args[0])) {
          var i = 1;
          text = args[0].replace(/%([sdoOic])/g, function (m, c) { if (c === 'c') { i++; return ''; } return i < args.length ? fmt(args[i++], c === 's' ? 0 : 1) : m; });
          args = [text].concat(args.slice(i)); text = args.map(function (a, n) { return n === 0 ? a : fmt(a); }).join(' ');
        } else text = args.map(function (a) { return fmt(a); }).join(' ');
        hook.log({ level: level === 'debug' ? 'log' : level, side: window.__labSide, text: text });
        try { orig.apply(console, arguments); } catch (e) {}
      };
    });
    console.table = function (data) { console.log(data); };
    window.addEventListener('error', function (e) {
      if (e.target && e.target !== window && e.target.tagName) { hook.log({ level: 'error', side: 'browser', text: 'Failed to load ' + (e.target.src || e.target.href) }); return; }
      var err = e.error;
      var file = e.filename, line = e.lineno;
      hook.log({ level: 'error', side: window.__labSide, text: 'Uncaught ' + (err && err.name ? err.name + ': ' + err.message : e.message.replace(/^Uncaught /, '')), where: where(file, line) });
    }, true);
    window.addEventListener('unhandledrejection', function (e) {
      hook.log({ level: 'error', side: window.__labSide, text: 'Uncaught (in promise) ' + fmt(e.reason) });
    });
    // Links never navigate the preview away (it would leave the lab). #fragment links still scroll.
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented) return;
      var href = a.getAttribute('href');
      if (href.charAt(0) === '#' || /^javascript:/i.test(href)) {
        if (href.length > 1 && href.charAt(0) === '#') { e.preventDefault(); var t = document.getElementById(decodeURIComponent(href.slice(1))); if (t) t.scrollIntoView(); }
        return;
      }
      if (a.hasAttribute('data-lab-nav')) return;
      if (window.__labNext) { window.__labNext.onAnchor(e, a); return; }
      e.preventDefault();
      hook.log({ level: 'info', side: 'browser', text: 'Link clicked: ' + href + (a.target === '_blank' ? ' (would open in a new tab)' : ' (navigation is disabled inside the preview)') });
    });
    // A form without a JS handler would navigate; show what the browser would have sent instead.
    window.addEventListener('submit', function (e) {
      if (e.defaultPrevented) return;
      e.preventDefault();
      var f = e.target, fd = new FormData(f), method = (f.getAttribute('method') || 'GET').toUpperCase();
      var q = new URLSearchParams();
      fd.forEach(function (v, k) { q.append(k, typeof v === 'string' ? v : v.name); });
      var action = f.getAttribute('action') || '(this page)';
      hook.log({ level: 'info', side: 'browser', text: 'Form submitted: ' + method + ' ' + action + (method === 'GET' ? '?' + q.toString() : '\n  body: ' + q.toString()) });
      hook.submit && hook.submit({ method: method, action: action, data: Array.from(q.entries()) });
    });

    /* ---- a small fake REST API at /api/... (users, posts, todos, products) */
    if (opts.api) {
      var db = {
        users: [
          { id: 1, name: 'Ana Silva', username: 'ana', email: 'ana@example.test', city: 'Lisbon' },
          { id: 2, name: 'Bo Chen', username: 'bo', email: 'bo@example.test', city: 'Taipei' },
          { id: 3, name: 'Cleo Martin', username: 'cleo', email: 'cleo@example.test', city: 'Lyon' },
          { id: 4, name: 'Dev Patel', username: 'dev', email: 'dev@example.test', city: 'Pune' },
          { id: 5, name: 'Eli Novak', username: 'eli', email: 'eli@example.test', city: 'Brno' },
        ],
        posts: [
          { id: 1, userId: 1, title: 'Hello, web', body: 'My first post about HTML.' },
          { id: 2, userId: 1, title: 'CSS is a cascade', body: 'Specificity decides who wins.' },
          { id: 3, userId: 2, title: 'Promises explained', body: 'A promise is a value that arrives later.' },
          { id: 4, userId: 3, title: 'Flexbox in 5 minutes', body: 'Main axis, cross axis, done.' },
          { id: 5, userId: 4, title: 'Why React re-renders', body: 'State changes schedule a render.' },
          { id: 6, userId: 5, title: 'Server components', body: 'Render on the server, ship less JS.' },
        ],
        todos: [
          { id: 1, title: 'Learn HTML', completed: true },
          { id: 2, title: 'Learn CSS', completed: true },
          { id: 3, title: 'Learn JavaScript', completed: false },
          { id: 4, title: 'Build a project', completed: false },
        ],
        products: [
          { id: 1, name: 'Desk lamp', price: 39, category: 'home', stock: 12 },
          { id: 2, name: 'Notebook', price: 6, category: 'office', stock: 80 },
          { id: 3, name: 'Headphones', price: 89, category: 'tech', stock: 0 },
          { id: 4, name: 'Plant pot', price: 14, category: 'home', stock: 25 },
          { id: 5, name: 'USB-C cable', price: 9, category: 'tech', stock: 140 },
          { id: 6, name: 'Stapler', price: 11, category: 'office', stock: 7 },
        ],
      };
      var api = function (method, url, body) {
        var u = new URL(url, 'http://lab.test');
        var m = u.pathname.match(/^\/api\/(\w+)(?:\/(\d+))?\/?$/);
        var res = function (status, data) { return { status: status, data: data }; };
        if (!m || !db[m[1]]) return res(404, { message: 'Not found. The lab API has /api/users, /api/posts, /api/todos and /api/products.' });
        var list = db[m[1]], id = m[2] ? Number(m[2]) : null;
        var item = id != null ? list.find(function (x) { return x.id === id; }) : null;
        if (id != null && !item) return res(404, { message: m[1].replace(/s$/, '') + ' ' + id + ' not found' });
        if (method === 'GET') {
          if (item) return res(200, item);
          var out = list.slice();
          u.searchParams.forEach(function (v, k) {
            if (k === 'q') out = out.filter(function (x) { return JSON.stringify(x).toLowerCase().indexOf(v.toLowerCase()) >= 0; });
            else if (k === '_limit') out = out.slice(0, Number(v));
            else out = out.filter(function (x) { return String(x[k]) === v; });
          });
          return res(200, out);
        }
        var data = {};
        try { data = typeof body === 'string' && body ? JSON.parse(body) : (body || {}); } catch (e) { return res(400, { message: 'Body is not valid JSON' }); }
        if (method === 'POST' && id == null) { var n = Object.assign({ id: list.reduce(function (a, x) { return Math.max(a, x.id); }, 0) + 1 }, data); list.push(n); return res(201, n); }
        if ((method === 'PUT' || method === 'PATCH') && item) { Object.assign(item, data, { id: item.id }); return res(200, item); }
        if (method === 'DELETE' && item) { list.splice(list.indexOf(item), 1); return res(200, {}); }
        return res(405, { message: method + ' is not allowed here' });
      };
      window.__labApi = api;
      var isApi = function (url) { try { var u = new URL(url, 'http://lab.test'); return (u.host === 'lab.test' || u.host === location.host) && /^\/api\//.test(u.pathname); } catch (e) { return false; } };
      var delay = function () { return window.__labApiDelay != null ? window.__labApiDelay : 300; };
      var realFetch = window.fetch;
      window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : input.url;
        if (!isApi(url)) return realFetch.apply(this, arguments);
        init = init || {};
        var method = (init.method || (input && input.method) || 'GET').toUpperCase();
        window.__labBusy++;
        return new Promise(function (resolve) {
          setTimeout(function () {
            var r = api(method, url, init.body);
            hook.log({ level: 'net', side: 'browser', text: method + ' ' + url + ' → ' + r.status });
            window.__labBusy--;
            resolve(new Response(JSON.stringify(r.data), { status: r.status, headers: { 'Content-Type': 'application/json' } }));
          }, delay());
        });
      };
      var RealXHR = window.XMLHttpRequest;
      window.XMLHttpRequest = function () {
        var x = new RealXHR(), fake = null, self = this, headers = {};
        var props = { readyState: 0, status: 0, statusText: '', responseText: '', response: '', responseURL: '' };
        ['readyState', 'status', 'statusText', 'responseText', 'response', 'responseURL'].forEach(function (k) {
          Object.defineProperty(self, k, { get: function () { return fake ? props[k] : x[k]; } });
        });
        ['onload', 'onerror', 'onabort', 'ontimeout', 'onreadystatechange', 'onloadend', 'timeout', 'withCredentials', 'responseType'].forEach(function (k) {
          Object.defineProperty(self, k, { get: function () { return fake ? self['_' + k] : x[k]; }, set: function (v) { self['_' + k] = v; x[k] = v; } });
        });
        self.upload = x.upload;
        self.open = function (method, url) { if (isApi(url)) { fake = { method: String(method).toUpperCase(), url: url }; props.readyState = 1; } else x.open.apply(x, arguments); };
        self.setRequestHeader = function (k, v) { if (fake) headers[k] = v; else x.setRequestHeader(k, v); };
        self.getAllResponseHeaders = function () { return fake ? 'content-type: application/json\r\n' : x.getAllResponseHeaders(); };
        self.getResponseHeader = function (k) { return fake ? (/content-type/i.test(k) ? 'application/json' : null) : x.getResponseHeader(k); };
        self.abort = function () { if (!fake) x.abort(); };
        self.addEventListener = function (t, fn) { if (!fake) x.addEventListener(t, fn); else self['_on' + t] = fn; };
        self.send = function (body) {
          if (!fake) return x.send(body);
          window.__labBusy++;
          setTimeout(function () {
            var r = api(fake.method, fake.url, body);
            hook.log({ level: 'net', side: 'browser', text: fake.method + ' ' + fake.url + ' → ' + r.status + ' (XMLHttpRequest)' });
            props.status = r.status; props.statusText = r.status < 300 ? 'OK' : 'Error'; props.responseText = props.response = JSON.stringify(r.data); props.readyState = 4; props.responseURL = fake.url;
            window.__labBusy--;
            if (typeof self._onreadystatechange === 'function') self._onreadystatechange();
            if (typeof self._onload === 'function') self._onload({ type: 'load', target: self });
            if (typeof self._onloadend === 'function') self._onloadend({ type: 'loadend', target: self });
          }, delay());
        };
      };
      ['UNSENT', 'OPENED', 'HEADERS_RECEIVED', 'LOADING', 'DONE'].forEach(function (k, i) { window.XMLHttpRequest[k] = i; });
    }
  }

  function buildWebDoc(id, files, lesson, urls) {
    const names = Object.keys(files);
    const htmlName = names.find((n) => /\.html?$/.test(n));
    let html = htmlName ? files[htmlName] : '';
    const libs = lesson.libs || [];
    const tw = libs.includes('tailwind');
    const head = [];
    for (const l of libs) for (const href of (LIBS[l] && LIBS[l].css) || []) head.push(`<link rel="stylesheet" href="${href}">`);
    const tailScripts = [];
    for (const l of libs) for (const src of (LIBS[l] && LIBS[l].js) || []) head.push(`<script src="${src}"></script>`);
    const used = new Set();
    // <link href="style.css"> and <script src="app.js"> pointing at lesson files are replaced inline.
    html = html.replace(/<link\b[^>]*?href=["']\.?\/?([\w.-]+\.css)["'][^>]*>/gi, (m, f) => {
      if (files[f] == null) return m;
      used.add(f);
      return tw ? `<style type="text/tailwindcss" data-file="${f}">\n${files[f]}\n</style>` : `<style data-file="${f}">\n${files[f]}\n</style>`;
    });
    const blobScript = (f) => {
      const u = URL.createObjectURL(new Blob([files[f] + `\n//# sourceURL=lab:///${f}`], { type: 'text/javascript' }));
      urls.push(u);
      LAB.frameHooks[id].blobFiles[u] = f;
      return u;
    };
    html = html.replace(/<script\b([^>]*?)src=["']\.?\/?([\w.-]+\.js)["']([^>]*)><\/script>/gi, (m, a, f, b) => {
      if (files[f] == null) return m;
      used.add(f);
      return `<script${a}src="${blobScript(f)}"${b}></script>`;
    });
    for (const f of names) {
      if (used.has(f)) continue;
      if (/\.css$/.test(f)) head.push(tw ? `<style type="text/tailwindcss" data-file="${f}">\n${files[f]}\n</style>` : `<style data-file="${f}">\n${files[f]}\n</style>`);
      if (/\.js$/.test(f)) tailScripts.push(`<script src="${blobScript(f)}"></script>`);
    }
    const boot = bootstrapScript(id, { api: true });
    const base = '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
    const defaults = '<style data-lab>html{color-scheme:light}body{font-family:system-ui,sans-serif}</style>';
    if (/<head[\s>]/i.test(html)) {
      html = html.replace(/<head([^>]*)>/i, (m) => m + boot + (/<meta[^>]+charset/i.test(html) ? '' : '<meta charset="utf-8">') + (libs.length ? '' : defaults) + head.join(''));
      // user styles inside <head> win over library styles because they come later in the document
    } else {
      html = `<!DOCTYPE html><html><head>${boot}${base}${libs.length ? '' : defaults}${head.join('')}</head><body>\n${html}\n</body></html>`;
    }
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>(?![\s\S]*<\/body>)/i, tailScripts.join('') + '</body>');
    else html += tailScripts.join('');
    return html;
  }

  function buildModuleDoc(id, files, lesson, kind, imports) {
    const css = Object.keys(files).filter((f) => /\.css$/.test(f)).map((f) => `<style data-file="${f}">\n${files[f]}\n</style>`).join('');
    const boot = bootstrapScript(id, { api: kind === 'react' });
    const map = `<script type="importmap">${escScript(JSON.stringify({ imports }))}</script>`;
    const style = `<style data-lab>html{color-scheme:light}body{margin:0;font-family:system-ui,sans-serif}${kind === 'react' ? '#root{padding:16px}' : ''}</style>`;
    let entry;
    if (kind === 'react') {
      const main = Object.keys(files).find((f) => /^main\.jsx?$/.test(f));
      const app = Object.keys(files).find((f) => /^App\.jsx?$/.test(f)) || Object.keys(files).find((f) => /\.jsx$/.test(f));
      entry = main
        ? `await import('@lab/${main}');`
        : `const React = await import('react');
           const { createRoot } = await import('react-dom/client');
           const mod = await import('@lab/${app}');
           const App = mod.default;
           if (typeof App !== 'function') throw new Error('${app} needs a default export that is a component: export default function App() { ... }');
           const report = (kind) => (error, info) => {
             hook.log({ level: 'error', side: 'browser', text: (kind ? kind + ': ' : '') + (error && error.name ? error.name + ': ' + error.message : String(error)) + (info && info.componentStack ? '\\n' + info.componentStack.trim().split('\\n').slice(0, 4).map((l) => '  ' + l.trim()).join('\\n') : '') });
             if (!kind) document.getElementById('root').innerHTML = '<div class="lab-crash"><b>The app crashed</b><pre></pre><p>Fix the error and press Run.</p></div>', document.querySelector('.lab-crash pre').textContent = (error && error.message) || String(error);
           };
           window.__labRoot = createRoot(document.getElementById('root'), { onUncaughtError: report(''), onCaughtError: report('Caught by an error boundary'), onRecoverableError: report('Recovered') });
           window.__labRoot.render(React.createElement(App));`;
    } else {
      entry = `const rt = await import('@lab-next'); await rt.boot(${JSON.stringify({ id, files: Object.keys(files).map((f) => '/' + f), start: lesson.startUrl || '/' })});`;
    }
    const crash = '<style>.lab-crash{font:14px system-ui;color:#7a1a12;background:#fff4f2;border:1px solid #f1b7ad;border-radius:8px;padding:12px 14px;margin:16px}.lab-crash pre{white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;margin:6px 0}</style>';
    return `<!DOCTYPE html><html><head><meta charset="utf-8">${boot}${map}${style}${crash}${css}
<script type="module">
const hook = window.__labHook;
try {
  ${entry}
  setTimeout(() => hook.ready(), 30);
} catch (e) {
  hook.log({ level: 'error', side: 'browser', text: 'Uncaught ' + (e && e.name ? e.name + ': ' + e.message : String(e)) + (e && e.stack ? '\\n' + String(e.stack).split('\\n').filter((l) => /lab:\\/\\/\\/|blob:/.test(l)).slice(0, 3).map((l) => '  ' + window.__labWhere(l.replace(/^.*?((?:lab:\\/\\/\\/|blob:)[^)]+?):(\\d+):\\d+\\)?$/, '$1'), l.replace(/^.*:(\\d+):\\d+\\)?$/, '$1'))).join('\\n') : '') });
  const host = document.getElementById('${kind === 'react' ? 'root' : '__next'}');
  host.innerHTML = '<div class="lab-crash"><b>Could not start</b><pre></pre></div>';
  host.querySelector('pre').textContent = (e && e.message) || String(e);
  hook.ready();
}
</script></head><body><div id="${kind === 'react' ? 'root' : '__next'}"></div></body></html>`;
  }

  /**
   * Create a frame for a lesson. Returns a promise of
   * { iframe, win, doc, logs, trace, errors (compile), url(), destroy() }.
   */
  LAB.mountFrame = async function (container, lesson, files, opts = {}) {
    const id = 'f' + (++frameSeq);
    const kind = lesson.kind;
    const logs = [], trace = [], urls = [];
    const frame = { id, kind, logs, trace, compileErrors: [], submits: [], currentUrl: '/', title: '' };
    let readyResolve;
    const ready = new Promise((r) => (readyResolve = r));
    LAB.frameHooks[id] = {
      blobFiles: {},
      log: (e) => { logs.push(e); opts.onLog && opts.onLog(e); },
      trace: (e) => { trace.push(e); opts.onTrace && opts.onTrace(e); },
      submit: (s) => frame.submits.push(s),
      url: (u, title) => { frame.currentUrl = u; frame.title = title || ''; opts.onUrl && opts.onUrl(u, title); },
      ready: () => readyResolve(),
    };
    let srcdoc;
    if (kind === 'web') {
      srcdoc = buildWebDoc(id, files, lesson, urls);
    } else {
      await LAB.loadBabel();
      const prefixed = {};
      for (const [k, v] of Object.entries(files)) prefixed['/' + k] = v;
      const { modules, errors } = compileAll(prefixed, kind);
      frame.compileErrors = errors;
      if (errors.length) {
        for (const e of errors) LAB.frameHooks[id].log({ level: 'error', side: 'compile', text: e.message, where: e.file + (e.line ? ':' + e.line : '') });
        srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:14px system-ui;margin:0;padding:16px;color:#7a1a12;background:#fff4f2}pre{white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;background:#fff;border:1px solid #f1b7ad;border-radius:8px;padding:10px}</style></head><body><b>Failed to compile</b>${errors.map((e) => `<p>${e.file}${e.line ? ':' + e.line : ''}</p><pre>${String(e.message).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</pre>`).join('')}</body></html>`;
        setTimeout(() => readyResolve(), 0);
      } else {
        const { imports, blobFiles } = linkModules(modules, kind, urls);
        Object.assign(LAB.frameHooks[id].blobFiles, blobFiles);
        srcdoc = buildModuleDoc(id, files, lesson, kind, imports);
      }
    }
    const iframe = document.createElement('iframe');
    iframe.className = 'lab-frame';
    iframe.title = 'Preview';
    if (opts.width) iframe.style.width = opts.width + 'px';
    container.appendChild(iframe);
    if (kind === 'web') iframe.addEventListener('load', () => setTimeout(() => readyResolve(), (lesson.libs || []).includes('tailwind') ? 350 : 40), { once: true });
    iframe.srcdoc = srcdoc;
    const timeout = setTimeout(() => { logs.push({ level: 'warn', side: 'browser', text: 'The preview took more than 25 s to start (slow network?).' }); readyResolve(); }, 25000);
    await ready;
    clearTimeout(timeout);
    frame.iframe = iframe;
    Object.defineProperty(frame, 'win', { get: () => iframe.contentWindow });
    Object.defineProperty(frame, 'doc', { get: () => iframe.contentDocument });
    frame.navigate = (url) => (iframe.contentWindow.__labNext ? iframe.contentWindow.__labNext.navigate(url) : Promise.resolve());
    frame.destroy = () => {
      try { iframe.remove(); } catch (e) {}
      urls.forEach((u) => URL.revokeObjectURL(u));
      delete LAB.frameHooks[id];
    };
    return frame;
  };

  /* ------------------------------------------------------------ tester */
  LAB.makeFrameTester = function (frame) {
    const results = [];
    const W = () => frame.iframe.contentWindow;
    const D = () => frame.iframe.contentDocument;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const el = (s) => {
      const e = typeof s === 'string' ? D().querySelector(s) : s;
      if (!e) throw new Error('Nothing in the page matches ' + s);
      return e;
    };
    async function waitFor(fn, ms = 4000) {
      const end = Date.now() + ms;
      for (;;) {
        let v; try { v = fn(); } catch (e) { v = false; }
        if (v) return v;
        if (Date.now() > end) return v;
        await wait(25);
      }
    }
    async function settle(ms) {
      await wait(ms ?? (frame.kind === 'web' ? 30 : 50));
      await waitFor(() => !(W().__labBusy > 0), 6000);
      await wait(frame.kind === 'web' && /tailwind/.test(String(D().head.innerHTML)) ? 60 : 20);
    }
    const setValue = (e, v) => {
      const win = W();
      const proto = e.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : e.tagName === 'SELECT' ? win.HTMLSelectElement.prototype : win.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, v);
    };
    const fire = (e, type, Ctor = 'Event', init = {}) => e.dispatchEvent(new (W()[Ctor])(type, { bubbles: true, cancelable: true, ...init }));
    const t = {
      results, frame,
      get win() { return W(); },
      get doc() { return D(); },
      get root() { return D().body; },
      $: (s) => D().querySelector(s),
      $$: (s) => [...D().querySelectorAll(s)],
      count: (s) => D().querySelectorAll(s).length,
      exists: (s) => !!D().querySelector(s),
      text: (s) => ((s ? D().querySelector(s) : D().body)?.textContent || '').replace(/\s+/g, ' ').trim(),
      html: (s) => (D().querySelector(s) || {}).innerHTML || '',
      attr: (s, name) => { const e = D().querySelector(s); return e ? e.getAttribute(name) : null; },
      css: (s, prop) => { const e = typeof s === 'string' ? D().querySelector(s) : s; return e ? W().getComputedStyle(e).getPropertyValue(prop).trim() : null; },
      rect: (s) => { const e = typeof s === 'string' ? D().querySelector(s) : s; return e ? e.getBoundingClientRect() : null; },
      visible(s) {
        const e = typeof s === 'string' ? D().querySelector(s) : s;
        if (!e) return false;
        for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
          const cs = W().getComputedStyle(n);
          if (cs.display === 'none' || cs.visibility === 'hidden' || n.hidden) return false;
        }
        return true;
      },
      async click(s) { el(s).click(); await settle(); },
      async hover(s) { const e = el(s); fire(e, 'mouseover', 'MouseEvent'); e.dispatchEvent(new (W().MouseEvent)('mouseenter', { bubbles: false })); await settle(); },
      async unhover(s) { const e = el(s); fire(e, 'mouseout', 'MouseEvent'); e.dispatchEvent(new (W().MouseEvent)('mouseleave', { bubbles: false })); await settle(); },
      async type(s, value, opts = {}) {
        const e = el(s);
        e.focus && e.focus();
        if (opts.keys) {
          let v = '';
          for (const ch of String(value)) { v += ch; fire(e, 'keydown', 'KeyboardEvent', { key: ch }); setValue(e, v); fire(e, 'input', 'InputEvent', { data: ch, inputType: 'insertText' }); fire(e, 'keyup', 'KeyboardEvent', { key: ch }); }
        } else {
          setValue(e, value);
          fire(e, 'input', 'InputEvent', { inputType: 'insertText' });
        }
        fire(e, 'change');
        await settle();
      },
      async clear(s) { return t.type(s, ''); },
      async tick(s, on = true) { const e = el(s); if (e.checked !== on) e.click(); await settle(); },
      async select(s, value) { const e = el(s); setValue(e, value); fire(e, 'input'); fire(e, 'change'); await settle(); },
      async press(s, key) { const e = el(s); fire(e, 'keydown', 'KeyboardEvent', { key }); fire(e, 'keyup', 'KeyboardEvent', { key }); await settle(); },
      async submit(s) { const f = el(s); f.requestSubmit ? f.requestSubmit() : fire(f, 'submit'); await settle(); },
      async resize(width, height) { frame.iframe.style.width = width + 'px'; if (height) frame.iframe.style.height = height + 'px'; await wait(120); },
      async go(url) { await frame.navigate(url); await settle(); },
      url: () => frame.currentUrl,
      eval: (code) => W().eval(code),
      get console() { return frame.logs; },
      logged: (re) => frame.logs.some((l) => (re instanceof RegExp ? re.test(l.text) : l.text.includes(re))),
      get trace() { return frame.trace; },
      traced: (re) => frame.trace.some((l) => (re instanceof RegExp ? re.test(l.msg) : l.msg.includes(re))),
      get submits() { return frame.submits; },
      errors: () => frame.logs.filter((l) => l.level === 'error'),
      wait, waitFor, settle,
      ok(cond, msg) { results.push({ ok: !!cond, msg }); return !!cond; },
    };
    return t;
  };
})();
