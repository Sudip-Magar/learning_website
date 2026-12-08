LAB.track({
  id: 'jquery',
  title: 'jQuery',
  group: 'libs',
  realTitle: 'In a real project',
  blurb: 'The library that shaped modern JavaScript: selecting, changing and animating the page, events and Ajax with $.',
  lessons: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: 'jquery-basics',
      title: '$() and the jQuery object',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p>jQuery is one JavaScript file that defines a single global function, <code>$</code> (also called <code>jQuery</code>). Almost everything starts with calling it.</p>
<p><b>What <code>$('.task')</code> returns.</b> Internally jQuery runs <code>document.querySelectorAll('.task')</code>, then copies the elements it found into a new object: <code>{ 0: li, 1: li, 2: li, length: 3 }</code>. That object is <em>array-like</em> (numbered keys and a <code>length</code>), and its prototype, <code>$.fn</code>, holds all the methods: <code>.text()</code>, <code>.addClass()</code>, <code>.on()</code>…</p>
<div class="flow"><span>$('.task')</span><span>querySelectorAll</span><span>wrapper {0,1,2,length}</span><span>.addClass()</span><span>loops over every element</span></div>
<p><b>Implicit iteration.</b> Every "setter" method loops for you: <code>$('.task').addClass('item')</code> touches all three elements. If nothing matched, <code>length</code> is 0 and the call quietly does nothing. That is convenient, and also the classic jQuery bug: no error, just no effect.</p>
<p><b>Chaining.</b> Setters return the same wrapper (<code>return this</code>), so you can keep calling: <code>$('#title').text('Hi').css('color', 'red')</code>. Getters return a value instead: <code>$('#title').text()</code> gives a string, read from the <em>first</em> element.</p>
<p><b>Ready.</b> A script in the <code>&lt;head&gt;</code> runs before the body has been parsed, so <code>$('.task')</code> finds nothing. <code>$(function () { … })</code> (the short form of <code>$(document).ready(fn)</code>) queues your function until the DOM is built (the <code>DOMContentLoaded</code> event).</p>
<pre><code>// jQuery                         // the same thing, vanilla
$('.task').addClass('item');      document.querySelectorAll('.task')
                                    .forEach(el => el.classList.add('item'));
$('.task').length                 document.querySelectorAll('.task').length
$('.task')[0]                     document.querySelector('.task')  // a raw DOM element</code></pre>
<div class="note">By convention, variables holding a jQuery object start with <code>$</code>: <code>var $tasks = $('.task')</code>. <code>$tasks[0]</code> is the plain DOM element; <code>$(element)</code> wraps one again.</div>`,
      steps: [
        LAB.code`<p>Look at <code>index.html</code>: <code>script.js</code> is loaded in the <code>&lt;head&gt;</code>, before the list exists. Run it: the count says <b>0 tasks</b>. Wrap all of <code>script.js</code> in <code>$(function () { … });</code> and run again.</p>`,
        LAB.code`<p>Give every task the class <code>item</code> with <b>one</b> call: <code>$tasks.addClass('item')</code>. No loop.</p>`,
        LAB.code`<p>With one chain, set <code>#title</code>'s text to <code>My tasks</code> and its <code>color</code> to <code>#2563eb</code>.</p>`,
        LAB.code`<p>Add the class <code>first</code> to the first task only: <code>.first()</code> returns a new wrapper with just that element.</p>`,
        LAB.code`<p>Without jQuery, put the count into <code>#vanilla</code> as <code>3 tasks</code>, using <code>document.querySelectorAll</code> and <code>textContent</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tasks</title>
  <!-- loaded in the head: runs BEFORE the body below is parsed -->
  <script src="script.js"></script>
</head>
<body>
  <h1 id="title">Tasks</h1>
  <ul id="list">
    <li class="task">Buy milk</li>
    <li class="task">Write code</li>
    <li class="task">Call mum</li>
  </ul>
  <p>jQuery count: <b id="count">?</b></p>
  <p>Vanilla count: <b id="vanilla">?</b></p>
</body>
</html>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
#list { padding: 0; }
.item { list-style: none; margin: 6px 0; padding: 6px 10px; border-left: 4px solid #2563eb; background: #eff6ff; }
.first { font-weight: bold; }
`,
        'script.js': LAB.code`// TODO 1: this runs in the <head>, before the list exists.
//         Wrap everything in  $(function () { ... });

var $tasks = $('.task');
console.log('found', $tasks.length, 'tasks');
$('#count').text($tasks.length + ' tasks');

// TODO 2: give every task the class "item" (one call, no loop)

// TODO 3: one chain: #title text "My tasks", css color #2563eb

// TODO 4: class "first" on the first task only

// TODO 5: vanilla: "3 tasks" into #vanilla with document.querySelectorAll
`,
      },
      solution: {
        'index.html': LAB.code`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tasks</title>
  <!-- loaded in the head: runs BEFORE the body below is parsed -->
  <script src="script.js"></script>
</head>
<body>
  <h1 id="title">Tasks</h1>
  <ul id="list">
    <li class="task">Buy milk</li>
    <li class="task">Write code</li>
    <li class="task">Call mum</li>
  </ul>
  <p>jQuery count: <b id="count">?</b></p>
  <p>Vanilla count: <b id="vanilla">?</b></p>
</body>
</html>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
#list { padding: 0; }
.item { list-style: none; margin: 6px 0; padding: 6px 10px; border-left: 4px solid #2563eb; background: #eff6ff; }
.first { font-weight: bold; }
`,
        'script.js': LAB.code`$(function () {
  var $tasks = $('.task');
  console.log('found', $tasks.length, 'tasks');
  $('#count').text($tasks.length + ' tasks');

  // implicit iteration: one call, every matched element
  $tasks.addClass('item');

  // setters return the wrapper, so they chain
  $('#title').text('My tasks').css('color', '#2563eb');

  $tasks.first().addClass('first');

  var nodes = document.querySelectorAll('.task');
  document.querySelector('#vanilla').textContent = nodes.length + ' tasks';
});
`,
      },
      hints: [
        LAB.code`Everything goes <em>inside</em> the function: <code>$(function () {</code> at the top of the file and <code>});</code> at the very end.`,
        LAB.code`<code>$('#title').text('My tasks').css('color', '#2563eb');</code> is one statement.`,
        LAB.code`<code>$tasks.first().addClass('first');</code> and <code>document.querySelector('#vanilla').textContent = document.querySelectorAll('.task').length + ' tasks';</code>`,
      ],
      tests: async (t) => {
        t.ok(t.text('#count') === '3 tasks', '#count says "3 tasks" (it says "' + t.text('#count') + '"; 0 means the code ran before the list existed)');
        const tasks = t.$$('.task');
        t.ok(tasks.length === 3 && tasks.every((li) => li.classList.contains('item')), 'All three .task elements have the class "item"');
        t.ok(t.text('#title') === 'My tasks', '#title reads "My tasks" (it reads "' + t.text('#title') + '")');
        t.ok(t.css('#title', 'color') === 'rgb(37, 99, 235)', '#title is coloured #2563eb (it is ' + t.css('#title', 'color') + ')');
        t.ok(t.count('.task.first') === 1 && tasks[0].classList.contains('first'), 'Only the first task has the class "first"');
        t.ok(t.text('#vanilla') === '3 tasks', '#vanilla says "3 tasks" (it says "' + t.text('#vanilla') + '")');
      },
      try: [
        LAB.code`Run <code>$('.nothing').addClass('x')</code>: no error at all. Then <code>document.querySelector('.nothing').classList.add('x')</code>: a TypeError. Which one would you rather debug?`,
        LAB.code`Log <code>$('.task')</code> and <code>$('.task')[0]</code> in the console and compare: a wrapper versus a raw <code>HTMLLIElement</code>.`,
        LAB.code`Remove the ready wrapper but move the <code>&lt;script&gt;</code> tag to the end of <code>&lt;body&gt;</code>. It works again: by then the list has been parsed.`,
      ],
      real: LAB.code`
<p>Two ways to get jQuery:</p>
<pre><code>&lt;!-- CDN, classic sites, WordPress themes, Blade layouts --&gt;
&lt;script src="https://code.jquery.com/jquery-3.7.1.min.js"&gt;&lt;/script&gt;

# npm, with a bundler (Vite)
npm install jquery</code></pre>
<pre><code>// resources/js/app.js (Laravel + Vite)
import $ from 'jquery';
window.$ = window.jQuery = $;   // old plugins expect a global</code></pre>
<p>With Vite, your bundle is a <code>type="module"</code> script, which is deferred: the DOM is already parsed when it runs. You will still see <code>$(function () { … })</code> everywhere in older code, and it does no harm.</p>`,
    },

    /* ------------------------------------------------------------------ 2 */
    {
      id: 'jquery-dom',
      title: 'Changing the page',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p>Most jQuery methods are <b>getter/setter pairs</b>: called without a value they <em>read</em> from the first element, called with a value they <em>write</em> to every element and return the wrapper for chaining.</p>
<pre><code>$('#name').text()            // read  → "Unknown"
$('#name').text('Ana')       // write → sets textContent, returns $('#name')</code></pre>
<p>Under the hood each one is a thin layer over the DOM:</p>
<pre><code>.text(s)       → el.textContent = s         (safe: &lt;b&gt; shows as text)
.html(s)       → el.innerHTML = s           (parses tags: never with user input!)
.val(s)        → input.value = s
.attr(n, v)    → el.setAttribute(n, v)      (the HTML attribute)
.prop(n, v)    → el[n] = v                  (the live DOM property)
.css(p, v)     → el.style[p] = v            (an inline style)
.addClass / .removeClass / .toggleClass → el.classList.add / remove / toggle</code></pre>
<p><b>attr vs prop.</b> The attribute is what was written in the HTML; the property is the element's current state. For a checkbox, <code>checked</code> the attribute is only the <em>initial</em> value; whether it is ticked right now is the property. Use <code>.prop('checked', true)</code>, <code>.prop('disabled', …)</code>.</p>
<p><b>Creating elements.</b> When you pass <code>$()</code> a string that looks like HTML, jQuery doesn't search: it <em>builds</em> new, detached elements. They aren't on the page until you insert them:</p>
<div class="flow"><span>$('&lt;li&gt;')</span><span>detached element</span><span>.text() .addClass()</span><span>.appendTo('#skills')</span><span>in the DOM</span></div>
<pre><code>$('&lt;li&gt;').addClass('skill').text('CSS').appendTo('#skills');
$('#skills').prepend($('&lt;li&gt;', { 'class': 'skill', text: 'PHP' }));
$('#skills .old').remove();     // removes the elements and their jQuery data/events</code></pre>
<div class="warn"><code>$('&lt;li&gt;' + userInput + '&lt;/li&gt;')</code> parses the input as HTML: that is an XSS hole. Build the element empty, then set <code>.text(userInput)</code>.</div>`,
      steps: [
        LAB.code`<p>Set <code>#name</code>'s text to <code>Ana Silva</code>, and <code>#bio</code>'s <b>HTML</b> to <code>Learning &lt;b&gt;jQuery&lt;/b&gt; today</code>.</p>`,
        LAB.code`<p>Fill the form: <code>#email</code> value <code>ana@example.test</code>, <code>#site</code>'s <code>href</code> attribute <code>https://ana.dev</code>, and tick <code>#subscribe</code> with <code>.prop</code>.</p>`,
        LAB.code`<p>On <code>#card</code>, in one chain: add the class <code>active</code>, toggle <code>compact</code> (it is there now, so it goes away), and set the CSS <code>border-color</code> to <code>#16a34a</code>.</p>`,
        LAB.code`<p>In <code>#skills</code>: remove the <code>.old</code> item, append three new <code>li.skill</code> elements <code>HTML</code>, <code>CSS</code>, <code>JavaScript</code> (loop over an array), then prepend a <code>li.skill</code> with <code>PHP</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<div id="card" class="card compact">
  <h2 id="name">Unknown</h2>
  <p id="bio">No bio yet.</p>
  <label>Email <input id="email" type="email"></label>
  <p><a id="site" href="#">Website</a></p>
  <label><input id="subscribe" type="checkbox"> Newsletter</label>
  <h3>Skills</h3>
  <ul id="skills">
    <li class="skill old">Flash</li>
  </ul>
</div>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
.card { border: 3px solid #cbd5e1; border-radius: 12px; padding: 20px; max-width: 360px; }
.card.compact { padding: 4px; }
.card.active { box-shadow: 0 6px 20px rgba(0, 0, 0, .12); }
.skill { display: inline-block; margin: 3px; padding: 2px 10px; border-radius: 99px; background: #dcfce7; }
.old { background: #fee2e2; text-decoration: line-through; }
label { display: block; margin: 8px 0; }
`,
        'script.js': LAB.code`$(function () {
  // TODO 1: #name text "Ana Silva"; #bio HTML "Learning <b>jQuery</b> today"

  // TODO 2: #email value, #site href attribute, tick #subscribe (prop)

  // TODO 3: #card: addClass active, toggleClass compact, css border-color #16a34a

  // TODO 4: remove .old, append HTML / CSS / JavaScript, prepend PHP
  var skills = ['HTML', 'CSS', 'JavaScript'];
});
`,
      },
      solution: {
        'index.html': LAB.code`<div id="card" class="card compact">
  <h2 id="name">Unknown</h2>
  <p id="bio">No bio yet.</p>
  <label>Email <input id="email" type="email"></label>
  <p><a id="site" href="#">Website</a></p>
  <label><input id="subscribe" type="checkbox"> Newsletter</label>
  <h3>Skills</h3>
  <ul id="skills">
    <li class="skill old">Flash</li>
  </ul>
</div>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
.card { border: 3px solid #cbd5e1; border-radius: 12px; padding: 20px; max-width: 360px; }
.card.compact { padding: 4px; }
.card.active { box-shadow: 0 6px 20px rgba(0, 0, 0, .12); }
.skill { display: inline-block; margin: 3px; padding: 2px 10px; border-radius: 99px; background: #dcfce7; }
.old { background: #fee2e2; text-decoration: line-through; }
label { display: block; margin: 8px 0; }
`,
        'script.js': LAB.code`$(function () {
  $('#name').text('Ana Silva');
  $('#bio').html('Learning <b>jQuery</b> today');

  $('#email').val('ana@example.test');
  $('#site').attr('href', 'https://ana.dev');
  $('#subscribe').prop('checked', true);

  $('#card')
    .addClass('active')
    .toggleClass('compact')
    .css('border-color', '#16a34a');

  $('#skills .old').remove();
  var skills = ['HTML', 'CSS', 'JavaScript'];
  $.each(skills, function (i, name) {
    $('<li>').addClass('skill').text(name).appendTo('#skills');
  });
  $('#skills').prepend($('<li>', { 'class': 'skill', text: 'PHP' }));
});
`,
      },
      hints: [
        LAB.code`<code>.html()</code> parses tags, <code>.text()</code> does not. The bio needs a real <code>&lt;b&gt;</code> element.`,
        LAB.code`<code>$('#subscribe').prop('checked', true)</code>. <code>.attr('checked', …)</code> only changes the default, not necessarily what you see.`,
        LAB.code`<code>skills.forEach(function (s) { $('&lt;li&gt;').addClass('skill').text(s).appendTo('#skills'); });</code> then <code>$('#skills').prepend($('&lt;li&gt;', { 'class': 'skill', text: 'PHP' }));</code>`,
      ],
      tests: async (t) => {
        t.ok(t.text('#name') === 'Ana Silva', '#name reads "Ana Silva" (it reads "' + t.text('#name') + '")');
        t.ok(t.text('#bio b') === 'jQuery' && t.text('#bio') === 'Learning jQuery today', '#bio contains a real <b>jQuery</b> element (set with .html)');
        t.ok(t.$('#email').value === 'ana@example.test' && t.attr('#site', 'href') === 'https://ana.dev', '#email has the value and #site links to https://ana.dev');
        t.ok(t.$('#subscribe').checked === true, '#subscribe is ticked');
        const card = t.$('#card');
        t.ok(card.classList.contains('active') && !card.classList.contains('compact'), '#card has "active" and no longer has "compact" (classes: "' + card.className + '")');
        t.ok(t.css('#card', 'border-top-color') === 'rgb(22, 163, 74)', '#card border colour is #16a34a (it is ' + t.css('#card', 'border-top-color') + ')');
        const skills = t.$$('#skills li').map((li) => li.textContent.trim());
        t.ok(!t.exists('#skills .old') && skills.join(',') === 'PHP,HTML,CSS,JavaScript' && t.count('#skills li.skill') === 4,
          '#skills holds PHP, HTML, CSS, JavaScript (in that order, all .skill, .old removed); it holds: ' + (skills.join(', ') || 'nothing'));
      },
      try: [
        LAB.code`Change <code>.html(…)</code> to <code>.text(…)</code> for the bio: the tags appear as literal text. That is exactly what keeps user input safe.`,
        LAB.code`Read back <code>$('#subscribe').attr('checked')</code> versus <code>$('#subscribe').prop('checked')</code> after ticking it in the preview.`,
        LAB.code`Use <code>.clone()</code> on a skill and append the copy: one element can only be in one place, so appending the original <em>moves</em> it.`,
      ],
      real: LAB.code`
<p>In a Laravel app, the HTML usually comes from Blade and jQuery adjusts it. Pass server data through <code>data-*</code> attributes rather than building HTML strings in JavaScript:</p>
<pre><code>&lt;div id="card" data-user='@json($user)'&gt;…&lt;/div&gt;

var user = $('#card').data('user');   // jQuery parses the JSON for you
$('#name').text(user.name);</code></pre>
<p><code>.data()</code> reads <code>data-*</code> attributes once and caches them in jQuery's internal store; writing <code>.data('x', 1)</code> does <em>not</em> update the attribute. Use <code>.attr('data-x', 1)</code> if CSS selectors depend on it.</p>`,
    },

    /* ------------------------------------------------------------------ 3 */
    {
      id: 'jquery-events',
      title: 'Events and delegation',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p><code>$(sel).on('click', fn)</code> calls <code>addEventListener</code> on every matched element, but wraps your function first. When the event fires, jQuery builds a normalised <code>jQuery.Event</code> (same names in every browser) and calls your function with <b><code>this</code> = the DOM element</b> that handled it. <code>this</code> is a raw element; wrap it with <code>$(this)</code> to use jQuery methods on it.</p>
<p><b>The problem with direct binding.</b> <code>$('.item').on('click', fn)</code> attaches listeners to the items that exist <em>right now</em>. An item you append later has no listener.</p>
<p><b>Event delegation</b> fixes it. Events <em>bubble</em>: a click on an <code>&lt;li&gt;</code> also fires on its <code>&lt;ul&gt;</code>, then <code>&lt;body&gt;</code>… So you put <b>one</b> listener on a parent that never changes, and filter by selector:</p>
<pre><code>$('#list').on('click', '.item', function () {
  $(this).toggleClass('done');   // this = the .item that was clicked
});</code></pre>
<div class="flow"><span>click on new &lt;li&gt;</span><span>bubbles to #list</span><span>jQuery: target.closest('.item')?</span><span>call fn with this = li</span></div>
<p>Internally jQuery walks from <code>event.target</code> up to <code>#list</code> and calls your handler for each ancestor matching <code>.item</code>. It works for elements added at any time, and uses one listener instead of hundreds.</p>
<p>Other tools:</p>
<ul>
<li><code>e.preventDefault()</code> stops the browser's default action (following a link, submitting a form); <code>e.stopPropagation()</code> stops the bubbling.</li>
<li><code>.off('click')</code> removes the handlers jQuery added (it keeps a registry of them, which is why it can). <code>.one('click', fn)</code> = on + off after the first time.</li>
<li><code>keyup</code>/<code>input</code> on a text box, with <code>$(this).val()</code>, makes a live filter. <code>.toggle(bool)</code> shows or hides depending on the boolean.</li>
</ul>
<div class="note">The vanilla equivalent of delegation is <code>list.addEventListener('click', e => { const li = e.target.closest('.item'); if (li) … })</code>. Same idea, a few more lines.</div>`,
      steps: [
        LAB.code`<p>Run the starter, add an item, and click it: nothing. The click handler was bound directly to the items that existed at load. Rewrite it as a <b>delegated</b> handler on <code>#list</code> for <code>.item</code> that toggles the class <code>done</code>.</p>`,
        LAB.code`<p>On <code>keyup</code> in <code>#filter</code>: lower-case its value, then for each <code>#list .item</code> call <code>$(this).toggle(matches)</code>, where <code>matches</code> is whether its text contains the query.</p>`,
        LAB.code`<p>On <code>#docs</code> click: call <code>e.preventDefault()</code> and set <code>#msg</code>'s text to <code>Navigation blocked</code>.</p>`,
        LAB.code`<p>On <code>#once</code> click: increase a counter, show it in <code>#clicks</code>, then remove the handler with <code>$(this).off('click')</code>. Clicking twice should leave it at <code>1</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<p>
  <input id="new" placeholder="New fruit">
  <button id="add">Add</button>
</p>
<p><input id="filter" placeholder="Filter…"></p>
<ul id="list">
  <li class="item">Apples</li>
  <li class="item">Bananas</li>
  <li class="item">Cherries</li>
</ul>
<p><a id="docs" href="https://api.jquery.com">jQuery docs</a> <span id="msg"></span></p>
<p><button id="once">Click me once</button> clicks: <span id="clicks">0</span></p>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
.item { cursor: pointer; padding: 4px 0; }
.item.done { text-decoration: line-through; color: #94a3b8; }
`,
        'script.js': LAB.code`$(function () {
  $('#add').on('click', function () {
    var text = String($('#new').val()).trim();
    if (!text) return;
    $('<li class="item">').text(text).appendTo('#list');
    $('#new').val('').trigger('focus');
  });

  // TODO 1: this only binds to the 3 items that exist now. Use delegation on #list.
  $('.item').on('click', function () {
    $(this).toggleClass('done');
  });

  // TODO 2: keyup on #filter: show only the items whose text contains the query

  // TODO 3: #docs click: preventDefault + "Navigation blocked" into #msg

  // TODO 4: #once click: count, show it in #clicks, then .off('click')
});
`,
      },
      solution: {
        'index.html': LAB.code`<p>
  <input id="new" placeholder="New fruit">
  <button id="add">Add</button>
</p>
<p><input id="filter" placeholder="Filter…"></p>
<ul id="list">
  <li class="item">Apples</li>
  <li class="item">Bananas</li>
  <li class="item">Cherries</li>
</ul>
<p><a id="docs" href="https://api.jquery.com">jQuery docs</a> <span id="msg"></span></p>
<p><button id="once">Click me once</button> clicks: <span id="clicks">0</span></p>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
.item { cursor: pointer; padding: 4px 0; }
.item.done { text-decoration: line-through; color: #94a3b8; }
`,
        'script.js': LAB.code`$(function () {
  $('#add').on('click', function () {
    var text = String($('#new').val()).trim();
    if (!text) return;
    $('<li class="item">').text(text).appendTo('#list');
    $('#new').val('').trigger('focus');
  });

  // one listener on the parent, for current AND future .item elements
  $('#list').on('click', '.item', function () {
    $(this).toggleClass('done');
  });

  $('#filter').on('keyup', function () {
    var q = $(this).val().toLowerCase();
    $('#list .item').each(function () {
      var matches = $(this).text().toLowerCase().indexOf(q) !== -1;
      $(this).toggle(matches);
    });
  });

  $('#docs').on('click', function (e) {
    e.preventDefault();
    $('#msg').text('Navigation blocked');
  });

  var clicks = 0;
  $('#once').on('click', function () {
    clicks++;
    $('#clicks').text(clicks);
    $(this).off('click');
  });
});
`,
      },
      hints: [
        LAB.code`Delegation has the selector as the second argument: <code>$('#list').on('click', '.item', function () { … })</code>.`,
        LAB.code`Inside <code>.each(function () { … })</code>, <code>this</code> is the current element. <code>$(this).toggle(true)</code> shows it, <code>$(this).toggle(false)</code> hides it.`,
        LAB.code`<code>$('#docs').on('click', function (e) { e.preventDefault(); $('#msg').text('Navigation blocked'); });</code>`,
      ],
      tests: async (t) => {
        await t.type('#new', 'Dates');
        await t.click('#add');
        const items = t.$$('#list .item');
        t.ok(items.length === 4 && items[3].textContent === 'Dates' && t.$('#new').value === '', 'Typing "Dates" and clicking Add appends a 4th .item and clears the input');
        await t.click(items[3]);
        await t.click(items[0]);
        t.ok(items[3].classList.contains('done'), 'Clicking the NEW item toggles "done" on it (needs a delegated handler)');
        t.ok(items[0].classList.contains('done'), 'Clicking an original item toggles "done" on it too');
        await t.type('#filter', 'an', { keys: true });
        const shown = t.$$('#list .item').filter((li) => t.visible(li)).map((li) => li.textContent);
        t.ok(shown.join(',') === 'Bananas', 'Typing "an" in #filter shows only Bananas (visible: ' + (shown.join(', ') || 'none') + ')');
        await t.type('#filter', '');
        await t.press('#filter', 'Backspace');
        t.ok(t.$$('#list .item').every((li) => t.visible(li)), 'Clearing the filter shows every item again');
        const ev = new t.win.MouseEvent('click', { bubbles: true, cancelable: true });
        t.$('#docs').dispatchEvent(ev);
        await t.settle();
        t.ok(ev.defaultPrevented && t.text('#msg') === 'Navigation blocked', 'Clicking #docs is prevented and #msg says "Navigation blocked"');
        await t.click('#once');
        await t.click('#once');
        t.ok(t.text('#clicks') === '1', 'After two clicks on #once, #clicks shows 1 (it shows "' + t.text('#clicks') + '")');
      },
      try: [
        LAB.code`Add <code>console.log(this, e.target)</code> in the delegated handler and click the item text: <code>e.target</code> is what you clicked, <code>this</code> is the matching <code>.item</code>. Add a <code>&lt;b&gt;</code> inside an item to see them differ.`,
        LAB.code`Replace the <code>#once</code> code with <code>$('#once').one('click', …)</code>: same result, one line shorter.`,
        LAB.code`Use <code>input</code> instead of <code>keyup</code> for the filter and paste text with the mouse: <code>keyup</code> misses it, <code>input</code> doesn't.`,
      ],
      real: LAB.code`
<p>In big pages (DataTables, server-rendered lists, Livewire/Turbo updates), delegation from <code>document</code> is the normal pattern, because the HTML gets replaced and direct handlers would be lost:</p>
<pre><code>$(document).on('click', '[data-confirm]', function (e) {
  if (!confirm($(this).data('confirm'))) e.preventDefault();
});</code></pre>
<p>Namespace your events so you can remove only your own handlers: <code>.on('click.cart', fn)</code> then <code>.off('.cart')</code>. Plugins rely on this so they don't remove each other's listeners.</p>`,
    },

    /* ------------------------------------------------------------------ 4 */
    {
      id: 'jquery-effects',
      title: 'Effects and the animation queue',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p>jQuery's effects animate CSS properties with JavaScript. <code>.slideDown(200)</code> measures the element's natural height, sets <code>display:block; overflow:hidden; height:0</code>, then on every animation frame sets a slightly larger inline <code>height</code> until 200 ms have passed. At the end it removes the inline styles. <code>.fadeIn</code> does the same with <code>opacity</code>.</p>
<pre><code>.hide() / .show() / .toggle()           instant (display none / restore)
.fadeIn(ms) / .fadeOut(ms) / .fadeToggle  opacity
.slideDown / .slideUp / .slideToggle     height
.animate({ left: '100px' }, ms)          any numeric CSS property</code></pre>
<p><b>The queue.</b> Every element has an animation queue (called <code>fx</code>). Calling an effect doesn't run it right away: it is <em>pushed</em> onto the queue, and the next one starts when the previous one finishes. That's why chains play in sequence:</p>
<div class="flow"><span>.fadeIn(100)</span><span>.delay(300)</span><span>.fadeOut(100, done)</span><span>done() runs</span></div>
<p>Because effects are asynchronous, code on the next line runs <em>immediately</em>, not after the animation. To do something afterwards, pass a <b>complete callback</b> as the last argument (inside it, <code>this</code> is the element), or use <code>.promise().done(fn)</code>.</p>
<p><b>Queue build-up.</b> Click a slide button five times fast and five animations are queued; the element keeps sliding long after you stop. <code>.stop(true, true)</code> clears the queue and jumps the current animation to its end before you start a new one.</p>
<div class="note">Traversal helps here: <code>$(this).next('.faq-a')</code> is the element right after the clicked question; <code>$('.faq-a').not($answer)</code> is every other answer.</div>
<div class="warn">Today, CSS transitions do this better (the GPU animates, JavaScript is idle). You will still meet <code>.slideToggle()</code> in a lot of existing code.</div>`,
      steps: [
        LAB.code`<p>Answers are hidden by CSS. On a click on any <code>.faq-q</code>, find its answer with <code>$(this).next('.faq-a')</code> and <code>.slideToggle(100)</code> it. Toggle the class <code>open</code> on the question.</p>`,
        LAB.code`<p>Make it an accordion: before toggling, <code>.slideUp(100)</code> every other answer (<code>$('.faq-a').not($answer)</code>) and remove <code>open</code> from every other question.</p>`,
        LAB.code`<p>Add <code>.stop(true, true)</code> before each effect so fast clicks don't pile up in the queue.</p>`,
        LAB.code`<p>On <code>#save</code> click: empty <code>#log</code>, then queue on <code>#toast</code>: <code>.fadeIn(100)</code>, <code>.delay(300)</code>, <code>.fadeOut(100, callback)</code>, where the callback sets <code>#log</code> to <code>Toast finished</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<h1>FAQ</h1>
<div class="faq">
  <button class="faq-q" id="q1">What is jQuery?</button>
  <div class="faq-a" id="a1">A small JavaScript library from 2006 that made the DOM easy to use in every browser.</div>
  <button class="faq-q" id="q2">Is it still used?</button>
  <div class="faq-a" id="a2">Yes: WordPress, Bootstrap 4 and many admin panels ship with it.</div>
  <button class="faq-q" id="q3">Should I start a new project with it?</button>
  <div class="faq-a" id="a3">Usually not. Modern browsers have querySelector, fetch and CSS transitions.</div>
</div>
<p><button id="save">Save</button> <span id="log"></span></p>
<div id="toast">Saved!</div>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; max-width: 520px; }
.faq-q { display: block; width: 100%; text-align: left; font: inherit; font-weight: 600; padding: 10px 12px; margin-top: 6px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; cursor: pointer; }
.faq-q::after { content: '+'; float: right; }
.faq-q.open::after { content: '−'; }
.faq-a { display: none; padding: 10px 12px; }
#toast { display: none; position: fixed; right: 16px; bottom: 16px; padding: 10px 16px; border-radius: 8px; background: #16a34a; color: white; }
`,
        'script.js': LAB.code`$(function () {
  $('.faq-q').on('click', function () {
    var $answer = $(this).next('.faq-a');
    // TODO: close every OTHER answer (slideUp) and remove "open" from other questions
    // TODO: .stop(true, true) before each effect
    $answer.slideToggle(100);
    $(this).toggleClass('open');
  });

  // TODO: #save: empty #log, then #toast fadeIn(100) -> delay(300) -> fadeOut(100, callback)
  //       the callback writes "Toast finished" into #log
});
`,
      },
      solution: {
        'index.html': LAB.code`<h1>FAQ</h1>
<div class="faq">
  <button class="faq-q" id="q1">What is jQuery?</button>
  <div class="faq-a" id="a1">A small JavaScript library from 2006 that made the DOM easy to use in every browser.</div>
  <button class="faq-q" id="q2">Is it still used?</button>
  <div class="faq-a" id="a2">Yes: WordPress, Bootstrap 4 and many admin panels ship with it.</div>
  <button class="faq-q" id="q3">Should I start a new project with it?</button>
  <div class="faq-a" id="a3">Usually not. Modern browsers have querySelector, fetch and CSS transitions.</div>
</div>
<p><button id="save">Save</button> <span id="log"></span></p>
<div id="toast">Saved!</div>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; max-width: 520px; }
.faq-q { display: block; width: 100%; text-align: left; font: inherit; font-weight: 600; padding: 10px 12px; margin-top: 6px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; cursor: pointer; }
.faq-q::after { content: '+'; float: right; }
.faq-q.open::after { content: '−'; }
.faq-a { display: none; padding: 10px 12px; }
#toast { display: none; position: fixed; right: 16px; bottom: 16px; padding: 10px 16px; border-radius: 8px; background: #16a34a; color: white; }
`,
        'script.js': LAB.code`$(function () {
  $('.faq-q').on('click', function () {
    var $answer = $(this).next('.faq-a');

    // close the others
    $('.faq-a').not($answer).stop(true, true).slideUp(100);
    $('.faq-q').not(this).removeClass('open');

    // open / close this one
    $answer.stop(true, true).slideToggle(100);
    $(this).toggleClass('open');
  });

  $('#save').on('click', function () {
    $('#log').text('');
    $('#toast')
      .stop(true, true)
      .fadeIn(100)
      .delay(300)
      .fadeOut(100, function () {
        // runs when the whole queue above has played
        $('#log').text('Toast finished');
      });
  });
});
`,
      },
      hints: [
        LAB.code`<code>$('.faq-a').not($answer).slideUp(100);</code> slides up all the others; on already-hidden ones it does nothing.`,
        LAB.code`<code>.not(this)</code> also accepts a DOM element: <code>$('.faq-q').not(this).removeClass('open')</code>.`,
        LAB.code`<code>$('#toast').fadeIn(100).delay(300).fadeOut(100, function () { $('#log').text('Toast finished'); });</code>`,
      ],
      tests: async (t) => {
        t.ok(['#a1', '#a2', '#a3'].every((s) => !t.visible(s)), 'All answers start hidden');
        await t.click('#q1');
        await t.wait(300);
        t.ok(t.visible('#a1') && t.rect('#a1').height > 10, 'Clicking #q1 slides #a1 open');
        await t.click('#q2');
        await t.wait(300);
        t.ok(t.visible('#a2') && !t.visible('#a1'), 'Clicking #q2 opens #a2 and closes #a1 (accordion)');
        t.ok(t.$('#q2').classList.contains('open') && !t.$('#q1').classList.contains('open'), 'Only #q2 has the class "open"');
        await t.click('#q2');
        await t.wait(300);
        t.ok(!t.visible('#a2'), 'Clicking #q2 again closes #a2');
        await t.click('#save');
        await t.wait(150);
        const midway = t.visible('#toast') && t.text('#log') === '';
        t.ok(midway, '#toast is showing during the delay and #log is still empty (the callback waits for the queue)');
        await t.waitFor(() => !t.visible('#toast') && t.text('#log') === 'Toast finished', 1500);
        t.ok(!t.visible('#toast') && t.text('#log') === 'Toast finished', 'When the queue finishes, #toast is hidden and #log says "Toast finished" (it says "' + t.text('#log') + '")');
      },
      try: [
        LAB.code`Remove the two <code>.stop(true, true)</code> calls, set the durations to 1000 and click a question five times quickly. Watch the queue play out.`,
        LAB.code`Put <code>$('#log').text('Toast finished')</code> on the line <em>after</em> the chain instead of in the callback: it appears instantly, before the toast is even visible.`,
        LAB.code`Try <code>$('#toast').animate({ opacity: 0.5, padding: 30 }, 400)</code>.`,
      ],
      real: LAB.code`
<p>The modern version of a slide toggle is a CSS transition plus a class, or the <code>&lt;details&gt;</code> element, which needs no JavaScript at all:</p>
<pre><code>&lt;details&gt;
  &lt;summary&gt;What is jQuery?&lt;/summary&gt;
  A small JavaScript library…
&lt;/details&gt;</code></pre>
<p>For JavaScript-driven animation without jQuery, use the Web Animations API: <code>el.animate([{ opacity: 0 }, { opacity: 1 }], 200).finished.then(done)</code>. jQuery's effects module is optional: the "slim" build (<code>jquery.slim.min.js</code>, which Bootstrap 4 used) leaves out effects and Ajax.</p>`,
    },

    /* ------------------------------------------------------------------ 5 */
    {
      id: 'jquery-ajax',
      title: 'Ajax: getJSON, ajax, done and fail',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p>"Ajax" means asking the server for data <em>without reloading the page</em>. jQuery's version sits on top of the browser's <code>XMLHttpRequest</code> (it predates <code>fetch</code>). <code>$.ajax(options)</code> creates an XHR, sends it, parses the response and returns a <b>jqXHR</b> object: a Promise-like thing with <code>.done()</code>, <code>.fail()</code> and <code>.always()</code>.</p>
<div class="flow"><span>$.getJSON(url)</span><span>new XMLHttpRequest</span><span>server (300 ms)</span><span>JSON.parse</span><span>.done(data) / .fail(xhr)</span></div>
<pre><code>$.getJSON('/api/posts', { userId: 1 })   // GET /api/posts?userId=1
  .done(function (posts) { … })           // status 2xx, JSON parsed
  .fail(function (xhr) { xhr.status })    // 404, 500, network error, bad JSON
  .always(function () { … });             // either way (hide the spinner)</code></pre>
<p><code>$.getJSON</code> is a shortcut for <code>$.ajax({ url, dataType: 'json' })</code>. For a POST with a JSON body you spell it out:</p>
<pre><code>$.ajax({
  url: '/api/todos',
  method: 'POST',
  contentType: 'application/json',    // what we SEND
  data: JSON.stringify({ title: 'Learn jQuery' }),
  dataType: 'json'                    // what we EXPECT back
});</code></pre>
<p>Without <code>contentType</code> and <code>JSON.stringify</code>, jQuery sends form-encoded data (<code>title=Learn+jQuery</code>), which is what a classic PHP/Laravel form endpoint expects.</p>
<p><b>Loading state.</b> The request is asynchronous: your click handler returns immediately and the data arrives later. Show "Loading…" and disable the button <em>before</em> the request, and restore them in <code>.always()</code>.</p>
<div class="note">The lab's fake API intercepts <code>XMLHttpRequest</code>, so <code>$.ajax</code> works against <code>/api/users</code>, <code>/api/posts</code>, <code>/api/todos</code>, <code>/api/products</code>. Each request shows up in the Console tab.</div>
<div class="warn">Unlike <code>fetch</code>, jQuery calls <code>.fail</code> for HTTP errors like 404 and 500, not only for network failures.</div>`,
      steps: [
        LAB.code`<p>On <code>#load</code> click: disable the button, set <code>#status</code> to <code>Loading…</code>, then <code>$.getJSON('/api/users')</code>. In <code>.done</code>, append an <code>&lt;li&gt;</code> per user with the name as text and <code>data-id</code> = the user's id, and set <code>#status</code> to <code>5 users loaded</code> (use the length). In <code>.always</code>, enable the button again.</p>`,
        LAB.code`<p>Delegated click on <code>#users li</code>: read <code>$(this).data('id')</code>, then <code>$.getJSON('/api/posts', { userId: id })</code>. Empty <code>#posts</code>, then add one <code>&lt;li&gt;</code> per post title.</p>`,
        LAB.code`<p>On <code>#todo-form</code> submit: <code>preventDefault()</code>, then <code>$.ajax</code> a <b>POST</b> to <code>/api/todos</code> with a JSON body <code>{ title, completed: false }</code>. In <code>.done(todo)</code>, append <code>&lt;li&gt;</code> with the text <code>#5 Learn jQuery</code> (that is <code>'#' + todo.id + ' ' + todo.title</code>).</p>`,
        LAB.code`<p>On <code>#broken</code> click: <code>$.getJSON('/api/nothing')</code> and in <code>.fail(function (xhr) { … })</code> set <code>#error</code> to <code>'Error ' + xhr.status</code>.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<p><button id="load">Load users</button> <span id="status"></span></p>
<ul id="users"></ul>
<h2>Posts</h2>
<ul id="posts"></ul>
<h2>Todos</h2>
<form id="todo-form">
  <input id="todo-title" name="title" placeholder="New todo" required>
  <button>Add todo</button>
</form>
<ul id="todos"></ul>
<p><button id="broken">Call a missing URL</button> <span id="error"></span></p>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
#users li { cursor: pointer; color: #2563eb; }
#users li:hover { text-decoration: underline; }
#error { color: #b91c1c; }
`,
        'script.js': LAB.code`$(function () {
  $('#load').on('click', function () {
    // TODO: loading state first (disable the button, "Loading…")
    $.getJSON('/api/users').done(function (users) {
      // TODO: one <li data-id="…"> per user, then "5 users loaded" into #status
      console.log(users);
    });
    // TODO: .always(): enable the button again
  });

  // TODO: delegated click on #users li -> GET /api/posts?userId=…  -> #posts

  // TODO: #todo-form submit -> preventDefault, POST /api/todos (JSON), append "#id title"

  // TODO: #broken -> GET /api/nothing, .fail -> "Error 404" into #error
});
`,
      },
      solution: {
        'index.html': LAB.code`<p><button id="load">Load users</button> <span id="status"></span></p>
<ul id="users"></ul>
<h2>Posts</h2>
<ul id="posts"></ul>
<h2>Todos</h2>
<form id="todo-form">
  <input id="todo-title" name="title" placeholder="New todo" required>
  <button>Add todo</button>
</form>
<ul id="todos"></ul>
<p><button id="broken">Call a missing URL</button> <span id="error"></span></p>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; }
#users li { cursor: pointer; color: #2563eb; }
#users li:hover { text-decoration: underline; }
#error { color: #b91c1c; }
`,
        'script.js': LAB.code`$(function () {
  $('#load').on('click', function () {
    var $btn = $(this).prop('disabled', true);
    $('#status').text('Loading…');

    $.getJSON('/api/users')
      .done(function (users) {
        $('#users').empty();
        $.each(users, function (i, user) {
          $('<li>').text(user.name).attr('data-id', user.id).appendTo('#users');
        });
        $('#status').text(users.length + ' users loaded');
      })
      .fail(function (xhr) {
        $('#status').text('Error ' + xhr.status);
      })
      .always(function () {
        $btn.prop('disabled', false);
      });
  });

  $('#users').on('click', 'li', function () {
    var id = $(this).data('id');
    $.getJSON('/api/posts', { userId: id }).done(function (posts) {
      $('#posts').empty();
      posts.forEach(function (post) {
        $('<li>').text(post.title).appendTo('#posts');
      });
    });
  });

  $('#todo-form').on('submit', function (e) {
    e.preventDefault();
    $.ajax({
      url: '/api/todos',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ title: $('#todo-title').val(), completed: false }),
      dataType: 'json'
    }).done(function (todo) {
      $('<li>').text('#' + todo.id + ' ' + todo.title).appendTo('#todos');
      $('#todo-title').val('');
    });
  });

  $('#broken').on('click', function () {
    $.getJSON('/api/nothing').fail(function (xhr) {
      $('#error').text('Error ' + xhr.status);
    });
  });
});
`,
      },
      hints: [
        LAB.code`Chain the three handlers on the same request: <code>$.getJSON(url).done(fn).fail(fn).always(fn)</code>.`,
        LAB.code`<code>$('&lt;li&gt;').text(user.name).attr('data-id', user.id).appendTo('#users')</code>, and in the delegated handler <code>$(this).data('id')</code> gives the number back.`,
        LAB.code`Inside the submit handler the first line is <code>e.preventDefault();</code>, otherwise the browser submits the form itself.`,
      ],
      tests: async (t) => {
        t.$('#load').click();
        const loading = t.text('#status').startsWith('Loading') && t.$('#load').disabled;
        t.ok(loading, 'Right after clicking #load, #status says "Loading…" and the button is disabled (status: "' + t.text('#status') + '")');
        await t.settle();
        const names = t.$$('#users li').map((li) => li.textContent);
        t.ok(names.length === 5 && names[0] === 'Ana Silva' && t.text('#status') === '5 users loaded' && !t.$('#load').disabled,
          'When the data arrives: 5 users listed, "5 users loaded", button enabled again (users: ' + names.length + ', status: "' + t.text('#status') + '")');
        let posts1 = [], posts3 = [];
        if (t.count('#users li') >= 3) {
          await t.click('#users li');
          posts1 = t.$$('#posts li').map((li) => li.textContent);
          await t.click(t.$$('#users li')[2]);
          posts3 = t.$$('#posts li').map((li) => li.textContent);
        }
        t.ok(posts1.join('|') === 'Hello, web|CSS is a cascade' && posts3.join('|') === 'Flexbox in 5 minutes',
          'Clicking a user lists only their posts, replacing the previous list (Ana: ' + (posts1.join(', ') || 'none') + '; Cleo: ' + (posts3.join(', ') || 'none') + ')');
        await t.type('#todo-title', 'Learn jQuery');
        await t.submit('#todo-form');
        t.ok(t.text('#todos li:last-child') === '#5 Learn jQuery', 'Submitting the form POSTs and appends "#5 Learn jQuery" (got "' + t.text('#todos li:last-child') + '")');
        t.ok(t.submits.length === 0 && t.logged(/POST \/api\/todos → 201/), 'The form did not do a page submit, and POST /api/todos answered 201');
        await t.click('#broken');
        t.ok(t.text('#error') === 'Error 404', '#broken shows "Error 404" via .fail (it shows "' + t.text('#error') + '")');
      },
      try: [
        LAB.code`Remove <code>contentType</code> and <code>JSON.stringify</code> from the POST and look at the Console: jQuery sends <code>title=…&amp;completed=false</code> form-encoded, and the lab API can't parse it.`,
        LAB.code`Click "Load users" twice quickly with the disable line removed: two requests, and the list doubles if you forget <code>.empty()</code>.`,
        LAB.code`Rewrite the users request with <code>fetch('/api/users').then(r => r.json())</code>. Then try <code>fetch('/api/nothing')</code>: no error, <code>r.ok</code> is just <code>false</code>.`,
      ],
      real: LAB.code`
<p>Against a Laravel backend, every POST/PUT/DELETE needs the CSRF token. Put it in the layout and tell jQuery to send it with every request:</p>
<pre><code>&lt;meta name="csrf-token" content="{{ csrf_token() }}"&gt;

$.ajaxSetup({
  headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
});</code></pre>
<p>Laravel validation errors come back as status <code>422</code> with <code>{ message, errors: { field: [...] } }</code>: read them in <code>.fail(function (xhr) { xhr.responseJSON.errors })</code>. A controller returning <code>response()-&gt;json($todo, 201)</code> lands in <code>.done</code>.</p>`,
    },

    /* ------------------------------------------------------------------ 6 */
    {
      id: 'jquery-capstone',
      title: 'Capstone: jQuery vs modern JavaScript',
      kind: 'web',
      libs: ['jquery'],
      intro: LAB.code`
<p>jQuery (2006) solved three real problems: browsers had different DOM APIs, there was no <code>querySelectorAll</code>, and Ajax meant raw <code>XMLHttpRequest</code> with IE quirks. Since then the platform absorbed its best ideas:</p>
<pre><code>jQuery                              modern DOM
$('.x')                             document.querySelectorAll('.x')
$(el).on('click', '.item', fn)      el.addEventListener('click', e => e.target.closest('.item'))
.addClass / .toggleClass            el.classList.add / toggle
.text(s) / .html(s)                 el.textContent = s / el.innerHTML = s
$('&lt;li&gt;').text(s)                    Object.assign(document.createElement('li'), { textContent: s })
.append / .prepend / .remove        el.append / el.prepend / el.remove
$.getJSON(url).done(fn)             fetch(url).then(r => r.json()).then(fn)
.fadeIn / .slideToggle              CSS transitions, el.animate()
$(fn)                               &lt;script defer&gt; or type="module"</code></pre>
<p>What jQuery still adds is <b>implicit iteration</b> (no <code>forEach</code>) and <b>silence</b> (an empty selection never throws). What it costs is ~30 KB of JavaScript and a second way of doing everything. Frameworks like React, Vue, Alpine and Livewire changed the model entirely: you describe the state and the library updates the DOM, instead of poking elements by hand.</p>
<div class="flow"><span>data (products)</span><span>state (category, query)</span><span>render() rebuilds the list</span><span>events change state → render()</span></div>
<p>This capstone uses that "state + render" pattern even with jQuery: keep the data in an array, keep the filters in variables, and write one <code>render()</code> that rebuilds the list from them. Every event just updates state and calls <code>render()</code>. Then you'll do the same in vanilla JavaScript.</p>
<div class="note">Where you'll still meet jQuery: WordPress (core and most plugins), Bootstrap 4 sites, DataTables, Select2, older Laravel admin panels and Blade apps. Being able to read it is the useful skill; starting new projects with it rarely is.</div>`,
      steps: [
        LAB.code`<p><code>script.js</code> already loads <code>/api/products</code> and renders. Add a <b>delegated</b> click on <code>#filters .filter</code>: move the <code>active</code> class to the clicked button, set <code>category = $(this).data('cat')</code>, call <code>render()</code>.</p>`,
        LAB.code`<p>Inside <code>render()</code>, also filter by the search text: a product stays if its lower-cased name contains <code>$('#search').val().toLowerCase()</code>. Call <code>render</code> on the <code>input</code> event of <code>#search</code>.</p>`,
        LAB.code`<p>In <code>vanilla.js</code> (no jQuery!): <code>fetch('/api/products')</code>, keep the array, and write <code>vRender()</code> that fills <code>#v-products</code> with one <code>li.product</code> per product of the category selected in <code>#v-cat</code>, and writes <code>2 of 6 products</code> style text into <code>#v-count</code>.</p>`,
        LAB.code`<p>Call <code>vRender</code> on the <code>change</code> event of <code>#v-cat</code>. Give out-of-stock products the class <code>out</code> in both versions.</p>`,
      ],
      starter: {
        'index.html': LAB.code`<section>
  <h2>jQuery version</h2>
  <input id="search" placeholder="Search…">
  <div id="filters">
    <button class="filter active" data-cat="all">All</button>
    <button class="filter" data-cat="home">Home</button>
    <button class="filter" data-cat="office">Office</button>
    <button class="filter" data-cat="tech">Tech</button>
  </div>
  <p id="count">Loading…</p>
  <ul id="products"></ul>
</section>

<section>
  <h2>Vanilla version</h2>
  <select id="v-cat">
    <option value="all">All</option>
    <option value="home">Home</option>
    <option value="office">Office</option>
    <option value="tech">Tech</option>
  </select>
  <p id="v-count">Loading…</p>
  <ul id="v-products"></ul>
</section>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
.filter { border: 1px solid #cbd5e1; background: white; border-radius: 99px; padding: 4px 12px; cursor: pointer; }
.filter.active { background: #2563eb; border-color: #2563eb; color: white; }
ul { padding: 0; }
.product { list-style: none; display: flex; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
.product.out { color: #94a3b8; text-decoration: line-through; }
`,
        'script.js': LAB.code`$(function () {
  var all = [];         // the data
  var category = 'all'; // the state

  function render() {
    // TODO 2: also filter by the text in #search
    var shown = all.filter(function (p) {
      return category === 'all' || p.category === category;
    });
    var $list = $('#products').empty();
    shown.forEach(function (p) {
      $('<li class="product">')
        .toggleClass('out', p.stock === 0)
        .append($('<span>').text(p.name))
        .append($('<span>').text(p.price + ' €'))
        .appendTo($list);
    });
    $('#count').text(shown.length + ' of ' + all.length + ' products');
  }

  $.getJSON('/api/products').done(function (products) {
    all = products;
    render();
  });

  // TODO 1: delegated click on #filters .filter -> move "active", set category, render()

  // TODO 2: render() on "input" in #search
});
`,
        'vanilla.js': LAB.code`// The same list without jQuery. This file is loaded at the end of <body>,
// so the elements exist already: no "ready" needed.
const vList = document.querySelector('#v-products');
const vCount = document.querySelector('#v-count');
const vCat = document.querySelector('#v-cat');
let vAll = [];

function vRender() {
  // TODO 3: filter vAll by vCat.value, build li.product elements, update #v-count
}

// TODO 3: fetch('/api/products'), store the array in vAll, call vRender()

// TODO 4: vRender on "change" of #v-cat
`,
      },
      solution: {
        'index.html': LAB.code`<section>
  <h2>jQuery version</h2>
  <input id="search" placeholder="Search…">
  <div id="filters">
    <button class="filter active" data-cat="all">All</button>
    <button class="filter" data-cat="home">Home</button>
    <button class="filter" data-cat="office">Office</button>
    <button class="filter" data-cat="tech">Tech</button>
  </div>
  <p id="count">Loading…</p>
  <ul id="products"></ul>
</section>

<section>
  <h2>Vanilla version</h2>
  <select id="v-cat">
    <option value="all">All</option>
    <option value="home">Home</option>
    <option value="office">Office</option>
    <option value="tech">Tech</option>
  </select>
  <p id="v-count">Loading…</p>
  <ul id="v-products"></ul>
</section>
`,
        'style.css': LAB.code`body { font-family: system-ui, sans-serif; margin: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
.filter { border: 1px solid #cbd5e1; background: white; border-radius: 99px; padding: 4px 12px; cursor: pointer; }
.filter.active { background: #2563eb; border-color: #2563eb; color: white; }
ul { padding: 0; }
.product { list-style: none; display: flex; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
.product.out { color: #94a3b8; text-decoration: line-through; }
`,
        'script.js': LAB.code`$(function () {
  var all = [];         // the data
  var category = 'all'; // the state

  function render() {
    var q = String($('#search').val()).toLowerCase();
    var shown = all.filter(function (p) {
      return (category === 'all' || p.category === category)
        && p.name.toLowerCase().indexOf(q) !== -1;
    });
    var $list = $('#products').empty();
    shown.forEach(function (p) {
      $('<li class="product">')
        .toggleClass('out', p.stock === 0)
        .append($('<span>').text(p.name))
        .append($('<span>').text(p.price + ' €'))
        .appendTo($list);
    });
    $('#count').text(shown.length + ' of ' + all.length + ' products');
  }

  $.getJSON('/api/products').done(function (products) {
    all = products;
    render();
  });

  $('#filters').on('click', '.filter', function () {
    $('#filters .filter').removeClass('active');
    $(this).addClass('active');
    category = $(this).data('cat');
    render();
  });

  $('#search').on('input', render);
});
`,
        'vanilla.js': LAB.code`// The same list without jQuery. This file is loaded at the end of <body>,
// so the elements exist already: no "ready" needed.
const vList = document.querySelector('#v-products');
const vCount = document.querySelector('#v-count');
const vCat = document.querySelector('#v-cat');
let vAll = [];

function vRender() {
  const cat = vCat.value;
  const shown = vAll.filter((p) => cat === 'all' || p.category === cat);
  vList.replaceChildren(...shown.map((p) => {
    const li = document.createElement('li');
    li.className = 'product';
    li.classList.toggle('out', p.stock === 0);
    const name = document.createElement('span');
    name.textContent = p.name;
    const price = document.createElement('span');
    price.textContent = p.price + ' €';
    li.append(name, price);
    return li;
  }));
  vCount.textContent = shown.length + ' of ' + vAll.length + ' products';
}

fetch('/api/products')
  .then((res) => res.json())
  .then((products) => {
    vAll = products;
    vRender();
  });

vCat.addEventListener('change', vRender);
`,
      },
      hints: [
        LAB.code`<code>$('#filters').on('click', '.filter', function () { $('#filters .filter').removeClass('active'); $(this).addClass('active'); category = $(this).data('cat'); render(); });</code>`,
        LAB.code`Combine both conditions with <code>&amp;&amp;</code>: category matches <em>and</em> <code>p.name.toLowerCase().indexOf(q) !== -1</code>.`,
        LAB.code`Vanilla: <code>vList.replaceChildren(...shown.map(p =&gt; { const li = document.createElement('li'); li.className = 'product'; li.textContent = p.name; return li; }))</code>.`,
      ],
      tests: async (t) => {
        await t.waitFor(() => t.count('#products .product') > 0, 2000);
        await t.settle();
        t.ok(t.count('#products .product') === 6 && t.text('#count') === '6 of 6 products', 'The jQuery list loads 6 products and says "6 of 6 products"');
        const out = t.$$('#products .product.out').map((li) => li.textContent);
        t.ok(out.length === 1 && out[0].includes('Headphones'), 'Headphones (stock 0) has the class "out"');
        await t.click('#filters .filter[data-cat="tech"]');
        const tech = t.$$('#products .product').map((li) => li.firstChild && li.firstChild.textContent);
        t.ok(tech.join(',') === 'Headphones,USB-C cable' && t.$('.filter[data-cat="tech"]').classList.contains('active') && !t.$('.filter[data-cat="all"]').classList.contains('active'),
          'Clicking Tech shows the 2 tech products and moves "active" to it (shown: ' + (tech.join(', ') || 'none') + ')');
        await t.type('#search', 'usb');
        t.ok(t.count('#products .product') === 1 && t.text('#products') .includes('USB-C cable') && t.text('#count') === '1 of 6 products',
          'Searching "usb" (with Tech active) leaves only USB-C cable; #count says "1 of 6 products" (it says "' + t.text('#count') + '")');
        const vAll = t.count('#v-products li.product');
        t.ok(vAll === 6 && t.text('#v-count') === '6 of 6 products', 'The vanilla list renders 6 li.product and "6 of 6 products" (found ' + vAll + ')');
        await t.select('#v-cat', 'office');
        const office = t.$$('#v-products li.product').map((li) => li.textContent);
        t.ok(office.length === 2 && office.every((x) => /Notebook|Stapler/.test(x)) && t.text('#v-count') === '2 of 6 products',
          'Choosing Office in #v-cat shows Notebook and Stapler and "2 of 6 products"');
        await t.select('#v-cat', 'tech');
        const vOut = t.$$('#v-products li.out').map((li) => li.textContent);
        t.ok(vOut.length === 1 && vOut[0].includes('Headphones'), 'The vanilla version marks Headphones with the class "out" too');
      },
      try: [
        LAB.code`Count the lines of the two versions. The jQuery one is shorter, but the vanilla one needs no 30 KB download.`,
        LAB.code`In the vanilla version, replace the <code>.then</code> chain with <code>const products = await (await fetch('/api/products')).json();</code> at the top level of a <code>&lt;script type="module"&gt;</code>.`,
        LAB.code`Add a "sort by price" button: it only changes state (a <code>sort</code> variable) and calls <code>render()</code>. That is the pattern React, Vue and Alpine automate.`,
      ],
      real: LAB.code`
<p>Deciding in a real project:</p>
<ul>
<li><b>Existing jQuery codebase</b> (WordPress theme, Bootstrap 4 admin, DataTables): keep using it there; consistency beats purity. WordPress ships it as <code>jQuery</code> in no-conflict mode, so wrap your code in <code>jQuery(function ($) { … });</code>.</li>
<li><b>New Laravel app</b>: Blade + Alpine.js or Livewire for sprinkles of interactivity, or Inertia + Vue/React for an SPA. Bootstrap 5 dropped its jQuery dependency.</li>
<li><b>Migrating away</b>: replace one file at a time with the table above; <code>npm remove jquery</code> once nothing imports it.</li>
</ul>
<p>The skill that transfers everywhere is this lesson's structure: data, state, one render function, events that update state.</p>`,
    },
  ],
});
