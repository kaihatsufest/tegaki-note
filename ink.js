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
  function tipPath(P, c, L, total, w) { // 手書きの線の終わりに矢印の先を付ける
    const n = c.length, a = 9 + w * 3, x = c[n - 2], y = c[n - 1]; let i = L.length - 1; while (i > 0 && total - L[i] < a * .8) i--;
    const t = Math.atan2(y - c[i * 2 + 1], x - c[i * 2]), C = Math.cos(t), S = Math.sin(t), q = (u, v) => [x + C * u - S * v, y + S * u + C * v], h = a * .62;
    P.moveTo(...q(a * .55, 0)); P.lineTo(...q(-a * .6, h)); P.lineTo(...q(-a * .35, 0)); P.lineTo(...q(-a * .6, -h)); P.closePath();
  }
  /* 筆ペン(br が付いた線)。穂先はななめに寝ただ円で、縦の線は太く、横の線は細くなる。
     点の 3 つ目の値は、小数が穂の開き(0〜.99)、整数がかすれの強さ(0〜9)。どちらも書いているときに決める(editor.js の Brush) */
  const TIP = [Math.cos(.5), Math.sin(.5)], FLAT = .6, lean = (dx, dy) => { const u = -dy * TIP[0] + dx * TIP[1], v = dy * TIP[1] + dx * TIP[0]; return Math.sqrt(u * u + FLAT * FLAT * v * v); };
  const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  function sash(P, q, R) { // 細かい多角形をつなぐと縁にすじが出るので、 ひと続きの帯を 1 つの輪郭でぬる。急に曲がる所だけ丸でつなぐ
    const n = q.length / 2; if (n < 2) return; const N = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), x = q[b * 2] - q[a * 2], y = q[b * 2 + 1] - q[a * 2 + 1], l = Math.hypot(x, y) || 1; N.push(x / l, y / l); }
    const put = (a, b) => { if (b <= a) return; for (let i = a; i <= b; i++) P[i > a ? 'lineTo' : 'moveTo'](q[i * 2] + N[i * 2 + 1] * R[i], q[i * 2 + 1] - N[i * 2] * R[i]); for (let i = b; i >= a; i--) P.lineTo(q[i * 2] - N[i * 2 + 1] * R[i], q[i * 2 + 1] + N[i * 2] * R[i]); P.closePath(); };
    let from = 0; for (let i = 0; i < n - 1; i++) { const l = Math.hypot(q[i * 2 + 2] - q[i * 2], q[i * 2 + 3] - q[i * 2 + 1]), t = Math.abs(Math.atan2(N[i * 2] * N[i * 2 + 3] - N[i * 2 + 1] * N[i * 2 + 2], N[i * 2] * N[i * 2 + 2] + N[i * 2 + 1] * N[i * 2 + 3])); if (t * Math.max(R[i], R[i + 1]) > l * .95 && t > .02) { put(from, i); for (const k of [i, i + 1]) { P.moveTo(q[k * 2] + R[k], q[k * 2 + 1]); P.arc(q[k * 2], q[k * 2 + 1], R[k], 0, Math.PI * 2); P.closePath(); } from = i + 1; } } put(from, n - 1);
  }
  function brushPath(P, e) {
    const src = thin(e.p, .3), n0 = src.length / 3, a = [], D = []; for (let i = 0; i < n0; i++) { const v = src[i * 3 + 2], d = Math.floor(v + 1e-6); D.push(d); a.push(src[i * 3], src[i * 3 + 1], v - d); }
    const q = smooth(a), m = q.length / 3, c = [], W = [], L = [0]; for (let i = 0; i < m; i++) { c.push(q[i * 3], q[i * 3 + 1]); W.push(e.w * (.03 + 1.12 * Math.max(0, q[i * 3 + 2]))); if (i) L.push(L[i - 1] + Math.hypot(c[i * 2] - c[i * 2 - 2], c[i * 2 + 1] - c[i * 2 - 1])); }
    const T = L[m - 1], blob = (x, y, r, t) => { if (r < .2) return; const C = Math.cos(t), S = Math.sin(t); for (let k = 0; k <= 22; k++) { const g = k / 22 * Math.PI * 2, u = Math.cos(g) * r, v = Math.sin(g) * r * FLAT; P[k ? 'lineTo' : 'moveTo'](x + u * C - v * S, y + u * S + v * C); } P.closePath(); };
    if (m < 2 || T < .4) return blob(c[0], c[1], Math.max(e.w * .35, W[m - 1]), .75);
    { const d0 = Math.min(e.w * .55, T * .4); let k = 0; while (k < m - 1 && L[k] < d0) k++; for (let i = 0; i < k; i++) W[i] = Math.max(W[i], W[k] * (.74 + .26 * L[i] / d0)); } // 起筆: 穂先をおいた所から、すぐ太さが出る
    const R = [], g = e.w * .32; let lo = 0, hi = 0; for (let i = 0; i < m; i++) { while (L[lo] < L[i] - g) lo++; while (hi < m - 1 && L[hi] < L[i] + g) hi++; const x = c[hi * 2] - c[lo * 2], y = c[hi * 2 + 1] - c[lo * 2 + 1], l = Math.hypot(x, y); R.push(Math.max(.18, W[i] * (l > .01 ? lean(x / l, y / l) : .8))); }
    blob(c[0], c[1], W[0] * .98, .78); blob(c[m * 2 - 2], c[m * 2 - 1], W[m - 1], .5);
    /* かすれ: かわいた所だけ、穂を細い毛の束に分けて、毛ごとに途切れさせる */
    if (!D.some(d => d)) return sash(P, c, R); const dry = []; { let k = 0; for (let i = 0; i < m; i++) { while (k < n0 - 1 && Math.hypot(src[k * 3 + 3] - c[i * 2], src[k * 3 + 4] - c[i * 2 + 1]) < Math.hypot(src[k * 3] - c[i * 2], src[k * 3 + 1] - c[i * 2 + 1])) k++; dry.push(D[k]); } }
    let i = 0; const seed = (e.ts || 1) % 997; while (i < m) { const d = dry[i] > 0; let j = i; while (j + 1 < m && (dry[j + 1] > 0) === d) j++; const A = Math.max(0, i - 1), B = Math.min(m - 1, j + 1);
      if (!d) sash(P, c.slice(A * 2, B * 2 + 2), R.slice(A, B + 1));
      else { const N = Math.max(5, Math.min(15, Math.round(e.w * .9))); for (let h = 0; h < N; h++) { const u = (h + .5) / N * 2 - 1, step = e.w * (1.2 + 3 * rnd(h, seed)); let pt = [], rr = []; const put = () => { if (pt.length > 3) sash(P, pt, rr); pt = []; rr = []; };
        for (let k = A; k <= B; k++) { const x = c[Math.min(m - 1, k + 1) * 2] - c[Math.max(0, k - 1) * 2], y = c[Math.min(m - 1, k + 1) * 2 + 1] - c[Math.max(0, k - 1) * 2 + 1], l = Math.hypot(x, y) || 1, s = L[k] / step + h * 3.7, f = s - Math.floor(s), no = rnd(h + Math.floor(s) * 17, seed) * (1 - f) + rnd(h + Math.floor(s + 1) * 17, seed) * f, on = no - dry[k] / 9 * (.62 + .22 * Math.abs(u)); if (on < 0 && k > A && k < B) { put(); continue; } pt.push(c[k * 2] - y / l * R[k] * u, c[k * 2 + 1] + x / l * R[k] * u); rr.push(Math.max(.12, R[k] / N * Math.min(1.35, .5 + on * 5))); } put(); } }
      i = j + 1; }
  }
  function strokePath(e) {
    let P = paths.get(e);
    if (P) return P;
    P = new Path2D(); if (e.br) { brushPath(P, e); paths.set(e, P); return P; }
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
    sash(P, c, R); if (!e.sq || m < 2) for (const k of [0, m - 1]) { P.moveTo(c[k * 2] + R[k], c[k * 2 + 1]); P.arc(c[k * 2], c[k * 2 + 1], R[k], 0, Math.PI * 2); P.closePath(); } if (e.ah && total > 4) tipPath(P, c, L, total, e.w);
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
    const x = e.gk ? e.x - w * c : e.x, y = e.gk ? e.y - w * s : e.y; return [x, y, x + w * c, y + w * s, x + w * c - h * s, y + w * s + h * c, x - h * s, y + h * c];
  }
  function box(e) {
    let b = boxes.get(e);
    if (b) return b;
    if (e.t === 's') b = ptsBox(e.p, 3, e.w * 1.4 + 1 + (e.ah ? 8 + e.w * 2.5 : 0));
    else if (e.t === 'h') b = ptsBox(e.q, 2, e.w * (e.s === 'arrow' ? 4 : 1) * (e.st?.lw || 1) + (e.s === 'axes' || e.s === 'graph' ? 30 : 2) + (e.mk ? (e.mk.fs || 16) * 3.4 : 0));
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
  const toks = s => s.match(s.includes('⁄') ? /[!-ɏͰ-Ͽ⁄√−₀-ₙ′±]+(?: ± [!-ɏͰ-Ͽ⁄√₀-ₙ]+)?|[\s\S]/gu : /[\u0021-\u024f]+|[\s\S]/gu); // ⁄ の付いた分数は途中で折り返さない
  const measure = (s, fs, b) => { mc.font = `${b ? 700 : 400} ${fs}px ${FONT}`; return Frac.width(mc, s); };
  const fontOf = e => `${e.b ? 700 : 400} ${e.fs}px ${fam(e.ff)[2]}`;
  /* 文中の [[言葉]] は穴うめ。言葉ごとに位置を覚えて、テープを重ねて描く */
  function layoutGaps(e) {
    const seg = e.s.split(/\[\[([\s\S]*?)\]\]/); if (seg.length < 3) return null;
    const pad = e.fs * .2, runs = [], lines = ['']; let x = 0, n = -1;
    const nl = () => { lines.push(''); x = 0; }, put = (t, w, g) => { const l = lines.length - 1, o = runs[runs.length - 1]; lines[l] += t; if (o && o.l === l && o.g === g && o.x + o.w === x) { o.s += t; o.w += w; } else runs.push({ l, g, x, w, s: t }); x += w; };
    seg.forEach((str, i) => {
      const gap = i % 2; if (gap) n++; mc.font = fontOf(gap ? { ...e, b: true } : e); if (gap && x) x += pad;
      str.split('\n').forEach((para, k) => { if (k) nl(); for (const tok of toks(para) || []) for (const t of Frac.width(mc, tok) > e.w && !tok.includes('⁄') ? tok : [tok]) { const w = Frac.width(mc, t); if (x + w > e.w && x && !(NOHEAD.test(t) && x <= e.w + 1)) nl(); put(t, w, gap ? n : -1); } }); if (gap) x += pad;
    });
    return { lines, runs, gaps: n + 1, w: e.w, h: lines.length * lhOf(e) };
  }
  const NOHEAD = /^[、。，．・：；？！）」』】〕〉》”’ー〜…ぁぃぅぇぉっゃゅょァィゥェォッャュョ]$/; // 行の頭に置かない文字。前の行の終わりにはみ出させる
  /* 用紙に合わせた文字: e.lh は行の高さ、e.bl は行の上端から字の足元まで。e.gk は原稿用紙で、x, y が最初のマスの右上になる */
  const lhOf = e => e.lh || e.fs * 1.5, baseGap = new Map(), rowY = (e, l) => { // 行の中で字の真ん中を置く高さ
    if (!e.lh || e.bl == null) return (l + .5) * lhOf(e); const k = (e.ff || '') + (e.b ? 'b' : ''); let v = baseGap.get(k); if (v == null) { mc.save(); mc.font = fontOf({ ...e, fs: 100 }); mc.textBaseline = 'middle'; v = mc.measureText('H').actualBoundingBoxDescent / 100; mc.restore(); if (!fam(e.ff)[3] || css.get(e.ff)?.ok) baseGap.set(k, v); } return l * e.lh + e.bl - v * e.fs;
  };
  const VROT = /[ー〜～…‥―「」『』（）()〔〕【】［］〈〉《》:：;；=＝→←—\-]/, VUP = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/;
  function layoutCells(e) { // 原稿用紙: 1 マスに 1 字。句読点は行の頭に置かず、前のマスに入れる
    const { s: S, p, n } = e.gk, cells = []; let col = 0, row = e.gk.r || 0, g = -1, N = 0, last = null, i = 0;
    for (const t of e.s.split(/(\[\[|\]\])/)) {
      if (t === '[[') { g = N++; i += 2; continue; } if (t === ']]') { g = -1; i += 2; continue; }
      for (const c of t) { const at = i; i += c.length; if (c === '\n') { col++; row = 0; last = null; continue; } if (row >= n) { col++; row = 0; if (/[、。，．」』）]/.test(c) && last) { cells.push({ c, col: col - 1, row: n - 1, g, i: at, tail: 1 }); last = null; continue; } } cells.push(last = { c, col, row, g, i: at }); row++; }
    }
    return { cells, end: row >= n ? [col + 1, 0] : [col, row], cols: col + 1, gaps: N, lines: [], w: (col + 1) * p - (p - S), h: n * S };
  }
  function drawCells(c, e, paper) {
    const { s: S, p } = e.gk, L = layoutText(e), dark = isDark(paper), base = c.font, bold = fontOf({ ...e, b: true }), col = c.fillStyle, tape = e.tc || (dark ? '#7cc9b0' : '#f29bb0'); c.textAlign = 'center';
    for (const q of L.cells) {
      const x = -q.col * p - S / 2, y = (q.row + .5) * S, hid = q.g >= 0 && !e.op?.includes(q.g); if (hid) { c.fillStyle = tape; c.fillRect(x - S / 2, y - S / 2, S, S); continue; } if (/\s/.test(q.c)) continue; c.font = q.g >= 0 ? bold : base; c.fillStyle = q.g >= 0 ? (dark ? '#ffe45c' : '#d92b2b') : col;
      if (VROT.test(q.c)) { c.save(); c.translate(x, y); c.rotate(Math.PI / 2); c.fillText(q.c, 0, 0); c.restore(); } else { const m = /[、。，．]/.test(q.c) ? .56 : VUP.test(q.c) ? .1 : 0; c.fillText(q.c, x + e.fs * m, y - e.fs * m + (q.tail ? S * .3 : 0)); }
    }
  }
  /* 用紙の線やマスの並び。文字を打つときに、ここに合わせる */
  function ruling(bg, W, H, x, y) {
    const row = (y0, st, fs, bl, x0, x1, y1) => { const n = Math.max(0, Math.min(Math.floor((y1 - y0) / st) - 1, Math.floor((y - y0) / st))); return { x0, x1, y: y0 + n * st, lh: st, fs, bl }; };
    if (bg.t === 'line') return y < 50 ? null : row(56, 34, 23, 28, 44, W - 42, H - 30);
    if (bg.t === 'cornell') { const X = Math.round(W * .28), y1 = H - Math.round(H * .17); if (y < 90) return null; if (y > y1) return row(y1 + 6, 34, 22, 27, 40, W - 34, H); return x < X ? row(90, 34, 20, 28, 14, X - 8, y1) : row(90, 34, 23, 28, X + 18, W - 36, y1); }
    if (bg.t === 'english') return y < 62 ? null : row(72, 78, 33, 40, 44, W - 42, H - 22);
    if (bg.t === 'music') return y < 70 ? null : row(120, 96, 19, 29, 48, W - 46, H + 10);
    if (bg.t === 'grid' || bg.t === 'dot') { const o = 18, l = (W % 30) / 2; return { ...row(o, 30, 21, 24, l + 4, W - 8, H), sx: [l + 4, 30] }; }
    if (bg.t === 'genko') { const { s, gap, n, m, x0, y0 } = genko(W, H), i = Math.max(0, Math.min(n - 1, Math.floor((x - x0 + gap / 2) / (s + gap)))), k = Math.max(0, Math.min(m - 1, Math.floor((y - y0) / s))); return { gk: { s, p: s + gap, n: m, r: k }, fs: s * .76, x: x0 + i * (s + gap) + s, y: y0 }; }
    return null;
  }
  const genko = (W, H) => { const s = Math.min((W - 80) / 11.6, (H - 80) / 20), gap = s * .16, n = Math.floor((W - 80 + gap) / (s + gap)), m = Math.floor((H - 80) / s); return { s, gap, n, m, x0: (W - n * (s + gap) + gap) / 2, y0: (H - m * s) / 2 }; };
  const gaps = e => e.t === 't' && e.s.includes('[[') ? layoutText(e).gaps || 0 : 0;
  function gapAt(e, x, y) { // その場所にある穴の番号。なければ -1
    if (!gaps(e)) return -1; const c = Math.cos(e.r || 0), s = Math.sin(e.r || 0), u = (x - e.x) * c + (y - e.y) * s, v = (y - e.y) * c - (x - e.x) * s; if (e.gk) { const { s: S, p } = e.gk; return layoutText(e).cells.find(q => q.g >= 0 && u < -q.col * p && u > -q.col * p - S && v > q.row * S && v < (q.row + 1) * S)?.g ?? -1; } const l = Math.floor(v / lhOf(e)), d = e.fs * .2; return layoutText(e).runs.find(r => r.g >= 0 && r.l === l && u > r.x - d && u < r.x + r.w + d)?.g ?? -1;
  }
  const plainText = s => s.replace(/\[\[|\]\]/g, '');
  function layoutText(e) {
    let r = lay.get(e);
    if (r) return r;
    if (e.gk) { r = layoutCells(e); lay.set(e, r); return r; }
    if (e.s.includes('[[') && (r = layoutGaps(e))) { lay.set(e, r); return r; }
    if (e.nw) { r = { lines: e.s.split('\n'), w: e.w, h: e.s.split('\n').length * lhOf(e) }; lay.set(e, r); return r; } // 計算の答えは折り返さない
    mc.font = fontOf(e);
    const lines = [];
    for (const para of e.s.split('\n')) {
      let cur = '', cw = 0;
      for (const tok of toks(para) || ['']) {
        const w = Frac.width(mc, tok);
        if (cw + w > e.w && cur && !(NOHEAD.test(tok) && cw <= e.w + 1)) {
          lines.push(cur); cur = ''; cw = 0;
        }
        if (w > e.w && tok.length > 1 && !tok.includes('⁄')) { for (const ch of tok) { const k = mc.measureText(ch).width; if (cw + k > e.w && cur) { lines.push(cur); cur = ''; cw = 0; } cur += ch; cw += k; } }
        else { cur += tok; cw += w; }
      }
      lines.push(cur);
    }
    r = { lines, w: e.w, h: lines.length * lhOf(e) };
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
      const { s, gap, n, m, x0, y0 } = genko(W, H);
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
    if (e.s === 'graph') return c.setLineDash([]), e.dim === 3 ? Graph.draw3(c, e, paper) : Graph.draw2(c, e, paper);
    if (e.s === 'axes') return Graph.draw2(c, { ...e, g: { x0: -5, x1: 5, y0: -5, y1: 5, num: false, col: e.c, lw: e.w } }, paper); // 以前の座標軸
    if (e.s === 'solid') return c.setLineDash([]), Graph.drawSolid(c, e, paper), Shape.marks(c, e, col, paper);
    if (e.s === 'mat') return c.setLineDash([]), Mat.draw(c, e, paper);
    if (e.s === 'curve') return c.setLineDash([]), Graph.line(c, q, e.w, col, e.d);
    c.beginPath();
    if (e.s === 'ellipse') {
      const m = at(q, .5, .5), ux = (q[2] - q[0]) / 2, uy = (q[3] - q[1]) / 2, vx = (q[6] - q[0]) / 2, vy = (q[7] - q[1]) / 2;
      for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a); c.lineTo(m[0] + ux * C + vx * S, m[1] + uy * C + vy * S); }
      c.closePath();
    } else { c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); if (e.s !== 'line' && e.s !== 'path') c.closePath(); }
    if (e.fl) { c.globalAlpha = e.fa ?? .18; if (e.fc) c.fillStyle = resolve(e.fc, paper); c.fill(); c.globalAlpha = 1; c.fillStyle = col; }
    c.stroke(); c.setLineDash([]); if (e.mk) Shape.marks(c, e, col, paper);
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
      if (e.gk) drawCells(c, e, paper); else if (L.runs) {
        const dark = isDark(paper), d = e.fs * .16, bold = fontOf({ ...e, b: true }), base = c.font, col = c.fillStyle, tape = e.tc || (dark ? '#7cc9b0' : '#f29bb0');
        for (const r of L.runs) {
          const y = rowY(e, r.l); if (r.g < 0) { c.font = base; c.fillStyle = col; Frac.draw(c, r.s, r.x, y); continue; }
          const x0 = r.x - d, w = r.w + d * 2, h = e.fs * 1.36, y0 = y - h / 2;
          if (e.op?.includes(r.g)) { c.font = bold; c.fillStyle = dark ? '#ffe45c' : '#d92b2b'; Frac.draw(c, r.s, r.x, y); c.strokeStyle = tape; c.lineWidth = 1.2; c.setLineDash([5, 4]); c.strokeRect(x0, y0, w, h); c.setLineDash([]); }
          else { c.save(); c.fillStyle = tape; c.beginPath(); c.rect(x0, y0, w, h); c.fill(); c.clip(); c.strokeStyle = '#ffffff59'; c.lineWidth = 5; c.beginPath(); for (let x = -h; x < w + h; x += 15) { c.moveTo(x0 + x, y0 + h); c.lineTo(x0 + x + h, y0); } c.stroke(); c.restore(); }
        }
      } else L.lines.forEach((s, i) => Frac.draw(c, s, 0, rowY(e, i)));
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
    else { [n.x, n.y] = ap(m, e.x, e.y); n.w = e.w * s; n.fs = e.fs * s; if (e.lh) { n.lh = e.lh * s; if (e.bl != null) n.bl = e.bl * s; } if (e.gk) n.gk = { ...e.gk, s: e.gk.s * s, p: e.gk.p * s }; n.r = (e.r || 0) + Math.atan2(m[1], m[0]); }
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
    return dens(e.q, !(e.t === 'p' || ['line', 'arrow', 'path', 'curve'].includes(e.s)));
  }
  const cross = (a, b, c, d, p, q, r, s) => { const o = (x, y, u, v, m, n) => (u - x) * (n - y) - (v - y) * (m - x); return o(a, b, c, d, p, q) * o(a, b, c, d, r, s) <= 0 && o(p, q, r, s, a, b) * o(p, q, r, s, c, d) <= 0; };
  /* 囲いに少しでもかかっていれば選ぶ。線は線の上、面のある物(図、画像、文字)は面で判定する。ページを広くおおう物は、囲いがその中に収まるときは選ばない */
  function lassoed(e, q) {
    const n = q.length, B = box(e), Q = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n; i += 2) { Q[0] = Math.min(Q[0], q[i]); Q[1] = Math.min(Q[1], q[i + 1]); Q[2] = Math.max(Q[2], q[i]); Q[3] = Math.max(Q[3], q[i + 1]); }
    if (!hit(B, Q)) return false; const face = e.t === 'i' || e.t === 't' || ['graph', 'axes', 'mat', 'solid'].includes(e.s) || !!e.fl, s = e.s === 'ellipse' ? ellipsePts(e.q) : samples(e), shut = e.t !== 's' && !(e.t === 'p' || ['line', 'arrow', 'path', 'curve'].includes(e.s)), m = s.length;
    for (let k = 0; k < m; k += 2) if (inPoly(s[k], s[k + 1], q)) return true;
    for (let k = shut ? 0 : 2; k < m; k += 2) { const j = k ? k - 2 : m - 2, x0 = Math.min(s[j], s[k]), x1 = Math.max(s[j], s[k]), y0 = Math.min(s[j + 1], s[k + 1]), y1 = Math.max(s[j + 1], s[k + 1]); if (x1 < Q[0] || x0 > Q[2] || y1 < Q[1] || y0 > Q[3]) continue; for (let i = 0; i < n; i += 2) { const l = i ? i - 2 : n - 2; if (cross(s[j], s[j + 1], s[k], s[k + 1], q[l], q[l + 1], q[i], q[i + 1])) return true; } }
    return face && 'in';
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
    if (['graph', 'axes', 'mat'].includes(e.s)) return inPoly(x, y, e.q);
    if (e.s === 'solid') { const s = Graph.solid(e); for (const L of [...s.vis, ...s.hid]) for (let i = 1; i < L.length; i++) if (segD(x, y, ...at(e.q, ...L[i - 1]), ...at(e.q, ...L[i])) < r + e.w / 2) return true; return !!e.fl && inPoly(x, y, e.q); }
    const s = e.s === 'ellipse' ? ellipsePts(e.q) : dens(e.q, !['line', 'arrow', 'path', 'curve'].includes(e.s));
    for (let i = 2; i < s.length; i += 2) if (segD(x, y, s[i - 2], s[i - 1], s[i], s[i + 1]) < r + e.w / 2) return true;
    return !!e.fl && inPoly(x, y, s);
  }
  function ellipsePts(q) { const o = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI, p = at(q, .5 + Math.cos(a) / 2, .5 + Math.sin(a) / 2); o.push(...p); } return o; }
  function cut(e, x, y, r) { // 部分消しゴム: 残った断片の配列(変化なしなら null)
    if (!touches(e, x, y, r)) return null;
    const p = e.p, d = [p[0], p[1], p[2]];
    for (let i = 3; i < p.length; i += 3) {
      const n = Math.max(1, Math.ceil(Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2]) / 2.5));
      for (let k = 1; k <= n; k++) d.push(p[i - 3] + (p[i] - p[i - 3]) * k / n, p[i - 2] + (p[i + 1] - p[i - 2]) * k / n, e.br ? p[k * 2 < n ? i - 1 : i + 2] : p[i - 1] + (p[i + 2] - p[i - 1]) * k / n);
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
  /* 開いた曲線: 1〜6 次の多項式、横向きの放物線、円弧に当てはめる */
  function polyfit(x, y, n) {
    const m = n + 1, A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
    for (let i = 0; i < x.length; i++) { const t = [1]; for (let k = 1; k <= n; k++) t.push(t[k - 1] * x[i]); for (let r = 0; r < m; r++) { for (let c = 0; c < m; c++) A[r][c] += t[r] * t[c]; A[r][m] += t[r] * y[i]; } }
    for (let i = 0; i < m; i++) { let b = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[b][i])) b = r; [A[i], A[b]] = [A[b], A[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = 0; r < m; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= m; c++) A[r][c] -= f * A[i][c]; } }
    const a = A.map((r, i) => r[m] / r[i]); return t => { let v = 0; for (let k = n; k >= 0; k--) v = v * t + a[k]; return v; };
  }
  function even(p, n) { // 同じ間隔の点に直す
    const L = [0]; for (let i = 2; i < p.length; i += 2) L.push(L[L.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); const T = L[L.length - 1], o = []; let j = 0;
    for (let i = 0; i <= n; i++) { const d = T * i / n; while (j < L.length - 2 && L[j + 1] < d) j++; const t = (d - L[j]) / (L[j + 1] - L[j] || 1); o.push(p[j * 2] + (p[j * 2 + 2] - p[j * 2]) * t, p[j * 2 + 1] + (p[j * 2 + 3] - p[j * 2 + 1]) * t); } return o;
  }
  function fitCurve(p, dg) {
    const q = even(p, 90), X = [], Y = []; for (let i = 0; i < q.length; i += 2) { X.push(q[i]); Y.push(q[i + 1]); } let best = null;
    const mono = a => { const s = Math.sign(a[a.length - 1] - a[0]); let b = 0, m = a[0]; for (const v of a) { m = s > 0 ? Math.max(m, v) : Math.min(m, v); b = Math.max(b, s * (m - v)); } return b < dg * .03; };
    const tryFit = (u, v, max, flip) => { const a = Math.min(u[0], u[90]), b = Math.max(u[0], u[90]); if (b - a < dg * .15) return; const x = u.map(t => (t - a) / (b - a) * 2 - 1);
      for (let n = 2; n <= max; n++) { const f = polyfit(x, v, n); if (!f) break; let e = 0; for (let i = 0; i < x.length; i++) { const d = 1e-3, k = (f(x[i] + d) - f(x[i] - d)) / (2 * d) * 2 / (b - a); e += ((f(x[i]) - v[i]) ** 2) / (1 + k * k); } e = Math.sqrt(e / x.length) / dg; const sc = e + (n - 2) * .0035; if (!best || sc < best.sc) { const o = []; for (let i = 0; i <= 80; i++) { const t = -1 + i / 40, U = a + (t + 1) / 2 * (b - a); flip ? o.push(f(t), U) : o.push(U, f(t)); } best = { sc, e, q: o, n }; } if (e < .006) break; } };
    if (mono(X)) tryFit(X, Y, 6, false); if (mono(Y)) tryFit(Y, X, 2, true);
    let sx = 0, sy = 0, a = 0, b = 0, c = 0, d = 0, g = 0; const N = X.length; X.forEach((x, i) => { sx += x / N; sy += Y[i] / N; }); X.forEach((x, i) => { const u = x - sx, v = Y[i] - sy, z = u * u + v * v; a += u * u; b += u * v; c += v * v; d += u * z / 2; g += v * z / 2; }); // 円弧
    const D = a * c - b * b; if (Math.abs(D) > 1e-6) { const u = (d * c - g * b) / D, v = (a * g - b * d) / D, r = Math.sqrt(u * u + v * v + (a + c) / N); let e = 0; X.forEach((x, i) => { e += (Math.hypot(x - sx - u, Y[i] - sy - v) - r) ** 2; }); e = Math.sqrt(e / N) / dg; if (r < dg * 1.4 && e < .02 && (!best || e < best.sc)) { let t = Math.atan2(Y[0] - sy - v, X[0] - sx - u); const o = []; let T = 0, w = t; X.forEach((x, i) => { let k = Math.atan2(Y[i] - sy - v, x - sx - u); while (k - w > Math.PI) k -= Math.PI * 2; while (k - w < -Math.PI) k += Math.PI * 2; w = k; }); T = w - t; for (let i = 0; i <= 60; i++) o.push(sx + u + r * Math.cos(t + T * i / 60), sy + v + r * Math.sin(t + T * i / 60)); best = { e, sc: e, q: o }; } }
    return best;
  }
  function regular(p, cx, cy, star) { // 正多角形・星に一番近い形
    const q = even(p, 144).slice(0, -2), M = q.length / 2; let ax = 0, ay = 0, ar = 0; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const k = q[j] * q[i + 1] - q[i] * q[j + 1]; ar += k; ax += (q[j] + q[i]) * k; ay += (q[j + 1] + q[i + 1]) * k; } if (Math.abs(ar) < 1) return null; ax /= 3 * ar; ay /= 3 * ar;
    const T = [], R = []; for (let i = 0; i < q.length; i += 2) { T.push(Math.atan2(q[i + 1] - ay, q[i] - ax)); R.push(Math.hypot(q[i] - ax, q[i + 1] - ay)); } const mean = R.reduce((a, b) => a + b) / M; let best = null;
    const test = (n, kind, f) => { const w = Math.PI * 2 / n; for (let s = 0; s < 36; s++) { const off = w * s / 36; let r = 0, k = 0; const F = T.map(t => { let a = (t - off) % w; if (a < 0) a += w; return f(a, w); }); F.forEach((v, i) => { r += v * R[i]; k += v * v; }); r /= k; let e = 0; F.forEach((v, i) => { e += (v * r - R[i]) ** 2; }); e = Math.sqrt(e / M) / mean; if (!best || e < best.e) best = { e, n, r, off, kind }; } };
    for (let n = 3; n <= 8; n++) test(n, 'poly', (a, w) => Math.cos(w / 2) / Math.cos(a - w / 2)); let circ = 0; R.forEach(r => { circ += (r - mean) ** 2; });
    if (star) { const k = .382, w = Math.PI / 5, sx = Math.cos(w) * k - 1, sy = Math.sin(w) * k; test(5, 'star', (a, W) => { const b = Math.min(a, W - a); return sy / (sy * Math.cos(b) - sx * Math.sin(b)); }); }
    best.circ = Math.sqrt(circ / M) / mean; best.x = ax; best.y = ay; return best;
  }
  function regPts(g) { let off = g.off; const w = Math.PI * 2 / g.n; for (const base of [-Math.PI / 2, Math.PI / 2, 0]) for (const h of g.n === 4 ? [0, w / 2] : [0]) { let d = (off - base - h) % w; if (d > w / 2) d -= w; if (d < -w / 2) d += w; if (Math.abs(d) < .13) { off = base + h; break; } } const o = []; for (let i = 0; i < g.n; i++) { o.push(g.x + g.r * Math.cos(off + w * i), g.y + g.r * Math.sin(off + w * i)); if (g.kind === 'star') o.push(g.x + g.r * .382 * Math.cos(off + w * (i + .5)), g.y + g.r * .382 * Math.sin(off + w * (i + .5))); } return o; }
  function recognize(p3) {
    const p = []; for (let i = 0; i < p3.length; i += 3) p.push(p3[i], p3[i + 1]);
    const n = p.length / 2, b = ptsBox(p, 2, 0), w = b[2] - b[0], h = b[3] - b[1], dg = Math.hypot(w, h);
    if (n < 6 || dg < 24) return null;
    let len = 0; for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    const L = p.length, gap = Math.hypot(p[0] - p[L - 2], p[1] - p[L - 1]);
    if (gap > len * .22) {
      let dev = 0; for (let i = 0; i < L; i += 2) dev = Math.max(dev, segD(p[i], p[i + 1], p[0], p[1], p[L - 2], p[L - 1]));
      if (dev < gap * .09) return { s: 'line', q: snapLine(p[0], p[1], p[L - 2], p[L - 1]) };
      const r = rdp(p, dg * .045), f = fitCurve(p, dg); let pe = 0;
      if (r.length <= 12) { const e = even(p, 90); for (let i = 0; i < e.length; i += 2) { let d = 1e9; for (let k = 2; k < r.length; k += 2) d = Math.min(d, segD(e[i], e[i + 1], r[k - 2], r[k - 1], r[k], r[k + 1])); pe += d * d / 91; } pe = Math.sqrt(pe) / dg; } else pe = 1;
      if (f && f.sc < .03 && f.sc < pe * 1.15) return { s: 'curve', q: f.q };
      return r.length <= 12 && r.length >= 6 && pe < .02 ? { s: 'path', q: r } : f && f.e < .03 ? { s: 'curve', q: f.q } : null;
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
    { let tw = 0; const e = even(p, 72); for (let i = 4; i < e.length; i += 2) { let d = Math.atan2(e[i + 1] - e[i - 1], e[i] - e[i - 2]) - Math.atan2(e[i - 1] - e[i - 3], e[i - 2] - e[i - 4]); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; tw += d; }
      const s = rdp(ro, dg * .1).slice(0, -2); if (Math.abs(tw) > 9.8 && Math.abs(tw) < 14.5 && s.length === 10) { let sx = 0, sy = 0; for (let i = 0; i < 10; i += 2) { sx += s[i] / 5; sy += s[i + 1] / 5; } let R = 0; for (let i = 0; i < 10; i += 2) R += Math.hypot(s[i] - sx, s[i + 1] - sy) / 5; const g = regPts({ kind: 'poly', n: 5, x: sx, y: sy, r: R, off: Math.atan2(s[1] - sy, s[0] - sx) }); return { s: 'poly', q: [0, 2, 4, 1, 3].flatMap(i => [g[i * 2], g[i * 2 + 1]]) }; } } // 一筆書きの星
    const g = regular(p, cx, cy, true); if (g && (g.kind === 'star' ? g.e < .13 && g.circ > .16 : g.n >= 5 ? g.e < .052 && g.e < g.circ * .74 && err > .022 : g.n === 3 ? g.e < .075 && g.circ > .12 : g.e < .06 && g.circ > .08 && Math.abs(((g.off % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4) > .13)) { const q = regPts(g); return { s: g.n === 3 ? 'tri' : 'poly', q }; }
    if (r.length === 6 && err > .1) { // 直角に近い角は直角にする
      for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3, V = n => [r[n * 2] - r[i * 2], r[n * 2 + 1] - r[i * 2 + 1]], a = V(j), b2 = V(k), t = Math.atan2(a[0] * b2[1] - a[1] * b2[0], a[0] * b2[0] + a[1] * b2[1]); if (Math.abs(Math.abs(t) - Math.PI / 2) < .1) { const l1 = Math.hypot(...a), l2 = Math.hypot(...b2); let u = Math.atan2(a[1], a[0]); const sn = Math.round(u / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(u - sn) < .12) u = sn; const w2 = u + Math.sign(t) * Math.PI / 2; r = [r[i * 2], r[i * 2 + 1], r[i * 2] + l1 * Math.cos(u), r[i * 2 + 1] + l1 * Math.sin(u), r[i * 2] + l2 * Math.cos(w2), r[i * 2 + 1] + l2 * Math.sin(w2)]; break; } }
      return { s: 'tri', q: r }; }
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
  return { FONTS, fam, fontCss, fontReady, ruling, genko, lhOf, rowY, fontOf, ribbon, set onFont(f) { onFont = f; }, PAPER, INK, FONT, TEMPLATES, isDark, uid, resolve, packEl, unpackEl, box, boxAll, hit, join, layoutText, gaps, gapAt, plainText, measure, drawPaper, drawEl, drawEls, layer, xform, ap, segD, inPoly, samples, lassoed, touches, cut, recognize, snapLine, imgQuad, textQuad };
})();
