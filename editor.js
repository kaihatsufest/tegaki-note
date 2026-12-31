/* editor.js: 編集画面。カメラ(cam)でページを映し、ページごとの描画結果をキャッシュして高速に動かす。 */
const Ed = (() => {
  const lsGet = () => { try { return JSON.parse(localStorage.getItem('nb-set')) || {}; } catch { return {}; } };
  const DEF = {
    tool: 'pen', pen: { k: 'pen', c: 'ink', w: { pen: 3, ball: 2, brush: 9 }, hold: true }, pal: ['ink', '#1f3fd1', '#d92b2b', '#12805c', '#e07a00'],
    hl: { c: '#ffe45c', w: 18, line: true }, hpal: ['#ffe45c', '#ffadd2', '#a5ecab', '#9bdcff', '#ffc48a'], er: { mode: 'part', w: 16, hl: false },
    shape: { s: 'line', c: 'ink', w: 2.5, fl: false, d: false }, text: { fs: 20, c: 'ink', b: false, ff: '' }, tape: { c: '#f29bb0', w: 30 }, tpal: ['#f29bb0', '#7fb7e6', '#8fcf9f', '#f3c04f', '#a9a3d9'],
    laser: { trail: true, c: '#ff2d3f', w: 4, life: 1, hold: false, glow: true }, finger: 'auto', stamp: { cur: { k: 'seal', o: { s: 'よく\nできました', k: 'round', c: '#d92b2b' } }, w: 100, rec: [{ k: 'hana', o: {} }, { k: 'seal', o: { s: 'よく\nできました', k: 'round', c: '#d92b2b' } }, { k: 'sign', o: { k: 'check' } }, { k: 'seal', o: { s: '重要', k: 'fill', c: '#d92b2b' } }, { k: 'sign', o: { k: 'star' } }, { k: 'emoji', o: { s: '👍' } }] }
  }, old = lsGet(), S = { ...DEF, ...old };
  for (const k in DEF) if (DEF[k] && typeof DEF[k] === 'object' && !Array.isArray(DEF[k])) S[k] = { ...DEF[k], ...old[k] }; // 新しい設定項目を補う
  const saveSet = () => { try { localStorage.setItem('nb-set', JSON.stringify(S)); } catch { /* 任意 */ } };

  const stage = $('#stage'), cv = $('#cv'), live = $('#live'), over = $('#over'), chip = $('#chip'), root = $('#ed');
  const cx = cv.getContext('2d', { alpha: false }), lx = live.getContext('2d');
  const mobile = navigator.maxTouchPoints > 1, MAXPX = mobile ? 7e6 : 12e6, GAP = 22;
  let note = null, P = [], cam = { x: 0, y: 0, z: 1 }, SW = 1, SH = 1, dpr = 1, open = false;
  let caches = new Map(), bgs = new Map(), sharp = null, raf = 0, settleT = 0, moving = false, vel = null;
  let undo = [], redo = [], sel = null, clip = null, txt = null, present = false, pi = 0, replay = null, lastPen = 0, hidden = new Set(), saves = new Map(), curPg = 0;
  const TOPPAD = 18;
  /* 1 つずつ見せる: 要素の sp(出す番号)が、授業モードで進めた番号より大きいあいだは描かない */
  let shown = new Map(); const waits = (p, e) => present && e.sp > (shown.get(p.id) || 0), stepsOf = p => [...new Set(p.els.map(e => e.sp).filter(Boolean))].sort((a, b) => a - b);
  function veil(p) { if (!present) return hidden; const s = new Set(p.els.filter(e => waits(p, e)).map(e => e.id)); return s.size ? { has: id => hidden.has(id) || s.has(id) } : hidden; }
  function forward() { const p = P[pi], n = present && stepsOf(p).find(k => k > (shown.get(p.id) || 0)); if (!n) return goPage(pi + 1); const els = p.els.filter(e => e.sp === n); shown.set(p.id, n); refresh(p, Ink.boxAll(els)); status(); }
  function backward() { const p = P[pi], now = shown.get(p.id) || 0; if (!present || !now) return goPage(pi - 1); const els = p.els.filter(e => e.sp === now); shown.set(p.id, stepsOf(p).filter(k => k < now).pop() || 0); refresh(p, Ink.boxAll(els)); status(); }

  /* ---- 配置 ---- */
  let Y = [], WW = 0, HH = 0;
  function layout() { let y = 0; Y = P.map(p => { const v = y; y += p.h + GAP; return v; }); WW = Math.max(1, ...P.map(p => p.w)); HH = y; }
  const X0 = i => -P[i].w / 2;
  const org = i => [Math.round((X0(i) - cam.x) * cam.z * dpr), Math.round((Y[i] - cam.y) * cam.z * dpr)];
  const toPage = (i, sx, sy) => [sx / cam.z + cam.x - X0(i), sy / cam.z + cam.y - Y[i]];
  const toScr = (i, x, y) => [(x + X0(i) - cam.x) * cam.z, (y + Y[i] - cam.y) * cam.z];
  const fitZ = () => Math.min((SW - (SW < 700 ? 12 : 48)) / WW, 1.6);
  const pageZ = i => Math.min((SW - 12) / P[i].w, (SH - 12) / P[i].h);
  const visible = () => { const o = []; for (let i = 0; i < P.length; i++) { if (present && i !== pi) continue; const a = (Y[i] - cam.y) * cam.z, b = a + P[i].h * cam.z; if (b > 0 && a < SH) o.push(i); } return o; };
  function pageAt(sx, sy) { const vis = visible(); for (const i of vis) { const [x, y] = toPage(i, sx, sy); if (x >= 0 && y >= 0 && x <= P[i].w && y <= P[i].h) return i; } return -1; }
  function clampCam() {
    if (!P.length) return;
    const z = cam.z, i = pi, w = present ? P[i].w : WW, top = present ? Y[i] : 0, hh = present ? P[i].h : HH - GAP + 90 / z, m = present ? 0 : TOPPAD / z, vw = SW / z, vh = SH / z;
    cam.x = vw >= w ? -vw / 2 : Math.max(-w / 2 - 20 / z, Math.min(w / 2 - vw + 20 / z, cam.x));
    cam.y = vh >= hh + m * 2 ? (present ? top + hh / 2 - vh / 2 : top - m) : Math.max(top - m, Math.min(top + hh + m - vh, cam.y));
  }
  function zoomAt(z, sx, sy) {
    const lo = present ? pageZ(pi) : Math.min(fitZ() * .4, .4); z = Math.max(lo, Math.min(8, z));
    cam.x += sx / cam.z - sx / z; cam.y += sy / cam.z - sy / z; cam.z = z; clampCam(); moved();
  }
  function goPage(i, keepZ) { Assist.hide();
    i = Math.max(0, Math.min(P.length - 1, i)); pi = i; dropSel();
    if (present) { const z = pageZ(i), wide = P[i].w * z < SW * .62; cam.z = wide ? Math.min(SW / P[i].w * .98, z * 3) : z; cam.x = -SW / cam.z / 2; cam.y = wide ? Y[i] : Y[i] + P[i].h / 2 - SH / cam.z / 2; }
    else { if (!keepZ && cam.z > fitZ() * 1.3) cam.z = fitZ(); cam.y = Y[i] - TOPPAD / cam.z; }
    clampCam(); moved(); status();
  }
  function resize() { if (typeof Assist === 'object') Assist.hide();
    if (!open) return;
    const r = stage.getBoundingClientRect(), oz = fitZ(), was = SW, rel = cam.z / oz, cy = cam.y;
    if (r.width < 10) return;
    SW = r.width; SH = r.height; dpr = Math.min(devicePixelRatio || 1, 3);
    for (const c of [cv, live]) { c.width = Math.round(SW * dpr); c.height = Math.round(SH * dpr); }
    if (present) return goPage(pi);
    if (was > 1 && was !== SW) { cam.z = fitZ() * rel; cam.y = cy; cam.x = -SW / cam.z / 2; }
    sharp = null; clampCam(); moved();
  }

  /* ---- 描画 ---- */
  const paperOf = p => p.bg.paper || 'white';
  const wantScale = p => Math.min(cam.z * dpr, Math.sqrt(MAXPX / (p.w * p.h)));
  const ask = () => { if (!raf && open) raf = requestAnimationFrame(frame); };
  function moved() { moving = true; sharp = null; clearTimeout(settleT); settleT = setTimeout(() => { moving = false; ask(); }, 130); placeOver(); Gauge.place(); drawLive(); ask(); }
  function paintBg(c, p, bmp) {
    if (p.bg.t === 'pdf') { c.fillStyle = '#fff'; c.fillRect(0, 0, p.w, p.h); if (bmp) { c.imageSmoothingQuality = 'high'; c.drawImage(bmp, 0, 0, p.w, p.h); } }
    else Ink.drawPaper(c, p.bg, p.w, p.h);
  }
  const imgFor = p => id => getImg(id, () => { if (open && P.includes(p)) refresh(p); });
  function needBg(p, s) {
    if (p.bg.t !== 'pdf') return null;
    let b = bgs.get(p.id);
    if ((!b || b.s < s * .97 || b.s > s * 2.2) && !(b && b.busy)) {
      b = b || { s: 0, cv: null }; b.busy = true; bgs.set(p.id, b);
      pdfRender(p, s).then(c => { b.cv = c; b.s = s; b.busy = false; if (open && P.includes(p)) refresh(p); }, () => { b.busy = false; b.s = 1e9; if (!b.cv) toast('このページの PDF を表示できませんでした'); });
    }
    return b.cv;
  }
  function buildCache(p) {
    const s = wantScale(p); let c = caches.get(p.id);
    if (!c) { c = { cv: document.createElement('canvas') }; caches.set(p.id, c); }
    const w = Math.round(p.w * s), hh = Math.round(p.h * s);
    if (c.cv.width !== w || c.cv.height !== hh) { c.cv.width = w; c.cv.height = hh; }
    c.s = s; c.stale = false; const g = c.cv.getContext('2d'); c.g = g;
    g.setTransform(w / p.w, 0, 0, hh / p.h, 0, 0);
    paintBg(g, p, needBg(p, s)); Ink.drawEls(g, p.els, paperOf(p), imgFor(p), null, veil(p));
  }
  function refresh(p, region) { // region はページ座標。省略で全体
    const i = P.indexOf(p); if (i < 0) return;
    const c = caches.get(p.id);
    if (c && !region) c.stale = true;
    else if (c && !c.stale) redraw(c.g, c.cv.width / p.w, 0, 0, p, region, bgs.get(p.id)?.cv);
    if (sharp) { if (region && sharp.pages.has(p.id)) { const [ox, oy] = org(i); redraw(sharp.g, cam.z * dpr, ox, oy, p, region, null, true); } else if (!region) sharp = null; }
    ask();
  }
  function redraw(g, s, ox, oy, p, r, bmp, isSharp) {
    const x0 = Math.max(0, Math.floor(r[0] * s) - 1), y0 = Math.max(0, Math.floor(r[1] * s) - 1), x1 = Math.min(Math.round(p.w * s), Math.ceil(r[2] * s) + 1), y1 = Math.min(Math.round(p.h * s), Math.ceil(r[3] * s) + 1);
    if (x1 <= x0 || y1 <= y0) return;
    g.save(); g.setTransform(1, 0, 0, 1, ox, oy); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    if (isSharp && sharp.bg) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sharp.bg, 0, 0); g.setTransform(s, 0, 0, s, ox, oy); }
    else { g.setTransform(s, 0, 0, s, ox, oy); paintBg(g, p, bmp); }
    Ink.drawEls(g, p.els, paperOf(p), imgFor(p), [x0 / s, y0 / s, x1 / s, y1 / s], veil(p)); g.restore();
  }
  function append(p, e) { // 一番上に重なるだけの要素は描き足しで済ませる
    const b = Ink.box(e);
    if (Ink.layer(e) !== 2 || p.els.some(o => o.t === 'p' && Ink.hit(Ink.box(o), b))) return refresh(p, b);
    const c = caches.get(p.id); if (c && !c.stale) Ink.drawEl(c.g, e, paperOf(p), imgFor(p));
    if (sharp && sharp.pages.has(p.id)) { const g = sharp.g, [ox, oy] = org(P.indexOf(p)), s = cam.z * dpr; g.save(); g.setTransform(1, 0, 0, 1, ox, oy); g.beginPath(); g.rect(0, 0, p.w * s, p.h * s); g.clip(); g.setTransform(s, 0, 0, s, ox, oy); Ink.drawEl(g, e, paperOf(p), imgFor(p)); g.restore(); }
    ask();
  }
  function buildSharp(vis) {
    const list = vis.filter(i => { const c = caches.get(P[i].id); return c && c.s < cam.z * dpr * .97; });
    if (!list.length) return;
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    const me = sharp = { cv: c, g: c.getContext('2d'), pages: new Set(), bg: null, ready: true }, s = cam.z * dpr;
    const paint = () => { for (const i of list) { const p = P[i], [ox, oy] = org(i); me.pages.add(p.id); redraw(me.g, s, ox, oy, p, [-ox / s, -oy / s, (c.width - ox) / s, (c.height - oy) / s], bgs.get(p.id)?.cv, !!me.bg); } };
    paint();
    const pdfs = list.filter(i => P[i].bg.t === 'pdf');
    if (pdfs.length) Promise.all(pdfs.map(async i => { const p = P[i], [ox, oy] = org(i), x = Math.max(0, -ox), y = Math.max(0, -oy), w = Math.min(c.width - Math.max(0, ox), Math.round(p.w * s) - x), hh = Math.min(c.height - Math.max(0, oy), Math.round(p.h * s) - y); return w > 0 && hh > 0 ? [await pdfRender(p, s, [x, y, w, hh]), Math.max(0, ox), Math.max(0, oy)] : null; })).then(r => {
      if (sharp !== me) return;
      const b = document.createElement('canvas'); b.width = c.width; b.height = c.height; const g = b.getContext('2d');
      for (const i of list) { const [ox, oy] = org(i), p = P[i]; g.setTransform(s, 0, 0, s, ox, oy); paintBg(g, p, null); } g.setTransform(1, 0, 0, 1, 0, 0);
      r.filter(Boolean).forEach(([m, x, y]) => g.drawImage(m, x, y)); me.bg = b; paint(); ask();
    }, () => {});
  }
  function frame(t) {
    raf = 0; if (!open) return;
    if (vel) {
      const dt = Math.min(40, t - vel.t); vel.t = t; cam.x -= vel.x * dt / cam.z; cam.y -= vel.y * dt / cam.z;
      const k = Math.pow(.9965, dt); vel.x *= k; vel.y *= k; clampCam(); if (Math.hypot(vel.x, vel.y) < .02) vel = null; moved();
    }
    const vis = visible(); let built = 0;
    for (const i of vis) { const p = P[i], c = caches.get(p.id), w = wantScale(p); if ((!c && (built < 1 || !moving)) || (c && c.stale) || (c && !moving && (c.s < w * .97 || c.s > w * 1.8))) { buildCache(p); built++; } }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = present ? '#0f1114' : getComputedStyle(stage).backgroundColor; cx.fillRect(0, 0, cv.width, cv.height);
    let pend = false;
    for (const i of vis) {
      const p = P[i], c = caches.get(p.id), [ox, oy] = org(i), w = Math.round(p.w * cam.z * dpr), hh = Math.round(p.h * cam.z * dpr);
      if (!present) { cx.fillStyle = '#00000014'; cx.fillRect(ox - dpr, oy, w + 2 * dpr, hh + 2 * dpr); }
      if (c) { const same = Math.abs(c.cv.width - w) < 2; cx.imageSmoothingEnabled = !same; cx.imageSmoothingQuality = moving ? 'medium' : 'high'; cx.drawImage(c.cv, ox, oy, same ? c.cv.width : w, same ? c.cv.height : hh); }
      else { cx.fillStyle = Ink.PAPER[paperOf(p)]; cx.fillRect(ox, oy, w, hh); pend = true; }
    }
    if (!moving && !sharp) buildSharp(vis);
    if (sharp && !moving) cx.drawImage(sharp.cv, 0, 0);
    if (!moving) for (const k of [...caches.keys()]) { const i = P.findIndex(p => p.id === k); if (i < 0 || i < vis[0] - 1 || i > vis[vis.length - 1] + 1) { caches.get(k).cv.width = 0; caches.delete(k); const b = bgs.get(k); if (b && !b.busy) bgs.delete(k); } }
    if (vis.length) { const mid = vis.reduce((a, i) => { const y0 = Math.max(0, (Y[i] - cam.y) * cam.z), y1 = Math.min(SH, (Y[i] + P[i].h - cam.y) * cam.z); return y1 - y0 > a[1] ? [i, y1 - y0] : a; }, [vis[0], 0])[0]; if (mid !== curPg) { curPg = mid; if (!present) pi = mid; status(); keepPic(); } }
    if (pend || vel) ask();
  }
  const setPageT = (g, i, m) => { const [ox, oy] = org(i), s = cam.z * dpr; g.setTransform(s, 0, 0, s, ox, oy); if (m) g.transform(...m); };

  /* ---- ライブ描画(書いている線、選択、レーザー) ---- */
  let draftEl = null, act = null, lasers = [], liveRaf = 0, cursor = null;
  function drawLive() { if (!liveRaf) liveRaf = requestAnimationFrame(paintLive); }
  function paintLive() {
    liveRaf = 0; if (!open) return;
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, live.width, live.height);
    let mult = false;
    if (act && act.el) {
      const i = act.i, p = P[i]; lx.save(); setPageT(lx, i); lx.beginPath(); lx.rect(0, 0, p.w, p.h); lx.clip();
      let e = act.el; if (act.pred && e.t === 's' && !act.snap && e.k !== 'hl') e = { ...e, p: [...e.p, ...act.pred] };
      if (e.k === 'hl' && !Ink.isDark(paperOf(p))) mult = true;
      Ink.drawEl(lx, e, paperOf(p), getImg); lx.restore();
    }
    if (txt?.e.gk) { const { e, i, ta } = txt, { s: Z, p: pt } = e.gk, v = { ...e, s: ta.value }, [cc, cr] = Ink.layoutText({ ...e, s: ta.value.slice(0, ta.selectionEnd) }).end; lx.save(); setPageT(lx, i); lx.fillStyle = '#1f3fd126'; lx.fillRect(e.x - cc * pt - Z, e.y + cr * Z, Z, Z); lx.fillStyle = '#1f3fd1'; lx.fillRect(e.x - cc * pt - Z, e.y + cr * Z - 1.5, Z, 3); Ink.drawEl(lx, v, paperOf(P[i]), getImg); lx.restore(); }
    if (draftEl) { lx.save(); setPageT(lx, draftEl[0]); Ink.drawEl(lx, draftEl[1], paperOf(P[draftEl[0]]), getImg); lx.restore(); }
    live.style.mixBlendMode = mult ? 'multiply' : '';
    if (act && act.lasso) { setPageT(lx, act.i); lx.beginPath(); const q = act.lasso; lx.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) lx.lineTo(q[k], q[k + 1]); lx.strokeStyle = '#1f3fd1'; lx.fillStyle = '#1f3fd114'; lx.fill(); lx.lineWidth = 1.6 / cam.z; lx.setLineDash([6 / cam.z, 5 / cam.z]); lx.stroke(); lx.setLineDash([]); }
    if (sel && sel.m) { lx.save(); setPageT(lx, sel.i); lx.beginPath(); lx.rect(0, 0, P[sel.i].w, P[sel.i].h); lx.clip(); setPageT(lx, sel.i, sel.m); Ink.drawEls(lx, sel.els, paperOf(P[sel.i]), getImg); lx.restore(); }
    if (replay && replay.part) { lx.save(); setPageT(lx, replay.i); Ink.drawEl(lx, replay.part, paperOf(P[replay.i]), getImg); lx.restore(); }
    if (cursor && S.tool === 'eraser') { lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.beginPath(); lx.arc(cursor[0], cursor[1], S.er.w / 2 * Math.max(1, cam.z * .8), 0, 7); lx.fillStyle = '#ffffff66'; lx.fill(); lx.strokeStyle = '#59606b'; lx.lineWidth = 1.2; lx.stroke(); }
    const now = performance.now(), life = S.laser.life * 1000, LW = S.laser.w; for (const q of lasers) if (q.on && S.laser.hold && S.laser.trail) for (const a of q.p) a[2] = now; lasers = lasers.filter(q => { q.p = q.p.filter(a => q.on && !S.laser.trail ? true : now - a[2] < life); return q.p.length || q.on; });
    if (lasers.length) {
      lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.lineCap = 'round';
      for (const q of lasers) {
        if (S.laser.trail) for (const [w, col] of [...(S.laser.glow ? [[LW * 2.6, S.laser.c + '55']] : []), [LW, S.laser.c], ...(S.laser.glow ? [[LW * .4, '#ffffff']] : [])]) for (let k = 1; k < q.p.length; k++) { const a = q.p[k - 1], b = q.p[k], f = 1 - (now - b[2]) / life; lx.strokeStyle = col; lx.lineWidth = w * f; lx.beginPath(); lx.moveTo(a[0], a[1]); lx.lineTo(b[0], b[1]); lx.stroke(); }
        if (q.on && q.at) { const [x, y] = q.at, D = LW * 2.2 + 4, g = lx.createRadialGradient(x, y, 1, x, y, D); g.addColorStop(0, '#fff'); g.addColorStop(.25, S.laser.c); g.addColorStop(1, S.laser.c + '00'); lx.fillStyle = g; lx.beginPath(); lx.arc(x, y, D, 0, 7); lx.fill(); }
      }
      if (lasers.some(q => q.p.length)) drawLive();
    }
  }

  /* ---- 変更の記録 ---- */
  function setEls(p, els, region, rec = true, before = p.els) {
    p.els = els;
    if (rec) { undo.push({ p, a: before, b: els }); if (undo.length > 200) undo.shift(); redo = []; }
    if (region) refresh(p, region); touch(p); bars();
  }
  function add(p, e) { const before = p.els; p.els = [...before, e]; undo.push({ p, a: before, b: p.els }); if (undo.length > 200) undo.shift(); redo = []; append(p, e); touch(p); bars(); }
  function touch(p) { Assist.changed(p); clearTimeout(saves.get(p)); saves.set(p, setTimeout(() => { saves.delete(p); Store.savePage(p); }, 450)); if (p === P[pi]) keepPic(); }
  function flush() { const w = []; for (const [p, t] of saves) { clearTimeout(t); w.push(Store.savePage(p)); } saves.clear(); return Promise.all(w); }
  function step(from, to) {
    if (txt) endText(); if (replay) stopReplay();
    const o = from.pop(); if (!o) return; dropSel();
    if (o.sz) { to.push(o); applySize(o.sz, to === redo ? 'a' : 'b'); }
    else if (o.list) { to.push({ list: P.slice() }); P = o.list; note.pages = P.map(p => ({ id: p.id, u: p.u, x: note.pages.find(x => x.id === p.id)?.x || '' })); note.gone = (note.gone || []).filter(id => !P.some(p => p.id === id)); Store.saveNote(note); layout(); pi = Math.min(pi, P.length - 1); clampCam(); moved(); }
    else {
      to.push(o); const next = to === redo ? o.a : o.b, had = new Set(o.p.els), will = new Set(next), diff = [...o.p.els.filter(e => !will.has(e)), ...next.filter(e => !had.has(e))];
      o.p.els = next; const i = P.indexOf(o.p); if (i >= 0) { refresh(o.p, Ink.boxAll(diff) || undefined); if (!visible().includes(i)) goPage(i, true); } touch(o.p);
    }
    bars();
  }
  const doUndo = () => { Assist.hide(); step(undo, redo); }, doRedo = () => { Assist.hide(); step(redo, undo); };
  function setPages(list) { undo.push({ list: P.slice() }); redo = []; const gone = P.filter(p => !list.includes(p)).map(p => p.id); P = list; note.gone = [...new Set([...(note.gone || []), ...gone])].filter(id => !list.some(p => p.id === id)); note.pages = P.map(p => ({ id: p.id, u: p.u || 0, x: note.pages.find(x => x.id === p.id)?.x || '' })); Store.saveNote(note); layout(); pi = Math.min(pi, P.length - 1); clampCam(); moved(); bars(); status(); }

  /* 紙の大きさ。L は [ページ, 幅, 高さ, 中身] */
  function applySize(L, k) {
    const p0 = P[pi], y0 = Y[pi]; for (const x of L) { Object.assign(x.p, x[k]); const c = caches.get(x.p.id); if (c) c.stale = true; touch(x.p); } sharp = null; layout(); cam.y += Y[P.indexOf(p0)] - y0; if (present) { goPage(pi); } else if (Handy.sizing) fitPage(); clampCam(); moved(); bars(); status();
  }
  function sizePages(list, tag) { const L = list.map(([p, w, hh, els]) => ({ p, a: { w: p.w, h: p.h, els: p.els }, b: { w, h: hh, els } })), l = undo[undo.length - 1]; if (tag && l?.tag === tag && l.sz?.length === L.length && L.every((x, i) => x.p === l.sz[i].p)) l.sz.forEach((x, i) => { x.b = L[i].b; }); else undo.push({ sz: L, tag }); redo = []; applySize(L, 'b'); }
  function fitPage() { const p = P[pi]; cam.z = Math.min(fitZ(), (SW - 90) / p.w, (SH - 90) / p.h); cam.x = -SW / cam.z / 2; cam.y = Y[pi] + p.h / 2 - SH / cam.z / 2; clampCam(); moved(); }

  /* ---- 選択 ---- */
  function select(i, ids) {
    dropSel(); const p = P[i], els = p.els.filter(e => ids.has(e.id)); if (!els.length) return;
    sel = { i, p, ids, els, b: Ink.boxAll(els), m: null }; placeOver();
  }
  function dropSel() { if (typeof Grab === 'object') Grab.close(); if (sel) { if (sel.m) { hidden.clear(); refresh(sel.p, sel.b); } sel = null; placeOver(); drawLive(); } }
  function refit(e, m) { // 枠や矢印は、引きのばした分だけ「横の長さ」「たての長さ」を変えて、文字がゆがまないようにする
    const x = Math.hypot(m[0], m[1]), y = Math.hypot(m[2], m[3]); if (e.s !== 'mat' || Math.abs(x - y) < 1e-6 || !['w', 'h'].every(k => Mat.def(e.k)?.f?.some(f => f[0] === k))) return e;
    const o = { ...Mat.def(e.k).o, ...e.o }, flat = Math.abs(e.q[1] - e.q[3]) < .5, [kx, ky] = flat ? [x, y] : [y, x]; return { ...e, o: { ...o, w: Math.round(o.w * kx), h: Math.round(o.h * ky) } };
  }
  function lift() { if (!sel.m) { sel.m = [1, 0, 0, 1, 0, 0]; hidden = new Set(sel.ids); refresh(sel.p, sel.b); } }
  function bake() {
    const s = sel, m = s.m; if (!m) return;
    hidden.clear(); s.m = null; s.gl = null;
    const mv = Math.abs(m[0] - 1) + Math.abs(m[1]) + Math.abs(m[3] - 1) < 1e-6, map = new Map(s.els.map(e => [e.id, e.t === 't' && mv ? reRow(s.p, Ink.xform(e, m)) : refit(Ink.xform(e, m), m)])), old = s.b, before = s.p.els;
    s.els = [...map.values()]; s.b = Ink.boxAll(s.els); s.p.els = before.map(e => map.get(e.id) || e);
    setEls(s.p, s.p.els, Ink.join(old, s.b), true, before); placeOver(); drawLive();
  }
  function editSel(f, tag) { const s = sel, before = s.p.els, map = new Map(s.els.map(e => [e.id, f(e)])), old = s.b; s.els = [...map.values()]; s.b = Ink.boxAll(s.els); setEls(s.p, before.map(e => map.get(e.id) || e), Ink.join(old, s.b)); if (tag) { const u = undo.pop(), l = undo[undo.length - 1]; if (l?.tag === tag && l.b === u.a) l.b = u.b; else undo.push({ ...u, tag }); } placeOver(); } // tag が同じ間は、元に戻すとき 1 回分にまとめる
  function delSel() { const s = sel; sel = null; setEls(s.p, s.p.els.filter(e => !s.ids.has(e.id)), s.b); placeOver(); }
  function copySel() { clip = sel.els.slice(); toast('コピーしました'); opts(); }
  function paste(els = clip, off = 24) {
    if (!els || !els.length) return; const i = pi, p = P[i], b = Ink.boxAll(els), [vx, vy] = toPage(i, SW / 2, SH / 2);
    let dx = off, dy = off; if (els === clip || !off) { dx = Math.max(-b[0] + 8, Math.min(p.w - b[2] - 8, vx - (b[0] + b[2]) / 2)); dy = Math.max(-b[1] + 8, Math.min(p.h - b[3] - 8, vy - (b[1] + b[3]) / 2)); }
    const t = Date.now(), n = els.map((e, k) => ({ ...Ink.xform(e, [1, 0, 0, 1, dx, dy]), id: Ink.uid(), ts: t + k, hw: undefined }));
    setEls(p, [...p.els, ...n], Ink.boxAll(n)); setTool('lasso'); select(i, new Set(n.map(e => e.id)));
  }
  function placeOver() {
    over.replaceChildren(); if (!open) return; Handy.place(); if (Handy.sizing) return;
    if (!present && P.length) { const [x, y] = toScr(P.length - 1, P[P.length - 1].w / 2, P[P.length - 1].h); if (y < SH) over.append(h('button', { type: 'button', className: 'addpg', style: { left: x + 'px', top: y + 22 + 'px' }, onclick: () => insertPage(P.length) }, icon('plus'), 'ページを追加')); }
    if (txt) placeText(); if (act?.fan && act.say) { const [x, y] = act.at2; over.append(h('span', { className: 'gsay', style: { left: Math.max(60, Math.min(SW - 60, x)) + 'px', top: (y < 66 ? y + 48 : y - 44) + 'px' } }, act.say)); }
    if (hint && !sel && P[hint.i]) { const b = Ink.box(hint.el), [x, y] = toScr(hint.i, (b[0] + b[2]) / 2, b[3]), k = hint; over.append(h('button', { type: 'button', className: 'len ask', style: { left: Math.max(80, Math.min(SW - 80, x)) + 'px', top: Math.min(SH - 26, y + 30) + 'px' }, onclick: () => { hint = null; setTool('lasso'); select(k.i, new Set([k.el.id])); } }, '長さを変える')); }
    if (!present && S.tool === 'lasso' && !sel?.m) for (const i of visible()) for (const e of P[i].els.filter(e => e.sp).slice(0, 80)) { const b = Ink.box(e), [x, y] = toScr(i, b[0], b[1]); if (y > -20 && y < SH) over.append(h('i', { className: 'spn', style: { left: x + 'px', top: y + 'px' } }, String(e.sp))); }
    if (!sel) return;
    const m = sel.m, b = sel.b, i = sel.i, pts = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => toScr(i, ...(m ? Ink.ap(m, x, y) : [x, y])));
    const w = (b[2] - b[0]) * cam.z, hh = (b[3] - b[1]) * cam.z, k = m ? Math.hypot(m[0], m[1]) : 1, k2 = m ? Math.hypot(m[2], m[3]) : 1, a = m ? Math.atan2(m[1], m[0]) : 0;
    const bx = h('div', { className: 'selbox' + (sel.turn ? ' turn' : ''), style: { left: pts[0][0] + 'px', top: pts[0][1] + 'px', width: w * k + 'px', height: hh * k2 + 'px', transform: `rotate(${a}rad)` } }, h('i', { className: 'hd scale', 'data-h': 'scale' }), h('i', { className: 'hd rot', 'data-h': 'rot' }), ...(sel.els.every(stretchy) ? [h('i', { className: 'hd sx', 'data-h': 'sx' }), h('i', { className: 'hd sy', 'data-h': 'sy' })] : []));
    const one = sel.els.length === 1 && sel.els[0], edit = one && !sel.turn && Shape.kind(one), shaping = act && /^[vdg]\d+$/.test(act.mode); if (edit) bx.classList.add('edit'); if (sel.els.some(e => e.lk)) { bx.classList.add('lock'); bx.replaceChildren(); } if (!shaping) over.append(bx); if (sel.gl) for (const [v, at] of sel.gl) { const [x, y] = toScr(i, v ? at : 0, v ? 0 : at); over.append(h('i', { className: 'snapl', style: v ? { left: x + 'px', top: 0, bottom: 0, width: '1.5px' } : { top: y + 'px', left: 0, right: 0, height: '1.5px' } })); }
    if (sel.paint != null) bx.replaceChildren(); else if (edit && !one.lk) lengths(i, m && !shaping ? Ink.xform(one, m) : one, shaping); else if (one && !one.lk && !sel.turn) { if (!shaping) over.append(...Handy.sizes(i, m ? Ink.xform(one, m) : one, !!m)); if (!m || shaping) over.append(...Grab.dots(i, one, shaping ? act.at || 0 : null)); } inside(pts); if (m) return;
    const mn = sel.els.some(e => e.lk) ? h('div', { className: 'selmenu', role: 'toolbar', 'aria-label': '選択したものの操作' }, btn('固定を外す', () => { editSel(e => ({ ...e, lk: undefined })); })) : h('div', { className: 'selmenu', role: 'toolbar', 'aria-label': '選択したものの操作' },
      one && one.hw && Assist.answerOf(one) ? btn('答えの形', Assist.answerOf(one)) : null, one && one.t === 't' ? btn('編集', () => { const e = one, ii = sel.i; dropSel(); startText(ii, e); }) : null, one && one.k === 'fml' && (one.o.sh || 'f') === 'f' ? btn('式を直す', () => { const e = one; Assist.fmlEdit(e, o => swap(e.id, q => Ins.resized(q, { ...e, o }))).then(ok => ok || Ins.edit(e)); }, 'main') : null, one && Ins.editable(one) ? btn(one.s === 'graph' ? '式と軸の設定' : '設定', () => Ins.edit(one)) : null, one && turnable(one) ? btn(sel.turn ? '回転を終える' : '向きを変える', () => { sel.turn = !sel.turn; placeOver(); }, sel.turn ? 'on' : '') : null,
      btn('コピー', copySel), btn('切り取り', () => { copySel(); delSel(); }), btn('複製', () => paste(sel.els, 18)), sel.els.some(e => e.c && e.s !== 'graph') && one?.s !== 'mat' ? btn('色', e => colorPop(e.currentTarget, S.pal, null, c => editSel(x => x.c && x.t !== 'p' ? { ...x, c } : x))) : null,
      Assist.formable(sel.els) ? btn('数式にする', () => { const i = sel.i, p = sel.p, E = sel.els; dropSel(); Assist.formula(p, E, z => select(i, new Set([z.id]))); }) : null, sel.els.some(e => e.t === 't') ? btn('書体', e => fontPop(e.currentTarget, one && one.ff, v => editSel(x => x.t === 't' ? { ...x, ff: v } : x))) : null,
      sel.els.some(fillable) ? btn('ぬり', e => fillPop(e.currentTarget)) : null, sel.els.some(e => e.t === 's' && e.k !== 'hl') ? btn('矢印の先', () => { const on = !sel.els.some(e => e.ah); editSel(e => e.t === 's' && e.k !== 'hl' ? { ...e, ah: on ? 1 : undefined } : e); }, sel.els.some(e => e.ah) ? 'on' : '') : null, sel.els.length === 1 && ['staff', 'keys'].includes(sel.els[0].k) ? btn('音を鳴らす', () => playEl(sel.i, sel.els[0])) : null, recOf(sel.els) ? btn('録音のこの所', () => lazy('rec.js', () => Rec.jump(...recOf(sel.els)))) : null, btn('配置', e => arrangePop(e.currentTarget)), btn('出す順番', e => stepPop(e.currentTarget), sel.els.some(e => e.sp) ? 'on' : ''),
      one && one.t === 't' ? null : btn('画像で保存', saveSel), btn('素材に登録', () => Ins.register(sel.els)), btn('削除', delSel, 'red'));
    over.append(mn); const qb = sel.turn ? null : Handy.bar(sel); if (qb) { over.append(qb); qb.keep(); if (sel.paint != null) mn.hidden = true; }
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), r = mn.getBoundingClientRect(), top = Math.min(...ys) - r.height - 46;
    mn.style.left = Math.max(6, Math.min(SW - r.width - 6, (Math.min(...xs) + Math.max(...xs)) / 2 - r.width / 2)) + 'px';
    mn.style.top = Math.max(6, top > 6 ? top : Math.min(SH - r.height - 8, Math.max(...ys) + (qb ? 42 : 22))) + 'px';
    if (qb) { const q = qb.getBoundingClientRect(), under = parseFloat(mn.style.top) > Math.min(...ys) && !mn.hidden, y = under ? parseFloat(mn.style.top) + r.height + 6 : Math.max(...ys) + (edit ? 60 : 42), y2 = Math.max(6, Math.min(SH - q.height - 8, y)); qb.style.left = Math.max(6, Math.min(SW - q.width - 6, (Math.min(...xs) + Math.max(...xs)) / 2 - q.width / 2)) + 'px'; qb.style.top = y2 + 'px'; if (under && y2 < y) mn.style.top = y2 - r.height - 6 + 'px'; }
  }
  function recOf(els) { if (!note.recs?.length) return null; const t = Math.min(...els.map(e => e.ts || Infinity)); for (const r of note.recs) for (const q of r.parts) if (q.at && t >= q.at && t <= q.at + q.len * 1000 + 800) return [r.id, t]; return null; } // 録音中に書いた字なら、その録音と時刻
  function inside(pts) { // 押して変えられる長さの札は、画面の外に出たら端に寄せる
    if (!pts.some(q => q[0] > -40 && q[0] < SW + 40 && q[1] > -40 && q[1] < SH + 40)) return; const st = stage.getBoundingClientRect();
    for (const e of over.querySelectorAll('button.len')) { const r = e.getBoundingClientRect(), L = r.left - st.left, T = r.top - st.top, dx = L < 4 ? 4 - L : L + r.width > SW - 4 ? SW - 4 - L - r.width : 0, dy = T < 4 ? 4 - T : T + r.height > SH - 4 ? SH - 4 - T - r.height : 0; if (dx) e.style.left = parseFloat(e.style.left) + dx + 'px'; if (dy) e.style.top = parseFloat(e.style.top) + dy + 'px'; }
  }
  /* そろえる・重なり・固定・出す順番・ぬり */
  const fillable = e => e.t === 'h' && ['rect', 'ellipse', 'tri', 'poly'].includes(e.s);
  function units() { // 手書きの字は、近くの線をまとめて 1 つとして動かす
    const u = []; for (const e of sel.els) { const b = Ink.box(e); if (e.t !== 's') { u.push({ ids: [e.id], b }); continue; } const g = Math.max(14, e.w * 3), near = u.filter(o => o.s && Ink.hit([b[0] - g, b[1] - g, b[2] + g, b[3] + g], o.b)); const m = { s: 1, ids: [e.id, ...near.flatMap(o => o.ids)], b: near.reduce((a, o) => Ink.join(a, o.b), b) }; for (const o of near) u.splice(u.indexOf(o), 1); u.push(m); } return u;
  }
  function align(k) {
    const U = units(), B = sel.b, mv = new Map(), ax = 'lcrh'.includes(k) ? 0 : 1, mid = o => (o.b[ax] + o.b[ax + 2]) / 2; if (U.length < 2) return toast('2 つ以上を選んでください');
    if (k === 'h' || k === 'v') { U.sort((a, b) => mid(a) - mid(b)); const free = B[ax + 2] - B[ax] - U.reduce((a, o) => a + o.b[ax + 2] - o.b[ax], 0), gap = free / (U.length - 1); let at = B[ax]; for (const o of U) { mv.set(o, at - o.b[ax]); at += o.b[ax + 2] - o.b[ax] + gap; } }
    else for (const o of U) mv.set(o, 'lt'.includes(k) ? B[ax] - o.b[ax] : 'rb'.includes(k) ? B[ax + 2] - o.b[ax + 2] : (B[ax] + B[ax + 2]) / 2 - mid(o));
    const by = new Map([...mv].flatMap(([o, d]) => o.ids.map(id => [id, d]))); editSel(e => Ink.xform(e, [1, 0, 0, 1, ax ? 0 : by.get(e.id), ax ? by.get(e.id) : 0]));
  }
  function stack(front) { const s = sel, l = s.p.els.filter(e => !s.ids.has(e.id)); setEls(s.p, front ? [...l, ...s.els] : [...s.els, ...l], s.b); placeOver(); }
  function arrangePop(a) {
    const row = (t, l) => h('div', {}, h('h3', {}, t), h('div', { className: 'btns arr' }, l.map(([k, n]) => btn(n, () => { typeof k === 'string' ? align(k) : k(); }))));
    pop(a, sel.els.length > 1 ? [row('横の位置', [['l', '左'], ['c', '中央'], ['r', '右'], ['h', '等間隔']]), row('たての位置', [['t', '上'], ['m', '中央'], ['b', '下'], ['v', '等間隔']])] : null,
      row('重なり', [[() => stack(true), '一番上へ'], [() => stack(false), '一番下へ']]), row('固定', [[() => { closePop(); const s = sel; editSel(e => ({ ...e, lk: 1 })); dropSel(); toast('固定しました。外すときは「選択」でタップします', '元に戻す', doUndo); }, '動かないようにする']]));
  }
  function stepPop(a) {
    const p = sel.p, max = Math.max(0, ...p.els.filter(e => !sel.ids.has(e.id)).map(e => e.sp || 0)), cur = Math.max(0, ...sel.els.map(e => e.sp || 0)), set = f => { closePop(); editSel(f); toast('授業モードの「次へ」で順番に出ます'); };
    pop(a, h('p', { className: 'note' }, '授業モードで「次へ」を押すたびに、番号の順に現れます。'), h('div', { className: 'menu' },
      h('button', { type: 'button', 'aria-pressed': String(!cur), onclick: () => { closePop(); editSel(e => ({ ...e, sp: undefined })); } }, h('span', {}, '最初から見せる')),
      h('button', { type: 'button', onclick: () => set(e => ({ ...e, sp: max + 1 })) }, h('span', {}, `まとめて ${max + 1} 番目に出す`)),
      sel.els.length > 1 ? h('button', { type: 'button', onclick: () => { const by = new Map(units().sort((m, n) => Math.abs(m.b[1] - n.b[1]) > 24 ? m.b[1] - n.b[1] : m.b[0] - n.b[0]).flatMap((u, i) => u.ids.map(id => [id, max + 1 + i]))); set(e => ({ ...e, sp: by.get(e.id) })); } }, h('span', {}, '上から 1 つずつ出す')) : null),
      max || cur ? range('番号', 1, max + 1, 1, cur || max + 1, v => editSel(e => ({ ...e, sp: Math.round(v) }), 'sp')) : null);
  }
  function fillPop(a) {
    const o = sel.els.find(fillable), up = (f, tag) => { on.lastChild.checked = true; editSel(e => fillable(e) ? { ...e, fl: 1, ...f } : e, tag); };
    const on = toggle('中を塗る', !!o.fl, v => editSel(e => fillable(e) ? { ...e, fl: v ? 1 : undefined } : e)); pop(a, on, range('濃さ', 5, 100, 5, Math.round((o.fa ?? .18) * 100), v => up({ fa: v / 100 }, 'fa'), '%'), h('div', { className: 'btns' }, btn('線と同じ色', () => up({ fc: undefined })), btn('色を選ぶ', e => colorPop(e.currentTarget, S.hpal, null, c => up({ fc: c })))));
  }
  function guides(i, ids) { // 動かすときに合わせる線。ほかの物の端と真ん中、ページの真ん中
    const p = P[i], X = [p.w / 2], Yy = [p.h / 2]; for (const e of p.els.filter(e => !ids.has(e.id) && e.t !== 's' && e.t !== 'p').slice(-60)) { const b = Ink.box(e); X.push(b[0], (b[0] + b[2]) / 2, b[2]); Yy.push(b[1], (b[1] + b[3]) / 2, b[3]); } return [X, Yy];
  }
  function snapMove(a, dx, dy) {
    sel.gl = null; if (sel.els.every(e => e.t === 's')) return [dx, dy]; a.gd = a.gd || guides(a.i, sel.ids); const gl = [], d = [dx, dy];
    for (const ax of [0, 1]) { const b = [sel.b[ax], (sel.b[ax] + sel.b[ax + 2]) / 2, sel.b[ax + 2]].map(v => v + d[ax]); let best = 6 / cam.z, at; for (const v of b) for (const g of a.gd[ax]) if (Math.abs(g - v) < Math.abs(best)) { best = g - v; at = g; } if (at !== undefined) { d[ax] += best; gl.push([ax === 0, at]); } }
    if (gl.length) sel.gl = gl; return d;
  }
  /* 図形の上に、動かせる角と、押すと数字で変えられる長さを出す */
  let hint = null, hintT = 0; // 図形を書いた直後に、少しの間だけ出す入口
  function offer(i, el) { hint = { i, el }; placeOver(); clearTimeout(hintT); hintT = setTimeout(() => { hint = null; if (open) placeOver(); }, 5000); }
  function lengths(i, e, busy) {
    const D = Shape.dims(e), at = (x, y) => { const [a, b] = toScr(i, x, y); return { left: a + 'px', top: b + 'px' }; }, dot = (h1, p, l) => h('i', { className: 'hd vtx' + (h1[0] === 'd' ? ' dim' : ''), 'data-h': h1, 'aria-label': l, style: at(...p) });
    Shape.grips(e).forEach((p, k) => over.append(dot('v' + k, p, '角を動かす'))); const mid = Ink.boxAll([{ ...e, mk: undefined }]), c = toScr(i, (mid[0] + mid[2]) / 2, (mid[1] + mid[3]) / 2);
    D.forEach((d, k) => {
      const a = toScr(i, ...d.a), b = toScr(i, ...d.b), l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d.grip && l > 16) { if (d.g) over.append(h('i', { className: 'guide', style: { left: a[0] + 'px', top: a[1] + 'px', width: l + 'px', transform: `rotate(${Math.atan2(b[1] - a[1], b[0] - a[0])}rad)` } })); over.append(dot('d' + k, d.b, d.n + 'を変える')); }
      if (l < (D.length > 4 ? 54 : 30)) return; let n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if ((x - c[0]) * n[0] + (y - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
      const o = d.g ? 0 : 24 + Math.abs(n[0]) * 14, chipB = h('button', { type: 'button', className: 'len', title: d.n, 'aria-label': `${d.n} ${Shape.text(e, d)}`, style: { left: x + n[0] * o + 'px', top: y + n[1] * o + 'px' }, onclick: () => lenPop(chipB, e, k) }, Shape.text(e, d)); if (busy) chipB.disabled = true; over.append(chipB);
    });
  }
  function lenPop(anchor, e, k) { const d = Shape.dims(e)[k], sc = Shape.cm(e, 1), v = d.len * sc, max = Math.max(20 * (e.mk?.sc || 1), Math.ceil(v * 1.5)); numPop(anchor, { label: d.n, min: max / 200, max, step: max / 200, v: +v.toFixed(2), show: x => Shape.show(x) + Shape.unit(e), opt: { open: true }, set: x => { if (x > 0) swap(e.id, o => Shape.dims(o)[k].set(x / sc)); } }); }
  const stretchy = e => e.t === 'h' && e.s !== 'solid' && e.s !== 'graph' && e.s !== 'axes' && (e.q.length !== 8 || e.s !== 'mat' || Math.abs(e.q[1] - e.q[3]) < .5 || Math.abs(e.q[0] - e.q[2]) < .5);
  const turnable = e => e.s === 'solid' || (e.s === 'graph' && e.dim === 3);
  async function saveSel() {
    const s = sel, k = 3, pad = 10, b = [s.b[0] - pad, s.b[1] - pad, s.b[2] + pad, s.b[3] + pad], c = h('canvas'); c.width = (b[2] - b[0]) * k; c.height = (b[3] - b[1]) * k;
    const g = c.getContext('2d'); g.fillStyle = Ink.PAPER[paperOf(s.p)]; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k); Ink.drawEls(g, s.els, paperOf(s.p), getImg);
    saveFile(note.title + '-選択.png', await toBlob(c, 'image/png'));
  }

  /* ---- テキスト ---- */
  /* 用紙の線やマスに合わせた文字にする。大きい字を選んだときは、2 行分、3 行分を使う */
  function ruled(p, e, at) {
    const u = Ink.ruling(p.bg, p.w, p.h, ...at); if (!u) return e; const { lh, bl, gk, ...n } = e; if (u.gk) return { ...n, x: u.x, y: u.y, fs: u.fs, gk: u.gk, w: u.gk.p };
    const x = at[0] < u.x0 + 34 ? u.x0 : u.sx ? u.sx[0] + Math.max(0, Math.round((at[0] - 8 - u.sx[0]) / u.sx[1])) * u.sx[1] : Math.min(at[0], u.x1 - 60); return { ...n, x, y: u.y, w: Math.max(40, u.x1 - x), fs: u.fs, lh: u.lh, bl: u.bl };
  }
  const setFs = (e, fs) => { if (e.gk) return; if (e.lh) { const st = e.st0 || e.lh, off = st - e.bl, k = Math.max(1, Math.ceil(fs * 1.05 / st - .02)); e.st0 = st; e.lh = st * k; e.bl = e.lh - off; } e.fs = fs; };
  function reRow(p, e) { // 動かした後も、近い行やマスに合わせる
    if (S.text.fit === false || e.r || !(e.lh || e.gk)) return e; const u = Ink.ruling(p.bg, p.w, p.h, e.gk ? e.x - e.gk.s / 2 : e.x + 2, e.gk ? e.y + 2 + (e.gk.r || 0) * e.gk.s : e.y + (e.st0 || e.lh) / 2); if (!u || !!u.gk !== !!e.gk) return e; if (u.gk) return Math.abs(u.gk.s - e.gk.s) > .5 ? e : { ...e, x: u.x, y: u.y, gk: { ...e.gk, r: u.gk.r } }; return Math.abs(u.lh - (e.st0 || e.lh)) > .5 ? e : { ...e, y: u.y };
  }
  function startText(i, e, at) {
    endText(); const p = P[i], isNew = !e;
    if (isNew) { const fs = S.text.fs, x = Math.max(6, Math.min(p.w - 80, at[0])), w = Math.min(420, p.w - x - 12); e = { id: Ink.uid(), t: 't', x, y: Math.max(4, at[1] - fs * .75), w, fs, c: S.text.c, b: S.text.b, ff: S.text.ff, s: '', ts: Date.now() }; if (S.text.fit !== false) e = ruled(p, e, at); }
    else { hidden = new Set([e.id]); refresh(p, Ink.box(e)); }
    const ta = h('textarea', { id: 'textEdit', className: 'txt', 'aria-label': 'テキスト', rows: '1', spellcheck: 'false' }); ta.value = e.s;
    txt = { i, p, e, isNew, ta }; ta.addEventListener('input', placeText); ta.addEventListener('pointerup', ev => { if (!e.gk) return; const [px, py] = toPage(i, ...local(ev)), { s: Z, p: pt } = txt.e.gk, L = Ink.layoutText({ ...txt.e, s: ta.value }).cells, c = Math.floor((e.x - px) / pt), r = (py - e.y) / Z, q = L.filter(q => q.col === c), near = q.sort((a, b) => Math.abs(a.row + .5 - r) - Math.abs(b.row + .5 - r))[0], at = near ? near.i + (r > near.row + .5 ? near.c.length : 0) : ta.value.length; setTimeout(() => { ta.setSelectionRange(at, at); drawLive(); }, 0); }); ta.addEventListener('blur', () => setTimeout(() => { if (txt && txt.ta === ta && document.activeElement !== ta && !popClose) endText(); }, 120));
    stage.append(ta); placeText(); ta.focus({ preventScroll: true }); opts();
  }
  function placeText() {
    const { ta, e, i, p } = txt, F = Math.max(16, e.fs), k = cam.z * e.fs / F, [x, y] = toScr(i, e.x, e.y);
    Object.assign(ta.style, { left: x + 'px', top: y + 'px', width: e.w * F / e.fs + 'px', fontSize: F + 'px', lineHeight: '1.5', letterSpacing: '', fontFamily: Ink.fam(e.ff)[2], fontWeight: e.b ? 700 : 400, color: Ink.resolve(e.c, paperOf(p)), transform: `scale(${k}) rotate(${e.r || 0}rad)` });
    ta.classList.toggle('gk', !!e.gk); const z = F / e.fs;
    if (e.gk) { const { s, p: pt, n } = e.gk, cols = Math.max(2, Ink.layoutText({ ...e, s: ta.value }).cols + 1), w = cols * pt * z; Object.assign(ta.style, { width: w + 'px', height: n * s * z + 'px', left: x - w * k + 'px', paddingTop: '' }); drawLive(); return; } // 字は、マスの中に自分で描く
    ta.style.paddingTop = ta.style.textIndent = '';
    if (e.lh) { const c = placeText.c ||= document.createElement('canvas').getContext('2d'); c.font = Ink.fontOf({ ...e, fs: F }); const m = c.measureText('あg'), A = m.fontBoundingBoxAscent ?? F * .88, D = m.fontBoundingBoxDescent ?? F * .12; ta.style.lineHeight = e.lh * z + 'px'; ta.style.top = y + (e.bl * z - (e.lh * z + A - D) / 2) * k + 'px'; }
    ta.style.height = '0'; ta.style.height = ta.scrollHeight + 'px';
  }
  function fracBtn() { // 「1/2」を、上下の分数に変える(もう一度押すと戻る)。選んだ所か、カーソルのある行が対象
    if (!txt) return toast('文字を書いている間に使えます。「1/2」と書いて押してください'); const t = txt.ta, v = t.value; let a = t.selectionStart, b = t.selectionEnd; if (a === b) { a = v.lastIndexOf('\n', a - 1) + 1; b = v.indexOf('\n', b); if (b < 0) b = v.length; }
    const p = v.slice(a, b), n = /[^\s\/]\/[^\s\/]/.test(p) ? p.replace(/([^\s\/])\/(?=[^\s\/])/g, '$1⁄') : p.replace(/⁄/g, '/'); if (n === p) { toast('「1/2」のように書いてから押してください'); return t.focus({ preventScroll: true }); }
    t.setRangeText(n, a, b, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus({ preventScroll: true });
  }
  function gapBtn() { // 選んだ言葉を [[ ]] で囲む。もう一度押すと外す
    if (!txt) return toast('文字を書いているときに、かくしたい言葉を選んで押します'); const { ta } = txt, s = ta.value; let a = ta.selectionStart, b = ta.selectionEnd;
    if (s.slice(a - 2, a) === '[[' && s.slice(b, b + 2) === ']]') { ta.value = s.slice(0, a - 2) + s.slice(a, b) + s.slice(b + 2); a -= 2; b -= 2; }
    else { ta.value = s.slice(0, a) + '[[' + Ink.plainText(s.slice(a, b)) + ']]' + s.slice(b); b = a + 2 + Ink.plainText(s.slice(a, b)).length; a += 2; }
    ta.focus({ preventScroll: true }); ta.setSelectionRange(a, b); placeText();
  }
  function endText() {
    if (!txt) return; const { e, p, isNew, ta } = txt, s = ta.value.replace(/\s+$/, ''); txt = null; ta.remove(); hidden.clear(); if (e.gk) drawLive();
    if (isNew) { if (s) add(p, { ...e, s }); }
    else if (!s) setEls(p, p.els.filter(x => x.id !== e.id), Ink.box(e));
    else { const old = p.els.find(x => x.id === e.id), n = { ...e, s }; if (old && JSON.stringify(old) !== JSON.stringify(n)) setEls(p, p.els.map(x => x.id === e.id ? n : x), Ink.join(Ink.box(old), Ink.box(n))); else refresh(p, Ink.box(old || e)); }
    window.scrollTo(0, 0); opts();
  }

  /* ---- 入力 ---- */
  const ptr = new Map(); let gest = null, tap = null, lastTap = 0;
  const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const fingerDraws = () => S.finger === 'draw' || (S.finger === 'auto' && !S.penSeen);
  stage.addEventListener('touchstart', e => { if (!e.target.closest('button,textarea,.inl')) e.preventDefault(); }, { passive: false });
  stage.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button,textarea,.inl')) return;
    closePop(); if (Grab.open) { Grab.close(); if (S.tool === 'text') { dropSel(); return; } } vel = null; const [x, y] = local(e), hd = e.target.dataset?.h;
    if (txt) { endText(); if (S.tool === 'text') return; } if (Handy.sizing) { ptr.set(e.pointerId, [x, y]); try { stage.setPointerCapture(e.pointerId); } catch { /* 離れた後 */ } startGest(); return; }
    if (e.pointerType === 'pen' && !S.penSeen) { S.penSeen = true; saveSet(); if (S.finger === 'auto' && mobile) toast('ペンを検出しました。指はスクロールと拡大に使えます'); }
    if (!hd && !sel && !replay && ['pen', 'hl', 'laser', 'hand', 'stamp'].includes(S.tool) && soundAt(e, x, y)) return; if (!hd && !replay && !['eraser', 'tape'].includes(S.tool) && beadAt(e, x, y)) return;
    if (e.pointerType === 'touch') {
      if ((act && act.type === 'pen') || performance.now() - lastPen < 250) return; // 手のひらを無視
      if (Gauge.down(e, x, y)) return; ptr.set(e.pointerId, [x, y]); try { stage.setPointerCapture(e.pointerId); } catch { /* 離れた後 */ }
      if (ptr.size === 1) tap = { t: performance.now(), n: 1, mv: 0 }; else if (tap) tap.n = Math.max(tap.n, ptr.size);
      if (ptr.size >= 2) { cancelAct(); startGest(); return; }
      if (!hd && (S.tool === 'hand' || (!fingerDraws() && !(['laser', 'text', 'lasso'].includes(S.tool)))) && !replay) { startGest(); return; }
    } else if (e.button === 1 || (e.pointerType === 'mouse' && (S.tool === 'hand' || space))) { ptr.set(e.pointerId, [x, y]); stage.setPointerCapture(e.pointerId); startGest(); return; }
    else if (e.button > 0 && e.button !== 5) return;
    else if (Gauge.down(e, x, y)) return;
    if (e.pointerType === 'pen') { ptr.clear(); gest = null; tap = null; }
    if (replay) return;
    try { stage.setPointerCapture(e.pointerId); } catch { /* 離れた後 */ }
    begin(e, x, y, hd);
  });
  function startGest() { Assist.hide(); const q = [...ptr.values()], c = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]); gest = { c, d: q.length > 1 ? Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) : 0, h: [] }; }
  stage.addEventListener('pointermove', e => {
    const [x, y] = local(e); if (playing.size && keyMove(e, x, y) || bead.size && beadMove(e, x, y)) return;
    if (ptr.has(e.pointerId) && gest) {
      const o = ptr.get(e.pointerId); if (tap) tap.mv += Math.hypot(x - o[0], y - o[1]); ptr.set(e.pointerId, [x, y]);
      const q = [...ptr.values()], c = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]), dx = c[0] - gest.c[0], dy = c[1] - gest.c[1];
      cam.x -= dx / cam.z; cam.y -= dy / cam.z; gest.c = c; gest.sx = (gest.sx || 0) + dx; gest.sy = (gest.sy || 0) + dy; const now = performance.now(); gest.h.push([now, dx, dy]); while (gest.h.length && now - gest.h[0][0] > 90) gest.h.shift();
      if (q.length > 1) { const d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (gest.d && d) { zoomAt(cam.z * d / gest.d, ...c); } gest.d = d; }
      clampCam(); moved(); return;
    }
    if (act && act.id === e.pointerId) { move(e, x, y); return; }
    if (e.pointerType !== 'touch' && !e.buttons) {
      if (S.tool === 'eraser') { cursor = [x, y]; drawLive(); }
      if (S.tool === 'laser') { let q = lasers.find(l => l.on); if (!q) lasers.push(q = { on: true, p: [] }); q.at = [x, y]; drawLive(); }
    }
  });
  const up = e => { if (keyOff(e.pointerId) || beadOff(e.pointerId)) return;
    if (e.pointerType === 'pen') lastPen = performance.now();
    if (ptr.has(e.pointerId)) {
      const g = gest; ptr.delete(e.pointerId);
      if (ptr.size) { if (g) startGest(); }
      else {
        const T = tap, now = performance.now(); gest = null; tap = null;
        if (T && now - T.t < 300 && T.mv < 14 && e.type === 'pointerup') {
          if (T.n === 2) { doUndo(); return cancelAct(); } if (T.n === 3) { doRedo(); return cancelAct(); }
          if (g && T.n === 1) { if (now - lastTap < 320) { const z = present ? pageZ(pi) : fitZ(); zoomAt(Math.abs(cam.z - z) < z * .05 ? z * 2 : z, ...local(e)); lastTap = 0; } else { lastTap = now; tapAt(...local(e)); } }
        } else if (g && present && T && T.n === 1 && P[pi].w * cam.z <= SW + 2 && Math.abs(g.sx || 0) > 70 && Math.abs(g.sx) > Math.abs(g.sy || 0) * 1.6 && now - T.t < 700) (g.sx < 0 ? forward : backward)();
        else if (g && g.h.length > 1) { const dt = Math.max(16, now - g.h[0][0]), sx = g.h.reduce((a, b) => a + b[1], 0) / dt, sy = g.h.reduce((a, b) => a + b[2], 0) / dt; if (Math.hypot(sx, sy) > .12 && !g.d) { vel = { x: sx, y: sy, t: now }; ask(); } }
      }
    }
    if (act && act.id === e.pointerId) e.type === 'pointercancel' ? cancelAct() : end(e);
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('pointerleave', () => { cursor = null; lasers.forEach(l => { l.on = false; }); drawLive(); });
  stage.addEventListener('wheel', e => { e.preventDefault(); vel = null; const [x, y] = local(e); if (e.ctrlKey || e.metaKey) zoomAt(cam.z * Math.exp(-e.deltaY * (Math.abs(e.deltaY) > 40 ? .002 : .01)), x, y); else { const k = e.deltaMode ? 24 : 1; cam.x += e.deltaX * k / cam.z; cam.y += e.deltaY * k / cam.z; clampCam(); moved(); } }, { passive: false });
  for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault());

  /* ページの鍵盤と楽譜を鳴らす */
  const playing = new Map(); // 押している指 → { 鍵盤, 高さ, 止める, 光らせている形 }
  const inUnit = (e, x, y) => { const q = e.q, a = q[2] - q[0], b = q[3] - q[1], c = q[6] - q[0], d = q[7] - q[1], k = a * d - b * c || 1, u = ((x - q[0]) * d - (y - q[1]) * c) / k, v = ((y - q[1]) * a - (x - q[0]) * b) / k, [W, H] = Mat.size(e); return u < 0 || u > 1 || v < 0 || v > 1 ? null : [u * W, v * H]; };
  const flash = (i, e, b, round) => { const [W, H] = Mat.size(e), q = e.q, at = (x, y) => toScr(i, q[0] + (q[2] - q[0]) * x / W + (q[6] - q[0]) * y / H, q[1] + (q[3] - q[1]) * x / W + (q[7] - q[1]) * y / H), P = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => at(...p)), el = h('div', { className: 'keyon' + (round ? ' r' : '') }); if (round) { const [x, y] = at((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), r = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) / 2; Object.assign(el.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px' }); } else { el.style.inset = '0'; el.style.clipPath = `polygon(${P.map(p => p.map(v => v.toFixed(1) + 'px').join(' ')).join(',')})`; } stage.append(el); return el; };
  function keyAt(e, x, y) { const u = inUnit(e, x, y); if (!u) return null; const o = { n: 1, ...e.o }, T = o.n * 7 + 1, i = Math.floor((u[0] - 4) / 26); if (u[1] < 4 || u[1] > 124 || i < 0 || i >= T) return null; if (u[1] < 76) for (const j of [i - 1, i]) if (j >= 0 && j < T - 1 && ![2, 6].includes(j % 7) && u[0] >= 22 + j * 26 && u[0] <= 38 + j * 26) return { m: Sound.midi(28 + j) + 1, b: [22 + j * 26, 4, 38 + j * 26, 76] }; return { m: Sound.midi(28 + i), b: [4 + i * 26, 4, 30 + i * 26, 124] }; }
  function soundAt(ev, sx, sy) {
    const i = pageAt(sx, sy); if (i < 0) return false; const p = P[i], [x, y] = toPage(i, sx, sy); let e = null; for (const t of p.els) if (t.s === 'mat' && (t.k === 'keys' ? t.o?.snd !== false : (t.k === 'staff' || t.k === 'grand') && t.o?.snd) && !waits(p, t) && inUnit(t, x, y)) e = t; if (!e) return false;
    if (e.k === 'grand') { const [u, v] = inUnit(e, x, y), [a, b] = Score.btn(e.o); if (Math.hypot(u - a, v - b) > 20) return false; playEl(i, e); return true; }
    if (e.k === 'staff') { const [u, v] = inUnit(e, x, y), W = Mat.size(e)[0]; if (Math.hypot(u - W + 16, v - 14) > 15) return false; playEl(i, e); return true; }
    const k = keyAt(e, x, y); if (!k) return false; try { stage.setPointerCapture(ev.pointerId); } catch { /* 離れた後 */ } playing.set(ev.pointerId, { i, e, ...k, off: Sound.play(k.m, { v: e.o?.v }), el: flash(i, e, k.b) }); return true;
  }
  /* そろばんの玉。どの道具を選んでいても、玉をさわれば指やペンに付いて動く。何本の指でも使える */
  const bead = new Map(); function beadAt(ev, sx, sy) {
    const i = pageAt(sx, sy); if (i < 0) return false; const p = P[i], [x, y] = toPage(i, sx, sy); let e = null; for (const t of p.els) if (t.k === 'soroban' && t.s === 'mat' && t.o?.mv !== false && !waits(p, t) && inUnit(t, x, y)) e = t; if (!e) return false;
    const [u, v] = Grab.toUnit(e, x, y), c = Math.round((u - 29) / 34); if (c < 0 || c >= String(e.o.n).length || v < 5 || v > 185) return false; const B = Mat.beads(e.o, c), L = [[-1, B.u], ...B.lo.map((q, k) => [k, q])].map(([k, q]) => [k, q, Math.abs(q - v)]).sort((a, b) => a[2] - b[2])[0]; if (L[2] > 12 || [...bead.values()].some(b => b.eid === e.id && b.c === c)) return false;
    try { stage.setPointerCapture(ev.pointerId); } catch { /* 離れた後 */ } if (![...bead.values()].some(b => b.eid === e.id)) beadAt.was = p.els; bead.set(ev.pointerId, { i, p, eid: e.id, c, b: L[0], y0: L[1], y: L[1], off: v - L[1], mv: 0 }); Assist.hide(); return true;
  }
  function beadShow(q, end) {
    const p = q.p, e = p.els.find(t => t.id === q.eid); if (!e) return; const o = { ...e.o }, lv = {}; let s = [...String(o.n)]; delete o.lv;
    if (end) { const B = Mat.beads({ ...o, lv: { [q.c]: [q.b, q.mv < 3 ? (q.b < 0 ? (q.y0 > 30 ? 17 : 44) : q.y0 < 92 + q.b * 20 ? 114 + q.b * 20 : 70 + q.b * 20) : q.y] } }, q.c); s[q.c] = (B.u > 30 ? 5 : 0) + B.lo.filter((y, k) => y < 92 + k * 20).length; o.n = s.join(''); }
    for (const b of bead.values()) if (b.eid === q.eid) lv[b.c] = [b.b, b.y]; const busy = Object.keys(lv).length; if (busy) o.lv = lv; const n = { ...e, o }, els = p.els.map(t => t === e ? n : t);
    if (busy) { p.els = els; refresh(p, Ink.box(n)); } else { setEls(p, els, Ink.box(n), true, beadAt.was); if (sel?.ids.has(n.id)) select(sel.i, sel.ids); }
  }
  function beadMove(ev, sx, sy) { const q = bead.get(ev.pointerId); if (!q) return false; const e = q.p.els.find(t => t.id === q.eid); if (!e) return true; const v = Grab.toUnit(e, ...toPage(q.i, sx, sy))[1] - q.off; q.mv = Math.max(q.mv, Math.abs(v - q.y0)); q.y = v; beadShow(q); return true; }
  const beadOff = id => { const q = bead.get(id); if (!q) return false; bead.delete(id); beadShow(q, true); return true; };
  const keyOff = id => { const k = playing.get(id); if (!k) return false; k.off(); k.el.remove(); playing.delete(id); return true; };
  function keyMove(ev, sx, sy) { const k = playing.get(ev.pointerId); if (!k) return false; const n = keyAt(k.e, ...toPage(k.i, sx, sy)); if (n && n.m !== k.m) { keyOff(ev.pointerId); playing.set(ev.pointerId, { i: k.i, e: k.e, ...n, off: Sound.play(n.m, { v: k.e.o?.v }), el: flash(k.i, k.e, n.b) }); } return true; }
  function playEl(i, e) { // 楽譜は最初から、和音は同時に。もう一度押すと止まる
    if (Sound.on) return Sound.stop(); if (e.o?.piece?.startsWith('turca')) { Sound.ctx(); return script('turca.js').then(() => playPiece(e.o), () => toast('曲を読み込めませんでした')); } if (e.k === 'grand') { const E = Score.sound(e.o), id = e.id; return E.length ? playTime(E.map(x => [...x, 0]), n => [i, P[i]?.els.filter(q => q.id === id) || [], n.beat], e.o, 'g') : toast('先に音符を入れてください'); } if (e.k === 'keys') { const m = Mat.chord(e.o || {}); if (!m.length) return toast('鍵盤を押すと音が鳴ります。和音は設定で色を付けた鍵盤が鳴ります'); return Sound.song([{ m, d: 3 }], { v: e.o?.v }); }
    const L = Mat.score({ clef: 'treble', ...e.o }); if (!L.length) return toast('先に音符を入れてください'); let el = null; Sound.song(L, { bpm: e.o?.bpm || 96, step: n => { el?.remove(); el = flash(i, e, [n.x - 13, 45, n.x + 13, 71], true); }, end: () => el?.remove() });
  }
  /* 段に分けた長い曲を、両手いっしょに通して鳴らす。鳴っている所を光らせ、ページは自動でめくる */
  function playPiece(o) {
    const P0 = Turca.play, by = new Map(), E = []; let from, find, base = 0;
    if (o.piece === 'turca') { // 前の見た目の楽譜(五線を 2 つ並べたもの)
      from = P0.findIndex(x => Turca.seg[x[0]][0] === o.sys); find = n => { const [s, b] = Turca.seg[n.bar], i = P.findIndex(p => p.els.some(e => e.o?.piece === 'turca' && e.o.sys === s)); return [i, i < 0 ? [] : P[i].els.filter(e => e.o?.piece === 'turca' && e.o.sys === s), b + n.beat]; };
    } else {
      const len = {}; for (const [s, l] of P0) len[s] = l; from = P0.findIndex(x => x[0] === o.b[0]);
      find = n => { if (by.has(n.bar)) { const r = by.get(n.bar); return [r[0], r[1], r[2] + n.beat]; } for (let i = 0; i < P.length; i++) { const e = P[i].els.find(e => e.o?.piece === o.piece && e.o.b[0] <= n.bar && n.bar < e.o.b[1]); if (!e) continue; let b = 0; for (let k = e.o.b[0]; k < n.bar; k++) b += len[k] || 0; by.set(n.bar, [i, [e], b]); return [i, [e], b + n.beat]; } return [-1, [], 0]; };
    }
    if (from < 0) return; for (const [s, len, ev] of P0.slice(from)) { for (const [t, m, d, v] of ev) E.push([base + t, m, d, v, Math.max(0, t), s]); base += len; }
    playTime(E, find, o);
  }
  function playTime(E, find, o) { // E: [時刻, 音, 長さ, 強さ, 小節の中の拍, 小節]
    E.sort((a, b) => a[0] - b[0]); const L = [], first = E[0][0];
    for (const [t, m, d, v, beat, bar] of E) { let n = L[L.length - 1]; if (!n || t - n.t > .004) L.push(n = { t, m: [], len: [], vol: [], bar, beat }); n.m.push(m); n.len.push(d); n.vol.push(v); }
    L.forEach((n, k) => { n.d = k + 1 < L.length ? L[k + 1].t - n.t : Math.max(...n.len); }); if (first < 0) L[0].d = L[1].t - L[0].t;
    let lit = [], was = ''; const off = () => { lit.forEach(x => x.remove()); lit = []; }, id = note.id;
    const show = n => {
      if (!note || note.id !== id) return Sound.stop(); const [i, S, beat] = find(n); if (i < 0 || !S.length) return off();
      const X = S.map(e => { if (e.k === 'grand') return Score.at(e.o, beat); let t = 0, x = null; for (const q of Mat.score({ ...e.o })) { if (t > beat + .01) break; if (q.m.length) x = q.x; t += q.d; } return x == null ? null : [x - 12, 28, x + 12, 96]; }), key = i + ':' + n.bar + ':' + X.join();
      if (key === was) return; was = key; off(); if (i !== pi) goPage(i, true); const g = S.find(e => e.k === 'grand'); if (g) reveal(i, g.q[1], g.q[7] - g.q[1]); S.forEach((e, k) => { if (X[k]) lit.push(flash(i, e, X[k])); });
    };
    Sound.song(L, { bpm: o.bpm || 120, step: show, end: off });
  }
  function tapAt(sx, sy) { // テープの開閉
    const i = pageAt(sx, sy); if (i < 0) return false; const p = P[i], [x, y] = toPage(i, sx, sy), t = tapeOf(p, x, y); if (!t) return Assist.tap(p, x, y); const g = t.t === 't' && Ink.gapAt(t, x, y);
    p.els = p.els.map(e => e !== t ? e : e.t === 'p' ? { ...e, o: !e.o } : { ...e, op: e.op?.includes(g) ? e.op.filter(k => k !== g) : [...(e.op || []), g] }); refresh(p, Ink.box(t)); touch(p); return true;
  }
  const press = (e, prev, d, dt) => {
    if (e.pointerType === 'pen' && e.pressure > 0) return Math.pow(e.pressure, .8);
    const v = dt > 0 ? d / dt : 0, t = Math.max(.28, .72 - v * .16); return prev == null ? .5 : prev + (t - prev) * .18;
  };
  /* 筆ペンの穂の動き。筆圧で開き、速いと細く、かすれやすい。開き具合は進んだ距離に合わせてゆっくり追いつくので、線がなめらかに太る */
  const Brush = {
    aim(e, v) { const f = Math.min(1, v / 2.6), tl = e.altitudeAngle != null && e.pointerType === 'pen' ? 1 + .3 * Math.max(0, 1 - e.altitudeAngle / 1.1) : 1; return Math.min(.99, (e.pointerType === 'pen' && e.pressure > 0 ? (.05 + 1.12 * Math.pow(e.pressure, 1.05)) * (1 - .22 * f) : .56 - .36 * f) * tl); },
    start(a, e) { a.br = { w: this.aim(e, 0) * .7, v: 0, run: 0 }; return a.br.w; },
    step(a, e, d, dt, W) { const b = a.br, v = d * cam.z / Math.max(1, dt); b.v += (v - b.v) * Math.min(1, dt / 24 + .12); b.run += d; const go = 1 - Math.exp(-Math.max(d / (W * .7), dt / 90)); b.w += (this.aim(e, b.v) - b.w) * go; const dry = (S.pen.dry ?? 40) / 40, k = Math.max(0, (b.v - 1.5) / 2.2) + Math.max(0, b.run / (W * 90) - .5) * .5, n = b.run > W * 3 && b.w > .2 ? Math.min(8, Math.round(k * 5 * dry)) : 0; return n + Math.max(0, Math.min(.99, b.w)); },
    lift(a) { // はらいは先を細く、とめは太さを残す
      const p = a.el.p, n = p.length / 3, W = a.el.w; if (n < 3) return; const wd = i => p[i * 3 + 2] % 1, L = [0]; for (let i = n - 1; i > 0; i--) L.push(L[L.length - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2])); const T = L[n - 1], at = i => L[n - 1 - i], f = Math.min(1, a.br.v / 1.6);
      if (a.br.v > .32) { const l = Math.min(T * .5, W * (1.4 + 4.2 * f)); for (let i = 0; i < n; i++) if (at(i) < l) { const v = p[i * 3 + 2]; p[i * 3 + 2] = Math.floor(v) + v % 1 * Math.pow(at(i) / l, .72); } const k = Math.max(0, n - 4), x = p[n * 3 - 3] - p[k * 3], y = p[n * 3 - 2] - p[k * 3 + 1], h = Math.hypot(x, y); if (h > .5) p.push(p[n * 3 - 3] + x / h * W * .5 * f, p[n * 3 - 2] + y / h * W * .5 * f, 0); }
      else { const l = Math.min(T * .4, W * .8); let k = n - 1; while (k > 0 && at(k) < l) k--; const w = Math.max(wd(k), wd(Math.max(0, k - 2))) * .96; for (let i = k + 1; i < n; i++) if (wd(i) < w) p[i * 3 + 2] = Math.min(.99, w); }
    }
  };
  function begin(e, x, y, hd) {
    Assist.begin();
    if (hint) { hint = null; placeOver(); }
    const T = S.tool; let i = sel && hd ? sel.i : pageAt(x, y);
    if (sel) {
      const [px, py] = toPage(sel.i, x, y), b = sel.b; if (sel.paint != null && !hd && Handy.paintAt(sel, px, py)) return;
      if (sel.els.some(e => e.lk)) { dropSel(); if (T !== 'lasso') return; } else if (hd || (px > b[0] - 6 && px < b[2] + 6 && py > b[1] - 6 && py < b[3] + 6)) { const c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; act = { id: e.pointerId, mode: hd || (sel.turn ? 'turn' : 'move'), el0: sel.els[0], i: sel.i, s: [px, py], c, x, y }; if (hd?.[0] === 'g') act.off = Grab.offset(sel.els[0], +hd.slice(1), px, py); return; }
      if (sel) { dropSel(); if (T !== 'lasso') return; }
    }
    if (T === 'laser') { const q = { on: true, p: [[x, y, performance.now()]], at: [x, y] }; lasers.forEach(l => { l.on = false; }); lasers.push(q); act = { id: e.pointerId, laser: q, i }; return drawLive(); }
    if (i < 0) return;
    pi = i; const p = P[i], [px, py] = toPage(i, x, y), base = { id: e.pointerId, i, p, type: e.pointerType, t0: performance.now(), x, y };
    if (T !== 'eraser' && T !== 'lasso' && T !== 'tape' && T !== 'text' && tapeOf(p, px, py)) { act = { ...base, tape: true }; return; }
    if (T === 'pen' || T === 'hl') {
      const o = S[T], el = { id: Ink.uid(), t: 's', k: T === 'hl' ? 'hl' : o.k, c: o.c, w: T === 'hl' ? o.w : o.w[o.k], p: [px, py, press(e, null, 0, 0)], ts: Date.now() }; if (T === 'hl') el.sq = 1;
      act = { ...base, el, lp: [px, py], lt: e.timeStamp, raw: [px, py], trace: [px, py, .5] }; const rl = Gauge.rail(i, px, py, el.w); if (rl) { act.rail = rl; act.t0r = rl.t(px, py); if (el.k === 'pen') el.k = 'ball'; act.raw = rl.at(act.t0r); act.el.p = [...act.raw, .5]; } else if (T === 'pen' && S.pen.hold) armHold(); if (act.el.k === 'brush') { act.el.br = 3; act.el.p[2] = Brush.start(act, e); }
    } else if (T === 'eraser') { act = { ...base, er: true, before: p.els, last: [px, py] }; cursor = [x, y]; erase(px, py); }
    else if (T === 'lasso') { act = { ...base, lasso: [px, py] }; }
    else if (T === 'shape') { act = S.shape.s === 'fan' ? { ...base, fan: 1, sw: 0, fr: 0, el: mkFan(px, py, 1, { a0: 0, th: 1 }), s: [px, py] } : { ...base, el: mkShape(S.shape.s, px, py, px, py), s: [px, py] }; }
    else if (T === 'tape') { act = { ...base, el: { id: Ink.uid(), t: 'p', q: [px, py, px, py], c: S.tape.c, w: S.tape.w, ts: Date.now() }, s: [px, py] }; }
    else if (T === 'text') { act = { ...base, text: [px, py] }; }
    else if (T === 'stamp') { act = { ...base, stamp: true, el: stampAt(px, py) }; }
    drawLive();
  }
  const tapeOf = (p, x, y) => { const l = p.els.filter(e => !waits(p, e) && (e.t === 'p' ? Ink.touches(e, x, y, 0) : e.t === 't' && Ink.gapAt(e, x, y) >= 0)); return l.filter(e => e.t === 'p').pop() || l.pop(); };
  const FANS = { 'p:sect': { a0: 45, th: 90 }, 'p:quar': { a0: 0, th: 90 }, 'p:semi': { a0: 0, th: 180 }, 'p:arc': { a0: 27, th: 126, k: 'arc' } };
  function mkFan(cx, cy, r, x) { // 中心と半径(ページの長さ)から、おうぎ形を作る
    const o = S.shape, e = { ...Mat.make('fan', { fl: !!o.fl, fa: Math.round((o.fa ?? .18) * 100), d: !!o.d, ...x }), id: act?.el?.id || Ink.uid(), ts: Date.now(), c: o.c, w: o.w }, [W, H] = Mat.size(e), [u, v] = Mat.def('fan').org(e.o), z = r / e.o.r, a = cx - u * z, b = cy - v * z; return { ...e, q: [a, b, a + W * z, b, a + W * z, b + H * z, a, b + H * z] };
  }
  function pullFan(a, x, y) { // 中心から引き出し、そのまま回すと角が開く
    const dx = x - a.s[0], dy = y - a.s[1], r = Math.hypot(dx, dy), d = Math.atan2(-dy, dx) * 180 / Math.PI; if (r < 14) return; if (a.f0 == null || (Math.abs(a.sw) < 5 && r > a.fr + 6)) { a.f0 = d; a.sw = 0; a.fd = d; a.fr = r; } a.fr = Math.max(a.fr, r); let t = (d - a.fd) % 360; if (t > 180) t -= 360; if (t < -180) t += 360; a.sw = Math.max(-360, Math.min(360, a.sw + t)); a.fd = d;
    const s = Math.round(a.sw / 15) * 15, w = Math.abs(a.sw - s) < 2 && s ? s : Math.round(a.sw), th = Math.max(1, Math.abs(w)), a0 = Math.round(w < 0 ? a.f0 + w : a.f0); a.el = mkFan(...a.s, r, { a0: (a0 % 360 + 360) % 360, th }); a.say = Math.abs(w) < 5 ? '回すと開く' : th + '°';
  }
  function mkShape(s, x1, y1, x2, y2) {
    if (FANS[s]) { const f = FANS[s], [W, H] = Mat.def('fan').size({ ...Mat.def('fan').o, ...f }), z = Math.max(Math.abs(x2 - x1) / W, Math.abs(y2 - y1) / H, .02), [u, v] = Mat.def('fan').org({ ...Mat.def('fan').o, ...f }); return mkFan((x2 < x1 ? x1 - W * z : x1) + u * z, (y2 < y1 ? y1 - H * z : y1) + v * z, 100 * z, f); }
    if (s[1] === ':') { // 図形・立体の一覧から選んだもの。形の比を保って枠に入れる
      const k = s.slice(2), o = S.shape, sd = s[0] === 's' && Ins.solidEl(k), so = sd && Graph.solid(sd), r = sd ? so.w / so.h : Mat.PLANE[k][3], w = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1) * r, 1), hh = w / r, x = x2 < x1 ? x1 - w : x1, y = y2 < y1 ? y1 - hh : y1, b = { id: act?.el?.id || Ink.uid(), t: 'h', c: o.c, w: o.w, ts: Date.now(), ...(o.d ? { d: 1 } : {}) };
      if (sd) return { ...sd, ...b, d: undefined, fl: o.fl ? 1 : 0, q: [x, y, x + w, y, x + w, y + hh, x, y + hh] };
      const open = Mat.PLANE[k][2]; return { ...b, s: open ? 'curve' : 'poly', ...(o.fl && !open ? { fl: 1, fa: o.fa } : {}), q: Mat.place(Mat.unit(k), x, y, w, hh) };
    }
    const o = S.shape, b = { id: act?.el?.id || Ink.uid(), t: 'h', s, c: o.c, w: o.w, ts: Date.now(), ...(o.fl && !['line', 'arrow', 'axes'].includes(s) ? { fl: 1, fa: o.fa } : {}), ...(o.d ? { d: 1 } : {}) };
    if (s === 'line' || s === 'arrow') b.q = Ink.snapLine(x1, y1, x2, y2);
    else { let w = x2 - x1, hh = y2 - y1; if (Math.abs(Math.abs(w) - Math.abs(hh)) < 7) hh = Math.sign(hh || 1) * Math.abs(w); if (s === 'axes') { x1 = Math.min(x1, x1 + w); y1 = Math.min(y1, y1 + hh); w = Math.abs(w); hh = Math.abs(hh); } b.q = s === 'tri' ? [x1 + w / 2, y1, x1 + w, y1 + hh, x1, y1 + hh] : [x1, y1, x1 + w, y1, x1 + w, y1 + hh, x1, y1 + hh]; }
    if (s === 'axes') { const { fs, pr, ...keep } = S.gr && S.gr.dim !== 3 ? S.gr : { dim: 2, g: { x0: -5, x1: 5, y0: -5, y1: 5, xn: 'x', yn: 'y', grid: true, num: true, arrow: true, ox: true } }; return { ...b, ...keep, s: 'graph', dim: 2, g: S.gr?.dim === 1 ? { x0: -5, x1: 5, y0: -5, y1: 5 } : { ...keep.g, eq: false }, fs: [], c: 'ink', id: b.id }; }
    return b;
  }
  function sizeSnap(a, x, y) { // 整えたあと、ペンを離さずに動かすと大きさが変わる
    const [hx, hy] = a.hold; if (!a.big && Math.hypot(x - hx, y - hy) * cam.z < 16) return; a.big = a.big || { el: a.el, b: Ink.boxAll([a.el]) }; const b = a.big.b, mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, d = Math.hypot(hx - mx, hy - my); if (d < 8) return;
    const k = Math.max(.15, Math.min(8, Math.hypot(x - mx, y - my) / d)); a.el = Ink.xform(a.big.el, [k, 0, 0, k, mx - k * mx, my - k * my]); drawLive();
  }
  function armHold() { clearTimeout(act.ht); const a = act; a.ht = setTimeout(() => { if (act !== a || a.snap) return; const r = Ink.recognize(a.trace); if (!r) return; a.snap = r.s; a.hold = a.trace.slice(-3); a.el = { id: a.el.id, t: 'h', s: r.s, q: r.q, c: a.el.c, w: a.el.k === 'ball' ? a.el.w : a.el.w * .8, ts: a.el.ts }; navigator.vibrate?.(8); drawLive(); }, 520); }
  function move(e, x, y) {
    const a = act, i = a.i;
    if (a.laser) { a.laser.at = [x, y]; for (const c of coalesced(e)) { const q = local(c); a.laser.p.push([...q, performance.now()]); } return drawLive(); }
    const [px, py] = toPage(i, x, y);
    if (a.mode) {
      if (!sel || (!sel.m && Math.hypot(x - a.x, y - a.y) < 3)) return; lift(); const [cx0, cy0] = a.c, b = sel.b;
      if (a.mode === 'turn') { const o = a.el0.s === 'solid' ? { yaw: .5, pitch: .32, ...a.el0.o } : { yaw: -.6, pitch: .42, ...a.el0.g }; sel.m = [1, 0, 0, 1, 0, 0]; sel.els = [Graph.turn(a.el0, o.yaw + (x - a.x) * .01, Math.max(-1.55, Math.min(1.55, o.pitch + (y - a.y) * .01)))]; return drawLive(); }
      if (/^g\d+$/.test(a.mode)) { a.at = [x, y]; sel.m = [1, 0, 0, 1, 0, 0]; sel.els = [Grab.drag(a.el0, +a.mode.slice(1), px, py, a.off)]; placeOver(); return drawLive(); }
      if (/^[vd]\d+$/.test(a.mode)) { sel.m = [1, 0, 0, 1, 0, 0]; sel.els = [Shape.drag(a.el0, a.mode, px, py)]; placeOver(); return drawLive(); }
      if (a.mode === 'move') sel.m = [1, 0, 0, 1, ...snapMove(a, px - a.s[0], py - a.s[1])];
      else if (a.mode === 'scale') { const d0 = Math.hypot(b[2] - b[0], b[3] - b[1]), k = Math.max(.08, ((px - b[0]) * (b[2] - b[0]) + (py - b[1]) * (b[3] - b[1])) / (d0 * d0)); sel.m = [k, 0, 0, k, b[0] - k * b[0], b[1] - k * b[1]]; }
      else if (a.mode === 'sx') { const k = Math.max(8 / (b[2] - b[0]), (px - b[0]) / (b[2] - b[0])); sel.m = [k, 0, 0, 1, b[0] - k * b[0], 0]; }
      else if (a.mode === 'sy') { const k = Math.max(8 / (b[3] - b[1]), (py - b[1]) / (b[3] - b[1])); sel.m = [1, 0, 0, k, 0, b[1] - k * b[1]]; }
      else { let t = Math.atan2(py - cy0, px - cx0) + Math.PI / 2; const q = Math.round(t / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(t - q) < .06) t = q; const C = Math.cos(t), N = Math.sin(t); sel.m = [C, N, -N, C, cx0 - C * cx0 + N * cy0, cy0 - N * cx0 - C * cy0]; }
      placeOver(); return drawLive();
    }
    if (a.er) { cursor = [x, y]; for (const c of coalesced(e)) { const [ex, ey] = toPage(i, ...local(c)), d = Math.hypot(ex - a.last[0], ey - a.last[1]), n = Math.max(1, Math.ceil(d / (S.er.w / 3))); for (let k = 1; k <= n; k++) erase(a.last[0] + (ex - a.last[0]) * k / n, a.last[1] + (ey - a.last[1]) * k / n); a.last = [ex, ey]; } return drawLive(); }
    if (a.lasso) { a.lasso.push(px, py); return drawLive(); }
    if (a.text || a.tape) return; if (a.stamp) { a.el = { ...stampAt(px, py), id: a.el.id }; return drawLive(); }
    if (a.rail) { const t = a.rail.t(px, py), q = a.rail.at(t); a.raw = q; a.el = { ...a.el, p: [...a.rail.at(a.t0r), .5, ...q, .5] }; Gauge.say(Shape.show(Math.abs(t - a.t0r) / Shape.CM) + 'cm', x, y); return drawLive(); }
    if (a.el.t === 's') {
      if (a.el.k === 'hl' && S.hl.line) { const [sx, sy] = a.el.p; let ex = px, ey = py; if (Math.abs(ey - sy) < Math.max(10, Math.abs(ex - sx) * .14)) ey = sy; else if (Math.abs(ex - sx) < Math.abs(ey - sy) * .14) ex = sx; a.el = { ...a.el, p: [sx, sy, .5, ex, ey, .5] }; return drawLive(); }
      const p = a.el.p.slice(); let far = 0;
      for (const c of coalesced(e)) {
        const [qx, qy] = toPage(i, ...local(c)), n = p.length, d = Math.hypot(qx - a.raw[0], qy - a.raw[1]); if (d < .25) continue; far += d;
        const pr = a.br ? Brush.step(a, c, d, c.timeStamp - a.lt, a.el.w) : press(c, p[n - 1], d * cam.z, c.timeStamp - a.lt); a.raw = [qx, qy]; a.trace.push(qx, qy, .5); a.lt = c.timeStamp;
        const k = c.pointerType === 'pen' ? .62 : .5, nx = a.lp[0] + (qx - a.lp[0]) * k, ny = a.lp[1] + (qy - a.lp[1]) * k; a.lp = [nx, ny];
        if (Math.hypot(nx - p[n - 3], ny - p[n - 2]) > .5) p.push(nx, ny, a.br ? pr : p[n - 1] + (pr - p[n - 1]) * .45);
      }
      a.el = { ...a.el, p }; a.pred = [...a.raw, p[p.length - 1]]; if (e.pointerType === 'pen' && e.getPredictedEvents) { const z = e.getPredictedEvents().filter(k => k.timeStamp - e.timeStamp < 14).pop(); if (z) { const [zx, zy] = toPage(i, ...local(z)); if (Math.hypot(zx - a.raw[0], zy - a.raw[1]) * cam.z < 26) a.pred.push(zx, zy, a.pred[2]); } } // 少し先の位置まで描いて、遅れを減らす
      if (a.ht && Math.hypot(x - a.x, y - a.y) > 4) { a.x = x; a.y = y; armHold(); } return drawLive();
    }
    if (a.snap) { if (a.snap === 'line') { a.el = { ...a.el, q: Ink.snapLine(a.el.q[0], a.el.q[1], px, py) }; drawLive(); } else sizeSnap(a, px, py); return; }
    if (a.fan) { a.at2 = [x, y]; pullFan(a, px, py); placeOver(); return drawLive(); }
    if (a.el.t === 'p') a.el = { ...a.el, q: Ink.snapLine(...a.s, px, py) }; else a.el = mkShape(S.shape.s, ...a.s, px, py);
    drawLive();
  }
  const coalesced = e => { const c = e.getCoalescedEvents ? e.getCoalescedEvents() : []; return c.length ? c : [e]; };
  function erase(x, y) {
    const p = act.p, r = S.er.w / 2 * Math.max(1, cam.z * .8) / cam.z; let reg = null, ch = false; const out = [];
    for (const e of p.els) {
      if (e.lk || waits(p, e) || e.t === 'i' || e.t === 't' || (S.er.hl && e.k !== 'hl') || e.s === 'graph' || e.s === 'mat') { out.push(e); continue; }
      if (e.t === 's' && S.er.mode === 'part') { const c = Ink.cut(e, x, y, r); if (c) { ch = true; reg = Ink.join(reg, Ink.box(e)); out.push(...c); } else out.push(e); }
      else if (Ink.touches(e, x, y, r)) { ch = true; reg = Ink.join(reg, Ink.box(e)); } else out.push(e);
    }
    if (ch) { p.els = out; refresh(p, reg); }
  }
  function cancelAct() { if (!act) return; const a = act; act = null; clearTimeout(a.ht); if (a.rail) Gauge.say(null); if (a.snap) { add(a.p, a.el); return drawLive(); } if (a.er) { a.p.els = a.before; refresh(a.p); } if (a.mode && sel && sel.m) { hidden.clear(); sel.m = null; sel.gl = null; if (a.mode === 'turn' || /^[vdg]\d+$/.test(a.mode)) sel.els = [a.el0]; refresh(sel.p, sel.b); placeOver(); } if (a.laser) a.laser.on = false; drawLive(); }
  function end(e) {
    const a = act; act = null; clearTimeout(a.ht); if (a.rail) Gauge.say(null); const [x, y] = local(e), still = Math.hypot(x - a.x, y - a.y) < 6;
    if (a.laser) { a.laser.on = e.pointerType !== 'touch' && false; return drawLive(); }
    if (a.mode) { if (sel && sel.m) bake(); else if (still && sel && a.mode === 'move' && sel.els.length === 1) Grab.press(sel.i, sel.els[0], ...toPage(sel.i, x, y)); return; }
    if (a.tape) { tapAt(x, y); return; }
    if (a.er) { cursor = e.pointerType === 'mouse' ? cursor : null; if (a.p.els !== a.before) setEls(a.p, a.p.els, null, true, a.before); return drawLive(); }
    if (a.text) { const t = [...a.p.els].reverse().find(o => o.t === 't' && Ink.touches(o, ...a.text, 4)); const M = !t && [...a.p.els].reverse().find(o => o.s === 'mat' && !o.lk && Ink.touches(o, ...a.text, 0)); if (M) { select(a.i, new Set([M.id])); if (Grab.press(a.i, M, ...a.text, true)) return; dropSel(); } startText(a.i, t, a.text); return; }
    if (a.lasso) {
      const q = a.lasso; let ids;
      if (q.length < 8 || still && Ink.boxAll([{ t: 'h', s: 'path', w: 0, q }])[2] - q[0] < 12) { const t = [...a.p.els].sort((m, n) => Ink.layer(n) - Ink.layer(m)).find(o => !waits(a.p, o) && Ink.touches(o, q[0], q[1], 8 / cam.z)); ids = new Set(t ? [t.id] : []); }
      else { const R = a.p.els.map(o => [o, !o.lk && !waits(a.p, o) && Ink.lassoed(o, q)]).filter(r => r[1]), on = R.filter(r => r[1] === true); ids = new Set((on.length ? on : R.slice(-1)).map(r => r[0].id)); } // 図や画像の上に書いた字だけを囲んだときは、下の図は選ばない
      if (ids.size) select(a.i, ids); return drawLive();
    }
    if (a.fan || (a.el?.k === 'fan' && FANS[S.shape.s])) { let e = a.el; if (a.fan && (still || a.f0 == null)) e = mkFan(...a.s, 75, { a0: 30, th: 120 }); else if (a.fan && Math.abs(a.sw) < 5) e = mkFan(...a.s, a.fr, { a0: (Math.round(a.f0) % 360 + 360) % 360, th: 60 }); else if (!a.fan && still) e = mkFan(...a.s, 65, FANS[S.shape.s]); add(a.p, { ...e, id: a.el.id }); select(a.i, new Set([a.el.id])); return drawLive(); }
    let el = a.el; if (a.stamp) { add(a.p, el); return drawLive(); }
    if (el.t === 's') { if (el.k === 'hl' && el.p.length < 6) { return drawLive(); } if (el.k !== 'hl' && el.p.length > 3) { const p = el.p; if (Math.hypot(a.raw[0] - p[p.length - 3], a.raw[1] - p[p.length - 2]) > .3) p.push(...a.raw, p[p.length - 1]); if (a.br) Brush.lift(a); } el.du = Math.round(performance.now() - a.t0); }
    else if (!a.snap && still && el.t === 'h' && /^[ps]:|^(rect|ellipse|tri)$/.test(S.shape.s)) { const w = 130; el = mkShape(S.shape.s, a.s[0] - w / 2, a.s[1] - w / 2, a.s[0] + w / 2, a.s[1] + w / 2, true); } // タップだけなら決まった大きさ
    else if (!a.snap && Math.hypot(el.q[0] - el.q[el.t === 'p' || el.q.length === 4 ? 2 : 4], el.q[1] - el.q[el.t === 'p' || el.q.length === 4 ? 3 : 5]) < 6) return drawLive();
    add(a.p, el); drawLive(); if (el.t === 's') Assist.stroke(a.p, el); if (el.t === 'h' && Shape.kind(el)) offer(a.i, el);
  }

  /* ---- キーボード ---- */
  let space = false;
  document.addEventListener('selectionchange', () => { if (txt?.e.gk) drawLive(); });
  addEventListener('keydown', e => {
    if (!open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || $('.back')) { if (txt && e.key === 'Escape') endText(); return; }
    const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey;
    if (c && k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); } else if (c && k === 'y') { e.preventDefault(); doRedo(); }
    else if (c && k === 'c' && sel) copySel(); else if (c && k === 'x' && sel) { copySel(); delSel(); } else if (c && k === 'd' && sel) { e.preventDefault(); paste(sel.els, 18); }
    else if (c && (k === '=' || k === '+' || k === ';')) { e.preventDefault(); zoomAt(cam.z * 1.25, SW / 2, SH / 2); } else if (c && k === '-') { e.preventDefault(); zoomAt(cam.z / 1.25, SW / 2, SH / 2); } else if (c && k === '0') { e.preventDefault(); zoomAt(present ? pageZ(pi) : fitZ(), SW / 2, SH / 2); }
    else if (c) return; else if ((k === 'delete' || k === 'backspace') && sel) delSel();
    else if (k === 'escape') { if (sel) dropSel(); else if (replay) stopReplay(); else if (present) setPresent(false); }
    else if (k === ' ') { e.preventDefault(); space = true; } else if (['arrowright', 'pagedown'].includes(k)) forward(); else if (['arrowleft', 'pageup'].includes(k)) backward();
    else if (k === 'arrowdown' || k === 'arrowup') { cam.y += (k === 'arrowdown' ? 80 : -80) / cam.z; clampCam(); moved(); }
    else { const t = { p: 'pen', h: 'hl', e: 'eraser', l: 'lasso', s: 'shape', t: 'text', k: 'stamp', m: 'tape', r: 'laser', v: 'hand' }[k]; if (t) setTool(t); }
  });
  addEventListener('keyup', e => { if (e.key === ' ') space = false; });
  addEventListener('paste', e => { if (!open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const f = [...(e.clipboardData?.files || [])].filter(x => x.type.startsWith('image/')); if (f.length) addImages(f); else if (clip) paste(); });
  stage.addEventListener('dragover', e => e.preventDefault());
  stage.addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files]; const im = f.filter(x => x.type.startsWith('image/')), pd = f.find(x => x.type === 'application/pdf'); if (im.length) addImages(im); else if (pd) addPdf(pd); });

  /* ---- 挿入 ---- */
  async function shrink(file) {
    const u = URL.createObjectURL(file), im = new Image(); await new Promise((ok, ng) => { im.onload = ok; im.onerror = ng; im.src = u; });
    const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), png = file.type === 'image/png', w = im.naturalWidth, hh = im.naturalHeight;
    if (k === 1 && /png|jpeg|webp/.test(file.type) && file.size < 3e6) return { b: file, w, h: hh };
    const c = h('canvas'); c.width = w * k; c.height = hh * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return { b: await toBlob(c, png ? 'image/png' : 'image/jpeg', .88), w, h: hh };
  }
  async function addImages(files) {
    const i = pi, p = P[i], n = [];
    for (const f of files) try { const r = await shrink(f), id = await Store.addBlob(r.b), k = Math.min(p.w * .6 / r.w, p.h * .5 / r.h, 1), w = r.w * k, hh = r.h * k; let [cx0, cy0] = toPage(i, SW / 2, SH / 2); const x = Math.max(8, Math.min(p.w - w - 8, cx0 - w / 2 + n.length * 20)), y = Math.max(8, Math.min(p.h - hh - 8, cy0 - hh / 2 + n.length * 20)); getImg(id); await images.get(id).p; n.push({ id: Ink.uid(), t: 'i', b: id, q: [x, y, x + w, y, x, y + hh], ts: Date.now() }); } catch { toast('この画像は読み込めませんでした'); }
    if (!n.length || !P.includes(p)) return; setEls(p, [...p.els, ...n], Ink.boxAll(n)); setTool('lasso'); select(P.indexOf(p), new Set(n.map(e => e.id)));
  }
  async function addPdf(file) { const list = await pdfPages(file, note.id); if (!list || !open) return; const l = P.slice(); l.splice(pi + 1, 0, ...list); const at = pi + 1; setPages(l); goPage(at); toast(list.length + ' ページを追加しました'); }
  async function insertPage(at, bg) {
    const ref = P[Math.max(0, Math.min(P.length - 1, at - 1))], base = ref.bg.t === 'pdf' ? { t: 'plain', paper: 'white' } : ref.bg, p = { id: Ink.uid(), note: note.id, w: ref.w, h: ref.h, bg: { ...(bg || base) }, els: [], mark: false, u: 0 };
    Store.pages.set(p.id, p); await Store.savePage(p); const l = P.slice(); l.splice(at, 0, p); setPages(l); goPage(at);
  }
  function room(p, w, hh, cx0, cy0) { // 中央に近くて、ほかのものと重ならない場所をさがす。なければ中央から少しずらす
    const B = p.els.map(Ink.box), cx1 = v => Math.max(10, Math.min(p.w - w - 10, v)), cy1 = v => Math.max(10, Math.min(p.h - hh - 10, v)), x0 = cx1(cx0 - w / 2), y0 = cy1(cy0 - hh / 2), vw = p.w, vh = present ? p.h : Math.max(p.h * .6, SH / cam.z); let best = null;
    for (let dy = -vh; dy <= vh; dy += 20) for (let dx = -vw; dx <= vw; dx += 20) { const x = cx1(x0 + dx), y = cy1(y0 + dy), d = Math.hypot(x - x0, y - y0); if (best && d >= best[2]) continue; const r = [x - 6, y - 6, x + w + 6, y + hh + 6]; if (!B.some(b => Ink.hit(b, r))) best = [x, y, d]; }
    if (best) return best; let x = x0, y = y0; for (let t = 0; t < 12 && B.some(b => Math.hypot(b[0] - x, b[1] - y) < 14); t++) { x += 26; y += 26; } return [x, y];
  }
  /* 下に出る画面(高さ h)にかくれないように、ページの y0〜y1 を上へずらす */
  function above(i, y0, y1, h) { const a = toScr(i, 0, y0)[1], b = toScr(i, 0, y1)[1], low = stage.getBoundingClientRect().bottom - innerHeight + h, B = SH - low - 16; if (b <= B && a >= 8) return; cam.y += (b > B ? Math.min(b - B, a - 8) : a - 8) / cam.z; moved(); }
  function reveal(i, y, hh) { if (present) return; const a = toScr(i, 0, y)[1], b = toScr(i, 0, y + hh)[1]; if (a >= 60 && b <= SH - 20) return; cam.y += ((a + b) / 2 - SH / 2) / cam.z; clampCam(); moved(); }
  function insert(e, w, hh) { // 見えている所の中央に入れて、選んだ状態にする
    const i = pi, p = P[i], k = Math.min(1, p.w * .9 / w, p.h * .9 / hh), [cx0, cy0] = toPage(i, SW / 2, SH / 2); w *= k; hh *= k;
    const [x, y] = room(p, w, hh, cx0, cy0); reveal(i, y, hh);
    const n = { ...e, id: Ink.uid(), ts: Date.now(), q: [x, y, x + w, y, x + w, y + hh, x, y + hh] };
    add(p, n); setTool('lasso'); select(i, new Set([n.id]));
  }
  function insertRaw(i, e) { const n = { id: Ink.uid(), ts: Date.now(), ...e }; add(P[i], n); setTool('lasso'); select(i, new Set([n.id])); }
  function swap(id, f) { if (sel && sel.ids.has(id)) return editSel(x => x.id === id ? f(x) : x); const p = P.find(x => x.els.some(e => e.id === id)); if (!p) return; const o = p.els.find(e => e.id === id), n = f(o); setEls(p, p.els.map(e => e === o ? n : e), Ink.join(Ink.box(o), Ink.box(n))); }
  const stampEl = r => ({ ...Mat.make(r.k, r.o), ...(r.st ? { st: r.st } : {}), ...(r.c ? { c: r.c } : {}) });
  function stampAt(x, y) { const e = stampEl(S.stamp.cur), [w, hh] = Mat.size(e), k = S.stamp.w / Math.max(w, hh), W = w * k, H = hh * k; e.w *= Math.max(.5, Math.min(2.5, k)); const t = (S.stamp.rot || 0) * Math.PI / 180, C = Math.cos(t), N = Math.sin(t), at = (u, v) => [x + u * C - v * N, y + u * N + v * C]; return { ...e, id: Ink.uid(), ts: Date.now(), q: [...at(-W / 2, -H / 2), ...at(W / 2, -H / 2), ...at(W / 2, H / 2), ...at(-W / 2, H / 2)] }; }

  /* ---- ツールバー ---- */
  const TOOLS = [['pen', 'ペン'], ['hl', '蛍光ペン'], ['eraser', '消しゴム'], ['lasso', '選択'], ['shape', '図形'], ['stamp', 'スタンプ'], ['text', 'テキスト'], ['tape', '目隠しテープ'], ['laser', 'レーザーポインター'], ['hand', '移動']];
  function setTool(t) { Handy.sizeMode(false); if (txt) endText(); if (t !== 'lasso') dropSel(); S.tool = t; cursor = null; lasers = []; saveSet(); tools(); opts(); drawLive(); stage.dataset.tool = t; }
  function tools() {
    $('#tools').replaceChildren(...TOOLS.map(([k, l]) => h('button', { type: 'button', className: 'ib tool', 'aria-label': l, title: l, 'aria-pressed': String(S.tool === k), onclick: e => S.tool === k ? toolPop(e.currentTarget) : setTool(k) }, icon(k), ['pen', 'hl', 'shape', 'text', 'tape'].includes(k) ? h('i', { className: 'dot', style: { background: Ink.resolve(S[k].c, 'white') } }) : null))); Handy.mark();
  }
  const inkCss = c => c === 'ink' ? 'linear-gradient(135deg,#17181c 50%,#fff 50%)' : c;
  function swatches(pal, cur, fn, custom) {
    return pal.map((c, i) => h('button', { type: 'button', className: 'sw', 'aria-label': c === 'ink' ? '黒(黒板では白)' : '色 ' + c, 'aria-pressed': String(c === cur), onclick: e => { if (c === cur && custom) colorPop(e.currentTarget, null, c, v => { pal[i] = v; fn(v); }); else fn(c); } }, h('i', { style: { background: inkCss(c) } })));
  }
  const MANY = ['ink', '#5c6370', '#9aa1ad', '#d92b2b', '#ff5d7a', '#e07a00', '#f2b400', '#7a9a01', '#12805c', '#00a3a3', '#1f8fe0', '#1f3fd1', '#6a3fc4', '#b03bb0', '#7b4a2b', '#ffffff'];
  function colorPop(anchor, pal, cur, fn) {
    const c = h('input', { type: 'color', id: 'cust', value: /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#1f3fd1', 'aria-label': '好きな色' }); c.addEventListener('input', () => fn(c.value));
    pop(anchor, h('div', { className: 'grid8' }, swatches([...new Set([...(pal || []), ...MANY])], cur, v => { closePop(); fn(v); })), h('label', { className: 'tog' }, h('span', {}, '好きな色を選ぶ'), c));
  }
  const PENW = { pen: [.5, 14], ball: [.3, 12], brush: [2, 50] }, widths = (list, cur, fn) => list.map(w => h('button', { type: 'button', className: 'wd', 'aria-label': '太さ ' + w, 'aria-pressed': String(Math.abs(w - cur) < .01), w, onclick: () => fn(w) }, h('i', { style: { height: Math.max(1.5, Math.min(18, w * (S.tool === 'hl' || S.tool === 'tape' || S.tool === 'eraser' ? .5 : 1))) + 'px' } })));
  /* 太さなどのバー。いつも列の右はしに見える。動かしている間は列を作り直さない */
  const slide = (label, min, max, step, val, fn, unit) => { const r = range(label, min, max, step, val, v => { fn(v); saveSet(); tools(); const c = $('#opts'); c.querySelectorAll('.wd').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(b.w - v) < .01))); }, unit, { cls: 'slim-r' }); return r; };
  function opts() {
    const T = S.tool, up = f => v => { f(v); saveSet(); opts(); tools(); }, o = $('#opts'), sep = () => h('span', { className: 'sep' }), box = [];
    if (Handy.sizing) return o.replaceChildren(h('div', { className: 'in' }, Handy.sizeBar().filter(Boolean)));
    const more = t => h('button', { type: 'button', className: 'ib small', 'aria-label': t, title: t, onclick: e => toolPop(e.currentTarget) }, icon('gear'));
    if (T === 'pen') { const k = S.pen.k; box.push(seg([['pen', '万年筆'], ['ball', 'ボールペン'], ['brush', '筆ペン']], k, up(v => { S.pen.k = v; }), 'ペンの種類'), sep(), ...swatches(S.pal, S.pen.c, up(v => { S.pen.c = v; }), true), sep(), ...widths({ pen: [2, 3, 5], ball: [1.2, 2, 3.5], brush: [6, 9, 15] }[k], S.pen.w[k], up(v => { S.pen.w[k] = v; })), more('ペンの設定'), sep(), ...Assist.toggles(), slide('太さ', ...PENW[k], .1, S.pen.w[k], v => { S.pen.w[k] = v; })); }
    if (T === 'hl') box.push(...swatches(S.hpal, S.hl.c, up(v => { S.hl.c = v; }), true), sep(), ...widths([12, 18, 28], S.hl.w, up(v => { S.hl.w = v; })), more('蛍光ペンの設定'), slide('太さ', 4, 60, .5, S.hl.w, v => { S.hl.w = v; }));
    if (T === 'eraser') box.push(seg([['part', '部分'], ['whole', '線ごと']], S.er.mode, up(v => { S.er.mode = v; }), '消し方'), sep(), ...widths([8, 16, 34], S.er.w, up(v => { S.er.w = v; })), more('消しゴムの設定'), slide('大きさ', 2, 100, 1, S.er.w, v => { S.er.w = v; }));
    if (T === 'shape') box.push(...[['line', '直線'], ['arrow', '矢印'], ['rect', '四角'], ['ellipse', '円'], ['tri', '三角'], ['fan', 'おうぎ形(中心から引き出して、回す)'], ['axes', '座標軸']].map(([s, l]) => h('button', { type: 'button', className: 'ib small', 'aria-label': l, title: l, 'aria-pressed': String(S.shape.s === s), onclick: () => up(() => { S.shape.s = s; })() }, icon(s))), S.shape.s[1] === ':' ? h('button', { type: 'button', className: 'btn', 'aria-pressed': 'true', onclick: () => Ins.picker('fig') }, S.shape.s[0] === 'p' ? Mat.PLANE[S.shape.s.slice(2)][0] : Graph.SOLIDS[S.shape.s.slice(2)][0]) : null, btn('図形・立体', () => Ins.picker('fig')), btn('グラフ', () => Ins.graphSheet()), sep(), ...swatches(S.pal, S.shape.c, up(v => { S.shape.c = v; }), true), sep(), ...widths([1.5, 2.5, 5], S.shape.w, up(v => { S.shape.w = v; })), more('図形の設定'), slide('太さ', .4, 16, .1, S.shape.w, v => { S.shape.w = v; }));
    if (T === 'text') { const live2 = f => up(v => { f(S.text, v); if (txt) { txt.e = { ...txt.e }; f(txt.e, v); placeText(); txt.ta.focus({ preventScroll: true }); } }), cur = txt ? txt.e : S.text; box.push(...swatches(S.pal, cur.c, live2((t, v) => { t.c = v; }), true), sep(), seg([[14, '小'], [20, '中'], [30, '大'], [46, '特大']], cur.fs, live2((t, v) => { t === S.text ? t.fs = v : setFs(t, v); }), '文字の大きさ'), seg([[false, '標準'], [true, '太字']], !!cur.b, live2((t, v) => { t.b = v; }), '文字の太さ'), sep(), h('button', { type: 'button', className: 'btn', onclick: e => fontPop(e.currentTarget, cur.ff, v => live2((t, x) => { t.ff = x; })(v), cur.fs, v => live2((t, x) => { t === S.text ? t.fs = x : setFs(t, x); })(v)) }, '書体: ' + Ink.fam(cur.ff)[1]), sep(), h('button', { type: 'button', className: 'btn', onpointerdown: e => e.preventDefault(), onclick: gapBtn }, '穴うめ'), h('button', { type: 'button', className: 'btn', onpointerdown: e => e.preventDefault(), onclick: fracBtn }, '分数'), Ink.ruling(P[pi].bg, P[pi].w, P[pi].h, P[pi].w / 2, P[pi].h / 2) ? h('button', { type: 'button', className: 'btn', onpointerdown: e => e.preventDefault(), 'aria-pressed': String(S.text.fit !== false), onclick: () => { S.text.fit = S.text.fit === false; if (txt?.isNew) { const e = txt.e; if (S.text.fit) txt.e = ruled(txt.p, e, [e.x + 1, e.y + (e.lh || e.fs)]); else { const { lh, bl, gk, st0, ...n } = e; txt.e = { ...n, x: gk ? Math.max(8, e.x - 300) : e.x, w: gk ? 300 : e.w }; } placeText(); txt.ta.focus({ preventScroll: true }); } saveSet(); opts(); } }, '用紙に合わせる') : null); }
    if (T === 'stamp') box.push(...S.stamp.rec.map(r => h('button', { type: 'button', className: 'stb', 'aria-label': 'スタンプ ' + String(r.o.s || r.o.k || '').replace('\n', ''), 'aria-pressed': String(JSON.stringify(r) === JSON.stringify(S.stamp.cur)), onclick: () => up(() => { S.stamp.cur = r; })() }, stampIcon(r))), sep(), btn('このスタンプの設定', () => Ins.matSheet(stampEl(S.stamp.cur), null, true)), btn('一覧', () => Ins.picker()), btn('スタンプ', () => Ins.picker('スタンプ')), btn('イラスト', () => Ins.picker('イラスト')), more('スタンプの設定'), slide('大きさ', 20, 400, 2, S.stamp.w, v => { S.stamp.w = v; }));
    if (T === 'tape') box.push(...swatches(S.tpal, S.tape.c, up(v => { S.tape.c = v; }), true), sep(), ...widths([20, 30, 48], S.tape.w, up(v => { S.tape.w = v; })), sep(), btn('全部めくる', () => tapes(true)), btn('全部かくす', () => tapes(false)), slide('太さ', 8, 120, 1, S.tape.w, v => { S.tape.w = v; }));
    if (T === 'lasso') box.push(btn('ページ全体を選択', () => select(pi, new Set(P[pi].els.filter(e => !e.lk && !waits(P[pi], e)).map(e => e.id)))), clip ? btn('貼り付け', () => paste()) : h('span', { className: 'hint' }, '囲むか、タップで選択'));
    if (T === 'laser') box.push(seg([[true, '軌跡つき'], [false, '点だけ']], S.laser.trail, up(v => { S.laser.trail = v; }), 'レーザーの種類'), sep(), ...swatches(['#ff2d3f', '#19c95b', '#2a7bff'], S.laser.c, up(v => { S.laser.c = v; })), more('レーザーの設定'), slide('太さ', 1, 20, .5, S.laser.w, v => { S.laser.w = v; }));
    if (T === 'hand') box.push(h('span', { className: 'hint' }, 'ドラッグで移動、ダブルタップで拡大'));
    o.replaceChildren(h('div', { className: 'in' }, box));
  }
  function stampIcon(r) { const c = h('canvas', { width: 84, height: 84 }), e = stampEl(r), [w, hh] = Mat.size(e), k = 76 / Math.max(w, hh), x = (84 - w * k) / 2, y = (84 - hh * k) / 2; const go = () => { c.width = 84; Ink.drawEl(c.getContext('2d'), { ...e, w: 2, q: [x, y, x + w * k, y, x + w * k, y + hh * k, x, y + hh * k] }, 'white'); }; go(); Mat.ready(e)?.then(go); return c; }
  const flip = (e, on) => e.t === 'p' ? { ...e, o: on } : Ink.gaps(e) ? { ...e, op: on ? Array.from({ length: Ink.gaps(e) }, (_, i) => i) : [] } : e;
  function tapes(on, all) { let n = 0; for (const p of all ? P : [P[pi]]) { const t = p.els.filter(e => flip(e, on) !== e); if (!t.length) continue; n++; p.els = p.els.map(e => flip(e, on)); refresh(p, Ink.boxAll(t)); touch(p); } if (!n) toast(all ? 'このノートにテープはありません' : 'このページにテープはありません'); else if (all) toast(on ? '答えを全部見せました' : '答えを全部かくしました'); }
  function fontPop(a, cur, fn, size, fsz) { // 書体の一覧。それぞれの書体で名前を表示する
    pop(a, h('div', { className: 'menu fonts' }, Ink.FONTS.map(([k, l, f]) => { Ink.fontCss(k); return h('button', { type: 'button', 'aria-pressed': String((cur || '') === k), onclick: () => { closePop(); fn(k); } }, h('span', { style: { 'font-family': f } }, l), (cur || '') === k ? icon('check') : null); })), fsz ? range('大きさ', 8, 120, 1, Math.round(size), fsz) : null);
  }
  function toolPop(a) {
    const T = S.tool, up = f => v => { f(v); saveSet(); tools(); };
    if (T === 'pen') { const k = S.pen.k; pop(a, k === 'brush' ? range('かすれ', 0, 100, 5, S.pen.dry ?? 40, up(v => { S.pen.dry = v; })) : null, toggle('止めると図形に整える', S.pen.hold, up(v => { S.pen.hold = v; })), btn('計算の設定', () => { closePop(); sheet('手書きの計算', Assist.settings(), null, 'small'); }, 'wide'), h('p', { className: 'note' }, '書いたあと、ペンを離さず少し待つと整います。直線、円、三角形、四角形、正五〜八角形、星、放物線、3 次以上の曲線、円弧に対応しています。')); }
    else if (T === 'hl') pop(a, toggle('まっすぐ引く', S.hl.line, up(v => { S.hl.line = v; })));
    else if (T === 'eraser') pop(a, toggle('蛍光ペンだけ消す', S.er.hl, up(v => { S.er.hl = v; })), btn('このページを全部消す', () => { closePop(); const p = P[pi]; if (p.els.some(e => !e.lk)) { setEls(p, p.els.filter(e => e.lk), null); refresh(p); toast('ページを消しました', '元に戻す', doUndo); } }, 'red wide'));
    else if (T === 'shape') pop(a, toggle('中を塗る', S.shape.fl, up(v => { S.shape.fl = v; })), range('塗りの濃さ', 5, 100, 5, Math.round((S.shape.fa ?? .18) * 100), up(v => { S.shape.fa = v / 100; }), '%'), toggle('点線にする', S.shape.d, up(v => { S.shape.d = v; })), h('div', { className: 'btns' }, btn('図形・立体を選ぶ', () => { closePop(); Ins.picker('fig'); }), btn('グラフ', () => { closePop(); Ins.graphSheet(); }), btn('図・素材', () => { closePop(); Ins.picker(); })));
    else if (T === 'laser') pop(a, range('残る時間', .2, 10, .1, S.laser.life, up(v => { S.laser.life = v; }), '秒'), toggle('離すまで消さない', S.laser.hold, up(v => { S.laser.hold = v; })), toggle('光らせる', S.laser.glow, up(v => { S.laser.glow = v; })), h('label', { className: 'tog' }, h('span', {}, '好きな色'), h('input', { type: 'color', id: 'laserC', value: S.laser.c, oninput: e => { S.laser.c = e.target.value; saveSet(); } })));
    else if (T === 'stamp') pop(a, range('かたむき', -180, 180, 5, S.stamp.rot || 0, up(v => { S.stamp.rot = v; }), '°'), btn('文字や色を変える', () => { closePop(); Ins.matSheet(stampEl(S.stamp.cur), null, true); }, 'wide'), h('p', { className: 'note' }, 'タップした所に押せます。押したあとは「選択」で動かしたり消したりできます。'));
    else if (T === 'tape') pop(a, h('p', { className: 'note' }, '答えの上に貼ると隠せます。ペンや指でタップするとめくれます。'));
  }
  function bars() {
    const u = $('#undoB'), r = $('#redoB'); if (u) { u.disabled = !undo.length; r.disabled = !redo.length; }
  }
  function status() { chip.replaceChildren(h('button', { type: 'button', onclick: () => overview() }, `${pi + 1} / ${P.length}`)); $('#edTitle').textContent = note.title; const m = $('#markB'); if (m) { m.replaceChildren(icon(P[pi].mark ? 'markf' : 'mark')); m.setAttribute('aria-pressed', String(!!P[pi].mark)); } const d = $('#dPage'); if (d) { const n = stepsOf(P[pi]).filter(k => k > (shown.get(P[pi].id) || 0)).length; d.textContent = `${pi + 1} / ${P.length}` + (n ? ` あと${n}` : ''); } }
  function topbar() {
    $('#pnav').hidden = !present; $('#edTitle').hidden = present; if (present) return classBar();
    $('#barL').replaceChildren(ib('back', '本棚に戻る', close), ib('undo', '元に戻す', doUndo, { id: 'undoB' }), ib('redo', 'やり直す', doRedo, { id: 'redoB' }));
    $('#barR').replaceChildren(ib('mark', 'ブックマーク', () => { P[pi].mark = !P[pi].mark; touch(P[pi]); status(); }, { id: 'markB', cls: 'wideonly' }), ib('pages', 'ページ一覧', () => overview(), { cls: 'wideonly' }), ib('mic', '録音', recPanel, { cls: 'wideonly' }), ib('plus', '追加', addMenu), ib('tools', '教科の道具', () => Kit.menu()), ib('present', '授業モード', () => setPresent(true), { text: '授業モード', cls: 'cta' }), ib('more', 'メニュー', moreMenu));
    $('#edTitle').onclick = async () => { const t = await promptBox('ノート名', note.title); if (t) { note.title = t; Store.saveNote(note); status(); } }; bars(); status();
  }
  const lazy = (f, go) => script(f).then(go, () => toast('読み込めませんでした。通信を確かめて、もう一度押してください')), recPanel = () => lazy('rec.js', () => Rec.panel()), scanSheet = () => lazy('scan.js', () => Scan.start());
  const addMenu = e => menu(e.currentTarget, [ SW < 700 && { i: 'star', t: 'よく使うもの', fn: () => Handy.shelfPop($('#barR')) },
    { i: 'plus', t: '次のページを追加', fn: () => insertPage(pi + 1) }, { i: 'image', t: '画像を入れる', fn: async () => { const f = await pickFile('image/*', true); if (f.length) addImages(f); } }, mobile && { i: 'camera', t: 'カメラで撮る', fn: async () => { const f = await pickFile('image/*', false, true); if (f.length) addImages(f); } },
    { i: 'scan', t: '書類をスキャンする', fn: scanSheet }, { i: 'mic', t: '録音と文字起こし', fn: recPanel }, { i: 'book', t: 'PDF のページを追加', fn: async () => { const [f] = await pickFile('application/pdf,.pdf'); if (f) addPdf(f); } }, { i: 'graph', t: '座標軸とグラフ', fn: () => Ins.graphSheet() }, { i: 'cube', t: '図形・立体', fn: () => Ins.picker('fig') }, { i: 'kit', t: '図・素材・スタンプ', fn: () => Ins.picker() }, { i: 'fx', t: '公式集・数式を書く', fn: () => Fml.open() }, { i: 'tools', t: '教科の道具(定規、計算、読み上げなど)', fn: () => Kit.menu() }, clip && { i: 'paste', t: '貼り付け', fn: () => paste() }]);
  const moreMenu = e => menu(e.currentTarget, [
    { i: 'pages', t: 'ページ一覧', fn: overview }, { i: P[pi].mark ? 'markf' : 'mark', t: P[pi].mark ? 'ブックマークを外す' : 'ブックマークする', fn: () => { P[pi].mark = !P[pi].mark; touch(P[pi]); status(); } }, P[pi].bg.t !== 'pdf' && { i: 'book', t: '用紙を変える', fn: paperSheet }, P[pi].bg.t !== 'pdf' && { i: 'full', t: '紙の大きさ・比率を変える', fn: () => Handy.sizeMode() }, { i: 'play', t: '書いた順に再生', fn: startReplay }, { i: 'tape', t: '全ページの答えをかくす', fn: () => tapes(false, true) }, P[pi].els.length > 0 && { i: 'lock', t: P[pi].els.every(e => e.lk) ? 'このページの固定を外す' : 'このページの中身を固定する', fn: () => { const p = P[pi], on = !p.els.every(e => e.lk); dropSel(); setEls(p, p.els.map(e => ({ ...e, lk: on ? 1 : undefined })), null); toast(on ? '固定しました。消しゴムや選択で動きません' : '固定を外しました', '元に戻す', doUndo); } }, '-',
    { i: 'share', t: 'PDF で書き出す', fn: () => doExport() }, { i: 'image', t: 'このページを画像で保存', fn: async () => saveFile(`${note.title}-${pi + 1}.png`, await toBlob(await renderPage(P[pi], 2.5), 'image/png')) }, { i: 'folder', t: 'このノートをバックアップ', fn: async () => { await flush(); saveFile(note.title + '.json', await makeBackup([note])); } }, '-',
    { i: 'hand', t: '指の使い方', fn: fingerSheet }, { i: 'trash', t: 'このページを削除', danger: true, fn: () => delPage(pi) }]);
  function fingerSheet() { sheet('指の使い方', [seg([['auto', '自動'], ['draw', '指でも書く'], ['pan', '指は移動だけ']], S.finger, v => { S.finger = v; saveSet(); }, '指の使い方'), h('p', {}, '自動では、Apple Pencil などのペンを使うと、指はスクロールと拡大専用に切り替わります。'), h('ul', { className: 'tips' }, ['2 本指でタップ: 元に戻す', '3 本指でタップ: やり直す', '2 本指でドラッグやピンチ: 移動と拡大', '指でダブルタップ(移動中): 2 倍に拡大、もう一度で全体表示'].map(t => h('li', {}, t)))], null, 'small'); }
  function delPage(i) { if (P.length === 1) return toast('最後の 1 ページは削除できません'); setPages(P.filter((_, k) => k !== i)); toast('ページを削除しました', '元に戻す', doUndo); }
  function paperSheet() { let bg = { ...P[pi].bg }, all = false; sheet('用紙を変える', [paperPicker(bg, b => { bg = b; }), toggle('すべてのページに使う', false, v => { all = v; })], close => [btn('変更する', () => { for (const p of all ? P : [P[pi]]) if (p.bg.t !== 'pdf') { p.bg = { ...bg }; refresh(p); touch(p); } close(); }, 'main')]); }
  async function doExport() {
    await flush(); let marks = false; const n = P.filter(p => p.mark).length, go = async ids => { const t = h('p', {}, '準備しています'), s = sheet('PDF を作っています', t, null, 'small'); try { const b = await exportPdf(note, ids, (a, c) => { t.textContent = `${a} / ${c} ページ`; }); s.close(); await saveFile(note.title + '.pdf', b); } catch { s.close(); toast('PDF を作れませんでした'); } };
    if (P.length === 1) return go([P[0].id]);
    sheet('PDF で書き出す', [seg([['all', `全 ${P.length} ページ`], ['cur', 'このページ'], ...(n ? [['mark', `ブックマーク ${n} ページ`]] : [])], 'all', v => { marks = v; }, '範囲'), h('p', { className: 'note' }, '読み込んだ PDF の文字や図は、元の画質のまま残ります。')], close => [btn('書き出す', () => { close(); go((marks === 'cur' ? [P[pi]] : marks === 'mark' ? P.filter(p => p.mark) : P).map(p => p.id)); }, 'main')], 'small');
  }
  async function overview() {
    await flush(); let only = false; const g = h('div', { className: 'thumbs' });
    const s = sheet('ページ一覧', [seg([[false, 'すべて'], [true, 'ブックマーク']], false, v => { only = v; fill(); }, '表示'), g], null, 'wide');
    const fill = () => { g.replaceChildren(...P.map((p, i) => { if (only && !p.mark) return ''; const im = h('img', { alt: '', style: { 'aspect-ratio': `${p.w}/${p.h}` } }); thumb(p.id).then(d => { if (d) im.src = d; });
      return h('div', { className: 'th' + (i === pi ? ' on' : '') }, h('button', { type: 'button', className: 'pg', 'aria-label': `${i + 1} ページを開く`, onclick: () => { s.close(); goPage(i); } }, im), h('div', { className: 'cap' }, h('span', {}, i + 1), p.mark ? icon('markf') : null, ib('more', `${i + 1} ページの操作`, e => menu(e.currentTarget, [i > 0 && { i: 'up', t: '前へ移動', fn: () => mv(i, i - 1) }, i < P.length - 1 && { i: 'down', t: '後ろへ移動', fn: () => mv(i, i + 1) }, { i: 'copy', t: '複製', fn: async () => { const q = { ...p, id: Ink.uid(), els: p.els.slice(), mark: false }; Store.pages.set(q.id, q); await Store.savePage(q); const l = P.slice(); l.splice(i + 1, 0, q); setPages(l); fill(); } }, { i: 'plus', t: '後ろに白紙を追加', fn: async () => { await insertPage(i + 1); fill(); } }, { i: 'mark', t: p.mark ? 'ブックマークを外す' : 'ブックマークする', fn: () => { p.mark = !p.mark; touch(p); status(); fill(); } }, { i: 'trash', t: '削除', danger: true, fn: () => { delPage(i); fill(); } }])))); })); if (only && !P.some(p => p.mark)) g.replaceChildren(h('p', {}, 'ブックマークしたページはまだありません。')); };
    const mv = (a, b) => { const l = P.slice(), [x] = l.splice(a, 1); l.splice(b, 0, x); setPages(l); fill(); }; fill();
    $('.th.on', g)?.scrollIntoView({ block: 'center' });
  }

  /* ---- 授業モード ---- */
  let spot = null, curt = null, clock = null;
  function setPresent(v) {
    Handy.sizeMode(false);
    if (txt) endText(); dropSel(); if (replay) stopReplay(); present = v; shown.clear(); for (const p of P) if (p.els.some(e => e.sp)) refresh(p); root.classList.toggle('present', v); root.classList.toggle('slim', v && !!S.slim); [spot, curt].forEach(x => x?.remove()); spot = curt = null; if (!v) { clock?.stop(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch { /* 任意 */ } }
    SW = 1; requestAnimationFrame(() => { resize(); if (!v) { cam.z = fitZ(); goPage(pi); } topbar(); });
  }
  /* 授業モードの上の帯。道具の列と設定の列は、ふだんの画面と同じものをそのまま使う */
  const flag = (i, l, on, fn, cls) => { const x = ib(i, l, fn, cls ? { cls } : {}); x.setAttribute('aria-pressed', String(!!on)); return x; };
  function classBar() {
    $('#barL').replaceChildren(ib('undo', '元に戻す', doUndo, { id: 'undoB' }), ib('redo', 'やり直す', doRedo, { id: 'redoB', cls: 'wideonly' }), ib('plus', '追加', addMenu));
    $('#pnav').replaceChildren(ib('back', '前へ', backward), h('button', { type: 'button', id: 'dPage', 'aria-label': 'ページ一覧', onclick: () => overview() }), ib('next', '次へ', forward));
    $('#barR').replaceChildren(ib('tools', '教科の道具', () => Kit.menu(), { cls: 'wideonly' }), flag('spot', 'スポットライト', spot, () => { toggleSpot(); classBar(); }, 'wideonly'), flag('curtain', '画面を隠す', curt, () => { toggleCurt(); classBar(); }, 'wideonly'), ib('timer', 'タイマー', timer, { cls: 'wideonly' }),
      flag(S.slim ? 'down' : 'up', S.slim ? '道具を出す' : '道具をしまう', S.slim, () => { S.slim = !S.slim; saveSet(); root.classList.toggle('slim', S.slim); classBar(); SW = 1; resize(); }), ib('more', 'メニュー', classMenu), ib('x', '授業モードを終わる', () => setPresent(false), { text: '終わる', cls: 'cta' })); bars(); status();
  }
  const classMenu = e => menu(e.currentTarget, [SW < 700 && { i: 'tools', t: '教科の道具', fn: () => Kit.menu() }, SW < 700 && { i: 'spot', t: 'スポットライト', fn: () => { toggleSpot(); classBar(); } }, SW < 700 && { i: 'curtain', t: '画面を隠す', fn: () => { toggleCurt(); classBar(); } }, SW < 700 && { i: 'timer', t: 'タイマー', fn: timer },
    { i: 'plus', t: '次のページに白紙を追加', fn: () => insertPage(pi + 1) }, { i: 'star', t: 'よく使うもの', fn: () => Handy.shelfPop($('#barR')) }, { i: 'play', t: '書いた順に再生', fn: startReplay }, root.requestFullscreen && { i: 'full', t: '全画面', fn: () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => toast('この画面では全画面にできません')); } }]);
  function dragEl(el, fn) { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); const m = x => fn(x), u = () => { el.removeEventListener('pointermove', m); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', u, { once: true }); el.addEventListener('pointercancel', u, { once: true }); }); }
  function toggleSpot() { if (spot) { spot.remove(); spot = null; return; } let r = Math.min(SW, SH) * .2; spot = h('div', { className: 'spot' }, h('i', { 'aria-label': 'スポットライトの大きさ' })); const at = (x, y) => { spot.style.setProperty('--x', x + 'px'); spot.style.setProperty('--y', y + 'px'); spot.style.setProperty('--r', r + 'px'); spot._c = [x, y]; }; stage.append(spot); at(SW / 2, SH / 2); spot.addEventListener('pointermove', e => { if (e.target === spot && e.pointerType === 'mouse' && !e.buttons) at(...local(e)); }); dragEl(spot, e => at(...local(e))); dragEl(spot.firstChild, e => { const [x, y] = local(e), c = spot._c; r = Math.max(50, Math.hypot(x - c[0], y - c[1])); at(...c); }); }
  function toggleCurt() { if (curt) { curt.remove(); curt = null; return; } curt = h('div', { className: 'curt', style: { top: SH * .35 + 'px' } }, h('div', { className: 'grip', role: 'slider', 'aria-label': '隠す範囲', 'aria-valuenow': '35', tabindex: '0' }, '下にドラッグすると続きが見えます')); stage.append(curt); dragEl(curt.firstChild, e => { curt.style.top = Math.max(0, Math.min(SH - 44, local(e)[1] - 20)) + 'px'; }); }
  function timer() {
    if (clock) { clock.stop(); return; } let left = 300, run = false, last = 0, id = 0, ac = null;
    const out = h('output', {}, '5:00'), show = () => { const s = Math.max(0, Math.ceil(left)); out.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, go = btn('開始', () => { if (left <= 0) return; run = !run; last = Date.now(); go.textContent = run ? '止める' : '開始'; el.classList.remove('end'); try { ac = ac || new AudioContext(); ac.resume(); } catch { /* 音なし */ } }, 'main');
    const plus = n => btn(`+${n}分`, () => { left = Math.min(5940, Math.max(0, left) + n * 60); el.classList.remove('end'); show(); });
    const el = h('div', { className: 'timer', role: 'group', 'aria-label': 'タイマー' }, out, h('div', {}, plus(1), plus(5), btn('0に', () => { left = 0; run = false; go.textContent = '開始'; el.classList.remove('end'); show(); }), go, ib('x', 'タイマーを閉じる', () => clock.stop())));
    root.append(el); id = setInterval(() => { if (!run) return; const n = Date.now(); left -= (n - last) / 1000; last = n; show(); if (left <= 0) { run = false; go.textContent = '開始'; el.classList.add('end'); if (ac) for (const k of [0, .3, .6]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.15, ac.currentTime + k); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + k + .25); o.start(ac.currentTime + k); o.stop(ac.currentTime + k + .26); } } }, 200);
    clock = { stop() { clearInterval(id); el.remove(); clock = null; ac?.close?.(); } };
  }

  /* ---- 書いた順の再生 ---- */
  function startReplay() {
    if (txt) endText(); dropSel(); if (replay) return stopReplay(); const p = P[pi], list = p.els.filter(e => e.t !== 'p').sort((a, b) => (a.ts || 0) - (b.ts || 0)); if (!list.length) return toast('このページにはまだ何も書かれていません');
    let t = 0, prev = null; const tl = list.map(e => { const gap = prev ? Math.max(90, Math.min(450, (e.ts || 0) - (prev.ts || 0) - (prev.du || 0))) : 200; t += gap; const o = { e, a: t, b: t += e.t === 's' ? Math.max(60, Math.min(4000, e.du || e.p.length * 2)) : 350 }; prev = e; return o; });
    replay = { i: pi, p, tl, T: t + 300, t: 0, n: 0, run: true, sp: 1, last: performance.now(), part: null }; hidden = new Set(list.map(e => e.id)); refresh(p);
    const pb = h('button', { type: 'button', className: 'ib', 'aria-label': '再生と一時停止', onclick: () => { if (replay.t >= replay.T) seek(0); replay.run = !replay.run; replay.last = performance.now(); ui(); tick(); } }), bar = h('input', { type: 'range', id: 'rpBar', min: '0', max: '1000', value: '0', 'aria-label': '再生位置', oninput: () => { replay.run = false; seek(replay.T * bar.value / 1000); ui(); } });
    const ui = () => { pb.replaceChildren(icon(replay.run ? 'pause' : 'play')); }; replay.bar = bar; replay.ui = ui;
    replay.el = h('div', { className: 'rp', role: 'group', 'aria-label': '再生' }, pb, bar, seg([[1, '1倍'], [2, '2倍'], [4, '4倍']], 1, v => { replay.sp = v; }, '速さ'), ib('x', '再生を終わる', stopReplay)); root.append(replay.el); ui(); tick();
  }
  function seek(t) { const r = replay; r.t = t; r.n = r.tl.findIndex(o => o.b > t); if (r.n < 0) r.n = r.tl.length; hidden = new Set(r.tl.slice(r.n).map(o => o.e.id)); refresh(r.p); part(); }
  function part() { const r = replay, o = r.tl[r.n]; r.part = null; if (o && r.t > o.a) { if (o.e.t === 's') { const k = Math.max(1, Math.ceil(o.e.p.length / 3 * (r.t - o.a) / (o.b - o.a))); r.part = { ...o.e, p: o.e.p.slice(0, k * 3) }; } } drawLive(); }
  function tick() {
    const r = replay; if (!r || !r.run) return; const now = performance.now(); r.t = Math.min(r.T, r.t + Math.min(100, now - r.last) * r.sp); r.last = now;
    while (r.n < r.tl.length && r.tl[r.n].b <= r.t) { const e = r.tl[r.n++].e; hidden.delete(e.id); refresh(r.p, Ink.box(e)); }
    part(); r.bar.value = String(r.t / r.T * 1000); if (r.t >= r.T) { r.run = false; r.ui(); } else requestAnimationFrame(tick);
  }
  function stopReplay() { if (!replay) return; const r = replay; replay = null; r.el.remove(); hidden.clear(); refresh(r.p); drawLive(); }

  /* ---- 開く・閉じる ---- */
  async function openNote(id, at) {
    const n = Store.notes.get(id); if (!n) return; const ps = []; for (const r of n.pages) { const p = await Store.getPage(r.id); if (p) ps.push(p); }
    if (!ps.length) return toast('ノートを読み込めませんでした'); const first = Math.min(at ?? n.last ?? 0, ps.length - 1); await Promise.race([Promise.all([ps[first], ps[first + 1]].map(Pic.open)), new Promise(r => setTimeout(r, 400))]).catch(() => {});
    note = n; P = ps; undo = []; redo = []; caches.clear(); bgs.clear(); hidden.clear(); sharp = null; sel = null; open = true; present = false; root.classList.remove('present');
    $('#lib').hidden = true; root.hidden = false; pi = Math.min(at ?? n.last ?? 0, P.length - 1); layout(); Handy.shelf(); tools(); opts(); topbar(); stage.dataset.tool = S.tool; SW = 1; resize(); cam.z = fitZ(); goPage(pi); warm(n);
  }
  /* 開いた後に、このノートの図が使うデータを読む。前に描いた絵があるときは、先にそれを見せているので急がない */
  async function warm(n) {
    await new Promise(r => setTimeout(r, Pic.on ? 700 : 60)); if (note !== n || !open) return; const L = [P[pi], ...P].flatMap(p => p?.els.filter(e => e.s === 'mat' && Mat.lacks(e)) || []);
    await Promise.all(L.map(e => Mat.ready(e))).catch(() => {}); if (note !== n || !open) return; if (Pic.on && !L.some(Mat.lacks)) { Pic.clear(); for (const p of P) if (p.els.some(Mat.late)) refresh(p); } keepPic(); setTimeout(() => Mat.extra().catch(() => {}), 900);
  }
  const keepPic = wait => { if (open && P[pi]) Pic.keep(P[pi], () => act || performance.now() - lastPen < 1500, wait); };
  async function close() { Assist.hide(); if (typeof Rec === 'object') await Rec.leave();
    Handy.sizeMode(false); Gauge.clear(); Sound.stop(); Kit.closeAll(); if (txt) endText(); cancelAct(); dropSel(); if (replay) stopReplay(); if (present) { present = false; root.classList.remove('present'); root.classList.remove('slim'); spot?.remove(); curt?.remove(); clock?.stop(); spot = curt = null; topbar(); }
    closePop(); await flush(); note.last = pi; Store.saveNote(note, true); open = false; root.hidden = true; $('#lib').hidden = false; for (const c of caches.values()) c.cv.width = 0; caches.clear(); bgs.clear(); undo = []; redo = []; Lib.draw();
  }
  Mat.onLoad = () => { if (open) for (const p of P) if (p.els.some(Mat.late)) refresh(p); };
  Ink.onFont = () => { if (open) for (const p of P) if (p.els.some(e => e.ff)) refresh(p); };
  new ResizeObserver(resize).observe(stage);
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAct(); flush(); } });
  new MutationObserver(ask).observe(document.documentElement, { attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', ask);
  /* 録音を聞くとき: その時点でまだ書いていないものを隠す。ids が null なら元に戻す */
  function ghost(ids) { const was = hidden; hidden = ids || new Set(); for (const p of P) { const d = p.els.filter(e => was.has(e.id) !== hidden.has(e.id)); if (d.length) refresh(p, Ink.boxAll(d)); } }
  function addPages(list) { const l = P.slice(), at = pi + 1; for (const p of list) { p.note = note.id; Store.pages.set(p.id, p); Store.savePage(p); } l.splice(at, 0, ...list); setPages(l); goPage(at); }
  const x = { ghost, addPages, go: i => goPage(i), get note() { return note; }, refresh, touch, add, setEls, get P() { return P; }, sizePages, fit: fitPage, dropSel, select, opts, insertPage, overview, paperSheet, tapes, startReplay, paste: () => clip ? paste() : toast('コピーしたものがありません'), stampIcon, inkCss, place: placeOver, inUnit, refit, editSel,
    edit: (id, f, tag) => { if (sel?.ids.has(id)) editSel(e => e.id === id ? f(e) : e, tag); }, find: id => sel?.els.find(e => e.id === id) };
  return { x, above, setFs, undo: doUndo, insert, swap, addImages, setTool, saveSet, toPage, toScr, fingerDraws, timer, put: (i, e) => P[i] && add(P[i], e), draft(i, e) { draftEl = e ? [i, e] : null; drawLive(); }, insertText(s, fs = 22) { const i = pi, p = P[i], [x, y] = toPage(i, SW / 2, SH / 2), n = s.split('\n'), w = Math.min(p.w - 40, Math.max(...n.map(l => [...l].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? .6 : 1.02), 0))) * fs + 12), hh = n.length * fs * 1.5; const [tx, ty] = room(p, w, hh, x, y); const g = S.text.fit !== false && Ink.ruling(p.bg, p.w, p.h, p.w / 2, p.h / 2)?.gk && Ink.genko(p.w, p.h); reveal(i, g ? 0 : ty, hh); const e = { t: 't', x: tx, y: ty, w, fs, c: S.text.c, b: false, ff: S.text.ff, s: g ? s : Bun.wrap(s, w - 1, Ink.fontOf({ fs, ff: S.text.ff })).join('\n') }; insertRaw(i, g ? ruled(p, e, [p.w - g.x0 - 3, g.y0 + 3]) : e); }, get page() { return pi; }, get present() { return present; }, get size() { return [SW, SH]; }, pasteEls: els => paste(els, 0), open: openNote, close, flush, S, get state() { return open ? { note: note.id, pi } : null; }, get P() { return P; }, get cam() { return cam; }, get sel() { return sel; } };
})();
