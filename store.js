/* store.js: ノートはこの端末の IndexedDB だけに保存する。外部へは送らない。
   note = {id,k:'n',title,cover,folder,star,trash,created,u,pages:[{id,u,x}]}  folder = {id,k:'f',title,u}
   note.recs = [{id,n,at,len,txt:[{t,s}],parts:[{b,at,len}]}] は録音。音は blobs に置く
   page = {id,note,w,h,bg,els,mark,u}  blob = {id,data:ArrayBuffer,type}  u は更新時刻。 */
const Store = (() => {
  const notes = new Map(), pages = new Map(), blobs = new Map(), listeners = new Set();
  const memo = { notes: new Map(), pages: new Map(), blobs: new Map(), kv: new Map() };
  let idb = null, clock = 0, asked = false, writing = 0;
  const emit = (type, id) => listeners.forEach(f => f(type, id));
  const now = () => (clock = Math.max(clock + 1, Date.now()));

  function openDb() {
    return new Promise(res => {
      try {
        const r = indexedDB.open('notebook', 1);
        r.onupgradeneeded = () => { for (const s of ['notes', 'pages', 'blobs']) r.result.createObjectStore(s, { keyPath: 'id' }); r.result.createObjectStore('kv'); };
        r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
      } catch { res(null); }
    });
  }
  const rq = (store, mode, f) => new Promise((res, rej) => { const t = idb.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); });
  async function put(store, v, key) {
    writing++; emit('status');
    try {
      if (!idb) throw 0;
      await rq(store, 'readwrite', s => key ? s.put(v, key) : s.put(v));
      memo[store].delete(key || v.id);
    } catch (e) {
      memo[store].set(key || v.id, v);
      if (idb) emit('error', '保存できませんでした。端末の空き容量を確認してください');
    } finally { writing--; emit('status'); }
    if (!asked) { asked = true; try { navigator.storage?.persist?.().catch(() => {}); } catch { /* 任意 */ } }
  }
  async function get(store, id) { if (memo[store].has(id)) return memo[store].get(id); if (!idb) return; try { return await rq(store, 'readonly', s => s.get(id)); } catch { return; } }
  async function del(store, id) { memo[store].delete(id); if (idb) try { await rq(store, 'readwrite', s => s.delete(id)); } catch { /* 残っても害はない */ } }

  async function load() {
    idb = await openDb();
    for (const n of idb ? await rq('notes', 'readonly', s => s.getAll()).catch(() => []) : []) notes.set(n.id, n);
  }
  function saveNote(n, keepTime) { if (!keepTime) n.u = now(); notes.set(n.id, n); const w = put('notes', structuredClone(n)); emit('notes', n.id); return w; }
  const pack = p => ({ ...p, els: p.els.map(Ink.packEl) });
  const unpack = p => ({ ...p, els: p.els.map(Ink.unpackEl) });
  async function savePage(p) {
    p.u = now(); pages.set(p.id, p);
    const n = notes.get(p.note), m = n && n.pages.find(x => x.id === p.id), w = put('pages', pack(p));
    if (m) { m.u = p.u; m.x = p.els.filter(e => e.t === 't').map(e => Ink.plainText(e.s)).join(' ').slice(0, 400); saveNote(n); }
    await w;
  }
  async function getPage(id) {
    if (!pages.has(id)) { const r = await get('pages', id); if (r && !pages.has(id)) pages.set(id, unpack(r)); }
    return pages.get(id);
  }
  async function addBlob(data, id = Ink.uid()) { // Safari では Blob より ArrayBuffer の保存が確実
    const b = { id, data: await data.arrayBuffer(), type: data.type }; await put('blobs', b); return id;
  }
  async function getBlob(id) {
    if (!blobs.has(id)) { const b = await get('blobs', id); if (!b) return null; blobs.set(id, new Blob([b.data], { type: b.type })); }
    return blobs.get(id);
  }
  const blobsOf = p => [...p.els.filter(e => e.t === 'i').map(e => e.b), ...(p.bg.b ? [p.bg.b] : [])];
  async function destroy(id) {
    const n = notes.get(id); if (!n) return;
    notes.delete(id); await del('notes', id);
    for (const p of [...(n.pages || []), ...(n.gone || []).map(id => ({ id }))]) { pages.delete(p.id); await del('pages', p.id); await quiet(undefined, 'pic:' + p.id); }
    emit('notes', id); await sweep();
  }
  async function sweep() { // どのページからも使われていない画像・PDF を消す
    if (!idb) return;
    const used = new Set(), keys = await rq('blobs', 'readonly', s => s.getAllKeys()).catch(() => []);
    if (!keys.length) return;
    const all = await rq('pages', 'readonly', s => s.getAll()).catch(() => null); if (!all) return;
    for (const p of all) blobsOf(p).forEach(b => used.add(b));
    for (const p of pages.values()) blobsOf(p).forEach(b => used.add(b)); for (const n of notes.values()) for (const r of n.recs || []) for (const q of r.parts) used.add(q.b);
    for (const k of keys) if (!used.has(k)) { blobs.delete(k); await del('blobs', k); }
  }
  /* 地図などのデータは、一度読んだら端末に置く。オフライン用の保存(sw.js)が動いているときは、そちらに任せる。中身を変えたら LIB を上げる */
  const LIB = 1, quiet = async (v, key) => { if (idb) try { await rq('kv', 'readwrite', s => v === undefined ? s.delete(key) : s.put(v, key)); } catch { /* 置けなくても、次に読み直すだけ */ } };
  async function file(path) {
    const own = !navigator.serviceWorker?.controller, key = 'file:' + path, c = own && await get('kv', key); if (c && c.v === LIB) return JSON.parse(c.s);
    const r = await fetch(path); if (!r.ok) throw new Error(r.status); const s = await r.text(), j = JSON.parse(s); if (own) quiet({ v: LIB, s }, key); return j;
  }
  return { file, quiet, sweep, notes, pages, load, saveNote, savePage, getPage, addBlob, getBlob, destroy, get, put, now, pack, unpack, blobsOf, on: f => listeners.add(f), get saving() { return writing > 0; }, get persistent() { return !!idb; }, live: k => [...notes.values()].filter(n => n.k === k) };
})();
