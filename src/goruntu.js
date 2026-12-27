/* Görüntü: çizici, güneş, gölge, gökyüzü, sis, renk, kalite, ÇİZGİ ROMAN görünüşü. Sahibi: stil ajanı.

   ÇİZGİ ROMAN (SPEC2): ışık bütün malzemelerde 2-3 basamaklı (cel), gölge mor-mavi + seyrek tarama; son geçişte derinlikten mürekkep çizgisi.
   Hiçbir şey yapman gerekmez. İsteğe bağlı: DV.goruntu.hazirla(m, {cizgi: 2 kalın + dış hat halkası (iskeletliler ve MeshToonMaterial kendiliğinden) | 0.5 ince | 0 çizgisiz,
   tarama: false gölge taraması olmasın}). `cizgi` yalnız saydam olmayan ve alphaToCoverage kullanmayan malzemede işler.
   cizgi: 0 = bu şeyin kenarında hiç çizgi yok (ot, çimen); 0.5 = toplanacak şey (parlak hale). Islak parlama: {islak:0..1} (adında 'goz' geçen malzeme
   kendiliğinden); kendi ShaderMaterial'ında parlama noktası: float dvPiril(dunyaKonumu, dunyaNormali). Derinliğe yazmayan (depthWrite:false) şeyler çizgi almaz; kendi ShaderMaterial'ında çizgiyi kendin boyayabilirsin.

   DİĞER AJANLAR İÇİN KISA KILAVUZ
   - Sıradan THREE malzemeleri (Standard, Physical, Lambert, Basic, Sprite, Points) HİÇBİR ŞEY yapmadan güneşi, ortam ışığını, yansımayı,
     yükseklik sisini, yaprak ışık lekelerini ve film rengini alır. onBeforeCompile vermen bunu bozmaz (ortak ayarlar kendiliğinden eklenir).
   - Kendi ShaderMaterial'ın: `fog: true` ver, tepe gölgelendiricide `#include <fog_pars_vertex>` + (vec4 mvPosition tanımlıyken) `#include <fog_vertex>`,
     parçada `#include <fog_pars_fragment>` + sonda `#include <tonemapping_fragment>` `#include <colorspace_fragment>` `#include <fog_fragment>`.
     (fog:true olan ShaderMaterial'da uniforms içine THREE.UniformsLib.fog koy: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), {...}).)
   - DV.goruntu.u içindeki her şey bütün malzemelere bağlıdır; gölgelendiricinde `uniform float uZaman;` diye tanımlaman yeter:
     uZaman float sn | uRuzgar vec4 (yönX, yönZ, güç 0..1, esinti 0..1) | uGun float 0..1 | uSisRenk vec3 | uGunesYon vec3 (güneşE doğru, dünya)
     uGunesRenk vec3 | uOrtam vec3 (yukarı bakan yüzeyin ortam ışığı) | uPozlama float
   - GLSL yardımcıları (parça gölgelendirici): vec3 dvGok(vec3 yon) gökyüzü rengi; vec3 dvYansi(vec3 yon, float puruz); vec3 dvOrtam(vec3 normal);
     float dvLeke(vec3 dunyaKonumu) yaprak arası ışık 0..1; vec3 dvSis(vec3 renk, vec3 kameradanDunyaVektoru).
     Tepe gölgelendiricide: vec3 dvRuzgar(vec3 dunyaKonumu, float esneklik) → dünya kayması (m).
   - DV.goruntu.hazirla(malzeme, {bitki:0..1 ışığı geçiren yaprak, deri:0..1 yumuşak ten/hayvan derisi, lekesiz:true, kenar:0..1.5 kenar ışığı, sis:0..1 sis payı}).
     İskeletli (SkinnedMesh) her şey kendiliğinden kenar:1, sis:0.5 alır; istemezsen kendin ver.
   - Gölge: yarıçap sabit, sınır yuvarlak ve yumuşak; bilgisayarda iki harita (yakın 34 m keskin + uzak 128 m), iPad'de tek (32 m). DV.goruntu.odak(x,y,z) merkezi o kare için değiştirir (yumuşak kayar, kesmede atlar).
   - 3. bölüm: DV.patlama.isik {r,g,b,guc,x,y,z} sahneye vurur; kor nehrin (Y.KOR) ve kraterin (Y.KRATER) çevresine ılık parıltı kendiliğinden düşer. DV.goruntu.kalite {olcek 1..1.5, gpuMs, sabit}; ?kalite=1.5 sabitler.
   - Bilgisayarda (DV.pc) kısıntı yok: ölçek en az 2, 8x yumuşatma, iki basamaklı 4096 gölge, yarım çözünürlükte parlama/ışın, her karede çizim; uyarlama kapalı.
     iPad'de ölçek 1.25'ten başlar, 1.0-1.5 arasında kendini ayarlar. Tek çekime özel ışık: CEKIM tablosu (DV.kamera.ad ile eşleşir).  */
(function () {
  'use strict';
  var kis = DV.kis, kar = DV.kar;
  var B2 = DV.bolum === 2 || DV.bolum>=4, B3 = DV.bolum === 3, IKI = B2 || B3 || DV.bolum >= 4;   // IKI: gün akışı (DV.yol.gun) olan bölümler; B2 mağara, ay; B3 kor nehir, krater, patlama ışığı. 1. bölüm bunların hiçbirini almaz
  var N = B3 ? 25 : IKI ? 20 : 16, D = new Float32Array(N * 4);           // bütün malzemelerin okuduğu tek dizi
  var beyaz = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); beyaz.needsUpdate = true;
  var u = {
    uDV: { value: D }, uDVDoku: { value: beyaz }, uZaman: { value: 0 }, uRuzgar: { value: new THREE.Vector4(0.8, -0.6, 0.35, 0) }, uGun: { value: 0 },
    uSisRenk: { value: new THREE.Color() }, uGunesYon: { value: new THREE.Vector3(0, 1, 0) }, uGunesRenk: { value: new THREE.Color() }, uOrtam: { value: new THREE.Color() }, uPozlama: { value: 1 },
    /* 2. bölüm (1. bölümde hep gündüz değerinde kalır): uGece 0..1 | uAltin 0..1 gün batımı | uMagara 0..1 | uIsikYon ışığın geldiği yön (uGunesYon gökteki güneş/ay) |
       uGunTon: ışık almayan boyalı şeylerin (toneMapped:false) çarpanı | uBulA, uBulG: boyalı bulutun ışıklı ve gölgeli rengi */
    uGece: { value: 0 }, uAltin: { value: 0 }, uMagara: { value: 0 }, uIsikYon: { value: new THREE.Vector3(0, 1, 0) }, uGunTon: { value: new THREE.Color(1, 1, 1) }, uBulA: { value: new THREE.Color('#fffbf2') }, uBulG: { value: new THREE.Color('#d2d9fb') }
  };

  /* ---------- 1. Ortak gölgelendirici parçaları ---------- */
  var C = THREE.ShaderChunk;
  var TANIM = `
#ifndef DV_TANIM
#define DV_TANIM
uniform highp vec4 uDV[ ${N} ];
#define dvGunes uDV[0].xyz
#define dvZaman uDV[0].w
#define dvGunesIsi uDV[1].rgb
#define dvTepe uDV[2].rgb
#define dvAcik uDV[2].w
#define dvUfuk uDV[3].rgb
#define dvHale uDV[3].w
#define dvOrtTepe uDV[4].rgb
#define dvOrtYan uDV[5].rgb
#define dvOrtYer uDV[6].rgb
#define dvSisA uDV[7]
#define dvSisB uDV[8]
#define dvLekeA uDV[9]
#define dvRuz uDV[10]
#define dvRenk uDV[11]
#define dvGolgeTon uDV[12].rgb
#define dvIsikTon uDV[13].rgb
#define dvSisR uDV[14].rgb
#define dvDolgu uDV[15]
#endif
`;
  if (IKI) TANIM = TANIM.replace('#define dvDolgu uDV[15]', `#define dvDolgu uDV[15]
#define dvGece uDV[4].w
#define dvAltin uDV[5].w
#define dvMagara uDV[6].w`);
  var KUT = TANIM + `
#ifndef DV_KUT
#define DV_KUT
uniform sampler2D uDVDoku;
vec3 dvSisRenk( vec3 v ) {                          // sisin/ufkun rengi: güneşe doğru ısınır
	float s = max( dot( v, dvGunes ), 0.0 );
	float s2 = s * s; float s8 = s2 * s2 * s2 * s2;
	return dvSisR + dvGunesIsi * ( 0.16 * s2 * s + 0.5 * s8 ) * dvHale;
}
vec3 dvGok( vec3 v ) {
	float h = max( v.y, 0.0 );
	vec3 c = mix( dvUfuk, dvTepe, 1.0 - exp( - h * 5.5 ) );
	float s = max( dot( v, dvGunes ), 0.0 );
	float s2 = s * s; float s8 = s2 * s2 * s2 * s2; float s32 = s8 * s8 * s8 * s8;
	c += dvGunesIsi * ( 0.10 * s2 * s + 0.30 * s8 + 0.8 * s32 * s8 ) * dvHale;
	return mix( c, dvSisRenk( v ), exp( - h * dvSisB.w ) );
}
vec3 dvOrtam( vec3 n ) {                            // yarım küre + güneş tarafı: yayılmış ışık (radyans)
	vec3 yan = dvOrtYan + dvGunesIsi * ( 0.055 * dvHale * max( dot( n.xz, dvGunes.xz ), 0.0 ) );
	return ( n.y > 0.0 ? mix( yan, dvOrtTepe, n.y * ( 2.0 - n.y ) ) : mix( yan, dvOrtYer, - n.y ) ) * 1.3;
}
vec3 dvYansi( vec3 r, float p ) {                   // yansıyan çevre, pürüze göre yumuşak
	vec3 y = dvOrtam( normalize( r + vec3( 0.0, 0.15, 0.0 ) ) );
	vec3 g = r.y > 0.0 ? dvGok( r ) : mix( dvSisRenk( r ), dvOrtYer, min( - r.y * 3.0, 1.0 ) );
	return mix( mix( y, g, dvAcik ), y, smoothstep( 0.1, 0.75, p ) );
}
vec3 dvTon( vec3 c ) { return ( c + 0.004 ) / ( max( c.r, max( c.g, c.b ) ) + 0.004 ); }   // yüzeyin salt tonu: eklenen ışık koyu saçı grileştirmesin
float dvPiril( vec3 p, vec3 n ) {                   // su, ıslak çamur, göz: küçük keskin güneş lekesi 0..1
	return smoothstep( 0.45, 0.65, pow( max( dot( n, normalize( normalize( cameraPosition - p ) + dvGunes ) ), 0.0 ), 200.0 ) );
}
float dvLeke( vec3 p ) {                            // yaprakların arasından süzülen ışık
	if ( dvLekeA.x < 0.01 ) return 1.0;
	vec2 q = p.xz - dvGunes.xz * ( p.y / max( dvGunes.y, 0.25 ) );
	vec2 k = vec2( sin( dvZaman * 0.31 + q.x * 0.05 ), cos( dvZaman * 0.27 + q.y * 0.06 ) ) * 0.014 * ( 0.4 + dvRuz.z );
	float a = texture2D( uDVDoku, q * dvLekeA.y + k ).a;
	float b = texture2D( uDVDoku, vec2( q.x * 0.8 + q.y * 0.6, q.y * 0.8 - q.x * 0.6 ) * dvLekeA.y * 0.43 + 0.37 - k ).a; // iki katman ters kayar: leke biçimi yavaşça değişir
	float l = smoothstep( 0.08, 0.62, a * 0.75 + b * 0.55 + a * b * 0.5 );
	return mix( 1.0, dvLekeA.z + ( 1.0 - dvLekeA.z ) * l * 1.25, dvLekeA.x );
}
float dvSisOran( vec3 v ) {
	float L = length( v );
	float d = max( L - dvSisB.x, 0.0 );
	float b = dvSisA.y, k = ( v.y < - 5.0 ? - 5.0 + ( v.y + 5.0 ) * 0.12 : v.y ) * b; // derin vadi yalnız uzaklıkla sislenir
	float yk = exp( clamp( - ( cameraPosition.y - dvSisA.z ) * b, - 20.0, 2.0 ) );
	float ort = abs( k ) > 0.001 ? ( 1.0 - exp( clamp( - k, - 20.0, 6.0 ) ) ) / k : 1.0;
	float t = dvSisA.x * d * yk * ort * ( 0.2 + 0.8 * smoothstep( - 18.0, - 5.0, v.y ) ) + dvSisB.y * d;
	return min( 1.0 - exp( - t ), dvSisA.w );
}
vec3 dvSis( vec3 c, vec3 v ) { return mix( c, dvSisRenk( normalize( v ) ), dvSisOran( v ) ); }
vec3 dvFilm( vec3 c ) {                             // ton eğrisi: rengi koruyan omuz + yarı ton kontrastı + ışık/gölge tonu
	c = max( c * dvRenk.x, 0.0 );
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	c = max( mix( vec3( l ), c, dvRenk.z ), 0.0 );
	c *= pow( ( l + 1e-4 ) / 0.15, dvRenk.y - 1.0 );
	c *= mix( dvGolgeTon, dvIsikTon, smoothstep( 0.0, 0.75, l ) );
	float t = max( c.r, max( c.g, c.b ) );
	const float S = 0.72; const float d = 1.0 - S;
	if ( t > S ) {
		float y = 1.0 - d * d / ( t + d - S );
		c *= y / t;
		c = mix( c, vec3( y ), 1.0 - 1.0 / ( 0.16 * ( t - y ) + 1.0 ) );
	}
	return c;
}
#endif
`;
  C.tonemapping_pars_fragment = '#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n' + KUT + 'vec3 CustomToneMapping( vec3 color ) { return dvFilm( color ); }\n';
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;\nvarying vec3 vSisV;\n#endif\n' + TANIM + `
#ifndef DV_RUZGAR
#define DV_RUZGAR
vec3 dvRuzgar( vec3 p, float e ) {
	float z = dvZaman, a = dot( p.xz, dvRuz.xy );
	float esinti = 0.55 + 0.45 * sin( z * 0.7 - a * 0.13 ) + dvRuz.w * ( 0.5 + 0.5 * sin( z * 2.3 - a * 0.35 ) );
	float t = sin( z * 1.9 + a * 0.6 + p.y * 0.35 ) * 0.5 + sin( z * 4.3 + p.x * 1.7 + p.z * 1.3 ) * 0.18;
	vec2 y = dvRuz.xy * ( esinti * 0.7 + t * 0.6 ) + vec2( - dvRuz.y, dvRuz.x ) * t * 0.35;
	return vec3( y.x, - 0.18 * dot( y, y ), y.y ) * ( dvRuz.z * e );
}
#endif
`;
  C.fog_vertex = '#ifdef USE_FOG\nvFogDepth = - mvPosition.z;\nvSisV = mvPosition.xyz * mat3( viewMatrix );\n#endif\n';
  C.fog_pars_fragment = KUT + '#ifdef USE_FOG\nvarying float vFogDepth;\nvarying vec3 vSisV;\n#endif\n';
  var SISLE = `
#if defined( USE_FOG ) && ! defined( DV_SIS_OLDU )
	#define DV_SIS_OLDU
	#ifndef DV_SIS
	#define DV_SIS 1.0
	#endif
	#if defined( DV_KATKI )
		gl_FragColor.rgb *= 1.0 - dvSisOran( vSisV );
	#elif defined( PREMULTIPLIED_ALPHA )
		gl_FragColor.rgb = mix( gl_FragColor.rgb, dvSisRenk( normalize( vSisV ) ) * gl_FragColor.a, dvSisOran( vSisV ) * DV_SIS );
	#else
		gl_FragColor.rgb = mix( gl_FragColor.rgb, dvSisRenk( normalize( vSisV ) ), dvSisOran( vSisV ) * DV_SIS );
	#endif
#endif
`;
  C.tonemapping_fragment = SISLE + C.tonemapping_fragment;
  C.fog_fragment = SISLE;

  C.alphatest_fragment += `
#if defined( DV_BITKI ) && defined( USE_FOG )
	{   // yüksek taçta yuvarlak boşluklar: aradan gök görünsün (dünyaya sabit)
		vec3 dvH = vSisV + cameraPosition;
		if ( dvH.y > dvSisA.z + 7.5 && texture2D( uDVDoku, dvH.xz * 0.037 + dvH.y * vec2( 0.021, 0.033 ) ).r > 0.545 ) discard;
	}
#endif
`;
  C.dithering_fragment += '\n#ifdef DV_MASKE\ngl_FragColor.a = DV_MASKE;\n#endif\n';

  /* ışık: basamaklı (cel) güneş, leke, yaprak; ortam ve yansıma */
  function degis(ad, a, b) { if (C[ad].indexOf(a) < 0) { DV.hatalar.push('goruntu: parça yok ' + ad); return; } C[ad] = C[ad].replace(a, b); }
  var DIR = C.lights_fragment_begin, i0 = DIR.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), i1 = DIR.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  C.lights_fragment_begin = DIR.slice(0, i0) + `
#if defined( USE_FOG )
	vec3 dvP = vSisV + cameraPosition;
#endif
vec3 dvN = normalize( geometryNormal * mat3( viewMatrix ) );
float dvTaraK = 1.0;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
{
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	float dvG = 1.0;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
		DirectionalLightShadow dls = directionalLightShadows[ 0 ];
		if ( receiveShadow ) dvG = dvGolgeAl( getShadow( directionalShadowMap[ 0 ], dls.shadowMapSize, 1.0, dls.shadowBias, dls.shadowRadius, vDirectionalShadowCoord[ 0 ] ), vDirectionalShadowCoord[ 0 ].xy
			#if NUM_DIR_LIGHT_SHADOWS > 1
				, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, 1.0, vDirectionalShadowCoord[ 1 ] ), vDirectionalShadowCoord[ 1 ].xy
			#endif
			);
	#endif
` + ( DV.bolum >= 4 ? `
	#ifdef DV_ZEMIN45   /* yerde iri koyu leke yok: gölge açık kalır, içine fırça fırça güneş düşer */
		dvG = smoothstep( 0.32, 0.68, dvG ); { vec4 dvY = texture2D( uDVDoku, dvP.xz * 0.043 ); float dvGi = dvY.r * 0.6 + texture2D( uDVDoku, dvP.zx * 0.115 ).g * 0.4; dvG = mix( 0.60, 1.0, max( dvG, smoothstep( 0.47, 0.50, dvGi ) ) ); }
	#else
		dvG = mix( 0.34, 1.0, smoothstep( 0.32, 0.68, dvG ) );
	#endif
` : `	dvG = mix( 0.16, 1.0, smoothstep( 0.32, 0.68, dvG ) );              // gölge de aydınlık kalır
`) + `	#if defined( USE_FOG ) && ! defined( DV_LEKESIZ )
		dvG *= mix( 1.0, smoothstep( 0.42, 0.62, dvLeke( dvP ) ), 0.85 );   // yaprak arası ışık da çizgi film lekesi
	#endif
	/* normal haritasının pürüzü basamak kenarını kirletmesin */
	vec3 dvNc = normalize( mix( nonPerturbedNormal, geometryNormal, 0.3 ) );
	float dvNd = dot( dvNc, directLight.direction );
	#ifdef DV_BITKI
		dvNd = dvNd * 0.45 + 0.5;
	#endif
	float dvB1 = smoothstep( 0.02, 0.09, dvNd ) * dvG;
	float dvGolgede = 1.0 - smoothstep( 0.2, 0.8, dvB1 );
	float dvB2 = smoothstep( 0.52, 0.59, dvNd ) * dvG;
	float dvBant = 0.76 * dvB1 + 0.30 * dvB2;
	reflectedLight.directDiffuse += directLight.color * dvBant * material.diffuseColor * RECIPROCAL_PI;
	#ifdef STANDARD
		float dvNH = saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) );
		float dvPz = 1.0 - material.roughness;
		reflectedLight.directSpecular += directLight.color * ( smoothstep( 0.45, 0.6, pow( dvNH, mix( 40.0, 500.0, dvPz ) ) ) * dvPz * dvPz * dvB1 * ( dvPz > 0.72 ? 2.0 : 0.6 ) );
	#endif
	#ifdef DV_ISLAK
		{
			float dvIh = saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) );
			float dvIf = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) );
			reflectedLight.directSpecular += ( directionalLights[ 0 ].color * ( 0.7 * smoothstep( 0.4, 0.62, pow( dvIh, 220.0 ) ) + 0.08 * pow( dvIh, 24.0 ) ) * ( 0.35 + 0.65 * dvB1 ) + dvUfuk * ( 0.22 * dvIf * dvIf * dvIf ) ) * DV_ISLAK;
		}
	#endif
	#ifdef DV_KENAR
		float dvK = smoothstep( 0.52, 0.80, 1.0 - saturate( dot( dvNc, geometryViewDir ) ) ) * smoothstep( -0.3, 0.3, dvN.y );
		reflectedLight.directDiffuse += ( directionalLights[ 0 ].color * 0.10 * ( 0.3 + max( dot( dvN, dvGunes ), 0.0 ) ) + dvOrtTepe * 0.18 ) * ( material.diffuseColor + 0.04 ) * dvK * DV_KENAR;
		reflectedLight.directDiffuse += vec3( 0.46, 0.31, 0.13 ) * ( material.diffuseColor + 0.22 ) * dvK * DV_KENAR;   // yumuşak sıcak kenar ışığı
		reflectedLight.indirectDiffuse += material.diffuseColor * DV_KENAR * ( 0.16 + 0.22 * saturate( dot( geometryNormal, geometryViewDir ) ) );   // önden dolgu: yüzler aydınlık
		#ifdef dvGece
			reflectedLight.indirectDiffuse += material.diffuseColor * vec3( 0.26, 0.13, 0.03 ) * ( DV_KENAR * dvGece * ( 0.4 + 0.6 * saturate( dot( geometryNormal, geometryViewDir ) ) ) );   // gece: yüzler sıcak ve doğal tende
		#endif
	#endif
	/* gölgede seyrek tarama: dünyaya sabit, piksel altına inince söner */
	#if defined( USE_FOG ) && ! defined( DV_TARAMASIZ ) && ! defined( DV_BITKI ) && ! defined( DV_KENAR )
	{
		float dvU = dot( dvP, vec3( 6.1, 7.7, 3.4 ) );
		float dvW = fwidth( dvU );
		vec4 dvGr = texture2D( uDVDoku, ( dvP.xz + dvP.y * vec2( 0.7, 0.4 ) ) * 0.11 );
		float dvH = abs( fract( dvU + dvGr.g * 0.6 ) - 0.5 ) * 2.0;           // 0 = çizginin ortası
		float dvC = 1.0 - smoothstep( 0.16, 0.16 + dvW * 2.0 + 0.04, dvH );
		float dvKes = texture2D( uDVDoku, vec2( dot( dvP, vec3( 0.8, -0.55, 0.2 ) ) * 0.55, dvU * 0.031 ) ).g;   // çizgi kısa kısa kesilir
		dvTaraK = 1.0 - 0.27 * ( 1.0 - smoothstep( 0.55, 0.8, dvN.y ) ) * dvC * dvGolgede * ( 1.0 - smoothstep( 0.16, 0.42, dvW ) ) * smoothstep( 0.52, 0.62, dvGr.r ) * smoothstep( 0.46, 0.56, dvKes );
	}
	#endif
}
#endif
` + DIR.slice(i1);
  C.lights_fragment_end += '\n#if defined( RE_IndirectDiffuse )\n\treflectedLight.indirectDiffuse *= dvTaraK;\n#endif\n';
  degis('lights_fragment_maps', '#if defined( RE_IndirectDiffuse )', '#if defined( RE_IndirectDiffuse )\n\tirradiance += dvOrtam( normalize( mix( dvN, vec3( 0.0, 1.0, 0.0 ), 0.35 ) ) ) * PI;');
  C.lights_fragment_maps += `
