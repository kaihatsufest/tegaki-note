/* rec.js: 録音。使うときだけ読む。音はこの端末の中(blobs)だけに置き、外へは送らない。
   途中で画面が閉じても消えないように、2 分ごとに区切って保存する。録音中に書いた字は、時刻(ts)で録音と結びつく */
const Rec = (() => {
  const X = Ed.x, PART = 120, TYPES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
  const tm = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), H = Math.floor(m / 60); return (H ? H + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); }, sum = r => r.parts.reduce((a, q) => a + q.len, 0), save = n => Store.saveNote(n);
  let cur = null, play = null;

  /* ---- 録音する ---- */
  const HOME = 'この画面ではマイクを使えません。Safari で開いた版か、ホーム画面に追加した版なら録音できます。「ボイスメモ」などの音声ファイルを読み込むこともできます。';
  async function start() {
    if (cur) return; stop(); if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') return refused(HOME); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { return refused(e.name === 'NotFoundError' ? 'マイクが見つかりませんでした。' : window.claude?.use ? HOME : 'マイクが許可されていません。端末の「設定」→「アプリ」→「Safari」→「マイク」で許可してから、もう一度押してください。'); }
    const note = X.note; if (!note) { st.getTracks().forEach(t => t.stop()); return; } const type = TYPES.find(t => MediaRecorder.isTypeSupported?.(t)) || '', n = (note.recs?.length || 0) + 1, r = { id: Ink.uid(), n: '録音 ' + n, at: Date.now(), parts: [] };
    cur = { st, type, note, r, done: 0, t0: 0, mr: null, wait: [], off: false }; bar(); part(); meter();
    st.getAudioTracks()[0].addEventListener('ended', () => { if (cur?.st === st) { finish(); toast('マイクが止まったので、録音をここまでで保存しました'); } });
    try { cur.lock = await navigator.wakeLock?.request('screen'); } catch { /* 画面が消えることがあるだけ */ }
  }
  function refused(t) { sheet('録音できません', h('p', {}, t), close => [btn('音声ファイルを読み込む', () => { close(); load(); }), btn('閉じる', () => close(), 'main')], 'small'); }
  function part() { // 1 区切りの録音を始める
    const c = cur, D = [], at = Date.now(), t0 = performance.now(); let mr; try { mr = new MediaRecorder(c.st, { ...(c.type ? { mimeType: c.type } : {}), audioBitsPerSecond: 64000 }); } catch { mr = new MediaRecorder(c.st); }
    c.t0 = t0; c.mr = mr; mr.ondataavailable = e => { if (e.data?.size) D.push(e.data); };
    mr.stopped = new Promise(res => { mr.onstop = async () => { const len = (performance.now() - t0) / 1000; if (D.length) { const id = await Store.addBlob(new Blob(D, { type: (mr.mimeType || c.type || 'audio/mp4').split(';')[0] })); c.r.parts.push({ b: id, at, len: +len.toFixed(2) }); c.r.parts.sort((a, b) => a.at - b.at); if (!c.kill) { c.note.recs ||= []; if (!c.note.recs.includes(c.r)) c.note.recs.push(c.r); await save(c.note); } } res(len); }; });
    c.wait.push(mr.stopped); mr.start(); clearTimeout(c.tm); c.tm = setTimeout(() => { if (cur !== c || c.off) return; const old = c.mr; c.done += (performance.now() - c.t0) / 1000; try { part(); if (old.state !== 'inactive') old.stop(); } catch { old.onstop && old.stop(); } }, PART * 1000);
  }
  const now = () => cur.done + (cur.off ? 0 : (performance.now() - cur.t0) / 1000);
  function pause() { const c = cur; if (!c) return; if (c.off) { c.off = false; part(); } else { c.done += (performance.now() - c.t0) / 1000; c.off = true; clearTimeout(c.tm); if (c.mr.state !== 'inactive') c.mr.stop(); } c.el.classList.toggle('off', c.off); c.pb.textContent = c.off ? '続ける' : '一時停止'; }
  async function finish() {
    const c = cur; if (!c) return; cur = null; clearTimeout(c.tm); clearInterval(c.iv); c.el.remove(); if (c.mr.state !== 'inactive') c.mr.stop(); await Promise.all(c.wait); c.st.getTracks().forEach(t => t.stop()); c.ac?.close().catch(() => {}); c.lock?.release?.().catch(() => {});
    if (!c.r.parts.length) return toast('録音できませんでした'); return c.r;
  }
  function bar() {
    const c = cur, t = h('span', { 'aria-live': 'off' }, '0:00'), lv = h('span', { className: 'lv', 'aria-hidden': 'true' }); c.pb = btn('一時停止', pause); c.lv = lv;
    c.el = h('div', { className: 'recp', role: 'group', 'aria-label': '録音中', onpointerdown: e => e.stopPropagation() }, h('i', {}), t, lv, c.pb, btn('終わる', async () => { const r = await finish(); if (r) { toast(`録音を保存しました(${tm(sum(r))})`, '開く', panel); } }, 'main')); $('#stage').append(c.el); c.iv = setInterval(() => { t.textContent = tm(now()); }, 250);
  }
  function meter() { try { const c = cur, ac = c.ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(), b = new Uint8Array(an.fftSize = 512); ac.createMediaStreamSource(c.st).connect(an); ac.resume?.(); const go = () => { if (cur !== c) return; an.getByteTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v - 128)); c.lv.style.setProperty('--v', c.off ? '0' : String(Math.min(1, m / 70))); setTimeout(go, 100); }; go(); } catch { /* 目盛りなしでも録音はできる */ } }
  async function leave() { stop(); if (cur) { await finish(); toast('録音を保存しました'); } }

  /* ---- 音声ファイルを読み込む ---- */
  const lenOf = b => new Promise(res => { const a = new Audio(), u = URL.createObjectURL(b), end = v => { URL.revokeObjectURL(u); a.removeAttribute('src'); res(v); }; a.preload = 'metadata'; a.onloadedmetadata = () => { if (Number.isFinite(a.duration)) return end(a.duration); a.ontimeupdate = () => { if (Number.isFinite(a.duration)) end(a.duration); }; a.currentTime = 1e7; }; a.onerror = () => end(0); setTimeout(() => end(0), 8000); a.src = u; });
  async function load() {
    const [f] = await pickFile('audio/*,.m4a,.mp3,.wav,.aac,.webm'), note = X.note; if (!f || !note) return; const len = await lenOf(f); if (!len) return toast('この音声は読み込めませんでした'); const id = await Store.addBlob(f), r = { id: Ink.uid(), n: f.name.replace(/\.[^.]*$/, '').slice(0, 60) || '音声', at: Date.now(), parts: [{ b: id, len: +len.toFixed(2) }] }; (note.recs ||= []).push(r); await save(note); panel();
  }

  /* ---- 聞く。録音中に書いた字は、書いた時刻に現れる ---- */
  async function listen(r, from = 0, sync = true) {
    stop(); const note = X.note, off = []; let a0 = 0; for (const q of r.parts) { off.push(a0); a0 += q.len; } const T = a0, url = new Map(), au = new Audio(); au.preload = 'auto'; let k = -1, rate = Ed.S.rate || 1, run = true, want = 0;
    const W = X.P.flatMap((p, i) => p.els.map(e => { const j = r.parts.findIndex(q => q.at && e.ts >= q.at && e.ts <= q.at + q.len * 1000 + 800); return j < 0 ? null : { id: e.id, i, t: off[j] + (e.ts - r.parts[j].at) / 1000 }; })).filter(Boolean).sort((a, b) => a.t - b.t); let shown = -1;
    const at = () => k < 0 ? 0 : off[k] + (au.readyState ? au.currentTime : want), draw = () => { if (!sync || !W.length) return; const t = at() + .15; let n = 0; while (n < W.length && W[n].t <= t) n++; if (n === shown) return; const fwd = shown >= 0 && n > shown && n - shown < 40; shown = n; X.ghost(n < W.length ? new Set(W.slice(n).map(w => w.id)) : null); if (fwd && W[n - 1].i !== Ed.page && run) X.go(W[n - 1].i); };
    const go = async t => { t = Math.max(0, Math.min(T - .05, t)); let j = off.findLastIndex ? off.findLastIndex(o => o <= t) : off.filter(o => o <= t).length - 1; j = Math.max(0, j); want = t - off[j]; if (j !== k) { k = j; if (!url.has(j)) { const b = await Store.getBlob(r.parts[j].b); if (!b) return toast('録音が見つかりませんでした'); url.set(j, URL.createObjectURL(b)); } if (play !== me) return; au.src = url.get(j); au.onloadedmetadata = () => { if (want) au.currentTime = want; }; } else au.currentTime = want; au.playbackRate = rate; if (run) au.play().catch(() => { run = false; ui(); }); ui(); draw(); };
    au.onended = () => { if (k < r.parts.length - 1) go(off[k + 1]); else { run = false; ui(); } }; au.onerror = () => { if (play === me) { toast('この端末では、この録音を再生できませんでした'); stop(); } };
    const pb = h('button', { type: 'button', className: 'ib', 'aria-label': '再生と一時停止', onclick: () => { run = !run; if (run && at() >= T - .1) return go(0); run ? au.play().catch(() => {}) : au.pause(); ui(); } }), rg = h('input', { type: 'range', min: '0', max: String(Math.ceil(T * 10)), value: '0', 'aria-label': '再生位置', oninput: () => { me.drag = true; tx.textContent = `${tm(rg.value / 10)} / ${tm(T)}`; }, onchange: () => { me.drag = false; go(rg.value / 10); } }), tx = h('span', { className: 'tm' }, ''), jump = (l, d) => btn(l, () => go(at() + d));
    const ui = () => { pb.replaceChildren(icon(run ? 'pause' : 'play')); }; const RT = [1, 1.25, 1.5, 2, .75], rb = btn(rate + '倍', () => { rate = Ed.S.rate = RT[(RT.indexOf(rate) + 1) % RT.length]; Ed.saveSet(); au.playbackRate = rate; rb.textContent = rate + '倍'; });
    const el = h('div', { className: 'rp au', role: 'group', 'aria-label': '録音を聞く', onpointerdown: e => e.stopPropagation() }, pb, rg, tx, ib('x', '聞くのを終わる', () => stop()), h('span', { className: 'br' }), jump('−10秒', -10), jump('＋10秒', 10), rb, W.length ? h('button', { type: 'button', className: 'btn', 'aria-pressed': String(sync), onclick: e => { sync = !sync; e.currentTarget.setAttribute('aria-pressed', String(sync)); shown = -1; sync ? draw() : X.ghost(null); } }, '書いた順に見せる') : null);
    const me = play = { au, el, url, iv: setInterval(() => { if (!me.drag) { rg.value = String(at() * 10); rg.style.setProperty('--p', at() / T * 100 + '%'); tx.textContent = `${tm(at())} / ${tm(T)}`; } if (run) draw(); }, 120) }; $('#ed').append(el); ui(); go(from);
  }
  function stop() { const p = play; if (!p) return; play = null; clearInterval(p.iv); p.au.pause(); p.au.removeAttribute('src'); p.el.remove(); p.url.forEach(u => URL.revokeObjectURL(u)); X.ghost(null); }
  function jump(id, ts) { const r = X.note.recs.find(r => r.id === id); if (!r) return; let o = 0; for (const q of r.parts) { if (q.at && ts >= q.at && ts <= q.at + q.len * 1000 + 800) { X.dropSel(); return listen(r, Math.max(0, o + (ts - q.at) / 1000 - 2)); } o += q.len; } }

  /* ---- 一覧 ---- */
  let back = null; function panel() {
    back?.(); const note = X.note, box = h('div', { className: 'recl' }), s = sheet('録音', [h('div', { className: 'btns' }, cur ? btn('録音を終わる', async () => { await finish(); draw(); }, 'main') : btn('録音を始める', () => { s.close(); start(); }, 'main'), btn('音声ファイルを読み込む', () => { s.close(); load(); })), h('p', { className: 'note' }, '録音はこの端末の中だけに保存します。録音している間に書いた字は、聞くときに書いた順に現れます。録音中は、この画面を開いたままにしてください。'), box], null, ''); back = s.close; s.done.then(() => { back = null; });
    const draw = () => { const L = (note.recs || []).slice().reverse(); box.replaceChildren(...(L.length ? L.map(card) : [h('p', { className: 'none' }, 'このノートの録音はまだありません。')])); };
    const card = r => { const d = new Date(r.at); return h('div', { className: 'recc' }, h('b', {}, r.n), h('small', {}, `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}・${tm(sum(r))}${r.txt?.length ? '・文字あり' : ''}`), h('div', { className: 'btns' }, btn('聞く', () => { s.close(); listen(r); }, 'main'), btn('文字', () => { s.close(); words(r); }), btn('その他', e => menu(e.currentTarget, [{ i: 'pen', t: '名前を変える', fn: async () => { const t = await promptBox('録音の名前', r.n); if (t) { r.n = t; save(note); draw(); } } }, { i: 'share', t: r.parts.length > 1 ? `音声ファイルで保存(${r.parts.length} 個に分かれます)` : '音声ファイルで保存', fn: () => out(r) }, { i: 'trash', t: 'この録音を消す', danger: true, fn: async () => { if (!await confirmBox('録音を消しますか', `「${r.n}」(${tm(sum(r))})を消します。元に戻せません。ノートに書いた字は残ります。`, '消す', true)) return; note.recs = note.recs.filter(x => x !== r); await save(note); Store.sweep(); draw(); } }])))); };
    draw(); return s;
  }
  async function out(r) { let i = 0; for (const q of r.parts) { const b = await Store.getBlob(q.b); if (b) await saveFile(`${r.n}${r.parts.length > 1 ? '-' + ++i : ''}.${/mp4|m4a|aac/.test(b.type) ? 'm4a' : /mpeg|mp3/.test(b.type) ? 'mp3' : /wav/.test(b.type) ? 'wav' : 'webm'}`, b); } }

  /* ---- 文字。1 行は {t: 秒, s: 文} ---- */
  const engine = { run: null }; // 端末の中で動く文字起こし(stt.js)を入れる場所
  function words(r) {
    const note = X.note, box = h('div', { className: 'trs' }), st = h('p', { className: 'note', role: 'status' }), keep = () => { r.txt = r.txt.filter(q => q.s.trim() || q.now); clearTimeout(keep.t); keep.t = setTimeout(() => save(note), 400); }; r.txt ||= [];
    const row = q => { const ta = h('textarea', { rows: '1', 'aria-label': tm(q.t) + ' の文', oninput: () => { q.s = ta.value; clearTimeout(keep.t); keep.t = setTimeout(() => save(note), 500); size(); } }, q.s), size = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; }; requestAnimationFrame(size); return h('div', {}, h('button', { type: 'button', className: 'val', title: 'ここから聞く', onclick: () => { s.close(); listen(r, q.t); } }, tm(q.t)), ta, ib('x', 'この行を消す', () => { r.txt = r.txt.filter(x => x !== q); save(note); draw(); })); };
    const draw = () => box.replaceChildren(...r.txt.map(row)), all = () => r.txt.map(q => q.s.trim()).filter(Boolean).join('\n');
    const s = sheet('録音の文字: ' + r.n, [h('div', { className: 'btns' }, engine.run ? btn(r.txt.length ? 'もう一度、文字にする' : '文字にする', async e => { const b = e.currentTarget; b.disabled = true; try { await engine.run(r, { state: t => { st.textContent = t; }, add: q => { r.txt.push(q); draw(); }, clear: () => { r.txt = []; draw(); }, alive: () => box.isConnected }); save(note); } catch (x) { st.textContent = x.message || '文字にできませんでした'; } b.disabled = false; }, 'main') : null, btn('行を足す', () => { r.txt.push({ t: r.txt.length ? r.txt[r.txt.length - 1].t : 0, s: '' }); draw(); box.querySelector('div:last-child textarea')?.focus(); }), btn('ページに入れる', () => { const t = all(); if (!t) return toast('まだ文字がありません'); s.close(); Ed.insertText(t, 20); }), btn('コピー', async () => { try { await navigator.clipboard.writeText(all()); toast('コピーしました'); } catch { toast('コピーできませんでした'); } })), st, box], null, ''); s.done.then(keep); draw();
  }
  document.addEventListener('visibilitychange', async () => { if (!document.hidden && cur && (!cur.lock || cur.lock.released)) try { cur.lock = await navigator.wakeLock?.request('screen'); } catch { /* 任意 */ } });
  return { panel, start, finish, pause, listen, stop, leave, jump, words, load, engine, tm, get on() { return cur; }, get playing() { return play; } };
})();
