"""Hız bekçisi: bir anı kısa oynatır, JS süresini dosya/işleve böler (CPU profili), aynı koşuyu ikinci kez oynatıp uzun kareleri karşılaştırır.
Aynı karede iki koşuda da uzunsa gerçek, yalnız birinde uzunsa gürültü. Kullanım: python tools/hiz/profil.py BOLUM an sn [an sn ...]"""
import sys, os, json, time
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S
from dlib import Oyun
RAST = "(()=>{let s=12345; Math.random=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };})();"  # iki koşu aynı olsun
KOS = """(async()=>{const R=DV.ctx.cizici,gl=R.getContext(),K=window.KK||(window.KK=[]);const n=%d;for(let i=0;i<n;i++){const t0=performance.now();DV.adim(1/60);const t1=performance.now();DV.ciz();const t2=performance.now();
 K.push([+DV.durum.oyuncu.m.toFixed(1),+(t1-t0).toFixed(2),+(t2-t1).toFixed(2),DV.durum.an]); if(i%%3===2) gl.finish(); if(i%%60===59) await new Promise(r=>setTimeout(r,0));} return DV.durum.an+' '+DV.durum.oyuncu.m.toFixed(0);})()"""

def kos(bol, an, sn, prof=True):
    with Oyun(an=an, ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=2) as b:
        b.ev(RAST); b.ev(KOS % 30); b.ev('KK.length=0')
        if prof: b.send('Profiler.enable'); b.send('Profiler.setSamplingInterval', {'interval': 250}); b.send('Profiler.start')
        for _ in range(sn): b.ev(KOS % 60)
        p = b.send('Profiler.stop')['profile'] if prof else None
        return b.ev('KK'), p, b.ev('DV.ctx.cizici.info.programs.length'), b.hatalar()

def dagit(p, kare):
    oz = {}; N = {n['id']: n for n in p['nodes']}; ebeveyn = {c: n['id'] for n in p['nodes'] for c in n.get('children', [])}; dt = p['timeDeltas']; dosya = {}; ust = {}
    for i, d in zip(p['samples'], dt):
        n = N[i]; f = n['callFrame']; u = f['url'].split('/')[-1]
        k = '%s:%s:%d' % (u or '(tarayıcı)', f['functionName'] or '?', f['lineNumber'] + 1); oz[k] = oz.get(k, 0) + d
        # kütüphane/tarayıcı süresini çağıran oyun dosyasına yaz
        q = i; gor = set()
        while q in N:
            uu = N[q]['callFrame']['url']
            if '/src/' in uu:
                kk = uu.split('/')[-1]; dosya.setdefault(kk, 0); dosya[kk] += d; break
            q = ebeveyn.get(q, -1)
        else: dosya['?'] = dosya.get('?', 0) + d
        q = i
        while q in N:
            c = N[q]['callFrame']
            if '/src/' in c['url']:
                a = '%s:%s:%d' % (c['url'].split('/')[-1], c['functionName'] or '?', c['lineNumber'] + 1)
                if a not in gor: gor.add(a); ust[a] = ust.get(a, 0) + d
            q = ebeveyn.get(q, -1)
    s = lambda D, n: ', '.join('%s %.0f' % (k, v / kare) for k, v in sorted(D.items(), key=lambda x: -x[1])[:n])
    return s(dosya, 14), s(oz, 16), s(ust, 22)

if __name__ == '__main__':
    bol = int(sys.argv[1]); A = sys.argv[2:]
    for an, sn in zip(A[::2], A[1::2]):
        a, p, pr, h = kos(bol, an, int(sn)); c, _, pr2, h2 = kos(bol, an, int(sn), False); n = min(len(a), len(c))
        t = lambda K: sorted(x[1] + x[2] for x in K); q = lambda v, y: v[int((len(v) - 1) * y)]
        en = sorted(min(a[i][1] + a[i][2], c[i][1] + c[i][2]) for i in range(n)); ta, tc = t(a), t(c)
        print('== b%d %s %ds kare %d | 1.koşu p50/95/99/en %.1f/%.1f/%.1f/%.1f | 2.koşu %.1f/%.1f/%.1f/%.1f | ikisinin küçüğü %.1f/%.1f/%.1f/%.1f' % ((bol, an, int(sn), n) + tuple(q(v, y) for v in (ta, tc, en) for y in (.5, .95, .99, 1))))
        iki = [i for i in range(n) if min(a[i][1] + a[i][2], c[i][1] + c[i][2]) > 4]; print('  iki koşuda da >4 ms:', [(i, a[i][3], a[i][0], a[i][1:3], c[i][1:3]) for i in iki][:12], '| yalnız birinde >8 ms: %d' % sum(max(a[i][1] + a[i][2], c[i][1] + c[i][2]) > 8 for i in range(n) if i not in iki))
        d, o, u = dagit(p, n); print('  dosya us/kare:', d); print('  kendi us/kare:', o); print('  toplam us/kare:', u); print('  program', pr, pr2, 'hata', (h + h2)[:3], flush=True)
