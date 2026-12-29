# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Node-backed tests: server/user text must be HTML-escaped before innerHTML rendering."""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HTML_JS = (ROOT / "frontend" / "js" / "core" / "html.js").resolve().as_uri()
ERROR_JS = (ROOT / "frontend" / "js" / "core" / "error-ui.js").resolve().as_uri()
CLAR_JS = (ROOT / "frontend" / "js" / "intake" / "clarification-panel.js").resolve().as_uri()
REVIEW_JS = (ROOT / "frontend" / "js" / "intake" / "batch-review.js").resolve().as_uri()

PAYLOAD = '<img src=x onerror=alert(1)>'


def test_error_clarification_and_batch_review_escape_html():
    script = f"""
import assert from 'node:assert/strict';
import {{ escapeHtml }} from '{HTML_JS}';
import {{ renderErrorBox }} from '{ERROR_JS}';
import {{ renderClarificationPanel }} from '{CLAR_JS}';
import {{ renderBatchReview }} from '{REVIEW_JS}';

const payload = {PAYLOAD!r};
assert.equal(escapeHtml(payload), '&lt;img src=x onerror=alert(1)&gt;');
assert.equal(escapeHtml(null), '');

const errBox = renderErrorBox(payload);
assert.ok(!errBox.includes('<img'), 'error box must not inject raw HTML');
assert.ok(errBox.includes('&lt;img'), 'error box must render escaped text');

const clar = renderClarificationPanel({{
  pending: true,
  question_text: payload,
  item_id: 'i"1',
  field_name: 'budget'
}});
assert.ok(!clar.includes('<img'), 'clarification question must not inject raw HTML');
assert.ok(clar.includes('data-item-id="i&quot;1"'), 'attributes must be escaped');

const review = renderBatchReview({{
  id: 'b1',
  version: 1,
  summary: payload,
  relations: [{{ relation_type: 'depends_on', confirmation_state: 'pending', explanation: payload }}],
  items: [{{
    id: 'it1',
    title: payload,
    status: 'READY',
    category: 'repair',
    priority_score: 1,
    urgency: 'normal',
    budget_max_paise: 0,
    preferred_date: null,
    original_date_phrase: null,
    location_alias_hint: payload,
    safety_flags: [payload]
  }}]
}});
assert.ok(!review.includes('<img'), 'batch review must not inject raw HTML');
assert.ok(review.includes('&lt;img'), 'batch review must render escaped text');
console.log('html-escape-ok');
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    assert "html-escape-ok" in res.stdout


MEMORY_JS = (ROOT / "frontend" / "js" / "modules" / "memory.js").resolve().as_uri()
APPT_JS = (ROOT / "frontend" / "js" / "modules" / "appointments.js").resolve().as_uri()
APPROVAL_JS = (ROOT / "frontend" / "js" / "components" / "approval-dialog.js").resolve().as_uri()
LOCSEL_JS = (ROOT / "frontend" / "js" / "intake" / "location-selector.js").resolve().as_uri()
EVIDENCE_JS = (ROOT / "frontend" / "js" / "intake" / "evidence-viewer.js").resolve().as_uri()
STORE_JS = (ROOT / "frontend" / "js" / "core" / "state-store.js").resolve().as_uri()


def test_memory_appointments_approval_location_evidence_escape_html():
    """HEAL-001: sites, appointments, approval dialog, site selector and evidence must escape HTML."""
    script = f"""
import assert from 'node:assert/strict';
import {{ setState }} from '{STORE_JS}';
import {{ renderMemoryView }} from '{MEMORY_JS}';
import {{ renderAppointmentsView }} from '{APPT_JS}';
import {{ renderApprovalDialog }} from '{APPROVAL_JS}';
import {{ renderLocationSelector }} from '{LOCSEL_JS}';
import {{ renderEvidenceViewer }} from '{EVIDENCE_JS}';

const payload = {PAYLOAD!r};

setState({{
  locations: [{{ id: 'l1', alias: payload, location_type: 'HOME', locality: payload, city: payload, has_encrypted_secret: false }}]
}});
const memory = renderMemoryView();
assert.ok(!memory.includes('<img'), 'saved sites must not inject raw HTML');
assert.ok(memory.includes('&lt;img'), 'saved sites must render escaped text');

setState({{
  activeBatch: {{ id: 'b1', items: [{{ id: 'i1', category: 'repair', title: payload, preferred_date: payload, time_window: payload }}] }}
}});
const appts = renderAppointmentsView();
assert.ok(!appts.includes('<img'), 'appointments must not inject raw HTML');
assert.ok(appts.includes('&lt;img'), 'appointments must render escaped text');

const dialog = renderApprovalDialog({{ id: 'a"1', risk_class: payload, summary: payload }});
assert.ok(!dialog.includes('<img'), 'approval dialog must not inject raw HTML');
assert.ok(dialog.includes('data-approval-id="a&quot;1"'), 'approval id attribute must be escaped');

const sel = renderLocationSelector([{{ id: 'l"1', alias: payload, locality: payload, city: 'Surat' }}]);
assert.ok(!sel.includes('<img'), 'location selector must not inject raw HTML');
assert.ok(sel.includes('value="l&quot;1"'), 'location id attribute must be escaped');

const evidence = renderEvidenceViewer({{ note: payload }});
assert.ok(!evidence.includes('<img'), 'evidence viewer must not inject raw HTML');
assert.ok(evidence.includes('&lt;img'), 'evidence viewer must render escaped text');
console.log('html-escape-extra-ok');
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    assert "html-escape-extra-ok" in res.stdout
