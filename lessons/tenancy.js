/* Multi-tenancy: one Laravel app, many customers, data kept apart.
   Lesson 1 builds single-database tenancy by hand (Laravel Lite only);
   the rest use a faithful mini stancl/tenancy v3 (preludes/tenancy.php.txt). */
LAB.track({
  id: 'tenancy',
  title: 'Multi-tenancy',
  blurb: 'One app, many customers: build tenant scoping by hand, then use stancl/tenancy to give each tenant its own database, domain and cache.',
  lessons: [

  /* ------------------------------------------------------------------ 1 */
  {
    id: 'tenancy-concepts-scratch',
    title: 'Tenancy by hand: one database, a tenant_id column',
    kind: 'php',
    prelude: ['laravel'],
    intro: LAB.code`
<p>A <strong>multi-tenant</strong> app serves many customers (tenants: companies, teams, schools) from one
codebase. The main job is <strong>isolation</strong>: Acme must never see Globex's rows. There are three common ways to store the data:</p>
<table>
  <tr><th>Strategy</th><th>How</th><th>Good</th><th>Bad</th></tr>
  <tr><td><strong>Single database</strong></td><td>Every tenant-owned table has a <code>tenant_id</code>; every query adds <code>where tenant_id = ?</code></td><td>Simple, cheap, easy reporting across tenants, one migration run</td><td>One forgotten <code>where</code> leaks data; big tables; unique indexes must include <code>tenant_id</code></td></tr>
  <tr><td><strong>Database per tenant</strong></td><td>A central DB knows the tenants; each tenant gets <code>tenantacme</code>, <code>tenantglobex</code>...</td><td>Strong isolation, no <code>tenant_id</code> anywhere, per-tenant backup/restore</td><td>Migrations run N times, more connections, cross-tenant queries are hard</td></tr>
  <tr><td><strong>Schema per tenant</strong></td><td>One PostgreSQL database, one schema per tenant (<code>search_path</code>)</td><td>Isolation close to DB-per-tenant, one server</td><td>PostgreSQL only, same migration cost</td></tr>
</table>
<p>This lesson builds the first strategy from plain Eloquent, so you know exactly what a package does for you later. Three pieces:</p>
<ol>
  <li>A <strong>current tenant holder</strong>: something global that says "this request belongs to tenant 1". Middleware sets it early (from the domain, the logged-in user...).</li>
  <li>A <strong>global scope</strong>: a class implementing <code>Scope</code> whose <code>apply()</code> adds <code>where tenant_id = current</code> to <em>every</em> Eloquent query of the model.</li>
  <li>A <strong>trait</strong> with a static <code>bootBelongsToTenant()</code>. Eloquent calls <code>boot{TraitName}()</code> once per model class, so the trait can register the scope and a <code>creating</code> hook that fills <code>tenant_id</code>.</li>
</ol>
<div class="flow"><span>Request</span><span>middleware sets CurrentTenant::$id</span><span>Project::all()</span><span>TenantScope::apply()</span><span>select ... where tenant_id = 1</span></div>
<div class="warn">A global scope only protects <strong>Eloquent</strong> queries. <code>DB::table('projects')</code> and <code>withoutGlobalScope()</code> see everything. Single-database tenancy is safe exactly as long as every query goes through the scope.</div>`,
    steps: [
      LAB.code`The starter already has <code>CurrentTenant::$id</code> (the holder), the <code>tenants</code> and <code>projects</code> tables (note <code>projects.tenant_id</code>), and the <code>Tenant</code> and <code>Project</code> models.`,
      LAB.code`Fill in <code>TenantScope::apply(Builder $builder, Model $model)</code>: when <code>CurrentTenant::$id</code> is not <code>null</code>, add <code>$builder->where($model->getTable() . '.tenant_id', CurrentTenant::$id)</code>. With no current tenant, add nothing.`,
      LAB.code`Fill in the trait method <code>bootBelongsToTenant()</code>: call <code>static::addGlobalScope(new TenantScope())</code>, then register <code>static::creating(function (Model $model) { ... })</code> that sets <code>$model->tenant_id = CurrentTenant::$id</code> when a tenant is current and <code>tenant_id</code> is still <code>null</code>.`,
      LAB.code`Under the TODO for the demo: as Acme create projects <code>Rocket</code> and <code>Anvil</code>, as Globex create <code>Moon base</code> (switch by assigning <code>CurrentTenant::$id = $acme->id</code> / <code>$globex->id</code>). You never pass <code>tenant_id</code> yourself.`,
      LAB.code`Echo exactly <code>Globex sees: Moon base</code> (while Globex is current) and <code>Acme sees: Rocket, Anvil</code> (switch back), using <code>Project::pluck('name')->join(', ')</code>.`,
      LAB.code`Finally echo <code>Without the scope: 3 projects</code> using <code>Project::withoutGlobalScope(TenantScope::class)->count()</code>. Open <strong>What happened</strong>: thanks to <code>DB::traceQueries()</code> every SQL line shows the extra <code>where</code>, except the last one.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Schema;

// 1. Who is the current tenant? (In a real app: set by middleware, e.g. from the domain.)
class CurrentTenant
{
    public static ?int $id = null;
}

// 2. One shared database: tenant-owned tables carry a tenant_id
Schema::create('tenants', function ($table) {
    $table->id();
    $table->string('name');
});
Schema::create('projects', function ($table) {
    $table->id();
    $table->foreignId('tenant_id');
    $table->string('name');
});

// 3. The global scope
class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model)
    {
        // TODO: when CurrentTenant::$id is set, add where <table>.tenant_id = CurrentTenant::$id
    }
}

// 4. The trait every tenant-owned model uses
trait BelongsToTenant
{
    public static function bootBelongsToTenant(): void
    {
        // TODO: register the TenantScope global scope
        // TODO: static::creating(...) fill tenant_id from CurrentTenant::$id
    }
}

class Tenant extends Model
{
    protected $fillable = ['name'];
}

class Project extends Model
{
    use BelongsToTenant;
    protected $fillable = ['name'];
}

$acme = Tenant::create(['name' => 'Acme']);
$globex = Tenant::create(['name' => 'Globex']);

DB::traceQueries();

// TODO: as Acme create "Rocket" and "Anvil", as Globex create "Moon base"

// TODO: echo "Globex sees: ..." and "Acme sees: ..."

// TODO: echo "Without the scope: N projects"
`,
    solution: LAB.code`<?php
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Schema;

class CurrentTenant
{
    public static ?int $id = null;
}

Schema::create('tenants', function ($table) {
    $table->id();
    $table->string('name');
});
Schema::create('projects', function ($table) {
    $table->id();
    $table->foreignId('tenant_id');
    $table->string('name');
});

class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model)
    {
        if (CurrentTenant::$id !== null) {
            $builder->where($model->getTable() . '.tenant_id', CurrentTenant::$id);
        }
    }
}

trait BelongsToTenant
{
    public static function bootBelongsToTenant(): void
    {
        static::addGlobalScope(new TenantScope());

        static::creating(function (Model $model) {
            if (CurrentTenant::$id !== null && $model->tenant_id === null) {
                $model->tenant_id = CurrentTenant::$id;
            }
        });
    }
}

class Tenant extends Model
{
    protected $fillable = ['name'];
}

class Project extends Model
{
    use BelongsToTenant;
    protected $fillable = ['name'];
}

$acme = Tenant::create(['name' => 'Acme']);
$globex = Tenant::create(['name' => 'Globex']);

DB::traceQueries();

CurrentTenant::$id = $acme->id;
Project::create(['name' => 'Rocket']);
Project::create(['name' => 'Anvil']);

CurrentTenant::$id = $globex->id;
Project::create(['name' => 'Moon base']);

echo 'Globex sees: ' . Project::pluck('name')->join(', ') . "\n";

CurrentTenant::$id = $acme->id;
echo 'Acme sees: ' . Project::pluck('name')->join(', ') . "\n";

$all = Project::withoutGlobalScope(TenantScope::class)->count();
echo "Without the scope: $all projects\n";
`,
    hints: [
      LAB.code`A scope's <code>apply()</code> receives the query being built. Anything you call on <code>$builder</code> (like <code>where</code>) ends up in the SQL.`,
      LAB.code`Eloquent calls <code>boot</code> + the trait's short name automatically, once per model class. Inside it, <code>static::</code> is the model using the trait (here <code>Project</code>).`,
      LAB.code`The hook: <code>static::creating(function (Model $model) { if (CurrentTenant::$id !== null && $model->tenant_id === null) { $model->tenant_id = CurrentTenant::$id; } });</code>`,
      LAB.code`Order matters for the demo: set <code>CurrentTenant::$id = $globex->id;</code> <em>before</em> echoing "Globex sees", then set it back to <code>$acme->id</code> for "Acme sees".`,
    ],
    tests: LAB.code`
$out = lab_output();
$ok = class_exists('TenantScope') && in_array('Scope', class_implements('TenantScope')) && trait_exists('BelongsToTenant') && class_exists('Project') && class_exists('CurrentTenant');
lab_check($ok, 'TenantScope implements Scope; BelongsToTenant, Project and CurrentTenant exist');
if ($ok) {
    DB::traceQueries(false);
    $saved = CurrentTenant::$id;
    try {
        CurrentTenant::$id = 901;
        $p = Project::create(['name' => 'Check A']);
        lab_check($p->tenant_id == 901, 'Creating a Project while tenant 901 is current fills tenant_id = 901 (creating hook)');
    } catch (Throwable $e) {
        lab_check(false, 'Creating a Project while tenant 901 is current fills tenant_id = 901 (creating hook). Got: ' . $e->getMessage());
    }
    CurrentTenant::$id = 902;
    (new Project())->forceFill(['name' => 'Check other', 'tenant_id' => 903])->save();
    (new Project())->forceFill(['name' => 'Check B', 'tenant_id' => 902])->save();
    lab_check(Project::pluck('name')->all() === ['Check B'], 'With tenant 902 current, Project::pluck("name") returns only its own row (global scope)');
    lab_check(str_contains(Project::query()->toSql(), 'tenant_id'), 'The scope adds a where on tenant_id to the SQL');
    CurrentTenant::$id = null;
    lab_check(Project::count() === Project::withoutGlobalScope(TenantScope::class)->count(), 'With no current tenant, the scope adds nothing');
    CurrentTenant::$id = $saved;
}
lab_check(str_contains($out, 'Globex sees: Moon base') && str_contains($out, 'Acme sees: Rocket, Anvil'), 'Output shows "Globex sees: Moon base" and "Acme sees: Rocket, Anvil"');
lab_check(str_contains($out, 'Without the scope: 3 projects'), 'Output shows "Without the scope: 3 projects"');
`,
    real: LAB.code`
<p>In a real app the pieces live in separate files, and the holder is usually a container binding instead of a static property:</p>
<pre><code class="php">// app/Models/Scopes/TenantScope.php, app/Models/Concerns/BelongsToTenant.php
// app/Http/Middleware/IdentifyTenant.php
public function handle(Request $request, Closure $next)
{
    $tenant = Tenant::where('domain', $request->getHost())->firstOrFail();
    app()->instance('currentTenant', $tenant);
    return $next($request);
}</code></pre>
<p>Things you must also handle yourself: unique indexes per tenant (<code>$table->unique(['tenant_id', 'slug'])</code>),
validation (<code>Rule::unique('projects')->where('tenant_id', $id)</code>), queued jobs (they run without the request, so pass the tenant id along),
and every raw <code>DB::table()</code> query. Packages like <code>stancl/tenancy</code> (next lessons) and <code>spatie/laravel-multitenancy</code> package all of this.</p>`,
    try: [
      LAB.code`Add <code>echo DB::table('projects')->count();</code> while Acme is current. The query builder knows nothing about global scopes: it prints 3.`,
      LAB.code`Create a project with <code>CurrentTenant::$id = null;</code>. The insert fails with "Field 'tenant_id' doesn't have a default value": the column protects you from orphan rows.`,
      LAB.code`Remove <code>$model->getTable() . '.'</code> and compare the SQL in the trace. With joins, an unqualified <code>tenant_id</code> becomes ambiguous.`,
    ],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 'tenancy-install',
    title: 'stancl/tenancy: tenants, domains and a database each',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p><code>stancl/tenancy</code> defaults to <strong>database per tenant</strong>. Your normal Laravel database becomes the
<strong>central</strong> database, with two tables of its own:</p>
<ul>
  <li><code>tenants</code>: <code>id</code> (a string you choose, or a UUID), timestamps and a JSON <code>data</code> column.</li>
  <li><code>domains</code>: <code>domain</code> (unique) → <code>tenant_id</code>. Used later to find the tenant from the request's host.</li>
</ul>
<p>Your <code>Tenant</code> model extends the package's model. Two traits switch features on:
<code>HasDatabase</code> (plus the <code>TenantWithDatabase</code> interface) gives every tenant its own database,
<code>HasDomains</code> adds <code>$tenant->domains()</code>.</p>
<p>Nothing magic happens in <code>Tenant::create()</code> itself. It inserts a row and fires the
<code>TenantCreated</code> event. <code>app/Providers/TenancyServiceProvider.php</code> maps that event to a <strong>job pipeline</strong>:</p>
<div class="flow"><span>Tenant::create(['id' => 'acme'])</span><span>insert into tenants</span><span>TenantCreated</span><span>CreateDatabase: CREATE DATABASE tenantacme</span><span>MigrateDatabase: tenants:migrate</span></div>
<p>The database name is <code>config('tenancy.database.prefix')</code> (default <code>tenant</code>) + the tenant id + the suffix
(default empty): <code>tenantacme</code>. The name is saved on the tenant as <code>tenancy_db_name</code>.
<code>MigrateDatabase</code> runs the <strong>tenant migrations</strong> (in a real app the files in
<code>database/migrations/tenant</code>) inside that new database, so <code>projects</code> exists in every tenant
database and <strong>not</strong> in the central one.</p>
<p>Attributes that are not real columns (<code>getCustomColumns()</code>, default just <code>id</code>) are stored in
<code>data</code>: <code>Tenant::create(['id' => 'acme', 'plan' => 'pro'])</code> stores <code>{"plan":"pro"}</code>, and <code>$tenant->plan</code> reads it back.</p>
<div class="note">Lab: tenant migrations are registered with <code>TenantMigrations::add('name', function () { ... })</code>. Register them <em>before</em> creating tenants, just like the files exist before you sign up a customer.</div>`,
    steps: [
      LAB.code`Complete <code>class Tenant extends BaseTenant</code>: add <code>implements TenantWithDatabase</code> and <code>use HasDatabase, HasDomains;</code> (the <code>use</code> imports at the top are done).`,
      LAB.code`Register the tenant migration <code>2024_01_01_000000_create_projects_table</code> with <code>TenantMigrations::add(...)</code>. Inside, <code>Schema::create('projects', ...)</code> with <code>id()</code>, <code>string('name')</code> and <code>timestamps()</code>.`,
      LAB.code`Create <code>$acme = Tenant::create(['id' => 'acme', 'plan' => 'pro'])</code> and give it the domain <code>acme.localhost</code> with <code>$acme->domains()->create(['domain' => 'acme.localhost'])</code>.`,
      LAB.code`Do the same for <code>$globex</code>: id <code>globex</code>, plan <code>free</code>, domain <code>globex.localhost</code>.`,
      LAB.code`Echo <code>$acme->database()->getName()</code> (prints <code>tenantacme</code>). Then read the panels: <strong>What happened</strong> shows TenantCreated → JobPipeline → CreateDatabase → MigrateDatabase; <strong>Database</strong> shows <code>tenantacme</code> and <code>tenantglobex</code> with their own <code>migrations</code> and <code>projects</code> tables, and the <code>data</code> column of <code>tenants</code>.`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// app/Models/Tenant.php
class Tenant extends BaseTenant // TODO: implements TenantWithDatabase
{
    // TODO: use HasDatabase, HasDomains;
}

// database/migrations/tenant/2024_01_01_000000_create_projects_table.php
// TODO: TenantMigrations::add('2024_01_01_000000_create_projects_table', function () { ... });

// TODO: create the tenant "acme" (plan "pro") with domain acme.localhost

// TODO: create the tenant "globex" (plan "free") with domain globex.localhost

// TODO: echo the name of acme's database
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// app/Models/Tenant.php
class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

// database/migrations/tenant/2024_01_01_000000_create_projects_table.php
TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

$acme = Tenant::create(['id' => 'acme', 'plan' => 'pro']);
$acme->domains()->create(['domain' => 'acme.localhost']);

$globex = Tenant::create(['id' => 'globex', 'plan' => 'free']);
$globex->domains()->create(['domain' => 'globex.localhost']);

echo 'Acme lives in: ' . $acme->database()->getName() . "\n";
echo 'Acme plan: ' . $acme->plan . "\n";
`,
    hints: [
      LAB.code`The class line is <code>class Tenant extends BaseTenant implements TenantWithDatabase</code>; the traits go inside the braces: <code>use HasDatabase, HasDomains;</code>`,
      LAB.code`Without <code>TenantWithDatabase</code> the trace says "CreateDatabase: skipped": the package only creates databases for tenants that implement it.`,
      LAB.code`<code>TenantMigrations::add('2024_01_01_000000_create_projects_table', function () { Schema::create('projects', function (Blueprint $table) { $table->id(); $table->string('name'); $table->timestamps(); }); });</code>`,
      LAB.code`<code>$globex = Tenant::create(['id' => 'globex', 'plan' => 'free']); $globex->domains()->create(['domain' => 'globex.localhost']);</code>`,
    ],
    tests: LAB.code`
$ok = class_exists('Tenant') && is_subclass_of('Tenant', 'StanclTenant');
lab_check($ok && in_array('TenantWithDatabase', class_implements('Tenant')) && in_array('HasDatabase', class_uses('Tenant')) && in_array('HasDomains', class_uses('Tenant')),
    'Tenant extends the package model, implements TenantWithDatabase and uses HasDatabase + HasDomains');
lab_check(isset(DB::$databases['tenantacme']['projects'], DB::$databases['tenantglobex']['projects']), 'Databases tenantacme and tenantglobex exist, each with a projects table');
lab_check(!isset(DB::$databases['laravel']['projects']), 'The central database (laravel) has no projects table: it is a tenant migration');
$domains = array_column(DB::$databases['laravel']['domains']['rows'] ?? [], 'tenant_id', 'domain');
lab_check(($domains['acme.localhost'] ?? null) === 'acme' && ($domains['globex.localhost'] ?? null) === 'globex', 'domains: acme.localhost → acme, globex.localhost → globex');
$rows = array_column(DB::$databases['laravel']['tenants']['rows'] ?? [], 'data', 'id');
$acmeData = json_decode($rows['acme'] ?? '{}', true) ?: [];
$globexData = json_decode($rows['globex'] ?? '{}', true) ?: [];
lab_check(($acmeData['plan'] ?? null) === 'pro' && ($globexData['plan'] ?? null) === 'free', 'plan is a virtual attribute stored in the tenants.data JSON (pro / free)');
lab_check(str_contains(lab_output(), 'tenantacme'), 'Output shows acme\'s database name: tenantacme');
`,
    real: LAB.code`
<pre><code class="bash">composer require stancl/tenancy
php artisan tenancy:install   # config/tenancy.php, routes/tenant.php,
                              # app/Providers/TenancyServiceProvider.php, tenants + domains migrations
php artisan migrate           # creates tenants and domains in the central database</code></pre>
<p>Register the provider in <code>bootstrap/providers.php</code> (Laravel 11/12): <code>App\Providers\TenancyServiceProvider::class</code>.
Create <code>app/Models/Tenant.php</code> with the class you wrote (inside <code>namespace App\Models;</code>) and point the config at it:</p>
<pre><code class="php">// config/tenancy.php
'tenant_model' => \App\Models\Tenant::class,
'database' => ['prefix' => 'tenant', 'suffix' => '', /* ... */],</code></pre>
<p>Tenant migrations are files in <code>database/migrations/tenant/</code>
(<code>php artisan make:migration create_projects_table --path=database/migrations/tenant</code>).
The <code>TenantCreated</code> pipeline in <code>TenancyServiceProvider::events()</code> is exactly the one traced here;
uncomment <code>Jobs\SeedDatabase::class</code> to seed too. The database user needs the <code>CREATE DATABASE</code> privilege
(with SQLite each tenant database is a file in <code>database/</code>).</p>`,
    try: [
      LAB.code`Run <code>Tenant::create(['id' => 'acme'])</code> a second time: the central insert fails (duplicate key), so no event fires and no second database is made. Then run <code>DB::createDatabase('tenantinitech');</code> before <code>Tenant::create(['id' => 'initech'])</code> to meet <code>TenantDatabaseAlreadyExistsException</code>.`,
      LAB.code`Create <code>Tenant::create(['plan' => 'trial'])</code> without an id: you get a UUID and a database called <code>tenant</code> + that UUID.`,
      LAB.code`Delete globex with <code>$globex->delete();</code> and watch TenantDeleted → DeleteDatabase drop <code>tenantglobex</code> (and its domain row).`,
    ],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 'tenancy-initialize',
    title: 'Initializing tenancy: what actually switches',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p>"Initializing tenancy" is a method call: <code>tenancy()->initialize($tenant)</code>. It stores the tenant in the
<code>Tenancy</code> singleton (<code>tenancy()->tenant</code>, <code>tenant()</code>, <code>tenant('id')</code>) and fires
<code>TenancyInitialized</code>. The listener <code>BootstrapTenancy</code> then runs every class in
<code>config('tenancy.bootstrappers')</code>. Each bootstrapper switches one Laravel service to the tenant:</p>
<div class="flow"><span>tenancy()->initialize($acme)</span><span>TenancyInitialized</span><span>BootstrapTenancy</span><span>DatabaseTenancyBootstrapper</span><span>'tenant' connection → tenantacme, made the default</span></div>
<p>The <strong>DatabaseTenancyBootstrapper</strong> is the important one. It creates a connection named <code>tenant</code>
pointing at the tenant's database and makes it the <strong>default connection</strong>. Eloquent models that don't set
<code>$connection</code> use the default connection, so <code>Project::create()</code> now writes to <code>tenantacme.projects</code>,
without any <code>where tenant_id</code>. <code>tenancy()->end()</code> fires <code>TenancyEnded</code>, and
<code>RevertToCentralContext</code> calls <code>revert()</code> on each bootstrapper: the default goes back to <code>mysql</code>.</p>
<p>Some models must <em>always</em> use the central database: <code>Tenant</code>, <code>Domain</code>, and your own
global data (plans, invoices of the SaaS itself). The <code>CentralConnection</code> trait pins them to
<code>config('tenancy.database.central_connection')</code>.</p>
<p><code>$tenant->run(fn () => ...)</code> is initialize + callback + go back to the previous context, in one call.</p>
<div class="warn">Forgot to initialize? <code>Project::count()</code> runs on the central database and MySQL answers
<em>Table 'laravel.projects' doesn't exist</em>. That error almost always means "this code ran in the central context".</div>`,
    steps: [
      LAB.code`The starter sets up the <code>Tenant</code> model, the projects migration, <code>$acme</code>, <code>$globex</code> and a central <code>plans</code> table with 2 rows. <code>DB::traceQueries()</code> is on: every SQL line in <strong>What happened</strong> starts with the database it ran on.`,
      LAB.code`Call <code>tenancy()->initialize($acme)</code>, create <code>Project::create(['name' => 'Rocket'])</code>, echo <code>Current tenant: </code> + <code>tenant('id')</code> and <code>Default connection: </code> + <code>DB::getDefaultConnection()</code>, then <code>tenancy()->end()</code>.`,
      LAB.code`Use <code>$globex->run(function () { ... })</code> to create a project named <code>Moon base</code> in globex's database.`,
      LAB.code`Add <code>use CentralConnection;</code> to the <code>Plan</code> model. Then <code>$plansSeenByAcme = $acme->run(fn () => Plan::count());</code>: from inside the tenant, it still reads the central <code>plans</code> table (2).`,
      LAB.code`Back in the central context, wrap <code>Project::count()</code> in <code>try { ... } catch (QueryException $e) { echo 'Central error: ' . $e->getMessage(); }</code>. Make sure tenancy is ended when your code finishes.`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Concerns\CentralConnection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

// a central table (a normal migration in database/migrations)
Schema::create('plans', function ($table) {
    $table->id();
    $table->string('name');
});
DB::table('plans')->insert([['name' => 'free'], ['name' => 'pro']]);

class Project extends Model   // tenant model: no $connection, follows the default
{
    protected $fillable = ['name'];
}

class Plan extends Model      // central model
{
    // TODO: always use the central connection
}

$acme = Tenant::create(['id' => 'acme']);
$globex = Tenant::create(['id' => 'globex']);

DB::traceQueries();

// TODO: initialize acme, create "Rocket", echo the current tenant and default connection, end tenancy

// TODO: create "Moon base" for globex with $globex->run(...)

// TODO: $plansSeenByAcme = $acme->run(fn () => Plan::count());
$plansSeenByAcme = null;

// TODO: in the central context, catch the QueryException of Project::count() and echo it
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Concerns\CentralConnection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

Schema::create('plans', function ($table) {
    $table->id();
    $table->string('name');
});
DB::table('plans')->insert([['name' => 'free'], ['name' => 'pro']]);

class Project extends Model
{
    protected $fillable = ['name'];
}

class Plan extends Model
{
    use CentralConnection;
}

$acme = Tenant::create(['id' => 'acme']);
$globex = Tenant::create(['id' => 'globex']);

DB::traceQueries();

tenancy()->initialize($acme);
Project::create(['name' => 'Rocket']);
echo 'Current tenant: ' . tenant('id') . "\n";
echo 'Default connection: ' . DB::getDefaultConnection() . "\n";
tenancy()->end();

$globex->run(function () {
    Project::create(['name' => 'Moon base']);
});

$plansSeenByAcme = $acme->run(fn () => Plan::count());
echo "Plans seen from acme: $plansSeenByAcme\n";

try {
    Project::count();
} catch (QueryException $e) {
    echo 'Central error: ' . $e->getMessage() . "\n";
}
`,
    hints: [
      LAB.code`<code>tenancy()->initialize($acme);</code> ... your code ... <code>tenancy()->end();</code>. Between those two lines, <code>DB::getDefaultConnection()</code> is <code>'tenant'</code>.`,
      LAB.code`<code>run()</code> passes the tenant to the callback and returns what it returns: <code>$globex->run(fn () => Project::create(['name' => 'Moon base']));</code>`,
      LAB.code`The trait goes in the class body: <code>class Plan extends Model { use CentralConnection; }</code>. It overrides <code>getConnectionName()</code>.`,
      LAB.code`If a check says tenancy is still initialized, look for an <code>initialize()</code> without its <code>end()</code>.`,
    ],
    tests: LAB.code`
lab_check(!tenancy()->initialized, 'Your code ends in the central context (tenancy()->initialized is false)');
tenancy()->end();
DB::traceQueries(false);
$names = fn ($db) => array_column(DB::$databases[$db]['projects']['rows'] ?? [], 'name');
lab_check($names('tenantacme') === ['Rocket'], 'tenantacme.projects holds exactly "Rocket"');
lab_check($names('tenantglobex') === ['Moon base'], 'tenantglobex.projects holds exactly "Moon base"');
lab_check(str_contains(lab_output(), 'Current tenant: acme') && str_contains(lab_output(), 'Default connection: tenant'), 'Output shows "Current tenant: acme" and "Default connection: tenant"');
lab_check(class_exists('Plan') && in_array('CentralConnection', class_uses('Plan')) && isset($plansSeenByAcme) && $plansSeenByAcme === 2, 'Plan uses CentralConnection, so acme sees the 2 central plans');
lab_check(str_contains(lab_output(), "Table 'laravel.projects' doesn't exist"), 'Output shows the central-context error: Table \'laravel.projects\' doesn\'t exist');
`,
    real: LAB.code`
<p>Same calls in a real app; you rarely write them in controllers because the identification middleware (next lesson) does it.
You'll use them in commands, jobs, tests and tinker:</p>
<pre><code class="php">// tests/TestCase.php
protected function setUp(): void
{
    parent::setUp();
    $this->tenant = Tenant::create();
    tenancy()->initialize($this->tenant);
}

php artisan tinker
>>> Tenant::find('acme')->run(fn () => User::count());</code></pre>
<p>Config: <code>config/tenancy.php</code> → <code>'database' => ['central_connection' => env('DB_CONNECTION', 'central'), 'template_tenant_connection' => null, ...]</code>
and <code>'bootstrappers' => [DatabaseTenancyBootstrapper::class, CacheTenancyBootstrapper::class, FilesystemTenancyBootstrapper::class, QueueTenancyBootstrapper::class]</code>.
In a real request tenancy stays initialized until the request ends. Queued jobs dispatched in tenant context carry the tenant id
(<code>QueueTenancyBootstrapper</code>) and re-initialize it on the worker.</p>`,
    try: [
      LAB.code`Remove <code>use CentralConnection;</code> from Plan and run again: from inside acme, <code>Plan::count()</code> fails with "Table 'tenantacme.plans' doesn't exist".`,
      LAB.code`Inside <code>$acme->run(...)</code>, call <code>$globex->run(...)</code> and echo <code>tenant('id')</code> after the inner call: <code>run()</code> restores acme, not the central context.`,
      LAB.code`Add <code>dump(tenancy()->central(fn () => DB::getDefaultConnection()));</code> inside a tenant context: <code>central()</code> temporarily leaves the tenant.`,
    ],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 'tenancy-routes',
    title: 'Identifying the tenant from the domain',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p>In HTTP requests nobody calls <code>initialize()</code> by hand. An <strong>identification middleware</strong> reads something
from the request, finds the tenant, and initializes tenancy before your controller runs:</p>
<div class="flow"><span>GET acme.localhost/projects</span><span>Router matches /projects</span><span>PreventAccessFromCentralDomains</span><span>InitializeTenancyByDomain</span><span>domains: acme.localhost → acme</span><span>TenancyInitialized + bootstrappers</span><span>route closure (tenantacme)</span></div>
<table>
  <tr><th>Middleware</th><th>Reads</th><th>domains table holds</th></tr>
  <tr><td><code>InitializeTenancyByDomain</code></td><td><code>$request->getHost()</code></td><td><code>acme.localhost</code>, <code>app.acme.com</code></td></tr>
  <tr><td><code>InitializeTenancyBySubdomain</code></td><td>host minus a central domain</td><td><code>acme</code></td></tr>
  <tr><td><code>InitializeTenancyByPath</code></td><td>the <code>{tenant}</code> route parameter</td><td>(nothing: the id is in the URL)</td></tr>
</table>
<p>An unknown host throws <code>TenantCouldNotBeIdentifiedOnDomainException</code> ("Tenant could not be identified on domain ...").
<strong>Central domains</strong> (<code>config('tenancy.central_domains')</code>, e.g. <code>localhost</code>) serve your marketing site and
signup. <code>PreventAccessFromCentralDomains</code> returns 404 when a tenant route is hit on one of them; the package gives it
the highest middleware priority, so it runs first.</p>
<p>The app has two route files: <code>routes/web.php</code> for central routes (wrapped in <code>Route::domain($centralDomain)</code>)
and <code>routes/tenant.php</code> for tenant routes (wrapped in the tenancy middleware).</p>
<div class="note">Lab: in production a request ends with the PHP process, and tenancy ends with it. Here one script sends many requests,
so the lab's identification middleware calls <code>tenancy()->end()</code> after each response (you'll see it in the trace).</div>`,
    steps: [
      LAB.code`The starter has the tenants (acme: Rocket, Anvil; globex: Moon base) and their domains. First the central routes: loop over <code>config('tenancy.central_domains')</code> and inside <code>Route::domain($domain)->group(...)</code> register <code>Route::get('/', fn () => 'Central landing page')</code>.`,
      LAB.code`Then the tenant routes: <code>Route::middleware(['web', InitializeTenancyByDomain::class, PreventAccessFromCentralDomains::class])->group(...)</code> with <code>Route::get('/projects', ...)</code> returning exactly <code>'Projects of ' . tenant('id') . ': ' . Project::pluck('name')->join(', ')</code>.`,
      LAB.code`Visit with <code>lab_visit()</code>: <code>http://acme.localhost/projects</code>, <code>http://globex.localhost/projects</code>, <code>http://initech.localhost/projects</code> (unknown), <code>http://localhost/projects</code> (central) and <code>http://localhost/</code>.`,
      LAB.code`Read <strong>What happened</strong> for the acme request: middleware order, the domains lookup, the bootstrappers, then the (lab) end of tenancy. Compare with the two 404s: which middleware stopped them?`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

class Project extends Model
{
    protected $fillable = ['name'];
}

TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

$acme = Tenant::create(['id' => 'acme']);
$acme->domains()->create(['domain' => 'acme.localhost']);
$acme->run(function () {
    Project::create(['name' => 'Rocket']);
    Project::create(['name' => 'Anvil']);
});

$globex = Tenant::create(['id' => 'globex']);
$globex->domains()->create(['domain' => 'globex.localhost']);
$globex->run(fn () => Project::create(['name' => 'Moon base']));

/* ---- routes/web.php (central) ---- */
// TODO: for each central domain, Route::domain($domain)->group(...) with GET / → 'Central landing page'

/* ---- routes/tenant.php ---- */
// TODO: Route::middleware([...])->group(...) with GET /projects

/* ---- requests ---- */
// TODO: lab_visit() the five URLs
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

class Project extends Model
{
    protected $fillable = ['name'];
}

TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

$acme = Tenant::create(['id' => 'acme']);
$acme->domains()->create(['domain' => 'acme.localhost']);
$acme->run(function () {
    Project::create(['name' => 'Rocket']);
    Project::create(['name' => 'Anvil']);
});

$globex = Tenant::create(['id' => 'globex']);
$globex->domains()->create(['domain' => 'globex.localhost']);
$globex->run(fn () => Project::create(['name' => 'Moon base']));

/* ---- routes/web.php (central) ---- */
foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {
        Route::get('/', fn () => 'Central landing page');
    });
}

/* ---- routes/tenant.php ---- */
Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/projects', function () {
        return 'Projects of ' . tenant('id') . ': ' . Project::pluck('name')->join(', ');
    });
});

/* ---- requests ---- */
lab_visit('http://acme.localhost/projects');
lab_visit('http://globex.localhost/projects');
lab_visit('http://initech.localhost/projects');
lab_visit('http://localhost/projects');
lab_visit('http://localhost/');
`,
    hints: [
      LAB.code`Central routes: <code>foreach (config('tenancy.central_domains') as $domain) { Route::domain($domain)->group(function () { Route::get('/', fn () => 'Central landing page'); }); }</code>`,
      LAB.code`Class names work directly as middleware: <code>Route::middleware(['web', InitializeTenancyByDomain::class, PreventAccessFromCentralDomains::class])->group(function () { ... });</code>`,
      LAB.code`Inside the tenant route, <code>Project</code> has no <code>$connection</code>, so it reads the database the middleware switched to. No <code>where</code> needed.`,
    ],
    tests: LAB.code`
$o = preg_replace('/[ \t]+/', ' ', lab_output());
lab_check(str_contains($o, 'GET http://acme.localhost/projects → 200 OK') && str_contains($o, 'Projects of acme: Rocket, Anvil'), 'acme.localhost/projects → 200 "Projects of acme: Rocket, Anvil"');
lab_check(str_contains($o, 'GET http://globex.localhost/projects → 200 OK') && str_contains($o, 'Projects of globex: Moon base'), 'globex.localhost/projects → 200 "Projects of globex: Moon base"');
lab_check(str_contains($o, 'GET http://initech.localhost/projects → 404') && str_contains($o, 'Tenant could not be identified on domain initech.localhost'), 'initech.localhost/projects → 404 "Tenant could not be identified on domain initech.localhost"');
lab_check(str_contains($o, 'GET http://localhost/projects → 404'), 'localhost/projects → 404 (tenant route on a central domain)');
lab_check(str_contains($o, 'GET http://localhost/ → 200 OK') && str_contains($o, 'Central landing page'), 'localhost/ → 200 "Central landing page"');
$ok = class_exists('Project');
if ($ok) {
    Router::instance()->trace = false;
    $r = Kernel::handle(Request::create('http://globex.localhost/projects'));
    Router::instance()->trace = true;
    lab_check($r->getStatusCode() === 200 && !str_contains($r->getContent(), 'Rocket') && !tenancy()->initialized, 'A fresh request to globex never shows acme data, and tenancy ends after it');
}
`,
    real: LAB.code`
<pre><code class="php">// config/tenancy.php
'central_domains' => ['127.0.0.1', 'localhost', 'myapp.test'],

// routes/tenant.php (published by tenancy:install, loaded by TenancyServiceProvider)
Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/projects', [ProjectController::class, 'index']);
});

