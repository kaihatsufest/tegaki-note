/* pic.js: 地図やイラストなど、データの読み込みがいる図の「前に描いた絵」。ノートを開き直したときに先に見せて、データは後から読む。
   端末の kv に 'pic:ページ' の名前で置く。絵は中身・色・紙の色が同じときだけ使う。 */
const Pic = (() => {
  const mem = new Map(), M = 6, MAX = 1200, len = (a, b) => Math.hypot(a, b), idle = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 1500 });
  const key = (e, paper) => JSON.stringify([e.k, e.o, e.st, e.c, paper]);
  const done = new Map(); let on = false, timer = 0, turn = 0;
  const bmp = async d => { const b = new Blob([d], { type: 'image/png' }); if (window.createImageBitmap) return createImageBitmap(b); const u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; };
  const papers = p => p.bg.paper || 'white', wants = p => p.els.filter(e => e.s === 'mat' && Mat.late(e) && e.q.length === 8).slice(0, 40);
  async function open(p) { // 絵を読み出す。すでにデータがそろっていれば何もしない
    if (!p || !p.els.some(e => e.s === 'mat' && Mat.lacks(e))) return; const L = await Store.get('kv', 'pic:' + p.id); if (!L) return;
    const need = new Set(wants(p).filter(Mat.lacks).map(e => key(e, papers(p)))); await Promise.all(L.map(async x => { if (need.has(x.k) && !mem.has(x.k)) try { mem.set(x.k, { ...x, i: await bmp(x.d) }); } catch { /* 絵がなくても、データを読めば描ける */ } })); on = mem.size > 0;
  }
  function draw(c, e, paper) { const x = mem.get(key(e, paper)); if (!x) return false; const q = e.q; c.save(); c.transform((q[2] - q[0]) / x.w, (q[3] - q[1]) / x.w, (q[6] - q[0]) / x.h, (q[7] - q[1]) / x.h, q[0], q[1]); c.imageSmoothingQuality = 'high'; c.drawImage(x.i, -M, -M, x.w + 2 * M, x.h + 2 * M); c.restore(); return true; }
  function clear() { on = false; for (const x of mem.values()) x.i.close?.(); mem.clear(); }
  /* いま描いてある図を絵にして置く。書いている間は始めず、1 つずつ進める */
  function keep(p, busy, wait = 3500) {
    clearTimeout(timer); const me = ++turn; timer = setTimeout(async () => {
      const W = wants(p), sig = W.map(e => key(e, papers(p)) + Math.round(Math.log2(len(e.q[2] - e.q[0], e.q[3] - e.q[1]) + 1) * 2)).join(); if (done.has(p.id) ? done.get(p.id) === sig : !W.length) return; const old = new Map((await Store.get('kv', 'pic:' + p.id) || []).map(x => [x.k, x])), out = new Map(); let fresh = false;
      for (const e of W) {
        const k = key(e, papers(p)); if (out.has(k)) continue; const q = e.q, w = len(q[2] - q[0], q[3] - q[1]), hh = len(q[6] - q[0], q[7] - q[1]), s = Math.min(2, MAX / Math.max(w, hh)), had = old.get(k); if (!(w > 2 && hh > 2)) continue;
        if (had && had.s * had.w > s * w * .7) { out.set(k, had); continue; }
        await new Promise(idle); if (me !== turn) return; if (busy()) return keep(p, busy, wait); if (Mat.lacks(e)) continue;
        const c = document.createElement('canvas'); c.width = Math.ceil((w + 2 * M) * s); c.height = Math.ceil((hh + 2 * M) * s); const g = c.getContext('2d'); g.setTransform(c.width / (w + 2 * M), 0, 0, c.height / (hh + 2 * M), 0, 0); Mat.draw(g, { ...e, q: [M, M, M + w, M, M + w, M + hh, M, M + hh] }, papers(p));
        const b = await toBlob(c, 'image/png'); if (!b) continue; out.set(k, { k, w, h: hh, s, d: await b.arrayBuffer() }); fresh = true; if (me !== turn) return;
      }
      if (fresh || out.size !== old.size) await Store.quiet(out.size ? [...out.values()] : undefined, 'pic:' + p.id); if (!W.some(Mat.lacks)) done.set(p.id, sig);
    }, wait);
  }
  return { open, draw, keep, clear, get on() { return on; } };
})();
