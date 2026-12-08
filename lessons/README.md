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
