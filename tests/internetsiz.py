#!/usr/bin/env python3
"""İnternetsiz deneme: yerel sunucudan aç, önbellek dolsun, sunucuyu KAPAT, yeniden aç ve oyna (sessiz çıkış)."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); kok = pathlib.Path(__file__).resolve().parent.parent
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(S, directory=str(kok))); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_port}/index.html"
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); c = t.new_context(viewport={"width": 1366, "height": 1024}, has_touch=True); s = c.new_page()
    s.goto(url); s.wait_for_function("window.DV&&DV.hazir", timeout=60000)
    s.evaluate("navigator.serviceWorker.ready.then(()=>1)"); s.wait_for_function("caches.keys().then(async k=>{const a=k.find(x=>x.startsWith('feza-dinozor-'));return a&&(await (await caches.open(a)).keys()).length>=74})", timeout=40000)
    print("önbellek", s.evaluate("caches.keys().then(async k=>{const o={};for(const a of k)o[a]=(await (await caches.open(a)).keys()).length;return o})"))
    s.close(); srv.shutdown(); srv.server_close(); c.set_offline(True); s = c.new_page(); kotu = []
    s.on("requestfailed", lambda r: kotu.append(r.url.split("/")[-1])); s.goto(url); s.wait_for_function("window.DV&&DV.hazir", timeout=60000); s.wait_for_timeout(5000)
    b = s.locator("#baslik .dg").bounding_box(); s.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2); s.wait_for_timeout(9000)
    print("internetsiz:", s.evaluate("JSON.stringify({an:DV.durum.an,basladi:DV.durum.basladi,hata:DV.hatalar,ses:DV.ses.durum()})")[:900], "| gelmeyen:", kotu); t.close()
