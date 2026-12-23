/* Çantadaki yavru pterodaktil (2. bölüm). Sahibi: ptero_zeka.
   Feza bilmez, oyuncu fark eder: arada çantadan başını çıkarır, arkaya/annesine bakar, "cik" der; anne yaklaşıp bakınca saklanır. Zirvede çıkar, ilk kez uçar, annesine kavuşur.
   durum.yavru {x,y,z,hal: canta|bak|cik|dur|uc|kavus|uyu}. Dışarıya: DV.yavru.nesne, DV.yavru.basYeri(v). Dinler: sahneIstek, kanatTik{no}, isinla, sifirla, dalis. Yayar: yavruSes{tur:'cik'|'sevin'|'kanat'|'hop'|'uyku'} */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, U = D.yavru, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos, rnd = DV.rasgele(23);
  function V3() { return new THREE.Vector3(); }
  var G = { grup: null, kemik: {}, klip: {}, mix: null, olcek: 0.62 }, A = { hal: 'canta', t: 0, bek: 5, cik: 0, cikH: 0, yaw: PI, yawH: PI, tikT: -1, tikNo: 0, cikT: 0, ses: 0, tir: 0 };
  var P = V3(), S0 = V3(), S1 = V3(), v0 = V3(), v1 = V3(), q0 = null, m0 = new THREE.Matrix4(), CM = new THREE.Matrix4(), yonD = 0, canta = null, on = V3(), hizV = V3();
  var KL = { ad: '', once: '' };

  async function kur(c) {
    q0 = new THREE.Quaternion(); G.grup = new THREE.Group(); G.grup.name = 'yavru_ptero'; G.grup.rotation.order = 'YXZ'; c.sahne.add(G.grup);
    var gl = await DV.model('ptero_yavru'); if (!gl) yerTutucu();
    else {
      G.grup.add(gl.scene); gl.scene.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); }); } else if (o.name) G.kemik[o.name] = o; });
      G.mix = new THREE.AnimationMixer(gl.scene); gl.animations.forEach(function (a) { var ad = a.name.replace(/^.*\|/, ''), e = G.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; G.klip[ad] = { a: e, w: 0, sure: a.duration, t: 0 }; });
    }
    DV.on('sahneIstek', sahne); DV.on('kanatTik', function (v) { if (A.hal === 'dur' || A.hal === 'cik') { A.hal = 'dur'; A.tikT = 0; A.tikNo = v.no || 1; ses('kanat'); } });
    DV.on('sevincTik', function () { if (A.hal === 'uyu') { if (A.t > 11) { A.t = 8.4; } else A.t = 4.01; A.k = 1; ses('sevin'); } else if (A.hal === 'uc') { hizV.y += 3.5; ses('sevin'); } }); DV.on('sifirla', bas0); DV.on('isinla', function (e) { if (!e.kurtarma) bas0(); }); DV.on('dalis', function (e) { if (e.faz === 'uyari') saklan(); });
    U.hal = 'canta'; bas0();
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
  function bas0() { hal('canta'); A.cik = A.cikH = 0; A.bek = 4; A.tikT = -1; A.dis = 0; }
  function saklan() { if (A.hal === 'bak') { hal('canta'); A.cikH = 0; A.bek = 5 + rnd() * 4; } }

  /* çantanın ağzı: duruş (bind) uzayındaki kutusunun üstü; model değişse de oturur */
  function cantaBul() {
    var K = DV.moduller.oyuncu && DV.moduller.oyuncu.ic && DV.moduller.oyuncu.ic.KEM, k = K && K.canta; if (!k) { canta = false; return; }
    var kut = new THREE.Box3(), ters = null, v = V3(), kok = k; while (kok.parent && kok.parent !== DV.ctx.sahne) kok = kok.parent;
    kok.traverse(function (o) { if (!o.isSkinnedMesh) return; var i = o.skeleton.bones.indexOf(k); if (i < 0) return; ters = ters || o.skeleton.boneInverses[i]; var g = o.geometry, p = g.attributes.position, a = g.attributes.skinIndex, w = g.attributes.skinWeight; for (var n = 0; n < p.count; n++) for (var j = 0; j < 4; j++) if (a.getComponent(n, j) === i && w.getComponent(n, j) > 0.6) { kut.expandByPoint(v.fromBufferAttribute(p, n).applyMatrix4(o.bindMatrix)); break; } });
    if (!ters || kut.isEmpty()) { canta = false; return; } var or = kut.getCenter(V3()); A.kut = kut; CM.copy(ters).multiply(new THREE.Matrix4().makeTranslation(or.x, kut.max.y - 0.03, or.z + 0.012)); canta = k;
  }
  function cantada(dt, t) { // başı çantadan ne kadar çıkmış: A.cik 0 gizli … 1 başı ve omzu dışarıda
    if (canta === null) cantaBul(); if (!canta) { G.grup.visible = false; var o = D.oyuncu; P.set(o.x, o.y + 0.8, o.z); return; }
    A.cik = yak(A.cik, A.cikH, A.cikH > A.cik ? 6 : 12, dt); G.grup.visible = A.cik > 0.03;
    canta.updateWorldMatrix(true, false); m0.multiplyMatrices(canta.matrixWorld, CM); P.setFromMatrixPosition(m0); q0.setFromRotationMatrix(m0); on.set(0, 0, 1).applyQuaternion(q0); var by = Math.atan2(on.x, on.z); P.addScaledVector(on, -0.06 * A.cik * A.cik * A.cik); /* önce yukarı, sonra arkaya: enseye girmez, çantanın yüzünden taşmaz */
    A.yaw = yak(A.yaw, A.yawH, 5, dt); var bo = G.olcek * (0.3 + 0.7 * A.cik); on.set(0, 1, 0).applyQuaternion(q0); P.addScaledVector(on, -0.15 * (1 - A.cik) * (1 - A.cik) * (1 - A.cik) - 0.022 + 0.012 * sin(t * 9) * A.cik); G.grup.position.copy(P); /* çantanın kendi yukarısı boyunca, büyüyerek çıkar: çantanın önüne taşmaz */ G.grup.rotation.set(-0.12, by + A.yaw, 0.1 * sin(t * 3.1), 'YXZ'); G.grup.scale.setScalar(bo); oyna(KL.ist || 'canta_bak');
  }
  function anneYonu() { var T = D.trex, o = D.oyuncu; return fark(o.yon, Math.atan2(T.x - P.x, T.z - P.z)); }

  function oyna(ad, hiz) { KL.ad = G.klip[ad] ? ad : G.klip.dur ? 'dur' : ''; KL.hiz = hiz || 1; }
  /* çantadayken yalnız baş ve boyun: gövde küçülür, kanat, bacak, kuyruk çantanın içinde kalır */
  var TOP = ['kanat1_L', 'kanat1_R', 'bacak1_L', 'bacak1_R', 'kuyruk'], topl = false;
  function topla(v) { if (!v && !topl) return; topl = v; var K = G.kemik, i; for (i = 0; i < TOP.length; i++) if (K[TOP[i]]) K[TOP[i]].scale.setScalar(v ? 0.02 : 1); if (K.govde && K.boyun1) { K.govde.scale.setScalar(v ? 0.45 : 1); K.boyun1.scale.setScalar(v ? 1 / 0.45 : 1); } }
  function canlandir(dt, t) {
    if (!G.mix) { var f = A.hal === 'uc' || A.tikT >= 0 ? sin(t * 26) * 0.9 : -0.9; if (G.kemik.kanat_L) { G.kemik.kanat_L.rotation.z = f; G.kemik.kanat_R.rotation.z = -f; G.kemik.bas.rotation.set(0.1 * sin(t * 4), 0.35 * sin(t * 1.7), 0.15 * sin(t * 2.3)); } return; }
    var n, k, top = 0; if (KL.ad !== KL.once) { if (G.klip[KL.ad]) G.klip[KL.ad].t = 0; KL.once = KL.ad; } for (n in G.klip) { k = G.klip[n]; k.w = yak(k.w, n === KL.ad ? 1 : 0, 10, dt); if (k.w < 0.01 && n !== KL.ad) k.w = 0; top += k.w; }
    for (n in G.klip) { k = G.klip[n]; if (k.w > 0) { k.a.enabled = true; k.a.setEffectiveWeight(k.w / top); k.t += dt * (n === KL.ad ? KL.hiz : 1); k.a.time = k.t % k.sure; } else if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } } G.mix.update(0); topla(A.hal === 'canta' || A.hal === 'bak');
  }
  /* dışarıdayken */
  function yer(e, v) { var x = e && e.x !== undefined ? e.x : Y.egri(958.6) - 1.1, z = e && e.z !== undefined ? e.z : -958.6; return v.set(x, zem(x, z), z); }
  function zem(x, z) { var y = Y.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null; return typeof k === 'number' && k > y ? k : y; }
  function koy(dt, yon, hiz) { yonD += fark(yonD, yon) * Math.min(1, (hiz || 6) * dt); G.grup.visible = true; G.grup.position.copy(P); G.grup.rotation.set(A.egim || 0, yonD, A.yat || 0, 'YXZ'); G.olcekD = yak(G.olcekD || G.olcek, 1, 4, dt); G.grup.scale.setScalar(G.olcekD); }
  function bak(x, z) { return Math.atan2(x - P.x, z - P.z); }

  function sahne(e) {
    var a = e.ad;
    if (a === 'golge_gecis') { A.bek = 2.2; return; } if (a === 'ptero_cikis') { A.bek = 1.4; A.cagir = true; return; }
    if (a === 'zirve_varis') { bas0(); A.bek = 99; }
    else if (a === 'zirve_canta') { hal('canta'); A.sahne = 'cik'; A.bek = 0.9; yer(e.yavru, S1); }
    else if (a === 'zirve_kanat') { disari(e); if (A.hal !== 'cik') hal('dur'); }
    else if (a === 'zirve_ucus') { disari(e); hal('uc'); S0.copy(P); A.tur = 'ilk'; ses('sevin'); }
    else if (a === 'zirve_kavusma') { if (A.dis) { yer(e.yavru, S1); if (A.hal !== 'uc') { P.copy(S1); } hal('kavus'); S0.copy(P); } else { yer(e.yavru, P); A.dis = 1; hal('kavus'); S0.copy(P); S1.copy(P); } }
    else if (a === 'zirve_oksa') { if (!A.dis) { yer(e.yavru, P); A.dis = 1; } hal('kavus'); S0.copy(P); yer(e.yavru, S1); A.fezaya = 1; }
    else if (a === 'zirve_gokyuzu') { if (!A.dis) { yer(e.yavru, P); A.dis = 1; } hal('uc'); A.tur = 'anneyle'; hizV.set(0, 0, 0); }
    else if (a === 'zirve_son') { A.dis = 1; yer(e.yavru, P); S1.copy(P); G.olcekD = 1; yonD = e.yavru && e.yavru.bakX !== undefined ? bak(e.yavru.bakX, e.yavru.bakZ) : yonD; hal('uyu'); A.egim = A.yat = 0; }
  }
  function disari(e) { if (!A.dis) { yer(e.yavru, P); S1.copy(P); A.dis = 1; } }

  var HAL = {
    canta: function (dt, t) {
      A.cikH = 0; KL.ist = 'canta_saklan'; if (D.oyuncu.hal === 'egil') A.bek = Math.max(A.bek, 0.8); /* çömelince çantada saklı */ if ((A.bek -= dt) < 0 && D.basladi && (A.sahne === 'cik' || D.mod !== 'baslik' && !D.kap)) { hal('bak'); A.sure = A.sahne === 'cik' ? 2.1 : 2.4 + rnd() * 1.2; A.k = 0; }
      cantada(dt, t);
    },
    bak: function (dt, t) { // önce gözleri, sonra başı; sağa sola, annesine doğru bakar
      var u = A.t, T = D.trex, var_ = T.hal !== 'yok' && T.mesafe < 40; KL.ist = 'canta_bak'; A.cikH = u < 0.5 ? 0.55 : 1; A.yawH = var_ && u > 0.7 ? kis(anneYonu(), -2.9, 2.9) : PI + 0.9 * sin(u * 2.6);
      if (u > (A.cagir ? 0.5 : 0.95) && !A.k) { A.k = 1; A.cagir = false; ses('cik'); } cantada(dt, t);
      if (A.sahne === 'cik') { if (u > A.sure) { A.sahne = ''; hal('cik'); S0.copy(P); S0.y += 0.3; A.dis = 1; yonD = G.grup.rotation.y; ses('hop'); } return; }
      if (u > A.sure || D.oyuncu.hal === 'egil' || T.hal === 'dal' && T.mesafe < 14 || D.kap) saklan();
    },
    cik: function (dt) { // çantadan hoplar, kanatlarıyla dengesini bulur
      var s = kis(A.t / 0.95, 0, 1); P.lerpVectors(S0, S1, s); P.y = kar(S0.y, S1.y, s * s) + 0.75 * sin(PI * s); oyna(G.klip.cik && s < 0.35 ? 'cik' : 'ucus', 1); koy(dt, bak(S1.x, S1.z + 0.001), 5); if (s >= 1) { hal('dur'); ses('cik'); }
    },
    dur: function (dt, t) { // sevimli sevimli bekler; kanatTik: çırpınıp biraz yükselir
      var o = D.oyuncu, T = D.trex, h = 0; if (A.tikT >= 0) { A.tikT += dt; var S = 0.9 + 0.15 * A.tikNo; h = (0.35 + 0.35 * A.tikNo) * sin(PI * kis(A.tikT / S, 0, 1)); if (A.tikT > S) { A.tikT = -1; ses('cik'); } } P.x = yak(P.x, S1.x + (A.tikT >= 0 ? 0.1 * sin(t * 9) : 0), 8, dt); P.z = yak(P.z, S1.z, 8, dt); P.y = S1.y + h; A.yat = h * 0.25 * sin(t * 11);
      oyna(A.tikT >= 0 ? 'ucus' : A.t < 1.2 && G.klip.tir ? 'tir' : 'dur'); koy(dt, (t % 5) < 2.6 ? bak(o.x, o.z) : bak(T.x, T.z), 5);
    },
    uc: function (dt, t) {
      oyna(A.tur === 'anneyle' && t % 4 < 1.6 && G.klip.suzul ? 'suzul' : 'ucus', 1); if ((A.ses -= dt) < 0) { A.ses = 1.6; ses(rnd() < 0.5 ? 'sevin' : 'kanat'); } v1.copy(P);
      if (A.tur === 'ilk') { // sendeler → yükselir → bir halka çizer → annesinin gagasına
        var u = kis(A.t / 3.9, 0, 1), T = D.trex, b = DV.trex && DV.trex.burun ? DV.trex.burun(v0) : v0.set(T.x, T.y + 1, T.z), a = PI * 2 * yum(0.15, 0.85, u), R = 1.7 * sin(PI * u), e = yum(0.35, 1, u);
        P.set(kar(S0.x, b.x, e) + R * sin(a), kar(S0.y, b.y - 0.15, e) + 1.5 * sin(PI * Math.pow(u, 0.8)) + 0.12 * sin(t * 7) * (1 - u), kar(S0.z, b.z + 0.5, e) + R * (1 - cos(a)) * 0.5);
      } else { var K = DV.trex, y = D.trex.yon, tx = D.trex.x + cos(y) * 3.4 - sin(y) * 0.6, tz = D.trex.z - sin(y) * 3.4 - cos(y) * 0.6, ty = D.trex.y + 1.3 + 0.35 * sin(t * 2.2), k = 9, f = Math.min(dt, 0.03); // annesinin kanat ucunda, telaşlı telaşlı
        hizV.x += (k * (tx - P.x) - 5 * (hizV.x - K.V.x)) * f; hizV.y += (k * (ty - P.y) - 5 * (hizV.y - K.V.y)) * f; hizV.z += (k * (tz - P.z) - 5 * (hizV.z - K.V.z)) * f; P.addScaledVector(hizV, f); P.y = Math.max(P.y, zem(P.x, P.z) + 0.2); }
      var dx = P.x - v1.x, dz = P.z - v1.z; A.yat = 0.2 * sin(t * 5); A.egim = dt > 0 ? kis(-(P.y - v1.y) / dt * 0.12, -0.5, 0.5) : 0; koy(dt, dx * dx + dz * dz > 1e-6 ? Math.atan2(dx, dz) : yonD, 7);
    },
    kavus: function (dt, t) { // annesinin gagasının dibine konar, sokulur
      var s = yum(0, 0.9, A.t); P.lerpVectors(S0, S1, s); P.y = Math.max(kar(S0.y, S1.y, s), S1.y); if (s >= 1) P.y = S1.y + 0.05 * Math.abs(sin(t * 6)) * (A.t < 2.5 ? 1 : 0.2); A.egim = A.yat = 0; if (A.t > 1 && !A.k) { A.k = 1; ses('sevin'); } var o = D.oyuncu, T = D.trex; oyna(s < 1 ? 'ucus' : A.t < 3 ? 'sevin' : 'dur'); koy(dt, A.fezaya && (t % 6) < 3 ? bak(o.x, o.z) : bak(T.x, T.z), 6);
    },
    uyu: function (dt, t) { // aile karesi: uyanık, yüzü bize dönük, sevinçle hoplar; annesinden sonra uykuya dalar
      P.copy(S1); var km = DV.ctx.kamera.position, uy = A.t > 11; oyna(uy ? 'uyu' : A.t % 4 < 2.2 ? 'sevin' : 'dur'); koy(dt, uy ? yonD : bak(km.x, km.z), 6); if (!uy && A.t > 0.8 && !A.k) { A.k = 1; ses('sevin'); } if (A.t > 13 && (A.ses -= dt) < 0) { A.ses = 3.2; ses('uyku'); } }
  };

  DV.modul('yavru', {
    kur: kur,
    guncelle: function (dt, t) { if (!G.grup) return; A.t += dt; HAL[A.hal](dt, t); canlandir(dt, t); U.x = P.x; U.y = P.y; U.z = P.z; if ((A.ilk = (A.ilk || 0) + 1) < 8) G.grup.visible = true; if (A.dis && A.hal === 'canta') A.dis = 0; }
  });
  DV.yavru = { get nesne() { return G.grup; }, basYeri: function (v) { var b = G.kemik.bas; if (b && G.grup.visible) return b.getWorldPosition(v); return v.set(P.x, P.y + 0.35, P.z); }, A: A, G: G };
})();
