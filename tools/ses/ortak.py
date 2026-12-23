"""Ortak ses araçları (numpy/scipy). Ham kayıtlar Dropbox dışında: ~/dino-atolye/ses/indir (kaynaklar KAYNAKLAR.md'de)."""
import os, subprocess
import numpy as np
from scipy import signal as sg
SR = 44100
KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ATOLYE = os.path.join(os.path.expanduser('~'), 'dino-atolye', 'ses')
HAM = os.path.join(ATOLYE, 'indir'); WAV = os.path.join(ATOLYE, 'wav'); TAYF = os.path.join(ATOLYE, 'tayf')
for _d in (WAV, TAYF): os.makedirs(_d, exist_ok=True)

def oku(yol, t0=0, sure=None, kanal=1, sr=SR):
    if not os.path.isabs(yol): yol = os.path.join(HAM, yol)
    k = ['ffmpeg', '-v', 'error'] + (['-ss', str(t0)] if t0 else []) + (['-t', str(sure)] if sure else []) + ['-i', yol, '-ac', str(kanal), '-ar', str(sr), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(k, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    if not len(x): raise RuntimeError('boş: ' + yol)
    return x.reshape(-1, kanal).T if kanal > 1 else x
def yaz(ad, x):
    import soundfile as sf
    x = np.asarray(x); yol = os.path.join(WAV, ad + '.wav'); sf.write(yol, (x.T if x.ndim > 1 else x).astype(np.float32), SR, subtype='PCM_24'); return yol
def n_(sn): return int(round(sn * SR))
def db(v): return 10 ** (v / 20)
def tepe(x, h=0.9): return x * (h / (np.max(np.abs(x)) + 1e-12))
def rms(x): return np.sqrt(np.mean(np.asarray(x) ** 2) + 1e-20)

def hiz(x, r):
    """r<1: kalın ve uzun. r dizi olabilir (zamanla değişen hız)."""
    if np.isscalar(r):
        m = int(len(x) / r); poz = np.arange(m) * r
    else:
        r = np.asarray(r); poz = np.cumsum(r) - r[0]; poz = poz[poz < len(x) - 1]
    if np.max(r) > 1.02: x = lp(x, min(0.47 * SR / np.max(r), 0.49 * SR), 6)
    from scipy.ndimage import map_coordinates
    return map_coordinates(x, [poz], order=3, mode='constant')
def uzat(x, k, N=2048):
    """Süreyi k katına çıkar, perde aynı (faz kodlayıcı)."""
    H = N // 4; w = np.hanning(N + 1)[:-1]; x = np.concatenate([np.zeros(N), x, np.zeros(N * 2)])
    F = np.array([np.fft.rfft(w * x[i:i + N]) for i in range(0, len(x) - N, H)]); om = 2 * np.pi * H * np.arange(N // 2 + 1) / N
    t = np.arange(0, len(F) - 1.001, 1 / k); fz = np.angle(F[0]); y = np.zeros(int(len(t) * H + N)); nn = np.zeros_like(y)
    for j, p in enumerate(t):
        i = int(p); a = p - i; mag = (1 - a) * abs(F[i]) + a * abs(F[i + 1]); y[j * H:j * H + N] += w * np.fft.irfft(mag * np.exp(1j * fz)); nn[j * H:j * H + N] += w * w
        d = np.angle(F[i + 1]) - np.angle(F[i]) - om; fz = fz + om + (d + np.pi) % (2 * np.pi) - np.pi
    y /= np.maximum(nn, 0.3); return y[int(N * k):len(y) - N]
def _s(o, f, t): return sg.butter(o, np.clip(np.atleast_1d(f) / (SR / 2), 1e-5, 0.999) if t in ('bandpass', 'bandstop') else np.clip(f / (SR / 2), 1e-5, 0.999), t, output='sos')
def lp(x, f, o=4): return sg.sosfiltfilt(_s(max(1, o // 2), f, 'lowpass'), x)
def hp(x, f, o=4): return sg.sosfiltfilt(_s(max(1, o // 2), f, 'highpass'), x)
def bp(x, a, b, o=4): return sg.sosfiltfilt(_s(max(1, o // 2), [a, b], 'bandpass'), x)
def peq(x, f, g, q=1.0, tur='can'):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q)
    if tur == 'can': b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    else:
        k = 2 * np.sqrt(A) * al; i = 1 if tur == 'tiz' else -1   # raf süzgeci
        b = [A * ((A + 1) + i * (A - 1) * c + k), -2 * i * A * ((A - 1) + i * (A + 1) * c), A * ((A + 1) + i * (A - 1) * c - k)]
        a = [(A + 1) - i * (A - 1) * c + k, 2 * i * ((A - 1) - i * (A + 1) * c), (A + 1) - i * (A - 1) * c - k]
    return sg.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)
def doy(x, k=2.0):
    y = sg.resample_poly(x, 2, 1); y = np.tanh(y * k) / np.tanh(k); return sg.resample_poly(y, 1, 2)[:len(x)]
def zarf(noktalar, n, us=1.0):
    """[(sn, değer)...] yumuşak geçişli zarf"""
    from scipy.interpolate import PchipInterpolator
    t, v = zip(*noktalar); T = np.arange(n) / SR; return np.clip(PchipInterpolator(t, v)(np.clip(T, t[0], t[-1])), 0, None) ** us
def izle(x, a=0.004, b=0.06):
    """genlik izleyici"""
    v = np.abs(x); y = np.empty_like(v); ka, kb = np.exp(-1 / (a * SR)), np.exp(-1 / (b * SR)); s = 0.0
    for i, q in enumerate(v): k = ka if q > s else kb; s = q + (s - q) * k; y[i] = s
    return y
def kenar(x, a=0.004, b=0.02):
    x = np.array(x, float); u = x.shape[-1]; i, j = min(n_(a), u // 2), min(n_(b), u // 2); e = np.ones(u); e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2; e[len(e) - j:] = np.cos(np.linspace(0, np.pi / 2, j)) ** 2; return x * e
def koy(y, x, t, g=1.0):
    i = n_(t); m = min(x.shape[-1], y.shape[-1] - i)
    if m > 0: y[..., i:i + m] += g * x[..., :m]
    return y
def gurultu(n, tohum=1, egim=0.0):
    r = np.random.default_rng(tohum).standard_normal(n)
    if egim:
        F = np.fft.rfft(r); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 20); r = np.fft.irfft(F * (f / 1000) ** (egim / 6.02), n)
    return r / rms(r)
def yavas(n, hz, tohum=1):
    """yavaş rastgele salınım (-1..1 civarı)"""
    m = max(4, int(n / SR * hz) + 4); r = np.random.default_rng(tohum).standard_normal(m); return np.interp(np.arange(n), np.linspace(0, n, m), r) if hz > 40 else sg.resample(r, m * 64).repeat(1)[(np.arange(n) * (m * 64 - 1) // n)]
def ir_orman(sure=2.2, tohum=5, tiz=2600, erken=0.35, seyrek=60, kanal=1):
    """Orman/vadi yankısı: gövdelerden seyrek erken yansımalar + yumuşak kuyruk"""
    out = []
    for k in range(kanal):
        g = np.random.default_rng(tohum + k * 77); n = n_(sure); t = np.arange(n) / SR; y = np.zeros(n)
        kuy = g.standard_normal(n) * np.exp(-6.9 * t / sure) * np.clip(t / 0.05, 0, 1)
        y += lp(kuy, tiz, 2) * 0.05
        for _ in range(int(seyrek)): 
            d = 0.012 + 0.45 * sure * g.random() ** 1.6; i = n_(d)
            if i < n: y[i] += erken * g.choice([-1, 1]) * np.exp(-5.5 * d / sure) * g.uniform(.4, 1)
        out.append(lp(y, tiz * 1.6, 2))
    ir = np.array(out); ir /= np.sqrt((ir ** 2).sum(-1).mean()); return ir if kanal > 1 else ir[0]
def yanki(x, ir, oran=0.25, on=0.0):
    x = np.asarray(x); 
    if ir.ndim > 1 or x.ndim > 1:
        X = np.atleast_2d(x); I = np.atleast_2d(ir); K = max(len(X), len(I)); return np.array([yanki(X[min(k, len(X) - 1)], I[min(k, len(I) - 1)], oran, on) for k in range(K)])
    w = sg.fftconvolve(x, ir); y = np.zeros(len(w) + n_(on)); y[n_(on):] = w * oran; y[:len(x)] += x; return y
def sinirla(x, tavan=-1.0, on=0.004, bir=0.09):
    """ileri bakışlı sınırlayıcı; kırpma yok"""
    T = db(tavan); v = np.max(np.abs(np.atleast_2d(x)), 0); from scipy.ndimage import maximum_filter1d, uniform_filter1d
    k = n_(on); g = np.minimum(1, T / np.maximum(maximum_filter1d(v, 2 * k + 1), 1e-9)); s = 1.0; kb = np.exp(-1 / (bir * SR)); y = np.empty_like(g)
    for i, q in enumerate(g): s = q if q < s else q + (s - q) * kb; y[i] = s
    return x * np.minimum(uniform_filter1d(y, k), 1)
def sikistir(x, esik=-18, oran=3, a=0.01, b=0.12, kazanc=0):
    v = izle(np.max(np.abs(np.atleast_2d(x)), 0), a, b); d = 20 * np.log10(v + 1e-9); return x * db(-np.maximum(0, d - esik) * (1 - 1 / oran) + kazanc)
def lufs(x, kisa=False):
    """BS.1770 (K-ağırlık, 400 ms bloklar, kapılı); kisa=True: en yüksek anlık değer"""
    X = np.atleast_2d(x); a = np.array([peq(hp_k(c), 1681.97, 4.0, 0.7071, 'tiz') for c in X]); b, h = n_(.4), n_(.1)
    if a.shape[1] < b: a = np.pad(a, ((0, 0), (0, b - a.shape[1])))
    P = np.array([(a[:, i:i + b] ** 2).mean(1).sum() for i in range(0, a.shape[1] - b + 1, h)]); L = -0.691 + 10 * np.log10(P + 1e-12)
    if kisa: return L.max()
    P1 = P[L > -70]
    if not len(P1): return -99.0
    e = -0.691 + 10 * np.log10(P1.mean()) - 10; P2 = P1[-0.691 + 10 * np.log10(P1) > e]; return -0.691 + 10 * np.log10(P2.mean())
def hp_k(x): return sg.sosfilt(sg.butter(2, 38.1 / (SR / 2), 'high', output='sos'), x)
def duzey(x, hedef, tavan=-1.0, kisa=True):
    """en yüksek anlık sese göre düzeyle, sonra sınırla"""
    for _ in range(3): x = x * db(hedef - lufs(x, kisa))
    return sinirla(x, tavan)
def dongu(x, bindir):
    """dikişsiz döngü: son 'bindir' sn başın üstüne eşit güçle bindirilir"""
    k = n_(bindir); n = x.shape[-1] - k; t = np.linspace(0, np.pi / 2, k); y = x[..., :n].copy(); y[..., :k] = y[..., :k] * np.sin(t) + x[..., n:] * np.cos(t); return y
def tayf(cikti, L, fmax=10000, kol=3):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    n = len(L); s = (n + kol - 1) // kol; fig, ax = plt.subplots(s * 2, kol, figsize=(6 * kol, 3.3 * s), gridspec_kw=dict(height_ratios=[1, 3] * s), squeeze=False)
    for i in range(s * kol):
        a, b = ax[i // kol * 2][i % kol], ax[i // kol * 2 + 1][i % kol]
        if i >= n: a.axis('off'); b.axis('off'); continue
        ad, x = L[i]; x = np.atleast_2d(x).mean(0); a.plot(np.arange(len(x))[::3] / SR, x[::3], lw=.3); a.set_xlim(0, len(x) / SR); a.set_ylim(-1, 1); a.tick_params(labelsize=5)
        a.set_title('%s  LUFS %.1f anlık %.1f tepe %.2f' % (ad, lufs(x), lufs(x, True), abs(x).max()), fontsize=8)
        f, t, S = sg.spectrogram(np.pad(x, (0, max(0, 4096 - len(x)))), SR, nperseg=2048, noverlap=2048 - max(96, len(x) // 900)); d = 10 * np.log10(S + 1e-13); m = d.max()
        b.pcolormesh(t, f, d, vmin=m - 72, vmax=m, cmap='magma', shading='auto'); b.set_yscale('symlog', linthresh=200); b.set_ylim(30, fmax); b.set_yticks([50, 100, 200, 500, 1000, 2000, 4000, 8000]); b.set_yticklabels(['50', '100', '200', '500', '1k', '2k', '4k', '8k'], fontsize=6); b.tick_params(labelsize=5)
    plt.tight_layout(); plt.savefig(os.path.join(TAYF, cikti), dpi=75); plt.close()
def olc(a, x):
    x = np.atleast_2d(x).mean(0); P = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); T = P.sum(); pay = lambda p, q: 100 * P[(f >= p) & (f < q)].sum() / T
    e = izle(x, .001, .03); i = np.argmax(e > .1 * e.max()); j = np.argmax(e > .9 * e.max())
    print('%-12s %.2fsn anlik %.1f tepe %.2f  <90:%2.0f%% 90-250:%2.0f%% 250-1k:%2.0f%% 1-2.5k:%4.1f%% 2.5-5k:%4.1f%%  kabarma %.0f ms' % (a, len(x) / SR, lufs(x, True), abs(x).max(), pay(0, 90), pay(90, 250), pay(250, 1000), pay(1000, 2500), pay(2500, 5000), (j - i) / SR * 1000))
BANT = np.array([40, 63, 90, 125, 180, 250, 355, 500, 710, 1000, 1400, 2000, 2800, 4000, 5600, 8000, 11300], float)
DENGE = {  # yarım oktav bantlarının birbirine göre düzeyi (dB)
    'kukre': [-14, -7, -3, 0, 0, -1, -2, -2.5, -4.5, -7, -10, -14, -20, -26, -32, -42, -55],
    'homur': [-16, -8, -3, 0, 0, -1, -3, -5, -8, -11, -15, -20, -27, -34, -42, -52, -60],
    'nefes': [-40, -30, -18, -10, -6, -3, -1, 0, 0, -1, -3, -6, -10, -15, -21, -30, -40],
    'ayak': [-9, -4, -1, 0, 0, -.5, -2, -5, -8.5, -12, -15, -18, -22, -28, -35, -44, -55],
    'gumbur': [-14, -7, -3, 0, 0, -.5, -3, -8, -15, -23, -32, -42, -52, -64, -74, -84, -90],
    'uzak': [-16, -8, -3, 0, 0, -2, -5, -9, -14, -20, -28, -36, -46, -60, -70, -80, -90]}
def denge(x, tur, guc=.85, sinir=16):
    """sesin tınısını hedef eğriye yaklaştırır (boğukluğu/tizliği giderir)"""
    H = np.array(DENGE[tur] if isinstance(tur, str) else tur, float); n = len(x); F = np.fft.rfft(x, n * 2); f = np.fft.rfftfreq(n * 2, 1 / SR); P = np.abs(F) ** 2
    B = np.array([10 * np.log10(P[(f >= b / 2 ** .25) & (f < b * 2 ** .25)].sum() + 1e-12) for b in BANT]); a = np.argsort(H)[-6:]; B -= np.mean(B[a] - H[a]); g = np.clip((H - B) * guc, -sinir, sinir)
    return np.fft.irfft(F * 10 ** (np.interp(np.log(np.maximum(f, 1)), np.log(BANT), g) / 20), n * 2)[:n]
def kirp(x, esik=-52, son=.12):
    """sondaki sessizliği at"""
    e = izle(np.max(np.abs(np.atleast_2d(x)), 0), .001, .05); j = len(e) - np.argmax(e[::-1] > db(esik) * e.max()); return kenar(x[..., :min(x.shape[-1], j + n_(.05))], .001, son)
