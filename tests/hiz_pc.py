#!/usr/bin/env python3
"""Bilgisayarda tam kalite 4K: gerçek zamanlı kaç kare/sn + iPad'e göre kısıntı kalmış mı tablosu.  python tests/hiz_pc.py [an:sn ...]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
import hiz_kanca as hk
sys.stdout.reconfigure(encoding="utf-8"); kok = pathlib.Path(__file__).resolve().parent.parent
anlar = [x.split(":") for x in (sys.argv[1:] or ["yumurta:8", "kacis1:15", "egrelti:10", "kacis2:10", "sonkosu:8", "yuva:10"])]
ORT = ["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist"]
DURUM = r"""async () => { DV.elle = true; let hed = null; const c = DV.ctx.cizici, sr = c.setRenderTarget; c.setRenderTarget = function (t) { if (t && t.samples) hed = t; return sr.apply(c, arguments); }; DV.ciz(); c.setRenderTarget = sr; const h = __h; h.cagri = h.ucgen = h.gCagri = h.gUcgen = 0; DV.ciz(); const s = { 'çizim çağrısı': h.cagri, 'gölge çağrısı': h.gCagri, 'üçgen bin': Math.round(h.ucgen / 1e3), 'gölge üçgen bin': Math.round(h.gUcgen / 1e3) };
  const k = DV.goruntu.kalite; for (const a in k) if (typeof k[a] !== 'object' && typeof k[a] !== 'function') s['kalite.' + a] = k[a]; const g = DV.ctx.gunes.shadow; s['gölge haritası'] = g.mapSize.x; s['sahne tuvali'] = hed ? hed.width + 'x' + hed.height + ' x' + hed.samples : '-'; const p = __k.dokuPay().pay; for (const a in p) s['doku ' + a + ' MB'] = Math.round(p[a]); s['toplam doku MB'] = Math.round(h.bellek().doku); s['GPU ms'] = +(await __k.gpu(8)).t.toFixed(2); return s; }"""
def ac(p, bay, an, ek=()):
    t = p.chromium.launch(channel="chrome", headless=True, args=ORT + list(ek)); s = t.new_page(viewport={"width": 1920, "height": 1080} if bay == "pc" else {"width": 1366, "height": 1024}, device_scale_factor=2); s.add_init_script(hk.SAHIP); s.add_init_script(hk.SAYIM)
    s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&{bay}&oto&an={an}"); s.wait_for_function("window.DV && DV.hazir", timeout=120000); return t, s
with sync_playwright() as p:
    print("Gerçek zamanlı 4K (3840x2160 tuval), sınırsız kare hızı:")
    for an, sn in anlar:
        t, s = ac(p, "pc", an, ["--disable-gpu-vsync", "--disable-frame-rate-limit"])
        r = s.evaluate("""async sn => { const a = [], b = performance.now(); let o = b; while (performance.now() - b < sn * 1000) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); a.push(n - o); o = n; } a.splice(0, 10); a.sort((x, y) => x - y); const q = z => a[Math.floor(a.length * z)]; return { n: a.length, fps: a.length / sn, p50: q(.5), p99: q(.99), top: a[a.length - 1], u33: a.filter(x => x > 33).length, olcek: DV.goruntu.kalite.olcek }; }""", float(sn)); t.close()
        print(f"  {an:9} ortalama {r['fps']:5.0f} kare/sn | p50 {r['p50']:.1f} p99 {r['p99']:.1f} en çok {r['top']:.0f} ms | >33 ms: {r['u33']} | sondaki ölçek {r['olcek']:.2f}")
    son = {}
    for b in ("ipad", "pc"):
        t, s = ac(p, b, "kacis1"); s.evaluate(hk.KOS); s.evaluate("DV.elle=true;DV.adimla(600)"); son[b] = s.evaluate(DURUM); t.close()
    print(f"\n{'kacis1, aynı an':26} {'iPad':>16} {'bilgisayar':>16}")
    for k in dict.fromkeys(list(son["ipad"]) + list(son["pc"])): print(f"{k:26} {str(son['ipad'].get(k, '-')):>16} {str(son['pc'].get(k, '-')):>16}")
