"""Saç: kafayı saran alt kat + yönlü iri tutamlar (saydamlık yok)."""
from temel import *
import bas
K = A(0, 1.034, -.010); D = np.pi / 180
def yon(az, el): az, el = np.asarray(az) * D, np.asarray(el) * D; return np.stack([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)], -1)
def deri(u, dol=True):
    lo = np.full(len(u), .02); hi = np.full(len(u), .17)
    def f(p):
        d = bas.bas_sdf(p)
        return d
    for _ in range(26): m = (lo + hi) / 2; ic = f(K + u * m[:, None]) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return lo
def alt_sinir(az):
    """Saç çizgisi (derece yükseklik), az: 0 ön, ±90 yan, 180 arka."""
    return np.interp(np.abs(az), [0, 25, 45, 60, 75, 90, 105, 125, 150, 180], [26, 25, 18, 4, -14, -18, -28, -50, -58, -60])
def kep(n=26, m=7):
    """Alt kat: tepeden saç çizgisine inen kabuk."""
    v = [K + yon(0, 90) * (deri(yon([0.], [90.]))[0] + (.0135 + .0335))]; uv = [(.5, 1)]; f = []; kal = [1.]
    for i in range(1, m + 1):
        s = i / m; az = np.arange(n) * 360 / n - 180; el = 90 + (alt_sinir(az) - 90) * s; u = yon(az, el); h = .0135 * (1 - ss(.80, 1, s)) + .0015 + .033 * ss(.80, .15, s); p = K + u * (deri(u) + h)[:, None]; v += list(p); uv += [((j * 3 / n) % 1, 1 - s) for j in range(n)]; kal += [1 - .25 * s] * n
    for j in range(n): f.append([0, 1 + j, 1 + (j + 1) % n])
    for i in range(m - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; f += [[a, a + n, b + n], [a, b + n, b]]
    v_ = np.array(v); f = np.array(f); m = np.cross(v_[f[:, 1]] - v_[f[:, 0]], v_[f[:, 2]] - v_[f[:, 0]]); f = f[:, ::-1] if (m * (v_[f].mean(1) - K)).sum() < 0 else f      # dışa baksın
    F = np.zeros((len(f), 3, 2))
    for k, t in enumerate(f):
        q = np.array([uv[i] for i in t]);
        if q[:, 0].max() - q[:, 0].min() > .5: q[:, 0] = np.where(q[:, 0] < .5, q[:, 0] + 1, q[:, 0])
        if 0 in t: k0 = list(t).index(0); q[k0, 0] = np.delete(q[:, 0], k0).mean()
        F[k] = q
    F[..., 0] = np.clip(F[..., 0] / 1.09, 0, 1); return np.array(v), f, F
def tutam(kok, uc, h0, h1, h2, gen, rng, kiv=0., kalk=0., seg=5, sivri=1., kabar=.15):
    """kok/uc: (az, el). h0,h1,h2: kökte, ortada, uçta deriden yükseklik. kiv: yana S kıvrımı (derece). kalk: ucun dışa kalkması. Kesit üçgen, uç tek nokta."""
    a, b = yon(*kok), yon(*uc); ac = np.arccos(np.clip(a @ b, -1, 1)); s = np.linspace(0, 1, seg + 1) ** .92
    u = (np.sin((1 - s) * ac)[:, None] * a + np.sin(s * ac)[:, None] * b) / np.sin(ac); yan0 = birim(np.cross(u, np.gradient(u, axis=0))); u = birim(u + yan0 * (kiv * D * np.sin(s * np.pi * 1.5) * s)[:, None])
    h = h0 * (1 - s) ** 2 + 2 * h1 * s * (1 - s) * 1.25 + h2 * s ** 2 + kalk * s ** 3; p = K + u * (deri(u) + h)[:, None]
    t = birim(np.gradient(p, axis=0)); n = birim(u - t * (u * t).sum(-1, keepdims=True)); y = np.cross(t, n); w = gen * np.minimum(1, .14 + 2.8 * s) * (1 - s ** (2.4 / sivri)) ** .85; V, U, C = [], [], []; var = rng.integers(0, 3)
    for i in range(seg):
        for c, d in ((1, -.10), (0, kabar), (-1, -.10)): V.append(p[i] + y[i] * c * w[i] * .5 + n[i] * d * w[i]); U.append(((var + .06 + .88 * (c * .5 + .5)) / 3, 1 - s[i])); C.append((s[i], 1 if d > 0 else -.2))
    V.append(p[-1]); U.append(((var + .5) / 3, 0)); C.append((1, .5)); F = []
    for i in range(seg - 1):
        for j in range(3): a_, b_ = i * 3 + j, i * 3 + (j + 1) % 3; F += [[a_, b_ + 3, b_], [a_, a_ + 3, b_ + 3]]
    i = (seg - 1) * 3; F += [[i + j, len(V) - 1, i + (j + 1) % 3] for j in range(3)]; V = np.array(V); F = np.array(F); nn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (nn[:2] * n[0]).sum() < 0: F = F[:, ::-1]
    return V, F, np.array(U), np.array(C)
def tutamlar():
    rng = np.random.default_rng(8); L = []; r = lambda a: rng.uniform(-a, a)
    def ek(kok, uc, h0, h1, h2, gen, kat=0, **k): v, f, u, c = tutam(kok, uc, h0, h1, h2, gen, rng, **k); L.append((v, f, u, c, kat, rng.uniform(-1, 1)))
    cizgi_ = lambda a: np.interp(abs(a), [0, 40, 56, 64, 72, 84, 98, 112, 130, 150, 180], [-3, -5, -18, -34, -34, -26, -30, -43, -57, -64, -66])
    # 1) kenar sırası: şakak, kulak üstü, ense (iki kat)
    for kat, n, el0, fark, h in ((0, 28, 22, 0, .026), (0, 26, 36, 9, .034)):
        for i in range(n):
            az = 58 + (360 - 116) * (i + .5 + (.25 if fark else 0)) / n; az = az if az <= 180 else az - 360; a = abs(az); ek((az * .98, el0 + r(5)), (az + r(5), cizgi_(az) + fark * rng.uniform(.4, 1.6) + r(4)), .013, h + r(.003), .008, seg=6, gen=.038 * rng.uniform(.75, 1.2), kat=kat, kiv=r(6), kalk=rng.uniform(-.002, .007) if a < 125 else rng.uniform(-.001, .003) + .009 * (rng.random() > .72), sivri=rng.uniform(.8, 1.3))
    # 2) kâkül: çok sayıda ince tutam, uçları düzensiz
    for i in range(21): az = -58 + 116 * (i + .5) / 21 + r(1.5); ek((az * .62 + 6, 54 + r(4)), (az + r(4), cizgi_(az) + rng.choice([7, 4, 1, -3]) + r(2)), .016, .029 + r(.002), .0050, rng.uniform(.016, .030), 1, kiv=r(6), sivri=rng.uniform(1.2, 2.2), kabar=.13)
    for az, u in ((-44, -5), (-28, -6), (-20, -3), (-9, -8), (3, -4), (12, -9), (24, -5), (35, -8), (47, -9)): ek((az * .62 + 6, 50 + r(4)), (az + r(3), u + r(2)), .016, .028, .0040, rng.uniform(.008, .013), 1, kiv=r(9), sivri=1.8)
    for i in range(14): az = -56 + 112 * (i + .5) / 14 + r(3); ek((az * .55 + 6, 62 + r(4)), (az + r(6), 14 + r(6)), .020, .040 + r(.003), .012, rng.uniform(.026, .036), 2, kiv=r(7), sivri=rng.uniform(.9, 1.4), kabar=.14)
    # 3) orta katlar
    for n, e0, e1, h1, h2, g in ((26, 50, None, .041, .015, .044), (24, 66, 24, .054, .020, .046)):
        for i in range(n):
            az = -180 + 360 * (i + .5) / n + r(4); a = abs(az)
            if e1 is None and a < 50: continue
            u = np.interp(a, [50, 90, 130, 180], [6, -2, -22, -34]) if e1 is None else np.interp(a, [0, 60, 120, 180], [30, 24, 12, 4]); ek((az * .96 + 8, e0 + r(5)), (az + r(8), u + r(8)), .020, h1 + r(.004), h2, g * rng.uniform(.75, 1.15), 2, seg=6, kiv=5 + r(7), kalk=rng.uniform(-.002, .010), sivri=rng.uniform(.8, 1.3))
    # 4) tepe: dağınık, kabarık
    for i in range(22): az = -180 + 360 * (i + .5) / 22 + r(9); ek((az + 25 + r(20), 80 + r(5)), (az + r(12), 46 + r(9)), .034, .062 + r(.008), .030 + r(.004), .040 * rng.uniform(.7, 1.15), 3, kiv=9 + r(12), kalk=rng.uniform(.0, .013), sivri=rng.uniform(.8, 1.3))
    for i in range(17): az = r(180); ek((az, 66 + r(9)), (az + 150 + r(50), 62 + r(9)), .036, .063 + r(.009), .048 + r(.008), .032 * rng.uniform(.65, 1.2), 3, kiv=r(24), kalk=rng.uniform(.008, .028), sivri=rng.uniform(.9, 1.4))
    for i in range(15): az = -180 + 24 * i + r(8); ek((az + 160, 82 + r(5)), (az, 60 + r(6)), .046, .058 + r(.004), .040 + r(.004), .046 * rng.uniform(.8, 1.1), 3, kiv=r(12), kalk=rng.uniform(.0, .012), sivri=1.)      # tepe örtüsü
    for i, az in enumerate((-72, -84, -96)): ek((az * .62, 44 + r(8)), (az, 16 + r(8)), .022, .042, .032, .022, 3, kiv=-12 + r(8), kalk=rng.uniform(.010, .018), sivri=1.2)      # şakakta dışa dönen uçlar
    for i in range(8): az = r(180); ek((az, 70 + r(8)), (az + r(60), 40 + r(14)), .036, .062, .052, .008, 3, kiv=r(20), kalk=.012, sivri=1.4)      # uçuşan teller
    return L
def kur():
    """→ v, f, uv(F,3,2; tutam dokusu 0-1), renk çarpanı (N,3), sac ağırlığı."""
    v, f, uv = kep(); V, F, U = [v], [f], [uv]; C = [np.repeat((1. + 0 * v[:, :1]), 3, 1)]; W = [ss(1.09, 1.16, v[:, 1]) * .35]; n = len(v)
    for v, f, u, c, kat, ra in tutamlar():
        s, d = c[:, 0], c[:, 1]; ik = A(1.0, .955, .90) if ra > 0 else A(.97, 1.0, 1.02)
        g = (.68 + .32 * ss(0, .45, s) + .10 * s) * (.80 + .20 * ss(-.3, .9, d)) * (.84, .96, .98, 1.04)[kat] * (1 + .09 * ra); C.append(g[:, None] * ik); V.append(v); F.append(f + n); U.append(u[f]); n += len(v)
        W.append(np.clip(ss(1.07, 1.17, v[:, 1]) * .35 + (.35 if kat == 3 else .16) * s ** 1.5, 0, .7))
    return np.concatenate(V), np.concatenate(F), np.concatenate(U), np.concatenate(C), np.concatenate(W)
