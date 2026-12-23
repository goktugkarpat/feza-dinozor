"""Yavru dinozor, Feza'nın adımları, orman, su ve arayüz sesleri."""
import glob
from ortak import *
from trex import agiz, girtlak, kalin, KIR
SU = 'oga/water-splash-slime-sfx/'; KR = 'oga/sfx_breaking_and_falling/bfh1_'
IRK = ir_orman(.9, 21, 4200, .25, 26)

# ---------- yavru: ağzı küçük, tatlı; bebek timsah 'yip'i ile civciv arası ----------
def bebek(perde, z, f1=(1700, 2300), titre=0.0, hirilti=.10, tohum=1):
    """perde: [(sn, Hz)...], z: genlik zarfı. Harmonikli gövde + yumuşak boğaz"""
    s = perde[-1][0]; n = n_(s); T = np.arange(n) / SR; from scipy.interpolate import PchipInterpolator
    f = np.exp(PchipInterpolator([p[0] for p in perde], np.log([p[1] for p in perde]))(T)); f *= 1 + .006 * yavas(n, 30, tohum) + titre * np.sin(2 * np.pi * 27 * T); p = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(n)
    a = np.interp(T / s, [0, .35, 1], [f1[0], f1[1], f1[0] * .9])
    for h in range(1, 9): F = f * h; g = (1 / h ** .85) * (.35 + 1.0 / (1 + ((F - a) / 520) ** 2) + .35 / (1 + ((F - a * 1.9) / 700) ** 2)) * np.clip((9500 - F) / 2500, 0, 1); x += g * np.sin(h * p + .7 * h * h)
    x *= 1 - hirilti * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(f * .5) / SR)); x += .035 * bp(gurultu(n, tohum), 1500, 5000) * np.abs(sg.hilbert(x))
    return tepe(x) * zarf(z, n)
KARGA, TILKI = 'nps/raven-yell-RavenBlackSandBasin.mp3', 'nps/redfox-yell-YELLMJ23200837redfox.mp3'
def gercek(ad, t0, s, r, f=(500, 9000)):
    """gerçek hayvan sesinden küçük, tiz bir hece (r: hız; dizi olabilir)"""
    x = bp(oku(ad, t0, s + .1), *f); e = izle(x, .002, .02); i = max(0, np.argmax(e > .18 * e.max()) - 150); j = len(e) - np.argmax(e[::-1] > .12 * e.max()); return kenar(tepe(hiz(x[i:j], r)), .004, .03)
def yavrucuk(a, b, c, s, tohum, tur=0, titre=.012):
    """bir hece: kendi ezgili gövdesi + gerçek karga yavrusu/tilki dokusu + nefes"""
    r = np.random.default_rng(tohum); g = bebek([(0, a), (s * .42, b), (s, c)], [(0, 0), (.02, .8), (s * .45, 1), (s * .8, .45), (s, 0)], (1500, 2100), titre=titre, hirilti=.35, tohum=tohum)
    n = len(g); k = [3.9, 4.95, 5.7, 6.6, 7.4, 7.95, 8.5][tohum % 7]; d = gercek(KARGA, k, .32, (b / 760) * r.uniform(.95, 1.05)); d = uzat(d, max(.5, s / (len(d) / SR))) if abs(len(d) / n - 1) > .15 else d
    t = gercek(TILKI, [.62, 2.38, 4.25, 7.6][tohum % 4], .34, b / 620); t = uzat(t, max(.4, s / (len(t) / SR))); y = np.zeros(n + n_(.04)); e = np.maximum(izle(g, .004, .03), 0); e /= e.max()
    koy(y, g, 0, .55); m = min(n, len(d)); y[:m] += .62 * d[:m] * (.35 + .65 * e[:m]); m = min(n, len(t)); y[:m] += .40 * t[:m] * e[:m]; y[:n] += .05 * bp(gurultu(n, tohum), 1200, 5000) * e; return kenar(tepe(y), .004, .03)
def dizi(L, sure, ir=None):
    y = np.zeros(n_(sure + .06))
    for t, g, x in L: koy(y, x, t, g)
    y = denge(y, [-60, -60, -50, -40, -30, -20, -12, -6, -2, 0, 0, -1, -4, -9, -15, -24, -40], .5, 10); return yanki(tepe(lp(y, 8000, 2)), IRK, .10)
