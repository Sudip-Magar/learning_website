/* Spatie laravel-permission (v6): roles & permissions, learned by coding them.
   Every lesson runs on Laravel Lite + a faithful mini version of the package (preludes/spatie.php.txt).
   Watch the Database panel (the 5 package tables) and the What happened panel (why a check passed). */
LAB.track({
  id: 'spatie',
  title: 'Spatie Permission',
  blurb: 'Roles and permissions with spatie/laravel-permission: the 5 tables, the Gate hook, middleware, Blade and the cache.',
  lessons: [

  /* ------------------------------------------------------------------ 1 */
  {
    id: 'spatie-install',
    title: 'Install: 5 tables, roles & permissions',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p><strong>spatie/laravel-permission</strong> is mostly <em>data</em>: one migration with five tables, two Eloquent
models (<code>Role</code>, <code>Permission</code>) and one trait (<code>HasRoles</code>) that you add to your <code>User</code> model.</p>
<ul>
  <li><code>permissions</code> (id, name, guard_name): one row per thing someone may do, e.g. <code>edit articles</code>.</li>
  <li><code>roles</code> (id, name, guard_name): named bundles, e.g. <code>writer</code>.</li>
  <li><code>role_has_permissions</code> (permission_id, role_id): which role bundles which permission.</li>
  <li><code>model_has_roles</code> (role_id, model_type, model_id): which <em>model</em> has which role.</li>
  <li><code>model_has_permissions</code> (permission_id, model_type, model_id): permissions given <em>directly</em> to a model.</li>
</ul>
<div class="flow"><span>users</span><span>model_has_roles</span><span>roles</span><span>role_has_permissions</span><span>permissions</span></div>
<div class="flow"><span>users</span><span>model_has_permissions</span><span>permissions</span></div>
<p>The two <code>model_has_*</code> tables are <strong>polymorphic</strong>: <code>model_type</code> stores the class name
(<code>App\Models\User</code> in a real app, <code>User</code> here), so any model (a <code>Team</code>, an API client...) can hold roles.
<code>HasRoles</code> defines <code>roles()</code> and <code>permissions()</code> as <code>morphToMany</code> relations over those tables.</p>
<p><code>guard_name</code> ties a role or permission to an auth guard (<code>web</code> by default). Name + guard are unique, so
<code>Permission::create()</code> first looks the name up and throws <code>PermissionAlreadyExists</code> if it is taken
(<code>Role::create()</code> throws <code>RoleAlreadyExists</code>).</p>
<div class="note">Permissions are plain strings you invent. Convention: lowercase "verb noun" like <code>publish articles</code>. Roles group them; your code should mostly check <em>permissions</em>, not roles.</div>`,
    steps: [
      LAB.code`Import the trait at the top: <code>use Spatie\Permission\Traits\HasRoles;</code> and add <code>use HasRoles;</code> inside the <code>User</code> class. That one line gives the model <code>roles()</code>, <code>assignRole()</code>, <code>hasPermissionTo()</code>...`,
      LAB.code`Create three permissions with <code>Permission::create(['name' => '...'])</code>: <code>edit articles</code>, <code>publish articles</code>, <code>delete articles</code>.`,
      LAB.code`Create two roles and keep them in variables: <code>$writer = Role::create(['name' => 'writer']);</code> and <code>$admin</code> for <code>admin</code>.`,
      LAB.code`Try to create <code>edit articles</code> a second time inside <code>try { ... } catch (PermissionAlreadyExists $e) { echo 'Oops: ' . $e->getMessage() . "\n"; }</code> (import <code>Spatie\Permission\Exceptions\PermissionAlreadyExists</code>).`,
      LAB.code`Run it and open the <strong>Database</strong> panel: <code>permissions</code> and <code>roles</code> have rows with <code>guard_name = web</code>; the three pivot tables are still empty because nothing is assigned yet.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
// TODO 1: import Spatie\Permission\Traits\HasRoles and Spatie\Permission\Exceptions\PermissionAlreadyExists

class User extends Authenticatable
{
    // TODO 1: use HasRoles;
    protected $fillable = ['name', 'email'];
}

// TODO 2: create the permissions 'edit articles', 'publish articles', 'delete articles'

// TODO 3: create the roles 'writer' and 'admin'
$writer = null;
$admin = null;

// TODO 4: create 'edit articles' again, catch PermissionAlreadyExists and echo its message

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test']);

echo 'Permissions: ' . Permission::count() . "\n";
echo 'Roles: ' . Role::count() . "\n";
`,
    solution: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;
use Spatie\Permission\Exceptions\PermissionAlreadyExists;

class User extends Authenticatable
{
    use HasRoles;

    protected $fillable = ['name', 'email'];
}

Permission::create(['name' => 'edit articles']);
Permission::create(['name' => 'publish articles']);
Permission::create(['name' => 'delete articles']);

$writer = Role::create(['name' => 'writer']);
$admin  = Role::create(['name' => 'admin']);

try {
    Permission::create(['name' => 'edit articles']);
} catch (PermissionAlreadyExists $e) {
    echo 'Oops: ' . $e->getMessage() . "\n";
}

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test']);

echo 'Permissions: ' . Permission::count() . "\n";
echo 'Roles: ' . Role::count() . "\n";
`,
    hints: [
      LAB.code`A trait is imported with a <code>use</code> line at the top of the file <em>and</em> pulled into the class with <code>use HasRoles;</code> inside the class body.`,
      LAB.code`<code>Permission::create(['name' => 'edit articles']);</code> fills <code>guard_name</code> with <code>web</code> for you.`,
      LAB.code`The exception class lives in <code>Spatie\Permission\Exceptions\PermissionAlreadyExists</code>. Without the import, the <code>catch</code> looks for a class that does not exist and never matches.`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
lab_check(class_exists('User') && in_array('HasRoles', lab_class_uses_recursive('User'), true), 'User uses the HasRoles trait');
$__perms = DB::table('permissions')->pluck('name')->all();
sort($__perms);
lab_check($__perms === ['delete articles', 'edit articles', 'publish articles'], 'permissions table holds exactly: edit articles, publish articles, delete articles');
lab_check(DB::table('permissions')->where('guard_name', 'web')->count() === 3, "every permission has guard_name 'web'");
lab_check(isset($writer, $admin) && $writer instanceof Role && $admin instanceof Role && $writer->name === 'writer' && $admin->name === 'admin' && DB::table('roles')->count() === 2, '$writer and $admin are Role models (roles table has 2 rows)');
lab_check(str_contains(lab_output(), 'permission already exists for guard'), 'You caught PermissionAlreadyExists and echoed its message');
lab_check(isset($ana) && is_object($ana) && method_exists($ana, 'assignRole') && method_exists($ana, 'hasPermissionTo'), '$ana now has assignRole() and hasPermissionTo() (they come from HasRoles)');
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<pre><code class="bash">composer require spatie/laravel-permission
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
php artisan optimize:clear     # drop a cached config before migrating
php artisan migrate</code></pre>
<p><code>vendor:publish</code> copies two files into your app: <code>config/permission.php</code> (model classes, table names,
<code>cache.key</code> = <code>spatie.permission.cache</code>, <code>cache.expiration_time</code>, <code>teams</code>,
<code>display_permission_in_exception</code>...) and <code>database/migrations/xxxx_create_permission_tables.php</code> (the five tables).
Change table names or turn on teams in the config <strong>before</strong> you migrate.</p>
<pre><code class="php">// app/Models/User.php
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasRoles;
}</code></pre>
<p>Artisan shortcuts: <code>php artisan permission:create-permission "edit articles"</code>,
<code>php artisan permission:create-role writer web "edit articles"</code>, <code>php artisan permission:show</code>.
In the lab the migration has already run, so the tables exist before your code starts.</p>`,
    try: [
      LAB.code`Create <code>Permission::create(['name' => 'edit articles', 'guard_name' => 'api'])</code>. It works: uniqueness is name <em>plus</em> guard. Look at the new row.`,
      LAB.code`Call <code>Role::findByName('editor')</code> for a role that does not exist and read the <code>RoleDoesNotExist</code> message.`,
    ],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 'spatie-assign',
    title: 'Assigning roles & permissions',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>Every "give" method is just an <code>attach()</code> on one of the pivot tables. Knowing which table each one
writes to is most of what there is to understand:</p>
<table>
<tr><th>call</th><th>writes to</th></tr>
<tr><td><code>$role->givePermissionTo('edit articles')</code></td><td><code>role_has_permissions</code> (role_id, permission_id)</td></tr>
<tr><td><code>$user->assignRole('writer')</code></td><td><code>model_has_roles</code> (role_id, model_type, model_id)</td></tr>
<tr><td><code>$user->givePermissionTo('delete articles')</code></td><td><code>model_has_permissions</code>: a <strong>direct</strong> permission</td></tr>
<tr><td><code>$user->syncRoles('editor')</code></td><td>deletes all the user's <code>model_has_roles</code> rows, then inserts the new ones</td></tr>
<tr><td><code>$user->removeRole('writer')</code> / <code>$role->revokePermissionTo(...)</code></td><td>deletes the matching pivot row</td></tr>
</table>
<p>Arguments are flexible: names, ids, models, arrays, even a collection (<code>Permission::all()</code>). Internally the package
resolves each one (<code>Role::findByName()</code> runs a query; <code>Permission::findByName()</code> reads the <em>cached</em>
permission list, more on that in the cache lesson), checks the guard matches, skips ones already attached, then calls <code>attach()</code>.
It also forgets the loaded <code>roles</code>/<code>permissions</code> relation on the model so the next read is fresh.</p>
<p>A user's <strong>effective</strong> permissions are the union of direct ones and the ones of every role:</p>
<ul>
<li><code>getDirectPermissions()</code> / <code>getPermissionNames()</code>: only <code>model_has_permissions</code></li>
<li><code>getPermissionsViaRoles()</code>: through <code>model_has_roles</code> → <code>role_has_permissions</code></li>
<li><code>getAllPermissions()</code>: both</li>
</ul>
<div class="note">Prefer roles. Direct permissions are for exceptions ("Cleo is a writer who may also delete"). If you hand out many direct permissions, you have invented a role.</div>`,
    steps: [
      LAB.code`Give the roles their permissions: <code>writer</code> gets <code>edit articles</code>; <code>editor</code> gets <code>edit articles</code> and <code>publish articles</code>; <code>admin</code> gets every permission: <code>$admin->givePermissionTo(Permission::all());</code>`,
      LAB.code`Assign roles: <code>$ana->assignRole('writer');</code> and give Bob both <code>writer</code> and <code>editor</code> in one call.`,
      LAB.code`Bob gets promoted: replace all his roles with just <code>editor</code> using <code>$bob->syncRoles('editor');</code>`,
      LAB.code`Cleo is a <code>writer</code> who may also delete: <code>assignRole('writer')</code> and a <strong>direct</strong> <code>givePermissionTo('delete articles')</code>.`,
      LAB.code`The loop at the bottom prints each user's roles, direct and all permissions. Then open the <strong>Database</strong> panel: compare <code>role_has_permissions</code> (6 rows), <code>model_has_roles</code> (one row per user) and <code>model_has_permissions</code> (Cleo only). The <strong>What happened</strong> panel lists every insert.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles', 'delete articles'] as $name) {
    Permission::create(['name' => $name]);
}
$writer = Role::create(['name' => 'writer']);
$editor = Role::create(['name' => 'editor']);
$admin  = Role::create(['name' => 'admin']);

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test']);
$bob  = User::create(['name' => 'Bob',  'email' => 'bob@example.test']);
$cleo = User::create(['name' => 'Cleo', 'email' => 'cleo@example.test']);

// TODO 1: permissions for the roles (writer, editor, admin)

// TODO 2: Ana is a writer; Bob is a writer AND an editor (one call)

// TODO 3: Bob's roles become exactly ['editor'] (syncRoles)

// TODO 4: Cleo is a writer with a direct 'delete articles' permission

foreach ([$ana, $bob, $cleo] as $user) {
    echo $user->name . ': roles=' . $user->getRoleNames()->implode(', ')
        . ' | direct=' . $user->getPermissionNames()->implode(', ')
        . ' | all=' . $user->getAllPermissions()->pluck('name')->implode(', ') . "\n";
}
`,
    solution: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles', 'delete articles'] as $name) {
    Permission::create(['name' => $name]);
}
$writer = Role::create(['name' => 'writer']);
$editor = Role::create(['name' => 'editor']);
$admin  = Role::create(['name' => 'admin']);

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test']);
$bob  = User::create(['name' => 'Bob',  'email' => 'bob@example.test']);
$cleo = User::create(['name' => 'Cleo', 'email' => 'cleo@example.test']);

$writer->givePermissionTo('edit articles');
$editor->givePermissionTo(['edit articles', 'publish articles']);
$admin->givePermissionTo(Permission::all());

$ana->assignRole('writer');
$bob->assignRole('writer', 'editor');

$bob->syncRoles('editor');

$cleo->assignRole('writer');
$cleo->givePermissionTo('delete articles');

foreach ([$ana, $bob, $cleo] as $user) {
    echo $user->name . ': roles=' . $user->getRoleNames()->implode(', ')
        . ' | direct=' . $user->getPermissionNames()->implode(', ')
        . ' | all=' . $user->getAllPermissions()->pluck('name')->implode(', ') . "\n";
}
`,
    hints: [
      LAB.code`<code>givePermissionTo</code> and <code>assignRole</code> are variadic: <code>assignRole('writer', 'editor')</code> and <code>assignRole(['writer', 'editor'])</code> do the same.`,
      LAB.code`<code>syncRoles</code> wipes the user's existing <code>model_has_roles</code> rows first, so after it Bob is <em>only</em> an editor.`,
      LAB.code`Direct permission: call <code>givePermissionTo</code> on the <em>user</em>, not on a role: <code>$cleo->givePermissionTo('delete articles');</code>`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
$__rolePerms = function (string $role): array {
    $r = DB::table('roles')->where('name', $role)->first();
    if (!$r) return [];
    $ids = DB::table('role_has_permissions')->where('role_id', $r->id)->pluck('permission_id')->all();
    $names = DB::table('permissions')->whereIn('id', $ids)->pluck('name')->all();
    sort($names);
    return $names;
};
$__userRoles = function (string $name): array {
    $u = DB::table('users')->where('name', $name)->first();
    if (!$u) return [];
    $ids = DB::table('model_has_roles')->where('model_type', 'User')->where('model_id', $u->id)->pluck('role_id')->all();
    $names = DB::table('roles')->whereIn('id', $ids)->pluck('name')->all();
    sort($names);
    return $names;
};
lab_check($__rolePerms('writer') === ['edit articles'] && $__rolePerms('editor') === ['edit articles', 'publish articles'], 'role_has_permissions: writer → edit articles; editor → edit + publish articles');
lab_check($__rolePerms('admin') === ['delete articles', 'edit articles', 'publish articles'], 'role_has_permissions: admin has all 3 permissions');
lab_check($__userRoles('Ana') === ['writer'], "model_has_roles: Ana is a writer (model_type 'User')");
lab_check($__userRoles('Bob') === ['editor'], 'model_has_roles: after syncRoles Bob is only an editor');
$__cleo = DB::table('users')->where('name', 'Cleo')->first();
$__direct = $__cleo ? DB::table('model_has_permissions')->where('model_id', $__cleo->id)->where('model_type', 'User')->pluck('permission_id')->all() : [];
lab_check($__userRoles('Cleo') === ['writer'] && count($__direct) === 1 && DB::table('permissions')->where('id', $__direct[0])->value('name') === 'delete articles', "Cleo is a writer with ONE direct permission row: 'delete articles'");
lab_check(DB::table('model_has_permissions')->count() === 1, 'Only Cleo has a direct permission (model_has_permissions has 1 row)');
lab_check(str_contains(lab_output(), 'Cleo: roles=writer | direct=delete articles | all=edit articles, delete articles'), "Output shows Cleo's direct and combined permissions");
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<p>Same code in a real app, usually in a seeder, an admin controller, or right after registration:</p>
<pre><code class="php">// app/Http/Controllers/Auth/RegisteredUserController.php
$user = User::create($validated);
$user->assignRole('writer');

// promoting someone from an admin screen
$user->syncRoles($request->input('roles'));   // e.g. ['editor']</code></pre>
<p>In the database <code>model_type</code> holds <code>App\Models\User</code>. If you rename or move the model, those rows stop matching:
use <code>Relation::enforceMorphMap(['user' => User::class])</code> in <code>AppServiceProvider::boot()</code> to store a short alias instead.</p>
<p>Assigning a role whose <code>guard_name</code> does not match the model's guard throws <code>GuardDoesNotMatch</code>, a classic problem
when an API guard (<code>sanctum</code>, <code>api</code>) is involved. Roles and permissions are looked up by name for the model's default guard.</p>`,
    try: [
      LAB.code`Call <code>$ana->assignRole('writer')</code> twice. The trace says nothing was inserted the second time: the package diffs against existing rows.`,
      LAB.code`Add <code>$ana->removeRole('writer');</code> at the end and watch Ana's row disappear from <code>model_has_roles</code>.`,
      LAB.code`Try <code>$ana->assignRole('reviewer')</code> (a role that does not exist) and read the exception.`,
    ],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 'spatie-checking',
    title: 'Checking: hasRole, hasPermissionTo & can()',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p><strong>Role checks</strong> are simple: the trait loads the user's <code>roles</code> relation (one query on <code>model_has_roles</code>
joined to <code>roles</code>, then kept on the model) and compares names.</p>
<ul>
<li><code>hasRole('writer')</code>, also <code>hasRole('writer|editor')</code> or an array: true if <em>any</em> matches</li>
<li><code>hasAnyRole('writer', 'editor')</code>, <code>hasAllRoles(['writer', 'editor'])</code>, <code>hasExactRoles([...])</code></li>
</ul>
<p><strong>Permission checks</strong> do more. <code>$user->hasPermissionTo('publish articles')</code>:</p>
<div class="flow"><span>Permission::findByName() (from cache)</span><span>direct? model_has_permissions</span><span>via role? permission->roles ∩ user->roles</span><span>true / false</span></div>
<p>If no permission has that name, <code>hasPermissionTo</code> <strong>throws</strong> <code>PermissionDoesNotExist</code>. That is on purpose:
a typo in a permission name should crash loudly, not silently deny. <code>checkPermissionTo()</code> is the same check but returns
<code>false</code> instead of throwing.</p>
<p><strong>How <code>$user->can()</code> reaches the package.</strong> <code>can()</code> belongs to Laravel (the <code>Authorizable</code> trait), not to Spatie.
At boot, the package's service provider registers a <code>Gate::before()</code> callback:</p>
<pre><code class="php">Gate::before(function ($user, $ability) {
    return $user->checkPermissionTo($ability) ?: null;
});</code></pre>
<p>So <code>can('publish articles')</code>, <code>Gate::allows()</code>, <code>@can</code>, <code>$this->authorize()</code> and the <code>can:</code> middleware all ask the package first.
It returns <code>true</code> (allowed, the Gate stops) or <code>null</code> ("no opinion", the Gate goes on to its own <code>Gate::define</code> abilities and policies).
It never returns <code>false</code>, which is why your policies still work. Unknown ability names don't throw here: <code>checkPermissionTo</code> is used.</p>`,
    steps: [
      LAB.code`Role checks: set <code>$anaIsWriter = $ana->hasRole('writer');</code>, <code>$anaIsStaff = $ana->hasAnyRole('editor', 'admin');</code> and <code>$bobHasBoth = $bob->hasAllRoles(['writer', 'editor']);</code>`,
      LAB.code`Permission checks: <code>$anaCanEdit = $ana->hasPermissionTo('edit articles');</code> (via her role), <code>$anaCanPublish</code> for <code>publish articles</code>, and <code>$cleoCanDelete</code> for Cleo's direct <code>delete articles</code>.`,
      LAB.code`Through Laravel's Gate: <code>$viaCan = $ana->can('edit articles');</code> Then log Bob in with <code>Auth::login($bob);</code> and set <code>$gateSays = Gate::allows('publish articles');</code>`,
      LAB.code`A typo: wrap <code>$ana->hasPermissionTo('fly to the moon')</code> in <code>try</code>/<code>catch (PermissionDoesNotExist $e)</code> and store <code>$e->getMessage()</code> in <code>$error</code>. Then set <code>$canFly = $ana->can('fly to the moon');</code> (no exception: false).`,
      LAB.code`Read the <strong>What happened</strong> panel from top to bottom: each <code>hasPermissionTo</code> line says <em>why</em> (direct or via which role), and each <code>can()</code> shows Spatie's <code>Gate::before</code> hook deciding before the Gate does.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;
use Spatie\Permission\Exceptions\PermissionDoesNotExist;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles', 'delete articles'] as $name) {
    Permission::create(['name' => $name]);
}
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test'])->assignRole('writer');
$bob  = User::create(['name' => 'Bob',  'email' => 'bob@example.test'])->assignRole('writer', 'editor');
$cleo = User::create(['name' => 'Cleo', 'email' => 'cleo@example.test'])->givePermissionTo('delete articles');

// TODO 1: role checks
$anaIsWriter = null;
$anaIsStaff  = null;   // editor or admin?
$bobHasBoth  = null;   // writer AND editor?

// TODO 2: permission checks
$anaCanEdit    = null;
$anaCanPublish = null;
$cleoCanDelete = null;

// TODO 3: through the Gate
$viaCan   = null;      // $ana->can(...)
$gateSays = null;      // Auth::login($bob); Gate::allows(...)

// TODO 4: an unknown permission name
$error  = null;
$canFly = null;

dump(compact('anaIsWriter', 'anaIsStaff', 'bobHasBoth', 'anaCanEdit', 'anaCanPublish', 'cleoCanDelete', 'viaCan', 'gateSays', 'canFly'));
echo "Error: $error\n";
`,
    solution: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;
use Spatie\Permission\Exceptions\PermissionDoesNotExist;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles', 'delete articles'] as $name) {
    Permission::create(['name' => $name]);
}
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test'])->assignRole('writer');
$bob  = User::create(['name' => 'Bob',  'email' => 'bob@example.test'])->assignRole('writer', 'editor');
$cleo = User::create(['name' => 'Cleo', 'email' => 'cleo@example.test'])->givePermissionTo('delete articles');

$anaIsWriter = $ana->hasRole('writer');
$anaIsStaff  = $ana->hasAnyRole('editor', 'admin');
$bobHasBoth  = $bob->hasAllRoles(['writer', 'editor']);

$anaCanEdit    = $ana->hasPermissionTo('edit articles');
$anaCanPublish = $ana->hasPermissionTo('publish articles');
$cleoCanDelete = $cleo->hasPermissionTo('delete articles');

$viaCan = $ana->can('edit articles');
Auth::login($bob);
$gateSays = Gate::allows('publish articles');

try {
    $ana->hasPermissionTo('fly to the moon');
} catch (PermissionDoesNotExist $e) {
    $error = $e->getMessage();
}
$canFly = $ana->can('fly to the moon');

dump(compact('anaIsWriter', 'anaIsStaff', 'bobHasBoth', 'anaCanEdit', 'anaCanPublish', 'cleoCanDelete', 'viaCan', 'gateSays', 'canFly'));
echo "Error: $error\n";
`,
    hints: [
      LAB.code`<code>hasAnyRole</code> takes several arguments (or one array); <code>hasAllRoles</code> takes one array (or a pipe string <code>'writer|editor'</code>).`,
      LAB.code`<code>Gate::allows()</code> checks the <em>logged-in</em> user, so call <code>Auth::login($bob)</code> first. <code>$user->can()</code> works on any user object.`,
      LAB.code`<code>try { $ana->hasPermissionTo('fly to the moon'); } catch (PermissionDoesNotExist $e) { $error = $e->getMessage(); }</code>`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
lab_check(($anaIsWriter ?? null) === true && ($anaIsStaff ?? null) === false && ($bobHasBoth ?? null) === true, 'Role checks: $anaIsWriter true, $anaIsStaff false, $bobHasBoth true');
lab_check(($anaCanEdit ?? null) === true && ($anaCanPublish ?? null) === false, 'hasPermissionTo: Ana can edit (via writer) but not publish');
lab_check(($cleoCanDelete ?? null) === true, "hasPermissionTo: Cleo's direct permission counts ($cleoCanDelete is true)");
lab_check(($viaCan ?? null) === true && ($gateSays ?? null) === true, '$ana->can() and Gate::allows() for logged-in Bob both answer true through the package');
lab_check(is_string($error ?? null) && str_contains($error, 'There is no permission named') && str_contains($error, 'fly to the moon'), '$error holds the PermissionDoesNotExist message');
lab_check(($canFly ?? null) === false, 'can() with an unknown name returns false instead of throwing');
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<p>In a real app you mostly check <strong>permissions</strong> through Laravel's own API, which the package plugs into:</p>
<pre><code class="php">// controller
$this->authorize('publish articles');            // 403 if not allowed
if ($request->user()->can('publish articles')) { ... }

// anywhere
Gate::allows('publish articles');
$user->hasPermissionTo('publish articles');       // throws on typos
$user->checkPermissionTo('publish articles');     // false on typos</code></pre>
<p>The <code>Gate::before</code> hook is registered by <code>PermissionServiceProvider</code> when
<code>config('permission.register_permission_check_method')</code> is <code>true</code> (the default).
Role checks (<code>hasRole</code>) are fine for UI and routing, but code that checks "is editor" breaks the day you add a
"senior editor" role. "Can publish articles" keeps working.</p>`,
    try: [
      LAB.code`Add <code>Gate::define('publish articles', fn () => false);</code> before the checks. Bob is still allowed: the package's <code>before</code> hook answers first.`,
      LAB.code`Call <code>$ana->hasAnyPermission(['publish articles', 'edit articles'])</code> and <code>$ana->hasAllPermissions([...])</code> and compare.`,
      LAB.code`Turn on <code>DB::traceQueries();</code> at the top and count how few queries the checks need.`,
    ],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 'spatie-middleware',
    title: 'Protecting routes with role: and permission:',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>The package ships three route middleware. You register them under short aliases, then use them like any other
middleware with parameters after a colon. A <strong>pipe</strong> means "any of":</p>
<pre><code class="php">->middleware('role:admin')                       // RoleMiddleware
->middleware('role:editor|admin')                // any of these roles
->middleware('permission:publish articles')      // PermissionMiddleware
->middleware('role_or_permission:admin|publish articles')</code></pre>
<p>Laravel splits <code>'role:editor|admin'</code> at the colon and calls <code>RoleMiddleware::handle($request, $next, 'editor|admin')</code>
(a comma would start a second parameter: the guard). Inside, the middleware does:</p>
<div class="flow"><span>Auth user?</span><span>no → 403 "User is not logged in."</span></div>
<div class="flow"><span>RoleMiddleware</span><span>$user->hasAnyRole([...])</span><span>no → UnauthorizedException::forRoles → 403</span></div>
<div class="flow"><span>PermissionMiddleware</span><span>$user->canAny([...]) (the Gate!)</span><span>no → UnauthorizedException::forPermissions → 403</span></div>
<p><code>UnauthorizedException</code> extends Symfony's <code>HttpException</code> with status 403, so Laravel's exception handler turns it into a
403 response with messages like <em>User does not have the right roles.</em> The request never reaches your controller.</p>
<div class="note">Because <code>PermissionMiddleware</code> goes through <code>canAny()</code>, it respects every <code>Gate::before</code>, including a super-admin rule. <code>RoleMiddleware</code> only looks at role rows.</div>
<p>Note the difference from <code>auth</code>: a guest gets 403 here, not a redirect to login. Put <code>auth</code> in front if you want the redirect.</p>`,
    steps: [
      LAB.code`Protect <code>GET /articles/create</code> (returns <code>'New article form'</code>) with <code>->middleware('permission:edit articles')</code>.`,
      LAB.code`Add <code>POST /articles/{id}/publish</code> (returns <code>'Published!'</code>) protected by <code>permission:publish articles</code>.`,
      LAB.code`Add <code>GET /admin</code> (returns <code>'Admin dashboard'</code>) with <code>role:admin</code>, and a group <code>Route::middleware('role:editor|admin')->group(function () { ... });</code> containing <code>GET /review</code> (returns <code>'Review queue'</code>).`,
      LAB.code`Visit the routes with <code>lab_visit()</code> as a guest, then <code>Auth::login($ana)</code> (writer), <code>$eve</code> (editor) and <code>$max</code> (admin). The output shows 200 vs 403 and the exact message.`,
      LAB.code`Open <strong>What happened</strong>: for each request you see the middleware run, the role or Gate check it made, and <code>UnauthorizedException → HTTP 403</code> when it failed.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');
Role::create(['name' => 'admin'])->givePermissionTo(Permission::all());

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');

// (bootstrap/app.php in a real app: the lab already registered the aliases
//  'role', 'permission' and 'role_or_permission' for you)

// TODO 1: protect this route with permission:edit articles
Route::get('/articles/create', fn () => 'New article form');

// TODO 2: POST /articles/{id}/publish  → 'Published!'  (permission:publish articles)

// TODO 3: GET /admin → 'Admin dashboard' (role:admin)
//         and a role:editor|admin group with GET /review → 'Review queue'

lab_visit('/articles/create');            // guest

Auth::login($ana);
lab_visit('/articles/create');
lab_visit('/articles/1/publish', 'POST');
lab_visit('/review');

// TODO 4: log in $eve and visit /articles/1/publish (POST), /review and /admin
//         then log in $max and visit /admin
`,
    solution: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');
Role::create(['name' => 'admin'])->givePermissionTo(Permission::all());

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');

Route::get('/articles/create', fn () => 'New article form')
    ->middleware('permission:edit articles');

Route::post('/articles/{id}/publish', fn (string $id) => 'Published!')
    ->middleware('permission:publish articles');

Route::get('/admin', fn () => 'Admin dashboard')->middleware('role:admin');

Route::middleware('role:editor|admin')->group(function () {
    Route::get('/review', fn () => 'Review queue');
});

lab_visit('/articles/create');            // guest

Auth::login($ana);
lab_visit('/articles/create');
lab_visit('/articles/1/publish', 'POST');
lab_visit('/review');

Auth::login($eve);
lab_visit('/articles/1/publish', 'POST');
lab_visit('/review');
lab_visit('/admin');

Auth::login($max);
lab_visit('/admin');
`,
    hints: [
      LAB.code`Middleware is chained on the route definition: <code>Route::get('/admin', fn () => 'Admin dashboard')->middleware('role:admin');</code>`,
      LAB.code`For a POST route use <code>Route::post(...)</code> and visit it with <code>lab_visit('/articles/1/publish', 'POST')</code>. The closure may take the <code>$id</code> parameter, or ignore it.`,
      LAB.code`Group: <code>Route::middleware('role:editor|admin')->group(function () { Route::get('/review', fn () => 'Review queue'); });</code>`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
$__hit = function ($name, string $uri, string $method = 'GET') {
    $u = $name ? User::where('name', $name)->first() : null;
    if ($u) Auth::login($u); else Auth::logout();
    return Kernel::handle(Request::create($uri, $method));
};
if (class_exists('User')) {
    $__g = $__hit(null, '/articles/create');
    lab_check($__g->getStatusCode() === 403 && $__g->getContent() === 'User is not logged in.', 'Guest on /articles/create → 403 "User is not logged in."');
    lab_check($__hit('Ana', '/articles/create')->getStatusCode() === 200 && $__hit('Ana', '/articles/1/publish', 'POST')->getStatusCode() === 403, 'Ana (writer): /articles/create 200, POST /articles/1/publish 403');
    $__e = $__hit('Eve', '/articles/1/publish', 'POST');
    lab_check($__e->getStatusCode() === 200 && $__e->getContent() === 'Published!', "Eve (editor): POST /articles/1/publish → 200 'Published!'");
    lab_check($__hit('Eve', '/review')->getStatusCode() === 200 && $__hit('Max', '/review')->getStatusCode() === 200 && $__hit('Ana', '/review')->getStatusCode() === 403, '/review: editor and admin 200, writer 403');
    $__a = $__hit('Eve', '/admin');
    lab_check($__a->getStatusCode() === 403 && $__a->getContent() === 'User does not have the right roles.' && $__hit('Max', '/admin')->getStatusCode() === 200, '/admin: Eve 403 "User does not have the right roles.", Max 200');
} else lab_check(false, 'User class exists');
lab_check(str_contains(lab_output(), 'POST /articles/1/publish  →  200') && str_contains(lab_output(), 'GET /admin  →  200'), 'Your own lab_visit() calls show the editor publishing and the admin entering /admin');
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<p>Laravel 11+ has no <code>Kernel.php</code>; register the aliases in <code>bootstrap/app.php</code>:</p>
<pre><code class="php">->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
        'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
        'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
    ]);
})</code></pre>
<p>Then in <code>routes/web.php</code>, usually behind <code>auth</code> so guests are redirected to login instead of getting a 403:</p>
<pre><code class="php">Route::middleware(['auth', 'role:editor|admin'])->group(function () {
    Route::get('/review', [ReviewController::class, 'index']);
});
Route::post('/articles/{article}/publish', PublishArticleController::class)
    ->middleware(['auth', 'permission:publish articles']);