#if defined( RE_IndirectDiffuse )
	if ( dvDolgu.w > 0.0 ) {                       // yalnız özel çekimlerde (CEKIM): güneşe karşı kadrajda altın dolgu ve sıcak kenar
		float dvF = saturate( dot( geometryNormal, geometryViewDir ) );
		irradiance += dvDolgu.rgb * PI * ( 0.45 + 0.55 * dvF );
		float dvS = pow( 1.0 - dvF, 2.5 ) * dvDolgu.w * smoothstep( - 0.35, 0.5, dot( dvN, dvGunes ) + dvN.y * 0.4 );
		reflectedLight.directDiffuse += dvGunesIsi * ( material.diffuseColor * 1.5 + 0.10 * dvTon( material.diffuseColor ) ) * dvS;
	}
#endif
`;
  C.lights_fragment_maps += `
#if defined( RE_IndirectSpecular ) && ! defined( USE_ENVMAP )
	vec3 dvR = reflect( - geometryViewDir, geometryNormal ) * mat3( viewMatrix );
	radiance += dvYansi( normalize( dvR ), material.roughness ) * 0.18;
	#ifdef DV_KENAR
		radiance *= mix( vec3( 1.0 ), dvTon( material.diffuseColor ), 0.85 * smoothstep( 0.3, 0.6, material.roughness ) );   // pürüzlü saç/tüy göğü beyazımsı yansıtmasın; ıslak göz ve burun aynı
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += dvYansi( normalize( reflect( - geometryViewDir, geometryClearcoatNormal ) * mat3( viewMatrix ) ), material.clearcoatRoughness );
	#endif
#endif
`;
  /* 2. bölüm: mağaradaki yanan mantarların en yakın ikisi, gerçek ışık yerine ucuz sahte ışık (DV.goruntu.sahteIsik) */
  if (B2) C.lights_fragment_maps += `
#if defined( RE_IndirectDiffuse ) && defined( USE_FOG )
	if ( uDV[17].w + uDV[19].w > 0.001 ) {
		vec3 dvL1 = uDV[16].xyz - dvP, dvL2 = uDV[18].xyz - dvP;
		float dvF1 = max( 1.0 - dot( dvL1, dvL1 ) * uDV[16].w, 0.0 ), dvF2 = max( 1.0 - dot( dvL2, dvL2 ) * uDV[18].w, 0.0 );
		dvF1 *= dvF1 * ( 0.35 + 0.65 * smoothstep( - 0.05, 0.35, dot( normalize( dvL1 ), dvN ) ) ); dvF2 *= dvF2 * ( 0.35 + 0.65 * smoothstep( - 0.05, 0.35, dot( normalize( dvL2 ), dvN ) ) );
		irradiance += ( uDV[17].rgb * ( dvF1 * uDV[17].w ) + uDV[19].rgb * ( dvF2 * uDV[19].w ) ) * PI;
	}
#endif
`;
  /* 3. bölüm: patlamanın ışığı (uDV[20] yer+1/r², uDV[21] renk+güç, uDV[22] ortama eklenen renk) ve korun çevresine vuran ılık boyalı parıltı
     (uDV[23]: kor nehir ortası m, eğri genliği, yüzey y, güç; uDV[24]: krater x, z, ağız y, güç) */
  if (B3) C.lights_fragment_maps += `
#if defined( RE_IndirectDiffuse ) && defined( USE_FOG )
	{
		vec3 dvL = uDV[20].xyz - dvP; float dvF3 = max( 1.0 - dot( dvL, dvL ) * uDV[20].w, 0.0 );
		dvF3 *= dvF3 * ( 0.30 + 0.70 * smoothstep( - 0.15, 0.45, dot( normalize( dvL ), dvN ) ) );
		irradiance += ( uDV[21].rgb * ( dvF3 * uDV[21].w ) + uDV[22].rgb * ( 0.7 + 0.3 * dvN.y ) ) * PI;
		float dvKo = - dvP.z - uDV[23].x - uDV[23].y * sin( dvP.x * 0.07 ), dvKa = max( abs( dvKo ) - 4.5, 0.0 ), dvKy = max( dvP.y - uDV[23].z, 0.0 );
		float dvKg = uDV[23].w * exp( - dvKa * 0.21 - dvKy * 0.16 ) * ( 0.42 + 0.58 * saturate( - dvN.y * 0.35 + 0.35 + sign( dvKo ) * dvN.z * step( 0.5, dvKa ) ) );
		vec2 dvKr = dvP.xz - uDV[24].xy; dvKg += uDV[24].w * exp( - max( length( dvKr ) - 11.0, 0.0 ) * 0.17 ) * smoothstep( uDV[24].z - 16.0, uDV[24].z - 4.0, dvP.y ) * ( 0.45 + 0.55 * saturate( dot( normalize( vec2( dvKr.x, dvKr.y ) + 1e-3 ), - dvN.xz ) ) );
		dvKg *= 0.92 + 0.08 * sin( dvZaman * 0.9 + dvP.x * 0.12 );
		irradiance += vec3( 1.0, 0.33, 0.07 ) * ( dvKg * PI );
	}
#endif
`;
  /* gölgenin sınırı hiçbir zaman çizgi olarak görünmez: sönme kare değil daire ve geniş. Bilgisayarda iki harita: yakın keskin (YAKIN_R) → uzak geniş (UZAK_R);
     yakının kenarında uzağa geçilir, yalnız uzağın dış çeyreğinde (sisin içinde) söner. İkinci harita siyah ikinci güneşten gelir, ışık katmaz. */
  var GOLGE_GLSL = `
	#ifndef DV_GOLGEAL
	#define DV_GOLGEAL
	#if NUM_DIR_LIGHT_SHADOWS > 1
		float dvGolgeAl( float a, vec2 ua, float b, vec2 ub ) {
			vec2 e = abs( ua * 2.0 - 1.0 );
			return mix( a, mix( b, 1.0, smoothstep( 0.70, 0.97, length( ub * 2.0 - 1.0 ) ) ), smoothstep( 0.80, 0.97, max( e.x, e.y ) ) );
		}
	#else
		float dvGolgeAl( float a, vec2 ua ) { return mix( a, 1.0, smoothstep( 0.55, 0.97, length( ua * 2.0 - 1.0 ) ) ); }
	#endif
	#endif
