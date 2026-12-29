/* ui.js: 小さな UI 部品、保存、PDF の読み書き、サムネイル */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k in e && !['list', 'type'].includes(k) && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k === 'className' ? 'class' : k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false).map(k => tag === 'p' && typeof k === 'string' ? Bun.z(k) : k));
  return e;
}
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', up: '<path d="M5 15l7-7 7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>',
  undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h9.5a5.5 5.5 0 010 11H8"/>', redo: '<path d="M16 5l4 4-4 4"/><path d="M20 9h-9.5a5.5 5.5 0 000 11H16"/>',
  pen: '<path d="M4 20l1.2-5L16.5 3.7a1.8 1.8 0 012.5 0l1.3 1.3a1.8 1.8 0 010 2.5L9 18.8z"/><path d="M14.3 6l3.7 3.7"/>',
  hl: '<path d="M9 14l-2.5 2.5L9 19l2.5-2.5"/><path d="M8.6 13.5L16.8 4a1.6 1.6 0 012.3 0l1 1a1.6 1.6 0 010 2.3l-9.6 8.2z"/><path d="M3 21h9" stroke-width="2.6"/>',
  eraser: '<path d="M8.5 19.5L3.7 14.7a1.7 1.7 0 010-2.4l8.6-8.6a1.7 1.7 0 012.4 0l5.6 5.6a1.7 1.7 0 010 2.4l-7.8 7.8z"/><path d="M8.2 7.8l8 8M8.5 19.5H20"/>',
  lasso: '<path d="M12 4c5 0 9 2.5 9 6s-4 6-9 6c-1.500 0-3-.2-4.200-.7C5 14.300 3 12.300 3 10c0-3.500 4-6 9-6z" stroke-dasharray="3.200 2.600"/><path d="M7.500 15.500c-1.500 1-1.500 3 .5 3s2 2-.5 3"/>',
  shape: '<rect x="3.500" y="10" width="10.500" height="10.500" rx="1.500"/><circle cx="15.500" cy="8.500" r="5"/>', text: '<path d="M5 6.500V4.500h14v2M12 4.500v15M9 19.500h6"/>',
  tape: '<path d="M3 14.500L14.500 3 21 9.500 9.500 21z"/><path d="M7 18.500L18.500 7M5 11.500L11.500 18"/>', laser: '<circle cx="12" cy="12" r="2.600" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2 2M16.400 16.400l2 2M5.600 18.400l2-2M16.400 7.600l2-2"/>',
  hand: '<path d="M7 12.500V6.800a1.500 1.500 0 013 0V11M10 10.500V4.700a1.500 1.500 0 013 0v5.800M13 10.500V5.800a1.500 1.500 0 013 0V12M16 9.300a1.500 1.500 0 013 0V15c0 3.600-2.400 6-6 6-3 0-4.500-1.200-6-3.500L4.300 14a1.500 1.500 0 012.500-1.600L8 14"/>',
  image: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.700"/><path d="M4 17l5-4 3.500 2.500L16 11.500l4.500 4"/>', camera: '<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>',
  graph: '<path d="M4 3v17h17"/><path d="M6.500 6c1.500 12 6.500 12 9 5.500S20 4 20 4"/>', pages: '<rect x="3.500" y="3.500" width="7" height="7.500" rx="1.200"/><rect x="13.500" y="3.500" width="7" height="7.500" rx="1.200"/><rect x="3.500" y="14" width="7" height="7" rx="1.200"/><rect x="13.500" y="14" width="7" height="7" rx="1.200"/>',
  present: '<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M12 16v4M8 20.500h8M10.500 7.500v5l4-2.500z"/>', share: '<path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M5 12v8h14v-8"/>',
  play: '<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.200"/>', spot: '<circle cx="12" cy="12" r="5.500"/><path d="M3 3h18v18H3z"/>', curtain: '<path d="M3 4h18M5 4v12h14V4M12 16v4M9.500 18l2.500 2.500 2.500-2.500"/>', timer: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 2.800h5"/>',
  star: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z"/>', starf: '<path fill="currentColor" d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z"/>', mark: '<path d="M7 3.500h10v17l-5-4-5 4z"/>', markf: '<path fill="currentColor" d="M7 3.500h10v17l-5-4-5 4z"/>',
  folder: '<path d="M3 6.500a1.500 1.500 0 011.500-1.500H9l2.200 2.500h8.300A1.500 1.500 0 0121 9v9.500a1.500 1.500 0 01-1.500 1.500h-15A1.500 1.500 0 013 18.500z"/>', trash: '<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500l1 14h10l1-14M10 10.500v6M14 10.500v6"/>', search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', book: '<path d="M5 3.500h13.500v17H5zM8.500 3.500v17"/>',
  copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="2"/><path d="M15.500 8.500v-3a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2h3"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  cube: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', stamp: '<path d="M9 14.500c0-3-2-4-2-7a5 5 0 0110 0c0 3-2 4-2 7zM4.500 14.500h15v4h-15zM4.500 21.500h15"/>', fx: '<path d="M3 12h3l3 7 4-14h8M14 11l5 7M19 11l-5 7"/>', kit: '<path d="M12 3l4 7H8z"/><circle cx="7" cy="17" r="3.700"/><path d="M13.500 13.500h7v7h-7z"/>', turn: '<path d="M4 12a8 8 0 0113.500-5.800L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 01-13.500 5.800L4 15.500M4 20v-4.500h4.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11.500" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3M8.500 21h7"/>', scan: '<path d="M4 8V5.500A1.500 1.500 0 015.500 4H8M16 4h2.500A1.500 1.500 0 0120 5.500V8M20 16v2.500a1.500 1.500 0 01-1.500 1.500H16M8 20H5.500A1.500 1.500 0 014 18.500V16"/><path d="M7.500 8h9v8h-9zM3 12h18"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.500 12h17M12 3.500c-5 5-5 12 0 17M12 3.500c5 5 5 12 0 17"/>',
  tools: '<path d="M3.5 16L16 3.500l4.500 4.500L8 20.500z"/><path d="M7 12.500l2 2M10 9.500l2.500 2.500M13 6.500l2 2"/>', line: '<path d="M4 20L20 4"/>', arrow: '<path d="M4 20L20 4M11 4h9v9"/>', rect: '<rect x="4" y="6" width="16" height="12"/>', fan: '<path d="M4 19L15.500 4.500A18.500 18.500 0 0 1 21.500 19z"/>', ellipse: '<ellipse cx="12" cy="12" rx="9" ry="7"/>', tri: '<path d="M12 4l9 16H3z"/>', axes: '<path d="M12 21V3M3 12h18M9.500 5.500L12 3l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>', paste: '<path d="M8 5H5v16h14V5h-3"/><rect x="8" y="3" width="8" height="4" rx="1"/>'
};
const icon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[n]; return s; };
const ib = (n, label, onclick, p = {}) => h('button', { type: 'button', className: 'ib ' + (p.cls || ''), 'aria-label': label, title: label, onclick, ...(p.id ? { id: p.id } : {}) }, icon(n), p.text ? h('span', {}, p.text) : null);

