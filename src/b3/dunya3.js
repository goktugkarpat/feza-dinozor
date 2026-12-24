/* 3. BÖLÜMÜN YAPILARI: 6 fışkıran su, 5 davul taşı, kor nehir + yarığın kaya eşikleri + yavrunun taşı, sırt yolunda yamaçtan yuvarlanan taşlar, kara kum yaprağı, yavrunun kaydığı yaprak.
   Sahibi: dunya ajanı. Hepsi kodda üretilir (parça araçları: DV.dekor.arac). Yerler DV.yol'dan (ENGEL, KOR). Koca yanardağ: src/yanardag.js (DV.yanardag).
   DV.dunya3.yuzey(x,z)   → davul üstü, gayzer halkası, yarığın eşikleri, yavrunun taşı, köprü olan babanın sırtı; yoksa null. Çöp üretmez.
   DV.dunya3.dag/krater/tikac → DV.yanardag'a yönlenen takma adlar
   DV.dunya3.gayzer[i]    → {no,m,x,y,z,r,h (sütunun şimdiki boyu),faz}; gayzerUst(no) → sütun tepesinin y'si ya da null
   DV.dunya3.davul[i]     → {no,m,x,y,z,r,ust,renk,bas,par}; davulRenk = 5 hex
   DV.dunya3.tas          → {m,d,x,y (üstü),z,r}: yavrunun karşı kıyıda durduğu alçak taş
   DV.dunya3.YUVAR        → öbeklerin kuyruğa vardığı metreler (hıkın ~24 m ötesi); yiginlar[i] = {no,m,hal:'bekle'|'gel'|'uc'|'bitti',u 0..1}. hickirik{etki:'yuvar'} titretir → 'tasGel'{no,x,y,z} yayılır,
                            taşlar önden sekerek iner (≥2,2 sn) → babanın kuyruğunun arkasına (m = baba.m - KUYRUK) varmadan 0,3 sn önce 'yikil'{no,x,y,z,yan:1} → sağa uçuruma uçarlar. Feza'ya ve babaya değmez.
   Dinler: yamacSenlik{faz:'in',sure}|{faz:'kuyruk'} → m 388-418'de renkli taşlar ve yaprak paraşütleri yoldan geçip vadiye iner
   DV.dunya3.kumYaprak    → Group (burnu +Z); yerini ve görünürlüğünü oyuncu.js yazar
   DV.dunya3.kayYaprak    → Group (burnu +Z, tabanı y=0): yavrunun binip kaydığı yaprak; yerini ve görünürlüğünü yavru3.js yazar */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, yum = DV.yum, kar = DV.kar, yaklas = DV.yaklas, PI = Math.PI, A = DV.dekor.arac, GU = DV.goruntu.u;
  var kat = A.kat, kure = A.kure, mat = A.mat, yaprak = A.yaprak, yeni = A.yeniParca;
  var S, C, uzak = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _q2 = new THREE.Quaternion(), _v2 = new THREE.Vector3();
  var DR = ['#ff4d5e', '#ffb52e', '#5fd668', '#38a6ff', '#b06cf5'], KOR = Y.KOR;
  var PC = DV.pc, BUY = PC ? '' : ' transformed *= 1.0 - smoothstep( 66.0, 84.0, distance( cameraPosition.xz, instanceMatrix[ 3 ].xz ) );'; // iPad: uzaktakiler yerden yumuşakça büyüyerek açılır
  var U = { uT: { value: 0 }, uAks: { value: 0 }, uPar: { value: 0 }, uHik: { value: 0 }, uHop: { value: new THREE.Vector4(99, 0, 0, 0) }, uFz: { value: new THREE.Vector3() }, uDin: { value: new THREE.Vector4() }, uYav: { value: new THREE.Vector4() }, uYat: { value: 0 } };
  function yer(m, d) { return Y.yukseklik(Y.egri(m) + d, -m); }
  function V(x, y, z) { return new THREE.Vector3(x, y, z); }
  var NOISE = 'float h21( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }\nfloat gn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y ); }\n';

  /* ---------- malzeme: köşe rengi + kendinden ışık payı (aIsi) ---------- */
  function mal(ad, o, tepeT, tepe, parcaT, parca, dv) {
    var m = new THREE.MeshStandardMaterial(Object.assign({ name: ad, vertexColors: true, roughness: 0.9, metalness: 0 }, o || {}));
    m.onBeforeCompile = function (sh) {
      for (var k in U) sh.uniforms[k] = U[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aIsi; varying float vIsi; varying vec3 vDun; varying vec3 vYr; uniform highp float uT;\n' + (tepeT || '')).replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ); vIsi = aIsi; vYr = position;\n' + (tepe || '') + '\n#ifdef USE_INSTANCING\n vDun = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;\n#else\n vDun = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIsi; varying vec3 vDun; varying vec3 vYr; uniform highp float uT; uniform float uAks; uniform float uPar;\n' + (parcaT || '')).replace('#include <emissivemap_fragment>', parca || 'totalEmissiveRadiance += diffuseColor.rgb * vIsi;');
    };
    m.customProgramCacheKey = function () { return ad; }; DV.goruntu.hazirla(m, Object.assign({ cizgi: 2, tarama: false }, dv || {})); return m;
  }
  function isi(T, v) { T.isi = T.isi || []; var n = T.p.length / 3; while (T.isi.length < n) T.isi.push(v); }
  function bitir(T) { isi(T, 0); var g = A.bitir(T); g.setAttribute('aIsi', new THREE.Float32BufferAttribute(T.isi, 1)); return g; }
  function tek(g, m, golge, m0, m1) { var o = new THREE.Mesh(g, m); o.castShadow = !!golge; o.receiveShadow = true; o.matrixAutoUpdate = false; S.add(o); uzak.push({ o: o, m0: m0, m1: m1 }); return o; }
  function cok(g, m, n, golge, m0, m1) { var o = new THREE.InstancedMesh(g, m, n); o.castShadow = !!golge; o.receiveShadow = true; o.frustumCulled = false; S.add(o); uzak.push({ o: o, m0: m0, m1: m1 }); return o; }
  function boru(T, P, r, renk, n, k) { kat(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n || P.length * 2, r, k || 6, false), renk); }
  function izgara(nu, nv, f, ters) {
    var P = [], I = [], v = V(), i, j; for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { f(i / nu, j / nv, v); P.push(v.x, v.y, v.z); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; if (ters) I.push(a, b, b + 1, a, b + 1, a + 1); else I.push(a, b + 1, b, a, a + 1, b + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function kayaGeo(no, a, b) { // yumuşak köşeli, yamru yumru kaya
    if (!PC) { a = Math.max(8, Math.round((a || 16) * 0.66)); b = Math.max(6, Math.round((b || 11) * 0.66)); }
    var g = new THREE.SphereGeometry(1, a || 16, b || 11), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 3.1 + no) * Math.cos(z * 2.7 - no * 2) + 0.1 * Math.sin(y * 4 + no * 3 + x * 2); k *= 1 - 0.18 * Math.pow(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), 4); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g;
  }
  function dortgen(n) { var g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; }
  function maskeKoru(m, ekle) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = ekle ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m; }

  /* kaya boyası: iki tonlu elle boyanmış lekeler */
  var KAYA_P = 'vec3 kq = vYr * 1.0; float kb = sin( kq.x * 3.1 + sin( kq.y * 4.3 ) * 1.4 ) + sin( kq.z * 3.7 + sin( kq.x * 2.9 + 1.0 ) * 1.3 ); diffuseColor.rgb *= mix( 0.86, 1.1, smoothstep( -0.05, 0.05, kb ) ); totalEmissiveRadiance += diffuseColor.rgb * ( 0.10 + vIsi );';

  /* ================= 1. YANARDAĞ: yanardag.js'e yönlenen takma adlar ================= */
  var DU = { uGunTon: GU.uGunTon || { value: new THREE.Color(1, 1, 1) } }, KR = Y.KRATER || { m: 905, d: 0, r: 12, y: 138 }, KRX = Y.egri(KR.m) + (KR.d || 0);
  var YD = { olcek: 1, k: 0, tikac: { x: KRX, y: (KR.y || 138) + 3, z: -KR.m, r: 8, hal: 'dur' }, agiz: function (v) { return v.set(KRX, KR.y || 138, -KR.m); } };
  function dagBul() { var y = DV.yanardag; return y && y.agiz ? y : YD; }

  /* ================= 2. FIŞKIRAN SULAR ================= */
  var GZ = [], GHAL, GHAV, GSUT, GPAR, aHav, aSut, aPar2, GPAR_N = 0;
  function gayzerKur() {
    Y.engel('gayzer').forEach(function (e, i) { GZ.push({ no: i, m: e.m, x: e.x, y: Y.yukseklik(e.x, e.z), z: e.z, r: e.r, h: 0, v: 0, faz: 'dur', t: 0, fok: 0.12 }); });
    /* traverten: üst üste taşmış, dalgalı kenarlı krem basamaklar */
    var T = yeni(), i, k, pf = [[2.95, -0.5], [2.8, 0.0], [2.62, 0.06], [2.5, 0.05], [2.44, 0.16], [2.28, 0.2], [2.12, 0.18], [2.06, 0.31], [1.9, 0.36], [1.72, 0.35], [1.6, 0.42], [1.47, 0.44], [1.38, 0.38], [1.28, 0.2], [1.2, -0.1]], RN = ['#e3b58a', '#f0cfa2', '#fbe8c6', '#f6dcb2', '#e0a878', '#fbe8c6', '#f6dcb2', '#e0a878', '#fff1d6', '#fbe4bf', '#ffe0c0', '#fff6e4', '#f0c79c', '#7fd8d0', '#4fc4cc'];
    kat(T, izgara(pf.length - 1, PC ? 60 : 32, function (u, w, v) { var j = Math.round(u * (pf.length - 1)), q = pf[j], a = w * PI * 2, d = j < 12 ? 1 + (0.05 * Math.sin(a * 5 + j * 0.25) + 0.028 * Math.sin(a * 11 + j)) * yum(1.2, 2.2, q[0]) : 1; v.set(Math.sin(a) * q[0] * d, q[1], Math.cos(a) * q[0] * d); }, false), function (x, y, z) { var q = Math.hypot(x, z), b = 0, e = 9; for (var j = 0; j < pf.length; j++) { var f = Math.abs(pf[j][0] - q) * 0.6 + Math.abs(pf[j][1] - y); if (f < e) { e = f; b = j; } } return RN[b]; }); isi(T, 0.12);
    var r = DV.rasgele(5); for (i = 0; i < 16; i++) { var a = r() * 6.28, q = 2.5 + r() * 0.6; kure(T, ['#ffe9c8', '#f3c795', '#9fe0d6'][i % 3], Math.sin(a) * q, 0.05, Math.cos(a) * q, 0.12 + r() * 0.16, 0.09 + r() * 0.08, 0.13 + r() * 0.12, 8, 5, 0, a, 0); } isi(T, 0.1);
    GHAL = cok(bitir(T), mal('d3_traverten', {}, '', BUY, '', `float tq = length( vYr.xz ); if ( tq < 3.3 && vIsi > 0.11 ) { float ta = atan( vYr.x, vYr.z ), td = 1.0 + ( 0.05 * sin( ta * 5.0 + 1.0 ) + 0.028 * sin( ta * 11.0 + 4.0 ) ) * smoothstep( 1.2, 2.2, tq ), q = tq / td + 0.012 * sin( ta * 37.0 ), te = fwidth( q ) + 0.006;
      vec3 tc = vec3( 0.93, 0.72, 0.46 ); float kb = sin( ta * 7.0 + tq * 5.0 ) + sin( ta * 17.0 - tq * 9.0 ); tc *= mix( 1.0, 0.90, smoothstep( 0.7, 0.8, kb ) );
      for ( int i = 0; i < 3; i ++ ) { float r = i == 0 ? 2.50 : i == 1 ? 2.12 : 1.70; float u = q - r; vec3 dk = mix( vec3( 0.62, 0.23, 0.11 ), vec3( 0.80, 0.38, 0.18 ), smoothstep( 0.05, 0.06, u + 0.02 * sin( ta * 23.0 + float( i ) * 2.0 ) ) ); tc = mix( tc, dk, smoothstep( -te, te, u ) * ( 1.0 - smoothstep( 0.15 - te, 0.15 + te, u + 0.035 * sin( ta * 19.0 + float( i ) ) ) ) ); tc = mix( tc, vec3( 1.0, 0.93, 0.76 ), smoothstep( -0.09 - te, -0.09, u ) * ( 1.0 - smoothstep( -te, te, u ) ) ); tc = mix( tc, vec3( 0.20, 0.07, 0.07 ), 0.8 * ( 1.0 - smoothstep( te, te * 2.2, abs( u - 0.004 ) ) ) ); }
      tc = mix( tc, vec3( 0.20, 0.66, 0.66 ), 1.0 - smoothstep( 1.40, 1.44, q ) ); diffuseColor.rgb = tc; } totalEmissiveRadiance += diffuseColor.rgb * 0.05;`), GZ.length, PC, 128, 330); GZ.forEach(function (e, i) { var nx = (Y.yukseklik(e.x - 1.5, e.z) - Y.yukseklik(e.x + 1.5, e.z)) / 3, nz = (Y.yukseklik(e.x, e.z - 1.5) - Y.yukseklik(e.x, e.z + 1.5)) / 3; _q.setFromUnitVectors(_v.set(0, 1, 0), _p.set(nx, 1, nz).normalize()); _q2.setFromAxisAngle(_v.set(0, 1, 0), i * 1.7); GHAL.setMatrixAt(i, _m.compose(_p.set(e.x, e.y - 0.02, e.z), _q.multiply(_q2), _s.setScalar(1))); });
    /* havuz yüzeyi: turkuaz halkalar, fokurtu kabarcıkları */
    var fog = function (o) { return Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), o); };
    var gh = new THREE.InstancedBufferGeometry(), c0 = new THREE.RingGeometry(0.001, 1.42, 36, 5).rotateX(-PI / 2); gh.setAttribute('position', c0.attributes.position); gh.setIndex(c0.index); gh.instanceCount = GZ.length;
    gh.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array([].concat.apply([], GZ.map(function (e) { return [e.x, e.y + 0.3, e.z]; }))), 3)); aHav = new THREE.InstancedBufferAttribute(new Float32Array(GZ.length * 3), 3); aHav.setUsage(THREE.DynamicDrawUsage); gh.setAttribute('aG', aHav);
    GHAV = new THREE.Mesh(gh, new THREE.ShaderMaterial({ name: 'd3_havuz', fog: true, uniforms: fog({ uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: 'attribute vec3 aY; attribute vec3 aG; varying vec2 vQ; varying vec3 vG; uniform float uT;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xz; vG = aG; float q = length( position.xz ); vec3 p = position' + (PC ? '' : ' * ( 1.0 - smoothstep( 66.0, 84.0, distance( cameraPosition.xz, aY.xz ) ) )') + ' + aY; p.y += aG.x * 0.16 * sin( q * 9.0 - uT * 9.0 ) * ( 1.0 - smoothstep( 0.6, 1.42, q ) ) + aG.x * aG.x * 0.62 * exp( -q * q * 3.2 ) * ( 0.62 + 0.38 * sin( uT * 13.0 ) ); vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec2 vQ; varying vec3 vG; uniform float uT; uniform vec3 uGunTon;\n#include <common>\n#include <fog_pars_fragment>\n' + NOISE + 'void main(){ float q = length( vQ ), w = 0.07 * sin( atan( vQ.x, vQ.y ) * 5.0 + uT * 0.7 ); vec3 c = mix( vec3( 0.03, 0.34, 0.52 ), vec3( 0.06, 0.62, 0.72 ), smoothstep( 0.30, 0.36, q + w ) ); c = mix( c, vec3( 0.28, 0.86, 0.80 ), smoothstep( 0.78, 0.84, q + w ) ); c = mix( c, vec3( 0.90, 1.0, 0.86 ), smoothstep( 1.16, 1.21, q + w * 0.6 ) ); float h = fract( q * 1.4 - uT * 0.55 ); c = mix( c, vec3( 0.75, 1.0, 0.96 ), ( 0.25 + 0.5 * vG.x ) * smoothstep( 0.80, 0.86, h ) * ( 1.0 - smoothstep( 0.93, 0.98, h ) ) ); vec2 u = vQ * 3.6, ic = floor( u ); float s = h21( ic + floor( vG.y + 0.5 ) * 7.0 ), f = fract( uT * ( 0.5 + s * 0.6 ) + vG.z + s * 9.0 ), d = length( fract( u ) - 0.5 - 0.2 * ( vec2( s, fract( s * 17.0 ) ) - 0.5 ) ), rr = 0.40 * f; float kb = ( 1.0 - smoothstep( rr, rr + 0.05, d ) ) * step( 1.0 - ( 0.30 + 0.6 * vG.x ), fract( s * 31.0 ) ) * ( 1.0 - step( 0.93, f ) ); c = mix( c, vec3( 0.86, 1.0, 1.0 ), kb * 0.85 ); c = mix( c, vec3( 0.10, 0.62, 0.70 ), kb * ( 1.0 - smoothstep( rr * 0.55, rr * 0.75, d ) ) * 0.5 ); { float kg = smoothstep( 0.35, 0.9, vG.x ), an = atan( vQ.x, vQ.y ), kk = q + 0.10 * sin( an * 6.0 + uT * 5.0 ) + 0.06 * sin( an * 11.0 - uT * 7.0 ) + 0.10 * sin( uT * 9.0 ); c = mix( c, vec3( 0.62, 0.93, 1.0 ), kg * smoothstep( 1.12, 1.06, kk ) * smoothstep( 0.22, 0.28, kk ) ); float kf = gn( vec2( an * 2.6 + q * 2.0, q * 6.5 - uT * 3.2 ) ); c = mix( c, vec3( 1.0 ), kg * smoothstep( 1.02, 0.96, kk ) * smoothstep( 0.44, 0.50, kf ) ); c = mix( c, vec3( 0.30, 0.80, 0.90 ), kg * smoothstep( 1.0, 0.9, kk ) * smoothstep( 0.27, 0.22, kf ) ); } c *= mix( vec3( 1.0 ), uGunTon, 0.6 ); gl_FragColor = vec4( c, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }));
    GHAV.frustumCulled = false; S.add(GHAV); uzak.push({ o: GHAV, m0: 128, m1: 330 });
    /* sütun: alttan üste akan su, tepede şemsiye gibi açılıp dökülen taç */
    var ks = [[0.62, 0], [0.5, 0.12], [0.46, 0.4], [0.5, 0.7], [0.62, 0.86], [0.84, 0.95], [1.08, 0.985], [1.3, 0.955], [1.47, 0.87], [1.58, 0.74], [1.64, 0.58]], gl = new THREE.LatheGeometry(ks.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), DV.pc ? 84 : 44), gs = new THREE.InstancedBufferGeometry(), tb = [], w = ks.length; for (i = 0; i < gl.attributes.position.count; i++) tb.push((i % w) / (w - 1));
    gs.setAttribute('position', gl.attributes.position); gs.setAttribute('aU', new THREE.Float32BufferAttribute(tb, 1)); gs.setIndex(gl.index); gs.instanceCount = GZ.length; gs.setAttribute('aY', gh.attributes.aY); aSut = new THREE.InstancedBufferAttribute(new Float32Array(GZ.length * 2), 2); aSut.setUsage(THREE.DynamicDrawUsage); gs.setAttribute('aG', aSut);
    GSUT = new THREE.Mesh(gs, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_sutun', fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: fog({ uFz: U.uFz, uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: 'attribute vec3 aY; attribute vec2 aG; attribute float aU; varying vec3 vK; varying vec3 vYa; varying float vYk; uniform float uT; uniform vec3 uFz;\n#include <fog_pars_vertex>\nvoid main(){ float h = aG.x, a = atan( position.x, position.z ), kc = smoothstep( 0.2, 1.6, h ); float q = length( position.xz ); float yc = smoothstep( 5.0, 13.0, length( aY.xz - cameraPosition.xz ) ), ub = 1.0 - smoothstep( 1.4, 2.6, length( aY.xz - uFz.xz ) ); q = mix( min( q, 0.6 ), q, kc ); q = mix( q, min( q, 0.62 + ( q - 0.62 ) * 0.72 ), max( 1.0 - yc, ub ) ); q *= 1.0 + 0.55 * ( 1.0 - smoothstep( 0.0, 0.16, aU ) ) * kc; vYk = aG.y; q *= 1.0 + 0.10 * sin( a * 7.0 + aU * 9.0 - uT * 13.0 ) + 0.06 * sin( a * 3.0 - uT * 8.0 ); float y = position.y * h; y += kc * ( 0.10 * sin( a * 6.0 + uT * 9.0 ) - 0.16 * ( 0.5 + 0.5 * sin( a * 5.0 + 1.5 * sin( uT * 2.0 ) ) ) * smoothstep( 0.6, 1.0, aU ) ) * smoothstep( 0.5, 0.9, aU ); vec3 p = aY + vec3( sin( a ) * q, y, cos( a ) * q ) * step( 0.02, h ); vK = vec3( a, aU, h ); vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); { vec3 fk = uFz + vec3( 0.0, 0.8, 0.0 ) - cameraPosition, fv = p - cameraPosition; float L2 = max( dot( fk, fk ), 0.01 ), ft = dot( fv, fk ) / L2; vYa = vec3( length( fv ), ft, length( fv - fk * clamp( ft, 0.0, 1.0 ) ) ); } gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec3 vK; varying vec3 vYa; varying float vYk; uniform float uT; uniform vec3 uGunTon;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ if ( vK.z < 0.03 ) discard; float gor; { gor = min( smoothstep( 1.6, 5.0, vYa.x ), max( smoothstep( 0.7, 1.5, vYa.z ), smoothstep( 0.80, 0.95, vYa.y ) ) ); } float a = vK.x, u = vK.y; float s = sin( a * 6.0 + 2.2 * sin( u * 7.0 - uT * 9.0 ) + sin( a * 3.0 ) ) + 0.7 * sin( a * 13.0 + u * 5.0 - uT * 5.0 ), y = sin( u * 17.0 - uT * 15.0 + 1.5 * sin( a * 4.0 ) ); vec3 c = mix( vec3( 0.05, 0.52, 0.76 ), vec3( 0.24, 0.78, 0.90 ), smoothstep( -0.65, -0.55, s ) ); c = mix( c, vec3( 0.93, 1.0, 1.0 ), smoothstep( 0.25, 0.35, s + 0.55 * y + 1.0 * smoothstep( 0.6, 0.9, u ) ) ); float ic = abs( fract( ( a + 0.05 * sin( u * 9.0 - uT * 6.0 ) ) * 7.0 / 3.14159 + 0.12 * sin( u * 5.0 ) ) - 0.5 ) * 2.0, cw = fwidth( a ) * 2.5 + 0.05; c = mix( c, vec3( 0.20, 0.70, 0.86 ), 0.55 * ( 1.0 - smoothstep( cw * 0.6, cw * 1.6, ic ) ) * smoothstep( 0.2, 0.5, fract( u * 2.0 - uT * 1.6 + 0.37 * floor( a * 7.0 / 3.14159 ) ) ) ); float kp = sin( a * 9.0 + 2.0 * sin( u * 11.0 - uT * 3.0 ) ) + sin( u * 34.0 - uT * 7.0 + 2.0 * sin( a * 5.0 ) ); float ka = smoothstep( 0.40, 0.62, u + 0.045 * kp ); c = mix( c, vec3( 0.80, 0.96, 1.0 ), 0.8 * ka ); c = mix( c, vec3( 1.0 ), ka * smoothstep( -0.3, 0.1, kp ) ); c = mix( c, vec3( 0.80, 0.96, 1.0 ), 1.0 - smoothstep( 0.10, 0.13, u + 0.030 * sin( a * 5.0 + uT * 6.0 ) + 0.015 * sin( a * 11.0 - uT * 9.0 ) ) ); c = mix( c, vec3( 1.0 ), 1.0 - smoothstep( 0.06, 0.08, u + 0.022 * sin( a * 7.0 - uT * 7.0 ) ) ); { float kn = abs( fract( u * 3.0 - uT * 2.4 + 0.28 * sin( a * 3.0 ) + 0.1 * sin( a * 8.0 ) ) - 0.5 ); c = mix( c, vec3( 0.97, 1.0, 1.0 ), 0.75 * ( 1.0 - smoothstep( 0.05, 0.09, kn ) ) * smoothstep( 0.1, 0.4, sin( a * 6.0 + u * 8.0 ) ) ); } float ke = 0.88 + 0.09 * sin( a * 5.0 + 1.3 * sin( uT * 1.7 ) ) + 0.05 * sin( a * 11.0 - uT * 2.0 ), al = 1.0 - smoothstep( ke - 0.16, ke + 0.05, u ); vec2 dg = vec2( a * 5.0, u * 13.0 - uT * 5.0 ); dg.x += 0.5 * mod( floor( dg.y ), 2.0 ); float dm = 1.0 - smoothstep( 0.20, 0.30, length( fract( dg ) - 0.5 ) ); al = max( al, dm * 0.9 * ( 1.0 - smoothstep( ke + 0.02, ke + 0.20, u ) ) ); al *= mix( 0.90, 0.98, max( smoothstep( 0.25, 0.35, s + 0.55 * y ), ka ) ) * mix( 0.80, 1.0, smoothstep( 3.0, 7.0, vYa.x ) ) * gor * ( 1.0 - 0.66 * vYk ); if ( al < 0.01 ) discard; c *= mix( vec3( 1.0 ), uGunTon, 0.6 ); gl_FragColor = vec4( c * 0.98, al );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }))); GSUT.renderOrder = 5;
    GSUT.frustumCulled = false; S.add(GSUT); uzak.push({ o: GSUT, m0: 150, m1: 330 });
    /* damla + buhar (tek çizim): aK = tohum, tohum, tür (0 damla, 1 buhar) */
    var nD = DV.pc ? 30 : 16, nB = DV.pc ? 9 : 6, nK = PC ? 22 : 13, n = GZ.length * (nD + nB + nK), g = dortgen(n), K = [], Yr = []; aPar2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); aPar2.setUsage(THREE.DynamicDrawUsage);
    GZ.forEach(function (e) { for (k = 0; k < nD + nB + nK; k++) { K.push(r(), r(), k < nD ? 0 : k < nD + nB ? 1 : 2); Yr.push(e.x, e.y + 0.3, e.z); } }); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 3)); g.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array(Yr), 3)); g.setAttribute('aG', aPar2); GPAR_N = nD + nB + nK;
    GPAR = new THREE.Mesh(g, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_serpinti', transparent: true, depthWrite: false, fog: true, uniforms: fog({ uFz: U.uFz, uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: `attribute vec3 aY; attribute vec3 aK; attribute vec3 aG; varying vec2 vQ; varying vec3 vK; uniform float uT; uniform vec3 uFz;
        #include <fog_pars_vertex>
        void main(){ vQ = position.xy; float a = aK.x * 6.2832, h = aG.x; vec3 p = aY; float b, g;
          if ( aK.z < 0.5 ) { float s = 1.05 + 0.35 * aK.y, f = fract( uT * 0.95 * s + aK.y * 13.0 + aK.x * 5.0 ), t = f * 1.15, v = 1.1 + 1.9 * aK.y; p += vec3( sin( a ) * ( 0.7 + v * t ), h + 1.7 * t * ( 0.7 + aK.x ) - 4.9 * t * t * 1.25, cos( a ) * ( 0.7 + v * t ) ); g = smoothstep( 1.2, 2.6, h ) * step( 0.0, p.y - aY.y + 0.3 ); b = ( 0.05 + 0.085 * fract( aK.x * 7.3 ) ) * g; vK = vec3( 0.0, 1.0, 0.0 ); }
          else if ( aK.z > 1.5 ) { float f = fract( uT * ( 0.55 + 0.5 * aK.y ) + aK.x * 9.0 ), q = 0.45 + 0.95 * f; if ( fract( aK.x * 23.0 ) < 0.42 ) { /* dipteki köpük halkası: fokurdarken de kaynar */ q = 0.35 + 1.0 * f; p += vec3( sin( a ) * q, 0.10 + 0.55 * sin( 3.14 * f ) * ( 0.6 + aK.y ) * aG.y, cos( a ) * q ); b = ( 0.13 + 0.15 * aK.y ) * smoothstep( 0.0, 0.25, f ) * ( 1.0 - smoothstep( 0.6, 1.0, f ) ) * smoothstep( 0.35, 0.8, aG.y ); vK = vec3( 2.0, 0.97, aK.y * 6.0 ); } else { p += vec3( sin( a ) * q, h * ( 0.99 - 0.34 * f * f ) - 0.04, cos( a ) * q ); b = ( 0.17 + 0.17 * aK.y ) * smoothstep( 0.0, 0.2, f ) * ( 1.0 - 0.75 * smoothstep( 0.5, 1.0, f ) ) * smoothstep( 0.5, 1.4, h ); vK = vec3( 2.0, 0.97 * mix( 0.75, 1.0, smoothstep( 4.0, 9.0, length( p - cameraPosition ) ) ), aK.y * 6.0 ); } b *= 1.0 - 0.55 * aG.z; vK.y *= 1.0 - 0.4 * aG.z; }
          else { float f = fract( uT * ( 0.10 + 0.05 * aK.y ) + aK.x * 7.0 ), yk = 0.25 + f * ( 2.4 + 1.6 * aG.y ); p += vec3( sin( a ) * ( 0.35 + f * 1.0 ) + f * f * 1.2, yk, cos( a ) * ( 0.35 + f * 1.0 ) ); b = ( 0.45 + 1.2 * f ) * smoothstep( 0.0, 0.15, f ); vK = vec3( 1.0, ( 0.26 + 0.30 * aG.y ) * ( 1.0 - 0.9 * smoothstep( 0.6, 1.6, h ) ) * smoothstep( 0.0, 0.2, f ) * ( 1.0 - smoothstep( 0.45, 1.0, f ) ) * ( 1.0 - 0.7 * aG.z ), aK.y * 6.0 ); }
          vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); mvPosition.xy += position.xy * b * vec2( 1.0, aK.z < 0.5 ? 1.25 : 0.85 ); { vec3 fk = uFz + vec3( 0.0, 0.8, 0.0 ) - cameraPosition, fv = p - cameraPosition; float ft = clamp( dot( fv, fk ) / max( dot( fk, fk ), 0.01 ), 0.0, 1.0 ); if ( aK.z < 1.5 ) vK.y *= smoothstep( b + 0.5, b + 1.7, length( fv - fk * ft ) ); } vK.y *= smoothstep( 1.0, 3.2, -mvPosition.z ); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `varying vec2 vQ; varying vec3 vK; uniform float uT; uniform vec3 uGunTon;
        #include <common>
        #include <fog_pars_fragment>
        void main(){ float q = length( vQ ), a; vec3 c;
          if ( vK.x < 0.5 ) { a = 1.0 - smoothstep( 0.86, 0.98, q ); c = mix( vec3( 0.30, 0.80, 0.92 ), vec3( 0.92, 1.0, 1.0 ), smoothstep( -0.1, 0.1, vQ.y + vQ.x * 0.4 ) ); }
          else if ( vK.x > 1.5 ) { a = 1.0 - smoothstep( 0.80, 0.96, q ); c = mix( vec3( 0.34, 0.78, 0.92 ), vec3( 1.0 ), smoothstep( -0.32, -0.14, vQ.y + 0.35 * vQ.x - 0.25 * vQ.x * vQ.x ) ); }
          else { float an = atan( vQ.x, vQ.y ), k = 0.80 + 0.10 * sin( an * 5.0 + vK.z ) + 0.05 * sin( an * 9.0 - vK.z * 2.0 + uT ); a = 1.0 - smoothstep( k - 0.35, k, q ); c = mix( vec3( 0.80, 0.86, 1.0 ), vec3( 1.0 ), smoothstep( -0.25, 0.1, vQ.y - 0.3 * vQ.x ) ); }
          a *= vK.y; if ( a < 0.01 ) discard; c *= mix( vec3( 1.0 ), uGunTon, 0.6 ); gl_FragColor = vec4( c, a );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` }))); GPAR.frustumCulled = false; GPAR.renderOrder = 6; S.add(GPAR); uzak.push({ o: GPAR, m0: 150, m1: 330 });
    DV.on('gayzer', function (v) { var e = GZ[v.no]; if (!e) return; e.t = 0; if (v.faz === 'fokur') e.bin = 0; e.faz = v.faz === 'fokur' || v.faz === 'fisk' ? v.faz : 'in'; e.baba = v.kim === 'baba'; e.su = 0; });
    /* dağ hıklayınca kenardaki, kimsenin yakınında olmadığı sular kısa kısa fışkırır (yalnız görüntü) */
    DV.on('hickirik', function (v) { if (!v || v.etki !== 'su') return; var o = DV.durum.oyuncu, tr = DV.durum.trex, n = 0; for (var i = 0; i < GZ.length && n < 3; i++) { var e = GZ[i]; if (e.faz !== 'dur' || Math.hypot(e.x - o.x, e.z - o.z) < 9 || tr.hal !== 'yok' && Math.hypot(e.x - tr.x, e.z - tr.z) < 7) continue; e.faz = 'fokur'; e.t = -0.25 * n++; e.su = 1; e.baba = false; e.bin = 0; } });
  }
  function gayzerGuncelle(dt, t) {
    if (!GSUT.visible) return; var o = DV.durum.oyuncu, gy = DV.durum.gayzerY, i, k, e, tr = DV.durum.trex;
    for (i = 0; i < GZ.length; i++) {
      e = GZ[i]; e.t += dt; var dx = o.x - e.x, dz = o.z - e.z, ust = !e.baba && dx * dx + dz * dz < 5.3, hd = 0, fh = 0.12 + 0.08 * Math.sin(t * 0.8 + i * 2), yk = typeof gy === 'number' ? gy : o.y;
      if (e.faz === 'fokur') { fh = e.t < 0 ? 0.3 : 1; hd = e.t < 0 ? 0 : 0.45 + 0.30 * Math.sin(t * 15) + 0.35 * Math.max(0, Math.sin(t * 6.3 + i)); if (e.su && e.t > 0.7) { e.faz = 'fisk'; e.t = 3.2; } else if (e.t > 1.6) e.faz = 'dur'; }
      else if (e.faz === 'fisk') { fh = 1; hd = 3.6 + 0.18 * Math.sin(t * 9); if (ust) hd = Math.max(0.3, yk - e.y - 0.12); else if (e.baba || e.yak > 0.5) hd = kis((tr.kalk || 0) + 0.45, 1.6, 3); else if (e.su) hd = 2.3 + 0.5 * (i % 3); if (ust) e.bin = t; else if (!e.baba && e.bin && t - e.bin > 0.35 && t - e.bin < 9) { e.faz = 'in'; e.t = 0; e.bin = 0; } if (e.t > (e.baba && tr.kalk > 0.15 ? 9 : 5)) { e.faz = 'in'; e.t = 0; } }
      else if (e.faz === 'in') { fh = 0.6; if (e.t > 1.2) e.faz = 'dur'; if (ust && typeof gy === 'number') hd = Math.max(0, gy - e.y - 0.4); if (e.baba && tr.kalk > 0.1) hd = tr.kalk + 0.3; }
      if (e.faz === 'fisk' && ust) { e.h = yaklas(e.h, hd, 18, dt); e.v = 0; } else { if (e.faz === 'in' && !ust && !e.baba) { e.v = Math.min(e.v, -7); } e.v += ((hd - e.h) * 60 - e.v * 11) * dt; e.h = Math.max(0, e.h + e.v * dt); if (e.h === 0) e.v = 0; }
      e.fok = yaklas(e.fok, fh, 7, dt); var tx = tr.x - e.x, tz = tr.z - e.z; e.yak = yaklas(e.yak || 0, tr.hal === 'yok' ? 0 : 1 - yum(2.8, 4.4, Math.sqrt(tx * tx + tz * tz)), 7, dt); e.fz = ((e.fz || 0) + dt * e.fok) % 1; aHav.setXYZ(i, e.fok, i, e.fz); aSut.setXY(i, e.h < 0.05 ? 0 : e.h, e.yak); for (k = 0; k < GPAR_N; k++) aPar2.setXYZ(i * GPAR_N + k, e.h, e.fok, e.yak); // baba yakınken su seyrelir: gövdesi beyaza boyanmaz
    }
    aHav.needsUpdate = aSut.needsUpdate = aPar2.needsUpdate = true;
  }

  /* ================= 3. DAVUL TAŞLARI ================= */
  var DL = [], DM, aDb, aHl, DH = 0.62, HL, tur = { sira: [], i: 0, cal: false };
  function davulKur() {
    Y.engel('davul').forEach(function (e, i) { var y = Y.yukseklik(e.x, e.z); DL.push({ no: i, m: e.m, x: e.x, y: y, z: e.z, r: e.r, ust: y + DH, renk: new THREE.Color(DR[i]), bas: 0, v: 0, par: 0, hal: 9 }); });
    /* aIsi: 0 gövde · 1 örnek renginde (deri) */
    var T = yeni(), i, k, a, R = 1.35;
    A.torna(T, [[R * 1.02, -0.35], [R * 1.1, 0.02], [R * 1.12, 0.16], [R * 1.04, 0.32], [R * 0.98, 0.46], [R * 1.0, DH - 0.07]], '#a08ca8', PC ? 40 : 28); var gv = T.p.length / 3; isi(T, 0.08);
    kat(T, izgara(PC ? 7 : 5, PC ? 40 : 28, function (u, w, v) { var q = u * R * 1.03, a = w * PI * 2; v.set(Math.sin(a) * q, DH + 0.05 * (1 - u * u), Math.cos(a) * q); }, true), '#ffffff'); isi(T, 1);
    A.torna(T, [[R * 1.035, DH - 0.19], [R * 1.06, DH - 0.17], [R * 1.07, DH - 0.05], [R * 1.03, DH]], '#ffffff', PC ? 40 : 28); isi(T, 1); // derinin yandan sarkan ağzı
    kat(T, new THREE.TorusGeometry(R * 1.055, 0.05, PC ? 7 : 4, PC ? 44 : 28).rotateX(PI / 2), '#f3d9a0', mat(0, DH - 0.12, 0, 0, 0, 0, 1)); isi(T, 0.12);
    for (i = 0; i < 14; i++) { a = i / 14 * PI * 2; var b = a + PI / 14, n2 = a + PI * 2 / 14; [[a, b], [n2, b]].forEach(function (u) { boru(T, [V(Math.sin(u[0]) * R * 1.07, DH - 0.14, Math.cos(u[0]) * R * 1.07), V(Math.sin((u[0] + u[1]) / 2) * R * 1.1, 0.3, Math.cos((u[0] + u[1]) / 2) * R * 1.1), V(Math.sin(u[1]) * R * 1.13, 0.12, Math.cos(u[1]) * R * 1.13)], 0.026, '#f3d9a0', PC ? 4 : 2, PC ? 5 : 3); }); kure(T, '#8a5a3a', Math.sin(b) * R * 1.14, 0.1, Math.cos(b) * R * 1.14, 0.065, 0.065, 0.065, PC ? 7 : 5, PC ? 5 : 3); } isi(T, 0.1);
    for (i = 0; i < 9; i++) { a = i * 0.698 + 0.3; kure(T, i % 2 ? '#8ed63f' : '#57b33c', Math.sin(a) * R * 1.13, -0.02, Math.cos(a) * R * 1.13, 0.26, 0.12, 0.2, 9, 5, 0, a, 0); for (k = 0; k < 2; k++) yaprak(T, k ? '#6fc23e' : '#a4e04a', Math.sin(a) * R * 1.14, 0.02, Math.cos(a) * R * 1.14, 0.09, 0.36, a + (k - 0.5), 0.5); } isi(T, 0.12);
    var g = bitir(T); g.setAttribute('aRk', new THREE.InstancedBufferAttribute(new Float32Array(15), 3)); aDb = new THREE.InstancedBufferAttribute(new Float32Array(15), 3); aDb.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDb', aDb);
    DL.forEach(function (e, i) { g.attributes.aRk.setXYZ(i, e.renk.r, e.renk.g, e.renk.b); });
    DM = cok(g, mal('d3_davul', { roughness: 0.75 }, 'attribute vec3 aRk; attribute vec3 aDb; varying vec3 vRk; varying vec3 vDb;', 'vRk = aRk; vDb = aDb; { float dq = length( position.xz ), de = step( 0.5, aIsi ); transformed.y -= aDb.x * ( 0.30 * max( 0.0, 1.0 - dq * dq / 1.93 ) * de + 0.16 * smoothstep( 0.0, 0.62, position.y ) ); transformed.xz *= 1.0 + aDb.x * 0.09 * sin( 3.1416 * clamp( position.y / 0.62, 0.0, 1.0 ) ); transformed.y += de * aDb.y * 0.022 * sin( dq * 9.0 - uT * 26.0 ) * ( 1.0 - smoothstep( 0.4, 1.4, dq ) ); }' + BUY, 'varying vec3 vRk; varying vec3 vDb;',
      `if ( vIsi > 0.5 ) { float q = length( vYr.xz ) / 1.35, a = atan( vYr.x, vYr.z ), n = floor( vDb.z + 1.5 ); vec3 kr = mix( vRk, vec3( 1.0, 0.94, 0.78 ), 0.80 ); vec3 c = vRk;
          c = mix( c, kr, smoothstep( 0.70, 0.72, q ) * ( 1.0 - smoothstep( 0.76, 0.78, q ) ) ); float zz = abs( fract( a * 14.0 / 6.2832 ) - 0.5 ) * 2.0; c = mix( c, kr, ( 1.0 - smoothstep( 0.0, 0.05, abs( q - 0.89 - 0.05 * ( zz * 2.0 - 1.0 ) ) - 0.012 ) ) * step( q, 1.0 ) );
          float rs = 1.0; for ( int i = 0; i < 5; i ++ ) { if ( float( i ) >= n ) break; float t = float( i ) / n * 6.2832 + 0.4; vec2 o = n < 1.5 ? vec2( 0.0 ) : vec2( sin( t ), cos( t ) ) * ( n < 3.5 ? 0.27 : 0.36 ); rs = min( rs, length( vYr.xz / 1.35 - o ) - ( n < 1.5 ? 0.26 : n < 3.5 ? 0.17 : 0.135 ) ); } c = mix( c, kr, 1.0 - smoothstep( -0.01, 0.01, rs ) );
          c *= 1.0 - 0.10 * smoothstep( 0.45, 0.55, sin( vYr.x * 7.0 + sin( vYr.z * 5.0 ) * 1.6 ) * sin( vYr.z * 6.0 ) );
          diffuseColor.rgb = c; totalEmissiveRadiance += c * ( 0.14 + vDb.y * 0.95 ) + vec3( 1.0, 0.95, 0.8 ) * vDb.y * 0.10; }
        else { if ( vIsi < 0.09 ) { float sa = atan( vYr.x, vYr.z ), sl = sin( sa * 7.0 + vYr.y * 9.0 ) + sin( sa * 12.0 ); diffuseColor.rgb = mix( mix( vec3( 0.34, 0.25, 0.40 ), vec3( 0.46, 0.36, 0.52 ), smoothstep( 0.5, 0.6, sl ) ), vec3( 0.17, 0.12, 0.24 ), 1.0 - smoothstep( 0.04, 0.07, vYr.y + 0.02 * sin( sa * 9.0 ) ) ); } totalEmissiveRadiance += diffuseColor.rgb * vIsi + vRk * vDb.y * 0.22 * smoothstep( 0.0, 0.5, vYr.y ); }`), 5, true, 214, 400); if (!PC) { var gn_ = g.attributes.position.count; DM.onBeforeShadow = function () { g.setDrawRange(0, gv); }; DM.onAfterShadow = function () { g.setDrawRange(0, gn_); }; } // iPad'de gölgeye yalnız gövde çizilir
    DL.forEach(function (e, i) { DM.setMatrixAt(i, _m.compose(_p.set(e.x, e.y, e.z), _q.setFromEuler(_e.set(0, i * 1.1, 0)), _s.setScalar(1))); });
    /* yerdeki renkli hale (0) ve ses dalgası halkası (1) */
    var n = 10, g2 = dortgen(n), YR = [], RK = [], TU = []; DL.forEach(function (e) { YR.push(e.x, e.y + 0.12, e.z, e.x, e.ust + 0.12, e.z); RK.push(e.renk.r, e.renk.g, e.renk.b, e.renk.r, e.renk.g, e.renk.b); TU.push(0, 1); }); g2.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array(YR), 3)); g2.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(RK), 3)); g2.setAttribute('aTu', new THREE.InstancedBufferAttribute(new Float32Array(TU), 1)); aHl = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); aHl.setUsage(THREE.DynamicDrawUsage); g2.setAttribute('aG', aHl);
    HL = new THREE.Mesh(g2, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_davulhale', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20,
      vertexShader: 'attribute vec3 aY; attribute vec3 aR; attribute float aTu; attribute vec2 aG; varying vec2 vQ; varying vec3 vR; varying vec2 vG; void main(){ vQ = position.xy; vR = aR; vG = vec2( aTu, aG.x ); gl_Position = projectionMatrix * viewMatrix * vec4( aY + vec3( position.x, 0.0, -position.y ) * aG.y, 1.0 ); }',
      fragmentShader: 'varying vec2 vQ; varying vec3 vR; varying vec2 vG;\n#include <common>\nvoid main(){ float q = length( vQ ), a = vG.x < 0.5 ? pow( max( 0.0, 1.0 - q ), 1.5 ) * 1.3 : smoothstep( 0.78, 0.86, q ) * ( 1.0 - smoothstep( 0.94, 1.0, q ) ); gl_FragColor = vec4( mix( vR, vec3( 1.0 ), 0.25 ), a * vG.y );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), true)); HL.frustumCulled = false; HL.renderOrder = 6; S.add(HL); uzak.push({ o: HL, m0: 200, m1: 400 });
    DV.on('davul', function (v) { var e = DL[v.no]; if (!e) return; e.v += v.kim === 'baba' ? 6 : 9; e.hal = 0; e.par = Math.max(e.par, v.kim === 'oyun' ? 1 : 0.8); if (tur.cal && v.kim === 'feza' && tur.sira[tur.i] === v.no) tur.i++; });
    DV.on('davulTur', function (v) { tur.sira = v.sira || tur.sira; if (v.faz === 'cal') { tur.cal = true; tur.i = 0; } else tur.cal = false; });
  }
  function davulGuncelle(dt, t) {
    if (!DM.visible) return; for (var i = 0; i < 5; i++) { var e = DL[i], bek = tur.cal && tur.sira[tur.i] === i; e.v += (-e.bas * 190 - e.v * 9) * dt; e.bas = kis(e.bas + e.v * dt, -0.5, 1); e.hal += dt;
      var dh = bek ? 0.55 + 0.3 * Math.sin(t * 4.2) : 0; e.par = e.par > dh ? yaklas(e.par, dh, 2.6, dt) : yaklas(e.par, dh, 6, dt); aDb.setXYZ(i, e.bas, e.par, i); aHl.setXY(i * 2, e.par * 0.75, 3.1 + 0.3 * e.par); var w = kis(e.hal / 0.8, 0, 1); aHl.setXY(i * 2 + 1, (1 - w) * (e.hal < 0.8 ? 0.8 : 0), 1.2 + 2.6 * Math.sqrt(w)); }
    aDb.needsUpdate = aHl.needsUpdate = true;
  }

  /* ================= 4. KOR NEHİR: yolda dar yarık, yanlarda geniş ================= */
  var KY = KOR.y, KIYI = KOR.kiyi || 30, KN, KS, KTAS = Y.engel('kortas')[0] || { m: 638, d: 1.6, x: Y.egri(638) + 1.6, z: -638, y: KIYI }, ESY = KIYI + 0.03, ESD = 5.6;
  var enF = KOR.enF || function (d) { return 1.3 + 2.4 * yum(4, 9, Math.abs(d)); }, TS_ = { m: KTAS.m, d: KTAS.d, x: KTAS.x, z: KTAS.z, y: KTAS.y + 0.42, r: 0.72 };
  /* üstü düz, kenarı pahlı sağlam kaya blok: süper elips kesit + hafif yontuk */
  function blok(T, x, z, ex, ez, ust, alt, no, renk, us, seg) {
    seg = seg || (PC ? 28 : 16); us = us || 5; var H = ust - alt, pr = [[0, 0], [0.55, 0.004], [0.86, 0], [0.95, -0.035], [1, -0.12], [1.015, -0.45 * H], [0.97, -0.8 * H], [0.86, -H], [0, -H]];
    kat(T, izgara(pr.length - 1, seg, function (u, w, v) { var q = pr[Math.round(u * (pr.length - 1))], a = w * PI * 2, s = Math.sin(a), c = Math.cos(a), l = (1 + 0.035 * Math.sin(a * 5 + no) + 0.022 * Math.sin(a * 11 + no * 2.3)) / Math.pow(Math.pow(Math.abs(s), us) + Math.pow(Math.abs(c), us), 1 / us); v.set(s * l * ex * q[0], ust + q[1], c * l * ez * q[0]); }, true), renk, mat(x, 0, z, 0, 0.05 * Math.sin(no * 3.7), 0, 1));
  }
  function korKur() {
    var D0 = 84, i, k, r = DV.rasgele(404), nu = 168, nv = 14;
    var g = izgara(nu, nv, function (u, q, v) { var d = kar(-D0, D0, u), w = enF(d) + 1.1, m = KOR.dm(d) + kar(-w, w, q); v.set(Y.egri(m) + d, KY, -m); }, false), P = g.attributes.position, K = new Float32Array(P.count * 3);
    for (i = 0; i <= nu; i++) for (k = 0; k <= nv; k++) { var j = i * (nv + 1) + k, d0 = kar(-D0, D0, i / nu), w0 = enF(d0) + 1.1; K[j * 3] = d0; K[j * 3 + 1] = kar(-w0, w0, k / nv); K[j * 3 + 2] = Math.abs(kar(-w0, w0, k / nv)) - enF(d0); } g.setAttribute('aK', new THREE.BufferAttribute(K, 3)); g.computeBoundingSphere();
    KN = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'd3_kor', fog: true, side: THREE.DoubleSide, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: U.uT, uAks: U.uAks }),
      vertexShader: 'attribute vec3 aK; varying vec3 vK; uniform float uT;\n#include <fog_pars_vertex>\nvoid main(){ vK = aK; vec3 p = position; p.y += 0.07 * sin( aK.x * 0.7 - uT * 0.8 + aK.y * 0.5 ) + 0.05 * sin( aK.y * 1.3 + uT * 0.6 ); vec4 mvPosition = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `varying vec3 vK; uniform float uT; uniform float uAks;
        #include <common>
        #include <fog_pars_fragment>
        ` + NOISE + `
        float ada( vec2 p, float esik, out float kenar ) { vec2 i = floor( p ), f = fract( p ); float d1 = 9.0, d2 = 9.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 g = vec2( float( x ), float( y ) ), c = i + g; float h = h21( c ); vec2 o = g + 0.5 + 0.34 * vec2( sin( uT * 0.25 + h * 40.0 ), cos( uT * 0.21 + h * 70.0 ) ) - f; float d = length( o ) * ( 1.0 + 2.2 * step( h, esik ) ); if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) d2 = d; } kenar = d2 - d1; return d1; }
        void main(){
          vec2 k = vK.xy, p = vec2( k.x - uT * 1.15, k.y ), w = vec2( gn( p * 0.35 + uT * 0.05 ), gn( p * 0.35 + 7.0 ) ) - 0.5;
          float a = gn( ( p + w * 5.0 ) * vec2( 0.34, 0.8 ) + vec2( uT * 0.18, 0.0 ) ), b = gn( ( p + w * 3.0 ) * vec2( 0.8, 1.9 ) - vec2( uT * 0.3, uT * 0.05 ) ), ak = a * 0.68 + b * 0.32; float e = fwidth( ak ) + 0.008;
          vec3 c = mix( vec3( 0.86, 0.10, 0.02 ), vec3( 1.0, 0.27, 0.03 ), smoothstep( 0.34 - e, 0.34 + e, ak ) ); c = mix( c, vec3( 1.0, 0.50, 0.06 ), smoothstep( 0.47 - e, 0.47 + e, ak ) ); c = mix( c, vec3( 1.0, 0.78, 0.22 ), smoothstep( 0.59 - e, 0.59 + e, ak ) ); c = mix( c, vec3( 1.0, 0.95, 0.62 ), smoothstep( 0.71 - e, 0.71 + e, ak ) );
          /* koyu kabuk adacıkları: kenarı parlayan yumuşak yamalar; dar yarıkta küçülürler */
          float kn, d = ada( vec2( k.x - uT * 0.75, k.y ) * vec2( 0.42, 0.55 ) + w * 0.8, 0.42, kn ), dar = 1.0 - smoothstep( 3.0, 8.0, abs( k.x ) ); float es = 0.34 - 0.12 * dar + 0.05 * gn( p * 2.0 ) + 0.10 * smoothstep( -1.2, 0.6, vK.z ), ed = fwidth( d ) + 0.01, ic = ( 1.0 - smoothstep( es - ed, es + ed, d ) ) * smoothstep( 0.03, 0.09, kn );
          vec3 kb = mix( vec3( 0.085, 0.030, 0.060 ), vec3( 0.19, 0.075, 0.10 ), smoothstep( 0.5, 0.54, gn( ( vec2( k.x - uT * 0.75, k.y ) ) * 2.2 ) ) ); float ct = abs( gn( vec2( k.x - uT * 0.75, k.y ) * 1.7 + 3.0 ) - 0.5 ); kb = mix( kb, vec3( 1.0, 0.34, 0.04 ), 1.0 - smoothstep( 0.012, 0.03, ct ) );
          float hl = 1.0 - smoothstep( es, es + 0.11, d ); c = mix( c, vec3( 1.0, 0.90, 0.48 ), hl * 0.75 ); c = mix( c, kb, ic );
          /* ısı nefesi */
          c *= 1.02 + 0.10 * sin( uT * 0.9 + k.x * 0.25 ) + 0.18 * uAks; gl_FragColor = vec4( c * mix( 1.35, 1.0, ic ), 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` })); KN.matrixAutoUpdate = false; KN.renderOrder = 3; S.add(KN); uzak.push({ o: KN, m0: 440, m1: 720 });
    /* yükselen kor parıltıları ve ısı buğusu (tek çizim); yürünen yolda (|d| < 5) seyrek ve alçak */
    var n = DV.pc ? 150 : 70, g3 = dortgen(n), A3 = []; for (i = 0; i < n; i++) { var d3 = (r() - 0.5) * 70, e3 = enF(d3), m3 = KOR.dm(d3) + (r() - 0.5) * e3 * 1.7; A3.push(Y.egri(m3) + d3, -m3, r(), i % 9 === 0 && Math.abs(d3) > 7 ? 1 : 0); } g3.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(A3), 4));
    KS = new THREE.Mesh(g3, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_korkivilcim', transparent: true, depthWrite: false, uniforms: { uT: U.uT }, vertexShader: 'attribute vec4 aS; varying vec2 vQ; varying vec2 vA; uniform float uT; void main(){ vQ = position.xy; float f = fract( uT * ( 0.10 + 0.10 * aS.z ) + aS.z * 17.0 ); vec3 p = vec3( aS.x + 0.6 * sin( uT * 0.9 + aS.z * 40.0 ), ' + KY.toFixed(2) + ' + f * ( aS.w > 0.5 ? 2.2 : 5.0 ), aS.y + 0.5 * cos( uT * 0.7 + aS.z * 30.0 ) ); vec4 q = viewMatrix * vec4( p, 1.0 ); float b = aS.w > 0.5 ? 2.4 : 0.035 + 0.045 * fract( aS.z * 9.0 ); q.xy += position.xy * b * vec2( 1.0, aS.w > 0.5 ? 0.6 : 1.0 ); vA = vec2( aS.w, smoothstep( 0.0, 0.15, f ) * ( 1.0 - smoothstep( 0.5, 1.0, f ) ) * smoothstep( 1.0, 4.0, -q.z ) ); gl_Position = projectionMatrix * q; }', fragmentShader: 'varying vec2 vQ; varying vec2 vA; void main(){ float q = length( vQ ), a = max( 0.0, 1.0 - q ); a = vA.x > 0.5 ? a * a * 0.13 : 0.75 * smoothstep( 0.0, 0.6, a ); gl_FragColor = vec4( mix( vec3( 1.0, 0.25, 0.03 ), vec3( 1.0, 0.55, 0.12 ), a ), a * vA.y );\n#include <colorspace_fragment>\n}' }), true)); KS.frustumCulled = false; KS.renderOrder = 6; S.add(KS); uzak.push({ o: KS, m0: 540, m1: 690 });
    /* yarıktan yükselen yumuşak ışık perdesi: uzaktan "burada parlayan bir şey var" dedirtir */
    var g5 = izgara(1, 24, function (u, w, v) { var dp = (w - 0.5) * 10; v.set(Y.egri(634) + dp, KY + u * 1.7, -KOR.dm(dp)); }), IP = new THREE.Mesh(g5, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_korperde', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {}, vertexShader: 'varying vec2 vP; void main(){ vP = vec2( position.x - ' + Y.egri(634).toFixed(3) + ', ( position.y - ' + KY.toFixed(2) + ' ) / 1.7 ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec2 vP; void main(){ float a = 0.34 * pow( 1.0 - clamp( vP.y, 0.0, 1.0 ), 1.8 ) * ( 1.0 - smoothstep( 3.2, 5.0, abs( vP.x ) ) ); gl_FragColor = vec4( vec3( 1.0, 0.46, 0.10 ), a ); }' }))); IP.matrixAutoUpdate = false; IP.frustumCulled = false; IP.renderOrder = 3; S.add(IP); uzak.push({ o: IP, m0: 520, m1: 660 });
    /* yarığın iki ağzı: yan yana oturmuş iri bazalt bloklar; üstü kıyıyla aynı düzlükte, yarığa en çok 5 cm taşan ince kapak taşları; kora bakan yüzleri turuncu ışır */
    var T = yeni(); T.isi = [];
    [-1, 1].forEach(function (s) {
      for (var d = -6.9, n0 = 0; d < 6.8; n0++) { var en = 0.52 + r() * 0.22, dd = d + en, er = 0.30 + r() * 0.08, on = KOR.dm(dd) + s * (enF(dd) - 0.05 + r() * 0.06), m = on + s * er, y = ESY - (s < 0 ? 0.06 : 0) + (Math.abs(dd) < 2.6 ? 0 : (r() - 0.3) * 0.12 * yum(2.6, 5, Math.abs(dd)));
        blok(T, Y.egri(m) + dd, -m, en * 1.03, er, y, y - 0.46 - r() * 0.12, n0 * 2.1 + s, '#9a86a8', 6); d += en * 2; }
    }); isi(T, 0.11);
    /* karşı kıyıda yavrunun durduğu alçak, yosunlu taş */
    blok(T, TS_.x, TS_.z, 0.62, 0.8, TS_.y, KTAS.y - 0.35, 4, function (x, y) { return y > TS_.y - 0.1 ? '#b7a2c2' : '#8b769c'; }, 2.6, PC ? 40 : 22); isi(T, 0.13);
    for (i = 0; i < 9; i++) { var a = i * 0.698 + 0.4, qx = TS_.x + Math.sin(a) * 0.62, qz = TS_.z + Math.cos(a) * 0.78, yy = Y.yukseklik(qx, qz); if (i % 3 === 0) kure(T, i % 2 ? '#8ed63f' : '#6fc25a', TS_.x + Math.sin(a) * 0.4, TS_.y, TS_.z + Math.cos(a) * 0.5, 0.15, 0.035, 0.12, 9, 5); for (k = 0; k < 2; k++) yaprak(T, k ? '#6fc23e' : '#a4e04a', qx, yy + 0.01, qz, 0.07, 0.26, a + (k - 0.5), 0.55); } isi(T, 0.12);
    /* kıyı kayaları: yoldan uzak (|d| > 6,6), dibi yere iyice gömük; kenardan taşmaz */
    for (i = 0; i < 40; i++) { var s = i % 2 ? 1 : -1, d = (i % 4 < 2 ? 1 : -1) * (7.2 + r() * 27), b = 0.45 + r() * 0.95, m = KOR.dm(d) + s * (enF(d) + 1.2 + b * 1.4 + r() * 1.8), xx = Y.egri(m) + d, yn = 99, yx = -99; for (k = 0; k < 8; k++) { var yk = Y.yukseklik(xx + Math.sin(k * 0.785) * b * 1.25, -m + Math.cos(k * 0.785) * b * 1.1); yn = Math.min(yn, yk); yx = Math.max(yx, yk); } if (yx > KY + 4.5 || yx - yn > b * 1.5) continue;
      kat(T, kayaGeo(i, 14, 9), ['#5d4a6e', '#6d5678', '#54425f'][i % 3], mat(xx, yn + b * 0.3, -m, r() * 0.4, r() * 6, r() * 0.4, b * 1.25, b * 0.95, b)); DV.kati.ekle({ ad: 'korkaya', tur: 'kaya', x: xx, z: -m, r: b * 1.1, y0: yn - 0.5, y1: yn + b * 1.2 }); } isi(T, 0.1);
    tek(bitir(T), mal('d3_korkaya', {}, '', '', '', 'if ( vIsi > 0.105 && vIsi < 0.115 ) { float th = vDun.y - ' + KY.toFixed(2) + ' + 0.035 * sin( vDun.x * 6.0 + vDun.z * 4.0 ), tl = sin( vDun.x * 3.0 + sin( vDun.z * 2.1 ) * 1.5 ) + sin( vDun.z * 3.3 + vDun.x ); vec3 tu = mix( vec3( 0.20, 0.15, 0.28 ), vec3( 0.27, 0.20, 0.35 ), smoothstep( 0.55, 0.62, tl ) ); float ts = sin( vDun.y * 5.5 + sin( vDun.x * 2.0 ) * 1.2 ) + 0.6 * sin( vDun.x * 7.0 + vDun.y * 1.3 ); vec3 ty = mix( vec3( 0.17, 0.10, 0.23 ), vec3( 0.25, 0.15, 0.31 ), smoothstep( 0.0, 0.1, ts ) ); diffuseColor.rgb = mix( ty, tu, smoothstep( ' + (ESY - KY - 0.13).toFixed(2) + ', ' + (ESY - KY - 0.10).toFixed(2) + ', th ) ); float yk = 1.0 - smoothstep( ' + (ESY - 0.16).toFixed(2) + ', ' + (ESY - 0.03).toFixed(2) + ', vDun.y ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.62, 0.10, 0.0 ), yk ); totalEmissiveRadiance += vec3( 0.55, 0.12, 0.0 ) * yk; } else if ( vIsi < 0.105 || vIsi > 0.125 ) { float k1 = sin( vDun.x * 2.3 + sin( vDun.y * 3.1 ) * 1.5 ) + sin( vDun.z * 2.7 + sin( vDun.x * 1.9 + vDun.y ) * 1.4 ), k2 = sin( vDun.y * 9.0 + sin( vDun.x * 3.0 + vDun.z * 2.0 ) * 1.6 ); diffuseColor.rgb *= mix( 0.80, 1.18, smoothstep( -0.05, 0.05, k1 ) ) * ( 1.0 - 0.16 * smoothstep( 0.80, 0.88, k2 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.05, 0.03, 0.09 ), 0.6 * ( 1.0 - smoothstep( 0.0, fwidth( k1 ) * 1.2, abs( k1 - 0.9 ) ) ) ); } totalEmissiveRadiance += vec3( 1.0, 0.36, 0.05 ) * ( 1.0 - smoothstep( ' + (KY - 0.02).toFixed(2) + ', ' + (KY + 0.10).toFixed(2) + ', vDun.y ) ); totalEmissiveRadiance += diffuseColor.rgb * vIsi + vec3( 1.0, 0.30, 0.05 ) * 0.42 * ( 1.0 - smoothstep( ' + (KY - 0.1).toFixed(2) + ', ' + (KY + 1.75).toFixed(2) + ', vDun.y ) );'), PC, 480, 720);
    DV.kati.ekle({ ad: 'yavrutas', tur: 'kaya', x: TS_.x, z: TS_.z, r: 0.6, y0: KTAS.y - 0.3, y1: TS_.y, basilir: true });
  }

  /* ================= 5. SIRT YOLUNDA YUVARLANAN TAŞLAR ================= */
  /* öbek ileride, sol yamaçta aralıklı durur; hıkta titrer, sonra yokuş aşağı babaya doğru sekerek yuvarlanır (≥2,2 sn, taşlar sabit aralıklı: birbirine girmez), yanından geçip kuyruğunun arkasına dolanır; kuyruk savrulunca sağa, uçuruma uçar */
  var YOLB = [[-13.6, -14.7, -10.0, 15.7], [-13, -12.6, -8.4, 14.6]]; /* öbek yolları: ilk öbek dekorun yuvarlak kayasını (m 726) dıştan dolanır, bazalt sütuna (m 713,7) varmadan içeri girer */
  var YUVAR = [717.5, 754.5], KUYRUK = 5.5, YG = [], YI, TS = [], eGel = { no: 0, x: 0, y: 0, z: 0 };
  var YBAS = [[0.9, 0, 0.62], [-1.0, 0.1, 0.80], [-2.9, 0, 0.66], [0.8, -1.95, 0.74], [-1.1, -1.9, 0.58], [-2.95, -1.95, 0.78], [0.0, -3.85, 0.68], [-2.0, -3.9, 0.60]]; // öbek içi yer: [ileri m, yana d, yarıçap]; komşular yarıçapların toplamından uzak
  function yolGel(e, p, v) { // öbek merkezinin yolu: yamaç (m+15, d-13) → baba hizası (m+6, d-6,2) → kuyruk arkası (m, d-1,5)
    var a = 1 - p, k0 = a * a * a, k1 = 3 * a * a * p, k2 = 3 * a * p * p, k3 = p * p * p; var c = YOLB[e.no]; v.x = (e.m + c[3]) * k0 + (e.m + 11) * k1 + (e.m + 5) * k2 + e.m * k3; v.y = c[0] * k0 + c[1] * k1 + c[2] * k2 - 1.5 * k3;
  }
  function yiginKur() {
    var r = DV.rasgele(55), T = yeni(); kat(T, kayaGeo(2, 18, 12), function (x, y, z) { return y > 0.45 ? '#ffd9a8' : Math.sin(x * 4) + Math.sin(z * 5 + y * 3) > 0.5 ? '#f0a878' : '#dd8d6c'; }); isi(T, 0.12);
    YUVAR.forEach(function (m, i) { YG.push({ no: i, m: m, x: Y.egri(m + 15) - 13, z: -m - 15, y: 0, hal: 'bekle', u: 0, T: 0, t: 0, tit: 0, hazir: false }); });
    YG.forEach(function (e) { e.y = Y.yukseklik(e.x, e.z); YBAS.forEach(function (q) { TS.push({ e: e, om: q[0], od: q[1], b: q[2], a: r() * 6, f: r() * 6, hx: 7.4 + q[1] * 0.45 + r() * 0.4, hy: 8.2 + r() * 1.8, hz: -1.2 - (q[0] + 3) * 0.3, x: 0, y: 0, z: 0, x0: 0, y0: 0, z0: 0, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion() }); }); });
    TS.forEach(function (q) { yolGel(q.e, 0, _p); q.x0 = Y.egri(_p.x + q.om) + _p.y + q.od; q.z0 = -(_p.x + q.om); q.y0 = Y.yukseklik(q.x0, q.z0) + q.b * 0.8; });
    YI = cok(bitir(T), mal('d3_yigin', {}, '', BUY, '', KAYA_P), TS.length, true, 600, PC ? 830 : 790); yiginSil();
    DV.on('hickirik', function (v) { if (v && v.etki && v.etki !== 'yuvar') return; var B = DV.dostlar && DV.dostlar.baba; for (var i = 0; i < YG.length; i++) { var e = YG[i]; if (e.hal !== 'bekle') continue; var u = B && B.aktif ? e.m + KUYRUK - B.m : 99; if (u > 12 && u < 52) { e.tit = 1; e.hazir = true; } } });
  }
  function yiginSil() { YG.forEach(function (e) { e.hal = 'bekle'; e.u = e.t = e.tit = 0; e.hazir = false; }); TS.forEach(function (q) { q.x = q.x0; q.y = q.y0; q.z = q.z0; q.vx = q.vy = q.vz = 0; q.yy = undefined; q.hop = 0.1 + (q.f % 1) * 0.5; q.q.setFromEuler(_e.set(q.a, q.a * 2, q.a * 0.5)); }); if (YI) { for (var i = 0; i < TS.length; i++) yiginYaz(i, 0); YI.instanceMatrix.needsUpdate = true; } }
  function yiginYaz(i, ek) { var q = TS[i]; YI.setMatrixAt(i, _m.compose(_p.set(q.x, q.y + ek, q.z), q.q, _s.set(q.b * 1.03, q.b * 0.95, q.b))); }
  function yuvarla(q, dx, dz) { var u = Math.sqrt(dx * dx + dz * dz); if (u < 1e-5) return; _q.setFromAxisAngle(_v.set(dz / u, 0, -dx / u), u / (q.b * 0.95)); q.q.premultiply(_q).normalize(); }
  function tozCik(q, yy, g) { if (DV.efekt) { TZ.guc = g; DV.efekt.patlat('adim', q.x, yy - q.b * 0.86 + 0.05, q.z, TZ); } }
  var TZ = { guc: 0.5 };
  function yiginGuncelle(dt, t) {
    if (!YI.visible || dt <= 0) return; var B = DV.dostlar && DV.dostlar.baba, ak = !!(B && B.aktif && B.faz !== 'bin'), ca = false, i, j, e, q, yy;
    for (j = 0; j < YG.length; j++) {
      e = YG[j]; if (e.hal === 'bitti') continue; var kal = ak ? (e.m + KUYRUK - B.m) / Math.max(B.hiz || 0, 2.5) : 99, n0 = j * YBAS.length, n1 = n0 + YBAS.length;
      if (e.hal === 'bekle') {
        if (e.tit > 0) { e.tit = Math.max(0, e.tit - dt * 1.4); ca = true; for (i = n0; i < n1; i++) yiginYaz(i, 0.14 * Math.min(1, e.tit * 3) * Math.abs(Math.sin(t * 13 + TS[i].f))); }
        else if (ak && kal > 1.6 && kal < (e.no ? 3.6 : e.hazir ? 4.4 : 3.2)) { e.hal = 'gel'; e.u = 0; e.T = kal; e.yik = false; eGel.no = e.no; eGel.x = e.x; eGel.y = e.y; eGel.z = e.z; DV.olay('tasGel', eGel); }
      } else if (e.hal === 'gel') {
        ca = true; e.u = Math.min(1, Math.max(e.u + dt / e.T * 0.3, 1 - kal / e.T)); if (!e.yik && (1 - e.u) * e.T < 0.32) { e.yik = true; DV.olay('yikil', { no: e.no, x: Y.egri(e.m) - 2.6, y: yer(e.m, -2.6) + 0.8, z: -e.m, yan: 1 }); }
        yolGel(e, Math.pow(e.u, 1.25), _v2); var mm = _v2.x, dd = _v2.y, ac = Math.sin(PI * e.u);
        for (i = n0; i < n1; i++) { q = TS[i]; var m = mm + q.om * (1 + 0.8 * ac), x = Y.egri(m) + dd + q.od * (1 + 0.45 * ac), z = -m, y0 = q.yy === undefined ? q.y : q.yy; yuvarla(q, x - q.x, z - q.z); q.x = x; q.z = z; yy = Y.yukseklik(x, z) + q.b * 0.86; var gv = (yy - y0) / dt; q.yy = yy; q.vy -= 17 * dt; q.y += q.vy * dt; q.hop -= dt;
          if (q.y <= yy) { var vur = q.vy - gv; q.y = yy; q.vy = gv; if (vur < -1.4) tozCik(q, yy, 0.5); if (q.hop < 0 && e.u > 0.03 && e.u < 0.93) { q.hop = 0.62 + 0.5 * ((q.f * 7.3 + e.u * 5) % 1); q.vy = gv + 2.0 + 0.9 * ((q.f * 3.7 + e.u * 9) % 1); } } yiginYaz(i, 0); }
        if (e.u >= 1) { e.hal = 'uc'; e.t = 0; for (i = n0; i < n1; i++) { q = TS[i]; q.vx = q.hx; q.vy = q.hy; q.vz = q.hz; } }
      } else if (e.hal === 'uc') {
        ca = true; e.t += dt; for (i = n0; i < n1; i++) { q = TS[i]; q.vy -= 11 * dt; var ox = q.x, oz = q.z; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; yy = Y.yukseklik(q.x, q.z) + q.b * 0.86;
          if (q.y < yy) { if (q.vy < -3) tozCik(q, yy, 0.8); q.y = yy; q.vy = q.vy < -1.6 ? -q.vy * 0.36 : 0; var eg = kis((Y.yukseklik(q.x + 0.4, q.z) - Y.yukseklik(q.x - 0.4, q.z)) / 0.8, -1.2, 1.2); q.vx = (q.vx - eg * 9 * dt) * Math.exp(-(e.t > 5 ? 3 : 0.5) * dt); q.vz *= Math.exp(-1.2 * dt); } yuvarla(q, q.x - ox, q.z - oz); yiginYaz(i, 0); }
        if (e.t > 8) e.hal = 'bitti';
      }
    }
    if (ca) YI.instanceMatrix.needsUpdate = true;
  }

  /* ================= 5b. YAMAÇ ŞENLİĞİ (m 388–418) ================= */
  /* renkli yuvarlak taşlar ve yaprak paraşütleri sağ yamaçta hep durur; `yamacSenlik`{faz:'in'} gelince Feza'nın 8–16 m önünden hoplaya hoplaya geçip soldaki vadiye iner. {faz:'kuyruk'}: balonlar bir daha zıplar. Feza'ya ve babaya yaklaşan yana itilir. */
  var SN = [], SI, SB, SEN = { ac: 0, t: 0 }, SR = ['#ff6b7a', '#ffc247', '#6fdc7a', '#58b8ff', '#c08bff', '#ff9ad0'];
  function senlikKur() {
    var r = DV.rasgele(91), i, k, T = yeni(), T2 = yeni(), kr = new THREE.Color(), NT = 10, NB = 7;
    kat(T, new THREE.SphereGeometry(1, PC ? 24 : 14, PC ? 16 : 10), '#ffffff'); isi(T, 0.16);
    /* yaprak paraşütü: kubbe gibi kıvrık, iki ucu sivri ince yaprak; dört ip ve altında tohum sepeti */
    function kubbe(x, z) { return 0.52 - 0.62 * x * x - 0.24 * z * z + 0.16 * Math.pow(Math.abs(z) / 1.3, 6); }
    [false, true].forEach(function (alt) { kat(T2, izgara(PC ? 26 : 14, PC ? 14 : 8, function (u, w, v) { var z = (u - 0.5) * 2.6, q = 0.02 + 0.92 * Math.pow(Math.sin(PI * kis(Math.pow(u, 0.86), 0, 1)), 0.8), x = (w * 2 - 1) * q; v.set(x, kubbe(x, z) - (alt ? 0.035 : 0), z); }, alt), alt ? '#d3e6b4' : '#ffffff'); }); isi(T2, 0.2);
    boru(T2, [V(0, kubbe(0, -1.28), -1.28), V(0.02, 0.34, -1.5), V(0.05, 0.52, -1.66)], 0.05, '#8a7a3c', 5, 5);
    [[-0.62, 0.55], [0.62, 0.55], [-0.62, -0.5], [0.62, -0.5]].forEach(function (q) { boru(T2, [V(q[0], kubbe(q[0], q[1]) - 0.02, q[1]), V(q[0] * 0.62, -0.42, q[1] * 0.6), V(q[0] * 0.26, -0.98, q[1] * 0.3)], 0.022, '#8a7a3c', 6, 4); });
    var sep = new THREE.SphereGeometry(0.30, PC ? 16 : 10, PC ? 10 : 7); sep.scale(1, 0.85, 1); sep.translate(0, -1.10, 0); kat(T2, sep, function (x, y) { return y > -1.03 ? '#ffe2a0' : y > -1.09 ? '#7c4f2c' : '#b9793f'; }); isi(T2, 0.1);
    for (i = 0; i < NT + NB; i++) { var bal = i >= NT, j = bal ? i - NT : i, m = bal ? 392 + j * 4.1 : 389 + j * 3.0, d = (bal ? 11 : 13.5) + r() * 3, x = Y.egri(m) + d, b = bal ? 0.85 + r() * 0.35 : 0.42 + r() * 0.3;
      SN.push({ bal: bal, no: j, m: m, b: b, x0: x, z0: -m, y0: Y.yukseklik(x, -m) + (bal ? b * 1.36 : b * 0.82), on: 8 + (i * 5 % 9), a: r() * 6, f: r() * 6, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hal: 0, t: 0, s: 1, q: new THREE.Quaternion() }); }
    SI = cok(bitir(T), mal('d3_senliktas', { roughness: 0.6 }, '', BUY, '', 'float sb = abs( vYr.y + 0.10 * sin( atan( vYr.x, vYr.z ) * 3.0 ) ), sw = fwidth( vYr.y ) + 0.004; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.93, 0.76 ), 1.0 - smoothstep( 0.24 - sw, 0.24 + sw, sb ) ); diffuseColor.rgb *= mix( 1.0, 0.82, smoothstep( 0.72 - sw, 0.72 + sw, sb ) ); totalEmissiveRadiance += diffuseColor.rgb * vIsi;'), NT, true, 330, 470); SB = cok(bitir(T2), mal('d3_senlikbalon', { roughness: 0.6, side: THREE.DoubleSide }, '', BUY, '', 'if ( vIsi > 0.15 ) { float dw = fwidth( vYr.x ) + 0.004, dx = abs( vYr.x ), dl = abs( fract( ( vYr.z + dx * 0.8 ) * 2.6 ) - 0.5 ) / 2.6, dq = fwidth( vYr.z ) + 0.004, dm = max( 1.0 - smoothstep( 0.035 - dw, 0.035 + dw, dx ), ( 1.0 - smoothstep( 0.014 - dq, 0.014 + dq, dl ) ) * 0.8 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.93, 1.0, 0.62 ), dm ); } totalEmissiveRadiance += diffuseColor.rgb * vIsi;'), NB, true, 330, 470);
    SN.forEach(function (q) { (q.bal ? SB : SI).setColorAt(q.no, kr.set(q.bal ? ['#6fcf3e', '#a5dc3c', '#38b765', '#ff8f4a'][q.no % 4] : SR[q.no % 6])); }); senlikSil();
    DV.on('yamacSenlik', function (v) { if (!v) return; if (v.faz === 'in') { SEN.ac = (v.sure || 7) + 0.5; SEN.t = 0; } else if (v.faz === 'kuyruk') SN.forEach(function (q) { if (q.bal && q.hal === 1) q.vy = Math.max(q.vy, 4.2); }); });
  }
  /* mercekten 6,5 m içeride ve kamerayla Feza'nın/babanın yüzü arasındaki koridorda görünmez; kenarında yumuşakça küçülür */
  function koridor(q, x, y, z, yr) { var k = DV.ctx.kamera.position, ax = x - k.x, ay = y - k.y, az = z - k.z, bx = q.x - k.x, by = q.y - k.y, bz = q.z - k.z, L = ax * ax + ay * ay + az * az, u = (ax * bx + ay * by + az * bz) / Math.max(L, 0.01); if (u < 0 || u > 1) return 1; bx -= ax * u; by -= ay * u; bz -= az * u; var g = q.b * 1.3 + yr * u; return yum(g, g + 1.1, Math.sqrt(bx * bx + by * by + bz * bz)); }
  function gorBoy(q) { var k = DV.ctx.kamera.position, a = q.x - k.x, b = q.y - k.y, c = q.z - k.z, o = DV.durum.oyuncu, tr = DV.durum.trex, s = yum(6.5 + q.b, 8.5 + q.b, Math.sqrt(a * a + b * b + c * c)); if (s > 0) s *= koridor(q, o.x, o.y + 1.0, o.z, 1.1); if (s > 0 && tr.hal !== 'yok') s *= koridor(q, tr.x, (tr.y === undefined ? o.y : tr.y) + 2.4, tr.z, 2.6); return s; }
  function senlikYaz(q) { (q.bal ? SB : SI).setMatrixAt(q.no, _m.compose(_p.set(q.x, q.y, q.z), q.q, _s.setScalar(Math.max(0.001, q.b * q.s * gorBoy(q))))); }
  function senlikSil() { SEN.ac = 0; if (!SI) return; SN.forEach(function (q) { q.x = q.x0; q.y = q.y0; q.z = q.z0; q.vx = q.vy = q.vz = q.t = q.hal = 0; q.s = 1; q.q.setFromEuler(q.bal ? _e.set(0.08, q.a, 0.1 * Math.sin(q.f)) : _e.set(q.a, q.a * 2, 0)); senlikYaz(q); }); SI.instanceMatrix.needsUpdate = SB.instanceMatrix.needsUpdate = true; }
  function it(q, c, R, dt) { var dx = q.x - c.x, dz = q.z - c.z, u = Math.sqrt(dx * dx + dz * dz) + 0.001; if (u < R && Math.abs(q.y - c.y) < 4.5) { var k = Math.min(1, (R - u) * 6 * dt + (u < R * 0.7 ? R * 0.7 - u : 0)); q.x += dx / u * k; q.z += dz / u * k; } }
  function senlikGuncelle(dt) {
    if (!SI.visible || dt <= 0) return; if (SEN.ac > 0) { SEN.ac -= dt; SEN.t += dt; } var o = DV.durum.oyuncu, tr = DV.durum.trex, ca = false, i, q, hv = Math.max(3, o.hiz || 5);
    for (i = 0; i < SN.length; i++) {
      q = SN[i]; if (q.hal === 2) continue;
      if (q.hal === 0) { ca = true; senlikYaz(q); if (SEN.ac <= 0 || SEN.t < 0.1 + (i % 5) * 0.13) continue; var u = q.m - o.m; if (u < q.on + 7 || u > q.on + 3 + hv * (q.bal ? 3.4 : 2.3)) continue; q.hal = 1; q.t = 0; q.vy = q.bal ? 3.2 : 3.6; q.vx = q.bal ? -3.7 : -5.8 - 0.5 * Math.sin(q.f); q.vz = -0.5 * Math.sin(q.f * 2); }
      ca = true; q.t += dt; var ox = q.x, oz = q.z, d; q.vy -= (q.bal ? 5.0 : 13) * dt; if (q.bal && q.vy < -3.2) q.vy = -3.2; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; it(q, o, 3.4, dt); if (tr.hal !== 'yok') it(q, tr, 3.2, dt);
      d = q.x - Y.egri(-q.z); var yy = Y.yukseklik(q.x, q.z) + q.b * (q.bal ? 1.36 : 0.9); if (q.y < yy) { q.y = yy; q.vy = q.bal ? 2.6 + 0.6 * Math.sin(q.f + q.t) : 4.3 + 0.9 * Math.sin(q.f + q.t * 3); }
      if (q.bal) { q.q.setFromEuler(_e.set(0.2 * Math.sin(q.t * 2.1 + q.f), q.a + q.t * 0.35, 0.24 * Math.sin(q.t * 1.7 + q.f))); if (d < -16) { q.s = Math.max(0, q.s - dt * 0.6); if (q.s <= 0) q.hal = 2; } } else { yuvarla(q, q.x - ox, q.z - oz); if (d < -26) q.hal = 2; }
      senlikYaz(q);
    }
    if (ca) SI.instanceMatrix.needsUpdate = SB.instanceMatrix.needsUpdate = true;
  }

  /* ================= 6. KARA KUM YAPRAĞI ================= */
  var YP = new THREE.Group(); YP.name = 'd3_yaprak'; YP.visible = false; var KP = new THREE.Group(); KP.name = 'd3_kayyaprak'; KP.visible = false;
  function yaprakKur() { // ~1,8 m boy, 1,15 m en; kenarları kalkık, burnu kıvrık
    var T = yeni(), EN = 0.98, BO = 1.45, i, k; function en(u) { return EN * Math.pow(Math.sin(PI * Math.pow(kis(u, 0, 1), 0.82)), 0.62) + 0.02; }
    function ust(u, w, v) { var s = w * 2 - 1; return v.set(s * en(u), 0.02 + 0.30 * s * s * en(u) / EN + 0.62 * Math.pow(Math.max(0, u - 0.62) / 0.38, 2) + 0.16 * Math.pow(Math.max(0, 0.25 - u) / 0.25, 2) + 0.012 * Math.sin(u * 30) * Math.abs(s), (u - 0.5) * BO * 2 - 0.42 * Math.pow(Math.max(0, u - 0.75) / 0.25, 2)); }
    [false, true].forEach(function (t) { kat(T, izgara(26, 14, function (u, w, v) { ust(u, w, v); if (t) v.y -= 0.045; }, t), function (x, y, z) { var u = kis(z / (BO * 2) + 0.5, 0.02, 0.98), s = Math.abs(x) / en(u), b = Math.floor((u * 9 - s * 1.5) + 20) % 2; return s > 0.86 ? '#2f9a4a' : b ? (t ? '#7ccf58' : '#6cc93e') : (t ? '#97de6c' : '#a0e85a'); }); });
    var dm = []; for (i = 0; i <= 12; i++) { ust(0.01 + i / 12 * 0.98, 0.5, _p); dm.push(V(_p.x, _p.y + 0.01, _p.z)); } boru(T, dm, 0.045, '#e3f59a', 24, 6); boru(T, [dm[0].clone(), V(0.05, 0.3, -BO - 0.25), V(0, 0.62, -BO - 0.38)], 0.05, '#5fb53a', 6, 6);
    for (i = 1; i < 8; i++) [-1, 1].forEach(function (s) { var a = [], u = 0.06 + i * 0.105; for (k = 0; k < 4; k++) { ust(Math.min(0.99, u + k * 0.04), 0.5 + s * k * 0.145, _p); a.push(V(_p.x, _p.y + 0.008, _p.z)); } boru(T, a, 0.018, '#d2ef80', 5, 4); });
    isi(T, 0.12); var g = bitir(T); g.scale(0.6, 0.6, 0.62); var o = new THREE.Mesh(g, mal('d3_yaprak', {}, 'uniform highp vec3 uFz; uniform float uYat;', 'vec3 yW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; transformed.y *= 1.0 - 0.9 * uYat * ( 1.0 - smoothstep( 0.4, 0.75, distance( yW.xz, uFz.xz ) ) ) * step( abs( yW.y - uFz.y ), 1.2 ); transformed.y += 0.02 * sin( uT * 9.0 + position.z * 6.0 ) * abs( position.x );')); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; YP.add(o); S.add(YP);
    var o2 = new THREE.Mesh(g, o.material); o2.castShadow = o2.receiveShadow = true; o2.frustumCulled = false; o2.scale.set(0.9, 0.9, 0.84); KP.add(o2); S.add(KP);
  }

  /* ================= 7. HIKTA HOPLAYAN KÜÇÜK TAŞLAR VE UÇUŞAN YAPRAKLAR ================= */
  /* yol kıyısında hep duran taşlar/yapraklar; hıkta dağdan Feza'ya doğru dalga dalga hoplar, tam yerine geri konar (belirip kaybolan yok). Hareket ekran kartında, tek uniform: uHop = (geçen sn, taş gücü, yaprak gücü, Feza'nın metresi) */
  var HB = [[3, 200], [338, 444], [519, 570], [655, 834], [836, 861]], KISI = [[843, 7.5], [846, -9.5], [848, 12.5], [845, -5], [857, 0], [843, -6.5]]; // zirvede dinozorların durduğu yerler
  var HOP_T = 'attribute vec4 aHop; uniform vec4 uHop; uniform highp vec3 uFz; uniform highp vec4 uDin; uniform highp vec4 uYav; mat3 dndr( vec3 e, float a ) { float c = cos( a ), s = sin( a ), o = 1.0 - c; return mat3( o * e.x * e.x + c, o * e.x * e.y + e.z * s, o * e.z * e.x - e.y * s, o * e.x * e.y - e.z * s, o * e.y * e.y + c, o * e.y * e.z + e.x * s, o * e.z * e.x + e.y * s, o * e.y * e.z - e.x * s, o * e.z * e.z + c ); }';
  var HOP_B = 'vec4 hY = instanceMatrix[ 3 ]; float hO = length( instanceMatrix[ 0 ].xyz ), hZ = 1.0 - smoothstep( 26.0, 52.0, - hY.z - uHop.w ), hT = uHop.x - 0.55 * ( 1.0 - clamp( ( - hY.z - uHop.w ) / 34.0, 0.0, 1.0 ) ) - aHop.z * 0.2; vec3 hK = vec3( 0.0 ); mat3 hR = dndr( vec3( 0.0, 1.0, 0.0 ), aHop.x );';
  var HOP_S = ' transformed = hR * transformed;' + BUY + ' transformed += hK / max( hO, 0.001 );\n#ifndef FLAT_SHADED\n vNormal = normalize( normalMatrix * ( hR * normal ) );\n#endif\n';
  function hopKur() {
    var r = DV.rasgele(733), i, k, m, dd, x, z, T1 = yeni(), T2 = yeni();
    kat(T1, kayaGeo(5, PC ? 16 : 8, PC ? 10 : 6), function (x, y) { return y > 0.4 ? '#c9b4c4' : y > -0.1 ? '#a891ad' : '#8d779a'; }); isi(T1, 0.1);
    [false, true].forEach(function (t) { kat(T2, izgara(6, 2, function (u, w, v) { var q = w * 2 - 1, en = 0.46 * Math.pow(Math.sin(PI * kis(u * 0.96 + 0.02, 0, 1)), 0.7) + 0.015; v.set(q * en, 0.16 * q * q + 0.20 * Math.pow(2 * u - 1, 2) - (t ? 0.012 : 0), (u - 0.5) * 2); }, t), t ? '#d5dcc0' : '#ffffff'); }); isi(T2, 0.28);
    var g1 = bitir(T1), g2 = bitir(T2);
    var TAS_K = HOP_B + ' { float H = hZ * uHop.y * ( 0.35 + 0.75 * aHop.y ), T = 2.0 * sqrt( max( H, 0.0001 ) / 5.0 ), a = clamp( hT / T, 0.0, 1.0 ), b = clamp( ( hT / T - 1.0 ) / 0.55, 0.0, 1.0 ), c = clamp( ( hT / T - 1.55 ) / 0.3, 0.0, 1.0 ); hK.y = H * 4.0 * ( a * ( 1.0 - a ) + 0.30 * b * ( 1.0 - b ) + 0.08 * c * ( 1.0 - c ) ); if ( H > 0.05 ) hR = dndr( normalize( vec3( cos( aHop.x ), 0.25, sin( aHop.x ) ) ), 6.2831853 * a * ( aHop.z > 0.6 ? 2.0 : 1.0 ) ) * hR; vec2 hF = hY.xz - uFz.xz; float hU = length( hF ) + 0.001; hK.xz += hF / hU * max( 0.0, 0.56 + hO - hU ) * step( abs( hY.y - uFz.y ), 1.0 ); hK.y -= hO * 1.7 * max( uDin.w * ( 1.0 - smoothstep( 2.3, 3.4, distance( hY.xyz, uDin.xyz ) ) ), uYav.w * ( 1.0 - smoothstep( 0.55, 1.0, distance( hY.xyz, uYav.xyz ) ) ) ); }' + HOP_S, m1 = mal('d3_hoptas', {}, HOP_T, TAS_K), dm1 = null;
    if (PC) { dm1 = new THREE.MeshDepthMaterial(); dm1.defines = { FLAT_SHADED: '' }; dm1.onBeforeCompile = function (sh) { for (var k in U) sh.uniforms[k] = U[k]; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + HOP_T).replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\n' + TAS_K); }; dm1.customProgramCacheKey = function () { return 'd3_hoptas_golge'; }; } // gölge de taşla birlikte kayar, hoplar, iner
    var m2 = mal('d3_hopyaprak', {}, HOP_T, HOP_B + ' { float f = smoothstep( 0.0, 0.6, hT ) * ( 1.0 - smoothstep( 0.6, 3.7, hT ) ), g = uHop.z * hZ; hK = vec3( sin( hT * 2.6 + aHop.x ) * f * ( 0.5 + 0.9 * aHop.y ) * min( g, 1.4 ), f * g * ( 0.9 + 1.7 * aHop.y ), cos( hT * 2.1 + aHop.x * 2.0 ) * f * 0.7 * min( g, 1.4 ) ); if ( g > 0.02 ) hR = dndr( normalize( vec3( sin( aHop.x * 3.0 ), 0.5, cos( aHop.x * 3.0 ) ) ), f * ( 3.0 * sin( hT * 3.4 + aHop.y * 6.0 ) + 1.5 ) ) * hR; transformed *= smoothstep( 1.2, 3.2, distance( cameraPosition, hY.xyz + hK ) ); }' + HOP_S);
    var EN = []; ['gayzer', 'davul', 'kortas'].forEach(function (t) { EN = EN.concat(Y.engel(t)); }); EN.push({ m: 25.5, d: -2.2, r: 1.6 }, { m: 14, d: -3.4, r: 3.6 }, { m: 53, d: -4, r: 3 }); YG.forEach(function (e) { EN.push({ m: -e.z, d: e.x - Y.egri(-e.z), r: 6 }); });
    var RY = ['#8ed63f', '#5fc25a', '#ffb52e', '#ff8a5c', '#f7a1cf', '#e6e05a'], REN = new THREE.Color();
    HB.forEach(function (b, bi) {
      [0, 1].forEach(function (tur) {
        var L = [], ad = Math.round((b[1] - b[0]) * (tur ? (PC ? 1.0 : 0.65) : (PC ? 0.85 : 0.6)));
        for (i = 0; i < ad * 3 && L.length < ad; i++) {
          m = b[0] + (b[1] - b[0]) * r(); if (tur && m > 846) continue; var zir = m > 834, ic = tur ? 2.1 : bi > 2 ? 3.7 : 2.9; dd = (r() < 0.5 ? -1 : 1) * (ic + (tur ? r() * r() : r()) * (zir ? 9 : 4.4)); if (bi === 3 && dd > 0 && dd > Y.yariEn(m) - 1) continue;
          x = Y.egri(m) + dd; z = -m; var y = Y.yukseklik(x, z), eg = Math.max(Math.abs(Y.yukseklik(x + 0.3, z) - y), Math.abs(Y.yukseklik(x, z + 0.3) - y)); if (eg > (tur ? 0.07 : 0.14)) continue;
          if (!tur && L.some(function (q) { var a = q[0] - x, b = q[2] - z; return a * a + b * b < (m > 845 ? 2.4 : 0.7) || Math.abs(a) < 0.3 && Math.abs(b) < 5; })) continue; // aynı hizaya dizilip kule gibi görünmesin
          if (EN.some(function (e) { return Math.hypot(e.m - m, e.d - dd) < (e.r || 1.5) + 0.9; }) || zir && KISI.some(function (e) { return Math.hypot(e[0] - m, e[1] - dd) < 2.6; })) continue;
          L.push([x, y, z, tur ? 0.13 + r() * 0.09 : (m > 845 ? 1.9 : 1) * (0.10 + r() * r() * 0.17), r() * 6.28, r(), r(), r() * RY.length | 0]);
        }
        var gg = (tur ? g2 : g1).clone(), h = new Float32Array(L.length * 4), M = cok(gg, tur ? m2 : m1, L.length, PC, b[0] - 5, PC || bi !== 3 ? b[1] + 60 : 826);
        L.forEach(function (q, j) { M.setMatrixAt(j, _m.compose(_p.set(q[0], q[1] + (tur ? 0.035 : q[3] * 0.45), q[2]), _q.identity(), _s.setScalar(q[3]))); h.set([q[4], q[5], q[6], 0], j * 4); if (tur) M.setColorAt(j, REN.set(RY[q[7]])); });
        gg.setAttribute('aHop', new THREE.InstancedBufferAttribute(h, 4)); M.name = tur ? 'd3_hopyaprak' : 'd3_hoptas'; if (!tur && dm1) M.customDepthMaterial = dm1; HM.push(M);
      });
    });
    DV.on('hickirik', function (v) {
      var h = U.uHop.value, e = v && v.etki || 'tas', g = v && v.guc != null ? v.guc : 0.5; if (e === 'su' || h.x < 4.6) return;
      var k = v && v.no <= 2 ? 1.55 : 0.55 + 0.75 * g; h.set(0, k * (e === 'tas' ? 1 : e === 'yuvar' ? 0.8 : e === 'yaprak' ? 0.4 : 0.2), k * (e === 'yaprak' ? 1 : e === 'tas' ? 0.55 : 0.3), DV.durum.oyuncu.m);
    });
  }
  var HM = [];

  /* ---------- dışa açılan ---------- */
  /* fışkıran suyun basamakları: (x, z)'de yerden yükseklik; dışındaysa 0 (oyuncu.js zemin() okur) */
  function travertenY(x, z) { for (var i = 0; i < GZ.length; i++) { var a = x - GZ[i].x, b = z - GZ[i].z, q = a * a + b * b; if (q < 8.4) { q = Math.sqrt(q); return 0.17 * yum(2.85, 2.45, q) + 0.15 * yum(2.4, 2.05, q) + 0.1 * yum(1.95, 1.5, q); } } return 0; }
  var D3 = DV.dunya3 = { travertenY: travertenY, krater: { x: KRX, y: KR.y || 138, z: -KR.m, r: KR.r }, gayzer: GZ, davul: DL, davulRenk: DR.map(function (c) { return parseInt(c.slice(1), 16); }), yiginlar: YG, YUVAR: YUVAR, kumYaprak: YP, kayYaprak: KP, tas: TS_, korY: KY, u: U,
    get dag() { return dagBul(); }, get tikac() { return dagBul().tikac || YD.tikac; },
    gayzerUst: function (no) { var e = GZ[no]; return e && e.h > 0.3 ? e.y + 0.3 + e.h : null; },
    yuzey: function (x, z) {
      var m = -z, i, e, dx, dz, q;
      if (m > 208 && m < 282) { for (i = 0; i < GZ.length; i++) { e = GZ[i]; dx = x - e.x; dz = z - e.z; q = dx * dx + dz * dz; if (q < 7.8) { q = Math.sqrt(q); return Math.max(Y.yukseklik(x, z), e.y + 0.40 * (1 - yum(1.7, 2.75, q)) - 0.10 * (1 - yum(1.15, 1.45, q))); } } return null; }
      if (m > 306 && m < 324) { for (i = 0; i < DL.length; i++) { e = DL[i]; dx = x - e.x; dz = z - e.z; q = dx * dx + dz * dz; if (q < 2.13) { q = Math.max(0, 1 - q / 1.93); return e.ust + 0.012 + 0.05 * q - e.bas * (0.16 + 0.30 * q); } } return null; }
      if (m > 620 && m < 648) {
        var ST = DV.stego; if (DV.durum.trex.hal === 'kopru' && ST && ST.sirtY) { q = ST.sirtY(x, z); if (typeof q === 'number' && isFinite(q)) return q; }
        dx = (x - TS_.x) / 0.62; dz = (z - TS_.z) / 0.8; q = dx * dx + dz * dz; if (q < 1.2) return KTAS.y + (TS_.y - KTAS.y) * (1 - yum(0.86, 1.2, q));
        if (m > 630.8 && m < 637.2) { dx = x - Y.egri(m); if (dx > -ESD && dx < ESD) { q = Math.abs(m - KOR.dm(dx)) - enF(dx); if (q > -0.05 && q < 0.7) return Math.max(m < 634 ? ESY - 0.06 : ESY, Y.yukseklik(x, z)); } }
      }
      return null;
    } };
  function sil() { yiginSil(); senlikSil(); U.uHop.value.x = 99; tur.cal = false; GZ.forEach(function (e) { e.faz = 'dur'; e.h = e.v = 0; }); }
  DV.modul('dunya3', {
    kur: function (ctx) {
      C = ctx; S = ctx.sahne; [gayzerKur, davulKur, korKur, yiginKur, senlikKur, yaprakKur, hopKur].forEach(function (f) { DV.dene('dunya3:' + f.name, f); });
      GZ.forEach(function (e) { DV.kati.ekle({ ad: 'gayzer', tur: 'suagzi', x: e.x, z: e.z, r: 1.9, y0: e.y - 0.4, y1: e.y + 0.42, basilir: true }); }); DL.forEach(function (e) { DV.kati.ekle({ ad: 'davul', tur: 'davul', x: e.x, z: e.z, r: 1.45, y0: e.y - 0.3, y1: e.ust, basilir: true }); });
      DV.on('isinla', sil); DV.on('sifirla', sil); DV.on('yeniden', sil);
    },
    guncelle: function (dt, t, c) {
      var km = -c.kamera.position.z, i, u; U.uFz.value.copy(DV.durum.oyuncu); U.uT.value = t;
      u = DV.durum.trex; U.uDin.value.set(u.x, u.y, u.z, u.hal === 'yok' ? 0 : 1); u = DV.durum.yavru; U.uYav.value.set(u.x, u.y, u.z, u.hal === 'yok' || u.hal === 'kucak' || u.hal === 'sirt' ? 0 : 1); // altlarında kalan küçük taş toprağa basılır: ayak taşın içine girmez
      U.uYat.value = DV.yaklas(U.uYat.value, DV.durum.mod === 'kayma' ? 0 : 1, 6, dt); // kaymadan inince yaprağın kalkık kenarı ayağın altında yatar if (U.uHop.value.x < 90) U.uHop.value.x += dt; U.uAks.value = kis((Y.gun(DV.durum.oyuncu.m) - 0.45) / 0.5, 0, 1);
      for (i = 0; i < uzak.length; i++) { u = uzak[i]; u.o.visible = km > u.m0 - (DV.pc ? 250 : 0) && km < u.m1 + (DV.pc ? 150 : 0); }
      if (GPAR) gayzerGuncelle(dt, t); if (HL) davulGuncelle(dt, t); if (YI) yiginGuncelle(dt, t); if (SI) senlikGuncelle(dt);
    }
  });
})();
