/* Yarış izleri ve ikramlar. Yiyecekler doğrudan çantadan çıkar. */
(function(){
'use strict';
const T=THREE,B=DV.bolum===4,Y=DV.yol,O=DV.durum.oyuncu,S=DV.yum,{sin,cos,PI,abs,min,max}=Math;
// Ayrı çalışan bu iki bölüm, ilk üç bölümdeki yerel meyve.js modellerinin aynı mürekkep ve renklerini kullanır.
const MUREKKEP=0x1b1420;
  function boya(g, c, c2) { // c2 verilirse yükseklikle geçiş
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
    var p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), A = new THREE.Color(c), B = new THREE.Color(c2 === undefined ? c : c2), C = new THREE.Color();
    g.computeBoundingBox(); var y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0 || 1;
    for (var i = 0; i < n; i++) { C.copy(A).lerp(B, DV.yum(0.25, 0.8, (p.getY(i) - y0) / h)); a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  }
  function kabuk(g, k) { // ters çevrilmiş şişik kopya: yalnız kenarda görünür = dış çizgi
    var t = g.clone(); t.deleteAttribute('normal'); t.deleteAttribute('color'); t = THREE.BufferGeometryUtils.mergeVertices(t, 1e-4); t.computeVertexNormals();
    var p = t.attributes.position, n = t.attributes.normal; for (var i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k);
    var ix = t.index.array; for (i = 0; i < ix.length; i += 3) { var q = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = q; }
    return boya(t, MUREKKEP);
  }
  function kure(r, x, y, z, sx, sy, sz, w, h) { var g = new THREE.SphereGeometry(r, w || 12, h || 9); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x || 0, y || 0, z || 0); return g; }
  /* çizgi film etli kemiği: X boyunca, iki ucu çift topuzlu krem kemik, ortasında parlak pişmiş altın-kahve et */
  function etR(u, a) { return (0.115 + 0.165 * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(u)), 2.7)), 0.55)) * (1 + 0.045 * Math.sin(3 * a + u * 4) + 0.03 * Math.sin(u * 7 + 1)); }
  function kemikKur() {
    var EB = 0.33, KREM = 0xfff3d6, KREM2 = 0xffe2ae, l = [], i, j, k, p;
    var sap = new THREE.LatheGeometry([[0.001, -0.5], [0.1, -0.48], [0.078, -0.38], [0.07, -0.25], [0.07, 0.25], [0.078, 0.38], [0.1, 0.48], [0.001, 0.5]].map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 14).rotateZ(Math.PI / 2);
    l.push(boya(sap, KREM2, KREM), kabuk(sap, 0.024));
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { var g = kure(0.148, sx * 0.545, sy * 0.118, 0, 1.02, 1, 0.92, 16, 12); l.push(boya(g, KREM2, KREM), kabuk(g, 0.028)); }); });
    /* et: uçları açık renk (pişmiş kenar), sırtı altın, altı kızarmış */
    var NU = 26, NA = 28, pos = [], renk = [], ix = [], C = new THREE.Color(), alt = new THREE.Color(0x87390f), ust = new THREE.Color(0xcf742a), uc = new THREE.Color(0xf6c078);
    for (i = 0; i <= NU; i++) { var u = Math.sin((-1 + 2 * i / NU) * Math.PI / 2); for (j = 0; j < NA; j++) {
      var a = j / NA * Math.PI * 2, r = i === 0 || i === NU ? 0.06 : etR(u, a); pos.push(u * EB, Math.cos(a) * r, Math.sin(a) * r);
      C.copy(alt).lerp(ust, DV.yum(-0.75, 0.55, Math.cos(a))).lerp(uc, 0.85 * DV.yum(0.86, 0.95, Math.abs(u))); renk.push(C.r, C.g, C.b);
      if (i < NU) { var q = (j + 1) % NA; k = i * NA; ix.push(k + j, k + q, k + NA + j, k + q, k + NA + q, k + NA + j); }
    } }
    function cevir(I) { for (var x = 0; x < I.length; x += 3) { var b = I[x + 1]; I[x + 1] = I[x + 2]; I[x + 2] = b; } return I; }
    var et = new THREE.BufferGeometry(); et.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); et.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); et.setIndex(ix); et.computeVertexNormals();
    if (et.attributes.normal.getY((NU >> 1) * NA) < 0) { et.setIndex(cevir(ix)); et.computeVertexNormals(); }
    l.push(et.toNonIndexed(), kabuk(et, 0.03));
    /* yüzeye oturan kısa fırça izi (parlama ve ızgara çizgisi); uv: [[u, açı]...] orta çizgi */
    function serit(uv, en, kalk, c) {
      var P = [], n = uv.length, I = [], m, b;
      for (m = 0; m < n; m++) { var o = uv[Math.max(0, m - 1)], s = uv[Math.min(n - 1, m + 1)], tu = (s[0] - o[0]) * EB, ta = (s[1] - o[1]) * 0.26, uz = Math.hypot(tu, ta) || 1, w = en * Math.sqrt(Math.max(0, 1 - Math.pow(2 * m / (n - 1) - 1, 2)));
        for (b = -1; b <= 1; b++) { var uu = uv[m][0] - ta / uz * w * b / EB, aa = uv[m][1] + tu / uz * w * b / 0.26, rr = etR(uu, aa) + kalk * (b ? 0.55 : 1); P.push(uu * EB, Math.cos(aa) * rr, Math.sin(aa) * rr); }
        if (m < n - 1) for (b = 0; b < 2; b++) { var h = m * 3 + b; I.push(h, h + 1, h + 3, h + 1, h + 4, h + 3); } }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      var N = g.attributes.normal, orta = (n >> 1) * 3 + 1; if (N.getY(orta) * P[orta * 3 + 1] + N.getZ(orta) * P[orta * 3 + 2] < 0) { g.setIndex(cevir(I)); g.computeVertexNormals(); }
      return boya(g, c);
    }
    function cizik(u0, a0, u1, a1, bk) { var o = []; for (var m = 0; m <= 8; m++) { var f = m / 8; o.push([u0 + (u1 - u0) * f, a0 + (a1 - a0) * f + (bk || 0) * Math.sin(f * Math.PI)]); } return o; }
    [1, -1].forEach(function (s) { // iki yüz de aynı güzellikte
      l.push(serit(cizik(-0.62, s * 0.86, 0.12, s * 0.74, -s * 0.1), 0.03, 0.012, 0xfff6d8), serit(cizik(0.3, s * 0.74, 0.44, s * 0.76), 0.028, 0.012, 0xfff6d8));
      [-0.42, 0.02, 0.46].forEach(function (u) { l.push(serit(cizik(u - 0.1, s * 2.25, u + 0.1, s * 1.45), 0.017, 0.008, 0x7c3010)); });
    });
    return THREE.BufferGeometryUtils.mergeGeometries(l.map(function (g) { return g.index ? g.toNonIndexed() : g; }));
  }
  /* 2. BÖLÜM: tombul gümüş-turkuaz çizgi balık. Burnu +X, yanları ±Z; kemikle aynı ölçüde (boy ~1,3) */
  function balikKur() {
    var l = [], i, SIRT = 0x12a5b8, KARIN = 0xf4fdff, YUZGEC = 0xffb53c, YUZ2 = 0xffd97a;
    function sekil(g, f) { var p = g.attributes.position, v = new THREE.Vector3(); for (var q = 0; q < p.count; q++) { v.fromBufferAttribute(p, q); f(v); p.setXYZ(q, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
    var g = new THREE.SphereGeometry(1, 26, 18); g.rotateZ(Math.PI / 2);
    sekil(g, function (v) { var u = v.x, inc = u < 0 ? 1 - 0.62 * Math.pow(-u, 1.7) : 1 - 0.1 * u * u; v.set(u * 0.52, v.y * 0.37 * inc + (u < 0 ? 0.02 * u : 0), v.z * 0.25 * inc); });
    /* gövde boyası: gümüş karın, turkuaz sırt, sınırda açık şerit */
    var b = boya(g, KARIN, SIRT), p = b.attributes.position, c = b.attributes.color, A = new THREE.Color(KARIN), O = new THREE.Color(0x7fe3ea), S_ = new THREE.Color(SIRT), K = new THREE.Color(0x0b7f98), C = new THREE.Color();
    for (i = 0; i < p.count; i++) { var h = p.getY(i) / 0.37, x = p.getX(i); C.copy(A).lerp(O, DV.yum(-0.35, 0.02, h)).lerp(S_, DV.yum(0.02, 0.4, h)); if (h > 0.3 && x < 0.16) C.lerp(K, 0.55 * DV.yum(0.55, 0.85, Math.sin(x * 26 + 1.2))); c.setXYZ(i, C.r, C.g, C.b); }
    l.push(b, kabuk(g, 0.032));
    /* kuyruk: iki yuvarlak lop; sırt ve karın yüzgeci; yan yüzgeçler */
    [[0.21, 0.6], [-0.2, -0.6]].forEach(function (q) { var k = kure(1, 0, 0, 0, 0.21, 0.115, 0.05, 14, 10); k.rotateZ(Math.PI - q[1]); k.translate(-0.62, q[0] * 0.78, 0); l.push(boya(k, YUZGEC, YUZ2), kabuk(k, 0.028)); });
    var sy = kure(1, 0, 0, 0, 0.23, 0.13, 0.045, 14, 10); sy.rotateZ(-0.22); sy.translate(-0.06, 0.36, 0); l.push(boya(sy, YUZGEC, YUZ2), kabuk(sy, 0.026));
    var ka = kure(1, 0, 0, 0, 0.12, 0.09, 0.04, 12, 8); ka.rotateZ(0.5); ka.translate(-0.12, -0.35, 0); l.push(boya(ka, YUZGEC, YUZ2), kabuk(ka, 0.024));
    [1, -1].forEach(function (z) {
      var f = kure(1, 0, 0, 0, 0.13, 0.075, 0.03, 12, 8); f.rotateZ(0.5); f.rotateY(z * 0.5); f.translate(-0.05, -0.09, z * 0.26); l.push(boya(f, YUZGEC, YUZ2), kabuk(f, 0.02));
      /* koca göz, parlak bebek, ışıltı; pembe yanak; gülen ağız */
      var gz = kure(0.125, 0.27, 0.075, z * 0.165, 1, 1.08, 0.55, 14, 10); l.push(boya(gz, 0xffffff), kabuk(gz, 0.02));
      l.push(boya(kure(0.078, 0.292, 0.072, z * 0.222, 1, 1.12, 0.4, 12, 8), MUREKKEP), boya(kure(0.03, 0.318, 0.108, z * 0.252, 1, 1, 0.5, 8, 6), 0xffffff));
      l.push(boya(kure(0.055, 0.2, -0.085, z * 0.212, 1.2, 0.8, 0.35, 10, 6), 0xff9fb0));
      for (i = 0; i < 5; i++) { var a = -2.5 + i * 0.42; l.push(boya(kure(0.017, 0.4 + Math.cos(a) * 0.085, -0.035 + Math.sin(a) * 0.075, z * (0.15 - i * 0.022), 1.3, 1, 0.8, 6, 5), MUREKKEP)); }
    });
    return THREE.BufferGeometryUtils.mergeGeometries(l.map(function (q) { return q.index ? q.toNonIndexed() : q; }));
  }
  /* 3. BÖLÜM: iri, parlak yaprak demeti. Sapları aşağıda, sarı sarmaşık kurdeleyle bağlı, düğümünde pembe çiçek. Boyu +Y, yüzleri ±Z (iki yüzü de aynı güzellikte) */
  function yaprakKur() {
    var l = [], DUGUM = -0.2, AZ = !DV.pc; // tablette daha az köşe, aynı görünüş
    function yap(o) { // o: ac (dikeyden açı), kiv (uca doğru kıvrılma), boy, en, z (katman), zb (öne eğilme), c koyu, c2 açık, damar
      var NU = AZ ? 6 : 11, NV = AZ ? 2 : 4, KAL = 0.05, ox = o.x || 0, P = [], C = [], I = [], i, j, k, A = new THREE.Color(o.c), B = new THREE.Color(o.c2), K = new THREE.Color();
      var ax = [ox], ay = [DUGUM], th = []; for (i = 0; i <= 40; i++) { var a = o.ac + o.kiv * i / 40; th.push(a); if (i < 40) { ax.push(ax[i] + Math.sin(a) * o.boy / 40); ay.push(ay[i] + Math.cos(a) * o.boy / 40); } }
      function en(u) { return u < 0.16 ? 0.022 + 0.018 * u : o.en * Math.pow(Math.sin(Math.PI * Math.pow((u - 0.16) / 0.84, 0.72)), 0.8) * (1 + 0.035 * Math.sin(u * 34)) + 0.022 * (1 - u); }
      function yer(u, v, yz, kalk) { var f = DV.kis(u, 0, 1) * 40, m = Math.min(39, Math.floor(f)), e = f - m, w = en(u), s = th[m], X = DV.kar(ax[m], ax[m + 1], e), Y_ = DV.kar(ay[m], ay[m + 1], e), kal = Math.max(0.012, KAL * Math.sqrt(Math.max(0, 1 - v * v)) * (0.35 + 0.65 * Math.min(1, w / (o.en * 0.7)))) ;
        return [X + Math.cos(s) * v * w, Y_ - Math.sin(s) * v * w, o.z + o.zb * u * u - Math.abs(v) * w * 0.16 * (o.z < 0 ? -1 : 1) + yz * (Math.abs(v) > 0.999 ? 0 : kal + (kalk || 0))]; }
      [1, -1].forEach(function (yz) { var q = P.length / 3; for (i = 0; i <= NU; i++) for (j = 0; j <= NV; j++) { var u = i / NU, v = j / NV * 2 - 1, p = yer(u, v, yz); P.push(p[0], p[1], p[2]);
          K.copy(A).lerp(B, DV.yum(0.1, 0.95, u) * 0.75 + 0.25 * DV.yum(0.45, 1, Math.abs(v))); if (v * (o.ac < 0 ? -1 : 1) > 0.01) K.multiplyScalar(0.86); C.push(K.r, K.g, K.b);
          if (i < NU && j < NV) { k = q + i * (NV + 1) + j; if (yz > 0) I.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1); else I.push(k, k + NV + 1, k + 1, k + 1, k + NV + 1, k + NV + 2); } } });
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
      l.push(g.toNonIndexed(), kabuk(g, 0.026));
      function serit(uv, w, c) { [1, -1].forEach(function (yz) { var S_ = [], J = [], n = uv.length, m, b; for (m = 0; m < n; m++) { var t = m / (n - 1), ww = w * (uv.duz ? 1 - 0.75 * t : Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2)))), a0 = yer(uv[Math.max(0, m - 1)][0], uv[Math.max(0, m - 1)][1], yz, 0.008), a1 = yer(uv[Math.min(n - 1, m + 1)][0], uv[Math.min(n - 1, m + 1)][1], yz, 0.008), tx = a1[0] - a0[0], ty = a1[1] - a0[1], uz = Math.hypot(tx, ty) || 1, p = yer(uv[m][0], uv[m][1], yz, 0.009);
            for (b = -1; b <= 1; b += 2) S_.push(p[0] - ty / uz * ww * b, p[1] + tx / uz * ww * b, p[2]); if (m < n - 1) { k = m * 2; if (yz > 0) J.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else J.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
          var h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(S_, 3)); h.setIndex(J); h.computeVertexNormals(); if (h.attributes.normal.getZ(n >> 1) * yz < 0) { for (m = 0; m < J.length; m += 3) { b = J[m]; J[m] = J[m + 1]; J[m + 1] = b; } h.setIndex(J); h.computeVertexNormals(); } l.push(boya(h, c)); }); }
      function dizi(u0, v0, u1, v1, bk, duz) { var r = []; for (var m = 0, N8 = AZ ? 2 : 8; m <= N8; m++) { var f = m / N8; r.push([u0 + (u1 - u0) * f, v0 + (v1 - v0) * f + (bk || 0) * Math.sin(f * Math.PI)]); } r.duz = duz; return r; }
      serit(dizi(0.1, 0, 0.93, 0, 0, true), 0.02 + 0.02 * o.en, o.damar);
      (AZ ? [0.36, 0.6] : [0.34, 0.5, 0.66]).forEach(function (u) { [-1, 1].forEach(function (s) { serit(dizi(u, 0, u + 0.13, s * 0.72, s * 0.06, true), 0.011, o.damar); }); });
      var py = o.ac < 0 ? 1 : -1; serit(dizi(0.4, py * 0.62, 0.72, py * 0.52, py * 0.1, AZ), 0.024, 0xfbffe0); // fırça parlaması
    }
    var Z1 = 0x0f8a4c, Z2 = 0x3ccf5a, L1 = 0x55b81f, L2 = 0xc4f03c, T1 = 0x0d8a78, T2 = 0x3fd9a4;
    [1, -1].forEach(function (s) {
      yap({ ac: s * 0.72, kiv: s * 0.55, boy: 0.96, en: 0.2, z: -0.05 * s, zb: 0.02 * s, c: T1, c2: T2, damar: 0xb8f7d2 });
      yap({ ac: s * 0.3, kiv: s * 0.3, boy: 1.06, en: 0.22, z: 0.04 * s, zb: 0.05 * s, c: Z1, c2: Z2, damar: 0xd2f79a });
      yap({ ac: s * 1.12, kiv: s * 0.75, boy: 0.66, en: 0.15, z: 0.1 * s, zb: 0.05, c: L1, c2: L2, damar: 0xf4ffc0 });
      yap({ ac: s * -0.06, kiv: s * -0.12, boy: 0.8, en: 0.19, z: 0.15 * s, zb: 0.05 * s, c: L1, c2: L2, damar: 0xf4ffc0 });
      yap({ ac: s * -0.5, kiv: s * -0.35, boy: 0.62, en: 0.15, z: 0.17 * s, zb: 0.04 * s, c: Z1, c2: Z2, damar: 0xd2f79a });
    });
    /* saplar: düğümün altında açılan, uçları açık renk kesik saplar */
    [[-0.34, -0.05], [-0.14, 0.05], [0.03, -0.04], [0.18, 0.06], [0.36, 0]].forEach(function (q, i) { var h = 0.36 + 0.05 * (i % 2), g = new THREE.CylinderGeometry(0.042, 0.05, h, AZ ? 5 : 8, 1); g.translate(0, -h / 2, 0); g.rotateZ(q[0]); g.translate(q[0] * 0.1, DUGUM + 0.02, q[1]); l.push(boya(g, 0xb8e07a, 0x6cbf3a), kabuk(g, 0.024)); var u = kure(0.046, Math.sin(q[0]) * h + q[0] * 0.1, DUGUM + 0.02 - Math.cos(q[0]) * h, q[1], 1, 0.4, 1, AZ ? 5 : 8, AZ ? 3 : 6); l.push(boya(u, 0xfdf6cf)); });
    /* sarmaşık kurdele: iki dolam + iki yüzde fiyonk + kıvrık uçlar + çiçek */
    var KUR = 0xff9d1f, KUR2 = 0xffd84a;
    function boru(n, r, kapali) { var g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map(function (q) { return new THREE.Vector3(q[0], q[1], q[2]); }), !!kapali), n.length * (AZ ? 2 : 3), r, AZ ? 4 : 6, !!kapali); l.push(boya(g, KUR, KUR2), kabuk(g, 0.02)); }
    [0.05, -0.05].forEach(function (y, i) { var g = new THREE.TorusGeometry(0.135, 0.046, AZ ? 4 : 8, AZ ? 10 : 20); g.rotateX(Math.PI / 2 + (i ? 0.12 : -0.12)); g.scale(1, 1, 1.25); g.translate(0, DUGUM + y, 0); l.push(boya(g, KUR, KUR2), kabuk(g, 0.022)); });
    [1, -1].forEach(function (yz) { var z = yz * 0.235;
      [1, -1].forEach(function (s) {
        boru([[0, DUGUM, z], [s * 0.13, DUGUM + 0.12, z + yz * 0.03], [s * 0.3, DUGUM + 0.13, z + yz * 0.02], [s * 0.35, DUGUM + 0.01, z], [s * 0.24, DUGUM - 0.07, z + yz * 0.01], [s * 0.1, DUGUM - 0.04, z]], 0.032, true);
        boru([[s * 0.03, DUGUM - 0.03, z], [s * 0.11, DUGUM - 0.16, z + yz * 0.03], [s * 0.21, DUGUM - 0.25, z + yz * 0.02], [s * 0.31, DUGUM - 0.22, z], [s * 0.29, DUGUM - 0.14, z]], 0.024);
      });
      for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2 + 0.3, t = kure(1, 0, 0, 0, 0.075, 0.062, 0.035, AZ ? 6 : 10, AZ ? 4 : 7); t.rotateZ(a); t.translate(Math.cos(a) * 0.075, DUGUM + Math.sin(a) * 0.075, z + yz * 0.055); l.push(boya(t, 0xff4d8d, 0xff9cc4), kabuk(t, 0.018)); }
      var o = kure(0.048, 0, DUGUM, z + yz * 0.09, 1, 1, 0.7, AZ ? 6 : 10, AZ ? 4 : 7); l.push(boya(o, 0xffc21f, 0xfff0a0), kabuk(o, 0.014));
    });
    return THREE.BufferGeometryUtils.mergeGeometries(l.map(function (q) { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }));
  }
  function toon(parla, isik) { // isik: güneş/gölge payı (yıldız gölgede de parlasın)
    var k = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); k.minFilter = k.magFilter = THREE.NearestFilter; k.needsUpdate = true;
    var m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: k });
    m.onBeforeCompile = function (s) { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ' + parla.toFixed(2) + ';' + (isik ? '\n diffuseColor.rgb *= ' + isik.toFixed(2) + ';' : '')); };
    m.customProgramCacheKey = function () { return 'meyve' + parla + '_' + (isik || 1); };
    return m;
  }