let toastT;
function toast(msg, act, fn) {
  const t = $('#toast'); clearTimeout(toastT);
  t.replaceChildren(h('span', {}, msg), act ? h('button', { type: 'button', onclick: () => { t.hidden = true; fn(); } }, act) : '');
  t.hidden = false; toastT = setTimeout(() => { t.hidden = true; }, act ? 6000 : 3200);
}
let popClose = null;
/* 小さな窓の置き場所。いま見えている範囲(キーボード、拡大、安全な余白を除く)に必ず収める。中身や画面の大きさが変わっても置き直す */
const view = () => { const v = window.visualViewport, z = v && v.scale > 1.01 ? 0 : 1, W = Math.min(innerWidth, document.documentElement.clientWidth || innerWidth), H = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight), sb = Math.min(24, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0); return z && v ? { x: v.offsetLeft, y: v.offsetTop, w: Math.min(W, v.width), h: Math.min(H, v.height) - (v.height < H - 80 ? 0 : sb) } : { x: 0, y: 0, w: W, h: H - sb }; };
function keepIn(p, anchor, o = {}) {
  let last = '', side = 0, A = anchor.getBoundingClientRect?.() || anchor; // 押したボタンが描き直されて消えても、最後の位置を使う
  const put = () => {
    if (!p.isConnected) return stop(); const V = view(), M = 8; if (anchor.isConnected) { const a = anchor.getBoundingClientRect(); if (a.width) A = a; }
    p.style.maxHeight = V.h - M * 2 + 'px'; p.style.maxWidth = ''; const w = p.offsetWidth, hh = p.offsetHeight, ax = A.left + A.width / 2, dn = V.y + V.h - A.bottom - M * 2, up = A.top - V.y - M * 2, k = [V.x, V.y, V.w, V.h, w, hh, A.left, A.top].map(Math.round).join(); if (k === last) return; last = k;
    let y; if (o.low) y = V.y + V.h - hh - M; else { if (!side || (side > 0 ? hh > dn : hh > up)) side = hh <= dn ? 1 : hh <= up ? -1 : dn >= up ? 1 : -1; y = side > 0 ? A.bottom + M : A.top - hh - M; }
    let x = ax - w / 2; if (!o.low && hh > dn && hh > up) { const r = V.x + V.w - A.right - M * 2, l = A.left - V.x - M * 2; if (w <= r) x = A.right + M; else if (w <= l) x = A.left - w - M; } // 上にも下にも入らないときは、横に出す
    p.style.left = Math.max(V.x + M, Math.min(V.x + V.w - w - M, x)) + 'px'; p.style.top = Math.max(V.y + M, Math.min(V.y + V.h - hh - M, y)) + 'px';
  };
  const ro = window.ResizeObserver ? new ResizeObserver(put) : null, vv = window.visualViewport, stop = () => { ro?.disconnect(); removeEventListener('resize', put); vv?.removeEventListener('resize', put); vv?.removeEventListener('scroll', put); };
  put(); ro?.observe(p); addEventListener('resize', put); vv?.addEventListener('resize', put); vv?.addEventListener('scroll', put); p.place = put; return stop;
}
function closePop() { if (popClose) { const f = popClose; popClose = null; f(); } }
function pop(anchor, ...kids) {
  const was = popClose && popClose.anchor === anchor; closePop(); if (was) return;
  const p = h('div', { className: 'pop' }, ...kids), back = h('div', { className: 'popback', onpointerdown: e => { e.preventDefault(); e.stopPropagation(); closePop(); } });
  document.body.append(back, p);
  const stop = keepIn(p, anchor, { low: !!anchor.closest?.('.qbar') }); // 図の下の帯から開いた窓は、図をかくさないように下へ寄せる
  popClose = () => { stop(); p.remove(); back.remove(); }; popClose.anchor = anchor;
  return p;
}
const menu = (anchor, items) => pop(anchor, h('div', { className: 'menu', role: 'menu' }, items.filter(Boolean).map(i => i === '-' ? h('hr') : h('button', { type: 'button', role: 'menuitem', className: i.danger ? 'danger' : '', onclick: () => { closePop(); i.fn(); } }, icon(i.i), h('span', {}, i.t), i.on ? icon('check') : null))));
function sheet(title, body, actions, cls = '') {
  $('#toast').hidden = true;
  let done;
  const back = h('div', { className: 'back', onclick: e => { if (e.target === back) close(); } }), prev = document.activeElement;
  const close = v => { if (popClose?.anchor && back.contains(popClose.anchor)) closePop(); back.remove(); removeEventListener('keydown', key, true); prev?.focus?.({ preventScroll: true }); done && done(v); };
  const key = e => { if (e.key !== 'Escape' || $('.pop.num') || back !== [...document.querySelectorAll('.back')].pop()) return; e.stopPropagation(); if (popClose) return closePop(); close(); };
  back.append(h('div', { className: 'sheet ' + cls, role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('header', {}, h('h2', {}, title), ib('x', '閉じる', () => close())), h('div', { className: 'body' }, body), actions ? h('footer', {}, actions(close)) : null));
  document.body.append(back); addEventListener('keydown', key, true);
  return { close, el: back, done: new Promise(r => { done = r; }) };
}
const btn = (t, onclick, cls = '') => h('button', { type: 'button', className: 'btn ' + cls, onclick }, t);
const confirmBox = (title, text, ok, danger) => sheet(title, h('p', {}, text), close => [btn('キャンセル', () => close(false)), btn(ok, () => close(true), danger ? 'danger' : 'main')], 'small').done;
function promptBox(title, value, ok = '保存') {
  const inp = h('input', { id: 'promptField', type: 'text', value, maxlength: '80', 'aria-label': title, onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) s.close(inp.value.trim()); } });
  const s = sheet(title, inp, close => [btn('キャンセル', () => close()), btn(ok, () => close(inp.value.trim()), 'main')], 'small');
  inp.focus(); inp.select(); return s.done;
}
const seg = (opts, val, fn, label) => { const d = h('div', { className: 'seg', role: 'group', 'aria-label': label }); d.append(...opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === val), onclick: e => { d.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); fn(v); } }, t))); return d; };
const toggle = (label, val, fn) => { const c = h('input', { type: 'checkbox', checked: !!val, onchange: () => fn(c.checked) }); return h('label', { className: 'tog' }, h('span', {}, label), c); };
/* 数値の入力: バー、−/＋ ボタン(押し続けると進む)、数字を押すと一覧(スクロール)と直接入力。opt: {fmt: 表示, parse: 読み取り, open: バーの外の値も入れられる, cls} */
const stepper = (label, d, fn) => { let t = 0, was = 0; const stop = () => clearTimeout(t), b = h('button', { type: 'button', className: 'stp', 'aria-label': label, onclick: () => { if (Date.now() - was > 400) fn(); was = 0; } }, d < 0 ? '−' : '＋'); b.addEventListener('pointerdown', () => { let n = 0; const go = () => { if (!b.isConnected) return; if (n++) { fn(); was = Date.now(); } t = setTimeout(go, n === 1 ? 420 : n < 12 ? 110 : 45); }; stop(); go(); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, stop); return b; };
const decs = s => { const m = String(s).split('.')[1]; return m ? Math.min(6, m.length) : 0; };
function range(label, min, max, step, val, fn, unit = '', opt = {}) {
  const d = Math.max(decs(step), decs(min)), fix = v => +(+v).toFixed(Math.max(d, 0)), show = v => (opt.fmt ? opt.fmt(v) : String(fix(v)).replace('-', '−')) + unit; let v = Number.isFinite(+val) ? +val : min;
  const r = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(v), 'aria-label': label, oninput: () => set(+r.value, true) }), o = h('button', { type: 'button', className: 'val', title: '数字を選ぶ・入力する', 'aria-label': label + 'の数字を選ぶ' }, show(v));
  const fill = () => r.style.setProperty('--p', (max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) * 100 : 0) + '%');
  function set(x, own) { x = opt.open ? x : Math.max(min, Math.min(max, x)); if (!own) x = +x.toFixed(6); if (x === v && !own) return; v = x; if (!own) r.value = String(v); o.textContent = show(v); fill(); fn(v); }
  const by = k => { const n = Math.round((v - min) / step + k * (Math.abs((v - min) / step - Math.round((v - min) / step)) > 1e-6 ? .5 : 1)); set(min + n * step); };
  o.onclick = () => numPop(o, { label, min, max, step, v, show, opt, set }); o.addEventListener('wheel', e => { e.preventDefault(); by(e.deltaY < 0 ? 1 : -1); }, { passive: false }); fill();
  const w = h('div', { className: 'rng ' + (opt.cls || '') }, h('span', {}, label), o, stepper(label + 'を減らす', -1, () => by(-1)), r, stepper(label + 'を増やす', 1, () => by(1))); w.set = set; return w;
}
function numPop(anchor, { label, min, max, step, v, show, opt, set }) { // 回して選ぶ一覧と、数字の直接入力
  let s = step; while ((max - min) / s > 200) s *= s / step % 5 ? 5 : 2; const L = []; for (let i = 0; min + i * s <= max + s * 1e-6; i++) L.push(+(min + i * s).toFixed(6)); if (!L.some(x => Math.abs(x - v) < 1e-9) && v > min && v < max) { L.push(v); L.sort((a, b) => a - b); }
  const near = () => L.reduce((a, x, i) => Math.abs(x - v) < Math.abs(L[a] - v) ? i : a, 0), H = 40, list = h('div', { className: 'whl', role: 'listbox', 'aria-label': label }, L.map(x => h('button', { type: 'button', role: 'option', onclick: () => { set(x); close(); } }, show(x)))), er = h('p', { className: 'err', role: 'alert' });
  const inp = h('input', { type: 'text', inputmode: min < 0 || opt.parse ? 'text' : 'decimal', value: opt.raw ? opt.raw() : String(+(+v).toFixed(6)), 'aria-label': label + 'を数字で入力', autocomplete: 'off', autocapitalize: 'off', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } if (e.key === 'Escape') { e.stopPropagation(); close(); } } });
  const ok = () => { const t = inp.value.trim().replace(/[０-９．－]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/−/g, '-'), x = opt.parse ? opt.parse(t) : t === '' ? NaN : +t; if (!Number.isFinite(x)) { er.textContent = '数字で入れてください'; return; } if (!opt.open && (x < min || x > max)) { er.textContent = `${show(min)}〜${show(max)} で入れてください`; return; } set(x); close(); };
  const back = h('div', { className: 'popback top', onpointerdown: e => { e.preventDefault(); e.stopPropagation(); close(); } }), p = h('div', { className: 'pop num', role: 'dialog', 'aria-label': label }, h('b', {}, label), h('div', { className: 'whb' }, list), h('div', { className: 'rowf' }, inp, btn('決定', ok, 'main')), er), close = () => { clearTimeout(t); unkeep(); p.remove(); back.remove(); removeEventListener('keydown', esc, true); }, esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  let t = 0, live = false, unkeep = () => {}; list.addEventListener('scroll', () => { if (!live) return; clearTimeout(t); t = setTimeout(() => { const x = L[Math.max(0, Math.min(L.length - 1, Math.round(list.scrollTop / H)))]; mark(x); v = x; set(x); inp.value = opt.raw ? opt.raw() : String(x); }, 90); });
  const mark = x => [...list.children].forEach((b, i) => b.setAttribute('aria-selected', String(L[i] === x)));
  document.body.append(back, p); addEventListener('keydown', esc, true); unkeep = keepIn(p, anchor);
  const i = near(); mark(L[i]); list.scrollTop = i * H; requestAnimationFrame(() => requestAnimationFrame(() => { live = true; }));
}
const select = (label, opts, val, fn) => { const s = h('select', { 'aria-label': label, onchange: () => fn(opts[s.selectedIndex][0]) }, opts.map(([v, t]) => h('option', { value: String(v) }, t))); s.selectedIndex = Math.max(0, opts.findIndex(x => x[0] === val)); return s; };
function pickFile(accept, multiple, capture) {
  return new Promise(res => { const i = h('input', { type: 'file', accept, multiple: !!multiple, style: { display: 'none' } }); if (capture) i.setAttribute('capture', 'environment'); i.onchange = () => { res([...i.files]); i.remove(); }; i.addEventListener('cancel', () => { res([]); i.remove(); }); document.body.append(i); i.click(); });
}

