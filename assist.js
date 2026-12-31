/* 書いた字の手伝い: 「=」の自動計算、解とグラフの提案、読み取りの直し、数式への変換。読み取りは hand.js、計算は algebra.js、calculus.js、answer.js(使うときに読む) */
const Assist = (() => {
  const X = Ed.x, S = Ed.S, O = () => S.hw = { calc: true, ff: 'klee', ...S.hw };
  const ink = e => e.t === 's' && e.k !== 'hl' && !e.lk, pc = new WeakMap(), pts = e => { let q = pc.get(e.p); if (!q) { q = new Float32Array(e.p.length / 3 * 2); for (let i = 0, j = 0; i < e.p.length; i += 3) { q[j++] = e.p[i]; q[j++] = e.p[i + 1]; } pc.set(e.p, q); } return q; }, bx = e => Hand.bbox([pts(e)]);
  const W = b => b[2] - b[0], H = b => b[3] - b[1], CX = b => (b[0] + b[2]) / 2, CY = b => (b[1] + b[3]) / 2, uni = B => [Math.min(...B.map(b => b[0])), Math.min(...B.map(b => b[1])), Math.max(...B.map(b => b[2])), Math.max(...B.map(b => b[3]))];
  let job = null, now = null, warned = false; const net = () => job ||= Promise.all([Hand.load('math'), script('algebra.js').then(() => script('calculus.js')).then(() => script('answer.js')), Tex.load().catch(() => {}), Fml.hand(O().ff)]).then(r => { Hand.learn(O().my); return now = r[0]; }).catch(e => { job = null; throw e; });
  const fail = () => { if (!warned) { warned = true; toast('手書きの読み取りのデータを読み込めませんでした。電波のある所で、もう一度開いてください'); } };

  /* ---- 「=」と不等号をさがす ---- */
  const bar = b => W(b) > 5 && H(b) < W(b) * .42;
  const pairOf = (a, b, L) => { const A = bx(a), B = bx(b); if (!bar(A) || !bar(B)) return null; if (L && L.some(e => { if (e === a || e === b) return false; const q = bx(e), y = CY(q); return CX(q) > Math.min(A[0], B[0]) && CX(q) < Math.max(A[2], B[2]) && (y - CY(A)) * (y - CY(B)) < 0; })) return null; // 間に字があれば、π や分数の線
    const w = Math.max(W(A), W(B)), ov = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), g = Math.abs(CY(A) - CY(B)); return ov > w * .5 && Math.min(W(A), W(B)) > w * .5 && g > w * .1 && g < w * 1.1 ? { ids: [a.id, b.id], b: uni([A, B]), els: [a, b], op: '=' } : null; };
  const kind = new WeakMap(); function chev(n, e) { // 「<」「>」の形の 1 画
    let k = kind.get(e.p); if (k !== undefined) return k; k = null; const q = pts(e), m = q.length / 2, b = bx(e), w = W(b), h = H(b); if (m > 4 && w > 6 && h > w * .4 && h < w * 2.15) { const x0 = (q[0] - b[0]) / w, x1 = (q[m * 2 - 2] - b[0]) / w, y0 = (q[1] - b[1]) / h, y1 = (q[m * 2 - 1] - b[1]) / h; if ((y0 < .35 && y1 > .65 || y0 > .65 && y1 < .35) && (x0 > .5 && x1 > .5 || x0 < .5 && x1 < .62 || x0 < .62 && x1 < .5)) { // 2 本のまっすぐな線が 1 か所で折れている形か
      const L = x0 + x1 > 1.05, X = i => q[i * 2] / w, Y = i => q[i * 2 + 1] / h; let v = 0; for (let i = 1; i < m; i++) if (L ? X(i) < X(v) : X(i) > X(v)) v = i; const off = (a, c) => { const dx = X(c) - X(a), dy = Y(c) - Y(a), l = Math.hypot(dx, dy) || 1; let z = 0; for (let i = a + 1; i < c; i++) z = Math.max(z, Math.abs((X(i) - X(a)) * dy - (Y(i) - Y(a)) * dx) / l); return z; }, d = Math.max(off(0, v), off(v, m - 1)), vy = (Y(v) - b[1] / h), t = L ? '<' : '>', r = Hand.symbols(n, [q], null, 1)[0]?.list[0]; if (r && vy > .15 && vy < .88 && (r.alt.slice(0, 2).some(a => a[0] === t && a[1] > -1.2) && d < .34 || d < .13 && r.alt.some(a => a[0] === t && a[1] > r.alt[0][1] - 4) || d < .08)) k = t; else if (r && vy > .2 && vy < .8 && d < .22) k = t + '?'; } } kind.set(e.p, k); return k;
  }
  const eqs = (p, n) => {
    const L = p.els.filter(ink), o = [], u = new Set(); for (let i = 1; i < L.length; i++) for (let j = i - 1; j >= Math.max(0, i - 3); j--) { if (u.has(L[i].id) || u.has(L[j].id)) continue; const q = pairOf(L[j], L[i], L); if (q) { u.add(q.ids[0]); u.add(q.ids[1]); o.push(q); } }
    if (n) L.forEach((e, i) => { const c = !u.has(e.id) && chev(n, e); if (!c) return; const b = bx(e), near = L.some(q => { const d = bx(q); if (q === e || bar(d) && CY(d) > CY(b) + H(b) * .3) return false; const m = W(b) * .14; return d[0] < b[2] + m && d[2] > b[0] - m && d[1] < b[3] + H(b) * .3 && d[3] > b[1] - H(b) * .5; }); if (near) return; const un = q => { const d = q && bx(q); return d && W(d) > 5 && H(d) < W(d) * .6 && d[1] > b[3] - H(b) * .35 && d[1] < b[3] + H(b) * 1.1 && Math.min(d[2], b[2]) - Math.max(d[0], b[0]) > W(b) * .5; }, m = [...L.slice(i + 1, i + 3), ...L.slice(Math.max(0, i - 1), i)].filter(q => un(q) && !u.has(q.id)).slice(0, 2); if (c[1] && !m.length) return; o.push({ ids: [e, ...m].map(q => q.id), els: [e, e, ...m], b: uni([b, ...m.map(bx)]), op: (c[0] === '<' ? ['<', '\\le'] : ['>', '\\ge'])[m.length ? 1 : 0] }); m.forEach(q => u.add(q.id)); });
    return o;
  };
  /* 「=」の左(dir=-1)か右(dir=1)の、ひと続きの式の画を集める。n(読み取りの重さ)があれば、Σ と lim の上下の小さな式も集める */
  function side(p, eq, dir, all, n) {
    const ids = new Set(eq.ids), E = p.els.filter(e => ink(e) && !ids.has(e.id)).map(e => ({ e, b: bx(e) })), yc = CY(eq.b), w = W(eq.b), others = all.filter(q => q !== eq && (dir < 0 ? CX(q.b) < eq.b[0] : CX(q.b) > eq.b[2]) && Math.abs(CY(q.b) - yc) < w * .7), stop = others.length ? (dir < 0 ? Math.max(...others.map(q => q.b[2])) : Math.min(...others.map(q => q.b[0]))) : dir * 1e9, oid = new Set(others.flatMap(q => q.ids));
    const lines = all.filter(q => q !== eq && q.op === '=' && W(q.b) > w * .75 && Math.abs(CY(q.b) - yc) > w * 1.5), away = b => dir < 0 && lines.some(q => q.b[0] > b[2] - w && Math.abs(CY(b) - CY(q.b)) * 1.25 < Math.abs(CY(b) - yc)); // 上や下の、別の行の「=」に近い字は集めない
    const side1 = E.filter(q => !oid.has(q.e.id) && !away(q.b) && (dir < 0 ? CX(q.b) < eq.b[0] + w * .1 && CX(q.b) > stop : CX(q.b) > eq.b[2] - w * .1 && CX(q.b) < stop)), near = side1.filter(q => Math.abs(CY(q.b) - yc) < w * 2.2 && Math.abs(dir < 0 ? eq.b[0] - q.b[2] : q.b[0] - eq.b[2]) < w * 7).map(q => Math.max(W(q.b) * .8, H(q.b))).filter(v => v > w * .35 && v < w * 4).sort((a, b) => a - b), h = near.length ? Math.max(w * .8, Math.min(w * 2.6, near[Math.floor(near.length * .85)])) : w * 1.3;
    const row = new Set(); let cur = dir < 0 ? eq.b[0] : eq.b[2]; const reach = b => { const k = H(b) > h * 1.5 && b[1] < yc && b[3] > yc ? 2.6 : 1.6; return dir < 0 ? b[2] > cur - h * k : b[0] < cur + h * k; }, add = q => { row.add(q); cur = dir < 0 ? Math.min(cur, q.b[0]) : Math.max(cur, q.b[2]); };
    const collect = () => { for (let go = true; go;) {
      go = false; for (const q of side1) { if (row.has(q)) continue; const b = q.b; if (!reach(b)) continue; if (b[3] > yc - h * .5 && b[1] < yc + h * .5 || H(b) < h * .9 && b[3] > yc - h * .8 && b[3] < yc && b[1] > yc - h * 1.7) { add(q); go = true; } }
      for (const f of [...row]) { if (!bar(f.b) || W(f.b) < h * .45) continue; for (const d of [-1, 1]) { const y0 = CY(f.b); let y = y0; for (let g2 = true; g2;) { g2 = false; for (const q of side1) { const b = q.b; if (q === f || row.has(q) && (d < 0 ? b[1] >= y || b[3] > y0 : b[3] <= y || b[1] < y0) || Math.min(b[2], f.b[2]) - Math.max(b[0], f.b[0]) < Math.min(W(b), W(f.b)) * .45 - .01) continue; const gap = d < 0 ? y - b[3] : b[1] - y; if (gap < h * .75 && (d < 0 ? CY(b) < y0 : CY(b) > y0)) { if (!row.has(q)) go = true; add(q); y = d < 0 ? Math.min(y, b[1]) : Math.max(y, b[3]); g2 = true; } } } } }
      for (const t of [...row]) { // ∫ や行列のかっこ: 背の高い記号のとなりは、上下に離れた字も同じ式
        const T = t.b, hh = H(T); if (hh < h * 1.45 || W(T) > hh * .95) continue; let a = T[0], z = T[2]; for (let g2 = true; g2;) { g2 = false; for (const q of side1) { const b = q.b; if (b[0] > z + h * .7 || b[2] < a - h * .7 || H(b) > hh * 1.2) continue; const far = b[0] > T[2] + h || b[2] < T[0] - h, m = h * (far ? .1 : .5), y = CY(b); if (y < T[1] - m || y > T[3] + m) continue; if (!row.has(q)) { add(q); g2 = go = true; } if (b[2] > z || b[0] < a) { a = Math.min(a, b[0]); z = Math.max(z, b[2]); g2 = true; } } }
      }
    } }; collect();
    if (n && row.size) { // Σ、Π、lim の上下
      const out = side1.filter(q => (CY(q.b) > yc + h * .45 || CY(q.b) < yc - h * .45) && H(q.b) < h * 1.05 && CY(q.b) < yc + h * 2.4 && CY(q.b) > yc - h * 2.4 && q.b[2] > cur - h && q.b[0] < Math.max(...[...row].map(r => r.b[2])) + h);
      if (out.some(q => !row.has(q))) {
        const rs = p.els.filter(e => [...row].some(q => q.e === e)), A = rs.length < 60 ? Hand.symbols(n, rs.map(pts), true, 1)[0]?.list || [] : [], big = q => /^\\(Sigma|Pi)$/.test(q.c) || q.alt.some(a => /^\\(Sigma|Pi)$/.test(a[0]) && a[1] > -4.5), G = []; for (const q of out.sort((a, b) => a.b[0] - b.b[0])) { const lo = CY(q.b) > yc, g = G.find(g => g.lo === lo && q.b[0] < g.b[2] + h * .6 && Math.min(q.b[3], g.b[3]) - Math.max(q.b[1], g.b[1]) > -h * .35); if (g) { g.L.push(q); g.b = uni([g.b, q.b]); } else G.push({ lo, L: [q], b: q.b }); }
        const both = a => [true, false].every(lo => G.some(g => g.lo === lo && Math.abs(CX(g.b) - CX(a.b)) < W(a.b) * .7)) && H(a.b) > h * .8; const lm = a => a.c === 'm' || a.alt.slice(0, 5).some(q => q[0] === 'm' && q[1] > -4) || W(a.b) > H(a.b) * 1.2 && a.k.length === 1 && a.c !== '-'; for (const g of G) { if (W(g.b) > h * 4.5) continue; let ok = A.some(a => Math.min(a.b[2], g.b[2]) - Math.max(a.b[0], g.b[0]) > Math.min(W(a.b), W(g.b)) * .3 && (g.lo ? g.b[1] - a.b[3] : a.b[1] - g.b[3]) < h * .8 && (big(a) || both(a))); if (!ok && g.lo && g.L.length > 2 && g.L.length < 14 && !all.some(q => q.op === '=' && Math.abs(CY(q.b) - CY(g.b)) < h * .8 && q.b[0] > g.b[0]) && A.some(a => lm(a) && Math.min(a.b[2], g.b[2]) - Math.max(a.b[0], g.b[0]) > 0)) { const s = p.els.filter(e => g.L.some(q => q.e === e)).map(pts); ok = Hand.symbols(n, s, true, 1)[0]?.list.some(q => q.c === '\\rightarrow' || W(q.b) > H(q.b) * 1.1 && q.alt.slice(0, 4).some(a => a[0] === '\\rightarrow')); } if (ok) g.L.forEach(add); }
        collect();
      }
    }
    const L = p.els.filter(e => [...row].some(q => q.e === e)); return { els: L, h, b: L.length ? uni(L.map(bx)) : null };
  }

  /* ---- 計算 ---- */
  const sid = els => els.map(e => e.id).join();
  /* 数式キーボードで直した式(fx.ed)があれば、読み取りの代わりに使う。手書きが変わったら使わない */
  function readCalc(n, els, env, fx, o = {}) { if (fx?.ed && fx.src === sid(els)) { const base = keep('E' + fx.src, () => Hand.read(n, els.map(pts), { calc: true })), row = JSON.parse(JSON.stringify(fx.ed)), r = { row, tex: Algebra.rowTex(row), score: 0, tot: 0, calc: true, list: base?.list || [], ed: 1 }, ok = o.ok || ((q, st) => Algebra.solve(q, env, true, st)); try { r.val = ok(row, false); } catch (e) { r.err = e; } return r; } if (fx?.ed) fx = null; const s = els.map(pts), m = new Map(s.map((q, i) => [q, els[i].id])), fix = fx && Object.keys(fx).length ? g => fx[g.map(q => m.get(q)).join()] : null; return Hand.read(n, s, { calc: true, vars: new Set([...Object.keys(env).map(c => Algebra.GREEK[c] || c), ...o.vars || []]), fix, ok: o.ok || ((row, st) => { if (/(^|[^\\a-zA-Z0-9])[l1|]\s*i\s*[mn](?![a-z])/.test(Algebra.rowTex(row))) throw Error('lim の下を読めません'); return Algebra.solve(row, env, true, st); }) }); }
  const letters = r => { const s = new Set(); (function go(r) { for (const n of r.L) { if (n.t === 'id' && /^[a-zA-Z]$/.test(n.c)) s.add(n.c); else if (n.t === 'id' && Algebra.TOG[n.c] && n.c !== '\\pi') s.add(Algebra.TOG[n.c]); for (const k of ['a', 'b', 'k', 'lo', 'hi']) if (n[k] && n[k].L) go(n[k]); if (n.rows) n.rows.flat().forEach(go); } })(r); return s; };
  /* 左辺が決まりを表す形か: 文字 1 つ、f(x)、a に添え字、dy/dx など。答えは書かない */
  const isL = n => n && n.t === 'id' && (/^[a-zA-Z]$/.test(n.c) || Algebra.TOG[n.c]), nameOf = n => Algebra.TOG[n.c] || n.c;
  const fdef = r => { const [a, b, c, d] = r.L; return r.L.length === 4 && isL(a) && b.c === '(' && isL(c) && d.c === ')' ? { f: nameOf(a), x: nameOf(c) } : null; }, defn = r => { const L = r.L, z = L[0]; return L.length === 1 && isL(z) || !!fdef(r) || L.length === 2 && isL(z) && (L[1].t === 'sub' || L[1].t === 'prime') || L.length === 1 && z.t === 'frac' && [z.a, z.b].every(q => q.L.length === 2 && /^(d|\\partial)$/.test(q.L[0].c || '')); };
  const memo = new Map(), keep = (k, f) => { if (memo.has(k)) return memo.get(k); const v = f(); if (memo.size > 200) memo.delete(memo.keys().next().value); memo.set(k, v); return v; };
  function envOf(p, n, all, skip, want) { // 「x = 5」「f(x) = x²」と書いてある所から、文字の値を集める。同じ文字がいくつもあるときは、すぐ上に書いたもの
    const env = {}, y0 = skip ? CY(skip.b) : 1e9, Q = all.filter(q => q !== skip && q.op === '=').sort((a, b) => { const d = q => { const v = y0 - CY(q.b); return v > -W(q.b) ? v : 1e6 - v; }; return d(b) - d(a); });
    for (const q of Q) { const l = side(p, q, -1, all); if (!l.els.length || l.els.length > 9) continue; const a = keep('L' + sid(l.els), () => Hand.read(n, l.els.map(pts), { calc: true })); if (!a) continue; const f = fdef(a.row), one = a.row.L.length === 1 && isL(a.row.L[0]) && nameOf(a.row.L[0]), k = f ? f.f : one; if (!k || want && !want.has(k)) continue; const r = side(p, q, 1, all, n); if (!r.els.length) continue; const v = keep('R' + sid(r.els) + '|' + Object.keys(env).join(), () => readCalc(n, r.els, env)); if (!v || !v.val || v.score < -2.2) continue; if (f) env[k] = { fn: f.x, v: v.val.v }; else if (!Algebra.vars(v.val.v).size) env[k] = v.val.v; } return env;
  }

  /* ---- 答えの部品 ---- 文字で書ける答えは文字、√ の中の分数や行列などは数式の素材にする。どちらも手書き風の書体 */
  const SZ = 1.2, text = a => (a.ap ? '≒ ' : '') + a.s, texOf = a => (a.ap ? '\\fallingdotseq ' : '') + a.t, isF = e => e.t === 'h', plainOk = a => a.s != null && a.s !== '' && !(a.t && a.s.includes('⁄')) // 分数は、数字を小さくしないで数式として組む
    , cdOf = p => p.els.filter(e => e.hw), same = (e, a) => isF(e) ? e.o.s === texOf(a) : plainOk(a) && e.s === text(a);
  const tw = (el, s = el.s) => { const cv = tw.c ||= document.createElement('canvas').getContext('2d'); cv.font = `400 ${el.fs}px ${Ink.fam(el.ff)[2]}`; return Frac.width(cv, s); };
  const nat = e => (e.o.sz || 1) * Fml.F0, base = e => Tex.layout(e.o.s, e.o.ff).base - .27, scl = e => Math.hypot(e.q[2] - e.q[0], e.q[3] - e.q[1]) / Mat.size(e)[0], fsOf = e => isF(e) ? nat(e) * scl(e) : e.fs, xOf = e => isF(e) ? Math.min(e.q[0], e.q[6]) : e.x, wOf = e => isF(e) ? W(Ink.box(e)) : e.w, yOf = e => isF(e) ? e.q[1] + (3 + base(e) * nat(e)) * scl(e) : CY(Ink.box(e)); // yOf: 分数の横線の高さ
  function at(e, x, y) { if (!isF(e)) { const n = { ...e, x }; return { ...n, y: n.y + y - CY(Ink.box(n)) }; } const dx = x - xOf(e), dy = y - yOf(e); return { ...e, q: e.q.map((v, i) => v + (i % 2 ? dy : dx)) }; } // 箱の計算は使い回されるので、動かすときは新しい部品にする
  const quad = o => { const [w, h] = Mat.size({ k: 'fml', o }); return [0, 0, w, 0, w, h, 0, h]; }, hwOf = (e, o) => ({ ...e, hw: { ...e.hw, ...o } });
  function sized(e, fs) { const x = xOf(e), y = yOf(e); if (isF(e)) { const o = { ...e.o, sz: Math.round(fs / Fml.F0 * 1000) / 1000 }; return at({ ...e, o, q: quad(o) }, x, y); } const n = { ...e, fs: Math.round(fs * 10) / 10 }; return at({ ...n, w: Math.ceil(tw(n) * 1.04 + 4) }, x, y); }
  function make(eq, a, h, c, src, extra) {
    const fs = Math.max(12, Math.min(120, h * SZ)), ff = O().ff, hw = { e: eq.ids, src, ...extra }, x = eq.b[2] + h * .28, y = CY(eq.b); Ink.fontCss(ff);
    if (plainOk(a)) return at(sized({ id: Ink.uid(), ts: Date.now(), t: 't', x: 0, y: 0, w: 10, fs, c, b: false, ff, s: text(a), nw: 1, hw }, fs), x, y);
    const o = { s: texOf(a), sh: 'f', sz: Math.round(fs / Fml.F0 * 1000) / 1000, fc: c, ff }, m = Mat.make('fml', o); return at({ ...m, id: Ink.uid(), ts: Date.now(), q: quad(m.o), hw }, x, y);
  }
  /* 答えがページからはみ出さないように字を小さくする(筆算と、式と離れた所に動かした答えに使う) */
  function fit(p, el) {
    const M = 10, fs0 = el.hw?.fs || fsOf(el), R = p.w - M; let n = sized(el, fs0), t = wOf(n), room = R - xOf(n); if (t <= room) return low(p, n);
    const k = room / t; if (k >= .55 && fs0 * k >= 13 || k >= .8) return low(p, hwOf(sized(n, fs0 * k * .985), { fs: fs0 }));
    n = sized(n, Math.max(9, Math.min(fs0, fs0 * (p.w - M * 2) / t * .985))); t = wOf(n); return low(p, hwOf(at(n, Math.max(M, R - t), yOf(n)), { fs: fs0 }));
  }
  const low = (p, n) => { const b = Ink.box(n), d = b[3] > p.h - 4 ? p.h - 4 - b[3] : b[1] < 2 ? 2 - b[1] : 0; return d ? at(n, xOf(n), yOf(n) + d) : n; };
  /* 式と答えを 1 行に収める。はみ出すときは、書いた式ごと左へずらす。左にも余りがなければ、式と答えを同じ割合で小さくする。
     返すのは、動かした後のページの全部の要素と、答え */
  function settle(p, el, me, L) {
    const M = 12, R = p.w - M, fs0 = el.hw?.fs || fsOf(el), n = sized(el, fs0), t = wOf(n) + 4, yc = CY(me.b), put = (els, a) => ({ el: a, els: els.some(e => e.id === a.id) ? els.map(e => e.id === a.id ? a : e) : [...els, a] });
    const nx = xOf(n); if (nx + t <= R) { const a = low(p, n); return put(p.els, a); } if (Math.abs(yOf(n) - yc) > fs0 * 1.2 || xOf(n) < me.b[0]) return put(p.els, fit(p, el));
    const h = Math.max(L.h, W(me.b) * .8), G = new Set([...L.els.map(e => e.id), ...me.ids]); let b = uni([me.b, L.b]); const T = Math.min(b[1], yc - h * .5), B = Math.max(b[3], yc + h * .5), row = e => { const q = Ink.box(e); return Math.min(q[3], B) - Math.max(q[1], T) > Math.min(q[3] - q[1], B - T) * .5; };
    for (let go = true; go;) { go = false; for (const e of p.els) { if (G.has(e.id) || e.id === el.id || !(ink(e) || e.hw) || !row(e)) continue; const q = Ink.box(e); if (q[2] > b[0] - h * 2.5 && q[0] < b[2] && q[0] < me.b[2]) { G.add(e.id); b = uni([b, q]); go = true; } } } // 同じ行に続けて書いた字は一緒に動かす
    let stop = Math.min(M, b[0]); for (const e of p.els) { if (G.has(e.id) || e.id === el.id || e.k === 'hl' || !row(e)) continue; const q = Ink.box(e); if (q[2] <= b[0] + 2) stop = Math.max(stop, q[2] + h * .4); }
    const dx = Math.max(0, Math.min(nx + t - R, b[0] - stop)), left = b[0] - dx, k = Math.min(1, (R - left) / (nx + t - b[0])); if (k < .3) return put(p.els, fit(p, el));
    const m = [k, 0, 0, k, left - b[0] * k, yc * (1 - k)], a = low(p, hwOf(at(k < 1 ? sized(n, fs0 * k * .99) : n, left + (nx - b[0]) * k, yc + (yOf(n) - yc) * k), k < 1 ? { fs: fs0 * k } : {}));
    return put(p.els.map(e => G.has(e.id) ? Ink.xform(e, m) : e), a);
  }
  const fxs = new Map(), info = new Map(); // fxs: 「=」ごとの、本人が直した読み方
  async function calc(p, eq, old, o = {}) { // o.quiet: 書き直しへの追従、o.fx: 直した読み方、o.force: 同じ式でも計算し直す
    let n; try { n = await net(); } catch { return fail(); } if (!p.els.some(e => e.id === eq.ids[0])) return; const all = eqs(p, n), me = all.find(q => q.ids.join() === eq.ids.join()) || eq, L = side(p, me, -1, all, n); if (!L.els.length || L.els.length > 90) return old && drop(p, old);
    const fx = o.fx || old?.hw.fx || fxs.get(me.ids.join()), had = fx && (fx.ed ? fx.src === sid(L.els) : Object.keys(fx).length); if (o.fx) fxs.set(me.ids.join(), fx); let r = readCalc(n, L.els, {}, fx); if (!r) return; const I = () => ({ r, A: r.val?.list || [], eq: me, L, fx }); last = I();
    const V = r.val ? new Set([...Algebra.vars(r.val.v), ...letters(r.row)]) : letters(r.row); let env = {}, raw = null, subs = null; if (V.size && !defn(r.row)) { env = envOf(p, n, all, me, V); if (Object.keys(env).length) { const z = readCalc(n, L.els, env, fx); if (z?.val) { if (Algebra.vars(z.val.v).size) subs = z.val; else { raw = r.val; r = z; } } } }
    if (!r.val) { const bad = !r.ed && /読め|残って|できません$/.test(r.err?.message || ''); if (old) drop(p, old); if (!o.quiet && r.err && (r.ed || r.list.length > 2) && (had || r.score > (bad ? -1.5 : -2))) pill(p, me.b, [h('span', {}, bad ? '式を読み取れませんでした' : r.ed && holes(r.row) ? '式に空いている所があります' : r.err.message)], { fix: I(), ms: 20000 }); return; }
    if (!had && (r.score < -2.2 || r.list.length < 2 && !Object.keys(env).length)) return old && drop(p, old); let A = r.val.list; if (!A.length) return;
    if (raw && Object.keys(env).some(k => V.has(k)) && Algebra.vars(raw.v).size) { const q = raw.list.find(a => a.k !== 'x') || raw.list[0]; if (q && !raw.list.idle && !A.some(a => a.t === q.t)) A = [...A, { ...q, k: 'L' }]; } if (subs && !A.some(a => a.t === subs.list[0].t)) A = Object.assign([...A, { ...subs.list[0], k: 'S' }], { idle: A.idle }); r.val.list = A; // 値の分からない文字が残るときは、文字のまま答える
    if (A.idle || defn(r.row)) { if (old) return hold(p, old); const M = defn(r.row) ? [] : A.filter(a => a.k !== 'x'); info.set('=' + me.ids.join(), I()); if (!o.quiet && !defn(r.row) && (M.length || had || r.list.length > 2)) idle(p, me, L, M, I()); return; } // これ以上は計算できない式
    const a = A.find(a => a.k === old?.hw.k) || A[0], src = sid(L.els), c = me.els ? me.els[1].c : old?.c || 'ink';
    if (old) { if (!o.force && same(old, a) && old.hw.src === src) { info.set(old.id, I()); return; } const el = make(me, a, (old.hw.fs || fsOf(old)) / SZ, isF(old) ? old.o.fc : old.c, src, { k: old.hw.k, fx }), wait = old.s === '?', z = settle(p, { ...at(el, wait ? me.b[2] + L.h * .28 : xOf(old), wait ? CY(me.b) : yOf(old)), id: old.id, ts: old.ts }, me, L), nw = z.el, mv = z.els.filter((e, i) => e !== p.els[i]), was = Ink.boxAll([old, ...p.els.filter(e => mv.some(q => q.id === e.id))]); p.els = z.els; X.refresh(p, Ink.join(was, Ink.boxAll(mv))); X.touch(p); info.set(nw.id, I()); return nw; }
    return put(p, me, L, a, c, { fx }, I());
  }
  let last = null;
  /* 答えの字の大きさは、読み取った数字や文字の高さに合わせる(かっこや ∫ の高さでは決めない) */
  function sizeOf(r, h) { const A = [], B = []; for (const q of r?.list || []) { if (/^[0-9A-Zbdfhkltyβθλ]$|theta|beta|lambda/.test(q.c)) A.push(H(q.b)); else if (/^[a-z]$|pi|alpha/.test(q.c)) B.push(H(q.b) * 1.3); } const V = (A.length ? A : B).sort((a, b) => a - b); return V.length ? Math.max(h * .55, Math.min(h * 1.15, V[Math.floor(V.length * .7)])) : h; }
  function put(p, me, L, a, c, extra, I) { let el = make(me, a, sizeOf(I.r, L.h), c, sid(L.els), extra); el = lay1(p, el, me, L); info.set(el.id, I); ansPill(p, el); return el; }
  const lay1 = (p, el, me, L) => { const z = settle(p, el, me, L), was = p.els, mv = z.els.filter((e, i) => e !== was[i]); X.setEls(p, z.els, Ink.boxAll([...mv, ...was.filter(e => mv.some(q => q.id === e.id))])); return z.el; }; // 式の移動と答えは、1 回の「元に戻す」で戻る
  function hold(p, el) { if (el.s === '?') return; const n = { ...at(sized({ id: el.id, ts: el.ts, t: 't', x: 0, y: 0, w: 10, fs: fsOf(el), c: isF(el) ? el.o.fc : el.c, b: false, ff: O().ff, s: '?', nw: 1, hw: { ...el.hw, src: '' } }, fsOf(el)), xOf(el), yOf(el)) }; p.els = p.els.map(e => e.id === el.id ? n : e); X.refresh(p, Ink.boxAll([el, n])); X.touch(p); } // 文字の値を書き直している間は、答えの場所を残しておく
  function drop(p, el) { p.els = p.els.filter(e => e.id !== el.id); X.refresh(p, Ink.box(el)); X.touch(p); hide(); }
  /* 筆算: 横線を引いたら、その上の 2 段以上の数をたす、ひく、かける */
  async function column(p, el) {
    const b = bx(el), w = W(b); if (!bar(b) || H(b) > w * .15 || w < 40) return; const E = p.els.filter(e => ink(e) && e !== el).map(e => ({ e, b: bx(e) })).filter(q => q.b[2] > b[0] - w * .15 && q.b[0] < b[2] + w * .15 && CY(q.b) < CY(b) && W(q.b) < w); if (E.length < 3) return;
    const hs = E.map(q => H(q.b)).sort((a, b) => a - b), h = hs[Math.floor(hs.length * .7)]; let top = CY(b); const T = []; for (const q of E.sort((a, b) => b.b[3] - a.b[3])) { if (top - q.b[3] > h * 1.3) break; T.push(q.e); top = Math.min(top, q.b[1]); } const els = p.els.filter(e => T.includes(e)), R = Hand.lines(els.map(pts)); if (R.length < 2 || R.length > 8) return; let n; try { n = await net(); } catch { return fail(); }
    const rows = R.map(l => { const r = Hand.read(n, l.k.map(i => pts(els[i])), { calc: true }); return r && r.row.L.map(q => q.c); }); if (rows.some(r => !r)) return; const ops = rows.map(r => /^[+\-x]$|\\times/.test(r[0]) ? r.shift().replace('x', '\\times') : ''), last = ops[ops.length - 1]; if (!last || rows.some(r => !/^\d+(\.\d+)?$/.test(r.join('')))) return; if (last === '\\times' && rows.length !== 2) return;
    const N = rows.map(r => r.join('')), row = { t: 'row', L: [] }; N.forEach((s, i) => { if (i) row.L.push({ t: 'op', c: ops[i] || last }); for (const c of s) row.L.push({ t: /\d/.test(c) ? 'num' : 'id', c }); }); let v; try { v = Algebra.solve(row, {}, true); } catch { return; } const a = v.list[0], xr = Math.max(...R.map(l => l.b[2]));
    let t = make({ ids: [el.id], b: [0, 0, 0, 0] }, a, h, el.c, sid(els), { col: 1 }); const tb = Ink.box(t); t = fit(p, at(t, Math.max(8, xr - wOf(t)), yOf(t) + b[3] + h * .3 - tb[1])); X.add(p, t); info.set(t.id, { A: v.list }); ansPill(p, t);
  }
  /* 変わったときの計算し直し */
  let ct = 0; const dirty = new Set(); function changed(p) { if (!p.els.some(e => e.hw)) return; dirty.add(p); clearTimeout(ct); ct = setTimeout(async () => { const D = [...dirty]; dirty.clear(); for (const p of D) for (const r of cdOf(p)) { if (!p.els.includes(r)) continue; const es = r.hw.e.map(i => p.els.find(e => e.id === i)); if (es.some(e => !e)) { drop(p, r); continue; } if (r.hw.col) { const n = r.hw.src.split(','); if (n.some(i => !p.els.find(e => e.id === i))) { drop(p, r); if (O().calc) column(p, es[0]); } continue; } const q = pairOf(...es); if (q) await calc(p, q, r, { quiet: true }); } }, 260); }

  /* ---- 答えの下に出す小さな帯 ---- */
  let box = null, bt = 0, mark = null; function hide() { clearTimeout(bt); box?.remove(); box = null; mark?.forEach(m => m.remove()); mark = null; }
  const fg = () => getComputedStyle(document.body).color, fx1 = (t, f = 17) => { try { return Fml.face(t, f, fg()); } catch { return h('span', {}, t); } };
  function pill(p, b, kids, o = {}) {
    hide(); const i = Ed.P.indexOf(p); if (i < 0) return; const [x, y] = Ed.toScr(i, (b[0] + b[2]) / 2, b[3]), st = $('#stage'); if (o.fix) kids.push(btn('式を直す', () => edit(p, o.fix, o.old), 'main')); { const q = kids.find(k => k.className === 'ql'), z = kids.find(k => /^式を直す$/.test(k.textContent)); if (q && z) { q.onclick = () => z.click(); q.style.cursor = 'pointer'; kids.splice(kids.indexOf(z), 1); kids.splice(kids.indexOf(q) + 1, 0, z); } } // 式を押しても直せる kids.push(h('button', { type: 'button', className: 'btn', 'aria-label': '閉じる', onclick: hide }, '×'));
    box = h('div', { className: 'hwp', role: 'toolbar', 'aria-label': '読み取った結果', onpointerdown: e => e.stopPropagation() }, kids); st.append(box); const r = box.getBoundingClientRect(), [SW, SH] = Ed.size; box.style.left = Math.max(6, Math.min(SW - r.width - 6, x - r.width / 2)) + 'px'; box.style.top = Math.max(6, Math.min(SH - r.height - 6, y + 14)) + 'px'; bt = setTimeout(() => { if (!document.querySelector('.pop')) hide(); }, o.ms || 9000);
  }
  const nm = a => a.k === 'L' ? '文字のまま' : a.k === 'S' ? '分かる値を入れる' : a.k === 'x' && /\\frac/.test(a.t) ? '分数' : a.k === 'x' && a.t.includes('\\sqrt') ? '√のまま' : a.k === 'x' && a.t.includes('\\pi') ? 'πのまま' : a.k === 'x' && Object.keys(Algebra.KIND).length && /[a-z]/i.test(a.t) ? 'まとめた形' : Algebra.KIND[a.k] || 'そのまま';
  const seen = r => h('span', { className: 'ql' }, fx1(Algebra.rowTex(r.row) + '='));
  function ansPill(p, el) {
    const I = info.get(el.id); if (!I) return; const kids = [], cur = p.els.find(e => e.id === el.id) || el; if (I.r) kids.push(seen(I.r));
    if (I.A.length > 1) for (const a of I.A) kids.push(h('button', { type: 'button', className: 'btn', 'aria-pressed': String(same(cur, a)), onclick: () => {
      const e = p.els.find(x => x.id === cur.id); if (!e) return; const nw = make({ ids: e.hw.e, b: [0, 0, 0, 0] }, a, (e.hw.fs || fsOf(e)) / SZ, isF(e) ? e.o.fc : e.c, e.hw.src, { ...e.hw, k: a.k }), q = { ...at(nw, xOf(e), yOf(e)), id: e.id, ts: e.ts }, all = eqs(p), me = !e.hw.col && all.find(x => x.ids.join() === e.hw.e.join()), L = me && side(p, me, -1, all, now), z = L?.els.length ? lay1(p, q, me, L) : (() => { const n = fit(p, q); X.setEls(p, p.els.map(x => x.id === e.id ? n : x), Ink.boxAll([e, n])); return n; })(); if (z) ansPill(p, z);
    } }, nm(a)));
    if (I.r) kids.push(btn('式を直す', () => edit(p, I, cur), 'main')); kids.push(btn('答えを消す', () => { X.setEls(p, p.els.filter(e => e.id !== el.id), Ink.box(cur)); hide(); }, 'red')); pill(p, Ink.box(cur), kids);
  }
  function idle(p, me, L, M, I) { pill(p, uni([L.b, me.b]), [seen(I.r), M.length ? null : h('span', {}, 'これ以上はまとめられません'), ...M.map(a => btn(nm(a), () => { hide(); if (p.els.some(e => e.id === me.ids[0])) put(p, me, L, a, me.els[1].c, { k: a.k, fx: I.fx }, I); }))].filter(Boolean), { fix: I }); }

  /* ---- 式を直す ---- 数式キーボード(mathed.js)で、読み取った式をそのまま書きかえる。似た字の候補から選んだ字の形は端末の中に覚えて、次から使う */
  function teach(c, els) { // 0〜100 の目盛りに縮めて覚える
    const s = els.map(pts), [a, b, x, y] = Hand.bbox(s), k = 100 / Math.max(x - a, y - b, 1), o = O(); const q = { c, s: s.map(q => { const n = q.length / 2, d = Math.max(1, n / 28), r = []; for (let i = 0; i < n - 1; i += d) { const j = Math.floor(i) * 2; r.push(Math.round((q[j] - a) * k), Math.round((q[j + 1] - b) * k)); } r.push(Math.round((q[n * 2 - 2] - a) * k), Math.round((q[n * 2 - 1] - b) * k)); return r; }) };
    S.hw.my = [...(o.my || []), q].slice(-60); Ed.saveSet(); Hand.learn(S.hw.my); memo.clear();
  }
  const kb = async () => { try { await script('mathed.js'); } catch { toast('数式キーボードを読み込めませんでした。通信を確かめて、もう一度押してください'); throw 0; } return MathEd; };
  const holes = r => r.L.some(n => ['a', 'b', 'k', 'lo', 'hi'].some(k => n[k]?.L && (!n[k].L.length || holes(n[k]))) || n.rows?.some(q => q.some(c => !c.L.length || holes(c))));
  function preview(row, env) { // キーボードの中に出す答え
    if (!row.L.length) return { note: '' }; if (holes(row)) return { note: '□ の中を書くと、ここに答えが出ます' }; if (row.L.some(n => n.t === 'op' && REL.has(n.c))) return { note: '「完了」を押すと、解き方を選べます' };
    try { let v = Algebra.solve(row, {}, true, false); const V = Algebra.vars(v.v); if (V.size && Object.keys(env).some(k => V.has(k))) { const z = Algebra.solve(row, env, true, false); if (!Algebra.vars(z.v).size) v = z; } return v.list.idle ? { note: 'これ以上はまとめられません' } : { tex: texOf(v.list[0]) }; } catch (e) { return { note: /[ぁ-ん]/.test(e.message || '') && !/読め|残って/.test(e.message) ? e.message : 'つづきを書くと、ここに答えが出ます' }; }
  }
  const markAll = (p, L) => k => { mark?.forEach(m => m.remove()); mark = null; if (!k) return; const E = k.map(i => L[i]).filter(Boolean), i = Ed.P.indexOf(p); if (!E.length || i < 0) return; const b = uni(E.map(bx)), A = Ed.toScr(i, b[0], b[1]), B = Ed.toScr(i, b[2], b[3]); const m = h('i', { className: 'hwm', style: { left: A[0] - 5 + 'px', top: A[1] - 5 + 'px', width: B[0] - A[0] + 10 + 'px', height: B[1] - A[1] + 10 + 'px' } }); $('#stage').append(m); mark = [m]; };
  async function edit(p, I, el) {
    clearTimeout(bt); let n, M; try { n = await net(); M = await kb(); } catch { return; } const src = sid(I.L.els), env = envOf(p, n, eqs(p, n), I.eq), b = uni([I.L.b, I.eq.b]), i = Ed.P.indexOf(p); hide();
    M.open({ row: I.r.row, read: !I.r.ed, calc: row => preview(row, env), mark: markAll(p, I.L.els), shown: H => Ed.above(i, b[1], b[3], H), pick: (c, k) => { if (n.ix.has(c)) teach(c, k.map(i => I.L.els[i]).filter(Boolean)); },
      altName: innerWidth < 600 ? '数式にする' : '手書きを数式に置きかえる', alt: row => { const v = preview(row, env), t = M.tex(row); replace(p, [...I.L.els, ...(I.eq.els || p.els.filter(e => I.eq.ids.includes(e.id)))], { s: t + '=' + (v.tex || ''), ...(v.tex ? { ed: t + '=' } : {}) }, sizeOf(I.r, I.L.h) * SZ, b, el); },
      cancel: () => { const z = el && p.els.find(e => e.id === el.id); if (z) ansPill(p, z); },
      done: async row => { if (!row.L.length) return; if (row.L.some(n => n.t === 'op' && REL.has(n.c))) return offer(p, { b, h: I.L.h, c: I.L.els[0].c, ids: I.eq.ids, rows: [{ row, els: I.L.els }] }); const fx = { ed: row, src }, cur = el && p.els.find(e => e.id === el.id), was = p.els; fxs.set(I.eq.ids.join(), fx); const z = await calc(p, I.eq, cur, { fx, force: true }); if (cur && p.els !== was) { const now = p.els; p.els = was; X.setEls(p, now, Ink.boxAll([cur, ...(z ? [z] : [])])); } if (z) ansPill(p, z); } });
  }
  /* 手書きの式を消して、同じ場所に数式を置く */
  function replace(p, L, o0, fs, b, el) {
    const o = { sh: 'f', sz: Math.round(fs / Fml.F0 * 1000) / 1000, fc: L[0].c, ...o0 }, m = Mat.make('fml', o), e0 = { ...m, id: Ink.uid(), ts: Date.now(), q: quad(m.o) }, w = wOf(e0), e = w > p.w - 20 ? sized(e0, fs * (p.w - 20) / w) : e0, z = low(p, at(e, Math.max(6, Math.min(b[0], p.w - wOf(e) - 6)), yOf(e) + CY(b) - CY(Ink.box(e))));
    X.setEls(p, [...p.els.filter(q => !L.some(l => l.id === q.id) && q.id !== el?.id), z], Ink.boxAll([...L, z, ...(el ? [el] : [])])); return z;
  }
  /* ---- 方程式、不等式、関数の式 ---- rows: 式の並び({row} は直したあと、{l, r, op, L, R} は読み取ったまま) */
  const REL = new Set(['=', '<', '>', '\\le', '\\ge']), Rw = L => ({ t: 'row', L });
  function offer(p, G) {
    const full = z => z.row || Rw([...z.l.L, { t: 'op', c: z.op }, ...z.r.L]), P = G.rows.map(z => { const L = full(z).L, k = L.findIndex(n => n.t === 'op' && REL.has(n.c)); return k < 0 ? null : { l: Rw(L.slice(0, k)), r: Rw(L.slice(k + 1)), op: L[k].c }; }), many = G.rows.length > 1, kids = [], tx = z => Algebra.rowTex(full(z)).replace(/\\(le|ge)(?![a-z])/g, '\\$1qq '); let s = null, msg = '';
    kids.push(h('span', { className: 'ql' }, fx1(many ? `\\begin{cases}${G.rows.map(tx).join('\\\\')}\\end{cases}` : tx(G.rows[0]))));
    const g = !many && P[0] && graphOf(P[0]); if (g) kids.push(btn('グラフをかく', () => { hide(); Ed.insert({ t: 'h', s: 'graph', dim: 2, g: { x0: -6, x1: 6, y0: -6, y1: 6, xn: 'x', yn: 'y', grid: true, num: true, arrow: true, ox: true }, fs: [{ f: g, c: '#1f3fd1' }], pr: {}, c: 'ink', w: 2.6 }, 340, 340); }, 'main'));
    else { try { const V = P.map(q => q && Algebra.sub(Algebra.evalRow(q.l, {}, true), Algebra.evalRow(q.r, {}, true))); s = P.some(q => !q) ? null : many ? Algebra.system(V) : Algebra.equation(Algebra.evalRow(P[0].l, {}, true), Algebra.evalRow(P[0].r, {}, true), P[0].op); } catch (e) { msg = e.message; } if (s && (s.t || s.s)) kids.push(btn(many ? '連立方程式を解く' : P[0].op === '=' ? '解を書く' : '範囲を書く', () => { hide(); const a = { t: s.t, s: s.s || null, k: 'x' }, o = make({ ids: G.ids, b: [0, 0, 0, 0] }, a, G.h, G.c, '', {}), t = Ink.box(o), z = fit(p, at(o, Math.max(8, G.b[0]), yOf(o) + G.b[3] + G.h * .5 - t[1])); X.add(p, { ...z, hw: undefined }); if (s.note) toast(s.note); }, 'main')); else kids.push(h('span', {}, msg || 'この式は解けません')); }
    G.rows.forEach((z, i) => kids.push(btn(many ? `${i + 1} つ目を直す` : '式を直す', async () => {
      let n, M; try { n = await net(); M = await kb(); } catch { return; } hide(); let row = z.row, els = z.els; if (!row) { const a = M.copy(z.l, true), b = M.copy(z.r, true), sh = r => r.L.forEach(n => { if (n.s) n.s = n.s.map(k => k + z.L.els.length); for (const k of ['a', 'b', 'k', 'lo', 'hi']) if (n[k]?.L) sh(n[k]); n.rows?.flat().forEach(sh); }); sh(b); row = Rw([...a.L, { t: 'op', c: z.op }, ...b.L]); els = [...z.L.els, ...z.R.els]; }
      M.open({ row, mark: markAll(p, els), shown: H => Ed.above(Ed.P.indexOf(p), G.b[1], G.b[3], H), pick: (c, k) => { if (n.ix.has(c)) teach(c, k.map(i => els[i]).filter(Boolean)); }, calc: r => preview(r, {}), cancel: () => offer(p, G), done: r => offer(p, { ...G, rows: G.rows.map((q, j) => j === i ? { row: r, els } : q) }) });
    }))); pill(p, G.b, kids, { ms: 14000 });
  }
  function graphOf(q) { // y = … か f(x) = … なら、グラフの式
    if (q.op !== '=') return null; const f = fdef(q.l), y = q.l.L.length === 1 && isL(q.l.L[0]) && nameOf(q.l.L[0]); if (!f && y !== 'y' && y !== 'Y') return null; const v = f ? f.x : 'x'; let r; try { r = Algebra.evalRow(q.r, {}, true); } catch { return null; } const V = Algebra.vars(r); if (V.size !== 1 || !V.has(v)) return null; const g = gstr(q.r).split(v).join('x'); return Graph.read(g).err ? null : g;
  }

  /* ---- 書き終えた式への提案: y=… はグラフ、方程式と不等式は解、続けて書いた 2 つ以上の式は連立方程式 ---- */
  const gstr = r => r.L.map(n => n.t === 'frac' ? `((${gstr(n.a)})/(${gstr(n.b)}))` : n.t === 'sqrt' ? (n.k ? `((${gstr(n.a)})^(1/(${gstr(n.k)})))` : `sqrt(${gstr(n.a)})`) : n.t === 'sup' ? `^(${gstr(n.a)})` : n.t === 'fn' ? n.c + ' ' : ({ '\\times': '*', '\\div': '/', '\\pi': 'pi', '\\theta': 'x' }[n.c] || n.c || '#')).join('');
  const sideVal = (n, els, env, vars) => { const r = readCalc(n, els, env, null, { vars, ok: (row, st) => Algebra.evalRow(row, env, true, st) }); return r && r.val !== undefined && r.score > (r.list.length < 3 ? -3.2 : -1.9) ? r : null; };
  function both(p, n, q, all, env) { // 等式 1 つを、左辺と右辺の値にする
    const L = side(p, q, -1, all, n), R = side(p, q, 1, all, n); if (!L.els.length || !R.els.length || L.els.length + R.els.length > 80) return null; let l = sideVal(n, L.els, env), r = l && sideVal(n, R.els, env, letters(l.row)); if (!r) return null; const vr = letters(r.row); if ([...letters(l.row)].some(c => !vr.has(c)) && vr.size) l = sideVal(n, L.els, env, vr) || l; return { q, L, R, l, r, b: uni([L.b, R.b, q.b]) };
  }
  async function look(p, id) {
    let n; if (!eqs(p).length && !p.els.slice(-12).some(e => ink(e))) return; try { n = await net(); } catch { return; } if (!p.els.some(e => e.id === id)) return; const all = eqs(p, n), done = new Set(cdOf(p).map(e => e.hw.e.join()));
    for (const q of all) {
      if (done.has(q.ids.join())) continue; const R = side(p, q, 1, all, n); if (!R.els.some(e => e.id === id)) continue; const L = side(p, q, -1, all, n); if (!L.els.length) return;
      const lone = Hand.read(n, L.els.map(pts), { calc: true, ok: L.els.length > 5 ? null : row => { if (!defn(row)) throw 0; return 1; } }), D = lone && q.op === '=' && defn(lone.row), y = D && lone.row.L.length === 1 && isL(lone.row.L[0]) && nameOf(lone.row.L[0]), f = D && fdef(lone.row);
      if (y || f) { const r = sideVal(n, R.els, {}, ['x']); if (!r) return; const lr = letters(r.row), G = { b: uni([L.b, R.b, q.b]), h: R.h, c: L.els[0].c, ids: q.ids, rows: [{ l: lone.row, r: r.row, op: '=', L, R }] }; if (graphOf({ l: lone.row, r: r.row, op: '=' })) return offer(p, G); if (y && !lr.has(y)) { if (y !== 'y' && y !== 'x' || !lr.size) return; } else if (f) return; } else if (D) return;
      const env = {}, e = both(p, n, q, all, env); if (!e) return; const Ds = [e], vs = new Set([...Algebra.vars(e.l.val), ...Algebra.vars(e.r.val)]); if (!vs.size) return;
      if (q.op === '=' && vs.size > 1 && vs.size < 5) for (let d = e, k = 0; k < 4 && Ds.length < vs.size; k++) { // すぐ上に続く等式
        const up = all.filter(z => z.op === '=' && !Ds.some(w => w.q === z) && !done.has(z.ids.join()) && CY(z.b) < CY(d.q.b) - d.L.h * .5 && CY(z.b) > d.b[1] - e.L.h * 2.4 && z.b[0] < d.b[2] + e.L.h && z.b[2] > d.b[0] - e.L.h).sort((a, b) => CY(b.b) - CY(a.b))[0], w = up && both(p, n, up, all, env); if (!w) break; const v = [...Algebra.vars(w.l.val), ...Algebra.vars(w.r.val)]; if (!v.some(c => vs.has(c))) break; v.forEach(c => vs.add(c)); Ds.unshift(w); d = w;
      }
      let s, many = false; try { if (Ds.length > 1 && Ds.length >= vs.size) { s = Algebra.system(Ds.map(w => Algebra.sub(w.l.val, w.r.val))); many = true; } else s = Algebra.equation(e.l.val, e.r.val, q.op); } catch { return; } if (!s || !(s.t || s.s)) return;
      void many; return offer(p, { b: uni(Ds.map(w => w.b)), h: e.R.h, c: q.els[1].c, ids: q.ids, rows: (Ds.length > 1 && Ds.length >= vs.size ? Ds : [e]).map(w => ({ l: w.l.row, r: w.r.row, op: w.q.op, L: w.L, R: w.R })) });
    }
  }

  /* ---- 囲い選択した手書きを、きれいな数式にする(選んだときだけ) ---- */
  const formable = els => els.length > 1 && els.length <= 90 && els.every(ink);
  async function formula(p, els, done) {
    let n; try { n = await net(); } catch { return fail(); } const L = p.els.filter(e => els.some(q => q.id === e.id)), r = Hand.read(n, L.map(pts), { free: true }); if (!r || !r.tex) return toast('数式として読み取れませんでした'); const b = uni(L.map(bx)), hs = r.list.map(q => H(q.b)).sort((a, b) => a - b), fs = Math.max(12, Math.min(90, hs[Math.floor(hs.length * .75)] * 1.3)), i = Ed.P.indexOf(p); let M; try { M = await kb(); } catch { const z = replace(p, L, { s: r.tex }, fs, b); return done?.(z); }
    M.open({ row: r.row, read: true, always: true, title: '数式にする', calc: null, mark: markAll(p, L), shown: H => Ed.above(i, b[1], b[3], H), pick: (c, k) => { if (n.ix.has(c)) teach(c, k.map(i => L[i]).filter(Boolean)); }, done: row => { if (!row.L.length) return; const z = replace(p, L, fmlOf(M, row), fs, b); done?.(z); } });
  }

  /* 「=」で終わる式なら、答えも付ける。ed は、あとで直すときに開く式 */
  function fmlOf(M, row) { const t = M.tex(row), z = row.L[row.L.length - 1]; if (z?.c !== '=' || row.L.length < 2) return { s: t }; const v = preview(Rw(row.L.slice(0, -1)), {}); return v.tex ? { s: t + v.tex, ed: t } : { s: t }; }
  async function fmlEdit(e, fn, alw) { // 数式の素材を直す。書けない形(文章入りなど)なら false
    let M; try { await net(); M = await kb(); } catch { return false; } const row = e.o.s ? M.fromTex(e.o.ed || e.o.s) : Rw([]); if (!row) return false; const i = Ed.page, b = Ink.box(e), eq = r => r.L.length > 1 && r.L[r.L.length - 1].c === '='; M.open({ row, always: alw, title: e.o.s ? '式を直す' : '式を書く', calc: r => eq(r) ? preview(Rw(r.L.slice(0, -1)), {}) : { note: '最後に「=」を書くと、答えも付きます' }, shown: H => e.id && Ed.above(i, b[1], b[3], H), done: r => { if (!r.L.length) return; const o = { ...e.o, ...fmlOf(M, r) }; if (!eq(r) || o.s === M.tex(r)) delete o.ed; fn(o); } }); return true;
  }

  /* ---- 編集画面からの合図 ---- */
  let lt = 0, wt = 0; function begin() { clearTimeout(lt); clearTimeout(wt); if (box) hide(); }
  function stroke(p, el) {
    const o = O(); if (!ink(el)) return; const b = bx(el);
    { const T = W(b) < 7 && H(b) < 7 && el.p.length < 60 && cdOf(p).find(r => { const a = Ink.box(r); return CX(b) > a[0] && CX(b) < a[2] && CY(b) > a[1] && CY(b) < a[3]; }); if (T) { Ed.undo(); setTimeout(() => showAns(p, T), 30); return; } } // 答えを軽く押したら、答えの形と直し方を出す
    if (o.calc) {
      const hit = cdOf(p).find(r => { const a = Ink.box(r), m = Math.max(H(a) * .2, isF(r) ? 0 : H(a) / 2 - fsOf(r) * .38); return CX(b) < a[2] && CX(b) > a[0] - 4 && CY(b) < a[3] - m && CY(b) > a[1] + m && !r.hw.src.split(',').includes(el.id); }); if (hit && Date.now() - hit.ts < 60000) { p.els = p.els.filter(e => e.id !== hit.id); X.refresh(p, Ink.box(hit)); X.touch(p); }
      { const L = p.els.filter(ink), i = L.indexOf(el), q = bar(b) && [1, 2].map(k => L[i - k] && pairOf(L[i - k], el, L)).find(Boolean); if (q) wt = setTimeout(() => calc(p, q), 320); else if (bar(b) && W(b) > 40) wt = setTimeout(() => column(p, el), 700); if (!q) lt = setTimeout(() => look(p, el.id), 1300); }
      if (now) setTimeout(() => { const L = p.els.slice(-4), k = L.findLastIndex(e => !ink(e) || Math.max(W(bx(e)), H(bx(e))) > 260); Hand.warm(now, L.slice(k + 1).map(pts)); }, 30);
      if (!stroke.pre) { stroke.pre = true; net().catch(() => { stroke.pre = false; }); }
    }
  }
  const save = () => { Ed.saveSet(); X.opts(); };
  function toggles() { // ペンの設定の列に出すボタン
    return [h('button', { type: 'button', className: 'btn hwt', 'aria-label': '「=」を書くと自動で計算する', title: '「=」を書くと自動で計算する', 'aria-pressed': String(!!O().calc), onclick: () => { S.hw.calc = !O().calc; save(); } }, '= 計算')];
  }
  function settings() {
    const o = O(), up = k => v => { S.hw[k] = v; Ed.saveSet(); X.opts(); if (k === 'ff') Fml.hand(v); }, my = o.my?.length || 0, bt = my ? btn(`直して覚えた字(${my} 個)を忘れる`, () => { S.hw.my = []; Ed.saveSet(); Hand.learn([]); memo.clear(); bt.textContent = '忘れました'; bt.disabled = true; }) : null;
    return [toggle('「=」を書いたら計算する', o.calc, up('calc')), h('div', { className: 'mf' }, h('span', {}, '答えの書体'), select('答えの書体', Ink.FONTS.map(([k, l]) => [k, l]), o.ff, up('ff'))), h('p', { className: 'note' }, '分数、累乗、√、sin や log、∫、Σ、lim、行列、ギリシャ文字を読めます。文字の式は、「=」を書くと展開か因数分解をします。読み取りをまちがえたときは、答えを軽く押して「式を直す」を選ぶと、式をそのまま書きかえられます。「もしかして」の字から選ぶと、次からその形を覚えます。'), bt, h('p', { className: 'note' }, '読み取りは、すべてこの端末の中で行います。書いた字を外に送ることはありません。')].filter(Boolean);
  }
  async function showAns(p, e) { if (!info.has(e.id)) { try { await net(); } catch { return fail(); } const es = (e.hw.e || []).map(i => p.els.find(q => q.id === i)), q = !e.hw.col && es.length === 2 && es.every(Boolean) && pairOf(...es); if (!q) return toast('もとの式が見つかりません'); await calc(p, q, e, { quiet: true, force: true }); } const c = p.els.find(q => q.id === e.id); if (c) ansPill(p, c); }
  const answerOf = e => !e.hw.col || info.has(e.id) ? () => showAns(Ed.P[Ed.sel.i], e) : null;
  const tap = (p, x, y) => { const e = cdOf(p).find(r => { const a = Ink.box(r); return x > a[0] && x < a[2] && y > a[1] && y < a[3]; }); if (e) { showAns(p, e); return true; } const q = eqs(p).find(q => x > q.b[0] - 12 && x < q.b[2] + 12 && y > q.b[1] - 14 && y < q.b[3] + 14); if (q) calc(p, q, null, { force: true }); return !!q; }; // 答えか「=」を指で押すと、直し方を出す
  return { begin, stroke, changed, toggles, settings, hide, answerOf, eqs, side, formable, formula, fmlEdit, tap, get on() { return O(); }, get info() { return info; } };
})();
