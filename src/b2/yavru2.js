/* Çantadaki yavru pterodaktil (2. bölüm). Sahibi: ptero_zeka.
   Feza bilmez, oyuncu fark eder: arada çantadan başını çıkarır, arkaya/annesine bakar, "cik" der (yalnız kapak ve kanat ucu; yüzü ancak zirvede görünür). Zirvede çıkar, ilk kez uçar, annesine kavuşur.
   durum.yavru {x,y,z,hal: canta|bak|cik|dur|uc|kavus|uyu}. Dışarıya: DV.yavru.nesne, DV.yavru.basYeri(v). Dinler: sahneIstek, kanatTik{no}, isinla, sifirla, dalis. Yayar: yavruSes{tur:'cik'|'sevin'|'kanat'|'hop'|'uyku'} */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, U = D.yavru, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos, rnd = DV.rasgele(23);
  function V3() { return new THREE.Vector3(); }
  var G = { grup: null, kemik: {}, klip: {}, mix: null, olcek: 0.62 }, A = { hal: 'canta', t: 0, bek: 5, cik: 0, cikH: 0, yaw: PI, yawH: PI, tikT: -1, tikNo: 0, cikT: 0, ses: 0, tir: 0, gir: -1, tk: -1 };
  var P = V3(), S0 = V3(), C1 = new THREE.Vector3(), C2 = new THREE.Vector3(), S1 = V3(), v0 = V3(), v1 = V3(), q0 = null, m0 = new THREE.Matrix4(), CM = new THREE.Matrix4(), yonD = 0, canta = null, on = V3(), hizV = V3();
  var KL = { ad: '', once: '' }, KOK = null, YUM = null;

  async function kur(c) {
    q0 = new THREE.Quaternion(); G.grup = new THREE.Group(); G.grup.name = 'yavru_ptero'; G.grup.rotation.order = 'YXZ'; c.sahne.add(G.grup);
    var gg_ = kanatUcu(); var gm_ = new THREE.MeshStandardMaterial({ name: 'yavru_gaga', color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(gm_, {}); GU = new THREE.Mesh(gg_, gm_); GU.name = 'yavru_gaga_ucu'; GU.frustumCulled = false; GU.castShadow = false; GU.visible = false; c.sahne.add(GU);
    var gl = await DV.model('ptero_yavru'); if (!gl) yerTutucu();
    else {
      G.grup.add(gl.scene); gl.scene.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); }); } else if (o.name) G.kemik[o.name] = o; });
      var LK = []; gl.scene.traverse(function (o) { if (o.isBone && !/goz|kapak|cene/.test(o.name)) LK.push(o); }); YUM = DV.yumusatici(LK, { esik: 0.06, w: 14 }); KOK = DV.yumusakKok({ yer: 0.03, don: 0.05, w: 12, hiz: 5 });
      G.mix = new THREE.AnimationMixer(gl.scene); gl.animations.forEach(function (a) { var ad = a.name.replace(/^.*\|/, ''), e = G.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; G.klip[ad] = { a: e, w: 0, sure: a.duration, t: 0 }; });
    }
    DV.on('sahneIstek', sahne); DV.on('kanatTik', function (v) { if (A.hal === 'dur' || A.hal === 'cik') { A.hal = 'dur'; A.tikT = 0; A.tikNo = v.no || 1; ses('kanat'); } });
    DV.on('tikTik', function () { if (A.hal !== 'canta' && A.hal !== 'bak' || A.sahne === 'cik') return; hal('canta'); A.kip = undefined; A.gir = -1; if (GU) GU.visible = false; A.tk = 0; A.bek = Math.max(A.bek, 6); });
    DV.on('sevincTik', function () { if (A.hal === 'uyu') { if (A.t > 11) { A.t = 8.4; } else A.t = 4.01; A.k = 1; ses('sevin'); } else if (A.hal === 'uc') { hizV.y += 3.5; ses('sevin'); } }); DV.on('sifirla', bas0); DV.on('isinla', function (e) { if (!e.kurtarma) bas0(); }); DV.on('dalis', function (e) { if (e.faz === 'uyari') saklan(); });
    U.hal = 'canta'; bas0();
  }
  /* çantadan bir an çıkan kanat ucu: kıvrık, yuvarlak uçlu minik bir kanat; turuncudan mora */
  function kanatUcu() {
    var g = new THREE.SphereGeometry(1, 12, 10), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(0xffb14a), b = new THREE.Color(0xc46be0), C = new THREE.Color(), i; for (i = 0; i < p.count; i++) { var y = (p.getY(i) + 1) / 2, w = 0.050 * (1 - 0.55 * y); p.setXYZ(i, p.getX(i) * w + 0.045 * y * y, y * 0.17 - 0.065, p.getZ(i) * 0.013); C.copy(a).lerp(b, yum(0.45, 0.8, y)); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  }
  /* zirveye kadar yüzü hiç görünmez (sürpriz sonda): kapak kıpırdar, arkadan bakarken bir an kanat ucu çıkıp el sallar gibi girer */
  function kipirti(dt, t, u) {
    A.cikH = 0; cantada(dt, t); if (u > 0 && u < 0.8) kipirda(u); else if (u > 1.7 && u < 2.3) kipirda((u - 1.7) * 1.33); var o = D.oyuncu, k = DV.ctx.kamera.position, arka = (k.x - o.x) * sin(o.yon) + (k.z - o.z) * cos(o.yon) < 0; gagaUcu(arka ? yum(0.7, 0.95, u) * (1 - yum(1.55, 1.75, u)) : 0, t); G.grup.visible = false; A.ybos = true;
  }
  function yerTutucu() { // minik, koca gözlü, ibikli
    var mat = new THREE.MeshStandardMaterial({ name: 'yavru_yt', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
    function parca(g, r, ana) { g = g.index ? g.toNonIndexed() : g; var n = g.attributes.position.count, a = new Float32Array(n * 3), C = new THREE.Color(r); for (var i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); var m = new THREE.Mesh(g, mat); m.castShadow = true; ana.add(m); return m; }
    function top(x, y, z, a, b, c) { var g = new THREE.SphereGeometry(1, 14, 10); g.scale(a, b, c); g.translate(x, y, z); return g; }
    var g = new THREE.Group(); G.grup.add(g); parca(top(0, 0.15, 0, 0.1, 0.11, 0.12), 0xffb36b, g); [-1, 1].forEach(function (s) { parca(top(s * 0.05, 0.03, 0.02, 0.03, 0.03, 0.05), 0xffc83d, g); var k = new THREE.Group(); k.position.set(s * 0.08, 0.2, 0); g.add(k); var z = new THREE.BufferGeometry(); z.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.04, s * 0.32, 0, -0.02, 0, 0, -0.12], 3)); parca(z, 0xc77be8, k); G.kemik['kanat_' + (s > 0 ? 'L' : 'R')] = k; });
    var b = G.kemik.bas = new THREE.Group(); b.position.set(0, 0.3, 0.03); g.add(b); parca(top(0, 0.04, 0, 0.1, 0.1, 0.1), 0xffb36b, b); var ga = new THREE.ConeGeometry(0.035, 0.16, 8); ga.rotateX(PI / 2); ga.translate(0, 0.02, 0.15); parca(ga, 0xffc83d, b); var ib = new THREE.ConeGeometry(0.03, 0.14, 8); ib.rotateX(-0.9); ib.translate(0, 0.13, -0.07); parca(ib, 0x7a4fc0, b); [-1, 1].forEach(function (s) { parca(top(s * 0.065, 0.06, 0.06, 0.035, 0.042, 0.035), 0xffffff, b); parca(top(s * 0.075, 0.06, 0.08, 0.02, 0.028, 0.02), 0x1b1420, b); });
  }
  function ses(t) { DV.olay('yavruSes', { tur: t }); }
  function hal(h) { A.hal = h; A.t = 0; A.k = 0; U.hal = h; }
  function bas0() { A.kip = undefined; A.gir = A.tk = -1; if (GU) GU.visible = false; hal('canta'); A.cik = A.cikH = 0; A.bek = 4; A.tikT = -1; A.dis = 0; }
  function saklan() { if (GU) GU.visible = false; if (A.hal === 'bak') { hal('canta'); A.cikH = 0; A.bek = 5 + rnd() * 4; } }

  /* çantanın ağzı: duruş (bind) uzayındaki kutusunun üstü; model değişse de oturur */
  function cantaBul() {
    var K = DV.moduller.oyuncu && DV.moduller.oyuncu.ic && DV.moduller.oyuncu.ic.KEM, k = K && K.canta; if (!k) { canta = false; return; }
    var kut = new THREE.Box3(), ters = null, v = V3(), kok = k; while (kok.parent && kok.parent !== DV.ctx.sahne) kok = kok.parent;
    kok.traverse(function (o) { if (!o.isSkinnedMesh) return; var i = o.skeleton.bones.indexOf(k); if (i < 0) return; ters = ters || o.skeleton.boneInverses[i]; var g = o.geometry, p = g.attributes.position, a = g.attributes.skinIndex, w = g.attributes.skinWeight; for (var n = 0; n < p.count; n++) for (var j = 0; j < 4; j++) if (a.getComponent(n, j) === i && w.getComponent(n, j) > 0.6) { kut.expandByPoint(v.fromBufferAttribute(p, n).applyMatrix4(o.bindMatrix)); break; } });
    if (!ters || kut.isEmpty()) { canta = false; return; } var or = kut.getCenter(V3()); A.kut = kut; CM.copy(ters).multiply(new THREE.Matrix4().makeTranslation(or.x, kut.max.y - 0.03, or.z + 0.012)); canta = k;
  }
  /* yalnız kanat ucu: çantanın ağzından yukarı uzanır, sallanır */
  function gagaUcu(k, t) {
    if (!canta || !GU) return; GU.visible = k > 0.02; if (!GU.visible) return; on.set(0, 0, 1).applyQuaternion(q0); v0.set(0, 1, 0).applyQuaternion(q0); v1.setFromMatrixPosition(m0);
    GU.scale.setScalar((0.35 + 0.65 * k) * 1.3); GU.position.copy(v1).addScaledVector(on, -0.03).addScaledVector(v0, -0.12 + 0.135 * k + 0.006 * sin(t * 16)); v0.set(1, 0, 0).applyQuaternion(q0); GU.position.addScaledVector(v0, 0.05); /* saçın altında kalmasın: çantanın köşesinden */ GU.quaternion.copy(q0).multiply(GQ.setFromAxisAngle(v0.set(0, 0, 1), -0.55 + 0.25 * sin(t * 13)));
  }
  var GU = null, GQ = new THREE.Quaternion();
  function kipirda(k) { if (!canta) return; var w = 0.24 * sin(k * 27) * sin(PI * k / 0.8), r = canta.rotation; r.z += Math.abs(r.z - (A.kz || 0)) < 1e-4 ? w - (A.kw || 0) : w; A.kz = r.z; A.kw = w; }
  function cantada(dt, t) { // başı çantadan ne kadar çıkmış: A.cik 0 gizli … 1 başı ve omzu dışarıda
    if (canta === null) cantaBul(); if (!canta) { G.grup.visible = false; var o = D.oyuncu; P.set(o.x, o.y + 0.8, o.z); return; }
    A.cik = yak(A.cik, A.cikH, A.cikH > A.cik ? 6 : 12, dt); G.grup.visible = A.cik > 0.004; if (!G.grup.visible) A.ybos = true;
    canta.updateWorldMatrix(true, false); m0.multiplyMatrices(canta.matrixWorld, CM); P.setFromMatrixPosition(m0); q0.setFromRotationMatrix(m0); on.set(0, 0, 1).applyQuaternion(q0); var by = Math.atan2(on.x, on.z); P.addScaledVector(on, -0.105 * A.cik * A.cik * A.cik); /* önce yukarı, sonra arkaya: enseye girmez, çantanın yüzünden taşmaz */
    A.yaw = yak(A.yaw, A.yawH, 5, dt); var bo = G.olcek * (0.3 + 0.7 * A.cik) * yum(0, 0.3, A.cik); on.set(0, 1, 0).applyQuaternion(q0); P.addScaledVector(on, -0.15 * (1 - A.cik) * (1 - A.cik) * (1 - A.cik) - 0.022 - 0.06 * A.cik * A.cik * A.cik + 0.012 * sin(t * 9) * A.cik); G.grup.position.copy(P); /* çantanın kendi yukarısı boyunca, büyüyerek çıkar: çantanın önüne taşmaz */ G.grup.rotation.set(-0.12, by + A.yaw, 0.1 * sin(t * 3.1), 'YXZ'); G.grup.scale.setScalar(bo); oyna(KL.ist || 'canta_bak');
  }
  function anneYonu() { var T = D.trex, o = D.oyuncu; return fark(o.yon, Math.atan2(T.x - P.x, T.z - P.z)); }

  function oyna(ad, hiz) { KL.ad = G.klip[ad] ? ad : G.klip.dur ? 'dur' : ''; KL.hiz = hiz || 1; }
  /* çantadayken yalnız baş ve boyun: gövde küçülür, kanat, bacak, kuyruk çantanın içinde kalır */
  var TOP = ['kanat1_L', 'kanat1_R', 'bacak1_L', 'bacak1_R', 'kuyruk'], topl = false;
  var topS = 1; function topla(v, dt) { topS = A.ybos && v ? 0 : yak(topS, v ? 0 : 1, 7, dt); if (topS > 0.999) { if (!topl) return; topS = 1; topl = false; } else topl = true; var K = G.kemik, i, a = kar(0.02, 1, topS), b = kar(0.45, 1, topS); for (i = 0; i < TOP.length; i++) if (K[TOP[i]]) K[TOP[i]].scale.setScalar(a); if (K.govde && K.boyun1) { K.govde.scale.setScalar(b); K.boyun1.scale.setScalar(1 / b); } } // kanatlar bir anda değil, açılarak büyür
  function canlandir(dt, t) {
    if (!G.mix) { var f = A.hal === 'uc' || A.tikT >= 0 ? sin(t * 26) * 0.9 : -0.9; if (G.kemik.kanat_L) { G.kemik.kanat_L.rotation.z = f; G.kemik.kanat_R.rotation.z = -f; G.kemik.bas.rotation.set(0.1 * sin(t * 4), 0.35 * sin(t * 1.7), 0.15 * sin(t * 2.3)); } return; }
    var n, k, top = 0; if (KL.ad !== KL.once) { if (G.klip[KL.ad]) G.klip[KL.ad].t = 0; KL.once = KL.ad; } for (n in G.klip) { k = G.klip[n]; k.w = yak(k.w, n === KL.ad ? 1 : 0, 10, dt); if (k.w < 0.01 && n !== KL.ad) k.w = 0; top += k.w; }
    for (n in G.klip) { k = G.klip[n]; if (k.w > 0) { k.a.enabled = true; k.a.setEffectiveWeight(k.w / top); k.t += dt * (n === KL.ad ? KL.hiz : 1); k.a.time = k.t % k.sure; } else if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } } if (YUM) YUM.geri(); G.mix.update(0); if (YUM) YUM.adim(dt, A.ybos); topla(A.hal === 'canta' || A.hal === 'bak', dt);
  }
  /* dışarıdayken */
  function yer(e, v) { var x = e && e.x !== undefined ? e.x : Y.egri(958.6) - 1.1, z = e && e.z !== undefined ? e.z : -958.6; return v.set(x, zem(x, z), z); }
  function zem(x, z) { var y = Y.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null; return typeof k === 'number' && k > y ? k : y; }
  function koy(dt, yon, hiz) { yonD += fark(yonD, yon) * Math.min(1, (hiz || 6) * dt); G.grup.visible = true; G.grup.position.copy(P); G.grup.rotation.set(A.egim || 0, yonD, A.yat || 0, 'YXZ'); G.olcekD = yak(G.olcekD || G.olcek, 1, 4, dt); G.grup.scale.setScalar(G.olcekD); }
  function bak(x, z) { return Math.atan2(x - P.x, z - P.z); }

  function sahne(e) {
    var a = e.ad;
    if (a === 'golge_gecis') { A.bek = 2.2; return; } if (a === 'ptero_cikis') { A.bek = 1.4; A.cagir = true; return; }
    if (a === 'canta_giris') { hal('canta'); A.kip = undefined; A.gir = 0; A.tk = -1; return; } A.gir = -1;
    if (a === 'canta_kipir') { hal('canta'); A.kip = -0.5; A.kk = 0; return; /* Feza durunca başlar */ }
    if (a === 'zirve_varis') { bas0(); A.bek = 99; }
    else if (a === 'zirve_canta') { hal('canta'); A.sahne = 'cik'; A.bek = 0.9; yer(e.yavru, S1); }
    else if (a === 'zirve_kanat') { disari(e); if (A.hal !== 'cik') hal('dur'); }
    else if (a === 'zirve_ucus') { disari(e); hal('uc'); S0.copy(P); A.tur = 'ilk'; ses('sevin'); }
    else if (a === 'zirve_kavusma') { if (A.dis) { yer(e.yavru, S1); if (A.hal !== 'uc') { P.copy(S1); } hal('kavus'); A.kvY = 0; S0.copy(P); } else { yer(e.yavru, P); A.dis = 1; hal('kavus'); A.kvY = 0; S0.copy(P); S1.copy(P); } }
    else if (a === 'zirve_oksa') { if (!A.dis) { yer(e.yavru, P); A.dis = 1; } hal('kavus'); A.kvY = 0; S0.copy(P); yer(e.yavru, S1); A.fezaya = 1; }
    else if (a === 'zirve_gokyuzu') { if (!A.dis) { yer(e.yavru, P); A.dis = 1; } hal('uc'); A.tur = 'anneyle'; hizV.set(0, 0, 0); }
    else if (a === 'zirve_son') { A.isin = true; A.dis = 1; yer(e.yavru, P); S1.copy(P); G.olcekD = 1; yonD = e.yavru && e.yavru.bakX !== undefined ? bak(e.yavru.bakX, e.yavru.bakZ) : yonD; hal('uyu'); A.egim = A.yat = 0; }
  }
  function disari(e) { if (!A.dis) { yer(e.yavru, P); S1.copy(P); A.dis = 1; } }

  var HAL = {
    canta: function (dt, t) {
      if (A.gir >= 0) { // vedadan sonra: kanat ucu dışarıdan içeri kayar, kapak kapanır; yüzü görünmez
        A.gir += dt; var g = A.gir; A.cikH = 0; KL.ist = 'canta_saklan'; cantada(dt, t); if (g > 0.2 && g < 1.0) kipirda(g - 0.2); else if (g > 1.2 && g < 1.6) kipirda((g - 1.2) * 2); gagaUcu(1 - yum(0.35, 1.3, g), t); G.grup.visible = false; A.ybos = true; if (g > 2.0) { A.gir = -1; A.bek = 5; } return; }
      if (A.tk >= 0) { A.tk += dt; A.cikH = 0; KL.ist = 'canta_saklan'; cantada(dt, t); kipirda(Math.min(A.tk, 0.8)); G.grup.visible = false; A.ybos = true; if (A.tk > 0.8) A.tk = -1; return; } // mağarada tık tık: çanta kıpırdar
      A.cikH = 0; KL.ist = 'canta_saklan'; if (A.kip !== undefined) { A.kip += dt; var kp_ = A.kip; if (kp_ > 0.95 && !A.kk) { A.kk = 1; ses('cik'); } A.cikH = 0; var gu_ = yum(0.9, 1.12, kp_) * (1 - yum(1.75, 1.95, kp_)); if (kp_ > 2.1) { A.kip = undefined; A.kk = 0; A.bek = 5; } cantada(dt, t); if (kp_ > 0 && kp_ < 0.8) kipirda(kp_); gagaUcu(gu_, t); G.grup.visible = false; if (A.kip === undefined && GU) GU.visible = false; return; } /* yalnız minik gaga ucu görünür */ if (D.oyuncu.m < 100 && A.sahne !== 'cik' && D.an !== 'zirve') A.bek = Math.max(A.bek, 0.6); if (D.oyuncu.hal === 'egil') A.bek = Math.max(A.bek, 0.8); /* çömelince çantada saklı */ if ((A.bek -= dt) < 0 && D.basladi && (A.sahne === 'cik' || D.mod !== 'baslik' && !D.kap)) { hal('bak'); A.sure = A.sahne === 'cik' ? 2.1 : 2.4 + rnd() * 1.2; A.k = 0; }
      cantada(dt, t);
    },
    bak: function (dt, t) { // önce gözleri, sonra başı; sağa sola, annesine doğru bakar
      if (A.sahne !== 'cik') { kipirti(dt, t, A.t); if (A.t > 0.8 && !A.k) { A.k = 1; A.cagir = false; ses('cik'); } if (A.t > 2.4 || D.oyuncu.hal === 'egil' || D.trex.hal === 'dal' && D.trex.mesafe < 14 || D.kap) saklan(); return; }
      var u = A.t, T = D.trex, var_ = T.hal !== 'yok' && T.mesafe < 40; KL.ist = 'canta_bak'; A.cikH = u < 0.5 ? 0.55 : 1; A.yawH = PI + 0.9 * sin(u * 2.6); if (var_ && u > 0.7) { var ay = anneYonu(); A.yawH = (ay < 0 ? -1 : 1) * kis(Math.abs(ay), 1.9, 2.9); } /* gagası Feza'nın ensesine dönmez */
      if (u > (A.cagir ? 0.5 : 0.95) && !A.k) { A.k = 1; A.cagir = false; ses('cik'); } cantada(dt, t);
      if (A.sahne === 'cik') { if (u > A.sure) { A.sahne = ''; hal('cik'); S0.copy(P); A.dis = 1; var fo = D.oyuncu, fs = sin(fo.yon), fc = cos(fo.yon), fl = (S1.x - fo.x) * fc - (S1.z - fo.z) * fs < 0 ? -1 : 1; C1.set(fo.x - fs * 1.35 + fc * fl * 0.6, 0, fo.z - fc * 1.35 - fs * fl * 0.6); C2.set(fo.x + fs * 0.05 + fc * fl * 1.45, 0, fo.z + fc * 0.05 - fs * fl * 1.45); yonD = G.grup.rotation.y; ses('hop'); } return; }
      if (u > A.sure || D.oyuncu.hal === 'egil' || T.hal === 'dal' && T.mesafe < 14 || D.kap) saklan();
    },
    cik: function (dt) { // çantadan hoplar, kanatlarıyla dengesini bulur
      var s = kis(A.t / 0.95, 0, 1), r = (1 - s) * (1 - s), h = 1 - r, k0 = r * r * r, k1 = 3 * r * r * h, k2 = 3 * r * h * h, k3 = h * h * h; /* önce arkaya ve yana, sonra yukarı: Feza'nın saçına değmez */ P.x = k0 * S0.x + k1 * C1.x + k2 * C2.x + k3 * S1.x; P.z = k0 * S0.z + k1 * C1.z + k2 * C2.z + k3 * S1.z; P.y = kar(S0.y, S1.y, s * s) + (0.75 * sin(PI * s) + 0.3 * (1 - s * s)) * yum(0.08, 0.42, s); oyna(G.klip.cik && s < 0.35 ? 'cik' : 'ucus', 1); koy(dt, bak(S1.x, S1.z + 0.001), 5); if (s >= 1) { hal('dur'); ses('cik'); }
    },
    dur: function (dt, t) { // sevimli sevimli bekler; kanatTik: çırpınıp biraz yükselir
      var o = D.oyuncu, T = D.trex, h = 0; if (A.tikT >= 0) { A.tikT += dt; var S = 0.9 + 0.15 * A.tikNo; h = (0.35 + 0.35 * A.tikNo) * sin(PI * kis(A.tikT / S, 0, 1)); if (A.tikT > S) { A.tikT = -1; ses('cik'); } } P.x = yak(P.x, S1.x + (A.tikT >= 0 ? 0.1 * sin(t * 9) : 0), 8, dt); P.z = yak(P.z, S1.z, 8, dt); P.y = S1.y + h; A.yat = h * 0.25 * sin(t * 11);
      oyna(A.tikT >= 0 ? 'ucus' : A.t < 1.2 && G.klip.tir ? 'tir' : 'dur'); koy(dt, (t % 5) < 2.6 ? bak(o.x, o.z) : bak(T.x, T.z), 5);
    },
    uc: function (dt, t) {
      oyna(A.tur === 'anneyle' && t % 4 < 1.6 && G.klip.suzul ? 'suzul' : 'ucus', 1); if ((A.ses -= dt) < 0) { A.ses = 1.6; ses(rnd() < 0.5 ? 'sevin' : 'kanat'); } v1.copy(P);
      if (A.tur === 'ilk') { // sendeler → yükselir → bir halka çizer → annesinin gagasına
        var u = kis(A.t / 3.9, 0, 1), T = D.trex, b = DV.trex && DV.trex.burun ? DV.trex.burun(v0) : v0.set(T.x, T.y + 1, T.z), a = PI * 2 * yum(0.15, 0.85, u), R = 1.7 * sin(PI * u), e = yum(0.35, 1, u);
        P.set(kar(S0.x, b.x, e) + R * sin(a), kar(S0.y, b.y - 0.35, e) + 1.5 * sin(PI * Math.pow(u, 0.8)) + 0.12 * sin(t * 7) * (1 - u), kar(S0.z, b.z + 0.95, e) + R * (1 - cos(a)) * 0.5);
      } else { var K = DV.trex, y = D.trex.yon, tx = D.trex.x + cos(y) * 3 - sin(y) * 0.6, tz = D.trex.z - sin(y) * 3 - cos(y) * 0.6, ty = D.trex.y + 2.7 /* kanadın üstünde: çırpan kanada değmez */ + 0.35 * sin(t * 2.2), k = 9, f = Math.min(dt, 0.03); // annesinin kanat ucunda, telaşlı telaşlı
        hizV.x += (k * (tx - P.x) - 5 * (hizV.x - K.V.x)) * f; hizV.y += (k * (ty - P.y) - 5 * (hizV.y - K.V.y)) * f; hizV.z += (k * (tz - P.z) - 5 * (hizV.z - K.V.z)) * f; P.addScaledVector(hizV, f); P.y = Math.max(P.y, zem(P.x, P.z) + 0.2); }
      var dx = P.x - v1.x, dz = P.z - v1.z; A.yat = 0.2 * sin(t * 5); A.egim = dt > 0 ? kis(-(P.y - v1.y) / dt * 0.12, -0.5, 0.5) : 0; koy(dt, dx * dx + dz * dz > 1e-6 ? Math.atan2(dx, dz) : yonD, 7);
    },
    kavus: function (dt, t) { // annesinin gagasının dibine konar, sokulur
      var s = yum(0, 0.9, A.t); if (!A.kvY) { A.kvY = 1; S1.y += 0.2; } /* dalın üstüne basar, içine girmez */ P.lerpVectors(S0, S1, s); P.y = Math.max(kar(S0.y, S1.y, s), S1.y); if (s >= 1) P.y = S1.y + 0.05 * Math.abs(sin(t * 6)) * (A.t < 2.5 ? 1 : 0.2); A.egim = A.yat = 0; if (A.t > 1 && !A.k) { A.k = 1; ses('sevin'); } var o = D.oyuncu, T = D.trex; oyna(s < 1 ? 'ucus' : A.t < 3 ? 'sevin' : 'dur'); koy(dt, A.fezaya && (t % 6) < 3 ? bak(o.x, o.z) : bak(T.x, T.z), 6);
    },
    uyu: function (dt, t) { // aile karesi: uyanık, yüzü bize dönük, sevinçle hoplar; annesinden sonra uykuya dalar
      P.copy(S1); var km = DV.ctx.kamera.position, uy = A.t > 11; oyna(uy ? 'uyu' : A.t % 4 < 2.2 ? 'sevin' : 'dur'); koy(dt, uy ? yonD : bak(km.x, km.z), 6); if (!uy && A.t > 0.8 && !A.k) { A.k = 1; ses('sevin'); } if (A.t > 13 && (A.ses -= dt) < 0) { A.ses = 3.2; ses('uyku'); } }
  };

  DV.modul('yavru', {
    kur: kur,
    guncelle: function (dt, t) { if (!G.grup) return; A.t += dt; HAL[A.hal](dt, t); if (KOK) KOK.adim(G.grup, dt, A.ybos || A.isin); canlandir(dt, t); A.ybos = A.isin = false; U.x = P.x; U.y = P.y; U.z = P.z; if ((A.ilk = (A.ilk || 0) + 1) < 8) { G.grup.visible = true; if (GU) { GU.visible = A.ilk < 7; if (A.kip === undefined) GU.position.set(P.x, P.y - 0.1, P.z); } } if (A.dis && A.hal === 'canta') A.dis = 0; }
  });
  /* sahne isteği bu karede ışınladıysa kamera kesmesiyle aynı karede yeni yerinde çizilir */
  DV.modul('yavru_son', { guncelle: function (dt, t) { if (A.isin && dt > 0) { DV.moduller.yavru.guncelle(1e-4, t); G.grup.updateMatrixWorld(true); } } });
  DV.yavru = { get nesne() { return G.grup; }, basYeri: function (v) { var b = G.kemik.bas; if (b && G.grup.visible) return b.getWorldPosition(v); return v.set(P.x, P.y + 0.35, P.z); }, A: A, G: G };
})();
/* SIÇRAMA YUTUCU (ortak yardımcı; sahibi: kovalayan). Klip geçişi, birden sıfırlanan ek hareket ya da ışınlama bir karede sıçrama doğurursa farkı alır,
   görünen pozu olduğu yerden sürdürüp farkı yaya bağlı olarak ~0,3 sn'de eritir. Hedef hareketin kendisine dokunmaz; sıçrama yoksa hiçbir etkisi yoktur.
   var s = DV.yumusatici(kemikler, {esik: rad, w: hız}); her kare poz bittikten sonra s.adim(dt, sifirla) · var k = DV.yumusakKok({yer: m, don: rad}); k.adim(grup, dt, sifirla)
   Karıştırıcı değişmeyen kemiği yeniden yazmaz: mixer.update'ten ÖNCE s.geri() çağır (ya da ham pozu kendin geri yükle), yoksa fark birikir. */
