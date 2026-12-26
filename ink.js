/* ink.js: 図形計算と描画。ページ座標は 96dpi の px。要素は不変オブジェクトとして扱う。 */
const Ink = (() => {
  const INK = { white: '#17181c', cream: '#17181c', black: '#f4f6f3', green: '#f7faf5' };
  const PAPER = { white: '#ffffff', cream: '#fdf6e3', black: '#1d2024', green: '#1f4d3f' };
  const LINE = { white: '#c3d0ea', cream: '#e0cfa6', black: '#3d434b', green: '#3c6d5d' };
  const isDark = p => p === 'black' || p === 'green';
  const FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif';
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const resolve = (c, paper) => c === 'ink' ? INK[paper] || INK.white : c;

  /* ---- 筆跡の圧縮(差分 varint → base64) ---- */
  function enc(p) {
    const out = [], last = [0, 0, 0];
    for (let i = 0; i < p.length; i++) {
      const v = Math.round(i % 3 === 2 ? p[i] * 100 : p[i] * 20), d = v - last[i % 3];
      last[i % 3] = v;
      let z = d < 0 ? -d * 2 - 1 : d * 2;
      while (z > 127) { out.push(z % 128 + 128); z = Math.floor(z / 128); }
      out.push(z);
    }
    let s = '';
    for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.slice(i, i + 8192));
    return btoa(s);
  }
  function dec(s) {
    const b = atob(s), p = [], last = [0, 0, 0];
    let z = 0, m = 1;
    for (let i = 0; i < b.length; i++) {
      const c = b.charCodeAt(i);
      z += (c & 127) * m;
      if (c > 127) { m *= 128; continue; }
      const k = p.length % 3;
      last[k] += z % 2 ? -(z + 1) / 2 : z / 2;
      p.push(k === 2 ? last[k] / 100 : last[k] / 20);
      z = 0; m = 1;
    }
    return p;
  }
  const packEl = e => e.t === 's' ? { ...e, p: enc(e.p) } : e;
  const unpackEl = e => e.t === 's' && typeof e.p === 'string' ? { ...e, p: dec(e.p) } : e;

  /* ---- 数式(関数グラフ用。eval は使わない) ---- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, log: Math.log, ln: Math.log, exp: Math.exp, log10: Math.log10, log2: Math.log2, asin: Math.asin, acos: Math.acos, atan: Math.atan, floor: Math.floor };
  function compile(src) {
    let s = src.normalize('NFKC').replace(/\s+/g, '').replace(/^(y|f\(x\))=/i, '').toLowerCase()
      .replace(/[×・]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3');
    let i = 0;
    const fail = () => { throw new Error('式を読み取れませんでした'); };
    const eat = c => s[i] === c && (i++, true);
    function sum() {
      let a = term();
      for (;;) { if (eat('+')) { const l = a, r = term(); a = x => l(x) + r(x); } else if (eat('-')) { const l = a, r = term(); a = x => l(x) - r(x); } else return a; }
    }
    function term() {
      let a = unary();
      for (;;) {
        if (eat('*')) { const l = a, r = unary(); a = x => l(x) * r(x); }
        else if (eat('/')) { const l = a, r = unary(); a = x => l(x) / r(x); }
        else if (i < s.length && /[a-z0-9.(|]/.test(s[i]) && !(s[i] === '|' && bars)) { const l = a, r = power(); a = x => l(x) * r(x); }
        else return a;
      }
    }
    function unary() { if (eat('-')) { const r = unary(); return x => -r(x); } eat('+'); return power(); }
    function power() {
      const b = atom();
      if (eat('^')) { const e = unary(); return x => Math.pow(b(x), e(x)); }
      return b;
    }
    let bars = 0;
    function atom() {
      if (eat('(')) { const keep = bars; bars = 0; const r = sum(); bars = keep; if (!eat(')')) fail(); return r; }
      if (eat('|')) { bars++; const r = sum(); if (!eat('|')) fail(); bars--; return x => Math.abs(r(x)); }
      const n = /^\d*\.?\d+/.exec(s.slice(i));
      if (n) { i += n[0].length; const v = +n[0]; return () => v; }
      for (const k of Object.keys(FN).sort((a, b) => b.length - a.length)) if (s.startsWith(k, i)) { i += k.length; const f = FN[k], a = s[i] === '(' ? atom() : power(); return x => f(a(x)); }
      if (s.startsWith('pi', i)) { i += 2; return () => Math.PI; }
      if (eat('x')) return x => x;
      if (eat('e')) return () => Math.E;
      fail();
    }
    const f = sum();
    if (i < s.length) fail();
    f(1);
    return f;
  }
  const fnCache = new Map();
  const fnOf = src => { if (!fnCache.has(src)) { let f; try { f = compile(src); } catch { f = null; } fnCache.set(src, f); } return fnCache.get(src); };

  /* ---- 筆跡 → Path2D ---- */
  const paths = new WeakMap(), boxes = new WeakMap();
  const half = (e, pr) => e.k === 'brush' ? e.w * (.12 + 1.15 * Math.pow(pr, 1.25)) : e.w * (.22 + .62 * pr);
  const variable = e => e.k === 'pen' || e.k === 'brush';

  function smooth(p) {
    const n = p.length / 3, o = [];
    if (n < 3) return p;
    o.push(p[0], p[1], p[2]);
    for (let i = 1; i < n - 1; i++) {
      const a = i * 3, x0 = i === 1 ? p[0] : (p[a - 3] + p[a]) / 2, y0 = i === 1 ? p[1] : (p[a - 2] + p[a + 1]) / 2, r0 = i === 1 ? p[2] : (p[a - 1] + p[a + 2]) / 2;
      const last = i === n - 2, x2 = last ? p[a + 3] : (p[a] + p[a + 3]) / 2, y2 = last ? p[a + 4] : (p[a + 1] + p[a + 4]) / 2, r2 = last ? p[a + 5] : (p[a + 2] + p[a + 5]) / 2;
      const len = Math.hypot(p[a] - x0, p[a + 1] - y0) + Math.hypot(x2 - p[a], y2 - p[a + 1]), m = Math.max(1, Math.min(10, Math.ceil(len / 1.6)));
      for (let k = 1; k <= m; k++) {
        const t = k / m, u = 1 - t;
        o.push(u * u * x0 + 2 * u * t * p[a] + t * t * x2, u * u * y0 + 2 * u * t * p[a + 1] + t * t * y2, u * u * r0 + 2 * u * t * p[a + 2] + t * t * r2);
      }
    }
    return o;
  }
  /* 線を多角形の集まりにする。Safari は太く細かい曲線の stroke() で穴があくため、輪郭は自前で作る。
     すべての多角形を同じ向きにそろえるので、重なっても塗りが打ち消し合わない。 */
  function ribbon(P, q, R, cap) { // q=[x,y,...] R=半径の配列
    const n = q.length / 2;
    const dot = (x, y, r) => { P.moveTo(x + r, y); P.arc(x, y, r, 0, Math.PI * 2); P.closePath(); };
    const poly = p => {
      let a = 0; const m = p.length; for (let i = 0, j = m - 2; i < m; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
      if (a >= 0) { P.moveTo(p[0], p[1]); for (let i = 2; i < m; i += 2) P.lineTo(p[i], p[i + 1]); } else { P.moveTo(p[m - 2], p[m - 1]); for (let i = m - 4; i >= 0; i -= 2) P.lineTo(p[i], p[i + 1]); }
      P.closePath();
    };
    if (n === 1) return cap ? dot(q[0], q[1], R[0]) : undefined;
    let pa = null;
    for (let i = 0; i < n - 1; i++) {
      const x0 = q[i * 2], y0 = q[i * 2 + 1], x1 = q[i * 2 + 2], y1 = q[i * 2 + 3], l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-4) continue;
      const dx = (x1 - x0) / l, dy = (y1 - y0) / l, r0 = R[i], r1 = R[i + 1], o = i < n - 2 ? .5 : 0, ex = x1 + dx * o, ey = y1 + dy * o, a = Math.atan2(dy, dx);
      poly([x0 - dy * r0, y0 + dx * r0, ex - dy * r1, ey + dx * r1, ex + dy * r1, ey - dx * r1, x0 + dy * r0, y0 - dx * r0]);
      if (pa !== null) { // 折れ目の外側を扇形でうめる
        let t = a - pa; if (t > Math.PI) t -= Math.PI * 2; if (t < -Math.PI) t += Math.PI * 2;
        if (Math.abs(t) > .001) { const s = t > 0 ? -1 : 1, k = Math.max(1, Math.ceil(Math.abs(t) / .25)), w = [x0, y0]; const g = Math.min(.06, 1 / (r0 + 1)) * Math.sign(t); for (let j = 0; j <= k; j++) { const b = pa - g + (t + g * 2) * j / k + s * Math.PI / 2; w.push(x0 + Math.cos(b) * r0, y0 + Math.sin(b) * r0); } poly(w); }
      }
      pa = a;
    }
    if (cap || pa === null) { dot(q[0], q[1], R[0]); dot(q[n * 2 - 2], q[n * 2 - 1], R[n - 1]); }
  }
  function thin(p, gap) { // 近すぎる点を間引く。始めと終わりのペン先のぶれも落ちる
    const n = p.length / 3, o = [p[0], p[1], p[2]];
    for (let i = 1; i < n - 1; i++) { const a = i * 3, m = o.length; if (Math.hypot(p[a] - o[m - 3], p[a + 1] - o[m - 2]) >= gap) o.push(p[a], p[a + 1], p[a + 2]); }
    if (n > 1) { const a = n * 3 - 3; while (o.length > 3 && Math.hypot(p[a] - o[o.length - 3], p[a + 1] - o[o.length - 2]) < gap) o.length -= 3; o.push(p[a], p[a + 1], p[a + 2]); }
    return o;
  }
  function strokePath(e) {
    let P = paths.get(e);
    if (P) return P;
    P = new Path2D();
    const p = thin(e.p, e.k === 'hl' ? Math.max(1.5, e.w * .22) : e.k === 'ball' ? .5 : .3), q = smooth(p), m = q.length / 3, c = [], R = [], L = [0];
    let total = 0;
    for (let i = 0; i < m; i++) { c.push(q[i * 3], q[i * 3 + 1]); if (i) L.push(total += Math.hypot(q[i * 3] - q[i * 3 - 3], q[i * 3 + 1] - q[i * 3 - 2])); }
    if (!variable(e)) for (let i = 0; i < m; i++) R.push(e.w / 2);
    else {
      const br = e.k === 'brush', tp = br ? Math.min(e.w * 5, total * .35) : Math.min(e.w * 1.6, total * .2);
      for (let i = 0; i < m; i++) {
        let r = half(e, q[i * 3 + 2]);
        if (tp > 0 && total > e.w) { const d = Math.min(br ? L[i] * 2 : tp, total - L[i]); if (d < tp) r *= (br ? .12 : .5) + (br ? .88 : .5) * Math.sqrt(Math.max(0, d) / tp); }
        R.push(Math.max(.15, r));
      }
    }
    ribbon(P, c, R, !e.sq);
    paths.set(e, P);
    return P;
  }

  /* ---- 範囲 ---- */
  function ptsBox(p, step, pad) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < p.length; i += step) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; }
    return [a - pad, b - pad, c + pad, d + pad];
  }
  const imgQuad = e => { const [a, b, c, d, x, y] = e.q; return [a, b, c, d, c + x - a, d + y - b, x, y]; };
  function textQuad(e) {
    const { h, w } = layoutText(e), c = Math.cos(e.r || 0), s = Math.sin(e.r || 0);
    return [e.x, e.y, e.x + w * c, e.y + w * s, e.x + w * c - h * s, e.y + w * s + h * c, e.x - h * s, e.y + h * c];
  }
  function box(e) {
    let b = boxes.get(e);
    if (b) return b;
    if (e.t === 's') b = ptsBox(e.p, 3, e.w * 1.4 + 1);
    else if (e.t === 'h') b = ptsBox(e.q, 2, e.w * (e.s === 'arrow' ? 4 : 1) + (e.s === 'axes' || e.s === 'graph' ? 16 : 2));
    else if (e.t === 'p') b = ptsBox(e.q, 2, e.w / 2 + 2);
    else if (e.t === 'i') b = ptsBox(imgQuad(e), 2, 1);
    else b = ptsBox(textQuad(e), 2, 3);
    boxes.set(e, b);
    return b;
  }
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const join = (a, b) => a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b.slice();
  const boxAll = els => els.reduce((a, e) => join(a, box(e)), null);

  /* ---- テキスト ---- */
  const mc = document.createElement('canvas').getContext('2d'), lay = new WeakMap();
  const FONTS = [['', 'ゴシック体', FONT], ['mincho', '明朝体', '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif', 'Shippori+Mincho:wght@400;700'], ['klee', '教科書体', '"Klee One","YuKyokasho","UD Digi Kyokasho N-R",serif', 'Klee+One:wght@400;600'],
    ['maru', '丸ゴシック', '"Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif', 'Zen+Maru+Gothic:wght@400;700'], ['hand', '手書き風', '"Yomogi","Klee One",sans-serif', 'Yomogi'], ['brush', '毛筆', '"Yuji Syuku","Hiragino Mincho ProN",serif', 'Yuji+Syuku'], ['pop', 'ポップ', '"Mochiy Pop One","Hiragino Maru Gothic ProN",sans-serif', 'Mochiy+Pop+One'],
    ['roman', 'Times(英字)', '"Times New Roman",Times,"Hiragino Mincho ProN",serif'], ['mono', '等幅', 'Menlo,Consolas,"Hiragino Sans",monospace']];
  const fam = k => (FONTS.find(f => f[0] === (k || '')) || FONTS[0]), css = new Map(), waiting = new WeakSet();
  let onFont = () => {};
  function fontCss(k) { // 書体は使うときだけ読み込む
    const f = fam(k); if (!f[3]) return null;
    if (!css.has(k)) { const o = { ok: false }; o.p = new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f[3] + '&display=swap'; l.onload = () => { o.ok = true; r(); }; l.onerror = () => { css.delete(k); r(); }; document.head.append(l); }); css.set(k, o); }
    return css.get(k);
  }
  async function fontReady(e) { const o = e.t === 't' && fontCss(e.ff); if (!o) return; await o.p; try { await document.fonts.load(fontOf(e), e.s || 'あ'); } catch { /* 端末の書体で代用 */ } lay.delete(e); boxes.delete(e); }
  function wantFont(e) { const o = fontCss(e.ff); if (!o || waiting.has(e) || (o.ok && document.fonts.check(fontOf(e), e.s))) return; waiting.add(e); fontReady(e).then(() => onFont(e)); }
  const measure = (s, fs, b) => { mc.font = `${b ? 700 : 400} ${fs}px ${FONT}`; return mc.measureText(s).width; };
  const fontOf = e => `${e.b ? 700 : 400} ${e.fs}px ${fam(e.ff)[2]}`;
  function layoutText(e) {
    let r = lay.get(e);
    if (r) return r;
    mc.font = fontOf(e);
    const lines = [];
    for (const para of e.s.split('\n')) {
      let cur = '', cw = 0;
      for (const tok of para.match(/[\u0021-\u024f]+|[\s\S]/gu) || ['']) {
        const w = mc.measureText(tok).width;
        if (cw + w > e.w && cur) {
          lines.push(cur); cur = ''; cw = 0;
        }
        if (w > e.w && tok.length > 1) { for (const ch of tok) { const k = mc.measureText(ch).width; if (cw + k > e.w && cur) { lines.push(cur); cur = ''; cw = 0; } cur += ch; cw += k; } }
        else { cur += tok; cw += w; }
      }
      lines.push(cur);
    }
    r = { lines, w: e.w, h: lines.length * e.fs * 1.5 };
    lay.set(e, r);
    return r;
  }

  /* ---- 用紙 ---- */
  const TEMPLATES = [['plain', '無地'], ['line', '横罫'], ['grid', '方眼'], ['dot', 'ドット'], ['cornell', 'コーネル'], ['english', '英語罫線'], ['music', '五線譜'], ['genko', '原稿用紙']];
  function drawPaper(c, bg, W, H) {
    const p = bg.paper || 'white', ln = LINE[p];
    c.fillStyle = PAPER[p]; c.fillRect(0, 0, W, H);
    c.strokeStyle = ln; c.fillStyle = ln; c.lineWidth = 1;
    const hl = (y, a = 0, b = W) => { c.moveTo(a, y); c.lineTo(b, y); }, vl = (x, a = 0, b = H) => { c.moveTo(x, a); c.lineTo(x, b); };
    c.beginPath();
    const g = 30;
    if (bg.t === 'line') { for (let y = 90; y < H - 30; y += 34) hl(y, 40, W - 40); }
    if (bg.t === 'grid') { c.lineWidth = .8; for (let y = g / 2 + 3; y < H; y += g) hl(y); for (let x = (W % g) / 2; x < W; x += g) vl(x); }
    if (bg.t === 'dot') { for (let y = g / 2 + 3; y < H; y += g) for (let x = (W % g) / 2; x < W; x += g) { c.moveTo(x + 1.3, y); c.arc(x, y, 1.3, 0, 6.3); } c.fill(); c.beginPath(); }
    if (bg.t === 'cornell') { const x = Math.round(W * .28), y1 = H - Math.round(H * .17); for (let y = 124; y < y1 - 8; y += 34) hl(y, x + 14, W - 34); c.stroke(); c.beginPath(); c.lineWidth = 2; hl(90); vl(x, 90, y1); hl(y1); }
    if (bg.t === 'english') { for (let y = 80; y + 48 < H - 30; y += 78) { hl(y, 40, W - 40); hl(y + 16, 40, W - 40); hl(y + 48, 40, W - 40); } c.stroke(); c.beginPath(); c.strokeStyle = '#e58a8a'; for (let y = 80; y + 48 < H - 30; y += 78) hl(y + 32, 40, W - 40); }
    if (bg.t === 'music') { c.strokeStyle = isDark(p) ? '#7b8790' : '#8b93a3'; for (let y = 80; y + 40 < H - 40; y += 96) { for (let k = 0; k < 5; k++) hl(y + k * 10, 44, W - 44); vl(44, y, y + 40); vl(W - 44, y, y + 40); } }
    if (bg.t === 'genko') {
      const s = Math.min((W - 80) / 11.6, (H - 80) / 20), gap = s * .16, n = Math.floor((W - 80 + gap) / (s + gap)), m = Math.floor((H - 80) / s), x0 = (W - n * (s + gap) + gap) / 2, y0 = (H - m * s) / 2;
      c.strokeStyle = isDark(p) ? ln : '#d59a86';
      for (let i = 0; i < n; i++) { const x = x0 + i * (s + gap); c.rect(x, y0, s, m * s); for (let k = 1; k < m; k++) hl(y0 + k * s, x, x + s); }
    }
    c.stroke();
  }

  /* ---- 要素 ---- */
  const at = (q, u, v) => [q[0] + (q[2] - q[0]) * u + (q[6] - q[0]) * v, q[1] + (q[3] - q[1]) * u + (q[7] - q[1]) * v];
  function arrow(c, x1, y1, x2, y2, w) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.min(9 + w * 2.2, Math.hypot(x2 - x1, y2 - y1) * .5);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.moveTo(x2 - s * Math.cos(a - .5), y2 - s * Math.sin(a - .5)); c.lineTo(x2, y2); c.lineTo(x2 - s * Math.cos(a + .5), y2 - s * Math.sin(a + .5)); c.stroke();
  }
  function drawShape(c, e, col, paper) {
    const q = e.q;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = e.w; c.lineCap = c.lineJoin = 'round';
    c.setLineDash(e.d ? [e.w * 3, e.w * 3] : []);
    if (e.s === 'arrow') return arrow(c, q[0], q[1], q[2], q[3], e.w), c.setLineDash([]);
    if (e.s === 'axes' || e.s === 'graph') {
      c.setLineDash([]);
      const g = e.g || { x0: -5, x1: 5, y0: -5, y1: 5 }, X = x => (x - g.x0) / (g.x1 - g.x0), Y = y => 1 - (y - g.y0) / (g.y1 - g.y0), clamp = v => Math.max(0, Math.min(1, v));
      const ink = resolve('ink', paper), ox = clamp(X(0)), oy = clamp(Y(0));
      c.strokeStyle = c.fillStyle = e.s === 'axes' ? col : ink;
      const lw = e.s === 'axes' ? e.w : 1.6;
      const step = r => { const t = r / 8, m = Math.pow(10, Math.floor(Math.log10(t))); return [1, 2, 5, 10].map(k => k * m).find(k => k >= t); };
      const sx = step(g.x1 - g.x0), sy = step(g.y1 - g.y0);
      c.lineWidth = .7; c.globalAlpha = .22; c.beginPath();
      for (let x = Math.ceil(g.x0 / sx) * sx; x <= g.x1 + 1e-9; x += sx) { c.moveTo(...at(q, X(x), 0)); c.lineTo(...at(q, X(x), 1)); }
      for (let y = Math.ceil(g.y0 / sy) * sy; y <= g.y1 + 1e-9; y += sy) { c.moveTo(...at(q, 0, Y(y))); c.lineTo(...at(q, 1, Y(y))); }
      c.stroke(); c.globalAlpha = 1; c.lineWidth = lw;
      arrow(c, ...at(q, 0, oy), ...at(q, 1.02, oy), lw); arrow(c, ...at(q, ox, 1), ...at(q, ox, -.02), lw);
      const size = Math.hypot(q[2] - q[0], q[3] - q[1]), fs = Math.max(8, Math.min(15, size / 24));
      c.font = `italic ${fs * 1.25}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      let t = at(q, 1.02, oy); c.fillText('x', t[0] + 2, t[1] + fs * 1.2);
      t = at(q, ox, -.02); c.fillText('y', t[0] + fs * 1.1, t[1] + 2);
      t = at(q, ox, oy); c.fillText('O', t[0] - fs * .8, t[1] + fs * .9);
      if (e.s === 'graph') {
        c.font = `${fs * .82}px ${FONT}`;
        const lab = v => String(+v.toFixed(6));
        for (let x = Math.ceil(g.x0 / sx) * sx; x < g.x1 - sx * .3; x += sx) if (Math.abs(x) > 1e-9) { t = at(q, X(x), oy); c.fillText(lab(x), t[0], t[1] + fs * .9); }
        for (let y = Math.ceil(g.y0 / sy) * sy; y < g.y1 - sy * .3; y += sy) if (Math.abs(y) > 1e-9) { t = at(q, ox, Y(y)); c.textAlign = 'right'; c.fillText(lab(y), t[0] - 5, t[1]); }
        const f = fnOf(e.f);
        if (f) {
          c.save(); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.lineTo(q[6], q[7]); c.clip();
          c.strokeStyle = col; c.lineWidth = e.w; c.beginPath();
          let pen = false, ly = 0; const N = 600, span = g.y1 - g.y0;
          for (let i = 0; i <= N; i++) {
            const x = g.x0 + (g.x1 - g.x0) * i / N, y = f(x);
            if (!isFinite(y) || (pen && Math.abs(y - ly) > span * 1.5)) { pen = false; if (!isFinite(y)) continue; }
            const pt = at(q, X(x), Math.max(-3, Math.min(4, Y(y))));
            pen ? c.lineTo(...pt) : c.moveTo(...pt); pen = true; ly = y;
          }
          c.stroke(); c.restore();
        }
      }
      return;
    }
    c.beginPath();
    if (e.s === 'ellipse') {
      const m = at(q, .5, .5), ux = (q[2] - q[0]) / 2, uy = (q[3] - q[1]) / 2, vx = (q[6] - q[0]) / 2, vy = (q[7] - q[1]) / 2;
      for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a); c.lineTo(m[0] + ux * C + vx * S, m[1] + uy * C + vy * S); }
      c.closePath();
    } else { c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); if (e.s !== 'line' && e.s !== 'path') c.closePath(); }
    if (e.fl) { c.globalAlpha = .18; c.fill(); c.globalAlpha = 1; }
    c.stroke(); c.setLineDash([]);
  }
  function drawEl(c, e, paper, getImg) {
    if (e.t === 's') {
      const col = resolve(e.c, paper), P = strokePath(e);
      if (e.k === 'hl') {
        c.save();
        if (isDark(paper)) c.globalAlpha = .4; else c.globalCompositeOperation = 'multiply';
        c.fillStyle = col; c.fill(P); c.restore();
      } else { c.fillStyle = col; c.fill(P); }
    } else if (e.t === 'h') { c.save(); drawShape(c, e, resolve(e.c, paper), paper); c.restore(); }
    else if (e.t === 'i') {
      const im = getImg && getImg(e.b), q = e.q;
      c.save();
      c.transform(q[2] - q[0], q[3] - q[1], q[4] - q[0], q[5] - q[1], q[0], q[1]);
      if (im) { c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, 1, 1); } else { c.fillStyle = '#8894a833'; c.fillRect(0, 0, 1, 1); }
      c.restore();
    } else if (e.t === 't') {
      if (e.ff) wantFont(e);
      const L = layoutText(e);
      c.save(); c.translate(e.x, e.y); c.rotate(e.r || 0); c.font = fontOf(e); c.fillStyle = resolve(e.c, paper); c.textBaseline = 'middle'; c.textAlign = 'left';
      L.lines.forEach((s, i) => c.fillText(s, 0, (i + .5) * e.fs * 1.5));
      c.restore();
    } else if (e.t === 'p') {
      const [x1, y1, x2, y2] = e.q, len = Math.hypot(x2 - x1, y2 - y1);
      c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
      c.beginPath(); c.rect(0, -e.w / 2, len, e.w);
      if (e.o) { c.strokeStyle = e.c; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.stroke(); }
      else { c.fillStyle = e.c; c.fill(); c.clip(); c.strokeStyle = '#ffffff59'; c.lineWidth = 5; c.beginPath(); for (let x = -e.w; x < len + e.w; x += 15) { c.moveTo(x, e.w / 2); c.lineTo(x + e.w, -e.w / 2); } c.stroke(); }
      c.restore();
    }
  }
  const layer = e => e.t === 'i' ? 0 : e.t === 's' && e.k === 'hl' ? 1 : e.t === 'p' ? 3 : 2;
  function drawEls(c, els, paper, getImg, region, skip) {
    const by = [[], [], [], []];
    for (const e of els) if ((!skip || !skip.has(e.id)) && (!region || hit(box(e), region))) by[layer(e)].push(e);
    for (const l of by) for (const e of l) drawEl(c, e, paper, getImg);
  }

  /* ---- 変形・当たり判定 ---- */
  const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  function xform(e, m) {
    const s = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])), n = { ...e };
    if (e.t === 's') { n.p = e.p.slice(); for (let i = 0; i < n.p.length; i += 3) [n.p[i], n.p[i + 1]] = ap(m, e.p[i], e.p[i + 1]); n.w = e.w * s; }
    else if (e.q) { n.q = e.q.slice(); for (let i = 0; i < n.q.length; i += 2) [n.q[i], n.q[i + 1]] = ap(m, e.q[i], e.q[i + 1]); if (e.w && e.t === 'p') n.w = e.w * s; }
    else { [n.x, n.y] = ap(m, e.x, e.y); n.w = e.w * s; n.fs = e.fs * s; n.r = (e.r || 0) + Math.atan2(m[1], m[0]); }
    return n;
  }
  function segD(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  function inPoly(x, y, q) {
    let r = false;
    for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) r = !r;
    return r;
  }
  function samples(e) { // 投げ縄用の代表点
    if (e.t === 's') { const o = []; for (let i = 0; i < e.p.length; i += 3) o.push(e.p[i], e.p[i + 1]); return o; }
    if (e.t === 'i') return dens(imgQuad(e), true);
    if (e.t === 't') return dens(textQuad(e), true);
    return dens(e.s === 'line' || e.s === 'arrow' || e.t === 'p' || e.s === 'path' ? e.q : e.q, !(e.t === 'p' || e.s === 'line' || e.s === 'arrow' || e.s === 'path'));
  }
  function dens(q, closed) {
    const o = [], n = q.length / 2;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; for (let k = 0; k < 8; k++) o.push(q[i * 2] + (q[j * 2] - q[i * 2]) * k / 8, q[i * 2 + 1] + (q[j * 2 + 1] - q[i * 2 + 1]) * k / 8); }
    return o.length ? o : q;
  }
  function touches(e, x, y, r) {
    const b = box(e);
    if (x < b[0] - r || x > b[2] + r || y < b[1] - r || y > b[3] + r) return false;
    if (e.t === 's') {
      const p = e.p, R = r + e.w / 2;
      if (p.length === 3) return Math.hypot(p[0] - x, p[1] - y) < R;
      for (let i = 3; i < p.length; i += 3) if (segD(x, y, p[i - 3], p[i - 2], p[i], p[i + 1]) < R) return true;
      return false;
    }
    if (e.t === 'i') return inPoly(x, y, imgQuad(e));
    if (e.t === 't') return inPoly(x, y, textQuad(e));
    if (e.t === 'p') return segD(x, y, ...e.q) < r + e.w / 2;
    if (e.s === 'graph' || e.s === 'axes') return inPoly(x, y, e.q);
    const s = e.s === 'ellipse' ? ellipsePts(e.q) : dens(e.q, !['line', 'arrow', 'path'].includes(e.s));
    for (let i = 2; i < s.length; i += 2) if (segD(x, y, s[i - 2], s[i - 1], s[i], s[i + 1]) < r + e.w / 2) return true;
    return !!e.fl && inPoly(x, y, s);
  }
  function ellipsePts(q) { const o = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI, p = at(q, .5 + Math.cos(a) / 2, .5 + Math.sin(a) / 2); o.push(...p); } return o; }
  function cut(e, x, y, r) { // 部分消しゴム: 残った断片の配列(変化なしなら null)
    if (!touches(e, x, y, r)) return null;
    const p = e.p, d = [p[0], p[1], p[2]];
    for (let i = 3; i < p.length; i += 3) {
      const n = Math.max(1, Math.ceil(Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2]) / 2.5));
      for (let k = 1; k <= n; k++) d.push(p[i - 3] + (p[i] - p[i - 3]) * k / n, p[i - 2] + (p[i + 1] - p[i - 2]) * k / n, p[i - 1] + (p[i + 2] - p[i - 1]) * k / n);
    }
    const out = []; let cur = [];
    const R = r + e.w * .25;
    for (let i = 0; i < d.length; i += 3) {
      if (Math.hypot(d[i] - x, d[i + 1] - y) < R) { if (cur.length > 3) out.push(cur); cur = []; } else cur.push(d[i], d[i + 1], d[i + 2]);
    }
    if (cur.length > 3) out.push(cur);
    return out.map((q, i) => ({ ...e, id: i ? uid() : e.id, p: q }));
  }

  /* ---- 図形の自動認識(ペンを止めたとき) ---- */
  function rdp(p, eps) {
    const keep = new Uint8Array(p.length / 2); keep[0] = keep[keep.length - 1] = 1;
    const st = [[0, keep.length - 1]];
    while (st.length) {
      const [a, b] = st.pop(); let m = 0, k = -1;
      for (let i = a + 1; i < b; i++) { const d = segD(p[i * 2], p[i * 2 + 1], p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1]); if (d > m) { m = d; k = i; } }
      if (m > eps) { keep[k] = 1; st.push([a, k], [k, b]); }
    }
    const o = []; keep.forEach((v, i) => v && o.push(p[i * 2], p[i * 2 + 1])); return o;
  }
  function recognize(p3) {
    const p = []; for (let i = 0; i < p3.length; i += 3) p.push(p3[i], p3[i + 1]);
    const n = p.length / 2, b = ptsBox(p, 2, 0), w = b[2] - b[0], h = b[3] - b[1], dg = Math.hypot(w, h);
    if (n < 6 || dg < 24) return null;
    let len = 0; for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    const L = p.length, gap = Math.hypot(p[0] - p[L - 2], p[1] - p[L - 1]);
    if (gap > len * .22) {
      let dev = 0; for (let i = 0; i < L; i += 2) dev = Math.max(dev, segD(p[i], p[i + 1], p[0], p[1], p[L - 2], p[L - 1]));
      if (dev < gap * .09) return { s: 'line', q: snapLine(p[0], p[1], p[L - 2], p[L - 1]) };
      const r = rdp(p, dg * .06);
      return r.length <= 8 && r.length >= 6 ? { s: 'path', q: r } : null;
    }
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; let err = 0;
    for (let i = 0; i < L; i += 2) err += Math.abs(Math.hypot((p[i] - cx) / (w / 2 || 1), (p[i + 1] - cy) / (h / 2 || 1)) - 1);
    err /= n;
    const quad = (x, y, W, H) => [x, y, x + W, y, x + W, y + H, x, y + H];
    // 始点に依存しないよう、重心から一番遠い点を先頭にする
    let far = 0, fd = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(p[i * 2] - cx, p[i * 2 + 1] - cy); if (d > fd) { fd = d; far = i; } }
    const ro = [...p.slice(far * 2), ...p.slice(0, far * 2)]; ro.push(ro[0], ro[1]);
    let r = rdp(ro, dg * .085); r = r.slice(0, -2);
    for (let ch = true; ch && r.length > 6;) { // 近すぎる角と、ほぼまっすぐな角をまとめる
      ch = false; const m = r.length / 2;
      for (let i = 0; i < m; i++) {
        const A = (i + m - 1) % m, B = (i + 1) % m, near = Math.hypot(r[i * 2] - r[B * 2], r[i * 2 + 1] - r[B * 2 + 1]) < dg * .16;
        if (near || segD(r[i * 2], r[i * 2 + 1], r[A * 2], r[A * 2 + 1], r[B * 2], r[B * 2 + 1]) < dg * .06) { r.splice(i * 2, 2); ch = true; break; }
      }
    }
    if (r.length === 6 && err > .1) return { s: 'tri', q: r };
    if (err > .085 && r.length === 8) {
      let area = 0; for (let i = 0, j = 6; i < 8; j = i, i += 2) area += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2;
      return Math.abs(area) > w * h * .8 ? { s: 'rect', q: quad(b[0], b[1], w, Math.abs(w - h) < dg * .06 ? w : h) } : { s: 'poly', q: r };
    }
    if (err < .2) { const eq = Math.abs(w - h) < dg * .09, d = (w + h) / 2; return { s: 'ellipse', q: eq ? quad(cx - d / 2, cy - d / 2, d, d) : quad(b[0], b[1], w, h) }; }
    return r.length >= 10 && r.length <= 16 ? { s: 'poly', q: r } : null;
  }
  function snapLine(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), k = Math.round(a / (Math.PI / 4)) * Math.PI / 4, l = Math.hypot(x2 - x1, y2 - y1);
    return Math.abs(a - k) < .06 ? [x1, y1, x1 + l * Math.cos(k), y1 + l * Math.sin(k)] : [x1, y1, x2, y2];
  }
  return { FONTS, fam, fontCss, fontReady, ribbon, set onFont(f) { onFont = f; }, PAPER, INK, FONT, TEMPLATES, isDark, uid, resolve, packEl, unpackEl, compile, box, boxAll, hit, join, layoutText, measure, drawPaper, drawEl, drawEls, layer, xform, ap, segD, inPoly, samples, touches, cut, recognize, snapLine, imgQuad, textQuad };
})();
