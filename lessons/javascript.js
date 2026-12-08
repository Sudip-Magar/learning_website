(function () {
  // Lesson code teaches template literals, so it needs backticks and ${...}. Inside a String.raw
  // template we cannot write those, so this tag reads ~ as a backtick and #{ as ${.
  const JS = (s, ...v) => String.raw(s, ...v).replace(/~/g, '`').replace(/#\{/g, '${');

  // A page that only loads script.js: for the lessons that are about the language, not the DOM.
  const consolePage = (title) => JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>${title}</title>
  </head>
  <body>
    <h1>${title}</h1>
    <p>This page has no UI. Open the <b>Console</b> tab to see what script.js logs.</p>
    <script src="script.js"></script>
  </body>
</html>
`;

  // Run t.eval and turn an exception into a string, so a missing or crashing function fails one check
  // instead of stopping the whole test.
  const safeEval = (t, code) => { try { return t.eval(code); } catch (e) { return 'threw ' + (e && e.name) + ': ' + (e && e.message); } };
  const isFn = (t, name) => safeEval(t, 'typeof ' + name) === 'function';

  /* ------------------------------------------------------------------ 1 */
  const values = {
    id: 'js-values',
    title: 'Values, variables & the console',
    kind: 'web',
    intro: JS`
<p>JavaScript runs inside an <b>engine</b> (V8 in Chrome and Edge, SpiderMonkey in Firefox). When the browser meets <code>&lt;script src="script.js"&gt;</code> it downloads the file, the engine <b>parses</b> all of it, then runs it from top to bottom. Every value you work with has one of a few <b>types</b>:</p>
<pre><code>typeof 42          // "number"   (integers and decimals are the same type)
typeof 'hi'        // "string"
typeof true        // "boolean"
typeof undefined   // "undefined" (a variable with no value yet)
typeof {}          // "object"
typeof []          // "object"   ← arrays are objects
typeof null        // "object"   ← a famous bug from 1995, kept forever
typeof (() =&gt; 1)   // "function"</code></pre>
<p>A <b>variable</b> is a name bound to a value. <code>const</code> means the name can never be re-bound; <code>let</code> can be reassigned. Both are <b>block-scoped</b> (they exist only inside the nearest <code>{ }</code>). The old <code>var</code> ignores blocks and, at the top level, even becomes a property of <code>window</code>: avoid it.</p>
<div class="flow"><span>const: fixed binding</span><span>let: reassignable</span><span>var: function-scoped, leaks onto window</span></div>
<p><b>Template literals</b> use backticks and let you drop any expression into a string: <code>~Total: #{price * qty} EUR~</code>.</p>
<p><b>Equality:</b> <code>==</code> converts both sides to a common type first (<code>0 == '0'</code> and <code>'' == 0</code> are both <code>true</code>). <code>===</code> compares type <em>and</em> value with no conversion. Use <code>===</code>.</p>
<p><b>Truthy and falsy:</b> in an <code>if</code> or with <code>||</code>, every value is turned into a boolean. Exactly these are falsy: <code>false, 0, -0, 0n, '', null, undefined, NaN</code>. Everything else (even <code>'0'</code>, <code>[]</code> and <code>{}</code>) is truthy. <code>a || b</code> returns <code>a</code> if it is truthy, otherwise <code>b</code>.</p>
<div class="note"><code>console.log(...)</code> writes to the <b>Console</b> tab next to the preview. In a real browser press <kbd>F12</kbd> to open DevTools and see the same thing.</div>`,
    steps: [
      JS`<p>Change <code>var age</code> to <code>let age</code>. Keep <code>const firstName</code>.</p>`,
      JS`<p>Build <code>greeting</code> with a template literal so it reads exactly <code>Hello, Ada! Next year you will be 37.</code> (use <code>#{firstName}</code> and <code>#{age + 1}</code>). It is already logged: look at the Console tab.</p>`,
      JS`<p>Fix <code>describe(value)</code>: it returns <code>typeof value</code>, but <code>'null'</code> for <code>null</code> and <code>'array'</code> for arrays (<code>Array.isArray</code>).</p>`,
      JS`<p>Make <code>sameValue(a, b)</code> use strict equality, so <code>sameValue(1, '1')</code> is <code>false</code>.</p>`,
      JS`<p>Make <code>displayName(input)</code> return <code>input</code>, or <code>'Anonymous'</code> when it is falsy (empty string, <code>undefined</code>, <code>null</code>). One <code>||</code> does it.</p>`,
    ],
    starter: {
      'script.js': JS`// 1. Variables
const firstName = 'Ada';
var age = 36; // TODO: var is the old way: use let

// 2. Template literals
const greeting = 'TODO'; // TODO: Hello, Ada! Next year you will be 37.
console.log(greeting);

// 3. typeof
function describe(value) {
  // TODO: return 'null' for null and 'array' for arrays
  return typeof value;
}
console.log(describe(42), describe('hi'), describe(null), describe([1, 2]));

// 4. Equality
function sameValue(a, b) {
  return a == b; // TODO: no type conversion, please
}
console.log('0 == "0" is', 0 == '0');

// 5. Truthy / falsy
function displayName(input) {
  // TODO: fall back to 'Anonymous'
  return input;
}
console.log(displayName(''), displayName('Bo'));
`,
      'index.html': consolePage('Values and variables'),
    },
    solution: {
      'script.js': JS`// 1. Variables
const firstName = 'Ada';
let age = 36;

// 2. Template literals
const greeting = ~Hello, #{firstName}! Next year you will be #{age + 1}.~;
console.log(greeting);

// 3. typeof
function describe(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
console.log(describe(42), describe('hi'), describe(null), describe([1, 2]));

// 4. Equality
function sameValue(a, b) {
  return a === b;
}
console.log('0 == "0" is', 0 == '0', 'but 0 === "0" is', 0 === '0');

// 5. Truthy / falsy
function displayName(input) {
  return input || 'Anonymous';
}
console.log(displayName(''), displayName('Bo'));
`,
      'index.html': consolePage('Values and variables'),
    },
    hints: [
      JS`Template literals use backticks, not quotes: <code>~Hello, #{firstName}!~</code>. Anything inside <code>#{ }</code> is evaluated, so <code>#{age + 1}</code> works.`,
      JS`Check <code>null</code> first with <code>value === null</code>, then <code>Array.isArray(value)</code>, and only then fall back to <code>typeof</code>.`,
      JS`<code>return a === b;</code> and <code>return input || 'Anonymous';</code>`,
    ],
    tests: async (t) => {
      const ageIsLet = safeEval(t, 'typeof age') === 'number' && !Object.prototype.hasOwnProperty.call(t.win, 'age');
      t.ok(ageIsLet, 'age is declared with let (a top-level var also creates window.age)');
      const greeting = safeEval(t, 'typeof greeting === "string" ? greeting : ""');
      const expected = safeEval(t, '"Hello, " + firstName + "! Next year you will be " + (age + 1) + "."');
      t.ok(greeting === expected, 'greeting is "' + expected + '" (it is "' + greeting + '")');
      t.ok(t.logged(expected), 'The greeting is logged to the console');
      if (isFn(t, 'describe')) {
        const got = safeEval(t, '[describe(null), describe([1, 2]), describe("x"), describe(5), describe(undefined), describe({})].join(",")');
        t.ok(got === 'null,array,string,number,undefined,object', 'describe() gives null, array, string, number, undefined, object (got ' + got + ')');
      } else t.ok(false, 'describe is a function');
      if (isFn(t, 'sameValue')) {
        t.ok(safeEval(t, 'sameValue(1, "1") === false && sameValue(0, "") === false && sameValue(2, 2) === true'), 'sameValue uses ===: 1 vs "1" and 0 vs "" are different, 2 vs 2 is the same');
      } else t.ok(false, 'sameValue is a function');
      if (isFn(t, 'displayName')) {
        const got = safeEval(t, '[displayName(""), displayName(undefined), displayName(null), displayName("Bo")].join(",")');
        t.ok(got === 'Anonymous,Anonymous,Anonymous,Bo', 'displayName falls back to "Anonymous" for "", undefined and null (got ' + got + ')');
      } else t.ok(false, 'displayName is a function');
      t.ok(safeEval(t, 'try { firstName = "Zed"; "reassigned" } catch (e) { e.name }') === 'TypeError', 'firstName is a const: reassigning it throws a TypeError');
    },
    try: [
      JS`Add <code>console.log(typeof NaN)</code>. "Not a number" is a <code>number</code>. Then try <code>NaN === NaN</code> (false!) and <code>Number.isNaN(NaN)</code>.`,
      JS`Log <code>'5' + 1</code> and <code>'5' - 1</code>. <code>+</code> prefers strings, <code>-</code> only works on numbers: implicit conversion in action.`,
      JS`Change <code>displayName</code> to use <code>??</code> instead of <code>||</code> and call <code>displayName('')</code>. <code>??</code> only falls back for <code>null</code>/<code>undefined</code> (more in the objects lesson).`,
    ],
    real: JS`
<p>Run plain JavaScript outside the browser with <b>Node.js</b>: save a file and run <code>node script.js</code>; <code>console.log</code> prints to the terminal. Type <code>node</code> alone for a REPL where you can try expressions.</p>
<p>In the browser, <kbd>F12</kbd> → Console is a REPL too: type any expression and press Enter. Variables declared at the top level of your scripts are available there.</p>
<p>Most teams add <b>ESLint</b> (<code>npm init @eslint/config</code>) with rules like <code>eqeqeq</code> (forbid <code>==</code>) and <code>no-var</code>, so these mistakes are caught while typing. MDN (<code>developer.mozilla.org</code>) is the reference for every built-in.</p>`,
  };

  /* ------------------------------------------------------------------ 2 */
  const functions = {
    id: 'js-functions',
    title: 'Functions, scope & closures',
    kind: 'web',
    intro: JS`
<p>A function is a value you can call. Two common ways to write one:</p>
<pre><code>function add(a, b = 0) { return a + b; }   // declaration: hoisted, usable before its line
const add2 = (a, b = 0) =&gt; a + b;            // arrow: a value in a const, no own this</code></pre>
<p><code>b = 0</code> is a <b>default parameter</b>: used when the argument is missing (<code>undefined</code>). Without <code>return</code> a function returns <code>undefined</code>. Arrow functions with a single expression return it implicitly.</p>
<p><b>The call stack.</b> Each call creates an <b>execution context</b> (its parameters and local variables) and pushes it on the stack. <code>return</code> pops it off and the caller continues. A crash shows the stack as the <em>stack trace</em>.</p>
<div class="flow"><span>global</span><span>main()</span><span>add(2, 3)</span><span>returns 5, popped</span></div>
<p><b>The scope chain.</b> When code uses a name, the engine looks in the current function's scope, then in the scope <em>where the function was written</em>, then outward up to the global scope. This is <b>lexical</b> scope: it depends on where code sits in the file, not on who calls it.</p>
<p><b>Closures.</b> Normally a function's local variables disappear when it returns. But if an inner function that uses them is still reachable, the engine keeps them alive. The inner function "closes over" its surroundings:</p>
<pre><code>function makeGreeter(greeting) {
  return (name) =&gt; greeting + ', ' + name;   // remembers greeting
}
const hi = makeGreeter('Hi');
hi('Bo');   // "Hi, Bo": makeGreeter returned long ago, greeting lives on</code></pre>
<p>Each call of <code>makeGreeter</code> creates a <em>new</em> scope, so every greeter has its own <code>greeting</code>. That's how you build private state without classes.</p>
<div class="warn">A variable at the top of the file is shared by everyone. If a counter's number lives there, all counters share one number, and any code can change it.</div>`,
    steps: [
      JS`<p>Give <code>greet(name)</code> a default so <code>greet()</code> returns <code>'Hello, friend!'</code>.</p>`,
      JS`<p>Rewrite <code>square</code> as an arrow function stored in a <code>const</code>: <code>const square = (n) =&gt; n * n;</code></p>`,
      JS`<p>Move <code>let count</code> <b>inside</b> <code>makeCounter</code>, starting at <code>start</code>. Each counter returned by <code>makeCounter()</code> must count on its own: <code>makeCounter()</code> gives 1, 2, 3…, <code>makeCounter(10)</code> gives 11, 12…</p>`,
      JS`<p>Look at the Console: <code>counterA</code> and <code>counterB</code> no longer affect each other.</p>`,
    ],
    starter: {
      'script.js': JS`// 1. Default parameters
function greet(name) { // TODO: default name = 'friend'
  return 'Hello, ' + name + '!';
}
console.log(greet(), greet('Bo'));

// 2. Arrow functions
// TODO: rewrite as const square = (n) => ...
function square(n) {
  return n * n;
}
console.log(square(7));

// 3. Closures
let count = 0; // TODO: this is shared by every counter. Move it inside makeCounter.

function makeCounter(start = 0) {
  return function () {
    count = count + 1;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter(10);
console.log('A:', counterA(), counterA(), 'B:', counterB());
`,
      'index.html': consolePage('Functions and closures'),
    },
    solution: {
      'script.js': JS`// 1. Default parameters
function greet(name = 'friend') {
  return 'Hello, ' + name + '!';
}
console.log(greet(), greet('Bo'));

// 2. Arrow functions
const square = (n) => n * n;
console.log(square(7));

// 3. Closures
function makeCounter(start = 0) {
  let count = start; // a new variable for every call of makeCounter
  return function () {
    count = count + 1;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter(10);
console.log('A:', counterA(), counterA(), 'B:', counterB());
`,
      'index.html': consolePage('Functions and closures'),
    },
    hints: [
      JS`Defaults go in the parameter list: <code>function greet(name = 'friend')</code>.`,
      JS`An arrow function has no <code>prototype</code> and no <code>function</code> keyword: <code>const square = (n) =&gt; n * n;</code> (delete the old declaration, or you get "already declared").`,
      JS`Inside <code>makeCounter</code>: <code>let count = start;</code> then return the inner function. Remove the top-level <code>let count</code>.`,
    ],
    tests: async (t) => {
      if (isFn(t, 'greet')) {
        t.ok(safeEval(t, 'greet()') === 'Hello, friend!', 'greet() returns "Hello, friend!" (got "' + safeEval(t, 'greet()') + '")');
        t.ok(safeEval(t, 'greet("Bo")') === 'Hello, Bo!', 'greet("Bo") returns "Hello, Bo!"');
      } else t.ok(false, 'greet is a function');
      const arrow = isFn(t, 'square') && safeEval(t, 'square(7) === 49 && square.prototype === undefined && !/^function/.test(String(square))');
      t.ok(arrow, 'square is an arrow function and square(7) is 49');
      if (isFn(t, 'makeCounter')) {
        const seq = safeEval(t, '(() => { const c = makeCounter(); return [c(), c(), c()].join(","); })()');
        t.ok(seq === '1,2,3', 'A new counter returns 1, 2, 3 (got ' + seq + ')');
        const two = safeEval(t, '(() => { const a = makeCounter(); const b = makeCounter(10); a(); a(); return [b(), a(), b()].join(","); })()');
        t.ok(two === '11,3,12', 'Two counters are independent: makeCounter(10) gives 11, 12 while the other keeps its own count (got ' + two + ')');
      } else t.ok(false, 'makeCounter is a function');
      t.ok(safeEval(t, 'typeof count') === 'undefined', 'There is no global count variable: the number lives in the closure');
    },
    try: [
      JS`Call <code>greet</code> above its declaration: it works (declarations are hoisted). Do the same with <code>square</code>: "Cannot access 'square' before initialization". That's the <em>temporal dead zone</em> of <code>const</code>.`,
      JS`Add <code>console.log(counterA)</code>. You see a function, but no way to reach <code>count</code>: closures give real privacy.`,
      JS`Write <code>function outer() { const secret = 1; return () =&gt; secret; }</code> and call <code>outer()()</code>. Two calls in one expression: the first returns the inner function.`,
    ],
    real: JS`
<p>In DevTools (<kbd>F12</kbd> → Sources) open <code>script.js</code>, click a line number to set a <b>breakpoint</b> inside the counter, and run it again. The right-hand panel shows the <b>Call Stack</b> and <b>Scope</b> sections, including a <em>Closure</em> entry with <code>count</code> in it.</p>
<p>In modern projects each file is an <b>ES module</b> (<code>&lt;script type="module"&gt;</code>, or any file bundled by Vite). Top-level variables in a module are private to that file, so the "everything is global" problem of this lab mostly disappears; you share things with <code>export</code>/<code>import</code>.</p>
<p>Closures are everywhere: event handlers, React hooks (<code>useState</code> lives in a closure), and helpers like <code>debounce</code> in lodash.</p>`,
  };

  /* ------------------------------------------------------------------ 3 */
  const productsData = JS`const products = [
  { id: 1, name: 'Desk lamp', price: 39, category: 'home', stock: 12 },
  { id: 2, name: 'Notebook', price: 6, category: 'office', stock: 80 },
  { id: 3, name: 'Headphones', price: 89, category: 'tech', stock: 0 },
  { id: 4, name: 'Plant pot', price: 14, category: 'home', stock: 25 },
  { id: 5, name: 'USB-C cable', price: 9, category: 'tech', stock: 140 },
  { id: 6, name: 'Stapler', price: 11, category: 'office', stock: 7 },
];
`;
  const arrays = {
    id: 'js-arrays',
    title: 'Arrays: map, filter, reduce',
    kind: 'web',
    intro: JS`
<p>An array is an ordered list. Under the hood it is an object whose keys are <code>0, 1, 2…</code> plus a <code>length</code>. Array methods take a <b>callback</b>: a function the method calls once per element, passing <code>(element, index, array)</code>.</p>
<pre><code>[1, 2, 3].map((n) =&gt; n * 2)          // [2, 4, 6]       same length, transformed
[1, 2, 3].filter((n) =&gt; n &gt; 1)       // [2, 3]          keep where callback is truthy
[1, 2, 3].reduce((sum, n) =&gt; sum + n, 0)  // 6         fold into one value
[1, 2, 3].find((n) =&gt; n &gt; 1)         // 2               first match, or undefined
[1, 2, 3].some((n) =&gt; n &gt; 2)         // true            any match? stops early</code></pre>
<p><b>reduce</b> walks the array carrying an <em>accumulator</em>. With the start value 0:</p>
<div class="flow"><span>sum=0, n=1 → 1</span><span>sum=1, n=2 → 3</span><span>sum=3, n=3 → 6</span></div>
<p><code>map</code>, <code>filter</code> and friends <b>return a new array</b> and leave the original alone. <code>push</code>, <code>pop</code>, <code>splice</code>, <code>reverse</code> and <b><code>sort</code></b> <b>mutate</b> the array in place. Mutation matters because arrays are passed <em>by reference</em>: <code>const b = a</code> does not copy, both names point at the same array, so sorting <code>b</code> also reorders <code>a</code>.</p>
<pre><code>const copy = [...products];   // spread: a new (shallow) array
copy.sort((a, b) =&gt; a.price - b.price);</code></pre>
<div class="warn"><code>sort()</code> without a callback converts elements to <b>strings</b> and compares them character by character: <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>. Always pass a compare function: negative means "a first", positive "b first".</div>
<p>Newer engines also have <code>toSorted()</code>, which returns a sorted copy.</p>`,
    steps: [
      JS`<p><code>names</code>: use <code>map</code> to get an array of product names.</p>`,
      JS`<p><code>inStock</code>: use <code>filter</code> to keep products with <code>stock &gt; 0</code>.</p>`,
      JS`<p><code>stockValue</code>: use <code>reduce</code> to add up <code>price * stock</code> for every product (start at <code>0</code>).</p>`,
      JS`<p><code>byPrice</code>: the starter sorts <code>products</code> itself. Sort a copy instead (<code>[...products]</code>), cheapest first, so <code>products</code> keeps its order.</p>`,
      JS`<p><code>anySoldOut</code> with <code>some</code>, and <code>findProduct(name)</code> with <code>find</code>.</p>`,
    ],
    starter: {
      'script.js': productsData + JS`
const names = []; // TODO: map to the names
console.log('names', names);

const inStock = products; // TODO: filter stock > 0
console.log('in stock', inStock.length);

const stockValue = 0; // TODO: reduce: sum of price * stock
console.log('stock value', stockValue);

// TODO: this sorts products itself! Sort a copy.
const byPrice = products.sort((a, b) => a.price - b.price);
console.log('cheapest', byPrice[0].name, '/ products[0] is now', products[0].name);

const anySoldOut = false; // TODO: some product with stock === 0?

function findProduct(name) {
  // TODO: find the product with this name
}
console.log(anySoldOut, findProduct('Stapler'));
`,
      'index.html': consolePage('Products'),
    },
    solution: {
      'script.js': productsData + JS`
const names = products.map((p) => p.name);
console.log('names', names);

const inStock = products.filter((p) => p.stock > 0);
console.log('in stock', inStock.length);

const stockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
console.log('stock value', stockValue);

const byPrice = [...products].sort((a, b) => a.price - b.price);
console.log('cheapest', byPrice[0].name, '/ products[0] is still', products[0].name);

const anySoldOut = products.some((p) => p.stock === 0);

function findProduct(name) {
  return products.find((p) => p.name === name);
}
console.log(anySoldOut, findProduct('Stapler'));
`,
      'index.html': consolePage('Products'),
    },
    hints: [
      JS`<code>products.map((p) =&gt; p.name)</code>, <code>products.filter((p) =&gt; p.stock &gt; 0)</code>.`,
      JS`reduce takes the callback <em>and</em> a start value: <code>products.reduce((sum, p) =&gt; sum + p.price * p.stock, 0)</code>. The total is 2635.`,
      JS`<code>[...products].sort((a, b) =&gt; a.price - b.price)</code>; <code>products.some((p) =&gt; p.stock === 0)</code>; <code>return products.find((p) =&gt; p.name === name);</code>`,
    ],
    tests: async (t) => {
      const names = safeEval(t, 'Array.isArray(names) ? names.join("|") : ""');
      t.ok(names === 'Desk lamp|Notebook|Headphones|Plant pot|USB-C cable|Stapler', 'names lists the 6 product names in order (got "' + names + '")');
      const inStock = safeEval(t, 'Array.isArray(inStock) && inStock !== products ? inStock.map((p) => p.name).join("|") : "not a new array"');
      t.ok(inStock === 'Desk lamp|Notebook|Plant pot|USB-C cable|Stapler', 'inStock is a new array with the 5 products in stock (got "' + inStock + '")');
      const value = safeEval(t, 'stockValue');
      t.ok(value === 2635, 'stockValue is 2635 (got ' + value + ')');
      const sorted = safeEval(t, 'Array.isArray(byPrice) ? byPrice.map((p) => p.price).join(",") : ""');
      t.ok(sorted === '6,9,11,14,39,89', 'byPrice is sorted by price, cheapest first (got ' + sorted + ')');
      const first = safeEval(t, 'products[0].name');
      t.ok(first === 'Desk lamp' && safeEval(t, 'byPrice !== products'), 'products keeps its original order (products[0] is "' + first + '"): you sorted a copy');
      t.ok(safeEval(t, 'anySoldOut') === true, 'anySoldOut is true (Headphones have 0 stock)');
      const found = isFn(t, 'findProduct') && safeEval(t, 'findProduct("Stapler")?.price === 11 && findProduct("Nope") === undefined');
      t.ok(found, 'findProduct("Stapler") returns the stapler, findProduct("Nope") returns undefined');
    },
    try: [
      JS`Log <code>[10, 9, 1].sort()</code>, then <code>[10, 9, 1].sort((a, b) =&gt; a - b)</code>. String comparison vs number comparison.`,
      JS`Chain methods: <code>products.filter((p) =&gt; p.category === 'tech').map((p) =&gt; p.name)</code>.`,
      JS`Remove the <code>, 0</code> from <code>reduce</code>. The first element (an object) becomes the starting <code>sum</code>, and you get "[object Object]…" nonsense.`,
    ],
    real: JS`
<p>These methods are the bread and butter of front-end code: <code>map</code> turns data into list items in React (<code>items.map((i) =&gt; &lt;li key={i.id}&gt;…)</code>), <code>filter</code> powers search boxes, <code>reduce</code> computes cart totals.</p>
<p>React and other state libraries need you <b>not</b> to mutate arrays in state, so you will write <code>[...list, item]</code> instead of <code>push</code>, and <code>toSorted()</code> / <code>toReversed()</code> / <code>with()</code> (ES2023) instead of their mutating cousins.</p>
<p>For heavy data work, <b>lodash</b> (<code>npm i lodash</code>) adds <code>groupBy</code>, <code>sortBy</code>, <code>uniqBy</code>, though modern JS covers most of it (<code>Object.groupBy</code> exists now). MDN's "Array" page lists every method and whether it mutates.</p>`,
  };

  /* ------------------------------------------------------------------ 4 */
  const objects = {
    id: 'js-objects',
    title: 'Objects, this & destructuring',
    kind: 'web',
    intro: JS`
<p>An object is a bag of <b>properties</b>: key → value. Values can be anything, including other objects and functions (then they are called <b>methods</b>).</p>
<pre><code>const user = {
  name: 'Ada',
  address: { city: 'London' },
  greet() { return 'Hi, I am ' + this.name; },
};
user.name; user['name'];   // two ways to read a property</code></pre>
<p><b>this</b> is decided at <em>call time</em>: in <code>user.greet()</code> the object before the dot becomes <code>this</code>. Copy the method to another object and <code>this</code> changes with it. <b>Arrow functions have no own <code>this</code></b>: they use the <code>this</code> of the surrounding code (at the top level of a script that is <code>window</code>), so they make poor methods.</p>
<p>Objects live in memory and variables hold a <b>reference</b> to them. <code>const b = a</code> copies the reference, not the object. To copy, use spread: <code>{ ...a }</code>. That copy is <b>shallow</b>: nested objects are still shared.</p>
<div class="flow"><span>a ──┐</span><span>{ name, address ──→ { city } }</span><span>b = a: same object</span></div>
<p><b>Destructuring</b> pulls properties into variables; <b>rest</b> collects what's left:</p>
<pre><code>const { name, role = 'guest' } = user;        // default if missing
const { password, ...safe } = account;          // safe = everything but password
function label({ name, role }) { … }            // works in parameters too</code></pre>
<p><b>Optional chaining</b> <code>a?.b?.c</code> stops and gives <code>undefined</code> instead of throwing "Cannot read properties of undefined". <b>Nullish coalescing</b> <code>x ?? 'default'</code> falls back only for <code>null</code>/<code>undefined</code>; unlike <code>||</code> it keeps <code>0</code> and <code>''</code>.</p>
<p><b>JSON</b> is text: <code>JSON.stringify(obj)</code> turns data into a string (to send to a server or store), <code>JSON.parse(text)</code> rebuilds brand-new objects. Functions and <code>undefined</code> are dropped on the way.</p>`,
    steps: [
      JS`<p>Make <code>user.greet</code> a regular method (<code>greet() { … }</code>), not an arrow, so <code>this.name</code> works.</p>`,
      JS`<p><code>cityOf(person)</code>: return the city with <code>?.</code>, or <code>'Unknown'</code> with <code>??</code>. It must not crash for <code>{}</code> or <code>null</code>.</p>`,
      JS`<p><code>label(person)</code>: destructure <code>{ name, role = 'guest' }</code> in the parameter list and return <code>'Bo (guest)'</code> style text.</p>`,
      JS`<p><code>withoutPassword(account)</code>: use rest destructuring to return a new object without <code>password</code>.</p>`,
      JS`<p><code>deepCopy(value)</code>: return a full copy through <code>JSON.stringify</code> and <code>JSON.parse</code>, so nested objects are not shared.</p>`,
    ],
    starter: {
      'script.js': JS`const user = {
  name: 'Ada',
  role: 'admin',
  address: { city: 'London' },
  greet: () => 'Hi, I am ' + this.name, // TODO: an arrow has no own this
};
console.log(user.greet());

function cityOf(person) {
  // TODO: crashes when person or address is missing. Use ?. and ??
  return person.address.city || 'Unknown';
}

function label(person) {
  // TODO: destructure { name, role = 'guest' }
  return person.name + ' (' + person.role + ')';
}

function withoutPassword(account) {
  // TODO: const { password, ...rest } = account
  return account;
}

function deepCopy(value) {
  return { ...value }; // TODO: spread is shallow. Use JSON.
}

console.log(cityOf(user), label({ name: 'Bo' }));
console.log(withoutPassword({ id: 1, email: 'bo@example.test', password: 'hunter2' }));
`,
      'index.html': consolePage('Objects'),
    },
    solution: {
      'script.js': JS`const user = {
  name: 'Ada',
  role: 'admin',
  address: { city: 'London' },
  greet() {
    return 'Hi, I am ' + this.name;
  },
};
console.log(user.greet());

function cityOf(person) {
  return person?.address?.city ?? 'Unknown';
}

function label({ name, role = 'guest' }) {
  return name + ' (' + role + ')';
}

function withoutPassword(account) {
  const { password, ...rest } = account;
  return rest;
}

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

console.log(cityOf(user), label({ name: 'Bo' }));
console.log(withoutPassword({ id: 1, email: 'bo@example.test', password: 'hunter2' }));
`,
      'index.html': consolePage('Objects'),
    },
    hints: [
      JS`Method shorthand: <code>greet() { return 'Hi, I am ' + this.name; }</code>.`,
      JS`<code>person?.address?.city ?? 'Unknown'</code>. With <code>??</code> an empty city stays <code>''</code>; <code>||</code> would replace it.`,
      JS`<code>function label({ name, role = 'guest' })</code>; <code>const { password, ...rest } = account; return rest;</code>; <code>JSON.parse(JSON.stringify(value))</code>.`,
    ],
    tests: async (t) => {
      t.ok(safeEval(t, 'user.greet()') === 'Hi, I am Ada', 'user.greet() returns "Hi, I am Ada" (got "' + safeEval(t, 'user.greet()') + '")');
      t.ok(safeEval(t, '({ name: "Bo", greet: user.greet }).greet()') === 'Hi, I am Bo', 'this follows the object before the dot: a copied greet on { name: "Bo" } says "Hi, I am Bo"');
      if (isFn(t, 'cityOf')) {
        const got = safeEval(t, 'JSON.stringify([cityOf(user), cityOf({}), cityOf(null), cityOf({ address: { city: "" } })])');
        t.ok(got === '["London","Unknown","Unknown",""]', 'cityOf gives London, Unknown for {} and null without crashing, and keeps an empty city "" (got ' + got + ')');
      } else t.ok(false, 'cityOf is a function');
      if (isFn(t, 'label')) {
        const got = safeEval(t, 'label({ name: "Bo" }) + " / " + label(user)');
        t.ok(got === 'Bo (guest) / Ada (admin)', 'label gives "Bo (guest)" and "Ada (admin)" (got "' + got + '")');
      } else t.ok(false, 'label is a function');
      if (isFn(t, 'withoutPassword')) {
        const got = safeEval(t, '(() => { const a = { id: 1, email: "e", password: "p" }; const r = withoutPassword(a); return r !== a && !("password" in r) && r.id === 1 && r.email === "e" && a.password === "p"; })()');
        t.ok(got === true, 'withoutPassword returns a new object without password, keeps the rest, and leaves the original intact');
      } else t.ok(false, 'withoutPassword is a function');
      if (isFn(t, 'deepCopy')) {
        const got = safeEval(t, '(() => { const c = deepCopy(user); return c.address !== user.address && c.address.city === "London" && c.name === "Ada"; })()');
        t.ok(got === true, 'deepCopy(user) copies nested objects too: copy.address is a different object with the same city');
      } else t.ok(false, 'deepCopy is a function');
    },
    try: [
      JS`Log <code>JSON.stringify(user)</code>. <code>greet</code> is missing: functions are not data. Try <code>JSON.stringify(user, null, 2)</code> for pretty output.`,
      JS`Write <code>const copy = { ...user }; copy.address.city = 'Paris';</code> then log <code>user.address.city</code>. Shallow copies share nested objects.`,
      JS`Try <code>const g = user.greet; g();</code>. Without an object before the dot, <code>this</code> is lost.`,
    ],
    real: JS`
<p>JSON is how browsers and servers talk: <code>fetch</code> bodies, Laravel/Express API responses, <code>localStorage</code> values and <code>package.json</code> itself are all JSON text.</p>
<p>For a real deep copy (that also handles <code>Date</code>, <code>Map</code>, cycles) use the built-in <code>structuredClone(obj)</code>. JSON round-tripping is fine for plain data.</p>
<p>Destructuring is used constantly: React props (<code>function Card({ title, children })</code>), imports (<code>import { useState } from 'react'</code>), and API results (<code>const { data } = await axios.get(url)</code>). TypeScript adds types on top of exactly these object shapes.</p>`,
  };

  /* ------------------------------------------------------------------ 5 */
  const domPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Team</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1 id="title">Loading...</h1>
    <p id="count"></p>
    <ul id="team"></ul>
    <script src="script.js"></script>
  </body>
</html>
`;
  const domCss = JS`body { font-family: system-ui, sans-serif; padding: 1rem; }
#team { list-style: none; padding: 0; }
.person { padding: 6px 10px; margin: 4px 0; border: 1px solid #ddd; border-radius: 6px; }
.person.admin { border-color: #6b46c1; background: #f3efff; font-weight: 600; }
`;
  const people = JS`const people = [
  { id: 1, name: 'Ana', role: 'admin' },
  { id: 2, name: 'Bo', role: 'editor' },
  { id: 3, name: '<b>Mallory</b>', role: 'editor' }, // a user typed HTML into their name
  { id: 4, name: 'Cleo', role: 'admin' },
];
`;
  const dom = {
    id: 'js-dom',
    title: 'The DOM: render a list',
    kind: 'web',
    intro: JS`
<p>When the browser parses HTML it builds the <b>DOM</b>: a tree of JavaScript objects, one per element and text node. <code>document</code> is the root. Changing these objects changes the page: after your script finishes, the browser recalculates styles and layout and repaints.</p>
<div class="flow"><span>document</span><span>html</span><span>body</span><span>ul#team</span><span>li.person</span><span>"Ana" (text node)</span></div>
<pre><code>const list = document.querySelector('#team');   // first match of a CSS selector
document.querySelectorAll('.person');           // all matches (a NodeList)
const li = document.createElement('li');        // a new element, not in the page yet
li.textContent = 'Ana';                          // set its text
li.classList.add('person');                      // class="person"
li.dataset.id = 1;                               // data-id="1"
list.append(li);                                 // now it is in the tree, and visible</code></pre>
<p><b>textContent vs innerHTML.</b> <code>textContent</code> treats the string as plain text: <code>&lt;</code> stays a character. <code>innerHTML</code> runs the string through the HTML parser, so tags in it become real elements.</p>
<div class="warn">Never put user data into <code>innerHTML</code>. If someone's name is <code>&lt;img src=x onerror="steal()"&gt;</code>, the parser creates that image, it fails to load, and their code runs in every visitor's browser. That is <b>XSS</b> (cross-site scripting). Use <code>textContent</code> or <code>createElement</code>.</div>
<p><code>innerHTML +=</code> in a loop is also slow: every time it serializes the whole list to a string, re-parses it and throws away the old nodes (and their event listeners).</p>
<p><code>classList</code> has <code>add</code>, <code>remove</code>, <code>toggle(name, force)</code> and <code>contains</code>. <code>dataset</code> maps <code>data-*</code> attributes: <code>data-user-id</code> becomes <code>dataset.userId</code>. They let you store an id on an element so an event handler can find the matching data later.</p>
<div class="note">The script tag is at the end of <code>&lt;body&gt;</code>, so the elements above it already exist when it runs.</div>`,
    steps: [
      JS`<p>Set the text of <code>#title</code> to <code>Our team</code> (with <code>textContent</code>).</p>`,
      JS`<p>Replace the <code>innerHTML +=</code> line: for each person, <code>createElement('li')</code>, set its <code>textContent</code> to the name, add class <code>person</code>, set <code>dataset.id</code>, and <code>append</code> it to <code>#team</code>.</p>`,
      JS`<p>If <code>person.role === 'admin'</code>, also add the class <code>admin</code>.</p>`,
      JS`<p>Set <code>#count</code> to <code>4 people</code>, computed from <code>people.length</code> with a template literal.</p>`,
      JS`<p>Look at the preview: Mallory's name shows its tags as text instead of turning bold.</p>`,
    ],
    starter: {
      'script.js': people + JS`
// TODO 1: put "Our team" in #title

const list = document.querySelector('#team');
for (const person of people) {
  // TODO 2: unsafe! Use createElement + textContent, class "person", data-id
  // TODO 3: class "admin" for admins
  list.innerHTML += '<li>' + person.name + '</li>';
}

// TODO 4: "4 people" in #count
`,
      'index.html': domPage,
      'style.css': domCss,
    },
    solution: {
      'script.js': people + JS`
document.querySelector('#title').textContent = 'Our team';

const list = document.querySelector('#team');
for (const person of people) {
  const li = document.createElement('li');
  li.textContent = person.name;
  li.classList.add('person');
  li.dataset.id = person.id;
  if (person.role === 'admin') li.classList.add('admin');
  list.append(li);
}

document.querySelector('#count').textContent = ~#{people.length} people~;
`,
      'index.html': domPage,
      'style.css': domCss,
    },
    hints: [
      JS`<code>document.querySelector('#title').textContent = 'Our team';</code>`,
      JS`Inside the loop: <code>const li = document.createElement('li');</code> then <code>li.textContent = person.name;</code>, <code>li.classList.add('person');</code>, <code>li.dataset.id = person.id;</code>, <code>list.append(li);</code>`,
      JS`<code>if (person.role === 'admin') li.classList.add('admin');</code> and <code>document.querySelector('#count').textContent = ~#{people.length} people~;</code>`,
    ],
    tests: async (t) => {
      t.ok(t.text('#title') === 'Our team', '#title says "Our team" (it says "' + t.text('#title') + '")');
      const names = t.$$('#team > li.person').map((li) => li.textContent).join('|');
      t.ok(names === 'Ana|Bo|<b>Mallory</b>|Cleo', '#team has 4 li.person with the names in order (got "' + names + '")');
      t.ok(t.count('#team b') === 0 && t.text('#team li[data-id="3"]') === '<b>Mallory</b>', 'Mallory\'s name is shown as text: no <b> element was created inside #team (no XSS)');
      const ids = t.$$('#team > li').map((li) => li.dataset.id).join(',');
      t.ok(ids === '1,2,3,4', 'Each li has data-id with the person\'s id (got ' + (ids || 'none') + ')');
      const admins = t.$$('#team > li.admin').map((li) => li.dataset.id).join(',');
      t.ok(admins === '1,4', 'Only the admins (Ana and Cleo) have class "admin" (got ' + (admins || 'none') + ')');
      t.ok(t.text('#count') === '4 people', '#count says "4 people" (it says "' + t.text('#count') + '")');
    },
    try: [
      JS`Push a fifth person into <code>people</code> before the loop: the count and the list follow the data automatically.`,
      JS`In the Console tab nothing shows, but in real DevTools (Elements panel) you'd see <code>data-id</code> attributes. Here, add <code>console.log(list.innerHTML)</code> to see how the DOM serializes Mallory's name (<code>&amp;lt;b&amp;gt;</code>).`,
      JS`Swap the order: move the <code>&lt;script&gt;</code> tag into <code>&lt;head&gt;</code>. <code>querySelector</code> returns <code>null</code> because the body isn't parsed yet. Fix it with <code>&lt;script src="script.js" defer&gt;</code>.`,
    ],
    real: JS`
<p>In DevTools, the <b>Elements</b> panel shows the live DOM (not your original HTML). Select an element there and type <code>$0</code> in the Console to get it as a JavaScript object.</p>
<p>Frameworks (React, Vue, Svelte, Alpine) do this createElement/append work for you, and escape text by default, so XSS only creeps back in through explicit escape hatches like React's <code>dangerouslySetInnerHTML</code> or Vue's <code>v-html</code>. If you must render user HTML (a rich-text comment), sanitize it with <b>DOMPurify</b> (<code>npm i dompurify</code>).</p>
<p>Server-side templates escape too: Laravel's <code>{{ $name }}</code> is the Blade equivalent of <code>textContent</code>, and <code>{!! $html !!}</code> is the <code>innerHTML</code> one.</p>`,
  };

  /* ------------------------------------------------------------------ 6 */
  const eventsPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Events</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h2>Pick a flavour</h2>
    <div id="flavors">
      <button data-flavor="vanilla"><b>Vanilla</b></button>
      <button data-flavor="chocolate"><b>Chocolate</b></button>
      <button data-flavor="strawberry"><b>Strawberry</b></button>
    </div>
    <p><button id="add-flavor">Add mint</button></p>
    <p id="picked">Nothing picked yet</p>

    <h2>Newsletter</h2>
    <form id="signup">
      <input id="email" name="email" placeholder="you@example.com">
      <button>Sign up</button>
    </form>
    <p id="msg"></p>
    <script src="script.js"></script>
  </body>
</html>
`;
  const eventsCss = JS`body { font-family: system-ui, sans-serif; padding: 1rem; }
#flavors { display: flex; gap: 8px; padding: 8px; border: 1px dashed #bbb; }
#flavors button { padding: 8px 14px; border-radius: 6px; border: 1px solid #aaa; background: white; }
#flavors button.active { background: #6b46c1; color: white; border-color: #6b46c1; }
`;
  const addFlavor = JS`// Given: adds a new button AFTER the page loaded.
document.querySelector('#add-flavor').addEventListener('click', () => {
  const button = document.createElement('button');
  button.dataset.flavor = 'mint';
  button.innerHTML = '<b>Mint</b>';
  document.querySelector('#flavors').append(button);
});
`;
  const events = {
    id: 'js-events',
    title: 'Events, bubbling & delegation',
    kind: 'web',
    intro: JS`
<p>The browser constantly produces <b>events</b>: clicks, key presses, form submits. You subscribe with <code>element.addEventListener('click', handler)</code>. When the event happens the browser calls your handler with an <b>event object</b> describing it.</p>
<p>An event doesn't just happen "on" one element. It travels through the tree in three <b>phases</b>:</p>
<div class="flow"><span>1. capture: window → document → … → parent</span><span>2. target: the element clicked</span><span>3. bubble: parent → … → document → window</span></div>
<p>Listeners run in the bubble phase by default. So a click on the <code>&lt;b&gt;</code> inside a button also reaches the button, its container and <code>document</code>. Two properties tell them apart:</p>
<pre><code>event.target          // where it actually happened (maybe the &lt;b&gt; inside!)
event.currentTarget   // the element whose listener is running now
event.target.closest('button')   // walk up from target to the nearest button</code></pre>
<p><b>Event delegation</b> uses bubbling: put <em>one</em> listener on a container, and find which child was clicked with <code>closest</code>. It works for any number of children, including ones added later, and you never have to re-attach listeners after re-rendering.</p>
<pre><code>container.addEventListener('click', (event) =&gt; {
  const button = event.target.closest('button');
  if (!button) return;               // clicked the gap between buttons
  console.log(button.dataset.flavor);
});</code></pre>
<p><b>Default actions.</b> Some events have built-in behaviour: a submit navigates to the form's <code>action</code> (reloading the page), a link click follows the link. <code>event.preventDefault()</code> cancels it so your JavaScript can handle the form instead. (<code>event.stopPropagation()</code> is something else: it stops bubbling, and is rarely what you want.)</p>
<div class="note">Listen for <code>submit</code> on the form, not <code>click</code> on its button: submit also fires when the user presses <kbd>Enter</kbd> in a field.</div>`,
    steps: [
      JS`<p>Delete the <code>forEach</code> block that puts a listener on each button. Add <b>one</b> <code>click</code> listener on <code>#flavors</code> instead.</p>`,
      JS`<p>In it, find the button with <code>event.target.closest('button')</code> (return early if there is none), then set <code>#picked</code> to <code>You picked: chocolate</code> using <code>button.dataset.flavor</code>.</p>`,
      JS`<p>Give the clicked button the class <code>active</code> and remove it from all the others.</p>`,
      JS`<p>Listen for <code>submit</code> on <code>#signup</code>: call <code>event.preventDefault()</code>, then put <code>Thanks, a@b.co!</code> in <code>#msg</code> if the email contains <code>@</code>, or <code>Please enter a valid email</code> otherwise.</p>`,
      JS`<p>Click <b>Add mint</b>, then <b>Mint</b>: it works without any extra code.</p>`,
    ],
    starter: {
      'script.js': addFlavor + JS`
// TODO: replace this with ONE listener on #flavors (event delegation)
document.querySelectorAll('#flavors button').forEach((button) => {
  button.addEventListener('click', (event) => {
    // event.target is the <b> when you click the text!
    document.querySelector('#picked').textContent = 'You picked: ' + event.target.dataset.flavor;
  });
});

// TODO: handle submit on #signup with preventDefault
`,
      'index.html': eventsPage,
      'style.css': eventsCss,
    },
    solution: {
      'script.js': addFlavor + JS`
const flavors = document.querySelector('#flavors');
flavors.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return; // a click on the gap between buttons

  for (const b of flavors.querySelectorAll('button')) b.classList.remove('active');
  button.classList.add('active');
  document.querySelector('#picked').textContent = 'You picked: ' + button.dataset.flavor;
});

const form = document.querySelector('#signup');
form.addEventListener('submit', (event) => {
  event.preventDefault(); // no page reload
  const email = form.elements.email.value.trim();
  document.querySelector('#msg').textContent = email.includes('@')
    ? ~Thanks, #{email}!~
    : 'Please enter a valid email';
});
`,
      'index.html': eventsPage,
      'style.css': eventsCss,
    },
    hints: [
      JS`<code>document.querySelector('#flavors').addEventListener('click', (event) =&gt; { … })</code>. Inside, <code>const button = event.target.closest('button'); if (!button) return;</code>`,
      JS`Loop over <code>flavors.querySelectorAll('button')</code> and <code>classList.remove('active')</code>, then <code>button.classList.add('active')</code>.`,
      JS`<code>form.addEventListener('submit', (event) =&gt; { event.preventDefault(); const email = form.elements.email.value.trim(); … })</code>`,
    ],
    tests: async (t) => {
      const picked = () => t.text('#picked');
      await t.click('[data-flavor="chocolate"] b');
      t.ok(picked() === 'You picked: chocolate', 'Clicking the text inside the Chocolate button shows "You picked: chocolate" (shows "' + picked() + '")');
      t.ok(t.count('#flavors .active') === 1 && t.exists('[data-flavor="chocolate"].active'), 'The clicked button gets class "active"');
      await t.click('[data-flavor="vanilla"] b');
      const active = t.$$('#flavors .active').map((b) => b.dataset.flavor).join(',');
      t.ok(picked() === 'You picked: vanilla' && active === 'vanilla', 'Clicking Vanilla moves "active" to it (active: ' + (active || 'none') + ')');
      await t.click('#flavors');
      t.ok(picked() === 'You picked: vanilla' && t.errors().length === 0, 'A click on the container itself (between buttons) changes nothing and throws no error');
      await t.click('#add-flavor');
      if (t.exists('[data-flavor="mint"] b')) await t.click('[data-flavor="mint"] b');
      t.ok(picked() === 'You picked: mint', 'A button added later (Mint) works too, thanks to delegation (shows "' + picked() + '")');
      await t.type('#email', 'nope');
      await t.submit('#signup');
      const bad = t.text('#msg');
      await t.type('#email', 'a@b.co');
      await t.submit('#signup');
      t.ok(bad === 'Please enter a valid email' && t.text('#msg') === 'Thanks, a@b.co!', 'The form shows "Please enter a valid email" for "nope" and "Thanks, a@b.co!" for a@b.co (got "' + bad + '" / "' + t.text('#msg') + '")');
      t.ok(t.submits.length === 0, 'preventDefault stops the browser\'s own submit (it submitted ' + t.submits.length + ' times)');
    },
    try: [
      JS`Add <code>console.log(event.target, event.currentTarget)</code> in your listener and click the text, then the button edge. Watch the two differ.`,
      JS`Add <code>document.addEventListener('click', () =&gt; console.log('document saw it'))</code>: every click bubbles all the way up.`,
      JS`Pass <code>{ capture: true }</code> as the third argument of a <code>document</code> listener: it now runs <em>before</em> the button's.`,
    ],
    real: JS`
<p>In DevTools → Elements, select a node and open the <b>Event Listeners</b> tab to see every listener attached to it and its ancestors. <code>monitorEvents($0, 'click')</code> in the Console logs every click on the selected element.</p>
<p>Delegation is how jQuery's <code>$(document).on('click', '.btn', fn)</code> works, and React attaches a single listener at the root and dispatches to your <code>onClick</code> props internally.</p>
<p>For forms, read all fields at once with <code>new FormData(form)</code> (<code>Object.fromEntries(new FormData(form))</code> gives a plain object), and keep the HTML validation attributes (<code>required</code>, <code>type="email"</code>); the browser checks them before <code>submit</code> fires.</p>`,
  };

  /* ------------------------------------------------------------------ 7 */
  const todoPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Todos</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Todos <small id="remaining"></small></h1>
    <form id="todo-form">
      <input id="todo-input" placeholder="What needs doing?" autocomplete="off">
      <button>Add</button>
    </form>
    <ul id="todo-list"></ul>
    <script src="script.js"></script>
  </body>
