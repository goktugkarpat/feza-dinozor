"""Yanardağın sesi ve ortak "vadi ezgisi" (üç bölümde de). Hoparlöre ses çalmaz.
python tools/ses/yanardag.py [dag] [ezgi]
dag  -> sesler/efektdag.js        hıçkırık (üç güç), kıkırtı, yanak şişme, ha… ha… hapşu, horultu, rahatlama (tamamen sentez)
ezgi -> sesler/muzik_ezgi<1|2|3>.js   aynı kısa ezgi (re-fa#-la--sol-fa#), her bölümün kendi çalgılarıyla: açılış + bitiş
Dağın sesi iPad hoparlöründe de duyulsun diye gövdesi 200-1200 Hz'dedir; yalnız kalın değildir."""
from bolum3 import *

def agz(notalar, s, gen, F, tiz=3200, tit=0, hzt=5.0, nefes=.05, tohum=1):
    """dağın ağzı: iri, sıcak, yuvarlak. F: [(sn, F1, F2)]"""
    n = n_(s); t = T(s); f = hz(zf(notalar, s)) * (1 + tit * np.sin(2 * np.pi * hzt * t)); z = zf(gen, s); F1 = zf([(a, b) for a, b, _ in F], s); F2 = zf([(a, c) for a, _, c in F], s)
    A = [(F1, .38, 1.0), (F2, .24, .5), (np.full(n, 2500.), .2, .10)]; y = agizli(f, A, s, z, tiz, tohum) + .22 * agizli(f * .5, A, s, z, 1500, tohum)   # alttan gelen iri gövde
    return y + nefes * rms(y) * bp(gurultu(n, tohum + 7), 500, 2600) * z
def magara(y, g=.2, s=None): return vadi(y, g, s or len(y) / SR + .8, .23)

def hik3(k):
    """'hı-HIK!': 0–0,29 içeri çekiş, tam 0,30'da gırtlakta kesilen tiz sıçrama, ardından göbekte 'bup' + halka dumanın 'pof'u. k 0..2"""
    y = bos(2.6); r = 2 ** (-(.0, .22, .42)[k]); a = .29; v0 = .30; g = (.7, .85, 1)[k]
    koy(y, uf(a, [(0, 380), (a, 1200)], zf([(0, 0), (.18, 1), (a - .02, .8), (a, 0)], a), 1200 + k, .6), 0, .20 + .05 * k)
    koy(y, tepe(agz([(0, 45), (a, 55)], a, [(0, 0), (.14, .7), (a - .03, 1), (a, 0)], [(0, 300, 1000), (a, 520, 1350)], 2600)), 0, .30 + .06 * k)
    d = .15 + .03 * k; w = hiz(tepe(agz([(0, 58), (.035, 70), (.09, 69), (d, 64)], d, [(0, 0), (.010, 1), (d - .035, .95), (d, 0)], [(0, 380, 1500), (.04, 620, 1950), (d, 480, 1700)], 5200)), r)   # 'HIK' (kısacık, birden kesilir)
    koy(y, w, v0, 1.0); koy(y, blok(560 * r, .05), v0 + len(w) / SR - .012, .35)                                             # gırtlak kapanışı: 'k'
    b = v0 + len(w) / SR + .05; u = .30; koy(y, np.sin(faz(zf([(0, 190), (.06, 250), (u, 130)], u) * r)) * ad(T(u), .012, .10), b, .55 * g); koy(y, davul(150 * r, .5, .10 + .03 * k, .03, 1210 + k), b, .5 * g)   # göbek hoplar
    koy(y, lp(gurultu(n_(.9), 1220 + k), 900) * ad(T(.9), .05, .18) * .3, b + .03, .35 + .2 * k)                             # pof
    if k == 0: koy(y, tepe(homur([(0, 50, 0), (.08, 52, 1), (.3, 48, 0)], .3, (420, 950))), 1.0, .16)                        # utangaç 'mm'
    if k == 2:                                                                                                              # taşlar hoplar: tok tok tıkır
        for i, (q, h) in enumerate(((.62, 330), (.76, 260), (.95, 390), (1.08, 300), (1.22, 350), (1.38, 280))): koy(y, blok(h, .09), q, .26 - .03 * i)
    for i, m in enumerate((86, 90, 93, 98)[:1 + k]): koy(y, can(m, .8, .2), b + .14 + i * .085, .09)
    return magara(y, (.16, .2, .26)[k], 3.2)