// bootstrap/app.php (Laravel 11/12): central routes only on central domains
->withRouting(using: function () {
    foreach (config('tenancy.central_domains') as $domain) {
        Route::middleware('web')->domain($domain)->group(base_path('routes/web.php'));
    }
})</code></pre>
<p>Locally, <code>*.localhost</code> resolves to 127.0.0.1 in most browsers; with Herd/Valet use <code>acme.myapp.test</code>.
The identification exception is not an HTTP exception in the real package: set <code>InitializeTenancyByDomain::$onFail = fn ($e, $request, $next) => abort(404);</code>
(or redirect) in <code>TenancyServiceProvider::boot()</code>. For subdomains store only <code>acme</code> in <code>domains</code> and use <code>InitializeTenancyBySubdomain</code>.</p>`,
    try: [
      LAB.code`Swap the two middleware in the array. The trace still shows PreventAccessFromCentralDomains first: the package sorts it to the top.`,
      LAB.code`Remove <code>PreventAccessFromCentralDomains::class</code> and visit <code>http://localhost/projects</code> again: now the domain lookup fails instead ("could not be identified on domain localhost").`,
      LAB.code`Before the requests, add <code>InitializeTenancyByDomain::$onFail = fn ($e, $request, $next) => redirect('http://localhost/');</code> and visit initech again: a 302 to the central site.`,
    ],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 'tenancy-single-db',
    title: 'Single-database mode with BelongsToTenant',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p>stancl/tenancy also does the strategy you built in lesson 1. Everything stays in the central database, and the package
