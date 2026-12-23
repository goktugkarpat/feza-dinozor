"""Anne pterodaktil → model/ptero.js   (python tools/ptero/uret.py)"""
import os, sys, io, json, base64, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sekil as M; import ortak as O
from ortak import A, yum, birim, karis, normal, kure, KOK; sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "yavru")); from glb import Glb
from PIL import Image
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass
GEC = os.path.join(os.path.expanduser("~"), "dino-atolye", "ptero")
W = 1024; N_ = 128; EN = 1.
def puskul(c, d, n, L, w, egim=.35):
    """yaprak biçimli tüy tutamı: kök c, yön d, yüzey normali n"""
    d = birim(d); s = birim(np.cross(n, d)); n = np.cross(d, s); P, U, F = [], [], []; kes = [(0, .55, .30), (.38, 1., .34), (.74, .62, .20)]
    for t, k, h in kes:
        o = c + d * L * t + n * L * egim * t * t
        for a in range(4): f = a * np.pi / 2; P.append(o + s * np.cos(f) * w * k + n * np.sin(f) * w * h * k); U.append(t)
    P.append(c + d * L + n * L * egim); U.append(1.)
    for i in range(2):
        for a in range(4): p, q = i * 4 + a, i * 4 + (a + 1) % 4; F += [(p, q, q + 4), (p, q + 4, p + 4)]
    for a in range(4): F.append((8 + a, 8 + (a + 1) % 4, 12))
    return np.array(P), np.array(U), np.array(F)
def duz_normal(P, F):
    n = np.zeros_like(P); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], f)
    return birim(n)
def govde_doku(P, N, T, U):
    HG = W - O.SERIT; har, bar = O.tara(P, N, T, U, W, HG); dolu = har >= 0; t = har[dolu]; l = bar[dolu][..., None]; X = (P[T[t]] * l).sum(1); print("dolu", dolu.mean().round(3))
    for _ in range(2): X -= normal(M.sdf, X, M.NE * .5) * np.clip(M.sdf(X), -M.H * .15, M.H * .15)[:, None]
    X[:, 0] = np.maximum(X[:, 0], 0); Nd = normal(M.sdf, X, M.NE * .5); oc = 0
    for h, g in zip(np.array((.5, 1.2, 2.6, 5.)) * M.H, (.30, .26, .20, .16)): oc = oc + np.maximum(h - M.sdf(X + Nd * h), 0) / h * g
    ao = np.clip(1 - oc * 1.05, .40, 1); C = M.renk(X, Nd) * (ao[:, None] ** np.array([.36, .46, .34])); im = np.ones((W, W, 3)) * .5; g = np.zeros((HG, W, 3)); g[dolu] = C; im[:HG] = O.yay(g, dolu); n = N_
    im[W - n:, :n] = O.goz_doku(n, M.IRIS, M.IRIS2, M.INK, A(1., .995, .97)); ky = ((np.arange(n) + .5) / n)[:, None]; kp = karis(np.broadcast_to(M.KAPAK, (n, 1, 3)), O.hx("8a4fe0"), yum(.45, .9, ky)); kp = np.where(ky[..., None] > .90, M.INK, kp); im[W - n:, n + 4:n + 68] = kp
    im[W - n:, n + 72:n + 104] = O.hx("5a2fb0") * (1 + .25 * (1 - ky[..., None]))   # kaş
    for i, (a, b) in enumerate((("ffbd74", "ff7a5c"), ("fff0cf", "ffcf96"), ("ff6f61", "e8437a"), ("8a4fe0", "27c9c4"))): q = karis(np.broadcast_to(O.hx(a), (n, 1, 3)), O.hx(b), yum(.2, .95, ky)); im[W - n:, n + 112 + i * 24:n + 134 + i * 24] = q   # tüy tutamı renkleri
    im[W - n:, n + 212:n + 240] = M.TIRNAK; im[W - n:, n + 244:n + 276] = karis(np.broadcast_to(M.GOVDE2, (n, 1, 3)), M.GOVDE, ky); return im
