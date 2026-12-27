/* Bütün sesler: efektler, orman, uyarlanan müzik, anlatıcı. Sahibi: ses ajanı.
   Dosyalar base64 paket (file:// altında da çalışır): sesler/efekt.js, ortam.js, anlatici.js, muzik_<tema>.js — hepsini bu modül kendisi yükler.
   ?sessiz : hiç ses bağlamı açılmaz.   ?seskayit : (yalnız test) hoparlöre bağlanmadan çalışır, DV.ses.olcum() ile dinlenir.
   2. tur sesleri (höööt, davul ayak, meyve/gökkuşağı) ve neşeli koşu müziği: tools/ses/yeni.py; yeni cümleler: tools/ses/anlatim.py. 3. bölüm: tools/ses/bolum3.py (efekt3, ortam3, muzik_b3*). Yanardağ ve üç bölümün ortak kısa ezgisi: tools/ses/yanardag.py (efektdag, muzik_ezgi1-3).
   Anlatıcı oyunun en net sesidir: kendi yolu (netlik + sıkıştırma), sırası (söz kesilmez, atılmaz, bekler) ve konuşurken arkayı sınırlayan bir kısıcısı vardır.
   Dinlediği olaylar: SPEC2 §6 +  SPEC'tekiler + yumurtaCatirti, siyrildi, sicrat, kayma, kaymaIz, trexSes{gidik,derin}, sesAyar, durakla, devam, basla, yeniden, baslikaDon. */
