LAB.track({
  id: 'nextjs',
  title: 'Next.js',
  group: 'react',
  realTitle: 'In a real project',
  blurb: 'The React framework: file-based routing, server components, data fetching, server actions and route handlers.',
  lessons: [
    {
      id: 'nextjs-routing',
      title: 'Pages, layouts and file-based routing',
      kind: 'next',
      intro: LAB.code`
<p>In Next.js the <b>folders inside <code>app/</code> are your URLs</b>. A folder becomes a route segment, and a <code>page.jsx</code> file inside it makes that URL a page:</p>
<pre><code>app/page.jsx          →  /
app/about/page.jsx    →  /about
app/blog/page.jsx     →  /blog</code></pre>
<p>A <code>layout.jsx</code> wraps every page below it. The root layout (<code>app/layout.jsx</code>) is required and renders <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code>; whatever page matches the URL is passed in as <code>children</code>.</p>
<div class="flow"><span>GET /about</span><span>match app/about/page.jsx</span><span>render RootLayout</span><span>render AboutPage as its children</span><span>send to browser</span></div>
<p>All of these are <b>Server Components</b> by default: they run on the server, and only their HTML (plus a compact description of the tree) goes to the browser, with no JavaScript for them.</p>
<p><code>&lt;Link href="/about"&gt;</code> from <code>next/link</code> navigates <em>without</em> a full reload: the browser fetches only the new page's server output and React swaps it in, keeping the layout as it is.</p>
<div class="note">Watch the <b>What happened</b> tab: it shows the route match, every component rendered on the server, and how each navigation travelled. The address bar above the preview works too: type <code>/about</code> and press Enter.</div>`,
      steps: [
        LAB.code`<p>Open <code>app/about/page.jsx</code> and export a default component that returns an <code>&lt;h1&gt;About us&lt;/h1&gt;</code>.</p>`,
        LAB.code`<p>In <code>app/layout.jsx</code>, import <code>Link</code> from <code>next/link</code>.</p>`,
        LAB.code`<p>Fill the <code>&lt;nav&gt;</code> with two links: <code>&lt;Link href="/"&gt;Home&lt;/Link&gt;</code> and <code>&lt;Link href="/about"&gt;About&lt;/Link&gt;</code>.</p>`,
        LAB.code`<p>Run, click the links in the Preview, and read the What happened tab.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`// TODO: import Link from 'next/link'

export const metadata = { title: 'My site' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          {/* TODO: links to / and /about */}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Welcome home</h1>;
}
`,
        'app/about/page.jsx': LAB.code`// TODO: export default function AboutPage() { ... }
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = { title: 'My site' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Welcome home</h1>;
}
`,
        'app/about/page.jsx': LAB.code`export default function AboutPage() {
  return <h1>About us</h1>;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
`,
      },
      hints: [
        LAB.code`A page file needs a <b>default</b> export: <code>export default function AboutPage() { … }</code>`,
        LAB.code`<code>import Link from 'next/link';</code> (a default import, no braces).`,
        LAB.code`<code>&lt;Link href="/about"&gt;About&lt;/Link&gt;</code> renders an <code>&lt;a&gt;</code> that navigates on the client.`,
      ],
      tests: async (t) => {
        t.ok(t.text('h1') === 'Welcome home', 'The home page renders at /');
        const about = t.$$('nav a').find((a) => a.getAttribute('href') === '/about');
        t.ok(!!about, 'The layout has a link to /about');
        t.ok(t.$$('nav a').some((a) => a.getAttribute('href') === '/'), 'The layout has a link to /');
        if (about) {
          await t.click(about);
          t.ok(t.url() === '/about' && t.text('h1') === 'About us', 'Clicking About shows "About us" at /about');
          t.ok(t.traced('client-side navigation via <Link>'), 'The navigation was client-side (through <Link>), not a full page load');
          t.ok(t.$$('nav a').length >= 2, 'The layout (nav) is still there on /about');
        }
      },
      try: [
        LAB.code`Replace one <code>&lt;Link&gt;</code> with a plain <code>&lt;a href="/about"&gt;</code> and click it. What happened now says "full page load".`,
        LAB.code`Type <code>/nope</code> in the address bar. No folder matches, so Next renders its 404 page.`,
      ],
      real: LAB.code`
<pre><code>npx create-next-app@latest my-site
cd my-site
npm run dev        # http://localhost:3000</code></pre>
<p>Answer "Yes" to the App Router. Your files go in <code>app/</code> exactly as here (or <code>src/app/</code>). <code>app/layout.jsx</code> usually imports <code>./globals.css</code>; the lab loads every <code>.css</code> file automatically.</p>
<p>In the lab, <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code> become <code>&lt;div&gt;</code>s because the app is mounted inside the preview frame's page.</p>`,
    },
    {
      id: 'nextjs-server-client',
      title: 'Server vs Client Components',
      kind: 'next',
      intro: LAB.code`
<p>Every component in <code>app/</code> is a <b>Server Component</b> unless its file starts with <code>'use client'</code>. The two kinds run in different places, and that decides what they may do.</p>
<div class="flow"><span>request</span><span>server calls your components</span><span>RSC payload (a serialisable tree)</span><span>browser: HTML + React hydrates client parts</span></div>
<p>On a request the server <em>calls</em> each Server Component (they may be <code>async</code>) and turns the result into the <b>RSC payload</b>: a JSON-like tree of plain elements. When it meets a Client Component it does <b>not</b> run it. It writes a <em>reference</em> instead ("load <code>components/Counter.jsx</code>, render it with these props") and the props are serialised next to it:</p>
<pre><code>["h1", {}, "Server vs Client"]
["$ref:components/Counter.jsx", { "label": "Likes", "start": 3 }]</code></pre>
<p>In the browser React downloads the JS of the referenced files only, renders them and attaches their event handlers (<b>hydration</b>). Server Components ship no JavaScript at all: they ran once, on the server, and are gone.</p>
<p>That is why a Server Component cannot use <code>useState</code>, <code>useEffect</code> or <code>onClick</code>: there is no "later" for it, no re-render and no browser event can reach it. The lab gives you the same error as Next:</p>
<pre><code>You're importing a component that needs &#96;useState&#96;. This React Hook only works
in a Client Component. To fix, mark the file (or its parent) with the "use client" directive.</code></pre>
<p><code>'use client'</code> marks a <b>boundary</b>: that file and everything it imports run in the browser too. Props crossing the boundary must be serialisable (strings, numbers, arrays, plain objects, Dates, server actions) but not ordinary functions or class instances.</p>
<div class="note"><b>Interleaving</b>: a Client Component can receive Server Components as <code>children</code>. The server renders the children first and passes the finished result in as a "hole", so <code>&lt;Panel&gt;&lt;ServerNote /&gt;&lt;/Panel&gt;</code> keeps <code>ServerNote</code> on the server while <code>Panel</code> handles the clicks.</div>
<div class="warn">Keep <code>'use client'</code> as low in the tree as you can: put it on the small interactive leaf (a button, a toggle), not on the whole page.</div>`,
      steps: [
        LAB.code`<p>Press <b>Run</b> with the starter as it is. The page crashes with the "needs <code>useState</code>" error, because <code>components/Counter.jsx</code> uses state but is (by default) a Server Component.</p>`,
        LAB.code`<p>Add <code>'use client';</code> as the very first line of <code>components/Counter.jsx</code>. Run again: the button <code>#like</code> shows <code>Likes: 3</code>, where <code>3</code> came from the server as a prop.</p>`,
        LAB.code`<p>Rewrite <code>components/Panel.jsx</code> as a Client Component: <code>'use client'</code>, a state <code>open</code> that starts as <code>true</code>, a <code>&lt;button id="toggle"&gt;</code> that flips it, and <code>{open &amp;&amp; children}</code> below the button.</p>`,
        LAB.code`<p>Leave <code>components/ServerNote.jsx</code> without a directive. <code>app/page.jsx</code> already passes it as <code>children</code> of <code>&lt;Panel&gt;</code>.</p>`,
        LAB.code`<p>Run and open <b>What happened</b>: <code>ServerNote</code> is listed under "Server rendered", while <code>Counter</code> and <code>Panel</code> are "Client components sent as references".</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`export const metadata = { title: 'Server vs Client' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import Counter from '@/components/Counter';
import Panel from '@/components/Panel';
import ServerNote from '@/components/ServerNote';

// A Server Component: it may be async and read data directly.
export default async function HomePage() {
  const stats = { likes: 3 }; // imagine this came from a database

  return (
    <>
      <h1>Server vs Client</h1>
      <Counter label="Likes" start={stats.likes} />
      <Panel title="Details">
        <ServerNote />
      </Panel>
    </>
  );
}
`,
        'components/Counter.jsx': LAB.code`// TODO: this component uses state, so it must be a Client Component.
import { useState } from 'react';

export default function Counter({ label, start }) {
  const [count, setCount] = useState(start);
  return (
    <button id="like" onClick={() => setCount(count + 1)}>
      {label}: {count}
    </button>
  );
}
`,
        'components/Panel.jsx': LAB.code`// TODO: make this a Client Component with an open/close button (#toggle).
export default function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
`,
        'components/ServerNote.jsx': LAB.code`// No directive: a Server Component. It runs once, on the server.
export default function ServerNote() {
  const renderedAt = new Date().toISOString().slice(11, 19);
  return <p id="server-note">This note was rendered on the server at {renderedAt}. No JavaScript was sent for it.</p>;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
.panel { margin-top: 16px; padding: 12px; border: 1px solid #ddd; border-radius: 8px; }
button { padding: 6px 12px; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`export const metadata = { title: 'Server vs Client' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import Counter from '@/components/Counter';
import Panel from '@/components/Panel';
import ServerNote from '@/components/ServerNote';

// A Server Component: it may be async and read data directly.
export default async function HomePage() {
  const stats = { likes: 3 }; // imagine this came from a database

  return (
    <>
      <h1>Server vs Client</h1>
      <Counter label="Likes" start={stats.likes} />
      <Panel title="Details">
        <ServerNote />
      </Panel>
    </>
  );
}
`,
        'components/Counter.jsx': LAB.code`'use client';
import { useState } from 'react';

export default function Counter({ label, start }) {
  const [count, setCount] = useState(start);
  return (
    <button id="like" onClick={() => setCount(count + 1)}>
      {label}: {count}
    </button>
  );
}
`,
        'components/Panel.jsx': LAB.code`'use client';
import { useState } from 'react';

export default function Panel({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <h2>{title}</h2>
      <button id="toggle" onClick={() => setOpen(!open)}>
        {open ? 'Hide' : 'Show'}
      </button>
      {open && children}
    </section>
  );
}
`,
        'components/ServerNote.jsx': LAB.code`// No directive: a Server Component. It runs once, on the server.
export default function ServerNote() {
  const renderedAt = new Date().toISOString().slice(11, 19);
  return <p id="server-note">This note was rendered on the server at {renderedAt}. No JavaScript was sent for it.</p>;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
.panel { margin-top: 16px; padding: 12px; border: 1px solid #ddd; border-radius: 8px; }
button { padding: 6px 12px; }
`,
      },
      hints: [
        LAB.code`The directive is a plain string on the first line, before the imports: <code>'use client';</code>`,
        LAB.code`<code>Panel</code> needs <code>import { useState } from 'react';</code> and <code>const [open, setOpen] = useState(true);</code>`,
        LAB.code`Render <code>&lt;button id="toggle" onClick={() =&gt; setOpen(!open)}&gt;</code> and then <code>{open &amp;&amp; children}</code>.`,
        LAB.code`Do <b>not</b> import <code>ServerNote</code> inside <code>Panel.jsx</code>: anything imported by a client file becomes client code. Receiving it as <code>children</code> keeps it on the server.`,
      ],
      tests: async (t) => {
        t.ok(!t.traced(/Server error/) && t.exists('#like'), 'The page renders without a server error (Counter is a Client Component)');
        t.ok(t.text('#like') === 'Likes: 3', 'The counter starts at the value the server passed as a prop: "Likes: 3" (it shows "' + t.text('#like') + '")');
        if (t.exists('#like')) {
          await t.click('#like');
          t.ok(t.text('#like') === 'Likes: 4', 'Clicking #like increases the count in the browser (now "' + t.text('#like') + '")');
        }
        const refs = t.trace.find((l) => l.msg.startsWith('Client components sent as references'));
        t.ok(!!refs && refs.msg.includes('<Counter>') && refs.msg.includes('<Panel>'), 'Counter and Panel are sent to the browser as client component references');
        const server = t.trace.find((l) => l.msg.startsWith('Server rendered'));
        t.ok(!!server && server.msg.includes('ServerNote') && !(refs && refs.msg.includes('ServerNote')), 'ServerNote stays a Server Component (rendered on the server, passed into Panel as children)');
        if (t.exists('#toggle')) {
          await t.click('#toggle');
          const hidden = !t.exists('#server-note');
          await t.click('#toggle');
          t.ok(hidden && t.exists('#server-note'), 'The #toggle button hides and shows the server-rendered note');
        } else t.ok(false, 'Panel has a <button id="toggle">');
      },
      try: [
        LAB.code`In <code>app/page.jsx</code> (a Server Component) add <code>&lt;button onClick={() =&gt; alert('hi')}&gt;Hi&lt;/button&gt;</code>. The server refuses: "Event handlers cannot be passed to Client Component props". A click can never reach code that only ran on the server.`,
        LAB.code`In <code>app/page.jsx</code> pass a function to the counter: <code>&lt;Counter label="Likes" start={3} onLike={() =&gt; 1} /&gt;</code>. Read the error: functions are not serialisable, so they cannot cross the boundary.`,
        LAB.code`Move <code>import ServerNote</code> into <code>Panel.jsx</code> and render it there. What happened now lists it with the client components: it was pulled across the boundary.`,
      ],
      real: LAB.code`
<p>In a real app the bundler follows <code>'use client'</code>: each client file and its imports become a JS chunk for the browser, while Server Components stay in the server bundle (they can import database drivers or read secrets from <code>process.env</code> safely).</p>
<pre><code>npm i server-only
// lib/db.js
import 'server-only';   // build error if a client file imports this</code></pre>
<p>The RSC payload is real: open DevTools → Network on a <code>&lt;Link&gt;</code> click and you see a request with <code>RSC: 1</code> whose response is that serialised tree. On the first load Next also renders client components to HTML on the server (SSR), so the page is visible before hydration. In the lab everything renders inside the preview, but the rules and errors are the same.</p>`,
    },
    {
      id: 'nextjs-dynamic-routes',
      title: 'Dynamic routes, params and metadata',
      kind: 'next',
      startUrl: '/blog',
      intro: LAB.code`
<p>A folder name in square brackets is a <b>dynamic segment</b>: it matches any value, and the value is handed to the page as a param.</p>
<pre><code>app/blog/page.jsx            →  /blog
app/blog/[slug]/page.jsx     →  /blog/hello-next, /blog/anything …
app/shop/[...parts]/page.jsx →  /shop/a/b/c   (catch-all, parts = ['a','b','c'])</code></pre>
<div class="flow"><span>GET /blog/hello-next</span><span>match [slug]</span><span>params = { slug: 'hello-next' }</span><span>layouts → page</span><span>generateMetadata → &lt;title&gt;</span></div>
<p>The router compares the URL's parts with every route; static names win over <code>[slug]</code>, which wins over catch-alls. In Next 15 <code>params</code> and <code>searchParams</code> are <b>Promises</b>, so the page awaits them:</p>
<pre><code>export default async function PostPage({ params }) {
  const { slug } = await params;
  …
}</code></pre>
<p>Why a Promise? Reading the URL is what makes a page <em>dynamic</em>. By awaiting, the page says exactly where it depends on the request, and Next can prepare everything above it before the URL is known.</p>
<p><code>searchParams</code> holds the query string: <code>/blog?page=2</code> gives <code>{ page: '2' }</code>. Values are always <b>strings</b> (or arrays when a key repeats), so convert them yourself.</p>
<p><b>Metadata</b>: a static <code>export const metadata</code> or a function <code>export async function generateMetadata({ params })</code> sets the document title. Layouts can define a <code>title.template</code> such as <code>'%s | My blog'</code> that page titles are slotted into.</p>
<p><b>Unknown slugs</b>: call <code>notFound()</code> from <code>next/navigation</code>. It throws a special signal; Next stops rendering the page, looks for the nearest <code>not-found.jsx</code> above it and renders that with HTTP status <b>404</b>.</p>
<div class="warn"><code>generateMetadata</code> runs for the 404 case too. Guard against a missing post there (<code>post ? post.title : 'Not found'</code>), otherwise it crashes on <code>undefined.title</code>.</div>`,
      steps: [
        LAB.code`<p>In <code>app/blog/page.jsx</code>, read the page number: <code>const { page = '1' } = await searchParams;</code> and <code>const n = Number(page) || 1;</code>. Show only <code>posts.slice((n - 1) * 2, n * 2)</code> in <code>&lt;ul id="posts"&gt;</code>.</p>`,
        LAB.code`<p>Below the list, if there are more posts, render <code>&lt;Link id="next" href={'/blog?page=' + (n + 1)}&gt;Next page&lt;/Link&gt;</code>.</p>`,
        LAB.code`<p>In <code>app/blog/[slug]/page.jsx</code>, export an async default component that does <code>const { slug } = await params;</code>, finds the post with <code>getPost(slug)</code>, calls <code>notFound()</code> if there is none, and otherwise renders <code>&lt;h1&gt;{post.title}&lt;/h1&gt;</code> and <code>&lt;p&gt;{post.body}&lt;/p&gt;</code>.</p>`,
        LAB.code`<p>In the same file export <code>generateMetadata({ params })</code> returning <code>{ title: post ? post.title : 'Not found' }</code>. The root layout's template turns it into "Hello, Next.js | My blog".</p>`,
        LAB.code`<p>In <code>app/blog/[slug]/not-found.jsx</code> export a component rendering <code>&lt;h1&gt;Post not found&lt;/h1&gt;</code> and a <code>&lt;Link href="/blog"&gt;</code> back. Try <code>/blog/nope</code> in the address bar.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = {
  title: { template: '%s | My blog', default: 'My blog' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/blog">Blog</Link></nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/blog/page.jsx': LAB.code`import Link from 'next/link';
import { posts } from '@/lib/posts';

export const metadata = { title: 'All posts' };

export default async function BlogPage({ searchParams }) {
  // TODO: read ?page= from searchParams and show 2 posts per page
  const shown = posts;

  return (
    <>
      <h1>Blog</h1>
      <ul id="posts">
        {shown.map((p) => (
          <li key={p.slug}><Link href={'/blog/' + p.slug}>{p.title}</Link></li>
        ))}
      </ul>
      {/* TODO: <Link id="next"> to the next page */}
    </>
  );
}
`,
        'app/blog/[slug]/page.jsx': LAB.code`import { notFound } from 'next/navigation';
import { getPost } from '@/lib/posts';

// TODO: export async function generateMetadata({ params }) { ... }

// TODO: export default async function PostPage({ params }) { ... }
`,
        'app/blog/[slug]/not-found.jsx': LAB.code`// TODO: export default function NotFound() { ... }
`,
        'lib/posts.js': LAB.code`export const posts = [
  { slug: 'hello-next', title: 'Hello, Next.js', body: 'Folders are routes, files are UI.' },
  { slug: 'server-components', title: 'Server Components', body: 'They run on the server and ship no JS.' },
  { slug: 'dynamic-routes', title: 'Dynamic routes', body: 'A [slug] folder matches any value.' },
  { slug: 'metadata', title: 'Metadata', body: 'generateMetadata sets the title per page.' },
];

export function getPost(slug) {
  return posts.find((p) => p.slug === slug);
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { padding-bottom: 12px; border-bottom: 1px solid #ddd; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = {
  title: { template: '%s | My blog', default: 'My blog' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/blog">Blog</Link></nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/blog/page.jsx': LAB.code`import Link from 'next/link';
import { posts } from '@/lib/posts';

export const metadata = { title: 'All posts' };

const PER_PAGE = 2;

export default async function BlogPage({ searchParams }) {
  const { page = '1' } = await searchParams;
  const n = Number(page) || 1;
  const shown = posts.slice((n - 1) * PER_PAGE, n * PER_PAGE);
  const hasMore = n * PER_PAGE < posts.length;

  return (
    <>
      <h1>Blog</h1>
      <ul id="posts">
        {shown.map((p) => (
          <li key={p.slug}><Link href={'/blog/' + p.slug}>{p.title}</Link></li>
        ))}
      </ul>
      {hasMore && <Link id="next" href={'/blog?page=' + (n + 1)}>Next page</Link>}
    </>
  );
}
`,
        'app/blog/[slug]/page.jsx': LAB.code`import { notFound } from 'next/navigation';
import { getPost } from '@/lib/posts';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  return { title: post ? post.title : 'Not found' };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}
`,
        'app/blog/[slug]/not-found.jsx': LAB.code`import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>Post not found</h1>
      <Link href="/blog">Back to the blog</Link>
    </>
  );
}
`,
        'lib/posts.js': LAB.code`export const posts = [
  { slug: 'hello-next', title: 'Hello, Next.js', body: 'Folders are routes, files are UI.' },
  { slug: 'server-components', title: 'Server Components', body: 'They run on the server and ship no JS.' },
  { slug: 'dynamic-routes', title: 'Dynamic routes', body: 'A [slug] folder matches any value.' },
  { slug: 'metadata', title: 'Metadata', body: 'generateMetadata sets the title per page.' },
];

export function getPost(slug) {
  return posts.find((p) => p.slug === slug);
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { padding-bottom: 12px; border-bottom: 1px solid #ddd; }
`,
      },
      hints: [
        LAB.code`Both <code>params</code> and <code>searchParams</code> must be awaited: <code>const { slug } = await params;</code>`,
        LAB.code`<code>notFound()</code> throws, so code after <code>if (!post) notFound();</code> only runs when the post exists.`,
        LAB.code`<code>generateMetadata</code> is a <b>named</b> export next to the default one, and it receives the same <code>{ params }</code>.`,
        LAB.code`The pager: <code>const hasMore = n * 2 &lt; posts.length;</code> then <code>{hasMore &amp;&amp; &lt;Link id="next" href={'/blog?page=' + (n + 1)}&gt;Next page&lt;/Link&gt;}</code>`,
      ],
      tests: async (t) => {
        await t.go('/blog');
        t.ok(t.count('#posts li') === 2 && t.text('#posts').includes('Hello, Next.js'), '/blog shows the first 2 posts (it shows ' + t.count('#posts li') + ')');
        const next = t.$('#next');
        t.ok(!!next && next.getAttribute('href') === '/blog?page=2', 'Page 1 has a #next link to /blog?page=2');
        await t.go('/blog?page=2');
        t.ok(t.text('#posts').includes('Dynamic routes') && !t.text('#posts').includes('Hello, Next.js'), '/blog?page=2 shows posts 3 and 4 (searchParams.page is read)');
        await t.go('/blog');
        const link = t.$('#posts a[href="/blog/hello-next"]');
        if (link) await t.click(link);
        t.ok(t.url() === '/blog/hello-next' && t.text('h1') === 'Hello, Next.js' && t.traced('with params {"slug":"hello-next"}'), 'Clicking a post opens /blog/hello-next, matched by [slug] with params { slug: "hello-next" }');
        t.ok(t.doc.title === 'Hello, Next.js | My blog', 'generateMetadata sets the title "Hello, Next.js | My blog" (it is "' + t.doc.title + '")');
        await t.go('/blog/nope');
        t.ok(t.text('h1') === 'Post not found' && t.traced('rendering app/blog/[slug]/not-found.jsx with status 404'), 'An unknown slug calls notFound() and renders app/blog/[slug]/not-found.jsx (404)');
      },
      try: [
        LAB.code`Type <code>/blog?page=abc</code> in the address bar. <code>Number('abc')</code> is <code>NaN</code>, so <code>|| 1</code> falls back to page 1. Remove the fallback and see an empty list.`,
        LAB.code`Delete <code>not-found.jsx</code> and visit <code>/blog/nope</code>: without a boundary, Next shows its default 404 page.`,
        LAB.code`Forget the <code>await</code>: write <code>const { slug } = params;</code>. It still works in the lab and in Next 15, which keep synchronous access for migration (Next 15 prints a warning). Next 16 removes it, so always <code>await</code>.`,
      ],
      real: LAB.code`
<p>Same folders in a real app: <code>app/blog/[slug]/page.jsx</code>. For a blog you would also add</p>
<pre><code>export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}</code></pre>
<p>so <code>next build</code> pre-renders every known post to static HTML; slugs that are not in the list are rendered on demand (or 404 with <code>export const dynamicParams = false</code>). Reading <code>searchParams</code> makes the page dynamic: it is rendered on each request instead of at build time.</p>
<p>Metadata becomes real <code>&lt;title&gt;</code> and <code>&lt;meta&gt;</code> tags in the HTML <code>&lt;head&gt;</code>, which is what search engines and link previews read. With TypeScript the props are typed as <code>{ params: Promise&lt;{ slug: string }&gt; }</code>.</p>`,
    },
    {
      id: 'nextjs-data-fetching',
      title: 'Data fetching in Server Components',
      kind: 'next',
      intro: LAB.code`
<p>In plain React you fetch data in the browser: render an empty component, run <code>useEffect</code>, call an API, set state, render again. In the App Router a Server Component can simply be <code>async</code> and <b>await its data while it renders</b>:</p>
<pre><code>export default async function DashboardPage() {
  const posts = await getPosts();      // runs on the server
  return &lt;ul&gt;{posts.map(…)}&lt;/ul&gt;;
}</code></pre>
<p>No loading state, no API route, no waterfall from the browser: the component is called on the server, the server waits for the Promise, and the <b>finished HTML</b> is sent. The database code (and any secrets it uses) never reaches the browser.</p>
<div class="flow"><span>GET /dashboard</span><span>render layout</span><span>await getPosts() + getAuthors()</span><span>render page with data</span><span>send</span></div>
<p><b>Sequential vs parallel.</b> Each <code>await</code> pauses the function. Two awaits in a row cost the sum of both delays, even when the second query does not need the first:</p>
<pre><code>const posts = await getPosts();      // 500 ms
const authors = await getAuthors();  // + 500 ms  = 1 s
// start both, then wait for both: ≈ 500 ms
const [posts, authors] = await Promise.all([getPosts(), getAuthors()]);</code></pre>
<p><b>Streaming.</b> While the page waits, the user sees nothing… unless the segment has a <code>loading.jsx</code>. Next wraps the page in <code>&lt;Suspense fallback={&lt;Loading /&gt;}&gt;</code>: the server sends the layout plus the fallback <em>immediately</em>, keeps the connection open, and streams the real page in when its data arrives. Layouts stay interactive the whole time.</p>
<div class="note">The lab's <code>lib/db.js</code> is an in-memory "database" with an artificial 500 ms delay per query. Its <code>console.log</code> lines show up in the Console tab marked as <b>server</b> output. Watch What happened: it prints how long each async component took.</div>`,
      steps: [
        LAB.code`<p>Run the starter and click <b>Dashboard</b>. It works, but What happened shows <code>DashboardPage (…), async, ~1000 ms</code>: the two queries run one after the other.</p>`,
        LAB.code`<p>In <code>app/dashboard/page.jsx</code>, replace the two awaits with one: <code>const [posts, authors] = await Promise.all([getPosts(), getAuthors()]);</code>. Run again: about 500 ms.</p>`,
        LAB.code`<p>In <code>app/dashboard/loading.jsx</code>, return <code>&lt;p id="loading"&gt;Loading dashboard…&lt;/p&gt;</code> instead of <code>null</code>.</p>`,
        LAB.code`<p>Run, go Home, then click <b>Dashboard</b>: the fallback appears at once and is replaced by the lists (<code>#posts</code>, <code>#authors</code>) when the data arrives.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = { title: 'Data fetching' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/dashboard">Dashboard</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Home</h1>;
}
`,
        'app/dashboard/page.jsx': LAB.code`import { getPosts, getAuthors } from '@/lib/db';

export default async function DashboardPage() {
  // TODO: these two queries do not depend on each other. Run them in parallel.
  const posts = await getPosts();
  const authors = await getAuthors();

  return (
    <>
      <h1>Dashboard</h1>
      <h2>Posts</h2>
      <ul id="posts">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      <h2>Authors</h2>
      <ul id="authors">
        {authors.map((a) => <li key={a.id}>{a.name}</li>)}
      </ul>
    </>
  );
}
`,
        'app/dashboard/loading.jsx': LAB.code`export default function Loading() {
  // TODO: return <p id="loading">Loading dashboard…</p>
  return null;
}
`,
        'lib/db.js': LAB.code`// A pretend database: data lives in memory, every query takes 500 ms.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const posts = [
  { id: 1, title: 'Hello, Next.js', authorId: 1 },
  { id: 2, title: 'Async components', authorId: 2 },
  { id: 3, title: 'Streaming with loading.jsx', authorId: 1 },
];
const authors = [
  { id: 1, name: 'Ana' },
  { id: 2, name: 'Bo' },
  { id: 3, name: 'Cleo' },
];

export async function getPosts() {
  console.log('db: SELECT * FROM posts');
  await wait(500);
  return posts;
}

export async function getAuthors() {
  console.log('db: SELECT * FROM authors');
  await wait(500);
  return authors;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
#loading { color: #888; font-style: italic; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = { title: 'Data fetching' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/dashboard">Dashboard</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Home</h1>;
}
`,
        'app/dashboard/page.jsx': LAB.code`import { getPosts, getAuthors } from '@/lib/db';

export default async function DashboardPage() {
  // Start both queries, then wait for both: total time = the slowest one.
  const [posts, authors] = await Promise.all([getPosts(), getAuthors()]);

  return (
    <>
      <h1>Dashboard</h1>
      <h2>Posts</h2>
      <ul id="posts">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      <h2>Authors</h2>
      <ul id="authors">
        {authors.map((a) => <li key={a.id}>{a.name}</li>)}
      </ul>
    </>
  );
}
`,
        'app/dashboard/loading.jsx': LAB.code`export default function Loading() {
  return <p id="loading">Loading dashboard…</p>;
}
`,
        'lib/db.js': LAB.code`// A pretend database: data lives in memory, every query takes 500 ms.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const posts = [
  { id: 1, title: 'Hello, Next.js', authorId: 1 },
  { id: 2, title: 'Async components', authorId: 2 },
  { id: 3, title: 'Streaming with loading.jsx', authorId: 1 },
];
const authors = [
  { id: 1, name: 'Ana' },
  { id: 2, name: 'Bo' },
  { id: 3, name: 'Cleo' },
];

export async function getPosts() {
  console.log('db: SELECT * FROM posts');
  await wait(500);
  return posts;
}

export async function getAuthors() {
  console.log('db: SELECT * FROM authors');
  await wait(500);
  return authors;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
#loading { color: #888; font-style: italic; }
`,
      },
      hints: [
        LAB.code`Call both functions <b>without</b> <code>await</code> first: <code>getPosts()</code> returns a Promise immediately and the query starts.`,
        LAB.code`<code>Promise.all([a, b])</code> resolves to an array <code>[resultA, resultB]</code>; destructure it: <code>const [posts, authors] = await Promise.all([getPosts(), getAuthors()]);</code>`,
        LAB.code`<code>loading.jsx</code> is a normal component with a default export. It must be in the same folder as the page it covers (<code>app/dashboard/</code>).`,
      ],
      tests: async (t) => {
        const link = t.$('nav a[href="/dashboard"]');
        t.ok(!!link, 'The layout links to /dashboard');
        if (!link) return;
        const nav = t.click(link);
        const sawLoading = await t.waitFor(() => t.exists('#loading') && !t.exists('#posts'), 900);
        await nav;
        t.ok(sawLoading, 'While the data loads, loading.jsx shows #loading at once');
        t.ok(t.count('#posts li') === 3 && t.count('#authors li') === 3 && !t.exists('#loading'), 'When the data arrives the page replaces the fallback with 3 posts and 3 authors');
        t.ok(t.traced('Streaming: app/dashboard/loading.jsx'), 'The page streamed: What happened reports app/dashboard/loading.jsx as the instant fallback');
        const times = t.trace.map((l) => /page\.jsx\)?, async, (\d+) ms/.exec(l.msg)).filter(Boolean);
        const ms = times.length ? Number(times[times.length - 1][1]) : NaN;
        t.ok(ms < 850, 'The two queries run in parallel: DashboardPage took about 500 ms, not 1000 (it took ' + ms + ' ms)');
      },
      try: [
        LAB.code`Put the two sequential awaits back and compare the timings in What happened (about 1000 ms instead of 500).`,
        LAB.code`Move the authors list into its own async component <code>&lt;Authors /&gt;</code> that calls <code>getAuthors()</code> itself. Components can fetch their own data; no prop drilling.`,
        LAB.code`Delete the contents of <code>loading.jsx</code> (return <code>null</code>) and click Dashboard: the old page stays on screen until the new one is complete.`,
      ],
      real: LAB.code`
<p>In a real project <code>lib/db.js</code> would use an ORM such as <b>Prisma</b> (<code>prisma.post.findMany()</code>) or <b>Drizzle</b> (<code>db.select().from(posts)</code>), or <code>fetch()</code> to an external API. Those calls are made from Server Components directly; there is no need for your own API in between.</p>
<p><b>Caching in Next 15</b>: <code>fetch()</code> results and pages that read request data are <em>not</em> cached by default (Next 14 cached them). Opt in with <code>fetch(url, { cache: 'force-cache' })</code>, <code>export const revalidate = 60</code> on a page, or <code>'use cache'</code> (newer versions). Pages that use no request data are pre-rendered at build time.</p>
<p>For finer streaming wrap slow parts yourself: <code>&lt;Suspense fallback={&lt;Spinner /&gt;}&gt;&lt;SlowWidget /&gt;&lt;/Suspense&gt;</code>. The lab shows the fallback per segment via <code>loading.jsx</code>; real Next streams each Suspense boundary independently over one HTTP response.</p>`,
    },
    {
      id: 'nextjs-server-actions',
      title: 'Server Actions and forms',
      kind: 'next',
      intro: LAB.code`
<p>A <b>Server Action</b> is an async function marked <code>'use server'</code> that the browser can call. You pass it to a form, and Next does the plumbing:</p>
<pre><code>// app/actions.js
'use server';
export async function addQuick(formData) {
  await addPost(formData.get('title'));
  revalidatePath('/');
}
// app/page.jsx
&lt;form action={addQuick}&gt;&lt;input name="title" /&gt;&lt;button&gt;Add&lt;/button&gt;&lt;/form&gt;</code></pre>
<p>What really happens: at build time the function gets an <b>action id</b>. The form in the browser only holds that id, never the code. On submit React collects the fields into <code>FormData</code> and sends <code>POST /current-page</code> with header <code>Next-Action: &lt;id&gt;</code>. The server finds the function by id, runs it, and answers.</p>
<div class="flow"><span>submit</span><span>POST + action id + FormData</span><span>server runs addQuick()</span><span>revalidatePath('/')</span><span>fresh RSC tree in the same response</span></div>
<p><b>Revalidation.</b> The page on screen is a snapshot that the server rendered earlier. Changing the database does not change that snapshot! <code>revalidatePath('/')</code> tells Next "the data behind <code>/</code> changed": it drops the cached version and sends the re-rendered tree back with the action's response, so the list updates without a reload. Without it the trace says <i>"the page on screen keeps showing the old server-rendered data"</i>.</p>
<p><code>redirect('/')</code> after a create sends the browser to another page (it throws a signal, so put it last).</p>
<p><b>Validation and pending state</b> need the browser, so they live in a Client Component:</p>
<ul>
<li><code>const [state, formAction] = useActionState(createPost, { error: null })</code>: the action now receives <code>(prevState, formData)</code>, and whatever it returns becomes the new <code>state</code> (e.g. <code>{ error: 'Too short' }</code>).</li>
<li><code>useFormStatus()</code> (from <code>react-dom</code>) gives <code>pending</code> to a component <em>inside</em> the form, perfect for disabling the submit button.</li>
</ul>
<div class="warn">Never trust the form: validate on the server, inside the action. Anyone can POST to it, with any values.</div>`,
      steps: [
        LAB.code`<p>In <code>app/actions.js</code> (it starts with <code>'use server'</code>), finish <code>addQuick(formData)</code>: read <code>formData.get('title')</code>, <code>await addPost(title)</code>, then <code>revalidatePath('/')</code>.</p>`,
        LAB.code`<p>In <code>app/page.jsx</code>, set <code>action={addQuick}</code> on the quick form. Run and add a post with <code>#quick-title</code> / <code>#quick-save</code>: it appears in <code>#posts</code>.</p>`,
        LAB.code`<p>Finish <code>createPost(prevState, formData)</code>: trim the title; if it is shorter than 3 characters <code>return { error: 'Title must be at least 3 characters.' }</code>. Otherwise <code>await addPost(title)</code>, <code>revalidatePath('/')</code> and <code>redirect('/')</code>.</p>`,
        LAB.code`<p>In <code>components/PostForm.jsx</code> call <code>useActionState(createPost, { error: null })</code>, use the returned <code>formAction</code> as the form's <code>action</code>, and show <code>state.error</code> in <code>&lt;p id="error"&gt;</code> when there is one.</p>`,
        LAB.code`<p>In <code>SubmitButton</code>, read <code>const { pending } = useFormStatus();</code> and render <code>&lt;button id="save" disabled={pending}&gt;{pending ? 'Saving…' : 'Save'}&lt;/button&gt;</code>.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = { title: 'Server Actions' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Posts</Link>
          <Link href="/new">New post</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import { getPosts } from '@/lib/db';
import { addQuick } from '@/app/actions';

export default async function HomePage() {
  const posts = await getPosts();
  return (
    <>
      <h1>Posts</h1>
      <ul id="posts">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      {/* TODO: action={addQuick} */}
      <form className="quick">
        <input id="quick-title" name="title" placeholder="Quick add" />
        <button id="quick-save">Add</button>
      </form>
    </>
  );
}
`,
        'app/new/page.jsx': LAB.code`import PostForm from '@/components/PostForm';

export default function NewPostPage() {
  return (
    <>
      <h1>New post</h1>
      <PostForm />
    </>
  );
}
`,
        'app/actions.js': LAB.code`'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { addPost } from '@/lib/db';

export async function addQuick(formData) {
  // TODO: read the title, add the post, revalidate '/'
}

export async function createPost(prevState, formData) {
  // TODO: validate (min 3 chars) → return { error }, else add, revalidate '/', redirect('/')
  return prevState;
}
`,
        'components/PostForm.jsx': LAB.code`'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createPost } from '@/app/actions';

function SubmitButton() {
  // TODO: useFormStatus() → disable while pending
  return <button id="save" type="submit">Save</button>;
}

export default function PostForm() {
  // TODO: const [state, formAction] = useActionState(createPost, { error: null });
  return (
    <form>
      <input id="title" name="title" placeholder="Title" />
      {/* TODO: <p id="error"> */}
      <SubmitButton />
    </form>
  );
}
`,
        'lib/db.js': LAB.code`const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const posts = [
  { id: 1, title: 'First post' },
  { id: 2, title: 'Second post' },
];
let nextId = 3;

export async function getPosts() {
  return posts;
}

export async function addPost(title) {
  await wait(300); // a slow INSERT
  const post = { id: nextId++, title };
  posts.push(post);
  console.log('db: INSERT post', post);
  return post;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
form { display: flex; gap: 8px; align-items: center; margin-top: 12px; }
#error { color: #b42318; margin: 0; }
button:disabled { opacity: .5; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';

export const metadata = { title: 'Server Actions' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Posts</Link>
          <Link href="/new">New post</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import { getPosts } from '@/lib/db';
import { addQuick } from '@/app/actions';

export default async function HomePage() {
  const posts = await getPosts();
  return (
    <>
      <h1>Posts</h1>
      <ul id="posts">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      <form className="quick" action={addQuick}>
        <input id="quick-title" name="title" placeholder="Quick add" />
        <button id="quick-save">Add</button>
      </form>
    </>
  );
}
`,
        'app/new/page.jsx': LAB.code`import PostForm from '@/components/PostForm';

export default function NewPostPage() {
  return (
    <>
      <h1>New post</h1>
      <PostForm />
    </>
  );
}
`,
        'app/actions.js': LAB.code`'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { addPost } from '@/lib/db';

export async function addQuick(formData) {
  const title = String(formData.get('title') || '').trim();
  if (!title) return;
  await addPost(title);
  revalidatePath('/');
}

export async function createPost(prevState, formData) {
  const title = String(formData.get('title') || '').trim();
  if (title.length < 3) {
    return { error: 'Title must be at least 3 characters.' };
  }
  await addPost(title);
  revalidatePath('/');
  redirect('/');
}
`,
        'components/PostForm.jsx': LAB.code`'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createPost } from '@/app/actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button id="save" type="submit" disabled={pending}>
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export default function PostForm() {
  const [state, formAction] = useActionState(createPost, { error: null });
  return (
    <form action={formAction}>
      <input id="title" name="title" placeholder="Title" />
      {state?.error && <p id="error">{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
`,
        'lib/db.js': LAB.code`const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const posts = [
  { id: 1, title: 'First post' },
  { id: 2, title: 'Second post' },
];
let nextId = 3;

export async function getPosts() {
  return posts;
}

export async function addPost(title) {
  await wait(300); // a slow INSERT
  const post = { id: nextId++, title };
  posts.push(post);
  console.log('db: INSERT post', post);
  return post;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
form { display: flex; gap: 8px; align-items: center; margin-top: 12px; }
#error { color: #b42318; margin: 0; }
button:disabled { opacity: .5; }
`,
      },
      hints: [
        LAB.code`<code>formData.get('title')</code> reads the field whose <b>name</b> is <code>title</code> (not its id).`,
        LAB.code`With <code>useActionState</code> the action's <b>first</b> argument is the previous state and the second is the <code>FormData</code>.`,
        LAB.code`<code>redirect()</code> throws to stop the action, so call it last, after <code>revalidatePath</code>.`,
        LAB.code`<code>useFormStatus</code> only works in a component rendered <em>inside</em> the <code>&lt;form&gt;</code>, which is why the button is its own component.`,
      ],
      tests: async (t) => {
        if (!t.exists('#quick-title')) { t.ok(false, 'The home page has the quick form (#quick-title)'); return; }
        await t.type('#quick-title', 'Quick one');
        await t.click('#quick-save');
        t.ok(t.traced('server action addQuick()'), 'Submitting the quick form POSTs to the addQuick() server action');
        t.ok(t.text('#posts').includes('Quick one') && t.traced("revalidatePath('/')"), 'After addQuick(), revalidatePath(\'/\') refreshes the list and "Quick one" is shown');
        await t.go('/new');
        if (!t.exists('#title') || !t.exists('#save')) { t.ok(false, '/new has #title and #save'); return; }
        await t.type('#title', 'Hi');
        await t.click('#save');
        t.ok(t.url() === '/new' && t.text('#error').includes('3 characters'), 'A too short title stays on /new and shows the error from the action in #error');
        await t.type('#title', 'A real post');
        const saving = t.click('#save');
        const sawPending = await t.waitFor(() => { const b = t.$('#save'); return b && b.disabled; }, 1500);
        await saving;
        t.ok(sawPending, 'While the action runs, useFormStatus disables #save');
        t.ok(t.url() === '/' && t.text('#posts').includes('A real post') && t.traced("redirect('/') from createPost()"), 'A valid post is saved and createPost() redirects to / where it is listed');
      },
      try: [
        LAB.code`Remove <code>revalidatePath('/')</code> from <code>addQuick</code> and add a post: What happened says the page keeps the old data and the list does not change. Reload (address bar) and it appears: the database did change.`,
        LAB.code`Submit an empty quick form. The server still receives the POST; the <code>if (!title) return;</code> guard is what protects you, not the browser.`,
        LAB.code`Return <code>{ error: null, saved: title }</code> instead of redirecting and show "Saved!" in the form: the action's return value is the new <code>state</code>.`,
      ],
      real: LAB.code`
<p>Same files in a real app: actions in <code>app/actions.js</code> (or inline: <code>async function save(formData) { 'use server'; … }</code> inside a Server Component). Forms with server actions work <b>before JavaScript loads</b> (progressive enhancement): the browser posts the form natively and Next answers with the new page.</p>
<p>Validate with a schema library such as <b>Zod</b> (<code>schema.safeParse(Object.fromEntries(formData))</code>) and check the user's session inside every action: an action is a public POST endpoint.</p>
<p>In Next 15 dynamic pages are not cached on the client (<code>staleTimes.dynamic = 0</code>), but statically rendered pages and <code>fetch</code> results with <code>force-cache</code> are; <code>revalidatePath</code> / <code>revalidateTag</code> is how you purge them. In the lab every navigation re-renders, so only the action's own refresh depends on it.</p>`,
    },
    {
      id: 'nextjs-route-handlers',
      title: 'Route handlers (API endpoints)',
      kind: 'next',
      intro: LAB.code`
<p>A <code>route.js</code> file turns a folder into an <b>HTTP endpoint</b> instead of a page. Export one function per HTTP method; each receives a standard Web <code>Request</code> and must return a <code>Response</code>:</p>
<pre><code>// app/api/posts/route.js   →  /api/posts
export async function GET(request) {
  const q = request.nextUrl.searchParams.get('q');
  return Response.json(findPosts(q));
}
export async function POST(request) {
  const data = await request.json();
  return NextResponse.json(addPost(data.title), { status: 201 });
}</code></pre>
<div class="flow"><span>fetch('/api/posts', POST)</span><span>match app/api/posts/route.js</span><span>call POST(request)</span><span>Response 201 JSON</span></div>
<p>There is no React here: no layouts, no rendering. Next matches the URL exactly as for pages (so <code>app/api/posts/[id]/route.js</code> receives <code>{ params }</code> as second argument), calls the method's function and streams back whatever <code>Response</code> you build. A missing method answers <b>405 Method Not Allowed</b>. A folder cannot have both <code>page.jsx</code> and <code>route.js</code>.</p>
<p><code>request.json()</code> parses the body; <code>request.nextUrl</code> is a <code>URL</code> with the query string; <code>NextResponse.json(data, { status })</code> (from <code>next/server</code>) is <code>Response.json</code> with Next helpers on top.</p>
<p><b>Route handler or Server Action?</b></p>
<ul>
<li>Your <em>own</em> UI changes data → a <b>Server Action</b>: less code, typed arguments, revalidation built in.</li>
<li>Something <em>else</em> calls you: a mobile app, a webhook (Stripe, GitHub), another service, a public JSON API or file download → a <b>route handler</b>: a stable URL and full control over status codes and headers.</li>
</ul>
<div class="note">Here a Client Component calls the API with <code>fetch</code> in <code>useEffect</code>, the classic browser-side pattern. Every request shows up in What happened with its status. You can also open <code>/api/posts</code> in the address bar to see the raw JSON.</div>`,
      steps: [
        LAB.code`<p>In <code>app/api/posts/route.js</code> write <code>GET(request)</code>: read <code>request.nextUrl.searchParams.get('q')</code>, filter <code>getPosts()</code> by title (case-insensitive) when <code>q</code> is set, and <code>return Response.json(list)</code>.</p>`,
        LAB.code`<p>In the same file write <code>POST(request)</code>: <code>const data = await request.json();</code>. If <code>data.title</code> is missing or shorter than 3 characters return <code>NextResponse.json({ error: 'Title is too short' }, { status: 422 })</code>; otherwise <code>addPost(data.title)</code> and return it with status <code>201</code>.</p>`,
        LAB.code`<p>In <code>app/api/posts/[id]/route.js</code> write <code>GET(request, { params })</code>: <code>const { id } = await params;</code>, find the post with <code>getPost(Number(id))</code>, return it, or <code>{ error: 'Not found' }</code> with status <code>404</code>.</p>`,
        LAB.code`<p>In <code>components/PostsClient.jsx</code>, finish <code>add(e)</code>: <code>fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) })</code>; if <code>res.ok</code>, clear the input and call <code>load()</code> again.</p>`,
        LAB.code`<p>Run, add a post with <code>#new-title</code> / <code>#add</code>, then type <code>/api/posts?q=next</code> in the address bar.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`export const metadata = { title: 'Route handlers' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import PostsClient from '@/components/PostsClient';

export default function HomePage() {
  return (
    <>
      <h1>Posts (loaded from /api/posts)</h1>
      <PostsClient />
    </>
  );
}
`,
        'app/api/posts/route.js': LAB.code`import { NextResponse } from 'next/server';
import { getPosts, addPost } from '@/lib/db';

// TODO: export async function GET(request) { ... }

// TODO: export async function POST(request) { ... }
`,
        'app/api/posts/[id]/route.js': LAB.code`import { NextResponse } from 'next/server';
import { getPost } from '@/lib/db';

// TODO: export async function GET(request, { params }) { ... }
`,
        'components/PostsClient.jsx': LAB.code`'use client';
import { useEffect, useState } from 'react';

export default function PostsClient() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');

  async function load() {
    const res = await fetch('/api/posts');
    if (res.ok) setPosts(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    // TODO: POST { title } as JSON to /api/posts, then reload the list
  }

  return (
    <>
      <ul id="list">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      <form onSubmit={add}>
        <input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <button id="add">Add</button>
      </form>
    </>
  );
}
`,
        'lib/db.js': LAB.code`const posts = [
  { id: 1, title: 'Getting started with Next.js' },
  { id: 2, title: 'Route handlers explained' },
];
let nextId = 3;

export function getPosts() {
  return posts;
}

export function getPost(id) {
  return posts.find((p) => p.id === id);
}

export function addPost(title) {
  const post = { id: nextId++, title };
  posts.push(post);
  return post;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
form { display: flex; gap: 8px; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`export const metadata = { title: 'Route handlers' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import PostsClient from '@/components/PostsClient';

export default function HomePage() {
  return (
    <>
      <h1>Posts (loaded from /api/posts)</h1>
      <PostsClient />
    </>
  );
}
`,
        'app/api/posts/route.js': LAB.code`import { NextResponse } from 'next/server';
import { getPosts, addPost } from '@/lib/db';

export async function GET(request) {
  const q = (request.nextUrl.searchParams.get('q') || '').toLowerCase();
  const list = q ? getPosts().filter((p) => p.title.toLowerCase().includes(q)) : getPosts();
  return Response.json(list);
}

export async function POST(request) {
  const data = await request.json();
  const title = String(data.title || '').trim();
  if (title.length < 3) {
    return NextResponse.json({ error: 'Title is too short' }, { status: 422 });
  }
  const post = addPost(title);
  return NextResponse.json(post, { status: 201 });
}
`,
        'app/api/posts/[id]/route.js': LAB.code`import { NextResponse } from 'next/server';
import { getPost } from '@/lib/db';

export async function GET(request, { params }) {
  const { id } = await params;
  const post = getPost(Number(id));
  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json(post);
}
`,
        'components/PostsClient.jsx': LAB.code`'use client';
import { useEffect, useState } from 'react';

export default function PostsClient() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');

  async function load() {
    const res = await fetch('/api/posts');
    if (res.ok) setPosts(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (res.ok) {
      setTitle('');
      await load();
    }
  }

  return (
    <>
      <ul id="list">
        {posts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
      <form onSubmit={add}>
        <input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <button id="add">Add</button>
      </form>
    </>
  );
}
`,
        'lib/db.js': LAB.code`const posts = [
  { id: 1, title: 'Getting started with Next.js' },
  { id: 2, title: 'Route handlers explained' },
];
let nextId = 3;

export function getPosts() {
  return posts;
}

export function getPost(id) {
  return posts.find((p) => p.id === id);
}

export function addPost(title) {
  const post = { id: nextId++, title };
  posts.push(post);
  return post;
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
form { display: flex; gap: 8px; }
`,
      },
      hints: [
        LAB.code`The function names must be the HTTP methods in capitals: <code>export async function GET(request) { … }</code>`,
        LAB.code`<code>return Response.json(list);</code> sends JSON with status 200. For another status: <code>NextResponse.json(data, { status: 201 })</code>.`,
        LAB.code`URL params are strings: <code>getPost(Number(id))</code>, because the ids in <code>lib/db.js</code> are numbers.`,
        LAB.code`<code>fetch</code> does not encode JSON for you: <code>body: JSON.stringify({ title })</code> plus the <code>Content-Type</code> header.`,
      ],
      tests: async (t) => {
        const json = () => { try { return JSON.parse(t.text('pre')); } catch (e) { return null; } };
        await t.go('/api/posts');
        const all = json();
        t.ok(Array.isArray(all) && all.length === 2 && t.traced('Matched route handler app/api/posts/route.js'), 'GET /api/posts returns the 2 posts as a JSON array');
        await t.go('/api/posts?q=HANDLERS');
        const found = json();
        t.ok(Array.isArray(found) && found.length === 1 && found[0].id === 2, 'GET /api/posts?q=HANDLERS filters by title, case-insensitive (1 result)');
        await t.go('/api/posts/2');
        const one = json();
        await t.go('/api/posts/99');
        const missing = json();
        t.ok(!!one && one.id === 2 && !!missing && missing.error === 'Not found' && t.traced('← 404'), 'GET /api/posts/2 returns post 2, /api/posts/99 answers 404 { error: "Not found" }');
        await t.go('/');
        await t.waitFor(() => t.count('#list li') === 2, 2000);
        t.ok(t.count('#list li') === 2 && t.traced('GET /api/posts → route handler'), 'The client component loads the list with fetch(\'/api/posts\')');
        if (!t.exists('#new-title')) return;
        await t.type('#new-title', 'Hello from fetch');
        await t.click('#add');
        await t.waitFor(() => t.text('#list').includes('Hello from fetch'), 2000);
        t.ok(t.traced('POST /api/posts → route handler') && t.traced('← 201') && t.text('#list').includes('Hello from fetch'), 'Adding POSTs JSON to /api/posts, gets 201 back, and the reloaded list shows the new post');
      },
      try: [
        LAB.code`Add a post with a 1-letter title. What happened shows <code>← 422</code>, and <code>res.ok</code> is false so the input is not cleared.`,
        LAB.code`Delete the <code>POST</code> export and press Add: Next answers <b>405 Method Not Allowed</b>.`,
        LAB.code`Return a plain object from <code>GET</code> (<code>return list;</code>). A route handler must return a <code>Response</code>, and What happened says so.`,
      ],
      real: LAB.code`
<p>Route handlers live in the same place in a real app (<code>app/api/…/route.js</code>; the <code>api</code> folder is only a convention). Test them with <code>curl</code>:</p>
<pre><code>curl http://localhost:3000/api/posts?q=next
curl -X POST http://localhost:3000/api/posts -H "Content-Type: application/json" -d '{"title":"Hi"}'</code></pre>
<p>In Next 15 <code>GET</code> handlers are <b>not cached</b> by default (Next 14 cached them); opt in with <code>export const dynamic = 'force-static'</code>. Webhooks usually need the raw body for signature checks: use <code>await request.text()</code>. Add CORS headers yourself if other origins call the API.</p>
<p>Fetching your own route handler <em>from a Server Component</em> is an anti-pattern: it adds an HTTP round-trip to yourself. Call the database function directly instead.</p>`,
    },
    {
      id: 'nextjs-navigation',
      title: 'Navigation, client hooks and route groups',
      kind: 'next',
      intro: LAB.code`
<p>The App Router is a <b>client-side router</b> on top of server rendering. After the first load, clicking a <code>&lt;Link&gt;</code> or calling <code>router.push()</code> does not reload the document: the router fetches the RSC payload of the new URL and React merges it into the page.</p>
<div class="flow"><span>router.push('/products?q=lamp')</span><span>GET RSC payload</span><span>server renders page with new searchParams</span><span>React merges: shared layouts keep their state</span></div>
<p>The router's state is available to Client Components through hooks from <code>next/navigation</code>:</p>
<ul>
<li><code>usePathname()</code>: the current path, e.g. <code>'/about'</code>. Ideal for highlighting the active link in a nav.</li>
<li><code>useSearchParams()</code>: a read-only <code>URLSearchParams</code> for the query string (<code>.get('q')</code>).</li>
<li><code>useRouter()</code>: <code>push(href)</code>, <code>replace(href)</code>, <code>back()</code>, <code>refresh()</code>. Use it for navigation that is not a click on a link: after a search form is submitted, after a server action finished (<code>await save(data); router.push('/done')</code>), on a timer…</li>
</ul>
<p>They are hooks, so they only work in <code>'use client'</code> files. Server pages get the same information from their props: <code>params</code> and <code>searchParams</code>.</p>
<p><b>URL as state.</b> A search box that writes <code>?q=lamp</code> into the URL (instead of into <code>useState</code>) gives you a shareable, bookmarkable result, the back button works, and the <em>server</em> page can filter with <code>await searchParams</code>.</p>
<p><b>Route groups.</b> A folder in parentheses, like <code>(shop)</code>, organises files <em>without</em> appearing in the URL. Each group can have its own <code>layout.jsx</code>:</p>
<pre><code>app/layout.jsx                    root: nav for everything
app/(marketing)/layout.jsx        hero banner
app/(marketing)/page.jsx          →  /
app/(marketing)/about/page.jsx    →  /about
app/(shop)/layout.jsx             cart sidebar
app/(shop)/products/page.jsx      →  /products</code></pre>
<div class="note">Moving between <code>/</code> and <code>/about</code> keeps the marketing layout; going to <code>/products</code> swaps it for the shop layout. The root layout (and the state of client components in it) stays.</div>`,
      steps: [
        LAB.code`<p>In <code>components/NavLink.jsx</code> (already <code>'use client'</code>), get <code>const pathname = usePathname();</code>. The link is active when <code>pathname === href</code> (for <code>/</code>) or <code>pathname.startsWith(href)</code> (for the others). Give the <code>&lt;Link&gt;</code> <code>className={active ? 'active' : ''}</code>.</p>`,
        LAB.code`<p>In <code>app/(marketing)/layout.jsx</code> wrap <code>children</code> in <code>&lt;div id="marketing"&gt;</code> with a <code>&lt;p className="hero"&gt;</code> banner, and in <code>app/(shop)/layout.jsx</code> wrap them in <code>&lt;div id="shop"&gt;</code> with an <code>&lt;aside&gt;Cart: 0 items&lt;/aside&gt;</code>.</p>`,
        LAB.code`<p>In <code>app/(shop)/products/page.jsx</code>, read <code>const { q = '' } = await searchParams;</code> and show only products whose name includes <code>q</code> (case-insensitive) in <code>&lt;ul id="results"&gt;</code>.</p>`,
        LAB.code`<p>In <code>components/SearchBox.jsx</code>, use <code>useSearchParams()</code> for the input's <code>defaultValue</code> (<code>searchParams.get('q') || ''</code>) and, in <code>onSubmit</code>, call <code>router.push('/products?q=' + encodeURIComponent(q))</code> (or <code>'/products'</code> when <code>q</code> is empty).</p>`,
        LAB.code`<p>Run: click the nav links, then search for "lamp". Watch the URL in the address bar and the trace.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`import NavLink from '@/components/NavLink';

export const metadata = { title: 'Shop' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <NavLink href="/">Home</NavLink>
          <NavLink href="/about">About</NavLink>
          <NavLink href="/products">Products</NavLink>
        </nav>
        {children}
      </body>
    </html>
  );
}
`,
        'components/NavLink.jsx': LAB.code`'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLink({ href, children }) {
  // TODO: const pathname = usePathname(); work out if this link is active
  return <Link href={href}>{children}</Link>;
}
`,
        'app/(marketing)/layout.jsx': LAB.code`export default function MarketingLayout({ children }) {
  // TODO: <div id="marketing"> with a hero banner
  return children;
}
`,
        'app/(marketing)/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Welcome to the shop</h1>;
}
`,
        'app/(marketing)/about/page.jsx': LAB.code`export default function AboutPage() {
  return <h1>About us</h1>;
}
`,
        'app/(shop)/layout.jsx': LAB.code`export default function ShopLayout({ children }) {
  // TODO: <div id="shop"> with an <aside> cart
  return children;
}
`,
        'app/(shop)/products/page.jsx': LAB.code`import SearchBox from '@/components/SearchBox';
import { products } from '@/lib/products';

export default async function ProductsPage({ searchParams }) {
  // TODO: filter by ?q=
  const shown = products;

  return (
    <>
      <h1>Products</h1>
      <SearchBox />
      <ul id="results">
        {shown.map((p) => <li key={p.id}>{p.name} ({p.price} €)</li>)}
      </ul>
    </>
  );
}
`,
        'components/SearchBox.jsx': LAB.code`'use client';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SearchBox() {
  // TODO: const router = useRouter(); const searchParams = useSearchParams();

  function onSubmit(e) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q');
    // TODO: router.push to /products?q=...
  }

  return (
    <form id="search" onSubmit={onSubmit}>
      <input id="q" name="q" placeholder="Search products" />
      <button>Search</button>
    </form>
  );
}
`,
        'lib/products.js': LAB.code`export const products = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
  { id: 4, name: 'Standing desk', price: 420 },
  { id: 5, name: 'Coffee mug', price: 12 },
];
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
nav a { color: #555; text-decoration: none; padding: 2px 6px; border-radius: 4px; }
nav a.active { background: #111; color: #fff; }
.hero { background: #eef4ff; padding: 12px; border-radius: 8px; }
#shop { display: grid; grid-template-columns: 1fr 160px; gap: 16px; }
#shop aside { order: 2; background: #f6f6f6; padding: 12px; border-radius: 8px; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import NavLink from '@/components/NavLink';

export const metadata = { title: 'Shop' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <NavLink href="/">Home</NavLink>
          <NavLink href="/about">About</NavLink>
          <NavLink href="/products">Products</NavLink>
        </nav>
        {children}
      </body>
    </html>
  );
}
`,
        'components/NavLink.jsx': LAB.code`'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
  return (
    <Link href={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
      {children}
    </Link>
  );
}
`,
        'app/(marketing)/layout.jsx': LAB.code`export default function MarketingLayout({ children }) {
  return (
    <div id="marketing">
      <p className="hero">Spring sale: everything ships free!</p>
      {children}
    </div>
  );
}
`,
        'app/(marketing)/page.jsx': LAB.code`export default function HomePage() {
  return <h1>Welcome to the shop</h1>;
}
`,
        'app/(marketing)/about/page.jsx': LAB.code`export default function AboutPage() {
  return <h1>About us</h1>;
}
`,
        'app/(shop)/layout.jsx': LAB.code`export default function ShopLayout({ children }) {
  return (
    <div id="shop">
      <aside>Cart: 0 items</aside>
      <section>{children}</section>
    </div>
  );
}
`,
        'app/(shop)/products/page.jsx': LAB.code`import SearchBox from '@/components/SearchBox';
import { products } from '@/lib/products';

export default async function ProductsPage({ searchParams }) {
  const { q = '' } = await searchParams;
  const term = q.toLowerCase();
  const shown = products.filter((p) => p.name.toLowerCase().includes(term));

  return (
    <>
      <h1>Products</h1>
      <SearchBox />
      <ul id="results">
        {shown.map((p) => <li key={p.id}>{p.name} ({p.price} €)</li>)}
      </ul>
    </>
  );
}
`,
        'components/SearchBox.jsx': LAB.code`'use client';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function onSubmit(e) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') || '').trim();
    router.push(q ? '/products?q=' + encodeURIComponent(q) : '/products');
  }

  return (
    <form id="search" onSubmit={onSubmit}>
      <input id="q" name="q" placeholder="Search products" defaultValue={searchParams.get('q') || ''} />
      <button>Search</button>
    </form>
  );
}
`,
        'lib/products.js': LAB.code`export const products = [
  { id: 1, name: 'Desk lamp', price: 39 },
  { id: 2, name: 'Notebook', price: 6 },
  { id: 3, name: 'Headphones', price: 89 },
  { id: 4, name: 'Standing desk', price: 420 },
  { id: 5, name: 'Coffee mug', price: 12 },
];
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; padding: 16px; }
nav { display: flex; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd; }
nav a { color: #555; text-decoration: none; padding: 2px 6px; border-radius: 4px; }
nav a.active { background: #111; color: #fff; }
.hero { background: #eef4ff; padding: 12px; border-radius: 8px; }
#shop { display: grid; grid-template-columns: 1fr 160px; gap: 16px; }
#shop aside { order: 2; background: #f6f6f6; padding: 12px; border-radius: 8px; }
`,
      },
      hints: [
        LAB.code`Without the special case every link would be active, because every path starts with <code>/</code>.`,
        LAB.code`A layout must render <code>{children}</code> somewhere, or the page disappears.`,
        LAB.code`<code>searchParams</code> in the server page is a Promise of a plain object: <code>const { q = '' } = await searchParams;</code>. In the client component <code>useSearchParams()</code> returns a <code>URLSearchParams</code>: <code>searchParams.get('q')</code>.`,
        LAB.code`<code>const router = useRouter();</code> at the top of the component, then <code>router.push('/products?q=' + encodeURIComponent(q))</code> in the handler.`,
      ],
      tests: async (t) => {
        const link = (href) => t.$('nav a[href="' + href + '"]');
        const isActive = (href) => !!link(href) && link(href).classList.contains('active');
        t.ok(isActive('/') && !isActive('/about') && !isActive('/products'), 'On / only the Home link has the "active" class');
        t.ok(t.exists('#marketing .hero') && !t.exists('#shop'), 'The / page is wrapped by the (marketing) layout (#marketing with a .hero)');
        if (link('/about')) await t.click(link('/about'));
        t.ok(t.url() === '/about' && isActive('/about') && !isActive('/') && t.exists('#marketing'), 'After clicking About, /about is active and still uses the marketing layout');
        if (link('/products')) await t.click(link('/products'));
        t.ok(t.url() === '/products' && t.exists('#shop aside') && !t.exists('#marketing') && isActive('/products'), '/products (from app/(shop)/products) uses the shop layout; "(shop)" is not in the URL');
        if (t.exists('#q')) {
          await t.type('#q', 'lamp');
          await t.submit('#search');
        }
        t.ok(t.url() === '/products?q=lamp' && t.count('#results li') === 1 && t.traced('via router.push()'), 'Searching "lamp" calls router.push(\'/products?q=lamp\') and the server page shows 1 result (url: ' + t.url() + ')');
        await t.go('/products?q=desk');
        t.ok(t.$('#q') && t.$('#q').value === 'desk' && t.count('#results li') === 2, 'Opening /products?q=desk directly fills the box from useSearchParams and shows 2 results');
      },
      try: [
        LAB.code`Remove <code>'use client'</code> from <code>NavLink.jsx</code>: <code>usePathname</code> can't run on the server, and you get the "only works in a Client Component" error.`,
        LAB.code`Use <code>router.replace</code> instead of <code>push</code>, search twice, then use the back arrow above the preview: replace does not add history entries.`,
        LAB.code`Move <code>about/</code> into <code>(shop)</code> in your head: same URL <code>/about</code>, different layout. Groups change layouts, never URLs.`,
      ],
      real: LAB.code`
<p>In a real app, a component that calls <code>useSearchParams()</code> should be wrapped in <code>&lt;Suspense&gt;</code> when the page is statically rendered; otherwise <code>next build</code> complains ("useSearchParams() should be wrapped in a suspense boundary") because the query string is unknown at build time.</p>
<p><code>&lt;Link&gt;</code> <b>prefetches</b> the routes it shows when they scroll into view (in production), so navigation feels instant; <code>router.prefetch(href)</code> does it by hand. Route groups are also how you give parts of a site different root layouts (each group with its own <code>&lt;html&gt;</code>), e.g. a marketing site and an admin app in one project.</p>
<p>For search-as-you-type, debounce the input (300 ms) and use <code>router.replace</code> so every keystroke is not a history entry.</p>`,
    },
    {
      id: 'nextjs-capstone',
      title: 'Capstone: a notes app',
      kind: 'next',
      intro: LAB.code`
<p>Time to put the pieces together in a small but complete app. Here is the map, and the Next feature each part uses:</p>
<pre><code>app/layout.jsx              async root layout: reads the "theme" cookie
app/page.jsx                list of notes + create form          (Server Component + action)
app/notes/[id]/page.jsx     one note + delete button             (dynamic route + bound action)
app/notes/[id]/error.jsx    shown when that page throws          ('use client' error boundary)
app/actions.js              createNote, deleteNote, toggleTheme ('use server')
lib/notes.js                the "database"</code></pre>
<p><b>Binding arguments to an action.</b> A form submits only its fields. To tell <code>deleteNote</code> <em>which</em> note, bind the id on the server:</p>
<pre><code>&lt;form action={deleteNote.bind(null, note.id)}&gt;
// the action receives (id, formData)
export async function deleteNote(id, formData) { … }</code></pre>
<p>Next serialises the bound <code>id</code> into the action reference (encrypted in real Next), so the browser never sees a hidden input you'd have to trust.</p>
<p><b>Cookies.</b> <code>await cookies()</code> from <code>next/headers</code> reads the request's cookies in any Server Component. <em>Setting</em> one is only allowed where a response is being built: a Server Action or a route handler (a rendering page cannot add headers to a response that is already streaming). After <code>toggleTheme</code> sets the cookie, <code>revalidatePath('/', 'layout')</code> re-renders the layout so it reads the new value.</p>
<div class="flow"><span>click Toggle theme</span><span>POST action</span><span>Set-Cookie: theme=dark</span><span>re-render layout</span><span>class "theme-dark"</span></div>
<p><b>Errors.</b> If a Server Component throws, Next looks for the nearest <code>error.jsx</code> above it. It must be a Client Component (it gets a <code>reset()</code> function to retry, which needs the browser). The rest of the page, layouts included, keeps working; only that segment is replaced. In production Next hides the real message from the browser and passes a <code>digest</code> instead.</p>
<div class="note">Note 3 in <code>lib/notes.js</code> is deliberately broken: <code>getNote(3)</code> throws, so you can see <code>error.jsx</code> at work.</div>`,
      steps: [
        LAB.code`<p><code>app/actions.js</code>: write <code>createNote(formData)</code> (trim the title; return if empty; <code>addNote(title, body)</code>; <code>revalidatePath('/')</code>; <code>redirect('/notes/' + note.id)</code>), <code>deleteNote(id)</code> (<code>removeNote(id)</code>, <code>revalidatePath('/')</code>, <code>redirect('/')</code>) and <code>toggleTheme()</code> (flip the <code>theme</code> cookie between <code>'light'</code> and <code>'dark'</code>, then <code>revalidatePath('/', 'layout')</code>).</p>`,
        LAB.code`<p><code>app/page.jsx</code>: list every note as <code>&lt;li&gt;&lt;Link href={'/notes/' + n.id}&gt;{n.title}&lt;/Link&gt;&lt;/li&gt;</code> in <code>&lt;ul id="notes"&gt;</code>, and give the form <code>action={createNote}</code>.</p>`,
        LAB.code`<p><code>app/notes/[id]/page.jsx</code>: <code>const { id } = await params;</code>, <code>const note = await getNote(Number(id));</code>, <code>notFound()</code> when missing, render <code>&lt;h1&gt;</code> + body and a form <code>action={deleteNote.bind(null, note.id)}</code> with <code>&lt;button id="delete"&gt;</code>.</p>`,
        LAB.code`<p><code>app/notes/[id]/error.jsx</code>: <code>'use client'</code>, render <code>&lt;div id="error-box"&gt;</code> with <code>error.message</code> and a button calling <code>reset()</code>.</p>`,
        LAB.code`<p><code>app/layout.jsx</code>: make it <code>async</code>, read <code>(await cookies()).get('theme')?.value || 'light'</code> and put <code>className={'theme-' + theme}</code> on <code>&lt;div id="app"&gt;</code>. The toggle form with <code>&lt;button id="theme"&gt;</code> is already there.</p>`,
      ],
      starter: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';
import { cookies } from 'next/headers';
import { toggleTheme } from '@/app/actions';

export const metadata = { title: { template: '%s | Notes', default: 'Notes' } };

// TODO: make this async and read the "theme" cookie
export default function RootLayout({ children }) {
  const theme = 'light';
  return (
    <html lang="en">
      <body>
        <div id="app" className={'theme-' + theme}>
          <header>
            <Link href="/">My notes</Link>
            <form action={toggleTheme}>
              <button id="theme">Toggle theme</button>
            </form>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import Link from 'next/link';
import { getNotes } from '@/lib/notes';
import { createNote } from '@/app/actions';

export default async function HomePage() {
  const notes = await getNotes();
  return (
    <>
      <h1>Notes</h1>
      {/* TODO: <ul id="notes"> with a Link per note */}
      {/* TODO: action={createNote} */}
      <form className="create">
        <input id="title" name="title" placeholder="Title" />
        <textarea id="body" name="body" placeholder="Write something…" />
        <button id="create">Add note</button>
      </form>
    </>
  );
}
`,
        'app/notes/[id]/page.jsx': LAB.code`import { notFound } from 'next/navigation';
import { getNote } from '@/lib/notes';
import { deleteNote } from '@/app/actions';

// TODO: export default async function NotePage({ params }) { ... }
`,
        'app/notes/[id]/error.jsx': LAB.code`// TODO: 'use client' error boundary with <div id="error-box">
`,
        'app/actions.js': LAB.code`'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { addNote, removeNote } from '@/lib/notes';

export async function createNote(formData) {
  // TODO
}

export async function deleteNote(id) {
  // TODO
}

export async function toggleTheme() {
  // TODO
}
`,
        'lib/notes.js': LAB.code`const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const notes = [
  { id: 1, title: 'Shopping list', body: 'Milk, bread, coffee.' },
  { id: 2, title: 'Ideas', body: 'Learn Next.js by building things.' },
  { id: 3, title: 'Broken note (open me)', body: '' },
];
let nextId = 4;

export async function getNotes() {
  await wait(100);
  return notes;
}

export async function getNote(id) {
  await wait(100);
  if (id === 3) throw new Error('Could not read note 3: the record is corrupted');
  return notes.find((n) => n.id === id);
}

export function addNote(title, body) {
  const note = { id: nextId++, title, body };
  notes.push(note);
  return note;
}

export function removeNote(id) {
  const i = notes.findIndex((n) => n.id === id);
  if (i >= 0) notes.splice(i, 1);
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; margin: 0; }
#app { min-height: 100vh; padding: 16px; }
.theme-dark { background: #16181d; color: #eee; }
.theme-dark a { color: #8ab4ff; }
header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #8884; padding-bottom: 8px; }
.create { display: grid; gap: 8px; max-width: 360px; }
#error-box { border: 1px solid #e5484d; background: #e5484d22; padding: 12px; border-radius: 8px; }
`,
      },
      solution: {
        'app/layout.jsx': LAB.code`import Link from 'next/link';
import { cookies } from 'next/headers';
import { toggleTheme } from '@/app/actions';

export const metadata = { title: { template: '%s | Notes', default: 'Notes' } };

export default async function RootLayout({ children }) {
  const theme = (await cookies()).get('theme')?.value || 'light';
  return (
    <html lang="en">
      <body>
        <div id="app" className={'theme-' + theme}>
          <header>
            <Link href="/">My notes</Link>
            <form action={toggleTheme}>
              <button id="theme">Toggle theme</button>
            </form>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
`,
        'app/page.jsx': LAB.code`import Link from 'next/link';
import { getNotes } from '@/lib/notes';
import { createNote } from '@/app/actions';

export default async function HomePage() {
  const notes = await getNotes();
  return (
    <>
      <h1>Notes</h1>
      <ul id="notes">
        {notes.map((n) => (
          <li key={n.id}><Link href={'/notes/' + n.id}>{n.title}</Link></li>
        ))}
      </ul>
      <form className="create" action={createNote}>
        <input id="title" name="title" placeholder="Title" />
        <textarea id="body" name="body" placeholder="Write something…" />
        <button id="create">Add note</button>
      </form>
    </>
  );
}
`,
        'app/notes/[id]/page.jsx': LAB.code`import { notFound } from 'next/navigation';
import { getNote } from '@/lib/notes';
import { deleteNote } from '@/app/actions';

export default async function NotePage({ params }) {
  const { id } = await params;
  const note = await getNote(Number(id));
  if (!note) notFound();

  return (
    <article>
      <h1>{note.title}</h1>
      <p>{note.body}</p>
      <form action={deleteNote.bind(null, note.id)}>
        <button id="delete">Delete</button>
      </form>
    </article>
  );
}
`,
        'app/notes/[id]/error.jsx': LAB.code`'use client';

export default function NoteError({ error, reset }) {
  return (
    <div id="error-box">
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
`,
        'app/actions.js': LAB.code`'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { addNote, removeNote } from '@/lib/notes';

export async function createNote(formData) {
  const title = String(formData.get('title') || '').trim();
  const body = String(formData.get('body') || '').trim();
  if (!title) return;
  const note = addNote(title, body);
  revalidatePath('/');
  redirect('/notes/' + note.id);
}

export async function deleteNote(id) {
  removeNote(id);
  revalidatePath('/');
  redirect('/');
}

export async function toggleTheme() {
  const store = await cookies();
  const next = store.get('theme')?.value === 'dark' ? 'light' : 'dark';
  store.set('theme', next);
  revalidatePath('/', 'layout');
}
`,
        'lib/notes.js': LAB.code`const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const notes = [
  { id: 1, title: 'Shopping list', body: 'Milk, bread, coffee.' },
  { id: 2, title: 'Ideas', body: 'Learn Next.js by building things.' },
  { id: 3, title: 'Broken note (open me)', body: '' },
];
let nextId = 4;

export async function getNotes() {
  await wait(100);
  return notes;
}

export async function getNote(id) {
  await wait(100);
  if (id === 3) throw new Error('Could not read note 3: the record is corrupted');
  return notes.find((n) => n.id === id);
}

export function addNote(title, body) {
  const note = { id: nextId++, title, body };
  notes.push(note);
  return note;
}

export function removeNote(id) {
  const i = notes.findIndex((n) => n.id === id);
  if (i >= 0) notes.splice(i, 1);
}
`,
        'app/globals.css': LAB.code`body { font-family: system-ui; margin: 0; }
#app { min-height: 100vh; padding: 16px; }
.theme-dark { background: #16181d; color: #eee; }
.theme-dark a { color: #8ab4ff; }
header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #8884; padding-bottom: 8px; }
.create { display: grid; gap: 8px; max-width: 360px; }
#error-box { border: 1px solid #e5484d; background: #e5484d22; padding: 12px; border-radius: 8px; }
`,
      },
      hints: [
        LAB.code`<code>deleteNote.bind(null, note.id)</code>: the first argument of <code>bind</code> is <code>this</code> (unused), the rest are prepended to the action's arguments.`,
        LAB.code`Reading a cookie: <code>const store = await cookies(); store.get('theme')?.value</code>. Writing (only in the action): <code>store.set('theme', 'dark')</code>.`,
        LAB.code`<code>error.jsx</code> must start with <code>'use client'</code>; it receives <code>{ error, reset }</code> as props.`,
        LAB.code`The note id from the URL is a string: <code>getNote(Number(id))</code>.`,
      ],
      tests: async (t) => {
        t.ok(t.count('#notes li') === 3 && !!t.$('#notes a[href="/notes/1"]'), 'The home page lists the 3 notes with links to /notes/:id');
        if (!t.exists('#title')) { t.ok(false, 'The home page has the create form'); return; }
        await t.type('#title', 'Groceries');
        await t.type('#body', 'Apples and pears');
        await t.click('#create');
        t.ok(/^\/notes\/\d+$/.test(t.url()) && t.text('h1') === 'Groceries' && t.traced('server action createNote()'), 'Creating a note runs createNote() and redirects to its page (url: ' + t.url() + ')');
        if (t.exists('#delete')) await t.click('#delete');
        t.ok(t.url() === '/' && t.traced('server action deleteNote()') && !t.text('#notes').includes('Groceries') && t.count('#notes li') === 3, 'Delete (deleteNote bound to the id) removes the note and redirects to /');
        await t.go('/notes/3');
        t.ok(t.exists('#error-box') && t.text('#error-box').includes('corrupted') && t.traced('caught by app/notes/[id]/error.jsx') && t.exists('header'), 'A failing note page is caught by app/notes/[id]/error.jsx; the layout still renders');
        await t.go('/notes/999');
        t.ok(t.traced('notFound() was called') && t.text().includes('404'), 'An unknown note id calls notFound() (404)');
        await t.go('/');
        if (t.exists('#theme')) await t.click('#theme');
        const dark = t.$('#app') && t.$('#app').className.includes('theme-dark');
        await t.go('/');
        t.ok(dark && t.traced('Set-Cookie: theme=dark') && t.$('#app').className.includes('theme-dark'), 'Toggle theme sets the cookie theme=dark, the layout reads it, and it survives a full reload');
      },
      try: [
        LAB.code`Call <code>(await cookies()).set('theme', 'dark')</code> inside <code>RootLayout</code>. The server refuses: cookies can only be modified in a Server Action or Route Handler.`,
        LAB.code`Remove <code>'use client'</code> from <code>error.jsx</code> and open the broken note: Next insists error boundaries are Client Components.`,
        LAB.code`Add a "last visited" feature: in a tiny client component on the note page call a <code>markVisited(id)</code> action that sets a cookie, then show "Last visited: …" in the layout.`,
      ],
      real: LAB.code`
<pre><code>npx create-next-app@latest notes
npm i drizzle-orm better-sqlite3     # or: npm i prisma @prisma/client</code></pre>
<p>Replace <code>lib/notes.js</code> with real queries (<code>db.delete(notes).where(eq(notes.id, id))</code> in Drizzle, <code>prisma.note.delete({ where: { id } })</code> in Prisma); the pages and actions stay the same. Check the user's session in <b>every</b> action (e.g. with Auth.js) before touching data, since a bound id is a hint and not a permission.</p>
<p>Deploy to Vercel (<code>vercel deploy</code>) or anywhere Node runs (<code>next build &amp;&amp; next start</code>, or <code>output: 'standalone'</code> in Docker). In production <code>error.jsx</code> receives a generic message plus <code>error.digest</code>; the real error is in the server logs. A root <code>app/global-error.jsx</code> catches errors in the root layout itself.</p>
<p>Differences from the lab: real cookies are HTTP headers with options (<code>httpOnly</code>, <code>maxAge</code>, <code>secure</code>), state lives in a database instead of module variables, and the RSC payload travels over the network.</p>`,
    },
  ],
});
