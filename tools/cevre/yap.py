"""Yol kenarının küçük dinozorları: python yap.py [--on] → model/cevre.js (beş tür, tek 1024 atlas). Ağ ve boya araçları: tools/dostlar/ortak.py. scipy gerekir.
  Üçboynuz yavrusu, sırtına binilen üçboynuzun (tools/dostlar/uc.py) bebek oranlı hâlidir: aynı aile."""
import os, sys, io, json, base64, time, numpy as np
B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(B), "dostlar")); sys.path.insert(0, B); sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image
import ortak as O, uc, govde as G_, turler
from ortak import A, ag, uv, tara, yay, normal, goz_doku, kure, Glb, SERIT, KOK, hx, birim, karis, yum, cizgi, Egri
O.BL = r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"; GEC = os.path.join(os.path.dirname(KOK), "tur5", "cevre", "gec"); os.makedirs(GEC, exist_ok=True); INK = G_.INK
# --- üçboynuz yavrusu: iri baş, kısa boynuz, kocaman göz, kapalı gülümseyen ağız
KB = 1.22; uc.L = lambda P: (P - uc.BAS0) / KB; uc.ACIK = 0.; uc.GOZ_R = .160; uc.GOZ_C = A(.312, .165, .585); uc.GOZ = (uc.BAS0 + uc.GOZ_C * KB, uc.GOZ_R * KB, uc.GOZ_Y); uc.IRIS, uc.IRIS2 = hx("3fae5a"), hx("b8f58a")
uc.BOY = (1 - uc.BT) ** 2 * A(.20, .40, .54) + 2 * (1 - uc.BT) * uc.BT * A(.26, .58, .60) + uc.BT ** 2 * A(.29, .66, .80); uc.BOR = [.100, .090, .078, .066, .056, .048]; uc.BUR = (A(0, .12, .93), A(0, .27, 1.01), .088, .050)
uc.GAGA = hx("ffbe5c"); uc.agiz_y = lambda x, z: -.150 + .10 * yum(.92, .56, z) + .085 * np.clip(np.abs(x) / .27, 0, 1) ** 2 - .035 * yum(.98, 1.14, z)
def _bas(Q):   # kapalı ağız: çene kesiği yerine ince oluk
    us = np.abs(Q[..., 1] - uc.agiz_y(Q[..., 0], Q[..., 2]) - .007); b = uc.kafa(Q) + .018 * yum(.040, .0, us) * yum(.64, .70, Q[..., 2]); b = O.smin(b, uc.yaka(Q)[0], .06); p, q = uc.boynuz(Q); return O.smin(O.smin(b, p, .035), q, .035)
uc.sdf_bas = _bas
class Uc:
    GOZ, KAPAK_YON, IRIS, IRIS2, KAPAK, KEMIK, OL = uc.GOZ, G_.kapak_yon(uc.GOZ_Y), uc.IRIS, uc.IRIS2, uc.KAPAK, uc.KEMIK, .50; H = .136; BUYUT = [(A(0, 1.45, 1.22), 1.0, 1.9, 1.45)]; KUTU = (A(-1.1, -.03, -2.2), A(1.1, 2.75, 2.35)); DUZELT, NE, EKLER = 12, .008, None
    def sdf(s, P): return uc.sdf(P)
    def renk(s, P, N): return uc.renk(P, N)
    def parca(s, P): return uc.parca(P)
    def yer(s):
        K = {k: np.array(p) for k, u, p in uc.KEMIK}; e = {"boyun": "boyun1", "kuyruk1": "kuyruk1", "kuyruk2": "kuyruk3", "kuyruk3": "kuyruk4"}
        for i in ("on", "ar"):
            for y in "LR": e[i + "_" + y] = i + "_ust_" + y
        return np.array([K[e.get(k, k)] for k in G_.KEMIK])
    def agirlik(s, P):
        w = uc.agirlik(P, None); o = np.zeros((len(P), 16)); e = dict(govde="govde", gogus="govde", boyun1="boyun", boyun2="boyun", bas="bas", cene="bas", kuyruk1="kuyruk1", kuyruk2="kuyruk1", kuyruk3="kuyruk2", kuyruk4="kuyruk3", kuyruk5="kuyruk3")
        for i in ("on", "ar"): e[i + "_ust_L"] = i + "_L"; e[i + "_alt_L"] = e[i + "_ayak_L"] = i + "_alt_L"
        for k, v in w.items():
            if k in e: o[:, G_.KEMIK.index(e[k])] += v
        return o
