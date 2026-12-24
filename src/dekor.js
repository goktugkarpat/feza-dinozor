/* Dekor: kütükler, geçit kayaları, dev içi boş kütük, nehir taşları, yuva, dağınık kayalar, uzaktaki uzun boyunlular, uçanlar.
   Sahibi: dekor ajanı. Modeller: tools/dekor/yap.py → model/dekor.js; çizgi roman boyası: tools/murekkep/dekor_atlas.py. Yerler DV.yol.ENGEL'den.
   Zıplatan mantarlar, yol kenarı süsleri, yuva ve kovalamaca sürprizleri (sarmaşık, sürü, zıplayan yavrular) kodda üretilir.
   DV.dekor.yuzey(x,z)    → basılan yüzeyin dünya yüksekliği (nehir taşı, dev kütüğün iç tabanı, yuva) ya da null. Çöp üretmez.
   DV.dekor.kutukUst(x,z) → yatık kütüğün üst yüksekliği ya da null.
   DV.dekor.budak         → göz deliği {x,y,z,nx,nz} (n: dışa bakan yön) */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, yum = DV.yum, yaklas = DV.yaklas, PI = Math.PI;
  var S, C, G = {}, M, MT, MI, DO, DT, taslar = [], kutukler = [], pencereler = [], uzak = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  var B2 = DV.bolum === 2, B3 = DV.bolum === 3, B1 = !B2 && !B3, IK = Y.engel('icikutuk')[0] || { m: -9999, d: 0, yok: true }, YV = Y.engel('yuva')[0], IKY = Y.yukseklik(Y.egri(IK.m), -IK.m);
  function yumT(a, b, x) { return a < b ? yum(a, b, x) : 1 - yum(b, a, x); }
  function Hy(r, a) { // yuva kesiti: tools/dekor/yap.py ile aynı
    var k = 1.15 - 0.62 * yumT(0.85, 0.35, Math.abs(a)); return r < 4.15 ? 0.24 + (k - 0.24) * yum(2.5, 4.15, r) : k * yumT(5.7, 4.15, r);
  }
  DV.dekor = {
    budak: { x: Y.egri(355) - 1.722, y: IKY + 1.449, z: -355, nx: -1, nz: 0 },
    yuzey: function (x, z) {
      var i, t, dx, dz, m = -z;
      if (B2) { t = DV.dunya2 && DV.dunya2.yuzey ? DV.dunya2.yuzey(x, z) : null; if (t !== null && t !== undefined) return t; } else if (B3) { t = DV.dunya3 && DV.dunya3.yuzey ? DV.dunya3.yuzey(x, z) : null; return t === undefined ? null : t; } else
      if (m > 515 && m < 550) { for (i = 0; i < taslar.length; i++) { t = taslar[i]; dx = x - t.x; dz = z - t.z; if (dx * dx + dz * dz < t.r * t.r) return t.y; } return null; }
      if (m > IK.m - 10 && m < IK.m + 10.4) { dx = Math.abs(x - Y.egri(m)); if (dx > 1.36) return null; return Y.yukseklik(Y.egri(m) + (x - Y.egri(m)) * 0.7, z) + 0.035 + 0.3 * yum(0.75, 1.36, dx); }
      dx = x - YV.x; dz = z - YV.z; t = dx * dx + dz * dz; if (t < 32.4) return Math.max(YV.y + Hy(Math.sqrt(t), Math.atan2(dx, dz)), Y.yukseklik(x, z));
      return null;
    },
    kutukUst: function (x, z) { for (var i = 0; i < kutukler.length; i++) { var k = kutukler[i], d = z - k.z; if (Math.abs(d) < k.r && Math.abs(x - k.x) < k.en) return k.y + Math.sqrt(k.r * k.r - d * d) - k.r; } return null; }
  };

  /* ---------- malzeme: 5 katmanlı doku dizisi, yosun karışımı, köşe gölgesi ---------- */
  var TEPE_T = 'attribute vec4 aRenk; attribute vec4 aEk; varying vec4 vRk; varying vec4 vEk; varying vec2 vDu; varying vec3 vOp; varying vec3 vNo; varying mat3 vDM;\n';
  var TEPE = `
	vRk = aRenk; vEk = aEk; vDu = uv; vNo = normal; vOp = position;
	#ifdef USE_INSTANCING
		vec3 dO = vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) );
		vOp = position * dO + fract( instanceMatrix[3].xzx * 0.137 ) * 7.0; vDu += fract( instanceMatrix[3].zx * 0.173 );
		vDM = normalMatrix * mat3( instanceMatrix[0].xyz / dO.x, instanceMatrix[1].xyz / dO.y, instanceMatrix[2].xyz / dO.z );
	#else
		vDM = normalMatrix;
	#endif
`;
  var PARCA_T = `
uniform highp sampler2DArray uKR; uniform highp sampler2DArray uKN; uniform sampler2D uKY;
varying vec4 vRk; varying vec4 vEk; varying vec2 vDu; varying vec3 vOp; varying vec3 vNo; varying mat3 vDM;
vec3 dkEgim( vec3 dx, vec3 dy, vec3 N, float a, float b ) { vec3 g = cross( dy, N ) * a + cross( N, dx ) * b; return g * sign( dot( dx, cross( dy, N ) ) ) / max( length( g ), 1e-9 ); }
`;
  var PARCA = `
	float dkK = floor( vEk.x * 25.5 + 0.5 ), dkR = 0.75; vec3 dkN = normalize( vNo ), dkD = vec3( 0.0 ), dkC = vec3( 1.0 ), dkI = vec3( 0.0 );
	vec3 dxP = dFdx( vOp ), dyP = dFdy( vOp ); vec2 dxU = dFdx( vDu ), dyU = dFdy( vDu );
	if ( dkK < 1.5 || ( dkK > 2.5 && dkK < 3.5 ) ) {
		vec3 q = vec3( vDu, dkK ); dkC = textureGrad( uKR, q, dxU, dyU ).rgb; vec3 n = textureGrad( uKN, q, dxU, dyU ).rgb; dkR = n.b; n.xy = n.xy * 2.0 - 1.0;
		dkD = ( dkEgim( dxP, dyP, dkN, dxU.x, dyU.x ) * n.x + dkEgim( dxP, dyP, dkN, dxU.y, dyU.y ) * n.y ) * 0.55;
	} else if ( dkK < 2.5 ) {
		vec3 w = pow( abs( dkN ), vec3( 5.0 ) ); w /= w.x + w.y + w.z; vec3 p = vOp * 0.43, a = dxP * 0.43, b = dyP * 0.43; dkC = vec3( 0.0 ); dkR = 0.0; vec3 n;
		if ( w.x > 0.03 ) { dkC += w.x * textureGrad( uKR, vec3( p.zy, 2.0 ), a.zy, b.zy ).rgb; n = textureGrad( uKN, vec3( p.zy, 2.0 ), a.zy, b.zy ).rgb; dkR += w.x * n.b; dkD += w.x * vec3( 0.0, n.y - 0.5, n.x - 0.5 ); }
		if ( w.y > 0.03 ) { dkC += w.y * textureGrad( uKR, vec3( p.xz, 2.0 ), a.xz, b.xz ).rgb; n = textureGrad( uKN, vec3( p.xz, 2.0 ), a.xz, b.xz ).rgb; dkR += w.y * n.b; dkD += w.y * vec3( n.x - 0.5, 0.0, n.y - 0.5 ); }
		if ( w.z > 0.03 ) { dkC += w.z * textureGrad( uKR, vec3( p.xy, 2.0 ), a.xy, b.xy ).rgb; n = textureGrad( uKN, vec3( p.xy, 2.0 ), a.xy, b.xy ).rgb; dkR += w.z * n.b; dkD += w.z * vec3( n.x - 0.5, n.y - 0.5, 0.0 ); }
		dkD *= 1.1;
	} else if ( dkK > 5.5 ) {
		dkC = textureGrad( uKY, vDu, dxU, dyU ).rgb; dkR = 0.5; // yavrunun yumurtasıyla aynı kabuk
	}
	dkC *= vRk.rgb * 2.0;
	#ifndef DK_IZ
	if ( vEk.y > 0.01 && dkK < 4.5 ) {
		vec3 an = abs( dkN ), p = vOp * 0.95, a = dxP * 0.95, b = dyP * 0.95; vec2 q, qa, qb; vec3 T, B;
		if ( an.y > an.x * 0.8 && an.y > an.z * 0.8 ) { q = p.xz; qa = a.xz; qb = b.xz; T = vec3( 1, 0, 0 ); B = vec3( 0, 0, 1 ); } else if ( an.x > an.z ) { q = p.zy; qa = a.zy; qb = b.zy; T = vec3( 0, 0, 1 ); B = vec3( 0, 1, 0 ); } else { q = p.xy; qa = a.xy; qb = b.xy; T = vec3( 1, 0, 0 ); B = vec3( 0, 1, 0 ); }
		vec3 yc = textureGrad( uKR, vec3( q, 4.0 ), qa, qb ).rgb, yn = textureGrad( uKN, vec3( q, 4.0 ), qa, qb ).rgb;
		float yb = textureLod( uKR, vec3( q * 0.5, 4.0 ), 5.0 ).g; // kenar yumuşak dokudan: tırtıklı, delik deşik değil, tombul yosun dili
		float yk = vEk.y * 1.45 - 0.36 + yb * 0.45 + 0.05 * sin( p.x * 5.1 + 1.7 * sin( p.y * 3.3 ) ) * sin( p.z * 4.7 + p.y * 4.1 ); float w = smoothstep( 0.05, 0.09, yk );
		float cz = smoothstep( 0.012, 0.042, yk ) * ( 1.0 - w ) * smoothstep( 0.25, 0.8, length( vec2( dFdx( yk ), dFdy( yk ) ) ) / max( length( a ) + length( b ), 1e-5 ) * 2.0 ); // (yayvan yerde kara leke olmaz) yosun kenarında mürekkep çizgisi
		vec3 yr = yc * mix( vec3( 0.92, 0.96, 0.85 ), vec3( 1.12, 1.1, 0.9 ), vRk.g * vRk.a ); dkI = yr * w * 0.35; dkC = mix( mix( dkC, vec3( 0.016, 0.008, 0.014 ), cz ), yr, w ); dkD = mix( dkD, ( T * ( yn.x - 0.5 ) + B * ( yn.y - 0.5 ) ) * 0.8, w ); dkR = mix( dkR, 0.95, w );
	}
	#else
		diffuseColor.a *= vEk.z; dkD *= 1.0 - 0.96 * smoothstep( 0.5, 0.95, vEk.w );
	#endif
	dkR = mix( dkR, 0.10, vEk.w ); diffuseColor.rgb *= dkC; float dkA = vRk.a * vRk.a;
`;
  function malzemeKur(R, N, K) {
    function yap(o, iz) {
      var m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 0 }, o)); m.defines = Object.assign(m.defines || {}, iz ? { DK_IZ: 1 } : {});
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uKR = { value: R }; sh.uniforms.uKN = { value: N }; sh.uniforms.uKY = { value: K };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + TEPE_T).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + TEPE);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PARCA_T).replace('#include <color_fragment>', PARCA)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( dkR, 0.05, 1.0 );')
          .replace('#include <normal_fragment_maps>', 'normal = normalize( normal + vDM * ( dkD - dkN * dot( dkD, dkN ) ) );')
          .replace('#include <emissivemap_fragment>', '#ifndef DK_IZ\n totalEmissiveRadiance += dkC * vEk.z * vec3( 0.62, 0.47, 0.30 );\n#endif')
          .replace('#include <aomap_fragment>', 'float dkG = 0.42 + 0.58 * dkA; reflectedLight.indirectDiffuse *= mix( vec3( 0.86, 0.78, 1.0 ) * dkG, vec3( 1.0 ), dkA ); reflectedLight.directDiffuse *= 0.62 + 0.38 * dkA; reflectedLight.indirectSpecular *= dkA * 0.9; reflectedLight.directDiffuse += dkI * pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 ) * reflectedLight.indirectDiffuse * 1.2;');
      };
      return m;
    }
    // örnekli ve tek nesneler ayrı malzeme: ortak olsa three.js program anahtarını her karede yeniden hesaplar
    M = yap({ name: 'dekor_ornekli' }); MT = yap({ name: 'dekor_tek' }); [M, MT].forEach(function (m) { var f = m.onBeforeCompile; f = m._dvO || f; m.onBeforeCompile = function (sh, r) { f.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', KESILMEZ); }; }); DO = new THREE.MeshDepthMaterial({ name: 'dekor_golge_ornekli' }); DT = new THREE.MeshDepthMaterial({ name: 'dekor_golge_tek' });
    MI = yap({ name: 'dekor_iz', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, true);
    if (DV.goruntu && DV.goruntu.hazirla) { DV.goruntu.hazirla(M, {}); DV.goruntu.hazirla(MT, {}); DV.goruntu.hazirla(MI, {}); }
  }
  function dizi(res, srgb, bol) { // üst üste 5 katmanlı resim → doku dizisi (bol: küçültme)
    var W = res.width, w = W / bol, h = res.height / bol, t = document.createElement('canvas'); t.width = w; t.height = h; var x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'low'; for (var i = 0; i * w < h; i++) x.drawImage(res, 0, i * W, W, W, 0, i * w, w, w);
    var d = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, w, h).data.buffer), w, w, h / w | 0); t.width = t.height = 1;
    d.format = THREE.RGBAFormat; d.type = THREE.UnsignedByteType; if (srgb) d.colorSpace = THREE.SRGBColorSpace; d.wrapS = d.wrapT = THREE.RepeatWrapping; d.minFilter = THREE.LinearMipmapLinearFilter; d.magFilter = THREE.LinearFilter; d.generateMipmaps = true; d.anisotropy = DV.pc ? C.cizici.capabilities.getMaxAnisotropy() : srgb ? 4 : 2; d.needsUpdate = true;
    C.cizici.initTexture(d); d.image.data = null; return d; // yüklendi, bellekteki kopya bırakılır
  }
  /* iPad'de gölgeye ağın sade kopyası (dizinin sonundaki üçgenler) ve yalnız yakındaki örnekler çizilir; bilgisayarda asıl ağ ve hepsi */
  function golgele(o) {
    var g = o.geometry, n = g.userData.asil; if (!n) return; var hep = g.index.count; g.setDrawRange(0, n); if (DV.pc) return;
    o.onBeforeShadow = function () { g.setDrawRange(n, hep - n); if (o.isInstancedMesh) { o.tam = o.count; o.count = Math.min(o.count, o.yakin); } };
    o.onAfterShadow = function () { g.setDrawRange(0, n); if (o.isInstancedMesh) o.count = o.tam; };
  }
  function ornek(geo, mal, n, golge) { var a = new THREE.InstancedMesh(geo, mal, n); a.castShadow = golge !== false; a.receiveShadow = true; a.count = 0; a.yakin = n; a.customDepthMaterial = DO; golgele(a); S.add(a); return a; }
  /* yalnız kameranın önündeki yol parçasında duranları çizen örnek kümesi */
  function pencere(geo, liste, on, golge, mal) { // boş liste de olur (2. bölümde nehir taşı yok)
    liste.sort(function (a, b) { return a.m - b.m; }); var p = { o: ornek(geo, mal || M, liste.length || 1, golge), l: liste, on: DV.pc ? on * 2.4 : on, son: 1e9, yn: 0 }; pencereler.push(p); return p;
  }
  /* Uzaktan gelen, menzilin son %14'ünde yerden büyüyerek belirir (asla birden değil). Bilgisayarda ve kamera dönerken iki yan da çizilir. */
  var donus = false; // kamera öne/arkaya dönüyor: iki yan da görünür
  function yenile(p, m, yn) {
    var iki = DV.pc || donus ? 1 : 0, kod = yn + iki * 4; if (Math.abs(m - p.son) < 0.12 && kod === p.yn) return; p.son = m; p.yn = kod;
    var ard = iki ? p.on : 14, a = yn > 0 ? m - ard : m - p.on, b = yn > 0 ? m + p.on : m + ard, n = 0, L = p.l.length, y = 0, bant = p.on * 0.14, A = p.o.instanceMatrix.array;
    for (var i = 0; i < L; i++) { var k = p.l[yn > 0 ? i : L - 1 - i]; k.yer = -1; if (k.m > a && k.m < b) {
      var uz = Math.abs(k.m - m); k.yer = n; p.o.setMatrixAt(n, k.mat);
      if (uz > p.on - bant) { var q = n * 16, f = Math.max(0.002, 1 - yum(p.on - bant, p.on, uz)); for (var h = 0; h < 11; h++) A[q + h] *= f; }
      n++; if (uz < 48) y = n; } } // yakındakiler başta: iPad'de gölge yalnız onlardan
    p.o.yakin = y; p.o.count = n; p.o.visible = n > 0; p.o.instanceMatrix.needsUpdate = true;
    if (DV.pc) p.o.frustumCulled = false; else if (n && (Math.abs(m - (p.kureM === undefined ? 1e9 : p.kureM)) > 3 || p.kureN !== n)) { p.kureM = m; p.kureN = n; p.o.computeBoundingSphere(); p.o.boundingSphere.radius += 2; } // tablette kadraj dışındaki küme çizilmez
  }
  function mat(x, y, z, rx, ry, rz, sx, sy, sz) { return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz)); }
  function sabit(ad, m, on, mal) { var a = new THREE.Mesh(G[ad], mal || MT); a.name = 'dekor_' + ad; if (!mal) a.customDepthMaterial = DT; a.position.set(Y.egri(m), Y.yukseklik(Y.egri(m), -m), -m); a.castShadow = a.receiveShadow = true; golgele(a); a.updateMatrixWorld(); a.matrixAutoUpdate = false; S.add(a); uzak.push({ o: a, m: m, on: on }); return a; }

  /* ---------- dağınık kayalar ve dallar ---------- */
  function bosMu(m, d, r) { // yol, T. rex güzergâhı ve engeller boş kalsın
    if (Math.abs(d) - r < Y.yariEn(m) + 0.6) return false;
    if (B3) return !((m < 22 && d < 0 && d > -16) || (m > 198 && m < 298) || (m > 604 && m < 672) || (m > 786) || (m > 356 && m < 452 && d < 0) || (m > 668 && d > 0) || (m > 356 && Math.abs(d) - r < Y.yariEn(m) + 2));
    if (B2) return !((m > 286 && m < 352) || (m > 366 && m < 488 && Math.abs(d) < 15) || (m > 480 && m < 604) || (m > 768 && m < 826 && Math.abs(d) < 26) || (m > 940) || (m < 22 && d < 0));
    if (m > 312 && m < 372 && d < 0) return false; if (m > 367 && m < 470 && d < -7 + r && d > -15 - r) return false;
    if (m > 76 && m < 92 && d < -6 + r && d > -24 - r) return false; if (m > 560 && m < 662 && d > 4 - r && d < 12 + r) return false; if (m > 742 && m < 780 && Math.abs(d) < 12) return false; return true;
  }
  function dip(x, z, r) { var h = Y.yukseklik(x, z); for (var i = 0; i < 8; i++) h = Math.min(h, Y.yukseklik(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r)); return h; } // eğimde alt kenar da gömülsün
  function yatir(m4, x, z, a, b) { // dal: yamacın eğimine yatırılır
    var e = 1.6, n = new THREE.Vector3(Y.yukseklik(x - e, z) - Y.yukseklik(x + e, z), 2 * e, Y.yukseklik(x, z - e) - Y.yukseklik(x, z + e)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(_q.setFromEuler(_e.set(0, a, 0)));
    return m4.compose(_p.set(x, Y.yukseklik(x, z) - 0.06, z), q, _s.setScalar(b));
  }
  function serp() {
    var r = DV.rasgele(4711), K = [[], [], []], D = [], i, m, d, b, x, z;
    function kaya(t, m, d, b, by, bz) { if (B3 && !DV.pc) t = t % 2; x = Y.egri(m) + d; z = -m; K[t].push({ m: m, mat: mat(x, dip(x, z, b * 0.85) - b * (t === 1 ? 0.46 : 0.24), z, (r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3, b, by || b * (0.8 + r() * 0.4), bz || b) }); }
    for (i = 0; i < 900 && K[0].length + K[1].length + K[2].length < (B2 ? 150 : 130); i++) {
      m = -30 + r() * (B2 ? 970 : 850); d = (r() < 0.5 ? -1 : 1) * (Y.yariEn(m) + 0.6 + Math.pow(r(), 1.7) * 26); b = 0.25 + Math.pow(r(), 3) * 2.1; if (!bosMu(m, d, b * 1.3) || B1 && m > 511 && m < 568 && Math.abs(d) < 12 + b) continue; // uzunboyun nehri geçerken yürüdüğü yer boş
      kaya(r() * 3 | 0, m, d, b); if (b > 0.9) for (var j = 0; j < 3; j++) { var a = r() * 6.28, e = b * (1.1 + r() * 0.7); if (bosMu(m + Math.sin(a) * e, d + Math.cos(a) * e, 0.3)) kaya(r() * 3 | 0, m + Math.sin(a) * e, d + Math.cos(a) * e, b * (0.18 + r() * 0.25)); }
    }
    if (B1) [[517, -13, 0.9], [517.5, 13.4, 1.1], [546, -13, 1.0], [547, 13.2, 1.3], [544.5, -15.5, 1.2], [519.5, 15.6, 0.8], // nehir kıyısı: uzunboyunun ayak hattının dışında
      [345, 4.9, 1.5], [346.5, 7.4, 2.3], [349, 5.2, 1.3], [343.4, 6.6, 0.8], [351, 8.4, 2.0], [364.5, 4.2, 1.2], [366, 6.4, 1.9], [362, 5.6, 1.5], [367.4, 4.3, 0.5], [343.8, 3.7, 0.45]].forEach(function (a, i) { kaya(i % 3, a[0], a[1], a[2]); }); // dev kütüğün sağ yanı
    for (i = 0; i < 260 && D.length < 30; i++) { m = -10 + r() * (B2 ? 940 : 830); d = (r() < 0.5 ? -1 : 1) * (Y.yariEn(m) + 1.5 + Math.pow(r(), 1.5) * 16); if (!bosMu(m, d, 1.4)) continue; x = Y.egri(m) + d; b = 0.7 + r() * 0.8; D.push({ m: m, mat: yatir(new THREE.Matrix4(), x, -m, r() * 6.28, b) }); }
    for (i = 0; i < 3; i++) if (K[i].length) { pencere(G['kaya' + (i + 1)], K[i], 105); katilar.push([G['kaya' + (i + 1)], K[i], 'kaya']); } if (!B3 || DV.pc) pencere(G.dal, D, 70, DV.pc);
  }

  /* ---------- içinden geçilen dev kütük: yuvarlak, dolgun, ahşap. Tek kapalı yüzey: iç duvar → tombul ağız → kabuk → öteki ağız.
     Yerel köken m355 zemini; s = 0 giriş … 18 çıkış, t = çevre açısı. Budak deliği (T. rex'in gözü) s 9, t TB. */
  var TBOY = 18, TB = PI - 0.262, YARIK = [[2.9, 1.95, 1.0, 0.10], [5.6, 1.15, 1.0, 0.09], [7.9, 1.80, 1.2, 0.11], [11.0, 1.25, 1.2, 0.12], [13.9, 1.75, 0.75, 0.24], [15.9, 1.05, 0.8, 0.10]];
  function eks(s_) { return Y.egri(346 + s_) - Y.egri(355); }
  function tRi(s_, t) { return 1.61 + 0.022 * Math.sin(t * 3 + s_ * 0.7) + 0.018 * Math.sin(t * 5 - s_ * 1.1 + 2) + 0.16 * Math.pow(yumT(1.5, 0, s_) + yumT(16.5, 18, s_), 1.6); }
  function tRd(s_, t) { var u = t * 11 + 0.8 * Math.sin(s_ * 0.7) + 0.4 * Math.sin(s_ * 1.9 + t * 2), ust = Math.sin(t), agiz = yumT(2.6, 0, s_), son_ = yumT(15.8, 18, s_);
    return 2.06 + 0.035 * Math.cos(u) + 0.05 * Math.sin(s_ * 0.55 + t) + 0.10 * yum(0.35, 0.95, ust + 0.25 * Math.sin(s_ * 1.1 + t * 2)) + agiz * (0.20 + 0.10 * Math.cos(t * 5 + 0.6)) + son_ * (0.12 + 0.06 * Math.cos(t * 5 + 2)); }
  function tNok(r, s_, t, h) { return h.set(eks(s_) + Math.cos(t) * r, 1 + Math.sin(t) * r, 9 - s_); }
  function tunelGeo() {
    var ns = DV.pc ? 130 : 46, nt = DV.pc ? 132 : 56, na = DV.pc ? 9 : 5, P = [], K = [], I = [], v = new THREE.Vector3(), sira = 0, i, j, a;
    function halka(s_, tip, fi) { for (var q = 0; q <= nt; q++) { var t = q / nt * PI * 2 - PI / 2, ri = tRi(s_, t), rd = tRd(s_, t), r = tip === 1 ? ri : tip === 0 ? rd : (ri + rd) / 2 - Math.cos(fi) * (rd - ri) / 2, ss = tip === 2 ? s_ + (s_ < 9 ? -1 : 1) * Math.sin(fi) * (rd - ri) * 0.42 : s_; tNok(r, ss, t, v); P.push(v.x, v.y, v.z); K.push(ss, tip === 2 ? 2 + (1 - Math.cos(fi)) * 0.4 : tip, t); }
      if (sira) for (q = 0; q < nt; q++) { var o = (sira - 1) * (nt + 1) + q, y = o + nt + 1; I.push(o, y, o + 1, o + 1, y, y + 1); } sira++; }
    for (i = ns; i >= 0; i--) halka(i / ns * TBOY, 1); for (a = 0; a <= na; a++) halka(0, 2, a / na * PI); for (i = 0; i <= ns; i++) halka(i / ns * TBOY, 0); for (a = na; a >= 0; a--) halka(TBOY, 2, a / na * PI);
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); var N = g.attributes.normal, h = nt + 1; // dikişin iki yanı aynı normali paylaşır
    for (i = 0; i < sira; i++) { var i0 = i * h, i1 = i0 + nt; v.set(N.getX(i0) + N.getX(i1), N.getY(i0) + N.getY(i1), N.getZ(i0) + N.getZ(i1)).normalize(); N.setXYZ(i0, v.x, v.y, v.z); N.setXYZ(i1, v.x, v.y, v.z); }
    var T = yeniParca(), kat_ = [], n0 = P.length / 3; for (i = 0; i < I.length; i++) { j = I[i]; T.p.push(P[j * 3], P[j * 3 + 1], P[j * 3 + 2]); T.n.push(N.getX(j), N.getY(j), N.getZ(j)); T.c.push(1, 1, 1); kat_.push(K[j * 3], K[j * 3 + 1], K[j * 3 + 2]); }
    /* budak deliğinin tombul kenarı */
    var nf = DV.pc ? 40 : 20, HL = [[0.74, -0.01, 0], [0.62, -0.09, 0], [0.50, -0.04, 0], [0.455, 0.12, 0], [0.455, 0, 1], [0.50, 0.05, 1], [0.62, 0.10, 1], [0.76, -0.02, 1]], HP = [], HI = [];
    HL.forEach(function (q, k) { for (var f = 0; f <= nf; f++) { var fi = f / nf * PI * 2, hr = q[0] * (1 + 0.05 * Math.sin(fi * 3 + 1)), ss = 9 + Math.cos(fi) * hr, t = TB + Math.sin(fi) * hr / 1.75; tNok((q[2] ? tRd(ss, t) : tRi(ss, t)) + q[1], ss, t, v); HP.push(v.x, v.y, v.z); if (k && f < nf) { var o = (k - 1) * (nf + 1) + f, y = o + nf + 1; HI.push(o, o + 1, y, o + 1, y + 1, y); } } });
    var hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(HP, 3)); hg.setIndex(HI); hg.computeVertexNormals(); kat(T, hg, '#a85a2c');
    /* ağız kökleri: tombul, yere kıvrılan; iki yanda. Kırık dal dipleri tepede */
    function kok(t0, L, r0, z0, yn_) { var A = [], n = DV.pc ? 14 : 8, m_ = DV.pc ? 12 : 7, Q = [], F = [], N_ = [], tg = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), c = new THREE.Vector3(), ek_ = new THREE.Vector3();
      for (var k = 0; k <= n; k++) { var u = k / n, r = 1.78 + L * u, x = eks(z0) + Math.cos(t0) * r, z = 9 - z0 + yn_ * (u * L * 0.35 + 0.22 * Math.sin(u * 4.5)), yer = Y.yukseklik(Y.egri(355) + x, -355 + z) - IKY, w0 = r0 * (1.5 - 1.25 * u); A.push(new THREE.Vector3(x, DV.kar(1 + Math.sin(t0) * 1.78, yer + w0 * 0.35 - 0.14 * yum(0.75, 1, u), yum(0, 0.55, u)), z)); }
      for (k = 0; k <= n; k++) { u = k / n; tg.copy(A[Math.min(n, k + 1)]).sub(A[Math.max(0, k - 1)]).normalize(); e1.crossVectors(tg, ek_.set(0, 1, 0.01)).normalize(); e2.crossVectors(e1, tg); var w = r0 * (1.5 - 1.25 * u) * Math.sqrt(Math.max(0.02, 1 - Math.pow(u, 6))); for (var q = 0; q <= m_; q++) { var f = q / m_ * PI * 2; c.copy(e1).multiplyScalar(Math.cos(f)).addScaledVector(e2, Math.sin(f)); N_.push(c.x, c.y, c.z); c.multiplyScalar(w * (1 + 0.07 * Math.cos(f * 4 + k * 0.4))).add(A[k]); Q.push(c.x, c.y, c.z); if (k && q < m_) { var o = (k - 1) * (m_ + 1) + q, y = o + m_ + 1; F.push(o, o + 1, y, o + 1, y + 1, y); } } }
      var kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); kg.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3)); kg.setIndex(F); kat(T, kg, function (x, y, z) { return y < 0.04 ? '#8a4524' : '#a4572b'; }); }
    [[-0.12, 1.5, 0.27, 0.45, 0.9], [0.05, 1.2, 0.22, 1.3, -0.5], [PI + 0.12, 1.1, 0.27, 0.45, 0.9], [PI - 0.05, 0.9, 0.22, 1.3, -0.5], [-0.12, 1.0, 0.24, 17.45, -0.8], [PI + 0.12, 1.0, 0.24, 17.45, -0.8]].forEach(function (q) { kok.apply(null, q); });
    sade = !DV.pc; [[1.4, 1.95, 0.42, 0.30], [3.6, 0.95, 0.5, -0.35], [12.6, 1.35, 0.4, 0.3], [15.2, 2.1, 0.34, -0.25]].forEach(function (q) { var r = tRd(q[0], q[1]), M0 = new THREE.Matrix4().multiplyMatrices(mat(eks(q[0]) + Math.cos(q[1]) * r, 1 + Math.sin(q[1]) * r, 9 - q[0], 0, 0, q[1] - PI / 2, 1), mat(0, 0, 0, q[3], 0, 0, 1)); function K_(m) { return new THREE.Matrix4().multiplyMatrices(M0, m); }
      kat(T, new THREE.CylinderGeometry(0.17, 0.30, q[2] * 2, DV.pc ? 18 : 9), '#a4572b', K_(mat(0, q[2] * 0.5, 0, 0, 0, 0, 1))); [[0.18, '#7a3f22', 0], [0.155, '#f2c079', 0.008], [0.11, '#d59a58', 0.014], [0.085, '#f7d193', 0.02], [0.04, '#d59a58', 0.026]].forEach(function (h) { kat(T, new THREE.CircleGeometry(h[0], DV.pc ? 20 : 10), h[1], K_(mat(0, q[2] * 1.5 + h[2], 0, -PI / 2, 0, 0, 1))); }); });
    /* tepedeki yosunda çiçek ve minik mantar; ağzın üstünde sarkan yapraklar */
    [[0.9, 1.2, '#ff6fa8'], [1.5, 1.85, '#ffe04a'], [2.6, 1.45, '#fff6e0'], [0.7, 2.1, '#a864f0'], [6.2, 1.2, '#ff6fa8'], [9.1, 1.9, '#ffe04a'], [17.2, 1.3, '#ff9a3c'], [16.6, 1.8, '#ff6fa8']].forEach(function (q, k) { var r = tRd(q[0], q[1]) + 0.02, x = eks(q[0]) + Math.cos(q[1]) * r, y = 1 + Math.sin(q[1]) * r, z = 9 - q[0]; for (var f = 0; f < 5; f++) kure(T, q[2], x + Math.cos(f * 1.257) * 0.11, y + 0.05, z + Math.sin(f * 1.257) * 0.11, 0.085, 0.035, 0.085, 8, 5); kure(T, '#ffc21e', x, y + 0.08, z, 0.06, 0.045, 0.06, 8, 5); });
    [[1.3, 1.62, '#ff4d5e'], [3.2, 1.75, '#ff4d5e'], [7.6, 1.5, '#a864f0'], [16.9, 1.55, '#ff4d5e']].forEach(function (q) { var r = tRd(q[0], q[1]) - 0.02, x = eks(q[0]) + Math.cos(q[1]) * r, y = 1 + Math.sin(q[1]) * r, z = 9 - q[0]; kure(T, '#fff0cc', x, y + 0.1, z, 0.07, 0.15, 0.07, 9, 6); kure(T, q[2], x, y + 0.24, z, 0.2, 0.13, 0.2, 14, 8); kure(T, '#fffaf0', x + 0.05, y + 0.355, z + 0.05, 0.045, 0.022, 0.045, 7, 4); kure(T, '#fffaf0', x - 0.1, y + 0.32, z + 0.06, 0.035, 0.022, 0.035, 7, 4); });
    [[0, 1], [TBOY, -1]].forEach(function (u) { for (var k = 0; k < 15; k++) { var t = 0.42 + k / 14 * (PI - 0.84), r = (tRi(u[0], t) + tRd(u[0], t)) / 2 + 0.12, x = eks(u[0]) + Math.cos(t) * r, y = 1 + Math.sin(t) * r, z = 9 - u[0] + u[1] * 0.13; if (Math.abs(t - PI / 2) < 0.16) continue; for (var f = 0; f < 2; f++) yaprak(T, ['#57b33c', '#8ed63f', '#3f9e4a', '#b4e052'][(k + f * 2) % 4], x, y + 0.05, z, 0.13, 0.34 + 0.08 * ((k * 3) % 4), (u[1] > 0 ? 0 : PI) + (f - 0.5) * 1.1 + 0.3 * Math.sin(k), -0.95 - 0.2 * f); } });
    sade = false; var B = bitir(T); while (kat_.length < T.p.length) kat_.push(0, -9, 0); B.setAttribute('aTu', new THREE.Float32BufferAttribute(kat_, 3)); return B;
  }
  function tunelMal() {
    var m = new THREE.MeshStandardMaterial({ name: 'dekor_tunel', vertexColors: true, roughness: 0.9, side: THREE.FrontSide }), y = YARIK.map(function (q) { return 'yr = min( yr, tuYarik( s, t, vec4( ' + q.map(function (a) { return a.toFixed(3); }).join(', ') + ' ) ) );'; }).join('\n');
    m.onBeforeCompile = function (sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTu; varying vec3 vTu;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTu = aTu;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTu;
float dkCizik( float d, float en ) { float f = fwidth( d ) + 1e-4; return 1.0 - smoothstep( en - f, en + f, d ); }
float tuAci( float a ) { return mod( a + 3.14159, 6.28318 ) - 3.14159; }
float tuYarik( float s, float t, vec4 q ) { float d = ( s - q.x ) / q.z, a = tuAci( t - q.y ) * 1.75; return abs( d ) < 1.0 ? abs( a + 0.05 * sin( s * 2.2 + q.x ) ) - q.w * sqrt( 1.0 - d * d ) * ( 1.0 + 0.08 * sin( s * 9.0 ) ) : 0.5; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
	float tuI = 0.0;
	if ( vTu.y > - 1.0 ) {
		float s = vTu.x, t = vTu.z, tip = vTu.y, sy = sin( t ), yr = 0.5; vec3 mur = vec3( 0.085, 0.028, 0.022 ), c;
		vec2 bd = vec2( s - 9.0, tuAci( t - 2.8796 ) * 1.75 ); if ( length( bd ) < 0.56 ) discard; // budak deliği (tombul kenarı ayrı parça)
		${y}
		if ( tip > 1.5 ) { // tombul ağız: yaş halkaları
			float q = ( tip - 2.0 ) / 0.8, h = q * 5.0 + 0.10 * sin( t * 5.0 ) + 0.06 * sin( t * 13.0 ), k = abs( fract( h ) - 0.5 ) * 2.0;
			c = mix( vec3( 0.88, 0.48, 0.13 ), vec3( 0.98, 0.66, 0.24 ), step( 0.5, fract( h * 0.5 ) ) ); c = mix( c, vec3( 0.60, 0.29, 0.10 ), dkCizik( 1.0 - k, 0.13 + 0.08 * sin( t * 7.0 + floor( h ) * 2.0 ) ) );
			c = mix( c, vec3( 0.42, 0.15, 0.055 ), smoothstep( 0.80, 0.83, q + 0.03 * sin( t * 17.0 ) ) ); c = mix( c, mur, dkCizik( abs( q - 0.80 + 0.03 * sin( t * 17.0 ) ), 0.018 ) );
			c = mix( c, mur, dkCizik( abs( tuAci( t * 6.0 + 1.0 + 0.5 * q ) ), 0.05 ) * step( 0.35, q ) * step( 0.3, sin( t * 3.0 + 1.0 ) ) ); tuI = 0.26;
		} else if ( tip > 0.5 ) { // iç duvar: uzun, yumuşak ahşap damarları
			float u = t * 8.0 + 0.55 * sin( s * 0.55 + 2.0 ) + 0.30 * sin( s * 1.6 + t * 2.0 ), no = mod( floor( u / 6.28318 * 2.0 ) + 32.0, 16.0 ), k = abs( fract( u / 6.28318 * 2.0 ) - 0.5 ) * 2.0;
			float par = floor( s * 0.42 + sin( no * 2.7 ) * 3.0 ), pf = fract( s * 0.42 + sin( no * 2.7 ) * 3.0 ), ton = fract( sin( no * 12.9 + par * 7.3 ) * 43.7 );
			c = mix( vec3( 0.62, 0.235, 0.05 ), vec3( 0.76, 0.32, 0.07 ), step( 0.42, ton ) ); c = mix( c, vec3( 0.88, 0.43, 0.11 ), step( 0.8, ton ) );
			c = mix( c, c * vec3( 0.74, 0.66, 0.66 ), smoothstep( 0.62, 0.66, k + 0.12 * sin( s * 2.3 + no ) ) );
			c = mix( c, c * 1.22, dkCizik( abs( k - 0.32 - 0.14 * sin( s * 1.4 + no * 2.0 ) ), 0.05 * smoothstep( 0.0, 0.6, sin( s * 1.1 + no * 1.9 ) ) ) );
			c = mix( c, mur, dkCizik( 1.0 - k, 0.035 + 0.10 * smoothstep( - 0.2, 1.0, sin( s * 1.2 + no * 2.3 ) ) ) ); c = mix( c, mur, dkCizik( abs( pf - 0.5 + 0.02 * sin( u * 3.0 ) ), 0.009 ) * step( k, 0.9 ) );
			vec2 bq = vec2( mod( s + 1.7, 4.3 ) - 2.15, tuAci( t - 0.55 - 2.05 * step( 0.5, fract( floor( ( s + 1.7 ) / 4.3 ) * 0.5 ) ) ) * 1.6 ) * vec2( 1.0, 1.5 ); float br = length( bq ) + 0.02 * sin( atan( bq.y, bq.x ) * 3.0 ); // budaklar
			if ( br < 0.34 ) { float bh = fract( br * 9.0 ); c = mix( vec3( 0.50, 0.20, 0.07 ), vec3( 0.80, 0.44, 0.18 ), step( 0.5, bh ) ); c = mix( c, mur, max( dkCizik( abs( br - 0.32 ), 0.018 ), dkCizik( br, 0.05 ) ) ); }
			float ys = - sy + 0.07 * sin( s * 1.3 + 0.6 ) + 0.05 * sin( s * 3.1 + t * 4.0 ), mf = fwidth( ys ); vec3 yo = mix( vec3( 0.09, 0.36, 0.05 ), vec3( 0.24, 0.62, 0.07 ), smoothstep( 0.53 - mf, 0.53 + mf, ys ) ); // dipte yosun
			c = mix( c, mur, smoothstep( 0.36 - mf, 0.36 + mf, ys ) ); c = mix( c, yo, smoothstep( 0.385 - mf, 0.385 + mf, ys ) );
			tuI = 0.30 + 0.12 * smoothstep( 3.5, 0.0, min( s, 18.0 - s ) );
			if ( yr < 0.10 ) { float w = 1.0 - smoothstep( - 0.004, 0.010, yr ); c = mix( c, mur, 1.0 - smoothstep( 0.030, 0.045, yr ) ); c = mix( c, vec3( 1.0, 0.86, 0.42 ), w ); tuI = mix( tuI, 0.95, w ); }
		} else { // kabuk
			float x = s * 0.9, u = t * 11.0 + 0.8 * sin( s * 0.7 ) + 0.4 * sin( s * 1.9 + t * 2.0 ) + 0.16 * sin( s * 7.0 + t * 3.0 ), no = mod( floor( ( u + 3.14159 ) / 6.28318 ) + 22.0, 11.0 ), k = abs( fract( u / 6.28318 + 0.5 ) - 0.5 ) * 2.0;
			float boy = x * 0.55 + sin( no * 2.7 ) * 3.0, par = floor( boy ), pf = fract( boy ), ton = fract( sin( no * 12.9 + par * 7.3 ) * 43.7 );
			c = mix( vec3( 0.46, 0.155, 0.055 ), vec3( 0.60, 0.225, 0.085 ), step( 0.45, ton ) ); c = mix( c, vec3( 0.70, 0.30, 0.12 ), step( 0.82, ton ) );
			c = mix( c, c * vec3( 0.66, 0.58, 0.62 ), 1.0 - smoothstep( 0.0, 0.05, 0.62 + 0.16 * sin( x * 3.1 + no ) - k ) );
			c = mix( c, mur, dkCizik( 1.0 - k, 0.05 + 0.13 * smoothstep( - 0.3, 1.0, sin( x * 1.6 + no * 2.3 ) ) ) ); c = mix( c, mur, dkCizik( abs( pf - 0.5 + 0.10 * sin( u ) ), 0.018 * smoothstep( 0.15, 0.6, k ) ) );
			c = mix( c, mur, 1.0 - smoothstep( 0.0, 0.012, yr ) );
			float ms = sy + 0.26 * sin( s * 0.9 + 0.6 ) * cos( t * 2.0 ) + 0.14 * sin( s * 2.6 + t * 5.0 ) + 0.06 * sin( s * 7.1 - t * 9.0 ), mf = fwidth( ms );
			vec3 yo = mix( vec3( 0.075, 0.33, 0.045 ), vec3( 0.20, 0.60, 0.05 ), smoothstep( 0.66 - mf, 0.66 + mf, ms ) ); yo = mix( yo, vec3( 0.39, 0.76, 0.075 ), smoothstep( 0.90 - mf, 0.90 + mf, ms + 0.06 * sin( s * 17.0 ) * sin( t * 31.0 ) ) );
			c = mix( c, mur, smoothstep( 0.475 - mf, 0.475 + mf, ms ) ); c = mix( c, yo, smoothstep( 0.505 - mf, 0.505 + mf, ms ) );
		}
		diffuseColor.rgb = c;
	}`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.86, 0.72 ) * tuI;');
    }; m.customProgramCacheKey = function () { return 'dekor_tunel'; }; if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { cizgi: 1, tarama: false }); return m;
  }
  /* yerdeki yaprak döküntüsü + eski modelin raf ve yer mantarları (dağınık eski kabuk, kök ve kıymık atıldı) */
  function tunelYer() {
    var e = G.ickutuk, A = e.attributes, I = e.index.array, sec = [], i, n = e.userData.asil || I.length, P = [], N = [], T = [], R_ = [], E = [], X = [];
    for (i = 0; i < n; i += 3) if (Math.floor(A.aEk.getX(I[i]) * 25.5 + 0.5) === 5) sec.push(I[i], I[i + 1], I[i + 2]);
    var ns = DV.pc ? 80 : 44, nx = DV.pc ? 18 : 10, s_, x, ic, y, u, h;
    for (i = 0; i <= ns; i++) for (var j = 0; j <= nx; j++) { s_ = -0.85 + i / ns * 19.7; u = j / nx * 2 - 1; ic = yumT(-0.85, 0.5, s_) * yumT(18.85, 17.5, s_); h = 1.56 * Math.sqrt(Math.max(0, 1 - Math.pow(s_ < 0 ? s_ / 0.85 : s_ > 18 ? (s_ - 18) / 0.85 : 0, 2))); h = Math.max(h, 0.05) * (1 - 0.03 * Math.sin(s_ * 7 + u)); x = u * h;
      y = Y.yukseklik(Y.egri(346 + s_) + x * 0.7, -346 - s_) - IKY + 0.035 + yum(0.75, 1.36, Math.abs(x)) * 0.30 * ic + Math.max(0, Math.abs(x) - 1.36) * 0.35 * ic - (1 - ic) * 0.05 * Math.abs(u); P.push(eks(s_) + x, y, 9 - s_); T.push((eks(s_) + x) / 1.5, (9 - s_) / 1.5);
      R_.push(0.46, 0.43, 0.40, 1); E.push(3 / 25.5, 0.95 * yum(0.62, 1.15, Math.abs(x) + 0.12 * Math.sin(s_ * 3.1 + (u > 0 ? 2 : 0))) * ic, 0.34 + 0.25 * (1 - ic), 0); if (i && j < nx) { var o = (i - 1) * (nx + 1) + j, k = o + nx + 1; X.push(o, o + 1, k, o + 1, k + 1, k); } }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(X); g.computeVertexNormals(); if (g.attributes.normal.getY(5) < 0) { for (i = 0; i < X.length; i += 3) { var w = X[i]; X[i] = X[i + 1]; X[i + 1] = w; } g.setIndex(X); g.computeVertexNormals(); }
    N = Array.from(g.attributes.normal.array); var esl = {}, say = P.length / 3; sec.forEach(function (v) { if (esl[v] === undefined) { esl[v] = say++; P.push(A.position.getX(v), A.position.getY(v), A.position.getZ(v)); N.push(A.normal.getX(v), A.normal.getY(v), A.normal.getZ(v)); T.push(A.uv.getX(v), A.uv.getY(v)); R_.push(A.aRenk.getX(v), A.aRenk.getY(v), A.aRenk.getZ(v), A.aRenk.getW(v)); E.push(A.aEk.getX(v), A.aEk.getY(v), A.aEk.getZ(v), A.aEk.getW(v)); } X.push(esl[v]); });
    var b = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['aRenk', R_, 4], ['aEk', E, 4]].forEach(function (q) { b.setAttribute(q[0], new THREE.Float32BufferAttribute(q[1], q[2])); }); b.setIndex(X); b.computeBoundingSphere(); b.userData = { yarik: YARIK.map(function (q) { return [eks(q[0]) + Math.cos(q[1]) * 1.7, 1 + Math.sin(q[1]) * 1.7, 9 - q[0], q[2], q[3]]; }) }; G.ickutuk = b; G.tunel = tunelGeo();
  }

  /* ---------- KATILAR: gerçekten çizilen ağın Feza boyundaki kesitinden daireler (elle liste yok) ---------- */
  function katiAg(geo, m4, ad, o) { // o: {yer: zemin y'si, alt, ust: yükseklik bandı, enaz: en küçük yarıçap}
    if (!DV.kati) return 0; o = o || {}; var P = geo.attributes.position, I = geo.index ? geo.index.array : null, n = geo.userData.asil || (I ? I.length : P.count), V = new Float32Array(P.count * 3), v = new THREE.Vector3(), i, j, h, HZ = 0.16, K = {}, L = [];
    for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); V[i * 3] = v.x; V[i * 3 + 1] = v.y; V[i * 3 + 2] = v.z; }
    var e = m4.elements, y0 = o.yer === undefined ? Y.yukseklik(e[12], e[14]) : o.yer, H = [0.28, 0.5, 0.75, 1.0, 1.25].map(function (a) { return y0 + a; });
    for (i = 0; i < n; i += 3) for (j = 0; j < 3; j++) { var a = (I ? I[i + j] : i + j) * 3, b = (I ? I[i + (j + 1) % 3] : i + (j + 1) % 3) * 3, ya = V[a + 1], yb = V[b + 1]; for (h = 0; h < H.length; h++) { if ((ya - H[h]) * (yb - H[h]) > 0 || ya === yb) continue; var t = (H[h] - ya) / (yb - ya), x = V[a] + (V[b] - V[a]) * t, z = V[a + 2] + (V[b + 2] - V[a + 2]) * t, k = Math.round(x / HZ) + ',' + Math.round(z / HZ); (K[k] = K[k] || []).push(x, z); } }
    for (var k0 in K) { if (!K[k0]) continue; var yi = [k0], Q = []; while (yi.length) { var c = yi.pop(), q = K[c]; if (!q) continue; K[c] = null; Q.push.apply(Q, q); c = c.split(','); for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) if (i || j) { var kk = (+c[0] + i) + ',' + (+c[1] + j); if (K[kk]) yi.push(kk); } } L.push(Q); } // bitişik kesitler tek nesne
    if (o.kenar) { var KN = {}; L.forEach(function (Q) { // koca, eğri büğrü kaya: kenarı boyunca küçük daireler (tek koca daire yolu kapatırdı)
      var N = Q.length / 2, mx = 0, mz = 0, i; for (i = 0; i < N; i++) { mx += Q[i * 2] / N; mz += Q[i * 2 + 1] / N; }
      var A = []; for (i = 0; i < N; i++) { var dx = Q[i * 2] - mx, dz = Q[i * 2 + 1] - mz, q = Math.hypot(dx, dz), f = Math.round(Math.atan2(dz, dx) / 6.2832 * 60); if (!A[f + 30] || A[f + 30][2] < q) A[f + 30] = [Q[i * 2], Q[i * 2 + 1], q, dx / q, dz / q]; }
      A.forEach(function (a) { var r = Math.min(o.kenar, a[2] * 0.6); if (a[2] < 0.15) return; DV.kati.ekle({ ad: ad, x: a[0] - a[3] * r, z: a[1] - a[4] * r, r: r, y0: y0 - 1, y1: y0 + (o.boy || 3) }); }); }); return L.length; }
    var say = 0; L.forEach(function (Q) { var N = Q.length / 2, mx = 0, mz = 0, xx = 0, zz = 0, xz = 0; for (i = 0; i < N; i++) { mx += Q[i * 2]; mz += Q[i * 2 + 1]; } mx /= N; mz /= N; for (i = 0; i < N; i++) { var dx = Q[i * 2] - mx, dz = Q[i * 2 + 1] - mz; xx += dx * dx; zz += dz * dz; xz += dx * dz; }
      var ac = 0.5 * Math.atan2(2 * xz, xx - zz), ca = Math.cos(ac), sa = Math.sin(ac), u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (i = 0; i < N; i++) { dx = Q[i * 2] - mx; dz = Q[i * 2 + 1] - mz; var u = dx * ca + dz * sa, w = -dx * sa + dz * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); }
      var uu = (u1 - u0) / 2, ww = Math.max((w1 - w0) / 2, 0.02), uc = (u0 + u1) / 2, wc = (w0 + w1) / 2; if (Math.max(uu, ww) < (o.enaz || 0.1)) return; var adet = Math.max(1, Math.min(8, Math.ceil(uu / Math.max(ww, 0.2) - 0.35))), r = adet > 1 ? Math.max(ww, 0.2) * 1.02 : Math.max(uu, ww) * 0.97, tepe = -1e9;
      for (i = 0; i < V.length; i += 3) { dx = V[i] - mx; dz = V[i + 2] - mz; if (Math.abs(dx * ca + dz * sa - uc) < uu + 0.05 && Math.abs(-dx * sa + dz * ca - wc) < ww + 0.05) tepe = Math.max(tepe, V[i + 1]); }
      for (i = 0; i < adet; i++) { u = uc + (adet > 1 ? (i / (adet - 1) * 2 - 1) * Math.max(0, uu - r) : 0); DV.kati.ekle({ ad: ad, x: mx + u * ca - wc * sa, z: mz + u * sa + wc * ca, r: r, y0: y0 - 1, y1: tepe }); say++; } }); return say;
  }
  function gecitAc() { // iki kaya arası: yolun ortası (|d| < 1,2) hep açık, kamera da kayanın içinden geçmesin
    var g = G.gecit = G.gecit.clone(), P = g.attributes.position, n = P.count, Q = new Float32Array(n * 3), i; for (i = 0; i < n; i++) { var x = P.getX(i); Q[i * 3] = x + (x < 0 ? -0.62 : 0.5); Q[i * 3 + 1] = P.getY(i); Q[i * 3 + 2] = P.getZ(i); }
    g.setAttribute('position', new THREE.BufferAttribute(Q, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); }
  function katiListe(geo, liste, ad) { liste.forEach(function (k) { var e = k.mat.elements, d = e[12] - Y.egri(-e[14]); if (Math.abs(d) < Y.yariEn(-e[14]) + 9) katiAg(geo, k.mat, ad); }); }
  function katiKur() {
    if (!DV.kati) return; var i, k, h = new THREE.Matrix4();
    katilar.forEach(function (q) { katiListe(q[0], q[1], q[2]); });
    kutukler.forEach(function (o) { // yatık kütük: üstünden zıplanır; kökün kalınlaştığı uç ayrı
      var s_ = o.r / 0.5 * 1.12, yr = 0.5 * s_, X = [-7, 4.6, 7]; for (i = 0; i < 2; i++) { var a = X[i] * o.en / 7 * o.ters, b = X[i + 1] * o.en / 7 * o.ters, r = 0.5 * kutukR(X[i] + (i ? 1.6 : 4)) * s_; DV.kati.ekle({ ad: 'kutuk', tur: 'kutuk', x0: o.x + a, y0: o.oy, z0: o.z, x1: o.x + b, y1: o.oy, z1: o.z, r: r }); } });
    if (!B1) return;
    var gc = uzak.filter(function (u) { return u.o.name === 'dekor_gecit'; })[0]; if (gc) katiAg(G.gecit, gc.o.matrixWorld, 'gecit', { kenar: 0.55, boy: 4 });
    /* dev kütüğün duvarı, tavanı: iç yüzü 1,6 m, dış yüzü 2,1 m → ortasında kalın kapsüller (budak deliği boş) */
    var x0 = Y.egri(355), v = new THREE.Vector3(), w = new THREE.Vector3(); for (var t = -0.1; t < 3.3; t += 0.36) for (i = 0; i < 6; i++) { var s0 = i * 3 - 0.05, s1 = s0 + 3.1; if (Math.abs(t - TB) < 0.4 && s1 > 8.5 && s0 < 9.5) continue; tNok(1.86, s0, t, v); tNok(1.86, s1, t, w); DV.kati.ekle({ ad: 'ickutuk', tur: 'kapsul', x0: x0 + v.x, y0: IKY + v.y, z0: -355 + v.z, x1: x0 + w.x, y1: IKY + w.y, z1: -355 + w.z, r: 0.27 }); }
  }
  var katilar = []; // [ağ, liste, ad]: dolu pencerelerden sert olanlar

  /* ---------- dev kütüğün yarıklarından süzülen ışık ---------- */
  var ISIK;
  function huzme(kok) {
    var l = G.ickutuk.userData.yarik || [], P = [], T = [], I = [];
    l.forEach(function (y, k) {
      if (y[1] < 1.6 || (y[2] > -2.2 && y[2] < 3)) return; var L = y[3] * 0.85, w = y[4] * 2.2 + 0.10;
      [[0, L], [w, L * 0.25], [w * 0.7, -L * 0.8]].forEach(function (v) { var b = P.length / 3; [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function (c) { P.push(y[0] + v[0] * c[0], y[1], y[2] + v[1] * c[0]); T.push(c[0], c[1], k * 1.7 + v[0] * 9); }); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); });
    });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 11);
    var u = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uYn: { value: new THREE.Vector3(0.2, -1, 0.1) }, uG: { value: 1 }, uT: { value: 0 }, uC: { value: new THREE.Color(1, 0.86, 0.6) } });
    ISIK = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aT; varying vec3 vT; uniform vec3 uYn;\n#include <fog_pars_vertex>\nvoid main(){ vT = aT; vec3 p = position + uYn * ( ( position.y + 0.1 ) * aT.y ); p.xz += aT.x * aT.y * 0.10; vec4 mvPosition = modelViewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec3 vT; uniform float uG; uniform float uT; uniform vec3 uC;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ float k = 1.0 - vT.x * vT.x; k *= k; float s = 0.62 + 0.38 * sin( vT.x * 9.0 + vT.z * 5.0 + uT * 0.25 ) * sin( vT.x * 4.3 - vT.z + uT * 0.17 ); float a = k * s * ( 1.0 - 0.72 * vT.y ) * smoothstep( 0.0, 0.06, vT.y ); a *= smoothstep( 1.4, 3.6, length( vSisV ) ); gl_FragColor = vec4( uC * a * uG * 0.05, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    ISIK.position.copy(kok.position); ISIK.updateMatrixWorld(); ISIK.matrixAutoUpdate = false; ISIK.renderOrder = 6; S.add(ISIK); uzak.push({ o: ISIK, m: IK.m, on: 45, arka: 14 });
  }

  /* ---------- kodda üretilen çizgi roman parçaları: zıplatan mantarlar, yol kenarı süsleri, yuva süsleri ---------- */
  /* yakın düzlem sert nesneyi ortadan kesip içini göstermesin: merceğe yakın yüzeylerin derinliği sıkıştırılır (sıra bozulmaz) */
  var KESILMEZ = '#include <project_vertex>\n { float dkYa = projectionMatrix[ 3 ][ 2 ] / ( projectionMatrix[ 2 ][ 2 ] - 1.0 ) * 1.5, dkUz = - mvPosition.z; if ( dkUz < dkYa ) gl_Position.z = mix( - 0.999, - projectionMatrix[ 2 ][ 2 ] + projectionMatrix[ 3 ][ 2 ] / dkYa, clamp( dkUz / dkYa, 0.0, 1.0 ) ) * gl_Position.w; }'; DV.kesilmezYama = KESILMEZ;
  var SM, SMY, SP, mantarlar = [], okIm, halkaIm;
  function yeniParca() { return { p: [], n: [], c: [] }; }
  /* geo'yu dönüştürüp renklendirerek torbaya ekler; renk: '#rrggbb' ya da function(x,y,z yerel) */
  function kat(T, geo, renk, m4) {
    var g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m4 || (m4 = new THREE.Matrix4())), v = new THREE.Vector3(), c = new THREE.Color(), i;
    var tek = typeof renk === 'string'; if (tek) c.set(renk); var ters = m4.determinant() < 0;
    for (i = 0; i < P.count; i++) {
      var j = ters ? i - i % 3 + [0, 2, 1][i % 3] : i;
      if (!tek) { var u = j - j % 3; c.set(renk((P.getX(u) + P.getX(u + 1) + P.getX(u + 2)) / 3, (P.getY(u) + P.getY(u + 1) + P.getY(u + 2)) / 3, (P.getZ(u) + P.getZ(u + 1) + P.getZ(u + 2)) / 3)); }
      v.fromBufferAttribute(P, j).applyMatrix4(m4); T.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); T.n.push(v.x, v.y, v.z); T.c.push(c.r, c.g, c.b);
    }
  }
  function ekle(T, U, m4) { var v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m4), i; for (i = 0; i < U.p.length; i += 3) { v.fromArray(U.p, i).applyMatrix4(m4); T.p.push(v.x, v.y, v.z); v.fromArray(U.n, i).applyMatrix3(nm).normalize(); T.n.push(v.x, v.y, v.z); T.c.push(U.c[i], U.c[i + 1], U.c[i + 2]); } }
  function bitir(T) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.c, 3)); g.computeBoundingSphere(); return g; }
  var sade = false; // tablette kuş ve kütük süslerinin küreleri az dilimli
  function kure(T, renk, x, y, z, rx, ry, rz, a, b, ex, ey, ez) { if (sade) { a = Math.min(a || 8, 6); b = Math.min(b || 6, 4); } kat(T, new THREE.SphereGeometry(1, a || 8, b || 6), renk, mat(x, y, z, ex || 0, ey || 0, ez || 0, rx, ry === undefined ? rx : ry, rz === undefined ? rx : rz)); }
  function torna(T, profil, renk, seg, m4) { var g = new THREE.LatheGeometry(profil.map(function (a) { return new THREE.Vector2(a[0], a[1]); }), seg); g.computeVertexNormals(); kat(T, g, renk, m4); }
  var SAPKA = [[0.02, 1.24], [0.34, 1.20], [0.66, 1.08], [0.93, 0.90], [1.10, 0.70], [1.16, 0.54], [1.08, 0.44], [0.90, 0.43]];
  function sapkaY(r) { for (var i = 1; i < SAPKA.length; i++) if (r <= SAPKA[i][0]) return SAPKA[i - 1][1] + (SAPKA[i][1] - SAPKA[i - 1][1]) * (r - SAPKA[i - 1][0]) / (SAPKA[i][0] - SAPKA[i - 1][0]); return 0.5; }
  function mantarGeo(T, o, s, seg, ust, alt, benek) {
    var M0 = mat(o[0], o[1], o[2], 0, 0, 0, s);
    function kay(m) { return new THREE.Matrix4().multiplyMatrices(M0, m); }
    var yk = benek === 2 ? 0.24 : 0; torna(T, [[0.56, 0], [0.64, 0.14], [0.56, 0.34], [0.46, 0.34 + yk], [0.45, 0.56 + yk]], '#ffe9bd', seg, M0); var M1 = M0; M0 = new THREE.Matrix4().multiplyMatrices(M1, mat(0, yk, 0, 0, 0, 0, 1));
    torna(T, SAPKA.slice().reverse(), function (x, y, z) { return y < 0.58 ? alt : y < 0.82 ? ust[1] : ust[0]; }, seg, M0);
    torna(T, [[0.42, 0.52], [0.90, 0.43]], function (x, y, z) { return Math.floor((Math.atan2(x, z) / PI + 1) * seg / 2) % 2 ? '#fff0cc' : '#f0b98a'; }, seg, M0); // alt dilimler
    if (benek === 2) { // sevimli yüz (+z: gelen Feza'ya bakar)
      var F = yeniParca(); [-1, 1].forEach(function (x) { kure(F, '#ffffff', x * 0.19, 0.47, 0.5, 0.125, 0.15, 0.09, 10, 8); kure(F, '#1b1420', x * 0.185, 0.455, 0.575, 0.08, 0.105, 0.035, 10, 7); kure(F, '#ffffff', x * 0.165, 0.5, 0.61, 0.028, 0.028, 0.012, 6, 4); kure(F, '#ff7fa0', x * 0.36, 0.31, 0.49, 0.085, 0.05, 0.04, 8, 5); });
      kat(F, new THREE.TorusGeometry(0.11, 0.022, 5, 12, PI * 0.85), '#7a2440', mat(0, 0.31, 0.585, -0.1, 0, PI * 1.075, 1)); ekle(T, F, M1);
    }
    if (!benek) return;
    [[0.0, 0, 0.30], [0.72, 0.4, 0.21], [0.78, 1.75, 0.17], [0.70, 2.9, 0.23], [0.80, 4.1, 0.16], [0.68, 5.35, 0.22], [1.02, 1.05, 0.11], [1.04, 3.5, 0.12], [1.0, 4.75, 0.10]].forEach(function (b) {
      var r = Math.max(b[0], 0.02), y = sapkaY(r), e = Math.atan2(sapkaY(r) - sapkaY(r + 0.08), 0.08), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.cos(b[1]), 0, -Math.sin(b[1])), e);
      kat(T, new THREE.SphereGeometry(1, DV.pc ? 16 : 10, DV.pc ? 6 : 4), '#fffaf0', kay(new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(b[1]) * r, y - 0.015, Math.cos(b[1]) * r), q, new THREE.Vector3(b[2], 0.06, b[2]))));
    });
  }
  /* CANLI SÜSLER: Feza yanından geçince ya da çocuk parmağıyla dokununca çiçek, mantar, yumurta yaylanır. uDok[i] = x, z, geçen süre, güç (8 yuva, sırayla) */
  var uDok = { value: [] }, dokSira = 0; for (var di = 0; di < 8; di++) uDok.value.push(new THREE.Vector4(0, 0, 99, 0));
  var SALLA = 'uniform highp vec4 uDok[ 8 ];\nvec3 sallan( vec3 p, vec2 y ) { float e = 0.0, b = 0.0; for ( int i = 0; i < 8; i ++ ) { vec4 k = uDok[ i ]; vec2 f = y - k.xy; if ( dot( f, f ) < 0.09 ) { float g = k.w * exp( - k.z * 2.5 ) * smoothstep( 0.0, 0.07, k.z ); e += g * cos( k.z * 15.0 ); b += g * sin( k.z * 10.0 ); } } p.xz *= 1.0 + 0.22 * e; p.x += p.y * 0.42 * b; p.y *= 1.0 - 0.3 * e; return p; }';
  function salla(x, z, guc) { uDok.value[dokSira++ % 8].set(x, z, 0, guc === undefined ? 1 : guc); }
  var canliSus = [], omSon = -99, ilkMat = new THREE.Vector3(); // {m, x, y, z, tur, h: boy, guc, vur}
  function susEkle(e) { canliSus.push(e); }
  function parmak(px, py) { // parmağın altındaki en yakın süs
    var k = C.kamera, W = innerWidth, H = innerHeight, en = null, eu = 1e9, f = H / (2 * Math.tan(k.fov * PI / 360)), i;
    function bak(x, y, z, h, vur, tur) { ilkMat.set(x, y + h * 0.5, z).applyMatrix4(k.matrixWorldInverse); var uz = -ilkMat.z; if (uz < 1 || uz > 95) return; ilkMat.applyMatrix4(k.projectionMatrix); var a = (ilkMat.x * 0.5 + 0.5) * W - px, b = (0.5 - ilkMat.y * 0.5) * H - py, r = Math.max(34, h * 0.62 * f / uz), q = Math.sqrt(a * a + b * b); if (q < r && uz + q * 0.02 < eu) { eu = uz + q * 0.02; en = { x: x, y: y, z: z, h: h, vur: vur, tur: tur, uz: uz }; } }
    var km = -k.position.z; for (i = 0; i < canliSus.length; i++) { var c = canliSus[i]; if (Math.abs(c.m - km) < 60) bak(c.x, c.y, c.z, c.h, c, c.tur); }
    var CV = DV.cevre; if (CV && CV.liste) for (i = 0; i < CV.liste.length; i++) { var c = CV.liste[i]; if (c.gr) bak(c.x, c.y, c.z, c.b * 1.3, c, 'dino'); } // yol kenarı dinozorları: src/cevre.js
    for (i = 0; i < mantarlar.length; i++) { c = mantarlar[i]; if (Math.abs(c.m - km) < 60) bak(c.x, c.y, c.z, 1.7 * c.r, c, 'zipmantar'); }
    for (i = 0; i < sau.length; i++) { c = sau[i]; if (SAU.visible && km > c.gor[0] && km < c.gor[1]) bak(c.x, Y.yukseklik(c.x, c.z) + 3, c.z, 9 * c.b, c, 'dev'); }
    if (KR.bas && KR.t > 1 && KR.t < 9000 && B1) YUM.forEach(function (e) { bak(YV.x + e[0], YV.y + e[1], YV.z + e[2], 1.5, KR, 'kardes'); });
    if (kuslar && kuslar.visible) for (i = 0; i < suru.length; i++) { c = suru[i]; if (kumeSl[c.k].sl < 0 && Math.abs(kumeSl[c.k].m - km) < 45) bak(c.x, c.y, c.z, 0.7, c, 'kus'); }
    return en;
  }
  function parmakVur(px, py) {
    if (!C || !DV.durum.basladi || DV.durum.mod === 'baslik' || DV.durum.duraklat) return null; var e = parmak(px, py); if (!e) return null; var v = e.vur, E = DV.efekt, ses = 'yaprak', hiz = 1.25;
    if (e.tur === 'dino' || e.tur === 'kardes') { v.dk = 0; ses = 'mirilti'; hiz = 1.5; } else if (e.tur === 'zipmantar') { v.sl = 0; ses = 'zipla'; hiz = 1.2; } else if (e.tur === 'kus') { kumeSl[v.k].sl = 0; ses = 'kanat'; hiz = 1.6; }
    else if (e.tur === 'dev') { v.dk = 0; ses = 'uzunboyun'; hiz = 1.1; } else { if (!v.sabit) salla(e.x, e.z, v.guc || 1); if (v.vur) v.vur(); if (v.ses) { ses = v.ses; hiz = v.hiz || 1; } if (e.tur === 'mantar' || e.tur === 'yumurta') { ses = 'zipla'; hiz = 1.45; } else if (e.tur === 'isik') { ses = 'isik'; hiz = 1.3; } }
    if (E) E.patlat('sevinc', e.x, e.y + e.h * 0.8, e.z, { guc: (e.tur === 'dino' ? 1.4 : 1.1) * Math.max(1, Math.min(e.uz, 60) / 9) });
    if (DV.ses && DV.ses.cal) DV.ses.cal(ses, { kaz: 0.4, hiz: hiz, ara: 0.12 }); DV.olay('susDokun', { tur: e.tur, x: e.x, y: e.y, z: e.z }); return e.tur;
  }
  function canliSusGuncelle(dt) {
    var i, om = DV.durum.oyuncu.m, k; uFz.value.set(DV.durum.oyuncu.x, DV.durum.oyuncu.y + 0.7, DV.durum.oyuncu.z); for (i = 0; i < 8; i++) uDok.value[i].z += dt;
    if (om > omSon && om - omSon < 3) for (i = 0; i < canliSus.length; i++) { k = canliSus[i]; var q = k.m - (k.on === undefined ? 2.5 : k.on); if (omSon < q && om >= q) { salla(k.x, k.z, (k.guc || 1) * (k.gecis || 0.55)); if (k.gec) k.gec(); } }
    omSon = om;
  }
  /* yumuşak süs (çiçek): geçen bedenden yana ve aşağı yatar; kamera ile Feza'nın arasında büyük kalmaz (önden bakışta Feza'yı örtmez). Katılar (mantar, yumurta, traverten, bazalt: uYum 0) hiç küçülmez */
  var uFz = { value: new THREE.Vector3(0, -999, 0) }, EGIL = `uniform vec4 uIt[ 7 ]; uniform vec3 uFz; uniform float uYum;
vec3 susEgil( vec3 p, mat4 M ) {
	float b = length( M[ 1 ].xyz ); vec3 o = M[ 3 ].xyz - cameraPosition; o.y += 0.45 * b; vec3 f = uFz - cameraPosition; float t = dot( o, f ) / max( dot( f, f ), 0.01 );
	if ( uYum > 0.5 && t > 0.0 && t < 1.0 ) p *= mix( 1.0, max( 0.02, smoothstep( 0.10, 0.95, length( o - f * t ) - 0.42 * b ) ), smoothstep( 1.0, 0.90, t ) );
	if ( uYum > 0.5 ) { mat3 R = mat3( M ); vec3 w = R * p + M[ 3 ].xyz, it = vec3( 0.0 ); float h = max( w.y - M[ 3 ].y, 0.0 );
		for ( int i = 0; i < 7; i ++ ) { vec2 d = w.xz - uIt[ i ].xy; float r = length( d ), k = ( 1.0 - smoothstep( uIt[ i ].z * 0.35, uIt[ i ].z, r ) ) * uIt[ i ].w; if ( k > 0.0 ) { it.xz += d / max( r, 0.05 ) * k * min( h + 0.1, 1.0 ) * 0.7; it.y -= k * h * 0.5; } }
		p += it * R / ( b * b ); }
	return p;
}
`;
  function susMal(ad, o, yumusak) { var m = new THREE.MeshStandardMaterial(Object.assign({ name: ad, vertexColors: true, roughness: 0.9, metalness: 0 }, o || {}));
    if (ad === 'dekor_sus') { m.onBeforeCompile = function (sh) { sh.uniforms.uDok = uDok; sh.uniforms.uFz = uFz; sh.uniforms.uIt = DV.bitki.uIt; sh.uniforms.uYum = { value: yumusak ? 1 : 0 }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_INSTANCING\n' + SALLA + '\n' + EGIL + '\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed = sallan( transformed, instanceMatrix[ 3 ].xz ); if ( uYum > 0.5 && length( instanceMatrix[ 1 ].xyz ) > 1.05 ) transformed *= smoothstep( 2.2, 6.0, distance( cameraPosition, instanceMatrix[ 3 ].xyz ) );\n transformed = susEgil( transformed, instanceMatrix );\n#endif'); }; m.customProgramCacheKey = function () { return 'dekor_sus'; }; }
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { cizgi: 2, tarama: false }); return m; }
  function mantarKur() {
    var T = yeniParca(); mantarGeo(T, [0, -0.04, 0], 1, 26, ['#ff3d3a', '#ff8a24'], '#ffd9a0', 2);
    // dibinde küçük yavru mantar yok: koşan bacak içine giriyordu
    var L = Y.engel('mantar'), a = new THREE.InstancedMesh(bitir(T), SM, L.length || 1); a.castShadow = a.receiveShadow = true; a.frustumCulled = false; S.add(a); SP = a;
    /* "üstüne bas": yerde nabız gibi atan sarı halka + yukarıda zıplayan iki ok */
    var H = yeniParca(); kat(H, new THREE.RingGeometry(1.36, 1.62, 36), '#ffe04a', mat(0, 0, 0, -PI / 2, 0, 0, 1));
    var O = yeniParca(); [0, 0.34].forEach(function (y) { [-1, 1].forEach(function (yan) { kat(O, new THREE.CapsuleGeometry(0.085, 0.42, 3, 8), '#ffe04a', mat(yan * 0.19, y, 0, 0, 0, yan * 0.92, 1)); }); });
    var bm = new THREE.MeshBasicMaterial({ name: 'dekor_isaret', vertexColors: true, color: new THREE.Color(1.15, 1.1, 1), side: THREE.DoubleSide, fog: true }); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(bm, { cizgi: 2, tarama: false });
    halkaIm = new THREE.InstancedMesh(bitir(H), bm, L.length || 1); okIm = new THREE.InstancedMesh(bitir(O), bm, L.length || 1); [halkaIm, okIm].forEach(function (o) { o.frustumCulled = false; S.add(o); });
    mantarlar = L.map(function (e, i) { return { yildiz: Y.RENKTAS.some(function (q) { return Math.abs(q.m - e.m) < 12; }), m: e.m, x: e.x, z: e.z, y: Y.yukseklik(e.x, e.z), r: (e.r || 1.1) / 1.14, a: i * 1.9, sl: 9 }; });
    DV.on('mantarZipla', function (v) {
      var en, ed = 16; mantarlar.forEach(function (k) { var q = (k.x - v.x) * (k.x - v.x) + (k.z - v.z) * (k.z - v.z); if (q < ed) { ed = q; en = k; } }); if (!en) return; en.sl = 0;
      for (var i = 0; i < 6; i++) tozDok(en.x + Math.cos(i) * 1.1, en.y + 0.2, en.z + Math.sin(i) * 1.1, 0.6 + R() * 0.4, Math.cos(i) * 1.6, 0.5, Math.sin(i) * 1.6, 0);
    });
  }
  /* önden bakışta (kamera yolun gerisine bakar) merceğin dibine gelen süs yumuşakça küçülür: 0 → yok, 1 → tam boy */
  function uzakca(x, z, a, b) { var p = C.kamera.position, dx = x - p.x, dz = z - p.z; return yum(a, b, Math.sqrt(dx * dx + dz * dz)); }
  function hatta(x, y, z, r) { // kamera–Feza hattına giren süs küçülür: 0 → hattın üstünde, 1 → uzağında
    var p = C.kamera.position, o = DV.durum.oyuncu, fx = o.x - p.x, fy = o.y + 0.7 - p.y, fz = o.z - p.z, dx = x - p.x, dy = y - p.y, dz = z - p.z, t = (dx * fx + dy * fy + dz * fz) / Math.max(0.01, fx * fx + fy * fy + fz * fz); if (t <= 0 || t >= 1) return 1;
    dx -= fx * t; dy -= fy * t; dz -= fz * t; return Math.min(DV.kar(1, yum(0.05, 0.9, Math.sqrt(dx * dx + dy * dy + dz * dz) - r), t < 0.88 ? 1 : (1 - t) / 0.12), 0.24 + 0.78 * t); } // kameraya yakın olan da ekranda Feza'dan büyük görünmez
  function menzil(x, z, a) { a *= DV.pc ? 2 : 1; return 1 - uzakca(x, z, a * 0.8, a); } // uzak sınırda büyüyerek gelir
  function yaklas_(a, b, h, dt) { return b + (a - b) * Math.exp(-h * dt); }
  function mantarGuncelle(dt, t, km, yn) {
    var on = (DV.kamera && DV.kamera.on) || 0, okPay = kis((0.3 - on) / 0.2, 0, 1);
    var n = 0, i, k;
    for (i = 0; i < mantarlar.length; i++) {
      k = mantarlar[i]; k.sl += dt; var uu = (k.m - km) * yn; if (Math.abs(uu) > 130) continue;
      var me = Math.max(0.001, menzil(k.x, k.z, DV.pc ? 64 : 100)), yk = me * Math.max(0.001, uzakca(k.x, k.z, 2.6, 5.4)); if (!gorunur(k.x, k.y + 1, k.z, 2.6)) continue;
      if (on > 0.3) yk *= Math.max(0.03, Math.min(0.35 + 0.65 * uzakca(k.x, k.z, 4.8, 7.2), hatta(k.x, k.y + 0.8, k.z, 0.9))); // kamerayla Feza arasında küçük kalır, Feza'yı örtmez
      { var fu = Math.hypot(DV.durum.oyuncu.x - k.x, DV.durum.oyuncu.z - k.z), gt = DV.durum.oyuncu.m > k.m + 0.6; yk = DV.kar(1, yk, Math.min(yum(gt ? 2.4 : 4, gt ? 4.4 : 6, fu), yum(0.6, 1.0, k.sl))); } // yk yalnız ok ve halka için; mantarın kendisi katıdır, hep tam boy (me)
      var sal_ = yum(1.8, 4, Math.hypot(DV.durum.oyuncu.x - k.x, DV.durum.oyuncu.z - k.z)), sy = 1 + 0.05 * sal_ * Math.sin(t * 3.2 + k.a), sx = 1 - 0.03 * Math.sin(t * 3.2 + k.a);
      var jx = 0; if (k.sl < 2.2) { var f = Math.exp(-k.sl * 2.5) * Math.cos(k.sl * 17); sy = 1 - 0.58 * f; sx = 1 + 0.38 * f; jx = Math.exp(-k.sl * 2.2) * Math.sin(k.sl * 13) * 0.16; }
      /* basılan şapka ayağın altında ezilir, ayakla birlikte kalkar: hiçbir ayak şapkanın içine girmez */
      var F_ = DV.durum.oyuncu, T_ = DV.durum.trex, bd = Math.hypot(F_.x - k.x, F_.z - k.z) / (k.r * 1.06), bas = 1; if (bd < 1.75 && F_.y < k.y + 2) bas = DV.kar(Math.max(0.12, Math.min(1, (F_.y - k.y - 0.02) / (k.r * (sapkaY(Math.max(0, bd - 0.2)) + 0.24)))), 1, yum(1.3, 1.75, bd));
      if (B1 && T_.hal !== 'yok') bas = Math.min(bas, DV.kar(0.12, 1, yum(1.6, 3.0, Math.hypot(T_.x - k.x, T_.z - k.z)))); k.bas = bas < (k.bas === undefined ? 1 : k.bas) ? yaklas_(k.bas === undefined ? 1 : k.bas, bas, 30, dt) : Math.min(bas, yaklas_(k.bas, bas, 14, dt)); if (k.bas < sy) { sx *= 1 + 0.25 * Math.min(1, sy - k.bas); sy = k.bas; }
      SP.setMatrixAt(n, _m.compose(_p.set(k.x, k.y, k.z), _q.setFromEuler(_e.set(jx * 0.5, 0.07 * Math.sin(k.a), jx)), _s.set(k.r * sx * 1.06 * me, k.r * sy * me, k.r * sx * 1.06 * me)));
      var ac = Math.max(0.001, yum(2.5, 3.3, k.sl)) * Math.max(0.001, yk), nb = (1 + 0.09 * Math.sin(t * 5 + k.a)) * ac;
      halkaIm.setMatrixAt(n, _m.compose(_p.set(k.x, k.y + 0.09, k.z), _q.identity(), _s.set(nb, 1, nb)));
      var z = Math.abs(Math.sin(t * 3 + k.a));
      okIm.setMatrixAt(n, _m.compose(_p.set(k.x, k.y + 1.9 + z * 0.5, k.z), _q.identity(), _s.setScalar(Math.max(0.001, ac * okPay * (k.yildiz ? 0 : 1)) * (1.45 + 0.15 * z)))); n++;
    }
    for (i = 0; i < 3; i++) { var o = i === 0 ? SP : i === 1 ? halkaIm : okIm; o.count = n; o.visible = n > 0; if (n) o.instanceMatrix.needsUpdate = true; }
  }

  function cicek(T, x, z, h, tac, goz, yatik) {
    kat(T, new THREE.CylinderGeometry(0.035, 0.055, h, 5), '#3f9e4a', mat(x, h / 2, z, 0, 0, 0, 1));
    [-1, 1].forEach(function (yan) { kure(T, '#7ed63f', x + yan * 0.17, h * 0.3 + yan * 0.05, z, 0.2, 0.035, 0.09, 6, 3, 0, 0, yan * 0.5); });
    var M0 = new THREE.Matrix4().compose(new THREE.Vector3(x, h + 0.02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(yatik, 0, 0)), new THREE.Vector3(1, 1, 1));
    for (var i = 0; i < 7; i++) { var a = i * PI * 2 / 7; kat(T, new THREE.SphereGeometry(1, 6, 3), tac, new THREE.Matrix4().multiplyMatrices(M0, mat(Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2, 0, a, 0, 0.105, 0.04, 0.19))); }
    kat(T, new THREE.SphereGeometry(1, 8, 5), goz, new THREE.Matrix4().multiplyMatrices(M0, mat(0, 0.045, 0, 0, 0, 0, 0.13, 0.085, 0.13)));
  }
  function otTutam(T, x, z, b) { for (var i = 0; i < 7; i++) { var a = i * 0.9 + x; kat(T, new THREE.ConeGeometry(0.07, 0.42, 4), i % 2 ? '#6fc23e' : '#9be04a', mat(x + Math.sin(a) * b, 0.16, z + Math.cos(a) * b, Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45, 1)); } }
  function cicekGeo(tac, goz) { var T = yeniParca(); cicek(T, 0, 0, 0.9, tac, goz, 0.45); cicek(T, 0.42, 0.22, 0.55, tac, goz, 0.3); cicek(T, -0.34, 0.3, 0.38, '#fff6e0', '#ffc22e', 0.3); otTutam(T, 0, 0.05, 0.22); return bitir(T); }
  function mantarcikGeo(u, a) { var T = yeniParca(); mantarGeo(T, [0, -0.02, 0], 0.46, 14, u, a, true); mantarGeo(T, [0.52, -0.02, 0.2], 0.27, 9, u, a, false); mantarGeo(T, [-0.4, -0.02, 0.34], 0.2, 8, u, a, false); otTutam(T, 0, 0, 0.55); return bitir(T); }
  function yumurtaTas(T, x, y, z, b, renk, leke, egik, ince) {
    var g = new THREE.SphereGeometry(1, ince ? 26 : 10, ince ? 18 : 7), P = g.attributes.position, i; for (i = 0; i < P.count; i++) { var h = P.getY(i), k = 1 - 0.14 * h; P.setXYZ(i, P.getX(i) * k, h * 1.28, P.getZ(i) * k); } g.computeVertexNormals();
    var N_ = [[0.9, 0.3, 0.3], [-0.3, 0.8, 0.5], [0.2, -0.3, 0.95], [-0.9, -0.1, 0.3], [0.4, 0.5, -0.75], [-0.5, -0.6, -0.6], [0.6, -0.65, 0.4]];
    if (ince) { var M0 = mat(x, y, z, 0, egik * 5, egik, b); kat(T, g, renk, M0); benek(T, M0, leke, N_.map(function (n, i) { return [n[0], n[1], n[2], 0.3 - 0.035 * (i % 4)]; })); return; }
    kat(T, g, function (px, py, pz) { return Math.sin(px * 7 + 1) + Math.sin(py * 6) + Math.sin(pz * 7 + 2) > 1.25 ? leke : renk; }, mat(x, y, z, 0, egik * 5, egik, b));
  }
  function yumurtaGeo() { var T = yeniParca(); yumurtaTas(T, 0, 0.32, 0, 0.3, '#5fd6d3', '#fff3c4', 0.12); yumurtaTas(T, 0.46, 0.22, 0.14, 0.21, '#ffb1c8', '#a864f0', -0.3); yumurtaTas(T, -0.34, 0.17, 0.3, 0.17, '#ffe04a', '#ff9a3c', 0.45); otTutam(T, 0, 0.05, 0.5); return bitir(T); }
  function kemerGeo() { // iki yandan yükselip ortada buluşan sarmaşık kapısı; iç açıklık ~8 m en, ~5.4 m boy
    var T = yeniParca(), r = DV.rasgele(515), RK = ['#ff6fa8', '#ffe04a', '#a864f0', '#ff9a3c', '#fff6e0'], i, k;
    function yol(P, q, renk, n) { kat(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, q, 7, false), renk); }
    var A = []; for (i = 0; i <= 12; i++) { var a = (i / 12 - 0.5) * PI * 1.06; A.push(new THREE.Vector3(Math.sin(a) * 4.55, -0.9 + Math.cos(a) * 6.7, 0.12 * Math.sin(i * 2.1))); }
    yol(A, 0.17, '#8a5a34', 40); var cv = new THREE.CatmullRomCurve3(A), p = new THREE.Vector3(), B = []; for (i = 0; i <= 40; i++) { cv.getPoint(i / 40, p); B.push(new THREE.Vector3(p.x + 0.2 * Math.sin(i * 1.15), p.y + 0.14 * Math.sin(i * 1.15 + 1), p.z + 0.22 * Math.cos(i * 1.15))); } yol(B, 0.06, '#3f9e4a', 90);
    for (i = 0; i < 76; i++) { cv.getPoint(0.03 + 0.94 * (i / 76), p); yaprak(T, ['#4fae3c', '#8ed63f', '#2f9e6a', '#6fc23e'][i % 4], p.x, p.y + 0.06, p.z, 0.2 + r() * 0.08, 0.6 + r() * 0.3, i * 2.4, (r() - 0.6) * 0.9); }
    function bas(x, y, z, b, renk) { for (var q = 0; q < 6; q++) { var a = q * PI / 3; kure(T, renk, x + Math.cos(a) * b, y + Math.sin(a) * b, z, b * 0.66, b * 0.66, b * 0.34, 7, 5); } kure(T, renk === '#ffe04a' ? '#ff9a3c' : '#ffd23a', x, y, z + b * 0.16, b * 0.55, b * 0.55, b * 0.4, 8, 6); }
    for (i = 0; i < 11; i++) { cv.getPoint(0.09 + i * 0.082, p); bas(p.x * 0.985, p.y, p.z + 0.26, 0.2 + 0.06 * (i % 3), RK[i % 5]); }
    for (i = 0; i < 9; i++) { cv.getPoint(0.2 + i * 0.075, p); var L = 0.45 + 0.5 * ((i * 7) % 5) / 5; yol([new THREE.Vector3(p.x, p.y, p.z), new THREE.Vector3(p.x + 0.05, p.y - L * 0.5, p.z + 0.04), new THREE.Vector3(p.x, p.y - L, p.z)], 0.028, '#3f9e4a', 5); for (k = 1; k < 4; k++) yaprak(T, k % 2 ? '#8ed63f' : '#4fae3c', p.x, p.y - L * k / 4, p.z, 0.09, 0.26, k * 2.2 + i, -0.4); bas(p.x, p.y - L - 0.08, p.z, 0.105, RK[(i + 2) % 5]); }
    return bitir(T);
  }
  /* ŞARKI YOLU (1. bölüm m 210-292): basınca nota çalıp yamyassı olan alçak mantarlar, değince dağılıp yeniden pofuran tohum topları. Yol açık kalır: çarpışma yok. */
  var sarki = [], sarkiIm = null;
  function tohumGeo() {
    var T = yeniParca(), n = 40, i; kat(T, new THREE.CylinderGeometry(0.03, 0.045, 0.62, 5), '#4fae3c', mat(0, 0.31, 0, 0, 0, 0, 1)); yaprak(T, '#8ed63f', 0.02, 0.05, 0, 0.09, 0.42, 1.2, 0.5); yaprak(T, '#6fc23e', -0.02, 0.05, 0, 0.09, 0.42, 4.3, 0.5);
    kure(T, '#fff6e0', 0, 0.86, 0, 0.25, 0.25, 0.25, 10, 7);
    for (i = 0; i < n; i++) { var y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; kure(T, ['#ffffff', '#ffd9ec', '#ffffff', '#fff0a8'][i % 4], Math.cos(a) * q * 0.29, 0.86 + y * 0.29, Math.sin(a) * q * 0.29, 0.085, 0.085, 0.085, 5, 4); }
    return bitir(T);
  }
  function sarkiKur() {
    if (!B1) return;
    var N_ = [[230, -1.1], [233.2, -0.9], [236.4, -0.4], [239.6, 0.2], [242.8, 0.4], [276, -0.9], [279.2, -1.1], [282.4, -0.8], [285.6, -0.2], [288.8, 0.3]], T_ = [[216, 1.5], [250, -1.6], [256, 0.4], [268.5, -1.5], [272, 1.1]]; // değince dağılan tohum topları: bilerek yolda
    var g = [['#35d6d0', '#7df0c0'], ['#ff6fb4', '#ffb03a']].map(function (u) { var T = yeniParca(); mantarGeo(T, [0, -0.05, 0], 0.46, 14, u, '#fff0cc', true); return bitir(T); }); g.push(tohumGeo());
    sarkiIm = g.map(function (q, i) { var o = new THREE.InstancedMesh(q, SM, 5); o.name = 'dekor_sarki'; o.castShadow = DV.pc; o.receiveShadow = true; o.frustumCulled = false; S.add(o); return o; });
    function koy(p, tur, im) { var x = Y.egri(p[0]) + p[1], k = { m: p[0], x: x, z: -p[0], y: Y.yukseklik(x, -p[0]), tur: tur, im: im, sl: 9, ic: false, a: p[0] }; sarki.push(k); susEkle({ m: k.m, x: x, y: k.y, z: k.z, h: tur === 'nota' ? 0.7 : 1.2, tur: tur === 'nota' ? 'mantar' : 'cicek', sabit: true, gecis: 0.001, vur: function () { if (tur === 'nota') k.sl = 0; else sac(k); } }); }
    N_.forEach(function (p, i) { koy(p, 'nota', i % 2); }); T_.forEach(function (p) { koy(p, 'tohum', 2); });
  }
  function sac(k) { if (k.sl < 3) return false; k.sl = 0; var E = DV.efekt; if (E) { E.patlat('konfeti', k.x, k.y + 0.9, k.z, { n: 12 }); E.patlat('nefes', k.x, k.y + 0.9, k.z, { dx: 0.7, dz: -0.7 }); E.patlat('nefes', k.x, k.y + 0.9, k.z, { dx: -0.7, dz: 0.7 }); } return true; }
  var _q2 = new THREE.Quaternion(), _ek = new THREE.Vector3();
  function yatik(q, dx, dz, aci) { if (aci < 0.002) return q; var u = Math.max(0.05, Math.sqrt(dx * dx + dz * dz)); return q.premultiply(_q2.setFromAxisAngle(_ek.set(-dz / u, 0, dx / u), aci)); } // geçen Feza'dan öteye yatar
  function sarkiGuncelle(dt, t, km) {
    if (!sarkiIm) return; var i, k, o = DV.durum.oyuncu, T = DV.durum.trex, gor = km > 90 && km < 420; for (i = 0; i < 3; i++) { sarkiIm[i].visible = gor; sarkiIm[i].count = 0; } if (!gor) return;
    for (i = 0; i < sarki.length; i++) {
      k = sarki[i]; k.sl += dt; var nota = k.tur === 'nota', dx = o.x - k.x, dz = o.z - k.z, q = dx * dx + dz * dz, ic = q < (nota ? 1.35 : 2.4), fx = dx, fz = dz;
      if (ic && !k.ic && DV.durum.basladi && (nota || k.sl > 3)) { if (nota) k.sl = 0; else sac(k); if (DV.efekt) DV.efekt.patlat('sevinc', k.x, k.y + 0.7, k.z, { guc: 1.5 }); DV.olay('susDokun', { tur: k.tur, x: k.x, y: k.y, z: k.z }); } k.ic = ic;
      if (T.hal !== 'yok') { dx = T.x - k.x; dz = T.z - k.z; if (dx * dx + dz * dz < 2.6) { if (nota) k.sl = 0; else sac(k); } }
      var sy, sx, u = k.sl; if (nota) { var f = u < 0.1 ? 1 - u / 0.1 * 0.1 : 0.9 * Math.exp(-(u - 0.1) * 4.5) * Math.cos((u - 0.1) * 15); if (u > 2) f = 0.05 * Math.sin(t * 5 + k.a); if (ic && u > 0.1) f = Math.max(f, 1); sy = 1 - 0.86 * Math.max(-0.05, f); sx = 1 + 0.3 * f; }
      else { f = u < 0.75 ? 1 + 0.35 * Math.sin(Math.min(1, u / 0.25) * PI) - 0.98 * yum(0.12, 0.75, u) : u < 2 ? 0.02 : 1 - Math.exp(-(u - 2) * 4) * Math.cos((u - 2) * 9); sy = sx = Math.max(0.02, f) * (1 + 0.025 * Math.sin(t * 3 + k.a)); }
      var b = uzakca(k.x, k.z, 1.6, 3.4) * menzil(k.x, k.z, 62) * Math.max(0.02, hatta(k.x, k.y + (nota ? 0.3 : 0.75), k.z, 0.35)); if (!gorunur(k.x, k.y + 0.5, k.z, 1.6)) continue; var m = sarkiIm[k.im];
      m.setMatrixAt(m.count++, _m.compose(_p.set(k.x, k.y, k.z), yatik(_q.setFromEuler(_e.set(nota ? 0 : 0.09 * Math.sin(t * 1.9 + k.a), k.a, nota ? 0 : 0.09 * Math.cos(t * 1.6 + k.a))), fx, fz, nota ? 0 : 1.15 * (1 - yum(0.35, 1.7, Math.sqrt(q)))), _s.set(Math.max(0.001, sx * b), Math.max(0.001, sy * b), Math.max(0.001, sx * b)))); }
    for (i = 0; i < 3; i++) { sarkiIm[i].instanceMatrix.needsUpdate = true; if (!sarkiIm[i].count) sarkiIm[i].visible = false; }
  }
  /* ---------- 3. BÖLÜM: traverten çanaklar, bazalt sütunlar ve yuvarlak taşlar, parlak kristaller (az ve özenli) ---------- */
  function travertenGeo(no) { // üst üste taşan krem çanaklar, içinde turkuaz su
    var T = yeniParca(), r = DV.rasgele(60 + no), L = no ? [[0, 0, 1.0, 0.2], [0.55, 0.35, 0.62, 0.44], [-0.45, -0.3, 0.55, 0.62]] : [[0, 0, 1.15, 0.24], [-0.4, -0.35, 0.78, 0.5], [0.25, -0.6, 0.5, 0.82], [0.75, 0.45, 0.42, 0.36]], ns = DV.pc ? 40 : 20;
    L.forEach(function (c, i) {
      var R0 = c[2], h = c[3], f = r() * 6, g = new THREE.LatheGeometry([[R0 * 1.22, -0.35], [R0 * 1.16, h * 0.35], [R0 * 1.06, h * 0.7], [R0 * 1.1, h * 0.92], [R0 * 1.02, h * 1.02], [R0 * 0.9, h * 1.0], [R0 * 0.84, h * 0.9]].map(function (a) { return new THREE.Vector2(a[0], a[1]); }), ns), P = g.attributes.position, v;
      function dal(a) { return 1 + 0.07 * Math.sin(a * 3 + f) + 0.05 * Math.sin(a * 7 + f * 2); }
      for (v = 0; v < P.count; v++) { var a = Math.atan2(P.getX(v), P.getZ(v)), q = dal(a) * (P.getY(v) < h * 0.8 ? 1 + 0.035 * Math.sin(a * 17) : 1); P.setX(v, P.getX(v) * q); P.setZ(v, P.getZ(v) * q); } g.computeVertexNormals();
      kat(T, g, function (x, y, z) { return y > h * 0.96 ? '#fffaf0' : y > h * 0.78 ? '#ffe9c8' : y > h * 0.45 ? '#f7cf9c' : '#e8b184'; }, mat(c[0], 0, c[1], 0, 0, 0, 1));
      var su = new THREE.CircleGeometry(R0 * 0.9, ns), S_ = su.attributes.position; for (v = 0; v < S_.count; v++) { a = Math.atan2(S_.getX(v), -S_.getY(v)); q = dal(a); S_.setX(v, S_.getX(v) * q); S_.setY(v, S_.getY(v) * q); } kat(T, su, '#3fd6d8', mat(c[0], h * 0.93, c[1], -PI / 2, 0, 0, 1)); var su2 = new THREE.CircleGeometry(R0 * 0.5, 18); kat(T, su2, '#8ff0e6', mat(c[0] - R0 * 0.12, h * 0.94, c[1] - R0 * 0.1, -PI / 2, 0, 0, 1));
      for (v = 0; v < 5; v++) { a = f + v * 1.3; kure(T, '#fff3dc', c[0] + Math.sin(a) * R0 * 1.1, h * 0.55, c[1] + Math.cos(a) * R0 * 1.1, 0.06, h * 0.3, 0.05, 8, 5); } // sarkan damlalar
    });
    return bitir(T);
  }
  function bazaltGeo(no) { // altıgen sütun öbeği (0) ya da yuvarlak lav taşları (1)
    var T = yeniParca(), r = DV.rasgele(80 + no), i;
    if (!no) {
      for (i = 0; i < 9; i++) { var a = i * 2.399, q = 0.27 * Math.sqrt(i) * 1.12, h = 1.5 - q * 1.1 + r() * 0.45, b = 0.24 + r() * 0.05, x = Math.cos(a) * q, z = Math.sin(a) * q, M0 = mat(x, 0, z, z * 0.12, r(), -x * 0.12, 1);
        kat(T, new THREE.CylinderGeometry(b, b * 1.06, h + 0.4, 6, 1, true).toNonIndexed(), function (px, py, pz) { var u = Math.atan2(px, pz); return u > 0.3 && u < 2.2 ? '#b3aabf' : u > -1.4 ? '#9189a6' : '#6f6788'; }, new THREE.Matrix4().multiplyMatrices(M0, mat(0, (h - 0.4) / 2, 0, 0, 0, 0, 1)));
        kat(T, new THREE.CylinderGeometry(b * 0.8, b, 0.07, 6, 1, true), '#e2dcea', new THREE.Matrix4().multiplyMatrices(M0, mat(0, h + 0.035, 0, 0, 0, 0, 1))); kat(T, new THREE.CircleGeometry(b * 0.8, 6), '#c6bfd2', new THREE.Matrix4().multiplyMatrices(M0, mat(0, h + 0.07, 0, -PI / 2, 0, PI / 6, 1)));
        for (var c2 = 0; c2 < 2; c2++) { var hy = h * (0.35 + 0.33 * c2) + 0.12 * Math.sin(i * 2.3 + c2); kat(T, new THREE.CylinderGeometry(b * 1.035, b * 1.04, 0.022, 6, 1, true), '#3a3150', new THREE.Matrix4().multiplyMatrices(M0, mat(0, hy, 0, 0.05 * Math.sin(i), 0, 0.06, 1))); } } // enine çatlaklar
    } else [[0, 0, 0.62, 0.8], [0.72, 0.28, 0.36, 0.7], [-0.6, 0.38, 0.28, 0.72], [0.2, 0.75, 0.2, 0.7]].forEach(function (c, k) {
      var g = new THREE.SphereGeometry(1, DV.pc ? 28 : 16, DV.pc ? 18 : 10), P = g.attributes.position, v; for (v = 0; v < P.count; v++) { var x = P.getX(v), y = P.getY(v), z = P.getZ(v), n = 1 + 0.07 * Math.sin(x * 3.1 + k * 2) + 0.06 * Math.sin(z * 4 + y * 3 + k) + 0.03 * Math.sin(x * 8 + z * 7); P.setXYZ(v, x * n, y * n, z * n); } g.computeVertexNormals();
      var M0 = mat(c[0], c[2] * c[3] * 0.72, c[1], 0, k, 0, c[2], c[2] * c[3], c[2]); kat(T, g, function (x, y, z) { return y > 0.55 ? '#b3aac0' : y > -0.05 + 0.15 * Math.sin(x * 5) ? '#968eaa' : '#776f8f'; }, M0);
      for (v = 0; v < 7; v++) { var a = v * 2.4 + k, e = 0.25 + 0.5 * ((v * 0.37) % 1), n_ = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n_); kat(T, new THREE.SphereGeometry(1, 10, 5), v % 3 ? '#5f5777' : '#cbc4d6', new THREE.Matrix4().multiplyMatrices(M0, new THREE.Matrix4().compose(n_.clone().multiplyScalar(0.99), qq, new THREE.Vector3(0.12 + 0.05 * (v % 3), 0.09 + 0.04 * (v % 2), 0.05)))); } // hava kabarcığı izleri
    });
    return bitir(T);
  }
  function kristalGeo(no) {
    var T = yeniParca(), r = DV.rasgele(90 + no), RK = [['#ff6fd0', '#ffa6e6', '#d63fb0'], ['#4fdcff', '#aef2ff', '#22a8dc'], ['#ffb93c', '#ffe08a', '#f08a1e']][no], i;
    for (i = 0; i < 8; i++) {
      var a = i * 2.399, q = i ? 0.16 + 0.05 * i : 0, h = (i ? 0.95 - i * 0.075 : 1.35) * (0.85 + r() * 0.3), b = 0.09 + h * 0.09, e = i ? 0.28 + q * 0.75 : 0.06, M0 = new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * q, -0.08, Math.cos(a) * q), new THREE.Quaternion().setFromEuler(new THREE.Euler(e, a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
      function yuz3(x, y, z) { var u = Math.floor((Math.atan2(x, z) / PI + 1) * 3 + 0.01) % 3; return RK[u]; }
      kat(T, new THREE.CylinderGeometry(b, b * 0.72, h, 6, 1, true).toNonIndexed(), yuz3, new THREE.Matrix4().multiplyMatrices(M0, mat(0, h / 2, 0, 0, 0, 0, 1))); var kn = new THREE.ConeGeometry(b, b * 1.7, 6, 1, true).toNonIndexed(); kn.computeVertexNormals(); kat(T, kn, function (x, y, z) { return RK[(Math.floor((Math.atan2(x, z) / PI + 1) * 3 + 0.01) + 1) % 3]; }, new THREE.Matrix4().multiplyMatrices(M0, mat(0, h + b * 0.85, 0, 0, 0, 0, 1)));
    }
    for (i = 0; i < 5; i++) { a = i * 1.3 + 0.4; kure(T, i % 2 ? '#776f8f' : '#968eaa', Math.sin(a) * 0.42, 0.02, Math.cos(a) * 0.42, 0.2, 0.13, 0.17, 10, 6, 0, a, 0); }
    return bitir(T);
  }
  function sus3(L, agac) {
    var r = DV.rasgele(3033), K = [[], [], [], [], [], [], []], m, i = 0, KM_ = new THREE.MeshStandardMaterial({ name: 'dekor_kristal', vertexColors: true, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.5 });
    KM_.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;'); }; KM_.customProgramCacheKey = function () { return 'dekor_kristal'; }; if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(KM_, { cizgi: 2, tarama: false, islak: 0.7 });
    function koy(dizi_, m, d, b, tur, h, o) { var x = Y.egri(m) + d, y = Y.yukseklik(x, -m); dizi_.push({ m: m, mat: mat(x, dip(x, -m, b * 0.4) - 0.02, -m, 0, tur === 'cicek' || tur === 'mantar' ? (r() - 0.5) * 1.4 : r() * 6.28, 0, b) }); susEkle(Object.assign({ m: m, x: x, y: y, z: -m, h: h * b, tur: tur }, o || {})); }
    function bos(m, d, p) { return !agac.concat(Y.engel('gayzer'), Y.engel('davul'), Y.engel('kortas')).some(function (e) { var q = (e.r || 1.5) + p; return (e.m - m) * (e.m - m) + (e.d - d) * (e.d - d) < q * q; }); }
    for (m = 14; m < 840; m += (m > 356 ? 9 : 5) + r() * 5, i++) {
      if (m > 620 && m < 648) continue; var yan = (i % 2 ? 1 : -1) * (r() < 0.8 ? 1 : -1), w = Y.yariEn(m), uc = yan < 0 ? Y.sol(m) < 0 : Y.sag(m) < 0, d = yan * (w + (m > 356 && m < 792 ? 1.5 : 0.8) + r() * (uc ? 0.9 : 1.8)); if (m > 792) d = yan * (15 + r() * 2.2);
      if (!bos(m, d, 0.9)) continue; var b = 1.1 + r() * 0.45;
      if (m < 200 || (m > 294 && m < 356)) { var t = [0, 3, 1, 4, 2, 3, 0, 5][i % 8]; koy(L[t], m, d, b, t < 3 ? 'cicek' : t < 5 ? 'mantar' : 'yumurta', 1); }
      else if (m < 294) { if (i % 3 === 2) koy(L[i % 2 ? 1 : 0], m, d, b, 'cicek', 1); else koy(K[i % 2], m, d + yan * 0.8, b, 'su', 0.8, { sabit: true, gecis: 0.001, ses: 'su', hiz: 1.2 }); }
      else { t = i % 5; if (t === 0 || t === 3) koy(K[4 + (i >> 1) % 3], m, d, b * 0.95, 'isik', 1.4, { guc: 0.35 }); else if (t === 1) koy(K[2], m, d + yan * 0.7, b * 1.05, 'kaya', 1.6, { sabit: true, gecis: 0.001, ses: 'odun', hiz: 0.8 }); else if (t === 2) koy(K[3], m, d + yan * 0.4, b * 1.1, 'kaya', 1, { sabit: true, gecis: 0.001, ses: 'odun', hiz: 0.8 }); else if (m < 604) koy(L[i % 2 ? 2 : 0], m, d, b, 'cicek', 1); }
    }
    [[606, -10.6, 0, 1.5], [617, -12.4, 2, 1.25], [651, -10.8, 1, 1.4], [655, 11.4, 0, 1.6], [663, -11, 2, 1.3], [700, 8.6, 1, 1.3], [741, -8.4, 0, 1.5], [806, -13.5, 0, 1.5], [815, 14.6, 1, 1.6], [830, -15.5, 2, 1.5], [838, 13.2, 0, 1.4]].forEach(function (e) { koy(K[4 + e[2]], e[0], e[1], e[3], 'isik', 1.4, { guc: 0.35 }); }); // kor kıyısı, sırt ve zirve: iri kristaller
    DV.dekor._b3 = K; [travertenGeo(0), travertenGeo(1), bazaltGeo(0), bazaltGeo(1), kristalGeo(0), kristalGeo(1), kristalGeo(2)].forEach(function (g, i) { pencere(g, K[i], 62, DV.pc, i > 3 ? KM_ : SM); katilar.push([g, K[i], i < 2 ? 'traverten' : i < 4 ? 'bazalt' : 'kristal']); });
  }
  function susler() {
    Y.engel('birikinti').forEach(function (e) { var y = e.y === undefined ? Y.yukseklik(e.x, e.z) : e.y; susEkle({ m: e.m, x: e.x, y: y, z: e.z, h: 0.45 * e.r, tur: 'su', sabit: true, gecis: 0.001, ses: 'su', hiz: 1.2, vur: function () { if (DV.efekt) DV.efekt.patlat('su', e.x, y + 0.05, e.z, { guc: 1.3 }); } }); });
    kutukler.forEach(function (k) { susEkle({ m: k.m, x: k.x, y: k.y - k.r, z: k.z, h: 1.4, tur: 'kutuk', sabit: true, gecis: 0.001, ses: 'odun', vur: function () { ezil(k, k.x); } }); });
    var r = DV.rasgele(2024), G_ = [cicekGeo('#ff6fa8', '#ffe04a'), cicekGeo('#a864f0', '#ffd23a'), cicekGeo('#ff9a3c', '#8a2f4a'), mantarcikGeo(['#ff4d5e', '#ff9a3c'], '#ffd9a0'), mantarcikGeo(['#a864f0', '#4b8dff'], '#e9d8ff'), yumurtaGeo()], L = G_.map(function () { return []; });
    var agac = Y.ENGEL.filter(function (e) { return e.tur === 'agac' || e.tur === 'kaya' || e.tur === 'mantar' || e.tur === 'gecit' || e.tur === 'camur' || e.tur === 'cali' || e.tur === 'devagac' || e.tur === 'kaplumbaga'; });
    for (var m = 6, i = 0; m < (B3 ? 0 : B2 ? 932 : 752); m += 5 + r() * 4, i++) {
      if (B2) { if (m < 16 || (m > 286 && m < 352) || (m > 366 && m < 802)) continue; } else if ((m > 341 && m < 372) || (m > 514 && m < 550) || (m > 574 && m < 660)) continue;
      var yan = r() < 0.5 ? -1 : 1, d = yan * (Y.yariEn(m) + 0.7 + r() * 1.3), x, tur = [0, 3, 1, 5, 2, 4][(i + (r() * 2 | 0)) % 6]; if (tur > 2) d = yan * Math.max(Math.abs(d), Y.yariEn(m) + 1.15); /* mantar, yumurta: yavrularıyla birlikte yürünen alanın dışında */ x = Y.egri(m) + d;
      if (agac.some(function (e) { var q = (e.r || 1.5) + 0.7; return (e.m - m) * (e.m - m) + (e.d - d) * (e.d - d) < q * q; })) continue;
      var b = 1.1 + r() * 0.45; L[tur].push({ m: m, mat: mat(x, Y.yukseklik(x, -m) - 0.02, -m, 0, (r() - 0.5) * 1.4, 0, b) }); susEkle({ m: m, x: x, y: Y.yukseklik(x, -m), z: -m, h: b, tur: tur < 3 ? 'cicek' : tur < 5 ? 'mantar' : 'yumurta' });
    }
    if (B3) L.forEach(function (q) { q.length = 0; });
    if (B3) sus3(L, agac);
    G_.forEach(function (g, i) { pencere(g, L[i], 52, false, i < 3 ? SMY : SM); if (i > 2) katilar.push([g, L[i], i < 5 ? 'mantarcik' : 'yumurta']); });
    if (B1) { // çamur kaydırağının üstünde üç çiçekli sarmaşık kapısı: altından geçince salınır, yaprak döker
      var KM = [598, 618.5, 638], KL = []; KM.forEach(function (m) { var x = Y.egri(m), h = Y.yukseklik(x, -m); KL.push({ m: m, mat: mat(x, h, -m, 0, Y.yon ? Y.yon(m) : 0, 0, 1) }); susEkle({ m: m, x: x, y: h + 5, z: -m, h: 1.6, tur: 'cicek', guc: 0.16, gecis: 1, on: -0.5, gec: function () { if (DV.efekt) DV.efekt.patlat('yaprak', x, h + 5.2, -m, { n: 9, r: 3.6 }); } }); });
      pencere(kemerGeo(), KL, 85, false, SM);
    }
  }
  /* yuva (kodda): sade, yuvarlak, altın saman örgülü çanak; içi yumuşak yosun. +d yanı (Feza, yavru, anne) boş ve sakin kalır.
     Yüzey yüksekliği Hy ile aynı (DV.dekor.yuzey). */
  /* yuvanın sürprizi: finalde iki yumurta çatlar, minik kardeşler başını uzatır (kapak şapka olur) */
  var KR = { kapak: null, bas: null, t: -1 }, YUM = [[2.45, 0.66, -2.8, 0.4, '#ff86b4', '#fff6e0', '#ff9a3c'], [1.42, 0.68, -3.2, 0.37, '#b48cff', '#fff6e0', '#7ed668']];
  /* yumurta kabuğuna oturan yuvarlak benekler (köşeli leke yok) */
  function benek(T, M0, renk, L) {
    var u = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1); L.forEach(function (c) {
      u.set(c[0], c[1], c[2]).normalize(); var k = 1 - 0.14 * u.y; n.set(u.x, u.y / 1.28, u.z).normalize(); q.setFromUnitVectors(z, n);
      kat(T, new THREE.SphereGeometry(1, 12, 6), renk, new THREE.Matrix4().multiplyMatrices(M0, new THREE.Matrix4().compose(new THREE.Vector3(u.x * k, u.y * 1.28, u.z * k).multiplyScalar(0.985), q, new THREE.Vector3(c[3], c[3] * 1.12, 0.045))));
    });
  }
  function yumYari(T, e, ust) {
    var b = e[3], g = new THREE.SphereGeometry(1, 24, 9, 0, PI * 2, ust ? 0 : PI * 0.47, ust ? PI * 0.47 : PI * 0.53), P = g.attributes.position, i;
    for (i = 0; i < P.count; i++) { var x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 - 0.14 * y, dis = Math.abs(y - 0.094) < 0.02 ? (Math.round(Math.atan2(z, x) / (PI / 12)) % 2 ? 0.11 : -0.07) : 0; P.setXYZ(i, x * k, (y + dis) * 1.28, z * k); }
    g.computeVertexNormals();
var M0 = mat(e[0], e[1], e[2], 0, 0, 0, b); kat(T, g, e[4], M0);
    benek(T, M0, e[5], ust ? [[0.5, 0.55, 0.75, 0.2], [-0.55, 0.45, 0.7, 0.15], [0, 0.95, 0.35, 0.17], [0.95, 0.5, -0.1, 0.18], [-0.95, 0.55, 0, 0.2], [-0.1, 0.42, 1, 0.11], [0.3, 0.6, -0.8, 0.2], [-0.5, 0.6, -0.7, 0.17]] : [[0.5, -0.35, 0.8, 0.17], [-0.5, -0.4, 0.8, 0.14], [0, -0.55, 0.9, 0.1], [0.95, -0.4, 0, 0.17], [-0.95, -0.35, 0.1, 0.18]]);
  }
  function kardesKur(T) {
    var K = yeniParca(), H = yeniParca();
    YUM.forEach(function (e) {
      yumYari(T, e, false); yumYari(K, e, true);
      var x = e[0], y = e[1], z = e[2], c = e[6], M4 = mat(x, y, z, 0, 0, 0, e[3] / 0.4), B = yeniParca();
      kure(B, c, 0, 0.14, 0, 0.3, 0.27, 0.28, 16, 12); kure(B, c, 0, 0.06, 0.2, 0.19, 0.13, 0.19, 12, 9); kure(B, '#fff0c4', 0, 0.02, 0.22, 0.165, 0.09, 0.165, 10, 7); kure(B, c, 0, -0.12, 0, 0.2, 0.22, 0.19, 10, 8); kure(B, c, 0, -0.36, -0.02, 0.29, 0.3, 0.27, 14, 9); kure(B, '#fff0c4', 0, -0.3, 0.12, 0.18, 0.24, 0.16, 10, 7); [-1, 1].forEach(function (q) { kure(B, c, q * 0.24, -0.17, 0.2, 0.06, 0.06, 0.13, 8, 6, 0.5, q * 0.3, 0); kure(B, c, q * 0.27, -0.155, 0.31, 0.065, 0.055, 0.06, 8, 6); });
      [-1, 1].forEach(function (q) { kure(B, '#4a2a20', q * 0.055, 0.12, 0.375, 0.018, 0.015, 0.012, 5, 4); }); yuz(B, 0.125, 0.25, 0.22, 0.082, 0.085, 0.045, 0.39); ekle(H, B, M4);
    });
    var o1 = new THREE.Mesh(bitir(K), SM), o2 = new THREE.Mesh(bitir(H), SM);
    [o1, o2].forEach(function (o) { o.position.set(YV.x, YV.y, YV.z); o.castShadow = o.receiveShadow = true; S.add(o); uzak.push({ o: o, m: YV.m, on: DV.pc ? 110 : 70 }); });
    KR.kapak = o1; KR.bas = o2; kardesSifirla();
    DV.on('kukreTik', function (v) { if (v.no >= 4 && KR.t < 0) KR.t = 0; }); DV.on('bitti', function () { if (KR.t < 0) KR.t = 0; }); DV.on('sifirla', kardesSifirla); DV.on('yeniden', kardesSifirla);
  }
  function kardesSifirla() { KR.t = B2 ? 9 : -1; if (KR.bas) { KR.bas.scale.set(1, 1, 1); KR.bas.position.y = YV.y - 0.42; KR.kapak.position.y = YV.y; } }
  function kardesGuncelle(dt, t) {
    if (KR.t < 0 || !KR.bas) return; KR.t += dt;
    var a = kis((KR.t - 0.7) / 0.8, 0, 1), c = 1.70158, f = a >= 1 ? 1 : 1 + (c + 1) * Math.pow(a - 1, 3) + c * (a - 1) * (a - 1); // önce yumurta titrer, sonra fırlar
    var tit = KR.t < 0.7 ? Math.abs(Math.sin(KR.t * 26)) * 0.05 : 0;
    KR.dk = (KR.dk === undefined ? 9 : KR.dk) + dt; if (KR.dk < 1.2) tit += 0.16 * Math.abs(Math.sin(KR.dk * 7.9)) * (1 - KR.dk / 1.2); // dokununca kıkırdar gibi hoplarlar
    KR.bas.position.y = YV.y - 0.42 + 0.66 * f + (KR.t < 0.7 ? 0 : tit * 0.7) + 0.025 * Math.sin(t * 5) * a; KR.kapak.position.y = YV.y + tit + 0.54 * f + 0.025 * Math.sin(t * 5 - 0.6) * a;
  }
  /* yaprak: ortası kalkık sivri dilim, iki yüzlü (8 üçgen) */
  function yaprak(T, renk, x, y, z, en, boy, a, egim) {
    var O = [[0, 0], [0.75, 0.2], [1, 0.48], [0.7, 0.8], [0, 1], [-0.7, 0.8], [-1, 0.48], [-0.75, 0.2]], c = [0, boy * 0.09, boy * 0.48], V = [];
    for (var i = 0; i < 8; i++) { var a0 = O[i], b0 = O[(i + 1) % 8], A = [a0[0] * en, 0.008, a0[1] * boy], B = [b0[0] * en, 0.008, b0[1] * boy]; V.push.apply(V, c.concat(B, A, c, A, B)); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals();
    kat(T, g, renk, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-(egim || 0), a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1)));
  }
  function yaprakKivrik(T, renk, damar, x, y, z, en, boy, a, egim) {
    var M4 = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-egim, a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
    /* 0 sap, 1-2 orta damar (kalkık), 3 uç (kıvrık); 4-5 sol kenar, 6-7 sağ kenar */
    var P = [0, 0, 0, 0, 0.03 * boy, 0.33 * boy, 0, 0.07 * boy, 0.68 * boy, 0, 0.24 * boy, 1.05 * boy, 0.9 * en, 0.14 * boy, 0.25 * boy, en, 0.17 * boy, 0.68 * boy, -0.9 * en, 0.14 * boy, 0.25 * boy, -en, 0.17 * boy, 0.68 * boy];
    var I = [0, 1, 4, 4, 1, 2, 4, 2, 5, 5, 2, 3, 0, 6, 1, 6, 2, 1, 6, 7, 2, 7, 3, 2];
    for (var yuz2 = 0; yuz2 < 2; yuz2++) {
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(yuz2 ? I.map(function (v, k) { return I[k - k % 3 + [0, 2, 1][k % 3]]; }) : I); g.computeVertexNormals(); kat(T, g, renk, M4);
    }
    var w = en * 0.11, V = [-w, 0.012, 0.02, w, 0.038 * boy, 0.33 * boy, -w, 0.038 * boy + 0.004, 0.33 * boy, -w, 0.038 * boy + 0.004, 0.33 * boy, w, 0.038 * boy, 0.33 * boy, 0, 0.17 * boy, 0.9 * boy];
    var h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); h.computeVertexNormals(); if (h.attributes.normal.getY(0) < 0) { h.setIndex([0, 2, 1, 3, 5, 4]); h.computeVertexNormals(); } kat(T, h, damar, M4);
  }
  function egrelti(T, x, y, z, boy, a0, n, r) {
    for (var f = 0; f < n; f++) { var a = a0 + (f - (n - 1) / 2) * 0.75 + r() * 0.25, renk = f % 2 ? '#3f9e3a' : '#6fc23e';
      for (var k = 0; k < 5; k++) { var u = boy * (k + 0.5) / 5, yy = y + boy * 0.55 * Math.sin((k + 0.5) / 5 * PI * 0.8), px = x + Math.sin(a) * u, pz = z + Math.cos(a) * u, en = boy * 0.11 * (1 - k / 8);
        yaprak(T, renk, px, yy, pz, en, boy * 0.3 * (1 - k / 9), a + 1.0, 0.15); yaprak(T, renk, px, yy, pz, en, boy * 0.3 * (1 - k / 9), a - 1.0, 0.15); }
      yaprak(T, renk, x + Math.sin(a) * boy, y + boy * 0.3, z + Math.cos(a) * boy, boy * 0.05, boy * 0.2, a, 0);
    }
  }
  /* yuvanın örgüsü ve çevresi: saman, dal halkası, eğrelti, tüy, çiçek, ayak izi, kabuk */
  function yuvaOr(T, yk, TI) { // TI: yalnız yakından görünen iç süsler
    var r = DV.rasgele(512), i, k, SAMAN = ['#f2bc55', '#e5ab47', '#ffd57a', '#d3983f', '#f7c862'], DAL = ['#ac6430', '#c67e38', '#dc9a46', '#9c5628', '#eeb458'];
    function sec(L) { return L[(r() * L.length) | 0]; }
    /* iç: dairesel dolanan saman telleri (alçak; ayaklar kaybolmasın) */
    var tel = new THREE.CylinderGeometry(1, 0.35, 1, 3, 1, true); tel.rotateX(PI / 2);
    for (i = 0; i < 440; i++) {
      var q = Math.sqrt(0.02 + r() * 0.98) * 3.95, t = r() * PI * 2, x = Math.sin(t) * q, z = Math.cos(t) * q, yon = t + PI / 2 + (r() - 0.5) * 1.1;
      kat(TI, tel, sec(SAMAN), mat(x, yk(q, t) + r() * 0.035, z, 0, yon, 0, 0.05, 0.016, 0.25 + r() * 0.3));
    }
    /* orta yastık: pofuduk, yuvarlak tüy yastıkçıkları */
    for (i = 0; i < 16; i++) { var a = r() * PI * 2, q2 = 0.5 + r() * 1.6, renk0 = ['#fff0cf', '#ffdcc8', '#ffe9a8'][i % 3], x0 = Math.sin(a) * q2, z0 = Math.cos(a) * q2, y0 = yk(q2, a) + 0.03; kure(TI, renk0, x0, y0, z0, 0.1, 0.02, 0.27, DV.pc ? 10 : 8, DV.pc ? 5 : 3, 0, a + 1.6, 0); kure(TI, '#e0a860', x0, y0 + 0.018, z0, 0.012, 0.008, 0.29, 4, 3, 0, a + 1.6, 0); }
    /* iç kenar: yaprak ve eğrelti örgüsü, minik çiçekler */
    for (i = 0; i < 120; i++) { var a3 = i / 120 * PI * 2 + r() * 0.05, q3 = 3.05 + r() * 0.75, c3 = (r() * r() * 5) | 0; if (a3 > 2.15 && a3 < 3.05) continue; if (a3 > 1.4 && a3 <= 2.15) { r(); r(); r(); r(); r(); continue; } /* yumurtaların ve annenin çenesinin önü açık */ yaprakKivrik(TI, ['#57b33c', '#8ed63f', '#3f9e4a', '#b4e052', '#f08a3a'][c3], ['#2f7a34', '#4f9e2e', '#23663a', '#6fae2e', '#b85a22'][c3], Math.sin(a3) * q3, yk(q3, a3) + 0.03 + r() * 0.04, Math.cos(a3) * q3, 0.17 + r() * 0.05, 0.4 + r() * 0.18, a3 + (r() - 0.5) * 1.6, 0.45 * Math.atan2(yk(q3 + 0.4, a3) - yk(q3, a3), 0.4) + 0.04 + r() * 0.1); }
    [3.95, 4.6, 5.35, 1.15].forEach(function (a) { egrelti(T, Math.sin(a) * 3.7, yk(3.7, a) + 0.02, Math.cos(a) * 3.7, 1.25, a + PI, 3, r); });
    for (i = 0; i < 30; i++) { var a4 = r() * PI * 2, q4 = 2.55 + r() * 1.0, cx = Math.sin(a4) * q4, cz = Math.cos(a4) * q4, cy = yk(q4, a4) + 0.09, renk = ['#ff6fa8', '#ffffff', '#ffe04a', '#a864f0', '#4b8dff'][i % 5];
      for (k = 0; k < 5; k++) yaprak(TI, renk, cx, cy, cz, 0.06, 0.15, k * 1.2566, 0.12); kure(TI, i % 5 === 2 ? '#ff8a2a' : '#ffd21e', cx, cy + 0.03, cz, 0.045, 0.035, 0.045, 6, 4); }
    for (i = 0; i < 70; i++) { var a7 = i / 70 * PI * 2 + r() * 0.2, q7 = 2.9 + (i % 5) * 0.27 + r() * 0.12, uz = 0.35 + r() * 0.35, egik7 = (r() - 0.5) * 0.3, L7 = [];
      for (k = 0; k < 4; k++) { var u7 = k / 3 - 0.5, a8 = a7 + u7 * uz, q8 = q7 + u7 * egik7; L7.push(new THREE.Vector3(Math.sin(a8) * q8, yk(q8, a8) + 0.005, Math.cos(a8) * q8)); }
      kat(TI, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L7), DV.pc ? 5 : 3, 0.02, 3, false), i % 4 ? '#7a421e' : '#f6c566'); }
    /* kenar halkası: üst üste binen iri dallar, arada kırık uçlar ve filizler */
    function dal(q0, a0, ac, yo, kal, renk) {
      var P = [], s = r() < 0.5 ? -1 : 1;
      for (var n = 0; n < 4; n++) { var u = n / 3, a = a0 + ac * u, q = q0 + s * (u - 0.5) * 0.55 + (r() - 0.5) * 0.22, h = yk(Math.min(q0, 5.3), a) + yo + (r() - 0.5) * 0.14; P.push(new THREE.Vector3(Math.sin(a) * q, h, Math.cos(a) * q)); }
      var C3 = new THREE.CatmullRomCurve3(P); kat(T, new THREE.TubeGeometry(C3, DV.pc ? 8 : 6, kal, DV.pc ? 5 : 4, false), renk);
      if (q0 < 4.8) [[0.95, 0.35, 0.05, 0.62], [0.45, 0.9, 0.4, 0.95]].forEach(function (v) { // içe ve yukarı bakan yüzde mürekkep damarları
        var D_ = []; for (var n = 0; n < 4; n++) { var u = v[2] + (v[3] - v[2]) * n / 3, p = C3.getPoint(u), L = Math.hypot(p.x, p.z) || 1, ix = -p.x / L * v[1], iy = v[0], iz = -p.z / L * v[1], M_ = Math.hypot(ix, iy, iz), w = kal * (0.99 + (n % 2) * 0.04) / M_; D_.push(new THREE.Vector3(p.x + ix * w, p.y + iy * w, p.z + iz * w)); }
        kat(T, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(D_), DV.pc ? 6 : 4, 0.016, 3, false), '#6a361c');
      });
      if (q0 < 4.7) [0, 1].forEach(function (u) { var p = C3.getPoint(u); kure(T, '#f6cc85', p.x, p.y, p.z, kal * 1.05, kal * 1.05, kal * 1.05, 5, 3); });
      if (r() < 0.45) { var p = C3.getPoint(0.3 + r() * 0.4), b = a0 + ac / 2 + (r() - 0.5); kat(T, new THREE.CylinderGeometry(0.025, 0.055, 0.6, 5), renk, mat(p.x, p.y + 0.18, p.z, Math.cos(b) * 0.9, 0, -Math.sin(b) * 0.9, 1)); if (r() < 0.6) yaprak(T, '#7ed63f', p.x + Math.sin(b) * 0.25, p.y + 0.4, p.z + Math.cos(b) * 0.25, 0.12, 0.38, b, 0.3); }
    }
    [[4.05, 0.08, 0.13, 17], [4.2, 0.3, 0.12, 15], [4.55, 0.18, 0.15, 17], [4.75, 0.36, 0.1, 13], [4.95, 0.12, 0.14, 19], [5.4, 0.08, 0.12, 19]].forEach(function (h, sira) {
      for (var n = 0; n < h[3]; n++) dal(h[0], (n + r() * 0.5 + sira * 0.37) / h[3] * PI * 2, 0.62 + r() * 0.4, h[1], h[2] * (0.8 + r() * 0.35), DAL[(n + sira * 2 + (r() * 2 | 0)) % 5]);
    });
    for (i = 0; i < 140; i++) { var a5 = r() * PI * 2, q5 = 4.0 + r() * 1.7; kat(T, tel, sec(SAMAN), mat(Math.sin(a5) * q5, yk(Math.min(q5, 5.4), a5) + 0.1 + r() * 0.32, Math.cos(a5) * q5, (r() - 0.5) * 0.7, a5 + PI / 2 + (r() - 0.5) * 1.2, 0, 0.03, 0.022, 0.5 + r() * 0.6)); }
    /* ---- çevre açıklığı: yol (+z) açık kalır ---- */
    function yr(x, z) { return Y.yukseklik(YV.x + x, YV.z + z) - YV.y; }
    function acik(a) { return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.75; }
    for (i = 0; i < 12; i++) { var a6 = i / 12 * PI * 2 + r() * 0.2; if (!acik(a6)) continue; var q6 = 7.2 + r() * 5.5, ox = Math.sin(a6) * q6, oz = Math.cos(a6) * q6, oy = yr(ox, oz); if (B2 && ox > 2.5) continue; // yol açık kalsın
      var U = yeniParca(), tac = ['#ff6fa8', '#ff4d5e', '#a864f0', '#ffe04a', '#4b8dff', '#ff9a3c'][i % 6]; cicek(U, 0, 0, 0.45, tac, '#ffe04a', 0.45); cicek(U, 0.4, 0.2, 0.28, '#fff6e0', '#ffc22e', 0.3); if (i % 4 === 1) cicek(U, -0.32, 0.28, 0.34, tac, '#ffe04a', 0.35); otTutam(U, 0, 0.05, 0.3); ekle(T, U, mat(ox, oy, oz, 0, a6 + PI, 0, 0.9 + r() * 0.5));
      if (i % 3 === 0) egrelti(T, ox + 0.9, yr(ox + 0.9, oz - 0.4), oz - 0.4, 0.9, a6 + PI, 3, r);
    }
    /* iri üç parmaklı ayak izleri: iki yandan yuvaya gelir */
    [[1.25, 1], [2.3, -1], [4.0, 1], [5.05, -1]].forEach(function (iz) {
      for (var n = 0; n < 5; n++) { var q = 7 + n * 1.35, a = iz[0] + (n % 2 ? 0.07 : -0.07) + iz[1] * n * 0.025, x = Math.sin(a) * q, z = Math.cos(a) * q, y = yr(x, z) + 0.035, on = a + PI;
        kure(T, '#c9764e', x, y, z, 0.2, 0.012, 0.24, 7, 3, 0, on, 0);
        [-0.6, 0, 0.6].forEach(function (p) { kure(T, '#c9764e', x + Math.sin(on + p) * 0.34, y, z + Math.cos(on + p) * 0.34, 0.075, 0.012, 0.18, 5, 3, 0, on + p, 0); }); }
    });
    [[1.0, 7.3, '#5fd6d3'], [1.85, 8.6, '#ffb1c8'], [2.75, 7.0, '#b48cff'], [3.6, 8.0, '#ffe04a'], [4.55, 7.1, '#5fd6d3'], [5.35, 8.8, '#ffb1c8']].forEach(function (c, n) {
      var x = Math.sin(c[0]) * c[1], z = Math.cos(c[0]) * c[1], y = yr(x, z); if (B2 && x > 2.5) return; var g = new THREE.SphereGeometry(0.34, 10, 3, 0, PI * 2, PI * 0.56, PI * 0.44), P = g.attributes.position, v;
      for (v = 0; v < P.count; v++) if (P.getY(v) > -0.07) P.setY(v, P.getY(v) + (Math.round(Math.atan2(P.getZ(v), P.getX(v)) / (PI / 6)) % 2 ? 0.1 : -0.03));
      g.computeVertexNormals(); kat(T, g, c[2], mat(x, y + 0.34, z, 0, 0, n % 2 ? 0.2 : -0.15, 1));
      var g2 = g.clone(); g2.scale(-0.93, 0.93, 0.93); kat(T, g2, '#fff3d0', mat(x, y + 0.34, z, 0, 0, n % 2 ? 0.2 : -0.15, 1));
      kure(T, c[2], x + 0.45, y + 0.04, z + 0.2, 0.17, 0.035, 0.13, 7, 4, 0.2, n, 0.15);
    });
  }
  function yuvaSus() {
    var T = yeniParca(), r = DV.rasgele(77), i, j;
    function yk(q, t) { return Hy(q, Math.atan2(Math.sin(t), Math.cos(t))); }
    /* çanak */
    var rr = [0, 0.8, 1.5, 2.05, 2.6, 2.85, 3.1, 3.5, 3.9, 4.3, 4.7, 5.05, 5.4, 5.7, 6.0], nv = DV.pc ? 56 : 38, P = [], I = [];
    rr.forEach(function (q) { for (var v = 0; v < nv; v++) { var t = v / nv * PI * 2; P.push(Math.sin(t) * q, q > 5.8 ? -0.12 : yk(q, t) - 0.03, Math.cos(t) * q); } });
    for (i = 0; i < rr.length - 1; i++) for (j = 0; j < nv; j++) { var a0 = i * nv + j, a1 = i * nv + (j + 1) % nv, b0 = a0 + nv, b1 = a1 + nv; I.push(a0, b0, b1, a0, b1, a1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    kat(T, g, function (x, y, z) { var q = Math.sqrt(x * x + z * z); return q < 0.9 ? '#cf9440' : q < 1.8 ? '#dca24a' : q < 2.8 ? '#e8b255' : q < 3.6 ? '#d69a44' : q < 4.7 ? '#a8662e' : '#b8782f'; });
    var TI = yeniParca(); yuvaOr(T, yk, TI);
    /* üç bütün, renkli yumurta (uzak yanda) ve tek küçük kabuk */
    yumurtaTas(T, 1.82, 0.68, -2.65, 0.36, '#4fd6e0', '#fff3c4', 0.1, true); kardesKur(T);
    kat(T, new THREE.SphereGeometry(0.26, 10, 5, 0, PI * 2, PI * 0.55, PI * 0.45), '#fff6e0', mat(0.6, 0.44, -2.55, 0.2, 0, -0.25, 0.8));
    /* birkaç iri çiçek ve tüy: yalnız kenarda, +x (Feza'lı) yanı boş */
    function yer(t, q) { return [Math.sin(t) * q, yk(q, t), Math.cos(t) * q]; }
    [[2.72, '#ff6fa8'], [2.38, '#ff4d5e'], [3.7, '#a864f0'], [4.95, '#ff9a3c'], [1.4, '#4b8dff'], [0.35, '#ff6fa8']].forEach(function (c, k) {
      var q = yer(c[0], 4.4); q[1] += 0.42; var U = yeniParca(); cicek(U, 0, 0, 0.22, c[1], '#ffe04a', 0.25); ekle(T, U, mat(q[0], q[1] - 0.02, q[2], 0, c[0], 0, 1.9));
      for (var n = -1; n <= 1; n += 2) kure(T, '#3fb878', q[0] + Math.cos(c[0]) * n * 0.55, q[1] + 0.08, q[2] - Math.sin(c[0]) * n * 0.55, 0.22, 0.06, 0.5, DV.pc ? 10 : 8, DV.pc ? 6 : 4, 0, c[0] + n * 0.9, 0);
    });
    function tuyGeo() { var g = new THREE.SphereGeometry(1, 6, 7), P = g.attributes.position; for (var i = 0; i < P.count; i++) { var h = P.getY(i), k = h > 0 ? 1 - 0.55 * h * h : 0.75 + 0.25 * (1 + h); P.setXYZ(i, P.getX(i) * k + 0.45 * h * h, h, P.getZ(i)); } g.computeVertexNormals(); return g; }
    [[2.9, '#3fd3d0', 0.3], [2.56, '#a864f0', -0.3], [4.3, '#ff4d5e', 0.3], [1.25, '#ffe04a', 0.25]].forEach(function (c) {
      var q = yer(c[0], 4.4), boy = 0.7; q[1] += 0.3; var M0 = new THREE.Matrix4().compose(new THREE.Vector3(q[0], q[1], q[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, c[0], c[2], 'YXZ')), new THREE.Vector3(1, 1, 1));
      kat(T, tuyGeo(), c[1], new THREE.Matrix4().multiplyMatrices(M0, mat(0, boy, 0, 0, 0, 0, 0.34, boy, 0.06)));
      kat(T, tuyGeo(), '#fff3d0', new THREE.Matrix4().multiplyMatrices(M0, mat(0.01, boy * 0.95, 0.045, 0, 0, 0, 0.045, boy * 1.02, 0.03)));
      kat(T, tuyGeo(), '#fff3d0', new THREE.Matrix4().multiplyMatrices(M0, mat(0.01, boy * 0.95, -0.045, 0, 0, 0, 0.045, boy * 1.02, 0.03)));
    });
    var o = new THREE.Mesh(bitir(T), SM); o.position.set(YV.x, YV.y, YV.z); o.castShadow = DV.pc; o.receiveShadow = true; o.updateMatrixWorld(); o.matrixAutoUpdate = false; S.add(o); uzak.push({ o: o, m: YV.m, on: DV.pc ? 110 : 70 });
    var o2 = new THREE.Mesh(bitir(TI), SM); o2.position.copy(o.position); o2.receiveShadow = true; o2.updateMatrixWorld(); o2.matrixAutoUpdate = false; S.add(o2); uzak.push({ o: o2, m: YV.m, on: DV.pc ? 110 : 24 });
  }
  /* dev kütüğün içi karanlık kalmasın: hafif kendinden ışık; raf mantarları canlı turuncu */
  function kutukBoya() {
    var g = G.ickutuk, C_ = g.attributes.aRenk, E = g.attributes.aEk;
    for (var i = 0; i < E.count; i++) { E.setZ(i, Math.min(1, E.getZ(i) * 1.15 + 0.16)); if (Math.floor(E.getX(i) * 25.5 + 0.5) === 5) C_.setXYZ(i, Math.min(1, C_.getX(i) * 1.15), C_.getY(i) * 0.8, C_.getZ(i) * 0.65); }
  }
  /* uzaktakiler: sevimli, renkli otobur ve uçanlar; iri gözler, pembe yanak */
  function canliBoya() {
    function boya(g, fn) { var C_ = g.attributes.aRenk, P = g.attributes.position, c = new THREE.Color(); for (var i = 0; i < P.count; i++) { fn(c, C_.getX(i) * 2, C_.getY(i) * 2, C_.getZ(i) * 2, P.getX(i), P.getY(i), P.getZ(i)); C_.setXYZ(i, c.r / 2, c.g / 2, c.b / 2); } C_.needsUpdate = true; }
    var kr = new THREE.Color('#fff0c4'), sirt = new THREE.Color('#7ee8c8'), koyu = new THREE.Color('#44b8d0'), nk = new THREE.Color('#ffe04a');
    boya(G.sauropod, function (c, r, g, b, x, y, z) {
      var l = (r + g + b) / 3; if (l < 0.12) { c.set('#1b1420'); return; }
      c.copy(sirt).lerp(kr, yum(0.36, 0.46, l)); c.lerp(koyu, 1 - yum(0.17, 0.22, l)); if (l < 0.38 && Math.sin(x * 3.1 + 1) + Math.sin(y * 2.7) + Math.sin(z * 2.3) > 1.55) c.copy(nk);
    });
    /* göz ve yanak: en yakın köşenin eklem bilgisiyle */
    var g = G.sauropod, P = g.attributes.position, en = 0, ed = 1e9, i; for (i = 0; i < P.count; i++) { var q = Math.abs(P.getY(i) - 11.75) + Math.abs(P.getZ(i) - 7.5); if (q < ed) { ed = q; en = i; } }
    var T = yeniParca(); [-1, 1].forEach(function (x) { kure(T, '#ffffff', x * 0.36, 11.93, 7.55, 0.21, 0.24, 0.22, 10, 8); kure(T, '#1b1420', x * 0.49, 11.93, 7.67, 0.11, 0.14, 0.13, 8, 6); kure(T, '#ffffff', x * 0.585, 11.99, 7.72, 0.035); kure(T, '#ff8fa8', x * 0.40, 11.55, 7.95, 0.09, 0.09, 0.16); });
    var yeni = new THREE.BufferGeometry(), n = P.count, ek = T.p.length / 3, ix = g.index ? Array.from(g.index.array) : null;
    ['position', 'normal', 'uv', 'aRenk', 'aEk'].forEach(function (ad) {
      var A = g.attributes[ad], B = A.itemSize, f = new Float32Array((n + ek) * B), i, h; for (i = 0; i < n; i++) for (h = 0; h < B; h++) f[i * B + h] = A.getComponent(i, h);
      for (i = 0; i < ek; i++) for (h = 0; h < B; h++) f[(n + i) * B + h] = ad === 'position' ? T.p[i * 3 + h] : ad === 'normal' ? T.n[i * 3 + h] : ad === 'aRenk' ? (h < 3 ? T.c[i * 3 + h] / 2 : 1) : A.getComponent(en, h);
      yeni.setAttribute(ad, new THREE.BufferAttribute(f, B));
    });
    if (!ix) { ix = []; for (i = 0; i < n; i++) ix.push(i); } for (i = 0; i < ek; i++) ix.push(n + i); yeni.setIndex(ix); yeni.computeBoundingSphere(); G.sauropod = yeni;
  }

  /* ---------- uzaktaki uzun boyunlular ve uçanlar: iskelet yerine tepe gölgelendiricide eklem ---------- */
  var SAU, sau = [];
  var DON = 'attribute vec4 aRenk; attribute vec4 aEk; attribute vec4 aOr; varying vec4 vRk; uniform highp float uZaman;\nvoid don( inout vec3 p, inout vec3 n, vec3 o, float a, int e ){ float c = cos( a ), s = sin( a ); p -= o; if ( e == 0 ) { p.yz = vec2( c * p.y - s * p.z, s * p.y + c * p.z ); n.yz = vec2( c * n.y - s * n.z, s * n.y + c * n.z ); } else if ( e == 1 ) { p.xz = vec2( c * p.x + s * p.z, c * p.z - s * p.x ); n.xz = vec2( c * n.x + s * n.z, c * n.z - s * n.x ); } else { p.xy = vec2( c * p.x - s * p.y, s * p.x + c * p.y ); n.xy = vec2( c * n.x - s * n.y, s * n.x + c * n.y ); } p += o; }\n';
  function canliMal(ad, kod) {
    var m = new THREE.MeshStandardMaterial({ name: ad, roughness: 0.85 }); m.onBeforeCompile = function (sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DON).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vec3 dP = position; vRk = aRenk; { float tr = mod( floor( aOr.w / 2.7 + 0.5 ), 3.0 ); if ( tr > 1.5 ) vRk.rgb = vRk.gbr; else if ( tr > 0.5 ) vRk.rgb = vRk.brg; }' + kod).replace('#include <begin_vertex>', 'vec3 transformed = dP;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vRk;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vRk.rgb * 2.0;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= 0.35 + 0.65 * vRk.a * vRk.a;');
    }; return m;
  }
  function canli() {
    /* aOr: x adım fazı, y yürüme gücü, z boyun eğimi (otlama), w kişisel faz */
    var MS = canliMal('dekor_sauropod', `
	{ float bo = uv.x, ku = uv.y, bc = floor( aEk.y * 5.0 + 0.5 ), z = uZaman + aOr.w;
	if ( bc > 0.5 ) { float f = aOr.x + ( bc < 1.5 ? 0.0 : bc < 2.5 ? 3.1416 : bc < 3.5 ? 1.35 : 4.49 ); float a = sin( f ) * 0.20 * aOr.y, d = max( 0.0, cos( f ) ) * 0.55 * aOr.y; vec3 h = vec3( 0.0, 4.2, bc < 2.5 ? 2.0 : -2.4 );
		float w = smoothstep( 5.2, 3.2, dP.y ); don( dP, objectNormal, vec3( 0.0, 1.75, h.z ), d * smoothstep( 2.4, 1.3, dP.y ), 0 ); don( dP, objectNormal, h, - a * w, 0 ); }
	else { float s = sin( aOr.x * 2.0 ) * 0.05 * aOr.y; dP.y += s * ( 1.0 - ku ); }
	if ( bo > 0.0 ) { float g = bo * bo * ( 3.0 - 2.0 * bo ); don( dP, objectNormal, vec3( 0.0, 11.0, 6.4 ), smoothstep( 0.72, 0.95, bo ) * ( - aOr.z * 0.75 + 0.10 * sin( z * 0.9 ) ), 0 ); don( dP, objectNormal, vec3( 0.0, 7.6, 4.2 ), g * ( aOr.z * 0.85 + 0.035 * sin( aOr.x * 2.0 + 1.0 ) * aOr.y + 0.03 * sin( z * 0.5 ) ), 0 ); don( dP, objectNormal, vec3( 0.0, 5.0, 2.1 ), g * ( aOr.z * 0.75 ), 0 ); don( dP, objectNormal, vec3( 0.0, 5.0, 2.1 ), g * 0.22 * sin( z * 0.23 ), 1 ); }
	if ( ku > 0.0 ) { don( dP, objectNormal, vec3( 0.0, 4.4, -3.0 ), ku * ( 0.20 * sin( z * 0.55 ) + 0.16 * sin( z * 0.55 - ku * 3.0 ) ), 1 ); don( dP, objectNormal, vec3( 0.0, 4.4, -3.0 ), ku * 0.05 * sin( z * 0.8 ), 0 ); } }`);
    if (DV.goruntu && DV.goruntu.hazirla) { DV.goruntu.hazirla(MS, { deri: 0.5, kenar: 0.6, lekesiz: true, cizgi: 2, tarama: false }); }
    function kume(geo, mal, n, or_) { var a = new THREE.InstancedMesh(geo, mal, n); geo.setAttribute('aOr', new THREE.InstancedBufferAttribute(new Float32Array(or_), 4)); a.frustumCulled = false; S.add(a); return a; }
    SAU = kume(G.sauropod, MS, 3, 12);
    /* m, d: yer; yon: bakış; hiz m/s; ot: otlama; b: boy; gor: yolun hangi aralığında görünür */
    sau = [{ m: 405, d: -56, yon: 0.35, hiz: 0, ot: 1, b: 1.0, gor: [340, 470] }, { m: 418, d: 52, yon: PI * 1.12, hiz: 0.55, ot: 0, b: 1.1, gor: [340, 470] }, { m: 536, d: -66, yon: PI * 0.62, hiz: 0.45, ot: 0, b: 1.05, gor: [470, 640] }];
    if (B2) sau = [{ m: 176, d: -62, yon: 0.5, hiz: 0, ot: 1, b: 1.0, gor: [60, 205] }, { m: 690, d: 34, yon: PI * 1.1, hiz: 0.4, ot: 0, b: 1.1, gor: [560, 790] }, { m: 660, d: -36, yon: 0.4, hiz: 0, ot: 1, b: 1.0, gor: [560, 790] }];
    if (B3) sau = [{ m: 398, d: -92, yon: 0.5, hiz: 0, ot: 1, b: 1.0, gor: [300, 520] }, { m: 446, d: -108, yon: PI * 0.9, hiz: 0.45, ot: 0, b: 1.1, gor: [300, 540] }, { m: 742, d: 96, yon: -0.6, hiz: 0, ot: 1, b: 1.05, gor: [668, 800] }];
    if (DV.pc) sau.forEach(function (s) { s.gor[0] -= 100; s.gor[1] += 110; });
    sau.forEach(function (s, i) { s.x = Y.egri(s.m) + s.d; s.z = -s.m; s.f = i * 2.1; });
  }
  /* görüş hunisi: ekranda tek noktası olmayan örnek çizilmez (pay: gölgelendiricide oynayan parçalar) */
  var huni = new THREE.Frustum(), huniM = new THREE.Matrix4(), huniK = new THREE.Sphere();
  function huniTaze() { huni.setFromProjectionMatrix(huniM.multiplyMatrices(C.kamera.projectionMatrix, C.kamera.matrixWorldInverse)); }
  function gorunur(x, y, z, r) { huniK.center.set(x, y, z); huniK.radius = r + 0.14 * huniK.center.distanceTo(C.kamera.position); /* kamera bu karede daha dönecek: kenarda birden belirmesin */ return huni.intersectsSphere(huniK); }
  function canliGuncelle(dt, t, km) {
    var A = SAU.geometry.attributes.aOr, n = 0, i;
    for (i = 0; i < sau.length; i++) {
      var s = sau[i]; if (km < s.gor[0] || km > s.gor[1]) continue;
      if (s.hiz) { s.x += Math.sin(s.yon) * s.hiz * dt; s.z += Math.cos(s.yon) * s.hiz * dt; s.f += dt * s.hiz * 2.05; }
      s.dk = (s.dk === undefined ? 9 : s.dk) + dt; s.kal = yaklas(s.kal || 0, s.dk < 4 ? 1 : 0, 3, dt); var ot = s.ot * (0.55 + 0.45 * Math.sin(t * 0.16 + i)) * (1 - s.kal) - 0.12 * s.kal * Math.sin(s.dk * 4) * (s.dk < 2.4 ? 1 : 0); // dokununca başını kaldırıp sallar
       _m.compose(_p.set(s.x, Y.yukseklik(s.x, s.z) - 0.15 - 13 * s.b * (1 - yum(s.gor[0], s.gor[0] + 14, km) * (1 - yum(s.gor[1] - 14, s.gor[1], km))), s.z), _q.setFromEuler(_e.set(0, s.yon, 0)), _s.setScalar(s.b)); if (!gorunur(s.x, Y.yukseklik(s.x, s.z) + 6 * s.b, s.z, 15 * s.b)) continue; SAU.setMatrixAt(n, _m); A.setXYZW(n, s.f, s.hiz ? 1 : 0, ot, i * 2.7); n++;
    }
    SAU.count = n; SAU.visible = n > 0; if (n) { SAU.instanceMatrix.needsUpdate = true; A.needsUpdate = true; }
  }

  /* ---------- dökülen küçük taş, kabuk parçası ve toz ---------- */
  var CAK, TOZ, ck = [], tz = [], cN = 44, tN = 26, cSira = 0, tSira = 0, canliCk = false;
  function dokulKur() {
    var i; CAK = ornek(G.cakil, M, cN); CAK.frustumCulled = false; CAK.visible = false; CAK.count = cN;
    for (i = 0; i < cN; i++) ck.push({ t: 9, om: 0, b: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, da: 0 });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tN * 3), 3)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(tN * 2), 2));
    TOZ = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uB: { value: 900 }, uC: { value: new THREE.Color(1.15, 0.98, 0.74) } }),
      vertexShader: 'attribute vec2 aT; varying float vA; uniform float uB;\n#include <fog_pars_vertex>\nvoid main(){ vA = aT.y; vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition; gl_PointSize = min( uB * aT.x / -mvPosition.z, 420.0 );\n#include <fog_vertex>\n}',
      fragmentShader: 'varying float vA; uniform vec3 uC;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot( q, q ); float a = smoothstep( 1.0, 0.0, d ) * vA; if ( a < 0.004 ) discard; gl_FragColor = vec4( uC * ( 0.85 + 0.35 * ( 0.5 - gl_PointCoord.y ) ), a );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }));
    TOZ.frustumCulled = false; TOZ.visible = false; TOZ.renderOrder = 5; S.add(TOZ); for (i = 0; i < tN; i++) tz.push({ t: 9, om: 1, b: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
  }
  var R = DV.rasgele(99);
  function tasDok(x, y, z, b, vx, vy, vz, bekle) { var c = ck[cSira++ % cN]; c.t = -(bekle || 0); c.om = 2.6 + R(); c.b = b; c.x = x; c.y = y; c.z = z; c.vx = vx; c.vy = vy; c.vz = vz; c.a = R() * 6; c.da = (R() - 0.5) * 14; canliCk = true; }
  function tozDok(x, y, z, b, vx, vy, vz, bekle) { var c = tz[tSira++ % tN]; c.t = -(bekle || 0); c.om = 1.6 + R() * 0.9; c.b = b; c.x = x; c.y = y; c.z = z; c.vx = vx; c.vy = vy; c.vz = vz; canliCk = true; }
  function dokulGuncelle(dt) {
    if (!canliCk) return; var i, c, n = 0, P = TOZ.geometry.attributes.position, T = TOZ.geometry.attributes.aT;
    for (i = 0; i < cN; i++) {
      c = ck[i]; c.t += dt; if (c.t < 0 || c.t > c.om) { if (c.t < 0) n++; _m.makeScale(0, 0, 0); CAK.setMatrixAt(i, _m); continue; } n++;
      c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.da * dt; var h = Y.yukseklik(c.x, c.z) + c.b * 0.5; if (c.y < h) { c.y = h; c.vy = c.vy < -1 ? -c.vy * 0.32 : 0; c.vx *= 0.6; c.vz *= 0.6; c.da *= 0.5; }
      _m.compose(_p.set(c.x, c.y, c.z), _q.setFromEuler(_e.set(c.a, c.a * 0.7, 0)), _s.setScalar(c.b * kis((c.om - c.t) * 2.5, 0.001, 1))); CAK.setMatrixAt(i, _m);
    }
    for (i = 0; i < tN; i++) { c = tz[i]; c.t += dt; if (c.t < 0 || c.t > c.om) { if (c.t < 0) n++; T.setXY(i, 0, 0); continue; } n++; var k = c.t / c.om; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vx *= 1 - dt; c.vy *= 1 - dt; c.vz *= 1 - dt; P.setXYZ(i, c.x, c.y, c.z); T.setXY(i, c.b * (0.5 + k * 1.3), 0.5 * yum(0, 0.12, k) * (1 - yum(0.3, 1, k))); }
    CAK.instanceMatrix.needsUpdate = P.needsUpdate = T.needsUpdate = true; CAK.visible = TOZ.visible = canliCk = n > 0; TOZ.material.uniforms.uB.value = C.cizici.domElement.height * 1.1;
  }

  function kutukMat(k, don, yl, h) { var s = k.r / 0.5 * 1.12 * (k.kc || 1); return h.compose(_p.set(k.x, k.oy - k.r * (1 - yl * (k.kc || 1)), k.z), _q.setFromEuler(_e.set(don, k.ters < 0 ? PI : 0, 0)), _s.set(k.en / 7, s * yl, s)); }
  function ezil(k, x) {
    if (k.sl < 0.8) return; k.sl = 0; DV.olay('dal', { x: x, y: k.y, z: k.z });
    for (var i = 0; i < 9; i++) tasDok(x + (R() - 0.5) * 2.4, k.y, k.z + (R() - 0.5) * 0.6, 0.02 + R() * 0.045, (R() - 0.5) * 3, 1.5 + R() * 2.5, (R() - 0.5) * 3, R() * 0.1);
    for (i = 0; i < 5; i++) tozDok(x + (R() - 0.5) * 3, k.y - 0.3, k.z, 0.9 + R() * 0.8, (R() - 0.5) * 1.2, 0.5, (R() - 0.5) * 1.2, 0);
  }

  /* ---------- kovalamacayı çeşitlendiren sürprizler: sarmaşık perdesi (m190–215), kuş sürüsü (m455–515), zıplayan yavrular (m665–735) ---------- */
  var SUM = B3 ? [62, 88, 128, 152, 186, 372, 402, 436] : B2 ? [64, 86, 111, 137, 163, 189, 822, 884] : [458, 466, 474, 481, 489, 497, 505, 512];
  var perde, teller = [], halat, perdeSl = [9, 9, 9], PM = [192, 203, 213], kuslar, minikler, suru = [], kumeSl = [];
  function cesitKur() {
    var r = DV.rasgele(313), i, j, k, GK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#ff6fa8', '#a864f0', '#4b8dff'];
    function taban(m, d) { return new THREE.Vector3(Y.egri(m) + d, Y.yukseklik(Y.egri(m) + d, -m), -m); }
    function cicekBas(T, x, y, z, renk, b) { for (var a = 0; a < 5; a++) kure(T, renk, x + Math.cos(a * 1.2566) * b, y + Math.sin(a * 1.2566) * b, z, b * 0.75, b * 0.75, b * 0.35, 5, 3); kure(T, '#fff1a0', x, y, z + b * 0.35, b * 0.5, b * 0.5, b * 0.3, 5, 3); }
    /* sarmaşık teli: tepesi köke, 1 birim aşağı sarkar */
    var T = yeniParca(); kat(T, new THREE.CylinderGeometry(0.018, 0.012, 1, 3, 1, true), '#2f8a4a', mat(0, -0.5, 0, 0, 0, 0, 1));
    for (i = 0; i < 8; i++) { var yan = i % 2 ? 1 : -1; kure(T, i % 3 ? '#57c247' : '#9be04a', yan * 0.09, -0.08 - i * 0.118, (i % 3 - 1) * 0.03, 0.11, 0.042, 0.038, 5, 3, 0, 0, yan * -0.55); }
    cicekBas(T, 0, -1.0, 0, '#ff6fa8', 0.075); cicekBas(T, 0.03, -0.5, 0.05, '#ffe04a', 0.05);
    var tg = bitir(T), H = yeniParca();
    if (B1) PM.forEach(function (m, pi) {
      var yol = [], o = taban(m, 0);
      for (i = 0; i <= 16; i++) { var u = i / 16 * 2 - 1, q = taban(m, u * 8); yol.push(new THREE.Vector3(q.x, o.y + 4.9 + 1.9 * u * u + 0.12 * Math.sin(i * 2), -m)); }
      var eg = new THREE.CatmullRomCurve3(yol); kat(H, new THREE.TubeGeometry(eg, 28, 0.09, 4), '#4f9e3a');
      for (i = 0; i < 9; i++) { var v = eg.getPoint((i + 0.5) / 9); cicekBas(H, v.x, v.y + 0.04, v.z + 0.12, GK[(i + pi) % 6], 0.15 + r() * 0.06); kure(H, '#57c247', v.x + 0.35, v.y - 0.05, v.z, 0.3, 0.09, 0.14, 5, 3, 0, 0, -0.4); }
      for (i = 0; i < 15; i++) {
        var u2 = (i + 0.2 + r() * 0.6) / 15 * 2 - 1, v2 = eg.getPoint((u2 + 1) / 2), ic = Math.abs(u2), alt = ic < 0.5 ? 3.6 + r() * 0.6 : 1.7 + (1 - ic) * 2.4 + r() * 0.3;
        teller.push({ p: pi, x: v2.x, y: v2.y, z: v2.z, l: Math.max(0.6, v2.y - o.y - alt), f: r() * 6 });
      }
    });
    if (B1) { /* ince yapraklar: mürekkep çizgisi uzakta kapkara yapıyordu */
    var SR = new THREE.MeshStandardMaterial({ name: 'dekor_sarmasik', vertexColors: true, roughness: 0.9, emissive: 0x2a3a18 }); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(SR, { cizgi: 0, tarama: false });
    perde = new THREE.InstancedMesh(tg, SR, teller.length); perde.frustumCulled = false; S.add(perde);
    halat = new THREE.Mesh(bitir(H), SR); S.add(halat); }
    /* kuşlar ve minikler: kanat tepe gölgelendiricisinde çırpar */
    function kanatli(ad, hiz, guc) {
      var m = new THREE.MeshStandardMaterial({ name: ad, vertexColors: true, roughness: 0.85 });
      m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform highp float uZaman;\nattribute float aKat;').replace('#include <color_vertex>', '#include <color_vertex>\n if ( color.r - color.b > 0.03 ) vColor.rgb = color.rgb;').replace('#include <begin_vertex>', `vec3 transformed = vec3( position );
#ifdef USE_INSTANCING
	{ // kanat: uçarken çırpar (uç gecikir), konunca gövdeye katlanır (aKat 1)
		float kx = abs( position.x ) - KN, yn = sign( position.x ); if ( kx > 0.0 && position.z < 0.16 && position.y < 0.09 && position.y > -0.09 ) {
			float f = uZaman * HZ + instanceMatrix[3].x * 7.0 + instanceMatrix[3].z * 3.0, ac = ( sin( f - kx * 2.2 ) * GC + 0.12 ) * ( 1.0 - aKat );
			vec3 q = vec3( kx * cos( ac ), kx * sin( ac ) + position.y, position.z ); vec3 kp = vec3( 0.035 + position.y * 0.6, 0.03 - position.z * 0.45 - kx * 0.08, 0.04 - kx * 0.62 ); q = mix( q, kp, aKat ); transformed = vec3( yn * ( KN + q.x ), q.y, q.z ); }
	}
#endif`.replace(/KN/g, ad === 'dekor_kus' ? '0.085' : '0.06').replace(/HZ/g, hiz).replace(/GC/g, guc)); };
      m.customProgramCacheKey = function () { return ad; }; if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { cizgi: 2, tarama: false }); return m;
    }
    function kanat(T, en, x0, z0, L) { // sivrilen, üç sıra tüylü ince kanat
      [-1, 1].forEach(function (yan) {
        [['#ffffff', 0, 1, 0.012], ['#bdbdbd', -0.62, 0.94, 0.004], ['#8f8f8f', -1.05, 0.8, -0.003]].forEach(function (c) {
          for (var t = 0, tn = DV.pc ? 5 : 3; t < tn; t++) { var u = (t + 0.6) / tn; kure(T, c[0], yan * (x0 + L * u * c[2]), c[3] + 0.018 * Math.sin(u * PI), z0 + c[1] * en * (1 - u * 0.45) - u * u * en * 0.7, L * 0.75 / tn, 0.013, en * (0.78 - u * 0.36), DV.pc ? 10 : 5, DV.pc ? 6 : 2, 0, yan * (0.25 + u * 0.75), 0); }
        });
      });
    }
    sade = !DV.pc; var hs = DV.pc ? 18 : 9, hv = DV.pc ? 12 : 6, K = yeniParca(); kure(K, '#ffffff', 0, 0, 0, 0.085, 0.115, 0.19, hs, hv, 0.22); kure(K, '#fff6df', 0, -0.03, 0.055, 0.075, 0.092, 0.14, hs, hv, 0.22); kure(K, '#ffffff', 0, 0.13, 0.145, 0.1, 0.098, 0.1, hs, hv); kure(K, '#fff6df', 0, 0.1, 0.2, 0.062, 0.05, 0.05, 10, 7);
    kat(K, new THREE.ConeGeometry(0.032, 0.105, 8), '#ffb000', mat(0, 0.125, 0.285, PI / 2 + 0.12, 0, 0, 1)); kat(K, new THREE.ConeGeometry(0.022, 0.07, 7), '#e08a00', mat(0, 0.1, 0.265, PI / 2 + 0.3, 0, 0, 1));
    [-1, 1].forEach(function (x) { kure(K, '#fffdf0', x * 0.066, 0.162, 0.2, 0.034, 0.038, 0.026, 10, 7); kure(K, '#1b1420', x * 0.074, 0.162, 0.218, 0.021, 0.027, 0.016, 8, 6); kure(K, '#fffdf0', x * 0.07, 0.174, 0.233, 0.008, 0.008, 0.005, 5, 4); kat(K, new THREE.CylinderGeometry(0.009, 0.009, 0.1, 5), '#ffb000', mat(x * 0.045, -0.13, 0.03, 0, 0, 0, 1)); kure(K, '#ffb000', x * 0.045, -0.178, 0.05, 0.028, 0.01, 0.042, 7, 4); });
    [-0.18, 0, 0.18].forEach(function (a, k) { kure(K, k === 1 ? '#ffffff' : '#a8a8a8', Math.sin(a) * 0.14, -0.002 * k, -0.27, 0.036, 0.012, 0.13, 8, 5, 0.12, a, 0); }); [-0.35, 0, 0.35].forEach(function (a) { kure(K, '#d8d8d8', a * 0.05, 0.225 - Math.abs(a) * 0.03, 0.115, 0.014, 0.045, 0.02, 6, 5, -0.5, 0, -a); }); kanat(K, 0.15, 0.09, 0, 0.42);
    /* minik kuş (ikinci tür) */
    var B = yeniParca(); kure(B, '#ffffff', 0, 0, 0, 0.06, 0.085, 0.11, hs - 2, hv - 2); kure(B, '#fff6df', 0, -0.022, 0.035, 0.052, 0.068, 0.08, hs - 4, hv - 3); kure(B, '#ffffff', 0, 0.09, 0.085, 0.076, 0.074, 0.076, hs - 2, hv - 2); kat(B, new THREE.ConeGeometry(0.017, 0.11, 7), '#ffb000', mat(0, 0.082, 0.2, PI / 2, 0, 0, 1));
    [-1, 1].forEach(function (x) { kure(B, '#fffdf0', x * 0.048, 0.112, 0.13, 0.025, 0.029, 0.02, 8, 6); kure(B, '#1b1420', x * 0.053, 0.112, 0.143, 0.016, 0.021, 0.012, 7, 5); }); [-0.3, 0.3].forEach(function (a) { kure(B, '#a8a8a8', a * 0.09, 0, -0.14, 0.024, 0.01, 0.075, 7, 4, 0.2, a, 0); }); kanat(B, 0.1, 0.062, 0, 0.2);
    sade = false;
    SUM.forEach(function (m, ki) {
      var yan = ki % 2 ? 1 : -1; kumeSl.push({ m: m, sl: -1 });
      for (j = 0; j < (DV.pc ? 9 : 5); j++) { var kus = j < (DV.pc ? 5 : 3), o = taban(m + (r() - 0.5) * 3, yan * (3.6 + r() * 2.6)); suru.push({ k: ki, kus: kus, x: o.x, y: o.y + (kus ? 0.17 : 0.55 + r() * 0.5), z: o.z, yan: yan, f: r() * 6.28, h: 0.7 + r() * 0.6, renk: new THREE.Color(GK[(j + ki * 2) % 6]) }); }
    });
    function kume(g, m, list) { var a = new THREE.InstancedMesh(g, m, list.length); a.frustumCulled = false; list.forEach(function (e, i) { a.setColorAt(i, e.renk); }); a.liste = list; g.setAttribute('aKat', new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1)); S.add(a); return a; }
    kuslar = kume(bitir(K), kanatli('dekor_kus', '17.0', '0.9'), suru.filter(function (e) { return e.kus; }));
    minikler = kume(bitir(B), kanatli('dekor_minikkus', '15.0', '1.0'), suru.filter(function (e) { return !e.kus; }));
  }
  function cesitGuncelle(dt, t, km, yn) {
    var i, n, e, o = DV.durum.oyuncu, T = DV.durum.trex, gor = DV.pc ? 2 : 1;
    /* sarmaşık */
    var ac = B1 && (km > PM[0] - 130 * gor && km < PM[2] + 130 * gor); if (perde) { perde.visible = ac; halat.visible = km > PM[0] - 260 && km < PM[2] + 260; }
    if (ac) {
      for (i = 0; i < 3; i++) { perdeSl[i] += dt; if (perdeSl[i] > 1.2 && (Math.abs(o.m - PM[i]) < 1.2 || (T.hal !== 'yok' && Math.abs(T.m - PM[i]) < 1.5))) perdeSl[i] = 0; }
      for (i = 0; i < teller.length; i++) {
        e = teller[i]; var sl = perdeSl[e.p], k = Math.exp(-sl * 1.3) * Math.sin(sl * 7 + e.f * 0.3), yak = (PM[e.p] - km) * yn, gr = Math.max(0.001, uzakca(e.x, e.z, 2.2, 6) * (1 - yum(46 * gor, 60 * gor, Math.abs(yak))));
        perde.setMatrixAt(i, _m.compose(_p.set(e.x, e.y, e.z), _q.setFromEuler(_e.set(k * 0.55 + 0.04 * Math.sin(t * 1.3 + e.f), 0, 0.07 * Math.sin(t * 1.7 + e.f) + k * 0.2)), _s.set(1.25 * gr, e.l * gr, 1.25 * gr)));
      }
      perde.instanceMatrix.needsUpdate = true;
    }
    /* sürü */
    ac = km > SUM[0] - 60 * gor && km < SUM[SUM.length - 1] + 60 * gor; kuslar.visible = minikler.visible = ac;
    if (ac) {
      for (i = 0; i < kumeSl.length; i++) { var c = kumeSl[i], u = c.m - o.m; c.gel = Math.min(1, (c.gel === undefined ? 1 : c.gel) + dt * 0.9); if (c.sl < 0) { if (u < 11 || (T.hal !== 'yok' && Math.abs(c.m - T.m) < 6)) c.sl = 0; } else { c.sl += dt; if (u > 30 && c.sl > 6) { c.sl = -1; c.gel = 0; } } }
      for (var ku = 0; ku < 2; ku++) {
        var a = ku ? minikler : kuslar, varMi = false;
        var ns = 0, KA = a.geometry.attributes.aKat; for (var i = 0; i < a.liste.length; i++) {
          var e = a.liste[i], c = kumeSl[e.k], s = c.sl < 0 ? 0 : c.sl * e.h, x = e.x, y = e.y, z = e.z, b = (e.kus ? 1.35 : 1.25) * (1 - yum(44 * gor, 56 * gor, Math.abs(c.m - km))) * yum(0, 1, c.gel), yaw = Math.atan2(-e.yan, 0.8) + Math.sin(e.f) * 0.5; 
          if (s > 0) { x += e.yan * (s * 1.1 + Math.sin(s * 3 + e.f) * 0.5); y += s * 2.1 + Math.sin(s * 5 + e.f) * 0.15; z -= s * (1.6 + Math.sin(e.f)) + Math.cos(s * 3 + e.f) * 0.5; yaw = Math.atan2(e.yan, -1.4); b *= kis(4.5 - s, 0, 1); }
          else if (e.kus) y += Math.max(0, Math.sin(t * 6 + e.f)) * 0.06; else { x += Math.sin(t * 1.3 + e.f) * 0.3; y += Math.sin(t * 2.1 + e.f) * 0.15; }
          b *= uzakca(x, z, 2, 4.5); if (b < 0.01 || !gorunur(x, y, z, 1.4)) continue; varMi = true; KA.setX(ns, e.kus ? 1 - yum(0, 0.18, s) : 0); a.setColorAt(ns, e.renk); // yalnız görünen kuş çizilir
          a.setMatrixAt(ns++, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(s > 0 ? -0.35 : 0, yaw, 0, 'YXZ')), _s.setScalar(b)));
        }
        a.count = ns; if (varMi) a.instanceMatrix.needsUpdate = a.instanceColor.needsUpdate = KA.needsUpdate = true; a.visible = varMi;
      }
      _e.order = 'XYZ';
    }
  }

  /* yol kütüğü: dolgun, yuvarlak gövde; oluklu kabuk, üstüne serilmiş yosun, bir ucu genişleyen kök, uçları yaş halkalı (boy 14, yarıçap ~0.5; kutukMat ölçekler) */
  function kutukR(x) { return 1 + 0.06 * Math.sin(x * 0.8) + 0.04 * Math.sin(x * 1.9 + 1) + 0.42 * Math.pow(yum(4.4, 7.2, x), 1.5) + 0.1 * yum(6, 7, -x); }
  function kutukKabuk(x, a) { // -1 derin çatlak … 1 sırt
    var u = a * 11 + 0.9 * Math.sin(x * 0.9 + 2) + 0.5 * Math.sin(x * 2.3 + a * 2), k = Math.cos(u), bol = Math.sin(x * 1.7 + Math.floor((u + PI) / (PI * 2)) * 2.4); return k - 0.7 * yum(0.9, 1, bol); }
  function kutukYosun(x, a) { return Math.sin(a) + 0.42 * Math.sin(x * 1.15 + 0.6) + 0.3 * Math.sin(x * 2.9 + a * 3) + 0.12 * Math.sin(x * 7.1 - a * 5); }
  function kutukGeo() {
    var T = yeniParca(), nx = DV.pc ? 170 : 40, na = DV.pc ? 66 : 16, R0 = 0.5, i;
    var g = new THREE.CylinderGeometry(R0, R0, 14, na, nx, true); g.rotateZ(-PI / 2); var P = g.attributes.position;
    for (i = 0; i < P.count; i++) {
      var x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(y, z), yos = yum(1.02, 1.2, kutukYosun(x, a)), kb = kutukKabuk(x, a), kok = yum(5, 7, x);
      var q = kutukR(x) * (1 + 0.052 * (yos > 0.5 ? 0.9 : kb) + 0.05 * yos + kok * 0.13 * Math.cos(a * 5 + 1)); P.setXYZ(i, x + (Math.abs(x) > 6.99 ? 0.05 * Math.sin(a * 7) : 0), y * q, z * q);
    }
    g.computeVertexNormals(); // dikişteki iki kenar aynı normali paylaşsın
    var N = g.attributes.normal; for (i = 0; i <= nx; i++) { var i0 = i * (na + 1), i1 = i0 + na, v = new THREE.Vector3(N.getX(i0) + N.getX(i1), N.getY(i0) + N.getY(i1), N.getZ(i0) + N.getZ(i1)).normalize(); N.setXYZ(i0, v.x, v.y, v.z); N.setXYZ(i1, v.x, v.y, v.z); }
    kat(T, g, '#ffffff'); var nG = T.p.length / 3; sade = !DV.pc;
    [-1, 1].forEach(function (yan) { // kesik uçlar: kabuk halkası, açık odun, yaş halkaları, küçük çatlak
      var b = kutukR(7 * yan) * 1.02; [[0.52, '#7a3f28', -0.01], [0.46, '#f2c079', 0.012], [0.37, '#d59a58', 0.018], [0.335, '#f7d193', 0.024], [0.24, '#d59a58', 0.03], [0.205, '#f7d193', 0.036], [0.11, '#d59a58', 0.042], [0.075, '#f7d193', 0.048]].forEach(function (h) { kat(T, new THREE.CircleGeometry(h[0] * b, DV.pc ? 26 : 14), h[1], mat(yan * (7 + h[2]), 0, 0, 0, yan * PI / 2, 0, 1)); });
    });
    [[-4.2, 0.6], [-1.1, -0.75], [2.6, 0.45], [4.6, -0.5]].forEach(function (q) { // kırık dal dipleri
      var a = q[1], r = kutukR(q[0]) * 0.5; kat(T, new THREE.CylinderGeometry(0.1, 0.19, 0.36, 10), '#b26236', mat(q[0], Math.cos(a) * (r + 0.06), Math.sin(a) * (r + 0.06), a, 0, 0, 1)); kure(T, '#f2c079', q[0], Math.cos(a) * (r + 0.24), Math.sin(a) * (r + 0.24), 0.098, 0.03, 0.098, 10, 5, a, 0, 0); kure(T, '#d59a58', q[0], Math.cos(a) * (r + 0.262), Math.sin(a) * (r + 0.262), 0.05, 0.015, 0.05, 8, 4, a, 0, 0);
    });
    [[-5.7, 0.5, 0], [-5.35, 0.75, 0], [3.4, 0.55, 1], [3.75, 0.8, 1], [3.55, -0.5, 1]].forEach(function (q, i) { // küçük mantarlar (kenarda; Feza'nın bastığı orta boş)
      var r = kutukR(q[0]) * 0.5, y = Math.cos(q[1]) * r, z = Math.sin(q[1]) * r, b = i % 2 ? 0.75 : 1; kure(T, '#fff0cc', q[0], y + 0.06 * b, z, 0.05 * b, 0.1 * b, 0.05 * b, 8, 5); kure(T, q[2] ? '#a864f0' : '#ff4d5e', q[0], y + 0.16 * b, z, 0.14 * b, 0.09 * b, 0.14 * b, 12, 7); kure(T, '#fffaf0', q[0] + 0.03, y + 0.24 * b, z + 0.03, 0.035 * b, 0.02, 0.035 * b, 6, 3); kure(T, '#fffaf0', q[0] - 0.07, y + 0.21 * b, z + 0.05, 0.026 * b, 0.02, 0.026 * b, 6, 3);
    });
    [-2.7, 1.2].forEach(function (x, i) { var r = kutukR(x) * 0.5; for (var k = 0; k < 3; k++) { var X = x + k * 0.2, a = (k % 2 ? 0.55 : 0.85) * (i ? -1 : 1), y = Math.cos(a) * r + 0.05, z = Math.sin(a) * r; for (var h = 0; h < 5; h++) kure(T, k % 2 ? '#ff6fa8' : '#fff6e0', X + Math.cos(h * 1.257) * 0.055, y, z + Math.sin(h * 1.257) * 0.055, 0.04, 0.02, 0.04, 6, 3); kure(T, '#ffd21e', X, y + 0.015, z, 0.032, 0.022, 0.032, 6, 4); } });
    sade = false; var B = bitir(T), K = new Float32Array(T.p.length / 3 * 3); B.userData.govde = nG; // x, açının (cos, sin)'i; yalnız kabukta dolu
    for (i = 0; i < nG; i++) { var h2 = Math.hypot(T.p[i * 3 + 1], T.p[i * 3 + 2]) || 1; K[i * 3] = T.p[i * 3]; K[i * 3 + 1] = T.p[i * 3 + 2] / h2; K[i * 3 + 2] = T.p[i * 3 + 1] / h2; } B.setAttribute('aKb', new THREE.BufferAttribute(K, 3));
    return B;
  }
  /* Yakın düzlem kütüğü ortadan kesip içini "iki çizgi" gibi göstermesin: merceğe yakın yüzeyler kesilmez, derinliği sıkıştırılır (sıra bozulmaz) */
  var KABUK = `
	#include <color_fragment>
	if ( dot( vKb.yz, vKb.yz ) > 0.2 ) {
		float x = vKb.x, a = atan( vKb.z, vKb.y ), sy = normalize( vKb.yz ).y, u = a * 11.0 + 0.9 * sin( x * 0.9 + 2.0 ) + 0.5 * sin( x * 2.3 + a * 2.0 ) + 0.16 * sin( x * 9.0 + a * 3.0 );
		float no = floor( ( u + 3.14159 ) / 6.28318 ), k = abs( fract( u / 6.28318 + 0.5 ) - 0.5 ) * 2.0; no = mod( no + 22.0, 11.0 ); // 0 sırt, 1 çatlak
		float boy = x * 0.55 + sin( no * 2.7 ) * 3.0, par = floor( boy ), pf = fract( boy ), ton = fract( sin( no * 12.9 + par * 7.3 ) * 43.7 );
		vec3 c = mix( vec3( 0.46, 0.155, 0.055 ), vec3( 0.60, 0.225, 0.085 ), step( 0.45, ton ) ); c = mix( c, vec3( 0.70, 0.30, 0.12 ), step( 0.82, ton ) );
		c = mix( c, c * vec3( 0.66, 0.58, 0.62 ), 1.0 - smoothstep( 0.0, 0.05, 0.62 + 0.16 * sin( x * 3.1 + no ) - k ) ); // çatlağa inen gölge
		c = mix( c, vec3( 0.86, 0.43, 0.18 ), dkCizik( abs( k - 0.2 - 0.12 * sin( x * 2.0 + no * 2.0 ) ), 0.045 * smoothstep( 0.1, 0.5, sin( x * 1.3 + no * 1.9 ) ) ) ); // ışıklı çizgi
		vec3 mur = vec3( 0.075, 0.022, 0.02 ); c = mix( c, mur, dkCizik( 1.0 - k, 0.05 + 0.13 * smoothstep( -0.3, 1.0, sin( x * 1.6 + no * 2.3 ) ) ) ); // mürekkep çatlak
		c = mix( c, mur, dkCizik( abs( pf - 0.5 + 0.10 * sin( u ) ), 0.022 * smoothstep( 0.15, 0.6, k ) ) ); // enine kırık
		float ms = sy + 0.42 * sin( x * 1.15 + 0.6 ) + 0.3 * sin( x * 2.9 + a * 3.0 ) + 0.12 * sin( x * 7.1 - a * 5.0 ) + 0.05 * sin( x * 23.0 + a * 9.0 ), mf = fwidth( ms );
		vec3 yo = mix( vec3( 0.075, 0.33, 0.045 ), vec3( 0.20, 0.60, 0.05 ), smoothstep( 1.19 - mf, 1.19 + mf, ms ) ); yo = mix( yo, vec3( 0.39, 0.76, 0.075 ), smoothstep( 1.40 - mf, 1.40 + mf, ms + 0.05 * sin( x * 31.0 ) * sin( a * 27.0 ) ) );
		c = mix( c, mur, smoothstep( 1.035 - mf, 1.035 + mf, ms ) ); c = mix( c, yo, smoothstep( 1.065 - mf, 1.065 + mf, ms ) );
		diffuseColor.rgb = c;
	}
`;
  function kesilmez(m) {
    m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', KESILMEZ).replace('#include <common>', '#include <common>\nattribute vec3 aKb; varying vec3 vKb;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vKb = aKb;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKb;\nfloat dkCizik( float d, float en ) { float f = fwidth( d ) + 1e-4; return 1.0 - smoothstep( en - f, en + f, d ); }').replace('#include <color_fragment>', KABUK); };
    m.customProgramCacheKey = function () { return 'dekor_kutuk'; }; return m;
  }
  function yuz(T, gx, gy, gz, gr, ax, ay, az) {
    [-1, 1].forEach(function (x) {
      kure(T, '#ffffff', x * gx, gy, gz, gr, gr * 1.15, gr * 0.8, 8, 6); kure(T, '#1b1420', x * (gx + gr * 0.08), gy - gr * 0.05, gz + gr * 0.62, gr * 0.62, gr * 0.78, gr * 0.35, 8, 5);
      kure(T, '#ffffff', x * (gx - gr * 0.12), gy + gr * 0.32, gz + gr * 0.95, gr * 0.22, gr * 0.22, gr * 0.1, 5, 3); kure(T, '#ff7fa0', x * (ax + 0.04), ay + 0.03, az - 0.09, gr * 0.55, gr * 0.32, gr * 0.4, 6, 4);
    });
    kat(T, new THREE.TorusGeometry(ax, 0.011, 4, 10, PI * 0.8), '#5a2038', mat(0, ay + ax * 0.55, az, 0.15, 0, PI * 1.1, 1));
  }
  /* parça üretme araçları: src/b2/dunya2.js kullanır */
  DV.dekor.susEkle = susEkle; DV.dekor.salla = salla; DV.dekor.parmakVur = parmakVur; DV.dekor._bul = parmak; DV.dekor.uDok = uDok; DV.dekor.SALLA = SALLA;
  DV.dekor.arac = { yeniParca: yeniParca, kat: kat, ekle: ekle, bitir: bitir, kure: kure, torna: torna, mat: mat, yaprak: yaprak, yaprakKivrik: yaprakKivrik, cicek: cicek, otTutam: otTutam, egrelti: egrelti, susMal: susMal, mantarGeo: mantarGeo, yuvaKesit: Hy, uzakca: function (x, z, a, b) { return C ? uzakca(x, z, a, b) : 1; } };

  DV.modul('dekor', {
    kur: async function (ctx) {
      C = ctx; S = ctx.sahne; var g = await DV.model('dekor'); if (!g) { DV.hatalar.push('dekor modeli yok'); return; }
      var res = []; g.scene.traverse(function (o) { if (!o.isMesh) return; var k = o.geometry, a = k.attributes; k.setAttribute('aRenk', a.color); k.setAttribute('aEk', a._ek); k.deleteAttribute('color'); k.deleteAttribute('_ek'); if (!a.uv) k.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(a.position.count * 2), 2)); G[o.name] = k; var ud = k.userData = o.userData;
        [['position', ud.ol], ['uv', ud.uo]].forEach(function (z) { var e = k.attributes[z[0]], n = e.itemSize, f = new Float32Array(e.count * n); for (var i = 0; i < e.count; i++) for (var j = 0; j < n; j++) f[i * n + j] = e.getComponent(i, j) * z[1]; k.setAttribute(z[0], new THREE.BufferAttribute(f, n)); }); k.boundingBox = k.boundingSphere = null; k.computeBoundingSphere(); if (o.material.map) res = [o.material.map, o.material.normalMap, o.material.emissiveMap]; });
      malzemeKur(dizi(res[0].image, true, 1), dizi(res[1].image, false, DV.pc ? 1 : 2), res.pop()); res.forEach(function (r) { if (r.image.close) r.image.close(); r.dispose(); });
      var ust = Y.NEHIR.y + 0.25;
      taslar = Y.engel('tas').map(function (e, i) { var b = e.r / 1.5; return { m: e.m, x: e.x, z: e.z, r: e.r, ust: ust, y: ust, c: 0, v: 0, yer: -1, b: b, a: i * 2.3, mat: mat(e.x, ust, e.z, 0, i * 2.3, 0, b, 1, b) }; });
      kutukler = Y.engel('kutuk').map(function (e, i) { var y = e.y + e.r * 0.7, k = { m: e.m, x: e.x, z: e.z, r: e.r, en: e.en, y: y + e.r * 1.35, oy: y, yer: -1, ez: 0, sl: 9, ters: i % 2 ? -1 : 1, trM: null }; k.mat = kutukMat(k, 0, 1, new THREE.Matrix4()); return k; });
      SM = susMal('dekor_sus'); SMY = susMal('dekor_sus', null, true); var LM = kesilmez(new THREE.MeshStandardMaterial({ name: 'dekor_kutuk', vertexColors: true, roughness: 0.9, emissive: 0x1c0e06 })); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(LM, { cizgi: 1, tarama: false }); kutukler.p = pencere(kutukGeo(), kutukler, 95, true, LM); kutukler.p.o.customDepthMaterial = undefined;
      if (!DV.pc) (function (o) { var g = o.geometry; o.onBeforeShadow = function () { g.setDrawRange(0, g.userData.govde); o.tam = o.count; o.count = Math.min(o.count, o.yakin); }; o.onAfterShadow = function () { g.setDrawRange(0, Infinity); o.count = o.tam; }; })(kutukler.p.o); // tablette gölgeye yalnız gövde ve yakındakiler
      canliBoya(); kutukBoya();
      if (B1) { gecitAc(); sabit('gecit', 326, 115); tunelYer(); huzme(sabit('ickutuk', IK.m, 100)); sabit('tunel', IK.m, 100, tunelMal()); } serp(); canli(); dokulKur(); mantarKur(); susler(); sarkiKur(); if (!B3) yuvaSus(); cesitKur(); katiKur();
      ctx.cizici.domElement.addEventListener('pointerdown', function (e) { if (!(e.button > 0)) DV.dene('sus', function () { parmakVur(e.clientX, e.clientY); }); });
      DV.on('sikisti', function () {
        var e = Y.engel('gecit')[0], i, s; if (!e) return; for (i = 0; i < 26; i++) { s = i % 2 ? 1 : -1; tasDok(e.x + s * (1.2 + R()), e.y + 2.6 + R() * 2.4, e.z + (R() - 0.35) * 2.6, 0.05 + R() * R() * 0.16, -s * R() * 1.2, R() * 1.2, (R() - 0.7) * 1.6, R() * 1.5); }
        for (i = 0; i < 20; i++) { s = i % 2 ? 1 : -1; tozDok(e.x + s * (0.7 + R()), e.y + 1.0 + R() * 3.6, e.z + 1.6 + (R() - 0.5) * 2.4, 1.2 + R() * 1.4, -s * 0.3, -0.35 + R() * 0.3, -0.5 * R(), R() * 1.1); }
      });
      DV.on('trexAdim', function (v) { for (var i = 0; i < kutukler.length; i++) { var k = kutukler[i]; if (Math.abs(v.z - k.z) < 2.6 && Math.abs(v.x - k.x) < k.en + 1) ezil(k, v.x); } });
    } });
  /* kameradan SONRA çalışır (listede olmayan modül sona eklenir): çekim kesilince yeni görünen yer aynı karede dolu olur */
  DV.modul('dekor_son', {
    guncelle: function (dt, t, c) {
      if (!M || !SAU) return; c.kamera.updateMatrixWorld(); var km = -c.kamera.position.z, yn = c.kamera.matrixWorld.elements[10] > -0.25 ? 1 : -1, i, k, u; donus = Math.abs(c.kamera.matrixWorld.elements[10]) < (DV.pc ? 0.93 : 0.78);
      for (i = 0; i < pencereler.length; i++) yenile(pencereler[i], km, yn);
      for (i = 0; i < uzak.length; i++) { // menzil kenarında yerden büyür
        u = uzak[i]; k = (u.m - km) * yn; var men = u.on * (DV.pc && u.o !== ISIK ? 3.2 : 1), yk0 = 1 - yum(men * 0.84, men, Math.abs(k)); u.o.visible = k < men && k > -(DV.pc || donus ? men : u.arka || 16);
        if (u.o === ISIK) ISIK.material.uniforms.uG.value = yk0; else if (u.o.visible && Math.abs((u.bk === undefined ? 1 : u.bk) - yk0) > 0.002) { u.bk = yk0; u.o.scale.setScalar(Math.max(0.002, yk0)); u.o.updateMatrix(); u.o.matrixWorldNeedsUpdate = true; }
      }
      /* taşlar: basınca hafif çöker */
      var o = DV.durum.oyuncu, T = DV.durum.trex, dg = false;
      for (i = 0; i < taslar.length; i++) {
        k = taslar[i]; if (k.yer < 0) continue; var dx = o.x - k.x, dz = o.z - k.z, h = dx * dx + dz * dz < k.r * k.r && o.y < k.y + 0.2 ? 0.075 : 0; dx = T.x - k.x; dz = T.z - k.z; if (T.hal !== 'yok' && dx * dx + dz * dz < 5) h = 0.16;
        if (h === 0 && Math.abs(k.c) < 1e-4 && Math.abs(k.v) < 1e-4) continue; k.v += ((h - k.c) * 130 - k.v * 13) * dt; k.c += k.v * dt; k.y = k.ust - k.c; dg = true;
        taslar.p.o.setMatrixAt(k.yer, _m.compose(_p.set(k.x, k.y, k.z), _q.setFromEuler(_e.set(k.v * 0.05, k.a, k.c * 0.25)), _s.set(k.b, 1, k.b)));
      }
      if (dg) taslar.p.o.instanceMatrix.needsUpdate = true;
      /* kütükler: T. rex üstünden geçince ezilir, yaylanır, yuvarlanır gibi sallanır */
      dg = false;
      for (i = 0; i < kutukler.length; i++) {
        k = kutukler[i];
        /* önden bakışta merceğin dibine gelen kütük yuvarlak kalarak biraz incelir: Feza'yı örtmesin (asla yassılmaz) */
        var on_ = (DV.kamera && DV.kamera.on) || 0, kc = 1 - 0.4 * yum(0.2, 0.7, on_) * (1 - yum(3, 6.5, Math.abs(c.kamera.position.z - k.z)));
        if (Math.abs(kc - (k.kc || 1)) > 0.002) { k.kc = kc; if (k.sl > 4) { kutukMat(k, 0, 1 - 0.03 * k.ez, k.mat); if (k.yer >= 0) { kutukler.p.o.setMatrixAt(k.yer, k.mat); dg = true; } } }
        if (T.hal !== 'yok' && !B2) { if (k.trM !== null && (k.trM - k.m) * (T.m - k.m) < 0 && Math.abs(T.m - k.m) < 6 && k.sl > 1.2) ezil(k, T.x); k.trM = T.m; } if (k.sl > 4) continue;
        k.sl += dt; k.ez = yaklas(k.ez, 1, 16, dt); var s = Math.exp(-k.sl * 2.6); kutukMat(k, 0.13 * s * Math.sin(k.sl * 11), 1 - 0.03 * k.ez - 0.05 * s * Math.cos(k.sl * 17), k.mat); if (k.yer >= 0) { kutukler.p.o.setMatrixAt(k.yer, k.mat); dg = true; }
      }
      if (dg) kutukler.p.o.instanceMatrix.needsUpdate = true;
      if (ISIK && ISIK.visible) {
        u = ISIK.material.uniforms; u.uT.value = t; var gu = DV.goruntu && DV.goruntu.u;
        if (gu && gu.uGunesYon) { u.uYn.value.set(-gu.uGunesYon.value.x * 0.45, -1, -gu.uGunesYon.value.z * 0.45); var q = u.uC.value.copy(gu.uGunesRenk.value); q.multiplyScalar(1 / Math.max(q.r, q.g, q.b, 0.001)); }
      }
      huniTaze(); canliGuncelle(dt, t, km); mantarGuncelle(dt, t, km, yn); cesitGuncelle(dt, t, km, yn); kardesGuncelle(dt, t); dokulGuncelle(dt); canliSusGuncelle(dt); sarkiGuncelle(dt, t, km);
    }
  });
})();