def dagsesler():
    E = {}
    def e(a, x, L, kb=64): E[a] = (x, L, kb)
    for k in range(3): e('hik%d' % (k + 1), hik3(k), (-18, -16.5, -15)[k], 72)
    # gıdıklanma: göbekten 'hı hı ho-ho-hö hi!' — her hece ayrı boyda, sonda nefesle küçük bir 'hii'
    y = bos(1.9); t = 0
    for i, (m, d, g, v) in enumerate(((52, .13, .7, 'h'), (55, .13, .85, 'h'), (57, .15, 1, 'o'), (54, .13, .85, 'o'), (59, .14, 1, 'h'), (56, .13, .8, 'o'), (61, .16, 1, 'i'), (64, .30, .9, 'i'))):
        F = {'h': (430, 1500), 'o': (470, 900), 'i': (380, 1900)}[v]; koy(y, uf(.06, [(0, 900), (.06, 1300)], zf([(0, 0), (.03, 1), (.06, 0)], .06), 1240 + i, .6), t, .10)
        koy(y, tepe(agz([(0, m - 2), (.03, m + 2), (d, m - 3)], d, [(0, 0), (.02, 1), (d * .6, .7), (d, 0)], [(0, *F), (d, F[0] * .85, F[1] * .92)], 3600, tohum=1250 + i)), t + .035, g); t += d + .055
    e('dagGidik', magara(y, .15), -16, 72)
    # yanak şişme: 'mmmMMMP' + lastik balon gıcırtısı yükselir, tepede tutulur
    s = 1.35; y = bos(s + .1); koy(y, uf(s, [(0, 260), (1.0, 950), (s, 1050)], zf([(0, 0), (.15, .7), (1.0, 1), (s, 0)], s), 1260, .6), 0, .35)
    koy(y, tepe(agz([(0, 45), (.5, 50), (1.0, 60), (s, 62)], s, [(0, 0), (.12, .6), (1.0, 1), (s - .06, .8), (s, 0)], [(0, 260, 800), (1.0, 340, 1050), (s, 360, 1100)], 2000, .02, 9)), 0, .7)
    q = zf([(0, 210), (.6, 330), (1.05, 620), (s, 660)], s); koy(y, np.sin(faz(q) + 1.4 * np.sin(2 * faz(q * .5))) * zf([(0, 0), (.3, .4), (1.05, 1), (s, 0)], s) * (1 - .55 * (.5 + .5 * np.sin(2 * np.pi * 23 * T(s)))), 0, .16)
    e('dagSis', magara(y, .12), -18)
    # 'ha…' 'haa…' : içeri çekilen, soru gibi yükselen
    for k, s in enumerate((.75, .95)):
        y = bos(s + .1); koy(y, tepe(agz([(0, 50 + 2 * k), (.15, 53 + 2 * k), (s, 60 + 3 * k)], s, [(0, 0), (.06, .9), (s * .6, 1), (s - .05, .5), (s, 0)], [(0, 480, 1100), (.2, 760, 1300), (s, 800, 1450)], 3400, .012, 6.5, .22, 1270 + k)), 0, 1.0)
        koy(y, uf(s, [(0, 500), (s, 1700)], zf([(0, 0), (.1, .7), (s - .05, 1), (s, 0)], s), 1272 + k, .5), 0, .45); e('dagHa%d' % (k + 1), magara(y, .16), (-18, -16.5)[k], 72)
    # 'hap-ŞU!' vuruş 0,28'de: yumuşak hava patlaması, tıslama yok (4 kHz üstü kısık)
    y = bos(2.0); koy(y, tepe(agz([(0, 62), (.06, 65), (.16, 60)], .16, [(0, 0), (.02, 1), (.12, .8), (.16, 0)], [(0, 700, 1300), (.16, 600, 1100)], 3400)), .04, .75); koy(y, blok(380, .06), .19, .3); v0 = .28
    koy(y, lp(uf(.9, [(0, 2600), (.15, 1900), (.9, 600)], ad(T(.9), .010, .17), 1280, .8), 4800), v0, 1.0); koy(y, tepe(agz([(0, 67), (.08, 62), (.5, 48)], .5, [(0, 0), (.015, 1), (.2, .6), (.5, 0)], [(0, 420, 1150), (.12, 380, 950), (.5, 320, 800)], 3000)), v0, .85)
    koy(y, davul(120, .9, .20, .04, 1281), v0, .75); koy(y, davul(240, .5, .09, .02, 1282), v0, .4); e('dagHapsu', magara(y, .28, 2.9), -14.5, 80)
    # horultu: uyuyan dağ. içeri 'hrrr' (yumuşak titrek), dışarı 'püüü' ıslık
    y = bos(3.4); s = 1.35; koy(y, tepe(agz([(0, 40), (.7, 43), (s, 41)], s, [(0, 0), (.4, .8), (1.0, 1), (s, 0)], [(0, 300, 800), (.8, 420, 1000), (s, 330, 850)], 2000, .01, 5, .3, 1290)) * (1 - .6 * (.5 + .5 * np.sin(2 * np.pi * 21 * T(s)))), 0, .75)
    s = 1.5; koy(y, uf(s, [(0, 900), (s, 450)], zf([(0, 0), (.2, 1), (s, 0)], s), 1291, .5), 1.62, .35); koy(y, islik(zf([(0, 620), (.4, 760), (s, 470)], s) * (1 + .012 * np.sin(2 * np.pi * 5.5 * T(s))), s, zf([(0, 0), (.25, 1), (.9, .5), (s, 0)], s)), 1.62, .22); e('dagHorul', magara(y, .15, 3.9), -21)
    # rahatlama: 'ohhhh' + sıcak bir çan akoru
    s = 1.9; y = bos(s + .6); koy(y, tepe(agz([(0, 57), (.25, 59), (1.0, 53), (s, 47)], s, [(0, 0), (.12, .9), (.5, 1), (1.3, .5), (s, 0)], [(0, 480, 900), (.4, 560, 950), (s, 400, 780)], 2800, .008, 5, .18, 1295)), 0, .9); koy(y, uf(s, [(0, 1300), (s, 420)], zf([(0, 0), (.3, 1), (s, 0)], s), 1296, .6), .05, .3)
    for i, m in enumerate((74, 78, 81, 86)): koy(y, can(m, 1.6, .5), .9 + i * .09, .10)
    e('dagOh', magara(y, .18), -17.5, 72); return E