(function () {
  'use strict';
  var kis = DV.kis, yum = DV.yum, D = DV.durum, KAYIT = /[?&]seskayit/.test(location.search), KAPALI = DV.ayar.sessiz && !KAYIT;
  var AC = window.AudioContext || window.webkitAudioContext, PAY = 0.15; // paketle.py ile aynı
  var c = null, N = {}, tampon = {}, bas = {}, ses = [], don = {}, soz = { n: null, bitis: 0, bekle: null }, acik = true, durdu = false, kilitli = true, sonGece = {}, sonSec = {}, bozuk = { t: 0, ct: 0 };
  acik = DV.tercih.al('ses') !== false; // eski 'feza-dinozor-ses' anahtarını arayuz.js DV.tercih'e taşır; kur() yeniden okur
  var B2 = DV.bolum === 2, B3 = DV.bolum === 3, ornekte = false;

  /* ---------- dosyalar ---------- */
  function yukle(ad) { return yukle1(ad).then(function (ok) { return ok || ara(1200).then(function () { return yukle1(ad); }); }); } // ağ takılırsa bir kez daha dener
  function yukle1(ad) { return new Promise(function (r) { var s = document.createElement('script'); s.src = 'sesler/' + ad + '.js'; s.onload = function () { r(true); }; s.onerror = function () { r(false); }; document.head.appendChild(s); }); }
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
  function oturum() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } } // iPad sessiz modunda da duyulsun; 'ortam sesi' sayılıp kısılmasın
  function KS(esik, oran, on, bir, diz) { var k = c.createDynamicsCompressor(); k.threshold.value = esik; k.ratio.value = oran; k.attack.value = on; k.release.value = bir; k.knee.value = diz; return k; }
  function suz(tur, f, g, q) { var b = c.createBiquadFilter(); b.type = tur; b.frequency.value = f; if (g) b.gain.value = g; if (q) b.Q.value = q; return b; }
  function kur1() {
    oturum();
    c = KAYIT ? new OfflineAC() : new AC({ latencyHint: 'interactive' });
    N = {}; N.cikis = K(acik ? 1 : 0, null); var sk = c.createDynamicsCompressor(); sk.threshold.value = -9; sk.knee.value = 8; sk.ratio.value = 3.5; sk.attack.value = 0.004; sk.release.value = 0.16;
    /* çıkış: dünya (açık yol ⇄ konuşurken sınırlı yol) + söz → tepe sınırlayıcı. Sıkıştırıcıların kendiliğinden eklediği kazanç geri alınır */
    var lim = KS(-3, 20, 0.001, 0.09, 0), ls = K(0.82, N.cikis); lim.connect(ls); N.sk = sk; N.son = K(0.78, lim);
    N.acik = K(1, N.son); sk.connect(N.acik); var al = KS(-40, 12, 0.003, 0.25, 6); sk.connect(al); N.alt = K(0, N.son); al.connect(N.alt); // konuşurken arkadaki en gür ses de bu düzeyi aşamaz
    /* söz: boğuk altı at, kutu sesi azalt, iPad hoparlörünün iyi çaldığı 2-4 kHz'i aç, hafif sıkıştır */
    var s1 = suz('highpass', 130, 0, 0.7), s2 = suz('peaking', 380, -2, 0.9), s3 = suz('peaking', 2700, 4, 0.8), s4 = KS(-24, 2.5, 0.004, 0.14, 10); s1.connect(s2); s2.connect(s3); s3.connect(s4); N.sozSon = K(SOZ_KAZ, lim); s4.connect(N.sozSon);
    if (KAYIT) { N.olc = c.createAnalyser(); N.olc.fftSize = 32768; N.cikis.connect(N.olc); N.kay = c.createMediaStreamDestination(); N.cikis.connect(N.kay); } else N.cikis.connect(c.destination);
    N.dunya = c.createBiquadFilter(); N.dunya.type = 'lowpass'; N.dunya.frequency.value = 18000; N.dunya.Q.value = 0.3; N.ef = K(duzeyi('efekt'), sk); N.dunya.connect(N.ef);  // kütük içindeyken dışarısı boğuk
    N.ic = K(1, N.ef);                                                    // Feza, yavru, düğme: hep net
    N.trex = K(1, N.dunya); N.ortam = K(1, N.dunya); N.dis = K(1, N.dunya);
    N.bas = c.createBiquadFilter(); N.bas.type = 'lowshelf'; N.bas.frequency.value = 160; N.bas.gain.value = 0; N.bas.connect(sk); N.muzik = K(0.74 * duzeyi('muzik'), N.bas); N.muzikKis = K(1, N.muzik); N.soz = K(duzeyi('anlatici'), s1);
    var o = c.createConvolver(); o.buffer = yankiIR(1.5, 0.28, 0.03); N.orman = K(0.20, o); o.connect(K(1, N.dunya));
    var t = c.createConvolver(); t.buffer = yankiIR(0.42, 0.42, 0.006); N.tup = K(0, t); t.connect(K(1, N.ef)); N.trex.connect(N.orman); N.fb = K(1, N.ef); [N.ic, N.fb].forEach(function (n) { n.connect(N.tup); }); if (B2) { N.magara = K(0, o); N.ic.connect(N.magara); N.fb.connect(N.magara); }
    c.onstatechange = function () { if (c.state === 'running') { kilitli = false; soz.uyan = c.currentTime; sozSur(); } };
  }
  function OfflineAC() { return new AC(); }
  /* ayarlar: varsayılan değerde kazanç 1; kulağa eşit adım gelsin diye üslü */
  /* anlatıcı: kaydıraç yanlışlıkla dibe çekilse de (sıfır değilse) söz anlaşılır kalır */
  function duzeyi(ad) { var v = DV.tercih.al(ad), v0 = DV.tercih.VARSAYILAN[ad]; if (ad === 'anlatici') return v > 0.005 ? 0.45 + 0.55 * Math.min(1.2, v / v0) : 0; return v > 0.005 ? Math.pow(v / v0, 1.5) : 0; }

  /* ---------- tek seferlik sesler ---------- */
  var kul = { x: 0, y: 0, z: 0, sx: 1, sz: 0 };
  function kulak() { var k = DV.ctx && DV.ctx.kamera; if (!k) return; var e = k.matrixWorld.elements, o = D.oyuncu; kul.sx = e[0]; kul.sz = e[2]; kul.x = e[12] * 0.35 + o.x * 0.65; kul.y = e[13] * 0.35 + o.y * 0.65; kul.z = e[14] * 0.35 + o.z * 0.65; } // kulak, Feza ile kamera arasında
  var U = { u: 0, pan: 0 };
  function uzaklik(p) { var dx = p.x - kul.x, dy = (p.y || 0) - kul.y, dz = p.z - kul.z, u = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01; U.u = u; U.pan = kis((dx * kul.sx + dz * kul.sz) / Math.max(u, 2.5), -1, 1) * 0.72; return U; }
  /* cal('ot', {p:{x,y,z}, kaz, hiz, gecik, yol, yakin, ara}) — ad + 1..n çeşitlerinden birini seçer */
  function sec(ad) { if (tampon[ad]) return ad; var n = 0; while (tampon[ad + (n + 1)]) n++; if (!n) return null; var i = 1 + (Math.random() * n | 0); if (n > 1 && i === sonSec[ad]) i = i % n + 1; sonSec[ad] = i; return ad + i; }
  /* çocuğun yaptığının karşılığı (kemik, taş, halka, yıldız, başarı): anlatıcı konuşurken de duyulsun diye ayrı yol, az kısılır */
  var FB = /^(dag[A-Z]|kemik(Al|Uc|Kap)|balik(Al|Kap)|tasAl|halka\d|mantar(Nota|Hepsi)|yildiz|tadaa|fanfar|iyi$|izBas|yumurtaTik|surp_|kapKaldir|golgeUyari|kanatMini|amac$|hik\d|davul|babaDavul|pop$|ting$|havai|bum$|yagmur|basamak|tikac\d|kavus3|tadaa3|yaprakAl)/;
  var YEDEK = B3 ? { uzunboyun: 'sMmm', uzunSes: 'sMmm', kanat: 'yaprak', kapSes: 'sMmm' } : B2 ? { uzunboyun: 'kapSes', uzunSes: 'kapSes' } : { kanat: 'yaprak' }; // öteki bölümün sesi istenirse en yakını
  /* söz ile hayvan sesi üst üste binmez: söz bitmek üzereyse hayvan bekler, sürüyorsa kısık kalır; gür ses yeni başladıysa söz onu bekler (sozSur) */
  var CANLI = /^(kukre|p[A-Z]|s(Muu|Hm|Mmm|Sevin|Sasir|Hapsir)|uzun(boyun|Ses)|ucSes|kapSes|mirilti|homur|mee|cik|civ|sevin|gidikSes|gegirti)/, GUR = /^(kukreme|pOtus|sMuu|sHapsir|uzunSes|hapsir$|hik\d|dagHapsu|dagHa\d|bum$)/;
  function cal(ad, o) {
    if (!c || !acik || (durdu && !ornekte) || c.state !== 'running') return null; o = o || {};
    var t = c.currentTime; if (o.ara && t - (sonGece[ad] || -9) < o.ara) return null; sonGece[ad] = t;
    var a = sec(ad) || (YEDEK[ad] && sec(YEDEK[ad])); if (!a) return null; var g = o.kaz === undefined ? 1 : o.kaz, pan = o.pan || 0, tiz = o.tiz || 0;
    if (o.p) { var y = uzaklik(o.p), r = o.yakin || 4; g *= Math.pow(r / Math.max(r, y.u), o.dusus || 1); pan = y.pan; if (!tiz && y.u > r * 2) tiz = 14000 / (1 + y.u / 14); if (g < 0.012) return null; }
    var gc = o.gecik || 0, sk_ = soz.bitis - t; if (sk_ > 0 && CANLI.test(a) && gc < sk_) { if (sk_ - gc < 0.8 && !o.sabit) gc = sk_ + 0.05; else g *= 0.5; } if (g > 0.25 && GUR.test(a)) soz.gur = Math.max(soz.gur || 0, t + gc + Math.min(0.95, tampon[a].duration * 0.6));
    if (ses.length > 26) { var e = ses.shift(); try { e.stop(); } catch (x) { } }
    var s = c.createBufferSource(), k = c.createGain(), son = k; s.buffer = tampon[a]; s.playbackRate.value = (o.hiz || 1) * (o.sabit ? 1 : 0.96 + Math.random() * 0.08); k.gain.value = g; s.connect(k);
    if (tiz) { var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(300, tiz); son.connect(f); son = f; }
    if (pan && c.createStereoPanner) { var q = c.createStereoPanner(); q.pan.value = pan; son.connect(q); son = q; }
    son.connect(FB.test(a) ? N.fb : N[o.yol || 'dis']); s.start(t + gc, bas[a] || 0); s.kaz = k; ses.push(s); s.onended = function () { var i = ses.indexOf(s); if (i >= 0) ses.splice(i, 1); son.disconnect(); }; return s;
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
  var KATMAN = { kesif: ['kesif_a', 'kesif_b'], kovala: ['kovala_1', 'kovala_2', 'kovala_3'], gizli: ['gizli_a', 'gizli_b'], kaydirak: ['kaydirak_a'], final: ['final_a'], uzun: ['uzun_a', 'uzun_b'], ucbin: ['ucbin_a', 'ucbin_b'],
    b2kovala: ['b2kovala_a', 'b2kovala_b', 'b2kovala_c'], b2nehir: ['b2nehir_a', 'b2nehir_b'], b2magara: ['b2magara_a', 'b2magara_b'], b2suzul: ['b2suzul_a', 'b2suzul_b'], b2ay: ['b2ay_a', 'b2ay_b'],
    b3kovala: ['b3kovala_a', 'b3kovala_b', 'b3kovala_c'], b3davul: ['b3davul_a', 'b3davul_b'], b3kayma: ['b3kayma_a'], b3kor: ['b3kor_a', 'b3kor_b'], b3zirve: ['b3zirve_a', 'b3zirve_b'] };
  var MZ = { tema: null, ist: null, calan: null, dosya: {}, ham: {}, coz: {}, seviye: {} };
  function muzikDosya(t) { return MZ.dosya[t] || (MZ.dosya[t] = yukle('muzik_' + t)); }
  /* dosyayı okuyup mp3 baytına çevirmek ana iş parçacığında: başlıkta yapılır, oyunda yalnız (arka planda) çözme kalır */
  function muzikHam(t) { return MZ.ham[t] || (MZ.ham[t] = muzikDosya(t).then(function () { var M = window.SES_MUZIK || {}; KATMAN[t].forEach(function (ad) { if (M[ad] && M[ad].b) { M[ad].u = bayt(M[ad].b); M[ad].b = null; } }); })); }
  function muzikHazirla(t) { // yalnız gerekince çöz; bellek az kalsın
    if (!t || MZ.coz[t]) return MZ.coz[t]; return MZ.coz[t] = muzikHam(t).then(async function () { var M = window.SES_MUZIK || {}; for (var ad of KATMAN[t]) if (M[ad] && M[ad].u && !tampon[ad]) { var b = await coz(M[ad].u.slice(0)); if (b) { tampon[ad] = b; SURE[ad] = M[ad].s; } } return !!tampon[KATMAN[t][0]]; });
  }
  function muzikBirak(t) { if (!MZ.coz[t] || (MZ.calan && MZ.calan.tema === t) || MZ.tema === t) return; delete MZ.coz[t]; KATMAN[t].forEach(function (a) { delete tampon[a]; }); }
  function muzik(tema, o) {
    o = o || {}; if (tema && Yn.ezgi1 && c) { var tz = c.currentTime; if (tz > Yn.ezgi0 && tz < Yn.ezgi1) { tema = null; o = { sonus: 0.4 }; } else if (tz >= Yn.ezgi1) Yn.ezgi1 = 0; }
    if (MZ.tema === tema) return; MZ.tema = tema; MZ.ist = { tema: tema, acele: o.acele, gecik: o.gecik || 0, sonus: o.sonus }; if (!c) return;
    if (!tema) { sustur(o.sonus || 0.8, 0); return; }
    muzikHazirla(tema).then(function (var_) { if (var_ && MZ.tema === tema) basla(tema, o); });
  }
  /* vadi ezgisi: üç bölümde aynı kısa ezgi, her bölümün kendi çalgılarıyla (açılış 'ac', bitiş 'bit'); o sırada tema susar */
  function ezgi(ad, gecik) {
    var b = tampon['ezgi_' + ad]; if (!b || !c || !acik || c.state !== 'running') return false; var t = c.currentTime + gecik, s = c.createBufferSource(), k = K(1, N.muzikKis); s.buffer = b; s.connect(k); s.start(t); s.onended = function () { k.disconnect(); if (Yn.ezgiS === s) Yn.ezgiS = null; };
    ezgiSus(); Yn.ezgiS = s; Yn.ezgi0 = t - 0.3; Yn.ezgi1 = t + b.duration - (ad === 'ac' ? 2 : 1.4); return true;
  }
  function ezgiSus() { var s = Yn.ezgiS; Yn.ezgiS = null; Yn.ezgi1 = 0; if (s) try { s.stop(); } catch (e) { } }
  function olcuBasi(acele) { // çalan temanın sonraki ölçü (ya da vuruş) anı
    var x = MZ.calan, t = c.currentTime; if (!x || x.t0 > t) return t + 0.06; var b = x.olcu / (acele ? 4 : 1), n = Math.ceil((t + 0.05 - x.t0) / b); return x.t0 + n * b; }
  function sustur(sn, t) { var x = MZ.calan; if (!x) return; MZ.calan = null; t = t || c.currentTime; x.ana.gain.setTargetAtTime(0, t, sn / 3); x.s.forEach(function (s) { try { s.stop(t + sn * 2.2); } catch (e) { } }); setTimeout(function () { x.ana.disconnect(); }, (t - c.currentTime + sn * 2.4) * 1000 + 200); }
  function basla(tema, o) {
    var t0 = MZ.calan ? olcuBasi(o.acele) : c.currentTime + 0.05 + (o.gecik || 0), M = window.SES_MUZIK, L = KATMAN[tema].filter(function (a) { return tampon[a]; });
    var ust = !!MZ.calan; if (ust) sustur(o.acele ? 0.35 : 0.9, t0); var x = { tema: tema, t0: t0, olcu: M[L[0]].olcu, ana: K(0.0001, N.muzikKis), s: [], k: {} };
    x.ana.gain.setValueAtTime(o.giris ? (ust ? 0.4 : 0.0001) : 1, t0); if (o.giris) x.ana.gain.linearRampToValueAtTime(1, t0 + o.giris);
    L.forEach(function (a) { var s = c.createBufferSource(), k = K(MZ.seviye[a] === undefined ? 0 : MZ.seviye[a], x.ana); s.buffer = tampon[a]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + SURE[a]; s.connect(k); s.start(t0, PAY); x.s.push(s); x.k[a] = k; }); MZ.calan = x;
  }
  function katman(ad, v, sn) { if (Math.abs((MZ.seviye[ad] === undefined ? -1 : MZ.seviye[ad]) - v) < 0.015) return; MZ.seviye[ad] = v; var x = MZ.calan; if (x && x.k[ad]) yaklasP(x.k[ad].gain, v, sn || 0.5); }

  /* ---------- anlatıcı ---------- */
  /* Kayıtların hepsi aynı gürlükte (-16 LUFS, gen_voice.py). Söz KESİLMEZ ve ATILMAZ: biri sürüyorsa, kayıt daha inmediyse ya da ses uyuyorsa
     sırada bekler. Çok bekleyen söz artık yerinde olmayacağı için düşer: kısa seslenmeler 1,4 sn, ötekiler 6 sn, açılıştaki 15 sn. */
  var SOZ_KAZ = 1.7, SQ = [], KISA = /^(ovgu|tas$|kos$|at$|at_|agac_kos|mantar$|(balik|kemik|yaprak)_al$|(golge|heykel)_kisa)/, sozHazir = false;
  function simdi() { return performance.now() / 1000; }
  /* konuşurken efektler ve orman geri çekilir, dünyanın tamamı da sınırlı yola geçer: söz hep üstte */
  var efSon = false, DUNYA_ALT = 0.42;
  function efKis(k) { if (efSon === k) return; efSon = k; var sn = k ? 0.06 : 0.32; yaklasP(N.ic.gain, k ? 0.3 : 1, sn); yaklasP(N.fb.gain, k ? 0.42 : 1, sn); yaklasP(N.trex.gain, k ? 0.24 : 1, sn); yaklasP(N.dis.gain, k ? 0.32 : 1, sn); yaklasP(N.ortam.gain, k ? 0.5 : 1, sn); yaklasP(N.acik.gain, k ? 0 : 1, sn); yaklasP(N.alt.gain, k ? DUNYA_ALT : 0, sn); }
  function sozTampon(ad) { // 'ovgu' → ovgu1..3 (arka arkaya aynısı gelmez)
    if (tampon['s:' + ad] || !tampon['s:' + ad + '1']) return 's:' + ad; var i = 1 + (Math.random() * 3 | 0); if (i === sonSec.soz) i = i % 3 + 1; sonSec.soz = i; return 's:' + ad + (tampon['s:' + ad + i] ? i : 1);
  }
  /* sonra(t1, bitis): söz gerçekten başlarken bir kez çağrılır */
  function soyle(ad, sonra) {
    if (KAPALI || !AC || !acik) return; if (soz.ad === ad && c && soz.bitis > c.currentTime || SQ.some(function (q) { return q.ad === ad; })) return;
    var uyur = !sozHazir || !c || c.state !== 'running'; SQ.push({ ad: ad, son: simdi() + (uyur ? 15 : KISA.test(ad) ? 1.4 : 6), sonra: sonra });
    if (SQ.length > 3) { var i = SQ.findIndex(function (q) { return KISA.test(q.ad); }); SQ.splice(i < 0 ? 0 : i, 1); }
    sozSur();
  }
  function sozSur() {
    if (!SQ.length || !c || !acik || (durdu && !ornekte)) return; if (c.state !== 'running') { uyan(); return; }
    var t = c.currentTime, w = simdi(); if (soz.bitis > t + 0.2) return; // sıradaki, öncekinin bitimine eklenir
    while (SQ.length && SQ[0].son < w) SQ.shift(); if (!SQ.length) return;
    var q = SQ[0], ad = sozTampon(q.ad), b = tampon[ad];
    if (!b) { var H = window.SES_ANLATICI || {}, h = H[q.ad]; if (!sozHazir || q.coz) return; // daha iniyor
      if (h) { q.coz = 1; coz(bayt(h)).then(function (y) { if (y) { tampon['s:' + q.ad] = y; bas['s:' + q.ad] = 0; H[q.ad] = ''; q.coz = 0; } else SQ.splice(SQ.indexOf(q), 1); sozSur(); }); return; }
      console.warn('[ses] cümle yok: ' + q.ad); SQ.shift(); return; }
    var t1 = Math.max(t + 0.1, soz.bitis + 0.12, (soz.uyan || 0) + 0.3, Math.min(soz.gur || 0, t + 0.9)); // ses yeni açıldıysa ilk hece yutulmasın; kükreme/hıçkırık geçsin
    SQ.shift(); var s = c.createBufferSource(), k = K(1, N.soz); s.buffer = b; s.connect(k); s.start(t1); s.onended = function () { k.disconnect(); sozSur(); }; soz.n = { s: s, k: k }; soz.ad = q.ad; soz.bitis = t1 + b.duration; efKis(true); kisma(sozKis(), 0.07); if (q.sonra) q.sonra(t1, soz.bitis);
  }
  function sozSus(hemen) { SQ.length = 0; if (hemen && soz.n && c && soz.bitis > c.currentTime) { try { soz.n.k.gain.setTargetAtTime(0, c.currentTime, 0.04); soz.n.s.stop(c.currentTime + 0.2); } catch (e) { } soz.bitis = 0; } }
  function sozKalan() { if (!c || c.state !== 'running') return 0; var k = Math.max(0, soz.bitis - c.currentTime), S = window.SES_SURE || {}; SQ.forEach(function (q) { k += 0.12 + (S[q.ad] || 1.2); }); return k; }
  function sozKis() { return /kovala|ucbin|kaydirak|suzul|uzun|nehir|b3kayma|b3zirve/.test(MZ.tema || '') ? 0.2 : 0.34; } // sakin müzik zaten kısık: az kısılır, cümle aralarında inip çıkması duyulmaz
  function kisma(v, sn) { yaklasP(N.muzikKis.gain, v, sn); N.kis = v; }

  /* ---------- açma / kesinti / arka plan ---------- */
  function uyan() {
    if (!c || KAPALI) return; oturum();
    if (acik && (!durdu || ornekte) && c.state !== 'running') c.resume().catch(function () { });
    if (kilitli) { try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 64, 22050); s.connect(c.destination); s.start(0); } catch (e) { } }
  }
  function yenidenKur() { // iOS'ta bağlam takılı kalırsa: yenisini aç, çözülmüş sesler aynen kullanılır
    var tema = MZ.tema, eski = c; try { eski.onstatechange = null; eski.close(); } catch (e) { } don = {}; ses = []; soz.n = null; soz.bitis = soz.gur = soz.uyan = 0; Yn.ezgi1 = 0; Yn.ezgiS = null; MZ.calan = null; kilitli = true; sonGece = {}; efSon = false;
    /* yeni bağlamın saati 0'dan başlar: eski saate göre tutulan her şey sıfırlanır (yoksa sesler dakikalarca susardı) */
    Object.keys(Yn).forEach(function (k) { if (/T$|^(sakin|trexKis|yak)$/.test(k) && k !== 'uzunT' && k !== 'donT' && k !== 'nalT') Yn[k] = null; }); Yn.ic = null; Z2.mag = null; elle.t = 0;
    kur1(); uyan(); if (tema) { MZ.tema = null; muzik(tema, { giris: 1 }); }
  }
  /* çocuk dokunuyor ama ses hâlâ açılmıyorsa (iOS: arama, Siri ya da kilit sonrası 'interrupted' takılması) dokunuşun içinde yenisini kur */
  function elle(e) {
    uyan(); if (!c || !acik || durdu || c.state === 'running' || !/^(touchend|pointerup|click)$/.test(e.type)) { elle.t = 0; return; }
    var t = performance.now(); if (!elle.t) elle.t = t; else if (t - elle.t > 1500) { elle.t = 0; yenidenKur(); }
  }
  elle.t = 0;
  function bekci() { // çalışıyor görünüp zamanı ilerlemeyen bağlamı yakala
    if (!c || !acik || durdu || document.hidden) { bozuk.t = 0; return; } var ct = c.currentTime;
    if (c.state === 'running' && ct === bozuk.ct) { if (++bozuk.t > 3) { bozuk.t = 0; yenidenKur(); } } else { bozuk.t = 0; if (c.state !== 'running' && !kilitli) c.resume().catch(function () { }); } bozuk.ct = ct;
  }
  /* ses kapalıysa çözülmüş müzik bellekte durmaz; açılınca yönetmen yeniden ister */
  function muzikBosalt() { if (!c || acik) return; Yn.sonAn = ''; var x = MZ.calan; MZ.calan = null; MZ.tema = null; if (x) { x.s.forEach(function (s) { try { s.stop(); } catch (e) { } }); x.ana.disconnect(); } Object.keys(MZ.coz).forEach(muzikBirak); }
  function gecerli(mola) {
    if (!c) return;
    var ac = acik && (!durdu || ornekte);
    // Mola ortasında anlatıcının sonraki hecesini sessizce tüketme.
    // Ses ayarını kapatma ve müzik örneğinde eski uzun geçiş korunur.
    var hizli = DV.bolum >= 4 && acik && !ornekte && (durdu || mola === true);
    yaklasP(N.cikis.gain, ac ? 1 : 0, hizli ? (ac ? .008 : .004) : ac ? .12 : .05);
    clearTimeout(gecerli.z);
    if (ac) uyan();
    else gecerli.z = setTimeout(function () {
      if (c && (!acik || (durdu && !ornekte)) && c.state === 'running') c.suspend().catch(function () { });
      if (!acik) muzikBosalt();
    }, hizli ? 18 : 260);
    if (acik && yukleHepsi) { var y = yukleHepsi; yukleHepsi = null; y(); }
  }
  var yukleHepsi = null; // oyun sessiz açıldıysa sesler ancak düğme açılınca yüklenir

  /* ---------- kare: ortam ve müzik yönetmeni (saniyede 10 kez) ---------- */
  var Yn = { sayac: 0, sus: 0, kus: 1, kayiyor: false, kayHiz: 0, uzunT: 6, gordu: 0, gorduT: 0, civT: 0, sonAn: '' }, NP = { x: 0, y: 36, z: -532 }, SP = { x: 0, y: 0, z: 0 };
  // Yeni yollar aynı müzik grubunu sahneye göre yeniden dengeler. Çöl tümüyle kuru.
  function vadi45(){
    var b=DV.bolum===4, r=DV.yaris45, a=D.an, v=D.oyuncu.hiz||0, ac=D.basladi&&r;
    var son=ac&&(r.final||a==='gecit'), hiz=ac&&D.mod==='kovalamaca', suz=ac&&(D.oyuncu.hal==='kay'||D.oyuncu.hal==='suzul');
    var tema=!ac?'kesif':son?'final':r.dur||a==='saklambac'||a==='tapinak'||a==='kristal'?'gizli':suz?'kaydirak':a==='zirhli'?'ucbin':a==='suru'||a==='fosil'?'uzun':hiz?'kovala':'kesif';
    muzik(tema,{giris:1,acele:hiz});
    if(KATMAN[tema]) KATMAN[tema].forEach(function(n,i){katman(n,(i===0?.92:hiz?.88:.52)*(r&&r.dur==='ses'?.23:1),.4)});
    dongu('sabah',b?.53:.12,.5);dongu('ruzgar',b?.25:suz?.77:.46,.5);
    dongu('kayma',suz?.32:0,.15);dongu('aksam',son?.72:0,.67);
    if(ac&&hiz&&v>1&&r.t-(r.sonPati||0)>(b?.59:.79)&&D.t>(Yn.sonDev45||0)){
      Yn.sonDev45=D.t+(b?.39:.69);
      cal(b?'yaprak':'devuzak',{kaz:b?.39:.25,yol:'dis',pan:.25*Math.sin(D.t*2),hiz:b?1.2:.88});
    }
  }
  function guncelle(dt) {
    if (!c) return; Yn.sayac += dt; Yn.sus -= dt; if (Yn.sayac < 0.1) return; var h = Yn.sayac; Yn.sayac = 0; if (c.state !== 'running') return; kulak(); if(DV.bolum>=4){vadi45();return;} if (B2) { guncelle2(h); return; } if (B3) { guncelle3(h); return; }
    var m = D.oyuncu.m, an = D.an, ic = an === 'kutuk' && m > 345.5 && m < 364.5, teh = kis(D.trex.tehdit || 0, 0, 1), kov = D.mod === 'kovalamaca' && an !== 'yuva' && !(an === 'sonkosu' && m < 668); // yuvaya varınca ve üç boynuzluya binmeden hemen önce koşu müziği araya girmesin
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
    var hedef = soz.bitis + 0.5 > c.currentTime ? sozKis() : Yn.sakin > c.currentTime ? 0.3 : 1; if (Yn.trexKis > c.currentTime) hedef = Math.min(hedef, 0.42); if (hey === 'uyari') hedef = 0.14; else if (hey === 'bak') hedef = 0; // heykel: müzik susar
    efKis(soz.bitis > c.currentTime);
    if (Yn.kasiT !== null && Yn.kasiT !== undefined) { var kt = c.currentTime - Yn.kasiT; if (an !== 'egrelti' || kt > 4.6) Yn.kasiT = null; else if (kt > 1) cal('kasi', { p: T(), yakin: 18, dusus: 0.4, yol: 'trex', ara: 0.75 }); }
    if (N.kis !== hedef) kisma(hedef, hedef === 0 ? 0.12 : hedef < 1 ? 0.06 : 0.6);
  }
  /* sıradaki temayı önceden çöz, geride kalanı bellekten at */
  function onden(an) {
    var S = B3 ? ({ baslik: ['kesif', 'gizli', 'b3kovala'], sabah: ['kesif', 'gizli', 'b3kovala'], egrelti3: ['b3kovala', 'gizli'], gayzer: ['b3kovala', 'b3davul'], davul: ['b3davul', 'b3kovala'], yamac3: ['b3kovala', 'b3kayma'], karakum: ['b3kayma', 'b3kor'], kor: ['b3kor', 'b3zirve'], sirt: ['b3zirve', 'final'], zirve3: ['b3zirve', 'final'] }[an] || []) : B2 ? ({ baslik: ['kesif', 'gizli', 'b2kovala'], veda: ['kesif', 'gizli', 'b2kovala'], yamac: ['b2kovala', 'gizli'], agaclar: ['gizli', 'b2kovala'], kopru: ['b2kovala', 'b2nehir'], nehir: ['b2kovala', 'b2nehir', 'b2magara'], magara: ['b2magara', 'b2suzul'], suzulus: ['b2magara', 'b2suzul', 'b2kovala'], dag: ['b2kovala', 'b2ay'], zirve: ['b2ay', 'b2suzul'] }[an] || []) : { baslik: ['kesif', 'gizli'], yumurta: ['kesif', 'gizli'], isaret: ['gizli', 'kovala'], kacis1: ['kovala', 'gizli'], kutuk: ['gizli', 'kovala'], egrelti: ['gizli', 'kovala'], kacis2: ['kovala', 'uzun', 'kaydirak'], kaydirak: ['kaydirak', 'ucbin', 'kovala'], sonkosu: ['ucbin', 'kovala', 'final'], yuva: ['final', 'kesif'] }[an] || [];
    S.forEach(muzikHazirla); setTimeout(function () { Object.keys(MZ.coz).forEach(function (t) { if (S.indexOf(t) < 0) muzikBirak(t); }); }, 6000);
  }

  /* ---------- olaylar ---------- */
  function T() { var t = D.trex, b = t.bas; return b && b.x !== undefined ? b : { x: t.x, y: t.y + 3.5, z: t.z }; }
  function trexZemin(p) { var m = -p.z; if (m > 520 && m < 544) return 'devsu'; for (var i = 0, E = DV.yol.ENGEL; i < E.length; i++) { var e = E[i]; if ((e.tur === 'camur' || e.tur === 'birikinti') && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.8) return e.tur === 'camur' ? 'devcamur' : 'devsu'; } return 'dev'; }
  function bagla() {
    var on = B2 || B3 ? function (ad, f) { if (!(B3 ? OLAY3 : OLAY2)[ad]) DV.on(ad, f); } : DV.on; // 2. ve 3. bölümün kendi karşılığı olan olaylar bagla2 ve bagla3'te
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
      if (t === 'sicra') { cal('mirilti', o); o.gecik = 0.6; o.kaz = 0.5; cal('dev', o); }
      else if (t === 'hapsir') { o.gecik = 0.2; o.kaz = 1; o.sabit = true; cal('hapsir', o); cal('yaprak', { p: p, yakin: 10, kaz: 0.8, gecik: 0.34 }); }
      else if (t === 'gidik') { o.sabit = true; cal('hapsiral', o); } else if (t === 'derin') { o.hiz = 1.25; o.kaz = 1; cal('nefesal', o); } else if (t === 'nefes') { Yn.nef = !Yn.nef; o.kaz = D.an === 'kutuk' ? 1.7 : 1.2; o.ara = 0.7; cal('nefesver', o); if (D.mod === 'sahne' || D.an === 'yuva') { o = { p: p, yakin: 9, yol: 'trex', kaz: 0.9, gecik: 1.35 }; cal('nefesal', o); } }
      else { if (t === 'kokla') { o.gecik = 0.44; o.sabit = true; o.kaz = 1.2; } if (t === 'kokla') o.ara = 1.4; if (t === 'horla') { o.sabit = true; o.yakin = 16; o.ara = 3; } if (t === 'mirilti') { o.kaz = 0.85; o.yakin = 12; o.ara = 2; } cal(t, o); }
    });
    on('oyuncuAdim', function (v) { if (Yn.bin && Yn.bin.faz !== 'bekle') return; var z = v.zemin || 'ot', h = D.oyuncu.hiz || 0; cal(z, { yol: 'ic', kaz: (z === 'ot' ? 0.75 : 0.9) * (0.45 + 0.55 * kis(h / 6, 0, 1)) * (D.oyuncu.gizli ? 0.55 : 1), pan: (Yn.ad = !Yn.ad) ? 0.06 : -0.06, ara: 0.06 }); });
    on('zipla', function () { var t = c ? c.currentTime : 0, sik = t - (Yn.zipT || -9) < 1.6; Yn.zipT = t; cal('zipla', { yol: 'ic', kaz: sik ? 0.55 : 0.9, hiz: 0.94 + Math.random() * 0.14 }); }); // çocuk üst üste zıplarsa yormasın
    on('in', function () { cal('kon', { yol: 'ic', kaz: 0.8, ara: 0.12 }); });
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
    on('meyveAt', function (v) { if (DV.bolum >= 4) { ic('kemikUc', {kaz: .86, gecik: Math.max(.15, (v?.sure || 1.125) - .915)}); return; } ic('kemikUc'); trx('kemikKap', { gecik: kis((v && v.sure) || 0.95, 0.2, 2.5), ara: 0.5, kaz: 1.35 }); }); on('meyveYer', function (v) { kulak(); cal('meyveYer', { p: v, yakin: 14, yol: 'ic' }); });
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
    on('binekDokun', function (v) { if (v && v.ad === 'uzunboyun') ic('uzunSes', { ara: 1.8, hiz: 1.08 }); else if (v && v.ad === 'ucboynuz') ic('ucSes', { ara: 1.5, hiz: 1.08 }); });
    /* süslere dokununca: her dokunuş bir sonraki nota (beş sesli dizi: hangi sırayla dokunsa şarkı gibi) */
    on('susDokun', function (v) { var yol = v && (v.tur === 'nota' || v.tur === 'tohum'); if (v && v.tur === 'tohum') ic('puf', { ara: 0.25 }); var t = c ? c.currentTime : 0; Yn.susNo = t - (Yn.susDT || -9) < 4 ? Yn.susNo + 1 : 0; Yn.susDT = t; ic('meyveAl' + [1, 2, 3, 4, 5, 4, 3, 2][Yn.susNo % 8], { gecik: 0.03, kaz: yol ? 0.85 : 0.4 }); });
    function yavruMik(g) { ic('kukreYavru', { gecik: g, ara: 0.2 }); }
    function fezaRaar(g) { ic('kukreFeza', { gecik: g, ara: 0.2 }); }
    function anneRaar(g) { Yn.boruT = c && c.currentTime; trx('kukreme2', { gecik: g, kaz: 0.55, ara: 0.5 }); }
    on('kukreTik', function (v) {
      var k = (v && v.kim) || '', n = (v && v.no) | 0;
      if (n >= 4 || k === 'hep') { yavruMik(0); fezaRaar(0.08); anneRaar(0.16); cal('kuslar', { gecik: 0.9, kaz: 0.5, yol: 'ortam' }); ic('tadaa', { gecik: 1.7, ara: 1 }); }
      else if (k === 'yavru') yavruMik(0); else if (k === 'feza') fezaRaar(0); else anneRaar(0);
      Yn.trexKis = c ? c.currentTime + 1.3 : 0;
    });
    /* uzunboyunun sudaki koca adımları (üç boynuzlununki 'dortnal') */
    if (!B2 && !B3) on('dostAdim', function (v) { if (!v.su) return; kulak(); cal('devsu', { p: v, yakin: 9, dusus: 1.1, kaz: 0.4 * kis(v.guc || 1, 0.3, 1.2), hiz: 0.9, yol: 'dis', ara: 0.35 }); });
    on('mantarZipla', function () { ic('mantar', { ara: 0.3 }); });
    on('trexTakil', function () { trx('takil', { ara: 1 }); Yn.trexKis = c ? c.currentTime + 1.4 : 0; });
    on('trexKelebek', function () { ic('tuy', { ara: 1 }); trx('gidikSes', { gecik: 1.0, kaz: 0.45, ara: 1.5 }); }); // burna konan tüy: hışırtı + gıdıklanma; hapşırık T. rex'ten gelir
    on('bacakArasi', function (v) { if (v.basla) ic('vizz', { ara: 1 }); });
    on('amacGoster', function () { ic('amac', { ara: 1 }); });
    on('yildiz', function (v) { for (var i = 0, n = kis(v.sayi | 0, 1, 3); i < n; i++) ic('yildiz' + (i + 1), { gecik: 0.1 + i * 0.3, kaz: 0.7 }); });
    /* bitiş: taçtaki yıldızlar parlarken (arayuz.js: 1,2 + i·0,3 sn) her birinin toplanırkenki notası çalar, sonunda kısa ezgi */
    on('bitti', function () { Yn.bitT = c ? c.currentTime : 0; var R = (D.meyve && D.meyve.renkler) || [], hic = R.indexOf(true) < 0; for (var i = 0; i < 7; i++) if (hic || R[i]) ic('tasAl' + i, { gecik: 1.2 + i * 0.3, kaz: 0.9 }); if (!ezgi('bit', 3.4)) ic('fanfar', { gecik: 3.5, kaz: 0.9 }); });
    /* finalde her dokunuş bir çıngırtı (yedi yıldızın ezgisi bitmeden araya girmez) */
    on('sevincTik', function () { if (c && c.currentTime - (Yn.bitT || -9) < 5) return; Yn.sevNo = (Yn.sevNo || 0) + 1; ic('yildiz' + (1 + Yn.sevNo % 3), { kaz: 0.55, ara: 0.5 }); });
    /* çocuk kendi başardı: küçük nota, her başarıda biraz yükselir (yıldızın kendi sesi zaten var) */
    on('basardi', function (v) { if (!v || v.tur === 'yildiz') return; if (Yn.basAn !== D.an) { Yn.basAn = D.an; Yn.basNo = 0; } ic('tasAl' + [0, 1, 2, 4, 5][Yn.basNo++ % 5], { gecik: v.tur === 'at' || v.tur === 'kacis' ? 0.45 : 0.08, kaz: 0.5 }); });

    /* yanardağ (üç bölüm): 'HIK' vuruşu olaydan 0,30 sn sonra; 1. ve 2. bölümde uzakta ve yumuşak */
    on('hickirik', function (v) {
      var g = v.guc === undefined ? 0.5 : kis(v.guc, 0, 1), n = g < 0.4 ? 1 : g < 0.75 ? 2 : 3; Z3.hikT = c ? c.currentTime : -9;
      if (!B3) { ic('hik' + n, { kaz: 0.5 + 0.2 * g, tiz: 3000, ara: 0.6 }); return; } var ya = yum(0, 640, D.oyuncu.m); if (ya < 0.35) Yn.sus = 2.5; ic('hik' + n, { kaz: 0.72 + 0.28 * ya, tiz: ya < 0.9 ? 3400 + 9000 * ya : 0, ara: 0.6 }); });
    var DS = { gidik: 'dagGidik', sis: 'dagSis', ha1: 'dagHa1', ha2: 'dagHa2', hapsu: 'dagHapsu', horul: 'dagHorul', rahat: 'dagOh' };
    on('dagSes', function (v) { var a = DS[v.tur], g = v.guc === undefined ? 1 : v.guc; if (!a) return; if (a === 'dagHorul') { ic(a, { kaz: B3 ? 0.6 * g : 0.28 * g, tiz: B3 ? 0 : 1800, ara: 3 }); return; } ic(a, { kaz: 0.55 + 0.45 * g, ara: 0.4 }); if (a !== 'dagHa1') Z3.hikT = c ? c.currentTime : -9; });

    on('soz', function (v) { if (v.ad === 'ovgu' && c) { if (c.currentTime - (Yn.ovguT || -99) < 18) return; Yn.ovguT = c.currentTime; } /* övgü ara sıra */ soyle(v.ad, v.ad === 'anne' ? function (t1, bt) { ic('sakinEzgi', { gecik: bt - c.currentTime + 0.1, ara: 5 }); Yn.sakin = bt + 3.2; } : null); if (v.ad === 'heykel_gidik') ic('gidikSes', { gecik: 0.9, ara: 2 }); else if (v.ad === 'heykel_iyi') ic('iyi', { gecik: 0.05, ara: 2 }); }); on('dugme', function () { cal('dugme', { yol: 'ic', sabit: true }); }); on('isaretle', function () { }); on('ipucu', function () { cal('isik', { yol: 'ic', kaz: 1.6 }); });
    on('an', function (v) { if (v.id === 'isaret') cal('kuslar', { gecik: 5.2, kaz: 0.8, yol: 'ortam' }); if (v.id === 'baslik') { Yn.sevgi = Yn.gumledi = false; Yn.kayiyor = false; Yn.kus = 0.4; } });
    on('sifirla', function () { Yn.bin = Yn.hey = null; Yn.yiyor = false; Yn.sapur = null; Yn.sevgi = Yn.gumledi = Yn.kayiyor = false; Yn.gordu = 0; Yn.sus = 0; }); on('isinla', function () { Yn.bin = Yn.hey = null; Yn.yiyor = false; Yn.sapur = null; Yn.kayiyor = false; Yn.gumledi = false; if (D.an !== 'yuva') Yn.sevgi = false; });
    on('sesAyar', function (v) { acik = !!v.acik; gecerli(); }); on('tercih', tercih); on('sesOrnek', function (v) { ornek(v.tur); }); on('durakla', function () { durdu = true; gecerli(); }); on('devam', function () { durdu = false; var w = simdi(); SQ.forEach(function (q) { q.son = Math.max(q.son, w + 3); }); gecerli(true); });
    on('basla', function () { uyan(); if (!ezgi('ac', 0.15)) Yn.ezgiIst = simdi(); }); on('sifirla', function () { sozSus(true); ezgiSus(); }); on('isinla', function (v) { if (!v || !v.kurtarma) sozSus(false); }); on('an', function (v) { if (v.id === 'baslik') { sozSus(true); ezgiSus(); } });
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (e) { document.addEventListener(e, elle, { capture: true, passive: true }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (c && c.state === 'running') c.suspend().catch(function () { }); } else gecerli(); }); window.addEventListener('pageshow', gecerli); window.addEventListener('focus', function () { if (!document.hidden) uyan(); });
  }

  /* ---------- ayarlar ekranı (iki bölümde de) ---------- */
  function tercih(v) {
    if (v.ad === 'ses') { acik = v.deger !== false; gecerli(); return; } var n = { muzik: N.muzik, anlatici: N.soz, efekt: N.ef }[v.ad]; if (!c || !n) return;
    yaklasP(n.gain, duzeyi(v.ad) * (v.ad === 'muzik' ? 0.74 : 1), 0.04);
  }
  /* kaydıraç bırakılınca kısa örnek; oyun durmuşken de çalar, sonra bağlam yine uyur */
  function ornek(tur) {
    if (!c || !acik) return; ornekte = true; gecerli(); clearTimeout(ornek.z); var sn = tur === 'muzik' ? 2.6 : tur === 'anlatici' ? 2.1 : 1.6;
    c.resume().then(function () {
      if (!ornekte) return; if (durdu) { yaklasP(N.ortam.gain, 0, 0.05); yaklasP(N.trex.gain, 0, 0.05); }
      if (tur === 'muzik') { kisma(1, 0.05); if (!MZ.calan) muzik('kesif', { giris: 0.2 }); } else if (tur === 'anlatici') soyle(DV.bolum>=4?'vsel':tampon['s:ovgu1'] ? 'ovgu1' : 'kos'); else { kisma(0.2, 0.05); cal('meyveAl3', { yol: 'ic', sabit: true }); cal('zipla', { yol: 'ic', gecik: 0.4 }); }
    }).catch(function () { });
    ornek.z = setTimeout(function () { ornekte = false; gecerli(); if (durdu) setTimeout(function () { if (c) { N.ortam.gain.value = 1; N.trex.gain.value = 1; efSon = null; } }, 300); }, sn * 1000);
  }

  /* ================= 2. BÖLÜM: Gökteki Dev Gölge (sesler: tools/ses/bolum2.py) ================= */
  var OLAY2 = {}; ['trexAdim', 'kukreme', 'trexSes', 'oyuncuAdim', 'sahneIstek', 'yavruSes', 'meyveAl', 'meyveAt', 'trexYe', 'binekIstek', 'kukreTik', 'yakalandi', 'sifirla', 'isinla', 'an'].forEach(function (a) { OLAY2[a] = 1; });
  /* yalnız 1. bölümde çalan efektler 2. bölümde hiç çözülmez (bellek) */
  var YALNIZ1 = /^(camur|devcamur|devuzak|hapsir|hapsiral|kork|uzunboyun|yumurta|takil|vizz|surp_|izBas|donTik|kalpTik|hm$|iyi$|uzunSes|yukselRuzgar|ucSes|dortnal|yavruHa|hipsi|bulut\d|kasi|tuy|kukreYavru|gegirti|kemik(Kap|Kemir)|nefes|kokla|yuvarlan|sakinEzgi)/;
  var Z2 = { bin: null, kulT: 0, sipT: 3, sal: 0, salY: 0, yanan: 0, yanik: {}, golge: false, kavus: false, gokT: false, atla: false, yaprakT: 2 };
  function sifir2() { Z2.bin = null; Z2.yanan = 0; Z2.yanik = {}; Z2.golge = Z2.kavus = Z2.gokT = Z2.atla = false; Yn.kayiyor = false; Yn.yiyor = false; }
  function guncelle2(h) {
    var m = D.oyuncu.m, an = D.an, mod = D.mod, teh = kis(D.trex.tehdit || 0, 0, 1), bas_ = an === 'baslik', g = bas_ ? 0 : DV.yol.gun ? kis(DV.yol.gun(m), 0, 1) : 0, bn = Z2.bin, ust = bn && bn.faz !== 'bekle' && bn.faz !== 'bitti', mag = an === 'magara' && m > 489 && m < 561, uc = mod === 'ucus' || Z2.gokT;
    /* ortam: gündüz kuşları → akşam → ay gecesi */
    var kus = (1 - yum(0.05, 0.4, g)) * (mod === 'kovalamaca' ? 0.45 - 0.25 * teh : mod === 'gizlilik' ? 0.3 : 0.8) * (mag ? 0 : 1); if (Yn.sus > 0) kus *= 0.08; Yn.kus += (kus - Yn.kus) * Math.min(1, h * (kus < Yn.kus ? 3 : 0.4));
    dongu('sabah', Yn.kus, 0.3); dongu('aksam', mag || uc ? 0 : 0.35 * yum(0.2, 0.45, g) * (1 - yum(0.6, 0.85, g)), 1.2); dongu('gece', mag || uc ? 0 : 1.1 * yum(0.6, 0.9, g), 1.2);
    dongu('ruzgar', mag || uc ? 0.05 : an === 'kopru' ? 0.85 : an === 'dag' || an === 'zirve' ? 0.4 : 0.5, 0.8); dongu('suzulme', uc ? 0.9 + 0.35 * kis(Math.abs((D.ucus && D.ucus.vuruk) || 0), 0, 1) : 0, 0.7); dongu('magaraDamla', mag ? 1.3 : 0, 0.8);
    var u = m < 372 ? 372 - m : m > 482 ? (m - 482) * (mag ? 3 : 1) : 0; dongu('nehir', !bas_ && u < 60 && !uc ? 0.6 / (1 + u / 11) : 0, 0.4);
    if (mag !== Z2.mag) { Z2.mag = mag; yaklasP(N.magara.gain, mag ? 0.55 : 0, 0.3); }
    /* kaplumbağa: ağır ağır kulaç, arada zıplayan balık */
    if (ust && bn.ad === 'kaplumbaga') { if ((Z2.kulT -= h) < 0) { Z2.kulT = 1.55; cal('kulac', { yol: 'ic' }); } if ((Z2.sipT -= h) < 0) { Z2.sipT = 2.6 + Math.random() * 3; cal('balikSip', { yol: 'ic', kaz: 0.55, pan: Math.random() - 0.5 }); } }
    /* köprü her yön değiştirişinde gıcırdar */
    if (an === 'kopru' && D.kopru && m > 288 && m < 350) { var s = D.kopru.sal || 0, y = s > Z2.sal + 0.004 ? 1 : s < Z2.sal - 0.004 ? -1 : 0; if (y && y !== Z2.salY) { if (Math.abs(s) > 0.12) cal('gicir', { yol: 'dis', kaz: 0.5 + 0.6 * kis(Math.abs(s), 0, 1), pan: s * 0.4, ara: 0.6 }); Z2.salY = y; } Z2.sal = s; }
    /* müzik */
    if (bas_ && !D.basladi) { muzik('kesif', { giris: 2 }); katman('kesif_a', 0.75); katman('kesif_b', 0); }
    else if (an === 'veda' || bas_) { if (Z2.golge) { muzik('gizli', { gecik: 0.8, giris: 1 }); katman('gizli_a', 0.8, 0.8); katman('gizli_b', 0.35, 0.8); } else { muzik('kesif', { giris: 0.5 }); katman('kesif_a', 0.9); katman('kesif_b', 0.8, 1); } }
    else if (mod === 'ucus' || Z2.atla && an === 'suzulus' || Z2.gokT) { muzik('b2suzul', { acele: true }); katman('b2suzul_a', 1.15, 0.4); katman('b2suzul_b', 1.3, 0.5); }
    else if (an === 'zirve') { muzik('b2ay', { giris: 0.8 }); katman('b2ay_a', 1, 0.8); katman('b2ay_b', Z2.kavus ? 1.15 : 0.15, 1.5); }
    else if (an === 'agaclar') { muzik('gizli'); katman('gizli_a', 0.95, 0.8); katman('gizli_b', D.siginak ? 0.3 : 0.6 + 0.4 * teh, 0.6); }
    else if (an === 'magara' || an === 'suzulus') { muzik('b2magara', { giris: 1 }); katman('b2magara_a', 1, 0.8); katman('b2magara_b', 0.25 + 0.13 * Z2.yanan, 1.2); }
    else if (ust && bn.ad === 'kaplumbaga') { muzik('b2nehir', { giris: 0.4 }); katman('b2nehir_a', 1, 0.6); katman('b2nehir_b', bn.faz === 'ust' ? 1 : 0.5, 0.8); }
    else if (an === 'nehir' && m > 460) { muzik('b2magara', { giris: 1 }); katman('b2magara_a', 1, 0.8); katman('b2magara_b', 0.25, 1); }
    else { muzik('b2kovala', { acele: true }); var x = MZ.calan, tur = x && x.tema === 'b2kovala' ? Math.max(0, Math.floor((c.currentTime - x.t0) / (x.olcu * 16))) : 0, dag = an === 'dag';
      katman('b2kovala_a', 1, 0.4); katman('b2kovala_b', dag ? 1.05 : mod === 'sahne' ? 0.6 : [1, 0.9, 1, 0.55][tur % 4], 0.6); katman('b2kovala_c', dag ? 1.25 : 0.35 + 0.65 * Math.max(teh, tur % 2 ? 0.5 : 0), 0.7); }
    if (an !== Yn.sonAn) { Yn.sonAn = an; onden(an); }
    var kon = soz.bitis > c.currentTime, hedef = soz.bitis + 0.5 > c.currentTime ? sozKis() : Yn.trexKis > c.currentTime ? 0.5 : Yn.sakin > c.currentTime ? 0.35 : 1; efKis(kon); if (N.kis !== hedef) kisma(hedef, hedef < 1 ? 0.06 : 0.6);
  }
  function bagla2() {
    var on = DV.on; function s_(sn) { Yn.trexKis = c ? c.currentTime + sn : 0; }
    function ic(ad, o) { o = o || {}; o.yol = 'ic'; o.sabit = true; return cal(ad, o); }
    function pt(ad, o) { kulak(); o = o || {}; o.p = T(); o.yakin = o.yakin || 14; o.dusus = 0.5; o.yol = 'trex'; return cal(ad, o); } // pterodaktilin ağzından
    var PS = { cagir: 'pOtus', otus: 'pOtus', cik: 'pKisa', gak: 'pGak', homur: 'pHm', mirilti: 'pMmm', gidik: 'pSevin', sevin: 'pSevin', ham: 'balikKap', tik: 'gagaTek', horla: 'pUyu', uyku: 'pUyu', sersem: 'pSaskin', saskin: 'pSaskin' };
    on('trexSes', function (v) { var a = PS[v.tur]; if (v.tur === 'gidik' && (D.trex.hal === 'sevin' || D.mod === 'ucus')) pt('takla', { gecik: 0.15, ara: 1.5, kaz: 0.8 }); if (!a) { if (tampon[v.tur + '1'] || tampon[v.tur]) pt(v.tur, { ara: 1 }); return; } if (a === 'pOtus') { if (!pt(a, { ara: 3.4 })) return; Yn.sus = 5; s_(2.2); return; }
      if (a === 'gagaTek') { Yn.tikT = c ? c.currentTime : 0; pt(a, { yakin: 30, sabit: true }); return; }
      var ku = a === 'pKisa' || a === 'pHm'; if (ku && c && c.currentTime - (Yn.kuT || -9) < 2.6) return; if (ku && c) Yn.kuT = c.currentTime; pt(a, { ara: a === 'pUyu' ? 2.3 : a === 'pMmm' ? 2.6 : 0.9, kaz: a === 'pKisa' ? 0.6 : a === 'pHm' ? 0.75 : 1 }); });
    on('kanatCirp', function (v) { kulak(); cal('kanat', { p: v && v.x !== undefined ? v : T(), yakin: 9, dusus: 0.9, yol: 'trex', kaz: (0.3 + 0.5 * kis((v && v.guc) || 0.6, 0, 1.2)) * (Z2.mag ? 0.3 : 1), tiz: Z2.mag ? 700 : 0, ara: 0.22 }); });
    on('golgeTur', function (v) { if (v.faz === 'yaklas') { pt('vuuu', { ara: 3, kaz: 0.7 }); } });
    on('dalis', function (v) {
      if (v.faz === 'uyari') { ic('golgeUyari', { ara: 1 }); pt('vuuu', { ara: 1 }); if (Math.random() < 0.6) pt('pGak', { gecik: 0.55, kaz: 0.7 }); }
      else if (v.faz === 'in') pt('dalis', { ara: 0.6 }); else if (v.faz === 'siyir') pt('vuruk', { ara: 1, kaz: 1.3 });
      else if (v.faz === 'kac') { kulak(); cal('tosla', { p: v.x !== undefined ? { x: v.x, y: D.oyuncu.y, z: v.z } : T(), yakin: 12, dusus: 0.6, yol: 'trex', sabit: true, ara: 1 }); pt('pSaskin', { gecik: 0.75, ara: 1 }); s_(1.6); }
    });
    on('yakalandi', function (v) { Yn.yak = c ? c.currentTime : 0; ic('kapKaldir', { ara: 1 }); ic('gidikSes', { gecik: 0.5, kaz: 0.8, ara: 2 }); pt('pSevin', { gecik: 0.35, kaz: 0.7, ara: 1 }); });
    on('kanatRuzgar', function (v) { cal('kanatRuzgar', { yol: 'dis', kaz: 0.6 + 0.5 * kis(v.guc || 0.6, 0, 1), pan: -0.5 * (v.yon || 0), ara: 0.8 }); });
    on('trexYe', function (v) { if (v.basla) { Yn.yiyor = true; pt('balikKap', { ara: 0.5, sabit: true }); pt('pMmm', { gecik: 0.55, ara: 1 }); s_(2); } else if (Yn.yiyor) { Yn.yiyor = false; pt('takla', { ara: 1 }); } });
    on('meyveAl', function () { ic('balikAl', { ara: 0.2 }); cal('balikSip', { yol: 'ic', kaz: 0.5 }); }); on('meyveAt', function () { ic('kemikUc'); });
    on('yavruSes', function (v) { var a = { cik: 'cik', civ: 'cik', bak: 'cikMerak', merak: 'cikMerak', uyku: 'cikUyku', sevin: 'cikSevin', kanat: 'kanatMini', hop: 'cikUctu', uctu: 'cikUctu', canta: 'cantaKipir' }[v.tur] || 'cik'; if (D.an !== 'zirve') a = 'cantaKipir'; kulak(); cal(a, { p: D.yavru && (D.yavru.x || D.yavru.z) ? D.yavru : null, yakin: 7, dusus: 0.8, yol: 'ic', kaz: a === 'cik' && D.an !== 'zirve' ? 0.65 : 1, ara: 0.3 }); });
    on('oyuncuAdim', function (v) {
      if (Z2.bin && Z2.bin.faz !== 'bekle' && Z2.bin.faz !== 'bitti' || D.mod === 'ucus' || D.kap) return; var m = D.oyuncu.m, z = v.zemin || 'ot', h = D.oyuncu.hiz || 0; if (v.zemin === 'kopru' || D.an === 'kopru' && m > 294 && m < 344) z = 'tahta'; else if (D.an === 'magara' && m > 489 && m < 561) z = 'tas';
      cal(z, { yol: 'ic', kaz: (z === 'ot' ? 0.75 : z === 'tahta' ? 1.2 : 0.9) * (0.45 + 0.55 * kis(h / 6, 0, 1)) * (D.oyuncu.gizli ? 0.55 : 1), pan: (Yn.ad = !Yn.ad) ? 0.06 : -0.06, ara: 0.06 });
    });
    /* anne T. rex: adımı ve yumuşak kükremesi (o burada dost) */
    on('trexAdim', function (v) { kulak(); cal('dev', { p: v.x !== undefined ? v : null, yakin: 7, dusus: 0.8, kaz: 0.42, yol: 'trex', ara: 0.24 }); });
    function anneRaar(v, g) { kulak(); cal('kukreme2', { p: v && v.x !== undefined ? v : null, yakin: 14, dusus: 0.5, kaz: 0.55, gecik: g || 0, sabit: true, yol: 'trex', ara: 2.2 }); s_(1.3); }
    on('kukreme', function () { pt('pOtus', { ara: 3.4 }); }); // 2. bölümde bu olayı pterodaktil yollar; anne T. rex'inki dostSes
    /* dostlar2: anne T. rex ve kaplumbağa */
    on('dostAdim', function (v) { if (v.su) return; kulak(); cal('dev', { p: v.x !== undefined ? v : null, yakin: 7, dusus: 0.8, kaz: 0.4 * kis(v.guc || 1, 0.3, 1.2), yol: 'trex', ara: 0.24 }); });
    on('anneKukre', function () { ic('kukreFeza', { gecik: 0.1, ara: 0.8 }); }); // sırtındayken dokununca Feza da kükrer (anneninki dostSes'ten)
    on('dostSes', function (v) {
      if (v.ad === 'minik') { kulak(); cal(v.tur === 'sevin' ? 'sevin' : 'civ', { p: v.x !== undefined ? v : null, yakin: 9, dusus: 0.7, yol: 'ic', kaz: 0.8, ara: 0.5 }); return; } // yavru T. rex (1. bölümdeki sesi)
      if (v.ad === 'anne') { if (v.tur === 'kukre') anneRaar(v); else { kulak(); cal('mirilti', { p: v.x !== undefined ? v : null, yakin: 10, dusus: 0.6, yol: 'trex', kaz: 0.9, ara: 2 }); } }
      else if (v.tur === 'yuz') { Z2.kulT = 4; ic('kulac', { sabit: false, ara: 0.9 }); } else ic('kapSes', { ara: 2, kaz: 0.9 });
    });
    on('binekIstek', function (v) {
      var f = v.faz, es = Z2.bin && Z2.bin.ad === v.ad ? Z2.bin.faz : null; Z2.bin = f === 'bitti' ? null : { ad: v.ad, faz: f }; if (es === f) return;
      if (v.ad === 'kaplumbaga') { if (f === 'bekle' || f === 'bitti') ic('kapSes', { ara: 1.5, kaz: f === 'bitti' ? 0.7 : 0.9 }); else if (f === 'bin') { ic('zipla'); ic('dalSu', { gecik: 0.75, kaz: 0.8 }); } else if (f === 'ust') ic('kapSes', { ara: 2 }); else if (f === 'in') { ic('zipla'); cal('su', { yol: 'ic', gecik: 0.5 }); } }
      else { if (f === 'bekle') anneRaar(null, 0.2); else if (f === 'bin' || f === 'in') ic('zipla'); else if (f === 'ust') anneRaar(null, 0.1); else if (f === 'bitti') cal('mirilti', { yol: 'trex', kaz: 0.8 }); }
    });
    on('isikMantar', function (v) { var n = kis(v.no | 0, 0, 5); if (Z2.yanik[n]) return; Z2.yanik[n] = 1; Z2.yanan++; ic('mantarNota' + n); if (Z2.yanan === 6) ic('mantarHepsi', { gecik: 1.1 }); });
    on('tikTik', function () { if (!c || c.currentTime - (Yn.tikT || -9) > 2) ic('gagaTik', { ara: 0.7 }); pt('pHm', { gecik: 1.15, kaz: 0.9, ara: 2 }); s_(1.8); });
    on('halka', function (v) { ic('halka' + kis(v.no | 0, 0, 6), { ara: 0.2 }); });
    on('ayGokkusagi', function () { ic('ayIsigi', { gecik: 2.1, ara: 5 }); Yn.sakin = c ? c.currentTime + 5 : 0; });
    on('kanatTik', function (v) { var n = kis(v.no | 0, 1, 3); ic('kanatMini', { ara: 0.2 }); ic('meyveAl' + (n + 1), { kaz: 0.6 }); ic(n === 3 ? 'cikSevin' : 'cik' + n, { gecik: 0.25 }); });
    on('sahneIstek', function (v) {
      var a = v.ad; if (a === 'golge_gecis') { Z2.golge = true; Yn.sus = 7; ic('golgeUyari', { gecik: 0.3 }); cal('kanatRuzgar', { gecik: 0.5, kaz: 0.9, yol: 'dis', ara: 0.8 }); }
      else if (a === 'ptero_cikis') { Z2.golge = true; Yn.sus = 9; pt('pOtus', { gecik: 0.9, ara: 3.4 }); s_(3.2); cal('kuslar', { gecik: 1.4, kaz: 0.5, yol: 'ortam', ara: 3 }); }
      else if (a === 'yaprak_atla') { Z2.atla = true; ic('yaprakAtla', { gecik: 0.15, kaz: 1.4 }); } else if (a === 'yaprak_in') ic('yaprakIn', { gecik: 0.5 });
      else if (a === 'zirve_varis') { Z2.kavus = Z2.gokT = false; } else if (a === 'zirve_canta') { ic('cantaKipir', { gecik: 0.5 }); ic('cantaKipir', { gecik: 1.6 }); }
      else if (a === 'zirve_ucus') { ic('cikUctu', { gecik: 0.4 }); ic('kanatMini', { gecik: 0.1 }); ic('kanatMini', { gecik: 1.3 }); }
      else if (a === 'zirve_kavusma') { Z2.kavus = true; ic('kavus', { gecik: 0.4 }); ic('cikSevin', { gecik: 1.9 }); pt('pMmm', { gecik: 1.2, ara: 1 }); }
      Z2.gokT = a === 'zirve_gokyuzu'; if (Z2.gokT) ic('yaprakAtla', { gecik: 0.3, kaz: 0.8 }); if (a === 'zirve_son') Z2.kavus = true;
    });
    on('sahneBitti', function (v) { if (v.ad === 'zirve_gokyuzu') Z2.gokT = false; if (v.ad === 'kap') { cal('kon', { yol: 'ic' }); cal('yaprak', { yol: 'ic', kaz: 0.5 }); } });
    on('sifirla', sifir2); on('isinla', function () { sifir2(); if (D.an === 'zirve' && DV.durum.oyuncu.m > 950) Z2.kavus = false; }); on('an', function (v) { if (v.id === 'baslik') sifir2(); if (v.id === 'magara') { Z2.yanan = 0; Z2.yanik = {}; } if (v.id === 'dag') Z2.atla = false; });
  }

  /* ================= 3. BÖLÜM: Hıçkıran Yanardağ (sesler: tools/ses/bolum3.py) ================= */
  var OLAY3 = {}; ['trexAdim', 'kukreme', 'trexSes', 'oyuncuAdim', 'kayma', 'kaymaIz', 'sahneIstek', 'yavruSes', 'meyveAl', 'meyveAt', 'trexYe', 'binekIstek', 'binekDokun', 'kukreTik', 'yakalandi', 'sifirla', 'isinla', 'an', 'puf', 'yiginPuf', 'trexTakil'].forEach(function (a) { OLAY3[a] = 1; });
  /* 3. bölümde hiç çalmayan efektler çözülmez (bellek) */
  var DEGIL3 = /^(camur|devcamur|devsu|devuzak|hapsir|kork|uzunboyun|yumurta|takil|vizz|surp_|izBas|donTik|kalpTik|hm$|uzunSes|yukselRuzgar|ucSes|dortnal|yavruHa|hipsi|bulut\d|kasi|tuy|kukreYavru|gegirti|kemik(Al|Kap|Kemir)|nefes|kokla|yuvarlan|sakinEzgi|kukreme(1|3|uzak)|homur|isaret$|ham\d)/;
  var Z3 = { bin: null, plaka: false, kavus: false, pat: 0, tikac: 0, dav: null, bas: 0, basT: -9, hikT: -9, muuT: -9, tx: 0, tz: 0, yuru: 0 };
  function sifir3() { Z3.bin = Z3.dav = null; Z3.plaka = Z3.kavus = Z3.geldi = false; Z3.pat = Z3.tikac = 0; Yn.kayiyor = Yn.yiyor = false; patSus(); }
  function patSus() { if (!Z3.patS) return; var s = Z3.patS; Z3.patS = null; if (s.koyan === c) { try { s.kaz.gain.setTargetAtTime(0, c.currentTime, 0.15); s.stop(c.currentTime + 0.8); } catch (e) { } } }
  /* patlama müziği tek seferlik ve 14 sn; görüntü geride kalırsa (yavaş kare) müzik bir sonraki büyük vuruşta görüntünün saatine çekilir */
  function patCal(sn) {
    var b = tampon.patlamaMuzik; if (!b || !c || !acik || durdu || c.state !== 'running') return; var t = c.currentTime, e = Z3.patS, s = c.createBufferSource(), k = c.createGain(); s.buffer = b; s.connect(k); k.connect(N.muzikKis);
    k.gain.setValueAtTime(sn ? 0.0001 : 1, t); if (sn) k.gain.linearRampToValueAtTime(1, t + 0.03); s.start(t, sn); s.kaz = k; s.koyan = c; s.sifir = t - sn; s.onended = function () { k.disconnect(); }; Z3.patS = s;
    if (e && e.koyan === c) { try { e.kaz.gain.setTargetAtTime(0, t, 0.03); e.stop(t + 0.25); } catch (x) { } }
  }
  function patEs(sn) { if (Z3.pat !== 1 || !c) return; var s = Z3.patS; if (!s || s.koyan !== c || Math.abs(c.currentTime - s.sifir - sn) > 0.09) patCal(sn); }
  function guncelle3(h) {
    var m = D.oyuncu.m, an = D.an, mod = D.mod, bas_ = an === 'baslik', teh = kis(D.trex.tehdit || 0, 0, 1), g = bas_ ? 0 : DV.yol.gun ? kis(DV.yol.gun(m), 0, 1) : 0, bn = Z3.bin, ust = bn && bn.faz !== 'bekle' && bn.faz !== 'bitti', x, t = c.currentTime;
    var tx = D.trex.x, tz = D.trex.z; Z3.yuru = Z3.yuru * 0.6 + 0.4 * Math.min(12, Math.hypot(tx - Z3.tx, tz - Z3.tz) / h) || 0; Z3.tx = tx; Z3.tz = tz; // Stegosaurus gerçekten yürüyor mu (dururken ayak kıpırtısı ses çıkarmasın)
    /* ortam: sabah kuşları → akşam; kor nehrin kadife uğultusu; kumun ipeksi akışı */
    var kus = (1 - yum(0.4, 0.8, g)) * (mod === 'kovalamaca' ? 0.45 - 0.25 * teh : 0.8) * (an === 'karakum' ? 0.4 : 1); if (Yn.sus > 0) kus *= 0.08; Yn.kus += (kus - Yn.kus) * Math.min(1, h * (kus < Yn.kus ? 3 : 0.4));
    dongu('sabah', Yn.kus, 0.3); dongu('aksam', 0.4 * yum(0.55, 0.85, g) * (Z3.pat ? 0.2 : 1), 1.2); dongu('ruzgar', an === 'yamac3' || an === 'sirt' || an === 'karakum' ? 0.85 : 0.5, 0.8);
    var K = DV.yol.KOR, km = K ? (K.m0 + K.m1) / 2 : 634, u = Math.max(0, Math.abs(m - km) - 6); dongu('korUgultu', bas_ ? 0 : Math.max(u < 70 ? 1 / (1 + u / 11) : 0, an === 'zirve3' && !Z3.pat ? 0.5 : 0), 0.5);
    dongu('kumAkis', Yn.kayiyor || mod === 'kayma' ? 0.5 + 0.5 * kis(D.oyuncu.hiz / 12, 0, 1) : 0, 0.15);
    /* müzik */
    if (Z3.pat === 1) muzik(null, { sonus: 0.5 });
    else if (Z3.pat === 2) { muzik('final', { giris: 1.5 }); katman('final_a', 1); }
    else if (bas_ && !D.basladi) { muzik('kesif', { giris: 2 }); katman('kesif_a', 0.75); katman('kesif_b', 0); }
    else if (Z3.plaka) { muzik('gizli', { gecik: 0.5, giris: 0.8 }); katman('gizli_a', 0.95, 0.6); katman('gizli_b', 0.5, 0.6); }
    else if (an === 'sabah' || bas_ || an === 'egrelti3' && !Z3.geldi && m < 58) { muzik('kesif', { giris: 0.5 }); katman('kesif_a', 0.9); katman('kesif_b', 0.8, 1); }
    else if (an === 'davul') { muzik('b3davul', { giris: 0.6 }); katman('b3davul_a', 1, 0.5); katman('b3davul_b', Z3.dav === 'cevap' || Z3.dav === 'bitti' ? 1.15 : Z3.dav ? 0.15 : 0.6, 0.6); }
    else if (an === 'karakum') { muzik('b3kayma', { acele: true }); katman('b3kayma_a', 1, 0.2); }
    else if (an === 'kor') { muzik('b3kor', { giris: 1 }); katman('b3kor_a', 1, 0.8); katman('b3kor_b', Z3.kavus ? 1.2 : 0.12, 1.4); }
    else if (an === 'sirt') { muzik('b3zirve', { giris: 0.8 }); katman('b3zirve_a', ust ? 1 : 0.5, 0.8); katman('b3zirve_b', ust ? 1.1 : 0.1, 1.5); }
    else if (an === 'zirve3') { muzik('b3zirve', { giris: 0.8 }); katman('b3zirve_a', 0.3 + 0.2 * Z3.tikac, 0.8); katman('b3zirve_b', 0.05 + 0.1 * Z3.tikac, 1); }
    else { muzik('b3kovala', { acele: true }); x = MZ.calan; var tur = x && x.tema === 'b3kovala' ? Math.max(0, Math.floor((t - x.t0) / (x.olcu * 16))) : 0;
      katman('b3kovala_a', 1, 0.4); katman('b3kovala_b', mod === 'sahne' ? 0.6 : [1, 0.85, 1, 0.5][tur % 4], 0.6); katman('b3kovala_c', an === 'yamac3' ? 1.1 : 0.3 + 0.7 * Math.max(teh, tur % 2 ? 0.5 : 0), 0.7); }
    if (an !== Yn.sonAn) { Yn.sonAn = an; onden(an); }
    var kon = soz.bitis > t, hedef = soz.bitis + 0.5 > t ? (Z3.pat === 1 ? 0.45 : sozKis()) : t - Z3.hikT < 1.1 ? 0.45 : Yn.trexKis > t ? 0.5 : 1; efKis(kon); if (N.kis !== hedef) kisma(hedef, hedef < 1 ? 0.06 : 0.6);
  }
  function bagla3() {
    var on = DV.on; function s_(sn) { Yn.trexKis = c ? c.currentTime + sn : 0; } function ct() { return c ? c.currentTime : 0; }
    function ic(ad, o) { o = o || {}; o.yol = 'ic'; o.sabit = true; return cal(ad, o); }
    function st(ad, o) { kulak(); o = o || {}; o.p = T(); o.yakin = o.yakin || 13; o.dusus = 0.5; o.yol = 'trex'; return cal(ad, o); } // Stegosaurus'un ağzından
    var SS = { muu: 'sMuu', cagir: 'sMuu', bogur: 'sMuu', gak: 'sMuu', hm: 'sHm', homur: 'sHm', kokla: 'sHm', bak: 'sHm', mirilti: 'sMmm', mutlu: 'sMmm', ye: 'sMmm', sevin: 'sSevin', gidik: 'sSevin', sicra: 'sHm', sasir: 'sSasir', saskin: 'sSasir', hapsir: 'sHapsir', plaka: 'sPlaka', hisir: 'hisir', otur: 'fiskOtur', yat: 'sYat', kuyruk: 'sKuyruk', savur: 'sKuyruk', uyu: 'sMmm', horla: 'sMmm', cigne: 'sCigne' };
    on('trexSes', function (v) { var a = SS[v.tur]; if (!a) { if (tampon[v.tur] || tampon[v.tur + '1']) st(v.tur, { ara: 1 }); return; } if (a === 'sMuu' || a === 'sHm') { if (ct() - Z3.muuT < 3) return; Z3.muuT = ct(); }
      st(a, { ara: a === 'sMmm' ? 2.6 : a === 'sHapsir' || a === 'sCigne' ? 3 : a === 'hisir' ? 0.5 : 0.8, sabit: a === 'sHapsir' || a === 'sYat', kaz: v.tur === 'uyu' || v.tur === 'horla' ? 0.55 : 1 }); if (a === 'sHapsir') s_(2.4); else if (a === 'sMuu') s_(1.4); });
    on('kukreme', function () { if (ct() - Z3.muuT < 3) return; Z3.muuT = ct(); st('sMuu'); s_(1.4); });
    on('trexAdim', function (v) {
      if (D.mod === 'kayma' || D.trex.hal === 'kay' || Z3.yuru < 0.5) return; kulak(); var ara = D.trex.ara === undefined ? D.trex.mesafe : D.trex.ara, kov = D.mod === 'kovalamaca' && !Z3.bin, y = uzaklik(v.x !== undefined ? v : T());
      Yn.gumS = !Yn.gumS; cal('dev', { pan: y.pan * 0.6, kaz: (kov ? kis(0.85 - (kis(ara === undefined ? 12 : ara, 2, 30) - 3) * 0.026, 0.3, 0.85) : Z3.bin ? 0.4 : 0.6 * Math.pow(9 / Math.max(9, y.u), 0.8)) * (Yn.gumS ? 1 : 0.8) * kis(v.guc || 1, 0.4, 1.2), hiz: Yn.gumS ? 1.02 : 1.1, sabit: true, yol: 'trex', ara: 0.26 }); });
    on('trexYe', function (v) { if (v.basla) { Yn.yiyor = true; st('yaprakKap', { ara: 0.5, sabit: true }); Yn.sapur = st('sCigne', { gecik: 0.45, ara: 1, sabit: true }); st('sMmm', { gecik: 1.6, kaz: 0.7 }); s_(2); } else if (Yn.yiyor) { Yn.yiyor = false; if (Yn.sapur) { try { Yn.sapur.stop(ct() + 0.15); } catch (e) { } Yn.sapur = null; } st('sHm', { gecik: 0.2 }); } });
    on('meyveAl', function () { ic('yaprakAl', { ara: 0.2 }); }); on('meyveAt', function () { ic('kemikUc'); cal('yaprak', { yol: 'ic', kaz: 0.5 }); });
    on('plakaRenk', function (v) { ic('plakaRenk', { ara: 1.2, kaz: 0.6 + 0.4 * kis(v.guc === undefined ? 1 : v.guc, 0, 1) }); });
    on('yakalandi', function () { ic('kapKaldir', { ara: 1, kaz: 0.8 }); ic('gidikSes', { gecik: 0.45, kaz: 0.8, ara: 2 }); st('sSevin', { gecik: 0.35, kaz: 0.8, ara: 1 }); });
    /* yavru */
    var YS = { mee: 'mee', civ: 'mee', cik: 'mee', merak: 'meeMerak', bak: 'meeMerak', sevin: 'meeSevin', hop: 'meeMerak', uyku: 'meeUyku', kac: 'minikKac' };
    on('yavruSes', function (v) { kulak(); var a = YS[v.tur] || (v.tur === 'hisir' ? 'yaprak' : 'mee'), y = D.yavru; cal(a, { p: y && (y.x || y.z) ? y : null, yakin: a === 'mee' ? 12 : 8, dusus: 0.7, yol: 'ic', kaz: a === 'yaprak' ? 0.6 : a === 'mee' ? 1.1 : 1, ara: a === 'mee' ? 0.6 : 0.35 }); if (a === 'mee') s_(0.9); });
    /* ayak sesleri: kum, çayır, babanın sırtı (her basamak bir nota) */
    on('oyuncuAdim', function (v) {
      if (Z3.bin && Z3.bin.faz !== 'bekle') return; var z = v.zemin || 'ot', h = D.oyuncu.hiz || 0;
      if (z === 'plaka' || z === 'sirt' || z === 'baba') { Z3.bas = ct() - Z3.basT < 4 ? Math.min(7, Z3.bas + 1) : 0; Z3.basT = ct(); ic('basamak' + Z3.bas, { ara: 0.18 }); return; }
      if (z === 'davul') return; if (D.an === 'karakum' || z === 'kum') z = 'kum'; else if (z !== 'tas' && (D.an === 'kor' || D.an === 'zirve3')) z = 'tas';
      var kum = z === 'kum'; if (!kum && !tampon[z + '1']) z = 'ot'; cal(kum ? 'ot' : z, { yol: 'ic', hiz: kum ? 1.18 : 1, kaz: (z === 'ot' ? 0.75 : 0.85) * (0.45 + 0.55 * kis(h / 6, 0, 1)), pan: (Yn.ad = !Yn.ad) ? 0.06 : -0.06, ara: 0.06 });
    });
    /* fışkıran sular */
    on('gayzer', function (v) { kulak(); var p = v.x !== undefined ? v : null; if (v.faz === 'fokur') cal('fokur', { p: p, yakin: 8, yol: 'dis', kaz: 1.1, ara: 0.3 }); else if (v.faz === 'fisk') cal('fisk', { p: p, yakin: 10, yol: 'dis', ara: 0.5 }); else if (v.faz === 'bitti') cal('fiskIn', { p: p, yakin: 9, yol: 'dis', ara: 0.4 }); });
    /* davul oyunu */
    on('davul', function (v) {
      var n = kis(v.no | 0, 0, 4); if (v.kim === 'baba') { Z3.bd = !Z3.bd; ic('babaDavul' + (Z3.bd ? 1 : 2)); ic('davulTas' + n, { kaz: 0.45 }); return; }
      ic('davulTas' + n, { kaz: v.kim === 'oyun' ? 0.85 : 1 }); if (v.kim === 'feza' && D.davul && D.davul.hedef === v.no) ic('davulDogru', { gecik: 0.05 });
    });
    on('davulTur', function (v) { Z3.dav = v.faz; if (v.faz === 'bitti') ic('davulBitti', { gecik: 0.25, ara: 2 }); });
    /* kara kum */
    on('kayma', function (v) { Yn.kayiyor = !!v.basla; ic(v.basla ? 'kumAtla' : 'kumIn', { ara: 0.8 }); }); on('kaymaIz', function (v) { if (Math.abs(v.yan || 0) > 0.6) cal('ot', { yol: 'ic', kaz: 0.35, ara: 0.45, hiz: 1.25 }); });
    /* sırtta: dağılan kaya yığınları */
    on('yikil', function (v) { st('sKuyruk', { kaz: 0.7, ara: 0.3 }); kulak(); cal('yikil', { p: v.x !== undefined ? v : null, yakin: 14, dusus: 0.5, yol: 'dis', gecik: 0.05, ara: 0.25 }); });
    on('binekIstek', function (v) { var f = v.faz, es = Z3.bin && Z3.bin.faz; Z3.bin = f === 'bitti' ? null : { ad: v.ad, faz: f }; if (es === f) return; if (f === 'bekle') st('sMmm', { ara: 1 }); else if (f === 'bin') { ic('zipla'); ic('meeSevin', { gecik: 0.8 }); } else if (f === 'ust') st('sSevin', { gecik: 0.1 }); else if (f === 'in') ic('zipla'); else if (f === 'bitti') st('sMmm', { kaz: 0.8, ara: 1 }); });
    on('binekDokun', function () { ic('meeSevin', { ara: 2, kaz: 0.7 }); });
    /* zirve: tok-tok ×3, pop, büyük patlama (saatler patlama.js'in başında) */
    on('tikac', function (v) { Z3.tikac = kis(v.no | 0, 1, 3); ic('tikac' + Z3.tikac, { ara: 0.2 }); });
    on('patlama', function (v) {
      if (v.faz === 'basla') { if (Z3.pat === 1) return; Z3.pat = 1; ic('pop', { gecik: 0.35 }); Z3.patS = null; patCal(0); }
      else if (v.faz === 'zirve') { ic('bum', { kaz: 0.82, ara: 3 }); patEs(2); }
      else if (v.faz === 'yagmur') { ic('yagmur', { gecik: 1.5, ara: 5 }); patEs(8); } else if (v.faz === 'bitti') Z3.pat = 2;
    });
    on('patlamaCicek', function (v) { var es = { kalp: 5, yildiz: 6, ayak: 7 }[v.tur]; if (es) patEs(es); var a = { ting: 'ting', kalp: 'havaiKalp', yildiz: 'havaiYildiz', ayak: 'havaiAyak', dalga: 'gokDalga', cicek: 'havai' }[v.tur]; if (a) ic(a, { kaz: 0.75 * kis(v.guc === undefined ? 1 : v.guc, 0.4, 1.1), ara: 0.12 }); });
    /* gelen dostlar */
    on('kanatCirp', function (v) { kulak(); cal('kanat', { p: v && v.x !== undefined ? v : null, yakin: 9, dusus: 0.9, yol: 'trex', kaz: 0.3 + 0.5 * kis((v && v.guc) || 0.6, 0, 1.2), ara: 0.22 }); });
    on('dostAdim', function (v) { if (v.ad === 'baba') return; kulak(); cal('dev', { p: v.x !== undefined ? v : null, yakin: 7, dusus: 0.8, kaz: 0.4 * kis(v.guc || 1, 0.3, 1.2), yol: 'trex', ara: 0.24 }); });
    function anneRaar(v) { kulak(); cal('kukreme2', { p: v && v.x !== undefined ? v : null, yakin: 14, dusus: 0.5, kaz: 0.55, sabit: true, yol: 'trex', ara: 2.2 }); s_(1.3); }
    on('dostSes', function (v) { kulak(); var p = v.x !== undefined ? v : null;
      if (v.ad === 'minik') cal(v.tur === 'sevin' ? 'sevin' : 'civ', { p: p, yakin: 9, dusus: 0.7, yol: 'ic', kaz: 0.8, ara: 0.5 }); else if (v.ad === 'anne') { if (v.tur === 'kukre') anneRaar(v); else cal('mirilti', { p: p, yakin: 10, dusus: 0.6, yol: 'trex', kaz: 0.9, ara: 2 }); }
      else if (v.ad === 'ptero' || v.ad === 'pteroYavru') cal(v.ad === 'pteroYavru' ? 'pKisa' : v.tur === 'sevin' ? 'pSevin' : v.tur === 'mutlu' || v.tur === 'mirilti' ? 'pMmm' : v.tur === 'cagir' ? 'pOtus' : 'pKisa', { p: p, yakin: 14, dusus: 0.5, yol: 'trex', hiz: v.ad === 'pteroYavru' ? 1.5 : 1, kaz: 0.8, ara: 1.2 });
      else st(SS[v.tur] || 'sMmm', { ara: 1.5 }); });
    on('kukreTik', function () { ic('kukreFeza', { ara: 0.8 }); });
    on('sahneIstek', function (v) {
      var a = v.ad; if (a !== 'plaka') Z3.plaka = false;
      if (a === 'ptero_birak') { cal('pMmm', { yol: 'trex', gecik: 1.2, ara: 3 }); cal('kanatRuzgar', { yol: 'dis', kaz: 0.7, ara: 2 }); }
      else if (a === 'plaka') { Z3.plaka = true; Yn.sus = 7; for (var i = 0; i < 4; i++) cal('hisir', { yol: 'trex', gecik: 0.5 + i * 0.95, kaz: 0.45 + 0.16 * i, pan: i % 2 ? -0.3 : 0.2 }); ic('sPlaka', { gecik: 2.6 }); }
      else if (a === 'davul_kur') st('sHm', { gecik: 0.6 }); else if (a === 'davul_bitir') st('sSevin', { gecik: 0.3 }); else if (a === 'kopru') { st('sMmm', { gecik: 0.4 }); st('sYat', { gecik: kis((v.sure || 4) * 0.4, 0.8, 2.6), sabit: true, ara: 4 }); }
      else if (a === 'kavusma') { Z3.kavus = true; ic('kavus3', { gecik: 0.8 }); st('sMmm', { gecik: 2.4 }); s_(2); } else if (a === 'aileler') ic('tadaa3', { gecik: 1.0, ara: 4 }); else if (a === 'kuyruk') st('sKuyruk', { gecik: 0.5, ara: 0.8 });
      else if (a === 'son3') { st('sMmm', { gecik: 1.5, kaz: 0.8 }); ic('meeUyku', { gecik: 3.2 }); }
    });
    on('sahneBitti', function (v) { if (v.ad === 'plaka') { Z3.plaka = false; Z3.geldi = true; } if (v.ad === 'kap') { cal('kon', { yol: 'ic' }); cal('yaprak', { yol: 'ic', kaz: 0.5 }); } });
    on('sifirla', sifir3); on('isinla', function (v) { if (!v || !v.kurtarma) { sifir3(); if (D.an === 'sirt' || D.an === 'zirve3') Z3.kavus = true; } }); on('an', function (v) { if (v.id === 'baslik') sifir3(); if (v.id !== 'davul') Z3.dav = null; if (v.id !== 'sabah' && v.id !== 'egrelti3') Z3.plaka = false; });
  }

  DV.ses = { cal: cal, ornek: ornek, soyle: soyle, muzik: muzik, konusuyor: function () { return !!c && c.state === 'running' && soz.bitis > c.currentTime; }, kalan: sozKalan, sozAd: function () { return soz.ad; }, get baglam() { return c; }, get N() { return N; }, tampon: tampon,
    durum: function () { return { ct: c && c.currentTime, hal: c && c.state, tema: MZ.tema, calan: MZ.calan && MZ.calan.tema, seviye: Object.assign({}, MZ.seviye), dongu: Object.keys(don).map(function (k) { return k + ':' + don[k].v.toFixed(2); }), tampon: Object.keys(tampon).length, ses: ses.length, mb: +(Object.keys(tampon).reduce(function (a, k) { return a + tampon[k].length * tampon[k].numberOfChannels * 4; }, 0) / 1e6).toFixed(1) }; } };
  DV.modul('ses', {
    durmaz: false, guncelle: guncelle,
    kur: async function () {
      acik = DV.tercih.al('ses') !== false; if (KAPALI || !AC) return; kur1(); bagla(); if (B2) bagla2(); if (B3) bagla3(); setInterval(bekci, 1000); setInterval(sozSur, 120); if (acik) await yuklen(); else yukleHepsi = yuklen;
    }
  });
  async function yuklen() {
      var EK = B3 ? '3' : B2 ? '2' : ''; EK = [yukle('efekt'), yukle('efektdag'), yukle('muzik_ezgi' + (B3 ? 3 : B2 ? 2 : 1))].concat(EK ? [yukle('efekt' + EK)] : []);
      /* önce anlatıcı: ilk söz efektlerin çözülmesini beklemesin */
      await yukle(DV.bolum>=4 ? 'anlatici'+DV.bolum : B3 ? 'anlatici3' : B2 ? 'anlatici2' : 'anlatici'); await cozHepsi(window.SES_ANLATICI || {}, 's:', false); sozHazir = true; sozSur(); await Promise.all(EK);
      var E = window.SES_EFEKT || {}; if (B2 || B3) Object.keys(E).forEach(function (a) { if ((B3 ? DEGIL3 : YALNIZ1).test(a)) delete E[a]; }); Object.keys(E).forEach(function (a) { SURE[a] = E[a].s; }); await cozHepsi(E, '', false);
      if (Yn.ezgiIst && simdi() - Yn.ezgiIst < 2.5) ezgi('ac', 0.05);
      /* gerisi oyunu bekletmesin */
      yukle('ortam').then(function () { return B3 ? yukle('ortam3') : B2 ? yukle('ortam2') : null; }).then(function () { return B3 ? yukle('muzik_b3patlama') : null; }).then(function () { var O = {}, E = window.SES_EFEKT; if (B2 || B3) { delete E.kayma; delete E.selale; } if (B3) { delete E.nehir; if (E.patlamaMuzik && E.patlamaMuzik.b) { var PM = { patlamaMuzik: E.patlamaMuzik }; cozHepsi(PM, '', false); delete E.patlamaMuzik; } } Object.keys(E).forEach(function (a) { if (E[a].b) { O[a] = E[a]; SURE[a] = E[a].s; } }); return cozHepsi(O, '', true); }).then(function () { return acik && muzikHazirla('kesif'); }).then(async function () { for (var t of B3 ? ['gizli', 'b3kovala', 'b3davul', 'b3kayma', 'b3kor', 'b3zirve', 'final'] : B2 ? ['gizli', 'b2kovala', 'b2nehir', 'b2magara', 'b2suzul', 'b2ay'] : ['gizli', 'kovala', 'uzun', 'kaydirak', 'ucbin', 'final']) { await ara(250); if (!acik) return; await muzikHam(t); } });
  }
})();
