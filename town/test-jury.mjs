// Run with Node 22.13+. For a LAN preview, share createJuryEnv() between both
// local sites or pass the same SQLite filename to each preview process.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { onRequest as create } from '../functions/api/jury/index.js';
import { onRequest as individual } from '../functions/api/jury/[key].js';

const schema = readFileSync(new URL('./jury-schema.sql', import.meta.url), 'utf8');

export function createJuryEnv(filename = ':memory:') {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec(schema);
  return {
    TOWN_JURY: {
      prepare(sql) {
        const statement = db.prepare(sql);
        const bind = (...args) => ({ execute: () => ({ results: statement.all(...args) }) });
        return { ...bind(), bind };
      },
      async batch(statements) {
        db.exec('BEGIN IMMEDIATE');
        try {
          const rows = statements.map(statement => statement.execute());
          db.exec('COMMIT');
          return rows;
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }
    },
    close: () => db.close()
  };
}

async function checkJury() {
  const env = createJuryEnv();
  const origin = 'https://petterdays.app';
  const other = 'https://town.example';
  const root = '/api/jury';

  async function send(path, options = {}) {
    const { body, base = origin, method = body === undefined ? 'GET' : 'POST', status = 200 } = options;
    const headers = { 'Content-Type': 'application/json; charset=UTF-8', ...options.headers };
    if (method === 'POST' && options.origin !== null) headers.Origin = options.origin ?? base;
    const request = new Request(base + path, {
      method, headers, body: typeof body === 'string' ? body : JSON.stringify(body)
    });
    const route = path === root || path === root + '/' ? create : individual;
    const response = await route({ request, env: options.env ?? env });
    assert.equal(response.status, status, `${method} ${path} returned ${response.status}`);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    return response.json();
  }

  try {
    const story = { story: 0 };
    assert.deepEqual(await send(root, { env: {}, body: story, status: 503 }), { error: 'TOWN_JURY_NOT_BOUND' });
    await send(root, { env: { TOWN_JURY: {} }, body: story, status: 503 });
    await send(root, { status: 405 });
    await send(root, { method: 'PUT', body: story, status: 405 });
    await send(root, { body: story, origin: null, status: 403 });
    await send(root, { body: story, origin: other, status: 403 });
    await send(root, { body: story, headers: { 'Content-Type': 'text/plain' }, status: 415 });
    await send(root, { body: story, headers: { 'Content-Length': '100' }, status: 413 });
    for (const invalid of ['{', ' '.repeat(65) + '{"story":0}', null, [], { story: 3, extra: 1 },
      { story: '1' }, { story: null }, { story: true }, { story: 6 }, { story: 3.5 }, { story: -1 }]) {
      await send(root, { body: invalid, status: 400 });
    }

    const first = await send(root, { body: story });
    const { key } = first;
    assert.match(key, /^[a-f0-9]{16}$/);
    assert.deepEqual(first, { key, story: 0, votes: [0, 0, 0] });
    const path = root + '/' + key;
    const second = await send(root + '/', { body: { story: 5 }, base: other });
    assert.notEqual(second.key, key);
    assert.deepEqual(await send(path, { base: other }), first);
    assert.deepEqual(await send(path + '/'), first);
    await send(path, { headers: { Origin: other }, status: 403 });
    await send(path, { headers: { 'Sec-Fetch-Site': 'cross-site' }, status: 403 });
    await send(path, { body: { vote: 0 }, origin: other, status: 403 });
    await send(path, { method: 'DELETE', status: 405 });
    for (const invalid of ['invalid', key + '/other', '0123456789ABCDEF', '12345678']) {
      await send(root + '/' + invalid, { status: 404 });
    }
    for (const invalid of [{ vote: 3 }, { vote: -1 }, { vote: '2' }, { vote: false }, { story: 2 }]) {
      await send(path, { body: invalid, status: 400 });
    }

    const writes = await Promise.all(Array.from({ length: 60 }, (_, i) =>
      send(path, { base: i % 2 ? other : origin, body: { vote: i % 3 } })));
    const totals = writes.map(({ votes }) => votes.reduce((a, b) => a + b, 0)).sort((a, b) => a - b);
    assert.deepEqual(totals, Array.from({ length: 60 }, (_, i) => i + 1));
    assert.deepEqual(await send(path), { key, story: 0, votes: [20, 20, 20] });
    assert.deepEqual(await send(root + '/' + second.key), second);

    const db = env.TOWN_JURY;
    const [ttl] = await db.batch([
      db.prepare('SELECT expires_at - unixepoch() AS remaining FROM town_jury_cases WHERE case_key = ?').bind(key)
    ]);
    assert.ok(ttl.results[0].remaining > 86380 && ttl.results[0].remaining <= 86400);
    await db.batch([db.prepare('UPDATE town_jury_cases SET expires_at = unixepoch() WHERE case_key = ?').bind(key)]);
    await send(path, { body: { vote: 1 }, status: 404 });
    await send(path, { status: 404 });
    const [remaining] = await db.batch([db.prepare('SELECT case_key FROM town_jury_cases')]);
    assert.deepEqual(remaining.results.map(row => row.case_key), [second.key]);
    console.log('Petter Days jury OK · shared binding, 60 votes, validation, expiration and cleanup');
  } finally {
    env.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await checkJury();
