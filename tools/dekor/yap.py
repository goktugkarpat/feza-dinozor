"""Dekor modelleri: hepsi burada hesapla üretilir. Önce: python dokular.py ; node yol_tablo.js ; python resim.py
  blender -b --factory-startup -P tools/dekor/yap.py      → model/dekor.js"""
import sys, os, json, numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "blender")]
import ortak; from geo import *
A = r"C:\Users\gktgk\dino-atolye\dekor"; Y = json.load(open(A + r"\yol.json")); PI = np.pi; R = np.random.default_rng(11)
EG = np.array(Y["egri"]); H = np.array(Y["h"]); TAB = H[60, 20]
def egri(m): return np.interp(m, 340 + np.arange(121) * .25, EG)
def zem(m, d):
    a = np.clip((np.asarray(m, float) - 340) / .25, 0, 119.99); b = np.clip((np.asarray(d, float) + 5) / .25, 0, 39.99); i = a.astype(int); j = b.astype(int); f = a - i; g = b - j
    return (H[i, j] * (1 - g) + H[i, j + 1] * g) * (1 - f) + (H[i + 1, j] * (1 - g) + H[i + 1, j + 1] * g) * f - TAB
def karis(a, b, t): t = np.asarray(t)[..., None]; return a * (1 - t) + b * t
def boru(yol, yar, kenar=6, pur=0., tohum=0, sivri=True):
    """bükülü çubuk: (P, F, uv fonksiyonu için s uzunluğu). Uçlar kapalı"""
    yol = np.asarray(yol, float); n = len(yol); yar = np.broadcast_to(yar, n); t = nrm(np.gradient(yol, axis=0)); u = np.array([0, 1., 0]) if abs(t[0][1]) < .8 else np.array([1., 0, 0]); P = []
    x = nrm(np.cross(u, t[0]))
    for i in range(n):
        x = nrm(x - t[i] * (x @ t[i])); y = np.cross(t[i], x); a = np.arange(kenar) / kenar * 2 * PI; r = yar[i] * (1 + pur * gur(np.stack([np.cos(a) * 1.3, np.sin(a) * 1.3, a * 0 + i * .7], 1) + tohum * 7.7)); P.append(yol[i] + (np.cos(a) * r)[:, None] * x + (np.sin(a) * r)[:, None] * y)
    P = np.concatenate(P); F = izgara(n - 1, kenar, sar=True, ters=False); m = len(P); P = np.concatenate([P, [yol[0] - t[0] * yar[0] * .15, yol[-1] + t[-1] * yar[-1] * (.9 if sivri else .1)]]); j = np.arange(kenar); k = (j + 1) % kenar; e = (n - 1) * kenar
    F = np.concatenate([F, np.stack([j * 0 + m, k, j], 1), np.stack([j * 0 + m + 1, e + j, e + k], 1)])
    if np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]]) @ (P[F[0, 0]] - yol[0]) < 0: F = F[:, ::-1]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(yol, axis=0), axis=1))]); UV = np.concatenate([np.stack([np.repeat(L, kenar), np.tile(np.arange(kenar) / kenar, n)], 1), [[0, .5], [L[-1], .5]]]); fu = UV[F]
    b = (fu[..., 1].max(1) - fu[..., 1].min(1)) > .5; fu[b] = np.where((fu[b][..., 1] < .4)[..., None], fu[b] + [0, 1], fu[b]); return P, F, fu
def cubuk(p, yol, yar, kat="kabuk", kenar=6, ton=(1, 1, 1), yosun=0., tile=1.0, pur=.12, tur=1, **k):
    P, F, fu = boru(yol, yar, kenar, pur, int(R.integers(99))); o = R.random(2); p.ekle(P, F, kat, uv=lambda a, b: fu * [1 / tile, tur] + o, renk_=ton, yosun=yosun, **k)
def yosunla(guc=1., esik=.35, f=1.1, t=0): return lambda P, N: np.clip(yum(esik, esik + .45, N[..., 1] + .55 * fbm(P * f, 3, 50 + t)) * guc, 0, 1)
def tonla(a, b, f=.7, t=0): return lambda P, N: karis(np.array(a), np.array(b), np.clip(.5 + .9 * fbm(P * f, 3, 70 + t), 0, 1))
_ico = {}
def ikosfer(n):
    if n not in _ico:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; P, F, _ = oku(o); bpy.data.objects.remove(o); _ico[n] = (nrm(P), F)
    return _ico[n][0].copy(), _ico[n][1]
def kaya(tohum, bicim, hedef, n=5, duzlem=16, derin=(.60, .93), us=2.6, tepe=None):
    r = np.random.default_rng(tohum); P, F = ikosfer(n); P = P / (np.abs(P) ** us).sum(1, keepdims=True) ** (1 / us); P *= 1 + .16 * fbm(P * 1.3 + tohum, 3, tohum)[:, None]
    for _ in range(duzlem): d = nrm(r.normal(size=3) * [1, .8, 1]); h = r.uniform(*derin); o = np.maximum(0, P @ d - h); P -= d * (o * r.uniform(.72, .92))[:, None]
    N = nrm(P); k = 1 - np.abs(fbm(P * 2.1 + tohum * 3, 4, tohum + 5)) * 2; P += N * (.10 * fbm(P * 2.6 + tohum, 5, tohum + 9, .55) + .05 * k)[:, None]
    P[:, 1] += .018 * np.sin(P[:, 1] * 17 + 2 * fbm(P * 1.5, 2, tohum)); P = P * bicim
    if tepe is not None: u = P[:, 1] > tepe; P[u, 1] = tepe + (P[u, 1] - tepe) * .06
    Pa, Fa, _ = azalt(P, F, hedef); return Pa, Fa, aktar_normal(P, F, Pa, Fa, 3)
