/* Lisha as an icon on the home screen (we, 26.12: the installed app never got its updates). The whole app is kept on the phone, so it opens at once and without internet.
   Every opening asks for the list of files (manifest.json: path -> sha256) and brings only what changed. A new version is shown only when all of it is here and every file is what the list says: it is taken at the next opening, never in the middle */
const STORE = 'lisha', at = h => './~/' + h, MANY = 6; let man, next, busy = null;
const box = () => caches.open(STORE), read = async k => { const r = await (await box()).match('./~' + k); return r ? r.json() : null; }, write = async (k, v) => (await box()).put('./~' + k, new Response(JSON.stringify(v)));
const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, 0)).join('');
const tell = async m => (await clients.matchAll({ includeUncontrolled: true })).forEach(c => c.postMessage(m));
const list = async () => man || (man = await read('list'));
async function swap() {      /* the version that is waiting becomes the one that is shown, and what nobody needs any more is thrown away */
  const n = next || await read('next'); if (!n) return; await write('list', n); man = n; next = null; const c = await box(); await c.delete('./~next'); const keep = new Set(Object.values(n.files));
  for (const q of await c.keys()) { const m = q.url.match(/\/~\/([0-9a-f]{64})$/); if (m && !keep.has(m[1])) c.delete(q); } }
async function check() {
  let r; try { r = await fetch('./manifest.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; r = await r.json(); } catch (e) { return tell({ k: 'off' }); }
  const cur = await list(), w = next || await read('next'); if (w && w.v >= r.v) return tell({ k: 'ready', v: w.v });
  const c = await box(), first = !cur, todo = []; if (first) { await write('list', r); man = r; }
  for (const [p, h] of Object.entries(r.files)) if (!await c.match(at(h))) todo.push([p, h]);
  if (!first && r.v <= cur.v && !todo.length) return tell({ k: 'same', v: cur.v });
  let done = 0, bad = 0; const n = todo.length, fresh = !first && r.v > cur.v; tell({ k: 'new', n, first: !fresh });
  await Promise.all(Array.from({ length: MANY }, async () => { for (let q; (q = todo.pop()) && !bad;) { let ok = 0; for (let t = 0; t < 3 && !ok; t++) try { const f = await fetch('./' + q[0] + '?' + q[1].slice(0, 10), { cache: 'no-store' }), b = await f.arrayBuffer(); if (f.ok && await hex(b) === q[1]) { await c.put(at(q[1]), new Response(b, { headers: { 'Content-Type': f.headers.get('Content-Type') || '' } })); ok = 1; } } catch (e) { await new Promise(y => setTimeout(y, 800 * (t + 1))); } if (!ok) { bad = 1; break; } tell({ k: 'p', p: ++done / n, first: !fresh }); } }));
  if (bad) return tell({ k: 'off' });      /* what came is kept; the next opening goes on from here */
  if (fresh) { await write('next', r); next = r; tell({ k: 'ready', v: r.v }); } else tell({ k: 'same', v: r.v, saved: 1 }); }
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('message', e => { if (e.data === 'check') e.waitUntil(busy = busy || check().finally(() => { busy = null; })); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url), S = new URL('./', location).pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(S) || u.pathname === S + 'manifest.json' || u.pathname === S + 'sw.js') return;
  const p = decodeURIComponent(u.pathname.slice(S.length)) || 'index.html'; e.respondWith((async () => { if (e.request.mode === 'navigate') await swap(); const m = await list(), h = m && m.files[p], r = h && await (await box()).match(at(h)); return r || fetch(e.request); })()); });
