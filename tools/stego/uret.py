"""Baba Stegosaurus → model/stego.js   (python tools/stego/uret.py)"""
import os, sys, io, pickle, importlib.util, numpy as np
BU = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BU); import sekil as M; import ortak as O
from ortak import A, yum, birim, karis, kure, KOK, hx
sp = importlib.util.spec_from_file_location("pt_uret", os.path.join(os.path.dirname(BU), "ptero", "uret.py")); T_ = importlib.util.module_from_spec(sp); sp.loader.exec_module(T_); assert T_.M is M; duz_normal, Glb, Image = T_.duz_normal, T_.Glb, T_.Image
O.BL = r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"; GEC = os.path.join(os.path.expanduser("~"), "dino-atolye", "tur5", "stego_model", "gec"); os.makedirs(GEC, exist_ok=True); T_.W, T_.N_, O.SERIT = 2048, 256, 262; W, N_ = T_.W, T_.N_
def ser(x, y): return np.stack([np.asarray(x) / W, (W - N_ + 3 + np.asarray(y) * (N_ - 6)) / W], -1)
def boru(ns, rs, k, ust=A(0, 1, 0)):
    """noktalar + yarıçaplar → kapalı ucu yuvarlak boru; t = 0..1"""
    P, U, F = [], [], []; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ns, axis=0), axis=1))]; L = L / L[-1]
    for i, (c, r) in enumerate(zip(ns, rs)):
        d = birim(ns[min(i + 1, len(ns) - 1)] - ns[max(i - 1, 0)]); s = birim(np.cross(d, ust)); t = np.cross(s, d); r = np.broadcast_to(r, 2)
        for j in range(k): f = 2 * np.pi * j / k; P.append(c + s * np.cos(f) * r[0] + t * np.sin(f) * r[1]); U.append(L[i])
    n = len(ns)
    for i in range(n - 1):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; F += [(a, b, b + k), (a, b + k, a + k)]
    P += [ns[-1] + birim(ns[-1] - ns[-2]) * np.max(rs[-1]) * .45]; U += [1.]
    for j in range(k): F.append(((n - 1) * k + j, (n - 1) * k + (j + 1) % k, n * k))
    P, U, F = np.array(P), np.array(U), np.array(F); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); a = ns[np.minimum(F[:, 0] // k, n - 1)]
    return (P, U, F[:, ::-1]) if (fn * (P[F].mean(1) - a)).sum() < 0 else (P, U, F)
def boya_isi(X):
    for _ in range(2): X -= O.normal(M.sdf, X, M.NE * .5) * np.clip(M.sdf(X), -M.H * .15, M.H * .15)[:, None]
    X[:, 0] = np.maximum(X[:, 0], 0); Nd = O.normal(M.sdf, X, M.NE * .5); oc = 0
    for h, g in zip(np.array((.5, 1.2, 2.6, 5.)) * .088, (.30, .26, .20, .16)): oc = oc + np.maximum(h - M.sdf(X + Nd * h), 0) / h * g
    return M.renk(X, Nd) * (np.clip(1 - oc * 1.05, .40, 1)[:, None] ** np.array([.36, .46, .34]))
def govde_doku(P, N, T, U):   # tools/ptero/uret.govde_doku ile aynı iş, çok işlemle
    import multiprocessing as mp; HG = W - O.SERIT; har, bar = O.tara(P, N, T, U, W, HG); dolu = har >= 0; t = har[dolu]; l = bar[dolu][..., None]; X = (P[T[t]] * l).sum(1); print("dolu", dolu.mean().round(3), len(X), flush=True)
    with mp.Pool(10) as hv: C = np.concatenate(hv.map(boya_isi, np.array_split(X, 160), chunksize=2))
    im = np.ones((W, W, 3)) * .5; g = np.zeros((HG, W, 3)); g[dolu] = C; im[:HG] = O.yay(g, dolu); n = N_; im[W - n:, :n] = O.goz_doku(n, M.IRIS, M.IRIS2, M.INK, A(1., .995, .97)); return im
def serit(im):
    n = N_; ky = ((np.arange(n) + .5) / n)[:, None]; kp = karis(np.broadcast_to(M.KAPAK, (n, 1, 3)), M.GOVDE, yum(.30, .72, ky)); kp = karis(kp, np.minimum(M.KAPAK * .95, 1), yum(.77, .79, ky)); kp = karis(kp, M.INK, O.cizgi(ky - .745, .046))   # .775: kapanınca gülen göz yayı, açıkken kapak kıvrımı
    im[W - n:, n + 4:n + 68] = kp
    im[W - n:, n + 72:n + 104] = hx("12505f") * (1 + .3 * (1 - ky[..., None]))   # kaş
    d = karis(np.broadcast_to(M.SIRT, (n, 1, 3)), hx("fff2d8"), yum(.10, .13, ky)); d = karis(d, hx("ffd79a"), yum(.35, .75, ky)); d = karis(d, hx("ff9a6a"), yum(.72, 1., ky)); d = karis(d, M.INK, O.cizgi(ky - .115, .014)); im[W - n:, n + 112:n + 150] = d; return im
def kapat(P, N, w):   # çeneyi örülme açısından duruş açısına kapat
    a = M.DURUS - M.ACIK; c, s = np.cos(a), np.sin(a); R = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]); p = M.BAS0 + M.MEN; w = w[:, None]; return P * (1 - w) + ((P - p) @ R.T + p) * w, birim(N * (1 - w) + (N @ R.T) * w)