def yavru():
    Y = yavrucuk; S = {}
    S['civ1'] = dizi([(0, .75, Y(720, 1120, 820, .13, 1)), (.19, 1, Y(800, 1380, 900, .19, 2))], .45)
    S['civ2'] = dizi([(0, 1, Y(680, 1020, 1240, .22, 3)), (.25, .5, Y(980, 1150, 900, .1, 4))], .4)
    S['civ3'] = dizi([(0, .7, Y(860, 1180, 960, .1, 5)), (.14, .85, Y(900, 1300, 1000, .1, 6)), (.29, 1, Y(940, 1520, 1050, .21, 8))], .6)
    S['kork1'] = dizi([(0, 1, Y(1220, 1120, 720, .2, 9, titre=.04)), (.27, .8, Y(1100, 1000, 680, .22, 10, titre=.045)), (.56, .55, Y(960, 880, 600, .26, 11, titre=.05))], .9)
    S['kork2'] = dizi([(0, 1, Y(1000, 1300, 740, .3, 12, titre=.05)), (.4, .6, Y(880, 840, 590, .3, 13, titre=.055))], .8)
    S['sevin1'] = dizi([(i * .13, .65 + .07 * i, Y(690 + 80 * i, 1000 + 120 * i, 840 + 100 * i, .115, 15 + i)) for i in range(4)] + [(.55, 1, Y(1050, 1700, 1250, .32, 20, titre=.025))], .95)
    S['sevin2'] = dizi([(0, .9, Y(780, 1440, 1000, .19, 22)), (.25, 1, Y(860, 1620, 1080, .21, 23)), (.55, .75, Y(760, 900, 640, .42, 25, titre=.05))], 1.05)
    S['isaret'] = dizi([(0, .85, Y(720, 940, 1080, .17, 26)), (.24, 1, Y(940, 1260, 1480, .25, 27))], .55)
    return {a: (x, {'k': -20, 'c': -20, 's': -18.5, 'i': -18.5}[a[0]]) for a, x in S.items()}

# ---------- adımlar ----------
def fan(ad, k): return kenar(oku(sorted(glob.glob(os.path.join(HAM, 'oga', 'fantozzi', '**', ad), recursive=True))[k]), .001, .02)
def tane(n, adet, a, b, tohum, z, s=(.002, .012)):
    """yaprak hışırtısı: binlerce minik sürtünme"""
    r = np.random.default_rng(tohum); y = np.zeros(n); Z = np.maximum(zarf(z, n), 0); p = Z / Z.sum()
    for i in r.choice(n, adet, p=p): m = n_(r.uniform(*s)); j = min(m, n - i); y[i:i + j] += (r.standard_normal(m) * np.exp(-np.arange(m) / m * 4))[:j] * r.uniform(.1, 1) ** 2
    return tepe(bp(y, a, b, 2))
def hisir(s, tohum, z, adet=12, r=(1.0, 1.9), f=(700, 8500)):
    """yaprak/ot hışırtısı: gerçek kum-ot adımlarının üst üste binmesi"""
    q = np.random.default_rng(tohum); n = n_(s); y = np.zeros(n + n_(.6)); Z = np.maximum(zarf(z, n), 0); p = Z / Z.sum()
    for i in range(adet): x = tepe(fan('Fantozzi-Sand*.flac', int(q.integers(0, 6)))); x = hiz(x, q.uniform(*r)); x = x[::-1] if q.random() < .35 else x; koy(y, kenar(x, .01, .03), max(0, q.choice(n, p=p) / SR - .05), q.uniform(.35, 1))
    y = y[:n]; e = zarf(z, n); return tepe(kenar(bp(y, *f, 2), .005, .05) * np.minimum(1, e / e.max() * 1.6))
