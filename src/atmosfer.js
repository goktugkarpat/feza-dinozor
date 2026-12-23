/* Gökyüzü canlılığı ve uzak manzara. Sahibi: atmosfer ajanı (SPEC3 E).
   Çizim en çok 7: bulut+duman (1) · yanardağ (1) · uzak uzunboyunlar (1) · uçan sürüngenler (1) · ışık huzmesi (1) · uçuşan tohum (1) · yuva ışığı (1).
   Hareketin çoğu gölgelendiricide; kare başına çöp yok. */
(function () {
  'use strict';
  var B2 = DV.bolum === 2, B3 = DV.bolum === 3, IKI = B2 || B3, GU = DV.goruntu.u;   // 2. bölüm: aynı şekiller, günün saatine uyan renkler (uGunTon, uBulA, uBulG); 1. bölümün gölgelendiricileri aynı kalır
  var Y, D, kis = DV.kis, kar = DV.kar, yum = DV.yum;
  var RAD = Math.PI / 180;
  var bulut, dag, sauro, ptero, huzme, tohum, isik, tS = 0, bz, uT = { value: 0 };
  var pF = new Float32Array(5), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new THREE.Vector3();
  var vO = new THREE.Vector3(), oy = null, ox = 0, oz = 0, yakin = 0;

  /* sahne hedefinin alfası mürekkep maskesidir: saydamlar ona dokunmaz */
  function maskeKoru(m, ekle) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = ekle ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m; }
  function mesh(g, m, ad, sira) { var h = new THREE.Mesh(g, m); h.name = ad; h.frustumCulled = false; if (sira !== undefined) h.renderOrder = sira; return h; }
  function dortgen(n) {
    var g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g;
  }

  /* ---------- çizgi roman bulutları + yanardağ dumanı (tek çizim) ---------- */
  var DUMAN = B3 ? 0 : 5 /* 3. bölümün koca yanardağını ve dumanını dunya3.js / patlama.js çizer */, VOL = { az: (IKI ? -34 : -21) * RAD, d: 600, taban: -70, tepe: 92, r: 150 };
  /* [yön°, yükseklik°, yarı en m, tohum, kayma °/sn] : alçak sıra ufukta, orta sıra, tek tük yüksek */
  var BULUT = [[-52, 4.5, 62, 1, 0.10], [-8, 3.8, 48, 2, 0.08], [33, 5.0, 70, 3, 0.09], [96, 4.2, 58, 4, 0.11], [170, 5.2, 66, 5, 0.09], [-128, 4.0, 52, 6, 0.10],
    [-38, 12.5, 44, 7, 0.22], [47, 15.5, 52, 8, 0.18], [128, 13.0, 40, 9, 0.24], [-96, 17.0, 56, 10, 0.20], [14, 24.0, 34, 11, 0.34], [-165, 27.0, 46, 12, 0.30], [72, 33.0, 40, 13, 0.28]];
  var bA, bB;
  function bulutKur() {
    var n = BULUT.length + DUMAN, g = dortgen(n);
    bA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); bB = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    bA.setUsage(THREE.DynamicDrawUsage); bB.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aM', bA); g.setAttribute('aB', bB);
    var m = new THREE.ShaderMaterial({ name: 'at_bulut', toneMapped: false, fog: false, side: THREE.DoubleSide, uniforms: { uUfuk: { value: new THREE.Color('#ffffff') }, uBulA: GU.uBulA, uBulG: GU.uBulG, uGece: GU.uGece },
      vertexShader: `attribute vec4 aM; attribute vec2 aB; varying vec2 vQ; varying vec2 vB;
        void main() { vB = aB; vQ = position.xy * vec2( 1.0, 0.62 );
          vec4 mv = viewMatrix * vec4( aM.xyz + vec3( cameraPosition.x, cameraPosition.y, cameraPosition.z ), 1.0 );
          mv.xy += position.xy * vec2( aM.w, aM.w * 0.62 ); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: (IKI ? '#define DV_IKI\nuniform vec3 uBulA; uniform vec3 uBulG; uniform float uGece;\n' : '') + `varying vec2 vQ; varying vec2 vB;
        float hs( float n ) { return fract( sin( n * 91.7 ) * 4375.85 ); }
        void main() {
          float t = vB.x, duman = vB.y, d = 9.0, h = 0.0; vec2 p = vQ;
          for ( int i = 0; i < 6; i ++ ) {                    // yuvarlak kabarcıklar
            float f = float( i ), x = ( f - 2.5 ) * 0.27 + ( hs( t + f ) - 0.5 ) * 0.12;
            float r = 0.17 + 0.17 * hs( t * 3.1 + f ) * ( 1.0 - abs( f - 2.5 ) * 0.22 ) + 0.07 * step( 1.5, f ) * step( f, 3.5 );
            vec2 c = vec2( x, -0.16 + r * 0.62 );
            if ( duman > 0.5 ) { float a = f * 1.047 + t; c = vec2( cos( a ), sin( a ) * 0.8 ) * 0.34; r = 0.24 + 0.06 * hs( t + f ); }
            float e = length( p - c ) - r; if ( e < d ) { d = e; h = ( p.y - c.y ) / r; }
          }
          if ( duman < 0.5 ) d = max( d, -0.22 - p.y );        // düz taban
          if ( d > 0.0 ) discard;
          vec3 ak = vec3( 1.0, 0.985, 0.95 ), ara = vec3( 0.86, 0.88, 0.99 ), mor = vec3( 0.66, 0.70, 0.93 );
          #ifdef DV_IKI
            ak = uBulA; mor = uBulG; ara = mix( uBulG, uBulA, 0.62 );
          #endif
          vec3 c = mix( ara, ak, smoothstep( -0.05, 0.12, h ) );
          c = mix( mor, c, smoothstep( -0.13, -0.085, p.y - 0.03 * sin( p.x * 13.0 + t ) ) );
          c = mix( c, ak, smoothstep( 0.58, 0.64, h ) );
          if ( duman > 0.5 ) c = mix( vec3( 0.86, 0.76, 0.90 ), vec3( 1.0, 0.95, 0.93 ), smoothstep( -0.2, 0.15, h ) );
          #ifdef DV_IKI
            if ( duman > 0.5 ) { c = mix( mor, ak, smoothstep( -0.2, 0.15, h ) ); c = mix( c, vec3( 1.0, 0.62, 0.42 ), uGece * 0.5 * smoothstep( 0.25, -0.35, p.y ) ); }
          #endif
          c = mix( c, mor * 0.9, smoothstep( -0.016, -0.006, d ) * 0.65 );   // ince kontur
          gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
        }` });
    bulut = mesh(g, m, 'at_bulut', 1); return bulut;
  }
  function bulutGuncelle(t) {
    var A = bA.array, B = bB.array, i, k;
    for (i = 0; i < BULUT.length; i++) {
      var b = BULUT[i], az = (b[0] + b[4] * t) * RAD, d = 645, e = Math.tan(b[1] * RAD);
      A[i * 4] = Math.sin(az) * d; A[i * 4 + 1] = e * d; A[i * 4 + 2] = -Math.cos(az) * d; A[i * 4 + 3] = b[2] * 1.25; B[i * 2] = b[3]; B[i * 2 + 1] = 0;
    }
    /* sevimli yanardağ: pof... pof... */
    var vx = Math.sin(VOL.az) * VOL.d, vz = -Math.cos(VOL.az) * VOL.d;
    for (k = 0; k < DUMAN; k++, i++) {
      var f = (t / 9 + k / DUMAN) % 1, buy = yum(0, 0.14, f) * (1 - yum(0.72, 1, f));
      A[i * 4] = vx + f * f * 46 + Math.sin(k * 2.4) * 7; A[i * 4 + 1] = VOL.tepe + 2 + f * 74; A[i * 4 + 2] = vz + 4;
      A[i * 4 + 3] = (9 + f * 22) * buy; B[i * 2] = k * 1.7; B[i * 2 + 1] = 1;
    }
    bA.needsUpdate = true; bB.needsUpdate = true;
  }

  /* ---------- yanardağ ---------- */
  function dagKur() {
    var pr = [], n = 9;
    for (var i = 0; i <= n; i++) { var u = i / n, y = kar(VOL.taban, VOL.tepe, u), r = kar(VOL.r, 24, Math.pow(u, 0.62)); pr.push(new THREE.Vector2(r, y)); }
    pr.push(new THREE.Vector2(20, VOL.tepe + 3), new THREE.Vector2(13, VOL.tepe - 5), new THREE.Vector2(0.5, VOL.tepe - 6));
    var g = new THREE.LatheGeometry(pr, 36);
    var m = new THREE.ShaderMaterial({ name: 'at_dag', toneMapped: false, fog: false, side: THREE.DoubleSide, uniforms: { uT: uT, uGunTon: GU.uGunTon, uSisRenk: GU.uSisRenk, uGece: GU.uGece },
      vertexShader: `varying vec3 vP; varying vec3 vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
      fragmentShader: (IKI ? '#define DV_IKI\nuniform vec3 uGunTon; uniform vec3 uSisRenk; uniform float uGece;\n' : '') + `uniform float uT; varying vec3 vP; varying vec3 vN;
        void main() {
          float a = atan( vP.x, vP.z ), isik = dot( normalize( vec2( vN.x, vN.z ) + 1e-4 ), normalize( vec2( 0.7, 0.7 ) ) );
          vec3 golge = vec3( 0.43, 0.44, 0.74 ), acik = vec3( 0.68, 0.56, 0.78 );
          vec3 c = mix( golge, acik, smoothstep( 0.0, 0.08, isik + 0.08 * sin( a * 17.0 + vP.y * 0.05 ) ) );
          c = mix( c, c * 0.88, smoothstep( 0.55, 0.62, sin( a * 23.0 + sin( vP.y * 0.04 ) * 2.0 ) ) );   // sel yarıkları
          /* tepeden süzülen turuncu pasta kreması */
          float ak = ${'74.0'} - 24.0 * pow( abs( sin( a * 3.5 + 0.6 ) ), 6.0 ) - 10.0 * pow( abs( sin( a * 6.0 ) ), 4.0 );
          float lav = smoothstep( ak - 0.8, ak + 0.8, vP.y );
          vec3 lc = mix( vec3( 1.0, 0.45, 0.25 ), vec3( 1.0, 0.70, 0.22 ), smoothstep( 0.0, 0.1, isik + 0.25 * sin( uT * 1.1 + vP.y * 0.2 ) * 0.2 ) );
          c = mix( c, lc, lav );
          c = mix( c, vec3( 0.20, 0.16, 0.34 ), ( 1.0 - smoothstep( 0.7, 1.5, abs( vP.y - ak ) ) ) * 0.6 );
          c = mix( vec3( 0.66, 0.84, 0.90 ), c, smoothstep( -20.0, 55.0, vP.y ) * 0.90 + 0.06 );        // etekler pusta
          #ifdef DV_IKI
            c = pow( c, vec3( 2.2 ) ) * mix( uGunTon, vec3( 1.0 ), lav * ( 0.4 + 0.5 * uGece ) );
            c += vec3( 1.0, 0.36, 0.12 ) * ( uGece * 0.22 * ( 1.0 - lav ) * smoothstep( ak - 38.0, ak, vP.y ) * ( 0.8 + 0.2 * sin( uT * 0.9 ) ) );   // kremanın sıcak ışığı
            c = mix( uSisRenk, c, smoothstep( -20.0, 55.0, vP.y ) * 0.90 + 0.06 );
            gl_FragColor = vec4( c, 1.0 );
            #include <colorspace_fragment>
            return;
          #endif
          gl_FragColor = vec4( pow( c, vec3( 2.2 ) ), 1.0 );          // renkler ekran değeri olarak seçildi
          #include <colorspace_fragment>
        }` });
    dag = mesh(g, m, 'at_dag', 0); return dag;
  }

  /* ---------- uzakta otlayan uzunboyunlu siluetleri (vadide) ---------- */
  var SY = [], SU = 250, gTohum = { value: 1 }, gHuzme = { value: 1 }, HUZ_SON = B3 ? 260 : 350;     // SU: uzunboyunların belirmeye başladığı uzaklık
  function sauroYakin(k) { for (var i = 0; i < SY.length; i += 2) if ((SY[i] - k.x) * (SY[i] - k.x) + (SY[i + 1] - k.z) * (SY[i + 1] - k.z) < SU * SU) return true; return false; }
  function sauroKur() {
    var s = new THREE.Shape();   // yan görünüş, +x ileri; boy yaklaşık 14 m
    s.moveTo(-11, 1.0); s.quadraticCurveTo(-7, 3.2, -4, 6.0); s.quadraticCurveTo(-1, 8.6, 2.2, 7.2); s.quadraticCurveTo(4.2, 7.6, 5.4, 10.5); s.quadraticCurveTo(6.4, 13.6, 7.6, 14.2);
    s.quadraticCurveTo(10.4, 14.6, 10.3, 13.0); s.quadraticCurveTo(9.4, 12.0, 8.2, 12.4); s.quadraticCurveTo(7.2, 9.0, 6.0, 6.2); s.quadraticCurveTo(5.4, 4.4, 4.4, 3.6);
    s.lineTo(4.2, 0); s.lineTo(2.6, 0); s.lineTo(2.2, 3.0); s.quadraticCurveTo(0, 2.4, -2.0, 3.0); s.lineTo(-2.4, 0); s.lineTo(-4.0, 0); s.lineTo(-4.4, 3.8); s.quadraticCurveTo(-7.5, 2.0, -11, 1.0);
    var sg = new THREE.ShapeGeometry(s, 6), g = new THREE.InstancedBufferGeometry(); g.index = sg.index; g.setAttribute('position', sg.getAttribute('position'));
    /* m, d, boy, yön */
    var yer = B3 ? [[404, -96, 1.3, 1], [432, -128, 1.6, -1], [466, -112, 1.0, 1], [724, 96, 1.4, -1], [764, 128, 1.7, 1]] : IKI ? [[640, -62, 1.2, 1], [664, -88, 0.8, 1], [706, 58, 1.25, -1], [742, 92, 1.5, -1], [736, -74, 1.3, 1]] : [[606, -112, 1.15, 1], [628, -134, 0.8, 1], [700, -105, 1.5, -1], [792, -60, 1.25, -1], [566, -160, 1.6, 1]], K = [], i;
    for (i = 0; i < yer.length; i++) {
      var q = yer[i], x = Y.egri(q[0]) + q[1], z = -q[0], h = DV.arazi && DV.arazi.yuk ? DV.arazi.yuk(x, z) : Y.yukseklik(x, z);
      K.push(x, h - 0.3, z, q[2] * q[3]); SY.push(x, z);
    }
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(K), 4)); g.instanceCount = yer.length;
    var u = THREE.UniformsUtils.clone(THREE.UniformsLib.fog); u.uT = uT; u.uGunTon = GU.uGunTon; u.uSisRenk = GU.uSisRenk;
    var m = new THREE.ShaderMaterial({ name: 'at_sauro', toneMapped: false, fog: true, side: THREE.DoubleSide, uniforms: u,
      vertexShader: `attribute vec4 aM; uniform float uT; varying vec2 vQ; varying float vUz;
        #include <common>
        #include <fog_pars_vertex>
        void main() {
          vec3 p = position; float boyun = smoothstep( 3.0, 10.0, p.x );      // ara ara başını indirip otlar
          float ot = smoothstep( 0.2, 0.9, sin( uT * 0.21 + aM.x ) ); float a = boyun * ot * 0.95;
          vec2 o = vec2( 3.5, 6.0 ), r = p.xy - o; p.xy = o + vec2( cos( a ) * r.x + sin( a ) * r.y, -sin( a ) * r.x + cos( a ) * r.y );
          vQ = position.xy; vUz = distance( aM.xz, cameraPosition.xz );
          float yon = sign( aM.w ); vec3 sag = vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] ); sag = normalize( vec3( sag.x, 0.0, sag.z ) );
          vec3 w = aM.xyz + sag * p.x * yon * abs( aM.w ) + vec3( 0.0, p.y * abs( aM.w ), 0.0 );
          vec4 mvPosition = viewMatrix * vec4( w, 1.0 ); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: (IKI ? '#define DV_IKI\nuniform vec3 uGunTon; uniform vec3 uSisRenk;\n' : '') + `varying vec2 vQ; varying float vUz;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          if ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) < smoothstep( 190.0, ${SU.toFixed(1)}, vUz ) ) discard;
          vec3 c = mix( vec3( 0.20, 0.42, 0.45 ), vec3( 0.14, 0.33, 0.42 ), smoothstep( 4.0, 4.5, vQ.y + sin( vQ.x * 0.8 ) * 0.4 ) );   // açık karın, koyu sırt
          c = mix( c, vec3( 0.09, 0.24, 0.36 ), step( 0.55, sin( vQ.x * 2.3 ) * sin( vQ.y * 2.9 ) ) * step( 4.8, vQ.y ) * step( vQ.x, 4.0 ) );
          c = mix( c, vec3( 0.95 ), 1.0 - smoothstep( 0.30, 0.40, length( vQ - vec2( 9.0, 13.5 ) ) ) );       // minik göz
          #ifdef DV_IKI
            c *= uGunTon * 1.35;
          #endif
          gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
          #include <fog_fragment>
          #ifdef DV_IKI
            gl_FragColor.rgb = mix( gl_FragColor.rgb, pow( uSisRenk, vec3( 0.4545 ) ), 0.10 + 0.25 * ( 1.0 - smoothstep( 0.0, 6.0, vQ.y ) ) ); return;
          #endif
          gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( 0.50, 0.74, 0.80 ), 0.22 + 0.25 * ( 1.0 - smoothstep( 0.0, 6.0, vQ.y ) ) );
        }` });
    sauro = mesh(g, m, 'at_sauro'); return sauro;
  }

  /* ---------- sevimli uçan sürüngenler ---------- */
  function boya(g, renk, kanat) {
    var c = new THREE.Color(renk), n, C, K, i; if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); n = g.attributes.position.count;
    C = new Float32Array(n * 3); K = new Float32Array(n);
    for (i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; K[i] = kanat ? Math.max(0, Math.abs(g.attributes.position.getX(i)) - 0.18) : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1)); return g;
  }
  function parca(geo, renk, x, y, z, sx, sy, sz, rx, ry, rz) {
    var g = geo.clone(); g.scale(sx, sy, sz); g.rotateX(rx || 0); g.rotateY(ry || 0); g.rotateZ(rz || 0); g.translate(x, y, z); return boya(g, renk);
  }
  /* kanat: ön kenar, kambur orta sıra, arka kenar; üst ve alt yüz ayrı (yandan da kalın görünür) */
  var KON = [[0.15, 0.04, 0.55], [0.95, 0.36, 0.66], [1.80, 0.36, 0.44], [2.75, 0.02, -0.12]], KAR = [[0.12, -0.20, -1.00], [0.95, -0.14, -0.66], [1.80, -0.08, -0.58], [2.75, 0.02, -0.16]];
  function kanatGeo(yan) {
    var P = [], i, j;
    function it(a, b, c) { var l = yan > 0 ? [a, b, c] : [a, c, b]; for (var k = 0; k < 3; k++) P.push(l[k][0] * yan, l[k][1], l[k][2]); }
    [0.13, -0.05].forEach(function (kal, yuz) {
      var orta = KON.map(function (o, i) { var a = KAR[i]; return [(o[0] + a[0]) / 2, (o[1] + a[1]) / 2 + kal * (i === 3 ? 0.1 : 1), (o[2] + a[2]) / 2]; });
      var sira = [KON, orta, KAR];
      for (j = 0; j < 2; j++) for (i = 0; i < 3; i++) {
        var p = sira[j][i], q = sira[j][i + 1], u = sira[j + 1][i], v = sira[j + 1][i + 1];
        if (yuz) { it(p, q, u); it(q, v, u); } else { it(p, u, q); it(q, u, v); }
      }
    });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  }
  function kemik(a, b, r) {     // kanadın ön kemiği
    var d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r * 0.6, r, d.length(), 5, 3, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g;
  }
  function pteroKur() {
    var kure = new THREE.SphereGeometry(1, 10, 7), goz = new THREE.SphereGeometry(1, 6, 5), koni = new THREE.ConeGeometry(1, 1, 7), L = [];
    var govde = IKI ? '#ffe2b8' : '#ffa24f', karin = '#ffedc4', zar = IKI ? '#7fd3e6' : '#ff6f8e', koyu = '#8a52b0', SAY = IKI ? 7 : 4;   // 2. bölümün sürüsü açık renk: kovalayanla karışmasın
    L.push(parca(kure, govde, 0, 0, 0, 0.40, 0.36, 0.70), parca(kure, karin, 0, -0.10, 0.10, 0.34, 0.29, 0.52), parca(kure, govde, 0, 0.24, 0.72, 0.37, 0.36, 0.37),
      parca(koni, '#ffc93c', 0, 0.16, 1.50, 0.23, 1.05, 0.20, Math.PI / 2), parca(koni, koyu, 0, 0.72, 0.30, 0.13, 1.05, 0.30, -2.0), parca(koni, govde, 0, 0, -0.90, 0.14, 0.55, 0.10, -Math.PI / 2));
    [-1, 1].forEach(function (s) {
      L.push(parca(goz, '#ffffff', s * 0.27, 0.39, 0.92, 0.13, 0.15, 0.13), parca(goz, '#1b1420', s * 0.33, 0.40, 1.01, 0.075, 0.09, 0.075), parca(goz, '#ffffff', s * 0.37, 0.45, 1.06, 0.025, 0.028, 0.025),
        parca(goz, '#ff7f93', s * 0.33, 0.15, 0.92, 0.07, 0.06, 0.08), parca(kure, koyu, s * 0.17, -0.30, -0.55, 0.10, 0.09, 0.18));
      L.push(boya(kanatGeo(s), zar, true));
      for (var i = 0; i < 3; i++) L.push(boya(kemik(new THREE.Vector3(s * KON[i][0], KON[i][1], KON[i][2]), new THREE.Vector3(s * KON[i + 1][0], KON[i + 1][1], KON[i + 1][2]), 0.13 - i * 0.032), govde, true));
    });
    L.forEach(function (p) {          // göz parçaları: kırpınca dikeyde kapanır
      p.computeBoundingBox(); var c = p.boundingBox.getCenter(new THREE.Vector3()), n = p.attributes.position.count, G = new Float32Array(n), i;
      if (c.y > 0.3 && c.z > 0.75 && Math.abs(c.x) > 0.15) for (i = 0; i < n; i++) G[i] = p.attributes.position.getY(i) - 0.39;
      p.setAttribute('aG', new THREE.BufferAttribute(G, 1));
    });
    var g = THREE.BufferGeometryUtils.mergeGeometries(L, false);
    var m = new THREE.MeshLambertMaterial({ name: 'at_ptero', vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.22;');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; attribute float aF; attribute float aG; attribute float aW;').replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\n transformed.y += aK * sin( aF - aK * 0.55 ) * 0.40 - 0.05 * sin( aF ) * step( aK, 0.001 );\n transformed.y -= aG * 0.88 * step( 0.001, position.x * aW );');
    };
    m.customProgramCacheKey = function () { return 'at_ptero'; };
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 0.6, lekesiz: true, cizgi: 1, tarama: false, sis: 0.45 });
    var F = new THREE.InstancedBufferAttribute(new Float32Array(SAY), 1); F.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aF', F);
    var W = new THREE.InstancedBufferAttribute(new Float32Array(SAY), 1); W.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aW', W);
    ptero = new THREE.InstancedMesh(g, m, SAY); ptero.name = 'at_ptero'; ptero.frustumCulled = false; ptero.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return ptero;
  }
  /* 2. bölüm: uzakta, küçük, V biçiminde süzülen iki sürü (4 + 3); hiç yaklaşmaz, yüz göstermez, mağarada yok */
  /* kuş kadrajda ya da kenarına yakın mı (kamera bir kare geriden gelir, pay bu yüzden geniş) */
  function kadraja(v) { if (!kamera) return true; pr.copy(v).project(kamera); return pr.z < 1 && Math.abs(pr.x) < 1.6 && Math.abs(pr.y) < 1.7; }
  function suruGuncelle(dt, t) {
    var m = D.oyuncu.m, F = ptero.geometry.attributes.aF, M = Y.MAGARA; sK = kis(sK + (M && m > M.m0 + 4 && m < M.m1 - 14 ? -dt : dt) / 1.2, 0, 1); ptero.visible = sK > 0.01; if (!ptero.visible) return;   // mağarada küçülerek kaybolur, çıkışta büyüyerek gelir
    var gorun = t < 4, hx = Y.egri(m + 150), hz = -(m + 170), hy = Math.max(Y.taban(m), Y.taban(m + 60), D.oyuncu.y) + 30;
    if (oy === null || Math.abs(oz - hz) > 120) { ox = hx; oy = hy; oz = hz; }
    ox = DV.yaklas(ox, hx, 0.3, dt); oy = DV.yaklas(oy, hy, 0.25, dt); oz = DV.yaklas(oz, hz, 0.5, dt);
    for (var i = 0; i < 7; i++) {
      var s = i < 4 ? 0 : 1, k = s ? i - 4 : i, yon = s ? -1 : 1, sira = (k + 1) >> 1, yan = k % 2 ? 1 : -1, a = yon * (t * 0.055 + (s ? 2.1 : 0.4)), R = s ? 62 : 82;
      var bas = Math.atan2(-Math.sin(a) * 1.5 * yon, Math.cos(a) * yon), ix = Math.sin(bas), iz = Math.cos(bas);
      var x = ox + Math.cos(a) * R * 1.5 - ix * sira * 7 + iz * yan * sira * 7.5, z = oz + Math.sin(a) * R - iz * sira * 7 - ix * yan * sira * 7.5, y = oy + (s ? 13 : 0) + Math.sin(t * 0.35 + i * 1.3) * 1.6 - sira * 0.8;
      var cirp = yum(-0.2, 0.6, Math.sin(t * 0.37 + k * 0.5 + s * 2)); pS[i] += dt * (1.4 + 3.6 * cirp); F.array[i] = cirp > 0.05 ? pS[i] : Math.sin(pS[i]) * 0.3 + 0.25;
      _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(-0.22, bas, -yon * 0.22)), _s.setScalar((1.35 - s * 0.2) * sK * sK * (3 - 2 * sK))); ptero.setMatrixAt(i, _m); gorun = gorun || kadraja(_p);
    }
    ptero.visible = gorun; if (!gorun) return;
    ptero.instanceMatrix.needsUpdate = true; F.needsUpdate = true;
  }
  var pS = new Float32Array(7), sK = 1;
  function pteroGuncelle(dt, t) {
    if (IKI) { suruGuncelle(dt, t); return; }
    var o = D.oyuncu, m = o.m, B = DV.dostlar && DV.dostlar.binek, uz = !!(B && B.ad === 'uzunboyun');
    var gorun = t < 4 || gec >= 0, hx = Y.egri(m + 70), hz = -(m + 75), hy = Y.taban(kis(m + 20, 0, 830)) + 17;
    if (oy === null || Math.abs(oz - hz) > 90) { ox = hx; oy = hy; oz = hz; }
    ox = DV.yaklas(ox, hx, 0.3, dt); oy = DV.yaklas(oy, hy, 0.3, dt); oz = DV.yaklas(oz, hz, 0.3, dt);
    yakin = DV.yaklas(yakin, uz ? 1 : 0, 0.9, dt); if (uz) vO.set(o.x, o.y, o.z);      // Feza başın üstünde: onun çevresinden geçerler
    var F = ptero.geometry.attributes.aF;
    for (var i = 0; i < 3; i++) {
      var cirp = yum(-0.3, 0.5, Math.sin(t * 0.4 + i * 1.9));           // bazen süzülür, bazen kanat çırpar
      pF[i] += dt * (1.2 + 4.0 * cirp); F.array[i] = cirp > 0.05 ? pF[i] : Math.sin(pF[i]) * 0.3 + 0.25;
      var yon = i % 2 ? -1 : 1, a = yon * (t * (0.10 + i * 0.006) + i * 1.31), R = 20 + i * 5;
      var x = ox + Math.cos(a) * R * 1.3, y = oy + Math.sin(t * 0.3 + i * 1.7) * 2 + (i % 3) * 2.6, z = oz + Math.sin(a) * R, boy = 1.9 - i * 0.12;
      var bas = Math.atan2(-Math.sin(a) * 1.3 * yon, Math.cos(a) * yon);
      var W = ptero.geometry.attributes.aW, yat = -yon * 0.26, dik = -0.30; W.array[i] = 0;
      _p.set(x, y, z);
      if (i < 2 && yakin > 0.01 && kamera) {                            // tepede iki yanda süzülerek Feza'ya eşlik eder, göz kırpar
        var yan = i ? 1 : -1, kp = kamera.position, tg = Math.tan(kamera.fov * RAD / 2);
        a0.copy(vO).applyMatrix4(kamera.matrixWorldInverse); var uzk = Math.max(14, -a0.z + 3), hw = tg * uzk * kamera.aspect;
        a1.set(yan * hw * (0.64 + 0.07 * Math.sin(t * 0.5 + i * 2)), tg * uzk * (0.12 + 0.26 * i) + Math.sin(t * 0.9 + i * 3) * 0.6, -uzk).applyMatrix4(kamera.matrixWorld);
        _p.lerp(a1, yakin * yakin * (3 - 2 * yakin));      // ağır başlar: ayrılırken fırlamaz
        a0.subVectors(kp, a1).setY(0).normalize(); a1.subVectors(vO, a1).setY(0).normalize(); a0.add(a1);   // yüzü Feza ile bize dönük
        bas += DV.aciFark(bas, Math.atan2(a0.x, a0.z)) * yakin; boy = kar(boy, Math.min(0.85, 0.062 * uzk), yakin); yat = kar(yat, yan * 0.12 * Math.sin(t * 0.7 + i), yakin); dik = kar(dik, -0.55, yakin);      // zar bize baksın
        if (yakin > 0.6 && (t + i * 1.6) % 3.2 < 0.4) W.array[i] = -yan;      // Feza tarafındaki göz
        W.needsUpdate = true;
      }
      if (yakin > 0.01 && kamera) {                                     // hiçbiri kameraya sokulmaz, kanat ekranın dörtte birini geçmez
        a0.subVectors(_p, kamera.position); var u2 = a0.length();
        if (u2 < 13) { _p.copy(kamera.position).addScaledVector(a0, 13 / Math.max(u2, 0.001)); u2 = 13; }
        boy = Math.min(boy, 0.062 * u2);
      }
      _m.compose(_p, _q.setFromEuler(_e.set(dik, bas, yat)), _s.setScalar(boy)); ptero.setMatrixAt(i, _m); gorun = gorun || kadraja(_p);
    }
    yakinGecis(dt, t); ptero.visible = gorun || gec >= 0; if (!ptero.visible) return;
    ptero.instanceMatrix.needsUpdate = true; F.needsUpdate = true;
  }

  /* ara sıra biri ekrana yaklaşıp gülen yüzünü gösterir: kamera uzayında yay çizer, yolu ve Feza'yı kapatmaz */
  var gec = -1, gecBekle = 7, gecYan = 1, kamera, a0 = new THREE.Vector3(), a1 = new THREE.Vector3(), yonV = new THREE.Vector3();
  function yol3(u, v) {      // başlangıç uzak ve yanda, orta yakın, çıkış yukarı
    var k = 1 - u; v.set(gecYan * (k * k * 15 + 2 * k * u * 4.5 - u * u * 14), k * k * 7 - 2 * k * u * 3.6 + u * u * 8, -(k * k * 34 - 2 * k * u * 4 + u * u * 22));   // ortada ~12 m: çubuğu ve yolu kapatmaz
    return v.applyMatrix4(kamera.matrixWorld);
  }
  var kac = 0, ust = 0, pr = new THREE.Vector3(), hf = new THREE.Vector3();
  /* geçen hayvan bu noktanın (Feza / T. rex yüzü) önüne biniyor mu? ekran koordinatında bakılır */
  function biniyor(x, y, z, pay, boy) {
    var kp = kamera.position, uzP = _p.distanceTo(kp), uzH = Math.hypot(x - kp.x, y - kp.y, z - kp.z); if (uzP > uzH + 1) return false;
    pr.copy(_p).project(kamera); hf.set(x, y, z).project(kamera); if (hf.z > 1) return false;
    var tg = Math.tan(kamera.fov * RAD / 2) * Math.max(uzP, 1), en = 2.5 * boy / (tg * kamera.aspect), yk = 1.0 * boy / tg, h = pay / (Math.tan(kamera.fov * RAD / 2) * Math.max(uzH, 1));
    return Math.abs(pr.x - hf.x) < en + h / kamera.aspect && Math.abs(pr.y - hf.y) < yk + h;
  }
  function yakinGecis(dt, t) {
    var F = ptero.geometry.attributes.aF, o = D.oyuncu, r = D.trex;
    var uygun = D.kontrol && D.mod !== 'sahne' && D.mod !== 'binek' && D.mod !== 'kayma' && D.mod !== 'son' && D.an !== 'yumurta' && D.an !== 'yuva' && D.an !== 'kutuk' && yakin < 0.05;
    if (gec < 0 && uygun && (gecBekle -= dt) <= 0) {
      gec = 0; kac = 0; ust = 0; gecYan = -gecYan;
      if (r.bas) { pr.copy(r.bas).project(kamera); if (pr.z < 1 && Math.abs(pr.x) < 1.1) gecYan = pr.x > 0 ? -1 : 1; }     // T. rex'in olmadığı yandan gelir
    }
    if (gec >= 0) { gec += dt / 5.5; if (!uygun) kac += dt / 0.4; if (gec >= 1 || kac >= 1) { gec = -1; gecBekle = uygun ? 36 : 12; } }
    if (gec < 0) { _m.makeScale(0, 0, 0); ptero.setMatrixAt(3, _m); return; }
    var u = gec, boy = 0.68 * yum(0, 0.18, u) * (1 - yum(0.85, 1, u)) * (1 - yum(0, 1, kac));
    yol3(u, _p); yol3(u + 0.02, a1); yonV.subVectors(a1, _p).normalize();
    a0.setFromMatrixColumn(kamera.matrixWorld, 1); _p.addScaledVector(a0, ust + kac * 3);   // gerekirse yukarı kaçar
    if (biniyor(o.x, o.y + 0.9, o.z, 0.9, boy) || (r.hal !== 'yok' && r.bas && biniyor(r.bas.x, r.bas.y, r.bas.z, 1.3, boy))) {
      ust += dt * 3; if (ust > 1.3) kac += dt / 0.6;                        // biraz yükselir; yetmezse vazgeçip gider
    } else ust = Math.max(0, ust - dt);
    a0.subVectors(kamera.position, _p).normalize();                        // ortada yüzünü bize çevirir
    yonV.lerp(a0, 0.75 * yum(0.15, 0.4, u) * (1 - yum(0.62, 0.82, u))).normalize();
    _q.setFromEuler(_e.set(-Math.asin(kis(yonV.y, -0.5, 0.5)) - 0.3, Math.atan2(yonV.x, yonV.z), gecYan * 0.18 * Math.sin(u * Math.PI)));
    F.array[3] = t * 4.2;
    _m.compose(_p, _q, _s.setScalar(boy)); ptero.setMatrixAt(3, _m);
  }

  /* ---------- ağaçların arasından ışık huzmeleri ---------- */
  function huzmeKur() {
    var g = dortgen(0), K = [], R = DV.rasgele ? DV.rasgele(71) : Math.random, m, n = 0;
    (B3 ? [[50, 196]] : IKI ? [[8, 60], [214, 290]] : [[8, 90], [100, 340], [452, 505], [665, 735]]).forEach(function (ar) {
      for (m = ar[0]; m < ar[1]; m += 15) { var yan = n % 2 ? 1 : -1, d = yan * (4.5 + R() * 6), x = Y.egri(m) + d; K.push(x, Y.yukseklik(x, -m), -m - R() * 6, 0.55 + R() * 1.0); n++; }
    });
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(K), 4)); g.instanceCount = n;
    var mt = new THREE.ShaderMaterial({ name: 'at_huzme', transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { uT: uT, uGo: gHuzme },
      vertexShader: `attribute vec4 aM; uniform float uT; uniform float uGo; varying vec2 vQ; varying float vA;
        void main() { vQ = position.xy;
          vec3 e = normalize( vec3( 0.42, 1.0, 0.15 ) ); float u = position.y * 0.5 + 0.5;
          vec3 c = aM.xyz + e * u * 13.0, sag = normalize( cross( e, c - cameraPosition ) );
          vec4 mv = viewMatrix * vec4( c + sag * position.x * aM.w * ( 1.25 - 0.55 * u ), 1.0 );
          float uz = length( aM.xyz - cameraPosition );
          vA = smoothstep( 14.0, 26.0, uz ) * ( 1.0 - smoothstep( 40.0, 60.0, uz ) ) * ( 0.65 + 0.35 * sin( uT * 0.5 + aM.x * 3.0 ) ) * uGo;
          gl_Position = vA > 0.01 ? projectionMatrix * mv : vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
      fragmentShader: `varying vec2 vQ; varying float vA;
        void main() { float x = 1.0 - vQ.x * vQ.x, y = smoothstep( -1.0, -0.45, vQ.y ) * ( 1.0 - smoothstep( 0.1, 1.0, vQ.y ) );
          float serit = 0.8 + 0.2 * step( 0.0, sin( vQ.x * 9.0 ) );
          gl_FragColor = vec4( vec3( 1.0, 0.86, 0.52 ) * ( x * x * y * serit * vA * 0.07 ), 1.0 ); }` });
    huzme = mesh(g, maskeKoru(mt, true), 'at_huzme', 901); return huzme;
  }

  /* ---------- uçuşan karahindiba tohumları (hepsi gölgelendiricide) ---------- */
  function tohumKur() {
    var n = DV.pc ? 70 : 45, P = new Float32Array(n * 3), F = new Float32Array(n), R = DV.rasgele ? DV.rasgele(5) : Math.random, i;
    for (i = 0; i < n; i++) { P[i * 3] = R(); P[i * 3 + 1] = R(); P[i * 3 + 2] = R(); F[i] = R(); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.BufferAttribute(F, 1));
    var m = new THREE.ShaderMaterial({ name: 'at_tohum', transparent: true, depthWrite: false, toneMapped: false, fog: false, uniforms: { uT: uT, uGo: gTohum, uPx: { value: 1000 }, uBulA: GU.uBulA },
      vertexShader: `attribute float aF; uniform float uT; uniform float uGo; uniform float uPx; varying float vA; varying float vD;
        void main() {
          vec3 K = vec3( 30.0, 7.0, 30.0 ), ileri = -vec3( viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2] );
          vec3 mer = cameraPosition + ileri * 13.0;
          vec3 p = position * K + vec3( uT * ( 0.35 + 0.3 * aF ), sin( uT * 0.6 + aF * 30.0 ) * 0.5 - uT * 0.06, uT * 0.12 );
          p = mod( p - mer + K * 0.5, K ) + mer - K * 0.5;
          vec4 mv = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv;
          float z = -mv.z; vD = uT * 0.7 + aF * 20.0; vA = smoothstep( 3.0, 6.0, z ) * ( 1.0 - smoothstep( 18.0, 27.0, z ) ) * uGo;
          gl_PointSize = min( ( 0.09 + 0.08 * aF ) * projectionMatrix[1][1] * uPx * 0.5 / max( z, 1.0 ), 46.0 );
        }`,
      fragmentShader: (IKI ? '#define DV_IKI\nuniform vec3 uBulA;\n' : '') + `varying float vA; varying float vD;
        void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length( p ), a = atan( p.y, p.x ) + vD * 0.4;
          float tel = ( 1.0 - smoothstep( 0.05, 0.16, abs( fract( a * 1.4324 ) - 0.5 ) * r * 1.4 ) ) * step( r, 0.82 );
          float uc = 1.0 - smoothstep( 0.10, 0.2, length( vec2( ( fract( a * 1.4324 ) - 0.5 ) * r * 0.7, r - 0.80 ) ) );
          float orta = 1.0 - smoothstep( 0.14, 0.24, r );
          float al = max( max( tel * 0.55, uc ), max( orta, ( 1.0 - r ) * 0.22 ) ) * vA;
          if ( al < 0.02 ) discard;
          gl_FragColor = vec4( mix( vec3( 1.0, 0.98, 0.9 ), vec3( 1.0, 0.82, 0.35 ), orta ), al );
          #ifdef DV_IKI
            gl_FragColor.rgb = mix( uBulA * 1.05, vec3( 1.0, 0.82, 0.45 ), orta );
          #endif
          #include <colorspace_fragment>
        }` });
    tohum = new THREE.Points(g, maskeKoru(m)); tohum.name = 'at_tohum'; tohum.frustumCulled = false; tohum.renderOrder = 955; return tohum;
  }

  /* ---------- uzunboyunun tepesinden yuva seçilsin: yumuşak altın ışık sütunu ---------- */
  function isikKur() {
    var g = dortgen(1), x = Y.egri(768), z = -768;
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array([x, Y.yukseklik(x, z), z, 4.6]), 4));
    var m = new THREE.ShaderMaterial({ name: 'at_isik', transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, uniforms: { uT: uT, uA: { value: 0 } },
      vertexShader: `attribute vec4 aM; varying vec2 vQ; void main() { vQ = vec2( position.x, position.y * 0.5 + 0.5 );
        vec3 sag = vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] );
        gl_Position = projectionMatrix * viewMatrix * vec4( aM.xyz + sag * position.x * aM.w + vec3( 0.0, vQ.y * 46.0, 0.0 ), 1.0 ); }`,
      fragmentShader: `uniform float uT; uniform float uA; varying vec2 vQ;
        void main() { float x = max( 1.0 - abs( vQ.x ), 0.0 ), y = smoothstep( 0.0, 0.05, vQ.y ) * ( 1.0 - smoothstep( 0.45, 1.0, vQ.y ) );
          vec2 g = vec2( vQ.x * 4.2, ( vQ.y - 0.55 ) * 46.0 ); float r = length( g ), nab = 0.5 + 0.5 * sin( uT * 3.0 );
          float yildiz = 1.0 - smoothstep( 0.0, 0.5, r - ( 2.6 + 1.5 * pow( abs( cos( atan( g.x, g.y ) * 2.5 ) ), 3.0 ) + 0.3 * nab ) );   // tepede altın yıldız
          float halka = 1.0 - smoothstep( 0.2, 0.7, abs( fract( vQ.y * 5.0 - uT * 0.7 ) - 0.5 ) * 4.0 );                               // yukarı süzülen halkalar
          float a = max( ( x * 0.8 + halka * x * 0.25 ) * y, yildiz ) * uA;
          vec3 c = mix( vec3( 1.0, 0.36, 0.01 ), vec3( 1.0, 0.80, 0.22 ), x * x * x );
          gl_FragColor = vec4( mix( c, vec3( 1.0, 0.62, 0.02 ), yildiz ), a );
          #include <colorspace_fragment>
        }` });
    isik = mesh(g, maskeKoru(m), 'at_isik', 902); isik.visible = false; return isik;
  }

  DV.modul('atmosfer', {
    kur: function (ctx) {
      Y = DV.yol; D = DV.durum;
      ctx.sahne.add(bulutKur(), sauroKur(), pteroKur(), huzmeKur(), tohumKur()); if (!B3) ctx.sahne.add(dagKur()); if (!IKI) ctx.sahne.add(isikKur());
      function bas() { oy = null; yakin = 0; gec = -1; gecBekle = 7; } DV.on('isinla', bas); DV.on('sifirla', bas);
    },
    /* çizimden hemen önce (goruntu.ciz): kameraya bağlı uzak manzara o karenin kamerasına oturur */
    kameraya: function (ctx) { var k = ctx.kamera.position; if (dag) { dag.position.set(k.x + Math.sin(VOL.az) * VOL.d, k.y, k.z - Math.cos(VOL.az) * VOL.d); dag.updateMatrixWorld(); } },
    guncelle: function (dt, t, ctx) {
      var kam = ctx.kamera, m = D.oyuncu.m;
      tS += dt; uT.value = tS;
      kamera = kam; bulutGuncelle(tS);
      pteroGuncelle(dt, tS);
      sauro.visible = sauroYakin(kam.position);        // uzakta noktalı saydamlıkla gelir (gölgelendirici), kadraj içinde birden açılmaz
      tohum.material.uniforms.uPx.value = ctx.tuval.height || innerHeight;
      /* kütüğün/mağaranın içinde ve bölgesi bitince birden değil, yumuşakça söner */
      var mg = B2 ? GU.uMagara.value : 0, ic = D.an === 'kutuk' || mg > 0.4, kes = !dt || D.kamera && D.kamera.kesim;
      gTohum.value = kes ? (ic ? 0 : 1) : DV.yaklas(gTohum.value, ic ? 0 : 1, 2.2, dt); tohum.visible = gTohum.value > 0.02;
      var hi = IKI ? m < HUZ_SON : !ic && D.an !== 'yuva'; gHuzme.value = kes ? (hi ? 1 : 0) : DV.yaklas(gHuzme.value, hi ? 1 : 0, 1.6, dt); huzme.visible = gHuzme.value > 0.01;
      if (B2) bulut.visible = dag.visible = mg < 0.98;
      if (!isik) return; var B = DV.dostlar && DV.dostlar.binek, hedef = B && B.ad === 'uzunboyun' ? 1 : 0, U = isik.material.uniforms.uA;
      U.value = DV.yaklas(U.value, hedef, 1.2, dt); isik.visible = U.value > 0.02;
    }
  });
})();