KAYATON = tonla((.86, .84, .80), (1.12, 1.08, 1.0), .5)
def raf(p, o, n, r, ton=0):
    """raf mantarı: o duvardaki yer, n odaya bakan yatay yön"""
    n = nrm(np.asarray(n, float)); yn = np.cross([0, 1, 0], n); P = []; a = np.linspace(-PI / 2, PI / 2, 8)
    for q, yy in ((0, .30), (.55, .24), (.9, .10), (1, 0), (.86, -.06), (0, -.20)):
        w = q * (1 + .07 * np.sin(a * 5 + ton)); P.append(o + np.outer(np.cos(a) * w * r, n) + np.outer(np.sin(a) * w * r * 1.1, yn) + np.array([0, yy * r * .8, 0]))
    P = np.concatenate(P); F = izgara(5, 7, ters=False)
    if np.cross(P[F[10, 1]] - P[F[10, 0]], P[F[10, 2]] - P[F[10, 0]])[1] < 0: F = F[:, ::-1]
    c = [np.array([.42, .22, .10]), np.array([.78, .42, .16]), np.array([1.0, .80, .48]), np.array([1.05, .96, .78])]; 
    q = np.array([0, .55, .9, 1, .86, 0])[(np.arange(48) // 8)]; al = (np.arange(48) // 8) >= 4; C = np.where(al[:, None], np.array([.92, .80, .60]), np.where((q > .95)[:, None], c[3], np.where((q > .8)[:, None], c[2], np.where((q > .3)[:, None], c[1], c[0]))))
    p.ekle(P, F, "duz", renk_=lambda a, b: C[F], ozel=.10, w=.35, aci=70)
def sapka(p, o, h, r, egik, renk1, renk2, ozel=.12):
    a = np.arange(9) / 9 * 2 * PI; P = []; prof = [(.13, 0, 0), (.10, .8, 0), (.30, .86, 2), (1, .72, 2), (.93, .92, 1), (.55, 1.16, 1), (.0, 1.26, 1)]
    for q, y, _ in prof: rr = q * r if y > .85 or q > .2 else q * r + .1 * r; P.append(np.stack([np.cos(a) * rr + egik[0] * h * y * y, a * 0 + h * .75 * min(y, .86) + max(0, y - .72) * r * 1.0, np.sin(a) * rr + egik[1] * h * y * y], 1) + o)
    F = izgara(6, 9, sar=True, ters=False); P = np.concatenate(P); ii = np.array([q[2] for q in prof]); C = np.array([[1.0, .92, .76], renk1, renk2])[ii[np.arange(63) // 9]]; C[54:] = np.array(renk1) * 1.15
    if np.cross(P[F[-1, 1]] - P[F[-1, 0]], P[F[-1, 2]] - P[F[-1, 0]])[1] < 0: F = F[:, ::-1]
    p.ekle(P, F, "duz", renk_=lambda x, y: C[F], ozel=ozel, w=.45, aci=75)
def yaprak(p, o, yon, boy, en, sark, c1, c2, kat="duz"):
    t = np.linspace(0, 1, 5); yon = np.asarray(yon, float); yan = nrm(np.cross(yon, [0, 1, 0]) + 1e-6); g = en * .5 * np.sin(PI * np.clip(t * .93 + .07, 0, 1)) ** .8; or_ = o + np.outer(t * boy, yon) - np.outer(t * t * sark, [0, 1, 0]); P = np.concatenate([or_ - np.outer(g, yan) + [0, .12 * en, 0], or_, or_ + np.outer(g, yan) + [0, .12 * en, 0]])
    F = []; 
    for i in range(4):
        for a, b in ((0, 5), (5, 10)): F += [[a + i, a + i + 1, b + i + 1], [a + i, b + i + 1, b + i]]
    F = np.array(F)
    if np.cross(P[F[2, 1]] - P[F[2, 0]], P[F[2, 2]] - P[F[2, 0]])[1] < 0: F = F[:, ::-1]
    C = np.tile(karis(np.array(c1), np.array(c2), t), (3, 1)); C[5:10] *= 1.25; p.ekle(P, F, kat, renk_=lambda x, y: C[F], w=.25, aci=80)

# ---------------------------------------------------------------- içinden geçilen dev kütük (yerel köken: m355 zemini)
BOY = 18.; EKS = 1.0; TB = PI - .262
YARIK = [(2.9, 1.95, 1.0, .10), (5.6, 1.15, 1.0, .09), (7.9, 1.80, 1.2, .11), (11.0, 1.25, 1.2, .12), (13.9, 1.75, .75, .30), (15.9, 1.05, .8, .10), (4.4, .30, .7, .07), (12.2, .42, .8, .07)]
def eks(s): return egri(346 + s) - egri(355)
def Rd(s, t):
    c, n = np.cos(t), np.sin(t); q = np.stack([c * 1.4, n * 1.4, s * .16], -1); fl = np.abs(np.sin(t * 5.5 + 1.2 * gur(np.stack([s * .22, s * 0 + 3, t * 0], -1), 4)))
    r = 1.90 + .09 * fl + .16 * fbm(q, 3, 5) + .05 * fbm(np.stack([c * 6, n * 6, s * .9], -1), 3, 6); lob = np.abs(np.sin(t * 4.5 + .8 + .7 * gur(np.stack([c, n, s * 0], -1) * 1.3, 7))); r = r + yum(3.4, -.2, s) ** 1.6 * (.26 + .30 * lob + .28 * fbm(np.stack([c * 3, n * 3, s * .4], -1), 3, 12))
    d = np.hypot((s - 9) / .62, (((t - TB + PI) % (2 * PI)) - PI) * 1.75 / .58); return r + .16 * np.exp(-((d - 1.05) / .34) ** 2)
def Ri(s, t):
    c, n = np.cos(t), np.sin(t); g = fbm(np.stack([c * 2.4, n * 2.4, s * .3], -1), 3, 8); y = np.abs(gur(np.stack([c * 7, n * 7, s * .35], -1), 9))
    r = 1.56 + .07 * (g + .5).clip(0) + .10 * yum(.16, .0, y) + .03 * (fbm(np.stack([c * 9, n * 9, s * 1.1], -1), 2, 10) + .5).clip(0) + .22 * yum(1.6, -.2, s) ** 2
    d = np.hypot((s - 9) / .62, (((t - TB + PI) % (2 * PI)) - PI) * 1.75 / .58); return r - .05 * np.exp(-((d - 1.12) / .3) ** 2)
def delik(s, t):
    a = ((t - TB + PI) % (2 * PI) - PI) * 1.75; d = s - 9; f = np.hypot(d, a) - .50 * (1 + .10 * np.sin(3 * np.arctan2(a, d) + 1) + .05 * np.sin(7 * np.arctan2(a, d)))
    for k, (s0, t0, L, w) in enumerate(YARIK):
        a = ((t - t0 + PI) % (2 * PI) - PI) * 1.75; d = (s - s0) / L; en = w * np.sqrt(np.clip(1 - d * d, 0, 1)) * (1 + .45 * np.sin(s * 9 + k * 2) + .25 * np.sin(s * 23 + k)); f = np.minimum(f, np.where(np.abs(d) < 1, np.abs(a + .10 * np.sin(s * 2.2 + k) + .04 * np.sin(s * 7.)) - en, .5))
    return f
def ic_kutuk():
    p = Parca("ickutuk"); nu, nv = 460, 300; s0 = np.linspace(0, BOY, nu + 1); t0 = np.arange(nv) / nv * 2 * PI; S, T = np.meshgrid(s0, t0, indexing="ij"); S = S.ravel(); T = T.ravel(); f = delik(S, T); e = .004
    gs = (delik(S + e, T) - delik(S - e, T)) / (2 * e); gt = (delik(S, T + e / 1.75) - delik(S, T - e / 1.75)) / (2 * e); Fc = izgara(nu, nv, sar=True, ters=True); orta = f[Fc].mean(1); sil = orta < 0; kal = Fc[~sil]
    sin = np.zeros(len(S), bool); a = np.zeros(len(S), bool); a[Fc[sil]] = True; b = np.zeros(len(S), bool); b[kal] = True; sin = a & b; g2 = np.maximum(gs ** 2 + gt ** 2, .5); adim = np.clip(f / g2, -.06, .06); S = np.where(sin, S - adim * gs, S); T = np.where(sin, T - adim * gt / 1.75, T)
    ct = lambda f, z: np.stack([np.cos(T) * f, np.sin(T) * f, T * 0 + z], -1)
    kes1 = 1.1 * (gur(ct(1.6, 5), 15) + .25).clip(0) + .55 * (gur(ct(3.7, 2), 14) + .1).clip(0) + .10 * np.abs(gur(ct(9, 1), 16)); kes0 = .22 * gur(ct(1.9, 9), 17) + .06 * gur(ct(5, 3), 18)
    Sg = S - yum(14.5, 18, S) * kes1 + yum(1.5, 0, S) * kes0
    def nok(r, ss): return np.stack([eks(ss) + np.cos(T) * r, EKS + np.sin(T) * r, 9 - ss], 1)
    ri = Ri(S, T); ro = np.maximum(Rd(S, T), ri + .13); Pd = nok(ro, Sg + .05); Pi = nok(ri, Sg); n = len(Pd)
    kn = np.concatenate([kal[:, [0, 1]], kal[:, [1, 2]], kal[:, [2, 0]]]); anah = np.sort(kn, 1); _, ix, say = np.unique(anah, axis=0, return_index=True, return_counts=True); kn = kn[ix[say == 1]]
    kop = np.concatenate([np.stack([kn[:, 1], kn[:, 0], kn[:, 0] + n], 1), np.stack([kn[:, 1], kn[:, 0] + n, kn[:, 1] + n], 1)])
    P, F, M = azalt(np.concatenate([Pd, Pi]), np.concatenate([kal, kal[:, ::-1] + n, kop]), 15000, np.concatenate([np.zeros(len(kal)), np.ones(len(kal)), np.full(len(kop), 2)]).astype(int), koru=np.tile(np.clip(.97 * np.exp(-(np.maximum(np.abs(np.hypot(S - 9, ((T - TB + PI) % (2 * PI) - PI) * 1.75) - .5) - .12, 0) / .16) ** 2) + .55 * (S > 17.2) + .35 * (S < .5), 0, .97), 2))
    def st(Q):
        s = 9 - Q[..., 2]; t = np.arctan2(Q[..., 1] - EKS, Q[..., 0] - eks(s)) % (2 * PI)
        if t.ndim == 2: b = t.max(1) - t.min(1) > PI; t[b] = np.where(t[b] < PI, t[b] + 2 * PI, t[b])
        return s, t
    def uv(kat, tile): return lambda Q, N: (lambda s, t: np.stack([s / tile, t / (2 * PI) * kat], -1))(*st(Q))
    def dyos(Q, N): return np.clip(yum(.1, .75, N[..., 1] + .75 * fbm(Q * .8, 4, 60)) * 1.0, 0, 1)
    def iyos(Q, N): return np.clip(yum(.15, -.55, (Q[..., 1] - EKS) + .7 * fbm(Q * 1.2, 3, 61)) * .75 + .4 * yum(16, 18, 9 - Q[..., 2]) + 1.1 * yum(1.5, .2, 9 - Q[..., 2] + .8 * fbm(Q * 1.4, 3, 69)), 0, 1)
    def iton(Q, N): k = fbm(Q * [1.2, 1.2, .35], 3, 62); return karis(np.array([.70, .60, .52]), np.array([1.22, 1.06, .88]), np.clip(.55 + k, 0, 1)) * (1 - .35 * yum(.3, -.9, Q[..., 1] - EKS))[..., None]
    def gi(Q, N):
        o = 0
        for s, t, L, w in YARIK + [(9., TB, .5, .30)]:
            a = np.array([float(eks(s)) + np.cos(t) * 1.6, EKS + np.sin(t) * 1.6, 9 - s]); z = np.array([a[0] * .6, -.0, 9 - s + .4]); al = min(4 * L * w, .9)
            for k, g in ((a, .55), (z, 1.5 if np.sin(t) > .6 else .3)): v = k - Q; u = np.linalg.norm(v, axis=-1); o = o + al * g * np.clip((v * N).sum(-1) / np.maximum(u, .1) * .8 + .2, 0, 1) / (u * u + .35)
        s = 9 - Q[..., 2]; return np.clip(.13 + .34 * o + .30 * np.exp(-np.maximum(s, 0) / 1.8) + .34 * np.exp(-np.maximum(18 - s, 0) / 2.0), 0, .95)
    p.ekle(P, F[M == 0], "kabuk", uv(5, 2.4), tonla((1.0, .95, .88), (1.5, 1.32, 1.12), .5), dyos); p.ekle(P, F[M == 1], "icodun", uv(4, 2.4), iton, iyos, gi)
    def uvk(Q, N): s, t = st(Q); return np.stack([(t * 1.8 + s) / 1.6, np.hypot(Q[..., 0] - eks(s), Q[..., 1] - EKS) * 1.3], -1)
    F2 = F[M == 2]; on = P[F2][:, :, 2].mean(1) > 8.2
    p.ekle(P, F2[~on], "icodun", uvk, (.92, .80, .66), 0., .10, aci=80); p.ekle(P, F2[on], "icodun", uvk, lambda Q, N: iton(Q, N) * (1 - .55 * yum(1.75, 2.3, np.hypot(Q[..., 0] - eks(0.), Q[..., 1] - EKS)))[..., None], lambda Q, N: np.clip(yum(-.25, .35, .30 * np.abs(Q[..., 1] - EKS - .2) + fbm(Q * 1.1, 4, 68) + .5), 0, 1) * .95, gi, aci=80)
    # taban: yaprak döküntüsü, kenarda yosun
    s = np.linspace(-1.6, 19.8, 66); x = np.linspace(-1.36, 1.36, 13); Sx, X = np.meshgrid(s, x, indexing="ij"); Sx = Sx.ravel(); X = X.ravel(); ic = yum(-1.6, .2, Sx) * yum(19.8, 18, Sx)
    y = zem(346 + Sx, X * .7) + .035 + .02 * gur(np.stack([X * 2, Sx * 1.3, X * 0], 1), 20) + yum(.75, 1.36, np.abs(X)) * .30 * ic - (1 - ic) * .14; X = X * (1 - (1 - ic) * (.45 + .25 * gur(np.stack([Sx * 1.2, X, X * 0], 1), 21)))
    p.ekle(np.stack([eks(Sx) + X, y, 9 - Sx], 1), izgara(65, 12), "dokuntu", lambda Q, N: Q[..., [0, 2]] / 1.5, tonla((.72, .68, .62), (1.1, 1.0, .9), 1.1, 3), lambda Q, N: np.clip(yum(.55, 1.2, np.abs(Q[..., 0] - eks(9 - Q[..., 2])) + .55 * fbm(Q * 1.3, 3, 63)), 0, 1) * .95 * yum(-1.2, .3, 9 - Q[..., 2]) * yum(19.3, 17.8, 9 - Q[..., 2]), gi)
    def duvar(ss, tt, ic=0.): r = float(Ri(np.array(ss), np.array(tt))) + ic; return np.array([float(eks(ss)) + np.cos(tt) * r, EKS + np.sin(tt) * r, 9 - ss])
    for ss, tt, r in [(1.6, -.05, .20), (1.85, .16, .27), (2.2, -.02, .17), (6.6, 3.45, .24), (6.95, 3.25, .30), (7.35, 3.50, .18), (7.1, 3.05, .16), (10.7, 3.35, .22), (11.0, 3.15, .28), (11.35, 3.42, .20), (10.3, -.10, .24), (10.6, .12, .30), (10.95, -.05, .20), (14.6, 3.3, .30), (14.95, 3.12, .22), (16.4, .05, .28), (16.7, .24, .20), (3.6, 3.4, .22), (3.9, 3.22, .28)]:
        raf(p, duvar(ss, tt, .03), [-np.cos(tt), 0, -np.sin(tt) * 0 + R.uniform(-.2, .2)], r * 1.05, ss)
    for ss, yan, n in [(1.2, -1, 4), (3.1, 1, 5), (5.2, -1, 5), (6.4, 1, 6), (8.1, 1, 4), (9.9, -1, 5), (11.7, 1, 6), (13.2, -1, 6), (15.4, 1, 4), (16.9, -1, 5)]:
        for _ in range(n):
            q = ss + R.normal() * .22; d = yan * R.uniform(.98, 1.24); o = np.array([float(eks(q)) + d, float(zem(346 + q, d * .7)) + .03 + float(yum(.75, 1.36, abs(d))) * .27, 9 - q]); b = R.uniform(.6, 1.25); sapka(p, o, .20 * b, .085 * b, R.normal(size=2) * .25 + [-yan * .25, 0], [1.05, .50, .20], [1.1, .86, .55], .30)
    # çatlaklardan sarkan kökçükler
    for k in range(20):
        s1 = R.uniform(.8, 17.3); t1 = PI / 2 + R.normal() * .55; o = duvar(s1, t1, .02); L = R.uniform(.25, .75); q = np.linspace(0, 1, 5); y1 = np.stack([o[0] + .07 * np.sin(q * 4 + k) * q, o[1] - q * L, o[2] + .06 * np.cos(q * 5 + k) * q], 1); cubuk(p, y1, .016 * (1.1 - q), kenar=4, ton=(.8, .66, .5), tile=.6)
    # kök tabağı: ağızdan dışa açılan, yere doğru kıvrılan, çatallanan kökler (sol yanda kısa: T. rex oradan yanaşır)
    def kok(a, L, r0, k, z0=0., dallan=2):
        n = 11; q = np.linspace(0, 1, n); d = np.array([np.cos(a), np.sin(a)]); w = np.cumsum(R.normal(size=(n, 2)) * .09, 0) * L * .5 * q[:, None]; dal = L * (q - .12 * q * q); dus = (.20 + .55 * max(0, np.cos(a) ** 2)) * L * q ** 1.8 * (1 if d[1] > -.2 else .3)
        P = np.stack([float(eks(.2)) + d[0] * (2.02 + dal) - d[1] * w[:, 0], EKS + d[1] * (2.02 + dal) - dus + d[0] * w[:, 0], 8.40 + z0 + .55 * np.sin(q * 2.2 + k) * q * L * .4 + w[:, 1]], 1)
        yr = zem(np.full(n, 346.) - 0, np.clip(P[:, 0] - 0, -5, 5)); P[:, 1] = np.maximum(P[:, 1], yr + .03 * np.cos(q * 7) - .22 * q ** 3); y = r0 * (1 - q) ** 1.05 + .012; y[0] *= 1.5; y[1] *= 1.15
        cubuk(p, P, y, kenar=8 if r0 > .15 else 5, ton=tuple(np.array([1.35, 1.12, .88]) * R.uniform(.85, 1.15)), yosun=yosunla(.95, .30, 1.1, k % 7), tile=1.6, pur=.35)
        for j in range(dallan):
            i = 3 + 2 * j + R.integers(2); t = np.linspace(0, 1, 6); yon = nrm(P[i + 1] - P[i - 1] + R.normal(size=3) * .75); g = P[i] + np.outer(t * L * .42, yon) + np.outer(t * t * L * .20, [0, -1, 0]) + np.outer(np.sin(t * 5 + j) * .05, [1, 0, 1]); g[:, 1] = np.maximum(g[:, 1], zem(np.full(6, 346.), np.clip(g[:, 0], -5, 5)) - .03); cubuk(p, g, y[i] * .55 * (1 - t) ** .8 + .008, kenar=4, ton=(.85, .72, .58), yosun=yosunla(.8, .35, 1.3, k % 5), tile=1., pur=.2)
    for k, (a, L, r) in enumerate([(-.22, 2.6, .30), (.12, 3.0, .34), (.45, 2.4, .26), (.78, 2.0, .24), (1.12, 2.0, .24), (1.50, 1.7, .20), (1.86, 2.1, .25), (2.22, 1.9, .23), (2.60, 1.7, .25), (2.95, 1.35, .28), (3.32, 1.2, .30)]): kok(a, L, r, k)
    for k in range(9): kok(R.uniform(-.1, 3.3), R.uniform(.7, 1.3), R.uniform(.06, .10), 20 + k, R.uniform(-.35, .1), 1)
    for k in range(15): # ağızdan sarkan ince kökler
        t1 = PI / 2 + R.normal() * .55; o = duvar(.12, t1, .1); L = R.uniform(.3, .95); q = np.linspace(0, 1, 5); cubuk(p, np.stack([o[0] + .08 * np.sin(q * 4 + k) * q, o[1] - q * L, o[2] + .05 + .06 * np.cos(q * 5 + k) * q], 1), .020 * (1.08 - q), kenar=4, ton=(.75, .62, .48), yosun=.5 * (k % 3 == 0), tile=.6)
    # uçta kıymıklar: duvarın içinden lif yönünde uzanan yassı parçalar
    for k in range(30):
        t1 = R.uniform(-.25, PI + .25); s1 = R.uniform(16.0, 16.8); L = R.uniform(1.0, 2.1); q = np.linspace(0, 1, 5); g0 = np.linspace(-1, 1, 3); en = R.uniform(.05, .13); P = []
        for j, x in enumerate(q):
            r = 1.72 + .05 * np.sin(k) + .10 * x * x * np.sin(k * 1.7); w = en * (1 - x) ** .7 + .004
            for h, dr in ((-1, 0), (0, .05 * (1 - x)), (1, 0), (0, -.05 * (1 - x))): t2 = t1 + h * w / 1.75; ss = s1 + x * L; P.append([float(eks(ss)) + np.cos(t2) * (r + dr), EKS + np.sin(t2) * (r + dr), 9 - ss])
        P = np.array(P); F = izgara(4, 4, sar=True); c = P[:4].mean(0); F = F[:, ::-1] if np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]]) @ (P[F[0, 0]] - c) < 0 else F
        p.ekle(P, F, "icodun", lambda Q, N: np.stack([Q[..., 2] / 1.6, (Q[..., 0] + Q[..., 1]) / 1.6], -1), np.array([1.0, .86, .70]) * R.uniform(.75, 1.15), 0., .10, aci=50)
    p.extras = dict(yarik=[[float(eks(s) + np.cos(t) * 1.7), EKS + float(np.sin(t) * 1.7), 9 - s, L, w] for s, t, L, w in YARIK]); X, Z = np.meshgrid(np.linspace(-14, 14, 15), np.linspace(-14, 14, 15), indexing="ij"); return p.bitir(6., 56, (np.stack([X.ravel(), X.ravel() * 0 - .25, Z.ravel()], 1), izgara(14, 14)), golge=4500)

def kutuk():
    p = Parca("kutuk"); r0 = .42; nu, nv = 230, 56; X, T = np.meshgrid(np.linspace(-7, 7, nu + 1), np.arange(nv) / nv * 2 * PI, indexing="ij"); X = X.ravel(); T = T.ravel(); c, n = np.cos(T), np.sin(T)
    r = r0 * (1 + .05 * fbm(np.stack([X * .5, c * 1.6, n * 1.6], 1), 3, 30) + .035 * np.abs(np.sin(T * 4 + X * .35)) + .05 * gur(np.stack([X * 2.2, c * 2.5, n * 2.5], 1), 31)) + .10 * yum(-5.2, -7, X) * (1 + .5 * np.sin(T * 5)); bk = .10 * np.sin(X * .45 + .6)
    for bx, bt, bg in [(-3.1, 1.1, .10), (2.4, 2.3, .09), (4.8, .7, .08)]: r += bg * np.exp(-((X - bx) ** 2 + ((T - bt) * r0) ** 2) / .02)
    ux = X + yum(5.5, 7, X) * .5 * (np.abs(gur(np.stack([c * 3, n * 3, T * 0], 1), 32)) - .6) - yum(-6, -7, X) * -.3 * np.abs(gur(np.stack([c * 4, n * 4, T * 0], 1), 33)); P = np.stack([ux, n * r, c * r + bk], 1); F = izgara(nu, nv, sar=True, ters=False)
    if np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]]) @ (P[F[0, 0]] * [0, 1, 1]) < 0: F = F[:, ::-1]
    def uv(Q, N): t = np.arctan2(Q[..., 1], Q[..., 2] - .10 * np.sin(Q[..., 0] * .45 + .6)) % (2 * PI); b = t.max(1) - t.min(1) > PI; t[b] = np.where(t[b] < PI, t[b] + 2 * PI, t[b]); return np.stack([Q[..., 0] / 1.35, t / (2 * PI) * 2], -1)
    Pa, Fa, _ = azalt(P, F, 1500); p.ekle(Pa, Fa, "kabuk", uv, tonla((1.0, .96, .9), (1.5, 1.32, 1.14), .6), lambda Q, N: np.clip(yum(.25, 1.0, .75 * N[..., 1] + 1.15 * fbm(Q * [.55, 1, 1], 4, 64) + .12), 0, 1) * .95)
    for u, yon in ((0, -1), (nu, 1)): # kırık uçlar: halkalı iç odun
        h = P[u * nv:(u + 1) * nv][::4]; m = h.mean(0); Q = np.concatenate([h, m + (h - m) * .82 - [yon * .05, 0, 0], m + (h - m) * .4 - [yon * .22, 0, 0], [m - [yon * .30, 0, 0]] * 14]); f = izgara(3, 14, sar=True); ff = f if np.cross(Q[f[0, 1]] - Q[f[0, 0]], Q[f[0, 2]] - Q[f[0, 0]]) @ [yon, 0, 0] > 0 else f[:, ::-1]
        def uvu(a, b): t = np.arctan2(a[..., 1], a[..., 2] - m[2]) % (2 * PI); w = t.max(1) - t.min(1) > PI; t[w] = np.where(t[w] < PI, t[w] + 2 * PI, t[w]); return np.stack([t * .25, np.hypot(a[..., 1], a[..., 2] - m[2]) * 1.5], -1)
        p.ekle(Q, ff, "icodun", uvu, (1.2, 1.08, .9), .1)
    for bx, bt, L, rr in [(-3.1, .9, .50, .13), (2.4, 2.5, .36, .12), (4.8, .5, .62, .10), (-5.6, .35, .5, .09)]:
        q = np.linspace(0, 1, 4); d = nrm(np.array([.75 * np.sign(bx), np.sin(bt), np.cos(bt)])) ; cubuk(p, np.array([bx, np.sin(bt) * .3, np.cos(bt) * .3 + .1 * np.sin(bx * .45 + .6)]) + np.outer(q * L, d) + np.outer(q * q * .08, [1, 1, 0]), rr * (1 - .45 * q), kenar=7, yosun=yosunla(.8, .3), tile=1.2)
    for bx, by, r in [(-1.9, .02, .15), (-1.62, .14, .19), (-1.35, -.03, .13), (3.3, .06, .16), (3.6, -.05, .20), (.7, .12, .13), (.95, .0, .17)]: raf(p, np.array([bx, by, np.sqrt(r0 ** 2 - by ** 2) * .94 + .10 * np.sin(bx * .45 + .6)]), [.0, 0, 1], r, bx)
    for bx in (-4.4, -4.25, -4.1, 1.7, 1.85): sapka(p, np.array([bx, .40, .06 + R.normal() * .08]), .16, .07, R.normal(size=2) * .2, [1.05, .5, .2], [1.1, .86, .55], .15)
    return p.bitir(1.6, 40, (np.array([[-9, -.36, -4], [-9, -.36, 4], [9, -.36, 4], [9, -.36, -4]]), np.array([[0, 1, 2], [0, 2, 3]])), golge=420, ice=.02)
