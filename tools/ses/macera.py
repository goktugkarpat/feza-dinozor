"""3. tur sesleri (SPEC3): yedi macera efektleri -> sesler/efekt.js'e eklenir; uzunboyun ve üçboynuz müzikleri.
python tools/ses/macera.py [efekt] [muzik]    Tamamen sentez; hoparlöre ses çalmaz."""
from yeni import *
ESKI = ['kelebek', 'karpuzAl', 'karpuzYuvarla', 'sapur']

def yumusak(f, s, z, h=(1, .35, .12)):
    return kenar(sum(g * np.sin((i + 1) * faz(f)) for i, g in enumerate(h)) * z, .006, .05)
def gur(s, a, b, tohum): return bp(gurultu(n_(s), tohum), a, b)
def cit(s, tohum, f, d=None): tt = T(s); return kenar(gur(s, f * .6, f * 2.2, tohum) * np.exp(-tt / (d or s / 5)) * .4, .001, .01)
def tok(m, s=.3):  # tahta-ksilofon 'tak'
    y = bos(s); koy(y, blok(hz(m), .12), 0, .8); koy(y, marimba(m - 12, s), 0, .6); return y

def efektler3():
    E = {}
    def e(a, x, L, kb=64): E[a] = (x, L, kb)
    # dev iz notaları: kocaman yumuşak "BOM" + yükselen marimba/çan
    for k, m in enumerate((60, 64, 67, 72)):
        y = bos(1.5); koy(y, davul(hz(m - 24) * 1.0 + 30, 1.0, .25, .12, 200 + k), 0, 1.1); koy(y, marimba(m, .6), .01, .9); koy(y, can(m + 12, 1.3, .4), .03, .35); koy(y, pirilti(.6, 40 + k, adet=5), .15, .2)
        e('izBas%d' % k, y, -16, 80)
    # heykel: merak "hm?" (anne T. rex, yumuşak) ; tek tahta blok ; komik tek kalp "pıt-pıt"
    e('hm', homur([(0, 45, 0), (.08, 45, .8), (.25, 44, .25), (.4, 47, .9), (.75, 56, .8), (.95, 57, 0)], .95, (420, 1000)), -18)
    e('donTik', tok(79, .35), -22)
    y = bos(.7); koy(y, davul(120, .25, .05, 0, 210), 0, 1); koy(y, davul(105, .25, .05, 0, 211), .2, .6); koy(y, blok(520, .08), 0, .1); e('kalpTik', y, -25)
    y = bos(1.3)
    for i, m in enumerate((72, 76, 79, 84)): koy(y, marimba(m, .5), i * .08, .7); koy(y, can(m + 12, .9, .25), i * .08, .3)
    e('iyi', y, -18)
    # gıdık: tırmanıp inen minik notalar + titrek kaz düdüğü
    y = bos(1.9)
    for i in range(14): koy(y, marimba(int((79, 84, 81, 86, 83, 88)[i % 6]), .2), i * .085 + .02 * (i % 2), .55)
    tt = T(1.3); f = zarf([(0, 620), (.6, 900), (1.3, 700)], len(tt)) * (1 + .12 * np.sin(2 * np.pi * 9 * tt)); koy(y, islik(f, 1.3, zarf([(0, 0), (.1, .5), (1.1, .4), (1.3, 0)], len(tt))), .2, .25); e('gidikSes', y, -19)
    # kemik: tahta-ksilofon tıkırtısı (al), fır fır uçuş, 'tak!' kapma, keyifli kıtır kemirme
    y = bos(.7); koy(y, tok(72), 0, 1); koy(y, tok(79), .09, .8); koy(y, tok(84, .4), .18, .7); koy(y, can(84, .4, .12), .2, .25); e('kemikAl', y, -18)
    tt = T(.95); zz = zarf([(0, 0), (.1, 1), (.8, .8), (.95, 0)], len(tt)); don = .5 + .5 * np.sin(faz(zarf([(0, 9), (.95, 15)], len(tt))))
    e('kemikUc', gur(.95, 500, 2200, 220) * zz * don ** 2 * .25 + islik(zarf([(0, 420), (.5, 900), (.95, 520)], len(tt)) * (1 + .1 * don), .95, zz) * .45, -20)
    y = bos(.8); koy(y, blok(260, .12), 0, 1); koy(y, cit(.09, 221, 1800), 0, .6); koy(y, davul(130, .4, .09, .1, 222), .01, .7); koy(y, homur([(0, 50, 0), (.1, 55, 1), (.35, 57, 0)], .35), .2, .55); e('kemikKap', y, -17)
    y = bos(3.0)
    for i in range(8):
        t0 = .04 + i * .34 + float(R.uniform(-.03, .03))
        koy(y, blok(330 + 60 * (i % 3), .07), t0, .7); koy(y, cit(.07, 230 + i, 1600 + 250 * (i % 2)), t0, .6); koy(y, blok(260, .06), t0 + .12, .45); koy(y, cit(.05, 250 + i, 2400), t0 + .13, .35)
        if i % 3 == 1: koy(y, homur([(0, 52, 0), (.08, 56, 1), (.26, 58 + i % 2 * 2, 0)], .26), t0 + .1, .7)
    e('kemikKemir', y, -19)
    # uzunboyun: derin, tatlı, şarkı gibi sesleniş
    s = 2.8; tt = T(s); f = hz(zarf([(0, 48), (.6, 55), (1.3, 53), (1.9, 60), (s, 55)], len(tt))) * (1 + .012 * np.sin(2 * np.pi * 4.5 * tt) * np.clip(tt - .5, 0, 1)); z = zarf([(0, 0), (.45, 1), (1.3, .7), (1.9, 1), (s, 0)], len(tt))
    y = lp(agizli(f, [(zarf([(0, 320), (1.2, 600), (s, 380)], len(tt)), .4, 1.0), (np.full(len(tt), 950), .3, .35)], s, z, 2000), 1800); koy(y, yumusak(f * 2, s, z, (1, .15)), 0, .06)
    w = bos(3.6); koy(w, y, 0); koy(w, lp(y, 900), .33, .25); koy(w, lp(y, 600), .67, .1); e('uzunSes', w, -18, 80)
    # yükselme: rüzgâr + tırmanan arp + parıltı (4.5 sn)
    s = 4.6; tt = T(s); y = bos(s); z = zarf([(0, 0), (1.5, .6), (3.6, 1), (s, 0)], len(tt)); g = gurultu(len(tt), 260)
    for a, b, t1 in ((200, 600, 1.2), (500, 1400, 2.5), (1200, 3000, 3.6)): y += bp(g, a, b) * zarf([(0, 0), (t1, 1), (min(s - .1, t1 + 1.3), .2), (s, 0)], len(tt)) * .09
    for i, m in enumerate((60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91)): koy(y, marimba(m, .5), .2 + i * .27, .2 + .012 * i); koy(y, can(m + 12, .8, .2), .2 + i * .27, .12)
    koy(y, yumusak(zarf([(0, 200), (s, 620)], len(tt)), s, z), 0, .06); koy(y, pirilti(1.2, 41), 3.3, .5); e('yukselRuzgar', y, -18, 80)
    # üçboynuz: neşeli "mmooo-ip!" + dörtnal + yaprak PUF
    s = 1.1; tt = T(s); f = hz(zarf([(0, 48), (.2, 55), (.6, 53), (.75, 52), (.95, 64), (s, 65)], len(tt))) * (1 + .02 * np.sin(2 * np.pi * 7 * tt)); z = zarf([(0, 0), (.08, 1), (.6, .8), (.73, .15), (.82, .8), (1.0, .8), (s, 0)], len(tt))
    e('ucSes', agizli(f, [(zarf([(0, 350), (.3, 650), (.73, 350), (.9, 500), (s, 800)], len(tt)), .35, 1.0), (np.full(len(tt), 1300), .25, .45)], s, z, 3200), -18, 72)
    y = bos(.5)
    for t0, f0, g0 in ((0, 150, .8), (.09, 190, .6), (.18, 130, 1.0)): koy(y, davul(f0, .22, .045, .12, int(270 + t0 * 100)), t0, g0); koy(y, blok(420 + f0, .06), t0, .18)
    e('dortnal', y, -23)
    y = bos(1.4); tt = T(.6); koy(y, lp(gurultu(len(tt), 280), 700) * ad(tt, .012, .1) * .4, 0); koy(y, davul(100, .5, .12, 0, 281), 0, .8)
    for i in range(26): koy(y, cit(.09, 300 + i, float(R.uniform(2200, 5500)), .025), float(R.uniform(.02, .9)) ** 1.5, float(R.uniform(.12, .35)))
    koy(y, can(76, .5, .12), .02, .2); koy(y, can(83, .5, .12), .08, .15); e('puf', y, -18)
    # hep birlikte kükreme: yavru "mik!", Feza "raaar" (çocuk sesi taklidi değil: neşeli kazu), anne gerçek kayıt (kukreme)
    s = .42; tt = T(s); f = hz(zarf([(0, 76), (.07, 84), (.25, 83), (s, 86)], len(tt))); y = bos(.8); koy(y, agizli(f, [(zarf([(0, 1000), (.1, 2200), (s, 1500)], len(tt)), .35, 1.0), (np.full(len(tt), 3200), .2, .3)], s, zarf([(0, 0), (.02, 1), (.25, .7), (s, 0)], len(tt)), 7000), 0); koy(y, can(96, .4, .08), .03, .12); e('kukreYavru', y, -18)
    y = bos(1.3)
    for m, d, g0 in ((64, .95, .8), (71, .9, .35), (76, .85, .2)): koy(y, kazu(m, d, -.05), 0, g0 * .5)
    tt = T(1.0); koy(y, gur(1.0, 500, 1800, 290) * (.5 + .5 * np.sin(2 * np.pi * 26 * tt)) * zarf([(0, 0), (.12, 1), (.7, .7), (1.0, 0)], len(tt)) * .12, 0)
    e('kukreFeza', y * (1 - .25 * (.5 + .5 * np.sin(2 * np.pi * 27 * T(1.3)))), -17)
    # yavruyu susturma: "ha…" (yükselen iki kez) ve minik "hıpşı"
    def yv(s, f0, z, F1, F2, tohum): tt = T(s); return agizli(f0, [(F1, .3, 1.0), (F2, .22, .5)], s, z, 7000)
    for k, m in enumerate((74, 78)):
        s = .5 + .1 * k; tt = T(s); f = hz(zarf([(0, m - 2), (s, m + 3 + k)], len(tt))); y = yv(s, f, zarf([(0, 0), (.12, .5 + .2 * k), (s - .1, 1), (s, 0)], len(tt)), zarf([(0, 800), (s, 1200)], len(tt)), np.full(len(tt), 2500), 0)
        koy(y, gur(s, 1500, 5000, 320 + k) * zarf([(0, 0), (.1, .06), (s, 0)], len(tt)), 0); e('yavruHa%d' % (k + 1), y, -21 + k)
    y = bos(.75); tt = T(.16); koy(y, yv(.16, hz(zarf([(0, 80), (.16, 86)], len(tt))), zarf([(0, 0), (.05, .7), (.16, 0)], len(tt)), np.full(len(tt), 500), np.full(len(tt), 2400), 0), 0)
    tt = T(.3); koy(y, gur(.3, 1800, 7000, 330) * ad(tt, .006, .05) * .22, .2); koy(y, yv(.3, hz(zarf([(0, 90), (.3, 74)], len(tt))), zarf([(0, 0), (.02, 1), (.3, 0)], len(tt)), np.full(len(tt), 420), np.full(len(tt), 2100), 0), .23, .8); e('hipsi', y, -19)
    # pamuk bulut: yumuşak 'pof' + her seferinde bir basamak yükselen nota
    for k, m in enumerate((76, 79, 84)):
        y = bos(1.3); tt = T(.5); koy(y, lp(gurultu(len(tt), 340 + k), 900) * ad(tt, .03, .1) * .3, 0); koy(y, davul(180 + 30 * k, .3, .07, 0, 341), 0, .35); koy(y, can(m, 1.2, .4), .06, .8); koy(y, marimba(m, .5), .06, .5); e('bulut%d' % (k + 1), y, -18)
    # popo kaşıma: komik 'hırt hırt'
    y = bos(.7)
    for t0, up in ((0, 1), (.3, -1)):
        tt = T(.24); z = zarf([(0, 0), (.04, 1), (.2, .7), (.24, 0)], len(tt)); koy(y, gur(.24, 500, 2600, 350 + up) * z * (.5 + .5 * np.abs(np.sin(2 * np.pi * 34 * tt))) * .25 + islik(zarf([(0, 300 - 60 * up), (.24, 300 + 60 * up)], len(tt)), .24, z) * .12, t0)
    e('kasi', y, -22)
    # burna konan kuş tüyü: hafif hışırtı (üç okşayış), kanat/vızıltı yok
    y = bos(1.6)
    for k, (t0, s) in enumerate(((0, .45), (.5, .35), (.95, .5))):
        tt = T(s); z = zarf([(0, 0), (s * .45, 1), (s, 0)], len(tt)); koy(y, lp(gur(s, 2200, 6500, 360 + k), 5500) * z ** 1.5 * .12, t0)
    koy(y, can(91, .5, .12), .55, .12); e('tuy', y, -25)
    # anne-yavru bakışı: tek, sakin ezgi (yavrunun ezgisi, yumuşak flüt)
    y = bos(5.6)
    for t0, m, d in ((0, 74, .5), (.45, 78, .5), (.9, 81, 1.4), (2.25, 79, .5), (2.7, 78, 1.0), (3.7, 74, 1.7)):
        koy(y, flut(m - 12, d), t0, .6); koy(y, marimba(m, .6), t0, .18)
    w = bos(6.2); koy(w, y, 0); koy(w, lp(y, 1800), .28, .2); e('sakinEzgi', w, -22, 72)
    # balonlar: üç minik yumuşak "pop/fış"
    y = bos(1.3)
    for k, t0 in enumerate((0, .27, .56)):
        tt = T(.14); koy(y, np.sin(faz(zarf([(0, 320 + 90 * k), (.05, 800 + 140 * k), (.14, 900 + 140 * k)], len(tt)))) * ad(tt, .004, .03), t0, .7)
        tt = T(.45); koy(y, gur(.45, 1400, 5000, 370 + k) * ad(tt, .05, .11) * .07, t0 + .04); koy(y, can(84 + 4 * k, .5, .1), t0 + .03, .18)
    e('surp_yumurta', y, -20)
    return E