gives you the pieces you wrote by hand:</p>
<table>
  <tr><th>Lesson 1 (by hand)</th><th>stancl/tenancy</th></tr>
  <tr><td><code>CurrentTenant::$id</code></td><td><code>tenancy()->initialize($tenant)</code>, <code>tenant()</code></td></tr>
  <tr><td>your <code>TenantScope</code></td><td><code>Stancl\Tenancy\Database\TenantScope</code>: <code>where tasks.tenant_id = tenant()->getTenantKey()</code>, only while tenancy is initialized</td></tr>
  <tr><td>your <code>bootBelongsToTenant()</code></td><td><code>BelongsToTenant</code>: adds the scope, a <code>creating</code> hook that fills <code>tenant_id</code>, and a <code>tenant()</code> relation</td></tr>
  <tr><td>a middleware you'd write</td><td><code>InitializeTenancyByDomain</code> &amp; co.</td></tr>
</table>
<div class="flow"><span>tenancy()->initialize($acme)</span><span>bootstrappers (no database one)</span><span>Task::create()</span><span>creating hook: tenant_id = 'acme'</span><span>Task::all(): where tasks.tenant_id = 'acme'</span></div>
<p>To switch the package to single-database mode you take database creation out:</p>
<ul>
  <li>the <code>Tenant</code> model does <strong>not</strong> implement <code>TenantWithDatabase</code> / use <code>HasDatabase</code>,</li>
  <li><code>DatabaseTenancyBootstrapper</code> is removed from <code>config('tenancy.bootstrappers')</code> (the default connection never changes),</li>
  <li>in a real app you also delete the <code>CreateDatabase</code> / <code>MigrateDatabase</code> / <code>DeleteDatabase</code> jobs from <code>TenancyServiceProvider</code> (the lab just skips them, you'll see "skipped" in the trace).</li>
</ul>
<div class="warn">Same limits as lesson 1: <code>DB::table()</code> and <code>Task::withoutTenancy()</code> see every tenant, and unique indexes need <code>tenant_id</code> in them.</div>`,
    steps: [
      LAB.code`Set <code>config(['tenancy.bootstrappers' => [CacheTenancyBootstrapper::class]])</code> (keep cache isolation, drop the database switch).`,
      LAB.code`Write <code>class Tenant extends BaseTenant</code> with <code>use HasDomains;</code> only. No <code>TenantWithDatabase</code>, no <code>HasDatabase</code>.`,
      LAB.code`Create the central table <code>tasks</code> with <code>id()</code>, <code>string('tenant_id')->index()</code> and <code>string('title')</code>, and a <code>Task</code> model with <code>use BelongsToTenant;</code> and <code>$fillable = ['title']</code>.`,
      LAB.code`Using <code>$acme->run(...)</code> create the tasks <code>Write invoice</code> and <code>Call client</code>; using <code>$globex->run(...)</code> create <code>Ship order</code>. Never pass <code>tenant_id</code>.`,
      LAB.code`Turn on <code>DB::traceQueries()</code>, <code>tenancy()->initialize($acme)</code>, echo <code>Acme tasks: </code> + <code>Task::pluck('title')->join(', ')</code> and <code>All tasks: </code> + <code>Task::withoutTenancy()->count()</code>, then <code>tenancy()->end()</code>. In the <strong>Database</strong> panel there is only <code>laravel</code>; the trace shows <code>where tasks.tenant_id = 'acme'</code>.`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;
use Stancl\Tenancy\Bootstrappers\CacheTenancyBootstrapper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

// config/tenancy.php
// TODO: bootstrappers = only CacheTenancyBootstrapper

// app/Models/Tenant.php
// TODO: class Tenant extends BaseTenant, with HasDomains only

// central migration
// TODO: Schema::create('tasks', ...) with id, tenant_id (string, index), title

// app/Models/Task.php
// TODO: class Task with BelongsToTenant and $fillable = ['title']

// TODO: $acme / $globex = Tenant::create([...]) with domains acme.localhost / globex.localhost

// TODO: create the tasks inside $acme->run() / $globex->run()

// TODO: initialize acme, echo "Acme tasks: ..." and "All tasks: ...", end tenancy
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;
use Stancl\Tenancy\Bootstrappers\CacheTenancyBootstrapper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

// config/tenancy.php
config(['tenancy.bootstrappers' => [CacheTenancyBootstrapper::class]]);

// app/Models/Tenant.php
class Tenant extends BaseTenant
{
    use HasDomains;
}

// central migration
Schema::create('tasks', function ($table) {
    $table->id();
    $table->string('tenant_id')->index();
    $table->string('title');
});

// app/Models/Task.php
class Task extends Model
{
    use BelongsToTenant;
    protected $fillable = ['title'];
}

$acme = Tenant::create(['id' => 'acme']);
$acme->domains()->create(['domain' => 'acme.localhost']);
$globex = Tenant::create(['id' => 'globex']);
$globex->domains()->create(['domain' => 'globex.localhost']);

$acme->run(function () {
    Task::create(['title' => 'Write invoice']);
    Task::create(['title' => 'Call client']);
});
$globex->run(fn () => Task::create(['title' => 'Ship order']));

DB::traceQueries();
tenancy()->initialize($acme);
echo 'Acme tasks: ' . Task::pluck('title')->join(', ') . "\n";
echo 'All tasks: ' . Task::withoutTenancy()->count() . "\n";
tenancy()->end();
`,
    hints: [
      LAB.code`<code>config()</code> with an array sets values: <code>config(['tenancy.bootstrappers' => [CacheTenancyBootstrapper::class]]);</code>`,
      LAB.code`If you see a database <code>tenantacme</code> in the Database panel, your Tenant still implements <code>TenantWithDatabase</code>.`,
      LAB.code`The task model is tiny: <code>class Task extends Model { use BelongsToTenant; protected $fillable = ['title']; }</code>. <code>tenant_id</code> is not fillable and doesn't need to be: the hook sets it directly.`,
      LAB.code`<code>withoutTenancy()</code> removes the <code>TenantScope</code> for one query; <code>Task::withoutGlobalScope(TenantScope::class)</code> does the same.`,
    ],
    tests: LAB.code`
lab_check(!tenancy()->initialized, 'Your code ends in the central context');
tenancy()->end();
DB::traceQueries(false);
lab_check(!DB::databaseExists('tenantacme') && !DB::databaseExists('tenantglobex') && class_exists('Tenant') && !in_array('TenantWithDatabase', class_implements('Tenant')), 'No tenant databases: Tenant does not implement TenantWithDatabase');
lab_check(!in_array('DatabaseTenancyBootstrapper', array_map(fn ($c) => (new ReflectionClass($c))->getName(), config('tenancy.bootstrappers'))), 'DatabaseTenancyBootstrapper is removed from tenancy.bootstrappers');
$rows = array_column(DB::$databases['laravel']['tasks']['rows'] ?? [], 'tenant_id', 'title');
lab_check(($rows['Write invoice'] ?? null) === 'acme' && ($rows['Call client'] ?? null) === 'acme' && ($rows['Ship order'] ?? null) === 'globex', 'laravel.tasks rows carry tenant_id acme / acme / globex');
if (class_exists('Task') && in_array('BelongsToTenant', class_uses('Task')) && tenancy()->find('globex')) {
    tenancy()->initialize('globex');
    $probe = Task::create(['title' => 'probe']);
    $titles = Task::pluck('title')->all();
    tenancy()->end();
    lab_check($probe->tenant_id === 'globex' && $titles === ['Ship order', 'probe'], 'Task uses BelongsToTenant: inside globex it fills tenant_id and only sees globex tasks');
} else lab_check(false, 'Task uses BelongsToTenant (and tenant "globex" exists)');
$o = lab_output();
lab_check(str_contains($o, 'Acme tasks: Write invoice, Call client') && str_contains($o, 'All tasks: 3'), 'Output shows "Acme tasks: Write invoice, Call client" and "All tasks: 3"');
`,
    real: LAB.code`
<p>In <code>config/tenancy.php</code> comment out <code>DatabaseTenancyBootstrapper::class</code>; in
<code>app/Providers/TenancyServiceProvider.php</code> remove the database jobs from <code>events()</code>
(keep the event keys, delete <code>Jobs\CreateDatabase</code>, <code>Jobs\MigrateDatabase</code>, <code>Jobs\DeleteDatabase</code>).
All migrations stay in <code>database/migrations</code>, with <code>$table->string('tenant_id')</code> and a foreign key to <code>tenants</code>:</p>
<pre><code class="php">$table->string('tenant_id');
$table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnUpdate()->cascadeOnDelete();
$table->unique(['tenant_id', 'slug']);   // uniqueness per tenant

// validation inside a tenant
'slug' => [Rule::unique('tasks')->where('tenant_id', tenant('id'))],</code></pre>
<p>Models that belong to a tenant only through a parent (comments of a task) use <code>BelongsToPrimaryModel</code>
instead of storing <code>tenant_id</code> again. Identification middleware works exactly as in the previous lesson.</p>`,
    try: [
      LAB.code`While acme is initialized, echo <code>DB::table('tasks')->count()</code>: 3. The query builder ignores the scope.`,
      LAB.code`After <code>tenancy()->end()</code>, run <code>Task::count()</code>: in the central context the scope adds nothing, like your lesson 1 version.`,
      LAB.code`Inside acme, <code>dump(Task::first()->tenant->id);</code> uses the <code>tenant()</code> relation the trait adds.`,
    ],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 'tenancy-migrations-cache',
    title: 'Tenant migrations, runForEach and cache isolation',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p>With a database per tenant, schema changes are your job <strong>N times</strong>. <code>php artisan tenants:migrate</code>
loops over the tenants; for each one it initializes tenancy (so the default connection points at that tenant's database),
runs the pending tenant migrations, and ends tenancy. Each tenant database has its own <code>migrations</code> table,
so it knows which files already ran (new ones get the next <code>batch</code> number).</p>
<div class="flow"><span>tenants:migrate</span><span>for each tenant: initialize</span><span>read tenantX.migrations</span><span>run pending files</span><span>insert into migrations (batch 2)</span><span>end</span></div>
<p>The same loop is available for your own code: <code>Tenant::all()->runForEach(fn (Tenant $tenant) => ...)</code>
(<code>Tenant::all()</code> returns a <code>TenantCollection</code>), or <code>tenancy()->runForMultiple($ids, $callback)</code>.
Use it for data fixes, seeding, reports.</p>
<p>Databases aren't the only shared resource. Cache keys like <code>dashboard-stats</code> would collide between tenants.
<code>CacheTenancyBootstrapper</code> scopes every cache call to the tenant: the real package adds a cache <strong>tag</strong>
<code>tenant{id}</code> (so it needs a taggable store like Redis); the lab prefixes the keys, which you can see in the store.
<code>FilesystemTenancyBootstrapper</code> does the same for <code>storage_path()</code> and disks.</p>`,
    steps: [
      LAB.code`The starter creates acme and globex with the first migration (projects). Now a feature needs a <code>status</code> column. Register <code>2024_02_01_000000_add_status_to_projects_table</code>: <code>Schema::table('projects', fn ($table) => $table->string('status')->default('active'))</code>.`,
      LAB.code`Run it for every tenant: <code>Artisan::call('tenants:migrate');</code> and <code>echo Artisan::output();</code>. In the Database panel each <code>migrations</code> table now has a batch 2 row.`,
      LAB.code`Seed a welcome project in every tenant: <code>Tenant::all()->runForEach(function (Tenant $tenant) { ... })</code> creating a Project named <code>'Welcome to ' . $tenant->id</code>.`,
      LAB.code`Cache isolation: inside <code>$acme->run(...)</code> call <code>Cache::put('theme', 'dark')</code>. Then set <code>$fromAcme</code>, <code>$fromGlobex</code> (via each tenant's <code>run()</code>) and <code>$fromCentral</code> (no tenant) to <code>Cache::get('theme')</code>, and echo them.`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

class Project extends Model
{
    protected $fillable = ['name'];
}

// database/migrations/tenant/2024_01_01_000000_create_projects_table.php
TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

$acme = Tenant::create(['id' => 'acme']);
$globex = Tenant::create(['id' => 'globex']);

// ---- weeks later: a new tenant migration ----
// TODO: TenantMigrations::add('2024_02_01_000000_add_status_to_projects_table', ...)

// TODO: Artisan::call('tenants:migrate'); echo Artisan::output();

// TODO: Tenant::all()->runForEach(...) creating "Welcome to <id>" in every tenant

// ---- cache isolation ----
// TODO: put 'theme' => 'dark' in acme's cache
$fromAcme = null;
$fromGlobex = null;
$fromCentral = null;
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

class Project extends Model
{
    protected $fillable = ['name'];
}

TenantMigrations::add('2024_01_01_000000_create_projects_table', function () {
    Schema::create('projects', function ($table) {
        $table->id();
        $table->string('name');
        $table->timestamps();
    });
});

$acme = Tenant::create(['id' => 'acme']);
$globex = Tenant::create(['id' => 'globex']);

// database/migrations/tenant/2024_02_01_000000_add_status_to_projects_table.php
TenantMigrations::add('2024_02_01_000000_add_status_to_projects_table', function () {
    Schema::table('projects', function ($table) {
        $table->string('status')->default('active');
    });
});

Artisan::call('tenants:migrate');
echo Artisan::output();

Tenant::all()->runForEach(function (Tenant $tenant) {
    Project::create(['name' => 'Welcome to ' . $tenant->id]);
});

$acme->run(fn () => Cache::put('theme', 'dark'));

$fromAcme = $acme->run(fn () => Cache::get('theme'));
$fromGlobex = $globex->run(fn () => Cache::get('theme'));
$fromCentral = Cache::get('theme');

echo 'acme: ' . var_export($fromAcme, true) . ', globex: ' . var_export($fromGlobex, true) . ', central: ' . var_export($fromCentral, true) . "\n";
`,
    hints: [
      LAB.code`<code>Schema::table()</code> changes an existing table. Inside the migration it runs on the default connection, which <code>tenants:migrate</code> points at each tenant in turn.`,
      LAB.code`<code>Artisan::call()</code> returns the exit code; the text is in <code>Artisan::output()</code>. Run it a second time and it says "Nothing to migrate."`,
      LAB.code`<code>Tenant::all()->runForEach(function (Tenant $tenant) { Project::create(['name' => 'Welcome to ' . $tenant->id]); });</code>`,
      LAB.code`<code>run()</code> returns the callback's result: <code>$fromGlobex = $globex->run(fn () => Cache::get('theme'));</code>`,
    ],
    tests: LAB.code`
tenancy()->end();
$cols = fn ($db) => array_keys(DB::$databases[$db]['projects']['columns'] ?? []);
lab_check(in_array('status', $cols('tenantacme')) && in_array('status', $cols('tenantglobex')), 'Both tenant databases have projects.status (the new migration ran everywhere)');
$mig = fn ($db) => array_column(DB::$databases[$db]['migrations']['rows'] ?? [], 'batch', 'migration');
lab_check(($mig('tenantacme')['2024_02_01_000000_add_status_to_projects_table'] ?? null) === 2 && ($mig('tenantglobex')['2024_02_01_000000_add_status_to_projects_table'] ?? null) === 2, 'Each tenant migrations table records the new migration in batch 2');
$names = fn ($db) => array_column(DB::$databases[$db]['projects']['rows'] ?? [], 'name');
lab_check(in_array('Welcome to acme', $names('tenantacme')) && in_array('Welcome to globex', $names('tenantglobex')) && !in_array('Welcome to globex', $names('tenantacme')), 'runForEach created "Welcome to acme" in tenantacme and "Welcome to globex" in tenantglobex');
lab_check(str_contains(lab_output(), 'Migrated: 2024_02_01_000000_add_status_to_projects_table'), 'Artisan::output() was echoed (shows the migrated file)');
lab_check(isset($fromAcme) && $fromAcme === 'dark' && $fromGlobex === null && $fromCentral === null, 'Cache: acme reads "dark"; globex and the central context read null');
`,
    real: LAB.code`
<pre><code class="bash">php artisan make:migration add_status_to_projects_table --path=database/migrations/tenant
php artisan tenants:migrate                     # all tenants
php artisan tenants:migrate --tenants=acme      # one tenant
php artisan tenants:rollback
php artisan tenants:seed --class=TenantSeeder
php artisan tenants:run inspire                 # any artisan command, per tenant
php artisan tenants:list</code></pre>
<p>Put <code>php artisan migrate --force &amp;&amp; php artisan tenants:migrate --force</code> in your deploy script: central first, then tenants.
<code>config('tenancy.migration_parameters')</code> sets the path (<code>database/migrations/tenant</code>) and <code>seeder_parameters</code> the seeder class.</p>
<p>Cache: <code>CacheTenancyBootstrapper</code> needs a store that supports tags (redis, memcached, array). The <code>file</code> and
<code>database</code> drivers have no tags: use Redis, or drop the bootstrapper. Shared, non-tenant cache inside a tenant: <code>global_cache()</code>.</p>`,
    try: [
      LAB.code`Run <code>Artisan::call('tenants:migrate'); echo Artisan::output();</code> twice: the second run prints "Nothing to migrate." for each tenant.`,
      LAB.code`After the new migration, create <code>Tenant::create(['id' => 'initech'])</code>: its database gets both migrations in batch 1.`,
      LAB.code`<code>dump(app(CacheStore::class)->data);</code> at the end shows the stored key <code>tenantacme:theme</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: 'tenancy-capstone',
    title: 'Capstone: a SaaS signup flow',
    kind: 'php',
    prelude: ['laravel', 'tenancy'],
    intro: LAB.code`
<p>Time to put it together the way a SaaS works. The <strong>central</strong> app (<code>localhost</code>) has a signup form.
Submitting it creates a tenant, a domain and the first admin user <em>inside the tenant's database</em>, then sends the
customer to their own domain, where tenant routes take over:</p>
<div class="flow"><span>POST localhost/register</span><span>RegisterTenant action</span><span>Tenant::create → DB + migrations</span><span>domain acme.localhost</span><span>$tenant->run(): User::create in tenantacme</span><span>redirect</span><span>GET acme.localhost/dashboard</span></div>
<p>Notice which database every step touches. <code>Tenant</code> and <code>Domain</code> write to the central database
(<code>CentralConnection</code>), the user is written inside <code>run()</code> so it lands in <code>tenantacme.users</code>. The central
database never holds tenant users: two customers can both have <code>admin@example.com</code>, and deleting a tenant drops all of its data at once.</p>
<p>Putting the work in an <strong>action class</strong> (<code>RegisterTenant::handle()</code>) keeps it reusable: the route calls it,
a console command or a test can call it too. The route gets it injected by the container.</p>
<div class="note">The tenant's own data (<code>company</code>) goes in the <code>data</code> column and is available everywhere as <code>tenant('company')</code>.</div>`,
    steps: [
      LAB.code`The starter has the Tenant model, a tenant migration for <code>users</code> (name, email) and a <code>User</code> model. Write <code>class RegisterTenant</code> with <code>public function handle(string $company, string $email): Tenant</code>.`,
      LAB.code`In <code>handle()</code>: <code>$id = Str::slug($company)</code>; create the tenant with <code>['id' => $id, 'company' => $company]</code>; create its domain <code>$id . '.localhost'</code>; inside <code>$tenant->run(...)</code> create <code>User::create(['name' => 'Admin', 'email' => $email])</code>; return the tenant.`,
      LAB.code`Central route (inside the central-domains loop): <code>Route::post('/register', function (Request $request, RegisterTenant $register) { ... })</code> that validates <code>company</code> (required) and <code>email</code> (required|email), calls the action and returns <code>redirect('http://' . $tenant->id . '.localhost/dashboard')</code>.`,
      LAB.code`Tenant route (with <code>InitializeTenancyByDomain</code> + <code>PreventAccessFromCentralDomains</code>): <code>GET /dashboard</code> returning exactly <code>'Welcome to ' . tenant('company') . ' | admin: ' . User::first()->email</code>.`,
      LAB.code`Run the flow: <code>lab_visit('http://localhost/register', 'POST', ['company' => 'Acme', 'email' => 'boss@acme.test'])</code>, then <code>lab_visit('http://acme.localhost/dashboard')</code>. Do the same for <code>Globex</code> / <code>hank@globex.test</code>. Check the Database panel: users only in tenant databases.`,
    ],
    starter: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

// database/migrations/tenant/2024_01_01_000000_create_users_table.php
TenantMigrations::add('2024_01_01_000000_create_users_table', function () {
    Schema::create('users', function ($table) {
        $table->id();
        $table->string('name');
        $table->string('email')->unique();
        $table->timestamps();
    });
});

// app/Models/User.php (lives in the tenant database)
class User extends Model
{
    protected $fillable = ['name', 'email'];
}

// app/Actions/RegisterTenant.php
class RegisterTenant
{
    public function handle(string $company, string $email): Tenant
    {
        // TODO: id from Str::slug($company), tenant + domain, first user inside $tenant->run()
    }
}

/* ---- routes/web.php (central) ---- */
foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {
        Route::get('/', fn () => 'Sign up for Projectly');
        // TODO: POST /register
    });
}

/* ---- routes/tenant.php ---- */
// TODO: GET /dashboard behind the tenancy middleware

/* ---- try it ---- */
// TODO: register Acme and Globex, visit both dashboards
`,
    solution: LAB.code`<?php
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}

