/* 手書きの読み取り。端末の中だけで計算し、筆跡はどこにも送らない。
   ・数式: 32×32 の絵を小さなニューラルネットで見分け、切り分け → 分数や累乗の組み立てをする
   ・日本語: 線の向き 8 方向の図で見分ける(かな、漢字、英数字)
   重さのファイル(lib/hw-*.json)は、使うときに 1 度だけ読む */
const Hand = (() => {
  const S = 32;
  /* ---- ニューラルネット ---- */
  const nets = {};
  function open(H) { // 8 ビットの重さを、行ごとの倍率で元に戻す
    const b = atob(H.data), L = []; let i = 0; for (const l of H.layers) { const m = l.shape.reduce((a, b) => a * b, 1), W = new Float32Array(m), c = m / l.shape[0]; for (let r = 0; r < l.shape[0]; r++) { const k = l.scale[r]; for (let j = 0; j < c; j++) W[r * c + j] = (b.charCodeAt(i++) << 24 >> 24) * k; } L.push({ ...l, W, B: l.bias && Float32Array.from(l.bias) }); }
    return { labels: H.labels, ix: new Map(H.labels.map((c, i) => [c, i])), L, lm: H.lm };
  }
  function load(k) { return nets[k] ||= Store.file(`lib/hw-${k}.json`).then(open).catch(e => { nets[k] = null; throw e; }); }
  function conv(x, n, l) { // 3×3、まわりを 0 でうめる
    const [co, ci] = l.shape, s = l.s, m = Math.ceil(n / s), N = n + 2, P = new Float32Array(ci * N * N), o = new Float32Array(co * m * m), W = l.W, B = l.B;
    for (let c = 0; c < ci; c++) for (let y = 0; y < n; y++) P.set(x.subarray((c * n + y) * n, (c * n + y + 1) * n), (c * N + y + 1) * N + 1);
    for (let k = 0; k < co; k++) {
      const O = o.subarray(k * m * m, (k + 1) * m * m).fill(B[k]);
      for (let c = 0; c < ci; c++) {
        const w = (k * ci + c) * 9, a = W[w], b = W[w + 1], d = W[w + 2], e = W[w + 3], f = W[w + 4], g = W[w + 5], h = W[w + 6], i = W[w + 7], j = W[w + 8], base = c * N * N;
        for (let y = 0, q = 0; y < m; y++) { let p = base + y * s * N; for (let u = 0; u < m; u++, p += s, q++) O[q] += a * P[p] + b * P[p + 1] + d * P[p + 2] + e * P[p + N] + f * P[p + N + 1] + g * P[p + N + 2] + h * P[p + 2 * N] + i * P[p + 2 * N + 1] + j * P[p + 2 * N + 2]; }
      }
      for (let q = 0; q < O.length; q++) if (O[q] < 0) O[q] = 0;
    }
    return [o, m];
  }
  function dense(x, l) { const [r, c] = l.shape, o = new Float32Array(r), W = l.W; for (let i = 0; i < r; i++) { let a = l.B ? l.B[i] : 0; for (let j = 0, k = i * c; j < c; j++, k++) a += W[k] * x[j]; o[i] = a; } return o; }
  function run(net, x, ext) {
    let n = S, k = 0; for (; net.L[k].t === 'c'; k++) [x, n] = conv(x, n, net.L[k]);
    const ch = x.length / n / n, m = n / 2, v = new Float32Array(ch * m * m + (ext ? ext.length : 0)); let q = 0;
    for (let c = 0; c < ch; c++) for (let y = 0; y < m; y++) for (let u = 0; u < m; u++) { const p = c * n * n + y * 2 * n + u * 2; v[q++] = (x[p] + x[p + 1] + x[p + n] + x[p + n + 1]) / 4; }
    if (ext) v.set(ext, q); x = v; for (; k < net.L.length; k++) x = dense(x, net.L[k]);
    let t = -1e9; for (const a of x) if (a > t) t = a; let z = 0; for (let i = 0; i < x.length; i++) z += Math.exp(x[i] - t); z = Math.log(z) + t; for (let i = 0; i < x.length; i++) x[i] -= z; return x; // log 確率
  }

  /* ---- 入力の図 ---- s = [[x, y, x, y, ...], ...] */
  const bbox = s => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of s) for (let i = 0; i < q.length; i += 2) { if (q[i] < a) a = q[i]; if (q[i] > c) c = q[i]; if (q[i + 1] < b) b = q[i + 1]; if (q[i + 1] > d) d = q[i + 1]; } return [a, b, c, d]; };
  const fit = s => { const [a, b, c, d] = bbox(s), k = (S - 5) / Math.max(c - a, d - b, 1e-6), x = (a + c) / 2, y = (b + d) / 2; return s.map(q => { const o = new Float32Array(q.length); for (let i = 0; i < q.length; i += 2) { o[i] = (q[i] - x) * k + S / 2; o[i + 1] = (q[i + 1] - y) * k + S / 2; } return o; }); };
  function rast(s) {
    const o = new Float32Array(S * S), R = 1.5; for (const p of fit(s)) for (let i = 0, n = p.length / 2; i < Math.max(1, n - 1); i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = n > 1 ? p[i * 2 + 2] : x0, y1 = n > 1 ? p[i * 2 + 3] : y0, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, u0 = Math.max(0, Math.floor(Math.min(x0, x1) - R)), u1 = Math.min(S, Math.ceil(Math.max(x0, x1) + R)), v0 = Math.max(0, Math.floor(Math.min(y0, y1) - R)), v1 = Math.min(S, Math.ceil(Math.max(y0, y1) + R));
      for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) { let X = u + .5 - x0, Y = v + .5 - y0, t = L > 1e-9 ? (X * dx + Y * dy) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; X -= t * dx; Y -= t * dy; const c = Math.min(1, R - Math.sqrt(X * X + Y * Y)); if (c > o[v * S + u]) o[v * S + u] = c; }
    } return o;
  }
  function dirs(s) {
    const o = new Float32Array(8 * S * S); for (const p of fit(s)) for (let i = 0; i + 3 < p.length; i += 2) {
      const x0 = p[i], y0 = p[i + 1], dx = p[i + 2] - x0, dy = p[i + 3] - y0, L = Math.hypot(dx, dy); if (L < 1e-5) continue;
      let g = Math.atan2(dy, dx) / Math.PI * 4; if (g < 0) g += 8; const k0 = Math.floor(g), f = g - k0, k = (k0 & 7) * S * S, k2 = (k0 + 1 & 7) * S * S, n = Math.ceil(L / .5), w = L / n;
      for (let j = 0; j < n; j++) { const t = (j + .5) / n, X = x0 + dx * t - .5, Y = y0 + dy * t - .5, u = Math.floor(X), v = Math.floor(Y), fx = X - u, fy = Y - v; for (let q = 0; q < 4; q++) { const a = u + (q & 1), b = v + (q >> 1); if (a < 0 || b < 0 || a >= S || b >= S) continue; const c = w * (q & 1 ? fx : 1 - fx) * (q >> 1 ? fy : 1 - fy), z = b * S + a; o[k + z] += c * (1 - f); o[k2 + z] += c * f; } }
    } return o;
  }
  const lg = (v, a, b) => Math.max(a, Math.min(b, v)), ext = (s, R) => { const [a, b, c, d] = bbox(s), w = c - a, h = d - b, n = s.length; return [n === 1, n === 2, n === 3, n > 3, lg(Math.log((w + 1e-3) / (h + 1e-3)), -3, 3) / 3, lg(Math.log(Math.max(w, h, 1e-3) / R), -4, 3) / 2].map(Number); };

  /* ==== 数式 ==== */
  const hgt = b => b[3] - b[1], wid = b => b[2] - b[0], cx = b => (b[0] + b[2]) / 2, cy = b => (b[1] + b[3]) / 2, uni = B => [Math.min(...B.map(b => b[0])), Math.min(...B.map(b => b[1])), Math.max(...B.map(b => b[2])), Math.max(...B.map(b => b[3]))];
  const refOf = s => { const d = s.map(q => { const b = bbox([q]); return Math.max(wid(b), hgt(b)); }).sort((a, b) => a - b); return Math.max(d[Math.floor(d.length * .7)], 1e-3); };
  /* 計算で使う字だけに絞ったときの置きかえ(o は 0、l は 1 など) */
  const CALC = new Set([...'0123456789+-=()[]{}./,!xyabcnkpqrsteiolgmhvS', '\\times', '\\div', '\\sqrt', '\\pi', '\\%', '\\theta']), LOOK = { o: '0', l: '1', '|': '1', I: '1', z: '2', '\\Sigma': '', q: '9', g: '9', '\\cup': 'u' };
  const PRIOR = Object.fromEntries([...[...'abcdefghijklmnopqrstuvwyzABDEFGHILMNQRTY'].map(c => [c, -1.1]), ['x', -.3], ['/', -1.5], ['|', -2], ['!', -1.5], [',', -1.2], ['[', -1.5], [']', -1.5], ['{', -2], ['}', -2], ['(', -.3], [')', -.3], ['\\theta', -1.2], ['\\pi', -.3], ['\\%', -.6], ['.', -.3]]);
  const crossing = (p, q) => { const f = (ax, ay, bx, by, x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax); for (let i = 0; i + 3 < p.length; i += 2) for (let j = 0; j + 3 < q.length; j += 2) { const a = f(p[i], p[i + 1], p[i + 2], p[i + 3], q[j], q[j + 1]), b = f(p[i], p[i + 1], p[i + 2], p[i + 3], q[j + 2], q[j + 3]); if (a * b < 0 && f(q[j], q[j + 1], q[j + 2], q[j + 3], p[i], p[i + 1]) * f(q[j], q[j + 1], q[j + 2], q[j + 3], p[i + 2], p[i + 3]) < 0) return true; } return false; };
  const few = q => { const n = q.length / 2, k = Math.ceil(n / 14); if (k < 2) return q; const o = []; for (let i = 0; i < n; i += k) o.push(q[i * 2], q[i * 2 + 1]); o.push(q[n * 2 - 2], q[n * 2 - 1]); return o; };
  function symbols(net, s, only, K = 1, vars, fix) { // 画を記号に切り分ける(書いた順の動的計画法)。K 通りの読み方を、よい順に返す
    const n = s.length, F = s.map(few), X = s.map((_, i) => i && crossing(F[i - 1], F[i]) ? -3 : 0), R = refOf(s), B = s.map(q => bbox([q])), best = [[{ sc: 0 }]], pri = net.labels.map(c => only ? vars && vars.has(c) ? .3 : PRIOR[c] || 0 : 0), junk = net.ix.get('#junk'), dot = net.ix.get('.'), minus = net.ix.get('-'), cache = symbols.memo, okc = net.labels.map((c, k) => k !== junk && (!only || only.has(c))); for (let i = 0; i < n; i++) best.push([]);
    for (let i = 0; i < n; i++) {
      let b = B[i], pen = X[i]; if (best[i].length) for (let m = 1; m <= 4 && i + m <= n; m++) {
        if (m > 1) { const c = B[i + m - 1]; pen -= Math.max(0, c[0] - b[2], b[0] - c[2]) / R * 6; const gap = Math.max(0, c[0] - b[2], b[0] - c[2], c[1] - b[3], b[1] - c[3]); if (gap > R * .75) break; b = uni([b, c]); if (Math.max(wid(b), hgt(b)) > R * 4.5) break; }
        if (m > 1) { if (stack(B, i, m, R)) pen -= 5; } const g = s.slice(i, i + m), key = g.map(idOf).join() + '|' + Math.round(R * 4); let v = cache.get(key); if (!v) { v = run(net, rast(g), ext(g, R)); cache.set(key, v); if (cache.size > 4000) cache.delete(cache.keys().next().value); }
        const fx = fix && fix(g), tiny = m === 1 && Math.max(wid(b), hgt(b)) < R * .24 && ![i - 2, i - 1, i + 1, i + 2].some(k => B[k] && b[2] > B[k][0] - R * .04 && b[0] < B[k][2] + R * .04 && b[3] > B[k][1] - R * .6 && b[1] < B[k][3] + R * .6), T = fx ? [[1, net.ix.get(fx)]] : tiny ? [[-.2, wid(b) > hgt(b) * 3 && wid(b) > R * .12 ? minus : dot]] : []; if (!T.length) for (let k = 0; k < v.length; k++) { const sc = v[k] + pri[k]; if (okc[k] && (T.length < 3 || sc > T[T.length - 1][0])) { T.push([sc, k]); T.sort((x, y) => y[0] - x[0]); if (T.length > 3) T.pop(); } }
        for (const [t, c] of K > 1 ? T.filter(x => x[0] > T[0][0] - 3.5) : T.slice(0, 1)) for (const p of best[i]) { const sc = p.sc + m * Math.max(t, -9) + pen, L = best[i + m]; if (L.length < K || sc > L[L.length - 1].sc) { L.push({ sc, p, i, m, c, v, b, t }); L.sort((x, y) => y.sc - x.sc); if (L.length > K) L.pop(); } }
      }
    }
    return best[n].map(e => { const o = [], sc = e.sc / n; for (; e.p; e = e.p) { const { v, b, i, m, c, t } = e; o.unshift({ c: net.labels[c], p: t, b, k: Array.from({ length: m }, (_, j) => i + j), get alt() { return [...v].map((p, k) => [p, k]).filter(q => okc[q[1]]).sort((x, y) => y[0] - x[0]).slice(0, 7).map(([p, k]) => [net.labels[k], p]); } }); } return { list: o, score: sc, R }; });
  }
  /* 横線の上や下に、離れて縦長の画がある組は、1 つの記号ではなく分数 */
  function stack(B, i, m, R) { for (let k = i; k < i + m; k++) { const f = B[k]; if (wid(f) < R * .35 || hgt(f) > wid(f) * .35) continue; for (let j = i; j < i + m; j++) { const q = B[j]; if (j !== k && hgt(q) > R * .28 && hgt(q) > wid(q) * .5 && (f[1] - q[3] > R * .1 || q[1] - f[3] > R * .1)) return true; } } return false; }
  symbols.memo = new Map(); const ids = new WeakMap(); let idn = 0; const idOf = q => { let v = ids.get(q); if (!v) ids.set(q, v = ++idn); return v; };

  /* 配置から式を組み立てる。node = {t:'num'|'id'|'op'|'frac'|'sqrt'|'sup'|'row', ...} */
  const DESC = new Set([...'gpqyj,', '\\beta', '\\mu', '\\rho', '\\phi']), LOW = new Set([...'acemnorsuvwxz', '\\alpha', '\\pi', '\\sigma', '\\omega', '\\times', '\\epsilon', '\\tau', '\\gamma']), MID = new Set(['+', '-', '=', '\\div', '\\times', '<', '>', '\\le', '\\ge', '\\ne', '\\pm', '\\mp', '\\approx', '\\equiv', '\\sim', '\\rightarrow', '*', '\\infty', ':']);
  const line = q => { const h = Math.max(hgt(q.b), 1e-3); if (LOW.has(q.c)) return [q.b[3], h / .62]; if (DESC.has(q.c)) return [q.b[3] - h * .3, h]; if ('()[]{}|'.includes(q.c) || q.c === '\\int') return [q.b[3] - h * .12, h * .78]; return [q.b[3], h]; };
  function layout(L) {
    L = L.slice(); const N = [];
    for (;;) { // 分数の線: 上にも下にも字があるもの。長い順に
      let hit = null; for (const f of L.filter(q => q.c === '-' && !q.used).sort((a, b) => wid(b.b) - wid(a.b))) { const w = wid(f.b), y = cy(f.b), inn = q => q !== f && (cx(q.b) > f.b[0] - w * .12 && cx(q.b) < f.b[2] + w * .12 || Math.min(q.b[2], f.b[2]) - Math.max(q.b[0], f.b[0]) > wid(q.b) * .2 && (q.b[1] > y || q.b[3] < y)) && wid(q.b) < w * 1.25, U = L.filter(q => inn(q) && cy(q.b) < y), D = L.filter(q => inn(q) && cy(q.b) >= y); if (U.length && D.length) { for (const G of [U, D]) for (let go = true; go;) { go = false; const g = uni(G.map(q => q.b)); for (const q of L) if (q !== f && q.c !== '=' && !G.includes(q) && (G === D ? q.b[1] > y : q.b[3] < y) && Math.max(q.b[0] - g[2], g[0] - q.b[2]) < hgt(q.b) * .35 && Math.min(q.b[3], g[3]) - Math.max(q.b[1], g[1]) > hgt(q.b) * .5 && hgt(q.b) > hgt(g) * .3) { G.push(q); go = true; } } hit = [f, U, D]; break; } f.used = true; }
      if (!hit) break; const [f, U, D] = hit, S = new Set([f, ...U, ...D]); L = L.filter(q => !S.has(q)); L.push({ c: '#', b: uni([f, ...U, ...D].map(q => q.b)), y: cy(f.b), n: { t: 'frac', a: layout(U), b: layout(D), q: f } });
    }
    for (const r of L.filter(q => q.c === '\\sqrt').sort((a, b) => wid(b.b) - wid(a.b))) {
      if (!L.includes(r)) continue; const b = r.b, h = hgt(b), I = L.filter(q => q !== r && cx(q.b) > b[0] + Math.min(h * .3, wid(b) * .3) && cx(q.b) < b[2] + h * .12 && cy(q.b) > b[1] - h * .05 && cy(q.b) < b[3] + h * .3), T = L.filter(q => q !== r && !I.includes(q) && /^\d$/.test(q.c) && cx(q.b) > b[0] - h * .4 && cx(q.b) < b[0] + h * .4 && q.b[3] < b[1] + h * .65 && hgt(q.b) < h * .5), S = new Set([r, ...I, ...T]);
      L = L.filter(q => !S.has(q)); L.push({ c: '#', b: uni([r, ...I].map(q => q.b)), y: cy(b), n: { t: 'sqrt', a: layout(I), k: T.length ? layout(T) : null, q: r } });
    }
    L.sort((a, b) => a.b[0] - b.b[0] || cx(a.b) - cx(b.b)); let base = null, i = 0; const row = [];
    const rel = q => { if (!base) return 0; const [B, E] = base; if (q.c === '#') { const m = q.y; return m < B - E * .95 && q.b[3] < B - E * .35 ? 1 : 0; } if (MID.has(q.c) && q.c !== '\\times' || q.c === '\\times') { const m = cy(q.b); return m < B - E * .92 ? 1 : m > B + E * .1 ? -1 : 0; } if (q.c === '.' || q.c === ',') return cy(q.b) < B - E * .95 ? 1 : 0; const [b, e] = line(q); return b < B - E * .38 && q.b[1] < B - E * .7 && !(e > E * .95 && b > B - E * .55) ? 1 : b > B + E * .22 && q.b[1] > B - E * .62 && e < E * .85 ? -1 : 0; };
    while (i < L.length) {
      const q = L[i], r = row.length ? rel(q) : 0;
      if (r && row.length && !(row[row.length - 1].t === 'op' && r > 0)) { const G = []; while (i < L.length && rel(L[i]) === r) G.push(L[i++]); row.push({ t: r > 0 ? 'sup' : 'sub', a: layout(G) }); continue; }
      if (q.c === '#') { row.push(q.n); if (!base) base = null; } else { row.push({ t: /^\d$/.test(q.c) ? 'num' : MID.has(q.c) ? 'op' : 'id', c: q.c, q }); if (!MID.has(q.c) && !'.,'.includes(q.c)) { const [b, e] = line(q); base = base && !/^\d$/.test(q.c) ? [b * .5 + base[0] * .5, e * .4 + base[1] * .6] : [b, e]; } }
      i++;
    }
    return { t: 'row', L: row };
  }
  /* 文脈での読み直し: 数字にはさまれた x は ×、まん中の点は ・、など。calc=計算の式として読む */
  const digit = n => n && n.t === 'num', end = n => n && (n.t === 'num' || n.t === 'frac' || n.t === 'sqrt' || n.t === 'sup' || n.t === 'id' && (n.c === ')' || n.c === '\\pi' || /^[a-z]$/.test(n.c)));
  const lone = r => r.L.some((n, i, L) => { const b = L[i + 1]; return ['a', 'b', 'k'].some(k => n[k] && n[k].L && lone(n[k])) || n.c === 'x' && !(end(L[i - 1]) && b && (b.t === 'num' || b.t === 'frac' || b.t === 'sqrt' || b.c === '(' || b.c === '\\pi')); }); // かけ算ではありえない x があるか
  function tidy(r, calc, vars, sub) {
    if (!sub) tidy.hv = lone(r); const L = r.L; for (const n of L) { if (n.a) tidy(n.a, calc, vars, 1); if (n.b) tidy(n.b, calc, vars, 1); if (n.k) tidy(n.k, calc, vars, 1); }
    for (let i = 0; i < L.length; i++) {
      const n = L[i], a = L[i - 1], b = L[i + 1], set = c => { n.c = c; n.t = /^\d$/.test(c) ? 'num' : MID.has(c) ? 'op' : 'id'; };
      if (n.t === 'id' && LOOK[n.c] && (calc || digit(a) || digit(b)) && !(n.c === 'l' && b && (b.c === 'o' || b.c === '0' || b.c === 'n'))) set(LOOK[n.c]);
      if (n.c === 'x' || n.c === '\\times') { const e = end(a), s = b && (b.t === 'num' || b.t === 'frac' || b.t === 'sqrt' || b.c === '(' || b.c === '\\pi' || b.t === 'op' && b.c === '-'); if (n.c === '\\times' && !(e && b && b.t !== 'op' && b.t !== 'sup')) { if (!(e && b)) set('x'); } else if (n.c === 'x' && e && s && b.c !== '-' && !vars.has('x') && (!tidy.hv || (digit(a) || a.c === ')' || a.t === 'frac') && (digit(b) || b.t === 'frac'))) set('\\times'); }
      if (n.c === '.' && calc) { const h = n.q && a && a.q ? (a.q.b[3] - cy(n.q.b)) / Math.max(hgt(a.q.b), 1e-3) : 0; if (h > .32 && end(a)) set('\\times'); }
      if (n.c === ',' && calc) { if (digit(a) && digit(b) && digit(L[i + 2]) && digit(L[i + 3]) && !digit(L[i + 4])) L.splice(i--, 1); else if (digit(a) && digit(b)) set('.'); else L.splice(i--, 1); }
      if (calc && (n.c === '[' || n.c === '{')) set('('); if (calc && (n.c === ']' || n.c === '}')) set(')');
    }
    const w = L.map(n => n.t === 'id' && /^[a-z]$/.test(n.c) ? n.c : n.c === '1' ? 'l' : n.c === '0' ? 'o' : n.c === '9' ? 'g' : n.c === '5' ? 's' : '?').join(''); for (const f of ['sin', 'cos', 'tan', 'log', 'ln']) { let k = w.lastIndexOf(f); while (k >= 0) { if (L.slice(k, k + f.length).some(n => n.t === 'id')) L.splice(k, f.length, { t: 'fn', c: f, q: L[k].q }); k = k ? w.lastIndexOf(f, k - 1) : -1; } }
    return r;
  }
  const strange = (r, vars) => r.L.some(n => ['a', 'b', 'k'].some(k => n[k] && n[k].L && strange(n[k], vars)) || n.t === 'id' && /^[a-zA-Z]$|theta/.test(n.c) && !vars.has(n.c) || n.t === 'sub' || n.c === ',');
  function tex(r) { return r.L.map((n, i) => { switch (n.t) { case 'frac': return `\\frac{${tex(n.a)}}{${tex(n.b)}}`; case 'sqrt': return n.k ? `\\sqrt[${tex(n.k)}]{${tex(n.a)}}` : `\\sqrt{${tex(n.a)}}`; case 'sup': return `^{${tex(n.a)}}`; case 'sub': return `_{${tex(n.a)}}`; case 'fn': return `\\${n.c} `; default: return n.c.length > 1 && n.c[0] === '\\' && /[a-z]$/i.test(n.c) ? n.c + ' ' : n.c; } }).join('').trim(); }
  function read(net, s, o = {}) { // s = 書いた順の画。o.ok(row) が例外を出さない読み方を優先する
    const n = s.length, free = o.calc ? [] : symbols(net, s, null, 1, null, o.fix), C = symbols(net, s, CALC, o.ok ? 40 : 1, o.vars, o.fix); if (!C.length) return null; let hit = null;
    const TALL = /^[\dbdfhklABDEFGHILMNQRTY]$/, big = L => { const t = L.filter(q => TALL.test(q.c)).map(q => hgt(q.b)).sort((a, b) => a - b); if (!t.length) return L; const h = t[Math.floor(t.length / 2)]; return L.map(q => /^[scvwzu]$/.test(q.c) && hgt(q.b) > h * .92 ? { c: q.c.toUpperCase(), p: q.p, b: q.b, k: q.k, alt: q.alt } : q); }; // S と s などは、まわりの字との大きさで決める
    const mk = (x, calc) => { x = { ...x, list: calc ? x.list : big(x.list) }; const r = tidy(layout(x.list), calc, o.vars || new Set()); return { row: r, tex: tex(r), score: x.score, calc, list: x.list }; };
    if (o.ok) { // 計算できて、知らない文字が無い読み方を優先する(少し点が低くてもよい)
      const T = C.filter(x => x.score > C[0].score - 5 / n).map(x => mk(x, true)), go = (L, strict) => { for (const r of L) try { r.val = o.ok(r.row, strict); return r; } catch (e) { r.err = e; } }; const odd = r => strange(r.row, o.vars || new Set());
      hit = go(T.filter(r => !odd(r)), true) || go(T.filter(r => odd(r) && r.score > C[0].score - 2.5 / n - .1), true) || go(T.slice(0, 6), false) || T[0];
    } else hit = mk(C[0], true);
    return !free.length || hit.score > free[0].score - .35 ? hit : mk(free[0], false);
  }

  /* ==== 日本語(1 行) ==== */
  const SMALL = Object.fromEntries([...'あいうえおつやゆよわアイウエオツヤユヨワカケ'].map((c, i) => [c, 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ'[i]]));
  function pieces(s) { // 横に重なる画をまとめた、切れ目の候補
    const B = s.map((q, i) => ({ b: bbox([q]), k: [i] })).sort((a, b) => a.b[0] - b.b[0]), o = []; for (const q of B) { const p = o[o.length - 1], ov = p ? Math.min(p.b[2], q.b[2]) - q.b[0] : -1; if (p && ov > Math.min(wid(p.b), wid(q.b)) * .3 + .01) { p.b = uni([p.b, q.b]); p.k.push(...q.k); } else o.push({ b: q.b.slice(), k: q.k.slice() }); } for (const p of o) p.k.sort((a, b) => a - b); return o;
  }
  const lineH = P => { const h = P.map(p => Math.max(hgt(p.b), wid(p.b) * .8)).sort((a, b) => a - b), all = uni(P.map(p => p.b)); return Math.max(h[Math.floor(h.length * .75)], Math.min(hgt(all), h[h.length - 1]) * .8, 1e-3); };
  /* 1 文字の候補。同じ画なら計算し直さない */
  const memoT = new Map(); function charOf(net, s, k) { const g = k.map(i => s[i]), key = g.map(idOf).join(); let v = memoT.get(key); if (!v) { const p = run(net, dirs(g)); v = []; for (let i = 0; i < p.length; i++) if (v.length < 8 || p[i] > v[v.length - 1][1]) { v.push([net.labels[i], p[i]]); v.sort((a, b) => b[1] - a[1]); if (v.length > 8) v.pop(); } memoT.set(key, v); if (memoT.size > 6000) memoT.delete(memoT.keys().next().value); } return v; }
  /* 言葉のつながり: 前の字のあとに来やすい字ほど点が高い(net.lm。数が小さいほど、よく出る) */
  function lmOf(net) { if (net.lmx) return net.lmx; const L = net.lm || { b: {}, u: {} }, u = new Map(); for (const k in L.u) for (const c of L.u[k]) u.set(c, +k); const m = new Map(), row = a => { let r = m.get(a); if (!r) { r = new Map(); let q = 0; for (const c of L.b[a] || '') if (c >= '0' && c <= '9') q = +c; else r.set(c, q); m.set(a, r); } return r; }; return net.lmx = (a, c) => { if (!u.has(c)) return a && /\d/.test(a) && /\d/.test(c) ? 1 : a && /[0-9A-Za-z]/.test(a) === /[0-9A-Za-z]/.test(c) ? 0 : -.5; const v = row(a && u.has(a) ? a : '^').get(c); return .42 * (5.2 - (v ?? Math.min(13, u.get(c) + 2.2))); }; }
  const TWIN = { 一: 'ー-', 'ー': '一-', '-': 'ー一', へ: 'ヘ', べ: 'ベ', ぺ: 'ペ' };
  function* textSteps(net, s) { // 少しずつ進める(書いている間も重くしない)
    const P = pieces(s), n = P.length; if (!n) return null; const H = lineH(P), lm = lmOf(net), best = [[{ sc: 0, c: '' }]]; for (let i = 0; i < n; i++) best.push([]); const top = Math.min(...P.map(p => p.b[1])), bot = Math.max(...P.map(p => p.b[3]));
    for (let i = 0; i < n; i++) { let b = P[i].b, k = [], gap = 0; if (best[i].length) for (let m = 1; m <= 6 && i + m <= n; m++) {
      const q = P[i + m - 1]; if (m > 1) gap = Math.max(gap, q.b[0] - b[2]); b = m > 1 ? uni([b, q.b]) : q.b; k = [...k, ...q.k].sort((x, y) => x - y); if (m > 1 && wid(b) > H * 1.4 || gap > H * .55) break;
      const w = wid(b), h = hgt(b), z = Math.max(w, h), low = cy(b) > bot - H * .42; let C;
      if (z < H * .34 && k.length <= 2) { C = k.length === 1 ? low ? [[w > H * .1 && h > H * .1 ? '、' : '。', -.6], ['。', -1], ['、', -1], ['.', -1.4], [',', -1.8]] : [[w > h * 1.8 ? '-' : '・', -.6], ['ー', -2.5]] : [['。', -1.5], ['、', -2.5]]; if (k.length === 1 && w > H * .08 && h > H * .08) { const v = charOf(net, s, k); if ('。oO0○'.includes(v[0][0])) C = low ? [['。', -.1]] : [['゜', -3]]; } }
      else { const v = charOf(net, s, k), rz = z / H, cs = Math.min(5, Math.max(0, rz - .68) * 14 + (b[3] > bot - H * .42 && b[1] > top + H * .18 ? 0 : 3)), cb = Math.min(2.5, Math.max(0, .86 - rz) * 10); C = []; for (const [c, p] of v) { if (p < v[0][1] - 5.5) break; if (SMALL[c] && !/[カケ]/.test(c)) { C.push([c, p - cb], [SMALL[c], p - cs]); } else C.push([c, p]); if (TWIN[c]) for (const t of TWIN[c]) C.push([t, p - .1]); } yield; }
      { const o = i && P[i - 1].b; if (o && b[1] < bot - H * .4) C = C.map(([c, p]) => '、,。.'.includes(c) ? [c, p - 4] : [c, p]); } // 読点と句点は、行の下のほうだけ(「い」の 2 画目や「っ」を読点にしない)
      const r = w / H, pen = (r > 1.15 ? (r - 1.15) * 6 : 0) + gap / H * 2.2, L = best[i + m];
      for (const [c, p] of C) { let t = null; for (const a of best[i]) { const sc = a.sc + (m * .5 + .5) * Math.max(p, -9) - pen + lm(a.c, c); if (!t || sc > t.sc) t = { sc, from: a, i, m, k, b, C, c, p }; } const o = L.find(x => x.c === c); if (o) { if (t.sc > o.sc) Object.assign(o, t); } else L.push(t); } L.sort((x, y) => y.sc - x.sc); L.length = Math.min(L.length, 14);
    } }
    if (!best[n].length) return null; const o = []; for (let e = best[n][0]; e.from; e = e.from) o.unshift({ c: e.c, alt: [...new Set(e.C.map(x => x[0]))].slice(0, 9), p: e.p, b: e.b, k: e.k });
    const ty = c => !c ? '' : /\d/.test(c) ? 'd' : /[A-Za-z]/.test(c) ? 'a' : ''; o.forEach((q, i) => { const near = ty(o[i - 1]?.c) + ty(o[i + 1]?.c); if (/^[0oO○]$/.test(q.c)) q.c = /d/.test(near) ? '0' : /a/.test(near) ? 'o' : q.c; if (/^[lI|]$/.test(q.c) && /d/.test(near)) q.c = '1'; if (q.c === 'ー' && /d|a/.test(ty(o[i - 1]?.c))) q.c = '-'; });
    return { s: o.map((q, i) => (i && q.b[0] - o[i - 1].b[2] > H * (/\d/.test(q.c) && /\d/.test(o[i - 1].c) ? 1.3 : .75) && /[a-zA-Z\d]/.test(q.c + o[i - 1].c) ? ' ' : '') + q.c).join(''), list: o, score: o.reduce((a, q) => a + q.p, 0) / o.length, H, b: uni(P.map(p => p.b)) };
  }
  function text(net, s) { const g = textSteps(net, s); for (;;) { const r = g.next(); if (r.done) return r.value; } }
  const text_ = async (net, s, stop) => { const g = textSteps(net, s); let t = performance.now(); for (;;) { const r = g.next(); if (r.done) return r.value; if (performance.now() - t > 8) { await new Promise(f => setTimeout(f, 0)); if (stop && stop()) return null; t = performance.now(); } } };
  /* いくつもの行に分ける */
  function lines(s) {
    const B = s.map((q, i) => ({ b: bbox([q]), i })), H = refOf(s), L = []; for (const q of B.slice().sort((a, b) => cy(a.b) - cy(b.b))) { const f = L.map(l => [Math.min(l.b[3], q.b[3]) - Math.max(l.b[1], q.b[1]), l]).sort((a, b) => b[0] - a[0])[0]; if (f && f[0] > Math.min(hgt(q.b), hgt(f[1].b)) * .4 - .01) { f[1].k.push(q.i); f[1].b = uni([f[1].b, q.b]); } else L.push({ b: q.b.slice(), k: [q.i] }); }
    L.sort((a, b) => a.b[1] - b.b[1]); const o = []; for (const l of L) { const p = o[o.length - 1]; if (p && (hgt(l.b) < H * .45 || hgt(p.b) < H * .45) && l.b[1] - p.b[3] < H * .3) { p.k.push(...l.k); p.b = uni([p.b, l.b]); } else o.push(l); } return o.map(l => ({ b: l.b, k: l.k.sort((a, b) => a - b) }));
  }

  return { text, text_, lines, load, open, run, rast, dirs, ext, bbox, symbols, layout, tidy, tex, read };
})();
