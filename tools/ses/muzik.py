"""Özgün müzikler. Tek ana ezgi (re-fa#-la--sol-fa#: 'yavrunun ezgisi') bütün oyunda dolaşır:
keşifte flütle meraklı, kovalamacada kornoyla minör ve hızlı, kaydırakta neşeli, finalde piyano ve yaylıyla sevgi dolu."""
import sys, json
from calgi import *
def seri(t0, L):
    """[(nota|None, süre, [g])] ardışık"""
    t = t0; o = []
    for q in L:
        if q[0]: o.append((t, q[1], q[0]) + tuple(q[2:]))
        t += q[1]
    return o
def B(n, L): return seri((n - 1) * 4, L)          # n. ölçüden başla
AKOR = {'D': ('D', 'F#', 'A'), 'Em': ('E', 'G', 'B'), 'G': ('G', 'B', 'D'), 'A': ('A', 'C#', 'E'), 'Bm': ('B', 'D', 'F#'), 'C': ('C', 'E', 'G'), 'Dm': ('D', 'F', 'A'), 'Bb': ('Bb', 'D', 'F'), 'F': ('F', 'A', 'C'), 'Gm': ('G', 'Bb', 'D'), 'Am': ('A', 'C', 'E'), 'A7': ('A', 'C#', 'E', 'G'), 'F#m': ('F#', 'A', 'C#')}
def pc(n): return NOTA[n[0]] + {'#': 1, 'b': -1}.get(n[1:2], 0)
def ses(akor, alt, ust):
    """akorun alt-üst (midi) arasındaki bütün sesleri"""
    P = {pc(n) % 12 for n in AKOR[akor]}; return [m for m in range(alt, ust + 1) if m % 12 in P]
