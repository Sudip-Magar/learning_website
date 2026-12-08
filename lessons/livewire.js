/* Livewire lessons run on the Livewire Lite runtime (preludes/livewire.php.txt + js/livewire-sim.js).
   Each click or input that talks to the server is one real PHP run; the Network tab shows the round-trip. */
LAB.track({
  id: 'livewire',
  title: 'Livewire',
  blurb: 'Interactive interfaces written in PHP and Blade. See every round-trip: snapshot, updates, calls, hooks and the re-rendered HTML.',
  lessons: [
    {
      id: 'livewire-counter',
      title: 'Your first component: the round-trip',
      kind: 'livewire',
      component: 'Counter',
      intro: LAB.code`
<p>A Livewire component is a PHP class plus a Blade view. It feels like the PHP object lives in the browser, but it doesn't: <strong>PHP keeps nothing between requests</strong>. Livewire fakes persistence with a <em>snapshot</em>.</p>
<div class="flow"><span>first page load</span><span>new Counter, mount()</span><span>render Blade</span><span>dehydrate: public props → snapshot</span><span>HTML + snapshot to browser</span></div>
<p>When you click <code>&lt;button wire:click="increment"&gt;</code>, Livewire's JavaScript sends one request to <code>/livewire/update</code> containing:</p>
<ul>
<li><b>snapshot</b>: the last state the server sent (<code>{"count": 0}</code>), plus a <b>checksum</b> signed with your <code>APP_KEY</code>,</li>
<li><b>updates</b>: properties changed in the browser since then,</li>
<li><b>calls</b>: methods to run, such as <code>increment()</code>.</li>
</ul>
<div class="flow"><span>verify checksum</span><span>new Counter</span><span>hydrate count = 0</span><span>call increment()</span><span>render</span><span>new snapshot {"count": 1}</span></div>
<p>The browser then <em>morphs</em> the new HTML into the page (Alpine's morph plugin), changing only the nodes that differ. That's why typing in an input isn't interrupted.</p>
<p>Only <code>public</code> properties are part of the snapshot. This one rule explains most Livewire behaviour, and you'll lean on it in every lesson.</p>
<div class="note">Open the <b>Network</b> tab after clicking. Every entry is a real PHP run: the payload, the hook-by-hook trace, and the response.</div>`,
      steps: [
        LAB.code`<p>In <code>Counter.php</code>, add a public method <code>increment()</code> that does <code>$this-&gt;count++;</code> and a <code>decrement()</code> that does <code>$this-&gt;count--;</code>.</p>`,
        LAB.code`<p>In the Blade view, add <code>wire:click="increment"</code> to the <code>+</code> button (<code>id="inc"</code>) and <code>wire:click="decrement"</code> to the <code>−</code> button (<code>id="dec"</code>).</p>`,
        LAB.code`<p>Press <b>Run</b>, click the buttons in <b>Preview</b>, then open <b>Network</b>. Find <code>"count"</code> in the request's snapshot and in the response's snapshot.</p>`,
        LAB.code`<p>Set the network delay to 1.2 s and click again: the <code>&lt;span wire:loading&gt;</code> appears while the request is in flight.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;

class Counter extends Component
{
    public int $count = 0;

    // TODO: increment() and decrement()

    public function render()
    {
        return view('livewire.counter');
    }
}
`,
        blade: LAB.code`<div>
    <h2>Count: <span id="count">{{ $count }}</span></h2>

    {{-- TODO: add wire:click to both buttons --}}
    <button id="dec">−</button>
    <button id="inc">+</button>

    <span wire:loading>Talking to the server…</span>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;

class Counter extends Component
{
    public int $count = 0;

    public function increment()
    {
        $this->count++;
    }

    public function decrement()
    {
        $this->count--;
    }

    public function render()
    {
        return view('livewire.counter');
    }
}
`,
        blade: LAB.code`<div>
    <h2>Count: <span id="count">{{ $count }}</span></h2>

    <button id="dec" wire:click="decrement">−</button>
    <button id="inc" wire:click="increment">+</button>

    <span wire:loading>Talking to the server…</span>
</div>
`,
      },
      hints: [
        LAB.code`Methods the browser can call must be <code>public</code>.`,
        LAB.code`<code>public function increment() { $this-&gt;count++; }</code>`,
        LAB.code`In Blade: <code>&lt;button id="inc" wire:click="increment"&gt;+&lt;/button&gt;</code>. No parentheses needed when there are no arguments.`,
      ],
      tests: async (t) => {
        t.ok(t.text('#count') === '0', 'The component renders count 0 on mount');
        await t.click('#inc');
        await t.click('#inc');
        t.ok(t.text('#count') === '2', 'Clicking + twice shows 2 (two round-trips to PHP)');
        await t.click('#dec');
        t.ok(t.text('#count') === '1', 'Clicking − shows 1');
        t.ok(t.data() && t.data().count === 1, 'The snapshot stored in the browser has count = 1');
        t.ok(t.log.length === 4, 'Exactly 4 requests happened: mount + 3 clicks');
      },
      try: [
        LAB.code`Change <code>public int $count</code> to <code>protected int $count</code> and click +. Why does it stay at 1? (Read the "hydrate" line in Network.)`,
        LAB.code`Add <code>wire:click="$set('count', 100)"</code> on a new button. <code>$set</code> is a built-in action, so no PHP method is needed.`,
        LAB.code`Click <b>Tamper with the snapshot</b>, then click +. The checksum no longer matches, so the server refuses the request.`,
      ],
      real: LAB.code`
<pre><code>composer require livewire/livewire
php artisan make:livewire Counter</code></pre>
<p>That creates <code>app/Livewire/Counter.php</code> and <code>resources/views/livewire/counter.blade.php</code>, the two tabs above. Use it in any Blade page:</p>
<pre><code>&lt;livewire:counter /&gt;</code></pre>
<p>or as a full page: <code>Route::get('/counter', Counter::class);</code>. Livewire 3 injects its JavaScript (and Alpine) automatically. Real snapshots also carry <code>memo</code> data (component name, path, children), and the checksum is an HMAC using your <code>APP_KEY</code>, exactly like the one shown here.</p>`,
    },
    {
      id: 'livewire-model',
      title: 'wire:model: deferred, live and blur',
      kind: 'livewire',
      component: 'SearchPeople',
      intro: LAB.code`
<p><code>wire:model="search"</code> binds an input to a public property, but <em>when</em> the value travels is your choice:</p>
<table>
<tr><th>Directive</th><th>Sends a request</th><th>Use it for</th></tr>
<tr><td><code>wire:model</code></td><td>never on its own; the value rides along with the next action</td><td>forms that submit with a button</td></tr>
<tr><td><code>wire:model.live</code></td><td>on every keystroke (debounced 150 ms)</td><td>live search, instant feedback</td></tr>
<tr><td><code>wire:model.live.debounce.400ms</code></td><td>after a 400 ms pause</td><td>search against a slow query</td></tr>
<tr><td><code>wire:model.blur</code></td><td>when the field loses focus</td><td>validating one field at a time</td></tr>
</table>
<p>In Livewire 2 the default was "live". Livewire 3 made it <strong>deferred</strong>, because sending a request per keystroke is rarely what a form needs.</p>
<div class="flow"><span>input event</span><span>updates: {"search": "fr"}</span><span>updating / updated hooks</span><span>render</span></div>
<p>On the server, each update triggers lifecycle hooks if they exist: <code>updating($name, $value)</code>, then the property is set, then <code>updated($name, $value)</code> and the property-specific <code>updatedSearch($value)</code>. Use them for side effects such as resetting a page number when the search changes.</p>
<p><code>render()</code> can pass extra data to the view. Results computed from the search don't need to be public properties: computing them in <code>render()</code> keeps them out of the snapshot, so they are never sent back and forth.</p>`,
      steps: [
        LAB.code`<p>Bind the search box (<code>id="search"</code>) with <code>wire:model.live="search"</code>.</p>`,
        LAB.code`<p>In <code>render()</code>, pass <code>'results' =&gt; $this-&gt;results()</code> to the view. Write <code>results()</code> as a <b>protected</b> method returning the people whose name or role contains <code>$this-&gt;search</code>, case-insensitive (<code>stripos</code>).</p>`,
        LAB.code`<p>In the view, loop with <code>@foreach ($results as $person)</code> to render <code>&lt;li class="person"&gt;{{ $person['name'] }}…&lt;/li&gt;</code>, and show <code>&lt;p id="none"&gt;</code> when <code>count($results) === 0</code> (or use <code>@forelse</code>).</p>`,
        LAB.code`<p>Add <code>public function updatedSearch() { $this-&gt;searches++; }</code> and display <code>{{ $searches }}</code> in <code>#searches</code>.</p>`,
        LAB.code`<p>Type in the preview and watch Network: one request per pause in typing. Then try plain <code>wire:model</code>: typing sends nothing.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;

class SearchPeople extends Component
{
    public string $search = '';
    public int $searches = 0;

    public array $people = [
        ['name' => 'Taylor', 'role' => 'Framework author'],
        ['name' => 'Caleb', 'role' => 'Livewire & Alpine'],
        ['name' => 'Freek', 'role' => 'Spatie packages'],
        ['name' => 'Samuel', 'role' => 'Tenancy package'],
    ];

    // TODO: updatedSearch()

    // TODO: protected function results(): array

    public function render()
    {
        return view('livewire.search-people', [
            // TODO: 'results' => ...
        ]);
    }
}
`,
        blade: LAB.code`<div>
    <input id="search" placeholder="Search people or roles">

    <ul id="results">
        {{-- TODO: loop over $results --}}
    </ul>

    <small>Searches: <span id="searches">0</span></small>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;

class SearchPeople extends Component
{
    public string $search = '';
    public int $searches = 0;

    public array $people = [
        ['name' => 'Taylor', 'role' => 'Framework author'],
        ['name' => 'Caleb', 'role' => 'Livewire & Alpine'],
        ['name' => 'Freek', 'role' => 'Spatie packages'],
        ['name' => 'Samuel', 'role' => 'Tenancy package'],
    ];

    public function updatedSearch()
    {
        $this->searches++;
    }

    protected function results(): array
    {
        return array_values(array_filter($this->people, fn ($p) =>
            stripos($p['name'], $this->search) !== false
            || stripos($p['role'], $this->search) !== false
        ));
    }

    public function render()
    {
        return view('livewire.search-people', [
            'results' => $this->results(),
        ]);
    }
}
`,
        blade: LAB.code`<div>
    <input id="search" placeholder="Search people or roles" wire:model.live="search">

    <ul id="results">
        @forelse ($results as $person)
            <li class="person"><b>{{ $person['name'] }}</b> · {{ $person['role'] }}</li>
        @empty
            <p id="none">No matches for "{{ $search }}".</p>
        @endforelse
    </ul>

    <small>Searches: <span id="searches">{{ $searches }}</span></small>
</div>
`,
      },
      hints: [
        LAB.code`<code>stripos($haystack, $needle) !== false</code> is a case-insensitive "contains". An empty needle matches everything, which is what you want for an empty search.`,
        LAB.code`<code>array_values(array_filter($this-&gt;people, fn ($p) =&gt; …))</code>. Arrow functions can read <code>$this</code>.`,
        LAB.code`The hook name is <code>updated</code> + the property name in StudlyCase: <code>updatedSearch</code>.`,
      ],
      tests: async (t) => {
        t.ok(t.$$('#results .person').length === 4, 'All 4 people show before searching');
        await t.type('#search', 'spatie');
        t.ok(t.$$('#results .person').length === 1 && t.text('#results').includes('Freek'), 'Typing "spatie" finds Freek (searching by role, case-insensitive)');
        t.ok(t.log.length === 2, 'Typing sent one request on its own (wire:model.live)');
        t.ok(t.text('#searches') === '1', 'updatedSearch() ran on the server and counted the search');
        await t.type('#search', 'nobody');
        t.ok(t.$$('#results .person').length === 0 && t.$('#none') !== null, 'A search with no results shows #none');
        t.ok(!('results' in (t.data() || {})), 'The results are not a public property, so they stay out of the snapshot');
      },
      try: [
        LAB.code`Change to <code>wire:model.live.debounce.600ms</code> and type fast: fewer requests in Network.`,
        LAB.code`Change to plain <code>wire:model</code> and add a <code>&lt;button wire:click="$refresh"&gt;Search&lt;/button&gt;</code>. The update travels with that click.`,
        LAB.code`Move <code>$people</code> into <code>results()</code> as a local array. The snapshot gets much smaller, because data you can recompute shouldn't be public.`,
      ],
      real: LAB.code`
<p>Against a real table, the query goes in <code>render()</code>, and you reset pagination when the search changes:</p>
<pre><code>use Livewire\WithPagination;

class SearchPeople extends Component
{
    use WithPagination;
    public string $search = '';

    public function updatedSearch() { $this-&gt;resetPage(); }

    public function render()
    {
        return view('livewire.search-people', [
            'results' =&gt; User::where('name', 'like', "%{$this-&gt;search}%")-&gt;paginate(10),
        ]);
    }
}</code></pre>
<p>Add <code>#[Url]</code> above <code>$search</code> to keep it in the query string (<code>?search=fr</code>) so the result can be bookmarked.</p>`,
    },
    {
      id: 'livewire-form',
      title: 'Forms and validation',
      kind: 'livewire',
      component: 'ContactForm',
      intro: LAB.code`
<p>A Livewire form is a set of <code>wire:model</code> inputs plus <code>&lt;form wire:submit="save"&gt;</code>. On submit, Livewire prevents the browser's normal POST and sends one request with all the deferred updates <em>and</em> a call to <code>save()</code>.</p>
<div class="flow"><span>submit</span><span>updates: name, email, message</span><span>call save()</span><span>$this-&gt;validate()</span><span>fails → $errors / passes → save, reset</span></div>
<p>Rules can live in a <code>rules()</code> method or, in Livewire 3, right on the property with the <code>#[Validate]</code> attribute:</p>
<pre><code>#[Validate('required|email')]
public string $email = '';</code></pre>
<p><code>$this-&gt;validate()</code> runs Laravel's validator over those properties. When it fails it throws a <code>ValidationException</code>. Livewire catches it, stores the messages in the component's error bag and re-renders, so the rest of <code>save()</code> never runs and <code>@error('email')</code> in Blade shows the message. No redirect and no <code>old()</code> input: the values are still in the public properties.</p>
<p>A side effect of <code>#[Validate]</code>: when a property is updated, Livewire re-validates <em>that field</em> right away. Combined with <code>wire:model.blur</code>, that gives you per-field validation as the user tabs through the form.</p>
<p>After a successful save, <code>$this-&gt;reset('name', 'email', 'message')</code> puts the properties back to their defaults, which clears the inputs.</p>`,
      steps: [
        LAB.code`<p>Add <code>#[Validate]</code> rules: <code>name</code> → <code>'required|min:3'</code>, <code>email</code> → <code>'required|email'</code>, <code>message</code> → <code>'required|min:10'</code>. Import it with <code>use Livewire\Attributes\Validate;</code>.</p>`,
        LAB.code`<p>Write <code>save()</code>: call <code>$this-&gt;validate()</code>, then <code>$this-&gt;sent++</code>, set <code>$this-&gt;status = 'Thanks, ' . $this-&gt;name . '!'</code>, and <code>$this-&gt;reset('name', 'email', 'message')</code>.</p>`,
        LAB.code`<p>In the view, put <code>wire:submit="save"</code> on the form and <code>wire:model</code> on the three fields.</p>`,
        LAB.code`<p>Under each field show its error, for example <code>@error('email') &lt;p class="err" id="email-error"&gt;{{ $message }}&lt;/p&gt; @enderror</code>. Use the ids <code>name-error</code>, <code>email-error</code> and <code>message-error</code>.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
// TODO: use Livewire\Attributes\Validate;

class ContactForm extends Component
{
    public string $name = '';
    public string $email = '';
    public string $message = '';

    public int $sent = 0;
    public ?string $status = null;

    public function save()
    {
        // TODO: validate, count, set status, reset fields
    }

    public function render()
    {
        return view('livewire.contact-form');
    }
}
`,
        blade: LAB.code`<div>
    @if ($status)
        <p id="status" style="background:#e1f1e5;padding:8px">{{ $status }}</p>
    @endif

    <form id="form">
        <label>Name <input id="name"></label>

        <label>Email <input id="email"></label>

        <label>Message <textarea id="message"></textarea></label>

        <button type="submit">Send</button>
        <span wire:loading>Sending…</span>
    </form>
    <small>Messages sent: {{ $sent }}</small>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
use Livewire\Attributes\Validate;

class ContactForm extends Component
{
    #[Validate('required|min:3')]
    public string $name = '';

    #[Validate('required|email')]
    public string $email = '';

    #[Validate('required|min:10')]
    public string $message = '';

    public int $sent = 0;
    public ?string $status = null;

    public function save()
    {
        $this->validate();

        $this->sent++;
        $this->status = 'Thanks, ' . $this->name . '!';

        $this->reset('name', 'email', 'message');
    }

    public function render()
    {
        return view('livewire.contact-form');
    }
}
`,
        blade: LAB.code`<div>
    @if ($status)
        <p id="status" style="background:#e1f1e5;padding:8px">{{ $status }}</p>
    @endif

    <form id="form" wire:submit="save">
        <label>Name <input id="name" wire:model="name"></label>
        @error('name') <p class="err" id="name-error">{{ $message }}</p> @enderror

        <label>Email <input id="email" wire:model="email"></label>
        @error('email') <p class="err" id="email-error">{{ $message }}</p> @enderror

        <label>Message <textarea id="message" wire:model="message"></textarea></label>
        @error('message') <p class="err" id="message-error">{{ $message }}</p> @enderror

        <button type="submit">Send</button>
        <span wire:loading>Sending…</span>
    </form>
    <small>Messages sent: {{ $sent }}</small>
</div>
`,
      },
      hints: [
        LAB.code`The attribute goes on the line above the property: <code>#[Validate('required|min:3')]</code>.`,
        LAB.code`Inside <code>@error('name') … @enderror</code> Blade gives you <code>$message</code>. That's why the textarea's property can't be read as <code>$message</code> inside the error block. Livewire has the same quirk.`,
        LAB.code`If <code>validate()</code> fails, the code after it in <code>save()</code> never runs. You don't need an <code>if</code>.`,
      ],
      tests: async (t) => {
        await t.submit('#form');
        t.ok(t.$('#name-error') && t.$('#email-error') && t.$('#message-error'), 'Submitting the empty form shows all three errors');
        t.ok(t.text('#email-error') === 'The email field is required.', 'Error messages are Laravel\'s, e.g. "The email field is required."');
        t.ok(!t.$('#status') && t.data().sent === 0, 'Nothing was sent while invalid');
        await t.type('#name', 'Ana');
        await t.type('#email', 'not-an-email');
        await t.type('#message', 'Hello from the lab form!');
        await t.submit('#form');
        t.ok(t.text('#email-error') === 'The email field must be a valid email address.' && !t.$('#name-error'), 'A bad email shows only the email error');
        await t.type('#email', 'ana@example.com');
        await t.submit('#form');
        t.ok(t.text('#status') === 'Thanks, Ana!' && t.data().sent === 1, 'A valid form is saved and shows "Thanks, Ana!"');
        t.ok(t.data().name === '' && t.$('#name').value === '', 'The fields are reset after saving');
      },
      try: [
        LAB.code`Change the email input to <code>wire:model.blur="email"</code>, type a bad address and press Tab: the error appears before you submit.`,
        LAB.code`Customise a message: <code>#[Validate('required|email', message: 'We need your email to reply')]</code>.`,
      ],
      real: LAB.code`
<p>For bigger forms, Livewire 3 has <b>Form objects</b> that move fields and rules out of the component:</p>
<pre><code>php artisan livewire:form ContactForm

// app/Livewire/Forms/ContactForm.php
class ContactForm extends Form {
    #[Validate('required|min:3')] public $name = '';
    #[Validate('required|email')] public $email = '';
}

// component
public ContactForm $form;
public function save() { $this-&gt;form-&gt;validate(); Message::create($this-&gt;form-&gt;all()); }

&lt;input wire:model="form.email"&gt;</code></pre>
<p>Real Livewire also flashes messages with <code>session()-&gt;flash('status', '…')</code>; the lab uses a public property instead.</p>`,
    },
    {
      id: 'livewire-lifecycle',
      title: 'Lifecycle: mount, boot and #[Computed]',
      kind: 'livewire',
      component: 'Cart',
      intro: LAB.code`
<p>Because every request builds a <em>new</em> component object, it matters which hook runs when:</p>
<table>
<tr><th>Hook</th><th>Runs</th><th>Use it for</th></tr>
<tr><td><code>mount()</code></td><td>once, on the first render only</td><td>loading initial data into <b>public</b> properties</td></tr>
<tr><td><code>boot()</code></td><td>at the start of <b>every</b> request</td><td>setting up <b>protected</b> things: services, config, constants</td></tr>
<tr><td><code>hydrate()</code></td><td>every request after the first, after the snapshot is restored</td><td>re-connecting things after state is restored</td></tr>
<tr><td><code>updated…()</code></td><td>after a property changes from the browser</td><td>side effects of input</td></tr>
<tr><td><code>render()</code></td><td>every request</td><td>building the view</td></tr>
<tr><td><code>dehydrate()</code></td><td>every request, before the snapshot is made</td><td>last-moment cleanup</td></tr>
</table>
<p>The classic bug: setting a <code>protected</code> property in <code>mount()</code>. It's set on the first render, but protected properties aren't in the snapshot, so on the next click a fresh object gets the default value again. Your lesson code has exactly this bug. Find it, then fix it with <code>boot()</code>.</p>
<p><strong>#[Computed]</strong> marks a method whose result you read like a property: <code>$this-&gt;subtotal</code> in PHP and Blade. It's calculated on demand, memoized for the rest of that request (so calling it three times in the view runs it once), and never stored in the snapshot. Derived values (totals, filtered lists, database queries) belong here instead of in public properties.</p>`,
      steps: [
        LAB.code`<p>Press Run, click <b>+</b> on a line in the preview, and watch the tax line. It drops to 0. Open Network and compare the two requests' traces to see why.</p>`,
        LAB.code`<p>Fix it: move <code>$this-&gt;taxRate = 0.21;</code> out of <code>mount()</code> into a new <code>public function boot()</code>.</p>`,
        LAB.code`<p>Add <code>#[Computed]</code> methods: <code>subtotal()</code> (sum of <code>price * qty</code> over <code>$this-&gt;items</code>) and <code>total()</code> (<code>$this-&gt;subtotal + $this-&gt;subtotal * $this-&gt;taxRate</code>, rounded to 2 decimals). Import <code>Livewire\Attributes\Computed</code>.</p>`,
        LAB.code`<p>Write <code>add(int $index)</code>, which increments that item's <code>qty</code>, and <code>remove(int $index)</code>, which unsets it and re-indexes with <code>array_values</code>.</p>`,
        LAB.code`<p>In the view, show <code>{{ $this-&gt;subtotal }}</code> in <code>#subtotal</code>, <code>{{ $this-&gt;total }}</code> in <code>#total</code>, and wire the buttons: <code>wire:click="add({{ $i }})"</code> and <code>wire:click="remove({{ $i }})"</code>.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
// TODO: use Livewire\Attributes\Computed;

class Cart extends Component
{
    public array $items = [];

    protected float $taxRate = 0;

    public function mount()
    {
        $this->items = [
            ['name' => 'Oak desk', 'price' => 400, 'qty' => 1],
            ['name' => 'Walnut chair', 'price' => 150, 'qty' => 2],
        ];
        $this->taxRate = 0.21; // BUG: protected + mount() = lost on the next request
    }

    // TODO: #[Computed] subtotal() and total()

    // TODO: add(int $index) and remove(int $index)

    public function render()
    {
        return view('livewire.cart', ['taxRate' => $this->taxRate]);
    }
}
`,
        blade: LAB.code`<div>
    <table>
        @foreach ($items as $i => $item)
            <tr wire:key="item-{{ $i }}" class="line">
                <td>{{ $item['name'] }}</td>
                <td>{{ $item['qty'] }} × {{ $item['price'] }}</td>
                <td>
                    <button class="add">+</button>
                    <button class="remove">×</button>
                </td>
            </tr>
        @endforeach
    </table>

    <p>Subtotal: <span id="subtotal">?</span></p>
    <p>Tax rate: <span id="tax">{{ $taxRate * 100 }}%</span></p>
    <p><b>Total: <span id="total">?</span></b></p>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
use Livewire\Attributes\Computed;

class Cart extends Component
{
    public array $items = [];

    protected float $taxRate = 0;

    public function boot()
    {
        $this->taxRate = 0.21;
    }

    public function mount()
    {
        $this->items = [
            ['name' => 'Oak desk', 'price' => 400, 'qty' => 1],
            ['name' => 'Walnut chair', 'price' => 150, 'qty' => 2],
        ];
    }

    #[Computed]
    public function subtotal()
    {
        return array_sum(array_map(fn ($i) => $i['price'] * $i['qty'], $this->items));
    }

    #[Computed]
    public function total()
    {
        return round($this->subtotal + $this->subtotal * $this->taxRate, 2);
    }

    public function add(int $index)
    {
        $this->items[$index]['qty']++;
    }

    public function remove(int $index)
    {
        unset($this->items[$index]);
        $this->items = array_values($this->items);
    }

    public function render()
    {
        return view('livewire.cart', ['taxRate' => $this->taxRate]);
    }
}
`,
        blade: LAB.code`<div>
    <table>
        @foreach ($items as $i => $item)
            <tr wire:key="item-{{ $i }}" class="line">
                <td>{{ $item['name'] }}</td>
                <td>{{ $item['qty'] }} × {{ $item['price'] }}</td>
                <td>
                    <button class="add" wire:click="add({{ $i }})">+</button>
                    <button class="remove" wire:click="remove({{ $i }})">×</button>
                </td>
            </tr>
        @endforeach
    </table>

    <p>Subtotal: <span id="subtotal">{{ $this->subtotal }}</span></p>
    <p>Tax rate: <span id="tax">{{ $taxRate * 100 }}%</span></p>
    <p><b>Total: <span id="total">{{ $this->total }}</span></b></p>
</div>
`,
      },
      hints: [
        LAB.code`<code>boot()</code> has the same shape as <code>mount()</code>: <code>public function boot() { $this-&gt;taxRate = 0.21; }</code>.`,
        LAB.code`Read a computed property <em>without</em> parentheses: <code>$this-&gt;subtotal</code>, both inside <code>total()</code> and in Blade.`,
        LAB.code`Arguments in <code>wire:click="add({{ $i }})"</code> are rendered by Blade first, so the browser sees <code>add(0)</code>, <code>add(1)</code>…`,
      ],
      tests: async (t) => {
        t.ok(t.text('#subtotal') === '700' && t.text('#total') === '847', 'On mount: subtotal 700, total 847 (21% tax)');
        await t.click(t.$$('.line .add')[0]);
        t.ok(t.text('#subtotal') === '1100', 'Clicking + on the desk makes the subtotal 1100');
        t.ok(t.text('#tax') === '21%' && t.text('#total') === '1331', 'The tax is still 21% on the second request (total 1331)');
        await t.click(t.$$('.line .remove')[1]);
        t.ok(t.$$('.line').length === 1 && t.text('#total') === '968', 'Removing the chairs leaves one line, total 968');
        t.ok(t.data() && !('subtotal' in t.data()) && !('taxRate' in t.data()), 'Neither the computed values nor the protected tax rate are in the snapshot');
      },
      try: [
        LAB.code`Put <code>{{ $this-&gt;subtotal }}</code> in the view three times and open Network: the trace shows it was evaluated once.`,
        LAB.code`Add <code>public function hydrate() { … }</code> that does nothing, and find it in the trace of the second request but not the first.`,
      ],
      real: LAB.code`
<p>In real apps <code>mount()</code> usually receives route or parent data, injected by name:</p>
<pre><code>&lt;livewire:cart :user="$user" /&gt;

public function mount(User $user) { $this-&gt;items = $user-&gt;cartItems-&gt;toArray(); }</code></pre>
<p>Computed properties shine with queries, which you shouldn't put in public properties:</p>
<pre><code>#[Computed]
public function orders() { return auth()-&gt;user()-&gt;orders()-&gt;latest()-&gt;get(); }</code></pre>
<p><code>#[Computed(persist: true)]</code> caches the value across requests, and <code>#[Computed(cache: true)]</code> caches it across all components (Laravel cache). Public Eloquent models <em>are</em> supported in real Livewire: only the class and id go in the snapshot, and the model is re-queried on each request.</p>`,
    },
    {
      id: 'livewire-security',
      title: 'Security: #[Locked], public methods and the checksum',
      kind: 'livewire',
      component: 'EditPost',
      setup: LAB.code`<?php
Schema::create('users', function (Blueprint $t) { $t->id(); $t->string('name'); });
Schema::create('posts', function (Blueprint $t) { $t->id(); $t->foreignId('user_id'); $t->string('title'); });
class User extends Authenticatable { protected $guarded = []; public $timestamps = false; }
class Post extends Model { protected $guarded = []; public $timestamps = false; }
class_alias('User', 'App\Models\User');
class_alias('Post', 'App\Models\Post');
DB::table('users')->insert([['id' => 1, 'name' => 'Ana'], ['id' => 2, 'name' => 'Bo']]);
DB::table('posts')->insert([['id' => 1, 'user_id' => 1, 'title' => "Ana's first post"], ['id' => 2, 'user_id' => 2, 'title' => "Bo's private draft"]]);
Auth::login(User::find(1)); // every request comes from Ana's session
`,
      intro: LAB.code`
<p>Every component is a small API. Anything the browser sends can be forged with DevTools or <code>curl</code>, so treat a Livewire request like any HTTP request.</p>
<h3>1. Public properties can be changed by the browser</h3>
<p>Any public property can arrive in <code>updates</code>. If your component stores <code>public int $postId</code> and later does <code>Post::find($this-&gt;postId)-&gt;update(…)</code>, a user can send <code>{"postId": 2}</code> and edit someone else's post. Mark such properties <code>#[Locked]</code>: Livewire then rejects any update to them with <code>CannotUpdateLockedPropertyException</code>.</p>
<h3>2. Every public method is an endpoint</h3>
<p>The browser can call <em>any</em> public method by name, not only the ones wired to buttons. A helper like <code>public function deleteAll()</code> is callable by anyone who can see the component. Make helpers <code>protected</code> or <code>private</code>, and check authorization <em>inside</em> each public action.</p>
<h3>3. The snapshot is signed</h3>
<p>The snapshot itself (the state the server sent last time) carries an HMAC checksum made with <code>APP_KEY</code>. Change one byte in the browser and the server refuses the request with <code>CorruptComponentPayloadException</code>. Use the <b>Tamper</b> button in the preview to try it.</p>
<div class="flow"><span>request</span><span>checksum OK?</span><span>updates allowed? (#[Locked])</span><span>method public?</span><span>your authorization check</span></div>
<p>In this lesson's setup (hidden, like files elsewhere in your app), Ana is logged in. Post 1 is hers; post 2 belongs to Bo.</p>`,
      steps: [
        LAB.code`<p>Mark <code>$postId</code> with <code>#[Locked]</code> (import <code>Livewire\Attributes\Locked</code>).</p>`,
        LAB.code`<p>In <code>save()</code>, load the post with <code>Post::findOrFail($this-&gt;postId)</code> and stop anyone but the owner: <code>abort_unless($post-&gt;user_id === auth()-&gt;id(), 403);</code>. Then update the title.</p>`,
        LAB.code`<p>The <code>wipeAllPosts()</code> helper must not be callable from the browser: make it <code>protected</code>.</p>`,
        LAB.code`<p>Run it, edit the title and save. Then click <b>Tamper with the snapshot</b> followed by Save, and read the error in Network.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use App\Models\Post;
use Livewire\Component;
// TODO: use Livewire\Attributes\Locked;

class EditPost extends Component
{
    // TODO: lock this
    public int $postId;

    public string $title = '';
    public ?string $status = null;

    public function mount()
    {
        $post = Post::find(1);
        $this->postId = $post->id;
        $this->title = $post->title;
    }

    public function save()
    {
        // TODO: authorize: only the owner may save
        Post::find($this->postId)->update(['title' => $this->title]);
        $this->status = 'Saved';
    }

    // TODO: this must not be callable from the browser
    public function wipeAllPosts()
    {
        Post::query()->delete();
    }

    public function render()
    {
        return view('livewire.edit-post');
    }
}
`,
        blade: LAB.code`<div>
    <label>Title <input id="title" wire:model="title"></label>
    <button id="save" wire:click="save">Save</button>
    @if ($status) <span id="status">{{ $status }}</span> @endif
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use App\Models\Post;
use Livewire\Component;
use Livewire\Attributes\Locked;

class EditPost extends Component
{
    #[Locked]
    public int $postId;

    public string $title = '';
    public ?string $status = null;

    public function mount()
    {
        $post = Post::find(1);
        $this->postId = $post->id;
        $this->title = $post->title;
    }

    public function save()
    {
        $post = Post::findOrFail($this->postId);
        abort_unless($post->user_id === auth()->id(), 403);

        $post->update(['title' => $this->title]);
        $this->status = 'Saved';
    }

    protected function wipeAllPosts()
    {
        Post::query()->delete();
    }

    public function render()
    {
        return view('livewire.edit-post');
    }
}
`,
        blade: LAB.code`<div>
    <label>Title <input id="title" wire:model="title"></label>
    <button id="save" wire:click="save">Save</button>
    @if ($status) <span id="status">{{ $status }}</span> @endif
</div>
`,
      },
      hints: [
        LAB.code`The attribute goes above the property: <code>#[Locked]</code> then <code>public int $postId;</code>.`,
        LAB.code`<code>abort_unless($condition, 403)</code> throws an HttpException when the condition is false.`,
        LAB.code`Changing <code>public</code> to <code>protected</code> on <code>wipeAllPosts</code> is the whole fix: Livewire only calls public methods.`,
      ],
      tests: async (t) => {
        await t.type('#title', 'Ana edits her own post');
        await t.click('#save');
        t.ok(t.text('#status') === 'Saved' && !t.sim.lastError, 'Ana can save her own post');
        t.sim.set('postId', 2);
        await t.sim.call('save');
        t.ok(/locked/i.test(t.sim.lastError || ''), 'Sending {"postId": 2} from the browser is rejected: Cannot update locked property');
        await t.sim.mount();
        await t.sim.call('wipeAllPosts');
        t.ok(/not found/i.test(t.sim.lastError || ''), 'Calling wipeAllPosts() from the browser fails: it is not a public method');
        await t.sim.mount();
        t.sim.tamper();
        await t.sim.call('save');
        t.ok(/corrupt/i.test(t.sim.lastError || ''), 'A tampered snapshot is refused (checksum mismatch)');
        await t.sim.mount();
        t.ok(t.$('#title') && t.$('#title').value === 'Ana edits her own post', "Ana's title change was saved to the database");
      },
      try: [
        LAB.code`Remove <code>#[Locked]</code> but keep the <code>abort_unless</code>. The forged request now fails with 403 instead. Both defences matter: lock what shouldn't change, and authorize what's being done.`,
        LAB.code`Make <code>save()</code> use a policy: <code>$this-&gt;authorize('update', $post)</code> (needs the <code>AuthorizesRequests</code> trait in real Livewire).`,
      ],
      real: LAB.code`
<p>Real-world checklist for every component:</p>
<ul>
<li>Ids and anything else that must not change: <code>#[Locked]</code>, or store the Eloquent model itself (<code>public Post $post</code>). Livewire locks model ids automatically.</li>
<li>Authorize inside each action: <code>$this-&gt;authorize('update', $this-&gt;post)</code> with a policy (add <code>use Illuminate\Foundation\Auth\Access\AuthorizesRequests;</code>).</li>
<li>Only <code>public</code> for methods the UI really calls.</li>
<li>Never put secrets in public properties: they're visible in the page source.</li>
<li>Keep <code>APP_KEY</code> secret, since it signs the snapshots.</li>
</ul>
<p>Livewire also protects requests with Laravel's CSRF token and the usual route middleware of the page the component lives on.</p>`,
    },
    {
      id: 'livewire-db',
      title: 'A todo list on a real database',
      kind: 'livewire',
      component: 'TodoList',
      setup: LAB.code`<?php
Schema::create('todos', function (Blueprint $t) { $t->id(); $t->string('title'); $t->boolean('done')->default(false); $t->timestamps(); });
class Todo extends Model { protected $fillable = ['title', 'done']; protected $casts = ['done' => 'boolean']; }
class_alias('Todo', 'App\Models\Todo');
Todo::create(['title' => 'Read the Livewire docs']);
Todo::create(['title' => 'Build a todo list']);
`,
      intro: LAB.code`
<p>Most components sit on top of Eloquent. The pattern is:</p>
<ul>
<li><b>Input</b> lives in public properties (<code>$newTitle</code>).</li>
<li><b>Data</b> is queried fresh in <code>render()</code> (or a <code>#[Computed]</code> method), not stored in public properties. Then every request shows the current database state, and the snapshot stays small.</li>
<li><b>Actions</b> receive ids: <code>wire:click="toggle({{ $todo-&gt;id }})"</code>. Load the model again inside the action, because the id came from the browser.</li>
</ul>
<div class="flow"><span>click toggle(2)</span><span>Todo::findOrFail(2)</span><span>update done</span><span>render() queries todos</span><span>morph</span></div>
<p><b>wire:key</b> matters in loops. When the list changes, Alpine's morph plugin compares the old and new HTML. With <code>wire:key="todo-{{ $todo-&gt;id }}"</code> it matches rows by id, so removing one row doesn't make the next row take over its input state.</p>
<p>UX details Livewire gives you for free: <code>wire:loading.attr="disabled"</code> disables a button while its request runs, <code>wire:target="add"</code> limits a loading indicator to one action, and <code>wire:confirm="Delete this?"</code> asks before calling the method.</p>
<p>The <code>Todo</code> model and the <code>todos</code> table come from this lesson's setup, and the Database tab shows them. The database persists between requests just like a real one.</p>`,
      steps: [
        LAB.code`<p>In <code>render()</code>, pass <code>'todos' =&gt; Todo::orderBy('id')-&gt;get()</code>.</p>`,
        LAB.code`<p>Write <code>add()</code>: validate <code>$newTitle</code> (it already has <code>#[Validate('required|min:3')]</code>), create the todo with <code>Todo::create(['title' =&gt; $this-&gt;newTitle])</code>, then <code>$this-&gt;reset('newTitle')</code>.</p>`,
        LAB.code`<p>Write <code>toggle(int $id)</code>, which flips <code>done</code> with <code>$todo-&gt;update(['done' =&gt; ! $todo-&gt;done])</code>, and <code>delete(int $id)</code>, which uses <code>Todo::findOrFail($id)-&gt;delete()</code>.</p>`,
        LAB.code`<p>In the view, loop the todos into <code>&lt;li class="todo" wire:key="todo-{{ $todo-&gt;id }}"&gt;</code>. Give each row a checkbox-style button <code>class="toggle"</code> with <code>wire:click="toggle({{ $todo-&gt;id }})"</code>, the title (add the class <code>done</code> to the <code>li</code> when done, using <code>@class</code>), and a delete button <code>class="delete"</code> with <code>wire:click="delete({{ $todo-&gt;id }})"</code> and <code>wire:confirm="Delete this todo?"</code>.</p>`,
        LAB.code`<p>Watch the <b>Database</b> tab change as you click.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use App\Models\Todo;
use Livewire\Component;
use Livewire\Attributes\Validate;

class TodoList extends Component
{
    #[Validate('required|min:3')]
    public string $newTitle = '';

    public function add()
    {
        // TODO
    }

    // TODO: toggle(int $id) and delete(int $id)

    public function render()
    {
        return view('livewire.todo-list', [
            // TODO: 'todos' => ...
        ]);
    }
}
`,
        blade: LAB.code`<div>
    <form id="add-form" wire:submit="add">
        <input id="new" wire:model="newTitle" placeholder="What needs doing?">
        <button wire:loading.attr="disabled" wire:target="add">Add</button>
        @error('newTitle') <p id="new-error">{{ $message }}</p> @enderror
    </form>

    <ul id="list">
        {{-- TODO: @foreach ($todos as $todo) ... --}}
    </ul>

    <style>.done span { text-decoration: line-through; opacity: .6; }</style>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use App\Models\Todo;
use Livewire\Component;
use Livewire\Attributes\Validate;

class TodoList extends Component
{
    #[Validate('required|min:3')]
    public string $newTitle = '';

    public function add()
    {
        $this->validate();
        Todo::create(['title' => $this->newTitle]);
        $this->reset('newTitle');
    }

    public function toggle(int $id)
    {
        $todo = Todo::findOrFail($id);
        $todo->update(['done' => ! $todo->done]);
    }

    public function delete(int $id)
    {
        Todo::findOrFail($id)->delete();
    }

    public function render()
    {
        return view('livewire.todo-list', [
            'todos' => Todo::orderBy('id')->get(),
        ]);
    }
}
`,
        blade: LAB.code`<div>
    <form id="add-form" wire:submit="add">
        <input id="new" wire:model="newTitle" placeholder="What needs doing?">
        <button wire:loading.attr="disabled" wire:target="add">Add</button>
        @error('newTitle') <p id="new-error">{{ $message }}</p> @enderror
    </form>

    <ul id="list">
        @foreach ($todos as $todo)
            <li wire:key="todo-{{ $todo->id }}" @class(['todo', 'done' => $todo->done])>
                <button class="toggle" wire:click="toggle({{ $todo->id }})">{{ $todo->done ? '☑' : '☐' }}</button>
                <span>{{ $todo->title }}</span>
                <button class="delete" wire:click="delete({{ $todo->id }})" wire:confirm="Delete this todo?">×</button>
            </li>
        @endforeach
    </ul>

    <style>.done span { text-decoration: line-through; opacity: .6; }</style>
</div>
`,
      },
      hints: [
        LAB.code`<code>@class(['todo', 'done' =&gt; $todo-&gt;done])</code> always adds <code>todo</code> and adds <code>done</code> only when true.`,
        LAB.code`Load the model inside the action: <code>$todo = Todo::findOrFail($id);</code>, never trust that the id exists.`,
        LAB.code`<code>Todo::orderBy('id')-&gt;get()</code> returns a Collection; <code>@foreach</code> loops over it directly.`,
      ],
      tests: async (t) => {
        const originalConfirm = window.confirm;
        window.confirm = () => true;
        try {
          t.ok(t.$$('#list .todo').length === 2, 'The two seeded todos are listed from the database');
          await t.submit('#add-form');
          t.ok(t.$('#new-error') && t.$$('#list .todo').length === 2, 'An empty title is rejected with a validation error');
          await t.type('#new', 'Ship it');
          await t.submit('#add-form');
          const rows = t.$$('#list .todo');
          t.ok(rows.length === 3 && rows[2].textContent.includes('Ship it') && t.$('#new').value === '', 'Adding "Ship it" creates a third todo and clears the input');
          await t.click(t.$$('#list .todo .toggle')[0]);
          t.ok(t.$$('#list .todo')[0].classList.contains('done'), 'Toggling the first todo marks it done (class "done")');
          await t.sim.call('$refresh');
          t.ok(t.$$('#list .todo')[0].classList.contains('done'), 'After a fresh request it is still done: it was saved to the database');
          await t.click(t.$$('#list .todo .delete')[1]);
          t.ok(t.$$('#list .todo').length === 2 && !t.text('#list').includes('Build a todo list'), 'Deleting removes the todo');
          t.ok(t.$$('#list .todo').every((li) => li.getAttribute('wire:key')), 'Every row has a wire:key');
        } finally {
          window.confirm = originalConfirm;
        }
      },
      try: [
        LAB.code`Show a count with a computed property: <code>#[Computed] public function remaining() { return Todo::where('done', false)-&gt;count(); }</code>.`,
        LAB.code`Set the network delay to 1.2 s and click Add: the button is disabled while that request runs (<code>wire:loading.attr</code>).`,
      ],
      real: LAB.code`
<pre><code>php artisan make:model Todo -m
php artisan make:livewire TodoList</code></pre>
<p>In a multi-user app, scope everything to the user so ids from other users can't be toggled:</p>
<pre><code>public function toggle(int $id)
{
    $todo = auth()-&gt;user()-&gt;todos()-&gt;findOrFail($id);
    $todo-&gt;update(['done' =&gt; ! $todo-&gt;done]);
}</code></pre>
<p>For long lists, add <code>use WithPagination;</code> and <code>-&gt;paginate(20)</code>, then <code>{{ $todos-&gt;links() }}</code> in the view.</p>`,
    },
    {
      id: 'livewire-alpine',
      title: 'Livewire + Alpine together: $wire and events',
      kind: 'livewire',
      component: 'NoteEditor',
      intro: LAB.code`
<p>Livewire and Alpine split the work:</p>
<ul>
<li><b>Alpine</b>: anything that needs no server: toggles, counters, animations, instant feedback.</li>
<li><b>Livewire</b>: anything that needs PHP: saving, validating, querying.</li>
</ul>
<p>Inside a Livewire component, Alpine gets a magic <code>$wire</code> object, the component's state and methods seen from JavaScript:</p>
<ul>
<li><code>$wire.body</code> reads the current value (reactive: Alpine re-renders when it changes, even before any request).</li>
<li><code>$wire.body = 'x'</code> changes it locally; it's sent with the next request, just like <code>wire:model</code>.</li>
<li><code>$wire.save()</code> calls the PHP method and returns a promise.</li>
</ul>
<p>Going the other way, <code>$this-&gt;dispatch('saved', count: 3)</code> in PHP becomes a browser event once the response arrives. Alpine listens with <code>@saved.window</code> and reads <code>$event.detail.count</code>.</p>
<div class="flow"><span>type</span><span>Alpine shows length instantly (no request)</span><span>click Save → $wire.save()</span><span>PHP dispatch('saved')</span><span>Alpine toast</span></div>
<p>The aim is fewer round-trips: the character counter costs zero requests, and the only request is the save.</p>`,
      steps: [
        LAB.code`<p>Bind the textarea (<code>id="body"</code>) with <code>wire:model="body"</code>. Deferred, not live.</p>`,
        LAB.code`<p>Show the length with Alpine, with no request: <code>&lt;span id="chars" x-text="$wire.body.length"&gt;&lt;/span&gt;</code> inside an element that has <code>x-data</code>.</p>`,
        LAB.code`<p>In PHP, write <code>save()</code>: validate <code>body</code> (<code>required|min:5</code>), increment <code>$saves</code>, then <code>$this-&gt;dispatch('saved', count: $this-&gt;saves);</code>.</p>`,
        LAB.code`<p>Make the Save button an Alpine button: <code>@click="$wire.save()"</code>.</p>`,
        LAB.code`<p>Give the toast <code>x-data="{ show: false, n: 0 }"</code> and <code>@saved.window="show = true; n = $event.detail.count"</code>, then show it with <code>x-show="show"</code> and the text <code>Saved (version &lt;span x-text="n"&gt;&lt;/span&gt;)</code>.</p>`,
      ],
      starter: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
use Livewire\Attributes\Validate;

class NoteEditor extends Component
{
    #[Validate('required|min:5')]
    public string $body = '';

    public int $saves = 0;

    public function save()
    {
        // TODO: validate, count, dispatch('saved', count: ...)
    }

    public function render()
    {
        return view('livewire.note-editor');
    }
}
`,
        blade: LAB.code`<div x-data>
    <textarea id="body" rows="4" style="width:100%"></textarea>
    <p><span id="chars">0</span> characters</p>
    @error('body') <p id="error">{{ $message }}</p> @enderror

    <button id="save" type="button">Save</button>

    <div id="toast" style="background:#141210;color:#fff;padding:6px 10px;margin-top:8px">
        Saved
    </div>
</div>
`,
      },
      solution: {
        php: LAB.code`<?php

namespace App\Livewire;

use Livewire\Component;
use Livewire\Attributes\Validate;

class NoteEditor extends Component
{
    #[Validate('required|min:5')]
    public string $body = '';

    public int $saves = 0;

    public function save()
    {
        $this->validate();
        $this->saves++;
        $this->dispatch('saved', count: $this->saves);
    }

    public function render()
    {
        return view('livewire.note-editor');
    }
}
`,
        blade: LAB.code`<div x-data>
    <textarea id="body" rows="4" style="width:100%" wire:model="body"></textarea>
    <p><span id="chars" x-text="$wire.body.length">0</span> characters</p>
    @error('body') <p id="error">{{ $message }}</p> @enderror

    <button id="save" type="button" @click="$wire.save()">Save</button>

    <div id="toast" x-data="{ show: false, n: 0 }" @saved.window="show = true; n = $event.detail.count"
         x-show="show" style="background:#141210;color:#fff;padding:6px 10px;margin-top:8px">
        Saved (version <span x-text="n"></span>)
    </div>
</div>
`,
      },
      hints: [
        LAB.code`<code>$wire</code> only exists inside Alpine expressions, so the element (or an ancestor) needs <code>x-data</code>. The root <code>&lt;div x-data&gt;</code> is already there.`,
        LAB.code`Named arguments to <code>dispatch()</code> become <code>$event.detail</code>: <code>dispatch('saved', count: 2)</code> → <code>$event.detail.count === 2</code>.`,
        LAB.code`Don't use <code>wire:model.live</code>. The point is that the counter needs no request.`,
      ],
      tests: async (t) => {
        await t.type('#body', 'Hello');
        t.ok(t.text('#chars') === '5', 'Typing "Hello" shows 5 characters via $wire.body');
        t.ok(t.log.length === 1, 'Typing sent no request: only the mount request exists');
        t.ok(!t.visible('#toast'), 'The toast is hidden before saving');
        await t.click('#save');
        t.ok(t.data() && t.data().saves === 1 && t.data().body === 'Hello', 'Clicking Save called save() through $wire with the typed body');
        t.ok(t.visible('#toast') && t.text('#toast').includes('version 1'), 'The "saved" event from PHP shows the toast with version 1');
        await t.type('#body', 'Hi');
        await t.click('#save');
        t.ok(t.$('#error') && t.data().saves === 1, 'A body under 5 characters is rejected and not counted');
      },
      try: [
        LAB.code`Add a Clear button that needs no PHP: <code>@click="$wire.body = ''"</code>. The counter drops to 0 instantly.`,
        LAB.code`Use the promise: <code>@click="$wire.save().then(() =&gt; $refs.body.focus())"</code>.`,
      ],
      real: LAB.code`
<p><code>$wire.entangle('open')</code> (or <code>x-model="$wire.open"</code>) keeps an Alpine value and a Livewire property in sync, which is handy for modals that PHP can also close. In Livewire 3 prefer reading <code>$wire.open</code> directly; use <code>entangle</code> only when Alpine needs its own copy.</p>
<pre><code>&lt;div x-data="{ open: $wire.entangle('showModal') }"&gt;</code></pre>
<p>Events can also target one component: <code>$this-&gt;dispatch('refresh')-&gt;to(Sidebar::class)</code>, received by a method marked <code>#[On('refresh')]</code>. Learn the Alpine plugins Livewire supports out of the box too: <code>x-collapse</code>, <code>x-intersect</code>, <code>x-trap</code> (for accessible modals) and <code>x-persist</code>.</p>`,
    },
  ],
});