def dag():
    K = {}; Z = {}
    for a, (x, L, kb) in dagsesler().items():
        x = duzey(kirp(x, -50, .08), L, -2.0); assert np.isfinite(x).all(), a; Z[a] = x; K[a] = {'s': round(len(x) / SR, 3), 'b': base64.b64encode(mp3(x, kb)).decode()}; olc(a, x)
    yaz_js('efektdag.js', 'SES_EFEKT', K); np.savez(os.path.join(ATOLYE, 'dag_efekt.npz'), **Z)

AC = [('D5', .5), ('F#5', .5), ('A5', 1.5), ('G5', .5), ('F#5', 1), ('A5', 1), ('D6', 2.5)]
BIT = [('D5', .5), ('F#5', .5), ('A5', 1.5), ('G5', .5), ('F#5', 1), ('E5', 1.5), ('D5', .5), ('B4', 2), ('D5', .5), ('F#5', .5), ('A5', 1.5), ('B5', .5), ('A5', 1), ('D6', 4)]
def ezgi():
    from calgi import Parca
    C, M = takim3(); s_, kok = M.seri, M.kok
    def calgilar(p, b, L, bit):
        n = s_(0, L); uzun = [q for q in n if q[1] >= 1]; t1 = n[-1][0]
        if b == 1: p.cal('a', C['flut'], n, .95); p.cal('a', C['marimba'], n, .7, -12); p.cal('a', C['glock'], uzun, .45, 12); p.cal('a', C['kpizz'], n, .5)
        if b == 2: p.cal('a', C['arp'], n, .95); p.cal('a', C['glock'], n, .45, 12); p.cal('a', C['ksus'], n, .5); p.cal('a', C['flut'], uzun, .5, 12 if not bit else 0)
        if b == 3: p.cal('a', C['korno'], n, .95, -12); p.cal('a', C['marimba'], n, .7); p.cal('a', C['kutuk'], n, .7, -12); p.cal('a', C['glock'], uzun, .4, 12)
        A = ['D', 'G', 'D', 'D'] if bit else ['D', 'D']
        for i, a in enumerate(A):
            t = i * 4; son = i == len(A) - 1; d = 3.6
            if t > t1 + 1: continue
            q = M.ses(a, 54, 72); g = .5 if bit else .34; p.cal('a', C['vsus'], [(t, d, q[-1], .8), (t, d, q[-2], .7)], g); p.cal('a', C['csus'], [(t, d, kok(a, 43), .9)], g); p.cal('a', C['bpizz'], [(t, 1, kok(a, 38), .9), (t + 2, 1, kok(a, 38) + 7 if kok(a, 38) < 43 else kok(a, 38) - 5, .6)], .7)
            if b == 1: p.cal('a', C['salla'], [(t + j * .5, .2, 0, .9 if j % 2 else .5) for j in range(8)], .5)
            if b == 2: p.cal('a', C['arp'], [(t + j * .5, 1.2, m, .6) for j, m in enumerate(M.ses(a, 50, 76)[:6])], .45)
            if b == 3: p.cal('a', C['dev'], [(t, 1, 0, .8), (t + 2.5, 1, 0, .5)], .55); p.cal('a', C['konga'], [(t + j, .3, 0, .6) for j in (.5, 1.5, 3, 3.5)], .5)
        for j, m in enumerate((62, 66, 69, 74, 78, 81)): p.cal('a', C['arp'], [(t1 + j * .12, 2, m, .8)], .5)
        if bit: p.cal('a', C['zil'], [(t1, 3, 0, .7)], .6); p.cal('a', C['korno'], [(t1, 3, 'D4', .7), (t1, 3, 'F#4', .6)], .5)
        if b == 3: p.cal('a', C['timp'], [(t1, 2, 38, .8)], .6)
    for b in (1, 2, 3):
        P = {}
        for ad, L, olcu, bpm in (('ac', AC, 4, 112), ('bit', BIT, 6, 104)):
            p = Parca(bpm, olcu, tohum=60 + b); calgilar(p, b, L, ad == 'bit'); y = p.bitir(-16.5)['a']; y = kenar(y[:, :n_(11.2 if ad == 'bit' else 6.0)], .001, 1.6); y = sinirla(y, -2)
            wavfile.write(os.path.join(WAV, 'm_ezgi%d_%s.wav' % (b, ad)), SR, y.T.astype(np.float32)); P['ezgi_' + ad] = {'s': round(y.shape[1] / SR, 3), 'b': base64.b64encode(mp3(y, 80)).decode()}; print('ezgi', b, ad, '%.2f sn LUFS %.1f tepe %.2f' % (y.shape[1] / SR, lufs(y), np.abs(y).max()), flush=True)
        yaz_js('muzik_ezgi%d.js' % b, 'SES_EFEKT', P)
if __name__ == '__main__':
    L = sys.argv[1:] or ['dag', 'ezgi']
    if 'dag' in L: dag()
    if 'ezgi' in L: ezgi()
