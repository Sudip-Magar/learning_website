# Writing lessons

Each file in this folder registers one track:

```js
LAB.track({
  id: 'php',                      // short, unique
  title: 'PHP foundations',
  blurb: 'One sentence shown on the home page.',
  lessons: [ /* lesson objects, in order */ ],
});
```

Add the file to `index.html` (one `<script src="lessons/....js">` line) and to nothing else:
the test runner picks up every `.js` file here automatically.

## Lesson object (kind: 'php')

| field | what it is |
|---|---|
| `id` | globally unique, kebab-case, prefixed with the track id (`php-arrays`) |
| `title` | short |
| `kind` | `'php'` (also `'alpine'` and `'livewire'`, which use JS checks) |
| `prelude` | names of files in `preludes/` to load after `base`, e.g. `['laravel']` or `['laravel', 'spatie']` |
| `intro` | HTML. **How it works**: the mental model, what happens under the hood, a small diagram if useful |
| `steps` | array of HTML strings. Precise instructions the learner follows in order, each one small |
| `starter` | PHP code the editor opens with (starts with `<?php`). Contains `// TODO` markers |
| `solution` | complete working PHP code |
| `hints` | array of HTML strings, from gentle nudge to almost-the-answer |
| `tests` | PHP statements (no `<?php`) run **after** the learner's code, in the same global scope. Use `lab_check(bool, 'message')`; `lab_output()` returns everything their code echoed |
| `real` | HTML. **In a real Laravel app**: exact commands, file paths, config, and how it differs from the lab |
| `try` | optional array of HTML strings: "experiments" to try after passing (break it on purpose, change a value) |

Write code with `` LAB.code`...` `` (it is `String.raw`) so backslashes like `App\Models\User` survive.
Inside those template literals never write `${` or a backtick.

HTML helpers available in `intro`/`steps`/`real`:

- `<code>`, `<pre><code class="php">…</code></pre>` (escape `<` as `&lt;` inside HTML strings)
- `<div class="flow"><span>Request</span><span>Middleware</span><span>Controller</span></div>` draws a left-to-right arrow chain
- `<div class="note">…</div>` a highlighted aside; `<div class="warn">…</div>` a gotcha
- `<kbd>Ctrl</kbd>`

## Runtime helpers (preludes/base.php.txt)

- `lab_check($ok, $msg)` record a check
- `lab_output()` the learner's echoed output
- `lab_trace($msg, $kind)` adds a line to the **What happened** panel. kinds: `info`, `ok`, `deny`, `sql`, `event`, `step`
- `lab_panel($name, $data)` send data to a panel. `tables` is rendered as database tables:
  `['Connection name' => ['table' => [ [col => val, ...], ... ]]]`
- `dump()` / `dd()` like Laravel

The learner's code runs through `eval`, so error line numbers match the editor.
Never declare, in a prelude, a class or function name the learner is asked to write.

## Verify

```
node tools/test-lessons.mjs            # all tracks
node tools/test-lessons.mjs spatie     # one track
node tools/test-lessons.mjs --show=spatie-roles
```

Every solution must pass every check, and every starter must fail at least one.
Target PHP 8.3 syntax (the browser runs PHP 8.4 via php-wasm; avoid 8.5-only features).

---

## Browser lessons: kind `'web'`, `'react'`, `'next'`

These run in a real `<iframe>` next to the editor. Their tracks set `group` (`'web'`, `'libs'` or `'react'`)
and `realTitle: 'In a real project'`. `starter` and `solution` are **objects keyed by file name**; the editor
shows one tab per file, in the order of the keys (a plain string means `index.html` / `App.jsx` / `app/page.jsx`).

