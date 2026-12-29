/* form.js: 設定画面で使う入力の部品。行ごとの編集、音符、鍵盤、色など。どれも元の文字列の形で値を返す。 */
const Form = (() => {
  const TINT = ['ink', '#5c6370', '#d92b2b', '#ff5d7a', '#e07a00', '#f2b400', '#12805c', '#00a3a3', '#1f8fe0', '#1f3fd1', '#6a3fc4', '#7b4a2b', '#ffd9de', '#ffe9a8', '#cdeecb', '#cfe6fb', '#e3d8fa', '#ffffff'];
  const bgOf = c => c === 'ink' ? 'linear-gradient(135deg,#17181c 50%,#fff 50%)' : c, nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)), k = v / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; };
  const group = (label, ...kids) => h('div', { className: 'mf wide' }, label ? h('span', {}, label) : null, ...kids);

  /* 色: 見本を押すと色の一覧が開く */
  function palette(anchor, cur, fn, orig) {
    const c = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#1f3fd1', 'aria-label': '好きな色', oninput: () => fn(c.value) });
    pop(anchor, h('div', { className: 'grid6' }, TINT.map(v => h('button', { type: 'button', className: 'sw', 'aria-label': v === 'ink' ? '黒(黒板では白)' : '色 ' + v, 'aria-pressed': String(v === cur), onclick: () => { closePop(); fn(v); } }, h('i', { style: { background: bgOf(v) } })))), h('label', { className: 'tog' }, h('span', {}, '好きな色を選ぶ'), c), orig ? btn('元の色に戻す', () => { closePop(); fn(orig); }, 'wide') : null);
  }
  function swatch(label, val, fn, orig) { const i = h('i', { style: { background: bgOf(val) } }), b = h('button', { type: 'button', className: 'sw big', 'aria-label': label, title: label, onclick: () => palette(b, val, v => { val = v; i.style.background = bgOf(v); fn(v); }, orig) }, i); return b; }
  const color = (label, val, fn, orig) => h('div', { className: 'tog' }, h('span', {}, label), swatch(label, val, fn, orig));

  /* 行ごとの編集。cols: [種類, 見出し, …] text(幅) / num(最小, 最大, きざみ, 後から足せる列) / sel(選択肢) */
  function rows(label, val, cols, blank, sep, fn) {
    sep = sep || '\n'; const R = String(val || '').split(sep).filter(l => l.trim()).map(l => { if (cols.length === 1) return [l.trim()]; const a = l.split(/[,，\t]/.test(l) ? /[,，\t]/ : /[、:：]/).map(x => x.trim()); return cols.map((c, i) => a[i] ?? (c[5] ? '' : c[0] === 'num' ? '1' : '')); });
    if (!R.length) R.push(blank.map(String)); const w = h('div', { className: 'rwed' });
    const clean = s => { s = String(s).replace(/\n/g, ' '); if (sep !== '\n') s = s.split(sep).join(' '); return cols.length > 1 ? s.replace(/[,，]/g, '、') : s; }, out = () => fn(R.map(r => { const a = r.map(clean); while (a.length > 1 && a[a.length - 1] === '') a.pop(); return a.join(', '); }).join(sep === '\n' ? '\n' : ` ${sep} `));
    const used = i => !cols[i][5] || R.some(r => r[i] !== '');
    const fill = () => {
      const top = cols.map((c, i) => { if (c[0] !== 'num' || c[2] != null) return [c[2], c[3], c[4] || 1]; const v = R.flatMap(r => [i, ...(c[5] ? [i - 1] : cols[i + 1]?.[5] ? [i + 1] : [])].map(k => parseFloat(r[k]) || 0)), M = nice(Math.max(...v.map(Math.abs), 5) * 1.3), s = v.some(x => x % 1) && M <= 100 ? .1 : M > 1000 ? M / 200 : 1; return [Math.min(...v) < 0 ? -M : 0, M, s]; });
      w.replaceChildren(...R.map((r, k) => h('div', { className: 'rw' }, h('div', { className: 'rwf' }, cols.map((c, i) => {
        if (!used(i)) return null; const L = `${k + 1} 行目の${c[1]}`;
        if (c[0] === 'sel') return select(L, c[2].some(x => x[0] === r[i]) ? c[2] : [[r[i], r[i]], ...c[2]], r[i], v => { r[i] = v; out(); });
        if (c[0] === 'text') return h('input', { type: 'text', value: r[i], placeholder: c[1], 'aria-label': L, autocomplete: 'off', style: { flex: String(c[2] || 1) }, oninput: e => { r[i] = e.target.value; out(); } });
        return range(L, top[i][0], top[i][1], top[i][2], parseFloat(r[i]) || 0, v => { r[i] = String(+v.toFixed(6)); out(); if (v > top[i][1] || v < top[i][0]) fill(); }, '', { cls: 'mini-r', open: c[2] == null });
      })), ib('up', '上へ動かす', () => { if (k) { [R[k - 1], R[k]] = [R[k], R[k - 1]]; fill(); out(); } }), ib('x', 'この行を消す', () => { if (R.length > 1) { R.splice(k, 1); fill(); out(); } }))),
      h('div', { className: 'btns' }, btn('+ 行を増やす', () => { R.push(blank.concat(cols.slice(blank.length).map(() => '')).map((v, i) => used(i) && v === '' && cols[i][0] === 'num' ? '0' : String(v))); fill(); out(); w.querySelectorAll('.rw')[R.length - 1].querySelector('input[type=text]')?.focus(); }, 'ghost'),
        ...cols.map((c, i) => c[5] ? btn(used(i) ? c[1] + 'をなくす' : '+ ' + c[1], () => { const u = used(i); R.forEach((r, k) => { r[i] = u ? '' : String(Math.round((parseFloat(r[i - 1]) || 0) * .8 + k)); }); fill(); out(); }, 'ghost') : null)));
    }; fill(); return group(label, w);
  }

  /* 小さい順にならぶ数の組(箱ひげ図など)。となりを追い越すと一緒に動く */
  function five(label, val, names, fn) {
    const v = String(val).split(/[,、\s]+/).map(x => parseFloat(x) || 0).slice(0, names.length); while (v.length < names.length) v.push(v[v.length - 1] || 0); let busy = false;
    const M = nice(Math.max(...v.map(Math.abs), 5) * 1.2), lo = Math.min(...v) < 0 ? -M : 0, st = M <= 10 ? .1 : M > 1000 ? M / 200 : 1, w = names.map((n, i) => range(n, lo, M, st, v[i], x => { v[i] = x; if (busy) return; busy = true; v.forEach((y, j) => { const z = j < i ? Math.min(y, x) : j > i ? Math.max(y, x) : y; if (z !== y) w[j].set(z); }); busy = false; fn(v.join(', ')); }, '', { open: true }));
    return group(label, h('div', { className: 'mform in' }, w));
  }

  /* けたごとの数 */
  function digits(label, val, max, fn) {
    let d = [...String(val).replace(/\D/g, '')].map(Number); if (!d.length) d = [0]; const w = h('div', { className: 'digs' }), out = () => fn(d.join(''));
    const fill = () => { w.replaceChildren(btn('+ けた', () => { if (d.length < max) { d.unshift(1); fill(); out(); } }, 'ghost'), ...d.map((x, i) => { const o = h('b', {}, String(x)), go = k => { d[i] = (d[i] + k + 10) % 10; o.textContent = d[i]; out(); }, b = h('div', { className: 'dig' }, stepper(`${d.length - i} けた目を増やす`, 1, () => go(1)), o, stepper(`${d.length - i} けた目を減らす`, -1, () => go(-1))); b.addEventListener('wheel', e => { e.preventDefault(); go(e.deltaY < 0 ? 1 : -1); }, { passive: false }); return b; }), btn('− けた', () => { if (d.length > 1) { d.shift(); fill(); out(); } }, 'ghost')); }; fill(); return group(label, w);
  }

  /* 鍵盤。音は 0=C, 1=C#, … の半音で数える */
  const WHITE = [0, 2, 4, 5, 7, 9, 11], NAME = ['ド', 'ド♯', 'レ', 'レ♯', 'ミ', 'ファ', 'ファ♯', 'ソ', 'ソ♯', 'ラ', 'ラ♯', 'シ'], SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], ENG = { ド: 'C', レ: 'D', ミ: 'E', ファ: 'F', ソ: 'G', ラ: 'A', シ: 'B' };
  const TOK = /^([A-Ga-g]|ファ|[ドレミソラシ])([#♯b♭n♮])?(\d)?(?::(\d+))?(\.)?$/, semi = t => { const m = TOK.exec(t); if (!m) return null; const k = ENG[m[1]] || m[1].toUpperCase(); return +(m[3] || 4) * 12 + WHITE['CDEFGAB'.indexOf(k)] + (/[#♯]/.test(m[2] || '') ? 1 : /[b♭]/.test(m[2] || '') ? -1 : 0); };
  function board(o0, n, on, fn, top) {
    const el = h('div', { className: 'kbd' }), inn = h('div', { style: { width: (n * 7 + (top ? 1 : 0)) * 38 + 'px' } }); for (let o = 0; o <= n; o++) for (let i = 0; i < (o < n ? 12 : top ? 1 : 0); i++) { const s = (o0 + o) * 12 + i, wi = WHITE.indexOf(i), x = wi >= 0 ? (o * 7 + wi) * 38 : (o * 7 + WHITE.indexOf(i - 1) + 1) * 38 - 13; inn.append(h('button', { type: 'button', className: wi >= 0 ? 'wk' : 'bk', style: { left: x + 'px' }, 'aria-label': NAME[i] + (o0 + o), 'aria-pressed': String(!!on?.(s)), onclick: e => fn(s, e.currentTarget) }, wi >= 0 ? NAME[i] : '')); } el.append(inn); return el;
  }
  function keys(label, val, n, fn) { const S = new Set(String(val || '').split(/\s+/).map(semi).filter(x => x != null)); return group(label, board(4, n, s => S.has(s), (s, b) => { Sound.play(s + 12); S.has(s) ? S.delete(s) : S.add(s); b.setAttribute('aria-pressed', String(S.has(s))); fn([...S].sort((a, c) => a - c).map(x => SHARP[x % 12] + Math.floor(x / 12)).join(' ')); }, true), h('p', { className: 'note' }, 'もう一度押すと色が消えます。')); }

  const LEN = [['1', '全'], ['2', '2分'], ['4', '4分'], ['8', '8分'], ['16', '16分']];
  const MARK = [["'", 'スタッカート'], ['!', 'アクセント'], ['_', 'テヌート'], ['(', 'スラーの始め'], [')', 'スラーの終わり'], ['~', 'トリル'], ['%', '分散和音']], BARS = [['|', '小節線'], ['|:', 'くり返しの始め'], [':|', 'くり返しの終わり'], [':|:', '終わりと始め'], ['||', '終止線']];
  const cutTok = t => { const m = /^(\{[^}]*\})?(.*?)(['!_()~%]*)$/.exec(t); return [m[1] || '', m[2], m[3]]; }, isBar = t => BARS.some(b => b[0] === t) || t === '｜', plain = t => isBar(t) || /^[@[\]]/.test(t);
  function notes(label, val, o, fn) {
    let T = String(val || '').trim().split(/\s+/).filter(Boolean), cur = -1, len = '4', dot = false, flat = (o.key || 0) < 0; const list = h('div', { className: 'chips nts' }), bar = h('div', { className: 'btns' }), marks = h('div', { className: 'btns' }), raw = h('textarea', { rows: '2', 'aria-label': '音符を文字で入れる', oninput: () => { T = raw.value.trim().split(/\s+/).filter(Boolean); cur = -1; fill(); fn(T.join(' ')); } });
    const tail = () => (len === '4' && !dot ? '' : ':' + len) + (dot ? '.' : ''), name = t => { if (plain(t)) return t; const [g, c, k] = cutTok(t); return (g ? '♪' : '') + name1(c) + k; }, name1 = t => { if (/^S(:|$)/.test(t)) return '空き ' + (t.slice(2) || 4); if (t.includes('+')) return t.split('+').map(name).join('+'); const r = /^[Rr休]:?(\d+)?(\.)?$/.exec(t), m = r || TOK.exec(t); if (!m) return t + ' ?'; const L = r ? r[1] : m[4], D = r ? r[2] : m[5], k = LEN.find(x => x[0] === (L || '4'))?.[1] || '', s = r ? 0 : semi(t); return (r ? '休' : (/[b♭]/.test(m[2] || '') ? NAME[(s + 1) % 12] + '♭' : NAME[(s + 12) % 12]) + (m[3] || 4)) + ' ' + k + (D ? '・' : ''); };
    const out = () => { raw.value = T.join(' '); fill(); fn(T.join(' ')); }, put = t => { if (cur >= 0) T[cur] = t; else T.push(t); out(); };
    const redo = () => { if (cur < 0 || plain(T[cur])) return; const [g, c, k] = cutTok(T[cur]), P = c.split('+'), r = /^[Rr休]/.test(c), S = /^S/.test(c), q = TOK.exec(P[P.length - 1]); if (r || S) T[cur] = (S ? 'S' : 'R') + (tail() || ':4'); else if (q) { P[P.length - 1] = q[1] + (q[2] || '') + (q[3] || 4) + tail(); T[cur] = g + P.join('+') + k; } out(); };
    const fill = () => { list.replaceChildren(...(T.length ? T.map((t, i) => { const b = btn(name(t), () => { cur = cur === i ? -1 : i; const m = /:(\d+)?(\.)?$/.exec(cutTok(t)[1]); if (cur >= 0 && !plain(t)) { len = m?.[1] || '4'; dot = !!m?.[2]; } fill(); }); b.setAttribute('aria-pressed', String(cur === i)); return b; }) : [h('p', { className: 'note' }, '下の鍵盤を押すと音符が入ります。')]));
      bar.replaceChildren(seg(LEN, len, v => { len = v; redo(); }, '音の長さ'), toggle('付点', dot, v => { dot = v; redo(); }), btn('休符', () => put('R' + (tail() || ':4'))), btn('小節線', () => { if (cur >= 0) { T.splice(cur + 1, 0, '|'); cur = -1; } else T.push('|'); out(); }), btn(cur >= 0 ? '選んだ音を消す' : '1 つ消す', () => { cur >= 0 ? T.splice(cur, 1) : T.pop(); cur = -1; out(); }), btn('全部消す', () => { T = []; cur = -1; out(); }));
      const t = T[cur], [g, c, k] = t ? cutTok(t) : [], sub = !t ? [] : isBar(t) ? [seg(BARS, t === '｜' ? '|' : t, v => { T[cur] = v; out(); }, '線の種類')] : plain(t) || /^[RrS休]/.test(c) ? [] : MARK.map(([m, n]) => toggle(n, k.includes(m), v => { T[cur] = g + c + (v ? k + m : k.replace(m, '')); out(); })); marks.replaceChildren(...sub); marks.hidden = !sub.length; };
    const k = board(2, 5, null, s => (Sound.play(s + 12), put)((flat ? FLAT : SHARP)[s % 12] + Math.floor(s / 12) + tail())); raw.value = T.join(' '); fill(); setTimeout(() => { k.scrollLeft = (o.clef === 'bass' ? 1 : 2) * 7 * 38 - 20; });
    return group(label, list, bar, marks, k, toggle('黒い鍵盤を ♭ で書く', flat, v => { flat = v; }), h('p', { className: 'note' }, '音符を押して選ぶと、その音だけを変えられます。'), h('details', {}, h('summary', {}, '文字で入れる'), h('p', { className: 'note' }, '例: ド4 ミ4:8 ファ#4:2. 休:4 | 和音は C4+E4+G4:2、強弱は音の前に @p や @f'), raw));
  }
  return { palette, swatch, color, rows, five, digits, keys, notes, bgOf, nice, group };
})();
