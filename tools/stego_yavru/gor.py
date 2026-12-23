"""python gor.py AD "kadraj:klip@0..1!,..." [--en --boy --sut --uz]  → tur5/gecici/AD.jpg (görünmez)"""
import argparse, base64, json, pathlib; from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument("c"); a.add_argument("l"); a.add_argument("--en", type=int, default=480); a.add_argument("--boy", type=int, default=400); a.add_argument("--sut", type=int, default=3); a.add_argument("--uz", type=float, default=1.35); a = a.parse_args(); L = []
for s in a.l.split(","): z = s.endswith("!"); s = s.rstrip("!"); p = s.split(":"); k = (p[1] if len(p) > 1 and p[1] else "A").split("@"); L.append(dict(kad=p[0], klip=k[0], t=float(k[1]) if len(k) > 1 else 0, zemin=z, uz=a.uz))
H = pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); s = t.new_page(viewport=dict(width=600, height=500)); s.on("pageerror", lambda e: print("HATA", e)); s.goto((H / "gor.html").as_uri()); print(s.evaluate("kur('stego_yavru')")); d = s.evaluate("ciz(%s,%d,%d,%d)" % (json.dumps(L), a.en, a.boy, a.sut)); y = pathlib.Path.home() / "dino-atolye/tur5/gecici" / (a.c + ".jpg"); y.write_bytes(base64.b64decode(d.split(",")[1])); print(y); t.close()
