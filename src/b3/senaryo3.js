/* 3. BÖLÜM SENARYOSU "Hıçkıran Yanardağ" (SPEC6 §1, §3, §4). Sahibi: senaryo3 ajanı.
   Her büyük olaydan 0,6–1,2 sn önce yanardağ "hık!" der. Düğüm kor nehirde: baba yavrusunu arıyormuş; Feza ile baba birbirine yardım eder.
   SÖZLEŞME
   - sahneIstek{ad, sure, hemen?, evre?, feza, trex, yavru, ptero, anne, trexYavru, pteroYavru:{m,d,x,y,z,bakX,bakZ}}: `trex` = Stegosaurus baba (kök noktası; kor sahnelerinde yok, stego.js kendi yerini bilir), `yavru` = minik Stegosaurus,
     `anne`/`trexYavru` = T. rex ailesi. hemen:true → oraya anında yerleş (deneme girişleri). evre = kameranın sahne içi kesmeleri (sn). İşi yapan `sahneBitti{ad}` yollar; yollamazsa `sure` dolunca kendisi ilerler. Sahne, kendi sözü bitmeden kapanmaz.
     `kokla` kovalarken de gelir (cekim:null, feza yok): kontrol çocukta kalır, yalnız baba durup izleri koklar.
     bakisma (6,2 sn): 0 baba Feza'ya bakar · 1,6 yavruya · 3,4 baba seslenir, yavru zıplar "mee!" · 5 yine Feza'ya. uzan (6 sn): 0,7 uzanır · 3 üzülür · 4,8 Feza'ya bakar · 5,1 Feza başını sallar.
     kucak: Feza yavruyu kucağına alır. kavusma (3,4 sn): burun buruna. yavru_birak: 1,5 Feza yere koyar ('yavruYerde') · 2,4–4,3 minik babasının yanağına sarılır · 4,4–6 baba Feza'yı okşar · 6 kalkar, karşı kıyıya geçer.
   - Yayar: hickirik{guc, etki:'tas'|'yaprak'|'su'|'kivilcim'|'yuvar', no} · yamacSenlik{faz:'in'|'kuyruk', m} · davulTur{tur 1..3,sira,faz,birlikte?} · davul{no,kim:'oyun'} · tikac{no} (kuyruk vurunca; stego 'kuyrukVurdu' yayar; no 3'ten 1,9 sn sonra patlama)
     · patlama{faz:'basla'} · senlik{x,y} (kutlamada ekrana dokunuş, piksel) · tasVer{no:2|3|5} · binekIstek{ad:'baba'} · dokunIste/dokunBitti{tur:'kuyruk'|'davul'|'kucak'}
   - durum.eslik: davuldan sonra true; baba artık kovalamaz, dostça eşlik eder (mod yine 'kovalamaca' = Feza koşar)
   - durum.davul = {acik, tur, faz, hedef:no|-1} · durum.kor = 'kapali' | 'kopru' | 'gecti'
   Takma adlar: &an=plaka | kokla | kopru | bakisma | kucak | kavusma | binek | tikac | patlama | aileler | bitis. Girişler: 'basla'{an}, 'yeniden', 'baslikaDon'. */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum;
  var S = { dur: 0, sozT: -9, enM: 6, enT: 0, basT: 0, bekle: [], anlar: {} }, dokundu = 0, soylendi = {};
  D.davul = { acik: false, tur: 0, faz: 'bitti', hedef: -1 }; D.kor = 'kapali';
  function yer(m, d, bm, bd) { var x = Y.egri(m) + d, z = -m, o = { m: m, d: d, x: x, z: z, y: Y.yukseklik(x, z) }; if (bm !== undefined) { o.bakX = Y.egri(bm) + bd; o.bakZ = -bm; } return o; }

  /* ---- sözler: üst üste binmez, "hık!" sürerken başlamaz. hemen() = sahne sözü, ASLA atılmaz (sıraya girer, sahne onu bekler); soz() = seçmeli, bekleyecekse atılır ---- */
  function sozSure(ad) { var T = window.SES_SURE || {}; return T[ad] || T[ad + '1'] || 2.2; }
  function sozAra(acil) { return Math.max((S.sozBit === undefined ? -9 : S.sozBit) + (acil ? 0.3 : 1.2), (S.hikS === undefined ? -9 : S.hikS) + 1.05); }
  function soyle(ad) { S.sozBit = (S.saat || 0) + sozSure(ad); S.sozSon = ad; DV.olay('soz', { ad: ad }); }
  function hemen(ad, enCok) {
    if ((soylendi[ad] || 0) >= (enCok || 1)) return false;
    soylendi[ad] = (soylendi[ad] || 0) + 1; (S.sozler || (S.sozler = [])).push(ad); sozAdim(0); return true;
  }
  function soz(ad, enCok) {
    if ((soylendi[ad] || 0) >= (enCok || 1) || (S.sozler && S.sozler.length) || S.hikBek || sozAra(false) > (S.saat || 0)) return false;
    soylendi[ad] = (soylendi[ad] || 0) + 1; soyle(ad); return true;
  }
  function sozAdim(dt) {
    S.saat = (S.saat || 0) + dt / (DV.ayar.hiz || 1);
    if (S.hikBek && !(S.sozBit > S.saat)) { var h = S.hikBek; S.hikBek = null; hikYay(h[0], h[1]); }
    if (S.sozler && S.sozler.length && !S.hikBek && sozAra(true) <= S.saat) soyle(S.sozler.shift());
  }
  function konusuyor() { return !!(S.sozler && S.sozler.length) || (S.sozBit === undefined ? -9 : S.sozBit) > (S.saat || 0) - 0.15; }
  function sessiz() { return (S.saat || 0) - (S.sozBit || 0); } // kaç saniyedir konuşulmadı
  function kamera(ad, gecis) { if (DV.kamera) DV.kamera.cekim(ad && DV.kamera.SAHNE && !DV.kamera.SAHNE[ad] ? null : ad, gecis); }
  function sonra(sn, f) { S.bekle.push([sn, f]); }
  /* hık: söz sürüyorsa bitmesini bekler. etki = o hıkın sürprizi (taş hoplar, yaprak uçar, su fışkırır, kıvılcım yağar, taş yuvarlanır) */
  function hik(guc, etki) { if ((S.sozBit || -9) > (S.saat || 0)) S.hikBek = [guc, etki]; else hikYay(guc, etki); }
  function hikYay(guc, etki) { S.hikT = D.t; S.hikS = S.saat || 0; S.hikN = (S.hikN || 0) + 1; DV.olay('hickirik', { guc: guc, etki: etki || 'tas', no: S.hikN }); if (S.hikEk) { var f = S.hikEk; S.hikEk = null; f(); } } // S.hikEk: tam o hıktan sonra olacak iş (söz, olay)
  function gorunur(p, y, en) { var K = DV.ctx.kamera; if (!K || !p || p.x === undefined) return false; hv.set(p.x, p.y + (y || 0), p.z).project(K); return hv.z < 1 && Math.abs(hv.x) < (en || 0.85) && Math.abs(hv.y) < 0.9; } // söz, yalnız gösterdiği şey kadrajdayken

  /* ---- dokunmalı an: 'kuyruk' ×3, her biri daha büyük hıçkırık ---- */
  function hicDok() { return !S.dok && !DV.ayar.oto; } // ekrana hiç dokunmamış çocuk: ondan beklenen yerlerde boşuna uzun beklenmez
  var P = { tik: 0, basili: null, tut: 0 }, hv = new THREE.Vector3();
  window.addEventListener('pointerdown', function (e) { dokundu = 1; if (D.basladi) S.dok = 1; if (S.dv && S.dv.faz === 'cal') S.dvTik = 1; if (e.target && e.target.id !== 'tuval') return; P.tik++; if (S.zirve && D.basladi && !D.durdu && D.t - (S.senT || -9) > 0.35 && (S.son || (S.istek && /^(patlama|sevinc|aileler|son3)$/.test(S.istek.ad)))) { S.senT = D.t; DV.olay('senlik', { x: e.clientX, y: e.clientY }); } /* kutlamada her dokunuş gökte minik bir havai fişek */ P.basili = { id: e.pointerId }; P.tut = 0; });
  ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (P.basili && P.basili.id === e.pointerId) P.basili = null; }); });
  function kuyrukYeri(v) { var r = DV.stego && DV.stego.kuyrukUcu && DV.stego.kuyrukUcu(v); if (r) return r; return v.x || v.z ? v : v.set(D.trex.x, D.trex.y + 1.5, D.trex.z); }
  function iste(k) { var h = kuyrukYeri(hv.set(0, 0, 0)); DV.olay('dokunIste', { tur: k.tur, x: h.x, y: h.y, z: h.z }); }
  var TEPKI = ['gidik', 'sisti']; // 1 gıdıklanır · 2 yanakları şişer · 3 "ha… ha… hapşu!"
  function vur(K) { if (!K || !K.vurT) return; K.vurT = 0; var n = K.n; DV.olay('tikac', { no: n }); if (n >= 3) K.bit = 1.9; else sonra(0.55, function () { hemen(TEPKI[n - 1]); }); }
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
    if (K.n >= k.sayi) return K.t - K.son > 5;
    if (gecen < 3.5 || K.t < K.bas) { if (gecen < 2) P.tik = 0; return false; } // savururken gelen erken dokunuş yutulur, sona doğru gelen saklanır
    if (K.n && !K.soz) { K.soz = 1; iste(k); }
    if (dokundun || K.t - Math.max(K.son, 0) > (hicDok() && !K.n ? 2.3 : 3.7)) {
      P.tik = 0; K.son = K.t; K.n++; K.soz = 0; K.vurT = K.n > 2 ? 2.2 : 2.0; // vuruş 1,45 / 1,5 / 1,7'de 'kuyrukVurdu' ile gelir; gelmezse süreyle
      DV.olay('sahneIstek', { ad: 'kuyruk', no: K.n, sure: 3.8, trex: a.trex });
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
  function adim(ad, sure, o) { return Object.assign({ ad: ad, cekim: ad, gecis: 0.9, sakin: true, sure: sure, enAz: sure }, o || {}); }
  function sabahSahnesi() { // anne pterodaktil bırakır → tam karşıda uykulu yanardağ → ilk "hık!"
    S.sabah = 1;
    oynat([adim('ptero_birak', 8.6, { gecis: 0, feza: yer(9, 0, 40, 3), bas: function () { sonra(1.0, function () { hemen('sabah3'); }); sonra(5.6, function () { hik(0.3, 'tas'); }); sonra(5.8, function () { hemen('hik'); }); } })],
      birak(1.2, function () { sonra(5, function () { if (D.an === 'sabah' && D.oyuncu.m < 12) soz('parmak', 3); }); }));
  }
  var CALI = [25.5, -2.2], YAPRAK = [47, 3.4]; // yavrunun çalısı ve yaprağıyla kayıp gittiği yer
  function yavruSahnesi() { // çalı dibinde minik; Feza el sallar → hık! → yavru koca yaprağın üstünde hop diye kayar gider
    S.minik = 1; var f = yer(19, 0.3, CALI[0], CALI[1]), f2 = yer(19.6, 0.3, YAPRAK[0], YAPRAK[1]);
    oynat([
      adim('yavru_gor', 4.4, { evre: [2.3], feza: f, yavru: yer(CALI[0], CALI[1], 19, 0.3), bas: function () { sonra(0.6, function () { DV.olay('yavruSes', { tur: 'merak' }); }); sonra(0.9, function () { hemen('minik'); }); sonra(3.6, function () { hik(0.4, 'yaprak'); }); } }),
      adim('yaprak_kay', 4, { gecis: 0, feza: f2, yavru: yer(YAPRAK[0], YAPRAK[1], 60, 2), bas: function () { sonra(0.8, function () { hemen('kaydirdi3'); }); } })
    ], birak(1.0, function () { sonra(0.9, function () { hemen('iz3'); DV.olay('amacGoster', { sure: 2.6, kim: 'yavru' }); }); }));
  }
  function plakaSahnesi() { // hık: eğreltiler savrulur; üstlerinde yalnız plakalar yüzer, sonra baş çıkar
    S.plaka = 1;
    oynat([adim('plaka', 8, { enAz: 7, gecis: 0.8, feza: yer(53, 0.4, 44, -3), bas: function () { hik(0.4, 'yaprak'); sonra(1.2, function () { hemen('plaka'); }); sonra(4.2, function () { hemen('stego'); }); } })],
      birak(0.9, function () { sonra(3.4, function () { hemen('plakalar'); }); }));
  }
  function koklaSahnesi() { // baba durur, minik izleri koklar, başını kaldırıp seslenir; Feza dönüp bakar
    S.kok = 1; var o = D.oyuncu;
    oynat([adim('kokla', 6, { enAz: 4.4, gecis: 0.7, feza: yer(o.m + 4.5, 0, o.m - 3, 0.6), bas: function () { sonra(0.7, function () { hemen('kokla'); }); sonra(3.0, function () { hemen('ariyor'); }); } })], birak(0.9));
  }
  function koklaYolda() { DV.olay('sahneIstek', { ad: 'kokla', cekim: null, sure: 4.2 }); } // kontrol çocukta kalır
  function kap(v) { // burnuyla nazikçe gıdıklar, 6 m ileri bırakır
    if (S.kuyruk || S.son || S.bn || S.dv || D.eslik || D.mod === 'kayma') return;
    oynat([{ ad: 'kap', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.kap ? 'kap' : undefined, gecis: 0.5, sure: (v && v.sure || 2.6) + 0.7, enAz: 1.2 }], birak(0.9));
  }

  /* ---- DAVUL TAŞLARI (en çok 38 sn): dinle → çal → baba kuyruğuyla cevap verir; iki tur, sonra hep birlikte. Uzaktan yavru "mee" der, baba kulak kesilir, ilk kez gülümser ---- */
  var DT = Y.engel('davul'), SIRALAR = [[1, 3], [2, 1, 3], [0, 1, 2, 3, 4]], VURUS = 0.5, SINIR = [4.4, 5];
  function davulSahnesi() {
    S.davul = 1; S.davT = D.t;
    oynat([adim('davul_kur', 3.8, { feza: yer(311.4, 0, 320, 0), bas: function () { sonra(0.3, function () { hemen('davul'); }); } })],
      birak(0.8, function () { D.davul.acik = true; S.dv = { tur: 0 }; davulFaz('dinle'); }));
  }
  function davulFaz(f) {
    var V = S.dv; V.faz = f; V.t = V.i = V.bekT = V.baska = 0; V.cevT = 0; V.hk = 0; D.davul.hedef = -1; D.davul.faz = f; D.davul.tur = V.tur + 1;
    DV.olay('davulTur', { tur: V.tur + 1, sira: SIRALAR[V.tur], faz: f, birlikte: V.tur === 2 });
    if (f === 'cal') { hedef(SIRALAR[V.tur][0]); hemen('davul_sen', 2); }
    if (f === 'cevap' && !V.tur) sonra(1.0, function () { hemen('davul_cevap'); });
    if (V.tur === 2) sonra(3.2, function () { hemen(S.dvTik || DV.ayar.oto ? 'davul_iyi' : 'caldi3'); }); // çocuk hiç çalmadıysa övgü Stegosaurus'a
  }
  function hedef(no) { D.davul.hedef = no; var e = DT[no]; DV.olay('dokunIste', { tur: 'davul', no: no, x: e.x, y: e.y + 0.6, z: e.z }); }
  function davulAdim(dt, o) {
    var V = S.dv, L = SIRALAR[V.tur]; V.t += dt;
    if (o.m > 323) return davulBitir(); // taşları geçip gittiyse bırak gitsin
    if (V.tur === 2) { // hep birlikte: 1-2-3'ü baba kuyruğuyla çalar (stego.js), Feza dilediği taşta zıplar
      if (V.t > 4.8) davulBitir(); return; }
    if (V.faz === 'dinle') { // taşlar sırayla parlar ve çalar
      if (V.i < L.length && V.t > 0.4 + V.i * VURUS) { var e = DT[L[V.i++]]; DV.olay('davul', { no: e.no, kim: 'oyun', x: e.x, y: e.y, z: e.z }); }
      if (V.t > 0.4 + L.length * VURUS + 0.2) davulFaz('cal');
    } else if (V.faz === 'cal') { // dokunulmazsa oyuncu.js kendi zıplar; süre dolarsa kalan taşları oyun çalar (hiç takılmaz)
      if ((V.bekT += dt) > (V.t > SINIR[V.tur] ? 0.55 : 3.7)) davulCal(L[V.i]);
    } else if (V.faz === 'ara') { if (V.t > 0.3) davulFaz('cevap'); }
    else if (V.faz === 'cevap') {
      if (!V.cevT && V.t > 5.5) V.cevT = V.t; if (!V.cevT) return;
      if (!V.hk && V.t > V.cevT + 0.1) { V.hk = 1; V.kisa = !V.tur && hicDok(); /* hiç dokunmayan çocuktan ikinci kez çalması istenmez: doğrudan hep birlikte çalınır */ if (V.tur || V.kisa) S.hikEk = function () { hemen('bulunca3'); }; hik(0.5 + V.tur * 0.08, 'su'); } // ikinci hık: "Miniği bulunca yanardağa da yardım edelim!"
      if (V.hk && !S.hikBek && V.t > V.cevT + 0.9) { V.tur = V.kisa ? 2 : V.tur + 1; davulFaz(V.tur === 2 ? 'cevap' : 'dinle'); }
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
  function davulBitir() { // herkes susar… uzaktan "mee"; baba kulak kesilir, gülümser
    S.dv = null; D.eslik = true; D.davul.acik = false; D.davul.hedef = -1; D.davul.faz = 'bitti'; DV.olay('dokunBitti', { tur: 'davul' }); DV.olay('davulTur', { tur: 3, sira: SIRALAR[2], faz: 'bitti', son: true });
    oynat([adim('davul_bitir', 5, { gecis: 0.8, feza: yer(322.4, -1.9, 326, 3), bas: function () {
      sonra(0.6, function () { DV.olay('yavruSes', { tur: 'mee', uzak: true }); }); sonra(1.6, function () { hemen('dinle3'); }); sonra(2.4, function () { DV.olay('yavruSes', { tur: 'mee', uzak: true }); }); sonra(3.6, function () { DV.olay('tasVer', { no: 3 }); }); } })],
      birak(0.9, function () { S.davSure = D.t - S.davT; D.eslik = true; katildi(0, 0); })); // bundan sonra baba kovalamaz, dostça eşlik eder
  }

  /* "O da bizimle geliyor!": baba Feza'nın yanında yürürken başı ve omzu kadrajda ~0,5 sn görüldükten sonra */
  function katildi(gor, n) {
    var r = D.trex, o = D.oyuncu; if (!D.eslik || S.kopru) return; if (S.kuyruk) return sonra(0.15, function () { katildi(0, n); });
    var var_ = r.hiz > 1 && (Math.abs(r.m - o.m) < 4 && gorunur(r, 1.2, 1.2) || Math.abs(r.m - o.m) < 9 && gorunur(r, 1.2, 0.7)) /* yanında ya da (kamera önden bakarken) hemen arkasında */ && (!DV.trex || !DV.trex.burun || gorunur(DV.trex.burun(gz), 0, 0.7));
    if (var_ && gor >= 0.5) return hemen('bizimle3'); sonra(0.15, function () { katildi(var_ ? gor + 0.15 : 0, n + 1); });
  }

  /* ---- KARA KUM ---- */
  function kumAtla() {
    S.atla = 1; sonra(0.4, function () { hemen('kum'); });
    oynat([{ ad: 'kum_atla', cekim: 'kum_atla', gecis: 0.6, sure: 2.4, enAz: 0.8, sakin: true, bitis: function () { return D.oyuncu.m > 466; } }], birak(0.8));
    D.mod = 'kayma'; D.kontrol = true; // hareket hiç kesilmez, yalnız çekim değişir
  }

  /* ---- KOR NEHİR: hikâyenin düğümü (en çok 55 sn). Yavru karşıda → baba gelir, Feza'nın yanında durur → bakışma: "Babasıymış!" → uzanır, yetişemez → köprü olur → Feza yavruyu alır, babasına götürür ---- */
  var K0 = 628.5, K1 = 637.4, TASK = Y.engel('kortas')[0] || { m: 640, d: -2.1 }, YM = TASK.m, YD = TASK.d; // Feza'nın durduğu ve karşıya vardığı metre; yavrunun taşı
  function kopruSahnesi(bas) { // bas: deneme girişi kaçıncı vuruştan başlasın
    S.kopru = 1; S.korT = D.t; var y = yer(YM, YD, K0, -1.9), f = yer(K0, -1.9, YM, YD), fb = yer(K0, -1.9, 632.6, 1.2);
    var A = [
      adim('kor_bak', 3.6, { feza: f, yavru: y, bas: function () { hemen('kor'); sonra(0.3, function () { DV.olay('yavruSes', { tur: 'mee' }); }); sonra(1.1, function () { hemen('karsida'); }); } }),
      adim('baba_gel', 6.5, { enAz: 3, feza: fb, yavru: y, bas: function () { sonra(1.2, function () { hemen('geldi3'); }); } }),
      adim('bakisma', 5, { gecis: 0, evre: [0, 2.0, 3.9], feza: fb, yavru: y, bas: function () { sonra(1.9, function () { DV.olay('yavruSes', { tur: 'mee' }); }); sonra(1.6, function () { hemen('baba'); }); } }),
      adim('uzan', 6.4, { feza: fb, yavru: y, bas: function () { sonra(1.3, function () { hemen('uzandi'); }); sonra(3.2, function () { hemen('korkmus3'); }); } }),
      adim('kopru', 9, { enAz: 3.5, gecis: 0.8, feza: yer(626.8, -2.3, 634, 0), yavru: y, bas: function () { sonra(2.2, function () { hemen('kopru_oldu3'); }); } })
    ].slice(bas || 0); if (bas) A[0].hemen = true;
    oynat(A, birak(1.0, function () { D.kor = 'kopru'; S.kopT = D.t; sonra(0.4, function () { hemen('gec3'); }); }));
  }
  function gecir() { // uzun süre geçmezse kendi yürür
    S.gecti = 1; if (!S.kopP) sonra(0.4, function () { soz('gec3', 2); }); oynat([{ ad: 'kopru_gec', cekim: null, sakin: true, sure: 10, enAz: 0.5, feza: yer(K1 + 0.5, 0, YM, YD), bitis: function () { return D.oyuncu.m > K1; } }], birak(0));
  }
  function kucakBekle(dt) { // karşı kıyıda: yavru parlar; dokununca (ya da 2 sn sonra kendisi) kucağına alır
    if (!S.kucT) { S.kucT = 1e-4; P.tik = 0; D.kor = 'gecti'; DV.olay('dokunIste', { tur: 'kucak', x: D.yavru.x, y: D.yavru.y + 0.4, z: D.yavru.z }); DV.olay('yavruSes', { tur: 'sevin' }); }
    S.kucT += dt; if (S.kucT > 0.5 && (P.tik > 0 || S.kucT > (hicDok() ? 1.2 : 2.2) || DV.ayar.oto && S.kucT > 1.2)) { DV.olay('dokunBitti', { tur: 'kucak' }); kavusmaSahnesi(); }
  }
  function cek(ad, yedek) { return DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE[ad] ? ad : yedek; }
  function kavusmaSahnesi(bas) {
    if (S.kav) return; S.kav = 1; D.kor = 'gecti'; var y = yer(YM, YD, K1, 0), kf = yer(637.6, -1.9, 635.8, -0.7), ky = yer(637.8, -1.2, 636, -0.5), k = yer(YM - 0.7, YD + (YD < 0 ? 0.55 : -0.55), YM, YD);
    var A = [
      adim('kucak', 3.8, { feza: k, yavru: y, bas: function () { sonra(1.5, function () { hemen('kucak3'); }); } }),
      adim('kavusma', 3.4, { cekim: cek('opucuk', 'kavusma'), gecis: 0, feza: kf, yavru: ky, bas: function () { sonra(1.6, function () { DV.olay('yavruSes', { tur: 'sevin' }); }); } }), // öpücük: burun buruna
      adim('yavru_birak', 10, { cekim: cek('yere_birak', 'kavusma'), enAz: 7, gecis: 0, feza: kf, yavru: ky, bas: function () { // Feza yere koyar (1,5 'yavruYerde') → minik babasının yanağına koşar, 2,4'te sarılır → baba Feza'yı okşar → kalkar
        sonra(2.2, function () { kamera(cek('yanak', 'kavusma'), 0); }); sonra(4.5, function () { kamera(cek('yere_birak', 'kavusma'), 0); });
        sonra(2.4, function () { hemen('kavustular3'); }); sonra(4.6, function () { hemen('tesekkur3'); }); sonra(5.4, function () { DV.olay('tasVer', { no: 5 }); }); } })
    ].slice(bas || 0); if (bas) A[0].hemen = true;
    oynat(A, function () { S.korSure = D.t - (S.korT || D.t); bin('baba'); });
  }

  /* ---- BABANIN SIRTINDA ---- */
  var FAZ = { baba: [['bin', 4.6], ['ust', 45], ['in', 4.4]] }, SONM = 832;
  function binekFaz(ad, faz) { D.binekAd = faz === 'bitti' ? null : ad; D.binekFaz = faz === 'bitti' ? null : faz; DV.olay('binekIstek', { ad: ad, faz: faz }); }
  function bin(ad, ustte) { ogretBitir(); hizla(false); S.bn = { ad: ad, i: ustte ? 0 : -1, t: 0 }; binekSonraki(); if (ustte) sonra(0.8, function () { hemen('sirt'); }); } // ustte: kayıttan devam, doğrudan babanın sırtında
  function binekSonraki() {
    var B = S.bn, F = FAZ[B.ad][++B.i], o = D.oyuncu; B.t = 0; B.erken = false;
    if (!F) { binekFaz(B.ad, 'bitti'); S.bn = null; D.mod = anMod(D.an); D.kontrol = true; S.enT = S.durT = D.t; S.enM = S.durM = o.m; if (o.m > 818) oynat([{ cekim: 'tikac_bak', gecis: 0.9, sakin: true, akici: true, sure: 0.2, enAz: 0.2 }], zirveSahnesi); /* iniş bir-iki karede kapansın, sonra yürüsün */ else kamera(null, 1.2); return; }
    var faz = B.faz = F[0]; B.sure = F[1]; binekFaz(B.ad, faz);
    if (faz === 'ust') { D.kontrol = true; D.mod = 'kovalamaca'; kamera(null, 1.2); return; }
    D.kontrol = false; D.mod = 'sahne'; kamera(faz === 'bin' ? 'baba_bin' : 'baba_in', 0.8);
    var m = faz === 'bin' ? 638.4 : o.m + 3;
    DV.olay('sahneIstek', { ad: 'baba_' + faz, sure: F[1], feza: yer(m, -1.6, m + 10, 0), yavru: yer(m, 1.4, m + 10, 0) });
    if (faz === 'bin') sonra(1.6, function () { hemen('sirt'); });
  }
  function binekAdim(dt, o) {
    var B = S.bn; B.t += dt;
    if (B.faz === 'ust') { if (o.m >= SONM || B.t > B.sure || (B.erken && B.t > 6)) binekSonraki(); }
    else if (B.t >= B.sure || (B.erken && B.t > (B.faz === 'in' ? 3.8 : 0.9))) binekSonraki();
  }
  DV.on('binekFazBitti', function (v) { var B = S.bn; if (B && v.ad === B.ad && v.faz === B.faz) B.erken = true; });

  /* ---- ZİRVE: dağın yüzü tam karşıda; üç kuyruk vuruşu, üç farklı tepki, büyük renkli patlama, Feza'nın yüzü, aileler ---- */
  var ZF = 838, ZK = 844, ZP = 832, ZT = 857; // Feza'nın dağa baktığı, kuyruğu izlediği, patlamayı seyrettiği ve babanın kuyruk vurduğu metre (dağın ön eteği m 863)
  function aileBekle(n) { // T. rex ile pterodaktil ikisi de kadraja girer girmez söyler (en geç 4,5 sn sonra)
    var L = DV.dostlar && DV.dostlar.aile && DV.dostlar.aile(); if (n > 17 || L && gorunur(L.anne, 1.5) && gorunur(L.ptero, 1)) hemen('aile3'); else sonra(0.25, function () { aileBekle(n + 1); });
  }
  function zirveSahnesi() {
    if (S.zirve) return; S.zirve = 1; if (D.an !== 'zirve3') anaGec('zirve3');
    var f = yer(ZF, -3.2, 905, 0), y = yer(ZF + 0.5, -4.9, 905, 0), fk = yer(ZK, -3.2, 905, 0), yk = yer(ZK + 0.6, -5, 905, 0), t = yer(ZT, 0, ZF - 3, 0), t3 = yer(843, 5.2, 905, 0); // t: babanın yüzü bize, kuyruğu dağın göbeğinde
    var c = 828; // son karelerde herkes kameraya (m 828) bakar
    var fs = yer(ZF, -0.7, c, 0), ys = yer(ZF, 0.8, c, 0), ts = yer(844, 3.6, c, 0.6), as = yer(845, -5, c, -0.6), tys = yer(ZF + 0.6, -2.7, c, 0), ps = yer(846.5, 9.3, c, 1), pys = yer(ZF + 0.8, 5.4, c, 0);
    var aile = { anne: as, trexYavru: tys, ptero: ps, pteroYavru: pys }, tm = { feza: fk, trex: t, yavru: yk };
    var gosteri = { feza: yer(ZP, -0.8, 905, 0), yavru: yer(ZP + 0.6, -2.6, 905, 0), trex: t3, anne: yer(846, -9.5, 905, 0), trexYavru: yer(843, -6.5, 905, 0), ptero: yer(848, -3.6, 905, 0), pteroYavru: yer(841, 5, 905, 0) };
    function a(ad, sure, o) { return adim(ad, sure, Object.assign({}, tm, o || {})); }
    oynat([
      a('tikac_bak', 5.8, { feza: f, yavru: y, bas: function () { sonra(0.7, function () { hik(0.9, 'yuvar'); }); sonra(1.9, function () { hemen('tikac'); }); } }),
      a('tikac_yuru', 2.3, { cekim: undefined, bas: function () { hemen('hadi3'); } }), // Feza babaya yaklaşır; çekim aynı kalır
      a('kuyruk_hazir', 28, { cekim: 'kuyruk', dokun: { tur: 'kuyruk', sayi: 3, bekle: 0.4 } }),
      a('patlama', 11.5, Object.assign({ gecis: 0, isin: true, bas: function () { DV.moduller.oyuncu.isinla(ZP, -0.8); DV.olay('patlama', { faz: 'basla' }); sonra(0.6, function () { hemen('patlama'); }); sonra(4.8, function () { aileBekle(0); }); } }, gosteri)),
      a('sevinc', 3.9, Object.assign({ gecis: 0.8, bas: function () { DV.olay('yavruSes', { tur: 'sevin' }); } }, gosteri)),
      a('aileler', 6, Object.assign({ gecis: 0, isin: true, enAz: 5, feza: fs, yavru: ys, trex: ts, bas: function () { DV.moduller.oyuncu.isinla(fs.m, fs.d); sonra(0.5, function () { hemen('rahat'); }); sonra(3.4, function () { hemen('hepsi3'); }); } }, aile)),
      a('son3', 5.2, Object.assign({ gecis: 0, isin: true, feza: fs, yavru: ys, trex: ts, bas: function () { DV.moduller.oyuncu.isinla(fs.m, fs.d); if (DV.meyve && DV.meyve.bitir) DV.meyve.bitir(ys.x, ys.y, ys.z); sonra(0.7, function () { hemen('bitti3'); }); } }, aile))
    ].slice(S.zAtla || 0), function () { S.son = 1; D.mod = 'son'; D.kontrol = false; S.toplam = D.t - S.basT; DV.olay('yildiz', { sayi: D.meyve.yildiz || 1 }); DV.olay('bitti'); });
  }

  /* ---- hıçkırıklar: giderek güçlenir, her birinin sürprizi başka [m, güç, etki] (sahnelerdekiler ayrıca) ---- */
  var HIK = [[149, 0.42, 'tas', 'zavalli3'], [186, 0.45, 'yaprak', 'hik2'], [370, 0.58, 'yaprak', null, yamacSenlik], [447.5, 0.62, 'yaprak'], [514, 0.64, 'kivilcim', 'kivilcim'], [562, 0.66, 'tas', 'hik3'], [614, 0.68, 'kivilcim'], [679, 0.72, 'yuvar'], [719, 0.76, 'yuvar'], [760, 0.8, 'yaprak'], [790, 0.85, 'kivilcim']];
  function hikAdim(o) { // öğretimde bekler, sözün bitmesini hik() bekler; 14 m geçildiyse vazgeçer
    if (S.hi >= HIK.length || o.m < HIK[S.hi][0]) return; var h = HIK[S.hi];
    if (o.m > h[0] + 14) { S.hi++; return; } if (S.ogret || D.t - (S.hikT || -99) < 5 || S.hikBek || (konusuyor() && S.sozBit - S.saat > 1.2)) return; S.hi++;
    S.hikEk = h[4] || (h[3] ? function () { hemen(h[3]); } : null); hik(h[1], h[2]);
  }
  function yamacSenlik() { // yamaçta neşeli olay: hık → yapraktan balonlar ve renkli taşlar hoplayarak iner → baba kuyruğuyla yaprak yağdırır → Feza güler (kontrol hep çocukta)
    S.yamT = D.t; sonra(0.9, function () { DV.olay('yamacSenlik', { faz: 'in', m: D.oyuncu.m, sure: 7 }); gul('sasirma', 1.4); }); sonra(1.9, function () { hemen('balon3'); });
    sonra(4.3, function () { DV.olay('yamacSenlik', { faz: 'kuyruk', m: D.oyuncu.m }); }); sonra(5.0, function () { gul('kahkaha', 2.2); babaGorunce('yagdir3', 0); });
  }
  function babaGorunce(ad, n) { if (gorunur(D.trex, 1.5)) hemen(ad); else if (n < 9) sonra(0.25, function () { babaGorunce(ad, n + 1); }); } // yalnız baba kadrajdayken; 2,2 sn'de girmezse söylenmez
  function gul(ad, sn) { if (DV.yuz && DV.yuz.iste) DV.yuz.iste(ad, 1, sn); }
  /* su fışkırmadan önce dağ hıçkırır: Feza su ağzına varmadan ~0,6 sn önce (+0,4 fokurdama) → hık → fışş */
  var GZE = Y.engel('gayzer');
  function gayzerHik(o) {
    if (D.an !== 'gayzer' || o.hiz < 1 || o.hal === 'gayzer' || D.t - (S.hikT || -99) < 3 || S.ogret) return;
    for (var i = 0; i < GZE.length; i++) { var u = GZE[i].m - 1.3 - o.m; if (u > 0 && u < o.hiz * 0.65 && Math.abs(GZE[i].d - o.d) < 1.5) { hik(0.46 + 0.02 * i, 'su'); return; } }
  }
  DV.on('gayzer', function (v) {
    if (!D.basladi) return; if (v.faz === 'fokur' && !S.kuyruk && D.t - (S.hikT || -99) > 3.5 && !((S.sozBit || -9) > (S.saat || 0))) hik(0.46 + 0.02 * (v.no || 0), 'su');
    if (v.faz === 'bitti' && v.kim === 'baba' && !S.isl) { S.isl = 1; sonra(0.6, function () { hemen('islandi3'); }); }
    if (v.faz === 'fisk' && v.kim !== 'baba') sonra(1.1, function () { var o = D.oyuncu; if (o.hal === 'gayzer' && o.y - Y.yukseklik(o.x, o.z) > 1.2) { S.ucT = D.t; soz('ucus3'); } }); // yalnız gerçekten havadaysa
  });

  /* ---- yolun sözleri: [metre, anahtar] sırayla, kendi yerinde. DOLGU: 6 sn susulduysa yere ve duruma uygun, tekrar etmeyen söz ---- */
  function dagGor() { return !!DV.yanardag.goz && gorunur(DV.yanardag.goz(gz)); } // yanardağın yüzü kadrajda mı
  var YOLSOZ = [[38, 'bekle3'], [97, 'kutuk3'], [170, 'iz_yol'], [202, 'gayzer'], [414, 'manzara3', 34, function () { return D.eslik ? DV.kamera.on > 0.5 : dagGor(); }], [475, 'kay3'], [498, 'kum_baba', 14], [545, 'kivril3'], [606, 'sesi3'], [616, 'kor', 9], [773, 'dag_buyuk', 26, dagGor], [806, 'yanina3']], gz = new THREE.Vector3();
  var DOLGU = [[56, 200, 'agir3'], [60, 200, 'egrelti_boy'], [90, 290, 'ot_yer', function () { return !soylendi.yaprak_at; }], [204, 290, 'havuz3'], [214, 290, 'ucus3', function () { return D.t - (S.ucT || -99) < 4; }], [284, 304, 'ileride3'], [324, 360, 'yardim3'], [440, 600, 'hik4'],
    [672, 790, 'tutun3'], [690, 790, 'sirt3'], [720, 800, 'gunbatimi3'], [700, 800, 'oyun3'],
    [100, 300, 'iz_yol'], [0, 628, 'parmak', function () { var m = D.oyuncu.m; return (!S.yavasT || D.t - S.yavasT > 11) && (S.minik || m < 13) && (S.plaka || m < 44 || m > 48); }]]; // en sona kalan ikisi ağırdan alan çocuk için
  function yolSoz(o) {
    var yg = S.bn && !S.yuvS && DV.dunya3 && DV.dunya3.yiginlar; if (yg && yg[0].hal === 'gel') { S.yuvS = 1; hemen('taslar3'); }
    var i, s; if (S.ys === undefined) { S.ys = 0; while (S.ys < YOLSOZ.length && YOLSOZ[S.ys][0] < (S.basM || 0)) S.ys++; }
    if (S.ys < YOLSOZ.length && o.m >= YOLSOZ[S.ys][0]) { s = YOLSOZ[S.ys]; if (o.m > s[0] + (s[2] || 24)) { S.ys++; return; } if (!S.ogret && !S.hikBek && sozAra(false) <= S.saat && (!s[3] || s[3]())) { S.ys++; hemen(s[1]); } return; }
    if (S.ogret || S.hikBek || konusuyor() || sessiz() < 6 || D.t - (S.yamT || -99) < 7) return;
    if (sessiz() < 9 && S.ys < YOLSOZ.length && YOLSOZ[S.ys][0] - o.m < Math.max(o.hiz, 1) * 3.6) return; // yerinde söylenecek söz az sonra geliyor
    if (sessiz() < 9 && S.hi < HIK.length && HIK[S.hi][0] > o.m && HIK[S.hi][0] - o.m < Math.max(o.hiz, 1) * 2.4) return; // hık geliyor
    for (i = 0; i < DOLGU.length; i++) { s = DOLGU[i]; if (o.m >= s[0] && o.m < s[1] && (s[2] === 'parmak' || !soylendi[s[2]]) && (!s[3] || s[3]()) && soz(s[2], s[2] === 'parmak' ? 5 : 1)) { if (s[2] === 'parmak') S.yavasT = D.t; return; } }
  }

  /* ---- ÇAĞRI: çocuk uzun süre ileri gitmiyorsa (geri geri dolaşıyorsa) nazikçe çağrılır; Feza hiç itilmez, geri yürümek serbesttir. S.cg = "ilerlemeden geçen süre" sayacı:
     her saniye artar, her YENİ metre düşürür; olağan oynayışta hep sıfıra yakın kalır. Söz: var olan kayıtlar, 9 sn susulduysa, sırayla değişerek (biri en çok 4 kez; ancak hepsi bittiyse bir tur daha).
     İşaret (yıldız izi parlar, uzaktan minik seslenir, kamera arkadaysa arada balon) en az 24 sn arayla. Bu sözler sahne sözlerinin sayısını harcamaz. ---- */
  var CAGRI = [['iz_yol', 21, 440, function () { return soylendi.iz3; }], ['hadi', 0, 620], ['bekle3', 38, 300, function () { return soylendi.bekle3; }], ['parmak', 0, 620], ['yardim3', 323, 620, function () { return soylendi.bulunca3; }], ['acikti', 90, 620], ['kos', 60, 300, function () { return D.mod === 'kovalamaca' && !D.eslik; }]];
  function cagriAdim(dt, o) {
    var ara = D.t - (S.cgSon === undefined ? -9 : S.cgSon), yeni = Math.max(0, o.m - (S.cgM || 0)); S.cgSon = D.t; S.cgM = Math.max(S.cgM || 0, o.m);
    if (ara > 0.2 || yeni > 2) yeni = 0; // sahnenin ya da kurtarmanın götürdüğü yol çocuğun ilerlemesi sayılmaz
    if (!D.kontrol || S.ogret || S.bn || !/^(kesif|kovalamaca)$/.test(D.mod)) return;
    S.cg = Math.max(0, Math.min(14, (S.cg || 0) + dt * (o.hiz > 0.25 ? 1 : 0.5) - yeni * 0.35));
    if (S.cg < 5 || S.kopru || S.hikBek || konusuyor() || sessiz() < 8.5 || o.hal === 'gayzer') return;
    var i, e, n, en = null, N = S.cgN || (S.cgN = {});
    for (i = 0; i < CAGRI.length; i++) { e = CAGRI[i]; n = N[e[0]] || 0; if (o.m < e[1] || o.m > e[2] || n > (S.cgCok || 3) || e[0] === S.cgAd || e[0] === S.sozSon || (e[3] && !e[3]())) continue; if (!en || n < (N[en[0]] || 0)) en = e; }
    if (!en) { if (S.saat - (S.sozBit || 0) > 10) S.cgCok = (S.cgCok || 3) + 1; return; } // hepsi söylendiyse bir tur daha: uzun sessizlik kalmasın
    n = soylendi[en[0]]; soylendi[en[0]] = 0; hemen(en[0]); soylendi[en[0]] = n; N[en[0]] = (N[en[0]] || 0) + 1; S.cgAd = en[0];
    if (D.t - (S.cgT === undefined ? -99 : S.cgT) < 24) return; S.cgT = D.t; S.cgS = (S.cgS || 0) + 1;
    var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: p.x, y: p.y, z: p.z });
    if (!S.kopru) DV.olay('yavruSes', { tur: 'mee', uzak: true }); if (S.cgS % 2 && !(DV.kamera && DV.kamera.on > 0.3)) DV.olay('amacGoster', { sure: 2.6, kim: 'yavru' });
  }

  /* ---- başlangıç / atlama ---- */
  var BASLA = { sabah: [9, 0, -60], egrelti3: [60, 0, 46], gayzer: [203, 0, 190], davul: [300, 0, 288], yamac3: [360, 0, 347], karakum: [451, 0, 439], kor: [606, 0, 592], sirt: [650, 0, 650], zirve3: [828, 0, 820] };
  var SIRA = Object.keys(BASLA);
  function babaKopru() { S.kopru = 1; S.korT = D.t; DV.olay('sahneIstek', { ad: 'kopru', cekim: null, hemen: true, sure: 1 }); }
  var TAKMA = { plaka: { an: 'sabah', yer: [44, 0, -60] }, kokla: { an: 'egrelti3', yer: [128, 2.5, 114] }, bakisma: { an: 'kor', yer: [K0, -1.9, 619], f: function () { kopruSahnesi(2); } }, kopru: { an: 'kor', yer: [K0 - 1, -2.1, 619], f: function () { kopruSahnesi(4); } },
    kucak: { an: 'kor', yer: [K1 + 0.2, -0.6, 634], f: function () { babaKopru(); kavusmaSahnesi(); } }, kavusma: { an: 'kor', yer: [K1 + 0.2, -1.2, 634], kucakta: true, f: function () { babaKopru(); kavusmaSahnesi(1); } },
    yavru_birak: { an: 'kor', yer: [K1 + 0.2, -1.2, 634], kucakta: true, f: function () { babaKopru(); kavusmaSahnesi(1); } },
    binek: { an: 'sirt' }, tikac: { an: 'zirve3' }, patlama: { an: 'zirve3', yer: [ZP, -0.8, 826], atla: 3 }, aileler: { an: 'zirve3', atla: 5 }, bitis: { an: 'zirve3', atla: 6 } };
  function durumKur(id, bas, kucakta) {
    var b = bas || BASLA[id], o = D.oyuncu, r = D.trex, n = SIRA.indexOf(id), p = yer(b[0], b[1]), q = yer(b[2], 0), gecmis = b[0] > K1 + 1;
    ogretBitir(); hizla(false); soylendi = {}; D.kor = gecmis ? 'gecti' : 'kapali'; D.eslik = n > 3; D.davul.acik = false; D.davul.faz = 'bitti'; D.davul.hedef = -1;
    S = DV.senaryo.S = { sabah: n > 0 || b[0] > 10, minik: b[0] > 20, basM: b[0], plaka: n > 0, kok: b[0] > 140, kok3: b[0] > 440, y2: n > 2, davul: n > 3, atla: n > 5, kopru: gecmis, kopT: D.t, kav: n > 6, hi: 0, ders: n > 3 ? 1 : 0,
      dur: 0, sozT: D.t - 9, enM: b[0], enT: D.t, durM: b[0], durT: D.t, basT: D.t, anlar: {}, bekle: [] };
    while (S.hi < HIK.length && HIK[S.hi][0] < b[0]) S.hi++;
    DV.senaryo.istek = null;
    o.m = p.m; o.d = p.d; o.x = p.x; o.y = p.y; o.z = p.z; o.yon = Y.yon(p.m); o.hiz = 0; o.kucakta = !!kucakta;
    r.m = q.m; r.d = 0; r.x = q.x; r.z = q.z; r.mesafe = o.m - r.m;
    anaGec(id); D.kontrol = true;
    DV.olay('isinla', { an: id, m: o.m, d: o.d, kucakta: !!kucakta, trexM: r.m });
  }
  function anaGec(id) { D.an = id; D.mod = anMod(id); D.anT = 0; S.anlar[id] = D.t - S.basT; DV.olay('an', { id: id }); }
  function basla(id) {
    var t = TAKMA[id]; if (t) id = t.an;
    id = BASLA[id] ? id : 'sabah'; D.basladi = true; D.binekFaz = D.binekAd = null; durumKur(id, t && t.yer, t && t.kucakta); kamera(null, 0);
    if (t && t.f) return t.f();
    if (id === 'sabah' && !t) sabahSahnesi();
    else if (id === 'sirt') bin('baba', true);
    else if (id === 'zirve3') { S.zAtla = t && t.atla || 0; zirveSahnesi(); }
  }
  function basliga() { DV.olay('sifirla'); durumKur('sabah'); D.basladi = false; D.binekFaz = D.binekAd = null; D.an = D.mod = 'baslik'; D.kontrol = false; D.anT = 0; DV.olay('an', { id: 'baslik' }); kamera('baslik', 0); }
  DV.on('basla', function (v) { if (!D.basladi) basla(v && v.an); });
  DV.on('yeniden', function () { DV.olay('sifirla'); basla(); });
  DV.on('baslikaDon', basliga);
  DV.on('yakalandi', kap);
  DV.on('kalkti', function () { if (S.istek && S.istek.ad === 'kap') S.bitti = true; });
  DV.on('gayzer', function (v) { if (v.faz === 'fisk' && v.kim !== 'baba' && v.no >= 3 && !S.y2) { S.y2 = 1; sonra(0.7, function () { DV.olay('tasVer', { no: 2 }); }); } });

  /* ---- ipucu: duraklarsa sessiz işaret, sonra söz ---- */
  function ipucu(dt) {
    var o = D.oyuncu;
    if (!(D.kontrol && D.mod === 'kesif' && o.hiz < 0.25)) { S.dur = 0; S.ip = 0; return; }
    S.dur += dt;
    if (S.dur > 5 && !S.ip) { S.ip = 1; var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 1, x: p.x, y: p.y, z: p.z }); }
    if (S.dur > 9 && S.ip === 1) { S.ip = 2; var r = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: r.x, y: r.y, z: r.z }); if (D.kor !== 'kopru') soz('parmak', 3); }
    if (S.dur > 24) { S.dur = 4; S.ip = 0; }
  }
  function kurtar() { // koşarken 6 sn (dururken 13 sn) ilerleme yoksa 11 m kendi yürür (ışınlanma görünmez); o da olmadıysa yolun ortasına alınır
    var o = D.oyuncu, kos = o.hiz > 0.3 || D.mod === 'kovalamaca' || D.mod === 'kayma';
    if (o.hal === 'gayzer') S.durT = D.t; // havadayken sayılmaz
    if (o.m > S.durM + 1.5) { S.durM = S.enM = o.m; S.durT = D.t; S.yurT = 0; return; }
    if (D.t - S.durT < (kos ? 6 : 13)) return; S.durT = D.t;
    if (D.mod !== 'kayma' && !S.yurT) { S.yurT = 1; S.yuru = (S.yuru || 0) + 1; var h = o.m + 11; return oynat([{ ad: 'yuru', sakin: true, sure: 3.6, enAz: 1, feza: yer(h, 0, h + 10, 0), bitis: function () { return D.oyuncu.m > h - 1.5; } }], birak(0)); }
    S.yurT = 0; S.kurtarma = (S.kurtarma || 0) + 1; S.durM = Math.max(S.durM, o.m) + 2.5; var p = yer(S.durM, 0);
    o.m = p.m; o.d = 0; o.x = p.x; o.y = p.y; o.z = p.z; DV.olay('isinla', { an: D.an, m: p.m, d: 0, kucakta: false, kurtarma: true });
  }

  /* ---- yaprak demeti öğretimi: demet eldeyken Stegosaurus yaklaşınca zaman yavaşlar (en çok 6 gerçek sn), "Yaprakları at!" ---- */
  function ogretBasla() {
    var O = S.ogret; O.acik = true; O.t = 0; O.eski = DV.ayar.hiz; DV.ayar.hiz = O.eski * 0.35; DV.olay('ogretAt', { basla: true });
    hemen(soylendi.yaprak_at || soylendi.ot_yer ? 'at_yaprak' : 'yaprak_at', 3);
  }
  function ogretBitir() {
    var O = S && S.ogret; if (!O) return;
    if (O.acik) { DV.ayar.hiz = O.eski; DV.olay('ogretAt', { basla: false }); }
    if (S.sozler) S.sozler = S.sozler.filter(function (q) { return q !== 'yaprak_at' && q !== 'at_yaprak'; });
    S.ogret = null;
  }
  function ogretAdim(dt) {
    var O = S.ogret; if (!O) return; O.t += dt / (DV.ayar.hiz || 1);
    if (!O.acik) { if (konusuyor() || S.hikBek) return; if (D.meyve.atilabilir && O.t > 1 && (D.trex.ara < 6 || O.t > 2.5)) ogretBasla(); else if (O.t > 12) S.ogret = null; return; }
    if (DV.ayar.oto && O.t > 3) return DV.olay('atIstek', {});
    if (O.t > (hicDok() ? 4.5 : 6)) { O.t = 7; DV.olay('atIstek', { kendi: true }); ogretBitir(); }
  }
  DV.on('meyveAl', function () { if (!D.basladi) return; if (!S.yapSoz) { S.yapSoz = 1; soz('yaprak_al'); } if (D.mod === 'kovalamaca' && D.an === 'egrelti3' && !S.ogret && S.ders < 2) S.ogret = { acik: false, t: 0 }; });
  DV.on('meyveAt', function () { S.atT = D.t; if (!S.ogret) return; var kendi = S.ogret.acik && S.ogret.t > 6; ogretBitir(); S.ders = kendi ? S.ders + 1 : 2; });
  DV.on('atIstek', function (v) { if (v.kendi && S.ogret && S.ogret.acik) S.ogret.t = 7; });
  DV.on('meyveYer', function () { if (D.basladi && !S.kuyruk && !soylendi.yaprak_yedi) sonra(0.6, function () { soz('yaprak_yedi'); }); });
  DV.on('tasAl', function (v) { if (D.basladi && !S.zirve && !S.kuyruk && !S.ogret && (v.no === 1 || v.no === 4 || v.no === 6)) sonra(0.8, function () { soz('ovgu', 3); }); });

  DV.on('yavruSes', function (v) { if (v.tur === 'kac' && D.basladi && !S.kuyruk && !S.ogret && D.oyuncu.m > 60 && D.oyuncu.m < 420) sonra(0.4, function () { if (gorunur(D.yavru, 0.4)) soz('orada3'); }); });
  DV.on('yikil', function () { if (D.basladi && !S.yikS) { S.yikS = 1; sonra(0.7, function () { hemen('dagitti3'); }); } });

  function anKontrol(o) {
    var a = Y.anM(o.m), i = Y.ANLAR.indexOf(a), j = Y.ANLAR.indexOf(Y.an(D.an));
    if (i > j) { var md = D.mod; anaGec(a.id); if (S.kuyruk || S.bn) D.mod = md; }
  }

  DV.senaryo = { S: S, basla: basla, yer: yer, istek: null, YF: ZF, YT: ZT, KOR_DUR: K0, HIK: HIK, gozNoktasi: function () { return yer(YM, YD); } };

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
        var tamam = a.dokun ? dokunAdim(a, dt) || S.adimT > a.sure : S.adimT >= a.sure || (S.adimT >= a.enAz && (S.bitti || (a.bitis && a.bitis())));
        if (tamam && (a.akici || !konusuyor() || S.adimT > a.sure + 5)) sonraki(); // sahne, kendi sözünü bitirir
        return;
      }
      if (S.bn) { binekAdim(dt, o); if (S.bn && S.bn.faz === 'ust') { anKontrol(o); hikAdim(o); yolSoz(o); } return; }
      if (S.dv) { S.enT = S.durT = D.t; return davulAdim(dt, o); }
      anKontrol(o); ipucu(dt); kurtar(); if (S.kuyruk) return; ogretAdim(dt); gayzerHik(o); hikAdim(o);
      yolSoz(o); cagriAdim(dt, o);
      if (!S.minik && o.m > 16) return yavruSahnesi();
      if (!S.plaka && o.m > 48) return plakaSahnesi();
      if (!S.kok && !S.ogret && !konusuyor() && o.m > 129 && D.trex.hal === 'kovala') { if (o.m > 190) S.kok = 1; else if (o.m < 150 || o.m > 174) return koklaSahnesi(); } // izlerin olduğu iki aralık
      if (!S.kok3 && o.m > 427 && !S.ogret) { S.kok3 = 1; if (o.m < 440) { koklaYolda(); sonra(1.4, function () { babaGorunce('uzgun3', 0); }); } }
      var t = DV.meyve && DV.meyve.siradaki && DV.meyve.siradaki(); if (t && t.no === 0 && o.m > t.m - 12) soz('tas');
      if (D.mod === 'kovalamaca' && D.trex.hal === 'kovala' && D.trex.ara < 3 && !S.ogret && !D.eslik && D.t - (S.yakT || -99) > 25 && sessiz() > 3 && soz('yaklasti', 2)) S.yakT = D.t;
      if (!S.y2 && o.m > 264) { S.y2 = 1; DV.olay('tasVer', { no: 2 }); }
      if (!S.davul && o.m > 306) return davulSahnesi();
      if (!S.atla && o.m > 453) return kumAtla();
      if (!S.kopru && o.m > K0 - 3.4) return kopruSahnesi();
      if (S.kopru && !S.kav) { if (o.m > K1 || S.kucT) return kucakBekle(dt); if (!S.kopP && D.t - S.kopT > 3.2) { if (o.m < 631 && soz('gec3', 2)) S.kopP = 1; } if (!S.gecti && (D.t - S.kopT > 9 || (D.t - S.kopT > (hicDok() ? 3 : 5) && o.hiz < 0.2))) return gecir(); }
      if (S.kav && !S.zirve && o.m > 822) return zirveSahnesi();
    }
  });
})();
