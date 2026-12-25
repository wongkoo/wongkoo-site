const fields = 'case_key, story, votes_a, votes_b, votes_c';
const maxBytes = 64;

function reply(status, data = {}, headers = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    }
  });
}

async function readChoice(request, field, max) {
  // A streaming request need not have Content-Length. Cap the actual body too.
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(maxBytes);
  let used = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (used + value.byteLength > maxBytes) {
      void reader.cancel().catch(() => {});
      return null;
    }
    bytes.set(value, used);
    used += value.byteLength;
  }
  const data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)));
  if (!data || Object.keys(data).length !== 1 || !Object.hasOwn(data, field)) return null;
  const choice = data[field];
  return Number.isInteger(choice) && choice >= 0 && choice <= max ? choice : null;
}

function newKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), byte =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const route = /^\/api\/jury(?:\/([a-f0-9]{16}))?\/?$/.exec(url.pathname);
  if (!route) return reply(404);
  const key = route[1];
  const post = request.method === 'POST';
  if (!post && !(key && request.method === 'GET')) {
    return reply(405, {}, { Allow: key ? 'GET, POST' : 'POST' });
  }
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  if (((post || origin !== null) && origin !== url.origin) ||
      (site !== null && site !== 'same-origin' && site !== 'none')) {
    return reply(403);
  }

  let choice;
  if (post) {
    const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return reply(415);
    if (Number(request.headers.get('Content-Length')) > maxBytes) return reply(413);
    try {
      choice = await readChoice(request, key ? 'vote' : 'story', key ? 2 : 5);
    } catch {
      return reply(400);
    }
    if (choice === null) return reply(400);
  }

  const db = env?.TOWN_JURY;
  if (!db) return reply(503, { error: 'TOWN_JURY_NOT_BOUND' });
  try {
    // One transaction purges expired cases and reads or changes the current case.
    // An atomic increment returns its own tally without a read/modify/write race.
    const cleanup = db.prepare('DELETE FROM town_jury_cases WHERE expires_at <= unixepoch()');
    let action;
    if (!key) {
      action = db.prepare(`
        INSERT INTO town_jury_cases (case_key, story, expires_at)
        VALUES (?, ?, unixepoch() + 86400)
        RETURNING ${fields}`).bind(newKey(), choice);
    } else if (post) {
      action = db.prepare(`
        UPDATE town_jury_cases
        SET votes_a = votes_a + ?, votes_b = votes_b + ?, votes_c = votes_c + ?
        WHERE case_key = ? AND expires_at > unixepoch()
        RETURNING ${fields}`).bind(+(choice === 0), +(choice === 1), +(choice === 2), key);
    } else {
      action = db.prepare(`SELECT ${fields} FROM town_jury_cases
        WHERE case_key = ? AND expires_at > unixepoch()`).bind(key);
    }
    const [, result] = await db.batch([cleanup, action]);
    const row = result.results[0];
    if (!row) return key ? reply(404) : reply(503, { error: 'TOWN_JURY_UNAVAILABLE' });
    return reply(200, {
      key: row.case_key,
      story: row.story,
      votes: [row.votes_a, row.votes_b, row.votes_c]
    });
  } catch {
    // Do not include case numbers, request details or database errors in logs.
    return reply(503, { error: 'TOWN_JURY_UNAVAILABLE' });
  }
}
