/* Çizgi roman penceresi: arkadaki T. rex'in canlı yüzü. Sahibi: kamera ajanı (SPEC2 §3).
   goruntu.ciz en sonda DV.pencere.ciz(cizici) çağırır. T. rex ana görüntüde değilse sol altta yuvarlak, mürekkep çerçeveli pencere açılır.
   Yalnız T. rex (katman 2) küçük bir hedefe çizilir (iPad'de 30 Hz), sonra tek dörtgenle ekrana basılır. */
(function () {
  'use strict';
  var B2 = DV.bolum === 2, B3 = DV.bolum === 3; // 3. bölümde baba Stegosaurus: baş + boyundaki ilk plakalar
  var D = DV.durum, kar = DV.kar, yum = DV.yum, kis = DV.kis, KATMAN = 2;
  var hedef, kam, sahne2, kam2, mat, hazirlanan = null, ac = 0, hiz = 0, tSon = 0, tYuz = -9, r = 0, bas, burun, sol, sag, eR, eF, eU, yon, nk, nb = 0, ilk = true, boy = new THREE.Vector2();
  var anaV = new THREE.Vector3(), goruldu = false, kayipT = 0;
  /* T. rex'in başı ana kamerada kadrajda ve yeterince büyük mü (ekran boyunun %8'i; çıkış eşiği daha düşük: yanıp sönmesin) */
  function anaGorunur() {
    var K = DV.ctx && DV.ctx.kamera, b = D.trex.bas; if (!K || !b || (DV.kamera && DV.kamera.gizli)) return false; if (B2) return !!(DV.kamera && DV.kamera.trexKadrajda) && D.trex.mesafe < 32; // dev kanatlar zaten apaçık görünüyor
    var kenar = goruldu ? 1 : 0.9; anaV.copy(b).project(K); if (anaV.z > 1 || Math.abs(anaV.x) > kenar || Math.abs(anaV.y) > kenar) return false;
    var y0 = anaV.y; anaV.copy(b); anaV.y += 1.3; anaV.project(K); return (anaV.y - y0) / 2 > (goruldu ? 0.065 : 0.08);
  }
  var VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
  var FS = [
    'uniform sampler2D tR; uniform highp sampler2D tD; uniform float uT, uPx, uY; varying vec2 vU;',
    'float ic( vec2 u ){ return step( texture2D( tD, u ).x, 0.99999 ); }',
    'vec3 renkli( vec2 u ){ return linearToOutputTexel( vec4( toneMapping( texture2D( tR, u ).rgb ), 1.0 ) ).rgb; }',
    'void main(){',
    '  vec2 p = ( vU - 0.5 ) * 2.36; float u = length( p ), a = atan( p.y, p.x );',
    '  vec3 murekkep = vec3( 0.106, 0.078, 0.125 );',
    '  float kalin = 0.085 + 0.018 * sin( a * 3.0 + 1.3 ) + 0.01 * sin( a * 7.0 );',          // elle çizilmiş gibi değişken çerçeve
    '  float dis = 1.0 + kalin, px = uPx;',
    '  float golge = 1.0 - smoothstep( dis - px, dis + px, length( p - vec2( 0.05, -0.07 ) ) );',
    '  float kap = 1.0 - smoothstep( dis - px, dis + px, u );',
    '  if ( kap < 0.001 && golge < 0.001 ) discard;',
    /* zemin: sıcak ışınlar + hız çizgileri */
    '  float isin = smoothstep( -0.15, 0.15, sin( a * 12.0 + uT * 0.7 ) );',
    '  vec3 c = mix( vec3( 0.345, 0.780, 0.918 ), vec3( 0.56, 0.87, 0.95 ), isin );',
    '  c = mix( vec3( 1.0, 0.91, 0.69 ), c, smoothstep( 0.15, 0.95, u ) );',
    '  float k = floor( a * 19.0 ), h = fract( sin( k * 91.7 + floor( uT * 8.0 ) * 13.1 ) * 437.5 );',
    '  float ciz = step( 0.62, h ) * ( 1.0 - smoothstep( 0.08, 0.3, abs( fract( a * 19.0 ) - 0.5 ) / max( u - 0.55, 0.05 ) * 0.45 ) ) * smoothstep( 0.6 + h * 0.2, 1.0, u );',
    '  c = mix( c, vec3( 1.0 ), ciz * 0.9 );',
    /* yüz ve çevresine kalın mürekkep */
    '  vec2 t = ( p / 1.0 ) * 0.5 + 0.5; float e = 0.011;',
    '  float m = ( ic( t ) + ic( t + vec2( e * 0.3, 0.0 ) ) + ic( t - vec2( 0.0, e * 0.3 ) ) ) / 3.0;',
    '  float cev = max( max( ic( t + vec2( e, 0.0 ) ), ic( t - vec2( e, 0.0 ) ) ), max( ic( t + vec2( 0.0, e ) ), ic( t - vec2( 0.0, e ) ) ) );',
    '  cev = max( cev, max( max( ic( t + vec2( e, e ) * 0.7 ), ic( t - vec2( e, e ) * 0.7 ) ), max( ic( t + vec2( e, -e ) * 0.7 ), ic( t + vec2( -e, e ) * 0.7 ) ) ) );',
    '  c = mix( c, murekkep, cev * ( 1.0 - m ) );',
    '  vec3 yuz = renkli( t ); yuz = mix( yuz, yuz * yuz * ( 3.0 - 2.0 * yuz ), 0.35 ) * 1.06;',
    '  c = mix( c, yuz, m );',
    /* çerçeve: mürekkep + içte sarı şerit */
    '  vec3 cer = mix( vec3( 1.0, 0.878, 0.29 ), vec3( 1.0, 0.54, 0.16 ), uY * ( 0.65 + 0.35 * sin( uT * 4.2 ) ) );',
    '  c = mix( c, cer, smoothstep( 0.93 - px - uY * 0.05, 0.93 + px - uY * 0.05, u ) );',
    '  c = mix( c, murekkep, smoothstep( 0.985 - px, 0.985 + px, u ) );',
    '  c = mix( c, murekkep, ( 1.0 - smoothstep( 0.012, 0.012 + px, abs( u - 0.925 ) ) ) );',
    '  gl_FragColor = vec4( mix( murekkep, c, kap ), max( kap, golge * 0.45 ) );',
    '}'].join('\n');

  function kur() {
    var n = DV.pc ? 640 : 384;
    hedef = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false });
    hedef.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType);
    hedef.depthTexture.minFilter = hedef.depthTexture.magFilter = THREE.NearestFilter;
    kam = new THREE.PerspectiveCamera(24, 1, 0.5, 40); kam.layers.set(KATMAN);
    mat = new THREE.ShaderMaterial({ vertexShader: 'uniform vec4 uYer; varying vec2 vU; void main(){ vU = uv; gl_Position = vec4( position.xy * uYer.zw + uYer.xy, 0.0, 1.0 ); }', fragmentShader: FS, uniforms: { tR: { value: hedef.texture }, tD: { value: hedef.depthTexture }, uT: { value: 0 }, uPx: { value: 0.01 }, uY: { value: 0 }, uYer: { value: new THREE.Vector4(0, 0, 1, 1) } },
      transparent: true, depthTest: false, depthWrite: false, fog: false });
    var q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; sahne2 = new THREE.Scene(); sahne2.add(q); kam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    bas = new THREE.Vector3(); burun = new THREE.Vector3(); yon = new THREE.Vector3(0, 0, 1); nk = new THREE.Vector3(); sol = new THREE.Vector3(); sag = new THREE.Vector3(); eR = new THREE.Vector3(); eF = new THREE.Vector3(); eU = new THREE.Vector3();
  }
  function katmanla(g) {
    if (hazirlanan === g) return; hazirlanan = g;
    g.traverse(function (o) { if (o.isMesh) o.layers.enable(KATMAN); });
    DV.ctx.sahne.traverse(function (o) { if (o.isLight) o.layers.enable(KATMAN); });
  }
  /* karpuz dilimi: T. rex yerken ağzında, pencerede apaçık görünsün; ısırdıkça küçülür */
  var dilim = null, yeT = 0, yeSon = -9, yeB = 0, yeOnce = false, dar = 200;
  /* küçük parçalar tek ağa birleşir: pencerede tek çizim */
  function birlestir(g) {
    var P = [], C = [];
    g.children.forEach(function (m) { m.updateMatrix(); var q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrix); var a = q.attributes.position, c = m.material.color;
      for (var i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); C.push(c.r, c.g, c.b); } });
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    var tek = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); tek.frustumCulled = false; g.clear(); g.add(tek);
  }
  function dilimKur() {
    var g = dilim = new THREE.Group();
    /* kocaman etli kemik: mürekkep çizgili, iki ucu topuzlu, ortasında pişmiş et */
    function disk(x, y, r, renk, z, ex, ey) { var m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: renk })); m.position.set(x, y, z); m.scale.set(ex || 1, ey || 1, 1); g.add(m); }
    if (B3) { /* bir demet yaprak: mürekkep çizgili, sapları birleşik */
      [[0x1b1420, 0.055, 0], [0, 0, 0.02]].forEach(function (q, n) { [[-1.05, 0x3fa24a], [-0.55, 0x7fd04b], [0, 0x4fb84f], [0.55, 0x9be05a], [1.05, 0x3fa24a]].forEach(function (y, i) { var a = y[0], m = new THREE.Mesh(new THREE.CircleGeometry(0.26 + q[1], 20), new THREE.MeshBasicMaterial({ color: n ? y[1] : q[0] })); m.position.set(Math.sin(a) * 0.62, Math.cos(a) * 0.62 - 0.1, q[2] + (i % 2) * 0.006 + n * 0.02); m.rotation.z = -a; m.scale.set(0.8, 1.75, 1); g.add(m); }); });
      disk(0, -0.32, 0.27, 0x1b1420, 0.06, 1, 1); disk(0, -0.32, 0.21, 0xffb53c, 0.07, 1, 1); }
    else if (B2) { [[0x1b1420, 0.07, 0], [0xffb53c, 0, 0.02]].forEach(function (q) { disk(-0.82, 0.24, 0.24 + q[1], q[0], q[2], 1.2, 0.75); disk(-0.82, -0.22, 0.24 + q[1], q[0], q[2], 1.2, 0.75); }); disk(0, 0, 0.47, 0x1b1420, 0.03, 1.55, 1); disk(0, 0, 0.4, 0x35c3d2, 0.04, 1.6, 1); disk(0.02, -0.13, 0.27, 0xf4fdff, 0.05, 1.9, 0.9); disk(0.36, 0.08, 0.13, 0xffffff, 0.06); disk(0.39, 0.08, 0.075, 0x1b1420, 0.07); }
    else {
    [[0x1b1420, 0.07, 0], [0xfff3dc, 0, 0.02]].forEach(function (q) { [-1, 1].forEach(function (u) { disk(u * 0.86, 0.17, 0.22 + q[1], q[0], q[2]); disk(u * 0.86, -0.17, 0.22 + q[1], q[0], q[2]); }); disk(0, 0, 0.17 + q[1], q[0], q[2] + 0.005, 5, 1); });
    disk(0, 0, 0.47, 0x1b1420, 0.03, 1.25, 1); disk(0, 0, 0.41, 0xc96a2e, 0.04, 1.25, 1); disk(-0.12, 0.13, 0.17, 0xe89a55, 0.05, 1.5, 0.7); }
    birlestir(g); g.traverse(function (o) { o.layers.set(KATMAN); }); DV.ctx.sahne.add(g); g.visible = false;
  }
  var canta = null;
  function cantaKur() {
    var g = canta = new THREE.Group();
    /* düz, mürekkep çizgili sırt çantası: askı, gövde, kapak, ön cep, toka */
    function kare(w, h, ust, alt, renk, y, z) { var k = new THREE.Shape(), a = w / 2, b = h / 2; k.moveTo(-a + alt, -b); k.lineTo(a - alt, -b); k.quadraticCurveTo(a, -b, a, -b + alt); k.lineTo(a, b - ust); k.quadraticCurveTo(a, b, a - ust, b); k.lineTo(-a + ust, b); k.quadraticCurveTo(-a, b, -a, b - ust); k.lineTo(-a, -b + alt); k.quadraticCurveTo(-a, -b, -a + alt, -b);
      var m = new THREE.Mesh(new THREE.ShapeGeometry(k, 8), new THREE.MeshBasicMaterial({ color: renk, side: THREE.DoubleSide })); m.position.set(0, y, z); g.add(m); }
    function halka(x, y, r, boru, z) { var m = new THREE.Mesh(new THREE.TorusGeometry(r, boru, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: 0x1b1420 })); m.position.set(x, y, z); g.add(m); }
    halka(0, 0.5, 0.24, 0.08, 0);
    kare(1.24, 1.2, 0.56, 0.24, 0x1b1420, 0, 0); kare(1.06, 1.02, 0.48, 0.16, 0xff8a1f, 0, 0.01);
    kare(1.06, 0.5, 0.48, 0.06, 0x1b1420, 0.26, 0.02); kare(0.98, 0.42, 0.44, 0.05, 0xe8420c, 0.29, 0.03);
    kare(0.74, 0.42, 0.08, 0.16, 0x1b1420, -0.23, 0.04); kare(0.62, 0.3, 0.05, 0.12, 0xffc04a, -0.23, 0.05);
    kare(0.2, 0.24, 0.05, 0.05, 0x1b1420, 0.07, 0.06); kare(0.11, 0.15, 0.03, 0.03, 0xffffff, 0.07, 0.07);
    birlestir(g); g.traverse(function (o) { o.layers.set(KATMAN); }); DV.ctx.sahne.add(g); g.visible = false;
  }
  function yuzCiz(cz, dt) {
    var T = DV.trex, K = DV.kamera, S = DV.ctx.sahne;
    /* kamera HER duruşta yüze bakar: gözlerin ekseni + burun başın yönünü verir; önünden hafif yandan, baş eğikken alçaktan */
    T.burun(burun);
    var gL = T.kemik && T.kemik('goz_L'), gR = T.kemik && T.kemik('goz_R');
    if (gL && gR) { gL.getWorldPosition(sol); gR.getWorldPosition(sag); } else { T.bas(sol); sag.copy(sol); sag.x -= Math.cos(D.trex.yon) * 0.5; sag.z += Math.sin(D.trex.yon) * 0.5; }
    bas.addVectors(sol, sag).multiplyScalar(0.5); // gözlerin ortası
    eR.subVectors(sag, sol).normalize(); eF.subVectors(burun, bas); eF.addScaledVector(eR, -eF.dot(eR)).normalize(); eU.crossVectors(eR, eF); if (eU.y < 0) eU.negate();
    var a = (B2 ? 0.72 : 0.42) + Math.sin(D.t * 0.7) * 0.08;
    eF.multiplyScalar(0.84).addScaledVector(eU, 0.54).normalize().multiplyScalar(Math.cos(a)).addScaledVector(eR, -Math.sin(a));
    eF.y += 0.08; var yatay = Math.hypot(eF.x, eF.z) || 1e-3, egim = kis(Math.atan2(eF.y, yatay), -0.32, 0.36);
    eF.set(eF.x / yatay * Math.cos(egim), Math.sin(egim), eF.z / yatay * Math.cos(egim));
    if (ilk) yon.copy(eF); else yon.lerp(eF, 1 - Math.exp(-7 * dt)).normalize(); // açı yumuşak döner
    var ex = yon.x, ez = yon.z;
    nk.lerpVectors(bas, burun, 0.42);
    if (B3) { nk.y += 0.18; } kam.position.copy(nk).addScaledVector(yon, B3 ? 7.4 : 8.6); kam.lookAt(nk); kam.updateMatrixWorld();
    var gz = K && K.gizli, golge = cz.shadowMap.autoUpdate, sb = S.background;
    var yiyor = D.trex.hal === 'ye'; yeT = yiyor ? yeT + dt : 0;
    if (yiyor) { if (!dilim) dilimKur(); var zip = 1 - yum(0.15, 0.6, yeT), salla = Math.sin(D.t * 11) * yum(0.7, 1.1, yeT) * (1 - yum(2.4, 2.8, yeT)); // havadan kapar, ağzında sallar, keyifle kemirir
      dilim.position.set(burun.x + ex * 0.5 - ez * salla * 0.12, burun.y - 0.2 + zip * 1.3, burun.z + ez * 0.5 + ex * salla * 0.12); dilim.scale.setScalar(0.95); dilim.lookAt(kam.position); dilim.rotateZ(zip * 5 + salla * 0.35); dilim.visible = true;
      if (B3) { var ky = kam.matrixWorld.elements, in_ = -0.62 + zip * 1.1; dilim.scale.setScalar(0.52); dilim.position.set(burun.x + ex * 0.5 + ky[4] * in_ + ky[0] * salla * 0.1, burun.y + 0.1 + ky[5] * in_, burun.z + ez * 0.5 + ky[6] * in_ + ky[2] * salla * 0.1); } } // yaprak ağzın altında: göz ve ağız açık kalır
    if (gz) K.gizle(false);
    if (nb > 0.3 && !yiyor) { if (!canta) cantaKur(); var kok = Math.abs(Math.sin(D.t * 6)); var yk2 = Math.tan(kam.fov * Math.PI / 360) * 7, me = kam.matrixWorld.elements; // pencerenin alt ortasında, burnun hemen altında
      canta.position.set(kam.position.x - me[8] * 7 - me[4] * yk2 * (0.6 - kok * 0.07) + me[0] * yk2 * -0.2, kam.position.y - me[9] * 7 - me[5] * yk2 * (0.6 - kok * 0.07) + me[1] * yk2 * -0.2, kam.position.z - me[10] * 7 - me[6] * yk2 * (0.6 - kok * 0.07) + me[2] * yk2 * -0.2); canta.scale.setScalar(Math.min(1, nb) * yk2 * 0.38); canta.lookAt(kam.position); canta.rotateZ(Math.sin(D.t * 3) * 0.12); canta.visible = true; }
    cz.shadowMap.autoUpdate = false; S.background = null;
    cz.setRenderTarget(hedef); cz.clear(); cz.render(S, kam);
    cz.shadowMap.autoUpdate = golge; S.background = sb; if (dilim) dilim.visible = false; if (canta) canta.visible = false;
    if (gz) K.gizle(true);
    ilk = false;
  }

  /* yuvadaki son kareye geçiş: önceki çekimin son görüntüsü 0,6 sn'de yeni karenin üstünde erir (kamera hiçbir şeyin içinden geçmez) */
  var EM = null, ES = null, EK = null, ED = null, eA = 0, eT = 0, eB = new THREE.Vector2();
  function eritKur() {
    EM = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'uniform sampler2D tE; uniform float uA; varying vec2 vU; void main(){ gl_FragColor = vec4( texture2D( tE, vU ).rgb, uA ); }', uniforms: { tE: { value: null }, uA: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
    var q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), EM); q.frustumCulled = false; ES = new THREE.Scene(); ES.add(q); EK = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  function eritSil() { if (ED) { ED.dispose(); ED = null; EM.uniforms.tE.value = null; } eA = 0; DV.kamera.erit = 0; }
  function erit(cz) {
    var K = DV.kamera; if (B2 || B3 || !K || !EM) return; var kucak = K.ad === 'yuva_kucak';
    if (!kucak && !ED) { K.erit = 0; return; } if (!kucak && K.ad !== 'yuva_son') { eritSil(); return; }
    cz.setRenderTarget(null);
    if (kucak) { eA = 0; K.erit = 0; eB.set(cz.domElement.width, cz.domElement.height); if (ED && (ED.image.width !== eB.x || ED.image.height !== eB.y)) { ED.dispose(); ED = null; } if (!ED) ED = new THREE.FramebufferTexture(eB.x, eB.y); cz.copyFramebufferToTexture(ED); return; }
    if (K.erit) { K.erit = 0; eA = 1; eT = D.t; EM.uniforms.tE.value = ED; }
    var k = kis((D.t - eT) / 0.6, 0, 1); if (!eA || k >= 1 || D.t < eT) { eritSil(); return; }
    EM.uniforms.uA.value = 1 - k * k * (3 - 2 * k); var oto = cz.autoClear; cz.autoClear = false; cz.render(ES, EK); cz.autoClear = oto;
  }

  DV.pencere = {
    acik: false, yer: null,
    /* test: sol göz, sağ göz, ağız pencerede nerede (-1..1) */
    olc: function () { var v = new THREE.Vector3(); return [sol, sag, burun].map(function (p) { v.copy(p).project(kam); return [+v.x.toFixed(2), +v.y.toFixed(2)]; }); },
    /* yüklenirken bir kez: gölgelendiriciler ve hedef hazır olsun, ilk açılışta takılma olmasın */
    isit: function (cz) {
      var T = DV.trex, g = T && T.G && T.G.grup; if (!g || !T.bas) return; if (!hedef) kur();
      if (!dilim) dilimKur(); if (!canta) cantaKur(); dilim.visible = canta.visible = true;
      katmanla(g); ilk = true; yuzCiz(cz, 0); ilk = true; var oto = cz.autoClear; cz.autoClear = false; cz.setRenderTarget(null); cz.render(sahne2, kam2); if (!B2 && !B3) { if (!EM) eritKur(); cz.render(ES, EK); } cz.autoClear = oto;
    },
    ciz: function (cz) {
      erit(cz);
      var T = DV.trex, g = T && T.G && T.G.grup; if (!g || !T.bas) return;
      if (!hedef) kur();
      var dt = kis(D.t - tSon, 0, 0.1); tSon = D.t;
      if (!D.basladi || D.mod === 'son' || D.mod === 'baslik') { ac = 0; hiz = 0; ilk = true; goruldu = false; DV.pencere.acik = false; return; } // başlıkta ve bitişte pencere yok
      var h_ = D.trex.hal; /* yaprağı kaparken pencere hemen açılır, ısırık kaçmaz */
      if (B3 && h_ === 'ye' && yeOnce === false) { goruldu = false; kayipT = 0; } if (anaGorunur() && !(B3 && h_ === 'ye' && yeT < 2.6)) { goruldu = true; kayipT = 0; } else if (goruldu && (kayipT += dt) >= 0.6) goruldu = false; // kadrajdan çıkınca 0,6 sn sonra geri gelir
      var h = D.trex.hal, mes = D.trex.mesafe, ara = typeof D.trex.ara === 'number' ? D.trex.ara : mes - 5, yiyor = h === 'ye';
      var iste = D.basladi && D.kontrol && DV.kamera.ad !== 'anne_in' && !D.eslik /* baba dost olduktan sonra kovalama penceresi yok */ && D.mod !== 'son' && D.an !== 'kutuk' && (!B2 || D.mod === 'kovalamaca' && h !== 'kap' && h !== 'dal') && (!B3 || (D.mod === 'kovalamaca' || D.mod === 'kayma') && /^(kovala|ye|ara|kay)$/.test(h)) && g.visible && h !== 'yok' && h !== 'siluet' && h !== 'uzaklas' && h !== 'asagida' &&
        mes < 45 && mes > 0 && DV.kamera && !(DV.kamera.on > 0.12 && (B2 || DV.kamera.trexKadrajda) && !(B3 && yiyor && yeT < 2.6)) && !goruldu; // ana görüntüde açıkça görünürken portre gereksiz
      DV.pencere.acik = !!iste;
      /* 0,25 sn'de açılıp kapanır; ekranda ya hiç yoktur ya da çapı en az 110 px (5 yaş denetimi: nokta kadar kalmasın) */
      ac = kis(ac + (iste ? dt : -dt) / 0.25, 0, 1);
      if (ac <= 0) { ilk = true; return; }
      katmanla(g);
      var W = innerWidth, H = innerHeight, taban = Math.min(W, H); // goruntu tuvali kendisi boyutladığı için cz.getSize 0 verebiliyor
      var hr = taban * kar(0.132, 0.062, yum(3, 10, ara)) ; r = r && !ilk ? kar(r, hr, 1 - Math.exp(-3 * dt)) : hr; // ara 10+ ≈ 130 px, ara 3 ≈ 290 px çap (1024 yükseklikte)
      var yakin = yiyor ? 0 : yum(4.6, 3.2, ara); nb = kar(nb, yakin, 1 - Math.exp(-3 * dt)); mat.uniforms.uY.value = nb; var nabiz = 1 + 0.035 * nb * Math.sin(D.t * 4.2);
      if (ilk || DV.pc || D.t - tYuz >= 0.031 || D.t < tYuz) { tYuz = D.t; yuzCiz(cz, dt); }
      /* sol alt: meyve düğmesi sağda, yol çubuğu üstte */
      /* karpuz ağza girince pencere 1,8 katına büyür (en çok kısa kenarın %36'sı çap), 1,6 sn çiğnerken öyle kalır: "attım → durdu, yedi" */
      if (yiyor && !yeOnce) yeSon = D.t + 1.9; yeOnce = yiyor; if (D.t < yeSon - 3) yeSon = -9;
      yeB = kar(yeB, D.t < yeSon || yiyor && yeT < 3.4 ? 1 : 0, 1 - Math.exp(-7 * dt));
      var rb = kar(r, Math.max(r, Math.min(r * 1.8, taban * 0.18)), yeB);
      /* büyüyen pencere Feza'nın üstüne binmesin: kenarı ona varmadan durur */
      var fb = 1e4; anaV.set(D.oyuncu.x, D.oyuncu.y + 0.65, D.oyuncu.z).project(DV.ctx.kamera); if (anaV.z < 1 && (anaV.y + 1) / 2 * H < 80 + rb * 2.36) { var fx_ = (anaV.x + 1) / 2 * W; if (DV.tercih && DV.tercih.al('atYan') === 'sol') fx_ = W - fx_; fb = Math.max(55, (fx_ - 24 - H * 0.07) / 2.36); }
      dar = kar(dar, Math.min(fb, taban * 0.18), 1 - Math.exp(-9 * dt)); rb = Math.min(rb, dar);
      var R = Math.max(55, kar(55, rb, ac * ac * (3 - 2 * ac)) * nabiz), yari = R * 1.18, x = DV.tercih && DV.tercih.al('atYan') === 'sol' ? W - 24 - Math.max(rb, 55) * 1.18 : 24 + Math.max(rb, 55) * 1.18, y = 52 + Math.max(rb, 55) * 1.18 + Math.sin(D.t * 9) * r * 0.025;
      mat.uniforms.uT.value = D.t; mat.uniforms.uPx.value = 1.1 / Math.max(20, R * cz.getPixelRatio());
      var oto = cz.autoClear; cz.autoClear = false;
      cz.setRenderTarget(null); /* görüş alanı tam cihaz pikselinde; kesirli yer ve boy dörtgenin kendisinde: kenar titremez */
      var pr = cz.getPixelRatio(), vx = Math.floor((x - yari) * pr) - 1, vy = Math.floor((y - yari) * pr) - 1, ve = Math.ceil(yari * 2 * pr) + 3, ol_ = 2 * yari * pr / ve;
      mat.uniforms.uYer.value.set((x * pr - vx) / ve * 2 - 1, (y * pr - vy) / ve * 2 - 1, ol_, ol_); cz.setViewport(vx / pr, vy / pr, ve / pr, ve / pr); cz.render(sahne2, kam2);
      cz.setViewport(0, 0, W, H); cz.autoClear = oto; DV.pencere.yer = [x, H - y, R]; // test için: ekrandaki daire
    }
  };
  DV.modul('pencere', {});
})();
