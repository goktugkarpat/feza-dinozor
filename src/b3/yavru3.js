/* Minik Stegosaurus (3. bölümün kalbi). Sahibi: dostlar.
   Sabah çalının dibinde Feza'ya bakar (cali); hık! → koca yaprağın üstünde hop diye kayar gider (yaprak); yolda ara ara çalıdan kuyruğu görünür, minik izler bırakır (kuyruk);
   kor nehrin KARŞI kıyısında taşın üstünde (tas); Feza kucağına alır (kucak), babasıyla burun buruna (kavus, hâlâ kucakta), sırtta Feza'nın önünde (sirt), sonda sevinir (sevin), uyur (uyu).
   durum.yavru {x,y,z,hal: cali|yaprak|kuyruk|tas|kucak|kavus|yerde|sirt|sevin|uyu}. Dışarıya: DV.yavru.nesne, DV.yavru.basYeri(v). Dinler: sahneIstek, binekIstek, patlama, isinla, sifirla. Yayar: yavruSes{tur:'mee'|'kac'|'merak'|'hop'|'sevin'|'uyku'} */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, U = D.yavru, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos, rnd = DV.rasgele(31);
  function V3() { return new THREE.Vector3(); }
  var G = { grup: null, kemik: {}, klip: {}, mix: null }, P = V3(), S0 = V3(), S1 = V3(), v1 = V3(), v2 = V3(), SR = V3(), EY = new THREE.Vector3(0, 1, 0), EX = new THREE.Vector3(1, 0, 0), EZ = new THREE.Vector3(0, 0, 1), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), yon = PI, KL = { ad: '', once: '', hiz: 1 };
  var A = { hal: 'yok', t: 0, yer: 0, kac: 0, boy: 0, boyH: 0, hiz: 0, ses: 0, mee: 9, bx: 0, by: 0, bz: 0, bakG: 0, yaw: 0, pit: 0, hopT: -1, hopS: 0.6, hopH: 1, inT: -1, inVar: 0, inX: 0, inZ: 0, mut: 0, sevT: 0, son: 0, q: 0, ep: 0, er: 0, ey: 0, k: 0, bk: 1, bkH: 1, zip: 0, tir: -1, tk: 0, zk: 0, yolda: 0, goz: 0, gozH: 0, ust: 0.75, um: 0, uv: 0, gv: 0, sah: '', sahT: 0, gz: 0, kork: 0 };
  var BOY = 1.4, KUC = 0.70, KUY = 1.15, SIR = 1.0, YER = 0.95, ZIR = 1.1, YAV = 0; /* taşta uzaktan 0,95; Feza yaklaşırken çok yavaş (saniyede en çok 0,028) kucak boyuna (0,70: Feza'nın yüzünü örtmez) iner, yere konunca yine çok yavaş büyür: hoplarken boyu değişmez. Zirvede (kesmeden sonra) 1,1 */ // ekranda okunsun: yerde 1,4 kat; kucakta ve sırtta sığacak kadar küçülür (hoplarken)
  /* çalı yerleri: [m, d]; kuyruk yolun ortasına ve Feza'ya bakar. Kameranın geriye baktığı yerlerde (yol3.js ONDEN) olmasın: görünmez */
  var KY = [[27, -3.7], [119, -8], [152, 3.5], [236, 7.2], [370, 3.9]], CAL = null, cSal = [0, 0, 0, 0, 0], TAS = Y.engel('kortas')[0] || { m: 634, d: 3.4, x: Y.egri(634) + 3.4, z: -634, y: 29 };
  var KY_ = V3(), HAM = null, qE = new THREE.Quaternion(), qH = new THREE.Quaternion(), qVar = 0, qS = 0, IZ_M = null, GOV = null, IZ = null, IZ_U = { uIzF: { value: V3() }, uIzT: { value: 0 } };

  function zem(x, z) { var y = Y.yukseklik(x, z), f = DV.dunya3 && DV.dunya3.yuzey, k = f ? f(x, z) : null; return typeof k === 'number' && k > y ? k : y; }
  function ses(t) { DV.olay('yavruSes', { tur: t }); }
  function hal(h) { A.hal = h; A.t = 0; A.k = 0; A.tir = -1; A.zk = A.yolda = A.gozH = 0; U.hal = h === 'gizli' || h === 'kac' || h === 'yok' ? 'kuyruk' : h; }
  function oyna(ad, hiz) { KL.ad = G.klip[ad] ? ad : 'dur'; KL.hiz = hiz || 1; }

  /* ---------- kurulum ---------- */
  async function kur(c) {
    G.grup = new THREE.Group(); G.grup.name = 'yavru_stego'; G.grup.rotation.order = 'YXZ'; c.sahne.add(G.grup);
    var gl = await DV.model('stego_yavru'); if (!gl) yerTutucu();
    else {
      G.grup.add(gl.scene); gl.scene.traverse(function (o) { if (o.isMesh) { GOV = o; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; [].concat(o.material).forEach(function (m) { if (m.map) m.map.anisotropy = 4; if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); }); } else if (o.name) G.kemik[o.name] = o; });
      G.mix = new THREE.AnimationMixer(gl.scene); gl.animations.forEach(function (a) { var e = G.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; G.klip[a.name] = { a: e, w: 0, sure: a.duration, t: 0 }; }); gozKur();
    }
    calilar(c); izler(c);
    DV.on('sahneIstek', sahne); DV.on('binekIstek', binek); DV.on('sifirla', function () { yerles(0); }); DV.on('isinla', function (e) { if (!e || !e.kurtarma) yerles(e && typeof e.m === 'number' ? e.m : D.oyuncu.m); });
    DV.on('yavruSes', function (e) { if (e.tur === 'mee') A.mee = 0; }); if (DV.kati) DV.kati.canli('yavru', function (yaz) { if ((/^(cali|tas|sevin|uyu|kac)$/.test(A.hal) || A.hal === 'yerde' && A.tir < 0) && G.grup.visible) { var s = sin(yon) * 0.3, z = cos(yon) * 0.3; yaz(P.x - s, P.y + 0.32, P.z - z, P.x + s, P.y + 0.36, P.z + z, 0.28); } }); DV.on('patlama', function (e) { if (e.faz === 'basla') { A.mut = 0.01; if (A.hal === 'uyu') hal('sevin'); } });
    DV.on('yavruYerde', function (e) { if (A.hal !== 'kavus' && A.hal !== 'kucak') return; hal('yerde'); P.set(e.x, e.y, e.z); if (e.yon !== undefined) yon = e.yon; A.hopT = -1; ses('mee'); });
    yerles(D.oyuncu.m);
  }
  /* göz kapağının açık ve kapalı duruşu: kliplerden bir kez okunur */
  var KAPAK = ['kapak_L', 'kapak_R', 'altkapak_L', 'altkapak_R'], ACIK = [], KAPALI = [], EKN = ['boyun1', 'bas', 'kapak_L', 'kapak_R', 'altkapak_L', 'altkapak_R', 'kuyruk1', 'kuyruk2'], EKK = [];
  function gozKur() {
    function oku(ad, oran, L) { var k = G.klip[ad]; if (!k) return; k.a.enabled = true; k.a.setEffectiveWeight(1); k.a.time = k.sure * oran; G.mix.update(0); KAPAK.forEach(function (n) { if (G.kemik[n]) L.push(G.kemik[n].quaternion.clone()); }); k.a.setEffectiveWeight(0); G.mix.update(0); k.a.enabled = false; }
    EKN.forEach(function (n) { if (G.kemik[n]) EKK.push(G.kemik[n]); }); oku('uyu', 0.5, KAPALI); KAPALI.forEach(function () { ACIK.push(new THREE.Quaternion()); });
  }
  function yerTutucu() { // model gelmezse: tombul gövde, koca baş, plakalar
    var mat = new THREE.MeshStandardMaterial({ name: 'yavru3_yt', vertexColors: true, roughness: 0.85 });
    function top(x, y, z, a, b, c, r, ana) { var g = new THREE.SphereGeometry(1, 16, 12), n = g.attributes.position.count, k = new Float32Array(n * 3), C = new THREE.Color(r); g.scale(a, b, c); g.translate(x, y, z); for (var i = 0; i < n; i++) { k[i * 3] = C.r; k[i * 3 + 1] = C.g; k[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(k, 3)); var m = new THREE.Mesh(g, mat); m.castShadow = true; ana.add(m); }
    var g = new THREE.Group(), b = G.kemik.bas = new THREE.Group(), i, s; G.grup.add(g); top(0, 0.24, -0.04, 0.17, 0.16, 0.24, 0x58b9a6, g); top(0, 0.22, -0.38, 0.06, 0.06, 0.22, 0x58b9a6, g); for (i = 0; i < 6; i++) top(i % 2 ? 0.03 : -0.03, 0.36 + 0.06 * sin(i / 5 * PI), 0.12 - i * 0.1, 0.02, 0.07, 0.05, 0xff8a5a, g);
    for (s = -1; s <= 1; s += 2) { top(s * 0.11, 0.07, 0.12, 0.05, 0.08, 0.05, 0x2f8f96, g); top(s * 0.11, 0.07, -0.16, 0.05, 0.08, 0.05, 0x2f8f96, g); top(s * 0.09, 0.1, 0.1, 0.065, 0.075, 0.05, 0xffffff, b); top(s * 0.1, 0.1, 0.14, 0.035, 0.045, 0.025, 0x1b1420, b); } b.position.set(0, 0.32, 0.24); g.add(b); top(0, 0.08, 0.02, 0.155, 0.145, 0.15, 0x97dcbb, b); top(0, 0.02, 0.16, 0.075, 0.06, 0.09, 0xffdc98, b);
  }
  /* yumuşak yapraklı çalı: beşi tek çizimde; kuyruk kıpırdadıkça titrer */
  function calilar(c) {
    var p = [], r = [], n = [], yu = [], ix = [], i, j, k, C0 = new THREE.Color('#2a9a58'), C1 = new THREE.Color('#58cc62'), C2 = new THREE.Color('#cdf268'), C = new THREE.Color();
    for (i = 0; i < 54; i++) {
      var kat = i / 54, a = i * 2.399, eg = kar(1.2, 0.08, Math.pow(kat, 0.7)), L = kar(0.66, 0.84, kat) * (0.88 + 0.24 * rnd()), w = 0.165 + 0.04 * rnd(), ca = cos(a), sa = sin(a), o = p.length / 3, r0 = 0.10 * (1 - kat);
      for (j = 0; j <= 5; j++) { var u = j / 5, e2 = eg + 0.75 * u * u, x = r0 + L * u * sin(kar(eg, e2, 0.5)), y = L * u * cos(kar(eg, e2, 0.62)) + 0.03, ge = w * sin(PI * Math.pow(kis(0.07 + u * 0.93, 0, 1), 0.95)) + 0.004;
        for (k = -1; k <= 1; k++) { yu.push(k, u); p.push(ca * x - sa * ge * k, y + (k ? 0.028 * Math.abs(ge / w) : 0), sa * x + ca * ge * k); var nx = sin(e2) * 0.25 + 0.4; n.push(ca * nx - sa * k * 0.25, 0.8, sa * nx + ca * k * 0.25); if (u < 0.45) C.copy(C0).lerp(C1, u / 0.45); else C.copy(C1).lerp(C2, (u - 0.45) / 0.55 * (0.45 + 0.55 * kat)); if (!k) C.lerp(C0, 0.25); r.push(C.r, C.g, C.b); }
        if (j < 5) for (k = 0; k < 2; k++) { var q = o + j * 3 + k; ix.push(q, q + 1, q + 4, q, q + 4, q + 3); } }
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(r, 3)); g.setAttribute('yapU', new THREE.Float32BufferAttribute(yu, 2)); g.setIndex(ix);
    var m = new THREE.MeshStandardMaterial({ name: 'yavru_cali', vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    m.onBeforeCompile = function (s) { s.vertexShader = 'attribute vec2 yapU; varying vec2 vYapU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vYapU = yapU;'); // mürekkep kenar, orta damar, yan damarlar
      s.fragmentShader = 'varying vec2 vYapU;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float yA = abs(vYapU.x), yW = fwidth(yA) * 0.7; float yK = smoothstep(0.86 - yW, 0.90 + yW, yA); float yD = 1.0 - smoothstep(0.035, 0.06 + yW, yA); float yV = 1.0 - smoothstep(0.05, 0.10 + fwidth(vYapU.y) * 4.0, abs(fract(vYapU.y * 5.0 - yA * 0.8) - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.50, 0.70, 0.62), max(yD, yV * 0.45) * 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.045, 0.035), yK * 0.92); }'); }; if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { bitki: 0.6 });
    CAL = new THREE.InstancedMesh(g, m, KY.length); CAL.name = 'yavru_cali'; CAL.castShadow = DV.pc; CAL.receiveShadow = true; CAL.frustumCulled = false; c.sahne.add(CAL); for (i = 0; i < KY.length; i++) caliYaz(i, 0);
  }
  var cm = new THREE.Matrix4(), cp = V3(), cq = new THREE.Quaternion(), cs = V3(), ce = new THREE.Euler();
  /* kaçarken yolun dışındaki basamak, ağaç gövdesi gibi engellerin çevresinden dolaşır: liste kaçış başında bir kez çıkar */
  var KE = [], keN = 0;
  function kacD(i, k) { var s = KY[i][1] < 0 ? -1 : 1; return KY[i][1] + s * ((i === 4 ? 0.7 * yum(1.4, 3, k) + 25 * yum(5.9, 13, k) : 26 * yum(1.4, 9.4, k)) - 1.55 * yum(0, 0.34, k) * yum(2.6, 1.5, k)); }
  /* sonuncuda şenlik taşlarının ve yaprak paraşütlerinin önünden, yol kenarından geçer; yamaca ancak onları geçince çıkar */
  /* yamaçta ve basamakta gövde yere yatık, ayaklar yüzeyde: P.y ve q1 yazar */
  function yerH(s, c, f, r) { return zem(P.x + s * f + c * r, P.z + c * f - s * r); }
  function egimli(dt, ilk) {
    var s = sin(yon), c = cos(yon), a = yerH(s, c, 0.4, 0), b = yerH(s, c, -0.4, 0), l = yerH(s, c, 0, 0.24), r = yerH(s, c, 0, -0.24), ep = kis((a - b) / 0.8, -0.85, 0.85), er = kis((l - r) / 0.48, -0.7, 0.7), k = ilk ? 1 : 1 - Math.exp(-13 * dt), y = -1e9, i, f, d, w; A.ep = kar(A.ep, ep, k); A.er = kar(A.er, er, k);
    for (i = 0; i < 8; i++) { f = i < 4 ? (i & 1 ? 0.32 : -0.32) : i < 6 ? (i & 1 ? 0.8 : -0.8) : 0; d = i < 4 ? (i & 2 ? 0.2 : -0.2) : i < 6 ? 0 : i & 1 ? 0.34 : -0.34; w = yerH(s, c, f, d) - A.ep * f - A.er * d - (i < 4 ? 0 : 0.22); if (w > y) y = w; }
    A.ey = ilk ? y : Math.max(y - 0.05, yak(A.ey, y, 14, dt)); P.y = A.ey; q1.setFromAxisAngle(EY, yon); q0.setFromAxisAngle(EX, -Math.atan(A.ep)); q1.multiply(q0); q0.setFromAxisAngle(EZ, Math.atan(A.er)); q1.multiply(q0); A.q = 2;
  }
  var KEK = { 1: [[135.3, -8.5, 0.9, 1]], 3: [[267.1, 14.2, 2.1, -1], [274.1, 14.7, 1.0, -1]], 4: [[397.5, 4.4, 0, -1], [408.5, 4.4, 0.3, -1]] }; /* katı listesinde olmayan ya da ters yanından geçilen taşlar: çalı → [m, d, r, yan] */
  function kacEngel(i) { keN = 0; var L = DV.kati && DV.kati.liste, X = KEK[i], j, e, m, d, b, x; for (x = 0; X && x < X.length; x++) { var y = KE[keN] || (KE[keN] = { m: 0, d: 0, r: 0, s: 1 }); y.m = X[x][0]; y.d = X[x][1]; y.r = X[x][2] + 0.95; y.s = X[x][3]; keN++; } if (!L) return; for (j = 0; j < L.length && keN < 24; j++) { e = L[j]; if (e.x === undefined || !(e.r > 0.1) || e.r > 5 || e.ad === 'yavrutas') continue; m = -e.z; if (m < KY[i][0] + 1 || m > KY[i][0] + 80) continue; d = e.x - Y.egri(m); for (x = 0; X && x < X.length; x++) if (Math.abs(X[x][0] - m) + Math.abs(X[x][1] - d) < 1.2) break; if (X && x < X.length) continue; b = kacD(i, (m - KY[i][0] - 2) / 8.5 + 0.3); if (Math.abs(b - d) > e.r + 0.95 || e.ad === 'kutuk') continue; var q = KE[keN] || (KE[keN] = { m: 0, d: 0, r: 0, s: 1 }); q.m = m; q.d = d; q.r = e.r + 0.95; q.s = b < d ? -1 : 1; keN++; } }
  function kacPay(m, d) { for (var j = 0, p = 0; j < keN; j++) { var q = KE[j], n = q.r - (d - q.d) * q.s, w; if (n <= 0) continue; w = 1 - yum(q.r * 0.8, q.r + 3.2, Math.abs(m - q.m)); if (n * w > Math.abs(p)) p = n * w * q.s; } return p; }
  function caliYon(i) { return Math.atan2(KY[i][1] < 0 ? -1 : 1, -0.62); } // yavru yoldan dışa ve ileri bakar; kuyruk yola ve Feza'ya kalır
  function caliYer(i, v) { var k = KY[i], y = caliYon(i); v.x = Y.egri(k[0]) + k[1] + sin(y) * 0.52 * KUY; v.z = -k[0] + (cos(y) * 0.44 + 0.12) * KUY; v.y = Y.yukseklik(v.x, v.z) - 0.05; return v; }
  /* tablette yalnız yakındaki çalılar çizilir (75 m ötesindeki zaten birkaç nokta) */
  var cSira = [0, 1, 2, 3, 4];
  function caliSec(m) { var n = 0, i, s = 0; for (i = 0; i < KY.length; i++) { cSira[i] = -1; if (Math.abs(KY[i][0] - m) < 75) { cSira[i] = n++; s |= 1 << i; } } if (s !== CAL.userData.s) { CAL.userData.s = s; CAL.count = n; for (i = 0; i < KY.length; i++) if (cSira[i] >= 0) caliYaz(i, D.t); } CAL.visible = n > 0; }
  function caliYaz(i, t) { if (cSira[i] < 0) return; var s = cSal[i], b = 1.72 + 0.06 * (i % 3); caliYer(i, cp); ce.set(0.07 * s * sin(t * 23), i * 1.7, 0.09 * s * sin(t * 19 + 1)); cq.setFromEuler(ce); cs.set(b, b * (1 + 0.05 * s * sin(t * 27)), b); cm.compose(cp, cq, cs); CAL.setMatrixAt(cSira[i], cm); CAL.instanceMatrix.needsUpdate = true; }

  /* ---------- minik ayak izleri: tek çizim, uzaktan yumuşakça belirir, üstlerinden ileri doğru hafif bir parıltı akar ---------- */
  function izResim() {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = 'destination-in'; x.clearRect(0, 0, 64, 64); x.globalCompositeOperation = 'source-over';
    function e(a, b, r, s, d) { for (var i = 4; i >= 0; i--) { x.globalAlpha = i ? 0.28 : 1; x.beginPath(); x.ellipse(a, b, r + i * 0.7, s + i * 0.7, d || 0, 0, 7); x.fill(); } } e(32, 39, 14, 12.5); e(16.5, 21, 5.2, 6.6, -0.45); e(32, 15, 5.6, 7.2); e(47.5, 21, 5.2, 6.6, 0.45);
    var d = x.getImageData(0, 0, 64, 64), q = d.data; for (var i = 0; i < q.length; i += 4) q[i] = q[i + 1] = q[i + 2] = 255; x.putImageData(d, 0, 0); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function izD(m) { // izin yolu: hafif kıvrımlı, çalılara uğrar
    var d = 1.5 * sin(m * 0.115 + 0.6) + 0.5 * sin(m * 0.31), i; for (i = 0; i < KY.length; i++) { var u = m - KY[i][0], w = u < 0 ? yum(-11, -1, u) : 1 - yum(3, 15, u); d = kar(d, KY[i][1] * 0.93, w); } return d; }
  function izAra(m) { return (m > 13 && m < 24.5) || (m > 58 && m < 72) || (m > 100 && m < 154) || (m > 172 && m < 198) || (m > 219 && m < 237) || (m > 276 && m < 306) || (m > 331 && m < 372) || (m > 414 && m < 447) || (m > 588 && m < 624); }
  function izler(c) {
    var p = [], uv = [], n = [], ix = [], bas = [], m, y = 0, i;
    for (m = 9; m < 624; m += 0.40) {
      if (!izAra(m)) continue; y = 1 - y; var x = Y.egri(m) + izD(m), z = -m, a = Math.atan2(Y.egri(m + 0.4) + izD(m + 0.4) - x, -0.4), sx = cos(a), sz = -sin(a), s = y ? 1 : -1, fx = sin(a), fz = cos(a), b = 0.20, o = p.length / 3; x += sx * 0.16 * s; z += sz * 0.16 * s;
      for (i = 0; i < 4; i++) { var u = (i & 1) * 2 - 1, v = (i >> 1) * 2 - 1, px = x - sx * u * b + fx * v * b, pz = z - sz * u * b + fz * v * b; p.push(px, Y.yukseklik(px, pz) + 0.035, pz); uv.push((u + 1) / 2, (v + 1) / 2); n.push(0, 1, 0); bas.push(m); } ix.push(o, o + 1, o + 3, o, o + 3, o + 2);
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('izM', new THREE.Float32BufferAttribute(bas, 1)); g.setIndex(ix);
    var mt = new THREE.MeshStandardMaterial({ name: 'yavru_iz', map: izResim(), color: 0x6b3a24, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    mt.onBeforeCompile = function (s) { s.uniforms.uIzF = IZ_U.uIzF; s.uniforms.uIzT = IZ_U.uIzT; s.vertexShader = 'attribute float izM; varying float vIzM; varying vec3 vIzP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIzM = izM; vIzP = position;');
      s.fragmentShader = 'uniform vec3 uIzF; uniform float uIzT; varying float vIzM; varying vec3 vIzP;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= 0.8 * (1.0 - smoothstep(17.0, 34.0, distance(vIzP.xz, uIzF.xz)));')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float izD = vIzM - uIzF.y - mod(uIzT * 7.0, 26.0); totalEmissiveRadiance += vec3(1.0, 0.72, 0.30) * 0.85 * exp(-izD * izD * 0.55) * step(0.0, vIzM - uIzF.y); }'); };
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(mt, { lekesiz: true, tarama: false }); IZ = new THREE.Mesh(g, mt); IZ_M = Float32Array.from(bas.filter(function (_, i) { return i % 4 === 0; })); IZ.name = 'yavru_iz'; IZ.receiveShadow = true; IZ.frustumCulled = false; IZ.renderOrder = 1; c.sahne.add(IZ);
  }

  /* ---------- nerede olmalı ---------- */
  function yerles(m) {
    A.inT = A.hopT = -1; A.bakG = 0; A.mut = A.sevT = 0; A.son = 0; A.boy = A.boyH = A.bk = A.bkH = 1; A.zip = 0; A.gv = 0; yaprakGiz();
    if (m < 22) { A.yer = 1; hal('cali'); P.set(Y.egri(CALI[0]) + CALI[1], 0, -CALI[0]); P.y = zem(P.x, P.z); yon = -0.35; yaprakKoy(YB0[0], YB0[1], 0, 0, 0); }
    else if (m < 420) { A.yer = 1; while (A.yer < KY.length && KY[A.yer][0] < m + 3) A.yer++; siradaki(1); } else if (m < 637.5 || D.kor === 'kapali' && m < 648) tasa(); else if (m < 792) { hal('sirt'); A.bk = A.bkH = SIR / BOY; } else { hal('sevin'); A.bk = A.bkH = ZIR / BOY; Y.dunya(838, 0.8, P); P.y = zem(P.x, P.z); S1.copy(P); }
  }
  function siradaki(hemen) { // bir sonraki çalı; hepsi bittiyse taş
    if (A.yer >= KY.length) return tasa(); var k = KY[A.yer]; hal('kuyruk'); P.set(Y.egri(k[0]) + k[1], 0, -k[0]); P.y = Y.yukseklik(P.x, P.z); yon = caliYon(A.yer); A.bk = A.bkH = KUY; A.gz = 0; A.boy = hemen ? 1 : 0.02; A.boyH = 1; A.ses = 1 + rnd() * 2;
  }
  function tasa() { hal('tas'); P.set(TAS.x, 0, TAS.z); P.y = tasY(); yon = 0; A.boy = A.boyH = 1; A.bk = A.bkH = (D.oyuncu.m > 626 ? KUC : YER) / BOY; }
  function tasY() { var t = DV.dunya3 && DV.dunya3.tas; return t && t.y ? t.y : Math.max(zem(TAS.x, TAS.z), Y.yukseklik(TAS.x, TAS.z) + 0.42); }

  /* ---------- sabah yaprağı: başta yavrunun önünde yerde durur; hıkta yavru üstüne hoplar, birlikte ileri kayarlar ---------- */
  var CALI = [25.5, -2.2], YB0 = [26.9, -1.5], YN = V3(), YE_ = V3(), YM4 = new THREE.Matrix4(), YX = V3(), YZ = V3(), YQ = new THREE.Quaternion(), YUV = 0.06;
  function kayD(m) { return kar(-1.5, 3.4, yum(27, 46, m)) + 0.7 * sin((m - 26.9) * 0.42) * yum(27, 31, m) * yum(60, 48, m) + 3.6 * yum(46, 64, m) + 20 * yum(64, 108, m); }
  function yaprak() { return DV.dunya3 && DV.dunya3.kayYaprak || null; }
  function yaprakGiz() { var k = yaprak(); if (k) k.visible = false; }
  function yaprakKoy(m, d, yuk, yat, savr) { // yeri eğime yatık koyar; YQ dönüşü yavruya da verilir
    var x = Y.egri(m) + d, z = -m, e = 0.55, h = Math.atan2(Y.egri(m + 0.5) + kayD(m + 0.5) - Y.egri(m - 0.5) - kayD(m - 0.5), -1) + (savr || 0), y = zem(x, z), k = yaprak(); // ön
    YN.set(zem(x - e, z) - zem(x + e, z), 2 * e, zem(x, z - e) - zem(x, z + e)).normalize(); YZ.set(sin(h), 0, cos(h)); YX.crossVectors(YN, YZ).normalize(); YZ.crossVectors(YX, YN).normalize(); YM4.makeBasis(YX, YN, YZ); YQ.setFromRotationMatrix(YM4); if (yat) YQ.multiply(q0.setFromAxisAngle(YE_.set(0, 0, 1), yat));
    var on = Math.max(zem(x + YZ.x * e, z + YZ.z * e) - y - YZ.y * e, zem(x - YZ.x * e, z - YZ.z * e) - y + YZ.y * e, 0); YE_.set(x, y + 0.03 + on + yuk, z); if (k) { k.visible = true; k.position.copy(YE_); k.quaternion.copy(YQ); } return YE_;
  }
  function kucakYer(v, q) { // Feza'nın göğsünün önünde yan yatık kucaklanır: başı Feza'nın solunda-önde, plakalar yukarıda
    var o = D.oyuncu, m = DV.moduller.oyuncu, yo = o.yon; if (m && m.stegoKucak && m.stegoKucak(v, q) !== false) return; SR.set(o.x, o.y + 0.62, o.z); if (m && m.gogusYeri) m.gogusYeri(SR); else if (m && m.kucakYeri) m.kucakYeri(SR, null);
    q.setFromAxisAngle(EY, yo + KA.yon).multiply(q0.setFromAxisAngle(EX, KA.eg)); v.set(sin(yo) * KA.on + cos(yo) * KA.yan, KA.y, cos(yo) * KA.on - sin(yo) * KA.yan); v.x += o.x; v.z += o.z; v.y += SR.y;
  }
  var KA = { yon: 1.15, eg: -0.10, on: 0.27, yan: -0.05, y: -0.22 };
  function yer(e, v) { var h = e.yavru; A.bakYon = undefined; if (h && h.x !== undefined) v.set(h.x, 0, h.z); else if (h && h.m !== undefined) Y.dunya(h.m, h.d, v); else v.copy(P); v.y = zem(v.x, v.z); if (h && h.bakX !== undefined) A.bakYon = Math.atan2(h.bakX - v.x, h.bakZ - v.z); return v; }
  function hopla(sure, yuk) { A.hopT = 0; A.hopS = sure; A.hopH = yuk; S0.copy(P); ses('hop'); }
  function kucaga(hemen) { if (A.hal === 'kavus' || A.hal === 'kucak' && A.k) return; if (A.hal === 'yok') tasa(); if (A.hal !== 'kucak') hal('kucak'); A.hopT = -1; A.zip = 0; if (hemen) { A.k = 1; A.bk = A.bkH = KUC / BOY; } }
  var ZIRVE = { tikac_bak: 0, tikac_yuru: 0, kuyruk_hazir: 0, kuyruk: 0, patlama: 0, aileler: 1, son3: 2 };
  var KUTM = (Y.engel('kutuk').filter(function (e) { return e.m > 148 && e.m < 175; })[0] || { m: 160 }).m;
  var AILE_D = 0.8;
  function sahne(e) {
    var a = e.ad; if (!G.grup) return; if (e.ad !== 'kuyruk') { A.sah = a; A.sahT = 0; }
    if (a === 'yavru_gor') { if (A.hal !== 'cali') yerles(0); if (e.yavru) { yer(e, S1); if (Math.hypot(S1.x - P.x, S1.z - P.z) > 1) P.copy(S1); } return; }
    if (a === 'yaprak_kay') { if (A.hal !== 'cali') yerles(0); hal('yaprak'); A.um = YB0[0]; A.uv = 0; yaprakKoy(YB0[0], YB0[1], 0, 0, 0); hopla(0.42, 0.5); S1.copy(YE_); S1.y += YUV; return; }
    if (a === 'kucak' || a === 'kavusma') { kucaga(!!e.hemen); if (a === 'kavusma') { if (!A.k && A.hal === 'kucak') { A.k = 1; A.bk = A.bkH = KUC / BOY; } hal('kavus'); } return; }
    if (a === 'yavru_birak') { if (A.hal !== 'kucak' && A.hal !== 'kavus' && A.hal !== 'yerde') { kucaga(true); hal('kavus'); } boyunBul(); return; }
    if (a === 'kopru') { if (A.hal !== 'tas') tasa(); A.sevT = 2.2; }
    else if (a === 'baba_in') { yer(e, v2); A.inX = v2.x; A.inZ = v2.z; A.inVar = 1; }
    else if (ZIRVE[a] !== undefined && e.yavru) { yer(e, S1); if (a === 'patlama' || a === 'sevinc') { Y.dunya(832.5, -2.45, S1); S1.y = zem(S1.x, S1.z); } /* kesmeden sonra da Feza'nın solunda kalır */ if (ZIRVE[a]) { Y.dunya(838, AILE_D, S1); S1.y = zem(S1.x, S1.z); } /* aile karesinde babasının önünü kapatmaz */ if (A.hal !== 'sevin') { hal('sevin'); } if (Math.hypot(S1.x - P.x, S1.z - P.z) > 30 || e.isin) { P.copy(S1); A.bk = A.bkH = ZIR / BOY; if (A.bakYon !== undefined) yon = A.bakYon; } A.boy = A.boyH = 1; if (A.hopT >= 0) S0.copy(P), A.hopT = 0, A.hopS = 0.5, A.hopH = 0.4; A.son = ZIRVE[a]; if (A.son) A.mut = 0; if (A.son === 2) A.t = 0; }
  }
  function binek(e) {
    if (e.ad !== 'baba') return;
    if (e.faz === 'bin' && A.hal === 'yerde') { A.tir = 0; A.tk = 0; A.hopT = -1; } // Feza yandan binerken minik babasının burnundan boynuna kendisi tırmanır
    else if (e.faz === 'bin') { if (A.hal !== 'kucak' && A.hal !== 'kavus') { hal('kucak'); A.k = 1; A.bk = A.bkH = KUC / BOY; } } // binerken Feza'nın kucağında
    else if (e.faz === 'ust' && A.hal !== 'sirt') { var kc = A.hal === 'kucak' || A.hal === 'kavus' || A.hal === 'yerde'; hal('sirt'); if (!kc) A.bkH = SIR / BOY; if (kc) { hopla(0.6, 0.12); /* alçaktan ileri: Feza'nın başının içinden geçmez */ ses('sevin'); } else A.hopT = -1; } // oturunca kucaktan öne, babasının ensesine hoplar
    else if (e.faz === 'in') A.inT = 0; else if (e.faz === 'bitti' && A.hal === 'sirt' && A.inT < 0) A.inT = 0.5;
  }

  /* ---------- haller ---------- */
  function don(y, k, dt) { yon += fark(yon, y) * (1 - Math.exp(-k * dt)); }
  function bak(x, y, z, g) { A.bx = x; A.by = y; A.bz = z; A.bakG = g === undefined ? 1 : g; }
  function bakFeza() { var o = D.oyuncu; bak(o.x, o.y + 0.95, o.z); }
  function babaBas(v) { var T = D.trex, b = DV.trex; v.set(T.x + sin(T.yon) * 3, T.y + 1.2, T.z + cos(T.yon) * 3); if (b && b.burun) b.burun(v); return v; }
  function git(hx, hz, en, dt, yakin) { var dx = hx - P.x, dz = hz - P.z, u = Math.sqrt(dx * dx + dz * dz); if (u < (yakin || 0.06)) { A.hiz = yak(A.hiz, 0, 12, dt); return true; } A.hiz = yak(A.hiz, Math.min(en, u * 4 + 0.3), 7, dt); don(Math.atan2(dx, dz), 9, dt); var s = Math.min(u, A.hiz * dt); P.x += dx / u * s; P.z += dz / u * s; P.y = zem(P.x, P.z); if (A.hiz > 1.3) oyna('kos', kis(A.hiz / 3.4 / BOY, 0.8, 1.7)); else oyna('yuru', kis(A.hiz / 0.75 / BOY, 0.6, 1.8)); return false; }
  function yay(hedef, dt) { // S0 → hedef kavisli zıplayış; bitince true
    A.hopT += dt; var s = kis(A.hopT / A.hopS, 0, 1), e = s * s * (3 - 2 * s); P.set(kar(S0.x, hedef.x, e), kar(S0.y, hedef.y, e) + A.hopH * 4 * s * (1 - s), kar(S0.z, hedef.z, e)); if (s < 0.95) don(Math.atan2(hedef.x - S0.x, hedef.z - S0.z), 12, dt); A.bakG = 0; oyna('kos', 1.2); if (s < 1) return false; A.hopT = -1; return true;
  }
  /* babasının burnunun üstü, boynu ve ensesi: gerçek deri köşeleri (dinlenme duruşunda bir kez aranır, sonra iskeletle birlikte oynar) */
  var BYZ = [3.3, 2.55, 1.85], BYI = [-1, -1, -1], BYA = null;
  function boyunBul() {
    if (BYA) return; var T = DV.trex, g = T && T.G && T.G.grup, i, j, p, en; if (!g) return; g.traverse(function (o) { if (o.isSkinnedMesh && !BYA && /stego_govde/.test(o.material && o.material.name || '')) BYA = o; }); if (!BYA) return; p = BYA.geometry.attributes.position;
    var si = BYA.geometry.attributes.skinIndex, sw = BYA.geometry.attributes.skinWeight, L = BYA.skeleton.bones; for (j = 0; j < 3; j++) { en = -9; for (i = 0; i < p.count; i++) { if (Math.abs(p.getX(i)) > 0.12 || Math.abs(p.getZ(i) - BYZ[j]) > 0.12 || p.getY(i) <= en) continue; if (/plaka/.test(L[si.getX(i)].name) && sw.getX(i) > 0.4) continue; en = p.getY(i); BYI[j] = i; } }
  }
  function boyunNok(j, v) { if (j > 2) { var f = DV.dostlar && DV.dostlar.yavruYer; return f ? f(v, q1) : false; } if (!BYA || BYI[j] < 0) return false; BYA.getVertexPosition(BYI[j], v); v.applyMatrix4(BYA.matrixWorld); return true; }
  var TIR = 0.42, TDUR = 0.12, TEG = [0, 0.32, 0.05, 0.5, 0], teg = 0; /* basamağın eğimi: ön ayaklar yokuşa ve plakaya girmez */
  function tirman(dt) { // yerden burnuna, boynuna, ensesine: dört minik hop; her basışta deriye yapışır
    var T = D.trex, b = DV.dostlar && DV.dostlar.baba, s; A.tir += dt; A.bkH = YER / BOY; babaBas(v1);
    if (A.tk === 0) { S1.set(v1.x + sin(T.yon) * 0.75, 0, v1.z + cos(T.yon) * 0.75); S1.y = zem(S1.x, S1.z); var v = git(S1.x, S1.z, 4, dt, 0.12); bak(v1.x, v1.y, v1.z); if (v) { don(T.yon + PI, 10, dt); oyna('sevin'); } if ((v || A.tir > 1.6) && A.tir > 0.55 && (!b || b.cok > 0.7 || A.tir > 1.6)) { A.tk = 1; A.tir = teg = 0; S0.copy(P); ses('hop'); } return; }
    if (!boyunNok(A.tk - 1, v2)) { hal('sirt'); hopla(0.6, 0.2); return; } s = kis(A.tir / TIR, 0, 1); var e = s * s * (3 - 2 * s), son = A.tk === 4;
    P.set(kar(S0.x, v2.x, e), kar(S0.y, v2.y, e) + (A.tk === 1 ? 0.35 : 0.22) * 4 * s * (1 - s), kar(S0.z, v2.z, e)); if (son) { A.bkH = SIR / BOY; don(T.yon, 9, dt); } else don(T.yon + PI, 10, dt); teg = yak(teg, TEG[A.tk], A.tk === 4 ? 6 : 9, dt); q1.setFromAxisAngle(EY, yon).multiply(q0.setFromAxisAngle(EX, -teg)); A.q = 3; oyna(s < 1 ? 'kos' : 'sevin', 1.2);
    if (A.tir >= TIR + (son ? 0 : TDUR)) { if (son) { hal('sirt'); A.hopT = -1; ses('sevin'); return; } S0.copy(P); A.tk++; A.tir = 0; if (A.tk < 4) ses('hop'); }
  }
  var HAL = {
    yok: function () { },
    /* sabah: çalının dibinde, kocaman gözleriyle Feza'ya bakar; Feza el sallayınca hoplayıp "mee" der */
    cali: function (dt, t) {
      var o = D.oyuncu, u = Math.hypot(P.x - o.x, P.z - o.z), gor = A.sah === 'yavru_gor', c = t % 6; P.y = zem(P.x, P.z); don(Math.atan2(o.x - P.x, o.z - P.z) + (gor ? 0.32 : 0.5), 3, dt); if (u < 45) bakFeza(); // yarı yandan: plakaları da görünür
      if (gor) { oyna(A.sahT > 1.9 && A.sahT < 3.5 ? 'sevin' : 'bak'); if (A.sahT > 1.9 && !A.k) { A.k = 1; ses('mee'); } if (A.sahT > 3.7) { oyna('zipla', 1); A.zip = 0.22 * Math.abs(sin(kis((A.sahT - 3.7) / 0.4, 0, 1) * PI)); } } else oyna(c < 2.4 ? 'sevin' : c < 4 ? 'bak' : 'dur');
      if (o.m > CALI[0] + 7) { yaprakGiz(); hal('kac'); A.yer = 0; A.kac = 0; } // sahnesi oynamadan geçildiyse yeşilliğe koşar
    },
    /* yaprağın üstünde: hop → kayar, kıvrılır, eğreltilerin arasına dalar; ancak gözden uzakta kaybolur */
    yaprak: function (dt, t) {
      A.q = 1; if (A.hopT >= 0) { yaprakKoy(YB0[0], YB0[1], 0, 0, 0); A.q = 0; if (yay(S1, dt)) { ses('sevin'); A.t = 0; } return; }
      var h = A.t, v = 8.2 * yum(0.05, 0.9, h) + 2 * yum(3.5, 6, h) + 9 * yum(62, 74, A.um); A.um += v * dt; var m = A.um, yk = 0.42 * Math.max(0, sin(kis((h - 0.08) / 0.5, 0, 1) * PI)) + 0.22 * Math.max(0, sin(kis((h - 1.5) / 0.4, 0, 1) * PI)) + 0.2 * Math.max(0, sin(kis((h - 2.5) / 0.4, 0, 1) * PI)), vi = (kayD(m + 1) - 2 * kayD(m) + kayD(m - 1)) * 3;
      A.uv = yak(A.uv, kis(-vi, -0.28, 0.28), 6, dt); yaprakKoy(m, kayD(m), yk, A.uv, 0.10 * sin(h * 6)); P.copy(YE_); q1.copy(YQ); YX.set(0, 1, 0).applyQuaternion(YQ); P.addScaledVector(YX, YUV); SR.set(0, 0, 1).applyQuaternion(YQ); yon = Math.atan2(SR.x, SR.z);
      oyna(h < 0.7 || h % 1.6 > 1 ? 'sevin' : 'otur', 1); if (h % 2.2 < 0.9 && h > 0.6) bakFeza(); if ((A.ses -= dt) < 0) { A.ses = 1.6; ses('sevin'); }
      var o = D.oyuncu; if (m > 66 && (m - o.m > 120 || !gorunur())) { yaprakGiz(); A.yer = 1; hal('gizli'); A.boy = A.boyH = 0; }
    },
    /* poposu çalıdan dışarıda, kuyruğu kıpır kıpır; Feza 21 m'ye gelip onu görünce irkilir, fırlar: yanına hiç varılamaz */
    kuyruk: function (dt) {
      oyna('kuyruk'); var i = A.yer, o = D.oyuncu, dm = KY[i][0] - o.m, u = Math.hypot(P.x - o.x, P.z - o.z), k = ((G.klip.kuyruk ? G.klip.kuyruk.t : D.t) % 1.6) / 1.6; cSal[i] = yak(cSal[i], u < 60 ? 0.35 + 0.65 * yum(0, 0.12, k) * (1 - yum(0.55, 0.7, k)) : 0, 8, dt);
      if (u < 24 && D.basladi && (A.ses -= dt) < 0) { A.ses = 4 + rnd() * 2; ses('merak'); } // çalıdan minik bir ses
      if (D.basladi && (u < 16 && D.kontrol || dm < 5 || u < 21.5 && D.kontrol && (A.gz = gorunur() ? A.gz + dt : 0) > 0.6)) { hal('kac'); A.gz = 0; ses('kac'); A.kac = 0; kacEngel(i); }
    },
    /* hop: irkilir, sonra yandan yeşilliğe koşar, uzaklaşıp yaprakların arasında küçülür */
    kac: function (dt) {
      var i = A.yer, s = KY[i][1] < 0 ? -1 : 1; A.kac += dt; cSal[i] = yak(cSal[i], A.kac < 0.7 ? 1.6 : 0, 7, dt);
      if (A.kac < 0.32) { oyna('zipla', 1.6); var kd = kacD(i, A.kac); P.x = Y.egri(KY[i][0]) + kd; P.y = Y.yukseklik(P.x, P.z); return; } /* geriye, çalıdan yola doğru seker */ if (A.kac - dt < 0.32) ses('mee');
      var m = KY[i][0] + 2 * yum(0.3, 0.7, A.kac) + 8.5 * (A.kac - 0.3), d = kacD(i, A.kac); d += kacPay(m, d); /* önce yolun kenarından, kuşların önünden; sonra yeşilliğe */ git(Y.egri(m) + d, -m, 9, dt, 0.4); egimli(dt, A.kac - dt < 0.32); if (i === 2) { var ku = (-P.z - KUTM) / 2.3; if (ku > -1 && ku < 1) { P.y += 1.35 * (1 - ku * ku); if (ku - dt * 4 < -1) ses('hop'); } } /* kütüğün üstünden hoplar */ if (KL.ad !== 'kos') oyna('kos');
      if (A.kac > 1.2 && !gorunur()) A.gz += dt; else A.gz = 0; if (A.gz > 0.25 || Math.hypot(P.x - D.oyuncu.x, P.z - D.oyuncu.z) > 120) { A.boy = A.boyH = 0; cSal[i] = 0; caliYaz(i, 0); A.yer++; hal('gizli'); } // yalnız kadraj dışındayken kaybolur
    },
    gizli: function () { // sıradaki yere ancak orası uzakken geçer: hiç kimse belirdiğini görmez
      if (A.yer >= KY.length) { if (TAS.m - D.oyuncu.m > 70) tasa(); return; } var dm = KY[A.yer][0] - D.oyuncu.m; if (dm < 12) { A.yer++; return; } var k = KY[A.yer]; gK.center.set(Y.egri(k[0]) + k[1], Y.yukseklik(Y.egri(k[0]) + k[1], -k[0]) + 0.4, -k[0]); if (dm > 90 || !kadraj(1.6)) siradaki(0); },
    /* kor nehirdeki taşta: sallanır, "mee" der; Feza'yı görünce umutlanır */
    tas: function (dt, t) {
      var o = D.oyuncu, u = Math.hypot(P.x - o.x, P.z - o.z); A.kork = yak(A.kork, A.sah === 'uzan' && A.sahT > 1.4 ? 1 : 0, 3, dt); P.set(TAS.x + 0.007 * A.kork * sin(t * 38), tasY(), TAS.z - 0.2 * A.kork); if (o.m > 600) A.bkH = KUC / BOY; A.mee += dt; if (A.sevT > 0) A.sevT -= dt;
      var bg = A.sah === 'bakisma' || A.sah === 'uzan' || A.sah === 'baba_gel';
      if (A.sah === 'uzan' && A.sahT > 1.4) { oyna('dur', 0.6); bak(TAS.x, P.y - 2, TAS.z + 1.6); don(0, 3, dt); return; } /* kordan korkar: yarım adım geri, başı eğik, hafifçe titrer */ if (bg) { babaBas(v1); var sv = A.sah === 'bakisma' && A.sahT > 3.4; if (sv && !A.k) { A.k = 1; ses('sevin'); } oyna(sv ? 'sevin' : 'bak'); if (sv) A.zip = 0.30 * Math.abs(sin((A.sahT - 3.4) * 5.2)) * yum(3.6, 2.4, A.sahT - 3.4); // babasını tanır: zıp zıp
        if (A.sah === 'baba_gel' ? A.sahT < 2.5 : A.sah === 'bakisma' && A.sahT < 1.6) bakFeza(); else bak(v1.x, v1.y, v1.z); don(Math.atan2(v1.x - P.x, v1.z - P.z), 4, dt); return; }
      if (D.kor === 'gecti') { bakFeza(); oyna('sevin'); A.zip = 0.14 * Math.abs(sin(t * 6)); don(Math.atan2(o.x - P.x, o.z - P.z), 6, dt); return; }
      if (D.kor === 'kopru') { babaBas(v1); oyna(A.sevT > 0 || t % 5 < 2.2 ? 'sevin' : 'bak'); if (t % 5 < 3) bakFeza(); else bak(v1.x, v1.y, v1.z); } else { oyna('sallan'); if (u < 45) bakFeza(); if (u < 34 && A.mee > 3.8) ses('mee'); }
      don(u < 60 ? Math.atan2(o.x - P.x, o.z - P.z) : 0, 4, dt);
    },
    /* Feza gelince kollarına hoplar; kucakta kalır */
    kucak: function (dt, t) {
      var o = D.oyuncu; if (!A.k) { bakFeza(); don(Math.atan2(o.x - P.x, o.z - P.z), 7, dt); oyna('sevin'); A.zip = o.kucakta ? 0 : 0.14 * Math.abs(sin(t * 6)); if (!o.kucakta && A.t < 3.2) return; A.k = 1; A.zip = 0; A.hopT = 0; A.hopS = 0.5; S0.copy(P); A.bkH = KUC / BOY; ses('hop'); }
      kucakYer(v2, q1); if (A.hopT >= 0) { A.hopT += dt; var s = kis(A.hopT / A.hopS, 0, 1), e = s * s * (3 - 2 * s); P.set(kar(S0.x, v2.x, e), kar(S0.y, v2.y, e) + 1.2 * s * (1 - s), kar(S0.z, v2.z, e)); if (s >= 1) { A.hopT = -1; ses('sevin'); } } else P.copy(v2);
      A.q = 1; A.bkH = KUC / BOY; SR.set(0, 0, 1).applyQuaternion(q1); yon = Math.atan2(SR.x, SR.z); oyna('sallan', 0.9); /* yüzü Feza'nın yanağına girmez: omzunun yanından dışa ve öne bakar */ var yb = o.yon - (t % 5 < 3 ? 0.9 : 0.5); bak(P.x + sin(yb) * 6, P.y + 0.7, P.z + cos(yb) * 6, 0.8); if ((A.ses -= dt) < 0) { A.ses = 3.5 + rnd() * 2; ses('sevin'); }
    },
    /* Feza'nın kucağından babasının burnuna uzanır: burun buruna */
    kavus: function (dt, t) {
      A.ust = 0.12; /* yüzü yukarı devrilip beyaz çenesi görünmesin */ if (A.sah === 'yavru_birak' && A.sahT > 1.95) { var o = D.oyuncu; hal('yerde'); S1.set(o.x + sin(o.yon) * 0.6, 0, o.z + cos(o.yon) * 0.6); S1.y = zem(S1.x, S1.z); hopla(0.35, 0.1); return; }
      kucakYer(v2, q1); P.copy(v2); A.q = 1; A.bkH = KUC / BOY; SR.set(0, 0, 1).applyQuaternion(q1); yon = Math.atan2(SR.x, SR.z); babaBas(v1); var u = Math.hypot(v1.x - P.x, v1.z - P.z), ge_ = 0.08 * yum(1.3, 0.75, u) / (u || 1); P.x -= (v1.x - P.x) * ge_; P.z -= (v1.z - P.z) * ge_; /* burnu babasının burnuna değer, içine girmez */
      if (u > 1.9) { var yk_ = D.oyuncu.yon - 0.7; bak(P.x + sin(yk_) * 6, P.y + 0.7, P.z + cos(yk_) * 6, 0.8); } /* yürürken başı omzunun yanından dışa bakar, Feza'nın yüzünü örtmez */ else bak(v1.x, v1.y, v1.z, 1); oyna(u < 1.6 && t % 4 < 2.4 ? 'surtun' : 'sallan'); if ((A.ses -= dt) < 0) { A.ses = 2.8; ses(u < 2 ? 'sevin' : 'mee'); }
    },
    /* Feza yere bırakınca: koşar, babasının yanağına sürtünür (gözler kapalı), zıp zıp sevinir, babası kalkarken önüne geçer; binişte tırmanır */
    yerde: function (dt, t) {
      A.bkH = YER / BOY; if (A.tir >= 0) return tirman(dt); if (A.hopT >= 0) { yay(S1, dt); return; } var s = A.sah === 'yavru_birak' ? A.sahT : 99, T = D.trex, S = DV.stego; babaBas(v1); A.gozH = 0; if ((A.ses -= dt) < 0) { A.ses = 2.2; ses('sevin'); }
      if (s < 4.35) { if (!S || !S.yanakYer || S.yanakYer(v2, q1) === false) { v2.set(v1.x + cos(T.yon) * -0.6 - sin(T.yon) * 0.5, 0, v1.z + sin(T.yon) * 0.6 - cos(T.yon) * 0.5); q1.setFromAxisAngle(EY, T.yon + 1.9); }
        if (!A.k && git(v2.x, v2.z, 3.6, dt, 0.1)) { A.k = 1; ses('sevin'); } if (!A.k) { bak(v1.x, v1.y, v1.z, 0.6); A.ust = 0.2; return; }
        P.x = yak(P.x, v2.x, 6, dt); P.z = yak(P.z, v2.z, 6, dt); P.y = zem(P.x, P.z); SR.set(0, 0, 1).applyQuaternion(q1); don(Math.atan2(SR.x, SR.z), 9, dt); oyna('surtun', 0.8); A.gozH = 1; return; }
      if (s < 6.2) { Y.dunya(637.1, -3.3, v2); if (!A.zk && !git(v2.x, v2.z, 3.6, dt, 0.12)) return; if (!A.zk) A.zk = s; don(Math.atan2(v1.x - P.x, v1.z - P.z), 7, dt); bak(v1.x, v1.y, v1.z, 0.7); A.ust = 0.2; oyna('sevin'); A.zip = 0.24 * Math.abs(sin((s - A.zk) * 2 * PI * 1.15)); return; } // baba başını Feza'ya uzatırken ikisinin önünde (kamera yanında) zıp zıp
      if (!A.yolda) { Y.dunya(640.3, -3.8, v2); if (git(v2.x, v2.z, 4.4, dt, 0.5) || -P.z > 640.3) A.yolda = 1; return; } /* Feza'nın ve taşın dışından dolanır: kalkan babasının ayağına girmez */ Y.dunya(643.4, 0.3, v2); if (!git(v2.x, v2.z, 4.4, dt, 0.15)) return; don(Math.atan2(v1.x - P.x, v1.z - P.z), 5, dt); bak(v1.x, v1.y, v1.z, 0.8); A.ust = 0.2; oyna(t % 3 < 1.9 ? 'sevin' : 'sallan');
    },
    /* babasının boynunun üstünde (yeri dostlar3 verir) */
    sirt: function (dt, t) {
      var f = DV.dostlar && DV.dostlar.yavruYer, var_ = f ? f(v2, q1) : false;
      if (!var_) { var T = D.trex; v2.set(T.x + sin(T.yon) * 1.2, T.y + 2.7, T.z + cos(T.yon) * 1.2); q1.setFromAxisAngle(EY, T.yon); }
      if (A.inT >= 0) { A.inT += dt; if (A.inT > 0.5) { var T_ = D.trex; S1.set(T_.x + sin(T_.yon) * 4.3 - cos(T_.yon) * 2.1, 0, T_.z + cos(T_.yon) * 4.3 + sin(T_.yon) * 2.1); /* babasının SAĞINA, başının önüne: kamera solda, ne babasının yüzünü örter ne kadrajdan düşer */ S1.y = zem(S1.x, S1.z); A.inT = -1; A.inVar = 0; hal('sevin'); A.son = 0; hopla(0.75, 0.5); ses('sevin'); return; } }
      if (A.hopT < 0 || A.hopT > A.hopS * 0.55) A.bkH = SIR / BOY; if (A.hopT >= 0) { yay(v2, dt); return; }
      P.copy(v2); A.q = 1; SR.set(0, 0, 1).applyQuaternion(q1); yon = Math.atan2(SR.x, SR.z); oyna('otur', 1.1); if ((A.ses -= dt) < 0) { A.ses = 5 + rnd() * 3; ses('sevin'); }
      var c = t % 9; if (c < 3.4) bak(P.x + sin(yon + 0.5) * 9, P.y + 1.5, P.z + cos(yon + 0.5) * 9, 0.8); else if (c > 5 && c < 7) bak(P.x + sin(yon - 0.9) * 9, P.y + 0.6, P.z + cos(yon - 0.9) * 9, 0.8); else if (c >= 7) { babaBas(v1); bak(v1.x, v1.y + 1, v1.z, 0.5); }
    },
    sevin: function (dt, t) {
      if (A.hopT >= 0) { yay(S1, dt); return; } A.bkH = ZIR / BOY; var c = t % 8, km = DV.ctx.kamera.position; if (A.mut > 0) A.mut += dt; if (!git(S1.x, S1.z, Math.hypot(S1.x - P.x, S1.z - P.z) > 4 ? 6 : 3, dt, 0.1)) { bakFeza(); return; } P.y = zem(P.x, P.z);
      if (A.son) { // aile karesi: bize dönük, hoplar; en sonda kıvrılıp uyur
        don(Math.atan2(km.x - P.x, km.z - P.z), 5, dt); bak(km.x, km.y, km.z, 0.8); oyna(c < 3.6 ? 'sevin' : 'dur'); if ((A.ses -= dt) < 0) { A.ses = 4; ses('sevin'); } if (A.son === 2 && A.t > 9.5) { hal('uyu'); A.ses = 1; } return; }
      Y.dunya(Y.KRATER.m, 0, v1);
      if (A.mut > 0) { var ku = A.mut % 6; bak(v1.x, v1.y + 14 + 6 * sin(A.mut * 0.7), v1.z); don(Math.atan2(v1.x - P.x, v1.z - P.z) + (ku > 4 ? 1.7 : 0), 4, dt); oyna(A.mut < 1.1 || ku > 3.4 ? 'bak' : 'sevin'); if (ku > 4) bakFeza(); if ((A.ses -= dt) < 0) { A.ses = 3.5; ses('sevin'); } return; }
      don(Math.atan2(v1.x - P.x, v1.z - P.z) + 0.5, 4, dt); if (c < 0.02 && D.basladi) ses('merak'); if (c < 4) bak(v1.x, v1.y + 1, v1.z); else if (c < 6) bakFeza(); else { babaBas(v1); bak(v1.x, v1.y, v1.z); } oyna(c > 6.4 ? 'sevin' : c < 3 ? 'bak' : 'dur');
    },
    /* uyku: nefes alır, ara sıra bir gözünü aralayıp kırpar, başını yerleştirir, kuyruğunu oynatır */
    uyu: function (dt, t) { P.y = zem(P.x, P.z); oyna('uyu'); var c = A.t % 11; A.gozH = A.t > 4 && (c > 6.4 && c < 7.3 || c > 7.5 && c < 8.5) ? -0.75 : 0; if (A.t > 2 && (A.ses -= dt) < 0) { A.ses = 3.6; ses('uyku'); } }
  };

  /* ---------- canlandırma ---------- */
  function canlandir(dt, t) {
    var K = G.kemik, n, k, top = 0;
    if (!G.mix) { K.bas.rotation.set(0.1 * sin(t * 4), 0.3 * sin(t * 1.7), 0.12 * sin(t * 2.3)); return; }
    if (KL.ad !== KL.once) { if (!(G.klip[KL.ad].w > 0.05)) G.klip[KL.ad].t = 0; KL.once = KL.ad; KL.s = 0; for (n in G.klip) G.klip[n].w0 = G.klip[n].w; } KL.s = Math.min(1, KL.s + dt / 0.3); var ge = KL.s * KL.s * (3 - 2 * KL.s); for (n in G.klip) { k = G.klip[n]; k.w = kar(k.w0, n === KL.ad ? 1 : 0, ge); top += k.w; } if (top <= 0) { G.klip[KL.ad].w = top = 1; }
    for (n in G.klip) { k = G.klip[n]; if (k.w > 0 && top > 0) { k.a.enabled = true; k.a.setEffectiveWeight(k.w / top); k.t += dt * (n === KL.ad ? KL.hiz : 1); k.a.time = n === 'zipla' ? Math.min(k.t, k.sure - 0.001) : k.t % k.sure; } else if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } } var i; if (HAM) for (i = 0; i < EKK.length; i++) EKK[i].quaternion.copy(HAM[i]); G.mix.update(0); if (!HAM) HAM = EKK.map(function () { return new THREE.Quaternion(); }); for (i = 0; i < EKK.length; i++) HAM[i].copy(EKK[i].quaternion); /* karıştırıcı, değeri değişmeyen kemiği yeniden yazmaz: eklenen bakış birikmesin */
    var hy = 0, hp = 0; if (A.bakG > 0.01) { var dx = A.bx - P.x, dz = A.bz - P.z, u = Math.sqrt(dx * dx + dz * dz) + 0.01; hy = kis(fark(yon, Math.atan2(dx, dz)), -1.25, 1.25) * A.bakG; hp = kis(-Math.atan2(A.by - P.y - 0.4 * BOY * A.bk, u), -A.ust, 0.45) * A.bakG; } A.ust = 0.75; // baş, baktığı yere döner
    A.yaw = yak(A.yaw, hy, 6, dt); A.pit = yak(A.pit, hp, 6, dt); if (K.boyun1 && K.bas) { q0.setFromAxisAngle(EY, A.yaw * 0.42); K.boyun1.quaternion.premultiply(q0); q0.setFromAxisAngle(EX, A.pit * 0.4); K.boyun1.quaternion.multiply(q0); q0.setFromAxisAngle(EY, A.yaw * 0.58); K.bas.quaternion.premultiply(q0); q0.setFromAxisAngle(EX, A.pit * 0.6); K.bas.quaternion.multiply(q0); }
    A.goz = yak(A.goz, A.gozH, 12, dt); var gk = A.goz > 0 ? KAPALI : ACIK, gw = Math.abs(A.goz); if (gw > 0.01 && gk.length === KAPAK.length) for (i = 0; i < KAPAK.length; i++) if (K[KAPAK[i]]) K[KAPAK[i]].quaternion.slerp(gk[i], gw);
    if (A.hal === 'uyu' && K.kuyruk1 && K.kuyruk2) { var uw = yum(1, 3, A.t), kc = A.t % 7, kw = uw * yum(3, 3.5, kc) * (1 - yum(5, 5.8, kc)); q0.setFromAxisAngle(EY, 0.32 * kw * sin(A.t * 5)); K.kuyruk1.quaternion.multiply(q0); K.kuyruk2.quaternion.multiply(q0); q0.setFromAxisAngle(EY, uw * 0.16 * sin(A.t * 0.45)); K.bas.quaternion.premultiply(q0); q0.setFromAxisAngle(EX, uw * 0.05 * sin(A.t * 1.6)); K.bas.quaternion.multiply(q0); }
  }
  var kare = 0, gFr = new THREE.Frustum(), gM = new THREE.Matrix4(), gK = new THREE.Sphere();
  function kadraj(r) { var k = DV.ctx.kamera; gFr.setFromProjectionMatrix(gM.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); gK.radius = r; return gFr.intersectsSphere(gK); }
  function gorunur() { gK.center.copy(P); return kadraj(1.4); }
  DV.modul('yavru', {
    kur: kur,
    guncelle: function (dt, t) {
      if (!G.grup) return; A.t += dt; A.sahT += dt; A.q = 0; A.bakG = 0; A.zip = 0; YAV = /^(tas|kucak|kavus|yerde|sirt)$/.test(A.hal) || A.hal === 'sevin' && !A.son ? 0.028 / BOY * dt : 0; if (YAV) A.bk += kis(A.bkH - A.bk, -YAV, YAV); else A.bk = yak(A.bk, A.bkH, 7, dt); HAL[A.hal](dt, t); A.boy = A.boyH < A.boy ? Math.max(A.boyH, A.boy - dt / 0.75) : Math.min(A.boyH, A.boy + dt / 0.75); canlandir(dt, t);
      G.grup.position.copy(P); G.grup.position.y += A.zip; if (A.q !== qVar) { qVar = A.q; qE.copy(G.grup.quaternion); qS = kare < 8 ? 0 : 1; } if (A.q) qH.copy(q1); else qH.setFromAxisAngle(EY, yon); if (qS > 0) { qS = Math.max(0, qS - dt / 0.4); qH.slerp(qE, qS * qS * (3 - 2 * qS)); } G.grup.quaternion.copy(qH); // sırta konarken ve inerken dönüş yumuşak
      var b = A.boy, o = D.oyuncu; G.grup.scale.setScalar(Math.max(0.001, BOY * A.bk * b * b * (3 - 2 * b))); if (A.hal === 'tas' && A.kork > 0.01) G.grup.scale.y *= 1 - 0.07 * A.kork; if (A.hal === 'uyu') G.grup.scale.y *= 1 + 0.035 * sin(A.t * 1.6) * yum(1, 3, A.t); /* nefes */ var gor = kare < 8 || (b > 0.01 && A.hal !== 'gizli' && Math.abs(-P.z - o.m) < 190); if (gor && !G.grup.visible && A.hal === 'tas') { A.boy = 0.05; G.grup.scale.setScalar(0.01); } /* uzakta büyüyerek gelir */ G.grup.visible = gor; kare++;
      for (var i = 0; i < KY.length; i++) if (cSal[i] > 0.004) { caliYaz(i, t); if (i !== A.yer) cSal[i] = yak(cSal[i], 0, 5, dt); }
      if (IZ) { IZ_U.uIzF.value.set(o.x, o.m, o.z); IZ_U.uIzT.value = t; IZ.visible = kare < 8 || o.m < 660; if (kare < 8) IZ.geometry.setDrawRange(0, Infinity); else { var a = 0, n = IZ_M.length, e; while (a < n && IZ_M[a] < o.m - 36) a += 8; a = Math.max(0, a - 8); e = a; while (e < n && IZ_M[e] < o.m + 36) e += 8; IZ.geometry.setDrawRange(a * 6, (Math.min(e, n) - a) * 6); if (e <= a) IZ.visible = false; } }
      if (CAL) { CAL.visible = kare < 8 || o.m < 445; if (!DV.pc && kare >= 8 && (kare & 7) === 0) caliSec(o.m); else if (!DV.pc && kare >= 8) CAL.visible = CAL.count > 0 && o.m < 445; }
      if (GOV && !DV.pc && kare >= 8) { var km = DV.ctx.kamera.position, gx = km.x - P.x, gz = km.z - P.z; GOV.castShadow = gx * gx + gz * gz < 625; }
      U.x = P.x; U.y = P.y; U.z = P.z;
    }
  });
  DV.yavru = { get nesne() { return G.grup; }, basYeri: function (v) { var b = G.kemik.bas; if (b && G.grup.visible) { b.getWorldPosition(v); v.y += 0.09 * BOY * A.bk; return v; } return v.set(P.x, P.y + 0.45 * BOY * A.bk, P.z); }, KA: KA, A: A, G: G, KL: KL, YERLER: KY };
})();
