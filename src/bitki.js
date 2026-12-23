/* Kretase ormanı: ağaçlar, eğreltiler, otlar, saklanma çalıları. Sahibi: bitki ajanı.
   Model: model/bitki.js (tools/bitki/). Yerleşim tohumlu, yükseklik DV.yol.yukseklik'ten canlı.
   Çizim: her tür×ayrıntı düzeyi TEK çizim çağrısı; 12.5 m'lik gözelerden yalnız görünenler örnek tamponuna kopyalanır (küme değişince).
   Gölge: yalnız gölgede çizilen basit kopyalar (ana geçişte 0 örnek).
   API: DV.bitki.it(x,z,yaricap,guc) geçen şey bitkileri eğer (her kare çağrılabilir; Feza ve T. rex kendiliğinden izlenir)
        DV.bitki.silk(x,z,yaricap,guc) silkele | DV.bitki.govdeler [{x,y,z,r,tur,engel}] bütün gövdeler | DV.bitki.bilgi() ölçüler */
(function () {
  'use strict';
  var Y = DV.yol, IKI = DV.bolum === 2, kis = DV.kis, yum = DV.yum, GOZE = 12.5;
  /* lod: [model, başla, bit] metre; düzeyler arası geçiş noktasal erime. es: esneme (m), gm: gölge uzaklığı */
  var TUR = {
    agacA: { govde: true, lod: [['agacA0', 0, 20], ['agacA1', 20, 80], ['uzakA', 80, 300]], es: 0.5, yar: 9, golge: 'agacA1', gm: 46 },
    agacB: { govde: true, lod: [['agacB0', 0, 20], ['agacB1', 20, 80], ['uzakB', 80, 300]], es: 0.45, yar: 9, golge: 'agacB1', gm: 46 },
    agacC: { govde: true, lod: [['agacC0', 0, 20], ['agacC1', 20, 62], ['uzakC', 62, 220]], es: 0.4, yar: 6, golge: 'agacC1', gm: 34 },
    agacegr: { lod: [['agacegr0', 0, 26], ['agacegr1', 26, 95]], es: 0.42, yar: 3, golge: 'agacegr1', gm: 27 },
    sikad: { lod: [['sikad0', 0, 20], ['sikad1', 20, 75]], es: 0.12, yar: 1.6, golge: 'sikad1', gm: 24 },
    manolya: { lod: [['manolya0', 0, 24], ['manolya1', 24, 80]], es: 0.22, yar: 1.6, golge: 'manolya1', gm: 24 },
    cali: { lod: [['cali0', 0, 34], ['cali1', 34, 110]], es: 0.16, yar: 3.2, golge: 'cali1', gm: 28 },
    kisa: { lod: [['uzakC', 0, 230]], es: 0.3, yar: 12 },
    cicekA: { lod: [['cicekA', 0, 38]], es: 0.13, yar: 1 },   // iri laleler
    cicekB: { lod: [['cicekB', 0, 38]], es: 0.15, yar: 1 },   // kıvrık eğrelti + tarih öncesi ponpon çiçek
    cicekC: { lod: [['cicekC', 0, 38]], es: 0.12, yar: 1 },   // kocaman manolya
    saz: { lod: [['saz', 0, 60]], es: 0.3, yar: 1.4 },        // nehir kıyısı sazlığı
    kok: { lod: [['kok', 0, 58]], es: 0, yar: 3 },
    devlale: { lod: [['devlale', 0, 55]], es: 0.14, yar: 2 },   // Feza boyu dev laleler
    manoagac: { lod: [['manoagac', 0, 55]], es: 0.13, yar: 2 }, // küçük manolya ağacı            // dev ağaç kökleri
    egrelti: { lod: [['egrelti0', 0, 13], ['egrelti1', 13, 58]], es: 0.16, yar: 1, golge: 'egrelti1', gm: 20 },
    uzun: { lod: [['uzun0', 0, 13], ['uzun1', 13, 62]], es: 0.2, yar: 0.8, golge: 'uzun1', gm: 18 },
    genisA: { lod: [['genisA0', 0, 15], ['genisA1', 15, 50]], es: 0.1, yar: 1, golge: 'genisA1', gm: 18 },
    genisB: { lod: [['genisB0', 0, 15], ['genisB1', 15, 50]], es: 0.1, yar: 1, golge: 'genisB1', gm: 18 },
    atkuyruk: { lod: [['atkuyruk0', 0, 14], ['atkuyruk1', 14, 48]], es: 0.16, yar: 0.6 },
    ot: { lod: [['otY', 0, 14], ['otU', 14, 44]], es: 0.16, yar: 0.8 },
    basak: { lod: [['basak0', 0, 12], ['basak1', 12, 56]], es: 0.24, yar: 0.8 },
    yosun: { lod: [['yosun0', 0, 26]], es: 0.02, yar: 0.6 },
    sarmasik: { lod: [['sarmasik0', 0, 42]], es: 0.05, yar: 2 },
    sacak: { lod: [['sacak0', 0, 70]], es: 0.2, yar: 3 }
  };
  /* Bilgisayarda kısıntı yok (DV.pc): ayrıntı iki kat uzağa gider, gölge ayrıntılı modelden düşer, alt bitki daha sık. iPad'de ince bitki gölge vermez. */
  var PC = !!DV.pc, GOR = PC ? 470 : 310;
  Object.keys(TUR).forEach(function (t) { var T = TUR[t];
    if (PC) { T.lod.forEach(function (x, i) { x[1] *= 2; x[2] = /^uzak/.test(x[0]) ? x[2] * 1.5 : x[2] * 2; }); if (T.golge) { T.golge = T.golge.replace(/1$/, '0'); T.gm *= 1.7; } }
    else { if (/^(egrelti|uzun|genisA|genisB)$/.test(t)) T.golge = null;
      if (/^(cicek.|manoagac|devlale|saz)$/.test(t)) { var bit = T.lod[0][2]; T.lod = [[t, 0, 10], [t + 'U', 10, bit]]; }
      if (t === 'egrelti') { T.lod[0][2] = T.lod[1][1] = 9; }
      if (T.lod.length > 1) { var y = Math.round(T.lod[0][2] * 0.82); T.lod[0][2] = y; T.lod[1][1] = y; } // iPad: en ayrıntılı düzey biraz daha yakında biter (üçgen bütçesi)
      T.gm = T.gm && Math.round(T.gm * 0.8); } });
  var ITN = 7, SILN = 5;
  var U = { // bütün bitki malzemelerinin ortak değerleri
    uIt: { value: [] }, uSil: { value: [] }, uSilB: { value: [] }, uKam: { value: new THREE.Vector3() }, uGor: { value: new THREE.Vector4(0, 0, 0, 0) }, uDelik: { value: new THREE.Vector4(0, 0, 0, 0) }, uPen: { value: new THREE.Vector4(0, 0, 0, 0) }
  };
  for (var i = 0; i < ITN; i++) U.uIt.value.push(new THREE.Vector4(0, 0, 1, 0));
  for (i = 0; i < SILN; i++) { U.uSil.value.push(new THREE.Vector4(0, 0, 9, 0)); U.uSilB.value.push(new THREE.Vector4(1, 0, 0, 0)); }

  var TEPE = `
attribute vec4 iA; attribute vec4 iB; attribute vec4 aRenk;   // iA: x y z dönüş | iB: en boy tohum ton
uniform vec4 uIt[ ${ITN} ]; uniform vec4 uSil[ ${SILN} ]; uniform vec4 uSilB[ ${SILN} ]; uniform vec3 uKam; uniform vec4 uGor; uniform vec4 uAra; uniform float uEs;
#ifdef BI_CALI
attribute vec3 _merkez;
#endif
varying vec4 vRk; varying float vEr;
${IKI ? DV.arazi.PAL2 : ''}
#ifdef BI_DUZ
vec3 biPal( float i ) { // bölüm renkleri: pembe-sarı, beyaz-mavi, turkuaz-pembe, turuncu-mor
	return i < 0.5 ? vec3( 1.0, 0.16, 0.42 ) : i < 1.5 ? vec3( 1.0, 0.68, 0.03 ) : i < 2.5 ? vec3( 0.95, 0.96, 1.0 ) : i < 3.5 ? vec3( 0.07, 0.24, 1.0 )
		: i < 4.5 ? vec3( 0.02, 0.62, 0.66 ) : i < 5.5 ? vec3( 1.0, 0.2, 0.5 ) : i < 6.5 ? vec3( 1.0, 0.25, 0.02 ) : vec3( 0.36, 0.07, 0.85 );
}
#endif
vec3 biDon( vec3 v ) {
	#ifdef BI_UZAK
		v.x *= fract( iB.z * 37.0 ) < 0.5 ? - 1.0 : 1.0; // karton ağacın yarısı ayna görüntüsü: aynı ağaç yan yana durmasın
		vec2 k = normalize( uKam.xz - iA.xz ); return vec3( v.x * k.y + v.z * k.x, v.y, - v.x * k.x + v.z * k.y );
	#else
		float c = cos( iA.w ), s = sin( iA.w ); return vec3( c * v.x + s * v.z, v.y, - s * v.x + c * v.z );
	#endif
}
vec3 biYer( vec3 p0 ) {
	#ifndef BI_KABUK
		if ( iB.w < 0.0 ) return vec3( 0.0, - 999.0, 0.0 );
	#else
		if ( iB.w < 0.0 && ( distance( uKam.xz, iA.xz ) > 48.0 ${IKI ? '' : '|| ( uKam.z < -738.0 && iA.z > -736.0 )'} ) ) return vec3( 0.0, - 999.0, 0.0 ); // uzakta ucu görünüp direk gibi durmasın
	#endif
	float en = iB.x;
	#ifdef BI_KABUK
		if ( iB.w < 0.0 ) en *= mix( 0.72, 1.0, smoothstep( 4.0, 13.0, distance( uKam.xz, iA.xz ) ) ) ${IKI ? '' : '* ( iA.z < - 655.0 && iA.z > - 745.0 ? 0.62 : 1.0 )'}; // üçboynuz yolunda ince
	#endif
	float kalin = 1.0;
	#ifdef BI_KABUK
		if ( iB.w < 0.0 ) kalin += 0.75 * smoothstep( 3.0, 24.0, p0.y ); // yol gövdesi sütun gibi: sivri koniye dönmesin
	#endif
	#if defined( BI_DUZ ) || defined( BI_ACIK )
		kalin *= smoothstep( 2.2, 5.5, distance( uKam, iA.xyz + vec3( 0.0, 0.5, 0.0 ) ) ); // kameranın dibindeki çiçek küçülür: ekranı kaplamaz
		{ vec2 kf = uGor.xz - uKam.xz, kc = iA.xz - uKam.xz; float t = dot( kc, kf ) / max( dot( kf, kf ), 0.01 ); // kamera ile Feza'nın arasına giren de
			if ( t > 0.0 && t < 0.93 ) kalin *= smoothstep( 0.45, 1.5, distance( kc, kf * t ) ); }
	#endif
	vec3 p = biDon( p0 * vec3( en * kalin, iB.y * ( kalin < 1.0 ? kalin : 1.0 ), en * kalin ) ) + iA.xyz;
	#if defined( BI_CALI ) && ! defined( BI_GOLGE )
	if ( uv.x > 0.75 && uv.y > 0.75 ) {                            // yaprak kümesi kameraya döner: hiçbir açıdan ince ya da boru gibi görünmez
		vec3 m0 = biDon( _merkez * vec3( iB.x, iB.y, iB.x ) ) + iA.xyz, on = normalize( uKam - m0 ), sg = normalize( cross( vec3( 0.0, 1.0, 0.0 ), on ) ), yu = cross( on, sg );
		vec2 l = vec2( uv.x - 0.875, 0.875 - uv.y ) * 8.0; float b = length( p0 - _merkez ) * iB.x, u = length( l ), a = dot( _merkez, vec3( 17.0, 31.0, 23.0 ) );
		if ( u > 0.02 ) { l = l / u * b; l = vec2( l.x * cos( a ) - l.y * sin( a ), l.x * sin( a ) + l.y * cos( a ) ); p = m0 + sg * l.x + yu * l.y - on * b * 0.32; } else p = m0;
		p.y = max( p.y, iA.y - 0.12 );
	}
	#endif
	float uz = distance( uKam.xz, iA.xz );
	vEr = min( 1.0 - smoothstep( mix( uAra.z, uAra.w, 0.5 ), uAra.w, uz ), smoothstep( uAra.x, mix( uAra.x, uAra.y, 0.5 ), uz ) ); // önce yenisi belirir, sonra eskisi söner: arada boşluk yok
	#ifdef BI_KABUK
		float e = smoothstep( 4.0, 30.0, p0.y ); e *= e;
		if ( uz > uAra.w || uz <= uAra.x ) return vec3( 0.0, - 999.0, 0.0 );
		vRk = vec4( mix( vec3( 1.0 ), aRenk.rgb * 1.3, 0.5 ), aRenk.a );
	#else
		float e = aRenk.a;
		if ( vEr <= 0.0 ) return vec3( 0.0, - 999.0, 0.0 );
		// çizgi roman: köşe rengi yalnız hafif iç gölge; küme küme turkuazdan sarı-yeşile
		vRk = vec4( mix( vec3( 1.0 ), aRenk.rgb * 1.35, 0.45 ) * mix( vec3( 0.80, 1.0, 1.12 ), vec3( 1.32, 1.08, 0.66 ), iB.w ) * ( 0.94 + 0.16 * fract( iB.z * 13.0 ) ), 1.0 );
		${IKI ? 'vRk.rgb *= mix( vec3( 1.0 ), b2Cim( - iA.z ), 0.75 );' : ''}
		#ifdef BI_BAHAR   // korunun kimi köşesi çiçek açmış: 14 metrelik kümeler; vRk.a = 1 + renk no
			vec2 kb = floor( iA.xz / 14.0 ); float hb = fract( sin( dot( kb, vec2( 12.99, 78.23 ) ) ) * 4375.5 );
			vRk.a = hb < 0.24 && fract( iB.z * 7.0 ) < 0.8 ? 2.0 + floor( hb * 12.5 ) : 1.0;
		#endif
		#ifdef BI_ACIK
			vRk.rgb *= vec3( 1.42, 1.3, 0.92 );   // alt bitki açık yeşil: göz yolda
		#endif
		#ifdef BI_CALI
			vRk.rgb *= mix( vec3( 0.55, 0.66, 0.85 ), vec3( 1.28, 1.22, 1.0 ), smoothstep( 0.1, 1.55, p0.y ) ); // dipte serin gölge, tepede güneş: hacimli küme
		#endif
		#ifdef BI_DUZ
			vRk = vec4( aRenk.rgb, 1.0 );
			if ( uv.x > 0.5 ) { float i = floor( iB.w * 8.0 ); if ( uv.x > 1.5 ) i += mod( i, 2.0 ) < 0.5 ? 1.0 : - 1.0; vRk.rgb *= biPal( i ); }
			else ${IKI ? 'vRk.rgb *= mix( vec3( 1.0 ), b2Cim( - iA.z ), 0.8 );' : 'if ( iA.z < - 690.0 ) vRk.rgb *= vec3( 1.3, 1.02, 0.7 );'}   // gün batımı: altın çayır
		#endif
	#endif
	p += dvRuzgar( p, e * uEs );
	#ifndef BI_UZAK
	float h = max( p.y - iA.y, 0.0 );
	for ( int i = 0; i < ${SILN}; i ++ ) {                         // ayak yere değince: halka gibi yayılan silkinme
		vec2 d = iA.xz - uSil[ i ].xy; float r = length( d ), y = uSil[ i ].z - r / 22.0;
		if ( y > 0.0 && y < 2.6 && r < uSilB[ i ].x ) {
			float g = uSil[ i ].w * ( 1.0 - r / uSilB[ i ].x ) * exp( - y * 2.1 ) * e * uEs;
			p.xz += vec2( sin( y * 21.0 + iB.z * 6.0 + h ), cos( y * 18.0 + iB.z * 9.0 + h * 1.3 ) ) * g; p.y += sin( y * 26.0 + p.x * 2.0 ) * g * 0.45;
		}
	}
	#ifndef BI_KABUK
	#ifdef BI_CALI
		vec3 mk = biDon( _merkez * vec3( iB.x, iB.y, iB.x ) ) + iA.xyz;
	#else
		vec3 mk = p;
	#endif
	for ( int i = 0; i < ${ITN}; i ++ ) {                          // geçen beden: dışarı ve aşağı yatır
		vec2 d = mk.xz - uIt[ i ].xy; float r = length( d ), k = 1.0 - smoothstep( uIt[ i ].z * 0.35, uIt[ i ].z, r );
		if ( k > 0.0 ) { k *= uIt[ i ].w * min( e * 1.3, 1.0 ) * ( 1.0 - smoothstep( 1.6, 2.6, h ) * step( uIt[ i ].z, 1.8 ) ); p.xz += d / max( r, 0.05 ) * k * min( h + 0.15, 1.1 ) * 0.75; p.y -= k * h * 0.5; }
	}
	vec3 gz = uGor.xyz - uKam; float gl = max( length( gz ), 0.01 ); gz /= gl;   // kamera ile Feza arası: yapraklar kenara çekilir
	float gt = dot( mk - uKam, gz );
	if ( gt > gl * 0.35 && gt < gl - 0.25 ) { vec3 o = mk - uKam - gz * gt; o.y *= 0.8; float r = length( o ); p += o / max( r, 0.02 ) * ( 1.0 - smoothstep( 0.15, 0.95, r ) ) * uGor.w * min( e * 1.6, 1.0 ) * 0.45; }
	#endif
	#endif
	return p;
}
`;
  function yamaTepe(sh, golge) {
    sh.vertexShader = sh.vertexShader.replace('void main() {', (golge ? '#include <fog_pars_vertex>\n' : '') + TEPE + 'void main() {')
      .replace('#include <beginnormal_vertex>', golge ? '#include <beginnormal_vertex>' : 'vec3 objectNormal = biDon( normal );')
      .replace('#include <begin_vertex>', 'vec3 transformed = biYer( position );');
  }
  /* erimeler desensiz: örtme payı (alpha-to-coverage) ile, nokta eşiği yok. Feza'yı kapatan yerde açılan delik (senaryo_kamera: DV.kamera.delik) */
  var PARCA = 'varying vec4 vRk; varying float vEr; uniform vec4 uDelik; uniform vec4 uPen;\nvoid main() {';
  var DELIK = 'if ( uDelik.z > 0.0 && vViewPosition.z < uDelik.w - 0.5 ) { float q = length( gl_FragCoord.xy - uDelik.xy ) / uDelik.z; biO *= smoothstep( 0.6, 1.0, q ); }\n';
  function yaprakM(harita, normal, uzak) { // normal: null = uzaktaki düzey (iPad'de ucuz)
    var m = new THREE.MeshStandardMaterial({ map: harita, normalMap: normal, normalScale: new THREE.Vector2(0.75, 0.75), alphaTest: uzak ? 0.4 : 0.5, side: THREE.DoubleSide, roughness: 0.72, metalness: 0 });
    m.alphaToCoverage = true; return m;
  }
  function yaprakYama(m, uAra, uEs, uzak, cali, isik, cizgisiz) {
    if (uzak) m.defines.BI_UZAK = 1; if (cali) m.defines.BI_CALI = 1;
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, U, { uAra: uAra, uEs: uEs }); yamaTepe(sh, false);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', PARCA)
        .replace('#include <map_fragment>', `#include <map_fragment>
	#ifdef BI_TAC   // kameranın dibine giren dal erir: Feza'yı ve dinozoru örtmez
	float biO = vEr * smoothstep( 2.2, 5.0, length( vViewPosition ) );
	#else
	float biO = vEr * smoothstep( 0.35, 1.3, length( vViewPosition ) );
	#endif
	{
		${DELIK}
		#ifdef BI_CALI   // Feza saklanınca yaprakların arasından görünür; pencerenin kıyısı yaprak desenini izler
		if ( uPen.z > 1.0 && vViewPosition.z < uPen.w && length( gl_FragCoord.xy - uPen.xy ) / uPen.z + ( diffuseColor.g - 0.25 ) * 1.1 < 1.0 ) discard;
		#endif
		vec2 tx = vMapUv * ${PC ? '2048.0' : '1024.0'}, dx = dFdx( tx ), dy = dFdy( tx ); diffuseColor.a *= 1.0 + 0.22 * clamp( 0.5 * log2( max( dot( dx, dx ), dot( dy, dy ) ) ), 0.0, 5.0 ); }   // uzakta yaprak seyrelmesin
	diffuseColor.rgb *= vRk.rgb;
	#ifdef BI_BAHAR
	if ( vRk.a > 1.5 ) { float yes = smoothstep( 0.0, 0.05, diffuseColor.g - diffuseColor.r ), ay = dot( diffuseColor.rgb, vec3( 0.2, 0.75, 0.05 ) );
		vec3 br = vRk.a < 2.5 ? vec3( 1.0, 0.36, 0.55 ) : vRk.a < 3.5 ? vec3( 1.0, 0.66, 0.74 ) : vec3( 0.74, 0.46, 1.0 );
		diffuseColor.rgb = mix( diffuseColor.rgb, br * ( 0.16 + 1.75 * ay ), yes ); }
	#endif`)
        // uzaktaki ağaç düz bir resimdir: dünyaya sabit gök delikleri (goruntu.js) onda düz çapraz kesik olur, tacı yarım bırakır → resimde kapalı
        .replace('#include <alphatest_fragment>', (uzak ? '#undef DV_BITKI\n#include <alphatest_fragment>\n#define DV_BITKI ' + (isik || 0.4).toFixed(3) : '#include <alphatest_fragment>') + '\n\tdiffuseColor.a *= biO; if ( diffuseColor.a < 0.1 ) discard;')
        .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    };
    // küçük alt bitki: mürekkebi dokusunda boyalı; son geçişin çizgisi onları kara dikene çeviriyordu
    if (cizgisiz) { m.alphaToCoverage = false; m.defines.BI_ACIK = 1; }
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { bitki: isik || (uzak ? 0.4 : 0.6), cizgi: cizgisiz ? 0 : 1, tarama: false });
    return m;
  }
  function kabukYama(m, uAra, uEs, yakin) {
    m.defines.BI_KABUK = 1; if (yakin) { m.defines.BI_DELIK = 1; m.alphaToCoverage = true; } // delik yalnız yakındaki gövdede (uzakta discard yok: iPad'de gizli yüz elemesi çalışsın)
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, U, { uAra: uAra, uEs: uEs }); yamaTepe(sh, false);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', PARCA)
        .replace('#include <map_fragment>', `#include <map_fragment>
	#ifdef BI_DELIK
	{	float biO = 1.0; ${DELIK} diffuseColor.a = biO; if ( biO < 0.1 ) discard; }
	#endif
	{	float n = sin( vMapUv.x * 7.3 + sin( vMapUv.y * 4.1 ) * 2.0 ) * sin( vMapUv.y * 9.7 + vMapUv.x * 3.0 ); // düz yosun lekesi (mürekkep yarıkları görünür kalır)
		float y = smoothstep( 0.86, 0.90, vRk.a + n * 0.28 ) * smoothstep( 0.03, 0.08, diffuseColor.r );
		diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.16, 0.42, 0.07 ), y ) * vRk.rgb; }`);
    };
    return m;
  }

  /* ---------- elle kurulan biçimler: düz renk, temiz siluet, saydamlık yok ---------- */
  function Bic(sade) { this.sade = sade; this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  Bic.prototype.nokta = function (x, y, z, nx, ny, nz, c, e, u, v) { var l = Math.hypot(nx, ny, nz) || 1; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.c.push(c.r, c.g, c.b, e); this.u.push(u || 0, v || 0); return this.p.length / 3 - 1; };
  Bic.prototype.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aRenk', new THREE.Float32BufferAttribute(this.c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; };
  /* şerit yaprak: a'dan yön (dx,dz) boyunca; yol(t) → [ileri, yukarı, yarım en] */
  Bic.prototype.serit = function (a, aci, yol, renk, n, e, b) {
    var dx = Math.cos(aci), dz = Math.sin(aci), once = null, koyu = renk.clone().multiplyScalar(0.72);
    if (this.sade) n = Math.max(2, Math.ceil(n / 2)); // uzaktan aynı siluet, dörtte bir üçgen
    for (var k = 0; k <= n; k++) { var t = k / n, q = yol(t), x = a[0] + dx * q[0], y = a[1] + q[1], z = a[2] + dz * q[0], w = q[2], es = e * (0.25 + 0.75 * t);
      var s = [this.nokta(x + dz * w, y, z - dx * w, dx * 0.4 + dz * 0.25, 1, dz * 0.4 - dx * 0.25, renk, es, b), this.nokta(x, y - w * 0.3, z, dx * 0.4, 1, dz * 0.4, renk, es, b), this.nokta(x - dz * w, y, z + dx * w, dx * 0.4 - dz * 0.25, 1, dz * 0.4 + dx * 0.25, koyu, es, b)]; if (this.sade) s.splice(1, 1);
      if (once) for (var j = 0; j < s.length - 1; j++) this.i.push(once[j], once[j + 1], s[j], once[j + 1], s[j + 1], s[j]); once = s; }
  };
  Bic.prototype.sap = function (a, b, w, renk, e) { var s = []; for (var k = 0; k < 3; k++) { var t = k * 2.094, x = Math.cos(t), z = Math.sin(t); s.push(this.nokta(a[0] + x * w, a[1], a[2] + z * w, x, 0.3, z, renk, 0), this.nokta(b[0] + x * w * 0.7, b[1], b[2] + z * w * 0.7, x, 0.3, z, renk, e)); }
    for (k = 0; k < 3; k++) { var o = k * 2, p = (k + 1) % 3 * 2; this.i.push(s[o], s[p], s[o + 1], s[p], s[p + 1], s[o + 1]); } };
  Bic.prototype.top = function (c, r, ry, renk, e, dil, kat, b) { // yuvarlak göbek / ponpon
    var s = [], m = this.sade ? 5 : dil || 7, K = this.sade ? 3 : kat || 4; for (var j = 0; j <= K; j++) { var f = -1.5708 + j / K * 3.1416, halka = []; for (var k = 0; k < m; k++) { var t = k / m * 6.2832, x = Math.cos(f) * Math.cos(t), y = Math.sin(f), z = Math.cos(f) * Math.sin(t); halka.push(this.nokta(c[0] + x * r, c[1] + y * ry, c[2] + z * r, x, y + 0.25, z, renk, e, b)); } s.push(halka); }
    for (j = 0; j < K; j++) for (k = 0; k < m; k++) { var u = (k + 1) % m; this.i.push(s[j][k], s[j + 1][k], s[j][u], s[j][u], s[j + 1][k], s[j + 1][u]); } };
  function RK(h) { return new THREE.Color(h); }
  function cicekGeo(tur, sade) {
    var B = new Bic(sade), r = DV.rasgele(tur.charCodeAt(tur.length - 1) * 7 + 3), yesil = RK('#3aa650'), acik = RK('#8fd14f'), i, j;
    if (tur === 'cicekA') { // beş iri lale
      var beyaz = RK('#ffffff'), acikB = RK('#e2e2e2');
      for (i = 0; i < 5; i++) { var a = i * 2.4 + r(), q = i ? 0.2 + 0.22 * r() : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 0.42 + 0.26 * r() + (i ? 0 : 0.14), bay = i % 3 === 1 ? 2 : 1, R = 0.1 + 0.03 * r();
        B.sap([x * 0.6, -0.05, z * 0.6], [x, h, z], 0.018, yesil, 0.6);
        for (j = 0; j < 6; j++) B.serit([x, h - 0.01, z], j * 1.047 + a, function (t) { return [R * Math.sin(Math.min(1, t * 1.15) * 2.0) * (j % 2 ? 0.92 : 1.05), t * R * (j % 2 ? 2.1 : 1.85), R * 0.62 * Math.sin(Math.PI * Math.min(0.97, 0.12 + t * 0.88))]; }, j % 2 ? acikB : beyaz, 4, 0.6, bay);
        B.serit([x * 0.6, 0, z * 0.6], a + 0.7, function (t) { return [t * 0.2 + t * t * 0.1, Math.sin(t * 2.2) * 0.34, 0.06 * Math.sin(Math.PI * Math.min(0.98, t * 0.9 + 0.05))]; }, i % 2 ? yesil : acik, 4, 0.5); }
    } else if (tur === 'cicekB') { // kıvrık eğrelti yaprakları ve mor-turkuaz ponpon çiçekler
      for (i = 0; i < 7; i++) { var a2 = i * 0.9 + r() * 0.4, L = 0.38 + 0.2 * r();
        B.serit([0, -0.03, 0], a2, function (t) { return [t * L, Math.sin(t * 2.5) * L * 0.85, 0.085 * Math.sin(Math.PI * Math.min(0.98, t * 0.92 + 0.05)) * (1 + 0.28 * Math.sin(t * 25))]; }, i % 2 ? yesil : RK('#24a58c'), 7, 0.5); }
      
      for (i = 0; i < 3; i++) { var a3 = i * 2.1 + 0.5, x3 = Math.cos(a3) * 0.14, z3 = Math.sin(a3) * 0.14, h3 = 0.5 + 0.16 * i, bay3 = i === 1 ? 2 : 1;
        B.sap([0, 0, 0], [x3, h3, z3], 0.016, yesil, 0.8); B.top([x3, h3 + 0.06, z3], 0.085, 0.085, RK('#ffffff'), 0.8, 8, 4, bay3);
        for (j = 0; j < 9; j++) B.serit([x3, h3 + 0.06, z3], j * 0.698, function (t) { return [0.06 + 0.1 * t, (j % 2 ? 0.05 : -0.03) * t, 0.025 * (1 - t) + 0.003]; }, RK('#d8d8d8'), 2, 0.8, bay3); }
    } else { // kocaman manolya / tarih öncesi papatya
      for (i = 0; i < 3; i++) { var a4 = i * 2.3 + 0.4, q4 = i ? 0.3 : 0, x4 = Math.cos(a4) * q4, z4 = Math.sin(a4) * q4, h4 = i ? 0.26 + 0.1 * r() : 0.46, R4 = i ? 0.17 : 0.24, bay4 = i === 1 ? 2 : 1;
        B.sap([0, -0.03, 0], [x4, h4, z4], 0.022, yesil, 0.5);
        for (j = 0; j < 7; j++) B.serit([x4, h4, z4], j * 0.898 + a4, function (t) { return [t * R4, t * t * R4 * 0.55 + 0.01, R4 * 0.36 * Math.sin(Math.PI * Math.min(0.96, 0.14 + t * 0.82))]; }, RK(j % 2 ? '#ececec' : '#ffffff'), 4, 0.5, bay4);
        B.top([x4, h4 + 0.02, z4], R4 * 0.24, R4 * 0.18, RK('#ffc21e'), 0.5, 7, 3);
        B.serit([0, 0, 0], a4 + 1.1, function (t) { return [t * 0.42, Math.sin(t * 2.6) * 0.14, 0.11 * Math.sin(Math.PI * Math.min(0.98, t * 0.9 + 0.06))]; }, i ? yesil : acik, 4, 0.3); }
    }
    return B.geo();
  }
  function devGeo(tur, sade) {
    var B = new Bic(sade), r = DV.rasgele(tur === 'devlale' ? 61 : 67), yesil = RK('#3fae4e'), acik = RK('#9ad64f'), beyaz = RK('#ffffff'), golge = RK('#dedede'), i, j;
    if (tur === 'devlale') { // üç dev lale: en uzunu Feza boyunda
      [[0, 0, 1.2], [0.42, 0.14, 0.88], [-0.3, 0.34, 0.66]].forEach(function (p, i) {
        var x = p[0], z = p[1], h = p[2], R = 0.25 - i * 0.03, bay = i === 1 ? 2 : 1;
        B.sap([x * 0.4, -0.05, z * 0.4], [x, h, z], 0.04, yesil, 0.55);
        for (j = 0; j < 6; j++) B.serit([x, h - 0.02, z], j * 1.047 + i, function (t) { return [R * Math.sin(Math.min(1, t * 1.12) * 1.95) * (j % 2 ? 0.9 : 1.08), t * R * (j % 2 ? 2.0 : 1.75), R * 0.62 * Math.sin(Math.PI * Math.min(0.96, 0.14 + t * 0.84))]; }, j % 2 ? golge : beyaz, 4, 0.55, bay);
        B.serit([x * 0.4, 0, z * 0.4], i * 2.3 + 0.8, function (t) { return [t * 0.38 + t * t * 0.2, Math.sin(t * 2.1) * (0.75 - i * 0.12), 0.13 * Math.sin(Math.PI * Math.min(0.98, t * 0.9 + 0.05))]; }, i % 2 ? yesil : acik, 4, 0.4); });
    } else { // manolya ağaççığı: ince gövde, iri yapraklar, kocaman çiçekler
      var kahve = RK('#a5623a'); B.sap([0, -0.1, 0], [0.04, 0.72, 0], 0.075, kahve, 0.15);
      for (i = 0; i < 7; i++) { var a = i * 2.4, q = i ? 0.36 + 0.14 * r() : 0, h = i ? 0.8 + 0.4 * r() : 1.42, x = Math.cos(a) * q, z = Math.sin(a) * q, R4 = 0.19 + 0.05 * r(), bay4 = i % 3 === 2 ? 2 : 1;
        B.sap([0.03, 0.55, 0], [x, h, z], 0.026, kahve, 0.5);
        for (j = 0; j < 6; j++) B.serit([x, h, z], j * 1.047 + a, function (t) { return [t * R4, t * t * R4 * 0.85 + 0.012, R4 * 0.42 * Math.sin(Math.PI * Math.min(0.95, 0.16 + t * 0.8))]; }, j % 2 ? golge : beyaz, 3, 0.55, bay4);
        B.top([x, h + 0.04, z], R4 * 0.24, R4 * 0.2, RK('#ffc21e'), 0.55, 6, 3);
        for (j = 0; j < 2; j++) B.serit([x * 0.75, h - 0.14, z * 0.75], a + 1.0 + j * 3.6, function (t) { return [t * 0.34, Math.sin(t * 2.4) * 0.13, 0.11 * Math.sin(Math.PI * Math.min(0.97, t * 0.9 + 0.06))]; }, j ? yesil : acik, 3, 0.45); }
    }
    return B.geo();
  }
  function otGeo(uzak) { // kısa, açık renk, yumuşak uçlu çim tutamı (tel yok, saydamlık yok)
    var B = new Bic(), r = DV.rasgele(23), n = uzak ? 3 : 6, RENK = [RK('#8fd14f'), RK('#6fc047'), RK('#addb55')];
    for (var i = 0; i < n; i++) { var a = i * 6.283 / n + r(), L = 0.27 + 0.16 * r(), yat = 0.18 + 0.16 * r(), W = uzak ? 0.065 : 0.038;
      B.serit([Math.cos(a) * 0.08, -0.04, Math.sin(a) * 0.08], a, function (t) { return [t * t * yat, Math.sin(t * 1.8) * L, W * Math.sqrt(Math.max(0.04, 1 - t * t * 0.92))]; }, RENK[i % 3], uzak ? 1 : 2, 0.6); }
    return B.geo();
  }
  function sazGeo(sade) {
    var B = new Bic(sade), r = DV.rasgele(12), i;
    for (i = 0; i < 11; i++) { var a = r() * 6.28, q = r() * 0.25, L = 0.8 + 0.7 * r(), yat = 0.15 + 0.4 * r();
      B.serit([Math.cos(a) * q, -0.1, Math.sin(a) * q], a, function (t) { return [t * t * yat, t * L - t * t * t * t * L * 0.14, 0.046 * (1 - t * t) + 0.002]; }, RK(i % 3 ? '#6fbf3f' : '#b9cf45'), 4, 0.75); }
    for (i = 0; i < 4; i++) { var a2 = i * 1.7, x = Math.cos(a2) * 0.14, z = Math.sin(a2) * 0.14, h = 1.05 + 0.22 * i;
      B.sap([x * 0.5, -0.1, z * 0.5], [x, h, z], 0.014, RK('#8aa83a'), 0.8); B.top([x, h + 0.13, z], 0.05, 0.15, RK('#b5622c'), 0.85, 6, 4); B.sap([x, h + 0.25, z], [x, h + 0.38, z], 0.008, RK('#e6c15a'), 0.95); }
    return B.geo();
  }
  function kokGeo() { // 1.4 m yarıçaplı gövdeye göre: toprağa dalıp çıkan kalın kökler
    var B = new Bic(), r = DV.rasgele(9), beyaz = new THREE.Color(1, 1, 1);
    for (var i = 0; i < 6; i++) { var a = i * 1.047 + (r() - 0.5) * 0.5, L = 1.05 + 0.75 * r(), kal = 0.3 + 0.13 * r(), egri = (r() - 0.5) * 0.7, once = null;
      for (var k = 0; k <= 6; k++) { var t = k / 6, b = a + egri * t * t, ileri = 0.75 + t * L, cx = Math.cos(b) * ileri, cz = Math.sin(b) * ileri, cy = 1.25 * Math.pow(1 - t, 2.2) + 0.1 * Math.sin(t * 9) * t - 0.14 * t, w = kal * (1 - t * 0.85), halka = [];
        for (var j = 0; j < 6; j++) { var f = j / 6 * 6.2832, sx = -Math.sin(b) * Math.cos(f), sz = Math.cos(b) * Math.cos(f), sy = Math.sin(f); halka.push(B.nokta(cx + sx * w, cy + sy * w * 1.15, cz + sz * w, sx, sy, sz, beyaz, 0.3, j / 6 * 0.9, -t * 0.8)); }
        if (once) for (j = 0; j < 6; j++) { var u = (j + 1) % 6; B.i.push(once[j], halka[j], once[u], once[u], halka[j], halka[u]); } once = halka; } }
    return B.geo();
  }
  function cicekM(uAra, uEs, cizgisiz) {
    var m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, metalness: 0 }); m.defines.BI_DUZ = 1; m.name = 'bitki_cicek';
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, U, { uAra: uAra, uEs: uEs }); yamaTepe(sh, false);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', PARCA)
        .replace('#include <map_fragment>', 'if ( vEr < 0.5 ) discard;\n\tdiffuseColor.rgb *= vRk.rgb;')
        .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    };
    if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { bitki: 0.35, cizgi: cizgisiz ? 0 : 1, tarama: false });
    return m;
  }

  /* ---------- yaprak yığınları (üçboynuz dağıtır): tek çizim, örnek başına bir tepe ---------- */
  var yig = null, yigin = [], ygM = new THREE.Matrix4(), ygQ = new THREE.Quaternion(), ygP = new THREE.Vector3(), ygS = new THREE.Vector3(), YE = new THREE.Vector3(0, 1, 0);
  function yiginGeo() {
    var B = new Bic(), r = DV.rasgele(41), RENK = ['#ff6a3d', '#ffb02e', '#ffe04a', '#8fd14f', '#ff4d5e', '#3fbf8a'].map(RK);
    B.top([0, -0.06, 0], 0.66, 0.34, RK('#8fae3a'), 0, 9, 3); // altlık tümüyle yaprakların altında
    var N = 64, V = function () { return new THREE.Vector3(); };
    for (var i = 0; i < N; i++) { // tombul yuvarlak yapraklar: kiremit gibi üst üste, dipten tepeye
      var y = i < N - 4 ? i / (N - 4) * 0.93 : 0.99, a = i * 2.39996, q = i < N - 4 ? Math.sqrt(1 - y * y) : 0.16;
      var m = V().set(Math.cos(a) * q * 0.86, y * 0.44 + 0.04, Math.sin(a) * q * 0.86), n = V().set(m.x / 0.74, m.y / 0.22, m.z / 0.74).normalize().lerp(V().set(0, 1, 0), 0.25).normalize();
      var t = V().set(Math.cos(a), -0.5, Math.sin(a)).addScaledVector(V().set(r() - 0.5, 0, r() - 0.5), 1.1); t.addScaledVector(n, -t.dot(n)).normalize(); var u = V().crossVectors(n, t);
      var L = 0.25 + 0.07 * r(), W = L * 0.82, c = RENK[(i * 5 + (r() * 3 | 0)) % 6], koyu = c.clone().multiplyScalar(0.78);
      var P = function (kt, ku, kn, renk) { return B.nokta(m.x + t.x * kt + u.x * ku + n.x * kn, Math.max(-0.04, m.y + t.y * kt + u.y * ku + n.y * kn), m.z + t.z * kt + u.z * ku + n.z * kn, n.x + t.x * kt, n.y + 0.3, n.z + t.z * kt, renk, 0.1); };
      var orta = P(0, 0, 0.13, c), K = [], D = [], C = [], cizgi = c.clone().multiplyScalar(0.3), damar = c.clone().multiplyScalar(0.55);
      var SEG = PC ? 10 : 7; for (var k = 0; k < SEG; k++) { var f = k / SEG * 6.2832, cs = Math.cos(f) * L * (k === 0 ? 1.25 : 1), sn = Math.sin(f) * W; K.push(P(cs * 0.86, sn * 0.84, 0.052, Math.sin(f) < -0.1 ? koyu : c)); D.push(P(cs * 0.86, sn * 0.84, 0.052, cizgi)); C.push(P(cs, sn, 0.03, cizgi)); }
      for (k = 0; k < SEG; k++) { var j = (k + 1) % SEG; B.i.push(orta, K[k], K[j], D[k], C[k], D[j], D[j], C[k], C[j]); } // boyalı mürekkep kenarı
      B.i.push(P(-L * 0.9, 0, 0.075, damar), P(0, -0.02, 0.138, damar), P(L, 0, 0.075, damar), P(-L * 0.9, 0, 0.075, damar), P(L, 0, 0.075, damar), P(0, 0.02, 0.138, damar)); }
    var g = B.geo(), c = g.attributes.aRenk, col = new Float32Array(c.count * 3); for (i = 0; i < c.count; i++) col.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('aRenk'); return g;
  }
  function yiginYaz(i) { var o = yigin[i], t = o.t; // t<0 duruyor; 0..0.3 dağılıyor
    var k = t < 0 ? 1 : Math.min(1, t / 0.3), yay = 1 + k * (t < 0 ? 0 : 0.9), boy = t < 0 ? 1 : (1 - k) * (1 - k); if (t >= 0.3) yay = boy = 0;
    ygQ.setFromAxisAngle(YE, o.yon); ygP.set(o.x, o.y, o.z); ygS.set(o.s * yay, o.s * boy, o.s * yay); yig.setMatrixAt(i, ygM.compose(ygP, ygQ, ygS)); yig.instanceMatrix.needsUpdate = true; }
  function yiginKur(ctx) {
    var E = Y.engel('yaprakyigini') || []; if (!E.length) return;
    var m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 }); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { cizgi: 1, tarama: false });
    yig = new THREE.InstancedMesh(yiginGeo(), m, E.length); yig.name = 'bitki_yigin'; yig.frustumCulled = false; yig.receiveShadow = true;
    E.forEach(function (e, i) { var x = e.x !== undefined ? e.x : Y.egri(e.m) + e.d, z = e.z !== undefined ? e.z : -e.m; yigin.push({ x: x, y: Y.yukseklik(x, z), z: z, s: (e.r || 1) * 1.05, yon: i * 1.9, t: -1 }); yiginYaz(i); });
    ctx.sahne.add(yig);
    DV.on('yiginPuf', function (v) { var en = -1, d = 16; yigin.forEach(function (o, i) { if (o.t >= 0) return; var q = (o.x - v.x) * (o.x - v.x) + (o.z - v.z) * (o.z - v.z); if (q < d) { d = q; en = i; } }); if (en >= 0) { yigin[en].t = 0; silk(yigin[en].x, yigin[en].z, 6, 1.2); } });
    ['basla', 'yeniden', 'baslikaDon'].forEach(function (ad) { DV.on(ad, yiginSifirla); });
  }
  function yiginSifirla() { for (var i = 0; i < yigin.length; i++) if (yigin[i].t >= 0) { yigin[i].t = -1; yiginYaz(i); } }

  /* ---------- yerleşim ---------- */
  var HUC = {}, agaclar = [], agKova = {};
  function gurz(x, z) { return 0.5 + 0.25 * Math.sin(x * 0.21 + z * 0.13 + 1) + 0.25 * Math.sin(x * 0.09 - z * 0.17 + 2.4) * Math.sin(z * 0.053 + 0.6); }
  var SEYRELT = { egrelti: 0.6, uzun: 0.65, genisB: 0.5, sikad: 0.6, ot: 0.4 };
  var BIRLES = { atkuyruk: 'uzun', genisA: 'genisB', yosun: 'ot', manolya: 'cicekC', sarmasik: '', basak: 'ot' };
  var dokun = []; // yol kenarındaki iri çiçekler: çocuk dokununca sallanır, yaprak saçar
  function koy(tur, x, z, s, sy, yon, ton, tohum, yuk) {
    if ((tur === 'devlale' || tur === 'manoagac') && Math.abs(x - Y.egri(-z)) < 13 && !dokun.some(function (q) { return Math.abs(q.z - z) < 3.5 && Math.abs(q.x - x) < 3.5; })) dokun.push({ x: x, z: z, b: s });
    if (BIRLES[tur] !== undefined) { tur = BIRLES[tur]; if (!tur) return; }
    var seyrelt = SEYRELT[tur]; // sakin zemin: dikenli halı yerine az sayıda iri öbek
    if (seyrelt) { if ((tohum * 7.31) % 1 < seyrelt) return; if (tur === 'egrelti' && Math.abs(x - Y.egri(-z)) > 6) { s *= 1.5; sy *= 1.45; } }
    var gx = Math.floor(x / GOZE), gz = Math.floor(z / GOZE), k = gx + ',' + gz, g = HUC[k] || (HUC[k] = { x: (gx + 0.5) * GOZE, z: (gz + 0.5) * GOZE, y0: 1e9, y1: -1e9, t: {} });
    var y = Y.yukseklik(x, z) - (tur === 'ot' || tur === 'basak' ? 0.035 : 0) + (yuk || 0); g.y0 = Math.min(g.y0, tur === 'sacak' ? y - 4 : y); g.y1 = Math.max(g.y1, y); (g.t[tur] = g.t[tur] || []).push(x, y, z, yon, s, sy, tohum, ton);
  }
  var kovaE = {};
  function kovaKur() { Y.ENGEL.forEach(function (e) { var b = Math.floor(e.m / 20); for (var j = b - 1; j <= b + 1; j++) (kovaE[j] = kovaE[j] || []).push(e); }); }
  function engelde(m, d, pay, kucuk) { // pay: bitkinin yarıçapı
    var K = kovaE[Math.floor(m / 20)] || [];
    for (var i = 0; i < K.length; i++) {
      var e = K[i], dm = m - e.m, dd = d - e.d, r2 = dm * dm + dd * dd, t = e.tur;
      if (t === 'kutuk') { if (Math.abs(dm) < 0.55 + pay * 0.6 && Math.abs(dd) < e.en + 0.5) return true; }
      else if (t === 'icikutuk') { if ((m > 344 && m < 366 && Math.abs(d) < 2.3 + pay * 0.7) || (m > 343.5 && m < 347.5 && Math.abs(d) < 4.5) || (m > 340 && m < 345 && Math.abs(d) > 3.6 && Math.abs(d) < 8.4 && !kucuk)) return true; }
      else if (t === 'gecit') { if (m > 321 && m < 331 && Math.abs(d) < 7.6 + pay * 0.6) return true; }
      else if (t === 'yuva') { if (r2 < (6.5 + pay) * (6.5 + pay)) return true; }
      else if (IKI && (t === 'halka' || t === 'kaplumbaga')) continue; else if (IKI && t === 'kopru') { if (Math.abs(d) < 3.4 + pay && m > 288 && m < 350) return true; }
      else if (t === 'iz') { if (r2 < 1.7) return true; }
      else if (t === 'agac') { if (r2 < Math.pow(e.r * 1.22 + pay * 0.5, 2)) return true; }
      else if (t === 'yumurta') { if (r2 < Math.pow(1.3 + pay, 2)) return true; }
      else { var q = (e.r || 1) + pay * 0.6; if (r2 < q * q) return true; }
    }
    if (IKI) return m > Y.NEHIR.m0 - 6 && m < Y.NEHIR.m1 + 6 && Math.abs(d) < Y.NEHIR.su(m, d < 0 ? -1 : 1) + 0.5 + pay * 0.3;
    if (m > Y.NEHIR.m0 - 2 && m < Y.NEHIR.m1 + 2) return true;
    if (m > 575 && m < 658 && (Math.abs(d) < 3.6 + pay * 0.5 || (d > 3.9 - pay * 0.5 && d < 6.9 + pay * 0.5))) return true; // kaydırak oluğu ve dere
    return false;
  }
  /* T. rex'in dolaştığı yerler: gövde yok (trex_zeka) */
  var KORIDOR = [[74, 94, -26, -5], [310, 374, -14.5, -2], [365, 452, -16.5, -6], [444, 466, 1.5, 22.5], [564, 662, 4, 12.5]];
  function koridorda(m, d) { return KORIDOR.some(function (k) { return m > k[0] && m < k[1] && d > k[2] && d < k[3]; }); }
  /* uzun boyunlulara bakış pencereleri (dekor) */
  var PENCERE = [[405, -56], [418, 52], [545, -62]];
  function pencerede(m, d) { return PENCERE.some(function (p) { if (d * p[1] < 0 || Math.abs(d) > Math.abs(p[1]) + 9) return false; var t = kis(d / p[1], 0, 1); return m > p[0] - 34 * (1 - t) - 12 && m < p[0] + 12 * (1 - t) + 12; }); }
  function cayir(m) { return yum(360, 374, m) * (1 - yum(444, 458, m)); }
  function manzara(m, d) { return (d < 0 && m > 506 && m < 668) || (d > 0 && m > 738); } // uçurum yanları
  function egim(x, z) { var h = Y.yukseklik(x, z); return Math.max(Math.abs(Y.yukseklik(x + 0.7, z) - h), Math.abs(Y.yukseklik(x, z + 0.7) - h)) / 0.7; }
  function agacYakin(x, z, r) { var a = Math.floor(x / 10), b = Math.floor(z / 10); for (var i = a - 1; i <= a + 1; i++) for (var j = b - 1; j <= b + 1; j++) { var K = agKova[i + ',' + j]; if (K) for (var k = 0; k < K.length; k++) { var q = K[k], u = r + q.r; if ((q.x - x) * (q.x - x) + (q.z - z) * (q.z - z) < u * u) return true; } } return false; }
  /* GÖKYÜZÜ KORİDORU (gökkuşağı): tepe boyu yoldan yana uzaklaştıkça yükselir; ileride orman V biçiminde açılır */
  var TAVAN = 4, EGIM = 0.24;
  function agacEkle(tur, x, z, r, sy, yon, ton, tohum, engel) {
    var H = (tur === 'agacC' ? 13.5 : 34) * sy, Hm = TAVAN + EGIM * Math.abs(x - Y.egri(-z)); if (IKI) { Hm = tavan2(-z, Math.abs(x - Y.egri(-z))); if (engel) H = 0; }
    if (engel && !IKI) ton = -0.01 - ton; // yol üstündeki dev gövde: tam boy (ucu ekranın üstünden çıkar), dalsız taçsız (eksi ton)
    else if (H > Hm) { // kısa, tombul taçlı ağaç: her uzaklıkta boyanmış karton ağaç (başsız gövde olamaz)
      var k = kis(Hm / 14, IKI ? 0.3 : 0.45, 1.5);
      koy('kisa', x, z, k * (0.95 + 0.4 * tohum), k, yon, ton, tohum);
      var oo = { x: x, y: Y.yukseklik(x, z), z: z, r: Math.min(r, 0.6), tur: tur, engel: false }; agaclar.push(oo); var kk = Math.floor(x / 10) + ',' + Math.floor(z / 10); (agKova[kk] = agKova[kk] || []).push(oo); return;
    }
    koy(tur, x, z, r * (engel ? 0.9 : 1) / (tur === 'agacC' ? 0.45 : 1.4), sy, yon, ton, tohum);
    if (engel) koy('kok', x, z, r / 1.4 * (!IKI && z < -655 && z > -745 ? 0.65 : 1), 0.85 + 0.35 * tohum, yon * 1.7, 0.2, tohum); var o = { x: x, y: Y.yukseklik(x, z), z: z, r: r, tur: tur, engel: !!engel }; agaclar.push(o); var k = Math.floor(x / 10) + ',' + Math.floor(z / 10); (agKova[k] = agKova[k] || []).push(o);
  }
  function tara(tohum, ara, D, f) { // titrek ızgara; f(m,d,a,w,rnd,x,z)
    var r = DV.rasgele(tohum);
    for (var m = Y.BAS; m < Y.SON; m += ara) { var w = Y.yariEn(m), u = typeof D === 'number' ? D : D(w, m);
      for (var d = -u; d < u; d += ara) { var mm = m + r() * ara, dd = d + r() * ara; f(mm, dd, Math.abs(dd), w, r, Y.egri(mm) + dd, -mm); } }
  }
  /* ---------- 2. BÖLÜM yerleşimi: her bölge kendi bitkisiyle ---------- */
  function pn(a, b, c, e, m) { return yum(a, b, m) * (1 - yum(c, e, m)); }
  function tavan2(m, a) { // ağaç tepe boyu üst sınırı (m): gök açık, koruda gerçek dev orman
    var k = pn(206, 222, 280, 292, m); return DV.kar(m > 44 && m < 212 ? 3 + 0.17 * a : 4 + 0.24 * a, a > 15 ? 40 : 6, k); }
  function yerlestir2() {
    kovaKur(); var N = Y.NEHIR, K = Y.KANYON, n = 0;
    function uc(m) { return m > 566 && m < 786; }                                    // süzülüş boşluğu
    function kn(m) { return m > K.m0 - 3 && m < K.m1 + 3; }
    function kenar(m, d) { return m > N.m0 - 6 && m < N.m1 + 6 ? N.su(m, d < 0 ? -1 : 1) : Y.yariEn(m); }
    function pal(m) { var k = m > 925 ? (Math.floor(m / 9) % 2 ? 0 : 2) : m > 786 ? 2 : m > 484 ? 4 : m > 356 ? 4 : m > 284 ? 6 : m > 208 ? 2 : m > 48 ? (Math.floor(m / 23) % 3 === 2 ? 6 : 0) : 0; return (k + 0.5) / 8; }
    /* yol üstündeki ağaçlar: gerçek boylu değil, tombul taçlı (gökteki kovalayan görünsün) */
    Y.engel('agac').forEach(function (e) { var r = DV.rasgele(Math.round(e.m * 31 + 7)); n++; koy(e.m > 790 ? 'agacB' : 'agacC', e.x, e.z, e.r / 1.3, (e.m > 790 ? 0.36 : 0.58) + r() * 0.06, r() * 6.28, 0.3 + r() * 0.5, r()); koy('kok', e.x, e.z, e.r / 1.5, 0.7, r() * 6, 0.2, r());
      var o = { x: e.x, y: Y.yukseklik(e.x, e.z), z: e.z, r: e.r, tur: 'agacC', engel: true }, k = Math.floor(e.x / 10) + ',' + Math.floor(e.z / 10); agaclar.push(o); (agKova[k] = agKova[k] || []).push(o);
      for (var j = 0; j < 11; j++) { var a = (j + r() * 0.8) / 11 * 6.28, q = e.r * (1.05 + 0.3 * r()) + 0.1, bx = e.x + Math.sin(a) * q, bz = e.z + Math.cos(a) * q, v = r(); koy(v < 0.5 ? 'cicekC' : v < 0.8 ? 'cicekA' : 'ot', bx, bz, 0.55 + 0.25 * r(), 0.5 + 0.2 * r(), a, v < 0.8 ? pal(e.m) : 0.4, r()); } });
    /* dev ağaçların dibi: eğrelti halkası (gölge dairesinin arka yarısı) */
    Y.engel('devagac').forEach(function (e, i) { var r = DV.rasgele(500 + i), yan = e.d < 0 ? -1 : 1; for (var j = 0; j < 26; j++) { var a = r() * 6.28, q = e.r + 0.9 + 2.4 * r(), dd = Math.cos(a) * q, dm = Math.sin(a) * q; if (dd * yan < -0.4) continue; var s = 0.7 + 0.6 * r(); koy(r() < 0.7 ? 'egrelti' : 'genisB', e.x + dd, e.z - dm, s, s, r() * 6.28, r() * 0.6, r()); } });
    /* ağaçlar */
    tara(301, 6.4, 72, function (m, d, a, w, r, x, z) {
      if (uc(m) || kn(m) || m > 940) return; var u = r(), W = kenar(m, d), p, ek2 = 4, y = Y.yukseklik(x, z), alt = Y.taban(m) - y, koru = m > 210 && m < 290;
      if (m < 48) { if (a < 19) return; p = 0.5; }
      else if (m < 208) { if (d < 0 ? alt < 7 : a < 19) return; p = d < 0 ? 0.6 : 0.42; }
      else if (koru) { if (a < 18) return; p = 0.8; }
      else if (m < 356) { if (a < 9) return; p = 0.4; }
      else if (m < 486) { if (a < W + 6) return; p = 0.42; }
      else if (m < 566) { if (a < 14.5) return; p = 0.6; }
      else { if (d < 0 ? alt < 8 : a < 15) return; p = d < 0 ? 0.5 : 0.34; }
      if (u > p || egim(x, z) > (d < 0 && alt > 6 ? 0.8 : 1.0) || engelde(m, d, 2) || agacYakin(x, z, koru ? 3.6 : 3.2 + 2 * r())) return;
      var ra = 0.75 + 0.75 * r(); agacEkle(gurz(x * 0.6, z * 0.6) + r() * 0.3 > 0.68 ? 'agacB' : 'agacA', x, z, ra, 0.62 + 0.28 * ra, r() * 6.28, r() * 0.8, r());
      if (koru && a < 30 && r() < 0.5) koy('cali', x + 1.5, z + 1, 0.8, 0.8, r() * 6, 0.3 + 0.5 * r(), r());
    });
    /* orta boy: eğrelti ağaçları (koru, nehir kıyısı), sikad (kanyon), küçük tombul ağaç */
    tara(303, 3.9, 34, function (m, d, a, w, r, x, z) {
      if (uc(m) || m > 938) return; var u = r(), v = r(), W = kenar(m, d), g = gurz(x, z), p; if (a < Math.max(W + 2.6, m > 350 && m < 490 ? 0 : 8.5) || engelde(m, d, 1.2) || egim(x, z) > 0.95 || agacYakin(x, z, 1.5) || (m > 485 && m < 565 && a < 13)) return;
      if (kn(m)) { var hd = Y.yukseklik(x, z) - K.dy(d); if (hd > 6 || hd < 1.2) return; if (u < 0.2) koy('sikad', x, z, 1.3 + v, 1.2 + v, r() * 6.28, r() * 0.5, r()); else if (u < 0.34) koy('kisa', x, z, 0.4 + 0.2 * v, 0.4 + 0.15 * v, r() * 6, r(), r()); return; }
      p = m > 208 && m < 290 ? 0.34 : m > 350 && m < 490 ? 0.3 : m < 48 ? 0.16 : m < 208 ? 0.06 : m < 350 ? 0.16 : m < 566 ? 0.2 : 0.05;
      if (u < p * (0.5 + g)) { if (m < 208 && m > 48 && d < 0) return; koy('agacegr', x, z, 0.8 + v * 0.4, (m > 205 && m < 290 ? 0.8 : 0.6) + r() * 0.5, r() * 6.28, r() * 0.8, r()); }
      else if (u < p * 1.7) koy(m > 284 && m < 350 ? 'sikad' : v < 0.5 ? 'cicekC' : 'sikad', x, z, 1 + v * 0.5, 1 + v * 0.55, r() * 6.28, v < 0.5 && !(m > 284 && m < 350) ? pal(m) : r() * 0.5, r());
    });
    /* yuvaların çevresi: eğrelti yatağı, önü açık */
    Y.engel('yuva').forEach(function (e, k) { var r = DV.rasgele(31 + k); for (var j = 0; j < 90; j++) { var a = r() * 6.28, q = 7.6 + 4.5 * r() * r(), dm = Math.cos(a) * q, dd = Math.sin(a) * q; if (k ? dm < 4.5 : (dd > -1 || dm < -6)) continue; var x = e.x + dd, v = r(), s = 0.5 + 0.35 * r(); if (k && v > 0.6) koy(v > 0.8 ? 'cicekC' : 'cicekA', x, e.z - dm, 1.2 + s, 1.2 + s, r() * 6.28, pal(960 + v * 30), r()); else koy(v < 0.7 ? 'egrelti' : 'genisB', x, e.z - dm, s * 1.1, s, r() * 6.28, r() * 0.7, r()); } });
    /* alt bitki */
    tara(304, 1.5, 28, function (m, d, a, w, r, x, z) {
      if (uc(m)) return; var W = kenar(m, d), ic = a - W, u = r(), v = r(), tur = r(), g = gurz(x * 1.7, z * 1.7); if (ic < 0.95 || (m > 485 && m < 565 && a < 13)) return;
      var kr = m > 206 && m < 292, yog = kr ? 0.95 : m < 48 ? 0.7 : m < 208 ? 0.34 : m < 356 ? 0.5 : m < 566 ? 0.7 : 0.26; if (ic > 9) yog *= 0.6; if (ic > 16) yog *= 0.6; if (m > 936) { yog = 0.3; if (ic > 7) return; }
      if (u > yog || engelde(m, d, 0.5, true) || egim(x, z) > 1.0 || agacYakin(x, z, 0.15)) return; if (kn(m) && Y.yukseklik(x, z) - K.dy(d) < 0.6) return;
      var gen = kis(ic / 5, 0, 1), s = 0.55 + 0.5 * gen + 0.2 * v; if (ic < 2.5) s = Math.min(s, 0.75); if (g > 0.6) tur *= 0.55;
      if (kr) koy(tur < 0.72 ? 'egrelti' : tur < 0.88 ? 'genisB' : 'sikad', x, z, s * 1.15, s * 1.1, r() * 6.28, r() * 0.7, r());
      else if (m > 284 && m < 356) koy(tur < 0.4 ? 'uzun' : tur < 0.7 ? 'sikad' : 'egrelti', x, z, s, s, r() * 6.28, 0.5 + 0.5 * r(), r());
      else koy(tur < 0.45 ? 'egrelti' : tur < 0.62 ? 'genisB' : tur < 0.7 ? 'sikad' : 'uzun', x, z, s, s * 0.9, r() * 6.28, r() * 0.8, r());
    });
    /* çim ve küçük çiçek */
    tara(305, 0.82, function (w, m) { return (m > N.m0 - 6 && m < N.m1 + 6 ? 19 : w) + 4.5; }, function (m, d, a, w, r, x, z) {
      if (uc(m) || kn(m)) return; var W = kenar(m, d), k = a / W, u = r(), v = r(), g = gurz(x * 2.6, z * 2.6), ke = yum(1.9, 3.3, Math.abs(d - DV.arazi.patika(m))), yam = pn(50, 60, 204, 212, m), p = k < 1 ? 0.5 * ke * (0.16 + 0.75 * yum(0.32, 0.68, g)) : 0.6;
      if (u > p || engelde(m, d, 0.15) || egim(x, z) > 0.9) return; if (m > 484 && m < 566) return;
      if (yam > 0.5 && v < 0.12 && ke > 0.9 && a > 4.2) { koy(v < 0.05 ? 'cicekA' : 'cicekC', x, z, 0.6 + 0.4 * r(), 0.5 + 0.3 * r(), r() * 6.28, pal(m), r()); return; }
      if (PC && k > 1 && u < 0.05) { var kb = 0.45 + 0.25 * r(); koy(v < 0.4 ? 'cicekA' : v < 0.7 ? 'cicekB' : 'cicekC', x, z, kb, kb, r() * 6.28, pal(m), r()); return; }
      koy('ot', x, z, 0.85 + 0.45 * r(), k < 0.95 ? 0.1 + 0.13 * r() * (0.3 + ke) : 0.18 + 0.22 * r(), r() * 6.28, r() * 0.7, r());
    });
    /* çiçek öbekleri: yamaç ve zirve çok, koru ve kanyon az */
    (function () {
      var r = DV.rasgele(909);
      function obek(tur, m, d, n, boy, yay) { for (var i = 0; i < n; i++) { var mm = m + (r() - 0.5) * (yay || 2.4), dd = d + (r() - 0.5) * (yay || 1.4), x = Y.egri(mm) + dd; if (Math.abs(dd) < kenar(mm, dd) + 0.55 || engelde(mm, dd, 0.4, true) || egim(x, -mm) > 0.95) continue; var s = boy * (0.85 + 0.35 * r()); koy(tur, x, -mm, s, s, r() * 6.28, pal(m), r()); } }
      [-1, 1].forEach(function (yan) { var k = yan > 0 ? 0 : 1, m;
        for (m = Y.BAS + 5; m < 1000; m += (m > 48 && m < 208 ? 4 : m > 930 ? 4 : 6) + 3 * r(), k++) { if (uc(m) || kn(m) || (m > 483 && m < 566)) continue; var W = kenar(m, yan), yam = m > 48 && m < 208 || m > 930;
          obek(['cicekA', 'cicekC', 'cicekB'][m > 208 && m < 290 ? 2 : k % 3], m, yan * (W + 1.3 + 2 * r()), yam ? 3 : 2, 1.45); if (yam || r() < 0.4) obek(k % 2 ? 'cicekC' : 'cicekA', m + 1.4, yan * (W + 4 + 7 * r()), yam ? 3 : 2, 2.0, 3.6);
          if (r() < (yam ? 0.5 : 0.25) && !(m > 208 && m < 356)) obek(k % 2 ? 'manoagac' : 'devlale', m + 1, yan * (W + 2 + 3 * r()), 2, 1.2, 2.6); }
      });
      /* nehir: iki kıyıda sazlık */
      for (var i = 0; i < 230; i++) { var yan = i % 2 ? 1 : -1, m = N.m0 + 2 + (N.m1 - N.m0 - 8) * r(), ob = Math.sin(m * 0.21 + yan * 2) + 0.5 * Math.sin(m * 0.47); if (ob < -0.15) continue; var d = yan * (N.su(m, yan) - 0.9 + 1.7 * r()), x = Y.egri(m) + d, s = 0.75 + 0.45 * r(); if (egim(x, -m) > 1.4) continue; koy('saz', x, -m, s, s * (0.8 + 0.35 * r()), r() * 6.28, r(), r()); }
      /* mağara kayalığı: tepede ağaççıklar, ağızların üstünden ve duvarlardan sarkan yeşil perde */
      for (i = 0; i < 46; i++) { m = 491 + 69 * r(); d = (r() * 2 - 1) * 10.5; var ky = DV.arazi.kapakY(m, d), xx = Y.egri(m) + d, fk = ky - Y.yukseklik(xx, -m), tr = r(); if (tr < 0.3) koy('kisa', xx, -m, 0.35 + 0.25 * r(), 0.32 + 0.25 * r(), r() * 6, r(), r(), fk - 0.1); else koy(tr < 0.7 ? 'egrelti' : 'sikad', xx, -m, 1.2, 1.1, r() * 6.28, r() * 0.7, r(), fk); }
      [[486.6, 1, Math.PI], [563.4, -1, 0]].forEach(function (q) { for (var j = 0; j < 9; j++) { var dd = -9.5 + j * 2.4 + r(), yu = Math.sqrt(Math.max(4, 75 - dd * dd)) + 2 + 2.5 * r(), x = Y.egri(q[0]) + dd, m2 = q[0] - q[1] * (0.6 + 0.4 * r()); koy('sacak', x, -m2, 0.7 + 0.4 * r(), 0.5 + 0.45 * r(), q[1] > 0 ? 0 : Math.PI, r() * 0.7, r(), Y.taban(q[0]) + yu - Y.yukseklik(x, -m2)); } });
    })();
  }
  function yerlestir() {
    if (IKI) return yerlestir2();
    kovaKur(); var n = 0;
    Y.engel('agac').forEach(function (e) { var r = DV.rasgele(Math.round(e.m * 31 + 7)); n++; agacEkle(n % 5 === 3 || n % 5 === 0 ? 'agacB' : 'agacA', e.x, e.z, e.r, 0.92 + r() * 0.2, r() * 6.28, r() * 0.7, r(), true);
      for (var j = 0; j < 13; j++) { var a = (j + r() * 0.8) / 13 * 6.28, q = e.r * (1.0 + 0.32 * r()) + 0.08, v = r(), bx = e.x + Math.sin(a) * q, bz = e.z + Math.cos(a) * q; if (v < 0.42) koy('egrelti', bx, bz, 0.34 + 0.2 * r(), 0.22 + 0.06 * r(), a, r() * 0.6, r()); else if (v < 0.7) koy('yosun', bx, bz, 1 + r() * 0.5, 1.2, a, r() * 0.5, r()); else koy('ot', bx, bz, 0.6 + r() * 0.3, 0.16 + 0.08 * r(), a, r() * 0.5, r()); } // kök dipleri: 25 cm'yi geçmez
    });
    /* T. rex'in ilk çıkışı: iki yanda sık kapı ağaçları */
    [[71.5, -12.4, 1.3], [72.5, -17, 1.2], [96.5, -12.6, 1.4], [97.5, -16.5, 1.25], [70, -23, 1.1], [99, -22, 1.2]].forEach(function (a, i) { var x = Y.egri(a[0]) + a[1]; agacEkle(i % 2 ? 'agacB' : 'agacA', x, -a[0], a[2], 1, i * 1.7, 0.3, i * 0.13 + 0.1); koy('sarmasik', x, -a[0], a[2] / 1.4, 1, i * 2.1, 0.4, 0.3); });
    /* dev ağaçlar */
    tara(101, 6.2, 74, function (m, d, a, w, r, x, z) {
      var c = cayir(m), u = r(), man = manzara(m, d); var vadi = m > 540 && m < 600; if (vadi && a < 14) return;   // uzunboyunun tepesinden bakış açık
      if (a < 14 && !(a > Math.max(w + 3.8, 9) && r() < 0.07)) return; if (c > 0.3 && a < 24 + 5 * r()) return; if (m < 40 && a < 17) return; if (m > 738 && a < 24) return;
      if (koridorda(m, d) || pencerede(m, d) || engelde(m, d, 2)) return;
      var p = (0.3 + 0.36 * yum(14, 34, a)) * (c > 0.3 ? 0.65 : 1);
      if (man) { // uçurum: yalnız dipte, tepeleri yol hizasının altında
        var alt = Y.taban(m) - Y.yukseklik(x, z); if (d > 0 || alt < 9 || u > (m > 535 ? 0.8 : 0.4) || egim(x, z) > 0.55) return; var s = Math.min(alt - 3.5, 13) / 14; if (s > 0.5) agacEkle('agacC', x, z, 0.4, s, r() * 6.28, r(), r()); return;
      }
      if (u > p || egim(x, z) > 1.1) return; var ra = 0.75 + r() * 0.75 * yum(10, 20, a) + r() * 0.25; if (agacYakin(x, z, 3.4 + r() * 2)) return;
      agacEkle(gurz(x * 0.6, z * 0.6) + r() * 0.3 > 0.68 ? 'agacB' : 'agacA', x, z, ra, 0.62 + 0.28 * ra + r() * 0.12, r() * 6.28, r() * 0.8, r());
      if (a < 24 && r() < 0.35 && 0) koy('sarmasik', x, z, ra / 1.4, 0.7 + r() * 0.4, r() * 6.28, 0.2 + r() * 0.5, r());
    });
    /* geniş yapraklı orta ağaçlar */
    tara(102, 7.4, 58, function (m, d, a, w, r, x, z) {
      var c = cayir(m), u = r(); if (a < Math.max(w + 7, 15) || manzara(m, d) || (c > 0.3 && a < 27) || (m < 40 && a < 19) || (m > 735 && a < 26)) return; if (u > 0.42 || koridorda(m, d) || pencerede(m, d) || engelde(m, d, 3) || egim(x, z) > 1.1 || agacYakin(x, z, 2.6)) return;
      agacEkle('agacC', x, z, 0.36 + r() * 0.16, 0.75 + r() * 0.4, r() * 6.28, r(), r());
    });
    /* ağaç eğreltileri, manolya, büyük sikad: kameranın gezdiği yerin dışında. T. rex'in yararak çıktığı yer (m 446-464 sağ) sık */
    tara(103, 3.7, 34, function (m, d, a, w, r, x, z) {
      var c = cayir(m), u = r(), g = gurz(x, z), v = r(), yar = m > 444 && m < 468 && d > 0 && d < 23; if (a < Math.max(w + 4, yar ? 9.6 : 11.4) || (c > 0.3 && a < 20 && !yar) || manzara(m, d)) return; if (engelde(m, d, 1) || egim(x, z) > 1.0) return; var kor = koridorda(m, d) && !yar;
      if (m > 738 && u > 0.35) return; if (yar) u *= 0.5;
      if (u < 0.24 * (0.5 + g) && !kor && !pencerede(m, d) && !agacYakin(x, z, 1.3)) koy('agacegr', x, z, 0.8 + v * 0.4, 0.72 + r() * 0.62, r() * 6.28, r() * 0.8, r());
      else if (u < 0.40 && !agacYakin(x, z, 0.8)) { if (!kor) koy(yar && v > 0.5 ? 'manolya' : 'sikad', x, z, 1 + v * 0.5, 1 + v * 0.55, r() * 6.28, r() * 0.5, r()); }
      else if (u < 0.45 && !kor && a < 22 && !agacYakin(x, z, 1.4)) koy('manolya', x, z, 0.8 + v * 0.35, 0.75 + v * 0.35, r() * 6.28, r() * 0.6, r());
    });
    /* gün batımı çerçevesi: sağ uçurum kenarında iki zarif ağaç eğreltisi */
    [[749, 1.15], [797, 1.25]].forEach(function (t, i) { var d = Y.yariEn(t[0]) + 0.6; koy('agacegr', Y.egri(t[0]) + d, -t[0], 0.95, t[1], i * 2 + 0.4, 0.6, 0.2 + i * 0.3); });
    /* kaydırağın sağındaki dik kaya duvarı: tepe kenarından sarkan sarmaşık, dibinde ve tepesinde eğrelti saçağı */
    (function () { var r = DV.rasgele(77);
      for (var m = 578; m < 652; m += 1.25) { var x0 = Y.egri(m), en = 0, ed = 0, d, e; for (d = 5; d < 34; d += 0.5) { e = (Y.yukseklik(x0 + d + 0.5, -m) - Y.yukseklik(x0 + d, -m)) / 0.5; if (e > 1.6) { en = 1; ed = d; } else if (en && e < 1) break; } if (!en) continue;
        ed += 0.9; if (r() < 0.8) koy('sacak', x0 + ed, -m, 0.9 + r() * 0.5, 0.7 + r() * 0.9, -Math.PI / 2 + (r() - 0.5) * 0.5, r() * 0.8, r()); if (r() < 0.6) koy('egrelti', x0 + ed + 0.4 + r(), -m - 0.6, 1 + r() * 0.4, 0.9 + r() * 0.3, r() * 6.28, r(), r()); } })();
    /* yuvanın çevresi: arkada ve yanlarda eğrelti yatağı (önü açık) */
    Y.engel('yuva').forEach(function (e) { var r = DV.rasgele(31); for (var j = 0; j < 170; j++) { var a = r() * 6.28, q = 6.9 + 5.5 * r() * r(), dm = Math.cos(a) * q, dd = Math.sin(a) * q; if (dm < -1.5 && Math.abs(dd) < 5.5) continue; var x = Y.egri(e.m + dm) + e.d + dd, v = r(), s = 0.45 + 0.35 * r() + (dm > 3 ? 0.25 : 0); koy(v < 0.6 ? 'egrelti' : v < 0.78 ? 'genisB' : 'uzun', x, -e.m - dm, s * 1.1, s, r() * 6.28, r() * 0.7, r()); } });
    Y.engel('cali').forEach(function (e, i) { koy('cali', e.x, e.z, e.r / 2.55, 1.3, i * 1.3, 0.8 + (i % 3) * 0.1, (i * 0.37) % 1); });
    /* alt bitki: kenarda alçak, geride yükselen */
    function alt(m, d, a, w, r, x, z) {
      var c = cayir(m), u = r(), v = r(), g = gurz(x * 1.7, z * 1.7), kay = m > 574 && m < 658; if (a < w + 0.95) return;   // yol kenarı açık: göz yolda
      var ic = a - w, seyrek = ic > 14 ? 0.4 : ic > 9 ? 0.62 : 0.9; if (u > seyrek) return; if (m > 738 && d > 0 && ic > 2.6) return;
      var gen = kis(ic / 5, 0, 1), s = 0.52 + 0.5 * gen + 0.2 * v, tur = r(); if (a < Math.max(w + 2.2, 11)) s = Math.min(s, 0.72);   // yan koşu şeridi alçak kalır
      if (a > 6 && a < 11 && r() < 0.28) return;
      if (engelde(m, d, 0.5 * s, true) || egim(x, z) > 1.05 || agacYakin(x, z, 0.15)) return;
      if (c > 0.4 && ic < 12) { koy(tur < 0.3 ? 'uzun' : tur < 0.9 ? 'egrelti' : 'basak', x, z, 0.9 + v * 0.3, 0.75 + v * 0.35, r() * 6.28, 0.35 + r() * 0.65, r()); return; }
      if (g > 0.62) tur = tur * 0.55; else if (g < 0.36) tur = 0.45 + tur * 0.55; // kümelen
      if (tur < 0.50) koy('egrelti', x, z, s * (0.95 + r() * 0.3), s * (0.85 + r() * 0.3), r() * 6.28, r(), r());
      else if (tur < 0.62) koy('genisB', x, z, s * 0.95, s * 0.95, r() * 6.28, r(), r());
      else if (tur < 0.74) koy('genisA', x, z, s, s, r() * 6.28, r() * 0.8, r());
      else if (tur < 0.84) koy('atkuyruk', x, z, 0.9 + v * 0.4, s * 1.05, r() * 6.28, r() * 0.7, r());
      else if (tur < 0.90 && ic > 0.8) koy('sikad', x, z, 0.5 + 0.25 * gen, 0.5 + 0.3 * gen, r() * 6.28, r() * 0.5, r());
      else koy('uzun', x, z, s, s * 0.9, r() * 6.28, r() * 0.8, r());
    }
    tara(104, 1.45, 30, alt); if (PC) tara(204, 1.9, 44, alt);
    /* çayır: ot denizi (ortada kısa, yanda uzun) + yol içi çim ve yosun */
    function cim(m, d, a, w, r, x, z) {
      var c = cayir(m), u = r(), v = r(), g = gurz(x * 2.6, z * 2.6), k = a / w, pd = Math.abs(d - (DV.arazi && DV.arazi.patika ? DV.arazi.patika(m) : 0)), ke = yum(1.7, 3.1, pd); if (m > 575 && m < 657 && a < w) return; // ke: patikanın toprağında ot yok
      if (c > 0.4) { if (u > (a > 6 ? 0.6 : 0.92) * ke || engelde(m, d, 0.1)) return; var uz = yum(6.0, 9.5, a), h = 0.11 + 0.10 * ke * v + 0.42 * uz + 0.16 * uz * v; koy(uz > 0.15 && v > 0.82 ? 'basak' : 'ot', x, z, 0.75 + 0.35 * v, h, r() * 6.28, 0.2 + 0.6 * r(), r()); return; }
      if (m > 738 && k < 1 && a > 7 && v > 0.55 && u < 0.5) { if (PC) u *= 0.45; // bilgisayarda iki kat çiçek
         if (!engelde(m, d, 0.6)) { var cs = 0.55 + 0.35 * r(); if (u < 0.035) koy(v > 0.78 ? 'cicekA' : 'cicekC', x, z, cs, cs, r() * 6.28, 6.5 / 8, r()); else if (u < 0.12) koy('ot', x, z, 0.7, 0.13, r() * 6.28, 0.5, r()); } return; }
      var p = k < 1 ? 0.55 * ke * (0.16 + 0.75 * yum(0.32, 0.68, g)) * (m > 738 ? 1.3 : 1) + 0.3 * ke * yum(0.7, 1, k) : 0.72; if (u > p) return; if (engelde(m, d, 0.15) || egim(x, z) > 0.95) return;
      if (PC && k > 1 && u < 0.05) { var kb = 0.45 + 0.25 * r(); koy(v < 0.4 ? 'cicekA' : v < 0.7 ? 'cicekB' : 'cicekC', x, z, kb, kb, r() * 6.28, ((m > 576 ? 6 : m > 500 ? 4 : m > 362 ? 2 : 0) + 0.5) / 8, r()); return; } // bilgisayarda çimene serpili alçak çiçek
      if (k < 1 && v < 0.07) koy('yosun', x, z, 0.8 + r() * 0.8, 0.8 + r() * 0.5, r() * 6.28, r() * 0.6, r());
      else koy(k > 1 && v > 0.84 ? 'basak' : 'ot', x, z, 0.85 + 0.45 * r(), k < 0.95 ? 0.09 + 0.13 * r() * (0.3 + ke) : 0.18 + 0.22 * r(), r() * 6.28, r() * 0.7, r());
    }
    /* çiçek öbekleri ve her alanın kendi bitkisi */
    (function () {
      var r = DV.rasgele(808), N0 = Y.NEHIR.m0, N1 = Y.NEHIR.m1;
      function pal(m) { var k = m > 576 ? 6 : m > 500 ? 4 : m > 362 ? 2 : 0; return (k + 0.5) / 8; } // bölümün rengi
      function obek(tur, m, d, n, boy) { for (var i = 0; i < n; i++) { var mm = m + (r() - 0.5) * 2.4, dd = d + (r() - 0.5) * 1.4, x = Y.egri(mm) + dd; if (Math.abs(dd) < Y.yariEn(mm) + 0.55 || engelde(mm, dd, 0.4, true) || egim(x, -mm) > 0.95) continue; var s = boy * (0.85 + 0.35 * r()); koy(tur, x, -mm, s, s, r() * 6.28, tur === 'saz' ? r() : pal(mm), r()); } }
      [-1, 1].forEach(function (yan) {
        var k = yan > 0 ? 0 : 1;
        for (var m = Y.BAS + (yan > 0 ? 3 : 7); m < Y.SON; m += 6 + 4 * r(), k++) {
          var w = Y.yariEn(m), d = yan * (w + 1.2 + 1.8 * r()); if (m > 574 && m < 658) continue; if (m > N0 - 6 && m < N1 + 6) continue;
          var tur = cayir(m) > 0.4 ? (k % 3 ? 'cicekC' : 'cicekA') : m > 690 ? (k % 2 ? 'cicekC' : 'cicekA') : (k % 3 === 2 ? 'cicekC' : k % 2 ? 'cicekB' : 'cicekA');
          obek(tur, m, d, 2 + (r() * 2 | 0), 1.45);
          if (r() < 0.45) obek(tur, m + 2.5, yan * (w + 4.5 + 4 * r()), 3, 1.7);
          if (m > 696 && r() < 0.6) obek('saz', m + 1.5, yan * (w + 3 + 5 * r()), 2, 0.8); // gün batımı çayırı: altın sazlar
        }
      });
      /* yolun hemen yanında öne çıkan iri öbekler (koşarken görünür) */
      [-1, 1].forEach(function (yan) {
        var k = yan > 0 ? 0 : 1;
        for (var m = Y.BAS + (yan > 0 ? 6 : 12); m < Y.SON; m += 9 + 5 * r(), k++) {
          if ((m > 574 && m < 658) || (m > N0 - 3 && m < N1 + 3)) continue;
          var tur = k % 2 ? 'manoagac' : 'devlale', d = yan * Math.max(Y.yariEn(m) + 1.4, 4.2 + 2.4 * r());
          for (var i = 0; i < 3; i++) { var mm = m + i * 1.3 - 1.3 + r() * 0.6, dd = d + yan * (i === 1 ? 0 : 0.7 + r() * 0.8), x = Y.egri(mm) + dd, b = (i === 1 ? 1.3 : 0.85) + 0.2 * r();
            if (i && tur === 'manoagac') { if (i === 2) continue; } if (engelde(mm, dd, 0.7, true) || egim(x, -mm) > 0.95) continue; koy(tur, x, -mm, b, b, r() * 6.28, pal(mm), r()); }
        }
      });
      /* uzunboyun manzarasının önü: dev ağaç yerine alçak lale ve çiçek öbekleri */
      [554, 560, 566, 572].forEach(function (mm, i) { [-1, 1].forEach(function (yan) { obek(i % 2 ? 'cicekC' : 'cicekA', mm, yan * (Y.yariEn(mm) + 2 + 3 * r()), 3, 1.6); }); });
      /* dinozor çayırı: T. rex'in koridoru ve çalılar dışında, dalga dalga alçak çiçek kümeleri */
      for (var q = 372; q < 446; q += 5.5) [-1, 1].forEach(function (yan) { var dd = yan < 0 ? (r() < 0.5 ? -(Y.yariEn(q) + 0.9) : -(17.5 + 3 * r())) : Y.yariEn(q) + 1.2 + 6 * r(); obek(['cicekA', 'cicekC', 'cicekB'][(r() * 3) | 0], q + 2 * r(), dd, 4, 1.05); });
      for (q = 370; q < 448; q += 2.6) [-1, 1].forEach(function (yan) { // patikanın iki yanında alçak çiçekler: Feza geçince eğilir
        var d0 = yan * (yan < 0 ? 4.2 + 1.4 * r() : 4.6 + 7.5 * r()), tr = ['cicekC', 'cicekA', 'cicekB'][(r() * 3) | 0]; if (r() < 0.25) return;
        for (var j = 0; j < 3; j++) { var m2 = q + (r() - 0.5) * 1.8, d2 = d0 + (r() - 0.5) * 1.5; if (engelde(m2, d2, 0.5, true)) continue; var s2 = 0.4 + 0.2 * r(); koy(tr, Y.egri(m2) + d2, -m2, s2, s2, r() * 6.28, pal(m2), r()); } });
      /* nehrin iki kıyısı sazlık */
      for (var i = 0; i < 90; i++) { var on = i % 2, mm = on ? N0 + 0.3 - r() * 4 : N1 - 0.3 + r() * 4, dd = (r() < 0.5 ? -1 : 1) * (10 + 12 * r()), /* yalnız yan kenarlar: su ve uzunboyun açık */ x = Y.egri(mm) + dd; if (mm > 574 || egim(x, -mm) > 1.4) continue; var s = 0.6 + 0.3 * r(); koy('saz', x, -mm, s, s * (0.75 + 0.3 * r()), r() * 6.28, r(), r()); }
    })();
    tara(105, 0.78, function (w) { return w + 4.5; }, cim); if (PC) tara(205, 0.85, function (w) { return w + 12; }, cim);
  }

  /* ---------- çizim listeleri ---------- */
  var L = [], gozeler = [], son = { yog: 1, uz: 1 };
  function sirala(dizi, r) { var n = dizi.length / 8, a = new Float32Array(dizi); for (var i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); for (var k = 0; k < 8; k++) { var t = a[i * 8 + k]; a[i * 8 + k] = a[j * 8 + k]; a[j * 8 + k] = t; } } return a; }
  function hazirlaVeri() { var r = DV.rasgele(5); for (var k in HUC) { var g = HUC[k]; g.d = {}; for (var t in g.t) g.d[t] = sirala(g.t[t], r); g.t = null; gozeler.push(g); g.no = gozeler.length; g.uz = g.oy = g.gr = 0; } HUC = null; }
  function liste(ctx, geo, malz, tur, d0, d1, gec, golge, dm) {
    var top = 0, T = TUR[tur]; gozeler.forEach(function (g) { if (g.d[tur]) top += g.d[tur].length / 8; }); if (!top || !geo) return null;
    var kap = PC ? top : Math.min(top, golge ? 900 : /^(ot|basak)/.test(tur) ? 5200 : 2600), dizi = new Float32Array(kap * 8), ib = new THREE.InstancedInterleavedBuffer(dizi, 8, 1); ib.setUsage(THREE.DynamicDrawUsage);
    var g = new THREE.InstancedBufferGeometry(); g.index = geo.index; ['position', 'normal', 'uv', 'aRenk'].forEach(function (a) { g.setAttribute(a, geo.attributes[a]); }); if (geo.attributes._merkez) g.setAttribute('_merkez', geo.attributes._merkez);
    g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = 0;
    var me = new THREE.Mesh(g, malz); me.frustumCulled = false; me.matrixAutoUpdate = false; me.name = 'bitki_' + tur + (golge ? '_golge' : '_' + d0); me.receiveShadow = !golge && d0 < 60; if (!golge && !malz.defines.BI_KABUK) me.renderOrder = 1 + d0 / 1000; // yapraklar gövde, zemin ve kahramanlardan sonra, yakındaki önce: örtülen yaprak boyanmaz
    var l = { m: me, g: g, ib: ib, dizi: dizi, kap: kap, tur: tur, T: T, d0: d0, d1: d1, gec: gec, golge: !!golge, n: 0, iz: 0, ucg: geo.index.count / 3, ara: malz._ara || null, tasti: false,
      hep: !!T.govde || /^(cali|kisa|agacegr|sacak|kok|saz|cicek.|devlale|manoagac)$/.test(tur), sonuncu: d1 === T.lod[T.lod.length - 1][2] };
    if (golge) { me.castShadow = true; me.customDepthMaterial = dm; me.onBeforeShadow = function () { g.instanceCount = l.n; }; me.onAfterShadow = function () { g.instanceCount = 0; }; }
    ctx.sahne.add(me); L.push(l); return l;
  }
  var fr = new THREE.Frustum(), pm = new THREE.Matrix4(), gor = [], gorN = 0, R = GOZE * 0.71;
  function girer(l, g, d0, d1) { return l.golge ? g.oy < l.d1 + R + 0.8 : (g.gr > -l.T.yar && g.uz > d0 && g.uz < d1); }
  function doldur(l, zorla) { // görünen gözeleri tampona kopyala (küme değişmediyse hiçbir şey yapma)
    var iz = 17, n = 0, i, g, a, yog = l.hep ? 1 : son.yog, uz = l.sonuncu && !l.golge ? son.uz : 1, d0 = l.d0 - R - 0.8, d1 = l.d1 * uz + l.gec + R + 0.8;
    for (i = 0; i < gorN; i++) { g = gor[i]; if (g.d[l.tur] && girer(l, g, d0, d1)) iz = (iz + (Math.imul(g.no, 2654435761) ^ (g.no << 7))) | 0; }
    if (iz === l.iz && !zorla) return; l.iz = iz;
    for (i = 0; i < gorN; i++) { g = gor[i]; a = g.d[l.tur]; if (!a || !girer(l, g, d0, d1)) continue;
      var c = Math.ceil(a.length / 8 * yog); if (c > l.kap - n) { c = l.kap - n; l.tasti = true; } if (c <= 0) break;
      for (var j = 0, b = n * 8, s = c * 8; j < s; j++) l.dizi[b + j] = a[j]; n += c; }
    l.n = n; if (!l.golge) l.g.instanceCount = n; l.m.visible = n > 0; l.ib.clearUpdateRanges(); l.ib.addUpdateRange(0, n * 8); l.ib.needsUpdate = true;
  }
  var pv = new THREE.Vector3(), pen = 0, bas = new THREE.Vector2();
  function pencere(ctx) { // saklanan Feza'nın önündeki yaprak penceresi (çizim pikseli)
    var o = DV.durum.oyuncu, k = ctx.kamera, p = U.uPen.value, kl = DV.goruntu && DV.goruntu.kalite, oran = kl && kl.olcek ? kl.olcek / ctx.cizici.getPixelRatio() : 1, dl = DV.kamera && DV.kamera.delik;
    ctx.cizici.getDrawingBufferSize(bas).multiplyScalar(oran); if (dl) U.uDelik.value.set(dl.x * oran, dl.y * oran, dl.z * oran, dl.w); // sahne, tuvalden farklı ölçekte çizilir
    pen = DV.yaklas(pen, o.gizli ? 1 : 0, 6, DV.durum.dt || 0.016); if (pen < 0.03) { p.z = 0; return; }
    pv.set(o.x, o.y + 0.55, o.z); var uz = pv.distanceTo(U.uKam.value); pv.project(k);
    p.set((pv.x * 0.5 + 0.5) * bas.x, (pv.y * 0.5 + 0.5) * bas.y, pen * 0.62 / uz * k.projectionMatrix.elements[5] * 0.5 * bas.y, uz - 0.25);
  }
  var sk = { x: 1e9, y: 0, z: 0, ox: 1e9, oz: 0, a: 0, b: 0, c: 0, f: 0 }, yn = new THREE.Vector3(); // liste en son hangi bakış için kuruldu
  function guncelleListe(ctx, zorla) {
    var k = ctx.kamera, o = DV.durum.oyuncu, q = DV.goruntu && DV.goruntu.kalite, sv = q == null ? 2 : typeof q === 'number' ? q : q.seviye == null ? 2 : q.seviye, yog = PC ? 1 : sv < 0.5 ? 0.5 : sv < 1.5 ? 0.78 : 1, i, p;
    if (yog !== son.yog) { son.yog = yog; son.uz = sv < 0.5 ? 0.72 : sv < 1.5 ? 0.88 : 1; zorla = true; for (i = 0; i < L.length; i++) if (L[i].ara && L[i].sonuncu) { L[i].ara.value.z = L[i].d1 * son.uz; L[i].ara.value.w = L[i].d1 * son.uz + L[i].gec; } }
    k.updateMatrixWorld(); pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm); U.uKam.value.setFromMatrixPosition(k.matrixWorld); var kx = U.uKam.value.x, kz = U.uKam.value.z, ky = U.uKam.value.y, e = k.matrixWorld.elements, f0 = k.projectionMatrix.elements[0]; pencere(ctx);
    // kamera 0,7 m / 2° oynamadıkça küme aynı kalır; aşağıdaki pay (0,8 m + uzaklığın %4,2'si) aradaki kareleri örter
    if (!zorla && Math.abs(kx - sk.x) + Math.abs(ky - sk.y) + Math.abs(kz - sk.z) < 0.7 && Math.abs(o.x - sk.ox) + Math.abs(o.z - sk.oz) < 0.7 && yn.set(e[8], e[9], e[10]).normalize().x * sk.a + yn.y * sk.b + yn.z * sk.c > 0.99939 && Math.abs(f0 / sk.f - 1) < 0.02) return;
    yn.set(e[8], e[9], e[10]).normalize(); sk.x = kx; sk.y = ky; sk.z = kz; sk.ox = o.x; sk.oz = o.z; sk.a = yn.x; sk.b = yn.y; sk.c = yn.z; sk.f = f0; gorN = 0; var icte = IKI && DV.dunya2 && DV.dunya2.icerde > 0.9; // mağaranın içinde dışarısı çizilmez
    for (i = 0; i < gozeler.length; i++) {
      var g = gozeler[i], dx = g.x - kx, d2 = g.z - kz; if (icte && (g.z > -556 || g.z < -640)) continue; g.uz = Math.sqrt(dx * dx + d2 * d2); if (g.uz > GOR) continue;
      dx = g.x - o.x; d2 = g.z - o.z; g.oy = Math.sqrt(dx * dx + d2 * d2); var enaz = 1e9;
      for (p = 0; p < 6; p++) { var pl = fr.planes[p], nn = pl.normal, u = nn.x * g.x + nn.z * g.z + nn.y * (nn.y > 0 ? g.y1 + 34 : g.y0) + pl.constant + GOZE * 0.5 * (Math.abs(nn.x) + Math.abs(nn.z)); if (u < enaz) enaz = u; } enaz += 0.8 + g.uz * 0.042;
      if (enaz < -9 && g.oy > (PC ? 92 : 56)) continue; g.gr = enaz; // yerinde ekleme sıralaması (önden arkaya): çöp üretmez
      for (p = gorN++; p > 0 && gor[p - 1].uz > g.uz; p--) gor[p] = gor[p - 1]; gor[p] = g;
    }
    for (i = 0; i < L.length; i++) doldur(L[i], zorla);
  }

  /* ---------- ittirme ve silkinme ---------- */
  var itS = 2, silS = 0;
  function it(x, z, r, guc) { var a = U.uIt.value, i, en = -1; for (i = 2; i < ITN; i++) if (a[i].w > 0.02 && Math.hypot(a[i].x - x, a[i].y - z) < 1.2) { en = i; break; } if (en < 0) { en = itS; itS = itS + 1 >= ITN ? 2 : itS + 1; } a[en].set(x, z, r || 1, guc == null ? 1 : guc); }
  function silk(x, z, r, guc) { U.uSil.value[silS].set(x, z, 0, guc); U.uSilB.value[silS].x = r; silS = (silS + 1) % SILN; }

  DV.bitki = { it: it, silk: silk, govdeler: agaclar, _liste: L,
    bilgi: function () { var c = 0, u = 0, gc = 0, gu = 0, ay = {}; L.forEach(function (l) { if (!l.n) return; if (l.golge) { gc++; gu += l.n * l.ucg; } else { c++; u += l.n * l.ucg; ay[l.m.name.slice(6) + (l.m.material.defines.BI_KABUK ? 'k' : '')] = [l.n, Math.round(l.n * l.ucg)]; } if (l.tasti) ay[l.m.name + '!'] = 'TASTI'; }); return { cizim: c, ucgen: Math.round(u), golgeCizim: gc, golgeUcgen: Math.round(gu), ayrinti: ay }; } };
  var gizliydi = false;
  DV.modul('bitki', {
    kur: async function (ctx) {
      var g = await DV.model('bitki'); if (!g) return; var G = {}, mY, mK;
      g.scene.traverse(function (o) { if (!o.isMesh) return; var a = o.geometry; a.setAttribute('aRenk', a.attributes.color); a.deleteAttribute('color'); G[o.name] = a; if (o.material.name === 'yaprak') mY = o.material; else mK = o.material; });
      mY.normalMap = null; // yaprak normali düz: doku belleği boşa gitmesin
      if (!PC && window.createImageBitmap && mY.map.image.width > 1024) {
        try { mY.map.image = await createImageBitmap(mY.map.image, { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'high', premultiplyAlpha: 'none' }); mY.map.needsUpdate = true; } catch (hata) { /* tam boy kalır */ }
      }
      [mY.map, mK.map, mK.normalMap].forEach(function (t) { t.anisotropy = PC ? ctx.cizici.capabilities.getMaxAnisotropy() : 4; });
      yerlestir(); hazirlaVeri();
      function derinlik(kabuk, T) { var es = { value: T.es }, ar = { value: new THREE.Vector4(-2, -1, 900, 901) }, m = new THREE.MeshDepthMaterial(kabuk ? {} : { map: mY.map, alphaTest: 0.5 }); m.defines = kabuk ? { BI_KABUK: 1 } : T === TUR.cali ? { BI_CALI: 1, BI_GOLGE: 1 } : {}; m.onBeforeCompile = function (sh) { Object.assign(sh.uniforms, U, { uAra: ar, uEs: es }); yamaTepe(sh, true); }; return m; }
      function malz(tur, T, kabuk, uzak, d0, d1, gec) {
        var ara = { value: new THREE.Vector4(d0 ? (kabuk ? d0 + gec : d0) : -2, d0 ? d0 + gec : -1, d1, d1 + gec) }, es = { value: T.es }, m;
        if (kabuk) m = kabukYama(new THREE.MeshStandardMaterial({ map: mK.map, normalMap: mK.normalMap, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.95 }), ara, es, !d0); else m = yaprakYama(yaprakM(mY.map, d0 && !uzak && !PC ? null : mY.normalMap, uzak), ara, es, uzak, tur === 'cali', !PC && d0 && T.govde && !uzak ? 0.25 : 0, /^(ot|basak|uzun|yosun|atkuyruk|egrelti|genisA|genisB)$/.test(tur));
        if (!PC && d0 && T.govde && !kabuk && !uzak) { m.color.setScalar(0.85); m.roughness = 1; } // iPad'de gölge kısa: uzak tacın iç gölgesinin karşılığı
        if (tur === 'kisa') m.defines.BI_BAHAR = 1; if (T.govde && !kabuk && !uzak) m.defines.BI_TAC = 1; m.name = 'bitki_' + tur; m._ara = ara; return m;
      }
      var OZEL = { cicekA: cicekGeo('cicekA'), cicekB: cicekGeo('cicekB'), cicekC: cicekGeo('cicekC'), saz: sazGeo(), kok: kokGeo(), devlale: devGeo('devlale'), manoagac: devGeo('manoagac'), otY: otGeo(false), otU: otGeo(true) };
      if (!PC) { ['cicekA', 'cicekB', 'cicekC'].forEach(function (t) { OZEL[t + 'U'] = cicekGeo(t, true); }); OZEL.manoagacU = devGeo('manoagac', true); OZEL.devlaleU = devGeo('devlale', true); OZEL.sazU = sazGeo(true); }
      for (var tur in TUR) {
        if (OZEL[TUR[tur].lod[0][0]]) { var O = TUR[tur]; O.lod.forEach(function (x0) { var gc = 3, ar = { value: new THREE.Vector4(x0[1] ? x0[1] : -2, x0[1] ? x0[1] + gc : -1, x0[2], x0[2] + gc) }, es0 = { value: O.es }, om = tur === 'kok' ? kabukYama(new THREE.MeshStandardMaterial({ map: mK.map, roughness: 0.95 }), ar, es0, false) : cicekM(ar, es0, tur === 'ot'); om._ara = ar; liste(ctx, OZEL[x0[0]], om, tur, x0[1], x0[2], gc); }); continue; }
        var T = TUR[tur], gec = T.govde ? 4 : Math.max(2, T.lod[0][2] * 0.13);
        T.lod.forEach(function (x) { var ad = x[0], uzak = /^uzak/.test(ad), ucta = uzak ? 20 : gec;
          if (T.govde && !uzak) { liste(ctx, G[ad + '_g'], malz(tur, T, true, false, x[1], x[2], gec), tur, x[1], x[2], gec); liste(ctx, G[ad + '_y'], malz(tur, T, false, false, x[1], x[2], gec), tur, x[1], x[2], gec); }
          else { var m = malz(tur, T, false, uzak, x[1], x[2], gec); m._ara.value.w = x[2] + ucta; liste(ctx, G[ad], m, tur, x[1], x[2], ucta); } });
        if (T.golge) (T.govde ? ['_g', '_y'] : ['']).forEach(function (s) { var kb = s === '_g', m = new THREE.MeshBasicMaterial({ side: kb ? THREE.FrontSide : THREE.DoubleSide, map: kb ? null : mY.map, alphaTest: kb ? 0 : 0.5 }); m.defines = {}; if (!kb) m.shadowSide = THREE.DoubleSide; liste(ctx, G[T.golge + s], m, tur, 0, T.gm, 1, true, derinlik(kb, T)); });
      }
      yiginKur(ctx);
      DV.on('trexAdim', function (e) { silk(e.x, e.z, 13 + 7 * (e.guc || 1), 0.5 * (e.guc || 1)); });
      DV.on('dal', function (e) { silk(e.x, e.z, 7, 1.5); });
      DV.on('kukreme', function (e) { var t = DV.durum.trex; if (!e.uzak) silk(t.x, t.z, 34, 0.7); });
      guncelleListe(ctx, true);
    },
    guncelle: function (dt) {
      if (!L.length) return; var o = DV.durum.oyuncu, x = DV.durum.trex, a = U.uIt.value, i;
      a[0].x = DV.yaklas(a[0].x, o.x, 14, dt); a[0].y = DV.yaklas(a[0].y, o.z, 14, dt); if (Math.abs(a[0].x - o.x) + Math.abs(a[0].y - o.z) > 5) { a[0].x = o.x; a[0].y = o.z; } a[0].z = o.gizli ? 1.15 : 0.85; a[0].w = o.gizli ? 0.75 : 0.95;
      a[1].set(x.x, x.z, 3.4, x.hal === 'yok' ? 0 : 0.95);
      for (i = 2; i < ITN; i++) a[i].w = DV.yaklas(a[i].w, 0, 1.6, dt); for (i = 0; i < SILN; i++) U.uSil.value[i].z += dt;
      if (o.gizli !== gizliydi) { gizliydi = o.gizli; silk(o.x, o.z, 4.5, 1.6); }
      var bk = DV.efekt && DV.efekt.uBakis && DV.efekt.uBakis.value; if (bk && bk.w > 0.05) it(bk.x, bk.y, 2.6, bk.w * 0.4); // T. rex'in baktığı yerde otlar hafif eğilir
      U.uGor.value.set(o.x, o.y + 0.75, o.z, 0.9);
      if (yigin.length) { var kz = DV.ctx.kamera.position.z, yb = 1e9; for (i = 0; i < yigin.length; i++) yb = Math.min(yb, Math.abs(yigin[i].z - kz)); yig.visible = PC || yb < 95; } // iPad'de yaprak yığınları yalnız yakınındayken çizilir
      for (i = 0; i < yigin.length; i++) { var q = yigin[i]; if (q.t >= 0 && q.t < 0.3) { q.t += dt; yiginYaz(i); } }
    }
  });
  /* kamera bütün modüllerden sonra kesinleşir: liste çizimden hemen önce güncellenir */
  DV.on('hazir', function () {
    if (!L.length) return;
    if (DV.dekor && DV.dekor.susEkle) dokun.forEach(function (q) { var y = Y.yukseklik(q.x, q.z); DV.dekor.susEkle({ m: -q.z, x: q.x, y: y, z: q.z, h: 1.3 * q.b, tur: 'cicek', sabit: true, gecis: 0.001, vur: function () { silk(q.x, q.z, 2.2, 1.7); if (DV.efekt) DV.efekt.patlat('yaprak', q.x, y + 1.3, q.z, { n: 5, r: 1.2 }); } }); });
    var c = DV.ctx, g = DV.moduller.goruntu, ciz = g.ciz, isin = 2, f = function () {
      if (isin > 0) { isin--; L.forEach(function (l) { if (l.n) return; l.dizi.set([0, -500, 0, 0, 1, 1, 0, 0]); l.m.visible = true; if (l.golge) l.n = 1; else l.g.instanceCount = 1; l.iz = 0; l.ib.clearUpdateRanges(); l.ib.needsUpdate = true; }); return; } // ilk karelerde her şey bir kez çizilir: oyunda takılma olmaz
      guncelleListe(c, false); }; g.ciz = function () { DV.dene('bitki:liste', f); ciz.call(g); };
  });
})();