def kok(akor, alt): r = pc(AKOR[akor][0]) % 12; return next(m for m in range(alt, alt + 12) if m % 12 == r)
S = 'Strings/'; VP = 'VSCO 1 Percussion/'
def takim():
    yum_ = lambda x: peq(lp(x, 9000, 2), 3000, -2, .8); C = {}
    C['marimba'] = Calgi('Percussion/Marimba', r'Outrigger_(?P<n>[A-G]#?\d)_loud', 1.9, -.25, .22, birak=9)
    C['glock'] = Calgi('Percussion/Glock', r'medium_(?P<n>[A-G]#?\d)', .30, .35, .4, esle=12, birak=9); C['ksilo'] = Calgi('Percussion/Xylo', r'_(?P<n>[A-G]#?\d)_', .45, .25, .25, birak=9) if any(re.search(r'_[A-G]#?\d_', f) for f in os.listdir(V + '/Percussion/Xylo')) else C['marimba']
    C['cpizz'] = Calgi(S + 'Cello Section/pizzT', r'pizzT_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.6, .2, .25, birak=9); C['bpizz'] = Calgi(S + 'Solo Contrabass/Pizz', r'Pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.6, .1, .18, birak=9)
    C['vpizz'] = Calgi(S + 'Viola Section/pizz', r'pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.4, .1, .28, birak=9); C['kpizz'] = Calgi(S + 'Violin Section/Pizz', r'Pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.3, -.3, .3, birak=9)
    C['cspic'] = Calgi(S + 'Cello Section/spic', r'spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.35, .25, .22, birak=9); C['bspic'] = Calgi(S + 'Solo Contrabass/Spic', r'Spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .95, .1, .2, birak=9)
    C['vspic'] = Calgi(S + 'Viola Section/spic', r'spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1.15, .05, .25, birak=9); C['kspic'] = Calgi(S + 'Violin Section/Spic', r'Spic_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .8, -.35, .28, birak=9)
    C['csus'] = Calgi(S + 'Cello Section/susvib', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .8, .25, .35, True, .06, birak=.35, eq=yum_); C['vsus'] = Calgi(S + 'Viola Section/susvib', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .7, .05, .35, True, .06, birak=.35, eq=yum_)
    C['ksus'] = Calgi(S + 'Violin Section/susVib', r'susVib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .7, -.3, .38, True, .06, birak=.35, eq=yum_); C['arp'] = Calgi(S + 'Harp', r'KSHarp_(?P<n>[A-G]#?\d)', 1.2, -.4, .35, birak=9)
    C['flut'] = Calgi('Woodwinds/Flute/susvib', r'_(?P<n>[A-G]#?\d)_v?(?P<v>\d)?', .85, -.12, .35, True, .04, birak=.14); C['flutk'] = Calgi('Woodwinds/Flute/stac', r'_(?P<n>[A-G]#?\d)_v?(?P<v>\d)?', .8, -.12, .3, birak=.2)
    C['klar'] = Calgi('Woodwinds/Clarinet/susLong', r'_(?P<n>[A-G]#?\d)_v?(?P<v>\d)?', .75, .18, .3, True, .04, birak=.14); C['klark'] = Calgi('Woodwinds/Clarinet/stac', r'_(?P<n>[A-G]#?\d)_v?(?P<v>\d)?', .75, .18, .3, birak=.2)
    C['fagot'] = Calgi('Woodwinds/Bassoon/stac', r'_(?P<n>[A-G]#?\d)_v?(?P<v>\d)?', .85, .3, .25, birak=.25); C['korno'] = Calgi('Brass/F Horn/sus', r'sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .95, -.2, .42, True, .05, birak=.2, eq=lambda x: lp(x, 5500, 2)); C['kornok'] = Calgi('Brass/F Horn/stac', r'_(?P<n>[A-G]#?\d)_v(?P<v>\d)', .9, -.2, .35, birak=.3)
    C['piyano'] = Calgi('Keys/Upright Nr1', r'UR1_(?P<n>[A-G]#?\d)_(?P<v>pp|mf)', .9, -.05, .28, birak=1.2, eq=lambda x: lp(x, 7000, 2))
    d = VP + 'drums/'; e = d + 'other/ethnic/'
    C['dev'] = Vurmali([e + 'giant/mallet/EthnicLargeMallet_hit_%s.wav' % k for k in ('f_1', 'ff_1', 'ff_2', 'mf_1')], 2.4, .0, .22); C['devel'] = Vurmali([e + 'giant/hand/EthnicLargeHand_hit_%s.wav' % k for k in ('f_1', 'f_2', 'f_4', 'mp_1', 'mp_2')], 1.5, -.15, .2)
    C['tom'] = Vurmali([d + 'tenor/tenor_lower/tenor_%s.wav' % k for k in ('f_1', 'f_2', 'mf_1', 'mf_2', 'mf_3')], 1.5, .25, .2); C['gran'] = Vurmali([d + 'bass/bdrum_f_1.wav', d + 'bass/bdrum_f_2.wav', d + 'bass/bdrum_ff_1.wav'], 2.0, 0, .2); C['kalp'] = Vurmali([d + 'bass/bdrum_muted_mp_1.wav', d + 'bass/bdrum_muted_mp_2.wav'], .9, 0, .12, sure=.6, eq=lambda x: peq(lp(x, 420, 2), 110, 5, .9))
    C['konga'] = Vurmali([e + 'congo/open/ethnicLowOpen_hit_f_%d.wav' % k for k in (1, 2, 3, 4)], 1.0, .35, .18, sure=.8); C['kongay'] = Vurmali([e + 'congo/open/ethnicHighOpen_hit_f_%d.wav' % k for k in (1, 2)], .36, .4, .18, sure=.8); C['bongo'] = Vurmali([d + 'other/Bongos/HighBongo1.wav', d + 'other/Bongos/HighBongo2.wav'], .6, -.4, .18, sure=.6)
    C['salla'] = Vurmali([VP + "varWood/Camo's Shaker/shake%d.wav" % k for k in range(1, 9)], .34, .45, .12, sure=.3); C['tik'] = Vurmali([VP + 'varWood/wood_click_mp.wav', VP + 'varWood/wood_click2_mp.wav', VP + 'varWood/wood_click3.wav'], .4, -.45, .25, sure=.4); C['tef'] = Vurmali([VP + 'varWood/tambourine_down_%d.wav' % k for k in (2, 3, 4)], .34, .4, .2, sure=.5)
    C['zil'] = Vurmali([VP + 'varMetal/Cymbals/susp/susp_hit_softmall_f.wav'], .3, -.3, .25, sure=4, eq=lambda x: lp(x, 7500, 2)); C['zilk'] = Vurmali([VP + 'varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc.wav'], .3, -.2, .25, sure=3.6, eq=lambda x: lp(x, 7500, 2)); C['ucgen'] = Vurmali([VP + 'varMetal/triangle/1/' + sorted(os.listdir(os.path.join(V, VP, 'varMetal/triangle/1')))[0]], .10, .5, .3, sure=2.5)
    return C
# ------ ana ezgi (re majör) ------
EZGI = [('D5', .5), ('F#5', .5), ('A5', 1.5), ('G5', .5), ('F#5', 1), ('E5', 1.5), ('D5', .5), ('B4', 2), ('D5', .5), ('F#5', .5), ('A5', 1.5), ('B5', .5), ('A5', 1), ('E5', 3), (None, 1),
        ('G5', .5), ('B5', .5), ('D6', 1.5), ('C#6', .5), ('B5', 1), ('A5', 1.5), ('F#5', .5), ('D5', 2), ('E5', .5), ('F#5', .5), ('G5', 1), ('B4', 1), ('C#5', 1), ('D5', 3), (None, 1)]
EZGI2 = [('E5', 1), ('G5', 1), ('C6', 1.5), ('B5', .5), ('B5', 1), ('G5', 1), ('D5', 2), ('E5', .5), ('F#5', .5), ('G5', 1), ('B5', 1.5), ('A5', .5), ('A5', 1.5), ('C#6', .5), ('E5', 2),
         ('F#5', 1), ('D5', 1), ('B5', 1.5), ('A5', .5), ('G5', 1), ('D5', 1), ('B4', 2), ('G5', .5), ('F#5', .5), ('E5', 1), ('C#5', .5), ('E5', .5), ('A4', 1), ('D5', 3), (None, 1)]
AK1 = ['D', 'G', 'D', 'A', 'G', 'Bm', ('Em', 'A'), 'D']; AK2 = ['C', 'G', 'Em', 'A', 'Bm', 'G', ('Em', 'A'), 'D']
def yari(ak): return ak if isinstance(ak, tuple) else (ak, ak)

def kesif(C):
    p = Parca(108, 16, tohum=5); A = AK1 + AK2
    for i, a in enumerate(A):
        for y, k in enumerate(yari(a)):
            t = i * 4 + y * 2; q = ses(k, 57, 76); m = [q[0], q[2], q[1], q[3 % len(q)]] if (i + y) % 2 else [q[1], q[3 % len(q)], q[2], q[4 % len(q)]]
            for j, n in enumerate(m):
                if not (j == 0 and y == 1 and i % 2): p.cal('a', C['marimba'], [(t + j * .5, .5, n, [1, .62, .8, .62][j])], .62)
            r = kok(k, 38); p.cal('a', C['bpizz'], [(t, 1, r, 1)] + ([(t + 1.5, .5, r + 7 if r + 7 < 50 else r - 5, .6)] if y else []), .75); p.cal('a', C['cpizz'], [(t, 1, r + 12, .7)], .6)
            v = ses(k, 60, 72)[-3:]; p.cal('a', C['vpizz'], [(t + 1, .5, n, .75) for n in v[:2]], .5)
        p.cal('a', C['salla'], [(i * 4 + j * .5, .2, 0, 1 if j % 2 else .45) for j in range(8)], .55); p.cal('a', C['tik'], [(i * 4 + 3.5, .2, 0, .8)] if i % 2 else [(i * 4 + 1.5, .2, 0, .6), (i * 4 + 2.75, .2, 0, .4)], .55)
    p.cal('b', C['flut'], B(1, EZGI), .98); p.cal('b', C['kpizz'], B(1, EZGI), .5); p.cal('b', C['flutk'], [(3.5 + 4 * i, .25, n, g) for i, n, g in ((3, 'E5', .7), (3, 'A5', .8), (7, 'A5', .7))] + [(14, .25, 'C#6', .7), (14.5, .25, 'E6', .8), (15, .25, 'C#6', .6), (30, .25, 'F#5', .7), (30.5, .25, 'A5', .8), (31, .25, 'D6', .8)], .6); p.cal('b', C['klar'], B(9, EZGI2), .85, -12); p.cal('b', C['flut'], [(t, d, m, .7) for t, d, m in [q[:3] for q in B(13, EZGI2[15:])]], .55)
    p.cal('b', C['glock'], [(q[0], q[1], q[2], .8) for q in B(1, EZGI) if q[1] >= 1.5], .45, 12)
    for i, a in enumerate(A):
        for y, k in enumerate(yari(a) if isinstance(a, tuple) else (a,)):
            d = 2 if isinstance(a, tuple) else 4; t = i * 4 + y * 2; q = ses(k, 55, 70); p.cal('b', C['vsus'], [(t, d, q[-1], .8), (t, d, q[-2], .7)], .08); p.cal('b', C['csus'], [(t, d, kok(k, 43), .8)], .08)
        if i >= 8: q = ses(yari(a)[0], 62, 86); p.cal('b', C['arp'], [(i * 4 + j * .5, 1, n, .9 - .05 * j) for j, n in enumerate(q[:6])], .42)
    return p, {'a': 'kesif_a', 'b': 'kesif_b'}, -20

def kovala(C):
    p = Parca(132, 24, tohum=7); A = ['Dm', 'Dm', 'C', 'C', 'Bb', 'C', 'Dm', 'A', 'F', 'C', 'G', 'Dm', 'Bb', 'F', 'C', 'A', 'D', 'C', 'G', 'D', 'Bb', 'C', 'D', 'A7']
    for i, a in enumerate(A):
        t = i * 4; r = kok(a, 38); son = i % 8 == 7
        # 1: davul + bas (koşan ayaklar)
        p.cal('1', C['dev'], [(t, 1, 0, 1), (t + 1.5, 1, 0, .62), (t + 2.5, 1, 0, .72)] + ([(t + 3.5, 1, 0, .6)] if i % 2 else []), .9); p.cal('1', C['tom'], [(t + j * .25, .2, 0, [.8, .3, .4, .3, .6, .3, .75, .35, .5, .3, .7, .35, .85, .4, .5, .45][j]) for j in range(16)], .5); p.cal('1', C['devel'], [(t + 1, 1, 0, .8), (t + 3, 1, 0, .85)] + [(t + j, .5, 0, .35) for j in (.5, 2, 2.75)], .6)
        p.cal('1', C['salla'], [(t + j * .5, .2, 0, 1 if j % 2 else .5) for j in range(8)], .6); p.cal('1', C['bspic'], [(t + j, .5, r + o, g) for j, o, g in ((0, 0, 1), (.5, 0, .5), (1.5, 0, .8), (2, 12, .8), (3, 7, .8), (3.5, 7, .55))], .85); p.cal('1', C['cspic'], [(t + j, .4, r + 12, g) for j, g in ((0, .9), (.5, .45), (1, .5), (1.5, .8), (2, .5), (2.5, .5), (3, .85), (3.5, .5))], .55)
        # 2: yaylı motor 3+3+2, konga
        q = ses(a, 50, 66); f = [q[0], q[1], q[2], q[0], q[1], q[2], q[1], q[2]]; p.cal('2', C['cspic'], [(t + j * .5, .4, n, 1 if j in (0, 3, 6) else .6) for j, n in enumerate(f)], .72); p.cal('2', C['bspic'], [(t + j, .4, r, g) for j, g in ((0, 1), (1.5, .8), (3, .8))], .7)
        q = ses(a, 60, 76); p.cal('2', C['vspic'], [(t + j * .5, .3, q[1 + (j in (3, 4, 5))], 1 if j in (0, 3, 6) else .5) for j in range(8)], .6); p.cal('2', C['vspic'], [(t + j * .5 + .25, .2, q[1 + (j in (3, 4, 5))], .45) for j in (1, 4, 7)], .5)
        p.cal('2', C['konga'], [(t + j, .3, 0, g) for j, g in ((0, .7), (.75, .5), (1.5, .8), (2.5, .5), (3, .8))], .65); p.cal('2', C['bongo'], [(t + j, .2, 0, g) for j, g in ((.5, .6), (1, .4), (1.25, .35), (2, .6), (2.75, .4), (3.5, .7), (3.75, .45))], .62)
        # 3: büyük davul, zil, kısa korno vuruşları
        q = ses(a, 55, 70); p.cal('3', C['kornok'], [(t + j, .3, n, g) for j, g in ((0, .9), (1.5, .75)) + (((3, .8),) if i % 2 else ()) for n in q[:2]] if i < 8 or i >= 16 else [], .6)
        p.cal('3', C['gran'], [(t, 1, 0, 1)] + ([(t + 2.5, 1, 0, .6)] if i % 2 else []), .7); p.cal('3', C['tom'], ([(t + 2 + j * .25, .3, 0, .45 + .07 * j) for j in range(8)] if son else [(t + 3.5, .3, 0, .6), (t + 3.75, .3, 0, .5)] if i % 4 == 3 else []), .7)
        if i % 8 == 0: p.cal('3', C['zil'], [(t, 4, 0, .9)], .7)
        q = ses(a, 69, 84); p.cal('3', C['kspic'], [(t + j * .5, .3, q[(j * 2) % 3], .9 if j in (0, 3, 6) else .5) for j in range(8)] if i < 16 else [], .5)
    kor = B(1, [('D4', .5), ('F4', .5), ('A4', 1.5), ('G4', .5), ('F4', 1), ('E4', 1.5), ('D4', .5), ('A3', 2), ('E4', .5), ('G4', .5), ('C5', 1.5), ('B4', .5), ('G4', 1), ('G4', 3), (None, 1), ('D4', .5), ('F4', .5), ('Bb4', 1.5), ('A4', .5), ('F4', 1), ('G4', 1.5), ('E4', .5), ('G4', 2), ('A4', 1), ('F4', 1), ('D4', 1), ('F4', 1), ('E4', 2), ('C#4', 1), (None, 1)])
    kor2 = B(9, [('A4', 2), ('C5', 2), ('G4', 3), ('E4', 1), ('B4', 2), ('D5', 2), ('A4', 3.5), (None, .5), ('D5', 1.5), ('C5', .5), ('Bb4', 2), ('A4', 2), ('C5', 2), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 1), ('E4', 2), ('C#4', 1.5), (None, .5)])
    zafer = B(17, [('D5', .5), ('F#5', .5), ('A5', 1.5), ('G5', .5), ('F#5', 1), ('E5', 1.5), ('D5', .5), ('E5', 2), ('D5', .5), ('G5', .5), ('B5', 1.5), ('A5', .5), ('G5', 1), ('A5', 3.5), (None, .5), ('Bb5', 1), ('F5', 1), ('D5', 2), ('E5', 1), ('G5', 1), ('C6', 2), ('A5', 1.5), ('F#5', .5), ('D5', 2), ('E5', 1), ('G5', 1), ('C#5', 1.5), (None, .5)])
    p.cal('3', C['korno'], kor + kor2, .9); p.cal('3', C['ksus'], zafer, .72); p.cal('3', C['korno'], zafer, .6, -12); p.cal('3', C['ksus'], [q for q in kor2], .45, 12); p.cal('3', C['vsus'], [q for q in kor2], .4)
    return p, {'1': 'kovala_1', '2': 'kovala_2', '3': 'kovala_3'}, -17.5

def gizli(C):
    p = Parca(84, 12, tohum=9)
    # parmak ucunda: seyrek pizzicato + fagot cevabı (muzip, korkutucu değil)
    L = [(0, 'D3'), (1, 'F3'), (2, 'A3'), (2.5, 'G#3'), (3, 'A3'), (5, 'Bb3'), (5.5, 'A3'), (6.5, 'F3'), (8, 'G3'), (9, 'Bb3'), (10, 'D4'), (10.5, 'C#4'), (11, 'D4'), (13, 'E4'), (13.5, 'C#4'), (14.5, 'A3')]
    for k in range(3): p.cal('a', C['cpizz'], [(t + k * 16, .5, n, .9 if t % 1 == 0 else .7) for t, n in L if not (k == 2 and t > 9)], .55); p.cal('a', C['vpizz'], [(t + k * 16, .5, n, .55) for t, n in L if k == 1], .5, 12)
    p.cal('a', C['cpizz'], [(42, .5, 'E3'), (43, .5, 'A3'), (44, .5, 'D3'), (46.5, .4, 'A3', .6), (47, .4, 'C#4', .6)], .55)
    for k in range(3): p.cal('a', C['fagot'], [(k * 16 + t, .4, n, g) for t, n, g in ((3.5, 'D3', .5), (7, 'A2', .8), (7.5, 'D3', .8), (15, 'A2', .7), (15.5, 'A2', .5)) if not (k == 2 and t > 14)], .5)
    p.cal('a', C['tik'], [(i * 2 + 1.5, .2, 0, .6 + .3 * (i % 3 == 0)) for i in range(24)], .5); p.cal('a', C['klark'], [(20, .4, 'F4'), (20.5, .4, 'E4', .7), (21, .4, 'D4', .8), (36.5, .4, 'A4', .7), (37, .4, 'F4', .8), (37.5, .4, 'D4', .7)], .45); p.cal('a', C['arp'], [(31, 2, 'A5', .5), (47, 2, 'D6', .4)], .35)
    # kalp: tık-tık … yumuşak
    for i in range(24): p.cal('b', C['kalp'], [(i * 2, .4, 0, 1), (i * 2 + .42, .4, 0, .66)], .75, oynak=.004)
    for i, (a, u) in enumerate((('Dm', 8), ('Gm', 4), ('A', 4), ('Dm', 8), ('Bb', 4), ('A', 4), ('Dm', 8), ('Gm', 4), ('A', 4))): t = sum((8, 4, 4, 8, 4, 4, 8, 4, 4)[:i]); p.cal('b', C['csus'], [(t, u, kok(a, 45), .8), (t, u, ses(a, 52, 64)[1], .5)], .10)
    return p, {'a': 'gizli_a', 'b': 'gizli_b'}, -22

def kaydirak(C):
    p = Parca(152, 16, tohum=11); A = ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'C', 'G', 'Am', 'Em', 'C', 'G', 'D', 'D']
    mel = B(1, [('D6', .5), ('B5', .5), ('G5', .5), ('B5', .5), ('D6', 1), ('G6', 1), ('F#6', .5), ('E6', .5), ('D6', .5), ('C#6', .5), ('D6', 2), ('B5', .5), ('G5', .5), ('E5', .5), ('G5', .5), ('B5', 1), ('E6', 1), ('D6', .5), ('C6', .5), ('B5', .5), ('A5', .5), ('G5', 2),
                ('D6', .5), ('B5', .5), ('G5', .5), ('B5', .5), ('D6', 1), ('G6', 1), ('F#6', .5), ('E6', .5), ('D6', .5), ('E6', .5), ('F#6', 2), ('G6', .5), ('E6', .5), ('C6', .5), ('E6', .5), ('G6', 1), ('E6', 1), ('F#6', .5), ('E6', .5), ('D6', .5), ('C6', .5), ('A5', 2)])
    mel2 = B(9, [('E6', 1.5), ('D6', .5), ('C6', 1), ('E6', 1), ('D6', 1.5), ('B5', .5), ('G5', 2), ('C6', 1.5), ('B5', .5), ('A5', 1), ('C6', 1), ('B5', 1.5), ('G5', .5), ('E5', 2), ('E5', .5), ('G5', .5), ('C6', .5), ('E6', .5), ('G6', 1), ('E6', 1), ('D6', .5), ('B5', .5), ('G5', .5), ('B5', .5), ('D6', 2),
                 ('F#6', .5), ('E6', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('A5', .5), ('G5', .5), ('F#5', .5), ('D5', .5), ('E5', .5), ('F#5', .5), ('G5', .5), ('A5', .5), ('B5', .5), ('C6', .5), ('C#6', .5)])
    p.cal('a', C['flutk'], [q for q in mel + mel2 if q[1] <= .5], .7); p.cal('a', C['flut'], [q for q in mel + mel2 if q[1] > .5], .62); p.cal('a', C['ksilo'], mel, .5); p.cal('a', C['glock'], [q for q in mel2 if q[1] >= 1], .5, 0); p.cal('a', C['kpizz'], mel2, .5, -12)
    for i, a in enumerate(A):
        t = i * 4; r = kok(a, 38); q = ses(a, 60, 74); p.cal('a', C['bpizz'], [(t, .5, r, 1), (t + 2, .5, r + 7 if r < 43 else r - 5, .85)] + ([(t + 3.5, .5, r, .5)] if i % 2 else []), .85); p.cal('a', C['cpizz'], [(t, .5, r + 12, .8), (t + 2, .5, r + 12, .7)], .6)
        p.cal('a', C['vspic'], [(t + j, .3, n, .85) for j in (1, 3) for n in q[1:3]], .55); p.cal('a', C['kspic'], [(t + j, .3, n, .6) for j in (1, 1.5, 3, 3.5) for n in ses(a, 67, 79)[1:3]], .42)
        p.cal('a', C['tef'], [(t + 1, .3, 0, 1), (t + 3, .3, 0, 1), (t + 3.5, .3, 0, .5)], .7); p.cal('a', C['salla'], [(t + j * .5, .2, 0, .9 if j % 2 else .5) for j in range(8)], .6); p.cal('a', C['devel'], [(t, .5, 0, .8), (t + 1.5, .5, 0, .45), (t + 2, .5, 0, .7)], .6); p.cal('a', C['konga'], [(t + 1, .3, 0, .6), (t + 2.5, .3, 0, .6), (t + 3, .3, 0, .7)], .55)
        p.cal('a', C['marimba'], [(t + j * .5, .4, ses(a, 55, 71)[[0, 2, 1, 2, 0, 2, 1, 3][j] % 4], .7) for j in range(8)], .42)
    p.cal('a', C['zil'], [(0, 4, 0, .7), (32, 4, 0, .7)], .55); p.cal('a', C['ucgen'], [(i * 8 + 7, 1, 0, .8) for i in range(8)], .7)
    p.cal('a', C['arp'], [(32 + j * .125, 1, n, .7) for j, n in enumerate(ses('C', 55, 96)[:16])], .5); return p, {'a': 'kaydirak_a'}, -18

def final(C):
    p = Parca(76, 16, tohum=13); A = AK1 + AK2
    p.cal('a', C['piyano'], [(t, d, m, g) for t, d, m, g in [(q[0], q[1] + .4, q[2], 1) for q in B(1, EZGI)]], .62)
    p.cal('a', C['ksus'], B(9, EZGI2), .6); p.cal('a', C['csus'], B(9, EZGI2), .5, -24); p.cal('a', C['flut'], B(15, EZGI2[22:]), .45); p.cal('a', C['glock'], [q for q in B(9, EZGI2) if q[1] >= 1.5], .3, 12)
    p.cal('a', C['korno'], [(16, 2.5, 'D4', .6), (18.5, 1.5, 'D4', .5), (20, 4, 'F#4', .6), (24, 2, 'E4', .5), (26, 2, 'G4', .5), (28, 4, 'F#4', .6)], .38)
    for i, a in enumerate(A):
        ik = isinstance(a, tuple); g = .30 if i < 4 else .42 if i < 8 else .55
        for y, k in enumerate(yari(a)):
            t = i * 4 + y * 2; q = ses(k, 50, 74); w = [q[0], q[2], q[3], q[4 % len(q)]] if i < 8 else [q[0], q[1], q[3], q[2]]; p.cal('a', C['piyano'], [(t + j * .5, 1.2, n, [.8, .55, .6, .5][j]) for j, n in enumerate(w)], .5); p.cal('a', C['piyano'], [(t, 2, kok(k, 36), .7)] if y == 0 or ik else [], .5)
            if y == 0 or ik: d = 2 if ik else 4; s = ses(k, 54, 72); p.cal('a', C['vsus'], [(t, d, s[-1], .9), (t, d, s[-2], .8)], g); p.cal('a', C['csus'], [(t, d, kok(k, 40), .9)] + ([(t, d, kok(k, 40) + 7, .6)] if i < 8 else []), g); p.cal('a', C['bpizz'], [(t, 1, kok(k, 38), .8)] if i >= 8 else [], .6)
        if i >= 8: q = ses(yari(a)[0], 62, 90); p.cal('a', C['arp'], [(i * 4 + j * .5, 1.5, n, .85 - .04 * j) for j, n in enumerate((q[0], q[2], q[4], q[6 % len(q)], q[4], q[3], q[2], q[1]))], .45)
    return p, {'a': 'final_a'}, -19
if __name__ == '__main__':
    C = takim(); print('akort:', {k: (c.kay, [float(round(f, 1)) for f in c.fark][:4]) for k, c in C.items() if isinstance(c, Calgi)}); ist = sys.argv[1:] or ['kesif', 'kovala', 'gizli', 'kaydirak', 'final']; yol = os.path.join(ATOLYE, 'muzik.json'); J = json.load(open(yol)) if os.path.exists(yol) else {}
    for ad in ist:
        p, K, h = globals()[ad](C); Y = p.bitir(h); T = sum(Y.values()); L = [('toplam ' + ad, T)] + [(K[k], v) for k, v in Y.items()]; tayf('muzik_%s.png' % ad, L, 10000, 2)
        for k, v in Y.items(): yaz('m_' + K[k], v)
        yaz('_toplam_' + ad, T); J[ad] = {'sure': round(p.N / SR, 6), 'olcu': p.b * p.vur, 'katman': list(K.values()), 'kbit': 112}; print(ad, '%.1f sn' % p.sure, ' '.join('%s %.1f LUFS tepe %.2f' % (a, lufs(x), abs(x).max()) for a, x in L), flush=True)
    json.dump(J, open(yol, 'w'), indent=1)