def ser(x, y): return np.stack([np.asarray(x) / W, (W - N_ + 3 + np.asarray(y) * (N_ - 6)) / W], -1)
def kanat_doku():
    im = np.zeros((W, W, 3)); h = W // 2; px, py = np.meshgrid((np.arange(W) + .5) / W, (np.arange(h) + .5) / h); X = .1 + px * 4.62; Z = (1 - py) * 2.14 - 1.20
    for a in (0, 1): im[a * h:(a + 1) * h] = np.concatenate([M.kanat_renk(X[i:i + 64], Z[i:i + 64], a) for i in range(0, h, 64)])
    return im
def topla(ad="ptero", nu=50, nv=17):
    """Sol yarı + ortası → parçalar: (P, N, UV, {kemik: ağırlık}, F, malzeme, aynala)"""
    B = [k[0] for k in M.KEMIK]; no = {k: i for i, k in enumerate(B)}; par = []; tek = lambda k, n: np.eye(len(B))[[no[k]] * n]
    def yig(w, n):
        a = np.zeros((n, len(B)))
        for k, v in w.items(): a[:, no[k]] += v
        return a
    P, N, T, Q = O.ag(M); U = O.uv(ad, Q, T, GEC, M.parca(P[T].mean(1))); U = U.copy(); U[..., 0] *= EN; U[..., 1] = (1 - U[..., 1]) * (W - O.SERIT) / W; WG = yig(M.agirlik(P, N), len(P)); im = govde_doku(P, N, T, U)
    ku, ki = np.unique(np.concatenate([T.reshape(-1, 1), np.round(U.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; par.append((P[vi], N[vi], ku[:, 1:] / 1e5, WG[vi], ki.reshape(-1, 3), 0)); n = N_
    gc, gr, gy = M.GOZ; p, nn, u, F = kure(gc, gr, gy, A(0, 1, 0), 18, 6, np.radians(112)); r = np.linalg.norm(u, axis=1); u = u / np.maximum(r, 1)[:, None]; par.append((p, nn, np.stack([(n / 2 + u[:, 0] * (n / 2 - 2)) / W, (W - n / 2 - u[:, 1] * (n / 2 - 2)) / W], -1), tek("goz_L", len(p)), F, 0))
    for kd, yn, ko, ac in (("kapak_L", M.KAPAK_YON, 1.075, 92), ("altkapak_L", M.ALT_YON, 1.055, 84)): p, nn, u, F = kure(gc, gr * ko, yn, A(0, 1, .3), 18, 5, np.radians(ac)); r = np.linalg.norm(u, axis=1); par.append((p, nn, ser(np.full(len(p), n + 36.), np.minimum(r / (ac / 90), 1)), tek(kd, len(p)), F, 0))
    for a in M.KIRPIK:   # üst kapağın kenarında kirpik
        e = np.cross(M.KAPAK_YON, M.KE); r = np.radians(90); kn = M.don(M.don(M.KAPAK_YON, M.KE, -r), M.KAPAK_YON, np.radians(a)); q = gc + kn * gr * 1.07; ds = birim(kn * .8 + M.GOZ_Y * .1 - e * 0 + birim(kn - M.GOZ_Y * (kn @ M.GOZ_Y)) * .5); p, u, F = puskul(q, ds, M.KAPAK_YON * -1, gr * .42, gr * .10, .25); par.append((p, duz_normal(p, F), ser(np.full(len(p), n + 36.), np.full(len(p), .99)), tek("kapak_L", len(p)), F, 0))
    # kaş: yumuşak, ucu sivri tutam
    kc = gc + A(-.02, .22, .04)
    for dx, L, w in ((A(.13, -.03, -.05), .20, .050), (A(-.07, .00, .12), .11, .045)): p, u, F = puskul(kc, dx, A(.25, .9, .30), L, w, .10); par.append((p, duz_normal(p, F), ser(np.full(len(p), n + 88.), u), tek("kas_L", len(p)), F, 0))
    # el: üç küçük parmak
    for a, b, r in M.EL:
        K = [(0, 1.), (.55, .95), (1., .75)]; d = birim(b - a); s = birim(np.cross(d, A(0, 1, 0))); t = np.cross(s, d); p = [a + (b - a) * q + r * k * (np.cos(f) * s + np.sin(f) * t) for q, k in K for f in np.arange(6) * np.pi / 3] + [b + d * r * 1.5 - A(0, .02, 0)]; F = [x for i in range(2) for j in range(6) for x in ((i * 6 + j, i * 6 + (j + 1) % 6, i * 6 + 6 + (j + 1) % 6), (i * 6 + j, i * 6 + 6 + (j + 1) % 6, i * 6 + 6 + j))] + [(12 + j, 12 + (j + 1) % 6, 18) for j in range(6)]; p = np.array(p); F = np.array(F); F = F[:, ::-1] if ((duz_normal(p, F) * (p - p.mean(0))).sum(1).mean() < 0) else F; u = np.r_[np.full(12, n + 260.), np.full(7, n + 226.)]; par.append((p, duz_normal(p, F), ser(u, np.r_[np.repeat([.1, .8, .5], 6), .5]), tek("el_L", len(p)), F, 0))
    for c, d, nr, L, w, rk in tutamlar():
        p, u, F = puskul(c, d, nr, L, w); a = yig(M.agirlik(c[None] * 1.), 1); a = np.repeat(a / a.sum(), len(p), 0); par.append((p, birim(duz_normal(p, F) * .35 + nr), ser(np.full(len(p), n + 123. + rk * 24), u), a, F, 0))
    ust, alt, uvd, dr, v = M.kanat_izgara(nu, nv); m = nv + 1
    for a, G in ((0, ust), (1, alt)):
        p = G.reshape(-1, 3); i = np.arange(nu)[:, None] * m + np.arange(nv)[None]; i = i.ravel(); F = np.concatenate([np.stack([i, i + 1, i + m + 1], 1), np.stack([i, i + m + 1, i + m], 1)]); F = F[:, ::-1] if a == 0 else F
        g = duz_normal(p, F); 
        if (g[:, 1].mean() > 0) != (a == 0): F = F[:, ::-1]; g = -g
        x, z = p[:, 0], p[:, 2]; u = M.kanat_uv(x, z, a, W); par.append((p, g, u, yig(M.kanat_agirlik(p, np.tile(v, nu + 1)), len(p)), F, int(M.AYRI)))
    return par, im, (kanat_doku() if M.AYRI else None), B
def tutamlar():
    if hasattr(M, "tutamlar"): return M.tutamlar()
    r = np.random.default_rng(3); L = []; H = M.HAT
    def koy(s, aci, L_, w, rk, kalk=.30, yon=-1):
        c = H.nokta(s); g = birim(H.nokta(s + .02) - H.nokta(s - .02)); up = birim(np.cross(g, A(1, 0, 0))); up = up if up[1] > 0 else -up; o = birim(A(1, 0, 0) * np.sin(aci) + up * np.cos(aci)); q = c + o * .9
        for _ in range(40): q = q - o * M.sdf(q[None])[0] * .8
        L.append((q - o * .02, yon * g + o * kalk, o, L_, w, rk))
    for i, s in enumerate(np.linspace(H.dg[5] - .10, H.dg[7] + .02, 5)):        # boyun yelesi
        for a in np.radians(np.array([10, 58, 106, 156]) + 24 * (i % 2)):
            if a < 3.12: koy(s, a, r.uniform(.24, .32), .095, 0 if a < 1.2 else 1, .30)
    for s in np.linspace(H.dg[3] + .1, H.dg[4] + .3, 4):                      # göğüs ve sırt
        for a in np.radians((14, 44, 152, 172)): koy(s + r.uniform(-.05, .05), a, r.uniform(.17, .23), .07, 2 if a < 1 else 1, .22)
    for s in np.linspace(H.dg[2] - .1, H.dg[3] - .1, 3):
        for a in np.radians((20, 60, 160)): koy(s, a, .19, .07, 2 if a < 1.2 else 1, .2)
    for a, Lu in ((0.02, .42), (.8, .36), (1.6, .30), (2.4, .26)): koy(H.dg[1] - .08, a, Lu, .10, 3, .10)   # kuyruk yelpazesi
    return L
def yaz(ad, par, dok, B, kemik, nokta, kalite=90, olc=1., anim=None, isik=((.13, .11, .08), (.24, .20, .22))):
    no = {k: i for i, k in enumerate(B)}; nb = len(B); ay = np.array([no[k[:-2] + "_R"] if k.endswith("_L") else no[k[:-2] + "_L"] if k.endswith("_R") else no[k] for k in B]); G = Glb(); G.g["asset"]["generator"] = "ptero"; pr = []; tum = []
    for mz in range(len(dok)):
        P2, N2, U2, W2, F2 = [], [], [], [], []; o = 0
        for p, nn, u, w, F, m in par:
            if m != mz: continue
            for a in (0, 1): P2.append((p * [-1, 1, 1] if a else p) * olc); N2.append(nn * [-1, 1, 1] if a else nn); U2.append(u); W2.append(w[:, ay] if a else w); F2.append((F[:, ::-1] if a else F) + o); o += len(p)
        P2, N2, U2, W2, F2 = map(np.concatenate, (P2, N2, U2, W2, F2)); N2 = birim(N2); si = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, si, 1); w4 = w4 / w4.sum(1, keepdims=True); w4[w4 < .01] = 0; w4 /= w4.sum(1, keepdims=True); si = np.where(w4 > 0, si, 0); print("malzeme", mz, "ucgen", len(F2), "tepe", len(P2), P2.min(0).round(2), P2.max(0).round(2)); tum.append(len(F2)); assert len(P2) < 65535 and np.isfinite(P2).all() and np.isfinite(N2).all()
        pr.append(dict(attributes=dict(POSITION=G.acc(P2.astype("<f4"), "VEC3", hedef=34962, sinir=True), NORMAL=G.acc(N2.astype("<f4"), "VEC3", hedef=34962), TEXCOORD_0=G.acc(U2.astype("<f4"), "VEC2", hedef=34962), JOINTS_0=G.acc(si.astype("u1"), "VEC4", hedef=34962), WEIGHTS_0=G.acc(w4.astype("<f4"), "VEC4", hedef=34962)), indices=G.acc(F2.reshape(-1).astype("<u2"), "SCALAR", hedef=34963), material=mz))
    print("TOPLAM ucgen", sum(tum)); bas = {k[0]: np.asarray(k[2], float) * olc for k in kemik}
    for k, ust, p in kemik: G.g["nodes"].append(dict(name=k, translation=(bas[k] - (bas[ust] if ust else 0)).round(6).tolist()))
    for i, (k, ust, p) in enumerate(kemik):
        if ust: G.g["nodes"][no[ust]].setdefault("children", []).append(i)
    for k, (ust, p) in nokta.items(): G.g["nodes"][no[ust]].setdefault("children", []).append(len(G.g["nodes"])); G.g["nodes"].append(dict(name=k, translation=(np.asarray(p) * olc - bas[ust]).round(6).tolist()))
    ib = np.tile(np.eye(4), (nb, 1, 1))
    for i, k in enumerate(B): ib[i, 3, :3] = -bas[k]
    G.g["skins"].append(dict(joints=list(range(nb)), inverseBindMatrices=G.acc(ib.reshape(nb, 16).astype("<f4"), "MAT4"), skeleton=0)); G.g["extensionsUsed"] = ["EXT_texture_webp"]; G.g["extensionsRequired"] = ["EXT_texture_webp"]
    for i, d in enumerate(dok):
        im = Image.fromarray((np.clip(d, 0, 1) * 255 + .5).astype(np.uint8)); im.save(GEC + "/%s_%d.png" % (ad, i)); f = io.BytesIO(); im.save(f, "WEBP", quality=kalite, method=6); G.g["images"].append(dict(bufferView=G.gor(f.getvalue()), mimeType="image/webp")); G.g["textures"].append(dict(extensions={"EXT_texture_webp": {"source": i}})); G.g["materials"].append(dict(name=ad + ("_govde", "_kanat")[i], pbrMetallicRoughness=dict(baseColorTexture=dict(index=i), metallicFactor=0, roughnessFactor=.74), emissiveFactor=isik[i], emissiveTexture=dict(index=i), **(dict(doubleSided=True) if i or len(dok) == 1 else {})))
    G.g["meshes"].append(dict(name=ad, primitives=pr)); G.g["nodes"].append(dict(name=ad + "_ag", mesh=0, skin=0)); G.g["scenes"][0]["nodes"] = [0, len(G.g["nodes"]) - 1]; G.g["animations"] = []; anim and anim(G, no); y = os.path.join(KOK, "model", ad + ".js"); G.yaz(ad)
if __name__ == "__main__":
    par, g, k, B = topla(); yaz("ptero", par, [g, k], B, M.KEMIK, M.NOKTA)
