/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — zero-dependency local dev server.
// Loads .env and .env.local into process.env, serves static assets, and routes
// /api/public-config, /api/sarvam-proxy, and /api/vendor_search on one origin.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import publicConfigHandler from '../api/public-config.js';
import sarvamPlatformHandler from '../api/sarvam-platform.js';
import sarvamProxyHandler, { MAX_BODY_CHARS } from '../api/sarvam-proxy.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

/**
 * Parses .env formatted text into key/value pairs without executing shell syntax.
 */
export function parseEnvText(text) {
  const out = {};
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!/^[A-Z_][A-Z0-9_]*$/i.test(key)) continue;
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

/**
 * Loads .env then .env.local from dir into targetEnv without overriding pre-set process vars.
 */
export function loadEnvFiles(dir = ROOT, targetEnv = process.env) {
  const locked = new Set(Object.keys(targetEnv));
  for (const name of ['.env', '.env.local']) {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) continue;
    const parsed = parseEnvText(fs.readFileSync(file, 'utf8'));
    for (const [k, v] of Object.entries(parsed)) {
      if (!locked.has(k) && v !== '') targetEnv[k] = v;
    }
  }
  return targetEnv;
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('PAYLOAD_TOO_LARGE'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function runPythonVendorSearch(req, res, rawBody) {
  const pyCode = [
    'import json, os, sys',
    'sys.path.insert(0, os.path.join(os.getcwd(), "api"))',
    'import vendor_search',
    'method = sys.argv[1]',
    'if method == "GET":',
    '    print(json.dumps({"status": 200, "body": {"ok": True, "service": "vendor_search", "method": "POST"}}))',
    '    raise SystemExit(0)',
    'auth = sys.argv[2]',
    'token = auth[7:].strip() if auth.startswith("Bearer ") else ""',
    'if not token:',
    '    print(json.dumps({"status": 401, "body": {"error": "UNAUTHENTICATED"}}))',
    '    raise SystemExit(0)',
    'body = json.loads(sys.stdin.read() or "{}")',
    'request = body.get("request") or {}',
    'vendors = body.get("vendors") or []',
    'if not isinstance(request, dict) or not isinstance(vendors, list) or not vendors:',
    '    print(json.dumps({"status": 400, "body": {"error": "BAD_REQUEST"}}))',
    '    raise SystemExit(0)',
    'if not vendor_search.verify_user(token):',
    '    print(json.dumps({"status": 401, "body": {"error": "UNAUTHENTICATED"}}))',
    '    raise SystemExit(0)',
    'print(json.dumps({"status": 200, "body": {"candidates": vendor_search.screen_candidates(request, vendors)}}))'
  ].join('\n');

  const child = spawn('python', ['-c', pyCode, req.method, String(req.headers.authorization || '')], {
    cwd: ROOT,
    env: process.env
  });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.on('error', () => {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'PYTHON_UNAVAILABLE' }));
  });
  child.on('close', (code) => {
    if (res.writableEnded) return;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    try {
      const parsed = JSON.parse(out);
      res.statusCode = parsed.status || 200;
      res.end(JSON.stringify(parsed.body));
    } catch {
      res.statusCode = code === 0 ? 500 : 503;
      res.end(JSON.stringify({ error: 'VENDOR_SEARCH_UNAVAILABLE' }));
    }
  });
  child.stdin.end(rawBody || '');
}

function serveStatic(reqPath, res) {
  const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep) && full !== ROOT) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    const ext = path.extname(full).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(full).pipe(res);
  });
}

export function createDevServer() {
  return http.createServer(async (req, res) => {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname === '/api/public-config') {
      await publicConfigHandler(req, res);
      return;
    }
    if (pathname === '/api/sarvam-platform') {
      try {
        req.body = req.method === 'POST' ? await readBody(req, 65536) : '';
      } catch (e) {
        res.statusCode = e.status || 400;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: e.message || 'BAD_REQUEST' }));
        return;
      }
      await sarvamPlatformHandler(req, res);
      return;
    }
    if (pathname === '/api/sarvam-proxy') {
      try {
        req.body = req.method === 'POST' ? await readBody(req, MAX_BODY_CHARS + 4096) : '';
      } catch (e) {
        res.statusCode = e.status || 400;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: e.message || 'BAD_REQUEST' }));
        return;
      }
      await sarvamProxyHandler(req, res);
      return;
    }
    if (pathname === '/api/vendor_search' || pathname === '/api/vendor_search.py') {
      const raw = req.method === 'POST' ? await readBody(req, 1_000_000).catch(() => '') : '';
      runPythonVendorSearch(req, res, raw);
      return;
    }
    serveStatic(pathname, res);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadEnvFiles(ROOT, process.env);
  const port = Number(process.env.PORT) || 8123;
  createDevServer().listen(port, '127.0.0.1', () => {
    console.log(`DailySarvam dev server running at http://127.0.0.1:${port}`);
  });
}