def yer(r=12, y=0.): return (np.array([[-r, y, -r], [-r, y, r], [r, y, r], [r, y, -r]], float), np.array([[0, 1, 2], [0, 2, 3]]))
def gecit():
    p = Parca("gecit"); kum = []
    for yan, th in ((-1, 41), (1, 58)):
        P, F, N = kaya(th, (3.3, 3.95, 3.3), 3000, 6, 20, (.66, .97), 2.4); P[:, 1] += 1.75; P[:, 0] += yan * .10 * np.maximum(0, P[:, 1] - 1.5); a = (P[:, 1] > .1) & (P[:, 1] < 2.6); ic = -yan * P[a, 0]; P[:, 0] *= 3.2 / ic.max(); P[:, 0] += yan * 4.25; kum.append((P, F))
        p.ekle(P, F, "kaya", None, lambda Q, N: KAYATON(Q, N) * (1 - .28 * yum(.9, 0, Q[..., 1]))[..., None], yosunla(1, .30, .55, yan + 3), N=N)
    for x, z, r in [(-1.5, 2.6, .34), (1.35, 2.9, .28), (-1.9, -2.6, .40), (1.8, -2.4, .36), (-7.6, 1.2, 1.3), (7.9, .4, 1.4), (7.5, -2.3, .9), (-7.3, -2, .95), (-2.8, 3.3, .5), (3.2, 3.2, .6)]:
        P, F, N = kaya(int(100 + x * 7 + z * 3) % 200, np.array([1, .8, 1.1]) * r, 260, 4); P += [x, r * .25 if abs(x) < 5 else r * .4, z]; p.ekle(P, F, "kaya", None, KAYATON, yosunla(1, .3, .9), N=N)
    return p.bitir(4, 48, yer(14), golge=900, ice=.08)
