"""2. bölüm sesleri (SPEC4): "Gökteki Dev Gölge". Tamamen sentez (numpy); hoparlöre ses çalmaz, ham kayıt gerekmez.
python tools/ses/bolum2.py [efekt] [ortam] [muzik|muzik:nehir ...]
efekt -> sesler/efekt2.js   ortam (döngüler) -> sesler/ortam2.js   muzik -> sesler/muzik_b2<tema>.js. Hepsini yalnız 2. bölüm yükler.
Ezgi: 1. bölümün 'yavrunun ezgisi' (re-fa#-la--sol-fa#) bütün temalarda dolaşır."""
from macera import *
MOTIF = (74, 78, 81, 79, 78, 86)  # altı ışık mantarı sırayla bu ezgiyi söyler

def zf(L, s): return zarf(L, n_(s))
def uf(s, L, z, tohum=1, q=.55):
    """rüzgâr/hışırtı: orta frekansı zamanla kayan bant gürültüsü. L: [(sn, Hz)]"""
    n = n_(s); g = gurultu(n, tohum); N = 2048; H = 512; w = np.hanning(N + 1)[:-1]; x = np.pad(g, N); o = np.zeros_like(x); nn = np.zeros_like(x); f = np.fft.rfftfreq(N, 1 / SR); F = zf(L, s)
    lf = np.log2(np.maximum(f, 20))
    for i in range(0, len(x) - N, H):
        j = min(n - 1, max(0, i - N // 2)); G = np.exp(-((lf - np.log2(F[j])) / q) ** 2); o[i:i + N] += w * np.fft.irfft(np.fft.rfft(w * x[i:i + N]) * G); nn[i:i + N] += w * w
    y = (o / np.maximum(nn, .3))[N:N + n]; return y / (rms(y) + 1e-9) * z * .25
def sicrama(s, tohum, kalin=1.0):
    """yumuşak su şıpırtısı: kabarcık damlaları + ince köpük"""
    r = np.random.default_rng(tohum); y = bos(s); t = T(.35); koy(y, uf(.35, [(0, 900 * kalin), (.35, 2200 * kalin)], ad(t, .012, .08), tohum, .8), 0, 1.0)
    for i in range(int(14 * s)):
        d = r.uniform(.05, .11); t = T(d); f0 = r.uniform(420, 1300) * kalin; koy(y, kenar(np.sin(faz(f0 * (1 + 1.1 * t / d))) * ad(t, .003, d / 3), .002, .02), r.uniform(0, s - .14) ** 1.0, r.uniform(.12, .4) * np.exp(-1.2 * i / 14))
    return y
def ptero(notalar, s, F1, F2, gen, pur=.25, purHz=31, tiz=4200, ikinci=.25):
    """pterodaktil sesi: gırtlaktan gelen kalın ton + hafif pürüz + ince ikinci ses. Büyük ama yumuşak."""
    t = T(s); f = hz(zarf(notalar, len(t))) * (1 + .010 * np.sin(2 * np.pi * 6.3 * t)); z = zarf(gen, len(t)); A = [(zarf(F1, len(t)), .33, 1.0), (zarf(F2, len(t)), .22, .55), (np.full(len(t), 2900.), .2, .16)]
    y = agizli(f, A, s, z, tiz) + ikinci * agizli(f * 1.498, A, s, z, tiz); y *= 1 - pur * (.5 + .5 * np.sin(2 * np.pi * purHz * t + 1.5 * np.sin(2 * np.pi * 3.1 * t)))
    return y + .05 * rms(y) * bp(gurultu(len(t), 77), 700, 3000) * z
def vadi(y, g=.22, s=None, ger=.26):
    """uzaktan dönen iki yumuşak yankı"""
    w = bos((s or len(y) / SR + .8)); koy(w, y, 0); koy(w, lp(y, 1700), ger, g); koy(w, lp(y, 1000), ger * 2.1, g * .5); return w
def yavru(notalar, s, gen, F=(1500, 3100), tiz=9000):
    t = T(s); f = hz(zarf(notalar, len(t))); return agizli(f, [(np.full(len(t), float(F[0])), .4, 1.0), (np.full(len(t), float(F[1])), .25, .45)], s, zarf(gen, len(t)), tiz)

def efektler4():
    E = {}
    def e(a, x, L, kb=64): E[a] = (x, L, kb)
    # kocaman kanat: "fuuup" — derin hava itişi + deri hışırtısı
    for k in range(3):
        s = .85; t = T(s); y = uf(s, [(0, 150), (.16, 420 + 40 * k), (.45, 230), (s, 120)], zf([(0, 0), (.13, 1), (.3, .5), (s, 0)], s), 400 + k, .8); koy(y, davul(58 + 4 * k, .5, .13, 0, 410 + k), .1, .42); koy(y, uf(.3, [(0, 1500), (.3, 700)], ad(T(.3), .03, .07), 420 + k, .6), .12, .22); e('kanat%d' % (k + 1), y, -21, 56)
    # gölge uyarısı: tatlı iki basamak iner, soru gibi biter (korkutmaz) + 'vuuu'
    y = bos(1.5)
    for t0, m, g in ((0, 79, .8), (.17, 76, .75), (.34, 79, .8), (.62, 83, .9)): koy(y, marimba(m, .5), t0, g); koy(y, can(m + 12, .8, .22), t0, .28)
    e('golgeUyari', y, -18)
    s = 1.6; t = T(s); f = zf([(0, 430), (.9, 360), (s, 230)], s) * (1 + .018 * np.sin(2 * np.pi * 5 * t)); z = zf([(0, 0), (.5, .35), (1.25, 1), (s, 0)], s)
    e('vuuu', agizli(f, [(np.full(len(t), 420.), .4, 1.0), (np.full(len(t), 900.), .3, .25)], s, z, 2200) * .8 + uf(s, [(0, 500), (1.2, 900), (s, 420)], z, 430, .5) * .8, -20)
    s = .95; z = zf([(0, 0), (.45, 1), (.62, .8), (s, 0)], s); e('dalis', uf(s, [(0, 500), (.5, 1500), (s, 300)], z, 431, .55) + islik(zf([(0, 700), (.6, 380), (s, 260)], s), s, z) * .22, -18)
    # çimene toslama: yumuşak 'pof' + ot-yaprak + yaylı 'doinn' + tepede dönen minik çanlar
    y = bos(2.2); t = T(.7); koy(y, bp(gurultu(len(t), 432), 180, 1300) * ad(t, .012, .11) * .7, 0); koy(y, davul(120, .5, .11, .08, 433), 0, .55)
    for i in range(30): koy(y, cit(.09, 440 + i, float(R.uniform(2000, 5200)), .024), float(R.uniform(.02, .95)) ** 1.6, float(R.uniform(.12, .34)))
    t = T(.8); koy(y, kenar(np.sin(faz(180 * (1 + .22 * np.exp(-t / .3) * np.sin(2 * np.pi * 11 * t)))) * ad(t, .006, .24), .002, .1), .18, .4)
    for i, m in enumerate((91, 88, 91, 88, 93)): koy(y, can(m, .5, .13), .8 + i * .19, .2)
    e('tosla', y, -17)
    # çantasından kapıp kaldırma: 'huuup' yukarı
    s = .9; t = T(s); y = bos(1.2); koy(y, islik(zf([(0, 330), (.7, 880), (s, 940)], s), s, zf([(0, 0), (.1, .8), (.7, .7), (s, 0)], s)) * .4, 0); koy(y, uf(s, [(0, 400), (s, 1600)], zf([(0, 0), (.3, 1), (s, 0)], s), 434), 0, .7)
    for i, m in enumerate((72, 76, 79, 84)): koy(y, marimba(m, .4), .08 + i * .13, .35)
    e('kapKaldir', y, -19)
    # --- pterodaktil ---
    e('pGak1', vadi(ptero([(0, 51), (.09, 60), (.2, 63), (.45, 59), (.7, 49)], .7, [(0, 380), (.12, 850), (.45, 700), (.7, 420)], [(0, 1000), (.12, 1700), (.7, 1100)], [(0, 0), (.05, 1), (.4, .85), (.7, 0)])), -17, 72)
    e('pGak2', vadi(ptero([(0, 53), (.08, 62), (.2, 58), (.26, 55), (.36, 65), (.6, 61), (.8, 52)], .8, [(0, 400), (.1, 800), (.26, 450), (.38, 900), (.8, 450)], [(0, 1100), (.1, 1700), (.8, 1200)], [(0, 0), (.04, 1), (.19, .8), (.26, .08), (.34, 1), (.6, .7), (.8, 0)])), -17, 72)
    e('pGak3', vadi(ptero([(0, 55), (.1, 64), (.3, 62), (.5, 52)], .5, [(0, 400), (.1, 900), (.5, 480)], [(0, 1100), (.1, 1800), (.5, 1200)], [(0, 0), (.04, 1), (.3, .8), (.5, 0)])), -17, 72)
    # görkemli uzun ötüş: kalından tatlı bir çatlamayla yükselir, şarkı gibi iner
    e('pOtus', vadi(ptero([(0, 46), (.35, 50), (.55, 62), (1.2, 65), (1.6, 62), (2.1, 57), (2.5, 50)], 2.5, [(0, 320), (.5, 600), (.8, 900), (1.6, 750), (2.5, 400)], [(0, 900), (.6, 1600), (1.5, 1750), (2.5, 1000)], [(0, 0), (.25, .7), (.5, .75), (.7, 1), (1.5, .95), (2.1, .5), (2.5, 0)], pur=.2, purHz=24), .3, 3.7, .33), -17, 80)
    e('pSaskin', vadi(ptero([(0, 55), (.12, 58), (.22, 54), (.3, 57), (.42, 69), (.62, 71), (.7, 71)], .7, [(0, 420), (.25, 500), (.45, 950), (.7, 1100)], [(0, 1200), (.7, 1900)], [(0, 0), (.05, .8), (.2, .6), (.27, .05), (.36, .9), (.6, .7), (.7, 0)], pur=.1), .12), -18)
    y = bos(1.9); koy(y, homur([(0, 53, 0), (.1, 56, 1), (.35, 57, .7), (.45, 52, .15), (.6, 60, 1), (.95, 64, .85), (1.3, 58, 0)], 1.3, (520, 1300)), 0, 1); koy(y, homur([(0, 65, 0), (.1, 68, .4), (.3, 72, 0)], .3, (700, 1600)), 1.2, .5); e('pMmm', y, -18)
    y = bos(1.5)
    for i, (m0, m1) in enumerate(((60, 65), (62, 67), (64, 72))): koy(y, ptero([(0, m0), (.08, m1), (.24, m1 - 3)], .24 + .12 * (i == 2), [(0, 500), (.1, 1000), (.4, 700)], [(0, 1300), (.4, 1900)], [(0, 0), (.03, 1), (.17, .7), (.24 + .12 * (i == 2), 0)], pur=.1), i * .27)
    e('pSevin', y, -18)
    s = 2.4; t = T(s); y = agizli(zf([(0, 62), (.9, 74), (1.2, 70), (2.2, 58), (s, 56)], s), [(np.full(len(t), 300.), .5, 1.0), (np.full(len(t), 700.), .3, .4)], s, zf([(0, 0), (.6, .9), (1.05, .1), (1.5, .7), (s, 0)], s), 1600) * (.7 + .3 * np.sin(2 * np.pi * 19 * t)); koy(y, islik(zf([(0, 520), (.8, 400)], .8), .8, zf([(0, 0), (.2, .3), (.8, 0)], .8)), 1.45, .14); e('pUyu', y, -23)
    for k, L in enumerate(([(0, 55, 0), (.08, 55, .8), (.25, 54, .3), (.42, 59, .9), (.7, 66, .7), (.9, 67, 0)], [(0, 57, 0), (.1, 60, .9), (.4, 57, .7), (.7, 53, 0)], [(0, 53, 0), (.07, 56, .8), (.2, 55, .2), (.28, 58, .8), (.42, 57, .2), (.5, 62, .9), (.8, 61, 0)])): e('pHm%d' % (k + 1), homur(L, L[-1][0], (560, 1300)), -19)
    # kısa meraklı 'grk?' (sık duyulur: kısık ve çeşitli)
    for k, (a, b, c_, s) in enumerate(((57, 64, 68, .3), (60, 63, 57, .26), (55, 66, 63, .34), (62, 60, 67, .28))): e('pKisa%d' % (k + 1), vadi(ptero([(0, a), (s * .35, b), (s, c_)], s, [(0, 450), (s * .4, 900), (s, 650)], [(0, 1200), (s, 1800)], [(0, 0), (.03, 1), (s * .7, .6), (s, 0)], pur=.18), .15, s + .6), -20)
    y = bos(.35); koy(y, blok(760, .1), 0, 1); koy(y, blok(1180, .05), 0, .35); koy(y, davul(210, .12, .03, .1, 510), 0, .4); w = bos(.9); koy(w, y, 0); koy(w, lp(y, 2200), .23, .2); e('gagaTek', w, -20)
    # --- yavru ---
    for k, (a, b, c_, s) in enumerate(((84, 91, 88, .16), (86, 93, 91, .13), (83, 90, 93, .2))): y = bos(.35); koy(y, yavru([(0, a), (s * .4, b), (s, c_)], s, [(0, 0), (.015, 1), (s * .7, .6), (s, 0)]), 0); koy(y, can(b, .25, .05), .01, .06); e('cik%d' % (k + 1), y, -20)
    y = bos(.8)
    for i, (a, b) in enumerate(((84, 91), (86, 93), (88, 96))): koy(y, yavru([(0, a), (.06, b), (.14, b - 2)], .14, [(0, 0), (.015, 1), (.1, .6), (.14, 0)]), i * .17)
    e('cikSevin', y, -19)
    y = bos(.7); koy(y, yavru([(0, 81), (.15, 84), (.4, 90), (.5, 91)], .5, [(0, 0), (.06, .7), (.35, .8), (.5, 0)]), 0); e('cikMerak', y, -21)
    y = bos(1.0); koy(y, yavru([(0, 86), (.2, 83), (.6, 76), (.8, 74)], .8, [(0, 0), (.12, .7), (.4, .6), (.8, 0)], (1100, 2600)), 0); e('cikUyku', y, -23)
    y = bos(1.5); koy(y, yavru([(0, 84), (.12, 90), (.3, 88), (.42, 95), (.9, 97), (1.2, 91)], 1.2, [(0, 0), (.04, 1), (.25, .7), (.32, .2), (.45, 1), (.9, .8), (1.2, 0)]), 0); koy(y, pirilti(.9, 81, adet=8), .3, .2); e('cikUctu', y, -18)
    y = bos(1.1)
    for i in range(9): koy(y, uf(.11, [(0, 700), (.05, 1500), (.11, 800)], ad(T(.11), .02, .03), 450 + i, .7), i * .105, .7 + .3 * (i % 2))
    e('kanatMini', y, -24)
    # --- köprü: gıcırtı, tahta, kanat rüzgârı ---
    for k, (a, b) in enumerate(((210, 330), (260, 190), (180, 290))):
        s = .75; t = T(s); f = zf([(0, a), (s, b)], s) * (1 + .05 * yavas(len(t), 9, 460 + k)); tr = np.sin(faz(zf([(0, 16), (s * .6, 30), (s, 12)], s))); y = bp(np.clip(tr, 0, 1) ** 5 * np.sin(faz(f * 2)) + .5 * np.sin(faz(f)) * np.clip(tr, 0, 1), 180, 1800) * zf([(0, 0), (.12, 1), (.5, .7), (s, 0)], s); koy(y, blok(210 + 30 * k, .1), .02, .25); e('gicir%d' % (k + 1), y, -24)
    for k, f0 in enumerate((250, 290, 330, 270)): y = bos(.3); koy(y, blok(f0, .14), 0, .8); koy(y, davul(f0 * .52, .22, .045, .25, 470 + k), 0, .7); koy(y, blok(f0 * 1.9, .05), .012, .2); e('tahta%d' % (k + 1), y, -22)
    s = 1.9; e('kanatRuzgar', uf(s, [(0, 250), (.5, 750), (1.0, 600), (s, 260)], zf([(0, 0), (.4, 1), (.9, .75), (s, 0)], s), 480, .7) + .35 * uf(s, [(0, 900), (.6, 2200), (s, 900)], zf([(0, 0), (.5, 1), (s, 0)], s), 481, .4), -19)
    # --- kaplumbağa ve balık ---
    s = 1.5; t = T(s); f = hz(zf([(0, 43), (.3, 50), (.8, 48), (1.05, 55), (s, 53)], s)) * (1 + .012 * np.sin(2 * np.pi * 4 * t)); y = agizli(f, [(zf([(0, 280), (.4, 520), (.8, 380), (1.1, 620), (s, 420)], s), .4, 1.0), (np.full(len(t), 1050.), .28, .3)], s, zf([(0, 0), (.15, 1), (.7, .75), (.85, .35), (1.05, .9), (s, 0)], s), 2300); w = bos(2.0); koy(w, y, 0)
    for i in range(5): d = .08; tt = T(d); koy(w, kenar(np.sin(faz(300 + 80 * i + 500 * tt / d)) * ad(tt, .004, .03), .002, .02), 1.3 + i * .09, .25)
    e('kapSes', w, -18)
    for k in range(2): s = 1.3; y = uf(s, [(0, 350), (.45, 800), (s, 380)], zf([(0, 0), (.3, 1), (.7, .45), (s, 0)], s), 490 + k, .8) * .8; koy(y, sicrama(.8, 492 + k, .75), .25, .5); e('kulac%d' % (k + 1), y, -24)
    e('dalSu', np.pad(sicrama(1.1, 495, .62), (0, 1)) * 1.6 + np.pad(davul(110, .6, .1, 0, 496), (0, n_(1.1) + 1 - n_(.6))) * .3, -18)
    for k in range(3): e('balikSip%d' % (k + 1), sicrama(.6, 500 + k, 1.25 + .12 * k), -22)
    y = bos(.9); koy(y, sicrama(.4, 505, 1.4), 0, .5)
    for i, m in enumerate((74, 81, 86)): koy(y, marimba(m, .4), .03 + .08 * i, .7); koy(y, can(m + 12, .6, .15), .03 + .08 * i, .25)
    e('balikAl', y, -18)
    y = bos(1.3); koy(y, blok(420, .1), 0, 1); koy(y, blok(310, .1), .05, .7); t = T(.22); koy(y, kenar(np.sin(faz(zf([(0, 420), (.09, 190), (.22, 330)], .22))) * ad(t, .01, .09), .003, .04), .24, .9); koy(y, can(86, .5, .12), .3, .15); e('balikKap', y, -17)
    y = bos(1.2); koy(y, uf(.9, [(0, 500), (.45, 1300), (.9, 500)], zf([(0, 0), (.4, 1), (.9, 0)], .9), 507, .6), 0, .8)
    for i, m in enumerate((72, 76, 79, 84, 79, 76)): koy(y, marimba(m, .3), .05 + i * .11, .28)
    e('takla', y, -21)
    # --- ışık mantarları: altısı sırayla yavrunun ezgisi; bitince akor ---
    for k, m in enumerate(MOTIF):
        y = bos(3.0); koy(y, can(m, 2.4, .75), 0, .9); koy(y, can(m - 12, 2.4, .8), 0, .45); koy(y, can(m + 7, 1.6, .4), .03, .14); koy(y, marimba(m, .6), 0, .5); koy(y, pirilti(1.0, 82 + k, 93, 106, 9), .12, .3)
        w = bos(3.4); koy(w, y, 0); koy(w, y, .34, .24); koy(w, lp(y, 2500), .68, .11); e('mantarNota%d' % k, w, -18, 80)
    y = bos(3.4)
    for i, m in enumerate((62, 69, 74, 78, 81, 86, 90)): koy(y, can(m, 2.8, .9), i * .07, .5); koy(y, marimba(m, .6), i * .07, .3)
    koy(y, pirilti(2.0, 90, 90, 107, 26), .4, .4); e('mantarHepsi', y, -18, 80)
    y = bos(.95)
    for t0, g in ((0, 1), (.2, .9), (.52, .55)): koy(y, blok(760, .1), t0, g); koy(y, blok(1180, .05), t0, .35 * g); koy(y, davul(210, .12, .03, .1, 510), t0, .4 * g)
    w = bos(1.6); koy(w, y, 0); koy(w, lp(y, 2200), .23, .2); koy(w, lp(y, 1400), .47, .08); e('gagaTik', w, -18)
    # --- süzülüş ---
    y = bos(1.6); koy(y, uf(1.5, [(0, 300), (.6, 1100), (1.5, 500)], zf([(0, 0), (.35, 1), (1.5, 0)], 1.5), 512, .7), 0, .9)
    for i in range(7): koy(y, cit(.12, 520 + i, 1500 + 200 * i, .03), i * .05, .4)
    for i, m in enumerate((62, 69, 74, 78, 81, 86)): koy(y, marimba(m, .5), .1 + i * .09, .35)
    e('yaprakAtla', y, -18)
    e('vuruk', uf(1.0, [(0, 380), (.35, 950), (1.0, 420)], zf([(0, 0), (.3, 1), (1.0, 0)], 1.0), 513, .6), -23)
    for k, m in enumerate((74, 76, 78, 81, 83, 86, 90)):  # bulut halkası: her halkada bir basamak yükselen parlak çınlama
        y = bos(1.9); koy(y, uf(.6, [(0, 600), (.3, 1800), (.6, 900)], zf([(0, 0), (.2, 1), (.6, 0)], .6), 514 + k, .5), 0, .3)
        for i, (q, g) in enumerate(((0, .9), (4 if m in (74, 81, 86) else 3, .5), (7, .5), (12, .45))): koy(y, can(m + q, 1.6, .45), .05 + i * .05, g)
        koy(y, pirilti(.8, 91 + k, 94, 108, 10), .2, .35); e('halka%d' % k, y, -18, 72)
    y = bos(2.0); koy(y, lp(gurultu(n_(.6), 530), 800) * ad(T(.6), .02, .12) * .3, 0); koy(y, davul(95, .4, .1, 0, 531), 0, .4)
    for i, m in enumerate((86, 81, 78, 74)): koy(y, marimba(m, .4), .05 + i * .1, .35)
    e('yaprakIn', y, -20)
    # ay doğuyor / ay gökkuşağı: geniş, parlak dalga
    y = bos(3.8)
    for i, m in enumerate((50, 57, 62, 66, 69, 74, 78, 81, 86, 88, 90, 93)): koy(y, can(m, 2.4, .8), i * .11, .32); koy(y, marimba(m, .6), i * .11, .15)
    koy(y, pirilti(2.4, 95, 90, 108, 34), .9, .45); e('ayIsigi', y, -19, 80)
    # çantanın kıpırtısı: kumaş hışırtısı + minik cik (görsel ipucuyla birlikte)
    y = bos(.7)
    for t0 in (0, .16, .3): koy(y, gur(.12, 900, 3200, int(540 + t0 * 100)) * ad(T(.12), .02, .035) * .3, t0)
    e('cantaKipir', y, -25)
    y = bos(1.7)  # kavuşma: iki ses birlikte, kalpten
    for t0, m, d in ((0, 74, .3), (.25, 78, .3), (.5, 81, .9)): koy(y, flut(m, d), t0, .4); koy(y, can(m + 12, 1.0, .3), t0, .2)
    e('kavus', y, -20)
    return E

def paket(dosya, K): yaz_js(dosya, 'SES_EFEKT', K)
def efekt4():
    K = {}; Z = {}
    for a, (x, L, kb) in efektler4().items():
        x = duzey(kirp(x, -54, .06), L, -2.0); assert np.isfinite(x).all(), a; Z[a] = x; K[a] = {'s': round(len(x) / SR, 3), 'b': base64.b64encode(mp3(x, kb)).decode()}; olc(a, x)
    paket('efekt2.js', K); np.savez(os.path.join(ATOLYE, 'b2_efekt.npz'), **Z)

# ---- döngüler ----
def sar_(x): p = n_(PAY); return np.concatenate([x[-p:], x, x[:p]])
def ortam4():
    K = {}; s, b = 14.0, 2.0; n = n_(s + b); kat = lambda h, t, a=.55: 1 + a * np.clip(yavas(n, h, t), -1.6, 1.6) / 1.6
    def e(a, x, L):
        x = dongu(x, b); x = x * db(L - lufs(x)); x = sinirla(x, -3); K[a] = {'s': round(len(x) / SR, 5), 'b': base64.b64encode(mp3(sar_(x), 64)).decode()}; olc(a, x); return x
    # süzülüş rüzgârı: geniş, yumuşak; ıslık yok
    x = bp(gurultu(n, 600, -4), 120, 900, 2) * kat(.35, 601) * .3 + bp(gurultu(n, 602, -3), 700, 2600, 2) * kat(.5, 603, .8) * .09; e('suzulme', x, -25)
    # gece: yumuşak esinti, uzak baykuşumsu 'hu-huu', seyrek yıldız parıltısı (böcek yok)
    x = bp(gurultu(n, 610, -5), 90, 600, 2) * kat(.22, 611) * .13
    for t0, m in ((2.2, 64), (9.0, 62)):
        for dt, d, g in ((0, .22, .7), (.42, .55, 1)): koy(x, lp(islik(hz(np.full(n_(d), float(m))) * (1 - .03 * T(d) / d), d, zf([(0, 0), (d * .25, 1), (d, 0)], d)), 900), t0 + dt, .06 * g); koy(x, lp(islik(hz(np.full(n_(d), float(m))), d, zf([(0, 0), (d * .25, 1), (d, 0)], d)), 600), t0 + dt + .4, .02 * g)
    r = np.random.default_rng(612)
    for i in range(9): koy(x, can(int(r.choice([86, 90, 93, 98, 102])), 1.6, .45), .6 + i * 1.5 + r.uniform(-.3, .3), .035 * r.uniform(.5, 1))
    e('gece', x, -30)
    # mağara: yankılı damlalar, çok hafif uğultu
    x = bp(gurultu(n, 620, -8), 80, 320, 2) * kat(.2, 621) * .08
    for i in range(11):
        d = .16; tt = T(d); f0 = r.uniform(700, 1500); q = kenar(np.sin(faz(f0 * (1 + .5 * tt / d))) * ad(tt, .002, .035), .001, .03); t0 = .3 + i * 1.3 + r.uniform(-.4, .4)
        for j, g in enumerate((1, .45, .24, .12, .06)): koy(x, lp(q, 5000 / (1 + j)), max(0, t0) + j * .21, .16 * g * r.uniform(.7, 1))
    e('magaraDamla', x, -31)
    paket('ortam2.js', K)

# ---- müzik ----
def yanki2(x, s=1.8, g=.2, tohum=3):
    """stereo salon yankısı (döngü başa sarılsın diye kuyruk karistir2'de)"""
    n = n_(s); t = np.arange(n) / SR; o = []
    for k in range(2): r = np.random.default_rng(tohum + k); ir = lp(r.standard_normal(n) * np.exp(-6.9 * t / s) * np.clip((t - .015) / .03, 0, 1), 3800, 2); ir = hp(ir, 180, 2); o.append(sg.fftconvolve(x[k], ir / np.sqrt((ir ** 2).sum()))[:x.shape[1]] * g)
    return x + np.array(o)
CN = {}
def cn(f, *a, **k):
    q = (f.__name__,) + a + tuple(k.items())
    if q not in CN: CN[q] = f(*a, **k)
    return CN[q]
def tel(m, s, parlak=.5):
    """arp/gitar teli: üst sesler hızlı söner"""
    t = T(s); f = hz(m); y = sum((parlak ** (i * .55)) / (i + 1) ** .6 * np.sin(2 * np.pi * f * (i + 1) * (1 + .00025 * (i + 1) ** 2) * t + i * i) * np.exp(-t * (1.5 + .9 * i + m / 60)) for i in range(9) if f * (i + 1) < 9000)
    return kenar(y * np.clip(t / .003, 0, 1) * .5, .001, min(.25, s / 3))
def yayli(m, s, on=.25, tiz=2600):
    """yumuşak yaylı topluluğu: beş hafif akortsuz ses"""
    t = T(s); y = 0; r = np.random.default_rng(int(m) * 7 + 1)
    for d in (-7, -3, 0, 4, 8):
        p = faz(hz(m + d / 100) * (1 + .0035 * np.sin(2 * np.pi * r.uniform(4.6, 5.8) * t + r.uniform(0, 6)) * np.clip(t / .5, 0, 1))) + r.uniform(0, 6); y = y + sum(np.sin(k * p) / k ** 1.15 for k in range(1, 13) if hz(m) * k < tiz * 2.2)
    return kenar(lp(y, tiz, 2) * .13, min(on, s / 3), min(.45, s / 3))
def korno(m, s):
    t = T(s); p = faz(hz(m) * (1 - .015 * np.exp(-t / .05)) * (1 + .004 * np.sin(2 * np.pi * 5 * t) * np.clip(t - .3, 0, 1))); a = np.clip(t / .07, 0, 1); y = sum(np.sin(k * p) / k ** (1.7 - .3 * a) for k in range(1, 9)); return kenar(lp(y, 1900, 2) * a * .4, .01, min(.2, s / 3))

def karistir2(tema, bpm, olcu, kur, hedef, kbit, vurus=4, yan=.2, kats='ab'):
    b = 60 / bpm; N = n_(olcu * vurus * b); K = {k: np.zeros((2, N + n_(5))) for k in kats}; rr = np.random.default_rng(5)
    def k_(kat, x, v, g=1.0, pan=0.0):
        t = max(0, v * b + float(rr.uniform(-.005, .005))); g *= 1 + .06 * rr.standard_normal(); a = (pan + 1) * np.pi / 4; koy(K[kat][0], x, t, g * np.cos(a) * 1.414); koy(K[kat][1], x, t, g * np.sin(a) * 1.414)
    kur(k_, b); Y = {}
    for k, v in K.items():
        v = yanki2(v, 1.9, yan); y = v[:, :N].copy(); y[:, :v.shape[1] - N] += v[:, N:]; Y[k] = np.array([hp(np.tile(c, 3), 38, 2)[N:2 * N] for c in y])
    g = db(hedef - lufs(sum(Y.values()))); P = {}; top = sum(Y.values()) * g
    for k, v in Y.items():
        x = sinirla(np.tile(v * g, 3), -2, .003, .12)[:, N:2 * N]; p = n_(PAY); wavfile.write(os.path.join(WAV, 'm_%s_%s.wav' % (tema, k)), SR, x.T.astype(np.float32)); x = np.concatenate([x[:, -p:], x, x[:, :p]], 1)
        P['%s_%s' % (tema, k)] = {'t': tema, 's': round(N / SR, 6), 'olcu': round(vurus * b, 6), 'b': base64.b64encode(mp3(x, kbit)).decode()}; print(tema, k, 'LUFS %.1f tepe %.2f' % (lufs(v * g), np.abs(x).max()))
    print(tema, '%.1f sn toplam %.1f tepe %.2f dikiş %.4f' % (N / SR, lufs(top), np.abs(top).max(), np.abs(top[:, 0] - top[:, -1]).max())); yaz_js('muzik_%s.js' % tema, 'SES_MUZIK', P)

def dizi(t0, L):
    t = t0; o = []
    for m, d in L:
        if m: o.append((t, m, d))
        t += d
    return o
A_ = {'D': (62, 66, 69), 'G': (62, 67, 71), 'A': (61, 64, 69), 'Bm': (62, 66, 71), 'Em': (64, 67, 71), 'F#m': (61, 66, 69), 'C': (60, 64, 67), 'E': (64, 68, 71), 'Gm': (62, 67, 70), 'D/F#': (62, 66, 69)}
K_ = {'D': 50, 'G': 43, 'A': 45, 'Bm': 47, 'Em': 52, 'F#m': 54, 'C': 48, 'E': 52, 'Gm': 43, 'D/F#': 54}

def m_kovala():
    """neşeli gök kovalamacası: 144 bpm, re majör, 16 ölçü. a = davul+bas+gitar (koşan ayaklar), b = ezgi, c = tepede korno+yaylı (heyecan)"""
    AK = ['D', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'G', 'D', 'Em', 'Bm', 'C', 'G', 'A', 'A']
    M1 = [(74, .5), (78, .5), (81, 1), (None, .5), (79, .5), (78, .5), (76, .5), (74, .5), (76, .5), (78, 1.5), (None, 1.5), (79, .5), (81, .5), (83, 1), (81, .5), (79, 1), (78, .5), (76, 1.5), (73, .5), (76, 1), (None, 1)]
    M2 = [(74, .5), (78, .5), (81, 1), (None, .5), (79, .5), (78, .5), (81, .5), (83, 1), (81, .5), (78, 1.5), (None, 1), (79, .5), (83, .5), (86, 1), (85, .5), (83, .5), (81, 1), (76, .5), (78, .5), (79, .5), (78, .5), (76, 1), (None, 1)]
    M3 = [(83, 1.5), (81, .5), (79, 1), (83, 1), (81, 1.5), (78, .5), (74, 2), (79, .5), (78, .5), (76, .5), (79, .5), (83, 1), (79, 1), (78, 1.5), (76, .5), (74, 2), (76, .5), (79, .5), (84, 1), (83, .5), (84, .5), (79, 1), (83, .5), (86, .5), (83, .5), (79, .5), (86, 1.5), (None, .5), (85, .5), (81, .5), (76, .5), (81, .5), (85, 1), (88, 1), (81, .5), (83, .5), (85, .5), (88, .5), (81, 1), (None, 1)]
    MEL = dizi(0, M1) + dizi(16, M2) + dizi(32, M3)
    def kur(k_, b):
        D1 = davul(98, .45, .12, .1, 3); D2 = davul(165, .25, .055, .2, 4); D3 = davul(225, .2, .04, .15, 5); C = [cirp(60 + i) for i in range(4)]; S = [salla(70 + i) for i in range(4)]
        for i, a in enumerate(AK):
            t = i * 4; r = K_[a] - (12 if K_[a] > 50 else 0); q = A_[a]
            for v, g in ((0, 1), (1.5, .6), (2, .8), (3.5, .5)): k_('a', D1, t + v, .62 * g)
            for v, g in ((.75, .5), (1.75, .4), (2.75, .5), (3.25, .4)): k_('a', D2, t + v, .34 * g, .25)
            for v in (1, 3): k_('a', C[(i + v) % 4], t + v, .7, -.1); k_('a', D3, t + v + .5, .16, -.3)
            for v in range(8): k_('a', S[v % 4], t + v * .5, .9 if v % 2 else .5, .4)
            for v, o, g in ((0, 0, 1), (.75, 0, .5), (1.5, 7, .7), (2, 12, .8), (3, 7, .7), (3.5, 0, .5)): k_('a', cn(bas, r + o - (12 if r + o > 57 else 0), .32), t + v, .62 * g)
            for v in range(8):
                if v in (0, 3, 6): [k_('a', cn(tel, m, .5, .5), t + v * .5, .26, (j - 1) * .45) for j, m in enumerate(q)]
                else: k_('a', cn(tel, q[v % 3] + 12, .35, .4), t + v * .5, .16, .4)
            for m in q: k_('c', cn(yayli, m, 4 * b + .3, .12), t, .2, (m % 3 - 1) * .5)
            k_('c', cn(korno, r + 12, 1.4 * b), t, .55, -.3); k_('c', cn(korno, r + 19 if r + 19 < 66 else r + 7, 1.2 * b), t + 2, .45, -.3)
            for v in range(16): k_('c', D3, t + v * .25, .05 + .05 * (v % 4 == 0) + (.10 * v / 16 if i % 8 == 7 else 0), .3 - .6 * (v % 2))
        for v, m, d in MEL:
            k_('b', cn(islikli, m, d * b * .92), v, .26, .12); k_('b', cn(marimba, m, .4), v, .42, -.2)
            if d >= 1: k_('b', cn(can, m + 12, .8, .2), v, .10, .3)
            k_('c', cn(korno, m - 12, d * b * .95), v, .42, -.15)
        for i in (3, 7, 11, 15): [k_('b', cn(marimba, m, .3), i * 4 + 2.5 + j * .25, .2, .35) for j, m in enumerate((81, 85, 88, 93) if AK[i] == 'A' else (78, 81, 86, 90))]
    karistir2('b2kovala', 144, 16, kur, -18, 96, yan=.13, kats='abc')
def islikli(m, s):
    """neşeli ıslık-flüt"""
    t = T(s); f = hz(m) * (1 - .035 * np.exp(-t / .03)) * (1 + .009 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .15) / .2, 0, 1)); y = np.sin(faz(f)) + .3 * np.sin(2 * faz(f)) + .12 * np.sin(3 * faz(f)) + .02 * gur(s, 1500, 5000, 5); return kenar(y * ad(t, .025, 1.2) * .8, .004, min(.08, s / 3))

