/* 書いた字の手伝い: 「=」の自動計算と、きれいな書体への清書。読み取りは hand.js、計算は algebra.js */
const Assist = (() => {
  const X = Ed.x, S = Ed.S, O = () => S.hw = { calc: true, neat: false, ff: 'klee', kind: 'auto', wait: 1, ...S.hw };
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
    const el = { id: Ink.uid(), ts: Date.now(), t: 't', x: eq.b[2] + h * .28, y: CY(eq.b), w: Math.ceil(Frac.width(cv, s) * 1.15 + fs), fs: Math.round(fs * 10) / 10, c, b: false, ff, s, hw: { e: eq.ids, src, ...extra } }; return mid(el, CY(eq.b));
  }
  const text = a => (a.ap ? '≒ ' : '') + a.s;
  function pickAns(list, k) { return list.find(a => a.k === k) || list[0]; }
  async function calc(p, eq, old, quiet) {
    let n; try { n = await net('math'); } catch { return fail(); } if (!p.els.some(e => e.id === eq.ids[0])) return; const all = eqs(p), me = all.find(q => q.ids.join() === eq.ids.join()) || eq, L = side(p, me, -1, all); if (!L.els.length) return old && drop(p, old);
    const fx = old?.hw.fx, cand = L.els; let r = readCalc(n, cand, {}, fx); if (!r) return; let env = {}; const V = r.row ? letters(r.row) : new Set(); if (V.size || r.err) { env = envOf(p, n, all, me); if (Object.keys(env).length) r = readCalc(n, cand, env, fx) || r; }
    const left = [...letters(r.row)].filter(c => !env[c]);
    if (!r.val) { if (!quiet && r.err && r.list.length > 2 && r.score > -1.3) pill(p, me.b, [h('span', {}, /読め|残って|できません$/.test(r.err.message) ? '式を読み取れませんでした' : r.err.message)], { fixR: r, eq: me, L }); return old && drop(p, old); }
    if (r.list.length < 2 && !(left.length === 0 && V.size) || r.score < -1.9) return old && drop(p, old); let A = r.val.list; if (!A.length) return;
    if (left.length) { const a = flat(r.row).replace(/\\times/g, '×'), b = A[0].s.replace(/[\s−]/g, m => m === '−' ? '-' : ''); if (norm(a) === norm(b) || r.list.length < 3) return old && drop(p, old); }
    const a = pickAns(A, old?.hw.k), src = sid(L.els), c = me.els ? me.els[1].c : old?.c || 'ink';
    if (old) { if (old.s === text(a) && old.hw.src === src) return; const el = make(me, text(a), old.fs / 1.02, old.c, src, { k: old.hw.k, fx }), nw = mid({ ...el, id: old.id, x: old.x, ff: old.ff, ts: old.ts }, CY(Ink.box(old))); p.els = p.els.map(e => e.id === old.id ? nw : e); X.refresh(p, Ink.boxAll([old, nw])); X.touch(p); info.set(nw.id, { r, A, eq: me, L }); return nw; }
    let el = make(me, text(a), L.h, c, src, {}); if (el.x + el.w > p.w - 4 && L.b) el = { ...el, x: Math.max(8, Math.min(p.w - el.w - 8, me.b[0])), y: el.y + Math.max(L.h * 1.5, L.b[3] - CY(me.b) + L.h * .8) }; X.add(p, el); info.set(el.id, { r, A, eq: me, L }); ansPill(p, el); return el;
  }
  const norm = s => s.replace(/[\s×()⁄\/^·.]|\\frac/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/\\sqrt/g, '√').split('').sort().join('');
  const info = new Map();
  function drop(p, el) { p.els = p.els.filter(e => e.id !== el.id); X.refresh(p, Ink.box(el)); X.touch(p); hide(); }
  /* 筆算: 横線を引いたら、その上の 2 段以上の数をたす、ひく、かける */
  async function column(p, el) {
    const b = bx(el), w = W(b); if (!bar(b) || H(b) > w * .15 || w < 40) return; const E = p.els.filter(e => ink(e) && e !== el).map(e => ({ e, b: bx(e) })).filter(q => q.b[2] > b[0] - w * .15 && q.b[0] < b[2] + w * .15 && CY(q.b) < CY(b) && W(q.b) < w); if (E.length < 3) return;
    const hs = E.map(q => H(q.b)).sort((a, b) => a - b), h = hs[Math.floor(hs.length * .7)]; let top = CY(b); const T = []; for (const q of E.sort((a, b) => b.b[3] - a.b[3])) { if (top - q.b[3] > h * 1.3) break; T.push(q.e); top = Math.min(top, q.b[1]); } const els = p.els.filter(e => T.includes(e)), R = Hand.lines(els.map(pts)); if (R.length < 2 || R.length > 8) return; let n; try { n = await net('math'); } catch { return fail(); }
    const rows = R.map(l => { const r = Hand.read(n, l.k.map(i => pts(els[i])), { calc: true }); return r && r.row.L.map(q => q.c); }); if (rows.some(r => !r)) return; const ops = rows.map(r => /^[+\-x]$|\\times/.test(r[0]) ? r.shift().replace('x', '\\times') : ''), last = ops[ops.length - 1]; if (!last || rows.some(r => !/^\d+(\.\d+)?$/.test(r.join('')))) return; if (last === '\\times' && rows.length !== 2) return;
    const N = rows.map(r => r.join('')), row = { t: 'row', L: [] }; N.forEach((s, i) => { if (i) row.L.push({ t: 'op', c: ops[i] || last }); for (const c of s) row.L.push({ t: /\d/.test(c) ? 'num' : 'id', c }); }); let v; try { v = Algebra.solve(row, {}, true); } catch { return; } const a = v.list[0], xr = Math.max(...R.map(l => l.b[2]));
    let t = make({ ids: [el.id], b: [0, 0, 0, 0] }, a.s, h, el.c, sid(els), { col: 1 }); const tb = Ink.box(t), cv = make.c, tw = Frac.width(cv, a.s); t = { ...t, x: xr - tw, y: t.y + b[3] + h * .3 - tb[1] }; X.add(p, t); info.set(t.id, { A: v.list }); ansPill(p, t);
  }
  /* 変わったときの計算し直し */
  let ct = 0; const dirty = new Set(); function changed(p) { if (!p.els.some(e => e.hw)) return; dirty.add(p); clearTimeout(ct); ct = setTimeout(async () => { const D = [...dirty]; dirty.clear(); for (const p of D) for (const r of cdOf(p)) { if (!p.els.includes(r)) continue; const es = r.hw.e.map(i => p.els.find(e => e.id === i)); if (es.some(e => !e)) { drop(p, r); continue; } if (r.hw.col) { const n = r.hw.src.split(','); if (n.some(i => !p.els.find(e => e.id === i))) { drop(p, r); if (O().calc) column(p, es[0]); } continue; } const q = pairOf(...es); if (q) await calc(p, q, r, true); } }, 260); }

  /* ---- 答えの下に出す小さな帯 ---- */
  let box = null, bt = 0; function hide() { clearTimeout(bt); box?.remove(); box = null; }
  function pill(p, b, kids, o = {}) {
    hide(); const i = Ed.P.indexOf(p); if (i < 0) return; const [x0] = Ed.toScr(i, b[0], b[3]), [x, y] = Ed.toScr(i, (b[0] + b[2]) / 2, b[3]), st = $('#stage'); if (o.fixR) kids.push(btn('読み取りを直す', () => fixPop(p, o.fixR, o.eq, null))); kids.push(h('button', { type: 'button', className: 'btn', 'aria-label': '閉じる', onclick: hide }, '×'));
    box = h('div', { className: 'hwp', role: 'toolbar', 'aria-label': '読み取った結果', onpointerdown: e => e.stopPropagation() }, kids); st.append(box); const r = box.getBoundingClientRect(), [SW, SH] = Ed.size; box.style.left = Math.max(6, Math.min(SW - r.width - 6, x - r.width / 2)) + 'px'; box.style.top = Math.max(6, Math.min(SH - r.height - 6, y + 14)) + 'px'; bt = setTimeout(() => { if (!document.querySelector('.pop')) hide(); }, o.ms || 7000);
  }
  const swap = (p, el, f) => { const e = p.els.find(x => x.id === el.id); if (!e) return; const b = Ink.box(e); let n = f(e); if (n.hw && !n.hw.col) n = mid({ ...n }, CY(b)); X.setEls(p, p.els.map(x => x.id === e.id ? n : x), Ink.boxAll([e, n])); return n; };
  function ansPill(p, el) {
    const I = info.get(el.id); if (!I) return; const K = { x: 'そのまま', d: '小数', m: '帯分数' }, nm = a => a.k === 'x' && a.s.includes('⁄') ? '分数' : a.k === 'x' && a.s.includes('√') ? '√のまま' : a.k === 'x' && a.s.includes('π') ? 'πのまま' : K[a.k], kids = [], cur = p.els.find(e => e.id === el.id) || el;
    if (I.r) kids.push(h('span', { className: 'ql' }, ...Frac.html(plain(I.r.row)))); if (I.A.length > 1) for (const a of I.A) kids.push(h('button', { type: 'button', className: 'btn', 'aria-pressed': String(text(a) === cur.s), onclick: () => { const cv = make.c, n = swap(p, cur, e => { cv.font = `400 ${e.fs}px ${Ink.fam(e.ff)[2]}`; return { ...e, s: text(a), w: Math.ceil(Frac.width(cv, text(a)) * 1.15 + e.fs), hw: { ...e.hw, k: a.k } }; }); if (n) ansPill(p, n); } }, nm(a)));
    if (I.r) kids.push(btn('読み取りを直す', () => fixPop(p, I.r, I.eq, cur))); kids.push(btn('答えを消す', () => { X.setEls(p, p.els.filter(e => e.id !== el.id), Ink.box(cur)); hide(); }, 'red')); pill(p, Ink.box(cur), kids);
  }
  const SHOW = { '\\times': '×', '\\div': '÷', '\\sqrt': '√', '\\pi': 'π', '-': '−', '\\%': '%', '\\theta': 'θ', '\\le': '≦', '\\ge': '≧', '\\ne': '≠', '\\pm': '±', '\\rightarrow': '→', '\\infty': '∞' }, sh = c => SHOW[c] || c;
  const plain = r => r.L.map(n => n.t === 'frac' ? `(${plain(n.a)})⁄(${plain(n.b)})` : n.t === 'sqrt' ? `√${n.a.L.length > 1 ? '(' + plain(n.a) + ')' : plain(n.a)}` : n.t === 'sup' ? (s => /^[\d−]+$/.test(s) ? s.replace(/[\d−]/g, c => c === '−' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]) : '^(' + s + ')')(plain(n.a)) : n.t === 'sub' ? '' : n.t === 'fn' ? n.c + ' ' : sh(n.c)).join('');
  function fixPop(p, r, eq, el) { // 1 文字ずつ選び直す
    clearTimeout(bt); const L = side(p, eq, -1, eqs(p)), row = h('div', { className: 'hwr' }), alt = h('div', { className: 'hwr' }), note = h('p', { className: 'note' }, 'まちがっている字を押してください。');
    r.list.forEach(q => row.append(h('button', { type: 'button', className: 'btn', onclick: e => { row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); note.textContent = '正しい字を選んでください。'; const opt = [...new Set([...q.alt.map(a => a[0]), ...'0123456789+-', '\\times', '\\div', '(', ')', '.', 'x'])]; alt.replaceChildren(...opt.map(c => btn(sh(c), async () => { closePop(); const fx = { ...el?.hw.fx, [q.k.map(i => L.els[i]?.id).join()]: c }; if (el) { const cur = p.els.find(e => e.id === el.id); if (cur) { const n = { ...cur, hw: { ...cur.hw, fx, src: '' } }; p.els = p.els.map(e => e === cur ? n : e); const m = await calc(p, eq, n, true); if (m) ansPill(p, m); } } else { const m = await calc(p, eq, null, true); if (m) { const n = { ...m, hw: { ...m.hw, fx, src: '' } }; p.els = p.els.map(e => e === m ? n : e); const z = await calc(p, eq, n, true); if (z) ansPill(p, z); } else first(p, eq, fx); } }))); } }, sh(q.c)))); pop(box || $('#stage'), row, note, alt);
  }
  async function first(p, eq, fx) { const t = { id: Ink.uid(), ts: Date.now(), t: 't', x: 0, y: 0, w: 10, fs: 20, c: 'ink', ff: O().ff, s: '', hw: { e: eq.ids, src: '', fx } }; const n = await net('math'), all = eqs(p), me = all.find(q => q.ids.join() === eq.ids.join()) || eq, L = side(p, me, -1, all), r = readCalc(n, L.els, envOf(p, n, all, me), fx); if (!r?.val) return toast('式を計算できませんでした'); const el = make(me, text(r.val.list[0]), L.h, me.els[1].c, sid(L.els), { fx }); X.add(p, el); info.set(el.id, { r, A: r.val.list, eq: me, L }); ansPill(p, el); }

  /* ---- 書き終えた式への提案: y=… はグラフ、方程式は解 ---- */
  const gstr = r => r.L.map(n => n.t === 'frac' ? `((${gstr(n.a)})/(${gstr(n.b)}))` : n.t === 'sqrt' ? `sqrt(${gstr(n.a)})` : n.t === 'sup' ? `^(${gstr(n.a)})` : n.t === 'fn' ? n.c : ({ '\\times': '*', '\\div': '/', '\\pi': 'pi' }[n.c] || n.c)).join('');
  async function look(p, id) {
    const all = eqs(p); for (const q of all) {
      if (cdOf(p).some(e => e.hw.e.join() === q.ids.join())) continue; const R = side(p, q, 1, all); if (!R.els.length || !R.els.some(e => e.id === id)) continue; const L = side(p, q, -1, all); if (!L.els.length) return; let n; try { n = await net('math'); } catch { return; }
      const lone = Hand.read(n, L.els.map(pts), { calc: true }), y = lone && lone.row.L.length === 1 && lone.row.L[0].c, env = envOf(p, n, all, q), vs = { ...Object.fromEntries('xyabcn'.split('').map(c => [c, 1])) }, rd = els => Hand.read(n, els.map(pts), { calc: true, vars: new Set(['x', ...Object.keys(env)]), ok: row => Algebra.evalRow(row, {}, true) }), r = rd(R.els); if (!r || r.val === undefined || r.score < -1.5) return; const b = uni([L.b, R.b, q.b]), lr = letters(r.row);
      if ((y === 'y' || y === '9' && lr.has('x')) && lr.has('x')) { const f = gstr(r.row); if (Graph.read(f).err) return; return pill(p, b, [h('span', { className: 'ql' }, 'y = ', ...Frac.html(plain(r.row))), btn('グラフをかく', () => { hide(); Ed.insert({ t: 'h', s: 'graph', dim: 2, g: { x0: -6, x1: 6, y0: -6, y1: 6, xn: 'x', yn: 'y', grid: true, num: true, arrow: true, ox: true }, fs: [{ f, c: '#1f3fd1' }], pr: {}, c: 'ink', w: 2.6 }, 340, 340); }, 'main')]); }
      if (/^[a-zA-Z]$/.test(y || '') && !lr.has(y)) return; const l = rd(L.els); if (!l || l.val === undefined || l.score < -1.5) return; const D = Algebra.add(l.val, Algebra.neg(r.val)), s = Algebra.roots(D); if (!s) return;
      return pill(p, b, [h('span', { className: 'ql' }, ...Frac.html(plain(l.row) + ' = ' + plain(r.row))), btn('解を書く', () => { hide(); const e = make({ ids: q.ids, b: [0, 0, 0, 0] }, s, R.h, q.els[1].c, '', {}); X.add(p, { ...e, hw: undefined, x: Math.max(8, Math.min(b[0], p.w - e.w - 8)), y: e.y + b[3] + R.h * .5 - Ink.box(e)[1] }); }, 'main')]);
    }
  }

  /* ---- 清書 ---- */
  let buf = [], bp = null, nt = 0, lastN = null; const chars = new Map();
  const curKind = () => O().kind;
  /* 下線や区切り線、大きな図は、字ではないので手書きのまま残す */
  function letters_(els) { const B = els.map(bx), hs = B.map(b => Math.max(H(b), W(b) * .6)).sort((a, b) => a - b), h = hs[Math.floor(hs.length / 2)] || 1; if (els.length <= 2 && Math.max(...B.map(b => Math.max(H(b), W(b)))) > 210) return []; return els.filter((e, k) => { const b = B[k]; if (els.length === 1 && bar(b) && W(b) > 60) return false; if (!bar(b) || W(b) < h * 3.4 || H(b) > W(b) * .12) return true; const inn = B.filter((q, j) => j !== k && CX(q) > b[0] && CX(q) < b[2] && Math.abs(CY(q) - CY(b)) < h * 2.5); return inn.some(q => q[1] >= b[1] - 2 && CY(q) > CY(b)) && inn.some(q => CY(q) < CY(b)); }); }
  async function convert(p, els, o = {}) { // 画 → 置きかえる部品。読めなかった行は、そのまま残す
    els = letters_(els); const s = els.map(pts), R = Hand.lines(s), out = [], gone = new Set(), kind = o.kind || curKind(); let M = null, T = null; try { [M, T] = await Promise.all([kind === 'text' ? null : net('math'), kind === 'math' ? null : net('text')]); if (M) await Tex.load(); } catch { fail(); return null; }
    const LS = kind === 'text' ? R : merge(R, els);
    for (const l of LS) {
      const q = l.k.map(i => s[i]), src = l.k.map(i => els[i]), c = src[0].c; let t = T && !l.f ? await Hand.text_(T, q) : null, m = null; if (M && (kind === 'math' || l.f || !t || q.length <= 45 && (mathy(t) || t.score < -.3))) m = Hand.read(M, q, {}); if (m && t && kind !== 'math' && /^[\d.,]+$/.test(m.tex) && m.score > t.score) t = { ...t, s: m.tex, list: m.list.map(q => ({ c: q.c, alt: q.alt.map(a => a[0]).filter(c => c.length === 1) })) }; if (m && kind !== 'math' && t && !l.f && !better(m, t)) m = null; if (!m && (!t || t.score < -1.4 || H(l.b) < 5 || /^[○△☆→×~0oO口〇]$/.test(t.s) && Math.max(H(l.b), W(l.b)) > 75)) continue;
      for (const e of src) gone.add(e.id); if (m && m.score < -1.6 && kind !== 'math') { for (const e of src) gone.delete(e.id); continue; } if (m) out.push(mathEl(m, l, c)); else out.push(textEl(t, l, c, o.ff));
    } return { out, gone };
  }
  /* 行に分けたものを、分数(横線の上と下)と、小さな累乗のところだけ、つなぎ直す */
  function merge(R, els) {
    const B = els.map(bx), at = new Map(R.flatMap((l, i) => l.k.map(k => [k, i]))), up = R.map((_, i) => i), top = i => up[i] === i ? i : up[i] = top(up[i]), ht = B.map(b => Math.max(W(b) * .8, H(b))).sort((a, b) => a - b), h = ht[Math.floor(ht.length * .75)] || 1, frac = new Set();
    B.forEach((b, k) => { if (!bar(b) || W(b) < h * .5) return; const inn = B.map((q, j) => [q, j]).filter(([q, j]) => j !== k && q[2] > b[0] && q[0] < b[2]), U = inn.filter(([q]) => CY(q) < CY(b) && b[1] - q[3] < h * .7), D = inn.filter(([q]) => CY(q) > CY(b) && q[1] - b[3] < h * .7), ok = L => L.length && L.every(([q]) => q[0] > b[0] - W(b) * .15 && q[2] < b[2] + W(b) * .15); if (!ok(U) || !ok(D) || at.get(U[0][1]) === at.get(D[0][1])) return; const r = top(at.get(k)); for (const [, j] of [...U, ...D]) up[top(at.get(j))] = r; frac.add(r); });
    R.forEach((l, i) => { if (top(i) !== i) return; R.forEach((m, j) => { if (i === j || top(i) === top(j) || H(l.b) > H(m.b) * .75 || W(l.b) > W(m.b) * .5 || l.k.length > 6) return; const g = m.b[1] - l.b[3]; if (g < h * .2 && CY(l.b) < CY(m.b) && l.b[0] > m.b[0] && l.b[0] < m.b[2] + h * .5) up[top(i)] = top(j); }); });
    const G = new Map(); R.forEach((l, i) => { const t = top(i), g = G.get(t); if (g) { g.k.push(...l.k); g.b = uni([g.b, l.b]); } else G.set(t, { k: l.k.slice(), b: l.b }); }); for (const [t, g] of G) { g.k.sort((a, b) => a - b); g.f = [...frac].some(x => top(x) === t); } return [...G.values()];
  }
  const mathy = t => { const n = [...t.s.replace(/\s/g, '')], a = n.filter(c => /[\dA-Za-z+\-=()\/×÷.,%−→]/.test(c)).length; return a >= n.length * .4; }, better = (m, t) => /[=+^\\]|\d|-/.test(m.tex) && !/^[\da-zA-Z .,]+$/.test(m.tex) && m.score > t.score - .15;
  function textEl(t, l, c, ff = O().ff) {
    Ink.fontCss(ff); const fs = Math.max(9, Math.min(160, Math.round(t.H / .86 * 10) / 10)), cv = make.c ||= document.createElement('canvas').getContext('2d'); cv.font = `400 ${fs}px ${Ink.fam(ff)[2]}`; let e = { id: Ink.uid(), ts: Date.now(), t: 't', x: l.b[0] - fs * .04, y: 0, w: Math.ceil(cv.measureText(t.s).width * 1.08 + fs), fs, c, b: false, ff, s: t.s }; e = mid(e, CY(t.b)); chars.set(e.id, t.list); return e;
  }
  function mathEl(m, l, c) { const e = { id: Ink.uid(), ts: Date.now(), ...Mat.make('fml', { sh: 'f', s: m.tex }), c }, [w, hh] = Mat.size(e), k = Math.max(.35, Math.min(6, Math.sqrt(H(l.b) / hh * (W(l.b) / w)) * 1.05)), x = l.b[0], y = CY(l.b) - hh * k / 2; e.q = [x, y, x + w * k, y, x + w * k, y + hh * k, x, y + hh * k]; return e; }
  function place(p, r, els) {
    if (!r || !r.out.length) return null; let keep = p.els.filter(e => !r.gone.has(e.id)), out = r.out; const old = lastN && p.els.find(e => e.id === lastN.id);
    if (old && out.length === 1 && out[0].t === 't' && lastN.p === p && old.s === lastN.s && Date.now() - lastN.at < 25000) { const a = Ink.box(old), b = uni(els.map(bx)), n = out[0], ov = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), end = old.x + lastN.w; if (ov > Math.min(H(a), H(b)) * .5 && b[0] - end < old.fs * 1.3 && b[0] - end > -old.fs * .6) { const cv = make.c, sp = b[0] - end > old.fs * .6 && /[a-zA-Z\d]$/.test(old.s) && /^[a-zA-Z\d]/.test(n.s) ? ' ' : '', s = old.s + sp + n.s; cv.font = `400 ${old.fs}px ${Ink.fam(old.ff)[2]}`; const m = { ...old, s, w: Math.ceil(cv.measureText(s).width * 1.08 + old.fs) }; chars.set(m.id, [...(chars.get(old.id) || []), ...(chars.get(n.id) || [])]); keep = keep.map(e => e.id === old.id ? m : e); out = [m]; X.setEls(p, keep, Ink.boxAll([...els, old, m])); mark(p, m); return out; } }
    X.setEls(p, [...keep, ...out], Ink.boxAll([...els, ...out])); if (out.length === 1 && out[0].t === 't') mark(p, out[0]); else lastN = null; return out;
  }
  function mark(p, e) { const cv = make.c; cv.font = `400 ${e.fs}px ${Ink.fam(e.ff)[2]}`; lastN = { id: e.id, p, s: e.s, w: cv.measureText(e.s).width, at: Date.now() }; }
  async function flush() {
    clearTimeout(nt); const p = bp, ids = new Set(buf); buf = []; if (!p) return; const els = p.els.filter(e => ids.has(e.id) && ink(e)); if (!els.length) return; const n0 = p.els, r = await convert(p, els); if (p.els !== n0 && !els.every(e => p.els.includes(e))) return;
    if (r && O().calc) for (const e of r.out) if (e.k === 'fml' && /=$/.test(e.o.s)) { const v = tail(e, els); if (v) { const z = mathEl({ tex: e.o.s + v }, { b: uni(els.map(bx)) }, e.c), k = (e.q[5] - e.q[1]) / Mat.size(e)[1], [w, hh] = Mat.size(z), y = (e.q[1] + e.q[5]) / 2 - hh * k / 2, x = e.q[0]; z.q = [x, y, x + w * k, y, x + w * k, y + hh * k, x, y + hh * k]; r.out[r.out.indexOf(e)] = z; } }
    const out = place(p, r, els); if (out) neatPill(p, out);
  }
  function tail(e, els) { const all = eqs({ els }), q = all[all.length - 1]; if (!q || !tail.net) return ''; const p = { els }, L = side(p, q, -1, all), r = readCalc(tail.net, L.els, {}); if (!r?.val || letters(r.row).size) return ''; const a = r.val.list[0]; return (a.ap ? '≒' : '') + texOf(a.s); }
  const texOf = s => s.replace(/−/g, '-').replace(/\(([^()]*)\)⁄(\w+)/g, '\\frac{$1}{$2}').replace(/([^\s+()-]+)⁄(\w+)/g, '\\frac{$1}{$2}').replace(/√(\d+)/g, '\\sqrt{$1}').replace(/π/g, '\\pi ').replace(/×/g, '\\times ').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^{' + [...m].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') + '}');
  function neatPill(p, out) {
    const b = Ink.boxAll(out), e = out.length === 1 && out[0], kids = [btn('手書きに戻す', () => { hide(); lastN = null; Ed.undo(); })]; if (e && e.t === 't' && chars.get(e.id)) kids.unshift(btn('字を直す', () => charPop(p, e))); if (e && e.k === 'fml') kids.unshift(btn('式を直す', () => { hide(); Ins.matSheet(e, e); })); pill(p, b, kids, { ms: 5000 });
  }
  function charPop(p, e) {
    clearTimeout(bt); const L = chars.get(e.id), row = h('div', { className: 'hwr' }), alt = h('div', { className: 'hwr' }), note = h('p', { className: 'note' }, 'まちがっている字を押してください。'); let s = e.s;
    const draw = () => { let at = 0; row.replaceChildren(...L.map((q, i) => { while (s[at] === ' ') at++; const pos = at; at += q.c.length; return h('button', { type: 'button', className: 'btn', onclick: ev => { row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); note.textContent = '正しい字を選ぶか、入力してください。'; const set = c => { if (!c) return; s = s.slice(0, pos) + c + s.slice(pos + q.c.length); q.c = c; const cv = make.c, n = swap(p, e, x => { cv.font = `400 ${x.fs}px ${Ink.fam(x.ff)[2]}`; return { ...x, s, w: Math.ceil(cv.measureText(s).width * 1.08 + x.fs) }; }); if (n) mark(p, n); draw(); }, inp = h('input', { type: 'text', 'aria-label': '正しい字', placeholder: '入力', size: 4, onchange: () => set(inp.value.trim()) }); alt.replaceChildren(...[...new Set(q.alt)].filter(c => c !== q.c).map(c => btn(c, () => set(c))), inp); } }, q.c); })); }; draw(); pop(box || $('#stage'), row, note, alt);
  }
  async function selected() { // 選んだ手書きを清書する
    const s = Ed.sel; if (!s) return; const p = Ed.P[s.i], els = p.els.filter(e => s.ids.has(e.id) && ink(e)); if (!els.length) return; lastN = null; const r = await convert(p, els); if (!r) return; if (!r.out.length) return toast('読み取れる字がありませんでした'); X.dropSel(); const out = place(p, r, els); if (out) neatPill(p, out);
  }
  async function neatPage(p) { const els = p.els.filter(ink); if (!els.length) return toast('このページに手書きの字はありません'); lastN = null; const r = await convert(p, els); if (!r) return; if (!r.out.length) return toast('読み取れる字がありませんでした'); place(p, r, els); toast('ページの字を清書しました', '元に戻す', Ed.undo); }

  /* ---- 編集画面からの合図 ---- */
  let lt = 0, wt = 0; function begin() { clearTimeout(nt); clearTimeout(lt); clearTimeout(wt); if (box) hide(); }
  function stroke(p, el) {
    const o = O(); if (!ink(el)) return; const b = bx(el);
    if (o.calc) {
      const hit = cdOf(p).find(r => { const a = Ink.box(r); return b[0] < a[2] && b[2] > a[0] && b[1] < a[3] && b[3] > a[1] && !r.hw.src.split(',').includes(el.id); }); if (hit && Date.now() - hit.ts < 60000) { p.els = p.els.filter(e => e.id !== hit.id); X.refresh(p, Ink.box(hit)); X.touch(p); }
      if (!o.neat) { const L = p.els.filter(ink), i = L.indexOf(el), q = bar(b) && [1, 2].map(k => L[i - k] && pairOf(L[i - k], el)).find(Boolean); if (q) wt = setTimeout(() => calc(p, q), 320); else if (bar(b) && W(b) > 40) wt = setTimeout(() => column(p, el), 700); else lt = setTimeout(() => look(p, el.id), 1300); }
      if (!stroke.pre) { stroke.pre = true; net('math').then(n => tail.net = n).catch(() => { stroke.pre = false; }); }
    }
    if (o.neat) { if (bp !== p) buf = []; bp = p; buf.push(el.id); nt = setTimeout(flush, o.wait * 1000); net('text').catch(() => 0); }
  }
  const save = () => { Ed.saveSet(); X.opts(); };
  function toggles() { // ペンの設定の列に出すボタン
    const o = O(), b = (k, t, l) => h('button', { type: 'button', className: 'btn hwt', 'aria-label': l, title: l, 'aria-pressed': String(!!o[k]), onclick: e => { S.hw[k] = !o[k]; if (k === 'neat' && !S.hw.neat) { buf = []; clearTimeout(nt); } save(); if (k === 'neat' && S.hw.neat) { toast('書いて少し待つと、きれいな書体に変わります'); net('text').catch(fail); net('math').catch(() => 0); } } }, t);
    return [b('calc', '= 計算', '「=」を書くと自動で計算する'), b('neat', '清書', '書いた字を、きれいな書体に自動で変える')];
  }
  function settings() { const o = O(), up = k => v => { S.hw[k] = v; Ed.saveSet(); X.opts(); }; return [toggle('「=」を書いたら計算する', o.calc, up('calc')), toggle('書いた字を自動で清書する', o.neat, up('neat')), h('div', { className: 'mf' }, h('span', {}, '清書の書体'), select('清書の書体', Ink.FONTS.map(([k, l]) => [k, l]), o.ff, up('ff'))), seg([['auto', '自動'], ['text', '文章'], ['math', '数式']], o.kind, up('kind'), '清書する内容'), range('清書までの時間', .4, 3, .1, o.wait, up('wait'), '秒'), h('p', { className: 'note' }, '読み取りは、すべてこの端末の中で行います。書いた字を外に送ることはありません。')]; }
  function answerOf(e) { return info.has(e.id) && (() => ansPill(Ed.P[Ed.sel.i], e)); }
  return { begin, stroke, changed, toggles, settings, selected, neatPage, hide, answerOf, eqs, side, convert, get on() { return O(); } };
})();