</html>
`;
  const todoCss = JS`body { font-family: system-ui, sans-serif; padding: 1rem; max-width: 420px; }
#todo-list { list-style: none; padding: 0; }
#todo-list li { display: flex; gap: 8px; align-items: center; padding: 6px 0; border-bottom: 1px solid #eee; }
#todo-list li span { flex: 1; }
#todo-list li.done span { text-decoration: line-through; color: #999; }
#remaining { font-size: 0.5em; color: #666; }
`;
  const todoTop = JS`// STATE: the single source of truth
let todos = [
  { id: 1, text: 'Read the intro', done: true },
  { id: 2, text: 'Write render()', done: false },
];
let nextId = 3;

const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const remaining = document.querySelector('#remaining');
`;
  const todo = {
    id: 'js-todo',
    title: 'A todo app: state → render',
    kind: 'web',
    intro: JS`
<p>Small scripts change the DOM directly: "on click, add a class to this element, remove that one". As a page grows, that gets messy fast: the truth is scattered over hundreds of elements, and every handler must remember to update every place that shows the same data (the list, the counter, the "clear completed" button…).</p>
<p>The fix, used by React, Vue and every modern framework, is to keep the truth in plain JavaScript <b>state</b> and derive the whole UI from it with one <b>render</b> function:</p>
<div class="flow"><span>event</span><span>change state</span><span>render()</span><span>DOM = f(state)</span></div>
<pre><code>let todos = [{ id: 1, text: 'Read', done: true }];