def m_nehir():
    """nehir: 3/4 salınan, 108 bpm, sol majör, 16 ölçü. a = arp dalgaları + yumuşak bas, b = flüt ezgisi + halı"""
    AK = [(43, (59, 62, 67)), (43, (59, 62, 67)), (48, (60, 64, 67)), (50, (60, 62, 66)), (43, (59, 62, 67)), (52, (59, 64, 67)), (48, (60, 64, 69)), (50, (60, 62, 66)), (48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (52, (59, 64, 67)), (48, (60, 64, 67)), (47, (62, 66, 71)), (50, (60, 62, 66)), (43, (59, 62, 67))]
    MEL = dizi(0, [(79, 1), (83, 1), (86, 1), (86, 1.5), (84, .5), (83, 1), (84, 1), (79, 1), (76, 1), (78, 2), (81, 1), (79, 1), (83, 1), (86, 1), (88, 1.5), (86, .5), (83, 1), (84, 1.5), (83, .5), (79, 1), (81, 2.5), (None, .5),
                   (88, 1.5), (86, .5), (84, 1), (86, 1.5), (83, .5), (79, 1), (81, 1), (84, 1), (88, 1), (83, 2), (79, 1), (76, 1), (79, 1), (84, 1), (83, 1.5), (81, .5), (78, 1), (81, 1), (78, 1), (74, 1), (79, 2.5), (None, .5)])
    def kur(k_, b):
        S = [salla(170 + i, .12) for i in range(3)]; D = davul(120, .4, .09, 0, 171)
        for i, (r, q) in enumerate(AK):
            t = i * 3; k_('a', cn(bas, r, .5), t, .55); k_('a', cn(bas, r + 7 if r < 48 else r - 5, .4), t + 2, .3); k_('a', D, t, .3); k_('a', S[i % 3], t + 1, .5, .4); k_('a', S[(i + 1) % 3], t + 2, .7, .4)
            L = (r + 12, q[0], q[1], q[2], q[1] + 12, q[2])  # dalga gibi inip çıkan arp
            for j, m in enumerate(L): k_('a', cn(tel, m, 1.4, .5), t + j * .5, .42 if j == 0 else .3, -.5 + .2 * j)
            if i % 2: k_('a', cn(marimba, q[2] + 12, .5), t + 1.5, .2, .4); k_('a', cn(marimba, q[1] + 12, .5), t + 2, .16, .5)
            for j, m in enumerate(q): k_('b', cn(yayli, m, 3 * b + .5, .4, 1900), t, .11, (j - 1) * .5)
            k_('b', cn(korno, r + 12, 2.8 * b), t, .13, -.3)
        for v, m, d in MEL: k_('b', cn(flut, m - 12, d * b * 1.02), v, .36, -.1); k_('b', cn(can, m, 1.2, .35), v, .13, .25); k_('b', cn(tel, m, 1.0, .4), v, .12, .1)
    karistir2('b2nehir', 108, 16, kur, -20, 80, 3)

def m_magara():
    """parlayan mağara: 72 bpm, 8 ölçü, re (lidyen) — mantar notalarıyla hep uyumlu. a = halı + cam çanlar, b = merak eden küçük ezgi"""
    AK = [(38, (62, 66, 69)), (38, (62, 67, 71)), (38, (62, 66, 69)), (38, (64, 68, 71)), (43, (62, 67, 71)), (38, (62, 66, 69)), (43, (62, 67, 71)), (38, (62, 66, 69))]
    def kur(k_, b):
        for i, (r, q) in enumerate(AK):
            t = i * 4
            for j, m in enumerate(q): k_('a', cn(ped, m - 12, 4 * b + 1.2), t, .15, (j - 1) * .6)
            k_('a', cn(ped, r, 4 * b + 1), t, .2)
            for j, (v, n) in enumerate(((0, 0), (1, 2), (1.5, 1), (2.5, 2), (3, 0), (3.5, 1))): k_('a', cn(can, q[n] + 12 + (12 if j == 3 else 0), 1.8, .55), t + v, .17, -.6 + .24 * j); k_('a', cn(can, q[n] + 12, 1.4, .4), t + v + .75, .045, .6 - .24 * j)
            if i % 2: k_('a', cn(pirilti, 1.4, 120 + i, 92, 106, 9), t + 2, .16, .4)
            k_('b', cn(tel, r + 12, 2.2, .5), t, .4, -.2); [k_('b', cn(tel, m, 1.8, .45), t + 1 + j * .5, .22, -.3 + .3 * j) for j, m in enumerate(q)]
        for v, m, d in dizi(0, [(None, 2), (69, .5), (74, .5), (78, 1), (79, 1.5), (74, .5), (71, 2), (None, 1), (69, .5), (74, .5), (81, 2), (80, 1.5), (78, .5), (76, 2), (79, 1), (78, .5), (74, .5), (71, 2), (74, .5), (78, .5), (81, 2), (None, 1), (83, 1), (81, .5), (79, .5), (74, 1), (79, 1), (78, 2), (74, 1), (None, 1)]): k_('b', cn(flut, m - 12, d * b), v, .24, .1); k_('b', cn(marimba, m, .5), v, .16, -.1)
    karistir2('b2magara', 72, 8, kur, -23, 80, yan=.38)

def m_suzul():
    """gün batımında süzülüş: geniş ve duygulu, 80 bpm, re majör, 16 ölçü (48 sn). a = dalgalı arp + yaylı halı, b = büyük ezgi + korno + davul"""
    AK = ['D', 'A', 'Bm', 'G', 'D', 'F#m', 'G', 'A', 'Bm', 'G', 'D', 'A', 'G', 'D/F#', 'Em', 'A']
    MEL = dizi(0, [(74, .5), (78, .5), (81, 2), (79, .5), (78, .5), (76, 3), (73, .5), (76, .5), (78, 2), (76, .5), (74, 1.5), (71, 2.5), (None, 1.5), (74, .5), (78, .5), (81, 2), (86, 1), (85, 2), (81, 1), (78, 1), (83, 2.5), (81, .5), (79, 1), (81, 3), (None, 1),
                   (86, 1.5), (85, .5), (83, 1), (78, 1), (83, 2), (81, .5), (79, 1.5), (81, 1.5), (78, .5), (74, 1), (78, 1), (76, 3), (78, .5), (79, .5), (83, 1.5), (81, .5), (79, 1), (83, 1), (81, 1.5), (78, .5), (74, 2), (79, 1), (78, .5), (76, .5), (71, 1), (74, 1), (76, 2), (73, 2)])
    def kur(k_, b):
        D = davul(66, 1.4, .35, 0, 180); D2 = davul(88, .9, .2, 0, 181)
        for i, a in enumerate(AK):
            t = i * 4; q = A_[a]; r = K_[a] - (12 if K_[a] > 50 else 0); G = .75 if i < 4 else 1
            for j, m in enumerate(q): k_('a', cn(yayli, m, 4 * b + .6, .5, 2000), t, .15 * G, (j - 1) * .6)
            k_('a', cn(yayli, r, 4 * b + .4, .4, 900), t, .26 * G)
            for j, m in enumerate((r + 12, q[0], q[1], q[2], q[0] + 12, q[2], q[1], q[0])): k_('a', cn(tel, m, 1.9, .5), t + j * .5, (.42 if j == 0 else .27), -.55 + .15 * j)
            for m in (q[1] + 12, q[2] + 12): k_('b', cn(yayli, m, 4 * b + .6, .7, 3200), t, .05, .5 if m % 2 else -.5)
            k_('b', D, t, .42); k_('b', D2, t + 2.5, .2)
            k_('b', cn(korno, r + 12, 3.6 * b), t, .2, -.35)
            if i % 4 == 3: k_('b', cn(pirilti, 1.8, 130 + i, 90, 105, 16), t + 2, .2, .3)
        for v, m, d in MEL:
            k_('b', cn(yayli, m, d * b + .25, .1, 3400), v, .26, -.15); k_('b', cn(yayli, m - 12, d * b + .25, .1, 2400), v, .2, .15); k_('b', cn(flut, m, d * b * 1.02), v, .10, .05)
            if d >= 1.5: k_('b', cn(can, m + 12, 1.6, .5), v, .09, .3)
            if v >= 32: k_('b', cn(korno, m - 12, d * b), v, .15, -.3)
    karistir2('b2suzul', 80, 16, kur, -19, 96, yan=.3)

def m_ay():
    """ay gecesi ve kavuşma: 68 bpm, re majör, 8 ölçü ninni. a = ay ışığı (çan, arp, halı) , b = kavuşma (yavrunun ezgisi yaylı + flütle, sıcak bas)"""
    AK = ['D', 'G', 'D', 'A', 'G', 'Bm', 'Em', 'D']
    MEL = dizi(0, [(74, .5), (78, .5), (81, 1.5), (79, .5), (78, 1), (76, 1.5), (74, .5), (71, 2), (74, .5), (78, .5), (81, 1.5), (83, .5), (81, 1), (76, 3), (None, 1), (79, .5), (83, .5), (86, 1.5), (85, .5), (83, 1), (81, 1.5), (78, .5), (74, 2), (76, .5), (78, .5), (79, 1), (73, 1), (76, 1), (74, 3), (None, 1)])  # 1. bölümün ana ezgisi
    def kur(k_, b):
        for i, a in enumerate(AK):
            t = i * 4; q = A_[a]; r = K_[a] - (12 if K_[a] > 50 else 0)
            for j, m in enumerate(q): k_('a', cn(ped, m, 4 * b + .9), t, .085, (j - 1) * .6)
            k_('a', cn(ped, r + 12, 4 * b + .7), t, .13)
            for j, m in enumerate((r + 12, q[1], q[2], q[0] + 12, q[1] + 12, q[0] + 12, q[2], q[1])): k_('a', cn(tel, m, 2.0, .42), t + j * .5, .36 if j == 0 else .23, -.5 + .14 * j)
            if a == 'Em': k_('b', cn(yayli, 57, 2 * b + .4, .2, 1200), t + 2, .12)
            for j, m in enumerate(q): k_('b', cn(yayli, m - (12 if j == 0 else 0), 4 * b + .7, .6, 2200), t, .13, (j - 1) * .5)
            k_('b', cn(yayli, r, 4 * b + .5, .5, 800), t, .24); k_('b', cn(korno, r + 12, 3.6 * b), t, .12, -.35)
            if i % 2: k_('a', cn(pirilti, 1.6, 140 + i, 91, 105, 9), t + 2.2, .13, .4)
        for v, m, d in MEL: k_('a', cn(can, m, 1.9, .6), v, .30, .1); k_('b', cn(yayli, m, d * b + .25, .12, 3200), v, .24, -.15); k_('b', cn(flut, m, d * b * 1.02), v, .13, .1)
    karistir2('b2ay', 68, 8, kur, -20, 96, yan=.34)
MUZ = {'kovala': m_kovala, 'nehir': m_nehir, 'magara': m_magara, 'suzul': m_suzul, 'ay': m_ay}

if __name__ == '__main__':
    for a in (sys.argv[1:] or ['efekt', 'ortam', 'muzik']):
        if a == 'efekt': efekt4()
        elif a == 'ortam': ortam4()
        else: [f() for k, f in MUZ.items() if a in ('muzik', 'muzik:' + k)]
