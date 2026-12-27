/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — data layer. Supabase (Auth + Postgres + RLS) when configured,
// otherwise a localStorage "demo mode" adapter with the same API so the app
// (and the acceptance tests) still work with ₹0 and no backend.

import { CONFIG, supabaseConfigured, loadRuntimeConfig } from './config.js';

let client = null;
let loading = null;

export function isLocal() { return !supabaseConfigured(); }

export async function getClient() {
  await loadRuntimeConfig();
  if (!supabaseConfigured()) return null;
  if (client) return client;
  if (!loading) {
    loading = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then((mod) => {
        client = mod.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        return client;
      })
      .catch((err) => { loading = null; throw err; });
  }
  return loading;
}

export async function getAccessToken() {
  const c = await getClient();
  if (!c) return null;
  try {
    const { data } = await c.auth.getSession();
    return data && data.session ? data.session.access_token : null;
  } catch { return null; }
}

/* ------------------------------------------------------------------ local demo store */

const LKEY = 'ds_local_v1';
const QKEY = 'ds_queue_v1';
const LOCAL_USER = { id: 'local-user', email: 'demo@dailysarvam.local' };

function localId() { return 'l-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

function localRead() {
  try {
    const raw = localStorage.getItem(LKEY);
    if (raw) {
      const d = JSON.parse(raw);
      // a store written by an older version gets the issue-engine arrays added
      for (const k of LOCAL_ARRAYS) if (!Array.isArray(d[k])) d[k] = [];
      return d;
    }
  } catch { /* rebuild below */ }
  const seed = {
    workspaces: [{
      id: 'ws-local-personal', kind: 'personal', name: 'મારું કામ', owner_id: LOCAL_USER.id,
      invite_code: 'DEMO1234', created_at: new Date().toISOString()
    }],
    members: [{ workspace_id: 'ws-local-personal', user_id: LOCAL_USER.id, role: 'owner', display_name: 'તમે' }],
    commitments: [],
    sessions: [],
    memory_items: [],
    reminders: [],
    service_requests: [],
    vendors: [],
    service_request_candidates: [],
    call_attempts: [],
    vendor_quotes: [],
    bookings: [],
    issues: [],
    issue_events: [],
    issue_commitments: [],
    issue_costs: [],
    issue_parties: [],
    issue_documents: []
  };
  localWrite(seed);
  return seed;
}

// The demo-mode store is a single JSON blob; every collection is one array.
const LOCAL_ARRAYS = ['commitments', 'sessions', 'memory_items', 'reminders', 'service_requests', 'vendors',
  'service_request_candidates', 'call_attempts', 'vendor_quotes', 'bookings',
  'issues', 'issue_events', 'issue_commitments', 'issue_costs', 'issue_parties', 'issue_documents'];

function localWrite(data) {
  try { localStorage.setItem(LKEY, JSON.stringify(data)); } catch { /* storage full / private mode */ }
}

/* ------------------------------------------------------------------ offline queue */

export function queueAdd(rows) {
  try {
    const q = JSON.parse(localStorage.getItem(QKEY) || '[]');
    q.push(...rows);
    localStorage.setItem(QKEY, JSON.stringify(q));
  } catch { /* ignore */ }
}

export function queueSize() {
  try { return JSON.parse(localStorage.getItem(QKEY) || '[]').length; } catch { return 0; }
}

export async function flushQueue() {
  if (isLocal()) return 0;
  let q = [];
  try { q = JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch { return 0; }
  if (!q.length) return 0;
  const c = await getClient();
  if (!c) return 0;
  const { error } = await c.from('commitments').insert(q);
  if (error) return 0;
  try { localStorage.removeItem(QKEY); } catch { /* ignore */ }
  return q.length;
}

/* ------------------------------------------------------------------ db facade */

export const db = {
  async getUser() {
    const c = await getClient();
    if (!c) return LOCAL_USER;
    const { data } = await c.auth.getUser();
    return data && data.user ? { id: data.user.id, email: data.user.email } : null;
  },

  async signInWithOtp(email) {
    const c = await getClient();
    if (!c) return { error: null };
    return c.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  },

  async verifyOtp(email, token) {
    const c = await getClient();
    if (!c) return { data: null, error: null };
    return c.auth.verifyOtp({ email, token: String(token || '').trim(), type: 'email' });
  },

  async signOut() {
    const c = await getClient();
    if (c) await c.auth.signOut();
    try { localStorage.removeItem('ds_ws'); } catch { /* ignore */ }
  },

  async listWorkspaces() {
    const c = await getClient();
    if (!c) return localRead().workspaces;
    const { data, error } = await c.from('workspaces').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async createWorkspace(kind, name, userId) {
    const c = await getClient();
    if (!c) {
      const d = localRead();
      const ws = { id: localId(), kind, name, owner_id: LOCAL_USER.id, invite_code: Math.random().toString(36).slice(2, 10).toUpperCase(), created_at: new Date().toISOString() };
      d.workspaces.push(ws);
      d.members.push({ workspace_id: ws.id, user_id: LOCAL_USER.id, role: 'owner', display_name: 'તમે' });
      localWrite(d);
      return ws;
    }
    const { data, error } = await c.from('workspaces').insert({ kind, name, owner_id: userId }).select().single();
    if (error) throw error;
    await c.from('workspace_members').insert({ workspace_id: data.id, user_id: userId, role: 'owner' });
    return data;
  },

  async joinWorkspace(code) {
    const c = await getClient();
    if (!c) throw new Error('LOCAL_MODE');
    const { data, error } = await c.rpc('join_workspace', { code: String(code || '').trim() });
    if (error) throw error;
    return data;
  },

  async listMembers(wsId) {
    const c = await getClient();
    if (!c) return localRead().members.filter((m) => m.workspace_id === wsId).map((m) => ({ user_id: m.user_id, display_name: m.display_name || 'તમે', role: m.role }));
    const { data, error } = await c.rpc('workspace_members_with_names', { ws: wsId });
    if (error) throw error;
    return data || [];
  },

  async listCommitments(wsId) {
    const c = await getClient();
    if (!c) return localRead().commitments.filter((r) => r.workspace_id === wsId);
    const { data, error } = await c.from('commitments').select('*').eq('workspace_id', wsId).order('due_at', { ascending: true, nullsFirst: false });
    if (error) throw error;
    return data || [];
  },

  async insertCommitments(rows) {
    const c = await getClient();
    if (!c) {
      const d = localRead();
      const withIds = rows.map((r) => ({ id: localId(), created_at: new Date().toISOString(), ...r }));
      d.commitments.push(...withIds);
      localWrite(d);
      return { data: withIds, queued: false };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { queueAdd(rows); return { data: null, queued: true }; }
    try {
      const { data, error } = await c.from('commitments').insert(rows).select();
      if (error) throw error;
      return { data: data || [], queued: false };
    } catch (err) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) { queueAdd(rows); return { data: null, queued: true }; }
      throw err;
    }
  },

  async updateCommitment(id, patch) {
    const c = await getClient();
    if (!c) {
      const d = localRead();
      const row = d.commitments.find((r) => r.id === id);
      if (row) Object.assign(row, patch);
      localWrite(d);
      return row || null;
    }
    const { data, error } = await c.from('commitments').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteCommitment(id) {
    const c = await getClient();
    if (!c) {
      const d = localRead();
      d.commitments = d.commitments.filter((r) => r.id !== id);
      localWrite(d);
      return true;
    }
    const { error } = await c.from('commitments').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  async listSessions(userId) {
    const c = await getClient();
    if (!c) return localRead().sessions.slice().reverse();
    const { data, error } = await c.from('learning_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30);
    if (error) throw error;
    return data || [];
  },

  async insertSession(row) {
    const c = await getClient();
    if (!c) {
      const d = localRead();
      const saved = { id: localId(), created_at: new Date().toISOString(), ...row };
      d.sessions.push(saved);
      localWrite(d);
      return saved;
    }
    const { data, error } = await c.from('learning_sessions').insert(row).select().single();
    if (error) throw error;
    return data;
  },

  /* ---------------------------------------------------------------- deep user memory (0003) */

  memory: {
    async list(wsId) {
      const c = await getClient();
      if (!c) return localRead().memory_items.filter((m) => m.workspace_id === wsId);
      const { data, error } = await c.from('memory_items').select('*').eq('workspace_id', wsId).order('updated_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    // One row per fact: update the existing (workspace, kind, key) row, else insert.
    async upsert(wsId, userId, items) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        for (const it of items) {
          const row = d.memory_items.find((m) => m.workspace_id === wsId && m.kind === it.kind && m.key === it.key && (m.user_id || null) === (userId || null));
          if (row) Object.assign(row, it, { updated_at: new Date().toISOString() });
          else d.memory_items.push({ id: localId(), workspace_id: wsId, user_id: userId || null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), value: {}, source: 'text', ...it });
        }
        localWrite(d);
        return items.length;
      }
      let saved = 0;
      for (const it of items) {
        const row = { workspace_id: wsId, user_id: userId || null, kind: it.kind, key: it.key, text_value: it.text_value, confidence: it.confidence || 0.8, source: it.source || 'text' };
        const findId = async () => {
          let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
          q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
          const { data } = await q.limit(1);
          return data && data.length ? data[0].id : null;
        };
        const id = await findId();
        if (id) {
          const { error } = await c.from('memory_items').update(row).eq('id', id);
          if (error) throw error;
        } else {
          const { error } = await c.from('memory_items').insert(row);
          if (error && error.code === '23505') {          // lost the race to a concurrent writer
            const raced = await findId();
            if (!raced) throw error;
            const { error: retryErr } = await c.from('memory_items').update(row).eq('id', raced);
            if (retryErr) throw retryErr;
          } else if (error) throw error;
        }
        saved += 1;
      }
      return saved;
    },
    async remove(id) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        d.memory_items = d.memory_items.filter((m) => m.id !== id);
        localWrite(d);
        return true;
      }
      const { error } = await c.from('memory_items').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
  },

  /* ---------------------------------------------------------------- reminders (0004) */

  reminders: {
    async list(wsId) {
      const c = await getClient();
      if (!c) return localRead().reminders.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('reminders').select('*').eq('workspace_id', wsId).order('remind_at', { ascending: true });
      if (error) throw error;
      return data || [];
    },
    async insert(rows) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = rows.map((r) => ({ id: localId(), created_at: new Date().toISOString(), ...r }));
        d.reminders.push(...saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('reminders').insert(rows).select();
      if (error) throw error;
      return data || [];
    },
    async update(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.reminders.find((r) => r.id === id);
        if (row) Object.assign(row, patch);
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('reminders').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    }
  },

  /* ---------------------------------------------------------------- service execution engine (0002) */

  service: {
    async listRequests(wsId) {
      const c = await getClient();
      if (!c) return localRead().service_requests.filter((r) => r.workspace_id === wsId).reverse();
      const { data, error } = await c.from('service_requests').select('*').eq('workspace_id', wsId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async createRequest(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), status: 'READY', ...row };
        d.service_requests.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('service_requests').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async updateRequest(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.service_requests.find((r) => r.id === id);
        if (row) Object.assign(row, patch, { updated_at: new Date().toISOString() });
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('service_requests').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async listVendors(wsId) {
      const c = await getClient();
      if (!c) return localRead().vendors.filter((v) => v.workspace_id === wsId);
      const { data, error } = await c.from('vendors').select('*').or(`workspace_id.eq.${wsId},workspace_id.is.null`).order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    },
    async saveVendors(rows) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = rows.map((r) => ({ id: r.id || localId(), created_at: new Date().toISOString(), is_test: true, suppressed: false, ...r }));
        d.vendors.push(...saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('vendors').insert(rows).select();
      if (error) throw error;
      return data || [];
    },
    async listCandidates(requestId) {
      const c = await getClient();
      if (!c) return localRead().service_request_candidates.filter((r) => r.request_id === requestId).sort((a, b) => a.rank - b.rank);
      const { data, error } = await c.from('service_request_candidates').select('*').eq('request_id', requestId).order('rank', { ascending: true });
      if (error) throw error;
      return data || [];
    },
    async insertCandidates(rows) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = rows.map((r) => ({ id: localId(), created_at: new Date().toISOString(), ...r }));
        d.service_request_candidates.push(...saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('service_request_candidates').insert(rows).select();
      if (error) throw error;
      return data || [];
    },
    async updateCandidate(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.service_request_candidates.find((r) => r.id === id);
        if (row) Object.assign(row, patch);
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('service_request_candidates').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async listAttempts(wsId) {
      const c = await getClient();
      if (!c) return localRead().call_attempts.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('call_attempts').select('*').eq('workspace_id', wsId).order('started_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async insertAttempt(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), started_at: new Date().toISOString(), ...row };
        d.call_attempts.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('call_attempts').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async updateAttempt(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.call_attempts.find((r) => r.id === id);
        if (row) Object.assign(row, patch);
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('call_attempts').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async insertQuote(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), ...row };
        d.vendor_quotes.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('vendor_quotes').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async listQuotes(requestId) {
      const c = await getClient();
      if (!c) return localRead().vendor_quotes.filter((r) => r.request_id === requestId);
      const { data, error } = await c.from('vendor_quotes').select('*').eq('request_id', requestId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async insertBooking(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...row };
        d.bookings.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('bookings').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async updateBooking(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.bookings.find((r) => r.id === id);
        if (row) Object.assign(row, patch);
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('bookings').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async listBookings(wsId) {
      const c = await getClient();
      if (!c) return localRead().bookings.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('bookings').select('*').eq('workspace_id', wsId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
  },

  /* ---------------------------------------------------------------- universal issue engine (0008) */
  // One engine for every everyday problem. The issue row is the projection;
  // issue_events is the append-only history and is never updated.

  issues: {
    async list(wsId) {
      const c = await getClient();
      if (!c) return localRead().issues.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('issues').select('*').eq('workspace_id', wsId).order('reported_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async get(id) {
      const c = await getClient();
      if (!c) return localRead().issues.find((r) => r.id === id) || null;
      const { data, error } = await c.from('issues').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data || null;
    },
    async insert(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...row };
        d.issues.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issues').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async update(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.issues.find((r) => r.id === id);
        if (row) Object.assign(row, patch, { updated_at: new Date().toISOString() });
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('issues').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },

    // Append-only event history: there is no update or delete here on purpose.
    async addEvent(evt) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: evt.created_at || new Date().toISOString(), ...evt };
        d.issue_events.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issue_events').insert(evt).select().single();
      if (error) throw error;
      return data;
    },
    async listEvents(issueId) {
      const c = await getClient();
      if (!c) return localRead().issue_events.filter((r) => r.issue_id === issueId).slice().reverse();
      const { data, error } = await c.from('issue_events').select('*').eq('issue_id', issueId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async listEventsByWorkspace(wsId) {
      const c = await getClient();
      if (!c) return localRead().issue_events.filter((r) => r.workspace_id === wsId).slice().reverse();
      const { data, error } = await c.from('issue_events').select('*').eq('workspace_id', wsId).order('created_at', { ascending: false }).limit(200);
      if (error) throw error;
      return data || [];
    },

    async addCommitment(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), status: 'promised', ...row };
        d.issue_commitments.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issue_commitments').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async updateCommitment(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.issue_commitments.find((r) => r.id === id);
        if (row) Object.assign(row, patch, { updated_at: new Date().toISOString() });
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('issue_commitments').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async listCommitments(wsId) {
      const c = await getClient();
      if (!c) return localRead().issue_commitments.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('issue_commitments').select('*').eq('workspace_id', wsId).order('due_at', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data || [];
    },

    async addCost(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), ...row };
        d.issue_costs.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issue_costs').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async listCosts(wsId) {
      const c = await getClient();
      if (!c) return localRead().issue_costs.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('issue_costs').select('*').eq('workspace_id', wsId).order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    },

    async addParty(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), ...row };
        d.issue_parties.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issue_parties').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async listParties(wsId) {
      const c = await getClient();
      if (!c) return localRead().issue_parties.filter((r) => r.workspace_id === wsId);
      const { data, error } = await c.from('issue_parties').select('*').eq('workspace_id', wsId);
      if (error) throw error;
      return data || [];
    },

    async addDocument(row) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const saved = { id: localId(), created_at: new Date().toISOString(), confirmed: false, ...row };
        d.issue_documents.push(saved);
        localWrite(d);
        return saved;
      }
      const { data, error } = await c.from('issue_documents').insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async updateDocument(id, patch) {
      const c = await getClient();
      if (!c) {
        const d = localRead();
        const row = d.issue_documents.find((r) => r.id === id);
        if (row) Object.assign(row, patch);
        localWrite(d);
        return row || null;
      }
      const { data, error } = await c.from('issue_documents').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async listDocuments(wsId) {
      const c = await getClient();
      if (!c) return localRead().issue_documents.filter((r) => r.workspace_id === wsId).slice().reverse();
      const { data, error } = await c.from('issue_documents').select('*').eq('workspace_id', wsId).order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
  }
};