function render() {
  list.innerHTML = '';            // throw away the old view
  for (const todo of todos) { … } // build it again from the data
  remaining.textContent = …;      // every view of the data, in one place
}

// handlers never touch the list: they change state, then render
todos.push(newTodo);
render();</code></pre>
<p>Why it's better: there's one place that knows how a todo looks; the counter can never disagree with the list; you can test the logic by looking at <code>todos</code>; and saving/loading is just <code>JSON.stringify(todos)</code>.</p>
<p>Rebuilding destroys the old elements, and their listeners with them. That's why the list uses <b>event delegation</b>: one listener on the <code>&lt;ul&gt;</code> that survives every render. Each <code>&lt;li&gt;</code> carries <code>data-id</code>, so the handler can find the matching todo in state.</p>
<div class="note">Re-creating the whole list is fine for dozens or hundreds of items. Frameworks go one step further: they render into a lightweight description, compare it with the previous one, and only touch the DOM nodes that changed (React calls this reconciliation).</div>`,
    steps: [
      JS`<p>Finish <code>render()</code>: clear <code>list</code> first, then for each todo create an <code>&lt;li data-id="…"&gt;</code> with class <code>done</code> when done, containing a checkbox with class <code>toggle</code> (checked when done), a <code>&lt;span&gt;</code> with the text, and a <code>&lt;button class="delete"&gt;</code>.</p>`,
      JS`<p>At the end of <code>render()</code>, show how many are not done in <code>#remaining</code>: <code>1 left</code>.</p>`,
      JS`<p>On <code>submit</code> of the form: <code>preventDefault()</code>, ignore empty text, push <code>{ id: nextId++, text, done: false }</code> into <code>todos</code>, clear the input, <code>render()</code>.</p>`,
      JS`<p>One <code>click</code> listener on <code>list</code>: find the <code>li</code> with <code>closest</code>, read its <code>data-id</code>, and toggle <code>done</code> (target has class <code>toggle</code>) or remove the todo (class <code>delete</code>) <b>in the array</b>, then <code>render()</code>.</p>`,
    ],
    starter: {
      'script.js': todoTop + JS`
function render() {
  // TODO: start from an empty list (otherwise every render duplicates the items)
  for (const todo of todos) {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = todo.text;
    li.append(span);
    // TODO: data-id, class "done", checkbox.toggle, button.delete
    list.append(li);
  }
  // TODO: "N left" in #remaining
}

// TODO: submit on form -> push into todos, render()

// TODO: one click listener on list -> toggle / delete in todos, render()

render();
`,
      'index.html': todoPage,
      'style.css': todoCss,
    },
    solution: {
      'script.js': todoTop + JS`
function render() {
  list.innerHTML = '';
  for (const todo of todos) {
    const li = document.createElement('li');
    li.dataset.id = todo.id;
    li.classList.toggle('done', todo.done);

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.className = 'toggle';
    box.checked = todo.done;

    const span = document.createElement('span');
    span.textContent = todo.text;

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = 'Delete';

    li.append(box, span, del);
    list.append(li);
  }
  const left = todos.filter((todo) => !todo.done).length;
  remaining.textContent = ~#{left} left~;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ id: nextId++, text, done: false });
  input.value = '';
  render();
});

list.addEventListener('click', (event) => {
  const li = event.target.closest('li');
  if (!li) return;
  const id = Number(li.dataset.id);
  if (event.target.classList.contains('toggle')) {
    todos = todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
  } else if (event.target.classList.contains('delete')) {
    todos = todos.filter((todo) => todo.id !== id);
  } else {
    return;
  }
  render();
});

render();
`,
      'index.html': todoPage,
      'style.css': todoCss,
    },
    hints: [
      JS`First line of <code>render()</code>: <code>list.innerHTML = '';</code>. Then <code>li.dataset.id = todo.id;</code> and <code>li.classList.toggle('done', todo.done);</code>`,
      JS`The checkbox: <code>const box = document.createElement('input'); box.type = 'checkbox'; box.className = 'toggle'; box.checked = todo.done;</code>. Append all three with <code>li.append(box, span, del)</code>.`,
      JS`<code>data-id</code> is a string: <code>const id = Number(li.dataset.id);</code>. Toggle: <code>todos = todos.map((t) =&gt; t.id === id ? { ...t, done: !t.done } : t);</code> Delete: <code>todos = todos.filter((t) =&gt; t.id !== id);</code>`,
    ],
    tests: async (t) => {
      const items = () => t.$$('#todo-list > li');
      const state = (code) => safeEval(t, code);
      t.ok(items().length === 2 && t.exists('#todo-list li[data-id="1"].done') && !t.exists('#todo-list li[data-id="2"].done') && t.text('#remaining') === '1 left',
        'On load, 2 todos are rendered, #1 has class "done", and #remaining says "1 left" (says "' + t.text('#remaining') + '")');
      await t.type('#todo-input', 'Buy milk');
      await t.submit('#todo-form');
      const last = items().at(-1);
      t.ok(items().length === 3 && last && last.textContent.includes('Buy milk') && t.$('#todo-input').value === '' && state('todos.length') === 3,
        'Submitting "Buy milk" adds it to todos and to the list, and clears the input (' + items().length + ' items in the list)');
      await t.type('#todo-input', '   ');
      await t.submit('#todo-form');
      t.ok(items().length === 3 && t.submits.length === 0, 'Submitting blank text adds nothing, and the form never does a real submit');
      if (t.exists('#todo-list li[data-id="3"] .toggle')) await t.click('#todo-list li[data-id="3"] .toggle');
      t.ok(t.exists('#todo-list li[data-id="3"].done') && state('todos.find((x) => x.id === 3)?.done') === true && t.text('#remaining') === '1 left',
        'Clicking the .toggle checkbox of "Buy milk" marks it done in state and in the list, and #remaining still says "1 left" (todo #2 is open)');
      if (t.exists('#todo-list li[data-id="1"] .delete')) await t.click('#todo-list li[data-id="1"] .delete');
      t.ok(!t.exists('#todo-list li[data-id="1"]') && state('todos.length') === 2 && items().length === 2, 'Clicking .delete removes todo #1 from state and from the list');
      if (isFn(t, 'render')) { safeEval(t, 'render(); render()'); }
      t.ok(items().length === 2, 'Calling render() again does not duplicate items (' + items().length + ' items after two extra renders)');
    },
    try: [
      JS`In <code>render()</code>, add a "Clear completed" button that is only shown when something is done. Notice you didn't touch any handler to keep it in sync.`,
      JS`Save state: at the end of <code>render()</code> add <code>localStorage.setItem('todos', JSON.stringify(todos))</code>, and at the top load it with <code>JSON.parse(localStorage.getItem('todos')) ?? [...]</code>.`,
      JS`Remove <code>list.innerHTML = ''</code> and add a todo. Every render appends a full copy: that is why rendering starts from scratch.`,
    ],
    real: JS`
<p>This is exactly the model of React: <code>const [todos, setTodos] = useState([])</code> is the state, your component is <code>render()</code>, and <code>setTodos([...todos, newTodo])</code> means "change state, then render". The React track builds this same app.</p>
<p>Without a framework, small libraries make the pattern cheaper: <b>lit-html</b> or <b>Preact</b> only update the nodes that changed, and <b>Alpine.js</b> lets you write it in the HTML (<code>x-data</code>, <code>x-for</code>).</p>
<p>The famous reference implementation is <b>TodoMVC</b> (<code>todomvc.com</code>): the same todo app written in dozens of frameworks, a good way to compare them.</p>`,
  };

  /* ------------------------------------------------------------------ 8 */
  const watchPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Stopwatch</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div id="display">0.0</div>
    <button id="start">Start</button>
    <button id="stop">Stop</button>
    <button id="reset">Reset</button>
    <script src="script.js"></script>
  </body>
