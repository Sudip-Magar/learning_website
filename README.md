# Code Lab

An interactive website for learning web development by writing code: HTML, CSS, JavaScript, jQuery, Bootstrap,
Tailwind CSS, React, Next.js, then PHP → Laravel → Alpine → Livewire → Spatie Permission → multi-tenancy.
It's plain HTML, CSS and JavaScript with no build step. Browser lessons run in a real preview frame, React and
Next.js code is compiled in the browser with Babel, and PHP runs with WebAssembly (php-wasm, PHP 8.4).

## Start it

```
cd D:\myself\Learning\laravel-lab
php -S localhost:8000
```

Then open http://localhost:8000. Use the server: React and Next.js lessons load ES modules, which browsers
block for pages opened straight from disk.

You need an internet connection: the code editor, React 19 (esm.sh), Babel (about 3 MB), Bootstrap, jQuery,
Tailwind, Alpine, the PHP engine (about 13 MB) and the fonts load from CDNs and are cached afterwards.

## What's in a lesson

- **How it works**: what the framework or package does internally.
- **Your task**: small steps, each naming exactly what to write. Tick them off as you go.
- **Run** (or Ctrl + Enter): runs your code and the automatic checks.
- Panels:
  - HTML/CSS/JS/jQuery/Bootstrap/Tailwind/React: a live **Preview** (with phone/tablet widths), the **Console**
    (`console.log`, errors, every request to the built-in fake API at `/api/users`, `/api/todos`…) and **Checks**.
  - Next.js: Preview with an address bar, **What happened** (route match, what rendered on the server, which client
    components went to the browser, server actions, route handlers), Console (server and browser logs) and Checks.
  - PHP/Laravel: **Checks**, **Output**, **What happened** (middleware, gate decisions, events, queries) and **Database**.
  - Livewire: **Preview** and **Network** (each round-trip's snapshot, updates, calls and lifecycle hooks).
- **Stuck?**: hints one at a time, then the solution.
- **In a real project**: the real install commands, file paths and config.

Your code and progress are saved in the browser (localStorage).

## Tracks (115 lessons)

| Group | Track | Lessons |
|---|---|---|
| Web basics | HTML | 8 |
| | CSS | 10 |
| | JavaScript | 10 |
| CSS & JS libraries | jQuery | 6 |
| | Bootstrap 5 | 7 |
| | Tailwind CSS 4 | 7 |
| React & Next.js | React 19 | 9 |
| | Next.js (App Router) | 8 |
| PHP & Laravel | PHP foundations | 10 |
| | Laravel core | 11 |
| | Alpine.js | 7 |
| | Livewire | 7 |
| | Spatie Permission | 8 |
| | Multi-tenancy (stancl/tenancy) | 7 |

## How it works inside

- `js/frame.js` builds each browser lesson's preview page in an `<iframe>`: wires up your files and the CDN
  libraries, captures the console, fakes a small REST API, compiles JSX with Babel into ES modules (React 19 comes
  from esm.sh through an import map), and gives the checks their helpers.
- `js/runtime/next.mjs` is "Next Lite": a readable re-implementation of the Next.js App Router (server components,
  client components, server actions, route handlers, layouts, loading/error/not-found files, metadata).

- `preludes/*.php.txt` hold "Laravel Lite", small readable re-implementations of the **public APIs** of
  Laravel, Livewire 3, spatie/laravel-permission v6 and stancl/tenancy v3, with an in-memory database.
  Your lesson code is prepended with these, then run through `eval` so error line numbers match the editor.
  Reading these files is a good way to see how the real packages work.
- `js/livewire-sim.js` is the browser half of Livewire (wire:click, wire:model, morphing, wire:loading, `$wire`).
- `js/app.js` is the site: lessons, editor, runners and panels.
- `lessons/*.js` contain the lessons. See `lessons/README.md` to write your own.

Things the lab can't do (each lesson's "real app" section covers them): separate files and autoloading,
queues, a real MySQL server, sessions across page loads, artisan.

## Checking the lessons

```
node tools/test-lessons.mjs          # runs every PHP lesson's solution + starter with local `php -n`
node tools/test-browser.mjs react    # browser lessons in headless Edge/Chrome (needs the server on :8765
                                     # and puppeteer-core; add --starter to check that starters fail)
node tools/build-preludes.mjs        # rebuild js/preludes.js after editing a prelude
```
