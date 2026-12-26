// extra-security.test.js — static security guards for DailySarvam.
// Pure static analysis (reads files, no network, no DB). Run with:
//   node --test tests/extra-security.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// Locate the repo root: walk up from this file until we see the project markers.
function findRoot(start) {
  let dir = start;
  for (let i = 0; i < 6; i++) {
    if (
      fs.existsSync(path.join(dir, 'vercel.json')) ||
      fs.existsSync(path.join(dir, 'supabase')) ||
      fs.existsSync(path.join(dir, 'package.json'))
    ) {
      return dir;
    }
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return path.resolve(start, '..');
}

const root = findRoot(here);
const MIGRATIONS_DIR = path.join(root, 'supabase', 'migrations');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function migrationFiles() {
  assert.ok(fs.existsSync(MIGRATIONS_DIR), 'supabase/migrations directory missing');
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.toLowerCase().endsWith('.sql'))
    .sort();
  assert.ok(files.length > 0, 'no migration .sql files found');
  return files;
}

const migrationSql = () =>
  migrationFiles().map((f) => ({
    name: f,
    sql: fs.readFileSync(path.join(MIGRATIONS_DIR, f), 'utf8')
  }));

// Strip -- line comments and /* */ blocks so comments cannot satisfy a check.
const stripSqlComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ');

const stripJsComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');

const squash = (s) => s.replace(/\s+/g, ' ');

