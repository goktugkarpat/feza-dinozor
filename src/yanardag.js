/* YANARDAĞ: üç bölümün ortak dağı ve YILDIZI. Tek katı dağ, taşın içinden çıkan canlı yüz. Sahibi: yanardag ajanı. Arayüz SPEC6 §3.
   DV.yanardag = {
     grup (THREE.Group), olcek (görünen büyüklük katsayısı; gerçek yerinde 1), sabit (gerçek yerinde mi),
     agiz(v) krater ağzı · gobek(v) kuyruğun vurduğu ön yüz · goz(v) iki gözün ortası · tepe {x,y,z} (her karede güncel) · yuzeyR(y) ön yüzün o yükseklikteki yarıçapı (dünya y'si, gerçek yerde)
     hal(ad, sn) : uyku|bak (kalıcı; bak = zirveye dek olağan, hafif sıkıntılı) · dert (her hıktan sonra 2,8 sn) · hik|gidik|sis|hapsir|patla|rahat ; hik ve gidik kendiliğinden eski hâle döner. hal('hik') OLAY YOLLAMAZ, 'hickirik' olayı da yüzü kendiliğinden oynatır.
     durum (son hâlin adı) · 'dagSes'{tur: horul|gidik|sis|ha1|ha2|hapsu|rahat, guc} olayını yollar
     tikac {x,y,z,r,hal:'dur'|'uctu'} (3. bölüm), bakis(x,y,z) belli noktaya baksın (verilmezse Feza'ya) }
   Yer: 3. bölümde m<665 iken oyuncunun ~250 m önünde ağır ağır kayar (görünen boyu hiç küçülmez), sonra Y.DAG'da durur. Uzaktayken kameraya göre orantılı büyütülüp geriye itilir:
   görüntüsü birebir aynı kalır, ama yakındaki tepeler ve ağaçlar hep önünde durur. 1. ve 2. bölümde ufukta, hep aynı yönde.
   Biçim gölgelendiricide tek işlevdir (yer()): yüz ifadesi köşeleri iter, boyası aynı koordinatlarda çizilir. */
