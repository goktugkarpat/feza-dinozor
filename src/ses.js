/* Bütün sesler: efektler, orman, uyarlanan müzik, anlatıcı. Sahibi: ses ajanı.
   Dosyalar base64 paket (file:// altında da çalışır): sesler/efekt.js, ortam.js, anlatici.js, muzik_<tema>.js — hepsini bu modül kendisi yükler.
   ?sessiz : hiç ses bağlamı açılmaz.   ?seskayit : (yalnız test) hoparlöre bağlanmadan çalışır, DV.ses.olcum() ile dinlenir.
   2. tur sesleri (höööt, davul ayak, meyve/gökkuşağı) ve neşeli koşu müziği: tools/ses/yeni.py; yeni cümleler: tools/ses/anlatim.py.
   Dinlediği olaylar: SPEC2 §6 +  SPEC'tekiler + yumurtaCatirti, siyrildi, sicrat, kayma, kaymaIz, trexSes{gidik,derin}, sesAyar, durakla, devam, basla, yeniden, baslikaDon. */
(function () {
  'use strict';
  var kis = DV.kis, yum = DV.yum, D = DV.durum, KAYIT = /[?&]seskayit/.test(location.search), KAPALI = DV.ayar.sessiz && !KAYIT;
  var AC = window.AudioContext || window.webkitAudioContext, PAY = 0.15; // paketle.py ile aynı
  var c = null, N = {}, tampon = {}, bas = {}, ses = [], don = {}, soz = { n: null, bitis: 0, bekle: null }, acik = true, durdu = false, kilitli = true, sonGece = {}, sonSec = {}, bozuk = { t: 0, ct: 0 };
  try { acik = localStorage.getItem('feza-dinozor-ses') !== '0'; } catch (e) { }

  /* ---------- dosyalar ---------- */
  function yukle(ad) { return new Promise(function (r) { var s = document.createElement('script'); s.src = 'sesler/' + ad + '.js'; s.onload = function () { r(true); }; s.onerror = function () { r(false); }; document.head.appendChild(s); }); }
  function bayt(b) { var i = atob(b), u = new Uint8Array(i.length); for (var k = 0; k < u.length; k++) u[k] = i.charCodeAt(k); return u.buffer; }
  /* bellek: her şey 24 kHz çözülür, stereo döngüler tek kanala indirilir (iPad'de toplam ~50 MB) */
  var az = null;
  function tekKanal(b) { if (!b || b.numberOfChannels < 2) return b; try { var n = b.length, m = c.createBuffer(1, n, b.sampleRate), y = m.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1); for (var i = 0; i < n; i++) y[i] = (l[i] + r[i]) * 0.5; return m; } catch (e) { return b; } }
  function coz(buf) { return new Promise(function (r) { try { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (O && !az) az = new O(1, 1, 24000); var tamam = function (b) { r(tekKanal(b)); }, p = (az || c).decodeAudioData(buf, tamam, function () { r(null); }); if (p && p.catch) p.catch(function () { r(null); }); } catch (e) { r(null); } }); }
  function ara(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* mp3 başındaki boşluğu atla: adım sesleri tam zamanında çıksın */
  function baslangic(b) { var x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * 0.12 | 0); for (var i = 0; i < n; i++) if (x[i] > 0.0012 || x[i] < -0.0012) return Math.max(0, i / b.sampleRate - 0.002); return 0; }
  async function cozHepsi(kaynak, onek, dongu) {
    var L = Object.keys(kaynak), N6 = dongu ? 1 : 6; // büyük döngüler sırayla, aralıklı
    for (var i = 0; i < L.length; i += N6) { if (dongu) await ara(60); await Promise.all(L.slice(i, i + N6).map(async function (ad) {
      var k = kaynak[ad]; if (tampon[onek + ad]) return; var b = await coz(bayt(k.b || k)); if (!b) return; tampon[onek + ad] = b; bas[onek + ad] = dongu ? PAY : baslangic(b); if (k.b) k.b = null; else kaynak[ad] = '';
    })); }
  }

  /* ---------- ses yolu ----------
     efekt+trex+ortam → [kütük süzgeci] → ana; müzik ve anlatıcı doğrudan; hepsi → sıkıştırıcı → çıkış */
  function K(g, hedef) { var n = c.createGain(); n.gain.value = g; if (hedef) n.connect(hedef); return n; }
  function yankiIR(sure, tiz, on) { var n = c.sampleRate * sure | 0, b = c.createBuffer(2, n, c.sampleRate), r = DV.rasgele(31 + on * 1000 | 0); for (var k = 0; k < 2; k++) { var x = b.getChannelData(k), s = 0; for (var i = 0; i < n; i++) { var t = i / c.sampleRate, a = Math.exp(-6.5 * t / sure) * kis(t / on, 0, 1); s += (r() * 2 - 1 - s) * tiz; x[i] = s * a; } for (var j = 0; j < 14; j++) { var p = (on + r() * sure * 0.4) * c.sampleRate | 0; x[p] += (r() < 0.5 ? -1 : 1) * 0.5 * (1 - j / 16); } } return b; }
  function kur1() {
    c = KAYIT ? new OfflineAC() : new AC({ latencyHint: 'interactive' });
    N = {}; N.cikis = K(acik ? 1 : 0, null); var sk = c.createDynamicsCompressor(); sk.threshold.value = -9; sk.knee.value = 8; sk.ratio.value = 3.5; sk.attack.value = 0.004; sk.release.value = 0.16;
    var son = K(0.78, null); sk.connect(son); son.connect(N.cikis); N.sk = sk;
    if (KAYIT) { N.olc = c.createAnalyser(); N.olc.fftSize = 32768; N.cikis.connect(N.olc); N.kay = c.createMediaStreamDestination(); N.cikis.connect(N.kay); } else N.cikis.connect(c.destination);
    N.dunya = c.createBiquadFilter(); N.dunya.type = 'lowpass'; N.dunya.frequency.value = 18000; N.dunya.Q.value = 0.3; N.dunya.connect(sk);  // kütük içindeyken dışarısı boğuk
    N.ic = K(1, sk);                                                    // Feza, yavru, düğme: hep net
    N.trex = K(1, N.dunya); N.ortam = K(1, N.dunya); N.dis = K(1, N.dunya);
    N.bas = c.createBiquadFilter(); N.bas.type = 'lowshelf'; N.bas.frequency.value = 160; N.bas.gain.value = 0; N.bas.connect(sk); N.muzik = K(0.74, N.bas); N.muzikKis = K(1, N.muzik); N.soz = K(1.35, sk);
    var o = c.createConvolver(); o.buffer = yankiIR(1.5, 0.28, 0.03); N.orman = K(0.20, o); o.connect(K(1, N.dunya));
    var t = c.createConvolver(); t.buffer = yankiIR(0.42, 0.42, 0.006); N.tup = K(0, t); t.connect(K(1, sk)); N.trex.connect(N.orman); N.ic.connect(N.tup);
    c.onstatechange = function () { if (c.state === 'running') kilitli = false; };
  }
  function OfflineAC() { return new AC(); }

  /* ---------- tek seferlik sesler ---------- */
  var kul = { x: 0, y: 0, z: 0, sx: 1, sz: 0 };
  function kulak() { var k = DV.ctx && DV.ctx.kamera; if (!k) return; var e = k.matrixWorld.elements, o = D.oyuncu; kul.sx = e[0]; kul.sz = e[2]; kul.x = e[12] * 0.35 + o.x * 0.65; kul.y = e[13] * 0.35 + o.y * 0.65; kul.z = e[14] * 0.35 + o.z * 0.65; } // kulak, Feza ile kamera arasında
  var U = { u: 0, pan: 0 };
  function uzaklik(p) { var dx = p.x - kul.x, dy = (p.y || 0) - kul.y, dz = p.z - kul.z, u = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01; U.u = u; U.pan = kis((dx * kul.sx + dz * kul.sz) / Math.max(u, 2.5), -1, 1) * 0.72; return U; }
  /* cal('ot', {p:{x,y,z}, kaz, hiz, gecik, yol, yakin, ara}) — ad + 1..n çeşitlerinden birini seçer */
  function sec(ad) { if (tampon[ad]) return ad; var n = 0; while (tampon[ad + (n + 1)]) n++; if (!n) return null; var i = 1 + (Math.random() * n | 0); if (n > 1 && i === sonSec[ad]) i = i % n + 1; sonSec[ad] = i; return ad + i; }
  function cal(ad, o) {
    if (!c || !acik || durdu || c.state !== 'running') return null; o = o || {};
    var t = c.currentTime; if (o.ara && t - (sonGece[ad] || -9) < o.ara) return null; sonGece[ad] = t;
    var a = sec(ad); if (!a) return null; var g = o.kaz === undefined ? 1 : o.kaz, pan = o.pan || 0, tiz = o.tiz || 0;
    if (o.p) { var y = uzaklik(o.p), r = o.yakin || 4; g *= Math.pow(r / Math.max(r, y.u), o.dusus || 1); pan = y.pan; if (!tiz && y.u > r * 2) tiz = 14000 / (1 + y.u / 14); if (g < 0.012) return null; }
    if (ses.length > 26) { var e = ses.shift(); try { e.stop(); } catch (x) { } }
    var s = c.createBufferSource(), k = c.createGain(), son = k; s.buffer = tampon[a]; s.playbackRate.value = (o.hiz || 1) * (o.sabit ? 1 : 0.96 + Math.random() * 0.08); k.gain.value = g; s.connect(k);
    if (tiz) { var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(300, tiz); son.connect(f); son = f; }
    if (pan && c.createStereoPanner) { var q = c.createStereoPanner(); q.pan.value = pan; son.connect(q); son = q; }
    son.connect(N[o.yol || 'dis']); s.start(t + (o.gecik || 0), bas[a] || 0); s.kaz = k; ses.push(s); s.onended = function () { var i = ses.indexOf(s); if (i >= 0) ses.splice(i, 1); son.disconnect(); }; return s;
  }
  function yaklasP(param, v, sn) { param.setTargetAtTime(v, c.currentTime, sn); }

  /* ---------- sürekli sesler (orman, su, rüzgâr, kayma) ---------- */
  function dongu(ad, v, sn) {
    var d = don[ad]; if (!d) { if (v < 0.004 || !tampon[ad]) return; d = don[ad] = { v: -1 }; var s = d.s = c.createBufferSource(); s.buffer = tampon[ad]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + SURE[ad]; d.k = K(0, N[ad === 'kayma' ? 'dis' : 'ortam']); s.connect(d.k); s.start(0, PAY + Math.random() * SURE[ad]); }
    if (Math.abs(d.v - v) < 0.004 && (v > 0.004 || d.v === v)) return; d.v = v; yaklasP(d.k.gain, v, sn || 0.6);
    if (v < 0.004) { var x = d; setTimeout(function () { if (don[ad] === x && x.v < 0.004) { delete don[ad]; try { x.s.stop(); x.k.disconnect(); } catch (e) { } } }, (sn || 0.6) * 6000); }
  }
  var SURE = {};

  /* ---------- müzik: tema = eşzamanlı katmanlar; geçiş ölçü başında ---------- */
  var KATMAN = { kesif: ['kesif_a', 'kesif_b'], kovala: ['kovala_1', 'kovala_2', 'kovala_3'], gizli: ['gizli_a', 'gizli_b'], kaydirak: ['kaydirak_a'], final: ['final_a'], uzun: ['uzun_a', 'uzun_b'], ucbin: ['ucbin_a', 'ucbin_b'] };
  var MZ = { tema: null, ist: null, calan: null, dosya: {}, ham: {}, coz: {}, seviye: {} };
  function muzikDosya(t) { return MZ.dosya[t] || (MZ.dosya[t] = yukle('muzik_' + t)); }
  /* dosyayı okuyup mp3 baytına çevirmek ana iş parçacığında: başlıkta yapılır, oyunda yalnız (arka planda) çözme kalır */
  function muzikHam(t) { return MZ.ham[t] || (MZ.ham[t] = muzikDosya(t).then(function () { var M = window.SES_MUZIK || {}; KATMAN[t].forEach(function (ad) { if (M[ad] && M[ad].b) { M[ad].u = bayt(M[ad].b); M[ad].b = null; } }); })); }
  function muzikHazirla(t) { // yalnız gerekince çöz; bellek az kalsın
    if (!t || MZ.coz[t]) return MZ.coz[t]; return MZ.coz[t] = muzikHam(t).then(async function () { var M = window.SES_MUZIK || {}; for (var ad of KATMAN[t]) if (M[ad] && M[ad].u && !tampon[ad]) { var b = await coz(M[ad].u.slice(0)); if (b) { tampon[ad] = b; SURE[ad] = M[ad].s; } } return !!tampon[KATMAN[t][0]]; });
  }
  function muzikBirak(t) { if (!MZ.coz[t] || (MZ.calan && MZ.calan.tema === t) || MZ.tema === t) return; delete MZ.coz[t]; KATMAN[t].forEach(function (a) { delete tampon[a]; }); }
  function muzik(tema, o) {
    o = o || {}; if (MZ.tema === tema) return; MZ.tema = tema; MZ.ist = { tema: tema, acele: o.acele, gecik: o.gecik || 0, sonus: o.sonus }; if (!c) return;
    if (!tema) { sustur(o.sonus || 0.8, 0); return; }
    muzikHazirla(tema).then(function (var_) { if (var_ && MZ.tema === tema) basla(tema, o); });
  }
  function olcuBasi(acele) { // çalan temanın sonraki ölçü (ya da vuruş) anı
    var x = MZ.calan, t = c.currentTime; if (!x || x.t0 > t) return t + 0.06; var b = x.olcu / (acele ? 4 : 1), n = Math.ceil((t + 0.05 - x.t0) / b); return x.t0 + n * b; }
  function sustur(sn, t) { var x = MZ.calan; if (!x) return; MZ.calan = null; t = t || c.currentTime; x.ana.gain.setTargetAtTime(0, t, sn / 3); x.s.forEach(function (s) { try { s.stop(t + sn * 2.2); } catch (e) { } }); setTimeout(function () { x.ana.disconnect(); }, (t - c.currentTime + sn * 2.4) * 1000 + 200); }
  function basla(tema, o) {
    var t0 = MZ.calan ? olcuBasi(o.acele) : c.currentTime + 0.05 + (o.gecik || 0), M = window.SES_MUZIK, L = KATMAN[tema].filter(function (a) { return tampon[a]; });
    if (MZ.calan) sustur(o.acele ? 0.35 : 0.9, t0); var x = { tema: tema, t0: t0, olcu: M[L[0]].olcu, ana: K(0.0001, N.muzikKis), s: [], k: {} };
    x.ana.gain.setValueAtTime(o.giris ? 0.0001 : 1, t0); if (o.giris) x.ana.gain.linearRampToValueAtTime(1, t0 + o.giris);
    L.forEach(function (a) { var s = c.createBufferSource(), k = K(MZ.seviye[a] === undefined ? 0 : MZ.seviye[a], x.ana); s.buffer = tampon[a]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + SURE[a]; s.connect(k); s.start(t0, PAY); x.s.push(s); x.k[a] = k; }); MZ.calan = x;
  }
  function katman(ad, v, sn) { if (Math.abs((MZ.seviye[ad] === undefined ? -1 : MZ.seviye[ad]) - v) < 0.015) return; MZ.seviye[ad] = v; var x = MZ.calan; if (x && x.k[ad]) yaklasP(x.k[ad].gain, v, sn || 0.5); }

  /* ---------- anlatıcı ---------- */
  /* bütün sözler aynı yükseklikte: sessizlik dışı RMS -16 dB'ye getirilir (kayıtlar -18…-15) */
  var SD = {};
  function sozDuzey(ad, b) {
    if (SD[ad]) return SD[ad]; var x = b.getChannelData(0), n = b.sampleRate * 0.05 | 0, e = [], en = 0, t = 0, say = 0;
    for (var i = 0; i + n <= x.length; i += n) { var q = 0; for (var j = i; j < i + n; j += 2) q += x[j] * x[j]; q /= n / 2; e.push(q); if (q > en) en = q; }
    e.forEach(function (q) { if (q > en * 0.003) { t += q; say++; } });
    return SD[ad] = say ? kis(Math.pow(10, -16 / 20) / Math.sqrt(t / say), 0.8, 1.25) : 1;
  }
  /* konuşurken efektler ve orman geri çekilir: söz hep üstte */
  var efSon = false;
  function efKis(k) { if (efSon === k) return; efSon = k; var sn = k ? 0.05 : 0.3; yaklasP(N.ic.gain, k ? 0.24 : 1, sn); yaklasP(N.trex.gain, k ? 0.2 : 1, sn); yaklasP(N.dis.gain, k ? 0.3 : 1, sn); yaklasP(N.ortam.gain, k ? 0.5 : 1, sn); }
  function soyle(ad) {
    if (!c || !acik || c.state !== 'running') return; if (!tampon['s:' + ad] && tampon['s:' + ad + '1']) { var i = 1 + (Math.random() * 3 | 0); if (i === sonSec.soz) i = i % 3 + 1; sonSec.soz = i; if (tampon['s:' + ad + i]) ad += i; else ad += 1; } // 'ovgu' → ovgu1..3
    var b = tampon['s:' + ad]; if (!b) { console.warn('[ses] cümle yok: ' + ad); return; }
    var t = c.currentTime; if (soz.n && soz.bitis > t) { var e = soz.n; e.k.gain.setTargetAtTime(0, t, 0.03); try { e.s.stop(t + 0.15); } catch (x) { } }
    var s = c.createBufferSource(), k = K(sozDuzey(ad, b), N.soz); s.buffer = b; efKis(true); s.connect(k); var t1 = t + (soz.bitis > t ? 0.16 : 0.02); s.start(t1); soz.n = { s: s, k: k }; soz.bitis = t1 + b.duration; kisma(0.2, 0.05);
  }
  function kisma(v, sn) { yaklasP(N.muzikKis.gain, v, sn); N.kis = v; }

  /* ---------- açma / kesinti / arka plan ---------- */
  function uyan() {
    if (!c || KAPALI) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } // iPad sessiz modunda da duyulsun
    if (acik && !durdu && c.state !== 'running') c.resume().catch(function () { });
    if (kilitli) { try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 64, 22050); s.connect(c.destination); s.start(0); } catch (e) { } }
  }
  function yenidenKur() { // iOS'ta bağlam takılı kalırsa: yenisini aç, çözülmüş sesler aynen kullanılır
    var tema = MZ.tema, eski = c; try { eski.onstatechange = null; eski.close(); } catch (e) { } don = {}; ses = []; soz.n = null; soz.bitis = 0; MZ.calan = null; kur1(); uyan(); if (tema) { MZ.tema = null; muzik(tema, { giris: 1 }); }
  }
  function bekci() { // çalışıyor görünüp zamanı ilerlemeyen bağlamı yakala
    if (!c || !acik || durdu || document.hidden) { bozuk.t = 0; return; } var ct = c.currentTime;
    if (c.state === 'running' && ct === bozuk.ct) { if (++bozuk.t > 3) { bozuk.t = 0; yenidenKur(); } } else { bozuk.t = 0; if (c.state !== 'running' && !kilitli) c.resume().catch(function () { }); } bozuk.ct = ct;
  }
  function gecerli() { if (!c) return; var ac = acik && !durdu; yaklasP(N.cikis.gain, ac ? 1 : 0, ac ? 0.12 : 0.05); clearTimeout(gecerli.z); if (ac) uyan(); else gecerli.z = setTimeout(function () { if (c && (!acik || durdu) && c.state === 'running') c.suspend().catch(function () { }); }, 260); }

  /* ---------- kare: ortam ve müzik yönetmeni (saniyede 10 kez) ---------- */
  var Yn = { sayac: 0, sus: 0, kus: 1, kayiyor: false, kayHiz: 0, uzunT: 6, gordu: 0, gorduT: 0, civT: 0, sonAn: '' }, NP = { x: 0, y: 36, z: -532 }, SP = { x: 0, y: 0, z: 0 };
  function guncelle(dt) {
    if (!c) return; Yn.sayac += dt; Yn.sus -= dt; if (Yn.sayac < 0.1) return; var h = Yn.sayac; Yn.sayac = 0; if (c.state !== 'running') return; kulak();
    var m = D.oyuncu.m, an = D.an, ic = an === 'kutuk' && m > 345.5 && m < 364.5, teh = kis(D.trex.tehdit || 0, 0, 1), kov = D.mod === 'kovalamaca';
    /* kuşlar: T. rex yaklaştıkça susar */
    var kus = an === 'baslik' || an === 'yumurta' ? 1 : an === 'isaret' ? 0.75 * (1 - yum(62, 84, m)) : an === 'egrelti' ? 0.45 * (1 - teh) : an === 'kaydirak' ? 0.5 : 0; if (Yn.sus > 0) kus *= 0.08; Yn.kus += (kus - Yn.kus) * Math.min(1, h * (kus < Yn.kus ? 3.2 : 0.35));
    dongu('sabah', Yn.kus, 0.25); dongu('aksam', an === 'yuva' ? (D.trex.hal && Yn.sevgi ? 1 : 0.25) : 0, 1.2);
    dongu('ruzgar', Yn.bin && Yn.bin.faz === 'ust' ? 1 : an === 'isaret' ? 0.5 * (1 - 0.6 * yum(62, 84, m)) : an === 'yumurta' || an === 'baslik' ? 0.5 : an === 'kutuk' ? 0.3 : 0.6, 1);
    NP.x = DV.yol.egri(532); NP.z = -kis(m, 519, 545); var u = Math.max(0, Math.hypot(NP.x - kul.x, NP.z - kul.z) - 9); dongu('nehir', u < 60 ? 0.7 / (1 + u / 11) : 0, 0.4);
    var sm = kis(m, 566, 662), un = Math.abs(m - sm); dongu('selale', m > 480 && m < 760 ? 0.5 / (1 + un / 15) * (m < 566 ? 0.9 : 1) : 0, 0.5);
    dongu('kayma', Yn.kayiyor ? 0.55 + 0.45 * kis(D.oyuncu.hiz / 12, 0, 1) : 0, 0.12);
    /* kütük içi */
    if (ic !== Yn.ic) { Yn.ic = ic; yaklasP(N.dunya.frequency, ic ? 850 : 18000, 0.25); yaklasP(N.tup.gain, ic ? 0.55 : 0, 0.2); }
    /* uzun boyunluların uzak şarkısı */
    if (an === 'egrelti' && D.mod === 'gizlilik' && (Yn.uzunT -= h) < 0) { Yn.uzunT = 11 + Math.random() * 7; cal('uzunboyun', { pan: Math.random() < 0.5 ? -0.6 : 0.6, kaz: 0.9, yol: 'ortam' }); }
    /* binekler (SPEC3 B2-B3) ve heykel oyunu */
    var bn = Yn.bin; if (bn && ((bn.ad === 'uzunboyun' && (m > 600 || m < 440)) || an === 'yuva' || an === 'baslik')) bn = Yn.bin = null;
    var biniyor = bn && bn.faz !== 'bekle', hey = an === 'egrelti' ? (D.heykel && D.heykel.faz) || Yn.hey : null;
    if (hey === 'bak' && (Yn.donT -= h) < 0) { Yn.donT = 0.75; cal((Yn.donS = !Yn.donS) ? 'donTik' : 'kalpTik', { yol: 'ic', sabit: true }); }
    if (biniyor && bn.ad === 'ucboynuz') { var bk = DV.dostlar && DV.dostlar.binek, hz = bk && bk.hiz !== undefined ? bk.hiz : D.oyuncu.hiz; if (hz > 1 && (Yn.nalT -= h) < 0) { Yn.nalT = 0.4; cal('dortnal', { yol: 'ic', kaz: 0.9 }); } }
    /* T. rex yaklaştıkça koşu müziği hafif hızlanır, bas yükselir (heyecan); açılınca rahatlar */
    if (MZ.calan && MZ.calan.tema === 'kovala') { var ara = D.trex.ara === undefined ? D.trex.mesafe : D.trex.ara, ya = kov ? 1 - yum(2.5, 9, ara === undefined ? 99 : ara) : 0; MZ.calan.s.forEach(function (s) { yaklasP(s.playbackRate, 1 + 0.07 * ya, 0.8); }); yaklasP(N.bas.gain, 6 * ya, 0.6); }
    /* müzik */
    var son = D.basladi || an !== 'baslik';
    if (!son) { muzik('kesif', { giris: 2 }); katman('kesif_a', 0.75); katman('kesif_b', 0); }
    else if (biniyor && bn.ad === 'uzunboyun') { muzik('uzun', { gecik: 0.1, giris: 1.2 }); katman('uzun_a', bn.faz === 'ust' ? 1.35 : 1, 0.8); katman('uzun_b', bn.faz === 'yuksel' ? 1.1 : bn.faz === 'ust' ? 1.45 : bn.faz === 'in' ? 0.5 : 0.1, bn.faz === 'yuksel' ? 1.6 : 0.8); }
    else if (biniyor && bn.ad === 'ucboynuz') { muzik('ucbin', { acele: true }); katman('ucbin_a', 1, 0.3); katman('ucbin_b', 1, 0.3); }
    else if (an === 'yumurta' || (an === 'isaret' && m < 63 && !Yn.gumledi)) { muzik('kesif', { giris: 0.5 }); katman('kesif_a', 0.9); katman('kesif_b', D.oyuncu.kucakta ? 0.9 : m > 14 ? 0.35 : 0, 1); }
    else if (an === 'isaret') { muzik('gizli', { gecik: 1.2, giris: 1 }); katman('gizli_a', D.mod === 'sahne' && m > 88 ? 0 : 0.7, 0.8); katman('gizli_b', 0.2, 0.8); }
    else if (kov) { muzik('kovala', { acele: true }); // aynı döngü yormasın: her turda katman dizilişi değişir
      var x = MZ.calan, dz = [[1, 1, 1], [1, 0.9, 0.2], [0.85, 0.35, 1], [1, 1, 0.7]][x && x.tema === 'kovala' ? Math.max(0, Math.floor((c.currentTime - x.t0) / (x.olcu * 16))) % 4 : 0];
      katman('kovala_1', dz[0], 0.4); katman('kovala_2', dz[1], 0.6); katman('kovala_3', dz[2], 0.7); }
    else if (an === 'kacis1' || an === 'kacis2' || an === 'sonkosu') { if (MZ.tema === 'kovala') { katman('kovala_3', 0.5, 0.3); katman('kovala_2', 0.7, 0.3); katman('kovala_1', 0.7, 0.3); } }
    else if (an === 'kutuk') { muzik('gizli', { gecik: 0.3 }); katman('gizli_a', 0.7); katman('gizli_b', 0.6, 0.6); }
    else if (an === 'egrelti') { muzik('gizli'); var g = Yn.gordu = Math.max(0, Yn.gordu - h * 0.4); katman('gizli_a', 0.95, 0.8); katman('gizli_b', 0.5 + 0.5 * kis(g * 1.5, 0, 1), 0.5); } // tıpış tıpış, komik
    else if (an === 'kaydirak') { muzik('kaydirak', { acele: true }); katman('kaydirak_a', 1, 0.2); }
    else if (an === 'yuva') { if (Yn.sevgi) { muzik('final', { gecik: 0.4, giris: 1.2 }); katman('final_a', 1); } else muzik(null, { sonus: 2.2 }); }
    if (an !== Yn.sonAn) { Yn.sonAn = an; onden(an); }
    var hedef = soz.bitis > c.currentTime ? 0.2 : Yn.sakin > c.currentTime ? 0.3 : 1; if (Yn.trexKis > c.currentTime) hedef = Math.min(hedef, 0.42); if (hey === 'uyari') hedef = 0.14; else if (hey === 'bak') hedef = 0; // heykel: müzik susar
    efKis(soz.bitis > c.currentTime);
    if (Yn.kasiT !== null && Yn.kasiT !== undefined) { var kt = c.currentTime - Yn.kasiT; if (an !== 'egrelti' || kt > 4.6) Yn.kasiT = null; else if (kt > 1) cal('kasi', { p: T(), yakin: 18, dusus: 0.4, yol: 'trex', ara: 0.75 }); }
    if (N.kis !== hedef) kisma(hedef, hedef === 0 ? 0.12 : hedef < 1 ? 0.06 : 0.45);
  }
  /* sıradaki temayı önceden çöz, geride kalanı bellekten at */
  function onden(an) {
    var S = { baslik: ['kesif', 'gizli'], yumurta: ['kesif', 'gizli'], isaret: ['gizli', 'kovala'], kacis1: ['kovala', 'gizli'], kutuk: ['gizli', 'kovala'], egrelti: ['gizli', 'kovala'], kacis2: ['kovala', 'uzun', 'kaydirak'], kaydirak: ['kaydirak', 'ucbin', 'kovala'], sonkosu: ['ucbin', 'kovala', 'final'], yuva: ['final', 'kesif'] }[an] || [];
    S.forEach(muzikHazirla); setTimeout(function () { Object.keys(MZ.coz).forEach(function (t) { if (S.indexOf(t) < 0) muzikBirak(t); }); }, 6000);
  }

  /* ---------- olaylar ---------- */
  function T() { var t = D.trex, b = t.bas; return b && b.x !== undefined ? b : { x: t.x, y: t.y + 3.5, z: t.z }; }
  function trexZemin(p) { var m = -p.z; if (m > 520 && m < 544) return 'devsu'; for (var i = 0, E = DV.yol.ENGEL; i < E.length; i++) { var e = E[i]; if ((e.tur === 'camur' || e.tur === 'birikinti') && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.8) return e.tur === 'camur' ? 'devcamur' : 'devsu'; } return 'dev'; }
  function bagla() {
    var on = DV.on;
    on('trexAdim', function (v) {
      kulak(); var g = kis(v.guc || 1, 0.2, 1.4), y = uzaklik(v), u = y.u, pan = y.pan;
      if (v.uzak) { Yn.sus = 4; Yn.gumledi = true; cal('devuzak', { pan: pan * 0.7, kaz: 0.55 + 0.6 * g, yol: 'trex' }); if (g > 0.5) cal('yaprak', { p: v, yakin: 14, kaz: 0.25 }); return; }
      if (D.mod === 'kovalamaca' || D.mod === 'kayma') { /* peşimizde: yumuşak, ritmik "güm güm"; düzey aradan (m); kamera geriye bakarken biraz artar */
        var ara = D.trex.ara === undefined ? D.trex.mesafe : D.trex.ara, km = DV.ctx && DV.ctx.kamera, geri = km && km.matrixWorld.elements[10] < -0.25, t = c ? c.currentTime : 0;
        if (t - (Yn.gumT || -9) < 0.3) return; Yn.gumT = t; Yn.gumS = !Yn.gumS;
        cal(trexZemin(v), { pan: pan * 0.6, kaz: kis(0.92 - (kis(ara === undefined ? 12 : ara, 2, 30) - 3) * 0.028, 0.34, 0.92) * (geri ? 1.3 : 1) * (Yn.gumS ? 1 : 0.8), hiz: Yn.gumS ? 0.96 : 1.04, sabit: true, yol: 'trex' }); return; }
      var ya = yum(34, 12, u); cal(trexZemin(v), { pan: pan, kaz: ya * Math.pow(9 / Math.max(9, u), 0.7) * (0.62 + 0.34 * g), yol: 'trex' }); if (ya < 0.9) cal('devuzak', { pan: pan, kaz: (1 - ya) * kis(40 / Math.max(u, 20), 0, 1.3) * g, yol: 'trex' });
    });
    /* yumuşak kükreme: gerçek bizon + timsah kaydı, kısık (ebeveyn, 23 Aralık 2026: "biraz kükreyebilir, o kadarlık olur") */
    on('kukreme', function (v) { kulak(); Yn.sus = 9; if (c && c.currentTime - (Yn.boruT || -9) < 2.2) return; Yn.boruT = c && c.currentTime; cal('kuslar', { gecik: v.uzak ? 0.9 : 0.45, kaz: v.uzak ? 0.4 : 0.45, yol: 'ortam', ara: 3 }); if (v.uzak) { cal('kukremeuzak', { sabit: true, pan: -0.25, kaz: 0.65, yol: 'trex' }); return; }
      var p = T(), y = uzaklik(p); Yn.trexKis = c ? c.currentTime + 1.3 : 0; cal(D.an === 'isaret' ? 'kukreme1' : 'kukreme', { pan: y.pan * 0.8, kaz: 0.62 * kis(Math.pow(10 / Math.max(10, y.u), 0.5), 0.55, 1), tiz: y.u > 22 ? 5200 : 0, yol: 'trex' }); });
    on('trexSes', function (v) {
      var p = T(), t = v.tur, o = { p: p, yakin: 9, dusus: 0.8, yol: 'trex' };
      if (t === 'hapsir') { o.gecik = 0.2; o.kaz = 1; o.sabit = true; cal('hapsir', o); cal('yaprak', { p: p, yakin: 10, kaz: 0.8, gecik: 0.34 }); }
      else if (t === 'gidik') { o.sabit = true; cal('hapsiral', o); } else if (t === 'derin') { o.hiz = 1.25; o.kaz = 1; cal('nefesal', o); } else if (t === 'nefes') { Yn.nef = !Yn.nef; o.kaz = D.an === 'kutuk' ? 1.7 : 1.2; o.ara = 0.7; cal('nefesver', o); if (D.mod === 'sahne' || D.an === 'yuva') { o = { p: p, yakin: 9, yol: 'trex', kaz: 0.9, gecik: 1.35 }; cal('nefesal', o); } }
      else { if (t === 'kokla') { o.gecik = 0.44; o.sabit = true; o.kaz = 1.2; } if (t === 'kokla') o.ara = 1.4; if (t === 'horla') { o.sabit = true; o.yakin = 16; o.ara = 3; } if (t === 'mirilti') { o.kaz = 0.85; o.yakin = 12; o.ara = 2; } cal(t, o); }
    });
    on('oyuncuAdim', function (v) { if (Yn.bin && Yn.bin.faz !== 'bekle') return; var z = v.zemin || 'ot', h = D.oyuncu.hiz || 0; cal(z, { yol: 'ic', kaz: (z === 'ot' ? 0.75 : 0.9) * (0.45 + 0.55 * kis(h / 6, 0, 1)) * (D.oyuncu.gizli ? 0.55 : 1), pan: (Yn.ad = !Yn.ad) ? 0.06 : -0.06, ara: 0.06 }); });
    on('zipla', function () { cal('zipla', { yol: 'ic' }); }); on('in', function () { cal('kon', { yol: 'ic', kaz: 0.8, ara: 0.12 }); });
    on('sicrat', function (v) { var g = v.guc || 0.5; if (g > 0.8) cal('su', { yol: 'ic', kaz: 1.1 * g, hiz: 0.82 }); });
    on('camur', function (v) { if (v.giris) cal('camur', { yol: 'ic', kaz: 1.1, hiz: 0.8 }); });
    on('siyrildi', function (v) { cal('yaprak', { p: v, yol: 'ic', kaz: 0.9, ara: 0.4 }); cal('odun', { yol: 'ic', kaz: 0.4 }); });
    on('kayma', function (v) { Yn.kayiyor = !!v.basla; if (v.basla) cal('camur', { yol: 'ic', kaz: 1.2, hiz: 0.75 }); else { cal('kon', { yol: 'ic' }); cal('su', { yol: 'ic', kaz: 0.9, hiz: 0.8 }); } });
    on('kaymaIz', function (v) { if (Math.abs(v.yan || 0) > 0.6) cal('camur', { yol: 'ic', kaz: 0.4, ara: 0.45, hiz: 1.1 }); });
    on('yakalandi', function () { Yn.yak = c ? c.currentTime : 0; });
    on('sahneIstek', function (v) { if (v.ad === 'hapsirik') cal('yuvarlan', { yol: 'ic', kaz: 1, gecik: 0.12, ara: 1 }); if (v.ad === 'yuva_kavusma') Yn.sevgi = true; if (v.ad === 'yuva_varis') Yn.sevgi = false; });
    on('kalkti', function () { cal('yaprak', { yol: 'ic', kaz: 0.5 }); });
    on('sikisti', function () { var p = T(); cal('dal', { p: p, yakin: 14, yol: 'dis' }); }); on('kurtuldu', function () { cal('dal', { p: T(), yakin: 14, yol: 'dis' }); });
    on('dal', function (v) { cal('dal', { p: v, yakin: 8, kaz: 0.85, ara: 0.25 }); cal('yaprak', { p: v, yakin: 8, kaz: 0.8, gecik: 0.12, ara: 0.25 }); });
    on('gordu', function (v) { Yn.gordu = Math.max(Yn.gordu, v.oran || 0); });
    on('yumurtaCatirti', function (v) { var g = v.guc || 0.5; cal(g >= 0.95 ? 'yumurta3' : g > 0.45 ? 'yumurta2' : 'yumurta1', { p: v, yakin: 6, yol: 'ic', sabit: false, ara: 0.25 }); });
    on('yavruSes', function (v) { var ku = D.oyuncu.kucakta, t = c ? c.currentTime : 0; if (v.tur === 'hapsir') { ic('hipsi', { ara: 0.5 }); return; } if (Math.abs(t - (Yn.susT || -9)) < 0.05) return; if (v.tur === 'sevin') { if (t - (Yn.sevT || -9) < 6) return; Yn.sevT = t; } cal(v.tur, { p: ku ? null : D.yavru, yakin: 7, yol: 'ic', kaz: ku ? 0.75 : 1, ara: 0.35 }); });

    /* meyve, gökkuşağı, mantar ve T. rex'in sakarlıkları */
    function ic(ad, o) { o = o || {}; o.yol = 'ic'; o.sabit = true; return cal(ad, o); }
    function trx(ad, o) { kulak(); o = o || {}; o.p = T(); o.yakin = 16; o.dusus = 0.5; o.yol = 'trex'; o.sabit = true; return cal(ad, o); }
    on('meyveAl', function () { ic('kemikAl', { ara: 0.2 }); }); // meyve = kocaman etli kemik (SPEC3 A)
    on('tasAl', function (v) { var n = kis(v.no | 0, 0, 6); ic('tasAl' + n); if (n === 6) { ic('fanfar', { gecik: 0.45 }); Yn.trexKis = c ? c.currentTime + 2.6 : 0; } });
    on('meyveAt', function (v) { ic('kemikUc'); trx('kemikKap', { gecik: kis((v && v.sure) || 0.95, 0.2, 2.5), ara: 0.5 }); }); on('meyveYer', function (v) { kulak(); cal('meyveYer', { p: v, yakin: 14, yol: 'ic' }); });
    on('trexYe', function (v) { if (v.basla) { Yn.yiyor = true; Yn.sapur = trx('kemikKemir', { ara: 1 }); } else if (Yn.yiyor) { Yn.yiyor = false; if (Yn.sapur) { try { Yn.sapur.stop(c.currentTime + 0.12); } catch (e) { } Yn.sapur = null; } trx('gegirti', { gecik: 0.3 }); } });
    on('surpriz', function (v) { if (v.tur === 'cicek' || v.tur === 'yumurta' || v.tur === 'yavru') ic('surp_' + v.tur, { ara: 0.5 }); });
    /* dokunmalı anlar */
    on('yumurtaTik', function (v) { ic('yumurtaTik' + kis(v.no | 0, 1, 3), { ara: 0.1 }); });
    on('besle', function (v) {
      var t = c ? c.currentTime : 0; Yn.besSeri = t - (Yn.besT || -9) < 6 ? Yn.besSeri + 1 : 1; Yn.besT = t; var s = v.sure || 0.6, n = Yn.besSeri, trex = v.kime === 'trex';
      ic('meyveAt', { kaz: 0.7 }); ic('ham' + (1 + n % 3), { gecik: s, hiz: trex ? 0.82 : 1.6, kaz: trex ? 1 : 0.8 }); ic('meyveAl' + Math.min(5, n), { gecik: s + 0.18, hiz: n > 5 ? Math.pow(2, Math.min(n - 5, 4) / 12) : 1 });
    });
    on('oksama', function (v) { var o = kis(v.oran || 0, 0, 1); ic('oksama', { ara: 1.2, kaz: 0.55 + 0.6 * o, hiz: 1 + 0.08 * o }); Yn.trexKis = c ? c.currentTime + 1.2 : 0; });
    on('dokunBitti', function () { ic('tadaa', { gecik: 0.35, ara: 1 }); });
    /* SPEC3: yedi macera */
    on('izBas', function (v) { ic('izBas' + kis((v && v.no) | 0, 0, 3), { ara: 0.1 }); });
    on('heykel', function (v) {
      var f = v && v.faz; Yn.kasiT = f === 'yuru' && v.tur === 2 && c ? c.currentTime : null; Yn.hey = f === 'bitti' ? null : f; Yn.donT = 0.5;
      if (f === 'uyari') { kulak(); cal('hm', { p: T(), yakin: 20, dusus: 0.4, yol: 'ic', sabit: true, ara: 0.8 }); }
      else if (f === 'bitti') ic('iyi', { gecik: 0.2, ara: 2 });
    });
    on('susTik', function (v) { Yn.susT = c ? c.currentTime : 0; var n = (v && v.no) | 0; if (n < 3) ic('yavruHa' + kis(n, 1, 2)); });
    on('bulutPof', function (v) { var n = v && v.no !== undefined ? v.no | 0 : 1; Yn.bul = (Yn.bul || 0) % 3 + 1; ic('bulut' + (n >= 1 && n <= 3 ? n : Yn.bul), { ara: 0.15 }); });
    on('heykelGidik', function () { ic('gidikSes', { gecik: 0.6, ara: 2.5 }); });
    on('ritimOlay', function (v) { if (v && v.tur === 'bakan') cal('ucSes', { yol: 'ic', hiz: 1.45, kaz: 0.45, ara: 4 }); });
    on('carpma', function () { cal('yaprak', { yol: 'ic', kaz: 0.5, ara: 0.5 }); });
    function puf() { ic('puf', { ara: 0.25 }); } on('puf', puf); on('yaprakPuf', puf); on('yiginPuf', puf);
    on('binekIstek', function (v) {
      if (!v) return; var f = v.faz; Yn.bin = f === 'bitti' ? null : { ad: v.ad, faz: f };
      if (v.ad === 'uzunboyun') { if (f === 'bekle' || f === 'ust') ic('uzunSes', { ara: 2 }); else if (f === 'bin') ic('zipla'); else if (f === 'yuksel') { ic('yukselRuzgar', { ara: 3 }); ic('uzunSes', { gecik: 0.3, ara: 2 }); } else if (f === 'bitti') ic('uzunSes', { gecik: 0.3, kaz: 0.7, ara: 2 }); }
      else { if (f === 'bekle' || f === 'bin' || f === 'bitti') ic('ucSes', { gecik: f === 'bin' ? 0.9 : 0, ara: 1.5 }); if (f === 'bin') ic('zipla'); }
    });
    function yavruMik(g) { ic('kukreYavru', { gecik: g, ara: 0.2 }); }
    function fezaRaar(g) { ic('kukreFeza', { gecik: g, ara: 0.2 }); }
    function anneRaar(g) { Yn.boruT = c && c.currentTime; trx('kukreme2', { gecik: g, kaz: 0.55, ara: 0.5 }); }
    on('kukreTik', function (v) {
      var k = (v && v.kim) || '', n = (v && v.no) | 0;
      if (n >= 4 || k === 'hep') { yavruMik(0); fezaRaar(0.08); anneRaar(0.16); cal('kuslar', { gecik: 0.9, kaz: 0.5, yol: 'ortam' }); ic('tadaa', { gecik: 1.7, ara: 1 }); }
      else if (k === 'yavru') yavruMik(0); else if (k === 'feza') fezaRaar(0); else anneRaar(0);
      Yn.trexKis = c ? c.currentTime + 1.3 : 0;
    });
    on('mantarZipla', function () { ic('mantar', { ara: 0.3 }); });
    on('trexTakil', function () { trx('takil', { ara: 1 }); Yn.trexKis = c ? c.currentTime + 1.4 : 0; });
    on('trexKelebek', function () { ic('tuy', { ara: 1 }); trx('gidikSes', { gecik: 1.0, kaz: 0.45, ara: 1.5 }); }); // burna konan tüy: hışırtı + gıdıklanma; hapşırık T. rex'ten gelir
    on('bacakArasi', function (v) { if (v.basla) ic('vizz', { ara: 1 }); });
    on('amacGoster', function () { ic('amac', { ara: 1 }); });
    on('yildiz', function (v) { for (var i = 0, n = kis(v.sayi | 0, 1, 3); i < n; i++) ic('yildiz' + (i + 1), { gecik: 0.35 + i * 0.45 }); });

    on('soz', function (v) { soyle(v.ad); if (v.ad === 'anne' && c) { var sn = Math.max(0, soz.bitis - c.currentTime); ic('sakinEzgi', { gecik: sn + 0.1, ara: 5 }); Yn.sakin = soz.bitis + 3.2; } if (v.ad === 'heykel_gidik') ic('gidikSes', { gecik: 0.9, ara: 2 }); else if (v.ad === 'heykel_iyi') ic('iyi', { gecik: 0.05, ara: 2 }); }); on('dugme', function () { cal('dugme', { yol: 'ic', sabit: true }); }); on('isaretle', function () { }); on('ipucu', function () { cal('isik', { yol: 'ic', kaz: 0.8 }); });
    on('an', function (v) { if (v.id === 'isaret') cal('kuslar', { gecik: 5.2, kaz: 0.8, yol: 'ortam' }); if (v.id === 'baslik') { Yn.sevgi = Yn.gumledi = false; Yn.kayiyor = false; Yn.kus = 0.4; } });
    on('sifirla', function () { Yn.bin = Yn.hey = null; Yn.yiyor = false; Yn.sapur = null; Yn.sevgi = Yn.gumledi = Yn.kayiyor = false; Yn.gordu = 0; Yn.sus = 0; }); on('isinla', function () { Yn.bin = Yn.hey = null; Yn.yiyor = false; Yn.sapur = null; Yn.kayiyor = false; Yn.gumledi = false; if (D.an !== 'yuva') Yn.sevgi = false; });
    on('sesAyar', function (v) { acik = !!v.acik; gecerli(); }); on('durakla', function () { durdu = true; gecerli(); }); on('devam', function () { durdu = false; gecerli(); }); on('basla', uyan);
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (e) { document.addEventListener(e, uyan, { capture: true, passive: true }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (c && c.state === 'running') c.suspend().catch(function () { }); } else gecerli(); }); window.addEventListener('pageshow', gecerli); window.addEventListener('focus', function () { if (!document.hidden) uyan(); });
  }

  DV.ses = { cal: cal, soyle: soyle, muzik: muzik, get baglam() { return c; }, get N() { return N; }, tampon: tampon,
    durum: function () { return { ct: c && c.currentTime, hal: c && c.state, tema: MZ.tema, calan: MZ.calan && MZ.calan.tema, seviye: Object.assign({}, MZ.seviye), dongu: Object.keys(don).map(function (k) { return k + ':' + don[k].v.toFixed(2); }), tampon: Object.keys(tampon).length, ses: ses.length, mb: +(Object.keys(tampon).reduce(function (a, k) { return a + tampon[k].length * tampon[k].numberOfChannels * 4; }, 0) / 1e6).toFixed(1) }; } };
  DV.modul('ses', {
    durmaz: false, guncelle: guncelle,
    kur: async function () {
      if (KAPALI || !AC) return; kur1(); bagla(); setInterval(bekci, 1000); await Promise.all([yukle('efekt'), yukle('anlatici')]);
      var E = window.SES_EFEKT || {}; Object.keys(E).forEach(function (a) { SURE[a] = E[a].s; }); await cozHepsi(E, '', false); await cozHepsi(window.SES_ANLATICI || {}, 's:', false);
      /* gerisi oyunu bekletmesin */
      yukle('ortam').then(function () { var O = {}, E = window.SES_EFEKT; Object.keys(E).forEach(function (a) { if (E[a].b) { O[a] = E[a]; SURE[a] = E[a].s; } }); return cozHepsi(O, '', true); }).then(function () { return muzikHazirla('kesif'); }).then(async function () { for (var t of ['gizli', 'kovala', 'uzun', 'kaydirak', 'ucbin', 'final']) { await ara(250); await muzikHam(t); } });
    }
  });
})();
