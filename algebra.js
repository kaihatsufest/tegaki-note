/* 手書きの計算の中身。分数、√、π、文字をくずさずに計算する
   値 = 項の集まり。項の鍵は「√の中身|文字と次数(π も文字のひとつ)」、値は分数 [分子, 分母](BigInt)。
   くずさずに表せないもの(sin、小数のべき乗など)は、ふつうの数 {f: 数} にする */
const Algebra = (() => {
  const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const Q = (a, b = 1n) => { if (!b) throw new Error('0 でわる計算はできません'); if (b < 0n) { a = -a; b = -b; } const k = g(a, b) || 1n; return [a / k, b / k]; }, qa = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]), qm = (x, y) => Q(x[0] * y[0], x[1] * y[1]), big = x => { if (x[0].toString().length > 400 || x[1].toString().length > 400) throw new Error('大きすぎます'); return x; };
  const V = (q, k = '1|') => ({ m: new Map(q[0] ? [[k, q]] : []) }), one = V([1n, 1n]), F = f => { if (!Number.isFinite(f)) throw new Error('計算できません'); return { f }; };
  const vs = k => { const [r, v] = k.split('|'); return [BigInt(r), Object.fromEntries(v ? v.split(',').map(s => { const [a, n] = s.split(':'); return [a, +n]; }) : [])]; }, key = (r, v) => r + '|' + Object.keys(v).filter(a => v[a]).sort().map(a => a + ':' + v[a]).join(',');
  const sqf = n => { let k = 1n; for (let i = 2n; i * i <= n && i < 2000n; i++) while (n % (i * i) === 0n) { n /= i * i; k *= i; } const r = BigInt(Math.floor(Math.sqrt(Number(n)))); if (n > 1n && r * r === n) return [k * r, 1n]; return [k, n]; };
  const num = v => { if ('f' in v) return v.f; let s = 0; for (const [k, q] of v.m) { const [r, e] = vs(k); let x = ratio(q) * Math.sqrt(Number(r)); for (const a in e) { if (a !== 'π') return null; x *= Math.PI ** e[a]; } s += x; } return s; };
  const ratio = q => { const s = Math.max(q[0].toString().length, q[1].toString().length) - 300; return s > 0 ? Number(q[0] / 10n ** BigInt(s)) / Number(q[1] / 10n ** BigInt(s)) : Number(q[0]) / Number(q[1]); };
  const fl = v => { const n = num(v); if (n == null) throw new Error('文字が残っています'); return n; }, mix = (f, a, b) => 'f' in a || 'f' in b ? F(f(fl(a), fl(b))) : null;
  const put = (m, k, q) => { const o = m.get(k), s = o ? qa(o, q) : q; if (s[0]) m.set(k, big(s)); else m.delete(k); }, add = (a, b) => mix((x, y) => x + y, a, b) || (() => { const m = new Map(a.m); for (const [k, q] of b.m) put(m, k, q); return { m }; })();
  const neg = a => 'f' in a ? F(-a.f) : { m: new Map([...a.m].map(([k, q]) => [k, [-q[0], q[1]]])) };
  const mul = (a, b) => mix((x, y) => x * y, a, b) || (() => { if (a.m.size * b.m.size > 400) throw new Error('長すぎます'); const m = new Map(); for (const [k, p] of a.m) for (const [l, q] of b.m) { const [r, v] = vs(k), [s, w] = vs(l), [o, i] = sqf(r * s), e = { ...v }; for (const x in w) e[x] = (e[x] || 0) + w[x]; put(m, key(i, e), qm(qm(p, q), [o, 1n])); } return { m }; })();
  function inv(b) { if ('f' in b) return F(1 / b.f); if (!b.m.size) throw new Error('0 でわる計算はできません'); if (b.m.size === 1) { const [[k, q]] = b.m, [r, v] = vs(k), e = {}; for (const x in v) e[x] = -v[x]; return V(Q(q[1], q[0] * r), key(r, e)); } if (b.m.size === 2 && [...b.m.keys()].every(k => k.endsWith('|'))) { const [x, y] = [...b.m], c = { m: new Map([x, [y[0], [-y[1][0], y[1][1]]]]) }, d = mul(b, c); if (d.m.size === 1) return mul(c, inv(d)); } return null; }
  function div(a, b) {
    const x = mix((x, y) => { if (!y) throw new Error('0 でわる計算はできません'); return x / y; }, a, b); if (x) return x; const i = inv(b); if (i) return mul(a, i);
    const c = new Set([...b.m.keys()].flatMap(k => Object.keys(vs(k)[1]))); if (!c.size || c.size === 1 && c.has('π')) return F(fl(a) / fl(b)); if (c.size > 1) throw new Error('この割り算はまだできません');
    const [z] = c, dg = v => Math.max(...[...v.m.keys()].map(k => vs(k)[1][z] || 0)), lead = v => { const d = dg(v), L = [...v.m].filter(([k]) => (vs(k)[1][z] || 0) === d); if (L.length > 1) throw new Error('この割り算はまだできません'); return { m: new Map(L) }; }; let q = { m: new Map() }, r = a; for (let n = 0; n < 40 && r.m.size && dg(r) >= dg(b); n++) { const t = div(lead(r), lead(b)); q = add(q, t); r = add(r, neg(mul(t, b))); } if (r.m.size) throw new Error('わり切れません'); return q;
  }
  function root(a) { if (!('f' in a)) { if (!a.m.size) return a; if (a.m.size === 1) { const [[k, q]] = a.m, [r, v] = vs(k); if (r === 1n && q[0] > 0n && Object.values(v).every(n => n % 2 === 0) && !Object.keys(v).length) { const [o, i] = sqf(q[0] * q[1]); return V(Q(o, q[1]), key(i, {})); } } } const n = fl(a); if (n < 0) throw new Error('√の中がマイナスです'); return F(Math.sqrt(n)); }
  const int = v => { if (v.m && !v.m.size) return 0; if (!v.m || v.m.size !== 1) return null; const q = v.m.get('1|'); return q && q[1] === 1n && q[0] < 100000n && q[0] > -100000n ? Number(q[0]) : null; };
  function pow(a, b) {
    const n = int(b); if (n !== null && !('f' in a) && (Math.abs(n) <= 12 || a.m.size === 1 && Math.abs(n) <= 1200)) { if (n < 0) { const i = inv(a); if (i) return pow(i, V([BigInt(-n), 1n])); } else { let r = one, x = a, k = n; while (k) { if (k & 1) r = mul(r, x); k >>= 1; if (k) x = mul(x, x); } return r; } }
    const h = b.m && b.m.get('1|'); if (h && b.m.size === 1 && h[0] === 1n && h[1] === 2n) return root(a); return F(Math.pow(fl(a), fl(b)));
  }
  /* 式の木(Hand.read の row)を計算する。÷ のあとの省略した掛け算は、教科書と同じく先にまとめる(a²b÷ab² = a/b) */
  function evalRow(row, env = {}, deg = true) {
    const L = row.L; let i = 0; const bad = () => { throw new Error('式として読めません'); }, is = c => L[i] && L[i].c === c, sub = r => evalRow(r, env, deg), nx = () => L[i];
    const sum = () => { let a = term(); for (;;) if (is('+')) { i++; a = add(a, term()); } else if (is('-')) { i++; a = add(a, neg(term())); } else return a; };
    const term = () => { let a = un(); for (;;) if (is('\\times') || is('*')) { i++; a = mul(a, un()); } else if (is('\\div') || is('/') || is(':')) { i++; let b = un(); while (nx() && nx().t !== 'op' && !is(')') && !is('/') && nx().t !== 'sup' && nx().t !== 'sub') b = mul(b, post()); a = div(a, b); } else if (nx() && nx().t !== 'op' && !is(')') && nx().t !== 'sup' && nx().t !== 'sub') a = mul(a, post()); else return a; };
    const un = () => { if (is('-')) { i++; return neg(un()); } if (is('+') && i === 0) { i++; return un(); } return post(); };
    const post = () => { let v = atom(); for (;;) { const n = nx(); if (!n) return v; if (n.t === 'sup') { i++; v = pow(v, sub(n.a)); } else if (n.c === '!') { i++; const k = int(v); if (k === null || k < 0 || k > 200) bad(); let r = 1n; for (let j = 2n; j <= BigInt(k); j++) r *= j; v = V([r, 1n]); } else if (n.c === '\\%') { i++; v = mul(v, V([1n, 100n])); } else return v; } };
    const atom = () => {
      const n = nx(); if (!n) bad(); i++;
      if (n.t === 'num' || n.c === '.') { let s = n.c; while (nx() && (nx().t === 'num' || nx().c === '.')) s += L[i++].c; if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) bad(); const [a, b = ''] = s.split('.'); if (b) row.dec = dec.on = true; const w = V(Q(BigInt((a || '0') + b), 10n ** BigInt(b.length))); if (!b && nx() && nx().t === 'frac' && simple(nx())) return add(w, sub1(L[i++])); return w; } // 帯分数
      if (n.t === 'frac') return sub1(n); if (n.t === 'sqrt') { const a = sub(n.a); if (!n.k) return root(a); const k = int(sub(n.k)), x = fl(a); if (!k) bad(); const r = Math.sign(x) * Math.pow(Math.abs(x), 1 / k), z = Math.round(r); return Math.abs(z ** k - x) < 1e-9 * Math.abs(x) ? V([BigInt(z), 1n]) : F(r); }
      if (n.c === '(') { const v = sum(); if (is(')')) i++; else if (nx() || dec.strict) bad(); return v; }
      if (n.t === 'fn') { let p = null, b = null; if (nx() && nx().t === 'sup') p = sub(L[i++].a); if (nx() && nx().t === 'sub') b = fl(sub(L[i++].a)); const x = fl(post()); const R = deg ? Math.PI / 180 : 1, rd = f => Math.abs(f) < 1e-14 ? 0 : f; let y = n.c === 'sin' ? rd(Math.sin(x * R)) : n.c === 'cos' ? rd(Math.cos(x * R)) : n.c === 'tan' ? (rd(Math.cos(x * R)) ? rd(Math.tan(x * R)) : NaN) : n.c === 'ln' ? Math.log(x) : Math.log(x) / Math.log(b || 10); const z = trig(y); return p ? pow(z, p) : z; }
      if (n.c === '\\pi') return V([1n, 1n], '1|π:1'); if (/^[a-zA-Z]$/.test(n.c) || n.c === '\\theta') { const k = n.c === '\\theta' ? 'θ' : n.c; return env[k] || V([1n, 1n], `1|${k}:1`); } bad();
    };
    const simple = f => [f.a, f.b].every(r => r.L.length && r.L.every(q => q.t === 'num')), sub1 = n => { dec.frac = true; return div(sub(n.a), sub(n.b)); };
    if (!L.length) bad(); const v = sum(); if (i < L.length) bad(); return v;
  }
  const dec = { on: false, frac: false };
  const trig = y => { if (!Number.isFinite(y)) throw new Error('計算できません'); for (const d of [1, 2]) { const n = Math.round(y * d); if (Math.abs(y * d - n) < 1e-12) return V(Q(BigInt(n), BigInt(d))); } const s = Math.round(y * y * 12); if (Math.abs(y * y * 12 - s) < 1e-11 && s) { const r = root(V(Q(BigInt(s), 12n))); return y < 0 ? neg(r) : r; } return F(y); };
  /* 表示 */
  const SUP = n => String(n).replace(/[-\d]/g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]), nice = x => { if (x === 0) return '0'; const a = Math.abs(x); if (a >= 1e15 || a < 1e-7) { const [m, e] = x.toExponential(9).split('e'); return `${+m}×10${SUP(+e)}`.replace('-', '−'); } return String(+x.toPrecision(11)).replace('-', '−'); };
  const isInt = v => v.m && (!v.m.size || v.m.size === 1 && v.m.has('1|') && v.m.get('1|')[1] === 1n);
  function exact(v) {
    if ('f' in v) return null; if (!v.m.size) return '0'; const T = [...v.m].map(([k, q]) => { const [r, e] = vs(k), d = Object.entries(e).reduce((s, [a, n]) => s + (a === 'π' ? 0 : n), 0); return { q, r, e, d }; }).sort((a, b) => b.d - a.d || Object.keys(a.e).join() .localeCompare(Object.keys(b.e).join()) || (a.r < b.r ? -1 : 1));
    const same = T.length > 1 && T.every(t => !t.d) ? T.reduce((l, t) => l * t.q[1] / g(l, t.q[1]), 1n) : 1n; // 2 つ以上の項は、分母をそろえて 1 つの分数に
    const one = ({ q, r, e }, i, m) => { const n = q[0] * (m / q[1] || 1n), a = n < 0n ? -n : n, dn = m > 1n ? 1n : q[1]; let up = '', lo = dn > 1n ? String(dn) : ''; if (r > 1n) up += '√' + r; for (const x of Object.keys(e).sort((p, q) => (p === 'π' ? -1 : 0) - (q === 'π' ? -1 : 0) || p.localeCompare(q))) { const s = x + (Math.abs(e[x]) > 1 ? SUP(Math.abs(e[x])) : ''); if (e[x] > 0) up += s; else lo += s; } if (a > 1n || !up) up = (up || a < 1000000000000000n ? String(a) : String(a)) + up; return (n < 0n ? (i ? ' − ' : '−') : i ? ' + ' : '') + (lo ? `${/^[\dA-Za-zπ√]+$/.test(up) ? up : '(' + up + ')'}⁄${lo}` : up); };
    if (same > 1n) return `(${T.map((t, i) => one(t, i, same)).join('')})⁄${same}`; return T.map((t, i) => one(t, i, 1n)).map((s, i) => s).join('');
  }
  const terms = q => { let d = q[1]; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n; };
  /* 答えの候補: [{s: 表示, k: 'x' 正確 | 'd' 小数 | 'm' 帯分数, ap: およその値か}]。先頭が最初に見せるもの */
  function answers(v, hint) {
    const e = exact(v), n = num(v), o = [], plain = e && !v.m.size || e && v.m.size === 1 && v.m.has('1|'), q = plain && v.m.size ? v.m.get('1|') : null; if (isInt(v)) { const s = e; return [{ s: s.length > 16 ? nice(n) : s, k: 'x', ap: s.length > 16 }, ...(s.length > 16 && s.length < 60 ? [{ s, k: 'x' }] : [])]; }
    if (e && e.length < 60) o.push({ s: e, k: 'x' }); if (q && q[1] > 1n) { const a = q[0] < 0n ? -q[0] : q[0]; if (a > q[1]) o.push({ s: `${q[0] < 0n ? '−' : ''}${a / q[1]} ${a % q[1]}⁄${q[1]}`, k: 'm' }); }
    if (n !== null) { const d = { s: nice(n), k: 'd', ap: !(q && terms(q) && Math.abs(n) > 1e-6 && String(+n.toPrecision(11)).length < 14) }; if (!e || q && !hint.frac && (hint.on || !d.ap || hint.div)) o.unshift(d); else o.push(d); }
    return o;
  }
  function solve(row, env, deg, strict) { dec.on = dec.frac = false; dec.strict = strict; const v = evalRow(row, env, deg), div = JSON.stringify(row, (k, x) => k === 'q' ? undefined : x).includes('\\\\div'); return { v, list: answers(v, { on: dec.on, frac: dec.frac, div }) }; }
  /* D = 0 の解(1 次、2 次で、文字が 1 つのとき)。例 "x = 2"、"x = 1, 3"、"x = (−1 ± √5)⁄2" */
  function roots(D) {
    if (!D.m) return null; const C = [], L = new Set(); for (const [k, q] of D.m) { const [r, e] = vs(k), a = Object.keys(e).filter(x => x !== 'π'); if (a.length > 1) return null; const z = a[0], n = z ? e[z] : 0; if (n < 0) return null; if (z) { L.add(z); delete e[z]; } C[n] = add(C[n] || { m: new Map() }, V(q, key(r, e))); } if (L.size !== 1 || C.length > 3) return null;
    const [z] = L, [c, b, a] = [0, 1, 2].map(i => C[i] || { m: new Map() }), sh = v => exact(v) ?? '≒ ' + nice(num(v)); if (!a.m.size) return `${z} = ${sh(div(neg(c), b))}`;
    const d = add(mul(b, b), neg(mul(V([4n, 1n]), mul(a, c)))), n = num(d); if (n < 0) return '実数の解はない'; const t = mul(V([2n, 1n]), a); if (n === 0) return `${z} = ${sh(div(neg(b), t))}`; const s = root(d), x = [div(add(neg(b), neg(s)), t), div(add(neg(b), s), t)]; if (num(x[0]) > num(x[1])) x.reverse(); return `${z} = ${sh(x[0])}, ${sh(x[1])}`;
  }
  return { roots, solve, evalRow, num, exact, answers, add, neg, mul, div, V, nice };
})();
