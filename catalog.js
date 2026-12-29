/* catalog.js: 素材の目録。図、絵、公式、グラフ、図形、道具を、名前や単元や学年でまとめてさがす。
   授業を作る AI やプログラムのための入口で、初めて使うときだけ読み込む(await Catalog.load())。
     Catalog.find('電流 磁界', { level: '中', kind: '図' })  → 合う順の一覧(id、名前、教科、単元、学年、種類)
     Catalog.get(id)                                        → 1 件の全部。変えられる項目と初めの値も入る
     Catalog.facets({ subject: '理科' })                     → どんな分類に何件あるか
     Catalog.el(id, { 変えたい項目 })                        → ページに置ける要素。await Catalog.put(id) なら今のページに入れる
   分類の言葉は fdata/tags.js。 */
const Catalog = (() => {
  const LV = { 小: '小学校', 中: '中学校', 高: '高校', 大: '大学' }, KIND = ['図', 'グラフ', '図形', '公式', '絵', '道具'];
  const NUMK = { 一: 1, 二: 2, 三: 3, 四: 4 };
  const fold = s => String(s).normalize('NFKC').toLowerCase().replace(/[一二三四](?=次|乗)/g, c => NUMK[c]).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s・,、。「」()'’\-−]/g, '');
  /* 分野から教科と科目を決める。ここにない分野は、素材の置き場所の教科のまま */
  const AREA = {}, area = (sub, a, s) => s.split(' ').forEach(f => { AREA[f] = [sub, a]; });
  area('理科', '物理', '電気 磁石 磁石と電流 力と運動 光 波 熱 原子 物理'); area('理科', '化学', '実験 物質 原子の構造 化学変化 有機化学 化学結合'); area('理科', '生物', '細胞 植物 人の体 遺伝 生態系 生物 発生 動物 進化 生物の観察'); area('理科', '地学', '天気 天体 大地 地学');
  area('社会', '地理', '地理 気候 地形 人口 都市 産業 文化 交通 国際関係 世界の地理 日本の地理'); area('社会', '歴史', '歴史'); area('社会', '公民', '公民 時事'); area('社会', '経済', '経済 会計'); area('社会', '法律', '法律'); area('社会', '防災', '防災');
  area('情報', '情報', '情報'); area('共通', '共通', '共通 表'); area('美術', '美術', '美術'); area('技術・家庭', '技術', '技術'); area('技術・家庭', '家庭科', '家庭科'); area('保健体育', '保健', '保健'); area('保健体育', '体育', '体育'); area('心理・教育', '心理', '心理'); area('音楽', '音楽', '音楽'); area('算数・数学', '数学', '数と計算 関数 微分 データの活用 変化と関係 方程式');
  const HOME = { '算数・数学': '数学', 地図: '社会', スポーツ: '保健体育', イラスト: '共通', スタンプ: '共通', '表・グラフ': '共通' };
  const FS = { 数学: ['算数・数学', '数学'], 物理: ['理科', '物理'], 化学: ['理科', '化学'], 生物: ['理科', '生物'], 地学: ['理科', '地学'], 情報: ['情報', '情報'], 地理: ['社会', '地理'], 歴史: ['社会', '歴史'], 公民: ['社会', '公民'], 経済: ['社会', '経済'], 法律: ['社会', '法律'], '心理・教育': ['心理・教育', '心理'] };
  const formSub = r => FS[r.s] || (/英語/.test(r.f) ? ['英語', '英語'] : r.s === '国語・英語' ? ['国語', '国語'] : /音楽/.test(r.f) ? ['音楽', '音楽'] : /体育/.test(r.f) ? ['保健体育', '体育'] : /美術/.test(r.f) ? ['美術', '美術'] : ['技術・家庭', '家庭科']);
  const ILL = { 理科: '植物 動物 天気・宇宙 理科・実験 電気の記号 からだのつくり', 保健体育: 'スポーツ・遊び', 音楽: '音楽' }, illSub = g => Object.keys(ILL).find(s => ILL[s].split(' ').includes(g)) || '共通';
  const TOOL = ['共通', '算数・数学', '理科', '国語・英語', '社会', '音楽', '情報', '共通'];
  /* 同じ意味の言葉。どれかでさがすと、ほかの言葉でも見つかる */
  const SAME = '磁場 磁界|2次関数 放物線|円錐 円すい|角錐 角すい|三平方の定理 ピタゴラスの定理|確率 場合の数|力のつり合い つり合い|食物連鎖 食物網|天気図 気圧配置|回路 電気回路|消化 消化と吸収|腎臓 じん臓|細胞分裂 体細胞分裂|元素記号 周期表|等加速度 等加速度運動|組織図 しくみ|イオン 電離|1次方程式 等式の性質|県 都道府県|温暖化 地球温暖化|フローチャート 流れ図 流れの図|年表 時代区分|国連 国際連合|ip-t v-t|三角比 sincostan|選挙 比例代表|為替 円高|物価 インフレ|てんびん 天秤|模試 テスト|顕性 優性|潜性 劣性|気候帯 気候区分|ばね フックの法則|溶解度曲線 溶解度|水溶液 水溶液の濃度'.split('|').map(g => g.split(' ').map(fold));
  let rows = [], graphs = '', shapes = '', job = null, all = null, by = null, vocab = null; const wd = new Map(); // 素材の一覧の検索で使う言葉

  const need = (raw, n) => raw.trim().split('\n').map(l => { const c = l.split('|'); while (c.length < n) c.push(''); return c; });
  const tagsFor = () => { // キー → [見出しの値, 行の一覧]
    const m = new Map(); let hd = null;
    for (const l of rows) { if (l.startsWith('## ')) { hd = l.slice(3).split('|'); continue; } const c = l.split('|'); for (const k of c[0].split(',')) { const i = k.indexOf(':'), key = hd[0] + '|' + (i < 0 ? k : k.slice(0, i)); (m.get(key) || m.set(key, []).get(key)).push({ p: i < 0 ? '' : k.slice(i + 1), lv: c[1] || '', un: c[2] || '', w: c[3] || '', ty: c[4] || '', hd }); } }
    for (const l of rows) if (l.startsWith('## ')) { const h = l.slice(3).split('|'); m.set('#' + h[0], h); } return m;
  };
  const opts = d => (d?.f || []).filter(f => f[2] !== 'paint').map(([k, t, ty, a, b, st]) => ({ key: k, label: t, type: ty, ...(ty === 'sel' && Array.isArray(a) ? { choices: a.map(x => Array.isArray(x) ? x : [x, x]) } : (ty === 'num' || ty === 'rng') && a != null ? { min: a, max: b, ...(ty === 'rng' && st ? { step: st } : {}) } : {}) }));
  const lvs = s => [...s].filter(c => LV[c]);

  function build() {
    const T = tagsFor(), out = [], used = new Set(), uid = s => { let k = s, n = 2; while (used.has(k)) k = s + '#' + n++; used.add(k); return k; };
    const PREF = m => m.k === 'jm' && /都道府県/.test(m.sub) ? [m.n === '北海道' ? '北海道庁' : m.n + (m.n === '東京' ? '都' : /^(大阪|京都)$/.test(m.n) ? '府' : '県')] : [];
    const cnt = {}; for (const m of Mat.list) cnt[m.k] = (cnt[m.k] || 0) + 1;
    const formOf = new Map(); for (const r of Fml.all) if (r.g?.[0] === '&') { const q = r.g.slice(1).split('?')[0], i = q.indexOf(':'), k = i < 0 ? q : q.slice(0, i), m = Mat.list.find(m => m.k === k && (i < 0 || m.n === q.slice(i + 1))); if (m) (formOf.get(m) || formOf.set(m, []).get(m)).push(r.n); }
    for (const m of Mat.list) {
      const sec = `${m.g}/${m.sub || ''}`, hd = T.get('#' + sec) || [sec, '図解', '小中高大', '共通>' + (m.sub || m.g)], R = (T.get(sec + '|' + m.k) || []).filter(r => m.n.startsWith(r.p)), last = f => R.reduce((a, r) => r[f] || a, '');
      const [field, unit] = (last('un') || hd[3]).split('>'), [sub, ar] = AREA[field] || [m.g === '算数・数学' ? m.g : HOME[m.g] || m.g, HOME[m.g] || m.g], n = m.n.replace(/\n/g, '');
      out.push({ id: uid(`図/${m.k}${cnt[m.k] > 1 ? '/' + n : ''}`), kind: '図', name: n, subject: sub, area: ar, field, unit: unit || field, levels: lvs(last('lv') || hd[2]), type: last('ty') || hd[1], place: sec, words: [...new Set([...PREF(m), ...(m.w || "").split(" ").filter(Boolean), ...R.flatMap(r => r.w.split(' ')).filter(Boolean)])], formulas: formOf.get(m), src: { k: m.k, o: m.o || {} } }); wd.set(m, out[out.length - 1]);
    }
    for (const [n, f, lv, un, w, dim, look] of need(graphs, 7)) { const [field, unit] = un.split('>'), a = AREA[field] || ['算数・数学', '数学']; out.push({ id: uid('グラフ/' + n), kind: 'グラフ', name: n, subject: a[0], area: a[1], field, unit, levels: lvs(lv), type: 'グラフ', place: 'グラフと座標軸', words: w.split(' ').filter(Boolean), src: { f: f ? f.split(';') : [], dim: +dim || 2, look } }); }
    const SH = new Map(need(shapes, 4).flatMap(([k, ...r]) => k.split(',').map(x => [x, r])));
    for (const [k, n] of [...Object.entries(Mat.PLANE).map(([k, p]) => ['p:' + k, p[0]]), ...Object.entries(Graph.SOLIDS).map(([k, s]) => ['s:' + k, s[0]])]) { const [lv, un, w] = SH.get(k) || ['小中高', '図形', '']; out.push({ id: uid('図形/' + n), kind: '図形', name: n, subject: '算数・数学', area: '数学', field: '図形', unit: un, levels: lvs(lv), type: k[0] === 'p' ? '平面図形' : '立体図形', place: '図形', words: w.split(' ').filter(Boolean), src: { s: k } }); }
    Fml.all.forEach(r => { const [sub, ar] = formSub(r); out.push({ id: uid(`公式/${r.s}/${r.n}`), kind: '公式', name: r.n, subject: sub, area: ar, field: r.f, unit: r.f, levels: lvs(r.lv), type: r.ty, place: `公式集/${r.s}/${r.f}`, words: [], text: Fml.plain(r.x || '').replace(/↵/g, ' '), tex: r.t, hasFigure: !!r.g, src: { r } }); });
    Kokugo.all.forEach(r => out.push({ id: uid(`例文/${r.k}/${r.n}`), kind: '例文', name: r.n, subject: '国語', area: '国語', field: r.k, unit: r.g || r.k, levels: lvs(r.lv), type: '例文', place: '国語の例文/' + r.k, words: [r.by, r.ki].filter(Boolean), text: r.s.map(Kokugo.bare).join(' '), src: { k: 'tate', o: Kokugo.make(r) } }));
    for (const x of Mat.ills?.list || []) out.push({ id: uid('絵/' + x.id), kind: '絵', name: x.n, subject: illSub(x.g), area: illSub(x.g), field: 'イラスト', unit: x.g, levels: lvs('小中高大'), type: '絵', place: 'イラスト/' + x.g, words: [...new Set(String(x.t).split(' ').filter(Boolean))], src: { i: x.id } });
    for (const t of Kit.T) out.push({ id: uid('道具/' + t[0]), kind: '道具', name: t[2], subject: TOOL[t[1]] || '共通', area: TOOL[t[1]] || '共通', field: '道具', unit: '教科の道具', levels: lvs('小中高大'), type: '道具', place: '教科の道具', words: [], text: t[3], src: { t: t[0] } });
    for (const e of out) { e._n = fold(e.name); e._w = e.words.map(fold); e._u = fold(e.unit + ' ' + e.field); e._p = fold([e.subject, e.area, e.place, e.type].join(' ')); e._x = fold([e.text || '', ...(e.formulas || [])].join(' ')); if (e.kind === '図') e._s = [e._n, ...e._w, e._u].join('\n'); e._all = [e._n, ...e._w, e._u, e._p, e._x].join('\n'); }
    for (const [m, e] of wd) wd.set(m, e._s); return out;
  }
  const load = () => job = job || Promise.all([script('fdata/tags.js'), script('kokugo.js'), Mat.extra(), Mat.loadIll().catch(() => {}), Fml.load()]).then(() => { all = build(); by = new Map(all.map(e => [e.id, e])); return all.length; }).catch(e => { job = null; throw e; });

  /* 続けて書いた言葉は、目録にある言葉で長いほうから切り分ける */
  const words = () => vocab = vocab || new Set(all.flatMap(e => e.kind === '絵' ? [e._n] : [e._n, ...e._w, fold(e.unit), fold(e.field)]).concat(SAME.flat()).filter(w => w.length > 1));
  const strong = t => all.some(e => e._n.includes(t) || e._u.includes(t) || e._w.some(w => w === t || (t.length > 2 && w.includes(t)))), hira = t => /^[ぁ-ん]+$/.test(t);
  function cut(t) { // 切り分けた言葉の一覧。目録にない言葉も残して、どれだけ合ったかの計算に使う
    if (t.length < 3) return [t]; const V = words(), out = [], ok = w => hira(w) ? w.length > 2 && V.has(w) : V.has(w) || (!/[ぁ-ん]/.test(w) && w.length > 1 && strong(w)); let i = 0, rest = ''; const flush = () => { for (const r of rest.split(/[ぁ-ん]+/)) if (r.length > 1 || /[一-龠]/.test(r)) out.push(r); rest = ''; };
    while (i < t.length) { let j = Math.min(t.length, i + 14); while (j - i > 1 && !(ok(t.slice(i, j)) && !(i === 0 && j === t.length))) j--; if (j - i > 1) { flush(); out.push(t.slice(i, j)); i = j; } else rest += t[i++]; } flush();
    const whole = strong(t) || SAME.some(g => g.includes(t)); return whole && (!/[のとや]/.test(t) || !out.length) ? [t] : whole || (out.length > 1 && all.some(e => e._x.includes(t))) ? [t, ...out] : out.length ? out : [t];
  }
  const LEVEL = { 小学校: '小', 小学生: '小', 小学: '小', 中学校: '中', 中学生: '中', 中学: '中', 高校: '高', 高校生: '高', 高等学校: '高', 大学: '大', 大学生: '大' }, KINDW = { 図: '図', 図解: '図', イラスト: '絵', 絵: '絵', 公式: '公式', 定理: '公式', グラフ: 'グラフ' }, STOP = new Set('について 説明 授業 教える 素材 材料 使える ほしい 仕組み しくみ の と を は が に で や も へ する した とは 関係 問題 単元 解説 求め方 やり方 方法 性質'.split(' ').map(fold));
  const asLv = v => { const L = [].concat(v || []).flatMap(x => LEVEL[x] ? [LEVEL[x]] : lvs(String(x))); return L.length ? L : null; };
  function filt(o) { const L = asLv(o.level), K = o.kind && [].concat(o.kind), is = (e, k, ...f) => !o[k] || [].concat(o[k]).some(v => f.some(x => fold(e[x]).includes(fold(v)))); return e => (!L || e.levels.some(l => L.includes(l))) && (!K || K.includes(e.kind)) && is(e, 'subject', 'subject', 'area') && is(e, 'unit', 'unit', 'field') && is(e, 'type', 'type') && is(e, 'place', 'place'); }
  const brief = (e, score) => ({ id: e.id, name: e.name, kind: e.kind, subject: e.subject, area: e.area, field: e.field, unit: e.unit, levels: e.levels.map(l => LV[l]), type: e.type, ...(e.formulas ? { formulas: e.formulas } : {}), ...(score == null ? {} : { score: Math.round(score * 10) / 10 }) });
  function find(q = '', o = {}) {
    if (!all) throw new Error('先に await Catalog.load() を呼んでください'); const ok = filt(o); let lv = null, kd = null; const T = [];
    for (const w of String(q).split(/[\s　、,。・/?？!！]+/).filter(Boolean)) { if (LEVEL[w]) { lv = LEVEL[w]; continue; } if (KINDW[w]) { kd = KINDW[w]; if (w !== '定理') continue; } for (const p of cut(fold(w.replace(/(について|の説明|の図|を教える|の授業|の仕組み|のしくみ|の求め方|のやり方|の方法)$/, '')))) if (p && !STOP.has(p)) T.push(p); }
    const L = all.filter(ok); if (!T.length) return L.filter(e => (!lv || e.levels.includes(lv)) && (!kd || e.kind === kd)).slice(0, o.limit || 20).map(e => brief(e));
    const one = (e, t) => e._n === t ? 12 : e._w.includes(t) ? 9 : e._n.startsWith(t) ? 8 : e._n.includes(t) ? 7 : e._u.includes(t) ? 6 : t.length > 1 && e._w.some(w => w.includes(t)) ? 4.5 : e._p.includes(t) ? 3 : e._x.includes(t) ? 2 : 0;
    const G = [...new Set(T)].map(t => { const alt = SAME.filter(g => g.includes(t)).flat().filter(x => x !== t), v = new Map(); let n = 0; for (const e of L) { let s = one(e, t); for (const a of alt) s = Math.max(s, one(e, a) * .8); if (s) { v.set(e, s); n++; } } return { v, w: Math.log(1 + L.length / (n + 1)) }; }), W = G.reduce((a, g) => a + g.w, 0) || 1;
    const S = []; for (const e of L) { let s = 0, hit = 0; for (const g of G) { const x = g.v.get(e); if (x) { s += x * g.w; hit += g.w; } } if (!s) continue; s = s / W * (.4 + .6 * hit / W); if (lv) s *= e.levels.includes(lv) ? 1.15 : .6; if (kd) s *= e.kind === kd || (kd === 'グラフ' && e.type === 'グラフ') ? 1.4 : .75; s *= { 図: 1.12, グラフ: 1.1, 絵: .7 }[e.kind] || 1; S.push([s, e, hit / W]); }
    return S.sort((a, b) => b[0] - a[0]).slice(0, o.limit || 20).map(([s, e, m]) => ({ ...brief(e, s), match: Math.round(m * 100) / 100 }));
  }
  function get(id) {
    const e = by?.get(id); if (!e) return null; const d = e.src.k && Mat.def(e.src.k), r = { ...brief(e), place: e.place, words: e.words };
    if (e.text) r.text = e.text; if (e.tex) { r.tex = e.tex; r.hasFigure = e.hasFigure; } if (e.src.f) { r.formulas = e.src.f; r.dim = e.src.dim; } if (d) { r.options = opts(d); r.values = { ...(d.o || {}), ...e.src.o }; } if (e.kind === '公式') r.options = [{ key: 'show', label: '出し方', type: 'sel', choices: [['f', '式だけ'], ['n', '名前と式'], ['a', '名前、式、説明'], ['g', '図だけ']] }]; return r;
  }
  function facets(o = {}, keys = ['kind', 'subject', 'area', 'field', 'unit', 'type', 'levels']) { const L = all.filter(filt(o)), r = { total: L.length }; for (const k of keys) { const c = {}; for (const e of L) for (const v of [].concat(e[k])) c[LV[v] || v] = (c[LV[v] || v] || 0) + 1; r[k] = Object.fromEntries(Object.entries(c).sort((a, b) => b[1] - a[1])); } return r; }

  /* ページに置ける要素にする。w と hh は初めの大きさ */
  function el(id, o = {}) {
    const e = by?.get(id); if (!e) return null; const s = e.src;
    if (s.k) return Mat.make(s.k, { ...s.o, ...o }); if (s.i) return Mat.make('ill', { i: s.i, ...o }); if (s.r) return Fml.el(s.r, o.show || (s.r.t ? 'f' : 'a')); if (s.s) return Ins.shapeEl(s.s);
    if (s.f) { const L = Object.fromEntries((s.look || '').split(',').filter(Boolean).map(x => x.split('='))), g = Ins.axes(s.dim, L); return { t: 'h', s: 'graph', dim: s.dim, g, fs: (o.f || s.f).map((f, i) => ({ f, c: ['#1f3fd1', '#d92b2b', '#12805c'][i % 3] })), pr: { a: 1, p: 1, q: 1, ...(o.pr || {}) }, c: '#1f3fd1', w: 2.6 }; }
    return null;
  }
  function at(id, o, x, y, w) { // 左上 (x, y)、幅 w に置いた要素。縦横の比はそのまま
    const e = el(id, o); if (!e) return null; if (e.t === 'h' && e.q) { let a = 1e9, b = 1e9, c = -1e9; for (let i = 0; i < e.q.length; i += 2) { a = Math.min(a, e.q[i]); c = Math.max(c, e.q[i]); b = Math.min(b, e.q[i + 1]); } const k = w / (c - a); return { ...e, q: e.q.map((v, i) => i % 2 ? y + (v - b) * k : x + (v - a) * k) }; }
    const [W, H] = size(e), h = H * w / W; return { ...e, q: [x, y, x + w, y, x + w, y + h, x, y + h] };
  }
  const size = e => { if (e.t === 'm') return Mat.size(e); if (e.s === 'graph') { const g = e.g; return [340, e.dim === 1 ? 96 : e.dim === 3 || !g.eq ? 340 : 340 * Math.max(.3, Math.min(3, (g.y1 - g.y0) / (g.x1 - g.x0)))]; } if (e.s === 'solid') { const s = Graph.solid(e); return [s.w * 60, s.h * 60]; } return [160, 160]; };
  async function put(id, o) { await load(); const e = by.get(id); if (!e) return false; if (e.src.t) { Kit.open(e.src.t); return true; } const x = el(id, o); if (x.t === 'm') await Mat.ready(x); if (x.q) { Ed.pasteEls([x]); return true; } const [w, h] = size(x); Ed.insert(x, w, h); return true; }

  /* 外の AI に渡す書き出し。1 件 1 行の JSON */
  const dump = () => all.map(e => { const { place, words, text, tex, options, values, dim } = get(e.id); return { ...brief(e), place, words, ...(text ? { text } : {}), ...(tex ? { tex } : {}), ...(dim ? { dim } : {}), ...(e.src.f ? { formulas: e.src.f } : {}), ...(options?.length && e.kind === '図' ? { options: options.map(x => x.key + ':' + x.label) } : {}) }; });
  return { load, find, get, facets, el, at, size, put, dump, KIND, get all() { return all; }, wordsOf: m => wd.get(m) || '', tags: s => { rows = s.trim().split('\n'); }, graphs: s => { graphs = s; }, shapes: s => { shapes = s; } };
})();
