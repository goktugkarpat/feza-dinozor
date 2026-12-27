/* Feza'nın yüzü: mimikler, bakış, göz kırpma, ağız. Sahibi: feza_yuz ajanı (SPEC4 §8). oyuncu.js her karede DV.yuz.kare(dt, B) çağırır.
   Herkes: DV.yuz.iste(ad, guc 0..1, sure sn) → kısa süreli duygu. Adlar: gulme kahkaha sasirma merak tedirgin odak rahat uykulu gururlu opucuk ufle raar.
   DV.yuz.bak(x, y, z, sure): gözler bir an oraya bakar. Dudak anlatıcı sözleriyle OYNAMAZ.
   Nasıl çalışır: duygu tarifi (kanal hedefleri) → her kanal kendi yayıyla yaklaşır: göz en önce, sonra kaş, sonra yanak ve ağız. Kare başına yeni nesne üretilmez. */
(function () {
  'use strict';
  var DR = DV.durum, PI = Math.PI, abs = Math.abs, kis = DV.kis, yaklas = DV.yaklas, rnd = Math.random;
  /* kanallar: [ad, yay hızı (1/sn), sönüm] */
  var KAN = [['gulme', 11, .82], ['kahkaha', 12, .78], ['sasirma', 15, .74], ['tedirgin', 9, .95], ['agiz_ac', 17, .9], ['goz_kis', 17, .9], ['goz_iri', 24, .8], ['kas_yukari', 17, .72], ['kas_cat', 14, .85], ['kas_ic', 12, .85],
    ['kas_L', 14, .75], ['kas_R', 14, .75], ['gulum_L', 9, .85], ['gulum_R', 8.4, .85], ['dudak_o', 13, .8], ['dudak_buz', 13, .8], ['burun_kir', 20, .7], ['yanak_sis', 12, .72]];
  var NK = KAN.length, NO = {}, X = new Float32Array(NK), H = new Float32Array(NK), HZ = new Float32Array(NK), I, W, D, S2 = [];
  for (I = 0; I < NK; I++) { NO[KAN[I][0]] = I; W = KAN[I][1]; S2.push(W * W, 2 * KAN[I][2] * W); }
  function T(o) { var a = new Float32Array(NK); for (var k in o) a[NO[k]] = o[k]; return a; }
  var DUY = {
    rahat: T({ gulum_L: .85, gulum_R: .78, goz_kis: .06 }),
    gulme: T({ gulme: .9, goz_kis: .16, kas_yukari: .14 }),
    kahkaha: T({ kahkaha: .95, goz_kis: .42, kas_yukari: .3, burun_kir: .12 }),
    sasirma: T({ sasirma: .95, goz_iri: .45, kas_yukari: .35 }),
    merak: T({ gulum_R: .5, gulum_L: .15, kas_L: .95, kas_R: .1, goz_iri: .3, dudak_buz: .12 }),
    tedirgin: T({ tedirgin: .85, kas_ic: .35, goz_iri: .3 }),
    odak: T({ kas_cat: .6, goz_kis: .3, dudak_buz: .22, gulum_L: .4, gulum_R: .25 }),
    uykulu: T({ gulum_L: .5, gulum_R: .5, kas_yukari: .35, kas_ic: .15 }),
    gururlu: T({ gulum_L: 1.05, gulum_R: .9, goz_kis: .45, kas_yukari: .5 }),
    opucuk: T({ dudak_buz: 1, goz_kis: .55, kas_yukari: .45 }),
    ufle: T({ dudak_o: .75, yanak_sis: .55, kas_yukari: .35, goz_kis: .15 }),
    raar: T({ kahkaha: .75, agiz_ac: .35, kas_cat: .85, burun_kir: .9, goz_iri: .1 }),
    kacis: T({ gulme: .62, agiz_ac: .16, goz_iri: .22, kas_yukari: .34 }),            // heyecanlı kaçış: korku değil oyun
    tut: T({ yanak_sis: 1.05, goz_kis: .4, kas_yukari: .45, dudak_buz: .12 }),        // gülmemeye çalışır
    gizli: T({ gulum_L: .45, gulum_R: .35, goz_iri: .35, kas_yukari: .3, kas_ic: .15, dudak_buz: .15 }),
    hayran: T({ gulme: .45, sasirma: .28, goz_iri: .5, kas_yukari: .6, kas_ic: .2 }), // ağzı hafif açık, gözleri parlar
    sis: T({ dudak_o: .5, gulum_L: .5, gulum_R: .5, goz_kis: .1, kas_yukari: .25 }),  // "şşş"
    hapsirik: T({ kahkaha: .7, goz_kis: .8, burun_kir: .8, kas_yukari: .2 })
  };
  function ekle(ad, g) { var a = DUY[ad]; if (!a || g <= 0) return; for (var i = 0; i < NK; i++) H[i] += a[i] * g; }
  /* istek: başkasının istediği duygu, yumuşak girer çıkar */
  var IS = { ad: '', guc: 1, t: 9, sure: 0, w: 0 }, BI = { v: null, t: 0 };
  /* göz: kırpma, sıçrama, ilgi */
  var KR = { t: 9, bekle: 1.4, iki: 0, yavas: 0 }, SC = { t: 0, x: 0, y: 0, tur: 0 }, bx = 0, by = 0, yx = 9, yy = 9, yv = 9, BUR = { t: 9, bekle: 5 }, ZP = { v: false, t: 9, in_: 9 }, nefes = 0, asi = 0, asiH = 0, asiT = 0, uyku = 0, sonKap = 0;
  var MESH = [], UV = null, UV0 = null, UVY = null, OLC = 1, KEM = null, TERS = null, kur_ = false, mM = null, mT = null, vG = null, vT = null, ILGI = null;
  var ADR = null, KP = null; // ADR: kanal → biçim numarası; KP: kapak aralığı payı
  function kur(grup) {
    kur_ = true; mM = new THREE.Matrix4(); mT = new THREE.Matrix4(); vG = new THREE.Vector3(); vT = new THREE.Vector3(); ILGI = new THREE.Vector3(); BI.v = new THREE.Vector3();
    GR = grup; qP = new THREE.Quaternion(); qD = new THREE.Quaternion(); qG = new THREE.Quaternion(); qE = new THREE.Quaternion(); vX = new THREE.Euler(); KV.b = new THREE.Vector3(); KV.q = new THREE.Vector3(); vK = new THREE.Vector3(); vL = new THREE.Vector3(); vM = new THREE.Vector3();
    grup.traverse(function (n) { if (n.isBone && /^(kalca|sac|canta|gogus|bas|(kol|onkol|el|uyluk|baldir)_[LR])$/.test(n.name)) { KM[n.name] = n; YAZ[n.name] = { b: n.quaternion.clone(), q: n.quaternion.clone(), var_: false }; } });
    grup.traverse(function (n) {
      var d = n.morphTargetDictionary; if (!n.isMesh || !d || d.gulme === undefined) return; MESH.push(n);
      if (KEM || !n.isSkinnedMesh) return;
      for (var i = 0; i < n.skeleton.bones.length; i++) if (n.skeleton.bones[i].name === 'bas') { KEM = n.skeleton.bones[i]; TERS = n.skeleton.boneInverses[i]; }
      ADR = KAN.map(function (k) { return d[k[0]] === undefined ? -1 : d[k[0]]; }); var u = n.userData || {}; KP = KAN.map(function (k) { return u.kapak && u.kapak[k[0]] || 0; });
      if (u.goz) { UV = n.geometry.attributes.uv; UV0 = Float32Array.from(UV.array); UVY = [u.goz.gozL, u.goz.gozR]; OLC = u.gozOlcek; UV.setUsage(THREE.DynamicDrawUsage); }
    });
  }
  function yazIris(x, y, v) { // x: +sola (Feza'nın), y: yukarı, v: içe dönme; metre
    if (!UV || (abs(x - yx) < 1.2e-4 && abs(y - yy) < 1.2e-4 && abs(v - yv) < 1.2e-4)) return; yx = x; yy = y; yv = v; UV.clearUpdateRanges();
    for (var g = 0; g < 2; g++) { var a = UVY[g][0] * 2, n = UVY[g][1] * 2, dx = (x + (g ? v : -v)) * OLC, dy = y * OLC, u = UV.array; for (var i = a; i < a + n; i += 2) { u[i] = UV0[i] - dx; u[i + 1] = UV0[i + 1] + dy; } UV.addUpdateRange(a, n); }
    UV.needsUpdate = true;
  }
  /* sahnenin anlamı → duygu (1. bölümdeki anlar korunur) */
  function duyguSec(B) {
    var a = B.sahne, h = B.hal, th = kis(DR.trex.tehdit || 0, 0, 1), dc, t = DR.t;
    if (a === 'yuva_oksa' && B.oksa > .3) { ekle('gulme', .7); ekle('kahkaha', .3); }
    else if (B.sustur) { if (B.sus > .5) ekle('sis', 1); else ekle('gulme', .9); }
    else if (a === 'kutuk_goz' && B.st < 2.6) ekle('sasirma', 1);
    else if (a === 'yumurta_catla' && B.faz >= 1) { dc = t - B.cik; if (t - B.tik < .9 || (dc > 0 && dc < 1.5)) ekle('sasirma', .95); else if (dc >= 1.5) { ekle('kahkaha', .8); ekle('gulme', .15); } else ekle('hayran', 1); }
    else if ((a === 'kucakla' || a === 'yuva_kucak') && B.st > .8) { ekle('gururlu', .45); ekle('gulme', .55); }
    else if (B.tut > 0) ekle('tut', 1);
    else if (h === 'heykel') { if (B.gul > 0 || B.gidik > 0) ekle('kahkaha', 1); else { ekle('gulme', .35); ekle('tut', .35); ekle('odak', .2); } }
    else if (B.tek === 'raaar' || B.ust === 'raaar') ekle('raar', 1);
    else if (KV.w > .3) { if (KV.t < 1.4) ekle('sasirma', 1); else { ekle('kahkaha', .95); ekle('gulme', .05); } }
    else if (h === 'bin') { var q = .5 + .5 * Math.sin(t * .9); ekle('kahkaha', .55 + .4 * q); ekle('gulme', .35 * (1 - q)); }
    else if (a === 'hapsirik') ekle('hapsirik', .8 + .2 * Math.sin(t * 14));
    else if (a === 'yuva_son') { if (B.st % 5 < 2) ekle('kahkaha', .75); else { ekle('gururlu', .45); ekle('gulme', .55); } }
    else if (a === 'veda' && B.st > 2.2) { ekle('gururlu', .35); ekle('rahat', .65); H[NO.kas_ic] += .25; H[NO.kas_yukari] += .25; } // küçük dostuna sevgiyle bakar
    else if (h === 'kay' || h === 'suzul' || h === 'gidik') ekle('kahkaha', 1);
    else if (h === 'gayzer') { if (B.keyif > 0) ekle('kahkaha', 1); else ekle('sasirma', 1); }
    else if (B.keyif > 0) { ekle('kahkaha', .85); ekle('gulme', .1); }
    else if (a === 'halka' || a === 'gok_golge' || a === 'hik_bak') ekle('hayran', .8);
    else if (a === 'tikac_bak' || a === 'patlama' || a === 'kavusma') ekle('hayran', 1);
    else if (a === 'plaka' || a === 'kopru') { ekle('sasirma', .6); ekle('hayran', .4); }
    else if (a === 'yumurta_catla') ekle('hayran', 1);
    else if (a === 'trex_cikis' || B.tek === 'sasir') ekle('sasirma', 1);
    else if (a === 'kutuk_goz' || a === 'yuva_varis' || a === 'yuva_gerilim') { ekle('tedirgin', .4); ekle('gizli', .6); }
    else if (B.sus > .5) ekle('sis', 1);
    else if (h === 'egil' || h === 'emekle') ekle('gizli', 1);
    else if (B.zip) { ekle('kahkaha', .8); ekle('sasirma', .12); }
    else if (B.mod === 'kovalamaca') { ekle('kacis', 1 - th * .25); ekle('sasirma', th * .22); }
    else if (B.mod === 'gizlilik') { ekle('gizli', .8); ekle('rahat', .2); }
    else if (B.hiz > 2.6) { ekle('gulme', .75); ekle('rahat', .2); }
    else { var c = (t * .11) % 1; if (c > .78) ekle('merak', 1); else ekle('rahat', 1); }
  }
  /* bakılacak ilginç şey: sıradaki kemik/yıldız, yavru, kovalayan */
  function ilgiSec(B, kx, ky, kz) {
    var r = rnd(), Tx = DR.trex, k, L, i, e, u, en = 1e9, v = DR.yavru;
    if ((DV.bolum < 4 || Tx.bas) && B.mod === 'kovalamaca' && Tx.hal !== 'yok' && Tx.mesafe < 26 && r < .22 + .3 * (Tx.tehdit || 0)) { SC.tur = 2; return; }
    if (r < .72 && DV.meyve) {
      for (k = 0; k < 2; k++) { L = k ? DV.meyve.taslar : DV.meyve.meyveler; if (L) for (i = 0; i < L.length; i++) { e = L[i]; if (e.alindi || !(e.m > DR.oyuncu.m + .8 && e.m < DR.oyuncu.m + 11) || !(e.x || e.z)) continue; u = Math.hypot(e.x - kx, e.z - kz); if (u < en) { en = u; ILGI.set(e.x, (e.y || ky) + .1, e.z); } } }
      if (en < 11) { SC.tur = 1; return; }
    }
    if (r < .8 && v && (v.x || v.z) && v.hal !== 'yumurta' && !DR.oyuncu.kucakta) { u = Math.hypot(v.x - kx, v.z - kz); if (u < 5) { ILGI.set(v.x, v.y + .3, v.z); SC.tur = 1; return; } }
    SC.tur = 0; SC.x = (rnd() - .5) * .0050; SC.y = (rnd() - .55) * .0028;
  }
  var tepe = 0; // kamera yukarıdan bakınca kaşlar çatık görünür: iç uçlar kalkar
  function goz(dt, B) {
    var hx = 0, hy = 0, ver = .0008, var_ = false, once = SC.x, d; KEM.updateWorldMatrix(true, false); mM.multiplyMatrices(KEM.matrixWorld, TERS); vG.set(0, .985, .09).applyMatrix4(mM);
    mT.copy(mM).invert(); vT.copy(DV.ctx.kamera.position).applyMatrix4(mT); vT.y -= .985; d = Math.hypot(vT.x, vT.z); tepe = vT.z > 0 ? DV.yum(.12, .75, Math.atan2(vT.y, Math.max(d, .1))) : 0; // başın kendi eğikliğiyle birlikte
    SC.t -= dt; if (BI.t > 0) BI.t -= dt;
    if (SC.t <= 0) { SC.t = B.hiz > 2.6 ? .5 + rnd() * .9 : .7 + rnd() * 1.7; ilgiSec(B, vG.x, vG.y, vG.z); if (SC.tur === 2) SC.t = .55 + rnd() * .3; if (rnd() < .16 && KR.t > .6) KR.bekle = 0; }
    if (BI.t > 0) { vT.copy(BI.v); var_ = true; }
    else if (KV.kam > .5) { vT.copy(DV.ctx.kamera.position); var_ = true; }
    else if (B.hedefVar) { vT.copy(B.hedef); var_ = true; }
    else if (B.kam > .3) { vT.copy(DV.ctx.kamera.position); var_ = true; }
    else if (SC.tur === 2 && (DV.bolum < 4 || DR.trex.bas)) { vT.set(DR.trex.x, DR.trex.y + 1.6, DR.trex.z); if (DR.trex.bas && DR.trex.bas.isVector3) vT.copy(DR.trex.bas); var_ = true; }
    else if (SC.tur === 1) { vT.copy(ILGI); var_ = true; }
    if (var_) {
      mM.invert(); vT.applyMatrix4(mM); vT.x -= 0; vT.y -= .985; vT.z -= .05; d = Math.hypot(vT.x, vT.z); var ya = Math.atan2(vT.x, vT.z), pi_ = Math.atan2(vT.y, Math.max(d, .05));
      // Kovalayan arkadaş omuzun gerisinde kaldığında gözler tekrar yola dönsün.
      if (DV.bolum>=4 && abs(ya)>1.05) { var gor = 1-DV.yum(1.05,1.94,abs(ya));ya*=gor;pi_*=gor; }
      hx = Math.sin(kis(ya, -1.2, 1.2)) * .0125; hy = Math.sin(kis(pi_, -.9, .9)) * .0095; ver = kis(.0012 / Math.max(d, .2) * 1.6, .0006, .0030);
      if (abs(ya) < .5) { hx += SC.x * .25; hy += SC.y * .25; }
    } else { hx = SC.x + kis(B.oy || 0, -.8, .8) * .0085; hy = SC.y - kis(B.op || 0, -.6, .6) * .006; }
    hx = kis(hx, -.0088, .0088); hy = kis(hy, -.0052, .0050);
    d = Math.hypot(hx - bx, hy - by); if (d > .0075 && KR.t > 1.1 && rnd() < .06) KR.bekle = 0;     // büyük bakış değişiminde kırpar
    if (B.ani) { bx = hx; by = hy; } else { bx = yaklas(bx, hx, 26, dt); by = yaklas(by, hy, 24, dt); }
    yazIris(bx, by, ver);
  }
  function kirp(dt, B) { // 0..1, doğal göz kırpma: hızlı kapanır, biraz yavaş açılır
    KR.t += dt; KR.bekle -= dt; var s = 1 + KR.yavas;
    if (KR.bekle <= 0 && KR.t > .2 * s) { KR.t = 0; KR.yavas = uyku > .3 ? 2.2 : 0; if (KR.iki) { KR.iki = 0; KR.bekle = 2 + rnd() * 3; } else if (rnd() < .16) { KR.iki = 1; KR.bekle = .26; } else KR.bekle = (B.mod === 'kovalamaca' ? 2.6 : 1.9) + rnd() * 3.4; }
    var t = KR.t / s; return t < .055 ? t / .055 : t < .085 ? 1 : t < .2 ? 1 - DV.yum(.085, .2, t) : 0;
  }
  /* beden canlılığı: gerçek harekete göre yaylanan saç ve çanta, dönüşte açılan kollar, duruşta öne salınan gövde. Klipteki salınımın üstüne biner.
     Yay [açısal hız, sönüm]: sacY saçın yana, sacD aşağı yukarı · canY, canD çanta · don dönüş gücü (artı = kendi sağına) · one gövde öne arkaya */
  var KM = {}, YAZ = [], GR = null, qP = null, qD = null, qE = null, qG = null, vX = null, BY = { x: 0, y: 0, z: 0, yon: 0, vy: 0, h: 0, var_: false },
    YL = { sacY: [0, 0, 15, .20], sacD: [0, 0, 17, .20], canY: [0, 0, 13, .24], canD: [0, 0, 15, .26], don: [0, 0, 9, .8], one: [0, 0, 11, .42] };
  function yay(a, hedef, dt) { var n = dt > .02 ? 2 : 1, h = dt / n; while (n--) { a[1] += ((hedef - a[0]) * a[2] * a[2] - 2 * a[3] * a[2] * a[1]) * h; a[0] += a[1] * h; } return a[0]; }
  function cevir(ad, x, y, z) { // gövde eksenlerinde ek dönüş (x öne eğ, y sola dön, z sağa yatır)
    var k = KM[ad]; if (!k || abs(x) + abs(y) + abs(z) < .002) return; k.parent.updateWorldMatrix(true, false); qP.setFromRotationMatrix(k.parent.matrixWorld).premultiply(qG);
    if (EY) { var c_ = Math.cos(EY), s_ = Math.sin(EY), x0 = x; x = x0 * c_ + z * s_; z = -x0 * s_ + z * c_; } qD.setFromEuler(vX.set(x, y, z)); k.quaternion.premultiply(qP).premultiply(qD).premultiply(qP.invert()); k.quaternion.normalize(); YAZ[ad].q.copy(k.quaternion);
  }
  /* EY: gövdenin kalçadan ek dönüşü. KV: kavuşma sevinci (w dönme oranı, t süre, yon hangi yandan, kam başı kameraya, al alkış, yn eller yanakta, pos/b/q zıplama yedeği) */
  var EY = 0, KV = { don: 0, w: 0, t: 0, yon: 0, kam: 0, al: 0, yn: 0, hop: 0, var_: false, b: null, q: null }, BK = { w: 0, t: 0, sev: 0, tut: 0, el: 0, ok: 0, say: 0 };
  function basAci() { KEM.updateWorldMatrix(true, false); mT.multiplyMatrices(KEM.matrixWorld, TERS); vL.set(0, 0, 1).transformDirection(mT).applyQuaternion(qG); return Math.atan2(vL.x, vL.z); }
  function basDuz(yaw, pit, w) { // başı gövde eksenlerinde verilen yöne w kadar çevirir (önce yana, sonra dik)
    var e = EY; EY = 0; cevir('bas', 0, DV.aciFark(basAci(), yaw) * w, 0); basAci(); vK.set(Math.sin(yaw) * Math.cos(pit), -Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); EY = e;
    qD.setFromUnitVectors(vL, vK); qE.identity().slerp(qD, w); var k = KM.bas; qP.setFromRotationMatrix(k.parent.matrixWorld).premultiply(qG); k.quaternion.premultiply(qP).premultiply(qE).premultiply(qP.invert()).normalize(); YAZ.bas.q.copy(k.quaternion);
  }
  function hopla(h) { // bütün beden h metre yükselir
    var k = KM.kalca; if (!k || !h) return; qP.setFromRotationMatrix(k.parent.matrixWorld).invert(); vK.set(0, h / GR.matrixWorld.getMaxScaleOnAxis(), 0).applyQuaternion(qP); k.position.add(vK); KV.q.copy(k.position); KV.var_ = true;
  }
  /* yavru annesine kavuşunca: yarı kameraya döner; önce şaşırır (eller yanakta), sonra kahkaha, alkış ve hoplama */
  function kavusma(dt, B, t) {
    var a = B.sahne, o = DR.oyuncu, ac = !o.kucakta && B.hal !== 'uzan' && ((a === 'yuva_kavusma' && B.st > 1.7) || a === 'yuva_besle' || (a === 'sevinc' && B.st > .6) || (a === 'aileler' && B.st > 4) || (a === 'zirve_ucus' && B.st > 1) || a === 'zirve_kavusma');
    KV.w = yaklas(KV.w, ac ? 1 : 0, ac ? 3.2 : 4.5, dt); if (KV.w < .01) { KV.w = KV.t = KV.yon = KV.kam = KV.al = KV.yn = 0; return; }
    if (ac) KV.t += dt; var k = DV.ctx.kamera.position, aci = DV.aciFark(o.yon, Math.atan2(k.x - o.x, k.z - o.z)); if (!KV.yon) KV.don = 0; if (!KV.yon || abs(aci) < 2.9) KV.yon = aci < 0 ? -1 : 1; else if (aci * KV.yon < 0) aci += KV.yon * 2 * PI;
    var don = kis(abs(aci) - .62, 0, 1.75) * (aci < 0 ? -1 : 1), ku = B.tek === 'raaar', dv = KV.t % 4.6, serb = !B.tek && !B.ust;
    KV.don = yaklas(KV.don, don, 7, dt); cevir('kalca', 0, KV.don * KV.w, 0); EY = KV.don * KV.w;
    KV.yn = yaklas(KV.yn, serb && KV.t < 1.5 ? 1 : 0, 9, dt); KV.al = yaklas(KV.al, serb && KV.t > 1.6 && (KV.t < 5 || dv < 2.4) ? 1 : 0, 9, dt);
    KV.kam = yaklas(KV.kam, KV.t > .5 && (ku || KV.t < 4.2 || dv < 3.2) ? 1 : 0, 5, dt); // arada dönüp anneyle yavruya bakar
    var sal = Math.sin(t * 3.4); cevir('gogus', -.05 * KV.al, 0, .08 * sal * KV.al); var h = Math.max(0, Math.sin(t * 9.4)) * KV.al * KV.w;
    if (h > .02) { cevir('uyluk_L', -.42 * h, 0, 0); cevir('uyluk_R', -.42 * h, 0, 0); cevir('baldir_L', .75 * h, 0, 0); cevir('baldir_R', .75 * h, 0, 0); hopla(.10 * h); }
    var bh = EY + kis(aci - EY, -.95, .95), pt = kis(-Math.atan2(k.y - o.y - .95, Math.max(Math.hypot(k.x - o.x, k.z - o.z), .5)), -.3, .1); if (KV.kam > .02) basDuz(bh, pt, KV.kam * KV.w); if (KV.al > .05) cevir('bas', 0, 0, -.07 * sal * KV.al);
    var c = .5 + .5 * Math.sin(t * 20);
    for (var i = -1; i <= 1; i += 2) { var y = i < 0 ? 'R' : 'L';
      if (KV.yn > .02) { yonlendir('kol_' + y, 'onkol_' + y, i * .42, -.62, .66, KV.yn * KV.w); yonlendir('onkol_' + y, 'el_' + y, -i * .42, .9, .05, KV.yn * KV.w); }
      if (KV.al > .02) { yonlendir('kol_' + y, 'onkol_' + y, i * (.30 + .16 * c), -.50, .78, KV.al * KV.w); yonlendir('onkol_' + y, 'el_' + y, -i * (.68 - .50 * c), .64, .56, KV.al * KV.w); }
    }
  }
  /* dinozor sırtında: eğilir, tutunur, sevgiyle okşar, el sallar (klibin kendi "kollar havada" sevincine dokunmaz) */
  function binek(dt, B, t) {
    BK.w = yaklas(BK.w, B.hal === 'bin' && !B.tek ? 1 : 0, 5, dt); if (BK.w < .01) { BK.w = BK.t = BK.tut = BK.el = BK.ok = 0; return; } BK.t += dt;
    var o = DR.oyuncu, sl = kis(o.salin || 0, -1, 1), w = BK.w, p = BK.t % 9.5, zp = abs(Math.sin(t * 5.24));
    KM.el_R.updateWorldMatrix(true, false); vK.setFromMatrixPosition(KM.el_R.matrixWorld); // klibin kendi pozu: kollar havadaysa karışma
    vL.setFromMatrixPosition(KM.kol_R.matrixWorld); BK.sev = yaklas(BK.sev, vK.y > vL.y ? 1 : 0, 10, dt); var s = w * (1 - BK.sev);
    BK.ok = yaklas(BK.ok, p > 3 && p < 5.2 ? 1 : 0, 6, dt); BK.el = yaklas(BK.el, p > 6.6 && p < 8.6 ? 1 : 0, 6, dt); BK.tut = yaklas(BK.tut, 1 - Math.max(BK.ok, BK.el), 7, dt);
    cevir('gogus', (.10 + .05 * zp + .16 * BK.ok) * s - .06 * BK.el * s, -.18 * BK.ok * s, (.24 * sl + .05 * Math.sin(t * 2.6)) * w); cevir('bas', (-.10 + .10 * BK.ok) * s, -.35 * BK.el * s + .16 * Math.sin(t * .9) * BK.tut * s, (-.13 * sl + .06 * Math.sin(t * 2.6 - .6)) * w);
    if (s < .02) return;
    if (!o.kucakta) { yonlendir('kol_L', 'onkol_L', .30, -.62, .62, s); yonlendir('onkol_L', 'el_L', -.22, -.42 + .08 * zp, .86, s); } // sol el hep tutunur
    yonlendir('kol_R', 'onkol_R', -.30, -.62, .62, s * BK.tut); yonlendir('onkol_R', 'el_R', .22, -.42 + .08 * zp, .86, s * BK.tut);
    var ps = Math.sin(t * 8); yonlendir('kol_R', 'onkol_R', -.55, -.80, .42, s * BK.ok); yonlendir('onkol_R', 'el_R', -.18, -.80 + .28 * ps, .50 + .2 * ps, s * BK.ok); // pat pat okşar
    yonlendir('kol_R', 'onkol_R', -.95, .34, .05, s * BK.el); yonlendir('onkol_R', 'el_R', -.35 + .45 * Math.sin(t * 9), 1, .15, s * BK.el);
  }
  var vK = null, vL = null, vM = null, RZ = 0, SV = 0, KY = 0, KYT = 0, yanD = 0, sonD = 0;
  function yonlendir(ad, alt, x, y, z, w) { // ad kemiğini, alt kemiğe giden yön (x,y,z) (gövde eksenleri) olacak biçimde w kadar çevirir
    var k = KM[ad], c = KM[alt]; if (!k || !c || w < .01) return; k.parent.updateWorldMatrix(true, false); k.updateMatrixWorld(true);
    vK.setFromMatrixPosition(k.matrixWorld); vL.setFromMatrixPosition(c.matrixWorld).sub(vK).normalize(); vM.set(x * Math.cos(EY) + z * Math.sin(EY), y, -x * Math.sin(EY) + z * Math.cos(EY)).normalize().transformDirection(GR.matrixWorld);
    qD.setFromUnitVectors(vL, vM); qE.identity().slerp(qD, kis(w, 0, 1)); qP.setFromRotationMatrix(k.parent.matrixWorld); k.quaternion.premultiply(qP).premultiply(qE).premultiply(qP.invert()).normalize(); YAZ[ad].q.copy(k.quaternion);
  }
  function beden(dt, B) {
    if (!GR || !KM.gogus) return; var o = DR.oyuncu, ad, k, i;
    for (ad in KM) { k = YAZ[ad]; if (k.var_ && k.q.equals(KM[ad].quaternion)) KM[ad].quaternion.copy(k.b); k.b.copy(KM[ad].quaternion); k.q.set(0, 0, 0, 0); k.var_ = true; } // klip bu karede yazmadıysa eski eki geri al
    if (KV.var_) { if (KV.q.equals(KM.kalca.position)) KM.kalca.position.copy(KV.b); KV.var_ = false; } KV.b.copy(KM.kalca.position); EY = 0;
    if (dt <= 0) return;
    var dx = o.x - BY.x, dy = o.y - BY.y, dz = o.z - BY.z, atla = !BY.var_ || B.ani || dx * dx + dy * dy + dz * dz > 1.2, vy = dy / dt, w = DV.aciFark(BY.yon, o.yon) / dt, v = o.hiz || 0, iv = (v - BY.h) / dt, ivy = (vy - BY.vy) / dt;
    BY.x = o.x; BY.y = o.y; BY.z = o.z; BY.yon = o.yon; BY.h = v; BY.vy = vy; BY.var_ = true;
    if (atla) { for (ad in YL) YL[ad][0] = YL[ad][1] = 0; BY.vy = 0; return; }
    /* yana savrulma ≈ hız × dönüş; yol dışına çıkıp girmeler sınırlı */
    var yana = kis(-w * Math.max(v, 1.2) * .11, -1, 1), hava = kis(ivy * .010, -1.2, 1.2), g = B.ani ? 0 : 1;
    yay(YL.sacY, yana * .55, dt); yay(YL.sacD, -hava * .30 - kis(vy * .05, -.3, .3), dt); yay(YL.canY, yana * .30, dt); yay(YL.canD, -hava * .22 - kis(vy * .04, -.2, .2), dt);
    var kosar = (B.hal === 'kos' || B.hal === 'yuru' || B.hal === 'su') && !B.sahne && !B.tek; yay(YL.don, kosar ? yana : 0, dt); yay(YL.one, kosar || B.hal === 'dur' ? kis(-iv * .012, -.13, .16) : 0, dt);
    GR.updateWorldMatrix(true, false); qG.setFromRotationMatrix(GR.matrixWorld).invert(); var d = kis(YL.don[0], -1, 1), a = abs(d);
    if (a > .02 || abs(YL.one[0]) > .01) {
      cevir('gogus', kis(YL.one[0], -.14, .2), 0, d * .10); cevir('bas', -YL.one[0] * .5, 0, -d * .05);
      if (!B.ust && B.hal !== 'su') { cevir('kol_R', 0, 0, -(d < 0 ? .62 : .22) * a); if (!o.kucakta) cevir('kol_L', 0, 0, (d > 0 ? .62 : .22) * a); } // dış kol uçak kanadı gibi açılır
    }
    /* kamera öndeyken omzunun üstünden geriye bakışta yüzü saklanmasın: baş en çok ~40 derece döner, gerisini gözler tamamlar */
    var kon = DV.kamera && DV.kamera.on || 0;
    if (kon > .3 && KEM && B.hal === 'kos') { KEM.updateWorldMatrix(true, false); mT.multiplyMatrices(KEM.matrixWorld, TERS); vL.set(0, 0, 1).transformDirection(mT).applyQuaternion(qG); var ky = Math.atan2(vL.x, vL.z), fz = abs(ky) - .7; if (fz > 0) cevir('bas', 0, -(ky > 0 ? 1 : -1) * Math.min(fz, 1.7) * kon, 0); }
    /* rüzgâr: yaprakla süzülürken, uçarken, kayarken saç arkaya savrulup titrer */
    var t = DR.t, h = B.hal; RZ = yaklas(RZ, h === 'suzul' ? 1 : h === 'asili' ? .7 : h === 'kay' ? .6 : h === 'bin' && DR.oyuncu.y > 60 ? .8 : 0, 4, dt);
    if (RZ > .02) { YL.sacD[1] += RZ * dt * (26 + 34 * Math.sin(t * 13) + 20 * Math.sin(t * 21.7)); YL.sacY[1] += RZ * dt * 30 * Math.sin(t * 9.3); }
    /* kaydırak: olukta yana yatar, ayaklarını sevinçle sallar, ara sıra boş kolunu havaya atar */
    KY = yaklas(KY, h === 'kay' ? 1 : 0, 6, dt); yanD = yaklas(yanD, kis((o.d - sonD) / dt, -5, 5), 8, dt); sonD = o.d;
    if (KY > .02) {
      KYT += dt; var kl = KY * DV.yum(.9, 1.3, KYT % 4.2) * (1 - DV.yum(3, 3.5, KYT % 4.2)), ay = Math.sin(t * 9); d = kis(yanD * .16, -.4, .4) * KY;
      cevir('gogus', -.10 * KY + .04 * Math.sin(t * 4.1) * KY, 0, d * .7); cevir('bas', .06 * KY, 0, -d * .3); cevir('uyluk_L', -.16 * KY * (1 + ay), 0, 0); cevir('uyluk_R', -.16 * KY * (1 - ay), 0, 0);
      // Tahtadan inerken selamı yumuşakça bırak, koşu kolunu yukarıya ters çevirme.
      if (DV.bolum === 5) kl *= DV.yum(.12, .90, DV.yaris45?.surf || 0);
      yonlendir('kol_R', 'onkol_R', -.55, .9, .1, kl); yonlendir('onkol_R', 'el_R', -.2 + .35 * Math.sin(t * 8), 1, .1, kl);
    } else KYT = 0;
    kavusma(dt, B, DR.t); binek(dt, B, DR.t);
    /* yavru çantadan çıkıp kanat denerken: ellerini göğsünde birleştirip iki yana sallanır */
    var a2 = B.sahne; SV = yaklas(SV, !o.kucakta && !B.tek && !B.ust && h === 'dur' && B.st > 2.4 && a2 === 'zirve_kanat' ? 1 : 0, 5, dt);
    if (SV > .02) {
      var sl = Math.sin(t * 2.6), hp = abs(Math.sin(t * 5.2)); cevir('gogus', .05 * SV, 0, .09 * sl * SV); cevir('bas', -.06 * SV, 0, .12 * SV * Math.sin(t * 2.6 - .5));
      for (i = -1; i <= 1; i += 2) { ad = i < 0 ? 'R' : 'L'; yonlendir('kol_' + ad, 'onkol_' + ad, i * .32, -.85, .48 + .06 * hp, SV); yonlendir('onkol_' + ad, 'el_' + ad, -i * .62, .55 + .08 * hp, .52, SV); }
    }
    cevir('sac', kis(YL.sacD[0], -.5, .4), 0, kis(YL.sacY[0], -.5, .5)); cevir('canta', kis(YL.canD[0], -.28, .22), kis(YL.canY[0] * .5, -.2, .2), kis(YL.canY[0], -.3, .3));
  }
  function kare(dt, B) {
    if (!MESH.length) return; dt = Math.min(dt, .05); var i, k, w, t = DR.t; for (i = 0; i < NK; i++) H[i] = 0;
    beden(dt, B);
    duyguSec(B);
    /* istek üstüne biner */
    IS.t += dt; IS.w = yaklas(IS.w, IS.t < IS.sure ? IS.guc : 0, IS.t < IS.sure ? 16 : 8, dt); if (IS.w < .004) { IS.w = 0; uyku = 0; }
    if (IS.w) { for (i = 0; i < NK; i++) H[i] *= 1 - IS.w; ekle(IS.ad, IS.w); uyku = yaklas(uyku, IS.ad === 'uykulu' && IS.t < IS.sure ? 1 : 0, 3, dt); }
    /* zıplama ve iniş */
    if (B.zip && !ZP.v) ZP.t = 0; if (!B.zip && ZP.v) ZP.in_ = 0; ZP.v = !!B.zip; ZP.t += dt; ZP.in_ += dt;
    if (ZP.t < .3) { w = Math.sin(ZP.t / .3 * PI); H[NO.kas_yukari] += .6 * w; H[NO.goz_iri] += .5 * w; }
    if (ZP.in_ < .26) { w = Math.sin(ZP.in_ / .26 * PI); H[NO.goz_kis] += .7 * w; H[NO.kas_cat] += .35 * w; H[NO.agiz_ac] *= 1 - w; }
    /* koşarken nefes nefese; dururken yavaş nefes */
    var kos = B.hiz > 2.6 && !B.zip && B.hal === 'kos'; nefes += dt * (kos ? 2.35 : .32) * PI * 2; if (kos) { w = .5 + .5 * Math.sin(nefes); H[NO.agiz_ac] += .05 + .15 * w; H[NO.kas_yukari] += .06 * w; } else H[NO.kas_yukari] += .025 * Math.sin(nefes);
    /* burnunu oynatır */
    BUR.t += dt; BUR.bekle -= dt; if (BUR.bekle <= 0) { BUR.bekle = 6 + rnd() * 7; BUR.t = 0; } if (BUR.t < .75) H[NO.burun_kir] += .75 * Math.pow(Math.sin(BUR.t / .75 * PI * 2.5), 2);
    /* iki yan hiç tam eş değil */
    asiT -= dt; if (asiT <= 0) { asiT = 1.2 + rnd() * 2.4; asiH = (rnd() - .5) * .3; } asi = yaklas(asi, asiH, 2.2, dt); w = H[NO.gulme] + H[NO.kahkaha] + H[NO.gulum_L] + H[NO.gulum_R]; w = Math.min(w, 1); H[NO.gulum_L] += Math.max(asi, 0) * w; H[NO.gulum_R] += Math.max(-asi, 0) * w; H[NO.kas_L] += Math.max(-asi, 0) * .8; H[NO.kas_R] += Math.max(asi, 0) * .8;
    if (H[NO.kahkaha] > .6) { H[NO.agiz_ac] += .06 * Math.sin(t * 15); H[NO.goz_kis] += .08 * Math.sin(t * 3.1); }   // kıkırdama
    H[NO.kas_ic] += .75 * tepe; H[NO.kas_yukari] += .3 * tepe; H[NO.kas_cat] *= 1 - .7 * tepe;
    /* yaylar */
    var n = dt > .02 ? 2 : 1, h = dt / n, a; for (i = 0; i < NK; i++) { if (B.ani) { X[i] = H[i]; HZ[i] = 0; } else for (k = 0; k < n; k++) { a = (H[i] - X[i]) * S2[i * 2] - HZ[i] * S2[i * 2 + 1]; HZ[i] += a * h; X[i] += HZ[i] * h; } }
    goz(dt, B);
    /* kapak: o anki açıklığa göre tam kapanır, taşmaz */
    w = 0; for (i = 0; i < NK; i++) w += KP[i] * Math.max(X[i], 0); var ac = kis(1 - w, .12, 1.3), kp = Math.max(kirp(dt, B), uyku * .52, B.kap * .3), kpL = kp * ac, asagi = kis(-by / .0052, 0, 1) * .10 * (1 - kp) * ac; // aşağı bakınca üst kapak da iner
    for (var m = 0; m < MESH.length; m++) { var e = MESH[m].morphTargetInfluences, d = MESH[m].morphTargetDictionary; for (i = 0; i < NK; i++) if (ADR[i] >= 0) e[ADR[i]] = kis(X[i], -.12, 1.15); e[d.goz_kirp] = kpL + asagi; }
    sonKap = kp;
  }
  function iste(ad, guc, sure) { if (!DUY[ad]) return; IS.ad = ad; IS.guc = guc === undefined ? 1 : kis(guc, 0, 1); IS.sure = sure || 1.5; IS.t = 0; }
  function bak(x, y, z, sure) { if (!BI.v) return; BI.v.set(x, y, z); BI.t = sure || 1; }
  DV.on('meyveAl', function (o) { if (o.x !== undefined) bak(o.x, o.y, o.z, .25); iste('gulme', .7, .7); });
  DV.on('tasAl', function (o) { iste('hayran', .9, .9); });
  DV.on('meyveAt', function (o) { bak(o.hx, o.hy, o.hz, o.sure || 1); iste('odak', .8, .45); });
  DV.on('basardi', function () { iste('gururlu', .9, 1.5); });
  DV.on('meyveYer', function () { iste('gururlu', .8, 1.1); });
  DV.yuz = { kur: kur, kare: kare, iste: iste, bak: bak, DUYGU: DUY, KANAL: KAN, irisYaz: function (x, y) { yazIris(x, y, .0008); },
    /* deneme: duyguyu hemen uygula */
    goster: function (ad, x, y) { if (!MESH.length) return; for (var m = 0; m < MESH.length; m++) { var e = MESH[m].morphTargetInfluences; e.fill(0); for (var i = 0; i < NK; i++) if (ADR[i] >= 0) e[ADR[i]] = DUY[ad] ? DUY[ad][i] : 0; if (ad === 'uykulu') e[MESH[m].morphTargetDictionary.goz_kirp] = .5; } yazIris(x || 0, y || 0, .0008); } };
})();
