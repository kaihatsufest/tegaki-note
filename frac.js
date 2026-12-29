/* frac.js: 「1/2」のような書き方を、横線の上と下に分かれた分数で見せる。
   文字の中の ⁄(U+2044)は必ず分数にする。auto のときは、ふつうの / も数どうしなら分数にする(m/s や TCP/IP はそのまま)。 */
const Frac = (() => {
  const RUN = /[\dA-Za-z.π√θλμσαβγωΔΩ′'²³⁴ⁿ₀-₉ₙ%|×!]/, NUM = /^√?\d[\d.]*[a-zA-Zπθλ√²³!]?\d*$|^[a-zA-Zθλφ]?[√π]\d*$|^[a-zA-Zθλ][²³]?$/, DEN = /^√?\d+[a-zπθλ√²³]?\d*$|^√\d+$/, memo = new Map();
  const back = (s, i) => { // i の手前で終わる 1 かたまりの始まり
    if (s[i - 1] === ')') { let n = 0, k = i - 1; for (; k >= 0; k--) { if (s[k] === ')') n++; else if (s[k] === '(' && !--n) break; } if (k < 0) return i; while (k > 0 && /[A-Za-z√′'²]/.test(s[k - 1])) k--; return k; }
    let k = i; while (k > 0 && RUN.test(s[k - 1])) k--; return k;
  };
  const fore = (s, i) => {
    let k = i; while (k < s.length && RUN.test(s[k])) k++;
    if (s[k] === '(' && (k === i || /(sin|cos|tan|log|ln|exp|[fgPE√′'])$/.test(s.slice(i, k)))) { let n = 0, j = k; for (; j < s.length; j++) { if (s[j] === '(') n++; else if (s[j] === ')' && !--n) break; } if (j < s.length) { j++; while (j < s.length && /[²³⁴ⁿ]/.test(s[j])) j++; return j; } }
    while (k > i && s[k - 1] === '.') k--; return k;
  };
  const bare = t => { if (t[0] !== '(' || t[t.length - 1] !== ')') return t; let n = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '(') n++; else if (t[i] === ')' && !--n && i < t.length - 1) return t; } return t.slice(1, -1); };
  const VUL = { '½': '1⁄2', '⅓': '1⁄3', '⅔': '2⁄3', '¼': '1⁄4', '¾': '3⁄4', '⅕': '1⁄5', '⅙': '1⁄6', '⅛': '1⁄8' };
  function split(s, auto) { // → 文字と {n, d} の配列。分数がなければ null
    if (typeof s === 'string' && /[½⅓⅔¼¾⅕⅙⅛]/.test(s)) s = s.replace(/[½⅓⅔¼¾⅕⅙⅛]/g, c => '\u200b' + VUL[c] + '\u200b');
    if (typeof s !== 'string' || !(s.includes('⁄') || (auto && s.includes('/')))) return null; const key = (auto ? 'a' : 'f') + s; if (memo.has(key)) return memo.get(key);
    const o = []; let at = 0;
    for (let i = 1; i < s.length - 1; i++) {
      const f = s[i] === '⁄'; if (!f && !(auto && s[i] === '/')) continue; let L = i, R = i + 1; if (s[L - 1] === ' ' && f) L--; if (s[R] === ' ' && f) R++; const a = back(s, L), b = fore(s, R); if (a < at || a === L || b === R) continue; const n = s.slice(a, L), d = s.slice(R, b);
      if (!f && !(NUM.test(n) && DEN.test(d) && s[b] !== '/' && s[a - 1] !== '/')) continue;
      if (a > at) o.push(s.slice(at, a)); o.push({ n: bare(n), d: bare(d) }); at = b; i = b;
    }
    if (at && at < s.length) o.push(s.slice(at)); const r = at ? o.filter(t => t !== '\u200b') : null; if (memo.size > 3000) memo.clear(); memo.set(key, r); return r;
  }
  const size = c => +(/([\d.]+)px/.exec(c.font)?.[1] || 16), Z = .74, small = (c, f) => { const old = c.font; c.font = old.replace(/([\d.]+)px/, (_, v) => v * Z + 'px'); const r = f(); c.font = old; return r; };
  const parts = (c, S) => { const fs = size(c); return S.map(t => typeof t === 'string' ? c.measureText(t).width : small(c, () => Math.max(c.measureText(t.n).width, c.measureText(t.d).width)) + fs * .24); };
  const width = (c, s, auto) => { const S = split(s, auto); return S ? parts(c, S).reduce((a, b) => a + b, 0) : c.measureText(s).width; };
  function draw(c, s, x, y, auto, fn = 'fillText') { // textBaseline は middle のつもり
    const S = split(s, auto); if (!S) return c[fn](s, x, y); const W = parts(c, S), T = W.reduce((a, b) => a + b, 0), al = c.textAlign, fs = size(c), up = c.textBaseline === 'middle' ? 0 : c.textBaseline === 'top' ? fs * .5 : -fs * .34, m = y + up; if (al === 'center') x -= T / 2; else if (al === 'right' || al === 'end') x -= T;
    S.forEach((t, i) => { if (typeof t === 'string') { c.textAlign = 'left'; c[fn](t, x, y); } else { const mid = x + W[i] / 2, bl = c.textBaseline; c.textAlign = 'center'; c.textBaseline = 'middle'; small(c, () => { c[fn](t.n, mid, m - fs * .42); c[fn](t.d, mid, m + fs * .46); }); c.textBaseline = bl; if (fn === 'fillText') c.fillRect(x + fs * .05, m - fs * .03, W[i] - fs * .1, Math.max(.7, fs * .06)); } x += W[i]; }); c.textAlign = al;
  }
  function html(s, auto = true) { // 画面の部品の中で使う
    const S = split(s, auto); if (!S) return [s]; return S.map(t => { if (typeof t === 'string') return t; const el = document.createElement('span'), a = document.createElement('i'), b = document.createElement('i'); el.className = 'frac'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${t.d} 分の ${t.n}`); a.textContent = t.n; b.textContent = t.d; el.append(a, b); return el; });
  }
  return { split, width, draw, html };
})();
