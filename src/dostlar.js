/* Dost dinozorlar: UZUNBOYUN (nehirde boynuyla karşıya geçirir) ve ÜÇBOYNUZ (sırtında taşır). SPEC3 B2, B3. Sahibi: dostlar ajanı.
   Bütün hareket kodla: ayaklar yere basınca yerinde kalır (iki kemik IK), boyun hedefe uzanan sabit boylu zincir, baş hep düz.
   DV.dostlar.binek = null | {ad, x,y,z (oturulan yüzey), yon, egim, yat, hiz, t 0..1 (oturma ilerlemesi)}
   DV.dostlar.uz = {bas:{x,y,z}, yon, faz}, .uc = {x,y,z,yon,faz}, .yildiz4 = {x,y,z}. Fazlar: binekIstek{ad,faz}; bitince binekFazBitti{ad,faz}.
   Deneme: DV.dostlar.dene('uzunboyun','ust')  |  ritimOlay{tur:'bakan'} → minik üçboynuz yol kenarından bakar. */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI;
  function V(x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); } function Q() { return new THREE.Quaternion(); }
  var v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), XE = V(1, 0, 0), YE = V(0, 1, 0);
  var rnd = DV.rasgele(77), U = null, B = null;
  var BIN = { ad: '', x: 0, y: 0, z: 0, yon: 0, egim: 0, yat: 0, hiz: 0, t: 0, s: undefined };
  var DL = DV.dostlar = { binek: null, uz: { bas: { x: 0, y: 0, z: 0 }, yon: 0, faz: 'yok' }, uc: { x: 0, y: 0, z: 0, yon: 0, faz: 'yok' }, yildiz4: { x: 0, y: 0, z: 0 }, dene: function (ad, faz) { istek({ ad: ad, faz: faz }); } };
  function yer(x, z) { return Y.yukseklik(x, z); }
  /* kadrajda mı: görünür/görünmez anahtarı yalnız kadraj dışındayken çevrilir (birden belirme yok) */
  var fr_ = new THREE.Frustum(), fm_ = new THREE.Matrix4(), kur_ = new THREE.Sphere();
  function kadrajda(x, y, z, r) { var k = DV.ctx && DV.ctx.kamera; if (!k) return false; k.updateMatrixWorld(); fr_.setFromProjectionMatrix(fm_.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); kur_.center.set(x, y, z); kur_.radius = r; return fr_.intersectsSphere(kur_); }
  function olay(ad, v) { DV.olay(ad, v); }
  function kolay(x) { x = kis(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }

  /* ---------- BİNME YOLU (SPEC6 §3): basamaklar gerçek deri noktalarıdır (ağın köşesi, her kare iskeletle birlikte ölçülür) ----------
     DV.binme.sayi(ad, inis) → basamak sayısı n · DV.binme.basamak(ad, i, v, inis) → i=0 yerdeki kalkış/iniş yeri, 1..n basamak, n+1 oturak. binek.s = o an yolun neresi (tam sayı: basıyor, kesir: zıplıyor) */
  var YB = {}, YS = { s: 0, t: -1, bek: 0, bitti: false }, HOP = 0.40, DUR = 0.14;
  DV.binme = { YOL: YB, sayi: function (ad, inis) { var y = YB[ad]; return y ? (inis && y.ini || y.bin).length : 0; },
    basamak: function (ad, i, v, inis) { var y = YB[ad]; if (!y) return false; if (y.ozel) return y.ozel(i, v, inis); var L = inis && y.ini || y.bin; if (i <= 0) { (inis && y.inYer || y.yer)(v); return true; } deri(y.ag, i > L.length ? y.ot : L[i - 1], v); return true; } };
  function deri(ag, i, v) { ag.getVertexPosition(i, v); return v.applyMatrix4(ag.matrixWorld); }
  function deriSec(ag, x, z, r, alt, ust) { // duruş pozunda (x, z) çevresinin en üst derisi
    var n = ag.geometry.attributes.position.count, i, en = -99, sec = 0, es = 1e9, p = V(); ag.updateWorldMatrix(true, true);
    for (var tur = 0; tur < 2; tur++) for (i = 0; i < n; i++) { deri(ag, i, p); var u = Math.hypot(p.x - x, p.z - z); if (u > r || p.y < alt || p.y > ust) continue; if (!tur) en = Math.max(en, p.y); else { var s = u + (en - p.y) * 3; if (s < es) { es = s; sec = i; } } }
    return sec;
  }
  function yolBasla() { YS.t = -1; YS.bek = 0; YS.bitti = false; }
  /* hazir: hayvan çöktü ve durdu. Binişte Feza kalkış yerine gelene dek (en çok 1,9 sn) beklenir. true: yol bitti */
  function yolAdim(ad, inis, hazir, dt) {
    var n = DV.binme.sayi(ad, inis) + 1, o = D.oyuncu, k, f; if (YS.t < 0) { YS.bek += dt; if (hazir && !inis) { DV.binme.basamak(ad, 0, v6); if (Math.hypot(o.x - v6.x, o.z - v6.z) < 0.35 && YS.bek > 0.3 || YS.bek > 1.9) YS.t = 0; } else if (hazir || YS.bek > 3) YS.t = 0; } else YS.t += dt;
    var t = Math.max(0, YS.t) / (HOP + DUR); k = Math.floor(t); f = kis((t - k) * (HOP + DUR) / HOP, 0, 1); YS.s = Math.min(n, k + f); BIN.s = inis ? n - YS.s : YS.s; BIN.t = BIN.s / n; return YS.t > n * (HOP + DUR) + 0.02;
  }

  /* ---------- Ortak canlı: kemikler, ayak basma, bacak IK, göz, çene, kuyruk ---------- */
  var BAC = [['on', 'L'], ['on', 'R'], ['ar', 'L'], ['ar', 'R']];
  function canli(gl, c, ay) {
    var C = { ay: ay, g: new THREE.Group(), K: {}, P: {}, UST: {}, mq: {}, mp: {}, x: 0, y: 0, z: 0, yon: 0, hiz: 0, om: 0, ovx: 0, ovz: 0, faz: rnd(), t: rnd() * 9, kirp: 0, kirpT: 2, kapak: 0, agiz: 0, bakY: 0, bakP: 0, kuy: 0, kuyV: 0, yat: 0, egim: 0, zip: 0, olcek: 1, gor: false, ayak: [] };
    C.g.visible = false; C.g.add(gl.scene); c.sahne.add(C.g);
    gl.scene.traverse(function (o) {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = true; o.boundingSphere = new THREE.Sphere(V(0, ay.kure[0], ay.kure[1]), ay.kure[2]); o.customDepthMaterial = new THREE.MeshDepthMaterial(); C.ag = o;
        if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(o.material, { deri: 1 }); if (o.material.map) { o.material.map.anisotropy = 4; try { c.cizici.initTexture(o.material.map); } catch (e) { } }
      } else if (o.isBone) C.K[o.name] = o;
    });
    C.g.updateMatrixWorld(true);
    for (var n in C.K) { C.P[n] = C.K[n].getWorldPosition(V()); C.mq[n] = Q(); C.mp[n] = C.P[n].clone(); C.UST[n] = C.K[n].parent.isBone ? C.K[n].parent.name : null; }
    BAC.forEach(function (b, i) {
      var u = C.P[b[0] + '_ust_' + b[1]], a = C.P[b[0] + '_alt_' + b[1]], f = C.P[b[0] + '_ayak_' + b[1]];
      C.ayak.push({ u: b[0] + '_ust_' + b[1], a: b[0] + '_alt_' + b[1], f: b[0] + '_ayak_' + b[1], on: b[0] === 'on', l1: u.distanceTo(a), l2: a.distanceTo(f), r1: a.clone().sub(u).normalize(), r2: f.clone().sub(a).normalize(), ev: f.clone(), px: 0, py: 0, pz: 0, kx: 0, ky: 0, kz: 0, y: 0, yer: 0, hav: false, egim: 0, pyon: 0, kyon: 0, i: i, el: 0 });
    });
    var gy = V(0.80, ay.gozy, 0.60).normalize(); var dis = V(gy.z, 0, -gy.x).normalize().multiplyScalar(Math.sin(28 * PI / 180)); dis.y += Math.cos(28 * PI / 180); C.kE = [V().crossVectors(gy, dis).normalize(), null]; C.kE[1] = V(C.kE[0].x, -C.kE[0].y, -C.kE[0].z);
    return C;
  }
  /* kemiğe model uzayında yön ver; ebeveyni önce verilmiş olmalı */
  function koy(C, n, q) {
    var u = C.UST[n], k = C.K[n]; if (u) { q3.copy(C.mq[u]).invert().multiply(q); C.mp[n].copy(k.position).applyQuaternion(C.mq[u]).add(C.mp[u]); } else { q3.copy(q); C.mp[n].copy(k.position); }
    k.quaternion.copy(q3); C.mq[n].copy(q);
  }
  function dunyaya(C, v) { var s = Math.sin(C.yon), c = Math.cos(C.yon), x = v.x * C.olcek, z = v.z * C.olcek; return v.set(C.x + x * c + z * s, C.y + v.y * C.olcek, C.z - x * s + z * c); }
  function modele(C, v) { var s = Math.sin(C.yon), c = Math.cos(C.yon), x = (v.x - C.x) / C.olcek, z = (v.z - C.z) / C.olcek; return v.set(x * c - z * s, (v.y - C.y) / C.olcek, x * s + z * c); }
  function evYer(C, f, v, ileri) { v.set(f.ev.x, 0, f.ev.z); dunyaya(C, v); v.x += C.ovx * ileri; v.z += C.ovz * ileri; if (C === U) kayadanKac(v); return v; }
  var KAYA = null; function kayadanKac(v) { // uzunboyun ayağını nehirdeki kayaların üstüne değil yanına basar
    if (!DV.kati) return; if (!KAYA || !KAYA.length) KAYA = DV.kati.liste.filter(function (o) { return o.ad === 'kaya'; }).map(function (o) { return { x: o.kap ? (o.x0 + o.x1) / 2 : o.x, z: o.kap ? (o.z0 + o.z1) / 2 : o.z, r: o.r + (o.kap ? Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 2 : 0) }; }).filter(function (o) { return o.z < -505 && o.z > -560; });
    for (var i = 0; i < KAYA.length; i++) { var o = KAYA[i], dx = v.x - o.x, dz = v.z - o.z, u = Math.sqrt(dx * dx + dz * dz), R = o.r + 0.55; if (u < R) { if (u < 0.01) { dx = 1; dz = 0; u = 1; } v.x = o.x + dx / u * R; v.z = o.z + dz / u * R; } }
  }
  function ayakSifirla(C) { C.ayak.forEach(function (f) { evYer(C, f, v0, 0); f.px = f.kx = v0.x; f.pz = f.kz = v0.z; f.py = f.ky = yer(v0.x, v0.z); f.pyon = f.kyon = C.yon; f.y = f.py; f.hav = false; f.egim = 0; }); C.ovx = C.ovz = C.hiz = C.om = 0; C.ox = C.x; C.oz = C.z; C.oyon = C.yon; }
  /* adım: hız ve dönüşe göre sıra; duran ayak dünyada sabit, havadaki ayak ineceği yere gider */
  function adimla(C, dt) {
    var ay = C.ay, i, f, vx = (C.x - C.ox) / dt, vz = (C.z - C.oz) / dt, om = fark(C.oyon, C.yon) / dt, L = C.olcek; C.ox = C.x; C.oz = C.z; C.oyon = C.yon;
    if (vx * vx + vz * vz > 400) { ayakSifirla(C); vx = vz = om = 0; }
    C.ovx = yak(C.ovx, vx, 14, dt); C.ovz = yak(C.ovz, vz, 14, dt); C.om = yak(C.om, om, 8, dt); C.hiz = Math.hypot(C.ovx, C.ovz);
    var et = (C.hiz + Math.abs(C.om) * ay.donR) / L, ko = yum(ay.kosu[0], ay.kosu[1], et); C.ko = ko;
    var T = et < 0.05 ? ay.T0 : kis(kar(ay.adim[0] + ay.adim[1] * et, ay.adim[2], ko) / Math.max(et, 0.01), ay.T1, ay.T0), duty = kar(ay.duty[0], ay.duty[1], ko), hata = 0, hav = 0;
    for (i = 0; i < 4; i++) { f = C.ayak[i]; evYer(C, f, v0, 0); hata = Math.max(hata, Math.hypot(v0.x - f.px, v0.z - f.pz)); if (f.hav) hav++; }
    C.yuru = et > 0.12 || hata > ay.pay * L || hav > 0; if (C.yuru) C.faz = (C.faz + dt / T) % 1;
    C.T = T;
    for (i = 0; i < 4; i++) {
      f = C.ayak[i]; var of = kar(ay.sira[i], ay.dort[i], ko), p = (C.faz + of) % 1;
      if (p < duty || (!f.hav && !C.yuru)) {
        if (f.hav) { f.hav = false; f.px = f.kx; f.pz = f.kz; f.pyon = f.kyon; if (C.adimF) C.adimF(f); }
        f.kx = f.px; f.kz = f.pz; f.py = yer(f.px, f.pz); f.ky = f.py; f.kyon = f.pyon; f.y = 0; f.egim = yak(f.egim, ko * 0.5 * yum(duty * 0.6, duty, p), 20, dt);
        if (f.gx === undefined) { f.gx = f.px; f.gz = f.pz; }
      } else {
        if (!f.hav) { f.hav = true; f.gx = f.px; f.gz = f.pz; f.gyon = f.pyon; }
        var s = (p - duty) / (1 - duty), k = s * s * (3 - 2 * s), kalan = (1 - s) * (1 - duty) * T + duty * T * 0.5; evYer(C, f, v0, kalan * (C.yuru ? 1 : 0)); if (C.om) { var a = C.om * kalan, dx = v0.x - C.x, dz = v0.z - C.z; v0.x += dz * a; v0.z -= dx * a; }
        f.kx = kar(f.gx, v0.x, k); f.kz = kar(f.gz, v0.z, k); f.ky = kar(yer(f.gx, f.gz), yer(v0.x, v0.z), k); f.kyon = f.gyon + fark(f.gyon, C.yon) * k; f.y = Math.sin(PI * Math.pow(s, 0.8)) * kar(ay.kalk[0], ay.kalk[1], ko) * L; f.egim = kar(0.75, -0.25, k) * Math.sin(PI * s) * (0.6 + 0.6 * ko);
      }
    }
  }
  function bacakKoy(C) { // gövde kemikleri yerleştikten sonra
    for (var i = 0; i < 4; i++) {
      var f = C.ayak[i], K = C.K, h; koyKonum(C, f.u); h = C.mp[f.u];
      v1.set(f.kx, f.ky + f.y + C.zip + f.ev.y * C.olcek, f.kz); modele(C, v1); v1.y += f.el; if (f.el) v1.z += f.el * 0.9;
      v2.copy(v1).sub(h); var d = v2.length(), top = (f.l1 + f.l2) * 0.998; if (d > top) { v2.multiplyScalar(top / d); d = top; } d = Math.max(d, Math.abs(f.l1 - f.l2) + 0.02);
      v2.normalize(); var x = (f.l1 * f.l1 - f.l2 * f.l2 + d * d) / (2 * d), yk = Math.sqrt(Math.max(f.l1 * f.l1 - x * x, 0));
      v3.set(0, 0, f.on ? -1 : 1); v3.addScaledVector(v2, -v3.dot(v2)).normalize(); // dirsek geriye, diz öne
      v4.copy(v2).multiplyScalar(x).addScaledVector(v3, yk); v5.copy(v2).multiplyScalar(d).sub(v4).normalize(); v4.normalize();
      koy(C, f.u, q0.setFromUnitVectors(f.r1, v4)); koy(C, f.a, q0.setFromUnitVectors(f.r2, v5));
      e0.set(f.egim + f.el * 0.6, fark(C.yon, f.kyon), 0); koy(C, f.f, q0.setFromEuler(e0));
    }
  }
  function koyKonum(C, n) { var u = C.UST[n]; C.mp[n].copy(C.K[n].position).applyQuaternion(C.mq[u]).add(C.mp[u]); }
  function yuz(C, dt) { // göz kırpma, bakış, çene
    if (C === U && (S.faz === 'bin' || S.faz === 'yuksel' && S.t < 2.6)) { C.kirpT = 1.2; C.kirp = 0; } // yakın planda gözler açık
    C.kirpT -= dt; if (C.kirpT < 0) { C.kirp = 0.19; C.kirpT = 2.6 + rnd() * 3.4; if (rnd() < 0.15) C.kirpT = 0.3; } C.kirp = Math.max(0, C.kirp - dt);
    var k = Math.max(C.kapak, C.kirp > 0 ? Math.sin(PI * (1 - C.kirp / 0.19)) : 0) * C.ay.kapakAc;
    C.K.kapak_L.quaternion.setFromAxisAngle(C.kE[0], -Math.max(k, (C.kirpL || 0) * C.ay.kapakAc)); C.K.kapak_R.quaternion.setFromAxisAngle(C.kE[1], -k); C.K.cene.rotation.x = -C.ay.acik * (1 - C.agiz);
    e0.set(C.gozP || 0, C.gozY || 0, 0); C.K.goz_L.quaternion.setFromEuler(e0); C.K.goz_R.quaternion.copy(C.K.goz_L.quaternion);
  }
  function kuyrukSalla(C, dt, n, guc, hiz) { // yay gibi geriden gelen kuyruk
    C.kuyV += (-C.om * 0.9 - C.kuy) * 30 * dt; C.kuyV *= Math.exp(-6 * dt); C.kuy += C.kuyV * dt; C.kf = (C.kf || 0) + dt * hiz;
    for (var i = 1; i <= n; i++) { var b = C.K['kuyruk' + i], w = i / n; b.rotation.set(Math.sin(C.kf * 0.63 - i * 0.6) * 0.035 + (C.kuyK || 0) * (1 - w), (C.kuy * 0.55 / n * 3 + Math.sin(C.kf - i * 0.55) * guc * (0.4 + w)), 0); }
  }

  /* ---------- Yumuşak toplar: pamuk bulut, şapka, toz, su sıçraması. Tek ağ, tek çizim (InstancedMesh) ---------- */
  var NT = 64, TOP = null, tp = [], tsira = 0, mt = new THREE.Matrix4(), rk = new THREE.Color(), BEYAZ = 0xffffff, TOZ = 0xffe2b0, SU = 0xc8f6ff;
  function topKur(c) {
    var g = new THREE.IcosahedronGeometry(1, DV.pc ? 3 : 2), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.16 }); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { lekesiz: true, tarama: false, cizgi: 0.5 });
    TOP = new THREE.InstancedMesh(g, m, NT); TOP.frustumCulled = false; TOP.castShadow = TOP.receiveShadow = false; TOP.instanceMatrix.setUsage(THREE.DynamicDrawUsage); rk.setHex(BEYAZ); for (var i = 0; i < NT; i++) { tp.push({ v: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, s: 1, g: 0, ren: BEYAZ }); TOP.setColorAt(i, rk); } TOP.count = 0; TOP.visible = false; c.sahne.add(TOP);
  }
  function top(x, y, z, r, s, vx, vy, vz, g, ren) { for (var i = 0; i < NT; i++) { tsira = (tsira + 1) % NT; if (!tp[tsira].v) break; } var p = tp[tsira]; p.v = 1; p.x = x; p.y = y; p.z = z; p.r = r; p.t = 0; p.s = s; p.vx = vx; p.vy = vy; p.vz = vz; p.g = g; p.ren = ren; }
  function sacil(x, y, z, n, r, hiz, yuk, g, ren) { for (var i = 0; i < n; i++) { var a = i / n * 6.283 + rnd() * 0.8, h = hiz * (0.6 + rnd() * 0.6); top(x + Math.sin(a) * r, y, z + Math.cos(a) * r, r * (0.7 + rnd() * 0.6), 0.45 + rnd() * 0.3, Math.sin(a) * h, yuk * (0.6 + rnd() * 0.7), Math.cos(a) * h, g, ren); } }
  /* bulutlar: k 0..1 görünme; blob düzeni sabit */
  var BLOB = [[0, 0, 0, 0.95], [0.95, -0.12, 0.1, 0.72], [-0.95, -0.10, -0.05, 0.75], [0.45, 0.45, 0.1, 0.66], [-0.42, 0.50, -0.1, 0.62], [1.6, -0.28, 0, 0.44], [-1.6, -0.25, 0.05, 0.46]], SAPKA = [[0, 0, 0, 0.085], [0.085, -0.02, 0.01, 0.06], [-0.08, -0.015, 0, 0.065], [0.01, 0.065, 0, 0.055]];
  var BU = { no: 3, t: 0, y: [-0.7, 0.75, -0.7], k: [0, 0, 0], s: 0, x: [0, 0, 0], yy: [0, 0, 0], z: [0, 0, 0], sapka: 0, bek: [0, 1, 2], bosT: 0, oto: 0 };
  function yazTop(n, x, y, z, rx, ry, ren) { if (n >= NT) return n; mt.makeScale(rx, ry, rx); mt.setPosition(x, y, z); TOP.setMatrixAt(n, mt); rk.setHex(ren); TOP.setColorAt(n, rk); return n + 1; }
  function topGuncelle(dt) {
    if (!TOP) return; var n = 0, i, j, p, k, b;
    for (i = 0; i < 3; i++) if (BU.k[i] > 0.01) for (j = 0; j < BLOB.length; j++) { b = BLOB[j]; k = BU.k[i] * 0.56 * (1 + 0.05 * Math.sin(D.t * 2 + j * 1.7 + i)); n = yazTop(n, BU.x[i] + b[0] * k, BU.yy[i] + b[1] * k + Math.sin(D.t * 1.1 + i * 2) * 0.12, BU.z[i] + b[2] * k, b[3] * k, b[3] * k * 0.86, BEYAZ); }
    if (BU.sapka > 0) { BU.sapka -= dt; var m = DV.moduller.oyuncu; if (m && m.basYeri) { m.basYeri(v6); var uc_ = yum(1, 0, BU.sapka); k = (1 - uc_ * uc_) * (1 + 0.3 * Math.max(0, Math.sin(PI * kis((4 - BU.sapka) / 0.3, 0, 1)))); v6.y += 0.21 + uc_ * 0.9; v6.x += Math.sin(D.t * 3) * 0.12 * uc_; for (j = 0; j < SAPKA.length; j++) { b = SAPKA[j]; n = yazTop(n, v6.x + b[0] * k, v6.y + b[1] * k, v6.z + b[2] * k, b[3] * k, b[3] * k * 0.9, BEYAZ); } } }
    for (i = 0; i < NT; i++) { p = tp[i]; if (!p.v) continue; p.t += dt; if (p.t >= p.s) { p.v = 0; continue; } p.vy -= p.g * dt; k = Math.exp(-2.2 * dt); p.vx *= k; p.vz *= k; if (p.g < 2) p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; k = p.t / p.s; k = p.r * Math.min(1, 0.4 + k * 5) * (1 - k * k * k); n = yazTop(n, p.x, p.y, p.z, k, k, p.ren); }
    if (n) { TOP.instanceMatrix.needsUpdate = true; TOP.instanceColor.needsUpdate = true; } TOP.count = n; TOP.visible = n > 0;
  }
  /* tepede üç pamuk bulut: boyun uzanınca Feza'nın başı girer → pof, pamuk şapka kalır. Dokunulmazsa boyun kendi uzanır. */
  function bulutBasla() { BU.no = 0; BU.t = 0; BU.bosT = 0; BU.oto = 0; BU.y[0] = -0.7; BU.y[1] = 0.75; BU.y[2] = -0.7; BU.bek[0] = 1.3; BU.bek[1] = 2.3; BU.bek[2] = 3.3; }
  function bulutAdim(dt, s, girdi) { // döner: salınım hedefi
    BU.t += dt; BU.bosT = girdi ? 0 : BU.bosT + dt; BU.oto = yak(BU.oto, BU.bosT > 0.35 ? 1 : 0, 9, dt);
    if (BU.no < 3 && S.t > 0.5) { var ilk = BU.no ? 0 : 4.2; if (BU.t > 1.9 + ilk) BU.y[BU.no] = yak(BU.y[BU.no], S.sal, 5, dt); // yetişemediyse bulut gelir
      s = kar(s, ilk && BU.t < 4 ? 0.35 * Math.sin(BU.t * 1.3) : BU.y[BU.no], BU.oto); if (BU.t > (BU.no ? 1.75 : 5.5) && Math.abs(S.sal - BU.y[BU.no]) < 0.22) bulutPof(); }
    else if (BU.no >= 3) s = kar(s, 0.55, BU.oto); return s;
  }
  function bulutPof() { var i = BU.no, x = BU.x[i], y = BU.yy[i], z = BU.z[i]; var ux = x - D.oyuncu.x, uz = z - D.oyuncu.z, ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul; for (var j = 0; j < BLOB.length; j++) { var b = BLOB[j], a = rnd() * 6.28; top(x + b[0] * 0.5, y + b[1] * 0.5, z + b[2] * 0.5, b[3] * 0.24, 0.55 + rnd() * 0.3, ux * 1.6 + b[0] * 0.8 + Math.sin(a) * 0.7, 1.4 + b[1] * 2 + rnd(), uz * 1.6 + Math.cos(a) * 0.7, 0.4, BEYAZ); } BU.sapka = 4; BU.no++; BU.t = 0; U.gulum = 1; olay('bulutPof', { no: i + 1, x: x, y: y, z: z }); olay('puf', { x: x, y: y, z: z }); }
  function bulutYer(dt) { for (var i = 0; i < 3; i++) { var acik = S.faz === 'ust' && i >= BU.no; BU.k[i] = yak(BU.k[i], acik ? 1 : 0, acik ? 3 : 15, dt); if (!acik) continue; var bek = i - BU.no + (BU.no ? 0 : 1.3 * yum(5.2, 2.8, BU.t)), /* ilk bulut uzaktan yaklaşır; söz bitmeden değilmez */ u = kar(527.5, 536.5, S.u) + 0.35; BU.bek[i] = yak(BU.bek[i], bek, 2.5, dt); var lx = Y.egri(u) + 0.4 + BU.y[i] * SALIN, b0 = U.mp.boyun1; v5.copy(b0); dunyaya(U, v5); var w = U.boyL * 0.93, dx = lx - v5.x; var sg = (i & 1 ? 1 : -1) * 1.45, /* yanı baştan belli: salınırken öbür yana atlamaz */ km = DV.ctx.kamera.matrixWorld.elements, kr = Math.hypot(km[0], km[2]) || 1; /* kameranın sağı: bulut Feza'nın ekranda yanında durur, önüne ya da başına gelmez */ BU.x[i] = lx + sg * km[0] / kr; BU.z[i] = -u + sg * km[2] / kr - BU.bek[i] * 5.5;
    var rx = km[0] / kr, rz = km[2] / kr, bx = BU.x[i] - D.oyuncu.x, bz_ = BU.z[i] - D.oyuncu.z, sag = bx * rx + bz_ * rz, ile = bx * rz - bz_ * rx, sag2 = (sg < 0 ? -1 : 1) * Math.max(sag * (sg < 0 ? -1 : 1), 1.4), ile2 = Math.max(ile, 0.35); /* ile: kameradan uzağa; kamerayla Feza'nın arasına girmez */
    BU.x[i] = D.oyuncu.x + rx * sag2 + rz * ile2; BU.z[i] = D.oyuncu.z + rz * sag2 - rx * ile2; BU.yy[i] = v5.y + Math.sqrt(Math.max(9, w * w - dx * dx)) + 2.35 + BU.bek[i] * 0.6; } }

  /* ---------- Final kutlaması: yuva sahnelerinde ikisi de arka planda. [m, d] gövde; baş [m, d, yerden yükseklik]. Çekim kesmeyle değişince yer de değişir ---------- */
  var KU = { a: '', y0: 0, uz: null, uc: null, t: 0 }, KUYER = {
    yan: { ust: 0.25, uz: [748, 25, 0.6], bas: [751.2, 15.2, 6.4], oksa: [752, 15, 4.2], uc: [750.6, 9.0, 0] },
    son: { ust: 0.3, uzB: 0.55, uz: [792, 4.5, 0.9], bas: [787, 5.6, 4.4], uc: [775.6, 4.6, 0, 1.1] } };
  function golge(v) { if (DV.pc) return; if (U) U.ag.castShadow = v; if (B) B.ag.castShadow = v; } // iPad: finalde uzaktalar, gölge geçişine girmezler
  function kutla(ad) {
    var y = KUYER[ad]; if (!y || KU.a === ad) return; KU.a = ad; KU.oksa = false; golge(false); KU.t = 0; KU.y = y; KU.y0 = yer(Y.egri(766), -766); DL.binek = null;
    if (U) { U.olcek = y.uzB || 1; U.g.scale.setScalar(U.olcek); dxy(y.uz[0], y.uz[1], U); dxy(y.bas[0], y.bas[1], H1); U.yon = Math.atan2(H1.x - U.x, H1.z - U.z) + (y.uz[2] || 0); U.y = yer(U.x, U.z); ayakSifirla(U); S.faz = DL.uz.faz = 'kutla'; S.hedef = 'kutla'; S.t = 0; S.sal = S.salV = S.cig = 0; U.agizH = 0; basHedef('kutla', H); if (ad === 'yan') { H.y -= 5; gecis('kutla', 2.6, 0); } else S.gec = 1; }
    if (B) { dxy(y.uc[0], y.uc[1], B); B.olcek = y.uc[3] || 1; B.g.scale.setScalar(B.olcek); B.y = yer(B.x, B.z); B.yon = Math.atan2(Y.egri(765.5) - B.x, -765.5 - B.z); KU.git = false; if (ad === 'yan' && kadrajda(B.x, B.y + 1, B.z, 1.8)) { KU.gx = B.x; KU.gz = B.z; for (var gi = 1; gi < 9; gi++) { dxy(y.uc[0] - gi * 0.4, y.uc[1] + gi * 1.5, B); if (!kadrajda(B.x, yer(B.x, B.z) + 1, B.z, 2)) break; } KU.git = true; B.gv = 2; B.y = yer(B.x, B.z); B.yon = Math.atan2(KU.gx - B.x, KU.gz - B.z); } /* belirmez: kadrajın kenarından yürüyerek gelir */ ayakSifirla(B); R.faz = DL.uc.faz = 'kutla'; R.bakan = 0; R.t = 0; }
    if (U) DV.dene('dostlar:kutlaU', function () { uzGuncelle(1e-3); }); if (B) DV.dene('dostlar:kutlaB', function () { ucGuncelle(1e-3); }); // çekim bu karede kesiyor: yeni yer aynı karede yazılsın
  }
  function kutlaBitir() { if (!KU.a) return; KU.a = ''; golge(true); S.faz = DL.uz.faz = 'yok'; R.faz = DL.uc.faz = 'yok'; if (U) U.g.visible = false; if (B) B.g.visible = false; }

  /* ---------- UZUNBOYUN ---------- */
  var SALIN = 4.8, UZ0 = DV.pc ? 300 : 360;
  var NB = 12, NO = NB + 1, zp = [], zq = [], bz = [], N2 = 20; for (var i0 = 0; i0 < NO; i0++) { zp.push(V()); zq.push(Q()); } for (i0 = 0; i0 <= N2; i0++) bz.push(V());
  var UAY = { kure: [7, 0, 17], gozy: 0.06, acik: 13 * PI / 180, kapakAc: 145 * PI / 180, donR: 2.6, kosu: [3, 5], adim: [1.5, 0.5, 4], T0: 2.6, T1: 1.2, duty: [0.76, 0.6], sira: [0.25, 0.75, 0, 0.5], dort: [0.25, 0.75, 0, 0.5], kalk: [0.75, 1], pay: 0.55 };
  var H = { x: 0, y: 0, z: 0, yon: 0, eg: 0, ust: 0 }, H0 = { x: 0, y: 0, z: 0, yon: 0, eg: 0, ust: 0 }, H1 = { x: 0, y: 0, z: 0, yon: 0, eg: 0, ust: 0 }, S = { faz: 'yok', t: 0, sal: 0, salV: 0, gec: 1, sure: 3, yay: 0, u: 0, uh: 0, bitti: false, cig: 0 };
  function dxy(m, d, h) { h.x = Y.egri(m) + d; h.z = -m; }
  function hKop(a, b) { a.x = b.x; a.y = b.y; a.z = b.z; a.yon = b.yon; a.eg = b.eg; a.ust = b.ust; }
  function basHedef(ad, h) { // baş kemiğinin (ense) yeri; ust: 0 yerde, 1 yukarıda
    var m, y0;
    if (ad === 'kiyi') { h.yon = -0.75; dxy(517.4, 1.7, h); y0 = Math.max(yer(h.x - 1.7, h.z + 1.8), yer(h.x - 0.7, h.z + 0.7)); h.y = y0 + 0.62; h.eg = 0.06; h.ust = 0; }
    else if (ad === 'karsi') { h.yon = -PI + 0.18; dxy(547.6, 1.2, h); y0 = Math.max(yer(h.x - 0.4, h.z - 2.2), yer(h.x, h.z - 0.8)); h.y = y0 + 0.62; h.eg = 0.10; h.ust = 0; }
    else if (ad === 'bekleUst') { h.yon = -0.5; dxy(521, 1.5, h); h.y = 48.2; h.eg = 0.12; h.ust = 1; }
    else if (ad === 'kutla') { var kb = KU.oksa && KU.y.oksa || KU.y.bas; dxy(kb[0], kb[1], h); h.y = KU.y0 + kb[2]; h.yon = Math.atan2(D.oyuncu.x - h.x, D.oyuncu.z - h.z) + (KU.y.bakYan || 0); h.eg = 0.16; h.ust = KU.y.ust; }
    else if (ad === 'ugurla') { h.yon = -PI + 0.3; dxy(545, 3.5, h); h.y = 42.6; h.eg = 0.05; h.ust = 0.8; }
    else { m = kar(527.5, 536.5, S.u); h.yon = -PI + kis(-S.salV * 0.10, -0.24, 0.24); dxy(m, 0.4 + S.sal * SALIN, h); h.y = 48.2; h.eg = 0.05; h.ust = 1; }
  }
  function gecis(ad, sure, yay) { hKop(H0, H); S.hedef = ad; S.gec = 0; S.sure = sure; S.yay = yay; }
  function uzFaz(f) {
    if (!U) return; if (S.faz === 'yok') uzKur();
    S.faz = DL.uz.faz = f; S.t = 0; S.bitti = false;
    if (f === 'bekle') { if (S.hedef !== 'kiyi') gecis('kiyi', 2.6, 0); }
    else if (f === 'bin') { if (S.hedef !== 'kiyi') gecis('kiyi', 0.9, 0); BIN.t = 0; yolBasla(); U.agizH = 0.5; }
    else if (f === 'yuksel') { gecis('tepe', 4, 1); BIN.t = 1; S.u = 0; S.uh = 1 / 19; S.sal = S.salV = 0; olay('uzunYuksel', { x: H.x, y: H.y, z: H.z }); }
    else if (f === 'ust') { if (S.hedef !== 'tepe') { gecis('tepe', 1.5, 0); S.u = 0; } BIN.t = 1; bulutBasla(); }
    else if (f === 'in') { gecis('karsi', 4, 0.6); yolBasla(); }
    else if (f === 'bitti') { gecis('ugurla', 2.4, 0); DL.binek = null; U.agizH = 0.8; }
  }
  function uzKur() { S.u = 0; U.olcek = 1; U.g.scale.setScalar(1); dxy(528.5, 6.6, U); U.yon = -0.78; U.y = yer(U.x, U.z); ayakSifirla(U); basHedef('bekleUst', H); S.hedef = 'bekleUst'; S.gec = 1; S.faz = DL.uz.faz = 'uzak'; }
  function bezier(h, T0, T1, P0, P3) { // bz noktalarını doldurur, boyu döner
    var L = 0, i, t, a, b, c, d; for (i = 0; i <= N2; i++) { t = i / N2; a = (1 - t) * (1 - t) * (1 - t); b = 3 * (1 - t) * (1 - t) * t; c = 3 * (1 - t) * t * t; d = t * t * t; bz[i].set(P0.x * (a + b) + P3.x * (c + d) + T0.x * h * b - T1.x * h * c, P0.y * (a + b) + P3.y * (c + d) + T0.y * h * b - T1.y * h * c, P0.z * (a + b) + P3.z * (c + d) + T0.z * h * b - T1.z * h * c); if (i) L += bz[i].distanceTo(bz[i - 1]); } return L;
  }
  var t0 = V(), t1 = V(), hedefM = V(), oncekiYon = V(), basQ = Q();
  function boyunCoz(C) { // hedefM (model uzayı baş yeri), basQ (model uzayı baş yönü), H.ust
    var P0 = koyKonumV(C, 'boyun1'), L = C.boyL, i, u, k, a, b; v0.copy(hedefM).sub(P0); u = v0.length(); if (u > L * 0.97) hedefM.copy(P0).addScaledVector(v0, L * 0.97 / u);
    else { k = L * kar(0.70, 0.93, H.ust); if (u < k) { a = k * k - v0.x * v0.x - v0.z * v0.z; var kt = H.ust > 0.02 && a > 0 ? (Math.max(v0.y, Math.sqrt(a) * yum(0, k * k * 0.45, a)) - v0.y) * kis((H.ust - 0.02) * 1.64, 0, 1) : 0; k = -1; } else kt = 0; }
    /* boynu açan kaldırma birden değil yayılarak gelir: baş sıçramaz */ kt = kt || 0; C.kalk = C.kalkT === undefined || C.t - C.kalkT > 0.3 || C.t < C.kalkT ? kt : yak(C.kalk, kt, 3.2, C.t - C.kalkT); C.kalkT = C.t; if (C.kalk > 1e-4) { v0.copy(hedefM).sub(P0); v0.y += C.kalk; u = v0.length(); if (u > L * 0.97) v0.multiplyScalar(L * 0.97 / u); hedefM.copy(P0).add(v0); }
    t0.set(0, 0.62, 0.78); v0.normalize(); t0.normalize().applyQuaternion(C.mq.gogus).addScaledVector(v0, 0.85).normalize(); // kök yönü hedefe uyar: bükülme bütün boyna yayılır
    t1.set(0, kar(-0.55, 1.5, H.ust), 0.85).normalize().applyQuaternion(basQ);
    a = 0.2; b = L * 1.6; for (i = 0; i < 9; i++) { k = (a + b) / 2; if (bezier(k, t0, t1, P0, hedefM) < L) a = k; else b = k; }
    bezier((a + b) / 2, t0, t1, P0, hedefM);
    /* eşit aralıklı noktalar */
    var top = 0, j = 0, hed; for (i = 1; i <= N2; i++) top += bz[i].distanceTo(bz[i - 1]); zp[0].copy(P0); var gec = 0, bo = bz[1].distanceTo(bz[0]); j = 1;
    for (i = 1; i < NB; i++) { hed = top * i / NB; while (gec + bo < hed && j < N2) { gec += bo; j++; bo = bz[j].distanceTo(bz[j - 1]); } zp[i].lerpVectors(bz[j - 1], bz[j], kis((hed - gec) / bo, 0, 1)); } zp[NB].copy(hedefM);
    for (k = 0; k < 3; k++) { // boylar tam tutsun
      for (i = NB - 1; i >= 1; i--) { v0.copy(zp[i]).sub(zp[i + 1]).setLength(C.boyS[i]); zp[i].copy(zp[i + 1]).add(v0); }
      for (i = 1; i <= NB; i++) { v0.copy(zp[i]).sub(zp[i - 1]).setLength(C.boyS[i - 1]); zp[i].copy(zp[i - 1]).add(v0); } }
    /* yönler: burulmasız taşı, sonunda kalan burulmayı boyuna yay */
    q0.copy(C.mq.gogus); for (i = 0; i < NB; i++) { v1.copy(zp[i + 1]).sub(zp[i]).normalize(); v2.copy(C.boyD[i]).applyQuaternion(q0); q1.setFromUnitVectors(v2, v1); q0.premultiply(q1).normalize(); zq[i].copy(q0); }
    v3.set(1, 0, 0).applyQuaternion(basQ); v2.set(1, 0, 0).applyQuaternion(zq[NB - 1]); v3.addScaledVector(v1, -v3.dot(v1)).normalize(); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); var bur = Math.atan2(v4.crossVectors(v2, v3).dot(v1), v2.dot(v3));
    for (i = 0; i < NB; i++) { v1.copy(zp[i + 1]).sub(zp[i]).normalize(); q1.setFromAxisAngle(v1, bur * (i + 0.5) / NB); q2.copy(zq[i]).premultiply(q1); koy(C, C.boyN[i], q2); }
    koy(C, 'bas', basQ);
  }
  function koyKonumV(C, n) { koyKonum(C, n); return C.mp[n]; }
  function uzGuncelle(dt) {
    var C = U, o = D.oyuncu, m = o.m, f = S.faz, k, s;
    var ku = !!KU.a, gor = ku || (m > UZ0 && m < 604 && D.an !== 'baslik'); if (!gor && !(DL.binek && BIN.ad === 'uzunboyun')) { if (C.g.visible && !(D.an !== 'baslik' && m >= 604 && m < 690 && kadrajda(C.x, C.y + 4, C.z, 14))) C.g.visible = false; if (m < UZ0) S.faz = DL.uz.faz = 'yok'; if (!C.g.visible) return; }
    if (!C.g.visible && !ku && m < 470 && !DL.binek && kadrajda(Y.egri(528.5) + 6.6, 34, -528.5, 14)) return; // yol dönüp kadrajdan çıkınca belirir
    if (S.faz === 'yok') uzKur(); C.g.visible = true; f = S.faz; S.t += dt; C.t += dt;
    if (f === 'uzak' && m > 497) uzFaz('bekle');
    /* gövde: kıyıdan karşıya döne döne yürür */
    if (f === 'yuksel' || f === 'ust') S.u = Math.min(1, S.u + dt * S.uh * (f === 'yuksel' ? yum(0.8, 2.5, S.t) : 1)); else if (f === 'in' || f === 'bitti') S.u = Math.min(1, S.u + dt * 0.22);
    var uu = yum(0, 1, S.u), hd = 6.6 - 0.6 * Math.sin(PI * uu) + (f === 'ust' ? S.sal * 1.1 : 0); C.hd = yak(C.hd === undefined ? hd : C.hd, hd, 1.2, dt); k = kar(528.5, 536.2, uu); if (!ku) { C.x = Y.egri(k) + C.hd; C.z = -k; C.yon = kar(-0.78, -2.55, uu); }
    /* baş hedefi */
    if (f === 'ust') { s = kis(o.salin || 0, -1, 1); s = bulutAdim(dt, s, Math.abs(s) > 0.02); S.salV += ((s - S.sal) * 11 - S.salV * 5.4) * dt; S.sal += S.salV * dt; } else { S.sal = yak(S.sal, 0, 0.8, dt); S.salV = yak(S.salV, 0, 2, dt); }
    basHedef(S.hedef, H1); if (S.gec < 1) { S.gec = Math.min(1, S.gec + dt / S.sure); k = kolay(S.gec); var ky = S.hedef === 'tepe' ? kolay(Math.min(1, S.gec * 1.25)) : S.hedef === 'karsi' ? kolay(Math.max(0, S.gec * 1.2 - 0.2)) : k; H.x = kar(H0.x, H1.x, k); H.z = kar(H0.z, H1.z, k); H.y = kar(H0.y, H1.y, ky) + (S.yay ? Math.sin(PI * k) * 1.2 * S.yay : 0); H.yon = H0.yon + (S.hedef === 'tepe' || S.hedef === 'karsi' ? (H1.yon - H0.yon) : fark(H0.yon, H1.yon)) * k; H.eg = kar(H0.eg, H1.eg, k) - Math.sin(PI * k) * 0.10 * (H1.y > H0.y ? 1 : -1); H.ust = kar(H0.ust, H1.ust, ky); } else hKop(H, H1);
    /* küçük canlılık */
    var yerde = 1 - H.ust, ot = (f === 'bekle' || f === 'uzak') && S.gec >= 1 ? 1 : 0; S.cig = yak(S.cig, ot, 3, dt); var nef = Math.sin(C.t * 1.5), bakF = 0;
    adimla(C, dt); var yy = 0; for (k = 0; k < 4; k++) yy += C.ayak[k].py; C.y = yak(C.y, yy / 4 - 0.05, 4, dt); var sal = C.yuru ? 1 : 0; C.sal = yak(C.sal || 0, sal, 2, dt); var fz = C.faz * PI * 2;
    e0.set(Math.sin(fz * 2) * 0.012 * C.sal, Math.sin(fz) * 0.03 * C.sal, Math.sin(fz + 0.8) * 0.035 * C.sal); C.K.govde.position.set(C.P.govde.x, C.P.govde.y + nef * 0.03 - 0.10 + Math.sin(fz * 2 + 1) * 0.06 * C.sal, C.P.govde.z); koy(C, 'govde', q0.setFromEuler(e0)); e0.set(-Math.sin(fz * 2) * 0.012 * C.sal + nef * 0.006, -Math.sin(fz) * 0.05 * C.sal, 0); koy(C, 'gogus', q0.setFromEuler(e0)); C.K.gogus.scale.setScalar(1 + nef * 0.008);
    var ax = Math.sin(C.t * 0.7) * 0.10 * H.ust, ay2 = Math.sin(C.t * 1.1) * 0.14 * H.ust + Math.sin(C.t * 1.3) * 0.03 * yerde;
    if (ot && D.oyuncu) { v0.set(o.x - H.x, 0, o.z - H.z); if (v0.lengthSq() > 9) bakF = kis(fark(H.yon, Math.atan2(v0.x, v0.z)), -0.5, 0.5) * 0.6; } C.bakY = yak(C.bakY, bakF, 1.5, dt);
    var kemir = S.cig * yerde * (0.5 + 0.5 * Math.sin(C.t * 0.55)); hedefM.set(H.x + ax, H.y + ay2 + kemir * 0.10, H.z); modele(C, hedefM);
    var hz = f === 'bin' && S.bitti ? 1 : 0, hb = 0; if (hz) { S.hzT = (S.hzT || 0) + dt; hb = Math.exp(-S.hzT * 0.55) * Math.sin(S.hzT * 5.2); } else S.hzT = 0; C.hz = yak(C.hz || 0, hz, 5, dt); C.kik = Math.max(0, (C.kik || 0) - dt * 0.8); var kk = yum(0, 0.35, C.kik) * Math.sin(C.t * 11); hedefM.y += yum(0, 0.6, C.kik) * 0.16 * Math.sin((1 - C.kik) * 11) + hb * 0.10 + C.hz * 0.05 * Math.sin(C.t * 1.9); var sel = f === 'bitti' ? yum(0.8, 1.6, S.t) * yum(5, 4, S.t) : 0; e0.set(H.eg - hb * 0.07 + Math.sin(C.t * 0.9) * 0.02 + kemir * 0.07 + sel * 0.10 * Math.sin(S.t * 4.5), H.yon - C.yon + C.bakY + Math.sin(C.t * 0.45) * 0.05 * S.cig + kk * 0.05, f === 'uzak' || f === 'bitti' || ku ? Math.sin(C.t * (ku ? 2.2 : 0.8)) * (ku ? 0.14 : 0.06) + sel * 0.22 * Math.sin(S.t * 3.2) : C.hz * 0.05 * Math.sin(C.t * 1.7) + kk * 0.07); basQ.setFromEuler(e0); boyunCoz(C); bacakKoy(C);
    /* yüz: ot çiğner, sevinir */
    var ag = S.cig * Math.max(0, Math.sin(C.t * 5.2)) * 0.45 * yum(-0.2, 0.3, Math.sin(C.t * 0.8)); C.agizH = C.agizH ? Math.max(0, C.agizH - dt * 0.28) : 0; C.gulum = yak(C.gulum || 0, f === 'ust' && Math.sin(C.t * 0.8) > 0.1 ? 1 : 0, 4, dt); if (f === 'ust') ag = 0.12 + 0.22 * C.gulum + 0.6 * yum(0, 0.4, C.kik); if (f === 'bin') ag = 0.25 + 0.55 * C.hz * (0.6 + 0.4 * Math.sin(S.t * 5.2)); if (f === 'bitti') { ag = 0.8 * yum(4.5, 3.5, S.t); } if (ku) { ag = 0.55 + 0.3 * Math.sin(C.t * 2.1); C.gulum = 0.4; } C.agiz = yak(C.agiz, Math.max(ag, C.agizH), 12, dt); C.kirpL = yak(C.kirpL || 0, f === 'bitti' && ((S.t > 1.5 && S.t < 2.0) || (S.t > 3.2 && S.t < 3.7)) ? 1 : 0, 22, dt); C.kapak = yak(C.kapak, S.cig * 0.05, 6, dt); C.gozP = -0.12 * yerde - 0.38 * C.gulum - 0.26 * C.hz; yuz(C, dt); kuyrukSalla(C, dt, 8, 0.055, 1.3);
    C.g.position.set(C.x, C.y, C.z); C.g.rotation.y = C.yon;
    bulutYer(dt);
    /* Feza'nın yeri: başın tepesi */
    v0.set(0, 1.03, 0.16).applyQuaternion(basQ).add(C.mp.bas); dunyaya(C, v0); var hy = H.yon; DL.uz.yon = hy; v1.set(0, 0.5, 1).applyQuaternion(basQ).add(C.mp.bas); dunyaya(C, v1); DL.uz.bas.x = v1.x; DL.uz.bas.y = v1.y; DL.uz.bas.z = v1.z;
    if (f === 'bin' || f === 'yuksel' || f === 'ust' || f === 'in') {
      C.g.updateMatrixWorld(true); deri(YB.uzunboyun.ag, YB.uzunboyun.ot, v0); v0.y += 0.05; // oturak: başın tepesindeki gerçek deri
      BIN.ad = 'uzunboyun'; BIN.hiz = Math.hypot(v0.x - BIN.x, v0.z - BIN.z) / dt; if (BIN.hiz > 30) BIN.hiz = 0; BIN.x = v0.x; BIN.y = v0.y; BIN.z = v0.z; BIN.yon = hy; BIN.egim = H.eg; BIN.yat = 0;
      BIN.t = 1; BIN.s = undefined; if (f === 'bin' || f === 'in') { if (yolAdim('uzunboyun', f === 'in', S.gec >= 1 && (f === 'bin' || S.t > 4), dt) && !S.bitti) { S.bitti = true; olay('binekFazBitti', { ad: 'uzunboyun', faz: f }); } } DL.binek = BIN;
    }
    dxy(kar(531, 537, S.u), 5.1, v2); DL.yildiz4.x = v2.x; DL.yildiz4.z = v2.z; DL.yildiz4.y = 52;
    var sr = f === 'yuksel' ? 4 : 0; if (sr && S.t >= sr && !S.bitti) { S.bitti = true; olay('binekFazBitti', { ad: 'uzunboyun', faz: f }); }
    if (f === 'in' && S.bitti && YS.t > 2.3) uzFaz('bitti');
  }

  /* ---------- ÜÇBOYNUZ ---------- */
  var BAY = { kure: [1.1, 0, 3], gozy: 0.05, acik: 12 * PI / 180, kapakAc: 145 * PI / 180, donR: 0.45, kosu: [2.2, 4], adim: [0.55, 0.30, 2.25], T0: 1.0, T1: 0.34, duty: [0.64, 0.36], sira: [0.5, 0, 0, 0.5], dort: [0.52, 0.64, 0, 0.12], kalk: [0.12, 0.20], pay: 0.10 };
  var R = { faz: 'yok', t: 0, kar: 0, toss: 0, sev: 0, bakan: 0, bx: 0, bz: 0, by: 0, hx: 0, hz: 0, hy: 0, yiginlar: null, kutuk: null, yv: 0 };
  function ucKur() { dxy(660, 1.2, B); B.olcek = 1; B.g.scale.setScalar(1); B.y = yer(B.x, B.z); B.yon = Y.yon(660) + 1.75; ayakSifirla(B); R.faz = DL.uc.faz = 'bekle'; R.t = 0; R.bakan = 0; if (R.yiginlar) R.yiginlar.forEach(function (e) { e.puf = false; }); }
  function ucFaz(f) {
    if (!B) return; if (R.faz === 'yok' || R.bakan) ucKur(); R.faz = DL.uc.faz = f; R.t = 0; R.bitti = false; 
    if (f === 'bin' || f === 'in') { yolBasla(); R.gv = B.hiz; } if (f === 'bin') { R.sev = 1; olay('ucSes', { x: B.x, y: B.y + 1.2, z: B.z }); } if (f === 'bitti') { DL.binek = null; R.sev = 1; R.sel = 0; R.yan2 = false; }
  }
  function bakanBasla(v) { // minik üçboynuz yol kenarından bakar
    if (!B || R.faz !== 'yok' && !R.bakan) return; var o = D.oyuncu; if (o.m > 600) return; var m = (v.m !== undefined ? v.m : -v.z) + 9, d = v.x - Y.egri(-v.z), y = d < 0 ? -1 : 1, w = Y.yariEn(m); R.bakan = 1; R.t = 0; R.faz = 'bakan'; R.yan = y; R.bm = m; B.olcek = 0.62; B.g.scale.setScalar(0.62);
    dxy(m, y * (w + 4.6), B); B.buyu = 0; R.hx = Y.egri(m) + y * (w - 0.1); R.hz = -m; B.yon = Y.yon(m) + PI - y * -1.0; B.yon = Math.atan2(-y, 0.75); B.y = yer(B.x, B.z); ayakSifirla(B); B.g.visible = true;
  }
  function git(C, x, z, v, dt, don) { var dx = x - C.x, dz = z - C.z, u = Math.hypot(dx, dz); if (u < 0.12) { C.gv = yak(C.gv || 0, 0, 8, dt); return u; } var yh = Math.atan2(dx, dz), a = fark(C.yon, yh); C.yon += kis(a * 5, -don, don) * dt; C.gv = yak(C.gv || 0, Math.min(v, u * 2.5) * kis(1.2 - Math.abs(a), 0.1, 1), 5, dt); C.x += Math.sin(C.yon) * C.gv * dt; C.z += Math.cos(C.yon) * C.gv * dt; return u; }
  var VEDA = [757.5, -7.6], UOT = -0.2;
  function ucGuncelle(dt) {
    var C = B, o = D.oyuncu, f, k, surus, seyir = false; R.t += dt; C.t += dt;
    if (R.bakan) { if (B.buyu < 1) { B.buyu = Math.min(1, B.buyu + dt / 0.8); k = 0.62 * (0.04 + 0.96 * B.buyu * B.buyu * (3 - 2 * B.buyu)); B.olcek = k; B.g.scale.setScalar(k); ayakSifirla(B); } /* çalıların arasından büyüyerek çıkar */ if (o.m > 640 || (o.m > R.bm + 16 || o.m < R.bm - 60) && !kadrajda(C.x, C.y + 1, C.z, 2)) { R.bakan = 0; R.faz = 'yok'; C.g.visible = false; } }
    else if (KU.a) C.g.visible = true;
    else { var gor = (o.m > 540 && o.m < 775 && D.an !== 'baslik') || R.zorla; if (!gor) { if (C.g.visible) { C.g.visible = false; R.faz = DL.uc.faz = 'yok'; } return; } if (!C.g.visible && o.m < 634 && !(DL.binek && BIN.ad === 'ucboynuz') && kadrajda(Y.egri(660) + 1.2, yer(Y.egri(660) + 1.2, -660) + 1, -660, 4)) return; if (R.faz === 'yok') ucKur(); C.g.visible = true; }
    if (!C.g.visible) return; f = R.faz; surus = f === 'yuksel' || f === 'ust' || f === 'in';
    var zipH = 0, bak = 0, basE = 0, kuyG = 0.10, kuyH = 4;
    if (f === 'bakan') { git(C, R.hx, R.hz, 2.6, dt, 2); if (R.t > 1.5) { C.yon += kis(fark(C.yon, Math.atan2(o.x - C.x, o.z - C.z)) * 3, -1.5, 1.5) * dt; R.sev = Math.max(R.sev, Math.sin(R.t * 1.2) > 0.6 ? 0.8 : 0); } }
    else if (f === 'bekle') { var uk = 660 - o.m; if (uk > 6 && Math.sin(C.t * 1.5) > 0.8) R.sev = Math.max(R.sev, 0.7); /* kayan Feza'yı yüzü dönük karşılar, yaklaşınca yanını verir */ C.yon += kis(fark(C.yon, Y.yon(660) + kar(0.45, 1.75, yum(6, 15, uk)) + Math.sin(C.t * 1.7) * 0.05) * 5, -1.5, 1.5) * dt; k = Math.atan2(o.x - C.x, o.z - C.z); bak = kis(fark(C.yon, k), -1.0, 1.0); kuyG = 0.2; kuyH = 7; seyir = true; }
    else if (f === 'kutla' && KU.git) { if (git(C, KU.gx, KU.gz, 3.4, dt) < 0.35) { KU.git = false; R.t = 0; } R.sev = 0.6; kuyG = 0.2; kuyH = 6; }
    else if (f === 'kutla') { if (KU.a === 'yan') C.yon += kis(fark(C.yon, Math.atan2(Y.egri(765.5) - C.x, -765.5 - C.z)) * 3, -1.5, 1.5) * dt; k = (R.t * 0.42 + 0.2) % 1; R.sev = k < 0.62 ? 0.9 : Math.min(R.sev, 0.5); zipH = k < 0.62 ? (KU.a === 'son' ? 0.14 : 0.55) * Math.abs(Math.sin(k / 0.62 * PI * 3)) : 0; kuyG = 0.3; kuyH = 9; }
    else if (f === 'bin') { R.bT = undefined; C.yon += kis(fark(C.yon, Y.yon(-C.z)) * 3.4, -1.9, 1.9) * dt; kuyG = 0.05; kuyH = 8; basE = 0.12 * yum(0.2, 0.5, R.t); }
    else if (surus) {
      if (f === 'in') { var kd_ = 0; if (!R.kutuk) R.kutuk = Y.engel('kutuk').filter(function (e) { return e.m > 650; }); for (k = 0; k < R.kutuk.length; k++) if (-C.z > R.kutuk[k].m - 9 && -C.z < R.kutuk[k].m + 3.6) kd_ = 5.5; /* önünde kütük varsa önce üstünden atlar, sonra çöker */ R.gv = yak(R.gv || 0, kd_, kd_ ? 3 : 4.5, dt); if (kd_) { R.t = 0; C.yon += kis(fark(C.yon, Y.yon(-C.z)) * 3, -1.5, 1.5) * dt; } C.x += Math.sin(C.yon) * R.gv * dt; C.z += Math.cos(C.yon) * R.gv * dt; } /* yavaşlar, çöker; Feza yanına atlar */
      else { k = yum(0, 0.7, R.t); var sx_ = Math.sin(C.yon) * UOT, sz_ = Math.cos(C.yon) * UOT; C.x = kar(kar(C.x, o.x - sx_, 0.12), o.x - sx_, k); C.z = kar(kar(C.z, o.z - sz_, 0.12), o.z - sz_, k); }
      if (o.hiz > 0.4 && f !== 'in') C.yon += kis(fark(C.yon, o.yon) * 7, -3.2, 3.2) * dt;
      if (!R.kutuk) R.kutuk = Y.engel('kutuk').filter(function (e) { return e.m > 650; }); for (k = 0; k < R.kutuk.length; k++) { var dm = Math.abs(-C.z - R.kutuk[k].m); if (dm < 3.6) zipH = Math.max(zipH, 1.2 * yum(3.6, 1.5, dm)); /* bütün gövdesi kütüğün üstünden geçer */ }
      if (!R.yiginlar) R.yiginlar = Y.engel('yaprakyigini'); for (k = 0; k < R.yiginlar.length; k++) { var e = R.yiginlar[k], u = e.m - o.m; if (!e.puf && u < 2.1 + (e.r || 1) * 0.5 && u > -1 && Math.abs(e.d - o.d) < (e.r || 1) + 0.8) { e.puf = true; R.toss = 1; olay('yiginPuf', { x: e.x, y: e.y, z: e.z, r: e.r, i: k, e: e }); } else if (!e.puf && u > 0 && u < 6 && Math.abs(e.d - o.d) < (e.r || 1) + 1) basE = Math.max(basE, 0.30 * yum(6, 3, u)); }
      basE = basE * 0.6 + 0.07 * yum(0.3, 1.2, R.t); R.hopT = (R.hopT === undefined ? 3 : R.hopT) - dt; if (R.hopT < 0) { R.hopT = 5 + rnd() * 3; R.hopF = 0.62; R.sev = 0.9; } R.hopF = Math.max(0, (R.hopF || 0) - dt); if (R.hopF > 0) zipH = Math.max(zipH, 0.42 * Math.sin(PI * (1 - R.hopF / 0.62)));
    } else if (f === 'bitti') { if (R.yan2) dxy(750.6, 9.0, v6); else { /* Feza hangi yandan geçtiyse öbür yana çekilir: kameranın önünden geçip Feza'yı örtmez */ if (R.bT === undefined) { R.bT = 0; R.bYan = 0; } R.bT += dt; if (!R.bYan && R.bT > 0.55 && (Math.hypot(o.x - C.x, o.z - C.z) > 4.2 || R.bT > 3)) R.bYan = C.x - Y.egri(-C.z) > o.d ? 1 : -1; if (R.bYan > 0) dxy(750.6, 9.0, v6); else if (R.bYan < 0) dxy(VEDA[0], Math.max(-11, Math.min(VEDA[1], o.d - 4.2)), v6); else v6.set(C.x, 0, C.z); } k = git(C, v6.x, v6.z, 3.4, dt, 2.4); if (k < 0.5) { k = Math.atan2(o.x - C.x, o.z - C.z); C.yon += kis(fark(C.yon, k) * 3, -1.6, 1.6) * dt; R.sel = (R.sel || 0) + dt; } kuyG = 0.2; kuyH = 7; }
    var cok = f === 'bekle' ? (Math.hypot(o.x - C.x, o.z - C.z) < 7 ? 1 : 0) : (f === 'bin' || f === 'in') && !R.bitti && !(f === 'in' && R.t < 0.05) ? 1 : 0; C.cok = yak(C.cok || 0, cok, cok ? 6 : 7, dt); // Feza binerken diz çöker
    adimla(C, dt); var yy = 0; for (k = 0; k < 4; k++) yy += C.ayak[k].py; yy /= 4; C.y = Math.abs(C.y - yy) > 2 ? yy : yak(C.y, yy, 18, dt); C.kalk = KU.a ? KU.y.uc[2] : 0;
    R.sev = Math.max(0, R.sev - dt * 0.7); R.toss = Math.max(0, R.toss - dt * 2.2); var ko = C.ko * kis(C.hiz / 5 / C.olcek, 0, 1), yr = C.yuru ? 1 - C.ko : 0, fz = C.faz * PI * 2, sv = R.sev, nef = Math.sin(C.t * 2.4);
    /* gövde: dörtnalda ön-arka sallanma, yürürken yalpa, sevinince hoplar */
    C.zip = yak(C.zip, zipH, 16, dt); var hop = sv > 0 && !surus ? Math.abs(Math.sin(C.t * 7)) * 0.10 * Math.min(1, sv * 2) : 0; C.egH = kis(-(C.zip - (C.zO || 0)) / Math.max(dt, 1e-3) * 0.10, -0.35, 0.35); C.zO = C.zip; C.egim = yak(C.egim, C.egH, 14, dt); C.yat = yak(C.yat, kis(-C.om * C.hiz * 0.018, -0.16, 0.16), 6, dt);
    var ey = (f === 'bekle' ? 0.09 : -0.13) * C.cok + Math.sin(fz + 0.9) * 0.10 * ko + C.egim + Math.sin(fz * 2) * 0.015 * yr, py = Math.sin(fz + 2.4) * 0.055 * ko + Math.abs(Math.sin(fz)) * 0.02 * yr + nef * 0.006 + hop;
    e0.set(ey, Math.sin(fz) * 0.05 * yr, C.yat + Math.sin(fz) * 0.05 * yr); C.K.govde.position.set(C.P.govde.x, C.P.govde.y + py + C.zip / C.olcek - 0.02 - 0.42 * C.cok, C.P.govde.z); koy(C, 'govde', q0.setFromEuler(e0)); e0.set(ey * 0.55 - Math.sin(fz + 1.9) * 0.09 * ko, -Math.sin(fz) * 0.04 * yr, C.yat); koy(C, 'gogus', q0.setFromEuler(e0));
    C.zipO = C.zip; C.zip = C.zip + hop * 0; R.selK = yak(R.selK || 0, f === 'bitti' && R.sel > 0.3 && R.sel < 3.6 ? 0.20 + 0.07 * Math.sin(R.sel * 9) : f === 'bekle' ? 0.10 * Math.max(0, Math.sin(C.t * 2.1)) * (Math.sin(C.t * 0.7) > 0.2 ? 1 : 0) : 0, 9, dt); C.ayak[1].el = R.selK; bacakKoy(C);
    /* baş: gövdenin sallantısını dengeler, boynuz atışı */
    C.bakY = yak(C.bakY, bak, 3.5, dt); C.basE = yak(C.basE || 0, basE, 7, dt); var at = R.toss > 0 ? Math.sin(R.toss * PI) * -0.55 + 0.15 * R.toss : 0, by = C.bakY + Math.sin(C.t * 0.9) * 0.05 * (1 - ko), be = C.basE + at - ey * 0.75 + nef * 0.02 - sv * 0.12 * Math.abs(Math.sin(C.t * 7)), br = Math.sin(C.t * 1.3) * 0.05 * (1 - ko) + (f === 'bakan' ? Math.sin(C.t * 2) * 0.12 : 0) + sv * Math.sin(C.t * 9) * 0.06;
    e0.set(be * 0.25, by * 0.28, 0); C.K.boyun1.quaternion.setFromEuler(e0); C.K.boyun2.quaternion.copy(C.K.boyun1.quaternion); e0.set(be * 0.5, by * 0.44, br - C.yat * 0.6); C.K.bas.quaternion.setFromEuler(e0);
    C.agiz = yak(C.agiz, Math.max(sv > 0.1 ? 0.9 : 0, ko * (0.45 + 0.25 * Math.sin(fz)), R.toss > 0 ? 0.8 : 0), 12, dt); C.kapak = yak(C.kapak, sv > 0.5 ? 0.10 : 0, 8, dt); C.kuyK = 0.10 * ko - (f === 'bin' ? 0.16 * C.cok : 0); yuz(C, dt); kuyrukSalla(C, dt, 5, kuyG, kuyH + ko * 3);
    C.g.position.set(C.x, C.y + C.kalk, C.z); C.g.rotation.y = C.yon; DL.uc.x = C.x; DL.uc.y = C.y; DL.uc.z = C.z; DL.uc.yon = C.yon;
    if (f === 'bin' || surus) {
      C.g.updateMatrixWorld(true); deri(YB.ucboynuz.ag, YB.ucboynuz.ot, v0); BIN.ad = 'ucboynuz'; if (f === 'bin' || f === 'in') { BIN.x = v0.x; BIN.z = v0.z; } else { BIN.x = o.x; BIN.z = o.z; } BIN.y = v0.y; BIN.yon = C.yon; BIN.egim = ey * 0.7; BIN.yat = C.yat; BIN.hiz = C.hiz; BIN.t = 1; BIN.s = undefined; if ((f === 'bin' || f === 'in') && yolAdim('ucboynuz', f === 'in', C.cok > 0.85 && (f === 'in' ? R.gv < 0.7 : Math.abs(fark(C.yon, Y.yon(-C.z))) < 0.3), dt) && !R.bitti) { R.bitti = true; olay('binekFazBitti', { ad: 'ucboynuz', faz: f }); } DL.binek = BIN;
      if (f === 'in' && R.bitti && YS.t > 1.3) ucFaz('bitti');
    }
  }

  DV.on('sahneIstek', function (v) { if (v.ad === 'yuva_son') kutla('son'); else if (v.ad === 'yuva_kavusma') kutla('yan'); else if (v.ad === 'yuva_oksa' && KU.a === 'yan' && !KU.oksa) { KU.oksa = true; if (U) gecis('kutla', 1.3, 0); } }); // okşama çekimi yakın: baş alçalır, kadrajda kalır
  function ucYer(x, z) { return function (v) { v.set(x, 0, z); dunyaya(B, v); v.y = yer(v.x, v.z); }; }
  function istek(v) { if (v.ad === 'uzunboyun') { if (U) uzFaz(v.faz); } else if (v.ad === 'ucboynuz') { if (B) ucFaz(v.faz); } }
  DV.on('binekIstek', istek);
  /* baştan başlama ve bölüm atlama: biniş biter, pamuk bulutlar ve şapka silinir (kurtarmada binek sürer) */
  function birakHep(v) { if (v && v.kurtarma) return; DL.binek = null; BU.no = 3; BU.sapka = 0; BU.k[0] = BU.k[1] = BU.k[2] = 0; for (var i = 0; i < NT; i++) if (tp[i]) tp[i].v = 0; kutlaBitir(); S.faz = DL.uz.faz = 'yok'; R.faz = DL.uc.faz = 'yok'; R.bakan = 0; if (U) U.g.visible = false; if (B) B.g.visible = false; }
  DV.on('sifirla', birakHep); DV.on('isinla', birakHep);
  /* taşırken ekrana kısa dokununca küçük sevimli tepki: uzunboyun gülüp başını sallar, üçboynuz boynuz atıp hoplar (en sık 2 sn) */
  var dokT = -9; DV.on('binekDokun', function (v) {
    if (D.t - dokT < 2) return; if (v.ad === 'uzunboyun' && U && S.faz === 'ust') { dokT = D.t; U.kik = 1; U.gulum = 1; }
    else if (v.ad === 'ucboynuz' && B && R.faz === 'ust') { dokT = D.t; R.toss = 1; R.sev = 1; if (!(R.hopF > 0)) R.hopF = 0.62; olay('ucSes', { x: B.x, y: B.y + 1.2, z: B.z }); }
  });
  DV.on('ritimOlay', function (v) { if (v.tur === 'bakan') bakanBasla(v); });
  DV.on('an', function (v) { if (v && v.id && v.id !== 'yuva') kutlaBitir(); if (DL.binek && v && v.id && (v.id === 'baslik' || v.id === 'yumurta')) DL.binek = null; });

  /* katı kapsüller: Feza gövdelerin içine girmez (binerken oyuncu.js kendi bineğini saymaz) */
  function kapsul(C, yaz, a, b, r, ya, yb, zb) { v0.copy(C.mp[a]); v0.y += ya || 0; dunyaya(C, v0); v1.copy(C.mp[b]); v1.y += yb || 0; v1.z += zb || 0; dunyaya(C, v1); yaz(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, r * C.olcek); }
  function bacakKap(C, yaz, r) { for (var i = 0; i < 4; i++) { var f = C.ayak[i]; v0.copy(C.mp[f.a]); dunyaya(C, v0); yaz(v0.x, v0.y, v0.z, f.kx, f.ky + f.y + C.zip + r, f.kz, r * C.olcek); } }
  if (DV.kati && DV.kati.canli) {
    DV.kati.canli('uzunboyun', function (yaz) { var C = U; if (!C || !C.g.visible || S.faz === 'yok') return; kapsul(C, yaz, 'govde', 'gogus', 1.45, -0.6, -0.6); kapsul(C, yaz, 'boyun1', 'boyun4', 0.75); kapsul(C, yaz, 'boyun4', 'boyun8', 0.62); kapsul(C, yaz, 'boyun8', 'bas', 0.55); v0.copy(C.mp.bas); dunyaya(C, v0); v1.set(0, -0.05, 1.45).applyQuaternion(C.mq.bas).add(C.mp.bas); dunyaya(C, v1); yaz(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, 0.72 * C.olcek); bacakKap(C, yaz, 0.45); });
    DV.kati.canli('ucboynuz', function (yaz) { var C = B; if (!C || !C.g.visible) return; kapsul(C, yaz, 'govde', 'gogus', 0.56, -0.02, 0); v0.copy(C.mp.bas); dunyaya(C, v0); v1.copy(C.mp.bas); v1.z += 0.75; v1.y -= 0.1; dunyaya(C, v1); yaz(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, 0.42 * C.olcek); kapsul(C, yaz, 'kuyruk1', 'kuyruk4', 0.22); bacakKap(C, yaz, 0.17); });
  }

  DV.modul('dostlar', {
    kur: async function (c) {
      var g = await DV.model('uzunboyun'), k = await DV.model('ucboynuz');
      topKur(c);
      if (g) {
        U = canli(g, c, UAY); U.boyN = []; U.boyS = []; U.boyD = []; U.boyL = 0; for (var i = 1; i <= NB; i++) { var a = U.P['boyun' + i], b = i < NB ? U.P['boyun' + (i + 1)] : U.P.bas, u = b.clone().sub(a); U.boyN.push('boyun' + i); U.boyS.push(u.length()); U.boyL += u.length(); U.boyD.push(u.normalize()); }
        YB.uzunboyun = { ag: U.ag, bin: [deriSec(U.ag, 0, 9.85, 0.12, 14, 19), deriSec(U.ag, 0, 9.12, 0.1, 14, 19)], ot: deriSec(U.ag, 0, 8.32, 0.07, 14, 19), yer: function (v) { v.set(H.x + Math.sin(H.yon) * 2.95, 0, H.z + Math.cos(H.yon) * 2.95); v.y = yer(v.x, v.z); } };
        U.adimF = function (f) { sacil(f.px, Y.NEHIR.y + 0.1, f.pz, 7, 0.42, 2.6, 3.4, 9, SU); olay('dostAdim', { x: f.px, y: Y.NEHIR.y, z: f.pz, guc: 1, su: true }); if (DV.su && DV.su.halka) DV.su.halka(f.px, f.pz, 1); };
      }
      if (k) { B = canli(k, c, BAY); YB.ucboynuz = { ag: B.ag, bin: [deriSec(B.ag, 0, -1.3, 0.12, 0, 9), deriSec(B.ag, 0, -0.78, 0.12, 0, 9)], ini: [], ot: deriSec(B.ag, 0, UOT, 0.12, 0, 9), yer: ucYer(0, -2.2), inYer: ucYer(-1.4, 0.25) }; // kuyruk → sağrı → sırt
        B.adimF = function (f) { if (B.hiz > 3 && !R.bakan) { top(f.px, f.py + 0.10, f.pz, 0.09 + rnd() * 0.05, 0.5, (rnd() - 0.5) * 0.8 - Math.sin(B.yon) * 0.6, 0.7, (rnd() - 0.5) * 0.8 - Math.cos(B.yon) * 0.6, 0.3, TOZ); if (f.on) top(f.px, f.py + 0.06, f.pz, 0.08, 0.4, (rnd() - 0.5) * 1.6, 0.5, (rnd() - 0.5) * 1.6, 0.3, TOZ); } if (B.hiz > 3 && !R.bakan) olay('dostAdim', { x: f.px, y: f.py, z: f.pz, guc: 0.4, su: false }); }; }
    },
    guncelle: function (dt) { if (dt <= 0) return; if (KU.a && D.oyuncu.m < 730) kutlaBitir(); if (U) uzGuncelle(dt); if (B) ucGuncelle(dt); topGuncelle(dt); }
  });
  /* kameradan SONRA çalışır: üçboynuzdan inince çekim Feza'nın arkasına kestiği anda üçboynuz kameranın dibinde (arkası dönük) kalmaz; ileride solda, yüzü Feza'ya dönük el sallar */
  var kx = 0, kz = 0; DV.modul('dostlar_son', { guncelle: function () {
    var p = DV.ctx.kamera.position, kes = Math.hypot(p.x - kx, p.z - kz) > 2.5; kx = p.x; kz = p.z; DV.ctx.kamera.updateMatrixWorld();
    if (!kes || !B || R.faz !== 'bitti' || KU.a) return; var geri = DV.ctx.kamera.matrixWorld.elements[10] < 0; if (geri ? R.yan2 : R.t > 3) return; /* yuva sahnesi geriye bakar: kavuşma çekimindeki yerinde bekler, çekimler arasında yer değiştirmez */
    R.yan2 = geri; if (geri) dxy(750.6, 9.0, B); else dxy(VEDA[0], VEDA[1], B); B.y = yer(B.x, B.z); B.yon = Math.atan2(D.oyuncu.x - B.x, D.oyuncu.z - B.z); B.gv = 0; ayakSifirla(B); R.sel = 0.2; R.sev = 0.6; B.g.position.set(B.x, B.y, B.z); B.g.rotation.y = B.yon;
  } });
})();