/* ---- ファイルの保存 ---- */
let dl = null;
window.claude?.use?.('downloads').then(d => { dl = d; });
async function saveFile(name, blob) {
  name = name.replace(/[\\/:*?"<>|\n]/g, '_');
  if (window.claude?.use) {
    dl = dl || await claude.use('downloads');
    if (!dl) return toast('この画面では保存できません。ブラウザで開き直してください');
    try { await dl.save({ filename: name, data: blob }); toast('書き出しました'); } catch (e) { if (e.code !== 'declined') toast('保存できませんでした。ブラウザで開くと保存できることがあります'); }
    return;
  }
  const f = new File([blob], name, { type: blob.type });
  const save = async () => {
    if (/iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { return e.name === 'AbortError'; } }
    const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
  };
  if (!await save()) { const s = sheet('書き出しの準備ができました', h('p', {}, name), close => [btn('保存する', async () => { await save(); close(); }, 'main')], 'small'); await s.done; }
}

/* ---- PDF ---- */
const scripts = {};
const script = src => scripts[src] = scripts[src] || new Promise((ok, ng) => { const s = h('script', { src }); s.onload = ok; s.onerror = () => { delete scripts[src]; ng(new Error('読み込めませんでした')); }; document.head.append(s); });
let cmaps;
class CMaps { async fetch({ name }) { cmaps = cmaps || fetch('lib/cmaps.json').then(r => r.json()); const s = (await cmaps)[name]; if (!s) throw new Error('CMap ' + name); return { cMapData: Uint8Array.from(atob(s), c => c.charCodeAt(0)), compressionType: 1 }; } }
const pdfDocs = new Map();
function pdfDoc(blobId) {
  if (!pdfDocs.has(blobId)) {
    const p = (async () => { const b = await Store.getBlob(blobId); if (!b) throw new Error('PDF が見つかりません'); return openPdf(await b.arrayBuffer()); })();
    p.catch(() => pdfDocs.delete(blobId)); pdfDocs.set(blobId, p);
    if (pdfDocs.size > 3) { const [k, v] = pdfDocs.entries().next().value; pdfDocs.delete(k); v.then(d => d.destroy(), () => {}); }
  }
  return pdfDocs.get(blobId);
}
async function openPdf(data, password) {
  await script('lib/pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
  return pdfjsLib.getDocument({ data, password, isEvalSupported: false, CMapReaderFactory: CMaps, useWorkerFetch: false }).promise;
}
async function pdfRender(page, scale, region) { // region: 端末 px の [x,y,w,h]
  const d = await pdfDoc(page.bg.b), pg = await d.getPage(page.bg.n), k = page.w / pg.getViewport({ scale: 1 }).width, vp = pg.getViewport({ scale: k * scale });
  const cv = h('canvas'); cv.width = region ? region[2] : Math.round(page.w * scale); cv.height = region ? region[3] : Math.round(page.h * scale);
  await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: region ? [1, 0, 0, 1, -region[0], -region[1]] : null }).promise;
  return cv;
}
const images = new Map();
function getImg(id, ready) {
  const v = images.get(id); if (v && v.im) return v.im;
  if (!v) {
    const o = { im: null, cb: [] }; images.set(id, o);
    o.p = Store.getBlob(id).then(b => new Promise((ok, ng) => { if (!b) return ng(); const im = new Image(); im.onload = () => ok(im); im.onerror = ng; im.src = URL.createObjectURL(b); })).then(im => { o.im = im; o.cb.forEach(f => f()); }, () => {});
  }
  if (ready) images.get(id).cb.push(ready);
  return null;
}
async function renderPage(page, scale, opt = {}) { // 書き出し・サムネイル用
  await Promise.all(page.els.filter(e => e.t === 't' && e.ff).map(Ink.fontReady));
  await Promise.all(page.els.map(e => Mat.ready(e)));
  await Promise.all(page.els.filter(e => e.t === 'i').map(e => (getImg(e.b), images.get(e.b).p)));
  const cv = h('canvas'); cv.width = Math.round(page.w * scale); cv.height = Math.round(page.h * scale);
  const c = cv.getContext('2d'); c.scale(cv.width / page.w, cv.height / page.h);
  if (!opt.noBg) {
    if (page.bg.t === 'pdf') { try { const b = await pdfRender(page, scale); c.drawImage(b, 0, 0, page.w, page.h); b.width = 0; } catch { c.fillStyle = '#fff'; c.fillRect(0, 0, page.w, page.h); } }
    else Ink.drawPaper(c, page.bg, page.w, page.h);
  }
  Ink.drawEls(c, opt.els || page.els, page.bg.paper || 'white', getImg);
  return cv;
}
const toBlob = (cv, type, q) => new Promise(r => cv.toBlob(b => { cv.width = 0; r(b); }, type, q));
async function thumb(id) {
  const p = await Store.getPage(id); if (!p) return null;
  const t = await Store.get('kv', 'th:' + id); if (t && t.u === p.u) return t.d;
  const u = p.u, cv = await renderPage(p, 300 / p.w), d = cv.toDataURL('image/jpeg', .82); cv.width = 0;
  Store.put('kv', { u, d }, 'th:' + id); return d;
}
async function exportPdf(note, ids, progress) {
  await script('lib/pdf-lib.min.js');
  const { PDFDocument, BlendMode } = PDFLib, out = await PDFDocument.create(), src = new Map(), K = .75;
  let i = 0;
  for (const id of ids) {
    progress(++i, ids.length); await new Promise(r => setTimeout(r));
    const p = await Store.getPage(id); if (!p) continue;
    let pg = null;
    if (p.bg.t === 'pdf') {
      if (!src.has(p.bg.b)) src.set(p.bg.b, await Store.getBlob(p.bg.b).then(async b => PDFDocument.load(await b.arrayBuffer())).catch(() => null));
      const s = src.get(p.bg.b);
      if (s && s.getPage(p.bg.n - 1).getRotation().angle % 360 === 0) { // 元の PDF ページをそのまま残し、書き込みだけを重ねる
        [pg] = await out.copyPages(s, [p.bg.n - 1]); out.addPage(pg);
        const b = pg.getCropBox(), hl = p.els.filter(e => Ink.layer(e) === 1), rest = p.els.filter(e => Ink.layer(e) !== 1);
        for (const [els, mode] of [[hl, BlendMode.Multiply], [rest, BlendMode.Normal]]) if (els.length) {
          const png = await out.embedPng(await (await toBlob(await renderPage(p, 2.4, { noBg: true, els }), 'image/png')).arrayBuffer());
          pg.drawImage(png, { x: b.x, y: b.y, width: b.width, height: b.height, blendMode: mode });
        }
      }
    }
    if (!pg) {
      const jpg = await out.embedJpg(await (await toBlob(await renderPage(p, 2.4), 'image/jpeg', .92)).arrayBuffer());
      pg = out.addPage([p.w * K, p.h * K]); pg.drawImage(jpg, { x: 0, y: 0, width: p.w * K, height: p.h * K });
    }
  }
  out.setTitle(note.title);
  return new Blob([await out.save()], { type: 'application/pdf' });
}

/* ---- バックアップ ---- */
const b64 = async b => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
async function makeBackup(notes) {
  const o = { app: 'tegaki-note', v: 1, folders: Store.live('f'), notes: [], pages: [], blobs: {}, mine: (await Store.get('kv', 'mine') || []).map(m => ({ n: m.n, els: m.els.map(Ink.packEl) })) };
  for (const n of notes) {
    o.notes.push(n); for (const r of n.recs || []) for (const q of r.parts) { const d = await Store.getBlob(q.b); if (d) o.blobs[q.b] = { t: d.type, d: await b64(d) }; }
    for (const r of n.pages) { const p = await Store.getPage(r.id); if (!p) continue; o.pages.push(Store.pack(p)); for (const b of Store.blobsOf(p)) if (!o.blobs[b]) { const d = await Store.getBlob(b); if (d) o.blobs[b] = { t: d.type, d: await b64(d) }; } }
  }
  return new Blob([JSON.stringify(o)], { type: 'application/json' });
}
async function readBackup(text) { // 既存のノートは上書きせず、別のノートとして加える
  const o = JSON.parse(text); if (o.app !== 'tegaki-note' || !Array.isArray(o.notes)) throw new Error('このアプリのバックアップではありません');
  const map = {}, id = k => map[k] = map[k] || Ink.uid();
  for (const [k, b] of Object.entries(o.blobs)) await Store.addBlob(new Blob([Uint8Array.from(atob(b.d), c => c.charCodeAt(0))], { type: b.t }), id(k));
  const names = new Map(Store.live('f').map(f => [f.title, f.id]));
  for (const f of o.folders || []) if (names.has(f.title)) map[f.id] = names.get(f.title); else if (o.notes.some(n => n.folder === f.id)) await Store.saveNote({ ...f, id: id(f.id) });
  for (const p of o.pages) { const q = Store.unpack(p); q.id = id(p.id); q.note = id(p.note); if (q.bg.b) q.bg = { ...q.bg, b: id(q.bg.b) }; q.els = q.els.map(e => e.t === 'i' ? { ...e, b: id(e.b) } : e); await Store.put('pages', Store.pack(q)); }
  for (const n of o.notes) await Store.saveNote({ ...n, id: id(n.id), gone: [], folder: n.folder ? map[n.folder] || null : null, pages: n.pages.map(p => ({ ...p, id: id(p.id) })), ...(n.recs ? { recs: n.recs.map(r => ({ ...r, id: Ink.uid(), parts: r.parts.map(q => ({ ...q, b: id(q.b) })) })) } : {}) }, true);
  if (Array.isArray(o.mine) && o.mine.length) { const l = await Store.get('kv', 'mine') || [], had = new Set(l.map(m => m.n + m.els.length)); await Store.put('kv', [...l, ...o.mine.map(m => ({ n: m.n, els: m.els.map(Ink.unpackEl) })).filter(m => !had.has(m.n + m.els.length))], 'mine'); }
  return o.notes.length;
}
