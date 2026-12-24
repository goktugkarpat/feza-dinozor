/* Yavru T. rex ve yumurtası. Sahibi: yavru ajanı.
   Dışarıya: DV.yavru.nesne (THREE.Group, kökü), DV.yavru.basYeri(vec3) başın dünyadaki yeri. Durum: DV.durum.yavru {x,y,z,hal}.
   Yaydığı olaylar: yavruSes{tur}, yumurtaCatirti{guc,x,y,z}, sahneBitti{yumurta_catla|yuva_kavusma}. */
DV.yavru = (function () {
  function malzemeler(kok) {
    var h = DV.goruntu && DV.goruntu.hazirla ? DV.goruntu.hazirla : function (m) { return m; }, M = {}, u = { uCatlak: { value: 0 }, uIsik: { value: 0 }, uBak: { value: new THREE.Vector2() } };
    kok.traverse(function (o) { if (o.isMesh) M[o.material.name] = o.material; });
    var tek = THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0');
    var g = new THREE.MeshStandardMaterial({ name: 'yavru', map: M.yavru.map, normalMap: M.yavru.normalMap, normalScale: new THREE.Vector2(1, 1), roughness: 0.86, metalness: 0, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 });
    g.map.anisotropy = 4;
    g.onBeforeCompile = function (s) {
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', tek)
        .replace('#include <map_fragment>', '#include <map_fragment>\n vec2 yT = vMapUv * 512.0; float yL = max(0.0, 0.5 * log2(max(dot(dFdx(yT), dFdx(yT)), dot(dFdy(yT), dFdy(yT))))); diffuseColor.a *= 1.0 + yL * 0.35;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n { float yK = 1.0 - saturate(dot(normal, normalize(vViewPosition))); reflectedLight.indirectDiffuse *= vec3(1.26, 1.14, 0.98) * (1.0 + 1.2 * yK * yK * yK); }');
    };
    var e = new THREE.MeshStandardMaterial({ name: 'yavru_goz', map: M.yavru_goz.map, roughness: 0.7, metalness: 0, envMapIntensity: 0.25 });
    e.onBeforeCompile = function (s) { // canlı bakış + her açıdan görünen parıltı
      s.uniforms.uBak = u.uBak; s.vertexShader = 'varying float vYan;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vYan = sign(position.x);');
      s.fragmentShader = 'uniform vec2 uBak; varying float vYan;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 gT = texture2D(map, vMapUv + vec2(-uBak.x * vYan, uBak.y)); diffuseColor *= gT;')
        .replace('#include <opaque_fragment>', `vec3 gN = normalize(normal); float gP = smoothstep(0.962, 0.976, dot(gN, normalize(vec3(-0.26, 0.40, 0.88)))); // tek ıslak ışık noktası
          float gA = smoothstep(0.30, 1.0, dot(gN, normalize(vec3(0.20, -0.62, 0.76)))); // altta yumuşak ıslaklık
          outgoingLight = outgoingLight * 0.85 + diffuseColor.rgb * (0.16 + 0.5 * gA) + gP * vec3(1.0, 0.98, 0.94) * 1.5;
          #include <opaque_fragment>`);
    };
    var y = new THREE.MeshStandardMaterial({ name: 'yumurta', map: M.yumurta.map, roughness: 0.5, side: THREE.DoubleSide });
    y.onBeforeCompile = function (s) {
      s.uniforms.uCatlak = u.uCatlak; s.uniforms.uIsik = u.uIsik;
      s.fragmentShader = 'uniform float uCatlak, uIsik;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 yR = texture2D(map, vMapUv); float yKenar = step(vMapUv.x, -0.5), yIc = gl_FrontFacing ? 0.0 : 1.0;
          float yC = smoothstep(1.0 - uCatlak, 1.06 - uCatlak, 1.0 - yR.a) * step(0.03, 1.0 - yR.a) * step(0.001, uCatlak) * (1.0 - yKenar);
          vec3 yB = mix(yR.rgb, vec3(0.80, 0.70, 0.56), max(yKenar, yIc)); diffuseColor.rgb *= mix(yB, vec3(0.10, 0.05, 0.025), yC * (1.0 - yIc));`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.62, 0.22) * uIsik * (yC * 2.2 + yIc * 0.35);');
    };
    var o = new THREE.MeshStandardMaterial({ name: 'ot', vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    h(g, { deri: 0.35 }); h(e, { lekesiz: true }); h(y, {}); h(o, {});
    var yeni = { yavru: g, yavru_goz: e, yumurta: y, ot: o }; kok.traverse(function (q) { if (q.isMesh) { q.material = yeni[q.material.name]; q.castShadow = q.material !== e; q.receiveShadow = q.material !== e; } });
    return { u: u, m: yeni };
  }
  return { malzemeler: malzemeler };
})();
(function () {
  'use strict';
  var kis = DV.kis, kar = DV.kar, yum = DV.yum, yaklas = DV.yaklas, D = DV.durum, PI = Math.PI, sin = Math.sin, cos = Math.cos, rs = DV.rasgele(77);
  var grup, govde, yum_, ot, kabuk, parca = [], alt, ust, kirik = null, mz, mixer, KL = {}, K = {}, simdi = '', kapsul = null, ENG = null;
  var HK_ = [], HAM = null, YUM = null, KOK = null, KOKK = null; // sıçrama yutucular (dosyanın sonunda)
  var EKS_L, EKS_R, X, Yv, v1, v2, v3, bh, q1, q2, q3, qg, KAPAK = 1.88; // kapağın tam kapanma açısı
  var B = { faz: 'yumurta', t: 0, x: 0, y: 0, z: 0, yon: 0, hiz: 0, bx: 0, by: 0, bz: 0, bakVar: 0, yaw: 0, pit: 0, bakGuc: 1, kirp: 0, kirpT: 2, kis: 0, kisH: 0, duygu: 'sakin', duyguT: 0, tek: 0, hedefT: 0, hedefTur: 0, ses: 0, salT: 0, sal: 0, salG: 0, isaretT: 6, sar: 0, sarV: 0, oncY: 0, oncH: 0, egri: 0, adim: 0, sapka: 0, hx: 0, hz: 0, bildi: false, ipT: 0, ipx: 0, ipy: 0, ipz: 0 };

  function sesVer(tur, ara) { if (D.t < B.ses) return; B.ses = D.t + (ara || 1.2); DV.olay('yavruSes', { tur: tur }); }
  function gec(ad, sure, hiz) { // yumuşak klip geçişi
    var a = KL[ad]; if (!a) return; if (hiz !== undefined) a.setEffectiveTimeScale(hiz); if (simdi === ad) return;
    var e = KL[simdi]; simdi = ad; a.reset().setEffectiveWeight(1).play(); if (e && sure > 0) { a.fadeIn(sure); e.fadeOut(sure); } else for (var k in KL) if (k !== ad) KL[k].stop();
  }
  function bak(x, y, z) { B.bx = x; B.by = y; B.bz = z; B.bakVar = 1; }
  function bakFeza() { var o = D.oyuncu; bak(o.x, o.y + 0.98, o.z); }
  function trexBas(v) { var r = D.trex, b = r.bas; if (b && b.x !== undefined && (b.x || b.z)) return v.set(b.x, b.y, b.z); return v.set(r.x + sin(r.yon) * 4, r.y + 4.4, r.z + cos(r.yon) * 4); }
  function trexVar() { return D.trex.hal !== 'yok' && D.trex.mesafe < 60; }

  /* ---- yumurta ---- */
  function yumurtaKur(tam) {
    if (!yum_) return; yum_.visible = true; kabuk.visible = true; B.catlak = 0; B.isik = 0; B.sapka = 0; mz.u.uCatlak.value = 0; mz.u.uIsik.value = 0; yum_.rotation.set(0, B.yumYon, 0); yum_.position.set(ENG.x, ENG.y0, ENG.z);
    for (var i = 0; i < parca.length; i++) { var p = parca[i]; if (p.o.parent !== yum_) yum_.add(p.o); p.o.visible = false; p.o.scale.setScalar(1); p.o.position.copy(p.p0); p.o.quaternion.identity(); p.uc = 0; }
    if (kirik) kirik.visible = false;
    if (!tam) { kabuk.visible = false; parca.forEach(function (p, i) { p.o.visible = true; if (p.o === alt) return; var a = i * 1.9 + 0.4, r = p.o === ust ? 0.52 : 0.30 + 0.05 * (i % 3); p.o.position.set(sin(a) * r, p.o === ust ? 0.07 : 0.03, cos(a) * r); p.o.rotation.set(1.35, a, 0.2 * i); }); parcaBirlestir(); }
  }
  /* yere serilen kabuklar tek parça olur (8 çizim yerine 1) */
  function parcaBirlestir() {
    if (kirik) { yum_.remove(kirik); kirik.geometry.dispose(); kirik = null; } var geo = [];
    parca.forEach(function (p) { p.o.updateMatrix(); var g = p.o.geometry.clone(); g.applyMatrix4(p.o.matrix); geo.push(g); p.o.visible = false; });
    kirik = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(geo), mz.m.yumurta); geo.forEach(function (g) { g.dispose(); }); kirik.castShadow = kirik.receiveShadow = true; kirik.name = 'yumurta_kirik'; yum_.add(kirik);
  }
  function firlat(p, vx, vy, vz, w) { p.uc = 1; p.v.set(vx, vy, vz); p.w.set(w, w * 0.4, -w * 0.7); }
  function parcaGuncelle(dt) {
    for (var i = 0; i < parca.length; i++) {
      var p = parca[i]; if (p.uc !== 1) continue; var o = p.o; p.v.y -= 6.5 * dt; o.position.addScaledVector(p.v, dt); o.rotateOnAxis(X, p.w.x * dt); o.rotateOnAxis(Yv, p.w.y * dt);
      var dip = p.o === ust ? 0.055 : 0.03; v1.copy(o.position).applyQuaternion(yum_.quaternion); var yer = DV.yol.yukseklik(yum_.position.x + v1.x, yum_.position.z + v1.z) - yum_.position.y + dip;
      if (o.position.y < yer) { o.position.y = yer; if (Math.abs(p.v.y) < 0.5) { p.uc = 2; } p.v.y *= -0.32; p.v.x *= 0.55; p.v.z *= 0.55; p.w.multiplyScalar(0.4); }
    }
  }
  function patla() { // orta kabuklar saçılır, üst kapak yavrunun başında şapka gibi kalır
    kabuk.visible = false; alt.visible = true; ust.visible = true;
    for (var i = 0; i < parca.length; i++) { var p = parca[i]; p.o.visible = true; if (p.o === alt || p.o === ust) continue; var a = Math.atan2(p.p0.x, p.p0.z); firlat(p, sin(a) * (0.75 + rs() * 0.4), 1.0 + rs() * 0.7, cos(a) * (0.75 + rs() * 0.4), 5 + rs() * 5); }
    B.kirp = 0; B.kirpT = 1.35; B.kis = B.kisH = 1; B.sapka = 1; K.bas.add(ust); ust.position.set(0, 0.135, 0.0); ust.rotation.set(-0.16, 0, 0.14); ust.scale.setScalar(0.9); mz.u.uIsik.value = 0; govde.visible = true;
    DV.olay('yumurtaCatirti', { guc: 1, x: ENG.x, y: ENG.y + 0.3, z: ENG.z }); B.ses = 0; sesVer('civ', 0.8);
  }
  function sapkaDus() { if (B.sapka !== 1) return; B.sapka = 2; yum_.updateMatrixWorld(true); yum_.attach(ust); ust.scale.setScalar(0.95); firlat(parca[1], -0.9, 1.5, -0.55, 6); }

  /* ---- yerde yürüme ---- */
  function git(hx, hz, enHiz, dt, yakin) { // vardıysa true
    var dx = hx - B.x, dz = hz - B.z, u = Math.sqrt(dx * dx + dz * dz); if (u < (yakin || 0.03)) { B.hiz = yaklas(B.hiz, 0, 14, dt); return true; }
    B.hiz = yaklas(B.hiz, Math.min(enHiz, u * 5 + 0.15), 7, dt); var a = Math.atan2(dx, dz); B.yon += DV.aciFark(B.yon, a) * (1 - Math.exp(-11 * dt)); var ad = Math.min(u, B.hiz * dt); B.x += dx / u * ad; B.z += dz / u * ad;
    if (B.hiz > 0.62) gec('kos', 0.12, kis(B.hiz / 1.05, 0.8, 1.9)); else gec('yuru', 0.14, kis(B.hiz / 0.30, 0.5, 2.1)); return false;
  }
  function don(yon, k, dt) { B.yon += DV.aciFark(B.yon, yon) * (1 - Math.exp(-k * dt)); }
  function yere() { B.y = DV.yol.yukseklik(B.x, B.z); if (B.son && DV.dekor && DV.dekor.yuzey) { var y = DV.dekor.yuzey(B.x, B.z); if (typeof y === 'number') B.y = y; } }
  function koy() { grup.position.set(B.x, B.y, B.z); grup.rotation.set(0, B.yon, 0); }

  /* ---- sahneler ---- */
  function catlaSahnesi(dt) {
    var t = B.t, e = t - dt, o = D.oyuncu, vur = function (a) { return e < a && t >= a; };
    if (B.alt === 0 && B.elle) { // dokunmalı: her dokunuşta zıplar (yumurtaTik); hiç dokunulmazsa 9,5 sn'de kendisi açılır
      B.bekT += dt; if (B.bekT < 9.5 && B.tikNo < 3) { B.t = Math.min(B.t, 0.9); return; }
      B.alt = 1; B.t = 1.25; B.x = ENG.x; B.z = ENG.z; B.y = ENG.y0 + 0.055; B.yon = B.yumYon; patla(); simdi = ''; gec('dogus', 0); KL.dogus.time = 0.3; koy(); B.bakGuc = 0; return;
    }
    if (B.alt === 0) {
      if (vur(0.12) || vur(0.55) || vur(0.95)) { B.salG = 1; B.salT = 0; DV.olay('yumurtaCatirti', { guc: 0.5 + t * 0.3, x: ENG.x, y: ENG.y + 0.25, z: ENG.z }); }
      B.catlak = Math.max(B.catlak, 0.45 * yum(0.1, 0.22, t) + 0.3 * yum(0.53, 0.65, t) + 0.35 * yum(0.93, 1.05, t)); B.isik = yum(0.5, 1.2, t);
      if (t > 1.25) { B.alt = 1; B.x = ENG.x; B.z = ENG.z; B.y = ENG.y0 + 0.055; B.yon = B.yumYon; patla(); simdi = ''; gec('dogus', 0); KL.dogus.time = 0.3; koy(); B.bakGuc = 0; }
      return;
    }
    var d = t - 0.95; // dogus klibinin saati
    if (B.alt === 1) {
      if (d > 1.72) sapkaDus();
      B.kisH = d < 0.55 ? 1 : 0; B.kirpT = 1.2; if (vur(0.95 + 0.95) || vur(0.95 + 1.25)) B.kirp = 0.17; // ilk bakış: gözler iri açılır, iki şaşkın kırpış, Feza'ya gülümser
      var km = DV.ctx.kamera.position; if (d < 2.1) bak(km.x, km.y, km.z); else bakFeza(); // önce bize, sonra Feza'ya
      B.bakGuc = 0.55 * yum(1.9, 2.2, d); don(kar(B.yumYon, B.yumYon + DV.aciFark(B.yumYon, Math.atan2(o.x - B.x, o.z - B.z)), yum(1.9, 2.4, d)), 9, dt);
      if (vur(0.95 + 2.05)) { B.ses = 0; sesVer('civ', 0.5); }
      if (d > 3.0) { B.alt = B.elle ? 1.5 : 2; B.adim = 0; B.hx = B.x; B.hz = B.z; }
      koy(); return;
    }
    if (B.alt === 1.5) { // HAPŞU: başını kaldırır, hapşırır, öne (Feza'ya doğru) bir takla atıp yumurtadan çıkar, silkinir
      var once = B.adim; B.adim += dt; var h = B.adim; gec('bekle', 0.15, 1.6); bakFeza(); B.bakGuc = 0.4;
      if (once < 0.55 && h >= 0.55) { B.ses = 0; sesVer('hapsir', 0.4); DV.olay('yumurtaCatirti', { guc: 0.6, x: B.x, y: B.y + 0.3, z: B.z }); }
      var k = kis((h - 0.55) / 0.65, 0, 1), e1 = k * k * (3 - 2 * k), geri = 0.40 * e1; yere(); B.y = Math.max(B.y, kar(ENG.y0 + 0.055, B.y, k)); koy();
      var egim = h < 0.55 ? -0.5 * yum(0, 0.5, h) : PI * 2 * e1; B.kisH = h > 0.3 && h < 1.2 ? 1 : 0;
      v1.set(0, 0.16, 0).applyQuaternion(grup.quaternion); q1.setFromAxisAngle(X, egim); grup.quaternion.multiply(q1); v2.set(0, 0.16, 0).applyQuaternion(grup.quaternion);
      grup.position.add(v1).sub(v2); grup.position.x += sin(B.yon) * geri; grup.position.z += cos(B.yon) * geri; grup.position.y += 0.42 * sin(PI * k); /* öne, Feza'ya doğru: kabuğun kenarının üstünden aşar */
      if (h > 1.45) { B.x += sin(B.yon) * 0.40; B.z += cos(B.yon) * 0.40; B.disi = 1; B.hx = B.x; B.hz = B.z; B.alt = 2; B.adim = 0; B.ses = 0; sesVer('sevin', 0.8); }
      return;
    }
    bakFeza(); B.bakGuc = 1; var ux = B.x - o.x, uz = B.z - o.z, u = Math.sqrt(ux * ux + uz * uz) || 1;
    if (B.alt === 2) { // kabuğun üstünden hop diye atlar
      B.adim += dt; var k = kis(B.adim / 0.42, 0, 1), a = Math.atan2(o.x - B.hx, o.z - B.hz); gec('sevin', 0.08, 1.9); B.x = B.hx + sin(a) * 0.36 * k; B.z = B.hz + cos(a) * 0.36 * k; yere(); B.y = B.disi ? B.y + 0.13 * sin(PI * k) : kar(ENG.y0 + 0.055, B.y, k) + 0.13 * sin(PI * k); don(a, 12, dt); koy();
      if (k >= 1) { B.alt = 3; B.hiz = 0.7; } return;
    }
    if (B.alt === 3) { if (git(o.x + ux / u * 0.33, o.z + uz / u * 0.33, 1.7, dt)) { B.alt = 4; } }
    else { B.mikBek = (B.mikBek || 0) + dt; if (KL.mik && B.mikBek < 1) { gec('mik', 0.1, 1); if (B.mikBek - dt <= 0) { B.ses = 0; sesVer('civ', 0.8); } } else gec('bekle', 0.2, 1.3); don(Math.atan2(o.x - B.x, o.z - B.z), 10, dt); }
    yere(); koy();
    if (!B.bildi && (B.alt === 4 || t > (B.elle ? 7 : 4.7))) { B.bildi = true; DV.olay('sahneBitti', { ad: 'yumurta_catla' }); }
  }
  function kavusmaSahnesi(dt) { // yerdeyiz: annesine koşar
    var v = B.hedef, t = B.t; trexBas(v1); var bx = v1.x, by = v1.y, bz = v1.z;
    if (B.alt === 0) { gec('bekle', 0.25, 1.4); bak(bx, by, bz); don(Math.atan2(bx - B.x, bz - B.z), 7, dt); if (t > 0.45) { B.alt = 1; B.ses = 0; sesVer('civ', 0.9); } }
    else if (B.alt === 1) { bak(bx, by, bz); var s = B.hiz > 0.6 ? 0.10 * sin(t * 7) : 0; if (git(B.hx + s * cos(B.yon), B.hz - s * sin(B.yon), 1.9, dt, 0.13)) { B.alt = 2; B.adim = 0; B.ses = 0; sesVer('sevin', 1.6); } }
    else { B.adim += dt; don(Math.atan2(bx - B.x, bz - B.z), 8, dt); bak(bx, by, bz); B.bakGuc = B.adim < 0.75 ? 1 : 0.35; gec(B.adim < 0.75 ? 'sevin' : 'surtun', 0.2, 1.1); B.kisH = B.adim > 0.9 ? 0.75 : 0;
      if (DV.trex && DV.trex.burun) { DV.trex.burun(v2); // burnun dibine sokul, ona doğru dön
        var nx = v2.x - B.x, nz = v2.z - B.z, uz = Math.sqrt(nx * nx + nz * nz) || 1; if (v2.y - B.y < 1.5 && uz < 2.6) { var g = kis(uz - 0.62, -0.6, 0.9 * dt / (1 - Math.exp(-5 * dt) || 1)) * (1 - Math.exp(-5 * dt)); B.x += nx / uz * g; B.z += nz / uz * g; don(Math.atan2(nx, nz), 6, dt); if (B.adim > 0.75) bak(v2.x, v2.y + 0.25, v2.z); } }
      if (B.adim > 2.1) sesVer('sevin', 2.6); if (!B.bildi && B.adim > 2.6) { B.bildi = true; DV.olay('sahneBitti', { ad: 'yuva_kavusma' }); } }
    yere(); koy();
  }
  function yuvadaSahnesi(dt) { // Feza ile annesi arasında mutlu dolaşır
    B.kisH = 0; B.bakGuc = 1; trexBas(v1);
    if (B.alt === 0) { bakFeza(); if (git(B.hx, B.hz, 0.9, dt, 0.06)) { B.alt = 1; B.adim = 0; } }
    else if (DV.senaryo && DV.senaryo.istek && DV.senaryo.istek.ad === 'yuva_oksa') { // Feza'nın ayak ucunda, kamera tarafında zıplar
      var fo = D.oyuncu, kp = DV.ctx.kamera.position, kx = kp.x - fo.x, kz = kp.z - fo.z, ku = Math.sqrt(kx * kx + kz * kz) || 1;
      if (git(fo.x + (kx * 0.6 - kz * 0.5) / ku, fo.z + (kz * 0.6 + kx * 0.5) / ku, 1.6, dt, 0.08)) { B.adim += dt; gec('sevin', 0.15, 1.3); don(Math.atan2(kp.x - B.x, kp.z - B.z), 7, dt); bakFeza(); if (B.adim % 2.4 < 1.2) bak(kp.x, kp.y, kp.z); sesVer('sevin', 2.6); }
      yere(); if (B.hiz < 0.2) B.y += 0.13 * Math.abs(sin(D.t * 6.5)); koy(); return;
    }
    else if (B.kucBek > 0) { gec('sevin', 0.2, 1); don(Math.atan2(D.oyuncu.x - B.x, D.oyuncu.z - B.z), 7, dt); bakFeza(); } // kucağa zıplamadan önce yüzünü Feza'ya döner
    else if (B.mikT > 0) { B.mikT -= dt; gec(KL.mik ? 'mik' : 'sevin', 0.12, 1); bakFeza(); }
    else if (B.son) { // yuvanın içinde oturur: önü Feza'ya ve kameraya, arada annesine bakar, arada kanat çırpar
      B.adim += dt; var c8 = B.adim % 8, coskun = c8 > 5.2 && c8 < 6.8; don(B.sonYon, 6, dt); gec(coskun ? 'otur_sevin' : 'otur', 0.3, 1); if (DV.trex && DV.trex.goz) DV.trex.goz(v1);
      if (c8 > 2.6 && c8 < 4.6) bak(v1.x, v1.y, v1.z); else bak(B.x + sin(B.sonYon) * 4, B.y + 0.75, B.z + cos(B.sonYon) * 4); if (coskun) sesVer(B.adim % 16 < 8 ? 'sevin' : 'civ', 6);
    }
    else { B.adim += dt; var c = B.adim % 7.5; if (c < 1.8) { gec('sevin', 0.2, 1); bakFeza(); } else if (c < 4.6) { gec('bekle', 0.25, 1); bak(v1.x, v1.y, v1.z); } else if (c < 5.3) { gec('civilda', 0.1, 1); bakFeza(); } else { gec('bekle', 0.25, 1); bakFeza(); } if (c < 0.1 || (c > 4.7 && c < 4.8)) sesVer(c < 1 ? 'sevin' : 'civ', 2); don(Math.atan2((D.oyuncu.x + v1.x) / 2 - B.x, (D.oyuncu.z + v1.z) / 2 - B.z), 3, dt); }
    yere(); koy();
  }

  /* ---- kucakta ---- */
  function duygu(ad) { if (B.duygu !== ad) { B.duygu = ad; B.duyguT = 0; } }
  /* kütükte burnu kaşınır: "ha… ha…" (baş yavaş yavaş geriye, gözler kısılır); okşanınca yatışır; sonunda minik "hıpşı" */
  function hapsiracak(dt) {
    B.hapT += dt; gec('kucakta', 0.25, 0.6); B.bakVar = 0; var k;
    if (B.hapS >= 0) { // hapşırık: başını öne savurur
      B.hapS += dt; k = kis(B.hapS / 0.12, 0, 1) * (1 - yum(0.3, 0.8, B.hapS)); B.hapP = 0.6 * k; B.kisH = B.hapS < 0.5 ? 1 : 0; if (B.hapS > 0.9) { B.hap = -1; B.hapP = 0; B.kisH = 0; } return;
    }
    B.hap = Math.min(1, B.hap + dt * 0.42); var nefes = Math.max(0, sin(B.hapT * 5.2)); // "ha… ha…"
    B.hapP = -B.hap * (0.28 + 0.22 * nefes) + 0.03 * sin(B.hapT * 31) * B.hap; B.kisH = B.hap * 0.8;
  }
  function kucakta(dt) {
    var o = D.oyuncu, r = D.trex, M = DV.moduller.oyuncu; B.duyguT += dt; B.hedefT -= dt; B.isaretT -= dt; B.tek -= dt; B.ipT -= dt;
    if (M.kucakYeri) M.kucakYeri(grup.position, grup.quaternion); else { grup.position.set(o.x + sin(o.yon) * 0.16 + cos(o.yon) * 0.03, o.y + 0.42, o.z + cos(o.yon) * 0.16 - sin(o.yon) * 0.03); grup.rotation.set(0, o.yon + PI, 0); }
    /* kucağa gelince Feza'nın soluna yan döner: önden de arkadan da ikisinin yüzü görünür; yere inerken geri döner */
    B.yan = yaklas(B.yan, B.inis || (M.ic && M.ic.TEK && M.ic.TEK.ad === 'uzan' && B.t < 0.45) ? 0 : 1.62, B.inis ? 9 : 6, dt); q1.setFromAxisAngle(Yv, -B.yan); grup.quaternion.multiply(q1);
    if (B.zipK < 0.45) { // yerden kucağa hop diye atlar
      B.zipK += dt; var kz = yum(0, 0.45, B.zipK), ky = kz * kz, on = 0.22 * sin(PI * kz); v2.copy(grup.position); // yay Feza'nın ÖNÜNDEN ve alttan: başının içinden geçmesin
      grup.position.set(kar(B.zx, v2.x, ky) + sin(o.yon) * on, kar(B.zy, v2.y - 0.06 * sin(PI * kz), kz), kar(B.zz, v2.z, ky) + cos(o.yon) * on); gec('sevin', 0.1, 1.6); bakFeza(); B.x = grup.position.x; B.y = grup.position.y; B.z = grup.position.z; return;
    }
    B.x = grup.position.x; B.y = grup.position.y; B.z = grup.position.z;
    /* yukarı-aşağı hareketin savruluşu: baş ve kuyruk yaylanır */
    if (dt > 0) { var vy = kis((B.y - B.oncY) / dt, -6, 6), iv = kis((vy - B.oncH) / dt, -60, 60); B.oncY = B.y; B.oncH = vy; B.sarV += (-150 * B.sar - 13 * B.sarV - iv * 1.1) * dt; B.sar = kis(B.sar + B.sarV * dt, -0.28, 0.28); }
    /* kütükteki "şşş" planı: yavrunun yüzü kameraya */
    var son = DV.kamera && (DV.kamera.ad === 'yuva_son' || DV.kamera.ad === 'yuva_kucak' || DV.kamera.ad === 'gok_golge' || DV.senaryo && DV.senaryo.istek && DV.senaryo.istek.ad === 'gok_golge'), sus = son || DV.kamera && DV.kamera.ad === 'kutuk_sus', km = DV.ctx.kamera.position; B.susT = sus && !son ? (B.susT || 0) + dt : 0; /* Feza yerine geçerken kucağında kalır, o bize dönerken yavru da yüzünü döner */
    B.susW = yaklas(B.susW || 0, sus && (son || B.susT > 0.6) ? 1 : 0, son ? 8 : 11, dt);
    if (B.susW > 0.01) { // Feza'nın başının arkasında kalmasın: ekranda dışa ve az yukarı
      v2.set(1, 0, 0).applyQuaternion(DV.ctx.kamera.quaternion); grup.position.addScaledVector(v2, (son ? -0.15 : -0.09) * B.susW); grup.position.y += (son ? -0.08 : 0.07) * B.susW; B.x = grup.position.x; B.y = grup.position.y; B.z = grup.position.z; }
    if (B.susW > 0.01) { v1.set(0, 0, 1).applyQuaternion(grup.quaternion); q1.setFromAxisAngle(Yv, (DV.aciFark(Math.atan2(v1.x, v1.z), Math.atan2(km.x - B.x, km.z - B.z)) + 1.15) * B.susW) /* klipte gövde yan yatar: +1,15 ile yüz bize */; grup.quaternion.premultiply(q1); }
    /* yumurtadan sonraki ilk kucaklama: yavru biraz aşağı ve yana, Feza'nın gülüşü görünsün */
    B.asagi = yaklas(B.asagi || 0, D.an === 'yumurta' && D.mod === 'sahne' ? 1 : 0, 6, dt);
    if (B.asagi > 0.01) { v2.set(1, 0, 0).applyQuaternion(DV.ctx.kamera.quaternion); grup.position.addScaledVector(v2, 0.09 * B.asagi); grup.position.y -= 0.095 * B.asagi; B.x = grup.position.x; B.y = grup.position.y; B.z = grup.position.z; }
    if (B.hap >= 0) { hapsiracak(dt); if (sus) { bak(km.x, km.y, km.z); B.bakGuc = 0.6; } return; }
    if (son && D.bakNokta) { gec('kucakta', 0.3, 1); bak(D.bakNokta.x, D.bakNokta.y, D.bakNokta.z); B.bakGuc = 0.9; return; } /* gökten geçen gölgeyi izler */
    if (son) { gec(B.duyguT % 6 < 2 ? 'sevin_kucak' : 'kucakta', 0.25, 1); B.duyguT += 0; bak(km.x, km.y, km.z); B.bakGuc = 0.8; return; }
    if (sus) { gec('kucakta', 0.3, 1); bak(km.x, km.y, km.z); B.bakGuc = 0.8; return; }
    var var_ = trexVar(), tht = var_ ? r.tehdit : 0, sahne = DV.senaryo && DV.senaryo.istek ? DV.senaryo.istek.ad : '', yatay = D.mod, ileri = DV.yol.yon(o.m);
    trexBas(v1); var gorur = false;
    if (var_ && yatay === 'gizlilik') { var a = r.bakYon !== undefined ? r.bakYon : r.yon; gorur = r.bakiyor || tht > 0.5 || (tht > 0.12 && Math.abs(DV.aciFark(a, Math.atan2(o.x - v1.x, o.z - v1.z))) < 0.6); }
    if (o.hal === 'heykel') { // Feza gibi heykel olur
      if (!(D.heykel && D.heykel.tur === 3)) { gec('kucakta', 0.2, 0.05); bak(o.x + sin(ileri) * 8, o.y + 1.4, o.z + cos(ileri) * 8); B.bakGuc = 0.3; return; } /* sürpriz: yalnız 3. turda o da kollarını açıp heykel olur */
      gec(KL.heykel_kucak ? 'heykel_kucak' : KL.heykel ? 'heykel' : 'kucakta', 0.15, KL.heykel_kucak || KL.heykel ? 1 : 0.05); bak(o.x + sin(ileri) * 8, o.y + 1.4, o.z + cos(ileri) * 8); B.bakGuc = 0.3; return;
    }
    if (o.hal === 'bin') duygu('sevin'); else if (yatay === 'kayma') duygu('sevin');
    else if (sahne === 'kutuk_goz' || sahne === 'trex_cikis' || sahne === 'hapsirik') duygu(B.gulT > 0 ? 'sevin' : 'kork');
    else if (sahne === 'yuva_varis') duygu('kork'); else if (sahne === 'yuva_gerilim') duygu('merak');
    else if (yatay === 'gizlilik') duygu(gorur ? 'kork' : 'sakin');
    else if (tht > (B.duygu === 'kork' ? 0.42 : 0.6)) duygu('kork'); else if (B.gulT > 0) duygu('sevin'); else duygu('sakin');
    B.gulT = Math.max(0, (B.gulT || 0) - dt); B.kisH = 0; B.bakGuc = 1;
    if (B.hamT > 0) { // karpuz alındı: kucağında tutuyormuş gibi kıkır kıkır sevinir, gözleri keyiften kısılır
      B.hamT -= dt; gec('sevin_kucak', 0.12, 1.2); bak(o.x + sin(ileri + 2.6) * 2, o.y + 0.7, o.z + cos(ileri + 2.6) * 2); B.bakGuc = 0.7; B.kisH = 0.62; return;
    }
    if (B.atT > 0) { // meyve atıldı: omzun üstünden arkaya bakıp kanat çırparak sevinir
      B.atT -= dt; gec('sevin_kucak', 0.12, 1.5); bak(B.atx, B.aty + 0.8, B.atz); return;
    }
    if (B.duygu === 'sevin') { gec('sevin_kucak', 0.18, 1); if (B.duyguT > 0.3) sesVer('sevin', 2.6); if (B.duyguT % 4 < 3) bak(o.x + sin(ileri + 0.2) * 9, o.y + 0.6, o.z + cos(ileri + 0.2) * 9); else bak(o.x + sin(ileri + 1) * 6, o.y + 3, o.z + cos(ileri + 1) * 6); return; }
    if (B.duygu === 'kork') { gec('kork', 0.16, 1); if (B.duyguT < 0.1) sesVer('kork', 5); B.kisH = 0; // başını Feza'nın omzuna gömer, ara sıra arkaya bakar; gözleri hep açık
      if (var_ && B.duyguT % 2.6 > 1.5) { bak(v1.x, v1.y, v1.z); B.bakGuc = 0.8; B.kisH = 0; } else bak(o.x + sin(ileri) * 7, o.y + 0.9, o.z + cos(ileri) * 7); return; }
    if (B.duygu === 'merak') { gec('kucakta', 0.4, 1); if (DV.trex && DV.trex.goz) DV.trex.goz(v1); bak(v1.x, v1.y, v1.z); return; }
    /* ipucu ya da T. rex başka yere bakıyor: burnuyla ileriyi göster */
    var gosterir = yatay === 'gizlilik' && B.duyguT > 0.5 && o.hiz < 1.2;
    if (B.tek <= 0 && (B.ipT > 0 || (gosterir && B.isaretT <= 0))) { B.tek = 1.25; B.isaretT = 4.5; simdi = simdi === 'isaret' ? '' : simdi; gec('isaret', 0.12, 1); if (B.ipT <= 0) { B.ses = 0; sesVer('isaret', 1.5); } else B.ipT = 0; }
    if (B.tek > 0) { if (B.ipx || B.ipz) bak(B.ipx, B.ipy, B.ipz); else bak(o.x + sin(ileri) * 7, o.y + 0.8, o.z + cos(ileri) * 7); return; }
    B.ipx = B.ipz = 0; gec('kucakta', 0.25, yatay === 'kovalamaca' ? 1.7 : 1);
    if (B.hedefT <= 0) { B.hedefT = 1.1 + rs() * 1.8; var z = rs(); B.hedefTur = var_ && z < 0.26 ? 1 : z < 0.40 ? 2 : z < 0.86 ? 3 : 4; if (B.hedefTur === 1) B.hedefT = 0.9; if (B.hedefTur === 3) B.hedefT += 0.8; B.egri = (rs() - 0.5) * 0.5; if (B.hedefTur === 2 && !var_ && rs() < 0.4) sesVer('civ', 5); }
    if (B.hedefTur === 1) bak(v1.x, v1.y, v1.z); else { var s = B.hedefTur === 3 ? 0.2 : B.hedefTur === 2 ? 0.7 : 1.3; bak(o.x + sin(ileri + s) * 6, o.y + (B.hedefTur === 2 ? 3.2 : 1.1), o.z + cos(ileri + s) * 6); }
  }

  /* ---- baş ve göz: mixer'dan sonra eklenen canlı bakış ---- */
  function egKemik(k, ust, yaw, pit, roll) { // ust: ana kemiğin grup uzayındaki dönüşü; dünya-dik eksende döndür
    q1.setFromAxisAngle(Yv, yaw); q2.setFromAxisAngle(X, pit); q1.multiply(q2); if (roll) { q2.setFromAxisAngle(v3.set(0, 0, 1), roll); q1.multiply(q2); }
    q2.copy(ust).invert().multiply(q1).multiply(ust); k.quaternion.premultiply(q2);
  }
  function bakisUygula(dt) {
    var g = B.bakGuc * B.bakVar; qg.identity(); v2.copy(K.kalca.position); qg.multiply(K.kalca.quaternion); q3.copy(qg);
    v3.copy(K.govde.position).applyQuaternion(q3); v2.add(v3); q3.multiply(K.govde.quaternion); v3.copy(K.boyun.position).applyQuaternion(q3); v2.add(v3); q3.multiply(K.boyun.quaternion); v3.copy(K.bas.position).applyQuaternion(q3); v2.add(v3); q3.multiply(K.bas.quaternion);
    bh.set(0, 0.04, 0.05).applyQuaternion(q3).add(v2); // gözlerin yeri (grup uzayı)
    v3.set(0, 0, 1).applyQuaternion(q3); var fy = Math.atan2(v3.x, v3.z), fp = -Math.asin(kis(v3.y, -1, 1)), hy = 0, hp = 0;
    if (g > 0.01) { v1.set(B.bx, B.by, B.bz).sub(grup.position); q2.copy(grup.quaternion).invert(); v1.applyQuaternion(q2).sub(bh); var u = Math.sqrt(v1.x * v1.x + v1.z * v1.z), ty = Math.atan2(v1.x, v1.z), tp = -Math.atan2(v1.y, u);
      if (B.faz === 'kucak') { ty = kis(ty, -1.9, 1.8); } else { if (Math.abs(ty) > 2.6) ty = (B.yaw < 0 ? -1 : 1) * Math.abs(ty); ty = kis(ty, -2.15, 2.15); } hy = (ty - fy) * g; hp = kis((tp - fp) * g, -0.7, 0.6); }
    B.yaw = yaklas(B.yaw, hy, 7.5, dt); B.pit = yaklas(B.pit, hp, 8, dt); B.rol = yaklas(B.rol || 0, B.bakVar * B.egri, 5, dt);
    B.cigne = B.hamT > 0 ? (B.cigne || 0) + dt : 0;
    var y = B.yaw, p = B.pit + B.sar + (B.hapP || 0) + (B.cigne ? 0.14 * sin(B.cigne * 12) * Math.min(1, B.hamT * 3) : 0); egKemik(K.govde, qg, y * 0.16, 0, 0); qg.multiply(K.govde.quaternion); egKemik(K.boyun, qg, y * 0.36, p * 0.4, 0); qg.multiply(K.boyun.quaternion); egKemik(K.bas, qg, y * 0.48, p * 0.6, B.rol);
    q2.setFromAxisAngle(X, -B.sar * 1.3); K.kuyruk1.quaternion.multiply(q2); K.kuyruk2.quaternion.multiply(q2);
    if (B.nefesT > 0) { B.nefesT -= dt; var nf = sin(PI * kis(1 - B.nefesT / 0.75, 0, 1)); q2.setFromAxisAngle(Yv, 0.55 * nf * sin(D.t * 22)); K.kuyruk1.quaternion.multiply(q2); q2.setFromAxisAngle(Yv, 0.7 * nf * sin(D.t * 22 - 1.2)); K.kuyruk2.quaternion.multiply(q2); } // T. rex'in nefesiyle kuyruğu dalgalanır
    var gz = mz.u.uBak.value; gz.x = yaklas(gz.x, kis((hy - B.yaw) * 0.20, -0.075, 0.075), 22, dt); gz.y = yaklas(gz.y, kis(-(hp - B.pit) * 0.20, -0.05, 0.05), 22, dt);
    /* göz kırpma */
    B.kirpT -= dt; if (B.kirpT <= 0) { B.kirpT = rs() < 0.2 ? 0.28 : 1.8 + rs() * 3.2; B.kirp = 0.17; } B.kirp = Math.max(0, B.kirp - dt); B.kis = yaklas(B.kis, B.kisH > 0.5 ? 1 : 0, 22, dt); // yarı kapalı kapak küskün görünüyor: ya açık ya kapalı
    var kp = Math.max(B.kis, B.kirp > 0 ? sin(PI * kis(1 - B.kirp / 0.17, 0, 1)) * 1.15 : 0); kp = Math.min(1, kp) * KAPAK; K.kapak_L.quaternion.setFromAxisAngle(EKS_L, kp); K.kapak_R.quaternion.setFromAxisAngle(EKS_R, kp);
  }

  /* bitiş: Feza onu kucağından yuvanın içine bırakır; yumuşakça iner, orada oturup sevinir, yüzü bize dönük */
  var qB = new THREE.Quaternion(), pB = new THREE.Vector3();
  function yuvadaKal(dt) {
    var u = yum(0, 0.8, B.t), km = DV.ctx.kamera.position, h = B.hyy; grup.position.set(kar(pB.x, B.hx, u), kar(pB.y, h, u * u) + 0.22 * sin(PI * u), kar(pB.z, B.hz, u)); B.x = grup.position.x; B.y = grup.position.y; B.z = grup.position.z;
    B.yon = Math.atan2(km.x - B.hx, km.z - B.hz) + 0.25; q1.setFromAxisAngle(Yv, B.yon); grup.quaternion.copy(qB).slerp(q1, yum(0, 0.6, B.t));
    if (D.bakNokta && u >= 1) { gec('otur', 0.3, 1); bak(D.bakNokta.x, D.bakNokta.y, D.bakNokta.z); B.bakGuc = 0.9; return; }
    var s = B.t % 7; gec(u < 0.9 ? 'bekle' : s < 2.6 ? 'otur_sevin' : 'otur', 0.3, 1); if (s > 5 && B.t > 5) bak(D.oyuncu.x, D.oyuncu.y + 1, D.oyuncu.z); else bak(km.x, km.y, km.z); B.bakGuc = 0.8; if (u >= 1 && !B.bildi) { B.bildi = true; B.ses = 0; sesVer('sevin', 1); }
  }
  function yuvayaBirak() { pB.copy(grup.position); qB.copy(grup.quaternion); B.birBek = 0; D.oyuncu.kucakta = false; B.inis = 0; B.hiz = 0; faz('yuvada'); }
  function faz(ad) { B.mikBek = 0; B.hap = -1; B.hapP = 0; B.faz = ad; B.t = 0; B.alt = 0; B.bildi = false; B.kisH = 0; B.bakGuc = 1; B.son = false; }
  function kucagaAl(zipla) { var yakin = (zipla || B.faz === 'catla' || B.faz === 'bekler') && govde.visible && Math.hypot(D.oyuncu.x - B.x, D.oyuncu.z - B.z) < (zipla ? 3.5 : 1.6); B.zipK = yakin ? 0 : 9; B.zx = B.x; B.zy = B.y; B.zz = B.z; if (yakin) { B.ses = 0; sesVer('sevin', 1); } B.once = B.faz; faz('kucak'); govde.visible = true; B.duygu = 'sakin'; B.duyguT = 0; B.hedefT = 0; B.hedefTur = 2; B.oncY = 0; B.sar = B.sarV = 0; B.tek = 0; B.isaretT = 2; B.gulT = 0; B.hamT = B.atT = 0; B.inis = 0; B.yan = D.oyuncu.hal && B.once === 'catla' ? 0 : 1.62; }
  function basaDon() { B.elle = false; B.disi = 0; B.tok = B.sisik = 0; B.bes = -1; B.zip = 9; faz('yumurta'); simdi = ''; for (var k in KL) KL[k].stop(); govde.visible = false; B.x = ENG.x; B.y = ENG.y; B.z = ENG.z; B.yon = B.yumYon || 0; yumurtaKur(true); koy(); }
  function istek(v) {
    if (v.ad === 'yumurta_catla' && B.faz === 'yumurta') { faz('catla'); if (v.dokun) { B.elle = true; B.bekT = 0; B.tikNo = 0; } }
    else if (v.ad === 'yuva_kavusma') { B.hx = v.yavru ? v.yavru.x : B.x; B.hz = v.yavru ? v.yavru.z : B.z; B.inis = 1; }
    else if (v.ad === 'yuva_birak' && v.yavru) { B.hx = v.yavru.x; B.hz = v.yavru.z; var yy_ = DV.dekor && DV.dekor.yuzey ? DV.dekor.yuzey(B.hx, B.hz) : null; B.hyy = Math.max(DV.yol.yukseklik(B.hx, B.hz), typeof yy_ === 'number' ? yy_ : -99); B.birBek = 0.3; }
    else if (v.ad === 'yuva_kucak') { if (B.faz !== 'kucak') B.kucBek = 1.3; }
    else if (v.ad === 'yuva_son' || v.ad === 'gok_golge' && B.faz !== 'kucak' && B.faz !== 'yuvada') { B.birBek = 0; B.isin = true; B.inis = 0; B.hiz = 0; kucagaAl(); B.yan = 1.62; } // son kare: Feza'nın kucağında, yüzü bize
    else if (v.ad === 'yuva_oksa' && B.faz !== 'kucak') { if (B.faz !== 'yuva') faz('yuva'); if (v.yavru) { if (Math.abs(v.yavru.x - B.hx) + Math.abs(v.yavru.z - B.hz) > 0.3) B.alt = 0; B.hx = v.yavru.x; B.hz = v.yavru.z; } }
  }

  function yumurtaTik(v) {
    if (B.faz === 'yumurta') faz('catla'); if (B.faz !== 'catla' || B.alt !== 0) return;
    if (!B.elle) { B.elle = true; B.bekT = 0; B.tikNo = 0; }
    B.tikNo = v && v.no ? v.no : B.tikNo + 1; B.salG = 1.3 + 0.3 * B.tikNo; B.salT = 0; B.zip = 0; B.catlak = Math.max(B.catlak, B.tikNo >= 2 ? 0.85 : 0.45); B.isik = Math.min(1, 0.4 * B.tikNo); sesVer('civ', 0.5);
    DV.olay('yumurtaCatirti', { guc: 0.4 + 0.2 * B.tikNo, x: ENG.x, y: ENG.y + 0.3, z: ENG.z });
  }
  /* besleme: meyve gelirken zıplayıp havada kapar, karnı şişer, konunca bir tur döner */
  function besle(v) {
    if (v.kime !== 'yavru' || B.faz === 'yumurta' || B.faz === 'kucak') return;
    B.bes = 0; B.besK = kis(v.sure || 0.7, 0.35, 1.4); B.besX = v.x; B.besZ = v.z; B.tok = Math.min(1, (B.tok || 0) + 0.34);
  }
  function besleUygula(dt) {
    if (B.bes !== undefined && B.bes >= 0) {
      var once = B.bes; B.bes += dt; var T = B.besK, h = B.bes, k = kis((h - (T - 0.28)) / 0.56, 0, 1);
      grup.position.y += 0.42 * sin(PI * k);
      if (B.besX !== undefined && h < T + 0.3) grup.rotation.y = B.yon + DV.aciFark(B.yon, Math.atan2(B.besX - B.x, B.besZ - B.z)) * yum(0, 0.2, h);
      if (once < T && h >= T) { B.ses = 0; sesVer('sevin', 0.6); B.kirp = 0.3; }
      var d = kis((h - T - 0.32) / 0.6, 0, 1); grup.rotation.y += PI * 2 * d * d * (3 - 2 * d);
      if (h > T + 0.95) B.bes = -1;
    }
    if (B.tok > 0 || B.sisik) { // tombul karın: gövde şişer, boyun eski boyunda kalır
      B.tok = Math.max(0, (B.tok || 0) - dt * 0.035); B.sisik = yaklas(B.sisik || 0, B.tok, 5, dt); if (B.sisik < 0.003 && !B.tok) B.sisik = 0;
      var s = 1 + 0.42 * B.sisik; K.govde.scale.set(s, s, 1 + 0.15 * B.sisik); K.boyun.scale.set(1 / s, 1 / s, 1 / (1 + 0.15 * B.sisik));
    }
  }
  DV.modul('yavru', {
    kur: async function (c) {
      EKS_L = new THREE.Vector3(0.7817, 0, -0.6213).normalize(); EKS_R = new THREE.Vector3(0.7817, 0, 0.6213).normalize(); X = new THREE.Vector3(1, 0, 0); Yv = new THREE.Vector3(0, 1, 0);
      v1 = new THREE.Vector3(); v2 = new THREE.Vector3(); v3 = new THREE.Vector3(); bh = new THREE.Vector3(); q1 = new THREE.Quaternion(); q2 = new THREE.Quaternion(); q3 = new THREE.Quaternion(); qg = new THREE.Quaternion();
      ENG = DV.yol.engel('yumurta')[0]; ENG.y0 = ENG.y; B.hedef = new THREE.Vector3(); grup = new THREE.Group(); grup.name = 'yavru_kok'; c.sahne.add(grup); DV.yavru.nesne = grup;
      var kv = DV.yol.dunya(28.9, 2.2), ka = Math.atan2(kv.x - ENG.x, kv.z - ENG.z); B.yumYon = ka + 0.55; // kameraya yarım dönük çıkar
      var g = await DV.model('yavru'), k = await DV.model('yavru_klip');
      if (!g || !k) { kapsul = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshStandardMaterial({ color: 0xdcb47c })); kapsul.position.y = 0.2; grup.add(kapsul); return; }
      mz = DV.yavru.malzemeler(g.scene); govde = g.scene.getObjectByName('yavru'); grup.add(govde); var top = new THREE.Sphere(new THREE.Vector3(0, 0.25, 0), 0.6);
      govde.traverse(function (o) { if (o.isBone || o.type === 'Bone') K[o.name] = o; if (o.isSkinnedMesh) { o.boundingSphere = top; if (o.castShadow) o.customDepthMaterial = new THREE.MeshDepthMaterial(); o.name = o.material.name; } });
      for (var ka_ in K) HK_.push(K[ka_]); HAM = new Float32Array(HK_.length * 4); HK_.forEach(function (o, i) { o.quaternion.toArray(HAM, i * 4); });
      YUM = DV.yumusatici(HK_.filter(function (o) { return !/kapak|goz/.test(o.name); }), { w: 14, esikler: function (n) { return /kuyruk|govde|boyun|kalca/.test(n) ? 0.035 : 0.06; } }); KOK = DV.yumusakKok({ yer: 0.02, don: 0.05, w: 12, hiz: 3 }); KOKK = DV.yumusakKok({ yer: 1e9, don: 0.03, donW: 7 }); // kucakta yeri Feza verir, yalnız dönüşü yumuşar
      mixer = new THREE.AnimationMixer(govde); k.animations.forEach(function (a) { var n = KL[a.name] = mixer.clipAction(a); if (a.name === 'dogus' || a.name === 'isaret' || a.name === 'civilda' || a.name === 'mik' || a.name === 'mik_kucak') { n.setLoop(THREE.LoopOnce); n.clampWhenFinished = true; } });
      yum_ = g.scene.getObjectByName('yumurta'); c.sahne.add(yum_); var geo = [];
      yum_.children.slice().forEach(function (o) { if (o.name === 'yumurta_ot') { ot = o; return; } var p = { o: o, p0: o.position.clone(), v: new THREE.Vector3(), w: new THREE.Vector3(), uc: 0 }; if (o.name === 'yumurta_alt') { alt = o; parca.splice(0, 0, p); } else if (o.name === 'yumurta_ust') { ust = o; parca.splice(1, 0, p); } else parca.push(p); var q = o.geometry.clone(); q.translate(o.position.x, o.position.y, o.position.z); geo.push(q); });
      kabuk = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(geo), mz.m.yumurta); kabuk.castShadow = kabuk.receiveShadow = true; kabuk.name = 'yumurta_butun'; yum_.add(kabuk); if (!DV.pc) { parca.forEach(function (p) { p.o.castShadow = p.o === alt || p.o === ust; }); ot.castShadow = false; } // yalnız iPad'de kısılır
      var z = 0; for (var i = 0; i < 6; i++) z += DV.yol.yukseklik(ENG.x + sin(i) * 0.2, ENG.z + cos(i) * 0.2) / 6; ENG.y0 = z - 0.01;
      [mz.m.yavru.map, mz.m.yavru.normalMap, mz.m.yavru_goz.map, mz.m.yumurta.map].forEach(function (t) { c.cizici.initTexture(t); });
      basaDon(); DV.on('sahneIstek', istek); DV.on('sifirla', basaDon);
      DV.on('isinla', function (v) { if (v.kurtarma) return; B.isin = true; if (v.an === 'yumurta' && !v.kucakta) basaDon(); else { yumurtaKur(false); kucagaAl(); } });
      DV.on('ipucu', function (v) { if (B.faz === 'kucak') { B.ipT = 1; B.ipx = v.x; B.ipy = v.y + 0.3; B.ipz = v.z; } });
      DV.on('kukreTik', function (v) { if (!(v.kim === 'yavru' || v.kim === 'hepsi' || v.no >= 4 || (!v.kim && v.no === 1))) return; B.mikT = 1; if (simdi === 'mik') simdi = ''; B.ses = 0; sesVer('civ', 0.5); });
      B.hap = -1; B.hapS = -1;
      DV.on('yavruSes', function (v) { if (B.faz !== 'kucak') return; if (v.tur === 'hapsiracak') { B.hap = 0.2; B.hapS = -1; B.hapT = 0; } else if (v.tur === 'hapsir' && B.hap >= 0) { B.hapS = 0; } });
      DV.on('susTik', function (v) { if (B.hap >= 0) B.hap = v.no >= 3 ? 0.9 : 0.1; });
      DV.on('susBitti', function () { if (B.hap >= 0 && B.hapS < 0) B.hapS = 0; });
      DV.on('yumurtaTik', yumurtaTik); DV.on('besle', besle); DV.on('heykelKokla', function (v) { if (v.no) B.nefesT = 0.75; });
      DV.on('dokunBitti', function (v) { if (v.tur === 'yumurta' && B.faz === 'catla' && B.alt === 0 && B.elle) B.tikNo = 3; });
      DV.on('meyveAl', function () { if (B.faz !== 'kucak') return; B.hamT = 0.9; B.atT = 0; B.ses = 0; sesVer('sevin', 1.4); });
      DV.on('tasAl', function () { if (B.faz !== 'kucak') return; B.gulT = 1.8; B.ses = 0; sesVer('sevin', 2); });
      DV.on('mantarZipla', function () { if (B.faz !== 'kucak') return; B.gulT = 1.4; sesVer('sevin', 2); });
      DV.on('meyveAt', function (v) { if (B.faz !== 'kucak') return; B.atT = 0.9; B.hamT = 0; B.atx = v.hx !== undefined ? v.hx : v.x; B.aty = v.hy !== undefined ? v.hy : v.y; B.atz = v.hz !== undefined ? v.hz : v.z; B.ses = 0; sesVer('sevin', 1.5); });
      DV.on('trexSes', function (v) { if (v.tur === 'hapsir') B.gulT = 2.6; }); DV.on('kurtuldu', function () { B.gulT = 1.6; }); DV.on('sikisti', function () { B.gulT = 2.2; });
    },
    guncelle: function (dt) {
      var o = D.oyuncu, d = D.yavru; if (kapsul) { grup.position.set(o.x, o.y + 0.5, o.z); return; } if (!govde) return; B.t += dt; B.bakVar = 0;
      if (B.kucBek > 0 && ((B.kucBek -= dt) <= 0 || o.kucakta) && B.faz !== 'kucak') { B.kucBek = 0; o.kucakta = true; B.inis = 0; B.hiz = 0; kucagaAl(true); }
      if (B.birBek > 0 && (B.birBek -= dt) <= 0) yuvayaBirak();
      if (o.kucakta && B.faz !== 'kucak' && B.faz !== 'anne' && B.faz !== 'yuva' && B.faz !== 'yuvada') kucagaAl();
      if (B.faz === 'kucak' && !o.kucakta) { if (B.inis || D.an === 'yuva') { faz('anne'); B.inis = 0; v1.set(0, 0, 1).applyQuaternion(grup.quaternion); B.yon = Math.atan2(v1.x, v1.z); B.hiz = 0; } else if (B.t > 1) { faz('bekler'); v1.set(0, 0, 1).applyQuaternion(grup.quaternion); B.yon = Math.atan2(v1.x, v1.z); } }
      if (B.faz === 'yumurta') { // yaklaştıkça merakla titreyen yumurta
        var ux = o.x - ENG.x, uz = o.z - ENG.z, u = Math.sqrt(ux * ux + uz * uz); B.salT += dt; if (D.basladi && u < 13 && B.salT > kar(1.0, 3.0, u / 13)) { B.salT = 0; B.salG = kar(0.75, 0.3, u / 13); if (u < 9) sesVer('civ', 2.4); } B.catlak = u < 4.5 && D.basladi ? Math.max(B.catlak, 0.14) : B.catlak;
      } else if (B.faz === 'catla') { B.salT += dt; catlaSahnesi(dt); }
      else if (B.faz === 'bekler') { gec('bekle', 0.25, 1); bakFeza(); don(Math.atan2(o.x - B.x, o.z - B.z), 5, dt); yere(); koy(); }
      else if (B.faz === 'kucak') { kucakta(dt); }
      else if (B.faz === 'anne') kavusmaSahnesi(dt); else if (B.faz === 'yuva') yuvadaSahnesi(dt); else if (B.faz === 'yuvada') yuvadaKal(dt);
      if (B.faz === 'anne' || B.faz === 'yuva' || B.faz === 'yuvada' || B.faz === 'catla' || B.faz === 'bekler') B.sar = yaklas(B.sar, 0, 6, dt);
      /* yumurta */
      var gor = o.m < 80; if (yum_.visible !== gor) yum_.visible = gor;
      if (gor) { if (kabuk.visible) { var s = B.salG * Math.exp(-B.salT * 4.2) * sin(B.salT * 30), s2 = B.salG * Math.exp(-B.salT * 3.6) * sin(B.salT * 23 + 1); yum_.rotation.set(s * 0.13, B.yumYon + s2 * 0.05, s2 * 0.11); if (B.faz === 'yumurta') mz.u.uIsik.value = 0; else mz.u.uIsik.value = B.isik || 0; mz.u.uCatlak.value = B.catlak; if (ot) { ot.rotation.set(-s * 0.13, 0, -s2 * 0.11); } } else { yum_.rotation.x = yum_.rotation.z = 0; if (ot) ot.rotation.set(0, 0, 0); if (alt.visible) { parcaGuncelle(dt); if (B.faz === 'kucak' && B.sapka === 2) { for (var n = 0, i = 0; i < parca.length; i++) if (parca[i].uc === 1) n++; if (!n) parcaBirlestir(); } } } }
      if (govde.visible) { var hq; if (HAM) for (hq = 0; hq < HK_.length; hq++) HK_[hq].quaternion.fromArray(HAM, hq * 4); mixer.update(dt); if (HAM) for (hq = 0; hq < HK_.length; hq++) HK_[hq].quaternion.toArray(HAM, hq * 4); bakisUygula(dt); besleUygula(dt);
        if (YUM) { YUM.adim(dt, B.yeniCik || B.isin); (B.faz === 'kucak' && B.zipK >= 0.45 ? KOKK : KOK).adim(grup, dt, B.yeniCik || B.isin || (B.faz === 'kucak' && B.zipK >= 0.45) !== B.kucakti); B.kucakti = B.faz === 'kucak' && B.zipK >= 0.45; } B.yeniCik = B.isin = false; } else B.yeniCik = true;
      if (B.zip !== undefined && B.zip < 0.45) { B.zip += dt; } if (yum_.visible && kabuk.visible) yum_.position.y = ENG.y0 + (B.zip < 0.45 ? 0.24 * sin(PI * B.zip / 0.45) : 0);
      d.x = grup.position.x; d.y = grup.position.y; d.z = grup.position.z; d.hal = B.faz === 'kucak' ? (B.duygu === 'sakin' ? 'kucakta' : B.duygu) : B.faz;
    }, ic: { B: B, K: K, KL: KL, get KOKK() { return KOKK; } }
  });
  var kmP = null, kmD = null, kmd = null;
  DV.modul('yavru_son', { guncelle: function (dt, t, c) {
    var k = c && c.kamera; if (k && dt > 0) { if (!kmP) { kmP = new THREE.Vector3().copy(k.position); kmD = new THREE.Vector3(); kmd = new THREE.Vector3(); k.getWorldDirection(kmD); } k.getWorldDirection(kmd);
      if ((kmP.distanceTo(k.position) > 1.6 || kmd.dot(kmD) < 0.975) && B.faz === 'kucak' && B.zipK >= 0.45) { B.isin = true; B.susW = DV.kamera && DV.kamera.ad === 'yuva_son' ? 1 : 0; } kmP.copy(k.position); kmD.copy(kmd); } /* çekim kesilince kucaktaki duruş da aynı karede yerine oturur */
    if (B.isin && dt > 0 && govde) { DV.moduller.yavru.guncelle(1e-4); grup.updateMatrixWorld(true); B.isin = false; } } }); // ışınlanma kesmeyle aynı karede görünür
  DV.yavru.basYeri = function (v) { if (K.bas && B.faz !== 'yumurta') return K.bas.getWorldPosition(v); return v.set(ENG.x, ENG.y + 0.3, ENG.z); };
})();
/* SIÇRAMA YUTUCU (ortak yardımcı; sahibi: kovalayan). Klip geçişi, birden sıfırlanan ek hareket ya da ışınlama bir karede sıçrama doğurursa farkı alır,
   görünen pozu olduğu yerden sürdürüp farkı yaya bağlı olarak ~0,3 sn'de eritir. Hedef hareketin kendisine dokunmaz; sıçrama yoksa hiçbir etkisi yoktur.
   var s = DV.yumusatici(kemikler, {esik: rad, w: hız}); her kare poz bittikten sonra s.adim(dt, sifirla) · var k = DV.yumusakKok({yer: m, don: rad}); k.adim(grup, dt, sifirla)
   Karıştırıcı değişmeyen kemiği yeniden yazmaz: mixer.update'ten ÖNCE s.geri() çağır (ya da ham pozu kendin geri yükle), yoksa fark birikir. */
(function () {
  'use strict';
  if (DV.yumusatici) return; var A, B, C;
  function hazir() { if (!A) { A = new THREE.Quaternion(); B = new THREE.Quaternion(); C = new THREE.Quaternion(); } }
  function ust(q, x, y, z) { var a = Math.sqrt(x * x + y * y + z * z), s = a < 1e-6 ? 0.5 : Math.sin(a / 2) / a; return q.set(x * s, y * s, z * s, Math.cos(a / 2)); }
  function log(q, D, i) { var f = q.w < 0 ? -1 : 1, x = q.x * f, y = q.y * f, z = q.z * f, s = Math.sqrt(x * x + y * y + z * z), k = s < 1e-6 ? 2 : 2 * Math.atan2(s, q.w * f) / s; D[i] = x * k; D[i + 1] = y * k; D[i + 2] = z * k; }
  function yay(o, v, i, w, dt) { var e = Math.exp(-w * dt), j; for (var n = i; n < i + 3; n++) { j = v[n] + w * o[n]; o[n] = (o[n] + j * dt) * e; v[n] = (v[n] - w * j * dt) * e; } }
  DV.yumusatici = function (K, s) {
    hazir(); s = s || {}; var n = K.length, qp = new Float32Array(n * 4), hz = new Float32Array(n * 3), of = new Float32Array(n * 3), ov = new Float32Array(n * 3), r = new Float32Array(3), ES = new Float32Array(n).fill(s.esik || 0.08), ilk = true, S = { sayi: 0, kim: null, adim: adim, geri: function () { if (!ilk) for (var i = 0; i < n; i++) K[i].quaternion.fromArray(qp, i * 4); } }; if (s.esikler) for (var e = 0; e < n; e++) ES[e] = s.esikler(K[e].name);
    function adim(dt, sifirla) {
      if (dt <= 0) return; if (dt < 0.002) sifirla = true; var kk = Math.min(6, Math.max(1, dt * dt * 3600)), w = s.w || 13, i, q, a, b, x, y, z;
      for (i = 0; i < n; i++) {
        q = K[i].quaternion; a = i * 3; b = i * 4;
        if (ilk || sifirla) { of[a] = of[a + 1] = of[a + 2] = ov[a] = ov[a + 1] = ov[a + 2] = hz[a] = hz[a + 1] = hz[a + 2] = 0; q.toArray(qp, b); continue; }
        A.fromArray(qp, b); B.copy(A).invert().multiply(q); log(B, r, 0); x = r[0] - hz[a] * dt; y = r[1] - hz[a + 1] * dt; z = r[2] - hz[a + 2] * dt; var J = Math.sqrt(x * x + y * y + z * z);
        var es = ES[i] * kk, k = J > es ? 1 - es / J : 0; hz[a] += x * (1 - k) / dt; hz[a + 1] += y * (1 - k) / dt; hz[a + 2] += z * (1 - k) / dt; // ivmesi sınırı aşan kısım farka yazılır
        if (k > 0) { C.copy(q).invert().multiply(A).multiply(ust(B, hz[a] * dt, hz[a + 1] * dt, hz[a + 2] * dt)).multiply(ust(B, of[a], of[a + 1], of[a + 2])); log(C, of, a); S.sayi++; if (S.kim) S.kim(K[i].name, J); }
        q.toArray(qp, b); if (of[a] || of[a + 1] || of[a + 2]) { yay(of, ov, a, w, dt); if (Math.abs(of[a]) + Math.abs(of[a + 1]) + Math.abs(of[a + 2]) < 1e-4) of[a] = of[a + 1] = of[a + 2] = ov[a] = ov[a + 1] = ov[a + 2] = 0; else q.multiply(ust(B, of[a], of[a + 1], of[a + 2])); }
      }
      ilk = false;
    }
    return S;
  };
  DV.yumusakKok = function (s) {
    hazir(); s = s || {}; var yp = new Float32Array(3), yh = new Float32Array(3), of = new Float32Array(3), ov = new Float32Array(3), w = 8, ilk = true, vekil = { name: 'kok', quaternion: null }, don = DV.yumusatici([vekil], { esik: s.don || 0.08, w: s.donW || 8 }), S = { of: of, sayi: 0, adim: adim, birak: birak };
    function birak(g) { if (g) { g.position.x -= of[0]; g.position.y -= of[1]; g.position.z -= of[2]; } of[0] = of[1] = of[2] = ov[0] = ov[1] = ov[2] = 0; } // kamera kesti: fark hemen bırakılır
    function adim(g, dt, sifirla) {
      if (dt <= 0) return; if (dt < 0.002) sifirla = true; vekil.quaternion = g.quaternion; don.adim(dt, sifirla); var p = g.position, r0 = p.x - yp[0], r1 = p.y - yp[1], r2 = p.z - yp[2], es = (s.yer || 0.12) * Math.min(6, Math.max(1, dt * dt * 3600));
      yp[0] = p.x; yp[1] = p.y; yp[2] = p.z; if (ilk || sifirla) { ilk = false; birak(); yh[0] = yh[1] = yh[2] = 0; return; }
      var x = r0 - yh[0] * dt, y = r1 - yh[1] * dt, z = r2 - yh[2] * dt, J = Math.sqrt(x * x + y * y + z * z);
      var k = J > es ? 1 - es / J : 0; yh[0] += x * (1 - k) / dt; yh[1] += y * (1 - k) / dt; yh[2] += z * (1 - k) / dt;
      if (k > 0) { of[0] -= x * k; of[1] -= y * k; of[2] -= z * k; S.sayi++; w = Math.min(s.w || 8, (s.hiz || 9) * 2.7 / Math.max(0.1, Math.sqrt(of[0] * of[0] + of[1] * of[1] + of[2] * of[2]))); }
      if (of[0] || of[1] || of[2]) { yay(of, ov, 0, w, dt); if (Math.abs(of[0]) + Math.abs(of[1]) + Math.abs(of[2]) < 1e-3) birak(); p.x += of[0]; p.y += of[1]; p.z += of[2]; }
    }
    return S;
  };
})();
