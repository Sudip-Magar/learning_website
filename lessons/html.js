LAB.track({
  id: 'html',
  title: 'HTML',
  group: 'web',
  realTitle: 'In a real project',
  blurb: 'The structure of every web page: elements, attributes, semantics, links, forms and accessibility, learned by building pages.',
  lessons: [
    {
      id: 'html-document',
      title: 'Your first page: the document',
      kind: 'web',
      intro: LAB.code`
<p>An HTML file is plain text. When the browser receives it, the <b>HTML parser</b> reads it from top to bottom and builds a tree of objects called the <b>DOM</b> (Document Object Model). CSS styles that tree, JavaScript changes it, and the browser paints it.</p>
<div class="flow"><span>bytes</span><span>tokens (&lt;h1&gt;, text, &lt;/h1&gt;)</span><span>DOM tree</span><span>layout</span><span>paint</span></div>
<p>Every page has the same skeleton:</p>
<pre><code>&lt;!DOCTYPE html&gt;          ← "use modern standards mode"
&lt;html lang="en"&gt;         ← the root element; lang helps screen readers and translation
  &lt;head&gt;                 ← information ABOUT the page (not shown)
    &lt;meta charset="utf-8"&gt;
    &lt;title&gt;My page&lt;/title&gt; ← the text on the browser tab
  &lt;/head&gt;
  &lt;body&gt;                 ← everything you see
    &lt;h1&gt;Hello&lt;/h1&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>An <b>element</b> is a start tag, content and an end tag: <code>&lt;p&gt;Some text&lt;/p&gt;</code>. Elements nest inside each other like boxes, and that nesting is the tree. A few elements are <em>void</em> and have no end tag: <code>&lt;meta&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;input&gt;</code>.</p>
<div class="note">The parser is forgiving: if you forget <code>&lt;/p&gt;</code> it closes it for you. That's why broken HTML still "works", and why the DOM can differ from what you typed. The checks on this page read the DOM, exactly as the browser built it.</div>`,
      steps: [
        LAB.code`<p>Add <code>lang="en"</code> to the <code>&lt;html&gt;</code> element.</p>`,
        LAB.code`<p>Inside <code>&lt;head&gt;</code>, change the <code>&lt;title&gt;</code> to <code>About me</code>. Look at the text in the top-right corner of the Preview: that's the tab title.</p>`,
        LAB.code`<p>In the <code>&lt;body&gt;</code>, add an <code>&lt;h1&gt;</code> with your name.</p>`,
        LAB.code`<p>Under it, add two <code>&lt;p&gt;</code> paragraphs about yourself. The preview updates as you type.</p>`,
      ],
      starter: LAB.code`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Untitled</title>
  </head>
  <body>
    <!-- TODO: a heading and two paragraphs -->
  </body>
</html>
`,
      solution: LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>About me</title>
  </head>
  <body>
    <h1>Ana Silva</h1>
    <p>I'm learning web development, one element at a time.</p>
    <p>I live in Lisbon and I like long walks and short functions.</p>
  </body>
</html>
`,
      hints: [
        'Attributes go inside the start tag: <code>&lt;html lang="en"&gt;</code>.',
        'Only one <code>&lt;h1&gt;</code> per page: it is the page\'s main heading.',
        LAB.code`<code>&lt;h1&gt;Ana&lt;/h1&gt;</code> then <code>&lt;p&gt;…&lt;/p&gt;</code> twice, all inside <code>&lt;body&gt;</code>.`,
      ],
      tests: async (t) => {
        t.ok(t.doc.documentElement.getAttribute('lang') === 'en', 'The <html> element has lang="en"');
        t.ok(t.doc.title === 'About me', 'The page title is "About me" (it is "' + t.doc.title + '")');
        const h1 = t.$$('body h1');
        t.ok(h1.length === 1 && h1[0].textContent.trim().length > 0, 'The body has exactly one <h1> with text');
        const ps = t.$$('body p').filter((p) => p.textContent.trim().length > 0);
        t.ok(ps.length >= 2, 'There are at least two paragraphs with text (found ' + ps.length + ')');
      },
      try: [
        LAB.code`Delete the <code>&lt;/p&gt;</code> of the first paragraph and run again. The page looks the same: the parser closed it for you when it met the next <code>&lt;p&gt;</code>.`,
        LAB.code`Put an <code>&lt;h1&gt;</code> inside <code>&lt;head&gt;</code>. The parser moves it into the body: content can't live in the head.`,
      ],
      real: LAB.code`
<p>Save the file as <code>index.html</code> and double-click it: the browser opens it straight from disk. For a site with several pages, run a tiny local server so links and fetch work the way they will in production:</p>
<pre><code>npx serve .          # Node
php -S localhost:8000  # PHP
python -m http.server  # Python</code></pre>
<p>In VS Code, type <code>!</code> then <kbd>Tab</kbd> in an empty <code>.html</code> file to get this skeleton. Check your markup with the W3C validator at <code>validator.w3.org</code>.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-text',
      title: 'Text & semantics',
      kind: 'web',
      intro: LAB.code`
<p>Every element you write ends up in <b>two</b> trees. The DOM you already know. From it the browser also builds the <b>accessibility tree</b>: a simplified copy where each node has a <em>role</em>, a <em>name</em> and a few states. Screen readers, voice control and browser "reader mode" read that tree, not your pixels.</p>
<div class="flow"><span>&lt;h2&gt;Method&lt;/h2&gt;</span><span>DOM: HTMLHeadingElement</span><span>a11y tree: heading, level 2, "Method"</span><span>screen reader: "Method, heading level 2"</span></div>
<p>That's why you choose elements for their <b>meaning</b>, not their look (CSS handles looks):</p>
<ul>
<li><b>Headings</b> <code>&lt;h1&gt;</code>…<code>&lt;h6&gt;</code> form the page outline. Screen reader users press <kbd>H</kbd> to jump from heading to heading, like a table of contents. One <code>&lt;h1&gt;</code>, then <code>&lt;h2&gt;</code> for sections, <code>&lt;h3&gt;</code> inside those. Never skip a level because "h4 is the right size".</li>
<li><b>Lists</b>: <code>&lt;ul&gt;</code> (order doesn't matter), <code>&lt;ol&gt;</code> (it does; the browser numbers it). Only <code>&lt;li&gt;</code> may be a direct child. A nested list goes <em>inside</em> an <code>&lt;li&gt;</code>. A reader announces "list, 4 items", so users know what's coming.</li>
<li><code>&lt;strong&gt;</code> = important, <code>&lt;em&gt;</code> = stressed emphasis (changes the meaning of the sentence). <code>&lt;b&gt;</code> and <code>&lt;i&gt;</code> only look bold/italic and carry no meaning.</li>
<li><code>&lt;blockquote&gt;</code> = a quotation from somewhere else. <code>&lt;code&gt;</code> = a piece of computer code; <code>&lt;pre&gt;</code> keeps whitespace and line breaks exactly as typed.</li>
</ul>
<pre><code>&lt;ol&gt;
  &lt;li&gt;Mix the dry ingredients:
    &lt;ul&gt;&lt;li&gt;flour&lt;/li&gt;&lt;li&gt;salt&lt;/li&gt;&lt;/ul&gt;
  &lt;/li&gt;
&lt;/ol&gt;</code></pre>
<div class="note">Why does <code>&lt;h1&gt;</code> look big? Every browser ships a <b>user-agent stylesheet</b> with defaults like <code>h1 { font-size: 2em; font-weight: bold }</code>. Open DevTools, select a heading, and you'll see it listed as "user agent stylesheet". The look is a default; the meaning is the point.</div>
<div class="warn">The parser collapses runs of spaces and newlines into one space when rendering. Typing "- flour" lines with <code>&lt;br&gt;</code> gives text that <em>looks</em> like a list but is announced as one long paragraph.</div>`,
      steps: [
        LAB.code`<p>Replace <code>&lt;div class="big"&gt;Weekend pancakes&lt;/div&gt;</code> with an <code>&lt;h1&gt;</code>.</p>`,
        LAB.code`<p>Turn "Ingredients" into an <code>&lt;h2&gt;</code> and the four "- …" lines into a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> each. Delete the dashes and the <code>&lt;br&gt;</code>s.</p>`,
        LAB.code`<p>Turn "Method" into an <code>&lt;h2&gt;</code> and the steps into an <code>&lt;ol&gt;</code> (remove the typed numbers; the browser counts). Step 2 has two sub-items: put them in a <code>&lt;ul&gt;</code> <b>inside</b> step 2's <code>&lt;li&gt;</code>.</p>`,
        LAB.code`<p>Change the <code>&lt;b&gt;</code> warning to <code>&lt;strong&gt;</code>. Put Grandma's quote in a <code>&lt;blockquote&gt;</code> (the quote text in a <code>&lt;p&gt;</code>; the name can go after it).</p>`,
        LAB.code`<p>"Notes" is an <code>&lt;h4&gt;</code> straight after an <code>&lt;h2&gt;</code>: make it an <code>&lt;h2&gt;</code>. Wrap <code>timer 2m</code> in <code>&lt;code&gt;</code>.</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Weekend pancakes</title>
  </head>
  <body>
    <!-- TODO 1: the page's main heading -->
    <div class="big">Weekend pancakes</div>

    <p>Fluffy pancakes in 20 minutes. <b>Do not overmix the batter.</b></p>

    <!-- TODO 2: section heading + bulleted list -->
    <div>Ingredients</div>
    - 200 g flour<br>
    - 2 eggs<br>
    - 300 ml milk<br>
    - a pinch of salt<br>

    <!-- TODO 3: section heading + numbered list with a nested list -->
    <div>Method</div>
    1. Whisk the eggs and the milk.<br>
    2. Add the dry ingredients:<br>
       - flour<br>
       - salt<br>
    3. Cook on a hot pan, about 1 minute per side.<br>

    <!-- TODO 4: a quotation -->
    "Lumps are fine. Lumps are flavour." - Grandma Rosa

    <!-- TODO 5: fix the heading level, mark up the code -->
    <h4>Notes</h4>
    <p>Our kitchen tablet has a timer: type timer 2m and press Enter.</p>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 1rem auto; line-height: 1.5; }
.big { font-size: 2rem; font-weight: bold; }
blockquote { border-left: 4px solid #f59e0b; margin: 1rem 0; padding: .25rem 1rem; background: #fffbeb; }
code { background: #f1f5f9; padding: 0 .3em; border-radius: 4px; }
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Weekend pancakes</title>
  </head>
  <body>
    <h1>Weekend pancakes</h1>

    <p>Fluffy pancakes in 20 minutes. <strong>Do not overmix the batter.</strong></p>

    <h2>Ingredients</h2>
    <ul>
      <li>200 g flour</li>
      <li>2 eggs</li>
      <li>300 ml milk</li>
      <li>a pinch of salt</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Whisk the eggs and the milk.</li>
      <li>Add the dry ingredients:
        <ul>
          <li>flour</li>
          <li>salt</li>
        </ul>
      </li>
      <li>Cook on a hot pan, about 1 minute per side.</li>
    </ol>

    <blockquote>
      <p>Lumps are fine. Lumps are flavour.</p>
    </blockquote>
    <p>Grandma Rosa</p>

    <h2>Notes</h2>
    <p>Our kitchen tablet has a timer: type <code>timer 2m</code> and press Enter.</p>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 1rem auto; line-height: 1.5; }
.big { font-size: 2rem; font-weight: bold; }
blockquote { border-left: 4px solid #f59e0b; margin: 1rem 0; padding: .25rem 1rem; background: #fffbeb; }
code { background: #f1f5f9; padding: 0 .3em; border-radius: 4px; }
` },
      hints: [
        LAB.code`Headings: <code>&lt;h1&gt;</code> once, then <code>&lt;h2&gt;</code> for Ingredients, Method and Notes. They are siblings in the outline.`,
        LAB.code`The only children a <code>&lt;ul&gt;</code>/<code>&lt;ol&gt;</code> may have are <code>&lt;li&gt;</code>s. A sub-list lives inside an item: <code>&lt;li&gt;Add the dry ingredients: &lt;ul&gt;&lt;li&gt;flour&lt;/li&gt;&lt;li&gt;salt&lt;/li&gt;&lt;/ul&gt;&lt;/li&gt;</code>.`,
        LAB.code`<code>&lt;blockquote&gt;&lt;p&gt;Lumps are fine. Lumps are flavour.&lt;/p&gt;&lt;/blockquote&gt;</code> and <code>type &lt;code&gt;timer 2m&lt;/code&gt; and press Enter</code>.`,
      ],
      tests: async (t) => {
        const h1 = t.$$('h1');
        t.ok(h1.length === 1 && /pancakes/i.test(h1[0].textContent), 'There is exactly one <h1>, "Weekend pancakes" (found ' + h1.length + ')');
        const levels = t.$$('h1, h2, h3, h4, h5, h6').map((h) => +h.tagName[1]);
        const skip = levels.some((l, i) => i > 0 && l > levels[i - 1] + 1);
        t.ok(levels[0] === 1 && levels.filter((l) => l === 2).length >= 3 && !skip, 'Headings go h1, then h2 sections, never skipping a level (order: ' + (levels.map((l) => 'h' + l).join(' ') || 'none') + ')');
        const ul = t.$$('ul').find((u) => !u.closest('ol'));
        const ulItems = ul ? [...ul.children].filter((c) => c.tagName === 'LI') : [];
        t.ok(ulItems.length >= 4 && /flour/.test(ul.textContent) && !/^\s*-/.test(ulItems[0].textContent), 'Ingredients are a <ul> with 4 <li> items, without typed dashes (found ' + ulItems.length + ' items)');
        const ol = t.$('ol');
        const olItems = ol ? [...ol.children].filter((c) => c.tagName === 'LI') : [];
        const nested = t.$('ol > li > ul');
        t.ok(olItems.length === 3 && !/^\s*\d/.test(olItems[0].textContent), 'Method is an <ol> with 3 <li> steps and no typed numbers (found ' + olItems.length + ')');
        t.ok(!!nested && nested.querySelectorAll('li').length === 2, 'Step 2 contains a nested <ul> with flour and salt (ol > li > ul)');
        const strong = t.$('strong');
        t.ok(!!strong && /overmix/.test(strong.textContent) && t.count('b') === 0, 'The warning uses <strong>, and no <b> is left');
        t.ok(/Lumps are fine/.test(t.text('blockquote')) && /timer 2m/.test(t.text('code')), 'The quote is in a <blockquote> and "timer 2m" is in <code>');
      },
      try: [
        LAB.code`Wrap a word in <code>&lt;em&gt;</code> and another in <code>&lt;i&gt;</code>. They look identical. Then right-click one in a normal browser tab, Inspect, and open the <b>Accessibility</b> pane in DevTools to compare their roles.`,
        LAB.code`Add <code>&lt;pre&gt;</code> around a few lines with extra spaces and line breaks. Unlike everywhere else, the whitespace survives.`,
        LAB.code`Put a <code>&lt;p&gt;</code> directly inside the <code>&lt;ul&gt;</code> (not in an <code>&lt;li&gt;</code>). It still renders, but the validator flags it and screen readers miscount the list.`,
      ],
      real: LAB.code`
<p>To see a page's outline, install a "headings map" browser extension, or in Chrome DevTools open <b>Elements → Accessibility</b> and turn on "full-page accessibility tree". Screen readers you can try for free: <b>NVDA</b> (Windows), <b>VoiceOver</b> (macOS/iOS, <kbd>Cmd</kbd>+<kbd>F5</kbd>), <b>TalkBack</b> (Android).</p>
<p>Content often comes from Markdown or a CMS: <code>## Method</code> becomes <code>&lt;h2&gt;</code>, <code>- flour</code> becomes <code>&lt;li&gt;</code>. Same elements, generated for you. Lighthouse (in Chrome DevTools) reports skipped heading levels and lists with invalid children.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-links-images',
      title: 'Links & images',
      kind: 'web',
      intro: LAB.code`
<p>A link is an <code>&lt;a&gt;</code> with an <code>href</code>. When it's clicked, the browser <b>resolves</b> the href against the current page's URL and navigates there. Say the page is <code>https://trail.example/blog/day1.html</code>:</p>
<pre><code>href="https://developer.mozilla.org"  → absolute: used as-is
href="about.html"     → relative: https://trail.example/blog/about.html
href="/about.html"    → root-relative: https://trail.example/about.html
href="#contact"       → fragment: same page, scroll to id="contact"
href="mailto:me@trail.example" → opens the mail app</code></pre>
<p><code>target="_blank"</code> opens a new tab. Add <code>rel="noopener"</code> so the new page can't reach back into yours through <code>window.opener</code> (modern browsers imply it, but say it explicitly), and <code>noreferrer</code> if it shouldn't learn which page sent the visitor.</p>
<p><code>&lt;img&gt;</code> is a void element. The parser creates it immediately, but the image bytes arrive later. Until then the browser doesn't know how big it is, so it reserves 0 px, then <b>reflows</b> the page when the file arrives: text jumps down (this is "layout shift", measured as CLS by Google). With <code>width</code> and <code>height</code> attributes the browser computes the aspect ratio up front and reserves the space.</p>
<div class="flow"><span>parse &lt;img width height&gt;</span><span>reserve 300×200 box</span><span>download</span><span>paint into the box (no jump)</span></div>
<p><code>alt</code> is the image's text alternative. A screen reader reads it, search engines index it, and it shows when the image fails to load. Describe what matters in context; for a purely decorative image use <code>alt=""</code> (empty, but present) so it's skipped.</p>
<p><code>&lt;figure&gt;</code> groups self-contained content (an image, a code sample, a chart) with its <code>&lt;figcaption&gt;</code>; the caption becomes the figure's accessible name.</p>
<div class="note">The preview never navigates away: clicking a normal link writes "Link clicked: …" in the Console tab instead. <code>#fragment</code> links do scroll.</div>`,
      steps: [
        LAB.code`<p>In the <code>&lt;nav&gt;</code>, add a relative link to <code>about.html</code> with the text "About".</p>`,
        LAB.code`<p>Add a link to <code>https://developer.mozilla.org</code> that opens in a new tab: <code>target="_blank"</code> and <code>rel="noopener noreferrer"</code>.</p>`,
        LAB.code`<p>Add a <code>mailto:</code> link to <code>hello@trail.example</code>, and a link with <code>href="#contact"</code> that jumps to the Contact section at the bottom (it already has <code>id="contact"</code>).</p>`,
        LAB.code`<p>On the <code>&lt;img&gt;</code>, add a meaningful <code>alt</code>, plus <code>width="300"</code> and <code>height="200"</code> (its real size).</p>`,
        LAB.code`<p>Wrap the image in a <code>&lt;figure&gt;</code> and add a <code>&lt;figcaption&gt;</code> after it, e.g. "Sunrise above the clouds, 1,993 m".</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Trail notes</title>
  </head>
  <body>
    <h1>Trail notes</h1>
    <nav>
      <!-- TODO: About (relative), MDN (new tab), email (mailto), Contact (#contact) -->
    </nav>

    <h2>Serra da Estrela, day 1</h2>
    <!-- TODO: alt, width, height; wrap in figure + figcaption -->
    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect width='300' height='200' fill='%23bfdbfe'/%3E%3Ccircle cx='230' cy='60' r='28' fill='%23fde047'/%3E%3Cpath d='M0 200 L110 70 L190 150 L240 110 L300 170 L300 200 Z' fill='%233b82f6'/%3E%3C/svg%3E">
    <p>We left the village at 5 a.m. and reached the top just as the sun came up.</p>
    <p>The trail is steep but well marked. Bring water: there is none after the first hour.</p>

    <section id="contact">
      <h2>Contact</h2>
      <p>Questions about the route? Write to me.</p>
    </section>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 1rem auto; line-height: 1.5; }
nav a { margin-right: 1rem; }
img { max-width: 100%; height: auto; display: block; }
figure { margin: 1rem 0; }
figcaption { color: #555; font-size: .9rem; }
#contact { margin-top: 40rem; }
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Trail notes</title>
  </head>
  <body>
    <h1>Trail notes</h1>
    <nav>
      <a href="about.html">About</a>
      <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">MDN</a>
      <a href="mailto:hello@trail.example">Email me</a>
      <a href="#contact">Contact</a>
    </nav>

    <h2>Serra da Estrela, day 1</h2>
    <figure>
      <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect width='300' height='200' fill='%23bfdbfe'/%3E%3Ccircle cx='230' cy='60' r='28' fill='%23fde047'/%3E%3Cpath d='M0 200 L110 70 L190 150 L240 110 L300 170 L300 200 Z' fill='%233b82f6'/%3E%3C/svg%3E"
           alt="Blue mountain ridges under a rising yellow sun"
           width="300" height="200">
      <figcaption>Sunrise above the clouds, 1,993 m</figcaption>
    </figure>
    <p>We left the village at 5 a.m. and reached the top just as the sun came up.</p>
    <p>The trail is steep but well marked. Bring water: there is none after the first hour.</p>

    <section id="contact">
      <h2>Contact</h2>
      <p>Questions about the route? Write to me.</p>
    </section>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 1rem auto; line-height: 1.5; }
nav a { margin-right: 1rem; }
img { max-width: 100%; height: auto; display: block; }
figure { margin: 1rem 0; }
figcaption { color: #555; font-size: .9rem; }
#contact { margin-top: 40rem; }
` },
      hints: [
        LAB.code`A link is <code>&lt;a href="…"&gt;text&lt;/a&gt;</code>. The href decides where; the text is what people (and screen readers) see.`,
        LAB.code`<code>&lt;a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer"&gt;MDN&lt;/a&gt;</code>, <code>&lt;a href="mailto:hello@trail.example"&gt;Email me&lt;/a&gt;</code>, <code>&lt;a href="#contact"&gt;Contact&lt;/a&gt;</code>.`,
        LAB.code`<code>&lt;figure&gt;&lt;img src="…" alt="Blue mountains at sunrise" width="300" height="200"&gt;&lt;figcaption&gt;Sunrise above the clouds&lt;/figcaption&gt;&lt;/figure&gt;</code>`,
      ],
      tests: async (t) => {
        const links = t.$$('a[href]');
        const href = (a) => a.getAttribute('href');
        const about = links.find((a) => href(a) === 'about.html' || href(a) === './about.html');
        t.ok(!!about && about.textContent.trim().length > 0, 'There is a relative link to about.html with text');
        if (about) await t.click(about);
        t.ok(t.logged('Link clicked: '), 'Clicking the About link is a real navigation (the Console logs "Link clicked: …")');
        const ext = links.find((a) => /^https:\/\/developer\.mozilla\.org/.test(href(a)));
        const rel = ext ? (ext.getAttribute('rel') || '').split(/\s+/) : [];
        t.ok(!!ext && ext.target === '_blank' && rel.includes('noopener'), 'The MDN link has target="_blank" and rel containing "noopener"' + (ext ? ' (rel="' + (ext.getAttribute('rel') || '') + '")' : ''));
        t.ok(links.some((a) => /^mailto:hello@trail\.example/.test(href(a))), 'There is a mailto:hello@trail.example link');
        const frag = links.find((a) => href(a) === '#contact');
        t.ok(!!frag && !!t.$('#contact'), 'A link with href="#contact" points at the Contact section');
        const img = t.$('img');
        const w = img && img.getAttribute('width'), h = img && img.getAttribute('height');
        t.ok(!!img && (img.getAttribute('alt') || '').trim().length > 3 && w === '300' && h === '200', 'The image has a descriptive alt, width="300" and height="200" (alt="' + (img && img.getAttribute('alt') || '') + '", width=' + w + ', height=' + h + ')');
        const fig = img && img.closest('figure');
        t.ok(!!fig && !!fig.querySelector('figcaption') && fig.querySelector('figcaption').textContent.trim().length > 0, 'The image is inside a <figure> with a non-empty <figcaption>');
      },
      try: [
        LAB.code`Click the "Contact" link in the preview: it scrolls (the section has a big top margin). Then change the section's id and click again: nothing happens, the fragment must match an id exactly.`,
        LAB.code`Remove <code>width</code>/<code>height</code> and set the <code>src</code> to a slow image in a real page (DevTools → Network → throttling "Slow 3G"). Watch the paragraphs jump when it arrives.`,
        LAB.code`Break the <code>src</code> (delete a character at the start). The browser shows the broken-image icon and your <code>alt</code> text in its place.`,
      ],
      real: LAB.code`
<p>Real sites serve images in several sizes and let the browser choose: <code>&lt;img srcset="photo-600.jpg 600w, photo-1200.jpg 1200w" sizes="(max-width: 600px) 100vw, 600px"&gt;</code>. Add <code>loading="lazy"</code> to images below the fold so they download only when the user scrolls near them, and keep <code>width</code>/<code>height</code> so the CSS <code>height: auto</code> rule can keep the aspect ratio.</p>
<p>Frameworks wrap this: Next.js <code>&lt;Image&gt;</code>, Laravel/Blade with <code>asset('img/photo.jpg')</code> for paths. Check layout shift with Lighthouse ("Cumulative Layout Shift"), and broken links with a link checker such as <code>lychee</code> or the W3C Link Checker.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-layout',
      title: 'Page structure: semantic layout',
      kind: 'web',
      intro: LAB.code`
<p>A <code>&lt;div&gt;</code> means nothing: it's a generic box. Build a whole page from divs ("div soup") and it looks fine, but the accessibility tree is a flat pile of text. HTML has layout elements that carry meaning, and the browser maps them to <b>landmark roles</b>:</p>
<pre><code>&lt;header&gt;   → banner          (site header: logo, title, nav)
&lt;nav&gt;      → navigation      (a block of main links)
&lt;main&gt;     → main            (the unique content of this page; one per page)
&lt;article&gt;  → article         (self-contained: a post, a product card, a comment)
&lt;section&gt;  → a themed part of something, normally with its own heading
&lt;aside&gt;    → complementary   (related but secondary: sidebar, "popular posts")
&lt;footer&gt;   → contentinfo     (copyright, contact, legal links)</code></pre>
<p>Screen readers list landmarks in a menu (NVDA <kbd>D</kbd>, VoiceOver rotor) so a user can jump straight to <em>main</em>, skipping 40 menu links. Browser reader mode and search engines use <code>&lt;article&gt;</code> and <code>&lt;main&gt;</code> to find the real content.</p>
<div class="flow"><span>&lt;div class="nav"&gt;</span><span>role: generic</span><span>invisible to landmark navigation</span></div>
<div class="flow"><span>&lt;nav&gt;</span><span>role: navigation</span><span>"navigation landmark" in the menu</span></div>
<p>The roles depend on context: a <code>&lt;header&gt;</code> directly in <code>&lt;body&gt;</code> is the page banner, but a <code>&lt;header&gt;</code> inside an <code>&lt;article&gt;</code> is just that article's header. Dates get <code>&lt;time datetime="2026-03-02"&gt;</code>: the human text can be anything ("2 March"), the attribute is machine-readable.</p>
<div class="note">These elements have no special look (just <code>display: block</code>). In this lesson, <code>style.css</code> lays out the page with CSS Grid using <b>element selectors</b> (<code>header</code>, <code>main</code>, <code>aside</code>…), so the page snaps into shape as you convert each div.</div>
<div class="warn">Divs are still fine for styling wrappers. The rule: use the meaningful element when one exists, a div when nothing fits.</div>`,
      steps: [
        LAB.code`<p>Change <code>&lt;div class="header"&gt;</code> to <code>&lt;header&gt;</code> and make the site name inside it an <code>&lt;h1&gt;</code>. Change <code>&lt;div class="nav"&gt;</code> to <code>&lt;nav&gt;</code>.</p>`,
        LAB.code`<p>Change <code>&lt;div class="content"&gt;</code> to <code>&lt;main&gt;</code> and <code>&lt;div class="post"&gt;</code> to <code>&lt;article&gt;</code>. The post title becomes an <code>&lt;h2&gt;</code>.</p>`,
        LAB.code`<p>Wrap the publication date in <code>&lt;time datetime="2026-03-02"&gt;</code>.</p>`,
        LAB.code`<p>Each <code>&lt;div class="part"&gt;</code> becomes a <code>&lt;section&gt;</code>, and its title an <code>&lt;h3&gt;</code>.</p>`,
        LAB.code`<p>The sidebar becomes an <code>&lt;aside&gt;</code> (its title an <code>&lt;h2&gt;</code>), and the footer div a <code>&lt;footer&gt;</code>. Keep both outside <code>&lt;main&gt;</code>, directly in the body.</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Daily Byte</title>
  </head>
  <body>
    <!-- TODO: turn this div soup into semantic elements -->
    <div class="header">
      <div class="logo">Daily Byte</div>
      <div class="nav">
        <a href="/">Home</a>
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
      </div>
    </div>

    <div class="content">
      <div class="post">
        <div class="post-title">Why semantic HTML matters</div>
        <p class="meta">Published 2 March 2026</p>
        <div class="part">
          <div class="part-title">Machines read your page</div>
          <p>Screen readers, search engines and reader mode all rely on the structure, not the look.</p>
        </div>
        <div class="part">
          <div class="part-title">It costs nothing</div>
          <p>A nav element is as short to type as a div with a class. You get keyboard shortcuts for free.</p>
        </div>
      </div>
    </div>

    <div class="sidebar">
      <div class="side-title">Popular</div>
      <ul>
        <li><a href="/flexbox">Flexbox in 5 minutes</a></li>
        <li><a href="/forms">Forms that work</a></li>
      </ul>
    </div>

    <div class="footer">© 2026 Daily Byte</div>
  </body>
</html>
`, 'style.css': LAB.code`body {
  font-family: system-ui, sans-serif; margin: 0; line-height: 1.5;
  display: grid; grid-template-columns: 1fr 14rem; gap: 0 1.5rem;
  grid-template-areas: "header header" "main aside" "footer footer";
}
header { grid-area: header; background: #1e293b; color: white; padding: .5rem 1.5rem; display: flex; align-items: center; justify-content: space-between; }
header h1 { margin: 0; font-size: 1.4rem; }
nav a { color: #e2e8f0; margin-left: 1rem; }
main { grid-area: main; padding: 0 1.5rem; }
article h2 { margin-bottom: 0; }
time { color: #64748b; }
aside { grid-area: aside; background: #f1f5f9; padding: .5rem 1rem; }
aside h2 { font-size: 1rem; }
footer { grid-area: footer; border-top: 1px solid #ddd; padding: .5rem 1.5rem; color: #64748b; }
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Daily Byte</title>
  </head>
  <body>
    <header>
      <h1>Daily Byte</h1>
      <nav>
        <a href="/">Home</a>
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
      </nav>
    </header>

    <main>
      <article>
        <h2>Why semantic HTML matters</h2>
        <p class="meta">Published <time datetime="2026-03-02">2 March 2026</time></p>
        <section>
          <h3>Machines read your page</h3>
          <p>Screen readers, search engines and reader mode all rely on the structure, not the look.</p>
        </section>
        <section>
          <h3>It costs nothing</h3>
          <p>A nav element is as short to type as a div with a class. You get keyboard shortcuts for free.</p>
        </section>
      </article>
    </main>

    <aside>
      <h2>Popular</h2>
      <ul>
        <li><a href="/flexbox">Flexbox in 5 minutes</a></li>
        <li><a href="/forms">Forms that work</a></li>
      </ul>
    </aside>

    <footer>© 2026 Daily Byte</footer>
  </body>
</html>
`, 'style.css': LAB.code`body {
  font-family: system-ui, sans-serif; margin: 0; line-height: 1.5;
  display: grid; grid-template-columns: 1fr 14rem; gap: 0 1.5rem;
  grid-template-areas: "header header" "main aside" "footer footer";
}
header { grid-area: header; background: #1e293b; color: white; padding: .5rem 1.5rem; display: flex; align-items: center; justify-content: space-between; }
header h1 { margin: 0; font-size: 1.4rem; }
nav a { color: #e2e8f0; margin-left: 1rem; }
main { grid-area: main; padding: 0 1.5rem; }
article h2 { margin-bottom: 0; }
time { color: #64748b; }
aside { grid-area: aside; background: #f1f5f9; padding: .5rem 1rem; }
aside h2 { font-size: 1rem; }
footer { grid-area: footer; border-top: 1px solid #ddd; padding: .5rem 1.5rem; color: #64748b; }
` },
      hints: [
        LAB.code`Rename the tags, and remember to rename the closing tag too: <code>&lt;div class="header"&gt;…&lt;/div&gt;</code> → <code>&lt;header&gt;…&lt;/header&gt;</code>. You can drop the classes; the CSS targets element names.`,
        LAB.code`Nesting: <code>body &gt; header &gt; nav</code>, <code>body &gt; main &gt; article &gt; section</code>, and <code>aside</code> and <code>footer</code> as siblings of <code>main</code>.`,
        LAB.code`<code>&lt;p class="meta"&gt;Published &lt;time datetime="2026-03-02"&gt;2 March 2026&lt;/time&gt;&lt;/p&gt;</code>`,
      ],
      tests: async (t) => {
        const header = t.$('body > header');
        t.ok(!!header && /Daily Byte/.test((header.querySelector('h1') || {}).textContent || ''), 'The body has a <header> containing <h1>Daily Byte</h1>');
        t.ok(!!t.$('header nav') && t.count('header nav a') === 3, 'The header contains a <nav> with the 3 links (found ' + t.count('nav a') + ')');
        t.ok(t.count('main') === 1 && !!t.$('main > article') && /semantic/i.test(t.text('main article h2')), 'There is one <main> with an <article> whose title is an <h2>');
        const time = t.$('article time');
        t.ok(!!time && time.getAttribute('datetime') === '2026-03-02', 'The date is a <time datetime="2026-03-02"> inside the article');
        const secs = t.$$('article > section').filter((s) => s.querySelector('h3'));
        t.ok(secs.length === 2, 'The article has two <section>s, each with an <h3> (found ' + secs.length + ')');
        const aside = t.$('aside');
        t.ok(!!aside && !aside.closest('main') && !!aside.querySelector('h2, h3') && /Popular/.test(aside.textContent), 'The "Popular" sidebar is an <aside> with a heading, outside <main>');
        t.ok(!!t.$('body > footer') && /2026/.test(t.text('body > footer')), 'The body ends with a <footer>');
      },
      try: [
        LAB.code`Open this page in a real browser tab and run <code>document.querySelectorAll('header, nav, main, aside, footer')</code> in the console. That's (roughly) the landmark list a screen reader user gets.`,
        LAB.code`Move the <code>&lt;aside&gt;</code> inside <code>&lt;main&gt;</code>. The CSS grid still works, but now "complementary" content is part of the main landmark. Move it back.`,
        LAB.code`Add a second <code>&lt;article&gt;</code> to <code>&lt;main&gt;</code>, with its own <code>&lt;header&gt;</code> holding the <code>&lt;h2&gt;</code> and the date. A header inside an article is not a banner landmark.`,
      ],
      real: LAB.code`
<p>Most sites have one layout file that holds the <code>header</code>/<code>nav</code>/<code>main</code>/<code>footer</code> shell and pages fill the inside of <code>&lt;main&gt;</code>: Laravel's <code>resources/views/layouts/app.blade.php</code> with <code>@yield('content')</code> or <code>{{ $slot }}</code>, Next.js <code>app/layout.jsx</code> with <code>{children}</code>.</p>
<p>Add a "skip link" as the first thing in the body, <code>&lt;a href="#main" class="skip"&gt;Skip to content&lt;/a&gt;</code>, visible on focus, so keyboard users can bypass the nav. Check landmarks with the axe DevTools extension or Lighthouse's accessibility audit ("Document has a main landmark").</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-tables',
      title: 'Tables',
      kind: 'web',
      intro: LAB.code`
<p>A table is for <b>tabular data</b>: values that make sense in rows and columns, where each cell is understood through its row and column headers. The structure:</p>
<pre><code>&lt;table&gt;
  &lt;caption&gt;Opening hours&lt;/caption&gt;      ← the table's title (its accessible name)
  &lt;thead&gt;
    &lt;tr&gt;&lt;th scope="col"&gt;Day&lt;/th&gt;&lt;th scope="col"&gt;Opens&lt;/th&gt;…&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Monday&lt;/th&gt;&lt;td&gt;09:00&lt;/td&gt;…&lt;/tr&gt;
  &lt;/tbody&gt;
&lt;/table&gt;</code></pre>
<p><code>&lt;tr&gt;</code> is a row, <code>&lt;td&gt;</code> a data cell, <code>&lt;th&gt;</code> a header cell. <code>scope="col"</code> says "I label this column", <code>scope="row"</code> "I label this row". The browser builds a <b>grid model</b> from that, and a screen reader uses it: when you move to a cell it reads "Saturday, Closes, 14:00", not a lonely "14:00".</p>
<p><code>colspan="2"</code> makes a cell take two columns; <code>rowspan="2"</code> two rows. The browser lays out the grid slot by slot: a spanning cell occupies several slots, so the <b>next rows need fewer cells</b>. Every row must add up to the same number of columns, or you get ragged edges.</p>
<div class="flow"><span>Sunday</span><span>Closed (colspan=2)</span></div>
<div class="note">The parser is strict with tables. If you write <code>&lt;tr&gt;</code> straight in <code>&lt;table&gt;</code>, it inserts a <code>&lt;tbody&gt;</code> for you (look in DevTools). Text or a <code>&lt;div&gt;</code> placed between rows is "foster-parented": moved <em>before</em> the table.</div>
<div class="warn">Don't use tables for page layout (the 1999 technique). A screen reader announces "table, 3 columns" and reads your layout cells as data, and tables can't reflow on phones. Use CSS Grid or Flexbox for layout.</div>`,
      steps: [
        LAB.code`<p>Add <code>&lt;caption&gt;Opening hours&lt;/caption&gt;</code> as the first thing inside <code>&lt;table&gt;</code>.</p>`,
        LAB.code`<p>Put the first row in a <code>&lt;thead&gt;</code> and turn its three cells into <code>&lt;th scope="col"&gt;</code>.</p>`,
        LAB.code`<p>Wrap the other rows in a <code>&lt;tbody&gt;</code>. In each of them, the day name becomes <code>&lt;th scope="row"&gt;</code>.</p>`,
        LAB.code`<p>Sunday has two cells that both say "Closed". Replace them with a single <code>&lt;td colspan="2"&gt;Closed&lt;/td&gt;</code>.</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>The Corner Bakery</title>
  </head>
  <body>
    <h1>The Corner Bakery</h1>
    <table>
      <!-- TODO: caption, thead with th scope="col", tbody with th scope="row", colspan -->
      <tr>
        <td>Day</td>
        <td>Opens</td>
        <td>Closes</td>
      </tr>
      <tr>
        <td>Monday – Friday</td>
        <td>07:00</td>
        <td>19:00</td>
      </tr>
      <tr>
        <td>Saturday</td>
        <td>08:00</td>
        <td>14:00</td>
      </tr>
      <tr>
        <td>Sunday</td>
        <td>Closed</td>
        <td>Closed</td>
      </tr>
    </table>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
table { border-collapse: collapse; min-width: 22rem; }
caption { text-align: left; font-weight: bold; padding-bottom: .4rem; }
th, td { border: 1px solid #cbd5e1; padding: .35rem .7rem; text-align: left; }
thead th { background: #1e293b; color: white; }
tbody th { background: #f1f5f9; }
td[colspan] { text-align: center; color: #b91c1c; }
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>The Corner Bakery</title>
  </head>
  <body>
    <h1>The Corner Bakery</h1>
    <table>
      <caption>Opening hours</caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Opens</th>
          <th scope="col">Closes</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Monday – Friday</th>
          <td>07:00</td>
          <td>19:00</td>
        </tr>
        <tr>
          <th scope="row">Saturday</th>
          <td>08:00</td>
          <td>14:00</td>
        </tr>
        <tr>
          <th scope="row">Sunday</th>
          <td colspan="2">Closed</td>
        </tr>
      </tbody>
    </table>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
table { border-collapse: collapse; min-width: 22rem; }
caption { text-align: left; font-weight: bold; padding-bottom: .4rem; }
th, td { border: 1px solid #cbd5e1; padding: .35rem .7rem; text-align: left; }
thead th { background: #1e293b; color: white; }
tbody th { background: #f1f5f9; }
td[colspan] { text-align: center; color: #b91c1c; }
` },
      hints: [
        LAB.code`The order inside a table is: <code>&lt;caption&gt;</code>, <code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code> (and optionally <code>&lt;tfoot&gt;</code>).`,
        LAB.code`Header row: <code>&lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Day&lt;/th&gt;&lt;th scope="col"&gt;Opens&lt;/th&gt;&lt;th scope="col"&gt;Closes&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;</code>.`,
        LAB.code`Last row: <code>&lt;tr&gt;&lt;th scope="row"&gt;Sunday&lt;/th&gt;&lt;td colspan="2"&gt;Closed&lt;/td&gt;&lt;/tr&gt;</code>. Only one data cell, because it spans two columns.`,
      ],
      tests: async (t) => {
        const cap = t.$('table > caption');
        t.ok(!!cap && /opening hours/i.test(cap.textContent), 'The table has a <caption> "Opening hours"');
        const ths = t.$$('table > thead > tr > th');
        t.ok(ths.length === 3 && ths.every((th) => th.getAttribute('scope') === 'col') && t.count('thead td') === 0, 'The <thead> row has 3 <th scope="col"> and no <td> (found ' + ths.length + ' th)');
        const rows = t.$$('table > tbody > tr');
        const rowHeads = rows.filter((r) => r.cells[0] && r.cells[0].tagName === 'TH' && r.cells[0].getAttribute('scope') === 'row');
        t.ok(rows.length === 3 && rowHeads.length === 3, 'The <tbody> has 3 rows, each starting with <th scope="row"> (' + rowHeads.length + ' of ' + rows.length + ')');
        const span = t.$('tbody td[colspan="2"]');
        t.ok(!!span && /closed/i.test(span.textContent) && t.$$('td').filter((td) => /closed/i.test(td.textContent)).length === 1, 'Sunday has one <td colspan="2">Closed</td> (not two cells)');
        const widths = t.$$('table tr').map((r) => [...r.cells].reduce((n, c) => n + c.colSpan, 0));
        t.ok(widths.length >= 4 && widths.every((w) => w === 3), 'Every row adds up to 3 columns (row widths: ' + widths.join(', ') + ')');
        const sun = rows.find((r) => /Sunday/.test(r.textContent));
        t.ok(!!sun && sun.cells.length === 2, 'The Sunday row has exactly 2 cells: its header and the spanning cell');
      },
      try: [
        LAB.code`Change <code>colspan="2"</code> to <code>colspan="3"</code>. The row now overflows: the browser adds a phantom fourth column.`,
        LAB.code`Add a "Note" column whose first data cell has <code>rowspan="2"</code> ("Fresh bread at 8"). Then remove one cell from the next row: with rowspan, the slot below is already taken.`,
        LAB.code`Delete the <code>&lt;tbody&gt;</code> tags, open a real browser's DevTools on the page, and look at the Elements panel: the parser put a <code>&lt;tbody&gt;</code> back.`,
      ],
      real: LAB.code`
<p>Data tables usually come from a loop over database rows: <code>@foreach ($hours as $h) &lt;tr&gt;…&lt;/tr&gt; @endforeach</code> in Blade, <code>{hours.map(h =&gt; &lt;tr key={h.day}&gt;…&lt;/tr&gt;)}</code> in React. Keep the semantic structure; style with CSS (<code>border-collapse</code>, <code>:nth-child(even)</code> for zebra stripes).</p>
<p>On small screens wrap the table in <code>&lt;div style="overflow-x: auto"&gt;</code> so it scrolls sideways instead of breaking the layout. For sorting/filtering, libraries such as DataTables or TanStack Table enhance a real <code>&lt;table&gt;</code>; avoid grids built from divs unless they add the ARIA grid roles.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-forms',
      title: 'Forms: what the browser sends',
      kind: 'web',
      intro: LAB.code`
<p>A form is a request builder. When it's submitted, the browser walks its controls in document order and builds a list of <b>name=value</b> pairs (the "form data set"), then sends it to <code>action</code> using <code>method</code>:</p>
<div class="flow"><span>submit</span><span>collect controls with a name</span><span>encode name=value&amp;…</span><span>GET: add to URL / POST: request body</span></div>
<pre><code>&lt;form action="/search" method="get"&gt;
  &lt;label for="q"&gt;Search&lt;/label&gt;
  &lt;input id="q" name="q" type="text"&gt;
  &lt;button&gt;Search&lt;/button&gt;
&lt;/form&gt;
→ GET /search?q=html+basics</code></pre>
<p>Key rules of that collection step:</p>
<ul>
<li><b>No <code>name</code>, not sent.</b> The <code>id</code> is for the page (labels, CSS, JS); the <code>name</code> is the key the server receives.</li>
<li>A <b>checkbox</b> is sent only when ticked, with its <code>value</code> (default <code>"on"</code>). Unticked: nothing at all.</li>
<li><b>Radios</b> with the same <code>name</code> form one group: ticking one unticks the others, and only the checked one's value is sent.</li>
<li>Values are <b>URL-encoded</b>: a space becomes <code>+</code>, <code>@</code> becomes <code>%40</code>.</li>
<li><b>GET</b> puts the data in the URL (bookmarkable, shareable, for searches and filters). <b>POST</b> puts it in the request body (for logins and anything that changes data; it isn't in the URL or history).</li>
</ul>
<p>The <code>type</code> of an input picks the widget and the mobile keyboard: <code>email</code>, <code>number</code> (spinner, numeric keypad), <code>date</code> (calendar; the value is always <code>YYYY-MM-DD</code>), <code>password</code> (masked). The value sent is still just text.</p>
<p>A <code>&lt;label for="id"&gt;</code> is linked to the input with that id: clicking the label focuses/ticks the input, and the label text becomes the input's <b>accessible name</b> ("Search, edit text"). Wrapping works too: <code>&lt;label&gt;&lt;input type="checkbox"&gt; Free only&lt;/label&gt;</code>.</p>
<div class="note">In the lab, a submit doesn't leave the page: the Console tab shows "Form submitted: GET /search?q=…", exactly what the browser would send.</div>`,
      steps: [
        LAB.code`<p>Give <code>&lt;form id="search"&gt;</code> <code>action="/search"</code> and <code>method="get"</code>.</p>`,
        LAB.code`<p>Give every control in it a <code>name</code>: <code>q</code>, <code>max_price</code>, <code>from</code>, <code>level</code> (<b>both</b> radios) and <code>free</code>. Make <code>#max-price</code> <code>type="number"</code> and <code>#from</code> <code>type="date"</code>.</p>`,
        LAB.code`<p>Turn the loose texts into labels: <code>&lt;label for="q"&gt;Search&lt;/label&gt;</code>, and the same for Max price and Starting after. For the radios and the checkbox, wrap input and text: <code>&lt;label&gt;&lt;input …&gt; Beginner&lt;/label&gt;</code>.</p>`,
        LAB.code`<p>The login form: <code>method="post"</code>; <code>#email</code> gets <code>type="email" name="email"</code>, <code>#password</code> gets <code>type="password" name="password"</code>, and both get a <code>&lt;label for&gt;</code>.</p>`,
        LAB.code`<p>Run, fill in the search form in the preview and press Search. Read the Console tab: that's the URL the server would get. Try ticking and unticking the checkbox.</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Course finder</title>
  </head>
  <body>
    <h1>Course finder</h1>

    <!-- TODO: action, method, names, types, labels -->
    <form id="search">
      <p>Search <input id="q" type="text"></p>
      <p>Max price <input id="max-price" type="text"></p>
      <p>Starting after <input id="from" type="text"></p>
      <p>Level:
        <input type="radio" id="lvl-beginner" value="beginner"> Beginner
        <input type="radio" id="lvl-advanced" value="advanced"> Advanced
      </p>
      <p><input type="checkbox" id="free" value="yes"> Free courses only</p>
      <button>Search</button>
    </form>

    <h2>Log in</h2>
    <!-- TODO: method, types, names, labels -->
    <form id="login" action="/login">
      <p>Email <input id="email"></p>
      <p>Password <input id="password"></p>
      <button>Log in</button>
    </form>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
form { border: 1px solid #cbd5e1; border-radius: 8px; padding: .5rem 1rem; max-width: 24rem; }
label { margin-right: .5rem; }
input, button { font: inherit; }
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Course finder</title>
  </head>
  <body>
    <h1>Course finder</h1>

    <form id="search" action="/search" method="get">
      <p><label for="q">Search</label> <input id="q" name="q" type="text"></p>
      <p><label for="max-price">Max price</label> <input id="max-price" name="max_price" type="number"></p>
      <p><label for="from">Starting after</label> <input id="from" name="from" type="date"></p>
      <p>Level:
        <label><input type="radio" id="lvl-beginner" name="level" value="beginner"> Beginner</label>
        <label><input type="radio" id="lvl-advanced" name="level" value="advanced"> Advanced</label>
      </p>
      <p><label><input type="checkbox" id="free" name="free" value="yes"> Free courses only</label></p>
      <button>Search</button>
    </form>

    <h2>Log in</h2>
    <form id="login" action="/login" method="post">
      <p><label for="email">Email</label> <input id="email" name="email" type="email"></p>
      <p><label for="password">Password</label> <input id="password" name="password" type="password"></p>
      <button>Log in</button>
    </form>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
form { border: 1px solid #cbd5e1; border-radius: 8px; padding: .5rem 1rem; max-width: 24rem; }
label { margin-right: .5rem; }
input, button { font: inherit; }
` },
      hints: [
        LAB.code`<code>name</code> is what the server sees, <code>id</code> is what <code>&lt;label for&gt;</code> points at. They can differ: <code>&lt;input id="max-price" name="max_price"&gt;</code>.`,
        LAB.code`Both radios need the <b>same</b> name: <code>name="level"</code>. That's what makes them one group.`,
        LAB.code`<code>&lt;p&gt;&lt;label for="q"&gt;Search&lt;/label&gt; &lt;input id="q" name="q" type="text"&gt;&lt;/p&gt;</code> and <code>&lt;label&gt;&lt;input type="radio" id="lvl-beginner" name="level" value="beginner"&gt; Beginner&lt;/label&gt;</code>.`,
      ],
      tests: async (t) => {
        const qs = (s) => s.data.map(([k, v]) => k + '=' + v).join('&');
        const f = t.$('#search');
        t.ok(!!f && f.getAttribute('action') === '/search' && f.method === 'get', 'The search form has action="/search" and method="get" (action="' + (f && f.getAttribute('action')) + '")');
        const types = { 'max-price': 'number', from: 'date', email: 'email', password: 'password' };
        const wrong = Object.keys(types).filter((id) => !t.$('#' + id) || t.$('#' + id).type !== types[id]);
        t.ok(wrong.length === 0, 'Inputs have the right types: max-price number, from date, email email, password password' + (wrong.length ? ' (wrong: ' + wrong.join(', ') + ')' : ''));
        const unlabelled = t.$$('input').filter((i) => !i.labels || i.labels.length === 0 || !i.labels[0].textContent.trim()).map((i) => '#' + i.id);
        t.ok(unlabelled.length === 0, 'Every input has a <label>' + (unlabelled.length ? ' (missing: ' + unlabelled.join(', ') + ')' : ''));
        await t.tick('#lvl-beginner');
        await t.tick('#lvl-advanced');
        t.ok(t.$('#lvl-advanced').checked && !t.$('#lvl-beginner').checked, 'The two level radios form one group: ticking Advanced unticks Beginner');
        await t.type('#q', 'html basics');
        await t.type('#max-price', '50');
        await t.type('#from', '2026-09-01');
        await t.tick('#free');
        const before = t.submits.length;
        await t.submit('#search');
        const s = t.submits[before];
        const data = s ? qs(s) : '';
        t.ok(!!s && s.method === 'GET' && s.action === '/search' && data === 'q=html basics&max_price=50&from=2026-09-01&level=advanced&free=yes', 'Submitting sends GET /search with q, max_price, from, level=advanced, free=yes (sent: ' + (s ? s.method + ' ' + s.action + ' ' + data : 'nothing') + ')');
        await t.type('#email', 'ana@example.test');
        await t.type('#password', 'secret123');
        const n = t.submits.length;
        await t.submit('#login');
        const l = t.submits[n];
        t.ok(!!l && l.method === 'POST' && l.action === '/login' && qs(l) === 'email=ana@example.test&password=secret123', 'The login form sends POST /login with email and password in the body (sent: ' + (l ? l.method + ' ' + l.action + ' ' + qs(l) : 'nothing') + ')');
      },
      try: [
        LAB.code`Remove <code>name="free"</code> from the checkbox and submit with it ticked. It disappears from the request: no name, no data.`,
        LAB.code`Remove the <code>value</code> attribute from the checkbox. Ticked, it now sends <code>free=on</code>.`,
        LAB.code`Click the word "Beginner" instead of the radio button. Because the label wraps the input, the click goes to the input. Then try clicking "Search" (the label) to focus the text box.`,
      ],
      real: LAB.code`
<p>On the server the pairs arrive ready to use: PHP's <code>$_GET['q']</code> / <code>$_POST['email']</code>, Laravel's <code>$request-&gt;input('q')</code>, Express's <code>req.query.q</code>. In Laravel every POST form also needs <code>@csrf</code> (a hidden <code>_token</code> input) to prove it came from your own site, and <code>@method('PUT')</code> for updates, because HTML forms only know GET and POST.</p>
<p>To upload files use <code>&lt;input type="file" name="avatar"&gt;</code> with <code>method="post" enctype="multipart/form-data"</code>. In DevTools → Network, click the request and open the <b>Payload</b> tab to see exactly what a form sent.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-validation',
      title: 'Forms: validation and controls',
      kind: 'web',
      intro: LAB.code`
<p>Before sending, the browser runs <b>constraint validation</b>. Each control has a <code>validity</code> object with one flag per rule, computed from its attributes:</p>
<pre><code>required          → validity.valueMissing
type="email"      → validity.typeMismatch   ("nope" isn't an email)
pattern="[a-z]+"  → validity.patternMismatch (must match the WHOLE value)
min / max         → validity.rangeUnderflow / rangeOverflow
minlength         → validity.tooShort        (only for text the USER typed)</code></pre>
<p>If any flag is true, <code>validity.valid</code> is false and the element matches the CSS <code>:invalid</code> pseudo-class. On submit:</p>
<div class="flow"><span>click submit</span><span>form.checkValidity()</span><span>invalid? fire "invalid", show bubble, focus first bad field, STOP</span><span>valid? build form data, send</span></div>
<p>You can call it yourself: <code>form.checkValidity()</code> returns true/false silently, <code>form.reportValidity()</code> also shows the bubbles, and <code>input.setCustomValidity('msg')</code> makes a field invalid with your own message.</p>
<p>More controls:</p>
<ul>
<li><code>&lt;select name="plan"&gt;&lt;option value="free"&gt;Free&lt;/option&gt;…&lt;/select&gt;</code>: sends the selected option's <code>value</code>, not its text.</li>
<li><code>&lt;textarea name="bio"&gt;&lt;/textarea&gt;</code>: multi-line text. Its content is its default value, so there's no <code>value</code> attribute.</li>
<li><code>&lt;fieldset&gt;</code> + <code>&lt;legend&gt;</code>: groups related fields; the legend is the group's name ("Account, group").</li>
</ul>
<p><b>Buttons</b>: a <code>&lt;button&gt;</code> inside a form is <code>type="submit"</code> <em>by default</em>. <code>type="button"</code> does nothing on its own (for your JavaScript), and <code>type="reset"</code> restores every field to its initial value.</p>
<div class="warn">Client-side validation is for the user's comfort. Anyone can skip it (DevTools, curl), so the server must validate everything again.</div>`,
      steps: [
        LAB.code`<p><code>#username</code>: add <code>required</code> and <code>pattern="[a-z0-9]{3,16}"</code> (3 to 16 lowercase letters or digits). <code>#email</code>: <code>type="email"</code> and <code>required</code>. <code>#age</code>: <code>min="13"</code> and <code>max="120"</code>.</p>`,
        LAB.code`<p>Replace the <code>#plan</code> input with a <code>&lt;select id="plan" name="plan"&gt;</code> with two options: <code>free</code> ("Free") and <code>pro</code> ("Pro, 5 €/month"). Replace the <code>#bio</code> input with a <code>&lt;textarea id="bio" name="bio"&gt;&lt;/textarea&gt;</code>.</p>`,
        LAB.code`<p>Wrap username, email and age in <code>&lt;fieldset&gt;&lt;legend&gt;Account&lt;/legend&gt;…&lt;/fieldset&gt;</code>, and plan and bio in a second fieldset with legend "Profile".</p>`,
        LAB.code`<p>Fix the buttons: <code>#preview</code> must be <code>type="button"</code> (it only runs the check in <code>script.js</code>), <code>#clear</code> must be <code>type="reset"</code>.</p>`,
        LAB.code`<p>Run, type "Ana!" as username and press <b>Check</b>, then <b>Create account</b>. Fields turn red via <code>:invalid</code> in <code>style.css</code>.</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Sign up</title>
  </head>
  <body>
    <h1>Create an account</h1>
    <form id="register" action="/register" method="post">
      <!-- TODO: fieldset "Account" -->
      <p><label for="username">Username</label>
        <input id="username" name="username">
        <small>3–16 lowercase letters or digits</small></p>
      <p><label for="email">Email</label>
        <input id="email" name="email"></p>
      <p><label for="age">Age</label>
        <input id="age" name="age" type="number"></p>

      <!-- TODO: fieldset "Profile", a select and a textarea -->
      <p><label for="plan">Plan</label>
        <input id="plan" name="plan"></p>
      <p><label for="bio">About you</label>
        <input id="bio" name="bio"></p>

      <p><output id="status"></output></p>
      <!-- TODO: button types -->
      <button id="preview">Check</button>
      <button id="clear">Clear</button>
      <button id="send" type="submit">Create account</button>
    </form>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
form { max-width: 26rem; }
fieldset { border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 1rem; }
legend { font-weight: bold; padding: 0 .3rem; }
label { display: block; font-weight: 500; }
input, select, textarea, button { font: inherit; }
textarea { width: 100%; min-height: 4rem; }
input:invalid, select:invalid, textarea:invalid { border: 2px solid #dc2626; }
input:valid { border: 2px solid #16a34a; }
small { color: #64748b; }
` , 'script.js': LAB.code`// The Check button asks the browser to validate without submitting.
const form = document.getElementById('register');
const status = document.getElementById('status');

document.getElementById('preview').addEventListener('click', () => {
  const ok = form.checkValidity();
  status.textContent = ok ? 'Looks good' : 'Fix the highlighted fields';
  if (!ok) form.reportValidity();
});
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Sign up</title>
  </head>
  <body>
    <h1>Create an account</h1>
    <form id="register" action="/register" method="post">
      <fieldset>
        <legend>Account</legend>
        <p><label for="username">Username</label>
          <input id="username" name="username" required pattern="[a-z0-9]{3,16}">
          <small>3–16 lowercase letters or digits</small></p>
        <p><label for="email">Email</label>
          <input id="email" name="email" type="email" required></p>
        <p><label for="age">Age</label>
          <input id="age" name="age" type="number" min="13" max="120"></p>
      </fieldset>

      <fieldset>
        <legend>Profile</legend>
        <p><label for="plan">Plan</label>
          <select id="plan" name="plan">
            <option value="free">Free</option>
            <option value="pro">Pro, 5 €/month</option>
          </select></p>
        <p><label for="bio">About you</label>
          <textarea id="bio" name="bio"></textarea></p>
      </fieldset>

      <p><output id="status"></output></p>
      <button id="preview" type="button">Check</button>
      <button id="clear" type="reset">Clear</button>
      <button id="send" type="submit">Create account</button>
    </form>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 1.5rem; }
form { max-width: 26rem; }
fieldset { border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 1rem; }
legend { font-weight: bold; padding: 0 .3rem; }
label { display: block; font-weight: 500; }
input, select, textarea, button { font: inherit; }
textarea { width: 100%; min-height: 4rem; }
input:invalid, select:invalid, textarea:invalid { border: 2px solid #dc2626; }
input:valid { border: 2px solid #16a34a; }
small { color: #64748b; }
` , 'script.js': LAB.code`// The Check button asks the browser to validate without submitting.
const form = document.getElementById('register');
const status = document.getElementById('status');

document.getElementById('preview').addEventListener('click', () => {
  const ok = form.checkValidity();
  status.textContent = ok ? 'Looks good' : 'Fix the highlighted fields';
  if (!ok) form.reportValidity();
});
` },
      hints: [
        LAB.code`Validation attributes go on the inputs: <code>&lt;input id="username" name="username" required pattern="[a-z0-9]{3,16}"&gt;</code>. A pattern is matched against the whole value, as if wrapped in <code>^(?:…)$</code>.`,
        LAB.code`Without a <code>type</code>, a <code>&lt;button&gt;</code> in a form submits it. That's why "Check" currently sends the form.`,
        LAB.code`<code>&lt;select id="plan" name="plan"&gt;&lt;option value="free"&gt;Free&lt;/option&gt;&lt;option value="pro"&gt;Pro&lt;/option&gt;&lt;/select&gt;</code>; fieldsets: <code>&lt;fieldset&gt;&lt;legend&gt;Account&lt;/legend&gt; …three fields… &lt;/fieldset&gt;</code>.`,
      ],
      tests: async (t) => {
        const form = t.$('#register');
        const v = (sel, val) => { const e = t.$(sel); e.value = val; return e.validity; };
        await t.submit('#register');
        t.ok(t.submits.length === 0 && !form.checkValidity() && t.$('#username').matches(':invalid') && t.$('#email').matches(':invalid'), 'An empty form is not sent: username and email are required (and match :invalid)');
        const short = v('#username', 'ab').valid, caps = v('#username', 'Ana!').valid, good = v('#username', 'ana99').valid;
        t.ok(!short && !caps && good, 'Username: "ab" and "Ana!" are invalid, "ana99" is valid (got ' + [short, caps, good].join(', ') + ')');
        const bad = v('#email', 'nope'), badMis = bad.typeMismatch;
        const okEmail = v('#email', 'ana@example.test').valid;
        t.ok(badMis && okEmail, 'Email: "nope" is a typeMismatch, "ana@example.test" is valid');
        const low = v('#age', '10').rangeUnderflow, high = v('#age', '200').rangeOverflow, okAge = v('#age', '30').valid;
        t.ok(low && high && okAge, 'Age: 10 is below min 13, 200 is above max 120, 30 is valid');
        const plan = t.$('#plan'), bio = t.$('#bio');
        t.ok(!!plan && plan.tagName === 'SELECT' && [...plan.options].map((o) => o.value).join(',') === 'free,pro' && !!bio && bio.tagName === 'TEXTAREA', 'Plan is a <select> with options free and pro, bio is a <textarea>');
        const sets = t.$$('form fieldset').filter((f) => f.firstElementChild && f.firstElementChild.tagName === 'LEGEND');
        t.ok(sets.length === 2 && /account/i.test(sets[0].textContent) && !!sets[0].querySelector('#username') && !!sets[1].querySelector('#plan'), 'Two fieldsets with legends: Account (username, email, age) and Profile (plan, bio)');
        await t.type('#username', 'ana99');
        await t.type('#email', 'ana@example.test');
        await t.type('#age', '30');
        await t.select('#plan', 'pro');
        await t.type('#bio', 'Hi!');
        await t.click('#preview');
        const afterCheck = t.submits.length;
        const statusText = t.text('#status');
        await t.submit('#register');
        const s = t.submits[t.submits.length - 1];
        const sent = s ? s.data.map(([k, val]) => k + '=' + val).join('&') : '';
        t.ok(afterCheck === 0 && statusText === 'Looks good' && t.$('#clear').type === 'reset' && !!s && s.method === 'POST' && sent === 'username=ana99&email=ana@example.test&age=30&plan=pro&bio=Hi!', 'Check only validates (no submit), Clear is a reset button, and a valid form sends POST /register (Check caused ' + afterCheck + ' submits; sent: ' + (sent || 'nothing') + ')');
      },
      try: [
        LAB.code`In <code>script.js</code>, before <code>checkValidity()</code>, add <code>document.getElementById('username').setCustomValidity(document.getElementById('username').value === 'admin' ? 'That name is taken' : '');</code> and try "admin".`,
        LAB.code`Add <code>novalidate</code> to the <code>&lt;form&gt;</code>. Create account now sends anything: that's what an attacker can do too, so the server must validate.`,
        LAB.code`Add <code>minlength="3"</code> to the bio, type one letter and submit. Then in the Console set <code>document.getElementById('bio').value = 'a'</code> and call <code>checkValidity()</code>: it's true, because minlength only checks what the user typed.`,
      ],
      real: LAB.code`
<p>Use both layers: HTML attributes for instant feedback, server validation for truth. In Laravel: <code>$request-&gt;validate(['username' =&gt; 'required|regex:/^[a-z0-9]{3,16}$/', 'email' =&gt; 'required|email', 'age' =&gt; 'integer|min:13|max:120'])</code>, then show <code>@error('email') {{ $message }} @enderror</code> next to the field and refill it with <code>old('email')</code>.</p>
<p>The default bubbles can't be styled. Many design systems call <code>reportValidity()</code> themselves, or listen for the <code>invalid</code> event and render their own message, and style with <code>:user-invalid</code> (only after the user has interacted) instead of <code>:invalid</code> so fields don't start red.</p>`,
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'html-a11y',
      title: 'Accessibility & meta: fix this page',
      kind: 'web',
      intro: LAB.code`
<p>Assistive technology (screen readers, switch devices, voice control) doesn't see pixels. It asks the browser's <b>accessibility tree</b> for each focusable or meaningful node's <b>role</b>, <b>name</b> and <b>state</b>. The name is computed in a fixed order:</p>
<pre><code>aria-labelledby → aria-label → &lt;label&gt; / alt / &lt;caption&gt; → text content → title</code></pre>
<p>So <code>&lt;button&gt;×&lt;/button&gt;</code> is announced "times, button". Add <code>aria-label="Close banner"</code> and it becomes "Close banner, button". An <code>&lt;img&gt;</code> without <code>alt</code> is read as its file name; with <code>alt=""</code> it's skipped (decorative).</p>
<p><b>Native elements come with behaviour for free.</b> A <code>&lt;button&gt;</code> is in the Tab order, activates on <kbd>Enter</kbd> and <kbd>Space</kbd>, and has the role "button". A <code>&lt;div onclick&gt;</code> has none of that: mouse users can click it, keyboard and screen-reader users can't even find it.</p>
<div class="flow"><span>&lt;div class="btn"&gt;</span><span>role: generic, not focusable, no Enter</span></div>
<div class="flow"><span>&lt;button&gt;</span><span>role: button, focusable, Enter/Space click</span></div>
<p><b>Focus order</b> follows the DOM order. <code>tabindex="0"</code> adds an element to that natural order; <code>tabindex="-1"</code> makes it focusable by script only; a <b>positive</b> tabindex (1, 2, 5…) jumps the queue and breaks the expected order. Avoid it.</p>
<p>The <code>&lt;head&gt;</code> matters too:</p>
<ul>
<li><code>&lt;html lang="en"&gt;</code> picks the screen reader's voice and pronunciation, and enables translation and hyphenation.</li>
<li><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>: without it a phone renders the page at ~980 px wide and shrinks it, so text is tiny.</li>
<li><code>&lt;meta name="description" content="…"&gt;</code>: the snippet search engines show under your title.</li>
</ul>
<div class="note">The first rule of ARIA: if a native element does the job, use it. ARIA only changes what is <em>announced</em>, never behaviour. <code>role="button"</code> on a div still doesn't respond to Enter.</div>`,
      steps: [
        LAB.code`<p>In the head: add <code>lang="en"</code> to <code>&lt;html&gt;</code>, a viewport meta (<code>width=device-width, initial-scale=1</code>) and a <code>&lt;meta name="description"&gt;</code> with a short sentence.</p>`,
        LAB.code`<p>Images: give <code>#logo</code> an <code>alt</code> that says what it is ("Green Fox"), and the decorative <code>.divider</code> image an empty <code>alt=""</code>.</p>`,
        LAB.code`<p>The <code>#close-banner</code> button only shows "×": give it <code>aria-label="Close banner"</code>.</p>`,
        LAB.code`<p>Headings jump from <code>&lt;h1&gt;</code> to <code>&lt;h4&gt;</code>: make both <code>&lt;h4&gt;</code>s <code>&lt;h2&gt;</code>s.</p>`,
        LAB.code`<p>The email field has a <code>&lt;p&gt;</code> instead of a label: use <code>&lt;label for="email"&gt;</code>. Remove every <code>tabindex</code>. Replace <code>&lt;div id="subscribe" class="btn"&gt;</code> with <code>&lt;button id="subscribe" type="button"&gt;</code> (keep the id, <code>script.js</code> uses it).</p>`,
      ],
      starter: { 'index.html': LAB.code`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Green Fox newsletter</title>
    <!-- TODO: lang, viewport, description -->
  </head>
  <body>
    <div id="banner">New: weekly CSS tips! <button id="close-banner">×</button></div>
    <header>
      <img id="logo" width="64" height="64" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%2316a34a'/%3E%3Cpath d='M16 20 L26 34 L32 26 L38 34 L48 20 L44 44 L20 44 Z' fill='white'/%3E%3C/svg%3E">
    </header>
    <main>
      <h1>The Green Fox newsletter</h1>
      <h4>What you get</h4>
      <ul>
        <li>One practical web tip every Tuesday</li>
        <li>No tracking, unsubscribe in one click</li>
      </ul>
      <img class="divider" width="400" height="8" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='8'%3E%3Crect width='400' height='8' rx='4' fill='%23bbf7d0'/%3E%3C/svg%3E">
      <h4>Join</h4>
      <p>Email</p>
      <input id="email" name="email" type="email" tabindex="3">
      <div id="subscribe" class="btn" tabindex="5">Subscribe</div>
      <p id="thanks" hidden>Thanks! Check your inbox.</p>
    </main>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 0; }
#banner { background: #fef3c7; padding: .4rem 1rem; display: flex; justify-content: space-between; }
#banner button { border: 0; background: none; font-size: 1.2rem; cursor: pointer; }
header { padding: .5rem 1rem; }
main { padding: 0 1rem 1rem; max-width: 30rem; }
.btn, #subscribe { display: inline-block; background: #16a34a; color: white; padding: .4rem 1rem; border: 0; border-radius: 6px; font: inherit; cursor: pointer; }
:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
` , 'script.js': LAB.code`document.getElementById('close-banner').addEventListener('click', () => {
  document.getElementById('banner').hidden = true;
});
document.getElementById('subscribe').addEventListener('click', () => {
  document.getElementById('thanks').hidden = false;
});
` },
      solution: { 'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="A free weekly newsletter with one practical web development tip.">
    <title>Green Fox newsletter</title>
  </head>
  <body>
    <div id="banner">New: weekly CSS tips! <button id="close-banner" aria-label="Close banner">×</button></div>
    <header>
      <img id="logo" alt="Green Fox" width="64" height="64" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%2316a34a'/%3E%3Cpath d='M16 20 L26 34 L32 26 L38 34 L48 20 L44 44 L20 44 Z' fill='white'/%3E%3C/svg%3E">
    </header>
    <main>
      <h1>The Green Fox newsletter</h1>
      <h2>What you get</h2>
      <ul>
        <li>One practical web tip every Tuesday</li>
        <li>No tracking, unsubscribe in one click</li>
      </ul>
      <img class="divider" alt="" width="400" height="8" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='8'%3E%3Crect width='400' height='8' rx='4' fill='%23bbf7d0'/%3E%3C/svg%3E">
      <h2>Join</h2>
      <label for="email">Email</label>
      <input id="email" name="email" type="email">
      <button id="subscribe" type="button">Subscribe</button>
      <p id="thanks" hidden>Thanks! Check your inbox.</p>
    </main>
  </body>
</html>
`, 'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 0; }
#banner { background: #fef3c7; padding: .4rem 1rem; display: flex; justify-content: space-between; }
#banner button { border: 0; background: none; font-size: 1.2rem; cursor: pointer; }
header { padding: .5rem 1rem; }
main { padding: 0 1rem 1rem; max-width: 30rem; }
.btn, #subscribe { display: inline-block; background: #16a34a; color: white; padding: .4rem 1rem; border: 0; border-radius: 6px; font: inherit; cursor: pointer; }
:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
` , 'script.js': LAB.code`document.getElementById('close-banner').addEventListener('click', () => {
  document.getElementById('banner').hidden = true;
});
document.getElementById('subscribe').addEventListener('click', () => {
  document.getElementById('thanks').hidden = false;
});
` },
      hints: [
        LAB.code`Head: <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> and <code>&lt;meta name="description" content="A free weekly web tip."&gt;</code>.`,
        LAB.code`Meaningful image → describe it (<code>alt="Green Fox"</code>). Decoration → <code>alt=""</code>. Leaving <code>alt</code> out entirely is the one wrong answer.`,
        LAB.code`<code>&lt;button id="close-banner" aria-label="Close banner"&gt;×&lt;/button&gt;</code>, <code>&lt;label for="email"&gt;Email&lt;/label&gt;</code>, <code>&lt;button id="subscribe" type="button"&gt;Subscribe&lt;/button&gt;</code>.`,
      ],
      tests: async (t) => {
        const html = t.doc.documentElement;
        const desc = t.$('meta[name="description"]');
        t.ok(!!html.getAttribute('lang') && !!desc && (desc.getAttribute('content') || '').trim().length > 10, 'The <html> has a lang and there is a meta description (lang="' + (html.getAttribute('lang') || '') + '")');
        const vp = t.$('meta[name="viewport"]');
        t.ok(!!vp && /width\s*=\s*device-width/.test(vp.getAttribute('content') || ''), 'There is a viewport meta with width=device-width');
        const logoAlt = t.attr('#logo', 'alt'), divAlt = t.attr('img.divider', 'alt');
        t.ok(t.$$('img').every((i) => i.hasAttribute('alt')) && /fox/i.test(logoAlt || '') && divAlt === '', 'Every image has alt: the logo is described ("' + (logoAlt || '') + '"), the divider has alt=""');
        const close = t.$('#close-banner');
        t.ok(!!close && (close.getAttribute('aria-label') || '').trim().length > 2, 'The × button has an aria-label (it is "' + (close && close.getAttribute('aria-label') || '') + '")');
        const levels = t.$$('h1, h2, h3, h4, h5, h6').map((h) => +h.tagName[1]);
        const skip = levels.some((l, i) => i > 0 && l > levels[i - 1] + 1);
        t.ok(levels[0] === 1 && !skip, 'Headings never skip a level (order: ' + levels.map((l) => 'h' + l).join(' ') + ')');
        const email = t.$('#email');
        const positive = t.$$('[tabindex]').filter((e) => e.tabIndex > 0).map((e) => '#' + (e.id || e.tagName.toLowerCase()));
        t.ok(!!email && email.labels.length > 0 && positive.length === 0, 'The email input has a <label> and nothing has a positive tabindex' + (positive.length ? ' (found on ' + positive.join(', ') + ')' : ''));
        const sub = t.$('#subscribe');
        const isBtn = !!sub && sub.tagName === 'BUTTON';
        if (sub) await t.click(sub);
        t.ok(isBtn && t.visible('#thanks'), 'Subscribe is a real <button> and clicking it still shows the thanks message (it is a <' + (sub ? sub.tagName.toLowerCase() : 'missing') + '>)');
      },
      try: [
        LAB.code`In the preview, click the page and press <kbd>Tab</kbd> repeatedly. The yellow focus ring visits the × button, the email field and Subscribe, in DOM order. Put <code>tabindex="1"</code> back on Subscribe and tab again.`,
        LAB.code`Focus Subscribe with <kbd>Tab</kbd> and press <kbd>Enter</kbd> or <kbd>Space</kbd>: the thanks message appears. With the old div it couldn't even get focus.`,
        LAB.code`Run Lighthouse (Chrome DevTools → Lighthouse → Accessibility) on the starter version of this page in a real tab and compare the score with your fixed version.`,
      ],
      real: LAB.code`
<p>Automated tools catch roughly a third of accessibility problems: run <b>Lighthouse</b> or the <b>axe DevTools</b> extension, and add <code>eslint-plugin-jsx-a11y</code> in React projects or <code>@axe-core/playwright</code> in end-to-end tests. The rest needs a human: unplug the mouse and use the page with the keyboard only, then try a screen reader (NVDA, VoiceOver).</p>
<p>The standard to aim for is <b>WCAG 2.2 level AA</b> (required by law for many public and commercial sites in the EU from 2025). Check colour contrast too: DevTools shows the contrast ratio in the colour picker of any text.</p>`,
    },
  ],
});
