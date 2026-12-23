/* 3. BÖLÜM SENARYOSU "Hıçkıran Yanardağ": oyunun akışı. Sahibi: oyun ajanı. Yapısı src/b2/senaryo2.js ile aynı (sahne oynatıcı, söz sırası, binek fazları, dokunmalı anlar).
   SÖZLEŞME (SPEC5 §3)
   - sahneIstek{ad, sure, feza, trex, yavru, ptero, anne, trexYavru, pteroYavru:{m,d,x,y,z,bakX,bakZ}}: `trex` = Stegosaurus baba (kök noktası; yoksa stego.js kendi yerini seçer), `yavru` = minik Stegosaurus,
     `anne`/`trexYavru` = T. rex ailesi. İşi yapan `sahneBitti{ad}` yollar; yollamazsa `sure` dolunca kendisi ilerler.
   - Yayar: hickirik{guc} · davulTur{tur 1..3,sira,faz} · davul{no,kim:'oyun'} (dinletirken) · tikac{no} (kuyruk vurunca; stego 'kuyrukVurdu' yayar) · patlama{faz:'basla'} (öteki fazlar patlama.js'ten) · senlik{x,y} (kutlamada ekrana dokunuş, piksel) · tasVer{no:2|3|5} · binekIstek{ad:'baba'}
   - Zirvede her dokunuşta sahneIstek{ad:'kuyruk', no:1..3}. davul{kim:'feza'} oyuncu.js'ten, davul{kim:'baba'} stego.js'ten gelir; gelmezse süreyle ilerlenir.
   - durum.davul = {acik, tur, faz, hedef:no|-1} (hedef = parlayan taş) · durum.kor = 'kapali' | 'kopru' | 'gecti'
   Takma adlar: &an=plaka | kopru | kavusma | binek | tikac | patlama | aileler | bitis. Girişler: 'basla'{an}, 'yeniden', 'baslikaDon'. */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum;
  var S = { dur: 0, sozT: -9, enM: 6, enT: 0, basT: 0, bekle: [], anlar: {} }, dokundu = 0, soylendi = {};
  D.davul = { acik: false, tur: 0, faz: 'bitti', hedef: -1 }; D.kor = 'kapali';
  function yer(m, d, bm, bd) { var x = Y.egri(m) + d, z = -m, o = { m: m, d: d, x: x, z: z, y: Y.yukseklik(x, z) }; if (bm !== undefined) { o.bakX = Y.egri(bm) + bd; o.bakZ = -bm; } return o; }

  /* ---- sözler: üst üste binmez; olağan sözden önce 1,5 sn nefes, S.acil = hemen (öncekinin bitmesi beklenir); 4 sn'den fazla bekleyecek söz atılır ---- */
  function sozSure(ad) { var T = window.SES_SURE || {}; return T[ad] || T[ad + '3'] || 2; }
  function soz(ad, enCok, secmeli) {
    var acil = S.acil; S.acil = false;
    if ((soylendi[ad] || 0) >= Math.min(3, enCok || 1)) return false;
    var su = S.saat || 0, bas = Math.max(su, (S.sozBit === undefined ? -9 : S.sozBit) + (acil ? 0.2 : 1.5), (S.hikS === undefined ? -9 : S.hikS) + 1.05), bekle = bas - su; // "hık!" sürerken söz yok
    if (bekle > 4 || (secmeli && !acil && bekle > 0)) return false;
    soylendi[ad] = (soylendi[ad] || 0) + 1; S.sozBit = bas + sozSure(ad); S.sozT = D.t + bekle;
    if (bekle > 0) (S.sozler || (S.sozler = [])).push([bas, ad]); else DV.olay('soz', { ad: ad });
    return true;
  }
  function hemen(ad, enCok) { S.acil = true; return soz(ad, enCok); }
  function sozAdim(dt) {
    S.saat = (S.saat || 0) + dt / (DV.ayar.hiz || 1);
    while (S.sozler && S.sozler.length && S.sozler[0][0] <= S.saat) DV.olay('soz', { ad: S.sozler.shift()[1] });
  }
  function konusuyor() { return (S.sozBit === undefined ? -9 : S.sozBit) > (S.saat || 0) - 0.15; }
  function kamera(ad, gecis) { if (DV.kamera) DV.kamera.cekim(ad && DV.kamera.SAHNE && !DV.kamera.SAHNE[ad] ? null : ad, gecis); }
  function sonra(sn, f) { S.bekle.push([sn, f]); }
  function hik(guc) { S.hikT = D.t; S.hikS = S.saat || 0; DV.olay('hickirik', { guc: guc }); }

  /* ---- dokunmalı an: 'kuyruk' ×3, her biri daha büyük hıçkırık ---- */
  var P = { tik: 0, basili: null, tut: 0 }, hv = new THREE.Vector3();
  window.addEventListener('pointerdown', function (e) { dokundu = 1; if (e.target && e.target.id !== 'tuval') return; P.tik++; if (S.zirve && D.basladi && !D.durdu && D.t - (S.senT || -9) > 0.35 && (S.son || (S.istek && /^(patlama|aileler|son3)$/.test(S.istek.ad)))) { S.senT = D.t; DV.olay('senlik', { x: e.clientX, y: e.clientY }); } /* kutlamada her dokunuş gökte minik bir havai fişek */ P.basili = { id: e.pointerId }; P.tut = 0; });
  ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (P.basili && P.basili.id === e.pointerId) P.basili = null; }); });
  function kuyrukYeri(v) { var r = DV.stego && DV.stego.kuyrukUcu && DV.stego.kuyrukUcu(v); if (r) return r; return v.x || v.z ? v : v.set(D.trex.x, D.trex.y + 1.5, D.trex.z); }
  function iste(k) { var h = kuyrukYeri(hv.set(0, 0, 0)); DV.olay('dokunIste', { tur: k.tur, x: h.x, y: h.y, z: h.z }); }
  var GUC = [0.7, 0.85, 1];
  function vur(K) { if (!K || !K.vurT) return; K.vurT = 0; var n = K.n; DV.olay('tikac', { no: n }); if (n >= 3) K.bit = 0.9; sonra(0.6, function () { hik(GUC[n - 1]); }); }
  DV.on('kuyrukVurdu', function () { vur(S.dk); });
  function dokunAdim(a, dt) { // true: bu dokunmalı an bitti
    var k = a.dokun, K = S.dk;
    if (S.adimT < (k.bekle || 0)) { P.tik = 0; return false; }
    if (!K) { hizla(false); K = S.dk = { n: 0, t: 0, son: -9, oto: 0.8, bit: 0, vurT: 0 }; P.tik = 0; P.tut = 0; iste(k); hemen('kuyruk'); K.bas = 0.7; }
    K.t += dt;
    if (K.bit) { P.tik = 0; return (K.bit -= dt) <= 0; }
    if (K.vurT > 0 && K.vurT - dt <= 0) vur(K); else if (K.vurT) K.vurT -= dt;
    if (K.bit) return false;
    var gecen = K.t - K.son, dokundun = P.tik > 0;
    if (P.basili && (P.tut += dt) >= 0.8) { P.tut = 0; dokundun = true; }
    if (DV.ayar.oto && (K.oto -= dt) <= 0) { K.oto = 0.7; dokundun = true; }
    if (K.n >= k.sayi) return K.t - K.son > 4;
    if (gecen < 2.9 || K.t < K.bas) { if (gecen < 1.9) P.tik = 0; return false; } // savururken gelen erken dokunuş yutulur, sona doğru gelen saklanır
    if (K.n && !K.soz) { K.soz = 1; iste(k); hemen(K.n === 1 ? 'kuyruk2' : 'kuyruk3'); }
    if (dokundun || K.t - Math.max(K.son, 0) > (K.n ? 6 : 5)) {
      P.tik = 0; K.son = K.t; K.n++; K.soz = 0; K.vurT = 0.95; // vuruş 0,75'te 'kuyrukVurdu' ile gelir; gelmezse 0,95
      DV.olay('sahneIstek', { ad: 'kuyruk', no: K.n, sure: 2.4, trex: a.trex });
    }
    return false;
  }

  /* ---- sahne oynatıcı ---- */
  function anMod(id) { return id === 'zirve3' ? 'kovalamaca' : id === 'karakum' ? (S.atla ? 'kayma' : 'kovalamaca') : Y.an(id).mod; }
  function oynat(adimlar, son) { ogretBitir(); S.kuyruk = adimlar; S.sonra = son; S.sira = -1; D.kontrol = false; D.mod = 'sahne'; sonraki(); }
  function sonraki() {
    if (S.dk) { DV.olay('dokunBitti', { tur: S.kuyruk[S.sira].dokun.tur }); S.dk = null; }
    S.sira++; S.adimT = 0; S.bitti = false;
    var a = S.kuyruk[S.sira];
    if (!a) { var f = S.sonra; S.kuyruk = null; S.sonra = null; S.istek = DV.senaryo.istek = null; S.dokunma = 0; D.mod = anMod(D.an); hizla(false); if (f) f(); return; }
    if (a.bas) a.bas();
    if (a.cekim !== undefined) kamera(a.cekim, a.gecis || 0);
    if (a.ad) { S.istek = DV.senaryo.istek = a; if (!a.sessiz) DV.olay('sahneIstek', a); }
  }
  function hizla(ac) { if (ac === !!S.hizli) return; S.hizli = ac; if (ac) { S.eskiHiz = DV.ayar.hiz; DV.ayar.hiz = S.eskiHiz * 2; } else DV.ayar.hiz = S.eskiHiz; }
  DV.on('sahneBitti', function (v) { if (S.istek && S.istek.ad === v.ad && v.kim !== 'oyuncu') S.bitti = true; if (v.ad === 'davul_cevap' && S.dv && S.dv.faz === 'cevap') S.dv.cevT = Math.min(S.dv.cevT || 99, S.dv.t); });
  function birak(gecis, f) { return function () { D.kontrol = true; S.enT = S.durT = D.t; S.enM = S.durM = D.oyuncu.m; kamera(null, gecis); if (f) f(); }; }

  /* ---- sahneler ---- */
  function sabahSahnesi() { // anne pterodaktil bırakır → yanardağ ilk kez "hık!"
    S.sabah = 1;
    oynat([{ ad: 'ptero_birak', cekim: 'ptero_birak', sakin: true, sure: 9, enAz: 9, feza: yer(9, 0, 40, 3), bas: function () {
      sonra(1.2, function () { hemen('sabah3'); }); sonra(6.0, function () { hik(0.3); }); sonra(7.1, function () { hemen('hik'); }); } }],
      birak(1.4, function () { sonra(0.8, function () { DV.olay('amacGoster', { sure: 2.6 }); }); sonra(4.5, function () { if (D.an === 'sabah' && D.oyuncu.m < 12) soz('parmak', 3); }); }));
  }
  function plakaSahnesi() { // eğreltilerin üstünde yalnız plakalar yüzer, sonra baş çıkar
    S.plaka = 1;
    oynat([{ ad: 'plaka', cekim: 'plaka', gecis: 0.8, sakin: true, sure: 7.2, enAz: 6.5, feza: yer(53, 0.4, 44, -3), bas: function () {
      sonra(0.6, function () { hemen('plaka'); }); sonra(3.7, function () { hemen('stego'); }); } }], birak(0.9));
  }
  function kap(v) { // burnuyla nazikçe gıdıklar, 6 m ileri bırakır
    if (S.kuyruk || S.son || S.bn || S.dv || D.mod === 'kayma') return;
    oynat([{ ad: 'kap', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.kap ? 'kap' : undefined, gecis: 0.5, sure: (v && v.sure || 2.6) + 0.7, enAz: 1.2 }], birak(0.9));
  }

  /* ---- DAVUL TAŞLARI: dinle → çal → baba cevap verir → yanardağ "hık!" ---- */
  var DT = Y.engel('davul'), SIRALAR = [[1, 3], [2, 0, 4], [1, 2, 3]], VURUS = 0.6;
  function davulSahnesi() {
    S.davul = 1;
    oynat([{ ad: 'davul_kur', cekim: 'davul_kur', gecis: 0.9, sakin: true, sure: 5, enAz: 4.6, feza: yer(311.4, 0, 320, 0), bas: function () { sonra(0.6, function () { hemen('davul'); }); } }],
      birak(0.9, function () { D.davul.acik = true; S.dv = { tur: 0 }; davulFaz('dinle'); }));
  }
  function davulFaz(f) {
    var V = S.dv; V.faz = f; V.t = V.i = V.bekT = V.baska = 0; V.cevT = 0; V.hk = 0; D.davul.hedef = -1; D.davul.faz = f; D.davul.tur = V.tur + 1;
    DV.olay('davulTur', { tur: V.tur + 1, sira: SIRALAR[V.tur], faz: f });
    if (f === 'cal') { hedef(SIRALAR[V.tur][0]); if (!V.tur) hemen('davul_sen'); }
  }
  function hedef(no) { D.davul.hedef = no; var e = DT[no]; DV.olay('dokunIste', { tur: 'davul', no: no, x: e.x, y: e.y + 0.6, z: e.z }); }
  function davulAdim(dt, o) {
    var V = S.dv, L = SIRALAR[V.tur]; V.t += dt;
    if (o.m > 323) return davulBitir(); // taşları geçip gittiyse bırak gitsin
    if (V.faz === 'dinle') { // taşlar sırayla parlar ve çalar
      if (V.i < L.length && V.t > 0.8 + V.i * VURUS) { var e = DT[L[V.i++]]; DV.olay('davul', { no: e.no, kim: 'oyun', x: e.x, y: e.y, z: e.z }); }
      if (V.t > 0.8 + L.length * VURUS + 0.4) davulFaz('cal');
    } else if (V.faz === 'cal') { // dokunulmazsa oyuncu.js 3,5 sn sonra kendi zıplar; o da olmazsa taş başına en çok 5 sn, tur başına ~13 sn: taş kendi çalar
      if ((V.bekT += dt) > (V.t > 11.5 ? 1 : 5)) davulCal(L[V.i]);
    } else if (V.faz === 'ara') { if (V.t > 0.7) davulFaz('cevap'); }
    else if (V.faz === 'cevap') {
      if (!V.cevT && V.t > 3.4) V.cevT = V.t; if (!V.cevT) return;
      if (!V.hk && V.t > V.cevT + 0.25) { V.hk = 1; hik(0.4 + V.tur * 0.1); }
      if (V.t > V.cevT + 1.7) { if (V.tur >= 2) return davulBitir(); V.tur++; davulFaz('dinle'); }
    }
  }
  function davulCal(no) { var g = DT[no]; DV.olay('davul', { no: no, kim: 'feza', x: g.x, y: g.y, z: g.z }); }
  DV.on('davul', function (v) {
    var V = S.dv; if (!V || v.kim !== 'feza' || V.faz !== 'cal') return;
    var L = SIRALAR[V.tur], i = V.i;
    if (v.no !== L[i]) { // yanlış yok: her taş ses çıkarır, doğrusu parlayıp bekler; ikinci başka vuruşta doğru taş da ona katılır (hiç takılmaz)
      if (++V.baska === 2) sonra(0.25, function () { if (S.dv === V && V.faz === 'cal' && V.i === i) davulCal(L[i]); });
      return;
    }
    V.bekT = V.baska = 0; V.i++; if (V.i >= L.length) { D.davul.hedef = -1; V.faz = 'ara'; V.t = 0; DV.olay('dokunBitti', { tur: 'davul' }); } else hedef(L[V.i]);
  });
  function davulBitir() {
    S.dv = null; D.davul.acik = false; D.davul.hedef = -1; D.davul.faz = 'bitti'; DV.olay('dokunBitti', { tur: 'davul' }); DV.olay('davulTur', { tur: 3, sira: SIRALAR[2], faz: 'bitti', son: true });
    oynat([{ ad: 'davul_bitir', cekim: 'davul_bitir', gecis: 0.8, sakin: true, sure: 4, enAz: 3.8, feza: yer(329, -3.2, 322, 3), bas: function () { sonra(0.4, function () { hemen('davul_iyi'); }); sonra(1.7, function () { DV.olay('tasVer', { no: 3 }); }); } }], birak(0.9));
  }

  /* ---- KARA KUM ---- */
  function kumAtla() {
    S.atla = 1; hemen('kum');
    oynat([{ ad: 'kum_atla', cekim: 'kum_atla', gecis: 0.6, sure: 2.4, enAz: 0.8, sakin: true, bitis: function () { return D.oyuncu.m > 466; } }], birak(0.8));
    D.mod = 'kayma'; D.kontrol = true; // hareket hiç kesilmez, yalnız çekim değişir
  }

  /* ---- KOR NEHİR: köprü ve kavuşma ---- */
  var K0 = Y.KOR.m0 - 4, K1 = Y.KOR.m1 + 0.8; // Feza'nın durduğu ve karşıya vardığı metre
  function korCekim(ad) { return DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE[ad] ? ad : 'kopru'; }
  function kopruSahnesi() {
    S.kopru = 1;
    oynat([
      { ad: 'kor_bak', cekim: korCekim('kor_bak'), gecis: 0.9, sakin: true, sure: 3.4, enAz: 3.4, feza: yer(K0, -1.8, 634, 3.4), bas: function () { sonra(0.4, function () { DV.olay('yavruSes', { tur: 'mee' }); }); sonra(1.0, function () { hemen('yavru3'); }); } },
      { ad: 'kopru', cekim: 'kopru', gecis: 0.8, sakin: true, sure: 10, enAz: 5.4, feza: yer(K0, -2.6, 634, 0.6) }
    ], birak(1.0, function () { D.kor = 'kopru'; S.kopT = D.t; hemen('kopru3'); }));
  }
  function gecir() { // uzun süre geçmezse kendi yürür
    S.gecti = 1; oynat([{ ad: 'kopru_gec', sakin: true, sure: 7, enAz: 1, feza: yer(K1 + 0.6, 0, 660, 0), bitis: function () { return D.oyuncu.m > K1; } }], birak(0, function () { if (D.oyuncu.m <= K1) kavusmaSahnesi(); }));
  }
  function kavusmaSahnesi() {
    if (S.kav) return; S.kav = 1; D.kor = 'gecti';
    oynat([{ ad: 'kavusma', cekim: 'kavusma', gecis: 0.9, sakin: true, sure: 11, enAz: 10.5, feza: yer(651, -2.3, 649, 0.6), yavru: yer(650, 0.6, 645, 0.6), trex: yer(645, 0.6, 651, 0.5), bas: function () {
      sonra(1.2, function () { DV.olay('yavruSes', { tur: 'sevin' }); }); sonra(4.6, function () { hemen('baba'); }); sonra(8.4, function () { DV.olay('tasVer', { no: 5 }); }); } }],
      function () { bin('baba'); });
  }

  /* ---- BABANIN SIRTINDA ---- */
  var FAZ = { baba: [['bin', 3], ['ust', 45], ['in', 1.8]] }, SONM = 826;
  function binekFaz(ad, faz) { D.binekAd = faz === 'bitti' ? null : ad; D.binekFaz = faz === 'bitti' ? null : faz; DV.olay('binekIstek', { ad: ad, faz: faz }); }
  function bin(ad) { ogretBitir(); hizla(false); S.bn = { ad: ad, i: -1, t: 0 }; binekSonraki(); }
  function binekSonraki() {
    var B = S.bn, F = FAZ[B.ad][++B.i], o = D.oyuncu; B.t = 0; B.erken = false;
    if (!F) { binekFaz(B.ad, 'bitti'); S.bn = null; D.mod = anMod(D.an); D.kontrol = true; S.enT = S.durT = D.t; S.enM = S.durM = o.m; if (o.m > 818) oynat([{ cekim: 'tikac_bak', gecis: 0.9, sakin: true, sure: 0.2, enAz: 0.2 }], zirveSahnesi); /* iniş bir-iki karede kapansın, sonra yürüsün */ else kamera(null, 1.2); return; }
    var faz = B.faz = F[0]; B.sure = F[1]; binekFaz(B.ad, faz);
    if (faz === 'ust') { D.kontrol = true; D.mod = 'kovalamaca'; kamera(null, 1.2); return; }
    D.kontrol = false; D.mod = 'sahne'; kamera(faz === 'bin' ? 'baba_bin' : 'baba_in', 0.8);
    var m = faz === 'bin' ? 651.5 : o.m + 3;
    DV.olay('sahneIstek', { ad: 'baba_' + faz, sure: F[1], feza: yer(m, -1.6, m + 10, 0), yavru: yer(m, 1.4, m + 10, 0) });
    if (faz === 'bin') sonra(0.8, function () { hemen('sirt'); });
  }
  function binekAdim(dt, o) {
    var B = S.bn; B.t += dt;
    if (B.faz === 'ust') { if (o.m >= SONM || B.t > B.sure || (B.erken && B.t > 6)) binekSonraki(); }
    else if (B.t >= B.sure || (B.erken && B.t > 0.9)) binekSonraki();
  }
  DV.on('binekFazBitti', function (v) { var B = S.bn; if (B && v.ad === B.ad && v.faz === B.faz) B.erken = true; });

  /* ---- ZİRVE: tıkaç, üç dokunuş, büyük patlama, aileler ---- */
  var ZF = 838, ZT = 844.5; // Feza'nın ve babanın durduğu metre (krater kenarı m 851)
  function zirveSahnesi() {
    if (S.zirve) return; S.zirve = 1; if (D.an !== 'zirve3') anaGec('zirve3');
    var f = yer(ZF, -2.5, 884, 0), y = yer(ZF + 0.3, 0.9, 884, 0), t = yer(ZT, 1.2, ZF - 3, 0), t3 = yer(ZT - 1.5, 4.6, 884, 0); // t: babanın yüzü bize, kuyruğu kraterin kenarında
    var ft = yer(ZF, -2.5, ZT, 1.2), yt = yer(ZF + 0.3, 0.9, ZT, 1.2), c = 828; // son karede herkes kameraya (m 828) bakar
    var fs = yer(ZF, -0.7, c, 0), ys = yer(ZF, 0.8, c, 0), ts = yer(ZT - 0.5, 3.6, c, 0.6), as = yer(ZT + 0.5, -5, c, -0.6), tys = yer(ZF + 0.6, -2.7, c, 0), ps = yer(ZT + 2, 9.3, c, 1), pys = yer(ZF + 0.8, 5.4, c, 0);
    function a(ad, sure, o) { return Object.assign({ ad: ad, cekim: ad, gecis: 0.9, sure: sure, enAz: sure, sakin: true, feza: f, trex: t, yavru: y }, o || {}); }
    var aile = { anne: as, trexYavru: tys, ptero: ps, pteroYavru: pys };
    oynat([
      a('tikac_bak', 7.6, { bas: function () { sonra(1.4, function () { hik(0.6); }); sonra(2.5, function () { hemen('tikac'); }); } }),
      a('kuyruk_hazir', 26, { cekim: 'kuyruk', dokun: { tur: 'kuyruk', sayi: 3, bekle: 1.6 }, feza: ft, yavru: yt }),
      a('patlama', 15, Object.assign({ gecis: 0.5, trex: t3, enAz: 14, bas: function () { DV.olay('patlama', { faz: 'basla' }); sonra(3.2, function () { hemen('patlama'); }); } }, aile)),
      a('aileler', 8, Object.assign({ enAz: 6.5, feza: fs, yavru: ys, trex: ts, bas: function () { sonra(1.6, function () { hemen('aile3'); }); } }, aile)),
      a('son3', 6, Object.assign({ gecis: 0, isin: true, feza: fs, yavru: ys, trex: ts, bas: function () { DV.moduller.oyuncu.isinla(fs.m, fs.d); if (DV.meyve && DV.meyve.bitir) DV.meyve.bitir(ys.x, ys.y, ys.z); sonra(0.7, function () { hemen('bitti3'); }); } }, aile))
    ].slice(S.zAtla || 0), function () { S.son = 1; D.mod = 'son'; D.kontrol = false; S.toplam = D.t - S.basT; DV.olay('yildiz', { sayi: D.meyve.yildiz || 1 }); DV.olay('bitti'); });
  }
  DV.on('patlama', function (v) { if (v.faz === 'bitti' && S.istek && S.istek.ad === 'patlama') S.bitti = true; });

  /* ---- hıçkırıklar: seyrek, giderek güçlenir [m, güç] (sahnelerdekiler ayrıca) ---- */
  var HIK = [[34, 0.25], [98, 0.3], [158, 0.35], [233, 0.4], [278, 0.4], [404, 0.55], [512, 0.55], [612, 0.6], [700, 0.65], [752, 0.75], [800, 0.8]];
  function hikAdim(o) { // söz sürerken ve öğretimde bekler; 14 m geçildiyse vazgeçer
    if (S.hi >= HIK.length || o.m < HIK[S.hi][0]) return; var h = HIK[S.hi];
    if (o.m > h[0] + 14) { S.hi++; return; } if (S.ogret || konusuyor() || D.t - (S.hikT || -99) < 6) return; S.hi++; hik(h[1]);
  }

  /* ---- başlangıç / atlama ---- */
  var BASLA = { sabah: [9, 0, -60], egrelti3: [60, 0, 46], gayzer: [203, 0, 190], davul: [300, 0, 288], yamac3: [360, 0, 347], karakum: [451, 0, 439], kor: [606, 0, 592], sirt: [650, 0, 641], zirve3: [828, 0, 820] };
  var SIRA = Object.keys(BASLA);
  var TAKMA = { plaka: { an: 'sabah', yer: [44, 0, -60] }, kopru: { an: 'kor', yer: [614, 0, 600] }, kavusma: { an: 'kor', yer: [K1 + 0.3, 0, 634] }, binek: { an: 'sirt' }, tikac: { an: 'zirve3' }, patlama: { an: 'zirve3', atla: 2 }, aileler: { an: 'zirve3', atla: 3 }, bitis: { an: 'zirve3', atla: 4 } };
  function durumKur(id, bas) {
    var b = bas || BASLA[id], o = D.oyuncu, r = D.trex, n = SIRA.indexOf(id), p = yer(b[0], b[1]), q = yer(b[2], 0), gecmis = b[0] > K1;
    ogretBitir(); hizla(false); soylendi = {}; D.kor = gecmis ? 'gecti' : 'kapali'; D.davul.acik = false; D.davul.faz = 'bitti'; D.davul.hedef = -1;
    S = DV.senaryo.S = { sabah: n > 0 || b[0] > 10, plaka: n > 0, iz3: b[0] > 20, y2: n > 2, davul: n > 3, atla: n > 5, korS: b[0] > 612, kopru: gecmis, kopT: D.t, kav: n > 6, hi: 0, ders: n > 3 ? 1 : 0,
      dur: 0, sozT: D.t - 9, enM: b[0], enT: D.t, durM: b[0], durT: D.t, basT: D.t, anlar: {}, bekle: [] };
    while (S.hi < HIK.length && HIK[S.hi][0] < b[0]) S.hi++;
    DV.senaryo.istek = null;
    o.m = p.m; o.d = p.d; o.x = p.x; o.y = p.y; o.z = p.z; o.yon = Y.yon(p.m); o.hiz = 0; o.kucakta = false;
    r.m = q.m; r.d = 0; r.x = q.x; r.z = q.z; r.mesafe = o.m - r.m;
    anaGec(id); D.kontrol = true;
    DV.olay('isinla', { an: id, m: o.m, d: o.d, kucakta: false, trexM: r.m });
  }
  function anaGec(id) { D.an = id; D.mod = anMod(id); D.anT = 0; S.anlar[id] = D.t - S.basT; DV.olay('an', { id: id }); }
  function basla(id) {
    var t = TAKMA[id]; if (t) id = t.an;
    id = BASLA[id] ? id : 'sabah'; D.basladi = true; D.binekFaz = D.binekAd = null; durumKur(id, t && t.yer); kamera(null, 0);
    if (id === 'sabah' && !t) sabahSahnesi();
    else if (id === 'sirt') bin('baba');
    else if (id === 'zirve3') { S.zAtla = t && t.atla || 0; zirveSahnesi(); }
  }
  function basliga() { DV.olay('sifirla'); durumKur('sabah'); D.basladi = false; D.binekFaz = D.binekAd = null; D.an = D.mod = 'baslik'; D.kontrol = false; D.anT = 0; DV.olay('an', { id: 'baslik' }); kamera('baslik', 0); }
  DV.on('basla', function (v) { if (!D.basladi) basla(v && v.an); });
  DV.on('yeniden', function () { DV.olay('sifirla'); basla(); });
  DV.on('baslikaDon', basliga);
  DV.on('yakalandi', kap);
  DV.on('kalkti', function () { if (S.istek && S.istek.ad === 'kap') S.bitti = true; });
  DV.on('gayzer', function (v) { if (v.faz === 'fisk' && v.no >= 3 && !S.y2) { S.y2 = 1; sonra(0.7, function () { DV.olay('tasVer', { no: 2 }); }); } });

  /* ---- ipucu: duraklarsa sessiz işaret, sonra söz ---- */
  function ipucu(dt) {
    var o = D.oyuncu;
    if (!(D.kontrol && D.mod === 'kesif' && o.hiz < 0.25)) { S.dur = 0; S.ip = 0; return; }
    S.dur += dt;
    if (S.dur > 5 && !S.ip) { S.ip = 1; var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 1, x: p.x, y: p.y, z: p.z }); }
    if (S.dur > 9 && S.ip === 1) { S.ip = 2; var r = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: r.x, y: r.y, z: r.z }); if (D.kor !== 'kopru') soz('parmak', 3); }
    if (S.dur > 24) { S.dur = 4; S.ip = 0; }
  }
  function kurtar() { // koşarken 6 sn (dururken 22 sn) ilerleme yoksa 11 m kendi yürür (ışınlanma görünmez); o da olmadıysa yolun ortasına alınır
    var o = D.oyuncu, kos = o.hiz > 0.3 || D.mod === 'kovalamaca' || D.mod === 'kayma';
    if (o.m > S.durM + 1.5) { S.durM = S.enM = o.m; S.durT = D.t; S.yurT = 0; return; }
    if (D.t - S.durT < (kos ? 6 : 22)) return; S.durT = D.t;
    if (D.mod !== 'kayma' && !S.yurT) { S.yurT = 1; S.yuru = (S.yuru || 0) + 1; var h = o.m + 11; return oynat([{ ad: 'yuru', sakin: true, sure: 3.6, enAz: 1, feza: yer(h, 0, h + 10, 0), bitis: function () { return D.oyuncu.m > h - 1.5; } }], birak(0)); }
    S.yurT = 0; S.kurtarma = (S.kurtarma || 0) + 1; S.durM = Math.max(S.durM, o.m) + 2.5; var p = yer(S.durM, 0);
    o.m = p.m; o.d = 0; o.x = p.x; o.y = p.y; o.z = p.z; DV.olay('isinla', { an: D.an, m: p.m, d: 0, kucakta: false, kurtarma: true });
  }

  /* ---- yaprak demeti öğretimi: demet eldeyken Stegosaurus yaklaşınca zaman yavaşlar (en çok 6 gerçek sn), "Yaprakları at!" ---- */
  function ogretBasla() {
    var O = S.ogret; O.acik = true; O.t = 0; O.eski = DV.ayar.hiz; DV.ayar.hiz = O.eski * 0.35; DV.olay('ogretAt', { basla: true });
    var ad = soylendi.yaprak_at ? 'at_yaprak' : 'yaprak_at'; if (hemen(ad, 3)) O.t = -Math.max(0, S.sozBit - sozSure(ad) - S.saat);
  }
  function ogretBitir() {
    var O = S && S.ogret; if (!O) return;
    if (O.acik) { DV.ayar.hiz = O.eski; DV.olay('ogretAt', { basla: false }); }
    if (S.sozler) S.sozler = S.sozler.filter(function (q) { return q[1] !== 'yaprak_at' && q[1] !== 'at_yaprak'; });
    S.ogret = null;
  }
  function ogretAdim(dt) {
    var m = D.oyuncu.m; if (D.an === 'yamac3' && m > 385 && m < 430 && !S.ogret && !S.hatY && D.kontrol && D.meyve.atilabilir && D.t - (S.atT || -99) > 12) { S.hatY = 1; S.ogret = { acik: false, t: 0 }; }
    var O = S.ogret; if (!O) return; O.t += dt / (DV.ayar.hiz || 1);
    if (!O.acik) { if (D.meyve.atilabilir && O.t > 1 && (D.trex.ara < 6 || O.t > 2.5)) ogretBasla(); else if (O.t > 12) S.ogret = null; return; }
    if (DV.ayar.oto && O.t > 3) return DV.olay('atIstek', {});
    if (O.t > 6) { DV.olay('atIstek', { kendi: true }); ogretBitir(); }
  }
  DV.on('meyveAl', function () { if (!D.basladi) return; if (!S.yapSoz) { S.yapSoz = 1; soz('yaprak_al', 1, true); } if (D.mod === 'kovalamaca' && D.an === 'egrelti3' && !S.ogret && S.ders < 2) S.ogret = { acik: false, t: 0 }; });
  DV.on('meyveAt', function () { S.atT = D.t; if (!S.ogret) return; var kendi = S.ogret.acik && S.ogret.t > 6; ogretBitir(); S.ders = kendi ? S.ders + 1 : 2; });
  DV.on('atIstek', function (v) { if (v.kendi && S.ogret && S.ogret.acik) S.ogret.t = 7; });
  DV.on('meyveYer', function () { if (D.basladi && !S.kuyruk && !soylendi.yaprak_yedi) sonra(0.6, function () { hemen('yaprak_yedi'); }); });
  DV.on('tasAl', function (v) { if (D.basladi && !S.zirve && !S.kuyruk && !S.ogret && (v.no === 1 || v.no === 4 || v.no === 6)) sonra(0.8, function () { soz('ovgu', 3, true); }); });

  function anKontrol(o) {
    var a = Y.anM(o.m), i = Y.ANLAR.indexOf(a), j = Y.ANLAR.indexOf(Y.an(D.an));
    if (i > j) { var md = D.mod; anaGec(a.id); if (S.kuyruk || S.bn) D.mod = md; }
  }

  DV.senaryo = { S: S, basla: basla, yer: yer, istek: null, YF: ZF, YT: ZT, KOR_DUR: K0, gozNoktasi: function () { return yer(634, 3.4); } };

  DV.modul('senaryo', {
    kur: function () { DV.on('hazir', function () { if (DV.ayar.an && DV.ayar.an !== 'baslik') basla(DV.ayar.an); else basliga(); }); },
    guncelle: function (dt) {
      D.anT += dt; sozAdim(dt);
      if (!D.basladi) { dokundu = 0; if (DV.ayar.oto && DV.ayar.an !== 'baslik' && D.anT > 1.5) basla(); return; }
      var o = D.oyuncu, i, dk = dokundu; dokundu = 0;
      for (i = S.bekle.length - 1; i >= 0; i--) { var b = S.bekle[i]; if ((b[0] -= dt) <= 0) { S.bekle.splice(i, 1); b[1](); } }
      if (S.son) return;
      if (S.kuyruk) {
        var a = S.kuyruk[S.sira]; S.adimT += dt;
        if (dk && !a.dokun && !a.sakin && S.adimT > 0.8 && (S.dokunma = (S.dokunma || 0) + 1) >= 3) hizla(true);
        if (a.dokun ? dokunAdim(a, dt) || S.adimT > a.sure : S.adimT >= a.sure || (S.adimT >= a.enAz && (S.bitti || (a.bitis && a.bitis())))) sonraki();
        return;
      }
      if (S.bn) { binekAdim(dt, o); if (S.bn && S.bn.faz === 'ust') { anKontrol(o); hikAdim(o); } return; }
      if (S.dv) { S.enT = S.durT = D.t; return davulAdim(dt, o); }
      anKontrol(o); ipucu(dt); kurtar(); if (S.kuyruk) return; ogretAdim(dt); hikAdim(o);
      if (!S.iz3 && o.m > 20) { S.iz3 = 1; soz('iz3'); }
      if (!S.plaka && o.m > 48) return plakaSahnesi();
      var t = DV.meyve && DV.meyve.siradaki && DV.meyve.siradaki(); if (t && t.no === 0 && o.m > t.m - 12) soz('tas', 1, true);
      if (D.mod === 'kovalamaca' && D.trex.hal === 'kovala' && D.trex.ara < 3 && !S.ogret && D.t - (S.yakT || -99) > 25 && !konusuyor() && soz('yaklasti', 2, true)) S.yakT = D.t;
      if (!S.gayS && D.an === 'gayzer' && o.m > 202) { S.gayS = 1; hemen('gayzer'); }
      if (!S.y2 && o.m > 264) { S.y2 = 1; DV.olay('tasVer', { no: 2 }); }
      if (!S.davul && o.m > 306) return davulSahnesi();
      if (!S.atla && o.m > 453) return kumAtla();
      if (!S.kumB && D.an === 'karakum' && o.m > 492) { S.kumB = 1; soz('kum_baba'); }
      if (!S.korS && D.an === 'kor' && o.m > 607) { S.korS = 1; hemen('kor'); }
      if (!S.kopru && o.m > K0 - 3) return kopruSahnesi();
      if (S.kopru && !S.kav) { if (o.m > K1) return kavusmaSahnesi(); if (!S.gecti && D.t - S.kopT > 16) return gecir(); }
      if (S.kav && !S.zirve && o.m > 822) return zirveSahnesi();
    }
  });
})();