L = [("ucboynuz", Uc())] + [(a, k().hazirla()) for a, k in turler.TURLER]
AY = np.array([[0, 1, 2, 4, 3, 5, 6, 7, 9, 8, 11, 10, 13, 12, 15, 14]])[0]; W = 512 if "--on" in sys.argv else 1024; HG = 1024 - SERIT; t0 = time.time()
SW = 744; kare = {}  # ek parçaların renk kareleri
def kare_uv(k, a, b): i, j = k % 8, k // 8; return ((SW + i * 32 + 3 + 26 * a) / 1024, (1024 - SERIT + 2 + j * 32 + 3 + 26 * b) / 1024)
def diken(p, n, r, h, u):   # 6 kenarlı yumuşak koni
    x = birim(np.cross(n, A(.3, .2, 1))); y = np.cross(n, x); P, N, U, F = [], [], [], []
    for q, (rr, hh) in enumerate(((1.12, 0), (.72, .50), (.0, 1.))):
        for j in range(7 if rr else 1): f = j * np.pi / 3; d = np.cos(f) * x + np.sin(f) * y; P.append(p + d * r * rr + n * h * hh); N.append(birim(d + n * (.35 + .5 * hh)) if rr else n); U.append(kare_uv(u, j / 6, hh))
    for j in range(6): F += [(j, j + 1, 8 + j), (j, 8 + j, 7 + j), (7 + j, 8 + j, 14)]
    return P, N, U, F
def tuy(p, d, e, boy, en, kal, u):   # yassı, dolgun tüy: 5 halka × 6 kenar
    d = birim(d); e = birim(e - d * (e @ d)); z = np.cross(d, e); P, N, U, F = [], [], [], []; hal = ((.0, .30), (.30, .85), (.62, 1.), (.88, .62), (1., .0))
    for q, (t, g) in enumerate(hal):
        for j in range(7): f = j * np.pi / 3; v = np.cos(f) * e * en * g + np.sin(f) * z * kal * max(g, .1); P.append(p + d * boy * t + v - A(0, .10 * boy * t * t, 0)); N.append(birim(np.cos(f) * e / en + np.sin(f) * z / kal + d * (t - .5) * 9)); U.append(kare_uv(u, .5 + .5 * np.cos(f), t))
    for q in range(4):
        for j in range(6): a = q * 7 + j; b = a + 7; F += [(a, a + 1, b + 1)] * (q > -1) + [(a, b + 1, b)] * (q < 3)
    return P, N, U, F
ham = []
for ad, M in L: P, N, T, Q = ag(M); ol = getattr(M, "OL", 1.); ham.append((ad, M, P, N, T, Q * ol, ol))
o = 0; QQ, TT, PR = [], [], []
for i, (ad, M, P, N, T, Q, ol) in enumerate(ham): QQ.append(Q + A(i * 9., 0, 0)); TT.append(T + o); o += len(P); PR.append(M.parca(P[T].mean(1)) + 100 * i)
U = uv("cevre", np.concatenate(QQ), np.concatenate(TT), GEC, np.concatenate(PR)); U = U.copy(); U[..., 1] = (1 - U[..., 1]) * HG / 1024; print("uv", round(time.time() - t0, 1), flush=True)
PP = np.concatenate([h[2] for h in ham]); NN = np.concatenate([h[3] for h in ham]); TA = np.concatenate(TT); har, bar = tara(PP, NN, TA, U, 1024, HG); dolu = har >= 0; t = har[dolu]; l = bar[dolu][..., None]; print("dolu", dolu.mean().round(3)); im = np.ones((1024, 1024, 3)) * .5; CC = np.zeros((len(t), 3)); X = (PP[TA[t]] * l).sum(1); s0 = 0; sin = np.cumsum([0] + [len(x) for x in TT])
for i, (ad, M, *_r) in enumerate(ham):
    m = (t >= sin[i]) & (t < sin[i + 1]); x = X[m]
    for _ in range(2): x = x - normal(M.sdf, x, M.NE * .5) * np.clip(M.sdf(x), -M.H * .3, M.H * .3)[:, None]
    x[:, 0] = np.maximum(x[:, 0], 0); Nd = normal(M.sdf, x, M.NE * .5); oc = 0; hb = .08 if ad == "ucboynuz" else .036
    for h, g in zip(np.array((.5, 1.2, 2.6, 5.)) * hb, (.34, .28, .22, .18)): oc = oc + np.maximum(h - M.sdf(x + Nd * h), 0) / h * g
    CC[m] = M.renk(x, Nd) * (np.clip(1 - oc * 1.1, .35, 1)[:, None] ** np.array([.42, .46, .34]))