def tas():
    p = Parca("tas"); P, F, N = kaya(77, (1.62, .80, 1.62), 1000, 5, 7, (.80, .98), 2.7); P[:, 1] -= .46; u = P[:, 1] > -.06; P[u, 1] = -.06 + (P[u, 1] + .06) * .20; u = P[:, 1] > 0; P[u, 1] *= .3; e = np.hypot(P[:, 0], P[:, 2]); k = e[P[:, 1] > -.3].max(); P[:, [0, 2]] *= 1.5 / k
    p.ekle(P, F, "kaya", None, lambda Q, N: np.array([1.05, 1.03, 1.0]) * (1 - .50 * yum(-.12, -.24, Q[..., 1]))[..., None], lambda Q, N: yum(.05, .45, fbm(Q * 1.0 + 3, 4, 90) + .5 * (np.hypot(Q[..., 0], Q[..., 2]) - .95)) * yum(-.30, -.12, Q[..., 1]) * .85, w=lambda Q, N: yum(-.10, -.22, Q[..., 1]) * .75, aci=70); return p.bitir(2, 32, golge=120, ice=.05)
def kayalar():
    o = []
    for i, (th, b, t) in enumerate([(12, (1.05, .85, .9), 460), (23, (.9, 1.25, .85), 480), (35, (1.3, .6, 1.0), 400)]): p = Parca("kaya%d" % (i + 1)); P, F, N = kaya(th, b, t, 5, 12); P[:, 1] += b[1] * .45; o.append(p.ekle(P, F, "kaya", None, KAYATON, yosunla(1, .3, .8, i), N=N).bitir(2, 32, yer(6), golge=90, ice=.05))
    p = Parca("cakil"); P, F, N = kaya(5, (1, .8, .9), 34, 2, 6); p.ekle(P, F, "kaya", None, (1.1, 1.08, 1.02), 0., aci=30); o.append(p.bitir(ao=False)); return o
