/* sound.js: ピアノなどの音。録音した音は使わず、倍音を重ねて作る。一度作った音は覚えておくので、2 回目からはすぐ鳴る。 */
const Sound = (() => {
  let ac = null, out = null; const bank = new Map(), HZ = m => 440 * 2 ** ((m - 69) / 12);
  const VOICES = [['piano', 'ピアノ'], ['organ', 'オルガン'], ['box', 'オルゴール'], ['triangle', 'やわらかい電子音'], ['sine', '澄んだ音'], ['square', '電子音'], ['sawtooth', '弦のような音']];
  function ctx() { // 音は画面に触れたときだけ始められる
    if (!ac) { try { navigator.audioSession.type = 'playback'; } catch { /* 古い端末 */ } ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume(); return ac;
  }
  /* 1 つの音の波。倍音は少しずつ高めにずれ、高い倍音ほど早く消える */
  function wave(m, v) {
    const key = v + m; let b = bank.get(key); if (b) return b; const a = ctx(), sr = 32000, f0 = HZ(m), box = v === 'box', len = Math.round(sr * (box ? 2.2 : Math.max(1.2, Math.min(4, 4.4 - (m - 40) * .035)))), d = new Float32Array(len), B = box ? .004 : .00035 * 2 ** ((m - 60) / 18), life = Math.sqrt(262 / f0);
    const N = box ? 4 : Math.min(16, Math.floor(9000 / f0)); for (let k = 1; k <= Math.max(1, N); k++) for (const cent of box ? [0] : [-.6, .7]) { const f = f0 * k * Math.sqrt(1 + B * k * k) * 2 ** (cent / 1200); if (f > sr * .46) break; const A = (box ? [1, .18, .32, .08][k - 1] : (Math.abs(Math.sin(k * Math.PI / 7.6)) + .06) / k ** 1.05 * Math.exp(-k * .09 * Math.sqrt(f0 / 262))) * .5, t1 = life * .5 / (1 + .22 * k), t2 = life * 2.6 / (1 + .28 * k), w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), e1 = A * .62, e2 = A * .38; const g1 = Math.exp(-1 / (t1 * sr)), g2 = Math.exp(-1 / (t2 * sr)); for (let i = 0; i < len; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * (e1 + e2); e1 *= g1; e2 *= g2; } }
    let s = 0; if (!box) for (let i = 0; i < 900; i++) { s += ((i * 7919 % 1000) / 500 - 1 - s) * .25; d[i] += s * .12 * (1 - i / 900) ** 2; } // 弦をたたく音
    let top = 0; for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(d[i])); const fade = Math.min(len, sr * .2); for (let i = 0; i < len; i++) d[i] *= .8 / top * Math.min(1, i / 40) * Math.min(1, (len - i) / fade);
    b = a.createBuffer(1, len, sr); b.copyToChannel(d, 0); if (bank.size > 90) bank.delete(bank.keys().next().value); bank.set(key, b); return b;
  }
  /* 鳴らす。返した関数を呼ぶと、指を離したときのように消える */
  function play(m, { v = 'piano', at = 0, len = 0, vol = .55 } = {}) {
    const a = ctx(), t = Math.max(a.currentTime, at), g = a.createGain(); g.connect(out); let src; const low = v === 'piano' || v === 'box';
    if (low) { src = [a.createBufferSource()]; src[0].buffer = wave(m, v); g.gain.setValueAtTime(vol, t); } else { src = (v === 'organ' ? [[1, .5], [2, .3], [3, .14], [4, .1]] : [[1, 1]]).map(([k, x]) => { const o = a.createOscillator(), h = a.createGain(); o.type = v === 'organ' ? 'sine' : v; o.frequency.value = HZ(m) * k; h.gain.value = x; o.connect(h); h.connect(g); return o; }); const loud = vol * (v === 'square' || v === 'sawtooth' ? .25 : .55); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(loud, t + .012); if (v !== 'organ') g.gain.setTargetAtTime(loud * .02, t + .02, .6); }
    for (const s of src) { if (low) s.connect(g); s.start(t); } const off = (w = a.currentTime) => { try { g.gain.cancelScheduledValues(w); g.gain.setTargetAtTime(.0001, w, .09); for (const s of src) s.stop(w + .6); } catch { /* もう止まっている */ } }; if (len) off(t + len); else if (!low) off(t + 3); return () => off();
  }
  /* 楽譜や和音を順に鳴らす。L: [{m:[高さ], d:拍}]。step は音が変わるたびに呼ぶ */
  let run = null; const stop = () => { if (!run) return; const r = run; run = null; clearTimeout(r.t); r.off.forEach(f => f()); r.end?.(); };
  function song(L, { bpm = 96, v, step, end } = {}) {
    stop(); const a = ctx(), beat = 60 / bpm, r = run = { off: [], end, t: 0 }; let at = a.currentTime + .08, i = 0;
    if (L.length > 100) { for (const m of new Set(L.flatMap(n => n.m))) if (v == null || v === 'piano') wave(m, 'piano'); at = a.currentTime + .1; } // 長い曲は、先に音を作っておく
    const next = () => { if (run !== r) return; if (i >= L.length) { run = null; return end?.(); } const n = L[i++], d = n.d * beat; r.off = [...(n.len ? r.off.slice(-24) : []), ...n.m.map((m, k) => play(m, { v, at, len: n.len ? n.len[k] * beat : d * .95, vol: n.vol?.[k] }))]; step?.(n, i - 1); at += d; r.t = setTimeout(next, Math.max(0, (at - a.currentTime) * 1000 - (n.len ? 120 : 40))); }; next();
  }
  return { VOICES, ctx, play, song, stop, get on() { return !!run; }, midi: s => (s / 7 | 0) * 12 + [0, 2, 4, 5, 7, 9, 11][s % 7] + 12 };
})();
