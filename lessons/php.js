/* PHP foundations: the PHP you need before Laravel makes sense.
   Every lesson ends with "where you'll see this in Laravel". */
LAB.track({
  id: 'php',
  title: 'PHP foundations',
  blurb: 'Variables to reflection: the exact PHP features Laravel is built from, learned by coding them.',
  lessons: [

  /* ------------------------------------------------------------------ 1 */
  {
    id: 'php-basics',
    title: 'Variables, strings & output',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>A PHP file is a script that runs <strong>top to bottom, once per request</strong>. There is no long-running
page like in the browser: the request comes in, PHP compiles your file to opcodes, the Zend engine runs them,
and everything you <code>echo</code> goes into an output buffer that becomes the HTTP response body. Then all
variables are thrown away.</p>
<div class="flow"><span>HTTP request</span><span>PHP compiles file to opcodes</span><span>Zend VM runs them</span><span>echo → output buffer</span><span>Response body</span></div>
<p>Coming from JS, the differences that matter:</p>
<ul>
  <li>Every variable starts with <code>$</code>: <code>$name = 'Ana';</code>. No <code>let</code>/<code>const</code>; a variable exists from its first assignment.</li>
  <li>Scalar types: <code>int</code>, <code>float</code>, <code>string</code>, <code>bool</code>, plus <code>null</code>. <code>12</code> and <code>12.0</code> are different types (JS has only <code>number</code>).</li>
  <li><strong>Concatenation is <code>.</code></strong>, not <code>+</code>. <code>'5' + 3</code> is <code>8</code> (PHP converts the string to a number), <code>'5' . 3</code> is <code>'53'</code>.</li>
  <li><strong>Single quotes are literal</strong>: <code>'Hi $name\n'</code> prints exactly that. <strong>Double quotes interpolate</strong>:
  <code>"Hi $name\n"</code> or, safer for expressions, <code>"Hi {$user->name}"</code>. It works like JS template literals, but inside ordinary double quotes.</li>
  <li><code>echo</code> writes text. <code>var_dump($x)</code> shows type <em>and</em> value (<code>float(37.5)</code>). In this lab (and in Laravel) <code>dump($x)</code> prints it nicely and <code>dd($x)</code> dumps and stops.</li>
</ul>
<div class="note">PHP has tons of global string functions: <code>strtolower</code>, <code>str_replace</code>, <code>number_format</code>, <code>str_contains</code>... They are plain functions, not methods: <code>strtolower($s)</code>, not <code>$s.toLowerCase()</code>.</div>`,
    steps: [
      LAB.code`The starter already has <code>$product</code>, <code>$price</code>, <code>$qty</code> and <code>$inStock</code>. Compute <code>$total</code> as <code>$price * $qty</code> (it should be the float <code>37.5</code>).`,
      LAB.code`Echo the line <code>Product: Laravel Mug</code> using <strong>double-quote interpolation</strong>, e.g. <code>echo "Product: {$product}\n";</code>`,
      LAB.code`Echo <code>Total: 37.50</code> using <strong>concatenation</strong> with <code>.</code> and <code>number_format($total, 2)</code>.`,
      LAB.code`Build <code>$slug</code> from <code>$product</code>: replace spaces with <code>-</code> (<code>str_replace</code>) and lowercase it (<code>strtolower</code>), so it becomes <code>laravel-mug</code>. Echo <code>Slug: laravel-mug</code>.`,
      LAB.code`Finally call <code>var_dump($total);</code> and <code>dump($inStock);</code> and compare how each shows the value.`,
    ],
    starter: LAB.code`<?php
$product = 'Laravel Mug';
$price   = 12.5;   // float
$qty     = 3;      // int
$inStock = true;   // bool

// TODO 1: compute the total price
$total = 0;

// TODO 2: echo "Product: Laravel Mug" using double-quote interpolation

// TODO 3: echo "Total: 37.50" using concatenation (.) and number_format()

// TODO 4: build $slug ("laravel-mug") and echo "Slug: laravel-mug"
$slug = '';

// TODO 5: var_dump($total) and dump($inStock)
`,
    solution: LAB.code`<?php
$product = 'Laravel Mug';
$price   = 12.5;
$qty     = 3;
$inStock = true;

$total = $price * $qty;

echo "Product: {$product}\n";
echo 'Total: ' . number_format($total, 2) . "\n";

$slug = strtolower(str_replace(' ', '-', $product));
echo "Slug: $slug\n";

var_dump($total);
dump($inStock);
`,
    hints: [
      LAB.code`Multiplying a float by an int gives a float: <code>$total = $price * $qty;</code>`,
      LAB.code`Only double quotes interpolate. <code>'Product: $product'</code> prints the dollar sign literally.`,
      LAB.code`<code>'Total: ' . number_format($total, 2) . "\n"</code>: dots join the pieces.`,
      LAB.code`Functions nest from the inside out: <code>strtolower(str_replace(' ', '-', $product))</code>.`,
    ],
    tests: LAB.code`
$out = lab_output();
lab_check(isset($total) && is_float($total) && abs($total - 37.5) < 0.0001, '$total is the float 37.5 ($price * $qty)');
lab_check(str_contains($out, 'Product: Laravel Mug'), 'Output contains "Product: Laravel Mug"');
lab_check(str_contains($out, 'Total: 37.50'), 'Output contains "Total: 37.50" (two decimals)');
lab_check(isset($slug) && $slug === 'laravel-mug', '$slug is "laravel-mug"');
lab_check(str_contains($out, 'Slug: laravel-mug'), 'Output contains "Slug: laravel-mug"');
lab_check(str_contains($out, 'float(37.5)'), 'var_dump($total) printed float(37.5)');
`,
    real: LAB.code`
<p>In Laravel you rarely <code>echo</code> directly; controllers <em>return</em> strings, views or JSON and the
framework sends them. But the same ideas are everywhere:</p>
<pre><code class="php">// routes/web.php
Route::get('/hello/{name}', function (string $name) {
    return "Hello, {$name}!";          // interpolation
});

// Laravel's string helpers wrap the plain PHP functions you just used
use Illuminate\Support\Str;
Str::slug('Laravel Mug');              // "laravel-mug"
dump($request->all());                 // pretty dump, keeps going
dd($user);                             // dump and die</code></pre>
<p>Blade's <code>{{ $product }}</code> compiles to <code>&lt;?php echo e($product); ?&gt;</code>: an echo plus HTML escaping.</p>`,
    try: [
      LAB.code`Change <code>echo "Product: {$product}\n";</code> to single quotes and run. Read what gets printed.`,
      LAB.code`Add <code>var_dump('5' + 3, '5' . 3);</code>: one is <code>int(8)</code>, the other <code>string(2) "53"</code>.`,
      LAB.code`Echo a variable you never defined, like <code>echo $nope;</code>, and read the warning. PHP keeps running and treats it as <code>null</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 'php-arrays',
    title: 'Arrays: lists & maps',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>PHP has <strong>one</strong> array type, and it covers both JS arrays and JS objects-as-maps. Internally it is an
<strong>ordered hash table</strong>: every element has a key (int or string) and the insertion order is kept.</p>
<pre><code class="php">$list = ['a', 'b', 'c'];                 // keys 0, 1, 2 assigned for you
$user = ['name' => 'Ana', 'role' => 'admin']; // "associative" array (a map)
$list[] = 'd';                           // append (like push)
$user['email'] = 'ana@example.test';     // add a key</code></pre>
<p>Arrays of associative arrays are how PHP represents rows: database results, JSON payloads, config files.</p>
<div class="warn"><strong>Arrays are values, not references.</strong> <code>$b = $a; $b[] = 1;</code> does <em>not</em> change <code>$a</code>
(PHP copies lazily, on the first write). In JS, both names would point to the same array. Objects, on the other hand, <em>are</em> passed by handle, as in JS.</div>
<p>Loop with <code>foreach ($users as $user)</code> or, to get keys too, <code>foreach ($users as $i => $user)</code>.</p>
<p>The built-in functional helpers take the array and a callback:</p>
<ul>
  <li><code>array_map(fn ($u) => $u['name'], $users)</code>: transform each element (callback comes <em>first</em>)</li>
  <li><code>array_filter($users, fn ($u) => $u['active'])</code>: keep matches (array comes first, and <strong>keys are preserved</strong>, so wrap in <code>array_values()</code> to get 0, 1, 2 again)</li>
  <li><code>array_column($users, 'name')</code>: pluck one field; <code>array_column($users, 'email', 'name')</code> builds a name → email map</li>
  <li><code>array_keys</code>, <code>in_array</code>, <code>count</code></li>
  <li>Spread: <code>[...$a, ...$b]</code> merges lists, the same as in JS</li>
</ul>
<p><code>fn ($u) => ...</code> is an arrow function, PHP's version of <code>u => ...</code>. Closures get their own lesson later.</p>`,
    steps: [
      LAB.code`Write <code>function names(array $users): array</code> that returns just the <code>name</code> of each user, in order. Use <code>array_column</code>.`,
      LAB.code`Write <code>function activeOnly(array $users): array</code> that keeps users whose <code>'active'</code> is true and returns a <strong>re-indexed</strong> list (<code>array_values(array_filter(...))</code>).`,
      LAB.code`Write <code>function countByRole(array $users): array</code> that uses <code>foreach</code> to return a map like <code>['admin' => 1, 'editor' => 2]</code>. Tip: <code>$counts[$role] = ($counts[$role] ?? 0) + 1;</code>`,
      LAB.code`Build <code>$everyone</code> by spreading <code>$users</code> and <code>$guests</code> into one list: <code>[...$users, ...$guests]</code>.`,
      LAB.code`Loop over <code>$everyone</code> with <code>foreach</code> and echo one line per person: <code>- Ana (admin)</code>.`,
    ],
    starter: LAB.code`<?php
$users = [
    ['name' => 'Ana',   'email' => 'ana@example.test',   'role' => 'admin',  'active' => true],
    ['name' => 'Bruno', 'email' => 'bruno@example.test', 'role' => 'editor', 'active' => false],
    ['name' => 'Chloe', 'email' => 'chloe@example.test', 'role' => 'editor', 'active' => true],
];
$guests = [
    ['name' => 'Dev', 'email' => 'dev@example.test', 'role' => 'guest', 'active' => true],
];

function names(array $users): array
{
    // TODO: return ['Ana', 'Bruno', ...] using array_column
    return [];
}

function activeOnly(array $users): array
{
    // TODO: array_filter + array_values
    return $users;
}

function countByRole(array $users): array
{
    $counts = [];
    // TODO: foreach over $users and count each role
    return $counts;
}

// TODO: $everyone = spread $users and $guests into one list
$everyone = $users;

// TODO: foreach $everyone, echo "- Ana (admin)" lines

dump(names($users));
`,
    solution: LAB.code`<?php
$users = [
    ['name' => 'Ana',   'email' => 'ana@example.test',   'role' => 'admin',  'active' => true],
    ['name' => 'Bruno', 'email' => 'bruno@example.test', 'role' => 'editor', 'active' => false],
    ['name' => 'Chloe', 'email' => 'chloe@example.test', 'role' => 'editor', 'active' => true],
];
$guests = [
    ['name' => 'Dev', 'email' => 'dev@example.test', 'role' => 'guest', 'active' => true],
];

function names(array $users): array
{
    return array_column($users, 'name');
}

function activeOnly(array $users): array
{
    return array_values(array_filter($users, fn (array $u) => $u['active']));
}

function countByRole(array $users): array
{
    $counts = [];
    foreach ($users as $user) {
        $role = $user['role'];
        $counts[$role] = ($counts[$role] ?? 0) + 1;
    }
    return $counts;
}

$everyone = [...$users, ...$guests];

foreach ($everyone as $person) {
    echo "- {$person['name']} ({$person['role']})\n";
}

dump(names($users));
dump(array_column($users, 'email', 'name'));
dump(countByRole($everyone));
`,
    hints: [
      LAB.code`<code>array_column($users, 'name')</code> plucks one key from every row.`,
      LAB.code`<code>array_filter</code> keeps the original keys (0 and 2, say). <code>array_values</code> renumbers them 0, 1.`,
      LAB.code`Inside a double-quoted string, wrap array access in braces: <code>"- {$person['name']} ({$person['role']})\n"</code>.`,
    ],
    tests: LAB.code`
$fresh = [
    ['name' => 'Zoe', 'role' => 'admin', 'active' => false],
    ['name' => 'Yan', 'role' => 'guest', 'active' => true],
    ['name' => 'Xia', 'role' => 'guest', 'active' => true],
];
lab_check(function_exists('names') && names($fresh) === ['Zoe', 'Yan', 'Xia'], "names() returns ['Zoe', 'Yan', 'Xia'] for a fresh list");
lab_check(function_exists('activeOnly') && array_column(activeOnly($fresh), 'name') === ['Yan', 'Xia'] && array_keys(activeOnly($fresh)) === [0, 1], 'activeOnly() keeps active users and re-indexes from 0');
lab_check(function_exists('countByRole') && countByRole($fresh) === ['admin' => 1, 'guest' => 2], "countByRole() returns ['admin' => 1, 'guest' => 2]");
lab_check(isset($everyone) && count($everyone) === 4 && ($everyone[3]['name'] ?? '') === 'Dev', '$everyone holds all 4 people, guests last');
$o = preg_replace('/[ \t]+/', ' ', lab_output());
lab_check(str_contains($o, '- Ana (admin)') && str_contains($o, '- Dev (guest)'), 'Output lists "- Ana (admin)" ... "- Dev (guest)"');
`,
    real: LAB.code`
<p>Laravel wraps arrays in <code>Illuminate\Support\Collection</code>, which gives the same operations as chainable methods. Under the hood they call the functions you just used:</p>
<pre><code class="php">$users = User::all();                       // a Collection of models
$users->pluck('name');                      // array_column
$users->filter(fn ($u) => $u->active)->values(); // array_filter + array_values
$users->countBy('role');                    // your countByRole()
$users->map(fn ($u) => $u->email);          // array_map

$request->validated();                      // ['name' => ..., 'email' => ...]
config('app.name');                         // config files are just "return [ ... ];"</code></pre>
<p>Open any file in <code>config/</code>: each one is a PHP file returning a big associative array.</p>`,
    try: [
      LAB.code`Remove <code>array_values</code> from <code>activeOnly</code>, then <code>dump(activeOnly($users))</code> and look at the keys.`,
      LAB.code`Prove arrays are copied: <code>$copy = $users; $copy[] = ['name' => 'X']; echo count($users);</code> still prints 3.`,
      LAB.code`Try <code>array_map(fn ($u) => strtoupper($u['name']), $users)</code>. Note the argument order compared to <code>array_filter</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 'php-functions',
    title: 'Typed functions, ??, ?-> and match',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>Modern PHP functions look a lot like TypeScript, but the types are <strong>checked at runtime</strong>:</p>
<pre><code class="php">function formatPrice(int $cents, string $currency = 'USD'): string { ... }</code></pre>
<ul>
  <li><strong>Parameter types</strong> are checked when the function is called. By default PHP is lenient and coerces <code>"1250"</code> to <code>1250</code>.
  With <code>declare(strict_types=1);</code> at the top of the file, it throws a <code>TypeError</code> instead.</li>
  <li><strong>Return types</strong> are checked when the function returns. <code>: void</code> means "returns nothing", and <code>: never</code> means "always throws or exits".</li>
  <li><strong>Nullable</strong>: <code>?string</code> means <code>string|null</code>. Union types like <code>int|string</code> also work.</li>
  <li><strong>Defaults</strong>: <code>$currency = 'USD'</code>. <strong>Named arguments</strong> let you skip around:
  <code>formatPrice(currency: 'EUR', cents: 999)</code>. Laravel APIs use these a lot.</li>
</ul>
<p>Three operators for dealing with "maybe missing" values:</p>
<div class="flow"><span>$a ?? $b</span><span>$a if set and not null, else $b</span></div>
<div class="flow"><span>$obj?->prop</span><span>null if $obj is null (the rest of the chain is skipped)</span></div>
<div class="flow"><span>match($x) { ... }</span><span>strict (===) switch that returns a value</span></div>
<p><code>match</code> compares with <code>===</code>, has no fall-through, accepts several values per arm (<code>500, 503 => ...</code>), and throws
<code>UnhandledMatchError</code> if nothing matches and there's no <code>default</code>. That makes it safer than <code>switch</code>.</p>
<p>The starter gives you two tiny classes (<code>Customer</code>, <code>Address</code>) so you can practise <code>?-></code>. Classes come properly in lesson 5.</p>`,
    steps: [
      LAB.code`Write <code>function formatPrice(int $cents, string $currency = 'USD'): string</code> that returns e.g. <code>"12.50 USD"</code> for <code>1250</code> (divide by 100, <code>number_format(..., 2)</code>).`,
      LAB.code`Call it with <strong>named arguments in reverse order</strong> and echo the result: <code>echo formatPrice(currency: 'EUR', cents: 999);</code> should print <code>9.99 EUR</code>.`,
      LAB.code`Write <code>function statusLabel(int $code): string</code> using <code>match</code>: <code>200 → 'OK'</code>, <code>404 → 'Not Found'</code>, <code>500, 503 → 'Server Error'</code>, anything else → <code>'Unknown'</code>.`,
      LAB.code`Write <code>function cityOf(?Customer $customer): string</code> that returns the customer's address city, or <code>'Unknown'</code> when the customer or the address is null. Do it in one line with <code>?-></code> and <code>??</code>.`,
    ],
    starter: LAB.code`<?php
class Address
{
    public function __construct(public string $city) {}
}

class Customer
{
    public function __construct(public ?Address $address = null) {}
}

// TODO 1: formatPrice(int $cents, string $currency = 'USD'): string
function formatPrice($cents, $currency = 'USD')
{
    return $cents . ' ' . $currency;
}

// TODO 2: echo formatPrice with named arguments (currency first!)

// TODO 3: statusLabel(int $code): string using match

// TODO 4: cityOf(?Customer $customer): string using ?-> and ??
`,
    solution: LAB.code`<?php
class Address
{
    public function __construct(public string $city) {}
}

class Customer
{
    public function __construct(public ?Address $address = null) {}
}

function formatPrice(int $cents, string $currency = 'USD'): string
{
    return number_format($cents / 100, 2) . ' ' . $currency;
}

echo formatPrice(currency: 'EUR', cents: 999), "\n";

function statusLabel(int $code): string
{
    return match ($code) {
        200 => 'OK',
        404 => 'Not Found',
        500, 503 => 'Server Error',
        default => 'Unknown',
    };
}

function cityOf(?Customer $customer): string
{
    return $customer?->address?->city ?? 'Unknown';
}

echo statusLabel(404), "\n";
echo cityOf(new Customer(new Address('Porto'))), "\n";
echo cityOf(null), "\n";
`,
    hints: [
      LAB.code`<code>number_format(1250 / 100, 2)</code> gives <code>"12.50"</code>. Then concatenate <code>' ' . $currency</code>.`,
      LAB.code`<code>return match ($code) { 200 => 'OK', ..., default => 'Unknown' };</code> Note the semicolon after the closing brace: match is an expression.`,
      LAB.code`<code>$customer?->address?->city</code> becomes <code>null</code> as soon as anything in the chain is null, and <code>?? 'Unknown'</code> catches that.`,
    ],
    tests: LAB.code`
$rt = function_exists('formatPrice') ? (new ReflectionFunction('formatPrice'))->getReturnType() : null;
lab_check(function_exists('formatPrice') && formatPrice(1250) === '12.50 USD' && formatPrice(5, 'GBP') === '0.05 GBP', "formatPrice(1250) returns '12.50 USD' and formatPrice(5, 'GBP') returns '0.05 GBP'");
lab_check($rt instanceof ReflectionNamedType && $rt->getName() === 'string', 'formatPrice declares a ": string" return type');
lab_check(str_contains(lab_output(), '9.99 EUR'), 'Output contains "9.99 EUR" (named arguments call)');
lab_check(function_exists('statusLabel') && statusLabel(200) === 'OK' && statusLabel(404) === 'Not Found' && statusLabel(503) === 'Server Error' && statusLabel(418) === 'Unknown', 'statusLabel() maps 200/404/503/418 correctly with match');
lab_check(function_exists('cityOf') && cityOf(new Customer(new Address('Lisbon'))) === 'Lisbon' && cityOf(new Customer()) === 'Unknown' && cityOf(null) === 'Unknown', "cityOf() returns the city, or 'Unknown' for a null customer/address");
`,
    real: LAB.code`
<p>Laravel's own code and your controllers are full of these features:</p>
<pre><code class="php">public function show(Request $request, int $id): JsonResponse
{
    $name = $request->user()?->name ?? 'Guest';      // ?-> and ??
    $perPage = $request->integer('per_page', 15);     // default value

    return response()->json(['name' => $name], status: 200); // named argument
}

$color = match ($order->status) {
    'paid'    => 'green',
    'pending' => 'yellow',
    default   => 'gray',
};</code></pre>
<p>Route parameters are passed to typed controller arguments, and Laravel reads those types (lesson 10) to decide what to inject.</p>`,
    try: [
      LAB.code`Add <code>declare(strict_types=1);</code> as the first line after <code>&lt;?php</code>, then call <code>formatPrice("1250")</code>. Read the TypeError.`,
      LAB.code`Delete the <code>default</code> arm from <code>match</code> and call <code>statusLabel(418)</code>. You get an <code>UnhandledMatchError</code>.`,
      LAB.code`Replace <code>?-></code> with <code>-></code> and call <code>cityOf(null)</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 'php-closures',
    title: 'Closures & callbacks',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>In JS, functions see the variables around them automatically. <strong>PHP closures don't.</strong> An anonymous function starts with an empty scope and
you list what to capture with <code>use</code>:</p>
<pre><code class="php">$tax = 0.2;
$withTax = function (float $price) use ($tax): float {
    return $price * (1 + $tax);
};</code></pre>
<p>Under the hood a closure is an object of class <code>Closure</code>. When PHP creates it, the values listed in <code>use</code>
are <strong>copied into the object</strong>. If you change <code>$tax</code> later, the closure still has the old value. To share the variable itself, capture by
reference: <code>use (&$count)</code>.</p>
<div class="flow"><span>function () use ($tax)</span><span>new Closure object</span><span>copy of $tax stored inside</span><span>$withTax(100)</span></div>
<p><strong>Arrow functions</strong> <code>fn ($x) => $x * $tax</code> capture outer variables automatically (by value), which is why they're
the common choice for short callbacks. They can only hold a single expression.</p>
<p>A <strong>callable</strong> is anything PHP can call: a closure, a function name string (<code>'strtoupper'</code>), an
<code>[$object, 'method']</code> pair, or an invokable object. Type-hint a parameter as <code>callable</code> (or <code>Closure</code>) to
accept callbacks. That's how <code>Route::get('/', fn () => ...)</code> and <code>$collection->map(fn ...)</code> work: they store your closure and call it later.</p>`,
    steps: [
      LAB.code`Create <code>$withTax</code>: a <code>function (float $price) use ($tax): float</code> returning <code>round($price * (1 + $tax), 2)</code>.`,
      LAB.code`Create <code>$double</code> as an arrow function: <code>fn (int $n): int => $n * 2</code>.`,
      LAB.code`Write <code>function applyAll(array $items, callable $fn): array</code>. Build the result with a <code>foreach</code> that calls <code>$fn($item)</code> (no <code>array_map</code>, so you can see what's inside it).`,
      LAB.code`Write <code>function makeCounter(): Closure</code> that keeps <code>$count = 0</code> and returns a closure using <code>use (&$count)</code> which increments and returns it (1, 2, 3...).`,
      LAB.code`Write <code>function dispatch(array $routes, string $path): string</code>. If <code>$routes[$path]</code> exists, call it and return its result, otherwise return <code>'404 Not Found'</code>. Echo <code>dispatch($routes, '/about')</code>.`,
    ],
    starter: LAB.code`<?php
$tax = 0.2;

// TODO 1: $withTax = function (...) use ($tax) ...
$withTax = function (float $price): float {
    return $price;
};

// TODO 2: $double arrow function

// TODO 3: applyAll(array $items, callable $fn): array (use foreach)

// TODO 4: makeCounter(): Closure with use (&$count)

// A tiny router: path => closure, like routes/web.php
$routes = [
    '/'      => fn () => 'Welcome home',
    '/about' => fn () => 'About us',
];

// TODO 5: dispatch(array $routes, string $path): string

echo $withTax(100), "\n";
`,
    solution: LAB.code`<?php
$tax = 0.2;

$withTax = function (float $price) use ($tax): float {
    return round($price * (1 + $tax), 2);
};

$double = fn (int $n): int => $n * 2;

function applyAll(array $items, callable $fn): array
{
    $result = [];
    foreach ($items as $key => $item) {
        $result[$key] = $fn($item);
    }
    return $result;
}

function makeCounter(): Closure
{
    $count = 0;
    return function () use (&$count): int {
        return ++$count;
    };
}

$routes = [
    '/'      => fn () => 'Welcome home',
    '/about' => fn () => 'About us',
];

function dispatch(array $routes, string $path): string
{
    if (! isset($routes[$path])) {
        return '404 Not Found';
    }
    return $routes[$path]();
}

echo $withTax(100), "\n";
dump(applyAll([1, 2, 3], $double));
dump(applyAll(['ana', 'bo'], 'ucfirst'));
echo dispatch($routes, '/about'), "\n";
echo dispatch($routes, '/nope'), "\n";
`,
    hints: [
      LAB.code`Without <code>use ($tax)</code>, <code>$tax</code> inside the function is undefined (a warning, then treated as null).`,
      LAB.code`<code>applyAll</code>: <code>$result = []; foreach ($items as $k => $item) { $result[$k] = $fn($item); } return $result;</code>`,
      LAB.code`The counter needs the reference: <code>return function () use (&$count) { return ++$count; };</code>`,
      LAB.code`<code>$routes[$path]()</code> calls the closure stored in the array.`,
    ],
    tests: LAB.code`
lab_check(isset($withTax) && $withTax instanceof Closure && abs($withTax(100) - 120.0) < 0.001, '$withTax(100) returns 120.0');
$tax = 0.5;
lab_check(isset($withTax) && $withTax instanceof Closure && abs($withTax(10) - 12.0) < 0.001, 'Changing $tax afterwards does not affect $withTax (use copies the value)');
lab_check(isset($double) && function_exists('applyAll') && applyAll([1, 2, 3], $double) === [2, 4, 6] && applyAll(['a', 'b'], 'strtoupper') === ['A', 'B'], "applyAll() works with a closure and with the string callable 'strtoupper'");
if (function_exists('makeCounter')) { $c1 = makeCounter(); $c2 = makeCounter(); $c1(); $c1(); $third = $c1(); $other = $c2(); }
lab_check(function_exists('makeCounter') && $third === 3 && $other === 1, 'makeCounter() closures count 1, 2, 3 independently');
lab_check(function_exists('dispatch') && dispatch(['/x' => fn () => 'X page'], '/x') === 'X page' && dispatch([], '/missing') === '404 Not Found', "dispatch() calls the matching closure, or returns '404 Not Found'");
lab_check(str_contains(lab_output(), 'About us'), 'Output contains "About us"');
`,
    real: LAB.code`
<p>Closures are Laravel's main way of saying "do this later":</p>
<pre><code class="php">Route::get('/about', fn () => view('about'));          // stored, called on request

$names = $users->map(fn (User $u) => $u->name);          // Collection callback

User::where('active', true)
    ->whereHas('posts', function ($query) use ($since) { // "use" to pass $since in
        $query->where('created_at', '>=', $since);
    })->get();

$this->app->singleton(Mailer::class, fn ($app) => new SmtpMailer(...)); // container factory
DB::transaction(function () { ... });</code></pre>
<p>Every <code>function (...) use (...)</code> you see in Laravel code is building one of these <code>Closure</code> objects.</p>`,
    try: [
      LAB.code`Remove <code>use ($tax)</code> from <code>$withTax</code> and run. Read the "Undefined variable $tax" warning.`,
      LAB.code`Remove the <code>&</code> in <code>use (&$count)</code>. The counter now returns 1 every time. Why?`,
      LAB.code`Pass a method as a callable: <code>applyAll(['a b'], [new ArrayObject(), 'count'])</code> won't do much, but try <code>applyAll([' x '], 'trim')</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 'php-classes',
    title: 'Classes & a fluent query builder',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>A PHP class is a blueprint, like a JS class, with a few differences:</p>
<ul>
  <li>Use <code>-></code> on objects (<code>$q->where(...)</code>) and <code>::</code> on the class itself (<code>QueryBuilder::table(...)</code>, <code>self::$count</code>).</li>
  <li>Inside methods, <code>$this</code> is <strong>always</strong> explicit. Writing <code>$wheres</code> alone means a local variable, not the property.</li>
  <li><strong>Visibility</strong>: <code>public</code> (anyone), <code>protected</code> (this class and children), <code>private</code> (this class only). It's enforced at runtime, and accessing a private property from outside throws an <code>Error</code>.</li>
  <li><strong>Constructor property promotion</strong>: <code>public function __construct(private string $table) {}</code> declares the property <em>and</em> assigns it in one go.</li>
  <li><strong>static</strong> members belong to the class, not to an instance: <code>public static int $created = 0;</code> is shared by every object.</li>
</ul>
<p><strong>Fluent interfaces</strong>: when each method ends with <code>return $this;</code>, you can chain calls. Each call changes the same object and hands it back:</p>
<div class="flow"><span>table('users')</span><span>->where(...)</span><span>->orderBy(...)</span><span>->limit(10)</span><span>->toSql()</span></div>
<p>The builder only <em>collects</em> intent (arrays of wheres and orders). Nothing touches a database until a final method like
<code>toSql()</code> or <code>get()</code> turns it into SQL. Values become <code>?</code> placeholders, and the real values are sent separately as
<strong>bindings</strong>. That's how Laravel prevents SQL injection.</p>
<p>Return type <code>static</code> means "an instance of whatever class this was called on", so subclasses still chain correctly.</p>`,
    steps: [
      LAB.code`In <code>QueryBuilder</code>, use a promoted constructor: <code>public function __construct(private string $table)</code>, and increment <code>self::$created</code> inside it.`,
      LAB.code`Add <code>public static function table(string $table): static</code> returning <code>new static($table)</code>.`,
      LAB.code`Add <code>where(string $column, string $operator, mixed $value): static</code>: push <code>"$column $operator ?"</code> onto <code>$this->wheres</code>, push <code>$value</code> onto <code>$this->bindings</code>, <code>return $this</code>.`,
      LAB.code`Add <code>orderBy(string $column, string $direction = 'asc'): static</code> and <code>limit(int $n): static</code> the same way.`,
      LAB.code`Implement <code>toSql()</code> so it produces exactly e.g. <code>select * from users where active = ? and age > ? order by name asc limit 10</code> (skip a clause when it's empty). <code>getBindings()</code> returns the values.`,
    ],
    starter: LAB.code`<?php
class QueryBuilder
{
    public static int $created = 0;

    private array $wheres = [];
    private array $bindings = [];
    private array $orders = [];
    private ?int $limit = null;

    // TODO 1: promoted constructor (private string $table) + self::$created++

    // TODO 2: public static function table(string $table): static

    // TODO 3: where(), returns $this

    // TODO 4: orderBy() and limit(), both return $this

    public function toSql(): string
    {
        // TODO 5: build "select * from ... where ... and ... order by ... limit ..."
        return 'select * from ???';
    }

    public function getBindings(): array
    {
        return $this->bindings;
    }
}

// Uncomment when your methods exist:
// $query = QueryBuilder::table('users')
//     ->where('active', '=', 1)
//     ->where('age', '>', 18)
//     ->orderBy('name')
//     ->limit(10);
// echo $query->toSql(), "\n";
// dump($query->getBindings());
`,
    solution: LAB.code`<?php
class QueryBuilder
{
    public static int $created = 0;

    private array $wheres = [];
    private array $bindings = [];
    private array $orders = [];
    private ?int $limit = null;

    public function __construct(private string $table)
    {
        self::$created++;
    }

    public static function table(string $table): static
    {
        return new static($table);
    }

    public function where(string $column, string $operator, mixed $value): static
    {
        $this->wheres[] = "$column $operator ?";
        $this->bindings[] = $value;
        return $this;
    }

    public function orderBy(string $column, string $direction = 'asc'): static
    {
        $this->orders[] = "$column $direction";
        return $this;
    }

    public function limit(int $n): static
    {
        $this->limit = $n;
        return $this;
    }

    public function toSql(): string
    {
        $sql = "select * from {$this->table}";
        if ($this->wheres) {
            $sql .= ' where ' . implode(' and ', $this->wheres);
        }
        if ($this->orders) {
            $sql .= ' order by ' . implode(', ', $this->orders);
        }
        if ($this->limit !== null) {
            $sql .= " limit {$this->limit}";
        }
        return $sql;
    }

    public function getBindings(): array
    {
        return $this->bindings;
    }
}

$query = QueryBuilder::table('users')
    ->where('active', '=', 1)
    ->where('age', '>', 18)
    ->orderBy('name')
    ->limit(10);

echo $query->toSql(), "\n";
dump($query->getBindings());
lab_trace('Built: ' . $query->toSql(), 'sql');
`,
    hints: [
      LAB.code`Promotion: <code>public function __construct(private string $table) { self::$created++; }</code>, with no separate property declaration.`,
      LAB.code`Every chainable method ends with <code>return $this;</code>.`,
      LAB.code`An empty array is falsy: <code>if ($this->wheres) { $sql .= ' where ' . implode(' and ', $this->wheres); }</code>`,
    ],
    tests: LAB.code`
$ok = class_exists('QueryBuilder') && method_exists('QueryBuilder', 'table') && method_exists('QueryBuilder', 'where') && method_exists('QueryBuilder', 'orderBy') && method_exists('QueryBuilder', 'limit');
lab_check($ok, 'QueryBuilder has table(), where(), orderBy() and limit()');
if ($ok) {
    $before = QueryBuilder::$created;
    $q = QueryBuilder::table('posts')->where('published', '=', true)->where('views', '>=', 100)->orderBy('created_at', 'desc')->limit(5);
    $plain = QueryBuilder::table('tags');
}
lab_check($ok && $q->toSql() === 'select * from posts where published = ? and views >= ? order by created_at desc limit 5', "Chained query builds 'select * from posts where published = ? and views >= ? order by created_at desc limit 5'");
lab_check($ok && $plain->toSql() === 'select * from tags', "QueryBuilder::table('tags')->toSql() is 'select * from tags'");
lab_check($ok && $q->getBindings() === [true, 100], 'getBindings() returns the values [true, 100] in order');
lab_check($ok && QueryBuilder::$created === $before + 2, 'The static counter QueryBuilder::$created goes up once per new builder');
$p = $ok ? (new ReflectionClass('QueryBuilder'))->getConstructor()?->getParameters()[0] ?? null : null;
lab_check($p !== null && $p->isPromoted() && (new ReflectionProperty('QueryBuilder', 'table'))->isPrivate(), 'The constructor promotes a private $table property');
`,
    real: LAB.code`
<p>This is a miniature <code>Illuminate\Database\Query\Builder</code>. The real one works the same way:</p>
<pre><code class="php">$users = DB::table('users')
    ->where('active', true)
    ->where('age', '>', 18)
    ->orderBy('name')
    ->limit(10);

$users->toSql();       // "select * from \"users\" where \"active\" = ? and \"age\" > ? order by \"name\" asc limit 10"
$users->getBindings(); // [true, 18]
$users->get();         // only now is the query sent, with PDO prepared statements</code></pre>
<p>Eloquent (<code>User::where(...)</code>) wraps this builder. Laravel also uses promoted constructors everywhere for injected dependencies:
<code>public function __construct(private UserRepository $users) {}</code>.</p>`,
    try: [
      LAB.code`Remove <code>return $this;</code> from <code>where()</code> and run the chain. Read the error about calling a method on null.`,
      LAB.code`Try <code>echo $query->table;</code> from outside the class. Private means private.`,
      LAB.code`Add a <code>get()</code> method that calls <code>lab_trace($this->toSql(), 'sql')</code> and returns a fake array of rows.`,
    ],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 'php-inheritance',
    title: 'Interfaces, abstract classes & traits',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>PHP has three tools for sharing behaviour between classes, and Laravel uses all three:</p>
<ul>
  <li><strong>Interface</strong>: a contract. It lists method signatures and has no code. <code>class Book implements Shippable</code> promises that <code>shippingCost()</code> exists.
  Code can then ask <code>$item instanceof Shippable</code> without caring about the concrete class.</li>
  <li><strong>Abstract class</strong>: a partial class. It has shared code plus <code>abstract</code> methods that children must fill in, and it can't be instantiated itself.
  A class can <code>extends</code> <strong>only one</strong> parent.</li>
  <li><strong>Trait</strong>: a bundle of methods and properties that gets <strong>copied into</strong> a class with <code>use TraitName;</code> inside the class body.
  It works like compile-time copy-paste: the trait's methods become real methods of the class, and <code>$this</code> inside them is the object they were copied into.
  A class can use many traits, so traits fill the gap left by single inheritance.</li>
</ul>
<div class="flow"><span>trait HasDiscount</span><span>use HasDiscount; in Book</span><span>PHP copies methods into Book</span><span>$book->finalPrice()</span></div>
<div class="note">Don't mix up the two meanings of <code>use</code>: at the top of a file <code>use App\Models\User;</code> imports a name (lesson 9), and inside a class body <code>use HasRoles;</code> pulls in a trait.</div>
<p><code>class_implements($obj)</code>, <code>class_uses($obj)</code> and <code>is_subclass_of()</code> let you inspect all of this at runtime.
Laravel uses them to "boot" traits automatically.</p>`,
    steps: [
      LAB.code`Declare <code>interface Shippable</code> with <code>public function shippingCost(): float;</code>.`,
      LAB.code`Finish <code>abstract class Product</code>: it has a promoted constructor <code>(public string $name, protected float $price)</code>, an <code>abstract public function type(): string;</code>, a <code>price()</code> getter, and <code>label()</code> returning <code>"Book: Dune"</code> style text (<code>type() . ': ' . name</code>).`,
      LAB.code`Write <code>trait HasDiscount</code> with a <code>protected float $discount = 0</code>, <code>applyDiscount(float $percent): static</code> (stores it, returns <code>$this</code>), and <code>finalPrice(): float</code> = <code>round(price × (1 − discount/100), 2)</code>.`,
      LAB.code`Write <code>class Book extends Product implements Shippable</code> (uses <code>HasDiscount</code>, type <code>'Book'</code>, shipping <code>4.99</code>) and <code>class Ebook extends Product</code> (uses <code>HasDiscount</code>, type <code>'Ebook'</code>, <strong>not</strong> shippable).`,
      LAB.code`Write <code>function totalShipping(array $products): float</code> that sums <code>shippingCost()</code> only for items that are <code>instanceof Shippable</code>.`,
    ],
    starter: LAB.code`<?php
// TODO 1: interface Shippable { ... }

abstract class Product
{
    public function __construct(public string $name, protected float $price) {}

    // TODO 2: abstract type(), price(), label()
}

// TODO 3: trait HasDiscount { ... }

// TODO 4: class Book extends Product implements Shippable { use HasDiscount; ... }
//         class Ebook extends Product { use HasDiscount; ... }

// TODO 5: function totalShipping(array $products): float
`,
    solution: LAB.code`<?php
interface Shippable
{
    public function shippingCost(): float;
}

abstract class Product
{
    public function __construct(public string $name, protected float $price) {}

    abstract public function type(): string;

    public function price(): float
    {
        return $this->price;
    }

    public function label(): string
    {
        return $this->type() . ': ' . $this->name;
    }
}

trait HasDiscount
{
    protected float $discount = 0;

    public function applyDiscount(float $percent): static
    {
        $this->discount = $percent;
        return $this;
    }

    public function finalPrice(): float
    {
        return round($this->price() * (1 - $this->discount / 100), 2);
    }
}

class Book extends Product implements Shippable
{
    use HasDiscount;

    public function type(): string { return 'Book'; }
    public function shippingCost(): float { return 4.99; }
}

class Ebook extends Product
{
    use HasDiscount;

    public function type(): string { return 'Ebook'; }
}

function totalShipping(array $products): float
{
    $total = 0.0;
    foreach ($products as $product) {
        if ($product instanceof Shippable) {
            $total += $product->shippingCost();
        }
    }
    return round($total, 2);
}

$cart = [new Book('Dune', 20), new Ebook('Laravel Up & Running', 30)];
foreach ($cart as $item) {
    echo $item->label(), ' = ', $item->applyDiscount(10)->finalPrice(), "\n";
}
echo 'Shipping: ', totalShipping($cart), "\n";
dump(class_uses($cart[0]), class_implements($cart[0]));
`,
    hints: [
      LAB.code`Interface methods have no body: <code>public function shippingCost(): float;</code> ends with a semicolon.`,
      LAB.code`The trait can call <code>$this->price()</code>: once it's copied into <code>Book</code>, <code>$this</code> is a <code>Book</code>.`,
      LAB.code`<code>class Book extends Product implements Shippable { use HasDiscount; public function type(): string { return 'Book'; } public function shippingCost(): float { return 4.99; } }</code>`,
    ],
    tests: LAB.code`
$classes = class_exists('Book') && class_exists('Ebook') && interface_exists('Shippable') && trait_exists('HasDiscount');
lab_check($classes, 'Shippable interface, HasDiscount trait, Book and Ebook classes exist');
lab_check(class_exists('Product') && (new ReflectionClass('Product'))->isAbstract(), 'Product is abstract (cannot be instantiated)');
lab_check($classes && is_subclass_of('Book', 'Product') && in_array('Shippable', class_implements('Book')) && !in_array('Shippable', class_implements('Ebook')), 'Book extends Product and implements Shippable; Ebook does not');
lab_check($classes && in_array('HasDiscount', class_uses('Book')) && in_array('HasDiscount', class_uses('Ebook')), 'Book and Ebook both use HasDiscount');
lab_check($classes && (new Book('Clean Code', 40))->applyDiscount(25)->finalPrice() == 30.0 && (new Ebook('PHP', 10))->label() === 'Ebook: PHP', "applyDiscount(25)->finalPrice() on a 40 book is 30, and label() gives 'Ebook: PHP'");
lab_check($classes && function_exists('totalShipping') && abs(totalShipping([new Book('A', 1), new Ebook('B', 1), new Book('C', 1)]) - 9.98) < 0.001, 'totalShipping() only counts Shippable items (2 books = 9.98)');
`,
    real: LAB.code`
<p>Open <code>app/Models/User.php</code> in a fresh Laravel app:</p>
<pre><code class="php">class User extends Authenticatable          // abstract-ish base class (single parent)
{
    use HasFactory, Notifiable;             // traits: methods copied in
    use HasRoles;                           // spatie/laravel-permission adds hasRole(), assignRole()...
}

class SendInvoice implements ShouldQueue    // interface = marker contract: "run me on the queue"
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
}

if ($user instanceof MustVerifyEmail) { ... }</code></pre>
<p>Laravel calls a method named <code>boot{TraitName}</code> (e.g. <code>bootSoftDeletes</code>) on every trait a model uses, found via
<code>class_uses_recursive()</code>. That's how adding <code>use SoftDeletes;</code> changes your queries automatically.</p>`,
    try: [
      LAB.code`Try <code>new Product('x', 1);</code>. You can't instantiate an abstract class.`,
      LAB.code`Delete <code>shippingCost()</code> from <code>Book</code> and run. PHP refuses to compile a class that breaks its interface.`,
      LAB.code`Add a second trait with its own <code>finalPrice()</code> to <code>Book</code> and read the collision error, then look up <code>insteadof</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: 'php-magic',
    title: 'Magic methods: how Eloquent & facades work',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>Have you wondered how <code>$user->email</code> works when the <code>User</code> class has no <code>$email</code> property? Or how
<code>Cache::get()</code> works as a static call? The answer is <strong>magic methods</strong>: hooks PHP calls when normal lookup fails.</p>
<ul>
  <li><code>__get($name)</code>: reading an inaccessible or missing property. <code>__set($name, $value)</code>: writing one.</li>
  <li><code>__isset($name)</code>: for <code>isset($obj->x)</code> and <code>??</code>.</li>
  <li><code>__call($method, $args)</code>: calling a missing method on an object. <code>__callStatic</code>: the same for static calls.</li>
  <li><code>__toString()</code>: when the object is used as a string (<code>echo $user</code>).</li>
</ul>
<div class="flow"><span>$user->email</span><span>no public $email property</span><span>PHP calls __get('email')</span><span>return $this->attributes['email']</span></div>
<p><strong>Eloquent models</strong> keep every column in one <code>protected array $attributes</code>. <code>__get</code> reads from it, first
checking for an <strong>accessor</strong> method such as <code>getNameAttribute()</code> (the classic Laravel naming).</p>
<div class="flow"><span>Mail::send(...)</span><span>no static send()</span><span>__callStatic('send', [...])</span><span>real Mailer instance->send(...)</span></div>
<p>A <strong>facade</strong> is a class with almost no methods. Its <code>__callStatic</code> fetches a real object (from the container in Laravel)
and forwards the call. So <code>Mail::send()</code> looks static, but it runs on an instance that can be swapped for a fake in tests.</p>`,
    steps: [
      LAB.code`In <code>Model</code>, implement <code>__get(string $key)</code>: take <code>$this->attributes[$key] ?? null</code>. If a method named <code>'get' . str_replace('_', '', ucwords($key, '_')) . 'Attribute'</code> exists (<code>method_exists($this, ...)</code>), return that method's result for the value instead.`,
      LAB.code`Implement <code>__set(string $key, mixed $value): void</code> (store in <code>$attributes</code>) and <code>__isset(string $key): bool</code>.`,
      LAB.code`Implement <code>__toString(): string</code> returning <code>json_encode($this->attributes)</code>, and <code>__call($method, $args)</code>: for <code>getEmail()</code>-style calls (<code>str_starts_with($method, 'get')</code>) return the attribute <code>lcfirst(substr($method, 3))</code>; otherwise <code>throw new BadMethodCallException("Call to undefined method " . static::class . "::$method()")</code>.`,
      LAB.code`<code>User</code> already extends <code>Model</code>. Add the accessor <code>public function getNameAttribute(?string $value): string</code> that returns <code>ucwords($value ?? '')</code>.`,
      LAB.code`In the <code>Mail</code> facade, implement <code>public static function __callStatic(string $method, array $args)</code> that forwards to <code>static::instance()->$method(...$args)</code>.`,
    ],
    starter: LAB.code`<?php
class Model
{
    protected array $attributes = [];

    public function __construct(array $attributes = [])
    {
        $this->attributes = $attributes;
    }

    // TODO 1: __get (with accessor support)
    // TODO 2: __set and __isset
    // TODO 3: __toString and __call
}

class User extends Model
{
    // TODO 4: getNameAttribute(?string $value): string
}

/* ---- A real service ... ---- */
class Mailer
{
    public array $sent = [];

    public function send(string $to, string $subject): string
    {
        $this->sent[] = compact('to', 'subject');
        return "Sent '$subject' to $to";
    }
}

/* ---- ... and its facade ---- */
class Mail
{
    protected static ?Mailer $instance = null;

    public static function instance(): Mailer
    {
        return static::$instance ??= new Mailer();
    }

    // TODO 5: __callStatic forwards to static::instance()
}

$user = new User(['name' => 'ana silva', 'email' => 'ana@example.test']);
// echo $user->name, "\n";
// echo Mail::send($user->email, 'Welcome!'), "\n";
`,
    solution: LAB.code`<?php
class Model
{
    protected array $attributes = [];

    public function __construct(array $attributes = [])
    {
        $this->attributes = $attributes;
    }

    public function __get(string $key): mixed
    {
        $value = $this->attributes[$key] ?? null;
        $accessor = 'get' . str_replace('_', '', ucwords($key, '_')) . 'Attribute';
        if (method_exists($this, $accessor)) {
            lab_trace("__get('$key') → $accessor()", 'step');
            return $this->$accessor($value);
        }
        lab_trace("__get('$key') → attributes['$key']", 'info');
        return $value;
    }

    public function __set(string $key, mixed $value): void
    {
        $this->attributes[$key] = $value;
    }

    public function __isset(string $key): bool
    {
        return isset($this->attributes[$key]);
    }

    public function __toString(): string
    {
        return json_encode($this->attributes);
    }

    public function __call(string $method, array $args): mixed
    {
        if (str_starts_with($method, 'get')) {
            return $this->attributes[lcfirst(substr($method, 3))] ?? null;
        }
        throw new BadMethodCallException("Call to undefined method " . static::class . "::$method()");
    }
}

class User extends Model
{
    public function getNameAttribute(?string $value): string
    {
        return ucwords($value ?? '');
    }
}

class Mailer
{
    public array $sent = [];

    public function send(string $to, string $subject): string
    {
        $this->sent[] = compact('to', 'subject');
        return "Sent '$subject' to $to";
    }
}

class Mail
{
    protected static ?Mailer $instance = null;

    public static function instance(): Mailer
    {
        return static::$instance ??= new Mailer();
    }

    public static function __callStatic(string $method, array $args): mixed
    {
        lab_trace("Mail::$method() → Mailer->$method()", 'event');
        return static::instance()->$method(...$args);
    }
}

$user = new User(['name' => 'ana silva', 'email' => 'ana@example.test']);
echo $user->name, "\n";
$user->role = 'admin';
echo $user, "\n";
echo Mail::send($user->email, 'Welcome!'), "\n";
`,
    hints: [
      LAB.code`<code>ucwords('first_name', '_')</code> gives <code>First_Name</code>; removing the underscores gives <code>FirstName</code>, so the accessor is <code>getFirstNameAttribute</code>.`,
      LAB.code`Call a method whose name is in a variable: <code>$this->$accessor($value)</code>.`,
      LAB.code`<code>__callStatic</code>: <code>return static::instance()->$method(...$args);</code>. The <code>...</code> spreads the args array back into arguments.`,
    ],
    tests: LAB.code`
$ok = class_exists('User') && is_subclass_of('User', 'Model') && method_exists('Model', '__get');
if ($ok) { $u = new User(['name' => 'zoe saldana', 'email' => 'zoe@example.test']); }
lab_check($ok && $u->email === 'zoe@example.test', '$user->email reads from the attributes array via __get');
lab_check($ok && $u->name === 'Zoe Saldana', "The getNameAttribute accessor turns 'zoe saldana' into 'Zoe Saldana'");
$setOk = $ok && method_exists('Model', '__set') && method_exists('Model', '__isset');
if ($setOk) { $u->plan = 'pro'; }
lab_check($setOk && $u->plan === 'pro' && isset($u->plan) && !isset($u->nothing), '__set stores new attributes and __isset reports them');
lab_check(class_exists('Model') && method_exists('Model', '__toString') && (string) new Model(['a' => 1, 'b' => 'x']) === '{"a":1,"b":"x"}', '(string) $model is the JSON of its attributes (__toString)');
$threw = false;
$callOk = $ok && method_exists('Model', '__call');
if ($callOk) { try { $u->explode(); } catch (BadMethodCallException $e) { $threw = str_contains($e->getMessage(), 'explode'); } catch (Throwable $e) {} }
lab_check($callOk && $u->getEmail() === 'zoe@example.test' && $threw, '__call handles getEmail() and throws BadMethodCallException for unknown methods');
$fac = class_exists('Mail') && method_exists('Mail', '__callStatic');
lab_check($fac && Mail::send('t@example.test', 'Hi') === "Sent 'Hi' to t@example.test" && end(Mail::instance()->sent)['to'] === 't@example.test', 'Mail::send() is forwarded by __callStatic to the shared Mailer instance');
`,
    real: LAB.code`
<p>This is a small version of real Laravel code:</p>
<pre><code class="php">// Illuminate\Database\Eloquent\Model (simplified)
public function __get($key) { return $this->getAttribute($key); }
public function __set($key, $value) { $this->setAttribute($key, $value); }
public function __call($method, $parameters) {
    return $this->forwardCallTo($this->newQuery(), $method, $parameters); // ->where() etc.
}
public static function __callStatic($method, $parameters) {
    return (new static)->$method(...$parameters);   // User::where(...) → (new User)->where(...)
}

// Illuminate\Support\Facades\Facade
public static function __callStatic($method, $args) {
    $instance = static::getFacadeRoot();            // app('mailer') from the container
    return $instance->$method(...$args);
}</code></pre>
<p>Modern accessors use <code>protected function name(): Attribute</code>, but the old <code>getNameAttribute</code> style still works.
In tests, <code>Mail::fake()</code> swaps the instance behind the facade.</p>`,
    try: [
      LAB.code`Call <code>$user->sendPasswordReset()</code> and read the BadMethodCallException. Compare it with the error Laravel shows for a typo on a model.`,
      LAB.code`Add <code>getFirstNameAttribute</code> and set <code>first_name</code> to check the snake_case → StudlyCase mapping.`,
      LAB.code`Call <code>Mail::send()</code> twice, then <code>dump(Mail::instance()->sent)</code>. It's the same object each time, which is why facades behave like singletons.`,
    ],
  },

  /* ------------------------------------------------------------------ 8 */
  {
    id: 'php-exceptions',
    title: 'Exceptions & abort(404)',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p><code>throw</code> stops normal execution and <strong>unwinds the call stack</strong>: PHP leaves each function in turn until a
<code>try</code> block has a matching <code>catch</code>. If nothing catches it, you get "Uncaught ..." and the script dies.</p>
<div class="flow"><span>findPost()</span><span>throw NotFoundHttpException</span><span>unwinds out of controller</span><span>catch (HttpException $e) in handler</span><span>404 response</span></div>
<ul>
  <li><code>catch</code> matches by <strong>class</strong>, including parent classes and interfaces. <code>catch (HttpException $e)</code> also catches
  <code>NotFoundHttpException</code>. Catch blocks are tried top to bottom, so put specific ones first and <code>Throwable</code> last.</li>
  <li><code>finally</code> runs whether or not an exception happened, even after a <code>return</code>. Use it for cleanup and logging.</li>
  <li>Since PHP 8 <code>throw</code> is an <strong>expression</strong>: <code>$post = $posts[$id] ?? throw new Exception(...)</code>.</li>
  <li>Everything throwable implements <code>Throwable</code>. <code>Exception</code> is for your code, and <code>Error</code> is for engine problems like <code>TypeError</code>.</li>
</ul>
<p>Custom exceptions are just classes that <code>extends Exception</code>, so they can carry extra data, like an HTTP status code.
That's what Laravel's <code>abort(404)</code> does: it throws an <code>HttpException</code>, and the framework's
<strong>exception handler</strong> at the very top of the request (a big try/catch) turns it into a 404 page.</p>`,
    steps: [
      LAB.code`Write <code>class HttpException extends Exception</code> with a constructor <code>(public readonly int $statusCode, string $message = '')</code> that calls <code>parent::__construct($message ?: "HTTP $statusCode", $statusCode)</code>.`,
      LAB.code`Write <code>class NotFoundHttpException extends HttpException</code> whose constructor takes <code>string $message = 'Not Found'</code> and calls <code>parent::__construct(404, $message)</code>.`,
      LAB.code`Write <code>function abort(int $code, string $message = ''): never</code> that throws <code>NotFoundHttpException</code> for 404 (default message 'Not Found') and <code>HttpException</code> for anything else.`,
      LAB.code`Write <code>function findPost(array $posts, int $id): array</code> returning <code>$posts[$id]</code> or calling <code>abort(404, "Post $id not found")</code>.`,
      LAB.code`Write <code>function handle(callable $action): string</code>: <code>try</code> returns <code>'200 ' . $action()</code>; <code>catch (HttpException $e)</code> returns <code>"{$e->statusCode} {$e->getMessage()}"</code>; <code>catch (Throwable $e)</code> returns <code>'500 Server Error'</code>; <code>finally</code> echoes <code>"[request finished]\n"</code>.`,
    ],
    starter: LAB.code`<?php
// TODO 1: class HttpException extends Exception

// TODO 2: class NotFoundHttpException extends HttpException

// TODO 3: function abort(int $code, string $message = ''): never

// TODO 4: function findPost(array $posts, int $id): array

function handle(callable $action): string
{
    // TODO 5: try / catch (HttpException) / catch (Throwable) / finally
    return '200 ' . $action();
}

$posts = [1 => ['title' => 'Hello Laravel']];

echo handle(fn () => $posts[1]['title']), "\n";
// echo handle(fn () => findPost($posts, 99)['title']), "\n";
`,
    solution: LAB.code`<?php
class HttpException extends Exception
{
    public function __construct(public readonly int $statusCode, string $message = '')
    {
        parent::__construct($message ?: "HTTP $statusCode", $statusCode);
    }
}

class NotFoundHttpException extends HttpException
{
    public function __construct(string $message = 'Not Found')
    {
        parent::__construct(404, $message);
    }
}

function abort(int $code, string $message = ''): never
{
    throw $code === 404
        ? new NotFoundHttpException($message ?: 'Not Found')
        : new HttpException($code, $message);
}

function findPost(array $posts, int $id): array
{
    return $posts[$id] ?? abort(404, "Post $id not found");
}

function handle(callable $action): string
{
    try {
        return '200 ' . $action();
    } catch (HttpException $e) {
        lab_trace(get_class($e) . ' caught → ' . $e->statusCode, 'deny');
        return "{$e->statusCode} {$e->getMessage()}";
    } catch (Throwable $e) {
        lab_trace('Unexpected ' . get_class($e) . ': ' . $e->getMessage(), 'deny');
        return '500 Server Error';
    } finally {
        echo "[request finished]\n";
    }
}

$posts = [1 => ['title' => 'Hello Laravel']];

echo handle(fn () => findPost($posts, 1)['title']), "\n";
echo handle(fn () => findPost($posts, 99)['title']), "\n";
echo handle(fn () => abort(403, 'This action is unauthorized.')), "\n";
echo handle(fn () => intdiv(1, 0)), "\n";
`,
    hints: [
      LAB.code`<code>readonly</code> works with promotion: <code>public function __construct(public readonly int $statusCode, string $message = '')</code>.`,
      LAB.code`<code>abort()</code> can call a function in the <code>??</code> fallback: <code>$posts[$id] ?? abort(404, ...)</code>. The <code>never</code> return type tells PHP it won't come back.`,
      LAB.code`Notice the order: <code>finally</code> echoes <em>before</em> the caller echoes the returned string. That's <code>finally</code> running on the way out.`,
    ],
    tests: LAB.code`
$cls = class_exists('HttpException') && class_exists('NotFoundHttpException') && is_subclass_of('NotFoundHttpException', 'HttpException') && is_subclass_of('HttpException', 'Exception');
lab_check($cls, 'NotFoundHttpException extends HttpException extends Exception');
lab_check($cls && (new NotFoundHttpException())->statusCode === 404 && (new HttpException(418))->getMessage() === 'HTTP 418', "NotFoundHttpException has statusCode 404; HttpException(418) defaults its message to 'HTTP 418'");
$fns = $cls && function_exists('abort') && function_exists('findPost') && function_exists('handle');
if ($fns) { ob_start(); $r1 = handle(fn () => findPost([5 => ['title' => 'Five']], 5)['title']); $r2 = handle(fn () => findPost([], 7)); $r3 = handle(fn () => abort(403)); $r4 = handle(fn () => throw new RuntimeException('boom')); $echoed = ob_get_clean(); }
lab_check($fns && $r1 === '200 Five' && $r2 === '404 Post 7 not found', "handle() returns '200 Five' for a found post and '404 Post 7 not found' for a missing one");
lab_check($fns && $r3 === '403 HTTP 403', "handle(fn () => abort(403)) returns '403 HTTP 403'");
lab_check($fns && $r4 === '500 Server Error', "Any other exception becomes '500 Server Error'");
lab_check($fns && substr_count($echoed, '[request finished]') === 4, 'finally echoes "[request finished]" every time, even after an exception');
`,
    real: LAB.code`
<pre><code class="php">// Controller
public function show(Post $post)
{
    abort_if(! $post->published, 404);            // throws NotFoundHttpException
    abort_unless($user->can('view', $post), 403);  // throws HttpException(403)
    return view('posts.show', compact('post'));
}

Post::findOrFail($id);   // throws ModelNotFoundException → rendered as 404

// Your own exception, rendered automatically (bootstrap/app.php)
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(fn (PaymentFailed $e) => response()->view('errors.payment', status: 402));
})</code></pre>
<p>The handler that turns exceptions into pages is a try/catch around the entire request pipeline, the same as your <code>handle()</code>.
Symfony's <code>HttpException</code> really does have a <code>getStatusCode()</code>.</p>`,
    try: [
      LAB.code`Swap the two catch blocks (<code>Throwable</code> first). Now every error is a 500. Why?`,
      LAB.code`Call <code>findPost($posts, 99)</code> outside of <code>handle()</code> and read the "Uncaught" message.`,
      LAB.code`Put a <code>return 'from finally';</code> inside <code>finally</code>. It overrides the try's return. (Don't do this in real code.)`,
    ],
  },

  /* ------------------------------------------------------------------ 9 */
  {
    id: 'php-namespaces',
    title: 'Namespaces, use & autoloading',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>A <strong>namespace</strong> is a prefix for class names that prevents collisions: <code>App\Models\User</code> and
<code>Illuminate\Foundation\Auth\User</code> can both exist. Backslash is the separator.</p>
<ul>
  <li><code>namespace App\Models;</code> at the top of a file prefixes every class declared below it.</li>
  <li><code>use App\Models\User;</code> is an <strong>import alias</strong>. It doesn't load anything; it only lets you write <code>User</code> instead of the full name in this file.
  <code>use Foo\Bar as Baz;</code> renames it.</li>
  <li><code>User::class</code> is a compile-time string: the fully qualified name, <code>"App\Models\User"</code>. Laravel uses it everywhere instead of typing strings.</li>
  <li>A leading backslash <code>\Exception</code> means "from the global namespace". Inside a namespace, bare <code>Exception</code> would look for <code>App\Models\Exception</code>.</li>
</ul>
<p><strong>Autoloading</strong> answers the question "who runs <code>require 'app/Models/User.php'</code>?" When PHP meets an unknown class, it calls every function
registered with <code>spl_autoload_register()</code>, passing the class name. Composer's autoloader applies the <strong>PSR-4</strong> rule from
<code>composer.json</code>: <code>"App\\": "app/"</code>.</p>
<div class="flow"><span>new App\Models\Post</span><span>class unknown</span><span>autoloader('App\Models\Post')</span><span>strip "App\" → Models\Post</span><span>require app/Models/Post.php</span></div>
<div class="note">In real projects it's one class per file with the one-line <code>namespace App\Models;</code> form. Here we pack several "files" into one editor,
so we use the <strong>braced</strong> form <code>namespace App\Models { ... }</code>, which lets you switch namespaces and get back to the global one with <code>namespace { ... }</code>.
(The one-line form works in the lab too, but then everything after it is in that namespace.) Our "files" live in an array and we <code>eval</code> them instead of <code>require</code>.</div>`,
    steps: [
      LAB.code`In the <code>namespace App\Models { }</code> block, declare <code>class User</code> with a promoted <code>public string $name</code>.`,
      LAB.code`In the <code>namespace App\Services { }</code> block, add <code>use App\Models\User;</code> and a class <code>Greeter</code> with <code>greet(User $user): string</code> returning <code>"Hello, Ana!"</code> style text.`,
      LAB.code`In the global <code>namespace { }</code> block, implement <code>psr4_path(string $class): string</code>: strip the <code>App\</code> prefix, replace <code>\</code> with <code>/</code>, prepend <code>app/</code>, append <code>.php</code>. So <code>App\Http\Controllers\UserController</code> → <code>app/Http/Controllers/UserController.php</code>.`,
      LAB.code`Finish the autoloader closure: if <code>$files[psr4_path($class)]</code> exists, record <code>$class</code> in <code>$autoloaded</code> and <code>eval</code> that source.`,
      LAB.code`Uncomment the last lines: echo <code>User::class</code>, greet a user, and create <code>new \App\Models\Post()</code>. Post is never declared in your code, so the autoloader has to load it.`,
    ],
    starter: LAB.code`<?php
namespace App\Models {
    // TODO 1: class User with a promoted public string $name
}

namespace App\Services {
    // TODO 2: use App\Models\User; + class Greeter { greet(User $user): string }
}

namespace {
    use App\Models\User;
    use App\Services\Greeter;

    function psr4_path(string $class): string
    {
        // TODO 3: 'App\Models\Post' => 'app/Models/Post.php'
        return '';
    }

    // Our fake disk: path => file contents
    $files = [
        'app/Models/Post.php' => 'namespace App\Models; class Post { public string $title = "I was autoloaded"; }',
    ];
    $autoloaded = [];

    spl_autoload_register(function (string $class) use ($files, &$autoloaded) {
        // TODO 4: find $files[psr4_path($class)], record $class in $autoloaded, eval it
    });

    // TODO 5: uncomment
    // echo User::class, "\n";
    // echo (new Greeter())->greet(new User('Ana')), "\n";
    // echo (new \App\Models\Post())->title, "\n";
}
`,
    solution: LAB.code`<?php
namespace App\Models {
    class User
    {
        public function __construct(public string $name) {}
    }
}

namespace App\Services {
    use App\Models\User;

    class Greeter
    {
        public function greet(User $user): string
        {
            return "Hello, {$user->name}!";
        }
    }
}

namespace {
    use App\Models\User;
    use App\Services\Greeter;

    function psr4_path(string $class): string
    {
        $prefix = 'App\\';
        $relative = substr($class, strlen($prefix));
        return 'app/' . str_replace('\\', '/', $relative) . '.php';
    }

    $files = [
        'app/Models/Post.php' => 'namespace App\Models; class Post { public string $title = "I was autoloaded"; }',
    ];
    $autoloaded = [];

    spl_autoload_register(function (string $class) use ($files, &$autoloaded) {
        $path = psr4_path($class);
        lab_trace("autoload $class → $path", 'step');
        if (isset($files[$path])) {
            $autoloaded[] = $class;
            eval($files[$path]);   // Composer does: require $path;
        }
    });

    echo User::class, "\n";
    echo (new Greeter())->greet(new User('Ana')), "\n";
    echo (new \App\Models\Post())->title, "\n";
}
`,
    hints: [
      LAB.code`In a PHP string, a backslash before a quote must be doubled: <code>'App\\'</code> is the 4-character string <code>App\</code>.`,
      LAB.code`<code>'app/' . str_replace('\\', '/', substr($class, 4)) . '.php'</code>`,
      LAB.code`Inside the autoloader: <code>$path = psr4_path($class); if (isset($files[$path])) { $autoloaded[] = $class; eval($files[$path]); }</code>`,
    ],
    tests: LAB.code`
lab_check(class_exists('App\Models\User', false) && !class_exists('User', false), 'User lives in App\Models (not in the global namespace)');
lab_check(class_exists('App\Services\Greeter', false) && (new App\Services\Greeter())->greet(new App\Models\User('Bo')) === 'Hello, Bo!', "App\Services\Greeter->greet(new User('Bo')) returns 'Hello, Bo!'");
lab_check(function_exists('psr4_path') && psr4_path('App\Http\Controllers\UserController') === 'app/Http/Controllers/UserController.php' && psr4_path('App\Models\Post') === 'app/Models/Post.php', 'psr4_path() maps App\Http\Controllers\UserController to app/Http/Controllers/UserController.php');
lab_check(isset($autoloaded) && in_array('App\Models\Post', $autoloaded, true) && class_exists('App\Models\Post', false), 'App\Models\Post was loaded by your autoloader');
lab_check(str_contains(lab_output(), 'App\Models\User') && str_contains(lab_output(), 'I was autoloaded'), 'Output shows User::class ("App\Models\User") and the autoloaded Post title');
`,
    real: LAB.code`
<p>In <code>composer.json</code>:</p>
<pre><code class="php">"autoload": {
    "psr-4": {
        "App\\": "app/",
        "Database\\Factories\\": "database/factories/"
    }
}</code></pre>
<p><code>public/index.php</code> does <code>require __DIR__.'/../vendor/autoload.php';</code>, which registers Composer's autoloader. From then on, any
<code>App\...</code> class is found by path. That's why the file name must match the class name exactly (case-sensitive on Linux servers!).</p>
<pre><code class="php">namespace App\Http\Controllers;

use App\Models\Post;               // import
use Illuminate\Http\Request;

Route::get('/posts', [PostController::class, 'index']);   // ::class = "App\Http\Controllers\PostController"</code></pre>
<p>After adding a new PSR-4 root, run <code>composer dump-autoload</code>.</p>`,
    try: [
      LAB.code`Remove <code>use App\Models\User;</code> from the <code>App\Services</code> block and run. PHP now looks for <code>App\Services\User</code>.`,
      LAB.code`Add <code>'app/Models/Comment.php'</code> to <code>$files</code>, then <code>new \App\Models\Comment()</code>. No extra wiring needed.`,
      LAB.code`Echo <code>Greeter::class</code> for a class that doesn't exist, like <code>Nope::class</code>. It still prints a name, because <code>::class</code> is resolved from imports and never loads anything.`,
    ],
  },

  /* ------------------------------------------------------------------ 10 */
  {
    id: 'php-reflection-di',
    title: 'Reflection: build a service container',
    kind: 'php',
    prelude: [],
    intro: LAB.code`
<p>In Laravel you write <code>public function store(Request $request, Mailer $mailer)</code> and the objects just appear. Nobody calls
<code>new</code>. That's done by the <strong>service container</strong>, and it relies on <strong>Reflection</strong>: PHP's API for inspecting code at runtime.</p>
<pre><code class="php">$ref = new ReflectionClass(UserController::class);
$ref->getConstructor()->getParameters();   // [ReflectionParameter $users, ReflectionParameter $mailer]
$param->getType()->getName();              // "UserRepository"
$ref->newInstanceArgs([$users, $mailer]);  // same as new UserController($users, $mailer)</code></pre>
<p><strong>Autowiring</strong> means building any class by recursively building what its constructor asks for:</p>
<div class="flow"><span>make(UserController)</span><span>reflect constructor</span><span>needs UserRepository → make() it</span><span>needs Mailer (interface) → look up binding</span><span>newInstanceArgs(deps)</span></div>
<ul>
  <li>A parameter typed with a <strong>class</strong> gets resolved recursively.</li>
  <li>An <strong>interface</strong> can't be instantiated, so the container needs a <strong>binding</strong>: "when someone asks for <code>Mailer</code>, run this factory".
  That's what service providers register.</li>
  <li>A builtin type (<code>int</code>, <code>string</code>) can't be guessed, so use its default value or fail with a clear error.</li>
</ul>
<p>About 25 lines of code, and it's the core idea behind <code>app()</code>, controller injection, <code>handle()</code> injection in jobs, and more.</p>`,
    steps: [
      LAB.code`In <code>Container</code>, write <code>bind(string $abstract, Closure $factory): void</code> that stores the factory in <code>$this->bindings[$abstract]</code>.`,
      LAB.code`Start <code>make(string $class): object</code>: if a binding exists, return <code>$factory($this)</code>. Otherwise create <code>new ReflectionClass($class)</code>. If it's not <code>isInstantiable()</code>, throw <code>new Exception("Cannot instantiate $class")</code>.`,
      LAB.code`Get <code>$ref->getConstructor()</code>. If it's null, return <code>new $class()</code>.`,
      LAB.code`Loop over <code>getParameters()</code>. If the type is a <code>ReflectionNamedType</code> and <strong>not</strong> <code>isBuiltin()</code>, push <code>$this->make($type->getName())</code>. Else if <code>isDefaultValueAvailable()</code>, push the default. Else throw <code>new Exception("Unresolvable parameter " . $param->getName() . " in $class")</code>.`,
      LAB.code`Return <code>$ref->newInstanceArgs($deps)</code>. Then bind <code>Mailer::class</code> to <code>fn () => new LogMailer()</code> and <code>make(UserController::class)</code>.`,
    ],
    starter: LAB.code`<?php
interface Mailer { public function send(string $to): string; }

class LogMailer implements Mailer
{
    public function send(string $to): string { return "logged mail to $to"; }
}

class Database {}

class UserRepository
{
    public function __construct(public Database $db, public string $table = 'users') {}
}

class UserController
{
    public function __construct(public UserRepository $users, public Mailer $mailer) {}
}

class Container
{
    private array $bindings = [];

    // TODO 1: bind(string $abstract, Closure $factory): void

    public function make(string $class): object
    {
        // TODO 2-5: binding? reflection, constructor, params, newInstanceArgs
        return new $class();
    }
}

$app = new Container();
// $app->bind(Mailer::class, fn () => new LogMailer());
// $controller = $app->make(UserController::class);
// echo $controller->mailer->send('ana@example.test'), "\n";
`,
    solution: LAB.code`<?php
interface Mailer { public function send(string $to): string; }

class LogMailer implements Mailer
{
    public function send(string $to): string { return "logged mail to $to"; }
}

class Database {}

class UserRepository
{
    public function __construct(public Database $db, public string $table = 'users') {}
}

class UserController
{
    public function __construct(public UserRepository $users, public Mailer $mailer) {}
}

class Container
{
    private array $bindings = [];

    public function bind(string $abstract, Closure $factory): void
    {
        $this->bindings[$abstract] = $factory;
    }

    public function make(string $class): object
    {
        if (isset($this->bindings[$class])) {
            lab_trace("$class → binding", 'ok');
            return ($this->bindings[$class])($this);
        }

        $ref = new ReflectionClass($class);
        if (! $ref->isInstantiable()) {
            throw new Exception("Cannot instantiate $class");
        }

        $constructor = $ref->getConstructor();
        if ($constructor === null) {
            lab_trace("$class → new $class()", 'step');
            return new $class();
        }

        $deps = [];
        foreach ($constructor->getParameters() as $param) {
            $type = $param->getType();
            if ($type instanceof ReflectionNamedType && ! $type->isBuiltin()) {
                $deps[] = $this->make($type->getName());
            } elseif ($param->isDefaultValueAvailable()) {
                $deps[] = $param->getDefaultValue();
            } else {
                throw new Exception("Unresolvable parameter " . $param->getName() . " in $class");
            }
        }

        lab_trace("$class → autowired " . count($deps) . ' dependencies', 'step');
        return $ref->newInstanceArgs($deps);
    }
}

$app = new Container();
$app->bind(Mailer::class, fn () => new LogMailer());

$controller = $app->make(UserController::class);
echo $controller->mailer->send('ana@example.test'), "\n";
echo get_class($controller->users->db), ' / table: ', $controller->users->table, "\n";
`,
    hints: [
      LAB.code`Call a closure stored in an array: <code>($this->bindings[$class])($this)</code>. The parentheses matter.`,
      LAB.code`<code>$param->getType()</code> can be null (no type) or a union type, so the <code>instanceof ReflectionNamedType</code> check covers both.`,
      LAB.code`Recursion does the deep work: <code>make(UserController)</code> → <code>make(UserRepository)</code> → <code>make(Database)</code>.`,
    ],
    tests: LAB.code`
class LabTestEngine {}
class LabTestCar { public function __construct(public LabTestEngine $engine, public int $wheels = 4) {} }
class LabTestNeedsInt { public function __construct(int $size) {} }
interface LabTestCache {}
class LabTestArrayCache implements LabTestCache {}

$ok = class_exists('Container') && method_exists('Container', 'bind') && method_exists('Container', 'make');
if ($ok) { $c = new Container(); }
lab_check($ok && $c->make('Database') instanceof Database, 'make(Database::class) builds a class without a constructor');
$car = null;
if ($ok) { try { $car = $c->make('LabTestCar'); } catch (Throwable $e) {} }
lab_check($car instanceof LabTestCar && $car->engine instanceof LabTestEngine && $car->wheels === 4, 'make() autowires class-typed constructor params and uses defaults for builtins');
if ($ok) { $c->bind('LabTestCache', fn () => new LabTestArrayCache()); }
lab_check($ok && $c->make('LabTestCache') instanceof LabTestArrayCache, 'bind() maps an interface to a factory closure');
$threw = false;
if ($ok) { try { $c->make('LabTestNeedsInt'); } catch (Exception $e) { $threw = true; } catch (Throwable $e) {} }
lab_check($threw, 'make() throws an Exception for an unresolvable builtin parameter (int $size with no default)');
$threw2 = false;
if ($ok) { try { (new Container())->make('LabTestCache'); } catch (Exception $e) { $threw2 = true; } catch (Throwable $e) {} }
lab_check($threw2, 'make() throws an Exception for an interface with no binding');
lab_check(str_contains(lab_output(), 'logged mail to ana@example.test'), 'UserController was built with the bound LogMailer (output shows "logged mail to ...")');
`,
    real: LAB.code`
<p>Laravel's <code>Illuminate\Container\Container::build()</code> is this same algorithm, with caching, contextual bindings and nicer errors
(<code>BindingResolutionException: Unresolvable dependency resolving [Parameter #0 [ &lt;required&gt; int $size ]]</code> is the error you just wrote).</p>
<pre><code class="php">// app/Providers/AppServiceProvider.php
public function register(): void
{
    $this->app->bind(Mailer::class, SmtpMailer::class);
    $this->app->singleton(PaymentGateway::class, fn ($app) => new StripeGateway(config('services.stripe.key')));
}

// A controller: the container reflects these types and injects them
public function store(Request $request, PaymentGateway $gateway) { ... }

app(UserController::class);   // same as your $app->make(...)</code></pre>
<p>The router calls <code>make()</code> for your controller, then uses <code>ReflectionMethod</code> to inject method parameters as well.</p>`,
    try: [
      LAB.code`Comment out the <code>bind(Mailer::class, ...)</code> line and read your own "Cannot instantiate Mailer" error.`,
      LAB.code`Add a <code>singleton()</code> method that caches the first object in <code>$this->instances</code>, then check <code>$app->make(X::class) === $app->make(X::class)</code>.`,
      LAB.code`Open the <strong>What happened</strong> panel and follow the order of the recursive resolution.`,
    ],
  },

  ],
});
