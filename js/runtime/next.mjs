/* Next Lite: a small teaching re-implementation of the Next.js App Router (v15 semantics) that runs inside
   the lesson's preview frame. Server Components are rendered by `resolve()` below (they are plain async
   functions called before React sees the tree); Client Components ("use client") are left in the tree for
   React to render and keep state. Every step is reported to the "What happened" panel. */
import React, { createElement as h, isValidElement, cloneElement, createContext, useContext, useMemo, Component } from 'react';
import { createRoot } from 'react-dom/client';

const hook = window.__labHook;
const trace = (kind, msg) => hook.trace({ kind, msg });
const LATENCY = 120;
const ORIGIN = 'http://localhost:3000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (v) => (window.__labFmt ? window.__labFmt(v, 1) : String(v));
const thenable = (obj) => Object.assign(Promise.resolve(obj), obj);

/* ------------------------------------------------------------ client components & server actions */
const clientSet = new WeakSet();
const info = new WeakMap(); // component/function -> { name, file }
window.__labMarkClient = (ns, file) => {
  for (const k of Object.keys(ns)) {
    const v = ns[k];
    if (typeof v === 'function' || (v && typeof v === 'object' && v.$$typeof)) {
      try { clientSet.add(v); info.set(v, { name: k === 'default' ? (v.name || v.displayName || 'default') : k, file }); } catch (e) {}
    }
  }
};
const actionInfo = new WeakMap();
window.__labAction = (fn, name, file) => {
  if (typeof fn !== 'function' || actionInfo.has(fn)) return fn;
  const wrapped = (...args) => runAction(fn, name, file, args);
  actionInfo.set(wrapped, { name, file });
  wrapped.bind = (thisArg, ...pre) => window.__labAction((...a) => fn(...pre, ...a), name, file);
  return wrapped;
};

class NextSignal extends Error {
  constructor(kind, url) { super(kind === 'notFound' ? 'NEXT_NOT_FOUND' : 'NEXT_REDIRECT'); this.kind = kind; this.url = url; }
}
export function notFound() { throw new NextSignal('notFound'); }
export function redirect(url) { throw new NextSignal('redirect', url); }
export const permanentRedirect = redirect;

let actionCtx = null;
export function revalidatePath(path, type) {
  if (!actionCtx) { console.warn(`revalidatePath('${path}') was called outside a Server Action or Route Handler; nothing happens.`); return; }
  actionCtx.revalidated.push(`revalidatePath('${path}'${type ? `, '${type}'` : ''})`);
}
export function revalidateTag(tag) { if (actionCtx) actionCtx.revalidated.push(`revalidateTag('${tag}')`); }
export function unstable_noStore() {}

const jar = new Map();
let renderingServer = false;
export function cookies() {
  const store = {
    get: (name) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    has: (name) => jar.has(name),
    set: (name, value) => {
      if (typeof name === 'object') ({ name, value } = name);
      if (!actionCtx && renderingServer) throw new Error('Cookies can only be modified in a Server Action or Route Handler.');
      jar.set(name, String(value)); trace('event', `Set-Cookie: ${name}=${value}`); return store;
    },
    delete: (name) => { if (!actionCtx && renderingServer) throw new Error('Cookies can only be modified in a Server Action or Route Handler.'); jar.delete(name); trace('event', `Set-Cookie: ${name}=; Max-Age=0 (deleted)`); return store; },
  };
  return thenable(store);
}
export function headers() {
  const hd = new Headers({ host: 'localhost:3000', 'user-agent': navigator.userAgent, accept: 'text/html', cookie: [...jar].map(([k, v]) => k + '=' + v).join('; ') });
  return Object.assign(Promise.resolve(hd), { get: (k) => hd.get(k), has: (k) => hd.has(k) });
}
export class NextResponse extends Response {
  static json(data, init) { return Response.json(data, init); }
  static redirect(url, status = 307) { return new Response(null, { status, headers: { Location: String(url) } }); }
  static next() { return new Response(null, { status: 200 }); }
}
export const NextRequest = Request;

