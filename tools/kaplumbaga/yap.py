"""Dev kaplumbağa üretici: python yap.py → model/kaplumbaga.js. Ağ, UV ve boya tools/dostlar/ortak.py ile; çiçekler burada eklenir."""
import sys, os, io, json, base64, time, numpy as np
B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(B), "dostlar")); sys.path.insert(0, B)
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass
from PIL import Image
from ortak import A, ag, uv, tara, yay, normal, goz_doku, kure, Glb, SERIT, KOK, hx
import kaplumbaga as M
def uret(ad, M, gec, W=1024):
    os.makedirs(gec, exist_ok=True); P, N, T, Q = ag(M); U = uv(ad, Q, T, gec, M.parca(P[T].mean(1))); HG = W - SERIT; U = U.copy(); U[..., 1] = (1 - U[..., 1]) * HG / W
    har, bar = tara(P, N, T, U, W, HG); dolu = har >= 0; t = har[dolu]; l = bar[dolu][..., None]; X = (P[T[t]] * l).sum(1); print("dolu", dolu.mean().round(3))
    for _ in range(2): X -= normal(M.sdf, X, M.NE * .5) * np.clip(M.sdf(X), -M.H * .15, M.H * .15)[:, None]
    X[:, 0] = np.maximum(X[:, 0], 0); Nd = normal(M.sdf, X, M.NE * .5); oc = 0
    for h, g in zip(np.array((.5, 1.2, 2.6, 5.)) * M.H, (.34, .28, .22, .18)): oc = oc + np.maximum(h - M.sdf(X + Nd * h), 0) / h * g
    ao = np.clip(1 - oc * 1.1, .35, 1); C = M.renk(X, Nd); C = C * (ao[:, None] ** np.array([.42, .46, .34])); im = np.ones((W, W, 3)) * .5; g = np.zeros((HG, W, 3)); g[dolu] = C; im[:HG] = yay(g, dolu)
    n = 128; im[W - n:, :n] = goz_doku(n, M.IRIS, M.IRIS2, M.INK, A(1., .995, .97)); ky = (np.arange(n) + .5) / n; kp = np.broadcast_to(M.KAPAK, (n, 64, 3)).copy(); kp[ky > .95] = M.INK; im[W - n:, n + 4:n + 68] = kp   # kapak: üst = kutup, alt = kenar (mürekkep)
    for i, h in enumerate(M.RENKLER):   # çiçek renk kareleri: ortası açık, kenarı mürekkep
        x0 = n + 76 + i * 36; yy = np.linspace(0, 1, 32)[:, None, None]; k = np.ones((32, 32, 3)) * hx(h); k = k * (1 - .28 * yy); im[W - n + 4:W - n + 36, x0:x0 + 32] = k
    uvk = lambda i: ((n + 78 + i * 36) / W, (W - n + 6) / W, (n + 106 + i * 36) / W, (W - n + 34) / W)
    im = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)); im.save(gec + "/renk.png"); f = io.BytesIO(); im.save(f, "WEBP", quality=90, method=6)
    B = M.KEMIK; adlar = [k[0] for k in B]; no = {k: i for i, k in enumerate(adlar)}; nb = len(B); aynab = np.array([no[k[:-2] + "_R"] if k.endswith("_L") else no[k[:-2] + "_L"] if k.endswith("_R") else no[k] for k in adlar]); par = []
    We = np.zeros((len(P), nb))
    for k, v in M.agirlik(P, N).items(): We[:, no[k]] += v
    ku, ki = np.unique(np.concatenate([T.reshape(-1, 1), np.round(U.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; ki = ki.reshape(-1, 3); par.append((P[vi], N[vi], ku[:, 1:] / 1e5, We[vi], ki))
    gc, gr, gy = M.GOZ; w1 = np.zeros(nb); w1[no["goz_L"]] = 1; p, nn, u, F = kure(gc, gr, gy, A(0, 1, 0), 16, 6, np.radians(112)); r = np.linalg.norm(u, axis=1); u = u / np.maximum(r, 1)[:, None]; par.append((p, nn, np.stack([(64 + u[:, 0] * 62) / W, (W - 64 - u[:, 1] * 62) / W], -1), np.broadcast_to(w1, (len(p), nb)), F))
    w2 = np.zeros(nb); w2[no["kapak_L"]] = 1; p, nn, u, F = kure(gc, gr * 1.07, M.KAPAK_YON, A(0, 1, .3), 16, 5, np.radians(92)); r = np.linalg.norm(u, axis=1); par.append((p, nn, np.stack([np.full(len(p), (n + 36) / W), (W - n + 4 + np.minimum(r, 1.0) * (n - 8)) / W], -1), np.broadcast_to(w2, (len(p), nb)), F))
    P2, N2, U2, W2, F2 = [], [], [], [], []; o = 0
    for p, nn, u, w, F in par:
        for ay in (0, 1):
            P2.append(p * [-1, 1, 1] if ay else p); N2.append(nn * [-1, 1, 1] if ay else nn); U2.append(u); W2.append(w[:, aynab] if ay else w); F2.append((F[:, ::-1] if ay else F) + o); o += len(p)
    ep, en, eu, ef = M.ekler(uvk); w3 = np.zeros((len(ep), nb)); w3[:, no["govde"]] = 1; P2.append(ep); N2.append(en); U2.append(eu); W2.append(w3); F2.append(ef + o)   # çiçekler aynalanmaz
    P2, N2, U2, W2, F2 = map(np.concatenate, (P2, N2, U2, W2, F2)); si = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, si, 1); w4 = w4 / w4.sum(1, keepdims=True); w4[w4 < .01] = 0; w4 /= w4.sum(1, keepdims=True); si = np.where(w4 > 0, si, 0)
    print("TOPLAM ucgen", len(F2), "tepe", len(P2)); G = Glb(); pr = dict(attributes=dict(POSITION=G.acc(P2.astype("<f4"), "VEC3", 34962, True), NORMAL=G.acc(N2.astype("<f4"), "VEC3", 34962), TEXCOORD_0=G.acc(U2.astype("<f4"), "VEC2", 34962), JOINTS_0=G.acc(si.astype("u1"), "VEC4", 34962), WEIGHTS_0=G.acc(w4.astype("<f4"), "VEC4", 34962)), indices=G.acc(F2.reshape(-1).astype("<u2"), "SCALAR", 34963), material=0)
    bas = {k[0]: np.asarray(k[2], float) for k in B}
    for k, ust, p in B: G.g["nodes"].append(dict(name=k, translation=(bas[k] - (bas[ust] if ust else 0)).tolist()))
    for i, (k, ust, p) in enumerate(B):
        if ust: G.g["nodes"][no[ust]].setdefault("children", []).append(i)
    ib = np.tile(np.eye(4), (nb, 1, 1))
    for i, k in enumerate(adlar): ib[i, 3, :3] = -bas[k]
    G.g["skins"].append(dict(joints=list(range(nb)), inverseBindMatrices=G.acc(ib.reshape(nb, 16).astype("<f4"), "MAT4"), skeleton=0)); G.g["images"].append(dict(bufferView=G.gor(f.getvalue()), mimeType="image/webp")); G.g["textures"].append(dict(extensions={"EXT_texture_webp": {"source": 0}})); G.g["extensionsUsed"] = ["EXT_texture_webp"]; G.g["extensionsRequired"] = ["EXT_texture_webp"]
    G.g["materials"].append(dict(name=ad, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.72))); G.g["meshes"].append(dict(name=ad, primitives=[pr])); G.g["nodes"].append(dict(name=ad + "_ag", mesh=0, skin=0)); G.g["scenes"][0]["nodes"] = [0, nb]
    d = G.bitir(); open(gec + "/" + ad + ".b64", "w").write(base64.b64encode(d).decode()); print("glb", round(len(d) / 1e3), "KB")
GEC = os.path.join(os.path.expanduser("~"), "dino-atolye", "dostlar2"); t = time.time(); uret("kaplumbaga", M, GEC)
s = '/* Dev kaplumbağa (tools/kaplumbaga/yap.py üretir). Sahibi: dostlar2 ajanı. */\nwindow.DV_MODEL=window.DV_MODEL||{};\nwindow.DV_MODEL.kaplumbaga="%s";\n' % open(GEC + "/kaplumbaga.b64").read()
open(os.path.join(KOK, "model", "kaplumbaga.js"), "w", encoding="utf-8", newline="\n").write(s); print("yazildi", round(len(s) / 1e6, 2), "MB", round(time.time() - t, 1), "sn")
