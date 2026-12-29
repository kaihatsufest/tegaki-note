/* bun.js: 日本語の文を、読みやすい切れ目(文節)で折り返す。
   かなの後に漢字、カタカナ、英数字が来る所と、読点の後を切れ目とみなす。辞書は使わないので軽い */
const Bun = (() => {
  const HIRA = /[ぁ-ゖ]/, KATA = /[ァ-ヺー]/, KAN = /[一-鿿々〆ヶ]/, WORD = /[A-Za-z0-9\u00a0-\u024f\u0370-\u03ff\u2070-\u209c\ufffc'′’.,%°√∠△²³_^+\-−×÷=≒≠<>≦≧±/⁄:*|∞∝⇔⇒→←↔]/;
  const NOHEAD = /[、。，．・：；？！）」』】〕〉》”’ー〜…)\],.!?:;%々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /[（「『【〔〈《“(\[]/, SHUT = /[）」』】〕〉》”)\]]/;
  const INDEP = /^(?:こと(?!ば|し)|もの|とき|ところ|ため|すべて|それぞれ|その|この|どの|いくつ|もっと|およそ|さらに|なる(?!べ)|なり|なら(?:な|ない|ず)|なっ|する(?!ど)|すると|しない|して|した(?!が)|できる|でき|わかる|わける|かける|かけ算|たす|ひく|わる|くらべ|そろえ|おなじ|ちょうど|ほぼ|つねに|いつも|よって|したがって|つまり|まず|また(?!は)|または|かつ|ならば|ある|ない(?:とき|もの|こと))/, PART = /[をにがはもとへ]/;
  const kind = c => HIRA.test(c) ? 'h' : KATA.test(c) ? 'k' : KAN.test(c) ? 'c' : WORD.test(c) ? 'w' : c === ' ' || c === '　' ? 's' : 'o';
  /* 2: 文の切れ目、1: 文節の切れ目、.5: 長いときだけ切ってよい所、0: 切らない */
  function rank(s, i) {
    const a = s[i - 1], b = s[i], A = kind(a), B = kind(b); if (NOHEAD.test(b) || OPEN.test(a)) return 0; if (/[\ud800-\udbff]/.test(a)) return 0;
    if (B === 's' || a === 'っ' || i > 1 && /すき間|さび形|かな文|[たひかわ][しきけり]算|わび茶/.test(s.slice(i - 2, i + 1))) return 0;
    if (/[、。！？!?；;]/.test(a) || a === '…') return 2; if (a === ',' && B !== 'w') return 2;
    if (A === 's') { let j = i - 1; while (j > 0 && kind(s[j - 1]) === 's') j--; if (!j) return 0; const p = s[j - 1], P = kind(p); if (i - j > 1 || a === '　') return 2; if (/[0-9]/.test(p)) return B === 'w' && !/[A-Za-z]/.test(b) ? .5 : 0; if (/[=≒+\-−×÷]/.test(p)) return .5; if (/[A-Za-z]/.test(p) && /[A-Za-z]/.test(b)) return 1; if (NOHEAD.test(p) || SHUT.test(p)) return 1; if (P === 'c' || P === 'k') return /[0-9]/.test(b) ? 0 : B === 'h' ? 0 : .5; if (P === 'h') return 1; return B === 'h' ? 0 : .5; }
    if (OPEN.test(b)) return A === 'w' ? 0 : A === 'h' ? 1 : .5;
    if (SHUT.test(a)) return B === 'h' ? 0 : B === 'w' && /[a-zA-Z0-9]/.test(b) ? .5 : B === 'w' ? 0 : 1;
    if (a === '・' || a === '／' || a === '/') return .5; if (a === '：' || a === ':') return B === 'w' ? 0 : 1;
    if (A === 'h' && B === 'h') { const t = s.slice(i, i + 6); if (!INDEP.test(t)) return 0; if (PART.test(a)) return /^ある|^ない/.test(t) && a === 'と' ? 0 : 1; if (/[るたいのな]/.test(a) && /^(?:こと|もの|とき|ところ|ため)/.test(t)) return a === 'の' || a === 'な' || kind(s[i - 2] || '') !== 'o' ? 1 : 0; if (/[てで]/.test(a) && /^(?:その|この|まず|さらに|かける|たす|ひく|わる)/.test(t)) return 1; return 0; }
    if (A === 'h') {
      let j = i - 1; while (j > 0 && HIRA.test(s[j - 1])) j--; const run = s.slice(j, i), p = j ? kind(s[j - 1]) : 'o'; // run: 直前のひらがなの並び
      if (/^[おご]$/.test(run) || /[をのにがはとも][おご]$/.test(run) && B === 'c' && run.length > 1) return 0;
      if (p === 'c' && run.length === 1 && /[きしちみりぎじびけべめれえせいれげ]/.test(run) && B === 'c') return .5; // 引き算、割り算、組み合わせ
      if (p === 'c' && /^(?:わせ|ろえ|らえ|かえ)$/.test(run) && B === 'c') return .5;
      return 1;
    }
    if (A === B) return A === 'c' ? .3 : 0; if (B === 'h') { const t = s.slice(i, i + 6); return (A === 'c' || A === 'k' || A === 'w') && /^(?:または|および|ならびに|それぞれ)/.test(t) ? 1 : 0; }
    if (A === 'w' || B === 'w') return A === 'o' || B === 'o' ? .5 : .2; return .5; // 漢字とカタカナの境目
  }
  const memo = new Map();
  function ranks(s) { let r = memo.get(s); if (!r) { r = new Float32Array(s.length + 1); for (let i = 1; i < s.length; i++) r[i] = rank(s, i); memo.set(s, r); if (memo.size > 600) memo.delete(memo.keys().next().value); } return r; }
  /* 1 段落を折り返す。wid(i, j) は i 文字目から j 文字目までの幅。返すのは各行の [始め, 終わり] */
  function lines(s, W, wid) {
    const R = ranks(s), n = s.length, out = []; let a = 0;
    const cuts = (a, W) => { let e = a + 1; while (e < n && wid(a, e + 1) <= W) e++; return e; };
    while (a < n) {
      while (a < n && a && s[a] === ' ') a++; const e = cuts(a, W); if (e >= n) { out.push([a, n]); break; } let best = -1, val = -1e9;
      for (let i = e; i > a; i--) { const r = R[i], fill = wid(a, i) / W; if (!r) continue; const v = r * 1.1 - (1 - fill) * (r >= 1 ? 1.5 : 1.3) - (n - i <= 2 ? .6 : 0) + (r >= 1 ? .35 : 0); if (v > val) { val = v; best = i; } if (fill < .3) break; }
      if (best < 0) { best = e; while (best > a + 1 && (NOHEAD.test(s[best]) || OPEN.test(s[best - 1]) || /[\ud800-\udbff]/.test(s[best - 1]) || kind(s[best]) === 'w' && kind(s[best - 1]) === 'w' && best > a + 2 && wid(a, best) > W * .5)) best--; if (best <= a + 1) best = e; }
      out.push([a, best]); a = best;
    }
    if (!out.length) out.push([0, 0]); const m = out.length; // 最後の行に 1〜3 字だけ残るときは、前の行と分け直す
    if (m > 1) { const [p, q] = [out[m - 2], out[m - 1]], w2 = wid(...q); if (w2 < W * .2) { const tot = wid(p[0], n); let b = -1, bv = 1e9; for (let i = p[0] + 1; i < q[1]; i++) { if (R[i] < 1 || wid(p[0], i) > W || wid(i, n) > W) continue; const v = Math.abs(wid(p[0], i) - tot * .62) - R[i] * W * .06; if (v < bv) { bv = v; b = i; } } if (b > 0 && b < q[0]) { p[1] = b; let k = b; while (s[k] === ' ') k++; q[0] = k; } } }
    return out;
  }
  const mc = document.createElement('canvas').getContext('2d');
  /* 決まった幅の文を行に分ける。w1 は 1 文字ごとの幅を返す関数か、文字の設定(font) */
  function wrap(s, W, font) { const o = [], c = typeof font === 'string' ? (mc.font = font, mc) : font; for (const l of String(s).split('\n')) { const wid = (i, j) => c.measureText(l.slice(i, j)).width; if (wid(0, l.length) <= W) { o.push(l); continue; } for (const [i, j] of lines(l, W, wid)) o.push(l.slice(i, j).trimEnd()); } return o; }
  /* 画面の文: 切れ目に幅のない空白を入れる。CSS の keep-all と組で使う */
  const z = s => { if (!/[぀-鿿]/.test(s)) return s; const R = ranks(s); let o = s[0] || ''; for (let i = 1; i < s.length; i++) o += (R[i] >= .5 ? '\u200b' : '') + (s[i] === ' ' && R[i + 1] < .5 ? '\u00a0' : s[i]); return o; };
  return { rank, lines, wrap, z, split: s => { const R = ranks(s), o = []; let a = 0; for (let i = 1; i <= s.length; i++) if (i === s.length || R[i] >= 1) { o.push(s.slice(a, i)); a = i; } return o; } };
})();
