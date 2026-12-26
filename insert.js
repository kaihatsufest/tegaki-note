/* insert.js: グラフ、図形、教科の素材、表、スタンプを選んで入れる画面。ページへの反映は Ed に頼む。 */
const Ins = (() => {
  const COL = ['#1f3fd1', '#d92b2b', '#12805c', '#e07a00', '#6a3fc4', '#00a3a3', 'ink'], css = c => c === 'ink' ? '#17181c' : c;
  const field = (label, val, fn, p = {}) => { const l = h('label', { className: 'mini-f' + (p.cls ? ' ' + p.cls : '') }, h('span', {}, label), h(p.area ? 'textarea' : 'input', { ...(p.area ? { rows: String(p.area) } : { type: 'text' }), value: String(val ?? ''), placeholder: p.ph || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': p.aria || label, oninput: e => fn(e.target.value) })); l.lastChild.value = val ?? ''; return l; };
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
    const prev = canvasOf(420, 420, 'gprev'), err = h('p', { className: 'err', role: 'alert' }), rows = h('div', { className: 'frows' }), pars = h('div'), ex = h('div'), ax = h('div', { className: 'axset' }), looks = h('div', { className: 'chips' }); let focus = null;
    const ratio = () => st.dim === 1 ? .28 : st.dim === 3 || !st.g.eq ? 1 : Math.max(.3, Math.min(3, (st.g.y1 - st.g.y0) / (st.g.x1 - st.g.x0)));
    const make = () => ({ id: old?.id || Ink.uid(), t: 'h', s: 'graph', dim: st.dim, g: { ...st.g, r: { ...raw } }, fs: st.fs.filter(f => f.f.trim()).map(f => ({ ...f })), pr: { ...st.pr }, c: st.fs[0]?.c || 'ink', w: 2.6, ts: old?.ts || Date.now() });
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
      pars.replaceChildren(...[...P].map(p => { if (!(p in st.pr)) st.pr[p] = 1; return range(p, -10, 10, .1, st.pr[p], v => { st.pr[p] = v; draw(); }); }), T ? h('div', { className: 'rowf' }, h('span', {}, 't の範囲'), rng('t0', '0'), '〜', rng('t1', '2pi')) : '');
    }
    const rng = (k, ph) => h('input', { type: 'text', value: raw[k] ?? '', placeholder: ph || '', autocapitalize: 'off', autocomplete: 'off', 'aria-label': k, oninput: e => { raw[k] = e.target.value; const v = num(raw[k] || ph || ''); st.g[k] = isNaN(v) ? undefined : v; draw(); } });
    function list() {
      rows.replaceChildren(...st.fs.map((f, i) => {
        const inp = h('input', { type: 'text', value: f.f, placeholder: st.dim === 1 ? '例: -2 < x <= 3' : '例: y = x^2', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `式 ${i + 1}`, onfocus: () => { focus = i; }, oninput: () => { f.f = inp.value; params(); draw(); } });
        return h('div', { className: 'frow' }, h('button', { type: 'button', className: 'sw', 'aria-label': '線の色を変える', onclick: e => { f.c = COL[(COL.indexOf(f.c) + 1) % COL.length]; e.currentTarget.firstChild.style.background = css(f.c); draw(); } }, h('i', { style: { background: css(f.c) } })), inp, st.dim === 2 ? h('button', { type: 'button', className: 'dashb', 'aria-label': '点線', title: '点線', 'aria-pressed': String(!!f.d), onclick: e => { f.d = !f.d; e.currentTarget.setAttribute('aria-pressed', String(f.d)); draw(); } }) : null, ib('x', 'この式を消す', () => { st.fs.splice(i, 1); focus = null; list(); draw(); }));
      }), btn('+ 式を追加', () => { add(''); }, 'ghost')); params();
    }
    function add(s) { st.fs.push({ f: s, c: COL[st.fs.length % 6] }); list(); focus = st.fs.length - 1; if (!s) rows.querySelectorAll('input')[focus].focus(); draw(); }
    function examples() {
      const L = EX[st.dim], o = h('div', { className: 'chips' }), show = i => o.replaceChildren(...L[i][1].map(s => btn(s, () => { const f = st.fs.find(x => !x.f.trim()); if (f) { f.f = s; list(); draw(); } else add(s); })));
      ex.replaceChildren(h('h3', {}, st.dim === 1 ? '範囲や点の例' : '式の例(押すと追加)'), seg(L.map(([t], i) => [i, t]), 0, show, '式の種類'), o); show(0);
    }
    function axes() {
      const g = st.g, A = st.dim === 1 ? ['x'] : st.dim === 2 ? ['x', 'y'] : ['x', 'y', 'z'], T = (k, l) => toggle(l, g[k], v => { g[k] = v; draw(); });
      some(ax, h('div', { className: 'axg' }, h('span', {}), h('small', {}, '名前'), h('small', {}, '最小'), h('small', {}, '最大'), h('small', {}, '目盛りの間隔'), ...A.flatMap((a, i) => [h('b', {}, ['横', '縦', '高さ'][st.dim === 3 ? [0, 1, 2][i] : i]), h('input', { type: 'text', value: g[a + 'n'] ?? '', 'aria-label': a + ' 軸の名前', oninput: e => { g[a + 'n'] = e.target.value; draw(); } }), rng(a + '0'), rng(a + '1'), h('input', { type: 'text', value: g['s' + a] || '', placeholder: '自動', autocapitalize: 'off', 'aria-label': a + ' 軸の目盛りの間隔', oninput: e => { g['s' + a] = e.target.value.trim(); draw(); } })])),
        h('p', { className: 'note' }, '範囲と間隔には pi/2 や 1/4 も使えます。名前は自由に付けられます。'), h('div', { className: 'togs' }, T('num', '目盛りの数字'), st.dim > 1 ? T('grid', '方眼') : null, st.dim === 2 ? toggle('細かい方眼', g.sub, v => { g.sub = v ? 5 : 0; draw(); }) : null, st.dim === 3 ? T('box', '箱の枠') : T('arrow', '矢印'), st.dim === 2 ? T('ox', '原点 O') : null, st.dim === 2 ? T('eq', '縦横の目盛りを同じ幅に') : null, st.dim === 2 ? T('deg', 'sin などを度で計算') : null), range('文字', .6, 2, .1, g.fs || 1, v => { g.fs = v; draw(); }, '倍'), st.dim === 3 ? h('p', { className: 'note' }, '図をドラッグすると向きが変わります。') : null);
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
  function tile(label, el, W, H, fn) {
    const c = canvasOf(92, 74, 'mt'), g = c.getContext('2d'), k = Math.min(80 / W, 62 / H), w = W * k, hh = H * k, lw = el.s === 'mat' ? el.w * Math.max(.3, Math.min(1, k * 1.8)) : el.w, paint = () => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 92, 74); Ink.drawEl(g, { ...el, w: lw, q: el.unit ? Mat.place(el.unit, (92 - w) / 2, (74 - hh) / 2, w, hh) : boxQ((92 - w) / 2, (74 - hh) / 2, w, hh) }, 'white', getImg); };
    paint(); Mat.ready(el)?.then(paint); return h('button', { type: 'button', className: 'mtile', onclick: fn }, c, h('span', {}, label));
  }
  const solidEl = k => ({ t: 'h', s: 'solid', k, c: 'ink', w: 1.4, fl: 1, o: { yaw: .5, pitch: .32, n: { prism: 3, pyramid: 4, frustum: 4 }[k] } });
  function shapeTiles(done) {
    const pick = k => () => { Ed.S.shape.s = k; Ed.saveSet(); done(); Ed.setTool('shape'); toast('ドラッグした大きさで描けます。タップでも入ります'); };
    return [h('h3', {}, '平面図形'), h('div', { className: 'mgrid' }, Object.entries(Mat.PLANE).map(([k, p]) => tile(p[0], { t: 'h', s: p[2] ? 'curve' : 'poly', unit: Mat.unit(k), c: 'ink', w: 1.8 }, 60 * (p[3] || 1), 60, pick('p:' + k)))),
      h('h3', {}, '立体図形'), h('div', { className: 'mgrid' }, Object.entries(Graph.SOLIDS).map(([k, [n]]) => { const e = solidEl(k), s = Graph.solid(e); return tile(n, e, s.w * 30, s.h * 30, pick('s:' + k)); }))];
  }
  function picker(start) {
    const tabs = [['fig', '図形'], ...Mat.GROUPS.map(g => [g, g]), ['mine', '自分の素材']], body = h('div', { className: 'pbody' }); let cur = start || Ed.S.ptab || 'fig'; if (!tabs.some(t => t[0] === cur)) cur = 'fig';
    const show = async k => {
      cur = k; Ed.S.ptab = k; Ed.saveSet(); body.scrollTop = 0; const close = () => s.close();
      if (k === 'fig') return body.replaceChildren(...shapeTiles(close));
      if (k === 'mine') { const L = await mine(); return cur === 'mine' && body.replaceChildren(L.length ? h('div', { className: 'mgrid' }, L.map((m, i) => { const b = Ink.boxAll(m.els), t = mineTile(m, b); return h('div', { className: 'mwrap' }, h('button', { type: 'button', className: 'mtile', onclick: () => { close(); Ed.pasteEls(m.els); } }, t, h('span', {}, m.n)), ib('x', m.n + ' を消す', async () => { if (!await confirmBox('素材を消しますか', `「${m.n}」を一覧から消します。ノートに入れたものは残ります。`, '消す', true)) return; const l = await mine(); l.splice(i, 1); await Store.put('kv', l, 'mine'); show('mine'); })); })) : h('p', { className: 'none' }, 'まだありません。ページで書いたものを「選択」で囲み、「素材に登録」を押すと、ここから何度でも使えます。')); }
      const L = Mat.list.filter(m => m.g === k), subs = [...new Set(L.map(m => m.sub || ''))];
      body.replaceChildren(...subs.flatMap(sb => [sb ? h('h3', {}, sb) : null, h('div', { className: 'mgrid' }, L.filter(m => (m.sub || '') === sb).map(m => { const e = Mat.make(m.id, m.o); const [w, hh] = Mat.size(e); return tile(m.n, { ...e, w: m.g === 'スタンプ' ? 1.4 : 1.1 }, w, hh, () => { close(); choose(m); }); }))].filter(Boolean)), k === 'スタンプ' ? btn('自分の言葉でスタンプを作る', () => { close(); matSheet(Mat.make('seal', { s: 'ナイス！' })); }, 'wide') : '');
    };
    const s = sheet('図・素材・スタンプ', [seg(tabs, cur, show, '種類'), body], null, 'wide pick'); show(cur); $('.pick .seg [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function choose(m) { // スタンプは続けて押せる道具に、それ以外はページへ入れる
    if (m.g === 'スタンプ' || m.g === 'イラスト') { useStamp({ k: m.k, o: m.o || {} }); return Ed.setTool('stamp'); }
    const e = Mat.make(m.id, m.o); if (m.ask) return matSheet(e); put(e);
  }
  const put = async e => { await Mat.ready(e); const [w, hh] = Mat.size(e), k = e.mag || 1; delete e.mag; Ed.insert(e, w * k, hh * k); };
  function useStamp(s) { const S = Ed.S, key = JSON.stringify(s); S.stamp.cur = s; S.stamp.rec = [s, ...S.stamp.rec.filter(x => JSON.stringify(x) !== key)].slice(0, 9); Ed.saveSet(); }
  const mine = async () => await Store.get('kv', 'mine') || [];
  function mineTile(m, b) { const c = canvasOf(92, 74, 'mt'), g = c.getContext('2d'), k = Math.min(80 / (b[2] - b[0]), 62 / (b[3] - b[1]), 2); g.setTransform(2 * k, 0, 0, 2 * k, 92 - (b[0] + b[2]) * k, 74 - (b[1] + b[3]) * k); Ink.drawEls(g, m.els, 'white', getImg); return c; }
  async function register(els) {
    els = els.filter(e => e.t !== 'i'); if (!els.length) return toast('写真や画像は素材に登録できません'); const n = await promptBox('素材の名前', '素材', '登録する'); if (!n) return;
    const l = await mine(); l.unshift({ n, els }); await Store.put('kv', l, 'mine'); toast('登録しました。「＋」の「図・素材・スタンプ」から使えます');
  }

  /* ---- 素材の設定 ---- */
  function matSheet(e0, old) {
    let e = { ...e0, o: { ...e0.o } }; const isS = e.s === 'solid', M = isS ? null : Mat.def(e.k), prev = canvasOf(560, 330, 'gprev mprev'), form = h('div', { className: 'mform' });
    const draw = later(() => { const c = prev.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 560, 330); const [W, H] = isS ? [Graph.solid(e).w, Graph.solid(e).h] : Mat.size(e), k = Math.min(520 / W, 294 / H, isS ? 110 : 3); view = [(560 - W * k) / 2, (330 - H * k) / 2, k]; Ink.drawEl(c, { ...e, q: boxQ(view[0], view[1], W * k, H * k) }, 'white'); }); let view = [0, 0, 1];
    const set = (k, v) => { e = { ...e, o: { ...e.o, [k]: v } }; draw(); };
    const fields = isS ? [...({ prism: [['n', '底面の角の数', 'num', 3, 12]], pyramid: [['n', '底面の角の数', 'num', 3, 12]], frustum: [['n', '底面の角の数', 'num', 3, 12]] }[e.k] || []), ...(['cuboid', 'prism', 'pyramid', 'cylinder', 'cone'].includes(e.k) ? [['h', '高さ', 'rng', .3, 2.5, .05, e.k === 'cuboid' ? .9 : /pyr|cone/.test(e.k) ? 1 : 1.1]] : []), ...(e.k === 'cuboid' ? [['a', '横の長さ', 'rng', .3, 3, .05, 1.6]] : []), ...(/frustum/.test(e.k) ? [['top', '上の面の大きさ', 'rng', .1, 1.2, .05, .6]] : []), ['hid', 'かくれる線', 'sel', [['dash', '点線'], ['line', '実線'], ['none', 'なし']]]] : M.f || [];
    const build = () => some(form, fields.filter(f => !f.when || f.when(e.o)).map(([k, l, t, a, b, st, df]) => {
      const v = e.o[k] ?? df ?? M?.o?.[k];
      if (t === 'num') return range(l, a, b, st || 1, v ?? a, x => { set(k, x); });
      if (t === 'rng') return range(l, a, b, st, v, x => set(k, x)); if (t === 'tog') return toggle(l, v, x => { set(k, x); });
      if (t === 'sel') return h('div', { className: 'mf' }, h('span', {}, l), seg(a, v ?? a[0][0], x => { set(k, x); }, l));
      if (t === 'area') return field(l, v, x => set(k, x), { area: a || 5, cls: 'wide' }); if (t === 'table') return tableEditor(e.o, n => { e = { ...e, o: n }; draw(); });
      if (t === 'paint') return paintBar(); return field(l, v, x => set(k, x));
    }), isS ? toggle('面に色を付ける', e.fl, v => { e = { ...e, fl: v ? 1 : 0 }; draw(); }) : '', isS ? h('p', { className: 'note' }, '図をドラッグすると向きが変わります。') : '');
    let brush = '#ffb3a7'; function paintBar() { const b = h('div', { className: 'mf' }, h('span', {}, '図をタップして色を塗る')); const fill = () => { b.replaceChildren(b.firstChild, h('div', { className: 'pal' }, ['#ffb3a7', '#ffd77a', '#bfe8a5', '#9fd8f5', '#c9b8f2', '#f5b5dc', ''].map(c => h('button', { type: 'button', className: 'sw', 'aria-label': c || '色を消す', 'aria-pressed': String(brush === c), onclick: () => { brush = c; fill(); } }, h('i', { style: { background: c || 'linear-gradient(135deg,#fff 45%,#d92b2b 45% 55%,#fff 55%)' } }))))); }; fill(); return b; }
    if (isS) onDrag(prev, (dx, dy) => { e = { ...e, o: { ...e.o, yaw: (e.o.yaw ?? .5) + dx * .01, pitch: Math.max(-1.5, Math.min(1.5, (e.o.pitch ?? .32) + dy * .01)) } }; draw(); });
    else if (M.hit) prev.addEventListener('click', ev => { const r = prev.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width * 560 - view[0]) / view[2], y = ((ev.clientY - r.top) / r.height * 330 - view[1]) / view[2], id = M.hit(e.o, x, y); if (id == null) return; const col = { ...e.o.col }; if (brush && col[id] !== brush) col[id] = brush; else delete col[id]; set('col', col); });
    sheet((isS ? Graph.SOLIDS[e.k][0] : M.n) + 'の設定', [prev, form], close => [btn(old ? '変更する' : 'ページに入れる', () => {
      close(); if (!old) { if (M?.g === 'スタンプ') { useStamp({ k: e.k, o: e.o }); return Ed.setTool('stamp'); } return put(e); }
      Ed.swap(old.id, o => { const q = o.q, [w0, h0] = isS ? [Graph.solid(o).w, Graph.solid(o).h] : Mat.size(o), [w1, h1] = isS ? [Graph.solid(e).w, Graph.solid(e).h] : Mat.size(e), u = [(q[2] - q[0]) / w0 * w1, (q[3] - q[1]) / w0 * w1], v = [(q[6] - q[0]) / h0 * h1, (q[7] - q[1]) / h0 * h1]; return { ...o, o: e.o, fl: e.fl, q: [q[0], q[1], q[0] + u[0], q[1] + u[1], q[0] + u[0] + v[0], q[1] + u[1] + v[1], q[0] + v[0], q[1] + v[1]] }; });
    }, 'main')], 'wide'); build(); draw(); Mat.ready(e)?.then(draw);
  }
  function tableEditor(o, fn) { // 表の中身。行と列は後から増やせる
    let t = o.cells.map(r => r.slice()); const w = h('div', { className: 'tbled' }), out = () => fn({ ...o, cells: t.map(r => r.slice()) });
    const fill = () => { w.replaceChildren(h('div', { className: 'btns' }, btn('+ 行', () => { t.push(t[0].map(() => '')); fill(); out(); }), btn('− 行', () => { if (t.length > 1) t.pop(); fill(); out(); }), btn('+ 列', () => { t.forEach(r => r.push('')); fill(); out(); }), btn('− 列', () => { if (t[0].length > 1) t.forEach(r => r.pop()); fill(); out(); })), h('div', { className: 'tblw' }, h('div', { className: 'tblg', style: { 'grid-template-columns': `repeat(${t[0].length},minmax(64px,1fr))` } }, t.flatMap((r, i) => r.map((c, j) => h('input', { type: 'text', value: c, 'aria-label': `${i + 1} 行 ${j + 1} 列`, oninput: e => { t[i][j] = e.target.value; out(); } })))))); }; fill(); const tg = (k, l) => toggle(l, o[k], v => { o = { ...o, [k]: v }; out(); });
    return h('div', {}, w, h('div', { className: 'togs' }, tg('hr', '1 行目を見出しに'), tg('hc', '1 列目を見出しに')), range('文字の大きさ', 8, 40, 1, o.fs || 16, v => { o = { ...o, fs: v }; out(); }), range('行の高さ', 18, 120, 1, o.rh || 34, v => { o = { ...o, rh: v }; out(); }), range('列の幅', 24, 260, 2, o.cw || 90, v => { o = { ...o, cw: v }; out(); }));
  }
  const editable = e => e.s === 'graph' || e.s === 'axes' || e.s === 'solid' || (e.s === 'mat' && Mat.def(e.k)?.f);
  const edit = e => e.s === 'graph' || e.s === 'axes' ? graphSheet(e) : matSheet(e, e);
  return { graphSheet, picker, matSheet, edit, editable, register, useStamp, solidEl };
})();