`;
  C.shadowmap_pars_fragment += '\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n' + GOLGE_GLSL + '#endif\n';
  /* gölge: titremesiz 9 örnekli yumuşak süzme */
  (function () {
    var s = C.shadowmap_pars_fragment, a = s.indexOf('float interleaved'), b = s.indexOf('vec2 radius'), c = s.indexOf(') * 0.2;', b);
    if (a < 0 || b < 0 || c < 0) { DV.hatalar.push('goruntu: gölge parçası'); return; }
    C.shadowmap_pars_fragment = s.slice(0, b) + `
				vec2 uv = shadowCoord.xy * shadowMapSize + 0.5, st = fract( uv );
				vec2 bz = ( floor( uv ) - 0.5 ) * texelSize;
				vec3 uw = vec3( 4.0 - 3.0 * st.x, 7.0, 1.0 + 3.0 * st.x ), vw = vec3( 4.0 - 3.0 * st.y, 7.0, 1.0 + 3.0 * st.y );
				vec3 uo = vec3( ( 3.0 - 2.0 * st.x ) / uw.x - 2.0, ( 3.0 + st.x ) / uw.y, st.x / uw.z + 2.0 ) * texelSize.x;
				vec3 vo = vec3( ( 3.0 - 2.0 * st.y ) / vw.x - 2.0, ( 3.0 + st.y ) / vw.y, st.y / vw.z + 2.0 ) * texelSize.y;
				float z = shadowCoord.z;
				shadow = uw.x * vw.x * texture( shadowMap, vec3( bz + vec2( uo.x, vo.x ), z ) ) + uw.y * vw.x * texture( shadowMap, vec3( bz + vec2( uo.y, vo.x ), z ) ) + uw.z * vw.x * texture( shadowMap, vec3( bz + vec2( uo.z, vo.x ), z ) )
					+ uw.x * vw.y * texture( shadowMap, vec3( bz + vec2( uo.x, vo.y ), z ) ) + uw.y * vw.y * texture( shadowMap, vec3( bz + vec2( uo.y, vo.y ), z ) ) + uw.z * vw.y * texture( shadowMap, vec3( bz + vec2( uo.z, vo.y ), z ) )
					+ uw.x * vw.z * texture( shadowMap, vec3( bz + vec2( uo.x, vo.z ), z ) ) + uw.y * vw.z * texture( shadowMap, vec3( bz + vec2( uo.y, vo.z ), z ) ) + uw.z * vw.z * texture( shadowMap, vec3( bz + vec2( uo.z, vo.z ), z ) );
				shadow /= 144.0;` + s.slice(c + ') * 0.2;'.length);
  })();

  /* Her malzemeye kendiliğinden: ortak değerler + seçenekler. Başkasının onBeforeCompile'ı da çalışır. */
  var MP = THREE.Material.prototype;
  function ortak(m, sh) {
    for (var k in u) sh.uniforms[k] = u[k];
    var o = m.userData && m.userData.dv, t = '';
    if (m.blending === THREE.AdditiveBlending && !m.premultipliedAlpha) { /* toplamalı ışıklar sahnenin alfasındaki mürekkep maskesini bozmasın: ışık huzmesi önünden geçince dinozorların çizgisi tek karede sönüp yanıyordu */
      m._dvK = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }
    if (m._dvK || m.blending === THREE.AdditiveBlending) t += '#define DV_KATKI\n';
    if (o) { if (o.bitki) t += '#define DV_BITKI ' + (+o.bitki).toFixed(3) + '\n'; if (o.deri) t += '#define DV_DERI ' + (+o.deri).toFixed(3) + '\n'; if (o.lekesiz) t += '#define DV_LEKESIZ\n'; if (o.zemin45) t += '#define DV_ZEMIN45\n'; if (o.kenar) t += '#define DV_KENAR ' + (+o.kenar).toFixed(3) + '\n'; if (o.sis !== undefined) t += '#define DV_SIS ' + (+o.sis).toFixed(3) + '\n'; if (o.tarama === false) t += '#define DV_TARAMASIZ\n'; if (o.islak) t += '#define DV_ISLAK ' + (+o.islak).toFixed(3) + '\n'; }
    var cz = o && o.cizgi !== undefined ? +o.cizgi : (o && o.kenar && !o.lekesiz ? 2 : m.isMeshToonMaterial ? 0.5 : 1); // alfa = çizgi maskesi (2 bit): 0 kahraman, 1/3 toplanan, 2/3 çizgisiz, 1 olağan
    if (cz !== 1 && !m.transparent && !m.alphaToCoverage && m.blending === THREE.NormalBlending) t += '#define DV_MASKE ' + (cz <= 0 ? '0.6667' : cz > 1 ? '0.0' : '0.3333') + '\n';
    if (t) sh.fragmentShader = t + sh.fragmentShader;
  }
  Object.defineProperty(MP, 'onBeforeCompile', { configurable: true,
    get: function () { var m = this; return this._dvF || (this._dvF = function (sh, r) { ortak(m, sh); if (m._dvO) m._dvO.call(m, sh, r); }); },
    set: function (f) { this._dvO = f; } });
  MP.customProgramCacheKey = function () {
    var o = this.userData && this.userData.dv;
    return (this._dvO ? this._dvO.toString() : '') + (this.isMeshToonMaterial ? 'o' : '') + '|' + (this._dvK || this.blending === THREE.AdditiveBlending ? 'k' : '') + (o ? [o.bitki, o.deri, o.lekesiz, o.kenar, o.sis, o.cizgi, o.tarama, o.islak].join() : '') + (this.alphaToCoverage ? 'a' : '') + (this.transparent ? 't' : '');
  };
  var kopya = MP.copy; MP.copy = function (k) { kopya.call(this, k); if (k._dvO) this._dvO = k._dvO; if (k._dvK) this._dvK = true; return this; };

  /* ---------- 2. Günün ruh hâlleri (m boyunca) ----------
     az: 0 = ileri (-Z), + = sağ. Renkler sRGB × güç. */
  function R(h, g) { var c = new THREE.Color(h); g = g === undefined ? 1 : g; return [c.r * g, c.g * g, c.b * g]; }
  /* Çizgi roman günü: hep aydınlık ve neşeli. ort/yan/yer = gölgenin mor-mavisi, isik = sıcak güneş */
  var TEMEL = { gun: 0, az: 30, el: 46, isik: R('#ffdf96', 2.5), isi: R('#ffdc8a', 0.95), hale: 0.6, tepe: R('#1592f0', 0.98), ufuk: R('#cfefff', 0.95), ort: R('#aeb0ee', 0.92), yan: R('#a4a2de', 0.82), yer: R('#9a82b8', 0.62),
    sis: R('#98daf0', 0.86), sisY: 0.004, sisH: 0.11, sisU: 0.0016, sisB: 18, azami: 0.88, ufukK: 11, acik: 0.6, leke: 0, lekeO: 0.066, lekeK: 0.3, poz: 0.98, kon: 1.06, doy: 1.14, gt: [0.96, 0.97, 1.08], it: [1.03, 1.01, 0.95], bulut: 1, huzme: 0 };
  function A(m, o) { return Object.assign({ m: m }, TEMEL, o); }
  var RUH = [
    A(30, { az: -28, el: 24, isik: R('#ffd488', 2.5), tepe: R('#4fb8e8', 0.95), ufuk: R('#ffdfa4', 0.95), sis: R('#ffd494', 0.78), sisY: 0.0030, sisU: 0.0008, poz: 1.0, kon: 1.09, hale: 0.6, huzme: 0.2 }),
    A(78, { gun: 0.12, az: -20, el: 30, sis: R('#bfe6c4', 0.85), sisY: 0.0055, sisU: 0.0017, leke: 0.35, huzme: 0.6 }),
    A(125, { gun: 0.22, az: 24, el: 44, sis: R('#8fd8e4', 0.82), sisY: 0.0052, sisU: 0.0016, sisB: 15, leke: 0.6, huzme: 0.7, ort: R('#aeb4ee', 1.0) }),
    A(325, { gun: 0.42, az: 34, el: 48, sis: R('#8fd8e4', 0.82), sisY: 0.0052, sisU: 0.0016, sisB: 15, leke: 0.6, huzme: 0.7, ort: R('#aeb4ee', 1.0) }),
    A(362, { gun: 0.48, az: 38, el: 50, leke: 0.3 }),
    A(380, { gun: 0.55, az: 48, el: 52, sis: R('#a6e2ee', 0.88), sisU: 0.0012, tepe: R('#1f98e4', 0.95), leke: 0.5, poz: 0.94, kon: 1.09, isik: R('#ffdf96', 2.05) }),
    A(442, { gun: 0.6, az: 54, el: 50, sis: R('#a6e2ee', 0.88), sisU: 0.0012, tepe: R('#1f98e4', 0.95), leke: 0.5, poz: 0.94, kon: 1.09, isik: R('#ffdf96', 2.05) }),
    A(475, { gun: 0.64, az: 58, el: 46, sis: R('#98dccc', 0.85), sisU: 0.0024, leke: 0.45, huzme: 0.6 }),
    A(530, { gun: 0.7, az: 50, el: 40, poz: 1.04, tepe: R('#1f9ce8', 0.98), isik: R('#ffe4a4', 2.6), sis: R('#a4e8ea', 0.9), sisY: 0.0055, sisH: 0.2 }),
    A(610, { gun: 0.78, az: 30, el: 56, poz: 1.02, tepe: R('#279fe6', 0.98), isik: R('#ffdc8c', 2.6) }),
    A(672, { gun: 0.86, az: 96, el: 30, isik: R('#ffcc7c', 2.5), isi: R('#ffc070', 1.1), ufuk: R('#ffd996', 0.95), sis: R('#ffd6a0', 0.85), sisU: 0.0022, leke: 0.2, huzme: 0.35, hale: 0.8 }),
    A(728, { gun: 0.92, az: 92, el: 26, isik: R('#ffc070', 2.6), isi: R('#ffac60', 1.2), tepe: R('#4a9ade', 0.95), ufuk: R('#ffcc8c', 0.95), sis: R('#ffc49a', 0.85), sisU: 0.0022, huzme: 0.4, hale: 0.85 }),
    A(764, { gun: 1, az: 57, el: 20, isik: R('#ffb878', 2.6), isi: R('#ff9c58', 1.2), tepe: R('#5a6ee0', 0.9), ufuk: R('#ffb884', 0.95), ort: R('#bcaaf0', 0.98), yan: R('#b8a0d8', 0.88), yer: R('#b0809c', 0.66), sis: R('#f0a478', 0.72), doy: 1.22, kon: 1.11, sisY: 0.0022, sisU: 0.0007, sisB: 30, azami: 0.8, hale: 0.7 })
  ];
  /* Tek bir çekime özel düzeltmeler: DV.kamera.ad eşleşince kesmeyle birlikte tam olarak girer. dolgu: renk, kenar: sıcak kenar gücü */
  var CEKIM = {
    yuva_son: { doy: 1.24, kon: 1.13, sisY: 0.0005, sisU: 0.00012, sisB: 30, hale: 0.35, poz: 0.95, huzme: 0, dolgu: R('#ffc070', 0.035), kenar: 0.8 },
    yuva_oksa: { doy: 1.24, kon: 1.13, sisY: 0.0005, sisU: 0.00012, sisB: 30, hale: 0.35, poz: 0.95, huzme: 0, dolgu: R('#ffc070', 0.035), kenar: 0.6 }
  };
  /* ---- 2. BÖLÜM: öğleden sonra → altın gün batımı → parlak ay ışıklı gece. Anahtar metre değil DV.yol.gun(m) (0..1).
     az/el: gölge ve aydınlığın geldiği yön (karakterin yüzü aydınlansın diye yandan). gaz/gel: gökte görünen güneş (g<0.79) ya da ay. ton: boyalı şeylerin çarpanı */
  var AY_AZ = -20, GEC = 0.79;
  Object.assign(TEMEL, { gaz: 30, gel: 46, gece: 0, altin: 0, yildiz: 0, ay: 0, ayEl: 0, ton: [1, 1, 1], bulA: R('#fffbf2'), bulG: R('#d2d9fb') });
  if (B2) {
    var GECE = { isik: R('#aebcff', 1.95), isi: R('#cfd8ff', 0.55), tepe: R('#2438bc', 0.9), ufuk: R('#8f86f2', 0.9), ort: R('#7f88fa', 0.93), yan: R('#8078ec', 0.86), yer: R('#7462c8', 0.72),
      sis: R('#8c8cf0', 0.72), sisY: 0.003, sisU: 0.0012, sisB: 26, azami: 0.84, ufukK: 7, poz: 1.02, kon: 1.09, doy: 1.22, gt: [0.96, 0.95, 1.1], it: [1.04, 1.0, 0.98], gece: 1, yildiz: 1, ay: 1, ayEl: 12,
      ton: [0.50, 0.55, 0.98], bulA: R('#c9c4ff', 0.95), bulG: R('#7f7ce0', 0.8), bulut: 0.8, hale: 0.55, gaz: AY_AZ, gel: 12 };
    var gunRenk = function (g, o) { return A(g, Object.assign({ gun: g }, o)); };
    RUH = [
      gunRenk(0, { az: -34, el: 46, gaz: -34, gel: 46 }),
      gunRenk(0.06, { az: -36, el: 43, gaz: -34, gel: 40, hale: 0.5, sisY: 0.0034 }),
      gunRenk(0.16, { az: -42, el: 38, gaz: -32, gel: 30, isik: R('#ffd98a', 2.55), ufuk: R('#e2f0f4', 0.95), sis: R('#a6dcea', 0.82), sisY: 0.0024, sisU: 0.0011, hale: 0.36 }),
      gunRenk(0.34, { az: -52, el: 31, gaz: -16, gel: 17, isik: R('#ffc978', 2.6), isi: R('#ffc46e', 1.0), tepe: R('#2f7ee0', 0.92), ufuk: R('#ffd48e', 0.9), sis: R('#ffc47c', 0.76), sisU: 0.0006, sisY: 0.0013, sisB: 34, azami: 0.8, hale: 0.36, altin: 0.45, ton: [1.05, 0.94, 0.86], bulA: R('#fff0cf'), bulG: R('#e2b8dc'), it: [1.05, 1.0, 0.92] }),
      gunRenk(0.5, { az: -58, el: 27, gaz: -9, gel: 7.5, isik: R('#ffb866', 2.65), isi: R('#ffa850', 1.15), tepe: R('#4664d8', 0.86), ufuk: R('#ff9c78', 0.88), ort: R('#bcaaf0', 0.98), yan: R('#c0a0d8', 0.88), yer: R('#b0809c', 0.68), sis: R('#ffa052', 0.74), sisY: 0.0016, sisU: 0.0006, sisB: 40, azami: 0.75, ufukK: 9, hale: 0.36, altin: 1,
        ton: [1.06, 0.84, 0.78], bulA: R('#ffdc9c'), bulG: R('#e08fb8'), doy: 1.3, kon: 1.13, poz: 0.96, it: [1.05, 1.0, 0.92] }),
      gunRenk(0.64, { az: -52, el: 27, gaz: -8, gel: 3.6, isik: R('#ff9f78', 2.3), isi: R('#ff8450', 1.0), tepe: R('#4c4cc8', 0.86), ufuk: R('#ff8ea4', 0.9), ort: R('#b4a0f0', 1.0), yan: R('#b896e0', 0.92), yer: R('#a878ac', 0.7), sis: R('#ff9880', 0.78), sisY: 0.0022, sisU: 0.0008, sisB: 34, azami: 0.8, ufukK: 8, hale: 0.5, altin: 0.95, yildiz: 0.15,
        ton: [0.95, 0.72, 0.84], bulA: R('#ffbf9c'), bulG: R('#b46cb8'), doy: 1.28, kon: 1.12, poz: 0.97 }),
      gunRenk(GEC - 0.01, Object.assign({}, GECE, { az: -20, el: 38, gaz: -8, gel: -4, isik: R('#d8b4f0', 1.8), isi: R('#ff90a0', 0.4), tepe: R('#3f48c6', 0.9), ufuk: R('#c98ae6', 0.92), sis: R('#d088c8', 0.76), hale: 0, altin: 0.35, yildiz: 0.6, ay: 1, ayEl: 3, gece: 0.6, ton: [0.70, 0.60, 0.92], bulA: R('#eab4e0', 0.95), bulG: R('#8a70d4', 0.85) })),
      gunRenk(GEC, Object.assign({}, GECE, { az: -14, el: 39, gaz: AY_AZ, gel: 4, isik: R('#d8b4f0', 1.8), tepe: R('#3f48c6', 0.9), ufuk: R('#c48ae8', 0.92), sis: R('#c888cc', 0.76), hale: 0, altin: 0.3, yildiz: 0.65, ayEl: 4, gece: 0.65, ton: [0.68, 0.60, 0.93], bulA: R('#e6b4e4', 0.95), bulG: R('#8870d6', 0.85) })),
      gunRenk(0.92, Object.assign({}, GECE, { az: 40, el: 45, gel: 10, ayEl: 10, hale: 0.45 })),
      gunRenk(1, Object.assign({}, GECE, { az: 52, el: 46, isik: R('#aebcff', 2.1), ort: R('#7f88fa', 0.76), yan: R('#8078ec', 0.70), yer: R('#7462c8', 0.58), kon: 1.12, doy: 1.32, hale: 0.35 }))
    ];
  }
  /* ---- 3. BÖLÜM: altın sabah → berrak gündüz → kocaman gün batımı → mor-turuncu alacakaranlık (patlama gösterisinin göğü). Koca yanardağ hep ileride (-Z): güneş onun solunda durur */
  if (B3) {
    var B3R = function (g, o) { return A(g, Object.assign({ gun: g, gaz: -42, leke: 0, bulut: 1 }, o)); };
    RUH = [
      B3R(0, { az: -38, el: 27, gel: 15, isik: R('#ffd488', 2.5), isi: R('#ffd488', 0.9), tepe: R('#4fb8e8', 0.95), ufuk: R('#ffe0a8', 0.95), sis: R('#ffd9a0', 0.78), sisY: 0.0026, sisU: 0.0007, poz: 1.0, kon: 1.09, hale: 0.5, huzme: 0.2, altin: 0.12, bulA: R('#fff2d6'), bulG: R('#e6c4d8') }),
      B3R(0.09, { az: -40, el: 32, gel: 21, isik: R('#ffd98e', 2.5), tepe: R('#38aeea', 0.96), ufuk: R('#f4e8c4', 0.95), sis: R('#cfe6c4', 0.82), sisY: 0.0034, sisU: 0.0010, hale: 0.45, leke: 0.3, huzme: 0.5 }),
      B3R(0.2, { az: -42, el: 42, gel: 34, sis: R('#a2deea', 0.84), sisY: 0.0032, sisU: 0.0010, sisB: 22, hale: 0.4, leke: 0.35, huzme: 0.35 }),
      B3R(0.4, { az: -44, el: 47, gel: 44, sis: R('#a6e2ee', 0.88), sisY: 0.0026, sisU: 0.0008, sisB: 26, hale: 0.4, leke: 0.15 }),
      B3R(0.5, { az: -47, el: 42, gel: 34, isik: R('#ffdb90', 2.5), tepe: R('#1f98e4', 0.96), ufuk: R('#d8eef4', 0.95), sis: R('#b4e0e4', 0.84), sisY: 0.0020, sisU: 0.0007, sisB: 30, azami: 0.82, hale: 0.4 }),
      B3R(0.62, { az: -50, el: 34, gel: 21, isik: R('#ffcb7c', 2.5), isi: R('#ffc46e', 1.0), tepe: R('#3a88e0', 0.92), ufuk: R('#ffd99a', 0.92), sis: R('#ffcf90', 0.76), sisY: 0.0016, sisU: 0.0006, sisB: 34, azami: 0.8, hale: 0.4, altin: 0.4, ton: [1.05, 0.95, 0.87], bulA: R('#fff0cf'), bulG: R('#e2b8dc'), it: [1.05, 1.0, 0.92] }),
      B3R(0.8, { az: -56, el: 28, gel: 8, isik: R('#ffb866', 2.6), isi: R('#ffa850', 1.1), tepe: R('#4a5cd4', 0.86), ufuk: R('#ff9f78', 0.88), ort: R('#bcaaf0', 0.98), yan: R('#c0a0d8', 0.88), yer: R('#b0809c', 0.68), sis: R('#ffa45c', 0.72), sisY: 0.0014, sisU: 0.0005, sisB: 40, azami: 0.75, ufukK: 8, hale: 0.36, altin: 1,
        ton: [1.06, 0.84, 0.78], bulA: R('#ffdc9c'), bulG: R('#e08fb8'), doy: 1.28, kon: 1.12, poz: 0.97, it: [1.05, 1.0, 0.92] }),
      B3R(0.92, { az: -52, el: 30, gel: 0.5, isik: R('#ff9f78', 2.1), isi: R('#ff7a48', 0.8), tepe: R('#3a38ae', 0.72), ufuk: R('#ff8a70', 0.82), ort: R('#a898f0', 0.96), yan: R('#a88ae0', 0.88), yer: R('#9a70b0', 0.7), sis: R('#e8886c', 0.62), sisY: 0.0012, sisU: 0.0005, sisB: 40, azami: 0.72, ufukK: 6, hale: 0.2, altin: 0.8, gece: 0.3, yildiz: 0.35,
        ton: [0.90, 0.68, 0.84], bulA: R('#ffab88'), bulG: R('#9a5cb4'), doy: 1.28, kon: 1.12, poz: 0.99 }),
      B3R(1, { az: -46, el: 34, gel: -4, isik: R('#ffb68c', 1.85), isi: R('#ff7040', 0.35), tepe: R('#262a90', 0.6), ufuk: R('#f07a58', 0.72), ort: R('#a496f0', 0.84), yan: R('#a084dc', 0.80), yer: R('#9a6cb4', 0.66), sis: R('#b8688a', 0.5), sisY: 0.0012, sisU: 0.0005, sisB: 40, azami: 0.7, ufukK: 5, hale: 0, altin: 0.35, gece: 0.6, yildiz: 0.75, bulut: 0.7,
        ton: [0.66, 0.54, 0.86], bulA: R('#e08aa8', 0.8), bulG: R('#6a4cae', 0.7), doy: 1.28, kon: 1.12, poz: 1.02 })
    ];
  }
  /* mağaranın içi: turkuaz-mor; gök renkleri (tepe, ufuk) dışarıdaki gibi kalır, çıkış altın altın görünür */
  var MAG = { isik: R('#8fe8ff', 0.8), ort: R('#6fb8e8', 0.62), yan: R('#8a78e0', 0.60), yer: R('#4f8fc0', 0.5), sis: R('#5a6ad8', 0.5), sisY: 0.0002, sisU: 0.010, sisB: 10, azami: 0.72, leke: 0, huzme: 0, poz: 1.02, doy: 1.2, kon: 1.04, gt: [0.94, 0.98, 1.1], it: [1, 1, 1] };
  var ALAN = ['gun', 'az', 'el', 'isik', 'isi', 'hale', 'tepe', 'ufuk', 'ort', 'yan', 'yer', 'sis', 'sisY', 'sisH', 'sisU', 'sisB', 'azami', 'ufukK', 'acik', 'leke', 'lekeO', 'lekeK', 'poz', 'kon', 'doy', 'gt', 'it', 'bulut', 'huzme']; if (IKI) ALAN.push('gaz', 'gel', 'gece', 'altin', 'yildiz', 'ay', 'ayEl', 'ton', 'bulA', 'bulG');
  var YER = {}, TOP = 0; ALAN.forEach(function (a) { YER[a] = TOP; TOP += Array.isArray(RUH[0][a]) ? 3 : 1; });
  var V = new Float32Array(TOP);
  function duz() { RUH.forEach(function (r) { r.v = new Float32Array(TOP); ALAN.forEach(function (a) { if (Array.isArray(r[a])) r.v.set(r[a], YER[a]); else r.v[YER[a]] = r[a]; }); }); }
  duz();
  function ruhHesap(m) {
    var n = RUH.length, i = 1; if (m <= RUH[0].m) { V.set(RUH[0].v); return; } if (m >= RUH[n - 1].m) { V.set(RUH[n - 1].v); return; }
    while (RUH[i].m < m) i++;
    var a = RUH[i - 1], b = RUH[i], t = (m - a.m) / (b.m - a.m); t = t * t * (3 - 2 * t);
    for (var j = 0; j < TOP; j++) V[j] = a.v[j] + (b.v[j] - a.v[j]) * t;
  }
  /* Güneşin yönü renklerden çok daha ağır döner: çizelgedeki az/el yol boyunca ±80 m ortalanır (eskiden saniyede 5° dönüyor, gölgeler yerde süpürülüyordu).
     Son sahnenin ışığı aynen kalsın diye pencere yolun sonuna doğru daralır. */
  var gAZ = null, gEL, gM0 = -60, gN = DV.bolum>=4?1400:1070;
  function yonHazirla() {
    var A0 = new Float32Array(gN), E0 = new Float32Array(gN), i, j, son = DV.bolum>=4?1320:IKI ? 1009 : 764; gAZ = new Float32Array(gN); gEL = new Float32Array(gN);
    for (i = 0; i < gN; i++) { ruhHesap(IKI ? DV.yol.gun(i + gM0) : i + gM0); A0[i] = V[YER.az]; E0[i] = V[YER.el]; }
    for (i = 0; i < gN; i++) { var h = Math.round(kis(Math.abs(son - i - gM0), 12, 80)), t = 0, a = 0, e = 0; for (j = -h; j <= h; j += 2) { var k = kis(i + j, 0, gN - 1), w = 1 - Math.abs(j) / (h + 1); w = w * w * (3 - 2 * w); a += A0[k] * w; e += E0[k] * w; t += w; } gAZ[i] = a / t; gEL[i] = e / t; }
  }
  function yonOku(D_, m) { var x = kis(m - gM0, 0, gN - 1.001), i = Math.floor(x); return D_[i] + (D_[i + 1] - D_[i]) * (x - i); }
  function yaz3(i, a, w) { var y = YER[a]; D[i * 4] = V[y]; D[i * 4 + 1] = V[y + 1]; D[i * 4 + 2] = V[y + 2]; D[i * 4 + 3] = w; }
  function renk(c, a) { var y = YER[a]; c.setRGB(V[y], V[y + 1], V[y + 2]); }
  /* huzmeler Feza'nın ve T. rex'in önüne düşmesin: kamera ile kahraman arasındakiler söner */
  function kahramanUzak() { var o = DV.durum.oyuncu, k = kamera.position; return Math.hypot(o.x - k.x, o.z - k.z); }
  var gYon = new THREE.Vector3(), gGok = IKI ? new THREE.Vector3() : gYon, ayYon = new THREE.Vector4(0, -1, 0, 0), rM = -999, sisY0 = 40;
  function yonKur(v, az, el) { az *= Math.PI / 180; el *= Math.PI / 180; var c = Math.cos(el); v.x = Math.sin(az) * c; v.y = Math.sin(el); v.z = -Math.cos(az) * c; }
  /* mağara payı ve yanan mantarlar: her yuva en yakın yanan iki mantardan birini tutar, değişirken söner-yanar */
  var MRENK = [['#35f0e0'], ['#ff7ad0'], ['#ffd84a'], ['#7dff8a'], ['#b48aff'], ['#ff9a4a']].map(function (a) { return new THREE.Color(a[0]); });
  var yanan = [], lam = [{ k: null, g: 0 }, { k: null, g: 0 }], elL = [null, null], magK = 0, magAy = 0;
  function mantarYandi(e) { for (var i = 0; i < yanan.length; i++) if (yanan[i].no === e.no) return; var w = DV.dunya2 && DV.dunya2.mantar && DV.dunya2.mantar[e.no], c = e.renk !== undefined ? new THREE.Color(e.renk) : w && w.renk ? w.renk : MRENK[(e.no | 0) % 6]; yanan.push({ no: e.no, x: e.x, y: e.y + 1.4, z: e.z, r: c.r, g: c.g, b: c.b, t: 0 }); }
  function mantarSil() { yanan.length = 0; magAy = 0; lam[0].g = lam[1].g = 0; lam[0].k = lam[1].k = null; }
  function lambalar(dt) {
    var o = DV.durum.oyuncu, a = null, b = null, da = 1e9, db = 1e9, i, q, u2;
    for (i = 0; i < yanan.length; i++) { q = yanan[i]; q.t += dt; u2 = (q.x - o.x) * (q.x - o.x) + (q.z + 2 - o.z) * (q.z + 2 - o.z); if (u2 < da) { b = a; db = da; a = q; da = u2; } else if (u2 < db) { b = q; db = u2; } }
    for (i = 0; i < 2; i++) {
      var L = lam[i], di = lam[1 - i], tut = L.k && (L.k === a || L.k === b), E = elL[i], y = 64 + i * 8;
      if (E) { D[y] = E[0]; D[y + 1] = E[1]; D[y + 2] = E[2]; D[y + 3] = 1 / (E[6] * E[6]); D[y + 4] = E[3]; D[y + 5] = E[4]; D[y + 6] = E[5]; D[y + 7] = E[7]; continue; }
      if (!tut) { L.g = dt ? Math.max(0, L.g - dt * 2.5) : 0; if (L.g <= 0) { L.k = a && di.k !== a ? a : b && di.k !== b ? b : null; } } else L.g = Math.min(1, L.g + (dt || 1) * 2);
      if (L.k) { D[y] = L.k.x; D[y + 1] = L.k.y; D[y + 2] = L.k.z; D[y + 3] = 1 / 72; D[y + 4] = L.k.r; D[y + 5] = L.k.g; D[y + 6] = L.k.b; D[y + 7] = L.g * L.g * 0.42 / (0.25 + 0.21 * L.k.r + 0.55 * L.k.g + 0.07 * L.k.b) * (1 + 0.5 * Math.exp(-L.k.t * 2.5)); } else D[y + 7] = 0;
    }
  }
  function karis(a, h, k) { var y = YER[a], i; if (Array.isArray(h)) for (i = 0; i < 3; i++) V[y + i] += (h[i] - V[y + i]) * k; else V[y] += (h - V[y]) * k; }
  // Güneşin ve gölgelerin seyri eski gökyüzünü izliyor. İki yerel ışık
  // ilk vadilerin malzemelerine zaten tanımlı. Ek gölge geçişi yok.
  var pal45;
  if (DV.bolum >= 4) {
    pal45 = {
      koru: { isik:R('#ffe6a6',2.78), ort:R('#98bdf9',.95), yan:R('#82a2d0',.89), yer:R('#8abb90',.42),
        tepe:R('#218cdf'), ufuk:R('#d4fff1'), sis:R('#8cdedc',.81), sisY:.0029,sisU:.0018,sisB:25, acik:.72,
        leke:.48,lekeO:.049,lekeK:.36, huzme:.49, kon:1.095, doy:1.125, poz:.985, it:[1.04,1.02,.91], gt:[.89,.98,1.09] },
      asma: { sis:R('#a0eacd',.87),sisB:24,sisU:.00185,tepe:R('#32a0e8'),ufuk:R('#ffe9b4'),yan:R('#88ace0',.76),
        leke:.35,lekeK:.23,huzme:.42,kon:1.115,doy:1.115,poz:.963,gt:[.92,.98,1.07],it:[1.04,1.02,.92] },
      bahce:{ isik:R('#ffde92',2.53),ort:R('#aaa7f4',.85),yer:R('#96b768',.32),sis:R('#c9dbdc',.72),sisB:31,
        leke:.39,lekeK:.36,huzme:.24,poz:.962,doy:1.12,kon:1.094,gt:[.95,.98,1.08] },
      yaris:{isik:R('#ffd880',2.54),ort:R('#a6b1ff',.88),yan:R('#a09cd6',.9),sis:R('#ffd5a1',.83),sisY:.002,sisU:.0012,
        tepe:R('#3386ed'),leke:.22,lekeK:.44,huzme:.15,poz:.952,kon:1.102,doy:1.13,it:[1.03,1,.94] },
      kum:{isik:R('#ffe4a5',2.42),isi:R('#ffcb79',.84),tepe:R('#197be3'),ufuk:R('#fff1cf'),ort:R('#99afff',.91),
        yan:R('#9088e7',.79),yer:R('#df907a',.45),sis:R('#f4d6bb',.8),sisY:.0018,sisU:.00084,sisB:34,
        it:[1.05,.99,.91],gt:[.86,.94,1.11],ton:[1.03,.95,.87],altin:.36,kon:1.122,doy:1.10,poz:.95,hale:.43 },
      fosil:{isik:R('#ffe2a0',2.52),isi:R('#ffbe64',.84),tepe:R('#2396ea'),ufuk:R('#ffe0a4'),ort:R('#a5b8fa',.93),
        yan:R('#a391e5',.82),yer:R('#bd90ad',.51),sis:R('#f7d5b5',.71),sisB:32,kon:1.109,doy:1.18,poz:.973},
      kristal:{isik:R('#ffded2',2.06),ort:R('#97bbff',.81),yan:R('#9c86ed',.72),yer:R('#b780d5',.5),
        sis:R('#9075c3',.68),sisU:.0031,sisY:.002,sisB:18,tepe:R('#425cca'),ufuk:R('#ffc3ab'),
        ton:[.84,.87,1.02],it:[1.01,1,1.04],gt:[.89,.95,1.14],kon:1.12,doy:1.21,poz:.972,altin:.28,hale:.11 },
      suru:{isik:R('#ffd59a',2.42),ort:R('#acacf2',.92),yan:R('#9387df',.88),yer:R('#bf80a2',.46),sis:R('#ffa667',.66),
        sisY:.0018,sisB:27,tepe:R('#415ae4'),ufuk:R('#ff9d78'),gt:[.9,.96,1.09],it:[1.06,1,.92],kon:1.117,doy:1.19,poz:.972},
      yuva:{isik:R('#ffd3bd',2.3),ort:R('#8aa8f9',.89),yan:R('#8f79d9',.84),yer:R('#e0928c',.5),sis:R('#d79abb',.72),
        sisB:30,sisU:.0016,sisY:.002,kon:1.11,poz:.959,doy:1.16,yildiz:1.24,tepe:R('#4a46c4',.95),ufuk:R('#ff9f8c',1.0)}
    };
  }
  function vadi45(m) {
    var B=DV.bolum===4,S=DV.yum,t=DV.durum.t,r=DV.yaris45,o=DV.durum.oyuncu;
    function ara(a,b,c,d){return S(a,b,m)*(1-S(c,d,m));}
    function boya(ad,k){
      if(k<=.001)return;
      var h=pal45[ad];k*=ad==='kristal'?.78:ad==='kum'?.84:ad==='koru'?.88:.94;for(var isim in h)karis(isim,h[isim],k);
    }
    function parilti(i,x,y,z,k,c,g,b,f){
      if(f<=.001)return;
      D[i]=x;D[i+1]=y;D[i+2]=z;D[i+3]=1/(k*k);D[i+4]=c;D[i+5]=g;D[i+6]=b;D[i+7]=f;
    }
    D[71]=D[79]=0;UZK.value=1;
    magK=0;G.orman=0;
    var gecit=B?S(1246,1296,m):1-S(18,105,m);
    if(B){
      boya('koru',ara(21,110,280,354));boya('asma',ara(271,342,503,561));
      boya('bahce',ara(472,565,891,1000));boya('yaris',ara(833,993,1218,1304));
      var tap=ara(1150,1218,1250,1280);
      if(tap>0){
        V[YER.doy]+=.083*tap;V[YER.poz]+=.04*tap;V[YER.leke]*=1-tap;
        var par=tap*(.78+.07*Math.sin(2.9*t));
        parilti(64,DV.yol.egri(1248),DV.yol.taban(1248)+4,-1246,11,1,.53,.08,par);
        parilti(72,DV.yol.egri(1225),DV.yol.taban(1225)+2,-1225,5,.98,.56,.155,.42*tap);
      }
    }else{
      boya('kum',ara(21,95,471,562));boya('fosil',ara(413,552,677,732));
      var mag=ara(680,726,846,908);
      boya('kristal',mag);boya('suru',ara(869,919,1084,1194));boya('yuva',S(1202,1282,m));
      if(mag>0){
        var a=.72+.22*Math.sin(t*2.2);
        parilti(64,DV.yol.egri(804)-2.2,DV.yol.taban(804)+2,-804,5.5,.21,.94,1.0,.83*mag*a);
        parilti(72,DV.yol.egri(804)+2.2,DV.yol.taban(804)+2,-804,5.5,1,.3,.61,.75*mag*(1.5-a));
      }else if(m>1240){
        var ok=S(1240,1277,m),f=r?r.final:0,q=S(1.58,3.6,f), ig=S(4.38,6.1,f)*(1-S(6.63,8.45,f));
        parilti(64,DV.yol.egri(1302),DV.yol.taban(1302)+1.58,-1301.6,5.8,.98,.49,.095,ok*(.51+.25*q+.81*ig+.06*Math.sin(3*t)));
        parilti(72,DV.yol.egri(1297)-1.4,DV.yol.taban(1297)+1.91,-1297.56,4.6,.98,.58,.26,.39*ok*S(8.98,11.48,f));
      }
    }
    if(gecit>0)boya('suru',gecit);
    yonKur(ayYon,AY_AZ*G.gokK+G.gokYaw,V[YER.ayEl]+G.gokEl*V[YER.gece]);
    ayYon.w=V[YER.ay]*S(-3,6,V[YER.ayEl]+2)*G.gokA;V[YER.hale]*=G.gokA;
    u.uGece.value=V[YER.gece];u.uAltin.value=V[YER.altin];u.uMagara.value=0;
    renk(u.uBulA.value,'bulA');renk(u.uBulG.value,'bulG');renk(u.uGunTon.value,'ton');
  }


  function ikiKur(m, dt) {          // ruhHesap'tan sonra: mağara, ay, boyalı şeylerin rengi
    var M = DV.yol.MAGARA, k = M && G.ruhM === null ? DV.yum(M.m0 - 2, M.m0 + 9, m) * (1 - DV.yum(M.m1 - 9, M.m1 + 1, m)) : 0; var ic = DV.dunya2 && DV.dunya2.icerde; if (ic !== undefined && k > 0) k = k * (0.35 + 0.65 * ic);   // çoğu kameranın içeride oluşuna bağlı
    magK = G.magara === null ? (dt ? DV.yaklas(magK, k, 3, dt) : k) : G.magara;
    var say = 0; for (var i = 0; i < yanan.length; i++) say++; magAy = dt ? DV.yaklas(magAy, say / 6, 1.5, dt) : say / 6;
    if (magK > 0.001) { for (var a in MAG) karis(a, MAG[a], magK); var p = 1 + 0.35 * magAy * magK; for (i = 0; i < 3; i++) { V[YER.ort + i] *= p; V[YER.yan + i] *= p; V[YER.yer + i] *= p; } }
    var su = DV.yum(560, 580, m) * (1 - DV.yum(790, 815, m)); UZK.value = 1 - 0.85 * su; V[YER.sisU] *= 1 - 0.5 * su; V[YER.sisY] *= 1 - 0.5 * su;     // süzülüş: vadi pırıl pırıl
    /* dev ağaçların altı aydınlık gölge, köprüde kanyon pussuz */
    var or = DV.yum(204, 222, m) * (1 - DV.yum(282, 296, m)), kp = DV.yum(284, 298, m) * (1 - DV.yum(346, 362, m)); G.orman = or;
    if (or > 0.001) { p = 1 + 0.45 * or; for (i = 0; i < 3; i++) { V[YER.ort + i] *= p; V[YER.yan + i] *= p; V[YER.yer + i] *= p; } }
    if (kp > 0.001) { V[YER.sisU] *= 1 - 0.65 * kp; V[YER.sisY] *= 1 - 0.8 * kp; V[YER.doy] += 0.08 * kp; UZK.value *= 1 - 0.6 * kp; V[YER.hale] *= 1 - 0.3 * kp; }
    lambalar(dt);
    yonKur(ayYon, AY_AZ * G.gokK + G.gokYaw, V[YER.ayEl] + G.gokEl * V[YER.gece]); ayYon.w = V[YER.ay] * DV.yum(-3, 6, V[YER.ayEl] + 2) * G.gokA; V[YER.hale] *= G.gokA;
    u.uGece.value = V[YER.gece]; u.uAltin.value = V[YER.altin]; u.uMagara.value = magK; renk(u.uBulA.value, 'bulA'); renk(u.uBulG.value, 'bulG'); renk(u.uGunTon.value, 'ton');
  }
  /* 3. bölüm: patlamanın rengi (DV.patlama.isik, patlama ajanı yazar), kor nehir ve krater parıltısı */
  function ucKur(m) {
    UZK.value = 1 - 0.45 * Math.max(DV.yum(356, 372, m) * (1 - DV.yum(448, 470, m)), DV.yum(690, 710, m));   // sırtta ve zirve yolunda manzara net
    var P = DV.patlama && DV.patlama.isik, K = DV.yol.KOR, R_ = DV.yol.KRATER, g = P ? kis(P.guc || 0, 0, 1.5) : 0, i;
    if (g > 0.002) { D[80] = P.x; D[81] = P.y; D[82] = P.z; D[83] = 1 / (120 * 120); D[84] = P.r; D[85] = P.g; D[86] = P.b; D[87] = g * 0.85; D[88] = P.r * g * 0.30; D[89] = P.g * g * 0.30; D[90] = P.b * g * 0.30; } else { D[87] = D[88] = D[89] = D[90] = 0; }
    if (K) { D[92] = (K.m0 + K.m1) / 2; D[93] = 2.6; D[94] = K.y; D[95] = 0.62 + 0.25 * V[YER.gece]; }
    if (R_) { D[96] = DV.yol.egri(R_.m) + R_.d; D[97] = -R_.m; D[98] = 80; D[99] = 0.5; }
    u.uGece.value = V[YER.gece]; u.uAltin.value = V[YER.altin]; u.uMagara.value = 0; renk(u.uBulA.value, 'bulA'); renk(u.uBulG.value, 'bulG'); renk(u.uGunTon.value, 'ton');
  }
  var ckSon, ckT = 1, ckV = new Float32Array(TOP), ckD = new Float32Array(4), V0 = new Float32Array(TOP), D0 = new Float32Array(4), sonAd = null;
  function isigiKur(m, dt) {
    if (!gAZ) yonHazirla();
    if (rM < -900 || Math.abs(m - rM) > 25 || !dt) { rM = m; sisY0 = DV.yol ? DV.yol.taban(m) : 40; } else { rM = DV.yaklas(rM, m, 1.6, dt); sisY0 = DV.yaklas(sisY0, DV.yol.taban(m), 1.2, dt); }
    if (IKI) { ruhHesap(G.ruhM === null ? DV.yol.gun(rM) : G.ruhM); if (B3) ucKur(m); else if (DV.bolum>=4) vadi45(m); else ikiKur(m, dt); } else
    ruhHesap(G.ruhM === null ? rM : G.ruhM);
    if (G.ruhM === null) { V[YER.az] = yonOku(gAZ, rM); V[YER.el] = yonOku(gEL, rM); }
    /* çekim ayarı kesmeyle birlikte tam girer; kesme yoksa 0,8 sn'de karışır */
    var ck = DV.kamera && !IKI && CEKIM[DV.kamera.ad] || null; if (ck !== ckSon) { ckT = ckSon === undefined || DV.durum.kamera.kesim || !dt ? 1 : 0; ckSon = ck; if (!ckT) { ckV.set(V0); ckD.set(D0); } } D[60] = D[61] = D[62] = D[63] = 0;
    if (ck) { for (var ca in ck) if (YER[ca] !== undefined) V[YER[ca]] = ck[ca]; D[60] = ck.dolgu[0]; D[61] = ck.dolgu[1]; D[62] = ck.dolgu[2]; D[63] = ck.kenar; }
    if (!IKI) {
      if (ckT < 1) { ckT = Math.min(1, ckT + dt / 0.8); var cq = 1 - ckT * ckT * (3 - 2 * ckT), ci; for (ci = 0; ci < TOP; ci++) V[ci] += (ckV[ci] - V[ci]) * cq; for (ci = 0; ci < 4; ci++) D[60 + ci] += (ckD[ci] - D[60 + ci]) * cq; }
      V0.set(V); for (var cj = 0; cj < 4; cj++) D0[cj] = D[60 + cj];
    }
    var t = DV.durum.t;
    yonKur(gYon, Math.round(V[YER.az] * 20) / 20, Math.round(V[YER.el] * 20) / 20);   // 1/20 derecelik adım: dururken gölge dokusu kıpırdamaz, dönerken basamak görünmez
    if (IKI) {
      yonKur(gGok, V[YER.gaz] * G.gokK + G.gokYaw, V[YER.gel] + G.gokEl * V[YER.gece]); u.uIsikYon.value.copy(gYon);
    }
    D[0] = gGok.x; D[1] = gGok.y; D[2] = gGok.z; D[3] = t % 3600;
    yaz3(1, 'isi', V[YER.gun]); yaz3(2, 'tepe', V[YER.acik]); yaz3(3, 'ufuk', V[YER.hale]); yaz3(4, 'ort', 0); yaz3(5, 'yan', 0); yaz3(6, 'yer', 0);
    D[28] = V[YER.sisY]; D[29] = V[YER.sisH]; D[30] = sisY0; D[31] = V[YER.azami]; D[32] = V[YER.sisB]; D[33] = V[YER.sisU]; D[34] = 0; D[35] = V[YER.ufukK];
    D[36] = V[YER.leke]; D[37] = V[YER.lekeO]; D[38] = V[YER.lekeK]; D[39] = V[YER.leke] * 0.55;
    var r = u.uRuzgar.value; r.w = DV.kis(Math.sin(t * 0.21) * Math.sin(t * 0.083 + 1) * 1.6, 0, 1); D[40] = r.x; D[41] = r.y; D[42] = r.z; D[43] = r.w;
    D[44] = V[YER.poz]; D[45] = V[YER.kon]; D[46] = V[YER.doy]; yaz3(12, 'gt', V[YER.bulut]); yaz3(13, 'it', 0); yaz3(14, 'sis', 0);
    if (IKI) { D[19] = V[YER.gece]; D[23] = V[YER.altin]; D[27] = magK; } else u.uIsikYon.value.copy(gYon);
    u.uZaman.value = t; u.uGun.value = V[YER.gun]; u.uGunesYon.value.copy(gGok); renk(u.uSisRenk.value, 'sis'); renk(u.uGunesRenk.value, 'isik'); renk(u.uOrtam.value, 'ort'); u.uPozlama.value = V[YER.poz];
    renk(gunes.color, 'isik'); gunes.intensity = 1;
    if (huzme) { huzme.visible = V[YER.huzme] > 0.02; huzme.material.uniforms.uH.value.set(V[YER.huzme] * 0.06, sisY0, 19, kahramanUzak()); }
  }

  /* ---------- 3. Kurulum ---------- */
  var cizici, sahne, kamera, gunes, gunes2 = null, tuval, hedef, gokN, gurultu, G;
  /* yarıçaplar SABİT (basamak ve ani büyüme yok) */
  var YAKIN_R = DV.pc ? 34 : 32, UZAK_R = 128, ex = new THREE.Vector3(), ey = new THREE.Vector3(), merkez = new THREE.Vector3(), odakV = new THREE.Vector3(), odakVar = false, odakR = 0, ileri = new THREE.Vector3(), gM = new THREE.Vector3(0, -9999, 0), gM2 = new THREE.Vector3(), gMt = 0;
  var tamG = new THREE.BufferGeometry(); tamG.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tamG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  var gecisK = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), gecisS = new THREE.Scene(), gecisM = new THREE.Mesh(tamG); gecisM.frustumCulled = false; gecisS.add(gecisM); gecisS.matrixWorldAutoUpdate = false; gecisK.matrixWorldAutoUpdate = false;
  function gecis(frag, un) { return new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: 'varying vec2 vU;\n' + frag, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); }
  function gec(m, h) { gecisM.material = m; cizici.setRenderTarget(h); cizici.render(gecisS, gecisK); }

  /* döşenebilir gürültü: R büyük bulut, G ince, B kabarcık, A yaprak arası ışık daireleri */
  function gurultuUret() {
    var h = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    h.texture.anisotropy = DV.pc ? 16 : 4;
    var m = gecis(`
      vec2 k2( vec2 p ) { vec3 a = fract( vec3( p.xyx ) * vec3( .1031, .1030, .0973 ) ); a += dot( a, a.yzx + 33.33 ); return fract( ( a.xx + a.yz ) * a.zy ); }
      float gr( vec2 p, float s ) { vec2 i = floor( p ), f = fract( p ), w = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
        #define K( o ) dot( k2( mod( i + o, s ) + s * 7.0 ) * 2.0 - 1.0, f - o )
        return mix( mix( K( vec2( 0, 0 ) ), K( vec2( 1, 0 ) ), w.x ), mix( K( vec2( 0, 1 ) ), K( vec2( 1, 1 ) ), w.x ), w.y ); }
      float fbm( vec2 p, float s ) { float a = 0.5, t = 0.0; for ( int i = 0; i < 6; i ++ ) { t += a * gr( p * s, s ); s *= 2.0; a *= 0.52; } return t; }
      float wor( vec2 p, float s ) { p *= s; vec2 i = floor( p ), f = fract( p ); float d = 9.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 o = vec2( x, y ); vec2 q = o + k2( mod( i + o, s ) + s ) - f; d = min( d, dot( q, q ) ); } return sqrt( d ); }
      float leke( vec2 p, float s, float r ) { p *= s; vec2 i = floor( p ), f = fract( p ); float t = 0.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 o = vec2( x, y ), h = k2( mod( i + o, s ) + s * 3.0 ), g = k2( mod( i + o, s ) + s * 5.0 ); vec2 q = o + h - f; q.x *= 0.7 + 0.6 * g.y; float a = r * ( 0.35 + g.x ); t += ( 0.4 + 0.6 * g.y ) * ( 1.0 - smoothstep( a * 0.1, a, length( q ) ) ); } return t; }
      void main() {
        float a = fbm( vU, 4.0 ), b = fbm( vU + 0.31, 12.0 );
        /* yaprak aralığından düşen ışık: eğilip bükülmüş, farklı boyda, yumuşak kenarlı; içinde yaprak kıymıkları */
        vec2 eg = vec2( fbm( vU + 0.17, 7.0 ), fbm( vU + 0.61, 7.0 ) ) * 0.075 + vec2( fbm( vU + 0.83, 23.0 ), fbm( vU + 0.29, 23.0 ) ) * 0.022;
        float l = leke( vU + eg, 7.0, 0.62 ) * 0.62 + leke( vU + 0.13 + eg * 1.2, 15.0, 0.62 ) * 0.42 + leke( vU + 0.41 + eg, 31.0, 0.6 ) * 0.22;
        l *= smoothstep( - 0.26, 0.24, fbm( vU + 0.5, 5.0 ) ) * ( 0.55 + 0.45 * smoothstep( 0.12, 0.42, wor( vU + eg * 1.6, 34.0 ) ) );
        gl_FragColor = vec4( a * 0.9 + 0.5, b * 0.9 + 0.5, 1.0 - wor( vU, 8.0 ) * 0.65 - wor( vU, 16.0 ) * 0.35, clamp( l, 0.0, 1.0 ) );
      }`, {});
    m.blending = THREE.NoBlending; gec(m, h); cizici.setRenderTarget(null); m.dispose(); return h;
  }

  /* tombul çizgi film bulutları: açılışta tuvale boyanır (yatay = 360°, düşey = ufuktan v.y 0.6'ya) */
  var bosSeffaf = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); bosSeffaf.needsUpdate = true;
  function bulutCiz() {
    var W = DV.pc ? 4096 : 2048, H = W / 4, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), r = DV.rasgele(11), b = document.createElement('canvas'), k = W / 4096; b.width = Math.round(900 * k); b.height = Math.round(420 * k); var q = b.getContext('2d');
    function bulut(x, y, o) {
      var n = 5 + Math.floor(r() * 3), top = [], i;
      for (i = 0; i < n; i++) { var t = i / (n - 1) - 0.5; top.push([450 + t * 500, 300 - (1 - t * t * 3.2) * 60 * (0.6 + r() * 0.8), 55 + (1 - Math.abs(t) * 1.4) * 75 * (0.7 + r() * 0.5)]); }
      function yol(dx, dy, ek) { q.beginPath(); top.forEach(function (a) { q.moveTo(a[0] + dx + a[2] + ek, a[1] + dy); q.arc(a[0] + dx, a[1] + dy, Math.max(4, a[2] + ek), 0, 7); }); q.rect(200 - ek, 290 + dy - ek, 500 + 2 * ek, 50 + 2 * ek); q.fill(); }
      q.setTransform(k, 0, 0, k, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 900, 420);
      q.fillStyle = '#7d8fd0'; yol(0, 0, 6);                       // ince mor-mavi kontur
      q.fillStyle = '#c9d2ff'; yol(0, 0, 0);                       // gölge tonu
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#fffaf0'; yol(-12, -34, -10); // ışıklı üst
      q.fillStyle = '#c9d2ff'; q.fillRect(0, 342, 900, 80);
      var w = 900 * o * k, h = 420 * o * k;
      for (var s = -1; s <= 1; s++) g.drawImage(b, x + s * W - w / 2, y - h * 0.8, w, h);
    }
    for (var i = 0; i < 11; i++) bulut((i + 0.2 + r() * 0.6) / 11 * W, H * (0.34 + r() * 0.42), 0.35 + r() * 0.45);
    for (i = 0; i < 16; i++) bulut((i + r()) / 16 * W, H * (0.80 + r() * 0.12), 0.14 + r() * 0.14);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function gokKur() {
    var m = new THREE.ShaderMaterial({ depthWrite: false, depthFunc: THREE.LessEqualDepth, fog: false, uniforms: { uTers: { value: new THREE.Matrix4() }, tBulut: { value: bosSeffaf }, uAy: { value: ayYon }, uYildiz: { value: 0 }, uBulA: u.uBulA, uBulG: u.uBulG },
      vertexShader: 'uniform mat4 uTers; varying vec3 vY; void main(){ vec4 a = uTers * vec4( position.xy, 1.0, 1.0 ); vY = ( a.xyz / a.w ) * mat3( viewMatrix ); gl_Position = vec4( position.xy, 1.0, 1.0 ); }',
      fragmentShader: `varying vec3 vY; uniform sampler2D tBulut;
      ` + KUT + (IKI ? `#define DV_IKI
      uniform vec4 uAy; uniform float uYildiz; uniform vec3 uBulA; uniform vec3 uBulG;
      vec4 yh( vec2 p ) { vec4 q = fract( vec4( p.xyxy ) * vec4( .1031, .1030, .0973, .1099 ) ); q += dot( q, q.wzxy + 33.33 ); return fract( ( q.xxyz + q.yzzw ) * q.zywx ); }
      float yildizlar( vec2 p, float esik, float r ) {       // yumuşak göz kırpan, dört uçlu
        vec2 i = floor( p ), f = fract( p ) - 0.5; vec4 h = yh( i + 91.0 ); if ( h.x < esik ) return 0.0;
        f -= ( h.yz - 0.5 ) * 0.6; f = abs( f ) / ( r * ( 0.6 + 0.7 * h.w ) );
        float d = f.x + f.y + 5.0 * f.x * f.y; float n = 0.72 + 0.28 * sin( dvZaman * ( 0.5 + h.w ) + h.y * 40.0 );
        return ( smoothstep( 1.0, 0.55, d ) + 0.22 * exp( - 1.3 * dot( f, f ) ) ) * n;
      }` : '') + `
      void main() {
        vec3 v = normalize( vY );
        vec3 c = dvGok( v );
        float ayD = 9.0, guD = 9.0;
        #ifdef DV_IKI
          if ( uYildiz > 0.01 && v.y > 0.0 ) {
            vec2 q = v.xz / ( 1.0 + v.y );
            c += vec3( 1.0, 0.97, 0.86 ) * ( yildizlar( q * 15.0, 0.62, 0.085 ) + 0.75 * yildizlar( q.yx * 37.0 + 5.0, 0.55, 0.10 ) ) * uYildiz * smoothstep( 0.03, 0.22, v.y );
          }
          if ( uAy.w > 0.01 ) {                               // kocaman dolunay: sade, yumuşak lekeli
            vec3 ax = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uAy.xyz ) ), ay = cross( uAy.xyz, ax );
            float on = dot( v, uAy.xyz ); vec2 m = vec2( dot( v, ax ), dot( v, ay ) ) / 0.078;
            ayD = on > 0.0 ? length( m ) : 9.0;
            float px = max( fwidth( ayD ), 0.002 );
            c += vec3( 0.62, 0.66, 1.0 ) * ( 0.30 * exp( - max( ayD - 1.0, 0.0 ) * 1.8 ) + 0.15 * exp( - max( ayD - 1.0, 0.0 ) * 0.42 ) ) * uAy.w * step( ayD, 8.9 );
            vec3 yuz = mix( vec3( 1.0, 0.92, 0.66 ), vec3( 0.88, 0.76, 0.78 ), smoothstep( - 0.1, 0.12, length( m - vec2( 0.32, 0.30 ) ) - 1.12 ) * 0.7 );
            float kr = min( min( length( m - vec2( - 0.34, 0.30 ) ) - 0.25, length( m - vec2( 0.26, - 0.16 ) ) - 0.33 ), min( length( m - vec2( - 0.28, - 0.44 ) ) - 0.17, length( m - vec2( 0.34, 0.50 ) ) - 0.13 ) );
            yuz = mix( yuz, vec3( 0.84, 0.70, 0.68 ), ( 1.0 - smoothstep( - 0.03, 0.03, kr ) ) * 0.55 );
            c = mix( c, yuz * 1.2, ( 1.0 - smoothstep( 1.0 - px, 1.0 + px, ayD ) ) * smoothstep( 0.0, 0.5, uAy.w ) );
          }
          if ( dvAltin > 0.01 ) {                             // kocaman batan güneş
            if ( dot( v, dvGunes ) > 0.0 ) guD = length( cross( v, dvGunes ) ) / 0.066;
            c = mix( c, vec3( 1.35, 0.78, 0.22 ), ( 1.0 - smoothstep( 0.94, 1.02, guD ) ) * smoothstep( 0.0, 0.5, dvAltin ) * smoothstep( 0.0, 0.25, dvHale ) );
          }
        #endif
        float s = max( dot( v, dvGunes ), 0.0 );
        float gu = 1.0 - s, ortu = 0.0;
        if ( v.y > 0.0 && uDV[12].w > 0.0 ) {
          vec2 g = vec2( atan( v.x, - v.z ) * 0.1591549 + 0.5 + dvZaman * 0.0006, v.y / 0.6 );
          vec2 gx = dFdx( g ), gy = dFdy( g ); gx.x -= floor( gx.x + 0.5 ); gy.x -= floor( gy.x + 0.5 );   // tam arkada açı +π → -π atlar: düzeltilmezse orada titreyen dik bir çizgi kalır
          vec4 b = textureGrad( tBulut, g, gx, gy );
          ortu = b.a * ( 1.0 - smoothstep( 0.85, 1.0, g.y ) ) * min( uDV[12].w, 1.0 );
          vec3 bc = b.rgb * mix( vec3( 1.02 ), dvSisR * 1.25, 0.18 ) + dvGunesIsi * 0.05;
          #ifdef DV_IKI
            bc = mix( uBulA, uBulG, smoothstep( 0.02, 0.36, b.b - b.r ) ); ortu *= smoothstep( 0.9, 2.2, ayD ) * smoothstep( 1.0, 2.0, guD );
          #endif
          bc = mix( bc, dvSisRenk( v ), exp( - v.y * 14.0 ) * 0.7 );
          c = mix( c, bc, ortu );
        }
        /* güneş: sıcak çekirdek, geniş yumuşak hale, kenarı sisle erir */
        vec3 sicak = dvGunesIsi / max( dvGunesIsi.r, 0.2 );
        c += sicak * mix( vec3( 1.0 ), sicak, 0.6 ) * ( 2.6 * exp( - gu * gu * 6.0e6 ) + 0.75 * exp( - gu * 1500.0 ) + 0.34 * exp( - gu * 170.0 ) ) * dvHale * ( 1.0 - 0.8 * ortu );
        gl_FragColor = vec4( c, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    gokN = new THREE.Mesh(tamG, m); gokN.frustumCulled = false; gokN.renderOrder = 1000; gokN.name = 'gok';
    gokN.onBeforeRender = function (r, s, k) { m.uniforms.uTers.value.copy(k.projectionMatrixInverse); if (IKI) m.uniforms.uYildiz.value = V[YER.yildiz]; };
    sahne.add(gokN);
  }

  /* Işık huzmeleri: dünyaya sabit, tek çizim; yerleri tepe gölgelendiricide kameranın çevresindeki ızgaradan bulunur (işlemci işi yok) */
  var huzme;
  function huzmeKur() {
    var g = new THREE.InstancedBufferGeometry(), n = DV.pc ? 11 : 7, a = [], ad = n * n; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (var i = 0; i < ad; i++) a.push(i % n - (n - 1) / 2, Math.floor(i / n) - (n - 1) / 2); g.setAttribute('hucre', new THREE.InstancedBufferAttribute(new Float32Array(a), 2)); g.instanceCount = ad;
    var m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { uH: { value: new THREE.Vector4() } },
      vertexShader: TANIM + `attribute vec2 hucre; uniform vec4 uH; varying vec3 vB; varying float vG;
        vec4 hs( vec2 p ) { vec4 q = fract( vec4( p.xyxy ) * vec4( .1031, .1030, .0973, .1099 ) ); q += dot( q, q.wzxy + 33.33 ); return fract( ( q.xxyz + q.yzzw ) * q.zywx ); }
        void main() {
          const float I = 7.0; vec3 bak = - vec3( viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2] );
          vec2 orta = cameraPosition.xz + normalize( bak.xz + 1e-4 ) * 17.0, mer = floor( orta / I ), h = mer + hucre; vec4 r = hs( h + 200.0 );
          vec3 dip = vec3( ( h.x + 0.1 + 0.8 * r.x ) * I, uH.y - 1.0, ( h.y + 0.1 + 0.8 * r.y ) * I );
          vec3 e = normalize( vec3( dvGunes.x, max( dvGunes.y, 0.5 ), dvGunes.z ) );
          vec3 p = dip + e * position.y * uH.z; vec3 k = normalize( cross( e, p - cameraPosition ) );
          float en = mix( 0.35, 1.7, r.z * r.z ); p += k * position.x * en * ( 0.75 + 0.35 * position.y );
          float u = distance( dip.xz + e.xz * 5.0, cameraPosition.xz );
          vec2 ke = abs( dip.xz - orta ); float kiyi = 1.0 - smoothstep( ${DV.pc ? '25.0, 34.0' : '13.0, 20.5'}, max( ke.x, ke.y ) );   // ızgaranın kıyısı: göze listeden düşmeden önce söner
          float nefes = 0.6 + 0.4 * sin( dvZaman * ( 0.25 + 0.3 * r.y ) + r.x * 40.0 );
          vG = uH.x * step( 0.42, r.w ) * smoothstep( 4.0, 11.0, u ) * ( 1.0 - smoothstep( 24.0, 38.0, u ) ) * mix( 0.12, 1.0, smoothstep( uH.w + 1.0, uH.w + 9.0, u ) ) * kiyi * nefes * ( 0.45 + 0.55 * r.w );
          vB = vec3( position.x, position.y, r.x * 9.0 + position.x * en );
          gl_Position = vG > 0.001 ? projectionMatrix * viewMatrix * vec4( p, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 );
        }`,
      fragmentShader: TANIM + `varying vec3 vB; varying float vG;
        void main() {
          float ax = abs( vB.x ); float x = 0.55 * ( 1.0 - smoothstep( 0.72, 0.86, ax ) ) + 0.45 * ( 1.0 - smoothstep( 0.28, 0.40, ax ) ); float y = smoothstep( 0.0, 0.30, vB.y ) * ( 1.0 - smoothstep( 0.55, 1.0, vB.y ) );
          float cz = 0.85 + 0.15 * sin( vB.z * 4.0 ) * sin( vB.z * 7.0 + 1.0 );
          gl_FragColor = vec4( dvGunesIsi * ( x * y * cz * vG ), 1.0 );
          #include <colorspace_fragment>
        }`, toneMapped: true });
    huzme = new THREE.Mesh(g, m); huzme.frustumCulled = false; huzme.renderOrder = 900; huzme.name = 'huzme'; sahne.add(huzme);
  }

  /* ---------- 4. Parlama, son geçiş ---------- */
  var PAR = { value: 1 }, UZK = { value: 1 };          // parlaklık; uzağın yumuşaması (2. bölümde süzülürken vadi net kalsın diye azalır)
  var KAT = 4, P = [], isinA, isinB, gS = new THREE.Vector3(), mIsin, mAyir, mIn, mCik, mSon;
  function gecisleriKur() {
    mAyir = gecis(`uniform sampler2D tG; uniform vec2 uT; uniform vec4 uO;
      vec3 al( vec2 o ) { vec3 c = texture2D( tG, min( vU * uO.xy + o * uT, uO.zw ) ).rgb; float l = max( c.r, max( c.g, c.b ) ); return c * c * smoothstep( 0.62, 1.0, l ); }
      void main(){ gl_FragColor = vec4( ( al( vec2( -1, -1 ) ) + al( vec2( 1, -1 ) ) + al( vec2( -1, 1 ) ) + al( vec2( 1, 1 ) ) ) * 0.25, 1.0 ); }`, { tG: { value: null }, uO: { value: new THREE.Vector4( 1, 1, 1, 1 ) }, uT: { value: new THREE.Vector2() } });
    mIn = gecis(`uniform sampler2D tG; uniform vec2 uT;
      vec3 t( float x, float y ) { return texture2D( tG, vU + vec2( x, y ) * uT ).rgb; }
      void main(){ vec3 c = t( 0., 0. ) * 0.125 + ( t( -1., -1. ) + t( 1., -1. ) + t( -1., 1. ) + t( 1., 1. ) ) * 0.125 + ( t( -2., -2. ) + t( 2., -2. ) + t( -2., 2. ) + t( 2., 2. ) ) * 0.03125 + ( t( 0., -2. ) + t( -2., 0. ) + t( 2., 0. ) + t( 0., 2. ) ) * 0.0625; gl_FragColor = vec4( c, 1.0 ); }`, { tG: { value: null }, uT: { value: new THREE.Vector2() } });
    mCik = gecis(`uniform sampler2D tG; uniform sampler2D tB; uniform vec2 uT;
      vec3 t( float x, float y ) { return texture2D( tG, vU + vec2( x, y ) * uT ).rgb; }
      void main(){ vec3 c = ( t( -1., -1. ) + t( 1., -1. ) + t( -1., 1. ) + t( 1., 1. ) ) * 0.0625 + ( t( 0., -1. ) + t( -1., 0. ) + t( 1., 0. ) + t( 0., 1. ) ) * 0.125 + t( 0., 0. ) * 0.25; gl_FragColor = vec4( mix( texture2D( tB, vU ).rgb, c, 0.62 ), 1.0 ); }`, { tG: { value: null }, tB: { value: null }, uT: { value: new THREE.Vector2() } });
    mIsin = gecis((DV.pc ? '#define N 32\n#define ORAN 0.9732\n' : '#define N 12\n#define ORAN 0.93\n') + `uniform sampler2D tG; uniform vec4 uS;
      void main(){ vec2 d = ( uS.xy - vU ) * uS.z / float( N ), p = vU + d * 0.5; vec3 c = vec3( 0.0 ); float g = 1.0, t = 0.0; for ( int i = 0; i < N; i ++ ) { c += texture2D( tG, p ).rgb * g; t += g; g *= ORAN; p += d; } gl_FragColor = vec4( c / t, 1.0 ); }`, { tG: { value: null }, uS: { value: new THREE.Vector4() } });
    mSon = gecis(`uniform sampler2D tG; uniform sampler2D tP; uniform sampler2D tI; uniform highp sampler2D tD; uniform vec2 uT; uniform vec4 uA; uniform vec4 uO;
      uniform vec4 uK;            // x,y: çizgi yarıçapı (uv, 1 ekran pikseli), z: yakın, w: uzak
      uniform mat4 uTers; uniform float uA2; uniform float uPar; uniform float uUzak; uniform vec4 uM; uniform vec4 uG[ 3 ];   // uM: toplanacakların ekran kutusu; uG: temas gölgesi (x, y, z, yarıçap)
      ` + ( DV.bolum >= 4 ? 'uniform float uKum;' : '' ) + KUT + `
      vec4 T( vec2 p ) { return texture2D( tG, min( p * uO.xy, uO.zw ) ); }
      vec3 o( float x, float y ) { return texture2D( tG, min( vU * uO.xy + vec2( x, y ) * uT, uO.zw ) ).rgb; }
      float W( vec2 p ) { float d = texture2D( tD, min( p * uO.xy, uO.zw ) ).r; return ( uK.w - d * ( uK.w - uK.z ) ) / ( uK.z * uK.w ); }   // 1 / uzaklık: düzlemde ekran boyunca doğrusal
      vec3 K( vec2 p, float w ) { vec4 a = uTers * vec4( p * 2.0 - 1.0, 0.0, 1.0 ); vec3 r = a.xyz / a.w; return r * ( 1.0 / ( uK.z * w ) ); }  // görüş uzayı konumu
      /* alfa maskesi: 0 kahraman, 1/3 toplanan, 2/3 çizgisiz (ot), 1 olağan */
      float parIl; vec3 dunya; uniform vec4 uDag; // koca yanardağ: x, taban y, z, ölçek
      vec4 murekkep( float wc, float maske ) {
        float z = 1.0 / wc, kah = maske < 0.17 ? 1.0 : 0.0, top = maske > 0.17 && maske < 0.5 ? 1.0 : 0.0, olagan = maske > 0.83 ? 1.0 : 0.0;
        vec3 pg = K( vU, wc );
        dunya = cameraPosition + pg * ( z / max( - pg.z, 1e-4 ) ) * mat3( viewMatrix );   // K() iki kat uzakta verir; gerçek uzaklığa çek (temas gölgesi yerini bulsun)
        float n = texture2D( uDVDoku, ( dunya.xz + dunya.y * vec2( 0.8, 0.5 ) ) * 0.13 ).g;       // kalınlık dünyaya sabit: titremez
        float R = mix( 1.25, 0.65, smoothstep( 7.0, 40.0, z ) );
        R *= kah > 0.5 ? 1.45 : top > 0.5 ? 1.5 : 0.7 + 0.6 * n;                                   // karakter temiz ve kalın, arka plan ince
        vec2 dx = vec2( uK.x * R, 0.0 ), dy = vec2( 0.0, uK.y * R );
        float a0 = W( vU - dx ), a1 = W( vU + dx ), b0 = W( vU - dy ), b1 = W( vU + dy );
        float ex = abs( a0 + a1 - 2.0 * wc ), ey = abs( b0 + b1 - 2.0 * wc );
        float yk = max( wc, max( max( a0, a1 ), max( b0, b1 ) ) );                                    // kenarın yakın yüzü
        float e = max( ex, ey );
        #ifdef DV_SEKIZ
          vec2 c1 = ( dx + dy ) * 0.71, c2 = ( dx - dy ) * 0.71;
          e = max( e, max( abs( W( vU - c1 ) + W( vU + c1 ) - 2.0 * wc ), abs( W( vU - c2 ) + W( vU + c2 ) - 2.0 * wc ) ) );
        #endif
        e /= yk;
        float es = kah > 0.5 ? mix( 2.6, 1.0, smoothstep( 4.0, 9.0, z ) ) : top > 0.5 ? 1.0 : 2.6;       // küçük sıçrama arka planda çizgi olmasın
        float dis = smoothstep( 0.045 * es, 0.11 * es, e ) * 0.6 + smoothstep( 0.02 * es, 0.06 * es, e ) * 0.4;
        float zy = 1.0 / yk;
        if ( kah > 0.5 ) dis *= mix( 0.5, 1.0, smoothstep( 4.0, 9.0, z ) );   // yakında dış çizgiyi pürüzsüz halka verir; basamaklı derinlik mürekkebi hafif kalır
        if ( dis > 0.0 && kah < 0.5 ) {
          /* yakın yüz bir ot bıçağıysa çizme: yerin üstünde tırtık kalmasın */
          float yw = wc * 1.008, am = 1.0;       // çizgisiz (2/3) bir komşu daha yakınsa: ot bıçağı ya da noktalı eriyen şey
          if ( a0 > yw ) am = min( am, abs( T( vU - dx * 1.25 ).a - 0.65 ) );
          if ( a1 > yw ) am = min( am, abs( T( vU + dx * 1.25 ).a - 0.65 ) );
          if ( b0 > yw ) am = min( am, abs( T( vU - dy * 1.25 ).a - 0.65 ) );
          if ( b1 > yw ) am = min( am, abs( T( vU + dy * 1.25 ).a - 0.65 ) );
          #ifdef DV_SEKIZ
            if ( am > 0.2 ) { vec2 c1 = ( dx + dy ) * 0.9, c2 = ( dx - dy ) * 0.9; am = min( am, min( min( abs( T( vU - c1 ).a - 0.65 ), abs( T( vU + c1 ).a - 0.65 ) ), min( abs( T( vU - c2 ).a - 0.65 ), abs( T( vU + c2 ).a - 0.65 ) ) ) + ( max( max( W( vU - c1 ), W( vU + c1 ) ), max( W( vU - c2 ), W( vU + c2 ) ) ) > yw ? 0.0 : 1.0 ) ); }
          #endif
          if ( am < 0.2 ) dis = 0.0;
          if ( dis > 0.0 && olagan > 0.5 ) {      // ince / karışık şeyler (yaprak) silinsin: daha geniş bakınca da kenar mı?
            vec2 y4 = ex >= ey ? dx : dy;
            float dar = abs( W( vU + y4 ) - W( vU - y4 ) ), gen = abs( W( vU + y4 * 5.0 ) - W( vU - y4 * 5.0 ) );
            float butun = smoothstep( 0.35, 0.95, gen / ( dar + 1e-5 ) );
            dis *= mix( mix( 0.1, 0.0, smoothstep( 3.0, 10.0, zy ) ), 1.0, butun );
            dis *= mix( 1.0, smoothstep( 0.12, 0.26, e ), smoothstep( 13.0, 20.0, zy ) );   // uzakta yalnız büyük siluet
            dis *= 0.85;
          }
        }
        /* iç kıvrım: derinlikten normal; yalnız yakında */
        float ic = 0.0;
        if ( ( maske < 0.5 || ( olagan > 0.5 && z < 13.0 ) ) && dis < 0.9 && z < 20.0 && e < 0.016 ) {
          vec3 l = pg - K( vU - dx, a0 ), r = K( vU + dx, a1 ) - pg, u = K( vU + dy, b1 ) - pg, d = pg - K( vU - dy, b0 );
          float kx = dot( normalize( l ), normalize( r ) ), ky = dot( normalize( d ), normalize( u ) );
          ic = ( 1.0 - smoothstep( 0.28, 0.60, min( kx, ky ) ) ) * ( 1.0 - smoothstep( 9.0, 18.0, z ) ) * ( kah > 0.5 ? 0.22 * smoothstep( 4.0, 8.0, z ) : 0.45 ) * smoothstep( 0.45, 0.65, n + 0.06 );
        }
        float g = max( dis, ic * ( 1.0 - dis ) );
        g *= olagan > 0.5 ? 1.0 - 0.75 * smoothstep( 14.0, 70.0, zy ) : step( maske, 0.5 );
        /* kahraman dış hattı: arka plan pikselinin yanında daha yakın bir kahraman varsa mürekkep halkası */
        parIl = 0.0; float kahY = kah;
        if ( maske > 0.17 ) {      // 1/3: Feza'nın yumuşatılmış kenar pikseli de halkaya girer
          float Rh = mix( mix( 3.4, 2.8, smoothstep( 4.0, 9.0, z ) ), 2.0, smoothstep( 10.0, 40.0, z ) );
          vec2 hx = vec2( uK.x * Rh, 0.0 ), hy = vec2( 0.0, uK.y * Rh );
          float vur = 0.0;
          for ( int i = 0; i < 4; i ++ ) {
            vec2 p = vU + ( i == 0 ? hx : i == 1 ? - hx : i == 2 ? hy : - hy );
            if ( T( p ).a < 0.17 ) { float wh = W( p ); if ( wh > wc * 1.012 ) { vur += 1.0; zy = 1.0 / wh; } }
          }
          if ( vur > 0.0 && vur < 4.0 ) {           // yalnız kenarda dört çapraz bakış daha: basamaksız, pürüzsüz çizgi
            for ( int i = 0; i < 4; i ++ ) {
              vec2 p = vU + ( i == 0 ? hx + hy : i == 1 ? hx - hy : i == 2 ? hy - hx : - hx - hy ) * 0.71;
              if ( T( p ).a < 0.17 && W( p ) > wc * 1.012 ) vur += 1.0;
            }
          }
          g = max( g, min( vur * 0.36, 1.0 ) );     // tek vuruş yarı saydam: basamaksız kenar
          if ( vur > 0.0 ) kahY = 1.0;
          /* meyve ve taş: mürekkep + dışında ince parlak hale (yalnız bulundukları ekran kutusunda) */
          else if ( vU.x > uM.x && vU.x < uM.z && vU.y > uM.y && vU.y < uM.w ) {
            float ic1 = 0.0, dis1 = 0.0;
            for ( int i = 0; i < 4; i ++ ) {
              vec2 p = i == 0 ? hx : i == 1 ? - hx : i == 2 ? hy : - hy;
              float a = T( vU + p ).a;
              if ( a > 0.25 && a < 0.42 && W( vU + p ) > wc * 1.012 ) ic1 += 1.0;
              float a2 = T( vU + p * 2.1 ).a;
              if ( a2 > 0.25 && a2 < 0.42 && W( vU + p * 2.1 ) > wc * 1.012 ) dis1 += 1.0;
            }
            g = max( g, min( ic1 * 0.62, 1.0 ) );
            if ( ic1 == 0.0 ) parIl = min( dis1 * 0.75, 0.95 );
          }
        }
        vec3 sv = pg * ( zy / max( z, 0.01 ) ) * mat3( viewMatrix );
        float sis = dvSisOran( sv ) * ( 1.0 - 0.8 * kahY );      // kahramanın konturu uzakta da net
        vec3 renk = mix( vec3( 0.106, 0.078, 0.125 ), sRGBTransferOETF( vec4( dvFilm( dvSisRenk( normalize( sv ) ) ), 1.0 ) ).rgb, sis * 0.85 );
` + ( DV.bolum >= 4 ? `        g *= 1.0 - uKum * mix( 0.45, 1.0, smoothstep( 6.0, 22.0, zy ) ) * ( 1.0 - 0.6 * kahY );   /* kum fırtınası: çizgiler de tozun içinde erir */
` : '' ) + `        return vec4( renk, min( g, 1.0 ) * ( 1.0 - sis * 0.6 ) * ( 1.0 - smoothstep( 300.0, 600.0, zy ) ) );
      }
      void main(){
        vec4 t0 = T( vU );
        float wc = W( vU ), zm = 1.0 / wc, kahr = step( t0.a, 0.17 ), uzk = uUzak * ( 1.0 - 0.85 * smoothstep( 170.0, 230.0, zm ) );
        if ( uDag.w > 0.0 && zm > 24.0 ) { vec3 pd = K( vU, wc ); pd = ( cameraPosition + pd * ( zm / max( - pd.z, 1e-4 ) ) * mat3( viewMatrix ) - uDag.xyz ) / uDag.w; // yanardağın yüzü hangi uzaklıkta olursa olsun net
          uzk *= 1.0 - ( 1.0 - smoothstep( 46.0, 50.0, length( pd.xz ) ) ) * smoothstep( 1.0, 4.0, pd.y ); }
        float uzak = smoothstep( 11.0, 30.0, zm ) * ( 1.0 - kahr ) * uzk, ya = 1.0 + 1.6 * uzak;
        vec3 c = t0.rgb, k1 = o( ya, 0. ), k2 = o( - ya, 0. ), k3 = o( 0., ya ), k4 = o( 0., - ya );
        vec3 az = min( c, min( min( k1, k2 ), min( k3, k4 ) ) ), cok = max( c, max( max( k1, k2 ), max( k3, k4 ) ) );
        c = clamp( c + ( c * 4.0 - k1 - k2 - k3 - k4 ) * uA.z, max( az - 0.012, 0.0 ), min( cok + 0.012, 1.0 ) ); // komşuların dışına çıkmaz: hale olmaz
        c = mix( c, ( c + k1 + k2 + k3 + k4 ) * 0.2, uzak * 0.9 );                 // uzakta noktacıklar düz renge erir
        {   // orta-uzak çimen ve yaprak (yeşil ağır basan): üç düz ton
          float ye = smoothstep( 0.02, 0.1, c.g - max( c.r, c.b ) ) * uzak * smoothstep( 14.0, 19.0, zm ) * ( 1.0 - smoothstep( 120.0, 250.0, zm ) );
          float l = dot( c, vec3( 0.25, 0.65, 0.1 ) ), t = l * 4.0, lq = ( floor( t ) + smoothstep( 0.38, 0.62, fract( t ) ) ) / 4.0;
          c *= mix( 1.0, clamp( lq / max( l, 0.05 ), 0.7, 1.35 ), ye * 0.8 );
        }
        c *= mix( vec3( 1.035, 1.0, 0.95 ), vec3( 0.97, 1.01, 1.035 ), smoothstep( 7.0, 36.0, zm ) );   // yakın sıcak, uzak serin
        /* derinlik havası: arka plan açılır, göz yola ve karakterlere gider */
        c = mix( c, sRGBTransferOETF( vec4( dvSisR, 1.0 ) ).rgb, 0.16 * uzk * smoothstep( 14.0, 60.0, zm ) * ( 1.0 - smoothstep( 170.0, 230.0, zm ) ) * ( 1.0 - kahr ) );
        vec4 m = murekkep( wc, t0.a );
        /* temas gölgesi: Feza, yavru, T. rex yere otursun */
        if ( kahr < 0.5 && zm < 60.0 && !( t0.a > 0.25 && t0.a < 0.42 ) ) {
          float gl = 0.0;
          for ( int i = 0; i < 3; i ++ ) {
            vec4 q = uG[ i ]; vec3 f = dunya - q.xyz;
            if ( q.w > 0.0 ) gl = max( gl, ( 1.0 - smoothstep( 0.45, 1.0, length( f.xz ) / q.w ) ) * ( 1.0 - smoothstep( 0.12, 0.2 + 0.22 * q.w, abs( f.y ) ) ) );
          }
          c *= 1.0 - gl * vec3( 0.30, 0.31, 0.17 );
        }
        c = mix( c, vec3( 1.0, 1.0, 0.86 ), parIl );
` + ( DV.bolum >= 4 ? `        c = mix( c, vec3( 0.93, 0.74, 0.49 ), uKum * 0.72 * smoothstep( 9.0, 42.0, zm ) * ( 1.0 - kahr ) );
` : '' ) + `        c = mix( c, m.rgb, m.a * uA2 );
        vec3 p = sqrt( max( texture2D( tP, vU ).rgb, 0.0 ) ) ;
        p = p * p * uA.x + texture2D( tI, vU ).rgb * uA.w;
        c = 1.0 - ( 1.0 - c ) * ( 1.0 - min( p, 0.9 ) );
        vec2 q = ( vU - 0.5 ) * vec2( 1.0, 0.9 );
        c *= 1.0 - uA.y * smoothstep( 0.12, 0.62, dot( q, q ) * 1.6 );
        float g = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
        if ( uPar != 1.0 ) c = pow( max( c, 0.0 ), vec3( uPar ) );      // ayarlardaki parlaklık (1 = dokunulmaz)
        gl_FragColor = vec4( c + ( g - 0.5 ) / 255.0, 1.0 );
      }`, { uDag: { value: new THREE.Vector4() }, uPar: PAR, uUzak: UZK, tG: { value: null }, tP: { value: null }, tI: { value: null }, tD: { value: null }, uK: { value: new THREE.Vector4( 0.001, 0.001, 0.12, 700 ) }, uTers: { value: new THREE.Matrix4() }, uKum: { value: 0 }, uA2: { value: 0.94 }, uM: { value: new THREE.Vector4(2, 2, -2, -2) }, uG: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uDV: u.uDV, uDVDoku: u.uDVDoku, uO: { value: new THREE.Vector4( 1, 1, 1, 1 ) }, uT: { value: new THREE.Vector2() }, uA: { value: new THREE.Vector4(0.25, 0.08, 0.12, 0) } });
    if (DV.pc) mSon.defines = { DV_SEKIZ: 1 }; // köşegen derinlik örnekleri yalnız bilgisayarda
    [mAyir, mIn, mCik, mSon, mIsin].forEach(function (m) { m.blending = THREE.NoBlending; });
  }
  function hedefYap(w, h) { var t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType, format: THREE.RGBAFormat }); t.texture.generateMipmaps = false; return t; }

  /* ---------- 5. Kalite: kademesiz, seyrek ---------- */
  /* Çizim hedefi bir kez en büyük boyda ayrılır; ölçek değişince yalnız içindeki pencere büyür/küçülür → yeniden ayırma ve takılma yok.
     Pencere %3'ten küçük adımlarla, sahne kesmesinde ise doğrudan hedefe gider. */
  var K = { olcek: 1.25, istenen: 1.25, enAz: 1, enCok: 1.5, seviye: 2, sabit: false, ornek: 4, isin: 0.5, gpuMs: 0 };
  if (DV.pc) { K.sabit = true; K.ornek = 8; } // bilgisayarda kısıntı yok: süper örnekleme, 8x kenar yumuşatma, 4096 gölge, yarım çözünürlükte parlama, her karede çizim
  var elle = false, gen = 0, yuk = 0, kW = 0, kH = 0, hW = 0, hH = 0;
  function boyut() {
    gen = Math.max(1, innerWidth); yuk = Math.max(1, innerHeight); var d = Math.min(window.devicePixelRatio || 1, 2);
    if (DV.pc) {
      d = window.devicePixelRatio || 1; if (!elle && !akici) K.enAz = K.enCok = K.olcek = K.istenen = Math.max(d, 2);
      var sinir = cizici.capabilities.maxTextureSize / Math.max(gen, yuk); if (K.olcek > sinir) K.enAz = K.enCok = K.olcek = K.istenen = sinir; // yalnız kartın kabul etmeyeceği boyda
    } else { d = Math.min(d, 1.5); if (d < K.enCok) { K.enCok = d; K.enAz = Math.min(K.enAz, d); } } // tablette tuval 1.5 kat: mürekkep geçişi ~%44 daha az piksel
    cizici.setPixelRatio(d); cizici.setSize(gen, yuk, false); kamera.aspect = gen / yuk; kamera.updateProjectionMatrix();
    var w = Math.round(gen * K.enCok / 2) * 2, h = Math.round(yuk * K.enCok / 2) * 2;
    if (!hedef) {
      hedef = new THREE.WebGLRenderTarget(w, h, { samples: K.ornek, type: 'UNSIGNED_INT_2_10_10_10_REV', format: THREE.RGBAFormat, colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
      hedef.texture.internalFormat = 'RGB10_A2'; hedef.texture.generateMipmaps = false; hedef.isXRRenderTarget = true; // three: ton eğrisi ve sRGB malzemenin içinde uygulansın
    } else hedef.setSize(w, h);
    mSon.uniforms.uK.value.x = 1 / gen * Math.max(0.6, yuk / 1024); mSon.uniforms.uK.value.y = 1 / yuk * Math.max(0.6, yuk / 1024);
    hW = w; hH = h; hedef.scissorTest = true; kW = 0;
    var po = DV.pc ? d / 2 : 1.25 / 4, pw = Math.round(gen * po), ph = Math.round(yuk * po), iw = DV.pc ? pw : pw >> 1, ih = DV.pc ? ph : ph >> 1; KAT = DV.pc ? (d > 1.4 ? 6 : 5) : 4;
    if (!isinA) { isinA = hedefYap(iw, ih); isinB = hedefYap(iw, ih); } else { isinA.setSize(iw, ih); isinB.setSize(iw, ih); }
    for (var i = 0; i < KAT; i++) { var a = Math.max(2, pw >> i), b = Math.max(2, ph >> i); if (!P[i]) P[i] = { a: hedefYap(a, b), c: i > 0 ? hedefYap(a, b) : null }; else { P[i].a.setSize(a, b); if (P[i].c) P[i].c.setSize(a, b); } }
    pencere(K.olcek);
  }
  /* Ayarlar: 'oto' = bugünkü davranış, 'guzel' = hep en keskin, 'akici' = daha az piksel ve ışın yok. Hedef yeniden ayrılmaz, yalnız içindeki pencere değişir */
  var akici = false, ilkK = null;
  function tercihGoruntu(v) {
    if (elle || !hedef) return;
    if (!ilkK) ilkK = { enAz: K.enAz, olcek: K.olcek, istenen: K.istenen, sabit: K.sabit };
    akici = v === 'akici'; cit = null; kac = topla = agir = iyi = 0; tavan = 9;
    if (v === 'akici') { K.sabit = true; K.enAz = Math.min(ilkK.enAz, DV.pc ? Math.max(1, K.enCok / 2) : 0.9); olcekle(K.enAz); }
    else if (v === 'guzel') { K.sabit = true; olcekle(K.enCok); }
    else { K.enAz = ilkK.enAz; K.sabit = ilkK.sabit; olcekle(DV.pc ? K.enCok : Math.min(ilkK.olcek, K.enCok)); }
  }
  function tercihParlak(v) { PAR.value = v === 1 ? 1 : Math.pow(kis(v, 0.6, 1.5), -1.5); }
  function tercihUygula(e) { if (e.ad === 'goruntu') tercihGoruntu(e.deger); else if (e.ad === 'parlaklik') tercihParlak(e.deger); }
  function pencere(o) {
    K.olcek = kis(o, K.enAz, K.enCok); var w = Math.min(hW, Math.round(gen * K.olcek / 2) * 2), h = Math.min(hH, Math.round(yuk * K.olcek / 2) * 2); if (w === kW && h === kH) return; kW = w; kH = h;
    hedef.viewport.set(0, 0, w, h); hedef.scissor.set(0, 0, w, h);
    var ox = w / hW, oy = h / hH; mAyir.uniforms.uO.value.set(ox, oy, ox - 0.5 / hW, oy - 0.5 / hH); mSon.uniforms.uO.value.copy(mAyir.uniforms.uO.value);
    mAyir.uniforms.uT.value.set(1 / hW, 1 / hH); mSon.uniforms.uT.value.set(Math.max(1 / hW, ox / tuval.width), Math.max(1 / hH, oy / tuval.height));
    mSon.uniforms.uA.value.z = DV.pc ? 0.06 : kis(0.10 + 0.13 * (cizici.getPixelRatio() / K.olcek - 1), 0.10, 0.22); // ne kadar büyütülüyorsa o kadar keskinleştir
  }
  function olcekle(o) { K.istenen = kis(o, K.enAz, K.enCok); pencere(K.istenen); }
  /* Ekran kartı süresi: Safari'de süreölçer yok; ara sıra bir karenin sonuna çit konur, ne zaman bittiğine bakılır */
  var cit = null, citT = 0, citSay = 0, gT = [0, 0, 0, 0, 0, 0, 0], gi = 0, gn = 0, kanal = new MessageChannel();
  function citBak() {
    if (!cit) return; var g = cizici.getContext(), t = performance.now() - citT, bit = !kayip && g.getSyncParameter(cit, g.SYNC_STATUS) === g.SIGNALED;
    if (!bit && t < 60 && !kayip) { kanal.port2.postMessage(0); return; }
    g.deleteSync(cit); cit = null; gT[gi] = t; gi = (gi + 1) % 7; gn++;
    if (gn >= 7) { var b = 0, i, j, k; for (i = 0; i < 7; i++) { k = 0; for (j = 0; j < 7; j++) if (gT[j] < gT[i] || (gT[j] === gT[i] && j < i)) k++; if (k === 3) b = gT[i]; } K.gpuMs = b; } // ortanca
  }
  kanal.port1.onmessage = citBak;
  function citKoy(bas) { var g = cizici.getContext(); if (cit || ++citSay % 24) return; cit = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!cit) return; citT = bas; g.flush(); kanal.port2.postMessage(0); }
  var sonZ = 0, topla = 0, kac = 0, agir = 0, iyi = 0, tavan = 9, tavanT = 0, adimT = 0, hzT = [], hz120 = false, tek = false;
  function kaliteOlc(simdi) {
    var g = simdi - sonZ; sonZ = simdi; if (K.sabit) return;
    if (K.olcek !== K.istenen) { // görünmeden yaklaş: kesmede doğrudan, yoksa yarım saniyede en çok %3 (çok sıkışıksa daha sık)
      if (DV.durum.kamera.kesim) pencere(K.istenen);
      else if (simdi - adimT > (K.gpuMs > 20 ? 120 : 450)) { adimT = simdi; var f = K.istenen - K.olcek; pencere(Math.abs(f) < 0.035 ? K.istenen : K.olcek + (f > 0 ? 0.035 : -0.035)); }
    }
    if (g > 250 || g <= 0) { kac = topla = agir = 0; return; }
    topla += g; kac++; if (g > 21) agir++; if (kac < 60) return; // ~1 sn'lik pencere
    var ort = topla / kac, a = agir / kac, m = K.gpuMs; kac = topla = agir = 0; if (K.olcek !== K.istenen) return;
    if (ort > 18.2 || a > 0.12 || m > 15) { iyi = 0; if (K.olcek > K.enAz) { tavan = K.olcek; tavanT = simdi; K.istenen = Math.max(K.enAz, K.olcek * kis(Math.sqrt(12.5 / Math.max(m, ort * 0.8)), 0.8, 0.94)); gn = 0; } }
    else if (a < 0.03 && m > 0 && m < 11) { iyi++; if (simdi - tavanT > 60000) tavan = 9; if (iyi >= 3 && K.olcek < K.enCok) { var y = Math.min(K.enCok, K.olcek * Math.min(1.12, Math.sqrt(12 / m)), tavan * 0.96); if (y > K.olcek + 0.01) { K.istenen = y; gn = 0; } iyi = 0; } }
    else iyi = 0;
  }

  /* ---------- 6. Gölge odağı ---------- */
  function golgeKur(g, R, boy, uzak) {        // boy: harita, uzak: ışığın geri çekilmesi
    var sc = g.shadow.camera; g.castShadow = true; g.shadow.mapSize.setScalar(boy); sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = uzak * 2.15; g.shadow.bias = -0.025 * (R > 60 ? 2 : 1) / sc.far; g.shadow.radius = 1; g.shadow.normalBias = R * 2.7 / boy; g.userData.uzak = uzak; g.userData.R = R; sc.updateProjectionMatrix();
    /* three gölgenin yanında hiç okunmayan RGBA yüzey de ayırıyor; tek kanallısını kendimiz veriyoruz (2048'de 12 MB kazanç) */
    var h = g.shadow.map = new THREE.WebGLRenderTarget(boy, boy, { format: THREE.RedFormat }), d = h.depthTexture = new THREE.DepthTexture(boy, boy, THREE.UnsignedIntType);
    d.name = 'golge'; d.format = THREE.DepthFormat; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; sahne.add(g, g.target);
  }
  function golgeKoy(g, v) {                   // merkez dokunun ızgarasına oturur: kenarlar titremez
    var tx = 2 * g.userData.R / g.shadow.mapSize.x, a = v.dot(ex), b = v.dot(ey);
    merkez.copy(v).addScaledVector(ex, Math.round(a / tx) * tx - a).addScaledVector(ey, Math.round(b / tx) * tx - b);
    g.target.position.copy(merkez); g.position.copy(merkez).addScaledVector(gYon, g.userData.uzak); g.target.updateMatrixWorld(); g.updateMatrixWorld();
  }
  /* Merkez: Feza'nın biraz ilerisi (kameranın baktığı yan) ya da sahnenin odağı. Hep yumuşak kayar; yalnız görüntü kesilince atlar.
     (Eskiden T. rex 34 m'ye girince merkez bir karede 14 m kayıyor, yarıçap 2 m'lik basamaklarla değişiyordu: gölgeler birden beliriyordu.) */
  function golgeYerles() {
    var o = DV.durum.oyuncu, t = DV.durum.t, dt = kis(t - gMt, 0, 0.1), f, k; gMt = t;
    kamera.getWorldDirection(ileri); f = Math.hypot(ileri.x, ileri.z) || 1;
    if (odakVar) gM2.set(odakV.x, odakV.y + 1, odakV.z); else gM2.set(o.x + ileri.x / f * YAKIN_R * 0.35, o.y + 1, o.z + ileri.z / f * YAKIN_R * 0.35);
    odakVar = false; k = gM.distanceTo(gM2);
    if (k > 45 || (DV.durum.kamera && DV.durum.kamera.kesim)) gM.copy(gM2); else gM.lerp(gM2, 1 - Math.exp(-3.5 * dt));
    if (!DV.pc && dt === 0 && k > 3 && !DV.hazir) gM.copy(gM2);
    ex.set(gYon.z, 0, -gYon.x).normalize(); ey.crossVectors(gYon, ex).normalize();
    golgeKoy(gunes, gM);
    if (gunes2) { gM2.set(o.x + (gM.x - o.x) * 0.5, gM.y, o.z + (gM.z - o.z) * 0.5); golgeKoy(gunes2, gM2); }
  }

  /* temas gölgesi konumları ve toplanacakların ekran kutusu (çöp üretmez) */
  var mv = new THREE.Vector3(), lekeG = [1, 0, 0], lekeY = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()], lekeT = 0;
  function golgeK(i, x, yy, z, r) {
    var h = DV.yol ? DV.yol.yukseklik(x, z) : yy; if (Math.abs(yy - h) > 4) h = yy;
    mSon.uniforms.uG.value[i].set(x, h, z, r * kis(1 - (yy - h) / 3, 0.35, 1));
  }
  /* kamera T. rex'i merceğin önünde eritince (kamera.js trexGizle) yerde sahipsiz leke kalmasın */
  var rexM = null;
  function gizliMi() {
    if (!rexM) { var g = DV.trex && DV.trex.G && DV.trex.G.grup; if (!g) return false; g.traverse(function (q) { if (!rexM && q.isMesh && q.material) rexM = q; }); if (!rexM) return false; }
    var m = rexM.material; return (Array.isArray(m) ? m[0] : m).colorWrite === false;
  }
  function sonHazirla() {
    var G3 = mSon.uniforms.uG.value, d = DV.durum, o = d.oyuncu, y = d.yavru, t = d.trex, b = DV.dostlar && DV.dostlar.binek;
    golgeK(0, o.x, o.y, o.z, 0.44);
    if (y && y.hal !== 'yumurta' && !o.kucakta) golgeK(1, y.x, y.y, y.z, B3 ? 0.6 : 0.40); else G3[1].w = 0;
    /* bineğin lekesi bineğin altında (Feza daha binmeden onun altına yerleşiyordu); Feza havadayken/sırttayken kendi lekesi yok */
    if (b && (b.ad === 'ucboynuz' || IKI && b.ad === 'anne')) { golgeK(1, b.x, DV.yol.yukseklik(b.x, b.z), b.z, b.ad === 'anne' ? 2.6 : 1.7); if (o.y - DV.yol.yukseklik(o.x, o.z) > 0.9) G3[0].w = 0; }
    if (IKI && DV.yol) { if (o.y - DV.yol.yukseklik(o.x, o.z) > (b && b.ad === 'baba' ? 0.9 : 3.5)) G3[0].w = 0; /* baba kendi gölgesini çizer: Feza sırttayken yerde lekesi yok */ if (!t || t.hal === 'yok' || t.y - DV.yol.yukseklik(t.x, t.z) > 1.5) G3[2].w = 0; else golgeK(2, t.x, t.y, t.z, B3 ? 2.6 : 1.8); } else
    if (t && t.hal !== 'yok' && t.hal !== 'siluet') golgeK(2, t.x, t.y, t.z, 2.3); else G3[2].w = 0;
    if (gizliMi()) G3[2].w = 0;
    /* leke gölgeler birden açılmaz: gücü yarım saniyede büyür, sönerken son yerinde küçülür */
    var kt = DV.durum.t, kd = kis(kt - lekeT, 0, 0.1), kk = d.kamera && d.kamera.kesim; lekeT = kt;
    for (var j = 0; j < 3; j++) {
      var q = G3[j], v = q.w > 0; if (v) { var lr = kk || lekeG[j] < 0.02 ? q.w : lekeY[j].w + (q.w - lekeY[j].w) * (1 - Math.exp(-7 * kd)); lekeY[j].copy(q); lekeY[j].w = lr; } else { if (j === 0 && !kk) lekeG[0] = Math.max(0, lekeG[0] - kd * 5); /* sıçrayınca lekesi yerde kalmaz */ if (j === 1 && o.kucakta && y && !kk) { lekeY[1].x = y.x; lekeY[1].z = y.z; lekeG[1] = Math.max(0, lekeG[1] - kd * 5); } /* kucağa alınırken gölgesi yerde sahipsiz kalmaz: onunla gelir, hemen söner */ q.copy(lekeY[j]); }
      lekeG[j] = kk ? (v ? 1 : 0) : kis(lekeG[j] + (v ? kd : -kd) * 2, 0, 1); q.w = lekeG[j] > 0.01 ? lekeY[j].w * lekeG[j] : 0;
    }
    var M = DV.meyve, x0 = 2, y0 = 2, x1 = -2, y1 = -2;
    if (M) for (var k = 0; k < 2; k++) {
      var l = k ? M.taslar : M.meyveler; if (!l) continue;
      for (var i = 0; i < l.length; i++) {
        var f = l[i]; if (f.alindi || f.x === undefined || Math.abs(f.x - o.x) > 30 || Math.abs(f.z - o.z) > 45) continue;
        mv.set(f.x, f.y, f.z).applyMatrix4(kamera.matrixWorldInverse); if (mv.z > -0.8) continue;
        var ry = (k ? 1.3 : 0.9) / -mv.z * kamera.projectionMatrix.elements[5] * 0.5 + 0.015, rx = ry / kamera.aspect;
        mv.applyMatrix4(kamera.projectionMatrix);
        var u0 = mv.x * 0.5 + 0.5, v0 = mv.y * 0.5 + 0.5; if (u0 < -0.1 || u0 > 1.1 || v0 < -0.1 || v0 > 1.1) continue;
        if (u0 - rx < x0) x0 = u0 - rx; if (u0 + rx > x1) x1 = u0 + rx; if (v0 - ry < y0) y0 = v0 - ry; if (v0 + ry > y1) y1 = v0 + ry;
      }
    }
    mSon.uniforms.uM.value.set(x0, y0, x1, y1);
  }

  /* ---------- 7. Dışarıya açılan ---------- */
  var kayip = false;
  G = DV.goruntu = {
    u: u, kalite: K, ruh: RUH, cekim: CEKIM, ruhM: null, magara: null, mag: MAG, gokYaw: 0, gokA: 1, gokK: 1, gokEl: 0,   // 2. bölüm: güneş ve ay gökkuşağıyla aynı düzende durur (gokkusagi.js yazar; derece)
    deger: V, yer: YER, son: null, golgeler: function () { return gunes2 ? [gunes, gunes2] : [gunes]; }, golgeGLSL: GOLGE_GLSL,
    hazirla: function (m, o) { m.userData.dv = Object.assign(m.userData.dv || {}, o || {}); m.needsUpdate = true; return m; },
    odak: function (x, y, z, r) { odakV.set(x, y, z); odakR = r || 0; odakVar = true; },
    /* 2. bölüm: i 0|1, dünya konumu, renk (doğrusal 0..1), yarıçap m, güç 0..1.5; güç 0/boş = bırak (yanan mantarlar kendiliğinden yönetilir) */
    sahteIsik: function (i, x, y, z, r, g, b, yaricap, guc) { if (B2) elL[i] = guc ? [x, y, z, r, g, b, yaricap || 8, guc] : null; },
    ruhYenile: function () { duz(); gAZ = null; rM = -999; },
    olcekle: olcekle, murekkep: function (v) { mSon.uniforms.uA2.value = v; }, kum: function (v) { if (mSon && mSon.uniforms.uKum) mSon.uniforms.uKum.value = v; },   // kum: 4-5'te toz perdesi 0..1
    isit: async function () {
      var gizli = [], dokular = new Set(), d = DV.durum;
      /* iskeletli olanlar kahramandır (Feza, yavru, T. rex): hafif kenar ışığı ve daha az sis, arka plandan hep ayrılsınlar */
      sahne.traverse(function (o) { if (o.isSkinnedMesh) [].concat(o.material).forEach(function (m) { var v = m.userData.dv || {}; if (v.kenar === undefined) G.hazirla(m, { kenar: 1, sis: v.sis === undefined ? (/trex/i.test(m.name) ? 0.18 : 0.4) : v.sis }); }); });
      sahne.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { if (/g[oö]z/i.test(m.name) && !(m.userData.dv && m.userData.dv.islak !== undefined)) G.hazirla(m, { islak: 0.8 }); }); });
      sahne.traverse(function (o) { if (!o.visible) { gizli.push(o); o.visible = true; } var ms = o.material ? [].concat(o.material) : []; ms.forEach(function (m) { for (var k in m) if (m[k] && m[k].isTexture) dokular.add(m[k]); }); });
      isigiKur(d.oyuncu.m, 0); golgeYerles(); sahne.updateMatrixWorld();
      try { cizici.setRenderTarget(hedef); await Promise.race([cizici.compileAsync(sahne, kamera), new Promise(function (r) { setTimeout(r, 8000); })]); } catch (e) { DV.hatalar.push('isit: ' + e); }
      dokular.forEach(function (t) { if (t.image) cizici.initTexture(t); });
      var kes = []; sahne.traverse(function (o) { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isSprite)) { kes.push(o); o.frustumCulled = false; } });
      cizici.setRenderTarget(hedef); cizici.render(sahne, kamera); // hepsi bir kez: köşe verisi, doku, gölge dahil ekran kartına gider
      if (DV.pencere && DV.pencere.isit) DV.dene('pencere:isit', function () { DV.pencere.isit(cizici); }); // köşe penceresinin gölgelendiricileri de şimdi derlensin (herkes görünürken)
      if (isinA && P[1]) { mIsin.uniforms.tG.value = P[DV.pc ? 0 : 1].a.texture; gec(mIsin, isinA); mIsin.uniforms.tG.value = isinA.texture; gec(mIsin, isinB); cizici.setRenderTarget(hedef); } // güneş ışınları: ilk kez güneşe bakınca derlenip takılmasın
      kes.forEach(function (o) { o.frustumCulled = true; }); gizli.forEach(function (o) { o.visible = false; });
      var eski = kamera.matrixWorld.clone(), p = kamera.position.clone(), q = kamera.quaternion.clone(), v = new THREE.Vector3();
      for (var m = 4, mS = IKI ? 990 : 790; m < mS; m += 60) { isigiKur(m, 0); DV.yol.dunya(m, 0, kamera.position); kamera.position.y += 3; DV.yol.dunya(m + 15, 0, v); kamera.lookAt(v); kamera.updateMatrixWorld(); G.odak(kamera.position.x, kamera.position.y, kamera.position.z); golgeYerles(); cizici.render(sahne, kamera); if (m % 240 === 4) await new Promise(function (r) { setTimeout(r, 0); }); }
      kamera.position.copy(p); kamera.quaternion.copy(q); kamera.matrixWorld.copy(eski); rM = -999; cizici.setRenderTarget(null); sonZ = 0;
    }
  };

  DV.modul('goruntu', { durmaz: true,
    kur: function () {
      tuval = document.getElementById('tuval');
      cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      cizici.toneMapping = THREE.CustomToneMapping; cizici.toneMappingExposure = 1; cizici.shadowMap.enabled = true; cizici.shadowMap.type = THREE.PCFShadowMap; cizici.info.autoReset = false; cizici.autoClear = true;
      sahne = new THREE.Scene(); sahne.fog = new THREE.Fog(0xcfe3e6, 1, 1000); kamera = new THREE.PerspectiveCamera(50, 1, 0.12, B3 ? 1400 : 700); kamera.position.set(0, 44, 10);
      gunes = new THREE.DirectionalLight(0xffffff, 1); golgeKur(gunes, YAKIN_R, DV.pc ? 4096 : 2048, DV.pc ? 98 : 62);
      if (DV.pc) { gunes2 = new THREE.DirectionalLight(0x000000, 1); gunes2.name = 'gunes_uzak'; golgeKur(gunes2, UZAK_R, 4096, 270); } DV.ctx = { sahne: sahne, kamera: kamera, cizici: cizici, tuval: tuval, gunes: gunes };
      if (/^[\d.]+$/.test(DV.ayar.kalite || '')) { K.olcek = K.istenen = +DV.ayar.kalite; K.enCok = Math.max(1.5, K.olcek); K.enAz = Math.min(1, K.olcek); K.sabit = true; elle = true; }
      if (DV.pc) { var gl = cizici.getContext(), en = function (b) { var v = gl.getInternalformatParameter(gl.RENDERBUFFER, b, gl.SAMPLES); return v && v.length ? v[0] : 4; }; K.ornek = Math.min(8, en(gl.RGB10_A2), en(gl.DEPTH_COMPONENT24)); }
      gecisleriKur(); gurultu = gurultuUret(); u.uDVDoku.value = gurultu.texture; gokKur(); huzmeKur(); boyut(); isigiKur(0, 0); gokN.material.uniforms.tBulut.value = bulutCiz();
      addEventListener('resize', boyut); DV.on('tercih', tercihUygula); if (DV.tercih) { if (DV.tercih.al('goruntu') !== 'oto') tercihGoruntu(DV.tercih.al('goruntu')); tercihParlak(DV.tercih.al('parlaklik')); }
      if (B2) { DV.on('isikMantar', mantarYandi); DV.on('sifirla', mantarSil); DV.on('yeniden', mantarSil); DV.on('isinla', mantarSil); } addEventListener('orientationchange', function () { setTimeout(boyut, 250); });
      tuval.addEventListener('webglcontextlost', function (e) { e.preventDefault(); kayip = true; cit = null; });
      tuval.addEventListener('webglcontextrestored', function () { kayip = false; setTimeout(function () { gurultu = gurultuUret(); u.uDVDoku.value = gurultu.texture; kW = 0; boyut(); }, 0); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { sonZ = 0; kac = topla = agir = 0; gn = 0; if (gen !== innerWidth || yuk !== innerHeight) boyut(); } });
    },
    guncelle: function (dt) { isigiKur(DV.durum.oyuncu.m, dt); },
    ciz: function () {
      if (kayip) return;
      if (!DV.pc && !DV.durum.t) { cizici.info.reset(); return; } // iPad: ilk adımdan önce ısıtma için bütün bölüm açık durur (530-795 bin üçgen); o kare çizilmez
      var simdi = performance.now();
      if (!DV.elle) { // 120 Hz ekranda iki karede bir çiz: ısınmasın, düzgün 60
        var g = simdi - (G.son || 0); G.son = simdi; hzT.push(g); if (hzT.length >= 60) { hzT.sort(function (a, b) { return a - b; }); hz120 = hzT[30] < 10.5; hzT.length = 0; }
        if (!DV.pc && hz120 && (tek = !tek)) return; kaliteOlc(simdi);
      }
      cizici.info.reset(); kamera.updateMatrixWorld();
      /* Işık, gök ve uzak manzara kameradan ÖNCE güncellenir: kesmenin ilk karesinde eski yerlerinde kalmasınlar diye çizimden hemen önce bir daha oturtulur */
      var kesti = DV.moduller.gokkusagi && DV.moduller.gokkusagi.kesmeBak && DV.moduller.gokkusagi.kesmeBak(DV.ctx), ad = DV.kamera && DV.kamera.ad;
      if (DV.hazir && (kesti || ad !== sonAd && DV.durum.kamera && DV.durum.kamera.kesim)) isigiKur(DV.durum.oyuncu.m, 1e-6); sonAd = ad;
      if (DV.moduller.atmosfer && DV.moduller.atmosfer.kameraya) DV.moduller.atmosfer.kameraya(DV.ctx);
      if (DV.yanardag && DV.yanardag.grup) { var dg = DV.yanardag.grup; mSon.uniforms.uDag.value.set(dg.position.x, dg.position.y, dg.position.z, dg.visible ? dg.scale.x : 0); }
      golgeYerles();
      cizici.setRenderTarget(hedef); cizici.render(sahne, kamera);
      var i; mAyir.uniforms.tG.value = hedef.texture; gec(mAyir, P[0].a);
      for (i = 1; i < KAT; i++) { mIn.uniforms.tG.value = P[i - 1].a.texture; mIn.uniforms.uT.value.set(1 / P[i - 1].a.width, 1 / P[i - 1].a.height); gec(mIn, P[i].a); }
      for (i = KAT - 2; i >= 1; i--) { var ust = i === KAT - 2 ? P[KAT - 1].a : P[i + 1].c; mCik.uniforms.tG.value = ust.texture; mCik.uniforms.tB.value = P[i].a.texture; mCik.uniforms.uT.value.set(1 / ust.width, 1 / ust.height); gec(mCik, P[i].c); }
      /* güneş kadrajdayken ağaçların arasından yayılan ışınlar */
      gS.copy(gGok).multiplyScalar(100).add(kamera.position).applyMatrix4(kamera.matrixWorldInverse); var isin = 0;
      if (gS.z < 0) { var z0 = -gS.z / 100; gS.applyMatrix4(kamera.projectionMatrix); isin = DV.yum(0.35, 0.75, z0) * (1 - DV.yum(1.0, 1.8, Math.max(Math.abs(gS.x), Math.abs(gS.y)))); }
      if (IKI) isin *= (1 - V[YER.gece]) * (1 - 0.6 * V[YER.altin]); if (akici) isin = 0;
      if (isin > 0.01) {
        var U = mIsin.uniforms; U.uS.value.set(gS.x * 0.5 + 0.5, gS.y * 0.5 + 0.5, 0.72, 0); U.tG.value = P[DV.pc ? 0 : 1].a.texture; gec(mIsin, isinA); U.uS.value.z = 0.09; U.tG.value = isinA.texture; gec(mIsin, isinB); mSon.uniforms.tI.value = isinB.texture;
      } else mSon.uniforms.tI.value = beyaz;
      mSon.uniforms.uA.value.w = isin > 0.01 ? isin * K.isin : 0;
      mSon.uniforms.tG.value = hedef.texture; mSon.uniforms.tD.value = hedef.depthTexture; mSon.uniforms.tP.value = P[1].c.texture;
      mSon.uniforms.uK.value.z = kamera.near; mSon.uniforms.uK.value.w = kamera.far; mSon.uniforms.uTers.value.copy(kamera.projectionMatrixInverse);
      sonHazirla();
      gecisK.matrixWorld.copy(kamera.matrixWorld); gecisK.matrixWorldInverse.copy(kamera.matrixWorldInverse); gec(mSon, null); // son geçişte cameraPosition ve viewMatrix oyun kamerasınınki
      /* köşe penceresi (T. rex'in yüzü) en üste */
      if (DV.pencere && DV.pencere.ciz) {
        try { DV.pencere.ciz(cizici); } catch (e) { if (!G.pencereHata) { G.pencereHata = 1; DV.hatalar.push('pencere: ' + e); } }
        cizici.setRenderTarget(null); cizici.setScissorTest(false); cizici.setViewport(0, 0, gen, yuk); cizici.autoClear = true;
      }
      if (!DV.elle && !K.sabit) citKoy(simdi);
    }
  });
  /* listede olmayan modül en sona kalır: herkes kurulduktan sonra ısıt */
  DV.modul('isitma', { kur: function () { return G.isit(); } });
})();
