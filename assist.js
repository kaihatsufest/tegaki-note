/* 書いた字の手伝い: 「=」の自動計算、解とグラフの提案。読み取るのは数字と式だけ。読み取りは hand.js、計算は algebra.js */
const Assist = (() => {
  const X = Ed.x, S = Ed.S, O = () => S.hw = { calc: true, ff: 'klee', ...S.hw };
  const ink = e => e.t === 's' && e.k !== 'hl' && !e.lk, pc = new WeakMap(), pts = e => { let q = pc.get(e.p); if (!q) { q = new Float32Array(e.p.length / 3 * 2); for (let i = 0, j = 0; i < e.p.length; i += 3) { q[j++] = e.p[i]; q[j++] = e.p[i + 1]; } pc.set(e.p, q); } return q; }, bx = e => Hand.bbox([pts(e)]);
  const W = b => b[2] - b[0], H = b => b[3] - b[1], CX = b => (b[0] + b[2]) / 2, CY = b => (b[1] + b[3]) / 2, uni = B => [Math.min(...B.map(b => b[0])), Math.min(...B.map(b => b[1])), Math.max(...B.map(b => b[2])), Math.max(...B.map(b => b[3]))];
  const net = k => Hand.load(k); let warned = false; const fail = () => { if (!warned) { warned = true; toast('手書きの読み取りのデータを読み込めませんでした。電波のある所で、もう一度開いてください'); } };

  /* ---- 「=」をさがす ---- */
  const bar = b => W(b) > 5 && H(b) < W(b) * .42;
  const pairOf = (a, b) => { const A = bx(a), B = bx(b); if (!bar(A) || !bar(B)) return null; const w = Math.max(W(A), W(B)), ov = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), g = Math.abs(CY(A) - CY(B)); return ov > w * .5 && Math.min(W(A), W(B)) > w * .5 && g > w * .1 && g < w * 1.1 ? { ids: [a.id, b.id], b: uni([A, B]), els: [a, b] } : null; };
  const eqs = p => { const L = p.els.filter(ink), o = [], u = new Set(); for (let i = 1; i < L.length; i++) for (let j = i - 1; j >= Math.max(0, i - 3); j--) { if (u.has(L[i].id) || u.has(L[j].id)) continue; const q = pairOf(L[j], L[i]); if (q) { u.add(q.ids[0]); u.add(q.ids[1]); o.push(q); } } return o; };
  /* 「=」の左(dir=-1)か右(dir=1)の、ひと続きの式の画を集める */
  function side(p, eq, dir, all) {
    const ids = new Set(eq.ids), E = p.els.filter(e => ink(e) && !ids.has(e.id)).map(e => ({ e, b: bx(e) })), yc = CY(eq.b), w = W(eq.b), others = all.filter(q => q !== eq && (dir < 0 ? CX(q.b) < eq.b[0] : CX(q.b) > eq.b[2]) && Math.abs(CY(q.b) - yc) < w * .7), stop = others.length ? (dir < 0 ? Math.max(...others.map(q => q.b[2])) : Math.min(...others.map(q => q.b[0]))) : dir * 1e9, oid = new Set(others.flatMap(q => q.ids));
    const side1 = E.filter(q => !oid.has(q.e.id) && (dir < 0 ? CX(q.b) < eq.b[0] + w * .1 && CX(q.b) > stop : CX(q.b) > eq.b[2] - w * .1 && CX(q.b) < stop)), near = side1.filter(q => Math.abs(CY(q.b) - yc) < w * 2.2 && Math.abs(dir < 0 ? eq.b[0] - q.b[2] : q.b[0] - eq.b[2]) < w * 7).map(q => Math.max(W(q.b) * .8, H(q.b))).filter(v => v > w * .35 && v < w * 4).sort((a, b) => a - b), h = near.length ? Math.max(w * .8, Math.min(w * 2.6, near[Math.floor(near.length * .85)])) : w * 1.3;
    const row = new Set(); let cur = dir < 0 ? eq.b[0] : eq.b[2]; const reach = b => dir < 0 ? b[2] > cur - h * 1.6 : b[0] < cur + h * 1.6, add = q => { row.add(q); cur = dir < 0 ? Math.min(cur, q.b[0]) : Math.max(cur, q.b[2]); };
    for (let go = true; go;) {
      go = false; for (const q of side1) { if (row.has(q)) continue; const b = q.b; if (!reach(b)) continue; if (b[3] > yc - h * .5 && b[1] < yc + h * .5 || H(b) < h * .9 && b[3] > yc - h * .8 && b[3] < yc && b[1] > yc - h * 1.7) { add(q); go = true; } }
      for (const f of [...row]) { if (!bar(f.b) || W(f.b) < h * .45) continue; for (const d of [-1, 1]) { let y = CY(f.b); for (let g2 = true; g2;) { g2 = false; for (const q of side1) { const b = q.b; if (row.has(q) || Math.min(b[2], f.b[2]) - Math.max(b[0], f.b[0]) < Math.min(W(b), W(f.b)) * .45 - .01) continue; const gap = d < 0 ? y - b[3] : b[1] - y; if (gap < h * .75 && (d < 0 ? CY(b) < y : CY(b) > y)) { add(q); y = d < 0 ? Math.min(y, b[1]) : Math.max(y, b[3]); g2 = go = true; } } } } }
    }
    const L = p.els.filter(e => [...row].some(q => q.e === e)); return { els: L, h, b: L.length ? uni(L.map(bx)) : null };
  }

  /* ---- 計算 ---- */
  const sid = els => els.map(e => e.id).join(), fixer = fx => fx && Object.keys(fx).length ? els => g => { const k = g.map(q => els[q]).join(); return fx[k]; } : null;
  function readCalc(n, els, env, fx) { const s = els.map(pts), m = new Map(s.map((q, i) => [q, els[i].id])), fix = fx && Object.keys(fx).length ? g => fx[g.map(q => m.get(q)).join()] : null; return Hand.read(n, s, { calc: true, vars: new Set(Object.keys(env)), fix, ok: (row, st) => Algebra.solve(row, env, true, st) }); }
  const flat = r => Hand.tex(r).replace(/[\s{}]/g, ''), letters = r => { const s = new Set(); (function go(r) { for (const n of r.L) { if (n.t === 'id' && /^[a-zA-Z]$/.test(n.c)) s.add(n.c); for (const k of ['a', 'b', 'k']) if (n[k] && n[k].L) go(n[k]); } })(r); return s; };
  function envOf(p, n, all, skip) { // 「x = 5」と書いてある所から、文字の値を集める
    const env = {}; for (const q of all) { if (q === skip) continue; const l = side(p, q, -1, all); if (!l.els.length || l.els.length > 3) continue; const a = Hand.read(n, l.els.map(pts), { calc: true }); if (!a || a.row.L.length !== 1 || !/^[a-zA-Z]$/.test(a.row.L[0].c)) continue; const r = side(p, q, 1, all); if (!r.els.length) continue; const v = readCalc(n, r.els, env); if (v && v.val && !letters(v.row).size) env[a.row.L[0].c] = v.val.v; } return env;
  }
  const mid = (e, y) => ({ ...e, y: e.y + y - CY(Ink.box(e)) }); // 箱の計算は使い回されるので、動かすときは新しい部品にする
  const cdOf = p => p.els.filter(e => e.hw);
  function make(eq, s, h, c, src, extra) { // 答えの文字
    const fs = Math.max(12, Math.min(120, h * 1.02)), ff = O().ff; Ink.fontCss(ff); const cv = make.c ||= document.createElement('canvas').getContext('2d'); cv.font = `400 ${fs}px ${Ink.fam(ff)[2]}`;
    const el = { id: Ink.uid(), ts: Date.now(), t: 't', x: eq.b[2] + h * .28, y: CY(eq.b), w: Math.ceil(Frac.width(cv, s) * 1.1 + fs * .3), fs: Math.round(fs * 10) / 10, c, b: false, ff, s, nw: 1, hw: { e: eq.ids, src, ...extra } }; return mid(el, CY(eq.b));
  }
  /* 答えがページからはみ出さないように字を小さくする(筆算と、式と離れた所に動かした答えに使う) */
  const tw = (el, s = el.s) => { const cv = make.c ||= document.createElement('canvas').getContext('2d'); cv.font = `400 ${el.fs}px ${Ink.fam(el.ff)[2]}`; return Frac.width(cv, s); };
  const sized = (el, fs) => { const n = { ...el, fs: Math.round(fs * 10) / 10 }; return mid({ ...n, w: Math.ceil(tw(n) * 1.04 + 4) }, el.y + el.fs * .75); };
  function fit(p, el) {
    const M = 10, fs0 = el.hw?.fs || el.fs, R = p.w - M; let n = sized(el, fs0), t = tw(n), room = R - n.x; if (t <= room) return low(p, n);
    const k = room / t; if (k >= .55 && fs0 * k >= 13 || k >= .8) return low(p, { ...sized(n, fs0 * k * .985), hw: { ...n.hw, fs: fs0 } });
    n = sized(n, Math.max(9, Math.min(fs0, fs0 * (p.w - M * 2) / tw(n) * .985))); t = tw(n); return low(p, { ...n, x: Math.max(M, R - t), hw: { ...n.hw, fs: fs0 } });
  }
  const low = (p, n) => { const b = Ink.box(n); return b[3] > p.h - 4 ? { ...n, y: n.y - (b[3] - p.h + 4) } : b[1] < 2 ? { ...n, y: n.y + 2 - b[1] } : n; };
  /* 式と答えを 1 行に収める。はみ出すときは、書いた式ごと左へずらす。左にも余りがなければ、式と答えを同じ割合で小さくする。
     返すのは、動かした後のページの全部の要素と、答え */
  function settle(p, el, me, L) {
    const M = 12, R = p.w - M, fs0 = el.hw?.fs || el.fs, n = sized(el, fs0), t = n.w + 4, yc = CY(me.b), put = (els, a) => ({ el: a, els: els.some(e => e.id === a.id) ? els.map(e => e.id === a.id ? a : e) : [...els, a] });
    if (n.x + t <= R) { const a = low(p, n); return put(p.els, a); } if (Math.abs(CY(Ink.box(n)) - yc) > n.fs * 1.2 || n.x < me.b[0]) return put(p.els, fit(p, el));
    const h = Math.max(L.h, W(me.b) * .8), G = new Set([...L.els.map(e => e.id), ...me.ids]); let b = uni([me.b, L.b]); const T = Math.min(b[1], yc - h * .5), B = Math.max(b[3], yc + h * .5), row = e => { const q = Ink.box(e); return Math.min(q[3], B) - Math.max(q[1], T) > Math.min(q[3] - q[1], B - T) * .5; };
    for (let go = true; go;) { go = false; for (const e of p.els) { if (G.has(e.id) || e.id === el.id || !(ink(e) || e.hw) || !row(e)) continue; const q = Ink.box(e); if (q[2] > b[0] - h * 2.5 && q[0] < b[2] && q[0] < me.b[2]) { G.add(e.id); b = uni([b, q]); go = true; } } } // 同じ行に続けて書いた字は一緒に動かす
    let stop = Math.min(M, b[0]); for (const e of p.els) { if (G.has(e.id) || e.id === el.id || e.k === 'hl' || !row(e)) continue; const q = Ink.box(e); if (q[2] <= b[0] + 2) stop = Math.max(stop, q[2] + h * .4); }
    const dx = Math.max(0, Math.min(n.x + t - R, b[0] - stop)), left = b[0] - dx, k = Math.min(1, (R - left) / (n.x + t - b[0])); if (k < .3) return put(p.els, fit(p, el));
    const m = [k, 0, 0, k, left - b[0] * k, yc * (1 - k)], a = low(p, mid(k < 1 ? { ...sized(n, n.fs * k * .99), x: left + (n.x - b[0]) * k, hw: { ...n.hw, fs: fs0 * k } } : { ...n, x: n.x - dx }, yc + (CY(Ink.box(n)) - yc) * k));
    return put(p.els.map(e => G.has(e.id) ? Ink.xform(e, m) : e), a);
  }
  const text = a => (a.ap ? '≒ ' : '') + a.s;
  function pickAns(list, k) { return list.find(a => a.k === k) || list[0]; }
  async function calc(p, eq, old, quiet) {
    let n; try { n = await net('math'); } catch { return fail(); } if (!p.els.some(e => e.id === eq.ids[0])) return; const all = eqs(p), me = all.find(q => q.ids.join() === eq.ids.join()) || eq, L = side(p, me, -1, all); if (!L.els.length) return old && drop(p, old);
    const fx = old?.hw.fx, cand = L.els; let r = readCalc(n, cand, {}, fx); if (!r) return; let env = {}; const V = r.row ? letters(r.row) : new Set(); if (V.size || r.err) { env = envOf(p, n, all, me); if (Object.keys(env).length) r = readCalc(n, cand, env, fx) || r; }
    const left = [...letters(r.row)].filter(c => !env[c]);
    if (!r.val) { if (!quiet && r.err && r.list.length > 2 && r.score > -1.3) pill(p, me.b, [h('span', {}, /読め|残って|できません$/.test(r.err.message) ? '式を読み取れませんでした' : r.err.message)], { fixR: r, eq: me, L }); return old && drop(p, old); }
    if (r.list.length < 2 && !(left.length === 0 && V.size) || r.score < -1.9) return old && drop(p, old); let A = r.val.list; if (!A.length) return;
    if (left.length) { const a = flat(r.row).replace(/\\times/g, '×'), b = A[0].s.replace(/[\s−]/g, m => m === '−' ? '-' : ''); if (norm(a) === norm(b) || r.list.length < 3) return old && hold(p, old); }
    const a = pickAns(A, old?.hw.k), src = sid(L.els), c = me.els ? me.els[1].c : old?.c || 'ink';
    if (old) { if (old.s === text(a) && old.hw.src === src) return; const el = make(me, text(a), (old.hw.fs || old.fs) / 1.02, old.c, src, { k: old.hw.k, fx }), z = settle(p, mid({ ...el, id: old.id, x: old.x, ff: old.ff, ts: old.ts }, old.y + old.fs * .75), me, L), nw = z.el, mv = z.els.filter((e, i) => e !== p.els[i]); const was = Ink.boxAll([old, ...p.els.filter(e => mv.some(q => q.id === e.id))]); p.els = z.els; X.refresh(p, Ink.join(was, Ink.boxAll(mv))); X.touch(p); info.set(nw.id, { r, A, eq: me, L }); return nw; }
    let el = make(me, text(a), L.h, c, src, {}); el = lay1(p, el, me, L); info.set(el.id, { r, A, eq: me, L }); ansPill(p, el); return el;
  }
  const lay1 = (p, el, me, L) => { const z = settle(p, el, me, L), was = p.els, mv = z.els.filter((e, i) => e !== was[i]); X.setEls(p, z.els, Ink.boxAll([...mv, ...was.filter(e => mv.some(q => q.id === e.id))])); return z.el; }; // 式の移動と答えは、1 回の「元に戻す」で戻る
  function hold(p, el) { if (el.s === '?') return; const n = { ...el, s: '?', w: Math.max(el.w, el.fs * 1.5), hw: { ...el.hw, src: '' } }; p.els = p.els.map(e => e.id === el.id ? n : e); X.refresh(p, Ink.boxAll([el, n])); X.touch(p); } // 文字の値を書き直している間は、答えの場所を残しておく
  const norm = s => s.replace(/[\s×()⁄\/^·.]|\\frac/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/\\sqrt/g, '√').split('').sort().join('');
  const info = new Map();
  function drop(p, el) { p.els = p.els.filter(e => e.id !== el.id); X.refresh(p, Ink.box(el)); X.touch(p); hide(); }
  /* 筆算: 横線を引いたら、その上の 2 段以上の数をたす、ひく、かける */
  async function column(p, el) {
    const b = bx(el), w = W(b); if (!bar(b) || H(b) > w * .15 || w < 40) return; const E = p.els.filter(e => ink(e) && e !== el).map(e => ({ e, b: bx(e) })).filter(q => q.b[2] > b[0] - w * .15 && q.b[0] < b[2] + w * .15 && CY(q.b) < CY(b) && W(q.b) < w); if (E.length < 3) return;
    const hs = E.map(q => H(q.b)).sort((a, b) => a - b), h = hs[Math.floor(hs.length * .7)]; let top = CY(b); const T = []; for (const q of E.sort((a, b) => b.b[3] - a.b[3])) { if (top - q.b[3] > h * 1.3) break; T.push(q.e); top = Math.min(top, q.b[1]); } const els = p.els.filter(e => T.includes(e)), R = Hand.lines(els.map(pts)); if (R.length < 2 || R.length > 8) return; let n; try { n = await net('math'); } catch { return fail(); }
    const rows = R.map(l => { const r = Hand.read(n, l.k.map(i => pts(els[i])), { calc: true }); return r && r.row.L.map(q => q.c); }); if (rows.some(r => !r)) return; const ops = rows.map(r => /^[+\-x]$|\\times/.test(r[0]) ? r.shift().replace('x', '\\times') : ''), last = ops[ops.length - 1]; if (!last || rows.some(r => !/^\d+(\.\d+)?$/.test(r.join('')))) return; if (last === '\\times' && rows.length !== 2) return;
    const N = rows.map(r => r.join('')), row = { t: 'row', L: [] }; N.forEach((s, i) => { if (i) row.L.push({ t: 'op', c: ops[i] || last }); for (const c of s) row.L.push({ t: /\d/.test(c) ? 'num' : 'id', c }); }); let v; try { v = Algebra.solve(row, {}, true); } catch { return; } const a = v.list[0], xr = Math.max(...R.map(l => l.b[2]));
    let t = make({ ids: [el.id], b: [0, 0, 0, 0] }, a.s, h, el.c, sid(els), { col: 1 }); const tb = Ink.box(t), cv = make.c, tw = Frac.width(cv, a.s); t = fit(p, { ...t, x: Math.max(8, xr - tw), y: t.y + b[3] + h * .3 - tb[1] }); X.add(p, t); info.set(t.id, { A: v.list }); ansPill(p, t);
  }
  /* 変わったときの計算し直し */
  let ct = 0; const dirty = new Set(); function changed(p) { if (!p.els.some(e => e.hw)) return; dirty.add(p); clearTimeout(ct); ct = setTimeout(async () => { const D = [...dirty]; dirty.clear(); for (const p of D) for (const r of cdOf(p)) { if (!p.els.includes(r)) continue; const es = r.hw.e.map(i => p.els.find(e => e.id === i)); if (es.some(e => !e)) { drop(p, r); continue; } if (r.hw.col) { const n = r.hw.src.split(','); if (n.some(i => !p.els.find(e => e.id === i))) { drop(p, r); if (O().calc) column(p, es[0]); } continue; } const q = pairOf(...es); if (q) await calc(p, q, r, true); } }, 260); }

  /* ---- 答えの下に出す小さな帯 ---- */
  let box = null, bt = 0; function hide() { clearTimeout(bt); box?.remove(); box = null; }
  function pill(p, b, kids, o = {}) {
    hide(); const i = Ed.P.indexOf(p); if (i < 0) return; const [x0] = Ed.toScr(i, b[0], b[3]), [x, y] = Ed.toScr(i, (b[0] + b[2]) / 2, b[3]), st = $('#stage'); if (o.fixR) kids.push(btn('読み取りを直す', () => fixPop(p, o.fixR, o.eq, null))); kids.push(h('button', { type: 'button', className: 'btn', 'aria-label': '閉じる', onclick: hide }, '×'));
    box = h('div', { className: 'hwp', role: 'toolbar', 'aria-label': '読み取った結果', onpointerdown: e => e.stopPropagation() }, kids); st.append(box); const r = box.getBoundingClientRect(), [SW, SH] = Ed.size; box.style.left = Math.max(6, Math.min(SW - r.width - 6, x - r.width / 2)) + 'px'; box.style.top = Math.max(6, Math.min(SH - r.height - 6, y + 14)) + 'px'; bt = setTimeout(() => { if (!document.querySelector('.pop')) hide(); }, o.ms || 7000);
  }
  const swap = (p, el, f) => { const e = p.els.find(x => x.id === el.id); if (!e) return; const b = Ink.box(e); const n = f(e); X.setEls(p, p.els.map(x => x.id === e.id ? n : x), Ink.boxAll([e, n])); return n; };
  function ansPill(p, el) {
    const I = info.get(el.id); if (!I) return; const K = { x: 'そのまま', d: '小数', m: '帯分数' }, nm = a => a.k === 'x' && a.s.includes('⁄') ? '分数' : a.k === 'x' && a.s.includes('√') ? '√のまま' : a.k === 'x' && a.s.includes('π') ? 'πのまま' : K[a.k], kids = [], cur = p.els.find(e => e.id === el.id) || el;
    if (I.r) kids.push(h('span', { className: 'ql' }, ...Frac.html(plain(I.r.row)))); if (I.A.length > 1) for (const a of I.A) kids.push(h('button', { type: 'button', className: 'btn', 'aria-pressed': String(text(a) === cur.s), onclick: () => { const e = p.els.find(x => x.id === cur.id); if (!e) return; const q = { ...e, s: text(a), hw: { ...e.hw, k: a.k } }, all = eqs(p), me = !e.hw.col && all.find(x => x.ids.join() === e.hw.e.join()), L = me && side(p, me, -1, all), n = L?.els.length ? lay1(p, q, me, L) : swap(p, cur, () => fit(p, q)); if (n) ansPill(p, n); } }, nm(a)));
    if (I.r) kids.push(btn('読み取りを直す', () => fixPop(p, I.r, I.eq, cur))); kids.push(btn('答えを消す', () => { X.setEls(p, p.els.filter(e => e.id !== el.id), Ink.box(cur)); hide(); }, 'red')); pill(p, Ink.box(cur), kids);
  }
  const SHOW = { '\\times': '×', '\\div': '÷', '\\sqrt': '√', '\\pi': 'π', '-': '−', '\\%': '%', '\\theta': 'θ', '\\le': '≦', '\\ge': '≧', '\\ne': '≠', '\\pm': '±', '\\rightarrow': '→', '\\infty': '∞' }, sh = c => SHOW[c] || c;
  const plain = r => r.L.map(n => n.t === 'frac' ? `(${plain(n.a)})⁄(${plain(n.b)})` : n.t === 'sqrt' ? `√${n.a.L.length > 1 ? '(' + plain(n.a) + ')' : plain(n.a)}` : n.t === 'sup' ? (s => /^[\d−]+$/.test(s) ? s.replace(/[\d−]/g, c => c === '−' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]) : '^(' + s + ')')(plain(n.a)) : n.t === 'sub' ? '' : n.t === 'fn' ? n.c + ' ' : sh(n.c)).join('');
  function fixPop(p, r, eq, el) { // 1 文字ずつ選び直す
    clearTimeout(bt); const L = side(p, eq, -1, eqs(p)), row = h('div', { className: 'hwr' }), alt = h('div', { className: 'hwr' }), note = h('p', { className: 'note' }, 'まちがっている字を押してください。');
    r.list.forEach(q => row.append(h('button', { type: 'button', className: 'btn', onclick: e => { row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); note.textContent = '正しい字を選んでください。'; const opt = [...new Set([...q.alt.map(a => a[0]), ...'0123456789+-', '\\times', '\\div', '(', ')', '.', 'x'])]; alt.replaceChildren(...opt.map(c => btn(sh(c), async () => { closePop(); const fx = { ...el?.hw.fx, [q.k.map(i => L.els[i]?.id).join()]: c }; if (el) { const cur = p.els.find(e => e.id === el.id); if (cur) { const n = { ...cur, hw: { ...cur.hw, fx, src: '' } }; p.els = p.els.map(e => e === cur ? n : e); const m = await calc(p, eq, n, true); if (m) ansPill(p, m); } } else { const m = await calc(p, eq, null, true); if (m) { const n = { ...m, hw: { ...m.hw, fx, src: '' } }; p.els = p.els.map(e => e === m ? n : e); const z = await calc(p, eq, n, true); if (z) ansPill(p, z); } else first(p, eq, fx); } }))); } }, sh(q.c)))); pop(box || $('#stage'), row, note, alt);
  }
  async function first(p, eq, fx) { const t = { id: Ink.uid(), ts: Date.now(), t: 't', x: 0, y: 0, w: 10, fs: 20, c: 'ink', ff: O().ff, s: '', hw: { e: eq.ids, src: '', fx } }; const n = await net('math'), all = eqs(p), me = all.find(q => q.ids.join() === eq.ids.join()) || eq, L = side(p, me, -1, all), r = readCalc(n, L.els, envOf(p, n, all, me), fx); if (!r?.val) return toast('式を計算できませんでした'); const el = lay1(p, make(me, text(r.val.list[0]), L.h, me.els[1].c, sid(L.els), { fx }), me, L); info.set(el.id, { r, A: r.val.list, eq: me, L }); ansPill(p, el); }

  /* ---- 書き終えた式への提案: y=… はグラフ、方程式は解 ---- */
  const gstr = r => r.L.map(n => n.t === 'frac' ? `((${gstr(n.a)})/(${gstr(n.b)}))` : n.t === 'sqrt' ? `sqrt(${gstr(n.a)})` : n.t === 'sup' ? `^(${gstr(n.a)})` : n.t === 'fn' ? n.c : ({ '\\times': '*', '\\div': '/', '\\pi': 'pi' }[n.c] || n.c)).join('');
  async function look(p, id) {
    const all = eqs(p); for (const q of all) {
      if (cdOf(p).some(e => e.hw.e.join() === q.ids.join())) continue; const R = side(p, q, 1, all); if (!R.els.length || !R.els.some(e => e.id === id)) continue; const L = side(p, q, -1, all); if (!L.els.length) return; let n; try { n = await net('math'); } catch { return; }
      const lone = Hand.read(n, L.els.map(pts), { calc: true }), y = lone && lone.row.L.length === 1 && lone.row.L[0].c, env = envOf(p, n, all, q), vs = { ...Object.fromEntries('xyabcn'.split('').map(c => [c, 1])) }, rd = els => Hand.read(n, els.map(pts), { calc: true, vars: new Set(['x', ...Object.keys(env)]), ok: row => Algebra.evalRow(row, {}, true) }), r = rd(R.els); if (!r || r.val === undefined || r.score < -1.5) return; const b = uni([L.b, R.b, q.b]), lr = letters(r.row);
      if ((y === 'y' || y === '9' && lr.has('x')) && lr.has('x')) { const f = gstr(r.row); if (Graph.read(f).err) return; return pill(p, b, [h('span', { className: 'ql' }, 'y = ', ...Frac.html(plain(r.row))), btn('グラフをかく', () => { hide(); Ed.insert({ t: 'h', s: 'graph', dim: 2, g: { x0: -6, x1: 6, y0: -6, y1: 6, xn: 'x', yn: 'y', grid: true, num: true, arrow: true, ox: true }, fs: [{ f, c: '#1f3fd1' }], pr: {}, c: 'ink', w: 2.6 }, 340, 340); }, 'main')]); }
      if (/^[a-zA-Z]$/.test(y || '') && !lr.has(y)) return; const l = rd(L.els); if (!l || l.val === undefined || l.score < -1.5) return; const D = Algebra.add(l.val, Algebra.neg(r.val)), s = Algebra.roots(D); if (!s) return;
      return pill(p, b, [h('span', { className: 'ql' }, ...Frac.html(plain(l.row) + ' = ' + plain(r.row))), btn('解を書く', () => { hide(); const e = make({ ids: q.ids, b: [0, 0, 0, 0] }, s, R.h, q.els[1].c, '', {}); X.add(p, { ...fit(p, { ...e, x: Math.max(8, b[0]), y: e.y + b[3] + R.h * .5 - Ink.box(e)[1] }), hw: undefined }); }, 'main')]);
    }
  }

  /* ---- 編集画面からの合図 ---- */
  let lt = 0, wt = 0; function begin() { clearTimeout(lt); clearTimeout(wt); if (box) hide(); }
  function stroke(p, el) {
    const o = O(); if (!ink(el)) return; const b = bx(el);
    if (o.calc) {
      const hit = cdOf(p).find(r => { const a = Ink.box(r); return b[0] < a[2] && b[2] > a[0] && b[1] < a[3] && b[3] > a[1] && !r.hw.src.split(',').includes(el.id); }); if (hit && Date.now() - hit.ts < 60000) { p.els = p.els.filter(e => e.id !== hit.id); X.refresh(p, Ink.box(hit)); X.touch(p); }
      { const L = p.els.filter(ink), i = L.indexOf(el), q = bar(b) && [1, 2].map(k => L[i - k] && pairOf(L[i - k], el)).find(Boolean); if (q) wt = setTimeout(() => calc(p, q), 320); else if (bar(b) && W(b) > 40) wt = setTimeout(() => column(p, el), 700); else lt = setTimeout(() => look(p, el.id), 1300); }
      if (!stroke.pre) { stroke.pre = true; net('math').catch(() => { stroke.pre = false; }); }
    }
  }
  const save = () => { Ed.saveSet(); X.opts(); };
  function toggles() { // ペンの設定の列に出すボタン
    return [h('button', { type: 'button', className: 'btn hwt', 'aria-label': '「=」を書くと自動で計算する', title: '「=」を書くと自動で計算する', 'aria-pressed': String(!!O().calc), onclick: () => { S.hw.calc = !O().calc; save(); } }, '= 計算')];
  }
  function settings() { const o = O(), up = k => v => { S.hw[k] = v; Ed.saveSet(); X.opts(); }; return [toggle('「=」を書いたら計算する', o.calc, up('calc')), h('div', { className: 'mf' }, h('span', {}, '答えの書体'), select('答えの書体', Ink.FONTS.map(([k, l]) => [k, l]), o.ff, up('ff'))), h('p', { className: 'note' }, '読み取りは、すべてこの端末の中で行います。書いた字を外に送ることはありません。')]; }
  function answerOf(e) { return info.has(e.id) && (() => ansPill(Ed.P[Ed.sel.i], e)); }
  return { begin, stroke, changed, toggles, settings, hide, answerOf, eqs, side, get on() { return O(); } };
})();
