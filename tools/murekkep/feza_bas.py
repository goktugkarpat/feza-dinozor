"""Feza'nın başı ~%7 iri (yüz uzaktan okunsun). feza_boya.py'den SONRA çalışır."""
from ortak import *
g = oku('feza'); g.bin = bytearray(g.bin); j = g.json
J = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; dug = {n.get('name'): i for i, n in enumerate(j['nodes'])}
ib = acc(g, j['skins'][0]['inverseBindMatrices']).astype(np.float32)
M = np.linalg.inv(ib[J.index('bas')].reshape(4, 4).T.astype(float))[:3, 3]; K = 1.07; BAS = [J.index(a) for a in ('bas', 'sac') if a in J]
def yaz_(i, veri):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = veri.shape[1] * veri.dtype.itemsize; st = v.get('byteStride') or n
    for k in range(len(veri)): g.bin[o + k * st:o + k * st + n] = veri[k].tobytes()
    if 'min' in a: a['min'] = veri.min(0).tolist(); a['max'] = veri.max(0).tolist()
for me in j['meshes']:
    for pr in me['primitives']:
        P = acc(g, pr['attributes']['POSITION']).astype(np.float32); Jn = acc(g, pr['attributes']['JOINTS_0']); W = acc(g, pr['attributes']['WEIGHTS_0']).astype(np.float32)
        w = (W * np.isin(Jn, BAS)).sum(1) / np.maximum(W.sum(1), 1e-6)
        yaz_(pr['attributes']['POSITION'], (M + (P - M) * (1 + (K - 1) * w[:, None])).astype(np.float32))
        for t in pr.get('targets', []):
            a = j['accessors'][t['POSITION']]
            if a['componentType'] == 5126 and 'sparse' not in a: yaz_(t['POSITION'], (acc(g, t['POSITION']) * (1 + (K - 1) * w[:, None])).astype(np.float32))
# boyun: kalın ve kısa; baş gövdeye otursun
INDIR = .019
BY = J.index('boyun'); Mb = np.linalg.inv(ib[BY].reshape(4, 4).T.astype(float))[:3, 3]
for me in j['meshes']:
    for pr in me['primitives']:
        P = acc(g, pr['attributes']['POSITION']).astype(np.float32); Jn = acc(g, pr['attributes']['JOINTS_0']); W = acc(g, pr['attributes']['WEIGHTS_0']).astype(np.float32); W = W / np.maximum(W.sum(1, keepdims=True), 1e-6)
        wb = (W * np.isin(Jn, BAS)).sum(1); wn = (W * (Jn == BY)).sum(1)
        kal = np.clip(wn * 1.8, 0, 1) * np.clip((P[:, 1] - Mb[1] + .02) / .025, 0, 1) * (np.hypot(P[:, 0], P[:, 2] - Mb[2]) < .075)
        P[:, 0] *= 1 + .24 * kal; P[:, 2] = Mb[2] + (P[:, 2] - Mb[2]) * (1 + .18 * kal); P[:, 1] -= INDIR * np.clip(wb + .45 * wn, 0, 1)
        yaz_(pr['attributes']['POSITION'], P.astype(np.float32))
n = j['nodes'][dug['bas']]; n['translation'] = [n['translation'][0], n['translation'][1] - INDIR, n['translation'][2]]
ib2 = acc(g, j['skins'][0]['inverseBindMatrices']).astype(np.float32)
for a in ('bas', 'sac'): ib2[J.index(a), 13] += INDIR
yaz_(j['skins'][0]['inverseBindMatrices'], ib2)
print('feza', yaz(g, 'feza'))
