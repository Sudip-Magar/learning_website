LAB.track({
  id: 'react',
  title: 'React',
  group: 'react',
  realTitle: 'In a real project',
  blurb: 'Components, JSX, props, state, effects and hooks: how React turns state into UI and keeps it in sync.',
  lessons: [
    {
      id: 'react-components',
      title: 'Components, JSX and state',
      kind: 'react',
      intro: LAB.code`
<p>A React <b>component</b> is a JavaScript function that returns a description of UI. The description is written in <b>JSX</b>, HTML-like syntax that a compiler (Babel here, or Vite/Next in a real project) turns into plain function calls:</p>
<pre><code>&lt;button className="big"&gt;Hi&lt;/button&gt;
// compiles to
jsx("button", { className: "big", children: "Hi" })</code></pre>
<p>Those calls return plain objects ("React elements"). React compares the new objects with the previous ones and changes only the DOM nodes that differ. You never touch the DOM yourself.</p>
<div class="flow"><span>state changes</span><span>React calls your function again</span><span>new elements</span><span>diff with last render</span><span>patch the DOM</span></div>
<p><b>State</b> is data that survives between renders. <code>useState(0)</code> returns the current value and a setter. Calling the setter schedules a re-render; on the next call <code>useState</code> hands back the new value.</p>
<pre><code>const [count, setCount] = useState(0);</code></pre>
<div class="note">The <b>Preview</b> runs your <code>App.jsx</code> with React 19: the lab compiles it with Babel and mounts it with <code>createRoot(document.getElementById('root')).render(&lt;App /&gt;)</code>, the same thing <code>main.jsx</code> does in a Vite project.</div>
<div class="warn">JSX uses <code>className</code>, not <code>class</code>, and <code>onClick={fn}</code> with a function, not a string.</div>`,
      steps: [
        LAB.code`<p>Import the hook at the top: <code>import { useState } from 'react';</code></p>`,
        LAB.code`<p>Inside <code>App</code>, create state: <code>const [count, setCount] = useState(0);</code></p>`,
        LAB.code`<p>Show <code>{count}</code> inside the <code>&lt;span id="count"&gt;</code>. Curly braces put a JavaScript expression into JSX.</p>`,
        LAB.code`<p>Give the <b>+1</b> button <code>onClick={() =&gt; setCount(count + 1)}</code> and the <b>Reset</b> button one that sets it back to 0.</p>`,
      ],
      starter: { 'App.jsx': LAB.code`// TODO: import useState from 'react'

export default function App() {
  // TODO: const [count, setCount] = ...

  return (
    <div className="card">
      <h1>Clicks: <span id="count">?</span></h1>
      <button id="inc">+1</button>
      <button id="reset">Reset</button>
    </div>
  );
}
`, 'styles.css': LAB.code`.card { font-family: system-ui; }
button { font: inherit; padding: 6px 14px; margin-right: 6px; }
` },
      solution: { 'App.jsx': LAB.code`import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h1>Clicks: <span id="count">{count}</span></h1>
      <button id="inc" onClick={() => setCount(count + 1)}>+1</button>
      <button id="reset" onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`, 'styles.css': LAB.code`.card { font-family: system-ui; }
button { font: inherit; padding: 6px 14px; margin-right: 6px; }
` },
      hints: [
        LAB.code`<code>useState</code> is a named export of <code>react</code>: <code>import { useState } from 'react';</code>`,
        LAB.code`Pass a function to <code>onClick</code>. <code>onClick={setCount(count + 1)}</code> would call it during render, which loops forever.`,
        LAB.code`<code>&lt;span id="count"&gt;{count}&lt;/span&gt;</code>`,
      ],
      tests: async (t) => {
        t.ok(t.text('#count') === '0', 'The count starts at 0 (shows "' + t.text('#count') + '")');
        await t.click('#inc'); await t.click('#inc'); await t.click('#inc');
        t.ok(t.text('#count') === '3', 'Three clicks on +1 show 3');
        await t.click('#reset');
        t.ok(t.text('#count') === '0', 'Reset goes back to 0');
        t.ok(t.errors().length === 0, 'No errors in the console');
      },
      try: [
        LAB.code`Add <code>console.log('render', count)</code> at the top of <code>App</code> and open the Console tab while clicking. Your function runs again on every state change.`,
        LAB.code`Change the handler to <code>() =&gt; { setCount(count + 1); setCount(count + 1); }</code>. One click adds only 1, because <code>count</code> is a snapshot of this render. Then try <code>setCount(c =&gt; c + 1)</code> twice.`,
      ],
      real: LAB.code`
<p>Start a React project with Vite:</p>
<pre><code>npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev</code></pre>
<p><code>src/main.jsx</code> mounts the app with <code>createRoot(document.getElementById('root')).render(&lt;App /&gt;)</code>, and <code>src/App.jsx</code> is where you write this code. Install the React DevTools browser extension to inspect components and their state.</p>`,
    },
    {
      id: 'react-props',
      title: 'Props and composition',
      kind: 'react',
      intro: LAB.code`
<p>Components become useful when you can <b>configure</b> them. Attributes you write on a component's tag are collected into one object, <b>props</b>, and passed to your function as its first argument:</p>
<pre><code>&lt;ProductCard name="Notebook" price={6} /&gt;
// React calls
ProductCard({ name: "Notebook", price: 6 })</code></pre>
<p>Strings go in quotes; anything else (numbers, booleans, arrays, functions) goes in curly braces. <code>price="6"</code> would pass the <em>string</em> "6".</p>
<p>Most components destructure props right in the parameter list, and give <b>default values</b> there too. A default only kicks in when the prop is <code>undefined</code> (not passed):</p>
<pre><code>function ProductCard({ name, price, currency = '€', inStock = true }) { … }</code></pre>
<h4>children: components that wrap other components</h4>
<p>Whatever you put <em>between</em> the opening and closing tag arrives as a special prop called <code>children</code>. A layout component can place it anywhere without knowing what it is. This is <b>composition</b>, React's answer to inheritance:</p>
<pre><code>&lt;Panel title="Shop"&gt;
  &lt;ProductCard … /&gt;      // → props.children
&lt;/Panel&gt;</code></pre>
<div class="flow"><span>App renders &lt;Panel&gt;</span><span>React calls Panel({ title, children })</span><span>Panel puts {children} in its JSX</span><span>React calls each ProductCard</span></div>
<p>Notice that App creates the ProductCard <em>elements</em>, but React only calls the <code>ProductCard</code> function when Panel actually places them in its output. If Panel ignores <code>children</code>, those cards never render.</p>
<h4>One component per file</h4>
<p>Each file is an ES module. <code>export default function ProductCard</code> in <code>ProductCard.jsx</code> is imported with <code>import ProductCard from './ProductCard.jsx'</code>. Component names start with a capital letter: lowercase tags (<code>&lt;article&gt;</code>) are HTML elements, capitalised ones (<code>&lt;ProductCard&gt;</code>) are your functions.</p>
<div class="warn"><b>Props are read-only.</b> Data flows down: the parent owns the values, the child only displays them. In development React freezes the props object, so <code>props.price = 0</code> throws. If a value must change, it becomes <em>state</em> somewhere (next lessons).</div>`,
      steps: [
        LAB.code`<p>In <code>ProductCard.jsx</code>, destructure the props in the parameter list: <code>{ name, price, currency = '€', inStock = true }</code>.</p>`,
        LAB.code`<p>Fill the card: <code>{name}</code> in the <code>&lt;h3&gt;</code>, <code>{currency}{price}</code> in <code>.price</code>, and <code>{inStock ? 'In stock' : 'Sold out'}</code> in <code>.stock</code>.</p>`,
        LAB.code`<p>In <code>Panel.jsx</code>, also take <code>children</code> from the props and render <code>{children}</code> inside <code>.panel-body</code>.</p>`,
        LAB.code`<p>In <code>App.jsx</code>, add two more cards inside the Panel: a <b>Notebook</b> costing <code>6</code> with <code>currency="$"</code>, and <b>Headphones</b> costing <code>89</code> with <code>inStock={false}</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import Panel from './Panel.jsx';
import ProductCard from './ProductCard.jsx';

export default function App() {
  return (
    <Panel title="Shop">
      <ProductCard name="Desk lamp" price={39} />
      {/* TODO: a Notebook for 6 in dollars, and Headphones for 89 that are sold out */}
    </Panel>
  );
}
`,
        'ProductCard.jsx': LAB.code`// TODO: destructure the props: { name, price, currency = '€', inStock = true }
export default function ProductCard(props) {
  return (
    <article className="product">
      <h3>{/* TODO: name */}</h3>
      <p className="price">{/* TODO: currency then price */}</p>
      <p className="stock">{/* TODO: 'In stock' or 'Sold out' */}</p>
    </article>
  );
}
`,
        'Panel.jsx': LAB.code`export default function Panel({ title }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="panel-body">
        {/* TODO: render the children here */}
      </div>
    </section>
  );
}
`,
        'styles.css': LAB.code`.panel { font-family: system-ui; border: 1px solid #ddd; border-radius: 10px; padding: 12px 16px; }
.panel-body { display: flex; gap: 12px; flex-wrap: wrap; }
.product { border: 1px solid #eee; border-radius: 8px; padding: 8px 12px; min-width: 140px; }
.product h3 { margin: 0 0 4px; font-size: 16px; }
.price { font-weight: 600; margin: 0; }
.stock { color: #666; margin: 4px 0 0; font-size: 13px; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import Panel from './Panel.jsx';
import ProductCard from './ProductCard.jsx';

export default function App() {
  return (
    <Panel title="Shop">
      <ProductCard name="Desk lamp" price={39} />
      <ProductCard name="Notebook" price={6} currency="$" />
      <ProductCard name="Headphones" price={89} inStock={false} />
    </Panel>
  );
}
`,
        'ProductCard.jsx': LAB.code`export default function ProductCard({ name, price, currency = '€', inStock = true }) {
  return (
    <article className="product">
      <h3>{name}</h3>
      <p className="price">{currency}{price}</p>
      <p className="stock">{inStock ? 'In stock' : 'Sold out'}</p>
    </article>
  );
}
`,
        'Panel.jsx': LAB.code`export default function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="panel-body">
        {children}
      </div>
    </section>
  );
}
`,
        'styles.css': LAB.code`.panel { font-family: system-ui; border: 1px solid #ddd; border-radius: 10px; padding: 12px 16px; }
.panel-body { display: flex; gap: 12px; flex-wrap: wrap; }
.product { border: 1px solid #eee; border-radius: 8px; padding: 8px 12px; min-width: 140px; }
.product h3 { margin: 0 0 4px; font-size: 16px; }
.price { font-weight: 600; margin: 0; }
.stock { color: #666; margin: 4px 0 0; font-size: 13px; }
`,
      },
      hints: [
        LAB.code`Destructuring with defaults: <code>function ProductCard({ name, price, currency = '€', inStock = true })</code>. Then use <code>name</code>, not <code>props.name</code>.`,
        LAB.code`If no cards appear at all, Panel is dropping them: <code>function Panel({ title, children })</code> and <code>{children}</code> inside <code>.panel-body</code>.`,
        LAB.code`Non-string props use braces: <code>price={6}</code>, <code>inStock={false}</code>. <code>inStock="false"</code> is the string "false", which is truthy.`,
      ],
      tests: async (t) => {
        const cards = t.$$('.panel .product');
        const part = (c, s) => ((c.querySelector(s) || {}).textContent || '').trim();
        t.ok(t.text('.panel h2') === 'Shop', 'The panel shows its title "Shop"');
        t.ok(cards.length === 3, 'Panel renders its children: 3 .product cards inside .panel (found ' + cards.length + ')');
        const names = cards.map((c) => part(c, 'h3')).join(', ');
        t.ok(names === 'Desk lamp, Notebook, Headphones', 'The cards show the names Desk lamp, Notebook, Headphones (got "' + names + '")');
        const prices = cards.map((c) => part(c, '.price')).join(' ');
        t.ok(prices === '€39 $6 €89', 'Prices use the currency prop, defaulting to €: "€39 $6 €89" (got "' + prices + '")');
        const stock = cards.map((c) => part(c, '.stock')).join(', ');
        t.ok(stock === 'In stock, In stock, Sold out', 'inStock defaults to true; only Headphones is "Sold out" (got "' + stock + '")');
        t.ok(t.errors().length === 0, 'No errors in the console');
      },
      try: [
        LAB.code`In <code>ProductCard</code>, take <code>props</code> again and add <code>props.price = 0;</code> before the return. The app crashes with "Cannot assign to read only property": React froze the props object.`,
        LAB.code`Write <code>price="6"</code> instead of <code>price={6}</code>. It still looks the same, but it is a string now: try <code>{price + 1}</code> and you get "61".`,
        LAB.code`Put a <code>&lt;p&gt;Free shipping over €50&lt;/p&gt;</code> inside the <code>&lt;Panel&gt;</code> too. Panel doesn't care what its children are.`,
      ],
      real: LAB.code`
<p>In a Vite project components usually live in <code>src/components/ProductCard.jsx</code>, one per file, and are imported where needed (you can also leave the <code>.jsx</code> extension out of the import). Some teams prefer named exports (<code>export function ProductCard</code>) because the name is then the same everywhere.</p>
<p>In the React DevTools <b>Components</b> tab you can click any component and see its current props. With TypeScript you would describe the props with a type: <code>function ProductCard({ name, price }: { name: string; price: number })</code>, and the editor flags a missing or wrong prop before you even run the app.</p>`,
    },
    {
      id: 'react-lists',
      title: 'Lists, keys and conditional rendering',
      kind: 'react',
      intro: LAB.code`
<p>JSX is just JavaScript, so there is no special loop or if syntax. To render a list you turn an <b>array of data into an array of elements</b> with <code>map</code>, and React renders the array:</p>
<pre><code>&lt;ul&gt;
  {items.map((item) =&gt; &lt;TodoRow key={item.id} text={item.text} /&gt;)}
&lt;/ul&gt;</code></pre>
<h4>Why keys? Reconciliation</h4>
<p>After every render React compares the new element tree with the previous one (<b>reconciliation</b>) to decide which DOM nodes and which component instances to keep. For lists it matches old and new children <b>by key</b>. A component's state belongs to its position + key, not to the data you passed in:</p>
<div class="flow"><span>new list rendered</span><span>match children by key</span><span>same key: keep instance + state, update props</span><span>new key: mount</span><span>missing key: unmount</span></div>
<p>If you use the array <b>index</b> as key and insert an item at the top, every item shifts one index down. React sees key 0, 1, 2 again and happily reuses the old instances: the state that belonged to row "Learn CSS" (index 1) now sits on whatever row has index 1. Ticks, typed text and focus stick to the wrong row. A stable id from your data (<code>key={item.id}</code>) keeps state attached to the right item. Keys only need to be unique among siblings.</p>
<div class="note">Without any key, React warns in the console: <i>Each child in a list should have a unique "key" prop</i>, and falls back to the index.</div>
<h4>Conditionals</h4>
<pre><code>{done &amp;&amp; &lt;span&gt;done&lt;/span&gt;}             // render or nothing
{n === 1 ? '1 task' : n + ' tasks'}     // pick one of two
if (items.length === 0) return &lt;p&gt;Empty&lt;/p&gt;;  // early return</code></pre>
<p><code>false</code>, <code>null</code> and <code>undefined</code> render nothing. Careful: <code>0</code> is rendered, so <code>{items.length &amp;&amp; …}</code> shows a "0" when empty; write <code>{items.length &gt; 0 &amp;&amp; …}</code>.</p>`,
      steps: [
        LAB.code`<p>In <code>TodoRow.jsx</code>, show <code>&lt;span className="tag"&gt;done&lt;/span&gt;</code> only when <code>done</code> is true, using <code>&amp;&amp;</code>.</p>`,
        LAB.code`<p>In <code>App.jsx</code>, at the top of <code>TodoList</code>, add an early return: if <code>items.length === 0</code>, return <code>&lt;p id="empty"&gt;Nothing to do&lt;/p&gt;</code>.</p>`,
        LAB.code`<p>Fix the key: the list uses <code>key={index}</code>. Change it to <code>key={item.id}</code>. (Run it first with the index key: tick "Learn CSS", press <b>Add to top</b>, and watch the tick jump.)</p>`,
        LAB.code`<p>Fill <code>#summary</code> with a ternary: <code>'1 task'</code> when there is one item, otherwise <code>items.length + ' tasks'</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState } from 'react';
import TodoRow from './TodoRow.jsx';

const START = [
  { id: 1, text: 'Learn HTML' },
  { id: 2, text: 'Learn CSS' },
  { id: 3, text: 'Learn React' },
];

function TodoList({ items }) {
  // TODO: early return <p id="empty">Nothing to do</p> when there are no items

  return (
    <ul id="list">
      {/* TODO: the index is not a stable identity. Use item.id as the key */}
      {items.map((item, index) => (
        <TodoRow key={index} text={item.text} />
      ))}
    </ul>
  );
}

export default function App() {
  const [items, setItems] = useState(START);
  const [nextId, setNextId] = useState(4);

  function addToTop() {
    setItems([{ id: nextId, text: 'New task ' + nextId }, ...items]);
    setNextId(nextId + 1);
  }

  return (
    <div>
      <button id="add-top" onClick={addToTop}>Add to top</button>
      <button id="clear" onClick={() => setItems([])}>Clear all</button>
      <p id="summary">{/* TODO: '1 task' or 'N tasks' */}</p>
      <TodoList items={items} />
    </div>
  );
}
`,
        'TodoRow.jsx': LAB.code`import { useState } from 'react';

// Each row has its OWN state: React keeps it as long as the row keeps its key.
export default function TodoRow({ text }) {
  const [done, setDone] = useState(false);

  return (
    <li className={done ? 'done' : ''}>
      <label>
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        {text}
      </label>
      {/* TODO: <span className="tag">done</span>, only when done */}
    </li>
  );
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
button { font: inherit; margin-right: 6px; }
li.done label { text-decoration: line-through; color: #888; }
.tag { margin-left: 8px; font-size: 12px; background: #e6f4ea; color: #1e6b34; padding: 1px 6px; border-radius: 6px; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState } from 'react';
import TodoRow from './TodoRow.jsx';

const START = [
  { id: 1, text: 'Learn HTML' },
  { id: 2, text: 'Learn CSS' },
  { id: 3, text: 'Learn React' },
];

function TodoList({ items }) {
  if (items.length === 0) {
    return <p id="empty">Nothing to do</p>;
  }

  return (
    <ul id="list">
      {items.map((item) => (
        <TodoRow key={item.id} text={item.text} />
      ))}
    </ul>
  );
}

export default function App() {
  const [items, setItems] = useState(START);
  const [nextId, setNextId] = useState(4);

  function addToTop() {
    setItems([{ id: nextId, text: 'New task ' + nextId }, ...items]);
    setNextId(nextId + 1);
  }

  return (
    <div>
      <button id="add-top" onClick={addToTop}>Add to top</button>
      <button id="clear" onClick={() => setItems([])}>Clear all</button>
      <p id="summary">{items.length === 1 ? '1 task' : items.length + ' tasks'}</p>
      <TodoList items={items} />
    </div>
  );
}
`,
        'TodoRow.jsx': LAB.code`import { useState } from 'react';

// Each row has its OWN state: React keeps it as long as the row keeps its key.
export default function TodoRow({ text }) {
  const [done, setDone] = useState(false);

  return (
    <li className={done ? 'done' : ''}>
      <label>
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        {text}
      </label>
      {done && <span className="tag">done</span>}
    </li>
  );
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
button { font: inherit; margin-right: 6px; }
li.done label { text-decoration: line-through; color: #888; }
.tag { margin-left: 8px; font-size: 12px; background: #e6f4ea; color: #1e6b34; padding: 1px 6px; border-radius: 6px; }
`,
      },
      hints: [
        LAB.code`<code>{done &amp;&amp; &lt;span className="tag"&gt;done&lt;/span&gt;}</code>: when <code>done</code> is false the expression is <code>false</code>, which renders nothing.`,
        LAB.code`An early return is a plain <code>if</code> before the main <code>return</code>: <code>if (items.length === 0) return &lt;p id="empty"&gt;Nothing to do&lt;/p&gt;;</code>`,
        LAB.code`The key goes on the outermost element returned from <code>map</code>: <code>&lt;TodoRow key={item.id} text={item.text} /&gt;</code>. You don't need the <code>index</code> parameter anymore.`,
      ],
      tests: async (t) => {
        const rows = () => t.$$('#list li');
        const label = (li) => ((li.querySelector('label') || li).textContent || '').trim();
        const row = (s) => rows().find((li) => label(li) === s);
        t.ok(rows().map(label).join(', ') === 'Learn HTML, Learn CSS, Learn React', 'The list renders the 3 starting todos in order');
        t.ok(t.text('#summary') === '3 tasks', '#summary says "3 tasks" (it says "' + t.text('#summary') + '")');
        const css = row('Learn CSS');
        if (css) await t.tick(css.querySelector('input'));
        const tags = rows().filter((li) => li.querySelector('.tag'));
        t.ok(tags.length === 1 && label(tags[0]) === 'Learn CSS', 'Ticking "Learn CSS" shows a .tag "done" on that row only (&&)');
        await t.click('#add-top');
        const first = rows()[0];
        const cssNow = row('Learn CSS'), htmlNow = row('Learn HTML');
        t.ok(rows().length === 4 && first && label(first) === 'New task 4' && t.text('#summary') === '4 tasks', '"Add to top" puts "New task 4" first and the summary says "4 tasks"');
        t.ok(!!cssNow && cssNow.querySelector('input').checked && !!htmlNow && !htmlNow.querySelector('input').checked, 'After "Add to top" the tick is still on "Learn CSS", not on the row that moved into its position (keys must be ids)');
        await t.click('#clear');
        t.ok(t.text('#empty') === 'Nothing to do' && !t.exists('#list'), 'With no items, TodoList returns early with <p id="empty">Nothing to do</p> (and no <ul>)');
        t.ok(t.errors().length === 0, 'No errors or key warnings in the console');
      },
      try: [
        LAB.code`Remove <code>key</code> completely and open the Console tab: React warns <i>Each child in a list should have a unique "key" prop</i>, and the tick bug comes back (React falls back to the index).`,
        LAB.code`Use <code>key={Math.random()}</code>. Now every render produces new keys, so React unmounts and remounts every row each time: all ticks are lost on "Add to top".`,
        LAB.code`Change the summary to <code>{items.length &amp;&amp; items.length + ' tasks'}</code> and press Clear all: a lonely <b>0</b> appears, because 0 is a number React renders.`,
      ],
      real: LAB.code`
<p>Real data almost always has an id (a database primary key, a UUID), so use it as the key. If you create items on the client, generate the id when you create the item (<code>crypto.randomUUID()</code>), never during render.</p>
<p>The React DevTools <b>Components</b> tab shows each list child with its key, and its "Highlight updates when components render" option makes remounts visible. Index keys are fine only for static lists that never reorder, filter or insert.</p>`,
    },
    {
      id: 'react-forms',
      title: 'Events, forms and lifting state up',
      kind: 'react',
      intro: LAB.code`
<p>React attaches <b>one</b> listener per event type to the root container and dispatches to your <code>onClick</code>, <code>onChange</code>, <code>onSubmit</code> props itself, passing a <b>SyntheticEvent</b> that wraps the browser event (same <code>target</code>, <code>preventDefault()</code>, etc.). In React, <code>onChange</code> fires on every keystroke, like the DOM <code>input</code> event.</p>
<h4>Controlled inputs</h4>
<p>A <b>controlled</b> input gets its value from state and reports every change back:</p>
<pre><code>&lt;input value={query} onChange={(e) =&gt; setQuery(e.target.value)} /&gt;</code></pre>
<div class="flow"><span>user types "a"</span><span>onChange → setQuery("a")</span><span>re-render</span><span>React sets input.value = "a"</span></div>
<p>State is the single source of truth: if the handler didn't call <code>setQuery</code>, React would put the old value back and typing would seem to do nothing. That's what makes it easy to clear, validate or reformat input.</p>
<h4>Forms</h4>
<p>Pressing Enter or a submit button fires <code>submit</code> on the <code>&lt;form&gt;</code>. Browsers then navigate (a full page load), so the handler calls <code>e.preventDefault()</code> first and handles the data itself.</p>
<h4>Derived values are not state</h4>
<p>If something can be computed from existing state or props, compute it during render: <code>const visible = people.filter(…)</code>. Copying it into its own <code>useState</code> creates two sources of truth that drift apart.</p>
<h4>Lifting state up</h4>
<p>State lives in the component that owns it, and only flows <b>down</b>. When two siblings need the same value (a search box and the list it filters), move the state to their closest common parent and pass it down: the value as a prop, and a function to change it as another prop.</p>
<pre><code>App            ← owns query
├─ SearchBox   ← gets query + onQueryChange
└─ PeopleList  ← gets the filtered people</code></pre>
<div class="note">Calling <code>onQueryChange(value)</code> in the child runs the parent's <code>setQuery</code>. Data goes down as props, events go up as callbacks.</div>`,
      steps: [
        LAB.code`<p>In <code>SearchBox.jsx</code>, remove the local <code>useState</code>. Take <code>{ query, onQueryChange }</code> as props and use them on the input (<code>value={query}</code>, <code>onChange={(e) =&gt; onQueryChange(e.target.value)}</code>).</p>`,
        LAB.code`<p>In <code>App.jsx</code>, render <code>&lt;SearchBox query={query} onQueryChange={setQuery} /&gt;</code>.</p>`,
        LAB.code`<p>Compute <code>visible</code> (a derived value, not state): people whose <code>name.toLowerCase()</code> includes <code>query.toLowerCase()</code>.</p>`,
        LAB.code`<p>Make <code>#new-name</code> controlled with the <code>newName</code> state, and give the form <code>onSubmit={handleSubmit}</code>.</p>`,
        LAB.code`<p>In <code>handleSubmit</code>: call <code>e.preventDefault()</code>, ignore blank names, add <code>{ id: people.length + 1, name }</code> with <code>setPeople([...people, …])</code>, then <code>setNewName('')</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState } from 'react';
import SearchBox from './SearchBox.jsx';
import PeopleList from './PeopleList.jsx';

const START = [
  { id: 1, name: 'Ana Silva' },
  { id: 2, name: 'Bo Chen' },
  { id: 3, name: 'Cleo Martin' },
  { id: 4, name: 'Dev Patel' },
  { id: 5, name: 'Eli Novak' },
];

export default function App() {
  const [people, setPeople] = useState(START);
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');

  // TODO: derive the filtered list from people + query (case-insensitive)
  const visible = people;

  function handleSubmit(e) {
    // TODO: stop the browser's submit, add the new name, clear the input
  }

  return (
    <div>
      {/* TODO: pass query and onQueryChange={setQuery} */}
      <SearchBox />
      <p id="count">{visible.length} of {people.length}</p>
      <PeopleList people={visible} />

      {/* TODO: onSubmit={handleSubmit}, and make #new-name controlled */}
      <form id="add-form">
        <input id="new-name" name="name" placeholder="New name" />
        <button type="submit">Add</button>
      </form>
    </div>
  );
}
`,
        'SearchBox.jsx': LAB.code`import { useState } from 'react';

// TODO: this state is trapped in here, so PeopleList (a sibling) can't see it.
// Delete it and receive { query, onQueryChange } as props instead.
export default function SearchBox() {
  const [query, setQuery] = useState('');

  return (
    <label>
      Search{' '}
      <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} />
    </label>
  );
}
`,
        'PeopleList.jsx': LAB.code`export default function PeopleList({ people }) {
  return (
    <ul id="people">
      {people.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
input, button { font: inherit; }
#count { color: #666; font-size: 14px; }
form { margin-top: 12px; display: flex; gap: 6px; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState } from 'react';
import SearchBox from './SearchBox.jsx';
import PeopleList from './PeopleList.jsx';

const START = [
  { id: 1, name: 'Ana Silva' },
  { id: 2, name: 'Bo Chen' },
  { id: 3, name: 'Cleo Martin' },
  { id: 4, name: 'Dev Patel' },
  { id: 5, name: 'Eli Novak' },
];

export default function App() {
  const [people, setPeople] = useState(START);
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');

  // Derived: recomputed on every render, never stored in state.
  const visible = people.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  function handleSubmit(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setPeople([...people, { id: people.length + 1, name }]);
    setNewName('');
  }

  return (
    <div>
      <SearchBox query={query} onQueryChange={setQuery} />
      <p id="count">{visible.length} of {people.length}</p>
      <PeopleList people={visible} />

      <form id="add-form" onSubmit={handleSubmit}>
        <input id="new-name" name="name" placeholder="New name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit">Add</button>
      </form>
    </div>
  );
}
`,
        'SearchBox.jsx': LAB.code`export default function SearchBox({ query, onQueryChange }) {
  return (
    <label>
      Search{' '}
      <input id="search" value={query} onChange={(e) => onQueryChange(e.target.value)} />
    </label>
  );
}
`,
        'PeopleList.jsx': LAB.code`export default function PeopleList({ people }) {
  return (
    <ul id="people">
      {people.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
input, button { font: inherit; }
#count { color: #666; font-size: 14px; }
form { margin-top: 12px; display: flex; gap: 6px; }
`,
      },
      hints: [
        LAB.code`SearchBox becomes a "dumb" component: <code>export default function SearchBox({ query, onQueryChange })</code>, no <code>useState</code> inside.`,
        LAB.code`<code>const visible = people.filter((p) =&gt; p.name.toLowerCase().includes(query.toLowerCase()));</code>`,
        LAB.code`<code>function handleSubmit(e) { e.preventDefault(); const name = newName.trim(); if (!name) return; setPeople([...people, { id: people.length + 1, name }]); setNewName(''); }</code>`,
      ],
      tests: async (t) => {
        const names = () => t.$$('#people li').map((li) => li.textContent.trim()).join(', ');
        t.ok(t.count('#people li') === 5 && t.text('#count') === '5 of 5', 'All 5 people are listed at first and #count says "5 of 5"');
        await t.type('#search', 'an');
        t.ok(names() === 'Ana Silva', 'Typing "an" in #search filters the sibling list to "Ana Silva" (shows "' + names() + '")');
        t.ok(t.text('#count') === '1 of 5' && t.$('#search').value === 'an', '#count says "1 of 5" and the input shows "an" (got "' + t.text('#count') + '")');
        await t.type('#new-name', 'Anton');
        await t.submit('#add-form');
        t.ok(t.submits.length === 0, 'The form submit is handled by React: preventDefault() stops the browser from sending it');
        t.ok(names() === 'Ana Silva, Anton' && t.text('#count') === '2 of 6', 'Adding "Anton" adds a person; the filter still applies: "Ana Silva, Anton", "2 of 6" (got "' + names() + '", "' + t.text('#count') + '")');
        t.ok(t.$('#new-name').value === '', '#new-name is cleared after adding (it is controlled by state)');
        await t.type('#new-name', '   ');
        await t.submit('#add-form');
        await t.clear('#search');
        t.ok(t.count('#people li') === 6 && t.text('#count') === '6 of 6', 'Blank names are ignored, and clearing the search shows all 6 people');
      },
      try: [
        LAB.code`Remove the <code>onChange</code> from <code>#search</code> (keep <code>value</code>). The input becomes read-only and React logs a warning: a controlled input must report its changes.`,
        LAB.code`Comment out <code>e.preventDefault()</code> and add a name. The Console shows "Form submitted: GET (this page)?name=…": that's the navigation the browser would have done.`,
        LAB.code`Store <code>visible</code> in its own <code>useState</code> instead of deriving it, and set it only in the search handler. Now adding a person doesn't show up until you type again: two sources of truth.`,
      ],
      real: LAB.code`
<p>For bigger forms, libraries like <b>React Hook Form</b> keep inputs uncontrolled for speed and handle validation; <b>Zod</b> describes the valid shape. React 19 also lets you pass a function to <code>&lt;form action={fn}&gt;</code>, which receives <code>FormData</code>, the style the Next.js lessons use with server actions.</p>
<p>When the same state is needed in many distant components, lifting it all the way up becomes "prop drilling"; context and state libraries (later lesson) solve that. In the React DevTools you can select <code>App</code> and edit <code>query</code> live to watch both children update.</p>`,
    },
    {
      id: 'react-state',
      title: 'State in depth: snapshots, updaters and immutable updates',
      kind: 'react',
      intro: LAB.code`
<p>Every render is a function call with its own <b>snapshot</b> of state. Inside one render, <code>cart</code> is a constant: calling <code>setCart</code> doesn't change the variable you already have, it <b>queues</b> an update and asks React to render again.</p>
<pre><code>console.log(count);   // 0
setCount(count + 1);
console.log(count);   // still 0: this render's snapshot</code></pre>
<h4>Batching and updater functions</h4>
<p>React collects every update queued during an event handler and renders <b>once</b> afterwards (automatic batching). So three <code>setCount(count + 1)</code> calls all compute <code>0 + 1</code> and the result is 1. Pass an <b>updater function</b> instead and React applies them in order, each receiving the result of the previous one:</p>
<pre><code>setCount((c) =&gt; c + 1);  // queue: c =&gt; c + 1
setCount((c) =&gt; c + 1);  // queue: c =&gt; c + 1
// next render: 0 → 1 → 2</code></pre>
<div class="flow"><span>click</span><span>3 updates queued</span><span>handler ends</span><span>1 render applies the queue</span><span>1 DOM commit</span></div>
<h4>Immutable updates</h4>
<p>After you call a setter, React checks <code>Object.is(oldState, newState)</code>. If it's the <b>same object</b>, React assumes nothing changed and skips the render. That's why you never mutate state:</p>
<pre><code>cart.push(item); setCart(cart);           // same array → no re-render
setCart([...cart, item]);                  // new array → re-render
setCart(cart.map((l) =&gt; l.id === id ? { ...l, qty: l.qty + 1 } : l));
setCart(cart.filter((l) =&gt; l.qty &gt; 0));</code></pre>
<p>Spread (<code>...</code>), <code>map</code> and <code>filter</code> all return <b>new</b> arrays/objects, leaving the old snapshot untouched. Only the objects you change are copied; the others are shared. That cheap "is this the same object?" check is what lets React (and <code>memo</code>, later) skip work.</p>
<div class="warn">Mutation is sneaky: it sometimes <em>seems</em> to work because a later, unrelated re-render shows the mutated data. Don't rely on it.</div>`,
      steps: [
        LAB.code`<p>Run the starter and press <b>Add</b>: nothing appears, because <code>addToCart</code> mutates the array and passes the same one back.</p>`,
        LAB.code`<p>Rewrite <code>addToCart</code> with an updater: <code>setCart((current) =&gt; …)</code>. If the product is already in <code>current</code>, return <code>current.map(…)</code> with that line copied as <code>{ ...line, qty: line.qty + 1 }</code>; otherwise return <code>[...current, { ...product, qty: 1 }]</code>.</p>`,
        LAB.code`<p><code>addThree</code> already calls <code>addToCart</code> three times. With the updater it adds 3 (and React still renders only once: watch the "render App" logs).</p>`,
        LAB.code`<p>Write <code>removeOne(id)</code>: <code>setCart((current) =&gt; current.map(…qty - 1…).filter((line) =&gt; line.qty &gt; 0))</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
];

export default function App() {
  const [cart, setCart] = useState([]);
  console.log('render App');

  function addToCart(product) {
    // TODO: this MUTATES the array React gave us and passes the SAME array back.
    // React compares with Object.is, sees no change, and skips the render.
    // Rewrite it as setCart((current) => ...) returning NEW arrays/objects.
    const existing = cart.find((line) => line.id === product.id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    setCart(cart);
  }

  function addThree(product) {
    addToCart(product);
    addToCart(product);
    addToCart(product);
  }

  function removeOne(id) {
    // TODO: qty - 1 for that line (map), then drop lines with qty 0 (filter)
  }

  const total = cart.reduce((sum, line) => sum + line.price * line.qty, 0);

  return (
    <div className="shop">
      <ul id="products">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            {p.name} €{p.price}{' '}
            <button id={'add-' + p.id} onClick={() => addToCart(p)}>Add</button>
            <button id={'add3-' + p.id} onClick={() => addThree(p)}>Add 3</button>
          </li>
        ))}
      </ul>
      <h2>Cart</h2>
      <ul id="cart">
        {cart.map((line) => (
          <li key={line.id}>
            <span className="line-text">{line.name} × {line.qty}</span>{' '}
            <button id={'remove-' + line.id} onClick={() => removeOne(line.id)}>−</button>
          </li>
        ))}
      </ul>
      <p id="total">Total: €{total}</p>
      <button id="clear" onClick={() => setCart([])}>Empty cart</button>
    </div>
  );
}
`,
        'styles.css': LAB.code`.shop { font-family: system-ui; }
button { font: inherit; margin-left: 4px; }
#products li, #cart li { margin: 4px 0; }
#total { font-weight: 600; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
];

export default function App() {
  const [cart, setCart] = useState([]);
  console.log('render App');

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((line) => line.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.id === product.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...current, { ...product, qty: 1 }];
    });
  }

  function addThree(product) {
    addToCart(product);
    addToCart(product);
    addToCart(product);
  }

  function removeOne(id) {
    setCart((current) =>
      current
        .map((line) => (line.id === id ? { ...line, qty: line.qty - 1 } : line))
        .filter((line) => line.qty > 0)
    );
  }

  const total = cart.reduce((sum, line) => sum + line.price * line.qty, 0);

  return (
    <div className="shop">
      <ul id="products">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            {p.name} €{p.price}{' '}
            <button id={'add-' + p.id} onClick={() => addToCart(p)}>Add</button>
            <button id={'add3-' + p.id} onClick={() => addThree(p)}>Add 3</button>
          </li>
        ))}
      </ul>
      <h2>Cart</h2>
      <ul id="cart">
        {cart.map((line) => (
          <li key={line.id}>
            <span className="line-text">{line.name} × {line.qty}</span>{' '}
            <button id={'remove-' + line.id} onClick={() => removeOne(line.id)}>−</button>
          </li>
        ))}
      </ul>
      <p id="total">Total: €{total}</p>
      <button id="clear" onClick={() => setCart([])}>Empty cart</button>
    </div>
  );
}
`,
        'styles.css': LAB.code`.shop { font-family: system-ui; }
button { font: inherit; margin-left: 4px; }
#products li, #cart li { margin: 4px 0; }
#total { font-weight: 600; }
`,
      },
      hints: [
        LAB.code`The updater receives the latest queued value: <code>setCart((current) =&gt; { … return newArray; })</code>. Read from <code>current</code>, not from <code>cart</code>.`,
        LAB.code`Increase one line without mutating: <code>current.map((line) =&gt; line.id === product.id ? { ...line, qty: line.qty + 1 } : line)</code>.`,
        LAB.code`New line: <code>return [...current, { ...product, qty: 1 }];</code>. Remove one: <code>.map(…qty: line.qty - 1…).filter((line) =&gt; line.qty &gt; 0)</code>.`,
      ],
      tests: async (t) => {
        const lines = () => t.$$('#cart li').map((li) => ((li.querySelector('.line-text') || li).textContent || '').trim());
        const renders = () => t.console.filter((l) => l.text === 'render App').length;
        t.ok(lines().length === 0 && t.text('#total') === 'Total: €0', 'The cart starts empty with "Total: €0"');
        await t.click('#add-1');
        t.ok(lines().join('|') === 'Desk lamp × 1' && t.text('#total') === 'Total: €39', 'Add on Desk lamp shows "Desk lamp × 1" and €39 (got "' + lines().join('|') + '", "' + t.text('#total') + '")');
        await t.click('#add-1');
        t.ok(lines().join('|') === 'Desk lamp × 2' && t.text('#total') === 'Total: €78', 'Adding it again updates the same line to "× 2", total €78 (a new object via map, not a second line)');
        const before = renders();
        await t.click('#add3-2');
        t.ok(lines().includes('Notebook × 3') && t.text('#total') === 'Total: €96', '"Add 3" on Notebook adds 3 (updater functions chain), total €96 (got "' + lines().join('|') + '")');
        t.ok(renders() - before === 1, 'Three updates in one click cause exactly one render (batching): ' + (renders() - before) + ' "render App" log(s)');
        if (t.exists('#remove-1')) await t.click('#remove-1');
        const one = lines().join('|');
        if (t.exists('#remove-1')) await t.click('#remove-1');
        t.ok(one === 'Desk lamp × 1|Notebook × 3' && lines().join('|') === 'Notebook × 3' && t.text('#total') === 'Total: €18', 'The − button removes one; at 0 the line disappears (got "' + lines().join('|') + '", "' + t.text('#total') + '")');
        t.ok(t.errors().length === 0, 'No errors in the console');
      },
      try: [
        LAB.code`In <code>addToCart</code>, replace the updater with <code>setCart([...cart, { ...product, qty: 1 }])</code> (using the snapshot). "Add 3" now adds only one line: all three calls saw the same <code>cart</code>.`,
        LAB.code`Mutate on purpose: <code>line.qty++</code> inside the map and return <code>line</code>. Add to the cart, then click Add on another product: the earlier mutation only "appears" when something else causes a render.`,
        LAB.code`Wrap one update in <code>setTimeout(() =&gt; …, 0)</code>. Since React 18 that is batched too: count the "render App" logs.`,
      ],
      real: LAB.code`
<p>Deeply nested updates with spreads get noisy. <b>Immer</b> (<code>npm i immer use-immer</code>) lets you write "mutating" code on a draft and produces a new immutable object for you; Redux Toolkit uses it internally.</p>
<p>In the React DevTools Profiler you can record a click and see how many commits it produced: with batching, one per event. If a value is only needed for rendering and is derived from state (like <code>total</code>), keep computing it during render rather than storing it.</p>`,
    },
    {
      id: 'react-effects',
      title: 'useEffect: syncing with the outside world',
      kind: 'react',
      intro: LAB.code`
<p>Rendering must be <b>pure</b>: given the same props and state, your component returns the same JSX and touches nothing outside. But apps need side effects: timers, subscriptions, network requests. An <b>effect</b> is code that <em>synchronises</em> your component with something outside React, and runs <b>after</b> React has committed the DOM and the browser has painted:</p>
<div class="flow"><span>render (pure)</span><span>commit DOM</span><span>paint</span><span>run effects</span><span>… deps change: cleanup old, run new</span><span>unmount: cleanup</span></div>
<pre><code>useEffect(() =&gt; {
  const id = setInterval(tick, 100);   // start syncing
  return () =&gt; clearInterval(id);      // cleanup: stop syncing
}, [running]);                          // dependency array</code></pre>
<p>The <b>dependency array</b> says which values the effect reads. After each render React compares every dependency with the previous render (<code>Object.is</code>). If any changed, it first runs the previous effect's <b>cleanup</b>, then the effect again. <code>[]</code> means "only after the first render" (mount); no array at all means "after every render".</p>
<p>The cleanup is not optional decoration: without it, each run of the effect adds <em>another</em> interval and the old ones keep firing forever, even after the component is gone.</p>
<h4>Fetching data</h4>
<p>A fetch is an effect too: it synchronises the UI with "the user that has this id on the server". Model the request with state (loading / error / data), and guard against <b>race conditions</b>: if the id changes while a slow request is in flight, the old response may arrive <em>last</em> and overwrite the new one. The cleanup flips a flag so stale responses are ignored:</p>
<pre><code>useEffect(() =&gt; {
  let ignore = false;
  fetch('/api/users/' + id).then((r) =&gt; r.json())
    .then((data) =&gt; { if (!ignore) setUser(data); });
  return () =&gt; { ignore = true; };
}, [id]);</code></pre>
<div class="note">Each render's effect closes over <em>its own</em> <code>ignore</code> variable. When <code>id</code> changes, React runs the old cleanup, so only the old request's flag becomes <code>true</code>.</div>
<div class="warn"><code>fetch</code> only rejects on network failure. A 404 still resolves: check <code>res.ok</code> and throw yourself.</div>`,
      steps: [
        LAB.code`<p>In <code>Stopwatch.jsx</code>, return a cleanup from the effect that calls <code>clearInterval(id)</code>. (Start then Stop the starter first: the count keeps running.)</p>`,
        LAB.code`<p>In <code>App.jsx</code>, add an effect with <code>[]</code> that fetches <code>/api/users</code> and stores the array with <code>setUsers</code>. The select's options come from it.</p>`,
        LAB.code`<p>Add a second effect with <code>[userId]</code>: create <code>let ignore = false</code>, <code>setStatus('loading')</code>, then <code>fetch('/api/users/' + userId)</code>. If <code>!res.ok</code>, throw. On success (and <code>!ignore</code>) <code>setUser(data)</code> and <code>setStatus('ready')</code>; in <code>.catch</code> (and <code>!ignore</code>) <code>setStatus('error')</code>.</p>`,
        LAB.code`<p>Return <code>() =&gt; { ignore = true; }</code> from that effect so a slow, outdated response can't overwrite a newer one.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState, useEffect } from 'react';
import Stopwatch from './Stopwatch.jsx';

export default function App() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState('1');
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  // TODO 1: on mount ([]), fetch('/api/users') and setUsers(the array)

  // TODO 2: whenever userId changes ([userId]):
  //   let ignore = false; setStatus('loading');
  //   fetch('/api/users/' + userId) -> throw if !res.ok -> res.json()
  //   -> if (!ignore) { setUser(data); setStatus('ready'); }
  //   .catch(() => { if (!ignore) setStatus('error'); })
  //   return () => { ignore = true; };

  return (
    <div className="app">
      <section className="box">
        <h2>Users</h2>
        <select id="user-select" value={userId} onChange={(e) => setUserId(e.target.value)}>
          {users.map((u) => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          <option value="99">Nobody (id 99)</option>
        </select>
        {status === 'loading' && <p id="status">Loading…</p>}
        {status === 'error' && <p id="error">Could not load user {userId}</p>}
        {status === 'ready' && user && (
          <div id="user">
            <h3 id="user-name">{user.name}</h3>
            <p>{user.email} · {user.city}</p>
          </div>
        )}
      </section>
      <Stopwatch />
    </div>
  );
}
`,
        'Stopwatch.jsx': LAB.code`import { useState, useEffect } from 'react';

export default function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (!running) return;
    console.log('interval started');
    const id = setInterval(() => setTicks((n) => n + 1), 100);
    // TODO: return a cleanup function that clears the interval
  }, [running]);

  return (
    <section className="box">
      <h2>Stopwatch</h2>
      <p><span id="ticks">{ticks}</span> × 0.1 s</p>
      <button id="toggle" onClick={() => setRunning(!running)}>{running ? 'Stop' : 'Start'}</button>
    </section>
  );
}
`,
        'styles.css': LAB.code`.app { font-family: system-ui; display: grid; gap: 12px; }
.box { border: 1px solid #ddd; border-radius: 10px; padding: 10px 14px; }
.box h2 { margin: 0 0 8px; font-size: 16px; }
select, button { font: inherit; }
#error { color: #b3261e; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState, useEffect } from 'react';
import Stopwatch from './Stopwatch.jsx';

export default function App() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState('1');
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    fetch('/api/users')
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  useEffect(() => {
    let ignore = false;
    setStatus('loading');
    fetch('/api/users/' + userId)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setUser(data);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!ignore) setStatus('error');
      });
    return () => {
      ignore = true;
    };
  }, [userId]);

  return (
    <div className="app">
      <section className="box">
        <h2>Users</h2>
        <select id="user-select" value={userId} onChange={(e) => setUserId(e.target.value)}>
          {users.map((u) => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          <option value="99">Nobody (id 99)</option>
        </select>
        {status === 'loading' && <p id="status">Loading…</p>}
        {status === 'error' && <p id="error">Could not load user {userId}</p>}
        {status === 'ready' && user && (
          <div id="user">
            <h3 id="user-name">{user.name}</h3>
            <p>{user.email} · {user.city}</p>
          </div>
        )}
      </section>
      <Stopwatch />
    </div>
  );
}
`,
        'Stopwatch.jsx': LAB.code`import { useState, useEffect } from 'react';

export default function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (!running) return;
    console.log('interval started');
    const id = setInterval(() => setTicks((n) => n + 1), 100);
    return () => {
      clearInterval(id);
      console.log('interval cleared');
    };
  }, [running]);

  return (
    <section className="box">
      <h2>Stopwatch</h2>
      <p><span id="ticks">{ticks}</span> × 0.1 s</p>
      <button id="toggle" onClick={() => setRunning(!running)}>{running ? 'Stop' : 'Start'}</button>
    </section>
  );
}
`,
        'styles.css': LAB.code`.app { font-family: system-ui; display: grid; gap: 12px; }
.box { border: 1px solid #ddd; border-radius: 10px; padding: 10px 14px; }
.box h2 { margin: 0 0 8px; font-size: 16px; }
select, button { font: inherit; }
#error { color: #b3261e; }
`,
      },
      hints: [
        LAB.code`The cleanup is the function you <b>return</b> from the effect: <code>return () =&gt; clearInterval(id);</code>`,
        LAB.code`Mount-only fetch: <code>useEffect(() =&gt; { fetch('/api/users').then((r) =&gt; r.json()).then(setUsers); }, []);</code>`,
        LAB.code`In the second effect, throw inside the first <code>.then</code> when <code>!res.ok</code>, so a 404 lands in <code>.catch</code> and sets <code>'error'</code>.`,
        LAB.code`The race guard: <code>let ignore = false;</code> at the top of the effect, <code>if (!ignore)</code> before every set, and <code>return () =&gt; { ignore = true; };</code> at the end.`,
      ],
      tests: async (t) => {
        await t.waitFor(() => t.count('#user-select option') === 6 && t.exists('#user-name'), 2500);
        t.ok(t.count('#user-select option') === 6, 'The 5 users from GET /api/users fill the select (found ' + (t.count('#user-select option') - 1) + ')');
        t.ok(t.text('#user-name') === 'Ana Silva', 'User 1 (Ana Silva) is fetched and shown after mount (shows "' + t.text('#user-name') + '")');
        if (t.count('#user-select option') === 6) {
          const pending = t.select('#user-select', '4');
          await t.wait(80);
          const loading = t.exists('#status');
          await pending;
          t.ok(loading && t.text('#user-name') === 'Dev Patel', 'Choosing user 4 shows "Loading…" while fetching, then "Dev Patel" (shows "' + t.text('#user-name') + '")');
        } else t.ok(false, 'Choosing another user shows "Loading…", then that user (the select has no users)');
        await t.select('#user-select', '99');
        t.ok(t.text('#error') === 'Could not load user 99' && !t.exists('#status'), 'A 404 for user 99 shows #error "Could not load user 99" (res.ok is checked)');
        if (t.count('#user-select option') === 6) {
          t.win.__labApiDelay = 700;
          const slow = t.select('#user-select', '3');
          await t.wait(80);
          t.win.__labApiDelay = 50;
          await t.select('#user-select', '2');
          await slow;
          await t.settle();
          t.win.__labApiDelay = null;
          t.ok(t.text('#user-name') === 'Bo Chen', 'A slow, stale response (user 3) arriving after the newer one (user 2) is ignored: shows "' + t.text('#user-name') + '", expected "Bo Chen"');
        } else t.ok(false, 'Stale responses are ignored');
        await t.click('#toggle');
        await t.wait(550);
        const running = Number(t.text('#ticks'));
        await t.click('#toggle');
        const stopped = Number(t.text('#ticks'));
        await t.wait(350);
        t.ok(running >= 3, 'Start makes the stopwatch tick every 100 ms (' + running + ' ticks after ~0.5 s)');
        t.ok(running >= 3 && Number(t.text('#ticks')) === stopped, 'Stop really stops it: the cleanup clears the interval (' + stopped + ' → ' + t.text('#ticks') + ' after 350 ms)');
      },
      try: [
        LAB.code`Remove the dependency array from the user effect (no <code>[userId]</code>). The effect runs after <em>every</em> render, setStatus causes a render… watch the Console fill up with requests. Put it back.`,
        LAB.code`Remove the cleanup again, then click Start/Stop several times: each Start adds an interval and none is ever cleared, so it speeds up.`,
        LAB.code`Delete the <code>ignore</code> guard and quickly switch between users: in a real network, responses can arrive in any order and the wrong user is shown.`,
      ],
      real: LAB.code`
<p>In development, <code>&lt;StrictMode&gt;</code> (on by default in Vite's <code>main.jsx</code>) mounts every component, unmounts it and mounts it again, so each effect runs → cleans up → runs. That double run is deliberate: it exposes missing cleanups. Your effects should survive it (in the lab StrictMode is off, so you see one run).</p>
<p>Real apps rarely hand-write fetch effects: <b>TanStack Query</b> (<code>useQuery({ queryKey: ['user', id], queryFn })</code>) handles caching, deduplication, retries, race conditions and refetching; frameworks like Next.js fetch on the server instead. You may also see <code>AbortController</code> used in the cleanup to cancel the request itself.</p>`,
    },
    {
      id: 'react-refs-memo',
      title: 'useRef, useMemo and useCallback',
      kind: 'react',
      intro: LAB.code`
<p><b>Refs</b> are React's escape hatch. <code>useRef(initial)</code> returns a plain object <code>{ current: initial }</code>, a <b>box</b> that React gives you back unchanged on every render. You can read and write <code>ref.current</code> freely, and writing it does <b>not</b> trigger a render. Two common uses:</p>
<ul>
<li><b>DOM access</b>: <code>&lt;input ref={inputRef}&gt;</code>. After the commit React puts the DOM node in <code>inputRef.current</code> (and <code>null</code> on unmount), so an event handler can call <code>inputRef.current.focus()</code>.</li>
<li><b>Values that must survive renders but don't affect the output</b>: an interval id, a previous value, a click counter for analytics. A plain <code>let</code> variable would be reset on every render; state would cause needless renders.</li>
</ul>
<div class="warn">Don't read or write <code>ref.current</code> during rendering (except to initialise it). The UI wouldn't update when it changes, because React doesn't know about it.</div>
<h4>Memoization</h4>
<p>On every render your whole component function runs again: every expression is recomputed and every inline function and object is a <b>new</b> one. Usually that is cheap and fine. Two hooks let you keep values between renders:</p>
<pre><code>const visible = useMemo(() =&gt; filter(items, query), [query]);  // cached result
const onPick  = useCallback((id) =&gt; setPicked(id), []);        // cached function</code></pre>
<p>React stores the result with its dependencies and returns the stored one while the dependencies are <code>Object.is</code>-equal. <code>useCallback(fn, deps)</code> is just <code>useMemo(() =&gt; fn, deps)</code>.</p>
<p><code>memo(Component)</code> makes a child skip rendering when every prop is the same as last time (shallow comparison). That is where <code>useCallback</code> matters: an inline <code>onPick={(id) =&gt; …}</code> is a new function each render, so the memoized child would re-render anyway.</p>
<div class="flow"><span>parent re-renders</span><span>memo child: compare props</span><span>all Object.is equal → skip</span><span>any changed → render child</span></div>
<div class="note">Memoization is pointless (just overhead) when the computation is cheap, when the child isn't wrapped in <code>memo</code>, or when a dependency changes on every render anyway. Measure first; the React Compiler can add it automatically.</div>`,
      steps: [
        LAB.code`<p>Create <code>const inputRef = useRef(null);</code>, attach it with <code>ref={inputRef}</code> on <code>#query</code>, and make <code>#focus</code> call <code>inputRef.current.focus()</code>.</p>`,
        LAB.code`<p>Replace <code>const clicks = { current: 0 }</code> with <code>useRef(0)</code>. <code>#silent</code> increments <code>clicks.current</code> and logs it without re-rendering; <code>#show</code> copies it into state.</p>`,
        LAB.code`<p>Wrap the filtering in <code>useMemo(() =&gt; { … }, [query])</code>, keeping the <code>console.log('filtering')</code> inside, so toggling the theme doesn't filter again.</p>`,
        LAB.code`<p><code>ProductRow</code> is already wrapped in <code>memo</code>. Create <code>const handlePick = useCallback((id) =&gt; setPickedId(id), []);</code> and pass <code>onPick={handlePick}</code>, so a theme toggle doesn't re-render any row.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState, useRef, useMemo, useCallback } from 'react';
import ProductRow from './ProductRow.jsx';
import { products } from './products.js';

export default function App() {
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);
  const [pickedId, setPickedId] = useState(null);
  const [shown, setShown] = useState(0);
  // TODO: const inputRef = useRef(null);
  // TODO: a plain object is re-created on every render. Use useRef(0).
  const clicks = { current: 0 };
  console.log('render App');

  // TODO: cache this with useMemo(() => { ... }, [query])
  console.log('filtering');
  const visible = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  function countSilently() {
    clicks.current = clicks.current + 1;
    console.log('silent clicks: ' + clicks.current);
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <div className="bar">
        {/* TODO: ref={inputRef} */}
        <input id="query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter" />
        {/* TODO: focus the input through the ref */}
        <button id="focus">Focus the filter</button>
        <button id="theme" onClick={() => setDark(!dark)}>Toggle theme</button>
      </div>
      <ul id="rows">
        {visible.map((p) => (
          // TODO: a new arrow function every render defeats memo(). Use useCallback.
          <ProductRow key={p.id} product={p} picked={p.id === pickedId} onPick={(id) => setPickedId(id)} />
        ))}
      </ul>
      <div className="bar">
        <button id="silent" onClick={countSilently}>Count silently</button>
        <button id="show" onClick={() => setShown(clicks.current)}>Show count</button>
        <span>Shown: <b id="shown">{shown}</b></span>
      </div>
    </div>
  );
}
`,
        'ProductRow.jsx': LAB.code`import { memo } from 'react';

function ProductRow({ product, picked, onPick }) {
  console.log('render row ' + product.name);
  return (
    <li className={picked ? 'row picked' : 'row'}>
      {product.name}{' '}
      <button className="pick" onClick={() => onPick(product.id)}>Pick</button>
    </li>
  );
}

// memo: skip rendering this row when all its props are the same as last time
export default memo(ProductRow);
`,
        'products.js': LAB.code`export const products = [
  { id: 1, name: 'Desk lamp' },
  { id: 2, name: 'Notebook' },
  { id: 3, name: 'Headphones' },
  { id: 4, name: 'Plant pot' },
  { id: 5, name: 'USB-C cable' },
  { id: 6, name: 'Stapler' },
];
`,
        'styles.css': LAB.code`.app { font-family: system-ui; padding: 10px; border-radius: 10px; }
.app.dark { background: #1d1f24; color: #eee; }
.bar { display: flex; gap: 6px; align-items: center; }
input, button { font: inherit; }
.row.picked { font-weight: 700; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState, useRef, useMemo, useCallback } from 'react';
import ProductRow from './ProductRow.jsx';
import { products } from './products.js';

export default function App() {
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);
  const [pickedId, setPickedId] = useState(null);
  const [shown, setShown] = useState(0);
  const inputRef = useRef(null);
  const clicks = useRef(0);
  console.log('render App');

  const visible = useMemo(() => {
    console.log('filtering');
    return products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  }, [query]);

  const handlePick = useCallback((id) => setPickedId(id), []);

  function countSilently() {
    clicks.current = clicks.current + 1;
    console.log('silent clicks: ' + clicks.current);
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <div className="bar">
        <input id="query" ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter" />
        <button id="focus" onClick={() => inputRef.current.focus()}>Focus the filter</button>
        <button id="theme" onClick={() => setDark(!dark)}>Toggle theme</button>
      </div>
      <ul id="rows">
        {visible.map((p) => (
          <ProductRow key={p.id} product={p} picked={p.id === pickedId} onPick={handlePick} />
        ))}
      </ul>
      <div className="bar">
        <button id="silent" onClick={countSilently}>Count silently</button>
        <button id="show" onClick={() => setShown(clicks.current)}>Show count</button>
        <span>Shown: <b id="shown">{shown}</b></span>
      </div>
    </div>
  );
}
`,
        'ProductRow.jsx': LAB.code`import { memo } from 'react';

function ProductRow({ product, picked, onPick }) {
  console.log('render row ' + product.name);
  return (
    <li className={picked ? 'row picked' : 'row'}>
      {product.name}{' '}
      <button className="pick" onClick={() => onPick(product.id)}>Pick</button>
    </li>
  );
}

// memo: skip rendering this row when all its props are the same as last time
export default memo(ProductRow);
`,
        'products.js': LAB.code`export const products = [
  { id: 1, name: 'Desk lamp' },
  { id: 2, name: 'Notebook' },
  { id: 3, name: 'Headphones' },
  { id: 4, name: 'Plant pot' },
  { id: 5, name: 'USB-C cable' },
  { id: 6, name: 'Stapler' },
];
`,
        'styles.css': LAB.code`.app { font-family: system-ui; padding: 10px; border-radius: 10px; }
.app.dark { background: #1d1f24; color: #eee; }
.bar { display: flex; gap: 6px; align-items: center; }
input, button { font: inherit; }
.row.picked { font-weight: 700; }
`,
      },
      hints: [
        LAB.code`<code>&lt;input id="query" ref={inputRef} … /&gt;</code> and <code>&lt;button id="focus" onClick={() =&gt; inputRef.current.focus()}&gt;</code>. The node is only in the box after the commit, so use it in handlers or effects, not during render.`,
        LAB.code`<code>const visible = useMemo(() =&gt; { console.log('filtering'); return products.filter(…); }, [query]);</code>`,
        LAB.code`<code>const handlePick = useCallback((id) =&gt; setPickedId(id), []);</code>. Setters from <code>useState</code> never change, so no dependencies are needed.`,
      ],
      tests: async (t) => {
        const count = (s) => t.console.filter((l) => l.text === s).length;
        const rowLogs = () => t.console.filter((l) => /^render row /.test(l.text)).length;
        await t.click('#focus');
        t.ok(t.doc.activeElement && t.doc.activeElement.id === 'query', 'Clicking #focus focuses #query through a ref (focused: ' + (t.doc.activeElement ? t.doc.activeElement.tagName.toLowerCase() + (t.doc.activeElement.id ? '#' + t.doc.activeElement.id : '') : 'nothing') + ')');
        const renders = count('render App');
        await t.click('#silent'); await t.click('#silent'); await t.click('#silent');
        t.ok(t.logged('silent clicks: 3') && count('render App') === renders && t.text('#shown') === '0', 'Three #silent clicks count to 3 in a ref without re-rendering (no new "render App", #shown still 0)');
        await t.click('#show');
        t.ok(t.text('#shown') === '3', '#show copies the ref into state: #shown is 3 (it is ' + t.text('#shown') + ')');
        const filtering = count('filtering'), rows = rowLogs(), rendersBefore = count('render App');
        await t.click('#theme');
        t.ok(t.exists('.app.dark') && count('render App') > rendersBefore && count('filtering') === filtering, 'Toggling the theme re-renders App but does not filter again (useMemo with [query])');
        t.ok(rowLogs() === rows, 'Toggling the theme re-renders no ProductRow (memo + useCallback): ' + (rowLogs() - rows) + ' row render(s)');
        await t.type('#query', 'o');
        const names = t.$$('#rows li').map((li) => li.textContent.replace('Pick', '').trim()).join(', ');
        t.ok(names === 'Notebook, Headphones, Plant pot' && count('filtering') > filtering, 'Typing "o" filters again: "Notebook, Headphones, Plant pot" (got "' + names + '")');
        t.ok(t.errors().length === 0, 'No errors in the console');
      },
      try: [
        LAB.code`Turn <code>clicks</code> into a plain <code>let clicks = 0</code> at the top of App, click Count silently, then toggle the theme and press Show: the re-render reset it to 0.`,
        LAB.code`Remove <code>memo(…)</code> from <code>ProductRow.jsx</code> (export the function directly). Toggling the theme now logs a render for every row: <code>useCallback</code> alone does nothing.`,
        LAB.code`Click Pick on a row and look at the Console: only the rows whose <code>picked</code> prop changed render again.`,
      ],
      real: LAB.code`
<p>The <b>React DevTools Profiler</b> shows which components rendered and why ("props changed: onPick"). Use it before adding <code>memo</code>/<code>useMemo</code>: most components render fast enough without them.</p>
<p>The <b>React Compiler</b> (<code>babel-plugin-react-compiler</code>, opt-in with React 19) analyses your components and inserts this memoization automatically, so new code can often skip manual <code>useMemo</code>/<code>useCallback</code>. In React 19 <code>ref</code> is also a normal prop for your own components (<code>function Input({ ref })</code>), so <code>forwardRef</code> is no longer needed.</p>`,
    },
    {
      id: 'react-context-reducer',
      title: 'Context and useReducer',
      kind: 'react',
      intro: LAB.code`
<p>Props flow one level at a time. When a value is needed deep in the tree (the cart count in a header badge, the theme, the logged-in user), passing it through every component in between is <b>prop drilling</b>. <b>Context</b> lets a component provide a value that any descendant can read directly:</p>
<pre><code>const CartContext = createContext(defaultValue);
&lt;CartContext value={{ items, dispatch }}&gt;  …tree…  &lt;/CartContext&gt;
const { items } = useContext(CartContext);   // anywhere below</code></pre>
<p><code>useContext</code> walks up the tree to the <b>nearest</b> provider of that context and returns its <code>value</code>; with no provider above, it returns the <code>defaultValue</code> from <code>createContext</code>. When the provider's value changes (compared with <code>Object.is</code>), React re-renders <b>every component that reads that context</b>, even if components in between are memoized.</p>
<div class="flow"><span>dispatch(action)</span><span>reducer(state, action)</span><span>new state in provider</span><span>new context value</span><span>consumers re-render</span></div>
<h4>useReducer: state transitions as data</h4>
<p>With many ways to change one piece of state, <code>useState</code> handlers end up scattered. A <b>reducer</b> centralises them: a pure function <code>(state, action) =&gt; newState</code>. Components only describe <em>what happened</em> by dispatching an action object:</p>
<pre><code>const [items, dispatch] = useReducer(cartReducer, []);
dispatch({ type: 'add', product });</code></pre>
<p>React queues the action, and on the next render calls <code>cartReducer(currentState, action)</code> to get the new state. Because the reducer is pure (no fetching, no mutation, same input → same output), you can test it without React at all: call it with a state and an action and compare the result. The checks for this lesson do exactly that.</p>
<div class="note">Context + reducer is a common pairing: the provider owns the reducer and puts <code>{ items, dispatch }</code> in context; any component can read the cart or dispatch, and all the update logic stays in one file.</div>
<div class="warn">In React 19 you render the context itself as the provider: <code>&lt;CartContext value={…}&gt;</code>. Older code writes <code>&lt;CartContext.Provider value={…}&gt;</code>, which still works.</div>`,
      steps: [
        LAB.code`<p>In <code>cartReducer.js</code>, write <code>case 'add'</code>: if a line with <code>action.product.id</code> exists, return a <code>map</code> with its <code>qty + 1</code>; otherwise return <code>[...items, { id, name, price, qty: 1 }]</code>.</p>`,
        LAB.code`<p>Write <code>case 'remove'</code>: decrease the line with <code>action.id</code> by 1 and drop lines whose qty reaches 0. Never mutate <code>items</code>.</p>`,
        LAB.code`<p>In <code>CartContext.jsx</code>, make <code>CartProvider</code> call <code>useReducer(cartReducer, [])</code> and render <code>&lt;CartContext value={{ items, dispatch }}&gt;{children}&lt;/CartContext&gt;</code>.</p>`,
        LAB.code`<p>In <code>App.jsx</code>, in <code>ProductList</code>, get <code>dispatch</code> from <code>useCart()</code> and make each <b>Add</b> button dispatch <code>{ type: 'add', product: p }</code>. Notice <code>Header</code> passes no props to <code>CartBadge</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { CartProvider, useCart } from './CartContext.jsx';

const PRODUCTS = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
];

function CartBadge() {
  const { items } = useCart();
  const count = items.reduce((n, line) => n + line.qty, 0);
  return <span id="badge">{count}</span>;
}

// No cart props here: CartBadge reads the context itself.
function Header() {
  return (
    <header>
      <b>Lab Shop</b>
      <span>Cart: <CartBadge /></span>
    </header>
  );
}

function ProductList() {
  // TODO: const { dispatch } = useCart();
  return (
    <ul id="products">
      {PRODUCTS.map((p) => (
        <li key={p.id}>
          {p.name} €{p.price}{' '}
          {/* TODO: dispatch({ type: 'add', product: p }) */}
          <button id={'add-' + p.id}>Add</button>
        </li>
      ))}
    </ul>
  );
}

function CartSummary() {
  const { items, dispatch } = useCart();
  const total = items.reduce((sum, line) => sum + line.price * line.qty, 0);
  return (
    <section id="summary">
      <ul>
        {items.map((line) => (
          <li key={line.id}>
            {line.name} × {line.qty}{' '}
            <button id={'remove-' + line.id} onClick={() => dispatch({ type: 'remove', id: line.id })}>−</button>
          </li>
        ))}
      </ul>
      <p id="total">Total: €{total}</p>
      <button id="clear" onClick={() => dispatch({ type: 'clear' })}>Clear</button>
    </section>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main>
        <ProductList />
        <CartSummary />
      </main>
    </CartProvider>
  );
}
`,
        'CartContext.jsx': LAB.code`import { createContext, useContext, useReducer } from 'react';
import { cartReducer } from './cartReducer.js';

// The default value is used by components with NO provider above them.
export const CartContext = createContext({
  items: [],
  dispatch: () => console.warn('dispatch() was called outside <CartProvider>'),
});

export function CartProvider({ children }) {
  // TODO: const [items, dispatch] = useReducer(cartReducer, []);
  // TODO: return <CartContext value={{ items, dispatch }}>{children}</CartContext>;
  return children;
}

export function useCart() {
  return useContext(CartContext);
}
`,
        'cartReducer.js': LAB.code`// A pure function: (current state, action) => next state. No React in here.
export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      // TODO: +1 on the existing line (map), or append { id, name, price, qty: 1 }
      return items;
    }
    case 'remove': {
      // TODO: qty - 1 on the line with action.id, drop lines at 0
      return items;
    }
    case 'clear':
      return [];
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
header { display: flex; justify-content: space-between; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
#badge { background: #2557d6; color: white; border-radius: 999px; padding: 0 8px; }
main { display: flex; gap: 24px; }
button { font: inherit; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { CartProvider, useCart } from './CartContext.jsx';

const PRODUCTS = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
];

function CartBadge() {
  const { items } = useCart();
  const count = items.reduce((n, line) => n + line.qty, 0);
  return <span id="badge">{count}</span>;
}

// No cart props here: CartBadge reads the context itself.
function Header() {
  return (
    <header>
      <b>Lab Shop</b>
      <span>Cart: <CartBadge /></span>
    </header>
  );
}

function ProductList() {
  const { dispatch } = useCart();
  return (
    <ul id="products">
      {PRODUCTS.map((p) => (
        <li key={p.id}>
          {p.name} €{p.price}{' '}
          <button id={'add-' + p.id} onClick={() => dispatch({ type: 'add', product: p })}>Add</button>
        </li>
      ))}
    </ul>
  );
}

function CartSummary() {
  const { items, dispatch } = useCart();
  const total = items.reduce((sum, line) => sum + line.price * line.qty, 0);
  return (
    <section id="summary">
      <ul>
        {items.map((line) => (
          <li key={line.id}>
            {line.name} × {line.qty}{' '}
            <button id={'remove-' + line.id} onClick={() => dispatch({ type: 'remove', id: line.id })}>−</button>
          </li>
        ))}
      </ul>
      <p id="total">Total: €{total}</p>
      <button id="clear" onClick={() => dispatch({ type: 'clear' })}>Clear</button>
    </section>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main>
        <ProductList />
        <CartSummary />
      </main>
    </CartProvider>
  );
}
`,
        'CartContext.jsx': LAB.code`import { createContext, useContext, useReducer } from 'react';
import { cartReducer } from './cartReducer.js';

// The default value is used by components with NO provider above them.
export const CartContext = createContext({
  items: [],
  dispatch: () => console.warn('dispatch() was called outside <CartProvider>'),
});

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  return <CartContext value={{ items, dispatch }}>{children}</CartContext>;
}

export function useCart() {
  return useContext(CartContext);
}
`,
        'cartReducer.js': LAB.code`// A pure function: (current state, action) => next state. No React in here.
export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const p = action.product;
      if (items.some((line) => line.id === p.id)) {
        return items.map((line) => (line.id === p.id ? { ...line, qty: line.qty + 1 } : line));
      }
      return [...items, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    }
    case 'remove': {
      return items
        .map((line) => (line.id === action.id ? { ...line, qty: line.qty - 1 } : line))
        .filter((line) => line.qty > 0);
    }
    case 'clear':
      return [];
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
`,
        'styles.css': LAB.code`body { font-family: system-ui; }
header { display: flex; justify-content: space-between; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
#badge { background: #2557d6; color: white; border-radius: 999px; padding: 0 8px; }
main { display: flex; gap: 24px; }
button { font: inherit; }
`,
      },
      hints: [
        LAB.code`<code>case 'add'</code>: <code>if (items.some((l) =&gt; l.id === p.id)) return items.map((l) =&gt; l.id === p.id ? { ...l, qty: l.qty + 1 } : l);</code> then <code>return [...items, { id: p.id, name: p.name, price: p.price, qty: 1 }];</code>`,
        LAB.code`If the Console says "dispatch() was called outside &lt;CartProvider&gt;", the components are reading the <b>default</b> context value: CartProvider doesn't render <code>&lt;CartContext value={…}&gt;</code> yet.`,
        LAB.code`<code>export function CartProvider({ children }) { const [items, dispatch] = useReducer(cartReducer, []); return &lt;CartContext value={{ items, dispatch }}&gt;{children}&lt;/CartContext&gt;; }</code>`,
      ],
      tests: async (t) => {
        let m = null;
        try { m = await t.win.eval("import('@lab/cartReducer.js')"); } catch (e) { m = null; }
        const r = m && m.cartReducer;
        t.ok(typeof r === 'function', 'cartReducer.js exports a cartReducer function');
        if (typeof r === 'function') {
          const lamp = { id: 1, name: 'Desk lamp', price: 39 };
          let s1, s2, s3;
          try {
            s1 = r([], { type: 'add', product: lamp });
            s2 = r(s1, { type: 'add', product: lamp });
            s3 = r(s2, { type: 'remove', id: 1 });
          } catch (e) { s1 = s2 = s3 = null; }
          t.ok(!!s1 && !!s2 && s1.length === 1 && s1[0].qty === 1 && s2.length === 1 && s2[0].qty === 2 && s1[0].qty === 1 && s1 !== s2,
            'Called directly: add → qty 1, add again → qty 2 in a NEW array, and the old state is untouched (pure reducer)');
          t.ok(!!s3 && s3.length === 1 && s3[0].qty === 1 && s2[0].qty === 2 && r(s3, { type: 'remove', id: 1 }).length === 0,
            'Called directly: remove lowers qty by 1 and drops the line at 0');
        }
        t.ok(t.text('#badge') === '0', 'The header badge starts at 0');
        await t.click('#add-1'); await t.click('#add-1'); await t.click('#add-2');
        t.ok(t.text('#badge') === '3' && t.count('#summary li') === 2 && t.text('#total') === 'Total: €84', 'Adding Desk lamp twice and Notebook once: badge 3 (read via context, no props), 2 lines, €84 (badge "' + t.text('#badge') + '", ' + t.text('#total') + ')');
        if (t.exists('#remove-1')) await t.click('#remove-1');
        const afterRemove = t.text('#badge');
        await t.click('#clear');
        t.ok(afterRemove === '2' && t.text('#badge') === '0' && t.count('#summary li') === 0, 'Remove and Clear dispatch through the same reducer: badge 2, then 0');
        t.ok(t.errors().length === 0 && !t.logged('outside <CartProvider>'), 'No errors, and nothing used the default context value (everything is inside <CartProvider>)');
      },
      try: [
        LAB.code`Move <code>&lt;Header /&gt;</code> outside <code>&lt;CartProvider&gt;</code> in App. The badge stays at 0: it reads the default value because no provider is above it.`,
        LAB.code`Dispatch <code>{ type: 'ad' }</code> (a typo). The reducer's <code>default</code> case throws, so the mistake is loud instead of silently doing nothing.`,
        LAB.code`Add <code>console.log('render Header')</code> to Header and <code>console.log('render badge')</code> to CartBadge. Adding to the cart re-renders the context consumers; Header renders too only because its parent (the provider's children) did.`,
      ],
      real: LAB.code`
<p>A reducer file is the easiest thing in a React app to unit test. With Vitest:</p>
<pre><code>import { cartReducer } from './cartReducer';
test('adds a product', () =&gt; {
  expect(cartReducer([], { type: 'add', product: lamp })).toEqual([{ ...lamp, qty: 1 }]);
});</code></pre>
<p>Context is best for values that change rarely (theme, locale, current user). For frequently changing global state, libraries like <b>Zustand</b> or <b>Redux Toolkit</b> (reducers + actions, with DevTools that replay every action) let each component subscribe to just the slice it needs, so fewer components re-render.</p>`,
    },
    {
      id: 'react-custom-hooks',
      title: 'Custom hooks and a capstone app',
      kind: 'react',
      intro: LAB.code`
<p>A <b>custom hook</b> is a function whose name starts with <code>use</code> and which calls other hooks. It lets components share <em>stateful logic</em> (not state itself): every component that calls <code>useFetch(url)</code> gets its own, independent state and effect.</p>
<pre><code>function useFetch(url) {
  const [data, setData] = useState(null);
  …
  useEffect(() =&gt; { /* fetch url, ignore stale */ }, [url]);
  return { data, loading, error };
}</code></pre>
<h4>How React knows which state is which: hook order</h4>
<p>Hooks have no names inside React. For each component instance React keeps a <b>list</b> of hook slots, and on every render it hands them out in <b>call order</b>: the first <code>useState</code> call gets slot 0, the next hook slot 1, and so on. A custom hook's hooks are simply inlined into that list.</p>
<div class="flow"><span>render App</span><span>slot 0: useState (query)</span><span>slots 1-4: useFetch's state + effect</span><span>slots 5-6: useLocalStorage's state + effect</span></div>
<p>This is why the <b>rules of hooks</b> exist: call hooks only at the top level of a component or custom hook, never inside <code>if</code>, loops or after an early <code>return</code>. If a hook were skipped in one render, every later hook would read the wrong slot's state. The <code>use</code> prefix lets linters check these rules.</p>
<h4>useLocalStorage</h4>
<p>Persisting state is "state + an effect that writes it out":</p>
<pre><code>const [value, setValue] = useState(() =&gt; read(key) ?? initial); // lazy init
useEffect(() =&gt; { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);</code></pre>
<p>Passing a <b>function</b> to <code>useState</code> is a <b>lazy initializer</b>: React calls it only on the first render, so localStorage isn't read and parsed on every render.</p>
<div class="note">The capstone combines everything: a controlled search input (state), a derived URL, <code>useFetch</code> (effect + race guard), favourites kept in <code>useLocalStorage</code> with immutable updates, keyed lists and conditional rendering.</div>`,
      steps: [
        LAB.code`<p>In <code>hooks.js</code>, write <code>useFetch(url)</code>: state for <code>data</code> (null), <code>loading</code> (true) and <code>error</code> (null), and an effect on <code>[url]</code> that sets loading, fetches, throws on <code>!res.ok</code>, and sets data / error, guarded by an <code>ignore</code> flag set in the cleanup. Return <code>{ data, loading, error }</code>.</p>`,
        LAB.code`<p>Write <code>useLocalStorage(key, initialValue)</code>: a lazy <code>useState(() =&gt; …)</code> that returns <code>JSON.parse(localStorage.getItem(key))</code> when something is saved, else <code>initialValue</code>; an effect on <code>[key, value]</code> that saves <code>JSON.stringify(value)</code>; return <code>[value, setValue]</code>.</p>`,
        LAB.code`<p>In <code>App.jsx</code>, replace the placeholder lines: <code>useFetch('/api/products?q=' + encodeURIComponent(query))</code> and <code>useLocalStorage('lab.favs', [])</code>.</p>`,
        LAB.code`<p>Write <code>toggleFav(id)</code> with an updater: remove the id with <code>filter</code> if it is in the list, otherwise add it with <code>[...current, id]</code>.</p>`,
      ],
      starter: {
        'App.jsx': LAB.code`import { useState } from 'react';
import { useFetch, useLocalStorage } from './hooks.js';

export default function App() {
  const [query, setQuery] = useState('');
  // TODO: const { data, loading, error } = useFetch('/api/products?q=' + encodeURIComponent(query));
  const data = null, loading = false, error = null;
  // TODO: const [favs, setFavs] = useLocalStorage('lab.favs', []);
  const favs = [];
  const products = data ?? [];

  function toggleFav(id) {
    // TODO: setFavs((current) => current.includes(id) ? ...filter... : [...current, id])
  }

  return (
    <div className="app">
      <h1>Product search</h1>
      <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" />
      <p id="fav-count">Favorites: {favs.length}</p>
      {loading && <p id="status">Loading…</p>}
      {error && <p id="error">{error}</p>}
      <ul id="results">
        {products.map((p) => (
          <li key={p.id} className="product">
            <span className="name">{p.name}</span> <span className="price">€{p.price}</span>{' '}
            <button className="fav" onClick={() => toggleFav(p.id)}>{favs.includes(p.id) ? '★' : '☆'}</button>
          </li>
        ))}
      </ul>
      {!loading && products.length === 0 && <p id="none">No products found.</p>}
    </div>
  );
}
`,
        'hooks.js': LAB.code`import { useState, useEffect } from 'react';

export function useFetch(url) {
  // TODO: data / loading / error state, and an effect on [url] with an ignore flag
  return { data: null, loading: true, error: null };
}

export function useLocalStorage(key, initialValue) {
  // TODO: lazy initial value from localStorage, and an effect that saves it
  const [value, setValue] = useState(initialValue);
  return [value, setValue];
}
`,
        'styles.css': LAB.code`.app { font-family: system-ui; max-width: 420px; }
h1 { font-size: 20px; }
input, button { font: inherit; }
#search { width: 100%; box-sizing: border-box; padding: 6px 8px; }
.product { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
.product .name { flex: 1; }
.fav { border: none; background: none; font-size: 18px; cursor: pointer; color: #d49b00; }
#status { color: #666; }
`,
      },
      solution: {
        'App.jsx': LAB.code`import { useState } from 'react';
import { useFetch, useLocalStorage } from './hooks.js';

export default function App() {
  const [query, setQuery] = useState('');
  const { data, loading, error } = useFetch('/api/products?q=' + encodeURIComponent(query));
  const [favs, setFavs] = useLocalStorage('lab.favs', []);
  const products = data ?? [];

  function toggleFav(id) {
    setFavs((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }

  return (
    <div className="app">
      <h1>Product search</h1>
      <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" />
      <p id="fav-count">Favorites: {favs.length}</p>
      {loading && <p id="status">Loading…</p>}
      {error && <p id="error">{error}</p>}
      <ul id="results">
        {products.map((p) => (
          <li key={p.id} className="product">
            <span className="name">{p.name}</span> <span className="price">€{p.price}</span>{' '}
            <button className="fav" onClick={() => toggleFav(p.id)}>{favs.includes(p.id) ? '★' : '☆'}</button>
          </li>
        ))}
      </ul>
      {!loading && products.length === 0 && <p id="none">No products found.</p>}
    </div>
  );
}
`,
        'hooks.js': LAB.code`import { useState, useEffect } from 'react';

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((json) => {
        if (!ignore) setData(json);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [url]);

  return { data, loading, error };
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
`,
        'styles.css': LAB.code`.app { font-family: system-ui; max-width: 420px; }
h1 { font-size: 20px; }
input, button { font: inherit; }
#search { width: 100%; box-sizing: border-box; padding: 6px 8px; }
.product { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
.product .name { flex: 1; }
.fav { border: none; background: none; font-size: 18px; cursor: pointer; color: #d49b00; }
#status { color: #666; }
`,
      },
      hints: [
        LAB.code`<code>useFetch</code> is the user effect from the useEffect lesson, moved into a function: three <code>useState</code>s, one <code>useEffect(() =&gt; { let ignore = false; … return () =&gt; { ignore = true; }; }, [url])</code>, then <code>return { data, loading, error };</code>`,
        LAB.code`Lazy init: <code>useState(() =&gt; { const saved = localStorage.getItem(key); return saved !== null ? JSON.parse(saved) : initialValue; })</code>`,
        LAB.code`<code>setFavs((current) =&gt; current.includes(id) ? current.filter((x) =&gt; x !== id) : [...current, id]);</code>`,
      ],
      tests: async (t) => {
        const names = () => t.$$('#results li .name').map((e) => e.textContent.trim()).join(', ');
        await t.waitFor(() => t.count('#results li') === 6, 2000);
        t.ok(t.count('#results li') === 6, 'useFetch loads the 6 products from /api/products (found ' + t.count('#results li') + ')');
        const pending = t.type('#search', 'lamp');
        await t.wait(80);
        const loading = t.exists('#status');
        await pending;
        t.ok(loading && !t.exists('#status'), 'While a request is in flight "Loading…" (#status) is shown, and hidden when it is done');
        t.ok(names() === 'Desk lamp' && t.logged('/api/products?q=lamp'), 'Typing "lamp" refetches /api/products?q=lamp and shows only "Desk lamp" (shows "' + names() + '")');
        await t.clear('#search');
        await t.waitFor(() => t.count('#results li') === 6, 1500);
        const favsNow = () => { try { return JSON.parse(t.win.localStorage.getItem('lab.favs') || '[]'); } catch (e) { return []; } };
        const nb = () => t.$$('#results li').find((li) => li.textContent.includes('Notebook'));
        if (nb()) {
          const was = favsNow().includes(2);
          await t.click(nb().querySelector('.fav'));
          const is = favsNow().includes(2);
          const star = nb().querySelector('.fav').textContent.trim();
          const counted = t.text('#fav-count') === 'Favorites: ' + favsNow().length;
          await t.click(nb().querySelector('.fav'));
          t.ok(is !== was && star === (is ? '★' : '☆') && counted && favsNow().includes(2) === was, 'The star toggles Notebook in favorites, saved to localStorage "lab.favs" (and toggling back restores it)');
        } else t.ok(false, 'The star toggles a product in favorites saved to localStorage "lab.favs" (no Notebook row found)');
        let hooks = null, React = null, client = null;
        try {
          hooks = await t.win.eval("import('@lab/hooks.js')");
          React = await t.win.eval("import('react')");
          client = await t.win.eval("import('react-dom/client')");
        } catch (e) { hooks = null; }
        if (hooks && typeof hooks.useLocalStorage === 'function') {
          t.win.localStorage.setItem('lab.probe', JSON.stringify(['saved']));
          const box = t.doc.createElement('div');
          t.doc.body.appendChild(box);
          function Probe() {
            const [v, setV] = hooks.useLocalStorage('lab.probe', ['initial']);
            return React.createElement('button', { id: 'probe', onClick: () => setV(['changed']) }, Array.isArray(v) ? v.join(',') : String(v));
          }
          const root = client.createRoot(box);
          root.render(React.createElement(Probe));
          await t.waitFor(() => t.exists('#probe'), 1000);
          t.ok(t.text('#probe') === 'saved', 'useLocalStorage, used in another component, starts from the value already saved under its key (got "' + t.text('#probe') + '")');
          if (t.exists('#probe')) await t.click('#probe');
          t.ok(t.win.localStorage.getItem('lab.probe') === '["changed"]', 'Setting the value writes JSON to localStorage (got ' + t.win.localStorage.getItem('lab.probe') + ')');
          root.unmount(); box.remove();
          t.win.localStorage.removeItem('lab.probe');
        } else t.ok(false, 'hooks.js exports useLocalStorage');
        t.ok(t.errors().length === 0, 'No errors in the console');
      },
      try: [
        LAB.code`Inside <code>App</code>, wrap the <code>useLocalStorage</code> line in <code>if (query === '') { … }</code>. Type a letter: React throws "Rendered fewer hooks than expected", because the slots no longer line up.`,
        LAB.code`Mark a favourite and press Run again (or reload the page): it's still there. Then clear it in DevTools → Application → Local Storage.`,
        LAB.code`Use <code>useFetch</code> a second time in App for <code>/api/users</code> and render the count. Each call has its own independent state and effect.`,
      ],
      real: LAB.code`
<p>Custom hooks usually live in <code>src/hooks/useFetch.js</code>. Install <code>eslint-plugin-react-hooks</code> (included in Vite's React template): <code>rules-of-hooks</code> flags hooks inside conditions and <code>exhaustive-deps</code> warns when an effect reads a value missing from its dependency array.</p>
<p>Before writing your own, look at ready-made ones: <b>TanStack Query</b> is a production-grade <code>useFetch</code> (cache, retries, background refresh), and collections like <code>usehooks-ts</code> include <code>useLocalStorage</code>, <code>useDebounce</code> and more. React 19's <code>use(promise)</code> with Suspense is another way to read async data.</p>`,
    },
  ],
});
