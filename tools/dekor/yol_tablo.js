/* yol.js'ten kütük/yuva çevresinin zemin tablosunu çıkarır → <atolye>/dekor/yol.json. node tools/dekor/yol_tablo.js */
global.window = global; global.location = { search: '' }; global.addEventListener = () => {}; global.THREE = { Vector3: function () {} };
const fs = require('fs'), path = require('path'), k = path.join(__dirname, '../../src/');
for (const f of ['cekirdek.js', 'yol.js']) (0, eval)(fs.readFileSync(k + f, 'utf8'));
const Y = DV.yol, o = { m0: 340, dm: 0.25, d0: -5, dd: 0.25, egri: [], h: [] };
for (let i = 0; i <= 120; i++) { const m = o.m0 + i * o.dm; o.egri.push(Y.egri(m)); const r = []; for (let j = 0; j <= 40; j++) r.push(Y.yukseklik(Y.egri(m) + o.d0 + j * o.dd, -m)); o.h.push(r); }
o.engel = Y.ENGEL; fs.writeFileSync('C:/Users/gktgk/dino-atolye/dekor/yol.json', JSON.stringify(o)); console.log('tamam', o.egri[60], o.h[60][20]);
