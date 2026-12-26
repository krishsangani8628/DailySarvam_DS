import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const TABLES = ['profiles', 'workspaces', 'workspace_members', 'commitments', 'learning_sessions', 'api_usage'];

test('migration: RLS is enabled on every table and every table has policies', () => {
  const sql = read('supabase/migrations/0001_init.sql');
  for (const t of TABLES) {
    assert.match(sql, new RegExp(`alter table public\\.${t}\\s+enable row level security`, 'i'), `RLS missing: ${t}`);
    assert.match(sql, new RegExp(`create policy \\w+ on public\\.${t}`, 'i'), `policy missing: ${t}`);
  }
  assert.match(sql, /security definer/i);
  assert.match(sql, /rollback/i);
  assert.match(sql, /on_auth_user_created/i);
});

test('migration: policies never fall back to `using (true)`', () => {
  const sql = read('supabase/migrations/0001_init.sql').replace(/\s+/g, ' ');
  assert.doesNotMatch(sql, /using \(true\)/i);
  assert.doesNotMatch(sql, /with check \(true\)/i);
  assert.match(sql, /is_member\(workspace_id\)/);
  assert.match(sql, /user_id = auth\.uid\(\)/);
});

test('no secret material is committed anywhere', () => {
  const files = walk(root).filter((f) => /\.(js|json|html|md|sql|example|css)$/.test(f) || path.basename(f) === '.env.example');
  const patterns = [/sk_[A-Za-z0-9]{12,}/, /eyJ[A-Za-z0-9_-]{20,}/, /SUPABASE_SERVICE_ROLE_KEY\s*=\s*\S+/];
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8');
    for (const re of patterns) assert.doesNotMatch(s, re, `${path.relative(root, f)} matches ${re}`);
  }
});

test('.env.example lists variable NAMES only', () => {
  const lines = read('.env.example').split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
  assert.ok(lines.length >= 3);
  for (const l of lines) assert.match(l, /^[A-Z][A-Z0-9_]*=$/, l);
});

test('browser code never calls Sarvam directly and never reads the API key', () => {
  for (const f of fs.readdirSync(path.join(root, 'js'))) {
    // strip comments: they may name the env var to warn against using it
    const code = read(`js/${f}`).replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /api\.sarvam\.ai/, f);
    assert.doesNotMatch(code, /SARVAM_API_KEY/, f);
    assert.doesNotMatch(code, /service_role/i, f);
  }
});

test('proxy: bearer token required, quota enforced, errors masked, no body logging', () => {
  const s = read('api/sarvam-proxy.js');
  assert.match(s, /status: 401|json\(res, 401/);
  assert.match(s, /evaluateQuota/);
  assert.match(s, /QUOTA_EXCEEDED/);
  assert.match(s, /maskError/);
  assert.match(s, /MAX_TEXT/);
  assert.match(s, /MAX_AUDIO_B64/);
  assert.doesNotMatch(s, /console\.(log|error)\([^)]*(body|transcript|text|audio)/i);
  assert.doesNotMatch(s, /process\.env\.SUPABASE_SERVICE_ROLE_KEY/);
});

test('config.js ships placeholders, not real values', () => {
  const s = read('js/config.js');
  assert.match(s, /YOUR-PROJECT\.supabase\.co/);
  assert.match(s, /YOUR_SUPABASE_ANON_KEY/);
});

test('app.js has no stacked click listeners (delegation is assigned, not added)', () => {
  const s = read('js/app.js');
  assert.doesNotMatch(s, /main\.addEventListener\('click'/);
  assert.match(s, /function setMainClick/);
  assert.doesNotMatch(read('js/workspace.js'), /main\.addEventListener\('click'/);
});