def kucuk_tok(f, s=.09, tohum=1): n = n_(s); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t / .012))) / SR) * np.exp(-t / (s / 4)) * np.clip(t / .002, 0, 1)
def adimlar():
    S = {}
    for k in range(3):
        n = n_(.26); y = np.zeros(n); koy(y, kucuk_tok([150, 165, 142][k], .07), 0, .22); koy(y, hisir(.22, 30 + k, [(0, 1), (.05, .7), (.22, 0)], 3, (1.2, 1.8)), 0, .45); koy(y, tepe(fan('Fantozzi-Sand*.flac', k * 2))[:n], 0, 1); S['ot%d' % (k + 1)] = (y, -24)
        e = tepe(oku(SU + 'slime_%02d.ogg' % [4, 6, 12][k]))[:n_(.42)]; y = np.zeros(n_(.44)); koy(y, kenar(lp(e, 4500, 2), .003, .12), 0, .9); koy(y, kucuk_tok([132, 140, 124][k], .1), 0, .25); S['camur%d' % (k + 1)] = (y, -20)
        e = tepe(oku(SU + 'splash_%02d.ogg' % [1, 4, 8][k]))[:n_(.5)]; y = np.zeros(n_(.52)); koy(y, kenar(lp(e, 6500, 2), .002, .2), 0, .9); koy(y, kucuk_tok([190, 210, 175][k], .06), 0, .10); S['su%d' % (k + 1)] = (y, -21)
        y = np.zeros(n_(.24)); koy(y, kucuk_tok([240, 262, 225][k], .05), 0, .22); koy(y, tepe(fan('Fantozzi-Stone*.flac', k * 2))[:n_(.24)], 0, 1); S['tas%d' % (k + 1)] = (y, -23)
        e = tepe(oku('vsco/VSCO 1 Percussion/varWood/log_drum/' + sorted(os.listdir(os.path.join(HAM, 'vsco/VSCO 1 Percussion/varWood/log_drum')))[[2, 9, 16][k]]))[:n_(.3)]; y = np.zeros(n_(.32)); koy(y, kenar(lp(hiz(e, .7), 1500, 2)[:n_(.3)], .001, .1), 0, .6); koy(y, kucuk_tok([180, 196, 168][k], .07), 0, .3); koy(y, tepe(fan('Fantozzi-Stone*.flac', k))[:n_(.24)], 0, .35); koy(y, tane(n_(.1), 80, 1000, 4500, 60 + k, [(0, 1), (.1, 0)]), 0, .15); S['odun%d' % (k + 1)] = (y, -22)
    n = n_(.38); w = tepe(agiz(gurultu(n, 70), [(0, [(500, 250, 1), (900, 400, .4)]), (.18, [(1100, 450, 1), (2000, 700, .4)]), (.38, [(700, 300, 1), (1300, 500, .3)])], .01)) * zarf([(0, 0), (.09, 1), (.2, .5), (.38, 0)], n); y = w * .6; koy(y, kucuk_tok(170, .08), 0, .4); koy(y, hisir(.2, 71, [(0, 1), (.2, 0)], 3), 0, .35); S['zipla'] = (y, -24)
    y = np.zeros(n_(.42)); koy(y, kucuk_tok(118, .14), 0, .5); koy(y, hisir(.38, 72, [(0, 1), (.08, .7), (.38, 0)], 5), 0, .9); koy(y, tepe(bp(gurultu(n_(.2), 73, -3), 200, 1800, 2)) * zarf([(0, 0), (.008, 1), (.2, 0)], n_(.2)), 0, .4); S['kon'] = (y, -20)
    # yuvarlanma: yumuşak, otların arasında
    y = np.zeros(n_(1.15))
    for i, t in enumerate((0, .28, .52, .74)): koy(y, kucuk_tok(128 - 6 * i, .14), t, .4 - .07 * i); koy(y, hisir(.36, 74 + i, [(0, .3), (.08, 1), (.36, 0)], 6), t, .9 - .1 * i)
    S['yuvarlan'] = (y, -21); return S