g = np.zeros((HG, 1024, 3)); g[dolu] = CC; im[:HG] = yay(g, dolu); n = 120; y0 = 1024 - SERIT + 6; ky = (np.arange(n) + .5) / n; RK = 0; G = Glb(); prs = []; NB = 16
for i, (ad, M, P, N, T, Q, ol) in enumerate(ham):
    im[y0:y0 + n, i * n:(i + 1) * n] = goz_doku(n, M.IRIS, M.IRIS2, INK, A(1., .995, .97)); kp = np.broadcast_to(M.KAPAK, (n, 24, 3)).copy(); kp[ky > .95] = INK; im[y0:y0 + n, 602 + i * 28:626 + i * 28] = kp
    u = U[sin[i]:sin[i + 1]]; ku, ki = np.unique(np.concatenate([T.reshape(-1, 1), np.round(u.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; ki = ki.reshape(-1, 3); w = M.agirlik(P); par = [(P[vi], N[vi], ku[:, 1:] / 1e5, w[vi], ki, 1)]
    gc, gr, gy = M.GOZ; w1 = np.zeros(NB); w1[2] = 1; p, nn, uu, F = kure(gc, gr, gy, A(0, 1, 0), 14, 4, np.radians(108)); r = np.linalg.norm(uu, axis=1); uu = uu / np.maximum(r, 1)[:, None]; hn = n / 2; par.append((p, nn, np.stack([(i * n + hn + uu[:, 0] * (hn - 2)) / 1024, (y0 + hn - uu[:, 1] * (hn - 2)) / 1024], -1), np.broadcast_to(w1, (len(p), NB)), F, 1))
    w2 = np.zeros(NB); w2[3] = 1; p, nn, uu, F = kure(gc, gr * 1.07, M.KAPAK_YON, A(0, 1, .3), 12, 3, np.radians(92)); r = np.linalg.norm(uu, axis=1); par.append((p, nn, np.stack([np.full(len(p), (614 + i * 28) / 1024), (y0 + 3 + np.minimum(r, 1.) * (n - 7)) / 1024], -1), np.broadcast_to(w2, (len(p), NB)), F, 1))
    if M.EKLER:
        tur, E = M.EKLER(); reng = [M.PLAKA, M.PLAKA2] if tur == "diken" else [hx(c) for c in ("ff6fa8", "ffe04a", "a864f0", "5fd668")]; yy, xx = np.mgrid[0:32, 0:32] / 31.
        for j, c in enumerate(reng):
            k = np.ones((32, 32, 3)) * c
            if tur == "diken": k = karis(k * .78, np.minimum(c * 1.08, 1), yum(.0, .55, yy)); k = karis(k, INK, cizgi(yy - .06, .07) * .9); k = karis(k, INK, cizgi(yy - .45, .03) * .4)
            else: k = karis(k * .80, np.minimum(c * 1.12, 1), yum(.0, .8, yy)); k = karis(k, INK, cizgi(xx - .5, .035) * (yy < .82) * .8); k = karis(k, INK, cizgi((yy * 5 - 1.4 * np.abs(xx - .5)) % 1 - .5, .07) * .35)
            q0, q1 = SW + (RK + j) % 8 * 32, 1024 - SERIT + 2 + (RK + j) // 8 * 32; im[q1:q1 + 32, q0:q0 + 32] = k
        for e in E:
            if tur == "diken": p, nn, uu, F = diken(e[0], e[1], e[2], e[3], RK + e[5]); b, ay = e[4], 1
            else: p, nn, uu, F = tuy(*e[:6], RK + e[7]); b, ay = e[6], e[8]
            wb = np.zeros(NB); wb[b] = 1; par.append((np.array(p), np.array(nn), np.array(uu), np.broadcast_to(wb, (len(p), NB)), np.array(F), ay))
        RK += len(reng)
    P2, N2, U2, W2, F2 = [], [], [], [], []; o = 0
    for p, nn, uu, w, F, cift in par:
        for ay in (0, 1)[:1 + cift]:
            f = F; pp, nq = (p * [-1, 1, 1], nn * [-1, 1, 1]) if ay else (p, nn); fn = np.cross(pp[f[:, 1]] - pp[f[:, 0]], pp[f[:, 2]] - pp[f[:, 0]]); f = np.where(((fn * nq[f].sum(1)).sum(1) < 0)[:, None], f[:, ::-1], f); P2.append(pp); N2.append(nq); U2.append(uu); W2.append(w[:, AY] if ay else w); F2.append(f + o); o += len(p)
    P2, N2, U2, W2, F2 = map(np.concatenate, (P2, N2, U2, W2, F2)); P2 = P2 * ol; si = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, si, 1); w4[w4 < .02] = 0; w4 /= w4.sum(1, keepdims=True); si = np.where(w4 > 0, si, 0); print(ad, "ucgen", len(F2), "tepe", len(P2), "sinir", P2.min(0).round(2), P2.max(0).round(2))
    pr = dict(attributes=dict(POSITION=G.acc(P2.astype("<f4"), "VEC3", 34962, True), NORMAL=G.acc(N2.astype("<f4"), "VEC3", 34962), TEXCOORD_0=G.acc(U2.astype("<f4"), "VEC2", 34962), JOINTS_0=G.acc(si.astype("u1"), "VEC4", 34962), WEIGHTS_0=G.acc(w4.astype("<f4"), "VEC4", 34962)), indices=G.acc(F2.reshape(-1).astype("<u2"), "SCALAR", 34963), material=0)
    gy = birim(gy); ke = birim(np.cross(gy, A(0, 1, 0) * np.cos(np.radians(28)) + birim(A(gy[2], 0, -gy[0])) * np.sin(np.radians(28))))
    G.g["meshes"].append(dict(name=ad, primitives=[pr], extras=dict(kemik=(M.yer() * ol).round(4).tolist(), ke=ke.round(4).tolist(), ust=float(P2[:, 1].max()), iki=int(getattr(M, "IKI", False))))); G.g["nodes"].append(dict(name=ad, mesh=i)); G.g["scenes"][0]["nodes"].append(i)
im = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)); im.save(GEC + "/renk.png"); f = io.BytesIO(); im.save(f, "WEBP", quality=92, method=6)
G.g["images"].append(dict(bufferView=G.gor(f.getvalue()), mimeType="image/webp")); G.g["textures"].append(dict(extensions={"EXT_texture_webp": {"source": 0}})); G.g["extensionsUsed"] = ["EXT_texture_webp"]; G.g["extensionsRequired"] = ["EXT_texture_webp"]; G.g["materials"].append(dict(name="cevre", pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.72)))
d = G.bitir(); s = '/* Yol kenarının küçük dinozorları: beş tür, tek atlas (tools/cevre/yap.py üretir). Sahibi: cevre ajanı. */\nwindow.DV_MODEL=window.DV_MODEL||{};\nwindow.DV_MODEL.cevre="%s";\n' % base64.b64encode(d).decode()
y = os.path.join(KOK, "model", "cevre.js"); open(y + ".yeni", "w", encoding="utf-8", newline="\n").write(s); os.replace(y + ".yeni", y); open(GEC + "/cevre.glb", "wb").write(d); print("yazildi", round(len(s) / 1e6, 2), "MB", round(time.time() - t0, 1), "sn")