(function () {
  'use strict';
  var B = DV.bolum, B3 = B === 3, PC = DV.pc, kis = DV.kis, yum = DV.yum, kar = DV.kar, yaklas = DV.yaklas, PI = Math.PI, GU = DV.goruntu.u, Y, D = DV.durum, S, K;
  var G = DV.yanardag = { grup: null, olcek: 1, sabit: false, tepe: { x: 0, y: 138, z: -905 }, tikac: { x: 0, y: 141, z: -905, r: 8, hal: 'dur' }, ad: 'uyku', durum: 'uyku' };
  var DAG = { m: 905, d: 0, taban: 80, r0: 42, tepe: 138, agizR: 12 };
  var U = { uT: { value: 0 }, uEg: { value: 0.12 }, uA: { value: new THREE.Vector4(0.1, 0, 0, 0) }, uB: { value: new THREE.Vector4(0, 0.5, 0, 7) }, uC: { value: new THREE.Vector4(0, 0, 0, 0) }, uD: { value: new THREE.Vector4(0, 0, 0.3, 0) },
    uPus: { value: new THREE.Vector4(0.2, 0.6, 0, 0) }, uPL: { value: new THREE.Vector3() }, uGunTon: GU.uGunTon, uSisRenk: GU.uSisRenk, uGece: GU.uGece };
  /* uA kapak, alt kapak, kaş, kaş eğimi | uB yanak, gülüş, ağız açıklığı, ağız yarı eni | uC bakış x,y, şişme, hık yayı | uD salınım, nefes, kızarıklık, kor parlaklığı | uPus genel, etek, -, yakınlık */

  /* ---------- ortak biçim ---------- */
  var BICIM = `
    uniform float uT, uEg; uniform vec4 uA, uB, uC, uD;
    const float EGIK = 14.0; const vec2 GOZ = vec2( 8.9, 35.2 ); const float GR = 7.3; const vec2 KAS = vec2( 9.0, 47.4 );
    /* göz koordinatı: koni üstünde alttan bakınca dış köşe düşmesin diye dışa doğru hafif yukarı eğik ve boyuna uzun */
    vec2 gozK( vec2 m ) { vec2 g = ( m - GOZ ) / GR; g.y = ( g.y - uEg * g.x ) / ( 1.0 + 0.45 * uEg ); return g; }
    float gs( vec2 p, vec2 s ) { p /= s; return exp( - dot( p, p ) ); }
    float RP( float h ) { float r = h < 0.0 ? 42.0 - 0.70 * h + 0.075 * pow( max( -h, 0.0 ), 1.6 ) : 12.0 + 30.0 * pow( clamp( 1.0 - h / 58.0, 0.0, 1.0 ), 1.35 ); float q = ( h - 25.0 ) / 15.0; return r + 3.4 * exp( - q * q ); }
    float yuzM( float a, float h ) { return ( 1.0 - smoothstep( 0.80, 1.22, abs( a ) ) ) * smoothstep( 3.0, 12.0, h ) * ( 1.0 - smoothstep( 50.0, 56.0, h ) ); }
    float sirtlar( float a, float h ) { return sin( a * 7.0 + 0.6 + h * 0.05 ) * 0.60 + sin( a * 16.0 - h * 0.06 ) * 0.28 + sin( a * 29.0 + h * 0.08 ) * 0.14; }
    /* kapak kenarı: göz birimlerinde (x,y -1..1) üst kapağın ve alt kapağın yeri */
    float ustK( float x ) { return mix( -0.42, 1.12, uA.x ) + ( 0.42 * ( 1.0 - uA.x ) - 0.10 ) * x * x * ( 1.0 - smoothstep( 0.35, 0.8, uA.x ) * 0.6 ) + 0.42 * min( uA.w, 0.0 ) * ( x + 0.25 ) * smoothstep( 0.2, 0.6, uA.x ); }   // dertliyken dış köşe iner
    float altK( float x ) { return mix( -1.15, 0.30, uA.y ) - 0.55 * uA.y * x * x; }
  `;
  var KOSE = BICIM + `
    attribute vec4 aS; attribute vec2 aE; varying vec4 vS; varying vec3 vN; varying vec3 vW; varying float vSr;
    float yuz( float a, float h ) {
      vec2 f = vec2( a * 22.0, h ), m = vec2( abs( f.x ), h ); float r = 0.0;
      r += 2.6 * gs( f - vec2( 0.0, 27.0 ), vec2( 17.0, 13.0 ) );                                         // yüzün yastığı
      float yk = uB.x; vec2 y = ( m - vec2( 14.6 + 1.6 * yk, 20.6 + 0.8 * uB.y - 1.6 * yk ) ) / ( 4.9 + 3.1 * yk ); float yl = min( dot( y, y ), 1.0 ); r += ( 2.3 + 5.4 * yk + 0.7 * max( uB.y, 0.0 ) ) * pow( 1.0 - yl, 0.72 ) + ( 0.6 + 1.6 * yk ) * exp( - dot( y, y ) * 0.9 );   // yanaklar
      /* göz yuvası, yuvarlak göz, ağır kapak */
      vec2 g = gozK( m ); float gl = length( g ); r -= 1.0 * ( 1.0 - smoothstep( 0.92, 1.35, gl ) );
      float kub = sqrt( max( 0.0, 1.0 - min( gl, 1.0 ) * min( gl, 1.0 ) ) ); r += 5.0 * kub; float kp = max( smoothstep( -0.10, 0.10, g.y - ustK( g.x ) ), smoothstep( -0.10, 0.10, altK( g.x ) - g.y ) ); r += 1.25 * kp * ( 1.0 - smoothstep( 0.94, 1.12, gl ) ) + 1.5 * smoothstep( 0.98, 1.06, gl ) * ( 1.0 - smoothstep( 1.16, 1.30, gl ) );
      /* kaşlar */
      vec2 k = m - ( KAS + vec2( 0.0, 2.4 * uA.z ) ); k.y -= uA.w * k.x * 0.58 - 0.045 * k.x * k.x; float ks = length( vec2( max( abs( k.x ) - 4.0, 0.0 ), k.y * 1.15 ) ); r += 2.7 * ( 1.0 - smoothstep( 1.0, 2.3, ks ) );
      /* ağız: dudak kabarır, açılınca içeri çöker */
      vec2 q = f - vec2( 0.0, 19.0 ); float w = uB.w, x2 = q.x * q.x / ( w * w ), yc = 2.6 * uB.y * x2 - 1.2 * uB.y; float dy = ( q.y - yc + uB.z * 1.7 ) / ( 1.7 + 3.9 * uB.z ), dm = sqrt( x2 + dy * dy );
      r += ( 0.35 + 0.7 * uB.z ) * exp( - pow( ( dm - 1.18 ) / 0.30, 2.0 ) ) - 3.2 * uB.z * ( 1.0 - smoothstep( 0.55, 1.05, dm ) );
      r += 1.6 * gs( f - vec2( 0.0, 9.5 - 2.0 * uB.z ), vec2( 8.0, 4.0 ) );                               // çene
      return r;
    }
    vec3 yer( float a, float h, float rb, float tur ) {
      float u = clamp( h / 58.0, 0.0, 1.0 ), r, m = 0.0;
      if ( tur > 0.5 ) { float t2 = 0.5 * ( sin( a * 5.0 + 1.0 ) * 0.6 + sin( a * 11.0 ) * 0.4 ); r = rb * ( 1.0 + 0.035 * sin( a * 9.0 ) + 0.03 * sin( a * 17.0 + 1.0 ) ); h += t2 * smoothstep( 8.0, 11.0, rb ); }
      else { m = yuzM( a, h ); r = RP( h ) + rb + sirtlar( a, h ) * ( 0.55 + 0.045 * RP( h ) ) * ( 1.0 - 0.92 * m ) * ( 1.0 - smoothstep( 50.0, 57.0, h ) * 0.7 );
        r += 1.15 * smoothstep( 0.45, 0.95, abs( fract( ( h + 1.6 * sin( a * 5.0 ) + 0.9 * sin( a * 11.0 + 2.0 ) ) / 6.2 ) - 0.5 ) * 2.0 ) * ( 1.0 - m * smoothstep( 9.0, 14.0, h ) ) * smoothstep( -30.0, -4.0, h ) * ( 1.0 - smoothstep( 44.0, 50.0, h ) );
        if ( abs( a ) < 1.35 && h > 2.0 && h < 56.0 ) r += yuz( a, h ) * smoothstep( 1.35, 1.0, abs( a ) ) * smoothstep( 2.0, 7.0, h ) * ( 1.0 - smoothstep( 51.5, 55.0, h ) ); }
      /* gövde: hık yayı, şişme, nefes, salınım; dibi hep yerinde */
      float e = smoothstep( 0.0, 0.35, u ); r *= 1.0 + e * ( uC.z * 0.09 * exp( - pow( ( u - 0.34 ) / 0.22, 2.0 ) ) - uC.w * 0.055 * sin( u * 3.14159 ) + uD.y * 0.012 );
      float y = h + u * ( uC.w * 4.6 + uD.y * 0.55 + uC.z * 1.2 ); return vec3( sin( a ) * r + uD.x * u * u * 5.0, y, cos( a ) * r + EGIK * pow( u, 1.3 ) );
    }
    void main() {
      float a = aS.x, h = aS.y; vec3 p = yer( a, h, aS.z, aS.w ), pa = yer( a + 0.018, h, aS.z, aS.w ), ph = yer( a, h + aE.y * 0.35, aS.z + aE.x * 0.35, aS.w );
      vN = normalize( cross( pa - p, ph - p ) ); vS = aS; vSr = sirtlar( a, h ); vec4 w = modelMatrix * vec4( p, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  var GUR = 'float h21( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }\nfloat gn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y ); }\n' +
    'vec3 vor( vec2 p ) { vec2 n = floor( p ), f = fract( p ); float a = 9.0, b = 9.0, k = 0.0; for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) { vec2 g = vec2( float( i ), float( j ) ); float h = h21( n + g ); vec2 o = g + 0.12 + 0.76 * vec2( h, fract( h * 57.31 ) ) - f; float d = length( o ); if ( d < a ) { b = a; a = d; k = fract( h * 91.7 ); } else if ( d < b ) b = d; } return vec3( a, b - a, k ); }\n';
  var ISIK = 'const vec3 INK = vec3( 0.17, 0.09, 0.24 ); const vec3 ANA = vec3( 0.42, 0.62, 0.66 ); uniform vec4 uPus; uniform vec3 uPL, uGunTon, uSisRenk; uniform float uGece;\n' +
    'vec3 bitis( vec3 c, float kor, vec3 N, float h ) { c = pow( c, vec3( 2.2 ) ); vec3 gt = mix( vec3( dot( uGunTon, vec3( 0.3, 0.5, 0.2 ) ) ), uGunTon, 0.42 ) * vec3( 0.94, 0.93, 1.08 ); vec3 g = c * mix( gt, vec3( 1.0 ), kor ); g += ( c * 0.75 + 0.03 ) * uPL * ( 0.35 + 0.65 * smoothstep( 0.0, 0.12, N.y + 0.35 * N.z ) ) * ( 1.0 - kor ); float ps = clamp( uPus.x + uPus.y * smoothstep( 14.0, -42.0, h ), 0.0, 1.0 ) * ( 1.0 - 0.55 * kor ); return mix( g, uSisRenk, ps ); }\n';
  var PARCA = BICIM + GUR + ISIK + `
    varying vec4 vS; varying vec3 vN; varying vec3 vW; varying float vSr;
    void main() {
      float a = vS.x, h = vS.y; vec3 N = normalize( vN ), V = normalize( cameraPosition - vW ); vec2 f = vec2( a * 22.0, h ); float px = max( fwidth( f.y ), fwidth( f.x ) * 0.8 ) + 1e-3, lp = min( px, 1.2 );
      float R = RP( h ), yz = vS.w > 0.5 ? 0.0 : yuzM( a, h ); vec2 kq = vec2( a * 11.0, h * 0.42 ); float n1 = gn( kq ), n2 = gn( kq * 2.9 + 7.0 );
      /* üç basamaklı ışık, fırça kenarlı */
      float is = dot( N, ANA ) + 0.10 * ( n1 - 0.5 ) + 0.05 * ( n2 - 0.5 ), e = 0.02 + fwidth( is ) * 0.7;
      /* katman katman kaya */
      float hb = h + 1.6 * sin( a * 5.0 ) + 0.9 * sin( a * 11.0 + 2.0 ) + 3.0 * ( n1 - 0.5 ); float ek = 0.25 + px;
      vec3 c = mix( vec3( 0.38, 0.28, 0.54 ), vec3( 0.47, 0.33, 0.62 ), smoothstep( -4.0 - ek, -4.0 + ek, hb ) ); c = mix( c, vec3( 0.52, 0.37, 0.68 ), smoothstep( 9.0 - ek, 9.0 + ek, hb ) ); c = mix( c, vec3( 0.57, 0.40, 0.72 ), smoothstep( 21.0 - ek, 21.0 + ek, hb ) );
      c = mix( c, vec3( 0.54, 0.36, 0.67 ), smoothstep( 33.5 - ek, 33.5 + ek, hb ) ); c = mix( c, vec3( 0.60, 0.31, 0.50 ), smoothstep( 46.0 - ek, 46.0 + ek, hb ) );
      { float kb = max( smoothstep( 1.5 + ek, 1.5 - ek, abs( hb - 4.5 ) ), max( smoothstep( 1.0 + ek, 1.0 - ek, abs( hb - 14.5 ) ), smoothstep( 1.7 + ek, 1.7 - ek, abs( hb + 8.0 ) ) ) ); kb = max( kb, smoothstep( 1.1 + ek, 1.1 - ek, abs( hb - 29.0 ) ) * smoothstep( 0.85, 1.05, abs( a ) ) ); c = mix( c, vec3( 0.68, 0.34, 0.44 ), kb * 0.8 ); }
      /* kırık levhalar: arazideki kayalarla aynı dil */
      vec3 lv0 = vor( vec2( a * 5.2 + 0.25 * sin( h * 0.35 ), h * 0.145 + 0.15 * sin( a * 9.0 ) ) ); c *= 0.93 + 0.15 * lv0.z;
      yz *= smoothstep( 9.0, 14.0, h ); float yk = 1.0 - 0.62 * yz; // yüzde doku sakinleşir
      { float w0 = 0.018 + 0.05 * gn( vec2( a * 16.0, h * 0.5 ) ), wp = px * 0.15; c = mix( c, INK, ( 1.0 - smoothstep( w0, w0 + 0.012 + wp, lv0.y ) ) * mix( 0.62, 0.34, yz ) * step( vS.w, 0.5 ) * smoothstep( 1.6, 0.5, px ) ); c = mix( c, min( c * 1.15 + 0.04, vec3( 1.0 ) ), ( 1.0 - smoothstep( 0.0, 0.02 + wp, abs( lv0.y - w0 - 0.05 ) ) ) * 0.35 * step( 0.45, n2 ) ); }
      float se = abs( fract( hb / 6.2 ) - 0.5 ) * 6.2; c = mix( c, c * vec3( 1.10, 1.06, 0.98 ) + 0.03, ( 1.0 - smoothstep( 0.55, 0.75 + px, se ) ) * yk * step( 0.36, n2 ) ); c = mix( c, INK, ( 1.0 - smoothstep( 0.0, 0.16 + lp, abs( se - 0.85 ) ) ) * 0.42 * yk * step( 0.40, gn( vec2( a * 7.0, hb * 0.2 + 3.0 ) ) ) );
      c *= mix( 1.0, mix( 0.90, 1.06, smoothstep( 0.46, 0.50, n2 ) ), yk );
      /* çatlaklar */
      float z1 = gn( vec2( a * 15.0 + 0.8 * sin( h * 0.6 ), h * 0.30 ) ), ez = fwidth( z1 ) + 0.012; c = mix( c, INK, ( 1.0 - smoothstep( 0.0, ez * 1.2, abs( z1 - 0.5 ) ) ) * 0.5 * yk * step( 0.5, gn( kq * 0.5 + 3.0 ) ) );
      c = max( mix( vec3( dot( c, vec3( 0.3, 0.55, 0.15 ) ) ), c, 1.22 ), 0.0 ) * 0.94;
      vec3 gol = c * vec3( 0.52, 0.42, 0.70 ), ort = c * vec3( 0.80, 0.73, 0.90 );
      vec3 k = mix( gol, ort, smoothstep( 0.02 - e, 0.02 + e, is ) ); k = mix( k, c, smoothstep( 0.42 - e, 0.42 + e, is ) ); k = mix( k, min( c * 1.10 + 0.06, vec3( 1.0 ) ), smoothstep( 0.86 - e, 0.86 + e, is ) ); c = k;
      float yr = vSr + 0.10 * gn( vec2( a * 40.0, h * 0.4 ) ); c = mix( c, INK, ( 1.0 - smoothstep( 0.0, fwidth( yr ) * 1.2 + 0.015, abs( yr + 0.60 ) ) ) * ( 1.0 - yz ) * 0.65 * step( 0.34, n1 ) * step( vS.w, 0.5 ) );
      /* etekte orman */
      float or_ = smoothstep( 0.50, 0.55, gn( vec2( a * 26.0, h * 0.42 ) ) * 0.6 + n2 * 0.2 + ( -9.0 - h ) * 0.018 ) * step( vS.w, 0.5 ) * ( 1.0 - smoothstep( -4.0, 6.0, h ) ); vec3 ye = mix( vec3( 0.24, 0.46, 0.42 ), vec3( 0.42, 0.68, 0.38 ), smoothstep( 0.3 - e, 0.3 + e, is + 0.2 * ( n2 - 0.5 ) ) ); c = mix( c, ye, or_ );
      float kor = 0.0; vec3 lc;
      if ( vS.w < 0.5 ) { float bz = ( 1.0 - yuzM( a, h ) * smoothstep( 9.0, 14.0, h ) ), ya = 1.0 - smoothstep( 0.35, 0.9, px );
        float yo2 = smoothstep( 0.50, 0.54, gn( vec2( a * 13.0 + 4.0, h * 0.22 ) ) ) * smoothstep( 0.62, 0.70, abs( fract( hb / 6.2 ) - 0.5 ) * 2.0 + 0.22 * ( gn( vec2( a * 60.0, h * 1.3 ) ) - 0.5 ) ) * bz * ( 1.0 - smoothstep( 26.0, 40.0, h ) ); vec3 ys = mix( vec3( 0.22, 0.44, 0.40 ), vec3( 0.42, 0.68, 0.36 ), smoothstep( 0.30 - e, 0.30 + e, is + 0.35 * ( gn( vec2( a * 45.0, h * 1.0 ) ) - 0.5 ) ) ); c = mix( c, ys, yo2 );
        vec2 cp = vec2( a * 26.0, h * 0.62 ), ci = floor( cp ); float ch = h21( ci + 3.0 ); vec2 cd = fract( cp ) - 0.5 - 0.22 * ( vec2( ch, fract( ch * 37.0 ) ) - 0.5 ); float cr = length( cd ) * ( 1.0 + 0.22 * cos( atan( cd.y, cd.x ) * 5.0 ) ); float cv = step( 0.55, ch ) * step( 0.5, yo2 ) * ya; c = mix( c, ch > 0.78 ? vec3( 1.0, 0.72, 0.86 ) : vec3( 1.0, 0.90, 0.55 ), cv * ( 1.0 - smoothstep( 0.17, 0.19 + px * 0.5, cr ) ) ); c = mix( c, vec3( 0.98, 0.56, 0.30 ), cv * ( 1.0 - smoothstep( 0.05, 0.07 + px * 0.5, cr ) ) );
        float da2 = smoothstep( 0.52, 0.66, gn( vec2( a * 3.4 + 9.0, h * 0.07 ) ) ) * bz * smoothstep( -20.0, -6.0, h ), at = 0.65 + 0.35 * sin( uT * 0.9 + h * 0.25 + a * 4.0 ); c += vec3( 0.42, 0.13, 0.05 ) * exp( - lv0.y * 14.0 ) * da2 * at * ( 0.5 + 0.5 * uGece + 0.6 * uD.w ); float dl2 = ( 1.0 - smoothstep( 0.020, 0.032 + px * 0.12, lv0.y ) ) * da2; c = mix( c, mix( vec3( 1.0, 0.45, 0.16 ), vec3( 1.0, 0.82, 0.40 ), at ), dl2 ); kor = dl2 * 0.9; }
      /* sırtlardan akan ince kor damarları */
      if ( vS.w < 0.5 ) {
        float an = abs( a ), sg = a < 0.0 ? 1.7 : 0.0, dmin = 99.0, wmin = 1.0;
        for ( int i = 0; i < 4; i ++ ) { float j = float( i ), ka = i == 0 ? 1.02 : i == 1 ? 1.48 : i == 2 ? 2.05 : 2.72, bt = i == 0 ? -16.0 : i == 1 ? -26.0 : i == 2 ? -12.0 : -30.0; bt += sg * 3.0;
          float yo = ( i == 0 ? 0.76 + 0.24 * exp( - ( h - 23.0 ) * ( h - 23.0 ) / 90.0 ) - 0.014 * max( 8.0 - h, 0.0 ) : ka ) + sg * 0.03 + ( i == 0 ? 0.03 : 0.085 ) * sin( h * 0.19 + j * 2.1 + sg * 3.0 ) + 0.035 * sin( h * 0.47 + j * 4.0 + sg ); float boy = clamp( ( h - bt ) / ( 58.0 - bt ), 0.0, 1.0 ), gw = ( 0.50 + 1.25 * boy * boy ) * step( bt, h ) * smoothstep( 0.0, 0.12, boy );
          float d = abs( an - yo ) * R; if ( d - gw < dmin - wmin && gw > 0.0 ) { dmin = d; wmin = gw; }
          float hc = ( i == 0 ? 9.0 : 30.0 ) - j * 5.0 + sg * 4.0; float y2 = yo + ( hc - h ) * ( i == 1 || i == 3 ? -0.011 : 0.010 ) + 0.03 * sin( h * 0.5 + j ); float g2 = 0.62 * gw * step( h, hc ) * smoothstep( bt + 10.0, bt + 20.0, h ); d = abs( an - y2 ) * R; if ( g2 > 0.02 && d - g2 < dmin - wmin ) { dmin = d; wmin = g2; } }
        float dd = dmin - wmin, ak = 0.5 + 0.5 * sin( h * 1.1 + uT * 1.6 + 2.5 * gn( vec2( a * 20.0, h * 0.3 + uT * 0.3 ) ) );
        c += vec3( 0.42, 0.13, 0.02 ) * exp( - max( dd, 0.0 ) * 0.42 ) * ( 0.55 + 0.5 * uGece + 0.9 * uD.w ) * step( dmin, 60.0 );
        c = mix( c, vec3( 0.30, 0.08, 0.16 ), ( 1.0 - smoothstep( 0.22 + lp * 0.6, 0.34 + lp * 1.4, dd ) ) * 0.85 ); float lv = 1.0 - smoothstep( -lp * 0.5, lp * 0.5, dd ); lc = mix( vec3( 1.0, 0.42, 0.12 ), vec3( 1.0, 0.72, 0.20 ), smoothstep( 0.40, 0.55, ak ) ); lc = mix( lc, vec3( 1.0, 0.94, 0.62 ), smoothstep( 0.30, 0.62, 1.0 - dmin / max( wmin, 0.01 ) ) * 0.9 ); c = mix( c, lc * ( 1.0 + 0.5 * uD.w ), lv ); kor = max( kor, lv );
      }
      /* ağızdan sarkan kor: alında kâkül gibi */
      { float pa = 5.0 + 4.4 * pow( 0.5 + 0.5 * sin( a * 9.0 + 1.1 * sin( a * 4.0 ) + 1.2 ), 1.6 ) + 5.0 * pow( 0.5 + 0.5 * sin( a * 5.0 + 2.6 ), 3.0 ) + 7.0 * smoothstep( 0.7, 1.3, abs( a ) ) * pow( 0.5 + 0.5 * sin( a * 11.0 ), 2.0 ); float s = vS.w > 0.5 ? 0.0 : 58.0 - h, dl = s - pa;
        float ak = 0.5 + 0.5 * sin( s * 0.8 - uT * 1.4 + 3.0 * gn( vec2( a * 9.0, s * 0.25 - uT * 0.3 ) ) ), kn = 1.0 - smoothstep( 0.35, 0.55 + lp * 1.2, dl ), lv = 1.0 - smoothstep( -lp * 0.5, lp * 0.5, dl );
        c += vec3( 0.40, 0.12, 0.02 ) * exp( - max( dl, 0.0 ) * 0.22 ) * ( 0.35 + 0.5 * uGece + 0.9 * uD.w ) * ( 1.0 - lv ); c = mix( c, vec3( 0.32, 0.08, 0.16 ), kn * 0.9 ); lc = mix( vec3( 1.0, 0.40, 0.13 ), vec3( 1.0, 0.66, 0.18 ), smoothstep( 0.42, 0.52, ak ) ); float ku = smoothstep( 0.2, 1.6, - dl ) ; lc = mix( vec3( 0.93, 0.28, 0.13 ), lc, ku );
        lc = mix( lc, vec3( 1.0, 0.88, 0.45 ), smoothstep( 0.80 - e, 0.80 + e, is ) * 0.7 * ku ); if ( vS.w > 0.5 ) { float ic = 1.0 - smoothstep( 8.5, 11.2, vS.z ); float kay = smoothstep( 0.10, 0.22, sin( a * 9.0 + 1.1 * sin( a * 4.0 ) + 1.2 + 3.14159 ) + 0.35 * sin( a * 5.0 + 2.6 + 3.14159 ) - 0.25 ) * smoothstep( 11.0, 11.6, vS.z ); lc = mix( lc, k * vec3( 0.62, 0.50, 0.62 ), kay ); lc = mix( lc, vec3( 1.0, 0.93, 0.60 ), ic ); lc *= 1.0 + 0.6 * ic * ( 0.4 + uD.w ); } c = mix( c, lc * ( 1.0 + 0.35 * uD.w ), lv ); kor = max( kor, lv ); }
      /* ================= YÜZ ================= */
      if ( vS.w < 0.5 && yuzM( a, h ) > 0.01 ) {
        vec2 m = vec2( abs( f.x ), h ); float yon = sign( f.x );
        /* yanak: sıcak kızarıklık + tarama */
        vec2 y = ( m - vec2( 14.6 + 1.6 * uB.x, 20.6 + 0.8 * uB.y - 1.6 * uB.x ) ) / ( 4.9 + 3.1 * uB.x ); float yl = length( y ), pyy = px / 4.9; float kz = ( 1.0 - smoothstep( 0.96, 0.98 + pyy, yl ) ) * clamp( uD.z, 0.0, 1.2 );
        c = mix( c, mix( vec3( 0.66, 0.34, 0.60 ), vec3( 0.86, 0.44, 0.62 ), smoothstep( 0.30 - e, 0.30 + e, is ) ), kz * 0.72 ); c = mix( c, vec3( 0.96, 0.66, 0.76 ), kz * ( 1.0 - smoothstep( 0.20, 0.23 + pyy, length( ( y - vec2( -0.25, 0.42 ) ) * vec2( 0.7, 1.3 ) ) ) ) * 0.75 );
        c = mix( c, INK, ( 1.0 - smoothstep( 0.035 / ( 1.0 + 1.5 * uB.x ), 0.055 / ( 1.0 + 1.5 * uB.x ) + pyy, abs( yl - 1.0 ) ) ) * 0.7 * smoothstep( 0.75, 0.35, y.y ) );
        float tr = abs( fract( ( m.x + m.y * 0.55 ) / 1.9 ) - 0.5 ) * 1.9; c = mix( c, vec3( 0.80, 0.26, 0.28 ), kz * ( 1.0 - smoothstep( 0.10, 0.18 + px * 0.6, tr ) ) * step( abs( y.y + 0.25 ), 0.28 ) * step( yl, 0.8 ) * 0.45 * ( 1.0 - smoothstep( 0.4, 1.0, px ) ) );
        /* ağız */
        vec2 q = f - vec2( 0.0, 19.0 ); float w = uB.w, xn = q.x / w, x2 = xn * xn, kv = sqrt( max( 1.0 - x2, 0.0 ) ), yc = 2.6 * uB.y * x2 - 1.2 * uB.y, ust = yc + uB.z * 1.3 * kv, alt = yc - uB.z * 7.4 * kv; float kl = ( 0.62 - 0.30 * x2 ) + lp * 0.35;
        float ic = min( ust - q.y, q.y - alt ), di = abs( xn ) < 1.0 ? ic : -( abs( q.x ) - w ) - abs( q.y - yc ); if ( uB.z > 0.02 && di > 0.0 ) { vec3 mi = mix( vec3( 0.26, 0.05, 0.16 ), vec3( 0.42, 0.08, 0.16 ), smoothstep( 0.2, 0.9, ( ust - q.y ) / max( ust - alt, 0.1 ) ) );
          vec2 dl = ( q - vec2( 0.0, alt + 0.2 ) ) / vec2( w * 0.62, 3.2 * uB.z + 0.2 ); mi = mix( mi, vec3( 0.98, 0.42, 0.36 ), 1.0 - smoothstep( 0.95, 1.0 + px * 0.2, length( dl ) ) ); mi = mix( mi, vec3( 1.0, 0.62, 0.50 ), 1.0 - smoothstep( 0.55, 0.6 + px * 0.2, length( dl - vec2( -0.1, 0.25 ) ) ) );
          float ds = max( abs( abs( q.x ) - 1.75 ) - 1.45, ( ust - q.y ) - 1.9 ); mi = mix( mi, vec3( 1.0, 0.95, 0.84 ), ( 1.0 - smoothstep( 0.0, px, ds ) ) * smoothstep( 0.35, 0.6, uB.y ) * smoothstep( 0.3, 0.55, uB.z ) ); c = mi + vec3( 0.7, 0.28, 0.05 ) * uD.w * 0.35; }
        float ln = abs( xn ) < 1.02 ? min( abs( q.y - ust ), abs( q.y - alt ) ) : 9.0; if ( uB.z < 0.05 ) ln = abs( xn ) < 1.02 ? abs( q.y - yc ) : 9.0; c = mix( c, INK * 0.8, 1.0 - smoothstep( kl - lp * 0.6, kl + lp * 0.4, ln ) );
        vec2 gz = vec2( abs( q.x ) - w - 0.2, q.y - 1.4 * uB.y ); float gd = abs( length( gz + vec2( 1.7, 0.0 ) ) - 2.2 ); c = mix( c, INK, ( 1.0 - smoothstep( 0.22, 0.34 + lp, gd ) ) * step( 0.0, gz.x + 0.6 ) * step( abs( gz.y ), 1.7 ) * 0.8 * smoothstep( 0.1, 0.5, uB.y ) );
        /* göz */
        vec2 g = gozK( m ); float gl = length( g ), gp = px / GR; vec2 gb = vec2( g.x * yon, g.y );
        if ( gl < 1.36 + gp ) { { float hk = smoothstep( 1.0, 1.02, gl ) * ( 1.0 - smoothstep( 1.20, 1.20 + gp, gl + 0.02 * sin( atan( g.y, g.x ) * 7.0 ) ) ); c = mix( c, c * 1.10 + vec3( 0.03, 0.02, 0.05 ), hk ); float bo = abs( fract( atan( g.y, g.x ) * 1.43 + 0.2 ) - 0.5 ); c = mix( c, INK, hk * ( 1.0 - smoothstep( 0.02, 0.04 + gp, bo ) ) * 0.55 ); c = mix( c, INK, ( 1.0 - smoothstep( 0.025, 0.045 + gp * 1.2, abs( gl - 1.22 ) ) ) * mix( 0.30, 0.8, smoothstep( 0.05, 0.5, uA.x ) ) ); }
          float uk = ustK( g.x ), ak = altK( g.x ), du = uk - g.y, da = g.y - ak, dn = min( du, da ); float ac_ = smoothstep( 0.05, 0.16, uA.x ) * ( 1.0 - smoothstep( 0.72, 0.86, uA.y ) ); vec2 b0 = gb - vec2( uC.x * 0.34 - 0.15 * yon, uC.y * 0.30 ); float bi = length( b0 );
          vec3 go = mix( vec3( 1.0, 0.965, 0.87 ), vec3( 0.84, 0.76, 0.86 ), smoothstep( 0.30, 0.22, du ) * 0.9 ); go = mix( go, vec3( 0.86, 0.74, 0.80 ), smoothstep( 0.80, 0.86, gl ) );
          vec3 ir = mix( vec3( 0.98, 0.58, 0.12 ), vec3( 1.0, 0.84, 0.30 ), smoothstep( 0.10, -0.30, b0.y ) ); ir = mix( ir, vec3( 0.78, 0.30, 0.10 ), step( 0.50, bi ) ); ir *= 0.93 + 0.10 * step( 0.0, sin( atan( b0.y, b0.x ) * 15.0 ) ) * step( 0.30, bi );
          go = mix( go, ir, 1.0 - smoothstep( 0.58, 0.58 + gp, bi ) ); go = mix( go, INK * 0.55, 1.0 - smoothstep( 0.035, 0.05 + gp, abs( bi - 0.60 ) ) ); go = mix( go, INK * 0.40, 1.0 - smoothstep( 0.42, 0.42 + gp, bi ) );
          go = mix( go, vec3( 1.0 ), 1.0 - smoothstep( 0.19, 0.19 + gp, length( b0 - vec2( -0.18, 0.22 ) ) ) ); go = mix( go, vec3( 1.0, 0.93, 0.80 ), 1.0 - smoothstep( 0.08, 0.08 + gp, length( b0 - vec2( 0.22, -0.20 ) ) ) );
          vec3 kc = c; if ( gl < 1.0 ) { kc = c * vec3( 1.12, 1.06, 1.10 ) + 0.03; float kv2 = abs( g.y - ( mix( 0.62, 1.4, uA.x ) - 0.35 * g.x * g.x ) ); kc = mix( kc, INK, ( 1.0 - smoothstep( 0.02, 0.035 + gp, kv2 ) ) * 0.5 ); }
          vec3 gc = mix( kc, go, smoothstep( -gp, gp, dn ) * ac_ ); gc = mix( gc, INK * 0.7, ( 1.0 - smoothstep( 0.075, 0.09 + gp * 1.2, abs( du ) ) ) * step( ak, g.y + 0.1 ) * ( 1.0 - smoothstep( 0.66, 0.80, uA.y ) ) ); gc = mix( gc, INK * 0.8, ( 1.0 - smoothstep( 0.05 + 0.04 * uA.y, 0.065 + 0.045 * uA.y + gp * 1.2, abs( da ) ) ) * max( step( g.y - 0.1, uk ), step( 0.7, uA.y ) ) * smoothstep( 0.05, 0.3, uA.y + 0.25 ) );
          c = mix( c, gc, 1.0 - smoothstep( 0.99, 0.99 + gp, gl ) ); c = mix( c, INK * 0.85, ( 1.0 - smoothstep( 0.05, 0.07 + gp * 1.2, abs( gl - 1.0 ) ) ) * mix( 0.45, 0.95, smoothstep( 0.05, 0.5, uA.x ) ) ); if ( gl < 1.0 ) kor = max( kor, 0.35 * smoothstep( -gp, gp, dn ) * ac_ );
        }
        /* yosunlu kaş */
        vec2 s = m - ( KAS + vec2( 0.0, 2.4 * uA.z ) ); s.y -= uA.w * s.x * 0.58 - 0.045 * s.x * s.x; float kd = length( vec2( max( abs( s.x ) - 3.9, 0.0 ), s.y * ( 1.15 + 0.05 * s.x ) ) ) - 1.55 - 0.26 * sin( s.x * 3.6 + yon ) - 0.12 * sin( s.x * 8.0 );
        vec3 yo = mix( vec3( 0.19, 0.43, 0.34 ), vec3( 0.40, 0.68, 0.33 ), smoothstep( -0.1, 0.1 + px, s.y + 0.35 * sin( s.x * 3.0 ) - 0.1 ) ); yo = mix( yo, vec3( 0.68, 0.88, 0.42 ), smoothstep( 0.75, 0.85 + px, s.y + 0.25 * sin( s.x * 5.0 ) ) ); c = mix( c, INK * 0.8, 1.0 - smoothstep( 0.42, 0.55 + lp, kd ) ); c = mix( c, yo, 1.0 - smoothstep( 0.0, px, kd ) );
      }
      /* dış hat */
      float kn = dot( N, V ); if ( vS.w < 0.5 ) c = mix( c, INK, ( 1.0 - smoothstep( 0.05, 0.13, kn ) ) * 0.55 * ( 1.0 - kor ) );
      gl_FragColor = vec4( bitis( c, kor, N, h ), 1.0 );
      #include <colorspace_fragment>
    }`;

  /* ---------- JS'teki eşi (yüzsüz) ---------- */
  function RP(h) { var r = h < 0 ? 42 - 0.70 * h + 0.075 * Math.pow(-h, 1.6) : 12 + 30 * Math.pow(kis(1 - h / 58, 0, 1), 1.35), q = (h - 25) / 15; return r + 3.4 * Math.exp(-q * q); }
  function sirt(a, h) { return Math.sin(a * 7 + 0.6 + h * 0.05) * 0.6 + Math.sin(a * 16 - h * 0.06) * 0.28 + Math.sin(a * 29 + h * 0.08) * 0.14; }
  function RY(a, h) { return RP(h) + sirt(a, h) * (0.55 + 0.045 * RP(h)); }

  /* ---------- kurulum ---------- */
  var agac, bulut, hale, tikac, halka, HU;
  function dagGeo() {
    var A = [], H = [], i, j, nO = B3 ? (PC ? 150 : 74) : PC ? 90 : 52, nY = B3 ? (PC ? 96 : 46) : PC ? 56 : 34;
    for (i = 0; i < nO; i++) A.push(-1.12 + 2.24 * i / nO); for (i = 0; i <= nY; i++) A.push(1.12 + (2 * PI - 2.24) * i / nY);   // önde sık
    A = A.map(function (a) { return a > PI ? a - 2 * PI : a; });
    var alt = B3 ? (PC ? 26 : 12) : 6, g0 = B3 ? (PC ? 78 : 38) : PC ? 48 : 28;
    for (i = 0; i < alt; i++) H.push([-70 * Math.pow(1 - i / alt, 1.35), 0, 0, 0, 1]); for (i = 0; i < 5; i++) H.push([i * 1.6, 0, 0, 0, 1]); for (i = 0; i <= g0; i++) H.push([8 + 44 * i / g0, 0, 0, 0, 1]);
    H.push([53.5, 0.3, 0, 0.1, 1], [55, 0.9, 0, 0.5, 1], [56.4, 1.5, 0, 0.3, 1]);
    [[14.1, 57.4, 0, 1], [13.9, 58.6, -0.6, 0.9], [13.1, 59.4, -1, 0.3], [12.0, 59.3, -1, -0.5], [11.2, 58.2, -0.4, -1], [10.7, 56, -0.2, -1], [9.8, 53.5, -0.5, -1], [6, 52, -1, -0.2], [0.05, 51.6, -1, 0]].forEach(function (q) { H.push([q[1], q[0], 1, q[2], q[3]]); });
    var W = A.length, P = [], T = [], I = [];
    for (i = 0; i < H.length; i++) for (j = 0; j < W; j++) { P.push(A[j], H[i][0], H[i][1], H[i][2]); T.push(H[i][3], H[i][4]); }
    for (i = 0; i < H.length - 1; i++) for (j = 0; j < W - 1; j++) { var o = i * W + j; if (A[j + 1] < A[j] - 1) continue; I.push(o, o + 1, o + W, o + 1, o + W + 1, o + W); }
    var dik = A.findIndex(function (a, k) { return k && a < A[k - 1] - 1; }); // arkadaki dikiş: açı +π → -π; aradaki şerit ayrı köşelerle kapanır
    if (dik > 0) { var n0 = P.length / 4; for (i = 0; i < H.length; i++) { P.push(A[dik - 1], H[i][0], H[i][1], H[i][2], A[dik] + 2 * PI, H[i][0], H[i][1], H[i][2]); T.push(H[i][3], H[i][4], H[i][3], H[i][4]); if (i < H.length - 1) { o = n0 + i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(P, 4)); g.setAttribute('aE', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g;
  }
  function malz(ad, vs, fs, o) { return new THREE.ShaderMaterial(Object.assign({ name: ad, uniforms: U, vertexShader: vs, fragmentShader: fs, toneMapped: false, fog: false }, o || {})); }
  function tak(g, m, sira) { var o = new THREE.Mesh(g, m); o.name = m.name; o.frustumCulled = false; o.renderOrder = sira || 0; G.grup.add(o); return o; }
  function topak(L) { // [x,y,z, rx,ry,rz, renk no, ayrıntı | 'k'] yuvarlaklarını birleştirir
    return THREE.BufferGeometryUtils.mergeGeometries(L.map(function (q) { var g = q[7] === 'k' ? new THREE.CylinderGeometry(0.7, 1, 2, 5, 1, true) : new THREE.IcosahedronGeometry(1, q[7] || 1); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); var n = g.attributes.position.count, k = new Float32Array(n).fill(q[6]); if (q[7] !== 'k') g.setAttribute('normal', g.attributes.position.clone()); g.scale(q[3], q[4], q[5]); g.translate(q[0], q[1], q[2]); g.setAttribute('aK', new THREE.BufferAttribute(k, 1)); return g; }), false);
  }
  function kopya(g0) { var g = new THREE.InstancedBufferGeometry(); ['position', 'normal', 'aK'].forEach(function (k) { g.setAttribute(k, g0.attributes[k]); }); return g; }
  var EK_KOSE = BICIM + 'attribute vec4 aM; attribute float aK; varying vec3 vN; varying vec3 vP; varying float vK; varying float vH; varying vec3 vW;\n'; // aM: yer, boy

  function agacKur() {
    var g = kopya(topak([[0, 0.7, 0, 0.16, 0.8, 0.16, 0, 'k'], [0, 1.9, 0, 0.95, 0.55, 0.95, 1, 1], [0.12, 2.65, 0.05, 0.68, 0.45, 0.68, 2, 1]])), r = DV.rasgele(77), L = [], n = B3 ? (PC ? 260 : 95) : 40, dene = 0;
    while (L.length < n * 4 && dene++ < 6000) { var a = (r() * 2 - 1) * PI, h = -38 + r() * 50, oba = Math.sin(a * 6 + h * 0.13) + Math.sin(a * 11 - h * 0.2 + 1); if (oba < 0.2) continue; if (h > 2.5 && Math.abs(a) < 1.15) continue; if (h > -14 && Math.abs(a) < 0.42) continue; /* terasın içi; kuyruğun vurduğu yer boş */ if (h > 4 && r() < 0.6) continue;
      var R = RY(a, h) - 0.5; L.push(Math.sin(a) * R, h - 0.3, Math.cos(a) * R, 1.0 + r() * 0.9 + kis(-h, 0, 30) * 0.03); }
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = L.length / 4;
    agac = tak(g, malz('yd_agac', EK_KOSE + 'void main(){ vec3 p = position * aM.w; vP = position; vN = normal; vK = aK + ( fract( aM.x * 3.7 ) > 0.72 && aK > 0.5 ? 2.0 : 0.0 ); vec3 q = aM.xyz + p; float u = clamp( q.y / 58.0, 0.0, 1.0 ); q.y += u * uC.w * 4.6; q.z += EGIK * pow( u, 1.3 ); vH = aM.y; vec4 w = modelMatrix * vec4( q, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      ISIK + 'varying vec3 vN, vP, vW; varying float vK, vH; void main(){ vec3 N = normalize( vN ); float l = dot( N, ANA ); vec3 c = vK < 0.5 ? vec3( 0.55, 0.32, 0.30 ) : vK < 1.5 ? vec3( 0.36, 0.66, 0.34 ) : vK < 2.5 ? vec3( 0.52, 0.80, 0.38 ) : vK < 3.5 ? vec3( 0.92, 0.58, 0.72 ) : vec3( 1.0, 0.72, 0.80 ); c *= mix( vec3( 0.55, 0.52, 0.78 ), vec3( 1.0 ), smoothstep( 0.05, 0.12, l ) ); c = mix( c, c * 1.12 + 0.05, smoothstep( 0.72, 0.78, l ) ); float k = dot( N, normalize( cameraPosition - vW ) ); c = mix( c, INK, ( 1.0 - smoothstep( 0.22, 0.34, k ) ) * 0.7 ); gl_FragColor = vec4( bitis( c, 0.0, N, vH ), 0.6667 );\n#include <colorspace_fragment>\n}'), 0);
  }
  function bulutKur() { // omuzlarda bulut kuşağı: arkada ve yanlarda, yüzü hiç örtmez
    var az = PC ? 2 : 1, g = kopya(topak([[0, 0, 0, 3.2, 1.7, 2.4, 0, 2], [2.8, -0.2, 0.3, 2.3, 1.2, 1.8, 0, az], [-2.9, -0.25, 0.2, 2.4, 1.15, 1.9, 0, az], [1.2, 0.9, 0, 1.9, 1.3, 1.6, 0, 2], [-1.4, 0.75, 0.3, 1.7, 1.1, 1.5, 0, az]])), L = [], r = DV.rasgele(9), i, n = 11;
    for (i = 0; i < n; i++) L.push(1.40 + (2 * PI - 2.80) * i / (n - 1), i === 0 ? 33 : i === n - 1 ? 27 : 30 + 7 * Math.sin(i * 2.3) + r() * 3, 5 + r() * 4, 1.5 + r() * 1.0);
    if (B3) { [[-0.62, 1, 6, 2.2], [0.05, -4, 9, 2.6], [0.70, 2, 7, 2.0]].forEach(function (q) { L.push(q[0], q[1], q[2], -q[3]); }); n += 3; } // boyu eksi: yalnız uzaktayken eteğin önünde, yaklaşınca küçülüp dağılır
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = n;
    bulut = tak(g, malz('yd_bulut', EK_KOSE + 'uniform vec4 uPus; void main(){ float a = aM.x + 0.10 * sin( uT * 0.06 + aM.y ), R = RP( aM.y ) + aM.z; float c = cos( a ), s = sin( a ); vec3 p = position * ( aM.w < 0.0 ? - aM.w * ( 1.0 - smoothstep( 0.0, 0.35, uPus.w ) ) : aM.w ) * ( 1.0 + 0.03 * sin( uT * 0.8 + aM.x * 5.0 ) ); p = vec3( p.x * c + p.z * s, p.y, - p.x * s + p.z * c ); vN = normalize( vec3( normal.x * c + normal.z * s, normal.y * 1.6, - normal.x * s + normal.z * c ) ); vP = position; vK = aK; vH = 20.0; vec3 q = vec3( s * R, aM.y + 0.5 * sin( uT * 0.35 + aM.x * 3.0 ), c * R + 5.0 ) + p; vec4 w = modelMatrix * vec4( q, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      'uniform vec3 uBulA, uBulG;\n' + ISIK + 'varying vec3 vN, vP, vW; varying float vK, vH; void main(){ vec3 N = normalize( vN ); float l = dot( N, normalize( vec3( 0.3, 0.8, 0.4 ) ) ) + 0.45 * vP.y / 1.6; vec3 c = mix( uBulG, uBulA, smoothstep( -0.75, 0.35, l ) ); c += uPL * 0.35; c = mix( c, uSisRenk, uPus.x ); float k = dot( N, normalize( cameraPosition - vW ) ); c = mix( c, uBulG * 0.72, ( 1.0 - smoothstep( 0.10, 0.20, k ) ) * 0.35 ); gl_FragColor = vec4( c, 0.6667 );\n#include <colorspace_fragment>\n}', { uniforms: Object.assign({ uBulA: GU.uBulA, uBulG: GU.uBulG }, U) }), 1);
  }
  function haleKur() {
    var m = malz('yd_hale', 'uniform vec4 uHal; varying vec2 vQ; void main(){ vQ = position.xy; float s = length( modelMatrix[0].xyz ); vec4 p = viewMatrix * vec4( modelMatrix[3].xyz + vec3( 0.0, 60.0 * s, 13.0 * s ), 1.0 ); p.xy += position.xy * uHal.x * s * vec2( 1.0, 0.8 ); gl_Position = projectionMatrix * p; }',
      'uniform vec4 uHal; varying vec2 vQ; void main(){ float a = max( 0.0, 1.0 - length( vQ ) ); a = a * a * ( 0.55 + 0.45 * a ); gl_FragColor = vec4( mix( vec3( 1.0, 0.40, 0.12 ), vec3( 1.0, 0.80, 0.38 ), a ), a * uHal.y );\n#include <colorspace_fragment>\n}',
      { uniforms: { uHal: { value: new THREE.Vector4(30, 0.3, 0, 0) } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); hale = tak(new THREE.PlaneGeometry(2, 2), m, 7);
  }
  function tikacKur() { // ağza sıkışmış yuvarlak kaya: serin mavi-gri, tepesinde yosun ve bir çiçek
    var g = new THREE.IcosahedronGeometry(1, PC ? 8 : 4), p = g.attributes.position, i, L; g.deleteAttribute('uv'); g.deleteAttribute('normal');
    for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.05 * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7) + 0.045 * Math.sin(y * 4 + x * 2.3); p.setXYZ(i, x * k * 8.4, y * k * 7.6, z * k * 8.2); }   // aşağıda 1,36 kat büyütülür
    g = THREE.BufferGeometryUtils.mergeVertices(g, 1e-3); g.computeVertexNormals(); g = g.toNonIndexed(); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
    L = topak([[0.6, 7.3, 1.2, 3.4, 0.9, 2.8, 1, 2], [-2.2, 6.9, 0.8, 2.0, 0.8, 1.9, 1, 2], [2.9, 6.4, 1.9, 1.5, 0.7, 1.4, 1, 1], [0.8, 8.9, 1.8, 0.13, 1.1, 0.13, 1, 1], [0.8, 10.2, 2.0, 0.42, 0.42, 0.32, 3, 1], [1.5, 10.2, 1.9, 0.45, 0.4, 0.25, 2, 1], [0.1, 10.2, 1.9, 0.45, 0.4, 0.25, 2, 1], [0.8, 10.9, 1.9, 0.4, 0.45, 0.25, 2, 1], [0.8, 9.5, 1.9, 0.4, 0.45, 0.25, 2, 1]]);
    g = THREE.BufferGeometryUtils.mergeGeometries([g, L], false);
    g.scale(1.36, 1.36, 1.36); tikac = tak(g, malz('yd_tikac', 'attribute float aK; varying vec3 vN, vP, vW; varying float vK; void main(){ vP = position / 1.36; vK = aK; vN = normalize( mat3( modelMatrix ) * normal ); vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      'uniform float uT; uniform vec4 uD;\n' + GUR + ISIK + 'varying vec3 vN, vP, vW; varying float vK; void main(){ vec3 N = normalize( vN ); float l = dot( N, ANA ), n = gn( vP.xy * 0.35 + vP.z * 0.2 ), kor = 0.0; vec3 c = vK < 0.5 ? mix( vec3( 0.80, 0.88, 0.94 ), vec3( 0.93, 0.97, 0.98 ), smoothstep( 0.45, 0.50, n ) ) : vK < 1.5 ? vec3( 0.46, 0.76, 0.36 ) : vK < 2.5 ? vec3( 1.0, 0.84, 0.30 ) : vec3( 1.0, 0.50, 0.32 );' +
      ' if ( vK < 0.5 ) { float s = abs( sin( vP.y * 0.9 + 0.8 * sin( vP.x * 0.5 ) + n ) ); c = mix( c, c * 1.10 + 0.03, 1.0 - smoothstep( 0.10, 0.20, s ) ); float z = gn( vP.xy * 0.55 + vec2( vP.z * 0.4, 0.0 ) ); c = mix( c, INK, ( 1.0 - smoothstep( 0.0, fwidth( z ) + 0.012, abs( z - 0.52 ) ) ) * 0.55 * step( 0.45, gn( vP.xz * 0.3 + 5.0 ) ) ); }' +
      ' c *= mix( vec3( 0.52, 0.46, 0.74 ), vec3( 0.82, 0.78, 0.92 ), smoothstep( -0.02, 0.04, l ) ) * mix( vec3( 1.0 ), vec3( 1.22, 1.28, 1.09 ), smoothstep( 0.42, 0.48, l ) ); float al = smoothstep( 1.0, -5.0, vP.y ) * step( vK, 0.5 ); c = mix( c, vec3( 1.0, 0.50, 0.20 ), al * ( 0.55 + 0.3 * uD.w ) * smoothstep( 0.1, -0.5, N.y ) ); kor = al * 0.5; float k = dot( N, normalize( cameraPosition - vW ) ); c = mix( c, INK, ( 1.0 - smoothstep( 0.16, 0.27, k ) ) * 0.85 ); gl_FragColor = vec4( bitis( c, kor, N, 60.0 ), 1.0 );\n#include <colorspace_fragment>\n}'), 0);
  }
  /* 1.-2. bölüm: patlama.js yok; halka dumanı ve horultu pofları burada (tek çizim) */
  function halkaKur() {
    var g = kopya(topak([[0, 0, 0, 1, 1, 1, 0, 2]])), L = [], i; for (i = 0; i < 16; i++) L.push(i / 16 * 2 * PI, 0.85 + 0.3 * Math.abs(Math.sin(i * 2.4)), 0, i); for (i = 0; i < 4; i++) L.push(0, 1, 1, i / 4);
    g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = 20; HU = Object.assign({ uH: { value: new THREE.Vector4(9, 1, 1, 0) }, uBulA: GU.uBulA, uBulG: GU.uBulG }, U);
    halka = tak(g, malz('yd_halka', EK_KOSE + 'uniform vec4 uH; varying float vS; void main(){ vec3 c; float b; vN = normal; if ( aM.z < 0.5 ) { float t = max( uH.x, 0.0 ), e = 1.0 - exp( - t * 0.8 ), R = 7.0 + 17.0 * e; b = ( 2.6 + 2.4 * e ) * aM.y * smoothstep( 0.0, 0.4, t ); vS = 1.0 - smoothstep( 3.2, 5.0, t ); c = vec3( cos( aM.x ) * R, 60.0 + 30.0 * e + 2.0 * t + sin( aM.x ) * R * 0.30, sin( aM.x ) * R * 0.9 + 14.0 ); if ( t > 5.0 ) b = 0.0; } else { float f = fract( uT / 7.0 + aM.w ); b = ( 1.6 + 4.0 * f ) * smoothstep( 0.0, 0.15, f ) * uH.y; vS = 1.0 - smoothstep( 0.62, 1.0, f ); b *= 0.35 + 0.65 * vS; c = vec3( f * f * 20.0 + sin( aM.w * 9.0 ) * 2.0, 60.0 + f * 34.0, 14.0 ); } vK = 0.0; vP = position; vH = 60.0; vec4 w = modelMatrix * vec4( c + position * b, 1.0 ); vW = w.xyz; gl_Position = b < 0.01 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : projectionMatrix * viewMatrix * w; }',
      'uniform vec3 uBulA, uBulG;\n' + ISIK + 'varying vec3 vN, vP, vW; varying float vK, vH, vS; void main(){ if ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) >= vS ) discard; vec3 N = normalize( vN ); float l = dot( N, normalize( vec3( 0.3, 0.8, 0.4 ) ) ); vec3 c = mix( uBulG * vec3( 1.0, 0.86, 0.90 ), uBulA * vec3( 1.0, 0.95, 0.92 ), smoothstep( -0.02, 0.10, l ) ); float k = dot( N, normalize( cameraPosition - vW ) ); c = mix( c, uBulG * 0.6, ( 1.0 - smoothstep( 0.14, 0.28, k ) ) * 0.55 ); gl_FragColor = vec4( mix( c, uSisRenk, uPus.x * 0.7 ), 0.6667 );\n#include <colorspace_fragment>\n}', { uniforms: HU }), 2);
  }

  /* ---------- hâller ---------- */
  /*            kapak alt  kaş  kaşE yanak gülüş aç   en   şiş  kız  par  nefes hızı */
  var HAL = { uyku: [0.02, 0.0, -0.35, 0.10, 0.05, B3 ? 0.15 : 0.55, 0.0, 5.6, 0, 0.55, 0.05, 1.4], dert: [0.90, 0.12, 0.75, -1.25, 0.32, -0.75, 0.10, 2.9, 0.15, 0.8, 0.30, 2.4], bak: [0.93, 0.0, 0.25, -0.65, 0.10, -0.32, 0.0, 3.8, 0, 0.6, 0.10, 1.5], hik: [0.98, 0.0, 1.0, -0.25, 0.75, 0.05, 0.62, 3.6, 0.55, 0.9, 0.8, 1],
    gidik: [0.60, 0.92, 0.75, -0.35, 0.45, 0.30, 0.50, 4.6, 0.1, 1.0, 0.35, 3.2], sis: [0.95, 0.12, 0.70, -0.30, 1.45, -0.30, 0.0, 2.2, 1.0, 1.2, 0.55, 2.2], hapsir1: [0.30, 0.30, 1.05, 0.70, 0.9, -0.2, 0.55, 4.6, 0.8, 1.1, 0.7, 1], hapsir2: [0.0, 0.55, -0.45, -0.75, 0.15, 0.1, 1.15, 5.4, -0.5, 1.1, 1.3, 1],
    patla: [1.0, 0.0, 1.05, 0.10, 0.2, 1.15, 1.0, 7.8, 0, 1.0, 1.0, 2.0], rahat: [0.74, 0.42, 0.35, 0.15, 0.2, 1.2, 0.16, 7.4, 0, 0.9, 0.25, 0.9] };
  var P = HAL.uyku.slice(), H = { ad: 'uyku', temel: 'uyku', t: 0, sn: 0, guc: 0.6, vur: 1 }, hv = { x: 0, v: 0 }, sal = { x: 0, v: 0 }, kir = { t: 3, k: 0 }, ne = 0, bx = 0, by = 0, hedef = null, isi = 0;
  function gir(ad, sn) { H.ad = ad; H.t = 0; H.sn = sn || 0; G.ad = G.durum = ad.replace(/\d$/, ''); if (ad === 'hapsir2') hv.v = -14;
    if (ad === 'gidik' || ad === 'sis' || ad === 'rahat') ses(ad, 1); else if (ad === 'hapsir1' && sn > 1) { ses('ha1', 0.7); H.ha2 = 0; } }
  var SES = { tur: '', guc: 0 }, horT = 0; function ses(tur, guc) { SES.tur = tur; SES.guc = guc; DV.olay('dagSes', SES); }   // ses.js dinler
  function hal(ad, sn) {
    if (ad === 'hapsir') { gir('hapsir1', sn || 1.9); return; } if (!HAL[ad]) return; if (ad === 'hik') { hikir(0.5); return; }
    if (/^(uyku|bak|rahat|patla|sis)$/.test(ad)) H.temel = ad; gir(ad, sn || (ad === 'gidik' ? 2.3 : 0));
  }
  function hikir(g) { if (H.ad === 'hik' && H.t < 0.35) { H.guc = Math.max(H.guc, g); return; } H.guc = g; if (/^(hapsir|patla)/.test(H.ad)) { hv.v += 3 * g; return; } if (H.ad === 'sis') { hv.v += 6 * g; isi = Math.max(isi, 0.7); return; } gir('hik', 1.0 + 0.5 * g); H.vur = 0; if (HU) HU.uH.value.x = -0.28; }
  function yaylar(dt) { hv.v += (-hv.x * 95 - hv.v * 6.2) * dt; hv.x += hv.v * dt; sal.v += (-sal.x * 60 - sal.v * 2.6) * dt; sal.x += sal.v * dt; }
  var ANAHTAR = [9, 9, 7, 7, 8, 7, 9, 8, 6, 3, 4, 2];
  function yuzGuncelle(dt, t) {
    H.t += dt; if (H.sn && H.t > H.sn) { if (H.ad === 'hapsir1') gir('hapsir2', 0.9); else if (H.ad === 'hik' && B !== 1 && /^(bak|uyku)$/.test(H.temel)) gir('dert', B3 ? 2.8 : 2.2); else gir(H.temel, 0); }
    var q = HAL[H.ad], i, o = D.oyuncu, g = H.guc;
    for (i = 0; i < 12; i++) { var h = q[i]; if (H.ad === 'hik') { if (H.t < 0.22) h = i === 6 ? 0 : i === 7 ? 3 : i === 4 ? 0.7 + 0.9 * g : i === 8 ? 0.4 + 0.7 * g : h; else if (i === 4 || i === 8) h = 0.15; } P[i] = yaklas(P[i], h, ANAHTAR[i] * (H.ad === 'hik' || H.ad === 'hapsir2' ? 2.2 : 1), dt); }
    if (H.ad === 'hik' && !H.vur && H.t > 0.22) { H.vur = 1; hv.v += 6 + 9 * g; isi = Math.max(isi, 0.35 + 0.65 * g); if (B3) TK.v += 5 + 6 * g; }
    if (H.ad === 'gidik') sal.v += Math.sin(H.t * 15) * 26 * dt * (1 - yum(1.6, 2.3, H.t));
    if (H.ad === 'dert') { var so = 1 - yum(1.9, 2.7, H.t); if (B3) { TK.sv += Math.sin(H.t * 9) * 13 * so * dt; TK.v += Math.sin(H.t * 18) * 26 * so * dt; } sal.v += Math.sin(H.t * 9) * 3 * so * dt; }
    if (H.ad === 'hapsir1') { hv.x = yaklas(hv.x, 0.45 + 0.25 * Math.sin(H.t * 7.5), 5, dt); hv.v = 0; }
    if (H.su > 0 && (H.su -= dt) <= 0) ses('hapsu', 1);
    if (H.ad === 'hapsir1' && H.sn > 1 && !H.ha2 && H.t > 0.95) { H.ha2 = 1; ses('ha2', 1); }
    yaylar(dt); ne += dt * P[11]; if (H.ad === 'uyku' && D.basladi && Math.floor(ne / (2 * PI) + 0.25) !== horT) { horT = Math.floor(ne / (2 * PI) + 0.25); ses('horul', B3 ? 1 : 0.5); } isi = yaklas(isi, 0, 1.5, dt);
    /* göz kırpma */
    kir.t -= dt; if (kir.t < 0) { kir.k = 1; kir.t = 2.6 + Math.abs(Math.sin(t * 7.3)) * 3.4; } kir.k = Math.max(0, kir.k - dt / (H.ad === 'bak' ? 0.42 : 0.24)); var kk = Math.sin(kir.k * PI); if (H.ad === 'uyku') kk = 0;
    /* bakış: Feza'ya; patlamada göğe */
    var A = G.grup, tx = 0, ty = 0; if (H.ad === 'patla') { tx = 0.35 * Math.sin(t * 0.9); ty = 0.85; } else { var h_ = hedef || o, dx = h_.x - A.position.x, dz = Math.max(20, h_.z - A.position.z), dy = h_.y - (A.position.y + 37 * G.olcek); tx = kis(dx / dz * 2.4, -0.9, 0.9); ty = kis(dy / dz * 1.1, -0.75, 0.4); if (!B3) tx = kis(tx, -0.3, 0.3); }
    bx = yaklas(bx, tx, 4, dt); by = yaklas(by, ty, 4, dt);
    var uy = H.ad === 'uyku', nf = Math.sin(ne); U.uA.value.set(kis(P[0] * (1 - kk), 0, 1), P[1] * (1 - 0.3 * kk), P[2] - 0.12 * kk + 0.05 * nf, P[3]); U.uB.value.set(P[4] + (uy ? 0.10 * nf : 0), P[5], P[6] + (uy ? 0.10 * Math.max(0, nf) : H.ad === 'gidik' ? 0.12 * Math.sin(H.t * 15) : 0), P[7]);
    U.uC.value.set(bx, by, P[8] + 0.05 * nf, kis(hv.x, -1, 1.5)); var pg = DV.patlama && DV.patlama.isik, pi = pg ? kis(pg.guc || 0, 0, 1.4) : 0; U.uD.value.set(kis(sal.x, -1, 1), nf * (uy ? 1.8 : 1), P[9], kis(P[10] + isi + pi * 0.5, 0, 1.6)); if (pg && pi > 0) U.uPL.value.set(pg.r * pi, pg.g * pi, pg.b * pi).multiplyScalar(0.8); else U.uPL.value.multiplyScalar(Math.exp(-3 * dt));
  }

  /* ---------- yer ---------- */
  var EGIK = 14, mS = null, XO = [], gp = new THREE.Vector3(), HIZA = 640;
  function onde(m) { return m < 665 ? kar(252, 240, yum(0, 600, m)) : Math.max(1, 905 - m); }   // dağın merkezi oyuncunun kaç metre önünde (hiç artmaz)
  function alcal(m) { return -kar(33, 0, yum(260, HIZA, m)); }                                      // uzaktayken biraz alçak: yüzü ekranın içinde kalsın
  function xOrt(m) { var i = kis((m + 40) / 10, 0, XO.length - 1.001), j = Math.floor(i); return kar(XO[j], XO[j + 1], i - j); }
  function yerlestir(dt, c) {
    var k = c.kamera.position, o = D.oyuncu, m, s, D_; if (mS === null || Math.abs(o.m - mS) > 25) mS = o.m; else if (dt) mS = yaklas(mS, o.m, 6, dt); m = mS;
    if (B3) { var M = m + onde(m); G.sabit = M >= 904.9; gp.set(G.sabit ? K.x : kar(xOrt(m), K.x, yum(520, 665, m)), DAG.taban + alcal(m), -Math.min(M, 905)); D_ = Math.min(Math.max(905 + k.z, 1), 500); }
    else if (B === 4) { var gecis = yum(8, 180, m); gp.set(k.x + 39 + 120 * gecis, k.y - 7 - 80 * gecis, k.z - 167 - 112 * gecis); D_ = 500; G.grup.visible = m < 160; }
    else { var az = B === 2 ? -0.24 : kar(0.03, -0.20, yum(60, 420, m)), d = B === 2 ? kar(390, 340, yum(0, 950, m)) : kar(350, 330, yum(0, 700, m)); gp.set(k.x + Math.sin(az) * d, k.y - (B === 2 ? 2 : kar(2, 13, yum(380, 500, m))), k.z - Math.cos(az) * d); D_ = 540; }
    s = G.sabit ? 1 : Math.max(1, D_ / Math.max(Math.hypot(gp.x - k.x, gp.z - k.z), 1));
    G.grup.scale.setScalar(s); G.grup.position.set(k.x + (gp.x - k.x) * s, k.y + (gp.y - k.y) * s, k.z + (gp.z - k.z) * s); G.grup.updateMatrixWorld(); G.olcek = s;
    var ya = B3 ? yum(640, 800, m) : 0; U.uEg.value = 0.12 + 0.36 * ya; U.uPus.value.set(B3 ? kar(0.07, 0.0, ya) : 0.26, B3 ? kar(0.75, 0.12, ya) : 0.7, 0, ya); ust(G.tepe, 58);
  }
  G.kameraya = function (c) { yerlestir(0, c); };   // çizimden hemen önce: o karenin kamerasına oturur
  function ust(v, h) { var u = kis(h / 58, 0, 1), p = G.grup.position, s = G.grup.scale.x, a = U.uD.value, c = U.uC.value; v.x = p.x + a.x * u * u * 5 * s; v.y = p.y + (h + u * (c.w * 4.6 + a.y * 0.55 + c.z * 1.2)) * s; v.z = p.z + EGIK * Math.pow(u, 1.3) * s; return v; }
  G.agiz = function (v) { return ust(v, 59); };
  G.goz = function (v) { ust(v, 37); v.z += (RP(37) + 4) * G.grup.scale.x; return v; };
  G.gobek = function (v) { ust(v, 9); v.z += (RP(9) + 1.6) * G.grup.scale.x; return v; };
  G.yuzeyR = function (y) { var h = y - DAG.taban; return RP(h) + EGIK * Math.pow(kis(h / 58, 0, 1), 1.3) + 2.6 * Math.exp(-Math.pow((h - 27) / 13, 2)) * yum(2, 7, h) + 1.6 * Math.exp(-Math.pow((h - 9.5) / 4, 2)); };
  G.EGIK = EGIK; G.hal = hal; G.bakis = function (x, y, z) { hedef = x === undefined ? null : { x: x, y: y, z: z }; };

  /* ---------- tıkaç: hoplar, sallanır; patlamada fırlar (yolu patlama.js'in iziyle aynı) ---------- */
  var TK = { t: 0, v: 0, ey: 0, sal: 0, sv: 0 }, tV = { x: 0, y: 0, z: 0 }; G.FIRLA = { asi: [0, 49, 38], yildiz: [58, 141, -14], t1: 0.30, t2: 1.20, t3: 2.20, k: 1.6, bas: 64.5 };
  /* fırlayış (e = kopuştan beri sn): t1'e dek bize doğru hoplar, t2'ye dek havada asılı döner, t3'te gökte yıldız olur. Yerler dağın kendi ölçüsünde (y 0 = 80) */
  function firla(e) {
    var F = G.FIRLA, A = F.asi, Q = F.yildiz, u, b, d, sc = 1, rx, rz;
    if (e < F.t1) { u = 1 - Math.pow(1 - e / F.t1, 2.2); b = Math.sin(u * PI) * 13; tikac.position.set(A[0] * u, F.bas + (A[1] + 1.2 - F.bas) * u + b, EGIK + (A[2] - EGIK) * u); rx = -2 * PI * u; rz = 0.5 * u; sc = 1 + 0.10 * Math.sin(u * PI); }
    else if (e < F.t2) { u = (e - F.t1) / (F.t2 - F.t1); d = yum(0.80, 1, u); tikac.position.set(A[0], A[1] + 1.2 * Math.cos(u * PI) - 1.6 * d, A[2] + 1.0 * d); rx = 0.45 * Math.sin(u * PI); rz = 0.5 + 1.5 * u; sc = 1 + 0.05 * Math.sin(u * PI) - 0.06 * d; }
    else { u = kis(e - F.t2, 0, 1); b = (1 - Math.exp(-F.k * u)) / (1 - Math.exp(-F.k)); tikac.position.set(A[0] + (Q[0] - A[0]) * b, A[1] - 2.8 + (Q[1] - A[1] + 2.8) * b, A[2] + 1 + (Q[2] - A[2] - 1) * b); rx = -7 * b; rz = 2 + 6 * b; sc = 0.94 * (1 - 0.62 * b) * (1 - yum(0.86, 1, u)); }
    tikac.rotation.set(rx, 0.3 * rz, rz); tikac.scale.setScalar(Math.max(0.001, sc)); tikac.visible = e < F.t3;
  }
  function tikacGuncelle(dt) {
    var T = G.tikac, F = G.FIRLA; ust(tV, 58); var p = G.grup.position, s = G.grup.scale.x, bx0 = (tV.x - p.x) / s, by0 = (tV.y - p.y) / s + 6.5 + P[8] * 0.8, b;
    if (T.hal === 'dur') { TK.v += (-TK.ey * 90 - TK.v * 6) * dt; TK.ey += TK.v * dt; if (TK.ey < -0.3) { TK.ey = -0.3; TK.v *= -0.3; } TK.sv += (-TK.sal * 70 - TK.sv * 3.2) * dt; TK.sal += TK.sv * dt; tikac.visible = true;
      tikac.position.set(bx0, by0 + TK.ey, EGIK); tikac.rotation.set(TK.sal * 0.35, 0, TK.sal + U.uD.value.x * 0.12); tikac.scale.set(1 - TK.ey * 0.03, 1 + TK.ey * 0.04, 1 - TK.ey * 0.03); }
    else { TK.t += dt; var e = TK.t - 0.35; if (e < 0) { b = Math.sin((e + 0.35) / 0.35 * PI); tikac.scale.set(1 + 0.12 * b, 1 - 0.16 * b, 1 + 0.12 * b); tikac.position.set(bx0, by0 - 1.4 * b, EGIK); tikac.rotation.set(0, 0, 0); } else firla(e); }
    T.x = p.x + tikac.position.x * s; T.y = p.y + tikac.position.y * s; T.z = p.z + tikac.position.z * s; T.r = 11 * s;
  }
  function sil() { H.guc = 0.6; hv.x = hv.v = sal.x = sal.v = isi = 0; TK.ey = TK.v = TK.sal = TK.sv = TK.t = 0; G.tikac.hal = 'dur'; mS = null; H.temel = B3 && D.oyuncu.m > 40 ? 'bak' : 'uyku'; gir(H.temel, 0); }

  DV.modul('yanardag', {
    kur: function (ctx) {
      Y = DV.yol; S = ctx.sahne; if (Y.DAG) DAG = Y.DAG; K = { x: B3 ? Y.egri(DAG.m) + (DAG.d || 0) : 0, z: -DAG.m }; for (var m = -40; m <= 960; m += 10) { var t = 0, w = 0; for (var q = -60; q <= 260; q += 20) { var g = Math.exp(-Math.pow((q - 90) / 95, 2)); t += Y.egri(m + q) * g; w += g; } XO.push(t / w); }
      G.grup = new THREE.Group(); G.grup.name = 'yanardag'; S.add(G.grup);
      tak(dagGeo(), malz('yd_dag', KOSE, PARCA), 0); agacKur(); bulutKur(); haleKur(); if (B3) tikacKur(); else halkaKur();
      if (B3 && DV.kati) DV.kati.ekle({ ad: 'yanardag', tur: 'dag', x: K.x, z: K.z, r: 41, y0: 60, y1: 138 });
      DV.on('hickirik', function (v) { if (B3 && H.temel === 'uyku') H.temel = 'bak'; hikir(v && v.guc !== undefined ? v.guc : 0.5); });
      DV.on('tikac', function (v) { var n = v.no || 1; TK.sv += (n === 2 ? -1 : 1) * (1.4 + n * 0.9); TK.v += 5 + n * 4; isi = Math.max(isi, 0.4 + 0.2 * n); H.temel = n === 1 ? 'bak' : 'sis'; if (n === 1) gir('gidik', 2.4); else if (n === 2) gir('sis', 0); else gir('hapsir1', 5); });
      DV.on('patlama', function (v) { if (v.faz === 'basla') { if (G.tikac.hal === 'dur') { G.tikac.hal = 'uctu'; TK.t = 0; } H.temel = 'patla'; gir('hapsir1', 0.33); H.su = 0.07; } else if (v.faz === 'bitti' && H.temel === 'patla') hal('rahat'); });
      DV.on('sahneIstek', function (v) { if (B3 && v && /^(sevinc|aileler|son3)$/.test(v.ad) && H.temel === 'patla') hal('rahat'); });
      ['isinla', 'sifirla', 'yeniden', 'baslikaDon'].forEach(function (a) { DV.on(a, sil); }); sil(); yerlestir(0.016, ctx);
    },
    guncelle: function (dt, t, c) {
      U.uT.value = t; yuzGuncelle(dt, t); yerlestir(dt, c); if (B3) tikacGuncelle(dt); if (HU) { HU.uH.value.x += dt; HU.uH.value.y = yaklas(HU.uH.value.y, H.ad === 'uyku' ? 1 : 0.7, 1, dt); }
      var h = hale.material.uniforms.uHal.value; h.x = 24 + 14 * U.uD.value.w; h.y = (0.22 + 0.04 * Math.sin(t * 1.3)) * (0.7 + 0.6 * GU.uGece.value) + 0.42 * U.uD.value.w;
    }
  });
})();