# ---------- orman ----------
def kirik(t, r, s=.5): x = oku(KIR, t - .02, s + .3); i = np.argmax(np.abs(x) > .25 * np.abs(x).max()); return tepe(hiz(x[max(0, i - 60):], r))[:n_(s)]
def orman():
    S = {}
    for k in range(2):
        s = [1.3, .9][k]; n = n_(s); y = hisir(s, 80 + k, [(0, .1), (.12, 1), (s * .45, .6), (s, 0)], 16); S['yaprak%d' % (k + 1)] = (y, -22)
    for k in range(3):
        y = np.zeros(n_(1.3)); koy(y, kenar(tepe(oku(KR + 'wood_breaking_0%d.ogg' % (k + 1)))[:n_(.9)], .001, .3), 0, .8); koy(y, kenar(kirik([5.95, 9.25, 12.8][k], .8, .4), .001, .2), .02, .5); koy(y, hisir(1.1, 84 + k, [(0, .2), (.15, 1), (1.1, 0)], 12), .08, .28); y = peq(lp(y, 6500, 2), 180, 4, .9); S['dal%d' % (k + 1)] = (yanki(tepe(y), ir_orman(1.4, 31, 2400, .3, 30), .18), -18)
    # yumurta: 1 kıpırtı (tık tık), 2 çatlak, 3 kabuk açılması
    y = np.zeros(n_(.55))
    for t, g in ((0, .7), (.13, 1), (.34, .6)): koy(y, kucuk_tok(520, .05), t, g * .7); koy(y, kucuk_tok(240, .08), t, g * .6)
    S['yumurta1'] = (yanki(y, IRK, .08), -23)
    ates = oku('nps/fire-yell-YELLMapleFire20160814T12ms.mp3', 0, 30); ates = hp(ates, 900); 
    def cit(tohum, adet, s, z):
        r = np.random.default_rng(tohum); y = np.zeros(n_(s)); p = np.argsort(-np.abs(ates))[:4000]; p = p[r.permutation(len(p))][:adet]; Z = zarf(z, len(y)); q = r.choice(len(y), adet, p=Z / Z.sum())
        for a, b in zip(p, q): c = ates[max(0, a - 40):a + 700]; koy(y, tepe(c) * np.exp(-np.arange(len(c)) / 220), b / SR, r.uniform(.2, 1))
        return tepe(y)
    y = np.zeros(n_(.7)); koy(y, cit(1, 22, .5, [(0, 1), (.06, .5), (.5, 0)]), 0, .6); koy(y, kucuk_tok(640, .05), 0, .6); koy(y, kenar(tepe(hiz(oku(KR + 'wood_breaking_04.ogg'), 1.9))[:n_(.3)], .001, .1), 0, .4); S['yumurta2'] = (yanki(lp(y, 8000, 2), IRK, .1), -20)
    y = np.zeros(n_(1.3)); koy(y, cit(2, 60, 1.1, [(0, 1), (.1, .5), (.35, .9), (1.1, 0)]), 0, .55); 
    for t, r in ((0, 1.6), (.34, 1.9), (.52, 1.4)): koy(y, kenar(tepe(hiz(oku(KR + 'wood_breaking_0%d.ogg' % (2 if r > 1.5 else 3)), r))[:n_(.35)], .001, .12), t, .45); koy(y, kucuk_tok(420 * r / 1.6, .06), t, .6)
    S['yumurta3'] = (yanki(lp(y, 8000, 2), IRK, .1), -19)
    # kuş sürüsü havalanır: onlarca kanat + kısa telaşlı ötüşler
    r = np.random.default_rng(5); n = n_(3.2); y = np.zeros((2, n))
    for i in range(20):
        t0 = .35 * r.random() ** 2 * 3 * .5; s = r.uniform(1.0, 2.3); m = n_(s); T = np.arange(m) / SR; fk = np.linspace(r.uniform(10, 14), r.uniform(7, 9), m); a = np.clip(np.sin(2 * np.pi * np.cumsum(fk) / SR + r.uniform(0, 6)), 0, 1) ** 2.2
        u = bp(gurultu(m, 300 + i, -4), r.uniform(280, 500), r.uniform(1800, 3400), 2); u = u * a * zarf([(0, 0), (.05, 1), (s * .5, .55), (s, 0)], m); p = r.uniform(.1, .9); g = r.uniform(.3, 1); koy(y[0], u, t0, g * np.cos(p * 1.57)); koy(y[1], u, t0, g * np.sin(p * 1.57))
    y = tepe(y)
    for i in range(9): f = r.uniform(1900, 2900); c = bebek([(0, f), (.03, f * 1.25), (.09, f * .8)], [(0, 0), (.012, 1), (.09, 0)], (3000, 3600), tohum=i); t = r.uniform(.05, 1.6); p = r.random(); koy(y[0], c, t, .10 * (1 - p)); koy(y[1], c, t, .10 * p)
    S['kuslar'] = (yanki(lp(y, 7000, 2), ir_orman(1.6, 41, 3000, .25, 30, 2), .2), -19)
    # uzaktaki uzun boyunlular: ağır, huzurlu şarkı (geyik çağrısının üçte bir hızı + alçak uğultu)
    for k, (d, t0, s, v) in enumerate((('nps/elk-yell-ElkBugle1.mp3', 2.6, 3.1, .36), ('nps/elk-yell-ElkBugle2.mp3', 0, 6, .4))):
        x = oku(d, t0, s); e = izle(x, .02, .2); i = np.argmax(e > .3 * e.max()); x = bp(x[max(0, i - 6000):], 450, 3200); x = kenar(tepe(hiz(x, v))[:n_(5.2)], .3, 1.6); n = len(x); f = np.interp(np.linspace(0, 1, n), [0, .3, .7, 1], [98, 131, 123, 87]); u = agiz(girtlak(f, 90 + k, .01, .05), [(0, [(200, 80, 1), (400, 120, .4)]), (5, [(230, 90, 1), (430, 120, .3)])], .01); z = izle(x, .1, .5); x = .6 * x + .5 * tepe(u) * z / z.max(); x = lp(x, 1500, 2); S['uzunboyun%d' % (k + 1)] = (kenar(yanki(tepe(x), ir_orman(3.4, 61 + k, 1200, .4, 40), .9)[:n_(7)], .1, 1.8), -25)
    return S
