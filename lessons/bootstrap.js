LAB.track({
  id: 'bootstrap',
  title: 'Bootstrap',
  group: 'libs',
  realTitle: 'In a real project',
  blurb: 'A component library on top of CSS: the 12-column grid, utilities, components and the JavaScript plugins.',
  lessons: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: 'bootstrap-basics',
      title: 'How Bootstrap works: classes, variables, buttons',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>Bootstrap is not a framework you "run". It is three files you include:</p>
<ol>
<li><b><code>bootstrap.min.css</code></b>: about 230 KB of ready-made CSS rules. You use them by adding <b>class names</b> to your HTML. No class, no effect.</li>
<li><b>CSS variables</b> inside that file: <code>:root { --bs-primary: #0d6efd; --bs-body-font-size: 1rem; … }</code> and per component (<code>.btn { --bs-btn-padding-x: .75rem; … }</code>). Changing a variable restyles everything that uses it (lesson 7).</li>
<li><b><code>bootstrap.bundle.min.js</code></b>: the interactive parts (modals, dropdowns, collapse). When it loads it adds a few listeners on <code>document</code> that react to clicks on elements with <code>data-bs-*</code> attributes.</li>
</ol>
<div class="flow"><span>class="btn btn-primary"</span><span>.btn sets layout + reads --bs-btn-*</span><span>.btn-primary sets --bs-btn-bg</span><span>blue button</span></div>
<p>Look at how a button is built inside the CSS:</p>
<pre><code>.btn {                       /* the shape: padding, border, radius, font */
  --bs-btn-padding-y: .375rem;
  --bs-btn-bg: transparent;
  padding: var(--bs-btn-padding-y) var(--bs-btn-padding-x);
  background-color: var(--bs-btn-bg);
}
.btn-primary { --bs-btn-bg: #0d6efd; --bs-btn-color: #fff; … }   /* only the colours */
.btn-sm      { --bs-btn-padding-y: .25rem; --bs-btn-font-size: .875rem; }</code></pre>
<p>So classes <b>combine</b>: one base class (<code>btn</code>), one modifier for colour (<code>btn-primary</code>, <code>btn-outline-secondary</code>, <code>btn-danger</code>), one for size (<code>btn-sm</code>, <code>btn-lg</code>). The theme colours are <code>primary secondary success danger warning info light dark</code>; <code>text-bg-success</code> gives any element a background with a readable text colour.</p>
<p><b>Containers.</b> <code>.container</code> centres your content with a max-width that grows at each breakpoint (540, 720, 960, 1140, 1320 px). <code>.container-fluid</code> is always 100% wide.</p>
<div class="note">Bootstrap also ships "Reboot": a reset that sets <code>box-sizing: border-box</code>, removes the body margin and sets a system font. That's why a page changes look just by including it.</div>`,
      steps: [
        LAB.code`<p>Wrap everything in <code>&lt;div class="container py-4" id="page"&gt;</code>. The frame is 1024 px wide, so the container becomes 960 px and centred.</p>`,
        LAB.code`<p>Style the buttons: <code>#save</code> → <code>btn btn-primary</code>, <code>#cancel</code> → <code>btn btn-outline-secondary</code>, <code>#delete</code> → <code>btn btn-danger btn-sm</code>.</p>`,
        LAB.code`<p>Make <code>#status</code> a green badge: <code>badge text-bg-success</code>.</p>`,
        LAB.code`<p>Make <code>#like</code> a toggle button: classes <code>btn btn-outline-primary</code> and the attribute <code>data-bs-toggle="button"</code>. Click it in the preview: the bundle's listener adds <code>active</code> and <code>aria-pressed="true"</code>.</p>`,
      ],
      starter: LAB.code`<!-- TODO 1: wrap everything in <div class="container py-4" id="page"> ... </div> -->
<h1>Account settings</h1>
<p>Status: <span id="status">Active</span></p>

<!-- TODO 2: btn btn-primary / btn btn-outline-secondary / btn btn-danger btn-sm -->
<button id="save" type="button">Save</button>
<button id="cancel" type="button">Cancel</button>
<button id="delete" type="button">Delete account</button>

<hr>
<!-- TODO 4: btn btn-outline-primary + data-bs-toggle="button" -->
<button id="like" type="button"><i class="bi bi-heart"></i> Like</button>
`,
      solution: LAB.code`<div class="container py-4" id="page">
  <h1>Account settings</h1>
  <p>Status: <span id="status" class="badge text-bg-success">Active</span></p>

  <button id="save" type="button" class="btn btn-primary">Save</button>
  <button id="cancel" type="button" class="btn btn-outline-secondary">Cancel</button>
  <button id="delete" type="button" class="btn btn-danger btn-sm">Delete account</button>

  <hr>
  <button id="like" type="button" class="btn btn-outline-primary" data-bs-toggle="button">
    <i class="bi bi-heart"></i> Like
  </button>
</div>
`,
      hints: [
        LAB.code`Classes are space-separated in one attribute: <code>class="btn btn-danger btn-sm"</code>.`,
        LAB.code`The container is a wrapper: open it before <code>&lt;h1&gt;</code> and close it after the last button.`,
        LAB.code`<code>&lt;button id="like" type="button" class="btn btn-outline-primary" data-bs-toggle="button"&gt;</code>`,
      ],
      tests: async (t) => {
        const r = t.rect('#page');
        const vw = t.doc.documentElement.clientWidth;
        t.ok(r && Math.abs(r.width - 960) < 1 && Math.abs(r.left - (vw - r.width) / 2) < 2, '#page is a .container: 960px wide and centred at 1024px (width: ' + (r ? Math.round(r.width) : 'missing') + ')');
        t.ok(t.css('#save', 'background-color') === 'rgb(13, 110, 253)' && t.css('#save', 'color') === 'rgb(255, 255, 255)', '#save is a primary button (blue, white text)');
        t.ok(t.css('#cancel', 'background-color') === 'rgba(0, 0, 0, 0)' && t.css('#cancel', 'border-top-color') === 'rgb(108, 117, 125)', '#cancel is an outline-secondary button (transparent, grey border)');
        t.ok(t.css('#delete', 'background-color') === 'rgb(220, 53, 69)' && t.css('#delete', 'font-size') === '14px', '#delete is a small danger button (red, 14px text; it is ' + t.css('#delete', 'font-size') + ')');
        t.ok(t.css('#status', 'background-color') === 'rgb(25, 135, 84)' && t.$('#status').classList.contains('badge'), '#status is a green badge (badge text-bg-success)');
        await t.click('#like');
        t.ok(t.$('#like').classList.contains('active') && t.attr('#like', 'aria-pressed') === 'true', 'Clicking #like toggles it on (class "active", aria-pressed="true"), done by the bundle JS');
      },
      try: [
        LAB.code`Change <code>btn-primary</code> to <code>btn-warning</code>, <code>btn-dark</code> or <code>btn-link</code>. Only colours change: the shape comes from <code>.btn</code>.`,
        LAB.code`Add <code>style="--bs-btn-padding-x: 2rem"</code> to <code>#save</code>: you override one variable for one button.`,
        LAB.code`Replace <code>container</code> with <code>container-fluid</code> and compare widths.`,
      ],
      real: LAB.code`
<p>Quickest start, from the CDN (exactly what this lab does):</p>
<pre><code>&lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"&gt;
&lt;script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"&gt;&lt;/script&gt;</code></pre>
<p>With npm and Vite (Laravel):</p>
<pre><code>npm install bootstrap @popperjs/core sass

// resources/sass/app.scss
@import "bootstrap/scss/bootstrap";

// resources/js/app.js
import * as bootstrap from 'bootstrap';
window.bootstrap = bootstrap;</code></pre>
<p><code>composer require laravel/ui</code> + <code>php artisan ui bootstrap --auth</code> scaffolds exactly that, with login pages styled in Bootstrap.</p>`,
    },

    /* ------------------------------------------------------------------ 2 */
    {
      id: 'bootstrap-grid',
      title: 'The grid: rows, columns, breakpoints',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>The famous 12-column grid is just <b>flexbox + percentages + media queries</b>. Here is (simplified) what the CSS says:</p>
<pre><code>.row      { display: flex; flex-wrap: wrap;
            --bs-gutter-x: 1.5rem;
            margin-left: calc(-.5 * var(--bs-gutter-x)); margin-right: … }
.row > *  { width: 100%; flex-shrink: 0;            /* every child: full width */
            padding-left: calc(.5 * var(--bs-gutter-x)); padding-right: … }
.col-4    { flex: 0 0 auto; width: 33.33333333%; }  /* 4 of 12 */
@media (min-width: 768px) {
  .col-md-4 { flex: 0 0 auto; width: 33.33333333%; }
}</code></pre>
<p>So a column's width is <code>n / 12</code> of the row. When the widths in a row add up to more than 100%, <code>flex-wrap</code> pushes the next column onto a new line.</p>
<p><b>Mobile-first.</b> A class without a breakpoint (<code>col-6</code>) applies at every width. A class with one (<code>col-md-6</code>) lives inside <code>@media (min-width: 768px)</code>: it applies <em>from md upwards</em>. Below that, the column falls back to <code>.row &gt; * { width: 100% }</code>, so columns <b>stack</b> on phones without you writing anything.</p>
<pre><code>breakpoint   sm      md      lg      xl       xxl
min-width    576px   768px   992px   1200px   1400px</code></pre>
<div class="flow"><span>375px: width 100%</span><span>stacked</span><span>≥768px: col-md-4 = 33.3%</span><span>three side by side</span></div>
<p><b>Gutters.</b> The space between columns is padding on each column (half the gutter on each side) cancelled at the edges by the row's negative margin. <code>g-4</code> on the row sets <code>--bs-gutter-x</code> and <code>--bs-gutter-y</code> to 1.5rem; <code>g-0</code> removes them.</p>
<div class="note">Combine classes for different screens: <code>class="col-12 col-sm-6 col-lg-3"</code> = 1 per row on phones, 2 on small tablets, 4 on laptops. Plain <code>col</code> means "share the row equally".</div>`,
      steps: [
        LAB.code`<p>Turn <code>#cards</code> into a grid row with large gutters: <code>class="row g-4"</code>.</p>`,
        LAB.code`<p>Give <code>#a</code>, <code>#b</code> and <code>#c</code> the class <code>col-md-4</code>: three equal columns from 768 px up, stacked below.</p>`,
        LAB.code`<p>In the second row, <code>#main</code> and <code>#side</code> are <code>col</code> (equal halves). Make them <code>col-md-8</code> and <code>col-md-4</code>: main twice as wide as the sidebar.</p>`,
        LAB.code`<p>Drag the preview narrower (or use the phone width toggle if you have one) and watch everything stack below 768 px. The checks do the same with a 375 px frame.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<div class="container py-3">
  <h1 class="h4">Our plans</h1>

  <!-- TODO: class="row g-4" here, and col-md-4 on each card column -->
  <div id="cards">
    <div id="a"><div class="box">Free</div></div>
    <div id="b"><div class="box">Pro</div></div>
    <div id="c"><div class="box">Team</div></div>
  </div>

  <div class="row mt-4">
    <!-- TODO: col-md-8 and col-md-4 -->
    <main id="main" class="col"><div class="box">Main content</div></main>
    <aside id="side" class="col"><div class="box">Sidebar</div></aside>
  </div>
</div>
`,
        'style.css': LAB.code`.box { background: #e7f1ff; border: 1px solid #9ec5fe; border-radius: .5rem; padding: 1rem; height: 100%; }
`,
      },
      solution: {
        'index.html': LAB.code`<div class="container py-3">
  <h1 class="h4">Our plans</h1>

  <div id="cards" class="row g-4">
    <div id="a" class="col-md-4"><div class="box">Free</div></div>
    <div id="b" class="col-md-4"><div class="box">Pro</div></div>
    <div id="c" class="col-md-4"><div class="box">Team</div></div>
  </div>

  <div class="row mt-4">
    <main id="main" class="col-md-8"><div class="box">Main content</div></main>
    <aside id="side" class="col-md-4"><div class="box">Sidebar</div></aside>
  </div>
</div>
`,
        'style.css': LAB.code`.box { background: #e7f1ff; border: 1px solid #9ec5fe; border-radius: .5rem; padding: 1rem; height: 100%; }
`,
      },
      hints: [
        LAB.code`The row is the parent: <code>&lt;div id="cards" class="row g-4"&gt;</code>; the columns are its direct children.`,
        LAB.code`4 + 4 + 4 = 12 and 8 + 4 = 12: each row fills exactly its 12 columns.`,
        LAB.code`Replace <code>class="col"</code> with <code>class="col-md-8"</code> on <code>#main</code> and <code>class="col-md-4"</code> on <code>#side</code>.`,
      ],
      tests: async (t) => {
        await t.resize(1024);
        t.ok(t.css('#cards', 'display') === 'flex' && t.css('#cards', 'flex-wrap') === 'wrap' && t.css('#cards', '--bs-gutter-x') === '1.5rem',
          '#cards is a .row with g-4 (flex, wrap, --bs-gutter-x 1.5rem; it is ' + (t.css('#cards', '--bs-gutter-x') || 'unset') + ')');
        const [a, b, c] = ['#a', '#b', '#c'].map((s) => t.rect(s));
        const row = t.rect('#cards');
        t.ok(Math.abs(a.top - b.top) < 1 && Math.abs(b.top - c.top) < 1 && b.left >= a.right - 1, 'At 1024px, #a, #b and #c sit side by side');
        t.ok(Math.abs(a.width - row.width / 3) < 2 && Math.abs(a.width - c.width) < 1, 'At 1024px, each card column is a third of the row (' + Math.round(a.width) + 'px of ' + Math.round(row.width) + 'px)');
        const m = t.rect('#main'), s = t.rect('#side');
        t.ok(Math.abs(m.top - s.top) < 1 && Math.abs(m.width / s.width - 2) < 0.05, 'At 1024px, #main is twice as wide as #side (' + Math.round(m.width) + ' vs ' + Math.round(s.width) + ')');
        await t.resize(375);
        const [a2, b2, c2] = ['#a', '#b', '#c'].map((x) => t.rect(x));
        const row2 = t.rect('#cards');
        t.ok(b2.top >= a2.bottom - 1 && c2.top >= b2.bottom - 1 && Math.abs(a2.width - row2.width) < 2, 'At 375px, the cards stack, each full width');
        const m2 = t.rect('#main'), s2 = t.rect('#side');
        t.ok(s2.top >= m2.bottom - 1 && Math.abs(m2.width - s2.width) < 1, 'At 375px, #side drops below #main at the same width');
        await t.resize(1024);
      },
      try: [
        LAB.code`Change the cards to <code>col-6 col-lg-4</code>: two per row (the third wraps) until 992 px, then three.`,
        LAB.code`Replace <code>g-4</code> with <code>g-0</code> and then <code>gx-5 gy-1</code>: horizontal and vertical gutters are separate.`,
        LAB.code`Add a fourth card with <code>col-md-4</code>: 4 × 4 = 16 &gt; 12, so it wraps to a new line.`,
      ],
      real: LAB.code`
<p>In Sass you can change the grid itself before importing Bootstrap:</p>
<pre><code>// resources/sass/app.scss
$grid-columns: 12;
$grid-gutter-width: 2rem;
$grid-breakpoints: (xs: 0, sm: 576px, md: 768px, lg: 992px, xl: 1200px, xxl: 1400px);
@import "bootstrap/scss/bootstrap";</code></pre>
<p>Don't forget <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> in your layout's <code>&lt;head&gt;</code>: without it, phones pretend to be 980 px wide and your <code>md</code> columns never stack. In Blade, loop the columns: <code>@foreach ($plans as $plan) &lt;div class="col-md-4"&gt;…&lt;/div&gt; @endforeach</code>.</p>`,
    },

    /* ------------------------------------------------------------------ 3 */
    {
      id: 'bootstrap-utilities',
      title: 'Utilities: style without writing CSS',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>Utilities are tiny classes that each set <b>one</b> CSS property, usually with <code>!important</code> so they win over component styles. Instead of inventing a class name and writing CSS, you compose the look in the HTML.</p>
<pre><code>.p-4    { padding: 1.5rem !important; }
.mb-3   { margin-bottom: 1rem !important; }
.d-flex { display: flex !important; }
.text-primary { color: rgba(var(--bs-primary-rgb), var(--bs-text-opacity)) !important; }</code></pre>
<p><b>Spacing</b> follows a pattern: <code>{property}{side}-{size}</code>.</p>
<pre><code>property  m = margin, p = padding
side      t b s e (top, bottom, start, end), x (left+right), y (top+bottom), none = all
size      0 = 0, 1 = .25rem, 2 = .5rem, 3 = 1rem, 4 = 1.5rem, 5 = 3rem, auto</code></pre>
<p>So <code>px-3 py-2</code> = 16 px sideways, 8 px vertically; <code>ms-auto</code> pushes an item to the right in a flex row.</p>
<p><b>Responsive utilities</b> insert a breakpoint, just like the grid: <code>d-none d-md-block</code> means "hidden by default, a block from 768 px up". Internally that is <code>.d-none{display:none!important}</code> plus <code>@media (min-width:768px){.d-md-block{display:block!important}}</code>; the later, more specific-in-time rule wins when the media query matches.</p>
<div class="flow"><span>d-none</span><span>&lt; 768px: hidden</span><span>d-md-inline-block</span><span>≥ 768px: shown</span></div>
<p>Other families you'll use daily:</p>
<ul>
<li>Flex: <code>d-flex</code>, <code>justify-content-between</code>, <code>align-items-center</code>, <code>gap-2</code>, <code>flex-column</code>, <code>flex-wrap</code></li>
<li>Text: <code>text-primary</code>, <code>text-body-secondary</code>, <code>fw-bold</code>, <code>small</code>, <code>text-center</code>, <code>text-truncate</code></li>
<li>Look: <code>bg-white</code>, <code>border</code>, <code>border-primary</code>, <code>rounded-3</code>, <code>shadow-sm</code>/<code>shadow</code>/<code>shadow-lg</code></li>
</ul>
<div class="warn">Utilities are great for one-off layout tweaks. If the same 8 classes appear on 20 elements, make it a component (a Blade component, or a small CSS class) instead.</div>`,
      steps: [
        LAB.code`<p><code>#card</code>: add <code>p-4 mb-3 border border-primary rounded-3 shadow</code>.</p>`,
        LAB.code`<p><code>#header</code> and <code>#actions</code>: lay out their children in a row, pushed to the edges and vertically centred: <code>d-flex justify-content-between align-items-center</code>. Add <code>gap-2</code> to <code>#actions</code>.</p>`,
        LAB.code`<p><code>#card-title</code>: <code>text-primary fw-bold mb-0</code>.</p>`,
        LAB.code`<p><code>#tag</code>: make it a badge (<code>badge text-bg-warning</code>) that only shows from md up: <code>d-none d-md-inline-block</code>.</p>`,
      ],
      starter: LAB.code`<div class="container py-4">
  <!-- TODO: p-4 mb-3 border border-primary rounded-3 shadow -->
  <div id="card" class="bg-white">
    <!-- TODO: d-flex justify-content-between align-items-center -->
    <div id="header">
      <!-- TODO: text-primary fw-bold mb-0 -->
      <h2 id="card-title" class="h5">Weekly report</h2>
      <!-- TODO: badge text-bg-warning d-none d-md-inline-block -->
      <span id="tag">New</span>
    </div>
    <p id="body" class="my-3">Sales are up 12% this week. Three new customers signed up and churn stayed flat.</p>
    <!-- TODO: d-flex justify-content-between align-items-center gap-2 -->
    <div id="actions">
      <span id="meta" class="text-body-secondary small">Updated 2 hours ago</span>
      <button class="btn btn-primary btn-sm">Open report</button>
    </div>
  </div>
</div>
`,
      solution: LAB.code`<div class="container py-4">
  <div id="card" class="bg-white p-4 mb-3 border border-primary rounded-3 shadow">
    <div id="header" class="d-flex justify-content-between align-items-center">
      <h2 id="card-title" class="h5 text-primary fw-bold mb-0">Weekly report</h2>
      <span id="tag" class="badge text-bg-warning d-none d-md-inline-block">New</span>
    </div>
    <p id="body" class="my-3">Sales are up 12% this week. Three new customers signed up and churn stayed flat.</p>
    <div id="actions" class="d-flex justify-content-between align-items-center gap-2">
      <span id="meta" class="text-body-secondary small">Updated 2 hours ago</span>
      <button class="btn btn-primary btn-sm">Open report</button>
    </div>
  </div>
</div>
`,
      hints: [
        LAB.code`<code>p-4</code> is 1.5rem = 24 px padding on all four sides; <code>rounded-3</code> is an 8 px radius.`,
        LAB.code`Flex utilities go on the <em>parent</em> (<code>#header</code>, <code>#actions</code>), not on the children.`,
        LAB.code`<code>&lt;span id="tag" class="badge text-bg-warning d-none d-md-inline-block"&gt;</code>`,
      ],
      tests: async (t) => {
        await t.resize(1024);
        t.ok(['top', 'right', 'bottom', 'left'].every((s) => t.css('#card', 'padding-' + s) === '24px'), '#card has 24px padding on every side (p-4; top is ' + t.css('#card', 'padding-top') + ')');
        t.ok(t.css('#card', 'border-top-style') === 'solid' && t.css('#card', 'border-top-color') === 'rgb(13, 110, 253)' && t.css('#card', 'border-top-left-radius') === '8px' && t.css('#card', 'box-shadow') !== 'none',
          '#card has a primary border, 8px rounded corners and a shadow');
        t.ok(['#header', '#actions'].every((s) => t.css(s, 'display') === 'flex' && t.css(s, 'justify-content') === 'space-between' && t.css(s, 'align-items') === 'center'),
          '#header and #actions are flex rows: space-between, centred');
        t.ok(t.css('#actions', 'column-gap') === '8px', '#actions has gap-2 (8px; it is ' + t.css('#actions', 'column-gap') + ')');
        t.ok(t.css('#card-title', 'color') === 'rgb(13, 110, 253)' && t.css('#card-title', 'font-weight') === '700' && t.css('#card-title', 'margin-bottom') === '0px',
          '#card-title is primary, bold, with no bottom margin');
        const wide = t.visible('#tag') && t.$('#tag').classList.contains('badge') && t.css('#tag', 'background-color') === 'rgb(255, 193, 7)';
        await t.resize(375);
        const narrow = !t.visible('#tag');
        await t.resize(1024);
        t.ok(wide && narrow, '#tag is a yellow badge shown at 1024px and hidden at 375px (shown wide: ' + wide + ', hidden narrow: ' + narrow + ')');
        t.ok(!t.$$('style[data-file]').some((s) => s.textContent.trim()), 'No custom CSS was written: everything comes from Bootstrap classes');
      },
      try: [
        LAB.code`Swap <code>shadow</code> for <code>shadow-sm</code> and <code>shadow-lg</code>; swap <code>border-primary</code> for <code>border-0</code>.`,
        LAB.code`Add <code>flex-column flex-md-row</code> to <code>#actions</code>: stacked on phones, a row from md up.`,
        LAB.code`Give the button <code>ms-auto</code> and remove <code>justify-content-between</code>: the auto margin eats the free space.`,
      ],
      real: LAB.code`
<p>With Sass you can generate your own utilities through the utility API, or turn off the ones you don't need to shrink the CSS:</p>
<pre><code>// app.scss
@import "bootstrap/scss/functions";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/utilities";
$utilities: map-merge($utilities, (
  "cursor": (property: cursor, class: cursor, values: pointer grab)
));
@import "bootstrap/scss/utilities/api";</code></pre>
<p>This gives you <code>.cursor-pointer</code>. Bootstrap's utility classes are the same idea Tailwind CSS takes to the extreme.</p>`,
    },

    /* ------------------------------------------------------------------ 4 */
    {
      id: 'bootstrap-components',
      title: 'Components: navbar, card, alert, list group',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>A Bootstrap <b>component</b> is a set of classes that only work together, in a specific HTML structure. The documentation is the contract: copy the markup, then change the content. A card, for example:</p>
<pre><code>&lt;div class="card"&gt;            ← border, radius, flex column
  &lt;div class="card-body"&gt;     ← padding
    &lt;h5 class="card-title"&gt;…  ← margin
    &lt;p class="card-text"&gt;…
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p><b>The responsive navbar</b> combines CSS and JS. <code>navbar-expand-lg</code> means: from lg (992 px) up, show the links in a row and hide the hamburger; below lg, the links live in a <code>.collapse</code> (hidden: <code>.collapse:not(.show) { display: none }</code>) and the <code>.navbar-toggler</code> button appears.</p>
<div class="flow"><span>click .navbar-toggler</span><span>document listener sees data-bs-toggle="collapse"</span><span>finds data-bs-target="#nav"</span><span>.collapsing (height animates)</span><span>.collapse.show</span></div>
<p>The button has no JavaScript of its own. Bootstrap's bundle registered <b>one click listener on <code>document</code></b>; when a click bubbles up from an element matching <code>[data-bs-toggle="collapse"]</code>, it reads <code>data-bs-target</code>, creates (or reuses) a <code>Collapse</code> instance for <code>#nav</code> and toggles it. The animation adds <code>.collapsing</code>, sets an explicit height, waits for the CSS transition (≈350 ms), then leaves <code>.collapse.show</code>.</p>
<p>The same delegated mechanism closes alerts: a <code>.btn-close</code> with <code>data-bs-dismiss="alert"</code> inside an <code>.alert</code> fades the alert out and <b>removes it from the DOM</b>.</p>
<div class="note">Because the listeners are on <code>document</code>, components you add later (with fetch or Livewire) work without any initialisation: the attribute is enough.</div>
<div class="warn">Accessibility attributes (<code>aria-controls</code>, <code>aria-expanded</code>, <code>aria-label</code>) are part of the markup contract. Bootstrap updates <code>aria-expanded</code> for you, but only if it exists.</div>`,
      steps: [
        LAB.code`<p>Navbar: on the <code>.navbar-toggler</code> button add <code>data-bs-toggle="collapse"</code> and <code>data-bs-target="#nav"</code>. Give <code>#nav</code> the classes <code>collapse navbar-collapse</code>.</p>`,
        LAB.code`<p>Card: <code>#product</code> gets <code>card</code>; wrap its contents in <code>&lt;div class="card-body"&gt;</code>; the <code>h5</code> gets <code>card-title</code>; the sale label is a <code>badge text-bg-danger</code>.</p>`,
        LAB.code`<p>List group: <code>#menu</code> gets <code>list-group</code>, each <code>&lt;a&gt;</code> gets <code>list-group-item list-group-item-action</code>, and "Orders" also gets <code>active</code>.</p>`,
        LAB.code`<p>Alert: <code>#alert</code> gets <code>alert alert-warning alert-dismissible fade show</code>, and add a close button <code>&lt;button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"&gt;&lt;/button&gt;</code> inside it.</p>`,
      ],
      starter: LAB.code`<nav class="navbar navbar-expand-lg bg-body-tertiary">
  <div class="container">
    <a class="navbar-brand" href="#">Shop</a>
    <!-- TODO: data-bs-toggle="collapse" data-bs-target="#nav" -->
    <button class="navbar-toggler" type="button" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <!-- TODO: class="collapse navbar-collapse" -->
    <div id="nav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link active" href="#">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Products</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Contact</a></li>
      </ul>
    </div>
  </div>
</nav>

<div class="container py-4">
  <!-- TODO: alert alert-warning alert-dismissible fade show + a .btn-close -->
  <div id="alert" role="alert">Free shipping ends tonight!</div>

  <div class="row g-4">
    <div class="col-md-6">
      <!-- TODO: card, card-body, card-title, badge text-bg-danger -->
      <div id="product">
        <h5>Desk lamp <span>-20%</span></h5>
        <p>A warm light for late-night coding.</p>
        <a href="#" class="btn btn-primary">Add to cart</a>
      </div>
    </div>
    <div class="col-md-6">
      <!-- TODO: list-group, list-group-item list-group-item-action, one active -->
      <div id="menu">
        <a href="#">Profile</a>
        <a href="#">Orders</a>
        <a href="#">Settings</a>
      </div>
    </div>
  </div>
</div>
`,
      solution: LAB.code`<nav class="navbar navbar-expand-lg bg-body-tertiary">
  <div class="container">
    <a class="navbar-brand" href="#">Shop</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav"
            aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div id="nav" class="collapse navbar-collapse">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link active" href="#">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Products</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Contact</a></li>
      </ul>
    </div>
  </div>
</nav>

<div class="container py-4">
  <div id="alert" class="alert alert-warning alert-dismissible fade show" role="alert">
    Free shipping ends tonight!
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>

  <div class="row g-4">
    <div class="col-md-6">
      <div id="product" class="card">
        <div class="card-body">
          <h5 class="card-title">Desk lamp <span class="badge text-bg-danger">-20%</span></h5>
          <p class="card-text">A warm light for late-night coding.</p>
          <a href="#" class="btn btn-primary">Add to cart</a>
        </div>
      </div>
    </div>
    <div class="col-md-6">
      <div id="menu" class="list-group">
        <a href="#" class="list-group-item list-group-item-action">Profile</a>
        <a href="#" class="list-group-item list-group-item-action active" aria-current="true">Orders</a>
        <a href="#" class="list-group-item list-group-item-action">Settings</a>
      </div>
    </div>
  </div>
</div>
`,
      hints: [
        LAB.code`<code>data-bs-target</code> is a CSS selector, so it needs the <code>#</code>: <code>data-bs-target="#nav"</code>.`,
        LAB.code`Card structure: <code>.card &gt; .card-body &gt; .card-title + .card-text</code>.`,
        LAB.code`The close button must be <em>inside</em> the alert: <code>data-bs-dismiss="alert"</code> closes the nearest <code>.alert</code> ancestor.`,
      ],
      tests: async (t) => {
        await t.resize(1024);
        t.ok(t.visible('#nav') && !t.visible('.navbar-toggler'), 'At 1024px (≥ lg) the links in #nav are shown and the toggler is hidden');
        t.ok(t.exists('#product.card > .card-body .card-title .badge.text-bg-danger') && t.css('#product .badge', 'background-color') === 'rgb(220, 53, 69)', '#product is a card: .card > .card-body > .card-title with a red badge');
        const items = t.$$('#menu.list-group > .list-group-item');
        const active = t.$$('#menu .list-group-item.active');
        t.ok(items.length === 3 && active.length === 1 && active[0].textContent.trim() === 'Orders' && t.css(active[0], 'background-color') === 'rgb(13, 110, 253)',
          '#menu is a list group of 3 items with "Orders" active (blue)');
        t.ok(t.css('#alert', 'background-color') === 'rgb(255, 243, 205)' && t.exists('#alert .btn-close[data-bs-dismiss="alert"]'), '#alert is a warning alert with a close button');
        if (t.exists('#alert .btn-close')) await t.click('#alert .btn-close');
        await t.waitFor(() => !t.exists('#alert'), 1500);
        t.ok(!t.exists('#alert'), 'Clicking the close button removes #alert from the page');
        await t.resize(375);
        const collapsed = !t.visible('#nav') && t.visible('.navbar-toggler');
        await t.click('.navbar-toggler');
        await t.waitFor(() => t.$('#nav').classList.contains('show') && !t.$('#nav').classList.contains('collapsing'), 1500);
        t.ok(collapsed && t.visible('#nav') && t.$('#nav').classList.contains('show') && t.attr('.navbar-toggler', 'aria-expanded') === 'true',
          'At 375px #nav starts collapsed, and clicking the toggler opens it (.collapse.show, aria-expanded="true")');
        await t.resize(1024);
      },
      try: [
        LAB.code`Change <code>navbar-expand-lg</code> to <code>navbar-expand-md</code> and resize the preview: the hamburger now appears only below 768 px.`,
        LAB.code`In the console, run <code>bootstrap.Collapse.getInstance(document.querySelector('#nav'))</code> before and after clicking the toggler: the instance is created on the first click.`,
        LAB.code`Add <code>class="card-img-top"</code> to an <code>&lt;img&gt;</code> placed before <code>.card-body</code>, and <code>card-footer</code> after it.`,
      ],
      real: LAB.code`
<p>In Laravel, wrap repeated components in Blade components so the markup contract lives in one place:</p>
<pre><code>{{-- resources/views/components/alert.blade.php --}}
@props(['type' =&gt; 'info'])
&lt;div {{ $attributes-&gt;merge(['class' =&gt; "alert alert-$type alert-dismissible fade show"]) }} role="alert"&gt;
  {{ $slot }}
  &lt;button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"&gt;&lt;/button&gt;
&lt;/div&gt;

{{-- usage --}}
@if (session('status'))
  &lt;x-alert type="success"&gt;{{ session('status') }}&lt;/x-alert&gt;
@endif</code></pre>
<p>Laravel's paginator can render Bootstrap markup too: call <code>Paginator::useBootstrapFive()</code> in <code>AppServiceProvider::boot()</code>.</p>`,
    },

    /* ------------------------------------------------------------------ 5 */
    {
      id: 'bootstrap-forms',
      title: 'Forms and validation',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>Bootstrap's form classes restyle native controls so they look the same in every browser: <code>form-control</code> for text inputs and textareas, <code>form-select</code> for selects, <code>form-check</code> + <code>form-check-input</code> + <code>form-check-label</code> for checkboxes and radios, <code>form-label</code> for labels, and <code>input-group</code> to glue an addon (<code>input-group-text</code>) to an input.</p>
<p><b>Validation without a library.</b> Browsers already validate: <code>required</code>, <code>type="email"</code>, <code>pattern</code>, <code>min</code>… and expose the result through the <code>:invalid</code>/<code>:valid</code> CSS pseudo-classes and <code>form.checkValidity()</code>. Bootstrap only adds the <em>styling</em>, and it's gated by a class on the form:</p>
<pre><code>.was-validated .form-control:invalid  { border-color: var(--bs-form-invalid-border-color); … }
.was-validated .form-control:invalid ~ .invalid-feedback { display: block; }
.invalid-feedback { display: none; }   /* hidden until then */</code></pre>
<p>Why the gate? <code>:invalid</code> matches immediately, so an empty required field would be red before the user typed anything. So the pattern is:</p>
<div class="flow"><span>novalidate on &lt;form&gt;</span><span>submit event</span><span>preventDefault()</span><span>add .was-validated</span><span>checkValidity() ?</span><span>send / show errors</span></div>
<ol>
<li><code>novalidate</code> turns off the browser's own error bubbles, so your <code>submit</code> handler always runs.</li>
<li>In the handler, add <code>was-validated</code>: now the red/green styles and the <code>.invalid-feedback</code> messages appear.</li>
<li><code>form.checkValidity()</code> returns <code>true</code> only if every field is valid; only then do you continue.</li>
</ol>
<div class="note">The <code>.invalid-feedback</code> element must be a <b>sibling after</b> the input (the CSS uses <code>~</code>). Inside an <code>input-group</code>, add <code>has-validation</code> so the rounded corners stay right.</div>
<div class="warn">Browser validation is for the user's convenience. The server must validate again: anyone can remove <code>required</code> with DevTools.</div>`,
      steps: [
        LAB.code`<p>Add the right classes: <code>form-label</code> on every label (except the checkbox's), <code>form-control</code> on <code>#email</code> and <code>#username</code>, <code>form-select</code> on <code>#plan</code>, <code>form-check-input</code> on <code>#terms</code>. Put <code>novalidate</code> on <code>#signup</code>.</p>`,
        LAB.code`<p>Wrap <code>#username</code> in <code>&lt;div class="input-group has-validation"&gt;</code> with <code>&lt;span class="input-group-text"&gt;@&lt;/span&gt;</code> before it.</p>`,
        LAB.code`<p>In <code>script.js</code>, on <code>submit</code> of <code>#signup</code>: <code>preventDefault()</code>, add the class <code>was-validated</code>, and <code>return</code> if <code>!form.checkValidity()</code>.</p>`,
        LAB.code`<p>When valid: read the fields with <code>new FormData(form)</code>, set <code>#result</code>'s text to <code>Welcome, @ana! Plan: pro</code> (username and plan from the form) and remove its <code>d-none</code> class.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<div class="container py-4" style="max-width: 520px">
  <h1 class="h4 mb-3">Create account</h1>
  <!-- TODO: novalidate -->
  <form id="signup">
    <div class="mb-3">
      <label for="email">Email</label>
      <input type="email" id="email" name="email" required>
      <div class="invalid-feedback">Please enter a valid email.</div>
    </div>
    <div class="mb-3">
      <label for="username">Username</label>
      <!-- TODO: input-group has-validation with an @ addon -->
      <input id="username" name="username" required pattern="[a-z0-9_]{3,}">
      <div class="invalid-feedback">3+ characters: lowercase letters, digits, _</div>
    </div>
    <div class="mb-3">
      <label for="plan">Plan</label>
      <select id="plan" name="plan" required>
        <option value="">Choose…</option>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </select>
      <div class="invalid-feedback">Pick a plan.</div>
    </div>
    <div class="form-check mb-3">
      <input type="checkbox" id="terms" name="terms" required>
      <label class="form-check-label" for="terms">I accept the terms</label>
      <div class="invalid-feedback">You must accept the terms.</div>
    </div>
    <button class="btn btn-primary" type="submit">Sign up</button>
  </form>
  <div id="result" class="alert alert-success mt-3 d-none"></div>
</div>
`,
        'script.js': LAB.code`const form = document.querySelector('#signup');

// TODO: on submit: preventDefault, add "was-validated", stop if !form.checkValidity()
// TODO: when valid: "Welcome, @<username>! Plan: <plan>" into #result, remove d-none
`,
      },
      solution: {
        'index.html': LAB.code`<div class="container py-4" style="max-width: 520px">
  <h1 class="h4 mb-3">Create account</h1>
  <form id="signup" novalidate>
    <div class="mb-3">
      <label for="email" class="form-label">Email</label>
      <input type="email" id="email" name="email" class="form-control" required>
      <div class="invalid-feedback">Please enter a valid email.</div>
    </div>
    <div class="mb-3">
      <label for="username" class="form-label">Username</label>
      <div class="input-group has-validation">
        <span class="input-group-text">@</span>
        <input id="username" name="username" class="form-control" required pattern="[a-z0-9_]{3,}">
        <div class="invalid-feedback">3+ characters: lowercase letters, digits, _</div>
      </div>
    </div>
    <div class="mb-3">
      <label for="plan" class="form-label">Plan</label>
      <select id="plan" name="plan" class="form-select" required>
        <option value="">Choose…</option>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </select>
      <div class="invalid-feedback">Pick a plan.</div>
    </div>
    <div class="form-check mb-3">
      <input type="checkbox" id="terms" name="terms" class="form-check-input" required>
      <label class="form-check-label" for="terms">I accept the terms</label>
      <div class="invalid-feedback">You must accept the terms.</div>
    </div>
    <button class="btn btn-primary" type="submit">Sign up</button>
  </form>
  <div id="result" class="alert alert-success mt-3 d-none"></div>
</div>
`,
        'script.js': LAB.code`const form = document.querySelector('#signup');

form.addEventListener('submit', (event) => {
  event.preventDefault();               // we handle it, no page submit
  form.classList.add('was-validated');  // switch on Bootstrap's :invalid / :valid styles
  if (!form.checkValidity()) return;    // errors are now visible

  const data = new FormData(form);
  const result = document.querySelector('#result');
  result.textContent = 'Welcome, @' + data.get('username') + '! Plan: ' + data.get('plan');
  result.classList.remove('d-none');
});
`,
      },
      hints: [
        LAB.code`Without <code>novalidate</code>, the browser blocks the submit event when a field is invalid, so your handler never runs.`,
        LAB.code`<code>form.addEventListener('submit', (event) =&gt; { event.preventDefault(); form.classList.add('was-validated'); if (!form.checkValidity()) return; … });</code>`,
        LAB.code`<code>const data = new FormData(form); data.get('username')</code> reads by the <code>name</code> attribute.`,
      ],
      tests: async (t) => {
        t.ok(t.exists('#email.form-control') && t.exists('label[for="email"].form-label') && t.exists('#plan.form-select') && t.exists('#terms.form-check-input'),
          'Controls use form-control / form-select / form-check-input, labels use form-label');
        t.ok(t.exists('.input-group > .input-group-text + #username.form-control'), '#username sits in an .input-group after an .input-group-text "@" addon');
        await t.submit('#signup');
        await t.wait(250); // .form-control animates its border colour for 150ms
        t.ok(t.$('#signup').classList.contains('was-validated') && t.submits.length === 0, 'Submitting the empty form adds "was-validated" and does not do a page submit');
        const fb = t.$('#email ~ .invalid-feedback');
        t.ok(fb && t.visible(fb) && t.css('#email', 'border-top-color') === 'rgb(220, 53, 69)' && !t.visible('#result'),
          'The empty email shows a red border and its .invalid-feedback message; #result stays hidden');
        await t.type('#email', 'ana@example.test');
        await t.type('#username', 'ana');
        await t.select('#plan', 'pro');
        await t.tick('#terms', true);
        await t.wait(250);
        t.ok(t.css('#email', 'border-top-color') === 'rgb(25, 135, 84)', 'A valid email turns green (it is ' + t.css('#email', 'border-top-color') + ')');
        await t.submit('#signup');
        t.ok(t.visible('#result') && t.text('#result') === 'Welcome, @ana! Plan: pro', 'A valid submit shows "Welcome, @ana! Plan: pro" in #result (it shows "' + t.text('#result') + '")');
      },
      try: [
        LAB.code`Remove <code>novalidate</code> and submit empty: the browser's own bubble appears and your handler never runs.`,
        LAB.code`Type <code>Ana!</code> as username: the <code>pattern</code> fails. Read <code>document.querySelector('#username').validity</code> in the console: <code>patternMismatch: true</code>.`,
        LAB.code`Add <code>.valid-feedback</code> elements with "Looks good!" next to the inputs.`,
      ],
      real: LAB.code`
<p>With Laravel the server decides. Show its errors with the <em>server-side</em> classes, <code>is-invalid</code> on the control, instead of <code>was-validated</code>:</p>
<pre><code>&lt;input name="email" type="email"
       class="form-control @error('email') is-invalid @enderror"
       value="{{ old('email') }}"&gt;
@error('email')
  &lt;div class="invalid-feedback"&gt;{{ $message }}&lt;/div&gt;
@enderror</code></pre>
<pre><code>// controller
$request-&gt;validate(['email' =&gt; 'required|email|unique:users']);</code></pre>
<p>Use both: the browser catches empty fields instantly, the server catches "email already taken".</p>`,
    },

    /* ------------------------------------------------------------------ 6 */
    {
      id: 'bootstrap-plugins',
      title: 'JavaScript plugins: modal, dropdown, tooltip',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p><code>bootstrap.bundle.min.js</code> defines a global <code>bootstrap</code> object with one class per plugin: <code>bootstrap.Modal</code>, <code>Dropdown</code>, <code>Collapse</code>, <code>Tooltip</code>, <code>Popover</code>, <code>Toast</code>… ("bundle" means it includes Popper, the library that positions dropdowns and tooltips.)</p>
<p><b>The data API.</b> When the file loads, each plugin registers <b>one delegated listener on <code>document</code></b>, something like:</p>
<pre><code>document.addEventListener('click', (e) =&gt; {
  const trigger = e.target.closest('[data-bs-toggle="modal"]');
  if (!trigger) return;
  const target = document.querySelector(trigger.dataset.bsTarget);
  bootstrap.Modal.getOrCreateInstance(target).toggle(trigger);
});</code></pre>
<div class="flow"><span>click button</span><span>bubbles to document</span><span>data-bs-toggle="modal"</span><span>getOrCreateInstance(#confirm)</span><span>.show()</span><span>shown.bs.modal event</span></div>
<p>So <code>data-bs-toggle</code> + <code>data-bs-target</code> is all you need for modals, dropdowns, collapses and tabs. Instances are created lazily on the first click and stored per element (<code>bootstrap.Modal.getInstance(el)</code> returns it).</p>
<p><b>The JavaScript API</b> is the same classes, called by you: <code>bootstrap.Modal.getOrCreateInstance('#welcome').show()</code>. Use it when the trigger isn't a click (after a fetch, on a timer, from a form handler).</p>
<p><b>Events.</b> Plugins dispatch DOM events on the element: <code>show.bs.modal</code> (before, cancelable), <code>shown.bs.modal</code> (after the transition), <code>hide.bs.modal</code>, <code>hidden.bs.modal</code>. Listen with plain <code>addEventListener</code>.</p>
<div class="warn"><b>Tooltips and popovers are opt-in</b> for performance: Bootstrap does not create them from data attributes. You must initialise them yourself: <code>document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el =&gt; new bootstrap.Tooltip(el))</code>.</div>
<div class="note">A modal shows in two steps: <code>display:block</code>, then the <code>.show</code> class starts a 300 ms fade/slide transition and a <code>.modal-backdrop</code> is added to <code>&lt;body&gt;</code>. Only after the transition does <code>shown.bs.modal</code> fire.</div>`,
      steps: [
        LAB.code`<p>Make <code>#open-modal</code> open the <code>#confirm</code> modal with data attributes only: <code>data-bs-toggle="modal" data-bs-target="#confirm"</code>.</p>`,
        LAB.code`<p>Make <code>#menu-btn</code> a dropdown toggle: <code>data-bs-toggle="dropdown"</code> (the <code>.dropdown-menu</code> right after it is found automatically).</p>`,
        LAB.code`<p>In <code>script.js</code>, initialise every <code>[data-bs-toggle="tooltip"]</code> with <code>new bootstrap.Tooltip(el)</code>. Hover the <code>?</code> icon.</p>`,
        LAB.code`<p>Open <code>#welcome</code> from JavaScript: on click of <code>#open-js</code>, call <code>bootstrap.Modal.getOrCreateInstance('#welcome').show()</code>. Listen for <code>shown.bs.modal</code> on <code>#welcome</code> and set <code>#log</code> to <code>Welcome modal shown</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<div class="container py-4">
  <h1 class="h4 mb-3">Project</h1>
  <div class="d-flex gap-2 align-items-center">
    <!-- TODO 1: data-bs-toggle="modal" data-bs-target="#confirm" -->
    <button id="open-modal" type="button" class="btn btn-danger">Delete…</button>

    <button id="open-js" type="button" class="btn btn-outline-primary">Show welcome (JS)</button>

    <div class="dropdown">
      <!-- TODO 2: data-bs-toggle="dropdown" -->
      <button id="menu-btn" class="btn btn-secondary dropdown-toggle" type="button" aria-expanded="false">Actions</button>
      <ul id="menu" class="dropdown-menu">
        <li><a class="dropdown-item" href="#">Rename</a></li>
        <li><a class="dropdown-item" href="#">Duplicate</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#">Archive</a></li>
      </ul>
    </div>

    <i id="help" class="bi bi-question-circle fs-4" tabindex="0"
       data-bs-toggle="tooltip" data-bs-title="Deleting cannot be undone"></i>
  </div>
  <p id="log" class="mt-3 text-body-secondary"></p>
</div>

<div class="modal fade" id="confirm" tabindex="-1" aria-labelledby="confirm-title" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title fs-5" id="confirm-title">Delete project?</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">This cannot be undone.</div>
      <div class="modal-footer">
        <button id="cancel" type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-danger">Delete</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade" id="welcome" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-body">
        <h2 class="h5">Welcome back!</h2>
        <p class="mb-0">This modal was opened from JavaScript.</p>
      </div>
      <div class="modal-footer">
        <button id="welcome-ok" type="button" class="btn btn-primary" data-bs-dismiss="modal">OK</button>
      </div>
    </div>
  </div>
</div>
`,
        'script.js': LAB.code`// TODO 3: tooltips are opt-in: create one for every [data-bs-toggle="tooltip"]

// TODO 4: #open-js click -> bootstrap.Modal.getOrCreateInstance('#welcome').show()
//         and on "shown.bs.modal" of #welcome write "Welcome modal shown" into #log
`,
      },
      solution: {
        'index.html': LAB.code`<div class="container py-4">
  <h1 class="h4 mb-3">Project</h1>
  <div class="d-flex gap-2 align-items-center">
    <button id="open-modal" type="button" class="btn btn-danger"
            data-bs-toggle="modal" data-bs-target="#confirm">Delete…</button>

    <button id="open-js" type="button" class="btn btn-outline-primary">Show welcome (JS)</button>

    <div class="dropdown">
      <button id="menu-btn" class="btn btn-secondary dropdown-toggle" type="button"
              data-bs-toggle="dropdown" aria-expanded="false">Actions</button>
      <ul id="menu" class="dropdown-menu">
        <li><a class="dropdown-item" href="#">Rename</a></li>
        <li><a class="dropdown-item" href="#">Duplicate</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#">Archive</a></li>
      </ul>
    </div>

    <i id="help" class="bi bi-question-circle fs-4" tabindex="0"
       data-bs-toggle="tooltip" data-bs-title="Deleting cannot be undone"></i>
  </div>
  <p id="log" class="mt-3 text-body-secondary"></p>
</div>

<div class="modal fade" id="confirm" tabindex="-1" aria-labelledby="confirm-title" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title fs-5" id="confirm-title">Delete project?</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">This cannot be undone.</div>
      <div class="modal-footer">
        <button id="cancel" type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-danger">Delete</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade" id="welcome" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-body">
        <h2 class="h5">Welcome back!</h2>
        <p class="mb-0">This modal was opened from JavaScript.</p>
      </div>
      <div class="modal-footer">
        <button id="welcome-ok" type="button" class="btn btn-primary" data-bs-dismiss="modal">OK</button>
      </div>
    </div>
  </div>
</div>
`,
        'script.js': LAB.code`// Tooltips are opt-in: Bootstrap never creates them from data attributes alone.
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));

// The JavaScript API: the same Modal class the data API uses.
const welcome = bootstrap.Modal.getOrCreateInstance('#welcome');
document.querySelector('#open-js').addEventListener('click', () => welcome.show());

// Plugin events are ordinary DOM events with a namespace-like name.
document.querySelector('#welcome').addEventListener('shown.bs.modal', () => {
  document.querySelector('#log').textContent = 'Welcome modal shown';
});
`,
      },
      hints: [
        LAB.code`<code>data-bs-target</code> takes a selector: <code>"#confirm"</code>, with the <code>#</code>.`,
        LAB.code`<code>document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) =&gt; new bootstrap.Tooltip(el));</code>`,
        LAB.code`<code>document.querySelector('#welcome').addEventListener('shown.bs.modal', () =&gt; { … })</code>: the event fires after the fade-in finishes.`,
      ],
      tests: async (t) => {
        await t.click('#menu-btn');
        t.ok(t.$('#menu').classList.contains('show') && t.visible('#menu') && t.attr('#menu-btn', 'aria-expanded') === 'true', 'Clicking #menu-btn opens the dropdown (.dropdown-menu.show)');
        await t.click('#log');
        await t.hover('#help');
        await t.waitFor(() => t.exists('.tooltip.show'), 1000);
        t.ok(t.exists('.tooltip') && t.text('.tooltip').includes('Deleting cannot be undone'), 'Hovering #help shows a tooltip with its text (the tooltip was initialised)');
        await t.unhover('#help');
        await t.click('#open-modal');
        await t.waitFor(() => t.$('#confirm').classList.contains('show') && t.exists('.modal-backdrop.show'), 1500);
        t.ok(t.visible('#confirm') && t.$('#confirm').classList.contains('show') && t.exists('.modal-backdrop'), 'Clicking #open-modal opens #confirm with a backdrop (data API)');
        await t.wait(350);
        await t.click('#cancel');
        await t.waitFor(() => !t.visible('#confirm'), 1500);
        t.ok(!t.visible('#confirm'), 'Clicking Cancel (data-bs-dismiss="modal") hides #confirm again');
        await t.wait(100);
        await t.click('#open-js');
        await t.waitFor(() => t.text('#log') === 'Welcome modal shown', 1500);
        t.ok(t.visible('#welcome') && t.$('#welcome').classList.contains('show'), 'Clicking #open-js opens #welcome through the JavaScript API');
        t.ok(t.text('#log') === 'Welcome modal shown', '#log says "Welcome modal shown" after shown.bs.modal (it says "' + t.text('#log') + '")');
      },
      try: [
        LAB.code`Add <code>data-bs-placement="right"</code> to <code>#help</code>: Popper puts the tooltip on the other side (and flips it if there's no room).`,
        LAB.code`Add <code>data-bs-backdrop="static"</code> to <code>#confirm</code>: clicking outside no longer closes it.`,
        LAB.code`Listen for <code>hide.bs.modal</code> on <code>#confirm</code> and call <code>e.preventDefault()</code>: the modal refuses to close.`,
      ],
      real: LAB.code`
<p>With npm you can import only the plugins you use, which keeps the bundle small:</p>
<pre><code>// resources/js/app.js
import { Modal, Tooltip } from 'bootstrap';
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) =&gt; new Tooltip(el));</code></pre>
<p>Importing a plugin module also registers its data API listeners. A common Laravel pattern: a "Delete" form in a modal, opened by a button that passes the URL in a data attribute, read in <code>show.bs.modal</code> via <code>event.relatedTarget</code> (the button that triggered it).</p>
<p>If HTML is replaced after load (Livewire, Turbo), re-run tooltip initialisation on the new elements, or dispose old instances with <code>tooltip.dispose()</code>.</p>`,
    },

    /* ------------------------------------------------------------------ 7 */
    {
      id: 'bootstrap-theming',
      title: 'Customising: CSS variables and dark mode',
      kind: 'web',
      libs: ['bootstrap'],
      intro: LAB.code`
<p>Bootstrap 5.3 is built on <b>CSS custom properties</b> at two levels, and knowing which is which is the whole trick.</p>
<p><b>1. Global variables</b> on <code>:root</code>: <code>--bs-primary</code>, <code>--bs-primary-rgb</code>, <code>--bs-body-bg</code>, <code>--bs-border-radius</code>, <code>--bs-body-font-family</code>… Utilities read them at render time:</p>
<pre><code>.bg-primary { background-color: rgba(var(--bs-primary-rgb), var(--bs-bg-opacity)) !important; }
.card       { --bs-card-border-radius: var(--bs-border-radius); … }</code></pre>
<p>The <code>-rgb</code> version is a comma list (<code>13, 110, 253</code>) so utilities can add opacity (<code>bg-opacity-50</code>). Override both <code>--bs-primary</code> and <code>--bs-primary-rgb</code>.</p>
<p><b>2. Component variables</b>, defined on the component class itself. Some were baked in as plain colours when Bootstrap's Sass was compiled:</p>
<pre><code>.btn-primary { --bs-btn-bg: #0d6efd; --bs-btn-hover-bg: #0b5ed7; … }</code></pre>
<p>Changing <code>--bs-primary</code> does <b>not</b> change <code>.btn-primary</code>! You override the component variables on the component:</p>
<pre><code>.btn-primary { --bs-btn-bg: #7c3aed; --bs-btn-border-color: #7c3aed; --bs-btn-hover-bg: #6d28d9; }</code></pre>
<div class="flow"><span>your :root / .btn-primary</span><span>loaded after bootstrap.css</span><span>same specificity, later wins</span><span>var() resolves to your value</span></div>
<p><b>Colour modes.</b> <code>data-bs-theme="dark"</code> on any element (or <code>&lt;html&gt;</code>) re-defines the body/background/border variables for that subtree: <code>[data-bs-theme=dark] { --bs-body-bg: #212529; --bs-body-color: #dee2e6; … }</code>. Components and <code>bg-body</code>/<code>text-body</code> read those, so a whole section flips to dark with one attribute.</p>
<div class="note">Variables cascade and inherit like any CSS property, so you can scope a theme: <code>.promo { --bs-border-radius: 0; }</code> squares every card inside <code>.promo</code> only.</div>`,
      steps: [
        LAB.code`<p>In <code>style.css</code>, on <code>:root</code>, set <code>--bs-primary: #7c3aed</code>, <code>--bs-primary-rgb: 124, 58, 237</code> and <code>--bs-border-radius: 1rem</code>. The badge turns purple and the cards round off; the button doesn't change yet.</p>`,
        LAB.code`<p>Override the button's component variables in a <code>.btn-primary { … }</code> rule: <code>--bs-btn-bg</code> and <code>--bs-btn-border-color</code> <code>#7c3aed</code>, <code>--bs-btn-hover-bg</code> and <code>--bs-btn-hover-border-color</code> <code>#6d28d9</code>, <code>--bs-btn-active-bg</code> <code>#5b21b6</code>.</p>`,
        LAB.code`<p>Make the hero dark: add <code>data-bs-theme="dark"</code> to <code>#hero</code> (it already has <code>bg-body text-body</code>).</p>`,
        LAB.code`<p>Finish the landing section: <code>#features</code> needs three <code>.col-md-4</code> columns each holding a <code>.card</code>. One is there; add two more (<b>Secure</b>, <b>Friendly</b>).</p>`,
      ],
      starter: {
        'index.html': LAB.code`<!-- TODO 3: data-bs-theme="dark" -->
<section id="hero" class="py-5 bg-body text-body">
  <div class="container text-center">
    <span id="banner" class="badge bg-primary mb-3">New in 2.0</span>
    <h1 class="display-5 fw-bold">Ship faster with Lab</h1>
    <p class="lead text-body-secondary mb-4">Everything you need to build, test and deploy, in one place.</p>
    <a id="cta" href="#" class="btn btn-primary btn-lg px-4">Get started</a>
  </div>
</section>

<section class="container py-5">
  <!-- TODO 4: three col-md-4 columns with a card each -->
  <div id="features" class="row g-4">
    <div class="col-md-4">
      <div class="card h-100">
        <div class="card-body">
          <i class="bi bi-lightning-charge fs-2 text-primary"></i>
          <h3 class="h5 card-title mt-2">Fast</h3>
          <p class="card-text text-body-secondary">Builds in seconds, not minutes.</p>
        </div>
      </div>
    </div>
  </div>
</section>
`,
        'style.css': LAB.code`/* style.css is loaded AFTER bootstrap.css, so equal selectors here win. */

:root {
  /* TODO 1: --bs-primary, --bs-primary-rgb, --bs-border-radius */
}

/* TODO 2: .btn-primary component variables */
`,
      },
      solution: {
        'index.html': LAB.code`<section id="hero" class="py-5 bg-body text-body" data-bs-theme="dark">
  <div class="container text-center">
    <span id="banner" class="badge bg-primary mb-3">New in 2.0</span>
    <h1 class="display-5 fw-bold">Ship faster with Lab</h1>
    <p class="lead text-body-secondary mb-4">Everything you need to build, test and deploy, in one place.</p>
    <a id="cta" href="#" class="btn btn-primary btn-lg px-4">Get started</a>
  </div>
</section>

<section class="container py-5">
  <div id="features" class="row g-4">
    <div class="col-md-4">
      <div class="card h-100">
        <div class="card-body">
          <i class="bi bi-lightning-charge fs-2 text-primary"></i>
          <h3 class="h5 card-title mt-2">Fast</h3>
          <p class="card-text text-body-secondary">Builds in seconds, not minutes.</p>
        </div>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card h-100">
        <div class="card-body">
          <i class="bi bi-shield-check fs-2 text-primary"></i>
          <h3 class="h5 card-title mt-2">Secure</h3>
          <p class="card-text text-body-secondary">Secrets stay secret, by default.</p>
        </div>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card h-100">
        <div class="card-body">
          <i class="bi bi-emoji-smile fs-2 text-primary"></i>
          <h3 class="h5 card-title mt-2">Friendly</h3>
          <p class="card-text text-body-secondary">Clear errors and helpful docs.</p>
        </div>
      </div>
    </div>
  </div>
</section>
`,
        'style.css': LAB.code`/* style.css is loaded AFTER bootstrap.css, so equal selectors here win. */

:root {
  --bs-primary: #7c3aed;
  --bs-primary-rgb: 124, 58, 237;
  --bs-border-radius: 1rem;
}

/* component variables were compiled with the old blue: override them here */
.btn-primary {
  --bs-btn-bg: #7c3aed;
  --bs-btn-border-color: #7c3aed;
  --bs-btn-hover-bg: #6d28d9;
  --bs-btn-hover-border-color: #6d28d9;
  --bs-btn-active-bg: #5b21b6;
}
`,
      },
      hints: [
        LAB.code`Variables are declared like properties: <code>:root { --bs-primary-rgb: 124, 58, 237; }</code> (no <code>rgb()</code> around the numbers).`,
        LAB.code`If the badge is purple but the button is still blue, you changed the global variable but not the <code>.btn-primary</code> component variables.`,
        LAB.code`Copy the whole <code>&lt;div class="col-md-4"&gt;…&lt;/div&gt;</code> block twice and change the titles.`,
      ],
      tests: async (t) => {
        await t.resize(1024);
        t.ok(t.css('#banner', 'background-color') === 'rgb(124, 58, 237)', '#banner (bg-primary) is purple through --bs-primary-rgb (it is ' + t.css('#banner', 'background-color') + ')');
        t.ok(t.css('#cta', 'background-color') === 'rgb(124, 58, 237)', '#cta (.btn-primary) is purple through --bs-btn-bg (it is ' + t.css('#cta', 'background-color') + ')');
        const hover = (t.css('#cta', '--bs-btn-hover-bg') || '').toLowerCase();
        t.ok(hover && hover !== '#0b5ed7', 'The button\'s hover colour was overridden too (--bs-btn-hover-bg is ' + (hover || 'unset') + ')');
        const cards = t.$$('#features > .col-md-4 > .card');
        t.ok(cards.length === 3 && cards.every((c) => t.css(c, 'border-top-left-radius') === '16px'), '#features has 3 col-md-4 cards with 16px corners from --bs-border-radius (found ' + cards.length + ')');
        t.ok(cards.length === 3 && cards.every((c) => Math.abs(t.rect(c).top - t.rect(cards[0]).top) < 1), 'At 1024px the three feature cards sit side by side');
        t.ok(t.attr('#hero', 'data-bs-theme') === 'dark' && t.css('#hero', 'background-color') === 'rgb(33, 37, 41)' && t.css('#hero', 'color') === 'rgb(222, 226, 230)',
          '#hero uses data-bs-theme="dark": dark background, light text (it is ' + t.css('#hero', 'background-color') + ')');
      },
      try: [
        LAB.code`Put <code>data-bs-theme="dark"</code> on the second section too: the cards flip to dark, and nothing else in your CSS changes.`,
        LAB.code`Set <code>--bs-body-font-family: Georgia, serif</code> on <code>:root</code>, or <code>--bs-border-radius: 0</code> for a sharp, brutalist look.`,
        LAB.code`Add <code>&lt;span class="badge bg-primary bg-opacity-50"&gt;</code>: that's why the <code>-rgb</code> variable exists.`,
      ],
      real: LAB.code`
<p>For a real theme, change Bootstrap's <b>Sass</b> variables before it compiles, so every component (buttons, hovers, focus rings, alerts) is generated from your colour:</p>
<pre><code>// resources/sass/app.scss
$primary: #7c3aed;
$border-radius: 1rem;
$font-family-sans-serif: "Inter", system-ui, sans-serif;
@import "bootstrap/scss/bootstrap";</code></pre>
<pre><code>// vite.config.js
laravel({ input: ['resources/sass/app.scss', 'resources/js/app.js'] })</code></pre>
<p>For a dark mode toggle, set the attribute on <code>&lt;html&gt;</code> and remember it: <code>document.documentElement.dataset.bsTheme = localStorage.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')</code>. Runtime CSS-variable overrides (this lesson) are perfect for per-tenant branding where you can't recompile.</p>`,
    },
  ],
});
