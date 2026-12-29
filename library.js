/* library.js: 本棚(ノートの一覧、フォルダー、検索、作成)と起動処理 */
const COVERS = ['#1f3fd1', '#e23d3d', '#f2b705', '#17876a', '#f07ba0', '#2b2f38', '#58b4e0', '#ef7f1a'];
const PATS = ['band', 'dots', 'stripe', 'wave', 'plain'];
const SIZES = { p: [794, 1123], l: [1123, 794], w: [1280, 720], q: [1024, 768], bp: [688, 971], bl: [971, 688], a3: [1587, 1123], s: [900, 900] }, SIZE_LIST = [['p', 'A4 縦'], ['l', 'A4 横'], ['w', '16:9'], ['q', '4:3'], ['bp', 'B5 縦'], ['bl', 'B5 横'], ['a3', 'A3 横'], ['s', '正方形']];
function paperPicker(bg, fn) {
  const box = h('div', { className: 'papers' }), draw = () => box.replaceChildren(...Ink.TEMPLATES.map(([t, l]) => { const c = h('canvas', { width: 150, height: 190 }), g = c.getContext('2d'); g.scale(150 / 420, 150 / 420); Ink.drawPaper(g, { t, paper: bg.paper }, 420, 532); return h('button', { type: 'button', 'aria-pressed': String(bg.t === t), onclick: () => { bg = { ...bg, t }; fn(bg); draw(); } }, c, h('span', {}, l)); }));
  draw(); return h('div', {}, seg([['white', '白'], ['cream', 'クリーム'], ['green', '黒板'], ['black', '黒']], bg.paper || 'white', v => { bg = { ...bg, paper: v }; fn(bg); draw(); }, '紙の色'), box);
}
async function pdfPages(file, noteId) {
  const msg = h('p', {}, '開いています'), s = sheet('PDF を読み込んでいます', msg, null, 'small');
  try {
    const d = await openPdf(await file.arrayBuffer()), dims = [];
    for (let i = 1; i <= d.numPages; i++) { msg.textContent = `${i} / ${d.numPages} ページ`; const v = (await d.getPage(i)).getViewport({ scale: 4 / 3 }); dims.push([v.width, v.height]); }
    d.destroy(); const b = await Store.addBlob(new Blob([file], { type: 'application/pdf' })), out = [];
    for (const [i, [w0, h0]] of dims.entries()) { const k = Math.max(w0, h0) > 1600 || Math.max(w0, h0) < 700 ? 1123 / Math.max(w0, h0) : 1, p = { id: Ink.uid(), note: noteId, w: w0 * k, h: h0 * k, bg: { t: 'pdf', b, n: i + 1 }, els: [], mark: false, u: 0 }; Store.pages.set(p.id, p); await Store.savePage(p); out.push(p); }
    s.close(); return out;
  } catch (e) { s.close(); toast(e.name === 'PasswordException' ? 'パスワード付きの PDF は開けません' : 'この PDF は開けませんでした'); return null; }
}
const Lib = (() => {
  let tab = 'all', q = '', sort = 'u';
  const day = t => { const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString() ? `今日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` : `${d.getFullYear() === n.getFullYear() ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()}`; };
  const norm = s => s.normalize('NFKC').toLowerCase();
  const mkNote = o => ({ id: Ink.uid(), k: 'n', title: '無題のノート', cover: { c: COVERS[0], p: 'band' }, folder: tab !== 'all' && tab !== 'star' && tab !== 'trash' ? tab : null, star: false, trash: 0, created: Date.now(), pages: [], gone: [], ...o });
  async function create(note, pages) { for (const p of pages) { p.note = note.id; Store.pages.set(p.id, p); await Store.savePage(p); } note.pages = pages.map(p => ({ id: p.id, u: p.u, x: p.els.filter(e => e.t === 't').map(e => Ink.plainText(e.s)).join(' ') })); await Store.saveNote(note); return note; }
  const blank = (size, bg) => ({ id: Ink.uid(), note: '', w: SIZES[size][0], h: SIZES[size][1], bg, els: [], mark: false, u: 0 });

  function newSheet() {
    let bg = { t: 'line', paper: 'white' }, size = 'p'; const cover = { c: COVERS[Math.floor(Math.random() * COVERS.length)], p: 'band' }, name = h('input', { id: 'newName', type: 'text', placeholder: '例: 数学 二次関数', maxlength: '80', 'aria-label': 'ノート名' });
    const cs = h('div', { className: 'covers' }), dc = () => cs.replaceChildren(...COVERS.map(c => h('button', { type: 'button', className: 'sw', 'aria-label': '表紙の色', 'aria-pressed': String(c === cover.c), onclick: () => { cover.c = c; dc(); } }, h('i', { style: { background: c } }))), ...PATS.map(p => h('button', { type: 'button', className: 'cov mini', 'data-p': p, 'aria-label': '表紙の柄', 'aria-pressed': String(p === cover.p), style: { '--c': cover.c }, onclick: () => { cover.p = p; dc(); } }))); dc();
    sheet('新しいノート', [name, h('h3', {}, '表紙'), cs, h('h3', {}, '紙の大きさ(後からでも変えられます)'), seg(SIZE_LIST, size, v => { size = v; }, '紙の大きさ'), h('h3', {}, '用紙'), paperPicker(bg, b => { bg = b; })], close => [btn('作成する', async () => { close(); const n = await create(mkNote({ title: name.value.trim() || '無題のノート', cover }), [blank(size, bg)]); Ed.open(n.id); }, 'main')], 'wide');
  }
  async function importFile(files) {
    let last = null;
    for (const f of files) {
      if (/\.json$/i.test(f.name)) { try { const n = await readBackup(await f.text()); toast(`${n} 冊のノートを読み込みました`); } catch { toast('バックアップを読み込めませんでした'); } }
      else if (f.type.startsWith('image/')) { const n = await create(mkNote({ title: f.name.replace(/\.\w+$/, '') }), [blank('p', { t: 'plain', paper: 'white' })]); const im = new Image(); im.src = URL.createObjectURL(f); try { await im.decode(); } catch { toast('この画像は読み込めませんでした'); await Store.destroy(n.id); continue; } const c = h('canvas'), k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const r = c.width / c.height, b = await Store.addBlob(await toBlob(c, 'image/jpeg', .9)), p = await Store.getPage(n.pages[0].id), w = Math.min(714, 1040 * r); p.els = [{ id: Ink.uid(), t: 'i', b, q: [(794 - w) / 2, 40, (794 + w) / 2, 40, (794 - w) / 2, 40 + w / r], ts: Date.now() }]; await Store.savePage(p); last = n; }
      else { const n = mkNote({ title: f.name.replace(/\.pdf$/i, ''), cover: { p: 'page' } }), ps = await pdfPages(f, n.id); if (ps) { await create(n, ps); last = n; } }
    }
    draw(); if (last && files.length === 1) Ed.open(last.id);
  }
  function noteMenu(e, n) {
    const a = e.currentTarget;
    if (n.trash) return menu(a, [{ i: 'undo', t: '本棚に戻す', fn: () => { n.trash = 0; Store.saveNote(n, true); } }, { i: 'trash', t: '完全に削除', danger: true, fn: async () => { if (await confirmBox('完全に削除しますか', `「${n.title}」は元に戻せなくなります。`, '削除する', true)) Store.destroy(n.id); } }]);
    menu(a, [{ i: 'pen', t: '名前を変える', fn: async () => { const t = await promptBox('ノート名', n.title); if (t) { n.title = t; Store.saveNote(n); } } }, { i: n.star ? 'starf' : 'star', t: n.star ? 'お気に入りを外す' : 'お気に入り', fn: () => { n.star = !n.star; Store.saveNote(n, true); } }, { i: 'folder', t: 'フォルダーへ移動', fn: () => moveSheet(n) }, { i: 'book', t: '表紙を変える', fn: () => coverSheet(n) },
      { i: 'copy', t: '複製', fn: async () => { const ps = []; for (const r of n.pages) { const p = await Store.getPage(r.id); if (p) ps.push({ ...p, id: Ink.uid(), els: p.els.slice() }); } await create({ ...structuredClone(n), id: Ink.uid(), title: n.title + ' のコピー', created: Date.now(), gone: [] }, ps); toast('複製しました'); } },
      { i: 'share', t: 'バックアップを保存', fn: async () => saveFile(n.title + '.json', await makeBackup([n])) }, '-', { i: 'trash', t: 'ゴミ箱に入れる', danger: true, fn: () => { n.trash = Date.now(); Store.saveNote(n, true); toast('ゴミ箱に入れました', '元に戻す', () => { n.trash = 0; Store.saveNote(n, true); }); } }]);
  }
  function coverSheet(n) { const c = { ...n.cover }, b = h('div', { className: 'covers' }), d = () => b.replaceChildren(...COVERS.map(x => h('button', { type: 'button', className: 'sw', 'aria-label': '表紙の色', 'aria-pressed': String(x === c.c), onclick: () => { c.c = x; if (c.p === 'page') c.p = 'band'; d(); } }, h('i', { style: { background: x } }))), ...PATS.map(p => h('button', { type: 'button', className: 'cov mini', 'data-p': p, 'aria-label': '表紙の柄', 'aria-pressed': String(p === c.p), style: { '--c': c.c || COVERS[0] }, onclick: () => { c.p = p; c.c = c.c || COVERS[0]; d(); } })), btn('1 ページ目を表紙にする', () => { c.p = 'page'; d(); }, c.p === 'page' ? 'main' : '')); d(); sheet('表紙を変える', b, close => [btn('変更する', () => { n.cover = c; Store.saveNote(n, true); close(); }, 'main')], 'small'); }
  function moveSheet(n) { const s = sheet('フォルダーへ移動', h('div', { className: 'menu' }, [{ id: null, title: 'フォルダーなし' }, ...Store.live('f')].map(f => h('button', { type: 'button', onclick: () => { n.folder = f.id; Store.saveNote(n, true); s.close(); } }, icon('folder'), h('span', {}, f.title), n.folder === f.id ? icon('check') : null)), h('button', { type: 'button', onclick: async () => { s.close(); const f = await addFolder(); if (f) { n.folder = f.id; Store.saveNote(n, true); } } }, icon('plus'), h('span', {}, '新しいフォルダー'))), null, 'small'); }
  async function addFolder() { const t = await promptBox('新しいフォルダー', '', '作成'); if (!t) return; const f = { id: Ink.uid(), k: 'f', title: t }; await Store.saveNote(f); return f; }
  const folderMenu = (e, f) => menu(e.currentTarget, [{ i: 'pen', t: '名前を変える', fn: async () => { const t = await promptBox('フォルダー名', f.title); if (t) { f.title = t; Store.saveNote(f); } } }, { i: 'trash', t: 'フォルダーを削除', danger: true, fn: async () => { if (await confirmBox('フォルダーを削除しますか', '中のノートは消えず、「すべて」に残ります。', '削除する', true)) { for (const n of Store.live('n')) if (n.folder === f.id) { n.folder = null; Store.saveNote(n, true); } tab = 'all'; Store.destroy(f.id); } } }]);
  const libMenu = e => menu(e.currentTarget, [{ i: 'share', t: 'すべてバックアップ', fn: async () => { const l = Store.live('n').filter(n => !n.trash); if (!l.length) return toast('ノートがまだありません'); toast('バックアップを作っています'); const d = new Date(); saveFile(`手書きノート-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`, await makeBackup(l)); } }, { i: 'paste', t: 'バックアップから戻す', fn: async () => importFile(await pickFile('.json,application/json')) }, { i: 'folder', t: '新しいフォルダー', fn: addFolder }, { i: 'down', t: sort === 'u' ? '名前順に並べる' : '新しい順に並べる', fn: () => { sort = sort === 'u' ? 't' : 'u'; draw(); } }, { i: 'graph', t: 'サンプルを開く', fn: samples }]);

  let cards = new Map();
  function cover(n) {
    const c = h('div', { className: 'cov', 'data-p': n.cover.p, style: { '--c': n.cover.c || '#fff' } });
    if (n.cover.p === 'page') { const im = h('img', { alt: '' }); c.append(im); if (n.pages[0]) thumb(n.pages[0].id).then(d => { if (d) im.src = d; }); } else c.append(h('span', { className: 'lab' }, n.title));
    return c;
  }
  function draw() {
    if (!$('#ed').hidden) return;
    const fs = Store.live('f').sort((a, b) => a.title.localeCompare(b.title, 'ja')), all = Store.live('n'); if (!['all', 'star', 'trash'].includes(tab) && !fs.some(f => f.id === tab)) tab = 'all';
    const t = (id, l, ic) => h('button', { type: 'button', 'aria-pressed': String(tab === id), onclick: () => { tab = id; draw(); } }, icon(ic), l);
    $('#tabs').replaceChildren(t('all', 'すべて', 'book'), t('star', 'お気に入り', 'star'), ...fs.map(f => t(f.id, f.title, 'folder')), t('trash', 'ゴミ箱', 'trash'), h('button', { type: 'button', 'aria-label': '新しいフォルダー', onclick: addFolder }, icon('plus')));
    const nq = norm(q.trim()), hits = n => { if (!nq) return ''; if (norm(n.title).includes(nq)) return ''; const i = n.pages.findIndex(p => norm(p.x || '').includes(nq)); return i < 0 ? null : i; };
    let list = all.filter(n => tab === 'trash' ? n.trash : !n.trash && (tab === 'all' || (tab === 'star' ? n.star : n.folder === tab))).map(n => [n, hits(n)]).filter(x => x[1] !== null);
    list.sort((a, b) => sort === 'u' ? b[0].u - a[0].u : a[0].title.localeCompare(b[0].title, 'ja', { numeric: true }));
    const sh = $('#shelf'), folder = fs.find(f => f.id === tab);
    if (!all.length) return sh.replaceChildren(h('div', { className: 'empty' }, h('div', { className: 'stack' }, ['wave', 'dots', 'band'].map((p, i) => h('div', { className: 'cov', 'data-p': p, style: { '--c': COVERS[[2, 4, 0][i]] } }, p === 'band' ? h('span', { className: 'lab' }, '最初の 1 冊') : null))), h('div', {}, h('h2', {}, '最初のノートを作りましょう'), h('p', {}, 'ノートはこの端末の中だけに保存されます。'), h('div', { className: 'btns' }, btn('新しいノート', newSheet, 'main'), btn('PDF を開く', async () => importFile(await pickFile('application/pdf,.pdf'))), btn('サンプルを開く', samples)))));
    const make = [tab !== 'trash' && !nq ? h('div', { className: 'card' }, h('button', { type: 'button', className: 'open', onclick: newSheet }, h('div', { className: 'cov new' }, icon('plus'))), h('div', { className: 'meta' }, h('b', {}, '新しいノート'))) : null, ...list.map(([n, hit]) => h('div', { className: 'card' }, h('button', { type: 'button', className: 'open', 'aria-label': n.title + ' を開く', onclick: () => n.trash ? toast('本棚に戻すと開けます') : Ed.open(n.id, hit === '' ? undefined : hit) }, cover(n)), h('div', { className: 'meta' }, h('div', {}, h('b', {}, n.title), h('small', {}, hit === '' ? `${day(n.u)}・${n.pages.length}p` : `${hit + 1} ページ目に一致`)), n.star ? icon('starf') : null, ib('more', n.title + ' の操作', e => noteMenu(e, n)))))];
    sh.replaceChildren(folder ? h('div', { className: 'fhead' }, h('h2', {}, folder.title), ib('more', 'フォルダーの操作', e => folderMenu(e, folder))) : '', h('div', { className: 'gridn' }, make.filter(Boolean)), !list.length ? h('p', { className: 'none' }, nq ? '一致するノートはありません。' : tab === 'trash' ? 'ゴミ箱は空です。' : tab === 'star' ? 'お気に入りにしたノートがここに並びます。' : 'このフォルダーは空です。') : '');
  }

  /* サンプル。開くたびに新しい 1 冊を作るので、書きこんでも元は変わらない */
  function samples() {
    const s = sheet('サンプルを開く', h('div', { className: 'menu' }, [['play', '演奏「トルコ行進曲」', '全曲の楽譜。▶ で両手の演奏', () => lesson('turca')], ['play', '音楽「ピアノで学ぶドレミと和音」', '9 ページ。鍵盤と楽譜の音が鳴る', () => lesson('music')], ['globe', '地理「日本の気候」', '8 ページ。導入からまとめまで', () => lesson('geo')], ['cube', '理科「地震のしくみと備え」', '6 ページ。能登半島地震を題材に', () => lesson('quake')], ['graph', '公式の成り立ち', '5 本。円の面積、三平方、解の公式など', derive], ['book', '歴史「明治維新」', '4 ページ。改革と話し合い', () => lesson('meiji')], ['text', '英語「現在完了形」', '3 ページ。会話、図、練習', () => lesson('english')], ['graph', '数学「二次関数の解説」', '1 ページ。グラフと式の説明', sample]].map(([i, t, d, fn]) => h('button', { type: 'button', onclick: () => { s.close(); fn(); } }, icon(i), h('span', {}, t, h('small', { style: { display: 'block', color: 'var(--sub)' } }, d))))), null, 'small');
  }
  const derive = () => { const s = sheet('公式の成り立ち', h('div', { className: 'menu' }, [['circle', '円の面積はなぜ πr²？', '小学 6 年・中学 1 年。3 ページ'], ['pyth', '三平方の定理', '中学 3 年。4 ページ'], ['quad', '解の公式', '中学 3 年。4 ページ'], ['gauss', '1 から n までの和', '高校 数列。4 ページ'], ['motion', '等加速度運動の距離', '高校 物理。5 ページ']].map(([k, t, d]) => h('button', { type: 'button', onclick: () => { s.close(); lesson(k); } }, icon('graph'), h('span', {}, t, h('small', { style: { display: 'block', color: 'var(--sub)' } }, d)))))); };
  async function lesson(k) { try { if (k === 'turca') await script('turca.js'); await script('lesson.js'); await Tex.load(); } catch { return toast('サンプルを読み込めませんでした'); } const { pages, size, ...n } = Lesson[k](), note = await create(mkNote({ ...n, folder: null }), pages.map(p => ({ ...blank(size || 'w', p.bg), els: p.els, mark: p.mark }))); Ed.open(note.id); }
  /* 二次関数の解説 */
  async function sample() {
    let ts = Date.now() - 60000; const E = [], T = (s, x, y, fs, c = 'ink', b = false, w = 700) => E.push({ id: Ink.uid(), t: 't', x, y, w, fs, c, b, s, ts: ts += 500 });
    const st = (k, c, w, f, n = 40) => { const p = []; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); p.push(x, y, .5 + .22 * Math.sin(i / n * 6)); } E.push({ id: Ink.uid(), t: 's', k, c, w, p, ts: ts += 900, du: 700, ...(k === 'hl' ? { sq: 1 } : {}) }); };
    T('二次関数のグラフ', 60, 36, 40, 'ink', true); st('brush', '#d92b2b', 8, u => [62 + 345 * u, 104 + 3 * Math.sin(u * 5)]);
    T('例題  y = x² − 2x − 3 のグラフをかこう', 60, 134, 24); st('hl', '#ffe45c', 24, u => [60 + Ink.measure('例題  ', 24) + (Ink.measure('y = x² − 2x − 3', 24)) * u, 153], 2);
    T('① 平方完成する\n　 y = (x − 1)² − 4', 60, 206, 24); T('② 頂点は', 60, 306, 24); T('(1, −4)', 72 + Ink.measure('② 頂点は', 24), 306, 24, '#d92b2b', true);
    T('③ x 軸との交点は', 60, 366, 24); T('x = −1, 3', 72 + Ink.measure('③ x 軸との交点は', 24), 366, 24, '#d92b2b', true);
    E.push({ id: Ink.uid(), t: 'h', s: 'graph', f: 'x^2-2x-3', g: { x0: -4, x1: 6, y0: -5, y1: 5 }, c: '#1f3fd1', w: 3, q: [680, 170, 1140, 170, 1140, 630, 680, 630], ts: ts += 900 });
    const V = [680 + 460 * .5, 170 + 460 * .9]; st('ball', '#d92b2b', 3, u => [V[0] + 13 * Math.cos(u * 6.6 - 1), V[1] + 13 * Math.sin(u * 6.6 - 1)]); T('頂点', V[0] + 60, V[1] - 2, 22, '#d92b2b', true, 80); E.push({ id: Ink.uid(), t: 'h', s: 'arrow', q: [V[0] + 56, V[1] + 14, V[0] + 18, V[1] + 3], c: '#d92b2b', w: 2.5, ts: ts += 600 });
    E.push({ id: Ink.uid(), t: 'p', q: [68 + Ink.measure('③ x 軸との交点は', 24), 384, 208 + Ink.measure('③ x 軸との交点は', 24), 384], c: '#f29bb0', w: 42, ts: ts += 300 });
    T('ピンクのテープをタップすると答えが見えます。\n右上の「授業モード」では、レーザーや書き順の再生が使えます。', 60, 470, 19, '#5c6370', false, 590);
    const n = await create(mkNote({ title: 'サンプル 二次関数の解説', folder: null, cover: { c: COVERS[0], p: 'wave' } }), [{ ...blank('w', { t: 'grid', paper: 'white' }), els: E }, blank('w', { t: 'plain', paper: 'green' })]); Ed.open(n.id);
  }
  $('#q').addEventListener('input', e => { q = e.target.value; draw(); });
  $('#libActs').append(ib('book', 'PDF や画像を開く', async () => importFile(await pickFile('application/pdf,.pdf,image/*,.json', true)), { text: '読み込む', cls: 'line' }), ib('plus', '新しいノート', newSheet, { text: '新しいノート', cls: 'solid' }), ib('more', 'メニュー', libMenu));
  $('#lib').addEventListener('dragover', e => e.preventDefault()); $('#lib').addEventListener('drop', e => { e.preventDefault(); importFile([...e.dataTransfer.files]); });
  let dt = 0; Store.on((t, m) => { if (t === 'error') toast(m); if (t === 'notes') { clearTimeout(dt); dt = setTimeout(draw, 30); } });
  /* ホーム画面から開いた iPadOS では、画面の高さが少し短く報告されて下に帯が残ることがある */
  const fitH = () => { const s = navigator.standalone && [screen.width, screen.height].sort((a, b) => a - b), H = s && (innerWidth > innerHeight ? s[0] : s[1]), W = s && (innerWidth > innerHeight ? s[1] : s[0]), d = H - innerHeight; document.documentElement.style.setProperty('--vh', s && innerWidth === W && d > 0 && d <= 60 ? H + 'px' : '100%'); };
  fitH(); addEventListener('resize', fitH);
  (async () => {
    await Store.load(); draw(); if (!Store.persistent) toast('このブラウザでは保存できません。プライベートブラウズを切ってください');
    const boot = d => { if (d && d.note && Store.notes.has(d.note)) Ed.open(d.note, d.pi); }, hot = window.claude?.hot;
    hot?.snapshot?.(() => { Ed.flush(); return Ed.state || {}; }); hot?.ready ? hot.ready(boot) : boot(hot?.data);
    if (!window.claude?.use && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { const had = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('新しい版を使えます', '更新する', async () => { await Ed.flush(); location.reload(); }); }); }
  })();
  return { draw, sample, lesson };
})();
