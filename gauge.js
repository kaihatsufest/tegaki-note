/* gauge.js: ページの上に置いて使う定規・分度器・コンパス。
   大きさはページの cm に合う。座標はページの px で持ち、画面には SVG の変形で映す。 */
const Gauge = (() => {
  const CM = Shape.CM, H = 62, NS = 'http://www.w3.org/2000/svg', rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, norm = a => ((a % 360) + 360) % 360, f1 = v => v.toFixed(1);
  const layer = h('div', { id: 'gauge' }), tag = h('div', { className: 'gtag', hidden: true }), stage = $('#stage'), list = [], held = new Map();
  stage.insertBefore(layer, $('#chip')); layer.append(tag);
  const text = (s, x, y, fs, x2 = '') => `<text x="${x}" y="${y}" font-size="${fs}" text-anchor="middle" dominant-baseline="central" ${x2}>${s}</text>`;
  let U = 1; const size = z => Math.round(Math.max(1, Math.min(2.2, .9 / z)) * 10) / 10; // 縮小して見ているときも、つまみは指で押せる大きさにする
  const button = (id, x, y, w, s, cls = '') => `<g class="gb ${cls}" data-b="${id}" transform="translate(${x} ${y}) scale(${Math.min(U, 1.3)})" role="button" aria-label="${s}"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="15"/>${text(s, 0, 0, 14)}</g>`;
  const grip = (id, x, y, s) => `<g class="gh" data-p="${id}" transform="translate(${x} ${y}) scale(${U})"><circle r="24" fill="transparent"/><circle r="14" class="k"/>${text(s, 0, 0, 15)}</g>`;

  /* ---- それぞれの絵。原点は 0 の目盛り、分度器の中心、コンパスの針 ---- */
  const TRI = g => { const a = g.L * CM, b = g.k === 'tri45' ? a : a / Math.sqrt(3), s = g.fl ? -1 : 1; return [[0, 0], [s * a, 0], [0, -b]]; }, isTri = g => g.k[0] === 't';
  /* 三角定規の 3 つのふち。[始まり, 向き, 外向き, 長さ] */
  const edges = g => { const P = TRI(g), cx = (P[1][0] + P[2][0]) / 3, cy = (P[1][1] + P[2][1]) / 3; return P.map((p, i) => { const q = P[(i + 1) % 3], L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-u[1], u[0]], k = (cx - p[0]) * n[0] + (cy - p[1]) * n[1] > 0 ? -1 : 1; return [p, u, [n[0] * k, n[1] * k], L]; }); };
  const drawTri = g => {
    const P = TRI(g), s = g.fl ? -1 : 1, a = g.L * CM, b = -P[2][1], X = v => s * v; let d = '', n = ''; for (let i = 0; i <= g.L * 10 + .01; i++) { const x = i * CM / 10, room = b * (1 - x / a), l = Math.min(i % 10 ? i % 5 ? 6 : 9 : 13, room); d += `M${X(x).toFixed(2)} 0V${(-l).toFixed(2)}`; if (i % 10 === 0 && i && room > 32) n += text(i / 10, X(x), -21, 11); }
    for (let i = 1; i * CM / 10 <= b; i++) { const y = i * CM / 10, l = Math.min(i % 10 ? i % 5 ? 6 : 9 : 13, a * (1 - y / b)); d += `M0 ${(-y).toFixed(2)}H${X(l).toFixed(2)}`; }
    const hole = `M${X(a * .2)} ${-b * .24}L${X(a * .52)} ${-b * .24}L${X(a * .2)} ${-b * .56}Z`;
    return `<path class="gf" fill-rule="evenodd" d="M${P.map(p => p.join(' ')).join('L')}Z${hole}"/><path class="gl" d="${d}M${X(16)} 0V-16H0"/>${n}${button('ang', X(a * .2), -b * .24 + 17, 60, f1(-(g.a > 180 ? g.a - 360 : g.a)) + '°')}${button('flip', X(a * .2 + 68), -b * .24 + 17, 64, '裏返す')}${button('x', X(a * .1), -b * .66, 32, '×')}${grip('rot', X(a + 26 * U), -8, '⟳')}`;
  };
  const DRAW = {
    tri45: drawTri, tri30: drawTri,
    ruler(g) {
      const W = g.L * CM; let d = '', n = ''; for (let i = 0; i <= g.L * 10 + .01; i++) { const x = (i * CM / 10).toFixed(2); d += `M${x} 0V${i % 10 ? i % 5 ? 7 : 11 : 15}`; if (i % 10 === 0) n += text(i / 10, x, 24, 12); }
      return `<path class="gf" d="M-12 0H${W + 12}V${H}H-12Z"/><path class="gl" d="${d}"/>${n}${button('ang', 34, 45, 62, f1(-(g.a > 180 ? g.a - 360 : g.a)) + '°')}${W > 240 ? button('len', 112, 45, 78, '長さ ' + g.L) : ''}${button('x', W - 18, 45, 34, '×')}${grip('rot', W + 14 + 24 * U, H / 2, '⟳')}`;
    },
    protr(g) {
      const R = g.R, P = (a, r) => [r * Math.cos(rad(a)), -r * Math.sin(rad(a))].map(v => v.toFixed(2)); let d = '', n = ''; for (let i = 0; i <= 180; i++) { d += `M${P(i, R)}L${P(i, R - (i % 10 ? i % 5 ? 7 : 11 : 17))}`; if (i % 10 === 0) { const [x, y] = P(i, R - 27), [u, v] = P(i, R - 44); n += text(i, x, y, 11, `transform="rotate(${90 - i} ${x} ${y})"`) + (R > 150 ? text(180 - i, u, v, 9, `class="gr" transform="rotate(${90 - i} ${u} ${v})"`) : ''); } }
      const t = g.th, A = P(t, R + 14 + 16 * U), r = 34, B = P(t, r); return `<path class="gf" d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0V44H${-R}Z"/><path class="gl" d="${d}M${-R} 0H${R}M0 -9V9"/>${n}<path class="ga" d="M${r} 0A${r} ${r} 0 0 0 ${B}"/><path class="gm" d="M0 0L${P(t, R + 14)}"/>${button('th', 0, -Math.min(70, R * .42), 66, f1(t) + '°', 'big')}${button('put', -46, 24, 86, '角をかく')}${button('ang', 34, 24, 60, 'かたむき')}${button('x', R - 22, 24, 34, '×')}${grip('arm', ...A, '●')}${grip('rot', -R - 26 * U, 22, '⟳')}${grip('size', R + 26 * U, 22, '↔')}`;
    },
    comp(g) {
      const r = g.R, c = Math.cos(rad(g.a)), s = Math.sin(rad(g.a)), X = r * c, Y = r * s, W = r + 46 * U; return `<circle class="gc" r="${r}"/><path class="gm2" d="M0 0L${X} ${Y}"/><path class="gt" d="M${X} ${Y}L${W * c} ${W * s}"/><g class="gh" data-p="move" transform="scale(${U})"><circle r="26" fill="transparent"/><circle r="15" class="k2"/><circle r="3" class="dot"/></g><g class="gh" data-p="pen" transform="translate(${X} ${Y}) scale(${U})"><circle r="22" fill="transparent"/><circle r="13" class="k3"/>${text('✎', 0, 0, 15, 'class="w"')}</g>${grip('wide', W * c, W * s, '↔')}<g transform="translate(0 ${s > .5 && r < 120 ? -52 * U : 46 * U}) scale(${U / Math.min(U, 1.3)})">${button('len', -62, 0, 92, '半径 ' + Shape.show(r / CM) + 'cm')}${button('put', 26, 0, 70, '円をかく')}${button('x', 84, 0, 34, '×')}</g>`;
    }
  };
  const NAME = { ruler: '定規', protr: '分度器', comp: 'コンパス', tri45: '三角定規(45°)', tri30: '三角定規(30°・60°)' };
  const paint = g => { g.in.innerHTML = DRAW[g.k](g); };
  function place() { // カメラが動いたら置き直す
    const z = Ed.cam.z; if (list.length && size(z) !== U) { U = size(z); list.forEach(paint); } for (const g of list) { if (Ed.present || g.i >= Ed.P.length) { const i = Ed.page; if (g.i !== i) { g.i = i; const p = Ed.P[i]; g.x = Math.min(g.x, p.w * .8); g.y = Math.min(g.y, p.h * .8); } } const [x, y] = Ed.toScr(g.i, g.x, g.y); g.in.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(4)}) rotate(${g.k === 'comp' ? 0 : g.a.toFixed(2)})`); }
  }
  function show(k) {
    const old = list.find(g => g.k === k); if (old) { close(old); return; }
    const i = Ed.page, p = Ed.P[i], [w, hh] = Ed.size, [cx, cy] = Ed.toPage(i, w / 2, hh / 2), x = Math.max(40, Math.min(p.w - 40, cx)), y = Math.max(40, Math.min(p.h - 40, cy)), room = Math.min(p.w, w / Ed.cam.z), svg = document.createElementNS(NS, 'svg'), g = { k, i, a: 0, L: k === 'tri45' ? Math.max(6, Math.min(9, Math.floor((room - 110) / CM))) : k === 'tri30' ? Math.max(8, Math.min(13, Math.floor((room - 110) / CM))) : Math.max(5, Math.min(15, Math.floor((room - 110) / CM))), R: k === 'comp' ? CM * 3 : Math.min(6 * CM, (room - 130) / 2), th: 60, x, y, el: svg, in: document.createElementNS(NS, 'g') };
    if (k === 'ruler') g.x = Math.max(24, x - g.L * CM / 2); if (isTri(g)) { g.x = Math.max(30, x - g.L * CM / 2); g.y = Math.min(p.h - 40, y + g.L * CM / 4); } if (k === 'protr') g.y = Math.min(p.h - 60, y + g.R / 2); if (k === 'comp') g.a = -30;
    svg.setAttribute('class', 'gauge ' + k); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', NAME[k]); svg.append(g.in); svg.g = g; layer.insertBefore(svg, tag); list.push(g); U = size(Ed.cam.z); paint(g); place(); if (k !== 'comp' && !['pen', 'hl'].includes(Ed.S.tool)) Ed.setTool('pen');
    toast({ ruler: '定規のふちに沿ってペンで引くと、まっすぐな線になります', protr: '赤い針の先を動かすと、角度を測れます', comp: '✎ を引っぱって回すと、円や弧がかけます' }[k] || 'ふちに沿ってペンで引けます。定規やもう 1 枚の三角定規に近づけると、ぴったり合います');
  }
  function close(g) { g.el.remove(); list.splice(list.indexOf(g), 1); for (const [id, a] of held) if (a.g === g) held.delete(id); }
  const clear = () => { [...list].forEach(close); tag.hidden = true; };
  const loc = (g, px, py) => { const a = g.k === 'comp' ? 0 : rad(g.a), x = px - g.x, y = py - g.y; return [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)]; };

  /* ---- 定規に沿わせる。近いふちがあれば、線の始まりと向きを返す ---- */
  function rail(i, px, py, w) {
    for (const g of list) if (g.k === 'ruler' && g.i === i) { const [x, y] = loc(g, px, py), z = Ed.cam.z, near = 15 / z; if (x < -14 || x > g.L * CM + 14) continue; const top = Math.abs(y) < near, bot = Math.abs(y - H) < near; if (!top && !bot) continue; const o = top ? -w / 2 : H + w / 2, a = rad(g.a), c = Math.cos(a), s = Math.sin(a), at = t => [g.x + t * c - o * s, g.y + t * s + o * c]; return { t0: x, t: (qx, qy) => { const t = loc(g, qx, qy)[0], m = CM / 10; return Math.abs(t - Math.round(t / m) * m) < 1.2 ? Math.round(t / m) * m : t; }, at }; }
    for (const g of list) if (isTri(g) && g.i === i) { const [x, y] = loc(g, px, py), near = 13 / Ed.cam.z; let best = null; for (const [p, u, n, L] of edges(g)) { const t = (x - p[0]) * u[0] + (y - p[1]) * u[1], d = Math.abs((x - p[0]) * n[0] + (y - p[1]) * n[1]); if (d < near && t > -14 && t < L + 14 && (!best || d < best[0])) best = [d, p, u, n, t]; } if (!best) continue; const [, p, u, n, t0] = best, a = rad(g.a), c = Math.cos(a), s = Math.sin(a), along = (qx, qy) => { const [X, Y] = loc(g, qx, qy); return (X - p[0]) * u[0] + (Y - p[1]) * u[1]; }; return { t0, t: along, at: t => { const X = p[0] + u[0] * t + n[0] * w / 2, Y = p[1] + u[1] * t + n[1] * w / 2; return [g.x + X * c - Y * s, g.y + X * s + Y * c]; } }; }
    return null;
  }
  /* 三角定規のふちを、定規や別の三角定規のふちに合わせる(平行線、垂線をかくため) */
  const world = g => { const a = rad(g.a), c = Math.cos(a), s = Math.sin(a), R = (x, y) => [x * c - y * s, x * s + y * c], E = g.k === 'ruler' ? [[[0, 0], [1, 0], [0, -1], g.L * CM], [[0, H], [1, 0], [0, 1], g.L * CM]] : edges(g); return E.map(([p, u, n, L]) => { const q = R(...p); return [[g.x + q[0], g.y + q[1]], R(...u), R(...n), L]; }); };
  function dock(g) {
    const near = 12 / Ed.cam.z; let best = null; for (const o of list) if (o !== g && o.i === g.i && (o.k === 'ruler' || isTri(o))) for (const [p, u, n, L] of world(o)) for (const [q, v, m, M] of world(g)) { let d = deg(Math.atan2(-n[1], -n[0]) - Math.atan2(m[1], m[0])); d = ((d + 540) % 360) - 180; if (Math.abs(d) > 5) continue; const mid = [q[0] + v[0] * M / 2 - p[0], q[1] + v[1] * M / 2 - p[1]], gap = mid[0] * n[0] + mid[1] * n[1], t = mid[0] * u[0] + mid[1] * u[1]; if (Math.abs(gap) > near || t < -M / 2 || t > L + M / 2) continue; if (!best || Math.abs(gap) < Math.abs(best[0])) best = [gap, d, p, n, v, M, q]; }
    if (!best) return; const [, d, p, n, v, M, q] = best, c = [q[0] + v[0] * M / 2, q[1] + v[1] * M / 2], a = rad(d), dx = g.x - c[0], dy = g.y - c[1]; g.a = norm(g.a + d); g.x = c[0] + dx * Math.cos(a) - dy * Math.sin(a); g.y = c[1] + dx * Math.sin(a) + dy * Math.cos(a); const gap = (c[0] - p[0]) * n[0] + (c[1] - p[1]) * n[1]; g.x -= gap * n[0]; g.y -= gap * n[1];
  }
  function say(s, sx, sy) { if (s == null) { tag.hidden = true; return; } tag.hidden = false; tag.textContent = s; tag.style.left = sx + 'px'; tag.style.top = sy - 46 + 'px'; }

  /* ---- 動かす ---- */
  const snapA = (a, k = 1.4) => { const q = Math.round(a / 15) * 15; return Math.abs(a - q) < k ? q : a; };
  function press(g, id, el) {
    const S = Ed.S; if (id === 'x') return close(g); if (id === 'flip') { const s = (g.fl ? -1 : 1) * g.L * CM; g.x += s * Math.cos(rad(g.a)); g.y += s * Math.sin(rad(g.a)); g.fl = !g.fl; paint(g); return place(); }
    const set = (k, label, min, max, v, unit, f) => numPop(el, { label, min, max, step: max > 90 ? 1 : .5, v: +v.toFixed(1), show: x => Shape.show(x) + unit, opt: { open: true }, set: x => { f(x); paint(g); place(); } });
    if (id === 'ang') { const v = -(g.a > 180 ? g.a - 360 : g.a); return set('a', 'かたむき', -180, 180, v, '°', x => { g.a = norm(-x); }); }
    if (id === 'len') return g.k === 'ruler' ? set('L', '定規の長さ', 5, 30, g.L, 'cm', x => { g.L = Math.max(3, Math.min(40, Math.round(x))); }) : set('R', '半径', .5, 15, g.R / CM, 'cm', x => { g.R = Math.max(.2, Math.min(40, x)) * CM; });
    if (id === 'th') return set('th', '角度', 0, 180, g.th, '°', x => { g.th = Math.max(0, Math.min(180, x)); });
    const c = S.pen.c, w = S.pen.w.ball, b = { id: Ink.uid(), t: 'h', c, w, ts: Date.now() };
    if (g.k === 'comp') return Ed.put(g.i, { ...b, s: 'ellipse', q: [g.x - g.R, g.y - g.R, g.x + g.R, g.y - g.R, g.x + g.R, g.y + g.R, g.x - g.R, g.y + g.R] });
    const r = g.R * .8, P = t => { const a = rad(g.a - t); return [g.x + r * Math.cos(a), g.y + r * Math.sin(a)]; }; Ed.put(g.i, { ...b, s: 'path', q: [...P(0), g.x, g.y, ...P(g.th)], mk: { ang: true } });
  }
  const arc = a => { const p = [], n = Math.max(2, Math.ceil(Math.abs(a.sw) / 2)); for (let k = 0; k <= n; k++) { const t = rad(a.a0 + a.sw * k / n); p.push(a.g.x + a.g.R * Math.cos(t), a.g.y + a.g.R * Math.sin(t), .5); } return { id: a.id, t: 's', k: 'ball', c: Ed.S.pen.c, w: Ed.S.pen.w.ball, p, ts: a.ts, du: Math.round(performance.now() - a.t0) }; };
  function down(e, sx, sy) {
    const svg = e.target.closest?.('.gauge'); if (!svg) return false; const g = svg.g, bt = e.target.closest('[data-b]'), part = e.target.closest('[data-p]')?.dataset.p || 'move', [px, py] = Ed.toPage(g.i, sx, sy), draws = ['pen', 'hl'].includes(Ed.S.tool) && (e.pointerType !== 'touch' || Ed.fingerDraws());
    if (!bt && part === 'move' && draws && rail(g.i, px, py, 0)) return false; // ふちの近くは線を引く
    const same = [...held.values()].find(a => a.g === g), a = { g, part, bt, sx, sy, px, py, x: g.x, y: g.y, a: g.a, R: g.R, t0: performance.now(), ts: Date.now(), id: Ink.uid(), sw: 0, a0: g.a, last: deg(Math.atan2(py - g.y, px - g.x)), off: [px - g.x, py - g.y] };
    if (same && part === 'move' && same.part === 'move' && g.k !== 'comp') { a.two = same; same.two = a; for (const q of [a, same]) { q.x = g.x; q.y = g.y; q.a = g.a; q.px0 = q.px; q.py0 = q.py; } }
    held.set(e.pointerId, a); try { stage.setPointerCapture(e.pointerId); } catch { /* 離れた後 */ } return true;
  }
  stage.addEventListener('pointermove', e => {
    const a = held.get(e.pointerId); if (!a) return; const r = stage.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, g = a.g, [px, py] = Ed.toPage(g.i, sx, sy); if (a.bt && Math.hypot(sx - a.sx, sy - a.sy) < 8) return; a.bt = null; a.px = px; a.py = py;
    if (a.two) { const [p, q] = [a, a.two].sort((m, n) => m.t0 - n.t0), t0 = Math.atan2(q.py0 - p.py0, q.px0 - p.px0), t1 = Math.atan2(q.py - p.py, q.px - p.px), t = t1 - t0, C = Math.cos(t), N = Math.sin(t), dx = p.x - p.px0, dy = p.y - p.py0; g.a = norm(p.a + deg(t)); g.x = p.px + dx * C - dy * N; g.y = p.py + dx * N + dy * C; paint(g); return place(); }
    const A = deg(Math.atan2(py - g.y, px - g.x));
    if (a.part === 'move') { g.x = px - a.off[0]; g.y = py - a.off[1]; const P = Ed.P[g.i]; g.x = Math.max(-60, Math.min(P.w + 60, g.x)); g.y = Math.max(-60, Math.min(P.h + 60, g.y)); if (isTri(g)) { g.a = a.a; dock(g); paint(g); } return place(); }
    if (a.part === 'rot') { g.a = norm(snapA(a.a + A - a.last)); say(f1(-(g.a > 180 ? g.a - 360 : g.a)) + '°', sx, sy); }
    if (a.part === 'arm') { let t = norm(g.a - A); if (t > 180) t = t > 270 ? 0 : 180; g.th = Math.abs(t - Math.round(t)) < .3 ? Math.round(t) : t; }
    if (a.part === 'size') g.R = Math.max(110, Math.min(420, Math.hypot(px - g.x, py - g.y) - 30));
    if (a.part === 'wide') { const v = Math.max(12, Math.hypot(px - g.x, py - g.y) - 46 * U), m = CM / 10; g.R = Math.round(v / m) * m; g.a = A; say('半径 ' + Shape.show(g.R / CM) + 'cm', sx, sy); }
    if (a.part === 'pen') { let d = A - a.last; d = ((d + 540) % 360) - 180; a.last = A; a.sw = Math.max(-360, Math.min(360, a.sw + d)); g.a = a.a0 + a.sw; Ed.draft(g.i, arc(a)); say(Math.round(Math.abs(a.sw)) + '°', sx, sy); }
    paint(g); place();
  });
  const up = e => {
    const a = held.get(e.pointerId); if (!a) return; held.delete(e.pointerId); say(null); if (a.two) { const o = a.two; o.two = null; o.off = [o.px - a.g.x, o.py - a.g.y]; return; } if (a.bt && e.type === 'pointerup') return press(a.g, a.bt.dataset.b, a.bt.isConnected ? a.bt : a.g.el);
    if (a.part === 'pen') { Ed.draft(-1, null); if (Math.abs(a.sw) > 352) press(a.g, 'put'); else if (Math.abs(a.sw) > 1.5) Ed.put(a.g.i, arc(a)); }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  return { show, clear, place, down, rail, say, on: k => list.some(g => g.k === k), NAME };
})();