def dallar():
    p = Parca("dal"); q = np.linspace(0, 1, 9); go = np.stack([-2.4 + q * 5, .16 + .16 * np.sin(q * 3.4), .35 * np.sin(q * 5)], 1); yo = yosunla(1, .25, 1.4); cubuk(p, go, .17 * (1.1 - q) + .02, kenar=8, yosun=yo, tile=1.2, pur=.2)
    for i, a, L in [(3, .9, 1.5), (4, -1.0, 1.3), (6, .8, 1.1), (6, -.6, .9), (2, -.8, .9)]:
        t = np.linspace(0, 1, 5); d = np.array([np.cos(a), .32, np.sin(a)]); b = go[i] + np.outer(t * L, d) + np.outer(t * t * .25, [0, -.6, .3]); cubuk(p, b, .075 * (1.1 - t) + .008, kenar=5, yosun=yo, tile=.9)
        for j in (2, 3): u = np.linspace(0, 1, 3); cubuk(p, b[j] + np.outer(u * .5, [np.cos(a + .8), .3, np.sin(a + .8)]), .03 * (1.1 - u), kenar=4, tile=.6)
    return p.bitir(1.2, 24, yer(5), golge=220, ice=.01)
# ---------------------------------------------------------------- yuva
def Hy(r, a):
    """yuva kesiti (r merkezden, a: +z'den açı). src/dekor.js'deki kopyayla aynı"""
    on = yum(.85, .35, np.abs(a)); k = 1.15 - .62 * on; return np.where(r < 4.15, .24 + (k - .24) * yum(2.5, 4.15, r), k * yum(5.7, 4.15, r))