function kur(c,F,can,paylas){
 const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),obj=new T.Object3D(),renk=new T.Color();
 /* Hız izleri: yola fırçayla çizilmiş üç ışıklı ok. Yolun eğimine serilir, hepsi tek çizim. */
 function okBoya(){
  const W=256,H=256,q=document.createElement('canvas');q.width=W;q.height=H;
  const x=q.getContext('2d'),rn=DV.rasgele(4545);
  const tay=(k,u,p)=>[W/2+k*u*104,54+66*p+44*u*u*.35+34*u]; // k yan, u ortadan uca 0..1, p sıra
  [[0xffe95a,'#fff9cf','#e79a1c'],[0xff9a3a,'#ffe3a0','#d1521c'],[0xff5fae,'#ffd0e4','#b92678']].forEach((r,p)=>{
   const ana='#'+r[0].toString(16);
   function kol(en,renk,alfa,kay,uc){ // ucu incelen, kenarı titrek fırça vuruşu
    x.globalAlpha=alfa;x.fillStyle=renk;x.beginPath();
    const ust=[],alt=[];
    for(let i=-14;i<=14;i++){const u=abs(i)/14,[X,Y0]=tay(i<0?-1:1,u*uc,p),e=en*(1-.62*u*u)*(1+.16*(rn()-.5));ust.push([X,Y0+kay-e]);alt.unshift([X,Y0+kay+e])}
    ust.concat(alt).forEach((n,i)=>x[i?'lineTo':'moveTo'](n[0],n[1]));x.closePath();x.fill()}
   x.lineJoin='round';
   kol(19,ana,.22,2,1.06);kol(16.5,'#6b3a2c',.8,1.5,1);kol(13.6,r[2],1,1,.985);kol(11.6,ana,1,-1,.97);
   // kuru fırça telleri ve ortada ışık
   for(let i=0;i<34;i++){const k=rn()<.5?-1:1,u=.05+.78*rn(),b=.09+.16*rn(),y=(rn()-.5)*15*(1-.5*u);x.globalAlpha=.22+.35*rn();x.strokeStyle=i%3?r[1]:r[2];x.lineWidth=.8+1.6*rn();x.beginPath();let n=tay(k,u,p);x.moveTo(n[0],n[1]+y);n=tay(k,min(.95,u+b),p);x.lineTo(n[0],n[1]+y*.8);x.stroke()}
   kol(2.6,r[1],.85,-4.5,.8);
   for(let i=0;i<9;i++){const n=tay(rn()<.5?-1:1,.8+.3*rn(),p);x.globalAlpha=.75;x.fillStyle=i%2?ana:r[1];x.beginPath();x.arc(min(250,max(6,n[0])),n[1]+(rn()-.5)*26,1.2+2.3*rn(),0,7);x.fill()}
  });
  const tx=new T.CanvasTexture(q);tx.anisotropy=8;if('colorSpace' in tx)tx.colorSpace=T.SRGBColorSpace;return tx
 }
 const OKX=8,OKZ=8,okYer=B?[981,999,1027,1051,1084,1103,1129]:[1125,1140,1161,1180,1206,1223],okD=[0,2.15,-1.44,0,1.82,-2.11,.1];
 const okG=new T.BufferGeometry(),okA=okYer.map(()=>0),okN=(OKX+1)*(OKZ+1);
 {const p=[],uv=[],ix=[];
  okYer.forEach((x,n)=>{for(let j=0;j<=OKZ;j++)for(let i=0;i<=OKX;i++){
    const m=x-2.2+4.4*j/OKZ;Y.dunya(m,okD[n]*.9+2.9*(i/OKX-.5),v);v.y=Y.yukseklik(v.x,v.z)+.035;
    p.push(v.x,v.y,v.z);uv.push(i/OKX,j/OKZ);
    if(i&&j){const k=n*okN+j*(OKX+1)+i;ix.push(k-OKX-2,k-OKX-1,k,k-OKX-2,k,k-1)}}});
  okG.setAttribute('position',new T.Float32BufferAttribute(p,3));okG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  okG.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(p.length/3*4),4));okG.setIndex(ix)}
 const okM=new T.MeshBasicMaterial({map:okBoya(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 DV.goruntu.hazirla(okM,{cizgi:0,lekesiz:true});
 const oklar=new T.Mesh(okG,okM);oklar.name='Hız izleri';oklar.frustumCulled=false;oklar.visible=false;oklar.renderOrder=-1;F.g.add(oklar);
 const yuz=toon(.34), azik=new T.Mesh(B?kemikKur():balikKur(),yuz),demet=new T.Mesh(yaprakKur(),yuz);
 azik.name=B?'Etli kemik':'Turkuaz balık';
 demet.name='Otobur için çiçekli yaprak demeti';
 azik.visible=demet.visible=false;
 F.g.add(azik,demet);
 function ucur(p,boy,u,yon,t){
   azik.visible=true;
   azik.position.copy(p);
   // İki taraftan da okunabilen yüz, avuçta küçük ve yakalama anında yatay.
   const yay=sin(PI*u);
   const aci=B?.35*(1-u)-2*PI*S(.015,.98,u):.44*sin(PI*(u*2+.15))+.14*sin(12*t)*yay;
   azik.rotation.set(.14*sin(2*PI*u), (B||yon>0?0:PI)+.22*yay*sin(3*PI*u),aci,'YXZ');
   azik.scale.setScalar(boy)
 }
 // Ağızda ya da havada tutulan ikram: yönünü ve yerini paylas.js verir.
 function tutar(p,q,boy){azik.visible=true;azik.position.copy(p);azik.quaternion.copy(q);azik.scale.setScalar(boy)}
 const kafaQ=new T.Quaternion(),yQ=new T.Quaternion(),yE=new T.Euler();
 // Yaprak demeti ağızda ısırık ısırık küçülür, her ısırıkta kırıntı dökülür.
 function gevis(r,alan){
   const u=r.t-r.yedi,son=2.05;if(u<0||u>son)return;
   const n=min(4,Math.floor(u/.45)),k=1-.21*n-.21*S(0,.12,u-n*.45)*(n<4?1:0),ag=alan.agiz||alan.bas;
   if(n!==r.isirik){r.isirik=n;ag.getWorldPosition(v);F.puf(v,11,[0xc4f03c,0x3ccf5a,0xff9d1f][n%3],.62);DV.ses.cal('ham'+(1+n%3),{yol:'ic',kaz:.6,hiz:.8,ara:.1})}
   if(u>=1.95)return;
   ag.getWorldPosition(v);ag.getWorldQuaternion(kafaQ);
   v.y-=.05;
   demet.visible=true;demet.position.copy(v);
   demet.quaternion.copy(kafaQ).multiply(yQ.setFromEuler(yE.set((B?-1:1)*1.05+.13*sin(11*u),.1*sin(7*u),1.25+.1*sin(5.5*u))));
   demet.scale.setScalar((B?.78:1.1)*max(.12,k))
 }
 function yaprak(p,boy,t,u){
   demet.visible=true;
   demet.position.copy(p);
   demet.rotation.set(-.16+.18*u,.22*sin(1.8*t),-.21+.08*cos(2.5*t)-.77*S(.12,.88,u),'YXZ');
   demet.scale.setScalar(boy)
 }

 const bantlar=okYer,okHedef=okYer.map(()=>0);
 function adim(dt,r){
  azik.visible=demet.visible=false;
  const m=r.m,t=r.t;
  if(r.ikram){
    const e=r.ikram,u=t-e.t,at=.367,an=DV.kis((u-at)/(1.22-at),0,1),k=S(0,1,an);
    const alan=B?can.ankilo:can.uzun2;
    (alan.agiz||alan.bas).getWorldPosition(e.hedef);
    if(!e.cikti){
      const el=DV.moduller.oyuncu.ic?.KEM?.el_R;
      if(el){el.getWorldPosition(e.avuç);e.avuç.y+=.076}
      if(u>=at){e.cikti=true;DV.ses.cal('meyveAt',{yol:'ic',kaz:.92})}
    }
    const al=S(0,.17,u);
    v.lerpVectors(e.p,e.avuç,al).lerp(e.hedef,k*.55+an*.45);
    v.y+=sin(an*PI)*(B?.85:1.18);
    if(an<1){
      yaprak(v,(.3+(B?.29:.41)*(1-al)+.42*S(.01,.51,an))*(1-(B?.12:.2)*S(.78,1,an)),t,an);
      if(an>0&&an<.88&&Math.floor(u*12)!==Math.floor((u-dt)*12))F.puf(v,2,0xc4f03c,.38)
    }else{
      F.puf(e.hedef,16,0xc4f03c,1);F.puf(e.hedef,5,0xff628d,.73);
      DV.ses.cal('meyveYer',{yol:'ic',kaz:.77});r.ikram=null;r.yedi=t;r.isirik=0;gevis(r,alan)
    }
  }
  else if(r.yedi)gevis(r,B?can.ankilo:can.uzun2);
  if(!r.ikram&&r.dur==='yem'&&!r.sonra){
   Y.dunya(m+(B?1.64:2.16),B?.36:.39,v);
   v.y+=(B?.83:1.01)+.095*cos(t*2.9);
   yaprak(v,B?.59:.71,t,0);
   // Mevcut dokunma alanı ve yardım eli demetin dünya konumunu izler.
   (r.yaprakKon||(r.yaprakKon=new T.Vector3())).copy(v)
  }

  for(let i=0;i<bantlar.length;i++){
    const x=bantlar[i],h=x-m;
    if(h>43||h< -7||r.tek.has('ok'+i))continue;
    const d=okD[i];
    if(abs(h)<1.51&&abs(r.d-d)<1.86){
      r.tek.add('ok'+i);r.hizlan=t;r.kanat=(r.kanat||0)+1;Y.dunya(x,d,a);a.y+=.15;
      F.puf(a,26,0,1.8);DV.ses.cal('vizz',{yol:'ic',kaz:.68,hiz:1.14});continue
    }
    okHedef[i]=S(43,35,h)*S(-7,-4,h)*(r.on?1-S(2,3.4,h):1);
  }
  // Işık okların üstünden ileri doğru akar; alınan iz parlayıp usulca söner.
  let bas=-1,son=-1;const ren=okG.attributes.color,ra=ren.array;
  for(let n=0;n<okYer.length;n++){
   const hd=okHedef[n];okA[n]=hd>okA[n]?min(hd,okA[n]+dt*4):max(hd,okA[n]-dt*3);okHedef[n]=0;
   if(okA[n]<=.002)continue;if(bas<0)bas=n;son=n;
   const al=r.tek.has('ok'+n);
   for(let j=0;j<=OKZ;j++){const w=max(0,sin(t*5.2-j*.95)),f=al?1.45:.92+.3*w*w;for(let i=0;i<=OKX;i++){const k=(n*okN+j*(OKX+1)+i)*4;ra[k]=ra[k+1]=ra[k+2]=f;ra[k+3]=okA[n]}}
  }
  oklar.visible=bas>=0;if(bas>=0){ren.needsUpdate=true;okG.setDrawRange(bas*OKX*OKZ*6,(son-bas+1)*OKX*OKZ*6)}
  if(r.hizlan&&t-r.hizlan<1.52&&r.v>1&&Math.floor(t*14)!==Math.floor((t-dt)*14)){
    a.set(O.x+.32*cos(t*24),O.y+.25,O.z+.2);F.puf(a,4,0,.73)
  }
  paylas.ciz(r,ucur,tutar)
 }
 function ikram(r){
   const bas=B?can.ankilo.bas:can.uzun2.bas;
   bas.getWorldPosition(b);
   r.ikram={t:r.t,p:r.yaprakKon.clone(),avuç:r.yaprakKon.clone(),hedef:b.clone()}
 }
 return {adim,ikram}
}
DV.meyveler45={kur};
})();
