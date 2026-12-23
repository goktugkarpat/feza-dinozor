"""tests/trex_bak.html'den resimler: python cek3.py ad "k=..&h=.." ad2 "..." """
import sys, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); kok = pathlib.Path(__file__).resolve().parents[2]; cik = r"C:\Users\gktgk\dino-atolye\modeller\trex_beden\oyun_"
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); a = sys.argv[1:]
    for ad, sor in zip(a[::2], a[1::2]):
        s = t.new_page(viewport={"width": 1100, "height": 825}); s.on("console", lambda m: print("KONSOL", m.text[:300]) if m.type in ("error", "warning") else None); s.on("pageerror", lambda e: print("HATA", e))
        s.goto(kok.joinpath("tests/trex_bak.html").as_uri() + "?" + sor); s.wait_for_function("window.hazir", timeout=60000); s.wait_for_timeout(150); s.screenshot(path=cik + ad + ".png"); print(ad, s.evaluate("[bilgi.render.calls,bilgi.render.triangles]")); s.close()
    t.close()