def yuva():
    p = Parca("yuva"); rr = np.array([0, .7, 1.4, 2.0, 2.5, 2.9, 3.3, 3.7, 4.05, 4.4, 4.8, 5.3, 6.1]); nv = 48; Rr, T = np.meshgrid(rr, np.arange(nv) / nv * 2 * PI, indexing="ij"); Rr = Rr.ravel(); T = T.ravel(); a = (T + PI) % (2 * PI) - PI; P = np.stack([np.sin(T) * Rr * (1 + .07 * np.sin(T * 5 + 1) * (Rr > 5)), Hy(Rr, a) - .05 + .06 * gur(np.stack([np.sin(T) * Rr, Rr * 0, np.cos(T) * Rr], 1) * 1.6, 40) - .16 * (Rr > 5.6), np.cos(T) * Rr], 1)
    F = izgara(12, nv, sar=True)
    if np.cross(P[F[60, 1]] - P[F[60, 0]], P[F[60, 2]] - P[F[60, 0]])[1] < 0: F = F[:, ::-1]
    p.ekle(P, F, "dokuntu", lambda Q, N: Q[..., [0, 2]] / 1.7, tonla((.70, .62, .54), (1.12, 1.0, .86), .9, 5), lambda Q, N: np.clip(yum(.05, .5, fbm(Q * .7, 3, 66)) * (yum(4.4, 2.0, np.hypot(Q[..., 0], Q[..., 2])) + yum(4.6, 5.4, np.hypot(Q[..., 0], Q[..., 2]))) * .9, 0, 1), aci=80)
    for k in range(330):
        iri = k < 44; r = np.clip(R.normal(4.2, .45), 3.0, 5.2) if k < 285 else R.uniform(4.9, 6.6); t0 = R.uniform(0, 2 * PI); L = R.uniform(2.2, 3.8) if iri else R.uniform(1.1, 2.6); sap = R.normal() * (.22 if iri else .42); q = np.linspace(-.5, .5, 5); t = t0 + q * L / r; rq = r + q * L * sap; a = (t + PI) % (2 * PI) - PI; ka = R.uniform(.08, .125) if iri else R.uniform(.022, .055)
        y = Hy(np.clip(rq, 0, 5.7), a) + (R.uniform(-.03, .24) + .12 * np.cos(q * 5 + k)) * yum(3.4, 3.8, rq) * yum(5.6, 5., rq) + ka * .4 + R.uniform(-.2, .32) * q * (k % 4 == 0); on = np.abs(a).min() < .7; y -= .06 * on; c = R.uniform(.75, 1.2); ton = np.array([[1, .92, .80], [1.12, .94, .72], [.86, .82, .78], [1.25, 1.12, .92]][R.integers(4)]) * c
        cubuk(p, np.stack([np.sin(t) * rq, y, np.cos(t) * rq], 1), ka * np.array([1.1, 1, .95, .8, .5]), "kabuk" if k % 3 else "icodun", 6 if iri else 4, ton, yosunla(.8, .35, 1.2, k % 9) if iri else 0., .9)
    for k in range(150):
        r = R.uniform(.5, 3.9) if k < 80 else R.uniform(3.6, 6.3); t = R.uniform(0, 2 * PI); y = float(Hy(np.array(r), np.array((t + PI) % (2 * PI) - PI))); d = R.uniform(0, 2 * PI); u = [(.36, .46, .12), (.50, .58, .18), (.62, .44, .18), (.70, .55, .26), (.42, .28, .14)][R.integers(5)]; b = R.uniform(.45, 1.0); yaprak(p, np.array([np.sin(t) * r, y + R.uniform(.03, .08), np.cos(t) * r]), nrm(np.array([np.cos(d), R.uniform(-.02, .20), np.sin(d)])), b, b * R.uniform(.22, .36), b * .25, np.array(u) * .75, np.array(u) * 1.15)
    def yuv(ff, fs, nv, t): # yavrunun yumurta dokusu (tools/yavru) çevreye bir kez sarılır; dikiş yeri düzeltilir
        U = np.stack([np.tile(t / (2 * PI), len(fs)), fs.ravel()], 1)[ff]; b = np.ptp(U[..., 0], axis=1) > .5; U[b, :, 0] = np.where(U[b, :, 0] < .5, U[b, :, 0] + 1, U[b, :, 0]); return U
    def yumurta(o, b, ton, egik=(0, 0), kir=None, ters=False):
        nv, nu = 26, 18; v = np.linspace(0, 1, nu + 1); t = np.arange(nv) / nv * 2 * PI; fi = v * PI; G = []
        for kat, k in ((0, 1.), (1, .95)) if kir else ((0, 1.),):
            f = np.tile(fi[:, None], (1, nv))
            if kir is not None: ust = kir + .16 * np.where(np.arange(nv) % 2, 1, -1) * (.6 + .4 * np.sin(t * 3)) + .15 * np.sin(t * 2 + 1); f = ust + (PI - ust) * v[:, None]
            fs = f / PI; rad = np.sin(f) * (.36 + .045 * np.cos(f + .3) * -1) * k * b; y = np.cos(f) * .5 * k * b; G.append(np.stack([np.cos(t) * rad, y, np.sin(t) * rad], -1).reshape(-1, 3))
        ax, az = egik; Rx = np.array([[1, 0, 0], [0, np.cos(ax), -np.sin(ax)], [0, np.sin(ax), np.cos(ax)]]); Rz = np.array([[np.cos(az), -np.sin(az), 0], [np.sin(az), np.cos(az), 0], [0, 0, 1]]); f = izgara(nu, nv, sar=True)
        for i, g in enumerate(G):
            ff = f if np.cross(g[f[200, 1]] - g[f[200, 0]], g[f[200, 2]] - g[f[200, 0]]) @ g[f[200, 0]] > 0 else f[:, ::-1]; ff = ff[:, ::-1] if i else ff; Q = g @ Rz.T @ Rx.T + o; tt = np.array([.97, .89, .75]) if i else np.array(ton); yp = g[:, 1] / b
            p.ekle(Q, ff, "yumurta" if not i else "duz", yuv(ff, fs, nv, t), lambda a, b: (tt * (.86 + .16 * yum(-.5, .2, yp))[:, None])[ff], w=0., aci=80)
    yumurta(np.array([-1.35, .62, -.95]), 1.0, (1.0, 1.0, 1.0), (.25, .22)); yumurta(np.array([-.45, .60, -1.75]), .94, (1.03, .98, .93), (-.2, -.28))
    yumurta(np.array([1.45, .52, -1.35]), .98, (1.0, .99, .97), (.45, -.35), 1.45); yumurta(np.array([.75, .42, -2.05]), .8, (1.0, .99, .97), (1.5, .4), 1.9)
    return p.bitir(2.5, 40, yer(12), golge=4200, ice=.02)
