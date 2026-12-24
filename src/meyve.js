/* Etli kemik ve yıldızlar. Sahibi: kemik ajanı (SPEC3 §A, §B; eski sözleşme SPEC2 §6).
   8 kocaman kemik (yol.js MEYVE, en çok 3 taşınır, tek işi kaçmak) + 7 yıldız (yol.js RENKTAS; `ver:true` olanı senaryo `tasVer{no}` ile verir).
   Olaylar: meyveAl{x,y,z,tur:'kemik',seri}, tasAl{x,y,z,no}, atIstek → meyveAt{x,y,z,hx,hy,hz,sure} → meyveYer{x,y,z}, surpriz{tur}. Durum: DV.durum.meyve (tek yazar burası).
   T. rex kemiği nerede tutuyor: DV.trex.kemikYer = 'agiz' | 'yer' | null (yoksa ağzında), DV.trex.kemikP = {x,y,z}. `trexYe{basla:false}` gelince kaybolur.
   DV.meyve.kemikBicim(): tek ağlık kemik biçimi (köşe renkli; başka yerde de çizilebilir). */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, M = D.meyve;
  var RENK = [0xff4d5e, 0xff9a3c, 0xffe04a, 0x5fd668, 0x3fd3d0, 0x4b8dff, 0xa864f0], MUREKKEP = 0x1b1420;
  var B2 = DV.bolum === 2, B3 = DV.bolum === 3, TUR = B3 ? 'yaprak' : B2 ? 'balik' : 'kemik';
  var YUVA = 8, ILERI = 45, GERI = 8, GERI_ = 26, ATSURE = 1.45, EN_COK = 3, BOY = 1.15, CBOY = 0.125, YBOY = 0.55;
  var meyve = [], tas = [], cins, bicim, ucan = [], yerde = [], say = 0;
  var S = { seri: 0, seriT: -9, atT: -9, hazirT: 0, yeT: -1 };
  var bos = new THREE.Object3D(), v0 = new THREE.Vector3();

  /* ---------- biçimler: köşe rengi + aynı çizimde mürekkep kabuğu ---------- */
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
  function birlestir(parcalar, k) {
    var l = []; parcalar.forEach(function (g) { l.push(g); if (k) l.push(kabuk(g, k)); });
    return THREE.BufferGeometryUtils.mergeGeometries(l);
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
  function haleDoku() { // yıldızın arkasındaki yumuşak ışık
    var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.42, 'rgba(255,255,255,0.5)'); g.addColorStop(0.7, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function sutunDoku() { // ince ışık sütunu: ortası parlak, kenarı ve tepesi yumuşak
    var W = 32, H = 128, a = new Uint8Array(W * H * 4); for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var u = (i + 0.5) / W * 2 - 1, v = j / (H - 1), g = Math.exp(-u * u * 5) * 0.6 + Math.exp(-u * u * 45) * 0.5; g *= (1 - u * u) * Math.pow(1 - v, 1.05) * DV.yum(0, 0.05, v); var k = (j * W + i) * 4; a[k] = a[k + 1] = a[k + 2] = 255; a[k + 3] = Math.round(255 * Math.min(1, g)); }
    var t = new THREE.DataTexture(a, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  /* tombul yıldız: yuvarlatılmış köşeler, şişirilmiş yastık gibi pürüzsüz yüzey, iki yüzünde fırça parlaması */
  function yildizBicim(renk) {
    var q = [], i, j; for (i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, r = i % 2 ? 0.34 : 0.66; q.push([Math.sin(a) * r, Math.cos(a) * r]); }
    for (j = 0; j < 3; j++) { var y = []; for (i = 0; i < q.length; i++) { var A = q[i], B = q[(i + 1) % q.length]; y.push([A[0] * 0.75 + B[0] * 0.25, A[1] * 0.75 + B[1] * 0.25], [A[0] * 0.25 + B[0] * 0.75, A[1] * 0.25 + B[1] * 0.75]); } q = y; }
    var N = q.length, H = [0.18, 0.36, 0.54, 0.7, 0.83, 0.92, 0.975], KAL = 0.3, P = [], C = [], I = [], C0 = new THREE.Color(renk).offsetHSL(0, 0.15, -0.04), beyaz = new THREE.Color(0xffffff), koyu = C0.clone().multiplyScalar(0.6), c = new THREE.Color();
    function yuk(s) { return KAL * Math.pow(1 - Math.pow(s, 2.1), 0.62); }
    function nokta(x, y, z, s) { P.push(x, y, z); c.copy(koyu).lerp(C0, DV.yum(-0.62, 0.05, y + (1 - s) * 0.25)).lerp(beyaz, 0.12 * (1 - DV.yum(0.1, 0.9, s)) + 0.1 * DV.yum(0.1, 0.55, y)); C.push(c.r, c.g, c.b); }
    [1, -1].forEach(function (yz) { var o = P.length / 3; nokta(0, 0, yz * KAL, 0); H.forEach(function (s) { q.forEach(function (p) { nokta(p[0] * s, p[1] * s, yz * yuk(s), s); }); }); q.forEach(function (p) { nokta(p[0], p[1], 0, 1); });
      function uc(a, b, c) { if (yz > 0) I.push(o + a, o + c, o + b); else I.push(o + a, o + b, o + c); }
      for (i = 0; i < N; i++) { var n = (i + 1) % N; uc(0, 1 + i, 1 + n); for (j = 0; j < H.length; j++) { var k = 1 + j * N; uc(k + i, k + N + i, k + n); uc(k + n, k + N + i, k + N + n); } } });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g = THREE.BufferGeometryUtils.mergeVertices(g, 1e-4); g.computeVertexNormals();
    function kenar(ac) { var en = 9, r = 0.5; q.forEach(function (p) { var f = Math.abs(DV.aciFark(ac, Math.atan2(p[0], p[1]))); if (f < en) { en = f; r = Math.hypot(p[0], p[1]); } }); return r; }
    var l = [g.toNonIndexed(), kabuk(g, 0.055)];
    [1, -1].forEach(function (yz) { // sol üst kolda kıvrık parlama + küçük nokta
      [[0.115, 0.042, -0.125, 0.2, 0.62], [0.04, 0.038, -0.262, 0.075, 0.6]].forEach(function (b) { var t = new THREE.SphereGeometry(1, 14, 8), p = t.attributes.position, co = Math.cos(b[4]), si = Math.sin(b[4]);
        for (i = 0; i < p.count; i++) { var ux = p.getX(i) * b[0], uy = p.getY(i) * b[1] - ux * ux * 1.1 * (b[0] > 0.1 ? 1 : 0), x = b[2] + ux * co - uy * si, y = b[3] + ux * si + uy * co, s = Math.hypot(x, y) / kenar(Math.atan2(x, y)); p.setXYZ(i, x * yz, y, yz * (yuk(Math.min(0.98, s)) + 0.004 + 0.014 * p.getZ(i))); }
        t.computeVertexNormals(); l.push(boya(t, 0xffffff)); }); });
    return THREE.BufferGeometryUtils.mergeGeometries(l);
  }
  function kurTas(sahne) {
    var mat = toon(0.98, 0.3), hale = haleDoku(), sd = sutunDoku(), beyaz = new THREE.Color(0xffffff);
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(mat, { lekesiz: true, tarama: false });
    Y.RENKTAS.forEach(function (t, i) {
      var no = t.no === undefined ? i : t.no, R = new THREE.Color(RENK[no]), grup = new THREE.Group(), yil = new THREE.Mesh(yildizBicim(RENK[no]), mat);
      var h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale, color: R.clone().lerp(new THREE.Color(0xfffbe0), 0.86), transparent: true, opacity: 0.9, depthWrite: false })); h.renderOrder = 2;
      var sg = new THREE.PlaneGeometry(1, 12, 6, 1).translate(0, 6, 0), sr = []; for (var q = 0; q < 14; q++) { var c = R.clone().lerp(beyaz, [0.1, 0.1, 0.45, 1, 0.45, 0.1, 0.1][q % 7]); sr.push(c.r, c.g, c.b); } sg.setAttribute('color', new THREE.Float32BufferAttribute(sr, 3)); // ortası ak, kenarı yıldızın renginde
      var su = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: sd, vertexColors: true, transparent: true, depthWrite: false, fog: false })); su.position.y = -0.9; su.renderOrder = 1;
      yil.renderOrder = 3; grup.add(su, h, yil); grup.visible = false; sahne.add(grup);
      var m = t.m >= 0 ? t.m : 0;
      tas.push({ no: no, ver: !!t.ver || !(t.m >= 0), m0: m, d0: t.d || 0, h0: t.h || (B3 && m > 668 && !t.ver ? 3.7 : 1.15), h: 1.15, gor: 0, m: m, d: t.d || 0, grup: grup, yil: yil, hale: h, sutun: su, alindi: false, ucT: -1, verT: -1, popT: -1, x: 0, y: 0, z: 0, ex: 0, ey: 0, ez: 0 });
    });
  }

  /* ---------- yer ---------- */
  function ustu(m, x, z, y) { var f = DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null; if (typeof k === 'number' && k > y) return k; if (B3 && DV.dunya3 && DV.dunya3.yuzey) { k = DV.dunya3.yuzey(x, z); if (typeof k === 'number' && k > y) y = k; } return Y.KANYON && m > Y.KANYON.m0 && m < Y.KANYON.m1 ? Math.max(y, Y.taban(m)) : y; } // köprü tahtası
  function nehirde(m) { return m > Y.NEHIR.m0 - 1 && m < Y.NEHIR.m1 + 1; }
  function konum(m, d, h, o) { var x = Y.egri(m) + d, z = -m, y = Y.yukseklik(x, z); if (nehirde(m)) y = Math.max(y, Y.NEHIR.y); else if (B2 || B3) y = ustu(m, x, z, y); o.x = x; o.y = y + h; o.z = z; return o; }

  /* ---------- durum ---------- */
  function renkSay() { var n = 0; for (var i = 0; i < 7; i++) if (M.renkler[i]) n++; M.renk = n; }
  function sifirla() {
    M.sayi = M.toplam = M.renk = M.yildiz = 0; M.atilabilir = false; for (var i = 0; i < 7; i++) M.renkler[i] = false;
    meyve.forEach(function (f) { f.alindi = false; f.ucT = -1; f.zipT = -1; });
    S.nota = 0; S.cantada = 0; S.cantaT = 9; S.ust = -1; kalpler.length = 0;
    tas.forEach(function (t) { t.alindi = false; t.ucT = t.verT = t.popT = -1; t.m = t.m0; t.d = t.d0; t.h = t.h0; konum(t.m, t.d, t.h, t); });
    SUR.forEach(function (s) { s.sure = -1; });
    ucan.length = yerde.length = 0; if (DV.meyve) DV.meyve.ucan = null; S.seri = 0; S.atT = -9; S.hazirT = 0; S.yeT = S.bitT = -1;
  }
  function isinla(v) {
    if (v.kurtarma) return;
    ucan.length = yerde.length = 0; if (DV.meyve) DV.meyve.ucan = null; S.yeT = S.bitT = -1; S.cantada = M.sayi; S.ust = -1;
    meyve.forEach(function (f) { f.ucT = -1; if (f.m < v.m - 2) f.alindi = true; }); // geride kalanlar görünmez, sayılmaz
    tas.forEach(function (t) { if (t.m0 < v.m - 2 && !t.alindi) { t.alindi = true; M.renkler[t.no] = true; } t.ucT = t.verT = t.popT = -1; });
    renkSay();
  }
  function tasAl(t) {
    if (t.alindi) return; t.alindi = true; t.ucT = t.verT = -1; t.popT = 0; M.renkler[t.no] = true; renkSay();
    DV.olay('tasAl', { x: t.x, y: t.y, z: t.z, no: t.no });
  }
  function topla(f) {
    M.sayi++; M.toplam++; S.seri = D.t - S.seriT < 1.2 ? S.seri + 1 : 1; S.seriT = D.t;
    DV.olay('meyveAl', { x: f.x, y: f.y, z: f.z, tur: TUR, seri: S.seri });
  }
  function uygunMu() { var h = D.trex.hal; if (B3) return D.mod === 'kovalamaca' && D.kontrol && (h === 'kovala' || h === 'ara'); return (D.mod === 'kovalamaca' || sudaMi()) && D.kontrol && h !== 'yok' && h !== 'siluet' && h !== 'uzaklas' && h !== 'yuva' && h !== 'ye'; }
  function ara() { var T = D.trex; return T.ara !== undefined ? T.ara : T.mesafe - 5; } // burun ile Feza arası

  /* ---------- atma: kemik dönerek uçar; önden bakışta T. rex'in ağzına, arkadan bakışta köşe penceresine ---------- */
  function sudaMi() { return B2 && D.mod === 'binek' && nehirde(D.oyuncu.m); } // kaplumbağanın sırtında balık alınır ve atılır
  function yasakMi() { var m = D.oyuncu.m; if (B3) return D.mod !== 'kovalamaca' || m > 446 || D.trex.hal === 'kap' || D.trex.hal === 'binek'; if (B2) return D.trex.hal === 'kap' || !(D.mod === 'kovalamaca' || sudaMi()); return D.an === 'yuva' || m > 722 || D.mod === 'kayma' || D.mod === 'gizlilik' || D.mod === 'binek' || S.ust >= 0 || (m > 327 && m < 368); } // kütük ağzı/içi, heykel oyunu, uzunboyun, kaydırak, yuva yolu
  var pv = new THREE.Vector3();
  function pencereYeri() { // sol alttaki pencerenin merkezi, kameradan 7 m ötede
    var P = DV.pencere && DV.pencere.yer, x = P ? P[0] : innerWidth * 0.14, y = P ? P[1] : innerHeight * 0.8, kam = DV.ctx.kamera;
    return pv.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, 0.5).unproject(kam).sub(kam.position).normalize().multiplyScalar(7).add(kam.position);
  }
  function onden() { return (DV.kamera && DV.kamera.on) || 0; } // 0 arkadan … 1 önden
  var av = new THREE.Vector3();
  function agiz() { // T. rex'in ağzı (yoksa yerdeki hedef)
    var T = DV.trex; if (T && T.agiz) return T.agiz(av) || av; if (T && T.burun) return T.burun(av); return av.set(S.hedef.x, S.hedef.y + 2, S.hedef.z);
  }
  var ucB = new THREE.Vector3(), UC = { x: 0, y: 0, z: 0 }; // uçan kemiğin yeri: DV.meyve.ucan (T. rex bakışıyla izler), uçmuyorsa null
  function at() {
    if (yasakMi() || M.sayi < 1 || ucan.length || !D.basladi || D.mod === 'sahne' || D.mod === 'son') return;
    var o = D.oyuncu, T = D.trex, burunM = T.m + 5;
    var m = DV.kis(burunM, o.m - 13, o.m - 3), w = Y.yariEn(m) - 1.2, d = DV.kis((o.d + T.d) * 0.5, -w, w), h = konum(m, d, 0.3, {});
    meyve.forEach(function (f) { if (f.ucT >= 0) { f.ucT = -1; f.alindi = true; S.cantada++; } }); // çantaya uçarken atılırsa iki kemik görünmesin
    M.sayi--; S.atT = D.t; S.hazirT = 0; yerde.length = 0; S.yeT = S.bitT = -1; S.cantada = Math.max(0, S.cantada - 1);
    var on = onden() > 0.5, sur = ATSURE, c = cantaYeri(0) ? cv.setFromMatrixPosition(cm) : cv.set(o.x, o.y + 0.9, o.z);
    ucan.push({ t: 0, n: 0, x: c.x, y: c.y, z: c.z, bx: c.x - o.x, by: c.y - o.y, bz: c.z - o.z, x0: c.x, y0: c.y, z0: c.z, on: on || B2, sur: sur });
    S.hedef = h; UC.x = c.x; UC.y = c.y; UC.z = c.z; DV.meyve.ucan = UC;
    DV.olay('meyveAt', { x: c.x, y: c.y, z: c.z, hx: h.x, hy: h.y, hz: h.z, sure: sur });
  }

  /* ---------- çizim ---------- */
  /* mercekle Feza'nın arasındaki toplanacak Feza'yı örtmesin: ekranda Feza'nın gövdesine değmeyecek kadar küçülür (en az %34'ü kalır). r: 1 ölçekteki yarıçap */
  function ortme(x, y, z, r, olcek) {
    var C = DV.ctx.kamera, e = C.matrixWorld.elements, k = C.position, o = D.oyuncu, ax = x - k.x, ay = y - k.y, az = z - k.z, bx = o.x - k.x, by = o.y - k.y, bz = o.z - k.z;
    var ad = -(ax * e[8] + ay * e[9] + az * e[10]), fd = -(bx * e[8] + by * e[9] + bz * e[10]); if (ad < 0.3 || fd < 0.6) return olcek; var y_ = DV.yum(0, 0.9, fd - ad); if (y_ <= 0) return olcek;
    var u = (ax * e[0] + ay * e[1] + az * e[2]) / ad, w = (ax * e[4] + ay * e[5] + az * e[6]) / ad, p = (bx * e[0] + by * e[1] + bz * e[2]) / fd, q = (bx * e[4] + by * e[5] + bz * e[6]) / fd, ust = q + 1.3 * e[5] / fd; // u,w: nesne; p, q..ust: Feza'nın ayağından başına
    var dx = Math.max(0, Math.abs(u - p) - 0.3 / fd), dy = Math.max(0, q - w, w - ust), en = Math.sqrt(dx * dx + dy * dy) * ad / r; return en >= olcek ? olcek : DV.kar(olcek, Math.max(en, olcek * 0.34), y_);
  }
  function koy(x, y, z, yana, one, takla, olcek) {
    if (say >= YUVA) return;
    var kp = DV.ctx.kamera.position, ax = x - kp.x, ay = y - kp.y, az = z - kp.z, u = Math.sqrt(ax * ax + ay * ay + az * az); if (u < 1.4) return; var ke = DV.ctx.kamera.matrixWorld.elements; if (ax * ke[8] + ay * ke[9] + az * ke[10] > olcek) return; // merceğin arkasında: çizme
    olcek = ortme(x, y, z, B3 ? 0.62 : 0.6, Math.min(olcek, u * (0.19 - 0.07 * onden())) * DV.yum(1.4, 2.6, u)); // merceğin önünde dev görünmesin: ekrandaki boyu sınırlı
    bos.position.set(x, y, z); bos.rotation.set(one, Math.atan2(-ax, -az) + yana, takla, 'YXZ'); bos.scale.setScalar(olcek); bos.updateMatrix(); cins.setMatrixAt(say++, bos.matrix); // yüzü hep kameraya dönük + salınım
  }
  /* çantadan çıkan kemik ucu: çanta kemiğinin duruş (bind) uzayındaki kutusundan yer bulunur, model değişse de oturur */
  var DIK = new THREE.Matrix4().makeRotationZ(-Math.PI / 2); // demetin boyu +Y'den +X'e
  var cy = null, cm = new THREE.Matrix4(), cv = new THREE.Vector3(), cl = [], CE = [[0.6, 0.45, 0.3, 0.75], [-0.6, 0.45, 0.3, 2.39], [0, 1.08, 0.2, 0]]; // çantanın [yanı, üstten aşağı, arkaya] kutu payı + eğim: iki yandan çapraz çıkar, üçüncüsü altına bağlı; başa en az ~9 cm
  function cantaBul() {
    var K = DV.moduller.oyuncu && DV.moduller.oyuncu.ic && DV.moduller.oyuncu.ic.KEM, k = K && K.canta; cy = false; if (!k) return;
    var kut = new THREE.Box3(), ters = null, v = new THREE.Vector3(), kok = k; while (kok.parent && kok.parent !== DV.ctx.sahne) kok = kok.parent;
    kok.traverse(function (o) {
      if (!o.isSkinnedMesh) return; var i = o.skeleton.bones.indexOf(k); if (i < 0) return; ters = ters || o.skeleton.boneInverses[i];
      var g = o.geometry, p = g.attributes.position, a = g.attributes.skinIndex, w = g.attributes.skinWeight;
      for (var n = 0; n < p.count; n++) for (var j = 0; j < 4; j++) if (a.getComponent(n, j) === i && w.getComponent(n, j) > 0.6) { kut.expandByPoint(v.fromBufferAttribute(p, n).applyMatrix4(o.bindMatrix)); break; }
    });
    if (!ters || kut.isEmpty()) return;
    var g = kut.getSize(new THREE.Vector3()), or = kut.getCenter(new THREE.Vector3());
    for (var i = 0; i < 3; i++) { bos.position.set(or.x + g.x * CE[i][0], kut.max.y - g.y * CE[i][1], or.z - g.z * CE[i][2]); bos.rotation.set(i < 2 ? -0.6 : 0, 0, CE[i][3], 'YXZ'); bos.scale.setScalar(CBOY); bos.updateMatrix(); if (B3) bos.matrix.multiply(DIK); cl.push(new THREE.Matrix4().copy(ters).multiply(bos.matrix)); }
    cy = k; S.cantaKutu = [kut.min.toArray(), kut.max.toArray()];
  }
  function cantaYeri(i) { if (cy === null) cantaBul(); if (!cy) return false; cy.updateWorldMatrix(true, false); cm.multiplyMatrices(cy.matrixWorld, cl[i]); return true; }
  var oz = new THREE.Vector3();
  function cantaCiz(dt) { // en çok üç uç, yenisi "hop" diye oturur
    S.cantaT += dt; var n = Math.min(B2 || B3 ? 2 : 3, S.cantada); if (!n || !D.basladi || D.an === 'yuva') return;
    for (var i = 0; i < n; i++) if (cantaYeri(i) && say < YUVA) { var h = i === n - 1 && S.cantaT < 0.4 ? 1 + 0.45 * Math.sin(S.cantaT / 0.4 * Math.PI) * (1 - S.cantaT) : 1; cm.scale(oz.set(h, h, h)); cins.setMatrixAt(say++, cm); }
  }
  /* T. rex'in ağzındaki kemik: gözlerin eksenine yatık, başla birlikte oynar */
  var gx = new THREE.Vector3(), gy = new THREE.Vector3(), gz = new THREE.Vector3(), g2 = new THREE.Vector3(), ZE = new THREE.Vector3(0, 0, 1);
  function agizdaCiz(t, olcek) {
    if (B3) { olcek *= 0.68; /* babanın yüzünü örtmesin */ var e3 = DV.ctx.kamera.matrixWorld.elements, q3 = agiz(), w3 = 1.95 + 0.1 * Math.sin(t * 9), c3 = 0.62 * olcek; koy(q3.x + e3[0] * c3, q3.y - 0.3 * olcek, q3.z + e3[2] * c3, 0, 0, -w3, olcek); return; } // demet: sapı ağızda, yaprakları yana sarkar
    var T = DV.trex, L = T && T.kemik && T.kemik('goz_L'), R_ = T && T.kemik && T.kemik('goz_R'), p = agiz(); if (say >= YUVA) return;
    if (!L || !R_ || !T.burun) { koy(p.x, p.y, p.z, 0, 0, 0.1, olcek); return; }
    L.getWorldPosition(gx); R_.getWorldPosition(g2); gy.addVectors(gx, g2).multiplyScalar(0.5); gx.sub(g2).normalize();
    T.burun(gz).sub(gy); gz.addScaledVector(gx, -gz.dot(gx)).normalize(); gy.crossVectors(gz, gx);
    cm.makeBasis(gx, gy, gz); cm.scale(oz.set(olcek, olcek, olcek)); cm.setPosition(p.x - gy.x * 0.1 - gz.x * 0.14, p.y - gy.y * 0.1 - gz.y * 0.14, p.z - gy.z * 0.1 - gz.z * 0.14); // gözler açıkta kalsın
    bos.position.set(0, 0, 0); bos.scale.setScalar(1); bos.quaternion.setFromAxisAngle(ZE, 0.1 * Math.sin(t * 9)); bos.updateMatrix(); cm.multiply(bos.matrix); if (B3) cm.multiply(DIK); cins.setMatrixAt(say++, cm);
  }
  var yp = new THREE.Vector3(), ag = new THREE.Vector3();
  function yerdeCiz(dt, t) { // T. rex oynarken görünür; bırakınca küçülür
    if (!yerde.length) return; var f = yerde[0], T = DV.trex; if (S.yeT >= 0) S.yeT += dt;
    if (S.bitT < 0 && (D.t - S.atT > 11 || (S.yeT < 0 && D.t - S.atT > 5))) S.bitT = 0;
    if (S.bitT >= 0 && (S.bitT += dt) > 0.5) { yerde.length = 0; S.yeT = S.bitT = -1; return; }
    var b = (S.bitT >= 0 ? 1 - DV.yum(0, 0.5, S.bitT) : 1) * (B3 ? 0.85 - 0.5 * DV.yum(0.6, 4.6, Math.max(0, S.yeT)) + 0.05 * Math.sin(Math.max(0, S.yeT) * 9) : B2 ? 0.75 : 1.15), yer = T && T.kemikYer, p = T && T.kemikP; if (b < 0.02) return;
    if (S.bitT < 0) { yer = yer === 'yer' || !f.on ? 'yer' : 'agiz'; if (yer === 'yer') { p = p && p.x !== undefined ? p : f; yp.set(p.x, p.y + 0.12, p.z); } S.yer = yer; } // sönerken yeri değişmesin
    if (S.yer === 'yer') { S.dusT = Math.min(1, S.dusT + dt / 0.28); var q = S.dusT * S.dusT; koy(DV.kar(ag.x, yp.x, q), DV.kar(ag.y, yp.y, q) + Math.abs(Math.sin(Math.min(1, (D.t - S.yerT) * 2.2) * Math.PI)) * 0.25 * q, DV.kar(ag.z, yp.z, q), 0.5, 0, 0.12 + (S.yeT >= 0 ? 0.05 * Math.sin(t * 13) : 0), b); }
    else { ag.copy(agiz()); S.dusT = 0; S.yerT = D.t; agizdaCiz(t, b); } // ağızdan yere yumuşakça düşer
  }

  /* ---------- keşif sürprizleri: yaklaşınca açılır (dev çiçek, balonlu yumurta kaya) ---------- */
  var SUR = [], ek = new THREE.Object3D();
  function sil(r0, r1, h, x, y, z, rz, c) { var g = new THREE.CylinderGeometry(r1, r0, h, 8); g.rotateZ(rz || 0); g.translate(x, y, z); return boya(g, c); }
  function top(r, x, y, z, c, sx, sy, sz, c2) { return boya(kure(r, x, y, z, sx, sy, sz), c, c2); }
  function mesh(g, mat, ana) { var m = new THREE.Mesh(g, mat); ana.add(m); return m; }
  function coklu(g, mat, n, ana) { var m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; ana.add(m); return m; }
  function ornek(im, i, x, y, z, rx, ry, rz, s) { ek.position.set(x, y, z); ek.rotation.set(rx, ry, rz, 'YXZ'); ek.scale.setScalar(s); ek.updateMatrix(); im.setMatrixAt(i, ek.matrix); im.instanceMatrix.needsUpdate = true; }
  function cicek(mat, renk, ana) {
    mesh(birlestir([sil(0.13, 0.09, 1.3, 0, 0.65, 0, 0, 0x3b9e3a), top(0.42, 0.45, 0.35, 0.1, 0x4f9e3a, 1.3, 0.25, 0.7), top(0.42, -0.45, 0.55, 0, 0x8fd14f, 1.3, 0.25, 0.7), top(0.34, 0, 1.42, 0, 0xffc21f, 1, 0.7, 1)], 0.04), mat, ana);
    var im = coklu(birlestir([top(0.34, 0, 0, 0.62, renk, 0.95, 0.3, 1.85, 0xffffff)], 0.045), mat, 8, ana);
    return function (a) { for (var i = 0; i < 8; i++) ornek(im, i, 0, 1.36, 0, -1.45 + 1.2 * a, i * 0.785, 0, 0.75 + 0.45 * a); };
  }
  function yumurtaKaya(mat, ana) {
    function yari(ust) { var g = new THREE.SphereGeometry(0.75, 16, 8, 0, 6.2832, ust ? 0 : 1.5708, 1.5708); g.scale(1, 1.15, 1); return boya(g, 0xb9a8e8, 0xfff0d8); }
    function icYuz(ust) { var g = new THREE.SphereGeometry(0.72, 16, 8, 0, 6.2832, ust ? 0 : 1.5708, 1.5708); g.scale(1, 1.15, 1); var x = g.index.array; for (var i = 0; i < x.length; i += 3) { var q = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = q; } var n = g.attributes.normal.array; for (i = 0; i < n.length; i++) n[i] = -n[i]; return boya(g, 0xffe9c2); } // içi krem (kapak açılınca görünür)
    var benek = [[0.55, -0.2, 0.48], [-0.6, -0.1, 0.4], [0.1, -0.45, 0.67]].map(function (a) { return top(0.13, a[0], a[1], a[2], 0xff8a5c); });
    mesh(birlestir([yari(false)].concat(benek), 0.05), mat, ana).position.y = 0.75;
    mesh(icYuz(false), mat, ana).position.y = 0.75;
    var kapak = new THREE.Group(); kapak.position.set(0, 0.76, -0.72); ana.add(kapak); mesh(birlestir([yari(true), top(0.14, 0.25, 0.6, 0.45, 0x3fd3d0)], 0.05), mat, kapak).position.z = 0.72;
    mesh(icYuz(true), mat, kapak).position.z = 0.72;
    /* içinden üç renkli balon çıkar: ipleri altta birleşen tek demet (tek çizim) */
    var bp = [], ip = [];
    [[-0.34, 0.05, 0.05, 0xff4da6, 0xff9cc8], [0.34, 0.12, 0, 0xffc21f, 0xffe98a], [0, 0.5, -0.12, 0x22b8d6, 0x8fe9f2]].forEach(function (b) {
      bp.push(top(0.3, b[0], b[1], b[2], b[3], 1, 1.18, 1, b[4]), sil(0.07, 0.015, 0.09, b[0], b[1] - 0.38, b[2], 0, b[3]));
      ip.push(top(0.055, b[0] - 0.12, b[1] + 0.17, b[2] + 0.23, 0xffffff, 1, 1.5, 0.6));
      var A = new THREE.Vector3(b[0], b[1] - 0.4, b[2]), B = new THREE.Vector3(0, -1.05, 0), y = A.clone().sub(B), g = new THREE.CylinderGeometry(0.014, 0.014, y.length(), 5);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), y.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); ip.push(boya(g, MUREKKEP));
    });
    var balon = mesh(birlestir([birlestir(bp, 0.03)].concat(ip)), mat, ana); balon.visible = false;
    return function (a, t, s) {
      kapak.rotation.x = -2.3 * a;
      var u = Math.max(0, s - 0.3), b = Math.min(1, u * 1.8) * (1 - DV.yum(6.5, 8, u)); balon.visible = b > 0.01; if (!balon.visible) return;
      balon.position.set(Math.sin(u * 1.3) * 0.25, 0.9 + u * 0.75, 0.1); balon.rotation.set(0, Math.sin(u * 0.9) * 0.5, Math.sin(t * 1.7) * 0.1); balon.scale.setScalar(0.85 * b);
    };
  }
  function kurSurpriz(sahne, mat) {
    [[38, -2.6, 'nota', 0xff4d5e, 0], [42, 2.6, 'nota', 0xffe04a, 1], [46, -2.6, 'nota', 0x4b8dff, 2], [53, 5.4, 'yumurta'], [87, 3.3, 'cicek', 0xa864f0]].forEach(function (a) {
      var ciceg = a[2] === 'cicek' || a[2] === 'nota', yd = ciceg ? (a[1] < 0 ? -1 : 1) * (Y.yariEn(a[0]) + 3.2) : a[1]; // çiçekler yol kenarından en az 2,5 m dışarıda
      var g = new THREE.Group(), o = konum(a[0], yd, 0, {}); g.position.set(o.x, o.y, o.z); g.rotation.y = a[1] < 0 ? 0.45 : -0.45; g.scale.setScalar(a[2] === 'cicek' ? 0.75 : a[2] === 'nota' ? 0.55 : 1);
      var f = ciceg ? cicek(mat, a[3], g) : yumurtaKaya(mat, g);
      sahne.add(g); SUR.push({ m: a[0], tur: a[2], no: a[4], g: g, f: f, sure: -1, b: g.scale.x }); f(0, 0, 0);
    });
  }
  /* yuvada okşama ve kükreme kalpleri */
  var kalpler = [], kalpIm;
  function kurKalp(sahne) {
    var s = new THREE.Shape(); s.moveTo(0, -0.22); s.bezierCurveTo(-0.34, 0.02, -0.22, 0.28, 0, 0.11); s.bezierCurveTo(0.22, 0.28, 0.34, 0.02, 0, -0.22);
    var g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); g.center();
    kalpIm = coklu(birlestir([boya(g, 0xff4d7a, 0xff8fb0)], 0.028), toon(0.55), 24, sahne); kalpIm.count = 0;
  }
  function kalp(x, y, z, n, b) { for (var i = 0; i < n && kalpler.length < 24; i++) kalpler.push({ b: b || 0.65, t: -i * 0.09, x: x + (Math.random() - 0.5) * 0.9, y: y + 0.2, z: z + (Math.random() - 0.5) * 0.6, faz: Math.random() * 6 }); }
  /* okşama: kalpler sırayla Feza'nın ve annenin başının ÜSTÜ-ARKASINDA (kameradan uzakta) doğar, yüzleri ve gözü örtmez */
  var okN = 0, okV = new THREE.Vector3(), okY = new THREE.Vector3();
  function oksaKalp(v) {
    var son = v.oran >= 1, i, n = son ? 3 : 1, o = D.oyuncu; if (!son && okN++ % 2) return; // yarısı kadar
    DV.ctx.kamera.getWorldDirection(okY); okY.y = 0; okY.normalize();
    for (i = 0; i < n; i++) {
      var anne = (okN + i) % 4 > 1 && DV.trex && DV.trex.bas; if (anne) DV.trex.bas(okV); else okV.set(o.x, o.y + 1.05, o.z);
      var g = anne ? 2.4 : 1; kalp(okV.x + okY.x * g, okV.y + (anne ? 0.5 : 0.25), okV.z + okY.z * g, 1, 0.45);
    }
  }
  function kalpCiz(dt) {
    var i, f, n = 0;
    for (i = kalpler.length - 1; i >= 0; i--) {
      f = kalpler[i]; f.t += dt; if (f.t > 1.4) { kalpler.splice(i, 1); continue; } if (f.t < 0) continue;
      var kp = DV.ctx.kamera.position; ek.position.set(f.x + Math.sin(f.t * 5 + f.faz) * 0.15, f.y + f.t * 1.1, f.z); ek.rotation.set(0, Math.atan2(kp.x - f.x, kp.z - f.z), Math.sin(f.t * 4 + f.faz) * 0.25, 'YXZ');
      ek.scale.setScalar(Math.max(0.01, f.b * Math.min(1, f.t * 6) * (1 - DV.yum(1, 1.4, f.t)))); ek.updateMatrix(); kalpIm.setMatrixAt(n++, ek.matrix);
    }
    kalpIm.count = n; kalpIm.visible = n > 0 || D.t < 3; /* ilk kareler: renkler hazırlansın; sonra boşken hiç çizme */ kalpIm.instanceMatrix.needsUpdate = true;
  }
  function surprizler(dt, t, o) {
    for (var i = 0; i < SUR.length; i++) {
      var s = SUR[i], u = s.m - o.m; var gb = DV.yum(56, 46, u) * DV.yum(-26, -20, u); s.g.visible = gb > 0.01; if (!s.g.visible) continue; s.g.scale.setScalar(s.b * gb); // uzakta yavaşça büyür
      if (s.tur === 'nota') { // üç renkli çiçek: yaklaşınca açılır, nota çalar (kaçarsa sorun yok)
        if (s.sure < 0 && D.basladi && Math.abs(u) < 4.5) {
          s.sure = 0; S.nota++; if (DV.ses && DV.ses.cal) DV.ses.cal('meyveAl' + (1 + 2 * s.no), { yol: 'ic', sabit: true });
          DV.olay('surpriz', { tur: 'nota', no: s.no, x: s.g.position.x, y: s.g.position.y + 1.2, z: s.g.position.z }); DV.olay('yavruSes', { tur: 'sevin' });
          if (S.nota === 3) DV.olay('surpriz', { tur: 'cicek', x: D.oyuncu.x, y: D.oyuncu.y + 3, z: D.oyuncu.z - 3 });
        }
      } else if (s.sure < 0 && D.basladi && u < (s.tur === 'yumurta' ? 13 : 7) && u > -3) { // yumurta erken açılır: balonlar kadrajdayken çıksın
        s.sure = 0; DV.olay('surpriz', { tur: s.tur, x: s.g.position.x, y: s.g.position.y + 1.2, z: s.g.position.z }); DV.olay('yavruSes', { tur: 'sevin' }); }
      if (s.sure >= 0) s.sure += dt;
      var a = s.sure < 0 ? 0 : Math.min(1, s.sure / 0.9);
      s.f(a * a * (3 - 2 * a) + 0.2 * Math.sin(a * Math.PI), t, Math.max(0, s.sure));
    }
  }

  /* ---------- yıldızlar ---------- */
  function noTas(n) { for (var i = 0; i < tas.length; i++) if (tas[i].no === n) return tas[i]; return null; }
  function tasVer(v) { // senaryo verdi: tepedeyken yıldız 4 önce gökte belirir (tepede), ötekiler hemen gelir
    var t = noTas(v.no | 0); if (!t || t.alindi || t.verT >= 0) return; if (t.no === 4 && tepeMi()) { if (S.ust < 0) S.ust = 0; } else tasGel(t);
  }
  function tepeMi() { return D.binekFaz === 'ust' && S.binekAd === 'uzunboyun'; }
  function tasGel(t) { if (t.alindi || t.verT >= 0) return; t.havada = t.no === 4 && S.ust > 0; t.verT = 0; t.ex = t.x; t.ey = t.y; t.ez = t.z; }
  var sag = new THREE.Vector3(), ile = new THREE.Vector3();
  function kamYon() { var e = DV.ctx.kamera.matrixWorld.elements, u = Math.hypot(e[0], e[2]) || 1; sag.set(e[0] / u, 0, e[2] / u); ile.set(e[2] / u, 0, -e[0] / u); } // ekranın sağı ve ilerisi (yatay)
  /* verilen yıldız: belirir, çevresinde bir tur atar, göğsüne konar (havadaysa doğrudan gelir) */
  function verilen(f, dt, o, oy) {
    f.verT += dt; var k = f.verT / (f.havada ? 0.55 : 1.8); if (k >= 1) { f.x = o.x; f.y = oy + 0.5; f.z = o.z; tasAl(f); return 0; }
    if (f.havada) { var u = k * k; f.x = DV.kar(f.ex, o.x, u); f.y = DV.kar(f.ey, oy + 0.4, u) + Math.sin(k * Math.PI) * 0.6; f.z = DV.kar(f.ez, o.z, u); return YBOY; }
    var a = DV.yum(0.25, 0.95, k) * 7.2, r = 1.7 * (1 - DV.yum(0.7, 1, k)), b = Math.min(1, k * 6); // önce ileride durur, sonra döner
    f.x = o.x + ile.x * Math.cos(a) * r + sag.x * Math.sin(a) * r; f.z = o.z + ile.z * Math.cos(a) * r + sag.z * Math.sin(a) * r; f.y = oy + 0.5 + 1.25 * (1 - DV.yum(0.2, 1, k));
    return YBOY * b * (1 + 0.4 * Math.sin(b * Math.PI)) * (1 - 0.3 * DV.yum(0.7, 1, k));
  }
  /* uzunboyunun tepesi: yıldız 4 gökte, hep ekranın görünen yerinde (sağ üst) durur; boyun o yana salınınca hemen, yoksa 2,6 sn'de kendi gelir */
  function tepede(f, dt, o, t) {
    var C = DV.ctx.kamera, sl = o.salin || 0, ilk = S.ust === 0; if (ilk) S.ustSal = 0; S.ust += dt;
    v0.set(0.4, 0.42, 0.5).unproject(C).sub(C.position).normalize().multiplyScalar(Math.hypot(o.x - C.position.x, o.y - C.position.y, o.z - C.position.z) + 2).add(C.position);
    if (ilk) { S.ustX = v0.x; S.ustY = v0.y; S.ustZ = v0.z; } else { S.ustX = DV.yaklas(S.ustX, v0.x, 10, dt); S.ustY = DV.yaklas(S.ustY, v0.y, 10, dt); S.ustZ = DV.yaklas(S.ustZ, v0.z, 10, dt); }
    var u = DV.yum(0, 0.6, S.ust); u *= 1 + 0.5 * Math.sin(u * Math.PI); f.x = S.ustX; f.z = S.ustZ; f.y = S.ustY + Math.sin(t * 1.9) * 0.15;
    if (S.ust > 0.9 && sl > 0.55) S.ustSal += dt; if (S.ustSal > 0.35 || S.ust > 2.6) tasGel(f);
    return YBOY * 1.1 * u;
  }
  function taslar(dt, t, o, oy, acik, on) {
    kamYon(); var K = DV.ctx.kamera.position, ust = S.ust >= 0, sira = DV.meyve.siradaki(), i, f, k, b, dx, dz;
    if (ust && !tepeMi()) { ust = false; f = noTas(4); if (f) tasGel(f); S.ust = -1; } // tepe erken bittiyse yıldız kaybolmasın
    for (i = 0; i < tas.length; i++) {
      f = tas[i]; b = 0; var yolda = false;
      if (f.alindi) { // alınınca parlayıp söner
        if (f.popT < 0) { f.grup.visible = false; continue; }
        f.popT += dt; k = f.popT / 0.28; if (k >= 1) { f.popT = -1; f.grup.visible = false; continue; } f.x = o.x; f.z = o.z; f.y = Math.max(f.y, oy + 0.5) + dt * 2; b = YBOY * (1 - k * k);
      } else if (f.verT >= 0) { b = verilen(f, dt, o, oy); if (f.alindi) continue; }
      else if (ust && f.no === 4) b = tepede(f, dt, o, t);
      else if (f.ver) { f.grup.visible = false; continue; }
      else {
        if (f.ucT >= 0) { // rüzgâr yıldızı Feza'nın önüne geri getirir
          f.ucT += dt / 1.3; k = Math.min(1, f.ucT); konum(f.m, f.d, f.h, f);
          f.x = f.ex + (f.x - f.ex) * k; f.y = f.ey + (f.y - f.ey) * k + Math.sin(k * Math.PI) * 3.5; f.z = f.ez + (f.z - f.ez) * k; if (k >= 1) f.ucT = -1;
        } else {
          konum(f.m, f.d, f.h, f);
          if (acik && o.m > f.m + 2 && D.mod !== 'sahne') { // kaçtı
            f.ex = f.x; f.ey = f.y; f.ez = f.z; f.m = Math.min(o.m + 15, B3 ? 786 : B2 ? 930 : 754); f.h = f.h0; f.d = Y.ONDEN.some(function (q) { return f.m >= q[0] - 8 && f.m < q[1]; }) ? 0 : DV.kis(o.d * 0.4, -1.5, 1.5); f.ucT = 0;
          }
        }
        dx = f.x - o.x; dz = f.z - o.z;
        if (acik && dx * dx + dz * dz < 5.76 && Math.abs(f.y - oy) < 3.5) { tasAl(f); continue; }
        yolda = true; f.gor = DV.kis(f.gor + (f === sira && f.m > o.m - GERI && f.m < o.m + 110 ? dt : -dt) / 0.8, 0, 1); if (f.gor <= 0) { f.grup.visible = false; continue; }
        b = YBOY * f.gor * f.gor * (3 - 2 * f.gor) * (1 + 0.05 * Math.sin(t * 4));
      }
      dx = K.x - f.x; dz = K.z - f.z; var u = Math.hypot(dx, dz, K.y - f.y); f.grup.visible = u > 1.6 && b > 0.01; if (!f.grup.visible) continue;
      var ke = DV.ctx.kamera.matrixWorld.elements; b = Math.min(b, 0.55 * (dx * ke[8] + (K.y - f.y) * ke[9] + dz * ke[10] - DV.ctx.kamera.near)); if (b < 0.01) { f.grup.visible = false; continue; } /* merceğin yakın sınırında yarısı kesilip içi (siyah kabuk) görünmesin: sınırı geçince büyür */
      b = Math.min(b, u * (0.13 - 0.03 * on)); if (yolda) b = ortme(f.x, f.y, f.z, 0.66, b); k = Math.atan2(dx, dz); // ekrandaki boyu sınırlı, yüzü hep bize dönük
      f.grup.position.set(f.x, f.y + (yolda ? Math.sin(t * 2.4) * 0.14 : 0), f.z);
      f.yil.rotation.set(0, k + Math.sin(t * 1.6) * 0.2, Math.sin(t * 1.1) * 0.12, 'YXZ'); f.yil.scale.setScalar(b);
      f.hale.position.set(-Math.sin(k) * b * 0.75, 0, -Math.cos(k) * b * 0.75); f.hale.scale.setScalar(b * (2.7 + 0.2 * Math.sin(t * 2.7)));
      dx = f.x - o.x; dz = f.z - o.z; var sa = yolda && f.ucT < 0 && on < 0.3 ? DV.yum(12, 22, Math.hypot(dx, dz)) * f.gor : 0; // sütun yalnız uzaktan işaret: 12 m'de tümüyle söner
      f.sutun.visible = sa > 0.01; f.sutun.material.opacity = sa; f.sutun.rotation.y = k; f.sutun.scale.x = Math.min(1.3, 0.036 * u);
    }
  }

  /* balık: suda sudan fırlayıp yay çizer (giriş-çıkışta su sıçrar); karada küçük su birikintisinden neşeyle zıplar */
  function balikCiz(f, t, dt, z) {
    var su = nehirde(f.m), T_ = su ? 1.9 : 1.25, faz = (t / T_ + f.no * 0.37) % 1, yn = f.no & 1 ? 1 : -1, y0 = su ? Y.NEHIR.y : f.y0 - 0.45, h, a, dx = 0;
    if (su) { var k = faz / 0.72; if (k > 1) { h = -0.35; a = 0; } else { h = 4 * k * (1 - k) * 1.75 - 0.25; a = (0.5 - k) * 2.0; dx = (k - 0.5) * 1.7; } }
    else { h = 0.5 + Math.abs(Math.sin(faz * Math.PI)) * 0.55; a = Math.cos(faz * Math.PI) * 0.55; }
    var ust = h > (su ? 0.15 : 0.62), o = D.oyuncu; if (DV.efekt && f.yb === undefined && f.su !== undefined && ust !== f.su && Math.abs(f.m - o.m) < 30) DV.efekt.patlat('su', f.x0 + dx * yn * 0.7, y0 + 0.02, f.z0, { guc: su ? 0.95 : 0.45 }); f.su = ust;
    if (su && h < -0.2) return;
    balikKoy(f.x0 + dx * yn * 0.7, y0 + h + (f.zipT >= 0 ? z : 0), f.z0, yn, a, BOY * (su ? 1.15 : 1.05) * f.gor, t + f.no);
  }
  /* balık hep yandan görünür: burnu ekranın sağına (yn 1) ya da soluna, kuyruğu sallanır gibi hafif döner */
  function balikKoy(x, y, z, yn, egim, olcek, t) {
    if (say >= YUVA) return; var kp = DV.ctx.kamera.position, ax = x - kp.x, az = z - kp.z, u = Math.sqrt(ax * ax + az * az + (y - kp.y) * (y - kp.y)); if (u < 1.4) return; var on_ = onden(); olcek = Math.min(olcek, u * (0.19 - 0.09 * on_));
    /* önden görünüşte mercekle Feza'nın arasındaki balık yüzünü kapatmasın: yana yaklaşırken küçülür */
    olcek = ortme(x, y, z, 0.6, olcek);
    bos.position.set(x, y, z); bos.rotation.set(0, Math.atan2(-ax, -az) + (yn < 0 ? Math.PI : 0) + Math.sin(t * 9) * 0.28, egim, 'YXZ'); bos.scale.setScalar(olcek); bos.updateMatrix(); cins.setMatrixAt(say++, bos.matrix);
  }
  DV.meyve = {
    ucan: null,
    meyveler: meyve, taslar: tas, kemikBicim: function () { return bicim || (bicim = B3 ? yaprakKur() : B2 ? balikKur() : kemikKur()); },
    yildiz: function () { return M.renk >= 7 || M.toplam >= 5 ? 3 : M.renk >= 4 || M.toplam >= 2 ? 2 : 1; },
    /* en yakın alınmamış taş (senaryo yönlendirmesi) */
    siradaki: function () { for (var i = 0; i < tas.length; i++) if (!tas[i].alindi && !tas[i].ver) return tas[i]; return null; },
    /* yuvada: eksik renk kalmasın */
    bitir: function (x, y, z) {
      M.yildiz = DV.meyve.yildiz(); // tamamlamadan önce: çocuğun kendi topladığı
      tas.forEach(function (t) { if (!t.alindi) { t.x = x; t.y = y + 3; t.z = z; tasAl(t); t.popT = -1; t.grup.visible = false; } });
    }
  };

  DV.modul('meyve', {
    kur: function (ctx) {
      var sahne = ctx.sahne;
      cins = new THREE.InstancedMesh(DV.meyve.kemikBicim(), toon(0.34), YUVA); cins.frustumCulled = false; cins.count = 0; cins.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sahne.add(cins);
      Y.MEYVE.forEach(function (f, i) { var o = { m: f.m, d: f.d, alindi: false, ucT: -1, zipT: -1, no: i }; konum(f.m, f.d, f.h, o); o.x0 = o.x; o.y0 = o.y; o.z0 = o.z; meyve.push(o); });
      M.hepsi = meyve.length;
      kurKalp(sahne);
      DV.on('kukreTik', function (v) { var k = v.kim, p = k === 'yavru' ? D.yavru : k === 'anne' || k === 'trex' ? (DV.trex && DV.trex.bas ? DV.trex.bas(v0) : D.trex) : D.oyuncu; kalp(p.x, p.y + (p === D.oyuncu ? 1.3 : k === 'yavru' ? 1 : 0.6), p.z, /* başın üstünden doğar, yüzü ve minik yavruyu örtmez */ v.no >= 4 ? 7 : 2); });
      DV.on('tasVer', tasVer); DV.on('binekIstek', function (v) { S.binekAd = v.ad; });
      DV.on('oksama', oksaKalp);
      kurTas(sahne); if (!B2 && !B3) kurSurpriz(sahne, toon(0.4)); sifirla();
      DV.on('sifirla', sifirla); DV.on('isinla', isinla); DV.on('atIstek', at);
      DV.on('trexYe', function (v) { if (!yerde.length) return; if (v.basla) { if (S.yeT < 0) S.yeT = 0; } else if (S.bitT < 0) S.bitT = 0; });
    },
    guncelle: function (dt, t) {
      var o = D.oyuncu, oy = o.y + 0.8, i, f, k, k_, dx, dz, on = onden();
      say = 0;
      var acik = D.basladi && D.mod !== 'son' && (D.mod !== 'binek' || sudaMi()), gosterildi = false, ucus = 0;
      for (i = 0; i < meyve.length; i++) {
        f = meyve[i];
        if (f.ucT >= 0) { // takla atarak çantaya girer
          f.ucT += dt; k = f.ucT / 0.42;
          if (k >= 1) { f.ucT = -1; f.alindi = true; S.cantada++; S.cantaT = 0; continue; }
          ucus++; if (cantaYeri(0)) cv.setFromMatrixPosition(cm); else cv.set(o.x, oy, o.z);
          var yx = 0, yz_ = 0, yb_ = 1; if (B3 && on > 0.3) { // kamera öndeyken demet Feza'nın yüzünün önünden değil, yanından dolanır (alındığı andaki yanda)
            var ke_ = DV.ctx.kamera.matrixWorld.elements; if (!f.yn_) f.yn_ = (f.x - o.x) * ke_[0] + (f.z - o.z) * ke_[2] < 0 ? -1 : 1; k_ = Math.sin(Math.pow(k, 0.8) * Math.PI) * 0.95 * f.yn_ * Math.min(1, on); yx = ke_[0] * k_; yz_ = ke_[2] * k_; yb_ = 1 - 0.47 * Math.abs(k_); }
          koy(DV.kar(f.x, cv.x, k) + yx, DV.kar(f.y, cv.y, k * k) + Math.sin(k * Math.PI) * 1.05, DV.kar(f.z, cv.z, k) + yz_, 0, 0, 0.55 - k * 6.6, DV.kar(BOY, CBOY, Math.sqrt(k)) * yb_); continue;
        }
        if (f.alindi) { f.gor = 0; continue; }
        var ist = f.m > o.m - GERI_ && f.m < o.m + ILERI; if (ist && !B2) { if (gosterildi) ist = false; else if (f.m > o.m - 2) gosterildi = true; } // ekranda en çok bir kemik
        f.gor = DV.kis((f.gor || 0) + (ist ? dt : -dt) / 0.7, 0, 1); if (f.gor <= 0) continue; var gb = f.gor * f.gor * (3 - 2 * f.gor); // birden belirmez: 0,7 sn'de büyür, giderken küçülür
        if (B2 && acik && sudaMi() && nehirde(f.m) && f.m > o.m - 0.5 && f.m < o.m + 9 && (f.kay || 0) < 1.8) { k = o.d - (f.x0 - Y.egri(f.m)); var kd = Math.min(Math.abs(k), 2 * dt); f.x0 += k < 0 ? -kd : kd; f.kay = (f.kay || 0) + kd; } // meraklı balık kaplumbağaya biraz yanaşır
        var an_ = B2 && D.binekAd === 'anne' && D.binekFaz === 'ust' && DV.dostlar && DV.dostlar.binek; // annenin sırtında: balık yolda (gövdenin içinde) değil, yanında ve Feza'nın boyunda bekler
        if (an_ && f.m > o.m - 2 && f.m < o.m + 45) {
          if (f.yb === undefined) { f.xb = f.x0; f.yb = f.y0; }
          if (!f.yan || f.m > o.m + 14) f.yan = DV.ctx.kamera.position.x - o.x < -1 ? -1 : DV.ctx.kamera.position.x - o.x > 1 ? 1 : f.yan || 1;
          var kx = o.x + f.yan * 2.3 - f.x0, ky = an_.y + 0.1 - f.y0, ks = 5 * dt; f.x0 += DV.kis(kx, -ks, ks); f.y0 += DV.kis(ky, -ks, ks);
        } else if (f.yb !== undefined && !an_) { f.x0 = f.xb; f.y0 = f.yb; f.yb = undefined; f.yan = 0; }
        dx = f.x0 - o.x; dz = f.z0 - o.z;
        if (acik && dx * dx + dz * dz < (on > 0.3 ? 5.3 : B2 && sudaMi() ? 6.2 : an_ ? 7.5 : 3.6) && Math.abs(f.y0 - oy) < 2.7) {
          if (M.sayi < EN_COK) { f.ucT = 0; f.yn_ = 0; topla(f); } else if (f.zipT < 0) f.zipT = 0; // çanta dolu: yalnız zıplar
        }
        var z = Math.pow(Math.abs(Math.sin(t * 2.1 + f.no)), 0.8) * 0.2; if (f.zipT >= 0) { f.zipT += dt; z += Math.abs(Math.sin(f.zipT * 7)) * 0.9 * Math.exp(-f.zipT * 2.5); }
        if (B2) { balikCiz(f, t, dt, z); continue; }
        koy(f.x0, f.y0 + (B3 ? 0.42 : 0.15) + z, f.z0, Math.sin(t * 1.3 + f.no) * 0.55, 0.08, (B3 ? 0.16 : 0.5) + 0.1 * Math.sin(t * 2.1 + f.no), (B3 ? 1.3 : BOY) * gb);
      }
      if (!ucus) S.cantada = M.sayi;
      taslar(dt, t, o, oy, acik, on);
      /* atılan kemik döne döne uçar */
      for (i = ucan.length - 1; i >= 0; i--) {
        f = ucan[i]; f.t += dt; k = DV.kis(f.t / f.sur, 0, 1);
        if (f.n++ === 1) f.on = f.on || !!(DV.kamera && DV.kamera.onde); // atınca kamera öne dönüyorsa T. rex'in ağzına, yoksa köşe penceresine
        var p = f.on ? agiz() : pencereYeri(); if (B2 && f.on && DV.trex && DV.trex.burun) { DV.trex.burun(ucB); p.lerp(ucB, 0.95 * (1 - DV.yum(0.86, 1, k))); } // gaganın ucundan girer
        var u = f.on ? k : k * k * (3 - 2 * k), bx = f.on ? f.x0 : o.x + f.bx, by = f.on ? f.y0 : o.y + f.by, bz = f.on ? f.z0 : o.z + f.bz;
        f.x = DV.kar(bx, p.x, u); f.y = DV.kar(by, p.y, u) + Math.sin(k * Math.PI) * (B2 && f.on ? 0.7 : f.on ? 3.3 : 1.5); /* balık gagaya alttan girer: başın ve gözlerin önünden geçmez */ f.z = DV.kar(bz, p.z, u); UC.x = f.x; UC.y = f.y; UC.z = f.z;
        if (k >= 1) { f.x = S.hedef.x; f.y = S.hedef.y; f.z = S.hedef.z; yerde.push(f); ucan.splice(i, 1); DV.meyve.ucan = null; S.dusT = 1; S.yerT = D.t; ag.set(f.x, f.y, f.z); DV.olay('meyveYer', { x: f.x, y: f.y, z: f.z }); continue; }
        var kq = DV.ctx.kamera.position; var ku = DV.yum(2.2, 3.6, Math.hypot(f.x - kq.x, f.y - kq.y, f.z - kq.z)); if (ku < 0.02) continue; // merceğin dibinden geçerken içi görünmesin
        koy(f.x, f.y, f.z, 0, 0, 0.5 + f.t * 13, f.on ? DV.kar(CBOY, 1.15, DV.yum(0, 0.4, k)) * (B3 ? 1 - 0.26 * DV.yum(0.6, 1, k) : B2 ? 1 - 0.35 * DV.yum(0.2, 0.6, k) : 1) : DV.kar(CBOY, 0.75, Math.sin(k * Math.PI)) * ku);
      }
      yerdeCiz(dt, t); cantaCiz(dt);
      surprizler(dt, t, o); kalpCiz(dt);
      cins.count = say; cins.visible = say > 0 || D.t < 3; cins.instanceMatrix.needsUpdate = true;
      /* at düğmesi; yavru yalnız ara çok kapalıyken ve 3 sn basılmadıysa kendisi atar */
      M.yasak = yasakMi(); // arayüz: düğmeyi gizlemek için
      M.atilabilir = !M.yasak && M.sayi >= 1 && !ucan.length && D.t - S.atT > 3 && uygunMu();
      S.hazirT = M.atilabilir && ara() < 2 ? S.hazirT + dt : 0;
      S.otoT = M.atilabilir && DV.ayar.oto && ara() < 7 ? (S.otoT || 0) + dt : 0; // deneme: oto da düğmeye basar
      if (S.hazirT > 3 || S.otoT > 1.5) { var kendi = S.hazirT > 3; S.hazirT = S.otoT = 0; if (kendi) DV.olay('yavruSes', { tur: 'sevin' }); DV.olay('atIstek', { kendi: kendi }); }
    }
  });
})();
