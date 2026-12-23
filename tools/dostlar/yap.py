import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ortak as O
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass
GEC = os.environ.get("DOST_GEC") or os.path.join(os.path.expanduser("~"), "dino-atolye", "dostlar"); D = {"uzunboyun": GEC + "/uzunboyun", "ucboynuz": GEC + "/ucboynuz"}
for ad in sys.argv[1:]:
    t = time.time(); m = __import__({"uzunboyun": "uzun", "ucboynuz": "uc"}[ad]); O.uret(ad, m, D[ad]); print(ad, round(time.time() - t, 1), "sn")
O.paketle(D)
