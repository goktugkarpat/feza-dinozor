"""Sayfaya enjekte edilen ölçüm kancaları (hiz.py kullanır). SAYIM: çizim/bellek/derleme sayar (yavaşlatır). KOS: oyunu sürer ve ölçer."""

# Sayfadan ÖNCE yüklenir. window.__h = sayaçlar.
SAYIM = r"""
(() => {
  const h = window.__h = { cagri:0, ucgen:0, gCagri:0, gUcgen:0, cok:0, golge:false, sahip:'?', pay:{}, link:0, derle:0, yukB:0, tamponB:0, doku:new Map(), rb:new Map(), tampon:new Map() };
  const P = WebGL2RenderingContext.prototype, E = WebGL2RenderingContext;
  function say(mod, n, kac) { const u = (mod === 4 ? n / 3 : mod === 5 || mod === 6 ? Math.max(0, n - 2) : 0) * kac;
    const p = h.pay[h.sahip] || (h.pay[h.sahip] = { c:0, u:0, gc:0, gu:0 });
    if (h.golge) { h.gCagri++; h.gUcgen += u; p.gc++; p.gu += u; } else { h.cagri++; h.ucgen += u; p.c++; p.u += u; } }
  const sar = (ad, f) => { const o = P[ad]; P[ad] = function () { f.apply(this, arguments); return o.apply(this, arguments); }; };
  sar('drawElements', (m, n) => say(m, n, 1)); sar('drawArrays', (m, i, n) => say(m, n, 1));
  sar('drawElementsInstanced', (m, n, t, o, k) => say(m, n, k)); sar('drawArraysInstanced', (m, i, n, k) => say(m, n, k));
  const ge = P.getExtension; P.getExtension = function (ad) { const e = ge.call(this, ad);
    if (e && ad === 'WEBGL_multi_draw' && !e.__s) { e.__s = 1;
      const a = e.multiDrawElementsWEBGL; e.multiDrawElementsWEBGL = function (m, c, co, t, o, oo, k) { let n = 0; for (let i = 0; i < k; i++) n += c[co + i]; h.cok += k; say(m, n, 1); return a.apply(e, arguments); };
      const b = e.multiDrawArraysWEBGL; e.multiDrawArraysWEBGL = function (m, f, fo, c, co, k) { let n = 0; for (let i = 0; i < k; i++) n += c[co + i]; h.cok += k; say(m, n, 1); return b.apply(e, arguments); };
      const d = e.multiDrawElementsInstancedWEBGL; if (d) e.multiDrawElementsInstancedWEBGL = function (m, c, co, t, o, oo, ic, io, k) { let n = 0; for (let i = 0; i < k; i++) n += c[co + i] * ic[io + i]; h.cok += k; say(m, n, 1); return d.apply(e, arguments); }; }
    return e; };
  sar('linkProgram', () => h.link++); sar('compileShader', () => h.derle++);
  // bellek
  let birim = 0; const bag = {}; const hed = t => (t >= 0x8515 && t <= 0x851A) ? 0x8513 : t;
  sar('activeTexture', u => { birim = u; }); sar('bindTexture', (t, x) => { bag[birim + ':' + t] = x; });
  const B = { 0x8229:1, 0x822B:2, 0x822D:2, 0x822F:4, 0x822E:4, 0x8230:8, 0x8058:4, 0x8C43:4, 0x8051:3, 0x8C41:3, 0x8D62:2, 0x8056:2, 0x8057:2, 0x8059:4, 0x8C3A:4, 0x8C3D:4, 0x881A:8, 0x881B:6, 0x8814:16, 0x8815:12, 0x81A5:2, 0x81A6:4, 0x88F0:4, 0x8CAC:4, 0x8CAD:8, 0x1908:4, 0x1907:3, 0x1903:1, 0x1909:1, 0x190A:2 };
  const bpp = f => B[f] || 4; const doku = t => bag[birim + ':' + hed(t)];
  const mip = (g, y, l) => { let s = 0; for (let i = 0; i < l; i++) s += Math.max(1, g >> i) * Math.max(1, y >> i); return s; };
  sar('texStorage2D', (t, l, f, g, y) => { const x = doku(t); if (x) h.doku.set(x, { b: mip(g, y, l) * bpp(f) * (hed(t) === 0x8513 ? 6 : 1), g, y, f }); });
  sar('texStorage3D', (t, l, f, g, y, d) => { const x = doku(t); if (x) h.doku.set(x, { b: mip(g, y, l) * bpp(f) * d, g, y, f }); });
  sar('texImage2D', function (t, l, f, g, y) { const x = doku(t); if (!x || l) return; if (arguments.length < 9) { const k = arguments[5]; g = k.width; y = k.height; } h.doku.set(x, { b: g * y * bpp(f) * (hed(t) === 0x8513 ? 6 : 1), g, y, f }); });
  sar('texImage3D', (t, l, f, g, y, d) => { const x = doku(t); if (x && !l) h.doku.set(x, { b: g * y * d * bpp(f), g, y, f }); });
  sar('generateMipmap', t => { const x = h.doku.get(doku(t)); if (x && !x.m) { x.m = 1; if (x.b <= x.g * x.y * bpp(x.f) * 1.01) x.b *= 4 / 3; } });
  sar('texSubImage2D', function (t) { const a = arguments; let g, y; if (a.length >= 9) { g = a[4]; y = a[5]; } else { const k = a[6]; g = k && k.width || 0; y = k && k.height || 0; } h.yukB += g * y * 4; });
  sar('deleteTexture', x => h.doku.delete(x));
  let rb = null; sar('bindRenderbuffer', (t, x) => { rb = x; });
  sar('renderbufferStorage', (t, f, g, y) => { if (rb) h.rb.set(rb, g * y * bpp(f)); }); sar('renderbufferStorageMultisample', (t, s, f, g, y) => { if (rb) h.rb.set(rb, g * y * bpp(f) * Math.max(1, s)); }); sar('deleteRenderbuffer', x => h.rb.delete(x));
  const tb = {}; sar('bindBuffer', (t, x) => { tb[t] = x; }); sar('bindVertexArray', () => {});
  sar('bufferData', (t, v) => { const n = typeof v === 'number' ? v : v ? v.byteLength : 0, x = tb[t]; if (x) h.tampon.set(x, n); h.tamponB += n; });
  sar('bufferSubData', function (t, o, v, s, n) { h.tamponB += n ? n * v.BYTES_PER_ELEMENT : v.byteLength; }); sar('deleteBuffer', x => h.tampon.delete(x));
  h.bellek = () => { let d = 0, r = 0, g = 0; h.doku.forEach(x => d += x.b); h.rb.forEach(x => r += x); h.tampon.forEach(x => g += x); return { doku: d / 1048576, rb: r / 1048576, geo: g / 1048576, enBuyuk: [...h.doku.values()].sort((a, b) => b.b - a.b).slice(0, 10).map(x => x.g + 'x' + x.y + ' 0x' + x.f.toString(16) + ' ' + (x.b / 1048576).toFixed(1) + 'MB') }; };
})();
"""

