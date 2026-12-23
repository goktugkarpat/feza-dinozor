#!/usr/bin/env python3
"""Feza'nın hareketinin sayısal testi (görünmez tarayıcı, çizim yok, ~20 sn).
  python tests/oyuncu_test.py            hepsi
  python tests/oyuncu_test.py --tam      gerçek sayfa (index.html, bütün modüller) ile akıllı + çocuk, baştan sona (~1 dk)
Gerçek: cekirdek, yol, oyuncu, senaryo, kamera. Taklit: görüntü, T. rex, yavru.
Bakılanlar: baştan sona ve her andan bitirme (akıllı / beceriksiz çocuk / parmaksız), 30-60-120 kare tutarlılığı, takılma, dünyadan çıkma,
suya batma, gövdenin içine girme, hapşırık, parmak noktası doğruluğu (arkadan ve önden bakan kamera), avuç/kenar/iptal güvenliği."""
import json, pathlib, sys, tempfile, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
kok = pathlib.Path(__file__).resolve().parent.parent
def s(yol): return f'<script src="{kok.joinpath(yol).as_uri()}"></script>'
SAYFA = f"""<!doctype html><meta charset=utf-8><style>body{{margin:0;overflow:hidden}}canvas{{display:block;width:100vw;height:100vh}}</style><canvas id=tuval></canvas><div id=ust></div>
{s('lib/three.js')}{s('src/cekirdek.js')}{s('src/yol.js')}
<script>
DV.elle = true;
DV.modul('goruntu', {{ kur() {{ const k = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 600); DV.ctx = {{ sahne: new THREE.Scene(), kamera: k, tuval: document.getElementById('tuval'), gunes: new THREE.DirectionalLight(), cizici: {{ domElement: document.getElementById('tuval') }} }}; }}, ciz() {{}} }});
DV.modul('yavru', {{ guncelle() {{ const y = DV.durum.yavru, e = DV.yol.engel('yumurta')[0]; y.x = e.x; y.y = e.y; y.z = e.z; }} }});
DV.modul('trex', {{ guncelle(dt) {{ const r = DV.durum.trex, o = DV.durum.oyuncu; r.m = DV.yaklas(r.m, o.m - 10, 1.5, dt); DV.yol.dunya(r.m, 0, T.v); r.x = T.v.x; r.y = T.v.y; r.z = T.v.z; r.mesafe = o.m - r.m; r.bakiyor = DV.durum.mod === 'gizlilik' && DV.durum.t % 6 > 3.5; }} }});
const T = {{ v: new THREE.Vector3() }};
</script>
{s('src/oyuncu.js')}{s('src/senaryo.js')}{s('src/kamera.js')}
<script>
DV.basla();
/* bir koşu: her adımda kuralları denetle */
function kosu(q) {{
  const D = DV.durum, o = D.oyuncu, Y = DV.yol, I = DV.moduller.oyuncu.ic, say = {{ kurtarma: 0, siyrildi: 0, zipla: 0, sicrat: 0, adim: 0, kayma: 0, yakalandi: 0, kalkti: 0, gizli: 0, suda: 0 }}, hata = [];
  D.basladi = false; DV.ayar.oto = false; DV.olay('sifirla'); I.oto(q.oto !== 'yok', q.oto === 'cocuk', q.tohum, q.sabit); DV.senaryo.basla(q.an);
  T.say = say; T.son = false; let t = 0, em = o.m, pm = o.m, pt = 0, eB = D.basladi, hapT = q.hap || 1e9, anlar = {{}};
  const h = (a) => {{ if (hata.length < 6) hata.push(a + ' m' + o.m.toFixed(1) + ' d' + o.d.toFixed(2) + ' ' + o.hal + ' ' + D.an + ' t' + t.toFixed(1)); }};
  while (t < (q.sn || 420) && !T.son) {{
    T.isin = false; if (q.once) q.once(t); DV.adim(q.dt); t += q.dt; anlar[D.an] = (anlar[D.an] || 0) + q.dt;
    if (![o.x, o.y, o.z, o.m, o.d, o.yon, o.hiz].every(Number.isFinite)) {{ h('SAYI DEGIL'); break; }}
    const w = Y.yariEn(o.m); if (Math.abs(o.d) > w + .7) h('dunyadan cikti');
    const adim = Math.abs(o.m - em); if (!T.isin && !(D.kamera.kesim && !D.kontrol) && adim > 20 * q.dt + .25) /* kamera kesmesinde ışınlanma görünmez */ h('sicrama ' + adim.toFixed(2)); em = o.m;
    const z = I.zemin(o.x, o.z); if (o.y < z - .85) h('yere batti ' + (z - o.y).toFixed(2));
    if (o.m > 521 && o.m < 544 && o.y < Y.NEHIR.y - .6) h('suya batti');
    if (D.kontrol) for (const c of I.DAIRE) {{ if (c.yumurta) continue; const u = Math.hypot(o.x - c.x, o.z - c.z); if (u < c.r + .1) h('govdenin icinde'); }}
    if (o.gizli) say.gizli += q.dt; if (o.hal === 'su') say.suda += q.dt;
    if (D.kontrol && (D.mod === 'kovalamaca' || D.mod === 'kayma')) {{ if (t - pt > 1.5) {{ if (o.m - pm < 2.6 && pt) h('takildi ' + (o.m - pm).toFixed(2)); pt = t; pm = o.m; }} }} else {{ pt = 0; }}
    if (t > hapT && D.kontrol && (D.mod === 'kovalamaca' || D.mod === 'gizlilik')) {{ hapT = t + (q.hap || 9); T.hm = o.m; DV.olay('sahneIstek', {{ ad: 'hapsirik' }}); }}
    if (o.m >= (q.bit || 1e9)) break;
  }}
  if (!T.son && !(o.m >= (q.bit || 1e9))) h('BITMEDI');
  return {{ t: +t.toFixed(1), m: +o.m.toFixed(1), hata, say, anlar: Object.fromEntries(Object.entries(anlar).map(([k, v]) => [k, +v.toFixed(1)])) }};
}}
DV.on('bitti', () => T.son = true); DV.on('isinla', v => {{ T.isin = true; if (v.kurtarma && T.say) T.say.kurtarma++; }});
for (const a of ['siyrildi', 'zipla', 'sicrat', 'kayma', 'yakalandi', 'kalkti']) DV.on(a, () => T.say && T.say[a]++); DV.on('oyuncuAdim', () => T.say && T.say.adim++);
/* parmak */
function parmak(tur, x, y, o) {{ (tur === 'pointerdown' ? DV.ctx.tuval : window).dispatchEvent(new PointerEvent(tur, Object.assign({{ pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, width: 40, height: 40, bubbles: true, cancelable: true, buttons: 1 }}, o))); }}
</script>"""
JS_PARMAK = """() => {
  const D = DV.durum, o = D.oyuncu, Y = DV.yol, M = DV.moduller.oyuncu, I = M.ic, k = DV.ctx.kamera, sonuc = [], v = new THREE.Vector3(); I.oto(false);
  const tut = (ad, iyi, ek) => sonuc.push([ad, !!iyi, ek]);
  const kur = (an, mod, m, d) => { D.basladi = true; D.kontrol = true; D.an = an; D.mod = mod; M.isinla(m, d); o.kucakta = true; };
  const kam = (arka, yan) => { const a = Y.yon(o.m); k.position.set(o.x - Math.sin(a) * arka + yan, o.y + 3.6, o.z - Math.cos(a) * arka); k.lookAt(o.x, o.y + 1, o.z); k.updateMatrixWorld(); };
  const ekran = (x, y, z) => { v.set(x, y, z).project(k); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight]; };
  const yurut = (sn, f) => { for (let i = 0; i < sn * 60; i++) { if (f) f(); D.t += 1 / 60; M.guncelle(1 / 60); } };
  // 1 serbest: kısa dokunuş, sabit kamera; her açıda dokunulan yere varır ve durur
  for (const [ark, yn] of [[9, 0], [-8, 1], [1, 9], [2, -9]]) { kur('isaret', 'kesif', 60, 0); kam(ark, yn); const hm = 62.5, hd = -1.5, hx = Y.egri(hm) + hd, hz = -hm, e = ekran(hx, Y.yukseklik(hx, hz), hz); parmak('pointerdown', e[0], e[1]); parmak('pointerup', e[0], e[1]); yurut(4);
    const u = Math.hypot(o.x - hx, o.z - hz); tut('dokunulan yere varır, kamera ' + ark + ',' + yn, u < .5 && o.hiz < .3, +u.toFixed(2)); }
  // 2 kovalamaca: önden / arkadan kamera; Feza parmağın sütununa gelir
  for (const ark of [9, -9]) for (const hd of [-3, 3]) { kur('kacis1', 'kovalamaca', 100, 0); let e; const f = () => { kam(ark, 0); const m = o.m + (ark > 0 ? 5 : 2), x = Y.egri(m) + hd; e = ekran(x, Y.yukseklik(x, -m), -m); parmak(f.n ? 'pointermove' : 'pointerdown', e[0], e[1]); f.n = 1; }; yurut(2.2, f); parmak('pointerup', e[0], e[1]);
    tut((ark > 0 ? 'arkadan' : 'önden') + ' kamera, parmak d=' + hd, Math.abs(o.d - hd) < .9 && o.m > 108, +o.d.toFixed(2)); }
  { kur('kacis1', 'kovalamaca', 100, 0); let e, q = 0; const f = () => { kam(q < 60 ? 9 : -9, 0); D.kamera.kesim = q === 60; if (!q) { const x = Y.egri(105) + 2.5; e = ekran(x, Y.yukseklik(x, -105), -105); parmak('pointerdown', e[0], e[1]); } q++; }; yurut(1, f); const d0 = o.d; yurut(.45, f); const d1 = o.d; yurut(2, f); D.kamera.kesim = false; parmak('pointermove', e[0] + 40, e[1]); parmak('pointerup', e[0], e[1]);
    tut('kamera kesmesinden sonra yarım saniye eski yön, sonra yeni', d0 > 1.2 && d1 > d0 - .3 && o.d < 0, [d0, d1, o.d].map(v => +v.toFixed(1))); }
  // 3 güvenlik
  const dur = (ad, f) => { kur('isaret', 'kesif', 60, 0); kam(9, 0); f(); yurut(1); tut(ad, Math.abs(o.m - 60) < .35, +o.m.toFixed(2)); parmak('pointerup', 0, 0); parmak('pointerup', 0, 0, { pointerId: 2 }); parmak('pointercancel', 0, 0); };
  const X = innerWidth / 2, YY = innerHeight * .35;
  dur('üst şerit yok sayılır', () => parmak('pointerdown', X, 20)); dur('alt şerit yok sayılır', () => parmak('pointerdown', X, innerHeight - 30)); dur('avuç içi yok sayılır', () => parmak('pointerdown', X, YY, { width: 200, height: 160 }));
  dur('tutan başparmak yok sayılır', () => parmak('pointerdown', 6, YY)); dur('iptal bırakır', () => { parmak('pointerdown', X, YY); parmak('pointercancel', X, YY); }); dur('arka plana geçiş bırakır', () => { parmak('pointerdown', X, YY); dispatchEvent(new Event('blur')); });
  dur('kontrol kapalıyken hareket yok', () => { D.kontrol = false; parmak('pointerdown', X, YY); });
  kur('isaret', 'kesif', 60, 0); kam(9, 0); parmak('pointerdown', X, YY); parmak('pointerdown', X, YY, { pointerId: 2, width: 200 }); yurut(1, () => kam(9, 0)); parmak('pointermove', X + 40, YY); tut('avuç gelince parmak sürer', o.m > 61.5, +o.m.toFixed(2)); parmak('pointerup', X, YY); const m0 = o.m; yurut(.6); const m1 = o.m; yurut(1); tut('bırakınca durur', o.m - m1 < .05 && m1 - m0 < 1.2, +(m1 - m0).toFixed(2));
  // geriye en çok 12 m
  kur('isaret', 'kesif', 70, 0); I.H.var = false; let enGeri = 99, donus = 0; yurut(12, () => { if (o.m < enGeri) { enGeri = o.m; donus = 0; } donus = Math.max(donus, o.m - enGeri); kam(-9, 0); const m = o.m - 6, e = ekran(Y.egri(m), Y.yukseklik(Y.egri(m), -m), -m); parmak(I.n1 ? 'pointermove' : 'pointerdown', e[0], e[1]); I.n1 = 1; }); parmak('pointerup', 0, 0); tut('geriye en çok 12 m', enGeri > 57 && enGeri < 60, [enGeri, o.m].map(v => +v.toFixed(1)));
  return sonuc; }"""