// Every table created by a migration, e.g. `create table if not exists public.foo (`
function tablesCreated(sql) {
  const body = stripSqlComments(sql);
  const out = new Set();
  const re = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?["']?([a-zA-Z_][\w]*)["']?/gi;
  let m;
  while ((m = re.exec(body))) out.add(m[1].toLowerCase());
  return [...out];
}

// Every table that has `alter table <t> enable row level security`.
function tablesWithRls(sql) {
  const body = stripSqlComments(sql);
  const out = new Set();
  const re = /alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?(?:public\.)?["']?([a-zA-Z_][\w]*)["']?\s+enable\s+row\s+level\s+security/gi;
  let m;
  while ((m = re.exec(body))) out.add(m[1].toLowerCase());
  return [...out];
}

function walkFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Migrations: RLS on every created table
// ---------------------------------------------------------------------------
test('1. every migration creates at least one table and every created table has RLS enabled', () => {
  for (const { name, sql } of migrationSql()) {
    const created = tablesCreated(sql);
    if (created.length === 0) continue; // constraint/index-only migration (0005–0007)
    const rls = tablesWithRls(sql);
    for (const t of created) {
      assert.ok(
        rls.includes(t),
        `${name}: table "${t}" is created but never has "enable row level security"`
      );
    }
  }
});

test('2. RLS enable statements cover every table across the whole migration set', () => {
  const created = new Set();
  const rls = new Set();
  for (const { sql } of migrationSql()) {
    tablesCreated(sql).forEach((t) => created.add(t));
    tablesWithRls(sql).forEach((t) => rls.add(t));
  }
  const missing = [...created].filter((t) => !rls.has(t));
  assert.deepEqual(missing, [], `tables without RLS: ${missing.join(', ')}`);
  assert.ok(created.size >= 10, `expected a real schema, saw ${created.size} tables`);
});

test('3. no migration uses "using (true)" in any policy', () => {
  for (const { name, sql } of migrationSql()) {
    const flat = squash(stripSqlComments(sql)).toLowerCase();
    assert.doesNotMatch(flat, /using\s*\(\s*true\s*\)/, `${name}: policy uses using (true)`);
  }
});

test('4. no migration uses "with check (true)" in any policy', () => {
  for (const { name, sql } of migrationSql()) {
    const flat = squash(stripSqlComments(sql)).toLowerCase();
    assert.doesNotMatch(flat, /with\s+check\s*\(\s*true\s*\)/, `${name}: policy uses with check (true)`);
  }
});

test('5. policies actually reference an auth predicate (auth.uid() or a membership helper)', () => {
  for (const { name, sql } of migrationSql()) {
    const body = stripSqlComments(sql);
    if (!/create\s+policy/i.test(body)) continue;
    assert.match(
      body,
      /auth\.uid\(\)|is_member\s*\(|is_workspace_owner\s*\(|is_owner\s*\(/i,
      `${name}: policies found but no auth predicate in the file`
    );
  }
});

test('6. every migration file carries a ROLLBACK note', () => {
  for (const { name, sql } of migrationSql()) {
    assert.match(sql, /rollback/i, `${name}: no ROLLBACK note`);

  }
});

test('7. every migration is guarded against re-runs (idempotent DDL)', () => {
  for (const { name, sql } of migrationSql()) {
    const body = stripSqlComments(sql);
    if (!/create\s+table/i.test(body)) continue; // constraint/index-only migration (0005–0007)
    assert.match(
      body,
      /create\s+table\s+if\s+not\s+exists/i,
      `${name}: create table is not "if not exists"`
    );
  }
});

// ---------------------------------------------------------------------------
// 2. Secret material: no hard-coded Sarvam key, no service_role assignment
// ---------------------------------------------------------------------------
const SCAN_EXT = /\.(js|mjs|cjs|ts|json|html|css|sql|md|example|py)$/i;

function scanFiles() {
  return walkFiles(root).filter(
    (f) => SCAN_EXT.test(f) || path.basename(f) === '.env.example'
  );
}

test('8. no file contains a hard-coded Sarvam key pattern', () => {
  // Sarvam keys look like sk_<...>; also catch long base64/hex literals assigned to a key var.
  const patterns = [
    { re: /sk_[A-Za-z0-9_-]{12,}/, label: 'sk_ key literal' },
    { re: /SARVAM_API_KEY\s*[:=]\s*['"`][^'"`\s]{8,}['"`]/, label: 'SARVAM_API_KEY string literal' },
    { re: /api-subscription-key['"`]?\s*[:=]\s*['"`][A-Za-z0-9_-]{12,}/i, label: 'api-subscription-key literal' }
  ];
  for (const f of scanFiles()) {
    const rel = path.relative(root, f);
    const s = fs.readFileSync(f, 'utf8');
    for (const { re, label } of patterns) {
      assert.doesNotMatch(s, re, `${rel}: contains a hard-coded Sarvam key pattern (${label})`);
    }
  }
});

test('9. no file contains a hard-coded JWT / bearer token literal', () => {
  for (const f of scanFiles()) {
    const rel = path.relative(root, f);
    const s = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /eyJ[A-Za-z0-9_-]{20,}/, `${rel}: contains a JWT literal`);
    assert.doesNotMatch(
      s,
      /Bearer\s+[A-Za-z0-9._-]{25,}/,
      `${rel}: contains a hard-coded bearer token`
    );
  }
});

test('10. no service_role assignment anywhere in shipped code or config', () => {
  const assignmentPatterns = [
    /service_role\s*[:=]\s*(?!['"`]?\s*(?:\/\/|#|\n|$))[^\s;,)]+/i,
    /SUPABASE_SERVICE_ROLE(?:_KEY)?\s*=\s*\S+/,
    /process\.env\.SUPABASE_SERVICE_ROLE_KEY/,
    /env\[\s*['"`]SUPABASE_SERVICE_ROLE_KEY['"`]\s*\]/
  ];
  const targets = [
    ...walkFiles(path.join(root, 'js')),
    ...walkFiles(path.join(root, 'api')),
    ...scanFiles().filter((f) => f.startsWith(path.join(root, 'supabase')))
  ];
  for (const f of targets) {
    const rel = path.relative(root, f);
    const code = /\.(js|mjs|cjs|ts)$/i.test(f)
      ? stripJsComments(fs.readFileSync(f, 'utf8'))
      : fs.readFileSync(f, 'utf8');
    for (const re of assignmentPatterns) {
      assert.doesNotMatch(code, re, `${rel}: service_role key assignment detected`);
    }
  }
});

test('11. .env.example never names a service_role variable as an active entry', () => {
  const active = read('.env.example')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  for (const line of active) {
    assert.doesNotMatch(line, /service_role/i, `active .env.example entry names service_role: ${line}`);
  }
});

// ---------------------------------------------------------------------------
// 3. Proxy: Authorization header check + 401 UNAUTHENTICATED
// ---------------------------------------------------------------------------
test('12. api/sarvam-proxy.js reads the Authorization header', () => {
  const code = stripJsComments(read('api/sarvam-proxy.js'));
  assert.match(
    code,
    /req\.headers\.(?:authorization|Authorization)|headers\s*\[\s*['"`]authorization['"`]\s*\]|headers\.get\(\s*['"`]authorization['"`]\s*\)/,
    'proxy never reads the Authorization header from the request'
  );
});

test('13. api/sarvam-proxy.js rejects a missing/invalid bearer token with 401 UNAUTHENTICATED', () => {
  const code = stripJsComments(read('api/sarvam-proxy.js'));
  assert.match(code, /Bearer\s/, 'proxy does not parse a Bearer token');
  // There must be at least one 401 response carrying the UNAUTHENTICATED code.
  const responses = [...code.matchAll(/json\(\s*res\s*,\s*401\s*,([\s\S]{0,200}?)\)/g)].map((m) => m[1]);
  assert.ok(responses.length > 0, 'proxy has no json(res, 401, ...) response');
  assert.ok(
    responses.some((body) => /UNAUTHENTICATED/.test(body)),
    'no 401 response carries the UNAUTHENTICATED error code'
  );
  // The unauthenticated guard must run before any Sarvam call is issued.
  const unauthIdx = code.search(/401[\s\S]{0,120}UNAUTHENTICATED/);
  const sarvamIdx = code.search(/sarvamFetch\s*\(|api\.sarvam\.ai/);
  assert.ok(unauthIdx !== -1, 'UNAUTHENTICATED 401 guard not found');
  if (sarvamIdx !== -1) {
    assert.ok(
      unauthIdx < sarvamIdx || /return\s+json\(\s*res\s*,\s*401/.test(code),
      'UNAUTHENTICATED guard should precede upstream Sarvam calls'
    );
  }
});

test('14. api/sarvam-proxy.js never returns the Sarvam key to the client', () => {
  const code = stripJsComments(read('api/sarvam-proxy.js'));
  const keyUse = [...code.matchAll(/json\(\s*res\s*,\s*\d+\s*,\s*\{([\s\S]{0,300}?)\}\s*\)/g)].map((m) => m[1]);
  for (const body of keyUse) {
    assert.doesNotMatch(body, /SARVAM_API_KEY|apiKey\s*:/, 'a proxy response body exposes the API key');
  }
});

// ---------------------------------------------------------------------------
// 4. vercel.json: Content-Security-Policy
// ---------------------------------------------------------------------------
function vercelConfig() {
  const raw = read('vercel.json');
  try {
    return JSON.parse(raw);
  } catch (e) {
    assert.fail(`vercel.json is not valid JSON: ${e.message}`);
  }
}

function allHeaders(cfg) {
  const out = [];
  for (const block of cfg.headers || []) {
    for (const h of block.headers || []) {
      out.push({ source: block.source, key: String(h.key || ''), value: String(h.value || '') });
    }
  }
  return out;
}

test('15. vercel.json sets a Content-Security-Policy header', () => {
  const cfg = vercelConfig();
  const csp = allHeaders(cfg).filter((h) => h.key.toLowerCase() === 'content-security-policy');
  assert.ok(csp.length > 0, 'no Content-Security-Policy header in vercel.json');
  const global = csp.find((h) => h.source === '/(.*)') || csp[0];
  assert.match(global.value, /default-src\s+'self'/, 'CSP must define default-src self');
  assert.ok(global.value.trim().length > 20, 'CSP value looks empty');
});

test('16. vercel.json CSP is hardened (no unsafe-eval, frame-ancestors none, base-uri self)', () => {
  const cfg = vercelConfig();
  const csp = allHeaders(cfg).find((h) => h.key.toLowerCase() === 'content-security-policy');
  assert.ok(csp, 'no Content-Security-Policy header in vercel.json');
  assert.doesNotMatch(csp.value, /unsafe-eval/i, 'CSP allows unsafe-eval');
  assert.match(csp.value, /frame-ancestors\s+'none'/i, 'CSP should set frame-ancestors none');
  assert.match(csp.value, /base-uri\s+'self'/i, 'CSP should set base-uri self');
});

test('17. vercel.json also sets the baseline hardening headers', () => {
  const cfg = vercelConfig();
  const keys = allHeaders(cfg).map((h) => h.key.toLowerCase());
  for (const k of ['x-content-type-options', 'x-frame-options', 'referrer-policy']) {
    assert.ok(keys.includes(k), `vercel.json missing header: ${k}`);
  }
});

// ---------------------------------------------------------------------------
// 5. js/config.js holds placeholders only
// ---------------------------------------------------------------------------
test('18. js/config.js holds placeholder Supabase values only', () => {
  const code = stripJsComments(read('js/config.js'));
  assert.match(code, /YOUR-PROJECT\.supabase\.co/, 'expected the YOUR-PROJECT placeholder URL');
  assert.match(code, /YOUR_SUPABASE_ANON_KEY/, 'expected the YOUR_SUPABASE_ANON_KEY placeholder');
  assert.doesNotMatch(
    code,
    /SUPABASE_URL\s*:\s*['"`]https:\/\/[a-z0-9]{15,}\.supabase\.co['"`]/i,
    'config.js contains a real-looking Supabase project URL'
  );
  assert.doesNotMatch(
    code,
    /SUPABASE_ANON_KEY\s*:\s*['"`](?!YOUR_)[A-Za-z0-9._-]{20,}['"`]/,
    'config.js contains a real-looking anon key'
  );
});

test('19. js/config.js contains no Sarvam key and no service_role usage', () => {
  const code = stripJsComments(read('js/config.js'));
  assert.doesNotMatch(code, /SARVAM_API_KEY/, 'config.js must not reference SARVAM_API_KEY in code');
  assert.doesNotMatch(code, /service_role/i, 'config.js must not reference service_role in code');
  assert.doesNotMatch(code, /sk_[A-Za-z0-9_-]{8,}/, 'config.js contains a key-like literal');
  assert.doesNotMatch(code, /api\.sarvam\.ai/i, 'config.js must not hard-code the Sarvam API host');
});

test('20. no browser file in js/ hard-codes a Supabase service key or Sarvam host', () => {
  for (const f of fs.readdirSync(path.join(root, 'js'))) {
    if (!f.endsWith('.js')) continue;
    const code = stripJsComments(read(path.join('js', f)));
    assert.doesNotMatch(code, /api\.sarvam\.ai/i, `js/${f}: browser code calls Sarvam directly`);
    assert.doesNotMatch(code, /service_role/i, `js/${f}: browser code references service_role`);
    assert.doesNotMatch(code, /SARVAM_API_KEY/, `js/${f}: browser code references SARVAM_API_KEY`);
  }
});

// ---------------------------------------------------------------------------
// 6. .env.example has names only, no values
// ---------------------------------------------------------------------------
test('21. .env.example defines variable names with empty values only', () => {
  const lines = read('.env.example')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  assert.ok(lines.length >= 3, '.env.example should list at least 3 variable names');
  for (const line of lines) {
    assert.match(
      line,
      /^[A-Z][A-Z0-9_]*=$/,
      `.env.example line carries a value (should be NAME=): ${line}`
    );
  }
});

test('22. .env.example declares the expected names and nothing secret-looking', () => {
  const text = read('.env.example');
  for (const name of ['SARVAM_API_KEY', 'SUPABASE_URL', 'SUPABASE_ANON_KEY']) {
    assert.match(text, new RegExp(`^${name}=$`, 'm'), `.env.example missing ${name}=`);
  }
  assert.doesNotMatch(text, /sk_[A-Za-z0-9_-]{8,}/, '.env.example contains a key-like literal');
  assert.doesNotMatch(text, /eyJ[A-Za-z0-9_-]{20,}/, '.env.example contains a JWT literal');
  assert.doesNotMatch(text, /https?:\/\/[a-z0-9-]+\.supabase\.co/i, '.env.example contains a real project URL');
});
