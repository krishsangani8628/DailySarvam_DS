import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { testVendors, screenCandidates } from '../js/service-engine.js';

let hasPython = true;
try { execFileSync('python3', ['--version'], { stdio: 'ignore' }); } catch { hasPython = false; }

const PY = `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("vs", "api/vendor_search.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
data = json.loads(sys.stdin.read())
rows = m.screen_candidates(data["request"], data["vendors"])
print(json.dumps([{"vendor_id": r["vendor_id"], "rank": r["rank"], "score": r["score"], "gate_status": r["gate_status"], "gate_reasons": r["gate_reasons"], "status": r["status"]} for r in rows]))
`;

test('python vendor_search gives the same screening as js/service-engine.js', { skip: !hasPython }, () => {
  const request = { service_type: 'plumbing', radius_km: 10, min_experience_years: 3, budget_max_inr: 2000, budget_target_inr: 1200 };
  const vendors = testVendors();
  const out = execFileSync('python3', ['-c', PY], { input: JSON.stringify({ request, vendors }) }).toString();
  const py = JSON.parse(out);
  const js = screenCandidates(request, vendors).map((r) => ({
    vendor_id: r.vendor_id, rank: r.rank, score: r.score, gate_status: r.gate_status,
    gate_reasons: r.gate_reasons, status: r.status
  }));
  assert.deepEqual(py, js);
});

test('python vendor_search: auth, size limit and error masking are present', () => {
  const src = fs.readFileSync('api/vendor_search.py', 'utf8');
  assert.match(src, /UNAUTHENTICATED/);
  assert.match(src, /def verify_user/);
  assert.match(src, /MAX_BODY/);
  assert.match(src, /MAX_VENDORS/);
  assert.doesNotMatch(src, /print\(/);
});

test('python file has no third-party imports (stdlib only, no requirements.txt needed)', () => {
  const src = fs.readFileSync('api/vendor_search.py', 'utf8');
  const imports = [...src.matchAll(/^(?:import|from)\s+([a-zA-Z_][\w.]*)/gm)].map((m) => m[1].split('.')[0]);
  const stdlib = new Set(['json', 'math', 'os', 'urllib', 'http', 'base64', 're']);
  for (const i of imports) assert.ok(stdlib.has(i), i);
});