bas = time.time(); kotu = 0
if "--tam" in sys.argv:
    with sync_playwright() as p:
        t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        for ek in ("&oto", "&oto=cocuk&tohum=1", "&oto=cocuk&tohum=2"):
            pg = t.new_page(viewport={"width": 800, "height": 600}); pg.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0" + ek); pg.wait_for_function("window.DV&&DV.hazir", timeout=90000)
            r = pg.evaluate("""()=>{DV.elle=true;const D=DV.durum,o=D.oyuncu,n={};let son=false,kur=0;for(const a of ['yakalandi','kalkti','siyrildi','gordu'])DV.on(a,()=>n[a]=(n[a]||0)+1);DV.on('bitti',()=>son=true);DV.on('isinla',v=>{if(v.kurtarma)kur++});
              const an={},y=[];let t=0,pm=o.m,ps=0;while(!son&&t<600){DV.adim(1/60);t+=1/60;an[D.an]=(an[D.an]||0)+1/60;ps+=1/60;if(ps>10){if(Math.abs(o.m-pm)<1&&D.basladi)y.push(D.an+' '+D.mod+' '+o.hal+' m'+o.m.toFixed(1)+' trex '+D.trex.hal);pm=o.m;ps=0}}
              return {son,t:+t.toFixed(0),m:+o.m.toFixed(1),kur,n,an:Object.fromEntries(Object.entries(an).map(([k,v])=>[k,+v.toFixed(0)])),yavas:y.slice(0,6),hata:DV.hatalar.slice(0,4)}}""")
            kotu += not r["son"] or r["kur"] > 0 or bool(r["hata"]); print(ek, json.dumps(r, ensure_ascii=False)); pg.close()
        t.close()
    print("GEÇTİ" if not kotu else "SORUN", f"({time.time() - bas:.0f} sn)"); sys.exit(1 if kotu else 0)
