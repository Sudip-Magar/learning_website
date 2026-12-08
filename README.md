# Laravel Lab

An interactive website for learning PHP → Laravel → Alpine → Livewire → Spatie Permission → multi-tenancy
by writing code. It's plain HTML, CSS and JavaScript; PHP runs inside the browser with WebAssembly (php-wasm, PHP 8.4).

## Start it

```
cd D:\myself\Learning\laravel-lab
php -S localhost:8000
```

Then open http://localhost:8000. (Opening `index.html` directly also works: it falls back to `js/preludes.js`.)

You need an internet connection: the PHP engine (about 13 MB, downloaded once and cached), the code editor,
Alpine and the fonts load from CDNs.

## What's in a lesson

- **How it works**: what the framework or package does internally.
- **Your task**: small steps, each naming exactly what to write. Tick them off as you go.
- **Run** (or Ctrl + Enter): runs your code and the automatic checks.
- Panels: **Checks**, **Output**, **What happened** (a trace of middleware, gate decisions, events and queries),
  **Database** (every table after your run), and for Livewire, **Preview** and **Network** (each round-trip's
  snapshot, updates, calls and lifecycle hooks).
- **Stuck?**: hints one at a time, then the solution.
- **In a real Laravel app**: the real composer and artisan commands, file paths and config.

Your code and progress are saved in the browser (localStorage).

## Tracks (50 lessons)

| Track | Lessons |
|---|---|
| PHP foundations | 10 |
| Laravel core | 11 |
| Alpine.js | 7 |
| Livewire | 7 |
| Spatie Permission | 8 |
| Multi-tenancy (stancl/tenancy) | 7 |

## How it works inside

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
node tools/build-preludes.mjs        # rebuild js/preludes.js after editing a prelude
```