def donguler():
    """stereo, dikişsiz ortam döngüleri"""
    S = {}
    m = oku('aporee/las03.mp3', 214, 34, 2); m = np.array([hp(lp(c, 9500, 2), 500, 4) for c in m]); S['sabah'] = (dongu(sikistir(tepe(m), -20, 2.5), 4), -30)
    a = oku('aporee/RoteLache.flac', 58, 28, 2); a = np.array([lp(hp(c, 700, 4), 6500, 2) for c in a]); S['aksam'] = (dongu(sikistir(tepe(a), -20, 2.5), 4), -33)
    w = oku('aporee/Selale.mp3', 20, 13, 2); w = np.array([peq(peq(lp(hp(c, 60), 5200, 2), 200, 3, .7), 2500, -4, .7) for c in w]); S['selale'] = (dongu(w, 3), -24)
    f = oku('aporee/ForestStream.mp3', 8, 17, 2); f = np.array([peq(lp(hp(c, 150), 6500, 2), 3000, -3, .8) for c in f]); S['nehir'] = (dongu(sikistir(f, -14, 3, .002, .08), 3), -25)
    n = n_(20); R = []
    for k in range(2): g = .55 + .45 * np.clip(yavas(n, .28, 100 + k // 2), -1, 1.2); x = agiz(gurultu(n, 101 + k, -2), [(0, [(420, 260, 1), (900, 400, .3)]), (5, [(560, 260, 1), (1200, 400, .4)]), (11, [(380, 240, 1), (850, 400, .25)]), (16, [(620, 260, 1), (1300, 400, .4)]), (20, [(420, 260, 1), (900, 400, .3)])], .01); R.append(x / rms(x) * g + .22 * tane(n, 30000, 1500, 7000, 103 + k, [(0, 1), (4, .4), (8, 1), (13, .5), (17, 1), (20, .8)]))
    S['ruzgar'] = (dongu(np.array(R), 4), -31)
    n = n_(5.5); R = []
    for k in range(2):
        x = agiz(gurultu(n, 110 + k, -2), [(0, [(320, 180, 1), (800, 300, .5), (1900, 600, .25)]), (2.5, [(420, 200, 1), (950, 300, .5), (2200, 600, .25)]), (5.5, [(320, 180, 1), (800, 300, .5), (1900, 600, .25)])], .02); x = x / rms(x) * (1 + .3 * yavas(n, 7, 112 + k)); r = np.random.default_rng(114 + k)
        for i in range(11): e = tepe(oku(SU + 'slime_%02d.ogg' % r.integers(1, 17)))[:n_(.5)]; koy(x, kenar(lp(e, 3800, 2), .01, .2), r.uniform(0, 5), 1.5)
        R.append(x)
    S['kayma'] = (dongu(np.array(R), 1.2), -23); return S
def arayuz():
    S = {}; M = 'vsco/Percussion/Marimba/Marimba_hit_Outrigger_%s_loud_01.wav'
    a = kenar(oku(M % 'C4'), .0005, .2)[:n_(.7)]; b = kenar(oku(M % 'G4'), .0005, .2)[:n_(.8)]; y = np.zeros(n_(.95)); koy(y, tepe(a), 0, .7); koy(y, tepe(b), .085, .9); S['dugme'] = (kenar(yanki(tepe(y), IRK, .1), .0005, .3), -21)
    g = kenar(oku('vsco/Percussion/Glock/glock_medium_G4.wav'), .0005, .2)[:n_(.9)]; S['isik'] = (kenar(yanki(lp(tepe(g), 5000, 2) * np.exp(-np.arange(len(g)) / n_(.25)), IRK, .2), .001, .3), -28); return S
def hepsi():
    S = {}; [S.update(f()) for f in (yavru, adimlar, orman, arayuz)]; Y = {a: duzey(kirp(np.atleast_2d(x) if np.ndim(x) > 1 else x), h) for a, (x, h) in S.items()}; Y.update({a: duzey(x, h, kisa=False) for a, (x, h) in donguler().items()}); return Y
if __name__ == '__main__':
    S = hepsi(); L = list(S.items())
    for a, x in L: yaz(a, x); olc(a, x)
    tayf('cevre_a.png', L[:24], 10000, 4); tayf('cevre_b.png', L[24:], 10000, 4)
