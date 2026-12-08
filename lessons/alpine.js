LAB.track({
  id: 'alpine',
  title: 'Alpine.js',
  blurb: 'Small, reactive behaviour written straight into your HTML: the JavaScript half of the TALL stack and the glue inside Livewire.',
  lessons: [
    {
      id: 'alpine-xdata',
      title: 'x-data, x-text and @click',
      kind: 'alpine',
      intro: LAB.code`
<p>Alpine is a 45 KB script that reads attributes in your HTML. When the page loads, <code>Alpine.start()</code> walks the DOM looking for <code>x-data</code>. Each element with <code>x-data</code> becomes a <em>component</em>: Alpine evaluates the attribute as a JavaScript object and wraps it in a reactive <code>Proxy</code> (the same reactivity engine Vue uses).</p>
<div class="flow"><span>Alpine.start()</span><span>find x-data</span><span>reactive Proxy</span><span>bind x-text, @click…</span><span>effects re-run on change</span></div>
<p>Every directive inside that element is turned into an <em>effect</em>. While <code>x-text="count"</code> runs, the proxy records that it read <code>count</code>. Later, when <code>@click="count++"</code> writes to <code>count</code>, the proxy knows exactly which effects depend on it and re-runs only those. There is no virtual DOM and no re-render of the whole component: one text node changes.</p>
<ul>
<li><code>x-data="{ count: 0 }"</code> declares state for this element and everything inside it.</li>
<li><code>x-text="expression"</code> keeps the element's text equal to the expression.</li>
<li><code>@click="code"</code> is short for <code>x-on:click</code>: run code when the event fires.</li>
</ul>
<div class="note">Livewire ships Alpine inside it. Everything you learn here works in a Livewire component's Blade view too.</div>`,
      steps: [
        LAB.code`<p>On the <code>&lt;div id="counter"&gt;</code>, add <code>x-data="{ count: 0 }"</code>.</p>`,
        LAB.code`<p>Make <code>&lt;span id="count"&gt;</code> show the count with <code>x-text="count"</code>.</p>`,
        LAB.code`<p>Make the <b>+1</b> button (<code>id="inc"</code>) run <code>count++</code> on click, and the <b>−1</b> button (<code>id="dec"</code>) run <code>count--</code>.</p>`,
        LAB.code`<p>Make the <b>Reset</b> button (<code>id="reset"</code>) set <code>count = 0</code>. Run, then click around in the Preview tab.</p>`,
      ],
      starter: LAB.code`<div id="counter">
  <h2>Clicks: <span id="count">?</span></h2>

  <!-- TODO: wire up these buttons -->
  <button id="dec">−1</button>
  <button id="inc">+1</button>
  <button id="reset">Reset</button>
</div>
`,
      solution: LAB.code`<div id="counter" x-data="{ count: 0 }">
  <h2>Clicks: <span id="count" x-text="count"></span></h2>

  <button id="dec" @click="count--">−1</button>
  <button id="inc" @click="count++">+1</button>
  <button id="reset" @click="count = 0">Reset</button>
</div>
`,
      hints: [
        'State lives in <code>x-data</code> on the outer element; everything inside can read and write it.',
        'The span needs <code>x-text="count"</code>. Its <code>?</code> placeholder will be replaced.',
        LAB.code`<code>&lt;button id="inc" @click="count++"&gt;+1&lt;/button&gt;</code>`,
      ],
      tests: async (t) => {
        t.ok(t.text('#count') === '0', 'The counter starts at 0');
        await t.click('#inc'); await t.click('#inc'); await t.click('#inc');
        t.ok(t.text('#count') === '3', 'Clicking +1 three times shows 3');
        await t.click('#dec');
        t.ok(t.text('#count') === '2', 'Clicking −1 goes back to 2');
        await t.click('#reset');
        t.ok(t.text('#count') === '0', 'Reset sets it back to 0');
      },
      try: [
        LAB.code`Add <code>@click="count += 10"</code> on a new button. Any JavaScript statement works inside the quotes.`,
        LAB.code`Put a second <code>x-data</code> counter next to the first. Each component has its own separate state.`,
      ],
      real: LAB.code`
<p>In a Laravel app with Livewire 3, Alpine is already included: Livewire injects it. Without Livewire, add it once in your layout (<code>resources/views/layouts/app.blade.php</code>):</p>
<pre><code>&lt;script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"&gt;&lt;/script&gt;</code></pre>
<p>or install it through Vite: <code>npm install alpinejs</code>, then in <code>resources/js/app.js</code>:</p>
<pre><code>import Alpine from 'alpinejs'
window.Alpine = Alpine
Alpine.start()</code></pre>
<p>Breeze and Jetstream starter kits set this up for you.</p>`,
    },
    {
      id: 'alpine-show-bind',
      title: 'x-show, :class and a dropdown',
      kind: 'alpine',
      intro: LAB.code`
<p>Most interface behaviour is "show or hide something, and change some classes". Alpine has a directive for each:</p>
<ul>
<li><code>x-show="open"</code> toggles the element's inline <code>display: none</code>. The element stays in the DOM, so it keeps its state and focus.</li>
<li><code>:class="{ 'active': open }"</code> (short for <code>x-bind:class</code>) adds the class when the value is truthy. Alpine merges these with the element's normal <code>class</code> attribute instead of replacing it.</li>
<li><code>:aria-expanded="open"</code>: any attribute can be bound. Binding accessibility attributes is the habit to build.</li>
<li><code>@click.outside="open = false"</code>: the <code>.outside</code> modifier listens on the whole document and fires only for clicks <em>outside</em> this element. That is how dropdowns close.</li>
<li><code>@keydown.escape.window</code>: modifiers chain. <code>.window</code> attaches the listener to <code>window</code>.</li>
</ul>
<div class="flow"><span>click button</span><span>open = !open</span><span>x-show effect re-runs</span><span>display toggled</span></div>
<p>All of these read the same reactive <code>open</code> value, so one assignment updates the menu, the button class and the ARIA attribute together.</p>`,
      steps: [
        LAB.code`<p>Give the wrapper <code>&lt;div id="menu"&gt;</code> state: <code>x-data="{ open: false }"</code>.</p>`,
        LAB.code`<p>Make the button <code>id="toggle"</code> flip it: <code>@click="open = !open"</code>, and bind <code>:aria-expanded="open"</code>.</p>`,
        LAB.code`<p>Show the list <code>id="items"</code> only when open with <code>x-show="open"</code>.</p>`,
        LAB.code`<p>Add the class <code>active</code> to the button while open: <code>:class="{ 'active': open }"</code>.</p>`,
        LAB.code`<p>Close the menu when someone clicks outside it: put <code>@click.outside="open = false"</code> on the <code>#menu</code> div.</p>`,
      ],
      starter: LAB.code`<style>
  .active { background: #c8371e; color: white; }
  #items { border: 1px solid #ccc; padding: 8px 20px; margin: 6px 0 0; }
</style>

<div id="menu">
  <button id="toggle">Options</button>
  <ul id="items">
    <li>Edit</li>
    <li>Duplicate</li>
    <li>Delete</li>
  </ul>
</div>
<p id="outside">Somewhere else on the page</p>
`,
      solution: LAB.code`<style>
  .active { background: #c8371e; color: white; }
  #items { border: 1px solid #ccc; padding: 8px 20px; margin: 6px 0 0; }
</style>

<div id="menu" x-data="{ open: false }" @click.outside="open = false">
  <button id="toggle" @click="open = !open" :aria-expanded="open" :class="{ 'active': open }">Options</button>
  <ul id="items" x-show="open">
    <li>Edit</li>
    <li>Duplicate</li>
    <li>Delete</li>
  </ul>
</div>
<p id="outside">Somewhere else on the page</p>
`,
      hints: [
        'Everything reads or writes one boolean, <code>open</code>, declared in <code>x-data</code> on <code>#menu</code>.',
        LAB.code`The list needs <code>x-show="open"</code>; the button needs <code>@click="open = !open"</code>.`,
        LAB.code`<code>@click.outside</code> goes on the element that counts as "inside", which is the whole <code>#menu</code> div, not the button.`,
      ],
      tests: async (t) => {
        t.ok(!t.visible('#items'), 'The menu starts closed');
        await t.click('#toggle');
        t.ok(t.visible('#items'), 'Clicking Options opens the menu');
        t.ok(t.$('#toggle').classList.contains('active'), 'The button gets the "active" class while open');
        t.ok(t.$('#toggle').getAttribute('aria-expanded') === 'true', 'aria-expanded is "true" while open');
        await t.click('#outside');
        t.ok(!t.visible('#items'), 'Clicking outside closes the menu');
        t.ok(!t.$('#toggle').classList.contains('active'), 'The "active" class is removed again');
      },
      try: [
        LAB.code`Add <code>x-transition</code> to the list for a fade and scale animation, with no CSS needed.`,
        LAB.code`Add <code>@keydown.escape.window="open = false"</code> to close it with the Esc key.`,
        LAB.code`Swap <code>x-show</code> for <code>&lt;template x-if="open"&gt;</code>: the list is now removed from the DOM entirely when closed. Inspect the preview to see the difference.`,
      ],
      real: LAB.code`
<p>This exact pattern is the dropdown in Laravel Breeze (<code>resources/views/components/dropdown.blade.php</code>):</p>
<pre><code>&lt;div class="relative" x-data="{ open: false }"
     @click.outside="open = false" @close.stop="open = false"&gt;
    &lt;div @click="open = ! open"&gt;{{ $trigger }}&lt;/div&gt;
    &lt;div x-show="open" x-transition ... style="display: none;"&gt;
        {{ $content }}
    &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p>Note the <code>style="display: none;"</code>: it hides the menu before Alpine loads, so it doesn't flash open. Alpine's <code>x-cloak</code> attribute does the same job with one CSS rule: <code>[x-cloak] { display: none !important; }</code>.</p>`,
    },
    {
      id: 'alpine-model',
      title: 'x-model and getters',
      kind: 'alpine',
      intro: LAB.code`
<p><code>x-model</code> is two-way binding. Alpine does two things for it:</p>
<ol>
<li>It sets the input's value from your state (an effect, like <code>x-text</code>).</li>
<li>It listens for the <code>input</code> event and writes the input's value back into your state.</li>
</ol>
<div class="flow"><span>you type</span><span>input event</span><span>state.title = value</span><span>every effect reading title re-runs</span></div>
<p>Derived values belong in a <strong>getter</strong>, not in a second piece of state. Inside <code>x-data</code>, <code>get remaining() { return 60 - this.title.length }</code> is just a JavaScript getter on the object. Because the proxy tracks reads, an <code>x-text="remaining"</code> automatically depends on <code>title</code> and recalculates as you type. Nothing has to be kept in sync by hand.</p>
<p>Modifiers adjust the binding: <code>x-model.number</code> converts to a number, <code>x-model.trim</code> trims, <code>x-model.debounce.500ms</code> waits until typing pauses, and <code>x-model.lazy</code> only updates on <code>change</code> (when the field loses focus).</p>
<div class="note">Livewire's <code>wire:model</code> works the same way, except the value goes to a PHP property on the server.</div>`,
      steps: [
        LAB.code`<p>The form already has <code>x-data</code> with <code>title: ''</code>. Bind the input <code>id="title"</code> to it with <code>x-model="title"</code>.</p>`,
        LAB.code`<p>Add a getter inside the <code>x-data</code> object: <code>get remaining() { return 60 - this.title.length }</code>.</p>`,
        LAB.code`<p>Show it in <code>&lt;span id="left"&gt;</code> with <code>x-text="remaining"</code>.</p>`,
        LAB.code`<p>Turn the counter red when it goes below zero: on <code>#left</code> add <code>:class="{ 'over': remaining &lt; 0 }"</code>.</p>`,
        LAB.code`<p>Disable the Save button (<code>id="save"</code>) when the title is empty or too long: <code>:disabled="title.trim() === '' || remaining &lt; 0"</code>.</p>`,
      ],
      starter: LAB.code`<style>
  .over { color: #c8371e; font-weight: bold; }
  input { width: 100%; padding: 6px; font-size: 16px; }
</style>

<form x-data="{
    title: '',
    // TODO: add the remaining getter here
}" @submit.prevent>
  <label for="title">Post title</label>
  <input id="title" autocomplete="off">
  <p><span id="left">60</span> characters left</p>
  <button id="save">Save</button>
</form>
`,
      solution: LAB.code`<style>
  .over { color: #c8371e; font-weight: bold; }
  input { width: 100%; padding: 6px; font-size: 16px; }
</style>

<form x-data="{
    title: '',
    get remaining() { return 60 - this.title.length },
}" @submit.prevent>
  <label for="title">Post title</label>
  <input id="title" autocomplete="off" x-model="title">
  <p><span id="left" x-text="remaining" :class="{ 'over': remaining < 0 }">60</span> characters left</p>
  <button id="save" :disabled="title.trim() === '' || remaining < 0">Save</button>
</form>
`,
      hints: [
        LAB.code`Getters are written inside the object: <code>{ title: '', get remaining() { ... } }</code>. Use <code>this.title</code> inside it.`,
        LAB.code`<code>x-text="remaining"</code> on the span, <code>x-model="title"</code> on the input. In attributes you write <code>remaining &lt; 0</code> with a plain <code>&lt;</code> character.`,
        LAB.code`<code>:disabled</code> removes the attribute when the expression is false and adds it when true.`,
      ],
      tests: async (t) => {
        t.ok(t.text('#left') === '60', 'With an empty title, 60 characters are left');
        t.ok(t.$('#save').disabled, 'Save is disabled while the title is empty');
        await t.type('#title', 'Hello Alpine');
        t.ok(t.text('#left') === '48', 'Typing "Hello Alpine" leaves 48');
        t.ok(!t.$('#save').disabled, 'Save is enabled for a valid title');
        await t.type('#title', 'x'.repeat(65));
        t.ok(t.text('#left') === '-5' && t.$('#left').classList.contains('over'), '65 characters shows -5 in red (class "over")');
        t.ok(t.$('#save').disabled, 'Save is disabled when the title is too long');
      },
      try: [
        LAB.code`Change it to <code>x-model.debounce.500ms</code> and type quickly: the counter waits for you to pause.`,
        LAB.code`Add a live preview: <code>&lt;h3 x-text="title || 'Untitled'"&gt;&lt;/h3&gt;</code>.`,
      ],
      real: LAB.code`
<p>In Blade you often start Alpine state from server data. Use <code>@js()</code> so the value is safely encoded as JavaScript:</p>
<pre><code>&lt;form x-data="{ title: @js($post->title) }"&gt;</code></pre>
<p>Never write <code>'{{ $post->title }}'</code> inside <code>x-data</code>: HTML escaping is not JavaScript escaping, and a quote in the title breaks your page.</p>
<p>When the form sits inside a Livewire component, you usually skip Alpine's <code>x-model</code> and use <code>wire:model</code> so the value reaches PHP (the Livewire track covers this).</p>`,
    },
    {
      id: 'alpine-for',
      title: 'Lists with x-for',
      kind: 'alpine',
      intro: LAB.code`
<p><code>x-for</code> repeats a chunk of HTML for each item in an array. It must sit on a <code>&lt;template&gt;</code> tag, and the template must have exactly one root element:</p>
<pre><code>&lt;template x-for="todo in todos" :key="todo.id"&gt;
    &lt;li x-text="todo.text"&gt;&lt;/li&gt;
&lt;/template&gt;</code></pre>
<p>Why a <code>&lt;template&gt;</code>? Its contents are inert: the browser parses them but doesn't render them. Alpine clones the template once per item, gives each clone its own small scope containing <code>todo</code>, and inserts it.</p>
<div class="flow"><span>todos.push(…)</span><span>x-for effect re-runs</span><span>compare :key values</span><span>add / move / remove only changed rows</span></div>
<p><code>:key</code> is how Alpine recognises the same row between renders. With keys, deleting row 2 removes exactly that element; without them, Alpine might reuse elements in the wrong place and an input's text or a checkbox would jump to another row. Use a stable id, never the loop index.</p>
<p>Mutating the array (<code>push</code>, <code>splice</code>) or replacing it (<code>this.todos = this.todos.filter(...)</code>) both trigger the effect, because the array is reactive too.</p>`,
      steps: [
        LAB.code`<p>Inside <code>&lt;ul id="list"&gt;</code>, add a <code>&lt;template x-for="todo in todos" :key="todo.id"&gt;</code> that renders one <code>&lt;li class="todo"&gt;</code> per item.</p>`,
        LAB.code`<p>In each <code>li</code>, show the text with <code>&lt;span x-text="todo.text"&gt;&lt;/span&gt;</code> and a delete button <code>&lt;button class="remove" @click="remove(todo.id)"&gt;×&lt;/button&gt;</code>.</p>`,
        LAB.code`<p>Write the <code>add()</code> method: if <code>this.draft.trim()</code> is not empty, push <code>{ id: this.nextId++, text: this.draft.trim() }</code> and clear <code>draft</code>.</p>`,
        LAB.code`<p>Write <code>remove(id)</code>: <code>this.todos = this.todos.filter(t =&gt; t.id !== id)</code>.</p>`,
        LAB.code`<p>Show the count in <code>&lt;span id="total"&gt;</code> with <code>x-text="todos.length"</code>.</p>`,
      ],
      starter: LAB.code`<div x-data="{
    draft: '',
    nextId: 3,
    todos: [
        { id: 1, text: 'Read about x-for' },
        { id: 2, text: 'Build a todo list' },
    ],
    add() {
        // TODO
    },
    remove(id) {
        // TODO
    },
}">
  <form @submit.prevent="add()">
    <input id="draft" x-model="draft" placeholder="New todo">
    <button id="add">Add</button>
  </form>

  <ul id="list">
    <!-- TODO: x-for here -->
  </ul>

  <p><span id="total">0</span> todos</p>
</div>
`,
      solution: LAB.code`<div x-data="{
    draft: '',
    nextId: 3,
    todos: [
        { id: 1, text: 'Read about x-for' },
        { id: 2, text: 'Build a todo list' },
    ],
    add() {
        const text = this.draft.trim();
        if (text === '') return;
        this.todos.push({ id: this.nextId++, text });
        this.draft = '';
    },
    remove(id) {
        this.todos = this.todos.filter(t => t.id !== id);
    },
}">
  <form @submit.prevent="add()">
    <input id="draft" x-model="draft" placeholder="New todo">
    <button id="add">Add</button>
  </form>

  <ul id="list">
    <template x-for="todo in todos" :key="todo.id">
      <li class="todo">
        <span x-text="todo.text"></span>
        <button class="remove" @click="remove(todo.id)">×</button>
      </li>
    </template>
  </ul>

  <p><span id="total" x-text="todos.length">0</span> todos</p>
</div>
`,
      hints: [
        LAB.code`<code>x-for</code> only works on <code>&lt;template&gt;</code>, and that template needs one root element (the <code>li</code>).`,
        LAB.code`Inside methods, reach the state with <code>this</code>: <code>this.todos.push({ id: this.nextId++, text })</code>.`,
        LAB.code`Clear the input by assigning <code>this.draft = ''</code>. <code>x-model</code> updates the field for you.`,
      ],
      tests: async (t) => {
        t.ok(t.$$('#list .todo').length === 2, 'The two starting todos are listed');
        t.ok(t.text('#total') === '2', 'The total shows 2');
        await t.type('#draft', 'Learn :key');
        await t.submit('form');
        const items = t.$$('#list .todo');
        t.ok(items.length === 3 && items[2].textContent.includes('Learn :key'), 'Adding a todo appends it to the list');
        t.ok(t.$('#draft').value === '', 'The input is cleared after adding');
        await t.type('#draft', '   ');
        await t.submit('form');
        t.ok(t.$$('#list .todo').length === 3, 'Blank todos are ignored');
        await t.click(t.$$('#list .todo')[0].querySelector('.remove'));
        t.ok(t.$$('#list .todo').length === 2 && !t.text('#list').includes('Read about x-for'), 'The × button removes that todo');
        t.ok(t.text('#total') === '2', 'The total follows the list');
      },
      try: [
        LAB.code`Add <code>&lt;p x-show="todos.length === 0"&gt;Nothing to do&lt;/p&gt;</code> for an empty state.`,
        LAB.code`Use <code>x-for="(todo, index) in todos"</code> and show <code>index + 1</code> as a number.`,
        LAB.code`Add a checkbox with <code>x-model="todo.done"</code> in each row: each row binds to its own object.`,
      ],
      real: LAB.code`
<p>In Laravel you often render lists on the server with <code>@foreach</code> instead. Choose by where the data lives:</p>
<ul>
<li><b>Data from the database that needs saving:</b> Blade <code>@foreach</code> inside a Livewire component, with <code>wire:key="todo-{{ $todo->id }}"</code> playing the same role as <code>:key</code>.</li>
<li><b>Purely client-side lists</b> (tags typed into a form, a filter over data already on the page): Alpine <code>x-for</code>, seeded with <code>x-data="{ todos: @js($todos) }"</code>.</li>
</ul>`,
    },
    {
      id: 'alpine-components',
      title: 'Reusable components with Alpine.data',
      kind: 'alpine',
      intro: LAB.code`
<p>Once an <code>x-data</code> object grows past a few lines, move it into JavaScript with <code>Alpine.data()</code>. You register a <em>factory function</em> under a name, then use the name in HTML:</p>
<pre><code>Alpine.data('tabs', (initial = 'one') =&gt; ({
    active: initial,
    init() { /* runs once when the component starts */ },
}))</code></pre>
<pre><code>&lt;div x-data="tabs('two')"&gt; … &lt;/div&gt;</code></pre>
<p>It's a factory, not an object, so every <code>x-data="tabs()"</code> on the page gets its <strong>own</strong> fresh state. Arguments let each instance start differently.</p>
<ul>
<li><code>init()</code> is called automatically before Alpine renders the component, which makes it a good place to read data or set up watchers.</li>
<li><code>this.$refs.name</code> points to the element marked <code>x-ref="name"</code> inside the component, so you don't need <code>querySelector</code>.</li>
<li><code>this.$el</code> is the component's root element; <code>this.$watch('active', fn)</code> runs <code>fn</code> when <code>active</code> changes.</li>
</ul>
<p>Registration must happen before Alpine initialises the HTML. In a real page that means inside <code>document.addEventListener('alpine:init', () =&gt; { ... })</code>. The lab runs your <code>&lt;script&gt;</code> first, so that listener fires straight away here.</p>`,
      steps: [
        LAB.code`<p>In the <code>&lt;script&gt;</code>, register <code>Alpine.data('tabs', (initial = 'details') =&gt; ({ ... }))</code> inside the <code>alpine:init</code> listener.</p>`,
        LAB.code`<p>Give it state <code>active: initial</code>, a method <code>select(name) { this.active = name }</code> and a method <code>isActive(name) { return this.active === name }</code>.</p>`,
        LAB.code`<p>Use it on <b>both</b> tab widgets: the first with <code>x-data="tabs()"</code>, the second with <code>x-data="tabs('reviews')"</code>.</p>`,
        LAB.code`<p>In each widget, the buttons call <code>select('details')</code> / <code>select('reviews')</code> and bind <code>:class="{ 'on': isActive('details') }"</code>; each panel uses <code>x-show="isActive('details')"</code> (or <code>'reviews'</code>).</p>`,
        LAB.code`<p>Add an <code>init()</code> that writes the starting tab into the element marked <code>x-ref="label"</code>: <code>this.$refs.label.textContent = 'Started on ' + this.active</code>.</p>`,
      ],
      starter: LAB.code`<style>
  .tabs button { border: 1px solid #aaa; background: #fff; padding: 6px 12px; }
  .tabs button.on { background: #141210; color: #fff; }
  .panel { border: 1px solid #aaa; padding: 10px; margin-top: -1px; }
  small { color: #777; }
</style>

<script>
  document.addEventListener('alpine:init', () => {
    // TODO: Alpine.data('tabs', ...)
  });
</script>

<div class="tabs" id="first">
  <button class="t-details">Details</button>
  <button class="t-reviews">Reviews</button>
  <div class="panel p-details">Handmade oak desk, 140 × 70 cm.</div>
  <div class="panel p-reviews">★★★★★ "Sturdy and beautiful."</div>
  <small x-ref="label"></small>
</div>

<div class="tabs" id="second">
  <button class="t-details">Details</button>
  <button class="t-reviews">Reviews</button>
  <div class="panel p-details">Walnut chair with a woven seat.</div>
  <div class="panel p-reviews">★★★★☆ "Comfortable for long days."</div>
  <small x-ref="label"></small>
</div>
`,
      solution: LAB.code`<style>
  .tabs button { border: 1px solid #aaa; background: #fff; padding: 6px 12px; }
  .tabs button.on { background: #141210; color: #fff; }
  .panel { border: 1px solid #aaa; padding: 10px; margin-top: -1px; }
  small { color: #777; }
</style>

<script>
  document.addEventListener('alpine:init', () => {
    Alpine.data('tabs', (initial = 'details') => ({
      active: initial,
      init() {
        this.$refs.label.textContent = 'Started on ' + this.active;
      },
      select(name) {
        this.active = name;
      },
      isActive(name) {
        return this.active === name;
      },
    }));
  });
</script>

<div class="tabs" id="first" x-data="tabs()">
  <button class="t-details" @click="select('details')" :class="{ 'on': isActive('details') }">Details</button>
  <button class="t-reviews" @click="select('reviews')" :class="{ 'on': isActive('reviews') }">Reviews</button>
  <div class="panel p-details" x-show="isActive('details')">Handmade oak desk, 140 × 70 cm.</div>
  <div class="panel p-reviews" x-show="isActive('reviews')">★★★★★ "Sturdy and beautiful."</div>
  <small x-ref="label"></small>
</div>

<div class="tabs" id="second" x-data="tabs('reviews')">
  <button class="t-details" @click="select('details')" :class="{ 'on': isActive('details') }">Details</button>
  <button class="t-reviews" @click="select('reviews')" :class="{ 'on': isActive('reviews') }">Reviews</button>
  <div class="panel p-details" x-show="isActive('details')">Walnut chair with a woven seat.</div>
  <div class="panel p-reviews" x-show="isActive('reviews')">★★★★☆ "Comfortable for long days."</div>
  <small x-ref="label"></small>
</div>
`,
      hints: [
        LAB.code`The second argument of <code>Alpine.data</code> is a function that <em>returns</em> an object: <code>(initial = 'details') =&gt; ({ active: initial, ... })</code>. Note the parentheses around the object.`,
        LAB.code`Inside methods use <code>this.active</code>; inside HTML attributes just <code>active</code> or <code>isActive('details')</code>.`,
        LAB.code`<code>init() { this.$refs.label.textContent = 'Started on ' + this.active; }</code>`,
      ],
      tests: async (t) => {
        const first = t.$('#first'), second = t.$('#second');
        t.ok(t.visible(first.querySelector('.p-details')) && !t.visible(first.querySelector('.p-reviews')), 'The first widget starts on Details');
        t.ok(t.visible(second.querySelector('.p-reviews')) && !t.visible(second.querySelector('.p-details')), "The second widget starts on Reviews (tabs('reviews'))");
        await t.click(first.querySelector('.t-reviews'));
        t.ok(t.visible(first.querySelector('.p-reviews')) && first.querySelector('.t-reviews').classList.contains('on'), 'Clicking Reviews in the first widget switches it and highlights the tab');
        t.ok(t.visible(second.querySelector('.p-reviews')) && !t.visible(second.querySelector('.p-details')), 'The second widget is unaffected: each instance has its own state');
        t.ok(first.querySelector('small').textContent.trim() === 'Started on details' && second.querySelector('small').textContent.trim() === 'Started on reviews', 'init() wrote the starting tab into x-ref="label"');
      },
      try: [
        LAB.code`Add <code>this.$watch('active', value =&gt; console.log('now on', value))</code> inside <code>init()</code> and open your browser console.`,
        LAB.code`Add a third tab without touching the JavaScript: the component already handles any name.`,
      ],
      real: LAB.code`
<p>In a Vite-built app, put components in their own files and register them before <code>Alpine.start()</code>:</p>
<pre><code>// resources/js/components/tabs.js
export default (initial = 'details') =&gt; ({ active: initial, /* … */ })

// resources/js/app.js
import Alpine from 'alpinejs'
import tabs from './components/tabs'
Alpine.data('tabs', tabs)
Alpine.start()</code></pre>
<p>With Livewire 3, Alpine is started by Livewire, so register inside <code>document.addEventListener('alpine:init', …)</code> in a script loaded before <code>@livewireScripts</code>. For markup reuse, wrap the HTML in a Blade component (<code>resources/views/components/tabs.blade.php</code>) and keep the behaviour in <code>Alpine.data</code>.</p>`,
    },
    {
      id: 'alpine-store-events',
      title: 'Global state: $store and $dispatch',
      kind: 'alpine',
      intro: LAB.code`
<p>Each <code>x-data</code> component is an island. When two separate parts of the page need to share information, a header cart badge and a product card for example, you have two tools:</p>
<h3>1. A global store</h3>
<pre><code>Alpine.store('cart', { items: [], add(p) { this.items.push(p) } })</code></pre>
<p>Any component reads it with <code>$store.cart.items</code> and calls <code>$store.cart.add(…)</code>. The store is reactive like <code>x-data</code>, so every effect that read it re-runs when it changes. Use this for <b>shared state</b>.</p>
<h3>2. Events</h3>
<p><code>$dispatch('added', { name: 'Desk' })</code> fires a normal browser <code>CustomEvent</code> that bubbles up the DOM. Another component listens with <code>@added.window="…"</code> and reads the payload as <code>$event.detail</code>. Use this for <b>"something happened" notifications</b> such as toasts.</p>
<div class="flow"><span>click Add</span><span>$store.cart.add()</span><span>badge re-renders</span><span>$dispatch('added')</span><span>toast listens on window</span></div>
<p>Livewire uses the same browser events: <code>$this-&gt;dispatch('saved')</code> in PHP reaches <code>@saved.window</code> in Alpine. You'll use that in the Livewire track.</p>`,
      steps: [
        LAB.code`<p>In the script, register the store: <code>Alpine.store('cart', { items: [], add(name) { this.items.push(name) }, get count() { return this.items.length } })</code>.</p>`,
        LAB.code`<p>In the header, show <code>$store.cart.count</code> inside <code>&lt;span id="badge"&gt;</code> with <code>x-text</code>.</p>`,
        LAB.code`<p>Each product button (<code>class="buy"</code>) is inside its own <code>x-data</code>. On click, call <code>$store.cart.add(name)</code> and then <code>$dispatch('added', { name })</code>.</p>`,
        LAB.code`<p>The toast <code>&lt;div id="toast"&gt;</code> has <code>x-data="{ message: '' }"</code>. Listen with <code>@added.window="message = $event.detail.name + ' added to cart'"</code>, show it with <code>x-show="message"</code> and <code>x-text="message"</code>.</p>`,
      ],
      starter: LAB.code`<script>
  document.addEventListener('alpine:init', () => {
    // TODO: Alpine.store('cart', { ... })
  });
</script>

<header style="display:flex;justify-content:space-between;border-bottom:1px solid #ccc;padding-bottom:6px">
  <b>Workshop store</b>
  <span x-data>Cart: <span id="badge">0</span></span>
</header>

<div class="product" x-data="{ name: 'Oak desk' }">
  <h3 x-text="name"></h3>
  <button class="buy">Add to cart</button>
</div>

<div class="product" x-data="{ name: 'Walnut chair' }">
  <h3 x-text="name"></h3>
  <button class="buy">Add to cart</button>
</div>

<div id="toast" x-data="{ message: '' }" style="background:#141210;color:#fff;padding:8px;margin-top:10px">
</div>
`,
      solution: LAB.code`<script>
  document.addEventListener('alpine:init', () => {
    Alpine.store('cart', {
      items: [],
      add(name) { this.items.push(name); },
      get count() { return this.items.length; },
    });
  });
</script>

<header style="display:flex;justify-content:space-between;border-bottom:1px solid #ccc;padding-bottom:6px">
  <b>Workshop store</b>
  <span x-data>Cart: <span id="badge" x-text="$store.cart.count">0</span></span>
</header>

<div class="product" x-data="{ name: 'Oak desk' }">
  <h3 x-text="name"></h3>
  <button class="buy" @click="$store.cart.add(name); $dispatch('added', { name })">Add to cart</button>
</div>

<div class="product" x-data="{ name: 'Walnut chair' }">
  <h3 x-text="name"></h3>
  <button class="buy" @click="$store.cart.add(name); $dispatch('added', { name })">Add to cart</button>
</div>

<div id="toast" x-data="{ message: '' }" @added.window="message = $event.detail.name + ' added to cart'"
     x-show="message" x-text="message" style="background:#141210;color:#fff;padding:8px;margin-top:10px">
</div>
`,
      hints: [
        LAB.code`A store is a plain object passed to <code>Alpine.store('cart', {...})</code>. Getters work there too.`,
        LAB.code`Two statements in one <code>@click</code> are separated with <code>;</code>.`,
        LAB.code`<code>$dispatch</code> events bubble from the button upward; the toast isn't an ancestor, so it must listen on <code>window</code>: <code>@added.window</code>.`,
      ],
      tests: async (t) => {
        t.ok(window.Alpine && window.Alpine.store('cart') && Array.isArray(window.Alpine.store('cart').items), "A store named 'cart' with an items array exists");
        const before = window.Alpine.store('cart') ? window.Alpine.store('cart').items.length : 0;
        t.ok(t.text('#badge') === String(before), 'The badge shows the cart count');
        t.ok(!t.visible('#toast'), 'The toast is hidden until something is added');
        const buys = t.$$('.buy');
        await t.click(buys[0]);
        await t.click(buys[1]);
        t.ok(t.text('#badge') === String(before + 2), 'Adding two products updates the badge in another component');
        t.ok(t.visible('#toast') && t.text('#toast') === 'Walnut chair added to cart', 'The toast heard the "added" event and shows the last product');
        if (window.Alpine && window.Alpine.store('cart')) window.Alpine.store('cart').items.splice(before);
      },
      try: [
        LAB.code`Hide the toast again after 2 seconds: <code>@added.window="message = …; setTimeout(() =&gt; message = '', 2000)"</code>.`,
        LAB.code`Show the cart's items in a list in the header with <code>x-for="item in $store.cart.items"</code>.`,
      ],
      real: LAB.code`
<p>Stores are often seeded from Blade, and can be saved between visits with the official persist plugin:</p>
<pre><code>Alpine.store('cart', {
    items: Alpine.$persist([]).as('cart_items'),   // localStorage
})</code></pre>
<p>Livewire bridges both ways:</p>
<pre><code>// PHP, inside a Livewire component
$this-&gt;dispatch('added', name: $product-&gt;name);

&lt;!-- Blade: Alpine hears it --&gt;
&lt;div x-data @added.window="…$event.detail.name…"&gt;</code></pre>
<p>and from Alpine to Livewire: <code>$dispatch('cart-updated')</code> reaches a PHP method marked <code>#[On('cart-updated')]</code>.</p>`,
    },
    {
      id: 'alpine-search',
      title: 'Live filtering with $watch and debounce',
      kind: 'alpine',
      intro: LAB.code`
<p>A search box that filters a list shows how the reactive pieces combine:</p>
<div class="flow"><span>x-model.debounce</span><span>query changes</span><span>getter filtered recalculates</span><span>x-for re-renders</span></div>
<p>The filtered list is a <strong>getter</strong>: <code>get filtered() { return this.people.filter(…) }</code>. You never store the filtered result, so it can't drift out of sync with <code>query</code> or <code>people</code>.</p>
<p><code>x-model.debounce.300ms</code> delays writing to <code>query</code> until the user has paused typing for 300 ms. With a client-side filter that's optional. With a server search (Livewire's <code>wire:model.live.debounce.300ms</code>) it saves one request per keystroke.</p>
<p><code>$watch('query', value =&gt; …)</code> runs a side effect when a value changes. Use it for things that aren't rendering, such as remembering the search in <code>localStorage</code> or resetting a page number. If you're computing a value, a getter is the better tool.</p>
<div class="warn">Don't use <code>$watch</code> to update another piece of state that could have been a getter. That is the most common Alpine mistake, and it creates bugs where two values disagree.</div>`,
      steps: [
        LAB.code`<p>Bind the search input <code>id="q"</code> with <code>x-model.debounce.200ms="query"</code>.</p>`,
        LAB.code`<p>Add a getter <code>filtered</code> that returns people whose <code>name</code> or <code>role</code> includes <code>this.query</code>, case-insensitive (lowercase both sides).</p>`,
        LAB.code`<p>Loop over <code>filtered</code> (not <code>people</code>) with <code>x-for</code>, rendering <code>&lt;li class="person"&gt;</code> with the name and role.</p>`,
        LAB.code`<p>Show <code>&lt;p id="none"&gt;</code> only when nothing matches: <code>x-show="filtered.length === 0"</code>.</p>`,
        LAB.code`<p>In <code>init()</code>, watch the query and count searches: <code>this.$watch('query', () =&gt; this.searches++)</code>. Show <code>searches</code> in <code>#searches</code>.</p>`,
      ],
      starter: LAB.code`<div x-data="{
    query: '',
    searches: 0,
    people: [
        { id: 1, name: 'Taylor', role: 'Framework author' },
        { id: 2, name: 'Caleb', role: 'Livewire & Alpine' },
        { id: 3, name: 'Freek', role: 'Spatie packages' },
        { id: 4, name: 'Samuel', role: 'Tenancy package' },
    ],
    init() {
        // TODO: $watch
    },
    // TODO: get filtered() { ... }
}">
  <input id="q" placeholder="Search people or roles">
  <ul id="results">
    <!-- TODO: x-for over filtered -->
  </ul>
  <p id="none">No matches.</p>
  <small>Searches so far: <span id="searches">0</span></small>
</div>
`,
      solution: LAB.code`<div x-data="{
    query: '',
    searches: 0,
    people: [
        { id: 1, name: 'Taylor', role: 'Framework author' },
        { id: 2, name: 'Caleb', role: 'Livewire & Alpine' },
        { id: 3, name: 'Freek', role: 'Spatie packages' },
        { id: 4, name: 'Samuel', role: 'Tenancy package' },
    ],
    init() {
        this.$watch('query', () => this.searches++);
    },
    get filtered() {
        const q = this.query.toLowerCase();
        return this.people.filter(p =>
            p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
        );
    },
}">
  <input id="q" placeholder="Search people or roles" x-model.debounce.200ms="query">
  <ul id="results">
    <template x-for="person in filtered" :key="person.id">
      <li class="person"><b x-text="person.name"></b> · <span x-text="person.role"></span></li>
    </template>
  </ul>
  <p id="none" x-show="filtered.length === 0">No matches.</p>
  <small>Searches so far: <span id="searches" x-text="searches">0</span></small>
</div>
`,
      hints: [
        LAB.code`<code>get filtered() { const q = this.query.toLowerCase(); return this.people.filter(p =&gt; …) }</code>`,
        LAB.code`Inside the filter: <code>p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)</code>.`,
        LAB.code`The debounce means the checks wait briefly after typing. That is expected.`,
      ],
      tests: async (t) => {
        t.ok(t.$$('#results .person').length === 4, 'All four people are listed at first');
        t.ok(!t.visible('#none'), '"No matches" is hidden while there are results');
        await t.type('#q', 'SPATIE');
        await t.wait(300);
        t.ok(t.$$('#results .person').length === 1 && t.text('#results').includes('Freek'), 'Searching "SPATIE" (any case) matches by role and shows only Freek');
        await t.type('#q', 'zzz');
        await t.wait(300);
        t.ok(t.$$('#results .person').length === 0 && t.visible('#none'), 'A search with no results shows "No matches"');
        t.ok(Number(t.text('#searches')) >= 2, '$watch counted the searches');
      },
      try: [
        LAB.code`Highlight the query in each name. Hint: <code>x-html</code> with a replace, but only ever with your own data, never with user input.`,
        LAB.code`Remember the last search: in <code>init()</code> read <code>localStorage.q</code>, and in the watcher save it.`,
      ],
      real: LAB.code`
<p>Client-side filtering is right when all the data is already on the page (tens to a few hundred rows). For a database table, filter on the server instead. The Livewire version is almost identical in markup:</p>
<pre><code>&lt;input wire:model.live.debounce.300ms="search"&gt;

// app/Livewire/People.php
public string $search = '';
public function render() {
    return view('livewire.people', [
        'people' =&gt; Person::where('name', 'like', "%{$this-&gt;search}%")-&gt;get(),
    ]);
}</code></pre>`,
    },
  ],
});