def efekt3():
    K = {}
    for a, (x, L, kb) in efektler3().items():
        x = duzey(kirp(x, -54, .06), L, -2.0); K[a] = {'s': round(len(x) / SR, 3), 'b': base64.b64encode(mp3(x, kb)).decode()}
        print('%s %.1f/%.2f' % (a, lufs(x, True), np.abs(x).max()), end='; ')
    t = open(os.path.join(SES, 'efekt.js'), encoding='utf-8').read(); Y = {a: json.loads(v) for a, v in re.findall(r'P\["(\w+)"\]=(\{.*?\});', t)}; Y.update(K)
    for a in ESKI: Y.pop(a, None)
    yaz_js('efekt.js', 'SES_EFEKT', Y)

def karistir(tema, bpm, olcu, kur, hedef, kbit):
    b = 60 / bpm; N = n_(olcu * 4 * b); K = {k: np.zeros((2, N + n_(4))) for k in 'ab'}
    def k_(kat, x, v, g=1.0, pan=0.0): t = max(0, v * b + float(R.uniform(-.004, .004))); koy(K[kat][0], x, t, g * min(1, 1 - pan)); koy(K[kat][1], x, t, g * min(1, 1 + pan))
    kur(k_, b)
    Y = {}
    for k, v in K.items(): y = v[:, :N].copy(); y[:, :v.shape[1] - N] += v[:, N:]; Y[k] = y
    g = db(hedef - lufs(sum(Y.values()))); P = {}
    for k, v in Y.items():
        x = sinirla(np.tile(v * g, 3), -2, .003, .12)[:, N:2 * N]; p = n_(PAY); x = np.concatenate([x[:, -p:], x, x[:, :p]], 1)
        P['%s_%s' % (tema, k)] = {'t': tema, 's': round(N / SR, 6), 'olcu': round(4 * b, 6), 'b': base64.b64encode(mp3(x, kbit)).decode()}; print(tema, k, 'LUFS %.1f tepe %.2f' % (lufs(v * g), np.abs(x).max()))
    print(tema, 'toplam %.1f tepe %.2f' % (lufs(sum(Y.values()) * g), np.abs(sum(Y.values()) * g).max()))
    yaz_js('muzik_%s.js' % tema, 'SES_MUZIK', P)

