LAB.track({
  id: 'tailwind',
  title: 'Tailwind CSS',
  group: 'libs',
  realTitle: 'In a real project',
  blurb: 'Utility-first CSS: build any design straight in your HTML with small classes, variants and a theme.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'tailwind-utilities',
      title: 'Utility-first: classes that become CSS',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>Tailwind is not a stylesheet you download. It is a <b>compiler</b>. It reads your files (HTML, Blade, JSX…) as plain text, picks out every token that <i>could</i> be a class name, and for each one it recognises it generates exactly one CSS rule. A class you never use produces no CSS, so the output stays tiny.</p>
<div class="flow"><span>your files</span><span>scanner finds "p-4", "bg-white"…</span><span>match against utilities + theme</span><span>generated CSS</span><span>browser</span></div>
<p>In this lab the compiler runs inside the preview (the official browser build). It also watches the page, so a class added later by JavaScript gets its CSS a moment later.</p>
<p>Most utilities are one declaration built from a <b>theme variable</b>:</p>
<pre><code>p-4          →  padding: calc(var(--spacing) * 4);    /* --spacing is 0.25rem, so 1rem = 16px */
mt-2         →  margin-top: calc(var(--spacing) * 2);  /* 8px */
bg-indigo-600 → background-color: var(--color-indigo-600);  /* an oklch() colour */
text-2xl     →  font-size: var(--text-2xl); line-height: …  /* 1.5rem = 24px */
rounded-xl   →  border-radius: var(--radius-xl);</code></pre>
<p>Because spacing is a multiplier, any number works: <code>p-4</code>, <code>p-5</code>, even <code>p-13</code>. Colours come in shades 50–950 for each name (<code>slate</code>, <code>indigo</code>, <code>emerald</code>…).</p>
<p>The output is organised in <b>cascade layers</b>: <code>@layer theme, base, components, utilities;</code>. <code>base</code> is <b>Preflight</b>, a reset: headings lose their size and weight, margins become 0, lists lose bullets. That is why an <code>&lt;h2&gt;</code> looks like plain text until you give it utilities. Utilities sit in the last layer, so they win over the reset.</p>
<div class="warn">The scanner reads text, it does not run code. Write full class names: <code>'bg-' + colour</code> is never found, so <code>bg-red-500</code> is never generated. Use a lookup like <code>{ danger: 'bg-red-500' }</code> instead.</div>`,
      steps: [
        LAB.code`<p>On <code>#card</code> add <code>max-w-sm mx-auto p-6 bg-white rounded-xl shadow-lg</code>. That's a 384px-wide centred box with 24px padding, rounded corners and a shadow.</p>`,
        LAB.code`<p>On the heading <code>#title</code> add <code>text-2xl font-bold text-slate-900</code>. Preflight had reset it to normal text; now it's 24px and bold.</p>`,
        LAB.code`<p>On the paragraph <code>#body</code> add <code>mt-2 text-slate-600 leading-relaxed</code> (8px top margin, grey, airy line height).</p>`,
        LAB.code`<p>Turn the link <code>#cta</code> into a button: <code>inline-block mt-4 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<body class="bg-slate-100 p-8">
  <!-- TODO: style the card with utility classes -->
  <div id="card">
    <h2 id="title">Learn Tailwind</h2>
    <p id="body">Style anything without leaving your HTML. Every class is one small, predictable CSS rule.</p>
    <a id="cta" href="#start">Start the course</a>
  </div>
</body>
`,
      },
      solution: {
        'index.html': LAB.code`<body class="bg-slate-100 p-8">
  <div id="card" class="max-w-sm mx-auto p-6 bg-white rounded-xl shadow-lg">
    <h2 id="title" class="text-2xl font-bold text-slate-900">Learn Tailwind</h2>
    <p id="body" class="mt-2 text-slate-600 leading-relaxed">Style anything without leaving your HTML. Every class is one small, predictable CSS rule.</p>
    <a id="cta" href="#start" class="inline-block mt-4 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg">Start the course</a>
  </div>
</body>
`,
      },
      hints: [
        LAB.code`Classes go in one <code>class="…"</code> attribute separated by spaces. The order inside the attribute doesn't matter.`,
        LAB.code`<code>p-6</code> is <code>6 × 0.25rem = 1.5rem = 24px</code>; <code>px-4</code> is left+right 16px, <code>py-2</code> top+bottom 8px.`,
        LAB.code`<code>&lt;a&gt;</code> is inline, and vertical padding on inline elements doesn't push other lines away: that's why the button needs <code>inline-block</code>.`,
      ],
      tests: async (t) => {
        const set = (v) => v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent';
        t.ok(t.css('#card', 'padding-top') === '24px' && t.css('#card', 'padding-left') === '24px', 'The card has 24px padding (p-6) (it is ' + t.css('#card', 'padding-top') + ')');
        t.ok(set(t.css('#card', 'background-color')) && t.css('#card', 'box-shadow') !== 'none' && parseFloat(t.css('#card', 'border-top-left-radius')) > 0, 'The card has a background, a shadow and rounded corners');
        const w = t.rect('#card').width;
        t.ok(w <= 384 && w > 300, 'The card is at most 384px wide (max-w-sm) (it is ' + Math.round(w) + 'px)');
        t.ok(t.css('#title', 'font-size') === '24px' && t.css('#title', 'font-weight') === '700', 'The title is 24px and bold (it is ' + t.css('#title', 'font-size') + ', weight ' + t.css('#title', 'font-weight') + ')');
        t.ok(t.css('#body', 'margin-top') === '8px', 'The paragraph has an 8px top margin (mt-2) (it is ' + t.css('#body', 'margin-top') + ')');
        t.ok(t.css('#cta', 'display') === 'inline-block' && t.css('#cta', 'padding-left') === '16px' && t.css('#cta', 'padding-top') === '8px', 'The link is an inline-block with px-4 py-2 padding (16px / 8px)');
        t.ok(set(t.css('#cta', 'background-color')) && t.css('#cta', 'color') === 'rgb(255, 255, 255)', 'The link has a coloured background and white text');
      },
      try: [
        LAB.code`Change <code>p-6</code> to <code>p-13</code>. There is no "13" in a list anywhere, yet it works: the value is computed as <code>calc(var(--spacing) * 13)</code>.`,
        LAB.code`Add a made-up class like <code>p-banana</code>. Nothing happens and nothing breaks: the compiler simply doesn't recognise it, so no CSS is generated.`,
        LAB.code`Open your browser DevTools on the preview and look at the <code>&lt;style&gt;</code> Tailwind added in <code>&lt;head&gt;</code>: you will find only the classes you used.`,
      ],
      real: LAB.code`
<p>In a real project Tailwind runs at build time, not in the browser. With Vite (Tailwind v4):</p>
<pre><code>npm install tailwindcss @tailwindcss/vite</code></pre>
<pre><code>// vite.config.js
import tailwindcss from '@tailwindcss/vite';
export default { plugins: [tailwindcss()] };</code></pre>
<pre><code>/* resources/css/app.css (or src/style.css) */
@import "tailwindcss";</code></pre>
<p>That one import pulls in the theme, Preflight and the utilities. v4 finds your source files automatically (it ignores <code>.gitignore</code>d folders and <code>node_modules</code>); add more with <code>@source "../vendor/some-package";</code>.</p>
<p><b>Laravel 11/12</b> ships with this exact setup: <code>npm install &amp;&amp; npm run dev</code>, and <code>@vite('resources/css/app.css')</code> in your layout. Install the <b>Tailwind CSS IntelliSense</b> extension in VS Code for autocomplete and hover previews of the generated CSS.</p>
<div class="note">The browser build used in this lab (<code>@tailwindcss/browser</code>) is meant for prototypes only. It ships the whole compiler to every visitor.</div>`,
    },

    // ------------------------------------------------------------------ 2
    {
      id: 'tailwind-layout',
      title: 'Layout with flex & grid utilities',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>Layout utilities are one-to-one aliases of CSS properties. If you know Flexbox and Grid, you already know Tailwind layout. You just type less:</p>
<pre><code>flex            → display: flex;
items-center    → align-items: center;          (cross axis)
justify-between → justify-content: space-between; (main axis)
gap-4           → gap: calc(var(--spacing) * 4);  /* 16px */
flex-1          → flex: 1;                        /* take the free space */

grid            → display: grid;
grid-cols-3     → grid-template-columns: repeat(3, minmax(0, 1fr));
col-span-2      → grid-column: span 2 / span 2;</code></pre>
<p>Why <code>minmax(0, 1fr)</code> and not just <code>1fr</code>? A plain <code>1fr</code> track can't shrink below its content's minimum width. One long word or wide image would make one column fatter than the others. <code>minmax(0, 1fr)</code> really gives equal columns.</p>
<div class="flow"><span>nav: flex</span><span>children in a row</span><span>items-center: vertically centred</span><span>justify-between: pushed to the edges</span></div>
<p>The <b>parent</b> decides the layout (<code>flex</code>, <code>grid</code>, <code>gap</code>). A <b>child</b> can change its own place in it (<code>flex-1</code>, <code>col-span-2</code>, <code>self-end</code>). Most layout bugs come from putting a class on the wrong one of the two.</p>
<div class="note">Use <code>gap</code> instead of margins between items. It only puts space <i>between</i> children, so there's no extra space after the last one and no negative-margin tricks.</div>`,
      steps: [
        LAB.code`<p>Make the navbar <code>#nav</code> a flex row: <code>flex items-center justify-between gap-4 px-6 py-4 bg-slate-900 text-white</code>. The logo goes left, the button goes right.</p>`,
        LAB.code`<p>The links list <code>#links</code> is still a vertical list. Add <code>flex gap-6</code> to lay the three items out in a row.</p>`,
        LAB.code`<p>Make <code>#gallery</code> a grid of three equal columns: <code>grid grid-cols-3 gap-4 p-6</code>.</p>`,
        LAB.code`<p>Make the first tile <code>#featured</code> span two columns: add <code>col-span-2</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<body class="bg-slate-50">
  <!-- TODO: a flex navbar -->
  <nav id="nav">
    <a id="logo" href="#" class="text-xl font-bold">Snap</a>
    <ul id="links">
      <li><a href="#">Explore</a></li>
      <li><a href="#">Collections</a></li>
      <li><a href="#">About</a></li>
    </ul>
    <button id="login" class="px-4 py-2 rounded-lg bg-white text-slate-900 font-semibold">Log in</button>
  </nav>

  <!-- TODO: a 3-column grid -->
  <div id="gallery">
    <div id="featured" class="tile h-32 rounded-xl bg-rose-300"></div>
    <div class="tile h-32 rounded-xl bg-amber-300"></div>
    <div class="tile h-32 rounded-xl bg-lime-300"></div>
    <div class="tile h-32 rounded-xl bg-sky-300"></div>
    <div class="tile h-32 rounded-xl bg-violet-300"></div>
    <div class="tile h-32 rounded-xl bg-teal-300"></div>
  </div>
</body>
`,
      },
      solution: {
        'index.html': LAB.code`<body class="bg-slate-50">
  <nav id="nav" class="flex items-center justify-between gap-4 px-6 py-4 bg-slate-900 text-white">
    <a id="logo" href="#" class="text-xl font-bold">Snap</a>
    <ul id="links" class="flex gap-6">
      <li><a href="#">Explore</a></li>
      <li><a href="#">Collections</a></li>
      <li><a href="#">About</a></li>
    </ul>
    <button id="login" class="px-4 py-2 rounded-lg bg-white text-slate-900 font-semibold">Log in</button>
  </nav>

  <div id="gallery" class="grid grid-cols-3 gap-4 p-6">
    <div id="featured" class="tile h-32 rounded-xl bg-rose-300 col-span-2"></div>
    <div class="tile h-32 rounded-xl bg-amber-300"></div>
    <div class="tile h-32 rounded-xl bg-lime-300"></div>
    <div class="tile h-32 rounded-xl bg-sky-300"></div>
    <div class="tile h-32 rounded-xl bg-violet-300"></div>
    <div class="tile h-32 rounded-xl bg-teal-300"></div>
  </div>
</body>
`,
      },
      hints: [
        LAB.code`<code>flex</code>, <code>items-center</code> and <code>justify-between</code> all go on the <b>parent</b> <code>&lt;nav&gt;</code>, not on the logo or the button.`,
        LAB.code`The <code>&lt;ul&gt;</code> is a child of the nav <i>and</i> a flex container itself: <code>&lt;ul id="links" class="flex gap-6"&gt;</code>.`,
        LAB.code`<code>col-span-2</code> goes on the tile (the child), <code>grid-cols-3</code> on <code>#gallery</code> (the parent).`,
      ],
      tests: async (t) => {
        t.ok(t.css('#nav', 'display') === 'flex' && t.css('#nav', 'align-items') === 'center' && t.css('#nav', 'justify-content') === 'space-between', 'The nav is flex, items-center, justify-between (display ' + t.css('#nav', 'display') + ', justify-content ' + t.css('#nav', 'justify-content') + ')');
        const logo = t.rect('#logo'), login = t.rect('#login'), nav = t.rect('#nav');
        t.ok(Math.abs((logo.top + logo.height / 2) - (login.top + login.height / 2)) < 4 && login.right > nav.right - 40 && logo.left < nav.left + 40, 'The logo sits at the left edge and the login button at the right edge, on the same line');
        const lis = t.$$('#links li').map((li) => li.getBoundingClientRect());
        t.ok(t.css('#links', 'display') === 'flex' && lis.length === 3 && lis.every((r) => Math.abs(r.top - lis[0].top) < 2) && t.css('#links', 'column-gap') === '24px', 'The three links are in one row with a 24px gap (gap-6)');
        const cols = t.css('#gallery', 'grid-template-columns').split(' ').filter(Boolean);
        t.ok(t.css('#gallery', 'display') === 'grid' && cols.length === 3, 'The gallery is a grid with 3 columns (grid-template-columns: ' + t.css('#gallery', 'grid-template-columns') + ')');
        t.ok(t.css('#gallery', 'row-gap') === '16px' && t.css('#gallery', 'column-gap') === '16px', 'The gallery has a 16px gap (gap-4)');
        const tiles = t.$$('#gallery .tile').map((d) => d.getBoundingClientRect());
        t.ok(tiles.length === 6 && tiles[0].width > tiles[1].width * 1.9 && Math.abs(tiles[0].top - tiles[1].top) < 2 && tiles[2].top > tiles[0].bottom, 'The featured tile spans two columns, the second tile fills the first row, the third starts a new row');
      },
      try: [
        LAB.code`Replace <code>justify-between</code> with <code>justify-center</code>, then with <code>justify-end</code>, and watch where the free space goes.`,
        LAB.code`Give <code>#links</code> the class <code>flex-1</code> and <code>justify-center</code>: the list grabs all the free space and centres the links inside it.`,
        LAB.code`Try <code>grid-cols-[200px_1fr]</code> on the gallery: an arbitrary value where <code>_</code> stands for a space. You get a fixed column and a fluid one.`,
      ],
      real: LAB.code`
<p>In a Laravel Blade view or a React component you write exactly these classes. Your gallery would come from a loop:</p>
<pre><code>&lt;div class="grid grid-cols-3 gap-4"&gt;
  @foreach ($photos as $photo)
    &lt;img src="{{ $photo-&gt;url }}" class="h-32 w-full rounded-xl object-cover"&gt;
  @endforeach
&lt;/div&gt;</code></pre>
<p>The loop writes the class string once in the template, so the scanner finds it once and generates the CSS once, however many photos there are.</p>
<p>Install the <b>prettier-plugin-tailwindcss</b> Prettier plugin (<code>npm i -D prettier prettier-plugin-tailwindcss</code>). It sorts classes into a consistent order (layout first, then spacing, then colours…), so long class lists stay readable and diffs stay small.</p>`,
    },

    // ------------------------------------------------------------------ 3
    {
      id: 'tailwind-responsive',
      title: 'Responsive design: mobile-first breakpoints',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>Every utility can be prefixed with a breakpoint. The prefix compiles to a <b>min-width media query</b> around that one rule:</p>
<pre><code>md:grid-cols-3  →  .md\:grid-cols-3 {
                     @media (width &gt;= 48rem) {      /* 768px */
                       grid-template-columns: repeat(3, minmax(0, 1fr));
                     }
                   }</code></pre>
<p>The default breakpoints are theme variables: <code>sm</code> 40rem (640px), <code>md</code> 48rem (768px), <code>lg</code> 64rem (1024px), <code>xl</code> 80rem (1280px), <code>2xl</code> 96rem (1536px).</p>
<p>This is <b>mobile-first</b>. An unprefixed class applies at <i>every</i> width. A prefixed class means "from this width <b>and up</b>". So you design the phone layout first with plain classes, then add overrides for bigger screens:</p>
<div class="flow"><span>0px: grid-cols-1</span><span>768px+: md:grid-cols-3</span><span>1024px+: lg:text-4xl</span></div>
<p>Hiding and showing works the same way: <code>hidden md:flex</code> means "display:none, but display:flex from 768px". <code>md:hidden</code> means "visible, but hidden from 768px".</p>
<p>Why does <code>md:grid-cols-3</code> win over <code>grid-cols-1</code>, even if you write it first in the attribute? Class order in HTML never matters. Tailwind emits all breakpoint rules <b>after</b> the plain utilities in its stylesheet, smallest first. Same specificity, later rule, so it wins.</p>
<div class="warn"><code>sm:</code> does <b>not</b> mean "on small screens". It means "640px and wider". To target phones, use the unprefixed class. To target only a range, stack variants: <code>md:max-lg:flex</code>.</div>`,
      steps: [
        LAB.code`<p>The cards grid is "desktop-first": three columns even on a phone. On <code>#cards</code>, replace <code>grid-cols-3</code> with <code>grid-cols-1 md:grid-cols-3</code>.</p>`,
        LAB.code`<p>The desktop menu <code>#desktop-nav</code> should be hidden on phones and a flex row from <code>md</code>: give it <code>hidden md:flex gap-6</code>.</p>`,
        LAB.code`<p>The hamburger button <code>#menu-btn</code> is for phones only: add <code>md:hidden</code>.</p>`,
        LAB.code`<p>Make the headline <code>#title</code> grow on large screens: <code>text-2xl lg:text-4xl</code> (24px, 36px from 1024px).</p>`,
        LAB.code`<p>Drag the divider between the editor and the preview to make the preview narrower and wider, and watch everything switch at 768px.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<body class="bg-white text-slate-800">
  <header class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
    <a href="#" class="font-bold text-lg">Acme</a>
    <!-- TODO: hidden on phones, flex from md -->
    <nav id="desktop-nav" class="flex gap-6">
      <a href="#">Product</a><a href="#">Pricing</a><a href="#">Docs</a>
    </nav>
    <!-- TODO: only on phones -->
    <button id="menu-btn" class="px-3 py-1 rounded border border-slate-300">☰ Menu</button>
  </header>

  <main class="p-6">
    <!-- TODO: 24px, 36px from lg -->
    <h1 id="title" class="font-bold mb-4">Ship faster with Acme</h1>
    <!-- TODO: mobile-first grid -->
    <div id="cards" class="grid grid-cols-3 gap-4">
      <div class="card p-4 rounded-lg bg-slate-100">Fast</div>
      <div class="card p-4 rounded-lg bg-slate-100">Secure</div>
      <div class="card p-4 rounded-lg bg-slate-100">Simple</div>
    </div>
  </main>
</body>
`,
      },
      solution: {
        'index.html': LAB.code`<body class="bg-white text-slate-800">
  <header class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
    <a href="#" class="font-bold text-lg">Acme</a>
    <nav id="desktop-nav" class="hidden md:flex gap-6">
      <a href="#">Product</a><a href="#">Pricing</a><a href="#">Docs</a>
    </nav>
    <button id="menu-btn" class="md:hidden px-3 py-1 rounded border border-slate-300">☰ Menu</button>
  </header>

  <main class="p-6">
    <h1 id="title" class="text-2xl lg:text-4xl font-bold mb-4">Ship faster with Acme</h1>
    <div id="cards" class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="card p-4 rounded-lg bg-slate-100">Fast</div>
      <div class="card p-4 rounded-lg bg-slate-100">Secure</div>
      <div class="card p-4 rounded-lg bg-slate-100">Simple</div>
    </div>
  </main>
</body>
`,
      },
      hints: [
        LAB.code`Think "phone first": the plain class is the phone version, the <code>md:</code> class is the override for 768px and up.`,
        LAB.code`<code>hidden</code> is <code>display:none</code>; <code>md:flex</code> turns it back on from 768px. Order inside the attribute doesn't matter.`,
        LAB.code`<code>#menu-btn</code>: <code>class="md:hidden …"</code>. <code>#title</code>: <code>class="text-2xl lg:text-4xl font-bold mb-4"</code>.`,
      ],
      tests: async (t) => {
        await t.resize(1024);
        const tops = () => t.$$('#cards .card').map((c) => Math.round(c.getBoundingClientRect().top));
        const wide = tops();
        t.ok(wide.length === 3 && wide.every((x) => x === wide[0]), 'At 1024px the three cards sit side by side');
        t.ok(t.visible('#desktop-nav') && t.css('#desktop-nav', 'display') === 'flex', 'At 1024px the desktop nav is visible and flex (display: ' + t.css('#desktop-nav', 'display') + ')');
        t.ok(!t.visible('#menu-btn'), 'At 1024px the menu button is hidden');
        t.ok(t.css('#title', 'font-size') === '36px', 'At 1024px the title is 36px (lg:text-4xl) (it is ' + t.css('#title', 'font-size') + ')');
        await t.resize(375);
        const narrow = tops();
        t.ok(narrow.length === 3 && narrow[1] > narrow[0] && narrow[2] > narrow[1], 'At 375px the cards are stacked in one column');
        t.ok(!t.visible('#desktop-nav') && t.visible('#menu-btn'), 'At 375px the desktop nav is hidden and the menu button is visible');
        t.ok(t.css('#title', 'font-size') === '24px', 'At 375px the title is 24px (text-2xl) (it is ' + t.css('#title', 'font-size') + ')');
      },
      try: [
        LAB.code`Change <code>md:grid-cols-3</code> to <code>sm:grid-cols-2 lg:grid-cols-3</code>: one column on phones, two on tablets, three on laptops.`,
        LAB.code`Write <code>md:grid-cols-3 grid-cols-1</code> (prefixed class first). Nothing changes: the order in the stylesheet decides, not the order in the attribute.`,
        LAB.code`Try <code>max-md:bg-amber-100</code> on <code>&lt;main&gt;</code>: <code>max-*</code> variants mean "below this breakpoint", useful for a phone-only tweak.`,
      ],
      real: LAB.code`
<p>Change or add breakpoints in your CSS entry file. They're theme variables:</p>
<pre><code>@import "tailwindcss";
@theme {
  --breakpoint-xs: 30rem;     /* adds an xs: variant (480px) */
  --breakpoint-2xl: 100rem;   /* changes 2xl: */
}</code></pre>
<p>For components that should react to <i>their own</i> width rather than the window's (a card in a sidebar vs in the main column), use container queries, built into v4: <code>@container</code> on the parent, <code>@md:grid-cols-2</code> on the child.</p>
<p>Always test on a real phone or in DevTools device mode. Make sure your layout has <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> (Laravel's starter kits include it). Without it, phones pretend to be 980px wide and your <code>md:</code> rules apply on mobile.</p>`,
    },

    // ------------------------------------------------------------------ 4
    {
      id: 'tailwind-states',
      title: 'States: hover, focus, group and peer',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>A <b>variant</b> is a prefix ending in <code>:</code> that wraps a utility in a selector. The class name contains a colon, so in CSS it is escaped with a backslash:</p>
<pre><code>hover:bg-indigo-700 →
  .hover\:bg-indigo-700 {
    &amp;:hover {
      @media (hover: hover) { background-color: var(--color-indigo-700); }
    }
  }</code></pre>
<p>(v4 only applies hover on devices that can really hover, so a tap on a phone doesn't leave a "stuck" hover colour.) Some other variants:</p>
<pre><code>focus:…          &amp;:focus
focus-visible:…  &amp;:focus-visible    /* keyboard focus only: best for outlines */
active:…         &amp;:active           /* while pressed */
disabled:…       &amp;:disabled
group-hover:…    &amp;:is(:where(.group):hover *)       /* a .group ANCESTOR is hovered */
peer-checked:…   &amp;:is(:where(.peer):checked ~ *)    /* an EARLIER SIBLING .peer is checked */</code></pre>
<p><code>group</code> and <code>peer</code> are marker classes that generate no CSS. They only give the selector something to point at. <code>peer</code> uses the CSS sibling combinator <code>~</code>, which only looks <b>forward</b>, so the <code>.peer</code> element must come <b>before</b> the element that reacts. That is how you build a toggle switch with no JavaScript at all: a hidden checkbox (<code>peer sr-only</code>) followed by spans styled with <code>peer-checked:</code>.</p>
<div class="flow"><span>input.peer (checked)</span><span>~</span><span>span.peer-checked:bg-emerald-500</span></div>
<p>Variants stack from left to right: <code>md:hover:bg-x</code> means "on md screens, when hovered". <code>:where()</code> adds zero specificity, so every variant rule has the same specificity as a plain utility and the order of the generated stylesheet decides which one wins.</p>`,
      steps: [
        LAB.code`<p>On the button <code>#save</code> add the state classes <code>hover:bg-indigo-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600</code>.</p>`,
        LAB.code`<p>The second button <code>#busy</code> is <code>disabled</code>. Add <code>disabled:opacity-50 disabled:cursor-not-allowed</code> to it.</p>`,
        LAB.code`<p>On the input <code>#email</code> add <code>focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200</code>. Click into it in the preview.</p>`,
        LAB.code`<p>The card <code>#card</code> already has the class <code>group</code>. Give its title <code>#card-title</code> the class <code>group-hover:text-indigo-600</code>, so the title changes colour when you hover <i>anywhere</i> on the card.</p>`,
        LAB.code`<p>Toggle switch: the checkbox <code>#toggle</code> already has <code>peer sr-only</code>. Add <code>peer-checked:bg-emerald-500</code> to the track <code>#track</code> and <code>peer-checked:translate-x-5</code> to the knob <code>#dot</code>. Click the switch.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<body class="p-8 bg-slate-50 space-y-8 text-slate-800">
  <div class="flex gap-3">
    <!-- TODO: hover, active and focus-visible states -->
    <button id="save" class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold">Save</button>
    <!-- TODO: disabled state -->
    <button id="busy" disabled class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold">Saving…</button>
  </div>

  <!-- TODO: focus state -->
  <input id="email" type="email" placeholder="you@example.com"
         class="block w-72 px-3 py-2 rounded-lg border border-slate-300 bg-white">

  <a id="card" href="#" class="group block w-72 p-4 rounded-xl bg-white shadow">
    <!-- TODO: react to hovering the card -->
    <h3 id="card-title" class="font-bold">Tailwind tips</h3>
    <p class="text-sm text-slate-500">Hover anywhere on this card.</p>
  </a>

  <label class="relative inline-flex items-center gap-3 cursor-pointer">
    <input id="toggle" type="checkbox" class="peer sr-only">
    <!-- TODO: peer-checked on the track and the knob -->
    <span id="track" class="block w-11 h-6 rounded-full bg-slate-300"></span>
    <span id="dot" class="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow"></span>
    <span>Email notifications</span>
  </label>
</body>
`,
      },
      solution: {
        'index.html': LAB.code`<body class="p-8 bg-slate-50 space-y-8 text-slate-800">
  <div class="flex gap-3">
    <button id="save" class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Save</button>
    <button id="busy" disabled class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed">Saving…</button>
  </div>

  <input id="email" type="email" placeholder="you@example.com"
         class="block w-72 px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-200">

  <a id="card" href="#" class="group block w-72 p-4 rounded-xl bg-white shadow">
    <h3 id="card-title" class="font-bold group-hover:text-indigo-600">Tailwind tips</h3>
    <p class="text-sm text-slate-500">Hover anywhere on this card.</p>
  </a>

  <label class="relative inline-flex items-center gap-3 cursor-pointer">
    <input id="toggle" type="checkbox" class="peer sr-only">
    <span id="track" class="block w-11 h-6 rounded-full bg-slate-300 peer-checked:bg-emerald-500"></span>
    <span id="dot" class="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow peer-checked:translate-x-5"></span>
    <span>Email notifications</span>
  </label>
</body>
`,
      },
      hints: [
        LAB.code`Each state class is <i>added</i> next to the normal one: keep <code>bg-indigo-600</code> and add <code>hover:bg-indigo-700</code>.`,
        LAB.code`<code>focus:ring-4</code> draws a 4px box-shadow "ring"; <code>focus:ring-indigo-200</code> sets its colour. <code>focus:outline-none</code> removes the browser's default outline.`,
        LAB.code`<code>peer-checked:</code> classes go on the <b>siblings after</b> the checkbox (<code>#track</code>, <code>#dot</code>), never on the checkbox itself.`,
      ],
      tests: async (t) => {
        const css = t.$$('style').map((s) => s.textContent).join('\n');
        const has = (sel, cls) => t.$(sel) && t.$(sel).classList.contains(cls);
        t.ok(has('#save', 'hover:bg-indigo-700') && css.includes('.hover\\:bg-indigo-700') && css.includes(':hover'), '#save has hover:bg-indigo-700 and Tailwind generated the .hover\\:bg-indigo-700 rule with :hover');
        t.ok(has('#save', 'active:scale-95') && has('#save', 'focus-visible:outline-2') && css.includes(':focus-visible'), '#save has active:scale-95 and focus-visible:outline-2');
        t.ok(t.css('#busy', 'opacity') === '0.5' && t.css('#busy', 'cursor') === 'not-allowed', 'The disabled button is at 50% opacity with a not-allowed cursor (opacity ' + t.css('#busy', 'opacity') + ')');
        const border0 = t.css('#email', 'border-top-color');
        t.$('#email').focus();
        await t.wait(50);
        const border1 = t.css('#email', 'border-top-color'), shadow = t.css('#email', 'box-shadow');
        t.$('#email').blur();
        t.ok(border1 !== border0 && /0px 0px 0px 4px/.test(shadow), 'Focusing the input changes its border colour and adds a 4px ring (box-shadow: ' + shadow.slice(0, 60) + '…)');
        t.ok(has('#card-title', 'group-hover:text-indigo-600') && css.includes('.group-hover\\:text-indigo-600') && t.$('#card').classList.contains('group'), 'The card title has group-hover:text-indigo-600 inside a .group card');
        const bg0 = t.css('#track', 'background-color'), tr0 = t.css('#dot', 'translate');
        await t.tick('#toggle', true);
        const bg1 = t.css('#track', 'background-color'), tr1 = t.css('#dot', 'translate');
        await t.tick('#toggle', false);
        t.ok(bg1 !== bg0 && tr1 !== tr0 && /20px/.test(tr1), 'Checking the toggle recolours the track and slides the knob 20px (translate: ' + tr0 + ' → ' + tr1 + ')');
      },
      try: [
        LAB.code`Press <kbd>Tab</kbd> in the preview to focus "Save": you see the outline. Click it with the mouse: no outline. That's the difference between <code>focus:</code> and <code>focus-visible:</code>.`,
        LAB.code`Add <code>transition</code> to <code>#dot</code> and <code>#track</code> for a smooth slide. <code>transition</code> is a utility too.`,
        LAB.code`Move the <code>&lt;input class="peer"&gt;</code> below the two spans. The switch stops working, because <code>~</code> only matches siblings that come <i>after</i> the peer.`,
      ],
      real: LAB.code`
<p>In Laravel Blade, state classes combine nicely with <code>@class</code> / <code>:class</code> for data-driven states:</p>
<pre><code>&lt;button @class([
    'px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700',
    'opacity-50 cursor-not-allowed' =&gt; $saving,
]) @disabled($saving)&gt;Save&lt;/button&gt;</code></pre>
<p>Write the full class names in the array, so the scanner can find them. Other useful variants: <code>aria-expanded:</code>, <code>data-[state=open]:</code>, <code>invalid:</code> and <code>placeholder:</code> for forms, <code>first:</code>/<code>last:</code>/<code>odd:</code> for lists, and named groups (<code>group/card</code> + <code>group-hover/card:</code>) when groups are nested.</p>
<p>The IntelliSense extension shows the exact selector each variant compiles to when you hover a class in VS Code. That's the fastest way to learn new variants.</p>`,
    },

    // ------------------------------------------------------------------ 5
    {
      id: 'tailwind-dark-theme',
      title: 'Dark mode & theming with @theme',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p><code>dark:</code> is just another variant. By default in v4 it compiles to a media query on the <b>operating system</b> setting:</p>
<pre><code>dark:bg-slate-900 → @media (prefers-color-scheme: dark) { background-color: … }</code></pre>
<p>That gives the user no switch on your site. To drive it from a class instead, redefine the variant in your CSS file:</p>
<pre><code>@custom-variant dark (&amp;:where(.dark, .dark *));</code></pre>
<p>Now <code>dark:bg-slate-900</code> compiles to <code>.dark\:bg-slate-900:where(.dark, .dark *)</code>: "this element is <code>.dark</code> or is inside a <code>.dark</code>". A tiny script toggles <code>class="dark"</code> on <code>&lt;html&gt;</code> and the whole page switches. <code>:where()</code> keeps specificity at zero, so dark rules don't win by accident. They win because they come later in the stylesheet.</p>
<div class="flow"><span>click</span><span>html.classList.toggle('dark')</span><span>.dark * selectors match</span><span>dark: utilities apply</span></div>
<p><b>Theming.</b> Everything named in a utility (<code>indigo-600</code>, <code>2xl</code>, <code>sans</code>) is a CSS variable declared in <code>@theme</code>. The variable's <b>namespace</b> decides which utilities it creates:</p>
<pre><code>@theme {
  --color-brand-500: #6d28d9;   → bg-brand-500, text-brand-500, border-brand-500, ring-…
  --font-display: Georgia, serif; → font-display
  --breakpoint-3xl: 120rem;     → 3xl: variant
}</code></pre>
<p><code>@theme</code> does two things: it tells the compiler "this name exists", and it outputs <code>:root { --color-brand-500: … }</code>, so you can use <code>var(--color-brand-500)</code> anywhere, even in plain CSS or JavaScript.</p>
<div class="note">If your operating system is set to dark mode, then without the <code>@custom-variant</code> line your <code>dark:</code> classes turn on the moment the page loads, before anyone clicks a toggle. The checks make sure the page starts light.</div>`,
      steps: [
        LAB.code`<p>In <code>style.css</code>, add <code>@custom-variant dark (&amp;:where(.dark, .dark *));</code> at the top.</p>`,
        LAB.code`<p>Inside <code>@theme</code>, add <code>--color-brand-500: #6d28d9;</code>, <code>--color-brand-600: #5b21b6;</code> and <code>--font-display: Georgia, serif;</code>.</p>`,
        LAB.code`<p>In <code>index.html</code>, give <code>#page</code> the classes <code>bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100</code>, and the title <code>#title</code> the class <code>font-display</code>.</p>`,
        LAB.code`<p>Give the button <code>#cta</code> the classes <code>bg-brand-500 hover:bg-brand-600</code>. These utilities exist only because you declared the colours in step 2.</p>`,
        LAB.code`<p>In <code>script.js</code>, when <code>#theme-toggle</code> is clicked, run <code>document.documentElement.classList.toggle('dark')</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<div id="page" class="min-h-screen p-8">
  <!-- TODO: light + dark colours on #page -->
  <div class="flex items-center justify-between mb-6">
    <!-- TODO: font-display -->
    <h1 id="title" class="text-3xl font-bold">Nightfall Notes</h1>
    <button id="theme-toggle" class="px-3 py-1 rounded-lg border border-slate-400">🌓 Theme</button>
  </div>
  <p class="mb-4 opacity-80">Write in the light, read in the dark.</p>
  <!-- TODO: brand colours -->
  <button id="cta" class="px-4 py-2 rounded-lg text-white font-semibold">Get started</button>
</div>
`,
        'style.css': LAB.code`/* TODO: make dark: follow a .dark class instead of the OS setting */

@theme {
  /* TODO: --color-brand-500, --color-brand-600, --font-display */
}
`,
        'script.js': LAB.code`// TODO: toggle the "dark" class on <html> when #theme-toggle is clicked
`,
      },
      solution: {
        'index.html': LAB.code`<div id="page" class="min-h-screen p-8 bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
  <div class="flex items-center justify-between mb-6">
    <h1 id="title" class="text-3xl font-bold font-display">Nightfall Notes</h1>
    <button id="theme-toggle" class="px-3 py-1 rounded-lg border border-slate-400">🌓 Theme</button>
  </div>
  <p class="mb-4 opacity-80">Write in the light, read in the dark.</p>
  <button id="cta" class="px-4 py-2 rounded-lg text-white font-semibold bg-brand-500 hover:bg-brand-600">Get started</button>
</div>
`,
        'style.css': LAB.code`@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand-500: #6d28d9;
  --color-brand-600: #5b21b6;
  --font-display: Georgia, serif;
}
`,
        'script.js': LAB.code`document.querySelector('#theme-toggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});
`,
      },
      hints: [
        LAB.code`<code>@custom-variant</code> goes at the top level of <code>style.css</code>, not inside <code>@theme</code>.`,
        LAB.code`Theme variables are written like normal custom properties: <code>--color-brand-500: #6d28d9;</code>. The prefix <code>--color-</code> is what turns <code>brand-500</code> into a colour utility.`,
        LAB.code`<code>document.querySelector('#theme-toggle').addEventListener('click', () =&gt; document.documentElement.classList.toggle('dark'));</code>`,
      ],
      tests: async (t) => {
        const html = t.doc.documentElement;
        html.classList.remove('dark');
        await t.wait(30);
        const light = t.css('#page', 'background-color');
        t.ok(light === 'rgb(255, 255, 255)', 'Without .dark the page background is white, even though the OS prefers dark (it is ' + light + ')');
        t.ok(t.css('#cta', 'background-color') === 'rgb(109, 40, 217)', 'The button uses bg-brand-500 = #6d28d9 from @theme (it is ' + t.css('#cta', 'background-color') + ')');
        t.ok(/georgia/i.test(t.css('#title', 'font-family')), 'The title uses font-display = Georgia (font-family: ' + t.css('#title', 'font-family') + ')');
        const css = t.$$('style').map((s) => s.textContent).join('\n');
        t.ok(t.$('#cta').classList.contains('hover:bg-brand-600') && css.includes('.hover\\:bg-brand-600'), 'The button has hover:bg-brand-600 and the rule was generated');
        await t.click('#theme-toggle');
        const dark = t.css('#page', 'background-color');
        t.ok(html.classList.contains('dark') && dark !== light && dark !== 'rgba(0, 0, 0, 0)', 'Clicking the toggle adds .dark to <html> and the page turns dark (background ' + dark + ')');
        t.ok(t.css('#page', 'color') !== 'rgb(15, 23, 42)' && t.css('#page', 'color') !== 'rgb(0, 0, 0)', 'In dark mode the text colour is light (dark:text-slate-100)');
        await t.click('#theme-toggle');
        t.ok(!html.classList.contains('dark') && t.css('#page', 'background-color') === light, 'Clicking again removes .dark and the page is light again');
      },
      try: [
        LAB.code`Remove the <code>@custom-variant</code> line and run: the page is dark from the start, because <code>dark:</code> went back to following the (dark) OS setting.`,
        LAB.code`Add <code>--color-brand-500: oklch(0.6 0.2 150);</code> instead of the hex value. Tailwind's own palette is written in <code>oklch()</code>, which gives even brightness steps across hues.`,
        LAB.code`Remember the choice: save it with <code>localStorage.theme = …</code> in the click handler and re-apply it when the page loads.`,
      ],
      real: LAB.code`
<p>In a real app, put the class-based variant and your brand in the main CSS file, right after the import:</p>
<pre><code>@import "tailwindcss";
@custom-variant dark (&amp;:where(.dark, .dark *));
@theme {
  --color-brand-500: #6d28d9;
  --font-display: "Inter Display", sans-serif;
}</code></pre>
<p>To avoid a white "flash" before your JS runs, set the class with a tiny <b>inline</b> script in <code>&lt;head&gt;</code> (in Laravel: your <code>layouts/app.blade.php</code>):</p>
<pre><code>&lt;script&gt;
  if (localStorage.theme === 'dark' || (!('theme' in localStorage) &amp;&amp; matchMedia('(prefers-color-scheme: dark)').matches))
    document.documentElement.classList.add('dark');
&lt;/script&gt;</code></pre>
<p>Use <code>@theme { --color-*: initial; }</code> to wipe the default palette and keep only your brand colours. Laravel's starter kits (React/Vue/Livewire) already ship a light/dark/system switcher built this way.</p>`,
    },

    // ------------------------------------------------------------------ 6
    {
      id: 'tailwind-components',
      title: 'Components: @apply, arbitrary values and @utility',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>Long class lists repeated on 20 buttons is the first thing people dislike about Tailwind. The fixes, from best to last resort:</p>
<ol>
<li><b>Loops and components.</b> Write the button once: a Blade component <code>&lt;x-button&gt;</code>, a React <code>&lt;Button&gt;</code>, an <code>@foreach</code>. The classes exist once in your source, and that's what you edit. This is the real answer most of the time.</li>
<li><b><code>@apply</code></b>, for markup you can't make into a component (Markdown output, a third-party widget, tiny sites): copy utilities into your own class.</li>
</ol>
<pre><code>@layer components {
  .btn { @apply px-4 py-2 rounded-lg font-semibold; }
}</code></pre>
<p><b>Why the <code>@layer components</code> wrapper matters:</b> the cascade-layer rule is "unlayered CSS beats every layer". A <code>.btn</code> written outside a layer beats <i>all</i> utilities, so <code>class="btn px-10"</code> would silently ignore <code>px-10</code>. Inside <code>components</code>, utilities (a later layer) still override it. That's what you want: the class is a default, and utilities adjust it.</p>
<div class="flow"><span>theme</span><span>base</span><span>components (.btn)</span><span>utilities (px-10) wins</span><span>unlayered CSS beats all</span></div>
<p><b>Arbitrary values</b> are an escape hatch for one-off values outside the theme. Square brackets mean "use this exactly": <code>w-[37px]</code>, <code>bg-[#c8371e]</code>, <code>grid-cols-[200px_1fr]</code> (an underscore stands for a space), or a whole property: <code>[mask-type:luminance]</code>.</p>
<p><b><code>@utility</code></b> registers a <i>real</i> utility. It goes in the utilities layer, it works with every variant (<code>md:scrollbar-hidden</code>, <code>hover:scrollbar-hidden</code>), and it is only generated when it's used:</p>
<pre><code>@utility scrollbar-hidden { scrollbar-width: none; }</code></pre>
<div class="warn">Don't <code>@apply</code> your way back to "semantic CSS" for everything. You lose the main benefits: you can't see a style from the markup alone, and you start inventing names again.</div>`,
      steps: [
        LAB.code`<p>In <code>style.css</code>, inside <code>@layer components { }</code>, define <code>.btn</code> with <code>@apply px-4 py-2 rounded-lg font-semibold;</code>.</p>`,
        LAB.code`<p>In the same layer add <code>.btn-primary { @apply bg-indigo-600 text-white; }</code> and <code>.btn-ghost { @apply bg-transparent text-indigo-600 border border-indigo-200; }</code>. The three buttons in the HTML already use these classes.</p>`,
        LAB.code`<p>The button <code>#wide</code> has <code>class="btn btn-primary px-10"</code>. Check that its side padding is 40px. That only works if <code>.btn</code> is inside the layer.</p>`,
        LAB.code`<p>The badge <code>#badge</code> must be exactly 37px square with the colour <code>#c8371e</code>: add <code>w-[37px] h-[37px] bg-[#c8371e]</code>.</p>`,
        LAB.code`<p>The code block <code>#code</code> scrolls sideways (<code>overflow-x-auto</code>) and shows an ugly scrollbar. Define <code>@utility scrollbar-hidden { scrollbar-width: none; }</code> at the top level of <code>style.css</code> and add <code>scrollbar-hidden</code> to <code>&lt;pre id="code"&gt;</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<body class="p-8 space-y-6 bg-slate-50">
  <div class="flex gap-3">
    <button id="save" class="btn btn-primary">Save</button>
    <button id="cancel" class="btn btn-ghost">Cancel</button>
    <button id="wide" class="btn btn-primary px-10">Wide</button>
  </div>

  <!-- TODO: exactly 37px, colour #c8371e -->
  <div id="badge" class="rounded-full text-white grid place-items-center font-bold">7</div>

  <!-- TODO: scrollbar-hidden -->
  <pre id="code" class="overflow-x-auto p-4 rounded-lg bg-slate-900 text-slate-100 text-sm">function add(a, b) {
  return a + b; // this comment is deliberately very long, so the code block has to scroll sideways even on a wide screen like yours
}</pre>
</body>
`,
        'style.css': LAB.code`/* TODO: @utility scrollbar-hidden */

/* TODO: .btn, .btn-primary and .btn-ghost inside @layer components */
`,
      },
      solution: {
        'index.html': LAB.code`<body class="p-8 space-y-6 bg-slate-50">
  <div class="flex gap-3">
    <button id="save" class="btn btn-primary">Save</button>
    <button id="cancel" class="btn btn-ghost">Cancel</button>
    <button id="wide" class="btn btn-primary px-10">Wide</button>
  </div>

  <div id="badge" class="w-[37px] h-[37px] bg-[#c8371e] rounded-full text-white grid place-items-center font-bold">7</div>

  <pre id="code" class="scrollbar-hidden overflow-x-auto p-4 rounded-lg bg-slate-900 text-slate-100 text-sm">function add(a, b) {
  return a + b; // this comment is deliberately very long, so the code block has to scroll sideways even on a wide screen like yours
}</pre>
</body>
`,
        'style.css': LAB.code`@utility scrollbar-hidden {
  scrollbar-width: none;
}

@layer components {
  .btn {
    @apply px-4 py-2 rounded-lg font-semibold;
  }
  .btn-primary {
    @apply bg-indigo-600 text-white;
  }
  .btn-ghost {
    @apply bg-transparent text-indigo-600 border border-indigo-200;
  }
}
`,
      },
      hints: [
        LAB.code`<code>@apply</code> goes <i>inside</i> a rule: <code>.btn { @apply px-4 py-2; }</code>, and the rule goes inside <code>@layer components { … }</code>.`,
        LAB.code`If <code>#wide</code> has 16px padding instead of 40px, your <code>.btn</code> is outside the layer: unlayered CSS beats the <code>px-10</code> utility.`,
        LAB.code`<code>@utility</code> is top-level (not inside <code>@layer</code>): <code>@utility scrollbar-hidden { scrollbar-width: none; }</code>.`,
      ],
      tests: async (t) => {
        const set = (v) => v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent';
        t.ok(t.css('#save', 'padding-left') === '16px' && t.css('#save', 'padding-top') === '8px' && t.css('#save', 'border-top-left-radius') === '8px' && t.css('#save', 'font-weight') === '600', '.btn gives 16px/8px padding, 8px radius and semibold text (padding-left ' + t.css('#save', 'padding-left') + ')');
        t.ok(set(t.css('#save', 'background-color')) && t.css('#save', 'color') === 'rgb(255, 255, 255)', '.btn-primary gives a coloured background and white text');
        t.ok(t.css('#cancel', 'padding-left') === '16px' && !set(t.css('#cancel', 'background-color')) && t.css('#cancel', 'border-top-width') === '1px', '.btn-ghost is transparent with a 1px border');
        t.ok(t.css('#wide', 'padding-left') === '40px', 'The px-10 utility overrides .btn on #wide: 40px side padding (it is ' + t.css('#wide', 'padding-left') + ')');
        t.ok(t.css('#badge', 'width') === '37px' && t.css('#badge', 'height') === '37px' && t.css('#badge', 'background-color') === 'rgb(200, 55, 30)', 'The badge is 37×37px with background #c8371e (' + t.css('#badge', 'width') + ', ' + t.css('#badge', 'background-color') + ')');
        t.ok(t.css('#code', 'scrollbar-width') === 'none' && t.$('#code').classList.contains('scrollbar-hidden'), 'The <pre> uses the custom scrollbar-hidden utility (scrollbar-width: ' + t.css('#code', 'scrollbar-width') + ')');
      },
      try: [
        LAB.code`Move <code>.btn</code> out of <code>@layer components</code> and run: the "px-10 overrides" check fails. That's the cascade-layer rule in action.`,
        LAB.code`Change <code>scrollbar-hidden</code> to <code>md:scrollbar-hidden</code>: <code>@utility</code> classes get every variant for free, a plain <code>.class</code> does not.`,
        LAB.code`Try an arbitrary property: <code>[letter-spacing:0.3em]</code> on the badge, and an arbitrary variant: <code>[&amp;&gt;span]:underline</code>.`,
      ],
      real: LAB.code`
<p>In Laravel, reach for a <b>Blade component</b> before <code>@apply</code>:</p>
<pre><code>{{-- resources/views/components/button.blade.php --}}
@props(['variant' =&gt; 'primary'])
&lt;button {{ $attributes-&gt;class([
    'px-4 py-2 rounded-lg font-semibold',
    'bg-indigo-600 text-white hover:bg-indigo-700' =&gt; $variant === 'primary',
    'text-indigo-600 border border-indigo-200'     =&gt; $variant === 'ghost',
]) }}&gt;{{ $slot }}&lt;/button&gt;

&lt;x-button variant="ghost" class="px-10"&gt;Cancel&lt;/x-button&gt;</code></pre>
<p>When a caller's classes conflict with the defaults (<code>px-4</code> vs <code>px-10</code>), plain CSS keeps whichever comes later in the stylesheet, not the one written last. JS projects use the <code>tailwind-merge</code> package (<code>twMerge('px-4 px-10')</code> → <code>'px-10'</code>) to resolve this.</p>
<p>When you use <code>@apply</code> in a Vue/Svelte <code>&lt;style&gt;</code> block or a separate CSS module, add <code>@reference "../app.css";</code> at the top so that file knows your theme without outputting it twice.</p>`,
    },

    // ------------------------------------------------------------------ 7
    {
      id: 'tailwind-capstone',
      title: 'Capstone: a responsive pricing section',
      kind: 'web',
      libs: ['tailwind'],
      intro: LAB.code`
<p>Time to put it all together on a real-world component: a pricing section with three plans. Nothing new here. Every piece comes from an earlier lesson:</p>
<div class="flow"><span>@theme brand colour</span><span>mobile-first grid</span><span>card utilities</span><span>hover states</span><span>dark: variant</span></div>
<p>A good workflow for any Tailwind component:</p>
<ol>
<li><b>Theme first.</b> Put the brand colours in <code>@theme</code> so you write <code>bg-brand-600</code>, not a hex value 30 times.</li>
<li><b>Phone layout with plain classes</b> (one column), then add <code>md:</code> overrides for the multi-column layout.</li>
<li><b>Box styles:</b> padding, radius, background, shadow.</li>
<li><b>States:</b> <code>hover:</code> on cards and buttons, plus <code>transition</code> so the change animates.</li>
<li><b>Dark mode last:</b> go through each element that has a colour and add its <code>dark:</code> twin.</li>
</ol>
<p>How the featured plan stands out: <code>ring-2 ring-brand-500</code> draws a 2px ring with <code>box-shadow</code>. A ring takes no space in the layout, unlike a border, so the card doesn't move when you add it. <code>hover:-translate-y-1</code> lifts a card by 4px. Like <code>scale-*</code>, it's a transform, so it doesn't reflow the other cards either.</p>
<div class="note">In a real app this section would be one loop over a <code>$plans</code> array, with the "featured" classes added conditionally. Here you write the three cards by hand, so you can see every class.</div>`,
      steps: [
        LAB.code`<p><code>style.css</code>: add the class-based dark variant <code>@custom-variant dark (&amp;:where(.dark, .dark *));</code> and in <code>@theme</code> the colours <code>--color-brand-500: #2563eb;</code> and <code>--color-brand-600: #1d4ed8;</code>.</p>`,
        LAB.code`<p>Make <code>#plans</code> a mobile-first grid: <code>grid grid-cols-1 md:grid-cols-3 gap-6</code>.</p>`,
        LAB.code`<p>On each of the three <code>.plan</code> cards add <code>p-8 rounded-2xl bg-white shadow transition hover:shadow-xl hover:-translate-y-1 dark:bg-slate-800</code>. On the featured card <code>#pro</code> also add <code>ring-2 ring-brand-500</code>.</p>`,
        LAB.code`<p>On each <code>.cta</code> button add <code>block w-full mt-6 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold</code>.</p>`,
        LAB.code`<p>On <code>#section</code> add <code>bg-slate-100 dark:bg-slate-950</code>. In <code>script.js</code>, make <code>#theme-toggle</code> toggle the <code>dark</code> class on <code>&lt;html&gt;</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<!-- TODO: light + dark background -->
<section id="section" class="min-h-screen px-6 py-12 text-slate-900 dark:text-slate-100">
  <div class="max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <h2 class="text-3xl font-bold">Pricing</h2>
      <button id="theme-toggle" class="px-3 py-1 rounded-lg border border-slate-400">🌓</button>
    </div>

    <!-- TODO: 1 column on phones, 3 from md -->
    <div id="plans">
      <!-- TODO: card classes on each .plan -->
      <div class="plan">
        <h3 class="font-semibold">Hobby</h3>
        <p class="mt-2 text-4xl font-bold">€0</p>
        <p class="mt-2 text-sm opacity-70">For side projects.</p>
        <button class="cta">Start free</button>
      </div>
      <div id="pro" class="plan">
        <h3 class="font-semibold">Pro</h3>
        <p class="mt-2 text-4xl font-bold">€19</p>
        <p class="mt-2 text-sm opacity-70">For growing teams.</p>
        <button class="cta">Go Pro</button>
      </div>
      <div class="plan">
        <h3 class="font-semibold">Enterprise</h3>
        <p class="mt-2 text-4xl font-bold">€99</p>
        <p class="mt-2 text-sm opacity-70">For large organisations.</p>
        <button class="cta">Contact sales</button>
      </div>
    </div>
  </div>
</section>
`,
        'style.css': LAB.code`/* TODO: class-based dark variant */

@theme {
  /* TODO: --color-brand-500 and --color-brand-600 */
}
`,
        'script.js': LAB.code`// TODO: toggle .dark on <html>
`,
      },
      solution: {
        'index.html': LAB.code`<section id="section" class="min-h-screen px-6 py-12 text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-950">
  <div class="max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <h2 class="text-3xl font-bold">Pricing</h2>
      <button id="theme-toggle" class="px-3 py-1 rounded-lg border border-slate-400">🌓</button>
    </div>

    <div id="plans" class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="plan p-8 rounded-2xl bg-white shadow transition hover:shadow-xl hover:-translate-y-1 dark:bg-slate-800">
        <h3 class="font-semibold">Hobby</h3>
        <p class="mt-2 text-4xl font-bold">€0</p>
        <p class="mt-2 text-sm opacity-70">For side projects.</p>
        <button class="cta block w-full mt-6 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold">Start free</button>
      </div>
      <div id="pro" class="plan p-8 rounded-2xl bg-white shadow transition hover:shadow-xl hover:-translate-y-1 dark:bg-slate-800 ring-2 ring-brand-500">
        <h3 class="font-semibold">Pro</h3>
        <p class="mt-2 text-4xl font-bold">€19</p>
        <p class="mt-2 text-sm opacity-70">For growing teams.</p>
        <button class="cta block w-full mt-6 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold">Go Pro</button>
      </div>
      <div class="plan p-8 rounded-2xl bg-white shadow transition hover:shadow-xl hover:-translate-y-1 dark:bg-slate-800">
        <h3 class="font-semibold">Enterprise</h3>
        <p class="mt-2 text-4xl font-bold">€99</p>
        <p class="mt-2 text-sm opacity-70">For large organisations.</p>
        <button class="cta block w-full mt-6 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold">Contact sales</button>
      </div>
    </div>
  </div>
</section>
`,
        'style.css': LAB.code`@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand-500: #2563eb;
  --color-brand-600: #1d4ed8;
}
`,
        'script.js': LAB.code`document.querySelector('#theme-toggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});
`,
      },
      hints: [
        LAB.code`Write the classes for one card, check it in the preview, then copy them to the other two. In a real app a loop would do the copying.`,
        LAB.code`If the page starts dark, the <code>@custom-variant</code> line is missing or misspelled: <code>dark:</code> is following the OS setting.`,
        LAB.code`The ring on <code>#pro</code> needs both a width (<code>ring-2</code>) and a colour (<code>ring-brand-500</code>), and the colour only exists once <code>--color-brand-500</code> is in <code>@theme</code>.`,
      ],
      tests: async (t) => {
        const html = t.doc.documentElement;
        html.classList.remove('dark');
        await t.resize(1024);
        const plans = t.$$('.plan');
        const tops = () => plans.map((p) => Math.round(p.getBoundingClientRect().top));
        const w = tops();
        t.ok(plans.length === 3 && t.css('#plans', 'display') === 'grid' && w.every((x) => Math.abs(x - w[0]) < 2), 'At 1024px the three plans sit side by side in a grid');
        await t.resize(375);
        const n = tops();
        t.ok(n[1] > n[0] && n[2] > n[1], 'At 375px the plans are stacked in one column');
        await t.resize(1024);
        t.ok(plans.every((p) => t.css(p, 'padding-top') === '32px' && t.css(p, 'border-top-left-radius') === '16px' && t.css(p, 'background-color') === 'rgb(255, 255, 255)'), 'Every plan has p-8 (32px), rounded-2xl (16px) and a white background');
        const css = t.$$('style').map((s) => s.textContent).join('\n');
        t.ok(plans.every((p) => p.classList.contains('hover:-translate-y-1') && p.classList.contains('hover:shadow-xl')) && css.includes('.hover\\:-translate-y-1'), 'Every plan has hover:-translate-y-1 and hover:shadow-xl, and the rules were generated');
        t.ok(/2px/.test(t.css('#pro', 'box-shadow')) && /rgb\(37, 99, 235\)/.test(t.css('#pro', 'box-shadow')), 'The Pro plan has a 2px brand-coloured ring (box-shadow includes rgb(37, 99, 235))');
        const ctas = t.$$('.cta');
        t.ok(ctas.length === 3 && ctas.every((b) => t.css(b, 'background-color') === 'rgb(37, 99, 235)' && t.css(b, 'display') === 'block') && t.$$('.cta').every((b) => b.classList.contains('hover:bg-brand-600')), 'All buttons are full-width blocks in bg-brand-500 (#2563eb) with hover:bg-brand-600');
        const lightSection = t.css('#section', 'background-color');
        await t.click('#theme-toggle');
        await t.wait(250); // .plan has `transition`, let the colour change finish
        const darkPlan = t.css(plans[0], 'background-color'), darkSection = t.css('#section', 'background-color');
        await t.click('#theme-toggle');
        t.ok(lightSection !== 'rgba(0, 0, 0, 0)' && darkSection !== lightSection && darkPlan !== 'rgb(255, 255, 255)' && !html.classList.contains('dark'), 'The section starts light, and the toggle switches the section and plans to dark colours and back');
      },
      try: [
        LAB.code`Add <code>md:scale-105</code> to <code>#pro</code> to make the featured plan a bit bigger on desktop only.`,
        LAB.code`Add a "Most popular" badge inside <code>#pro</code>: <code>absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-500 text-white text-xs</code> (and <code>relative</code> on the card).`,
        LAB.code`Try <code>md:grid-cols-2 lg:grid-cols-3</code> and drag the preview width: two plans per row on tablets, three on laptops.`,
      ],
      real: LAB.code`
<p>In Laravel this would be a Blade view fed by data. The classes stay exactly the same:</p>
<pre><code>&lt;div class="grid grid-cols-1 md:grid-cols-3 gap-6"&gt;
  @foreach ($plans as $plan)
    &lt;div @class([
        'p-8 rounded-2xl bg-white shadow transition hover:shadow-xl hover:-translate-y-1 dark:bg-slate-800',
        'ring-2 ring-brand-500' =&gt; $plan-&gt;featured,
    ])&gt;
      &lt;h3 class="font-semibold"&gt;{{ $plan-&gt;name }}&lt;/h3&gt;
      &lt;p class="mt-2 text-4xl font-bold"&gt;€{{ $plan-&gt;price }}&lt;/p&gt;
      &lt;x-button class="w-full mt-6"&gt;Choose&lt;/x-button&gt;
    &lt;/div&gt;
  @endforeach
&lt;/div&gt;</code></pre>
<p>Run <code>npm run dev</code> while you work (Vite rebuilds the CSS on every save), and <code>npm run build</code> for production. The output CSS contains only the classes found in your views, usually 10–30 kB gzipped for a whole app. Ready-made examples of sections like this one are in the official Tailwind Plus catalogue (paid) and in many free component collections.</p>`,
    },
  ],
});