# Her sayfada: nesneleri kuran modülün adıyla etiketler + yükleme sürelerini tutar.
SAHIP = r"""
(() => { let dv; window.__kur = []; Object.defineProperty(window, 'DV', { configurable: true, get: () => dv, set: v => { dv = v; let son = performance.now();
  queueMicrotask(() => { v.on('yukleme', o => { if (!o.ad) return; const t = performance.now(); window.__kur.push([o.ad, +(t - son).toFixed(1)]); son = t;
    if (v.ctx && v.ctx.sahne) v.ctx.sahne.children.forEach(c => { if (!c.userData.__s) c.userData.__s = o.ad; }); }); }); } }); })();
"""

# hazir olduktan sonra
KOS = r"""
(() => {
  const K = window.__k = {}, c = DV.ctx.cizici, gl = c.getContext(), h = window.__h;
  const raf = () => new Promise(r => requestAnimationFrame(r)), bek = ms => new Promise(r => setTimeout(r, ms));
  const kok = new WeakMap();
  const sahip = K.sahip = o => { let s = kok.get(o); if (s) return s; let p = o; while (p) { if (p.userData && p.userData.__s) { s = p.userData.__s; break; } p = p.parent; } if (!s) s = 'ek'; kok.set(o, s); return s; };
  if (h) {
    const rd = c.renderBufferDirect; c.renderBufferDirect = function (k, s, g, m, o) { h.sahip = o && o.parent || (o && o.userData.__s) ? sahip(o) : 'goruntu'; const r = rd.apply(c, arguments); h.sahip = 'goruntu'; return r; };
    const sm = c.shadowMap, sr = sm.render; sm.render = function () { h.golge = true; const e = K.etiket; K.bolum && K.bolum('golge'); try { return sr.apply(sm, arguments); } finally { h.golge = false; K.bolum && K.bolum(e); } };
  }
  // --- GPU süreölçer
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); K.gpuVar = !!ext;
  let acik = null, kuyruk = [], yaz = null;
  const basla = e => { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); acik = { q, e, yaz }; }, bitir = () => { if (acik) { gl.endQuery(ext.TIME_ELAPSED_EXT); kuyruk.push(acik); acik = null; } };
  const ad = t => !t ? 'ekran' : (t.texture && t.texture.name ? t.texture.name + ' ' : '') + t.width + 'x' + t.height + (t.samples ? ' x' + t.samples : '');
  let bolumlu = false; K.etiket = 'ekran';
  K.bolum = e => { K.etiket = e; if (!bolumlu) return; bitir(); basla(e); };
  const sr0 = c.setRenderTarget; c.setRenderTarget = function (t) { if (!(h && h.golge)) { const e = ad(t); if (e !== K.etiket) K.bolum(e); } return sr0.apply(c, arguments); };
  async function oku() { const sonuc = []; for (let i = 0; i < 400 && kuyruk.length; i++) { await bek(2); while (kuyruk.length && gl.getQueryParameter(kuyruk[0].q, gl.QUERY_RESULT_AVAILABLE)) { const k = kuyruk.shift(); sonuc.push([k.yaz, k.e, gl.getQueryParameter(k.q, gl.QUERY_RESULT) / 1e6]); gl.deleteQuery(k.q); } }
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) K.bozuk = (K.bozuk || 0) + 1; kuyruk = []; return sonuc; }
  const ceyrek = a => a.length ? Math.min(...a) : NaN; // en küçük: araya giren başka işler süreyi yalnız UZATIR
  /* n kez aynı kareyi çizer; toplam GPU ms (alt çeyrek: başka işlerin karışmasına dayanıklı) + geçiş başına */
  K.gpu = async (n, bolumler) => { if (!ext) return null;
    for (let i = 0; i < 4; i++) DV.ciz(); // saat hızı yükselsin
    let hep = []; for (let d = 0; d < 3; d++) { for (let i = 0; i < n; i++) { yaz = i; basla('toplam'); DV.ciz(); bitir(); } hep = hep.concat((await oku()).map(x => x[2])); await bek(12); }
    hep.sort((x, y) => x - y); const o = { t: hep[0], yayilim: +(hep[hep.length >> 1] / hep[0]).toFixed(2) };
    if (bolumler) { bolumlu = true; for (let i = 0; i < n; i++) { yaz = i; basla(K.etiket); DV.ciz(); bitir(); } bolumlu = false;
      const g = {}; (await oku()).forEach(([i, e, ms]) => { (g[e] = g[e] || {})[i] = (g[e][i] || 0) + ms; }); o.b = {}; for (const e in g) o.b[e] = +ceyrek(Object.values(g[e])).toFixed(3); }
    return o; };
  /* sahip modülün nesnelerini tek tek gizleyip GPU farkını ölçer */
  K.payGpu = async n => { const gr = {}; DV.ctx.sahne.children.forEach(o => { if (o.visible && !o.isLight && o !== DV.ctx.kamera) (gr[sahip(o)] = gr[sahip(o)] || []).push(o); });
    const f = {}; const tum = (await K.gpu(n)).t; for (const s in gr) { gr[s].forEach(o => o.visible = false); const a = (await K.gpu(n)).t; gr[s].forEach(o => o.visible = true); f[s] = +(tum - a).toFixed(3); } return { tum, f }; };
  /* sabit iş: boş makinede x1'de 3,0 ms. Gerçek yavaşlamayı verir */
  let cop = 0; K.kalib = () => { const x = performance.now(); let q = 0; for (let i = 0; i < 2e6; i++) q += Math.sqrt(i); cop += q; return performance.now() - x; };
  /* ekran kartı kuyruğu boşalsın ki çizim komutları beklemesin */
  const bosal = K.bosal = async () => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let i = 0; i < 60; i++) { await raf(); const d = gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED; if (d) break; } gl.deleteSync(f); };
  /* doku belleği: hangi modülün malzemesinde */
  K.dokuPay = () => { const sh = new Map(), pay = {}, ayr = []; const ekle = (t, s) => { if (!t || !t.isTexture) return; const w = c.properties.get(t).__webglTexture; if (w && h.doku.has(w) && !sh.has(w)) { sh.set(w, s); const x = h.doku.get(w), mb = x.b / 1048576; pay[s] = (pay[s] || 0) + mb; if (mb > 2) ayr.push(s + ' ' + (t.name || '') + ' ' + x.g + 'x' + x.y + ' ' + mb.toFixed(1)); } };
    DV.ctx.sahne.traverse(o => { const s = sahip(o); if (o.skeleton) ekle(o.skeleton.boneTexture, s); [].concat(o.material || [], o.customDepthMaterial || []).forEach(m => { for (const k in m) ekle(m[k], s); const u = m.uniforms || {}; for (const k in u) ekle(u[k] && u[k].value, s); const p = c.properties.get(m).uniforms || {}; for (const k in p) { const v = p[k] && p[k].value; Array.isArray(v) ? v.forEach(z => ekle(z, s)) : ekle(v, s); } }); });
    let d = 0; h.doku.forEach((x, w) => { if (!sh.has(w)) d += x.b / 1048576; }); pay['golge+ara yüzey+diğer'] = d; return { pay, ayr }; };
  /* oyunu sürer. o: {adim: kare başına mantık adımı, enCok: sn (oyun), gpuAra: sn, an: yalnız bu anda dur, sayim} */
  K.surdur = async o => { DV.elle = true; const D = DV.durum, kare = [], olc = []; const kal = []; let t = 0, gpuT = {}, son = performance.now(), sonAn = null, bas = performance.now();
    let hp = performance.memory ? performance.memory.usedJSHeapSize : 0, bitti = false; DV.on('bitti', () => { bitti = true; });
    const mod = {}; if (o.modul) DV.sira.forEach(a => { const m = DV.moduller[a], g = m.guncelle; if (!g) return; mod[a] = 0; m.guncelle = function () { const x = performance.now(); try { return g.apply(m, arguments); } finally { mod[a] += performance.now() - x; } }; });
    let progN = h ? h.link : 0, ek = 0;
    while (t < o.enCok && performance.now() - bas < o.sureMs) {
      if (o.bosal) await bosal(); else await raf(); if (o.bosal && kare.length % 40 === 0) kal.push(K.kalib()); const r0 = performance.now(), hb = performance.memory ? performance.memory.usedJSHeapSize : 0;
      for (let i = 1; i < o.adim; i++) DV.adim(1 / 60);
      const h1 = performance.memory ? performance.memory.usedJSHeapSize : 0; if (h) { h.cagri = h.ucgen = h.gCagri = h.gUcgen = h.cok = h.yukB = h.tamponB = 0; h.pay = {}; }
      const mo = o.modul ? Object.assign({}, mod) : null; const a = performance.now(); DV.adim(1 / 60); const b = performance.now(); DV.ciz(); const e = performance.now(); t += o.adim / 60;
      const h2 = performance.memory ? performance.memory.usedJSHeapSize : 0, an = D.an;
      const k = { an, m: +D.oyuncu.m.toFixed(1), aT: +D.anT.toFixed(2), l: +(b - a).toFixed(2), c: +(e - b).toFixed(2), w: +(r0 - son).toFixed(1), cop: h2 - h1 }; son = r0; if (mo) { k.md = {}; for (const q in mod) { const z = mod[q] - mo[q]; if (z > 0.05) k.md[q] = +z.toFixed(2); } }
      if (h) { Object.assign(k, { dc: h.cagri, gc: h.gCagri, u: Math.round(h.ucgen), gu: Math.round(h.gUcgen), cok: h.cok, yk: h.yukB, tb: h.tamponB });
        if (h.link > progN) { k.link = h.link - progN; const p = c.info.programs || []; k.prog = p.slice(-k.link).map(x => x.name || x.type || '?'); progN = h.link; }
        const x = olc.enk || (olc.enk = {}); if (!x[an] || k.dc + k.gc > x[an].top) x[an] = { top: k.dc + k.gc, pay: h.pay }; const y = olc.enu || (olc.enu = {}); if (!y[an] || k.u + k.gu > y[an].top) y[an] = { top: k.u + k.gu, pay: h.pay }; }
      if (o.gpuAra && (an !== sonAn || t - gpuT[an] >= o.gpuAra)) { if (an === sonAn || gpuT[an] !== undefined) { const l0 = h ? h.link : 0; olc.push({ an, m: k.m, aT: k.aT, g: await K.gpu(6, true) }); gpuT[an] = t; son = performance.now(); } else gpuT[an] = t - o.gpuAra + 1; }
      sonAn = an; kare.push(k); if (bitti && ++ek > 60) break; if (o.dur && an === o.dur.an && D.anT >= o.dur.aT) break; }
    return { kare, olc: [...olc], enk: olc.enk, enu: olc.enu, mod, kal, kareSay: kare.length, oyunSn: t, bitti, duvarSn: (performance.now() - bas) / 1000 }; };
})()
"""
