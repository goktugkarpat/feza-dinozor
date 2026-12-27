/* Yol kenarının küçük dinozorları (üç bölüm): üçboynuz yavrusu, ibikli ördek gagalı, zırhlı, tüylü koşucu, kubbe kafa. Sahibi: cevre ajanı. Model: tools/cevre/yap.py.
   Tür başına tek çizim (InstancedMesh); 16 kemik, her karede bir veri dokusuna yazılır, köşe gölgelendiricisi okur. Yerde yumuşak leke gölge (tek çizim); gerçek gölge yalnız bilgisayarda.
   Kural: kadraj içindeyken hiçbiri birden belirmez/kaybolmaz; yerine ancak kadraj dışındayken döner.
   DV.cevre = { hazir, liste: [{gr, x, y, z, b, dk}] } → dekor.js'in dokunma sistemi okur, dokununca dk = 0 yazar.  */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, NK = 16, HIZA = 52;
  var S, C, L = [], im = [], TUR = [], doku, veri, leke, hazir = false, davulT = 9, SAY = [0, 0, 0, 0, 0];
  var API = DV.cevre = { hazir: false, liste: L };
  /* [tür, m, d, boy, koşu eşi mi, seyirci mi]   tür: 0 üçboynuz · 1 ördek gagalı · 2 zırhlı · 3 koşucu · 4 kubbe kafa. Aileler: bir büyük, bir-iki yavru */
  var YER = DV.YER45 ? DV.YER45 : DV.bolum === 3 ? [
    [4, 20, 6.4, 1.1], [4, 22.2, 7.3, 0.65], [1, 34, -8.8, 1.1], [1, 36.6, -9.8, 0.62], [3, 66, 5.8, 1], [3, 68, 6.7, 0.8], [0, 98, -6.2, 1.1], [0, 100, -7, 0.58], [4, 132, 6, 1.1], [4, 134.2, 6.9, 0.62], [4, 136, 5.8, 0.7], [2, 176, -6.2, 1.15], [2, 178.5, -7, 0.7],
    [1, 222, 9, 1.1], [1, 224.6, 10, 0.62], [2, 256, 9.4, 1.15], [3, 282, -8.4, 1], [3, 284, -9.4, 0.8], [4, 326, 9.4, 1.1, 0, 1], [4, 328.2, 10.2, 0.65, 0, 1], [0, 330, -9.6, 0.95, 0, 1], [0, 332, -10.6, 0.55, 0, 1] // kavuşma (m612-668) ve zirve boş kalır: yavrunun yanında başka büyük dinozor 'annesi' sanılmasın
  ] : DV.bolum === 2 ? [
    [0, 30, 6.6, 1.1], [0, 32, 7.5, 0.6], [1, 84, 5.4, 1.1], [1, 86.2, 6.4, 0.62], [2, 124, 5.2, 1.2], [2, 126.5, 5.9, 0.72], [3, 152, 4.8, 1], [3, 154, 5.8, 0.8], [0, 204, 6, 1.1], [0, 206, 6.9, 0.55],
    [1, 358, 8.6, 1.1], [1, 360.2, 9.5, 0.62], [2, 822, 5.6, 1.15], [2, 824.5, 6.3, 0.7], [3, 858, 5.4, 1], [3, 860, 6.2, 0.8], [0, 890, 5.6, 1.1], [0, 892, 6.5, 0.55]
  ] : [
    [1, 93, -4.8, 1.05], [1, 96.4, -6, 1.1], [1, 94.8, -3.9, 0.6], [0, 142, 5.4, 1.1], [0, 139.8, 4.5, 0.6], [0, 144.2, 4.3, 0.52], [1, 240, -5.4, 1.1], [1, 242.4, -6.4, 0.62], [2, 299, 4.8, 1.25], [2, 302, 5.5, 0.76], [1, 408, 9, 1.1], [1, 411.5, 10, 0.65],
    [3, 468, -4.6, 1, 1], [3, 470, 4.8, 0.9, 1], [3, 473, -5.5, 0.85, 1], [3, 475, 4.2, 1.05, 1], [3, 682, 4.6, 0.95], [0, 697, -5.2, 0.8], [0, 699, -4.1, 0.5], [2, 711, 5, 0.9], [3, 724, -4.2, 1], [3, 725.4, -5, 0.85],
    [0, 763, 9, 1.1, 0, 1], [0, 765.4, 9.8, 0.6, 0, 1], [0, 760.8, 10, 0.55, 0, 1], [1, 772, -8.6, 1.1, 0, 1], [1, 774.4, -9.5, 0.6, 0, 1], [1, 770.2, -9.7, 0.65, 0, 1]
  ];
  if (!DV.pc && DV.bolum === 3) YER = YER.filter(function (a) { return !(a[1] > 45 && a[1] < 165 && a[3] < 0.9 && a[1] !== 134.2); }); // tablet bütçesi: sık bitkili yerde bir-iki yavru eksik (baştan hiç yok, belirme olmaz)
  API.YER = YER; // bitki.js bu yerleri boş bırakır
  /* tür ayarı: ol: modelden oyuna boy; ot: otlarken boyun, baş, gövde eğimi; sag: baş dönüş payı; adim: bir tam adım (m); sal: bacak açısı; kuy: kuyruk; hiz: koşu hızı */
  var AYAR = [
    { ol: 1.12, ot: [0.26, 0.40, 0.10], bas: 0.75, adim: 1.05, sal: 0.62, kuy: 0.22, hiz: 4.2 }, { ol: 0.95, ot: [0.88, 0.02, 0.16], bas: 1.05, adim: 1.25, sal: 0.62, kuy: 0.16, hiz: 4.6 },
    { ol: 1.10, ot: [0.22, 0.22, 0.03], bas: 0.7, adim: 0.7, sal: 0.55, kuy: 0.30, hiz: 3.4 }, { ol: 0.95, ot: [1.0, 0.10, 0.42], bas: 1.2, adim: 1.5, sal: 0.8, kuy: 0.12, hiz: 6.2 }, { ol: 0.98, ot: [0.72, 0.35, 0.36], bas: 1.0, adim: 1.25, sal: 0.72, kuy: 0.14, hiz: 5.0 }
  ];
  var KUL = `
#ifdef USE_INSTANCING
	uniform highp sampler2D uKemikler; attribute float aSat; attribute vec4 skinIndex; attribute vec4 skinWeight;
	mat4 cvK( float i ) { int x = int( i + 0.5 ) * 3, y = int( aSat + 0.5 ); vec4 a = texelFetch( uKemikler, ivec2( x, y ), 0 ), b = texelFetch( uKemikler, ivec2( x + 1, y ), 0 ), c = texelFetch( uKemikler, ivec2( x + 2, y ), 0 );
		return mat4( a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0 ); }
#endif
`, HES = `
#ifdef USE_INSTANCING
	mat4 cvM = cvK( skinIndex.x ) * skinWeight.x; if ( skinWeight.y > 0.0 ) cvM += cvK( skinIndex.y ) * skinWeight.y; if ( skinWeight.z > 0.0 ) cvM += cvK( skinIndex.z ) * skinWeight.z; if ( skinWeight.w > 0.0 ) cvM += cvK( skinIndex.w ) * skinWeight.w;
#endif
`;
  function kemikle(m, ad) {
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uKemikler = { value: doku };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + KUL)
        .replace('#include <beginnormal_vertex>', HES + '#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\n	objectNormal = mat3( cvM ) * objectNormal;\n#endif')
        .replace('#include <begin_vertex>', (ad === 'derin' ? HES : '') + '#include <begin_vertex>\n#ifdef USE_INSTANCING\n	transformed = ( cvM * vec4( transformed, 1.0 ) ).xyz;\n#endif');
      if (ad === 'derin') sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '');
    };
    m.customProgramCacheKey = function () { return 'cevre_' + ad; }; return m;
  }
  /* kemik zinciri: B[i] = model uzayında dönüşüm (köşeye doğrudan uygulanır) */
  var UST = [-1, 0, 1, 2, 2, 0, 5, 6, 16, 16, 16, 16, 8, 9, 10, 11], K = [], i; for (i = 0; i < 17; i++) K.push(new THREE.Matrix4());
  var m0 = new THREE.Matrix4(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), ren = new THREE.Color(), huni = new THREE.Frustum(), kure = new THREE.Sphere();
  function don(T, k, q, ek) { // k. kemiği eklem yerinde döndür: K = K_üst · T(p) · R · T(-p)
    var p = T.kemik[k], M = K[k], e; M.makeRotationFromQuaternion(q); e = M.elements; v0.set(p[0], p[1], p[2]).applyQuaternion(q); e[12] = p[0] - v0.x; e[13] = p[1] - v0.y + (ek || 0); e[14] = p[2] - v0.z; M.premultiply(K[UST[k] < 0 ? 16 : UST[k]]);
  }
  function rot(x, y, z) { return q0.setFromEuler(e0.set(x, y || 0, z || 0)); }
  function yazKemik(sat) { for (var k = 0, o = sat * NK * 12; k < NK; k++, o += 12) { var e = K[k].elements; veri[o] = e[0]; veri[o + 1] = e[4]; veri[o + 2] = e[8]; veri[o + 3] = e[12]; veri[o + 4] = e[1]; veri[o + 5] = e[5]; veri[o + 6] = e[9]; veri[o + 7] = e[13]; veri[o + 8] = e[2]; veri[o + 9] = e[6]; veri[o + 10] = e[10]; veri[o + 11] = e[14]; } }
  function yer(x, z) { return Y.yukseklik(x, z); }
  function eve(e) { e.m = e.m0; e.d = e.d0; e.x = Y.egri(e.m) + e.d; e.z = -e.m; e.yon = e.yon0; e.hiz = 0; e.mod = 'ot'; e.kos = 0; e.kork = 0; e.goz = 0; }
  /* sert şeylerin (ağaç, kaya, kütük…), birbirinin ve Feza'nın içine girmez: yumuşakça yana kayar */
  var IV = { x: 0, y: 0, z: 0, n: 0 };
  function ayir(e, pay) {
    var r = 0.36 * e.b + 0.06, i, q, dx, dz, u, en, s = Math.sin(e.yon) * 0.3 * e.b, c = Math.cos(e.yon) * 0.3 * e.b, x = e.x, z = e.z;
    if (DV.kati && DV.kati.it) for (i = -1; i < 2; i += 2) { DV.kati.it(e.x + s * i, e.y + 0.05, e.z + c * i, r, 0.9 * e.b, IV, 'cevre'); e.x = IV.x - s * i; e.z = IV.z - c * i; }
    for (i = 0; i < L.length; i++) { q = L[i]; if (q === e || Math.abs(q.z - e.z) > 2) continue; dx = e.x - q.x; dz = e.z - q.z; u = Math.sqrt(dx * dx + dz * dz); en = 0.62 * (e.b + q.b); if (u < en) { if (u < 0.01) { dx = 1; u = 1; } u = (en - u) / u * (pay || 0.5); e.x += dx * u; e.z += dz * u; } }
    if (x !== e.x || z !== e.z) { e.m = -e.z; e.d = e.x - Y.egri(e.m); }
  }
  function yerlesik() { // ilk yer: hiçbir şeyin içinde değil
    for (var k = 0; k < 6; k++) L.forEach(function (e) { ayir(e, 0.6); }); L.forEach(function (e) { e.m0 = e.m; e.d0 = e.d; e.y = yer(e.x, e.z); }); }
  function kapsuller(yaz) { // Feza da onların içinden geçemez
    var o = DV.durum.oyuncu; for (var i = 0; i < L.length; i++) { var e = L[i]; if (Math.abs(e.z - o.z) > 9) continue; var T = TUR[e.tur], b = e.b * T.ol, s = Math.sin(e.yon), c = Math.cos(e.yon), g = (T.iki ? 0.22 : 0.34) * b, h = e.y + (T.iki ? 0.5 : 0.42) * b; yaz(e.x - s * g, h, e.z - c * g, e.x + s * g, h, e.z + c * g, (T.iki ? 0.2 : 0.27) * b); }
  }
  function iris(e) { return e.f - Math.floor(e.f); }

  function kur(c) {
    C = c; S = c.sahne;
    return DV.model('cevre').then(function (g) {
      if (!g) return; var N = YER.length, ag = {}, mal;
      g.scene.traverse(function (o) { if (o.isMesh) { ag[o.name] = o; mal = o.material; } });
      TUR = ['ucboynuz', 'ordek', 'zirhli', 'kosucu', 'kubbe'].map(function (ad, t) { var o = ag[ad]; return Object.assign({ ad: ad, geo: o.geometry, kemik: o.userData.kemik, ke: [new THREE.Vector3().fromArray(o.userData.ke), new THREE.Vector3(o.userData.ke[0], -o.userData.ke[1], -o.userData.ke[2])], ust: o.userData.ust, iki: !!o.userData.iki }, AYAR[t]); });
      veri = new Float32Array(NK * 3 * 4 * N); doku = new THREE.DataTexture(veri, NK * 3, N, THREE.RGBAFormat, THREE.FloatType); doku.minFilter = doku.magFilter = THREE.NearestFilter; doku.generateMipmaps = false; doku.needsUpdate = true;
      mal = kemikle(new THREE.MeshStandardMaterial({ name: 'cevre', map: mal.map, roughness: 0.75 }), 'renk'); mal.map.anisotropy = DV.pc ? 16 : 4; c.cizici.initTexture(mal.map); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(mal, { cizgi: 2, tarama: false, deri: 0.7, kenar: 0.7, sis: 0.8 });
      var der = DV.pc ? kemikle(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'derin') : null;
      YER.forEach(function (a, i) {
        var e = { no: i, tur: a[0], m0: a[1], d0: a[2], b: a[3], es: !!a[4], sey: !!a[5], f: i * 2.17 + 0.3, dk: 9, gr: 0, y: 0, x: 0, z: 0, adim: i * 0.37, by: 0, bx: 0, ot: 1, sev: 0, kv: 0, k: 0, kirp: 0, kirpT: 1 + (i * 0.73) % 3, eg: 0, yl: 0, kay: 0, bk: 0 };
        var hx = Y.egri(a[1]) + a[2], hedef = DV.bolum === 1 && a[5] && Y.engel('yuva')[0]; e.yon0 = hedef ? Math.atan2(hedef.x - hx, hedef.z + a[1]) : Math.atan2(a[2] > 0 ? -1 : 1, 0.5 + ((i * 0.618) % 1) * 1.1); if (a[5] && !hedef) e.yon0 = Math.atan2(a[2] > 0 ? -1 : 1, -0.25); eve(e); e.y = yer(e.x, e.z); L.push(e);
      });
      TUR.forEach(function (T, t) {
        var sat = L.filter(function (e) { return e.tur === t; }); if (!sat.length) { T.n = 0; im.push(null); return; }
        var o = new THREE.InstancedMesh(T.geo, mal, sat.length), A = new THREE.InstancedBufferAttribute(new Float32Array(sat.length), 1); A.setUsage(THREE.DynamicDrawUsage); T.geo.setAttribute('aSat', A); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = DV.pc; if (der) o.customDepthMaterial = der; o.name = 'cevre_' + T.ad;
        for (var j = 0; j < sat.length; j++) o.setColorAt(j, ren.setRGB(1, 1, 1)); T.sat = A; S.add(o); im.push(o);
      });
      /* leke gölge: yere yatan yumuşak daire */
      var lm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: true, uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        vertexShader: '#include <common>\n#include <fog_pars_vertex>\nvarying vec2 vU; varying float vG;\nvoid main() { vU = uv * 2.0 - 1.0; vG = instanceColor.r; vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: '#include <common>\nvarying vec2 vU; varying float vG;\nvoid main() { float r = length( vU ), a = 1.0 - smoothstep( 0.15, 1.0, r ); gl_FragColor = vec4( 0.10, 0.09, 0.24, a * a * vG ); }' });
      leke = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), lm, N); leke.setColorAt(0, ren.setRGB(1, 1, 1)); leke.instanceColor.setUsage(THREE.DynamicDrawUsage); leke.instanceMatrix.setUsage(THREE.DynamicDrawUsage); leke.frustumCulled = false; leke.renderOrder = 1; leke.name = 'cevre_leke'; S.add(leke);
      DV.on('davul', function () { davulT = 0; }); DV.on('sifirla', function () { L.forEach(eve); });
      hazir = API.hazir = true; if (DV.kati) DV.kati.canli('cevre', kapsuller); DV.on('hazir', yerlesik); for (i = 0; i < N; i++) { L[i].gr = 1; } guncelle(0.016, 0, c, true);
    });
  }

  /* davranış: otla → bak → (yaklaşan olursa) neşeyle koş, dönüp bak */
  function dusun(e, dt, t, T, o, kv, km, ic) {
    var dm = e.m - o.m, dx = o.x - e.x, dz = o.z - e.z, uz = Math.sqrt(dx * dx + dz * dz), kovV = kv.hal !== 'yok' && kv.hal !== 'uyu', kd = kovV ? Math.hypot(kv.x - e.x, kv.z - e.z) : 99, bk = DV.dostlar && DV.dostlar.binek, hed = 0, hy = e.yon, hizY = 0;
    e.dk += dt; e.uz = uz;
    if (e.es && o.m > e.m0 - 12 && o.m < e.m0 + 26) e.mod = 'es'; else if (e.mod === 'es') { e.mod = 'kos'; e.kos = 0.6; }
    if (e.mod === 'es') { // Feza'nın yanında koşar
      var sm = o.m + 2.5 + (e.m0 - (YER[e.no][6] || 470)) * 0.7, sd = e.d0; hizY = kis(o.hiz + (sm - e.m) * 1.1, 0, 9); hy = Math.atan2((Y.egri(e.m + 3) + sd - e.x) , -3); hed = 1;
    } else if (!e.sey) {
      var yakin = kovV && kd < 8.5 || uz < 2.7 || bk && uz < 6;
      if (yakin && e.kos <= 0 && e.kork < 1) { e.mod = 'kos'; e.kos = (e.tur === 3 ? 0.55 : 0.75) + 0.3 * iris(e); e.kork++; }
      if (e.mod === 'kos') { e.kos -= dt; if (e.kos > 0) { hizY = T.hiz * (0.75 + 0.35 * e.b); var ya = e.d0 > 0 ? 1 : -1, pay = kis((Math.abs(e.d) - Math.abs(e.d0)) / 2.2, 0, 1); hy = Math.atan2(ya * (1 - 0.8 * pay), -0.75); } else { e.mod = 'ot'; e.goz = 3; } }
    }
    e.hiz = yak(e.hiz, hizY, hizY > e.hiz ? 7 : 5, dt);
    if (e.hiz > 0.05) { e.x += Math.sin(e.yon) * e.hiz * dt; e.z += Math.cos(e.yon) * e.hiz * dt; e.m = -e.z; e.d = e.x - Y.egri(e.m); }
    if (uz < 60) { ayir(e); if (e.hiz > 0.6 && uz < 30 && DV.bitki) DV.bitki.it(e.x, e.z, 0.55 + 0.5 * e.b, 0.75); }
    var gordu = uz < 19 || e.sey, bakA = fark(e.yon, Math.atan2(dx, dz)), dur = e.hiz < 0.3;
    if (dur && e.goz > 0) { e.goz -= dt; hy = Math.atan2(dx, dz); hed = 1; } // koşup durunca dönüp Feza'ya bakar
    else if (dur && gordu && Math.abs(bakA) > 1.5 && uz < 12) { hy = e.yon + bakA * 0.6; hed = 0.5; }
    var don_ = fark(e.yon, hy), ad = kis(don_ * (e.hiz > 0.3 ? 7 : 2.4), -3.2, 3.2) * dt; e.yon += ad; e.don = yak(e.don || 0, dt > 0 ? ad / dt : 0, 8, dt);
    e.adim += dt * (Math.max(e.hiz / (T.adim * e.b * T.ol) , Math.abs(e.don) > 0.35 ? 0.9 : 0)); e.yur = yak(e.yur || 0, e.hiz > 0.15 ? 1 : Math.abs(e.don) > 0.35 ? 0.45 : 0, 8, dt);
    /* baş */
    var dal = Math.sin(t * 0.42 + e.f) + 0.4 * Math.sin(t * 0.97 + e.f * 2.3), otla = dur && !e.sey && e.goz <= 0 && !(uz < 17) && dal < 0.75 ? 1 : 0, by = 0, bx = 0;
    if (gordu && !otla) { by = kis(bakA, -T.bas, T.bas); bx = -0.12 - 0.10 * yum(9, 3, uz) + 0.05 * Math.sin(t * 1.3 + e.f); } else if (!otla) { by = 0.55 * Math.sin(t * 0.6 + e.f * 1.7); bx = -0.08; }
    if (e.hiz > 0.5 && e.mod !== 'es') { by *= 0.35; }
    e.ot = yak(e.ot, otla, otla ? 2.2 : 4.5, dt); e.by = yak(e.by, by, 4.5, dt); e.bx = yak(e.bx, bx, 5, dt);
    /* neşe: yavrular daha çok zıplar, çocuk dokununca hepsi hoplar */
    var nes = dur && !otla && gordu && (uz < 12 || e.sey) ? (e.b < 0.75 ? 1 : 0.35) * yum(-0.1, 0.5, Math.sin(t * 0.7 + e.f * 3)) : 0; e.sev = yak(e.sev, nes, 4, dt);
  }
  function kivir(e, T, t, dt) { // kemikler
    var ko = yum(1.2, 3.2, e.hiz / (0.6 + 0.4 * e.b)), yu = e.yur || 0, a = e.adim * 2 * PI, s = Math.sin(a), nf = Math.sin(t * 2.3 + e.f), dok = e.dk < 1.7 ? 1 - e.dk / 1.7 : 0;
    var zf = t * 5.2 + e.f, zp = e.sev > 0.02 ? Math.max(0, Math.sin(zf)) * e.sev * (e.b < 0.75 ? 0.20 : 0.05) : 0, dz = dok > 0 ? Math.abs(Math.sin(e.dk * 5.6)) * 0.42 * Math.sqrt(dok) : 0, dv = davulT < 0.5 && e.sey ? Math.sin(davulT * 2 * PI) * 0.10 : 0;
    var hop = zp + dz + Math.max(0, dv) + ko * Math.abs(Math.sin(a)) * (T.iki ? 0.07 : 0.05), hav = kis(hop * 6, 0, 1); e.hop = hop;
    var cok = (zp + dz > 0 ? 0 : e.sev * Math.max(0, -Math.sin(zf)) * 0.03) + e.ot * 0.01, o = T.ot, B, w, i;
    K[16].identity(); K[16].elements[13] = -cok;
    /* gövde: nefes + koşu salınımı + otlarken öne eğim */
    don(T, 0, rot(o[2] * e.ot + ko * 0.07 * Math.sin(a * (T.iki ? 2 : 1) + 0.6) + (T.iki ? 0.10 * ko : 0) - 0.10 * (dz > 0 ? dok : 0), 0, yu * 0.035 * s + 0.10 * kis(e.don || 0, -1, 1) * ko), 0); B = K[0]; m0.makeScale(1 + 0.018 * nf, 1 + 0.014 * nf, 1); m0.elements[13] = -T.kemik[0][1] * 0.014 * nf; B.multiply(m0);
    don(T, 1, rot(o[0] * e.ot + e.bx * 0.45 + ko * 0.06 * Math.sin(a * 2), e.by * 0.5, 0));
    var cig = e.ot * 0.05 * Math.sin(t * 7 + e.f); don(T, 2, rot(o[1] * e.ot + e.bx * 0.55 + cig + dok * 0.12 * Math.sin(e.dk * 14) - o[2] * 0.3 * e.ot, e.by * 0.5 + 0.02 * nf, (e.ot > 0.5 ? 0 : 0.16 * Math.sin(t * 0.5 + e.f * 1.3) * (1 - yu)) + e.sev * 0.10 * Math.sin(zf * 0.5)));
    /* göz kırpma: sevinince mutlu kısık */
    e.kirpT -= dt; if (e.kirpT < 0) { e.kirp = 0.2; e.kirpT = 2 + 3 * Math.abs(Math.sin(e.f * 9 + t)); } e.kirp = Math.max(0, e.kirp - dt); var kp = Math.max(e.kirp > 0 ? Math.sin(PI * (1 - e.kirp / 0.2)) : 0, dok > 0.1 && e.dk > 0.1 ? 0.55 : 0, e.ot * 0.34) * 2.72;
    don(T, 3, q0.setFromAxisAngle(T.ke[0], -kp)); don(T, 4, q0.setFromAxisAngle(T.ke[1], -kp));
    /* kuyruk: geriden gelir */
    e.kv = yak(e.kv, -(e.don || 0) * 0.16, 6, dt); w = T.kuy * (0.6 + 0.9 * Math.max(e.sev, dok, yu * 0.6)); var hz = 1.6 + 3.4 * Math.max(e.sev, dok), kf = e.kf = (e.kf === undefined ? e.f : e.kf) + dt * hz;
    for (i = 0; i < 3; i++) don(T, 5 + i, rot(0.05 * Math.sin(kf * 0.6 - i) - (i ? 0 : o[2] * 0.8 * e.ot) - 0.05 * ko, e.kv + w * Math.sin(kf - i * 0.75) * (0.7 + 0.25 * i), 0));
    /* bacaklar: ayak yerdeyken geri iter, havadayken dizden toplanır */
    for (i = 0; i < 4; i++) {
      var on = i < 2, f = a + (i === 0 || i === 3 ? 0 : PI) + (ko > 0.5 && !T.iki ? (on ? 0.5 : 0) : 0), ac = T.sal * (0.55 + 0.45 * ko) * yu, sa = -Math.sin(f) * ac, bk = Math.max(0, Math.cos(f)) * (0.55 + 0.75 * ko) * yu, hv = hav * (1 - yu);
      if (T.iki && on) { var el = i ? 1 : -1; don(T, 8 + i, rot(-0.10 + 0.25 * Math.sin(f) * yu - 0.75 * Math.max(dok, e.sev * 0.5) * (0.6 + 0.4 * Math.sin(t * 13 + i)), 0, -el * (0.10 * nf * 0.3 + Math.max(dok, e.sev * 0.6, ko * 0.4) * (0.45 + 0.25 * Math.sin(t * 13))))); don(T, 12 + i, rot(-0.12 + 0.12 * Math.sin(t * 2 + i), 0, 0)); continue; }
      don(T, 8 + i, rot(sa - bk * 0.35 - hv * 0.25 * (on ? 1 : -0.6), 0, 0)); don(T, 12 + i, rot(bk + hv * 0.45 * (on ? 1 : 0.4), 0, 0));
    }
  }
  function guncelle(dt, t, c, hepsi) {
    if (!hazir) return; var kam = c.kamera, kp = kam.position, km = -kp.z, o = DV.durum.oyuncu, kv = DV.durum.trex, i, j, e, T, say = SAY, n = 0, uzak = DV.pc ? 190 : DV.bolum === 3 ? 46 : 62; davulT += dt; say.fill(0);
    kam.updateMatrixWorld(); huni.setFromProjectionMatrix(m0.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    for (i = 0; i < L.length; i++) {
      e = L[i]; T = TUR[e.tur]; var dx = e.x - kp.x, dz = e.z - kp.z, ku = Math.sqrt(dx * dx + dz * dz); e.gr = 0;
      var evdeDegil = Math.abs(e.m - e.m0) + Math.abs(e.d - e.d0) > 0.5; if (!hepsi && ku > uzak + 8 && !evdeDegil) continue;
      kure.center.set(e.x, e.y + 0.7 * e.b, e.z); kure.radius = 2.2 * e.b + (DV.pc ? 5 : 0.6); var ic = huni.intersectsSphere(kure);
      if (!hepsi && !ic && evdeDegil && e.mod !== 'es' && (o.m < e.m0 - 14 || o.m > e.m0 + 60)) { kure.center.set(Y.egri(e.m0) + e.d0, e.y, -e.m0); if (!huni.intersectsSphere(kure)) { eve(e); continue; } } // yerine yalnız kimse görmezken döner
      if (!hepsi && ku > uzak + 8) continue;
      if (dt > 0) dusun(e, dt, t, T, o, kv, km, ic); if (!ic && !hepsi) continue;
      var b = e.b * T.ol * yum(uzak, uzak - 14, ku) * yum(1.0, 2.6, ku); if (b < 0.01 && !hepsi) continue; if (hepsi) b = e.b;
      var h0 = yer(e.x, e.z), sy = Math.sin(e.yon), cy = Math.cos(e.yon), r = 0.42 * e.b, ho = yer(e.x + sy * r, e.z + cy * r), ha = yer(e.x - sy * r, e.z - cy * r), hs = yer(e.x + cy * r * 0.5, e.z - sy * r * 0.5), hg = yer(e.x - cy * r * 0.5, e.z + sy * r * 0.5);
      var pe = Math.atan2(ha - ho, 2 * r), ya = Math.atan2(hs - hg, r), ky = T.iki ? h0 : (ho + ha) / 2; if (dt > 0) { e.eg = yak(e.eg, pe, 10, dt); e.yl = yak(e.yl, ya, 10, dt); } e.y = ky;
      kivir(e, T, t, dt); yazKemik(e.no);
      var eg = T.iki ? 0 : e.eg, yl = T.iki ? 0 : e.yl; q1.setFromEuler(e0.set(eg, e.yon, yl)); j = say[e.tur]++; im[e.tur].setMatrixAt(j, m0.compose(v0.set(e.x, ky - 0.015 + e.hop * e.b, e.z), q1, v1.setScalar(b))); T.sat.setX(j, e.no);
      var tn = iris(e); ren.setRGB(1, 0.94 + 0.06 * tn, 0.90 + 0.10 * ((tn * 7) % 1)); im[e.tur].setColorAt(j, ren);
      q1.setFromEuler(e0.set(e.eg, e.yon, e.yl)); var lr = (e.tur === 3 || e.tur === 4 ? 0.42 : 0.55) * b * (1 - 0.25 * kis(e.hop * 2, 0, 1)); leke.setMatrixAt(n, m0.compose(v0.set(e.x, ky + 0.035, e.z), q1, v1.set(lr * (e.tur === 2 ? 1.25 : 0.9), 1, lr * 1.55))); ren.setRGB((DV.pc ? 0.5 : 0.62) * (1 - 0.5 * kis(e.hop * 2, 0, 1)), 0, 0); leke.setColorAt(n, ren); n++; e.gr = 1;
    }
    for (i = 0; i < 5; i++) if (im[i]) { var q = im[i]; q.count = say[i]; q.visible = say[i] > 0; if (say[i]) { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = T_(i).needsUpdate = true; } }
    leke.count = n; leke.visible = n > 0; if (n) { leke.instanceMatrix.needsUpdate = leke.instanceColor.needsUpdate = true; doku.needsUpdate = true; }
  }
  function T_(i) { return TUR[i].sat; }
  API.dene = function () { return { say: L.filter(function (e) { return e.gr; }).length, L: L }; };
  DV.modul('cevre', { kur: kur }); DV.modul('cevre_son', { guncelle: guncelle }); // kameradan SONRA çalışır: çekim değişince aynı karede doğru yerde çizilir
})();
