/* Yükleme ekranı: three.js'den ÖNCE çalışır, hemen görünür. Çizgi roman yumurtası: yüklendikçe çatlar, sonunda tepesi fırlar, yavru görünür.
   Resim dosyası yok (hepsi SVG). Sahibi: arayuz ajanı.   window.DV_ACILIS = { ilerle(0..1), bitir(geriCagri) } */
(function () {
  'use strict';
  var M = '#1b1420', GK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'];
  function P(d, dolgu, k, ek) { return '<path d="' + d + '" fill="' + (dolgu || 'none') + '" stroke="' + M + '" stroke-width="' + (k === undefined ? 6 : k) + '" stroke-linejoin="round" stroke-linecap="round" ' + (ek || '') + '/>'; }
  function E(x, y, rx, ry, d, k) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + d + '"' + (k ? ' stroke="' + M + '" stroke-width="' + k + '"' : '') + '/>'; }
  function goz(x, y) { return E(x, y, 17, 19, '#fff', 4) + E(x + 2, y + 3, 11, 12, M) + E(x + 6, y - 2, 4, 4, '#fff'); }
  var yay = ''; for (var i = 0; i < 7; i++) { var rx = 350 - i * 22, ry = 320 - i * 22; yay += '<path d="M' + (400 - rx) + ' 440A' + rx + ' ' + ry + ' 0 0 1 ' + (400 + rx) + ' 440" fill="none" stroke="' + GK[i] + '" stroke-width="23"/>'; }
  /* kabuk kenarı: alt ve üst parça aynı zikzakta ayrılır */
  var ZIK = 'L312 332 L352 296 L400 336 L446 298 L488 334 L528 300';
  var ALT = 'M272 300 ' + ZIK + ' C536 402 480 470 400 470 C320 470 264 402 272 300Z';
  var UST = 'M272 300 C268 200 330 108 400 108 C470 108 532 200 528 300 L488 334 L446 298 L400 336 L352 296 L312 332Z';
  function benek(l) { return l.map(function (b) { return E(b[0], b[1], b[2], b[2] * 1.2, b[3]); }).join(''); }
  /* [yol, başladığı oran, bittiği oran] */
  var C = [['M400 336 L386 300 L410 270 L390 236', .05, .3], ['M352 296 L336 262 L356 236 L338 206', .25, .5], ['M446 298 L466 268 L448 240 L470 208', .45, .7], ['M390 236 L412 208 L396 180 L414 150', .65, .9], ['M272 300 ' + ZIK, .7, 1]];
  var yuva = P('M196 430 C250 470 560 470 604 424 C590 500 510 540 400 540 C286 540 208 500 196 430Z', '#c8743a', 8) +
    P('M210 452 Q400 520 590 440 M240 486 Q400 540 560 484 M270 520 L330 470 M470 528 L540 456 M188 420 L250 462 M612 414 L548 462', null, 5);
  var svg = '<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"><g class="gok">' + yay + '</g>' +
    '<g class="yumurta">' +
    '<g class="yavru">' + P('M306 330 C296 240 340 190 400 190 C460 190 504 240 494 330 C500 400 300 400 306 330Z', '#ffe39a') + P('M370 194 L384 166 L398 190 L416 170 L424 196', '#ff9a3c', 4) + goz(366, 262) + goz(434, 262) + P('M376 298 Q400 318 424 298', null, 5) + E(342, 296, 13, 8, '#ff9a7a') + E(458, 296, 13, 8, '#ff9a7a') + '</g>' +
    P(ALT, '#fff3cf', 8) + benek([[316, 392, 13, '#ff9a3c'], [420, 428, 16, '#5fd668'], [486, 376, 11, '#4b8dff']]) +
    '<g class="kapak">' + P(UST, '#fff3cf', 8) + benek([[352, 196, 14, '#a864f0'], [448, 232, 17, '#ff9a3c'], [396, 148, 9, '#3fd3d0'], [312, 268, 10, '#5fd668']]) + E(336, 176, 11, 24, '#fff') +
    C.map(function (c) { return '<path class="cat" pathLength="1" fill="none" stroke="' + M + '" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" d="' + c[0] + '"/>'; }).join('') + '</g></g>' + yuva + '</svg>';
  var ust = document.getElementById('ust'), k = document.createElement('div'); k.id = 'acilis';
  /* 2. bölüm: gün batımı göğü ve üstten geçen kocaman kanatlı gölge */
  var KN = 'M14 -8 C70 -92 160 -120 262 -76 C222 -62 200 -36 192 2 C160 -20 132 -14 112 22 C84 0 52 6 24 44Z';
  if (window.DV_BOLUM === 2) { k.className = 'iki'; svg += '<svg class="golge" viewBox="-280 -130 560 240" xmlns="http://www.w3.org/2000/svg"><g fill="#2b2350"><path d="' + KN + '"/><path transform="scale(-1 1)" d="' + KN + '"/><path d="M-34 -16 C-40 40 -20 86 0 92 C20 86 40 40 34 -16 L14 -70 L-60 -96 L-10 -60Z"/></g></svg>'; }
  /* 3. bölüm: sabah; yumurtanın arkasında ağzı kor gibi parlayan yanardağ, ara ara "hık" deyip halka duman üfler */
  if (window.DV_BOLUM === 3) { k.className = 'uc';
    svg = '<svg class="dag" viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg">' + [0, 1].map(function (h) { return '<g class="hlk h' + h + '"><ellipse cx="400" cy="70" rx="92" ry="30" fill="none" stroke="' + M + '" stroke-width="44"/><ellipse cx="400" cy="70" rx="92" ry="30" fill="none" stroke="#fff" stroke-width="29"/><path d="M322 84 Q400 118 478 84" fill="none" stroke="#c9d9f4" stroke-width="8" stroke-linecap="round"/></g>'; }).join('') +
      '<g class="hop">' + P('M-60 540 C120 470 210 330 290 150 Q400 112 510 150 C590 330 680 470 860 540Z', '#9a6cc8', 8) + '<path d="M400 134 Q470 134 506 154 C584 330 672 466 836 534 L520 534 C560 400 440 300 400 134Z" fill="#7a52b0"/>' +
      P('M284 162 Q400 98 516 162 C540 226 512 262 488 222 C470 250 476 330 444 326 C414 322 430 246 404 238 C378 246 384 288 356 284 C332 280 340 236 318 238 C284 244 270 208 284 162Z', '#ff8a2a', 7) + E(400, 152, 113, 27, "#ffe04a", 6) + '</g></svg>' + svg; }
  /* yükleme çubuğu (ebeveyn isteği, 23 Aralık 2026): gökkuşağı doldukça üstünde minik yumurta yuvarlanır, yuvaya varınca büyük yumurta açılır */
  var mini = '<svg viewBox="-34 -40 68 80" xmlns="http://www.w3.org/2000/svg">' + P('M0 -34 C17 -34 28 -8 28 8 C28 24 16 34 0 34 C-16 34 -28 24 -28 8 C-28 -8 -17 -34 0 -34Z', '#fff3cf', 6) + E(-9, -8, 6, 7, '#ff9a3c') + E(11, 4, 7, 8, '#5fd668') + E(-6, 18, 5, 5, '#4b8dff') + '</svg>';
  var hedef = '<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">' + P('M8 26 C22 38 78 38 92 26 C90 52 74 64 50 64 C26 64 10 52 8 26Z', '#c8743a', 6) + P('M14 38 Q50 58 88 34 M24 52 Q52 64 78 50', null, 4) + '</svg>';
  svg += '<div class="ycubuk"><div class="yoluk"><div class="ydolgu"><u><i></i></u></div></div><div class="yhedef">' + hedef + '</div><div class="yyol"><div class="yyum"><b>' + mini + '</b></div></div></div>';
  k.innerHTML = svg; ust.appendChild(k);
  var yol = k.querySelectorAll('.cat'), oran = 0, bitti = false;
  /* sure: çubuğun o noktaya kaç saniyede varacağı (uzun adımlarda durmadan, yavaşlayarak ilerler) */
  function ilerle(o, sure) {
    if (o <= oran) return; oran = Math.min(1, o); k.style.setProperty('--sure', (sure || .5) + 's');
    for (var i = 0; i < C.length; i++) { var t = Math.max(0, Math.min(1, (oran - C[i][1]) / (C[i][2] - C[i][1]))); yol[i].style.strokeDashoffset = 1.02 * (1 - t); }
    k.style.setProperty('--o', oran);
  }
  /* ilk %30: dosyalar geldikçe; kalanı: dünya kurulurken ('yukleme' olayı, arayuz.js); en uzun adım 'isitma' */
  var gelen = 0; document.addEventListener('load', function (e) { if (e.target.tagName === 'SCRIPT' && !window.DV_HAZIRLIK) ilerle(.3 * Math.min(1, ++gelen / [0, 36, 41, 44][window.DV_BOLUM || 1])); }, true);
  window.DV_ACILIS = { ilerle: ilerle, bitir: function (f) {
    if (bitti) return; bitti = true; ilerle(1);
    setTimeout(function () { k.classList.add('acil'); }, 550); setTimeout(function () { k.classList.add('git'); if (f) f(); }, 2000); setTimeout(function () { k.remove(); }, 2900); } };
  ilerle(.03);
})();
