/* Su: nehir, çağlayan ve şelaleler, kaydırağın yanındaki dere, birikintiler; T. rex adımıyla titreyen halkalar. Sahibi: zemin ajanı.
   Görünüş çizgi film: düz turkuaz, beyaz köpük, mürekkepli dalga çizgisi; ışık/yansıma hesabı yok.
   DV.su.halka(x, z, guc 0..1.5) genişleyen halka (en çok 12)  |  DV.su.yuzey(x, z) → su yüksekliği ya da null
   'trexAdim' {x,z,guc,uzak} olayında yakın birikinti ve nehirde halka + ince titreşim kendiliğinden çıkar. */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, kar = DV.kar, yum = DV.yum, B3 = DV.bolum === 3, IKI = DV.bolum >= 2, NY = Y.NEHIR.y; // B3: 2. bölümün gün tonu altyapısı, kendi traverten havuzları
  var uTr = { value: new THREE.Vector3() }, simdi = 9, sonAdim = 0, MH = 12, hal = [], uH = [], uN = { value: 0 }, uT = { value: 0 }, bekle = [], BIR = [];
  for (var i0 = 0; i0 < MH; i0++) { hal.push({ x: 0, z: 0, t: 99, g: 0 }); uH.push(new THREE.Vector4()); }
  function SK(dik) { return kar(0.072, 0.026, dik); } // akış ölçeği
  function yer(x, z) { return DV.arazi.yuk(x, z); }

  var TEPE = `
    attribute vec2 aAk; attribute vec4 aOz; varying vec3 vP; varying vec3 vNn; varying vec2 vAk; varying vec4 vOz;
    #include <common>
    #include <fog_pars_vertex>
    void main() { vP = position; vNn = normal; vAk = aAk; vOz = aOz; vec4 mvPosition = viewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`;
  /* aAk: akış boyunca ve enine doku koordinatı, SK() ile ölçekli (birikintide merkeze göre metre x,z) | aOz: derinlik m, köpük 0..1, diklik 0..1 (birikinti: -1), kenar 0..1 */
  function R3(h) { var c = new THREE.Color(h); return 'vec3(' + c.r.toFixed(4) + ',' + c.g.toFixed(4) + ',' + c.b.toFixed(4) + ')'; }
  var PARCA = `
    varying vec3 vP; varying vec3 vNn; varying vec2 vAk; varying vec4 vOz; uniform vec4 uHalka[ ${MH} ]; uniform int uHN; ${IKI ? 'uniform vec3 uGunTon; ' : ''}uniform float uTitre; uniform vec3 uTr; uniform float uNehirX;
    #include <common>
    #include <fog_pars_fragment>
    float kes( float e, float v ) { float f = fwidth( v ) * 0.7 + 1e-4; return smoothstep( e - f, e + f, v ); }
    float cizgi( float v, float e, float k ) { float f = fwidth( v ) + 1e-4; return clamp( ( k - abs( v - e ) ) / f + 0.5, 0.0, 1.0 ) * clamp( k * 2.0 / f, 0.0, 1.0 ); }   // eş yükselti çizgisi; uzakta söner
    void main() {
      float bir = step( vOz.z, -0.5 ), dik = max( vOz.z, 0.0 ), ak = 1.0 - bir, D = vOz.x;
      vec2 q = mix( vec2( vAk.y, vAk.x - dvZaman * 0.15 ), vP.xz * 0.12 + dvZaman * vec2( 0.012, 0.008 ), bir );
      vec4 a = texture2D( uDVDoku, q ), b = texture2D( uDVDoku, q * vec2( 2.9, 2.6 ) + vec2( 0.31, - dvZaman * 0.07 * ak ) );
      float hp = 0.0, hk = 0.0;                                                  // halkalar: beyaz çember + koyu iç çizgi
      for ( int i = 0; i < ${MH}; i ++ ) { if ( i >= uHN ) break; vec4 h = uHalka[ i ]; float e = length( vP.xz - h.xy ) - h.z * mix( 1.55, 0.72, bir ); float g = min( h.w * mix( 1.0, 1.4, bir ), 1.0 );
        float in_ = 1.0 - 0.45 * bir; hp = max( hp, ( 1.0 - smoothstep( 0.035 * in_, 0.065 * in_, abs( e ) ) ) * g ); hk = max( hk, ( 1.0 - smoothstep( 0.012, 0.03, abs( e + 0.09 * in_ ) ) ) * g ); }
      /* düz turkuaz katmanlar */
      vec3 c = mix( ${R3('#8af0e2')}, ${R3('#3fd3d0')}, kes( 0.28, D + ( a.r - 0.5 ) * 0.25 ) );
      c = mix( c, ${R3('#25a9cc')}, kes( 0.80, D + ( a.r - 0.5 ) * 0.5 ) * ak );
      c = mix( c, ${R3('#5fdcda')}, kes( 0.60, b.r ) * 0.55 );
      /* dalga çizgileri */
      float maske = kes( 0.46, a.b );
      c = mix( c, ${R3('#e8fffa')}, cizgi( b.g, 0.60, ${IKI ? '0.009' : '0.014'} ) * maske * ak );
      c = mix( c, ${R3('#14648c')}, cizgi( b.g, 0.44, 0.010 ) * ( 1.0 - maske ) * 0.8 * ak );
      /* parlak lekeler */
      float isil = kes( 0.74, texture2D( uDVDoku, q * 7.0 + dvZaman * 0.04 ).g ) * kes( 0.60, a.g );
      c = mix( c, vec3( 1.0 ), isil );
      /* çağlayan: akış yönünde uzayan renk şeritleri */
      if ( dik > 0.02 ) {
        float n = texture2D( uDVDoku, vec2( vAk.y * 1.9, vAk.x * 0.28 - dvZaman * 0.11 ) ).g;
        float n2 = texture2D( uDVDoku, vec2( vAk.y * 4.3 + 0.2, vAk.x * 0.55 - dvZaman * 0.24 ) ).r;
        vec3 s = mix( ${R3('#2bb4d4')}, ${R3('#62dce2')}, kes( 0.42, n ) );
        s = mix( s, ${R3('#f4ffff')}, kes( 0.57, n ) );
        s = mix( s, ${R3('#c8f8f6')}, kes( 0.64, n2 ) );
        s = mix( s, ${R3('#12587e')}, cizgi( n, 0.42, 0.012 ) * 0.85 );
        c = mix( c, s, smoothstep( 0.08, 0.3, dik ) );
        c = mix( c, ${R3('#12587e')}, ( 1.0 - kes( 0.17, vOz.w ) ) * smoothstep( 0.2, 0.4, dik ) );   // düşen suyun mürekkep kenarı
      }
      /* nehir: sığ yerde dip taşları, akış boyunca uzun çizgiler, nilüferler, T. rex'in çevresinde köpük */
      float nehir = ak * ( 1.0 - smoothstep( 0.02, 0.1, dik ) ) * ${IKI ? 'step( vP.z, -360.0 )' : 'step( vP.z, -508.0 ) * step( -556.0, vP.z )'};
      if ( nehir > 0.5 ) {
        float sig = 1.0 - smoothstep( 0.25, 0.75, D + ( a.g - 0.5 ) * 0.5 );
        c = mix( c, ${R3('#b6f4d8')}, sig * 0.75 );
        float dip = texture2D( uDVDoku, vP.xz * 0.19 ).g;
        c = mix( c, ${R3('#7fc8a8')}, kes( 0.63, dip ) * sig );                                   // dipteki taşların gölgesi
        float ak1 = texture2D( uDVDoku, ${IKI ? 'vec2( vAk.y * 2.2 + sin( vP.z * 0.35 ) * 0.04, vP.z * 0.022 - dvZaman * 0.05 )' : 'vec2( vP.z * 0.16 + sin( vP.x * 0.35 ) * 0.04, vP.x * 0.022 + dvZaman * 0.05 )'} ).r;
        c = mix( c, ${R3('#d9fff6')}, cizgi( ak1, 0.60, ${IKI ? '0.006' : '0.016'} ) * kes( 0.42, b.r ) );
        c = mix( c, ${R3('#1a86ac')}, cizgi( ak1, 0.40, ${IKI ? '0.007' : '0.014'} ) * 0.7 * ( 1.0 - sig ) );
        /* nilüferler: yalnız taş yolunun uzağında */
        float yol = ${IKI ? 'abs( vAk.y ) / 0.072' : 'abs( vP.x - uNehirX )'};
        if ( yol > ${IKI ? '8.2' : '3.6'} && yol < 26.0 ) {
          vec2 h = floor( vP.xz / 2.7 ), f = vP.xz - ( h + 0.5 ) * 2.7;
          float r1 = fract( sin( dot( h, vec2( 12.99, 78.23 ) ) ) * 43758.55 ), r2 = fract( r1 * 17.31 ), r3 = fract( r1 * 53.77 );
          if ( r1 < 0.46 ) {
            f -= vec2( r2 - 0.5, r3 - 0.5 ) * 1.1 + 0.05 * vec2( sin( dvZaman * 0.8 + r2 * 9.0 ), cos( dvZaman * 0.7 + r3 * 9.0 ) );
            float R = 0.46 + 0.38 * r2, L = length( f ), an = atan( f.y, f.x ) - r3 * 6.28;
            float cen = L - R; float yarik = step( abs( atan( sin( an ), cos( an ) ) ), 0.34 ) * step( 0.08, L );
            float ic = ( 1.0 - kes( 0.0, cen ) ) * ( 1.0 - yarik );
            c = mix( c, ${R3('#1a86ac')}, ( 1.0 - kes( 0.0, length( f - vec2( 0.09, 0.11 ) ) - R ) ) * 0.55 );
            c = mix( c, mix( ${R3('#46a83e')}, ${R3('#86d24a')}, kes( 0.0, f.x * 0.6 + f.y ) ), ic );
            c = mix( c, ${R3('#1d5c36')}, cizgi( cen, 0.0, 0.035 ) * ( 1.0 - yarik ) );
            c = mix( c, ${R3('#c4ee70')}, cizgi( sin( an * 7.0 ) * L, 0.0, 0.022 ) * ic * step( L, R * 0.8 ) );
            if ( r3 > 0.45 ) {
              float yap = L - ( 0.19 + 0.07 * abs( cos( an * 3.0 ) ) );
              c = mix( c, r2 > 0.5 ? ${R3('#ff86b4')} : ${R3('#ffffff')}, 1.0 - kes( 0.0, yap ) );
              c = mix( c, ${R3('#8a2a58')}, cizgi( yap, 0.0, 0.022 ) );
              c = mix( c, ${R3('#ffd23a')}, 1.0 - kes( 0.085, L ) );
            }
          }
        }
        if ( uTr.z > 0.01 ) {                                                                     // T. rex suyun içinde: köpüklü çalkantı ve halka
          float L = length( vP.xz - uTr.xy ) + ( b.g - 0.5 ) * 0.9;
          c = mix( c, ${R3('#f4ffff')}, ( 1.0 - kes( 2.0, L ) ) * kes( 0.47, b.r ) * uTr.z );
          float e = fract( L * 0.42 - dvZaman * 0.8 );
          c = mix( c, ${R3('#f4ffff')}, cizgi( e, 0.5, 0.045 ) * ( 1.0 - smoothstep( 2.5, 7.0, L ) ) * kes( 0.42, a.r ) * uTr.z );
        }
      }
      /* birikinti: zemine gömülü ayna. vOz.x = 1.2 - yarıçap oranı; vAk = merkeze göre metre */
      if ( bir > 0.5 ) {
        c = ${R3('#5fc6e6')};
        float yansi = vAk.x * 0.55 + vAk.y * 0.85 + ( a.r - 0.5 ) * 0.7 + sin( dvZaman * 0.6 ) * 0.04;
        c = mix( c, ${R3('#a9e4f4')}, kes( -0.05, yansi ) ); c = mix( c, ${R3('#d4f4fb')}, kes( 0.38, yansi ) );            // gök yansıması: açık maviden ufka
        vec2 bl = vAk - vec2( -0.2 + 0.12 * sin( dvZaman * 0.22 ), -0.12 );                              // suya yansıyan tombul bulut
        float bulut = min( min( length( bl ) - 0.16, length( bl - vec2( 0.19, 0.03 ) ) - 0.12 ), length( bl + vec2( 0.18, -0.04 ) ) - 0.1 );
        c = mix( c, ${R3('#ffffff')}, 1.0 - kes( 0.0, max( bulut, bl.y - 0.06 ) ) );
        c = mix( c, ${R3('#2f8fb4')}, hk * 0.7 ); c = mix( c, vec3( 0.97, 1.0, 1.0 ), hp );              // adım halkaları
      }
      /* köpük: kıyı ve taş çevresi, mürekkep kenarlı */
      if ( bir < 0.5 ) {
        float kb = max( vOz.y, ( 1.0 - smoothstep( 0.03, 0.30, D ) ) * 0.75 ), kn = a.g * 0.55 + b.b * 0.45;
        float v = kn - ( 0.96 - kb * 0.80 );
        float var = step( 0.02, kb ) * ( 1.0 - smoothstep( 0.1, 0.5, dik ) );
        c = mix( c, ${R3('#14648c')}, cizgi( v, -0.022, 0.022 ) * var * 0.85 );
        c = mix( c, vec3( 0.93, 0.97, 1.0 ), kes( 0.0, v ) * var );
      }
      c = mix( c, ${R3('#14648c')}, hk * 0.45 ); c = mix( c, vec3( 0.95, 1.0, 1.0 ), hp );
      c *= ${IKI ? 'uGunTon' : 'mix( vec3( 1.0 ), vec3( 1.12, 0.86, 0.74 ), uDV[ 1 ].w )'};             // gün batımı: sıcak ama aydınlık
      float al = mix( 0.90, 1.0, kes( 0.45, D ) ); al = max( al, max( hp, dik ) );
      if ( bir > 0.5 ) {   // düzensiz, çamurlu ıslak toprak halkası: yola karışır; ince mürekkep yalnız suyun kenarında
        float n = ( b.b - 0.5 ) * 0.13 + ( a.g - 0.5 ) * 0.16, rr = 1.2 - D + n, su = 1.0 - kes( 0.76, rr );
        vec3 camur = mix( ${R3('#b57a46')}, ${R3('#d69d62')}, kes( 0.90, rr + ( b.g - 0.5 ) * 0.22 ) );
        camur = mix( camur, ${R3('#f0c890')}, ( 1.0 - kes( 0.022, abs( rr - 0.84 ) ) ) * kes( 0.55, a.r ) );    // ıslak parıltı
        float golge = ( 1.0 - kes( 0.69, rr ) ) ; c = mix( c, ${R3('#3a93b8')}, ( 1.0 - golge ) * su * ( 1.0 - smoothstep( -0.25, 0.05, vAk.y ) ) );   // uzak kıyının ince gölgesi: çukur
        c = mix( camur, c, su ); c = mix( c, ${R3('#5a3424')}, cizgi( rr, 0.76, 0.009 ) );
        float damla = kes( 0.72, b.r ) * ( 1.0 - smoothstep( 1.05, 1.2, rr ) );                                  // kıyıya sıçramış çamur benekleri
        al = max( 1.0 - smoothstep( 0.86, 1.08, rr + ( a.r - 0.5 ) * 0.22 ), damla * 0.85 );
        if ( rr > 1.0 ) c = mix( c, ${R3('#b57a46')}, damla );
      }
      al *= smoothstep( 0.0, mix( 0.04, 0.001, bir ), D ) * smoothstep( 0.0, 0.3, vOz.w + ( a.g - 0.55 ) * 0.7 * step( vOz.w, 0.98 ) );
      if ( al < 0.04 ) discard;                                                 // derinlik yazar: altındaki yatağın mürekkep çizgisi suyun üstüne vurmasın
      gl_FragColor = vec4( c, al );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`;

  function Orgu() { this.P = []; this.A = []; this.O = []; this.I = []; }
  /* ns × nt ızgara: f(j, i) → [x, y, z, akış, enine, derinlik, köpük, dik, kenar] */
  Orgu.prototype.izgara = function (ns, nt, f, ters) {
    var b = this.P.length / 3, i, j;
    for (j = 0; j < ns; j++) for (i = 0; i < nt; i++) { var v = f(j, i); this.P.push(v[0], v[1], v[2]); this.A.push(v[3], v[4]); this.O.push(v[5], v[6], v[7], v[8]); }
    for (j = 0; j < ns - 1; j++) for (i = 0; i < nt - 1; i++) {
      var o = b + j * nt + i, q = [o, o + 1, o + nt, o + nt + 1], en = 0, d = -9, k; for (k = 0; k < 4; k++) { en = Math.max(en, this.O[q[k] * 4 + 3]); d = Math.max(d, this.O[q[k] * 4]); } if (en <= 0 || d <= 0) continue; // görünmeyen kare atılır
      if (ters) this.I.push(o, o + nt, o + 1, o + 1, o + nt, o + nt + 1); else this.I.push(o, o + 1, o + nt, o + 1, o + nt + 1, o + nt); }
  };
  Orgu.prototype.nesne = function (ad, M) {
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aAk', new THREE.Float32BufferAttribute(this.A, 2)); g.setAttribute('aOz', new THREE.Float32BufferAttribute(this.O, 4)); g.setIndex(this.I); g.computeVertexNormals();
    var n = g.attributes.normal.array; for (var i = 0; i < n.length; i += 3) if (n[i + 1] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; }
    g.computeBoundingSphere(); var h = new THREE.Mesh(g, M); h.name = ad; h.matrixAutoUpdate = false; return h;
  };

  function nehirKur(M) {
    var G = new Orgu(), N = Y.NEHIR, TAS = Y.engel('tas'), ds = [], d, c = (N.m0 + N.m1) / 2;
    for (d = 80; d > 30; d -= 6) ds.push(d); for (d = 30; d > 10; d -= 1.5) ds.push(d); for (d = 10; d > -9; d -= 0.42) ds.push(d); for (d = -9; d > -26; d -= 0.8) ds.push(d); for (d = -26; d > -70; d -= 4) ds.push(d); for (d = -70; d >= -128; d -= 3) ds.push(d);
    var NM = 72, ms = []; for (var i = 0; i <= NM; i++) ms.push(kar(N.m0 - 6, N.m1 + 5, i / NM));
    var YS = ds.map(function (d) { return ms.map(function (m) { var x = Y.egri(m) + d, z = -m; // solda yatağı izleyerek dökülür
      return d > -9 ? NY : Math.min(NY - 0.02 * (-9 - d), Math.max(yer(x, z), yer(x + 0.8, z), yer(x - 0.8, z)) + kar(1.25, 0.32, yum(-9, -14, d))); }); });
    function dikl(j, i) { if (ds[j] > -8 || !j || j === ds.length - 1) return 0; return yum(0.12, 0.6, (YS[j - 1][i] - YS[j + 1][i]) / Math.max(0.1, ds[j - 1] - ds[j + 1])); }
    var AK = [], top = ms.map(function () { return 0; }); for (var j0 = 0; j0 < ds.length; j0++) { if (j0) top = top.map(function (t, i) { return t + Math.hypot(ds[j0 - 1] - ds[j0], YS[j0 - 1][i] - YS[j0][i]) * SK((dikl(j0, i) + dikl(j0 - 1, i)) / 2); }); AK.push(top); }
    G.izgara(ds.length, ms.length, function (j, i) {
      var d = ds[j], m = ms[i], x = Y.egri(m) + d, z = -m, y = YS[j][i], der = y - yer(x, z), kop = 0, dik = 0, en = 1;
      if (d < -8) { dik = dikl(j, i); kop = 0.25 + 0.35 * yum(-20, -25, d) * (1 - yum(-30, -48, d)); en = yum(13.5, 8, Math.abs(m - c)) * yum(-14.5, -10.5, d); der = Math.max(der, 0.3); kop *= yum(-9, -13, d); }
      else { kop = 0.40 * yum(-4, -9, d); }
      if (Math.abs(d) < 5) TAS.forEach(function (t) { var u = Math.hypot(x - t.x, z - t.z) - t.r * 0.92, iz = (x - t.x) < 0 ? 1.7 : 0.8, h = Math.abs(z - t.z); if (u < iz) kop = Math.max(kop, 0.48 * (1 - Math.max(u, 0) / iz) * ((x - t.x) < -t.r * 0.5 && h > t.r ? 0.7 : 1)); });
      return [x, y, z, AK[j][i], (m - c) * 0.13, der, kop, dik, en];
    });
    /* yukarıda, sağda: kayadan dökülen kaynak şelalesi */
    G.izgara(13, 9, function (j, i) { var v = j / 12, w = (i / 8 * 2 - 1), m = c + w * 9.5 * (1 + 0.12 * v), d = 80 - 9.5 * Math.sqrt(v), x = Y.egri(m) + d, ust = yer(Y.egri(m) + 82, -m); return [x, kar(ust + 0.4, NY - 0.3, v), -m, v * 24 * SK(1), w * 2.6, 1, 0.8, 1, 1.02 - Math.abs(w)]; });
    return G.nesne('su_nehir', M);
  }
  /* ---------- 2. bölüm: boyunca yüzülen nehir, mağaranın yanındaki şelale, kanyonun dibindeki dere ---------- */
  function nehir2Kur(M) {
    var G = new Orgu(), N = Y.NEHIR, K = Y.KANYON, T = N.selale, NS = 100, NT = 41, b0 = N.m0 - 6, b1 = N.m1 + 6;
    G.izgara(NS, NT, function (j, i) { var m = kar(b0, b1, j / (NS - 1)), u = i / (NT - 1) * 2 - 1, d = u * (N.su(m, u < 0 ? -1 : 1) + 1.2), x = Y.egri(m) + d, der = NY - yer(x, -m), s = Math.hypot(m - T.m + 3, d - T.d), kop = 0.42 * (1 - yum(2, 7, s));
      return [x, NY, -m, -m * 0.072, d * 0.072, der, kop, 0, 1]; });
    /* şelale: kayalığın tepesinden, tünel ağzının sağından */
    var ust = yer(Y.egri(T.m + 5) + T.d, -(T.m + 5)) + 0.5;
    G.izgara(19, 9, function (j, i) { var v = j / 18, w = i / 8 * 2 - 1, u = v * 1.15, d = T.d + w * T.en * (0.8 + 0.35 * v), m = u < 0.15 ? T.m + 6 - u / 0.15 * 4.2 : T.m + 1.8 - Math.sqrt(u - 0.15) * 4.6, x = Y.egri(T.m) + d;
      var y = u < 0.15 ? Math.max(ust, yer(x, -m) + 0.3) : kar(ust, NY - 0.2, u - 0.15); return [x, y, -m, v * 20 * SK(1), w * 0.95, 1, 0.75, yum(0.05, 0.2, u), 1.04 - Math.abs(w)]; });
    /* kanyonun deresi: soldan ovaya akar */
    G.izgara(75, 7, function (j, i) { var d = kar(66, -82, j / 74), w = (i / 6 * 2 - 1) * 3.0, m = K.dm(d) + w, x = Y.egri(m) + d, y = K.dy(d) - 0.05; return [x, y, -m, -d * 0.10, w * 0.12, y - yer(x, -m), 0.42 + 0.16 * Math.sin(d * 0.9) + 0.12 * Math.sin(d * 2.1), 0.24 + 0.1 * Math.sin(d * 0.5), 1]; });
    /* inişteki dağ duvarından ovadaki nehre dökülen büyük şelale */
    var SD = -25, SY = [], ys = 1e9; for (var q = 0; q <= 26; q++) { var sm = 787 - q * 1.5, ym = Math.max(yer(Y.egri(787) + SD, -sm), yer(Y.egri(787) + SD - 2, -sm), yer(Y.egri(787) + SD + 2, -sm)) + 0.7; ys = Math.min(ys, Math.max(ym, DV.arazi.OVA - 0.9)); SY.push(ys); }
    G.izgara(27, 9, function (j, i) { var w = i / 8 * 2 - 1; return [Y.egri(787) + SD + w * (3.6 + 0.07 * j), SY[j], -(787 - j * 1.5), j * 2.2 * SK(1), w * 1.1, 1, 0.75, 1, 1.04 - Math.abs(w)]; });
    return G.nesne('su_nehir', M);
  }
  /* ---------- 3. bölüm: traverten havuzları (sonra) ---------- */
  function havuzKur(M) { return null; }
  function havuzY(x, z) { return null; }
  function dereY(m) { var D = Y.DERE; return yer(Y.egri(m) + D.d, -m) + 0.30; }
  function dereKur(M) {
    var G = new Orgu(), D = Y.DERE, S = 598, NS = 118, e = [-1.5, -1.1, -0.7, -0.3, 0.1, 0.5, 0.9, 1.3, 1.6];
    G.izgara(NS, e.length, function (j, i) { var m = kar(D.m0 + 2, D.m1 + 7, j / (NS - 1)), x = Y.egri(m) + D.d + e[i], y = dereY(m), der = y - yer(x, -m), yk = 1 - yum(2.2, 7, Math.abs(m - S + 0.8)); return [x, y, -m, m * 1.09 * 0.095, e[i] * 0.16, der * 1.6, 0.50 + 0.42 * yk + 0.16 * Math.sin(m * 1.3) + 0.12 * Math.sin(m * 2.9), 0.34 + 0.12 * Math.sin(m * 0.8), yum(D.m0 + 2, D.m0 + 7, m) * (1 - yum(D.m1 + 1, D.m1 + 7, m)) * (1 - 0.9 * yum(D.m1 - 5, D.m1 - 1, m) * yum(0.5, 1, Math.abs(e[i] - 0.05) / 1.55))]; });
    G.izgara(17, 9, function (j, i) { // yandaki büyük şelale: kaya duvarının üstünden serbest düşer
      var v = j / 16, w = i / 8 * 2 - 1, m = S + w * 2.7 * (1 + 0.25 * v), u = v * 1.12, d = u < 0.12 ? 19 - u / 0.12 * 3.2 : 15.8 - Math.sqrt(u - 0.12) * 9.6, x = Y.egri(m) + d;
      var ust = yer(Y.egri(m) + 15.8, -m) + 0.35, alt = dereY(m) + 0.05, y = u < 0.12 ? Math.max(ust, yer(x, -m) + 0.35) : kar(ust, alt, u - 0.12); return [x, y, -m, v * 18 * SK(1), w * 0.95, 1, 0.75, yum(0.05, 0.2, u), 1.04 - Math.abs(w)]; });
    return G.nesne('su_dere', M);
  }
  function birikintiKur(M) {
    var G = new Orgu();
    var gm = Y.DERE && !IKI ? Y.DERE.m1 + 6.6 : 0, gx = Y.egri(gm) + 6; // derenin sonu: su çayırda bitmesin, küçük bir gölette dinlensin (yalnız görüntü; sıçrama yok)
    BIR.concat(gm ? [{ x: gx, z: -gm, r: 4.3 }] : []).forEach(function (e, k) { var R = e.r * 0.56; G.izgara(8, 33, function (j, i) { var a = i / 32 * 6.28318, rr = j / 7 * 1.14, r = R * rr * (1.12 + 0.20 * Math.sin(a * 2 + k) + 0.15 * Math.sin(a * 3 + k * 2.1) + 0.09 * Math.sin(a * 5 + k * 1.3)), ox = Math.cos(a) * r, oz = Math.sin(a) * r;
      return [e.x + ox, yer(e.x + ox, e.z + oz) + 0.012, e.z + oz, ox, oz, 1.2 - rr, 0, -1, 1]; }, true); });
    var h = G.nesne('su_birikinti', M), n = h.geometry.attributes.normal; for (var i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); h.renderOrder = 4; return h;   // dereden önce çizilir: sönen köpüğün altından gölet görünür
  }
  /* şelale dibinde yumuşak pus: birkaç kameraya dönük bulut */
  function pusKur() {
    var g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    var K = [], A = [], N = Y.NEHIR, c = (N.m0 + N.m1) / 2, S = 598;
    function ek(m, d, y, r, a) { K.push(Y.egri(m) + d, y, -m, r); A.push(a); }
    if (IKI) { var KN = Y.KANYON, TS = N.selale; [[-2, -1.5, 0.8, 2.6], [-3, 1.8, 0.6, 2.4], [-1, 0, 2.2, 3.0]].forEach(function (p) { ek(TS.m - 1.5 + p[0], TS.d + p[1], NY + p[2], p[3], 0.75); });
      [[-3, 0, 5], [3, -2, 4], [0, 3, 6.5]].forEach(function (p) { ek(750 + p[1], Y.egri(787) - 25 - Y.egri(750 + p[1]) + p[0], DV.arazi.OVA + 2, p[2], 0.7); });
      for (var kd = -58; kd <= 60; kd += 13) ek(KN.dm(kd) + 5 * Math.sin(kd), kd, KN.dy(kd) + 1.2 + 0.8 * Math.sin(kd * 2.1), 4.2 + 1.5 * Math.sin(kd * 1.7), 0.16); } else {
    ek(S - 1, 7.2, dereY(S) + 1.2, 2.9, 0.85); ek(S + 2, 6.0, dereY(S + 2) + 0.7, 2.4, 0.7); ek(S - 2.5, 6.6, dereY(S - 2) + 0.7, 2.2, 0.6); ek(c - 4, -24, yer(Y.egri(c) - 24, -c) + 2.5, 8, 0.7); ek(c + 5, -27, yer(Y.egri(c) - 27, -c) + 3, 9, 0.7); ek(c, 70, NY + 3, 8, 0.8); ek(c + 5, 69, NY + 2, 6, 0.7); }
    g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(A), 1)); g.instanceCount = A.length;
    var M = new THREE.ShaderMaterial({ name: 'su_pus', transparent: true, depthWrite: false, fog: true, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), IKI ? { uGunTon: DV.goruntu.u.uGunTon } : {}), vertexShader: `attribute vec4 aK; attribute float aS; varying vec3 vK; varying float vS;
      #include <common>
      #include <fog_pars_vertex>
      void main() { vec4 mvPosition = viewMatrix * vec4( aK.xyz + vec3( 0.0, sin( dvZaman * 0.5 + aK.x ) * 0.12 * aK.w, 0.0 ), 1.0 ); mvPosition.xy += position.xy * aK.w; mvPosition.z += aK.w * 0.4; vK = vec3( position.xy, aK.x ); vS = aS * smoothstep( 1.0, 5.0, - mvPosition.z ); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`, fragmentShader: `${IKI ? 'uniform vec3 uGunTon; ' : ''}varying vec3 vK; varying float vS;
      #include <common>
      #include <fog_pars_fragment>
      void main() { float n = texture2D( uDVDoku, vK.xy * 0.22 + vec2( vK.z * 0.1, - dvZaman * 0.05 ) ).r; float u = length( vK.xy ) + ( n - 0.5 ) * 0.9, f = fwidth( u ) + 1e-3;
        float a = 1.0 - smoothstep( 0.72 - f, 0.72 + f, u ); vec3 c = mix( vec3( 0.55, 0.82, 0.92 ), vec3( 0.95, 0.99, 1.0 ), smoothstep( -0.02, 0.02, vK.y + ( n - 0.5 ) * 0.8 + 0.1 ) );
        gl_FragColor = vec4( c * ${IKI ? 'uGunTon' : 'mix( vec3( 1.0 ), vec3( 1.12, 0.86, 0.74 ), uDV[ 1 ].w )'}, a * min( vS * 1.1, 0.9 ) );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
    var h = new THREE.Mesh(g, M); h.frustumCulled = false; h.name = 'su_pus'; h.matrixAutoUpdate = false; h.renderOrder = 6; return h;
  }

  function halka(x, z, guc) { var e = 0; for (var i = 1; i < MH; i++) if (hal[i].t > hal[e].t) e = i; var h = hal[e]; h.x = x; h.z = z; h.t = 0; h.g = guc === undefined ? 1 : guc; }
  function yuzey(x, z) {
    var m = -z, i, N = Y.NEHIR;
    if (B3) return havuzY(x, z);
    if (IKI) { var d2 = x - Y.egri(m), h2; if (m > N.m0 - 6 && m < N.m1 + 6 && Math.abs(d2) < 21) return Y.yukseklik(x, z) < NY - 0.02 ? NY : null;
      if (m > 300 && m < 338 && Math.abs(d2) < 66) { h2 = Y.KANYON.dy(d2) - 0.05; return Y.yukseklik(x, z) < h2 ? h2 : null; } return null; }
    if (m > N.m0 - 6 && m < N.m1 + 5) { var d = x - Y.egri(m); return d > -9 && d < 80 && Y.yukseklik(x, z) < NY - 0.02 ? NY : null; }
    for (i = 0; i < BIR.length; i++) { var b = BIR[i], a = x - b.x, c = z - b.z; if (a * a + c * c < b.r * b.r * 0.9) return Y.yukseklik(x, z) + 0.035; }
    var D = Y.DERE; if (m > D.m0 + 4 && m < D.m1 + 4 && Math.abs(x - Y.egri(m) - D.d) < 1.1) { var y = dereY(m); if (Y.yukseklik(x, z) < y) return y; }
    return null;
  }
  DV.su = { halka: halka, yuzey: yuzey };

  DV.modul('su', {
    kur: function (c) {
      BIR = Y.engel('birikinti');
      var O = { name: 'su', transparent: true, depthWrite: true, side: THREE.DoubleSide, fog: true, vertexShader: TEPE, fragmentShader: PARCA, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
        uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uHalka: { value: uH }, uHN: uN, uTitre: uT, uTr: uTr, uNehirX: { value: Y.egri((Y.NEHIR.m0 + Y.NEHIR.m1) / 2) } }, IKI ? { uGunTon: DV.goruntu.u.uGunTon || { value: new THREE.Vector3(1, 1, 1) } } : {}) };
      var M = new THREE.ShaderMaterial(O); M.forceSinglePass = true;
      var M2 = new THREE.ShaderMaterial(Object.assign({}, O, { name: 'su_birikinti', depthWrite: false })); M2.uniforms = M.uniforms; M2.forceSinglePass = true;
      var K = new THREE.Group(); K.name = 'su'; K.matrixAutoUpdate = false; if (B3) { var h3 = havuzKur(M); if (h3) K.add(h3); } else if (IKI) K.add(nehir2Kur(M), pusKur()); else K.add(nehirKur(M), dereKur(M), birikintiKur(M2), pusKur()); K.children.forEach(function (h) { if (!h.renderOrder) h.renderOrder = 5; }); c.sahne.add(K); this.kok = K; this.malzeme = M;
      DV.on('trexAdim', function (e) {
        var o = DV.durum.oyuncu, g = kis(e.guc === undefined ? 1 : e.guc, 0.15, 1.5);
        BIR.forEach(function (b) { var u = Math.hypot(b.x - o.x, b.z - o.z), v = Math.hypot(b.x - e.x, b.z - e.z); if (u > 38 || (!e.uzak && v > 110)) return;
          var k = e.uzak ? 0.35 + 0.65 * g : g * (1.15 - v / 110), gec = Math.min(v / 90, 0.5); if (simdi - (b.son || 0) < 1.1) return; b.son = simdi; bekle.push([gec, b.x, b.z, k], [gec + 0.42, b.x, b.z, k * 0.65]); uT.value = Math.max(uT.value, 0.25 + 0.75 * k); });
        var N = Y.NEHIR, m = -e.z; if (m > N.m0 && m < N.m1 && !e.uzak) { bekle.push([0, e.x, e.z, 1.5 * g]); }
        else if (o.m > N.m0 - 16 && o.m < N.m1 + 2) for (var i = 0; i < 2; i++) { var mm = kis(o.m + 5 + i * 4, N.m0 + 3, N.m1 - 3), dd = (i ? 3.4 : -3.2); bekle.push([0.05 + i * 0.1, Y.egri(mm) + dd, -mm, 0.7 * g]); }
      });
      DV.on('oyuncuAdim', function (e) { if (simdi - sonAdim < 0.5) return; sonAdim = simdi; if (e.zemin === 'su' || (e.zemin === 'tas' && -e.z > Y.NEHIR.m0 && -e.z < Y.NEHIR.m1)) halka(e.x, e.z, e.zemin === 'su' ? 0.8 : 0.45); });
    },
    guncelle: function (dt) {
      simdi += dt; var tr = DV.durum.trex, N2 = Y.NEHIR, ic = tr && tr.m > N2.m0 - 1 && tr.m < N2.m1 + 1 && tr.hal !== 'yok' ? 1 : 0; uTr.value.z += kis(ic - uTr.value.z, -dt * 2, dt * 3); if (ic) { var yy = tr.yon || 0; uTr.value.x = tr.x + Math.sin(yy) * 0.8; uTr.value.y = tr.z + Math.cos(yy) * 0.8; }
      var i, n = 0; for (i = bekle.length - 1; i >= 0; i--) { bekle[i][0] -= dt; if (bekle[i][0] <= 0) { halka(bekle[i][1], bekle[i][2], bekle[i][3]); bekle.splice(i, 1); } }
      for (i = 0; i < MH; i++) { var h = hal[i]; if (h.t > 2.6) { h.t = 99; continue; } h.t += dt; uH[n++].set(h.x, h.z, h.t, h.g * Math.min(h.t * 9, 1) * Math.pow(Math.max(0, 1 - h.t / 2.6), 1.4)); }
      uN.value = n; uT.value *= Math.exp(-dt * 1.9);
    } });
})();
