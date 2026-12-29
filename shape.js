/* shape.js: 図形と立体の「長さ」。辺や高さを取り出し、つまんだ位置や数字から新しい形を作る。長さや角度を図に書く。
   ページの 1cm は 794 / 21 px(A4 の幅)。図形は変えずに、いつも新しい要素を返す。 */
const Shape = (() => {
  const CM = 794 / 21, TAU = Math.PI * 2, hyp = Math.hypot, dist = (a, b) => hyp(b[0] - a[0], b[1] - a[1]), pts = q => { const o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
  const MAX = 12, openS = e => ['line', 'arrow', 'path'].includes(e.s);
  function kind(e) { if (e?.t !== 'h' || !e.q) return null; if (e.s === 'solid') return 'solid'; if (e.s === 'ellipse') return 'ellipse'; if (e.s === 'rect') return 'rect'; return ['poly', 'tri', 'line', 'arrow', 'path'].includes(e.s) && e.q.length / 2 <= MAX ? 'poly' : null; }

  /* ---- 多角形 ---- */
  const ang = (v, i) => { const n = v.length, a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], t = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]); return ((t % TAU) + TAU) % TAU; };
  const area2 = v => v.reduce((s, p, i) => { const r = v[(i + 1) % v.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0);
  const inner = (v, i) => { const t = ang(v, i); return area2(v) > 0 ? t : TAU - t; }, edges = (v, op) => v.slice(0, op ? -1 : undefined).map((p, i) => [p, v[(i + 1) % v.length]]);
  const near = (a, b, k = .015) => Math.abs(a - b) <= Math.max(a, b) * k, isPara = v => v.length === 4 && hyp(v[0][0] + v[2][0] - v[1][0] - v[3][0], v[0][1] + v[2][1] - v[1][1] - v[3][1]) < dist(v[0], v[2]) * .02;
  const scaleAt = (v, c, k) => v.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
  function setEdge(v, i, L, op) {
    const n = v.length, j = (i + 1) % n, A = v[i], B = v[j], l = dist(A, B) || 1, d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], D = [d[0] * (L - l), d[1] * (L - l)], add = p => [p[0] + D[0], p[1] + D[1]];
    if (op) return v.map((p, k) => k > i ? add(p) : p);
    const E = edges(v).map(x => dist(...x)); if (n > 4 && E.every(x => near(x, E[0])) || n === 3 && E.every(x => near(x, E[0], .01))) return scaleAt(v, A, L / l); // 正多角形は形を保つ
    if (isPara(v)) { const m = (j + 1) % n; return v.map((p, k) => k === j || k === m ? add(p) : p); }
    if (n === 3) {
      const k = (j + 1) % 3, C = v[k], r = [0, 1, 2].find(x => Math.abs(inner(v, x) - Math.PI / 2) < .02);
      if (r === k) return scaleAt(v, A, L / l); if (r === i) return v.map((p, x) => x === j ? add(p) : p); if (r === j) return v.map((p, x) => x === i ? [B[0] - d[0] * L, B[1] - d[1] * L] : p); // 直角はそのまま
      const a = dist(B, C), b = dist(A, C); if (L >= (a + b) * .999 || L <= Math.abs(a - b) * 1.001) return scaleAt(v, A, L / l); // ほかの 2 辺の長さを保つ。三角形にならないときは全体を拡大縮小
      const x = (b * b + L * L - a * a) / (2 * L), y = Math.sqrt(Math.max(0, b * b - x * x)) * Math.sign(d[0] * (C[1] - A[1]) - d[1] * (C[0] - A[0])); return v.map((p, z) => z === j ? [A[0] + d[0] * L, A[1] + d[1] * L] : z === k ? [A[0] + d[0] * x - d[1] * y, A[1] + d[1] * x + d[0] * y] : p);
    }
    return v.map((p, k) => k === j ? add(p) : p);
  }
  function setAngle(v, i, deg) {
    const n = v.length, j = (i + 1) % n, B = v[i], t = deg * Math.PI / 180 - inner(v, i), s = area2(v) > 0 ? -1 : 1, a = t * s, C = Math.cos(a), S = Math.sin(a), x = v[j][0] - B[0], y = v[j][1] - B[1], N = [B[0] + x * C - y * S, B[1] + x * S + y * C], P = v[(i + n - 1) % n], par = isPara(v), m = (j + 1) % n;
    return v.map((p, k) => k === j ? N : par && k === m ? [N[0] + P[0] - B[0], N[1] + P[1] - B[1]] : p);
  }

  /* ---- 立体。長さは立体の単位で考え、px との比 k は変えない ---- */
  const SIN = n => 2 * Math.sin(Math.PI / n), R0 = { prism: 1, pyramid: 1.1, frustum: 1.2, cylinder: 1, cone: 1, cfrustum: 1.2 };
  function solidDims(e) {
    const o = { ...e.o }, C = Graph.proj(e), arg = (L, f) => L.reduce((a, x, i) => f(x) < f(L[a]) ? i : a, 0), O = [], k = e.k, put = (x, y) => ({ ...o, [x]: +y.toFixed(4) }), n = o.n || (k === 'prism' ? 3 : 4), r = o.r || R0[k];
    if (k === 'cuboid') {
      const sg = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), D = z => [z.a || 1.6, z.b || 1, z.h || .9], s = sg[arg(sg, s => C(...s.map((x, i) => x * D(o)[i]))[2])], nm = ['横', '奥行き', '高さ'], key = ['a', 'b', 'h'], end = i => z => { const d = D(z), p = s.map((x, t) => x * d[t]); const q = p.slice(); q[i] = -q[i]; return [p, q]; };
      [0, 1, 2].forEach(i => O.push({ n: nm[i], P: end(i), put: l => put(key[i], l / 2) }));
    } else if (['prism', 'pyramid', 'frustum'].includes(k)) {
      const off = k === 'prism' ? 0 : .5, zb = z => k === 'prism' ? -(z.h || 1.1) : k === 'pyramid' ? -.9 : -(z.hh || .7), pt = (i, rr, z) => { const a = (i + off) / n * TAU; return [rr * Math.cos(a), rr * Math.sin(a), z]; }, I = [...Array(n).keys()], i = I[arg(I, i => C(...pt(i, r, zb(o)))[2])], w = C(...pt(i + 1, r, zb(o)))[2] < C(...pt(i - 1, r, zb(o)))[2] ? 1 : -1;
      O.push({ n: k === 'frustum' ? '下の辺' : '底面の辺', P: z => [pt(i, z.r || R0[k], zb(z)), pt(i + w, z.r || R0[k], zb(z))], put: l => put('r', l / SIN(n)) });
      if (k === 'prism') O.push({ n: '高さ', P: z => [pt(i, z.r || 1, zb(z)), pt(i, z.r || 1, -zb(z))], put: l => put('h', l / 2) });
      if (k === 'pyramid') O.push({ n: '高さ', g: 1, P: z => [[0, 0, -.9], [0, 0, -.9 + (z.h || 1) * 2]], put: l => put('h', l / 2) });
      if (k === 'frustum') O.push({ n: '上の辺', P: z => [pt(i, z.top || .6, -zb(z)), pt(i + w, z.top || .6, -zb(z))], put: l => put('top', l / SIN(n)) }, { n: '高さ', g: 1, P: z => [[0, 0, zb(z)], [0, 0, -zb(z)]], put: l => put('hh', l / 2) });
    } else if (['cylinder', 'cone', 'cfrustum'].includes(k)) {
      const A = Array.from({ length: 72 }, (_, i) => i / 72 * TAU), R = A[arg(A, a => -C(Math.cos(a), Math.sin(a), 0)[0])], L = R + Math.PI, zb = z => k === 'cylinder' ? -(z.h || 1.1) : k === 'cone' ? -.9 : -(z.hh || .7), ring = (a, rr, z) => [rr * Math.cos(a), rr * Math.sin(a), z], up = C(0, 0, 1)[1] < C(0, 0, 0)[1] && Math.sin(o.pitch ?? .32) >= 0;
      if (k === 'cylinder') O.push({ n: '半径', g: 1, P: z => { const y = up ? -zb(z) : zb(z); return [[0, 0, y], ring(R, z.r || 1, y)]; }, put: l => put('r', l) }, { n: '高さ', P: z => [ring(L, z.r || 1, zb(z)), ring(L, z.r || 1, -zb(z))], put: l => put('h', l / 2) });
      else { O.push({ n: k === 'cone' ? '半径' : '下の半径', g: 1, P: z => [[0, 0, zb(z)], ring(R, z.r || R0[k], zb(z))], put: l => put('r', l) }); if (k === 'cone') O.push({ n: '高さ', g: 1, P: z => [[0, 0, -.9], [0, 0, -.9 + (z.h || 1) * 2]], put: l => put('h', l / 2) }); else O.push({ n: '上の半径', g: 1, P: z => [[0, 0, -zb(z)], ring(R, z.top || .65, -zb(z))], put: l => put('top', l) }, { n: '高さ', g: 1, P: z => [[0, 0, zb(z)], [0, 0, -zb(z)]], put: l => put('hh', l / 2) }); }
    } else if (k === 'sphere' || k === 'hemi') { const A = Array.from({ length: 72 }, (_, i) => i / 72 * TAU), R = A[arg(A, a => -C(Math.cos(a), Math.sin(a), 0)[0])]; O.push({ n: '半径', g: 1, P: () => [[0, 0, 0], [Math.cos(R), Math.sin(R), 0]] }); }
    else { const v = Graph.SOLIDS[k][1](o).v, d3 = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), m = Math.min(...v.slice(1).map(x => d3(v[0], x))), E = v.flatMap((a, i) => v.slice(i + 1).filter(b => near(d3(a, b), m, .01)).map(b => [a, b])), z = p => C(...p)[2], P = E[arg(E, ([a, b]) => z(a) + z(b))]; O.push({ n: '1 辺', P: () => P }); }
    return O;
  }
  function solidMap(e) { const s = Graph.solid(e), C = Graph.proj(e), q = e.q, u = [(q[2] - q[0]) / s.w, (q[3] - q[1]) / s.w], v = [(q[6] - q[0]) / s.h, (q[7] - q[1]) / s.h]; return { u, v, k: Math.sqrt(Math.abs(u[0] * v[1] - u[1] * v[0])), at: p => { const c = C(...p), x = c[0] - s.ox, y = c[1] - s.oy; return [q[0] + u[0] * x + v[0] * y, q[1] + u[1] * x + v[1] * y]; } }; }
  function solidWith(e, o, u, v, p3, page) { // 立体の点 p3 がページの page に来るように置き直す
    const n = { ...e, o }, s = Graph.solid(n), c = Graph.proj(n)(...p3), x = c[0] - s.ox, y = c[1] - s.oy, q0 = [page[0] - u[0] * x - v[0] * y, page[1] - u[1] * x - v[1] * y], U = [u[0] * s.w, u[1] * s.w], V = [v[0] * s.h, v[1] * s.h];
    return { ...n, q: [...q0, q0[0] + U[0], q0[1] + U[1], q0[0] + U[0] + V[0], q0[1] + U[1] + V[1], q0[0] + V[0], q0[1] + V[1]] };
  }

  /* 長さの一覧。{n:名前, a, b:両端(ページ座標), len:px, g:図にない線, grip:つまめる, set(px):新しい要素} */
  function dims(e) {
    const K = kind(e); if (!K) return [];
    if (K === 'poly' || K === 'rect') { const v = pts(e.q), op = openS(e), E = edges(v, op); return (K === 'rect' ? E.slice(0, 2) : E).map(([a, b], i) => ({ n: K === 'rect' ? ['横', 'たて'][i] : op && E.length === 1 ? '長さ' : `辺 ${name(e, i)}${name(e, (i + 1) % v.length)}`, a, b, len: dist(a, b), set: L => ({ ...e, q: setEdge(v, i, Math.max(4, L), op).flat() }) })); }
    if (K === 'ellipse') {
      const q = e.q, m = [(q[0] + q[4]) / 2, (q[1] + q[5]) / 2], X = [(q[2] + q[4]) / 2, (q[3] + q[5]) / 2], T = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], a = dist(m, X), b = dist(m, T), cir = near(a, b, .01), sc = (kx, ky) => { const U = [(X[0] - m[0]) * kx, (X[1] - m[1]) * kx], V = [(T[0] - m[0]) * ky, (T[1] - m[1]) * ky], p = (s, t) => [m[0] + U[0] * s + V[0] * t, m[1] + U[1] * s + V[1] * t]; return { ...e, q: [...p(-1, 1), ...p(1, 1), ...p(1, -1), ...p(-1, -1)] }; };
      return cir ? [{ n: '半径', g: 1, a: m, b: X, len: a, set: L => sc(Math.max(2, L) / a, Math.max(2, L) / a) }] : [{ n: '横の半径', g: 1, a: m, b: X, len: a, set: L => sc(Math.max(2, L) / a, 1) }, { n: 'たての半径', g: 1, a: m, b: T, len: b, set: L => sc(1, Math.max(2, L) / b) }];
    }
    const M = solidMap(e); return solidDims(e).map(d => { const [p, r] = d.P(e.o || {}), a = M.at(p), b = M.at(r), l3 = hyp(p[0] - r[0], p[1] - r[1], p[2] - r[2]); return { n: d.n, g: d.g, grip: 1, a, b, len: l3 * M.k, set: L => { L = Math.max(6, L); if (!d.put) { const z = L / (l3 * M.k); return solidWith(e, e.o, M.u.map(x => x * z), M.v.map(x => x * z), p, a); } const o = d.put(L / M.k); return solidWith(e, o, M.u, M.v, d.P(o)[0], a); } }; });
  }
  const reset = (e, o) => { const M = solidMap(e); return solidWith(e, o, M.u, M.v, [0, 0, 0], M.at([0, 0, 0])); }; // 中心の位置と大きさを保って形を変える
  const names = e => [...(e.mk?.name || '')], name = (e, i) => names(e)[i] || String.fromCharCode(65 + i % 26);
  const grips = e => kind(e) === 'poly' ? pts(e.q) : []; // 動かせる頂点
  function drag(e, h, x, y) { // h: v3 = 3 番の頂点、d1 = 1 番の長さの端
    const i = +h.slice(1); if (h[0] === 'v') { const v = pts(e.q), n = v.length, N = openS(e) ? [v[i - 1], v[i + 1]].filter(Boolean) : [v[(i + n - 1) % n], v[(i + 1) % n]]; let p = [x, y]; for (const o of N) { if (Math.abs(p[0] - o[0]) < 5) p = [o[0], p[1]]; if (Math.abs(p[1] - o[1]) < 5) p = [p[0], o[1]]; } v[i] = p; return { ...e, q: v.flat() }; }
    const d = dims(e)[i], w = [d.b[0] - d.a[0], d.b[1] - d.a[1]], l2 = w[0] ** 2 + w[1] ** 2 || 1; return d.set(d.len * Math.max(.05, ((x - d.a[0]) * w[0] + (y - d.a[1]) * w[1]) / l2));
  }
  const cm = (e, px) => px / CM * (e.mk?.sc || 1), show = v => String(+v.toFixed(v < 10 ? 1 : v < 100 ? 1 : 0)), unit = e => e.mk?.unit ?? 'cm', text = (e, d) => show(cm(e, d.len)) + unit(e);

  /* ---- 面積、体積 ---- */
  function facts(e) {
    const K = kind(e), D = dims(e).map(d => cm(e, d.len)), u = unit(e), f = v => show(v) + u, sq = v => show(v) + u + '²', cu = v => show(v) + u + '³', c = cm(e, 1), PI = Math.PI;
    if (K === 'poly' || K === 'rect') { const v = pts(e.q); if (openS(e)) return e.s === 'path' ? [['長さの合計', f(D.reduce((a, b) => a + b, 0))]] : []; return [['まわりの長さ', f(edges(v).reduce((a, x) => a + dist(...x), 0) * c)], ['面積', sq(Math.abs(area2(v)) / 2 * c * c)]]; }
    if (K === 'ellipse') return D.length === 1 ? [['円周', f(2 * PI * D[0])], ['面積', sq(PI * D[0] ** 2)]] : [['面積', sq(PI * D[0] * D[1])]];
    if (K !== 'solid') return []; const [a, b, h2] = D, n = e.o?.n || (e.k === 'prism' ? 3 : 4), B = s => n * s * s / (4 * Math.tan(PI / n)), out = (V, S) => [['体積', cu(V)], ['表面積', sq(S)]], ap = s => s / (2 * Math.tan(PI / n));
    switch (e.k) {
      case 'cube': return out(a ** 3, 6 * a * a); case 'cuboid': return out(a * b * h2, 2 * (a * b + b * h2 + h2 * a)); case 'prism': return out(B(a) * b, 2 * B(a) + n * a * b); case 'pyramid': return out(B(a) * b / 3, B(a) + n * a * hyp(b, ap(a)) / 2);
      case 'frustum': return out(h2 / 3 * (B(a) + B(b) + Math.sqrt(B(a) * B(b))), B(a) + B(b) + n * (a + b) / 2 * hyp(h2, ap(a) - ap(b))); case 'cylinder': return out(PI * a * a * b, 2 * PI * a * (a + b)); case 'cone': return [...out(PI * a * a * b / 3, PI * a * (a + hyp(a, b))), ['母線', f(hyp(a, b))]];
      case 'cfrustum': return out(PI * h2 / 3 * (a * a + a * b + b * b), PI * (a * a + b * b + (a + b) * hyp(h2, a - b))); case 'sphere': return out(4 / 3 * PI * a ** 3, 4 * PI * a * a); case 'hemi': return out(2 / 3 * PI * a ** 3, 3 * PI * a * a);
      case 'tetra': return out(a ** 3 / (6 * Math.SQRT2), Math.sqrt(3) * a * a); case 'octa': return out(Math.SQRT2 / 3 * a ** 3, 2 * Math.sqrt(3) * a * a); case 'dodeca': return out((15 + 7 * Math.sqrt(5)) / 4 * a ** 3, 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * a * a); case 'icosa': return out(5 * (3 + Math.sqrt(5)) / 12 * a ** 3, 5 * Math.sqrt(3) * a * a);
    } return [];
  }

  /* ---- 図に書く: 長さ、角度、頂点の名前、等しい辺のしるし、直角のしるし ---- */
  function marks(c, e, col, paper) {
    const m = e.mk; if (!m) return; const K = kind(e); if (!K) return; const D = dims(e), fs = m.fs || 16, bg = Ink.PAPER[paper] || '#fff', v = K === 'poly' || K === 'rect' ? pts(e.q) : null, q = e.q, M = v ? [v.reduce((a, p) => a + p[0], 0) / v.length, v.reduce((a, p) => a + p[1], 0) / v.length] : [(q[0] + q[4]) / 2, (q[1] + q[5]) / 2], closed = v && !openS(e) && v.length > 2;
    c.save(); c.setLineDash([]); c.lineJoin = c.lineCap = 'round'; c.font = `400 ${fs}px ${Ink.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const T = (s, x, y) => { c.lineWidth = fs * .28; c.strokeStyle = bg; Frac.draw(c, s, x, y, 1, 'strokeText'); c.fillStyle = col; Frac.draw(c, s, x, y, 1); }, L = (...a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.lineWidth = Math.max(1, e.w * .6); c.strokeStyle = col; c.stroke(); };
    const nrm = (a, b) => { const l = dist(a, b) || 1; let n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; if (((a[0] + b[0]) / 2 - M[0]) * n[0] + ((a[1] + b[1]) / 2 - M[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n; };
    if (v && v.length > 2 && (m.ang || m.right)) v.forEach((p, i) => { if (!closed && (i === 0 || i === v.length - 1)) return; const t = inner(v, i), a = v[(i + v.length - 1) % v.length], b = v[(i + 1) % v.length], u = [(a[0] - p[0]) / dist(a, p), (a[1] - p[1]) / dist(a, p)], w = [(b[0] - p[0]) / dist(b, p), (b[1] - p[1]) / dist(b, p)], r = Math.min(fs * .95, dist(a, p) * .3, dist(b, p) * .3);
      if (Math.abs(t - Math.PI / 2) < .012) { L(p[0] + u[0] * r * .8, p[1] + u[1] * r * .8, p[0] + (u[0] + w[0]) * r * .8, p[1] + (u[1] + w[1]) * r * .8, p[0] + w[0] * r * .8, p[1] + w[1] * r * .8); return; } if (!m.ang) return;
      const s0 = Math.atan2(w[1], w[0]), g = area2(v) > 0 ? 1 : -1, A = []; for (let k = 0; k <= 16; k++) { const z = s0 + g * t * k / 16; A.push(p[0] + r * Math.cos(z), p[1] + r * Math.sin(z)); } L(...A); const z = s0 + g * t / 2, R = r + fs * (t < .7 ? 1.5 : 1.05); T(+(t * 180 / Math.PI).toFixed(0) + '°', p[0] + R * Math.cos(z), p[1] + R * Math.sin(z)); });
    if (m.eq && closed) { const E = edges(v), G = []; E.forEach(([a, b]) => { const l = dist(a, b); (G.find(g => near(g.l, l)) || G[G.push({ l, n: 0, E: [] }) - 1]).E.push([a, b]); }); G.filter(g => g.E.length > 1).forEach((g, k) => g.E.forEach(([a, b]) => { const d = [(b[0] - a[0]) / g.l, (b[1] - a[1]) / g.l], x = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = 6; for (let t = 0; t <= k; t++) { const o = (t - k / 2) * 5; L(x[0] + d[0] * o - d[1] * s, x[1] + d[1] * o + d[0] * s, x[0] + d[0] * o + d[1] * s, x[1] + d[1] * o - d[0] * s); } })); }
    D.forEach((d, i) => { const s = m.txt?.[i] || (m.len ? text(e, d) : ''); if (!s) return; if (d.g) { c.setLineDash([4, 4]); L(...d.a, ...d.b); c.setLineDash([]); } const n = d.g && Math.abs(d.b[1] - d.a[1]) < Math.abs(d.b[0] - d.a[0]) ? [0, -1] : nrm(d.a, d.b), w = c.measureText(s).width / 2, o = Math.abs(n[0]) * w + Math.abs(n[1]) * fs * .55 + 7 + e.w / 2; T(s, (d.a[0] + d.b[0]) / 2 + n[0] * o, (d.a[1] + d.b[1]) / 2 + n[1] * o); });
    if (v && m.name) { c.font = `italic 400 ${fs * 1.1}px Georgia,"Times New Roman",serif`; v.forEach((p, i) => { const s = names(e)[i]; if (!s || s === ' ') return; const d = dist(M, p) || 1; T(s, p[0] + (p[0] - M[0]) / d * fs * .95, p[1] + (p[1] - M[1]) / d * fs * .95); }); }
    c.restore();
  }
  return { CM, kind, dims, grips, drag, text, show, cm, unit, facts, marks, inner, setAngle, reset, pts, openS, name };
})();
