"""Yavru uzaktan okunsun: baş ~%16 büyür, gözler ayrıca ~%10. yavru_boya.py'den SONRA çalışır (boya her seferinde özgün dosyadan başlar)."""
from ortak import *
g = oku('yavru'); g.bin = bytearray(g.bin); j = g.json
J = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; dug = {n.get('name'): i for i, n in enumerate(j['nodes'])}
anne = {c: i for i, n in enumerate(j['nodes']) for c in n.get('children', [])}
def dunya(i):
    p = np.zeros(3)
    while True:
        p = p + np.array(j['nodes'][i].get('translation', [0, 0, 0]));
        if i not in anne: return p
        i = anne[i]
M = dunya(dug['bas']); K = 1.16; BAS = [J.index(a) for a in ('bas', 'cene', 'kapak_L', 'kapak_R')]
def yaz_acc(i, veri):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = veri.shape[1] * veri.dtype.itemsize; st = v.get('byteStride') or n
    for k in range(len(veri)): g.bin[o + k * st:o + k * st + n] = veri[k].tobytes()
    if 'min' in a: a['min'] = veri.min(0).tolist(); a['max'] = veri.max(0).tolist()
G = prim(g, 0, 1); gm = [G['POSITION'][G['POSITION'][:, 0] * s > 0].mean(0) for s in (-1, 1)]
for mi in (0, 1):
    pr = j['meshes'][0]['primitives'][mi]; P = acc(g, pr['attributes']['POSITION']).astype(np.float32); Jn = acc(g, pr['attributes']['JOINTS_0']); W = acc(g, pr['attributes']['WEIGHTS_0']).astype(np.float32)
    W = W / np.maximum(W.sum(1, keepdims=True), 1e-6); w = (W * np.isin(Jn, BAS)).sum(1)
    Y = P.copy()
    if mi == 1:
        for c in gm:
            m = P[:, 0] * c[0] > 0; Y[m] = c + (P[m] - c) * 1.10
    else:
        lids = (W * np.isin(Jn, BAS[2:])).sum(1) > .5
        for c in gm:
            m = lids & (P[:, 0] * c[0] > 0); Y[m] = c + (P[m] - c) * 1.10
        # göz çevresi: büyüyen göze yer açılır
        for c in gm:
            d = np.linalg.norm(Y - c, axis=1); t = np.clip((.050 - d) / .022, 0, 1) * ~lids; Y += ((Y - c) * .09 * t[:, None]).astype(np.float32)
    Y = (M + (Y - M) * (1 + (K - 1) * w[:, None])).astype(np.float32)
    yaz_acc(pr['attributes']['POSITION'], Y)
# çocuk kemikler ve ters bağlama matrisleri de aynı ölçekte
for a in ('cene', 'kapak_L', 'kapak_R'):
    n = j['nodes'][dug[a]]; n['translation'] = (np.array(n['translation']) * K).tolist()
i = j['skins'][0]['inverseBindMatrices']; ib = acc(g, i).astype(np.float32)
for a in ('cene', 'kapak_L', 'kapak_R'):
    k = J.index(a); t = ib[k, 12:15].astype(float); w0 = -t; ib[k, 12:15] = -(M + (w0 - M) * K)