def etek():
    """yuvanın çevresinde zemine karışan toprak-yaprak halkası (saydam kenarlı)"""
    p = Parca("etek"); rr = np.linspace(4.9, 8.6, 9); nv = 40; Rr, T = np.meshgrid(rr, np.arange(nv) / nv * 2 * PI, indexing="ij"); Rr = Rr.ravel(); T = T.ravel(); P = np.stack([np.sin(T) * Rr, Rr * 0, np.cos(T) * Rr], 1); n = fbm(P * .55, 3, 47); al = yum(8.3, 5.9, Rr + 1.9 * n); F = izgara(8, nv, sar=True)
    if np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]])[1] < 0: F = F[:, ::-1]
    p.ekle(P, F, "dokuntu", lambda Q, N: Q[..., [0, 2]] / 1.7, (.80, .70, .60), 0., lambda a, b: al[F]); return p.bitir(ao=False)
def iz():
    p = Parca("iz"); nx, nz = 54, 58; X, Z = np.meshgrid(np.linspace(-1.35, 1.35, nx + 1), np.linspace(-1.5, 1.45, nz + 1), indexing="ij"); X = X.ravel(); Z = Z.ravel()
    def kaps(a, b, ra, rb): a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / (d @ d), 0, 1); return np.hypot(X - a[0] - d[0] * t, Z - a[1] - d[1] * t) - (ra + (rb - ra) * t)
    ds = [kaps((0, .42), (0, .15), .24, .27), kaps((0, .1), (-.03, -.86), .21, .13), kaps((-.10, .16), (-.60, -.55), .19, .11), kaps((.10, .16), (.60, -.50), .19, .11), kaps((-.03, -.93), (-.03, -1.10), .055, .015), kaps((-.66, -.62), (-.75, -.75), .05, .015), kaps((.66, -.57), (.76, -.69), .05, .015)]
    d = ds[0]
    for e in ds[1:4]: h = np.clip(.5 + .5 * (d - e) / .10, 0, 1); d = e * h + d * (1 - h) - .10 * h * (1 - h)
    d = np.minimum(d, np.minimum.reduce(ds[4:])); n = fbm(np.stack([X * 2.2, X * 0, Z * 2.2], 1), 4, 44); al = yum(1.42, .92, np.hypot(X, Z * .95) + .28 * n); ic = yum(.02, -.09, d); ken = np.exp(-((d - .085) / .075) ** 2)
    y = (.030 + .135 * ken * (1 + .6 * n) + .028 * yum(.6, .1, d) + .022 * n) * (1 - ic) + ic * .022; y = y + .045; y = y * yum(.0, .5, al) - .03 * (1 - yum(0, .3, al)); su = yum(-.03, -.085, d); P = np.stack([X, y, Z], 1); F = izgara(nx, nz)
    if np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]])[1] < 0: F = F[:, ::-1]
    vk = np.concatenate([al[:, None], su[:, None], ken[:, None], ic[:, None]], 1); Pa, Fa, _ = azalt(P, F, 1500); j = np.array([np.argmin((X - q[0]) ** 2 + (Z - q[2]) ** 2) for q in Pa]); vk = vk[j]
    C = karis(np.array([.46, .34, .24]), np.array([.62, .47, .33]), np.clip(vk[:, 2], 0, 1)); C = karis(C, np.array([.20, .17, .14]), vk[:, 3]); C = karis(C, np.array([.10, .12, .12]), vk[:, 1])
    p.ekle(Pa, Fa, "kaya", None, lambda a, b: C[Fa], 0., lambda a, b: vk[Fa][..., 0], lambda a, b: .35 + .65 * vk[Fa][..., 1], aci=80); return p.bitir(.5, 24)
