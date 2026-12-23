"""Oyundaki three.js ile görünmez çekim: python gor.py AD(ss/AD.jpg) "kadraj[:klip@0..1],..." [--model ptero|ptero_yavru] [--en 500 --boy 400 --sut 3] ; zemin için kadrajın sonuna !"""
import sys, os, base64, pathlib, argparse; S = os.environ.get("DV_S") or r"C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\dino"; sys.path.insert(0, S); from dlib import Oyun; import json
a = argparse.ArgumentParser(); a.add_argument("c"); a.add_argument("l"); a.add_argument("--model", default="ptero"); a.add_argument("--en", type=int, default=520); a.add_argument("--boy", type=int, default=420); a.add_argument("--sut", type=int, default=3); a.add_argument("--uz", type=float, default=1); a = a.parse_args(); L = []
for s in a.l.split(","):
    z = s.endswith("!"); s = s.rstrip("!"); p = s.split(":"); k = (p[1] if len(p) > 1 and p[1] else "A").split("@"); L.append(dict(kad=p[0], klip=k[0], t=float(k[1]) if len(k) > 1 else 0, zemin=z, uz=a.uz))
o = Oyun(hazir=False, kim="ptero_model", en=600, boy=500); o.url = (pathlib.Path(__file__).resolve().parent / "gor.html").as_uri()
with o as b:
    import time
    for _ in range(100):
        try:
            if b.ev("typeof ciz=='function'&&document.readyState=='complete'"): break
        except Exception: pass
        time.sleep(.2)
    print(b.ev("kur('%s')" % a.model)); d = b.ev("ciz(%s,%d,%d,%d)" % (json.dumps(L), a.en, a.boy, a.sut)); y = os.path.join(S, "ss", a.c + ".jpg"); open(y, "wb").write(base64.b64decode(d.split(",")[1])); print(y, b.log[:5])