TenantMigrations::add('2024_01_01_000000_create_users_table', function () {
    Schema::create('users', function ($table) {
        $table->id();
        $table->string('name');
        $table->string('email')->unique();
        $table->timestamps();
    });
});

class User extends Model
{
    protected $fillable = ['name', 'email'];
}

class RegisterTenant
{
    public function handle(string $company, string $email): Tenant
    {
        $id = Str::slug($company);

        $tenant = Tenant::create(['id' => $id, 'company' => $company]);
        $tenant->domains()->create(['domain' => $id . '.localhost']);

        $tenant->run(function () use ($email) {
            User::create(['name' => 'Admin', 'email' => $email]);
        });

        return $tenant;
    }
}

/* ---- routes/web.php (central) ---- */
foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {
        Route::get('/', fn () => 'Sign up for Projectly');

        Route::post('/register', function (Request $request, RegisterTenant $register) {
            $data = $request->validate([
                'company' => 'required|string',
                'email' => 'required|email',
            ]);
            $tenant = $register->handle($data['company'], $data['email']);

            return redirect('http://' . $tenant->id . '.localhost/dashboard');
        });
    });
}

/* ---- routes/tenant.php ---- */
Route::middleware([InitializeTenancyByDomain::class, PreventAccessFromCentralDomains::class])->group(function () {
    Route::get('/dashboard', function () {
        return 'Welcome to ' . tenant('company') . ' | admin: ' . User::first()->email;
    });
});