with tempfile.TemporaryDirectory() as g, sync_playwright() as p:
    f = pathlib.Path(g, "t.html"); f.write_text(SAYFA, encoding="utf-8")
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"]); pg = t.new_page(viewport={"width": 1366, "height": 1024})
    pg.on("pageerror", lambda e: print("SAYFA HATASI", e)); pg.goto(f.as_uri() + "?sessiz"); pg.wait_for_function("DV.hazir", timeout=20000); pg.evaluate("DV.elle=true")
    def yaz(ad, r):
        global kotu
        iyi = not r["hata"] and r["say"]["kurtarma"] == 0 and r["say"]["yakalandi"] <= r["say"]["kalkti"]; kotu += not iyi
        y = r["say"]; print(("  ok  " if iyi else "HATA  ") + f"{ad:34s} {r['t']:6.1f} sn  m{r['m']}  sıyrılma {y['siyrildi']} zıplama {y['zipla']} su {y['suda']:.1f} hapşırık {y['yakalandi']}/{y['kalkti']} kurtarma {y['kurtarma']}", *r["hata"], sep="\n        " if r["hata"] else " ")
        return r
    K = lambda **q: pg.evaluate("q=>kosu(q)", q)
    r = {n: yaz(f"akıllı, saniyede {n} kare", K(oto="iyi", an="yumurta", dt=1 / n)) for n in (30, 60, 120)}
    print("      anlar (60):", json.dumps(r[60]["anlar"], ensure_ascii=False)); fark = max(x["t"] for x in r.values()) / min(x["t"] for x in r.values())
    print(("  ok  " if fark < 1.05 else "HATA  ") + f"kare hızından bağımsız: en uzun/en kısa {fark:.3f}"); kotu += fark >= 1.05
    for i in range(1, 7): x = yaz(f"beceriksiz çocuk {i}", K(oto="cocuk", tohum=i, an="yumurta", dt=1 / (30 if i % 2 else 60), sn=600))
    print("      anlar (çocuk 6):", json.dumps(x["anlar"], ensure_ascii=False))
    for an in "isaret kacis1 kutuk egrelti kacis2 kaydirak sonkosu yuva".split(): yaz(f"ortadan: {an}", K(oto="iyi", an=an, dt=1 / 60))
    yaz("parmaksız: kacis1 → kütük çıkışı", K(oto="yok", an="kacis1", dt=1 / 60, bit=367, sn=90)); yaz("parmaksız: kacis2 → bitiş", K(oto="yok", an="kacis2", dt=1 / 60, sn=120))
    for i, hap in enumerate((3.1, 4.3, 5.7, 7.9)): yaz(f"her {hap} sn'de hapşırık", K(oto="cocuk" if i % 2 else "iyi", tohum=20 + i, an="kacis1", dt=1 / 60, hap=hap, sn=500))
    say, kotuler = 0, []
    for d10 in range(-80, 81, 5):
        for an, bit in (("kacis1", 343), ("kacis2", 576), ("sonkosu", 740)):
            x = K(oto="iyi", an=an, dt=1 / 60, bit=bit, sn=75, sabit=d10 / 10); say += 1
            if x["hata"] or x["say"]["kurtarma"]: kotuler.append((an, d10 / 10, x["hata"][:2]))
    print(("HATA  " if kotuler else "  ok  ") + f"inatçı parmak (hep aynı yan konum): {say} koşu", *kotuler[:8], sep="\n        " if kotuler else " "); kotu += len(kotuler)
    x = pg.evaluate('''()=>{const D=DV.durum,o=D.oyuncu,M=DV.moduller.oyuncu,I=M.ic,k=[],mesafe=[];I.oto(false);D.basladi=true;D.kontrol=false;D.mod='sahne';let n=0;
      for(let m=96;m<740;m+=.5){if((m>343&&m<366)||(m>574&&m<657))continue;for(const y of[-5,-2,0,2,5]){const a=DV.yol.anM(m),L=DV.yol.yariEn(m)-.7,d=Math.max(-L,Math.min(L,y));if(I.DAIRE.some(c=>Math.hypot(m-c.m,d-c.d)<c.r+.3))continue;
        D.an=a.id;M.isinla(m,d);I.A.var=false;I.IS.ad='';M.hapsir();for(let i=0;i<110&&I.IS.ad;i++){D.t+=1/60;M.guncelle(1/60)}n++;const g=o.m-m,ic=I.DAIRE.find(c=>Math.hypot(o.x-c.x,o.z-c.z)<c.r-.1);mesafe.push(g);if(Math.hypot(g,o.d-d)<.5||g<-.3||ic||Math.abs(o.d)>DV.yol.yariEn(o.m))k.push([m,d,+g.toFixed(2),ic?'gövde içinde':''])}}
      mesafe.sort((a,b)=>a-b);return {n,k,orta:+mesafe[n>>1].toFixed(1),en_az:+mesafe[0].toFixed(1)}}''')
    print(("HATA  " if x["k"] else "  ok  ") + f"her yerden hapşırık ilerletir: {x['n']} nokta, ortanca {x['orta']} m, en az {x['en_az']} m", x["k"][:10] or ""); kotu += bool(x["k"])
    for ad, iyi, ek in pg.evaluate(JS_PARMAK): print(("  ok  " if iyi else "HATA  ") + ad, ek); kotu += not iyi
    ms = pg.evaluate("()=>{const M=DV.moduller.oyuncu;DV.moduller.oyuncu.ic.oto(true);DV.senaryo.basla('kacis1');let t=0,n=0;for(let i=0;i<2000;i++){DV.adim(1/60)}const D=DV.durum;D.kontrol=true;D.mod='kovalamaca';D.an='kacis1';M.isinla(110,0);const a=performance.now();for(;n<3000;n++)M.guncelle(1/6000);return (performance.now()-a)/n}")
    print(f"      Feza'nın kare başına yükü: {ms:.3f} ms"); h = pg.evaluate("DV.hatalar"); kotu += len(h); print("HATALAR:" if h else "sayfa hatasız", *h[:6], sep="\n"); t.close()
print(f"{'GEÇTİ' if not kotu else str(kotu) + ' SORUN'} ({time.time() - bas:.0f} sn)"); sys.exit(1 if kotu else 0)