yaz_acc(i, ib)
# kapali goz: kapagin ustune murekkep renginde yukari kivrik "mutlu goz" yayi (ayni parcaya eklenir, ek cizim yok)
pr = j['meshes'][0]['primitives'][0]; A = prim(g, 0, 0); P = A['POSITION'].astype(float); T = A['idx']
def don_(v, eks, aci): return v * np.cos(aci) + np.cross(eks, v) * np.sin(aci) + np.outer(v @ eks, eks) * (1 - np.cos(aci))
EK = {k: [] for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', 'JOINTS_0', 'WEIGHTS_0')}; ind = []; n0 = len(P); KAPAK = 1.88
uv = np.array([540 / 1024, 1014 / 1024], np.float32); assert not ((np.abs(A['TEXCOORD_0'] * 1024 - [540, 1014]) < 13).all(1)).any()
for ad_, yan in (('kapak_L', 1), ('kapak_R', -1)):
    k = J.index(ad_); piv = -ib[k, 12:15].astype(float); eks = np.array([.7817, 0, -.6213 * yan]); eks /= np.linalg.norm(eks); d0 = np.array([.6213 * yan, 0, .7817]); up = np.array([0, 1., 0])
    kap = (A['JOINTS_0'][:, 0] == k) & (A['WEIGHTS_0'][:, 0] > .5); C = piv + don_(P - piv, eks, KAPAK); tri = C[T[kap[T].all(1)]]
    e1 = tri[:, 1] - tri[:, 0]; e2 = tri[:, 2] - tri[:, 0]; R0 = np.median(np.linalg.norm(C[kap] - piv, axis=1))
    def yaricap(d):
        h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-12; f = np.where(ok, 1 / np.where(ok, det, 1), 0); s_ = piv - tri[:, 0]; u_ = f * (s_ * h).sum(1); q = np.cross(s_, e1); v_ = f * (q @ d); t = f * (e2 * q).sum(1)
        m = ok & (u_ >= -1e-6) & (v_ >= -1e-6) & (u_ + v_ <= 1 + 1e-6) & (t > 0); return (t[m].max(), True) if m.any() else (R0, False)
    N_ = 14; vur = 0; bas_ = n0 + len(EK['POSITION'])
    for i in range(N_ + 1):
        s_ = i / N_ * 2 - 1; az = s_ * .62; e = -.22 + .36 * (1 - s_ * s_); w = .085 * (1 - .55 * s_ ** 4)
        for yn in (-1, 1):
            el = e + yn * w; d = np.cos(el) * (np.cos(az) * d0 + np.sin(az) * eks) + np.sin(el) * up; r, v = yaricap(d); vur += v
            EK['POSITION'].append(piv + don_((d * (r + .0016))[None], eks, -KAPAK)[0]); EK['NORMAL'].append(don_(d[None], eks, -KAPAK)[0])
            EK['TEXCOORD_0'].append(uv); EK['COLOR_0'].append([1, 1, 1, 1]); EK['JOINTS_0'].append([k, 0, 0, 0]); EK['WEIGHTS_0'].append([1, 0, 0, 0])
    for i in range(N_):
        a_, b_, c_, d_ = (bas_ + 2 * i + x for x in (0, 1, 2, 3))
        for t3 in ((a_, c_, b_), (b_, c_, d_)):
            q = [np.array(EK['POSITION'][x - n0]) for x in t3]; dis = np.cross(q[1] - q[0], q[2] - q[0]) @ EK['NORMAL'][t3[0] - n0]
            ind.append(t3 if dis > 0 else t3[::-1])
    print(ad_, 'piv', piv.round(3).tolist(), 'R', round(float(R0), 4), 'isabet', vur, '/', 2 * (N_ + 1))
def degis(i, yeni):
    a = j['accessors'][i]; bv = a['bufferView']; assert sum(x['bufferView'] == bv for x in j['accessors']) == 1
    g.yeni[bv] = yeni.tobytes(); a['count'] = len(yeni); a['byteOffset'] = 0; j['bufferViews'][bv].pop('byteStride', None); j['bufferViews'][bv]['byteLength'] = yeni.nbytes
    if 'min' in a: a['min'] = np.atleast_1d(yeni.min(0)).tolist(); a['max'] = np.atleast_1d(yeni.max(0)).tolist()
for ad_, liste in EK.items():
    i = pr['attributes'][ad_]; ac = j['accessors'][i]; v = j['bufferViews'][ac['bufferView']]; tip = TIP[ac['componentType']]; n = len(liste[0]); o = v.get('byteOffset', 0) + ac.get('byteOffset', 0); st = v.get('byteStride') or n * tip().itemsize
    eski = np.stack([np.frombuffer(bytes(g.bin[o + m * st:o + m * st + n * tip().itemsize]), tip) for m in range(ac['count'])]); ek = np.array(liste, float)
    if ac.get('normalized'): ek = ek * np.iinfo(tip).max
    ek = np.round(ek).astype(tip) if tip != np.float32 else ek.astype(tip)
    if n == 3 and tip == np.int8 and st == 4: pass
    degis(i, np.vstack([eski, ek]))
degis(pr['indices'], np.vstack([T, np.array(ind)]).reshape(-1, 1).astype(np.uint16))
print('yavru', yaz(g, 'yavru'))
