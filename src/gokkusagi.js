/* Gökkuşağı: Feza'nın özel isteği, yalnız GÖKTE ve baştan beri bütün renkleriyle. Sahibi: gokkusagi ajanı (SPEC2 §5.5).
   Gerçek gök olayı: sonsuz uzakta, dünyada sabit yönde; ağaç, tepe, dinozor normal derinlikle örter. Çizim en çok 5: kuşak (1) · bulutlar (1) · dış soluk ikinci kuşak (1) · taş kurdelesi (1) · pırıltı (1).
   Deneme: DV.olay('tasAl',{x,y,z,no}) · DV.moduller.gokkusagi.durum() */
(function () {
  'use strict';
  var B3 = DV.bolum === 3, IKI = DV.bolum === 2 || B3, SON_AN = B3 ? 'zirve3' : IKI ? 'zirve' : 'yuva', GU = DV.goruntu.u;       // 2. bölüm: gün batımında altın kenarlı, gece ince ışıltılı AY GÖKKUŞAĞI
  var Y, D, kis = DV.kis, kar = DV.kar, yum = DV.yum;
  var RENK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'].map(function (h) { return new THREE.Color(h); });
  var MUREKKEP = new THREE.Color('#1b1420');
  var TH0 = -0.12;                                   // yayın uçları (rad): merkezin altına da iner, ufkun ardında kaybolur
  /* gök olayı: kamerayla birlikte taşınır (sonsuz uzak), yönü DÜNYADA sabit (vadinin ilerisi, -Z) */
  var UZAK = 600, TEPE = 12.4;                        // uzaklık · dış kenarın ufuktan yüksekliği (derece)
  var GW = 52, MERKEZ = -230;                         // kalınlık · yay merkezinin göz hizasına göre yüksekliği
  var GR = UZAK * Math.tan(TEPE * Math.PI / 180) - MERKEZ - GW / 2;
  var yuk2 = 0, YUK = { zirve: 0, dag: 46, suzulus: 14, sabah: 44, gayzer: 52, davul: 40, kor: 30 }, vE = new THREE.Vector3(), finY = null, yakK = 1, sonAd = null, arkada = false, ONYUK = UZAK * (Math.tan(16 / 57.296) - Math.tan(TEPE / 57.296)), otur = 0, sonPoz = new THREE.Vector3();     // 2. bölüm: kuşak bu anlarda biraz yükselir
  var darbe = [0, 0, 0, 0, 0, 0, 0], hedefD = [0, 0, 0, 0, 0, 0, 0];   // parıltı önce hedefe yazılır, kuşak ona 0,2 sn'de yükselir: tek karede beyazlamaz
  var ortak = { uDarbe: { value: darbe }, uPal: { value: RENK }, uMur: { value: MUREKKEP }, uSenlik: { value: 0 }, uCosku: { value: 0 } };
  var gok, ikinci, bulut, serit, tane, son = false, senlik = 0, yaw = 0, sonYaw = 0, atla = 0.6, tPar = 0;
  var v1 = new THREE.Vector3(), v3 = new THREE.Vector3(), vD = new THREE.Vector3(), vU = new THREE.Vector3();

  /* ---------- yay gölgelendiricisi ---------- */
  var YAY_TEPE = `
    attribute vec2 aP; uniform float uR; uniform float uW; uniform float uYukari;
    varying vec2 vP; varying float vY;
    void main() {
      float th = mix( 3.14159265 - ${TH0.toFixed(3)}, ${TH0.toFixed(3)}, aP.x );
      float r = uR + ( aP.y - 0.5 ) * uW;
      vec3 p = vec3( cos( th ) * r, sin( th ) * r, 0.0 );
      vP = aP; vY = p.y + ${MERKEZ.toFixed(1)} + uYukari;           // göz hizasına göre yükseklik
      gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
    }`;
  var YAY_PARCA = (IKI ? '#define DV_IKI\nuniform float uGece; uniform float uAltin; uniform vec3 uSisRenk;\n' : '') + `
    uniform float uDarbe[ 7 ]; uniform vec3 uPal[ 7 ]; uniform vec3 uMur;
    uniform float uSenlik; uniform float uCosku; uniform float uT; uniform float uAlfa; uniform float uCizgi; uniform float uTers;
    varying vec2 vP; varying float vY;
    float hs( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
    float gur( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
      return mix( mix( hs( i ), hs( i + vec2( 1, 0 ) ), f.x ), mix( hs( i + vec2( 0, 1 ) ), hs( i + vec2( 1, 1 ) ), f.x ), f.y ); }
    vec3 renk( int k ) { vec3 r = uPal[ k ]; return max( mix( vec3( dot( r, vec3( 0.2126, 0.7152, 0.0722 ) ) ), r, 1.18 ), 0.0 ); }
    void main() {
      float u = vP.x;
      float b = ( 1.0 - vP.y ) * 7.0;                  // 0 = dış kenar, 7 = iç kenar
      float px = max( fwidth( b ), 1e-4 );
      float bb = clamp( b, 0.0, 7.0 ); if ( uTers > 0.5 ) bb = 7.0 - bb;
      /* bantlar birbirine yumuşakça geçer */
      float s = clamp( bb - 0.5, 0.0, 5.999 ); int k = int( s ); float f = fract( s );
      vec3 c = mix( renk( k ), renk( k + 1 ), smoothstep( 0.30, 0.70, f + ( gur( vec2( u * 40.0, bb * 3.0 ) ) - 0.5 ) * 0.12 ) );
      float darb = 0.0;
      for ( int i = 0; i < 7; i ++ ) if ( i == int( clamp( bb, 0.0, 6.99 ) ) ) darb = uDarbe[ i ];
      float isilti = exp( - pow( ( fract( u - uT * 0.07 ) - 0.5 ) * 9.0, 2.0 ) );
      float dalga = exp( - pow( ( fract( u - uT * 0.35 ) - 0.5 ) * 8.0, 2.0 ) ) * uSenlik;
      c = mix( c, vec3( 1.15 ), clamp( isilti * 0.16 + dalga * 0.16 + darb * 0.45, 0.0, 0.7 ) );
      c *= 1.0 - 0.08 * uSenlik;
      c = max( mix( vec3( dot( c, vec3( 0.3, 0.6, 0.1 ) ) ), c, 1.0 + 0.45 * uCosku ), 0.0 );      // finalde renkler coşar
      /* ışık geçirgen gövde, tüy gibi kenar */
      float kenar = smoothstep( -0.30, 0.45, b ) * smoothstep( 7.30, 6.55, b );
      float a = kenar;
      #ifdef DV_IKI
        float gumus = exp( - pow( ( fract( u * 2.0 - uT * 0.045 ) - 0.5 ) * 5.0, 2.0 ) );
        c = mix( c, c * vec3( 0.86, 0.90, 1.0 ) + vec3( 0.05, 0.06, 0.13 ) + vec3( 0.10, 0.11, 0.14 ) * gumus, uGece );          // ay ışığı: serin, içten parlar
        float ak = uAltin * uCizgi * ( smoothstep( 1.0, 0.25, b ) + smoothstep( 6.0, 6.75, b ) );                                       // altın kenar
        c = mix( c, vec3( 1.25, 0.80, 0.26 ), ak * 0.72 );
      #endif
      /* çok ince mürekkep dokunuşu (yalnız ana kuşakta) */
      float dis = min( abs( b ), abs( b - 7.0 ) ) / px;
      float cizgi = ( 1.0 - smoothstep( 0.5, 1.5, dis ) ) * uCizgi * ( 0.35 + 0.35 * gur( vec2( u * 30.0, step( 3.5, b ) * 9.0 ) ) );
      c = mix( c, uMur, cizgi ); a = max( a, cizgi );
      /* hale */
      float disari = max( max( - b, b - 7.0 ), 0.0 );
      if ( disari > 0.0 && cizgi < 0.1 ) {
        float ha = exp( - disari * 1.3 ) * 0.34 * uCizgi;
        #ifdef DV_IKI
          ha *= 1.0 + 0.9 * uAltin + 0.6 * uGece;
        #endif
        if ( ha > a ) { c = mix( vec3( 1.0 ), renk( b < 3.5 ? 0 : 6 ), 0.3 ); a = ha;
          #ifdef DV_IKI
            c = mix( mix( c, vec3( 1.2, 0.78, 0.30 ), uAltin ), vec3( 0.72, 0.78, 1.15 ), uGece );
          #endif
        }
      }
      /* seyrek pırıltı */
      vec2 g = vec2( u * 90.0, b * 1.3 ), gi = floor( g ), gf = fract( g ) - 0.5;
      float yk = max( 0.0, sin( uT * 2.0 + hs( gi ) * 40.0 ) ) * step( 0.95, hs( gi + 3.7 ) );
      float yildiz = max( 0.0, 1.0 - ( abs( gf.x ) + abs( gf.y ) ) * 2.6 - abs( gf.x * gf.y ) * 40.0 ) * yk * kenar * step( 0.5, uCizgi );
      c = mix( c, vec3( 1.25 ), clamp( yildiz * 2.0, 0.0, 1.0 ) );
      #ifdef DV_IKI
        if ( uGece > 0.02 ) {                          // gece: ince ince, yumuşak yanıp sönen gümüş tozu
          vec2 g2 = vec2( u * 210.0, b * 2.6 ), i2 = floor( g2 ), f2 = abs( fract( g2 ) - 0.5 );
          float y2 = smoothstep( 0.2, 1.0, sin( uT * ( 0.8 + hs( i2 + 9.0 ) ) + hs( i2 ) * 40.0 ) ) * step( 0.80, hs( i2 + 1.3 ) );
          c += vec3( 0.95, 0.97, 1.1 ) * ( max( 0.0, 1.0 - ( f2.x + f2.y ) * 3.4 ) * y2 * kenar * uGece * uCizgi );
        }
      #endif
      /* etekler pusa karışır */
      float pus = 1.0 - smoothstep( 8.0, 85.0, vY );
      vec3 pr = vec3( 0.72, 0.86, 0.90 );
      #ifdef DV_IKI
        pr = mix( pr, uSisRenk * 1.15, max( uGece, uAltin ) );
      #endif
      c = mix( c, pr, pus * 0.55 );
      a *= uAlfa * smoothstep( -25.0, 40.0, vY );
      if ( a < 0.004 ) discard;
      gl_FragColor = vec4( c, a );
      #include <colorspace_fragment>
    }`;

  function yayGeo(nu) {
    var g = new THREE.BufferGeometry(), nv = 2, P = [], I = [], i, j, vs = [-0.42, 0.5, 1.42];
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) P.push(i / nu, vs[j]);
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * 3 + j, b = a + 3; I.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute('aP', new THREE.Float32BufferAttribute(P, 2));
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((nu + 1) * 3 * 3), 3));
    g.setIndex(I); return g;
  }
  function yayMalzeme(o) {
    var u = { uDarbe: ortak.uDarbe, uPal: ortak.uPal, uMur: ortak.uMur, uSenlik: ortak.uSenlik, uCosku: ortak.uCosku, uT: { value: 0 },
      uAlfa: { value: o.alfa }, uR: { value: o.R }, uW: { value: o.W }, uCizgi: { value: o.cizgi }, uYukari: { value: 0 }, uTers: { value: o.ters || 0 }, uGece: GU.uGece, uAltin: GU.uAltin, uSisRenk: GU.uSisRenk };
    return new THREE.ShaderMaterial({ name: 'gk_yay', uniforms: u, vertexShader: YAY_TEPE, fragmentShader: YAY_PARCA,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  }
  /* tepenin önünden ağır ağır geçen iki tombul bulut (tek çizim) */
  function bulutKur() {
    var g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -0.5, 0, 1, -0.5, 0, 1, 0.5, 0, -1, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array([-7.5, 11.2, 30, 0.0, 12.0, 8.6, 23, 3.7]), 4)); g.instanceCount = 2;   // yön°, yükseklik°, yarı en (m), tohum
    var m = new THREE.ShaderMaterial({ name: 'gk_bulut', uniforms: { uT: { value: 0 }, uAl: { value: 1 }, uBulA: GU.uBulA, uBulG: GU.uBulG }, transparent: true, depthWrite: false, toneMapped: false, fog: false,
      vertexShader: `attribute vec4 aB; uniform float uT; varying vec2 vQ;
        void main() { float az = radians( aB.x + 4.0 * sin( uT * 0.045 + aB.w ) ), el = radians( aB.y );
          float D = ${(UZAK - 8).toFixed(1)};
          vec3 p = vec3( sin( az ) * D, tan( el ) * D, - cos( az ) * D ) + vec3( cos( az ), 0.0, sin( az ) ) * position.x * aB.z + vec3( 0.0, position.y * aB.z, 0.0 );
          vQ = position.xy * vec2( 1.0, 1.0 );
          gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 ); }`,
      fragmentShader: (IKI ? '#define DV_IKI\nuniform vec3 uBulA; uniform vec3 uBulG;\n' : '') + `varying vec2 vQ; uniform float uAl;
        float da( vec2 p, vec2 c, float r ) { return length( p - c ) - r; }
        void main() { vec2 p = vec2( vQ.x, vQ.y * 0.62 );
          float d = min( min( da( p, vec2( -0.55, -0.06 ), 0.22 ), da( p, vec2( -0.22, 0.03 ), 0.30 ) ), min( da( p, vec2( 0.18, 0.0 ), 0.27 ), da( p, vec2( 0.55, -0.07 ), 0.20 ) ) );
          d = max( d, - p.y - 0.19 );                       // düz taban
          float a = 1.0 - smoothstep( -0.012, 0.012, d ); if ( a < 0.01 ) discard;
          vec3 c = mix( vec3( 0.66, 0.69, 0.93 ), vec3( 1.0, 0.99, 0.96 ), smoothstep( -0.11, -0.04, p.y - 0.035 * sin( p.x * 11.0 ) ) );
          #ifdef DV_IKI
            c = mix( uBulG, uBulA, smoothstep( -0.11, -0.04, p.y - 0.035 * sin( p.x * 11.0 ) ) );
          #endif
          gl_FragColor = vec4( c, a * 0.96 * uAl );
          #include <colorspace_fragment>
        }` });
    bulut = new THREE.Mesh(g, m); bulut.name = 'gk_bulut'; bulut.frustumCulled = false; bulut.renderOrder = 6; return bulut;
  }
  function mesh(g, m, ad, sira) { var h = new THREE.Mesh(g, m); h.name = ad; h.frustumCulled = false; h.renderOrder = sira; return h; }

  /* ---------- taş alınınca göğe uçan kısa ışık kurdelesi (en çok 3, tek çizim) ---------- */
  var KN = 36, KY = 3, kur = [], serPos;
  for (var i0 = 0; i0 < 3; i0++) kur.push({ on: false, no: 0, t: 0, a: new THREE.Vector3() });
  var uKur = { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }; // renk, alfa
  function seritKur() {
    var g = new THREE.BufferGeometry(), P = [], I = [];
    serPos = new THREE.BufferAttribute(new Float32Array(KY * KN * 2 * 3), 3); serPos.setUsage(THREE.DynamicDrawUsage);
    for (var s = 0; s < KY; s++) for (var i = 0; i < KN; i++) for (var j = 0; j < 2; j++) P.push(i / (KN - 1), j * 2 - 1, s);
    for (s = 0; s < KY; s++) for (i = 0; i < KN - 1; i++) { var a = (s * KN + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    g.setAttribute('position', serPos); g.setAttribute('aK', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    var m = new THREE.ShaderMaterial({ name: 'gk_serit', uniforms: { uKur: uKur, uPal: ortak.uPal, uMur: ortak.uMur, uT: { value: 0 } },
      vertexShader: `attribute vec3 aK; uniform vec4 uKur[ 3 ]; varying vec3 vK;
        void main() { vK = aK; gl_Position = uKur[ int( aK.z + 0.5 ) ].w > 0.001 ? projectionMatrix * viewMatrix * vec4( position, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
      fragmentShader: `uniform vec4 uKur[ 3 ]; uniform vec3 uMur; uniform float uT; varying vec3 vK;
        void main() {
          int s = int( vK.z + 0.5 ); vec4 K = uKur[ s ]; float t = vK.x, ay = abs( vK.y ), a = K.w;
          vec3 c = mix( K.rgb, vec3( 1.25 ), 1.0 - smoothstep( 0.12, 0.34, ay + 0.06 * sin( t * 25.0 - uT * 14.0 ) ) );
          c = mix( c, uMur, smoothstep( 0.60, 0.68, ay ) * ( 1.0 - smoothstep( 0.80, 0.86, ay ) ) * 0.85 );
          if ( ay > 0.84 ) { c = mix( K.rgb, vec3( 1.0 ), 0.4 ); a *= 0.45 * ( 1.0 - ( ay - 0.84 ) / 0.16 ); }
          if ( a < 0.01 ) discard;
          gl_FragColor = vec4( c, a );
          #include <colorspace_fragment>
        }`, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
    serit = mesh(g, m, 'gk_serit', 950); return serit;
  }

  /* ---------- kurdele pırıltıları (tek çizim, halka arabellek) ---------- */
  var TN = 160, tP, tR, tB, tV = new Float32Array(TN * 3), tO = new Float32Array(TN * 4), ti = 0, canli = 0;  // tO: kalan, ömür, yerçekimi, boy
  function taneKur() {
    var g = new THREE.BufferGeometry();
    tP = new THREE.BufferAttribute(new Float32Array(TN * 3), 3); tR = new THREE.BufferAttribute(new Float32Array(TN * 3), 3); tB = new THREE.BufferAttribute(new Float32Array(TN * 2), 2);
    tP.setUsage(THREE.DynamicDrawUsage); tR.setUsage(THREE.DynamicDrawUsage); tB.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', tP); g.setAttribute('aR', tR); g.setAttribute('aB', tB);
    var m = new THREE.ShaderMaterial({ name: 'gk_tane', uniforms: { uPx: { value: 1000 } },
      vertexShader: `attribute vec3 aR; attribute vec2 aB; uniform float uPx; varying vec3 vR;
        void main() { vR = aR; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mv;
          gl_PointSize = min( aB.x * projectionMatrix[1][1] * uPx * 0.5 / max( - mv.z, 0.5 ), 90.0 ); if ( aB.x <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
      fragmentShader: `varying vec3 vR;
        void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; vec3 c = vR; float a = 1.0;
          float d = sqrt( abs( p.x ) ) + sqrt( abs( p.y ) ); if ( d > 1.12 ) discard; c = mix( vec3( 1.2 ), vR, smoothstep( 0.35, 0.9, d ) ); a = 1.0 - smoothstep( 0.98, 1.12, d );
          gl_FragColor = vec4( c, a );
          #include <colorspace_fragment>
        }`, transparent: true, depthWrite: false, toneMapped: false, fog: false });
    tane = new THREE.Points(g, m); tane.name = 'gk_tane'; tane.frustumCulled = false; tane.renderOrder = 960; return tane;
  }
  function sac(x, y, z, vx, vy, vz, renk, boy, omur, g) {
    var i = ti; ti = (ti + 1) % TN; var c = RENK[renk % 7], P = tP.array, R = tR.array;
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; R[i * 3] = c.r; R[i * 3 + 1] = c.g; R[i * 3 + 2] = c.b;
    tV[i * 3] = vx; tV[i * 3 + 1] = vy; tV[i * 3 + 2] = vz; tO[i * 4] = omur; tO[i * 4 + 1] = omur; tO[i * 4 + 2] = g; tO[i * 4 + 3] = boy;
    tR.needsUpdate = true; canli = Math.max(canli, omur);
  }
  function rast(a) { return (Math.random() - 0.5) * 2 * a; }
  function patla(p, renk, n, hiz, boy) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, b = rast(1), h = hiz * (0.4 + Math.random()); sac(p.x, p.y, p.z, Math.cos(a) * h, b * h + hiz * 0.4, Math.sin(a) * h, renk, boy * (0.5 + Math.random()), 0.5 + Math.random() * 0.5, 3); }
  }
  function taneGuncelle(dt) {
    if (canli <= 0) return; canli -= dt;
    var P = tP.array, B = tB.array;
    for (var i = 0; i < TN; i++) {
      var k = tO[i * 4]; if (k <= 0) { B[i * 2] = 0; continue; }
      k -= dt; tO[i * 4] = k; tV[i * 3 + 1] -= tO[i * 4 + 2] * dt;
      P[i * 3] += tV[i * 3] * dt; P[i * 3 + 1] += tV[i * 3 + 1] * dt; P[i * 3 + 2] += tV[i * 3 + 2] * dt;
      var o = tO[i * 4 + 1]; B[i * 2] = k > 0 ? tO[i * 4 + 3] * Math.min(1, k / o * 2.5) * Math.min(1, (o - k) * 10 + 0.3) : 0;
    }
    tP.needsUpdate = true; tB.needsUpdate = true;
  }

  /* ---------- durum ---------- */
  function iptal() { for (var i = 0; i < 3; i++) kur[i].on = false; }
  function sifirla() { tik = 0; coskun = 0; iptal(); for (var i = 0; i < 7; i++) darbe[i] = hedefD[i] = 0; senlik = 0; son = false; canli = 0.1; tO.fill(0); atla = 0.6; }
  function isinla(e) { tik = 0; coskun = 0; iptal(); atla = 0.6; son = !!(e && e.an === SON_AN) && !B3; senlik = 0; }
  function tasAl(e) {
    var no = (e.no | 0) % 7, k = null; for (var i = 0; i < 3; i++) if (!kur[i].on) { k = kur[i]; break; }
    if (!k) k = kur[0];
    k.on = true; k.no = no; k.t = 0; k.yan = 0; k.vardi = false; k.a.set(e.x, e.y === undefined ? Y.yukseklik(e.x, e.z) + 1 : e.y, e.z);
    var o = D.oyuncu; (k.ofs || (k.ofs = new THREE.Vector3())).set(k.a.x - o.x, k.a.y - o.y, k.a.z - o.z);
    patla(k.a, no, 10, 2, 0.2);
  }
  function parla(no) { for (var i = 0; i < 7; i++) hedefD[i] = Math.max(hedefD[i], i === no ? (selB ? 0.6 : 1) : selB ? 0 : 0.3); }
  function tamam() { son = true; }
  /* finalde hep birlikte kükreme: her dokunuşta kuşak biraz daha parlar, dördüncüde şenlik */
  var tik = 0, coskun = 0, pv = new THREE.Vector3();
  function kukreTik(e) {
    var no = e && e.no !== undefined ? e.no : ++tik, i; tik = Math.max(tik, no);
    for (i = 0; i < 7; i++) hedefD[i] = Math.max(hedefD[i], no >= 4 ? 0.6 : 0.15 + 0.08 * no);
    if (no >= 4) { coskun = 1; son = true; var o = D.oyuncu; pv.set(o.x, o.y + 4.5, o.z); patla(pv, 2, 16, 3.5, 0.4); patla(pv, 4, 16, 4.5, 0.35); patla(pv, 0, 16, 5.5, 0.3); }
  }

  /* gök kuşağı üstünde bir nokta (dünya) */
  function gokNokta(u, no, out) {
    var th = kar(Math.PI - TH0, TH0, u), U = gok.material.uniforms, r = U.uR.value + (0.5 - (no + 0.5) / 7) * U.uW.value;
    return out.set(Math.cos(th) * r, Math.sin(th) * r, 0).applyQuaternion(gok.quaternion).add(gok.position);
  }
  function seritNokta(s, i, p, gen) {
    var P = serPos.array, o = (s * KN + i) * 6;
    P[o] = p.x - vU.x * gen; P[o + 1] = p.y - vU.y * gen; P[o + 2] = p.z - vU.z * gen;
    P[o + 3] = p.x + vU.x * gen; P[o + 4] = p.y + vU.y * gen; P[o + 5] = p.z + vU.z * gen;
  }
  function ekranNokta(kam, t, uzA, out) {                     // pa→pd ekran eğrisi, sonra dünyaya geri
    bez(pa, pb, pc, pd, t, out); out.z = 0.5; out.unproject(kam).sub(kam.position).normalize().multiplyScalar(kar(uzA, 16, t)); return out.add(kam.position);
  }
  function bez(a, b, c, d, t, out) {
    var s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
    return out.set(a.x * k0 + b.x * k1 + c.x * k2 + d.x * k3, a.y * k0 + b.y * k1 + c.y * k2 + d.y * k3, a.z * k0 + b.z * k1 + c.z * k2 + d.z * k3);
  }
  var pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3(), pd = new THREE.Vector3(), po = new THREE.Vector3(), pn = new THREE.Vector3();
  /* yanardağın yüzü ekranda (ndc merkez, yarıçap): kurdele yüze yaklaşan yerinde incelip biter, önünden geçmez */
  var yzV = new THREE.Vector3(), yz = { x: 0, y: 0, r: 0 };
  function yuzBul(kam) {
    var G = DV.yanardag; yz.r = 0; if (!G || !G.goz || !G.grup) return; G.goz(yzV); var u = kam.position.distanceTo(yzV); yzV.project(kam); if (yzV.z > 1) return;
    var r = 13 * (G.olcek || 1) / Math.tan(kam.fov * Math.PI / 360) / Math.max(1, u); if (!B3 && r < 0.2) return; yz.r = r * 2.2; yz.x = yzV.x; yz.y = yzV.y - r * 0.9;
  }
  function yuzPay(p, kam) { if (!yz.r) return 1; yzV.copy(p).project(kam); return yum(yz.r, yz.r * 1.25, Math.hypot((yzV.x - yz.x) * kam.aspect, yzV.y - yz.y)); }
  function kurdele(dt, kam) {
    var degisti = false; for (var j = 0; j < 3; j++) if (kur[j].on) { yuzBul(kam); break; }
    for (var s = 0; s < 3; s++) {
      var k = kur[s], U = uKur.value[s];
      if (!k.on) { if (U.w) U.w = 0; continue; }
      var onde = DV.kamera && DV.kamera.on > 0.3; k.t += onde ? dt * 1.7 : dt; degisti = true;
      var yp = 1, bas = k.t / 0.9, kuyruk = (k.t - 0.28) / 0.95;
      var vardi = bas >= 1 && !k.vardi;
      if (kuyruk >= 1) { k.on = false; U.w = 0; continue; }
      if (k.t < 0.5) { var o = D.oyuncu; k.a.set(o.x + k.ofs.x, o.y + k.ofs.y, o.z + k.ofs.z); }   // başlangıç koşan Feza ile gider, sonra göğe akar
      /* yol ekran üzerinde kurulur: kamera nereye bakarsa baksın kurdele hep kadrajda */
      pa.copy(k.a).project(kam); if (pa.z > 1) pa.set(0, -0.4, 0);
      var uzA = kis(k.a.distanceTo(kam.position), 4, 14);
      gokNokta(0.24, k.no, pd).project(kam); if (pd.z > 1) pd.set(-0.5, 0.45, 0);
      pd.set(kis(pd.x, -0.72, 0.72), kis(pd.y, 0.22, 0.56), 0);
      var yon = pd.x > pa.x ? -1 : 1;
      pb.set(kis(pa.x + yon * 0.55, -0.9, 0.9), kis(pa.y + 0.55, -0.2, 0.55), 0); pc.set(kis(pd.x + yon * 0.45, -0.9, 0.9), 0.78, 0);
      if (onde) {      // kamera önden bakarken kurdele, kovalayanın yüzünün olmadığı yandan dolanır
        var tb = D.trex && D.trex.bas; if (!k.yan) { k.yan = -1; if (tb) { v3.copy(tb).project(kam); k.yan = v3.x > 0 ? -1 : 1; } }
        pb.set(k.yan * 0.62, kis(pa.y + 0.35, -0.4, 0.2), 0); pc.set(k.yan * 0.88, 0.5, 0); pd.set(k.yan * 0.62, 0.62, 0);
      }
      var h = yum(0, 1, kis(bas, 0, 1)) * 0.6 + kis(bas, 0, 1) * 0.4, q = kis(kuyruk, 0, 1); q = q * q * (3 - 2 * q);
      for (var i = 0; i < KN; i++) {
        var f = i / (KN - 1), t = kar(q, h, f);
        ekranNokta(kam, t, uzA, po); ekranNokta(kam, t + 0.012, uzA, pn);
        vD.subVectors(pn, po); v3.subVectors(po, kam.position); var uz = v3.length(); vU.crossVectors(vD, v3).normalize();
        seritNokta(s, i, po, uz * 0.017 * (0.12 + 0.88 * Math.pow(f, 0.7)) * (1 + 0.25 * Math.sin(f * 14 - k.t * 16)) * (yp = yuzPay(po, kam)));
        if (i === KN - 1 && bas < 1 && yp > 0.3 && Math.random() < 0.5) sac(po.x, po.y, po.z, rast(0.5), rast(0.5), rast(0.5), k.no, uz * 0.014 + 0.04, 0.45, 1.5);
      }
      if (vardi) { k.vardi = true; parla(k.no); if (yp > 0.3) patla(po, k.no, 14, 3, 0.45); }
      var c = RENK[k.no]; U.set(c.r, c.g, c.b, 1);
    }
    serit.visible = degisti;
    if (degisti) serPos.needsUpdate = true;
  }

  /* 2. bölüm nehir: kamera suya baktığı için gök kadraja girmez; kuşak şelalenin serpintisinde durur (dünyada sabit: bir ayağı şelalede,
     öbürü mağara kapısının öte yanında). Kamera kesmesinde geçilir; kesme yoksa yerinden oynamadan söner ve öbür yerde belirir. */
  var selB = false, selA = 1;
  function selaleKusagi(dt, kesti) {
    var ka = DV.kamera && DV.kamera.ad, iste = D.an === 'nehir' && D.oyuncu.m > Y.NEHIR.m0 && ka !== 'kaplumbaga_bin' && ka !== 'kaplumbaga_in', N = Y.NEHIR, u = gok.material.uniforms, u2 = ikinci.material.uniforms;
    if (iste !== selB) { selA = kesti ? 0 : Math.max(0, selA - dt / 0.5); if (selA <= 0) { selB = iste; if (kesti) selA = 1; } } else selA = Math.min(1, selA + dt / 0.8);
    u.uAlfa.value *= selA; u2.uAlfa.value *= selA; bulut.visible = !selB; u2.uYukari.value = 0;
    if (!selB) return;
    var T = N.selale, R = GR + GW / 2, k = 14.6 / R, x = Y.egri(T.m) + T.d - 14;
    gok.position.set(x, N.y - 4, -(T.m - 3.5)); gok.scale.setScalar(k); gok.rotation.y = 0; u.uYukari.value = -4 / k - MERKEZ;
    ikinci.position.copy(gok.position); ikinci.scale.setScalar(k); ikinci.rotation.y = 0; u2.uYukari.value = u.uYukari.value;
  }

  /* Kamera dönüp kuşak öbür yana geçince tek karede belirmesin: yeni yerinde 0,8 sn'de açılır. Ay ve güneşin halesi (goruntu.js) önce 0,4 sn söner, sonra geçer. Yalnız görüntü kesilince ani geçilir. */
  var rA = 1, oncYaw = null, gA = 1, gY = null;
  function yumusakGecis(dt, kesti) {
    var G = DV.goruntu, ani = kesti || atla > 0 || dt === 0;
    if (oncYaw !== null && Math.abs(DV.aciFark(oncYaw, yaw)) > 0.12 && !ani) rA = 0; oncYaw = yaw;
    rA = ani || selB ? 1 : Math.min(1, rA + dt / 0.8);                 // şelaledeki kuşak yerinden oynamaz, kendi sönmesi var (selaleKusagi)
    if (B3) { G.gokYaw = 0; G.gokA = 1; return rA; }                // 3. bölümde güneş dünyada sabit: hep yanardağın solunda
    if (gY === null || ani) { gY = yaw; gA = 1; }
    else if (Math.abs(DV.aciFark(gY, yaw)) > 0.12) { gA = Math.max(0, gA - dt / 0.4); if (gA <= 0) gY += kis(DV.aciFark(gY, yaw), -2.4 * dt, 2.4 * dt); }   // ay ve hale görünmezken yön döner: uzak dağların pembesi de yumuşak geçer
    else { gY = yaw; gA = Math.min(1, gA + dt / 0.8); }
    G.gokYaw = gY * 57.296; G.gokA = gA; return rA;
  }

  DV.modul('gokkusagi', {
    kur: function (ctx) {
      Y = DV.yol; D = DV.durum;
      var G = yayGeo(160);
      gok = mesh(G, yayMalzeme({ alfa: 0.80, R: GR, W: GW, cizgi: 1 }), 'gk_gok', 5);
      ikinci = mesh(G, yayMalzeme({ alfa: 0.22, R: GR + GW * 1.3, W: GW * 0.7, cizgi: 0, ters: 1 }), 'gk_ikinci', 3);
      ikinci.material.uniforms.uT = gok.material.uniforms.uT; ikinci.material.uniforms.uYukari = gok.material.uniforms.uYukari;
      ctx.sahne.add(ikinci, gok, bulutKur(), seritKur(), taneKur());
      DV.on('tasAl', tasAl); DV.on('kukreTik', kukreTik);
      if (IKI) DV.on('ayGokkusagi', function () { coskun = 1; for (var i = 0; i < 7; i++) hedefD[i] = 1; });   // ay gökkuşağı anı: bir kez parlayıp coşar
      DV.on('sifirla', sifirla); DV.on('yeniden', sifirla); DV.on('isinla', isinla);
      DV.on('bitti', tamam); DV.on('yildiz', tamam);
      DV.on('an', function (e) { if (e.id === SON_AN && !B3) tamam(); });
      if (B3) DV.on('patlama', function (e) { if (e.faz === 'zirve') { tamam(); coskun = 1; for (var i = 0; i < 7; i++) hedefD[i] = 1; } else if (e.faz === 'yagmur' || e.faz === 'bitti') { tamam(); coskun = Math.max(coskun, 0.8); } });   // 3. bölüm: patlamayla birlikte parlar, sonra hep şenlikli kalır
    },
    durum: function () { return { darbe: darbe.slice(), yaw: yaw, son: son }; },
    /* sahnede kamera kesince (kamera bizden sonra güncellenir) çizimden hemen önce yerine otursun: bir kare bile yanlış yerde görünmesin */
    kesmeBak: function (ctx) {
      if (!gok || !DV.hazir) return false;
      ctx.kamera.getWorldDirection(vD); var kf = Math.abs(DV.aciFark(sonYaw, Math.atan2(vD.x, -vD.z))), ku = sonPoz.distanceTo(ctx.kamera.position);
      if (!(kf > 0.3 || ku > 1.2) || !(D.kamera && D.kamera.kesim || !D.kontrol && D.an === SON_AN)) return false;
      this.guncelle(0, 0, ctx); return true;
    },
    guncelle: function (dt, t, ctx) {
      var kam = ctx.kamera, i;
      tPar += dt;
      for (i = 0; i < 7; i++) { hedefD[i] = Math.max(0, hedefD[i] - dt * 0.8); darbe[i] = Math.min(hedefD[i], darbe[i] + dt * 5); }
      coskun = Math.max(0, coskun - dt * 0.18);
      senlik = DV.yaklas(senlik, son ? 1 : 0, 1.5, dt); ortak.uSenlik.value = senlik; ortak.uCosku.value = coskun;
      gok.material.uniforms.uAlfa.value = 0.80 + 0.2 * coskun; if (IKI) gok.material.uniforms.uAlfa.value += 0.12 * GU.uGece.value * (1 - coskun); ikinci.material.uniforms.uAlfa.value = 0.22 + 0.4 * coskun;
      /* dünyada sabit: kadrajın ortasına düşsün diye kameranın genel yönünü yalnız çok yavaş izler (viraj alınca yerinde kalır).
         Yuvadaki sinema çekimlerinde, kesme anında, yeni çekimin ufkuna alınır */
      kam.getWorldDirection(vD);
      var yh = Math.atan2(vD.x, -vD.z), ileri = kis(yh, -0.55, 0.55), fin = D.an === SON_AN && !D.kontrol;
      if (IKI || fin) {   /* her yana bakışta gökte: kamera geriye dönünce (kovalayan önden görünürken) kuşak da o yanda. Yalnız kadraj dışındayken yer değiştirir */
        if (vD.z > 0) ileri = Math.PI + kis(DV.aciFark(Math.PI, yh), -0.55, 0.55);
        else if (D.an === 'dag') ileri = kis(yh - 0.12, -0.7, 0.5);     // dağ yolunda sağ yan kayalık: kuşak ve ay sol yandaki açık gökte dursun
        if (fin) ileri = yh;
        var uc = fin && D.oyuncu.y - Y.yukseklik(D.oyuncu.x, D.oyuncu.z) > 4;      // anneyle uçuş: kamera sürekli döner, kuşak ve ay yumuşakça izler
        var fk = Math.abs(DV.aciFark(yaw, yh)), kes = Math.abs(DV.aciFark(sonYaw, yh)) > 0.3 || (fin && sonPoz.distanceTo(kam.position) > 1.2); if (fin && DV.kamera && DV.kamera.ad !== sonAd) otur = 1.2; sonAd = DV.kamera && DV.kamera.ad;
        if (atla > 0) { atla -= dt; yaw = ileri; } else if (fk > 1.12 || (kes && (fin || fk > 0.75))) { yaw = ileri; otur = 1.2; }
        else if (fin && !uc) {   // sahne çekimi: kesmeden sonra bir saniye içinde yerleşir, sonra yerinde durur; çekim çok dönerse kadrajdan çıkmayacak kadar izler
          if (kes) otur = 1.2; otur -= dt; var sp = DV.aciFark(yaw, yh), tas = otur > 0 ? sp : sp - kis(sp, -0.26, 0.26); yaw += tas * (1 - Math.exp(-(otur > 0 ? 6 : 2.5) * dt));
        } else { var hz = uc ? 1.4 : D.an === 'dag' ? 0.2 : 0.09; yaw += kis(DV.aciFark(yaw, ileri) * (1 - Math.exp(-(uc ? 2.4 : 0.7) * dt)), -hz * dt, hz * dt); }
      } else if (atla > 0) { atla -= dt; if (vD.z < -0.3) { yaw = ileri; arkada = false; } }           // bölüm atlamada kamera yerine oturana dek
      else if (Math.abs(DV.aciFark(yaw, yh)) > 1.12) { yaw = vD.z > 0 ? Math.PI + kis(DV.aciFark(Math.PI, yh), -0.55, 0.55) : ileri; arkada = vD.z > 0; yuk2 = arkada && D.an === 'kacis2' ? ONYUK : 0; }   // kamera geriye dönünce (T. rex önden) kuşak, kadraj dışındayken o yana geçer
      else if (vD.z > 0) yaw += kis(DV.aciFark(yaw, Math.PI + kis(DV.aciFark(Math.PI, yh), -0.55, 0.55)) * (1 - Math.exp(-0.5 * dt)), -0.09 * dt, 0.09 * dt);
      else if (vD.z < -0.3) yaw += kis(DV.aciFark(yaw, ileri) * (1 - Math.exp(-0.5 * dt)), -0.09 * dt, 0.09 * dt);
      var kesti = Math.abs(DV.aciFark(sonYaw, yh)) > 0.3 || sonPoz.distanceTo(kam.position) > 1.2 || atla > 0; sonYaw = yh; sonPoz.copy(kam.position);
      var c = Math.cos(yaw), sn = Math.sin(yaw), yukari = 0;
      { 
        /* sahne çekimlerinde kuşağın tepesi ve ay, çekimin gördüğü gök payına sığar; çekim boyunca yerinde kalır */
        var G = DV.goruntu;
        if (fin && (finY === null || kes || uc || otur > 0)) { var gk = Math.asin(kis(vD.y, -1, 1)) * 57.296 + kam.fov / 2, yr = Math.atan(Math.tan(kam.fov / 114.59) * kam.aspect) * 57.296;
          finY = kis(UZAK * (Math.tan(kis(uc ? gk - 4.5 : gk * (IKI ? 0.82 : 0.9), uc ? -14 : 6, 24) / 57.296) - Math.tan(TEPE / 57.296)), uc ? -300 : -70, 150); G.gokK = kis(yr / 32, 0.5, 1); var ge = kis(gk - 5.2, 5, 26) - 12; if (!kes && (uc || otur > 0)) G.gokEl = DV.yaklas(G.gokEl, ge, uc ? 1.2 : 6, dt); else { G.gokEl = ge; yuk2 = finY; } }
        if (!fin) { finY = null; G.gokK = 1; G.gokEl = DV.yaklas(G.gokEl, 0, 0.6, dt); }
        yuk2 = DV.yaklas(yuk2, fin ? finY : IKI ? YUK[D.an] || 0 : arkada && D.an === 'kacis2' ? ONYUK : 0, dt > 0 && atla <= 0 ? (fin && otur > 0 ? 6 : 0.6) : 99, dt || 1); yakK = kes && !uc ? 1 : DV.yaklas(yakK, uc ? 0.2 : 1, 1.4, dt); yukari = yuk2;
        if (IKI) ikinci.material.uniforms.uAlfa.value *= 1 - 0.5 * GU.uGece.value; }
      var ks = !!(D.kamera && D.kamera.kesim) || (fin && kes), al = yumusakGecis(dt, ks); al = al * al * (3 - 2 * al); gok.material.uniforms.uAlfa.value *= al; ikinci.material.uniforms.uAlfa.value *= al; bulut.material.uniforms.uAl.value = al;
      gok.material.uniforms.uYukari.value = yukari;
      gok.position.set(kam.position.x + sn * UZAK, kam.position.y + MERKEZ + yukari, kam.position.z - c * UZAK);
      if (IKI) {   /* anneyle uçuşta kuşak yakına gelir (aynı açısal boy): vadinin önünde durur, üstünden uçulur */
        gok.material.uniforms.uYukari.value = Math.max(yukari, 90 * (1 - yakK) / 0.8 + yukari * yakK);
        gok.position.set(kam.position.x + sn * UZAK * yakK, kam.position.y + (MERKEZ + yukari) * yakK, kam.position.z - c * UZAK * yakK); gok.scale.setScalar(yakK); ikinci.scale.setScalar(yakK);
      }
      ikinci.position.copy(gok.position); gok.rotation.y = ikinci.rotation.y = -yaw;
      bulut.position.copy(kam.position); bulut.position.y += yukari; bulut.rotation.y = -yaw;
      if (IKI && !B3) selaleKusagi(dt, kesti);
      gok.material.uniforms.uT.value = tPar; bulut.material.uniforms.uT.value = tPar;
      serit.material.uniforms.uT.value = tPar;
      kurdele(dt, kam);
      tane.material.uniforms.uPx.value = ctx.tuval.height || innerHeight;
      taneGuncelle(dt);
      tane.visible = canli > 0;
    }
  });
})();
