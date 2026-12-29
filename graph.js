/* graph.js: 数式の読み取り、平面・数直線・空間のグラフ、立体図形。座標は 0〜1 の (u,v) に直してから紙に写す。 */
const Graph = (() => {
  /* ---- 数式 → 関数。eval は使わない。変数は E={x,y,z,t}, 文字定数は E.p ---- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x), sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign }, NAMES = Object.keys(FN).sort((a, b) => b.length - a.length);
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  const norm = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => SUP[c]).join('')).replace(/≦|≤/g, '<=').replace(/≧|≥/g, '>=').normalize('NFKC').replace(/\s+/g, '').toLowerCase()
    .replace(/[×·・⋅]/g, '*').replace(/÷/g, '/').replace(/[−–—ー]/g, '-').replace(/π/g, 'pi').replace(/θ/g, 't').replace(/∛/g, 'cbrt').replace(/√/g, 'sqrt').replace(/[、，]/g, ',');
  const bad = () => { throw new Error('式を読み取れませんでした'); };
  function parse(s) { // → {f, vars:Set}
    let i = 0, bars = 0; const vars = new Set(), eat = c => s[i] === c && (i++, true);
    const num = () => { const n = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!n) return null; i += n[0].length; return +n[0]; };
    function sum() { let a = term(); for (;;) { if (eat('+')) { const l = a, r = term(); a = E => l(E) + r(E); } else if (eat('-')) { const l = a, r = term(); a = E => l(E) - r(E); } else return a; } }
    function term() {
      let a = unary();
      for (;;) {
        if (eat('*')) { const l = a, r = unary(); a = E => l(E) * r(E); } else if (eat('/')) { const l = a, r = unary(); a = E => l(E) / r(E); }
        else if (i < s.length && /[a-z0-9.(|]/.test(s[i]) && !(s[i] === '|' && bars)) { const l = a, r = power(); a = E => l(E) * r(E); } else return a;
      }
    }
    function unary() { if (eat('-')) { const r = unary(); return E => -r(E); } eat('+'); return power(); }
    function power() { const b = atom(); if (eat('^')) { const n = unary(); return E => { const x = b(E), p = n(E); if (x < 0 && p % 1) { const q = 1 / p; if (Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2) return -Math.pow(-x, p); } return Math.pow(x, p); }; } return b; }
    function atom() {
      if (eat('(')) { const k = bars; bars = 0; const r = sum(); bars = k; if (!eat(')')) bad(); return r; }
      if (eat('|')) { bars++; const r = sum(); if (!eat('|')) bad(); bars--; return E => Math.abs(r(E)); }
      const n = num(); if (n !== null) return () => n;
      const lg = /^log(_?)(\d+\.?\d*|_\(|_[a-dkmnpq])/.exec(s.slice(i));
      if (lg) { // log2(x), log_3(x), log_a(x)
        i += 3; if (lg[1]) i++; const b = /[\d.]/.test(s[i]) ? (v => () => v)(num()) : atom(), a = s[i] === '(' ? atom() : power(); return E => Math.log(a(E)) / Math.log(b(E));
      }
      for (const k of NAMES) if (s.startsWith(k, i)) {
        i += k.length; const f0 = FN[k], f = /^(sin|cos|tan|sec|csc|cot)$/.test(k) ? (v, E) => f0(E.deg ? Math.round(v * 1e9) / 1e9 * Math.PI / 180 : v) : f0;  let pw = null; if (eat('^')) pw = s[i] === '-' ? unary() : atom(); // sin^2(x)
        if (k === 'log' && s[i] === '(') { const j = i; i++; const b = sum(); if (eat(',')) { const a = sum(); if (!eat(')')) bad(); return E => Math.log(a(E)) / Math.log(b(E)); } i = j; }
        const a = s[i] === '(' ? atom() : power(); return pw ? E => Math.pow(f(a(E), E), pw(E)) : E => f(a(E), E);
      }
      if (s.startsWith('pi', i)) { i += 2; return () => Math.PI; }
      const c = s[i];
      if (c && 'xyzt'.includes(c)) { i++; vars.add(c); return E => E[c]; }
      if (c === 'e') { i++; return () => Math.E; }
      if (c && 'abcdkmnpqrh'.includes(c)) { i++; vars.add(c); return c === 'r' ? E => Math.hypot(E.x, E.y) : E => E.p && c in E.p ? E.p[c] : 1; }
      bad();
    }
    const f = sum(); if (i < s.length) bad(); return { f, vars };
  }
  const value = s => { const n = norm(String(s)); const { f, vars } = parse(n); if (vars.size) bad(); const v = f({}); if (!isFinite(v)) bad(); return v; };
  const split = (s, seps) => { // かっこの外だけで区切る
    const o = []; let d = 0, k = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') d--; else if (!d) for (const p of seps) if (s.startsWith(p, i)) { o.push(s.slice(k, i), p); i += p.length - 1; k = i + 1; break; } } o.push(s.slice(k)); return o;
  };
  const memo = new Map();
  function read(src) { // 1 行の式の種類を見分ける
    if (memo.has(src)) return memo.get(src); let r; try { r = kind(src); } catch (e) { r = { err: e.message }; } if (memo.size > 400) memo.clear(); memo.set(src, r); return r;
  }
  function kind(src) {
    let s = norm(src), dom = []; const params = new Set(), P = x => { const r = parse(x); for (const v of r.vars) if (!'xyztr'.includes(v)) params.add(v); return r; };
    if (!s) return { empty: 1 };
    s = s.replace(/\{([^}]*)\}/g, (_, c) => { dom.push(c); return ''; });
    const conds = str => { const p = split(str, ['<=', '>=', '<', '>']); if (p.length < 3) bad(); const o = []; for (let i = 0; i + 2 < p.length; i += 2) { const a = P(p[i]), b = P(p[i + 2]), op = p[i + 1]; o.push({ F: op[0] === '<' ? E => b.f(E) - a.f(E) : E => a.f(E) - b.f(E), eq: op.length > 1, vars: new Set([...a.vars, ...b.vars]) }); } return o; };
    const D = dom.flatMap(d => d.split(',').flatMap(conds)), base = { dom: D, params };
    const tup = /^(vec|矢印|→)?\((.*)\)$/.exec(s);
    if (tup) { const p = split(tup[2], [',']).filter((_, i) => i % 2 === 0); if (p.length === 2 || p.length === 3) { const q = p.map(P), t = q.some(r => r.vars.has('t')); if (q.some(r => ['x', 'y', 'z'].some(v => r.vars.has(v)))) bad(); return { ...base, k: tup[1] ? 'vec' : t ? 'param' : 'point', q: q.map(r => r.f), n: p.length }; } }
    if (/[<>]/.test(s)) return { ...base, k: 'ineq', c: conds(s) };
    const e = split(s, ['=']); if (e.length > 3) bad();
    if (e.length === 3) {
      const l = e[0].replace(/^f\(x\)$/, 'y').replace(/^f\(x,y\)$/, 'z'), R = P(e[2]);
      if (l === 'r') return { ...base, k: 'polar', f: R.f };
      if (l === 'z') return { ...base, k: 'z', f: R.f, vars: R.vars };
      if (l === 'y' && !R.vars.has('y')) return { ...base, k: 'y', f: R.f, vars: R.vars }; if (l === 'x' && !R.vars.has('x')) return { ...base, k: 'x', f: R.f, vars: R.vars };
      const L = P(l); return { ...base, k: 'imp', F: E => L.f(E) - R.f(E), vars: new Set([...L.vars, ...R.vars]) };
    }
    const R = P(s); return { ...base, k: R.vars.has('y') ? 'z' : 'y', f: R.f, vars: R.vars };
  }

  /* ---- 平面グラフの形を求める ---- */
  const cache = new WeakMap(), inDom = (r, E) => r.dom.every(d => d.eq ? d.F(E) >= -1e-9 : d.F(E) > 0);
  function trace(fn, a, b, n, span) { // fn(s)→[u,v]|null を折れ線へ。途切れ目と定義域の端をさがす
    const o = []; let cur = [], ps = a, pp = null; const ok = p => p && isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) < 60 && Math.abs(p[1]) < 60;
    const edge = (good, no) => { let g = good; for (let i = 0; i < 26; i++) { const m = (g + no) / 2; if (ok(fn(m))) g = m; else no = m; } return fn(g); };
    for (let i = 0; i <= n; i++) {
      const s = a + (b - a) * i / n, raw = fn(s), p = ok(raw) ? raw : null;
      if (p && pp) { let brk = false; if (Math.hypot(p[0] - pp[0], p[1] - pp[1]) > span) { const m = fn((s + ps) / 2); if (!ok(m) || (m[1] - p[1]) * (m[1] - pp[1]) > .01 || (p[1] - .5) * (pp[1] - .5) < -.2 && Math.abs(p[1] - pp[1]) > 1.2) brk = true; } if (brk) { o.push(cur); cur = [...p]; } else cur.push(...p); }
      else if (p) { cur = []; if (i) { const q = edge(s, ps); if (ok(q)) cur.push(...q); } cur.push(...p); }
      else if (pp) { const q = edge(ps, s); if (ok(q)) cur.push(...q); o.push(cur); cur = []; }
      pp = p; ps = s;
    }
    if (cur.length > 2) o.push(cur); return o.filter(c => c.length > 2);
  }
  function contour(F, N, M) { // F(u,v)=0 の線
    const g = new Float64Array((N + 1) * (M + 1)), W = N + 1, seg = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) g[j * W + i] = F(i / N, j / M) || 1e-12;
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const A = g[j * W + i], B = g[j * W + i + 1], C = g[(j + 1) * W + i + 1], D = g[(j + 1) * W + i]; if (!(isFinite(A) && isFinite(B) && isFinite(C) && isFinite(D))) continue;
      const e = [], h = (a, b, x0, y0, x1, y1, id) => { if ((a > 0) !== (b > 0)) { const t = a / (a - b); e.push([(x0 + (x1 - x0) * t) / N, (y0 + (y1 - y0) * t) / M, id]); } };
      h(A, B, i, j, i + 1, j, 'h' + i + ',' + j); h(B, C, i + 1, j, i + 1, j + 1, 'v' + (i + 1) + ',' + j); h(D, C, i, j + 1, i + 1, j + 1, 'h' + i + ',' + (j + 1)); h(A, D, i, j, i, j + 1, 'v' + i + ',' + j);
      const m = Math.max(Math.abs(A), Math.abs(B), Math.abs(C), Math.abs(D)); if (e.length && Math.abs(F((i + .5) / N, (j + .5) / M)) > m * 3) continue; // 極をまたぐ見かけの符号変化
      if (e.length === 2) seg.push(e); else if (e.length === 4) { seg.push([e[0], e[1]], [e[2], e[3]]); }
    }
    const at = new Map(); seg.forEach((s, k) => s.forEach(p => { if (!at.has(p[2])) at.set(p[2], []); at.get(p[2]).push(k); })); const used = new Uint8Array(seg.length), out = [];
    const walk = (k, p) => { const o = []; for (;;) { used[k] = 1; const s = seg[k], q = s[0][2] === p[2] ? s[1] : s[0]; o.push(q); const nx = at.get(q[2]).find(z => !used[z]); if (nx === undefined) return o; k = nx; p = q; } };
    for (let k = 0; k < seg.length; k++) if (!used[k]) { const s = seg[k], a = walk(k, s[0]), b = at.get(s[0][2]).find(z => !used[z]), r = b === undefined ? [] : walk(b, s[0]); out.push([...r.reverse(), s[0], ...a].flatMap(p => [p[0], p[1]])); }
    return out;
  }
  const fsOf = e => e.fs || (e.f ? [{ f: e.f, c: e.c, w: e.w }] : []);
  function shapes2(e) {
    let r = cache.get(e); if (r) return r; const g = e.g, X = x => (x - g.x0) / (g.x1 - g.x0), Y = y => 1 - (y - g.y0) / (g.y1 - g.y0), IX = u => g.x0 + u * (g.x1 - g.x0), IY = v => g.y1 - v * (g.y1 - g.y0), p = e.pr || {}, E = { x: 0, y: 0, z: 0, t: 0, p, deg: g.deg };
    r = fsOf(e).map(fn => {
      const k = read(fn.f), o = { c: fn.c, w: fn.w || 2.6, d: fn.d, lines: [], fill: [], dots: [], k: k.k }; if (k.err || k.empty) return o;
      const set = (x, y, t) => { E.x = x; E.y = y; E.t = t; return E; };
      if (k.k === 'y') o.lines = trace(u => { const x = IX(u); set(x, 0, x); const y = k.f(E); E.y = y; return inDom(k, E) ? [u, Y(y)] : null; }, 0, 1, 900, .12);
      else if (k.k === 'x') o.lines = trace(v => { const y = IY(v); set(0, y, y); const x = k.f(E); E.x = x; return inDom(k, E) ? [X(x), v] : null; }, 0, 1, 900, .12);
      else if (k.k === 'param' || k.k === 'polar') { const T0 = isFinite(g.t0) ? g.t0 : 0, T1 = isFinite(g.t1) ? g.t1 : Math.PI * 2; o.lines = trace(t => { set(0, 0, t); let x, y; if (k.k === 'polar') { const q = k.f(E); x = q * Math.cos(t); y = q * Math.sin(t); } else { x = k.q[0](E); y = k.q[1](E); } E.x = x; E.y = y; return inDom(k, E) ? [X(x), Y(y)] : null; }, T0, T1, 1400, .3); }
      else if (k.k === 'imp' || k.k === 'z') { const F = k.F || k.f; o.lines = contour((u, v) => { set(IX(u), IY(v), 0); return inDom(k, E) ? F(E) : NaN; }, 170, 170); }
      else if (k.k === 'ineq') {
        const N = 220; for (let j = 0; j < N; j++) { let s = -1; for (let i = 0; i <= N; i++) { set(IX((i + .5) / N), IY((j + .5) / N), 0); const y = i < N && inDom(k, E) && k.c.every(c => c.F(E) >= 0); if (y && s < 0) s = i; if (!y && s >= 0) { o.fill.push(s / N, j / N, i / N, (j + 1) / N); s = -1; } } }
        o.sub = k.c.map(c => ({ d: !c.eq, lines: contour((u, v) => c.F(set(IX(u), IY(v), 0)), 170, 170) }));
      } else if (k.k === 'point' || k.k === 'vec') { const q = k.q.map(f => f(E)); o.dots.push([X(q[0]), Y(q[1]), fn.f]); o.vec = k.k === 'vec'; o.o = [X(0), Y(0)]; }
      return o;
    });
    cache.set(e, r); return r;
  }
  const at = (q, u, v) => [q[0] + (q[2] - q[0]) * u + (q[6] - q[0]) * v, q[1] + (q[3] - q[1]) * u + (q[7] - q[1]) * v];
  const nice = r => { const t = r / 8, m = Math.pow(10, Math.floor(Math.log10(t))); return [1, 2, 5, 10].map(k => k * m).find(k => k >= t * .999); };
  function stepOf(v, span) { let s = 0; try { s = v ? value(v) : 0; } catch { /* 自動にする */ } if (!(s > 0)) s = nice(span); if (span / s > 200) s = nice(span); return s; }
  function label(v, src) { // 目盛りの文字。間隔に π を使ったときは分数の π で書く
    if (src && /pi|π/i.test(src)) { const r = v / Math.PI; for (const d of [1, 2, 3, 4, 6, 8, 12]) { const n = Math.round(r * d); if (Math.abs(n / d - r) < 1e-6) { if (!n) return '0'; const a = Math.abs(n) === 1 ? '' : Math.abs(n); return (n < 0 ? '−' : '') + a + 'π' + (d > 1 ? '/' + d : ''); } } }
    if (src && /\//.test(src) && !/pi|π/i.test(src)) for (const d of [2, 3, 4, 5, 6, 8, 10]) { const n = Math.round(v * d); if (v % 1 && Math.abs(n / d - v) < 1e-9) return (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
    return String(+v.toFixed(6)).replace('-', '−');
  }
  function line(c, pts, w, col, dash, round = true) { // 点列(紙の座標)を線にする
    if (dash) { c.save(); c.setLineDash([w * 3, w * 2.6]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); c.restore(); return; }
    const q = [pts[0], pts[1]]; for (let i = 2; i < pts.length; i += 2) if (i >= pts.length - 2 || Math.hypot(pts[i] - q[q.length - 2], pts[i + 1] - q[q.length - 1]) > .7) q.push(pts[i], pts[i + 1]);
    const P = new Path2D(); Ink.ribbon(P, q, new Array(q.length / 2).fill(w / 2), round); c.fillStyle = col; c.fill(P);
  }
  function head(c, x1, y1, x2, y2, w, col) { const a = Math.atan2(y2 - y1, x2 - x1), s = 7 + w * 2; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x2 - s * Math.cos(a - .45), y2 - s * Math.sin(a - .45)); c.lineTo(x2, y2); c.lineTo(x2 - s * Math.cos(a + .45), y2 - s * Math.sin(a + .45)); c.stroke(); }
  const seg = (c, a, b, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  const mathy = s => /^[a-zA-Z]'?$/.test(s);
  function name(c, s, x, y, fs, al = 'center') { if (!s) return; c.font = mathy(s) ? `italic ${fs * 1.25}px Georgia,"Times New Roman",serif` : `${fs}px ${Ink.FONT}`; c.textAlign = al; c.textBaseline = 'middle'; Frac.draw(c, s, x, y, 1); }

  function draw2(c, e, paper) {
    const q = e.q, g = { grid: true, num: true, arrow: true, ox: true, xn: 'x', yn: 'y', ...e.g }, ink = Ink.resolve(g.col || 'ink', paper), P = (u, v) => at(q, u, v), size = Math.hypot(q[2] - q[0], q[3] - q[1]), hgt = Math.hypot(q[6] - q[0], q[7] - q[1]), fs = (g.fs || 1) * Math.max(8, Math.min(16, e.dim === 1 ? size / 28 : (size + hgt) / 46)), one = e.dim === 1;
    const X = x => (x - g.x0) / (g.x1 - g.x0), Y = y => 1 - (y - g.y0) / (g.y1 - g.y0), cl = v => Math.max(0, Math.min(1, v)), ox = cl(X(0)), oy = one ? .5 : cl(Y(0)), sx = stepOf(g.sx, g.x1 - g.x0), sy = stepOf(g.sy, g.y1 - g.y0), ticks = (a, b, s) => { const o = []; for (let k = Math.ceil(a / s - 1e-9); k * s <= b + 1e-9 * s; k++) o.push(k * s); return o; }, tx = ticks(g.x0, g.x1, sx), ty = one ? [] : ticks(g.y0, g.y1, sy);
    c.setLineDash([]);
    if (g.grid && !one) for (const [m, al] of g.sub > 1 ? [[g.sub, .1], [1, .28]] : [[1, .24]]) { c.globalAlpha = al; c.strokeStyle = ink; c.lineWidth = .7; c.beginPath(); for (const x of ticks(g.x0, g.x1, sx / m)) { c.moveTo(...P(X(x), 0)); c.lineTo(...P(X(x), 1)); } for (const y of ticks(g.y0, g.y1, sy / m)) { c.moveTo(...P(0, Y(y))); c.lineTo(...P(1, Y(y))); } c.stroke(); }
    c.globalAlpha = 1; const S = shapes2(e);
    c.save(); c.beginPath(); c.moveTo(q[0], q[1]); for (const i of [2, 4, 6]) c.lineTo(q[i], q[i + 1]); c.closePath(); c.clip();
    if (!one) for (const s of S) if (s.fill.length) { c.fillStyle = Ink.resolve(s.c, paper); c.globalAlpha = .2; c.beginPath(); for (let i = 0; i < s.fill.length; i += 4) { const [a, b, d, f] = s.fill.slice(i, i + 4); c.moveTo(...P(a, b)); c.lineTo(...P(d, b)); c.lineTo(...P(d, f)); c.lineTo(...P(a, f)); c.closePath(); } c.fill(); c.globalAlpha = 1; }
    c.restore();
    const lw = g.lw || 1.6, ov = 14 / size, ovy = 14 / hgt, A = [P(g.x0 < 0 || one ? -ov * .3 : 0, oy), P(1 + ov, oy)], B = [P(ox, g.y0 < 0 ? 1 + ovy * .3 : 1), P(ox, -ovy)];
    seg(c, ...A, lw, ink); if (g.arrow) head(c, ...A[0], ...A[1], lw, ink); if (!one) { seg(c, ...B, lw, ink); if (g.arrow) head(c, ...B[0], ...B[1], lw, ink); }
    c.fillStyle = ink; const xl = String(g.xn ?? ''), yl = String(g.yn ?? '');
    mathy(xl) || !xl ? name(c, xl, A[1][0] + 2, A[1][1] + fs * 1.25, fs) : name(c, xl, A[1][0] + 4, A[1][1] + fs * (g.num ? 2.3 : 1.4), fs, 'right');
    if (!one) mathy(yl) || !yl ? name(c, yl, B[1][0] + fs * 1.15, B[1][1] + 2, fs) : name(c, yl, B[1][0] + (ox < .3 ? -4 : 8), B[1][1] - fs * .9, fs, 'left');
    c.lineWidth = 1.2; c.strokeStyle = ink; c.beginPath(); const tk = 3.5 / hgt, tl = 3.5 / size;
    for (const x of tx) { c.moveTo(...P(X(x), oy - tk * (one ? 1.6 : 1))); c.lineTo(...P(X(x), oy + tk * (one ? 1.6 : 1))); } for (const y of ty) { c.moveTo(...P(ox - tl, Y(y))); c.lineTo(...P(ox + tl, Y(y))); } c.stroke();
    if (g.num) {
      const gap = Math.max(1, Math.ceil(fs * 2.1 / (size * sx / (g.x1 - g.x0)))), gy = Math.max(1, Math.ceil(fs * 1.1 / (hgt * sy / (g.y1 - g.y0)))), halo = Ink.PAPER[paper] || '#fff'; c.lineJoin = 'round';
      const put = (s, x, y, al) => { c.font = `${fs * .84}px ${Ink.FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = halo; c.globalAlpha = .8; Frac.draw(c, s, x, y, 1, 'strokeText'); c.globalAlpha = 1; Frac.draw(c, s, x, y, 1); };
      for (const x of tx) { if (Math.round(x / sx) % gap || (Math.abs(x) < 1e-9 && !one)) continue; const t = P(X(x), oy); put(label(x, g.sx), t[0], t[1] + fs * (one ? 1.35 : 1), 'center'); }
      for (const y of ty) { if (Math.round(y / sy) % gy || Math.abs(y) < 1e-9) continue; const t = P(ox, Y(y)); put(label(y, g.sy), t[0] - 6, t[1], 'right'); }
      if (g.ox && !one) { const t = P(ox, oy); name(c, g.on || 'O', t[0] - fs * .8, t[1] + fs * .95, fs * .95); }
    }
    if (one) return draw1(c, e, g, P, X, paper, ink, fs);
    c.save(); c.beginPath(); c.moveTo(q[0], q[1]); for (const i of [2, 4, 6]) c.lineTo(q[i], q[i + 1]); c.closePath(); c.clip();
    for (const s of S) { const col = Ink.resolve(s.c, paper); for (const L of s.lines) line(c, map(L, P), s.w, col, s.d); for (const b of s.sub || []) for (const L of b.lines) line(c, map(L, P), s.w * .8, col, b.d); if (s.vec) for (const d of s.dots) { const a = P(...s.o), b = P(d[0], d[1]); line(c, [...a, ...b], s.w, col); head(c, ...a, ...b, s.w, col); } }
    c.restore();
    for (const s of S) if (!s.vec) for (const d of s.dots) if (d[0] > -.01 && d[0] < 1.01 && d[1] > -.01 && d[1] < 1.01) { const a = P(d[0], d[1]); c.fillStyle = Ink.resolve(s.c, paper); c.beginPath(); c.arc(...a, 2 + s.w, 0, 7); c.fill(); c.font = `${fs * .95}px ${Ink.FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(d[2].replace(/\s/g, '').replace(',', ', '), a[0] + 8, a[1] - fs * .8); }
  }
  const map = (L, P) => { const o = []; for (let i = 0; i < L.length; i += 2) o.push(...P(L[i], L[i + 1])); return o; };
  function draw1(c, e, g, P, X, paper, ink, fs) { // 数直線: 1 < x <= 3 や x = 2
    fsOf(e).forEach((fn, i) => {
      const col = Ink.resolve(fn.c, paper), s = norm(fn.f), h = -(18 + i * 15), up = (x, d = h) => { const p = P(X(x), .5); return [p[0], p[1] + d]; }; let lo = -Infinity, hi = Infinity, le = false, he = false, pt = null;
      try { const m = /^x?=?([^<>]+)$/.exec(s); if (m) pt = value(m[1]); else { const p = split(s, ['<=', '>=', '<', '>']); for (let k = 0; k + 2 < p.length; k += 2) { let [a, op, b] = p.slice(k, k + 3); if (op[0] === '>') { [a, b] = [b, a]; } const eq = op.length > 1; if (a === 'x') { hi = value(b); he = eq; } else { lo = value(a); le = eq; } } } } catch { return; }
      const ball = (x, y, full) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = full ? col : Ink.PAPER[paper] || '#fff'; c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); };
      if (pt !== null) { const a = up(pt, 0); return ball(...a, true); }
      const L = Math.max(g.x0, lo), R = Math.min(g.x1, hi), a = up(L), b = up(R), base = up(L, 0)[1]; c.globalAlpha = .16; c.fillStyle = col; c.fillRect(a[0], a[1], b[0] - a[0], base - a[1]); c.globalAlpha = 1; line(c, [...a, ...b], fn.w || 2.4, col);
      if (isFinite(lo)) { line(c, [...a, ...up(L, 0)], 1.8, col); ball(...up(L, 0), le); } else head(c, ...b, ...a, 2, col); if (isFinite(hi)) { line(c, [...b, ...up(R, 0)], 1.8, col); ball(...up(R, 0), he); } else head(c, ...a, ...b, 2, col);
    });
  }

  /* ---- 空間 ---- */
  function camera(yaw, pitch) { const a = Math.cos(yaw), b = Math.sin(yaw), p = Math.cos(pitch), s = Math.sin(pitch); return (x, y, z) => { const X = x * a - y * b, Y = x * b + y * a; return [X, -(z * p + Y * s) , Y * p - z * s]; }; } // [右, 下, 奥行き(大きいほど遠い)]
  const shade = (col, k) => { const m = /^#(..)(..)(..)/.exec(col); if (!m) return col; return 'rgb(' + m.slice(1).map(h => { const v = parseInt(h, 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }).join(',') + ')'; };
  function solve(F, E, v) { // v について 1 次か 2 次なら解く
    const f = x => { E[v] = x; return F(E); }, a0 = f(0), a1 = f(1), m1 = f(-1), a = (a1 + m1) / 2 - a0, b = (a1 - m1) / 2; if (![a0, a, b].every(isFinite)) return null;
    if (Math.abs(f(2) - (4 * a + 2 * b + a0)) > 1e-6 * (1 + Math.abs(a0))) return null; if (Math.abs(a) < 1e-9) return Math.abs(b) < 1e-9 ? undefined : [-a0 / b]; const D = b * b - 4 * a * a0; return D < 0 ? [] : [(-b - Math.sqrt(D)) / 2 / a, (-b + Math.sqrt(D)) / 2 / a];
  }
  function tetra(F) { // F=0 の曲面を小さな四面体ごとに切って作る
    const n = 20, W = n + 1, V = new Float64Array(W * W * W), out = [], id = (i, j, k) => (i * W + j) * W + k; for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) V[id(i, j, k)] = F(i / n - .5, j / n - .5, k / n - .5) || 1e-9;
    const T = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const p = [], v = []; for (let c = 0; c < 8; c++) { const a = i + (c >> 2), b = j + (c >> 1 & 1), d = k + (c & 1); p.push([a / n - .5, b / n - .5, d / n - .5]); v.push(V[id(a, b, d)]); } if (v.some(isNaN) || v.every(x => x > 0) || v.every(x => x < 0)) continue;
      for (const t of T) { const A = t.filter(x => v[x] > 0), B = t.filter(x => v[x] <= 0); if (!A.length || !B.length) continue; const m = (a, b) => { const s = v[a] / (v[a] - v[b]); return p[a].map((q, d) => q + (p[b][d] - q) * s); }; out.push(A.length === 2 ? [m(A[0], B[0]), m(A[0], B[1]), m(A[1], B[1]), m(A[1], B[0])] : A.length === 1 ? B.map(b => m(A[0], b)) : A.map(a => m(a, B[0]))); }
    }
    const h = 1e-3; for (const q of out) { const c = [0, 1, 2].map(d => q.reduce((a, b) => a + b[d], 0) / q.length); q.n = [F(c[0] + h, c[1], c[2]) - F(c[0] - h, c[1], c[2]), F(c[0], c[1] + h, c[2]) - F(c[0], c[1] - h, c[2]), F(c[0], c[1], c[2] + h) - F(c[0], c[1], c[2] - h)]; } return out;
  }
  function mesh3(e) { // 面・線・点を -0.5〜0.5 の立方体に
    let r = cache.get(e); if (r) return r; const g = e.g, U = (v, a) => (v - g[a + '0']) / (g[a + '1'] - g[a + '0']) - .5, I = (u, a) => g[a + '0'] + (u + .5) * (g[a + '1'] - g[a + '0']), E = { x: 0, y: 0, z: 0, t: 0, p: e.pr || {} }, N = 26;
    r = fsOf(e).map(fn => {
      const k = read(fn.f), o = { c: fn.c, w: fn.w || 2.6, d: fn.d, quads: [], lines: [], dots: [], vec: k.k === 'vec' }; if (k.err || k.empty) return o;
      const sheet = (ax, bx, cx, get, n) => { // ax,bx の格子に cx を求める
        const G = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { E[ax] = I(i / N - .5, ax); E[bx] = I(j / N - .5, bx); const w = get(E), v = w && w[n]; E[cx] = v; G.push(v !== undefined && isFinite(v) && inDom(k, E) ? U(v, cx) : NaN); }
        const pt = (i, j) => { const o2 = {}; o2[ax] = i / N - .5; o2[bx] = j / N - .5; o2[cx] = Math.max(-9, Math.min(9, G[i * (N + 1) + j])); return [o2.x, o2.y, o2.z]; };
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const c4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].filter(([a, b]) => !isNaN(G[a * (N + 1) + b])), v = c4.map(([a, b]) => G[a * (N + 1) + b]); if (c4.length < 3 || v.every(x => x > .5) || v.every(x => x < -.5)) continue; let P = c4.map(([a, b]) => pt(a, b)); const ci = 'xyz'.indexOf(cx); for (const s of [1, -1]) P = P.flatMap((a, n2) => { const b = P[(n2 + 1) % P.length], u = .5 - s * a[ci], v2 = .5 - s * b[ci], r2 = u >= 0 ? [a] : []; if ((u > 0) !== (v2 > 0) && u !== v2) { const t = u / (u - v2); r2.push(a.map((q, d) => q + (b[d] - q) * t)); } return r2; }); if (P.length > 2) o.quads.push(P); } // 範囲の端できれいに切る
      };
      if (k.k === 'point' || k.k === 'vec') { const q = k.q.map(f => f(E)); o.dots.push([U(q[0], 'x'), U(q[1], 'y'), U(q[2] || 0, 'z'), fn.f]); o.o = [U(0, 'x'), U(0, 'y'), U(0, 'z')]; }
      else if (k.k === 'param') { const T0 = isFinite(g.t0) ? g.t0 : 0, T1 = isFinite(g.t1) ? g.t1 : Math.PI * 2, L = []; for (let i = 0; i <= 260; i++) { E.t = T0 + (T1 - T0) * i / 260; const q = k.q.map(f => f(E)); L.push([U(q[0], 'x'), U(q[1], 'y'), U(q[2] || 0, 'z')]); } o.lines.push(L); }
      else if (k.k === 'z') sheet('x', 'y', 'z', () => [k.f(E)], 0);
      else { // y=, x=, 陰関数。解ける文字について面を作る
        const F = k.k === 'imp' ? k.F : k.k === 'y' ? E2 => E2.y - k.f(E2) : k.k === 'x' ? E2 => E2.x - k.f(E2) : null; if (!F) return o; let done = false;
        for (const [a, b, z] of [['x', 'y', 'z'], ['x', 'z', 'y'], ['y', 'z', 'x']]) { E[a] = .3137; E[b] = .2719; const t = solve(F, E, z); E[a] = -1.37; E[b] = .871; const t2 = solve(F, E, z); if (!t || !t2 || t.length !== 1 || t2.length !== 1) continue; sheet(a, b, z, E2 => solve(F, E2, z), 0); done = true; break; }
        if (!done) { o.tri = 1; o.quads = tetra((x, y, z) => { E.x = I(x, 'x'); E.y = I(y, 'y'); E.z = I(z, 'z'); return inDom(k, E) ? F(E) : NaN; }); }
      }
      return o;
    });
    cache.set(e, r); return r;
  }
  function draw3(c, e, paper) {
    const g = { grid: true, num: true, xn: 'x', yn: 'y', zn: 'z', yaw: -.6, pitch: .42, ...e.g }, q = e.q, ink = Ink.resolve('ink', paper), size = Math.min(Math.hypot(q[2] - q[0], q[3] - q[1]), Math.hypot(q[6] - q[0], q[7] - q[1])), fs = (g.fs || 1) * Math.max(8, Math.min(16, size / 23)), C = camera(g.yaw, g.pitch), pj = p => { const r = C(...p); return [...at(q, .5 + r[0] * .68, .5 + r[1] * .68), r[2]]; }, items = [], cl = v => Math.max(-.5, Math.min(.5, v));
    const U = (v, a) => (v - g[a + '0']) / (g[a + '1'] - g[a + '0']) - .5, O = ['x', 'y', 'z'].map(a => cl(U(0, a)));
    c.setLineDash([]); const poly = (p, f, s, lw) => { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); if (f) { c.closePath(); c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
    if (g.grid) { c.globalAlpha = .22; const z = O[2]; for (const [a, b] of [['x', 0], ['y', 1]]) { const s = stepOf(g['s' + a], g[a + '1'] - g[a + '0']); for (let k = Math.ceil(g[a + '0'] / s - 1e-9); k * s <= g[a + '1'] + 1e-9; k++) { const u = U(k * s, a), l = b ? [[-.5, u, z], [.5, u, z]] : [[u, -.5, z], [u, .5, z]]; poly(l.map(pj), null, ink, .7); } } c.globalAlpha = 1; }
    if (g.box) { const v = []; for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) v.push([x, y, z]); c.globalAlpha = .35; c.setLineDash([4, 4]); for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (v[i].filter((a, k) => a !== v[j][k]).length === 1) poly([v[i], v[j]].map(pj), null, ink, 1); c.setLineDash([]); c.globalAlpha = 1; }
    const push = (p, fn) => items.push([p.reduce((a, b) => a + b[2], 0) / p.length, fn]);
    for (const s of mesh3(e)) {
      const col = Ink.resolve(s.c, paper);
      for (const m of s.quads) { const p = m.map(pj), n = m.n || m.reduce((s, a, i) => { const b = m[(i + 1) % m.length]; return [s[0] + (a[1] - b[1]) * (a[2] + b[2]), s[1] + (a[2] - b[2]) * (a[0] + b[0]), s[2] + (a[0] - b[0]) * (a[1] + b[1])]; }, [0, 0, 0]), l = Math.hypot(...n) || 1, li = Math.abs((n[0] * .35 - n[1] * .5 + n[2] * .8) / l); push(p, () => { c.globalAlpha = s.tri ? .6 : .78; const f = shade(col, .75 - (1 - li) * .75); s.tri ? poly(p, f) : poly([...p, p[0]], f, shade(col, -.15), .45); c.globalAlpha = 1; }); }
      for (const L of s.lines) { const p = L.map(pj); for (let i = 0; i + 1 < p.length; i += 4) { const z = p.slice(i, i + 5); push(z, () => line(c, z.flatMap(a => [a[0], a[1]]), s.w, col)); } }
      for (const d of s.dots) { const p = pj(d); if (s.vec) { const o = pj(s.o); push([p, o], () => { line(c, [o[0], o[1], p[0], p[1]], s.w, col); head(c, o[0], o[1], p[0], p[1], s.w, col); }); } else items.push([p[2] - .02, () => { const f = pj([d[0], d[1], O[2]]); c.setLineDash([3, 3]); poly([p, f], null, col, 1); c.setLineDash([]); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], 2 + s.w, 0, 7); c.fill(); }]); items.push([-9, () => { c.fillStyle = col; c.font = `${fs * .95}px ${Ink.FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(String(d[3]).replace(/^(vec|矢印|→)/, '').replace(/\s/g, '').replace(/,/g, ', '), p[0] + 8, p[1] - fs * .8); }]); }
    }
    ['x', 'y', 'z'].forEach((a, i) => {
      const P3 = t => { const p = O.slice(); p[i] = t; return p; }, E1 = P3(.6), A = pj(P3(-.5)), B = pj(E1); for (let k = 0; k < 16; k++) { const s = [pj(P3(-.5 + 1.1 * k / 16)), pj(P3(-.5 + 1.1 * (k + 1) / 16))]; push(s, () => poly(s, null, ink, 1.6)); }
      items.push([-8, () => { if (Math.hypot(B[0] - A[0], B[1] - A[1]) > 12) head(c, A[0], A[1], B[0], B[1], 1.6, ink); const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; c.fillStyle = ink; name(c, String(g[a + 'n'] ?? ''), B[0] + (B[0] - A[0]) / d * fs * 1.1, B[1] + (B[1] - A[1]) / d * fs * 1.1, fs); }]);
      if (g.num) { const s = stepOf(g['s' + a], g[a + '1'] - g[a + '0']), n0 = Math.hypot(B[0] - A[0], B[1] - A[1]) / ((g[a + '1'] - g[a + '0']) / s), gap = Math.max(1, Math.ceil(fs * 1.5 / Math.max(1, n0))); if (n0 * gap > 4) for (let k = Math.ceil(g[a + '0'] / s - 1e-9); k * s <= g[a + '1'] + 1e-9; k++) if (k && k % gap === 0) { const p = pj(P3(U(k * s, a))); items.push([p[2] - .01, () => { c.fillStyle = ink; c.beginPath(); c.arc(p[0], p[1], 1.7, 0, 7); c.fill(); c.font = `${fs * .78}px ${Ink.FONT}`; c.textAlign = a === 'z' ? 'right' : 'center'; c.textBaseline = 'middle'; Frac.draw(c, label(k * s, g['s' + a]), p[0] - (a === 'z' ? 6 : 0), p[1] + (a === 'z' ? 0 : fs * .95)); }]); } }
    });
    if (g.num) items.push([-7, () => { const p = pj(O); c.fillStyle = ink; name(c, 'O', p[0] - fs * .8, p[1] + fs * .8, fs * .9); }]);
    c.lineJoin = c.lineCap = 'round'; items.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
  }

  /* ---- 立体図形: 見える辺は実線、かくれる辺は点線 ---- */
  function hull(v) { // 凸多面体の面(頂点番号の輪)
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], fs = new Map(), n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let m = cr(sub(v[j], v[i]), sub(v[k], v[i])); const l = Math.hypot(...m); if (l < 1e-9) continue; m = m.map(x => x / l); const s = v.map(p => dt(sub(p, v[i]), m)); if (s.some(x => x > 1e-6) && s.some(x => x < -1e-6)) continue; if (s.some(x => x > 1e-6)) m = m.map(x => -x);
      const on = s.map((x, t) => Math.abs(x) < 1e-6 ? t : -1).filter(t => t >= 0), key = on.join(); if (fs.has(key)) continue; const c0 = [0, 1, 2].map(d => on.reduce((a, t) => a + v[t][d], 0) / on.length), ex = sub(v[on[0]], c0), ey = cr(m, ex);
      on.sort((a, b) => Math.atan2(dt(sub(v[a], c0), ey), dt(sub(v[a], c0), ex)) - Math.atan2(dt(sub(v[b], c0), ey), dt(sub(v[b], c0), ex))); fs.set(key, { on, m });
    }
    return [...fs.values()];
  }
  const ring = (n, r, z, off = 0) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a), z]; }), PH = (1 + Math.sqrt(5)) / 2, pm = [-1, 1];
  const SOLIDS = {
    cube: ['立方体', () => ({ v: pm.flatMap(x => pm.flatMap(y => pm.map(z => [x, y, z]))) })], cuboid: ['直方体', o => ({ v: pm.flatMap(x => pm.flatMap(y => pm.map(z => [x * (o.a || 1.6), y * (o.b || 1), z * (o.h || .9)]))) })],
    prism: ['角柱', o => ({ v: [...ring(o.n || 3, o.r || 1, -(o.h || 1.1)), ...ring(o.n || 3, o.r || 1, o.h || 1.1)] })], pyramid: ['角錐', o => ({ v: [...ring(o.n || 4, o.r || 1.1, -.9, .5), [0, 0, -.9 + (o.h || 1) * 2]] })], frustum: ['角錐台', o => ({ v: [...ring(o.n || 4, o.r || 1.2, -(o.hh || .7), .5), ...ring(o.n || 4, o.top || .6, o.hh || .7, .5)] })],
    cylinder: ['円柱', o => ({ v: [...ring(60, o.r || 1, -(o.h || 1.1)), ...ring(60, o.r || 1, o.h || 1.1)], rnd: 60 })], cone: ['円錐', o => ({ v: [...ring(60, o.r || 1, -.9), [0, 0, -.9 + (o.h || 1) * 2]], rnd: 60 })], cfrustum: ['円錐台', o => ({ v: [...ring(60, o.r || 1.2, -(o.hh || .7)), ...ring(60, o.top || .65, o.hh || .7)], rnd: 60 })],
    sphere: ['球', () => ({ ball: 1 })], hemi: ['半球', () => ({ ball: .5 })],
    tetra: ['正四面体', () => ({ v: [...ring(3, .9428, -1 / 3), [0, 0, 1]] })], octa: ['正八面体', () => ({ v: [0, 1, 2].flatMap(i => pm.map(s => { const p = [0, 0, 0]; p[i] = s * 1.2; return p; })) })],
    dodeca: ['正十二面体', () => ({ v: [...pm.flatMap(x => pm.flatMap(y => pm.map(z => [x, y, z]))), ...pm.flatMap(a => pm.flatMap(b => [[0, a / PH, b * PH], [a / PH, b * PH, 0], [a * PH, 0, b / PH]]))] })], icosa: ['正二十面体', () => ({ v: pm.flatMap(a => pm.flatMap(b => [[0, a, b * PH], [a, b * PH, 0], [a * PH, 0, b]])) })]
  };
  function solid(e) {
    let r = cache.get(e); if (r) return r; const o = { yaw: .5, pitch: .32, ...e.o }, C = camera(o.yaw, o.pitch), m = SOLIDS[e.k][1](o), vis = [], hid = [], face = []; let pts;
    if (m.ball) {
      const cir = (f, n = 72) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI * 2)), eq = cir(a => C(Math.cos(a), Math.sin(a), 0)), out = cir(a => [Math.cos(a), Math.sin(a), 0]);
      const cutBy = (L, ok) => { let cur = [], was = null; for (const p of L) { const k = ok(p); if (k !== was && cur.length) { (was ? vis : hid).push([...cur, p]); cur = []; } was = k; cur.push(p); } if (cur.length > 1) (was ? vis : hid).push(cur); };
      if (m.ball === 1) { vis.push(out); cutBy(eq, p => p[2] <= 0); } else { const up = Math.cos(o.pitch) >= 0; vis.push(o.pitch < 0 ? eq : out.filter(p => p[1] <= 1e-9).sort((a, b) => a[0] - b[0])); if (o.pitch >= 0) cutBy(eq, p => p[2] <= 0); else vis.push(out.filter(p => p[1] <= 1e-9).sort((a, b) => a[0] - b[0])); if (!up) vis.push(eq); }
      pts = [...vis, ...hid].flat(); face.push([m.ball === 1 ? out : [...out.filter(p => p[1] <= 1e-9).sort((a, b) => a[0] - b[0]), ...eq.filter(p => p[1] >= -1e-9).sort((a, b) => b[0] - a[0])], .9]);
    } else {
      const fs = m.rnd ? roundFaces(m) : hull(m.v), p = m.v.map(v => C(...v)), ed = new Map(); pts = p;
      for (const f of fs) { const a = f.on.map(i => p[i]); let ar = 0; for (let i = 0, j = a.length - 1; i < a.length; j = i++) ar += a[j][0] * a[i][1] - a[i][0] * a[j][1]; const n = C(...f.m), see = n[2] < -1e-6; f.see = see; if (see) face.push([a, .35 + .6 * Math.max(0, -n[1] * .75 - n[2] * .3 + n[0] * .2)]); f.on.forEach((x, i) => { const y = f.on[(i + 1) % f.on.length], k = x < y ? x + ',' + y : y + ',' + x; if (!ed.has(k)) ed.set(k, []); ed.get(k).push(f); }); }
      for (const [k, fs2] of ed) { const [x, y] = k.split(',').map(Number), smooth = fs2.length === 2 && fs2[0].side && fs2[1].side, L = [p[x], p[y]]; if (smooth) { if (fs2[0].see !== fs2[1].see) vis.push(L); } else (fs2.some(f => f.see) ? vis : hid).push(L); }
    }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a || 1, h2 = Math.max(...ys) - b || 1, T = L => L.map(p => [(p[0] - a) / w, (p[1] - b) / h2]);
    r = { vis: join(vis.map(T)), hid: join(hid.map(T)), face: face.map(f => [T(f[0]), f[1]]), w, h: h2, ox: a, oy: b }; cache.set(e, r); return r;
  }
  const proj = e => camera(e.o?.yaw ?? .5, e.o?.pitch ?? .32);
  function join(L) { // つながる線分を 1 本にまとめる(点線の並びをそろえる)
    const o = [], k = p => p[0].toFixed(4) + ',' + p[1].toFixed(4); L = L.slice(); while (L.length) { let c = L.pop(); for (let hit = true; hit;) { hit = false; for (let i = 0; i < L.length; i++) { const s = L[i], a = k(c[0]), b = k(c[c.length - 1]), x = k(s[0]), y = k(s[s.length - 1]); if (b === x) c = [...c, ...s.slice(1)]; else if (b === y) c = [...c, ...s.slice(0, -1).reverse()]; else if (a === y) c = [...s.slice(0, -1), ...c]; else if (a === x) c = [...s.slice(1).reverse(), ...c]; else continue; L.splice(i, 1); hit = true; break; } } o.push(c); } return o;
  }
  function roundFaces(m) {
    const n = m.rnd, v = m.v, top = v.length > n + 1, f = [{ on: Array.from({ length: n }, (_, i) => n - 1 - i), m: [0, 0, -1] }]; if (top) f.push({ on: Array.from({ length: n }, (_, i) => n + i), m: [0, 0, 1] });
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, on = top ? [i, j, n + j, n + i] : [i, j, n], a = v[i], b = v[j], d = v[on[2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...N) || 1; f.push({ on, m: N.map(x => x / l), side: 1 }); } return f;
  }
  function turn(e, yaw, pitch) { // 向きを変える。グラフは計算済みの面を使い回し、立体は大きさを保って枠を作り直す
    if (e.s === 'graph') { const n = { ...e, g: { ...e.g, yaw, pitch } }; cache.set(n, mesh3(e)); return n; }
    const n = { ...e, o: { ...e.o, yaw, pitch } }, a = solid(e), b = solid(n), q = e.q, W = Math.hypot(q[2] - q[0], q[3] - q[1]), H = Math.hypot(q[6] - q[0], q[7] - q[1]), u = [(q[2] - q[0]) / a.w, (q[3] - q[1]) / a.w], v = [(q[6] - q[0]) / a.h, (q[7] - q[1]) / a.h], m = [(q[0] + q[4]) / 2, (q[1] + q[5]) / 2];
    if (!(W > 0 && H > 0)) return n; const p = (s, t) => [m[0] + u[0] * s * b.w / 2 + v[0] * t * b.h / 2, m[1] + u[1] * s * b.w / 2 + v[1] * t * b.h / 2]; n.q = [...p(-1, -1), ...p(1, -1), ...p(1, 1), ...p(-1, 1)]; return n;
  }
  function drawSolid(c, e, paper) {
    const s = solid(e), col = Ink.resolve(e.c, paper), P = L => L.flatMap(p => at(e.q, p[0], p[1]));
    if (e.fl) for (const [f, k] of s.face) { const p = P(f); c.globalAlpha = .12 + .3 * (1 - Math.min(1, k)); c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); c.globalAlpha = 1; }
    const mode = e.o?.hid || 'dash'; if (mode !== 'none') for (const L of s.hid) line(c, P(L), e.w * .75, col, mode === 'dash', true); for (const L of s.vis) line(c, P(L), e.w, col);
  }
  return { turn, fsOf, stepOf, read, parse, norm, value, draw2, draw3, drawSolid, solid, proj, SOLIDS, line, at, shapes2, label };
})();