// or, without the alias:
->middleware(RoleMiddleware::using('admin'))</code></pre>
<p>To show the required roles in the 403 message, set <code>display_role_in_exception</code> / <code>display_permission_in_exception</code> in <code>config/permission.php</code> (keep them off in production). Customize the 403 page in <code>bootstrap/app.php</code> with <code>$exceptions->render(fn (UnauthorizedException $e) => ...)</code>.</p>`,
    try: [
      LAB.code`Use <code>role_or_permission:admin|publish articles</code> on <code>/review</code> and check that Eve still gets in through her permission.`,
      LAB.code`Add <code>Config::set('permission.display_role_in_exception', true);</code> at the top and read the 403 message again.`,
      LAB.code`Put <code>->middleware(['auth', 'role:admin'])</code> on <code>/admin</code> and visit it as a guest: now <code>auth</code> answers first (401 here, a redirect to login in a real app).`,
    ],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 'spatie-blade',
    title: 'Blade: @role, @hasanyrole & @can',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>The package's service provider registers a handful of Blade directives with <code>Blade::directive()</code>. They are pure
compile-time sugar: each one turns into an <code>if</code> around a call to a small static helper:</p>
<pre><code class="php">@role('admin')   →   &lt;?php if(\Spatie\Permission\PermissionServiceProvider::bladeMethodWrapper('hasRole', 'admin')): ?&gt;
@endrole         →   &lt;?php endif; ?&gt;

// bladeMethodWrapper($method, $role, $guard = null):
return auth($guard)->check() && auth($guard)->user()->{$method}($role);</code></pre>
<p>So every directive checks the <strong>logged-in</strong> user (a guest always gets false) and calls the trait method you already know:</p>
<table>
<tr><th>directive</th><th>calls</th></tr>
<tr><td><code>@role</code> / <code>@elserole</code> / <code>@endrole</code>, <code>@hasrole</code></td><td><code>hasRole()</code></td></tr>
<tr><td><code>@hasanyrole('writer|editor')</code> … <code>@endhasanyrole</code></td><td><code>hasAnyRole()</code></td></tr>
<tr><td><code>@hasallroles([...])</code> … <code>@endhasallroles</code></td><td><code>hasAllRoles()</code></td></tr>
<tr><td><code>@unlessrole('admin')</code> … <code>@endunlessrole</code></td><td><code>! hasRole()</code></td></tr>
</table>
<p>There is no <code>@permission</code> directive because you don't need one: Laravel's own <code>@can('publish articles')</code> compiles to
<code>Gate::check(...)</code>, and the package's <code>Gate::before</code> hook answers it. Use <code>@can</code> for features and <code>@role</code> only for things
that really are about the role (a badge, a role-specific menu).</p>
<div class="warn">Hiding a button is not security. The route behind it still needs its <code>permission:</code> middleware or <code>authorize()</code> call.</div>`,
    steps: [
      LAB.code`First see the compiler at work: <code>echo Blade::compileString("@role('admin') Hi @endrole") . "\n";</code>`,
      LAB.code`In the <code>dashboard</code> template, add a <code>@role('admin')</code> … <code>@elserole('editor')</code> … <code>@else</code> … <code>@endrole</code> block that shows <code>Admin panel</code>, <code>Review queue</code> or <code>Your drafts</code>.`,
      LAB.code`Add <code>@can('publish articles')</code> <code>&lt;button&gt;Publish&lt;/button&gt;</code> <code>@endcan</code>.`,
      LAB.code`Add <code>@hasanyrole('writer|editor')</code> with a <code>Write an article</code> link, and <code>@unlessrole('admin')</code> with the text <code>Ask an admin for more access</code>.`,
      LAB.code`The loop at the bottom logs in each user and renders the view. Compare the three dashboards, then read <strong>What happened</strong>: every directive left a <code>hasRole</code>/<code>hasAnyRole</code> line, and <code>@can</code> went through the Gate.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\View;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');
Role::create(['name' => 'admin'])->givePermissionTo(Permission::all());

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');

// TODO 1: echo what @role('admin') compiles to (Blade::compileString)

// resources/views/dashboard.blade.php
View::add('dashboard', <<<'BLADE'
<h1>Hi {{ auth()->user()->name }}</h1>
{{-- TODO 2: @role('admin') Admin panel / @elserole('editor') Review queue / @else Your drafts / @endrole --}}
{{-- TODO 3: @can('publish articles') <button>Publish</button> @endcan --}}
{{-- TODO 4: @hasanyrole('writer|editor') Write an article ... @unlessrole('admin') Ask an admin for more access --}}
BLADE);

foreach ([$ana, $eve, $max] as $user) {
    Auth::login($user);
    echo "----- {$user->name} -----\n";
    echo view('dashboard')->render() . "\n";
}
`,
    solution: LAB.code`<?php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\View;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

foreach (['edit articles', 'publish articles'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('edit articles');
Role::create(['name' => 'editor'])->givePermissionTo('edit articles', 'publish articles');
Role::create(['name' => 'admin'])->givePermissionTo(Permission::all());

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');

echo Blade::compileString("@role('admin') Hi @endrole") . "\n";

// resources/views/dashboard.blade.php
View::add('dashboard', <<<'BLADE'
<h1>Hi {{ auth()->user()->name }}</h1>
@role('admin')
  <a href="/admin">Admin panel</a>
@elserole('editor')
  <a href="/review">Review queue</a>
@else
  <a href="/drafts">Your drafts</a>
@endrole
@can('publish articles')
  <button>Publish</button>
@endcan
@hasanyrole('writer|editor')
  <a href="/articles/create">Write an article</a>
@endhasanyrole
@unlessrole('admin')
  <small>Ask an admin for more access</small>
@endunlessrole
BLADE);

foreach ([$ana, $eve, $max] as $user) {
    Auth::login($user);
    echo "----- {$user->name} -----\n";
    echo view('dashboard')->render() . "\n";
}
`,
    hints: [
      LAB.code`<code>@role</code> blocks can use Blade's plain <code>@else</code> because they compile to an ordinary <code>if</code>.`,
      LAB.code`Each opening directive has its own closing one: <code>@endrole</code>, <code>@endcan</code>, <code>@endhasanyrole</code>, <code>@endunlessrole</code>. Mixing them up (<code>@role … @endif</code>) works by accident but is confusing; keep them paired.`,
      LAB.code`Pipe syntax inside one string means "any of": <code>@hasanyrole('writer|editor')</code>.`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
lab_check(str_contains(lab_output(), "bladeMethodWrapper('hasRole', 'admin')"), 'You echoed the compiled @role directive (it calls bladeMethodWrapper)');
$__tpl = View::$views['dashboard'] ?? '';
lab_check(str_contains($__tpl, '@role(') && str_contains($__tpl, '@elserole(') && str_contains($__tpl, '@can(') && str_contains($__tpl, '@hasanyrole(') && str_contains($__tpl, '@unlessrole('), 'The dashboard template uses @role, @elserole, @can, @hasanyrole and @unlessrole');
$__as = function (string $name) {
    $u = class_exists('User') ? User::where('name', $name)->first() : null;
    if (!$u) return '';
    Auth::login($u);
    try { return view('dashboard')->render(); } catch (\Throwable $e) { return ''; }
};
$__a = $__as('Ana'); $__e = $__as('Eve'); $__m = $__as('Max');
lab_check(str_contains($__a, 'Your drafts') && str_contains($__a, 'Write an article') && !str_contains($__a, 'Publish') && str_contains($__a, 'Ask an admin'), 'Ana (writer) sees: Your drafts, Write an article, Ask an admin; no Publish button');
lab_check(str_contains($__e, 'Review queue') && str_contains($__e, 'Publish') && str_contains($__e, 'Write an article') && !str_contains($__e, 'Admin panel'), 'Eve (editor) sees: Review queue, Publish, Write an article');
lab_check(str_contains($__m, 'Admin panel') && str_contains($__m, 'Publish') && !str_contains($__m, 'Write an article') && !str_contains($__m, 'Ask an admin'), 'Max (admin) sees: Admin panel and Publish only');
Auth::logout();
lab_check(class_exists('User') && !str_contains((function () { try { return view('dashboard')->render(); } catch (\Throwable $e) { return 'error'; } })(), 'Publish'), 'A guest sees none of the protected parts');
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<p>The directives are available as soon as the package is installed (registered in <code>PermissionServiceProvider::boot()</code>).
In <code>resources/views/layouts/navigation.blade.php</code>:</p>
<pre><code class="php">@can('publish articles')
    &lt;x-nav-link :href="route('articles.review')"&gt;Review&lt;/x-nav-link&gt;
@endcan

@hasanyrole('editor|admin')
    &lt;span class="badge"&gt;Staff&lt;/span&gt;
@endhasanyrole</code></pre>
<p>Also available: <code>@hasexactroles</code>, <code>@haspermission('publish articles')</code> (prefer <code>@can</code>), and a guard as second
argument: <code>@role('admin', 'api')</code>. Compiled views are cached in <code>storage/framework/views</code>; <code>php artisan view:clear</code> rebuilds them.
For Livewire/Inertia front-ends, send <code>$user->getAllPermissions()->pluck('name')</code> to the client and hide things there, but keep the server checks.</p>`,
    try: [
      LAB.code`Add <code>Auth::logout();</code> and render once more as a guest: every role block is skipped because <code>bladeMethodWrapper</code> checks <code>auth()->check()</code> first.`,
      LAB.code`Echo <code>Blade::compileString("@can('publish articles') x @endcan")</code> and compare it with the compiled <code>@role</code>.`,
    ],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 'spatie-super-admin',
    title: 'Super admin & policies with permissions',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>Laravel's Gate asks, in order: every <code>Gate::before</code> callback, then <code>Gate::define</code> abilities / policies, then <code>Gate::after</code>.
The first callback that returns something other than <code>null</code> wins.</p>
<div class="flow"><span>$user->can('update', $post)</span><span>Spatie before: is 'update' a permission? no → null</span><span>your before: Super Admin? → true / null</span><span>PostPolicy::update()</span></div>
<p><strong>Super admin.</strong> Don't give a "Super Admin" role every permission (you would have to remember to add new ones). Instead let it
pass every Gate check:</p>
<pre><code class="php">Gate::before(function ($user, $ability) {
    return $user->hasRole('Super Admin') ? true : null;
});</code></pre>
<p>It must return <code>null</code>, not <code>false</code>, for everyone else: <code>false</code> would deny every ability before policies or the package's own hook get a say
(the package's hook is registered first, so it still answers plain permission checks, but every policy would be skipped).
Since it is a Gate rule, it covers <code>can()</code>, <code>@can</code>, <code>authorize()</code> and the <code>permission:</code> middleware, but <strong>not</strong>
<code>hasPermissionTo()</code> or <code>role:</code> middleware, which never ask the Gate.</p>
<p><strong>Policies + permissions.</strong> A permission answers "may this person edit posts at all?". Ownership rules ("their own post") need the
model, which is what policies are for. Combine them: inside the policy, ask for a permission with <code>$user->can('edit any post')</code>
(which reaches the package through its Gate hook) and fall back to an ownership check.</p>`,
    steps: [
      LAB.code`Register the super-admin rule with <code>Gate::before(...)</code> exactly as above. The role <code>Super Admin</code> already exists and has <strong>no</strong> permissions.`,
      LAB.code`Write <code>class PostPolicy</code> with <code>public function update(User $user, Post $post): bool</code> returning <code>$user->can('edit any post') || $post->user_id === $user->id</code>.`,
      LAB.code`Register it: <code>Gate::policy(Post::class, PostPolicy::class);</code>`,
      LAB.code`Fill in the variables: <code>$rootCanAnything</code> (<code>$root->can('launch the rockets')</code>), <code>$anaOwn</code> (Ana updating her post), <code>$anaOther</code> (Ana updating Eve's post), <code>$eveAny</code> (Eve, an editor with <code>edit any post</code>, updating Ana's post), <code>$rootPost</code> (root updating Eve's post).`,
      LAB.code`In <strong>What happened</strong>, follow one <code>can('update', $post)</code>: Spatie's hook says null (no permission is called <code>update</code>), your super-admin hook decides or passes, then <code>PostPolicy::update()</code> runs.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->foreignId('user_id');
    $table->timestamps();
});
class Post extends Model
{
    protected $fillable = ['title', 'user_id'];
}

foreach (['create posts', 'edit any post'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('create posts');
Role::create(['name' => 'editor'])->givePermissionTo('create posts', 'edit any post');
Role::create(['name' => 'Super Admin']);   // no permissions on purpose

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test'])->assignRole('writer');
$eve  = User::create(['name' => 'Eve',  'email' => 'eve@example.test'])->assignRole('editor');
$root = User::create(['name' => 'Root', 'email' => 'root@example.test'])->assignRole('Super Admin');

$anaPost = Post::create(['title' => "Ana's draft", 'user_id' => $ana->id]);
$evePost = Post::create(['title' => "Eve's news", 'user_id' => $eve->id]);

// TODO 1: Gate::before super-admin rule (return true or null)

// TODO 2: class PostPolicy with update(User $user, Post $post): bool

// TODO 3: Gate::policy(Post::class, PostPolicy::class);

// TODO 4
$rootCanAnything = null;
$anaOwn   = null;
$anaOther = null;
$eveAny   = null;
$rootPost = null;

dump(compact('rootCanAnything', 'anaOwn', 'anaOther', 'eveAny', 'rootPost'));
`,
    solution: LAB.code`<?php
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->foreignId('user_id');
    $table->timestamps();
});
class Post extends Model
{
    protected $fillable = ['title', 'user_id'];
}

foreach (['create posts', 'edit any post'] as $name) Permission::create(['name' => $name]);
Role::create(['name' => 'writer'])->givePermissionTo('create posts');
Role::create(['name' => 'editor'])->givePermissionTo('create posts', 'edit any post');
Role::create(['name' => 'Super Admin']);   // no permissions on purpose

$ana  = User::create(['name' => 'Ana',  'email' => 'ana@example.test'])->assignRole('writer');
$eve  = User::create(['name' => 'Eve',  'email' => 'eve@example.test'])->assignRole('editor');
$root = User::create(['name' => 'Root', 'email' => 'root@example.test'])->assignRole('Super Admin');

$anaPost = Post::create(['title' => "Ana's draft", 'user_id' => $ana->id]);
$evePost = Post::create(['title' => "Eve's news", 'user_id' => $eve->id]);

// app/Providers/AppServiceProvider.php, boot()
Gate::before(function ($user, $ability) {
    return $user->hasRole('Super Admin') ? true : null;
});

// app/Policies/PostPolicy.php
class PostPolicy
{
    public function update(User $user, Post $post): bool
    {
        return $user->can('edit any post') || $post->user_id === $user->id;
    }
}

Gate::policy(Post::class, PostPolicy::class);

$rootCanAnything = $root->can('launch the rockets');
$anaOwn   = $ana->can('update', $anaPost);
$anaOther = $ana->can('update', $evePost);
$eveAny   = $eve->can('update', $anaPost);
$rootPost = $root->can('update', $evePost);

dump(compact('rootCanAnything', 'anaOwn', 'anaOther', 'eveAny', 'rootPost'));
`,
    hints: [
      LAB.code`The ternary must end in <code>null</code>: <code>return $user->hasRole('Super Admin') ? true : null;</code>`,
      LAB.code`Policy methods receive the user first, then the model: <code>public function update(User $user, Post $post): bool</code>.`,
      LAB.code`<code>$ana->can('update', $anaPost)</code> passes the post as the argument; the Gate finds <code>PostPolicy</code> because you registered it for <code>Post::class</code>.`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
lab_check(class_exists('PostPolicy') && method_exists('PostPolicy', 'update'), 'PostPolicy::update() exists');
lab_check((app(GateManager::class)->policies['Post'] ?? null) === 'PostPolicy', 'PostPolicy is registered for Post with Gate::policy()');
lab_check(count(app(GateManager::class)->before) >= 2, "You added a Gate::before callback (the package's own hook is the first one)");
lab_check(($rootCanAnything ?? null) === true && ($rootPost ?? null) === true, 'Super Admin can do anything, even with zero permissions');
lab_check(($anaOwn ?? null) === true && ($anaOther ?? null) === false, 'Ana (writer) may update her own post but not Eve\'s');
lab_check(($eveAny ?? null) === true, "Eve may update any post (permission 'edit any post' inside the policy)");
if (class_exists('User') && class_exists('Post')) {
    $__a = User::where('name', 'Ana')->first();
    $__p = Post::where('title', "Ana's draft")->first();
    lab_check($__a && $__p && $__a->can('update', $__p) && $__a->can('create posts') && !$__a->can('launch the rockets'), 'Your before callback returns null (not false) for normal users, so policies and permissions still decide');
}
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<pre><code class="php">// app/Providers/AppServiceProvider.php
public function boot(): void
{
    Gate::before(function ($user, $ability) {
        return $user->hasRole('Super Admin') ? true : null;
    });
}</code></pre>
<p>Create the policy with <code>php artisan make:policy PostPolicy --model=Post</code>. Laravel 11+ discovers <code>app/Policies/PostPolicy.php</code>
for <code>App\Models\Post</code> automatically; <code>Gate::policy()</code> is only needed for unusual names. Use it in controllers with
<code>Gate::authorize('update', $post)</code> or on routes with <code>->can('update', 'post')</code>.</p>
<p>Alternatives: a <code>Gate::after</code> super-admin (only allows what nothing else decided), or <code>before()</code> inside a single policy.
And remember <code>hasPermissionTo()</code> and <code>role:</code> middleware bypass the Gate, so they ignore the super-admin rule; prefer <code>can()</code> and <code>permission:</code>.</p>`,
    try: [
      LAB.code`Change the callback to return <code>false</code> instead of <code>null</code>. Ana loses access to her own post, while plain permission checks like <code>can('create posts')</code> still pass because the package's hook runs first.`,
      LAB.code`Call <code>$root->hasPermissionTo('edit any post')</code>: false. The super-admin rule only lives in the Gate.`,
      LAB.code`Add a <code>delete</code> method to the policy that only allows <code>edit any post</code> holders, and test it for Ana and Eve.`,
    ],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: 'spatie-cache',
    title: 'The permission cache & seeders',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>Every permission check starts with <code>Permission::findByName()</code>. Querying for that on every <code>@can</code> would be slow, so
<code>PermissionRegistrar</code> loads <strong>all</strong> permissions once, together with the ids of the roles that have each one
(<code>permissions</code> + <code>role_has_permissions</code>), and stores that collection in your cache under
<code>spatie.permission.cache</code> (24 hours by default). Lookups and "via role" checks then read this copy.</p>
<div class="flow"><span>hasPermissionTo()</span><span>registrar: in memory?</span><span>Cache::get('spatie.permission.cache')</span><span>miss → 2 queries → Cache::put</span></div>
<p>What is <em>not</em> cached: which roles a user has (that is the user's <code>roles</code> relation, queried per request) and roles themselves
(<code>Role::findByName</code> queries).</p>
<p><strong>Keeping it fresh.</strong> The package's own write methods flush it for you: creating/saving/deleting a <code>Role</code> or <code>Permission</code>,
<code>$role->givePermissionTo()</code>, <code>revokePermissionTo()</code>, <code>syncPermissions()</code>, <code>$permission->assignRole()</code>. They all call
<code>forgetCachedPermissions()</code>.</p>
<div class="warn"><strong>The classic gotcha:</strong> if you change <code>role_has_permissions</code> <em>behind the package's back</em> (a raw
<code>DB::table()->insert()</code>, a SQL migration, a database tool), nobody flushes the cache and checks keep using the old data until it expires.
Fix: <code>app(PermissionRegistrar::class)->forgetCachedPermissions()</code> or <code>php artisan permission:cache-reset</code>.</div>
<p>That is also why the documented seeder starts by resetting the cache: a seeder run against a live app must not leave a stale copy behind.
In this lab the Database panel shows the cache content as an extra table, so you can watch it go stale.</p>`,
    steps: [
      LAB.code`Write <code>class RolesAndPermissionsSeeder extends Seeder</code> with <code>public function run(): void</code>. First line: <code>app()[PermissionRegistrar::class]->forgetCachedPermissions();</code>`,
      LAB.code`In <code>run()</code> create the permissions <code>edit articles</code>, <code>publish articles</code>, <code>delete articles</code> and the roles <code>writer</code> (edit), <code>editor</code> (edit + publish), <code>admin</code> (all) with <code>Permission::findOrCreate()</code> / <code>Role::findOrCreate()</code>, so the seeder can run twice without <code>AlreadyExists</code> errors.`,
      LAB.code`Run it: <code>(new RolesAndPermissionsSeeder())->run();</code> (what <code>php artisan db:seed --class=...</code> does). Ana is then made a writer for you.`,
      LAB.code`Gotcha time: <code>$before</code> = Ana has <code>publish articles</code>? (false, and the cache is now loaded). Then insert a <code>role_has_permissions</code> row for writer + publish with <code>DB::table(...)->insert()</code>, and set <code>$stale</code> with the same check: still false!`,
      LAB.code`Call <code>app(PermissionRegistrar::class)->forgetCachedPermissions();</code> and set <code>$fresh</code>: true. Finally, <code>$writer->givePermissionTo('delete articles')</code> and set <code>$auto</code> = Ana has <code>delete articles</code>: true without any manual flush. Watch the cache table and the trace.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Database\Seeder;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

// database/seeders/RolesAndPermissionsSeeder.php
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // TODO 1: reset the cached roles and permissions

        // TODO 2: findOrCreate the 3 permissions and the roles writer / editor / admin
    }
}

// TODO 3: run the seeder

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test']);
$ana->assignRole('writer');
$writer  = Role::findByName('writer');
$publish = Permission::findByName('publish articles');

// TODO 4: $before, then a raw insert into role_has_permissions, then $stale
$before = null;
$stale  = null;

// TODO 5: forget the cache, then $fresh; then givePermissionTo + $auto
$fresh = null;
$auto  = null;

dump(compact('before', 'stale', 'fresh', 'auto'));
`,
    solution: LAB.code`<?php
use Illuminate\Database\Seeder;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

// database/seeders/RolesAndPermissionsSeeder.php
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (['edit articles', 'publish articles', 'delete articles'] as $name) {
            Permission::findOrCreate($name);
        }

        Role::findOrCreate('writer')->givePermissionTo('edit articles');
        Role::findOrCreate('editor')->givePermissionTo(['edit articles', 'publish articles']);
        Role::findOrCreate('admin')->givePermissionTo(Permission::all());
    }
}

