// DailySarvam — data layer. Supabase (Auth + Postgres + RLS) when configured,
// otherwise a localStorage "demo mode" adapter with the same API so the app
// (and the acceptance tests) still work with ₹0 and no backend.

import { CONFIG, supabaseConfigured } from './config.js';

let client = null;
let loading = null;

export function isLocal() { return !supabaseConfigured(); }

export async function getClient() {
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
    if (raw) return JSON.parse(raw);
  } catch { /* rebuild below */ }
  const seed = {
    workspaces: [{
      id: 'ws-local-personal', kind: 'personal', name: 'મારું કામ', owner_id: LOCAL_USER.id,
      invite_code: 'DEMO1234', created_at: new Date().toISOString()
    }],
    members: [{ workspace_id: 'ws-local-personal', user_id: LOCAL_USER.id, role: 'owner', display_name: 'તમે' }],
    commitments: [],
    sessions: []
  };
  localWrite(seed);
  return seed;
}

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
  }
};
