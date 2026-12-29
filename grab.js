/* grab.js: 図の上でじかに操作する。
   ・つまみ: 数の項目を少し変えてみて、図のどこがどう動くかを調べ、いちばん動く所に丸いつまみを出す。引くと、その場所が指に付いてくるように数を変える
   ・文字: 図の中の数字や文字を押すと、その場で書きかえられる。どの項目の文字かも、少し変えてみて調べる
   図ごとの特別な動き(そろばん、時計、表、扇形)は SP に書く */
const Grab = (() => {
  const X = Ed.x, hyp = Math.hypot, D = e => Mat.def(e.k), val = (e, k) => e.o?.[k] ?? D(e).o?.[k];
  const skip = e => e.t !== 'h' || e.s !== 'mat' || !D(e) || ['need', 'lazy', 'map', 'wait'].some(k => D(e)[k]) || e.st?.mx || e.st?.my;
  const RARE = /太さ|濃さ|明るさ|文字の大きさ|名前の大きさ|間隔|ふくらみ|1 行の文字数|演奏の速さ|オクターブ|調号|行の数|^左の数|^右の数|目盛り|順番|量子数|^列|^行|1 行のマス|なぞり|小節番号/;
  /* ページの座標 ⇄ 図の中の座標 */
  const uv = e => { const q = e.q, [W, H] = Mat.size(e); return { q, W, H, a: [(q[2] - q[0]) / W, (q[3] - q[1]) / W], b: [(q[6] - q[0]) / H, (q[7] - q[1]) / H] }; };
  const toUnit = (e, x, y) => { const { q, a, b } = uv(e), k = a[0] * b[1] - a[1] * b[0] || 1, X = x - q[0], Y = y - q[1]; return [(X * b[1] - Y * b[0]) / k, (Y * a[0] - X * a[1]) / k]; }, toPg = (e, u, v) => { const { q, a, b } = uv(e); return [q[0] + a[0] * u + b[0] * v, q[1] + a[1] * u + b[1] * v]; };
  const tr = (k, o) => { try { return Mat.trace(k, o); } catch { return null; } };

  /* ---- 項目を、変えられる最小の部分に分ける ---- */
  const fields = e => { const M = D(e), o = { ...M.o, ...e.o }; return (M.f || []).filter(f => { const w = typeof f[f.length - 1] === 'function' && f[2] !== 'rows' ? f[f.length - 1] : null; try { return !w || w(o); } catch { return false; } }); };
  const STR = ['text', 'area', 'rows', 'five'], cut = (s, a, b, v) => s.slice(0, a) + v + s.slice(b);
  function parts(s, re) { const o = []; let at = 0; for (const t of s.split(re)) { if (t === undefined) continue; if (!re.test(t) || !t) { const l = t.length - t.trimStart().length, w = t.trim(); o.push([at + (w ? l : t.length), at + (w ? l + w.length : t.length), w]); } at += t.length; } return o; }
  const SEP = /([,，\n])/, SEP2 = /([,，\n\s:：=<>+/])/;
  function numLeaves(e) { // 数だけ
    const L = []; for (const f of fields(e)) {
      const [k, l, t, a, b, st] = f; if (RARE.test(l) || (['w', 'h'].includes(k) && /長さ/.test(l))) continue; const v = val(e, k);
      if (t === 'num' || t === 'rng') L.push({ n: l.replace(/\(.*\)/, ''), v: +(v ?? a), min: a, max: b, st: st || 1, set: (o, x) => ({ ...o, [k]: x }) });
      else if (STR.includes(t) && typeof v === 'string') { const P = parts(v, SEP2).filter(p => /^-?\d+(\.\d+)?$/.test(p[2])); if (P.length <= 30) for (const [i, j, w] of P) L.push({ n: '', v: +w, tok: 1, dec: (w.split('.')[1] || '').length, set: (o, x) => ({ ...o, [k]: cut(v, i, j, String(x)) }) }); }
    } return L;
  }
  function textLeaves(e, two) { // 文字と数
    const L = []; for (const [k, l, t, a, b, st] of fields(e)) {
      const v = val(e, k); if (t === 'num' || t === 'rng') L.push({ s: String(v ?? a), num: { min: a, max: b, st: st || 1 }, n: l, set: (o, x) => ({ ...o, [k]: +x }) });
      else if (t === 'table') v.forEach((r, i) => r.forEach((s, j) => L.push({ s, n: `${i + 1} 行 ${j + 1} 列`, cell: [i, j], set: (o, x) => ({ ...o, cells: v.map((r, y) => y === i ? r.map((c, z) => z === j ? x : c) : r) }) })));
      else if (STR.includes(t) || t === 'digits') { const s = String(v ?? ''); for (const [i, j, w] of t === 'text' && !two ? [[0, s.length, s]] : parts(s, two ? SEP2 : t === 'area' && !/,/.test(s) ? /(\n)/ : SEP)) L.push({ s: w, n: l, k, set: (o, x) => ({ ...o, [k]: cut(s, i, j, x) }) }); }
    } return L;
  }

  /* ---- つまみ ---- */
  const memo = new WeakMap();
  function mean(P, I) { let x = 0, y = 0; for (const i of I) { x += P[i]; y += P[i + 1]; } return [x / I.length, y / I.length]; }
  /* 目盛りの線が増えるなど、形の数が変わっても、同じ点を見つける(前から同じか、後ろから同じか) */
  function follow(A, B, I) {
    if (A.S === B.S) return I; const o = [], n = A.O.length, m = B.O.length; let pre = 0, suf = 0; while (pre < n && pre < m && A.O[pre][0] === B.O[pre][0]) pre++; while (suf < n && suf < m && A.O[n - 1 - suf][0] === B.O[m - 1 - suf][0]) suf++;
    for (const i of I) { let j = 0; while (j + 1 < n && A.O[j + 1][1] <= i) j++; if (n - j <= suf) o.push(i - A.O[j][1] + B.O[m - n + j][1]); else if (j < pre) o.push(i - A.O[j][1] + B.O[j][1]); else return null; } return o;
  }
  function find(k, o, L, taken = []) { // この数を変えたとき、いちばん動く点の集まり
    const A = tr(k, o); if (!A || !A.P.length) return null; const span = L.max !== undefined ? L.max - L.min : Math.max(Math.abs(L.v) * 2, 1), d = (L.max !== undefined ? span * .002 : Math.max(Math.abs(L.v) * .01, .001)) * (L.max !== undefined && L.v >= L.max - 1e-9 ? -1 : 1); let B = null, dd = d; for (const s of [d, -d]) { B = tr(k, L.set(o, L.v + s)); dd = s; if (B && B.S === A.S && B.P.length === A.P.length) break; B = null; } if (!B) return null;
    let mx = 0; const n = A.P.length, mv = new Float64Array(n / 2); for (let i = 0; i < n; i += 2) { const m = hyp(B.P[i] - A.P[i], B.P[i + 1] - A.P[i + 1]); if (m > mx && A.P[i] > -8 && A.P[i] < A.W + 8 && A.P[i + 1] > -8 && A.P[i + 1] < A.H + 8) mx = m; mv[i / 2] = m; }
    if (!mx || mx / Math.abs(dd) * span < Math.min(A.W, A.H) * .1) return null; const gap = Math.max(A.W, A.H) * .07, near = (x, y) => taken.some(p => hyp(p[0] - x, p[1] - y) < gap), out = (x, y) => x < -4 || y < -4 || x > A.W + 4 || y > A.H + 4; let I = []; for (let i = 0; i < n; i += 2) if (Math.abs(mv[i / 2] - mx) < mx * .04) I.push(i);
    { const c = mean(A.P, I); if (near(...c) || out(...c)) { let b = -1, bm = mx * .3; for (let i = 0; i < n; i += 2) if (mv[i / 2] > bm && !near(A.P[i], A.P[i + 1]) && !out(A.P[i], A.P[i + 1])) { bm = mv[i / 2]; b = i; } if (b < 0) return null; I = [b]; } } if (I.length > n * .4 && n > 24) return null; // 図ぜんぶが動くだけのものは出さない
    const f = I[0], dir = i => [(B.P[i] - A.P[i]) / dd, (B.P[i + 1] - A.P[i + 1]) / dd], t0 = dir(f); I = I.filter(i => { const t = dir(i); /* 逆に動く点は外す */ return t[0] * t0[0] + t[1] * t0[1] > 0; }); const xs = I.map(i => A.P[i]), ys = I.map(i => A.P[i + 1]), wide = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); if (wide > Math.max(A.W, A.H) * .5) I = [I[I.length - 1]];
    const at = mean(A.P, I), bt = mean(B.P, I), t1 = [(bt[0] - at[0]) / dd, (bt[1] - at[1]) / dd];
    if (![1, -1][L.tok ? 'some' : 'every'](d => { const far = span * .07 * d; if ((L.max !== undefined && L.v + far > L.max) || (L.min !== undefined && L.v + far < L.min)) return true; const C = tr(k, L.set(o, L.v + far)), J = C && follow(A, C, I); if (!J) return false; const c = mean(C.P, J), x = (c[0] - at[0]) / far, y = (c[1] - at[1]) / far, r = (x * t1[0] + y * t1[1]) / (t1[0] ** 2 + t1[1] ** 2); return r > .25 && r < 4; })) return null; // 行ったり来たりする点は、引いても付いてこないので使わない
    return { I, A, at, t: t1, span };
  }
  function handles(e) {
    if (skip(e)) return []; const key = e.o || e, c = memo.get(key); if (c) return c; const o = { ...D(e).o, ...e.o }; let H = [];
    if (SP[e.k]?.handles) H = SP[e.k].handles(e, o); else { const L = numLeaves(e), t0 = performance.now(); for (const l of L) { if (performance.now() - t0 > 120) break; const h = find(e.k, o, l, H.map(q => q.at)); if (h) H.push({ n: l.n, at: h.at, l, h }); } }
    memo.set(key, H); return H;
  }
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].find(m => m * p >= v * .999) * p; }, rnd = (v, st) => +(Math.round(v / st) * st).toFixed(6);
  function solve(e, H, u, z) { // つまみが u に来る数をさがす
    const { l, h } = H, o = { ...D(e).o, ...e.o }; let v = l.v; const lim = x => l.max !== undefined ? Math.max(l.min, Math.min(l.max, x)) : l.v >= 0 ? Math.max(0, x) : x, d = h.span * .002;
    const lin = () => { const t2 = h.t[0] ** 2 + h.t[1] ** 2; return lim(l.v + ((u[0] - h.at[0]) * h.t[0] + (u[1] - h.at[1]) * h.t[1]) / t2); };
    const go = x => { const A = tr(e.k, l.set(o, x)); const I = A && follow(h.A, A, h.I); return I ? mean(A.P, I) : null; };
    const fix = l.tok && tr(e.k, l.set(o, lin()))?.S !== h.A.S; if (fix) v = lin(); // 軸の目盛りが変わるときは、今の目盛りのまま数える
    else for (let n = 0; n < 5; n++) { const s = v + d > (l.max ?? Infinity) ? -d : d, a = go(v), b = go(v + s); if (!a || !b) { v = lin(); break; } const t = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], t2 = t[0] ** 2 + t[1] ** 2; if (t2 < 1e-12) { if (n) break; v = lin(); break; } let q = ((u[0] - a[0]) * t[0] + (u[1] - a[1]) * t[1]) / t2; q = Math.max(-h.span * .4, Math.min(h.span * .4, q)); const w = lim(v + q); if (Math.abs(w - v) < h.span * 1e-4) { v = w; break; } v = w; }
    const px = 1 / (hyp(...h.t) * z || 1), st = l.tok ? Math.max(nice(px), 10 ** -l.dec) : l.st; return rnd(lim(v), st);
  }
  function drag(e, i, x, y, off) { // e は引き始めの図
    const H = handles(e)[i]; if (!H) return e; const [u, v] = toUnit(e, x, y), p = [u - off[0], v - off[1]]; if (H.to) { const r = H.to(p[0], p[1], e); return r.t ? r : Ins.resized(e, { ...e, o: r }); }
    const n = solve(e, H, p, hyp(...uv(e).a) * Ed.cam.z); now = { n: H.n, v: n }; return Ins.resized(e, { ...e, o: H.l.set({ ...e.o }, n) });
  }
  let now = null; const offset = (e, i, x, y) => { const H = handles(e)[i], [u, v] = toUnit(e, x, y); now = null; return H ? [u - H.at[0], v - H.at[1]] : [0, 0]; };
  function dots(i, e, act) { // 選んだ図の上に出すつまみ。混み合うときは間を空ける
    if (skip(e)) return []; if (act != null) { const s = now && `${now.n ? now.n + ' ' : ''}${String(now.v).replace('-', '−')}`; return s && act ? [h('span', { className: 'gsay', style: { left: Math.max(60, act[0]) + 'px', top: (act[1] < 66 ? act[1] + 48 : act[1] - 44) + 'px' } }, s)] : []; }
    if (e.k === 'pict' && hyp(...uv(e).a) * 100 * Ed.cam.z < 130) return []; // 小さいうちは、つまみで絵が隠れるので出さない
    const out = [], P = []; handles(e).forEach((H, k) => { const [x, y] = Ed.toScr(i, ...toPg(e, ...H.at)); if (P.some(p => hyp(p[0] - x, p[1] - y) < 26)) return; P.push([x, y]); out.push(h('i', { className: 'hd grb' + (H.cls ? ' ' + H.cls : ''), 'data-h': 'g' + k, 'aria-label': (H.n || '数') + 'を変える', style: { left: x + 'px', top: y + 'px' } })); }); return out;
  }

  /* ---- 図の中の文字を、その場で書きかえる ---- */
  const inside = (t, x, y, pad = 6) => { const C = Math.cos(-t.rot), S = Math.sin(-t.rot), dx = x - t.x, dy = y - t.y, u = dx * C - dy * S, v = dx * S + dy * C, l = t.al === 'center' ? -t.w / 2 : t.al === 'right' || t.al === 'end' ? -t.w : 0, top = t.bl === 'middle' ? -t.fs * .6 : t.bl === 'top' ? 0 : -t.fs; const ex = Math.max(l - u, u - l - t.w, 0), ey = Math.max(top - v, v - top - t.fs * 1.2, 0); return ex <= pad && ey <= pad ? hyp(ex, ey) + (t.s.trim() ? 0 : 3) : null; };
  const alter = l => { if (l.num) { const { min, max, st } = l.num, v = +l.s; return String(v + st <= max ? v + st : v - st); } return /^-?\d+(\.\d+)?$/.test(l.s) ? String(+l.s + (+l.s % 10 === 9 ? -1 : 1)) : l.s ? l.s + 'ん' : '1'; };
  function hitText(e, x, y) { // 押した所の文字は、どの項目のものか
    const o = { ...D(e).o, ...e.o }; if (SP[e.k]?.text) return SP[e.k].text(e, o, x, y); const A = tr(e.k, o); if (!A) return null; const pad = 7 / hyp(...uv(e).a) / Ed.cam.z, T = A.T.map((t, i) => [i, inside(t, x, y, pad)]).filter(q => q[1] != null).sort((a, b) => a[1] - b[1]), t0 = performance.now(); let best = null;
    for (const two of [0, 1]) { const L = textLeaves(e, two), key = s => String(s).replace(/−/g, '-');
      for (const [i] of T) { const s = key(A.T[i].s), R = L.map((l, n) => [l, n, l.s && s === key(l.s) ? 0 : l.s && (s.includes(key(l.s)) || key(l.s).includes(s)) ? 1 : 2]).sort((a, b) => a[2] - b[2]);
        for (const [l, n, r] of R) { if (performance.now() - t0 > 350) break; const B = tr(e.k, l.set(o, alter(l))); if (!B) continue; const q = B.T[i]; if (q && q.s !== A.T[i].s && hyp(q.x - A.T[i].x, q.y - A.T[i].y) < Math.max(A.W, A.H) * .25) { const f = { l, n, two, t: A.T[i] }; if (r < 2) return f; best ||= f; break; } } if (best && !two) return best; } if (best) return best; }
    if (T.length) return null; const L = textLeaves(e, 0); for (let n = 0; n < L.length; n++) { const l = L[n]; if (l.s || performance.now() - t0 > 350) continue; const B = tr(e.k, l.set(o, '国')), t = B?.T.find(t => t.s.includes('国')); if (t && inside(t, x, y, Math.max(pad * 2.4, t.fs)) != null && (!best || hyp(t.x - x, t.y - y) < best.d)) best = { l, n, two: 0, t: { ...t, w: t.fs * 3 }, d: hyp(t.x - x, t.y - y) }; } return best;
  }
  const spot = (e, n, two) => { const o = { ...D(e).o, ...e.o }, L = textLeaves(e, two), l = L[n]; if (!l) return null; if (SP[e.k]?.spot) return { l, n, two, t: SP[e.k].spot(o, l) }; const A = tr(e.k, o), B = tr(e.k, l.set(o, l.s ? alter(l) : '国')); if (!A || !B) return null; const t = B.T.find((q, i) => A.T[i]?.s !== q.s); return t ? { l, n, two, t: { ...t, w: Math.max(t.w, t.fs * 2) } } : null; };
  let box = null; function close() { const b = box; box = null; b?.el.remove(); }
  function open(i, id, f) {
    close(); const e0 = X.find(id); if (!e0 || !f) return; const L = textLeaves(e0, f.two), l = L[f.n], o0 = e0.o, tag = 'in' + f.n + Date.now(), num = l.num, inp = h('input', { type: 'text', value: l.s, inputMode: num || /^-?[\d.]+$/.test(l.s) ? 'decimal' : 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterKeyHint: L.length > 1 ? 'next' : 'done', 'aria-label': l.n || '図の中の文字' });
    const set = v => { if (num) { v = v.replace('−', '-'); if (v === '' || Number.isNaN(+v)) return; v = String(Math.max(num.min, Math.min(num.max, +v))); } X.edit(id, e => Ins.resized(e, { ...e, o: l.set(o0, v) }), tag); size(); }, step = d => { const v = +inp.value || 0, st = num ? num.st : 10 ** -(inp.value.split('.')[1] || '').length; inp.value = String(+(v + d * st).toFixed(6)); set(inp.value); };
    const isNum = () => inp.value !== '' && !Number.isNaN(+inp.value), next = d => { const e = X.find(id); let n = f.n; for (let k = 0; k < L.length; k++) { n = (n + d + L.length) % L.length; const q = e && (!num || textLeaves(e, f.two)[n]?.num) && spot(e, n, f.two); if (q) return open(i, id, q); } close(); };
    inp.addEventListener('input', () => { if (!inp.composing) set(inp.value); }); inp.addEventListener('compositionstart', () => { inp.composing = true; }); inp.addEventListener('compositionend', () => { inp.composing = false; set(inp.value); });
    inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.isComposing || inp.composing) return; if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); if (L.length > 1 && (ev.key === 'Tab' || l.cell)) next(ev.shiftKey ? -1 : 1); else close(); } else if (ev.key === 'Escape') close(); else if (isNum() && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); step(ev.key === 'ArrowUp' ? 1 : -1); } });
    const b = (t, a, fn) => h('button', { type: 'button', 'aria-label': a, onpointerdown: ev => ev.preventDefault(), onclick: fn }, t), nb = num || /^-?\d+(\.\d+)?$/.test(l.s), el = h('div', { className: 'inl' + (l.cell ? ' cell' : ''), onpointerdown: ev => ev.stopPropagation() }, nb ? b('−', '1 つ減らす', () => step(-1)) : null, inp, nb ? b('＋', '1 つ増やす', () => step(1)) : null, L.length > 1 && !num ? b('→', '次へ', () => next(1)) : null, b('✓', '終わる', close));
    const { a } = uv(e0), z = hyp(...a) * Ed.cam.z, fs = Math.max(16, Math.min(46, f.t.fs * z)), [cx, cy] = Ed.toScr(i, ...toPg(e0, f.t.al === 'center' ? f.t.x : f.t.al === 'left' ? f.t.x + f.t.w / 2 : f.t.x - f.t.w / 2, f.t.y)); inp.style.fontSize = fs + 'px';
    const size = () => { const c = size.c ||= document.createElement('canvas').getContext('2d'); c.font = `400 ${fs}px ${Ink.FONT}`; inp.style.width = Math.max(f.t.box ? f.t.box * z - 4 : 0, Math.min(360, c.measureText(inp.value).width + fs * 1.1), 52) + 'px'; if (el.isConnected) { const r = el.getBoundingClientRect(), [SW, SH] = Ed.size, off = inp.offsetLeft + inp.offsetWidth / 2; el.style.left = Math.max(4, Math.min(SW - r.width - 4, cx - off)) + 'px'; el.style.top = Math.max(4, Math.min(SH - r.height - 4, cy - r.height / 2)) + 'px'; } };
    size(); $('#stage').append(el); size(); box = { el, id }; inp.focus({ preventScroll: true }); inp.select();
  }
  function tap(i, e, x, y) { // 図を押した。書きかえられる文字があれば、入力欄を開く
    if (skip(e)) return false; const [u, v] = toUnit(e, x, y), W = Mat.size(e); if (u < -6 || v < -6 || u > W[0] + 6 || v > W[1] + 6) return false; const f = hitText(e, u, v); if (!f) return false; open(i, e.id, f); return true;
  }

  /* 選んだ図を、動かさずに押したとき。動きのある図はその場で変わり、文字があれば書きかえる */
  function press(i, e, x, y, textOnly) {
    if (skip(e) || e.lk) return false; const S = SP[e.k]; if (S?.tap && !textOnly) { const [u, v] = toUnit(e, x, y), o = S.tap({ ...D(e).o, ...e.o }, u, v, e); if (o) { X.edit(e.id, q => Ins.resized(q, { ...q, o })); return true; } } return tap(i, e, x, y);
  }

  /* ---- 図ごとの特別な動き ---- */
  const SP = {
    soroban: { handles: (e, o) => { const s = String(o.n); return [{ n: 'けた', at: [Mat.size(e)[0], 95], cls: 'edge', to: x => { const n = Math.max(1, Math.min(15, Math.round((x - 24) / 34))); now = { n: 'けた', v: n }; return { ...e.o, n: n > s.length ? s.padStart(n, '0') : s.slice(-n) }; } }]; } },
    table: {
      handles: (e, o) => { const X0 = Mat.tabX(o), Y0 = Mat.tabY(o), H = []; X0.slice(1).forEach((x, j) => H.push({ n: '列の幅', cls: 'cx', at: [x, 2], to: u => { const w = Math.max(16, Math.round(u - X0[j])); now = { n: '', v: +(w * hyp(...uv(e).a) / 794 * 21).toFixed(1) + 'cm' }; const cws = X0.slice(1).map((v, i) => v - X0[i]); cws[j] = w; return { ...e.o, cws }; } })); Y0.slice(1).forEach((y, i) => H.push({ n: '行の高さ', cls: 'cy', at: [2, y], to: (u, v) => { const hh = Math.max(14, Math.round(v - Y0[i])); now = { n: '', v: +(hh * hyp(...uv(e).b) / 794 * 21).toFixed(1) + 'cm' }; const rhs = Y0.slice(1).map((v, k) => v - Y0[k]); rhs[i] = hh; return { ...e.o, rhs }; } })); return H; },
      cell: (o, j, i) => { const X0 = Mat.tabX(o), Y0 = Mat.tabY(o); return { x: (X0[j] + X0[j + 1]) / 2, y: (Y0[i] + Y0[i + 1]) / 2, w: X0[j + 1] - X0[j], box: X0[j + 1] - X0[j], fs: o.fs || 16, al: 'center' }; },
      text: (e, o, x, y) => { const X0 = Mat.tabX(o), Y0 = Mat.tabY(o), j = X0.findIndex((v, k) => x >= v && x < X0[k + 1]), i = Y0.findIndex((v, k) => y >= v && y < Y0[k + 1]); if (i < 0 || j < 0) return null; const n = i * o.cells[0].length + j; return { n, two: 0, t: SP.table.cell(o, j, i) }; }, spot: (o, l) => SP.table.cell(o, l.cell[1], l.cell[0])
    },
    fcirc: { tap: (o, x, y) => { if (hyp(x - 80, y - 80) > 78) return null; const i = Math.floor(((Math.atan2(y - 80, x - 80) + Math.PI / 2) / 2 / Math.PI + 1) % 1 * o.n); return { ...o, k: i + 1 === o.k ? i : i + 1 }; } },
    fbar: { tap: (o, x) => { const i = Math.max(0, Math.min(o.n - 1, Math.floor((x - 3) / 294 * o.n))); return { ...o, k: i + 1 === o.k ? i : i + 1 }; } },
    fan: { handles: (e, o) => {
      const C = Mat.def('fan').org(o), at = (r, d) => [C[0] + r * Math.cos(d * Math.PI / 180), C[1] - r * Math.sin(d * Math.PI / 180)], deg = (x, y) => Math.atan2(C[1] - y, x - C[0]) * 180 / Math.PI, near = d => { const s = Math.round(d / 15) * 15; return Math.abs(d - s) < 2 ? s : Math.round(d); }, end = o.a0 + o.th, md = v => (v % 360 + 360) % 360, cm = r => +(r * hyp(...uv(e).a) / 794 * 21).toFixed(1) + 'cm'; let t = o.th, a = o.a0;
      const turn = (n, last) => { let d = md(n - last); if (d > 180) d -= 360; return last + d; }; // 0°と 360°をまたいで飛ばない
      const H = [{ n: '終わりの辺', at: at(o.r, end), to: (x, y) => { t = Math.max(1, Math.min(360, turn(deg(x, y) - o.a0, t))); const v = Math.max(1, near(t)); now = { n: '', v: v + '°' }; return { ...e.o, th: v }; } }, { n: '始まりの辺', at: at(o.r, o.a0), to: (x, y) => { a = Math.max(end - 360, Math.min(end - 1, turn(deg(x, y), a))); const v = Math.max(1, near(end - a)); now = { n: '', v: v + '°' }; return { ...e.o, a0: md(end - v), th: v }; } }, { n: '半径', at: at(o.r, o.a0 + o.th / 2), to: (x, y) => { const r = Math.max(10, Math.min(600, Math.round(hyp(x - C[0], y - C[1])))); now = { n: '半径', v: cm(r) }; return { ...e.o, r, ri: Math.min(o.ri, r - 4) }; } }];
      if (o.k === 'ring') H.push({ n: '内側の半径', at: at(o.ri, o.a0 + o.th / 2), to: (x, y) => { const r = Math.max(0, Math.min(o.r - 4, Math.round(hyp(x - C[0], y - C[1])))); now = { n: '内側の半径', v: cm(r) }; return { ...e.o, ri: r }; } });
      return H; } },
    pict: { handles: (e, o) => { // 頭、手、ひじ、ひざ、足をつまんで、ポーズを変える
      const M = o.bg === 'none' ? [1, 0] : [.78, 11], B = Mat.poses.bodies(o), out = []; B.forEach((q, b) => [0, 4, 6, 8, 10, 3, 5, 7, 9, 2].forEach(i => out.push({ n: Mat.poses.NM[i], cls: 'dot', at: [q[i * 2] * M[0] + M[1], q[i * 2 + 1] * M[0] + M[1]], to: (x, y) => { now = null; const j = B.map(r => r.slice()); const fit = v => Math.max(0, Math.min(100, Math.round((v - M[1]) / M[0]))); x = fit(x); y = fit(y); const dx = x - q[i * 2], dy = y - q[i * 2 + 1]; j[b][i * 2] = x; j[b][i * 2 + 1] = y; const mid = i === 4 || i === 6 || i === 8 || i === 10 ? i - 1 : 0; if (mid) { j[b][mid * 2] += Math.round(dx / 2); j[b][mid * 2 + 1] += Math.round(dy / 2); } return { ...e.o, j, jn: o.n }; } }))); return out; } },
    dice: { tap: o => ({ ...o, n: o.n % 6 + 1 }) },
    dots: { handles: (e, o) => [{ n: 'たて × よこ', cls: 'edge', at: [o.b * 34 + 4, o.a * 34 + 4], to: (x, y) => { const b = Math.max(1, Math.min(12, Math.round((x - 4) / 34))), a = Math.max(1, Math.min(12, Math.round((y - 4) / 34))); now = { n: '', v: `${a} × ${b} = ${a * b}` }; return { ...e.o, a, b }; } }] },
    blocks: { handles: (e, o) => { const at = n => [10 + Math.floor((n - 1) / 10) * 26 + 11, 262 - ((n - 1) % 10 + 1) * 25]; return [{ n: '数', at: at(o.n), to: (x, y) => { const c = Math.max(0, Math.min(9, Math.floor((x - 8) / 26))), r = Math.max(1, Math.min(10, Math.round((262 - y) / 25))), n = c * 10 + r; now = { n: '', v: n }; return { ...e.o, n }; } }]; } },
    clock: { handles: (e, o) => { const c = 100, m = +o.m || 0, hr = (+o.h || 0) % 12, A = (hr + m / 60) / 12 * 2 * Math.PI, B = m / 60 * 2 * Math.PI, at = (a, r) => [c + r * Math.sin(a), c - r * Math.cos(a)]; if (o.hands === false) return []; let last = m, hh = +o.h || 0; const base = +o.h || 0;
      return [{ n: '長い針', at: at(B, 68), to: (x, y) => { let v = Math.round(Math.atan2(x - c, c - y) / 2 / Math.PI * 60); v = (v + 60) % 60; if (last > 45 && v < 15) hh++; else if (last < 15 && v > 45) hh--; last = v; const H = base > 12 || base === 0 ? (hh + 24) % 24 : (hh + 11) % 12 + 1; now = { n: '', v: `${H} 時 ${v} 分` }; return { ...e.o, h: H, m: v }; } }, { n: '短い針', at: at(A, 42), to: (x, y) => { let v = Math.floor(((Math.atan2(x - c, c - y) / 2 / Math.PI * 12 + 12) % 12) - m / 60 + .5); v = (v + 12) % 12; const H = base > 12 ? v + 12 : v || 12; now = { n: '', v: `${H} 時 ${m} 分` }; return { ...e.o, h: H }; } }]; } }
  };
  return { handles, drag, offset, dots, tap, press, close, toUnit, toPg, skip, SP, get open() { return !!box; }, hitText, textLeaves, numLeaves, follow };
})();