| kind | files | how it runs |
|---|---|---|
| `web` | `index.html`, `style.css`, `script.js` (any `*.html`, `*.css`, `*.js`) | `index.html` is the page. `<link href="style.css">` and `<script src="script.js">` that point at lesson files are wired up; css/js files that the HTML does not reference are added automatically (css in `<head>`, js at the end of `<body>`). If the HTML has no `<head>`, it's wrapped in a document. The preview updates live as you type. |
| `react` | `App.jsx` (+ more `*.jsx`/`*.js`, `*.css`) | Babel compiles every file (JSX, automatic runtime), the lab mounts `export default function App` into `#root` with React 19 `createRoot`. Imports: `react`, `react-dom`, `react-dom/client` and relative files (`./Button.jsx`, extension optional). `import './styles.css'` is allowed; all css files are loaded anyway. No npm packages. |
| `next` | `app/layout.jsx`, `app/page.jsx`, `app/**/page.jsx`, `app/**/layout.jsx`, `loading.jsx`, `error.jsx` (must be `'use client'`), `not-found.jsx`, `app/**/route.js`, `components/*.jsx`, `lib/*.js`, `app/globals.css` | "Next Lite" (`js/runtime/next.mjs`), App Router semantics of Next 15: Server Components by default (async allowed, rendered before React sees the tree), `'use client'` files, `'use server'` files and inline `'use server'` functions (server actions; React 19 `<form action={fn}>`, `useActionState`, `useFormStatus` work), `revalidatePath`, `redirect`, `notFound`, `cookies()`, `metadata`/`generateMetadata` (title templates), `[slug]`, `[...slug]`, `[[...slug]]`, `(group)` folders, route handlers (`GET/POST(request, { params })` returning `Response`/`NextResponse`), `next/link`, `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`, `useParams`), `next/image`, `next/headers`. `params` and `searchParams` are Promises (`const { slug } = await params`). `@/` imports resolve from the project root. Module state (`lib/db.js` arrays) lives as long as the Run, like a server process. Optional lesson field `startUrl` (default `/`). |

Extra lesson field for `web`: `libs: ['bootstrap' | 'jquery' | 'tailwind']` loads Bootstrap 5.3 (+ icons and the JS bundle),
jQuery 3.7 or Tailwind CSS 4 (browser build: css files become `<style type="text/tailwindcss">`, so `@theme`, `@apply` work).
Don't combine bootstrap and tailwind in one lesson (both define `.p-4`, etc.).

**Fake API** (web and react): `fetch`/`XMLHttpRequest`/`$.ajax` to `/api/users`, `/api/posts`, `/api/todos`, `/api/products`
(GET list, `?q=` search, `?field=value` filter, `?_limit=`; GET/PUT/PATCH/DELETE `/api/x/:id`; POST creates) answer after 300 ms
with JSON. Users: 5 (`id, name, username, email, city`); posts: 6 (`id, userId, title, body`); todos: 4 (`id, title, completed`, 2 completed);
products: 6 (`id, name, price, category, stock`). Requests appear in the Console tab.

A form submit without a JS handler doesn't navigate; it is logged ("Form submitted: GET /search?q=…") and recorded in `t.submits`.
Links don't navigate the preview (logged instead), except `#fragment` links.

### `tests: async (t) => { … }` for browser lessons

Checks run in a **separate hidden copy** (1024×720) of the preview, freshly loaded. `t.ok(cond, 'message')` records a check;
write messages as statements of what must be true, and include the actual value when it helps (`'The title is "About me" (it is "' + t.doc.title + '")'`).

| helper | |
|---|---|
| `t.doc`, `t.win` | the frame's `document` and `window` |
| `t.$(sel)`, `t.$$(sel)` (array), `t.count(sel)`, `t.exists(sel)` | query |
| `t.text(sel?)` (whitespace-collapsed), `t.html(sel)`, `t.attr(sel, name)` | read |
| `t.css(sel, 'prop')` computed style string (`'16px'`, `'rgb(255, 0, 0)'`, `'flex'`), `t.rect(sel)` | layout |
| `t.visible(sel)` | false if it or an ancestor is `display:none`, `visibility:hidden` or `hidden` |
| `await t.click(sel or element)`, `t.type(sel, text)` (works with React controlled inputs), `t.type(sel, text, { keys: true })` (one keydown/input per character), `t.clear(sel)`, `t.tick(sel, on)`, `t.select(sel, value)`, `t.press(sel, 'Enter')`, `t.submit(formSel)`, `t.hover(sel)`, `t.unhover(sel)` | interact; each waits until pending fake-API requests, navigations and server actions settle |
| `await t.resize(width)` | change the frame width (media queries, breakpoints) |
| `t.eval('expr')` | evaluate in the page's global scope: sees top-level `function`, `let`, `const` of classic scripts (`t.eval('typeof add')`) |
| `t.console` (array of `{level, side, text}`), `t.logged('text' or /re/)`, `t.errors()` | console lines (level `log/info/warn/error/net`) |
| `t.submits` | `[{method, action, data:[[k,v],…]}]` native form submits |
| `await t.settle(ms?)`, `await t.wait(ms)`, `await t.waitFor(() => cond, ms)` | timing |
| next only: `await t.go('/path')` (address bar: full load), `t.url()`, `t.trace` (`[{kind, msg}]`), `t.traced('text' or /re/)` | router & What happened |

Verify with the browser test (needs `php -S localhost:8765` running and puppeteer-core):

```
node tools/test-browser.mjs react            # all react lessons, solution must pass
node tools/test-browser.mjs react --starter  # every starter must fail at least one check
node tools/test-browser.mjs react-state --verbose
```