/* ---- try it ---- */
lab_visit('http://localhost/register', 'POST', ['company' => 'Acme', 'email' => 'boss@acme.test']);
lab_visit('http://acme.localhost/dashboard');
lab_visit('http://localhost/register', 'POST', ['company' => 'Globex', 'email' => 'hank@globex.test']);
lab_visit('http://globex.localhost/dashboard');
`,
    hints: [
      LAB.code`<code>Tenant::create(['id' => $id, 'company' => $company])</code>: <code>company</code> is not a column, so it goes into <code>data</code>.`,
      LAB.code`The user must be created <em>inside</em> the tenant: <code>$tenant->run(function () use ($email) { User::create(['name' => 'Admin', 'email' => $email]); });</code> (closures need <code>use</code> to see outer variables).`,
      LAB.code`Route closures get dependencies by type: <code>function (Request $request, RegisterTenant $register)</code>. <code>$request->validate([...])</code> returns the validated array.`,
      LAB.code`Tenant route: <code>Route::middleware([InitializeTenancyByDomain::class, PreventAccessFromCentralDomains::class])->group(function () { Route::get('/dashboard', fn () => 'Welcome to ' . tenant('company') . ' | admin: ' . User::first()->email); });</code>`,
    ],
    tests: LAB.code`
lab_check(!tenancy()->initialized, 'Your code ends in the central context');
tenancy()->end();
$o = preg_replace('/[ \t]+/', ' ', lab_output());
lab_check(str_contains($o, 'POST http://localhost/register → 302') && str_contains($o, 'http://acme.localhost/dashboard'), 'POST /register on localhost redirects (302) to http://acme.localhost/dashboard');
lab_check(str_contains($o, 'Welcome to Acme | admin: boss@acme.test') && str_contains($o, 'Welcome to Globex | admin: hank@globex.test'), 'Each dashboard shows its own company and admin');
lab_check(!isset(DB::$databases['laravel']['users']) && in_array('boss@acme.test', array_column(DB::$databases['tenantacme']['users']['rows'] ?? [], 'email')), 'Users live in the tenant databases (tenantacme.users), not in laravel');
$msg = 'RegisterTenant::handle("Initech", ...) returns tenant initech, with its database and the admin user in it';
if (class_exists('RegisterTenant') && method_exists('RegisterTenant', 'handle')) {
    Router::instance()->trace = false;
    try {
        $t = app('RegisterTenant')->handle('Initech', 'peter@initech.test');
        lab_check(is_object($t) && $t->id === 'initech' && DB::databaseExists('tenantinitech') && in_array('peter@initech.test', array_column(DB::$databases['tenantinitech']['users']['rows'] ?? [], 'email')), $msg);
    } catch (Throwable $e) {
        tenancy()->end();
        lab_check(false, $msg . '. Got: ' . $e->getMessage());
    }
    $r = Kernel::handle(Request::create('http://initech.localhost/dashboard'));
    Router::instance()->trace = true;
    lab_check($r->getStatusCode() === 200 && str_contains($r->getContent(), 'Welcome to Initech | admin: peter@initech.test'), 'initech.localhost/dashboard works right after registering');
} else lab_check(false, 'class RegisterTenant with a handle() method exists');
`,
    real: LAB.code`
