/* tools2.js: 教科の道具の追加分。初めて開いたときだけ読み込む。作り方は tools.js と同じ(Kit.x の部品を使う)。 */
Kit.more = (() => {
  const { res, rows, txt, putB, bar, nf, sel, area, line, canvasFor, put, putMat, putGraph, fmt, sg, fr, fs, keep, K } = Kit.x, X5 = Mat.kit.X5, TAU = Math.PI * 2, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, INK = '#17181c', B = '#1f3fd1', R = '#d92b2b', G = '#12805c', O = '#c86a00', GY = '#8a93a3', mi = s => String(s).replace(/-/g, '−');

  /* ---- 小さな絵。いつも白い紙に描くので、そのまま画像としてページに置ける ---- */
  const pic = (w, H) => {
    const cv = canvasFor(w, H), c = cv.getContext('2d'), q = {
      cv, c, w, H, cls() { c.setTransform(2, 0, 0, 2, 0, 0); c.setLineDash([]); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, H); },
      L(a, col = INK, lw = 1.4, d) { c.beginPath(); for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.setLineDash(d ? [4, 4] : []); c.stroke(); c.setLineDash([]); },
      C(x, y, r, f, s) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1.2; c.stroke(); } },
      R(x, y, a, b, f, s) { if (f) { c.fillStyle = f; c.fillRect(x, y, a, b); } if (s) { c.strokeStyle = s; c.lineWidth = 1; c.strokeRect(x, y, a, b); } },
      T(s, x, y, z = 12, col = INK, al = 'center', bold) { c.font = `${bold ? 700 : 400} ${z}px ${Ink.FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = '#ffffffcc'; Frac.draw(c, s, x, y, 1, 'strokeText'); c.fillStyle = col; Frac.draw(c, s, x, y, 1); },
      A(x, y, u, v, col = INK, lw = 1.6) { const t = Math.atan2(v - y, u - x); q.L([x, y, u - 6 * Math.cos(t), v - 6 * Math.sin(t)], col, lw); c.beginPath(); c.moveTo(u, v); for (const k of [.42, -.42]) c.lineTo(u - 8 * Math.cos(t + k), v - 8 * Math.sin(t + k)); c.fillStyle = col; c.fill(); },
      put: () => cv.toBlob(b => b && Ed.addImages([new File([b], 'zu.png', { type: 'image/png' })]), 'image/png')
    }; cv.setAttribute('role', 'img'); return q;
  };
  const picB = q => btn('図を入れる', q.put), loop = (w, f) => { let on = true, id = 0, last = 0; const go = t => { if (!on) return; f(last ? Math.min(.05, (t - last) / 1000) : 0); last = t; id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); w.off(() => { on = false; cancelAnimationFrame(id); }); };
  const cell = (label, get, set) => { const b = h('button', { type: 'button', className: 'val', 'aria-label': label }), show = () => { b.textContent = mi(fmt(get())); }; b.onclick = () => numPop(b, { label, min: -10, max: 10, step: 1, v: get(), show: v => mi(fmt(v)), opt: { open: true }, set: v => { set(+v); show(); } }); show(); return b; };
  const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));

  /* ==== 数学 ==== */
  const det = M => M.length === 2 ? M[0][0] * M[1][1] - M[0][1] * M[1][0] : M[0].reduce((s, v, j) => s + (j % 2 ? -1 : 1) * v * det(M.slice(1).map(r => r.filter((_, k) => k !== j))), 0), mul = (A, C) => A.map(r => C[0].map((_, j) => r.reduce((s, v, k) => s + v * C[k][j], 0)));
  const mstr = (M, f = v => sg(v, 6)) => { const S = M.map(r => r.map(f)), w = S[0].map((_, j) => Math.max(...S.map(r => r[j].length))); return S.map(r => '( ' + r.map((v, j) => v.padStart(w[j], '\u2007')).join('  ') + ' )').join('\n'); };
  const inverse = M => { const n = M.length, D = det(M); if (Math.abs(D) < 1e-12) return null; const cof = (i, j) => { const m = M.filter((_, a) => a !== i).map(r => r.filter((_, b) => b !== j)); return ((i + j) % 2 ? -1 : 1) * (n === 2 ? m[0][0] : det(m)); }; return M.map((_, i) => M.map((_, j) => [cof(j, i), D])); };
  function matrix(b) {
    let n = 2, A = [[2, 1, 0], [1, 1, 0], [0, 0, 1]], C = [[1, 0, 0], [2, 1, 0], [0, 0, 1]], L = []; const out = res(), box = h('div', { className: 'mats' }), cut = M => M.slice(0, n).map(r => r.slice(0, n));
    const upd = () => {
      const a = cut(A), c = cut(C), D = +det(a).toPrecision(12), I = inverse(a), ints = a.flat().every(Number.isInteger), show = ([p, q]) => ints ? mi(fs(fr(p, q))) : sg(p / q, 5); let ev = null, vec = null;
      if (n === 2) { const T = a[0][0] + a[1][1], q = T * T - 4 * D; if (q >= 0) { const l = [(T + Math.sqrt(q)) / 2, (T - Math.sqrt(q)) / 2]; ev = q ? `${sg(l[0], 6)}, ${sg(l[1], 6)}` : `${sg(l[0], 6)}(重解)`; vec = (q ? l : [l[0]]).map(x => { let v = Math.abs(a[0][1]) > 1e-9 ? [a[0][1], x - a[0][0]] : Math.abs(a[1][0]) > 1e-9 ? [x - a[1][1], a[1][0]] : q ? Math.abs(x - a[0][0]) < 1e-9 ? [1, 0] : [0, 1] : null; if (!v) return 'すべての向き'; const m = Math.min(...v.map(Math.abs).filter(t => t > 1e-9)); v = v.map(t => t / m); return `λ = ${sg(x, 5)} のとき (${v.map(t => sg(t, 5)).join(', ')})`; }).join('\n'); } else ev = `${sg(T / 2, 6)} ± ${sg(Math.sqrt(-q) / 2, 6)}i`; }
      L = [['A', mstr(a)], ['B', mstr(c)], ['行列式 |A|', sg(D, 8), 1], ['逆行列 A⁻¹', I ? mstr(I, show) : 'ない(行列式が 0)', 1], ['積 AB', mstr(mul(a, c)), 1], ['積 BA', mstr(mul(c, a))], ['和 A + B', mstr(a.map((r, i) => r.map((v, j) => v + c[i][j])))], ev && ['A の固有値', ev], vec && ['固有ベクトル', vec]]; rows(out, L);
    };
    const grid = (M, t) => h('div', { className: 'mat' }, h('b', {}, t), h('div', { className: 'm' + n }, cut(M).flatMap((r, i) => r.map((_, j) => cell(`${t} の ${i + 1} 行 ${j + 1} 列`, () => M[i][j], v => { M[i][j] = v; upd(); }))))), build = () => { box.replaceChildren(grid(A, 'A'), grid(C, 'B')); upd(); };
    b.append(seg([[2, '2 × 2'], [3, '3 × 3']], n, v => { n = v; build(); }, '大きさ'), h('p', { className: 'note' }, '数字を押すと変えられます。'), box, out, bar(putB(() => txt(L)), btn('変換の図を入れる', () => putMat('gyoretsu', { a: A[0][0], b: A[0][1], c: A[1][0], d: A[1][1] })))); build();
  }

  const compile = s => { const { f, vars } = Graph.parse(Graph.norm(s.replace(/^\s*(y|f\(x\))\s*=/i, ''))); for (const v of vars) if (v !== 'x') throw new Error(); return x => f({ x, p: {} }); };
  function calculus(b) {
    let mode = 't', src = 'x^2/2 - 1', f = compile(src), a = 1, d = 1, l = 0, u = 3, n = 6, e = 'l', L = []; const q = pic(320, 230), out = res(), box = h('div', { className: 'stack' }), er = h('p', { className: 'err', role: 'alert' });
    const D = x => { const t = 1e-4 * Math.max(1, Math.abs(x)); return (-f(x + 2 * t) + 8 * f(x + t) - 8 * f(x - t) + f(x - 2 * t)) / (12 * t); }, nice = v => sg(Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v, 5), ln = (m, k) => `y = ${Math.abs(m) < 1e-7 ? '' : ({ 1: '', '−1': '−' }[nice(m)] ?? nice(m)) + 'x'}${Math.abs(k) < 1e-7 ? Math.abs(m) < 1e-7 ? '0' : '' : (Math.abs(m) < 1e-7 ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + nice(Math.abs(k))}`;
    const integral = () => { let s = 0; const N = 2000, w = (u - l) / N; for (let i = 0; i <= N; i++) s += f(l + i * w) * (i && i < N ? i % 2 ? 4 : 2 : 1); return s * w / 3; };
    const upd = () => {
      const x0 = mode === 't' ? Math.min(-4, a - 3, a + d - 1) : Math.min(-1, l - 1), x1 = mode === 't' ? Math.max(4, a + 3, a + d + 1) : Math.max(4, u + 1), P = []; for (let i = 0; i <= 160; i++) { const x = x0 + (x1 - x0) * i / 160, y = f(x); P.push([x, y]); }
      const V = P.map(p => p[1]).filter(Number.isFinite).sort((p, r) => p - r), c = mode === 't' ? f(a) : 0; let y0 = Math.min(-1, V[V.length * .04 | 0] ?? -1), y1 = Math.max(1, V[V.length * .96 | 0] ?? 1); if (Number.isFinite(c)) { y0 = Math.max(y0, c - 40); y1 = Math.min(y1, c + 40); } const m = (y1 - y0) * .08; y0 -= m; y1 += m;
      const X = x => 14 + (x - x0) / (x1 - x0) * 292, Y = y => 10 + (y1 - y) / (y1 - y0) * 210, cl = v => Math.max(-300, Math.min(600, v)); q.cls(); q.c.save(); q.c.beginPath(); q.c.rect(4, 4, 312, 222); q.c.clip();
      if (mode === 'a') { const w = (u - l) / n; let s = 0; for (let i = 0; i < n; i++) { const x = l + i * w; if (e === 'z') { const p = f(x), r = f(x + w); s += (p + r) / 2 * w; q.c.beginPath(); [[x, 0], [x, p], [x + w, r], [x + w, 0]].forEach(t => q.c.lineTo(X(t[0]), cl(Y(t[1])))); q.c.closePath(); q.c.fillStyle = '#ffd77a'; q.c.fill(); q.c.strokeStyle = '#7a6020'; q.c.lineWidth = .7; q.c.stroke(); } else { const v = f(e === 'l' ? x : e === 'r' ? x + w : x + w / 2); s += v * w; q.R(X(x), cl(Y(Math.max(v, 0))), X(x + w) - X(x), cl(Y(Math.min(v, 0))) - cl(Y(Math.max(v, 0))), '#ffd77a', '#7a6020'); } } const S = integral(); L = [['関数', 'y = ' + src], [`${n} 個の${e === 'z' ? '台形' : '長方形'}の和`, sg(s, 7), 1], [`定積分(${fmt(l)} から ${fmt(u)})`, Number.isFinite(S) ? sg(S, 7) : '求められません', 1], Number.isFinite(S) && ['ちがい', sg(s - S, 4)]]; }
      for (let i = Math.ceil(x0); i <= x1; i++) if (i && (x1 - x0 < 14 || i % 5 === 0)) { q.L([X(i), Y(0) - 3, X(i), Y(0) + 3]); q.T(mi(i), X(i), Y(0) + 11, 10); } q.A(4, Y(0), 314, Y(0)); q.A(X(0), 226, X(0), 6);
      let g = []; const fl = () => { if (g.length > 3) q.L(g, B, 2.2); g = []; }; for (const [x, y] of P) Number.isFinite(y) && Math.abs(Y(y)) < 900 ? g.push(X(x), Y(y)) : fl(); fl();
      if (mode === 't') { const y = f(a), k = D(a), y2 = f(a + d), k2 = (y2 - y) / d, seg2 = (m2, col, dash) => q.L([X(x0), Y(y + m2 * (x0 - a)), X(x1), Y(y + m2 * (x1 - a))], col, 1.8, dash); if (Number.isFinite(k2) && d) { seg2(k2, GY, 1); q.C(X(a + d), Y(y2), 4, GY); } if (Number.isFinite(k)) seg2(k, R); q.C(X(a), Y(y), 4.5, R); L = [['関数', 'y = ' + src], ['接点', `(${nice(a)}, ${nice(y)})`], ['微分係数(接線の傾き)', Number.isFinite(k) ? nice(k) : 'ない', 1], Number.isFinite(k) && ['接線', ln(k, y - k * a), 1], Number.isFinite(k) && Math.abs(k) > 1e-7 && ['法線', ln(-1 / k, y + a / k)], d && ['平均変化率(点線)', `h = ${fmt(d)} のとき ${nice(k2)}`]]; }
      q.c.restore(); rows(out, L);
    };
    const f1 = line('関数 y =', src, v => { try { const g = compile(v); g(1); f = g; src = v; er.textContent = ''; upd(); } catch { er.textContent = '式を読み取れません。例: x^3 - 3x、sin(x)、sqrt(x)'; } }, '例: x^3 - 3x');
    const build = () => { box.replaceChildren(...(mode === 't' ? [nf('接点の x', -5, 5, .1, a, v => { a = +v; upd(); }), nf('もう 1 点までの幅 h', -3, 3, .1, d, v => { d = +(+v).toFixed(6); upd(); })] : [h('div', { className: 'two' }, nf('左の端', -5, 5, .5, l, v => { l = +v; upd(); }), nf('右の端', -5, 8, .5, u, v => { u = +v; upd(); })), nf('分ける数', 1, 60, 1, n, v => { n = int(v, 1, 500); upd(); }), sel('形', [['l', '長方形(左の端)'], ['m', '長方形(真ん中)'], ['r', '長方形(右の端)'], ['z', '台形']], e, v => { e = v; upd(); })])); upd(); };
    b.append(seg([['t', '接線'], ['a', '面積(定積分)']], mode, v => { mode = v; build(); }, '見るもの'), f1, er, q.cv, box, out, bar(putB(() => txt(L)), picB(q), btn('グラフを入れる', () => { const k = D(a); putGraph(mode === 't' && Number.isFinite(k) ? [src, `(${+k.toFixed(6)})*(x-(${a}))+(${+f(a).toFixed(6)})`] : [src], { x0: -5, x1: 5, y0: -5, y1: 5 }); }))); build();
  }

  function test(b) {
    const P = X5.dist, o = { k: 't', a: .05, x: 52, m: 50, s: 5, n: 25, c: 60, N: 100, p: .5, ob: '18, 22, 25, 15, 24, 16', ex: '' }; let L = [], sh = null; const q = pic(320, 170), out = res(), box = h('div', { className: 'stack' });
    const upd = () => {
      let st, k, df = 1, two = true, add = [], z = v => P.crit(x => P.PDF.z[1](x), v, true); const al = o.a;
      if (o.k === 't') { df = o.n - 1; k = 't'; st = (o.x - o.m) / (o.s / Math.sqrt(o.n)); const c = P.crit(x => P.PDF.t[1](x, df), al / 2, true), e = c * o.s / Math.sqrt(o.n); add = [[`${100 - al * 100}% 信頼区間`, `${sg(o.x - e)} 〜 ${sg(o.x + e)}`]]; }
      if (o.k === 'z') { k = 'z'; st = (o.x - o.m) / (o.s / Math.sqrt(o.n)); const e = z(al / 2) * o.s / Math.sqrt(o.n); add = [[`${100 - al * 100}% 信頼区間`, `${sg(o.x - e)} 〜 ${sg(o.x + e)}`]]; }
      if (o.k === 'p') { k = 'z'; const r = o.c / o.N; st = (r - o.p) / Math.sqrt(o.p * (1 - o.p) / o.N); const e = z(al / 2) * Math.sqrt(r * (1 - r) / o.N); add = [['標本の比率', sg(r)], [`${100 - al * 100}% 信頼区間`, `${sg(r - e)} 〜 ${sg(r + e)}`], Math.min(o.N * o.p, o.N * (1 - o.p)) < 5 && ['注意', '数が少ないので、正規分布で近づけるのは不正確です']]; }
      if (o.k === 'c') { k = 'c'; two = false; const l = s => s.split(/[\s,、，]+/).filter(Boolean).map(Number), ob = l(o.ob), S = ob.reduce((x, y) => x + y, 0), r = o.ex.trim() ? l(o.ex) : ob.map(() => 1), T = r.reduce((x, y) => x + y, 0); if (ob.length < 2 || ob.length !== r.length || [...ob, ...r].some(v => !(v >= 0)) || r.some(v => !v)) { sh = null; L = [['数が合いません', '観測した数と理論の比を、同じ個数だけ入れてください']]; rows(out, L); q.cls(); return; } df = ob.length - 1; const E = r.map(v => v / T * S); st = ob.reduce((s, v, i) => s + (v - E[i]) ** 2 / E[i], 0); add = [['期待される数', E.map(v => sg(v)).join(', ')], Math.min(...E) < 5 && ['注意', '期待される数が 5 より小さいものがあります']]; }
      const f = x => P.PDF[k][1](x, df), sym = k !== 'c', c = P.crit(f, two ? al / 2 : al, sym), pv = Math.min(1, (two ? 2 : 1) * P.tail(f, two ? Math.abs(st) : st, sym)), rej = pv < al, nm = P.PDF[k][0].replace('(標準)', '') + (k === 'z' ? '' : `(自由度 ${df})`);
      L = [['使う分布', nm], [{ t: 't 値', z: 'z 値', c: 'χ² 値' }[k], sg(st, 5), 1], ['棄却域', two ? `±${c.toFixed(3)} の外側` : `${c.toFixed(3)} より大きい`], ['p 値', pv < 1e-4 ? '0.0001 より小さい' : pv.toFixed(4), 1], ['結論', rej ? `有意水準 ${al * 100}% で、帰無仮説を棄却する(差があるといえる)` : `有意水準 ${al * 100}% では棄却できない(差があるとはいえない)`, 1], ...add]; rows(out, L); sh = [k, df];
      const hi = k === 'c' ? Math.max(8, df + 4 * Math.sqrt(2 * df), Math.min(st * 1.1, df * 4 + 20)) : Math.max(4.2, Math.min(9, Math.abs(st) * 1.15)), lo = sym ? -hi : 0; let M = 0; for (let i = 1; i <= 200; i++) M = Math.max(M, f(lo + (hi - lo) * i / 200)); M = Math.min(M, .8); const X = v => 14 + (v - lo) / (hi - lo) * 292, Y = v => 130 - Math.min(v, M * 1.05) / M * 108; q.cls();
      const fill = (u, v) => { if (v <= u) return; q.c.beginPath(); q.c.moveTo(X(u), 130); for (let i = 0; i <= 40; i++) { const x = u + (v - u) * i / 40; q.c.lineTo(X(x), Y(f(x))); } q.c.lineTo(X(v), 130); q.c.fillStyle = '#ff9db3'; q.c.fill(); }; fill(c, hi); if (two) fill(lo, -c); const g = []; for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * (i || .01) / 200; g.push(X(x), Y(f(x))); } q.L([8, 130, 312, 130]); q.L(g, B, 2); for (const v of two ? [-c, c] : [c]) { q.L([X(v), 130, X(v), 100], R, 1.2, 1); q.T(mi(v.toFixed(2)), X(v), 141, 11, R); }
      const sx = Math.max(10, Math.min(310, X(st))); q.A(sx, 40, sx, 128, G, 2); q.T(mi(sg(st)), Math.max(30, Math.min(290, sx)), 32, 13, G, 'center', 1); q.T('赤い所: 棄却域  緑の矢印: 今回の値', 160, 158, 11);
    };
    const N = (l, k, a, c, s, i) => nf(l, a, c, s, o[k], v => { o[k] = i ? Math.max(a, Math.round(v)) : +v; if (k === 's') o.s = Math.max(1e-9, o.s); if (k === 'p') o.p = Math.max(.001, Math.min(.999, o.p)); if (o.c > o.N) o.c = o.N; upd(); });
    const build = () => { box.replaceChildren(...(o.k === 'c' ? [line('観測した数', o.ob, v => { o.ob = v; upd(); }, '例: 18, 22, 25'), line('理論の比(空なら全部同じ)', o.ex, v => { o.ex = v; upd(); }, '例: 9, 3, 3, 1')] : o.k === 'p' ? [N('あてはまった数', 'c', 0, 500, 1, 1), N('調べた数', 'N', 1, 1000, 1, 1), N('仮説の比率', 'p', .05, .95, .05)] : [h('div', { className: 'two' }, N('標本の平均', 'x', 0, 100, .5), N('仮説の平均', 'm', 0, 100, .5)), h('div', { className: 'two' }, N(o.k === 't' ? '標本の標準偏差(不偏)' : '母標準偏差', 's', .5, 30, .5), N('標本の大きさ', 'n', 2, 200, 1, 1))])); upd(); };
    b.append(sel('調べること', [['t', '平均(t 検定)'], ['z', '平均(母標準偏差が分かるとき)'], ['p', '比率'], ['c', '比や割合のあてはまり(χ² 検定)']], o.k, v => { o.k = v; build(); }), box, seg([[.1, '10%'], [.05, '5%'], [.01, '1%']], o.a, v => { o.a = v; upd(); }, '有意水準'), q.cv, out, bar(putB(() => txt(L)), picB(q), btn('分布の素材を入れる', () => sh && putMat('kentei', { k: sh[0], n: sh[1], a: o.a, s: sh[0] === 'c' ? '1' : '2' })))); build();
  }

  /* ==== 理科 ==== */
  function wave(b, w) {
    let o = { a1: 1, l1: 2, a2: 1, l2: 2, d: -1, v: 1 }, t = 0, run = !matchMedia('(prefers-reduced-motion: reduce)').matches; const q = pic(320, 230), note = h('p', { className: 'note' });
    const draw = () => { q.cls(); const y = (x, a, l, d) => a * Math.sin(TAU * (x - d * o.v * t) / l), Y = [48, 108, 184]; [['波 1', B, x => y(x, o.a1, o.l1, 1)], ['波 2', G, x => y(x, o.a2, o.l2, o.d)], ['重ねた波', R, x => y(x, o.a1, o.l1, 1) + y(x, o.a2, o.l2, o.d)]].forEach(([n, c, f], i) => { q.L([14, Y[i], 306, Y[i]], '#c3cad6', 1); const p = []; for (let k = 0; k <= 292; k += 1.5) p.push(14 + k, Y[i] - f(k / 36.5) * 18); q.L(p, c, i === 2 ? 2.6 : 1.8); q.T(n, 16, Y[i] - (i === 2 ? 44 : 30), 12, c, 'left', 1); if (i < 2) { const s = i ? o.d : 1; q.A(s > 0 ? 270 : 304, Y[i] - 30, s > 0 ? 304 : 270, Y[i] - 30, c); } }); if (o.d < 0 && o.l1 === o.l2 && o.a1 === o.a2) for (let k = 0; k * o.l1 / 2 <= 8; k++) q.C(14 + k * o.l1 / 2 * 36.5, Y[2], 3.5, INK); };
    const tell = () => { note.textContent = o.d < 0 && o.l1 === o.l2 && o.a1 === o.a2 ? '同じ波が向かい合うと、進まない波(定常波)になります。黒い点は節です。' : o.d > 0 && o.l1 === o.l2 ? `同じ波長で同じ向きなら、波の形のまま高さが ${fmt(+(o.a1 + o.a2).toFixed(2))} になります。` : o.d > 0 ? '波長が少しちがうと、強い所と弱い所ができます(うなり)。' : '重ねた波の高さは、いつも 2 つの波の高さの和です。'; draw(); }, N = (l, k, a, c, s) => nf(l, a, c, s, o[k], v => { o[k] = Math.max(a, +v); tell(); }, '', { open: false });
    const go = btn(run ? '止める' : '動かす', () => { run = !run; go.textContent = run ? '止める' : '動かす'; }, 'main'); b.append(q.cv, note, h('div', { className: 'two' }, N('波 1 の高さ', 'a1', 0, 1.5, .1), N('波 1 の波長', 'l1', 1, 6, .25), N('波 2 の高さ', 'a2', 0, 1.5, .1), N('波 2 の波長', 'l2', 1, 6, .25)), seg([[-1, '向かい合う'], [1, '同じ向き']], o.d, v => { o.d = v; tell(); }, '波 2 の向き'), bar(go, btn('少し進める', () => { run = false; go.textContent = '動かす'; t += .1; draw(); }), picB(q))); tell(); loop(w, dt => { if (run) { t += dt; draw(); } });
  }

  const IND = { pp: ['フェノールフタレイン', p => p < 8 ? '#fbfdff' : p < 9.8 ? '#ffc4dc' : '#f25ca2', '無色 → 赤'], btb: ['BTB 溶液', p => p < 6 ? '#ffe45c' : p < 7.6 ? '#7ccf7a' : '#4b86e8', '黄 → 緑 → 青'], mo: ['メチルオレンジ', p => p < 3.1 ? '#f2564a' : p < 4.4 ? '#ffa24d' : '#ffdf5e', '赤 → 黄'] };
  function titration(b) {
    let k = 'ss', v = 0, d = 'btb', L = []; const NA = { ss: ['塩酸', '水酸化ナトリウム水溶液'], ws: ['酢酸', '水酸化ナトリウム水溶液'], sw: ['塩酸', 'アンモニア水'], ww: ['酢酸', 'アンモニア水'] }, q = pic(320, 220), out = res();
    const upd = () => { const p = X5.titr(k, v), c = IND[d][1](p), X = x => 150 + x * 7.6, Y = y => 190 - y * 12.6; q.cls(); q.R(56, 6, 10, 104, '#f2f8ff', INK); q.R(57, 6 + v * 4.4, 8, 104 - v * 4.4, '#bfe0ff'); q.L([61, 110, 61, 122], INK, 2.4); q.R(48, 112, 26, 5, '#c9a86a', INK); if (v > 0 && v < 20) q.C(61, 134, 2.4, '#6db0ee'); q.c.beginPath(); q.c.moveTo(52, 140); q.c.lineTo(52, 156); q.c.lineTo(24, 204); q.c.lineTo(98, 204); q.c.lineTo(70, 156); q.c.lineTo(70, 140); q.c.save(); q.c.clip(); const top = 186 - v * .9; q.R(20, top, 82, 206 - top, c); q.c.restore(); q.c.strokeStyle = INK; q.c.lineWidth = 1.8; q.c.stroke(); q.A(150, 190, 312, 190); q.A(150, 190, 150, 8); for (const y of [0, 7, 14]) q.T(y, 141, Y(y), 11); q.L([150, Y(7), 304, Y(7)], '#c3cad6', 1, 1); for (const x of [0, 10, 20]) q.T(x, X(x), 201, 11); q.T('pH', 160, 10, 11, INK, 'left'); q.T('加えた体積(mL)', 232, 213, 11); const g = []; for (let i = 0; i <= 100; i++) g.push(X(i / 5), Y(X5.titr(k, i / 5))); q.L(g, '#b9c6ea', 1.6); q.L(g.slice(0, 2 * (Math.round(v * 5) + 1)), B, 2.6); q.C(X(v), Y(p), 4.5, R); L = [['コニカルビーカー', `${NA[k][0]} 0.1mol/L、10mL`], ['ビュレット', `${NA[k][1]} 0.1mol/L を ${fmt(v)}mL`], ['pH', p.toFixed(2), 1], ['ようす', Math.abs(v - 10) < .05 ? '中和点(酸と塩基がちょうど反応した)' : v < 10 ? '酸が残っている' : '塩基が余っている'], ['指示薬', `${IND[d][0]}(${IND[d][2]})`]]; rows(out, L); };
    b.append(sel('組み合わせ', Object.entries(NA).map(([x, y]) => [x, y.join(' + ')]), k, x => { k = x; upd(); }), sel('指示薬', Object.entries(IND).map(([x, y]) => [x, y[0]]), d, x => { d = x; upd(); }), q.cv, nf('加えた体積', 0, 20, .1, v, x => { v = Math.max(0, Math.min(20, +x)); upd(); }, 'mL', { open: false }), out, bar(putB(() => txt(L)), picB(q), btn('滴定曲線を入れる', () => putMat('tekitei', { k })))); upd();
  }

  function sun(b) {
    const D = new Date(); let la = 35, m = D.getMonth() + 1, d = D.getDate(), L = []; const q = pic(320, 190), out = res(), hm = t => { t = Math.round(((t + 24) % 24) * 60); return `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`; };
    const upd = () => {
      const n = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d, de = deg(Math.asin(Math.sin(rad(23.44)) * Math.sin(TAU * (n - 80.5) / 365.25 + .0334 * Math.sin(TAU * (n - 3) / 365.25)))), f = rad(la), s = rad(de), c = (Math.sin(rad(-.833)) - Math.sin(f) * Math.sin(s)) / (Math.cos(f) * Math.cos(s)), H = c >= 1 ? 0 : c <= -1 ? 180 : deg(Math.acos(c)), noon = 90 - Math.abs(la - de);
      L = [['南中高度', `${noon.toFixed(1)}°${la < de ? '(北の空を通る)' : ''}`, 1], ['日の出 → 日の入り', H === 0 ? '太陽は 1 日中のぼらない(極夜)' : H === 180 ? '太陽は 1 日中しずまない(白夜)' : `${hm(12 - H / 15)} → ${hm(12 + H / 15)}`, 1], ['昼の長さ', `${Math.floor(H / 7.5)} 時間 ${Math.round(H / 7.5 % 1 * 60) % 60} 分`], ['太陽の赤緯', `${mi(de.toFixed(1))}°`], ['時刻について', '太陽が真南に来るときを 12 時とした時刻です。時計の時刻は、経度などで数分から数十分ずれます。']]; rows(out, L);
      const sh = la < de, X = a => 20 + ((sh ? (a + 180) % 360 : a)) / 360 * 280, Y = h2 => 158 - h2 * 1.55; q.cls(); q.R(14, 158, 292, 26, '#e6efdc'); q.L([14, 158, 306, 158]); (sh ? ['南', '西', '北', '東', '南'] : ['北', '東', '南', '西', '北']).forEach((t, i) => { q.T(t, 20 + i * 70, 171, 12, INK, 'center', 1); q.L([20 + i * 70, 158, 20 + i * 70, 153]); }); for (const y of [30, 60, 90]) { q.L([14, Y(y), 306, Y(y)], '#d5dbe6', 1, 1); q.T(y + '°', 18, Y(y) + 8, 10, GY, 'left'); }
      const at = t => { const h2 = rad(t * 15 - 180), al = Math.asin(Math.sin(f) * Math.sin(s) + Math.cos(f) * Math.cos(s) * Math.cos(h2)); let az = deg(Math.atan2(-Math.cos(s) * Math.sin(h2), Math.sin(s) * Math.cos(f) - Math.cos(s) * Math.sin(f) * Math.cos(h2))); return [X((az + 360) % 360), Y(deg(al)), al]; }; let g = []; for (let i = 0; i <= 240; i++) { const p = at(i / 10); if (p[2] < -.01 || g.length && Math.abs(p[0] - g[g.length - 2]) > 90) { if (g.length > 3) q.L(g, O, 2.4); g = []; if (p[2] < -.01) continue; } g.push(p[0], p[1]); } if (g.length > 3) q.L(g, O, 2.4); for (let t = 0; t < 24; t++) { const p = at(t); if (p[2] > 0) { q.C(p[0], p[1], t === 12 ? 7 : 3.2, '#ffc53d', O); if (t % 3 === 0) q.T(t + '時', p[0], p[1] - (t === 12 ? 14 : 11), 10); } }
    };
    b.append(q.cv, nf('緯度(南緯は −)', -90, 90, 1, la, v => { la = Math.max(-90, Math.min(90, +v)); if (Math.abs(la) === 90) la *= .9999; upd(); }, '°', { open: false }), h('div', { className: 'two' }, nf('月', 1, 12, 1, m, v => { m = int(v, 1, 12); upd(); }, '月', { open: false }), nf('日', 1, 31, 1, d, v => { d = int(v, 1, 31); upd(); }, '日', { open: false })), out, bar(putB(() => txt(L.slice(0, 3))), picB(q), btn('透明半球を入れる', () => putMat('tentai', { k: 't', la: Math.round(la) })))); upd();
  }

  function moon(b) {
    const S = 29.53; let a = 7, L = []; const q = pic(320, 190), out = res(), hm = t => { t = Math.round(((t % 24) + 24) % 24 * 2) / 2 % 24; return `${Math.floor(t)} 時${t % 1 ? '半' : ''}ごろ`; };
    const NM = [[1, '新月'], [2.5, '二日月'], [4, '三日月'], [6.2, '五日月から六日月'], [8.6, '上弦の月'], [11.8, '九日月から十一日月'], [13.8, '十三夜の月'], [15.8, '満月'], [16.8, '十六夜(いざよい)の月'], [18.6, '立ち待ち月など'], [21, '欠けていく月'], [23.4, '下弦の月'], [27.4, '明け方の細い月'], [28.6, '有明の細い月'], [99, '新月']], fullMoon = (x, y, r, t) => { const c = q.c, k = Math.cos(t); q.C(x, y, r, '#39404f'); const wax = Math.sin(t) >= 0; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !wax); c.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, wax ? k > 0 : k <= 0); c.fillStyle = '#ffe9a0'; c.fill(); };
    const upd = () => {
      const t = a / S * TAU, tr = 12 + a / S * 24, lit = (1 - Math.cos(t)) / 2, nm = NM.find(x => a < x[0])[1]; q.cls(); q.R(200, 6, 114, 160, '#141a2c'); fullMoon(257, 86, 44, t); q.T('北半球での見え方', 257, 180, 11); const E = [92, 100], M = [E[0] + 62 * Math.cos(-t), E[1] + 62 * Math.sin(-t)]; q.C(...E, 62, null, '#b8c0cf'); for (const y of [40, 80, 120, 160]) q.A(192, y, 172, y, O); q.T('太陽の光', 172, 22, 11, O); const half = (x, y, r, col) => { q.C(x, y, r, '#39404f'); q.c.beginPath(); q.c.arc(x, y, r, -Math.PI / 2, Math.PI / 2); q.c.fillStyle = col; q.c.fill(); }; half(...E, 17, '#8fc3f5'); half(...M, 9, '#ffe9a0'); q.T('地球', E[0], E[1] + 28, 11); q.L([...E, ...M], '#b8c0cf', 1, 1); q.T('北極の上から見た図', 92, 182, 11);
      L = [['月齢', a.toFixed(1)], ['よび名', nm, 1], ['明るい部分', `${Math.round(lit * 100)}%`], ['南に来る', hm(tr), 1], ['東からのぼる', hm(tr - 6)], ['西にしずむ', hm(tr + 6)], ['注意', 'のぼる時刻としずむ時刻はめやすです。季節によって 1〜2 時間ほど変わります。']]; rows(out, L);
    };
    b.append(q.cv, nf('月齢(新月からの日数)', 0, 29.5, .5, a, v => { a = Math.max(0, Math.min(29.5, +v)); upd(); }, '日', { open: false }), out, bar(putB(() => txt(L.slice(0, 6))), picB(q), btn('月の満ち欠けの図を入れる', () => putMat('moon', {})))); upd();
  }

  function circuit(b) {
    let k = 's', V = 6, r = [10, 20, 30], L = []; const q = pic(320, 170), out = res(), box = h('div', { className: 'stack' });
    const upd = () => {
      const n = k === 's' || k === 'p' ? 2 : 3, r23 = r[1] * r[2] / (r[1] + r[2]), Rt = k === 's' ? r[0] + r[1] : k === 'p' ? r[0] * r[1] / (r[0] + r[1]) : k === 'm' ? r[0] + r23 : (r[0] + r[1]) * r[2] / (r[0] + r[1] + r[2]), I = V / Rt, i = k === 's' ? [I, I] : k === 'p' ? [V / r[0], V / r[1]] : k === 'm' ? [I, I * r23 / r[1], I * r23 / r[2]] : [V / (r[0] + r[1]), V / (r[0] + r[1]), V / r[2]];
      const A = v => v < 1 ? `${sg(v * 1000, 3)}mA` : `${sg(v, 3)}A`; L = [['全体の抵抗', sg(Rt) + 'Ω', 1], ['全体の電流', A(I), 1], ...i.map((v, j) => [`抵抗 ${j + 1}(${fmt(r[j])}Ω)`, `電流 ${A(v)}、電圧 ${sg(v * r[j], 3)}V、電力 ${sg(v * v * r[j], 3)}W`]), ['全体の電力', sg(V * I) + 'W'], ['考え方', { s: '直列: 電流はどこも同じ。抵抗はたし算。', p: '並列: 電圧はどこも同じ。逆数のたし算。', m: '並列の部分を先に 1 つの抵抗にまとめ、次に直列でたす。', n: '直列の部分を先にたし、次に並列でまとめる。' }[k]]]; rows(out, L);
      q.cls(); const res1 = (x, y, j) => { q.R(x - 24, y - 9, 48, 18, '#fff0c2', INK); q.T(fmt(r[j]) + 'Ω', x, y, 12, INK, 'center', 1); q.T('抵抗 ' + (j + 1), x, y - 17, 10, B); }, W = (...p) => q.L(p, INK, 1.6); W(150, 150, 30, 150, 30, k === 's' || k === 'm' ? 60 : 36); W(162, 150, 290, 150, 290, k === 's' || k === 'm' ? 60 : 36); q.L([150, 136, 150, 164], INK, 1.8); q.L([162, 143, 162, 157], INK, 3.4); q.T(fmt(V) + 'V', 156, 126, 13, R, 'center', 1); q.A(30, 128, 30, 106, R); q.T(A(I), 36, 118, 12, R, 'left', 1);
      if (k === 's') { W(30, 60, 290, 60); res1(105, 60, 0); res1(215, 60, 1); } if (k === 'p') { W(30, 36, 290, 36); W(30, 92, 290, 92); W(30, 92, 30, 36); W(290, 92, 290, 36); res1(160, 36, 0); res1(160, 92, 1); } if (k === 'm') { W(30, 60, 160, 60); W(270, 60, 290, 60); W(270, 32, 160, 32, 160, 88, 270, 88, 270, 32); res1(95, 60, 0); res1(215, 32, 1); res1(215, 88, 2); } if (k === 'n') { W(30, 36, 290, 36); W(30, 92, 290, 92); res1(105, 36, 0); res1(215, 36, 1); res1(160, 92, 2); } void n;
    };
    const build = () => { const n = k === 's' || k === 'p' ? 2 : 3; box.replaceChildren(nf('電池の電圧', 1.5, 24, .5, V, v => { V = Math.max(.01, +v); upd(); }, 'V'), ...r.slice(0, n).map((v, j) => nf(`抵抗 ${j + 1}`, 1, 100, 1, v, x => { r[j] = Math.max(.01, +x); upd(); }, 'Ω'))); upd(); };
    b.append(seg([['s', '直列'], ['p', '並列'], ['m', '直列+並列'], ['n', '並列+直列']], k, v => { k = v; build(); }, 'つなぎ方'), q.cv, box, out, bar(putB(() => txt(L)), picB(q))); build();
  }

  const tet = (r, f = 0) => [[0, r, 0], ...[0, 120, 240].map(a => [r * .943 * Math.cos(rad(a + f)), -r / 3, r * .943 * Math.sin(rad(a + f))])], ring = (r, n, o = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(TAU * i / n + o), r * Math.sin(TAU * i / n + o), 0]);
  const MOL = {
    水: ['H₂O', '折れ線形、角度 104.5°。電気のかたよりが残る(極性分子)', () => [['O', 0, 0, 0], ['H', .76, -.59, 0], ['H', -.76, -.59, 0]], [[0, 1], [0, 2]]],
    二酸化炭素: ['CO₂', '直線形。かたよりが打ち消し合う(無極性分子)', () => [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], [[0, 1, 2], [0, 2, 2]]],
    アンモニア: ['NH₃', '三角錐形、角度 107°', () => [['N', 0, .1, 0], ...[0, 120, 240].map(a => ['H', .94 * Math.cos(rad(a)), -.28, .94 * Math.sin(rad(a))])], [[0, 1], [0, 2], [0, 3]]],
    メタン: ['CH₄', '正四面体形、角度 109.5°', () => [['C', 0, 0, 0], ...tet(1.09).map(v => ['H', ...v])], [[0, 1], [0, 2], [0, 3], [0, 4]]],
    エタン: ['C₂H₆', '単結合なので、まん中で回転できる', () => [['C', -.77, 0, 0], ['C', .77, 0, 0], ...[0, 120, 240].flatMap(a => [['H', -1.16, 1.02 * Math.cos(rad(a)), 1.02 * Math.sin(rad(a))], ['H', 1.16, 1.02 * Math.cos(rad(a + 60)), 1.02 * Math.sin(rad(a + 60))]])], [[0, 1], [0, 2], [0, 4], [0, 6], [1, 3], [1, 5], [1, 7]]],
    エチレン: ['C₂H₄', '平面形。二重結合は回転できない', () => [['C', -.67, 0, 0], ['C', .67, 0, 0], ...[[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([x, y]) => ['H', x * 1.23, y * .93, 0])], [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]]],
    アセチレン: ['C₂H₂', '直線形。三重結合', () => [['C', -.6, 0, 0], ['C', .6, 0, 0], ['H', -1.66, 0, 0], ['H', 1.66, 0, 0]], [[0, 1, 3], [0, 2], [1, 3]]],
    エタノール: ['C₂H₅OH', '-OH があるので水によく溶ける', () => [['C', -1.2, -.25, 0], ['C', 0, .55, 0], ['O', 1.2, -.22, 0], ['H', 1.95, .35, 0], ['H', -2.1, .38, 0], ['H', -1.22, -.9, .88], ['H', -1.22, -.9, -.88], ['H', 0, 1.2, .88], ['H', 0, 1.2, -.88]], [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]]],
    ベンゼン: ['C₆H₆', '正六角形で平ら。炭素どうしの結合はどれも同じ長さ', () => [...ring(1.39, 6).map(v => ['C', ...v]), ...ring(2.47, 6).map(v => ['H', ...v])], Array.from({ length: 6 }, (_, i) => [[i, (i + 1) % 6, 1.5], [i, i + 6]]).flat()],
    六フッ化硫黄: ['SF₆', '正八面体形、角度 90°', () => [['S', 0, 0, 0], ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => ['F', ...v.map(t => t * 1.56)])], [1, 2, 3, 4, 5, 6].map(i => [0, i])]
  }, ATOM = { H: ['#f4f6fa', .3], C: ['#59606b', .42], O: ['#e24a4a', .4], N: ['#5b7cf0', .4], S: ['#f0c62e', .5], F: ['#7ed08a', .37] };
  function molecule(b, w) {
    let k = '水', ax = -.35, ay = .5, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, held = null; const q = pic(320, 250), t = h('p', { className: 'note' });
    const draw = () => { const M = MOL[k], P0 = M[2](), mx = Math.max(...P0.map(p => Math.hypot(p[1], p[2], p[3]))) + .5, s = 108 / mx, C = Math.cos(ay), S = Math.sin(ay), c = Math.cos(ax), n = Math.sin(ax), P = P0.map(([e, x, y, z]) => { const X = x * C + z * S, Z = z * C - x * S; return [e, X, y * c - Z * n, y * n + Z * c]; }), XY = p => { const f = 6 / (6 - p[3] / mx * 1.4); return [160 + p[1] * s * f, 122 - p[2] * s * f, f]; }; q.cls(); const it = [...P.map((p, i) => [p[3], 0, p, i]), ...M[3].map(([i, j, o = 1]) => [(P[i][3] + P[j][3]) / 2 - .05, 1, P[i], P[j], o])].sort((x, y) => x[0] - y[0]); for (const [, bd, p, r, o] of it) { const [x0, y0, f] = XY(p); let x = x0, y = y0; if (bd) { const dl = Math.hypot(r[1] - p[1], r[2] - p[2], r[3] - p[3]), cut = (m, n) => XY([0, ...[1, 2, 3].map(i => m[i] + (n[i] - m[i]) * ATOM[m[0]][1] * .85 / dl)]), [u, v] = cut(r, p); [x, y] = cut(p, r); const l = Math.hypot(u - x, v - y) || 1, nx = -(v - y) / l * 5, ny = (u - x) / l * 5, m = Math.ceil(o); for (let i = 0; i < m; i++) { const d = (i - (m - 1) / 2) * 1.5; q.L([x + nx * d, y + ny * d, u + nx * d, v + ny * d], '#7b8494', m > 1 ? 4 : 7, o === 1.5 && i === 1); } } else { const a = ATOM[p[0]], R0 = a[1] * s * f * .95, g = q.c.createRadialGradient(x - R0 * .35, y - R0 * .4, R0 * .1, x, y, R0); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, a[0]); g.addColorStop(1, a[0]); q.C(x, y, R0, g, '#2b303a'); q.T(p[0], x, y, Math.max(11, R0 * .75), INK, 'center', 1); } } q.T(`${k} ${M[0]}`, 160, 240, 14, INK, 'center', 1); };
    const set = () => { t.textContent = MOL[k][1] + '。指やペンで回せます。'; draw(); }; q.cv.style.touchAction = 'none'; q.cv.style.cursor = 'grab'; q.cv.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; try { q.cv.setPointerCapture(e.pointerId); } catch { /* 離れた後 */ } }); q.cv.addEventListener('pointermove', e => { if (!held) return; ay += (e.clientX - held[0]) * .012; ax += (e.clientY - held[1]) * .012; held = [e.clientX, e.clientY]; draw(); }); for (const n of ['pointerup', 'pointercancel']) q.cv.addEventListener(n, () => { held = null; });
    const go = btn(on ? '止める' : '回す', () => { on = !on; go.textContent = on ? '止める' : '回す'; }); b.append(sel('分子', Object.keys(MOL).map(x => [x, `${x} ${MOL[x][0]}`]), k, v => { k = v; set(); }), q.cv, t, bar(btn('この向きの図を入れる', q.put, 'main'), go, putB(() => `${k} ${MOL[k][0]}: ${MOL[k][1]}`))); set(); loop(w, dt => { if (on && !held) { ay += dt * .7; draw(); } });
  }

  /* ==== 情報 ==== */
  const logicParse = src => {
    const s = src.normalize('NFKC').replace(/\bnot\b|!|~|￢/gi, '¬').replace(/\band\b|&+|[・·*]/gi, '∧').replace(/\bxor\b/gi, '⊕').replace(/\bor\b|\|+|\+/gi, '∨').replace(/<->|<=>|⇔|↔/g, '≡').replace(/->|=>|⇒/g, '→').replace(/\s/g, '').replace(/[a-z]/g, c => c.toUpperCase()); let i = 0; const V = new Set(), eat = c => s[i] === c && (i++, true), bad = () => { throw new Error(); };
    const bin = (c, nx, f) => () => { let a = nx(); while (eat(c)) { const l = a, r = nx(); a = E => f(l(E), r(E)); } return a; }, atom = () => { if (eat('¬')) { const a = atom(); return E => !a(E); } let r; if (eat('(')) { r = eqv(); if (!eat(')')) bad(); } else if (/[A-Z]/.test(s[i] || '')) { const c = s[i++]; V.add(c); r = E => E[c]; } else if (s[i] === '0' || s[i] === '1') { const v = s[i++] === '1'; r = () => v; } else bad(); while (eat("'")) { const a = r; r = E => !a(E); } return r; };
    const and = bin('∧', atom, (a, c) => a && c), xor = bin('⊕', and, (a, c) => a !== c), or = bin('∨', xor, (a, c) => a || c), imp = () => { const a = or(); if (!eat('→')) return a; const r = imp(); return E => !a(E) || r(E); }, eqv = bin('≡', imp, (a, c) => a === c), f = eqv(); if (i < s.length || V.size > 4) bad(); return { f, V: [...V].sort(), s: s.replace(/≡/g, '⇔') };
  };
  function logic(b) {
    let s1 = '¬(A ∧ B)', s2 = '¬A ∨ ¬B', tf = false, T = null, focus; const out = h('div', { className: 'ltab' }), msg = res(), i1 = h('input', { type: 'text', value: s1, 'aria-label': '式 1', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: e => { s1 = e.target.value; upd(); }, onfocus: e => { focus = e.target; } }), i2 = h('input', { type: 'text', value: s2, 'aria-label': '式 2', placeholder: '空でも使えます', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: e => { s2 = e.target.value; upd(); }, onfocus: e => { focus = e.target; } }); focus = i1;
    const upd = () => { let P; try { P = [s1, s2].filter(x => x.trim()).map(logicParse); if (!P.length) throw 0; } catch { T = null; out.replaceChildren(); return rows(msg, [['式を読み取れません', 'A〜Z の文字(4 つまで)と、下の記号を使ってください']]); } const V = [...new Set(P.flatMap(p => p.V))].sort(); if (V.length > 4) { T = null; out.replaceChildren(); return rows(msg, [['文字が多すぎます', '4 つまでにしてください']]); } const v = x => tf ? x ? '真' : '偽' : x ? '1' : '0', R0 = Array.from({ length: 1 << V.length }, (_, n) => { const E = Object.fromEntries(V.map((c, i) => [c, !!(n >> (V.length - 1 - i) & 1)])); return [V.map(c => E[c]), P.map(p => p.f(E))]; }); T = [[...V, ...P.map(p => p.s)], ...R0.map(([a, c]) => [...a, ...c].map(v))]; const same = P.length === 2 && R0.every(r => r[1][0] === r[1][1]), al = P.length === 1 && (R0.every(r => r[1][0]) ? 'いつも真(恒真式)' : R0.every(r => !r[1][0]) ? 'いつも偽(矛盾)' : '真になる場合と偽になる場合がある'); out.replaceChildren(h('table', {}, h('tr', {}, T[0].map(c => h('th', {}, c))), R0.map(([a, c], i) => h('tr', { className: P.length === 2 && c[0] !== c[1] ? 'ng' : '' }, T[i + 1].map((x, j) => h('td', { className: j >= V.length && c[j - V.length] ? 'on' : '' }, x)))))); rows(msg, [P.length === 2 ? ['2 つの式', same ? '同じ値になる(同値)' : '値がちがう行がある(色の付いた行)', 1] : ['結果', al, 1]]); };
    const key = c => btn(c, () => { const e = focus, a = e.selectionStart ?? e.value.length, z = e.selectionEnd ?? a; e.value = e.value.slice(0, a) + c + e.value.slice(z); e.dispatchEvent(new Event('input')); e.focus(); e.setSelectionRange(a + c.length, a + c.length); });
    b.append(h('label', { className: 'mf' }, h('span', {}, '式 1'), i1), h('label', { className: 'mf' }, h('span', {}, '式 2(比べるとき)'), i2), h('div', { className: 'chips2' }, ['A', 'B', 'C', '¬', '∧', '∨', '→', '⇔', '⊕', '(', ')'].map(key)), h('p', { className: 'note' }, '¬ でない、∧ かつ、∨ または、→ ならば、⇔ 同値、⊕ どちらか一方。not、and、or でも書けます。'), toggle('真・偽で書く', tf, v => { tf = v; upd(); }), out, msg, bar(btn('表にして入れる', () => T && putMat('table', { cells: T, cw: Math.max(52, ...T[0].map(c => c.length * 11)), rh: 30, fs: 15 }), 'main'))); upd();
  }

  const ALG = {
    バブル整列: ['となりどうしを比べ、逆なら入れかえる', (a, S) => { for (let n = a.length; n > 1; n--) for (let i = 0; i + 1 < n; i++) { S(a, [i, i + 1], 1, 0, n); if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; S(a, [i, i + 1], 0, 1, n); } } }],
    選択整列: ['残りの中でいちばん小さいものを、前から順に置く', (a, S) => { for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) { S(a, [m, j], 1, 0, 99, i); if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; S(a, [i, m], 0, 1, 99, i + 1); } } }],
    挿入整列: ['そろった部分の正しい場所へ、1 つずつさしこむ', (a, S) => { for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) { S(a, [j - 1, j], 1, 0); if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; S(a, [j - 1, j], 0, 1); } }],
    クイック整列: ['基準より小さい組と大きい組に分けることをくり返す', (a, S) => { const go = (l, r) => { if (l >= r) return; const p = a[r]; let k = l; for (let i = l; i < r; i++) { S(a, [i, r], 1, 0); if (a[i] < p) { if (i !== k) { [a[i], a[k]] = [a[k], a[i]]; S(a, [i, k], 0, 1); } k++; } } if (k !== r) { [a[k], a[r]] = [a[r], a[k]]; S(a, [k, r], 0, 1); } go(l, k - 1); go(k + 1, r); }; go(0, a.length - 1); }],
    マージ整列: ['半分に分けて、そろえながら合わせる', (a, S) => { const go = (l, r) => { if (r - l < 2) return; const m = (l + r) >> 1; go(l, m); go(m, r); const x = a.slice(l, m), y = a.slice(m, r); let i = 0, j = 0; for (let k = l; k < r; k++) { const c = i < x.length && j < y.length; a[k] = j >= y.length || i < x.length && x[i] <= y[j] ? x[i++] : y[j++]; const z = [...x.slice(i), ...y.slice(j)]; S([...a.slice(0, k + 1), ...z, ...a.slice(r)], [k], c ? 1 : 0, 1); } }; go(0, a.length); }],
    線形探索: ['前から 1 つずつ調べる'], 二分探索: ['そろえた列のまん中と比べ、半分ずつにしぼる']
  };
  function sorting(b, w) {
    let k = 'バブル整列', n = 10, i = 0, St = [], run = false, base = [], tm = 0; const q = pic(320, 170), note = h('p', { className: 'note' }), out = res(), find = () => !ALG[k][1];
    const make = () => { let cmp = 0, sw = 0; St = []; const S = (a, m, c, s, hi = 99, lo = -1, ok) => { cmp += c; sw += s; St.push([a.slice(), m, cmp, sw, hi, lo, ok]); }; if (find()) { const a = k === '二分探索' ? base.slice().sort((x, y) => x - y) : base.slice(), t = base[base.length * .7 | 0]; St.t = t; S(a, [], 0, 0, 99, -1); if (k === '線形探索') for (let j = 0; j < a.length; j++) { S(a, [j], 1, 0, 99, j, a[j] === t); if (a[j] === t) break; } else { let l = 0, r = a.length - 1; while (l <= r) { const m = (l + r) >> 1; S(a, [m], 1, 0, r + 1, l, a[m] === t); if (a[m] === t) break; a[m] < t ? l = m + 1 : r = m - 1; } } } else { const a = base.slice(); S(a, [], 0, 0); ALG[k][1](a, S); S(a, [], 0, 0, 0, -1, 1); } i = 0; sl.replaceChildren(range('手順', 0, St.length - 1, 1, 0, v => { i = v; draw(); })); note.textContent = ALG[k][0] + '。' + (find() ? `さがす数は ${St.t} です。` : ''); draw(); };
    const draw = () => { const [a, m, c, s, hi, lo, ok] = St[i], W = 300 / a.length, M = Math.max(...a); q.cls(); a.forEach((v, j) => { const H = 12 + v / M * 118, on = m.includes(j), out2 = find() ? k === '二分探索' && (j < lo || j >= hi) : j >= hi || j < lo; q.R(10 + j * W + 1, 150 - H, W - 2, H, ok && (on || !find()) ? '#4fc08d' : on ? '#ff8a5c' : out2 ? find() ? '#dfe4ec' : '#a9dcc0' : '#8db8ff', '#4a5568'); if (W > 15) q.T(v, 10 + (j + .5) * W, 160, 11); }); rows(out, [['比べた回数', c, 1], !find() && [k === 'マージ整列' ? '置いた回数' : '入れかえた回数', s], ['状態', ok ? find() ? '見つかった' : 'そろった' : i ? '途中' : '始まり']]); };
    const sl = h('div'), fresh = () => { base = Kit.x.shuffle(Array.from({ length: n }, (_, j) => (j + 1) * (n > 20 ? 2 : 3) + j % 2)); make(); }, to = v => sl.firstChild.set(v), go = btn('動かす', () => { run = !run; if (run && i >= St.length - 1) to(0); go.textContent = run ? '止める' : '動かす'; }, 'main'); loop(w, dt => { if (!run) return; tm += dt; if (tm < Math.max(.03, Math.min(.45, 14 / St.length))) return; tm = 0; if (i < St.length - 1) to(i + 1); else { run = false; go.textContent = '動かす'; } });
    b.append(sel('手順の種類', Object.keys(ALG).map(x => [x, x]), k, v => { k = v; run = false; go.textContent = '動かす'; make(); }), note, q.cv, sl, nf('数の個数', 4, 30, 1, n, v => { n = int(v, 4, 30); fresh(); }, '個', { open: false }), out, bar(go, btn('並びを変える', fresh), picB(q), putB(() => `${k}: ${ALG[k][0]}\n${St[0][0].join(', ')}\n比べた回数 ${St[St.length - 1][2]} 回`))); fresh();
  }

  const PRE = { 正方形: 'くり返す 4 [ 前へ 100 右へ 90 ]', 正三角形: 'くり返す 3 [ 前へ 120 右へ 120 ]', 星: 'くり返す 5 [ 前へ 140 右へ 144 ]', 花: 'くり返す 12 [ くり返す 4 [ 前へ 60 右へ 90 ] 右へ 30 ]', うずまき: '長さ = 4\nくり返す 40 [ 前へ 長さ 右へ 90 長さ = 長さ + 4 ]' };
  const turtleRun = src => {
    const tk = src.normalize('NFKC').replace(/繰り返す|くりかえす/g, 'くり返す').match(/\[|\]|=|\+|-|\*|\/|\d+\.?\d*|[^\s[\]=+\-*/\d]+/g) || []; let i = 0, x = 0, y = 0, a = -90, pen = true, n = 0; const V = {}, L = [[0, 0]], S = [L], err = m => { throw new Error(m); };
    const atom = () => { const t = tk[i++]; if (t === '-') return -atom(); if (/^\d/.test(t || '')) return +t; if (t in V) return V[t]; err(`「${t ?? '終わり'}」の所に数字が要ります`); }, mulE = () => { let v = atom(); while (tk[i] === '*' || tk[i] === '/') v = tk[i++] === '*' ? v * atom() : v / atom(); return v; }, ex = () => { let v = mulE(); while (tk[i] === '+' || tk[i] === '-') v = tk[i++] === '+' ? v + mulE() : v - mulE(); return v; };
    const go = d => { x += d * Math.cos(rad(a)); y += d * Math.sin(rad(a)); if (pen) S[S.length - 1].push([x, y]); else S.push([[x, y]]); }, block = end => { while (i < tk.length) { if (++n > 20000) err('命令が多すぎます'); const t = tk[i++]; if (t === ']') { if (!end) err('「]」が多すぎます'); return; } if (t === '前へ') go(ex()); else if (t === '後ろへ') go(-ex()); else if (t === '右へ') a += ex(); else if (t === '左へ') a -= ex(); else if (t === 'ペンを上げる') pen = false; else if (t === 'ペンを下ろす') { pen = true; S.push([[x, y]]); } else if (t === 'くり返す') { const c = Math.round(ex()); if (tk[i++] !== '[') err('「くり返す 回数」の後に [ が要ります'); const s0 = i; if (c < 1) { let d = 1; while (d && i < tk.length) { if (tk[i] === '[') d++; if (tk[i] === ']') d--; i++; } continue; } for (let k = 0; k < c; k++) { i = s0; block(true); } } else if (tk[i] === '=') { i++; V[t] = ex(); } else err(`「${t}」は知らない命令です`); } if (end) err('「]」が足りません'); }; block(false); return { S: S.filter(l => l.length > 1), x, y, a };
  };
  function turtle(b, w) {
    let src = PRE.正方形, T = null, k = 0; const q = pic(320, 260), er = h('p', { className: 'err', role: 'alert' }), ta = area('命令', src, 5, v => { src = v; run(); }), inp = ta.querySelector('textarea');
    const draw = () => { q.cls(); if (!T) return; const P = T.S.flat(), xs = [0, T.x, ...P.map(p => p[0])], ys = [0, T.y, ...P.map(p => p[1])], x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min(1.4, 280 / (x1 - x0 || 1), 220 / (y1 - y0 || 1)), X = x => 160 + (x - (x0 + x1) / 2) * s, Y = y => 130 + (y - (y0 + y1) / 2) * s; let left = k; for (const l of T.S) { const m = Math.min(l.length, Math.floor(left) + 1); if (m > 1) q.L(l.slice(0, m).flatMap(p => [X(p[0]), Y(p[1])]), B, 2.2); left -= l.length - 1; if (left <= 0) { if (left < 0) return; } } const c = rad(T.a), u = X(T.x), v = Y(T.y); q.c.beginPath(); for (const [r, t] of [[12, 0], [9, 2.5], [9, -2.5]]) q.c.lineTo(u + r * Math.cos(c + t), v + r * Math.sin(c + t)); q.c.closePath(); q.c.fillStyle = '#12a06c'; q.c.fill(); }, len = () => T ? T.S.reduce((s, l) => s + l.length - 1, 0) : 0;
    const run = () => { try { T = turtleRun(src); er.textContent = ''; k = len(); } catch (e) { T = null; er.textContent = e.message; } draw(); }, add = s => btn(s, () => { src = (src.trim() + (src.trim() ? '\n' : '') + s).trim(); inp.value = src; run(); }); loop(w, dt => { if (T && k < len()) { k = Math.min(len(), k + Math.max(dt * 6, len() / 200)); draw(); } });
    b.append(sel('見本', Object.keys(PRE).map(x => [x, x]), '正方形', v => { src = PRE[v]; inp.value = src; run(); }), q.cv, er, ta, h('div', { className: 'chips2' }, ['前へ 50', '後ろへ 50', '右へ 90', '左へ 90', 'くり返す 4 [ 前へ 50 右へ 90 ]', 'ペンを上げる', 'ペンを下ろす'].map(add)), bar(btn('動きを見る', () => { k = 0; }, 'main'), btn('全部消す', () => { src = ''; inp.value = ''; run(); }), picB(q), putB(() => src))); run();
  }

  /* ==== 社会 ==== */
  const EVJ = `-300ごろ|弥生時代、米作りが広まる
57|奴国の王が後漢から金印を授かる
239|卑弥呼が魏に使いを送る
593|聖徳太子が推古天皇の政治を助ける
607|小野妹子が遣隋使になる
645|大化の改新が始まる
701|大宝律令
710|都を平城京に移す
752|東大寺の大仏ができる
794|都を平安京に移す
894|遣唐使の停止
1016|藤原道長が摂政になる
1086|白河上皇の院政
1167|平清盛が太政大臣になる
1185|平氏が壇ノ浦でほろびる
1192|源頼朝が征夷大将軍になる
1221|承久の乱
1232|御成敗式目
1274|文永の役(元の襲来)
1281|弘安の役(元の襲来)
1333|鎌倉幕府がほろびる
1338|足利尊氏が征夷大将軍になる
1392|南北朝が 1 つになる
1404|日明(勘合)貿易が始まる
1467|応仁の乱
1543|鉄砲が伝わる
1549|キリスト教が伝わる
1573|室町幕府がほろびる
1582|本能寺の変
1590|豊臣秀吉が全国を統一
1600|関ヶ原の戦い
1603|徳川家康が江戸幕府を開く
1637|島原・天草一揆
1641|オランダ商館を出島に移す
1716|享保の改革が始まる
1787|寛政の改革が始まる
1841|天保の改革が始まる
1853|ペリーが浦賀に来る
1858|日米修好通商条約
1867|大政奉還
1868|明治維新が始まる
1889|大日本帝国憲法
1894|日清戦争
1904|日露戦争
1914|第一次世界大戦に参戦
1923|関東大震災
1931|満州事変
1941|太平洋戦争が始まる
1945|ポツダム宣言を受け入れ、敗戦
1951|サンフランシスコ平和条約
1964|東京オリンピック
1972|沖縄の日本復帰
1995|阪神・淡路大震災
2011|東日本大震災`, EVW = `-2500ごろ|エジプトのギザに大ピラミッド
-1750ごろ|ハンムラビ法典
-776|古代オリンピックの最初の記録
-551ごろ|孔子が生まれる
-334|アレクサンドロス大王の東方遠征
-221|秦の始皇帝が中国を統一
-202|漢ができる
-27|ローマで帝政が始まる
30ごろ|イエスの処刑
184|黄巾の乱
220|後漢がほろび三国時代へ
313|ローマでキリスト教を公認(ミラノ勅令)
395|ローマ帝国が東西に分かれる
476|西ローマ帝国がほろびる
589|隋が中国を統一
618|唐ができる
622|ムハンマドがメディナへ移る(ヒジュラ)
676|新羅が朝鮮半島を統一
800|カール大帝の戴冠
907|唐がほろびる
960|宋(北宋)ができる
1066|ノルマン人のイングランド征服
1096|第 1 回十字軍
1206|チンギス・ハンが即位
1215|マグナ・カルタ
1271|元ができる
1299ごろ|オスマン帝国ができる
1347|ヨーロッパで黒死病が広まる
1368|明ができる
1392|朝鮮国ができる
1453|ビザンツ帝国がほろびる
1492|コロンブスが西インド諸島に着く
1498|バスコ・ダ・ガマがインドに着く
1517|ルターの宗教改革
1522|マゼランの船隊が世界一周
1526|ムガル帝国ができる
1588|スペインの無敵艦隊が敗れる
1600|イギリス東インド会社
1618|三十年戦争
1642|ピューリタン革命
1644|明がほろび、清が北京に入る
1688|名誉革命
1776|アメリカ独立宣言
1789|フランス革命
1804|ナポレオンが皇帝になる
1840|アヘン戦争
1851|太平天国の乱
1857|インド大反乱
1861|アメリカ南北戦争
1871|ドイツ帝国の統一
1911|辛亥革命
1914|第一次世界大戦
1917|ロシア革命
1919|ベルサイユ条約
1929|世界恐慌
1939|第二次世界大戦
1945|国際連合ができる
1949|中華人民共和国ができる
1950|朝鮮戦争
1955|アジア・アフリカ会議
1962|キューバ危機
1969|人類が初めて月に立つ
1973|第一次石油危機
1989|ベルリンの壁がこわされる
1991|ソ連の解体
2001|アメリカ同時多発テロ
2008|世界金融危機`, ev = s => s.split('\n').map(l => { const [y, t] = l.split('|'); return [parseInt(y), y.replace('-', '紀元前 ') + (/ごろ/.test(y) ? '' : ' 年'), t]; }), EJ = ev(EVJ), EW = ev(EVW), yn = y => y < 0 ? `紀元前 ${-y} 年` : `${y} 年`, cent = y => { const c = Math.ceil(Math.abs(y) / 100); return (y < 0 ? '紀元前 ' : '') + c + ' 世紀'; };
  function years(b) {
    let a = 1192, c = 1603, L = []; const out = res(), y0 = v => { v = int(v, -9999, 9999); return v || 1; }, near = (E, y) => E.slice().sort((p, q) => Math.abs(p[0] - y) - Math.abs(q[0] - y)).slice(0, 4).sort((p, q) => p[0] - q[0]).map(e => `${e[1]} ${e[2]}`).join('\n');
    const upd = () => { const [p, q] = a <= c ? [a, c] : [c, a], n = q - p - (p < 0 && q > 0 ? 1 : 0); L = [['2 つの年', `${yn(p)}(${cent(p)}) → ${yn(q)}(${cent(q)})`], ['年数の差', `${n} 年`, 1], p < 0 && q > 0 && ['考え方', '0 年はないので、たした数から 1 を引く'], [`${yn(a)}に近い日本のできごと`, near(EJ, a)], [`${yn(a)}に近い世界のできごと`, near(EW, a)], [`${yn(c)}に近い日本のできごと`, near(EJ, c)], [`${yn(c)}に近い世界のできごと`, near(EW, c)]]; rows(out, L); };
    b.append(h('p', { className: 'note' }, '紀元前は − を付けた数です(−221 は紀元前 221 年)。'), nf('1 つめの年', -1000, 2100, 1, a, v => { a = y0(v); upd(); }), nf('2 つめの年', -1000, 2100, 1, c, v => { c = y0(v); upd(); }), out, bar(putB(() => txt(L.slice(0, 2))), btn('同じころのできごとを入れる', () => put(txt(L.slice(-4)))))); upd();
  }

  /* ==== 音楽 ==== */
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], SEM = [0, 2, 4, 5, 7, 9, 11], CH = { '': ['長三和音(メジャー)', [[0, 0], [2, 4], [4, 7]]], m: ['短三和音(マイナー)', [[0, 0], [2, 3], [4, 7]]], 7: ['属七(セブンス)', [[0, 0], [2, 4], [4, 7], [6, 10]]], maj7: ['長七(メジャーセブンス)', [[0, 0], [2, 4], [4, 7], [6, 11]]], m7: ['短七(マイナーセブンス)', [[0, 0], [2, 3], [4, 7], [6, 10]]], dim: ['減三和音', [[0, 0], [2, 3], [4, 6]]], aug: ['増三和音', [[0, 0], [2, 4], [4, 8]]], sus4: ['サスフォー', [[0, 0], [3, 5], [4, 7]]] }, ROOT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const tones = (root, k) => { const l = LET.indexOf(root[0]), s = SEM[l] + (root[1] === '♯' ? 1 : root[1] === '♭' ? -1 : 0); return CH[k][1].map(([d, t]) => { const i = l + d, nat = SEM[i % 7] + 12 * (i / 7 | 0), f = s + t - nat; return { n: LET[i % 7] + (f > 0 ? '♯'.repeat(f) : '♭'.repeat(-f)), m: 60 + s + t, o: 4 + (i / 7 | 0), f, l: LET[i % 7] }; }); };
  function chords(b) {
    let r = 'C', k = '', key = 'C', L = []; const q = pic(320, 100), out = res(), dia = h('div', { className: 'chips2' }), v = () => K.voice || 'piano';
    const draw = () => { const T = tones(r, k), on = new Set(T.map(t => t.m)), w = 300 / 14; q.cls(); let x = 0; const bk = []; for (let m = 60; m < 84; m++) { const s = m % 12; if ([1, 3, 6, 8, 10].includes(s)) { bk.push([x, m]); continue; } q.R(10 + x * w, 6, w, 88, on.has(m) ? '#ffd84a' : '#ffffff', INK); x++; } for (const [p, m] of bk) q.R(10 + p * w - w * .3, 6, w * .6, 54, on.has(m) ? '#ffb52e' : INK, INK); L = [['コード', r + k, 1], ['種類', CH[k][0]], ['音', T.map(t => t.n).join(' '), 1]]; rows(out, L); };
    const play = (x, y, arp) => { const T = tones(x, y); Sound.stop(); Sound.song(arp ? [...T.map(t => ({ m: [t.m], d: .5 })), { m: T.map(t => t.m), d: 2 }] : [{ m: T.map(t => t.m), d: 2 }], { bpm: 96, v: v() }); }, fam = () => { const l = LET.indexOf(key[0]), s = SEM[l] + (key[1] === '♯' ? 1 : key[1] === '♭' ? -1 : 0); return SEM.map((t, i) => { const j = l + i, f = s + t - SEM[j % 7] - 12 * (j / 7 | 0); return [LET[j % 7] + (f > 0 ? '♯'.repeat(f) : '♭'.repeat(-f)), ['', 'm', 'm', '', '', 'm', 'dim'][i], ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ'][i]]; }); }, pick = (x, y) => { r = x; k = y; draw(); play(x, y); }, build = () => dia.replaceChildren(...fam().map(([x, y, n]) => btn(`${n} ${x}${y}`, () => pick(x, y))));
    const prog = P => () => { const F = fam(); Sound.stop(); Sound.song(P.map(i => ({ m: tones(F[i][0], F[i][1]).map(t => t.m), d: 2 })), { bpm: 108, v: v(), step: (_, i) => { [r, k] = F[P[i]]; draw(); } }); };
    b.append(h('div', { className: 'two' }, sel('根音', ROOT.map(x => [x, x]), r, x => { r = x; draw(); play(r, k); }), sel('種類', Object.keys(CH).map(x => [x, `${x || 'メジャー'}`]), k, x => { k = x; draw(); play(r, k); })), q.cv, out, bar(btn('同時に鳴らす', () => play(r, k), 'main'), btn('1 音ずつ', () => play(r, k, 1)), btn('五線譜にして入れる', () => { const T = tones(r, k); if (T.some(t => Math.abs(t.f) > 1)) return toast('重変記号が入るため、五線譜にできません'); putMat('staff', { s: T.map(t => t.l + (t.f > 0 ? '#' : t.f < 0 ? 'b' : '') + t.o + ':2').join(' ') }, 1.3); }), putB(() => txt(L)), picB(q)), sel('調(長調)', ROOT.map(x => [x, x + ' 長調']), key, x => { key = x; build(); }), h('p', { className: 'note' }, 'その調の音だけで作れる和音です。押すと鳴ります。'), dia, bar(btn('Ⅰ→Ⅳ→Ⅴ→Ⅰ', prog([0, 3, 4, 0])), btn('Ⅰ→Ⅴ→Ⅵ→Ⅳ', prog([0, 4, 5, 3])), btn('五度圏を入れる', () => putMat('ongakuz', { k: 'c' })))); build(); draw();
  }
  return { matrix, calculus, test, wave, titration, sun, moon, circuit, molecule, logic, sorting, turtle, years, chords, _: { det, inverse, logicParse, turtleRun, tones, X5 } };
})();
