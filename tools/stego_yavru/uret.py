"""Yavru Stegosaurus + hareketleri → model/stego_yavru.js   (~/miniconda3/python.exe tools/stego_yavru/uret.py [--taslak])"""
import os, sys, io, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sekil as M; import ortak as O; import importlib.util as iu
from ortak import A, yum, birim, kure, KOK; from glb import Glb; from PIL import Image
def al(ad, yol): s = iu.spec_from_file_location(ad, yol); m = iu.module_from_spec(s); s.loader.exec_module(m); return m
O.BL = r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"
sys.modules.setdefault("sekil", M); U = al("ptero_uret", os.path.join(M.T_, "ptero", "uret.py")); K = al("stego_klip", os.path.join(M.T_, "stego_yavru", "klip.py"))
W = 1024; n = 128; U.M = M; U.W = W; U.N_ = n; O.SERIT = 132; GEC = os.path.join(os.path.expanduser("~"), "dino-atolye", "tur5", "stego_yavru"); PX, PW = n + 290, 150
def topla():
    B = [k[0] for k in M.KEMIK]; no = {k: i for i, k in enumerate(B)}; par = []; tek = lambda k, m: np.eye(len(B))[[no[k]] * m]
    def yig(w, m):
        a = np.zeros((m, len(B)))
        for k, v in w.items(): a[:, no[k]] += v
        return a
    P, N, T, Q = O.ag(M); u = O.uv("stego_yavru", Q, T, GEC, M.parca(P[T].mean(1))).copy(); u[..., 1] = (1 - u[..., 1]) * (W - O.SERIT) / W; WG = yig(M.agirlik(P, N), len(P)); im = U.govde_doku(P, N, T, u)
    ky = ((np.arange(n) + .5) / n)[:, None]; bnd = lambda a, b, q=.90: np.where(ky[..., None] > q, M.INK, O.karis(np.broadcast_to(O.hx(a), (n, 1, 3)), O.hx(b), yum(.35, .9, ky)))
    im[W - n:, n + 4:n + 68] = bnd("6fcdb4", "38a39c"); im[W - n:, n + 72:n + 104] = O.hx("1f6f78"); im[W - n:, n + 212:n + 240] = bnd("fff6e2", "ffd9a0", .93)
    d = M.plaka_doku(PW, n); im[W - n:, PX:PX + PW] = d
    ku, ki = np.unique(np.concatenate([T.reshape(-1, 1), np.round(u.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; par.append((P[vi], N[vi], ku[:, 1:] / 1e5, WG[vi], ki.reshape(-1, 3), 1))
    gc, gr, gy = M.GOZ; p, nn, u, F = kure(gc, gr, gy, A(0, 1, 0), 20, 7, np.radians(112)); r = np.linalg.norm(u, axis=1); u = u / np.maximum(r, 1)[:, None]; par.append((p, nn, np.stack([(n / 2 + u[:, 0] * (n / 2 - 2)) / W, (W - n / 2 - u[:, 1] * (n / 2 - 2)) / W], -1), tek("goz_L", len(p)), F, 1))
    for kd, yn, ko, ac in (("kapak_L", M.KAPAK_YON, 1.075, 92), ("altkapak_L", M.ALT_YON, 1.055, 84)): p, nn, u, F = kure(gc, gr * ko, yn, A(0, 1, .3), 20, 5, np.radians(ac)); r = np.linalg.norm(u, axis=1); par.append((p, nn, U.ser(np.full(len(p), n + 36.), np.minimum(r / (ac / 90), 1)), tek(kd, len(p)), F, 1))
    for a, b in M.DK:   # kuyruk ucunda dört yumuşak diken
        d = birim(b - a); e = birim(np.cross(d, A(0, 0, 1))); g = np.cross(d, e); L = np.linalg.norm(b - a); K_ = ((0, .082), (.35, .080), (.72, .062), (.94, .034)); p = np.array([a + d * L * q + r * (np.cos(f) * e + np.sin(f) * g) for q, r in K_ for f in np.arange(9) * 2 * np.pi / 9] + [b]); F = np.array([x for i in range(3) for j in range(9) for x in ((i * 9 + j, i * 9 + (j + 1) % 9, i * 9 + 9 + (j + 1) % 9), (i * 9 + j, i * 9 + 9 + (j + 1) % 9, i * 9 + 9 + j))] + [(27 + j, 27 + (j + 1) % 9, 36) for j in range(9)]); nn = U.duz_normal(p, F)
        if ((nn * (p - p.mean(0))).sum(1)).mean() < 0: F = F[:, ::-1]; nn = -nn
        par.append((p, nn, U.ser(np.full(len(p), n + 226.), np.r_[np.repeat([.96, .7, .4, .2], 9), .05]), tek("kuyruk3", len(p)), F, 1))
    kc = gc + A(-.02, .235, .06)
    for dx, L, w in ((A(.13, -.03, -.05), .17, .050), (A(-.07, .00, .12), .10, .045)): p, u, F = U.puskul(kc, dx, A(.25, .9, .30), L, w, .10); par.append((p, U.duz_normal(p, F), U.ser(np.full(len(p), n + 88.), u), tek("kas_L", len(p)), F, 1))
    for s, b, yan in M.plakalar():
        p, u, F, q = M.plaka_ag(s, b, yan); a = yig(M.agirlik(q[None]), 1); a = np.repeat(a / a.sum(), len(p), 0); g = U.duz_normal(p, F)
        if ((g * (p - p.mean(0))).sum(1)).mean() < 0: F = F[:, ::-1]; g = -g
        par.append((p, g, np.stack([(PX + 2 + u[:, 0] * (PW - 4)) / W, (W - n + 2 + u[:, 1] * (n - 4)) / W], -1), a, F, 0))
    return par, im, B
def yaz(par, im, B):
    ad = "stego_yavru"; no = {k: i for i, k in enumerate(B)}; nb = len(B); ay = np.array([no[k[:-2] + "_R"] if k.endswith("_L") else no[k[:-2] + "_L"] if k.endswith("_R") else no[k] for k in B]); G = Glb(); G.g["asset"]["generator"] = ad; P2, N2, U2, W2, F2 = [], [], [], [], []; o = 0
    for p, nn, u, w, F, ayna in par:
        for a in ((0, 1) if ayna else (0,)): P2.append((p * [-1, 1, 1] if a else p) * M.OLC); N2.append(nn * [-1, 1, 1] if a else nn); U2.append(u); W2.append(w[:, ay] if a else w); F2.append((F[:, ::-1] if a else F) + o); o += len(p)
    P2, N2, U2, W2, F2 = map(np.concatenate, (P2, N2, U2, W2, F2)); N2 = birim(N2); si = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, si, 1); w4 = w4 / w4.sum(1, keepdims=True); w4[w4 < .01] = 0; w4 /= w4.sum(1, keepdims=True); si = np.where(w4 > 0, si, 0); print("TOPLAM ucgen", len(F2), "tepe", len(P2), P2.min(0).round(3), P2.max(0).round(3)); assert len(P2) < 65535 and np.isfinite(P2).all() and np.isfinite(N2).all()
    pr = [dict(attributes=dict(POSITION=G.acc(P2.astype("<f4"), "VEC3", hedef=34962, sinir=True), NORMAL=G.acc(N2.astype("<f4"), "VEC3", hedef=34962), TEXCOORD_0=G.acc(U2.astype("<f4"), "VEC2", hedef=34962), JOINTS_0=G.acc(si.astype("u1"), "VEC4", hedef=34962), WEIGHTS_0=G.acc(w4.astype("<f4"), "VEC4", hedef=34962)), indices=G.acc(F2.reshape(-1).astype("<u2"), "SCALAR", hedef=34963), material=0)]
    bas = {k[0]: np.asarray(k[2], float) * M.OLC for k in M.KEMIK}
    for k, ust, p in M.KEMIK: G.g["nodes"].append(dict(name=k, translation=(bas[k] - (bas[ust] if ust else 0)).round(6).tolist()))
    for i, (k, ust, p) in enumerate(M.KEMIK):
        if ust: G.g["nodes"][no[ust]].setdefault("children", []).append(i)
    for k, (ust, p) in M.NOKTA.items(): G.g["nodes"][no[ust]].setdefault("children", []).append(len(G.g["nodes"])); G.g["nodes"].append(dict(name=k, translation=(np.asarray(p) * M.OLC - bas[ust]).round(6).tolist()))
    ib = np.tile(np.eye(4), (nb, 1, 1))
    for i, k in enumerate(B): ib[i, 3, :3] = -bas[k]
    G.g["skins"].append(dict(joints=list(range(nb)), inverseBindMatrices=G.acc(ib.reshape(nb, 16).astype("<f4"), "MAT4"), skeleton=0)); G.g["extensionsUsed"] = ["EXT_texture_webp"]; G.g["extensionsRequired"] = ["EXT_texture_webp"]
    r = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)); r.save(GEC + "/doku.png"); f = io.BytesIO(); r.save(f, "WEBP", quality=90, method=6); G.g["images"].append(dict(bufferView=G.gor(f.getvalue()), mimeType="image/webp")); G.g["textures"].append(dict(extensions={"EXT_texture_webp": {"source": 0}})); G.g["materials"].append(dict(name="stego_yavru_govde", pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.74), emissiveFactor=(.24, .22, .20), emissiveTexture=dict(index=0), doubleSided=True))
    G.g["meshes"].append(dict(name=ad, primitives=pr)); G.g["nodes"].append(dict(name=ad + "_ag", mesh=0, skin=0)); G.g["scenes"][0]["nodes"] = [0, len(G.g["nodes"]) - 1]; K.m.olc = M.OLC; K.m.isle(G, no, K.KL); G.yaz(ad)
if __name__ == "__main__":
    import pickle; y = GEC + "/ag.pkl"
    if "--klip" in sys.argv: par, im, B = pickle.load(open(y, "rb"))   # yalnız hareketler değişti
    else: par, im, B = topla(); pickle.dump((par, im, B), open(y, "wb"))
    yaz(par, im, B)