(function () {
  'use strict';
  if (DV.yumusatici) return; var A, B, C;
  function hazir() { if (!A) { A = new THREE.Quaternion(); B = new THREE.Quaternion(); C = new THREE.Quaternion(); } }
  function ust(q, x, y, z) { var a = Math.sqrt(x * x + y * y + z * z), s = a < 1e-6 ? 0.5 : Math.sin(a / 2) / a; return q.set(x * s, y * s, z * s, Math.cos(a / 2)); }
  function log(q, D, i) { var f = q.w < 0 ? -1 : 1, x = q.x * f, y = q.y * f, z = q.z * f, s = Math.sqrt(x * x + y * y + z * z), k = s < 1e-6 ? 2 : 2 * Math.atan2(s, q.w * f) / s; D[i] = x * k; D[i + 1] = y * k; D[i + 2] = z * k; }
  function yay(o, v, i, w, dt) { var e = Math.exp(-w * dt), j; for (var n = i; n < i + 3; n++) { j = v[n] + w * o[n]; o[n] = (o[n] + j * dt) * e; v[n] = (v[n] - w * j * dt) * e; } }
  DV.yumusatici = function (K, s) {
    hazir(); s = s || {}; var n = K.length, qp = new Float32Array(n * 4), hz = new Float32Array(n * 3), of = new Float32Array(n * 3), ov = new Float32Array(n * 3), r = new Float32Array(3), ES = new Float32Array(n).fill(s.esik || 0.08), ilk = true, S = { sayi: 0, kim: null, adim: adim, geri: function () { if (!ilk) for (var i = 0; i < n; i++) K[i].quaternion.fromArray(qp, i * 4); } }; if (s.esikler) for (var e = 0; e < n; e++) ES[e] = s.esikler(K[e].name);
    function adim(dt, sifirla) {
      if (dt <= 0) return; if (dt < 0.002) sifirla = true; var kk = Math.min(6, Math.max(1, dt * dt * 3600)), w = s.w || 13, i, q, a, b, x, y, z;
      for (i = 0; i < n; i++) {
        q = K[i].quaternion; a = i * 3; b = i * 4;
        if (ilk || sifirla) { of[a] = of[a + 1] = of[a + 2] = ov[a] = ov[a + 1] = ov[a + 2] = hz[a] = hz[a + 1] = hz[a + 2] = 0; q.toArray(qp, b); continue; }
        A.fromArray(qp, b); B.copy(A).invert().multiply(q); log(B, r, 0); x = r[0] - hz[a] * dt; y = r[1] - hz[a + 1] * dt; z = r[2] - hz[a + 2] * dt; var J = Math.sqrt(x * x + y * y + z * z);
        var es = ES[i] * kk, k = J > es ? 1 - es / J : 0; hz[a] += x * (1 - k) / dt; hz[a + 1] += y * (1 - k) / dt; hz[a + 2] += z * (1 - k) / dt; // ivmesi sınırı aşan kısım farka yazılır
        if (k > 0) { C.copy(q).invert().multiply(A).multiply(ust(B, hz[a] * dt, hz[a + 1] * dt, hz[a + 2] * dt)).multiply(ust(B, of[a], of[a + 1], of[a + 2])); log(C, of, a); S.sayi++; if (S.kim) S.kim(K[i].name, J); }
        q.toArray(qp, b); if (of[a] || of[a + 1] || of[a + 2]) { yay(of, ov, a, w, dt); if (Math.abs(of[a]) + Math.abs(of[a + 1]) + Math.abs(of[a + 2]) < 1e-4) of[a] = of[a + 1] = of[a + 2] = ov[a] = ov[a + 1] = ov[a + 2] = 0; else q.multiply(ust(B, of[a], of[a + 1], of[a + 2])); }
      }
      ilk = false;
    }
    return S;
  };
  DV.yumusakKok = function (s) {
    hazir(); s = s || {}; var yp = new Float32Array(3), yh = new Float32Array(3), of = new Float32Array(3), ov = new Float32Array(3), w = 8, ilk = true, vekil = { name: 'kok', quaternion: null }, don = DV.yumusatici([vekil], { esik: s.don || 0.08, w: s.donW || 8 }), S = { of: of, sayi: 0, adim: adim, birak: birak };
    function birak(g) { if (g) { g.position.x -= of[0]; g.position.y -= of[1]; g.position.z -= of[2]; } of[0] = of[1] = of[2] = ov[0] = ov[1] = ov[2] = 0; } // kamera kesti: fark hemen bırakılır
    function adim(g, dt, sifirla) {
      if (dt <= 0) return; if (dt < 0.002) sifirla = true; vekil.quaternion = g.quaternion; don.adim(dt, sifirla); var p = g.position, r0 = p.x - yp[0], r1 = p.y - yp[1], r2 = p.z - yp[2], es = (s.yer || 0.12) * Math.min(6, Math.max(1, dt * dt * 3600));
      yp[0] = p.x; yp[1] = p.y; yp[2] = p.z; if (ilk || sifirla) { ilk = false; birak(); yh[0] = yh[1] = yh[2] = 0; return; }
      var x = r0 - yh[0] * dt, y = r1 - yh[1] * dt, z = r2 - yh[2] * dt, J = Math.sqrt(x * x + y * y + z * z);
      var k = J > es ? 1 - es / J : 0; yh[0] += x * (1 - k) / dt; yh[1] += y * (1 - k) / dt; yh[2] += z * (1 - k) / dt;
      if (k > 0) { of[0] -= x * k; of[1] -= y * k; of[2] -= z * k; S.sayi++; w = Math.min(s.w || 8, (s.hiz || 9) * 2.7 / Math.max(0.1, Math.sqrt(of[0] * of[0] + of[1] * of[1] + of[2] * of[2]))); }
      if (of[0] || of[1] || of[2]) { yay(of, ov, 0, w, dt); if (Math.abs(of[0]) + Math.abs(of[1]) + Math.abs(of[2]) < 1e-3) birak(); p.x += of[0]; p.y += of[1]; p.z += of[2]; }
    }
    return S;
  };
})();