</html>
`;
  const watchCss = JS`body { font-family: system-ui, sans-serif; padding: 1rem; }
#display { font: 600 3rem ui-monospace, monospace; margin-bottom: 0.5rem; }
button { font: inherit; padding: 6px 14px; }
`;
  const demo = JS`// Part 1: who runs first?
function demo() {
  console.log('A');
  setTimeout(() => console.log('B'), 0);
  Promise.resolve().then(() => console.log('C'));
  console.log('D');
}
demo();
`;
  const eventLoop = {
    id: 'js-event-loop',
    title: 'Timers & the event loop',
    kind: 'web',
    intro: JS`
<p>JavaScript runs on <b>one thread</b>: it can only do one thing at a time. The engine has a <b>call stack</b> of running functions. Anything that takes time (timers, network, user input) is handled by the browser outside the engine; when it's done, the browser puts a callback in a <b>queue</b>. The <b>event loop</b> repeats one rule:</p>
<div class="flow"><span>run the stack until empty</span><span>run ALL microtasks</span><span>render if needed</span><span>take ONE task</span><span>repeat</span></div>
<ul>
<li><b>Tasks</b> (macrotasks): <code>setTimeout</code>/<code>setInterval</code> callbacks, events, a finished <code>fetch</code> network response.</li>
<li><b>Microtasks</b>: <code>Promise.then</code>/<code>await</code> continuations, <code>queueMicrotask</code>. They run as soon as the stack is empty, before the next task, and before the page repaints.</li>
</ul>
<pre><code>setTimeout(fn, 0)   // NOT "now": "as a task, after the current code and all microtasks"</code></pre>
<p>So <code>setTimeout(fn, 1000)</code> means "at least" 1000 ms: if the stack is busy for 3 seconds (a heavy loop), the timer waits, and so do clicks and painting. That's what a "frozen page" is.</p>
<p><b>Timers.</b> <code>setTimeout(fn, ms)</code> runs once; <code>setInterval(fn, ms)</code> repeats until you call <code>clearInterval(id)</code> with the id it returned. Forgetting the id, or starting a second interval while one runs, gives you two loops ticking at once: the classic "my stopwatch runs double speed" bug.</p>
<div class="warn">Intervals drift: the browser may fire them late (and throttles them in background tabs). Real stopwatches compute elapsed time from <code>Date.now()</code> or <code>performance.now()</code> rather than counting ticks.</div>`,
    steps: [
      JS`<p>Read <code>demo()</code>, then fill <code>prediction</code> with the letters in the order they will be logged, e.g. <code>['A', 'B', 'C', 'D']</code> (that one is wrong). Check your answer in the Console tab.</p>`,
      JS`<p>In <code>start()</code>, do nothing if a timer is already running (<code>timerId !== null</code>), so a double click doesn't create two intervals.</p>`,
      JS`<p>Write <code>stop()</code>: <code>clearInterval(timerId)</code> and set <code>timerId</code> back to <code>null</code>.</p>`,
      JS`<p>Write <code>reset()</code>: stop, set <code>tenths</code> to 0, and show <code>0.0</code> again.</p>`,
    ],
    starter: {
      'script.js': demo + JS`
// TODO: the order of the letters in the Console
const prediction = [];

// Part 2: a stopwatch that ticks every 100 ms
let tenths = 0;
let timerId = null;
const display = document.querySelector('#display');

function show() {
  display.textContent = (tenths / 10).toFixed(1);
}

function start() {
  // TODO: do nothing if already running
  timerId = setInterval(() => {
    tenths++;
    show();
  }, 100);
}

function stop() {
  // TODO: clearInterval and forget the id
}

function reset() {
  // TODO: stop, back to 0, show
}

document.querySelector('#start').addEventListener('click', start);
document.querySelector('#stop').addEventListener('click', stop);
document.querySelector('#reset').addEventListener('click', reset);
`,
      'index.html': watchPage,
      'style.css': watchCss,
    },
    solution: {
      'script.js': demo + JS`
// sync code first (A, D), then microtasks (C), then the next task (B)
const prediction = ['A', 'D', 'C', 'B'];

// Part 2: a stopwatch that ticks every 100 ms
let tenths = 0;
let timerId = null;
const display = document.querySelector('#display');

function show() {
  display.textContent = (tenths / 10).toFixed(1);
}

function start() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    tenths++;
    show();
  }, 100);
}

function stop() {
  clearInterval(timerId);
  timerId = null;
}

function reset() {
  stop();
  tenths = 0;
  show();
}

document.querySelector('#start').addEventListener('click', start);
document.querySelector('#stop').addEventListener('click', stop);
document.querySelector('#reset').addEventListener('click', reset);
`,
      'index.html': watchPage,
      'style.css': watchCss,
    },
    hints: [
      JS`Synchronous <code>console.log</code>s run first, in order. Then the stack is empty: microtasks (the <code>.then</code>). Only then the timer task, even with 0 ms.`,
      JS`<code>if (timerId !== null) return;</code> as the first line of <code>start()</code>.`,
      JS`<code>function stop() { clearInterval(timerId); timerId = null; }</code> and <code>function reset() { stop(); tenths = 0; show(); }</code>`,
    ],
    tests: async (t) => {
      const pred = safeEval(t, 'Array.isArray(prediction) ? prediction.join("") : ""');
      t.ok(pred === 'ADCB', 'prediction is the real order A, D, C, B (yours: ' + (pred.split('').join(', ') || 'empty') + ')');
      const order = t.console.map((l) => l.text).filter((x) => /^[ABCD]$/.test(x)).join('');
      t.ok(order === 'ADCB', 'demo() logged A, D, C, B: sync, then microtask, then timer (logged ' + (order || 'nothing') + ')');
      t.ok(t.text('#display') === '0.0', 'The display starts at 0.0');
      await t.click('#start');
      await t.wait(450);
      const running = safeEval(t, 'tenths');
      t.ok(running >= 3 && running <= 6 && t.text('#display') === (running / 10).toFixed(1), 'After Start and 0.45 s the display shows about 0.4 (shows ' + t.text('#display') + ')');
      await t.click('#stop');
      const stopped = t.text('#display');
      await t.wait(300);
      t.ok(t.text('#display') === stopped, 'Stop freezes the display (' + stopped + ' → ' + t.text('#display') + ')');
      await t.click('#reset');
      await t.wait(250);
      t.ok(t.text('#display') === '0.0' && safeEval(t, 'timerId') === null, 'Reset shows 0.0, keeps it there and leaves timerId null');
      await t.click('#start');
      await t.click('#start');
      await t.wait(520);
      const ticks = safeEval(t, 'tenths');
      await t.click('#stop');
      await t.click('#reset');
      t.ok(ticks >= 3 && ticks <= 7, 'Clicking Start twice does not double the speed: about 5 ticks in 0.5 s (counted ' + ticks + ')');
    },
    try: [
      JS`Add <code>queueMicrotask(() =&gt; console.log('E'))</code> and <code>setTimeout(() =&gt; console.log('F'))</code> to <code>demo()</code>. Predict first.`,
      JS`Add a button that runs <code>const end = Date.now() + 2000; while (Date.now() &lt; end) {}</code>. Click it while the stopwatch runs: everything freezes for 2 seconds, because the stack never empties.`,
      JS`Make the stopwatch accurate: save <code>startedAt = Date.now()</code> in <code>start()</code> and display <code>(Date.now() - startedAt) / 1000</code> in each tick.`,
    ],
    real: JS`
<p>DevTools → <b>Performance</b> → record, then click around: you see every task as a block on the main thread, with long tasks (&gt; 50 ms) flagged in red. That is where "the page is janky" gets diagnosed.</p>
<p>For smooth animation use <code>requestAnimationFrame(fn)</code>, which runs right before each repaint, instead of <code>setInterval(fn, 16)</code>. Heavy work moves to a <b>Web Worker</b> (a second thread with its own event loop).</p>
<p>Node.js has the same model (built on libuv) with extra phases and <code>process.nextTick</code>, which runs even before promise microtasks. Jake Archibald's talk "In The Loop" is the classic visual explanation.</p>`,
  };

  /* ------------------------------------------------------------------ 9 */
  const scoresPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Scores</title>
  </head>
  <body>
    <h1>Scores</h1>
    <p id="out">Not loaded</p>
    <script src="script.js"></script>
  </body>