# ---------------------------------------------------------------- uzaktaki canlılar
def sauropod():
    p = Parca("sauropod"); Z = {"n": [((0, 4.95, 2.1), 1.5), ((0, 6.5, 3.5), .98), ((0, 8.2, 4.7), .70), ((0, 9.9, 5.7), .54), ((0, 11.25, 6.6), .45), ((0, 11.75, 7.3), .50), ((0, 11.62, 7.95), .38), ((0, 11.45, 8.45), .27)], "g": [((0, 4.5, -2.4), 1.50), ((0, 4.35, -.2), 1.92), ((0, 4.95, 2.1), 1.5)], "k": [((0, 4.5, -2.4), 1.5), ((0, 4.3, -4.0), 1.0), ((0, 3.7, -6.0), .62), ((0, 3.2, -8.2), .36), ((0, 3.1, -10.6), .18), ((0, 3.5, -12.8), .07)]}
    for i, x in ((0, 1), (1, -1)): Z["l%d" % i] = [((.95 * x, 4.3, 2.0), .95), ((1.1 * x, 2.5, 2.15), .58), ((1.1 * x, 1.0, 1.9), .42), ((1.1 * x, .3, 2.0), .50)]; Z["l%d" % (i + 2)] = [((.95 * x, 4.1, -2.4), 1.12), ((1.05 * x, 2.3, -2.0), .66), ((1.05 * x, 1.0, -2.45), .43), ((1.05 * x, .3, -2.3), .53)]
    P0, F0 = ikosfer(2); PP = []; FF = []; c = 0; kh = {}
    for ad, l in Z.items():
        q = np.array([a[0] for a in l]); r = np.array([a[1] for a in l]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); t = np.arange(0, L[-1] + .01, .16); m = [np.interp(t, L, q[:, i]) for i in range(3)] + [np.interp(t, L, r)]
        for _ in range(3): m = [np.convolve(np.pad(a, 3, "edge"), np.ones(7) / 7, "valid") for a in m]
        kh[ad] = np.stack(m + [t / L[-1]], 1)
        for x, y, z, rr, _ in kh[ad]: PP.append(P0 * [rr * (.88 if ad in "ngk" else 1), rr, rr] + [x, y, z]); FF.append(F0 + c); c += len(P0)
    P, F, _ = azalt(np.concatenate(PP), np.concatenate(FF), 4600, None, .11, 6); en = np.full(len(P), 1e9); ad_ = np.zeros(len(P), int); w = np.zeros(len(P)); adl = list(kh)
    for i, a in enumerate(adl):
        for x, y, z, rr, t in kh[a]: d = np.linalg.norm(P - [x, y, z], axis=1) - rr; k = d < en; en[k] = d[k]; ad_[k] = i; w[k] = t
    ny = nrm(P)[:, 1]; bo = np.where(ad_ == 0, w, 0.); ku = np.where(ad_ == 2, w, 0.); bac = np.where(ad_ > 2, (ad_ - 2) * .2, 0.); bw = np.where(ad_ > 2, yum(4.2, 2.6, P[:, 1]), 0.)
    P[:, 1] = np.maximum(P[:, 1], 0); VN = np.zeros_like(P); K = kose_normal(P, F, 180); np.add.at(VN, F.reshape(-1), K.reshape(-1, 3)); VN = nrm(VN); lek = fbm(P * [1.1, 1.1, .8], 3, 80); ser = yum(.1, .4, fbm(P * [.6, .4, 1.5], 3, 81)); C = karis(np.array([.66, .60, .46]), np.array([.36, .42, .38]), yum(-.5, .45, VN[:, 1] + .25 * lek)); C = karis(C, np.array([.24, .30, .30]), ser * yum(-.1, .5, VN[:, 1]) * .8); C *= .82 * (1 + .26 * gur(P * 3.2, 82))[:, None]
    p.ekle(P, F, "duz", lambda a, b: np.stack([bo, ku], 1)[F], lambda a, b: C[F], lambda a, b: bac[F], lambda a, b: bw[F], w=.15, aci=100); Q, G = ikosfer(1)
    for x in (-1, 1): p.ekle(Q * .11 + [x * .36, 11.92, 7.45], G, "duz", (.80, 1), (.06, .05, .04), w=.9)
    return p.bitir(4, 32, yer(16))
def ptero():
    p = Parca("ptero"); K = [((0, 0, .1), (0, .02, .95), .13, .10), ((0, .02, .95), (0, .16, 1.35), .09, .11), ((0, .14, 1.3), (0, .02, 2.2), .11, .015), ((0, .2, 1.3), (0, .55, .62), .07, .01), ((0, 0, .1), (0, -.02, -.55), .13, .04)]
    for a, b, r1, r2 in K: q = np.linspace(0, 1, 3)[:, None]; cubuk(p, np.array(a) * (1 - q) + np.array(b) * q, r1 + (r2 - r1) * q[:, 0], "duz", 5, (.60, .44, .30))
    for s in (-1, 1):
        on = np.array([[.08, .02, .62], [.8, .10, .85], [1.5, .06, .62], [2.5, .02, .05], [3.3, 0, -.62]]) * [s, 1, 1]; ar = np.array([[.08, 0, -.45], [.75, .04, -.25], [1.5, .02, -.18], [2.5, 0, -.28], [3.32, 0, -.66]]) * [s, 1, 1]; P = np.concatenate([on, ar]); F = np.concatenate([[[i, i + 1, i + 6], [i, i + 6, i + 5]] for i in range(4)]); F = F if s > 0 else F[:, ::-1]; F = np.concatenate([F, F[:, ::-1]]); C = np.concatenate([np.tile([[.52, .36, .24]], (5, 1)), np.tile([[.86, .62, .42]], (5, 1))]); p.ekle(P, F, "duz", lambda a, b: np.stack([np.abs(P[:, 0]) / 3.3, P[:, 0] * 0], 1)[F], lambda a, b: C[F], aci=60)
        cubuk(p, on, np.array([.07, .06, .05, .03, .012]), "duz", 4, (.50, .34, .22))
    p.K = [np.where(np.arange(15) == 6, np.minimum(1, np.abs(k[:, [0]]) / 3.3), k) for k in p.K]; return p.bitir(ao=False)
if __name__ == "__main__":
    L = [ic_kutuk(), kutuk(), gecit(), tas(), *kayalar(), dallar(), yuva(), etek(), iz(), sauropod(), ptero()]
    print("TOPLAM ucgen", sum(len(p.F) for p in L), "kose", sum(len(p.T) for p in L)); g = A + r"\dekor.glb"; glb_yaz(g, L, [A + r"\renk.webp", A + r"\norm.webp", A + r"\yumurta.webp"]); ortak.js_yaz(g, "dekor")
