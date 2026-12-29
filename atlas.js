/* atlas.js: 地図。境界線のデータ(lib/*.json)と重ねる情報(atlas-data.js)は、地図を使うときだけ読み込む。
   元のデータは経度と緯度。図法と範囲に合わせて点を写し、できた線は使い回す。経度は日本を真ん中にするため -30〜330 で持つ。 */
const Atlas = (() => {
  const { add, sect, lines, f1 } = Mat.kit, RD = Math.PI / 180, W0 = 520, SEA = '#dcedfa', LAND = '#f7f3e6', LINE = '#5b6470', BLUE = '#2f6fb8';
  const FILE = { w: 'lib/world.json', t: 'lib/theme.json', a: 'lib/admin.json', j: 'lib/japan.json', m: 'lib/muni.json' }, got = {}, jobs = {}, out = {};
  const hold = f => { let v; return () => v ??= f(); };

  /* ---- 読み込み。線は差分で入っているので、経度と緯度に戻す ---- */
  function topo(t, big) {
    const a = t.a.map(r => { const o = new Float32Array(r.length); let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o[i] = x * t.s[0] + t.o[0]; o[i + 1] = y * t.s[1] + t.o[1]; } return o; });
    const own = a.map(() => []), g = t.g.map(([q, P], i) => { const rings = Array.isArray(P[0]?.[0]) ? P : P.map(r => [r]); for (const p of rings) for (const r of p) for (const k of r) { const u = own[k < 0 ? ~k : k]; if (u[u.length - 1] !== i) u.push(i); } return { q, P: rings }; });
    return { a, g, own, big: big || ((x, y) => x !== y) };
  }
  const read = f => Store.file(f);
  const load = k => jobs[k] = jobs[k] || (k === 'd' ? script('atlas-data.js') : read(FILE[k]).then(j => {
    if (k === 'w') got.w = { c: topo(j.c), l: topo(j.l), r: topo(j.r), cap: j.cap }; else if (k === 't') got.t = { k: topo(j.k), z: topo(j.z), p: topo(j.p) };
    else { got[k] = topo(j); if (k === 'm') { const g = got.m.g; got.m.big = (a, b) => g[a].q[1] !== g[b].q[1]; } if (k === 'j') got.j.biwa = j.biwa; }
  })).catch(e => { delete jobs[k]; throw e; });
  const has = k => k === 'd' ? !!out.data : !!got[k];

  /* ---- 図法。経度と緯度から、向こう側にあるかと位置を返す ---- */
  const PJ = {
    eq: v => (x, y) => [(x - v.l0) * RD * v.c, -y * RD, 1],
    mer: v => (x, y) => [(x - v.l0) * RD, -Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, y)) * RD / 2)), 1],
    mol: v => (x, y) => { let t = y * RD; if (Math.abs(y) > 89.9) t = Math.sign(y) * Math.PI / 2; else { const s = Math.PI * Math.sin(t); for (let i = 0; i < 8; i++) t -= (2 * t + Math.sin(2 * t) - s) / (2 + 2 * Math.cos(2 * t) || 1); } return [2 * Math.SQRT2 / Math.PI * (x - v.l0) * RD * Math.cos(t), -Math.SQRT2 * Math.sin(t), 1]; }
  };
  for (const [k, f] of [['laea', c => Math.sqrt(2 / Math.max(1e-6, 1 + c))], ['aeq', c => { const a = Math.acos(Math.max(-1, Math.min(1, c))); return a < 1e-6 ? 1 : a / Math.sin(a); }], ['ort', () => 1]]) PJ[k] = v => {
    const s0 = Math.sin(v.p0 * RD), c0 = Math.cos(v.p0 * RD); return (x, y) => { const l = (x - v.l0) * RD, s = Math.sin(y * RD), c = Math.cos(y * RD), cl = Math.cos(l), d = s0 * s + c0 * c * cl, z = f(d); let X = c * Math.sin(l) * z, Y = -(c0 * s - s0 * c * cl) * z; if (k === 'ort' && d < 0) { const r = Math.hypot(X, Y) || 1; X /= r; Y /= r; } return [X, Y, k === 'ort' ? d : k === 'aeq' ? 1 : d + .6]; };
  };
  const REG = { ea: ['東アジア', 73, 17, 149, 54], sea: ['東南アジア', 91, -11.5, 142, 29], sa: ['南アジア', 60, 4, 98, 39], wa: ['西アジア', 25, 11, 64, 44], ca: ['中央アジア', 45, 33, 90, 56], as: ['アジア全体', 28, -11, 148, 60], er: ['ユーラシア', -12, 6, 148, 62], eu: ['ヨーロッパ', -12, 35, 44, 71], we: ['西ヨーロッパ', -11, 41.5, 19, 60], me: ['地中海のまわり', -10, 27.5, 42, 48], ru: ['ロシアと周りの国', 25, 38, 180, 75], af: ['アフリカ', -19, -36, 53, 38], na: ['北アメリカ', 205, 8, 303, 74], cc: ['中央アメリカ・カリブ海', 243, 6, 302, 33], sm: ['南アメリカ', 277, -56, 327, 13], oc: ['オセアニア', 112, -48, 212, 20], pa: ['太平洋', 110, -50, 295, 62], at: ['大西洋', -95, -48, 22, 66], io: ['インド洋', 22, -46, 128, 32] };
  const mem = new Map(), memo = (k, f) => { let v = mem.get(k); if (v) mem.delete(k); else v = f(); mem.set(k, v); if (mem.size > 40) mem.delete(mem.keys().next().value); return v; };

  /* 見える範囲: v = {図法, 中心, 枠}, 紙の上の位置 at(経度, 緯度), 大きさ W, H */
  function frame(k, v, box, maxH = 470, Wm = W0) {
    const f = PJ[k](v); let b; if (k === 'aeq' || k === 'ort') { const r = k === 'aeq' ? Math.PI : 1; b = [-r, -r, r, r]; } else { b = [1e9, 1e9, -1e9, -1e9]; const N = 24; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { if (i % N && j % N) continue; const [x, y] = f(box[0] + (box[2] - box[0]) * i / N, box[1] + (box[3] - box[1]) * j / N); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } }
    const s = Math.min(Wm / (b[2] - b[0]), maxH / (b[3] - b[1])), W = (b[2] - b[0]) * s, H = (b[3] - b[1]) * s, wrap = k === 'laea' || k === 'aeq' || k === 'ort';
    return { k, W, H, s, wrap, box, f, raw: (x, y) => { const p = f(x, y); return [(p[0] - b[0]) * s, (p[1] - b[1]) * s, p[2]]; }, at(x, y) { if (!wrap) { const m = (box[0] + box[2]) / 2; while (x < m - 180) x += 360; while (x > m + 180) x -= 360; } return this.raw(x, y); } };
  }
  /* 線を紙の上に写す。塗る形は国ごと、線は海岸と境を分けて 1 本ずつ */
  const shapes = (key, T, F, tol, only) => memo(key + tol, () => {
    const n = T.a.length, A = new Array(n), use = new Uint8Array(n), coast = new Path2D(), line = new Path2D(), thin = new Path2D(), G = [];
    const arc = i => { if (A[i]) return A[i]; const r = T.a[i], o = [], m = r.length; let lx = 1e9, ly = 1e9, see = false, b = [1e9, 1e9, -1e9, -1e9]; for (let j = 0; j < m; j += 2) { const [x, y, z] = F.raw(r[j], r[j + 1]); if (z > 0) see = true; if (j && j < m - 2 && Math.abs(x - lx) < tol && Math.abs(y - ly) < tol) continue; o.push(x, y, z > 0 ? r[j] <= -29.99 || r[j] >= 329.99 || r[j + 1] < -89.5 ? 2 : 1 : 0); lx = x; ly = y; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } return A[i] = { o, see, b }; };
    const pass = F.shift || [0];
    T.g.forEach((g, i) => { if (only && !only(g)) return; let path = null; const rings = [];
      for (const P of g.P) { let see = false, b = [1e9, 1e9, -1e9, -1e9]; for (const k of P[0]) { const a = arc(k < 0 ? ~k : k); see = see || a.see; b = [Math.min(b[0], a.b[0]), Math.min(b[1], a.b[1]), Math.max(b[2], a.b[2]), Math.max(b[3], a.b[3])]; } if (!see || b[3] < -4 || b[1] > F.H + 4 || !pass.some(d => b[2] + d > -4 && b[0] + d < F.W + 4)) continue;
        path = path || new Path2D(); for (const r of P) { const q = []; for (const k of r) { const o = arc(k < 0 ? ~k : k).o, m = o.length; use[k < 0 ? ~k : k] = 1; if (k < 0) for (let j = m - 3 - (q.length ? 3 : 0); j >= 0; j -= 3) q.push(o[j], o[j + 1]); else for (let j = q.length ? 3 : 0; j < m; j += 3) q.push(o[j], o[j + 1]); } path.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) path.lineTo(q[j], q[j + 1]); path.closePath(); rings.push(q); } }
      if (path) G.push({ i, q: g.q, path, rings });
    });
    for (let i = 0; i < n; i++) if (use[i]) { const o = A[i].o, w = only ? T.own[i].filter(k => only(T.g[k])) : T.own[i], P = w.length < 2 ? coast : T.big(w[0], w[1]) ? line : thin; let pen = false; for (let j = 0; j < o.length; j += 3) { const ok = o[j + 2] && !(j && o[j + 2] === 2 && o[j - 1] === 2); if (ok && pen) P.lineTo(o[j], o[j + 1]); else P.moveTo(o[j], o[j + 1]); pen = !!o[j + 2]; } }
    return { G, coast, line, thin };
  });
  const strokeOf = (key, T, F, tol, only) => memo(key + tol, () => { const P = new Path2D(); T.g.forEach(g => { if (only && !only(g)) return; for (const p of g.P) for (const r of p) for (const k of r) { const a = T.a[k < 0 ? ~k : k]; let on = false, lx, ly; for (let j = 0; j < a.length; j += 2) { const [x, y, z] = F.raw(a[j], a[j + 1]); if (z <= 0 || (on && Math.abs(x - lx) > F.W / 2)) { on = z > 0; if (on) P.moveTo(x, y); lx = x; ly = y; continue; } if (on && Math.abs(x - lx) < tol && Math.abs(y - ly) < tol && j < a.length - 2) continue; on ? P.lineTo(x, y) : P.moveTo(x, y); on = true; lx = x; ly = y; } } }); return P; });
  /* となり同士が同じ色にならない色分け */
  const RC = ['#bfe0f5', '#ffe19a', '#c4e8b8', '#ffc9cf', '#dacdf6', '#ffd2ac'];
  const tint = T => T.tint = T.tint || (() => { const nb = T.g.map(() => new Set()); for (const o of T.own) if (o.length > 1) { nb[o[0]].add(o[1]); nb[o[1]].add(o[0]); } const c = []; T.g.forEach((_, i) => { const u = new Set([...nb[i]].map(j => c[j])), free = [0, 1, 2, 3, 4, 5].filter(k => !u.has(k)); c[i] = free.length ? free[i % Math.min(4, free.length)] : 5; }); return c; })();

  /* ---- 名前。重なるときは書かない ---- */
  function names(p, F, W, H) {
    const B = [], hit = b => b[0] < 1 || b[2] > W - 1 || b[1] < 1 || b[3] > H - 1 || B.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), wd = (s, f) => [...s].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? .56 : 1), 0) * f;
    const put = (s, x, y, f, o = {}) => { const w = wd(s, f) / 2 + 1; for (const [dx, al] of o.dot ? [[5, 'left'], [-5, 'right']] : [[0, 'center']]) { const cx = al === 'center' ? x : x + dx + (al === 'left' ? w : -w), b = [cx - w, y - f * .58, cx + w, y + f * .58]; if (hit(b)) continue; B.push(b); p.T(s, x + dx, y, f, { halo: 1, al, ...o }); return true; } return false; };
    return { put, take: (x, y, r) => B.push([x - r, y - r, x + r, y + r]) };
  }
  const near = (F, x, y) => { const q = F.at(x, y); return q[2] > 0 && q[0] > 2 && q[0] < F.W - 2 && q[1] > 2 && q[1] < F.H - 2 ? q : null; };
  function points(p, F, N, key, fs) {
    const [, m, L] = out.data.pts[key], C = out.data.CC, col = { r: BLUE, s: BLUE, m: '#7a4a1e', d: '#8a6410', '^': '#b3261e', o: '#6a3fc4', '*': '#b3261e', '.': 'ink', x: 'ink', q: '#b3541e', b: '#b3261e' }[m]; const T = [];
    for (const [n, x, y] of L) { const q = near(F, x, y); if (!q) continue; const [X, Y] = q; let s = n;
      if (m === '^') p.P([X, Y - 4, X + 4, Y + 3, X - 4, Y + 3], { f: '#e2574c', w: .4 }); else if (m === '*') p.C(X, Y, 2.8, { f: '#d92b2b', c: '#ffffff', w: .4 }); else if (m === '.') p.C(X, Y, 2, { f: 'ink', s: 0 }); else if (m === 'o') p.C(X, Y, 3, { f: '#ffffff', c: '#6a3fc4', w: .8 }); else if (m === 'b') p.D(`M${f1(X - 3.5)} ${f1(Y - 3.5)}l7 7m0-7l-7 7`, { c: '#d92b2b', w: 1.2 }); else if (m === 'q') p.E(X, Y, 11, 7, { f: '#ff9d5c', a: .55, s: 0 }); else if (m === 'x') { const [t, ...r] = n.split(' '); p.R(X - 3, Y - 3, 6, 6, { f: C[t][0], c: '#ffffff', w: .4 }); s = r.join(' '); }
      T.push([s, X, Y]); }
    for (const [s, X, Y] of T) if (!'mdrsq'.includes(m)) N.take(X, Y, 2.5); for (const [s, X, Y] of T) N.put(s, X, Y, fs, { c: col, dot: !'mdrsq'.includes(m), b: 'mdq'.includes(m), i: m === 's' });
  }
  function ways(p, F, N, key, fs) {
    const D = out.data, L = D.lines[key][1]; for (const [n, k, P] of L) { const pts = smooth(P, F); if (pts.length < 2) continue; const c = D.LC[k][0], thin = k === 'v'; let run = []; const go = last => { if (run.length > 3) { const m = run.length; p.L(run, { c, aw: thin ? 1.3 : key === 'shin' ? 2.2 : 2.4 }); if (last && !thin && key !== 'shin') { const i = Math.max(0, m - 8); p.A(run[i], run[i + 1], run[m - 2], run[m - 1], { c, w: 1.4, h: 9 }); } } run = []; }; pts.forEach(q => { if (q[2] > 0) run.push(q[0], q[1]); else go(false); }); go(true); }
    for (const [n, k, P] of L) { const pts = smooth(P, F); if (key === 'shin') continue; for (const t of [.5, .35, .65, .2, .8]) { const q = pts[Math.floor((pts.length - 1) * t)]; if (q && q[2] > 0 && N.put(n, q[0], q[1] - (k === 'v' ? 0 : 8), fs, { c: D.LC[k][0], b: k !== 'v' })) break; } }
  }
  function smooth(P, F) { // 通る点をなめらかにつなぐ
    let last = null; const Q = P.map(([x, y]) => { if (last !== null) { while (x - last > 180) x -= 360; while (x - last < -180) x += 360; } last = x; return [x, y]; }), o = []; const n = Q.length, g = i => Q[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 10; j++) { const t = j / 10, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], h = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); o.push(F.at(h(0), h(1))); } o.push(F.at(...Q[n - 1]));
    for (let i = 1; i < o.length; i++) if (Math.abs(o[i][0] - o[i - 1][0]) > F.W * .5) o[i - 1] = [o[i - 1][0], o[i - 1][1], 0]; return o;
  }
  function grid(p, F, d) {
    const [a, b, c, e] = F.wrap && (F.k === 'aeq' || F.k === 'ort') ? [-180, -90, 180, 90] : F.k === 'laea' ? [F.box[0] - 40, Math.max(-88, F.box[1] - 20), F.box[2] + 40, Math.min(88, F.box[3] + 20)] : F.box, one = (n, f, o) => { let r = []; const go = () => { if (r.length > 3) p.L(r, o); r = []; }; for (let i = 0; i <= n; i++) { const q = F.raw(...f(i / n)); if (q[2] > 0) r.push(q[0], q[1]); else go(); } go(); };
    for (let x = Math.ceil(a / d) * d; x <= c; x += d) { const z = ((x + 180) % 360 + 360) % 360 - 180; one(90, t => [x, b + (e - b) * t], z === 0 || z === -180 ? { c: '#d92b2b', w: .5, d: z !== 0 } : { c: '#8796a8', w: .28 }); }
    for (let y = Math.ceil(b / d) * d; y <= e; y += d) one(180, t => [a + (c - a) * t, y], y === 0 ? { c: '#d92b2b', w: .6 } : { c: '#8796a8', w: .28 });
  }

  /* ---- 数字での色分け ---- */
  const RAMP = { b: ['#e6f0fb', '#bcd7f2', '#88b8e8', '#4f8fd4', '#1f5fa8'], r: ['#fdebe6', '#f9c6ba', '#f19a89', '#dc6553', '#a8321f'], g: ['#e9f6e6', '#c2e6bb', '#8fcf8b', '#4fab5c', '#1d7a3c'], o: ['#fff3dc', '#ffdca6', '#ffbd66', '#ee9330', '#b8650f'] }, RN = [['b', '青'], ['r', '赤'], ['g', '緑'], ['o', 'オレンジ']];
  const nice = v => { const a = Math.abs(v); return a >= 1e8 ? +(v / 1e8).toPrecision(3) + '億' : a >= 1e4 ? +(v / 1e4).toPrecision(3) + '万' : String(+v.toPrecision(3)); };
  function rank(V, c, unit = '', fix) { // V: Map(id, 数)
    const S = [...V.values()].filter(Number.isFinite).sort((a, b) => a - b), u = [...new Set(S)], n = Math.min(5, u.length), cut = fix ? [...fix] : []; if (!fix) for (let i = 1; i < n; i++) cut.push(n === u.length ? u[i] : S[Math.floor(S.length * i / n)]); const R = RAMP[c] || RAMP.b, pick = i => R[n === 1 ? 3 : Math.round(i * 4 / (n - 1))], at = v => { let i = 0; while (i < cut.length && v >= cut[i]) i++; return i; };
    return { of: id => Number.isFinite(V.get(id)) ? pick(at(V.get(id))) : null, key: n ? Array.from({ length: n }, (_, i) => [pick(i), (i ? nice(cut[i - 1]) : '') + (!fix && n === u.length ? (i ? '' : nice(u[0])) : '〜' + (i < n - 1 ? nice(cut[i]) : '')) + unit]).reverse() : [] };
  }
  const table = s => lines(s).map(l => /^(.+?)[\s,，、:：\t]+([-−]?[\d.,]+)/.exec(l)).filter(Boolean).map(m => [m[1].trim(), +m[2].replace(/,/g, '').replace('−', '-')]);

  /* ---- 凡例。地図の下に並べる ---- */
  const flow = (K, W) => { const o = []; let x = 4, y = 0; for (const [c, t, ln] of K) { const w = 20 + [...t].reduce((a, ch) => a + (ch.charCodeAt(0) < 256 ? 6.6 : 11.5), 0) + 8; if (x + w > W && x > 4) { x = 4; y += 17; } o.push([x, y, c, t, ln]); x += w; } return { o, h: K.length ? y + 21 : 0 }; };
  const legend = (p, K, note, W, y) => { const { o, h } = flow(K, W); for (const [x, dy, c, t, ln] of o) { ln ? p.L([x, y + dy + 11, x + 14, y + dy + 11], { c, aw: 3 }) : p.R(x, y + dy + 5, 14, 11, { f: c, w: .4, c: LINE }); p.T(t, x + 18, y + dy + 11, 11.5, { al: 'left' }); } if (note) p.T(note, 4, y + h + 7, 10, { al: 'left', c: '#5c6370', max: W - 8 }); };
  const under = L => (flow(L.key, L.W).h || 0) + (L.note ? 15 : 0);

  /* ==== 世界 ==== */
  const wframe = o => memo('F' + [o.r, o.pj, o.ct, o.l0, o.p0], () => {
    const g = REG[o.r]; if (g) { const [, a, b, c, d] = g; return frame('laea', { l0: (a + c) / 2, p0: (b + d) / 2 }, [a, b, c, d]); }
    if (o.pj === 'aeq' || o.pj === 'ort') return frame(o.pj, { l0: o.l0, p0: o.p0 }, null, 440); const e = o.ct && o.pj !== 'mol' ? -170 : -30, F = frame(o.pj || 'eq', { l0: e + 180, c: 1 }, [e, o.pj === 'mer' ? -62 : -90, e + 360, o.pj === 'mer' ? 80 : 90]); if (e === -170) F.shift = [0, -F.W]; return F;
  });
  const CONT = { as: ['アジア', '#ffd98a'], eu: ['ヨーロッパ', '#bcd6f7'], af: ['アフリカ', '#f7b59f'], na: ['北アメリカ', '#c4e8b8'], sa: ['南アメリカ', '#8fd6b4'], oc: ['オセアニア', '#dacdf6'], an: ['南極', '#eceff4'] };
  const NUM = { pop: ['人口', q => q[6], '人', '2019 年ごろの推計', [1e7, 5e7, 1e8, 5e8]], dens: ['人口密度', q => q[6] / q[8], '人/km²', '2019 年ごろの推計', [10, 50, 150, 400]], area: ['面積', q => q[8], 'km²', '境界線からのおおよその計算', [1e5, 5e5, 1e6, 5e6]], gdp: ['1 人あたりの GDP', q => q[6] > 5e4 && q[7] > 0 ? q[7] * 1e6 / q[6] : NaN, 'ドル', '2019 年ごろの推計', [1000, 4000, 12000, 40000]] };
  function wtheme(o) { // {of(国) → 色, key, note}
    const D = out.data, none = { of: () => null, key: [], note: '' }, C = got.w?.c.g; if (!D || !C) return none; const t = o.th;
    if (t === 'cont') return { of: q => CONT[q[5]][1], key: Object.values(CONT).map(([n, c]) => [c, n]), note: 'ロシアはヨーロッパ、トルコはアジアとして表示' };
    if (NUM[t]) { const r = rank(new Map(C.map(g => [g.q[0], NUM[t][1](g.q)])), o.vc, NUM[t][2], NUM[t][4]); return { of: q => r.of(q[0]), key: r.key, note: `${NUM[t][0]}。${NUM[t][3]}` }; }
    if (t === 'val') { const V = new Map(); for (const [n, v] of table(o.val)) { const g = C.find(g => [g.q[0], g.q[1], g.q[2]].includes(n)) || C.find(g => g.q[2].startsWith(n)); if (g) V.set(g.q[0], v); } const r = rank(V, o.vc, o.vu); return { of: q => r.of(q[0]), key: r.key, note: o.vt || '' }; }
    if (t === 'clim') return { ...none, key: Object.entries(D.CL).map(([k, [c, n]]) => [c, `${n}(${k})`]), note: 'ケッペンの気候区分。Rubel ほか(2016)の区分を教科書の分け方にまとめたもの' };
    if (t === 'tz') return { ...none, note: '数字は世界標準時との時差(時間)。おおよその区分' }; if (t === 'plate') return { ...none, key: [['#d92b2b', 'プレートの境界', 1]], note: 'Bird(2003)の境界をおもなプレートにまとめたもの' };
    const T = D.themes[t]; if (!T) return none; const m = new Map(); T[2].forEach(([c, , L]) => L.forEach(k => m.set(k, c))); return { of: q => m.get(q[0]), key: T[2].map(([c, n]) => [c, n]), note: `${T[0]}。${T[1]}` };
  }
  const wkey = o => { const t = wtheme(o), D = out.data; let K = o.lg === false ? [] : t.key; if (D && o.lg !== false) { if (o.ln === 'cur') K = [...K, [D.LC.w[0], '暖流', 1], [D.LC.c[0], '寒流', 1]]; if (o.oil) K = [...K, ...Object.values(D.CC)]; } return { ...t, key: K, note: o.lg === false ? '' : t.note, W: wframe(o).W }; };
  const PL = { AM: 'EU', YA: 'EU', SU: 'EU', ON: 'EU', BU: 'EU', OK: 'NA', SO: 'AF', IN: 'AU', CP: 'AU', KE: 'AU', TO: 'AU', NI: 'AU', NH: 'AU', CR: 'AU', BR: 'AU', FT: 'AU', WL: 'AU', SB: 'AU', MN: 'AU', SS: 'AU', MO: 'AU', BH: 'AU', BS: 'EU', TI: 'EU', MS: 'EU', CL: 'PA', MA: 'PS', PM: 'CA', ND: 'SA', AP: 'SA', RI: 'NA', EA: 'NZ', JZ: 'NZ', GP: 'NZ', SW: 'SC', SL: 'AN', AS: 'EU', AT: 'EU' };
  const plate = g => { const m = /([A-Z]{2})[^A-Z]([A-Z]{2})/.exec(g.q[0] || ''); return !m || (PL[m[1]] || m[1]) !== (PL[m[2]] || m[2]); }, PNAME = [['太平洋プレート', 200, 5], ['ユーラシアプレート', 85, 52], ['北アメリカプレート', 262, 48], ['南アメリカプレート', 308, -20], ['アフリカプレート', 18, 6], ['インド・オーストラリアプレート', 105, -22], ['フィリピン海プレート', 134, 19], ['ナスカプレート', 268, -20], ['南極プレート', 70, -68], ['アラビアプレート', 47, 24], ['ココスプレート', 262, 8], ['カリブプレート', 286, 14.5]], JPN = [['太平洋プレート', 147, 35], ['フィリピン海プレート', 135.5, 28], ['ユーラシアプレート', 129.5, 38], ['北アメリカプレート', 143.6, 44.6]];
  const busy = (p, W, H) => { p.R(0, 0, W, H, { f: SEA, a: .5, s: 0 }); p.T('地図を読み込んでいます', W / 2, H / 2, 18); };
  const tolOf = p => p.k < .4 ? 1.1 : .16;
  function sea(p, F, on) { const o = on ? { f: SEA, s: 0 } : { s: 0 }; if (F.k === 'aeq' || F.k === 'ort') { p.C(F.W / 2, F.H / 2, F.W / 2 - .5, { ...o, s: 1, w: .6, c: LINE }); } else if (F.k === 'mol') p.E(F.W / 2, F.H / 2, F.W / 2 - .5, F.H / 2 - .5, { ...o, s: 1, w: .6, c: LINE }); else if (on) p.R(0, 0, F.W, F.H, o); }
  function world(p, o) {
    const F = wframe(o), T = got.w, tol = tolOf(p), key = 'w' + [o.r, o.pj, o.ct, o.l0, o.p0], S = shapes(key, T.c, F, tol), th = wtheme(o), sh = (F.shift || [0]).map(d => [1, 0, 0, 1, d, 0]), blank = o.sea ? LAND : 'bg', tn = o.rc && tint(T.c), D = out.data;
    p.K(F.k === 'aeq' || F.k === 'ort' ? `M0 ${F.H / 2}a${F.W / 2} ${F.H / 2} 0 1 0 ${F.W} 0a${F.W / 2} ${F.H / 2} 0 1 0 ${-F.W} 0z` : F.k === 'mol' ? `M0 ${F.H / 2}a${F.W / 2} ${F.H / 2} 0 1 0 ${F.W} 0a${F.W / 2} ${F.H / 2} 0 1 0 ${-F.W} 0z` : `M0 0H${F.W}V${F.H}H0z`); sea(p, F, o.sea);
    if (o.th === 'tz') { const Z = shapes(key + 'z', got.t.z, F, tol * 2); for (const g of Z.G) for (const m of sh) p.D(g.path, { m, f: ['#ffe19a', '#bfe0f5', '#ffc9cf', '#c4e8b8'][((Math.round(g.q[0] * 2) % 4) + 4) % 4], a: .75, w: .3, c: '#9aa4b2' }); }
    for (const g of S.G) { const c = o.col?.[g.q[0]] || th.of(g.q) || (tn ? RC[tn[g.i]] : o.th === 'tz' ? null : blank); if (c) for (const m of sh) p.D(g.path, { m, f: c, s: 0 }); }
    if (o.th === 'clim') { const land = memo(key + 'land' + tol, () => { const P = new Path2D(); for (const g of S.G) P.addPath(g.path); return P; }), K = shapes(key + 'k', got.t.k, F, tol); for (const m of sh) { p.K(land, m); for (const g of K.G) p.D(g.path, { m, f: D.CL[g.q[0]][0], c: D.CL[g.q[0]][0], w: .3 }); p.Z(); } }
    if (o.lk !== false) { const L = shapes(key + 'l', T.l, F, tol); for (const g of L.G) for (const m of sh) p.D(g.path, { m, f: o.sea ? SEA : 'bg', c: '#6fa3d0', w: .25 }); }
    if (o.rv) { const R = strokeOf(key + 'r', T.r, F, tol, g => g.q[0] <= (o.r ? 6 : 3)); for (const m of sh) p.D(R, { m, c: '#3f8fe0', w: .5 }); }
    if (o.b !== false) for (const m of sh) p.D(S.line, { m, c: '#6b7482', w: o.r ? .5 : .32 }); for (const m of sh) p.D(S.coast, { m, c: LINE, w: o.r ? .6 : .38 });
    if (o.th === 'plate') { const Q = strokeOf(key + 'p', got.t.p, F, tol, plate); for (const m of sh) p.D(Q, { m, c: '#d92b2b', w: 1.1 }); }
    if (o.g) grid(p, F, o.r ? 10 : o.pj === 'aeq' || o.pj === 'ort' ? 30 : 30); const f = o.r ? 12 : 9.5, N = names(p, F, F.W, F.H);
    if (o.th === 'plate') for (const [n, x, y] of PNAME) { const q = near(F, x, y); if (q) N.put(n, q[0], q[1], f + 1, { b: 1, c: '#a8321f' }); }
    if (o.th === 'tz') for (let z = -11; z <= 12; z++) { const q = near(F, z * 15, o.r ? 0 : -48); if (q) N.put((z > 0 ? '+' : '') + z, q[0], q[1], f + 1, { b: 1 }); }
    if (o.ln) ways(p, F, N, o.ln, f + .5); for (const k of ['peak', 'oil', 'str', 'wci']) if (o[k]) points(p, F, N, k, f);
    const L0 = !o.cap ? [] : T.cap.map(([a, n, x, y]) => [D.FIX[a] || n, near(F, x, y)]).filter(t => t[1]); for (const [, q] of L0) p.C(q[0], q[1], o.r ? 2.4 : 1.6, { f: '#d92b2b', c: '#ffffff', w: .3 }); 
    if (o.nm) { const own = T.own = T.own || new Set([...T.cap.map(c => c[0]), 'ATA', 'PSX', 'ISR', 'GRL', 'SAH']), L = S.G.filter(g => own.has(g.q[0])).sort((a, b) => b.q[8] - a.q[8]); for (const g of L) { const q = near(F, g.q[3], g.q[4]); if (q && (o.r || g.q[8] > 3e5)) N.put(g.q[2], q[0], q[1], f, { b: 1 }); } }
    for (const [n, q] of L0) N.put(n, q[0], q[1], f - 1, { dot: 1 });
    if (o.sn) points(p, F, N, 'sea', f + 1); 
    for (const k of ['mt', 'des', 'riv']) if (o[k]) points(p, F, N, k, f); p.Z(); if (!o.r && (o.pj === 'aeq' || o.pj === 'ort' || o.pj === 'mol')) sea(p, F, false); else p.R(0, 0, F.W, F.H, { w: .5, c: LINE });
    const L = wkey(o); legend(p, L.key, L.note, F.W, F.H + 2);
  }
  const wsize = o => { const F = wframe(o); return [F.W, F.H + 2 + under(wkey(o))]; }, sel = (k, n, o, ...r) => [k, n, 'sel', o, ...r], tog = (k, n, d, when) => when ? [k, n, 'tog', , , , d, when] : [k, n, 'tog', , , , d];
  const TH = [['', 'なし'], ['cont', '州(大陸)ごと'], ['clim', '気候区分'], ['tz', '時差'], ['plate', 'プレート'], ['pop', '人口'], ['dens', '人口密度'], ['area', '面積'], ['gdp', '1 人あたりの GDP'], ['relig', '宗教'], ['lang', '公用語'], ['eu', 'EU'], ['asean', 'ASEAN'], ['opec', 'OPEC'], ['g20', 'G7・G20'], ['brics', 'BRICS'], ['apec', 'APEC'], ['nato', 'NATO'], ['amer', 'USMCA・MERCOSUR'], ['col', '1914 年ごろの植民地'], ['afr', 'アフリカの独立'], ['ww1', '第一次世界大戦'], ['ww2', '第二次世界大戦'], ['cold', '冷戦'], ['ussr', '旧ソ連'], ['alx', 'アレクサンドロスの帝国'], ['rom', 'ローマ帝国'], ['han', '2 世紀ごろのユーラシア'], ['isl', 'イスラーム帝国'], ['mon', 'モンゴル帝国'], ['ott', 'オスマン帝国'], ['qing', '18 世紀後半のアジア'], ['val', '自分で入れた数字']], VAL = ph => [['val', '名前と数字(1 行に 1 つ)', 'area', 6, , , , o => o.th === 'val'], ['vt', '題名', 'text', , , , '', o => o.th === 'val'], ['vu', '単位', 'text', , , , '', o => o.th === 'val'], ['vc', '色', 'sel', RN, 'b', o => ['val', 'pop', 'dens', 'area', 'gdp'].includes(o.th)]];
  const whit = (S, F, x, y) => { for (const d of F.shift || [0]) for (const g of S.G) if (inside(g.rings, x - d, y)) return g.q[0]; return null; }, inside = (R, x, y) => { let c = false; for (const q of R) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c; return c; };
  const reg = (k, n, o) => [REG[k][0] + (n || ''), { r: k, ...o }], ready = (o, L) => L.every(has);
  const wneed = o => ['w', 'd', ...(['clim', 'tz', 'plate'].includes(o.th) ? ['t'] : [])];

  sect('地図', '世界の地図');
  const WO = { r: '', pj: '', sea: true, l0: 140, p0: 35, val: '日本, 100\nアメリカ, 80\nブラジル, 45' };
  add('wm', '世界の地図', wsize, 0, (p, o, W, H) => ready(o, wneed(o)) ? world(p, o) : busy(p, W, H), { need: wneed, o: WO, f: [['col', '', 'paint'], sel('r', '範囲', [['', '世界全体'], ...Object.entries(REG).map(([k, v]) => [k, v[0]])]), sel('pj', '図法', [['', '正距円筒図法'], ['mer', 'メルカトル図法(角度が正しい)'], ['mol', 'モルワイデ図法(面積が正しい)'], ['aeq', '正距方位図法(中心からの距離と方位が正しい)'], ['ort', '地球儀']], '', o => !o.r), sel('ct', '真ん中', [['', '日本・太平洋'], ['e', 'ヨーロッパ・アフリカ']], '', o => !o.r && ['', 'mer'].includes(o.pj)), ['l0', '中心の経度', 'rng', -180, 180, 5, 140, o => !o.r && ['aeq', 'ort'].includes(o.pj)], ['p0', '中心の緯度', 'rng', -90, 90, 5, 35, o => !o.r && ['aeq', 'ort'].includes(o.pj)],
    sel('th', '色分け', TH, ''), ...VAL(), tog('rc', '国ごとに色を変える'), tog('nm', '国の名前'), tog('cap', '首都'), tog('b', '国境線', true), tog('sea', '海と陸に色', true), tog('rv', '川'), tog('lk', '湖', true), tog('g', '緯線と経線'), sel('ln', '線で重ねる', [['', 'なし'], ['cur', '海流'], ['disc', '大航海時代の航路'], ['silk', 'シルクロードと海の道'], ['tri', '大西洋の三角貿易']], ''), tog('sn', '海の名前'), tog('mt', '山脈・高原・平野の名前'), tog('des', '砂漠の名前'), tog('peak', '高い山'), tog('riv', '川の名前'), tog('str', '海峡・運河'), tog('wci', 'おもな都市'), tog('oil', 'おもな資源'), tog('lg', '色の説明', true)],
    hit: (o, x, y) => { if (!ready(o, ['w'])) return null; const F = wframe(o); return y > F.H ? null : whit(shapes('w' + [o.r, o.pj, o.ct, o.l0, o.p0], got.w.c, F, .16), F, x, y); },
    items: [['世界の白地図', { sea: false, lk: false }], ['世界地図(国の名前)', { rc: true, nm: true }], ['世界地図(大西洋が真ん中)', { ct: 'e', rc: true }], ['メルカトル図法', { pj: 'mer', g: true }], ['モルワイデ図法', { pj: 'mol', g: true }], ['東京中心の正距方位図法', { pj: 'aeq', g: true }], ['地球儀', { pj: 'ort', g: true }], ['北極から見た地球', { pj: 'ort', g: true, p0: 90 }], ['南極から見た地球', { pj: 'ort', g: true, p0: -90 }]] });
  const more = (sub, L) => { sect('地図', sub); for (const [n, o, k = 'wm'] of L) Mat.list.push({ id: k, k, n, g: '地図', sub, o }); };
  more('世界の地域', Object.keys(REG).map(k => reg(k, '', { nm: true, rc: true, cap: !['as', 'er', 'pa', 'ru', 'oc', 'at', 'io'].includes(k) })));
  more('世界の自然', [['ケッペンの気候区分', { th: 'clim' }], reg('eu', 'の気候', { th: 'clim' }), reg('af', 'の気候', { th: 'clim' }), reg('as', 'の気候', { th: 'clim' }), reg('na', 'の気候', { th: 'clim' }), reg('sm', 'の気候', { th: 'clim' }), ['プレートの境界', { th: 'plate' }], ['海流', { ln: 'cur' }], ['山脈・高原・平野', { mt: true }], ['高い山と火山', { peak: true, th: 'plate' }], ['砂漠', { des: true }], ['世界の川', { rv: true, riv: true }], ['海の名前', { sn: true }], ['海峡と運河', { str: true }], reg('eu', 'の自然', { rv: true, riv: true, mt: true }), reg('af', 'の自然', { rv: true, riv: true, mt: true, des: true })]);
  more('世界の社会', [['世界の州', { th: 'cont' }], ['時差の地図', { th: 'tz' }], ['人口', { th: 'pop' }], ['人口密度', { th: 'dens', vc: 'r' }], ['1 人あたりの GDP', { th: 'gdp', vc: 'g' }], ['おもな宗教', { th: 'relig' }], ['おもな公用語', { th: 'lang' }], ['おもな資源', { oil: true }], ['おもな都市', { wci: true }], ['EU の国', { r: 'eu', th: 'eu', nm: true }], ['ASEAN の国', { r: 'sea', th: 'asean', nm: true }], ['OPEC の国', { th: 'opec' }], ['G7 と G20', { th: 'g20' }], ['BRICS の国', { th: 'brics' }], ['APEC', { th: 'apec', r: 'pa' }], ['NATO の国', { r: 'eu', th: 'nato' }], ['USMCA と MERCOSUR', { th: 'amer' }], ['数字で色分け(世界)', { th: 'val' }]]);
  more('歴史の地図', [['アレクサンドロスの帝国', { r: 'as', th: 'alx' }], ['ローマ帝国', { r: 'eu', th: 'rom', nm: true }], ['2 世紀ごろのユーラシア', { r: 'er', th: 'han' }], ['イスラーム帝国', { r: 'er', th: 'isl' }], ['モンゴル帝国', { r: 'as', th: 'mon' }], ['オスマン帝国', { r: 'me', th: 'ott', nm: true }], ['18 世紀後半のアジア', { r: 'as', th: 'qing' }], ['旧国名(東北から近畿)', { r: '9', jold: true }, 'jm'], ['旧国名(近畿から九州)', { r: '10', jold: true }, 'jm'], ['五街道(江戸時代)', { r: '11', ln: 'kaido' }, 'jm'], ['シルクロード', { r: 'as', ln: 'silk' }], ['大航海時代の航路', { ct: 'e', ln: 'disc' }], ['大西洋の三角貿易', { r: 'at', ln: 'tri' }], ['1914 年ごろの植民地', { th: 'col' }], ['アフリカの分割(1914 年ごろ)', { r: 'af', th: 'col' }], ['アフリカの独立', { r: 'af', th: 'afr', nm: true }], ['第一次世界大戦', { r: 'eu', th: 'ww1', nm: true }], ['第二次世界大戦', { r: 'eu', th: 'ww2', nm: true }], ['冷戦', { th: 'cold' }], ['旧ソ連の国', { r: 'ru', th: 'ussr', nm: true }], ['おもな戦いとできごと(日本)', { jbat: true }, 'jm'], ['縄文〜古墳時代の遺跡(日本)', { jrui: true }, 'jm']]);

  /* ==== 日本 ==== */
  const PREF = '北海道 青森 岩手 宮城 秋田 山形 福島 茨城 栃木 群馬 埼玉 千葉 東京 神奈川 新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知 三重 滋賀 京都 大阪 兵庫 奈良 和歌山 鳥取 島根 岡山 広島 山口 徳島 香川 愛媛 高知 福岡 佐賀 長崎 熊本 大分 宮崎 鹿児島 沖縄'.split(' '), JR = [['北海道', 1, 1, 139.2, 41.25, 149, 45.65], ['東北', 2, 7, 138.9, 36.7, 142.3, 41.65], ['関東', 8, 14, 138.3, 34.85, 141, 37.25], ['中部', 15, 23, 135.3, 34.5, 140, 38.65], ['近畿', 24, 30, 134.1, 33.35, 137, 35.85], ['中国', 31, 35, 130.7, 33.65, 134.6, 36.4], ['四国', 36, 39, 131.9, 32.6, 134.9, 34.65], ['九州', 40, 46, 128.4, 30.1, 132.3, 34.8], ['沖縄', 47, 47, 122.8, 24, 128.6, 27.2], ['東北から近畿まで', 2, 30, 134.6, 33.4, 142.3, 41.6], ['近畿から九州まで', 15, 46, 128.4, 30.9, 137, 36.5], ['関東から近畿まで', 7, 30, 135.2, 34.2, 141, 37.6]], JC = ['#bfe0f5', '#c4e8b8', '#ffe19a', '#ffc9cf', '#dacdf6', '#ffd2ac', '#b8ebe0', '#f7b7ae', '#e8d6b8'];
  const JB = [[139.77, 41.4, 148.89, 45.56], [139.86, 40.22, 141.68, 41.55], [140.65, 38.75, 142.07, 40.45], [140.27, 37.77, 141.67, 39.0], [139.69, 38.87, 141.0, 40.51], [139.54, 37.73, 140.65, 39.13], [139.16, 36.79, 141.04, 37.98], [139.69, 35.74, 140.85, 36.95], [139.33, 36.2, 140.29, 37.15], [138.4, 35.99, 139.67, 37.06], [138.71, 35.75, 139.9, 36.28], [139.75, 34.9, 140.87, 36.1], [138.94, 35.5, 139.92, 35.9], [138.92, 35.14, 139.8, 35.67], [137.64, 36.74, 139.9, 38.55], [136.77, 36.27, 137.76, 36.98], [136.24, 36.07, 137.36, 37.53], [135.45, 35.34, 136.83, 36.29], [138.18, 35.17, 139.13, 35.97], [137.32, 35.2, 138.74, 37.03], [136.28, 35.13, 137.65, 36.46], [137.47, 34.6, 139.15, 35.65], [136.67, 34.58, 137.84, 35.42], [135.85, 33.72, 136.92, 35.26], [135.76, 34.79, 136.45, 35.7], [134.85, 34.71, 136.06, 35.78], [135.09, 34.27, 135.75, 35.05], [134.25, 34.19, 135.47, 35.67], [135.54, 33.86, 136.23, 34.78], [135.06, 33.44, 136.01, 34.38], [133.14, 35.06, 134.52, 35.61], [131.67, 34.3, 133.39, 36.35], [133.27, 34.43, 134.41, 35.35], [132.04, 34.08, 133.46, 35.1], [130.86, 33.83, 132.46, 34.68], [133.66, 33.55, 134.75, 34.24], [133.56, 34.01, 134.44, 34.56], [132.02, 32.9, 133.69, 34.3], [132.61, 32.72, 134.31, 33.88], [130.04, 33.0, 131.19, 33.97], [129.76, 32.96, 130.54, 33.55], [128.6, 32.57, 130.38, 34.71], [129.97, 32.09, 131.33, 33.2], [130.82, 32.74, 132.08, 33.69], [130.7, 31.36, 131.89, 32.84], [128.52, 27.33, 131.21, 32.23], [122.94, 24.05, 128.45, 27.09]];
  const flat = (b, h, w) => frame('eq', { l0: b[0], c: Math.cos((b[1] + b[3]) / 2 * RD) }, b, h, w), jbox = o => { if (o.p) { const b = JB[o.p - 1], k = Math.max(b[2] - b[0], b[3] - b[1]) * .04; return [b[0] - k, b[1] - k, b[2] + k, b[3] + k]; } const g = JR[o.r]; return g ? g.slice(3) : o.nb ? [121, 23.5, 151.5, 47] : [128.3, 30.8, 149.1, 45.75]; };
  const jframe = o => memo('J' + [o.r, o.p, !!o.nb], () => flat(jbox(o), 500)), whole = o => !o.p && !JR[o.r], inset = hold(() => ({ ...flat([122.8, 23.9, 131.6, 28.6], 200, 170) }));
  const JNUM = { pop: ['人口', i => out.data.jpop[i], '人', '2020 年 国勢調査(総務省)', [1e6, 2e6, 4e6, 7e6]], dens: ['人口密度', i => out.data.jpop[i] / out.data.jarea[i], '人/km²', '2020 年の人口を面積で割ったもの', [100, 200, 500, 2000]], area: ['面積', i => out.data.jarea[i], 'km²', '国土地理院(2026 年 10 月)'] };
  function jtheme(o) {
    const D = out.data, none = { of: () => null, key: [], note: '' }; if (!D) return none; if (JNUM[o.th]) { const [n, f, u, s, x] = JNUM[o.th], r = rank(new Map(PREF.map((_, i) => [i + 1, f(i)])), o.vc, u, x); return { of: q => r.of(typeof q[0] === 'number' ? q[0] : q[1]), key: r.key, note: `${n}。${s}` }; }
    if (o.th === 'val') { const V = new Map(), M = o.mu && got.m; for (const [n, v] of table(o.val)) { const s = n.replace(/(?<!京)[都府県]$/, '').replace('京都府', '京都'), i = PREF.indexOf(s); if (i >= 0) V.set(i + 1, v); else if (M) for (const g of M.g) if (g.q[2] === n && (!o.p || g.q[1] === o.p)) V.set(g.q[0], v); } const r = rank(V, o.vc, o.vu); return { of: q => r.of(q[0]) || (typeof q[0] === 'string' ? r.of(q[1]) : null), key: r.key, note: o.vt || '' }; }
    return o.plate ? { ...none, key: [['#d92b2b', 'プレートの境界', 1]] } : none;
  }
  const jkey = o => { const t = jtheme(o), D = out.data; let K = t.key; if (D && o.ln === 'jcur') K = [...K, [D.LC.w[0], '暖流', 1], [D.LC.c[0], '寒流', 1]]; if (D && o.ln === 'shin') K = [...K, ...'tskhjm'.split('').map(k => [...D.LC[k], 1])]; if (D && o.ln === 'kaido') K = [...K, ...'ABCDE'.split('').map(k => [...D.LC[k], 1])]; return { ...t, key: o.lg === false ? [] : K, note: o.lg === false ? '' : t.note, W: jframe(o).W }; };
  const PT = ['jcap', 'jcity', 'jair', 'jind', 'jvol', 'jher', 'jrui', 'jbat', 'jold', 'jmt', 'jpl', 'jcoa'];
  const jneed = o => ['j', 'd', ...(o.mu ? ['m'] : []), ...(o.nb ? ['w'] : []), ...(o.plate ? ['t'] : [])], jin = (o, i) => o.p ? i === o.p : JR[o.r] ? i >= JR[o.r][1] && i <= JR[o.r][2] : true;
  const jshape = (o, F, tol, id) => { const T = o.mu ? got.m : got.j, n = o.mu ? 1 : 0; return shapes('j' + id + [o.r, o.p, !!o.nb, !!o.mu], T, F, tol, g => jin(o, g.q[n])); };
  function japan(p, o) {
    const F = jframe(o), th = jtheme(o), tol = tolOf(p), blank = o.sea ? LAND : 'bg', T = o.mu ? got.m : got.j, big = whole(o), pid = o.mu ? 1 : 0, fs = o.p ? 13 : big ? 8.5 : 13;
    const map = (F, id) => {
      const S = jshape(o, F, tol, id); if (o.sea) p.R(0, 0, F.W, F.H, { f: SEA, s: 0 });
      if (o.nb && !id) { const w = shapes('jw', got.w.c, F, tol, g => g.q[0] !== 'JPN'); for (const g of w.G) p.D(g.path, { f: '#e9e9e4', s: 0 }); p.D(w.coast, { w: .4, c: '#9aa1ab' }); p.D(w.line, { w: .4, c: '#9aa1ab' }); }
      if (o.ar && !big) { const w = shapes('jr' + [o.r, o.p], got.j, F, tol, g => !jin(o, g.q[0])); for (const g of w.G) p.D(g.path, { f: '#ececea', s: 0 }); p.D(w.coast, { w: .4, c: '#a5abb5' }); p.D(w.line, { w: .4, c: '#a5abb5' }); }
      for (const g of S.G) { const q = g.q, i = q[pid], c = o.col?.[q[0]] || (o.mu && o.col?.[i]) || th.of(q) || (o.rc === 'r' ? JC[JR.findIndex(r => i >= r[1] && i <= r[2])] : o.rc ? RC[tint(o.rc === 'p' ? got.j : T)[o.rc === 'p' ? got.j.g.findIndex(x => x.q[0] === i) : g.i]] : blank); p.D(g.path, { f: c, s: 0 }); }
      const z = got.j.biwa; if (o.p === 25 || JR[o.r]?.[0] === '近畿' || big) { const b = []; for (let i = 0; i < z.length; i += 2) { const q = F.at(z[i], z[i + 1]); b.push(q[0], q[1]); } p.P(b, { f: SEA, c: '#6fa3d0', w: .4 }); }
      if (o.mu) p.D(S.thin, { w: big ? .12 : .3, c: '#8b93a0' }); p.D(S.line, { w: big ? .4 : .65, c: LINE }); p.D(S.coast, { w: big ? .5 : .75, c: LINE }); return S;
    };
    p.K(`M0 0H${F.W}V${F.H}H0z`); const S = map(F, ''); if (o.plate) p.D(strokeOf('jp' + [o.r, o.p, !!o.nb], got.t.p, F, tol, plate), { c: '#d92b2b', w: 1.4 }); if (o.g) grid(p, F, big ? 5 : 1);
    const N = names(p, F, F.W, F.H), I = big && !o.nb ? inset() : null; if (I) { p.sub2(6, 6, I.W, I.H, () => { map(I, 'i'); p.R(0, 0, I.W, I.H, { w: .6, c: LINE }); }); }
    const box = I && [0, 0, I.W + 12, I.H + 12]; if (box) for (let y = 6; y < box[3]; y += 8) for (let x = 6; x < box[2]; x += 8) N.take(x, y, 4);
    if (o.plate) for (const [n, x, y] of JPN) { const q = near(F, x, y); if (q) N.put(n, q[0], q[1], 13, { b: 1, c: '#a8321f' }); }
    if (o.ln) ways(p, F, N, o.ln, big ? 10 : 13); for (const k of PT) if (o[k]) points(p, F, N, k, big ? 9 : 12.5);
    if (o.nm) { for (const g of got.j.g) if (jin(o, g.q[0])) { const q = near(F, g.q[1], g.q[2]); if (q) { const t = PREF[g.q[0] - 1]; o.mu ? p.T(t, q[0], q[1], fs * 1.5, { b: 1, c: LINE, a: .4 }) : p.T(t, q[0] + (!o.r && !o.p ? { 17: -fs * .7, 16: fs * .3 }[g.q[0]] || 0 : 0), q[1], fs, { halo: 1, b: 1 }); } } if (I) p.T('沖縄', 6 + I.W * .72, 6 + I.H * .52, fs, { halo: 1, b: 1 }); }
    if (o.rn && big) for (const r of JR.slice(0, 8)) { const L = got.j.g.filter(g => g.q[0] >= r[1] && g.q[0] <= r[2]), q = F.at(L.reduce((a, g) => a + g.q[1], 0) / L.length, L.reduce((a, g) => a + g.q[2], 0) / L.length); p.T(r[0] + (r[0] === '北海道' ? '' : '地方'), q[0], q[1], 13, { halo: 1, b: 1 }); }
    if (o.mn && o.mu) for (const g of S.G.slice().sort((a, b) => /区$/.test(a.q[2]) - /区$/.test(b.q[2]) || b.rings[0].length - a.rings[0].length)) { const q = near(F, g.q[3], g.q[4]); if (q) N.put(g.q[2].replace(/^.+市(?=.+区$)|^.+郡(?=.+[町村]$)/, ''), q[0], q[1], o.p ? 9 : 7); }
    p.Z(); p.R(0, 0, F.W, F.H, { w: o.sea ? .5 : .01, c: LINE }); const L = jkey(o); legend(p, L.key, L.note, F.W, F.H + 2);
  }
  sect('地図', '日本の地図');
  const seaT = tog('sea', '海と陸に色', true), JT = [['jcap', '県庁所在地'], ['jcity', '政令指定都市'], ['jmt', '山地・山脈'], ['jpl', '平野・盆地・台地'], ['jcoa', '湾・半島・島'], ['jvol', 'おもな火山'], ['jind', '工業地帯・工業地域'], ['jair', 'おもな空港'], ['jher', '世界遺産'], ['jrui', '縄文〜古墳時代の遺跡'], ['jbat', '戦いとできごと'], ['jold', '旧国名']];
  add('jm', '日本の地図', o => { const F = jframe(o); return [F.W, F.H + 2 + under(jkey(o))]; }, 0, (p, o, W, H) => ready(o, jneed(o)) ? japan(p, o) : busy(p, W, H), { need: jneed, o: { r: '', p: 0, sea: true, val: '東京, 100\n大阪, 60\n北海道, 30' }, f: [['col', '', 'paint'], sel('r', '範囲', [['', '全国'], ...JR.map((r, i) => [String(i), r[0]])], '', o => !o.p), ['p', '都道府県を 1 つ', 'sel', [[0, '選ばない'], ...PREF.map((n, i) => [i + 1, n])]], tog('mu', '市区町村の境界線'), tog('nm', '都道府県の名前'), tog('mn', '市区町村の名前', false, o => !!o.mu), tog('rn', '地方の名前', false, o => !o.p && !o.r), sel('rc', '色分け', [['', 'なし'], ['r', '地方ごと'], ['p', '都道府県ごと'], ['m', '市区町村ごと']], ''), sel('th', '数字で色分け', [['', 'なし'], ['pop', '人口'], ['dens', '人口密度'], ['area', '面積'], ['val', '自分で入れた数字']], ''), ...VAL(), tog('nb', 'まわりの国も入れる', false, o => !o.p && !o.r), tog('ar', 'まわりの県も入れる', false, o => !!o.p || !!o.r), seaT, sel('ln', '線で重ねる', [['', 'なし'], ['jcur', '海流'], ['shin', '新幹線'], ['kaido', '五街道'], ['jriv', 'おもな川']], ''), tog('plate', 'プレートの境界'), ...JT.map(([k, n]) => tog(k, n)), tog('g', '緯線と経線'), tog('lg', '色の説明', true)],
    hit: (o, x, y) => { if (!ready(o, jneed(o))) return null; const F = jframe(o), I = whole(o) && !o.nb ? inset() : null; if (I && x < I.W + 6 && y < I.H + 6) return whit(jshape(o, I, .16, 'i'), I, x - 6, y - 6); return whit(jshape(o, F, .16, ''), F, x, y); },
    items: [['日本の白地図', { sea: false }], ['日本地図(地方ごと)', { rc: 'r', rn: true }], ['都道府県の名前', { rc: 'p', nm: true }], ['日本と周りの国', { nb: true, jcoa: true }], ['県庁所在地', { jcap: true }], ['市区町村の境界線', { mu: true }]] });
  more('日本の地方', JR.slice(0, 9).map((r, i) => [r[0] + (i && i < 8 ? '地方' : ''), { r: String(i), nm: true, rc: 'p', ar: true }, 'jm']));
  more('都道府県(市区町村つき)', PREF.map((n, i) => [n, { p: i + 1, mu: true, mn: true, rc: 'm' }, 'jm']));
  more('日本の自然', [['山地・山脈', { jmt: true }], ['平野・盆地・台地', { jpl: true }], ['おもな川', { ln: 'jriv' }], ['湾・半島・島', { jcoa: true }], ['おもな火山', { jvol: true }], ['日本の近くの海流', { nb: true, ln: 'jcur' }], ['日本の近くのプレート', { nb: true, plate: true }]].map(([n, o]) => [n, o, 'jm']));
  more('日本の社会', [['人口', { th: 'pop' }], ['人口密度', { th: 'dens', vc: 'r' }], ['新幹線', { ln: 'shin' }], ['おもな空港', { jair: true }], ['工業地帯・工業地域', { jind: true }], ['政令指定都市', { jcity: true }], ['日本の世界遺産', { jher: true }], ['数字で色分け(日本)', { th: 'val' }]].map(([n, o]) => [n, o, 'jm']));

  /* ==== 国の中の州や省 ==== */
  const CN = { USA: ['アメリカの州', 234.5, 24, 293.5, 50], CHN: ['中国の省', 73, 17.5, 135.5, 54], CAN: ['カナダの州', 220, 41, 308, 76], RUS: ['ロシアの州', 28, 41, 180, 76], KOR: ['韓国の道・広域市', 125.6, 33, 130.1, 38.8], IND: ['インドの州', 68, 6.5, 97.6, 36], AUS: ['オーストラリアの州', 112.5, -44, 154.2, -10], BRA: ['ブラジルの州', 285.5, -34, 325.5, 5.5], MEX: ['メキシコの州', 242, 14, 274, 33], GBR: ['イギリスの 4 つの地域', -8.7, 49.8, 2, 60.9], FRA: ['フランスの地域圏', -5.3, 41.2, 9.8, 51.3], DEU: ['ドイツの州', 5.6, 47.1, 15.3, 55.2], ITA: ['イタリアの州', 6.4, 36.4, 18.7, 47.2], ESP: ['スペインの州', -9.6, 35.8, 4.5, 44] };
  const cframe = o => memo('C' + o.c, () => { const [, a, b, c, d] = CN[o.c]; return frame('laea', { l0: (a + c) / 2, p0: (b + d) / 2 }, [a, b, c, d]); }), IN = { ak: hold(() => frame('laea', { l0: 207, p0: 63 }, [190, 54, 226, 71.5], 90, 110)), hi: hold(() => flat([199.4, 18.7, 205.4, 22.4], 60, 80)) };
  const ctheme = o => { if (o.th !== 'val') return { of: () => null, key: [], note: '' }; const V = new Map(); if (got.a) for (const [n, v] of table(o.val)) { const g = got.a.g.find(g => g.q[0] === o.c && (g.q[1] === n || g.q[1].replace(/(州|省|市|自治区|道)$/, '') === n.replace(/(州|省|市|道)$/, ''))); if (g) V.set(g.q[1], v); } const r = rank(V, o.vc, o.vu); return { of: q => r.of(q[1]), key: r.key, note: o.vt || '' }; }, ckey = o => ({ ...ctheme(o), W: cframe(o).W }), cneed = o => ['a', 'd', ...(o.nb ? ['w'] : [])];
  sect('地図', '国の中の州や省');
  add('am', '国の中の地図', o => { const F = cframe(o); return [F.W, F.H + 2 + under(ckey(o))]; }, 0, (p, o, W, H) => {
    if (!ready(o, cneed(o))) return busy(p, W, H); const F = cframe(o), tol = tolOf(p), th = ctheme(o), tn = tint(got.a), one = (F, id) => { const S = shapes('a' + o.c + id, got.a, F, tol, g => g.q[0] === o.c); for (const g of S.G) p.D(g.path, { f: o.col?.[g.q[1]] || th.of(g.q) || (o.rc ? RC[tn[g.i]] : o.sea ? LAND : 'bg'), s: 0 }); p.D(S.line, { w: .5, c: '#6b7482' }); p.D(S.coast, { w: .7, c: LINE }); return S; };
    p.K(`M0 0H${F.W}V${F.H}H0z`); if (o.sea) p.R(0, 0, F.W, F.H, { f: SEA, s: 0 }); if (o.nb) { const w = shapes('aw' + o.c, got.w.c, F, tol, g => g.q[0] !== o.c); for (const g of w.G) p.D(g.path, { f: '#ececea', s: 0 }); p.D(w.coast, { w: .4, c: '#a5abb5' }); p.D(w.line, { w: .4, c: '#a5abb5' }); }
    const S = one(F, ''), N = names(p, F, F.W, F.H); if (o.c === 'USA') { const a = IN.ak(), b = IN.hi(); p.sub2(4, F.H - a.H - 4, a.W, a.H, () => { one(a, 'ak'); p.R(0, 0, a.W, a.H, { w: .5, c: LINE }); if (o.nm) p.T('アラスカ州', a.W * .55, a.H * .4, 9, { halo: 1 }); }); p.sub2(a.W + 10, F.H - b.H - 4, b.W, b.H, () => { one(b, 'hi'); p.R(0, 0, b.W, b.H, { w: .5, c: LINE }); if (o.nm) p.T('ハワイ州', b.W * .35, b.H * .75, 9, { halo: 1 }); }); }
    if (o.nm) for (const g of S.G.slice().sort((a, b) => b.rings.reduce((s, r) => s + r.length, 0) - a.rings.reduce((s, r) => s + r.length, 0))) { const q = near(F, g.q[2], g.q[3]); if (q) N.put(g.q[1], q[0], q[1], o.fs || 10, {}); } if (o.g) grid(p, F, 5); p.Z(); p.R(0, 0, F.W, F.H, { w: o.sea ? .5 : .01, c: LINE }); const L = ckey(o); legend(p, L.key, L.note, F.W, F.H + 2);
  }, { need: cneed, o: { c: 'USA', sea: true, nm: true, rc: true, val: 'カリフォルニア州, 100\nテキサス州, 70' }, f: [['col', '', 'paint'], sel('c', '国', Object.entries(CN).map(([k, v]) => [k, v[0]])), tog('nm', '名前', true), ['fs', '名前の大きさ', 'rng', 5, 20, .5, 10, o => o.nm !== false], tog('rc', '色分け', true), tog('nb', 'まわりの国も入れる'), seaT, sel('th', '数字で色分け', [['', 'なし'], ['val', '自分で入れた数字']], ''), ...VAL(), tog('g', '緯線と経線')], hit: (o, x, y) => { if (!ready(o, ['a'])) return null; const F = cframe(o), S = shapes('a' + o.c, got.a, F, .16, g => g.q[0] === o.c); for (const g of S.G) if (inside(g.rings, x, y)) return g.q[1]; return null; }, items: Object.entries(CN).map(([k, v]) => [v[0], { c: k }]) });

  Object.assign(out, { load, has, need: L => { const w = L.filter(k => !has(k)); return w.length ? Promise.all(w.map(load)) : undefined; } });
  return out;
})();
