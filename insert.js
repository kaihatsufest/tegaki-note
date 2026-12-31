/* insert.js: グラフ、図形、教科の素材、表、スタンプを選んで入れる画面。ページへの反映は Ed に頼む。 */
const Ins = (() => {
  const COL = ['#1f3fd1', '#d92b2b', '#12805c', '#e07a00', '#6a3fc4', '#00a3a3', 'ink'], css = c => c === 'ink' ? '#17181c' : c;
  const field = (label, val, fn, p = {}) => { const l = h('label', { className: 'mini-f' + (p.cls ? ' ' + p.cls : '') }, h('span', { className: 'bz' }, Bun.z(label)), h(p.area ? 'textarea' : 'input', { ...(p.area ? { rows: String(p.area) } : { type: 'text' }), value: String(val ?? ''), placeholder: p.ph || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': p.aria || label, oninput: e => fn(e.target.value) })); l.lastChild.value = val ?? ''; return l; };
  const some = (el, ...k) => el.replaceChildren(...k.flat().filter(x => x != null && x !== ''));
  function canvasOf(w, hh, cls) { const c = h('canvas', { className: cls }); c.width = w * 2; c.height = hh * 2; c.style.aspectRatio = w + '/' + hh; return c; }
  const boxQ = (x, y, w, hh) => [x, y, x + w, y, x + w, y + hh, x, y + hh];
  function onDrag(el, fn) { el.style.touchAction = 'none'; let p = null; el.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (!p) return; fn(e.clientX - p[0], e.clientY - p[1]); p = [e.clientX, e.clientY]; }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { p = null; }); }
  const later = fn => { let r = 0; return () => { if (!r) r = requestAnimationFrame(() => { r = 0; fn(); }); }; };

  /* ---- グラフと座標軸 ---- */
  const BASE = { 2: { x0: -5, x1: 5, y0: -5, y1: 5, xn: 'x', yn: 'y', grid: true, num: true, arrow: true, ox: true, eq: true }, 1: { x0: -5, x1: 5, xn: 'x', num: true, arrow: true, y0: 0, y1: 1 }, 3: { x0: -4, x1: 4, y0: -4, y1: 4, z0: -4, z1: 4, xn: 'x', yn: 'y', zn: 'z', grid: true, num: true, box: false, yaw: -.6, pitch: .42 } };
  const LOOK = { 2: [['標準', {}], ['0 以上だけ', { x0: 0, x1: 10, y0: 0, y1: 10 }], ['三角関数(πきざみ)', { x0: '-2pi', x1: '2pi', sx: 'pi/2', y0: -3, y1: 3, eq: true }], ['度(0〜360)', { x0: 0, x1: 360, sx: '90', y0: -2, y1: 2, sy: '1', xn: 'x [°]', eq: false, deg: true }], ['時間と速さ', { x0: 0, x1: 10, y0: 0, y1: 10, xn: 't [s]', yn: 'v [m/s]', eq: false }], ['時間と道のり', { x0: 0, x1: 30, y0: 0, y1: 2000, xn: '時間(分)', yn: '道のり(m)', eq: false }], ['電圧と電流', { x0: 0, x1: 6, y0: 0, y1: .6, xn: '電圧 [V]', yn: '電流 [A]', eq: false }], ['数量と価格', { x0: 0, x1: 10, y0: 0, y1: 10, xn: '数量', yn: '価格', num: false, eq: false }], ['目盛りなし', { num: false, grid: false }], ['細かい方眼', { sub: 5 }]], 1: [['標準', {}], ['0〜10', { x0: 0, x1: 10, sx: '1' }], ['0〜1(分数)', { x0: 0, x1: 1, sx: '1/4' }], ['0〜100', { x0: 0, x1: 100, sx: '10' }]], 3: [['標準', {}], ['0 以上だけ', { x0: 0, x1: 5, y0: 0, y1: 5, z0: 0, z1: 5 }], ['箱つき', { box: true }], ['目盛りなし', { num: false }]] };
  const EX = {
    2: [['1次・2次', ['2x+1', 'x^2', 'a(x-p)^2+q', 'x^2-4x+3', 'x=y^2']], ['3次以上', ['x^3-3x', 'x^4-4x^2+1', '(x+2)(x-1)(x-3)/3']], ['三角関数', ['sin(x)', 'cos(x)', 'tan(x)', '2sin(3x+pi/4)', 'sin(x)^2']], ['指数・対数', ['2^x', 'e^x', '(1/2)^x', 'ln(x)', 'log2(x)', 'log(10,x)']], ['分数・無理', ['1/x', 'sqrt(x)', '(x+1)/(x-2)', 'abs(x^2-4)', '1/(1+x^2)']], ['円・曲線', ['x^2+y^2=9', 'x^2/16+y^2/9=1', 'x^2/4-y^2/9=1', '(3cos(t), 2sin(t))', '(t-sin(t), 1-cos(t))', 'r=1+cos(t)', 'r=3sin(3t)']], ['領域', ['y>x^2-2', 'x+y<=3', '1<=x^2+y^2<=9', 'x^2 {-1<=x<=2}']], ['点・矢印', ['(2, 3)', 'vec(3, 2)']]],
    1: [['範囲', ['-2<=x<3', 'x>1', 'x<=0', '-1<x<4']], ['点', ['x=2', 'x=-3/2']]],
    3: [['面', ['z=x+y', 'x+2y+z=2', 'z=2', 'x=1']], ['曲面', ['z=(x^2+y^2)/4', 'z=(x^2-y^2)/4', 'z=2sin(x)cos(y)', 'x^2+y^2+z^2=9', 'x^2+y^2=4', 'z^2=x^2+y^2']], ['線・点', ['(1, 2, 3)', 'vec(2, 3, 2)', '(2cos(t), 2sin(t), t/2)', '(t, 2t-1, 1-t)']]]
  };
  const num = v => { try { return Graph.value(v); } catch { return NaN; } };
  function graphSheet(old, first) {
    const S = Ed.S, src = old || (S.gr && !first ? { ...S.gr } : null), dim0 = first || old?.dim || src?.dim || 2;
    const st = { dim: dim0, g: { ...BASE[dim0], ...(src?.g || (old ? {} : null)) }, fs: src ? Graph.fsOf(src).map(f => ({ ...f, c: f.c || COL[0] })) : [], pr: { ...(src?.pr || {}) }, w: old ? null : 340 };
    if (old?.s === 'axes') Object.assign(st.g, { num: false, eq: false }); else if (old && old.f && !old.fs) st.g.eq = false;
    if (!src && !first) st.fs = [{ f: 'x^2', c: COL[0] }]; const kept = {};
    const raw = {}; for (const k of ['x0', 'x1', 'y0', 'y1', 'z0', 'z1', 't0', 't1']) if (st.g.r?.[k] != null) raw[k] = st.g.r[k]; else if (st.g[k] != null) raw[k] = String(st.g[k]);
    const prev = canvasOf(420, 420, 'gprev'), err = h('p', { className: 'err', role: 'alert' }), rows = h('div', { className: 'frows' }), pars = h('div'), ex = h('div'), ax = h('div', { className: 'axset' }), looks = h('div', { className: 'chips' }); let focus = null; const hasKb = () => typeof MathEd !== 'undefined' && Tex.ok; Promise.all([script('mathed.js'), Tex.load()]).then(() => { if (!rows.contains(document.activeElement)) list(); }, () => {});
    const ratio = () => st.dim === 1 ? .28 : st.dim === 3 || !st.g.eq ? 1 : Math.max(.3, Math.min(3, (st.g.y1 - st.g.y0) / (st.g.x1 - st.g.x0)));
    const make = () => ({ id: old?.id || Ink.uid(), t: 'h', s: 'graph', dim: st.dim, g: { ...st.g, r: { ...raw } }, fs: st.fs.filter(f => f.f.trim()).map(({ raw, ...f }) => f), pr: { ...st.pr }, c: st.fs[0]?.c || 'ink', w: 2.6, ts: old?.ts || Date.now() });
    function check() {
      const g = st.g, A = st.dim === 1 ? ['x'] : st.dim === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
      for (const a of A) if (!(g[a + '0'] < g[a + '1'])) return `${g[a + 'n'] || a} 軸の範囲は「小さい値 〜 大きい値」で入れてください`;
      for (const f of st.fs) { if (!f.f.trim() || st.dim === 1) continue; const k = Graph.read(f.f); if (k.err) return `「${f.f}」を読み取れません。例: y = x^2 - 2x + 1`; if (st.dim === 2 && (k.vars?.has('z') || k.n === 3)) return `「${f.f}」は z を含むので「空間」で描けます`; if (st.dim === 3 && k.k === 'ineq') return '不等式の領域は「平面」で描けます'; } return '';
    }
    const draw = later(() => {
      err.textContent = check(); const c = prev.getContext('2d'), W = 420; c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, W, W); if (err.textContent) return;
      let w = W - 84, hh = w * ratio(); if (hh > w) { w /= hh / w; hh = W - 84; } Ink.drawEl(c, { ...make(), q: boxQ((W - w) / 2, (W - hh) / 2, w, hh) }, 'white'); // 目に見える大きさで試し描き
    });
    onDrag(prev, (dx, dy) => { if (st.dim !== 3) return; st.g.yaw += dx * .01; st.g.pitch = Math.max(-1.5, Math.min(1.5, st.g.pitch + dy * .01)); draw(); });
    function params() {
      const P = new Set(); if (st.dim > 1) for (const f of st.fs) { const k = Graph.read(f.f); if (k.params) k.params.forEach(p => P.add(p)); }
      const T = st.fs.some(f => ['param', 'polar'].includes(Graph.read(f.f).k)), key = [...P].join() + T; if (pars.dataset.k === key) return; pars.dataset.k = key;
      pars.replaceChildren(...[...P].map(p => { if (!(p in st.pr)) st.pr[p] = 1; return range(p, -10, 10, .1, st.pr[p], v => { st.pr[p] = v; draw(); }, '', { open: true }); }), T ? h('div', { className: 'mform in' }, ...span('t', 0, 2 * Math.PI)) : '');
    }
    /* 範囲のバー。π の目盛りのときは π/2 きざみで動く。最小と最大は追い越さないように一緒に動く */
    const piOf = v => { const k = Math.round(v / Math.PI * 12); if (Math.abs(v / Math.PI * 12 - k) > 1e-4) return null; if (!k) return '0'; const g = [12, 6, 4, 3, 2, 1].find(d => k % d === 0), n = k / g, d = 12 / g; return (Math.abs(n) === 1 ? (n < 0 ? '-' : '') : n) + 'pi' + (d > 1 ? '/' + d : ''); };
    const pretty = s => String(s).replace(/pi/g, 'π').replace(/-/g, '−'), isPi = a => /pi|π/.test(`${raw[a + '0']}${raw[a + '1']}${a === 't' ? 'pi' : st.g['s' + a] || ''}`);
    function span(a, d0, d1) {
      const g = st.g, K = [a + '0', a + '1'], P = isPi(a), V = K.map((k, i) => g[k] ?? [d0, d1][i]), M = Math.max(Math.abs(V[0]), Math.abs(V[1]), P ? 2 * Math.PI : 1), R = P ? Math.ceil(M / Math.PI / 2) * 2 * Math.PI * (M > 6.3 ? 1 : 2) : Form.nice(M * 1.2), st0 = P ? Math.PI / 2 : R <= 2 ? .1 : R <= 5 ? .5 : R <= 50 ? 1 : R / 20; let W, busy = false;
      const put = (i, v, t) => { const k = K[i]; raw[k] = t ?? ((P && piOf(v)) || String(+v.toFixed(6))); g[k] = V[i] = num(raw[k]); };
      return W = K.map((k, i) => { let typed = null; return range(['最小', '最大'][i] + (a === 't' ? '(t)' : ''), -R, R, st0, V[i], v => {
        put(i, v, typed); typed = null; if (busy) return; if (V[0] >= V[1]) { busy = true; const j = 1 - i; W[j].set(V[i] + (j ? st0 : -st0)); busy = false; } draw(); if (Math.abs(v) > R + 1e-6 && a !== 't') axes();
      }, '', { open: true, fmt: v => pretty(typed || (P && piOf(v)) || (P ? (v / Math.PI).toFixed(2) + 'pi' : +v.toFixed(4))), parse: t => { const v = num(t); typed = isNaN(v) ? null : t; return v; }, raw: () => raw[k] ?? String(V[i]) }); });
    }
    function list() {
      rows.replaceChildren(...st.fs.map((f, i) => {
        const inp = h('input', { type: 'text', value: f.f, placeholder: st.dim === 1 ? '例: -2 < x <= 3' : '例: y = x^2', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `式 ${i + 1}`, onfocus: () => { focus = i; }, oninput: () => { f.f = inp.value; params(); draw(); } });
        const face = !f.raw && hasKb() && (f.f.trim() ? MathEd.show(f.f) : h('span', { className: 'note' }, 'ここを押して式を書く')), eb = face && h('button', { type: 'button', className: 'fshow', 'aria-label': `式 ${i + 1} を直す ${f.f}`, onclick: () => { focus = i; MathEd.graph({ s: f.f, dim: st.dim, change: s => { f.f = s; params(); draw(); }, done: s => { f.f = s; list(); draw(); } }) || (f.raw = 1, list()); } }, face);
        const dot = h('i', { style: { background: css(f.c) } }), sw = h('button', { type: 'button', className: 'sw big', 'aria-label': '線の色と太さを変える', title: '線の色と太さ', onclick: () => pop(sw, h('div', { className: 'grid6' }, [...COL, '#ff5d7a', '#f2b400', '#1f8fe0', '#7b4a2b', '#5c6370'].map(c => h('button', { type: 'button', className: 'sw', 'aria-label': '色 ' + c, 'aria-pressed': String(c === f.c), onclick: e => { f.c = c; dot.style.background = css(c); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw(); } }, h('i', { style: { background: Form.bgOf(c) } })))), st.dim > 1 ? range('線の太さ', .6, 8, .2, f.w || 2.6, v => { f.w = v; draw(); }) : null, st.dim === 2 ? toggle('点線にする', f.d, v => { f.d = v; draw(); }) : null) }, dot);
        return h('div', { className: 'frow' }, sw, eb || inp, hasKb() ? h('button', { type: 'button', className: 'btn ghost', 'aria-label': eb ? '文字で打つ' : '数式キーボードで書く', title: eb ? '文字で打つ' : '数式キーボードで書く', onclick: () => { f.raw = eb ? 1 : 0; list(); } }, eb ? '文字' : '数式') : null, ib('x', 'この式を消す', () => { st.fs.splice(i, 1); focus = null; list(); draw(); }));
      }), btn('+ 式を追加', () => { add(''); }, 'ghost')); params();
    }
    function add(s) { st.fs.push({ f: s, c: COL[st.fs.length % 6] }); list(); focus = st.fs.length - 1; if (!s) { const w = rows.querySelectorAll('.frow')[focus]; (w.querySelector('.fshow') ? w.querySelector('.fshow').click() : w.querySelector('input').focus()); } draw(); }
    function examples() {
      const L = EX[st.dim], o = h('div', { className: 'chips' }), show = i => o.replaceChildren(...L[i][1].map(s => btn(s, () => { const f = st.fs.find(x => !x.f.trim()); if (f) { f.f = s; list(); draw(); } else add(s); })));
      ex.replaceChildren(h('h3', {}, st.dim === 1 ? '範囲や点の例' : '式の例(押すと追加)'), seg(L.map(([t], i) => [i, t]), 0, show, '式の種類'), o); show(0);
    }
    function axes() {
      const g = st.g, A = st.dim === 1 ? ['x'] : st.dim === 2 ? ['x', 'y'] : ['x', 'y', 'z'], T = (k, l) => toggle(l, g[k], v => { g[k] = v; draw(); });
      const NM = ['x', 'y', 'z', 't', '時間(分)', '時間 [s]', '道のり(m)', '速さ [m/s]', '電圧 [V]', '電流 [A]', '温度 [℃]', '質量 [g]', '体積 [cm³]', '数量', '価格', '人数(人)'], SP = [['', '自動'], ...['0.1', '0.2', '0.5', '1', '2', '5', '10', '20', '50', '100', '500'].map(v => [v, v]), ['1/2', '1/2'], ['1/3', '1/3'], ['1/4', '1/4'], ['pi/6', 'π/6'], ['pi/4', 'π/4'], ['pi/3', 'π/3'], ['pi/2', 'π/2'], ['pi', 'π'], ['30', '30(度)'], ['45', '45(度)'], ['90', '90(度)'], ['?', '自由に入力']];
      const zoom = k => { for (const a of A) { const m = (g[a + '0'] + g[a + '1']) / 2, h2 = (g[a + '1'] - g[a + '0']) / 2 * k, P = isPi(a), z = (v, up) => P ? Math.round(v / Math.PI * 2) * Math.PI / 2 : h2 < 1.5 ? +v.toFixed(2) : up ? Math.ceil(v) : Math.floor(v); const lo = g[a + '0'] === 0 ? 0 : z(m - h2), hi = z(g[a + '0'] === 0 ? h2 * 2 : m + h2, 1); if (!(hi - lo > 1e-3)) continue; g[a + '0'] = lo; g[a + '1'] = hi; for (const [n, v] of [['0', lo], ['1', hi]]) raw[a + n] = (P && piOf(v)) || String(v); } axes(); draw(); };
      some(ax, h('div', { className: 'btns' }, btn('範囲をせまく', () => zoom(.5)), btn('範囲を広く', () => zoom(2))), ...A.map((a, i) => {
        const nm = h('input', { type: 'text', value: g[a + 'n'] ?? '', 'aria-label': a + ' 軸の名前', oninput: e => { g[a + 'n'] = e.target.value; draw(); } }), pick = select(a + ' 軸の名前の例', [['', '例…'], ...NM.map(v => [v, v])], '', v => { if (v) { nm.value = g[a + 'n'] = v; draw(); } pick.selectedIndex = 0; }), cur = String(g['s' + a] || ''), own = cur && !SP.some(x => x[0] === cur), free = h('input', { type: 'text', value: own ? cur : '', placeholder: '例: 2pi/3', 'aria-label': a + ' 軸の間隔を入力', autocapitalize: 'off', hidden: !own, oninput: e => { g['s' + a] = e.target.value.trim(); draw(); } });
        const sp = select(a + ' 軸の目盛りの間隔', SP, own ? '?' : cur, v => { free.hidden = v !== '?'; if (v === '?') { free.focus(); return; } const was = isPi(a); g['s' + a] = v; if (/pi/.test(v) !== was && a !== 't') for (const n of ['0', '1']) { const k = a + n, x = /pi/.test(v) ? (Math.round(g[k] / Math.PI * 2) || (g[k] < 0 ? -1 : +n)) * Math.PI / 2 : was ? Math.round(g[k]) : g[k]; g[k] = x; raw[k] = (/pi/.test(v) && piOf(x)) || String(x); } axes(); draw(); });
        return h('fieldset', { className: 'axc' }, h('legend', {}, ['横の軸', st.dim === 3 ? '奥行きの軸' : 'たての軸', '高さの軸'][i]), h('div', { className: 'axn' }, h('span', {}, '名前'), nm, pick), h('div', { className: 'mform in' }, ...span(a, -5, 5)), h('div', { className: 'axn' }, h('span', {}, '目盛りの間隔'), sp, free));
      }),
        h('div', { className: 'togs' }, T('num', '目盛りの数字'), st.dim > 1 ? T('grid', '方眼') : null, st.dim === 2 ? toggle('細かい方眼', g.sub, v => { g.sub = v ? 5 : 0; draw(); }) : null, st.dim === 3 ? T('box', '箱の枠') : T('arrow', '矢印'), st.dim === 2 ? T('ox', '原点 O') : null, st.dim === 2 ? T('eq', '縦横の目盛りを同じ幅に') : null, st.dim === 2 ? T('deg', 'sin などを度で計算') : null), range('文字の大きさ', .6, 2, .1, g.fs || 1, v => { g.fs = v; draw(); }, '倍'), st.dim === 3 ? h('p', { className: 'note' }, '図をドラッグすると向きが変わります。') : null);
      looks.replaceChildren(...LOOK[st.dim].map(([l, o]) => btn(l, () => { const keep = { yaw: g.yaw, pitch: g.pitch, fs: g.fs }; st.g = { ...BASE[st.dim], ...keep, r: undefined }; for (const [k, v] of Object.entries(o)) st.g[k] = /^[xyz][01]$/.test(k) ? num(v) : v; for (const k of Object.keys(raw)) if (k[0] !== 't') delete raw[k]; for (const k of ['x0', 'x1', 'y0', 'y1', 'z0', 'z1']) if (st.g[k] != null) raw[k] = String(o[k] ?? st.g[k]); axes(); draw(); })));
    }
    function dim(d) { kept[st.dim] = { g: st.g, fs: st.fs, raw: { ...raw } }; const k = kept[d]; st.dim = d; st.g = k ? k.g : { ...BASE[d] }; st.fs = k ? k.fs : d === 3 ? [{ f: 'z=(x^2+y^2)/4', c: COL[0] }] : d === 1 ? [{ f: '-2<=x<3', c: COL[1] }] : [{ f: 'x^2', c: COL[0] }]; for (const x of Object.keys(raw)) delete raw[x]; Object.assign(raw, k ? k.raw : Object.fromEntries(['x0', 'x1', 'y0', 'y1', 'z0', 'z1'].filter(x => st.g[x] != null).map(x => [x, String(st.g[x])]))); list(); examples(); axes(); draw(); }
    sheet(old ? 'グラフの設定' : '座標軸とグラフ', h('div', { className: 'gsheet' }, h('div', { className: 'gl' }, seg([[2, '平面 (x, y)'], [3, '空間 (x, y, z)'], [1, '数直線']], st.dim, dim, '軸の種類'), prev, err), h('div', { className: 'gr' }, rows, pars, ex, h('h3', {}, '軸の設定'), looks, ax)), close => [btn(old ? '変更する' : 'ページに入れる', () => {
      if (check()) return draw(); const e = make(); close();
      if (old) return Ed.swap(old.id, o => { const q = o.q, W = Math.hypot(q[2] - q[0], q[3] - q[1]), H = Math.hypot(q[6] - q[0], q[7] - q[1]) || 1, k = st.g.eq || o.dim !== st.dim ? W * ratio() / H : 1; return { ...o, ...e, q: [q[0], q[1], q[2], q[3], q[2] + (q[6] - q[0]) * k, q[3] + (q[7] - q[1]) * k, q[0] + (q[6] - q[0]) * k, q[1] + (q[7] - q[1]) * k] }; });
      const { id, ts, ...keep } = e; S.gr = keep; Ed.saveSet(); const w = st.dim === 1 ? 460 : 340; Ed.insert(e, w, w * ratio());
    }, 'main')], 'wide'); list(); examples(); axes(); draw();
  }

  /* ---- 図形・素材の一覧 ---- */
  const wait = []; let busy = 0; // 見本の絵は、画面を止めないように 1 コマ 10 ミリ秒ずつ描く
  const paintSome = () => { const t = performance.now(); while (wait.length && performance.now() - t < 10) { const [c, f] = wait.shift(); if (c.isConnected) f(); } busy = wait.length ? requestAnimationFrame(paintSome) : 0; };
  const look = new WeakMap(), eye = new IntersectionObserver(q => { for (const x of q) if (x.isIntersecting) { eye.unobserve(x.target); look.get(x.target)?.(); } }), seen = (c, f) => { look.set(c, f); eye.observe(c); }; // 見えてから描く
  const paintLater = (c, f) => { wait.push([c, f]); busy ||= requestAnimationFrame(paintSome); };
  function tile(label, el, W, H, fn) {
    const c = canvasOf(92, 74, 'mt'), g = c.getContext('2d'), k = Math.min(80 / W, 62 / H), w = W * k, hh = H * k, lw = el.s === 'mat' ? el.w * Math.max(.3, Math.min(1, k * 1.8)) : el.w, paint = () => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 92, 74); Ink.drawEl(g, { ...el, w: lw, q: el.unit ? Mat.place(el.unit, (92 - w) / 2, (74 - hh) / 2, w, hh) : boxQ((92 - w) / 2, (74 - hh) / 2, w, hh) }, 'white', getImg); };
    seen(c, () => paintLater(c, () => { paint(); Mat.ready(el)?.then(() => paintLater(c, paint)); })); return h('button', { type: 'button', className: 'mtile', onclick: fn }, c, h('span', { className: 'bz' }, Bun.z(label)));
  }
  const solidEl = k => ({ t: 'h', s: 'solid', k, c: 'ink', w: 1.4, fl: 1, o: { yaw: k === 'octa' ? .3 : k === 'dodeca' ? .2 : .5, pitch: k === 'dodeca' ? .5 : .32, n: { prism: 3, pyramid: 4, frustum: 4 }[k] } });
  function shapeTiles(done) {
    return [h('h3', {}, '平面図形'), h('div', { className: 'mgrid' }, Object.entries(Mat.PLANE).map(([k, p]) => planeTile(k, p, done))), h('h3', {}, '立体図形'), h('div', { className: 'mgrid' }, Object.entries(Graph.SOLIDS).map(([k, [n]]) => solidTile(k, n, done)))];
  }
  let grabFn = null; // 「よく使うもの」に登録するときは、選んだものを渡すだけ
  const pickShape = (k, done, n, el) => () => { if (grabFn) { const g = grabFn; done(); return g({ shape: k, n, el }); } Ed.S.shape.s = k; Ed.saveSet(); done(); Ed.setTool('shape'); toast('ドラッグした大きさで描けます。タップでも入ります'); };
  const shapeEl = k => k[0] === 's' ? solidEl(k.slice(2)) : (p => ({ t: 'h', s: p[2] ? 'curve' : 'poly', c: 'ink', w: 2, q: Mat.place(Mat.unit(k.slice(2)), 0, 0, 160 * (p[3] || 1), 160) }))(Mat.PLANE[k.slice(2)]);
  const axes = (dim, L) => { const g = { ...BASE[dim] }, r = {}; for (const [k, v] of Object.entries(L)) if (/^[xyz][01]$/.test(k)) { r[k] = v; g[k] = num(v); } else g[k] = v === '0' ? false : v; if (Object.keys(r).length) g.r = r; return g; }; // 目録から作るグラフの軸
  const planeTile = (k, p, done) => tile(p[0], { t: 'h', s: p[2] ? 'curve' : 'poly', unit: Mat.unit(k), c: 'ink', w: 1.8 }, 60 * (p[3] || 1), 60, pickShape('p:' + k, done, p[0], { t: 'h', s: p[2] ? 'curve' : 'poly', c: 'ink', w: 2, q: Mat.place(Mat.unit(k), 0, 0, 60 * (p[3] || 1), 60) }));
  const solidTile = (k, n, done) => { const e = solidEl(k), s = Graph.solid(e); return tile(n, e, s.w * 30, s.h * 30, pickShape('s:' + k, done, n, { ...e, q: boxQ(0, 0, s.w * 30, s.h * 30) })); };

  /* 検索: ひらがなとカタカナ、全角と半角、大文字と小文字を区別しない */
  const fold = s => String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s・]/g, '');
  const illEl = i => Mat.make('ill', { i }), HOW = [['put', 'ページに入れる'], ['set', '設定してから入れる'], ['stamp', '続けて押す']];
  const PICT = 'スポーツのピクトグラム';
  function picker(start, choice) { // choice があるときは、絵を 1 つ選んで返すだけ
    const S = Ed.S, tabs = choice ? [['イラスト', 'イラスト']] : [['fig', '図形'], ...Mat.GROUPS.map(g => [g, g]), ['mine', '自分の素材']], body = h('div', { className: 'pbody' }), head = h('div', { className: 'phead' }); let cur = start || 'fig', turn = 0, io = null, cat = null; if (!tabs.some(t => t[0] === cur)) cur = tabs[0][0];
    const close = () => s.close(), find = h('input', { type: 'search', placeholder: 'さがす(例: 心臓、ねこ、グラフ、円すい)', 'aria-label': '図や素材をさがす', autocomplete: 'off', oninput: later(() => find.value.trim() ? search(find.value) : show(cur)) });
    const use = it => { // it: {i:絵} か素材
      if (choice) { close(); return choice(it.id); } if (grabFn) { const g = grabFn; close(); return g(it.p ? { k: 'ill', o: { i: it.id }, n: it.n } : { k: it.id, o: it.o, n: it.n }); }
      const how = it.g === 'スタンプ' ? S.how2 || 'stamp' : S.how || 'put', e = it.p ? illEl(it.id) : Mat.make(it.id, it.o); if (it.p) { S.irec = [it.id, ...(S.irec || []).filter(x => x !== it.id)].slice(0, 24); Ed.saveSet(); } close();
      if (it.g !== 'スタンプ' && !it.p && it.k !== 'emoji') return it.ask || (it.g === 'イラスト' && how === 'set') ? matSheet(e) : put(e);
      if (how === 'set') return matSheet(e); if (how === 'put') return put(e); useStamp({ k: e.k, o: it.p ? e.o : it.o || {} }); Ed.setTool('stamp'); toast('押したい所をタップしてください');
    };
    const illTile = x => tile(x.n, { ...illEl(x.id), w: 1.4 }, 100, 100, () => use(x)), matTile = m => { const e = Mat.make(m.id, m.o), [w, hh] = Mat.size(e); return tile(m.n, { ...e, w: m.g === 'スタンプ' ? 1.4 : 1.1 }, w, hh, () => use(m)); };
    const some60 = (g, L, f) => { // 多いときは、スクロールに合わせて少しずつ並べる
      let n = 0; const end = h('div', { className: 'more' }), add = () => { g.append(...L.slice(n, n + 48).map(f)); n += 48; if (n < L.length) g.append(end); else { end.remove(); io?.disconnect(); } }; add(); if (n < L.length) { io?.disconnect(); io = new IntersectionObserver(q => { if (q.some(x => x.isIntersecting)) { io.unobserve(end); end.remove(); add(); if (n < L.length) io.observe(end); } }, { root: getComputedStyle(body).overflowY === 'visible' ? body.parentNode : body, rootMargin: '500px' }); io.observe(end); }
    };
    const needIll = async t => { if (Mat.ills) return true; body.replaceChildren(h('p', { className: 'none' }, 'イラストを読み込んでいます…')); try { await Mat.loadIll(); } catch { if (t === turn) body.replaceChildren(h('p', { className: 'none' }, 'イラストを読み込めませんでした。通信を確かめて、もう一度開いてください。')); return false; } return t === turn; };
    const howBar = k => { const key = k === 'スタンプ' ? 'how2' : 'how'; return h('div', { className: 'howb' }, h('span', {}, '押したら'), seg(HOW, S[key] || (k === 'スタンプ' ? 'stamp' : 'put'), v => { S[key] = v; Ed.saveSet(); }, '選んだときの動き')); };
    async function illust() {
      const t = turn; if (!await needIll(t)) return; const D = Mat.ills, X = Mat.list.filter(m => m.g === 'イラスト'), subs = [...new Set(X.map(m => m.sub))], cats = [...(S.irec?.length ? ['最近使った絵'] : []), ...D.g.flatMap(v => v === 'スポーツ・遊び' && !choice && Mat.poses ? [v, PICT] : [v]), ...(choice ? [] : subs.filter(v => v !== PICT))]; let c = cats.includes(S.icat) ? S.icat : cats[0]; const g = h('div', { className: 'mgrid' });
      const fill = v => { c = S.icat = v; Ed.saveSet(); g.replaceChildren(); io?.disconnect(); body.scrollTop = body.parentNode.scrollTop = 0; if (v === '最近使った絵') return g.append(...S.irec.map(i => D.by.get(i)).filter(Boolean).map(illTile)); const L = D.list.filter(x => x.g === v); if (v === PICT) return g.append(...[...new Set(X.filter(m => m.sub === v).map(m => m.part))].flatMap(q => [h('h3', { className: 'full' }, q), ...X.filter(m => m.sub === v && m.part === q).map(matTile)])); if (v === 'スポーツ・遊び' && !choice && Mat.poses) g.append(h('button', { type: 'button', className: 'btn full', onclick: () => { S.icat = PICT; illust(); } }, `競技をしている人のピクトグラム(${Mat.poses.POSE.length} 種)を見る`)); L.length ? some60(g, L, illTile) : g.append(...X.filter(m => m.sub === v).map(matTile)); };
      head.replaceChildren(h('div', { className: 'cats' }, seg(cats.map(v => [v, v]), c, fill, 'イラストの分類')), choice ? '' : howBar('イラスト')); body.replaceChildren(g); fill(c);
    }
    async function search(q) {
      const t = ++turn, w = q.split(/[\s　]+/).map(fold).filter(Boolean); head.replaceChildren(); if (!await needIll(t)) return; if (!choice && !cat) { cat = script('catalog.js').then(() => Catalog.load()).catch(() => {}); } await cat; if (t !== turn) return; const hit = s => { const f = fold(s); return w.every(x => f.includes(x)); }, rank = n => { const f = fold(n); return f === w[0] ? 0 : f.startsWith(w[0]) ? 1 : f.includes(w[0]) ? 2 : 3; };
      const A = choice ? [] : Mat.list.filter(m => hit(`${m.n} ${m.sub} ${m.g} ${cat && typeof Catalog === 'object' ? Catalog.wordsOf(m) : ''}`)), F = choice ? [] : [...Object.entries(Mat.PLANE).filter(([, p]) => hit(p[0])).map(([k, p]) => planeTile(k, p, close)), ...Object.entries(Graph.SOLIDS).filter(([, [n]]) => hit(n)).map(([k, [n]]) => solidTile(k, n, close))], L = Mat.ills.list.filter(x => hit(x.n + ' ' + x.t)).map((x, i) => [rank(x.n), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]), g = h('div', { className: 'mgrid' });
      if (!choice) head.replaceChildren(btn(`公式集で「${q.trim()}」をさがす`, () => { close(); Fml.open(q.trim()); }), btn(`国語の例文で「${q.trim()}」をさがす`, () => { close(); book(q.trim()); }));
      io?.disconnect(); body.scrollTop = body.parentNode.scrollTop = 0; if (!A.length && !F.length && !L.length) return body.replaceChildren(h('p', { className: 'none' }, `「${q.trim()}」は見つかりませんでした。短い言葉や、別の言い方でためしてください。`));
      some(body, F.length || A.length ? [h('h3', {}, '図と素材'), h('div', { className: 'mgrid' }, ...F, ...A.slice(0, 40).map(matTile))] : '', L.length ? [h('h3', {}, `イラスト(${L.length})`), g] : ''); if (L.length) some60(g, L, illTile);
    }
    const show = async k => {
      cur = k; turn++; find.value = ''; body.scrollTop = body.parentNode.scrollTop = 0; io?.disconnect(); head.replaceChildren();
      if (k === 'fig') return body.replaceChildren(...shapeTiles(close)); if (k === 'イラスト') return illust(); if (k === 'スタンプ') head.replaceChildren(howBar(k));
      if (k === 'mine') { const L = await mine(); return cur === 'mine' && body.replaceChildren(L.length ? h('div', { className: 'mgrid' }, L.map((m, i) => { const b = Ink.boxAll(m.els), t = mineTile(m, b); return h('div', { className: 'mwrap' }, h('button', { type: 'button', className: 'mtile', onclick: () => { close(); Ed.pasteEls(m.els); } }, t, h('span', {}, m.n)), ib('x', m.n + ' を消す', async () => { if (!await confirmBox('素材を消しますか', `「${m.n}」を一覧から消します。ノートに入れたものは残ります。`, '消す', true)) return; const l = await mine(); l.splice(i, 1); await Store.put('kv', l, 'mine'); show('mine'); })); })) : h('p', { className: 'none' }, 'まだありません。ページで書いたものを「選択」で囲み、「素材に登録」を押すと、ここから何度でも使えます。')); }
      const L = Mat.list.filter(m => m.g === k), subs = [...new Set(L.map(m => m.sub || ''))];
      if (k === '国語') head.replaceChildren(btn('教科書でなじみの例文から選ぶ(俳句、短歌、古文、漢文、文学)', () => { close(); book(); }, 'main wide'));
      body.replaceChildren(...subs.flatMap(sb => [sb ? h('h3', {}, sb) : null, h('div', { className: 'mgrid' }, L.filter(m => (m.sub || '') === sb).map(matTile))]).filter(Boolean), k === 'スタンプ' ? btn('自分の言葉でスタンプを作る', () => { close(); matSheet(Mat.make('seal', { s: 'ナイス！' })); }, 'wide') : '');
    };
    const s = sheet(choice ? '絵を選ぶ' : '図・素材・スタンプ', [h('div', { className: 'pfind' }, find), choice ? '' : h('div', { className: 'ptabs' }, seg(tabs, cur, show, '種類')), head, body], null, 'wide pick'); s.done.then(() => { grabFn = null; }); show(cur); const bar = $('.pick .ptabs .seg'), on = bar?.querySelector('[aria-pressed=true]'); if (bar) { bar.scrollLeft = 0; const x = on.offsetLeft - bar.offsetLeft; if (x + on.offsetWidth > bar.clientWidth) bar.scrollLeft = Math.max(0, x - 40); } // 帯はいつも左はしの「図形」から。広い画面では折り返して全部見せる
    if (!Mat.full && !choice) Mat.extra().then(() => { if (body.isConnected) find.value.trim() ? search(find.value) : show(cur); }, () => {});
  }
  const book = q => script('kokugo.js').then(() => Kokugo.open(q), () => toast('例文を読み込めませんでした。通信を確かめてください'));
  const put = async e => { await Mat.ready(e); const [w, hh] = Mat.size(e), k = e.k === 'ill' || e.k === 'emoji' ? 1.4 : e.k === 'soroban' ? 1.6 : e.k === 'pict' ? 2 : 1; Ed.insert(e, w * k, hh * k); };
  function useStamp(s) { const S = Ed.S, key = JSON.stringify(s); S.stamp.cur = s; S.stamp.rec = [s, ...S.stamp.rec.filter(x => JSON.stringify(x) !== key)].slice(0, 9); Ed.saveSet(); }
  const mine = async () => await Store.get('kv', 'mine') || [];
  function mineTile(m, b) { const c = canvasOf(92, 74, 'mt'), g = c.getContext('2d'), k = Math.min(80 / (b[2] - b[0]), 62 / (b[3] - b[1]), 2); g.setTransform(2 * k, 0, 0, 2 * k, 92 - (b[0] + b[2]) * k, 74 - (b[1] + b[3]) * k); Ink.drawEls(g, m.els, 'white', getImg); return c; }
  async function register(els) {
    els = els.filter(e => e.t !== 'i'); if (!els.length) return toast('写真や画像は素材に登録できません'); const n = await promptBox('素材の名前', '素材', '登録する'); if (!n) return;
    const l = await mine(); l.unshift({ n, els }); await Store.put('kv', l, 'mine'); toast('登録しました。「＋」の「図・素材・スタンプ」から使えます');
  }

  /* ---- 素材の設定 ---- */
  const LOOKS = { hue: 0, lt: 0, lw: 1, fz: 1, a: 1 };
  /* 項目 1 つ分の入力欄。設定の画面と、ページの上の帯の両方で使う。set(項目, 値)、all(全部の項目) */
  function fieldOf(e, [k, l, t, a, b, st, df], set, all) {
    const M = Mat.def(e.k), v = e.o[k] ?? (typeof df === 'function' ? undefined : df) ?? M.o?.[k], to = x => set(k, x);
    if (t === 'num' || t === 'rng') return range(l, a, b, st || 1, v ?? a, to); if (t === 'tog') return toggle(l, v, to);
    if (t === 'sel') return h('div', { className: 'mf' + (a.length > 4 ? ' wide' : '') }, h('span', {}, l), a.length > 11 ? select(l, a, v ?? a[0][0], to) : seg(a, v ?? a[0][0], to, l));
    if (t === 'color') return Form.color(l, v ?? a, to, a); if (t === 'rows') return Form.rows(l, v, typeof a === 'function' ? a({ ...M.o, ...e.o }) : a, b, st, to); if (t === 'five') return Form.five(l, v, a, to); if (t === 'digits') return Form.digits(l, v, a, to);
    if (t === 'notes') return Form.notes(l, v, e.o, to); if (t === 'keys') return Form.keys(l, v, e.o.n || 1, to);
    if (t === 'tex') return Fml.field(l, v, to);
    if (t === 'area') return field(l, v, to, { area: a || 5, cls: 'wide' }); if (t === 'table') return h('div', { className: 'wide' }, tableEditor(e.o, all));
    return field(l, v, to);
  }
  /* 項目を変えて図の大きさの比が変わったら、同じ縮尺になるように枠を直す */
  const resized = (o, e) => { const q = o.q, [w0, h0] = Mat.size(o), [w1, h1] = Mat.size(e), O = Mat.def(e.k)?.org, d0 = O ? O({ ...Mat.def(o.k).o, ...o.o }) : [0, 0], d1 = O ? O({ ...Mat.def(e.k).o, ...e.o }) : d0, ux = (d0[0] - d1[0]) / w0, vy = (d0[1] - d1[1]) / h0, Q0 = q[0] + (q[2] - q[0]) * ux + (q[6] - q[0]) * vy, Q1 = q[1] + (q[3] - q[1]) * ux + (q[7] - q[1]) * vy, u = [(q[2] - q[0]) / w0 * w1, (q[3] - q[1]) / w0 * w1], v = [(q[6] - q[0]) / h0 * h1, (q[7] - q[1]) / h0 * h1]; return { ...o, o: e.o, st: e.st, c: e.c, q: [Q0, Q1, Q0 + u[0], Q1 + u[1], Q0 + u[0] + v[0], Q1 + u[1] + v[1], Q0 + v[0], Q1 + v[1]] }; };
  function matSheet(e0, old, stampOnly) {
    let e = { ...e0, o: { ...e0.o } }; const M = Mat.def(e.k), prev = canvasOf(560, 330, 'gprev mprev'), form = h('div', { className: 'mform' });
    const draw = later(() => { const c = prev.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 560, 330); if (e.st?.a < 1 || e.o.rim || e.k === 'ill') { c.fillStyle = '#f1f3f8'; for (let y = 0; y < 330; y += 22) for (let x = y / 22 % 2 * 22; x < 560; x += 44) c.fillRect(x, y, 22, 22); } const [W, H] = Mat.size(e), k = Math.min(520 / W, 294 / H, 3); view = [(560 - W * k) / 2, (330 - H * k) / 2, k]; Ink.drawEl(c, { ...e, q: boxQ(view[0], view[1], W * k, H * k) }, 'white'); }); let view = [0, 0, 1];
    const set = (k, v) => { e = { ...e, o: { ...e.o, [k]: v } }; draw(); const n = shape(); if (n !== shown) { shown = n; build(); } else relook(); };
    const setSt = (k, v) => { const st = { ...e.st, [k]: v }; for (const x in st) if (st[x] == null || st[x] === LOOKS[x] || st[x] === false) delete st[x]; e = { ...e, st: Object.keys(st).length ? st : undefined }; draw(); }; let shown = '';
    const fields = M.f || [];
    const when = f => { const w = typeof f[f.length - 1] === 'function' && f[2] !== 'rows' ? f[f.length - 1] : null; return !w || w({ ...M.o, ...e.o }); }, shape = () => fields.map(f => when(f) ? 1 : 0).join('') + (e.k === 'chart' ? e.o.k : '');
    const line = f => f[2] === 'paint' ? paintBar() : fieldOf(e, f, set, n => { e = { ...e, o: n }; draw(); });
    /* どの素材にも共通の見た目。使っている色を拾って、1 色ずつ変えられるようにする */
    const looks = h('div', { className: 'looks' }); let lookKey = '';
    const relook = () => { Promise.resolve(Mat.ready(e)).then(() => { const p = Mat.parts(e), key = p.text + p.cols.join() + e.o.mo; if (key !== lookKey) { lookKey = key; look(p); } }); };
    function look(p) {
      const st = e.st || {}, rc = (c, v) => { const m = { ...e.st?.rc }; if (v === c) delete m[c]; else m[c] = v; setSt('rc', Object.keys(m).length ? m : null); }, plain = e.k === 'ill' && e.o.mo;
      some(looks, h('h3', {}, '見た目'), p?.cols.length && !plain ? h('div', { className: 'mf wide' }, h('span', {}, '色ごとに変える(色を押す)'), h('div', { className: 'pal' }, p.cols.slice(0, 24).map((c, i) => Form.swatch(`${i + 1} 番目の色`, st.rc?.[c] || c, v => rc(c, v), c)))) : '',
        h('div', { className: 'mform in' }, some2([p?.cols.length && !plain && e.k !== 'emoji' ? range('色合い', -180, 180, 5, st.hue || 0, v => setSt('hue', v)) : null, p?.cols.length && !plain && e.k !== 'emoji' ? range('明るさ', -80, 80, 5, st.lt || 0, v => setSt('lt', v)) : null,
          e.k === 'emoji' ? null : Form.color('線や文字の色', e.c || 'ink', v => { e = { ...e, c: v }; draw(); }, 'ink'), e.k === 'emoji' ? null : range('線の太さ', .2, 5, .1, st.lw || 1, v => setSt('lw', v), '倍'), range('濃さ', 10, 100, 5, Math.round((st.a ?? 1) * 100), v => setSt('a', v / 100), '%'),
          p?.text && e.k !== 'emoji' ? range('文字の大きさ', .4, 3, .1, st.fz || 1, v => setSt('fz', v), '倍') : null, p?.text && e.k !== 'emoji' ? h('div', { className: 'mf' }, h('span', {}, '書体'), select('書体', [['', 'もとのまま'], ...Ink.FONTS.filter(f => f[0]).map(f => [f[0], f[1]])], st.ff || '', v => { setSt('ff', v || null); Mat.ready(e)?.then(draw); })) : null,
          toggle('左右を反転', st.mx, v => setSt('mx', v)), toggle('上下を反転', st.my, v => setSt('my', v))])), h('div', { className: 'btns' }, btn('見た目を元に戻す', () => { e = { ...e, st: undefined, c: 'ink' }; draw(); look(Mat.parts(e)); }, 'ghost'), e.k === 'ill' ? btn('絵を選び直す', () => picker('イラスト', i => { e = { ...e, o: { ...e.o, i }, st: e.st && { ...e.st, rc: undefined } }; lookKey = ''; draw(); relook(); }), 'ghost') : null));
    }
    const some2 = a => a.filter(Boolean);
    const build = () => { some(form, fields.filter(when).map(line)); relook(); };
    let brush = '#ffb3a7'; function paintBar() { const b = h('div', { className: 'mf wide' }, h('span', {}, '図をタップして色を塗る')); const fill = () => { b.replaceChildren(b.firstChild, h('div', { className: 'pal' }, ['#ffb3a7', '#ffd77a', '#bfe8a5', '#9fd8f5', '#c9b8f2', '#f5b5dc', ''].map(c => h('button', { type: 'button', className: 'sw', 'aria-label': c || '色を消す', 'aria-pressed': String(brush === c), onclick: () => { brush = c; fill(); } }, h('i', { style: { background: c || 'linear-gradient(135deg,#fff 45%,#d92b2b 45% 55%,#fff 55%)' } }))))); }; fill(); return b; }
    if (M.hit) prev.addEventListener('click', ev => { const r = prev.getBoundingClientRect(); let x = ((ev.clientX - r.left) / r.width * 560 - view[0]) / view[2], y = ((ev.clientY - r.top) / r.height * 330 - view[1]) / view[2]; const [W, H] = Mat.size(e); if (e.st?.mx) x = W - x; if (e.st?.my) y = H - y; const id = M.hit(e.o, x, y); if (id == null) return; const col = { ...e.o.col }; if (brush && col[id] !== brush) col[id] = brush; else delete col[id]; set('col', col); });
    const asStamp = close => { close(); useStamp({ k: e.k, o: e.o, ...(e.st ? { st: e.st } : {}), ...(e.c !== 'ink' ? { c: e.c } : {}) }); Ed.setTool('stamp'); toast('押したい所をタップしてください'); }, stampy = ['スタンプ', 'イラスト'].includes(M.g), name = e.k === 'ill' ? Mat.ills?.by.get(e.o.i)?.n || M.n : M.n;
    sheet(name + 'の設定', h('div', { className: 'gsheet' }, h('div', { className: 'gl' }, prev), h('div', { className: 'gr' }, form, looks)), close => [stampOnly ? null : stampy && !old ? btn('続けて押す', () => asStamp(close)) : null, btn(stampOnly ? 'このスタンプを使う' : old ? '変更する' : 'ページに入れる', () => {
      if (stampOnly) return asStamp(close); close(); if (!old) return put(e);
      Ed.swap(old.id, o => resized(o, e));
    }, 'main')].filter(Boolean), 'wide'); shown = shape(); build(); draw(); Mat.ready(e)?.then(draw);
  }
  /* ---- 図形と立体の設定: 辺の長さ、角度、図に書く長さや名前 ---- */
  function shapeSheet(e0) {
    let e = { ...e0, mk: { ...e0.mk } }, R = [], G = [], busy = false; const K = Shape.kind(e), solid = K === 'solid', prev = canvasOf(560, 400, 'gprev mprev'), form = h('div', { className: 'mform' }), info = h('div', { className: 'facts' }), mark = h('div'), nv = K === 'poly' || K === 'rect' ? e.q.length / 2 : 0, shut = nv > 2 && !Shape.openS(e);
    const draw = later(() => {
      const c = prev.getContext('2d'), b = Ink.box({ ...e }), W = b[2] - b[0], H = b[3] - b[1], k = Math.min(540 / W, 380 / H, 1.6); c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 560, 400); c.translate(280 - (b[0] + b[2]) / 2 * k, 200 - (b[1] + b[3]) / 2 * k); c.scale(k, k); Ink.drawEl(c, e, 'white');
      info.replaceChildren(...Shape.facts(e).map(([n, v]) => h('div', {}, h('span', {}, n), h('b', {}, v))));
    });
    const sync = skip => { busy = true; const D = Shape.dims(e); R.forEach((w, i) => { if (w !== skip) w.set(+Shape.cm(e, D[i].len).toFixed(2)); }); if (shut) { const v = Shape.pts(e.q); G.forEach((w, i) => { if (w !== skip) w.set(+(Shape.inner(v, i) * 180 / Math.PI).toFixed(1)); }); } busy = false; draw(); };
    const mk = (k, v) => { e = { ...e, mk: { ...e.mk, [k]: v } }; draw(); }, setO = o => { const p = Shape.reset(e, { ...e.o, ...o }); e = p; };
    function sizes() {
      const D = Shape.dims(e), sc = Shape.cm(e, 1), top = Math.max(20 * sc, ...D.map(d => Math.ceil(d.len * sc * 1.3))), st = top / 200;
      R = D.map((d, i) => { const w = range(d.n, st, top, st, +(d.len * sc).toFixed(2), x => { if (busy) return; e = Shape.dims(e)[i].set(x / Shape.cm(e, 1)); sync(w); }, Shape.unit(e), { open: true, fmt: v => Shape.show(v), parse: t => { const v = num(t); return v > 0 ? v : NaN; } }); return w; });
      G = shut && nv <= 8 && K === 'poly' ? Shape.pts(e.q).map((p, i, v) => { const w = range('角 ' + Shape.name(e, i), 5, 355, 1, +(Shape.inner(v, i) * 180 / Math.PI).toFixed(1), x => { if (busy) return; e = { ...e, q: Shape.setAngle(Shape.pts(e.q), i, x).flat() }; sync(w); }, '°'); return w; }) : [];
      some(form, solid && ['prism', 'pyramid', 'frustum'].includes(e.k) ? range('底面の角の数', 3, 12, 1, e.o.n || (e.k === 'prism' ? 3 : 4), v => { setO({ n: v }); sync(); }) : '', R, G.length ? h('details', { className: 'wide' }, h('summary', {}, '角度を変える'), h('div', { className: 'mform in' }, G)) : '', solid ? h('p', { className: 'note wide' }, '図をドラッグすると向きが変わります。') : shut && nv === 3 ? h('p', { className: 'note wide' }, '1 つの辺を変えても、ほかの 2 辺の長さはそのままです。直角と正三角形は形を保ちます。') : '');
    }
    function marking() {
      const D = Shape.dims(e), m = e.mk, own = h('div', { className: 'mform in' }, D.map((d, i) => field(d.n, m.txt?.[i] || '', v => { const t = { ...e.mk.txt }; if (v) t[i] = v; else delete t[i]; mk('txt', t); }, { ph: Shape.text(e, d) })));
      some(mark, h('h3', {}, '図に書きこむ'), h('div', { className: 'togs' }, toggle('長さ', m.len, v => mk('len', v)), nv > 2 ? toggle('角度', m.ang, v => mk('ang', v)) : null, nv > 2 ? toggle('直角のしるし', m.right, v => mk('right', v)) : null, shut ? toggle('等しい辺のしるし', m.eq, v => mk('eq', v)) : null, nv ? toggle('頂点の名前', !!m.name, v => { mk('name', v ? 'ABCDEFGHIJKL'.slice(0, nv) : ''); marking(); sizes(); }) : null),
        h('div', { className: 'mform in' }, nv && m.name ? field('頂点の名前(1 文字ずつ)', m.name, v => mk('name', v)) : null, h('div', { className: 'mf' }, h('span', {}, '単位'), select('単位', [['cm', 'cm'], ['mm', 'mm'], ['m', 'm'], ['km', 'km'], ['', '書かない']], m.unit ?? 'cm', v => { mk('unit', v); sizes(); marking(); })), range('文字の大きさ', 8, 48, 1, m.fs || 16, v => mk('fs', v)), range('ページの 1cm を何と読むか', .1, 100, .1, m.sc || 1, v => { mk('sc', v); clearTimeout(marking.t); marking.t = setTimeout(() => { sizes(); }, 500); }, m.unit ?? 'cm', { open: true })),
        h('details', { open: Object.keys(m.txt || {}).length > 0 }, h('summary', {}, '長さの代わりに書く文字(x、5cm など)'), own));
    }
    const looks = h('div', {}, h('h3', {}, '見た目'), h('div', { className: 'mform in' }, Form.color('線の色', e.c, v => { e = { ...e, c: v }; draw(); }), range('線の太さ', .4, 14, .2, e.w, v => { e = { ...e, w: v }; draw(); }), solid || (K !== 'poly' || shut) ? toggle(solid ? '面に色を付ける' : '中を塗る', e.fl, v => { e = { ...e, fl: v ? 1 : 0 }; draw(); }) : null, solid ? h('div', { className: 'mf' }, h('span', {}, 'かくれる線'), seg([['dash', '点線'], ['line', '実線'], ['none', 'なし']], e.o?.hid || 'dash', v => { e = { ...e, o: { ...e.o, hid: v } }; draw(); })) : toggle('点線にする', e.d, v => { e = { ...e, d: v ? 1 : 0 }; draw(); })));
    if (solid) onDrag(prev, (dx, dy) => { e = Graph.turn(e, (e.o?.yaw ?? .5) + dx * .01, Math.max(-1.5, Math.min(1.5, (e.o?.pitch ?? .32) + dy * .01))); draw(); });
    sizes(); marking(); draw();
    sheet((solid ? Graph.SOLIDS[e.k][0] : { ellipse: '円', rect: '四角形', line: '直線', arrow: '矢印', path: '折れ線', tri: '三角形' }[e.s] || (nv === 3 ? '三角形' : nv === 4 ? '四角形' : '多角形')) + 'の設定', h('div', { className: 'gsheet' }, h('div', { className: 'gl' }, prev, info), h('div', { className: 'gr' }, form, mark, looks)), close => [btn('変更する', () => { close(); const m = e.mk, on = m.len || m.ang || m.right || m.eq || m.name || Object.keys(m.txt || {}).length || m.sc && m.sc !== 1 || m.unit != null; Ed.swap(e0.id, () => ({ ...e, mk: on ? m : undefined })); }, 'main')], 'wide');
  }
  function tableEditor(o, fn) { // 表の中身。行と列は後から増やせる
    let t = o.cells.map(r => r.slice()); const w = h('div', { className: 'tbled' }), out = () => fn({ ...o, cells: t.map(r => r.slice()) });
    const fill = () => { w.replaceChildren(h('div', { className: 'btns' }, btn('+ 行', () => { t.push(t[0].map(() => '')); fill(); out(); }), btn('− 行', () => { if (t.length > 1) t.pop(); fill(); out(); }), btn('+ 列', () => { t.forEach(r => r.push('')); fill(); out(); }), btn('− 列', () => { if (t[0].length > 1) t.forEach(r => r.pop()); fill(); out(); })), h('div', { className: 'tblw' }, h('div', { className: 'tblg', style: { 'grid-template-columns': `repeat(${t[0].length},minmax(64px,1fr))` } }, t.flatMap((r, i) => r.map((c, j) => h('input', { type: 'text', value: c, 'aria-label': `${i + 1} 行 ${j + 1} 列`, oninput: e => { t[i][j] = e.target.value; out(); } })))))); }; fill(); const tg = (k, l) => toggle(l, o[k], v => { o = { ...o, [k]: v }; out(); });
    return h('div', {}, w, h('div', { className: 'togs' }, tg('hr', '1 行目を見出しに'), tg('hc', '1 列目を見出しに')), range('文字の大きさ', 8, 60, 1, o.fs || 16, v => { o = { ...o, fs: v }; out(); }), range('行の高さ', 18, 120, 1, o.rh || 34, v => { o = { ...o, rh: v }; out(); }), range('列の幅', 24, 260, 2, o.cw || 90, v => { o = { ...o, cw: v }; out(); }));
  }
  const editable = e => e.s === 'graph' || e.s === 'axes' || !!Shape.kind(e) || (e.s === 'mat' && !!Mat.def(e.k));
  const edit = e => e.s === 'graph' || e.s === 'axes' ? graphSheet(e) : e.s === 'mat' ? matSheet(e, e) : shapeSheet(e);
  return { book, fieldOf, resized, grab(fn) { grabFn = fn; picker(); $('.pick h2').textContent = '登録するものを選ぶ'; }, put, seen, paintLater, canvasOf, graphSheet, picker, matSheet, shapeSheet, edit, editable, register, useStamp, solidEl, shapeEl, axes };
})();
