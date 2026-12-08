(() => {
  // Every CSS rule in the page (including rules inside @media), for checks that need to read the sheet itself.
  const allRules = (t, file) => {
    const out = [];
    const walk = (list) => { for (const r of list) { out.push(r); if (r.cssRules) walk(r.cssRules); } };
    for (const s of t.doc.styleSheets) {
      if (file && !(s.ownerNode && s.ownerNode.getAttribute('data-file') === file)) continue;
      try { walk(s.cssRules); } catch (e) { /* cross-origin sheet */ }
    }
    return out;
  };
  const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;
  const px = (v) => parseFloat(v) || 0;

LAB.track({
  id: 'css',
  title: 'CSS',
  group: 'web',
  realTitle: 'In a real project',
  blurb: 'Selectors, the cascade, the box model, flexbox, grid, responsive design and animation: how the browser decides what every pixel looks like.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'css-selectors',
      title: 'How CSS applies: selectors and rules',
      kind: 'web',
      intro: LAB.code`
<p>A style sheet is a list of <b>rules</b>. Each rule is a <b>selector</b> (which elements?) plus a <b>declaration block</b> (which property gets which value?):</p>
<pre><code>h1        { color: #c8371e; }      /* type: every &lt;h1&gt; */
.tip      { background: #fef3c7; } /* class: class="tip" */
#intro    { font-size: 20px; }     /* id: id="intro" */
a[href^="https"] { … }             /* attribute: href starts with https */
.menu a   { … }                    /* descendant: an &lt;a&gt; anywhere inside .menu */
.steps > li { … }                  /* child: an &lt;li&gt; DIRECTLY inside .steps */</code></pre>
<p>What the browser actually does: it parses your CSS into a list of rules (the <b>CSSOM</b>), then for <em>every element</em> of the DOM it asks "which selectors match me?". Selectors are matched <b>right to left</b>: for <code>.menu a</code> the engine starts at each <code>&lt;a&gt;</code> and walks up its ancestors looking for a <code>.menu</code>. That's why the right-most part (the <em>key selector</em>) matters most for speed.</p>
<div class="flow"><span>DOM + CSSOM</span><span>match selectors</span><span>cascade (who wins)</span><span>computed style</span><span>layout</span><span>paint</span></div>
<p>All matching declarations are collected, conflicts are resolved by the cascade (next lesson), missing values are inherited or defaulted, and relative values are resolved (<code>2em</code> becomes <code>32px</code>, <code>#c8371e</code> becomes <code>rgb(200, 55, 30)</code>). The result is the element's <b>computed style</b>: one value for every one of the ~500 CSS properties. That's what DevTools shows under <em>Computed</em>, and what the checks here read with <code>getComputedStyle()</code>.</p>
<div class="note">A space and a <code>&gt;</code> are very different: <code>.steps li</code> also matches the nested list's items, <code>.steps &gt; li</code> only the first level.</div>`,
      steps: [
        LAB.code`<p>In <code>style.css</code>, give every <code>h1</code> the color <code>#c8371e</code> (a <b>type</b> selector).</p>`,
        LAB.code`<p>Give elements with class <code>tip</code> a <code>background-color</code> of <code>#fef3c7</code>, and the element with id <code>intro</code> a <code>font-size</code> of <code>20px</code>.</p>`,
        LAB.code`<p>Make links whose <code>href</code> starts with <code>https</code> bold (<code>font-weight: 700</code>) using an <b>attribute</b> selector: <code>a[href^="https"]</code>. Only the external "Shop" link should change.</p>`,
        LAB.code`<p>Remove the underline (<code>text-decoration: none</code>) from links <b>inside</b> <code>.menu</code> only, with a descendant selector. The footer link keeps its underline.</p>`,
        LAB.code`<p>Give only the <b>top-level</b> items of <code>.steps</code> a <code>border-left: 4px solid #c8371e</code> using the child combinator <code>&gt;</code>. The nested sub-steps must not get a border.</p>`,
      ],
      starter: {
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; line-height: 1.5; }
.steps li { padding-left: 8px; }

/* TODO 1: h1 color #c8371e */

/* TODO 2: .tip background #fef3c7, #intro font-size 20px */

/* TODO 3: links whose href starts with https: bold */

/* TODO 4: links inside .menu: no underline */

/* TODO 5: only direct li children of .steps: border-left 4px solid #c8371e */
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Coffee notes</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Coffee notes</h1>
    <nav class="menu">
      <a href="/">Home</a>
      <a href="/beans">Beans</a>
      <a href="https://example.com/shop">Shop</a>
    </nav>
  </header>
  <main>
    <p id="intro">How I brew a decent cup every morning.</p>
    <p class="tip">Tip: weigh your beans, don't scoop them.</p>
    <ul class="steps">
      <li>Grind 18 g of beans
        <ul><li>medium-fine, like table salt</li></ul>
      </li>
      <li>Pour 300 g of water at 94 °C</li>
      <li>Wait four minutes</li>
    </ul>
  </main>
  <footer><a href="/contact">Contact</a></footer>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; line-height: 1.5; }
.steps li { padding-left: 8px; }

h1 { color: #c8371e; }

.tip { background-color: #fef3c7; }
#intro { font-size: 20px; }

a[href^="https"] { font-weight: 700; }

.menu a { text-decoration: none; }

.steps > li { border-left: 4px solid #c8371e; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Coffee notes</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Coffee notes</h1>
    <nav class="menu">
      <a href="/">Home</a>
      <a href="/beans">Beans</a>
      <a href="https://example.com/shop">Shop</a>
    </nav>
  </header>
  <main>
    <p id="intro">How I brew a decent cup every morning.</p>
    <p class="tip">Tip: weigh your beans, don't scoop them.</p>
    <ul class="steps">
      <li>Grind 18 g of beans
        <ul><li>medium-fine, like table salt</li></ul>
      </li>
      <li>Pour 300 g of water at 94 °C</li>
      <li>Wait four minutes</li>
    </ul>
  </main>
  <footer><a href="/contact">Contact</a></footer>
</body>
</html>
`,
      },
      hints: [
        'A class selector starts with a dot, an id selector with <code>#</code>, a type selector is just the tag name.',
        LAB.code`<code>^=</code> means "starts with", <code>$=</code> "ends with", <code>*=</code> "contains": <code>a[href^="https"]</code>.`,
        LAB.code`Descendant = a space: <code>.menu a { text-decoration: none; }</code>. Child = <code>&gt;</code>: <code>.steps &gt; li { border-left: 4px solid #c8371e; }</code>.`,
      ],
      tests: async (t) => {
        t.ok(t.css('h1', 'color') === 'rgb(200, 55, 30)', 'The h1 is #c8371e, computed as rgb(200, 55, 30) (it is ' + t.css('h1', 'color') + ')');
        t.ok(t.css('.tip', 'background-color') === 'rgb(254, 243, 199)', '.tip has background #fef3c7 (it is ' + t.css('.tip', 'background-color') + ')');
        t.ok(t.css('#intro', 'font-size') === '20px', '#intro has font-size 20px (it is ' + t.css('#intro', 'font-size') + ')');
        const ext = t.$('a[href^="https"]'), home = t.$('.menu a');
        t.ok(t.css(ext, 'font-weight') === '700' && t.css(home, 'font-weight') === '400', 'Only the https link is bold (Shop: ' + t.css(ext, 'font-weight') + ', Home: ' + t.css(home, 'font-weight') + ')');
        t.ok(t.$$('.menu a').every((a) => t.css(a, 'text-decoration-line') === 'none') && t.css('footer a', 'text-decoration-line') === 'underline', 'Links inside .menu have no underline, the footer link still has one');
        const top = t.$$('.steps > li'), nested = t.$('.steps li li');
        t.ok(top.every((li) => t.css(li, 'border-left-width') === '4px') && t.css(nested, 'border-left-width') === '0px', 'Top-level .steps items have a 4px left border, the nested item has none (nested: ' + t.css(nested, 'border-left-width') + ')');
      },
      try: [
        LAB.code`Change <code>.steps &gt; li</code> to <code>.steps li</code> (a space): the nested sub-step gets a border too.`,
        LAB.code`Write <code>#c8371e</code> as <code>rgb(200 55 30)</code> or <code>hsl(10 74% 45%)</code>: the page looks identical, because the computed value is the same color.`,
        LAB.code`In your real browser, right-click the h1, <b>Inspect</b>, and open the <b>Computed</b> tab: that's the end of the pipeline above.`,
      ],
      real: LAB.code`
<p>In a real project the CSS lives in its own file, linked once in <code>&lt;head&gt;</code>: <code>&lt;link rel="stylesheet" href="/css/app.css"&gt;</code>. The browser downloads it before it paints (CSS is <em>render-blocking</em>), so keep it small.</p>
<p>Most teams style with <b>classes</b> almost exclusively (e.g. the BEM convention: <code>.card</code>, <code>.card__title</code>, <code>.card--featured</code>) and avoid ids in CSS, because ids are hard to override (see the next lesson). Attribute selectors shine for states: <code>[aria-expanded="true"]</code>, <code>input[type="email"]</code>, <code>[disabled]</code>.</p>`,
    },

    // ------------------------------------------------------------------ 2
    {
      id: 'css-cascade',
      title: 'The cascade, specificity and inheritance',
      kind: 'web',
      intro: LAB.code`
<p>Several rules often set the same property on the same element. The <b>cascade</b> is the algorithm that picks one winner. It compares the competing declarations in this order and stops at the first difference:</p>
<div class="flow"><span>1. origin &amp; !important</span><span>2. specificity</span><span>3. order in source</span></div>
<p><b>1. Origin</b>: browser defaults (the <em>user-agent</em> sheet: blue links, bold h1) lose to your author styles. <code>!important</code> flips the fight into a separate, higher layer.<br>
<b>2. Specificity</b> is a 3-number score <code>(ids, classes/attributes/pseudo-classes, types)</code>, compared left to right like version numbers:</p>
<pre><code>h2                  → (0,0,1)
.card .title        → (0,2,0)
#page .card .title  → (1,2,0)   ← one id beats any number of classes</code></pre>
<p><b>3. Order</b>: equal specificity? The declaration that comes <em>later</em> wins (later in the file, or in a file linked later).</p>
<p>If <em>no</em> rule sets a property, the browser uses <b>inheritance</b>: inherited properties (<code>color</code>, <code>font-*</code>, <code>line-height</code>, <code>visibility</code>…) copy the parent's computed value; non-inherited ones (<code>border</code>, <code>padding</code>, <code>margin</code>, <code>background</code>, <code>width</code>…) take their <b>initial</b> value. You can force either: <code>color: inherit</code>, <code>border: initial</code>.</p>
<div class="warn">Links and form controls are special: the user-agent sheet <em>sets</em> <code>color</code> on <code>&lt;a&gt;</code> and <code>font</code> on <code>&lt;button&gt;</code>, so they do <b>not</b> inherit from your card. A set value (even from the browser) always beats inheritance. <code>color: inherit</code> / <code>font: inherit</code> fix that.</div>
<div class="note"><code>!important</code> "works", but the only way to beat it is another <code>!important</code>: it starts an arms race. Win with specificity or order instead.</div>`,
      steps: [
        LAB.code`<p>Open <code>vendor.css</code>: it's a "framework" you're not allowed to edit. Its rule <code>#page .card .title</code> has specificity (1,2,0). Your attempt in <code>style.css</code>, <code>.card .title</code> (0,2,0), loses: the title is still gray.</p>`,
        LAB.code`<p>Make the title <code>rgb(220, 38, 38)</code> <b>without</b> <code>!important</code>: change your selector so its specificity is at least (1,2,0). Since <code>style.css</code> is linked after <code>vendor.css</code>, an <em>equal</em> score is enough: order breaks the tie.</p>`,
        LAB.code`<p>The "Read more" link is blue because the browser sets <code>color</code> on links. Add <code>.card a { color: inherit; }</code> so it takes the card's color.</p>`,
        LAB.code`<p>The button ignores the card's Georgia font for the same reason. Add <code>.card button { font: inherit; }</code>.</p>`,
      ],
      starter: {
        'style.css': LAB.code`.card {
  color: rgb(30, 41, 59);
  font-family: Georgia, serif;
  font-size: 18px;
  border: 2px solid rgb(203, 213, 225);
  padding: 16px;
}

/* TODO: this loses to vendor.css. Make it win WITHOUT !important */
.card .title {
  color: rgb(220, 38, 38);
}

/* TODO: make links inside the card inherit the card's color */

/* TODO: make buttons inside the card inherit the card's font */
`,
        'vendor.css': LAB.code`/* vendor.css: a framework file. Do NOT edit it. */
#page .card .title {
  color: rgb(100, 116, 139);
  margin-top: 0;
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Cascade</title>
  <link rel="stylesheet" href="vendor.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main id="page">
    <article class="card">
      <h2 class="title">Specificity, explained</h2>
      <p>Paragraphs inherit the card's color and font: nobody sets them on &lt;p&gt;.</p>
      <p><a href="/more">Read more</a></p>
      <button type="button">Save for later</button>
    </article>
  </main>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`.card {
  color: rgb(30, 41, 59);
  font-family: Georgia, serif;
  font-size: 18px;
  border: 2px solid rgb(203, 213, 225);
  padding: 16px;
}

/* (1,2,0), same as vendor.css, and later in order: wins */
#page .card .title {
  color: rgb(220, 38, 38);
}

.card a { color: inherit; }

.card button { font: inherit; }
`,
        'vendor.css': LAB.code`/* vendor.css: a framework file. Do NOT edit it. */
#page .card .title {
  color: rgb(100, 116, 139);
  margin-top: 0;
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Cascade</title>
  <link rel="stylesheet" href="vendor.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main id="page">
    <article class="card">
      <h2 class="title">Specificity, explained</h2>
      <p>Paragraphs inherit the card's color and font: nobody sets them on &lt;p&gt;.</p>
      <p><a href="/more">Read more</a></p>
      <button type="button">Save for later</button>
    </article>
  </main>
</body>
</html>
`,
      },
      hints: [
        'Count the vendor selector: one id, two classes. Your selector needs at least the same.',
        LAB.code`Equal specificity is a tie, and ties go to the rule that comes later. <code>style.css</code> is linked after <code>vendor.css</code>.`,
        LAB.code`Use the exact same selector: <code>#page .card .title { color: rgb(220, 38, 38); }</code> (or <code>#page .card h2.title</code>, which scores (1,2,1)).`,
      ],
      tests: async (t) => {
        const c = t.css('.title', 'color');
        t.ok(c === 'rgb(220, 38, 38)', 'The title is rgb(220, 38, 38) (it is ' + c + ')');
        const important = allRules(t, 'style.css').some((r) => r.style && [...r.style].some((p) => r.style.getPropertyPriority(p) === 'important'));
        t.ok(!important, 'style.css uses no !important');
        const vendor = allRules(t, 'vendor.css').find((r) => r.selectorText === '#page .card .title');
        t.ok(vendor && vendor.style.color === 'rgb(100, 116, 139)', 'vendor.css still has its #page .card .title rule, unchanged');
        t.ok(t.css('.card a', 'color') === t.css('.card', 'color'), 'The link has the card\'s color (link: ' + t.css('.card a', 'color') + ')');
        const ff = t.css('.card button', 'font-family'), fs = t.css('.card button', 'font-size');
        t.ok(/Georgia/.test(ff) && fs === '18px', 'The button uses the card\'s font: Georgia 18px (it is ' + ff + ' ' + fs + ')');
      },
      try: [
        LAB.code`Add <code>!important</code> to the gray color in <code>vendor.css</code>: now nothing in style.css can win except another <code>!important</code>. Undo it.`,
        LAB.code`Swap the two <code>&lt;link&gt;</code> lines in index.html: with equal specificity, the vendor rule now comes later and wins.`,
        LAB.code`Add <code>border: inherit</code> to <code>.card p</code>: borders don't inherit by default, but you can force it.`,
      ],
      real: LAB.code`
<p>Fighting a framework is a daily task. Good options, best first: (1) use the framework's own variables or utility classes; (2) match its specificity and load your CSS after it; (3) wrap the framework in a <b>cascade layer</b> so <em>anything</em> you write wins regardless of specificity:</p>
<pre><code>@import url("vendor.css") layer(vendor);
/* un-layered styles beat every layer */
.card .title { color: red; }</code></pre>
<p>Keep your own specificity flat (one class per selector) so overrides stay easy. DevTools' <b>Styles</b> panel shows every matching rule, sorted by the cascade, with the losers crossed out.</p>`,
    },

    // ------------------------------------------------------------------ 3
    {
      id: 'css-units',
      title: 'Colors, units, typography and variables',
      kind: 'web',
      intro: LAB.code`
<p>Every length you write is turned into pixels when the computed style is built. Which pixels depends on the unit:</p>
<pre><code>px    absolute (a CSS pixel, not a device pixel)
rem   × the ROOT (&lt;html&gt;) font-size  → 1.5rem = 24px when root is 16px
em    × the element's OWN font-size (for font-size: the parent's)
%     of the parent (width: of the containing block's width)
vw/vh 1% of the viewport width / height</code></pre>
<p><b>rem</b> is predictable (one reference for the whole page) and respects the user's browser font setting. <b>em</b> compounds: an <code>em</code> inside an <code>em</code> multiplies, which is handy for components that scale with their own text.</p>
<p>Colors all end as <code>rgb()</code>/<code>rgba()</code> in the computed style: <code>#1d4ed8</code>, <code>rgb(29 78 216)</code> and <code>hsl(224 76% 48%)</code> are the same thing written differently. <b>hsl</b> (hue, saturation, lightness) is the easiest to tweak by hand.</p>
<p><code>font-family</code> is a <b>fallback stack</b>: the browser uses the first font it has, so always end with a generic family (<code>serif</code>, <code>sans-serif</code>, <code>monospace</code>). A unitless <code>line-height: 1.6</code> is inherited as the <em>factor</em>, so each child multiplies its own font size.</p>
<p><b>Custom properties</b> (variables) start with <code>--</code>. They inherit like <code>color</code> does, and <code>var()</code> is substituted at computed-value time:</p>
<pre><code>:root { --brand: #1d4ed8; }
h1 { color: var(--brand); }
.btn { background: var(--accent, orange); } /* fallback if --accent is not set */</code></pre>
<div class="note">Because variables inherit, you can override one inside a subtree (<code>.dark { --brand: white; }</code>) and every <code>var(--brand)</code> below it changes. That's how theming works.</div>`,
      steps: [
        LAB.code`<p>In <code>:root</code>, declare <code>--brand: #1d4ed8;</code> and use it for the <code>h1</code> color with <code>var(--brand)</code>.</p>`,
        LAB.code`<p>Give <code>body</code> the font stack <code>Georgia, "Times New Roman", serif</code> and a unitless <code>line-height: 1.6</code>.</p>`,
        LAB.code`<p>Give <code>.card</code> <code>padding: 1.5rem</code> (24px) and its <code>h2</code> <code>font-size: 2em</code>. The card's font size is 18px, so the heading becomes 36px: em is relative to the element, rem to the root.</p>`,
        LAB.code`<p>Make <code>.hero</code> <code>50vw</code> wide (half the viewport).</p>`,
        LAB.code`<p>Give <code>.btn</code> <code>background-color: var(--accent, rgb(234, 88, 12))</code>. <code>--accent</code> is never declared, so the fallback is used.</p>`,
      ],
      starter: {
        'style.css': LAB.code`:root {
  /* TODO: --brand: #1d4ed8; */
}

body {
  margin: 0;
  /* TODO: font-family stack and line-height 1.6 */
}

h1 { /* TODO: color from var(--brand) */ }

.card {
  font-size: 18px;
  border: 1px solid #cbd5e1;
  /* TODO: padding 1.5rem */
}
.card h2 { margin: 0; /* TODO: font-size 2em */ }

.hero { background: #dbeafe; padding: 1rem; /* TODO: width 50vw */ }

.btn {
  color: white; border: 0; padding: 0.5rem 1rem;
  /* TODO: background-color from var(--accent) with fallback rgb(234, 88, 12) */
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Units</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Typography lab</h1>
  <div class="hero">Half the viewport wide.</div>
  <section class="card">
    <h2>Relative sizes</h2>
    <p>This card's text is 18px. Its heading uses em, its padding uses rem.</p>
    <button class="btn" type="button">Buy now</button>
  </section>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`:root {
  --brand: #1d4ed8;
}

body {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  line-height: 1.6;
}

h1 { color: var(--brand); }

.card {
  font-size: 18px;
  border: 1px solid #cbd5e1;
  padding: 1.5rem;
}
.card h2 { margin: 0; font-size: 2em; }

.hero { background: #dbeafe; padding: 1rem; width: 50vw; }

.btn {
  color: white; border: 0; padding: 0.5rem 1rem;
  background-color: var(--accent, rgb(234, 88, 12));
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Units</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Typography lab</h1>
  <div class="hero">Half the viewport wide.</div>
  <section class="card">
    <h2>Relative sizes</h2>
    <p>This card's text is 18px. Its heading uses em, its padding uses rem.</p>
    <button class="btn" type="button">Buy now</button>
  </section>
</body>
</html>
`,
      },
      hints: [
        LAB.code`Variables are declared like properties: <code>--brand: #1d4ed8;</code>, and read with <code>var(--brand)</code>.`,
        'The root font size is 16px, so 1.5rem = 24px. The card is 18px, so 2em on its heading = 36px.',
        LAB.code`<code>width: 50vw;</code> and <code>background-color: var(--accent, rgb(234, 88, 12));</code>`,
      ],
      tests: async (t) => {
        const brand = t.win.getComputedStyle(t.doc.documentElement).getPropertyValue('--brand').trim().toLowerCase();
        t.ok(brand === '#1d4ed8', ':root declares --brand: #1d4ed8 (it is "' + brand + '")');
        t.ok(t.css('h1', 'color') === 'rgb(29, 78, 216)', 'The h1 color comes from --brand: rgb(29, 78, 216) (it is ' + t.css('h1', 'color') + ')');
        const ff = t.css('body', 'font-family');
        t.ok(/^Georgia/.test(ff) && /serif$/.test(ff) && t.css('body', 'line-height') === '25.6px', 'body uses a Georgia … serif stack and line-height 1.6 (= 25.6px at 16px; got ' + ff + ', ' + t.css('body', 'line-height') + ')');
        t.ok(t.css('.card', 'padding-top') === '24px' && t.css('.card h2', 'font-size') === '36px', '.card padding is 1.5rem = 24px and its h2 is 2em = 36px (got ' + t.css('.card', 'padding-top') + ', ' + t.css('.card h2', 'font-size') + ')');
        const vw = t.win.innerWidth / 2, hw = px(t.css('.hero', 'width'));
        t.ok(near(hw, vw), '.hero has width 50vw = half the viewport (' + hw + 'px, expected ' + vw + 'px)');
        t.ok(t.css('.btn', 'background-color') === 'rgb(234, 88, 12)', '.btn uses the var() fallback rgb(234, 88, 12) (it is ' + t.css('.btn', 'background-color') + ')');
      },
      try: [
        LAB.code`Add <code>--accent: #16a34a;</code> to <code>:root</code>: the button turns green, the fallback is no longer used.`,
        LAB.code`Add <code>html { font-size: 20px; }</code>: everything in rem grows (the card padding becomes 30px), the em heading does not (it follows the card's 18px).`,
        LAB.code`Add <code>.card { --brand: crimson; }</code> and <code>.card h2 { color: var(--brand); }</code>: the variable is overridden only inside the card.`,
      ],
      real: LAB.code`
<p>Real projects keep their design tokens in one place as custom properties:</p>
<pre><code>:root {
  --color-primary: hsl(224 76% 48%);
  --space-2: 0.5rem;  --space-4: 1rem;
  --radius: 8px;
  --font-sans: "Inter", system-ui, sans-serif;
}
[data-theme="dark"] { --color-primary: hsl(224 90% 70%); }</code></pre>
<p>Use <code>rem</code> for font sizes and spacing so the page scales with the user's browser setting; <code>px</code> for hairline borders. Web fonts are loaded with <code>@font-face</code> (or a Google Fonts <code>&lt;link&gt;</code>) and still need a fallback stack while they download.</p>`,
    },

    // ------------------------------------------------------------------ 4
    {
      id: 'css-box-model',
      title: 'The box model and display',
      kind: 'web',
      intro: LAB.code`
<p>Layout turns every element into a rectangular <b>box</b> made of four layers, from the inside out:</p>
<pre><code>┌──────────── margin (transparent, outside) ────────────┐
│ ┌────────── border ─────────────────────────────────┐ │
│ │ ┌──────── padding (has the background) ───────┐   │ │
│ │ │          content (width × height)           │   │ │
│ │ └─────────────────────────────────────────────┘   │ │
│ └───────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────┘</code></pre>
<p>By default (<code>box-sizing: content-box</code>), <code>width</code> sizes only the <em>content</em>: <code>width: 300px; padding: 20px; border: 5px</code> produces a box 300 + 40 + 10 = <b>350px</b> wide. With <code>box-sizing: border-box</code> the width you write <em>includes</em> padding and border, so the box is exactly 300px and the content shrinks to 250px. Almost every project sets it globally, because "I said 300px" should mean 300px.</p>
<p><b>Margin collapsing</b>: in normal block flow, the vertical margins of adjacent blocks don't add up; the larger one wins. Two paragraphs with <code>margin: 24px 0</code> are 24px apart, not 48px. (It doesn't happen in flex or grid containers.)</p>
<p>The <code>display</code> property picks the <em>outer</em> behaviour of the box:</p>
<pre><code>block         starts on a new line, fills the width, width/height apply  (div, p, h1)
inline        flows inside a line of text, width/height are IGNORED       (span, a)
inline-block  sits in the line like text, but width/height/padding work like a block</code></pre>
<div class="note">A block with a fixed <code>max-width</code> and <code>margin: 0 auto</code> is centered: the browser splits the remaining space equally between the two <code>auto</code> margins.</div>`,
      steps: [
        LAB.code`<p>Add the global reset <code>*, *::before, *::after { box-sizing: border-box; }</code> at the top of <code>style.css</code>. The <code>.card</code> (width 300px, padding 20px, border 5px) becomes exactly 300px wide.</p>`,
        LAB.code`<p>Give <code>.stack p</code> <code>margin: 24px 0</code>. Measure: the gap between the paragraphs is 24px, not 48px, because the margins collapse.</p>`,
        LAB.code`<p>The <code>.tag</code> spans have <code>width: 80px</code> but it's ignored because spans are inline. Give <code>.tag</code> <code>display: inline-block</code>.</p>`,
        LAB.code`<p>Center <code>.page</code>: it already has <code>max-width: 600px</code>; add <code>margin: 0 auto</code>.</p>`,
      ],
      starter: {
        'style.css': LAB.code`/* TODO 1: border-box for everything */

body { font-family: system-ui, sans-serif; }

.page { max-width: 600px; /* TODO 4: center it */ }

.card {
  width: 300px;
  padding: 20px;
  border: 5px solid #6366f1;
  background: #eef2ff;
}

.stack { background: #f1f5f9; padding: 1px 0; }
.stack p { margin: 0; /* TODO 2: 24px top and bottom */ background: #fde68a; }

.tag {
  width: 80px;
  padding: 4px 8px;
  background: #dcfce7;
  text-align: center;
  /* TODO 3: let width apply */
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Box model</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="card">I should be exactly 300px wide.</div>
    <div class="stack">
      <p class="a">Margin 24px…</p>
      <p class="b">…and 24px: how far apart are we?</p>
    </div>
    <p><span class="tag">css</span> <span class="tag">layout</span> <span class="tag">box</span></p>
  </div>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }

body { font-family: system-ui, sans-serif; }

.page { max-width: 600px; margin: 0 auto; }

.card {
  width: 300px;
  padding: 20px;
  border: 5px solid #6366f1;
  background: #eef2ff;
}

.stack { background: #f1f5f9; padding: 1px 0; }
.stack p { margin: 24px 0; background: #fde68a; }

.tag {
  width: 80px;
  padding: 4px 8px;
  background: #dcfce7;
  text-align: center;
  display: inline-block;
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Box model</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="card">I should be exactly 300px wide.</div>
    <div class="stack">
      <p class="a">Margin 24px…</p>
      <p class="b">…and 24px: how far apart are we?</p>
    </div>
    <p><span class="tag">css</span> <span class="tag">layout</span> <span class="tag">box</span></p>
  </div>
</body>
</html>
`,
      },
      hints: [
        LAB.code`The universal selector <code>*</code> matches every element; <code>*::before, *::after</code> catch pseudo-elements too.`,
        'Inline boxes ignore width and height. inline-block keeps them in the line but makes them respect width.',
        LAB.code`<code>.page { max-width: 600px; margin: 0 auto; }</code> and <code>.tag { display: inline-block; }</code>`,
      ],
      tests: async (t) => {
        t.ok(t.css('.card', 'box-sizing') === 'border-box' && t.css('.tag', 'box-sizing') === 'border-box', 'Elements use box-sizing: border-box (card: ' + t.css('.card', 'box-sizing') + ')');
        const w = t.rect('.card').width;
        t.ok(near(w, 300, 0.5), 'The card is exactly 300px wide including padding and border (it is ' + w + 'px)');
        const gap = t.rect('.stack .b').top - t.rect('.stack .a').bottom;
        t.ok(t.css('.stack p', 'margin-top') === '24px' && near(gap, 24, 0.5), 'The paragraphs have 24px margins and are 24px apart: margins collapse (gap ' + gap + 'px)');
        const tags = t.$$('.tag');
        t.ok(tags.every((s) => near(t.rect(s).width, 80, 0.5)), 'Every .tag is 80px wide (first: ' + t.rect(tags[0]).width + 'px)');
        t.ok(t.css('.tag', 'display') === 'inline-block' && tags.every((s) => near(t.rect(s).top, t.rect(tags[0]).top)), 'Tags are inline-block and stay on one line');
        const r = t.rect('.page'), cw = t.doc.documentElement.clientWidth;
        t.ok(near(r.width, 600) && near((r.left + r.right) / 2, cw / 2, 1.5), '.page is 600px wide and centered (left ' + r.left + 'px)');
      },
      try: [
        LAB.code`Remove the <code>box-sizing</code> line: the card jumps to 350px.`,
        LAB.code`Add <code>display: flex; flex-direction: column;</code> to <code>.stack</code>: margins no longer collapse and the gap doubles to 48px.`,
        LAB.code`Set <code>.tag { display: block; }</code>: each tag takes its own line.`,
      ],
      real: LAB.code`
<p>Every CSS reset (modern-normalize, Tailwind's Preflight, Bootstrap's Reboot) starts with:</p>
<pre><code>*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }</code></pre>
<p>In DevTools, the <b>Computed</b> tab shows the box model diagram of the selected element with the real numbers for each layer; hovering an element highlights margin (orange), padding (green) and content (blue). That's the fastest way to answer "where does this space come from?". Prefer <code>gap</code> in flex/grid containers over margins between siblings: no collapsing surprises.</p>`,
    },

    // ------------------------------------------------------------------ 5
    {
      id: 'css-flexbox',
      title: 'Flexbox 1: axes and alignment (a navbar)',
      kind: 'web',
      intro: LAB.code`
<p><code>display: flex</code> turns an element into a <b>flex container</b> and its direct children into <b>flex items</b>. Items are laid out along a <b>main axis</b>; the perpendicular direction is the <b>cross axis</b>.</p>
<pre><code>flex-direction: row (default)      flex-direction: column
main  →  →  →                      main ↓
┌───┐┌───┐┌───┐   cross ↓          ┌───┐   cross →
│ 1 ││ 2 ││ 3 │                    │ 1 │
└───┘└───┘└───┘                    │ 2 │
                                   └───┘</code></pre>
<p>The two alignment properties map to those axes, which is why they "swap" when you change direction:</p>
<pre><code>justify-content   distribute along the MAIN axis:  flex-start | center | space-between | space-around
align-items       align on the CROSS axis:          stretch (default) | center | flex-start | baseline
gap               fixed space between items (no margins needed)</code></pre>
<p>What the layout engine does: it measures each item's content size, places them in a line along the main axis, computes the leftover space and hands it out according to <code>justify-content</code>. Then, per line, it positions each item on the cross axis according to <code>align-items</code>. The default <code>stretch</code> is why flex items in a row become as tall as the tallest one.</p>
<div class="flow"><span>measure items</span><span>place on main axis</span><span>distribute free space</span><span>align on cross axis</span></div>
<div class="note">Only <b>direct children</b> are flex items. To lay out the links inside the <code>&lt;ul&gt;</code>, the <code>&lt;ul&gt;</code> itself must also be a flex container: flexbox layouts are usually nested.</div>`,
      steps: [
        LAB.code`<p>Make <code>.nav</code> a flex container: <code>display: flex</code>.</p>`,
        LAB.code`<p>Push the logo to the left edge and the "Sign up" button to the right edge with <code>justify-content: space-between</code>, and center everything vertically with <code>align-items: center</code>.</p>`,
        LAB.code`<p>Make <code>.links</code> a flex row too, with <code>gap: 24px</code> between the items.</p>`,
        LAB.code`<p>The sidebar <code>.side-menu</code> stacks its links vertically: give it <code>display: flex</code>, <code>flex-direction: column</code> and <code>gap: 8px</code>. Now the main axis is vertical.</p>`,
      ],
      starter: {
        'style.css': LAB.code`body { margin: 0; font-family: system-ui, sans-serif; }

.nav {
  padding: 12px 24px;
  background: #0f172a;
  color: white;
  /* TODO: flex, space-between, center */
}
.logo { font-size: 22px; font-weight: 800; color: white; text-decoration: none; }

.links {
  list-style: none; margin: 0; padding: 0;
  /* TODO: a row with gap 24px */
}
.links a { color: #cbd5e1; text-decoration: none; }

.cta { background: #f59e0b; color: #0f172a; padding: 8px 16px; border-radius: 6px; text-decoration: none; font-weight: 700; }

.side-menu {
  width: 200px; margin: 24px; padding: 12px; background: #f1f5f9;
  /* TODO: a column with gap 8px */
}
.side-menu a { padding: 6px 10px; background: white; color: #0f172a; text-decoration: none; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Navbar</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="nav">
    <a class="logo" href="/">Brew</a>
    <ul class="links">
      <li><a href="/beans">Beans</a></li>
      <li><a href="/gear">Gear</a></li>
      <li><a href="/guides">Guides</a></li>
    </ul>
    <a class="cta" href="/signup">Sign up</a>
  </header>
  <nav class="side-menu">
    <a href="/account">Account</a>
    <a href="/orders">Orders</a>
    <a href="/settings">Settings</a>
  </nav>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`body { margin: 0; font-family: system-ui, sans-serif; }

.nav {
  padding: 12px 24px;
  background: #0f172a;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.logo { font-size: 22px; font-weight: 800; color: white; text-decoration: none; }

.links {
  list-style: none; margin: 0; padding: 0;
  display: flex;
  gap: 24px;
}
.links a { color: #cbd5e1; text-decoration: none; }

.cta { background: #f59e0b; color: #0f172a; padding: 8px 16px; border-radius: 6px; text-decoration: none; font-weight: 700; }

.side-menu {
  width: 200px; margin: 24px; padding: 12px; background: #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.side-menu a { padding: 6px 10px; background: white; color: #0f172a; text-decoration: none; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Navbar</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="nav">
    <a class="logo" href="/">Brew</a>
    <ul class="links">
      <li><a href="/beans">Beans</a></li>
      <li><a href="/gear">Gear</a></li>
      <li><a href="/guides">Guides</a></li>
    </ul>
    <a class="cta" href="/signup">Sign up</a>
  </header>
  <nav class="side-menu">
    <a href="/account">Account</a>
    <a href="/orders">Orders</a>
    <a href="/settings">Settings</a>
  </nav>
</body>
</html>
`,
      },
      hints: [
        LAB.code`<code>justify-content</code> works along the main axis (horizontal in a row), <code>align-items</code> across it.`,
        LAB.code`The <code>&lt;li&gt;</code>s are children of <code>.links</code>, not of <code>.nav</code>: <code>.links</code> needs its own <code>display: flex</code>.`,
        LAB.code`<code>.nav { display: flex; justify-content: space-between; align-items: center; }</code>, <code>.links { display: flex; gap: 24px; }</code>`,
      ],
      tests: async (t) => {
        t.ok(t.css('.nav', 'display') === 'flex', '.nav is a flex container (display: ' + t.css('.nav', 'display') + ')');
        const nav = t.rect('.nav'), logo = t.rect('.logo'), cta = t.rect('.cta');
        t.ok(near(logo.left, nav.left + 24) && near(cta.right, nav.right - 24), 'The logo sits at the left padding edge and Sign up at the right one (space-between)');
        const mid = (r) => (r.top + r.bottom) / 2, links = t.rect('.links');
        t.ok(near(mid(logo), mid(cta)) && near(mid(links), mid(logo)), 'Logo, links and button are vertically centered on one line (align-items: center)');
        const li = t.$$('.links li').map((e) => t.rect(e));
        t.ok(li.every((r) => near(r.top, li[0].top)), 'The three links are on one row');
        t.ok(near(li[1].left - li[0].right, 24) && near(li[2].left - li[1].right, 24), 'The links are 24px apart (gap; got ' + Math.round(li[1].left - li[0].right) + 'px)');
        const sm = t.$$('.side-menu a').map((e) => t.rect(e));
        t.ok(t.css('.side-menu', 'flex-direction') === 'column' && near(sm[1].top - sm[0].bottom, 8) && near(sm[0].left, sm[1].left), 'The side menu is a flex column with 8px gaps');
      },
      try: [
        LAB.code`Change <code>.nav</code>'s <code>justify-content</code> to <code>center</code>, then <code>space-around</code>, and watch where the free space goes.`,
        LAB.code`Remove <code>align-items: center</code>: the items stretch to the full height, and the button's background reveals it.`,
        LAB.code`Add <code>align-items: flex-start</code> to <code>.side-menu</code>: in a column the cross axis is horizontal, so the links shrink to their text width.`,
      ],
      real: LAB.code`
<p>This exact pattern (logo left, links in the middle, action right) is in almost every site header. A common variant pushes one item away from the others with an auto margin, no extra wrapper needed:</p>
<pre><code>.nav { display: flex; align-items: center; gap: 24px; }
.nav .cta { margin-left: auto; } /* eats all free space on its left */</code></pre>
<p>On small screens the links are usually hidden behind a menu button (see the responsive lesson). Firefox and Chrome DevTools show a "flex" badge next to flex containers: click it to overlay the axes, gaps and free space.</p>`,
    },

    // ------------------------------------------------------------------ 6
    {
      id: 'css-flex-sizing',
      title: 'Flexbox 2: grow, shrink, basis and wrap',
      kind: 'web',
      intro: LAB.code`
<p>How big is a flex item? The engine runs a small algorithm for every line:</p>
<div class="flow"><span>start at flex-basis</span><span>sum vs. container</span><span>space left? grow</span><span>too wide? shrink</span></div>
<pre><code>flex: 1 1 220px;
      │ │ └── flex-basis: the starting size along the main axis
      │ └──── flex-shrink: share of the overflow to absorb (0 = never shrink)
      └────── flex-grow: share of the free space to take (0 = don't grow)</code></pre>
<p>Example: a 960px row with three items of basis 200px and <code>gap: 16px</code> has 960 − 600 − 32 = 328px free. With <code>flex-grow: 1</code> each gets 328/3 more. With grow values 1, 1, 2, the last one gets half of it. Shrinking works the same way in reverse (weighted by basis), but never below the item's <b>minimum size</b>.</p>
<div class="warn">The default minimum size of a flex item is <code>min-width: auto</code> = its content's minimum width. A wide table or long word inside a <code>flex: 1</code> column refuses to shrink and squeezes its neighbours instead. <code>min-width: 0</code> on the item fixes it. This is the #1 flexbox bug in real projects.</div>
<p><b>Wrapping</b>: by default flex puts everything on one line and shrinks items. <code>flex-wrap: wrap</code> lets the engine start a new line when the next item's basis doesn't fit; then <em>each line</em> grows separately. That's how you get a responsive card row without a single media query: 4 cards per line on a wide screen, the leftovers stretch on the last line.</p>
<p><b>Centering anything</b>: <code>display: flex; justify-content: center; align-items: center;</code> on the parent puts the child in the middle of both axes.</p>`,
      steps: [
        LAB.code`<p>Make <code>.row</code> a flex container that wraps, with <code>gap: 16px</code>.</p>`,
        LAB.code`<p>Give each <code>.card</code> <code>flex: 1 1 220px</code>. In the 960px page, four cards fit on the first line (4 × 220 + 3 × 16 = 928) and grow to share the rest; the fifth wraps and grows to the full width.</p>`,
        LAB.code`<p>Build the two-column <code>.layout</code>: <code>display: flex; gap: 16px</code>. The <code>.side</code> must stay exactly 200px: <code>flex: 0 0 200px</code>. The <code>.main</code> takes the rest: <code>flex: 1</code>.</p>`,
        LAB.code`<p>The 900px-wide <code>.wide</code> box inside <code>.main</code> still crushes the sidebar. Add <code>min-width: 0</code> to <code>.main</code> so it can shrink below its content (the overflow then scrolls inside it).</p>`,
        LAB.code`<p>Center the <code>.dot</code> inside <code>.center-box</code> on both axes with flexbox.</p>`,
      ],
      starter: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; }
.page { width: 960px; }

.row {
  /* TODO: flex, wrap, gap 16px */
}
.card {
  padding: 16px; background: #e0f2fe; border-radius: 8px;
  /* TODO: grow, shrink, basis 220px */
}

.layout {
  margin-top: 24px;
  /* TODO: flex with gap 16px */
}
.side { background: #fef3c7; padding: 12px; /* TODO: never grow or shrink, 200px */ }
.main { background: #f1f5f9; padding: 12px; overflow: auto; /* TODO: take the rest, allow shrinking */ }
.wide { width: 900px; background: #cbd5e1; padding: 8px; }

.center-box {
  margin-top: 24px; height: 200px; background: #1e293b;
  /* TODO: center the dot */
}
.dot { width: 40px; height: 40px; border-radius: 50%; background: #f43f5e; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Flex sizing</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="row">
      <div class="card">One</div>
      <div class="card">Two</div>
      <div class="card">Three</div>
      <div class="card">Four</div>
      <div class="card">Five</div>
    </div>
    <div class="layout">
      <aside class="side">Sidebar, always 200px</aside>
      <section class="main">
        <div class="wide">A 900px-wide table that must not crush the sidebar</div>
      </section>
    </div>
    <div class="center-box"><div class="dot"></div></div>
  </div>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; }
.page { width: 960px; }

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.card {
  padding: 16px; background: #e0f2fe; border-radius: 8px;
  flex: 1 1 220px;
}

.layout {
  margin-top: 24px;
  display: flex;
  gap: 16px;
}
.side { background: #fef3c7; padding: 12px; flex: 0 0 200px; }
.main { background: #f1f5f9; padding: 12px; overflow: auto; flex: 1; min-width: 0; }
.wide { width: 900px; background: #cbd5e1; padding: 8px; }

.center-box {
  margin-top: 24px; height: 200px; background: #1e293b;
  display: flex;
  justify-content: center;
  align-items: center;
}
.dot { width: 40px; height: 40px; border-radius: 50%; background: #f43f5e; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Flex sizing</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="row">
      <div class="card">One</div>
      <div class="card">Two</div>
      <div class="card">Three</div>
      <div class="card">Four</div>
      <div class="card">Five</div>
    </div>
    <div class="layout">
      <aside class="side">Sidebar, always 200px</aside>
      <section class="main">
        <div class="wide">A 900px-wide table that must not crush the sidebar</div>
      </section>
    </div>
    <div class="center-box"><div class="dot"></div></div>
  </div>
</body>
</html>
`,
      },
      hints: [
        LAB.code`<code>flex</code> is shorthand for grow, shrink and basis, in that order.`,
        LAB.code`Without <code>flex-wrap: wrap</code> all five cards squeeze onto one line.`,
        LAB.code`<code>.side { flex: 0 0 200px; }</code>, <code>.main { flex: 1; min-width: 0; }</code>, <code>.center-box { display: flex; justify-content: center; align-items: center; }</code>`,
      ],
      tests: async (t) => {
        const c = t.$$('.card').map((e) => t.rect(e));
        t.ok(c.slice(0, 4).every((r) => near(r.top, c[0].top)) && c[4].top > c[0].bottom, 'Cards 1-4 share the first line, card 5 wraps to a second line');
        t.ok(c.slice(0, 4).every((r) => near(r.width, 228)), 'The first-line cards grew from 220px to share the space: 228px each (card 1: ' + Math.round(c[0].width) + 'px)');
        t.ok(near(c[4].width, 960), 'The wrapped card grows to the full 960px line (it is ' + Math.round(c[4].width) + 'px)');
        const side = t.rect('.side'), main = t.rect('.main');
        t.ok(near(side.width, 200) && near(side.top, main.top), 'The sidebar stays 200px wide, next to main (it is ' + Math.round(side.width) + 'px)');
        t.ok(near(main.width, 744) && near(main.left - side.right, 16), 'Main takes the rest: 960 - 200 - 16 = 744px (it is ' + Math.round(main.width) + 'px)');
        const box = t.rect('.center-box'), dot = t.rect('.dot');
        t.ok(near(dot.left + 20, (box.left + box.right) / 2) && near(dot.top + 20, (box.top + box.bottom) / 2), 'The dot is centered in .center-box on both axes');
      },
      try: [
        LAB.code`Remove <code>min-width: 0</code> from <code>.main</code> (and the <code>overflow: auto</code>): the sidebar gets crushed by the wide content.`,
        LAB.code`Give the first card <code>flex-grow: 3</code>: it takes three shares of the free space on its line.`,
        LAB.code`Change the basis to <code>300px</code>: only three cards fit per line, and the last line has two.`,
      ],
      real: LAB.code`
<p>Two shorthands cover most real cases: <code>flex: 1</code> (= <code>1 1 0%</code>: "share the space equally") and <code>flex: none</code> (= <code>0 0 auto</code>: "keep your natural size"). Sidebars use <code>flex: 0 0 &lt;width&gt;</code>; content columns use <code>flex: 1; min-width: 0</code>.</p>
<p>Wrapping card rows with <code>flex: 1 1 &lt;basis&gt;</code> are great when you want the last line to stretch. If you want every card the same width in a strict grid (the last line not stretched), use CSS Grid's <code>repeat(auto-fill, minmax())</code>, next lesson.</p>`,
    },

    // ------------------------------------------------------------------ 7
    {
      id: 'css-grid',
      title: 'Grid: columns, fr and template areas',
      kind: 'web',
      intro: LAB.code`
<p>Flexbox is one-dimensional (a line of items that may wrap). <b>Grid</b> is two-dimensional: you define rows and columns on the container and the items are placed into the cells.</p>
<pre><code>.layout {
  display: grid;
  grid-template-columns: 200px 1fr;   /* two column tracks */
  gap: 16px;
}</code></pre>
<p>The <b>fr</b> unit means "a fraction of the <em>leftover</em> space". The engine first gives fixed tracks (<code>200px</code>) and gaps their size, then divides what remains between the fr tracks: <code>1fr 2fr</code> in 944px of free space is 314.67px and 629.33px.</p>
<div class="flow"><span>fixed tracks &amp; gaps</span><span>leftover space</span><span>split by fr</span><span>auto-place items cell by cell</span></div>
<p><b>Responsive without media queries</b>:</p>
<pre><code>grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));</code></pre>
<p>reads as: "create as many columns as fit, each at least 200px, then stretch them equally (1fr) to fill the row". In 960px with a 16px gap: 4 columns fit (4×200 + 3×16 = 848; 5 would need 1064), each becomes 228px. Shrink the window and the column count drops by itself.</p>
<p><b>Template areas</b> draw the layout as ASCII art. Each string is a row, each word a cell; children pick their area by name:</p>
<pre><code>grid-template-areas:
  "header header"
  "side   main"
  "footer footer";
header { grid-area: header; }</code></pre>
<div class="note">Items without a placement are auto-placed: the engine fills the cells row by row, in source order. That's what happens in the gallery.</div>`,
      steps: [
        LAB.code`<p>Make <code>.gallery</code> a grid with <code>grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))</code> and <code>gap: 16px</code>.</p>`,
        LAB.code`<p>Make <code>.layout</code> a grid with two columns, <code>200px 1fr</code>, and <code>gap: 16px</code>.</p>`,
        LAB.code`<p>Give <code>.layout</code> the template areas <code>"header header" "side main" "footer footer"</code>, and assign <code>grid-area</code> to <code>.layout header</code>, <code>.layout aside</code>, <code>.layout main</code> and <code>.layout footer</code>.</p>`,
        LAB.code`<p>Make <code>.split</code> a grid with columns <code>1fr 2fr</code> and <code>gap: 16px</code>: the second column is twice as wide.</p>`,
      ],
      starter: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; }
.page { max-width: 960px; }
.tile { height: 80px; background: #ddd6fe; border-radius: 8px; padding: 8px; }

.gallery {
  /* TODO: auto-fill columns of at least 200px, gap 16px */
}

.layout {
  margin-top: 24px;
  /* TODO: grid, columns 200px 1fr, gap 16px, template areas */
}
.layout > * { background: #f1f5f9; padding: 12px; }
/* TODO: grid-area for header, aside, main, footer */

.split {
  margin-top: 24px;
  /* TODO: columns 1fr 2fr, gap 16px */
}
.split > div { background: #fde68a; padding: 12px; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Grid</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="gallery">
      <div class="tile">1</div><div class="tile">2</div><div class="tile">3</div><div class="tile">4</div>
      <div class="tile">5</div><div class="tile">6</div><div class="tile">7</div><div class="tile">8</div>
    </div>

    <div class="layout">
      <header>Header</header>
      <aside>Sidebar</aside>
      <main>Main content</main>
      <footer>Footer</footer>
    </div>

    <div class="split">
      <div class="one">1fr</div>
      <div class="two">2fr</div>
    </div>
  </div>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; }
.page { max-width: 960px; }
.tile { height: 80px; background: #ddd6fe; border-radius: 8px; padding: 8px; }

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.layout {
  margin-top: 24px;
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 16px;
  grid-template-areas:
    "header header"
    "side   main"
    "footer footer";
}
.layout > * { background: #f1f5f9; padding: 12px; }
.layout header { grid-area: header; }
.layout aside  { grid-area: side; }
.layout main   { grid-area: main; }
.layout footer { grid-area: footer; }

.split {
  margin-top: 24px;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 16px;
}
.split > div { background: #fde68a; padding: 12px; }
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Grid</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="page">
    <div class="gallery">
      <div class="tile">1</div><div class="tile">2</div><div class="tile">3</div><div class="tile">4</div>
      <div class="tile">5</div><div class="tile">6</div><div class="tile">7</div><div class="tile">8</div>
    </div>

    <div class="layout">
      <header>Header</header>
      <aside>Sidebar</aside>
      <main>Main content</main>
      <footer>Footer</footer>
    </div>

    <div class="split">
      <div class="one">1fr</div>
      <div class="two">2fr</div>
    </div>
  </div>
</body>
</html>
`,
      },
      hints: [
        LAB.code`<code>minmax(200px, 1fr)</code> is a single track size: at least 200px, at most one share of the space.`,
        LAB.code`Area names are just words you choose; each <code>grid-area</code> must use one of the names from the strings. Every row string needs the same number of cells.`,
        LAB.code`<code>.layout aside { grid-area: side; }</code> and so on for header, main, footer.`,
      ],
      tests: async (t) => {
        const tiles = t.$$('.tile').map((e) => t.rect(e));
        t.ok(t.css('.gallery', 'display') === 'grid' && tiles.slice(0, 4).every((r) => near(r.top, tiles[0].top)) && near(tiles[4].left, tiles[0].left) && tiles[4].top > tiles[0].bottom, 'At 1024px the gallery has 4 columns: tiles 1-4 on one row, tile 5 starts row two');
        t.ok(near(tiles[0].width, 228), 'Each gallery column stretches to 228px ((960 - 3 × 16) / 4; got ' + Math.round(tiles[0].width) + 'px)');
        const lay = t.rect('.layout'), head = t.rect('.layout header'), side = t.rect('.layout aside'), main = t.rect('.layout main'), foot = t.rect('.layout footer');
        t.ok(near(head.width, lay.width) && near(foot.width, lay.width) && foot.top > main.bottom, 'Header and footer span both columns, footer is below main');
        t.ok(near(side.width, 200) && near(side.left, lay.left) && near(main.top, side.top) && near(main.left, side.right + 16), 'Sidebar is 200px on the left, main sits next to it 16px away');
        const one = t.rect('.split .one'), two = t.rect('.split .two');
        t.ok(near(two.width, one.width * 2, 1.5) && near(one.top, two.top), 'In .split the second column is twice the first (' + Math.round(one.width) + 'px / ' + Math.round(two.width) + 'px)');
        await t.resize(600);
        const small = t.$$('.tile').map((e) => t.rect(e));
        t.ok(near(small[2].left, small[0].left) && small[2].top > small[0].bottom, 'At 600px auto-fill drops to 2 columns by itself (tile 3 wraps)');
      },
      try: [
        LAB.code`Change <code>auto-fill</code> to <code>auto-fit</code> and delete tiles until only two remain: auto-fit collapses the empty columns so the two tiles stretch across.`,
        LAB.code`Swap the areas to <code>"main side"</code>: the sidebar moves to the right without touching the HTML.`,
        LAB.code`Give tile 1 <code>grid-column: span 2</code>: it takes two cells and the others flow around it.`,
      ],
      real: LAB.code`
<p>Use grid for the page skeleton and for card galleries; use flex for one-dimensional bits inside them (navbars, button rows). A typical app shell:</p>
<pre><code>body {
  min-height: 100vh;
  display: grid;
  grid-template: "header" auto "main" 1fr "footer" auto / 1fr;
}</code></pre>
<p>The <code>1fr</code> row pushes the footer to the bottom on short pages. DevTools has a grid overlay (click the "grid" badge in Elements) that draws the tracks, line numbers and area names.</p>`,
    },

    // ------------------------------------------------------------------ 8
    {
      id: 'css-position',
      title: 'Positioning and stacking contexts',
      kind: 'web',
      intro: LAB.code`
<p><code>position</code> decides whether an element stays in the normal flow and what its <code>top/right/bottom/left</code> are measured from:</p>
<pre><code>static    default: in the flow, offsets ignored
relative  in the flow (its space is kept), shifted visually by the offsets
absolute  taken OUT of the flow; offsets measured from the containing block
fixed     out of the flow; measured from the viewport (stays when you scroll)
sticky    in the flow until scrolling would push it past its offset, then sticks</code></pre>
<p>The <b>containing block</b> of an absolute element is its nearest ancestor whose <code>position</code> is not <code>static</code>. If there isn't one, it's the initial containing block (the page). That's why badges need <code>position: relative</code> on the card: it does nothing visible except become the reference box.</p>
<p><b>Painting order</b>: the browser paints in layers. Inside a <b>stacking context</b>, non-positioned blocks are painted first, then positioned elements in order of <code>z-index</code> and, for equal z-index, <em>in DOM order</em>. So a sticky header (positioned, <code>z-index: auto</code>) is painted <em>under</em> the positioned cards that come after it in the HTML, and they slide over it when you scroll.</p>
<div class="flow"><span>backgrounds</span><span>z-index &lt; 0</span><span>normal blocks</span><span>positioned (auto/0), DOM order</span><span>z-index &gt; 0</span></div>
<p>A positioned element with a <code>z-index</code> other than auto (also <code>opacity &lt; 1</code>, <code>transform</code>, <code>isolation: isolate</code>…) creates a new <b>stacking context</b>: its children are painted as one group and can never go above or below the group, whatever their own z-index.</p>
<div class="warn">"z-index: 9999 doesn't work" almost always means the element is inside a parent that forms a stacking context with a lower z-index. Raise the parent, not the child.</div>`,
      steps: [
        LAB.code`<p>Make every <code>.card</code> a containing block with <code>position: relative</code>.</p>`,
        LAB.code`<p>Pin the <code>.badge</code> to the card's top-right corner, hanging 10px outside: <code>position: absolute; top: -10px; right: -10px</code>.</p>`,
        LAB.code`<p>Make the <code>header</code> stick to the top while scrolling: <code>position: sticky; top: 0</code>. Scroll the preview: the cards slide <em>over</em> the header, because they are positioned and come later in the DOM.</p>`,
        LAB.code`<p>Fix it with <code>z-index: 10</code> on the header.</p>`,
        LAB.code`<p>Make <code>.toast</code> <code>position: fixed</code>, 16px from the <code>bottom</code> and <code>right</code> of the viewport.</p>`,
      ],
      starter: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

header {
  height: 60px; padding: 0 24px; display: flex; align-items: center;
  background: #0f172a; color: white;
  /* TODO 3 + 4: sticky at the top, above the cards */
}

.list { padding: 24px; display: grid; gap: 24px; max-width: 520px; }

.card {
  height: 160px; padding: 16px; border-radius: 10px; background: #e0e7ff;
  /* TODO 1: containing block */
}

.badge {
  padding: 2px 8px; border-radius: 999px; background: #e11d48; color: white; font-size: 12px; font-weight: 700;
  /* TODO 2: top-right corner, 10px outside */
}

.toast {
  padding: 12px 16px; border-radius: 8px; background: #16a34a; color: white;
  /* TODO 5: fixed, bottom-right of the viewport */
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Positioning</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><strong>Inbox</strong></header>
  <div class="list">
    <article class="card"><h3>Order shipped</h3><span class="badge">NEW</span></article>
    <article class="card"><h3>Invoice #1042</h3><span class="badge">2</span></article>
    <article class="card"><h3>Weekly digest</h3><span class="badge">5</span></article>
    <article class="card"><h3>Password changed</h3><span class="badge">!</span></article>
    <article class="card"><h3>Welcome</h3><span class="badge">1</span></article>
  </div>
  <div class="toast">Saved ✓</div>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

header {
  height: 60px; padding: 0 24px; display: flex; align-items: center;
  background: #0f172a; color: white;
  position: sticky;
  top: 0;
  z-index: 10;
}

.list { padding: 24px; display: grid; gap: 24px; max-width: 520px; }

.card {
  height: 160px; padding: 16px; border-radius: 10px; background: #e0e7ff;
  position: relative;
}

.badge {
  padding: 2px 8px; border-radius: 999px; background: #e11d48; color: white; font-size: 12px; font-weight: 700;
  position: absolute;
  top: -10px;
  right: -10px;
}

.toast {
  padding: 12px 16px; border-radius: 8px; background: #16a34a; color: white;
  position: fixed;
  bottom: 16px;
  right: 16px;
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Positioning</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><strong>Inbox</strong></header>
  <div class="list">
    <article class="card"><h3>Order shipped</h3><span class="badge">NEW</span></article>
    <article class="card"><h3>Invoice #1042</h3><span class="badge">2</span></article>
    <article class="card"><h3>Weekly digest</h3><span class="badge">5</span></article>
    <article class="card"><h3>Password changed</h3><span class="badge">!</span></article>
    <article class="card"><h3>Welcome</h3><span class="badge">1</span></article>
  </div>
  <div class="toast">Saved ✓</div>
</body>
</html>
`,
      },
      hints: [
        LAB.code`Without <code>position: relative</code> on the card, the absolute badge is measured from the whole page and flies to its top-right corner.`,
        LAB.code`Sticky needs a threshold: <code>top: 0</code> means "stick when you reach the top of the viewport".`,
        LAB.code`<code>header { position: sticky; top: 0; z-index: 10; }</code>, <code>.toast { position: fixed; bottom: 16px; right: 16px; }</code>`,
      ],
      tests: async (t) => {
        t.ok(t.css('.card', 'position') === 'relative', 'Cards are position: relative (containing blocks)');
        const card = t.rect('.card'), badge = t.rect('.card .badge');
        t.ok(t.css('.badge', 'position') === 'absolute' && near(badge.top, card.top - 10) && near(badge.right, card.right + 10), 'The badge hangs 10px outside the card\'s top-right corner (top ' + Math.round(badge.top - card.top) + ', right ' + Math.round(badge.right - card.right) + ')');
        const second = t.$$('.card')[1];
        const y = t.rect(second).top + t.win.scrollY;
        t.win.scrollTo(0, y + 20);
        await t.wait(60);
        t.ok(t.win.scrollY > 0 && near(t.rect('header').top, 0), 'After scrolling, the header is still at the top of the viewport (top ' + Math.round(t.rect('header').top) + 'px)');
        const r = t.rect(second);
        const hit = t.doc.elementFromPoint((r.left + r.right) / 2, 30);
        t.ok(hit && hit.closest('header'), 'The header is painted above the cards scrolling under it (found <' + (hit ? hit.tagName.toLowerCase() + (hit.className ? '.' + hit.className : '') : 'nothing') + '> at the header\'s position)');
        const toast = t.rect('.toast'), de = t.doc.documentElement;
        t.ok(t.css('.toast', 'position') === 'fixed' && near(toast.bottom, de.clientHeight - 16) && near(toast.right, de.clientWidth - 16), 'The toast is fixed 16px from the bottom-right of the viewport, even after scrolling');
      },
      try: [
        LAB.code`Remove <code>position: relative</code> from <code>.card</code>: every badge jumps to the page's top-right corner, stacked on top of each other.`,
        LAB.code`Give <code>.card</code> <code>z-index: 20</code>: the cards create stacking contexts above the header again.`,
        LAB.code`Wrap the header in a <code>&lt;div&gt;</code> of the same height: sticky stops working, because a sticky element can only stick inside its parent.`,
      ],
      real: LAB.code`
<p>Keep a small z-index scale in variables instead of random numbers:</p>
<pre><code>:root { --z-header: 10; --z-dropdown: 20; --z-modal: 100; --z-toast: 200; }</code></pre>
<p>Modals and toasts are usually rendered at the end of <code>&lt;body&gt;</code> (React "portals", Alpine <code>x-teleport</code>) precisely so that no parent's stacking context can trap them. For overlays, <code>position: fixed; inset: 0;</code> covers the viewport. If <code>position: sticky</code> silently does nothing, check the ancestors for <code>overflow: hidden</code>: sticky sticks to the nearest scrolling ancestor.</p>`,
    },

    // ------------------------------------------------------------------ 9
    {
      id: 'css-responsive',
      title: 'Responsive design: mobile first',
      kind: 'web',
      intro: LAB.code`
<p>A responsive page has one HTML file and CSS that adapts to the viewport. Three ingredients:</p>
<p><b>1. The viewport meta tag.</b> Without <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>, phones pretend to be ~980px wide and zoom out, and your media queries never fire. (The lab adds it to every preview.)</p>
<p><b>2. Media queries.</b> A <code>@media</code> block's rules only take part in the cascade while its condition is true. The browser re-evaluates the conditions whenever the viewport changes and recomputes the styles:</p>
<pre><code>/* mobile first: base styles = the small screen */
.grid { display: grid; grid-template-columns: 1fr; }

/* then ADD complexity as space appears */
@media (min-width: 768px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}</code></pre>
<p>Why <b>mobile first</b> (<code>min-width</code>)? Small screens get the simplest CSS with nothing to undo, and each breakpoint only adds. The media rule has the same specificity as the base rule, so it wins by coming <em>later</em> in the file.</p>
<div class="flow"><span>viewport width changes</span><span>re-evaluate @media</span><span>cascade again</span><span>new layout</span></div>
<p><b>3. Fluid values.</b> <code>img { max-width: 100%; height: auto; }</code> lets images shrink with their container while keeping their aspect ratio. <code>clamp(min, preferred, max)</code> gives a value that scales with the viewport but stays in bounds:</p>
<pre><code>h1 { font-size: clamp(1.75rem, 4vw + 1rem, 3.5rem); }
/* 375px wide: 4vw + 16 = 31px.  1024px: 57px → capped at 56px */</code></pre>
<div class="note">The checks resize the preview to 375px (a phone) and 1024px (a laptop). Drag the divider between the editor and the preview to try it yourself.</div>`,
      steps: [
        LAB.code`<p>Rewrite <code>.grid</code> mobile first: the base rule has <code>grid-template-columns: 1fr</code> (one column), and a <code>@media (min-width: 768px)</code> block switches to <code>repeat(3, 1fr)</code>.</p>`,
        LAB.code`<p>On small screens show the <code>.burger</code> button and hide the <code>.menu</code> (<code>display: none</code>). Inside the same media query, show the menu (<code>display: flex</code>) and hide the burger.</p>`,
        LAB.code`<p>Make images fluid: <code>img { max-width: 100%; height: auto; }</code>. The 800px picture must fit in a 375px phone.</p>`,
        LAB.code`<p>Give <code>h1</code> a fluid size: <code>font-size: clamp(1.75rem, 4vw + 1rem, 3.5rem)</code>.</p>`,
      ],
      starter: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

.top { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #0f172a; color: white; }
.burger { font-size: 20px; background: none; color: white; border: 1px solid #475569; border-radius: 6px; }
.menu { gap: 16px; }
.menu a { color: white; }

main { padding: 16px; }
h1 { font-size: 40px; /* TODO: clamp(...) */ }

/* TODO: desktop-only layout. Rewrite mobile first */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.grid > div { background: #e0f2fe; padding: 16px; border-radius: 8px; }

/* TODO: fluid images */

/* TODO: @media (min-width: 768px) { ... } */
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Responsive</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="top">
    <strong>Brew</strong>
    <button class="burger" type="button" aria-label="Menu">☰</button>
    <nav class="menu"><a href="/beans">Beans</a><a href="/gear">Gear</a><a href="/guides">Guides</a></nav>
  </header>
  <main>
    <h1>Good coffee at home</h1>
    <img class="hero" width="800" height="400" alt="A cup of coffee"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect width='800' height='400' fill='%2393c5fd'/%3E%3Ccircle cx='400' cy='200' r='120' fill='%2378350f'/%3E%3C/svg%3E">
    <div class="grid">
      <div>Beans</div>
      <div>Grinders</div>
      <div>Kettles</div>
    </div>
  </main>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

.top { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #0f172a; color: white; }
.burger { font-size: 20px; background: none; color: white; border: 1px solid #475569; border-radius: 6px; }
.menu { gap: 16px; display: none; }
.menu a { color: white; }

main { padding: 16px; }
h1 { font-size: clamp(1.75rem, 4vw + 1rem, 3.5rem); }

/* mobile first: one column */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
.grid > div { background: #e0f2fe; padding: 16px; border-radius: 8px; }

img { max-width: 100%; height: auto; }

@media (min-width: 768px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
  .menu { display: flex; }
  .burger { display: none; }
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Responsive</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="top">
    <strong>Brew</strong>
    <button class="burger" type="button" aria-label="Menu">☰</button>
    <nav class="menu"><a href="/beans">Beans</a><a href="/gear">Gear</a><a href="/guides">Guides</a></nav>
  </header>
  <main>
    <h1>Good coffee at home</h1>
    <img class="hero" width="800" height="400" alt="A cup of coffee"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect width='800' height='400' fill='%2393c5fd'/%3E%3Ccircle cx='400' cy='200' r='120' fill='%2378350f'/%3E%3C/svg%3E">
    <div class="grid">
      <div>Beans</div>
      <div>Grinders</div>
      <div>Kettles</div>
    </div>
  </main>
</body>
</html>
`,
      },
      hints: [
        LAB.code`Mobile first: write the phone version outside any media query, then override inside <code>@media (min-width: 768px) { … }</code>.`,
        LAB.code`The media block must come <em>after</em> the base rules: same specificity, so the later one wins.`,
        LAB.code`<code>@media (min-width: 768px) { .grid { grid-template-columns: repeat(3, 1fr); } .menu { display: flex; } .burger { display: none; } }</code>`,
      ],
      tests: async (t) => {
        await t.resize(375);
        const g = t.$$('.grid > div').map((e) => t.rect(e));
        t.ok(near(g[0].left, g[1].left) && g[1].top > g[0].bottom, 'At 375px the grid items are stacked in one column');
        t.ok(!t.visible('.menu') && t.visible('.burger'), 'At 375px the menu is hidden and the burger button is shown');
        const img = t.rect('img.hero'), main = t.rect('main');
        t.ok(img.width <= main.width - 32 + 0.5 && near(img.height, img.width / 2, 1.5), 'At 375px the image fits inside main and keeps its 2:1 ratio (' + Math.round(img.width) + '×' + Math.round(img.height) + ')');
        const fsSmall = px(t.css('h1', 'font-size'));
        await t.resize(1024);
        const G = t.$$('.grid > div').map((e) => t.rect(e));
        t.ok(G.every((r) => near(r.top, G[0].top)) && G[1].left > G[0].right, 'At 1024px the three grid items sit side by side');
        t.ok(t.visible('.menu') && t.css('.menu', 'display') === 'flex' && !t.visible('.burger'), 'At 1024px the menu is a flex row and the burger is hidden');
        const fsBig = px(t.css('h1', 'font-size'));
        t.ok(fsSmall >= 28 && fsSmall < 40 && near(fsBig, 56, 0.5), 'The h1 is fluid with clamp(): ' + fsSmall + 'px on a phone, 56px (the max) at 1024px (got ' + fsBig + 'px)');
        const mq = allRules(t, 'style.css').filter((r) => r.conditionText !== undefined && r.media);
        t.ok(mq.some((r) => /min-width/.test(r.conditionText)) && !mq.some((r) => /max-width/.test(r.conditionText)), 'style.css is mobile first: it uses a min-width media query, not max-width');
      },
      try: [
        LAB.code`Drag the preview narrower and wider across 768px and watch the menu and the grid switch.`,
        LAB.code`Remove <code>height: auto</code> from <code>img</code>: the width shrinks but the height stays 400px (the HTML attribute), so the picture is squashed.`,
        LAB.code`Move the <code>@media</code> block to the top of the file: the base rules come later and win at every width.`,
      ],
      real: LAB.code`
<p>Pick a few breakpoints based on your content, not on specific devices. Common sets: 640 / 768 / 1024 / 1280px (Tailwind's <code>sm md lg xl</code>), or Bootstrap's 576 / 768 / 992 / 1200px. Keep them in one place, for instance:</p>
<pre><code>@media (min-width: 48em) { … }   /* em in media queries follows the user's font size */</code></pre>
<p>Newer tools reduce media queries further: <code>clamp()</code> for type and spacing, <code>auto-fill/minmax</code> grids, and <b>container queries</b> (<code>@container (min-width: 400px)</code>) that respond to a component's own width instead of the viewport. In Chrome DevTools, the device toolbar (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>) simulates phone sizes.</p>`,
    },

    // ------------------------------------------------------------------ 10
    {
      id: 'css-states-motion',
      title: 'Pseudo-classes, transitions and animations',
      kind: 'web',
      intro: LAB.code`
<p><b>Pseudo-classes</b> select elements by <em>state</em> or <em>position</em>, things not written in the HTML: <code>:hover</code>, <code>:focus-visible</code> (focused via keyboard), <code>:checked</code>, <code>:disabled</code>, <code>:nth-child(even)</code>, <code>:first-child</code>, <code>:not(.x)</code>. When a state changes (the mouse enters), the browser re-matches the selectors for that element and recomputes its style.</p>
<p><b>Pseudo-elements</b> (two colons) create boxes that are not in the DOM: <code>::before</code> and <code>::after</code> insert generated content (they need a <code>content</code> property, even an empty <code>""</code>), <code>::placeholder</code> and <code>::marker</code> style parts of an element.</p>
<p>When a computed value changes, it normally jumps. A <b>transition</b> tells the browser to interpolate instead:</p>
<pre><code>.btn { transition: background-color 0.2s ease, transform 0.2s ease; }
.btn:hover { background-color: #1d4ed8; transform: translateY(-2px); }</code></pre>
<div class="flow"><span>:hover starts matching</span><span>new computed value</span><span>transition: interpolate old → new over 0.2s</span></div>
<p>An <b>animation</b> doesn't need a state change: <code>@keyframes</code> defines the steps, <code>animation</code> plays them.</p>
<pre><code>@keyframes pulse { from { opacity: 1; } to { opacity: 0.3; } }
.dot { animation: pulse 1s ease-in-out infinite alternate; }</code></pre>
<p>Performance: animate <code>transform</code> and <code>opacity</code> where you can. They are handled by the <b>compositor</b> (the GPU moves an already-painted layer), while animating <code>width</code>, <code>top</code> or <code>margin</code> re-runs layout and paint on every frame.</p>
<div class="warn">Some people get dizzy or sick from motion. Operating systems have a "reduce motion" setting that CSS can read with <code>@media (prefers-reduced-motion: reduce)</code>. Turn off non-essential animation there.</div>`,
      steps: [
        LAB.code`<p>Zebra-stripe the list: <code>.list li:nth-child(even)</code> gets <code>background: #f1f5f9</code>.</p>`,
        LAB.code`<p>Add a red asterisk after required labels: <code>.required::after { content: " *"; color: rgb(220, 38, 38); }</code>.</p>`,
        LAB.code`<p>Give <code>.btn</code> <code>transition: background-color 0.2s ease, transform 0.2s ease</code>, then add a <code>.btn:hover</code> rule (a darker background and <code>transform: translateY(-2px)</code>) and a <code>.btn:focus-visible</code> rule with <code>outline: 3px solid #f59e0b</code>.</p>`,
        LAB.code`<p>Write <code>@keyframes pulse</code> (opacity from 1 to 0.3) and give <code>.dot</code> <code>animation: pulse 1s ease-in-out infinite alternate</code>.</p>`,
        LAB.code`<p>Respect the user: inside <code>@media (prefers-reduced-motion: reduce)</code>, set <code>.dot { animation: none; }</code> and <code>.btn { transition: none; }</code>.</p>`,
      ],
      starter: {
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; padding: 16px; }

.list { list-style: none; padding: 0; max-width: 320px; }
.list li { padding: 8px 12px; }
/* TODO 1: zebra stripes */

/* TODO 2: .required::after */

.btn {
  background-color: #2563eb; color: white; border: 0; border-radius: 6px; padding: 10px 18px; font: inherit;
  /* TODO 3: transition */
}
/* TODO 3: .btn:hover and .btn:focus-visible */

.dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: #16a34a; }
/* TODO 4: @keyframes pulse + animation */

/* TODO 5: prefers-reduced-motion */
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>States and motion</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <p><span class="dot"></span> Live</p>
  <ul class="list">
    <li>Espresso</li><li>Filter</li><li>French press</li><li>AeroPress</li><li>Moka pot</li>
  </ul>
  <form>
    <label class="required" for="email">Email</label>
    <input id="email" type="email">
    <label for="name">Name</label>
    <input id="name">
    <button class="btn" type="button">Subscribe</button>
  </form>
</body>
</html>
`,
      },
      solution: {
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; padding: 16px; }

.list { list-style: none; padding: 0; max-width: 320px; }
.list li { padding: 8px 12px; }
.list li:nth-child(even) { background: #f1f5f9; }

.required::after { content: " *"; color: rgb(220, 38, 38); }

.btn {
  background-color: #2563eb; color: white; border: 0; border-radius: 6px; padding: 10px 18px; font: inherit;
  transition: background-color 0.2s ease, transform 0.2s ease;
}
.btn:hover { background-color: #1d4ed8; transform: translateY(-2px); }
.btn:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }

.dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: #16a34a; }
@keyframes pulse {
  from { opacity: 1; }
  to { opacity: 0.3; }
}
.dot { animation: pulse 1s ease-in-out infinite alternate; }

@media (prefers-reduced-motion: reduce) {
  .dot { animation: none; }
  .btn { transition: none; }
}
`,
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <title>States and motion</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <p><span class="dot"></span> Live</p>
  <ul class="list">
    <li>Espresso</li><li>Filter</li><li>French press</li><li>AeroPress</li><li>Moka pot</li>
  </ul>
  <form>
    <label class="required" for="email">Email</label>
    <input id="email" type="email">
    <label for="name">Name</label>
    <input id="name">
    <button class="btn" type="button">Subscribe</button>
  </form>
</body>
</html>
`,
      },
      hints: [
        LAB.code`<code>:nth-child(even)</code> counts siblings from 1: the 2nd, 4th… items. <code>::after</code> needs <code>content</code> or it isn't generated at all.`,
        LAB.code`The transition goes on the <em>normal</em> state (<code>.btn</code>), so it plays both when hovering and when leaving.`,
        LAB.code`<code>@keyframes pulse { from { opacity: 1; } to { opacity: 0.3; } }</code> and <code>@media (prefers-reduced-motion: reduce) { .dot { animation: none; } .btn { transition: none; } }</code>`,
      ],
      tests: async (t) => {
        const li = t.$$('.list li');
        t.ok(t.css(li[1], 'background-color') === 'rgb(241, 245, 249)' && t.css(li[3], 'background-color') === 'rgb(241, 245, 249)' && t.css(li[0], 'background-color') === 'rgba(0, 0, 0, 0)', 'Even list items are striped #f1f5f9, odd ones are not');
        const after = t.win.getComputedStyle(t.$('.required'), '::after');
        t.ok(/\*/.test(after.content) && after.color === 'rgb(220, 38, 38)' && t.win.getComputedStyle(t.$('label[for="name"]'), '::after').content === 'none', 'The required label gets a red " *" from ::after, the other label does not (content: ' + after.content + ')');
        const tp = t.css('.btn', 'transition-property'), td = t.css('.btn', 'transition-duration');
        t.ok(/background-color/.test(tp) && /transform/.test(tp) && /0\.2s/.test(td), '.btn transitions background-color and transform over 0.2s (' + tp + ' / ' + td + ')');
        const rules = allRules(t, 'style.css');
        const hover = rules.find((r) => /\.btn:hover/.test(r.selectorText || ''));
        const focus = rules.find((r) => /\.btn:focus-visible/.test(r.selectorText || ''));
        t.ok(hover && hover.style.transform && focus && focus.style.outlineStyle && focus.style.outlineStyle !== 'none', 'There is a .btn:hover rule with a transform and a .btn:focus-visible rule with an outline');
        const kf = rules.find((r) => r.type === 7 && r.name === 'pulse');
        t.ok(kf && t.css('.dot', 'animation-name') === 'pulse' && t.css('.dot', 'animation-iteration-count') === 'infinite', '@keyframes pulse exists and .dot plays it forever (animation-name: ' + t.css('.dot', 'animation-name') + ')');
        const rm = rules.find((r) => r.conditionText && /prefers-reduced-motion/.test(r.conditionText));
        const inner = rm ? [...rm.cssRules] : [];
        t.ok(inner.some((r) => /\.dot/.test(r.selectorText) && /none/.test(r.style.animationName || r.style.animation)) && inner.some((r) => /\.btn/.test(r.selectorText) && /none|all 0s/.test(r.style.transition || r.style.transitionProperty)), 'A prefers-reduced-motion: reduce block turns off the .dot animation and the .btn transition');
      },
      try: [
        LAB.code`Hover the button in the preview: it lifts and darkens smoothly. Change <code>0.2s</code> to <code>2s</code> to see the interpolation in slow motion.`,
        LAB.code`Click into the email field then press <kbd>Tab</kbd> to reach the button: <code>:focus-visible</code> shows the outline. Click it with the mouse: no outline. That's the difference with <code>:focus</code>.`,
        LAB.code`Animate <code>width</code> instead of <code>opacity</code> in the keyframes and open DevTools' <b>Performance</b> panel in your real browser: layout runs on every frame.`,
      ],
      real: LAB.code`
<p>Never remove focus outlines without a replacement (<code>outline: none</code> on its own makes the site unusable by keyboard). Style <code>:focus-visible</code> instead. Many projects add a global safety net:</p>
<pre><code>@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}</code></pre>
<p>Typical durations: 150-250ms for hovers and small UI changes, 300-500ms for panels and modals. For complex sequences or scroll-driven effects, the Web Animations API (<code>element.animate()</code>) or a library is easier than chaining keyframes. Chrome DevTools' <b>Animations</b> panel lets you replay and slow down every animation on the page.</p>`,
    },
  ],
});
})();
