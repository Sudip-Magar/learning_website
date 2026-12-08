// Verifies every PHP lesson: the solution must pass all checks, the starter must fail at least one.
// Usage: node tools/test-lessons.mjs [track-or-lesson-id ...] [--verbose] [--show=<lesson-id>]
// Needs a local `php` (8.2+) on PATH. Runs with -n (no extensions) to match the browser's php-wasm.
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const show = (args.find((a) => a.startsWith('--show=')) || '').slice(7);
const filters = args.filter((a) => !a.startsWith('--'));

const ctx = { console, Buffer, TextEncoder };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root, 'js/lab-core.js'), 'utf8'), ctx, { filename: 'lab-core.js' });
for (const f of readdirSync(path.join(root, 'lessons')).filter((f) => f.endsWith('.js')).sort()) {
  vm.runInContext(readFileSync(path.join(root, 'lessons', f), 'utf8'), ctx, { filename: 'lessons/' + f });
}
const LAB = ctx.LAB;

const preludeCache = {};
const prelude = (name) => (preludeCache[name] ??= readFileSync(path.join(root, 'preludes', name + '.php.txt'), 'utf8'));

function run(lesson, code) {
  const names = ['base', ...(lesson.prelude || [])];
  const script = LAB.buildPhp({ preludes: names.map(prelude), code, tests: lesson.tests || '' });
  const r = spawnSync('php', ['-n', '-d', 'display_errors=1', '-d', 'memory_limit=256M'], { input: script, encoding: 'utf8', timeout: 20000 });
  if (r.error) throw r.error;
  return LAB.parseOutput((r.stdout || '') + (r.stderr || ''));
}

const ids = new Set(LAB.allLessons().map((l) => l.id));
let bad = 0, total = 0;
for (const track of LAB.tracks) {
  for (const lesson of track.lessons) {
    if (filters.length && !filters.includes(track.id) && !filters.includes(lesson.id)) continue;
    if (lesson.kind !== 'php') continue;
    total++;
    const problems = [];
    for (const k of ['id', 'title', 'intro', 'steps', 'starter', 'solution', 'hints', 'tests', 'real'])
      if (!lesson[k] || (Array.isArray(lesson[k]) && !lesson[k].length)) problems.push(`missing field "${k}"`);
    const sol = run(lesson, lesson.solution || '');
    if (!sol.finished) problems.push('solution: script did not finish (fatal error?)');
    if (!sol.checks.length) problems.push('solution: produced no checks');
    sol.checks.filter((c) => !c.ok).forEach((c) => problems.push('solution fails: ' + c.msg));
    const st = run(lesson, lesson.starter || '');
    if (st.checks.length && st.checks.every((c) => c.ok)) problems.push('starter already passes every check');
    if (problems.length) {
      bad++;
      console.log(`✗ ${track.id} / ${lesson.id}`);
      problems.forEach((p) => console.log('    - ' + p));
      console.log('    output: ' + sol.output.split('\n').slice(0, 12).join('\n            '));
    } else console.log(`✓ ${track.id} / ${lesson.id}  (${sol.checks.length} checks)`);
    if (verbose || show === lesson.id) {
      console.log('---- solution output ----\n' + sol.output);
      console.log('---- panels ----\n' + JSON.stringify(sol.panels, null, 1).slice(0, 4000));
      console.log('---- starter checks ----\n' + st.checks.map((c) => (c.ok ? ' ok ' : ' no ') + c.msg).join('\n'));
    }
  }
}
if (ids.size !== LAB.allLessons().length) { console.log('✗ duplicate lesson ids'); bad++; }
console.log(`\n${total - bad}/${total} PHP lessons OK`);
process.exit(bad ? 1 : 0);