</html>
`;
  const scoresMain = JS`
// Uses your functions to fill the page.
async function main() {
  const out = document.querySelector('#out');
  out.textContent = 'Loading scores...';
  const total = await totalScore(['ada', 'bo', 'cleo']);
  out.textContent = 'Total: ' + total;
}
main();
`;
  const promises = {
    id: 'js-promises',
    title: 'Promises & async/await',
    kind: 'web',
    intro: JS`
<p>A <b>Promise</b> is an object standing in for a value that isn't ready yet. It is always in one of three <b>states</b>, and it settles only once:</p>
<div class="flow"><span>pending</span><span>fulfilled (with a value)</span></div>
<div class="flow"><span>pending</span><span>rejected (with an error)</span></div>
<p>You create one by giving <code>new Promise</code> an <em>executor</em> function. It runs immediately and receives two functions; call <code>resolve(value)</code> when the work succeeds or <code>reject(error)</code> when it fails:</p>
<pre><code>const p = new Promise((resolve, reject) =&gt; {
  setTimeout(() =&gt; resolve('done'), 500);
});
p.then((value) =&gt; console.log(value))     // runs later, as a microtask
 .catch((error) =&gt; console.error(error));</code></pre>
<p><code>then</code> returns a <em>new</em> promise, which is why you can chain. If anything in the chain throws or rejects, control jumps to the next <code>catch</code>.</p>
<p><b>async/await</b> is nicer syntax for the same thing. An <code>async</code> function always returns a promise. <code>await p</code> pauses <em>that function</em> (not the page!): the engine saves its position, returns to the event loop, and resumes it as a microtask when <code>p</code> settles. A rejected promise makes <code>await</code> throw, so you handle errors with ordinary <code>try/catch</code>:</p>
<pre><code>async function load() {
  try {
    const value = await p;
    return value.toUpperCase();
  } catch (error) {
    return 'failed: ' + error.message;
  }
}</code></pre>
<p><b>Sequential vs parallel.</b> Two <code>await</code>s in a row wait one after the other: 100 ms + 100 ms. <code>Promise.all([a, b])</code> starts waiting on both at once and resolves with an array of results when all are done (100 ms total), or rejects as soon as one fails.</p>
<div class="warn">A rejected promise that nobody catches shows "Uncaught (in promise)" in the console. Always end a chain with <code>catch</code>, or <code>await</code> inside <code>try</code>.</div>`,
    steps: [
      JS`<p>Write <code>delay(ms, value)</code>: return a <code>new Promise</code> that resolves with <code>value</code> after <code>ms</code> milliseconds.</p>`,
      JS`<p>Finish <code>fetchScore(name)</code>: when <code>name</code> isn't in <code>scores</code>, <code>reject(new Error('No player: ' + name))</code> instead of resolving.</p>`,
      JS`<p>Write <code>safeScore(name)</code> with <code>try</code>/<code>await</code>/<code>catch</code>: return the score, or <code>0</code> when <code>fetchScore</code> rejects.</p>`,
      JS`<p>Make <code>totalScore(names)</code> fetch all scores <b>in parallel</b> with <code>Promise.all(names.map(fetchScore))</code>, then add them up. The page should show <code>Total: 89</code>.</p>`,
    ],
    starter: {
      'script.js': JS`function delay(ms, value) {
  // TODO: return a new Promise that resolves with value after ms
}

const scores = { ada: 42, bo: 17, cleo: 30 };

// Pretends to ask a slow server (100 ms).
function fetchScore(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // TODO: reject with new Error('No player: ' + name) for unknown names
      resolve(scores[name]);
    }, 100);
  });
}

async function safeScore(name) {
  // TODO: try/await/catch, return 0 on error
  return fetchScore(name);
}

async function totalScore(names) {
  // TODO: this waits for each score one after the other. Use Promise.all.
  let total = 0;
  for (const name of names) {
    total += await fetchScore(name);
  }
  return total;
}
` + scoresMain,
      'index.html': scoresPage,
    },
    solution: {
      'script.js': JS`function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

const scores = { ada: 42, bo: 17, cleo: 30 };

// Pretends to ask a slow server (100 ms).
function fetchScore(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Object.hasOwn(scores, name)) resolve(scores[name]);
      else reject(new Error('No player: ' + name));
    }, 100);
  });
}

async function safeScore(name) {
  try {
    return await fetchScore(name);
  } catch (error) {
    console.warn(error.message);
    return 0;
  }
}

async function totalScore(names) {
  const all = await Promise.all(names.map((name) => fetchScore(name)));
  return all.reduce((sum, score) => sum + score, 0);
}
` + scoresMain,
      'index.html': scoresPage,
    },
    hints: [
      JS`<code>return new Promise((resolve) =&gt; { setTimeout(() =&gt; resolve(value), ms); });</code>`,
      JS`In <code>fetchScore</code>: <code>if (name in scores) resolve(scores[name]); else reject(new Error('No player: ' + name));</code>`,
      JS`<code>try { return await fetchScore(name); } catch (error) { return 0; }</code>. Without <code>await</code> the promise is returned before it rejects, so the <code>catch</code> never sees it.`,
      JS`<code>const all = await Promise.all(names.map((name) =&gt; fetchScore(name))); return all.reduce((s, n) =&gt; s + n, 0);</code>`,
    ],
    tests: async (t) => {
      const settle = async (code) => {
        try { return { ok: true, value: await t.eval(code) }; } catch (e) { return { ok: false, error: e }; }
      };
      if (isFn(t, 'delay')) {
        const t0 = Date.now();
        const p = safeEval(t, 'delay(80, "done")');
        const isPromise = p instanceof t.win.Promise;
        const r = await settle('delay(80, "done")');
        const ms = Date.now() - t0;
        t.ok(isPromise && r.value === 'done' && ms >= 70, 'delay(80, "done") returns a Promise that resolves with "done" after 80 ms (took ' + ms + ' ms)');
      } else t.ok(false, 'delay is a function');
      const ada = await settle('fetchScore("ada")');
      t.ok(ada.ok && ada.value === 42, 'fetchScore("ada") resolves with 42');
      const nobody = await settle('fetchScore("nobody")');
      t.ok(!nobody.ok && nobody.error && nobody.error.message === 'No player: nobody', 'fetchScore("nobody") rejects with Error "No player: nobody"' + (nobody.ok ? ' (it resolved with ' + nobody.value + ')' : ''));
      const safe = await settle('Promise.all([safeScore("nobody"), safeScore("bo")])');
      t.ok(safe.ok && safe.value && safe.value[0] === 0 && safe.value[1] === 17, 'safeScore catches the rejection: safeScore("nobody") is 0, safeScore("bo") is 17' + (safe.ok ? '' : ' (it rejected: ' + (safe.error && safe.error.message) + ')'));
      const t1 = Date.now();
      const total = await settle('totalScore(["ada", "bo", "cleo"])');
      const took = Date.now() - t1;
      t.ok(total.ok && total.value === 89, 'totalScore(["ada", "bo", "cleo"]) resolves with 89');
      t.ok(total.ok && took < 200, 'totalScore waits for the three scores in parallel: about 100 ms, not 300 (took ' + took + ' ms)');
      await t.waitFor(() => t.text('#out') !== 'Loading scores...', 1500);
      t.ok(t.text('#out') === 'Total: 89', 'The page shows "Total: 89" (shows "' + t.text('#out') + '")');
    },
    try: [
      JS`Call <code>totalScore(['ada', 'nobody'])</code>: <code>Promise.all</code> rejects with the first error. Swap in <code>Promise.allSettled</code> and log the result.`,
      JS`Log <code>console.log(fetchScore('ada'))</code> without <code>await</code>: you get the promise, not 42.`,
      JS`Race a slow request against a timeout: <code>Promise.race([fetchScore('ada'), delay(50, 'too slow')])</code>.`,
    ],
    real: JS`
<p>Almost every async browser and Node API returns promises: <code>fetch</code>, <code>response.json()</code>, <code>navigator.clipboard.writeText</code>, Node's <code>fs/promises</code>. In ES modules (and Node, and the DevTools Console) you can even <code>await</code> at the top level.</p>
<p>Older callback-style APIs can be wrapped: Node has <code>util.promisify(fn)</code>, and the <code>new Promise((resolve, reject) =&gt; …)</code> pattern you wrote here is how it's done by hand.</p>
<p>DevTools shows async stack traces: a breakpoint after an <code>await</code> still lists the function that started the chain. In tests (Vitest, Jest), make test functions <code>async</code> and <code>await</code> the code under test, or the test finishes before the promise does.</p>`,
  };

  /* ------------------------------------------------------------------ 10 */
  const fetchPage = JS`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Users</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h2>Users</h2>
    <button id="load">Load users</button>
    <p id="status">Click the button.</p>
    <ul id="users"></ul>

    <h2>New todo</h2>
    <form id="todo-form">
      <input id="todo-title" name="title" placeholder="What needs doing?" autocomplete="off">
      <button>Add</button>
    </form>
    <ul id="todos"></ul>
    <script src="script.js"></script>
  </body>
</html>
`;
  const fetchCss = JS`body { font-family: system-ui, sans-serif; padding: 1rem; }
#status { color: #555; }
`;
  const fetchLesson = {
    id: 'js-fetch',
    title: 'fetch & JSON: talk to an API',
    kind: 'web',
    intro: JS`
<p><code>fetch(url)</code> sends an <b>HTTP request</b> and returns a promise. The network work happens in the browser, outside the JavaScript thread, so the page stays responsive; when the response arrives, your <code>await</code> resumes.</p>
<div class="flow"><span>fetch('/api/users')</span><span>GET /api/users HTTP/1.1</span><span>server</span><span>200 OK + JSON body</span><span>response.json()</span><span>array of objects</span></div>
<p>It happens in two steps: the first promise resolves as soon as the status and headers arrive (a <code>Response</code>); the body may still be streaming, so reading it is a second promise:</p>
<pre><code>const response = await fetch('/api/users');
if (!response.ok) throw new Error('HTTP ' + response.status);
const users = await response.json();   // parse the JSON text into objects</code></pre>
<div class="warn"><code>fetch</code> only rejects when the request couldn't be made at all (offline, DNS, CORS). A <b>404 or 500 still resolves</b>, with <code>response.ok === false</code>. You must check it yourself.</div>
<p>To <b>send</b> data, pass options: the method, a header saying the body is JSON, and the body as a string:</p>
<pre><code>await fetch('/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Buy milk', completed: false }),
});   // the server answers 201 Created with the new todo, including its id</code></pre>
<p><b>UI states.</b> A request can take seconds or fail, so a good UI shows three states: <em>loading</em> (set before the <code>await</code>), <em>success</em> (render data) and <em>error</em> (in <code>catch</code>).</p>
<div class="note">This lab has a small fake API: <code>/api/users</code>, <code>/api/posts</code>, <code>/api/todos</code>, <code>/api/products</code> answer after 300 ms. Each request appears in the Console tab, like DevTools' Network panel.</div>`,
    steps: [
      JS`<p>In <code>loadUsers(url)</code>, first set <code>#status</code> to <code>Loading...</code> and empty <code>#users</code>.</p>`,
      JS`<p>Then, inside <code>try</code>: <code>await fetch(url)</code>, throw <code>new Error('HTTP ' + response.status)</code> if <code>!response.ok</code>, and <code>await response.json()</code>.</p>`,
      JS`<p>For each user append <code>&lt;li&gt;Ana Silva (Lisbon)&lt;/li&gt;</code> (name and city) to <code>#users</code>, and set <code>#status</code> to <code>5 users</code>. In <code>catch</code>, set it to <code>'Error: ' + error.message</code>.</p>`,
      JS`<p>Call <code>loadUsers()</code> when <code>#load</code> is clicked.</p>`,
      JS`<p>Write <code>addTodo(title)</code>: <code>POST</code> JSON <code>{ title, completed: false }</code> to <code>/api/todos</code>, append <code>&lt;li&gt;#5 Buy milk&lt;/li&gt;</code> (id and title from the response) to <code>#todos</code>, and return the created todo. Call it from the form's <code>submit</code> (with <code>preventDefault</code>).</p>`,
    ],
    starter: {
      'script.js': JS`const statusEl = document.querySelector('#status');
const usersEl = document.querySelector('#users');
const todosEl = document.querySelector('#todos');

async function loadUsers(url = '/api/users') {
  // TODO 1: 'Loading...' in #status, empty #users
  // TODO 2: try { fetch, check response.ok, response.json() }
  // TODO 3: an <li> "Name (City)" per user, then 'N users'
  // TODO 4: catch (error) -> 'Error: ' + error.message
}

// TODO 5: loadUsers() when #load is clicked

async function addTodo(title) {
  // TODO 6: POST { title, completed: false } as JSON to /api/todos,
  //         add "<li>#id title</li>" to #todos, return the new todo
}

const form = document.querySelector('#todo-form');
// TODO 7: on submit: preventDefault, addTodo(input value), clear the input
`,
      'index.html': fetchPage,
      'style.css': fetchCss,
    },
    solution: {
      'script.js': JS`const statusEl = document.querySelector('#status');
const usersEl = document.querySelector('#users');
const todosEl = document.querySelector('#todos');

async function loadUsers(url = '/api/users') {
  statusEl.textContent = 'Loading...';
  usersEl.innerHTML = '';
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const users = await response.json();
    for (const user of users) {
      const li = document.createElement('li');
      li.textContent = ~#{user.name} (#{user.city})~;
      usersEl.append(li);
    }
    statusEl.textContent = ~#{users.length} users~;
  } catch (error) {
    statusEl.textContent = 'Error: ' + error.message;
  }
}

document.querySelector('#load').addEventListener('click', () => loadUsers());

async function addTodo(title) {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, completed: false }),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const todo = await response.json();
  const li = document.createElement('li');
  li.textContent = ~##{todo.id} #{todo.title}~;
  todosEl.append(li);
  return todo;
}

const form = document.querySelector('#todo-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = form.elements.title;
  const title = input.value.trim();
  if (!title) return;
  input.value = '';
  try {
    await addTodo(title);
  } catch (error) {
    statusEl.textContent = 'Error: ' + error.message;
  }
});
`,
      'index.html': fetchPage,
      'style.css': fetchCss,
    },
    hints: [
      JS`The loading text goes <em>before</em> the first <code>await</code>, so it shows while the request is in flight.`,
      JS`<code>const response = await fetch(url); if (!response.ok) throw new Error('HTTP ' + response.status); const users = await response.json();</code>`,
      JS`<code>document.querySelector('#load').addEventListener('click', () =&gt; loadUsers());</code> (an arrow, so the click event isn't passed in as <code>url</code>).`,
      JS`<code>fetch('/api/todos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, completed: false }) })</code>, then <code>const todo = await response.json();</code>`,
    ],
    tests: async (t) => {
      t.ok(t.count('#users li') === 0 && !t.logged('/api/users'), 'Nothing is fetched before the button is clicked');
      if (isFn(t, 'loadUsers')) {
        const p = safeEval(t, 'loadUsers()');
        const during = t.text('#status');
        try { await p; } catch (e) { /* reported below */ }
        await t.settle();
        t.ok(/^Loading/.test(during), 'While the request is in flight, #status says "Loading..." (said "' + during + '")');
      } else t.ok(false, 'loadUsers is a function');
      await t.click('#load');
      const items = t.$$('#users li').map((li) => li.textContent.trim());
      t.ok(items.length === 5 && items[0] === 'Ana Silva (Lisbon)' && t.text('#status') === '5 users',
        'Clicking Load users shows 5 li ("Ana Silva (Lisbon)" first) without duplicates, and "5 users" (got ' + items.length + ' items, status "' + t.text('#status') + '")');
      t.ok(t.logged('GET /api/users → 200'), 'The request GET /api/users → 200 was made (see the Console tab)');
      if (isFn(t, 'loadUsers')) {
        try { await safeEval(t, 'loadUsers("/api/nope")'); } catch (e) { /* reported below */ }
        await t.settle();
      }
      t.ok(/^Error: /.test(t.text('#status')) && t.errors().length === 0, 'A 404 (loadUsers("/api/nope")) shows "Error: ..." in #status and is caught (status: "' + t.text('#status') + '")');
      await t.type('#todo-title', 'Buy milk');
      await t.submit('#todo-form');
      const todoText = t.text('#todos');
      t.ok(t.logged('POST /api/todos → 201') && /#\d+ Buy milk/.test(todoText) && t.submits.length === 0,
        'Submitting "Buy milk" POSTs to /api/todos (201) and lists it with its new id, e.g. "#5 Buy milk" (list: "' + todoText + '")');
      if (isFn(t, 'addTodo')) {
        let created = null;
        try { created = await t.eval('addTodo("Test")'); } catch (e) { created = null; }
        t.ok(created && typeof created.id === 'number' && created.title === 'Test' && created.completed === false, 'addTodo("Test") returns the created todo from the server, with a numeric id');
      } else t.ok(false, 'addTodo is a function');
    },
    try: [
      JS`Fetch <code>/api/users?city=Lyon</code> or <code>/api/posts?_limit=2</code>: query strings filter on the (fake) server.`,
      JS`Remove the <code>if (!response.ok)</code> line and load <code>/api/nope</code>. No error is shown: the 404 body <code>{ message }</code> is treated as data, and <code>users</code> is not an array.`,
      JS`Remember the last list in <code>localStorage</code>: after rendering, <code>localStorage.setItem('users', JSON.stringify(users))</code>; on page load, render <code>JSON.parse(localStorage.getItem('users') ?? '[]')</code> right away, then refresh from the API.`,
    ],
    real: JS`
<p>In DevTools → <b>Network</b> you see every request: method, status, headers, timing, and the response body. Filter by "Fetch/XHR". Right-click a request → "Copy as fetch" gives you the exact code.</p>
<p>A real API lives on a server: Laravel (<code>Route::apiResource('todos', TodoController::class)</code>), Express, or Next.js route handlers. If it is on another origin, the server must send <b>CORS</b> headers, or the browser blocks the response.</p>
<p>Many projects wrap fetch in a small helper (or use <b>axios</b>, <code>npm i axios</code>, which throws on 4xx/5xx and parses JSON for you), and React apps often use <b>TanStack Query</b> to cache responses and handle loading/error states.</p>
<p>Bonus syntax you'll meet in such helpers: <code>class ApiClient { constructor(base) { this.base = base; } async get(path) { … } }</code>. Classes are templates for objects with methods; <code>new ApiClient('/api')</code> creates one, and <code>this</code> inside the methods is that object.</p>`,
  };

  LAB.track({
    id: 'javascript',
    title: 'JavaScript',
    group: 'web',
    realTitle: 'In a real project',
    blurb: 'The language of the browser: values, functions, arrays and objects, the DOM, events, promises and fetch.',
    lessons: [values, functions, arrays, objects, dom, events, todo, eventLoop, promises, fetchLesson],
  });
})();
