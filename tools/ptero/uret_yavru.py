"""Yavru pterodaktil + hareketleri → model/ptero_yavru.js   (python tools/ptero/uret_yavru.py)"""
import json, os, numpy as np, uret as U, ortak as O, sekil_yavru as M, klip_yavru as KY
W = 512; O.SERIT = 100; U.M = M; U.W = W; U.N_ = 96
_uv = O.uv
def uv(ad, Q, T, g, pr): X = _uv(ad, Q, T, g, pr).copy(); return X
O.uv = uv; U.EN = .68   # gövde dokusu soldaki %68, kanat sağ şeritte
par, im, _, B = U.topla("ptero_yavru", 14, 7); hg = W - 100; x0 = round(W * .68); w1 = round(W * .16)
for a in (0, 1):
    px, py = np.meshgrid((np.arange(w1) + .5) / w1, (np.arange(hg) + .5) / hg); im[:hg, W - w1 * (2 - a):W - w1 * (2 - a) + w1] = M.kanat_renk(py * 2.02, px - .60, a)
def anim(G, no): KY.m.olc = M.OLC; KY.m.isle(G, no, KY.KL)
U.yaz("ptero_yavru", par, [im], B, M.KEMIK, M.NOKTA, 90, M.OLC, anim, ((.26, .21, .16),))
y = os.path.join(O.KOK, "iskelet", "ptero.json"); j = json.load(open(y, encoding="utf-8")); j["yavru"] = {"_": "DV_MODEL.ptero_yavru (klipler aynı dosyada: .animations). Kök = ayak tabanı, +Z ileri, boy 0.45 m, kanat açıklığı 0.8 m. Ayrı boş düğüm: burun. Çantada: kök, çanta ağzının ~0.24 m altına.", "kemikler": [[a, b, [round(v * M.OLC, 4) for v in p]] for a, b, p in M.KEMIK], "klipler": {k: [v[0], v[1]] for k, v in KY.KL.items()}, "yuz": dict(kapak_eksen_L=[round(float(v), 4) for v in M.KE], kapak_kapali_derece=-70, altkapak_kapali_derece=34)}
json.dump(j, open(y, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
