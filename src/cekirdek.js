/* Çekirdek: ad alanı, modül kaydı, olaylar, yardımcılar, döngü. Sahibi: ana ajan (değiştirmeden önce sor). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var DV = window.DV = {
    moduller: {}, sira: [], hatalar: [], _olay: {},
    ayar: { sessiz: q.has('sessiz'), oto: q.has('oto'), an: q.get('an') || null, hiz: +(q.get('hiz') || 1), bilgi: q.has('bilgi'),
      el: q.has('el'), kalite: q.get('kalite') || null, sw0: q.has('sw0') },
    /* TEK gerçek durum; herkes okur, yalnız sahibi yazar */
    durum: {
      t: 0, dt: 0, basladi: false, durdu: false,
      an: 'baslik', anT: 0, mod: 'baslik',        /* yazar: senaryo. mod: baslik|kesif|kovalamaca|gizlilik|kayma|sahne|son */
      kontrol: false,                              /* yazar: senaryo. oyuncu parmakla yönetilebilir mi */
      oyuncu: { x: 0, y: 0, z: 0, m: 6, d: 0, yon: 0, hiz: 0, hal: 'dur', gizli: false, kucakta: false }, /* yazar: oyuncu */
      yavru: { x: 0, y: 0, z: 0, hal: 'yumurta' }, /* yazar: yavru */
      trex: { x: 0, y: 0, z: 0, m: -60, d: 0, yon: 0, hiz: 0, hal: 'yok', mesafe: 99, tehdit: 0, bas: null }, /* yazar: trex. tehdit 0..1 */
      kamera: { kesim: false },
      meyve: { sayi: 0, toplam: 0, hepsi: 0, renk: 0, renkler: [false, false, false, false, false, false, false], atilabilir: false, yildiz: 0 } /* yazar: meyve */
    },
    ctx: null, // {sahne, kamera, cizici, tuval, gunes}
    modul: function (ad, m) { m.ad = ad; if (!DV.moduller[ad]) DV.sira.push(ad); DV.moduller[ad] = m; return m; },
    on: function (ad, f) { (DV._olay[ad] = DV._olay[ad] || []).push(f); },
    olay: function (ad, v) { (DV._olay[ad] || []).forEach(function (f) { dene('olay:' + ad, function () { f(v || {}); }); }); },
    kis: function (x, a, b) { return x < a ? a : x > b ? b : x; },
    kar: function (a, b, t) { return a + (b - a) * t; },
    yum: function (a, b, x) { var t = DV.kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); },
    /* kare hızından bağımsız yaklaşma: k = saniyedeki hız */
    yaklas: function (a, b, k, dt) { return b + (a - b) * Math.exp(-k * dt); },
    aciFark: function (a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; },
    rasgele: function (tohum) { var s = tohum >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  };
  DV.bolum = window.DV_BOLUM || 1;
  /* Kalıcı tercihler (ayarlar ekranı yazar, herkes okur): DV.tercih.al(ad) · DV.tercih.yaz(ad, deger) → olay 'tercih'{ad,deger}. Sessiz denemelerde açıkça kayıt istenmedikçe diske yazılmaz.
     muzik, anlatici, efekt 0..1 · ses true|false (hepsi) · goruntu 'oto'|'guzel'|'akici' · parlaklik 0.8..1.25 · hassasiyet 0.6..1.6 · atYan 'sag'|'sol' · acikBolum 1..5 */
  var TV = { ses: true, muzik: 0.8, anlatici: 1, efekt: 0.9, goruntu: 'oto', parlaklik: 1, hassasiyet: 1, atYan: 'sag', acikBolum: 5 }, TA = 'feza-dinozor-ayar', T_ = Object.assign({}, TV);
  var TS = { muzik: [0, 1], anlatici: [0, 1], efekt: [0, 1], parlaklik: [0.8, 1.25], hassasiyet: [0.6, 1.6], acikBolum: [1, 5] }, TL = { goruntu: ['oto', 'guzel', 'akici'], atYan: ['sag', 'sol'] };
  function gecerli(ad, v) { return typeof v === typeof TV[ad] && (!TS[ad] || v >= TS[ad][0] - 1e-6 && v <= TS[ad][1] + 1e-6) && (!TL[ad] || TL[ad].indexOf(v) >= 0); } // bozuk kayıt → o ayar ilk hâlinde kalır
  try { var k0 = JSON.parse(localStorage.getItem(TA) || '{}'); for (var a0 in TV) if (gecerli(a0, k0[a0])) T_[a0] = k0[a0]; } catch (e) { }
  function tKaydet() { if (DV.ayar.sessiz && (!q.has('kayit') || DV.ayar.oto || DV.ayar.an)) return; try { localStorage.setItem(TA, JSON.stringify(T_)); } catch (e) { } }
  DV.tercih = { VARSAYILAN: TV, al: function (ad) { return T_[ad]; }, yaz: function (ad, v) { if (T_[ad] === v) return; T_[ad] = v; tKaydet(); DV.olay('tercih', { ad: ad, deger: v }); },
    sifirla: function () { for (var a in TV) if (a !== 'acikBolum') DV.tercih.yaz(a, TV[a]); } };
  /* Bilgisayar mı? Bilgisayarda HİÇBİR görüntü kısıntısı yok (ebeveyn kararı); kısıntılar yalnız tablet/telefonda.
     iPad kendini "Macintosh" diye tanıtır, dokunmatik noktasından ayırt edilir. Deneme: ?pc ya da ?ipad */
  DV.pc = q.has('pc') || (!q.has('ipad') && !(/iPad|iPhone|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)));
  function dene(yer, f) { try { return f(); } catch (e) { if (DV.hatalar.length < 40) { DV.hatalar.push(yer + ': ' + (e && e.stack || e)); console.error('[DV]', yer, e); } } }
  DV.dene = dene;
  window.addEventListener('error', function (e) { DV.hatalar.push('window: ' + e.message + ' ' + e.filename + ':' + e.lineno); });

  /* Kurulum sırası; listede olmayan modül sona eklenir */
  var SIRA = ['goruntu', 'yol', 'arazi', 'su', 'bitki', 'dekor', 'yanardag', 'dunya2', 'dunya3', 'oyuncu', 'yavru', 'trex', 'dostlar', 'cevre', 'meyve', 'gokkusagi', 'atmosfer', 'senaryo', 'kamera', 'pencere', 'efekt', 'patlama', 'ses', 'arayuz'];
  DV.basla = async function () {
    DV.sira.sort(function (a, b) { var i = SIRA.indexOf(a), j = SIRA.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
    var n = 0;
    for (var ad of DV.sira) {
      var m = DV.moduller[ad];
      try { if (m.kur) await m.kur(DV.ctx); } catch (e) { DV.hatalar.push('kur:' + ad + ': ' + (e && e.stack || e)); console.error('[DV] kur', ad, e); }
      DV.olay('yukleme', { oran: ++n / DV.sira.length, ad: ad });
      await new Promise(function (r) { setTimeout(r, 0); });
    }
    DV.hazir = true; DV.olay('hazir'); son = performance.now();
    requestAnimationFrame(kare);
  };
  /* Mantık + çizim tek adım. Testler DV.elle=true yapıp DV.adimla(n, dt) ile sabit adımda sürer. */
  DV.adim = function (dt) {
    var d = DV.durum; d.dt = dt; d.t += dt;
    for (var ad of DV.sira) { var m = DV.moduller[ad]; if (m.guncelle && !(d.durdu && !m.durmaz)) dene(ad, function () { m.guncelle(dt, d.t, DV.ctx); }); }
  };
  DV.ciz = function () { dene('ciz', function () { DV.moduller.goruntu.ciz(); }); };
  DV.adimla = function (n, dt) { for (var i = 0; i < n; i++) DV.adim(dt || 1 / 60); DV.ciz(); };
  var son = 0; DV.kareMs = [];
  function kare(t) {
    requestAnimationFrame(kare);
    if (DV.elle) return;
    var g = Math.min(t - son, 100); son = t; DV.kareMs.push(g); if (DV.kareMs.length > 240) DV.kareMs.shift();
    var k = DV.ayar.hiz * g / 1000; while (k > 1e-5) { var a = Math.min(k, 1 / 30); DV.adim(a); k -= a; }
    DV.ciz();
  }
  /* Model yükleme: model/<ad>.js → window.DV_MODEL[ad] = "<base64 glb>". Yoksa null döner (yedek kutu kullanılır). */
  DV.model = async function (ad) {
    var b = (window.DV_MODEL || {})[ad]; if (!b) return null;
    if (b.indexOf('data:') === 0) b = b.slice(b.indexOf(',') + 1); var ikili = atob(b), u = new Uint8Array(ikili.length); for (var i = 0; i < u.length; i++) u[i] = ikili.charCodeAt(i);
    window.DV_MODEL[ad] = null; // bellek
    var y = new THREE.GLTFLoader(); y.setMeshoptDecoder(THREE.MeshoptDecoder);
    return await y.parseAsync(u.buffer, ''); // {scene, animations}
  };
})();
/* üç bölümde de gerekir (yavru.js yalnız 1. bölümde yüklenir) */
(function () {
  var DV = window.DV;
  /* AYAK ÖLÇÜSÜ: ağın, adı `ad` ile eşleşen kemiklere bağlı köşelerinden birbirine en uzak n tanesi · batik(yuzey): en gömülü köşe zeminin ne kadar altında (eksi: üstünde) */
  DV.ayakOlcu = function (kok, ad, n) {
    var ag = null, L = [], S = [], i, k, v = new THREE.Vector3(); kok.traverse(function (o) { if (o.isSkinnedMesh && (!ag || o.geometry.attributes.position.count > ag.geometry.attributes.position.count)) ag = o; }); if (!ag) return null;
    var I = ag.geometry.attributes.skinIndex, W = ag.geometry.attributes.skinWeight, p = ag.geometry.attributes.position, B = ag.skeleton.bones;
    for (i = 0; i < p.count; i++) { var b = 0, w = 0; for (k = 0; k < 4; k++) { var e = W.getComponent(i, k); if (e > w) { w = e; b = I.getComponent(i, k); } } if (ad.test(B[b].name)) L.push(i); }
    var U = new Float32Array(L.length).fill(1e9); for (k = 0; k < n && L.length; k++) { var se = 0; for (i = 1; i < L.length; i++) if (U[i] > U[se]) se = i; S.push(L[se]); for (i = 0; i < L.length; i++) U[i] = Math.min(U[i], Math.hypot(p.getX(L[i]) - p.getX(L[se]), p.getY(L[i]) - p.getY(L[se]), p.getZ(L[i]) - p.getZ(L[se]))); }
    return { batik: function (yuzey) { var en = -9; for (var j = 0; j < S.length; j++) { ag.getVertexPosition(S[j], v); v.applyMatrix4(ag.matrixWorld); en = Math.max(en, yuzey(v.x, v.z) + 0.01 - v.y); } return en; } };
  };
})();
