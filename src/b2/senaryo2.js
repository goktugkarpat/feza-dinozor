/* 2. BÖLÜM SENARYOSU "Gökteki Dev Gölge": oyunun akışı. Sahibi: oyun ajanı. Yapısı src/senaryo.js ile aynı (sahne oynatıcı, söz sırası, binek fazları, dokunmalı anlar).
   SÖZLEŞME (SPEC4 §3)
   - sahneIstek{ad, sure, feza, trex, yavru, anne:{m,d,x,y,z,bakX,bakZ}}: `trex` = pterodaktil annenin duracağı yer, `anne` = T. rex. İşi yapan `sahneBitti{ad}` yollar; yollamazsa `sure` dolunca kendisi ilerler.
   - binekIstek{ad:'kaplumbaga'|'anne', faz:'bekle'|'bin'|'ust'|'in'|'bitti'}. Binişten inişe yolu dostlar2.js sürer (parmak: oyuncu.salin), DV.dostlar.binek ile oturağın yerini verir; oyuncu.js Feza'yı oturtur. Binek yoksa Feza koşarak geçer.
   - durum.siginak (Feza devagac gölgesinde), durum.golgeTur {faz,t} (son golgeTur olayı), isikMantar{no,x,y,z}, durum.isik [6] (yanan mantarlar), kanatTik{no} (yavrunun ilk uçuşunda dokunuşlar).
   - tasVer{no:2|4|5|6}. Takma adlar: &an=golge | kaplumbaga | yaprak | anne | bitis
   - Girişler: 'basla'{an}, 'yeniden', 'baslikaDon'. */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum;
  var S = { dur: 0, sozT: -9, enM: 6, enT: 0, basT: 0, bekle: [], anlar: {} }, dokundu = 0, soylendi = {};
  D.siginak = D.agacDers = false; D.golgeTur = null; D.isik = [false, false, false, false, false, false];
  function yer(m, d, bm, bd) { var x = Y.egri(m) + d, z = -m, o = { m: m, d: d, x: x, z: z, y: Y.yukseklik(x, z) }; if (bm !== undefined) { o.bakX = Y.egri(bm) + bd; o.bakZ = -bm; } return o; }

  /* ---- sözler: üst üste binmez; olağan sözden önce 1,5 sn nefes, S.acil = hemen (öncekinin bitmesi beklenir); sahne sözleri (S.acil, SAHNE_SOZ) ASLA atılmaz;
     yalnız anlık tepkiler 4 sn'den fazla beklerse atılır. Seçmeli sözler (dolgu) yalnız sessizken söylenir. durum.konusma = anlatıcı konuşuyor ---- */
  var SAHNE_SOZ = { tas: 1, nehir: 1, halka: 1, ay: 1 };
  function sozSure(ad) { var T = window.SES_SURE || {}; return T[ad] || T[ad + '3'] || 2.4; }
  function soz(ad, enCok, secmeli) {
    var acil = S.acil; S.acil = false;
    if ((soylendi[ad] || 0) >= Math.min(3, enCok || 1)) return false;
    var su = S.saat || 0, bas = Math.max(su, (S.sozBit === undefined ? -9 : S.sozBit) + (acil ? 0.2 : 1.5)), bekle = bas - su;
    if ((bekle > 4 && !acil && !SAHNE_SOZ[ad]) || (secmeli && !acil && bekle > 0)) return false;
    soylendi[ad] = (soylendi[ad] || 0) + 1; S.sozBit = bas + sozSure(ad); S.sozT = D.t + bekle;
    if (bekle > 0) (S.sozler || (S.sozler = [])).push([bas, ad]); else soyle(ad);
    return true;
  }
  function hemen(ad, enCok) { S.acil = true; return soz(ad, enCok); }
  function sozAdim(dt) {
    S.saat = (S.saat || 0) + dt / (DV.ayar.hiz || 1);
    while (S.sozler && S.sozler.length && S.sozler[0][0] <= S.saat) {
      var ad = S.sozler.shift()[1], gf = D.golgeTur && D.golgeTur.faz;
      /* sırada beklerken durum tersine döndüyse söyleme ("Koş!" gölge üstteyken, "Bekle" gölge gitmişken) */
      if (gf && ((ad.indexOf('agac_kos') === 0 && gf !== 'uzak') || (ad === 'agac_bekle' && gf === 'uzak'))) { soylendi[ad]--; if (!S.sozler.length) S.sozBit = S.saat - 1.5; continue; }
      soyle(ad);
    }
    D.konusma = S.saat < (S.konusBit || 0);
  }
  function soyle(ad) { S.konusBit = (S.saat || 0) + sozSure(ad); S.sozSon = ad; DV.olay('soz', { ad: ad }); }

  /* ---- DOLGU: oynarken uzun sessizlik kalmasın. [söz, m0, m1, en az sessizlik (sn), yakındaki olayı umursama]; sahneye 3 sn'den az kaldıysa susar ---- */
  var DOLGU = [['ptero_bilgi', 50, 68, 2.5], ['ptero_kanat', 134, 168, 4], ['ptero_suzul', 160, 194, 5], ['agac_dev', 256, 283, 4], ['kopru_alt', 298, 306, 0.3, 1], ['kap_ev', 380, 408, 3], ['balik_zipla', 408, 446, 5], ['kap_yuzer', 430, 474, 5], ['magara2', 495, 507, 2], ['magara_cikis', 545, 562, 1.6, 1],
    ['gunbatim', 612, 650, 3], ['ucus1', 684, 726, 8] /* dağ yandan giden çocuğun kadrajına geç girerse boşluğu doldurur */, ['ucus1', 726, 768, 3.5], ['trex_ust', 806, 832, 3, 1], ['yildizlar', 852, 888, 4], ['zirve_yakin', 894, 926, 2, 1]];
  var OLAY_M = [32, 78, 100, 290.5, 365.5, 488, 510.5, 532.5, 571, 664, 785.5, 795, 836, 930];
  function dolgu(o) {
    if (!D.kontrol || S.ogret || S.kuyruk || S.saat === undefined || (S.sozler && S.sozler.length)) return;
    var sus = S.saat - (S.sozBit || 0), i, e; if (sus < 0.3) return;
    var u = Math.max(4, o.hiz * 3), yakin = false; for (i = 0; i < OLAY_M.length; i++) if (OLAY_M[i] > o.m - 1.5 && OLAY_M[i] < o.m + u) yakin = true;
    if (D.an === 'agaclar' && D.golgeTur && D.siginak && D.golgeTur.faz !== 'uzak') return; // birazdan "Şimdi koş!"
    for (i = 0; i < DOLGU.length; i++) { e = DOLGU[i]; if (o.m >= e[1] && o.m <= e[2] && sus >= e[3] && (!yakin || e[4]) && !soylendi[e[0]]) return soz(e[0], 1, true); }
    if (yakin || sus < 8 || (!S.hik && o.m > 652 && o.m < 750) || (o.m > 768 && o.m < 797)) return;
    if (S.golge && !S.indi && soz('ptero_bilgi', 1, true)) return;
    soz('hadi', 3, true);
  }

  /* ---- ÇAĞRI: çocuk uzun süre ileri gitmiyorsa (geri geri dolaşıyorsa) nazikçe çağrılır; Feza hiç itilmez, geri yürümek serbesttir. S.cg = "ilerlemeden geçen süre" sayacı:
     her saniye artar, her YENİ metre düşürür; olağan oynayışta hep sıfıra yakın kalır. Söz: var olan kayıtlar, 9 sn susulduysa, sırayla değişerek (biri en çok 5 kez; ancak hepsi bittiyse bir tur daha).
     İşaret (yıldız izi parlar, kamera arkadaysa arada amaç balonu) en az 24 sn arayla. Bu sözler sahne sözlerinin sayısını harcamaz. ---- */
  var CAGRI = [['hadi', 0, 925], ['kos', 50, 571, function () { return D.mod === 'kovalamaca'; }], ['parmak', 0, 925], ['agac_kos3', 214, 283, function () { return D.golgeTur && D.golgeTur.faz === 'uzak'; }], ['acikti', 0, 925], ['magara_cikis', 545, 571, function () { return soylendi.magara_cikis; }], ['magara', 489, 540, function () { return soylendi.magara; }], ['magara2', 495, 540, function () { return soylendi.magara2; }]];
  function cagriAdim(dt, o) {
    var ara = D.t - (S.cgSon === undefined ? -9 : S.cgSon), yeni = Math.max(0, o.m - (S.cgM || 0)); S.cgSon = D.t; S.cgM = Math.max(S.cgM || 0, o.m);
    if (ara > 0.2 || yeni > 2) yeni = 0; // sahnenin ya da kurtarmanın götürdüğü yol çocuğun ilerlemesi sayılmaz
    if (!D.kontrol || S.ogret || S.bn || !/^(kesif|kovalamaca|gizlilik)$/.test(D.mod)) return;
    S.cg = Math.max(0, Math.min(14, (S.cg || 0) + dt * (o.hiz > 0.25 ? 1 : 0.5) - yeni * 0.35));
    if (S.cg < 7 || S.saat - (S.sozBit || 0) < 9 || (S.sozler && S.sozler.length) || D.t < (S.dalT || 0) || (D.siginak && D.golgeTur && D.golgeTur.faz !== 'uzak')) return; // saklanırken çağrılmaz
    if (S.cg < 11) for (var k = 0; k < OLAY_M.length; k++) if (OLAY_M[k] > o.m - 1.5 && OLAY_M[k] < o.m + Math.max(4, o.hiz * 3)) return;
    var i, e, n, en = null, N = S.cgN || (S.cgN = {});
    for (i = 0; i < CAGRI.length; i++) { e = CAGRI[i]; n = N[e[0]] || 0; if (o.m < e[1] || o.m > e[2] || n > (S.cgCok || 4) || e[0] === S.cgAd || e[0] === S.sozSon || (e[3] && !e[3]())) continue; if (!en || n < (N[en[0]] || 0)) en = e; }
    if (!en) { if (S.saat - (S.sozBit || 0) > 10) S.cgCok = (S.cgCok || 4) + 1; return; } // hepsi söylendiyse bir tur daha: uzun sessizlik kalmasın
    n = soylendi[en[0]]; soylendi[en[0]] = 0; hemen(en[0]); soylendi[en[0]] = n; N[en[0]] = (N[en[0]] || 0) + 1; S.cgAd = en[0];
    if (D.t - (S.cgT === undefined ? -99 : S.cgT) < 24) return; S.cgT = D.t; S.cgS = (S.cgS || 0) + 1;
    var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: p.x, y: p.y, z: p.z });
    if (S.cgS % 2 && !(DV.kamera && DV.kamera.on > 0.3)) DV.olay('amacGoster', { sure: 2.6 }); // çubuktaki tepe resminin aynısı; yavru gösterilmez
  }

  /* ---- uzaktaki yanardağ hıçkırır (3. bölümü haber verir): halka duman, uzak "hık!", Feza oraya bakar (durum.bakNokta) ---- */
  var BAK = { x: 0, y: 0, z: 0 };
  function dagHik(ad, sn) {
    var Yd = DV.yanardag; if (Yd && Yd.agiz) { Yd.agiz(iz); BAK.x = iz.x; BAK.y = iz.y; BAK.z = iz.z; D.bakNokta = BAK; sonra(sn, function () { D.bakNokta = null; }); }
    DV.olay('hickirik', { guc: 0.4 }); sonra(1, function () { hemen(ad); });
  }
  function kamera(ad, gecis) { if (DV.kamera) DV.kamera.cekim(ad && DV.kamera.SAHNE && !DV.kamera.SAHNE[ad] ? null : ad, gecis); }
  function sonra(sn, f) { S.bekle.push([sn, f]); }
  /* söz, anlattığı şey ekrandayken söylensin: v (x,y,z) kadraja girince f; en çok enCok sn bekler, girmezse yoksa() */
  var kv = new THREE.Vector3(), kg = new THREE.Vector3();
  function kadrajda(x, y, z, uz) { var k = DV.ctx && DV.ctx.kamera; if (!k) return false; kv.set(x, y, z); if (uz && kv.distanceTo(k.position) > uz) return false; kv.project(k); return kv.z < 1 && Math.abs(kv.x) < 0.88 && kv.y < 0.86 && kv.y > -0.9; }
  function trexKadrajda() { var r = D.trex; return r.hal !== 'yok' && kadrajda(r.x, r.y + 2.2, r.z, 38); }
  function kadrajBekle(varMi_, enCok, f, yoksa) { var t = 0; (function dene() { if (varMi_()) f(); else if ((t += 0.12) >= enCok) { if (yoksa) yoksa(); } else sonra(0.12, dene); })(); }
  function kayitli(ad) { return !!(window.SES_SURE || {})[ad]; } // kaydı henüz yoksa söyletme

  /* ---- dokunmalı anlar ---- */
  var P = { tik: [], basili: null, tut: 0, gez: 0 }, DOK = [];
  window.addEventListener('pointerdown', function (e) { dokundu = 1; if (e.target && e.target.id !== 'tuval') return; P.tik.push({ x: e.clientX, y: e.clientY }); if (P.tik.length > 6) P.tik.shift(); DOK.push({ x: e.clientX, y: e.clientY }); P.basili = { id: e.pointerId, x: e.clientX, y: e.clientY }; P.tut = 0; });
  window.addEventListener('pointermove', function (e) { var b = P.basili; if (b && b.id === e.pointerId) { P.gez += Math.hypot(e.clientX - b.x, e.clientY - b.y); b.x = e.clientX; b.y = e.clientY; } });
  ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (P.basili && P.basili.id === e.pointerId) P.basili = null; }); });
  var iz = new THREE.Vector3(), agiz = new THREE.Vector3();
  function agizYeri(v) { if (DV.trex && DV.trex.burun) { var r0 = DV.trex.burun(v); if (r0) return r0; } var r = D.trex; return v.set(r.x, r.y + 1.6, r.z); }
  function hedefYeri(tur, v) { if (tur === 'kanat') { if (DV.yavru && DV.yavru.basYeri) return DV.yavru.basYeri(v) || v; return v.set(D.yavru.x, D.yavru.y + 0.4, D.yavru.z); } return agizYeri(v); }
  function dokunAdim(a, dt) { // true: bu dokunmalı an bitti
    var k = a.dokun, K = S.dk;
    if (S.adimT < (k.bekle || 0)) { P.tik.length = 0; return false; }
    if (!K) {
      hizla(false); K = S.dk = { n: 0, t: 0, son: 0, oran: 0, oto: 0.5, bit: 0, yay: 0 }; P.tik.length = 0; P.tut = P.gez = 0;
      var h = hedefYeri(k.tur, agiz); DV.olay('dokunIste', { tur: k.tur, x: h.x, y: h.y, z: h.z }); hemen(k.tur === 'kanat' ? 'ilk_ucus' : 'oksa2'); if (k.tur === 'kanat') K.son = 0.6;
    }
    K.t += dt;
    if (K.bit) { P.tik.length = 0; return (K.bit -= dt) <= 0; }
    var dokundun = !!P.tik.shift();
    if (P.basili && (P.tut += dt) >= 0.8) { P.tut = 0; dokundun = true; }
    if (DV.ayar.oto && (K.oto -= dt) <= 0) { K.oto = 0.7; dokundun = true; }
    if (k.tur === 'oksa') {
      var art = (P.basili ? dt * 0.3 : 0) + Math.min(P.gez, 60) * 0.0012 + (dokundun ? 0.12 : 0) + (DV.ayar.oto ? dt * 0.25 : 0); P.gez = 0;
      if (art > 0) { K.oran = Math.min(1, K.oran + art); K.son = K.t; }
      if ((K.yay -= dt) <= 0 && K.t - K.son < 0.25) { K.yay = 0.25; agizYeri(agiz); DV.olay('oksama', { oran: K.oran, x: agiz.x, y: agiz.y, z: agiz.z }); }
      if (K.oran >= 1) { K.bit = 1.2; DV.olay('oksama', { oran: 1, x: agiz.x, y: agiz.y, z: agiz.z }); }
    } else if ((dokundun && K.t - K.son > 0.55) || K.t - K.son > 2.2) { // 'kanat': her dokunuşta yavru biraz daha havalanır; dokunulmazsa kendiliğinden
      K.son = K.t; K.n++; DV.olay('kanatTik', { no: K.n }); DV.olay('yavruSes', { tur: 'civ' }); if (K.n >= k.sayi) K.bit = 0.5;
    }
    return !K.bit && K.t >= k.enCok;
  }

  /* ---- sahne oynatıcı ---- */
  function anMod(id) { // yolun başındaki kısa koşularda (bineğe / uçuruma kadar) olağan koşu
    if (id === 'nehir') return 'kovalamaca'; if (id === 'suzulus') return S.ucuyor ? 'ucus' : 'kovalamaca'; if (id === 'zirve') return 'kovalamaca'; return Y.an(id).mod;
  }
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
  function hizla(ac) { if (ac === !!S.hizli) return; S.hizli = ac; if (ac) { S.eskiHiz = DV.ayar.hiz; DV.ayar.hiz = S.eskiHiz * 2.2; } else DV.ayar.hiz = S.eskiHiz; }
  DV.on('sahneBitti', function (v) { if (S.istek && S.istek.ad === v.ad && v.kim !== 'oyuncu') S.bitti = true; });
  function birak(gecis, f) { return function () { D.kontrol = true; S.enT = D.t; S.enM = D.oyuncu.m; kamera(null, gecis); if (f) f(); }; }

  /* ---- sahneler ---- */
  function vedaSahnesi() {
    S.veda = 1;
    oynat([
      { ad: 'veda', cekim: 'veda', sakin: true, sure: 5.2, enAz: 5.2, feza: yer(9, -1.2, 6, -7.5), bas: function () { sonra(0.7, function () { hemen('veda'); }); } },
    ].concat(DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.canta_kipir ? [ // yola dönerken küçük bir kanat ucu çantaya süzülür (yavru2.js); kimse bir şey demez
      { ad: 'veda_don', cekim: 'canta_kipir', gecis: 0.9, sakin: true, sure: 1, enAz: 1, feza: yer(9.6, -1, 24, 0) },
      { ad: 'canta_giris', cekim: 'canta_kipir', sakin: true, sure: 2.1, enAz: 2.1, feza: yer(9.6, -1, 24, 0) }] : [], [
      { cekim: null, gecis: 1.3, sure: 0.9, enAz: 0.9 }
    ]), birak(0, function () { S.anMs = D.t; sonra(2.6, function () { if (D.an === 'veda' && D.oyuncu.m < 11) soz('parmak', 3); }); }));
  }
  /* küçük bir merak: çanta kıpırdar, minik bir gaga ucu görünüp saklanır (yavru2.js); kim olduğu sonda anlaşılır */
  function cantaSahnesi() {
    S.canta = 1; var f = yer(D.oyuncu.m + 1.6, D.oyuncu.d * 0.7, D.oyuncu.m + 14, 0);
    oynat([{ ad: 'canta_kipir', cekim: 'canta_kipir', gecis: 0.6, sure: 2.8, enAz: 2.8, feza: f, bas: function () { sonra(1.2, function () { if (kayitli('canta_kipir')) hemen('canta_kipir'); }); } }], birak(0.8));
  }
  function golgeSahnesi() {
    S.golge = 1; var m = Math.min(D.oyuncu.m + 1.2, 37), f = yer(m, 0.2, m + 14, 2);
    oynat([
      { ad: 'golge_gecis', cekim: 'golge_gecis', gecis: 0.7, sure: 3.4, enAz: 3.4, feza: f, bas: function () { sonra(1.0, function () { hemen('golge'); }); } },
      { ad: 'ptero_cikis', cekim: 'ptero_cikis', gecis: 0.8, sure: 4.6, enAz: 4.4, feza: f, bas: function () { sonra(2.2, function () { hemen('ptero'); }); } /* "Kaç Feza!" koşu başlarken biter */ }
    ], birak(0.9, function () { anaGec('yamac'); }));
  }
  /* köprüden sonra kamera bir an yükselir: ağaçların ardındaki uyuyan yanardağ "hık!" der; bölümün bağı ilk kez burada görünür */
  function dagSahnesi() {
    S.dag = 1; var o = D.oyuncu, f = yer(Math.min(o.m + 6, 352), 0, o.m + 20, 0);
    oynat([{ ad: 'dag_bak', cekim: 'dag_bak', gecis: 1.3, sure: 4.2, enAz: 4.2, feza: f, bas: function () { sonra(1.4, function () { dagHik('hik1', 2.6); }); } }], birak(1.4));
  }
  function dagYolBos(o) { // yükselirken pterodaktil merceğin önünden geçmesin
    var k = DV.ctx.kamera.position, r = D.trex, i, a; if (!DV.yanardag || !DV.yanardag.agiz) return false; dagCekim(0, kv, kg);
    for (i = 0; i <= 5; i++) { a = i / 5; if (Math.hypot(k.x + (kv.x - k.x) * a - r.x, k.y + (kv.y - k.y) * a - r.y - 1, k.z + (kv.z - k.z) * a - r.z) < 8) return false; }
    return true;
  }
  function dagCekim(t, p, b) {
    var o = D.oyuncu, Yd = DV.yanardag; Yd.agiz(iz); var x = iz.x - o.x, z = iz.z - o.z, u = Math.hypot(x, z) || 1, nx = x / u, nz = z / u;
    p.set(o.x - nx * 20 + nz * 1.5, o.y + 36 - Math.min(t, 5) * 0.3, o.z - nz * 20 - nx * 1.5); b.set(p.x + nx * 100, p.y + (iz.y - 14 - p.y) / 527 * 100 - 8, p.z + nz * 100); return 31;
  }
  function kap(v) { // pterodaktil çantasından nazikçe tutup kaldırır, 6 m ileriye bırakır (yolu ptero.js yazar: durum.kap)
    if (S.kuyruk || S.son || S.bn || S.ucuyor) return;
    S.kapSay = (S.kapSay || 0) + 1;
    oynat([{ ad: 'kap', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.kap ? 'kap' : undefined, gecis: 0.5, sure: (v && v.sure || 2.6) + 0.7, enAz: 1.2 }], birak(0.9));
  }

  /* ---- binekler ---- süreler ÜST SINIR: dost/oyuncu 'binekFazBitti' yollayınca faz hemen biter */
  var FAZ = { kaplumbaga: [['bin', 7], ['ust', 60], ['in', 5]], anne: [['bin', 7], ['ust', 60], ['in', 5]] };
  var SONM = { kaplumbaga: 483, anne: 929.5 };
  function binekFaz(ad, faz) { D.binekAd = faz === 'bitti' ? null : ad; D.binekFaz = faz === 'bitti' ? null : faz; DV.olay('binekIstek', { ad: ad, faz: faz }); }
  function bin(ad) { ogretBitir(); hizla(false); S.bn = { ad: ad, i: -1, t: 0 }; binekSonraki(); }
  function binekSonraki() {
    var B = S.bn, F = FAZ[B.ad][++B.i], o = D.oyuncu, kap = B.ad === 'kaplumbaga'; B.t = 0; B.erken = false;
    if (!F) { // bitti
      binekFaz(B.ad, 'bitti'); S.bn = null; D.mod = 'kovalamaca'; D.kontrol = true; kamera(null, 1.2); S.enT = D.t; S.enM = o.m; return;
    }
    var faz = B.faz = F[0]; B.sure = F[1]; binekFaz(B.ad, faz);
    if (faz === 'ust') { D.kontrol = true; S.enT = D.t; D.mod = kap ? 'binek' : 'kovalamaca'; kamera(null, 1.2); if (kap) sonra(0.8, function () { soz('nehir'); }); return; }
    D.kontrol = false; D.mod = 'sahne'; kamera(faz === 'bin' ? (kap ? 'kaplumbaga_bin' : 'anne_bin') : (kap ? 'kaplumbaga_in' : 'anne_in'), 0.8);
    var m = faz === 'bin' ? (kap ? 368.2 : 797.5) : (kap ? 481 : 932);
    DV.olay('sahneIstek', { ad: B.ad + '_' + faz, sure: F[1], feza: yer(m, 0, m + 10, 0) });
    if (faz === 'bin') hemen(kap ? 'kaplumbaga' : 'anne_geldi');
  }
  function binekAdim(dt, o) {
    var B = S.bn; B.t += dt;
    if (B.faz === 'ust') {
      if (B.ad === 'kaplumbaga' && !S.y4 && o.m > 462) { S.y4 = 1; DV.olay('tasVer', { no: 4 }); }
      if (o.m >= SONM[B.ad] || B.t > B.sure || (B.erken && B.t > 6)) binekSonraki();
    } else if (B.t >= B.sure || (B.erken && B.t > 0.9)) binekSonraki();
  }
  DV.on('binekFazBitti', function (v) { var B = S.bn; if (B && v.ad === B.ad && v.faz === B.faz) B.erken = true; if (v.ad === 'anne' && v.faz === 'bekle') { S.anneHazir = 1; if (S.istek && S.istek.ad === 'anne_geliyor') S.bitti = true; } });

  /* ---- GÖLGEDEN GÖLGEYE ---- */
  var AGAC = Y.engel('devagac');
  function agacAdim(dt, o) {
    var i, e, s = false; if (D.an === 'agaclar') for (i = 0; i < AGAC.length; i++) { e = AGAC[i]; if (Math.hypot(o.m - e.m, o.d - e.d) < e.golge) s = true; }
    if (s && !D.siginak && D.golgeTur && D.golgeTur.faz !== 'uzak') sonra(0.3, function () { if (D.siginak) soz('agac_bekle', 2, true); });
    D.siginak = s; if (D.golgeTur) D.golgeTur.t += dt;
    if (D.an !== 'agaclar') { D.agacDers = false; return; }
    /* ilk ağaçta ders: gölge gelirken Feza parmak basılı da olsa ağacın altında durur, "Bekle, gölge geçsin" → "Şimdi koş!" (en çok 5 sn) */
    var gf = D.golgeTur && D.golgeTur.faz;
    if (!S.agacDersT && s && o.m > 217.6 && o.m < 226 && gf && gf !== 'uzak') { S.agacDersT = D.t; D.agacDers = true; hemen('agac_bekle'); }
    if (D.agacDers && (gf === 'uzak' || D.t - S.agacDersT > 5)) D.agacDers = false;
    if (!S.agacSoz && o.m > 214) { S.agacSoz = 1; hemen('agac'); }
    if (!S.y2 && o.m > 280) { S.y2 = 1; DV.olay('tasVer', { no: 2 }); }
  }
  DV.on('golgeTur', function (v) {
    var once = D.golgeTur && D.golgeTur.faz; D.golgeTur = { faz: v.faz, t: 0 }; if (D.an !== 'agaclar' || !D.kontrol || once === v.faz) return;
    if (v.faz === 'uzak' && D.siginak) { if (D.t < (S.kosT || 0)) return; S.kosT = D.t + 5; var kn = S.kosN = (S.kosN || 0) + 1, ka = kn % 3 === 1 ? 'agac_kos' : kn % 3 === 2 ? 'agac_kos2' : 'agac_kos3'; /* arka arkaya aynı söz gelmesin */ hemen(kayitli(ka) ? ka : 'agac_kos', 3); } else if (v.faz === 'gaga') { if (kayitli('agac_gaga')) sonra(0.6, function () { kadrajBekle(function () { if (!DV.trex || !DV.trex.goz) return false; DV.trex.goz(kg); return kadrajda(kg.x, kg.y, kg.z, 30); }, 2.6, function () { if (D.siginak) hemen('agac_gaga'); }); }); } /* gaga ekrana girince */ else if (v.faz === 'ustunde' && D.siginak) soz('agac_bekle', 2, true);
  });

  /* ---- PARLAYAN MAĞARA ---- */
  var MAN = Y.engel('isikmantar'), GAGA = [513.5, 535.5];
  function mantarYak(e) {
    if (D.isik[e.no]) return; D.isik[e.no] = true; S.isikSay = (S.isikSay || 0) + 1;
    DV.olay('isikMantar', { no: e.no, x: e.x, y: e.y + 0.8, z: e.z, sayi: S.isikSay });
    if (S.isikSay === 3) sonra(0.6, function () { soz('ovgu', 3, true); });
  }
  function magaraAdim(o) {
    var i, e, k = DV.ctx && DV.ctx.kamera, t;
    while ((t = DOK.shift())) if (D.an === 'magara' && k) { // mantara dokunuş
      var en = null, eu = 1e9; for (i = 0; i < MAN.length; i++) { e = MAN[i]; if (D.isik[e.no] || e.m < o.m - 2 || e.m > o.m + 25) continue; iz.set(e.x, e.y + 0.8, e.z).project(k); if (iz.z > 1) continue; var u = Math.hypot((iz.x + 1) * innerWidth / 2 - t.x, (1 - iz.y) * innerHeight / 2 - t.y); if (u < eu) { eu = u; en = e; } }
      if (en && eu < Math.max(110, innerHeight * 0.13)) mantarYak(en);
    }
    if (D.an !== 'magara') return;
    for (i = 0; i < MAN.length; i++) { e = MAN[i]; if (!D.isik[e.no] && (Math.hypot(o.m - e.m, o.d - e.d) < 2.6 || o.m > e.m + 0.6)) mantarYak(e); } // hiçbiri sönük kalmaz
    if (!S.magSoz && o.m > 488) { S.magSoz = 1; hemen('magara'); }
    for (i = 0; i < 2; i++) if (!S['gaga' + i] && o.m > GAGA[i] - 3) { S['gaga' + i] = 1; return gagaSahnesi(i); }
    if (!S.y5 && o.m > 555) { S.y5 = 1; DV.olay('tasVer', { no: 5 }); }
  }
  function gagaSahnesi(i) {
    var o = D.oyuncu, f = yer(GAGA[i] - 1.8, 0, GAGA[i] + 1, 0);
    oynat([{ ad: 'gaga' + (i + 1), cekim: 'gaga' + (i + 1), gecis: 0.7, sure: i ? 3 : 4, enAz: i ? 2.6 : 3.4, feza: f, nokta: yer(GAGA[i], 0), bas: function () { DV.olay('tikTik', { no: i + 1 }); sonra(0.45, function () { hemen(i ? 'tikirti' : 'gaga'); }); /* çanta kıpırdarken */ } }], birak(0.8));
  }

  /* ---- YAPRAKLA SÜZÜLÜŞ ---- */
  function yaprakSahnesi() {
    S.yaprak = 1;
    oynat([{ ad: 'yaprak_atla', cekim: 'yaprak_atla', gecis: 0.8, sure: 3.2, enAz: 3.2, feza: yer(574.2, 0, 590, 0), bas: function () { sonra(0.4, function () { hemen('yaprak'); }); } }],
      function () { S.ucuyor = 1; D.mod = 'ucus'; D.kontrol = true; S.enT = D.t; S.ucT = D.t; kamera(null, 1.4); sonra(3.2, function () { soz('halka'); }); });
  }
  function inisSahnesi() {
    S.ucuyor = 0; S.indi = 1; if (!S.y6) { S.y6 = 1; DV.olay('tasVer', { no: 6 }); }
    binekFaz('anne', 'bekle');
    oynat([{ ad: 'yaprak_in', cekim: 'yaprak_in', gecis: 0.8, sure: 1.7, enAz: 1.5, feza: yer(790.5, 0, 800, 0) }], birak(0.8, function () { anaGec('dag'); }));
  }
  var halkaSay = 0;
  DV.on('halka', function () { halkaSay++; if (halkaSay === 3 || halkaSay === 7) sonra(0.5, function () { soz('ovgu', 3, true); }); });

  /* ---- ZİRVE: sürpriz ---- */
  var ZF = 957, ZT = 964; // Feza'nın ve annenin (pterodaktil) durduğu metre
  function zirveSahnesi() {
    S.zirve = 1; if (D.an !== 'zirve') anaGec('zirve');
    var f = yer(ZF, 0.7, ZT, 0), t = yer(ZT, 0, ZF - 3, 0.3), y = yer(ZF + 1.6, -1.1, ZF, 0.7), yt = yer(ZT - 2.4, -0.4, ZT, 0), an = yer(948.5, -6.5, ZT, 0), f2 = yer(ZT - 4.5, 0.5, ZT, 0);
    var fs = yer(ZT - 4.6, 1.3, ZF - 6, 0.6), ts = yer(ZT + 0.8, 0, ZF - 4, 0.4), ys = yer(ZT - 4.7, 0.1, ZF - 6, 0.3), as = yer(971, -6.5, ZT - 4.6, 1.3); // yuvanın (m966, r5) hemen önünde: yuva kenarı yüzleri kapatmaz
    var hf = Object.assign({}, fs);
    function a(ad, sure, o) { return Object.assign({ ad: ad, cekim: ad, gecis: 0.9, sure: sure, enAz: sure, feza: f, trex: t, yavru: y, anne: an }, o || {}); }
    oynat([
      a('zirve_varis', 4.8),
      a('zirve_canta', 5.6, { sakin: true, bas: function () { sonra(0.3, function () { hemen('canta'); }); sonra(3.0, function () { hemen('yavru_cik'); }); } }),
      a('zirve_ucus', 9, { ad: 'zirve_kanat', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.zirve_kanat ? 'zirve_kanat' : undefined, dokun: { tur: 'kanat', sayi: 3, enCok: 8, bekle: 2.6 }, bas: function () { hemen('anne2'); } }),
      a('zirve_ucus', 4, { sakin: true, bas: function () { sonra(1.0, function () { hemen('uctu'); }); } }),
      a('zirve_kavusma', 4, { sakin: true, yavru: yt }),
      a('zirve_oksa', 6, { dokun: { tur: 'oksa', sayi: 1, enCok: 5, bekle: 1.4 }, feza: f2, yavru: yt }),
      a('zirve_gokyuzu', D.trex.hal === 'yok' ? 2 : 11.5, { enAz: D.trex.hal === 'yok' ? 1 : 6, sakin: true, feza: f2, yavru: yt, bas: function () { sonra(D.trex.hal === 'yok' ? 1.2 : 3.6, function () { hemen('gokyuzu'); }); } }),
    ].concat(DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.zirve_in ? [a('zirve_in', 3.6, { gecis: 0.7, sakin: true, feza: fs, yavru: yt })] : [], [ // sırttan iniş görünür
      a('zirve_son', 5, { gecis: 0, sakin: true, feza: fs, trex: ts, yavru: ys, anne: as, isin: true, bas: function () { if (Math.hypot(D.oyuncu.m - fs.m, D.oyuncu.d - fs.d) > 0.4 || D.oyuncu.y > fs.y + 0.5) DV.moduller.oyuncu.isinla(fs.m, fs.d); if (DV.meyve && DV.meyve.bitir) DV.meyve.bitir(ys.x, ys.y, ys.z); sonra(0.6, function () { hemen('bitti2'); }); } }),
      /* 3. bölümü haber verir: uzaktaki yanardağ hık! der, halka duman üfler, Feza dönüp bakar */
      { ad: 'hik_bak', cekim: DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.hik_bak ? 'hik_bak' : undefined, gecis: 1.1, sakin: true, sure: 6, enAz: 6, feza: hf, trex: ts, yavru: ys, anne: as, nokta: BAK, bas: function () {
        var Yd = DV.yanardag; if (Yd && Yd.agiz) { Yd.agiz(iz); hf.bakX = iz.x; hf.bakZ = iz.z; if (Yd.hal) Yd.hal('bak'); } // dağ Feza'ya göre yer değiştirebilir: yönü o an alınır
        sonra(0.9, function () { dagHik('hik_son', 3.4); }); sonra(4.6, function () { if (S.istek) DV.olay('sahneIstek', Object.assign({}, S.istek, { feza: fs })); }); } } // sonra yine bize döner
    ]), function () { S.son = 1; D.mod = 'son'; D.kontrol = false; S.toplam = D.t - S.basT; DV.olay('yildiz', { sayi: D.meyve.yildiz || 1 }); DV.olay('bitti'); });
  }

  /* ---- başlangıç / atlama ---- */
  var BASLA = { veda: [9, -1.2, -60], yamac: [50, 0, 30], agaclar: [213, 0, 196], kopru: [289, 0, 272], nehir: [353, 0, 338], magara: [485, 0, 470], suzulus: [567, 0, 560], dag: [791, 0, 780], zirve: [936, 0, 920] };
  var SIRA = Object.keys(BASLA);
  var TAKMA = { golge: { an: 'veda', yer: [30, 0, -60] }, kaplumbaga: { an: 'nehir', yer: [363, 0, 345] }, yaprak: { an: 'suzulus' }, anne: { an: 'dag' }, bitis: { an: 'zirve', yer: [945, 0, 930] } };
  function durumKur(id, bas) {
    var b = bas || BASLA[id], o = D.oyuncu, r = D.trex, n = SIRA.indexOf(id), p = yer(b[0], b[1]), q = yer(b[2], 0);
    ogretBitir(); hizla(false); soylendi = {}; D.bakNokta = null; D.konusma = false; halkaSay = 0; D.siginak = D.agacDers = false; D.golgeTur = null; for (var i = 0; i < 6; i++) D.isik[i] = MAN[i].m < b[0];
    S = DV.senaryo.S = { veda: b[0] > 10, golge: n > 0, y2: n > 2, kapB: n > 4, kapV: n > 4, y4: n > 4, y5: n > 5, yaprak: n > 6, indi: n > 6, y6: n > 6, anneV: n > 7, ay: n > 7, gaga0: b[0] > 515, gaga1: b[0] > 537, dalisSay: n > 1 ? 3 : 0, ders: 0,
      dur: 0, sozT: D.t - 9, enM: b[0], enT: D.t, basT: D.t, anlar: {}, bekle: [] };
    DV.senaryo.istek = null;
    o.m = p.m; o.d = p.d; o.x = p.x; o.y = p.y; o.z = p.z; o.yon = Y.yon(p.m); o.hiz = 0; o.kucakta = false;
    r.m = q.m; r.d = 0; r.x = q.x; r.z = q.z; r.mesafe = o.m - r.m;
    anaGec(id); D.kontrol = true;
    DV.olay('isinla', { an: id, m: o.m, d: o.d, kucakta: false, trexM: r.m });
    if (id === 'dag') binekFaz('anne', 'bekle');
  }
  function anaGec(id) { D.an = id; D.mod = anMod(id); D.anT = 0; S.anlar[id] = D.t - S.basT; DV.olay('an', { id: id }); }
  function basla(id) {
    var t = TAKMA[id]; if (t) id = t.an;
    id = BASLA[id] ? id : 'veda'; D.basladi = true; D.binekFaz = D.binekAd = null; durumKur(id, t && t.yer); kamera(null, 0);
    if (id === 'veda' && !t) vedaSahnesi();
  }
  function basliga() { DV.olay('sifirla'); durumKur('veda'); D.basladi = false; D.an = D.mod = 'baslik'; D.kontrol = false; D.anT = 0; DV.olay('an', { id: 'baslik' }); kamera('baslik', 0); }
  DV.on('basla', function (v) { if (!D.basladi) basla(v && v.an); });
  DV.on('yeniden', function () { DV.olay('sifirla'); basla(); });
  DV.on('baslikaDon', basliga);
  DV.on('yakalandi', kap);
  DV.on('kalkti', function () { if (S.istek && S.istek.ad === 'kap') S.bitti = true; });
  DV.on('dalis', function (v) {
    if (D.an !== 'yamac' && D.an !== 'kopru') return;
    if (v.faz === 'uyari' || v.faz === 'in') S.dalT = D.t + 5; else if (v.faz === 'kac' || v.faz === 'kaptı') S.dalT = D.t + 1.4;
    if (v.faz === 'uyari') { S.dalisSay = (S.dalisSay || 0) + 1; if (S.dalisSay === 1) hemen('golge_kac'); else if (S.dalisSay < 4 && !S.ogret) { S.acil = true; soz('golge_kisa', 3); } }
    else if (v.faz === 'kac' && !S.ogret && S.dalisSay > 1 && S.dalisSay % 2 === 0) sonra(0.5, function () { soz('ovgu', 3, true); });
  });

  /* ---- ipucu: 6 sn duraklarsa sessiz işaret, 10 sn'de söz ---- */
  function ipucu(dt) {
    var o = D.oyuncu, saklan = D.siginak && D.golgeTur && D.golgeTur.faz !== 'uzak';
    if (!(D.kontrol && (D.mod === 'kesif' || D.mod === 'gizlilik') && o.hiz < 0.25 && !saklan)) { S.dur = 0; S.ip = 0; return; }
    S.dur += dt;
    if (S.dur > 5 && !S.ip) { S.ip = 1; var p = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 1, x: p.x, y: p.y, z: p.z }); }
    if (S.dur > 9 && S.ip === 1) { S.ip = 2; var r = yer(o.m + 4, 0); DV.olay('ipucu', { seviye: 2, x: r.x, y: r.y, z: r.z }); soz(D.mod === 'gizlilik' ? 'agac_kos' : 'parmak', 3); }
    if (S.dur > 24) { S.dur = 4; S.ip = 0; }
  }
  function kurtar() { // 12 sn koşmaya çalışıp ilerleyemiyorsa yolun ortasına al
    var o = D.oyuncu; if (D.mod === 'ucus') { S.enT = D.t; S.enM = o.m; return; }
    if (o.m > S.enM + 0.8 || !(o.hiz > 0.3 || D.mod === 'kovalamaca' || D.mod === 'binek')) { S.enM = Math.max(S.enM, o.m); S.enT = D.t; return; }
    if (D.t - S.enT > 2.5 && D.t - (S.sikT || -9) > 2.5) { S.sikT = D.t; DV.olay('sikisti', { m: o.m, d: o.d }); } // önce Feza kendisi hoplayıp kurtulur (oyuncu.js); ışınlama son çare
    if (D.t - S.enT < 14) return;
    S.enT = D.t; S.kurtarma = (S.kurtarma || 0) + 1; S.enM += 2.5; var p = yer(S.enM, 0);
    o.m = p.m; o.d = 0; o.x = p.x; o.y = p.y; o.z = p.z; DV.olay('isinla', { an: D.an, m: p.m, d: 0, kucakta: false, kurtarma: true });
  }

  /* ---- balık öğretimi: balık eldeyken pterodaktil yaklaşınca zaman yavaşlar (en çok 6 gerçek sn), "Balığı at!" ---- */
  function ogretBasla() {
    var O = S.ogret; O.acik = true; O.t = 0; O.eski = DV.ayar.hiz; DV.ayar.hiz = O.eski * 0.35; DV.olay('ogretAt', { basla: true });
    var ad = soylendi.balik_at ? 'at_balik' : 'balik_at'; if (hemen(ad, 3)) O.t = -Math.max(0, S.sozBit - sozSure(ad) - S.saat);
  }
  function ogretBitir() {
    var O = S && S.ogret; if (!O) return;
    if (O.acik) { DV.ayar.hiz = O.eski; DV.olay('ogretAt', { basla: false }); }
    if (S.sozler) S.sozler = S.sozler.filter(function (q) { return q[1] !== 'balik_at' && q[1] !== 'at_balik'; });
    S.ogret = null;
  }
  function ogretAdim(dt) {
    /* çanta doluysa yeni balık alınmaz, meyveAl gelmez: dağda (m 836) ve ırmakta (m 425) elinde balık varken uzun süredir atmadıysa yine hatırlat */
    var ha = D.an; if ((ha === 'dag' && D.oyuncu.m > 836 && D.oyuncu.m < 900 || ha === 'nehir' && D.oyuncu.m > 425 && D.oyuncu.m < 455) && !S.ogret && !S['hat_' + ha] && D.kontrol && D.meyve.atilabilir && D.t - (S.atT || 0) > 15) { S['hat_' + ha] = 1; S.ogret = { acik: false, t: 0 }; }
    var O = S.ogret; if (!O) return; O.t += dt / (DV.ayar.hiz || 1);
    if (!O.acik && D.t < (S.dalT || 0)) { O.t = Math.min(O.t, 1.5); return; } // önce dalış bitsin
    if (!O.acik) { if (D.meyve.atilabilir && O.t > 1 && (D.trex.ara < 6 || O.t > 2.5)) ogretBasla(); else if (O.t > 12) S.ogret = null; return; }
    if (DV.ayar.oto && O.t > 3) return DV.olay('atIstek', {});
    if (O.t > 6) { DV.olay('atIstek', { kendi: true }); ogretBitir(); }
  }
  DV.on('meyveAl', function () { if (!D.basladi) return; if (!S.balikSoz) { S.balikSoz = 1; soz('balik_al', 1, true); } if (D.mod === 'kovalamaca' && D.an === 'yamac' && !S.ogret && S.ders < 2) S.ogret = { acik: false, t: 0 };
    /* balığı unutmasın: ırmakta ve dağda birer kez, bir süredir hiç atmadıysa, yeniden "Balığı at!" + el */
    else if ((D.an === 'nehir' || D.an === 'dag') && !S.ogret && !S['hat_' + D.an] && D.kontrol && D.t - (S.atT || 0) > 18) { S['hat_' + D.an] = 1; S.ogret = { acik: false, t: 0 }; } });
  DV.on('meyveAt', function () { S.atT = D.t; if (!S.ogret) return; var kendi = S.ogret.acik && S.ogret.t > 6; ogretBitir(); S.ders = kendi ? S.ders + 1 : 2; });
  DV.on('atIstek', function (v) { if (v.kendi && S.ogret && S.ogret.acik) S.ogret.t = 7; });
  DV.on('meyveYer', function () { if (D.basladi && !S.kuyruk && !soylendi.balik_yedi) sonra(0.6, function () { hemen('balik_yedi'); }); });
  DV.on('tasAl', function (v) { if (D.basladi && !S.zirve && !S.ogret && (v.no === 1 || v.no === 3 || v.no === 6)) sonra(0.8, function () { soz('ovgu', 3, true); }); });
  DV.on('dostSelam', function (v) { if (D.basladi && !soylendi.dost_selam) kadrajBekle(function () { return !S.ogret && !S.kuyruk && D.kontrol && D.t > (S.dalT || 0) && S.saat > (S.sozBit || 0) + 0.3 && kadrajda(v.x, v.y, v.z, 60) && kv.y < 0.66; }, 9, function () { hemen('dost_selam'); }); }); // önceki bölümün dostları yol kenarında
  var ZIP = Y.engel('mantar');
  function mantarSoz(o) { // "Hop, zıpla!" mantara basmadan önce
    if (soylendi.mantar || S.ogret || D.mod !== 'kovalamaca' || S.saat < (S.sozBit || 0) + 0.2) return;
    for (var i = 0; i < ZIP.length; i++) { var u = (ZIP[i].m - 1 - o.m) / Math.max(3, o.hiz); if (u > 0.75 && u < 1.6 && Math.abs(o.d - ZIP[i].d) < 1.8) hemen('mantar'); }
  }

  function anKontrol(o) {
    var a = Y.anM(o.m), i = Y.ANLAR.indexOf(a), j = Y.ANLAR.indexOf(Y.an(D.an));
    if (i > j) { var md = D.mod; anaGec(a.id); if (S.kuyruk || S.bn) D.mod = md; }
  }

  DV.senaryo = { S: S, basla: basla, yer: yer, istek: null, YF: ZF, YT: ZT, GAGA: GAGA, gozNoktasi: function () { return yer(GAGA[0], 0); } };

  DV.modul('senaryo', {
    kur: function () { DV.on('hazir', function () { if (DV.kamera && DV.kamera.SAHNE) DV.kamera.SAHNE.dag_bak = dagCekim; if (DV.ayar.an && DV.ayar.an !== 'baslik') basla(DV.ayar.an); else basliga(); }); },
    guncelle: function (dt) {
      D.anT += dt; sozAdim(dt);
      if (!D.basladi) { dokundu = 0; DOK.length = 0; if (DV.ayar.oto && DV.ayar.an !== 'baslik' && D.anT > 1.5) basla(); return; }
      var o = D.oyuncu, i, dk = dokundu; dokundu = 0;
      for (i = S.bekle.length - 1; i >= 0; i--) { var b = S.bekle[i]; if ((b[0] -= dt) <= 0) { S.bekle.splice(i, 1); b[1](); } }
      if (S.son) return;
      if (S.kuyruk) {
        var a = S.kuyruk[S.sira]; S.adimT += dt; DOK.length = 0;
        if (dk && !a.dokun && !a.sakin && S.adimT > 0.8 && (S.dokunma = (S.dokunma || 0) + 1) >= 3) hizla(true);
        if (a.dokun ? dokunAdim(a, dt) : (S.adimT >= a.sure || (S.adimT >= a.enAz && S.bitti)) && !(S.sozler && S.sozler.length && S.adimT < a.sure + 8)) sonraki(); // sırada söz varsa sahne onu bekler
        return;
      }
      if (S.bn) { binekAdim(dt, o); if (!S.bn || S.bn.faz !== 'ust') return; }
      anKontrol(o); ipucu(dt); dolgu(o); cagriAdim(dt, o); kurtar(); ogretAdim(dt); mantarSoz(o); agacAdim(dt, o); magaraAdim(o); if (S.kuyruk) return;
      if (!S.canta && !S.golge && D.an === 'veda' && o.m > 19 && DV.kamera && DV.kamera.SAHNE && DV.kamera.SAHNE.canta_kipir) return cantaSahnesi();
      if (!S.golge && D.an === 'veda' && o.m > 32) return golgeSahnesi();
      var t = DV.meyve && DV.meyve.siradaki && DV.meyve.siradaki(); if (t && t.no === 0 && o.m > t.m - 12) soz('tas', 1, true);
      if (!S.kopSoz && D.an === 'kopru' && o.m > 290.5) { S.kopSoz = 1; hemen('kopru'); }
      if (!S.dag && D.an !== 'veda' && o.m > 337 && o.m < 352 && !S.ogret && (dagYolBos(o) && D.t > (S.dalT || 0) || o.m > 349)) return dagSahnesi();
      if (!S.kapB && o.m > 335) { S.kapB = 1; binekFaz('kaplumbaga', 'bekle'); }
      if (!S.kapV && o.m > 365.5) { S.kapV = 1; return bin('kaplumbaga'); }
      if (!S.yaprak && o.m > 571) return yaprakSahnesi();
      if (S.ucuyor && !S.hik && o.m > 662) { // bölümün bağı: kamera dağa döner, dağ ekrana girince hıçkırır
        var Yd = DV.yanardag; if (Yd && Yd.agiz) { Yd.agiz(iz); BAK.x = iz.x; BAK.y = iz.y; BAK.z = iz.z; D.bakNokta = BAK; }
        S.hikT = (S.hikT || 0) + dt; if ((S.hikT > 0.8 && kadrajda(BAK.x, BAK.y - 8, BAK.z)) || o.m > 744) { S.hik = 1; dagHik(S.dag && kayitli('hik_yine') ? 'hik_yine' : 'hik1', 3.6); }
      }
      if (S.ucuyor && (o.m >= 785.5 || D.t - S.ucT > 60)) return inisSahnesi();
      if (!S.anneV && D.an === 'dag' && o.m > 795) { S.anneV = 1;
        if (S.anneHazir) return bin('anne');
        return oynat([{ ad: 'anne_geliyor', cekim: 'anne_bin', gecis: 0.8, sure: 4, enAz: 0.3, feza: yer(797, 0, 788, -4), bas: function () { hemen('anne_geldi'); } }], function () { bin('anne'); }); }
      if (!S.ay && S.anneV && o.m > 836) { S.ay = 1; DV.olay('ayGokkusagi', {}); soz('ay'); }
      if (!S.zirve && !S.bn && o.m > 930) return zirveSahnesi();
    }
  });
})();