def topla():
    B = [k[0] for k in M.KEMIK]; no = {k: i for i, k in enumerate(B)}; par = []; tek = lambda k, n: np.eye(len(B))[[no[k]] * n]
    def yig(w, n):
        a = np.zeros((n, len(B)))
        for k, v in w.items(): a[:, no[k]] += v
        return a
    n = N_; yol = GEC + "/govde.pkl"   # "ek": gövde önbellekten (yalnız göz, plaka, diken değişince)
    if "ek" in sys.argv and os.path.exists(yol): g0, im = pickle.load(open(yol, "rb")); par.append(g0); im = serit(im)
    else:
        if "boya" in sys.argv: P, N, T, U = pickle.load(open(GEC + "/ag.pkl", "rb"))   # yalnız boya/ağırlık değişince
        else: P, N, T, Q = O.ag(M); U = O.uv("stego", Q, T, GEC, M.parca(P[T].mean(1))).copy(); U[..., 1] = (1 - U[..., 1]) * (W - O.SERIT) / W; pickle.dump((P, N, T, U), open(GEC + "/ag.pkl", "wb"))
        WG = yig(M.agirlik(P, N), len(P)); im = govde_doku(P, N, T, U); P, N = kapat(P, N, WG[:, no['cene']]); np.savez(GEC + "/skin.npz", P=P, W=WG)
        ku, ki = np.unique(np.concatenate([T.reshape(-1, 1), np.round(U.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; par.append((P[vi], N[vi], ku[:, 1:] / 1e5, WG[vi], ki.reshape(-1, 3), 0, 1)); pickle.dump((par[0], im), open(yol, "wb")); im = serit(im)
    gc, gr, gy = M.GOZ; p, nn, u, F = kure(gc, gr, gy, A(0, 1, 0), 20, 6, np.radians(112)); r = np.linalg.norm(u, axis=1); u = u / np.maximum(r, 1)[:, None]; par.append((p, nn, np.stack([(n / 2 + u[:, 0] * (n / 2 - 2)) / W, (W - n / 2 - u[:, 1] * (n / 2 - 2)) / W], -1), tek("goz_L", len(p)), F, 2, 1))
    for kd, yn, ko, ac in (("kapak_L", M.KAPAK_YON, 1.075, 92), ("altkapak_L", M.ALT_YON, 1.055, 84)): p, nn, u, F = kure(gc, gr * ko, yn, A(0, 1, .3), 18, 5, np.radians(ac)); r = np.linalg.norm(u, axis=1); par.append((p, nn, ser(np.full(len(p), n + 36.), np.minimum(r / (ac / 90), 1)), tek(kd, len(p)), F, 0, 1))
    kc = gc + A(-.045, .198, .055); ns = np.array([kc + d for d in (A(-.100, .055, .045), A(-.045, .072, .030), A(.025, .050, .005), A(.085, -.015, -.045))])
    for _ in range(25): ns = ns - O.normal(M.sdf, ns, .01) * (M.sdf(ns) - .008)[:, None] * .7   # kaş yüze oturur
    p, u, F = boru(ns, np.array([(.018, .018), (.034, .036), (.034, .036), (.016, .016)]), 8); par.append((p, duz_normal(p, F), ser(np.full(len(p), n + 88.), u * .9 + .05), tek("kas_L", len(p)), F, 0, 1))
    for c, d, L, rr in M.DIKEN:   # kuyruk dikeni: hafif kıvrık, ucu yuvarlak
        t = np.array([-.10, .06, .16, .36, .58, .78, .92, .985]); ns = c + d * (t * L)[:, None] + A(0, .10, -.02) * (np.maximum(t, 0) ** 2)[:, None] * L; rs = rr * np.array([1.45, 1.42, 1.05, .92, .74, .56, .42, .26]); p, u, F = boru(ns, rs, 10); par.append((p, duz_normal(p, F), ser(np.full(len(p), n + 131.), u), tek("kuyruk5", len(p)), F, 0, 1))
    ay = [no[k[:-2] + "_R"] if k.endswith("_L") else no[k[:-2] + "_L"] if k.endswith("_R") else no[k] for k in B]
    def dip(p, q, i):   # kökü deriyle, üstü kendi kemiğiyle oynar
        w = tek("plaka_%02d" % (i + 1), len(p)); d = yig(M.agirlik(p[:24] * [q["yan"], 1, 1]), 24); d = d / d.sum(1, keepdims=True); d = d if q["yan"] > 0 else d[:, ay]; k = np.r_[np.ones(12), np.full(12, .6)][:, None]; w[:24] = d * k + w[:24] * (1 - k); return w
    for i, q in enumerate(M.PL):
        p, u, F = M.plaka_ag(q, ((i // 2 + i) % 3, i % 2)); par.append((p, duz_normal(p, F), u, dip(p, q, i), F, 1, 0))
    return par, im, B
def yaz(ad, par, dok, B, kemik, nokta, kalite=90, isik=((.10, .115, .11), (.20, .17, .17))):
    no = {k: i for i, k in enumerate(B)}; nb = len(B); ay = np.array([no[k[:-2] + "_R"] if k.endswith("_L") else no[k[:-2] + "_L"] if k.endswith("_R") else no[k] for k in B]); G = Glb(); G.g["asset"]["generator"] = "stego"; pr = []; tum = []
    for mz in range(3):
        P2, N2, U2, W2, F2 = [], [], [], [], []; o = 0
        for p, nn, u, w, F, m, ayna in par:
            if m != mz: continue
            for a in ((0, 1) if ayna else (0,)): P2.append(p * [-1, 1, 1] if a else p); N2.append(nn * [-1, 1, 1] if a else nn); U2.append(u); W2.append(w[:, ay] if a else w); F2.append((F[:, ::-1] if a else F) + o); o += len(p)
        P2, N2, U2, W2, F2 = map(np.concatenate, (P2, N2, U2, W2, F2)); N2 = birim(N2); si = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, si, 1); w4 = w4 / w4.sum(1, keepdims=True); w4[w4 < .01] = 0; w4 /= w4.sum(1, keepdims=True); si = np.where(w4 > 0, si, 0); print("malzeme", mz, "ucgen", len(F2), "tepe", len(P2), P2.min(0).round(2), P2.max(0).round(2)); tum.append(len(F2)); assert len(P2) < 65535 and np.isfinite(P2).all() and np.isfinite(N2).all()
        pr.append(dict(attributes=dict(POSITION=G.acc(P2.astype("<f4"), "VEC3", hedef=34962, sinir=True), NORMAL=G.acc(N2.astype("<f4"), "VEC3", hedef=34962), TEXCOORD_0=G.acc(U2.astype("<f4"), "VEC2", hedef=34962), JOINTS_0=G.acc(si.astype("u1"), "VEC4", hedef=34962), WEIGHTS_0=G.acc(w4.astype("<f4"), "VEC4", hedef=34962)), indices=G.acc(F2.reshape(-1).astype("<u2"), "SCALAR", hedef=34963), material=mz))
    print("TOPLAM ucgen", sum(tum), "kemik", nb); bas = {k[0]: np.asarray(k[2], float) for k in kemik}
    for k, ust, p in kemik: G.g["nodes"].append(dict(name=k, translation=(bas[k] - (bas[ust] if ust else 0)).round(6).tolist()))
    for i, (k, ust, p) in enumerate(kemik):
        if ust: G.g["nodes"][no[ust]].setdefault("children", []).append(i)
    for k, (ust, p) in nokta.items(): G.g["nodes"][no[ust]].setdefault("children", []).append(len(G.g["nodes"])); G.g["nodes"].append(dict(name=k, translation=(np.asarray(p) - bas[ust]).round(6).tolist()))
    ib = np.tile(np.eye(4), (nb, 1, 1))
    for i, k in enumerate(B): ib[i, 3, :3] = -bas[k]
    G.g["skins"].append(dict(joints=list(range(nb)), inverseBindMatrices=G.acc(ib.reshape(nb, 16).astype("<f4"), "MAT4"), skeleton=0)); G.g["extensionsUsed"] = ["EXT_texture_webp"]; G.g["extensionsRequired"] = ["EXT_texture_webp"]
    for i, d in enumerate(dok):
        im = Image.fromarray((np.clip(d, 0, 1) * 255 + .5).astype(np.uint8)); im.save(GEC + "/%s_%d.png" % (ad, i)); f = io.BytesIO(); im.save(f, "WEBP", quality=kalite, method=6); G.g["images"].append(dict(bufferView=G.gor(f.getvalue()), mimeType="image/webp")); G.g["textures"].append(dict(extensions={"EXT_texture_webp": {"source": i}})); G.g["materials"].append(dict(name=ad + ("_govde", "_plaka")[i], pbrMetallicRoughness=dict(baseColorTexture=dict(index=i), metallicFactor=0, roughnessFactor=.74), emissiveFactor=isik[i], emissiveTexture=dict(index=i)))
    G.g["materials"].append(dict(name=ad + "_goz", pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.35), emissiveFactor=(.16, .16, .16), emissiveTexture=dict(index=0)))
    G.g["meshes"].append(dict(name=ad, primitives=pr)); G.g["nodes"].append(dict(name=ad + "_ag", mesh=0, skin=0)); G.g["scenes"][0]["nodes"] = [0, len(G.g["nodes"]) - 1]; G.yaz(ad)
if __name__ == "__main__":
    par, g, B = topla(); yaz("stego", par, [g, M.plaka_doku()], B, M.KEMIK, M.NOKTA)
