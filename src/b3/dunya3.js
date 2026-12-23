/* 3. BÖLÜMÜN BÜYÜK YAPILARI: koca yanardağ, 6 fışkıran su, 5 davul taşı, kor nehir + kortaş + babanın taşı, krater boğazı + tıkaç kayası, sırt yolundaki kaya yığınları, kara kum yaprağı.
   Sahibi: dunya ajanı. Hepsi kodda üretilir (parça araçları: DV.dekor.arac). Yerler DV.yol'dan (ENGEL, KOR, KRATER).
   DV.dunya3.yuzey(x,z)   → davul üstü, gayzer halkası, kortaş, babanın taşı, köprü olan babanın sırtı; yoksa null. Çöp üretmez.
   DV.dunya3.dag          → {agiz(v): ağzın ŞU AN görünen dünya yeri, olcek: görünen büyüklük (yakında 1), k: 1 uzak koni … 0 gerçek krater}
   DV.dunya3.krater       → {x,y,z,r}; DV.dunya3.tikac → {x,y,z,r,hal:'dur'|'uctu'}
   DV.dunya3.gayzer[i]    → {no,m,x,y,z,r,h (sütunun şimdiki boyu),faz}; gayzerUst(no) → sütun tepesinin y'si ya da null
   DV.dunya3.davul[i]     → {no,m,x,y,z,r,ust,renk,bas,par}; davulRenk = 5 hex
   DV.dunya3.babaTas      → {m,d,y,boy,en}: babanın köprü olurken yattığı düz kaya
   DV.dunya3.yiginlar[i]  → {no,m,d,x,y,z,yikik}; yerleri DV.dostlar.YIGIN'den
   DV.dunya3.kumYaprak    → Group (burnu +Z); yerini ve görünürlüğünü oyuncu.js yazar */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, yum = DV.yum, kar = DV.kar, yaklas = DV.yaklas, PI = Math.PI, A = DV.dekor.arac, GU = DV.goruntu.u;
  var kat = A.kat, kure = A.kure, mat = A.mat, yaprak = A.yaprak, yeni = A.yeniParca;
  var S, C, uzak = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _q2 = new THREE.Quaternion();
  var DR = ['#ff4d5e', '#ffb52e', '#5fd668', '#38a6ff', '#b06cf5'], KOR = Y.KOR, KR = Y.KRATER, KRX = Y.egri(KR.m) + KR.d, KRZ = -KR.m, KRY = 80;
  var PC = DV.pc, BUY = PC ? '' : ' transformed *= 1.0 - smoothstep( 66.0, 84.0, distance( cameraPosition.xz, instanceMatrix[ 3 ].xz ) );'; // iPad: uzaktakiler yerden yumuşakça büyüyerek açılır
  var U = { uT: { value: 0 }, uAks: { value: 0 }, uPar: { value: 0 }, uHik: { value: 0 }, uFz: { value: new THREE.Vector3() } };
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

  /* ================= 1. KOCA YANARDAĞ ================= */
  var DAG, DU, UST, TK, BG, HALE, dag = { olcek: 1, k: 1, tepe: 80, s: 1, agiz: function (v) { return UST ? v.set(UST.position.x, UST.position.y - 2 * UST.scale.x, UST.position.z) : v.set(KRX, KRY, KRZ); } };
  function dagKur() {
    var na = PC ? 144 : 96, pr = [], i, j;
    /* [yakın r, yakın y, uzak r, uzak y (0 tepe … -1 etek)] */
    [[15, -9, 44, -0.075], [19, -4, 52, -0.022], [24, 0.6, 60, 0.004], [30, 0.4, 67, -0.004], [38, -3, 76, -0.05]].forEach(function (a) { pr.push(a); });
    for (i = 1; i <= 26; i++) { var u = i / 26; pr.push([kar(38, 330, Math.pow(u, 1.25)), kar(-3, -78, Math.pow(u, 0.82)), 76 + 300 * Math.pow(u, 1.38), -0.05 - 0.95 * Math.pow(u, 0.86)]); }
    var P = [], F = [], B = [], I = [], w = na + 1;
    pr.forEach(function (q, k) { for (j = 0; j < w; j++) { var a = j / na * PI * 2; P.push(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); F.push(q[2], q[3]); B.push(a, k < 3 ? (k - 2) * 0.05 : (k - 2) / (pr.length - 3)); } });
    for (i = 0; i < pr.length - 1; i++) for (j = 0; j < na; j++) { var a0 = i * w + j; I.push(a0, a0 + w, a0 + w + 1, a0, a0 + w + 1, a0 + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 2)); g.setIndex(I);
    DU = { uT: U.uT, uK: { value: 1 }, uH: { value: 200 }, uHik: U.uHik, uPar: U.uPar, uAks: U.uAks, uGunTon: GU.uGunTon || { value: new THREE.Color(1, 1, 1) }, uSisRenk: GU.uSisRenk, uGunesYon: GU.uGunesYon };
    var m = new THREE.ShaderMaterial({ name: 'd3_dag', toneMapped: false, fog: false, side: THREE.DoubleSide, uniforms: DU,
      vertexShader: `attribute vec2 aF; attribute vec2 aB; varying vec2 vB; varying float vUz; varying float vSr; uniform float uK; uniform float uH; uniform float uHik;
        float sirt( float a, float u ) { return sin( a * 7.0 + 0.6 + sin( u * 5.0 ) * 0.35 ) * 0.6 + sin( a * 16.0 + u * 3.0 ) * 0.28 + sin( a * 29.0 - u * 4.0 ) * 0.14; }
        void main() {
          float a = aB.x, u = aB.y; vec2 yon = vec2( sin( a ), cos( a ) );
          float r = mix( length( position.xz ), aF.x, uK ), y = mix( position.y, aF.y * uH, uK ); vSr = sirt( a, max( u, 0.0 ) );
          r *= 1.0 + 0.055 * vSr * smoothstep( 0.02, 0.3, u ); y += ( 0.9 + 2.6 * uK ) * sin( a * 5.0 + 1.0 ) * ( 1.0 - smoothstep( 0.0, 0.12, abs( u ) ) ) * 0.8;
          y += uHik * uH * 0.035 * ( 1.0 - smoothstep( 0.0, 0.7, u ) ); r *= 1.0 - uHik * 0.05 * ( 1.0 - smoothstep( 0.0, 0.25, u ) ) + uHik * 0.05 * smoothstep( 0.1, 0.35, u ) * ( 1.0 - smoothstep( 0.35, 0.9, u ) );
          vec4 w = modelMatrix * vec4( yon.x * r, y, yon.y * r, 1.0 ); float uz = length( w.xz - cameraPosition.xz ); w.y -= 48.0 * ( 1.0 - smoothstep( 55.0, 165.0, uz ) );
          vUz = uz; vB = aB; gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `uniform float uT; uniform float uK; uniform float uPar; uniform float uAks; uniform vec3 uGunTon; uniform vec3 uSisRenk; uniform vec3 uGunesYon; varying vec2 vB; varying float vUz; varying float vSr;
        ` + NOISE + `
        void main() {
          float a = vB.x, u = vB.y; vec2 gy = normalize( uGunesYon.xz + vec2( 1e-3, 0.0 ) );
          /* sırtların eğimi + dağın yönü: elle boyanmış üç basamaklı ışık */
          float eg = cos( a * 7.0 + 0.6 + sin( u * 5.0 ) * 0.35 ) * 0.9 + cos( a * 16.0 + u * 3.0 ) * 0.75 + cos( a * 29.0 - u * 4.0 ) * 0.5; eg *= smoothstep( 0.0, 0.25, u );
          float an = a - eg * 0.42, is = dot( vec2( sin( an ), cos( an ) ), gy ) + 0.30 + 0.16 * ( gn( vec2( a * 26.0, u * 13.0 ) ) - 0.5 );
          float e = fwidth( is ) + 0.012; vec3 c = mix( vec3( 0.36, 0.27, 0.49 ), vec3( 0.55, 0.36, 0.50 ), smoothstep( -0.30 - e, -0.30 + e, is ) );
          c = mix( c, vec3( 0.76, 0.47, 0.45 ), smoothstep( 0.18 - e, 0.18 + e, is ) ); c = mix( c, vec3( 0.93, 0.66, 0.50 ), smoothstep( 0.86 - e, 0.86 + e, is ) );
          /* kuru fırça: yamaç boyunca akan taramalar */
          float fr = gn( vec2( a * 62.0 + 3.0 * gn( vec2( a * 9.0, u * 6.0 ) ), u * 7.0 ) ); c *= 1.0 - 0.10 * smoothstep( 0.62, 0.70, fr ); c = mix( c, c * 1.13, ( 1.0 - smoothstep( 0.22, 0.30, fr ) ) * 0.8 );
          /* sel yarıkları: ince mürekkep */
          float yr = vSr + 0.10 * gn( vec2( a * 40.0, u * 20.0 ) ); float mk = ( 1.0 - smoothstep( 0.0, fwidth( yr ) * 1.3 + 0.012, abs( yr + 0.62 ) ) ) * smoothstep( 0.05, 0.2, u ) * step( 0.35, gn( vec2( a * 11.0, u * 9.0 + 4.0 ) ) ); c = mix( c, vec3( 0.17, 0.11, 0.27 ), mk * 0.75 );
          /* etekte orman lekeleri */
          float or_ = smoothstep( 0.50, 0.56, gn( vec2( a * 34.0, u * 17.0 ) ) * 0.55 + gn( vec2( a * 80.0, u * 40.0 ) ) * 0.25 + ( u - 0.56 ) * 1.15 ); vec3 yes = mix( vec3( 0.20, 0.42, 0.40 ), vec3( 0.45, 0.66, 0.36 ), smoothstep( 0.1 - e, 0.1 + e, is ) ); /* kayalık doku: büyük levhalar, aralarında mürekkep çatlak, minik taş noktaları */
          vec2 kp = vec2( a * 46.0 + 0.9 * sin( u * 31.0 ), u * 27.0 + 0.8 * sin( a * 37.0 ) ); float z1 = gn( kp ), z2 = gn( kp * 2.7 + 9.0 ), ez = fwidth( z1 ) + 0.01; float yk = smoothstep( 0.10, 0.30, u );
          c *= mix( 1.0, mix( 0.82, 1.10, smoothstep( 0.44 - ez, 0.44 + ez, z1 ) ), yk ); c *= mix( 1.0, 0.90, yk * smoothstep( 0.60, 0.64, z2 ) ); c = mix( c, vec3( 0.17, 0.11, 0.27 ), 0.55 * yk * ( 1.0 - smoothstep( 0.0, ez * 1.1, abs( z1 - 0.44 ) ) ) * step( 0.42, gn( kp * 0.7 + 3.0 ) ) );
          yes *= mix( 0.86, 1.14, smoothstep( 0.46, 0.52, z2 ) ); yes = mix( yes, vec3( 0.13, 0.25, 0.30 ), 0.5 * ( 1.0 - smoothstep( 0.0, fwidth( z2 ) + 0.012, abs( z2 - 0.48 ) ) ) );
          c = mix( c, yes, or_ * step( 0.0, u ) * smoothstep( 0.60, 0.85, uK ) ); c = mix( c, c * vec3( 0.80, 0.78, 1.02 ), 1.0 - smoothstep( 0.05, 0.4, uK ) );
          /* tepeden süzülen ılık krema: parmak parmak, koyu konturlu */
          float pa = 0.075 + 0.105 * pow( 0.5 + 0.5 * sin( a * 9.0 + 1.2 * sin( a * 4.0 ) ), 2.2 ) + 0.06 * pow( 0.5 + 0.5 * sin( a * 5.0 + 2.0 ), 3.0 ); float fu = fwidth( u ), lv = 1.0 - smoothstep( pa - fu, pa + fu, u ), ak = 0.5 + 0.5 * sin( u * 95.0 - uT * 1.3 + 3.0 * gn( vec2( a * 14.0, u * 30.0 - uT * 0.25 ) ) );
          vec3 lc = mix( vec3( 1.0, 0.40, 0.17 ), vec3( 1.0, 0.68, 0.20 ), smoothstep( 0.42, 0.52, ak ) ); lc = mix( lc, vec3( 1.0, 0.89, 0.48 ), ( 1.0 - smoothstep( 0.005, 0.035, u ) ) ); lc *= 0.96 + 0.05 * sin( uT * 1.1 ) + 0.28 * uPar;
          float kn = 1.0 - smoothstep( 0.0, 0.010 + fu * 0.7, abs( u - pa - 0.006 ) ); c = mix( c, lc, lv ); c = mix( c, vec3( 0.25, 0.10, 0.22 ), kn * 0.75 );
          c = pow( c, vec3( 2.2 ) ) * mix( uGunTon, vec3( 1.0 ), lv * ( 0.45 + 0.5 * uAks ) );
          c += vec3( 1.0, 0.33, 0.10 ) * ( ( 0.10 + 0.24 * uAks + 0.75 * uPar ) * ( 1.0 - lv ) * exp( - max( u - pa, 0.0 ) * 9.0 ) );                  // kremanın sıcak yansıması
          float pus = mix( 0.42 * smoothstep( 90.0, 420.0, vUz ), 0.14 + ( 0.42 + 0.40 * uK ) * smoothstep( mix( 0.55, 0.30, uK ), mix( 1.25, 1.0, uK ), u ), smoothstep( 0.0, 0.85, uK ) ); c = mix( c, uSisRenk, clamp( pus * ( 1.0 - 0.7 * lv ), 0.0, 1.0 ) );
          gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
        }` });
    DAG = new THREE.Mesh(g, m); DAG.name = 'd3_dag'; DAG.frustumCulled = false; DAG.renderOrder = 5; S.add(DAG);

    /* ağız takımı: boğaz kayaları + tıkaç (uzakta dağla birlikte büyür, yakında gerçek boyunda) */
    UST = new THREE.Group(); UST.name = 'd3_agiz'; S.add(UST);
    var T = yeni(), r = DV.rasgele(31);
    var pf = [[27, -10.5], [25.5, -8.6], [24, -6.7], [22.4, -5.3], [20.6, -4.3], [18.8, -3.6], [17, -3.3], [15.2, -3.3], [13.6, -3.8], [12.4, -4.7], [11.4, -6], [10.5, -9], [9.6, -13], [9.2, -16.5]];
    kat(T, izgara(pf.length - 1, PC ? 96 : 60, function (u, w, v) { var q = pf[Math.round(u * (pf.length - 1))], a = w * PI * 2, ka = 1 + 0.05 * Math.sin(a * 9 + q[0]) + 0.035 * Math.sin(a * 17); v.set(Math.sin(a) * q[0] * ka, q[1] + (0.6 * Math.sin(a * 6 + 1) + 0.45 * Math.sin(a * 13 + q[0] * 0.9) + 0.3 * Math.sin(a * 23 - q[0] * 1.3)) * (q[0] < 25 && q[0] > 11 ? 1 : 0.2), Math.cos(a) * q[0] * ka); }, false), function (x, y, z) { var q = Math.hypot(x, z); return q < 11 ? '#ff9a3c' : q < 13.5 ? '#c9573f' : q < 19 ? '#8a5570' : '#74506f'; });
    T.isi = []; for (i = 0; i < T.p.length; i += 3) { var q0 = Math.hypot(T.p[i], T.p[i + 2]); T.isi.push(q0 < 11 ? 1.4 : q0 < 13.5 ? 0.5 : 0.06); }
    for (i = 0; i < 26; i++) { var a = i / 26 * PI * 2 + r() * 0.12, q = 13.5 + r() * 2.2, b = 1.5 + r() * 1.3; if (Math.cos(a) > 0.55) b *= 0.6; kat(T, kayaGeo(i, 12, 8), i % 3 ? '#8d5c78' : '#a56a72', mat(Math.sin(a) * q, -3.6 + b * 0.25, Math.cos(a) * q, r(), r() * 6, r(), b * 1.15, b, b)); } isi(T, 0.06);
    BG = new THREE.Mesh(bitir(T), mal('d3_bogaz', {}, '', '', '', 'float bh = length( vYr.xz ), ba = atan( vYr.x, vYr.z ), bl = sin( ba * 19.0 + sin( bh * 0.9 ) * 2.0 ) + sin( ba * 31.0 - bh * 1.1 + 1.0 ) * 0.7; if ( vIsi < 0.3 ) diffuseColor.rgb *= mix( 0.84, 1.12, smoothstep( -0.06, 0.06, bl ) ); totalEmissiveRadiance += vec3( 1.0, 0.36, 0.08 ) * ( 0.20 + 0.5 * uPar ) * ( 1.0 - smoothstep( 12.0, 19.0, bh ) ); totalEmissiveRadiance += diffuseColor.rgb * vIsi * ( vIsi > 0.3 ? 0.75 + 0.15 * sin( uT * 1.4 ) + 1.6 * uPar : 1.0 );', { sis: 0 })); BG.frustumCulled = false; BG.receiveShadow = false; UST.add(BG);
    tikacKur();
    /* ağız halesi: kameraya dönük yumuşak ılık ışık */
    HALE = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), maskeKoru(new THREE.ShaderMaterial({ name: 'd3_hale', transparent: true, depthWrite: false, toneMapped: false, uniforms: { uG: { value: 0.3 }, uB: { value: 30 } },
      vertexShader: 'varying vec2 vQ; uniform float uB; void main(){ vQ = position.xy; vec4 p = viewMatrix * vec4( modelMatrix[3].xyz, 1.0 ); p.xy += position.xy * uB * vec2( 1.0, 0.72 ); p.z -= 2.0; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vQ; uniform float uG; void main(){ float a = max( 0.0, 1.0 - length( vQ ) ); a = a * a * ( 0.6 + 0.4 * a ); gl_FragColor = vec4( mix( vec3( 1.0, 0.42, 0.12 ), vec3( 1.0, 0.80, 0.36 ), a ), a * uG );\n#include <colorspace_fragment>\n}' }), true)); HALE.frustumCulled = false; HALE.renderOrder = 7; UST.add(HALE);
  }
  /* ---------- tıkaç: ağza sıkışmış, şaşkın suratlı koca kaya ---------- */
  var tk = { x: KRX, y: KRY - 1.5, z: KRZ, r: 9.6, hal: 'dur', t: 0, v: 0, ey: 0, sal: 0, sv: 0 };
  function tikacKur() {
    var T = yeni(), i, k; var g = kayaGeo(4, 44, 30), p = g.attributes.position; for (i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 10.2, p.getY(i) * 8.6, p.getZ(i) * 9.6); g.computeVertexNormals();
    kat(T, g, function (x, y, z) { return y < -4.5 ? '#c65a45' : y > 5.2 ? '#b8a0b0' : Math.sin(x * 0.7) + Math.sin(z * 0.6 + y * 0.5) > 0.7 ? '#a58a9e' : '#96788f'; }); isi(T, 0.08);
    /* çatlaklar yüz gibi: iki yuvarlak göz oyuğu, kalkık kaşlar, "o" ağız */
    function yz(a, h) { var c = Math.cos(h), d = V(Math.sin(a) * c, Math.sin(h), Math.cos(a) * c), b = 1e9, e = null; for (var i = 0; i < p.count; i++) { _p.set(p.getX(i), p.getY(i), p.getZ(i)); var L = _p.length(), q = 1 - _p.dot(d) / L; if (q < b) { b = q; e = L; } } return d.multiplyScalar(e); }
    function cat(L, kl, renk) { boru(T, L.map(function (q) { return yz(q[0], q[1]).multiplyScalar(1.003); }), kl, renk || '#4a2a48', L.length * 4, 6); }
    function bak(c) { return new THREE.Matrix4().compose(c, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), c.clone().normalize()), V(1, 1, 1)); }
    [-1, 1].forEach(function (s) {
      var W = yeni();
      kure(W, '#4a2a48', 0, 0, -0.1, 1.55, 1.75, 0.35, 22, 12); kure(W, '#fff3dc', 0, 0, 0.05, 1.28, 1.48, 0.42, 22, 12); kure(W, '#2a1730', -s * 0.12, -0.12, 0.38, 0.72, 0.86, 0.22, 16, 10); kure(W, '#ffffff', -s * 0.12 + 0.24, 0.26, 0.58, 0.24, 0.27, 0.08, 9, 6); A.ekle(T, W, bak(yz(s * 0.36, 0.30)));
      cat([[s * 0.60, 0.50], [s * 0.42, 0.60], [s * 0.22, 0.57]], 0.24); cat([[s * 0.62, 0.02], [s * 0.72, -0.10], [s * 0.70, -0.24]], 0.1);
    }); isi(T, 0.2);
    var W2 = yeni(); kure(W2, '#4a2a48', 0, 0, -0.05, 0.95, 0.72, 0.3, 18, 10); kure(W2, '#e8705a', 0, -0.16, 0.12, 0.62, 0.38, 0.2, 12, 8); A.ekle(T, W2, bak(yz(0, -0.06)));
    [-1, 1].forEach(function (s) { var W = yeni(); kure(W, '#ff8f7a', 0, 0, 0, 0.85, 0.5, 0.12, 12, 6); A.ekle(T, W, bak(yz(s * 0.62, 0.06))); }); isi(T, 0.25);
    cat([[0.05, 1.3], [-0.12, 1.05], [0.06, 0.86], [-0.04, 0.72]], 0.13); cat([[1.1, 0.7], [1.0, 0.42], [1.16, 0.2], [1.06, 0.0]], 0.13); cat([[-1.2, 0.6], [-1.05, 0.36], [-1.2, 0.12]], 0.13); isi(T, 0.02);
    /* alttan sızan kor çatlakları */
    [1.1, 2.1, 3.0, 4.0, 5.0].forEach(function (a, i) { cat([[a, -0.62], [a + 0.12, -0.42], [a - 0.05, -0.27], [a + 0.08, -0.12 - (i % 2) * 0.08]], 0.17, '#ffb04a'); }); isi(T, 1.3);
    /* tepede minik yosun ve bir çiçek: uzun zamandır orada */
    for (i = 0; i < 5; i++) { var c5 = yz(i * 1.3, 1.25 - (i % 2) * 0.14); kure(T, i % 2 ? '#7fcf4a' : '#5fb53a', c5.x, c5.y - 0.1, c5.z, 1.3, 0.35, 1.1, 12, 6); } var ct = yz(0.3, 1.42), cx = ct.x, cy = ct.y - 0.15, cz = ct.z; for (i = 0; i < 6; i++) yaprak(T, i % 2 ? '#8ed63f' : '#57b33c', cx, cy + 0.15, cz, 0.35, 1.5, i * 1.05, 0.6); for (k = 0; k < 5; k++) kure(T, '#ffd23a', cx + Math.cos(k * 1.257) * 0.42, cy + 1.6 + Math.sin(k * 1.257) * 0.42, cz + 0.2, 0.32, 0.32, 0.16, 7, 5); kure(T, '#ff7a4a', cx, cy + 1.6, cz + 0.32, 0.24, 0.24, 0.16, 7, 5); boru(T, [V(cx, cy, cz), V(cx + 0.12, cy + 0.8, cz + 0.08), V(cx, cy + 1.6, cz + 0.1)], 0.09, '#4a9e36', 4, 5); isi(T, 0.12);
    TK = new THREE.Mesh(bitir(T), mal('d3_tikac', {}, '', '', '', KAYA_P.replace('( 0.10 + vIsi )', '( 0.10 + vIsi * ( vIsi > 1.0 ? 0.8 + 0.2 * sin( uT * 1.7 ) + uPar : 1.0 ) )').replace('vYr * 1.0', 'vYr * 0.22'), { sis: 0 })); TK.castShadow = true; TK.frustumCulled = false; UST.add(TK);
  }
  var hik = { x: 0, v: 0, isik: 0 }, dolu = 0, patliyor = false;
  function hikirt(g) { hik.v += 5.5 * g; hik.isik = Math.max(hik.isik, 0.35 + 0.65 * g); if (tk.hal === 'dur') tk.v += 5 + 7 * g; }
  function dagGuncelle(dt, t, c) {
    var kam = c.kamera.position, m = -kam.z, uz = Math.max(884 - m, 1), fark = m > 884 ? -99 : Y.taban(kis(m, -60, 1000)) + 3 + (0.30 - 0.06 * yum(110, 205, m) * (1 - yum(370, 460, m))) * uz - 81; // davul ve gayzerde ağız kadrajda kalsın
    var yuks = fark > 12 ? fark : fark < -12 ? 0 : (fark + 12) * (fark + 12) / 48; yuks *= 1 - yum(560, 735, m); var k = kis(yuks / 178, 0, 1); // yumuşak en büyük: gerçek zirveye kırılmadan oturur
    var s = Math.min(1, 500 / Math.hypot(KRX - kam.x, KRZ - kam.z)), ty = KRY + yuks; dag.k = k; dag.s = s; dag.tepe = ty; dag.olcek = kar(1, 3.1, k) * s;
    DAG.scale.setScalar(s); DAG.position.set(kam.x + (KRX - kam.x) * s, kam.y + (ty - kam.y) * s, kam.z + (KRZ - kam.z) * s); DU.uK.value = k; DU.uH.value = ty - 2;
    UST.scale.setScalar(dag.olcek); UST.position.copy(DAG.position); DAG.visible = m < 800; TK.castShadow = m > 770;
    /* hıçkırık: dağ bir an uzayıp göbeğini şişirir */
    hik.v += (-hik.x * 110 - hik.v * 7) * dt; hik.x += hik.v * dt; U.uHik.value = kis(hik.x, -1, 1.4); hik.isik = yaklas(hik.isik, 0, 1.5, dt); var pg = DV.patlama && DV.patlama.isik; dolu = yaklas(dolu, patliyor ? (pg && typeof pg.guc === 'number' ? kis(pg.guc, 0.35, 1) : 1) : 0, patliyor ? 3 : 0.5, dt); U.uPar.value = kis(hik.isik + dolu, 0, 1.3);
    UST.position.y += hik.x * DU.uH.value * 0.035 * s;
    /* tıkaç: yerinde hoplar, sallanır; patlamada fırlar (yol patlama.js'in iziyle aynı) */
    if (tk.hal === 'dur') { tk.v += (-tk.ey * 90 - tk.v * 6) * dt; tk.ey += tk.v * dt; if (tk.ey < -0.25) { tk.ey = -0.25; tk.v *= -0.3; } tk.sv += (-tk.sal * 70 - tk.sv * 3.2) * dt; tk.sal += tk.sv * dt;
      TK.position.set(0, -1.5 + 4.5 * k + tk.ey, 0); TK.rotation.set(tk.sal * 0.35, 0, tk.sal); TK.scale.set(1 - tk.ey * 0.03, 1 + tk.ey * 0.045, 1 - tk.ey * 0.03); TK.visible = true; }
    else { tk.t += dt; var e = tk.t - 0.35; if (e < 0) { var b = Math.sin((e + 0.35) / 0.35 * PI); TK.scale.set(1 + 0.10 * b, 1 - 0.15 * b, 1 + 0.10 * b); TK.position.set(0, -1.5 - 1.2 * b, 0); TK.rotation.set(0, 0, 0); } else { b = 1 - Math.exp(-1.1 * e); TK.position.set(14 * b, -1.5 + 78 * b, -27 * b); TK.rotation.set(-2.2 * e, 0.4 * e, 1.7 * e); TK.scale.setScalar(Math.max(0.001, 1 - yum(1.6, 2.2, e))); TK.visible = e < 2.2; } }
    tk.x = UST.position.x + TK.position.x * UST.scale.x; tk.y = UST.position.y + TK.position.y * UST.scale.x; tk.z = UST.position.z + TK.position.z * UST.scale.x;
    var h = HALE.material.uniforms; h.uG.value = (0.30 + 0.05 * Math.sin(t * 1.3)) * (0.7 + 0.5 * U.uAks.value) + 0.6 * U.uPar.value; h.uB.value = (26 + 10 * U.uPar.value) * UST.scale.x;
  }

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
    gh.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array([].concat.apply([], GZ.map(function (e) { return [e.x, e.y + 0.3, e.z]; }))), 3)); aHav = new THREE.InstancedBufferAttribute(new Float32Array(GZ.length * 2), 2); aHav.setUsage(THREE.DynamicDrawUsage); gh.setAttribute('aG', aHav);
    GHAV = new THREE.Mesh(gh, new THREE.ShaderMaterial({ name: 'd3_havuz', fog: true, uniforms: fog({ uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: 'attribute vec3 aY; attribute vec2 aG; varying vec2 vQ; varying vec2 vG; uniform float uT;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xz; vG = aG; float q = length( position.xz ); vec3 p = position' + (PC ? '' : ' * ( 1.0 - smoothstep( 66.0, 84.0, distance( cameraPosition.xz, aY.xz ) ) )') + ' + aY; p.y += aG.x * 0.16 * sin( q * 9.0 - uT * 9.0 ) * ( 1.0 - smoothstep( 0.6, 1.42, q ) ) + aG.x * 0.22 * exp( -q * q * 5.0 ) * ( 0.6 + 0.4 * sin( uT * 13.0 ) ); vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec2 vQ; varying vec2 vG; uniform float uT; uniform vec3 uGunTon;\n#include <common>\n#include <fog_pars_fragment>\n' + NOISE + 'void main(){ float q = length( vQ ), w = 0.07 * sin( atan( vQ.x, vQ.y ) * 5.0 + uT * 0.7 ); vec3 c = mix( vec3( 0.03, 0.34, 0.52 ), vec3( 0.06, 0.62, 0.72 ), smoothstep( 0.30, 0.36, q + w ) ); c = mix( c, vec3( 0.28, 0.86, 0.80 ), smoothstep( 0.78, 0.84, q + w ) ); c = mix( c, vec3( 0.90, 1.0, 0.86 ), smoothstep( 1.16, 1.21, q + w * 0.6 ) ); float h = fract( q * 1.4 - uT * 0.55 ); c = mix( c, vec3( 0.75, 1.0, 0.96 ), ( 0.25 + 0.5 * vG.x ) * smoothstep( 0.80, 0.86, h ) * ( 1.0 - smoothstep( 0.93, 0.98, h ) ) ); vec2 u = vQ * 3.6, ic = floor( u ); float s = h21( ic + vG.y * 7.0 ), f = fract( uT * ( 0.5 + s * 0.6 + vG.x ) + s * 9.0 ), d = length( fract( u ) - 0.5 - 0.2 * ( vec2( s, fract( s * 17.0 ) ) - 0.5 ) ), rr = 0.40 * f; float kb = ( 1.0 - smoothstep( rr, rr + 0.05, d ) ) * step( 1.0 - ( 0.30 + 0.6 * vG.x ), fract( s * 31.0 ) ) * ( 1.0 - step( 0.93, f ) ); c = mix( c, vec3( 0.86, 1.0, 1.0 ), kb * 0.85 ); c = mix( c, vec3( 0.10, 0.62, 0.70 ), kb * ( 1.0 - smoothstep( rr * 0.55, rr * 0.75, d ) ) * 0.5 ); c *= mix( vec3( 1.0 ), uGunTon, 0.6 ); gl_FragColor = vec4( c, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }));
    GHAV.frustumCulled = false; S.add(GHAV); uzak.push({ o: GHAV, m0: 128, m1: 330 });
    /* sütun: alttan üste akan su, tepede şemsiye gibi açılıp dökülen taç */
    var ks = [[0.62, 0], [0.5, 0.12], [0.46, 0.4], [0.5, 0.7], [0.62, 0.86], [0.84, 0.95], [1.08, 0.985], [1.3, 0.955], [1.47, 0.87], [1.58, 0.74], [1.64, 0.58]], gl = new THREE.LatheGeometry(ks.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), DV.pc ? 84 : 44), gs = new THREE.InstancedBufferGeometry(), tb = [], w = ks.length; for (i = 0; i < gl.attributes.position.count; i++) tb.push((i % w) / (w - 1));
    gs.setAttribute('position', gl.attributes.position); gs.setAttribute('aU', new THREE.Float32BufferAttribute(tb, 1)); gs.setIndex(gl.index); gs.instanceCount = GZ.length; gs.setAttribute('aY', gh.attributes.aY); aSut = new THREE.InstancedBufferAttribute(new Float32Array(GZ.length * 2), 2); aSut.setUsage(THREE.DynamicDrawUsage); gs.setAttribute('aG', aSut);
    GSUT = new THREE.Mesh(gs, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_sutun', fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: fog({ uFz: U.uFz, uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: 'attribute vec3 aY; attribute vec2 aG; attribute float aU; varying vec3 vK; varying vec3 vYa; uniform float uT; uniform vec3 uFz;\n#include <fog_pars_vertex>\nvoid main(){ float h = aG.x, a = atan( position.x, position.z ), kc = smoothstep( 0.2, 1.6, h ); float q = length( position.xz ); float yc = smoothstep( 5.0, 13.0, length( aY.xz - cameraPosition.xz ) ), ub = 1.0 - smoothstep( 1.4, 2.6, length( aY.xz - uFz.xz ) ); q = mix( min( q, 0.6 ), q, kc ); q = mix( q, min( q, 0.62 + ( q - 0.62 ) * 0.72 ), max( 1.0 - yc, ub ) ); q *= 1.0 + 0.8 * aG.y * ( 1.0 - 0.45 * smoothstep( 0.6, 1.0, aU ) ); q *= 1.0 + 0.10 * sin( a * 7.0 + aU * 9.0 - uT * 13.0 ) + 0.06 * sin( a * 3.0 - uT * 8.0 ); float y = position.y * h; y += kc * ( 0.10 * sin( a * 6.0 + uT * 9.0 ) - 0.16 * ( 0.5 + 0.5 * sin( a * 5.0 + 1.5 * sin( uT * 2.0 ) ) ) * smoothstep( 0.6, 1.0, aU ) ) * smoothstep( 0.5, 0.9, aU ); vec3 p = aY + vec3( sin( a ) * q, y, cos( a ) * q ) * step( 0.02, h ); vK = vec3( a, aU, h ); vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); { vec3 fk = uFz + vec3( 0.0, 0.8, 0.0 ) - cameraPosition, fv = p - cameraPosition; float L2 = max( dot( fk, fk ), 0.01 ), ft = dot( fv, fk ) / L2; vYa = vec3( length( fv ), ft, length( fv - fk * clamp( ft, 0.0, 1.0 ) ) ); } gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec3 vK; varying vec3 vYa; uniform float uT; uniform vec3 uGunTon;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ if ( vK.z < 0.03 ) discard; float gor; { gor = min( smoothstep( 1.6, 5.0, vYa.x ), max( smoothstep( 0.7, 1.5, vYa.z ), smoothstep( 0.80, 0.95, vYa.y ) ) ); } float a = vK.x, u = vK.y; float s = sin( a * 6.0 + 2.2 * sin( u * 7.0 - uT * 9.0 ) + sin( a * 3.0 ) ) + 0.7 * sin( a * 13.0 + u * 5.0 - uT * 5.0 ), y = sin( u * 17.0 - uT * 15.0 + 1.5 * sin( a * 4.0 ) ); vec3 c = mix( vec3( 0.05, 0.52, 0.76 ), vec3( 0.24, 0.78, 0.90 ), smoothstep( -0.65, -0.55, s ) ); c = mix( c, vec3( 0.93, 1.0, 1.0 ), smoothstep( 0.25, 0.35, s + 0.55 * y + 1.0 * smoothstep( 0.6, 0.9, u ) ) ); float ic = abs( fract( ( a + 0.05 * sin( u * 9.0 - uT * 6.0 ) ) * 7.0 / 3.14159 + 0.12 * sin( u * 5.0 ) ) - 0.5 ) * 2.0, cw = fwidth( a ) * 2.5 + 0.05; c = mix( c, vec3( 0.20, 0.70, 0.86 ), 0.55 * ( 1.0 - smoothstep( cw * 0.6, cw * 1.6, ic ) ) * smoothstep( 0.2, 0.5, fract( u * 2.0 - uT * 1.6 + 0.37 * floor( a * 7.0 / 3.14159 ) ) ) ); float kp = sin( a * 9.0 + 2.0 * sin( u * 11.0 - uT * 3.0 ) ) + sin( u * 34.0 - uT * 7.0 + 2.0 * sin( a * 5.0 ) ); float ka = smoothstep( 0.40, 0.62, u + 0.045 * kp ); c = mix( c, vec3( 0.80, 0.96, 1.0 ), 0.8 * ka ); c = mix( c, vec3( 1.0 ), ka * smoothstep( -0.3, 0.1, kp ) ); c = mix( c, vec3( 1.0 ), 1.0 - smoothstep( 0.03, 0.08, u + 0.015 * sin( a * 9.0 - uT * 5.0 ) ) ); float ke = 0.88 + 0.09 * sin( a * 5.0 + 1.3 * sin( uT * 1.7 ) ) + 0.05 * sin( a * 11.0 - uT * 2.0 ), al = 1.0 - smoothstep( ke - 0.16, ke + 0.05, u ); vec2 dg = vec2( a * 5.0, u * 13.0 - uT * 5.0 ); dg.x += 0.5 * mod( floor( dg.y ), 2.0 ); float dm = 1.0 - smoothstep( 0.20, 0.30, length( fract( dg ) - 0.5 ) ); al = max( al, dm * 0.9 * ( 1.0 - smoothstep( ke + 0.02, ke + 0.20, u ) ) ); al *= mix( 0.78, 0.96, max( smoothstep( 0.25, 0.35, s + 0.55 * y ), ka ) ) * mix( 0.60, 1.0, smoothstep( 4.0, 9.0, vYa.x ) ) * gor; if ( al < 0.01 ) discard; c *= mix( vec3( 1.0 ), uGunTon, 0.6 ); gl_FragColor = vec4( c * 0.98, al );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }))); GSUT.renderOrder = 5;
    GSUT.frustumCulled = false; S.add(GSUT); uzak.push({ o: GSUT, m0: 150, m1: 330 });
    /* damla + buhar (tek çizim): aK = tohum, tohum, tür (0 damla, 1 buhar) */
    var nD = DV.pc ? 30 : 16, nB = DV.pc ? 9 : 6, nK = PC ? 22 : 13, n = GZ.length * (nD + nB + nK), g = dortgen(n), K = [], Yr = []; aPar2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); aPar2.setUsage(THREE.DynamicDrawUsage);
    GZ.forEach(function (e) { for (k = 0; k < nD + nB + nK; k++) { K.push(r(), r(), k < nD ? 0 : k < nD + nB ? 1 : 2); Yr.push(e.x, e.y + 0.3, e.z); } }); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 3)); g.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array(Yr), 3)); g.setAttribute('aG', aPar2); GPAR_N = nD + nB + nK;
    GPAR = new THREE.Mesh(g, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_serpinti', transparent: true, depthWrite: false, fog: true, uniforms: fog({ uFz: U.uFz, uT: U.uT, uGunTon: DU.uGunTon }),
      vertexShader: `attribute vec3 aY; attribute vec3 aK; attribute vec2 aG; varying vec2 vQ; varying vec3 vK; uniform float uT; uniform vec3 uFz;
        #include <fog_pars_vertex>
        void main(){ vQ = position.xy; float a = aK.x * 6.2832, h = aG.x; vec3 p = aY; float b, g;
          if ( aK.z < 0.5 ) { float s = 1.05 + 0.35 * aK.y, f = fract( uT * 0.95 * s + aK.y * 13.0 + aK.x * 5.0 ), t = f * 1.15, v = 1.1 + 1.9 * aK.y; p += vec3( sin( a ) * ( 0.7 + v * t ), h + 1.7 * t * ( 0.7 + aK.x ) - 4.9 * t * t * 1.25, cos( a ) * ( 0.7 + v * t ) ); g = smoothstep( 1.2, 2.6, h ) * step( 0.0, p.y - aY.y + 0.3 ); b = ( 0.05 + 0.085 * fract( aK.x * 7.3 ) ) * g; vK = vec3( 0.0, 1.0, 0.0 ); }
          else if ( aK.z > 1.5 ) { float f = fract( uT * ( 0.55 + 0.5 * aK.y ) + aK.x * 9.0 ), q = 0.45 + 0.95 * f; p += vec3( sin( a ) * q, h * ( 0.99 - 0.34 * f * f ) - 0.04, cos( a ) * q ); b = ( 0.17 + 0.17 * aK.y ) * smoothstep( 0.0, 0.2, f ) * ( 1.0 - 0.75 * smoothstep( 0.5, 1.0, f ) ) * smoothstep( 0.5, 1.4, h ); vK = vec3( 2.0, 0.97 * mix( 0.75, 1.0, smoothstep( 4.0, 9.0, length( p - cameraPosition ) ) ), aK.y * 6.0 ); }
          else { float f = fract( uT * ( 0.10 + 0.05 * aK.y ) + aK.x * 7.0 ), yk = 0.25 + f * ( 2.4 + 1.6 * aG.y ); p += vec3( sin( a ) * ( 0.35 + f * 1.0 ) + f * f * 1.2, yk, cos( a ) * ( 0.35 + f * 1.0 ) ); b = ( 0.45 + 1.2 * f ) * smoothstep( 0.0, 0.15, f ); vK = vec3( 1.0, ( 0.26 + 0.30 * aG.y ) * ( 1.0 - 0.9 * smoothstep( 0.6, 1.6, h ) ) * smoothstep( 0.0, 0.2, f ) * ( 1.0 - smoothstep( 0.45, 1.0, f ) ), aK.y * 6.0 ); }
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
    DV.on('gayzer', function (v) { var e = GZ[v.no]; if (!e) return; e.t = 0; if (v.faz === 'fokur') e.bin = 0; e.faz = v.faz === 'fokur' || v.faz === 'fisk' ? v.faz : 'in'; e.baba = v.kim === 'baba'; });
  }
  function gayzerGuncelle(dt, t) {
    if (!GSUT.visible) return; var o = DV.durum.oyuncu, gy = DV.durum.gayzerY, i, k, e, tr = DV.durum.trex;
    for (i = 0; i < GZ.length; i++) {
      e = GZ[i]; e.t += dt; var dx = o.x - e.x, dz = o.z - e.z, ust = !e.baba && dx * dx + dz * dz < 5.3, hd = 0, fh = 0.12 + 0.08 * Math.sin(t * 0.8 + i * 2), yk = typeof gy === 'number' ? gy : o.y;
      if (e.faz === 'fokur') { fh = 1; hd = 0.35 + 0.25 * Math.sin(t * 17); if (e.t > 1.6) e.faz = 'dur'; }
      else if (e.faz === 'fisk') { fh = 1; hd = 3.6 + 0.18 * Math.sin(t * 9); if (ust) hd = Math.max(0.3, yk - e.y - 0.12); else if (e.baba) hd = kis((tr.kalk || 0) + 0.45, 0.5, 3); if (ust) e.bin = t; else if (!e.baba && e.bin && t - e.bin > 0.35 && t - e.bin < 9) { e.faz = 'in'; e.t = 0; e.bin = 0; } if (e.t > (e.baba && tr.kalk > 0.15 ? 9 : 5)) { e.faz = 'in'; e.t = 0; } }
      else if (e.faz === 'in') { fh = 0.6; if (e.t > 1.2) e.faz = 'dur'; if (ust && typeof gy === 'number') hd = Math.max(0, gy - e.y - 0.4); if (e.baba && tr.kalk > 0.1) hd = tr.kalk + 0.3; }
      if (e.faz === 'fisk' && ust) { e.h = yaklas(e.h, hd, 18, dt); e.v = 0; } else { if (e.faz === 'in' && !ust && !e.baba) { e.v = Math.min(e.v, -7); } e.v += ((hd - e.h) * 60 - e.v * 11) * dt; e.h = Math.max(0, e.h + e.v * dt); if (e.h === 0) e.v = 0; }
      e.fok = yaklas(e.fok, fh, 7, dt); e.gen = e.h < 0.05 ? (e.baba ? 1 : 0) : yaklas(e.gen || 0, e.baba ? 1 : 0, 6, dt); aHav.setXY(i, e.fok, i); aSut.setXY(i, e.h < 0.05 ? 0 : e.h, e.gen); for (k = 0; k < GPAR_N; k++) aPar2.setXY(i * GPAR_N + k, e.h, e.fok);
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

  /* ================= 4. KOR NEHİR ================= */
  var KY = KOR.y, KN, KI, KS, KTAS = Y.engel('kortas')[0], KTY = KY + 0.62, BT = { m: 634, d: 0, y: KY + 0.55, boy: 5.2, en: 3, x: Y.egri(634) }, BB = [[628.1, 3.4], [639.4, 4.4]].map(function (q) { return { m: q[0], x: Y.egri(q[0]), y: 29.85, boy: q[1], en: 2.7 }; });
  function korKur() {
    var D0 = 84, w = KOR.en + 2.2, i, k, r = DV.rasgele(404);
    var g = izgara(84, 14, function (u, q, v) { var d = kar(-D0, D0, u), m = KOR.dm(d) + kar(-w, w, q); v.set(Y.egri(m) + d, KY, -m); }, false), P = g.attributes.position, K = new Float32Array(P.count * 2); for (i = 0; i <= 84; i++) for (k = 0; k <= 14; k++) { var j = i * 15 + k; K[j * 2] = kar(-D0, D0, i / 84); K[j * 2 + 1] = kar(-w, w, k / 14); } g.setAttribute('aK', new THREE.BufferAttribute(K, 2)); g.computeBoundingSphere();
    KN = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'd3_kor', fog: true, side: THREE.DoubleSide, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: U.uT, uAks: U.uAks }),
      vertexShader: 'attribute vec2 aK; varying vec2 vK; uniform float uT;\n#include <fog_pars_vertex>\nvoid main(){ vK = aK; vec3 p = position; p.y += 0.07 * sin( aK.x * 0.7 - uT * 0.8 + aK.y * 0.5 ) + 0.05 * sin( aK.y * 1.3 + uT * 0.6 ); vec4 mvPosition = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `varying vec2 vK; uniform float uT; uniform float uAks;
        #include <common>
        #include <fog_pars_fragment>
        ` + NOISE + `
        float ada( vec2 p, float esik, out float kenar ) { vec2 i = floor( p ), f = fract( p ); float d1 = 9.0, d2 = 9.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 g = vec2( float( x ), float( y ) ), c = i + g; float h = h21( c ); vec2 o = g + 0.5 + 0.34 * vec2( sin( uT * 0.25 + h * 40.0 ), cos( uT * 0.21 + h * 70.0 ) ) - f; float d = length( o ) * ( 1.0 + 2.2 * step( h, esik ) ); if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) d2 = d; } kenar = d2 - d1; return d1; }
        void main(){
          vec2 k = vK, p = vec2( k.x - uT * 1.15, k.y ), w = vec2( gn( p * 0.35 + uT * 0.05 ), gn( p * 0.35 + 7.0 ) ) - 0.5;
          float a = gn( ( p + w * 5.0 ) * vec2( 0.34, 0.8 ) + vec2( uT * 0.18, 0.0 ) ), b = gn( ( p + w * 3.0 ) * vec2( 0.8, 1.9 ) - vec2( uT * 0.3, uT * 0.05 ) ), ak = a * 0.68 + b * 0.32; float e = fwidth( ak ) + 0.008;
          vec3 c = mix( vec3( 0.86, 0.10, 0.02 ), vec3( 1.0, 0.27, 0.03 ), smoothstep( 0.34 - e, 0.34 + e, ak ) ); c = mix( c, vec3( 1.0, 0.50, 0.06 ), smoothstep( 0.47 - e, 0.47 + e, ak ) ); c = mix( c, vec3( 1.0, 0.78, 0.22 ), smoothstep( 0.59 - e, 0.59 + e, ak ) ); c = mix( c, vec3( 1.0, 0.95, 0.62 ), smoothstep( 0.71 - e, 0.71 + e, ak ) );
          /* koyu kabuk adacıkları: kenarı parlayan yumuşak yamalar */
          float kn, d = ada( vec2( k.x - uT * 0.75, k.y ) * vec2( 0.42, 0.55 ) + w * 0.8, 0.42, kn ); float es = 0.34 + 0.05 * gn( p * 2.0 ) + 0.14 * smoothstep( ${(KOR.en - 2.2).toFixed(1)}, ${(KOR.en + 1).toFixed(1)}, abs( k.y ) ), ed = fwidth( d ) + 0.01, ic = ( 1.0 - smoothstep( es - ed, es + ed, d ) ) * smoothstep( 0.03, 0.09, kn );
          vec3 kb = mix( vec3( 0.085, 0.030, 0.060 ), vec3( 0.19, 0.075, 0.10 ), smoothstep( 0.5, 0.54, gn( ( vec2( k.x - uT * 0.75, k.y ) ) * 2.2 ) ) ); float ct = abs( gn( vec2( k.x - uT * 0.75, k.y ) * 1.7 + 3.0 ) - 0.5 ); kb = mix( kb, vec3( 1.0, 0.34, 0.04 ), 1.0 - smoothstep( 0.012, 0.03, ct ) );
          float hl = 1.0 - smoothstep( es, es + 0.11, d ); c = mix( c, vec3( 1.0, 0.90, 0.48 ), hl * 0.75 ); c = mix( c, kb, ic );
          /* ısı nefesi */
          c *= 1.02 + 0.10 * sin( uT * 0.9 + k.x * 0.25 ) + 0.18 * uAks; gl_FragColor = vec4( c * mix( 1.35, 1.0, ic ), 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` })); KN.matrixAutoUpdate = false; KN.renderOrder = 3; S.add(KN); uzak.push({ o: KN, m0: 440, m1: 720 });
    /* kıyıya vuran ılık ışık: toprağa oturan toplamalı şerit */
    var GP = [], GA = [], GI = [], nu = 70, nv = 10; [-1, 1].forEach(function (s) { var b0 = GP.length / 3; for (i = 0; i <= nu; i++) for (k = 0; k <= nv; k++) { var d = kar(-60, 60, i / nu), m = KOR.dm(d) + s * (KOR.en - 0.6 + k / nv * 8), x = Y.egri(m) + d; GP.push(x, Math.max(Y.yukseklik(x, -m), KY) + 0.05, -m); GA.push(k / nv, d); } for (i = 0; i < nu; i++) for (k = 0; k < nv; k++) { var a = b0 + i * (nv + 1) + k, c = a + nv + 1; GI.push(a, c, c + 1, a, c + 1, a + 1); } });
    var gi = new THREE.BufferGeometry(); gi.setAttribute('position', new THREE.Float32BufferAttribute(GP, 3)); gi.setAttribute('aA', new THREE.Float32BufferAttribute(GA, 2)); gi.setIndex(GI); gi.computeBoundingSphere();
    KI = new THREE.Mesh(gi, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_korisik', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uT: U.uT, uAks: U.uAks }, vertexShader: 'attribute vec2 aA; varying vec2 vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec2 vA; uniform float uT; uniform float uAks; void main(){ float a = pow( 1.0 - vA.x, 2.2 ) * ( 0.40 + 0.25 * uAks ) * ( 0.88 + 0.12 * sin( uT * 1.3 + vA.y * 0.5 ) ) * ( 1.0 - smoothstep( 45.0, 60.0, abs( vA.y ) ) ); gl_FragColor = vec4( 1.0, 0.42, 0.10, a );\n#include <colorspace_fragment>\n}' }), true)); KI.matrixAutoUpdate = false; KI.renderOrder = 5; S.add(KI); uzak.push({ o: KI, m0: 440, m1: 720 });
    /* yükselen kor parıltıları ve ısı buğusu (tek çizim) */
    var n = DV.pc ? 150 : 70, g3 = dortgen(n), A3 = []; for (i = 0; i < n; i++) { var d3 = (r() - 0.5) * 70, m3 = KOR.dm(d3) + (r() - 0.5) * KOR.en * 1.7; A3.push(Y.egri(m3) + d3, -m3, r(), i % 9 === 0 ? 1 : 0); } g3.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(A3), 4));
    KS = new THREE.Mesh(g3, maskeKoru(new THREE.ShaderMaterial({ name: 'd3_korkivilcim', transparent: true, depthWrite: false, uniforms: { uT: U.uT }, vertexShader: 'attribute vec4 aS; varying vec2 vQ; varying vec2 vA; uniform float uT; void main(){ vQ = position.xy; float f = fract( uT * ( 0.10 + 0.10 * aS.z ) + aS.z * 17.0 ); vec3 p = vec3( aS.x + 0.6 * sin( uT * 0.9 + aS.z * 40.0 ), ' + KY.toFixed(2) + ' + f * ( aS.w > 0.5 ? 2.2 : 5.0 ), aS.y + 0.5 * cos( uT * 0.7 + aS.z * 30.0 ) ); vec4 q = viewMatrix * vec4( p, 1.0 ); float b = aS.w > 0.5 ? 2.4 : 0.035 + 0.045 * fract( aS.z * 9.0 ); q.xy += position.xy * b * vec2( 1.0, aS.w > 0.5 ? 0.6 : 1.0 ); vA = vec2( aS.w, smoothstep( 0.0, 0.15, f ) * ( 1.0 - smoothstep( 0.5, 1.0, f ) ) * smoothstep( 1.0, 4.0, -q.z ) ); gl_Position = projectionMatrix * q; }', fragmentShader: 'varying vec2 vQ; varying vec2 vA; void main(){ float q = length( vQ ), a = max( 0.0, 1.0 - q ); a = vA.x > 0.5 ? a * a * 0.13 : 0.75 * smoothstep( 0.0, 0.6, a ); gl_FragColor = vec4( mix( vec3( 1.0, 0.25, 0.03 ), vec3( 1.0, 0.55, 0.12 ), a ), a * vA.y );\n#include <colorspace_fragment>\n}' }), true)); KS.frustumCulled = false; KS.renderOrder = 6; S.add(KS); uzak.push({ o: KS, m0: 540, m1: 690 });
    /* kortaş, babanın düz taşı ve kıyı kayaları */
    var T = yeni(); T.isi = [];
    function duzTas(x, z, y, ex, ez, us, no) { var gt = new THREE.SphereGeometry(1, 34, 16), p = gt.attributes.position; for (i = 0; i < p.count; i++) { var a = Math.atan2(p.getX(i), p.getZ(i)), h = p.getY(i), c = Math.sqrt(Math.max(0, 1 - h * h)), q = Math.pow(c, 0.35), l = (1 + 0.045 * Math.sin(a * 6 + no) + 0.03 * Math.sin(a * 11 + no * 2)) / Math.pow(Math.pow(Math.abs(Math.sin(a)), us) + Math.pow(Math.abs(Math.cos(a)), us), 1 / us); p.setXYZ(i, Math.sin(a) * q * l * ex, y - 0.62 - (h < -0.2 ? (y - KY) * 1.2 : 0) + (h > 0.55 ? 0.62 + (h - 1) * 0.1 : (h - 0.55) * 0.75 + 0.575), Math.cos(a) * q * l * ez); } gt.computeVertexNormals();
      kat(T, gt, function (px, py, pz) { return py > y - 0.12 ? (Math.sin(px * 3 + no) + Math.sin(pz * 2.3 + px) > 0.9 ? '#a892b4' : '#9a86a8') : py > KY + 0.12 ? '#6f5a80' : '#ff9a3c'; }, mat(x, 0, z, 0, 0, 0, 1)); for (i = T.isi.length * 3; i < T.p.length; i += 3) T.isi.push(0.11); }
    duzTas(KTAS.x, KTAS.z, KTY, 1.85, 1.8, 2, 1); duzTas(BT.x, -BT.m, BT.y, BT.en / 2 + 0.05, BT.boy / 2 + 0.1, 3.2, 4); BB.forEach(function (e, i) { duzTas(e.x, -e.m, e.y, e.en / 2 + 0.1, e.boy / 2 + 0.05, 3, 7 + i * 3); });
    for (i = 0; i < 4; i++) kure(T, i % 2 ? '#8ed63f' : '#6fc25a', KTAS.x + Math.sin(i * 1.7 + 0.5) * 1.25, KTY, KTAS.z + Math.cos(i * 1.7 + 0.5) * 1.2, 0.3, 0.07, 0.24, 9, 5); isi(T, 0.12);
    for (i = 0; i < 44; i++) { var s = i % 2 ? 1 : -1, d = (r() - 0.5) * 66; if (Math.abs(d) < 5.5) d += d < 0 ? -5.5 : 5.5; var m = KOR.dm(d) + s * (KOR.en + 0.9 + r() * 1.5), b = 0.45 + r() * 0.95, xx = Y.egri(m) + d; if (Y.yukseklik(xx, -m) > KY + 2.2) continue; kat(T, kayaGeo(i, 14, 9), ['#5d4a6e', '#6d5678', '#54425f'][i % 3], mat(xx, Y.yukseklik(xx, -m) + b * 0.12, -m, r(), r() * 6, r() * 0.5, b * 1.25, b * 0.85, b)); } isi(T, 0.1);
    tek(bitir(T), mal('d3_korkaya', {}, '', '', '', 'if ( vIsi > 0.105 && vIsi < 0.115 || vIsi > 0.89 ) { float th = vDun.y - ' + KY.toFixed(2) + ' + 0.035 * sin( vDun.x * 6.0 + vDun.z * 4.0 ), tl = sin( vDun.x * 3.0 + sin( vDun.z * 2.1 ) * 1.5 ) + sin( vDun.z * 3.3 + vDun.x ); vec3 tu = mix( vec3( 0.20, 0.15, 0.28 ), vec3( 0.27, 0.20, 0.35 ), smoothstep( 0.55, 0.62, tl ) ); vec3 ty = mix( vec3( 0.13, 0.085, 0.20 ), vec3( 0.20, 0.13, 0.27 ), smoothstep( 0.0, 0.1, sin( vDun.x * 5.0 - vDun.z * 4.0 ) ) ); diffuseColor.rgb = mix( mix( vec3( 1.0, 0.36, 0.06 ), ty, smoothstep( 0.02, 0.06, th ) ), tu, smoothstep( 0.42, 0.45, th ) ); } else if ( vIsi < 0.105 ) { float k1 = sin( vDun.x * 2.3 + sin( vDun.y * 3.1 ) * 1.5 ) + sin( vDun.z * 2.7 + sin( vDun.x * 1.9 + vDun.y ) * 1.4 ), k2 = sin( vDun.y * 9.0 + sin( vDun.x * 3.0 + vDun.z * 2.0 ) * 1.6 ); diffuseColor.rgb *= mix( 0.80, 1.18, smoothstep( -0.05, 0.05, k1 ) ) * ( 1.0 - 0.16 * smoothstep( 0.80, 0.88, k2 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.05, 0.03, 0.09 ), 0.6 * ( 1.0 - smoothstep( 0.0, fwidth( k1 ) * 1.2, abs( k1 - 0.9 ) ) ) ); } totalEmissiveRadiance += vec3( 1.0, 0.36, 0.05 ) * ( 1.0 - smoothstep( ' + (KY - 0.02).toFixed(2) + ', ' + (KY + 0.10).toFixed(2) + ', vDun.y ) ); totalEmissiveRadiance += diffuseColor.rgb * vIsi + vec3( 1.0, 0.30, 0.05 ) * 0.42 * ( 1.0 - smoothstep( ' + (KY - 0.1).toFixed(2) + ', ' + (KY + 0.75).toFixed(2) + ', vDun.y ) );'), PC, 480, 720);
  }

  /* ================= 5. SIRT YOLUNDAKİ KAYA YIĞINLARI ================= */
  /* yerleri ve `yikil` olayı dostlar3.js'te (DV.dostlar.YIGIN); o yoksa buradaki yedek yerler kullanılır ve olayı bu dosya yayar */
  var YG = [], YI, TS = [], YBAS = [[-1.5, 0.45, 0.2, 0.85], [0.1, 0.5, 0.5, 1.0], [1.55, 0.45, 0.1, 0.8], [-0.8, 0.5, -0.8, 0.9], [0.9, 0.45, -0.7, 0.85], [-0.75, 1.45, 0, 0.72], [0.7, 1.5, 0.05, 0.78], [0, 2.3, 0, 0.62], [-2.4, 0.2, 0.4, 0.42], [2.5, 0.2, -0.2, 0.45], [0.05, 3.0, 0, 0.34]], YMAX = 6;
  function yiginYer() {
    var r = DV.rasgele(55), L = DV.dostlar && DV.dostlar.YIGIN, i; YG.length = TS.length = 0; YG.dis = !!(L && L.length);
    (YG.dis ? L.slice(0, YMAX) : [[702, 0], [726, 1], [750, -1], [773, 0]].map(function (q, i) { return { no: i, m: q[0], d: q[1] }; })).forEach(function (e, i) { var x = Y.egri(e.m) + e.d; YG.push({ no: e.no === undefined ? i : e.no, m: e.m, d: e.d, x: x, y: Y.yukseklik(x, -e.m), z: -e.m, yikik: false, t: 9, yan: 0 }); });
    YG.forEach(function (e) { YBAS.forEach(function (q) { var bx = q[0], bz = q[2]; TS.push({ e: e, x: bx, y: q[1] + Y.yukseklik(e.x + bx, e.z + bz) - e.y, z: bz, b: q[3] * (0.92 + r() * 0.16), a: r() * 6, vx: bx * (1.6 + r()) + (r() - 0.5) * 3, yv: 5 + r() * 5, vy: 4 + r() * 4 + q[1], vz: -2 - r() * 4, w: (r() - 0.5) * 9 }); }); });
    YI.count = TS.length; yiginCiz(true);
  }
  function yiginKur() {
    var T = yeni(); kat(T, kayaGeo(2, 18, 12), function (x, y, z) { return y > 0.45 ? '#b79aa8' : Math.sin(x * 4) + Math.sin(z * 5 + y * 3) > 0.5 ? '#9b7d95' : '#87698a'; }); isi(T, 0.08);
    YI = cok(bitir(T), mal('d3_yigin', {}, '', BUY, '', KAYA_P), YMAX * YBAS.length, true, 560, 830); yiginYer();
    DV.on('hazir', yiginYer);
    DV.on('yikil', function (v) { for (var i = 0; i < YG.length; i++) if (YG[i].no === v.no && !YG[i].yikik) { YG[i].yikik = true; YG[i].t = 0; YG[i].yan = v.yan || 0; } });
  }
  function yiginCiz(hep) { for (var i = 0; i < TS.length; i++) { var q = TS[i], e = q.e, t = e.t, b = q.b, x = q.x, y = q.y, z = q.z; if (e.yikik) { x += (q.vx + q.yv * e.yan) * t; z += q.vz * t; y += q.vy * t - 9 * t * t; b *= Math.max(0.0001, 1 - yum(0.8, 1.35, t)); } else if (!hep) continue; YI.setMatrixAt(i, _m.compose(_p.set(e.x + x, e.y + y, e.z + z), _q.setFromEuler(_e.set(q.a + (e.yikik ? q.w * t : 0), q.a * 2, q.a * 0.5)), _s.set(b * 1.12, b * 0.9, b))); } YI.instanceMatrix.needsUpdate = true; }
  function yiginGuncelle(dt) {
    if (!YI.visible) return; var i, ca = false, o = DV.durum.oyuncu, tr = DV.durum.trex, bm = tr.hal === 'binek' ? Math.max(tr.m, o.m) : -999;
    for (i = 0; i < YG.length; i++) { var e = YG[i]; if (!YG.dis && !e.yikik && bm > e.m - 7 && bm < e.m + 6) DV.olay('yikil', { no: e.no, x: e.x, y: e.y + 1, z: e.z, yan: e.d > 0 ? 1 : -1 }); if (e.yikik && e.t < 1.5) { e.t += dt; ca = true; } }
    if (ca) yiginCiz(false);
  }

  /* ================= 6. KARA KUM YAPRAĞI ================= */
  var YP = new THREE.Group(); YP.name = 'd3_yaprak'; YP.visible = false;
  function yaprakKur() { // ~1,8 m boy, 1,15 m en; kenarları kalkık, burnu kıvrık
    var T = yeni(), EN = 0.98, BO = 1.45, i, k; function en(u) { return EN * Math.pow(Math.sin(PI * Math.pow(kis(u, 0, 1), 0.82)), 0.62) + 0.02; }
    function ust(u, w, v) { var s = w * 2 - 1; return v.set(s * en(u), 0.02 + 0.30 * s * s * en(u) / EN + 0.62 * Math.pow(Math.max(0, u - 0.62) / 0.38, 2) + 0.16 * Math.pow(Math.max(0, 0.25 - u) / 0.25, 2) + 0.012 * Math.sin(u * 30) * Math.abs(s), (u - 0.5) * BO * 2 - 0.42 * Math.pow(Math.max(0, u - 0.75) / 0.25, 2)); }
    [false, true].forEach(function (t) { kat(T, izgara(26, 14, function (u, w, v) { ust(u, w, v); if (t) v.y -= 0.045; }, t), function (x, y, z) { var u = kis(z / (BO * 2) + 0.5, 0.02, 0.98), s = Math.abs(x) / en(u), b = Math.floor((u * 9 - s * 1.5) + 20) % 2; return s > 0.86 ? '#2f9a4a' : b ? (t ? '#7ccf58' : '#6cc93e') : (t ? '#97de6c' : '#a0e85a'); }); });
    var dm = []; for (i = 0; i <= 12; i++) { ust(0.01 + i / 12 * 0.98, 0.5, _p); dm.push(V(_p.x, _p.y + 0.01, _p.z)); } boru(T, dm, 0.045, '#e3f59a', 24, 6); boru(T, [dm[0].clone(), V(0.05, 0.3, -BO - 0.25), V(0, 0.62, -BO - 0.38)], 0.05, '#5fb53a', 6, 6);
    for (i = 1; i < 8; i++) [-1, 1].forEach(function (s) { var a = [], u = 0.06 + i * 0.105; for (k = 0; k < 4; k++) { ust(Math.min(0.99, u + k * 0.04), 0.5 + s * k * 0.145, _p); a.push(V(_p.x, _p.y + 0.008, _p.z)); } boru(T, a, 0.018, '#d2ef80', 5, 4); });
    isi(T, 0.12); var g = bitir(T); g.scale(0.6, 0.6, 0.62); var o = new THREE.Mesh(g, mal('d3_yaprak', {}, '', 'transformed.y += 0.02 * sin( uT * 9.0 + position.z * 6.0 ) * abs( position.x );')); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; YP.add(o); S.add(YP);
  }

  /* ---------- dışa açılan ---------- */
  var kopruV = V(0, 0, 0), kopruQ = new THREE.Quaternion();
  var D3 = DV.dunya3 = { dag: dag, krater: { x: KRX, y: KRY, z: KRZ, r: KR.r }, tikac: tk, gayzer: GZ, davul: DL, davulRenk: DR.map(function (c) { return parseInt(c.slice(1), 16); }), yiginlar: YG, kumYaprak: YP, babaTas: BT, korY: KY, u: U,
    gayzerUst: function (no) { var e = GZ[no]; return e && e.h > 0.3 ? e.y + 0.3 + e.h : null; },
    yuzey: function (x, z) {
      var m = -z, i, e, dx, dz, q;
      if (m > 208 && m < 282) { for (i = 0; i < GZ.length; i++) { e = GZ[i]; dx = x - e.x; dz = z - e.z; q = dx * dx + dz * dz; if (q < 7.8) { q = Math.sqrt(q); return Math.max(Y.yukseklik(x, z), e.y + 0.40 * (1 - yum(1.7, 2.75, q)) - 0.10 * (1 - yum(1.15, 1.45, q))); } } return null; }
      if (m > 306 && m < 324) { for (i = 0; i < DL.length; i++) { e = DL[i]; dx = x - e.x; dz = z - e.z; q = dx * dx + dz * dz; if (q < 2.13) return e.ust + 0.04 - e.bas * (0.16 + 0.26 * Math.max(0, 1 - q / 1.93)); } return null; }
      if (m > 620 && m < 648) {
        dx = x - KTAS.x; dz = z - KTAS.z; if (dx * dx + dz * dz < 2.9) return KTY;
        var ST = DV.stego; if (DV.durum.trex.hal === 'kopru' && ST) { if (ST.sirtY) { q = ST.sirtY(x, z); if (typeof q === 'number') return q; } else if (ST.sirt) { ST.sirt(kopruV, kopruQ); if (Math.abs(x - kopruV.x) < 1.15 && m > 626 && m < 642) return Math.max(Y.yukseklik(x, z), kopruV.y); } }
        for (i = 0; i < 2; i++) { e = BB[i]; if (Math.abs(x - e.x) < 1.35 && Math.abs(m - e.m) < e.boy / 2) return Math.max(e.y, Y.yukseklik(x, z)); }
        if (Math.abs(x - BT.x) < 1.4 && Math.abs(m - BT.m) < 2.5) return BT.y;
      }
      return null;
    } };
  function sil() { patliyor = false; dolu = 0; hik.x = hik.v = hik.isik = 0; tk.hal = 'dur'; tk.ey = tk.v = tk.sal = tk.sv = 0; YG.forEach(function (e) { e.yikik = false; e.t = 0; }); if (YI) yiginCiz(true); tur.cal = false; GZ.forEach(function (e) { e.faz = 'dur'; e.h = e.v = 0; }); }
  function firlat() { if (tk.hal !== 'dur') return; tk.hal = 'uctu'; tk.t = 0; patliyor = true; hik.v += 9; }
  DV.modul('dunya3', {
    kur: function (ctx) {
      C = ctx; S = ctx.sahne; [dagKur, gayzerKur, davulKur, korKur, yiginKur, yaprakKur].forEach(function (f) { DV.dene('dunya3:' + f.name, f); });
      DV.on('hickirik', function (v) { hikirt(v && v.guc !== undefined ? v.guc : 0.5); });
      DV.on('tikac', function (v) { var n = v.no || 1; tk.sv += (n === 2 ? -1 : 1) * (1.4 + n * 0.9); tk.v += 5 + n * 5; hik.isik = Math.max(hik.isik, 0.4 + 0.2 * n); });
      DV.on('patlama', function (v) { if (v.faz === 'basla') firlat(); else if (v.faz === 'bitti') patliyor = false; });
      DV.on('isinla', sil); DV.on('sifirla', sil); DV.on('yeniden', sil);
    },
    guncelle: function (dt, t, c) {
      var km = -c.kamera.position.z, i, u; U.uFz.value.copy(DV.durum.oyuncu); U.uT.value = t; U.uAks.value = kis((Y.gun(DV.durum.oyuncu.m) - 0.45) / 0.5, 0, 1);
      for (i = 0; i < uzak.length; i++) { u = uzak[i]; u.o.visible = km > u.m0 - (DV.pc ? 250 : 0) && km < u.m1 + (DV.pc ? 150 : 0); }
      if (HALE) dagGuncelle(dt, t, c); if (GPAR) gayzerGuncelle(dt, t); if (HL) davulGuncelle(dt, t); if (YI) yiginGuncelle(dt);
    }
  });
})();
