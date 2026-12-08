// Browser test: loads each lesson in the real site (headless Edge/Chrome), puts the SOLUTION (or with
// --starter the STARTER) into the editor, presses Run and reads the checks.
//
//   node tools/test-browser.mjs [filters...] [--starter] [--verbose] [--url=http://localhost:8765/]
//
// filters match lesson ids by prefix (e.g. "react" or "css-flex"). Needs a running server:
//   php -S localhost:8765
// and puppeteer-core: set E2E_DIR to a folder where `npm i puppeteer-core` was run, or install it here.
// Set BROWSER to the Chrome/Edge executable if it is not at the default Edge path.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => (args.find((a) => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=') || d;
const only = args.filter((a) => !a.startsWith('--'));
const base = opt('url', 'http://localhost:8765/');
const starter = flag('starter');

const req = createRequire(process.env.E2E_DIR ? process.env.E2E_DIR.replace(/\/?$/, '/') + 'package.json' : import.meta.url);
const puppeteer = req('puppeteer-core');
const candidates = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
let errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(base + '#home', { waitUntil: 'networkidle2' });
const lessons = await page.evaluate(() => window.LAB.tracks.flatMap((t) => t.lessons.map((l) => ({ id: l.id, kind: l.kind }))));
let bad = 0, ran = 0;
const allErrors = [];
for (const l of lessons) {
  if (only.length && !only.some((o) => l.id.startsWith(o))) continue;
  ran++;
  errors = [];
  await page.goto('about:blank');
  await page.goto(base + '#home', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.LAB && window.LAB.asFiles);
  await page.evaluate((id, useStarter) => {
    const lesson = window.LAB.tracks.flatMap((t) => t.lessons).find((x) => x.id === id);
    const code = window.LAB.asFiles(lesson, useStarter ? lesson.starter : lesson.solution);
    const s = JSON.parse(localStorage.getItem('laravelLab.v1') || '{}');
    s.code = s.code || {}; s.code[id] = code;
    localStorage.setItem('laravelLab.v1', JSON.stringify(s));
  }, l.id, starter);
  await page.goto('about:blank');
  await page.goto(base + '#' + l.id, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#runBtn');
  await new Promise((r) => setTimeout(r, l.kind === 'php' ? 100 : 1200));
  await page.waitForFunction(() => !document.querySelector('#runBtn').disabled, { timeout: 180000 });
  const t0 = Date.now();
  await page.click('#runBtn');
  await new Promise((r) => setTimeout(r, 200));
  await page.waitForFunction(() => !document.querySelector('#runBtn').disabled, { timeout: 180000 });
  const res = await page.evaluate(() => ({
    status: document.querySelector('#status').textContent,
    checks: [...document.querySelectorAll('[data-pane=checks] .checks li')].map((li) => (li.classList.contains('ok') ? '✓ ' : '✗ ') + li.textContent.replace(/^[✓✗]/, '').trim()),
    console: [...document.querySelectorAll('#console li')].map((li) => li.textContent.trim()).filter((x, i, a) => a.indexOf(x) === i).slice(0, 8),
  }));
  const passed = /^All \d+ checks pass/.test(res.status);
  const good = starter ? !passed && res.checks.length > 0 : passed;
  if (!good) bad++;
  console.log(`${good ? '✓' : '✗'} ${l.id} [${l.kind}] ${res.status} (${Date.now() - t0} ms)`);
  if (!good || flag('verbose')) {
    res.checks.forEach((c) => console.log('     ' + c));
    if (res.console.length) console.log('     console:\n' + res.console.map((c) => '       | ' + c.replace(/\n/g, '\n       | ')).join('\n'));
  }
  if (!starter && errors.length) { allErrors.push(...errors.map((e) => l.id + ': ' + e)); }
}
console.log(`\n${ran} lessons, ${bad} ${starter ? 'starters that do not fail' : 'failing'}.` + (starter ? '' : ' Page errors: ' + (allErrors.length ? '\n' + [...new Set(allErrors)].slice(0, 20).join('\n') : 'none')));
await browser.close();
process.exit(bad ? 1 : 0);
