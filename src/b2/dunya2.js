/* 2. BÖLÜMÜN BÜYÜK YAPILARI: 4 dev ağaç + güvenli gölge dairesi, asma köprü, parlayan mağara, dev yaprak, bulut halkaları, zirve yuvası, gece çiçekleri, minik sürü.
   Sahibi: yapilar ajanı. Hepsi kodda üretilir (parça araçları: DV.dekor.arac). Yerler DV.yol.ENGEL'den.
   DV.dunya2.yuzey(x,z)  → köprü tahtasının (sallanan) ya da zirve yuvasının dünya yüksekliği, yoksa null. Çöp üretmez.
   DV.dunya2.kopruKay(m) → köprünün o andaki yana kayması (m); durum.kopru = {sal -1..1, guc 0..1}
   DV.dunya2.yaprak      → Group; başlangıcı = sapın tutulan yeri (Feza'nın elleri), +Z ileri, yaprak yukarıda. Uçuşta oyuncu.js yerleştirir; öteki zaman uçurum kenarında bekler (yaprakYer).
   DV.dunya2.halkalar[i] → {no,m,d,x,y,z,r,gecti}; yerleri her kare ENGEL kaydından okunur (oyuncu.js taşır); geçilen halka renk saçıp dağılır, bulutlar renklenir.
   DV.dunya2.delik[i]    → mağara tavanındaki 2 delik {m,x,y (tavan),ust (dış yüzey),z,r}
   DV.dunya2.mantar[i]   → ışık mantarı {no,x,y,z,yan 0..1,renk}; DV.dunya2.icerde 0..1 kamera mağaranın içinde mi */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, yum = DV.yum, kar = DV.kar, yaklas = DV.yaklas, PI = Math.PI, A = DV.dekor.arac;
  var kat = A.kat, kure = A.kure, mat = A.mat, yaprak = A.yaprak, yeni = A.yeniParca;
  var ON = DV.pc ? 400 : 75; // büyük yapılar bu kadar daha erken açılır (kadraj içinde birden belirmesin)
  var kati = function () { }, S, C, uzak = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  var GK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'];
  var KO = Y.engel('kopru')[0], MG = Y.MAGARA, ZY = Y.engel('yuva').filter(function (e) { return !e.eski; })[0];
  var U = { uFz: { value: new THREE.Vector4() }, uDok: DV.dekor.uDok || { value: [] }, uKop: { value: new THREE.Vector4(0, 0, -99, 0) }, uGece: { value: 0 }, uYR: { value: 0 }, uDel: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uMan: { value: [] }, uManR: { value: [] } };
  for (var i0 = 0; i0 < 6; i0++) { U.uMan.value.push(new THREE.Vector4(0, 0, 0, 0)); U.uManR.value.push(new THREE.Color(['#35f0e0', '#ff7ad0', '#ffd84a', '#7dff8a', '#b48aff', '#ff9a4a'][i0])); }
  function yer(m, d) { var x = Y.egri(m) + d; return Y.yukseklik(x, -m); }

  /* ---------- malzeme: köşe rengi + kendinden ışık payı (aIsi) ---------- */
  function mal(ad, o, tepeT, tepe, parcaT, parca, dv) {
    var m = new THREE.MeshStandardMaterial(Object.assign({ name: ad, vertexColors: true, roughness: 0.9, metalness: 0 }, o || {}));
    m.onBeforeCompile = function (sh) {
      for (var k in U) sh.uniforms[k] = U[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aIsi; varying float vIsi; varying vec3 vDun; uniform highp float uZaman;\n' + (tepeT || '')).replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ); vIsi = aIsi;\n' + (tepe || '') + '\n#ifdef USE_INSTANCING\n vDun = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;\n#else\n vDun = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIsi; varying vec3 vDun; uniform highp float uZaman; uniform float uGece;\n' + (parcaT || '')).replace('#include <emissivemap_fragment>', parca || 'totalEmissiveRadiance += diffuseColor.rgb * vIsi * ( 0.12 + 1.1 * uGece );');
    };
    m.customProgramCacheKey = function () { return ad; }; DV.goruntu.hazirla(m, Object.assign({ cizgi: 2, tarama: false }, dv || {})); return m;
  }
  /* torbaya son eklenenlerin ışık payı */
  function isi(T, v) { T.isi = T.isi || []; var n = T.p.length / 3; while (T.isi.length < n) T.isi.push(v); }
  function bitir(T) { isi(T, 0); var g = A.bitir(T); g.setAttribute('aIsi', new THREE.Float32BufferAttribute(T.isi, 1)); return g; }
  function tek(g, m, golge, m0, m1) { var o = new THREE.Mesh(g, m); o.castShadow = !!golge; o.receiveShadow = true; o.matrixAutoUpdate = false; S.add(o); if (m0 !== undefined) uzak.push({ o: o, m0: m0 - ON, m1: m1 + (DV.pc ? 400 : 45) }); return o; }
  function cok(g, m, n, golge, m0, m1) { var o = new THREE.InstancedMesh(g, m, n); o.castShadow = !!golge; o.receiveShadow = true; o.frustumCulled = false; S.add(o); if (m0 !== undefined) uzak.push({ o: o, m0: m0 - ON, m1: m1 + (DV.pc ? 400 : 45) }); return o; }
  /* yalnız iPad: üçgenleri yeniden dizer. sec(t) 0: at (başka bir katının içinde, hiç görünmez), 1: önde kalsın, 2: sona (uzakta çizilmeyecek kırıntı). Öndeki köşe sayısını verir */
  function ucgenDiz(g, son, sec) {
    var L = [[], []], t, k, ad; for (t = 0; t < son; t += 3) { k = sec(t); if (k) L[k - 1].push(t); } var bir = L[0].concat(L[1]), N = g.attributes.position.count - son, n = bir.length * 3;
    for (ad in g.attributes) { var A0 = g.attributes[ad], s = A0.itemSize, E = new Float32Array((n + N) * s); bir.forEach(function (q, i) { E.set(A0.array.subarray(q * s, (q + 3) * s), i * 3 * s); }); E.set(A0.array.subarray(son * s), n * s); g.setAttribute(ad, new THREE.BufferAttribute(E, s)); }
    return { on: L[0].length * 3, hepsi: n };
  }
  function boru(T, P, r, renk, n, k) { kat(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n || P.length * 2, r, k || 6, false), renk); }
  function V(x, y, z) { return new THREE.Vector3(x, y, z); }

  /* ---------- 1. DEV AĞAÇLAR ve güvenli gölge dairesi ---------- */
  var AG = [], AGk = -1, GD, agaclar = Y.engel('devagac');
  function agacKur() {
    var T = yeni(), r = DV.rasgele(61), i, k, a;
    /* gövde: oluklu, dibi geniş kök payandalı */
    var na = 48, kes = [[-0.6, 1.95], [0, 1.72], [0.5, 1.42], [1.3, 1.2], [3, 1.06], [5, 1.0], [7, 1.12], [8.4, 1.45]], pr = [], P = [], I = [];
    for (i = 0; i <= 26; i++) { var hy = -0.6 + 9 * Math.pow(i / 26, 1.25), ks = 0; while (ks < 6 && kes[ks + 1][0] < hy) ks++; pr.push([hy, kar(kes[ks][1], kes[ks + 1][1], yum(kes[ks][0], kes[ks + 1][0], hy))]); }
    function oluk(a, y) { return Math.cos(a * 12); }
    pr.forEach(function (q, j) { for (k = 0; k < na; k++) { a = k / na * PI * 2; var kok = Math.pow(Math.max(0, 1 - Math.max(0, q[0]) / 1.9), 1.6), R = q[1] * (1 + 0.035 * oluk(a, q[0]) + kok * 0.24 * Math.cos((a - 0.3) * 6)) + 0.05 * Math.sin(a * 3 + q[0] * 0.8); P.push(Math.sin(a) * R + 0.25 * Math.sin(q[0] * 0.5), q[0], Math.cos(a) * R); } });
    for (i = 0; i < pr.length - 1; i++) for (k = 0; k < na; k++) { var a0 = i * na + k, a1 = i * na + (k + 1) % na; I.push(a0, a1, a1 + na, a0, a1 + na, a0 + na); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    kat(T, g, function (x, y, z) { var o = oluk(Math.atan2(x - 0.25 * Math.sin(y * 0.5), z), y); return y > 7.2 ? '#8a4a30' : o < -0.2 ? '#a65a35' : '#c4713d'; });
    for (i = 0; i < 26; i++) { a = r() * 6.28; var y0 = 0.7 + r() * 5.5, ra = 1.22 - 0.03 * y0 + (y0 < 1.4 ? 0.12 : 0); kure(T, i % 4 ? '#7a3c24' : '#eba05c', Math.sin(a) * ra + 0.25 * Math.sin(y0 * 0.5), y0, Math.cos(a) * ra, 0.05, 0.35 + r() * 0.5, 0.045, 5, 4, 0, a, 0); }
    /* sevimli kovuk: kalp gibi yuvarlak oyuk, içinde minik gözler */
    kure(T, '#e8a066', 0.35, 2.7, 1.0, 0.5, 0.58, 0.14, 16, 9); kure(T, '#8a4a34', 0.35, 2.7, 1.07, 0.39, 0.47, 0.12, 14, 8);
    kure(T, '#ffd36a', 0.35, 2.58, 1.12, 0.27, 0.28, 0.17, 14, 10); kure(T, '#fff0c4', 0.35, 2.5, 1.22, 0.17, 0.14, 0.1, 10, 7); kat(T, new THREE.ConeGeometry(0.055, 0.12, 6), '#ff8a2a', mat(0.35, 2.55, 1.35, PI / 2, 0, 0, 1)); [-0.35, 0, 0.35].forEach(function (e) { kure(T, '#ff9a3c', 0.35 + e * 0.2, 2.87, 1.1, 0.03, 0.08, 0.03, 5, 4, 0, 0, -e); });
    [-1, 1].forEach(function (s) { kure(T, '#ffffff', 0.35 + s * 0.11, 2.65, 1.25, 0.07, 0.08, 0.04, 8, 6); kure(T, '#1b1420', 0.35 + s * 0.105, 2.645, 1.283, 0.042, 0.055, 0.02, 7, 5); kure(T, '#ff8fa8', 0.35 + s * 0.18, 2.55, 1.24, 0.04, 0.025, 0.03, 6, 4); });
    /* kökler */
    for (i = 0; i < 6; i++) { a = i * 1.047 + 0.3; var bk = (i % 2 ? 0.16 : -0.14), kc = new THREE.CatmullRomCurve3([[0.95, 1.05, 0], [1.5, 0.6, 0.2], [2.15, 0.2, 0.6], [2.85, 0.02, 1.2], [3.5, -0.35, 1.7], [4, -0.9, 2]].map(function (q) { return V(Math.sin(a + bk * q[2]) * q[0], q[1], Math.cos(a + bk * q[2]) * q[0]); })), kg = new THREE.TubeGeometry(kc, 16, 1, 9, false), kp = kg.attributes.position; // uca doğru incelip toprağa giren kök
      for (k = 0; k < kp.count; k++) { var kt = Math.floor(k / 10) / 16, km = kc.getPointAt(kt), kr = kar(0.4, 0.1, Math.pow(kt, 0.8)); kp.setXYZ(k, km.x + (kp.getX(k) - km.x) * kr, km.y + (kp.getY(k) - km.y) * kr * 1.1, km.z + (kp.getZ(k) - km.z) * kr); } kg.computeVertexNormals(); kat(T, kg, function (x, y, z) { return y > 0.22 ? '#c67440' : '#a85a34'; }); }
    isi(T, 0.1); /* kollar ve taç yastıkları */
    var YA = [[0, 11.6, 0, 4.6, 1.5]]; for (i = 0; i < 6; i++) { a = i * 1.047 + 0.2; YA.push([Math.sin(a) * 4.6, 9.3 + (i % 2) * 0.7, Math.cos(a) * 4.6, 3.1 + (i % 3) * 0.25, 1.05]); } for (i = 0; i < 4; i++) { a = i * 1.571 + 0.7; YA.push([Math.sin(a) * 2.7, 10.7, Math.cos(a) * 2.7, 2.9, 1.1]); }
    YA.forEach(function (q, j) {
      if (j && j < 7) boru(T, [V(0.1, 6.4, 0), V(q[0] * 0.35, 7.7, q[2] * 0.35), V(q[0] * 0.85, q[1] - 0.5, q[2] * 0.85)], 0.33, '#a85a34', 6, 6);
      var g2 = new THREE.SphereGeometry(1, 22, 10), p = g2.attributes.position; for (k = 0; k < p.count; k++) { var x = p.getX(k), z = p.getZ(k), t = Math.atan2(x, z), l = 1 + 0.07 * Math.cos(t * 9 + j) * Math.min(1, Math.hypot(x, z) * 1.3); p.setXYZ(k, x * l, p.getY(k) * (p.getY(k) < 0 ? 0.55 : 1), z * l); } g2.computeVertexNormals();
      var tn = [['#8fd63f', '#5fb53a', '#2f8f4e'], ['#a4e04a', '#6cc03c', '#34965a'], ['#7ccb45', '#4fa83c', '#2a8a58']][j % 3];
      kat(T, g2, function (x, y, z) { return y > 0.45 ? tn[0] : y > -0.05 ? tn[1] : tn[2]; }, mat(q[0], q[1], q[2], 0, j, 0, q[3], q[4], q[3]));
      for (k = 0; k < 13; k++) { var b = r() * 6.28, u = Math.sqrt(r()) * 0.86, h = Math.sqrt(1 - u * u) * q[4]; yaprak(T, k % 3 ? tn[1] : '#d2f06a', q[0] + Math.sin(b) * u * q[3], q[1] + h + 0.04, q[2] + Math.cos(b) * u * q[3], 0.2, 0.62, b, -Math.atan2(u * q[4], 1.6) * 1.1); }
      for (k = 0; k < 9; k++) { b = k * 0.7 + j; yaprak(T, k % 2 ? tn[1] : tn[0], q[0] + Math.sin(b) * q[3] * 0.94, q[1] - 0.05, q[2] + Math.cos(b) * q[3] * 0.94, 0.27, 0.8, b, -0.5); }
    });
    isi(T, 0.24); YA.forEach(function (q, j) { if (!j) return; for (k = 0; k < 13; k++) { var b = k * 2.4 + j, u = 0.25 + 0.68 * Math.sqrt(k / 13), h = -0.55 * Math.sqrt(1 - u * u) * q[4]; yaprak(T, ['#4fb84a', '#7ed048', '#3fa656'][k % 3], q[0] + Math.sin(b) * u * q[3], q[1] + h - 0.05, q[2] + Math.cos(b) * u * q[3], 0.3, 0.95, b * 1.7, -0.12); } }); isi(T, 0.34);
    /* sarkan sarmaşıklar ve çiçekler: taç kenarını gösterir (yol üstünde yüksekte kalır) */
    for (i = 0; i < 12; i++) { a = i * 0.5236; var q = 4.2 + (i % 3) * 1.1, ty = 8.9, uz = 1.1 + (i % 4) * 0.45, sx = Math.sin(a) * q, sz = Math.cos(a) * q; boru(T, [V(sx, ty, sz), V(sx + 0.05, ty - uz * 0.5, sz), V(sx, ty - uz, sz)], 0.035, '#2f8a4a', 3, 4);
      for (k = 1; k < 5; k++) kure(T, k % 2 ? '#57c247' : '#9be04a', sx + (k % 2 ? 0.13 : -0.13), ty - uz * k / 5, sz, 0.16, 0.05, 0.08, 6, 4, 0, a, k % 2 ? -0.5 : 0.5); cicekBas(T, sx, ty - uz, sz, GK[i % 7], 0.12); }
    isi(T, 0.3);
    /* iPad'de gölgeye ağacın sade kopyası (sondaki üçgenler) çizilir */
    var asil = T.p.length / 3; kat(T, new THREE.CylinderGeometry(1.05, 1.4, 9, 7, 1, true), '#000000', mat(0, 4.4, 0, 0, 0, 0, 1)); YA.forEach(function (q) { kat(T, new THREE.SphereGeometry(1, 9, 5), '#000000', mat(q[0], q[1], q[2], 0, 0, 0, q[3], q[4], q[3])); }); var tum = T.p.length / 3;
    var M = mal('d2_agac', {}, '', '', '', 'totalEmissiveRadiance += diffuseColor.rgb * vIsi;'), ag = bitir(T);
    if (!DV.pc) { // iPad: taç yastıklarının birbirinin içinde kalan üçgenleri hiç görünmez, çizilmez (0,88: yastığın en ince yerinden de içeride)
      var AP = ag.attributes.position, icte = function (v) { var X = AP.getX(v), Y1 = AP.getY(v), Z = AP.getZ(v); return YA.some(function (q) { var a = (X - q[0]) / q[3], b = (Y1 - q[1]) / (q[4] * (Y1 < q[1] ? 0.55 : 1)), c = (Z - q[2]) / q[3]; return a * a + b * b + c * c < 0.7744; }); };
      var dz = ucgenDiz(ag, asil, function (t) { return icte(t) && icte(t + 1) && icte(t + 2) ? 0 : 1; }); tum += dz.hepsi - asil; asil = dz.hepsi;
    }
    var o = cok(ag, M, agaclar.length, true, 170, DV.pc ? 300 : 345); o.geometry.setDrawRange(0, asil); if (!DV.pc) { o.onBeforeShadow = function () { o.geometry.setDrawRange(asil, tum - asil); }; o.onAfterShadow = function () { o.geometry.setDrawRange(0, asil); }; } AG.o = o;
    agaclar.forEach(function (e) { var y = Y.yukseklik(e.x, e.z); DV.dekor.susEkle({ m: e.m, x: e.x, y: y + 1, z: e.z, h: 4, tur: 'agac', sabit: true, gecis: 0.001, ses: 'dal', vur: function () { if (DV.efekt) DV.efekt.patlat('yaprak', e.x, y + 8, e.z, { n: 16, r: 5 }); } }); });
    agaclar.forEach(function (e) { var y = Y.yukseklik(e.x, e.z), a, i, q; kati('devagac', 'agac', e.x, e.z, 1.5, y - 1, y + 9); for (i = 0; i < 6; i++) { a = i * 1.047 + 0.3 + (e.d < 0 ? 0.55 : -0.75); for (q = 1.8; q < 2.5; q += 0.55) kati('kok', 'kok', e.x + Math.sin(a) * q, e.z + Math.cos(a) * q, 0.3, y - 0.5, y + 1.05 - (q - 1.5) * 0.85); } });
    agaclar.forEach(function (e, i) { AG.push(new THREE.Matrix4()); o.setMatrixAt(i, AG[i].compose(_p.set(e.x, Y.yukseklik(e.x, e.z) - 0.05, e.z), _q.setFromEuler(_e.set(0, e.d < 0 ? 0.55 : -0.75, 0)), _s.set(1, 0.95 + (i % 2) * 0.1, 1))); });
    /* gölge dairesi: araziye oturan tek ağ. aD = kenara uzaklık (0..1), aNo = ağaç */
    var GP = [], GA = [], GI = [], nr = 9, ns = 48;
    agaclar.forEach(function (e, no) { var b0 = GP.length / 3, R = e.golge + 0.45; for (var j = 0; j <= nr; j++) for (k = 0; k <= ns; k++) { var t = k / ns * PI * 2, q = R * j / nr, x = e.x + Math.sin(t) * q, z = e.z + Math.cos(t) * q; GP.push(x, Y.yukseklik(x, z) + 0.05, z); GA.push(q / e.golge, t, no); }
      for (j = 0; j < nr; j++) for (k = 0; k < ns; k++) { var a = b0 + j * (ns + 1) + k, b = a + 1, w = ns + 1; GI.push(a, a + w, b + w, a, b + w, b); } });
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(GP, 3)); gg.setAttribute('aD', new THREE.Float32BufferAttribute(GA, 3)); gg.setIndex(GI); gg.computeBoundingSphere();
    GD = new THREE.Mesh(gg, new THREE.ShaderMaterial({ name: 'd2_golge', fog: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: { value: 0 }, uIc: { value: new THREE.Vector4(0, 0, 0, 0) } }),
      vertexShader: 'attribute vec3 aD; varying vec3 vD; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vD = aD; vW = position; vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `varying vec3 vD; varying vec3 vW; uniform float uT; uniform vec4 uIc;
#include <common>
#include <fog_pars_fragment>
void main(){
	float w = 0.028 * sin( vD.y * 11.0 + vD.z * 2.0 + 0.3 * sin( uT * 0.8 ) ) + 0.016 * sin( vD.y * 23.0 - uT * 0.5 ), r = vD.x + w;
	float ic = vD.z < 0.5 ? uIc.x : vD.z < 1.5 ? uIc.y : vD.z < 2.5 ? uIc.z : uIc.w;
	float dolu = 1.0 - smoothstep( 0.955, 0.965, r ), halka = smoothstep( 0.905, 0.915, r ) * ( 1.0 - smoothstep( 0.985, 0.995, r ) );
	vec2 q = vW.xz * 0.9; float leke = smoothstep( 0.55, 0.7, sin( q.x * 1.7 + sin( q.y * 1.3 + uT * 0.3 ) ) * sin( q.y * 1.9 + sin( q.x * 1.1 - uT * 0.25 ) ) );
	vec3 c = mix( vec3( 0.13, 0.10, 0.44 ), vec3( 0.75, 0.95, 0.35 ), leke * 0.6 ); float a = dolu * mix( 0.43, 0.24, leke );
	vec3 hc = mix( vec3( 1.0, 0.93, 0.5 ), vec3( 0.35, 1.0, 0.55 ), ic ); float h = halka * ( 0.78 + 0.2 * sin( uT * 2.4 ) * ( 1.0 - ic ) + 0.3 * ic );
	c = mix( c, hc, h ); a = max( a, h );
	if ( a < 0.01 ) discard; gl_FragColor = vec4( c, a );
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` })); GD.renderOrder = 2; GD.matrixAutoUpdate = false; S.add(GD); uzak.push({ o: GD, m0: 185 - ON, m1: DV.pc ? 700 : 350 });
  }
  function cicekBas(T, x, y, z, renk, b) { for (var a = 0; a < 5; a++) kure(T, renk, x + Math.cos(a * 1.2566) * b, y + Math.sin(a * 1.2566) * b, z, b * 0.75, b * 0.75, b * 0.35, 5, 3); kure(T, '#fff1a0', x, y, z + b * 0.35, b * 0.5, b * 0.5, b * 0.3, 5, 3); }

  /* ---------- 2. ASMA KÖPRÜ ---------- */
  var KOU = null, K0 = KO.m0 + 1.2, K1 = KO.m1 - 1.2, KY0 = yer(K0, 0) + 0.04, KY1 = yer(K1, 0) + 0.04, SARK = 1.7, KT = { sal: 0, v: 0, guc: 0, r: 0, rt: 0, t: 0 };
  DV.durum.kopru = { sal: 0, guc: 0 };
  function kT(m) { return kis((m - K0) / (K1 - K0), 0, 1); }
  function kY(m) { var t = kT(m); return kar(KY0, KY1, t) - 4 * SARK * t * (1 - t); }
  function kW(m) { return Math.sin(PI * kT(m)); }
  function kDalga(m) { return KT.guc * 0.15 * Math.sin(m * 0.55 - KT.t * 5.5) * kW(m); }
  function kopruKur() {
    var T = yeni(), r = DV.rasgele(88), i, k, s, m, TA = ['#d08a4a', '#c27a3e', '#dd9c58', '#b56c38', '#e2a866'], en = KO.en + 0.12, ufak = [];
    for (m = K0 + 0.1, i = 0; m < K1; m += 0.56, i++) { // tahtalar
      var bx = new THREE.BoxGeometry(en * 2 + r() * 0.28, 0.18, 0.47, 5, 1, 1).translate(0, -0.04, 0), p = bx.attributes.position, eg = (r() - 0.5) * 0.05; for (k = 0; k < p.count; k++) p.setY(k, p.getY(k) + 0.012 * Math.sin(p.getX(k) * 3 + i));
      kat(T, bx, TA[(r() * 5) | 0], mat(Y.egri(m) + (r() - 0.5) * 0.12, kY(m), -m, Math.atan((kY(m + 0.2) - kY(m - 0.2)) / 0.4), eg, 0, 1)); var u0_ = T.p.length / 3; for (k = 0; k < 2; k++) kure(T, '#8a4c28', Y.egri(m) + (r() - 0.5) * 2.4, kY(m) + 0.052, -m + (r() - 0.5) * 0.25, 0.28 + r() * 0.3, 0.008, 0.012, 5, 3); // damar
      [-1, 1].forEach(function (s) { kure(T, '#fff0c8', Y.egri(m) + s * (en - 0.12), kY(m) + 0.06, -m, 0.05, 0.03, 0.05, 5, 3); }); ufak.push([u0_, T.p.length / 3]);
    }
    function ray(m) { return 1.02 + 0.55 * Math.pow(Math.abs(kT(m) - 0.5) * 2, 4) - 0.05 * Math.sin((m - K0) * PI / 2.5) * Math.sin((m - K0) * PI / 2.5); }
    function acik(m) { var q = Math.max(1 - (m - K0 + 0.5) / 3.6, 1 - (K1 + 0.6 - m) / 3.6); q = kis(q, 0, 1); return 0.75 * q * q * (3 - 2 * q); } // köprü başında korkuluk dışa açılır: direk kameranın dibinden geçmez
    [-1, 1].forEach(function (s) {
      var a = [], b = [], c = []; for (m = K0 - 0.6; m <= K1 + 0.7; m += 1.25) { var x = Y.egri(m) + s * (en + 0.06 + acik(m)); a.push(V(x, kY(m) - 0.04, -m)); b.push(V(x + s * 0.12, kY(m) + ray(m), -m)); c.push(V(x + s * 0.07, kY(m) + ray(m) * 0.52, -m)); }
      boru(T, a, 0.075, '#c99a55', 70, 6); boru(T, b, 0.085, '#f0cf8a', 84, 6); boru(T, c, 0.04, '#d9b06a', 60, 5);
      for (m = K0 + 1.2, i = 0; m < K1 - 0.5; m += 2.5, i++) { // dikmeler, çapraz ağ, sarmaşık
        var x0 = Y.egri(m) + s * (en + 0.08 + acik(m)), y0 = kY(m), h = ray(m), x1 = Y.egri(m + 2.5) + s * (en + 0.08 + acik(m + 2.5)), y1 = kY(m + 2.5), h1 = ray(m + 2.5);
        boru(T, [V(x0, y0 - 0.1, -m), V(x0 + s * 0.1, y0 + h + 0.04, -m)], 0.05, '#e6bf78', 2, 5); kure(T, '#f6dca0', x0 + s * 0.1, y0 + h, -m, 0.12, 0.13, 0.12, 7, 5);
        if (m + 2.5 < K1) { boru(T, [V(x0, y0, -m), V(x1 + s * 0.09, y1 + h1, -m - 2.5)], 0.024, '#d9b06a', 2, 4); boru(T, [V(x0 + s * 0.09, y0 + h, -m), V(x1, y1, -m - 2.5)], 0.024, '#d9b06a', 2, 4); }
        for (k = 0; k < 7; k++) { var u = m + k * 0.36, xx = Y.egri(u) + s * (en + 0.17 + acik(u)), yy = kY(u) + ray(u); yaprak(T, ['#57b33c', '#8ed63f', '#2fae7a'][(k + i) % 3], xx, yy + 0.05, -u, 0.13, 0.36, r() * 6.28, r() * 0.8 - 0.5); }
        var sark = 0.35 + r() * 0.5; boru(T, [V(x0 + s * 0.16, y0 + h, -m - 1), V(x0 + s * 0.24, y0 + h - sark * 0.5, -m - 1.03), V(x0 + s * 0.2, y0 + h - sark, -m - 1)], 0.022, '#2f8a4a', 3, 4); cicekBas(T, x0 + s * 0.2, y0 + h - sark, -m - 1, GK[(i * 2 + (s > 0 ? 3 : 0)) % 7], 0.085); if (i % 2) cicekBas(T, x0 + s * 0.1, y0 + h + 0.16, -m + 0.08, GK[(i + 2) % 7], 0.11);
      }
    });
    /* köprü başları: kalın kütük direkler, halat sargısı, yaprak şapka */
    [K0 - 0.5, K1 + 0.6].forEach(function (m, j) { [-1, 1].forEach(function (s) {
      var x = Y.egri(m) + s * (en + 1.07), y = Math.min(yer(m, s * (en + 1.07)), kY(m)) - 0.6; A.torna(T, [[0.34, 0], [0.3, 0.8], [0.26, 2.6], [0.3, 3.0], [0.24, 3.12], [0.02, 3.16]], function (a, b, c) { return b > 2.95 ? '#f2c079' : Math.floor((Math.atan2(a, c) + PI) * 2.3) % 2 ? '#a85a34' : '#bd6c3c'; }, 14, mat(x, y, -m, 0, 0, s * -0.05, 1));
      kati('kopru_direk', 'direk', x, -m, 0.36, y - 0.3, y + 3.1); for (k = 0; k < 4; k++) kat(T, new THREE.TorusGeometry(0.31, 0.055, 5, 14), '#f0cf8a', mat(x - s * 0.03, y + 1.45 + k * 0.1, -m, PI / 2, 0, 0, 1));
      cicekBas(T, x, y + 2.75, -m + 0.32, GK[j * 3 + (s > 0 ? 1 : 0)], 0.17); for (k = 0; k < 7; k++) yaprak(T, k % 2 ? '#57b33c' : '#8ed63f', x, y + 2.95, -m, 0.2, 0.6, k * 0.9, -0.15); boru(T, [V(x, y + 0.4, -m + 0.35), V(x - 0.3, y + 1.1, -m), V(x + 0.05, y + 1.9, -m - 0.32), V(x + 0.3, y + 2.6, -m)], 0.04, '#2f8a4a', 10, 4);
    }); });
    var g = bitir(T), P = g.attributes.position, E = new Float32Array(P.count * 2); for (i = 0; i < P.count; i++) { m = -P.getZ(i); E[i * 2] = Y.egri(m); E[i * 2 + 1] = kY(m); } g.setAttribute('aYer', new THREE.BufferAttribute(E, 2));
    if (!DV.pc) { var uk = 0; KOU = ucgenDiz(g, P.count, function (t) { while (uk < ufak.length - 1 && t >= ufak[uk][1]) uk++; return t >= ufak[uk][0] && t < ufak[uk][1] ? 2 : 1; }); KOU.g = g; } // çivi ve damarlar sonda: köprüye 60 m'den uzakken (bir noktadan küçük) çizilmez
    /* JS'deki yuzey() ile AYNI eğilme */
    var kod = 'float km = -transformed.z, kw = sin( 3.14159265 * clamp( ( km - ' + K0.toFixed(2) + ' ) / ' + (K1 - K0).toFixed(2) + ', 0.0, 1.0 ) ), ka = uKop.x * 0.2 * kw, kf = km - uKop.z; vec2 kd = transformed.xy - aYer; transformed.xy = aYer + vec2( uKop.x * 0.35 * kw + kd.x * cos( ka ) - kd.y * sin( ka ), kd.x * sin( ka ) + kd.y * cos( ka ) + uKop.y * 0.15 * kw * sin( km * 0.55 - uKop.w * 5.5 ) - 0.07 * exp( - kf * kf * 0.5 ) * min( kw * 6.0, 1.0 ) ); if ( km < ' + (K0 + 0.1).toFixed(2) + ' && abs( kd.x ) > ' + (en - 0.3).toFixed(2) + ' || km > ' + (K1 - 0.05).toFixed(2) + ' && abs( kd.x ) > ' + (en - 0.3).toFixed(2) + ' ) transformed.y -= 4.6 * ( 1.0 - smoothstep( 0.6, 1.3, length( vec2( aYer.x + sign( kd.x ) * ' + (en + 0.32).toFixed(2) + ', km < ' + ((K0 + K1) / 2).toFixed(1) + ' ? ' + (0.5 - K0).toFixed(2) + ' : ' + (-K1 - 0.6).toFixed(2) + ' ) - cameraPosition.xz ) ) ); else if ( kd.y > 0.1 ) { vec2 fk = uFz.xz - cameraPosition.xz, fv = transformed.xz - cameraPosition.xz; float fL = max( dot( fk, fk ), 0.01 ), ft = dot( fv, fk ) / fL, ort = max( smoothstep( 1.0, 2.6, length( fv - fk * clamp( ft, 0.0, 1.0 ) ) ), max( smoothstep( 0.8, 0.95, ft ), 1.0 - smoothstep( 0.35, 0.6, abs( fk.x ) / sqrt( fL ) ) ) ); transformed.y = mix( aYer.y - 0.25, transformed.y, min( ort, smoothstep( 0.8, 1.6, length( fv ) ) ) ); }'; // merceğin dibindeki ve yandan bakışta Feza'nın önündeki korkuluk yumuşakça alçalır
    tek(g, mal('d2_kopru', {}, 'attribute vec2 aYer; uniform vec4 uKop; uniform highp vec4 uFz;', kod), true, 225, 352);
  }
  function kopruGuncelle(dt, t) {
    var o = DV.durum.oyuncu, ust = o.m > K0 && o.m < K1; KT.t = t; KT.rt -= dt; var f = KT.rt > 0 ? KT.r : 0;
    KT.v += (f * 9 + 0.35 * Math.sin(t * 1.1) - KT.sal * 7.5 - KT.v * 1.15) * dt; KT.sal = kis(KT.sal + KT.v * dt, -1, 1); if (Math.abs(KT.sal) >= 1) KT.v *= 0.5;
    KT.guc = yaklas(KT.guc, kis(Math.abs(KT.sal) * 0.9 + Math.abs(KT.v) * 0.25 + (ust ? 0.18 : 0.08), 0, 1), 3, dt); U.uKop.value.set(KT.sal, KT.guc, ust ? o.m : -99, t);
    var k = DV.durum.kopru; k.sal = KT.sal; k.guc = KT.guc;
  }

  /* ---------- 3. PARLAYAN MAĞARA ---------- */
  var delik = [513.5, 535.5].map(function (m) { var x = Y.egri(m); return { m: m, d: 0, x: x, z: -m, y: yer(m, 0) + 7.6, ust: yer(m, 0) + 9.6, r: 1.75 }; }), mantar = [], IS, PAR, HUZ, MN, isGuc = [];
  function mTavan(m, a) { return MG.r * (1 + 0.05 * Math.sin(m * 0.55 + a * 3) + 0.045 * Math.sin(m * 0.23 - a * 5 + 1) + 0.03 * Math.sin(m * 1.1 + a * 7)); }
  function magaraNokta(m, a, v, ek) { var r = mTavan(m, a) + (ek || 0), x = Y.egri(m) + Math.sin(a) * r * 1.0, y = yer(m, 0) + 1.55 + Math.cos(a) * r; return v.set(x, y, -m); }
  function izgara(nu, nv, f, ters) { // f(i/nu, j/nv, v) → yumuşak normalli ağ
    var P = [], I = [], v = V(), i, j; for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { f(i / nu, j / nv, v); P.push(v.x, v.y, v.z); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; if (ters) I.push(a, b, b + 1, a, b + 1, a + 1); else I.push(a, b + 1, b, a, a + 1, b + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function kaya(T, renk, x, y, z, b, by, no) { // yumuşak köşeli, yamru yumru kaya
    var g = new THREE.SphereGeometry(1, 16, 11), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var a = p.getX(i), c = p.getY(i), e = p.getZ(i), k = 1 + 0.13 * Math.sin(a * 3.1 + no) * Math.cos(e * 2.7 - no * 2) + 0.1 * Math.sin(c * 4 + no * 3 + a * 2); k *= 1 - 0.16 * Math.pow(Math.max(Math.abs(a), Math.abs(c), Math.abs(e)), 4); p.setXYZ(i, a * k, c * k, e * k); } g.computeVertexNormals();
    kat(T, g, renk, mat(x, y, z, no, no * 2.3, no * 0.7, b * 1.15, by * 1.15, b * 1.05));
  }
  function magaraKur() {
    var DIP = []; function dip(T, x, y, z, f) { var n0 = T.p.length / 3; f(); DIP.push([n0, T.p.length / 3, x, y, z]); } // Feza değince yatan minikler: köşe aralığı ve kök noktası
    var T = yeni(), D = yeni(), r = DV.rasgele(909), i, k, m, v = V(), AM = 2.02, KRK = ['#7fe8ff', '#ff9ae0', '#b79bff', '#8dffc8', '#ffe58a'];
    delik.forEach(function (e, i) { U.uDel.value[i].set(e.x, e.z, e.r, e.y - 3); });
    /* iç kabuk */
    var ic = izgara(84, 34, function (u, w, v) { magaraNokta(kar(MG.m0 - 1, MG.m1 + 1, u), kar(-AM, AM, w), v); }, true);
    kat(T, ic, '#6a62cc'); isi(T, 0.34);
    /* tavandan sarkan yumuşak damlataşlar, dipte küçük dikitler ve kayalar */
    for (i = 0; i < 74; i++) { m = MG.m0 + 2 + r() * (MG.m1 - MG.m0 - 4); var a = (r() - 0.5) * 2.1; if (delik.some(function (e) { return Math.abs(e.m - m) < 3.4; }) && Math.abs(a) < 0.6) continue; magaraNokta(m, a, v, 0.15); var L = 0.5 + r() * r() * 1.5; kat(T, new THREE.ConeGeometry(0.16 + L * 0.13, L, 8), i % 3 ? '#7d74da' : '#9d94f0', mat(v.x, v.y - L * 0.42, v.z, PI, 0, 0, 1)); } isi(T, 0.36);
    for (i = 0; i < 60; i++) { m = MG.m0 + r() * (MG.m1 - MG.m0); var s = i % 2 ? 1 : -1, d = s * (4.7 + r() * 1.1), b = 0.28 + r() * 0.55; kure(T, ['#6f66cf', '#5d83c9', '#8478dc'][i % 3], Y.egri(m) + d, yer(m, d) + b * 0.25, -m, b * 1.2, b, b * 1.1, 9, 6, r(), r() * 6, 0); if (b > 0.4) kati('magara_kaya', 'kaya', Y.egri(m) + d, -m, b * 1.1, yer(m, d) - 0.3, yer(m, d) + b * 1.2); } isi(T, 0.3);
    /* kristal öbekleri: kendi ışığıyla parlar */
    for (i = 0; i < 26; i++) { m = MG.m0 + 3 + (i + r() * 0.6) * (MG.m1 - MG.m0 - 6) / 26; s = i % 2 ? 1 : -1; var tav = i % 5 === 4, c = KRK[i % 5], x, y, yon; if (tav) { magaraNokta(m, s * 0.75, v, -0.05); x = v.x; y = v.y; } else { d = s * (4.75 + r() * 0.5); x = Y.egri(m) + d; y = yer(m, d) - 0.05; kati('magara_kristal', 'kristal', x, -m, 0.5, y - 0.2, y + 1.3); }
      for (k = 0; k < 5; k++) { b = (k ? 0.45 + r() * 0.35 : 1) * (0.8 + r() * 0.5); yon = (k ? (r() - 0.5) * 1.3 : 0) - (tav ? 0 : s * -0.22); var KM = mat(x + (r() - 0.5) * 0.5, y, -m + (r() - 0.5) * 0.7, (r() - 0.5) * 0.8 + (tav ? PI : 0), r() * 3, yon, 1), g6 = new THREE.CylinderGeometry(0.13, 0.17, b, 6); g6.translate(0, b / 2, 0); kat(T, g6, k % 2 ? c : '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.35).getHexString(), KM); var g7 = new THREE.ConeGeometry(0.13, 0.26, 6); g7.translate(0, b + 0.13, 0); kat(T, g7, c, KM); } } isi(T, 0.75);
    /* minik parlayan mantarcıklar ve yosun */
    for (i = 0; i < 46; i++) { m = MG.m0 + 1 + r() * (MG.m1 - MG.m0 - 2); s = i % 2 ? 1 : -1; d = s * (3.9 + r() * 1.2); b = 0.1 + r() * 0.13; x = Y.egri(m) + d; y = yer(m, d); dip(T, x, y, -m, function () { kat(T, new THREE.CylinderGeometry(b * 0.3, b * 0.42, b * 1.8, 6), '#e9e2ff', mat(x, y + b * 0.8, -m, 0, 0, 0, 1)); kat(T, new THREE.SphereGeometry(b, 9, 4, 0, PI * 2, 0, PI * 0.55), KRK[(i * 3) % 5], mat(x, y + b * 1.6, -m, 0, 0, 0, 1.15, 0.85, 1.15)); }); } isi(T, 0.6);
    /* çimen şeritleri: çakıl, minik mantar, parlayan yosun ve kristal kırığı kümeleri (aynı ağın içinde) */
    for (i = 0; i < 84; i++) {
      m = MG.m0 + 1.5 + (i + r() * 0.8) * (MG.m1 - MG.m0 - 3) / 84; s = i % 2 ? 1 : -1; d = s * (2.75 + r() * 1.55); if (Y.engel('isikmantar').some(function (e) { return Math.abs(e.m - m) < 1.3 && Math.abs(e.d - d) < 1.4; })) continue;
      DV.dekor.susEkle({ m: m, x: Y.egri(m) + d, y: Y.yukseklik(Y.egri(m) + d, -m), z: -m, h: 0.6, tur: i % 4 === 1 || i % 4 === 3 ? 'isik' : 'tas', gecis: 0.001 });
      var kx = Y.egri(m) + d, tr = i % 4, c2 = KRK[(i * 7) % 5]; function zy(dx, dz) { return Y.yukseklik(kx + dx, -m + dz); }
      if (tr === 0) for (k = 0; k < 4; k++) { var ga = k * 1.7 + i, gx = Math.sin(ga) * 0.28 * k * 0.6, gz = Math.cos(ga) * 0.28 * k * 0.6, gb = 0.17 - k * 0.028; kure(T, ['#a9a2f0', '#7f8fe0', '#c4b8ff', '#8f86e6'][(i + k) % 4], kx + gx, zy(gx, gz) + gb * 0.3, -m + gz, gb * 1.25, gb * 0.75, gb, 8, 5, 0, ga, 0); isi(T, 0.4); }
      else if (tr === 1 || tr === 3) for (k = 0; k < 3; k++) { ga = k * 2.2 + i; gx = Math.sin(ga) * 0.2; gz = Math.cos(ga) * 0.2; gb = (0.13 - k * 0.025) * (tr === 1 ? 1.25 : 0.9); y = zy(gx, gz); dip(T, kx + gx, y, -m + gz, function () { kat(T, new THREE.CylinderGeometry(gb * 0.28, gb * 0.4, gb * 2, 5), '#efe8ff', mat(kx + gx, y + gb * 0.9, -m + gz, 0, 0, 0, 1)); isi(T, 0.4); kat(T, new THREE.SphereGeometry(gb, 8, 4, 0, PI * 2, 0, PI * 0.55), k ? c2 : KRK[(i * 7 + 2) % 5], mat(kx + gx, y + gb * 1.75, -m + gz, 0, 0, 0, 1.2, 0.9, 1.2)); isi(T, 0.7); }); }
      else dip(T, kx, zy(0, 0), -m, function () { kure(T, i % 8 < 4 ? '#5ff0c0' : '#7fd0ff', kx, zy(0, 0) + 0.02, -m, 0.34, 0.05, 0.22, 9, 4, 0, i, 0); isi(T, 0.55); for (k = 0; k < 4; k++) { ga = k * 1.6 + i; gx = Math.sin(ga) * 0.17; gz = Math.cos(ga) * 0.12; kat(T, new THREE.ConeGeometry(0.045, 0.2 + 0.05 * (k % 3), 5), c2, mat(kx + gx, zy(gx, gz) + 0.11, -m + gz, 0.35 * Math.cos(ga), 0, -0.35 * Math.sin(ga), 1)); } isi(T, 0.8); });
    }
    var IM = mal('d2_magara', { side: THREE.FrontSide }, 'attribute vec4 aDu; varying float vDu2; uniform highp vec4 uFz;', 'vDu2 = aDu.x; if ( aDu.x < -0.5 ) { vec2 dy = aDu.yw - uFz.xz; float du = length( dy ), dq = smoothstep( 0.8, 0.35, du ), dh = transformed.y - aDu.z; transformed.xz += dy / max( du, 0.05 ) * dq * ( 0.16 + 0.7 * max( dh, 0.0 ) ); transformed.y = aDu.z + dh * ( 1.0 - 0.82 * dq ); }', 'varying float vDu2; uniform vec4 uDel[ 2 ]; uniform vec4 uMan[ 6 ]; uniform vec3 uManR[ 6 ]; uniform highp vec4 uFz; uniform highp vec4 uDok[ 8 ];',
      `for ( int i = 0; i < 2; i ++ ) if ( vDun.y > uDel[ i ].w && length( vDun.xz - uDel[ i ].xy ) < uDel[ i ].z * ( 1.0 + 0.06 * sin( atan( vDun.x - uDel[ i ].x, vDun.z - uDel[ i ].y ) * 7.0 ) ) ) discard;
	if ( vDu2 > 0.5 ) { // elle boyanmış kaya: kıvrımlı katmanlar, ışıklı lekeler, ince mürekkep çatlakları
		vec3 w = vDun; w.y -= -vDun.z * 0.153; float b1 = sin( w.y * 1.15 + sin( w.z * 0.34 ) * 1.6 + sin( w.x * 0.8 + w.z * 0.21 ) ), b2 = sin( w.z * 0.42 + sin( w.y * 0.7 + w.z * 0.13 ) * 2.0 + w.x * 0.3 ), e1 = fwidth( b1 ) * 1.2 + 0.01;
		vec3 k = mix( vec3( 0.098, 0.088, 0.44 ), vec3( 0.19, 0.155, 0.62 ), smoothstep( -0.35 - e1, -0.35 + e1, b1 ) ); k = mix( k, vec3( 0.32, 0.25, 0.80 ), smoothstep( 0.62 - e1, 0.62 + e1, b1 * 0.7 + b2 * 0.5 ) ); k = mix( k, vec3( 0.10, 0.27, 0.62 ), 0.55 * smoothstep( 0.55, 0.62, b2 * 0.8 - b1 * 0.35 ) );
		float c1 = abs( b1 + 0.35 ), c2 = abs( b2 - 0.1 * sin( w.y * 3.0 ) ); float cz = ( 1.0 - smoothstep( 0.0, fwidth( b1 ) * 1.6 + 0.015, c1 ) ) * step( 0.1, sin( w.z * 0.9 + w.x ) ) + ( 1.0 - smoothstep( 0.0, fwidth( b2 ) * 1.6 + 0.015, c2 ) ) * step( 0.25, sin( w.y * 1.4 + w.z * 0.5 ) );
		diffuseColor.rgb = mix( k, vec3( 0.03, 0.02, 0.14 ), 0.8 * min( cz, 1.0 ) * ( 1.0 - smoothstep( 14.0, 34.0, length( vViewPosition ) ) ) );
	}
	vec3 mI = vec3( 0.0 ); for ( int i = 0; i < 6; i ++ ) { float mu = length( vDun - uMan[ i ].xyz ); float mf = max( 0.0, 1.0 - mu / 10.5 ); float yg = uMan[ i ].w * 15.0; vec3 mr = uManR[ i ] * sqrt( uManR[ i ] ); mI += mr * ( mf * mf * 1.5 * min( uMan[ i ].w, 1.0 ) + 0.5 * ( 1.0 - smoothstep( 0.0, 1.4, abs( mu - yg ) ) ) * smoothstep( 0.0, 0.12, uMan[ i ].w ) * ( 1.0 - smoothstep( 0.48, 0.97, uMan[ i ].w ) ) ); }
	float mgn = smoothstep( ${(-MG.m1 - 4).toFixed(1)}, ${(-MG.m1 + 10).toFixed(1)}, vDun.z ) * smoothstep( ${(-MG.m0 + 4).toFixed(1)}, ${(-MG.m0 - 10).toFixed(1)}, vDun.z );
	float dl = dot( diffuseColor.rgb, vec3( 0.35, 0.45, 0.2 ) );
	float fzz = length( vDun.xz - uFz.xz ), fzi = smoothstep( 5.2, 1.6, fzz ); for ( int i = 0; i < 8; i ++ ) fzi = max( fzi, 1.6 * uDok[ i ].w * exp( - uDok[ i ].z * 1.4 ) * smoothstep( 1.1, 0.5, length( vDun.xz - uDok[ i ].xy ) ) ); totalEmissiveRadiance += diffuseColor.rgb * fzi * step( 0.6, vIsi ) * 1.3; // Feza yaklaşınca küçük mantar ve kristaller parlar
	totalEmissiveRadiance += diffuseColor.rgb * vIsi * ( 1.0 + 0.25 * sin( uZaman * 1.3 + vDun.z * 0.7 + vDun.x ) * step( 0.5, vIsi ) ) * mix( 0.5, 1.0, mgn ) + mI * ( 0.10 + 1.9 * dl );`);
    var gi = bitir(T), na = ic.index.count, du = new Float32Array(gi.attributes.position.count * 4); for (i = 0; i < na; i++) du[i * 4] = 1; DIP.forEach(function (q) { for (var j = q[0]; j < q[1]; j++) { du[j * 4] = -1; du[j * 4 + 1] = q[2]; du[j * 4 + 2] = q[3]; du[j * 4 + 3] = q[4]; } }); gi.setAttribute('aDu', new THREE.BufferAttribute(du, 4)); /* 1 = duvar: boya parça gölgelendiricide */
    tek(gi, IM, false, 440, 572).receiveShadow = false;
    /* delik bacaları */
    var BC = yeni(); delik.forEach(function (e) {
      var gb = izgara(5, 44, function (u, w, v) { var a = w * PI * 2, q = e.r * (0.97 + 0.07 * Math.sin(a * 7) + 0.1 * u); v.set(e.x + Math.sin(a) * q, kar(e.y - 0.7, e.ust + 1.1, u), e.z + Math.cos(a) * q); }, true); kat(BC, gb, function (x, y, z) { return Math.floor((Math.atan2(x - e.x, z - e.z) / (PI * 2) + 1) * 11) % 2 ? '#b3a3ee' : '#a192e6'; }); isi(BC, 0.75);
      var gk = new THREE.CircleGeometry(e.r * 1.15, 26); kat(BC, gk, '#9fdcff', mat(e.x, e.ust + 0.9, e.z, PI / 2, 0, 0, 1)); [[-0.5, 0.3, 0.55], [0.05, 0.45, 0.42], [-0.1, 0.05, 0.4], [0.75, -0.55, 0.42], [1.15, -0.4, 0.3]].forEach(function (b) { kat(BC, new THREE.CircleGeometry(b[2], 20), '#ffffff', mat(e.x + b[0], e.ust + 0.86, e.z + b[1], PI / 2, 0, 0, 1)); }); isi(BC, 0.95); // delikten görünen gök
      for (k = 0; k < 14; k++) { var a = k * 0.449; kure(BC, k % 2 ? '#7fcf4a' : '#5fb53a', e.x + Math.sin(a) * (e.r + 0.15), e.ust + 0.75, e.z + Math.cos(a) * (e.r + 0.15), 0.55, 0.3, 0.45, 8, 5, 0, a, 0); }
      for (k = 0; k < 7; k++) { a = k * 0.9 + 0.2; var u = 0.7 + (k % 3) * 0.45, vx = e.x + Math.sin(a) * e.r * 0.9, vz = e.z + Math.cos(a) * e.r * 0.9; boru(BC, [V(vx, e.ust, vz), V(vx, e.y, vz), V(vx + 0.06, e.y - u, vz)], 0.035, '#4fb85a', 5, 4); cicekBas(BC, vx + 0.06, e.y - u, vz, GK[k], 0.1); } isi(BC, 0.5);
    });
    /* dış tepe ve ağız kemerleri arazi.js'te; burada yalnız ağızdan sarkan çiçekli sarmaşıklar ve dipteki yosunlu kayalar */
    [[MG.m0 - 3.1, 1], [MG.m1 + 3, -1]].forEach(function (q) {
      var m = q[0], yn = q[1], KL = []; for (i = 0; i <= 26; i++) { var ak = kar(-1.75, 1.75, i / 26), Rk = MG.r + 0.3 + 0.12 * Math.sin(i * 1.9); KL.push(V(Y.egri(m) + Math.sin(ak) * Rk, yer(m, 0) + 1.6 + Math.cos(ak) * Rk, -m + yn * (0.25 + 0.1 * Math.sin(i * 2.7)))); } boru(D, KL, 0.13, '#4f9e3a', 52, 6); // ağzı çepeçevre saran kalın sarmaşık
      for (i = 0; i < 64; i++) { var pk = KL[(i * 26 / 64) | 0]; yaprak(D, ['#6fd24f', '#4fae4a', '#aee85a'][i % 3], pk.x + (r() - 0.5) * 0.5, pk.y + (r() - 0.5) * 0.4, pk.z + yn * (0.08 + r() * 0.2), 0.2, 0.6, r() * 6.28, r() * 1.6 - 1.1); if (i % 6 === 2) cicekBas(D, pk.x, pk.y + 0.12, pk.z + yn * 0.3, GK[(i * 5) % 7], 0.19); }
      for (i = 0; i < 15; i++) { var a = kar(-1.12, 1.12, i / 14), R = MG.r - 0.05, vx = Y.egri(m) + Math.sin(a) * R, vy = yer(m, 0) + 1.6 + Math.cos(a) * R, L = 0.45 + Math.abs(a) * 1.1 + (i % 3) * 0.35, vz = -m + yn * 0.25; boru(D, [V(vx, vy + 0.4, vz), V(vx + 0.05, vy - L * 0.5, vz), V(vx, vy - L, vz)], 0.04, '#2f8a4a', 4, 4); for (k = 1; k < 5; k++) kure(D, k % 2 ? '#6fd24f' : '#aee85a', vx + (k % 2 ? 0.14 : -0.14), vy - L * k / 5, vz, 0.18, 0.06, 0.08, 6, 4, 0, 0, k % 2 ? -0.5 : 0.5); cicekBas(D, vx, vy - L, vz + yn * 0.03, GK[(i * 2) % 7], 0.15); }
      for (i = 0; i < 6; i++) { var s2 = i % 2 ? 1 : -1, dd = s2 * (5.6 + (i >> 1) * 0.9), b = 1.15 - (i >> 1) * 0.25; kaya(D, ['#a9a8e4', '#bdbcee', '#9a9ad8'][i % 3], Y.egri(m) + dd, yer(m, dd) + b * 0.2, -m + yn * (0.3 + (i >> 1) * 0.6), b, b * 0.8, i + 1); kure(D, i % 2 ? '#8ed63f' : '#5fb53a', Y.egri(m) + dd, yer(m, dd) + b * 0.95, -m + yn * (0.3 + (i >> 1) * 0.6), b * 0.8, 0.25, b * 0.7, 10, 6, 0, i, 0); }
    });
    var DM = mal('d2_tepe', {}, '', '', '', 'totalEmissiveRadiance += diffuseColor.rgb * 0.22;');
    tek(bitir(D), DM, false, 440, 585); tek(bitir(BC), mal('d2_baca', { side: THREE.DoubleSide }, '', '', '', 'totalEmissiveRadiance += diffuseColor.rgb * vIsi;'), false, 470, 566).receiveShadow = false;
    mantarKur(r);
  }
  function mantarKur(r) {
    /* ışık mantarı: büyük gövdeli, tombul şapkalı, yüzü gülen; beyaza boyanır, rengini örnek renginden alır */
    var T = yeni(), i, k; A.torna(T, [[0.42, -0.1], [0.46, 0.08], [0.32, 0.4], [0.27, 0.95], [0.34, 1.25]], '#fff4e4', 14); isi(T, 0.3);
    var SP = [[0.3, 1.2], [0.82, 1.12], [0.98, 1.22], [0.96, 1.42], [0.8, 1.72], [0.52, 1.95], [0.2, 2.06], [0.01, 2.08]]; A.torna(T, SP, '#ffffff', 22); isi(T, 1);
    [[0, 0, 0.2], [0.62, 0.5, 0.16], [0.66, 1.9, 0.13], [0.6, 3.3, 0.17], [0.64, 4.7, 0.14], [0.88, 1.2, 0.1], [0.88, 2.6, 0.09], [0.88, 4.0, 0.1], [0.88, 5.5, 0.09]].forEach(function (b) { var y = b[0] < 0.1 ? 2.08 : b[0] < 0.8 ? 1.88 : 1.6, e = b[0] < 0.1 ? 0 : b[0] < 0.8 ? 0.7 : 1.15; kat(T, new THREE.SphereGeometry(1, 9, 5), '#fffbe8', new THREE.Matrix4().compose(V(Math.sin(b[1]) * b[0], y, Math.cos(b[1]) * b[0]), new THREE.Quaternion().setFromAxisAngle(V(Math.cos(b[1]), 0, -Math.sin(b[1])), e), V(b[2], 0.05, b[2]))); }); isi(T, 1.35);
    [-1, 1].forEach(function (s) { kure(T, '#1b1420', s * 0.115, 0.78, 0.29, 0.045, 0.065, 0.03, 8, 6); kure(T, '#ffffff', s * 0.1, 0.81, 0.32, 0.016, 0.016, 0.01, 5, 3); kure(T, '#ff9ab0', s * 0.2, 0.66, 0.24, 0.05, 0.03, 0.03, 6, 4); }); kat(T, new THREE.TorusGeometry(0.06, 0.014, 4, 9, PI * 0.8), '#7a2440', mat(0, 0.7, 0.3, 0, 0, PI * 1.1, 1)); isi(T, 0.1);
    [[0.55, 0.3, 0.42], [-0.6, 0.15, 0.36], [0.35, -0.5, 0.3]].forEach(function (q) { kat(T, new THREE.CylinderGeometry(0.07, 0.1, q[2] * 1.4, 7), '#fff4e4', mat(q[0], q[2] * 0.65, q[1], 0, 0, 0, 1)); kat(T, new THREE.SphereGeometry(1, 11, 6, 0, PI * 2, 0, PI * 0.55), '#ffffff', mat(q[0], q[2] * 1.25, q[1], 0, 0, 0, q[2] * 0.62, q[2] * 0.55, q[2] * 0.62)); }); isi(T, 1);
    var L = Y.engel('isikmantar'); mantar.push.apply(mantar, L.map(function (e, i) { var c = U.uManR.value[i]; return { no: i, m: e.m, x: e.x, z: e.z, y: Y.yukseklik(e.x, e.z), yan: 0, hedef: 0, sl: 9, renk: c, yon: e.d < 0 ? 0.9 : -0.9 }; }));
    mantar.forEach(function (k) { kati('isikmantar', 'mantar', k.x, k.z, 0.92, k.y - 0.2, k.y + 2); }); var gm = bitir(T); gm.setAttribute('aYan', new THREE.InstancedBufferAttribute(new Float32Array(L.length), 1)); gm.attributes.aYan.setUsage(THREE.DynamicDrawUsage);
    MN = cok(gm, mal('d2_isikmantar', {}, 'attribute float aYan; varying float vYan;', 'vYan = aYan;', 'varying float vYan;', 'float mp = 0.5 + 0.5 * sin( uZaman * 2.2 + vDun.z ); diffuseColor.rgb = mix( mix( diffuseColor.rgb, vec3( 0.75, 0.72, 0.95 ), 0.25 * step( 0.5, vIsi ) ), mix( diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb, 0.5 ), vYan ); totalEmissiveRadiance += diffuseColor.rgb * vIsi * ( 0.28 + 0.16 * mp + 0.75 * vYan );'), L.length, false, 455, 566);
    for (i = 0; i < L.length; i++) MN.setColorAt(i, mantar[i].renk);
    DV.on('isikMantar', function (v) { var k = mantar[v.no]; if (k && !k.hedef) { k.hedef = 1; k.sl = 0; } }); function sil() { mantar.forEach(function (k) { k.hedef = k.yan = 0; k.sl = 9; }); } DV.on('sifirla', sil); DV.on('yeniden', sil);
    /* yumuşak parıltılar (tek çizim): 0 yerde daire, 1 kameraya dönük hale, 2 delikten inen ışık huzmesi */
    var g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    var B = [], RK = [], TU = [], EG = []; mantar.forEach(function (k) { B.push(k.x, k.y + 0.14, k.z, 5.2); RK.push(k.renk.r, k.renk.g, k.renk.b); TU.push(0); B.push(k.x, k.y + 1.6, k.z, 2.6); RK.push(k.renk.r, k.renk.g, k.renk.b); TU.push(1); }); delik.forEach(function (e) { var y = yer(e.m, 0); B.push(e.x, y + 0.14, e.z, 3); RK.push(1, 0.93, 0.72); TU.push(0); B.push(e.x, y, e.z, e.ust - y); RK.push(1, 0.93, 0.72); TU.push(2); });
    isGuc = new THREE.InstancedBufferAttribute(new Float32Array(TU.length).fill(0.5), 1); isGuc.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(RK), 3)); g.setAttribute('aTu', new THREE.InstancedBufferAttribute(new Float32Array(TU), 1)); g.setAttribute('aGu', isGuc); for (i = 0; i < TU.length; i++) { var ez = B[i * 4 + 2], ex_ = B[i * 4], em = -ez; EG.push((Y.yukseklik(ex_ + 1.5, ez) - Y.yukseklik(ex_ - 1.5, ez)) / 3, (yer(em - 2.5, 0) - yer(em + 2.5, 0)) / 5); } g.setAttribute('aEg', new THREE.InstancedBufferAttribute(new Float32Array(EG), 2)); g.instanceCount = TU.length;
    IS = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'd2_isilti', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute vec4 aB; attribute vec3 aR; attribute float aTu; attribute float aGu; attribute vec2 aEg; varying vec2 vQ; varying vec3 vR; varying vec2 vT;\nvoid main(){ vQ = position.xy; vR = aR * aGu; vT = vec2( aTu, aB.z ); vec4 p; if ( aTu < 0.5 ) p = viewMatrix * vec4( aB.xyz + vec3( position.x, dot( aEg, vec2( position.x, -position.y ) ), -position.y ) * aB.w, 1.0 ); else if ( aTu < 1.5 ) { p = viewMatrix * vec4( aB.xyz, 1.0 ); p.xy += position.xy * aB.w; } else { vec3 k = cameraPosition - aB.xyz; vec2 s = normalize( vec2( -k.z, k.x ) ); float u = position.y * 0.5 + 0.5; p = viewMatrix * vec4( aB.xyz + vec3( s.x, 0.0, s.y ) * position.x * mix( 2.6, 1.6, u ) + vec3( 0.0, u * aB.w, 0.0 ), 1.0 ); } gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vQ; varying vec3 vR; varying vec2 vT; uniform float uT;\n#include <common>\nvoid main(){ float a; if ( vT.x < 1.5 ) { a = max( 0.0, 1.0 - length( vQ ) ); a *= a; } else { float k = 1.0 - vQ.x * vQ.x; a = k * k * ( 0.75 + 0.25 * sin( vQ.x * 11.0 + uT * 0.6 ) * sin( vQ.x * 5.0 - uT * 0.4 ) ) * smoothstep( -1.0, 0.1, vQ.y ); } gl_FragColor = vec4( vR * a, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    IS.frustumCulled = false; IS.renderOrder = 6; S.add(IS); uzak.push({ o: IS, m0: 455, m1: 566 });
    /* damla ve parıltı noktaları */
    var n = 230, P = [], Q = []; for (i = 0; i < n; i++) { var m = MG.m0 + r() * (MG.m1 - MG.m0), dam = i < 26, a = (r() - 0.5) * (dam ? 1.4 : 2.6), v = magaraNokta(m, a, V(), -0.3); if (!dam) { v.y = yer(m, 0) + 0.4 + r() * 6; v.x = Y.egri(m) + (r() - 0.5) * 10; if (i >= 170) { var yd = (i % 2 ? 1 : -1) * (2.7 + r() * 1.7); v.x = Y.egri(m) + yd; v.y = yer(m, yd) + 0.25 + r() * 0.5; } } P.push(v.x, v.y, v.z); Q.push(dam ? 1 : 0, r() * 10, dam ? v.y - yer(m, 0) : 0.05 + r() * 0.09); }
    var gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gp.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3));
    PAR = new THREE.Points(gp, new THREE.ShaderMaterial({ name: 'd2_parilti', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uB: { value: 900 }, uPar: { value: 0 } },
      vertexShader: 'attribute vec3 aQ; varying vec3 vC; varying float vS; uniform float uT; uniform float uB; uniform float uPar;\nvoid main(){ vec3 p = position; float b = aQ.z, g; if ( aQ.x > 0.5 ) { float t = fract( uT * 0.22 + aQ.y ) * 4.5; p.y -= min( 4.9 * t * t, aQ.z ); g = step( 4.9 * t * t, aQ.z ); b = 0.12; vC = vec3( 0.55, 0.85, 1.0 ); } else { p += 0.35 * vec3( sin( uT * 0.5 + aQ.y * 7.0 ), sin( uT * 0.7 + aQ.y * 5.0 ), cos( uT * 0.4 + aQ.y * 9.0 ) ); g = pow( 0.5 + 0.5 * sin( uT * 2.0 + aQ.y * 13.0 ), 3.0 ) * ( 0.6 + 0.4 * uPar ); vC = 0.6 + 0.4 * cos( aQ.y * 3.0 + vec3( 0.0, 2.1, 4.2 ) ); } vS = aQ.x; vC *= g; vec4 q = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * q; gl_PointSize = min( uB * b * ( 1.4 + uPar * 0.6 ) / -q.z, 60.0 ); }',
      fragmentShader: 'varying vec3 vC; varying float vS;\n#include <common>\nvoid main(){ vec2 q = abs( gl_PointCoord * 2.0 - 1.0 ); float a = vS > 0.5 ? smoothstep( 1.0, 0.2, length( q * vec2( 2.2, 1.0 ) ) ) : max( 0.0, 1.0 - ( q.x + q.y ) - 4.0 * q.x * q.y ) * 1.6 + 0.4 * max( 0.0, 1.0 - length( q ) ); gl_FragColor = vec4( vC * a, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    PAR.frustumCulled = false; PAR.renderOrder = 6; S.add(PAR); uzak.push({ o: PAR, m0: 470, m1: 566 });
  }
  function magaraGuncelle(dt, t, km) {
    var i, k, top = 0; D2.icerde = kis(Math.min(km - MG.m0 + 1, MG.m1 - 4 - km) / 3, 0, 1); if (!MN || !MN.visible) return;
    for (i = 0; i < mantar.length; i++) {
      k = mantar[i]; k.sl += dt; k.yan = k.hedef ? Math.min(1, k.yan + dt * 0.8) : 0; top += k.yan; var f = k.sl < 2.5 ? Math.exp(-k.sl * 2.4) * Math.cos(k.sl * 15) : 0, ne = 1 + 0.025 * Math.sin(t * 2.2 + i * 2), kc = 0.95 * Math.max(0.001, A.uzakca(k.x, k.z, 1.1, 2.1)); // merceğin dibindeki mantar küçülür, Feza'yı örtmez
      MN.setMatrixAt(i, _m.compose(_p.set(k.x, k.y, k.z), _q.setFromEuler(_e.set(0, k.yon, 0.05 * Math.sin(t * 1.4 + i))), _s.set(kc * (1 + 0.28 * f), kc * ne * (1 - 0.38 * f), kc * (1 + 0.28 * f)))); MN.geometry.attributes.aYan.setX(i, k.yan);
      U.uMan.value[i].set(k.x, k.y + 1.6, k.z, k.yan); var pa = k.sl < 1.2 ? 0.5 * (1 - k.sl / 1.2) : 0; isGuc.setX(i * 2, 0.07 + 0.03 * Math.sin(t * 2.2 + i) + (0.4 + pa) * k.yan); isGuc.setX(i * 2 + 1, (0.05 + (0.24 + pa) * k.yan) * kc);
    }
    for (i = 0; i < 2; i++) { isGuc.setX(12 + i * 2, 0.05); isGuc.setX(13 + i * 2, 0.085); }
    MN.instanceMatrix.needsUpdate = MN.geometry.attributes.aYan.needsUpdate = isGuc.needsUpdate = true; IS.material.uniforms.uT.value = t; var u = PAR.material.uniforms; u.uT.value = t; u.uB.value = C.cizici.domElement.height; u.uPar.value = top / 6;
  }

  /* ---------- 4. DEV YAPRAK ---------- */
  var YP = new THREE.Group(), YK = null; YP.name = 'dev_yaprak';
  function yaprakKur() {
    var T = yeni(), EN = 1.75, BO = 2.5, i, k; function en(u) { return EN * Math.pow(Math.sin(PI * Math.pow(kis(u, 0, 1), 0.8)), 0.72) + 0.01; } // u: 0 arka (sap), 1 ön uç
    function ust(u, w, v) { var s = w * 2 - 1, dis = 1 + 0.045 * Math.sin(u * 34) * Math.abs(s); return v.set(s * en(u) * dis, 1.35 + 0.62 * Math.sin(u * PI * 0.86) - 0.52 * s * s * en(u) / EN + 0.03 * Math.cos(s * 4 + u * 26), (u - 0.5) * BO * 2 * 0.98); }
    [false, true].forEach(function (t) { kat(T, izgara(22, 14, function (u, w, v) { ust(u, w, v); if (t) v.y -= 0.03; }, t), function (x, y, z) { var u = z / (BO * 1.96) + 0.5, s = Math.abs(x) / en(u), b = Math.floor((u * 9 - s * 1.5) + 20) % 2; return s > 0.88 ? '#2f9a4a' : b ? (t ? '#7ccf58' : '#6cc93e') : (t ? '#97de6c' : '#8fde4c'); }); });
    var dm = []; for (i = 0; i <= 10; i++) { ust(0.03 + i / 10 * 0.94, 0.5, _p); dm.push(V(_p.x, _p.y - 0.01, _p.z)); } boru(T, dm, 0.055, '#e3f59a', 20, 6);
    for (i = 1; i < 8; i++) [-1, 1].forEach(function (s) { var a = [], u = 0.08 + i * 0.105; for (k = 0; k < 4; k++) { ust(u + k * 0.045, 0.5 + s * k * 0.145, _p); a.push(V(_p.x, _p.y, _p.z)); } boru(T, a, 0.024, '#d2ef80', 5, 4); });
    /* sap: arkadan öne kıvrılıp tutamak halkası olur (başlangıç noktası = eller) */
    var q0 = ust(0.42, 0.5, V()); boru(T, [V(0, q0.y, q0.z), V(0, 0.95, -0.12), V(0, 0.45, 0.02), V(0, 0.05, 0)], 0.06, '#5fb53a', 12, 7); boru(T, [V(-0.42, 0.06, 0.02), V(-0.2, -0.01, 0), V(0, 0.02, 0), V(0.2, -0.01, 0), V(0.42, 0.06, 0.02)], 0.052, '#4a9e36', 12, 7); [-1, 1].forEach(function (s) { boru(T, [V(s * 0.42, 0.06, 0.02), V(s * 0.38, 0.6, 0), V(s * 0.12, 1.3, -0.05), V(0, q0.y, q0.z)], 0.028, '#5fb53a', 8, 5); kure(T, '#8ed63f', s * 0.45, 0.07, 0.02, 0.08, 0.07, 0.07, 7, 5); });
    [[0.5, 0.78], [-0.62, 0.5], [0.3, 0.3]].forEach(function (q, j) { ust(q[1], 0.5 + q[0] * 0.4, _p); cicekBas(T, _p.x, _p.y + 0.08, _p.z, GK[[0, 2, 6][j]], 0.1); });
    var g = bitir(T), o = new THREE.Mesh(g, mal('d2_yaprak', {}, 'uniform float uYR;', 'float yk = smoothstep( 0.7, 1.6, transformed.y ), ys = abs( transformed.x ); transformed.y += yk * ( sin( uZaman * 7.0 + transformed.z * 2.2 ) * 0.035 + sin( uZaman * 11.0 - ys * 5.0 + transformed.z ) * 0.03 * ys ) * ( 0.35 + uYR ) + yk * ys * ys * uYR * 0.05; transformed.x += yk * sin( uZaman * 5.0 + transformed.z * 1.5 ) * 0.02;', '', 'totalEmissiveRadiance += diffuseColor.rgb * 0.10;')); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; YP.add(o); S.add(YP);
    /* bekleme yeri: uçurumun kenarında bir kökün üstünde */
    var m = Y.UCURUM.m - 3.2, d = 2.25; YK = { m: m, d: d, x: Y.egri(m) + d, z: -m, y: yer(m, d) + 1.15, yon: Y.yon(m) };
    var K = yeni(), y = yer(m, d) - 0.15; A.torna(K, [[0.56, 0], [0.47, 0.25], [0.30, 0.52], [0.18, 0.76], [0.02, 0.88]], '#7fcf4a', DV.pc ? 32 : 18, mat(YK.x, y, YK.z, 0, 0, 0, 1)); boru(K, [V(YK.x, y + 0.7, YK.z), V(YK.x, YK.y - 0.05, YK.z)], 0.07, '#4a9e36', 2, 6); for (i = 0; i < 8; i++) yaprak(K, i % 2 ? '#57b33c' : '#8ed63f', YK.x, y + 0.32, YK.z, 0.21, 0.72, i * 0.785, 0.25); for (i = 0; i < 6; i++) { var cx = YK.x + Math.sin(i * 1.05 + 0.4) * 0.84, cz = YK.z + Math.cos(i * 1.05 + 0.4) * 0.84, cy = Y.yukseklik(cx, cz); boru(K, [V(cx, cy - 0.05, cz), V(cx + 0.03, cy + 0.2, cz), V(cx, cy + 0.38, cz - 0.02)], 0.022, '#4a9e36', 4, 5); cicekBas(K, cx, cy + 0.4, cz, GK[i], 0.11); } isi(K, 0.2);
    kati('yaprak_kok', 'kok', YK.x, YK.z, 0.72, y, y + 0.9); tek(bitir(K), mal('d2_kok'), false, 520, 582); D2.yaprakYer = YK;
  }
  function yaprakGuncelle(dt, t) {
    var d = DV.durum, o = d.oyuncu, uc = d.mod === 'ucus' && (o.hal === 'suzul' || !!d.ucus && o.m > Y.UCURUM.m - 1); U.uYR.value = yaklas(U.uYR.value, uc ? 1 : 0.25, 3, dt);
    if (uc) { YP.visible = true; YK.uc = t; return; }
    if (o.m < Y.UCURUM.m + 2) { YP.visible = o.m > 440; YP.position.set(YK.x, YK.y + 0.04 * Math.sin(t * 1.8), YK.z); YP.rotation.set(0.05 * Math.sin(t * 1.3), YK.yon, 0.06 * Math.sin(t * 1.1)); YP.scale.setScalar(1); }
    else if (YP.visible && YK.uc !== undefined) { var s = t - YK.uc; if (s > 6) YP.visible = false; else { YP.position.y += dt * (0.9 + s * 0.8); YP.position.z -= dt * 1.5; YP.rotation.y += dt * 0.7; YP.scale.setScalar(kis((6 - s) / 1.5, 0.01, 1)); } } // iniş: yaprak el sallar gibi uçup gider
    else YP.visible = false;
  }

  /* ---------- 5. BULUT HALKALARI ---------- */
  var HYUK = 1.35 /* halkanın ortası: asılı Feza + tepedeki yaprağın orta noktası */, HL = [], HI, SURU, suru = [], BU;
  /* bulut halkası: farklı boyda, yarı yarıya iç içe geçen yassı loblar; normaller halkanın gövdesine doğru yumuşatılır ki tek bulut gibi gölgelensin */
  function pufGeo(R, r) {
    var T = yeni(), i, a, BY = [1.38, 0.74, 0.98, 1.2, 0.66, 1.42, 0.8, 0.7, 1.28, 0.9, 0.64]; a = 0;
    var N = 27, TM = []; for (i = 0; i < N; i++) { var k = BY[i % 11] * (0.92 + r() * 0.16) * 0.84, q = R + (i % 3 - 1) * 0.10 + (k - 0.75) * 0.75; a = i / N * PI * 2 + (r() - 0.5) * 0.05; kat(T, new THREE.IcosahedronGeometry(1, DV.pc ? 4 : 3), '#ffffff', TM[i] = mat(Math.sin(a) * q, Math.cos(a) * q, (r() - 0.5) * 0.12, 0, 0, -a, k * 1.12, k * 0.92, k * 0.62).clone()); }
    /* komşu bulutun içinde kalan, hiç görünmeyen üçgenler atılır */
    var TI = TM.map(function (m) { return m.clone().invert(); }), boy = T.p.length / N / 9 | 0, yaz = 0, w = V(0, 0, 0);
    for (i = 0; i < T.p.length / 9; i++) { var ki = i / boy | 0, gz = false; for (var j = 1; j < 3 && !gz; j++) [-j, j].forEach(function (f) { if (gz) return; for (var c = 0; c < 3; c++) { var u = i * 9 + c * 3; if (w.set(T.p[u], T.p[u + 1], T.p[u + 2]).applyMatrix4(TI[(ki + f + N) % N]).length() > 0.93) return; } gz = true; }); if (gz) continue; for (j = 0; j < 9; j++) { T.p[yaz + j] = T.p[i * 9 + j]; T.n[yaz + j] = T.n[i * 9 + j]; T.c[yaz + j] = T.c[i * 9 + j]; } yaz += 9; }
    T.p.length = T.n.length = T.c.length = yaz;
    for (i = 0; i < T.p.length; i += 3) { var x = T.p[i], y = T.p[i + 1], z = T.p[i + 2], L = Math.hypot(x, y) || 1, n = V(x - x / L * R, y - y / L * R, z * 1.3).normalize().multiplyScalar(3.2).add(V(T.n[i], T.n[i + 1], T.n[i + 2])).normalize(); T.n[i] = n.x; T.n[i + 1] = n.y; T.n[i + 2] = n.z; }
    isi(T, 1); return T;
  }
  function halkaKur() {
    var r = DV.rasgele(17); HL = Y.engel('halka').map(function (e, i) { return { no: i, e: e, m: e.m, d: e.d, d0: e.d, h0: e.h, x: e.x, y: e.h, z: e.z, r: e.r, gecti: false, sl: 9, yon: Y.yon(e.m) }; }); D2.halkalar = HL;
    var g = bitir(pufGeo(4.95, r)); g.setAttribute('aHal', new THREE.InstancedBufferAttribute(new Float32Array(HL.length * 3), 3));
    HI = cok(g, mal('d2_halka', {}, 'attribute vec3 aHal; varying vec3 vHal; varying vec3 vYer; varying float vAlt;', 'vHal = aHal; vAlt = normal.y; vYer = position; { float ha = atan( position.x, position.y ); vec2 hn = normalize( position.xy ); transformed.xy += hn * 0.12 * sin( ha * 3.0 + uZaman * 1.6 ); if ( aHal.z > 0.995 ) transformed = vec3( 0.0 ); }', 'varying vec3 vHal; varying vec3 vYer; varying float vAlt;',
      `float ha = atan( vYer.x, vYer.y ) / 6.2832 + 0.5; vec3 gk = clamp( abs( fract( ha + uZaman * 0.12 + vec3( 0.0, 0.667, 0.333 ) ) * 6.0 - 3.0 ) - 1.0, 0.0, 1.0 ); gk = mix( vec3( 1.0 ), gk, 0.72 );
	vec3 hr = diffuseColor.rgb; diffuseColor.rgb = mix( mix( vec3( 1.0 ), hr, ( 0.38 + vHal.y * ( 0.42 + 0.12 * sin( uZaman * 4.0 ) ) ) * ( 0.14 + 0.62 * smoothstep( 0.12, 0.02, vAlt ) + 0.4 * smoothstep( -0.52, -0.62, vAlt ) ) ), gk, vHal.x ); totalEmissiveRadiance += diffuseColor.rgb * ( 0.2 + vHal.y * ( 0.30 + 0.2 * sin( uZaman * 4.0 ) ) + vHal.x * 0.5 );`, { cizgi: 1 }), HL.length, false, 560, 792);
    HI.receiveShadow = false; HL.forEach(function (h, i) { h.renk = new THREE.Color(GK[i]); HI.setColorAt(i, h.renk); });
    
    /* kanyonda ve süzülüşte dolaşan pofuduk bulutlar (tek çizim) */
    var T = yeni(), i; [[0, 0, 0, 1.6], [1.5, -0.15, 0.2, 1.15], [-1.5, -0.2, 0.1, 1.2], [0.7, 0.6, -0.1, 1.05], [-0.7, 0.45, 0.2, 0.95], [2.5, -0.35, 0, 0.7], [-2.4, -0.4, 0.1, 0.75]].forEach(function (q) { kat(T, new THREE.SphereGeometry(1, DV.pc ? 26 : 12, DV.pc ? 18 : 8), '#ffffff', mat(q[0], q[1], q[2], 0, 0, 0, q[3], q[3] * 0.8, q[3])); }); isi(T, 0.35);
    BU = [[304, 7, -9, 1.5], [312, -8, -12, 2], [321, 6, -14, 2.2], [330, -7, -10, 1.7], [337, 8, -12, 1.8], [316, -15, -7, 1.6], [327, 16, -8, 1.8], [634, -16, 4, 1.8], [650, 19, 6, 2.2], [666, -17, 3, 2], [682, 14, -5, 1.6], [698, -15, 5, 2.1], [718, 17, 4, 1.9], [738, -14, 6, 1.7]].map(function (q, i) { var kn = q[0] < 400; return { m: q[0], d: q[1], y: (kn ? 58 : Y.ucus(q[0])) + q[2], b: q[3], f: i * 1.7, c: new THREE.Color(1, 1, 1) }; });
    BU.o = cok(bitir(T), mal('d2_bulut', { roughness: 1 }, 'varying float vAlt;', 'vAlt = normal.y;', 'varying float vAlt;', 'diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.78, 0.76, 1.0 ), smoothstep( -0.22, -0.30, vAlt ) ); totalEmissiveRadiance += diffuseColor.rgb * vIsi;', { cizgi: 1 }), BU.length, false, 240, 768); BU.forEach(function (h, i) { BU.o.setColorAt(i, h.c); });
  }
  function halkaGuncelle(dt, t, km) {
    var o = DV.durum.oyuncu, uc = DV.durum.mod === 'ucus', i, h, sira = -1; for (i = 0; i < HL.length; i++) if (!HL[i].gecti && HL[i].m > o.m - 0.5) { sira = i; break; } D2.siradaki = sira;
    if (HI.visible) { var AH = HI.geometry.attributes.aHal, hn = 0; // dağılan halka çizilmez
      for (i = 0; i < HL.length; i++) {
        h = HL[i]; h.sl += dt; var u = h.m - o.m;
        /* yeri oyuncu.js yönetir (kaçan halkayı çocuğa yaklaştırır); geçince gökkuşağı renginde parlar, açılıp dağılır */
        if (h.e.gecti && !h.gecti) { h.gecti = true; h.sl = 0; } else if (!h.e.gecti) h.gecti = false; h.x = h.e.x; h.z = h.e.z; h.y = h.e.h; h.d = h.x - Y.egri(h.m); var pat = h.gecti ? yum(0, 0.3, h.sl) : 0, si = h.si = yaklas(h.si || 0, i === sira ? 1 : 0, 6, dt), b = h.gecti ? 1 + 9 * Math.pow(Math.min(h.sl / 0.64, 1), 1.7) /* büyüyüp kadrajın dışına çıkar */ : 1 + si * (0.03 * Math.sin(t * 4) + 0.16 * yum(8, 1.5, u));
        if (h.gecti && h.sl > 0.64) continue; HI.setColorAt(hn, h.renk);
        HI.setMatrixAt(hn, _m.compose(_p.set(h.x, h.y + HYUK + 0.15 * Math.sin(t * 0.9 + i), h.z), _q.setFromEuler(_e.set(0, h.yon, t * 0.15 + i)), _s.setScalar(b))); AH.setXYZ(hn++, pat, si, h.gecti ? yum(0.16, 0.62, h.sl) : 0);
      } HI.count = hn; HI.instanceMatrix.needsUpdate = HI.instanceColor.needsUpdate = AH.needsUpdate = true; }
    if (BU.o.visible) { var gs = 0, inis = Math.max(0.001, 1 - yum(770, 782, DV.durum.oyuncu.m)); /* iniş biterken süzülüş bulutları küçülerek kaybolur: geri bakınca uçuruma yapışık durmasın */ for (i = 0; i < HL.length; i++) if (HL[i].gecti) gs++;
      if (gs !== BU.gs) { BU.gs = gs; BU.hedef = BU.map(function (h, i) { return new THREE.Color(gs && h.m > 400 && i % 7 < gs ? ['#ffc2cc', '#ffd9b0', '#fff2a8', '#c4f2c4', '#b8f0ee', '#c0d6ff', '#e0c8ff'][i % 7] : '#ffffff'); }); }
      for (i = 0; i < BU.length; i++) { h = BU[i]; h.c.lerp(BU.hedef[i], Math.min(1, dt * 1.5)); BU.o.setColorAt(i, h.c); } BU.o.instanceColor.needsUpdate = true; for (i = 0; i < BU.length; i++) { h = BU[i]; BU.o.setMatrixAt(i, _m.compose(_p.set(Y.egri(h.m) + h.d + Math.sin(t * 0.12 + h.f) * 2.2, h.y + Math.sin(t * 0.3 + h.f) * 0.4, -h.m), _q.setFromEuler(_e.set(0, Math.sin(h.f) * 0.5, 0)), _s.setScalar(h.b * (h.m > 400 ? inis : 1)))); } BU.o.instanceMatrix.needsUpdate = true; }
  }

  /* ---------- 6. MİNİK SÜRÜ: V düzeninde uçan renkli minik uçanlar ---------- */
  function suruKur() {
    var T = yeni(); kure(T, '#ffffff', 0, 0, 0, 0.16, 0.15, 0.34, 10, 7); kure(T, '#ffffff', 0, 0.1, 0.38, 0.13, 0.13, 0.17, 10, 7); kat(T, new THREE.ConeGeometry(0.06, 0.36, 7), '#ffd36a', mat(0, 0.07, 0.68, PI / 2, 0, 0, 1)); kat(T, new THREE.ConeGeometry(0.06, 0.34, 6), '#ffe9b0', mat(0, 0.23, 0.18, -PI / 2 + 0.5, 0, 0, 1)); [-1, 1].forEach(function (s) { kure(T, '#ffffff', s * 0.09, 0.15, 0.46, 0.05, 0.055, 0.05, 7, 5); kure(T, '#1b1420', s * 0.115, 0.15, 0.485, 0.028, 0.036, 0.03, 6, 4); });
    [1, -1].forEach(function (s) { for (var y = 0; y < 2; y++) { var g = new THREE.BufferGeometry(), P = [0.1, 0.03, 0.2, 0.62, 0.05, 0.26, 1.25, 0.03, -0.12, 0.7, 0.02, -0.2, 0.12, 0.02, -0.26].map(function (v, i) { return i % 3 ? v : v * s; }), I = [0, 1, 3, 1, 2, 3, 0, 3, 4]; if ((s > 0) === !y) I = I.map(function (v, k) { return I[k - k % 3 + [0, 2, 1][k % 3]]; }); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); kat(T, g, '#f2ecff'); } }); isi(T, 0.25);
    for (var i = 0; i < 9; i++) suru.push({ s: i % 2 ? 1 : -1, k: (i + 1) >> 1, f: i * 1.3 });
    SURU = cok(bitir(T), mal('d2_suru', {}, '', '#ifdef USE_INSTANCING\n { float kx = max( abs( position.x ) - 0.1, 0.0 ); transformed.y += kx * 0.75 * sin( uZaman * 7.5 + instanceMatrix[3].x * 1.3 - kx * 1.2 ); }\n#endif', '', 'totalEmissiveRadiance += diffuseColor.rgb * vIsi;'), suru.length, false); for (i = 0; i < suru.length; i++) SURU.setColorAt(i, _c.set(['#ff8fa8', '#ffb45e', '#ffe57a', '#8fe39a', '#7fe0e0', '#8fb8ff', '#c79bff', '#ff9ad0', '#ffd36a'][i]));
  }
  var sGor = 1, sUc = false, sGec = 1; // sUc: hangi yolda uçuyor; yol değişince önce küçülür, yeni yerde büyür
  // sürü yumuşakça küçülüp büyüyerek girer çıkar
  function suruGuncelle(dt, t, km) {
    var o = DV.durum.oyuncu, ic = D2.icerde > 0.5 || (km > 215 && km < 290); sGor = yaklas(sGor, ic ? 0 : 1, 1.4, dt); SURU.visible = sGor > 0.02; if (!SURU.visible) return;
    /* yolun ilerisinde, gökte geniş yaylar çizer; süzülürken yanımıza iner */
    var ucI = DV.durum.mod === 'ucus'; sGec = kis(sGec + (ucI === sUc ? 1 : -1) * dt / 0.7, 0, 1); if (sGec === 0) sUc = ucI; var uc = sUc, b = (t * 0.045) % 1, mm = o.m + (uc ? 22 + 8 * Math.sin(t * 0.3) : 60), yan = uc ? 11 * Math.sin(t * 0.21) : -45 + 90 * b, yy = uc ? o.y + 4 + 2 * Math.sin(t * 0.37) : o.y + 19, yon = uc ? Y.yon(mm) - 0.5 * Math.cos(t * 0.21) : PI / 2 + 0.25;
    for (var i = 0; i < suru.length; i++) { var e = suru[i], ge = -e.k * 1.7, sa = e.s * e.k * 1.6 * (e.k ? 1 : 0), cx = Math.sin(yon), cz = Math.cos(yon), x = Y.egri(mm) + yan + cx * ge + cz * sa, z = -mm + cz * ge - cx * sa; SURU.setMatrixAt(i, _m.compose(_p.set(x, yy + 0.35 * Math.sin(t * 1.7 + e.f), z), _q.setFromEuler(_e.set(0, yon, 0.12 * Math.sin(t + e.f))), _s.setScalar(Math.max(0.001, sGor * sGec * sGec * (3 - 2 * sGec)) * (uc ? 0.8 : 1.15) * (uc ? 1 : kis(Math.min(b, 1 - b) * 12, 0.001, 1))))); } SURU.instanceMatrix.needsUpdate = true;
  }

  /* ---------- 7. ZİRVE YUVASI ve gece çiçekleri ---------- */
  function yuvaKesit(q, a) { // 1. bölümünkinden geniş ve alçak ön eşik: anne başını, Feza elini rahatça uzatır
    var k = 1.15 - 0.83 * (1 - yum(0.62, 1.25, Math.abs(a))); return q < 4.15 ? 0.24 + (k - 0.24) * yum(2.5, 4.15, q) : k * (1 - yum(4.15, 5.7, q));
  }
  /* yola bakan alçak eşikte dalların gerçek üstü (12 cm'lik tablo, ayak payıyla): Feza inerken dalın içine değil üstüne basar */
  var EA = 0.12, EX = 72, EZ = 32, ES = null;
  function esikKur(g) {
    var p = g.attributes.position.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.length / 3, H = new Float32Array(EX * EZ).fill(-9), i, j, k, a, b, c;
    for (i = 0; i < n; i += 3) {
      a = (ix ? ix[i] : i) * 3; b = (ix ? ix[i + 1] : i + 1) * 3; c = (ix ? ix[i + 2] : i + 2) * 3; if (p[a + 2] < 2.2 || Math.abs(p[a]) > 4.4 || p[a + 1] > 1.1) continue;
      var x0 = p[a], z0 = p[a + 2], x1 = p[b] - x0, z1 = p[b + 2] - z0, x2 = p[c] - x0, z2 = p[c + 2] - z0, D = x1 * z2 - x2 * z1; if (Math.abs(D) < 1e-9) continue;
      var i0 = Math.max(0, Math.ceil((x0 + Math.min(0, x1, x2)) / EA + EX / 2)), i1 = Math.min(EX - 1, Math.floor((x0 + Math.max(0, x1, x2)) / EA + EX / 2)), j0 = Math.max(0, Math.ceil((z0 + Math.min(0, z1, z2) - 2.4) / EA)), j1 = Math.min(EZ - 1, Math.floor((z0 + Math.max(0, z1, z2) - 2.4) / EA));
      for (j = j0; j <= j1; j++) for (k = i0; k <= i1; k++) { var x = (k - EX / 2) * EA - x0, z = j * EA + 2.4 - z0, u = (x * z2 - x2 * z) / D, v = (x1 * z - x * z1) / D; if (u >= 0 && v >= 0 && u + v <= 1) H[j * EX + k] = Math.max(H[j * EX + k], p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1])); }
    }
    ES = new Float32Array(EX * EZ); for (j = 0; j < EZ; j++) for (k = 0; k < EX; k++) { var h = -9; for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) if (j + a >= 0 && j + a < EZ && k + b >= 0 && k + b < EX) h = Math.max(h, H[(j + a) * EX + k + b]); ES[j * EX + k] = h; }
  }
  function esik(x, z) { var u = x / EA + EX / 2, v = (z - 2.4) / EA, i = Math.floor(u), j = Math.floor(v); if (!ES || i < 0 || j < 0 || i > EX - 2 || j > EZ - 2 || Math.abs(x) > z * 1.4 || (x + 0.44) * (x + 0.44) + (z - 4.4) * (z - 4.4) < 0.45 /* yavrunun tüneği: dal payını yavru2.js kendisi ekler */) return -9; u -= i; v -= j; i += j * EX; return (ES[i] * (1 - u) + ES[i + 1] * u) * (1 - v) + (ES[i + EX] * (1 - u) + ES[i + EX + 1] * u) * v; }
  function zirveKur() {
    var T = yeni(), r = DV.rasgele(2323), i, k, a; function yk(q, t) { return yuvaKesit(q, Math.atan2(Math.sin(t), Math.cos(t))); } function yr(x, z) { return Y.yukseklik(ZY.x + x, ZY.z + z) - ZY.y; }
    var rr = [0, 0.8, 1.5, 2.1, 2.6, 3.1, 3.5, 3.9, 4.3, 4.7, 5.1, 5.5, 6], nv = 44; kat(T, izgara(rr.length - 1, nv, function (u, w, v) { var q = rr[Math.round(u * (rr.length - 1))], t = w * PI * 2; v.set(Math.sin(t) * q, q > 5.8 ? -0.3 : yk(q, t) - 0.03, Math.cos(t) * q); }, true), function (x, y, z) { var q = Math.hypot(x, z); return q < 1.5 ? '#ffe9c2' : q < 2.6 ? '#f7d8a4' : q < 3.5 ? '#e3b67c' : '#8f6a58'; }); isi(T, 0.35);
    /* iç: yumuşacık tüyler */
    for (i = 0; i < 70; i++) { a = r() * 6.28; var q = Math.sqrt(r()) * 3.5, tu = ['#fff6e6', '#cfe9ff', '#ffd9e6', '#d9ccff', '#fff0b8'][i % 5]; kure(T, tu, Math.sin(a) * q, yk(q, a) + 0.03 + r() * 0.04, Math.cos(a) * q, 0.13, 0.03, 0.42, 8, 5, -0.12, a + r() * 2, 0); } isi(T, 0.45);
    function kabuk(P, kal, n) { // dalın dışa ve yukarı bakan yüzünde ince koyu damarlar + kesik ucunda yaş halkaları
      var C3 = new THREE.CatmullRomCurve3(P); for (var i = 0; i < n; i++) { var u0 = 0.04 + r() * 0.72, ac = r() * 2.3 - 0.75, D_ = [], ka = i % 4 === 3; for (var k = 0; k < 4; k++) { var p = C3.getPoint(Math.min(0.99, u0 + k * 0.055)), L = Math.hypot(p.x, p.z) || 1, c = Math.cos(ac + 0.12 * Math.sin(k * 2 + i)), s2 = Math.sin(ac + 0.12 * Math.sin(k * 2 + i)); D_.push(V(p.x + p.x / L * c * kal, p.y + s2 * kal, p.z + p.z / L * c * kal)); } boru(T, D_, ka ? 0.014 : 0.018, ka ? '#ffdca8' : '#7a4426', 4, 3); }
      [[0, 0.02], [1, 0.98]].forEach(function (e) { var p = C3.getPoint(e[0]), q = C3.getPoint(e[1]), yn = V().subVectors(p, q).normalize(); [[1.0, '#f6d49c', 0.012], [0.68, '#c98a52', 0.02], [0.52, '#f6d49c', 0.028], [0.2, '#c98a52', 0.036]].forEach(function (h) { kat(T, new THREE.CircleGeometry(kal * h[0], 9), h[1], new THREE.Matrix4().compose(V(p.x + yn.x * h[2], p.y + yn.y * h[2], p.z + yn.z * h[2]), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), yn), V(1, 1, 1))); }); });
    }
    /* dev dallar: iç içe örülü halka, uçları dışa taşar */
    var DL = ['#d9935a', '#e8ad72', '#c67f4a', '#f0bf84', '#d08a50'];
    [[4.1, 0.05, 0.17, 13], [4.45, 0.34, 0.2, 13], [4.8, 0.12, 0.24, 13], [5.05, 0.42, 0.17, 11], [5.4, -0.05, 0.24, 13]].forEach(function (h, si) { for (var n = 0; n < h[3]; n++) { var a0 = (n + r() * 0.5 + si * 0.3) / h[3] * PI * 2, ac = 0.75 + r() * 0.5, s = r() < 0.5 ? -1 : 1, P = []; for (k = 0; k < 5; k++) { var u = k / 4, a = a0 + ac * u, qq = h[0] + s * (u - 0.5) * 0.9 + (u > 0.9 ? 0.35 : 0); var acik = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), ony = yum(0.75, 1.3, acik); qq = Math.min(qq, 5.35 + 1.2 * ony); /* yola bakan yüz alçak ve düz: Feza ile annenin başı dallara girmez */ P.push(V(Math.sin(a) * qq, yk(Math.min(h[0], 5.3), a) + (h[1] > 0.1 ? kar(-0.14, h[1], ony) : h[1]) + (r() - 0.5) * 0.16 * ony + (u > 0.9 ? 0.18 * ony : 0), Math.cos(a) * qq)); } var kal = h[2] * (0.8 + r() * 0.35); boru(T, P, kal, DL[(n + si) % 5], 8, 7); kabuk(P, kal, si === 0 ? 2 : 6); } }); isi(T, 0.2);
    /* dışa yatık 7 koca dal: alçak, kamera yolunu ve kahramanları kapatmaz (yola bakan +Z açık) */
    for (i = 0; i < 7; i++) { a = 1.25 + i * 0.63; var ux = Math.sin(a), uz = Math.cos(a), ku = Math.sin(a + 1.2), kz = Math.cos(a + 1.2), yy = yk(4.6, a); var KP_ = [V(ux * 4.5, yy - 0.1, uz * 4.5), V(ux * 5.6, yy + 0.28, uz * 5.6), V(ux * 6.7 + ku * 0.35, yy + 0.7, uz * 6.7 + kz * 0.35), V(ux * 7.5 + ku * 0.9, yy + 1.25 + (i % 2) * 0.25, uz * 7.5 + kz * 0.9)]; boru(T, KP_, 0.17, DL[i % 5], 10, 8); kabuk(KP_, 0.17, 7); isi(T, 0.2); for (k = 0; k < 4; k++) yaprak(T, k % 2 ? '#4fbf8a' : '#8fe0a0', ux * (6.5 + k * 0.28) + ku * (0.3 + k * 0.17), yy + 0.72 + k * 0.15, uz * (6.5 + k * 0.28) + kz * (0.3 + k * 0.17), 0.18, 0.6, a + k * 1.6, 0.4); cicekBas(T, ux * 7.55 + ku * 0.95, yy + 1.34 + (i % 2) * 0.25, uz * 7.55 + kz * 0.95, ['#7fd8ff', '#ff9ae0', '#ffe58a', '#8dffd0'][i % 4], 0.2); isi(T, 0.7); }
    for (i = 0; i <= 20; i++) { a = 1.2 + i / 20 * 3.88; kati('yuva_kenar', 'yuva', ZY.x + Math.sin(a) * 4.8, ZY.z + Math.cos(a) * 4.8, 0.65, ZY.y - 0.5, ZY.y + yk(4.6, a) + 0.35); }
    /* dış yüzde yosun yastıkları ve sarkan yapraklar */
    for (i = 0; i < 22; i++) { a = 1.15 + i / 21 * 3.95 + r() * 0.1; q = 5.35 + (i % 2) * 0.2; var my = yk(5.1, a) + 0.12 + (i % 3) * 0.1; kure(T, i % 2 ? '#5fc88a' : '#7fdc9a', Math.sin(a) * q, my, Math.cos(a) * q, 0.42, 0.12, 0.26, 9, 5, 0, a + PI / 2, 0); for (k = 0; k < 3; k++) yaprak(T, k ? '#3fa870' : '#8fe0a0', Math.sin(a) * (q + 0.12), my, Math.cos(a) * (q + 0.12), 0.12, 0.48, a + (k - 1) * 0.7, -0.75); } isi(T, 0.3);
    /* kenarda ay ışığında parlayan çiçek tacı */
    for (i = 0; i < 26; i++) { a = 1.2 + i / 25 * 3.88; q = 4.75 + (i % 3) * 0.28; var cy = yk(4.7, a) + 0.52 - (i % 3) * 0.08, cr = ['#7fd8ff', '#ff9ae0', '#b79bff', '#8dffd0', '#ffe58a'][i % 5], b = 0.17 + (i % 4) * 0.035, UM = mat(Math.sin(a) * q, cy, Math.cos(a) * q, 0.5, a, 0, 1), W = yeni(); W.p = []; for (k = 0; k < 6; k++) kure(W, cr, Math.sin(k * 1.047) * b, 0, Math.cos(k * 1.047) * b, b * 0.62, b * 0.3, b * 0.62, 7, 4); kure(W, '#fff6c0', 0, b * 0.25, 0, b * 0.5, b * 0.35, b * 0.5, 7, 4); A.ekle(T, W, UM); isi(T, 0.75); for (k = 0; k < 3; k++) yaprak(T, k ? '#4fbf8a' : '#8fe0a0', Math.sin(a) * q, cy - 0.06, Math.cos(a) * q, 0.13, 0.5, a + k * 2.1, 0.1); isi(T, 0.3); }
    /* kabuk parçaları: yavrunun yumurtası (sürpriz ipucu) */
    kat(T, new THREE.SphereGeometry(0.42, 12, 5, 0, PI * 2, PI * 0.52, PI * 0.48), '#c9b2ff', mat(-1.9, yk(2.2, 3.9) + 0.4, -1.5, 0.3, 0, 0.3, 1)); kat(T, new THREE.SphereGeometry(0.39, 12, 5, 0, PI * 2, PI * 0.52, PI * 0.48).scale(-1, 1, 1), '#fff6e0', mat(-1.9, yk(2.2, 3.9) + 0.4, -1.5, 0.3, 0, 0.3, 1)); isi(T, 0.2);
    var g = bitir(T); esikKur(g); g.translate(ZY.x, ZY.y, ZY.z); g.computeBoundingSphere(); tek(g, mal('d2_yuva'), DV.pc, DV.pc ? 800 : 860, 1100);
    /* gece çiçekleri: dağ yolu ve zirve; gece parlar (örnekli, tek çizim) */
    var F = yeni(); [[0, 0, 1.05, 0.42, 0], [0.05, 0.08, 0.72, 0.36, 2.6]].forEach(function (c) { // eğik saplı, aşağı bakan ışıklı çanlar
      var X = V(c[0], 0, c[1]), dx = Math.cos(c[4]) * c[3], dz = Math.sin(c[4]) * c[3]; boru(F, [X, V(c[0] + dx * 0.15, c[2] * 0.6, c[1] + dz * 0.15), V(c[0] + dx * 0.7, c[2], c[1] + dz * 0.7), V(c[0] + dx * 1.3, c[2] * 0.93, c[1] + dz * 1.3)], 0.024, '#5fc88a', 5, 3); isi(F, 0.25);
      [[1.42, 0.86, 0.82], [0.62, 0.99, 0.66]].forEach(function (b) { var M4 = mat(c[0] + dx * b[0], c[2] * b[1] - 0.02, c[1] + dz * b[0], 0, 0, 0, b[2]); A.torna(F, DV.pc ? [[0.19, -0.27], [0.125, -0.2], [0.11, -0.1], [0.075, -0.02], [0.005, 0.02]] : [[0.19, -0.27], [0.12, -0.17], [0.08, -0.03], [0.005, 0.02]], function (x, y) { return y > -0.05 ? '#a8a0b8' : y > -0.15 ? '#dcd6e8' : '#ffffff'; }, DV.pc ? 9 : 8, M4); isi(F, 0.95); kure(F, '#fff3a8', c[0] + dx * b[0], c[2] * b[1] - 0.02 - 0.27 * b[2], c[1] + dz * b[0], 0.05 * b[2], 0.06 * b[2], 0.05 * b[2], 5, 3); isi(F, 1.2); }); });
    [[-0.32, 0.3, 0.2, 0.13], [0.42, 0.34, 0.13, 0.1]].forEach(function (q) { kat(F, new THREE.CylinderGeometry(0.018, 0.025, q[2], 4), '#5fc88a', mat(q[0], q[2] / 2, q[1], 0, 0, 0, 1)); isi(F, 0.2); for (k = 0; k < 5; k++) { var b = k * 1.2566; kure(F, '#ffffff', q[0] + Math.sin(b) * q[3] * 0.95, q[2] + 0.03, q[1] + Math.cos(b) * q[3] * 0.95, q[3] * 0.42, 0.03, q[3] * 0.72, DV.pc ? 5 : 4, DV.pc ? 3 : 2, -0.35, b, 0); } isi(F, 0.8); kure(F, '#fff3a8', q[0], q[2] + 0.04, q[1], q[3] * 0.45, 0.05, q[3] * 0.45, 5, 3); isi(F, 1.1); });
    for (k = 0; k < (DV.pc ? 7 : 5); k++) yaprak(F, k % 2 ? '#3f9e6a' : '#62c88a', 0, 0.02, 0.03, 0.08, 0.5, k * (DV.pc ? 0.9 : 1.26), 0.55); isi(F, 0.12);
    var L = []; for (var m = 794, n = 0; m < 940; m += 2.6 + r() * 2.4, n++) { var s = n % 2 ? 1 : -1; L.push([m, s * (Y.yariEn(m) + 0.4 + r() * 1.9)]); } for (i = 0; i < 54; i++) { a = 0.55 + (i + r() * 0.7) / 54 * 5.2; q = 6.6 + r() * 6.5; L.push([ZY.m - Math.cos(a) * q, ZY.x + Math.sin(a) * q - Y.egri(ZY.m - Math.cos(a) * q)]); } for (i = 0; i < 14; i++) { var dY = 3.1 + r() * 1.2; if (i !== 11 && i !== 13) L.push([942 + i * 1.2, (i % 2 ? 1 : -1) * dY]); } // son ekranda köşeye yarım giren iki çiçek dikilmez
    var o = cok(bitir(F), mal('d2_gececicek', {}, 'varying float vF; varying float vFz;\n' + DV.dekor.SALLA, 'vF = instanceMatrix[3].x * 2.0 + instanceMatrix[3].z; vFz = 0.0; for ( int i = 0; i < 8; i ++ ) { vec2 f = instanceMatrix[3].xz - uDok[ i ].xy; if ( dot( f, f ) < 0.09 ) vFz = max( vFz, uDok[ i ].w * exp( - uDok[ i ].z * 1.6 ) ); } transformed = sallan( transformed, instanceMatrix[3].xz ); transformed.x += position.y * position.y * 0.09 * sin( uZaman * 1.7 + vF );', 'varying float vF; varying float vFz;', 'totalEmissiveRadiance += diffuseColor.rgb * vIsi * ( 0.15 + 0.9 * vFz + uGece * ( 0.95 + 0.3 * sin( uZaman * 1.5 + vF ) ) );'), L.length, false, 745, 1100);
    CC = { o: o, son: -999, l: L.map(function (q, i) { var x = Y.egri(q[0]) + q[1]; return { m: q[0], mat: new THREE.Matrix4().compose(_p.set(x, Y.yukseklik(x, -q[0]) - 0.03, -q[0]), _q.setFromEuler(_e.set(0, r() * 1.2 - 0.6, 0)), _s.setScalar(0.85 + r() * 0.5)), renk: new THREE.Color(['#7fd8ff', '#ff9ae0', '#b79bff', '#8dffd0', '#ffe58a'][i % 5]) }; }) };
    v = V(); CC.l.forEach(function (e, i) { o.setColorAt(i, e.renk); v.setFromMatrixPosition(e.mat); DV.dekor.susEkle({ m: e.m, x: v.x, y: v.y, z: v.z, h: 1.1, tur: 'isik', on: 1.5 }); });
    /* çiçeklerin çevresinde yumuşak ışık ve yuvanın üstünde süzülen ay tozu (tek çizim) */
    var P = [], Q = [], R3 = [], v = V(); CC.l.forEach(function (e, i) { v.setFromMatrixPosition(e.mat); P.push(v.x, v.y + 0.62, v.z); Q.push(0.75, i * 1.7, 0); R3.push(e.renk.r, e.renk.g, e.renk.b); }); for (i = 0; i < 90; i++) { a = r() * 6.28; q = 1 + r() * 11; P.push(ZY.x + Math.sin(a) * q, ZY.y + 0.6 + r() * 5, ZY.z + Math.cos(a) * q); Q.push(0.07 + r() * 0.07, r() * 20, 1); R3.push(0.8, 0.9, 1); }
    var gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gp.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); gp.setAttribute('aR', new THREE.Float32BufferAttribute(R3, 3));
    AYT = new THREE.Points(gp, new THREE.ShaderMaterial({ name: 'd2_aytozu', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uB: { value: 900 }, uGece: U.uGece },
      vertexShader: 'attribute vec3 aQ; attribute vec3 aR; varying vec3 vC; uniform float uT; uniform float uB; uniform float uGece;\nvoid main(){ vec3 p = position + aQ.z * 0.5 * vec3( sin( uT * 0.4 + aQ.y ), sin( uT * 0.55 + aQ.y * 2.0 ), cos( uT * 0.35 + aQ.y ) ); vec4 q = modelViewMatrix * vec4( p, 1.0 ); float yk = smoothstep( 1.5, 4.0, -q.z ) * ( 1.0 - smoothstep( 45.0, 75.0, -q.z ) ); vC = aR * uGece * yk * mix( 0.2 + 0.07 * sin( uT * 1.5 + aQ.y ), pow( 0.5 + 0.5 * sin( uT * 1.8 + aQ.y * 3.0 ), 2.0 ), aQ.z ); gl_Position = projectionMatrix * q; gl_PointSize = min( uB * aQ.x * 1.9 / max( -q.z, 0.1 ), 220.0 ); }',
      fragmentShader: 'varying vec3 vC;\n#include <common>\nvoid main(){ float a = max( 0.0, 1.0 - length( gl_PointCoord * 2.0 - 1.0 ) ); gl_FragColor = vec4( vC * a * a, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    AYT.frustumCulled = false; AYT.renderOrder = 6; S.add(AYT); uzak.push({ o: AYT, m0: 720, m1: 1100 });
  }
  var AYT = null, CC = null; // gece çiçekleri: yalnız yakındakiler çizilir
  function cicekGuncelle(km) {
    if (!CC || !CC.o.visible || Math.abs(km - CC.son) < 3) return; CC.son = km; var n = 0, on = DV.pc ? 160 : 62; for (var i = 0; i < CC.l.length; i++) { var e = CC.l[i]; if (e.m > km - (DV.pc ? 60 : 34) && e.m < km + on) { CC.o.setMatrixAt(n, e.mat); CC.o.setColorAt(n++, e.renk); } } CC.o.count = n; CC.o.instanceMatrix.needsUpdate = CC.o.instanceColor.needsUpdate = true;
  }

  /* ---------- dışa açılan ---------- */
  var D2 = DV.dunya2 = { yaprak: YP, yaprakYer: null, halkalar: HL, siradaki: 0, delik: delik, delikler: delik, agacUst: 13.2, mantar: mantar, icerde: 0, u: U,
    kopruKay: function (m) { return KT.sal * 0.35 * kW(m); },
    yuzey: function (x, z) {
      var m = -z; if (m > K0 && m < K1) { var ex = Y.egri(m), d = x - ex, w = kW(m); if (Math.abs(d) > 3.2) return null; d = kis(d, -2.2, 2.2) - KT.sal * 0.35 * w; var o = DV.durum.oyuncu, f = m - (o.m > K0 && o.m < K1 ? o.m : -99); return Math.max(kY(m) + 0.055 + d * Math.sin(KT.sal * 0.2 * w) + kDalga(m) - 0.07 * Math.exp(-f * f * 0.5) * Math.min(w * 6, 1), Y.yukseklik(x, z)); }
      if (ZY && m > ZY.m - 6 && m < ZY.m + 6) { var dx = x - ZY.x, dz = z - ZY.z, q = dx * dx + dz * dz; if (q < 32.4) return Math.max(ZY.y + yuvaKesit(Math.sqrt(q), Math.atan2(dx, dz)), ZY.y + esik(dx, dz), Y.yukseklik(x, z)); }
      return null;
    } };
  DV.modul('dunya2', {
    kur: function (ctx) {
      C = ctx; S = ctx.sahne; var KE = function (ad, tur, x, z, r, y0, y1, o) { DV.kati.ekle(Object.assign({ ad: ad, tur: tur, x: x, z: z, r: r, y0: y0, y1: y1 }, o || {})); }; kati = KE; [agacKur, kopruKur, magaraKur, yaprakKur, halkaKur, suruKur, zirveKur].forEach(function (f) { DV.dene('dunya2:' + f.name, f); });
      DV.on('kanatRuzgar', function (v) { KT.r = (v.yon || 1) * (v.guc === undefined ? 1 : v.guc); KT.rt = Math.min(v.sure || 0.8, 1.4); U.uYR.value = 1.6; });
    },
    guncelle: function (dt, t, c) {
      var km = -c.kamera.position.z, om = DV.durum.oyuncu.m, i, u; for (i = 0; i < uzak.length; i++) { u = uzak[i]; u.o.visible = km > u.m0 && km < u.m1; }
      u = DV.durum.oyuncu; U.uFz.value.set(u.x, u.y, u.z, 0); U.uGece.value = DV.kis((Y.gun(om) - 0.45) / 0.5, 0, 1);
      kopruGuncelle(dt, t); if (!HI) return; magaraGuncelle(dt, t, km); yaprakGuncelle(dt, t); halkaGuncelle(dt, t, km); suruGuncelle(dt, t, km); cicekGuncelle(km); if (AYT && AYT.visible) { AYT.material.uniforms.uT.value = t; AYT.material.uniforms.uB.value = c.cizici.domElement.height; }
      if (KOU) { var kn = km < K0 - 60 || km > K1 + 60 ? KOU.on : KOU.hepsi; if (KOU.g.drawRange.count !== kn) KOU.g.setDrawRange(0, kn); }
      if (AG.o && AG.o.visible && !DV.pc) { // iPad'de yalnız bakılan yöndeki ağaçlar; uzakta 92-118 m arasında büyüyerek açılır
        var kod = 0, yon = c.kamera.matrixWorld.elements[10] > -0.25 ? 1 : -1, n = 0; for (i = 0; i < 4; i++) { u = (agaclar[i].m - km) * yon; var bo = u < -14 ? 0 : 1 - yum(92, 118, u); if (bo > 0.004) { AG.o.setMatrixAt(n++, bo === 1 ? AG[i] : _m.copy(AG[i]).scale(_s.setScalar(bo))); kod = kod * 8 + i + 1 + bo; } } if (kod !== AGk) { AGk = kod; AG.o.count = n; AG.o.instanceMatrix.needsUpdate = true; }
      }
      if (GD.visible) { var g = GD.material.uniforms; g.uT.value = t; for (i = 0; i < agaclar.length; i++) { u = agaclar[i]; var o = DV.durum.oyuncu, ic = Math.hypot(o.x - u.x, o.z - u.z) < u.golge, e = i === 0 ? 'x' : i === 1 ? 'y' : i === 2 ? 'z' : 'w'; g.uIc.value[e] = yaklas(g.uIc.value[e], ic ? 1 : 0, 8, dt); } }
    }
  });
})();
