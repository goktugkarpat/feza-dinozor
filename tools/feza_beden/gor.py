"""Oyundaki three.js ile çekim: python gor.py cikti.png "kadraj[:klip@sn[:sekil=1+sekil=.5]],..." [--en 640 --boy 860]"""
import sys, base64, pathlib, argparse; from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); a = argparse.ArgumentParser(); a.add_argument("c"); a.add_argument("l"); a.add_argument("--en", type=int, default=640); a.add_argument("--boy", type=int, default=860); a = a.parse_args(); L = []
for s in a.l.split(","):
    p = s.split(":"); k = (p[1] if len(p) > 1 and p[1] else "A").split("@"); L.append(dict(kad=p[0], klip=k[0], t=float(k[1]) if len(k) > 1 else 0, sekil={x.split("=")[0]: float(x.split("=")[1]) for x in (p[2].split("+") if len(p) > 2 and p[2] else [])}))
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); s = t.new_page(); s.on("console", lambda m: print("KONSOL", m.text[:300]) if m.type in ("error", "warning") and "GPU stall" not in m.text else None); s.on("pageerror", lambda e: print("HATA", str(e)[:400])); s.goto((pathlib.Path(__file__).resolve().parent / "gor.html").as_uri()); print(s.evaluate("kur()")); d = s.evaluate("([l,w,h])=>ciz(l,w,h)", [L, a.en, a.boy]); open(a.c, "wb").write(base64.b64decode(d.split(",")[1])); t.close()
