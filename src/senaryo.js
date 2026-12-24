/* Senaryo: oyunun akışı. Sahibi: oyun ajanı.
   3. TUR (SPEC3): yayar binekIstek{ad:'uzunboyun'|'ucboynuz', faz:'bekle'|'bin'|'yuksel'|'ust'|'in'|'bitti'} (durum.binekFaz/binekAd; dinler binekFazBitti{ad,faz}),
     susTik{no:1..3} / susBitti (kütükte yavruyu sustur; 3.'de minik hapşırık), dinler bulutPof{no} (dostlar),
     tasVer{no:3|4}, kukreTik{no:1..4, kim:'yavru'|'feza'|'anne'|'hepsi'}, izBas{no,x,y,z} (dev ize basıldı), binekHedef{yon:-1|1} (boyunu ne yana uzatınca yıldız).
     Dinler heykel{faz,tur} ve heykelGidik (yazar trex.js; durum.heykel). Takma adlar: &an=heykel | uzunboyun | ucboynuz | yuva.
   ÖTEKİ MODÜLLERE SÖZLEŞME
   - durum.kontrol=false iken Feza parmağı dinlemez. Sahne isteğinde `feza:{m,d,x,z,bakX,bakZ}` varsa oraya kendi yürür, varınca (bakX,bakZ)'ye döner.
     Aynı biçimde `trex:{...}` ve `yavru:{...}` o oyuncunun DURACAĞI yerdir (trex: kök noktası; burun yaklaşık 5 m önde).
   - DV.olay('sahneIstek', {ad, sure, feza, trex, yavru, nokta}); o anki istek DV.senaryo.istek'te de durur. İşi yapan `sahneBitti{ad}` yollar;
     yollamazsa `sure` dolunca oyun kendiliğinden ilerler (hiç takılmaz).
       yumurta_catla  yavru: titre → çatla → çık → Feza'ya bak (3.8 sn)        kucakla  oyuncu 'uzan', yavru 0.9 sn'de kucağa; durum.oyuncu.kucakta=true (2.4 sn)
       halka          Feza durup birikintiye bakar; uzak adımlar (3 sn)         trex_cikis  trex soldan (m82 d-20) yola çıkar, kükrer; Feza durup ona bakar
       kutuk_goz      trex: gözü deliğe getirir; Feza nefesini tutar (3)        hapsirik  trex ister; Feza yuvarlanır; `kalkti` ile biter
       atlama         Feza kaydırağa atlar, durmaz; trex tepede kalır (1.7)     egrelti_gecis  Feza kütükten çıkar, tarlaya bakar (2.5)
       yuva_varis     Feza durup geri döner, trex nefes nefese yaklaşır (3.6)   yuva_gerilim  bakışma (2.2)
       yuva_kavusma   yavru kucaktan inip trex'e koşar, trex başını yere eğer, burun buruna (5)
       yuva_oksa      trex Feza'ya bakıp eğilir, Feza burnunu okşar (4.6)       yuva_son  gün batımı, hepsi birlikte sakin bekler (bitiş düğmeleri)
       arkadan_ses / arkaya_bak  arkadan hapşırık duyulur, Feza döner, kamera da arkaya döner (T. rex hep ARKADAN gelir; ileride hiç görünmez)
   - Amaç: DV.olay('amacGoster', {sure}) (arayüz: yuva + gökkuşağı düşünce balonu). Sonda DV.olay('yildiz',{sayi}) sonra 'bitti'.
   - Kovalamacada ~8 sn'de bir DV.olay('trexOlay', {tur:'yankos'|'kelebek'|'onde'|'takil', m}) (yalnız trex.hal 'kovala' iken; uygulayan trex).
     'onde'de Feza bacakların arasından geçerken DV.olay('bacakArasi',{basla}) (yollayan trex).
   - DV.olay('isinla', {an,m,d,kucakta,trexM,kurtarma}): bölüm atlama / yeniden başlama / kurtarma; modüller iç durumlarını bu yere kurar. 'sifirla': her şey en başa.
   - trexAdim{uzak:true}: T. rex görünmeden önceki uzak gümbürtü (birikinti halkası, yaprak titremesi).
   - ipucu{seviye:1|2, x,y,z}: çocuk durakladı; 1 = ayak izi parlasın/yavru göstersin, 2 = ses de geldi.
   - Dokunmalı anlar (SPEC2 §6b): adımda `dokun:{tur:'yumurta'|'besle'|'oksa', sayi, enCok, bekle}`. Yayar: dokunIste{tur,x,y,z}, dokunBitti{tur},
     yumurtaTik{no}, ogretAt{basla} (arayüz: düğme büyür + el), besle{kime,tur,x,y,z,hx,hy,hz,sure}, oksama{oran}. Yeni dokunuş ya da 0.8 sn basılı tutma = 1 dokunuş; oto kendisi dokunur.
   - Girişler: 'basla', 'yeniden', 'baslikaDon'. */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum;
  var S = { dur: 0, sozT: -9, enM: 6, enT: 0, basT: 0 }, dokundu = 0, soylendi = {};
  function yer(m, d, bm, bd) { var x = Y.egri(m) + d, z = -m, o = { m: m, d: d, x: x, z: z, y: Y.yukseklik(x, z) }; if (bm !== undefined) { o.bakX = Y.egri(bm) + bd; o.bakZ = -bm; } return o; }
  /* Sözler üst üste binmez (ses.js yeni sözde eskisini keser): saat GERÇEK saniye (yavaş çekimde de ses aynı hızda), süreler sureler.js'ten.
     Olağan sözden önce 1,5 sn nefes; S.acil = hemen (yalnız önceki sözün bitmesi beklenir). Sahne sözleri (S.acil ya da SAHNE_SOZ) ASLA atılmaz, sahne onları bekler;
     yalnız anlık tepkiler (övgü, "Kemiği at!") 4 sn'den fazla beklerse atılır. Seçmeli sözler (dolgu) yalnız sessizken söylenir. durum.konusma = anlatıcı konuşuyor. */
  var SAHNE_SOZ = {}; 'yumurta dokun_yumurta merhaba yuvaya acikti izler iz dinle kutuk kaydir burnunu kukre gokkusagi bitti kos bulut'.split(' ').forEach(function (a) { SAHNE_SOZ[a] = 1; });
  function sozSure(ad) { var T = window.SES_SURE || {}; return T[ad] || T[ad + '3'] || 2.4; }
  function soz(ad, enCok, secmeli) {
    var acil = S.acil; S.acil = false;
    if ((soylendi[ad] || 0) >= Math.min(3, enCok || 1)) return false; // hiçbir söz oyunda 3'ten çok yinelenmez
    var su = S.saat || 0, bas = Math.max(su, (S.sozBit === undefined ? -9 : S.sozBit) + (acil ? 0.2 : 1.5)), bekle = bas - su;
    if ((bekle > 4 && !acil && !SAHNE_SOZ[ad]) || (secmeli && !acil && bekle > 0)) return false;
    soylendi[ad] = (soylendi[ad] || 0) + 1; S.sozBit = bas + sozSure(ad); S.sozT = D.t + bekle;
    if (bekle > 0) (S.sozler || (S.sozler = [])).push([bas, ad]); else soyle(ad);
    return true;
  }
  function soyle(ad) { S.konusBit = (S.saat || 0) + sozSure(ad); S.sozSon = ad; DV.olay('soz', { ad: ad }); }
  function sozAdim(dt) {
    S.saat = (S.saat || 0) + dt / (DV.ayar.hiz || 1);
    while (S.sozler && S.sozler.length && S.sozler[0][0] <= S.saat) soyle(S.sozler.shift()[1]);
    D.konusma = S.saat < (S.konusBit || 0);
  }
  function hemen(ad, enCok) { S.acil = true; return soz(ad, enCok); }

  /* ---- DOLGU: oynarken uzun sessizlik kalmasın. [söz, m0, m1, en az sessizlik (sn), yakındaki olayı umursama, yalnız T. rex ekrandayken]; sahneye 3 sn'den az kaldıysa susar ---- */
  var DOLGU = [['kutuk_zipla', 181, 189, 1.6, 1], ['trex_iki', 198, 300, 5, 0, 1], ['trex_kol', 215, 312, 6, 0, 1], ['trex_koku', 240, 316, 6], ['selale', 576, 604, 0.4, 1], ['kay2', 602, 638, 4], ['uc_bilgi', 670, 700, 2.5], ['uc_yaprak', 690, 728, 5], ['yuva_yakin', 731, 742, 1.6, 1]];
  var GENEL = ['trex_koku', 'trex_kol', 'trex_iki', 'hadi'], OLAY_M = [15, 23.4, 48.3, 63, 66, 89.9, 147, 331, 352, 367.6, 511, 573.2, 658.5, 748, 757];
  function yakinOlay(o) { var u = Math.max(4, o.hiz * 3.2); for (var i = 0; i < OLAY_M.length; i++) if (OLAY_M[i] > o.m - 1.5 && OLAY_M[i] < o.m + u) return true; return false; }
  function dolgu(o) {
    if (!D.kontrol || S.ogret || S.kuyruk || S.saat === undefined || (S.sozler && S.sozler.length)) return;
    var sus = S.saat - (S.sozBit || 0), i, e; if (sus < 0.4) return; if (D.an === 'kacis1' && S.ritT > 6 && D.trex.hal === 'kovala' && sus < 6.5) return; /* birazdan küçük bir olay var, onun sözü söylensin */ var yakin = yakinOlay(o);
    for (i = 0; i < DOLGU.length; i++) { e = DOLGU[i]; if (o.m >= e[1] && o.m <= e[2] && sus >= e[3] && (!yakin || e[4]) && !soylendi[e[0]] && (!e[5] || trexKadrajda())) return soz(e[0], 1, true); }
    if (yakin || sus < 8 || o.m > 742) return;
    if (D.an === 'yumurta' || D.an === 'isaret') return soz('hadi', 3, true); // T. rex daha görünmedi: ondan söz edilmez
    for (i = 0; i < GENEL.length; i++) if (soz(GENEL[i], GENEL[i] === 'hadi' ? 3 : 1, true)) return;
  }
  /* ---- ÇAĞRI: çocuk uzun süre ileri gitmiyorsa (geri geri dolaşıyorsa) nazikçe çağrılır; Feza hiç itilmez, geri yürümek serbesttir. S.cg = "ilerlemeden geçen süre" sayacı:
     her saniye artar, her YENİ metre düşürür; olağan oynayışta hep sıfıra yakın kalır. Söz: var olan kayıtlar, 9 sn susulduysa, sırayla değişerek (biri en çok 4 kez; ancak hepsi bittiyse bir tur daha).
     İşaret (yıldız izi parlar, yavru kucaktan ileriyi gösterir, kamera arkadaysa arada yuva balonu) en az 24 sn arayla. Bu sözler sahne sözlerinin sayısını harcamaz. ---- */
  var CAGRI = [['yuvaya', 26, 735, function () { return soylendi.yuvaya; }], ['hadi', 0, 735], ['parmak', 0, 735], ['acikti', 26, 735, function () { return soylendi.acikti; }], ['yuva_yakin', 742, 757, function () { return soylendi.yuva_yakin; }], ['iz', 44, 66, function () { return soylendi.iz; }], ['izler', 48, 66, function () { return soylendi.izler; }], ['dinle', 66, 88, function () { return soylendi.dinle; }], ['kos', 95, 735, function () { return D.mod === 'kovalamaca'; }]];
  function cagriAdim(dt, o) {
    var ara = D.t - (S.cgSon === undefined ? -9 : S.cgSon), yeni = Math.max(0, o.m - (S.cgM || 0)); S.cgSon = D.t; S.cgM = Math.max(S.cgM || 0, o.m);
    if (ara > 0.2 || yeni > 2) yeni = 0; // sahnenin ya da kurtarmanın götürdüğü yol çocuğun ilerlemesi sayılmaz
    if (!D.kontrol || S.ogret || S.bn || !/^(kesif|kovalamaca)$/.test(D.mod)) return;
    S.cg = Math.max(0, Math.min(14, (S.cg || 0) + dt * (o.hiz > 0.25 ? 1 : 0.5) - yeni * 0.35));
    if (S.cg < 7 || S.saat - (S.sozBit || 0) < 9 || (S.sozler && S.sozler.length) || (S.cg < 11 && yakinOlay(o))) return;
    var i, e, n, en = null, N = S.cgN || (S.cgN = {});
    for (i = 0; i < CAGRI.length; i++) { e = CAGRI[i]; n = N[e[0]] || 0; if (o.m < e[1] || o.m > e[2] || n > (S.cgCok || 3) || e[0] === S.cgAd || e[0] === S.sozSon || (e[3] && !e[3]())) continue; if (!en || n < (N[en[0]] || 0)) en = e; }
    if (!en) { if (S.saat - (S.sozBit || 0) > 10) S.cgCok = (S.cgCok || 3) + 1; return; } // hepsi söylendiyse bir tur daha: uzun sessizlik kalmasın
    n = soylendi[en[0]]; soylendi[en[0]] = 0; hemen(en[0]); soylendi[en[0]] = n; N[en[0]] = (N[en[0]] || 0) + 1; S.cgAd = en[0];
    if (D.t - (S.cgT === undefined ? -99 : S.cgT) < 24) return; S.cgT = D.t; S.cgS = (S.cgS || 0) + 1;
    var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: p.x, y: p.y, z: p.z });
    if (o.kucakta) { DV.olay('yavruSes', { tur: 'isaret' }); if (S.cgS % 2 && !(DV.kamera && DV.kamera.on > 0.3)) DV.olay('amacGoster', { sure: 2.6 }); }
  }

  function kamera(ad, gecis) { if (DV.kamera) DV.kamera.cekim(ad, gecis); }
  function sonra(sn, f) { S.bekle.push([sn, f]); }
  /* söz, anlattığı şey ekrandayken söylensin: v (x,y,z) kadraja girince f; en çok enCok sn bekler, girmezse yoksa() */
  var kv = new THREE.Vector3();
  function kadrajda(x, y, z, uz) { var k = DV.ctx && DV.ctx.kamera; if (!k) return false; kv.set(x, y, z); if (uz && kv.distanceTo(k.position) > uz) return false; kv.project(k); return kv.z < 1 && Math.abs(kv.x) < 0.88 && kv.y < 0.86 && kv.y > -0.9; }
  function trexKadrajda() { var r = D.trex; return r.hal !== 'yok' && kadrajda(r.x, r.y + 2.2, r.z, 38); }
  function kadrajBekle(varMi_, enCok, f, yoksa) { var t = 0; (function dene() { if (varMi_()) f(); else if ((t += 0.12) >= enCok) { if (yoksa) yoksa(); } else sonra(0.12, dene); })(); }
  var uM = new THREE.Matrix4();
  function ucanKadrajda(genis) {
    var u = DV.ctx && DV.ctx.sahne && DV.ctx.sahne.getObjectByName('at_ptero'); if (!u || !u.visible) return false;
    for (var i = 0; i < 3; i++) { u.getMatrixAt(i, uM); kv.setFromMatrixPosition(uM); if (kadrajda(kv.x, kv.y, kv.z, 75) && Math.abs(kv.x) < (genis === true ? 0.85 : 0.7) && kv.y < (genis === true ? 0.75 : 0.62) && kv.y > (genis === true ? 0 : 0.2)) return true; }
    return false;
  }
  function kayitli(ad) { return !!(window.SES_SURE || {})[ad]; } // kaydı henüz yoksa söyletme

  /* ---- dokunmalı anlar (yalnız oyun alanına basış sayılır, düğmeler değil) ---- */
  var P = { tik: [], basili: null, tut: 0, gez: 0 };
  window.addEventListener('pointerdown', function (e) { if (e.target && e.target.id !== 'tuval') return; P.tik.push({ x: e.clientX, y: e.clientY }); P.basili = { id: e.pointerId, x: e.clientX, y: e.clientY }; P.tut = 0; });
  window.addEventListener('pointermove', function (e) { var b = P.basili; if (b && b.id === e.pointerId) { P.gez += Math.hypot(e.clientX - b.x, e.clientY - b.y); b.x = e.clientX; b.y = e.clientY; } });
  ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (P.basili && P.basili.id === e.pointerId) P.basili = null; }); });
  var iz = new THREE.Vector3(), agiz = new THREE.Vector3(), bebek = new THREE.Vector3();
  function agizYeri(v) { if (DV.trex && DV.trex.burun) return DV.trex.burun(v); var r = D.trex; return v.set(r.x, r.y + 2.5, r.z); }
  function bebekYeri(v) { if (DV.yavru && DV.yavru.basYeri) return DV.yavru.basYeri(v); return v.set(D.yavru.x, D.yavru.y + 0.3, D.yavru.z); }
  function hedefYeri(tur, v) { if (tur === 'sus') return bebekYeri(v); if (tur === 'yumurta') { var e = yer(27, 1.5); return v.set(e.x, e.y + 0.5, e.z); } return agizYeri(v); }
  function ekranUzak(v, t) { if (!DV.ctx || !DV.ctx.kamera) return 0; iz.copy(v).project(DV.ctx.kamera); return Math.hypot((iz.x + 1) * innerWidth / 2 - t.x, (1 - iz.y) * innerHeight / 2 - t.y); }
  function dokunAdim(a, dt) { // true: bu dokunmalı an bitti
    var k = a.dokun, K = S.dk;
    if (S.adimT < (k.bekle || 0)) { P.tik.length = 0; return false; }
    if (!K) {
      hizla(false); K = S.dk = { n: 0, t: 0, son: 0, oran: 0, oto: 0.5, bit: 0, yay: 0 }; P.tik.length = 0; P.tut = P.gez = 0;
      var h = hedefYeri(k.tur, agiz); DV.olay('dokunIste', { tur: k.tur, x: h.x, y: h.y, z: h.z });
      if (k.tur === 'sus') { S.acil = true; soz('sus'); K.son = 0.8; }
      if (k.tur === 'kukre') { S.acil = true; K.son = 1.2; } // söz hemen; ilk kükreme sözden sonra
      soz(k.tur === 'yumurta' ? 'dokun_yumurta' : k.tur === 'kukre' ? 'kukre' : k.tur === 'sus' ? 'sus' : 'burnunu');
    }
    K.t += dt;
    if (K.bit) { P.tik.length = 0; return (K.bit -= dt) <= 0; }
    if (!K.n && (k.tur === 'sus' || k.tur === 'kukre') && S.saat < S.sozBit - 0.2) { P.tik.length = 0; return false; } // anlatım bitmeden istenmez
    var t = P.tik.shift() || null, dokundun = !!t;
    if (P.basili && (P.tut += dt) >= 0.8) { P.tut = 0; t = P.basili; dokundun = true; }
    if (DV.ayar.oto && (K.oto -= dt) <= 0) { K.oto = 0.7; dokundun = true; }
    if (k.tur === 'oksa') {
      var art = (P.basili ? dt * 0.3 : 0) + Math.min(P.gez, 60) * 0.0012 + (dokundun ? 0.12 : 0) + (DV.ayar.oto ? dt * 0.25 : 0); P.gez = 0;
      if (art > 0) { K.oran = Math.min(1, K.oran + art); K.son = K.t; }
      if ((K.yay -= dt) <= 0 && K.t - K.son < 0.25) { K.yay = 0.25; agizYeri(agiz); DV.olay('oksama', { oran: K.oran, x: agiz.x, y: agiz.y, z: agiz.z }); }
      if (K.oran >= 1) { K.bit = 1.2; DV.olay('oksama', { oran: 1, x: agiz.x, y: agiz.y, z: agiz.z }); }
    } else if (k.tur === 'kukre') { // her dokunuş bir kükreme; dokunulmazsa 3 sn'de bir kendisi (oyun hiç takılmaz)
      if ((dokundun && K.t - K.son > 0.9) || K.t - K.son > 2.3) {
        K.son = K.t; K.n++; var kim = ['yavru', 'feza', 'anne', 'hepsi'][K.n - 1];
        DV.olay('kukreTik', { no: K.n, kim: kim }); if (kim === 'yavru' || kim === 'hepsi') DV.olay('yavruSes', { tur: 'sevin' });
        if (K.n >= k.sayi) K.bit = 2.2;
      }
    } else if (k.tur === 'sus') { // her dokunuşta yavrunun burnu okşanır; dokunulmazsa 3 sn'de bir kendiliğinden
      if ((dokundun && K.t - K.son > 1) || K.t - K.son > 2.2) {
        K.son = K.t; K.n++; DV.olay('susTik', { no: K.n }); DV.olay('yavruSes', { tur: K.n < k.sayi ? 'civ' : 'hapsir' });
        if (K.n >= k.sayi) { K.bit = 1.8; sonra(0.7, function () { DV.olay('susBitti', {}); S.acil = true; soz('ovgu', 3); }); /* "çok yaşa" yalnız T. rex gerçekten hapşırınca */ }
      }
    } else if (!dokundun && k.tur === 'yumurta' && !K.n && K.t - (K.davet || 1.5) > 2.4) { // dokunulmadıkça yumurta içeriden tıklar: "buradayım"
      K.davet = K.t; if (K.t > 5.2 && !K.yine) { K.yine = 1; soz('dokun_yumurta', 2); } var ey = yer(27, 1.5); DV.olay('yumurtaCatirti', { guc: 0.3, x: ey.x, y: ey.y + 0.3, z: ey.z }); DV.olay('yavruSes', { tur: 'civ' });
    } else if (dokundun && K.t - K.son > 0.22) {
      K.son = K.t; K.n++;
      var e = yer(27, 1.5); DV.olay('yumurtaTik', { no: K.n }); DV.olay('yumurtaCatirti', { guc: 0.4 + K.n * 0.2, x: e.x, y: e.y + 0.3, z: e.z }); DV.olay('yavruSes', { tur: 'civ' });
      if (K.n >= k.sayi) K.bit = 0.35;
    }
    if (!K.bit && K.t >= k.enCok) return true;
    return false;
  }

  /* ---- sahne oynatıcı ---- */
  function oynat(adimlar, son) { ogretBitir(); S.kuyruk = adimlar; S.sonra = son; S.sira = -1; D.kontrol = false; D.mod = 'sahne'; sonraki(); }
  function sonraki() {
    if (S.dk) { DV.olay('dokunBitti', { tur: S.kuyruk[S.sira].dokun.tur }); S.dk = null; }
    S.sira++; S.adimT = 0; S.bitti = false;
    var a = S.kuyruk[S.sira];
    if (!a) { var f = S.sonra; S.kuyruk = null; S.sonra = null; S.istek = DV.senaryo.istek = null; S.dokunma = 0; D.mod = Y.an(D.an).mod; hizla(false); if (f) f(); return; }
    if (a.bas) a.bas();
    if (a.cekim !== undefined) kamera(a.cekim, a.gecis || 0);
    if (a.ad) { S.istek = DV.senaryo.istek = a; if (!a.sessiz) DV.olay('sahneIstek', a); }
  }
  /* çift dokununca sahne hızlanır (tek dokunuş yanlışlıkla olabilir) */
  function hizla(ac) { if (ac === !!S.hizli) return; S.hizli = ac; if (ac) { S.eskiHiz = DV.ayar.hiz; DV.ayar.hiz = S.eskiHiz * 2.2; } else DV.ayar.hiz = S.eskiHiz; }
  DV.on('sahneBitti', function (v) { if (S.istek && S.istek.ad === v.ad) S.bitti = true; });

  /* ---- sahneler ---- */
  function birak(gecis, f) { return function () { D.kontrol = true; S.enT = D.t; kamera(null, gecis); if (f) f(); }; }
  function yumurtaSahnesi() {
    S.y = 1; var f = yer(25.5, 0.5, 27, 1.5);
    oynat([
      { ad: 'yumurta_catla', cekim: 'yumurta_catla', feza: f, dokun: { tur: 'yumurta', sayi: 3, enCok: 9, bekle: 0.6 } },
      { ad: 'yumurta_catla', sessiz: true, sure: 6, enAz: 2.6 }, // çatladı: yavru çıkar, hapşırır (yavru.js)
      { ad: 'kucakla', cekim: 'kucakla', gecis: 1, sure: 3, enAz: 2.2, feza: f, bas: function () { soz('merhaba'); } },
      // amaç baştan belli: kamera ileri döner (gökkuşağı karşıda), düşünce balonunda yuva
      { cekim: null, gecis: 1.1, sure: 3, enAz: 3, bas: function () { D.oyuncu.kucakta = true; soz('yuvaya'); sonra(0.9, function () { DV.olay('amacGoster', { sure: 2.6 }); }); } }
    ], birak(0, function () {
      D.oyuncu.kucakta = true; sonra(0.3, function () { soz('acikti'); var p = yer(40, 0); DV.olay('ipucu', { seviye: 1, x: p.x, y: p.y, z: p.z }); DV.olay('yavruSes', { tur: 'isaret' }); });
    }));
  }
  function halkaSahnesi() {
    S.halka = 1; S.uzakSay = 0;
    oynat([{ ad: 'halka', cekim: 'halka', sure: 3, enAz: 3, feza: yer(67.4, 1.0, 70, 2), bas: function () { S.gumburtu = 0.3; } }],
      birak(0, function () { DV.olay('kukreme', { uzak: true }); sonra(0.9, function () { soz('dinle'); }); }));
  }
  function trexCikis() {
    S.trex = 1;
    oynat([
      // T. rex HEP arkadan gelir: arkadan hapşırık duyulur, Feza dönüp bakar, kamera da onunla birlikte arkaya döner
      { ad: 'arkadan_ses', cekim: null, sure: 1.2, enAz: 1.2, feza: yer(91, 0.2, 100, 0), bas: function () { sonra(0.25, function () { DV.olay('trexSes', { tur: 'hapsir' }); }); } },
      { ad: 'arkaya_bak', cekim: 'geri_don', gecis: 0.35, sure: 2.45, enAz: 2.45, feza: yer(91, 0.2, 82, -0.6) },
      { ad: 'trex_cikis', cekim: 'trex_cikis', sure: 4.7, enAz: 4.3, feza: yer(91, 0.2, 82, -0.6), trex: yer(82, -0.6, 91, 0),
        bas: function () { sonra(0.05, function () { S.acil = true; soz('trex'); }); } } // adını Feza duysun: "Bak, kocaman bir T. rex! Koş Feza!" (ilk görünürken, kükremeden önce)
    ], birak(0.8, function () { anaGec('kacis1'); })); // hemen kovalamaca: kamera önde, parmak basılıysa Feza geriye koşmasın
  }
  function kutukGoz() {
    S.goz = 1;
    // göz delikte; yavrunun burnu kaşınır ("ha… ha…"): 3 okşayışta sakinleşir, minik "hıpşı!"
    // önce göz (3,8 sn), sonra kamera yavruyu gösteren çekime geçer (kamera.js 'kutuk_sus' varsa)
    var susCek = DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.kutuk_sus ? 'kutuk_sus' : undefined;
    oynat([{ ad: 'kutuk_goz', cekim: 'kutuk_goz', sure: 14, enAz: 14, feza: yer(354.1, -0.55, 355, -1.5), nokta: DV.senaryo.gozNoktasi(),
      bas: function () { sonra(2, function () { hemen('goz'); }); sonra(4.3, function () { DV.olay('yavruSes', { tur: 'hapsiracak' }); }); }, dokun: { tur: 'sus', sayi: 3, enCok: 9, bekle: 4.6 } }], birak(0));
    if (susCek) sonra(3.6, function () { kamera(susCek, 0.6); DV.olay('sahneIstek', { ad: 'kutuk_sus', sure: 1, feza: yer(355.48, -0.35, 354.7, 1.05) }); }); // Feza kameraya döner: yüzü ve yavru önde
  }
  /* ---- HEYKEL OYUNU (SPEC3 §B1): oyunu trex.js oynatır; senaryo sözleri söyler, yıldız 3'ü verir, kacis2'ye geçirir. trex hiç olay yollamazsa süreyle biter. ---- */
  function heykelAdim(dt) {
    if (S.heykelOk || D.an !== 'egrelti' || !D.kontrol) return;
    var H = S.hk || (S.hk = { t: 0, olay: 0, faz: '', gidik: false });
    H.t += dt; if (D.heykel && D.heykel.gidik) gidik();
    if (H.bitti || H.t > (H.olay ? 48 : 30)) heykelBitti();
  }
  function gidik() { var H = S.hk; if (H && !H.gidik && !S.heykelOk) { H.gidik = true; S.acil = true; soz('heykel_gidik', 2); } }
  function heykelBitti() {
    S.heykelOk = 1; DV.olay('tasVer', { no: 3 });
    sonra(2.2, function () { if (D.an !== 'egrelti') return; anaGec('kacis2'); S.enT = D.t; S.enM = D.oyuncu.m; S.acil = true; soz('kos', 3); });
  }
  DV.on('heykelGidik', gidik);
  DV.on('heykel', function (v) {
    var H = S.hk || (D.an === 'egrelti' && !S.heykelOk ? (S.hk = { t: 0, olay: 0, faz: '', gidik: false }) : null); if (!H || S.heykelOk) return; H.olay = 1;
    if (v.faz === H.faz) return;
    if (H.faz === 'bak' && !H.gidik) { S.acil = true; soz('heykel_iyi', 1); }
    H.faz = v.faz;
    if (v.faz === 'bak' && v.tur === 3 && kayitli('heykel_minik')) sonra(0.6, function () { if (H.faz === 'bak' && !H.gidik) hemen('heykel_minik'); }); // kucaktaki yavru da donar
    if (v.faz === 'uyari') { H.gidik = false; if (v.tur > 1) { S.acil = true; soz('heykel_kisa', 3); } }
    else if (v.faz === 'yuru' && v.tur > 1) soz('heykel_yuru', 2, true);
    else if (v.faz === 'bitti') H.bitti = true;
  });

  /* ---- DOST DİNOZORLAR (§B2, §B3): fazları dostlar.js uygular; süre dolarsa senaryo kendisi ilerler ---- */
  /* süreler ÜST SINIR: dost/oyuncu 'binekFazBitti' yollayınca faz hemen biter */
  var FAZ = { uzunboyun: [['bin', 7], ['yuksel', 4], ['ust', 19], ['in', 7]], ucboynuz: [['bin', 6], ['ust', 40], ['in', 4]] };
  function binekFaz(ad, faz) { D.binekAd = faz === 'bitti' ? null : ad; D.binekFaz = faz === 'bitti' ? null : faz; DV.olay('binekIstek', { ad: ad, faz: faz }); }
  function cek(ad, gecis) { kamera(DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE[ad] ? ad : null, gecis); }
  /* Feza'nın bakacağı yer (durum.bakNokta; oyuncu.js, trex.js okur): uyuyan yanardağ */
  var BAK = { x: 0, y: 0, z: 0 }, bakV = new THREE.Vector3();
  function bakDag(sn) { var Yd = DV.yanardag; if (!Yd || !Yd.agiz) return; Yd.agiz(bakV); BAK.x = bakV.x; BAK.y = bakV.y; BAK.z = bakV.z; D.bakNokta = BAK; sonra(sn, function () { if (!S.golgeT) D.bakNokta = null; }); }
  function bin(ad) { ogretBitir(); hizla(false); S.bn = { ad: ad, i: -1, t: 0 }; binekSonraki(); }
  function binekSonraki() {
    var B = S.bn, F = FAZ[B.ad][++B.i], o = D.oyuncu; B.t = 0; B.erken = false;
    if (!F) { // bitti
      binekFaz(B.ad, 'bitti'); S.bn = null; D.mod = 'kovalamaca'; D.kontrol = true; cek(null, 1.4);
      if (B.ad === 'uzunboyun' && o.m < 544) { var p = yer(549, 0); DV.moduller.oyuncu.isinla(p.m, p.d); }
      S.enT = D.t; S.enM = o.m; if (B.ad === 'uzunboyun') soz('kos', 3, true);
      return;
    }
    var faz = B.faz = F[0]; B.sure = F[1]; binekFaz(B.ad, faz);
    if (faz === 'ust') {
      D.kontrol = true; S.enT = D.t;
      if (B.ad === 'uzunboyun') { D.mod = 'binek'; cek('uz_ust', 1); S.acil = true; soz('uzun_ust'); B.pof = 0;
        // tepede önce manzara; bulut sözü tepe sözünden ~2 sn sonra
        /* kamera da uyuyan dağa döner (bakNokta); dağ ekrana girince söylenir, sonra bulutlar */
        var ust_ = function () { return S.bn === B && B.faz === 'ust'; }, dagVar = function () { var Yd = DV.yanardag; if (!Yd || !Yd.agiz || !ust_()) return false; Yd.agiz(bakV); return kadrajda(bakV.x, bakV.y - 8, bakV.z); },
          dagSoz = function () { if (ust_()) hemen('yanardag1'); }, bulutSoz = function () { if (!ust_()) return; hemen('bulut'); DV.olay('binekHedef', { yon: 1 }); };
        sonra(0.4, function () { if (ust_()) bakDag(5.2); });
        sonra(sozSure('uzun_ust') + 0.3, function () { kadrajBekle(dagVar, 3, function () { dagSoz(); sonra(sozSure('yanardag1') + 0.7, bulutSoz); }, function () { bulutSoz(); kadrajBekle(dagVar, 9, dagSoz); }); }); }
      else { D.mod = 'kovalamaca'; cek(null, 1.2); }
      return;
    }
    D.kontrol = false; D.mod = 'sahne';
    if (B.ad === 'uzunboyun') {
      cek(faz === 'bin' ? 'uz_bin' : faz === 'yuksel' ? 'uz_yuksel' : 'uz_in', 1);
      if (faz === 'bin') { S.acil = true; soz('uzun_bin'); DV.olay('sahneIstek', { ad: 'uz_bin', sure: 3.5, feza: yer(515.6, 0, 525, 0) }); }
      else if (faz === 'in') DV.olay('sahneIstek', { ad: 'uz_in', sure: 4, feza: yer(550, 0, 560, 0) }); // dost yoksa Feza karşı kıyıda bekler
    } else {
      cek(faz === 'bin' ? 'uc_bin' : 'uc_in', 0.8); S.acil = true;
      if (faz === 'bin') { soz('uc_bin'); DV.olay('sahneIstek', { ad: 'uc_bin', sure: 1.3, feza: yer(660.6, 0, 670, 0) }); } else soz('uc_in');
    }
  }
  function binekAdim(dt, o) {
    var B = S.bn; B.t += dt;
    if (B.faz === 'ust') {
      if (B.ad === 'ucboynuz') { if (o.m >= 748 || B.t > B.sure) binekSonraki(); return; }
      // önce 3 pamuk bulut (bulutPof, dostlar.js), sonra yıldız; bulut olayı gelmezse süreyle
      if (!B.yildiz && (B.pof >= 3 ? B.t > B.pofT + 1.1 : B.t > 15.5)) { B.yildiz = 1; DV.olay('tasVer', { no: 4 }); }
      if (B.pof >= 1 && !B.yildiz && S.saat - S.sozBit > 1.6) soz('uzun_bilgi', 1, true);
      if (soylendi.uzun_bilgi && !soylendi.ucan && S.saat - S.sozBit > 1.2 && ucanKadrajda(true)) soz('ucan', 1, true); // iki yanda süzülenler ekrandayken
    }
    if (B.t >= B.sure || (B.erken && B.t > 0.8 && !(B.ad === 'uzunboyun' && B.faz === 'bin' && S.saat < S.sozBit))) binekSonraki();
  }
  DV.on('binekFazBitti', function (v) { var B = S.bn; if (B && v.ad === B.ad && v.faz === B.faz && B.faz !== 'ust') B.erken = true; });

  DV.on('bulutPof', function () { var B = S.bn; if (B && B.faz === 'ust') { B.pof = (B.pof || 0) + 1; B.pofT = B.t; } });

  /* dev ayak izleri: içine basınca "bom" (izBas; ses/efekt/zıplama dinleyenlerde) */
  var IZ = Y.engel('iz').filter(function (e) { return e.bas; });
  function izler(o) {
    if (o.hal === 'zipla') return; // "bom" ayak yere değince
    for (var i = 0; i < IZ.length; i++) { var e = IZ[i]; if (!S.izB[e.no] && Math.abs(o.m - e.m) < 1.1 && Math.abs(o.d - e.d) < 1.7) { S.izB[e.no] = 1; DV.olay('izBas', { no: e.no, x: e.x, y: e.y, z: e.z }); } }
  }

  function egreltiGecis() {
    S.egr = 1;
    oynat([{ ad: 'egrelti_gecis', cekim: 'egrelti_gecis', sure: 2.5, enAz: 2.5, feza: yer(369.5, 0, 380, -6) }], birak(1.8, function () { sonra(0.1, function () {
      S.acil = true; soz('heykel'); DV.olay('yavruSes', { tur: 'isaret' });
    }); }));
  }
  function atlama() {
    S.atla = 1; soz('kaydir');
    oynat([{ ad: 'atlama', cekim: 'atlama', sure: 2.2, enAz: 0.6, bitis: function () { return D.oyuncu.m > 585; } }], birak(0));
    D.mod = 'kayma'; D.kontrol = true; // hareket hiç kesilmez, yalnız çekim değişir
  }
  function hapsirik(kendi) {
    if (S.kuyruk || S.son || S.bn) return;
    var o = D.oyuncu; S.hap = (S.hap || 0) + 1;
    var arka = D.an === 'egrelti' || D.an === 'kutuk'; // kamera arkadaysa etrafında dönme, kes
    oynat([{ ad: 'hapsirik', sessiz: kendi !== true, cekim: 'hapsirik', gecis: arka ? 0 : 0.7, sure: 4.2, enAz: 1.6 }], birak(arka ? 0 : 1.1));
  }
  var YF = 760.4, YT = 752.4; // yuvada Feza'nın ve T. rex'in durduğu metre
  function yuvaSahnesi() {
    S.yuva = 1;
    var f = yer(YF, 0.3, 755, 0), t = yer(YT, 0, 768, 0), y = yer(YT + 5.7, 0, 755, 0), f2 = yer(YT + 6.3, 0.25, YT + 5, 0), y2 = yer(YT + 5.6, -1.6, YT + 4.6, 0);
    /* son kare: hepsi yuvada (merkez m768 d0): Feza annenin yanağında, yavru çenesinin altında, T. rex arkadan sokulmuş; kesmeyle geçilir, yerleşme görünmez */
    var fs = yer(769.3, 2.3, 767.6, 1.4), ts = yer(769.5, 7.3, 768.1, 1.6), ys = yer(768.4, 1.75, 767.2, -1.5), yb = yer(769.05, 2.85, 764.5, -0.2);
    oynat([
      { ad: 'yuva_varis', cekim: 'yuva_varis', sure: 1.5, enAz: 1.5, feza: f, trex: t },
      { ad: 'yuva_kavusma', cekim: 'yuva_kavusma', sakin: true, sure: 4.8, enAz: 4.8, feza: f, trex: t, yavru: y, // "Annesiymiş!" sonrası ~2 sn sessiz bakış
        bas: function () { var a = this; hizla(false); a.sure = a.enAz = 4.8; sonra(0.3, function () { S.acil = true; soz('anne'); a.sure = a.enAz = S.adimT + Math.max(0, S.sozBit - S.saat) + 1.9; }); } },
      { ad: 'yuva_besle', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.yuva_kukre ? 'yuva_kukre' : 'yuva_oksa', gecis: 1, feza: f, trex: t, yavru: y,
        dokun: { tur: 'kukre', sayi: 4, enCok: 16, bekle: 0.3 } }, // hep birlikte kükreme
      { ad: 'yuva_oksa', cekim: 'yuva_oksa', gecis: 1, dokun: { tur: 'oksa', sayi: 1, enCok: 3.5, bekle: 0.9 }, feza: f2, trex: t, yavru: y2, bas: function () {
        // T. rex başını yavrudan kaldırana dek Feza yerinde bekler, sonra yaklaşıp okşar
        sonra(0, function () { DV.olay('sahneIstek', { ad: 'yuva_bak', sure: 0.9, feza: f }); }); sonra(0.9, function () { DV.olay('sahneIstek', S.istek); }); } },
      { ad: 'yuva_kucak', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.yuva_kucak ? 'yuva_kucak' : undefined, gecis: 0.5, sure: 1.9, enAz: 1.9, feza: f2, trex: t, yavru: y2, bas: function () { sonra(1.1, function () { D.oyuncu.kucakta = true; }); } }, // yavru yerden kucağa: kesmede birden belirmez
      { ad: 'yuva_son', cekim: 'yuva_son', sure: 1.5, enAz: 1.5, // önce doya doya izlensin, düğmeler sonra
         feza: fs, trex: ts, yavru: ys, isin: true, bas: function () {
           DV.moduller.oyuncu.isinla(769.3, 2.3);
         } },
      { ad: 'yuva_birak', sure: 4.2, enAz: 4.2, feza: fs, trex: ts, yavru: yb, bas: function () { // Feza yavruyu yuvasına bırakır, söz bırakınca gelir; aynı çekim sürer
           sonra(0.35, function () { D.oyuncu.kucakta = false; }); sonra(1.3, function () { hemen('bitti'); });
           sonra(1.6, function () { var tam = D.meyve.renkler.every(Boolean); if (DV.meyve) DV.meyve.bitir(yb.x, yb.y, yb.z); S.tam = tam; }); // sepet yavruya dökülür
         } },
      /* 2. bölümü haber verir: gökten dev, yumuşak bir gölge geçer; Feza ile T. rex başını kaldırıp izler */
      { ad: 'gok_golge', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.gok_golge ? 'gok_golge' : undefined, gecis: 1.2, sakin: true, sure: 7.2, enAz: 7.2, feza: fs, trex: ts, yavru: yb, nokta: BAK,
        bas: function () { S.golgeT = 0.001; sonra(2.4, function () { hemen('golge_son'); }); sonra(5, function () { hemen('golge_kim'); }); } }
    ], function () { S.golgeT = 0; D.bakNokta = null; S.son = 1; D.mod = 'son'; D.kontrol = false; S.toplam = D.t - S.basT; DV.olay('yildiz', { sayi: D.meyve.yildiz || 1 }); DV.olay('bitti'); if (S.tam) sonra(0.7, function () { hemen('gokkusagi'); }); }); // yıldızlar göğe dizilirken
  }

  /* dev gölge: (1) KG ışıkla yer arasında uçan görünmez kanatlı biçim; gölgesi gerçek gölge haritasından yere, yuvaya, dinozorlara düşer
     (2) KS gökte tepemizden geçip uzaklaşan yumuşak kenarlı dev karaltı: kanatları ağır ağır çırpar, uzakta pusa karışır */
  var KG = null, KS = null, gy = new THREE.Vector3(), kI = new THREE.Vector3(), kY = new THREE.Vector3(), kS = new THREE.Vector3(), SKY = null;
  var UST_ = [[0, 7.2], [0.3, 5], [0.55, 2.4], [1.6, 2.3], [3.4, 2.9], [5.4, 2.3], [7.6, 0.6], [9.8, -2.2]], ALT_ = [[0, -2.1], [0.5, -2], [0.95, -1.5], [1.9, -1.2], [3.2, -0.5], [5, -0.7], [7.2, -0.9], [9.8, -2.2]]; // sağ yarı: ön kenar ve arka kenar
  function kanatGeo(yan) { // yarım gövde + kanat; kenarda 0.5 m'lik yumuşak saçak (köşe saydamlığı)
    var P = [], R = [], I = [], n = UST_.length, k, q, kn = 0.55;
    [[UST_, kn, 0], [UST_, 0, 1], [ALT_, 0, 1], [ALT_, -kn, 0]].forEach(function (b) { for (k = 0; k < n; k++) { q = b[0][k]; P.push(yan * (q[0] + (k === n - 1 ? (b[2] ? 0 : 0.5) : 0)), 0, -(q[1] + b[1])); R.push(1, 1, 1, b[2] * (k === n - 1 ? 0.5 : 1)); } });
    for (var s0 = 0; s0 < 3; s0++) for (k = 0; k < n - 1; k++) { var a = s0 * n + k, b = a + 1, c = a + n, d = c + 1; I.push(a, b, c, b, d, c); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(R, 4)); g.setIndex(I); return g;
  }
  function golgeKur(ctx) {
    var m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), a = kanatGeo(1), b = kanatGeo(-1); a.deleteAttribute('color'); b.deleteAttribute('color');
    KG = new THREE.Group(); KG.name = 'dev_golge'; [a, b].forEach(function (g) { var o = new THREE.Mesh(g, m); o.castShadow = true; KG.add(o); }); KG.position.y = -400; ctx.sahne.add(KG);
    SKY = new THREE.MeshBasicMaterial({ color: 0x3a2b66, vertexColors: true, transparent: true, opacity: 0.74, depthWrite: false, fog: false, side: THREE.DoubleSide });
    KS = new THREE.Group(); KS.name = 'dev_karalti'; [1, -1].forEach(function (y) { var o = new THREE.Mesh(kanatGeo(y), SKY); o.renderOrder = 6; KS.add(o); }); KS.position.y = -400; ctx.sahne.add(KS);
  }
  function golgeAdim(dt) {
    if (!KG) return; if (!S.golgeT) { KG.position.y = KS.position.y = -400; return; }
    S.golgeT += dt; var t = S.golgeT, u = (t - 0.7) / 3.6, g = DV.ctx.gunes, k = Math.max(0, Math.min(1, u)), kan = Math.sin(t * 2.6), h = 34;
    /* yerdeki gölge: önden arkaya üstümüzden geçer */
    var m = DV.kar(738, 806, k), a = yer(m, DV.kar(-7, 9, k)); gy.copy(g.position).sub(g.target.position).normalize();
    BAK.x = a.x; BAK.y = a.y + 26; BAK.z = a.z; D.bakNokta = u > 0.02 && m < 767 ? BAK : null; // tepelerinden geçene dek izlerler
    if (u <= 0 || u >= 1) KG.position.y = -400;
    else { KG.position.set(a.x + gy.x * h, a.y + gy.y * h, a.z + gy.z * h); KG.rotation.y = -0.22; KG.scale.set(2.1 - 0.2 * kan, 1, 2.1); }
    /* gökteki karaltı: kameranın üstünden girer, gökkuşağına doğru uzaklaşır */
    var w = (t - 1.6) / 5.2; if (w <= 0 || w >= 1 || !DV.ctx.kamera) { KS.position.y = -400; return; }
    var K = DV.ctx.kamera, uz = DV.kar(48, 190, w * w * 0.6 + w * 0.4), tn = Math.tan((K.fov || 40) * Math.PI / 360) * uz;
    K.getWorldDirection(kI); kY.set(0, 1, 0).applyQuaternion(K.quaternion); kS.crossVectors(kI, kY);
    KS.position.copy(K.position).addScaledVector(kI, uz).addScaledVector(kY, tn * DV.kar(1.38, 0.62, DV.yum(0, 0.7, w))).addScaledVector(kS, tn * K.aspect * DV.kar(-0.15, 0.3, w));
    KS.rotation.set(1.5, Math.atan2(-(kI.x + kS.x * 0.25), -(kI.z + kS.z * 0.25)), 0.12 * Math.sin(t * 0.9), 'YXZ'); KS.scale.setScalar(2.6);
    KS.children[0].rotation.z = 0.1 + 0.32 * kan; KS.children[1].rotation.z = -0.1 - 0.32 * kan; SKY.opacity = 0.74 * DV.yum(1, 0.72, w);
  }

  /* ---- başlangıç / atlama ---- */
  var BASLA = { yumurta: [6, 0, -60], isaret: [48.3, 0, -60], kacis1: [95.3, 0, 84], kutuk: [344, 0, 322], egrelti: [368, 0, 340], kacis2: [450.5, 0, 436], kaydirak: [573.6, 0, 562], sonkosu: [656.5, 0, 644], yuva: [741, 0, 728] };
  var SIRA = Object.keys(BASLA);
  var TAKMA = { heykel: { an: 'egrelti' }, uzunboyun: { an: 'kacis2', yer: [503, 0, 490] }, ucboynuz: { an: 'sonkosu' } };
  function durumKur(id, bas) {
    var b = bas || BASLA[id], o = D.oyuncu, r = D.trex, n = SIRA.indexOf(id), p = yer(b[0], b[1]), q = yer(b[2], 0);
    ogretBitir(); hizla(false); soylendi = {}; D.bakNokta = null; D.konusma = false;
    S = DV.senaryo.S = { y: n > 0, halka: n > 1, trex: n > 1, goz: n > 3, egr: n > 4, heykelOk: n > 4, uzun: b[0] > 510, uzunBekle: b[0] > 510, uc: b[0] > 659, izB: {}, izSoz: n > 1, atla: n > 6, iz: n > 1, ritNo: DV.ayar.sessiz ? 0 : Math.random() * 4 | 0, dur: 0, sozT: D.t - 9, enM: b[0], enT: D.t, basT: D.t, anlar: {}, bekle: [], uzakSay: 0 };
    DV.senaryo.istek = null;
    o.m = p.m; o.d = p.d; o.x = p.x; o.y = p.y; o.z = p.z; o.yon = Y.yon(p.m); o.hiz = 0; o.kucakta = n > 0;
    r.m = q.m; r.d = 0; r.x = q.x; r.y = q.y; r.z = q.z; r.yon = Y.yon(q.m); r.mesafe = o.m - r.m;
    anaGec(id); D.kontrol = true;
    DV.olay('isinla', { an: id, m: o.m, d: o.d, kucakta: o.kucakta, trexM: r.m });
  }
  function anaGec(id) { D.an = id; D.mod = Y.an(id).mod; D.anT = 0; S.anlar[id] = D.t - S.basT; DV.olay('an', { id: id }); }
  function basla(id) {
    var t = TAKMA[id]; if (t) id = t.an;
    id = BASLA[id] ? id : 'yumurta'; D.basladi = true; D.binekFaz = D.binekAd = null; durumKur(id, t && t.yer);
    if (id !== 'yumurta') return kamera(null, 0);
    kamera(null, 2.2); sonra(0.8, function () { soz('basla'); }); sonra(5, function () { if (D.oyuncu.m < 8) soz('parmak', 3); });
  }
  function basliga() { DV.olay('sifirla'); durumKur('yumurta'); D.basladi = false; D.an = D.mod = 'baslik'; D.kontrol = false; D.anT = 0; DV.olay('an', { id: 'baslik' }); kamera('baslik', 0); }
  DV.on('basla', function () { if (!D.basladi) basla(); });
  DV.on('yeniden', function () { DV.olay('sifirla'); basla(); kamera(null, 0); });
  DV.on('baslikaDon', basliga);
  DV.on('yakalandi', function () { hapsirik(); });
  DV.on('sahneIstek', function (v) { if (v.ad === 'hapsirik' && v !== S.istek) hapsirik(); });
  DV.on('kalkti', function () { if (S.istek && S.istek.ad === 'hapsirik') S.bitti = true; });
  DV.on('trexSes', function (v) { if (v.tur === 'hapsir' && D.basladi && !S.yuva) sonra(1.1, function () { soz('cokyasa'); }); });
  DV.on('gordu', function (v) { if (D.mod === 'gizlilik' && v.oran > 0.55 && D.t - S.sozT > 9) soz('heykel_kisa', 3); });
  window.addEventListener('pointerdown', function () { dokundu = 1; });

  /* ---- ipucu: 6 sn duraklarsa önce sessiz işaret, 10 sn'de söz ---- */
  function ipucu(dt) {
    var o = D.oyuncu, bekler = D.kontrol && (D.mod === 'kesif' || D.mod === 'gizlilik' || D.an === 'kutuk') && o.hiz < 0.25 && !(D.mod === 'gizlilik' && (D.heykel ? D.heykel.faz !== 'yuru' : D.trex.tehdit > 0.5));
    if (!bekler) { S.dur = 0; S.ip = 0; return; }
    S.dur += dt;
    if (S.dur > 6 && !S.ip) { S.ip = 1; var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 1, x: p.x, y: p.y, z: p.z }); if (o.kucakta) DV.olay('yavruSes', { tur: 'isaret' }); }
    if (S.dur > 10 && S.ip === 1) { S.ip = 2; var r = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: r.x, y: r.y, z: r.z }); soz(D.mod === 'gizlilik' ? 'heykel_yuru' : 'parmak', 4); }
    if (S.dur > 24) { S.dur = 4; S.ip = 0; }
  }
  /* 14 sn koşmaya çalışıp ilerleyemiyorsa (takıldıysa) yolun ortasına nazikçe al */
  function kurtar() {
    var o = D.oyuncu, kosuyor = o.hiz > 0.3 || D.mod === 'kovalamaca' || D.mod === 'kayma';
    if (o.m > S.enM + 0.8 || !kosuyor) { S.enM = Math.max(S.enM, o.m); S.enT = D.t; return; }
    if (D.t - S.enT > 2.5 && D.t - (S.sikT || -9) > 2.5) { S.sikT = D.t; DV.olay('sikisti', { m: o.m, d: o.d }); } // önce Feza kendisi hoplayıp kurtulur (oyuncu.js); ışınlama son çare
    if (D.t - S.enT < 14) return;
    S.enT = D.t; S.kurtarma = (S.kurtarma || 0) + 1; S.enM += 2.5; var p = yer(S.enM, 0);
    o.m = p.m; o.d = 0; o.x = p.x; o.y = p.y; o.z = p.z; DV.olay('isinla', { an: D.an, m: p.m, d: 0, kucakta: o.kucakta, kurtarma: true });
  }
  /* kovalamaca ritmi: T. rex hep arkada; arada bir ayağı takılır ya da kelebeğe dalar (rahatlama) */
  function ritim(dt, o) {
    var T = D.trex;
    if (D.mod !== 'kovalamaca' || !D.kontrol || S.ogret) return;
    S.ritT = (S.ritT || 0) + dt;
    if (S.ritT < 9 || T.hal !== 'kovala') return;
    if ((o.m > 318 && o.m < 455) || (o.m > 505 && o.m < 578) || o.m > 722) return;
    // ~11 sn'de bir küçük olay: uçan sürüngen geçer · T. rex'in ayağı takılır · yavru dinozorlar başını uzatır · T. rex kelebeğe dalar
    S.ritT = 0; var tur = ['ucan', 'takil', 'bakan', 'kelebek'][(S.ritNo = (S.ritNo || 0) + 1) % 4], p = yer(o.m + 16, 0);
    DV.olay('ritimOlay', { tur: tur, x: p.x, y: p.y, z: p.z, m: o.m + 16 });
    if (tur === 'takil' || tur === 'kelebek') DV.olay('trexOlay', { tur: tur, m: T.m }); else DV.olay('yavruSes', { tur: 'sevin' });
    if (tur === 'ucan') { kadrajBekle(ucanKadrajda, 6, function () { if (D.mod === 'kovalamaca' && D.kontrol && !S.ogret && !yakinOlay(D.oyuncu)) soz('ucan', 1, true); }); return; } // yalnız uçan gerçekten görünürken
    var sz = { takil: 'takildi', bakan: 'bakanlar', kelebek: 'kelebek' }[tur]; sonra(0.9, function () { if (D.mod === 'kovalamaca' && D.kontrol && !S.ogret && !yakinOlay(o)) soz(sz, 1, true); });
  }
  /* §0.4 öğretme: kemik eldeyken T. rex yaklaşınca (ara < 4,5 m) zaman yavaşlar (en çok 6 gerçek sn), "Kemiği at!" */
  function ogretBasla() {
    var O = S.ogret; O.acik = true; O.t = 0; O.eski = DV.ayar.hiz; DV.ayar.hiz = O.eski * 0.35;
    DV.olay('ogretAt', { basla: true }); S.acil = true;
    var ad = soylendi.kemik_at ? 'at' : 'kemik_at'; // uzun cümle bir kez; sonra kısaca "At!"
    if (soz(ad, 2)) O.t = -Math.max(0, S.sozBit - sozSure(ad) - S.saat); // süre söz başlayınca işler
  }
  function ogretBitir() {
    var O = S && S.ogret; if (!O) return;
    if (O.acik) { DV.ayar.hiz = O.eski; DV.olay('ogretAt', { basla: false }); }
    if (S.sozler) S.sozler = S.sozler.filter(function (q) { return q[1] !== 'kemik_at' && q[1] !== 'at'; }); // atıldıysa "at!" sonradan söylenmez
    S.ogret = null;
  }
  function ogretAdim(dt) {
    var O = S.ogret; if (!O) return;
    O.t += dt / (DV.ayar.hiz || 1); // gerçek saniye
    if (!O.acik) { // T. rex iyice yaklaşınca (neden attığı anlaşılsın); 5 sn içinde yaklaşmazsa yine başla
      if (D.meyve.atilabilir && O.t > 0.4 && (D.trex.ara < 4.5 || O.t > 5)) ogretBasla(); else if (O.t > 10) S.ogret = null; return; }
    if (DV.ayar.oto && O.t > 3) return DV.olay('atIstek', {}); // deneme: düğmeye basılmış gibi
    if (O.t > 6) { DV.olay('atIstek', { kendi: true }); ogretBitir(); } // basılmadı: kendiliğinden atılır, sonra bir kez daha öğretilir
  }
  DV.on('meyveAl', function () { if (D.basladi && D.mod === 'kovalamaca' && !S.ogret && (S.ders || 0) < 2) { S.ogret = { acik: false, t: 0 }; S.dersVar = 1; } });
  DV.on('meyveAt', function (v) {
    if (!S.ogret) return;
    var kendi = S.ogret.acik && S.ogret.t > 6; ogretBitir(); S.ders = kendi ? (S.ders || 0) + 1 : 2;
  });
  DV.on('atIstek', function (v) { if (v.kendi && S.ogret && S.ogret.acik) S.ogret.t = 7; });
  DV.on('meyveYer', function () { // at → uçuş → kapış → "Bak, kemikle oynuyor!" → kaç: kemik varınca, kapışı görüp söyle
    if (D.basladi && D.mod === 'kovalamaca') sonra(0.3, function () { // yalnız ilk atışta ve bir kez de kacis2'de
      if (soylendi.durdu && !(D.an === 'kacis2' && !S.durdu2)) return; if (D.an === 'kacis2' && (S.bn || D.oyuncu.m > 486)) return; /* binek 4 sn içindeyse sus */ var k2 = D.an === 'kacis2'; kadrajBekle(trexKadrajda, 1.8, function () { if (D.mod !== 'kovalamaca') return; if (k2) S.durdu2 = 1; hemen('durdu', 2); }); }); // T. rex ekrandayken
  });
  function yonlendir(o) {
    var t = DV.meyve && DV.meyve.siradaki();
    if (t && t.no === 0 && o.m > t.m - 12) soz('tas');
    if (D.an === 'kacis1' && D.kontrol && D.meyve.toplam === 0 && o.m > 138 && o.m < 146) soz('kemik_al');
    var ara = D.trex.ara !== undefined ? D.trex.ara : D.trex.mesafe - 5;
    if (D.mod === 'kovalamaca' && D.kontrol && D.trex.hal === 'kovala' && ara < 3 && !S.ogret && !S.bn && D.t - (S.yakT || -99) > 20 && soz('yaklasti', 3, true)) S.yakT = D.t;
  }
  /* çocuğun yaptığına T. rex'in komik karşılığı: Feza zıplayınca o da kanguru gibi hoplar; Feza suya basınca ardından ıslak yerde ayağı kayar (7 sn'de bir) */
  function komik(sn, tur) {
    if (D.mod !== 'kovalamaca' || !D.kontrol || S.ogret || S.bn || D.t - (S.komT || -9) < 7 || D.trex.hal !== 'kovala' || D.trex.ara > 14) return;
    S.komT = D.t; S.ritT = Math.min(S.ritT || 0, 3); sonra(sn, function () { if (D.trex.hal === 'kovala') DV.olay('trexOlay', { tur: tur, m: D.trex.m, kendi: true }); });
  }
  DV.on('kendiZipla', function () { komik(0.45, 'hop'); }); DV.on('kendiSicrat', function () { komik(0.9, 'takil'); });
  DV.on('surpriz', function (v) { if (v.tur === 'giz' && !S.gizOv && D.an !== 'egrelti') { S.gizOv = 1; soz('ovgu', 3, true); } });
  var ZIP = Y.engel('mantar');
  function mantarSoz(o) { // "Hop, zıpla!" mantara basmadan önce
    if (soylendi.mantar || S.ogret || D.mod !== 'kovalamaca' || S.saat < (S.sozBit || 0) + 0.2) return;
    for (var i = 0; i < ZIP.length; i++) { var u = (ZIP[i].m - 1 - o.m) / Math.max(3, o.hiz); if (u > 0.75 && u < 1.6 && Math.abs(o.d - ZIP[i].d) < 1.8) hemen('mantar'); }
  }
  DV.on('tasAl', function (v) { if (D.basladi && !S.yuva && !S.ogret && (v.no === 1 || v.no === 4)) sonra(0.8, function () { soz('ovgu', 3, true); }); });
  function uzakAdim(m, d, guc) { var p = yer(m, d); DV.olay('trexAdim', { x: p.x, y: p.y, z: p.z, guc: guc, ayak: (++S.uzakSay & 1) ? 'L' : 'R', uzak: true }); }
  function anKontrol(o) {
    var a = Y.anM(o.m), i = Y.ANLAR.indexOf(a), j = Y.ANLAR.indexOf(Y.an(D.an));
    if (i > j) { if (D.an === 'egrelti' && !S.heykelOk) return; var md = D.mod; anaGec(a.id); if (S.kuyruk && md === 'sahne') D.mod = md; }
  }

  DV.senaryo = { S: S, basla: basla, yer: yer, istek: null, YF: YF, YT: YT,
    gozNoktasi: function () { var b = DV.dekor && DV.dekor.budak; return b ? { x: b.x, y: b.y, z: b.z } : { x: 28.71, y: 41.3, z: -355 }; } };
  S.bekle = []; S.anlar = {}; S.uzakSay = 0;

  DV.modul('senaryo', {
    kur: function (ctx) { golgeKur(ctx); DV.on('hazir', function () { if (DV.ayar.an && DV.ayar.an !== 'baslik') basla(DV.ayar.an); else basliga(); }); },
    guncelle: function (dt) {
      D.anT += dt; sozAdim(dt); golgeAdim(dt);
      if (!D.basladi) { dokundu = 0; if (DV.ayar.oto && DV.ayar.an !== 'baslik' && D.anT > 1.5) basla(); return; }
      var o = D.oyuncu, i, dk = dokundu; dokundu = 0;
      for (i = S.bekle.length - 1; i >= 0; i--) { var b = S.bekle[i]; if ((b[0] -= dt) <= 0) { S.bekle.splice(i, 1); b[1](); } }
      if (S.son) return;
      if (S.kuyruk) {
        var a = S.kuyruk[S.sira]; S.adimT += dt;
        if (dk && !a.dokun && !a.sakin && (S.sira > 0 || S.adimT > 0.8) && (S.dokunma = (S.dokunma || 0) + 1) >= 2) hizla(true);
        if (S.gumburtu > 0 && (S.gumburtu -= dt) <= 0) { uzakAdim(40, -10, 0.45 + 0.15 * S.uzakSay); S.gumburtu = S.uzakSay < 3 ? 0.9 : 0; }
        if (a.dokun ? dokunAdim(a, dt) : (S.adimT >= a.sure || (S.adimT >= a.enAz && (S.bitti || (a.bitis && a.bitis())))) && !(S.sozler && S.sozler.length && S.adimT < a.sure + 8 && !a.bitis)) sonraki(); // sırada söz varsa sahne onu bekler
        if (S.atla && !S.yuva) anKontrol(o);
        return;
      }
      if (S.bn && S.bn.ad === 'uzunboyun') return binekAdim(dt, o);
      if (S.bn) { binekAdim(dt, o); if (S.bn && S.bn.faz !== 'ust') return; }
      anKontrol(o); ipucu(dt); dolgu(o); cagriAdim(dt, o); if (!S.bn) { kurtar(); ritim(dt, o); } yonlendir(o); ogretAdim(dt); mantarSoz(o); izler(o); heykelAdim(dt);
      /* dost dinozorlar uzaktan görünsün, sonra binilsin */
      if (!S.uzunBekle && S.heykelOk && o.m > 468) { S.uzunBekle = 1; binekFaz('uzunboyun', 'bekle'); }
      if (!S.uzun && S.heykelOk && D.mod === 'kovalamaca' && o.m > 511) { S.uzun = 1; return bin('uzunboyun'); }
      if (!S.ucBekle && !S.uc && o.m > 600) { S.ucBekle = 1; binekFaz('ucboynuz', 'bekle'); }
      if (!S.uc && D.an === 'sonkosu' && o.m > 658.5) { S.uc = 1; return bin('ucboynuz'); }
      if (!S.y && o.m > 15) soz('yumurta'); // yaklaşırken: "Bir yumurta!"
      if (!S.y && o.m > 23.4) return yumurtaSahnesi();
      if (!S.iz && S.y && o.m > 44) { S.iz = 1; soz('iz'); } // önce "Bu kocaman iz kimin?", sonra "Dev izlere bas"
      if (!S.izSoz && D.an === 'isaret' && o.m > 48.3) { S.izSoz = 1; soz('izler'); }
      
      if (D.an === 'isaret' && !S.trex) {
        S.uz = (S.uz || 0) + dt; if (o.m > 52 && S.uz > (S.halka ? 1.25 : 1.8)) { S.uz = 0; uzakAdim(S.halka ? o.m - 24 : 30, -12, S.halka ? 0.6 : 0.3); }
        if (!S.halka && o.m > 66) return halkaSahnesi();
        if (o.m > 89.9) return trexCikis();
      }
      if (D.an === 'kacis1' && !S.kut && o.m > 331) { S.kut = 1; soz('kutuk'); }
      if (!S.goz && o.m > 352) return kutukGoz();
      if (!S.egr && o.m > 367.6) return egreltiGecis();
      if (!S.atla && o.m > 573.2) return atlama();
      if (!S.yuva && o.m > 757) return yuvaSahnesi();
    }
  });
})();