(new RolesAndPermissionsSeeder())->run();

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test']);
$ana->assignRole('writer');
$writer  = Role::findByName('writer');
$publish = Permission::findByName('publish articles');

$before = $ana->hasPermissionTo('publish articles');   // loads the cache

// behind the package's back: no cache flush
DB::table('role_has_permissions')->insert([
    'permission_id' => $publish->id,
    'role_id' => $writer->id,
]);
$stale = $ana->hasPermissionTo('publish articles');    // still false

app(PermissionRegistrar::class)->forgetCachedPermissions();
$fresh = $ana->hasPermissionTo('publish articles');    // true

$writer->givePermissionTo('delete articles');           // flushes by itself
$auto = $ana->hasPermissionTo('delete articles');

dump(compact('before', 'stale', 'fresh', 'auto'));
`,
    hints: [
      LAB.code`<code>findOrCreate('writer')</code> returns the role either way, so you can chain <code>->givePermissionTo(...)</code> on it.`,
      LAB.code`The raw insert needs both ids: <code>DB::table('role_has_permissions')->insert(['permission_id' => $publish->id, 'role_id' => $writer->id]);</code>`,
      LAB.code`Order matters: <code>$before</code> must run before the insert (it loads the cache), and <code>$stale</code> must run before <code>forgetCachedPermissions()</code>.`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
lab_check(class_exists('RolesAndPermissionsSeeder') && method_exists('RolesAndPermissionsSeeder', 'run') && is_subclass_of('RolesAndPermissionsSeeder', 'Illuminate\Database\Seeder'), 'RolesAndPermissionsSeeder extends Seeder and has run()');
$__names = function (string $role) { $r = DB::table('roles')->where('name', $role)->first(); if (!$r) return []; $n = DB::table('permissions')->whereIn('id', DB::table('role_has_permissions')->where('role_id', $r->id)->pluck('permission_id')->all())->pluck('name')->all(); sort($n); return $n; };
lab_check($__names('editor') === ['edit articles', 'publish articles'] && $__names('admin') === ['delete articles', 'edit articles', 'publish articles'], 'Seeder: editor has edit + publish, admin has all 3');
lab_check(($before ?? null) === false && ($stale ?? null) === false, '$before and $stale are both false: the raw insert was invisible to the cached permissions');
lab_check(($fresh ?? null) === true, '$fresh is true after forgetCachedPermissions()');
lab_check(($auto ?? null) === true, "\$auto is true: \$role->givePermissionTo() flushed the cache by itself");
if (class_exists('RolesAndPermissionsSeeder')) {
    $__ok = true;
    try { (new RolesAndPermissionsSeeder())->run(); } catch (\Throwable $e) { $__ok = false; }
    app(PermissionRegistrar::class)->getPermissions();   // reload the cache so the panel still shows it
    lab_check($__ok && DB::table('roles')->count() === 3 && DB::table('permissions')->count() === 3, 'The seeder can run a second time without errors or duplicates (findOrCreate)');
}
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<pre><code class="bash">php artisan make:seeder RolesAndPermissionsSeeder
php artisan db:seed --class=RolesAndPermissionsSeeder
php artisan permission:cache-reset      # after any change made outside the package</code></pre>
<p>Call it from <code>DatabaseSeeder::run()</code> with <code>$this->call(RolesAndPermissionsSeeder::class);</code>. For production changes, many teams
put role/permission changes in a <strong>migration</strong> (using the models, not raw SQL) so every environment gets them on deploy.</p>
<p>Cache settings live in <code>config/permission.php</code>:</p>
<pre><code class="php">'cache' => [
    'expiration_time' => \DateInterval::createFromDateString('24 hours'),
    'key' => 'spatie.permission.cache',
    'store' => 'default',   // any store from config/cache.php
],</code></pre>
<p>Several apps sharing one Redis? Give each a different cache <code>prefix</code> or key. In tests, the registrar is a singleton, so call
<code>forgetCachedPermissions()</code> in <code>setUp()</code> if you seed between tests.</p>`,
    try: [
      LAB.code`Replace the raw insert with <code>$writer->givePermissionTo('publish articles')</code>: <code>$stale</code> becomes true immediately.`,
      LAB.code`Add <code>dump(Cache::get('spatie.permission.cache'));</code> to see exactly what the package stores.`,
      LAB.code`Instead of the insert, give Ana the role <code>editor</code> with a raw <code>DB::table('model_has_roles')->insert(...)</code> and call <code>$ana->refresh()</code>: no cache flush needed, because user roles are not cached.`,
    ],
  },

  /* ------------------------------------------------------------------ 8 */
  {
    id: 'spatie-capstone',
    title: 'Capstone: a mini blog admin',
    kind: 'php',
    prelude: ['laravel', 'spatie'],
    intro: LAB.code`
<p>Time to put every piece together, the way a real blog backend is wired. Three roles, five permissions:</p>
<table>
<tr><th>permission</th><th>writer</th><th>editor</th><th>admin</th></tr>
<tr><td><code>create posts</code></td><td>✓</td><td>✓</td><td>✓</td></tr>
<tr><td><code>edit own posts</code></td><td>✓</td><td>✓</td><td>✓</td></tr>
<tr><td><code>edit any post</code></td><td></td><td>✓</td><td>✓</td></tr>
<tr><td><code>publish posts</code></td><td></td><td>✓</td><td>✓</td></tr>
<tr><td><code>manage users</code></td><td></td><td></td><td>✓</td></tr>
</table>
<p>Each layer has one job:</p>
<ul>
<li><strong>Seeder</strong>: the roles/permissions data (<code>roles</code>, <code>permissions</code>, <code>role_has_permissions</code>).</li>
<li><strong>Route middleware</strong>: coarse gates that need no model, e.g. <code>permission:create posts</code>, <code>role:admin</code>.</li>
<li><strong>Policy</strong>: decisions that need the model (whose post is it?), using permissions inside.</li>
<li><strong>Controller / closure</strong>: calls <code>Gate::authorize('update', $post)</code>, which throws a 403 <code>AuthorizationException</code> if the policy says no.</li>
</ul>
<div class="flow"><span>POST /posts/2/publish</span><span>permission:publish posts</span><span>route model binding → Post #2</span><span>closure</span><span>200</span></div>
<div class="flow"><span>GET /posts/2/edit</span><span>Post #2</span><span>Gate::authorize('update') → PostPolicy</span><span>200 / 403</span></div>
<p>Then you test it the way a feature test would: log in as each user and hit the URLs.</p>`,
    steps: [
      LAB.code`Complete <code>BlogSeeder::run()</code>: reset the cache, <code>findOrCreate</code> the five permissions and the three roles with the table above (admin: <code>Permission::all()</code>).`,
      LAB.code`Complete <code>PostPolicy::update()</code>: true if the user <code>can('edit any post')</code>, or if they <code>can('edit own posts')</code> and <code>$post->user_id === $user->id</code>.`,
      LAB.code`Add the middleware: <code>GET /posts/create</code> → <code>permission:create posts</code>; <code>POST /posts/{post}/publish</code> → <code>permission:publish posts</code>; <code>GET /admin/users</code> → <code>role:admin</code>. In <code>GET /posts/{post}/edit</code> call <code>Gate::authorize('update', $post);</code> before returning.`,
      LAB.code`The visits at the bottom run as Ana (writer), Eve (editor) and Max (admin). Expected: Ana edits her post but not Eve's and cannot publish; Eve edits and publishes anything but gets 403 on <code>/admin/users</code>; Max sees the user list.`,
      LAB.code`Check the <strong>Database</strong> panel (the <code>published_at</code> column of Ana's post was set by Eve) and read why each 403 happened in <strong>What happened</strong>.`,
    ],
    starter: LAB.code`<?php
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Seeder;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->foreignId('user_id');
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});
class Post extends Model
{
    protected $fillable = ['title', 'user_id', 'published_at'];
}

class BlogSeeder extends Seeder
{
    public function run(): void
    {
        // TODO 1: reset the cache, create the 5 permissions and the roles writer / editor / admin
    }
}

class PostPolicy
{
    public function update(User $user, Post $post): bool
    {
        // TODO 2: 'edit any post', or 'edit own posts' + ownership
        return false;
    }
}
Gate::policy(Post::class, PostPolicy::class);

// TODO 3: add the middleware to these routes, and Gate::authorize() in the edit route
Route::get('/posts/create', fn () => 'New post form');
Route::get('/posts/{post}/edit', function (Post $post) {
    return "Editing: {$post->title}";
});
Route::post('/posts/{post}/publish', function (Post $post) {
    $post->update(['published_at' => now()]);
    return "Published: {$post->title}";
});
Route::get('/admin/users', function () {
    return User::all()->map(fn ($u) => $u->name . ': ' . $u->getRoleNames()->implode(', '))->implode("\n");
});

// --- seed & try it -------------------------------------------------------
(new BlogSeeder())->run();

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');
$anaPost = Post::create(['title' => 'Hello from Ana', 'user_id' => $ana->id]);
$evePost = Post::create(['title' => 'Editor notes', 'user_id' => $eve->id]);

Auth::login($ana);
lab_visit('/posts/create');
lab_visit("/posts/{$anaPost->id}/edit");
lab_visit("/posts/{$evePost->id}/edit");
lab_visit("/posts/{$anaPost->id}/publish", 'POST');

Auth::login($eve);
lab_visit("/posts/{$anaPost->id}/edit");
lab_visit("/posts/{$anaPost->id}/publish", 'POST');
lab_visit('/admin/users');

Auth::login($max);
lab_visit('/admin/users');
`,
    solution: LAB.code`<?php
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Seeder;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
    protected $fillable = ['name', 'email'];
}

Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->foreignId('user_id');
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});
class Post extends Model
{
    protected $fillable = ['title', 'user_id', 'published_at'];
}

class BlogSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (['create posts', 'edit own posts', 'edit any post', 'publish posts', 'manage users'] as $name) {
            Permission::findOrCreate($name);
        }

        Role::findOrCreate('writer')->syncPermissions(['create posts', 'edit own posts']);
        Role::findOrCreate('editor')->syncPermissions(['create posts', 'edit own posts', 'edit any post', 'publish posts']);
        Role::findOrCreate('admin')->syncPermissions(Permission::all());
    }
}

class PostPolicy
{
    public function update(User $user, Post $post): bool
    {
        if ($user->can('edit any post')) {
            return true;
        }

        return $user->can('edit own posts') && $post->user_id === $user->id;
    }
}
Gate::policy(Post::class, PostPolicy::class);

Route::get('/posts/create', fn () => 'New post form')
    ->middleware('permission:create posts');

Route::get('/posts/{post}/edit', function (Post $post) {
    Gate::authorize('update', $post);
    return "Editing: {$post->title}";
});

Route::post('/posts/{post}/publish', function (Post $post) {
    $post->update(['published_at' => now()]);
    return "Published: {$post->title}";
})->middleware('permission:publish posts');

Route::get('/admin/users', function () {
    return User::all()->map(fn ($u) => $u->name . ': ' . $u->getRoleNames()->implode(', '))->implode("\n");
})->middleware('role:admin');

// --- seed & try it -------------------------------------------------------
(new BlogSeeder())->run();

$ana = User::create(['name' => 'Ana', 'email' => 'ana@example.test'])->assignRole('writer');
$eve = User::create(['name' => 'Eve', 'email' => 'eve@example.test'])->assignRole('editor');
$max = User::create(['name' => 'Max', 'email' => 'max@example.test'])->assignRole('admin');
$anaPost = Post::create(['title' => 'Hello from Ana', 'user_id' => $ana->id]);
$evePost = Post::create(['title' => 'Editor notes', 'user_id' => $eve->id]);

Auth::login($ana);
lab_visit('/posts/create');
lab_visit("/posts/{$anaPost->id}/edit");
lab_visit("/posts/{$evePost->id}/edit");
lab_visit("/posts/{$anaPost->id}/publish", 'POST');

Auth::login($eve);
lab_visit("/posts/{$anaPost->id}/edit");
lab_visit("/posts/{$anaPost->id}/publish", 'POST');
lab_visit('/admin/users');

Auth::login($max);
lab_visit('/admin/users');
`,
    hints: [
      LAB.code`<code>syncPermissions()</code> (or <code>givePermissionTo()</code>) on the result of <code>Role::findOrCreate('writer')</code> keeps the seeder re-runnable.`,
      LAB.code`In the policy, check the broad permission first: <code>if ($user->can('edit any post')) return true;</code> then <code>return $user->can('edit own posts') && $post->user_id === $user->id;</code>`,
      LAB.code`<code>Gate::authorize('update', $post);</code> goes on the first line of the edit closure; it throws, and the framework turns that into a 403.`,
      LAB.code`Middleware is chained after the closure: <code>Route::post(..., function (Post $post) { ... })->middleware('permission:publish posts');</code>`,
    ],
    tests: LAB.code`
$__t = $GLOBALS['__lab_trace'];
$__names = function (string $role) { $r = DB::table('roles')->where('name', $role)->first(); if (!$r) return []; $n = DB::table('permissions')->whereIn('id', DB::table('role_has_permissions')->where('role_id', $r->id)->pluck('permission_id')->all())->pluck('name')->all(); sort($n); return $n; };
lab_check($__names('writer') === ['create posts', 'edit own posts'] && $__names('editor') === ['create posts', 'edit any post', 'edit own posts', 'publish posts'] && count($__names('admin')) === 5, 'Seeder: writer, editor and admin have the permissions from the table');
$__hit = function (string $name, string $uri, string $method = 'GET') {
    $u = User::where('name', $name)->first();
    Auth::login($u);
    return Kernel::handle(Request::create($uri, $method));
};
if (class_exists('User') && class_exists('Post') && User::where('name', 'Ana')->first()) {
    $__ap = Post::where('title', 'Hello from Ana')->first()->id;
    $__ep = Post::where('title', 'Editor notes')->first()->id;
    lab_check($__hit('Ana', '/posts/create')->getStatusCode() === 200 && $__hit('Ana', "/posts/$__ap/edit")->getStatusCode() === 200 && $__hit('Ana', "/posts/$__ep/edit")->getStatusCode() === 403, "Ana (writer): may create and edit her own post, 403 on Eve's post");
    lab_check($__hit('Ana', "/posts/$__ap/publish", 'POST')->getStatusCode() === 403 && $__hit('Eve', "/posts/$__ap/publish", 'POST')->getStatusCode() === 200, 'Publishing: Ana 403, Eve 200 (permission:publish posts)');
    lab_check($__hit('Eve', "/posts/$__ap/edit")->getStatusCode() === 200, "Eve (editor) may edit Ana's post (edit any post)");
    $__m = $__hit('Max', '/admin/users');
    lab_check($__hit('Eve', '/admin/users')->getStatusCode() === 403 && $__m->getStatusCode() === 200 && str_contains($__m->getContent(), 'Ana: writer'), '/admin/users: Eve 403, Max 200 with the user list');
    lab_check(Post::where('title', 'Hello from Ana')->first()->published_at !== null, "Ana's post has a published_at date (set by Eve)");
} else lab_check(false, 'User and Post exist and the users were created');
$GLOBALS['__lab_trace'] = $__t;
`,
    real: LAB.code`
<p>The same design in a real Laravel 11/12 app:</p>
<ul>
<li><code>database/seeders/BlogSeeder.php</code>, called from <code>DatabaseSeeder</code>; run with <code>php artisan db:seed</code>.</li>
<li><code>app/Policies/PostPolicy.php</code> (auto-discovered for <code>App\Models\Post</code>).</li>
<li>Middleware aliases in <code>bootstrap/app.php</code> (<code>$middleware->alias([...])</code>, see the middleware lesson).</li>
</ul>
<pre><code class="php">// routes/web.php
Route::middleware('auth')->group(function () {
    Route::get('/posts/create', [PostController::class, 'create'])->middleware('permission:create posts');
    Route::get('/posts/{post}/edit', [PostController::class, 'edit'])->can('update', 'post');
    Route::post('/posts/{post}/publish', PublishPostController::class)->middleware('permission:publish posts');
    Route::get('/admin/users', [UserController::class, 'index'])->middleware('role:admin');
});</code></pre>
<p>In a real app, <code>->can('update', 'post')</code> works because route model binding runs before the <code>can</code> middleware. The lab binds models later,
which is why the edit closure calls <code>Gate::authorize()</code> itself (the same thing <code>$this->authorize()</code> does in a controller).
Cover it with feature tests: <code>$this->actingAs($ana)->get("/posts/{$post->id}/edit")->assertForbidden();</code></p>`,
    try: [
      LAB.code`Add a <code>Gate::before</code> super-admin rule and a <code>Super Admin</code> user with no permissions: they get everything except <code>/admin/users</code>, because <code>role:</code> middleware does not ask the Gate. Swap it for <code>permission:manage users</code> and try again.`,
      LAB.code`Revoke <code>edit own posts</code> from the writer role (<code>Role::findByName('writer')->revokePermissionTo(...)</code>) and visit Ana's edit page again.`,
      LAB.code`List the editors with the query scope <code>User::role('editor')->pluck('name')</code>, and everyone who may publish with <code>User::permission('publish posts')->pluck('name')</code>.`,
    ],
  },

  ],
});