export function Image({ src, alt, width, height, fill, priority, quality, placeholder, ...rest }) {
  if (alt === undefined) console.warn(`Image with src "${src}" is missing the required "alt" property.`);
  const style = fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...(rest.style || {}) } : rest.style;
  return h('img', { ...rest, src, alt, width, height, style, loading: priority ? 'eager' : 'lazy', decoding: 'async' });
}

/* ------------------------------------------------------------ router hooks & Link */
const RouterCtx = createContext(null);
const hookName = (name) => (fn) => {
  try { return fn(); } catch (e) { throw hookError(e, name); }
};
function hookError(e, name, type) {
  const m = String(e && e.message).match(/reading '(use\w+)'|Invalid hook call/);
  if (!m) return e;
  if (!name && !m[1] && type) { const u = Function.prototype.toString.call(type).match(/\b(use[A-Z]\w*)\s*\(/); if (u) name = u[1]; }
  const err = new Error(`You're importing a component that needs \`${name || m[1] || 'a hook'}\`. This React Hook only works in a Client Component. To fix, mark the file (or its parent) with the "use client" directive.`);
  err.labHint = true;
  return err;
}
const router = {
  push: (href, o = {}) => navigate(href, { via: 'router.push()', scroll: o.scroll }),
  replace: (href) => navigate(href, { replace: true, via: 'router.replace()' }),
  back: () => back(),
  forward: () => forward(),
  refresh: () => navigate(current.url.pathname + current.url.search, { replace: true, refresh: true }),
  prefetch: () => {},
};
export function useRouter() { return hookName('useRouter')(() => { useContext(RouterCtx); return router; }); }
export function usePathname() { return hookName('usePathname')(() => (useContext(RouterCtx) || {}).pathname); }
export function useParams() { return hookName('useParams')(() => (useContext(RouterCtx) || {}).params || {}); }
export function useSearchParams() {
  return hookName('useSearchParams')(() => {
    const s = (useContext(RouterCtx) || {}).search || '';
    return useMemo(() => new URLSearchParams(s), [s]);
  });
}
const hrefOf = (href) => {
  if (typeof href === 'string') return href;
  const q = href.query ? '?' + new URLSearchParams(href.query).toString() : '';
  return (href.pathname || '') + q + (href.hash ? '#' + href.hash : '');
};
export function Link({ href, children, replace, scroll, prefetch, onClick, ...rest }) {
  const to = hrefOf(href);
  return h('a', {
    ...rest, href: to, 'data-lab-nav': '',
    onClick: (e) => {
      onClick && onClick(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || rest.target === '_blank') return;
      e.preventDefault();
      if (/^(https?:)?\/\//.test(to)) { hook.log({ level: 'info', side: 'browser', text: 'External link: ' + to + ' (not opened from the preview)' }); return; }
      navigate(to, { replace, via: '<Link>' });
    },
  }, children);
}
clientSet.add(Link); info.set(Link, { name: 'Link', file: 'next/link' });

/* ------------------------------------------------------------ files & routes */
let files = [];
let container = null;
const mods = {};
const load = (p) => (mods[p] ??= import('@lab' + p).then((m) => {
  for (const k of Object.keys(m)) if (typeof m[k] === 'function' && !info.has(m[k])) info.set(m[k], { name: k === 'default' ? (m[k].name || 'default') : k, file: p });
  return m;
}));
const dirOf = (p) => p.slice(0, p.lastIndexOf('/'));
const pick = (dir, name) => files.find((f) => f === `${dir}/${name}.jsx` || f === `${dir}/${name}.js` || f === `${dir}/${name}.tsx`);
const chain = (dir) => { const out = []; const parts = dir.split('/').filter(Boolean); for (let i = 1; i <= parts.length; i++) out.push('/' + parts.slice(0, i).join('/')); return out; };
const short = (f) => (f || '').replace(/^\//, '');

function routes() {
  return files.filter((f) => /^\/app\/(.+\/)?(page|route)\.(jsx?|tsx?)$/.test(f)).map((f) => ({
    file: f, dir: dirOf(f), kind: /\/page\.\w+$/.test(f) ? 'page' : 'route',
    segs: dirOf(f).split('/').slice(2).filter((s) => !/^\(.*\)$/.test(s)),
  }));
}
function match(pathname) {
  const parts = pathname.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
  let best = null;
  for (const r of routes()) {
    const params = {}; let score = 0, i = 0, ok = true;
    for (const s of r.segs) {
      let m;
      if ((m = s.match(/^\[\[\.\.\.(\w+)\]\]$/))) { if (i < parts.length) params[m[1]] = parts.slice(i); i = parts.length; score = score * 5 + 1; }
      else if ((m = s.match(/^\[\.\.\.(\w+)\]$/))) { if (i >= parts.length) { ok = false; break; } params[m[1]] = parts.slice(i); i = parts.length; score = score * 5 + 2; }
      else if ((m = s.match(/^\[(\w+)\]$/))) { if (i >= parts.length) { ok = false; break; } params[m[1]] = parts[i++]; score = score * 5 + 3; }
      else { if (parts[i] !== s) { ok = false; break; } i++; score = score * 5 + 4; }
    }
    if (!ok || i !== parts.length) continue;
    if (!best || score > best.score || (score === best.score && r.kind === 'page')) best = { ...r, params, score };
  }
  return best;
}

/* ------------------------------------------------------------ server rendering */
const LoadingMark = () => null, ErrorMark = () => null, NotFoundMark = () => null;
const nameOf = (type) => (info.get(type) || {}).name || type.displayName || type.name || 'Anonymous';
const fileOf = (type) => (info.get(type) || {}).file;

function serverError(message) { const e = new Error(message); e.labHint = true; return e; }

function checkSerializable(v, path, comp, seen = new Set()) {
  if (v == null || ['string', 'number', 'boolean', 'bigint'].includes(typeof v)) return;
  if (typeof v === 'function') {
    if (actionInfo.has(v)) return;
    throw serverError(`Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with "use server".\n  <${comp} ${path}={function ${v.name || ''}}>\nServer Components run on the server; a function can't travel to the browser. Move the handler into the Client Component, or make it a Server Action.`);
  }
  if (typeof v === 'symbol') throw serverError(`Symbols cannot be passed to Client Components: <${comp} ${path}={Symbol}>`);
  if (isValidElement(v) || seen.has(v)) return;
  seen.add(v);
  if (Array.isArray(v)) { v.forEach((x, i) => checkSerializable(x, `${path}[${i}]`, comp, seen)); return; }
  const tag = Object.prototype.toString.call(v);
  if (['[object Date]', '[object Map]', '[object Set]', '[object Promise]', '[object FormData]', '[object URLSearchParams]'].includes(tag) || typeof v.then === 'function') return;
  const proto = Object.getPrototypeOf(v);
  if (proto !== Object.prototype && proto !== null) throw serverError(`Only plain objects can be passed to Client Components from Server Components. ${(proto.constructor && proto.constructor.name) || 'Class'} objects are not supported.\n  <${comp} ${path}={${(proto.constructor && proto.constructor.name) || 'object'}}>`);
  for (const k of Object.keys(v)) checkSerializable(v[k], `${path}.${k}`, comp, seen);
}

async function resolve(node, ctx) {
  if (node == null || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') return node;
  if (typeof node.then === 'function') return resolve(await node, ctx);
  if (Array.isArray(node)) return Promise.all(node.map((n) => resolve(n, ctx)));
  if (!isValidElement(node)) {
    if (typeof node === 'object' && typeof node[Symbol.iterator] === 'function') return resolve([...node], ctx);
    if (typeof node === 'function') throw serverError(`Functions are not valid as a React child. This happens if you return a Component instead of <Component /> from render.`);
    if (typeof node === 'object') throw serverError(`Objects are not valid as a React child (found: object with keys {${Object.keys(node).join(', ')}}). If you meant to render a collection of children, use an array instead, or render a property like {item.name}.`);
    return node;
  }
  const { type, props } = node;
  const key = node.key;
  if (type === LoadingMark) {
    if (ctx.shell) { ctx.usedLoading = props.file; const L = (await load(props.file)).default; return resolve(h(L, { key }), ctx); }
    return resolve(props.children, ctx);
  }
  if (type === ErrorMark) {
    try { return await resolve(props.children, ctx); } catch (e) {
      if (e instanceof NextSignal) throw e;
      const E = (await load(props.file)).default;
      if (!clientSet.has(E)) throw serverError(`${short(props.file)} must be a Client Component. Add "use client" at the top of the file: error boundaries need to run in the browser.`);
      ctx.trace('deny', `${e.message.split('\n')[0]} → caught by ${short(props.file)}`);
      logServerError(e);
      const err = new Error(e.message); err.digest = String(Math.abs(hash(e.message)));
      return h(E, { key, error: err, reset: () => router.refresh() });
    }
  }
  if (type === NotFoundMark) {
    try { return await resolve(props.children, ctx); } catch (e) {
      if (!(e instanceof NextSignal) || e.kind !== 'notFound') throw e;
      ctx.status = 404;
      ctx.trace('deny', `notFound() was called → rendering ${short(props.file)} with status 404`);
      const NF = (await load(props.file)).default;
      return resolve(h(NF, { key }), ctx);
    }
  }
  if (typeof type === 'string') {
    for (const [k, v] of Object.entries(props)) {
      if (k !== 'children' && typeof v === 'function' && !actionInfo.has(v)) {
        throw serverError(`Event handlers cannot be passed to Client Component props.\n  <${type} ${k}={function ${v.name || k}}>\nIf you need interactivity, consider converting part of this to a Client Component (a file that starts with "use client").`);
      }
    }
    if (type === 'head') return null;
    const children = props.children === undefined ? undefined : await resolve(props.children, ctx);
    if (type === 'html' || type === 'body') {
      const { children: _c, lang, ...rest } = props;
      const p = { ...rest, key, [type === 'html' ? 'data-next-html' : 'data-next-body']: lang || '' };
      return Array.isArray(children) ? h('div', p, ...children) : h('div', p, children);
    }
    return props.children === undefined ? node : withChildren(node, children);
  }
  if (clientSet.has(type)) {
    const name = nameOf(type);
    const out = {};
    for (const [k, v] of Object.entries(props)) {
      if (k === 'children') continue;
      checkSerializable(v, k, name);
      if (isValidElement(v) || Array.isArray(v)) out[k] = await resolve(v, ctx);
    }
    ctx.clients.add(`<${name}>${fileOf(type) ? ' (' + short(fileOf(type)) + ')' : ''}`);
    if (props.children === undefined) return cloneElement(node, out);
    return withChildren(node, await resolve(props.children, ctx), out);
  }
  if (typeof type === 'function') {
    if (type.prototype && type.prototype.isReactComponent) throw serverError(`Class components can't be Server Components: <${type.name}>. Add "use client" to its file.`);
    const name = nameOf(type);
    const t0 = performance.now();
    let out, isAsync = false;
    try {
      out = type(props);
      if (out && typeof out.then === 'function') { isAsync = true; out = await out; }
    } catch (e) { throw hookError(e, null, type); }
    const ms = Math.round(performance.now() - t0);
    ctx.rendered.push(`${name}${fileOf(type) ? ' (' + short(fileOf(type)) + ')' : ''}${isAsync ? `, async, ${ms} ms` : ''}`);
    return resolve(out, ctx);
  }
  if (type && typeof type === 'object' && type.$$typeof === Symbol.for('react.memo') && !clientSet.has(type)) return resolve(h(type.type, { ...props, key }), ctx);
  // Fragment, Suspense, context providers…
  if (props && props.children !== undefined) return withChildren(node, await resolve(props.children, ctx));
  return node;
}
/* Static children (several JSX children) must be passed back as separate arguments, or React treats them as a list and asks for keys. */
function withChildren(node, children, extra) {
  return Array.isArray(children) && Array.isArray(node.props.children) ? cloneElement(node, extra, ...children) : cloneElement(node, { ...(extra || {}), children });
}
function hash(s) { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) | 0; return x; }
function logServerError(e) {
  hook.log({ level: 'error', side: 'server', text: (e.labHint ? 'Error: ' : '⨯ ' + (e.name || 'Error') + ': ') + e.message });
}

async function buildTree(m, url) {
  const pageMod = await load(m.file);
  const Page = pageMod.default;
  if (typeof Page !== 'function') throw serverError(`The default export is not a React Component in "${short(m.file)}". Add:\n  export default function Page() { return <h1>…</h1>; }`);
  const params = thenable({ ...m.params });
  const searchParams = thenable(Object.fromEntries(url.searchParams));
  let node = h(Page, { params, searchParams });
  const metaMods = [pageMod];
  let hasLoading = false;
  const dirs = chain(m.dir);
  for (let k = dirs.length - 1; k >= 0; k--) {
    const d = dirs[k];
    const nf = pick(d, 'not-found'), ld = pick(d, 'loading'), er = pick(d, 'error'), ly = pick(d, 'layout');
    if (nf) node = h(NotFoundMark, { file: nf }, node);
    if (ld) { node = h(LoadingMark, { file: ld }, node); hasLoading = true; }
    if (er) node = h(ErrorMark, { file: er }, node);
    if (ly) {
      const lm = await load(ly);
      if (typeof lm.default !== 'function') throw serverError(`The default export is not a React Component in "${short(ly)}".`);
      metaMods.unshift(lm);
      node = h(lm.default, { params }, node);
    }
  }
  return { node, metaMods, hasLoading, props: { params, searchParams } };
}
function Default404() {
  return h('div', { style: { fontFamily: 'system-ui', height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 } },
    h('h1', { style: { fontSize: 24, fontWeight: 500, paddingRight: 20, borderRight: '1px solid #0004', margin: 0 } }, '404'),
    h('p', { style: { margin: 0 } }, 'This page could not be found.'));
}
async function notFoundTree() {
  const nf = pick('/app', 'not-found');
  let node = h(nf ? (await load(nf)).default : Default404);
  const ly = pick('/app', 'layout');
  const metaMods = [];
  if (ly) { const lm = await load(ly); metaMods.push(lm); node = h(lm.default, { params: thenable({}) }, node); }
  return { node, metaMods, hasLoading: false, props: { params: thenable({}), searchParams: thenable({}) } };
}
async function computeMeta(metaMods, props) {
  let title = null, template = null, description = null;
  for (const mod of metaMods) {
    let md = mod.metadata;
    if (typeof mod.generateMetadata === 'function') md = await mod.generateMetadata(props);
    if (!md) continue;
    if (md.description) description = md.description;
    const t = md.title;
    if (t == null) continue;
    if (typeof t === 'string') title = template ? template.replace('%s', t) : t;
    else { title = t.absolute || t.default || title; if (t.template) template = t.template; }
  }
  return { title, description };
}
function Overlay({ error, where }) {
  return h('div', { className: 'lab-crash', style: { margin: 16 } },
    h('b', null, 'Unhandled Runtime Error' + (where ? ` (${where})` : '')),
    h('pre', null, String((error && error.message) || error)),
    h('p', { style: { margin: 0, color: '#7a1a12aa' } }, 'Fix the code and press Run.'));
}

async function serverPass(built, ctx) {
  const prevSide = window.__labSide;
  window.__labSide = 'server';
  if (ctx.shell) window.__labMute = true;
  renderingServer = true;
  try { return await resolve(built.node, ctx); }
  finally { renderingServer = false; window.__labSide = prevSide; window.__labMute = false; }
}

/* ------------------------------------------------------------ navigation */
let root = null;
let current = { url: new URL('/', ORIGIN), params: {} };
const stack = []; let pos = -1;
let navSeq = 0;
const busy = (d) => { window.__labBusy = (window.__labBusy || 0) + d; };

function commit(tree, url, params, full) {
  if (full && root) { root.unmount(); root = null; container.innerHTML = ''; }
  if (!root) {
    root = createRoot(container, {
      onUncaughtError: (error, i) => {
        hook.log({ level: 'error', side: 'browser', text: 'Unhandled Runtime Error: ' + ((error && error.message) || error) + (i && i.componentStack ? '\n' + i.componentStack.trim().split('\n').slice(0, 3).map((l) => '  ' + l.trim()).join('\n') : '') });
        setTimeout(() => root && root.render(h(Overlay, { error, where: 'in the browser' })), 0);
      },
      onCaughtError: (error) => hook.log({ level: 'error', side: 'browser', text: 'Caught by error.jsx: ' + ((error && error.message) || error) }),
    });
  }
  current = { url, params };
  const state = { pathname: url.pathname, search: url.search, params };
  window.__labSide = 'browser';
  root.render(h(RouterCtx.Provider, { value: state }, tree));
}

async function renderUrl(url, opts) {
  const m = match(url.pathname);
  const ctx = { rendered: [], clients: new Set(), status: 200, trace };
  if (m && m.kind === 'route') {
    const res = await callRoute(m, url, 'GET', {}, true);
    const text = await res.clone().text();
    let shown = text;
    try { shown = JSON.stringify(JSON.parse(text), null, 2); } catch (e) {}
    return { tree: h('pre', { className: 'lab-raw', style: { margin: 0, padding: 16, font: '13px/1.5 ui-monospace, monospace', whiteSpace: 'pre-wrap' } }, shown), params: m.params, title: url.pathname };
  }
  let built;
  try {
    if (!m) { trace('deny', `No page.jsx matches ${url.pathname} → 404`); ctx.status = 404; built = await notFoundTree(); }
    else { trace('info', `Matched ${short(m.file)}${Object.keys(m.params).length ? ' with params ' + JSON.stringify(m.params) : ''}`); built = await buildTree(m, url); }
    if (built.hasLoading && opts.onShell) {
      const shellCtx = { ...ctx, shell: true, rendered: [], clients: new Set(), trace: () => {} };
      const shell = await serverPass(built, shellCtx);
      if (shellCtx.usedLoading) { trace('info', `Streaming: ${short(shellCtx.usedLoading)} is shown at once while the page's data loads`); opts.onShell(shell, m ? m.params : {}); }
    }
    const tree = await serverPass(built, ctx);
    const meta = await computeMeta(built.metaMods, built.props);
    if (ctx.rendered.length) trace('ok', `Server rendered: ${ctx.rendered.join(' → ')}`);
    if (ctx.clients.size) trace('event', `Client components sent as references (their JS runs in the browser): ${[...ctx.clients].join(', ')}`);
    else trace('info', 'No client components on this page: zero component JavaScript shipped');
    return { tree, params: m ? m.params : {}, title: meta.title, description: meta.description, status: ctx.status, clients: ctx.clients };
  } catch (e) {
    if (e instanceof NextSignal && e.kind === 'redirect') return { redirect: e.url };
    if (e instanceof NextSignal && e.kind === 'notFound') {
      trace('deny', 'notFound() was called and there is no not-found.jsx above it → default 404 page');
      const nf = await notFoundTree();
      return { tree: await serverPass(nf, ctx), params: {}, title: '404: This page could not be found.', status: 404, clients: ctx.clients };
    }
    trace('deny', 'Server error: ' + String(e.message).split('\n')[0]);
    logServerError(e);
    return { tree: h(Overlay, { error: e, where: 'while rendering on the server' }), params: {}, title: 'Error', status: 500, clients: new Set() };
  }
}

async function navigate(href, opts = {}) {
  const url = new URL(href, current.url);
  if (url.origin !== ORIGIN) { hook.log({ level: 'info', side: 'browser', text: 'External URL: ' + url.href + ' (not opened from the preview)' }); return; }
  const seq = ++navSeq;
  busy(1);
  try {
    const path = url.pathname + url.search;
    if (!opts.silent) {
      if (opts.initial) trace('step', `GET ${path}: first load, the server renders the whole page to HTML`);
      else if (opts.full) trace('step', `GET ${path}: full page load (${opts.via || 'address bar'}); all React state in the browser is thrown away`);
      else if (opts.refresh) trace('step', `${opts.via || 'router.refresh()'}: the server re-renders ${path}`);
      else trace('step', `GET ${path} (RSC request, client-side navigation via ${opts.via || 'router'}): only the new server component payload is fetched`);
    }
    await sleep(LATENCY);
    const result = await renderUrl(url, {
      onShell: (shell, params) => { if (seq === navSeq) { commit(shell, url, params, !!opts.full); shellNav = seq; } },
    });
    if (seq !== navSeq) return;
    if (result.redirect) { trace('step', `redirect('${result.redirect}')`); await navigate(result.redirect, { replace: true, via: 'redirect()' }); return; }
    commit(result.tree, url, result.params, !!opts.full && shellNav !== seq);
    if (!opts.pop) {
      if (opts.replace || opts.refresh) { if (pos < 0) { stack.push(path); pos = 0; } else stack[pos] = path; }
      else { stack.splice(pos + 1); stack.push(path); pos = stack.length - 1; }
    }
    document.title = result.title || 'Next.js app';
    let md = document.querySelector('meta[name=description]');
    if (result.description) { if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.appendChild(md); } md.content = result.description; }
    else if (md) md.remove();
    hook.url(path, document.title, stack, pos);
    if (opts.initial || opts.full) {
      if (result.clients && result.clients.size) trace('event', `Browser: React hydrates ${result.clients.size} client component(s); everything else is plain HTML`);
    } else if (!opts.silent && !opts.refresh) trace('event', 'Browser: React merges the new tree; layouts that did not change (and their client state) are kept');
    if (opts.scroll !== false && !opts.refresh) window.scrollTo(0, 0);
    if (url.hash) setTimeout(() => { const t = document.getElementById(url.hash.slice(1)); if (t) t.scrollIntoView(); }, 30);
  } finally { busy(-1); }
}
let shellNav = 0;
function back() { if (pos > 0) { pos--; return navigate(stack[pos], { pop: true, via: 'back button' }); } }
function forward() { if (pos < stack.length - 1) { pos++; return navigate(stack[pos], { pop: true, via: 'forward button' }); } }

/* ------------------------------------------------------------ server actions */
async function runAction(fn, name, file, args) {
  busy(1);
  try {
    trace('step', `POST ${current.url.pathname} (server action ${name}() in ${short(file)})${args.length ? ' with ' + args.map(fmt).join(', ') : ''}`);
    await sleep(LATENCY);
    const prevCtx = actionCtx;
    const ctx = (actionCtx = { revalidated: [] });
    const side = window.__labSide;
    window.__labSide = 'server';
    let result, redirectTo = null;
    try {
      result = await fn(...args);
      trace('ok', `${name}() finished on the server${result !== undefined ? ', returned ' + fmt(result) : ''}`);
    } catch (e) {
      if (e instanceof NextSignal && e.kind === 'redirect') redirectTo = e.url;
      else { trace('deny', `${name}() threw: ${e.message}`); logServerError(e); throw e; }
    } finally { window.__labSide = side; actionCtx = prevCtx; }
    if (redirectTo) { trace('step', `redirect('${redirectTo}') from ${name}()`); await navigate(redirectTo, { via: 'redirect()' }); }
    else if (ctx.revalidated.length) {
      trace('event', `${ctx.revalidated.join(', ')} → the server re-renders the page and sends the fresh tree back with the action's response`);
      await navigate(current.url.pathname + current.url.search, { replace: true, refresh: true, silent: true });
    } else trace('info', 'No revalidatePath() or redirect(): the page on screen keeps showing the old server-rendered data');
    return result;
  } finally { busy(-1); }
}

/* ------------------------------------------------------------ route handlers (app/.../route.js) */
async function callRoute(m, url, method, init, fromAddressBar) {
  busy(1);
  try {
    if (!fromAddressBar) trace('step', `${method} ${url.pathname}${url.search} → route handler ${short(m.file)}`);
    else trace('info', `Matched route handler ${short(m.file)} (it returns data, not a page)`);
    await sleep(LATENCY);
    const mod = await load(m.file);
    const fn = mod[method];
    let res;
    if (typeof fn !== 'function') {
      trace('deny', `${short(m.file)} exports no ${method} function → 405 Method Not Allowed`);
      res = new Response(null, { status: 405 });
    } else {
      const req = new Request(url.href, { method, headers: init.headers, body: method === 'GET' || method === 'HEAD' ? undefined : init.body });
      Object.defineProperty(req, 'nextUrl', { value: url });
      const side = window.__labSide;
      window.__labSide = 'server';
      try { res = await fn(req, { params: thenable({ ...m.params }) }); }
      catch (e) { logServerError(e); res = new Response('Internal Server Error', { status: 500 }); }
      finally { window.__labSide = side; }
      if (!(res instanceof Response)) {
        trace('deny', `${method}() in ${short(m.file)} must return a Response, e.g. Response.json(data)`);
        res = new Response('Internal Server Error', { status: 500 });
      }
    }
    trace(res.ok ? 'ok' : 'deny', `← ${res.status}${res.headers.get('content-type') ? ' ' + res.headers.get('content-type').split(';')[0] : ''}`);
    return res;
  } finally { busy(-1); }
}
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const url = new URL(raw, current.url);
  if (url.origin !== ORIGIN) return realFetch(input, init);
  const method = String(init.method || (input && input.method) || 'GET').toUpperCase();
  const m = match(url.pathname);
  if (!m || m.kind !== 'route') {
    trace('deny', `${method} ${url.pathname} → 404 (no app${url.pathname}/route.js)`);
    return new Response('Not Found', { status: 404 });
  }
  return callRoute(m, url, method, init, false);
};

/* ------------------------------------------------------------ boot */
export async function boot(cfg) {
  files = cfg.files;
  container = document.getElementById('__next');
  window.__labNext = {
    navigate: (u) => navigate(u, { full: true, via: 'address bar' }),
    back, forward,
    refresh: () => navigate(current.url.pathname + current.url.search, { full: true, via: 'reload' }),
    onAnchor(e, a) {
      const href = a.getAttribute('href');
      const url = new URL(href, current.url);
      if (url.origin !== ORIGIN) { e.preventDefault(); hook.log({ level: 'info', side: 'browser', text: 'External link: ' + url.href + ' (not opened from the preview)' }); return; }
      e.preventDefault();
      navigate(href, { full: true, via: 'a plain <a> tag, not <Link>' });
    },
  };
  if (!pick('/app', 'layout')) {
    throw new Error("app/layout.jsx is missing. Every Next.js app needs a root layout that renders <html> and <body>:\n\nexport default function RootLayout({ children }) {\n  return <html lang=\"en\"><body>{children}</body></html>;\n}");
  }
  await navigate(cfg.start || '/', { initial: true });
}
