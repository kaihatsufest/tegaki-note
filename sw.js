/* 一度開けばオフラインでも動くように、アプリの部品を端末に保存する。更新したら V を変える。 */
const V = 'note-19', FILES = ['./', 'index.html', 'style.css', 'ink.js', 'graph.js', 'shape.js', 'score.js', 'mat.js', 'mat2.js', 'mat3.js', 'form.js', 'pic.js', 'handy.js', 'insert.js', 'store.js', 'ui.js', 'editor.js', 'gauge.js', 'tools.js', 'lesson.js', 'library.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/pdf-lib.min.js', 'lib/cmaps.json', 'lib/maps.json', 'lib/illust.json', 'sound.js', 'turca.js', 'mat4.js', 'mat5.js', 'mat6.js', 'mat7.js', 'tools2.js', 'atlas.js', 'atlas-data.js', 'tex.js', 'fml.js', 'catalog.js', 'fdata/tags.js', 'fdata/bio.js', 'fdata/chem.js', 'fdata/civ.js', 'fdata/geo.js', 'fdata/hist.js', 'fdata/hum.js', 'fdata/figs.js', 'fdata/info.js', 'fdata/math1.js', 'fdata/math2.js', 'fdata/phys.js', 'lib/world.json', 'lib/theme.json', 'lib/admin.json', 'lib/japan.json', 'lib/muni.json', 'lib/fonts/KaTeX_AMS-Regular.woff2', 'lib/fonts/KaTeX_Main-Bold.woff2', 'lib/fonts/KaTeX_Main-Regular.woff2', 'lib/fonts/KaTeX_Math-Italic.woff2', 'lib/fonts/KaTeX_Size2-Regular.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('note-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: !font }).then(r => r || fetch(e.request).then(n => { if (n.ok || n.type === 'opaque') { const c = n.clone(); caches.open(V).then(k => k.put(e.request, c)); } return n; })));
});