<p>Same shape in a real app: <code>app/Actions/RegisterTenant.php</code>, a <code>RegisterTenantRequest</code> form request
(<code>'company' => ['required', 'string'], 'email' => ['required', 'email']</code>, plus a check that the domain is not taken),
and a controller in <code>routes/web.php</code>. Two production details:</p>
<ul>
  <li><strong>Queued pipeline</strong>: with <code>->shouldBeQueued(true)</code> the database is created later, so
  <code>$tenant->run()</code> right after <code>create()</code> would fail. Add your own job to the pipeline instead:
  <code>JobPipeline::make([CreateDatabase::class, MigrateDatabase::class, CreateTenantAdmin::class])</code>.</li>
  <li><strong>Logging the user in</strong>: sessions don't cross domains. Use the package's impersonation:
  <code>$token = tenancy()->impersonate($tenant, $user->id, '/dashboard');</code> then redirect to
  <code>http://acme.myapp.com/impersonate/{token}</code>, a tenant route that calls <code>UserImpersonation::makeResponse($token)</code>.</li>
</ul>
<p>Production domains: point a wildcard DNS record (<code>*.myapp.com</code>) at the server and issue a wildcard TLS certificate;
customers' own domains are extra rows in <code>domains</code>.</p>`,
    try: [
      LAB.code`Register <code>Acme</code> twice: the second <code>Tenant::create()</code> fails on the duplicate id (500). Guard it in the route: <code>if (Tenant::find(Str::slug($data['company']))) throw ValidationException::withMessages(['company' => 'This company is already registered.']);</code> gives a clean 422.`,
      LAB.code`Register with <code>'email' => 'nope'</code>: validation stops it with a 422 before any database is created.`,
      LAB.code`Visit <code>http://localhost/dashboard</code>: PreventAccessFromCentralDomains answers 404.`,
    ],
  },
  ],
});
