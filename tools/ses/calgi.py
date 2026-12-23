"""VSCO2 Community Edition (CC0) gerçek orkestra örneklerinden çalgılar."""
import re, functools
from ortak import *
V = os.path.join(HAM, 'vsco'); NOTA = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', s); return NOTA[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
def perde(x):
    """temel frekans (öz ilinti)"""
    e = np.argmax(np.abs(x) > .3 * np.abs(x).max()); x = x[e + n_(.05):][:n_(.35)]; x = x * np.hanning(len(x)); F = np.fft.rfft(x, 1 << 17); r = np.fft.irfft(np.abs(F) ** 2)[:n_(.045)]; lo = max(int(SR / 2200), int(np.argmax(r < 0))); i = lo + np.argmax(r[lo:] * (1 - np.arange(len(r) - lo) / len(r) * .25)); return 69 + 12 * np.log2(SR / i / 440)
class Calgi:
    def __init__(s, klasor, desen, kaz=1.0, pan=0.0, oda=.25, sus=False, on=0.0, esle=None, birak=.12, eq=None):
        s.kaz, s.pan, s.oda, s.sus, s.on, s.birak, s.eq = kaz, pan, oda, sus, on, birak, eq; s.L = {}; s.rr = {}; s.r = np.random.default_rng(abs(hash(klasor)) % 9999 if 0 else sum(map(ord, klasor)))
        for f in sorted(os.listdir(os.path.join(V, klasor))):
            m = re.search(desen, f)
            if m: g = m.groupdict(); s.L.setdefault(midi(g['n']), {}).setdefault(g.get('v') or '1', []).append(os.path.join(V, klasor, f))
        ks = sorted(s.L); orta = ks[len(ks) // 3:len(ks) // 3 * 2 + 1] or ks; farklar = []
        for k in orta[:5]: v = sorted(s.L[k]); d = perde(oku(s.L[k][v[-1]][0])) - k; farklar.append(d)
        s.kay = esle if esle is not None else int(round(np.median(farklar) / 12) * 12); s.fark = farklar
    @functools.lru_cache(None)
    def ornek(s, yol, kay):
        x = oku(yol, kanal=2); e = np.abs(x).max(0); i = np.argmax(e > (.02 if not s.sus else .06) * e.max()); x = x[:, max(0, i - 60):]; x = x / rms(x[:, :n_(1.0 if s.sus else .25)]) * .1
        if s.eq: x = np.array([s.eq(c) for c in x])
        return x if abs(kay) < 1e-3 else np.array([hiz(c, 2 ** (kay / 12)) for c in x])
    def nota(s, m, sure, g):
        k = min(s.L, key=lambda k: (abs(k + s.kay - m), k)); v = sorted(s.L[k]); L = s.L[k][v[min(len(v) - 1, int(g * len(v)))]]; i = s.rr[k] = (s.rr.get(k, -1) + 1) % len(L); x = s.ornek(L[i], m - k - s.kay)
        if s.sus: n = min(x.shape[1], n_(sure + s.birak)); x = kenar(x[:, :n], .03, min(s.birak, n / SR / 2))
        else: n = min(x.shape[1], n_(max(sure, .1) + max(s.birak, .1)) if s.birak < 5 else x.shape[1]); x = kenar(x[:, :n], .0008, min(max(s.birak, .1), n / SR * .7) if s.birak < 5 else .05)
        return x * (.25 + .75 * g) ** 1.3
class Vurmali:
    def __init__(s, L, kaz=1.0, pan=0.0, oda=.2, hizi=1.0, sure=2.0, eq=None):
        s.kaz, s.pan, s.oda, s.on = kaz, pan, oda, 0.0; s.i = 0; s.X = []; s.r = np.random.default_rng(len(L[0]))
        for y in L:
            x = oku(os.path.join(V, y), kanal=2); e = np.abs(x).max(0); x = x[:, max(0, np.argmax(e > .02 * e.max()) - 40):][:, :n_(sure)]; x = np.array([hiz(c, hizi) for c in x]) if hizi != 1 else x; x = np.array([eq(c) for c in x]) if eq else x; s.X.append(kenar(tepe(x, .5), .0005, min(.3, x.shape[1] / SR / 3)))
    def nota(s, m, sure, g): s.i = (s.i + 1 + int(s.r.integers(0, max(1, len(s.X) - 1)))) % len(s.X); return s.X[s.i] * g ** 1.4
def salon(sure=1.9, tohum=3, tiz=4200):
    g = np.random.default_rng(tohum); n = n_(sure); t = np.arange(n) / SR; out = []
    for k in range(2):
        y = g.standard_normal(n) * np.exp(-6.9 * t / sure) * np.clip((t - .018) / .03, 0, 1); y = .6 * lp(y, tiz, 2) + .4 * lp(y * np.exp(-2 * t), 8000, 2)
        for j in range(12): i = n_(.008 + .06 * g.random()); y[i] += g.choice([-1, 1]) * 2.2 * (1 - j / 16)
        out.append(hp(y, 160, 2))
    ir = np.array(out); return ir / np.sqrt((ir ** 2).sum(-1).mean())
class Parca:
    """bpm'li, dikişsiz dönen çok katmanlı parça. Kuyruklar başa sarılır."""
    def __init__(s, bpm, olcu, vurus=4, tohum=1): s.b = 60 / bpm; s.n = olcu * vurus; s.vur = vurus; s.sure = s.n * s.b; s.N = n_(s.sure); s.kat = {}; s.r = np.random.default_rng(tohum)
    def cal(s, kat, c, notalar, g=.7, kay=0, oynak=.007):
        """notalar: [(vuruş, süre, nota ya da midi, [g])]"""
        K = s.kat.setdefault(kat, [np.zeros((2, s.N + n_(6))), np.zeros((2, s.N + n_(6)))])
        for q in notalar:
            t, d, m = q[:3]; v = np.clip((q[3] if len(q) > 3 else 1) * g * (1 + .10 * s.r.standard_normal()), .05, 1); m = midi(m) if isinstance(m, str) else m; x = c.nota(m + kay, d * s.b, v) * c.kaz; t = max(0, t * s.b - c.on + oynak * s.r.standard_normal())
            a = (c.pan + 1) * np.pi / 4; x = x * np.array([[np.cos(a)], [np.sin(a)]]) * 1.414; koy(K[0], x, t); koy(K[1], x, t, c.oda)
    def bitir(s, hedef, ir=None):
        """bütün katmanlar aynı kazançla: tam çalarken 'hedef' LUFS"""
        ir = salon() if ir is None else ir; Y = {}
        for k, (kuru, oda) in s.kat.items():
            y = kuru + np.array([sg.fftconvolve(oda[i], ir[i])[:oda.shape[1]] for i in range(2)]); z = y[:, :s.N].copy(); q = y[:, s.N:]
            for i in range(0, q.shape[1], s.N): w = q[:, i:i + s.N]; z[:, :w.shape[1]] += w
            z = np.array([hp(np.tile(c, 3), 38, 2)[s.N:2 * s.N] for c in z]); Y[k] = z
        T = sum(Y.values()); g = db(hedef - lufs(T)); return {k: sinirla(np.tile(v * g, 3), -2, .003, .12)[:, s.N:2 * s.N] for k, v in Y.items()}