def ped(m, s):
    t = T(s); f = hz(m); y = sum(np.sin(faz(f * d * (1 + .004 * np.sin(2 * np.pi * (4.2 + d) * t)))) + .25 * np.sin(2 * faz(f * d)) for d in (.997, 1.003))
    return kenar(y * .4, min(.6, s / 3), min(.8, s / 3))
def flut(m, s):
    t = T(s); f = hz(m) * (1 + .01 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .25) / .3, 0, 1)); y = np.sin(faz(f)) + .18 * np.sin(2 * faz(f)) + .06 * np.sin(3 * faz(f)) + .03 * gur(s, 1500, 5000, 5)
    return kenar(y * np.clip(t / .09, 0, 1), .01, min(.25, s / 3))

def muzik3():
    # uzunboyun: geniş, büyülü (re-lidyen havası), 8 ölçü, 84 bpm. a = yaylı halı + arp; b = tepede geniş ezgi + koro + parıltı
    AK = [(50, (62, 66, 69)), (52, (64, 68, 71)), (47, (62, 66, 71)), (55, (62, 67, 71)), (50, (62, 66, 69)), (52, (64, 68, 71)), (55, (62, 67, 71)), (57, (61, 64, 69))]
    MEL = [(0, 74, 1.5), (1.5, 78, .5), (2, 81, 2), (4, 80, 1.5), (5.5, 81, .5), (6, 83, 2), (8, 81, 1), (9, 78, 1), (10, 74, 2), (12, 79, 3), (15, 76, 1),
           (16, 74, 1.5), (17.5, 78, .5), (18, 86, 2), (20, 85, 1), (21, 83, 1), (22, 80, 2), (24, 83, 2), (26, 81, 2), (28, 76, 2), (30, 73, 2)]
    def uz(k_, b):
        for i, (r, s) in enumerate(AK):
            t = i * 4
            for n, m in enumerate(s): k_('a', ped(m - 12, 4 * b + .7), t, .16, (n - 1) * .5)
            k_('a', ped(r - 12, 4 * b + .5), t, .22)
            for j, q in enumerate((0, 1, 2, 3, 4, 3, 2, 1)): k_('a', marimba((s + (s[0] + 12, s[1] + 12))[q], .6), t + j * .5, .24 if j % 4 == 0 else .16, -.4 + .1 * q)
            for n, m in enumerate(s): k_('b', ped(m + 12, 4 * b + .7), t, .055, (1 - n) * .6)
            k_('b', pirilti(2 * b, 50 + i, 90, 105, 10), t + 2, .16, (-1) ** i * .4); k_('b', davul(75, 1.2, .35, 0, 60 + i), t, .25)
        for v, m, d in MEL: k_('b', flut(m, d * b * 1.05), v, .3, -.1); k_('b', can(m + 12, 1.2, .35), v, .1, .2)
    karistir('uzun', 84, 8, uz, -19, 80)
    # üçboynuz: kırda dörtnal (banco tadında, fa majör), 8 ölçü, 138 bpm. a = bas+dörtnal; b = ıslık-kazu ezgi
    AK2 = [(53, (65, 69, 72)), (53, (65, 69, 72)), (58, (65, 70, 74)), (53, (65, 69, 72)), (50, (65, 69, 74)), (58, (65, 70, 74)), (60, (64, 67, 70)), (53, (65, 69, 72))]
    MEL2 = [(0, 77, .75), (.75, 81, .25), (1, 84, 1), (2, 81, .5), (2.5, 77, 1), (4, 79, .5), (4.5, 81, .5), (5, 77, 1.5), (8, 82, .75), (8.75, 86, .25), (9, 82, 1), (10, 77, 1.5), (12, 81, .5), (12.5, 79, .5), (13, 77, 2),
            (16, 86, 1), (17, 81, .5), (17.5, 84, 1.5), (20, 82, .75), (20.75, 81, .25), (21, 79, 1.5), (24, 76, .5), (24.5, 79, .5), (25, 82, .5), (25.5, 84, 1.5), (28, 81, .5), (28.5, 77, .5), (29, 89, 1.5)]
    def uc(k_, b):
        D1 = davul(105, .4, .1, .1, 70); D2 = davul(170, .2, .05, .2, 71); SAL = [salla(72 + i) for i in range(4)]
        def banco(m): return kenar((marimba(m, .25) * .5 + blok(hz(m), .25) * .35) * np.exp(-T(.25) / .09), .001, .03)
        for i, (r, s) in enumerate(AK2):
            t = i * 4
            for v in range(4):
                k_('a', bas(r - 12 - (0 if v % 2 == 0 else 5) - (12 if r > 56 else 0) + 12 * (r - 17 - (12 if r > 56 else 0) < 33), .25), t + v, .7); k_('a', D1, t + v, .5 if v % 2 == 0 else .3)
                k_('a', D2, t + v + .66, .22, .2); k_('a', D2, t + v + .83, .16, -.2)  # tı-kı-dım
                for j, q in enumerate((0, 2, 1)): k_('a', banco(s[q]), t + v + (0, .5, .75)[j], (.3, .22, .18)[j], -.35)
                k_('a', SAL[v], t + v + .5, .7, .4)
            if i % 2: k_('a', cirp(80 + i), t + 1, .45, .2); k_('a', cirp(81 + i), t + 3, .45, -.2)
        for v, m, d in MEL2: k_('b', kazu(m - 12, d * b * .9), v, .17, .15); k_('b', marimba(m, .3), v, .4, -.15)
    karistir('ucbin', 138, 8, uc, -18.5, 80)

if __name__ == '__main__':
    for a in (sys.argv[1:] or ['efekt', 'muzik']): {'efekt': efekt3, 'muzik': muzik3}[a]()
