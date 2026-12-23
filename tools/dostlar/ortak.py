"""Dost dinozorlar (uzunboyun, üçboynuz): biçim fonksiyonu → düzgün ağ → UV (Blender) → elle boyanmış doku → model/dostlar.js.
  python yap.py [uzunboyun] [ucboynuz]     Eksen: three.js (+Y yukarı, +Z ileri, +X sol). Metre. Kemiklerin duruş dönüşü hep birimdir (kod kolay olsun)."""
import os, sys, json, struct, base64, io, subprocess, numpy as np
from scipy.spatial import cKDTree
from PIL import Image
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BL = r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
A = lambda *p: np.array(p, float)
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def elips(P, c, r):
    r = np.asarray(r, float); q = P - c; k0 = np.sqrt(((q / r) ** 2).sum(-1)) + 1e-9; k1 = np.sqrt(((q / (r * r)) ** 2).sum(-1)) + 1e-9; return k0 * (k0 - 1) / k1
def koni(P, a, b, ra, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.sqrt(((P - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)
def birim(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def hx(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.
def karis(a, b, t): return a + (b - a) * np.asarray(t)[..., None]
class Egri:
    """Yumuşak hat: noktalar + yarıçaplar; ara(P) → (s 0..uzunluk, uzaklık-yarıçap, yarıçap, merkez, teğet)"""
    def __init__(s, pts, r, n=600):
        from scipy.interpolate import CubicSpline, PchipInterpolator
        pts = np.asarray(pts, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; c = CubicSpline(u, pts); w = np.linspace(0, u[-1], 4000); q = c(w); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        s.L = L[-1]; s.t = np.linspace(0, s.L, n); s.p = np.stack([np.interp(s.t, L, q[:, i]) for i in range(3)], -1); s.dg = np.interp(u, w, L)
        s.r = PchipInterpolator(s.dg, r)(s.t); s.g = birim(np.gradient(s.p, axis=0)); s.agac = cKDTree(s.p)
    def ara(s, P):
        sh = P.shape[:-1]; Q = P.reshape(-1, 3); d, i = s.agac.query(Q); g = s.g[i]; dt = ((Q - s.p[i]) * g).sum(-1); ad = .6 * s.L / len(s.t); dt = np.where((i > 0) & (i < len(s.t) - 1), np.clip(dt, -ad, ad), 0)
        c = s.p[i] + g * dt[:, None]; d = np.linalg.norm(Q - c, axis=-1); return (s.t[i] + dt).reshape(sh), (d - s.r[i]).reshape(sh), s.r[i].reshape(sh), c.reshape(sh + (3,)), g.reshape(sh + (3,))
    def nokta(s, t): return np.array([np.interp(t, s.t, s.p[:, i]) for i in range(3)])
def hsh(i, j, k, s=0): h = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 974711) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffff) / 65535.
def gur(P, f, s=0):
    q = P * f; i = np.floor(q).astype(np.int64); t = q - i; t = t * t * (3 - 2 * t); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + hsh(i[..., 0] + a, i[..., 1] + b, i[..., 2] + c, s) * (t[..., 0] if a else 1 - t[..., 0]) * (t[..., 1] if b else 1 - t[..., 1]) * (t[..., 2] if c else 1 - t[..., 2])
    return o
def normal(f, P, e):
    n = np.stack([f(P + v) - f(P - v) for v in np.eye(3) * e], -1); return birim(n)
def cizgi(d, w): return yum(w * 1.35, w * .65, np.abs(d))
# --- ağ: x simetrik "yüzey ağı" (surface nets), başta sık (büyüteç)
def ag(M):
    h = M.H; B = []
    for c, r1, r2, k in M.BUYUT: # merkez, tam büyütme yarıçapı, bitiş yarıçapı, kat
        r = np.linspace(0, 60, 6001); f1 = 1 - (1 - 1 / k) * yum(r2, r1, r); B.append((np.asarray(c, float), r, np.r_[0, np.cumsum((f1[1:] + f1[:-1]) / 2 * .01)]))
    def ger(Q):
        for c, r, fr in B:
            q = Q - c; u = np.linalg.norm(q, axis=-1, keepdims=True) + 1e-9; Q = c + q * (np.interp(u, r, fr) / u)
        return Q
    pay = sum(r[-1] - fr[-1] for c, r, fr in B) + 2 * h; lo, hi = np.asarray(M.KUTU[0]) - pay, np.asarray(M.KUTU[1]) + pay
    xs = np.arange(-h / 2, hi[0], h); ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h); G = np.stack(np.meshgrid(xs, ys, zs, indexing="ij"), -1); f = lambda P: M.sdf(ger(P)); D = np.concatenate([f(G[i:i + 4]) for i in range(0, len(xs), 4)])
    ic = D < 0; n = np.array(D.shape); top = np.zeros(tuple(n - 1) + (3,)); say = np.zeros(tuple(n - 1)); kose = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
    def dil(X, a, b, c): return X[a:n[0] - 1 + a, b:n[1] - 1 + b, c:n[2] - 1 + c]
    for u in kose:
        for e in range(3):
            if u[e]: continue
            v = list(u); v[e] = 1; d0, d1 = dil(D, *u), dil(D, *v); m = (d0 < 0) != (d1 < 0); t = np.where(m, d0 / (d0 - d1 + 1e-12), 0); p = np.broadcast_to(np.array(u, float), m.shape + (3,)).copy(); p[..., e] = t; top += p * m[..., None]; say += m
    dolu = say > 0; no = -np.ones(dolu.shape, int); no[dolu] = np.arange(dolu.sum()); ij = np.argwhere(dolu); Q = np.array([xs[0], ys[0], zs[0]]) + h * (ij + top[dolu] / say[dolu][:, None]); F = []
    for e in range(3):
        o1, o2 = (e + 1) % 3, (e + 2) % 3; s0 = [slice(None)] * 3; s1 = [slice(None)] * 3; s0[e] = slice(0, -1); s1[e] = slice(1, None); a, b = ic[tuple(s0)], ic[tuple(s1)]
        for yon in (0, 1):
            w = np.argwhere((a & ~b) if yon == 0 else (~a & b)); w = w[(w[:, o1] > 0) & (w[:, o2] > 0) & (w[:, 0] >= (0 if e == 0 else 1))]
            c = [w.copy() for _ in range(4)]; c[1][:, o1] -= 1; c[2][:, o1] -= 1; c[2][:, o2] -= 1; c[3][:, o2] -= 1
            ok = np.all([(x < n - 1).all(1) for x in c], 0); c = [x[ok] for x in c]
            q = np.stack([no[tuple(x.T)] for x in c], -1); q = q[(q >= 0).all(1)]; F.append(q if yon == 0 else q[:, ::-1])
    F = np.concatenate(F); orta = ij[:, 0] == 0; Q[orta, 0] = 0
    from scipy.sparse import csr_matrix
    ke = np.unique(np.concatenate([np.concatenate([F[:, [i, (i + 1) % 4]], F[:, [(i + 1) % 4, i]]]) for i in range(4)]), axis=0); W = csr_matrix((np.ones(len(ke)), (ke[:, 0], ke[:, 1])), shape=(len(Q), len(Q))); sy = np.maximum(np.asarray(W.sum(1)).ravel(), 1)
    def yapis(Q, k):
        for _ in range(k):
            d = f(Q); N = normal(f, Q, h * .06); Q = Q - N * np.clip(d, -h * .5, h * .5)[:, None]; Q[orta, 0] = 0
        return Q
    Q = yapis(Q, 3)
    for _ in range(M.DUZELT):
        N = normal(f, Q, h * .1); L = (W @ Q) / sy[:, None] - Q; L[orta, 0] = 0; L -= N * (L * N).sum(-1, keepdims=True); Q = yapis(Q + .5 * L, 1)
    Q = yapis(Q, 2); Q[:, 0] = np.maximum(Q[:, 0], 0); P = ger(Q); a, b, c, d = F.T; k1 = np.linalg.norm(P[a] - P[c], axis=1) < np.linalg.norm(P[b] - P[d], axis=1)
    T = np.concatenate([np.where(k1[:, None], F[:, [0, 1, 2]], F[:, [0, 1, 3]]), np.where(k1[:, None], F[:, [0, 2, 3]], F[:, [1, 2, 3]])]); N = normal(M.sdf, P, M.NE); N[orta, 0] = 0; N = birim(N)
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); al = np.linalg.norm(fn, axis=1); ters = (fn * N[T].mean(1)).sum(1) < 0; print("ters", ters.mean().round(4))
    if ters.mean() > .5: T = T[:, ::-1]
    T = T[al > 1e-9]; print("yarim ag", len(P), "tepe", len(T), "ucgen", "sinir", P.min(0).round(2), P.max(0).round(2)); return P, N, T, Q
def uv(ad, Q, T, gec, pr):
    ku, ki = np.unique(np.stack([T.reshape(-1), np.repeat(pr, 3)], 1), axis=0, return_inverse=True); np.savez(gec + "/uvg.npz", V=Q[ku[:, 0]], I=ki.reshape(-1, 3));   # parçalara böl: ada boyları kısalsın
    r = subprocess.run([BL, "-b", "--factory-startup", "-P", os.path.join(os.path.dirname(os.path.abspath(__file__)), "uv.py"), "--", gec], capture_output=True, text=True, errors="replace", creationflags=0x08000000)
    if "UVTAMAM" not in r.stdout: raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
    return np.load(gec + "/uvc.npz")["UV"]
SERIT = 132  # alttaki şerit (piksel): göz ve kapak
def tara(V, N, I, U, W, H):
    harita = -np.ones((H, W), int); bar = np.zeros((H, W, 3)); px = U * [W, W]
    for t in range(len(I)):
        a, b, c = px[t]; x0, y0 = np.maximum(np.floor(px[t].min(0) - 2), 0).astype(int); x1, y1 = np.ceil(px[t].max(0) + 2).astype(int); x1 = min(x1, W - 1); y1 = min(y1, H - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); q0, q1 = X + .5, Y + .5
        det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(det) < 1e-9: continue
        l0 = ((b[1] - c[1]) * (q0 - c[0]) + (c[0] - b[0]) * (q1 - c[1])) / det; l1 = ((c[1] - a[1]) * (q0 - c[0]) + (a[0] - c[0]) * (q1 - c[1])) / det; l = np.stack([l0, l1, 1 - l0 - l1], -1); mn = l.min(-1)
        m = (mn >= -.001) | ((mn * abs(det) ** .5 > -2.2) & (harita[Y, X] < 0)); harita[Y[m], X[m]] = t; bar[Y[m], X[m]] = np.clip(l[m], -.4, 1.4)
    return harita, bar
def yay(img, dolu, n=8):
    img = img.copy(); m = dolu.copy()
    for _ in range(n):
        to = np.zeros_like(img); s = np.zeros(m.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): mm = np.roll(m, (dy, dx), (0, 1)); to += np.roll(img, (dy, dx), (0, 1)) * mm[..., None]; s += mm
        y = (~m) & (s > 0); img[y] = to[y] / s[y][:, None]; m |= y
    img[~m] = img[dolu].mean(0); return img
def goz_doku(n, iris, iris2, ink, ak):
    """Bakış ekseni ortada; kenar = 90 derece"""
    k = 4; y, x = (np.mgrid[0:n * k, 0:n * k] + .5) / (n * k) * 2 - 1; r = np.hypot(x, y) * 1.03; a = np.arctan2(y, x); c = np.broadcast_to(ak, x.shape + (3,)).copy(); c = karis(c, ak * [.80, .84, .95], yum(-.15, -.75, y))   # üstte kapak gölgesi
    ir = .70; c = karis(c, iris, yum(ir + .012, ir - .012, r)); c = karis(c, iris2, yum(ir, ir - .02, r) * yum(-.05, .5, y + .03 * np.sin(a * 11)) * .9); c = karis(c, ink, cizgi(r - ir, .035)); c = karis(c, ink, yum(.48, .455, r))
    c = karis(c, A(1, 1, 1), yum(.205, .18, np.hypot(x + .20, y + .26))); c = karis(c, A(1, 1, 1), yum(.095, .075, np.hypot(x - .22, y - .20))); return c.reshape(n, k, n, k, 3).mean((1, 3))
def kure(c, R, yon, ust, n, m, aci):
    """Eksen `yon` çevresinde `aci`ye kadar küre başlığı; u,v: eksen izdüşümü (1 = 90 derece)"""
    z = birim(yon); x = birim(np.cross(ust, z)); y = np.cross(z, x); P = [z]; u = [(0., 0.)]; F = []
    for i in range(1, m + 1):
        t = aci * i / m
        for j in range(n): f = 2 * np.pi * j / n; P.append(np.sin(t) * (np.cos(f) * x + np.sin(f) * y) + np.cos(t) * z); u.append((np.cos(f) * t / (np.pi / 2), np.sin(f) * t / (np.pi / 2)))
    for j in range(n): F.append((0, 1 + j, 1 + (j + 1) % n))
    for i in range(m - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; F += [(a, a + n, b + n), (a, b + n, b)]
    P = np.array(P); return c + R * P, P, np.array(u), np.array(F)
class Glb:
    def __init__(s): s.b = bytearray(); s.g = dict(asset={"version": "2.0", "generator": "dostlar"}, scene=0, scenes=[{"nodes": []}], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[], textures=[], images=[], skins=[])
    def gor(s, d, hedef=None):
        while len(s.b) % 4: s.b.append(0)
        v = dict(buffer=0, byteOffset=len(s.b), byteLength=len(d)); s.b += d
        if hedef: v["target"] = hedef
        s.g["bufferViews"].append(v); return len(s.g["bufferViews"]) - 1
    def acc(s, a, tur, hedef=None, sinir=False):
        ct = {"f4": 5126, "u1": 5121, "u2": 5123}[a.dtype.str[1:]]; r = dict(bufferView=s.gor(a.tobytes(), hedef), componentType=ct, count=len(a), type=tur)
        if sinir: r["min"] = a.min(0).tolist(); r["max"] = a.max(0).tolist()
        s.g["accessors"].append(r); return len(s.g["accessors"]) - 1
    def bitir(s):
        while len(s.b) % 4: s.b.append(0)
        s.g["buffers"] = [dict(byteLength=len(s.b))]; j = json.dumps({k: v for k, v in s.g.items() if v != []}, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); return struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(s.b)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(s.b), 0x004E4942) + bytes(s.b)
def uret(ad, M, gec, W=1024):
    os.makedirs(gec, exist_ok=True); P, N, T, Q = ag(M); U = uv(ad, Q, T, gec, M.parca(P[T].mean(1))); HG = W - SERIT; U = U.copy(); U[..., 1] = (1 - U[..., 1]) * HG / W
    har, bar = tara(P, N, T, U, W, HG); dolu = har >= 0; t = har[dolu]; l = bar[dolu][..., None]; X = (P[T[t]] * l).sum(1); print("dolu", dolu.mean().round(3))
    for _ in range(2): X -= normal(M.sdf, X, M.NE * .5) * np.clip(M.sdf(X), -M.H * .15, M.H * .15)[:, None]
    X[:, 0] = np.maximum(X[:, 0], 0); Nd = normal(M.sdf, X, M.NE * .5); oc = 0
    for h, g in zip(np.array((.5, 1.2, 2.6, 5.)) * M.H, (.34, .28, .22, .18)): oc = oc + np.maximum(h - M.sdf(X + Nd * h), 0) / h * g
    ao = np.clip(1 - oc * 1.1, .35, 1); C = M.renk(X, Nd); C = C * (ao[:, None] ** np.array([.42, .46, .34])); im = np.ones((W, W, 3)) * .5; g = np.zeros((HG, W, 3)); g[dolu] = C; im[:HG] = yay(g, dolu)
    n = 128; im[W - n:, :n] = goz_doku(n, M.IRIS, M.IRIS2, M.INK, A(1., .995, .97)); ky = (np.arange(n) + .5) / n; kp = np.broadcast_to(M.KAPAK, (n, 64, 3)).copy(); kp[ky > .95] = M.INK; im[W - n:, n + 4:n + 68] = kp   # kapak: üst = kutup, alt = kenar (mürekkep)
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
def paketle(gecler):
    s = "/* Dost dinozorlar (tools/dostlar/yap.py üretir). Sahibi: dostlar ajanı. */\nwindow.DV_MODEL=window.DV_MODEL||{};\n"
    for ad, g in gecler.items():
        p = g + "/" + ad + ".b64"
        if os.path.exists(p): s += 'window.DV_MODEL.%s="%s";\n' % (ad, open(p).read())
    y = os.path.join(KOK, "model", "dostlar.js"); open(y, "w", encoding="utf-8", newline="\n").write(s); print("yazildi", round(len(s) / 1e6, 2), "MB")
