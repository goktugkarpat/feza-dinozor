"""Hız bekçisi: açılış süresi nereye gidiyor? Modül kurulum süreleri + dosya boyları + JS profili. Kullanım: python tools/hiz/acilis.py BOLUM"""
import sys, os, json, time
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA
from dlib import Oyun, OY
from profil import dagit
if __name__ == '__main__':
    bol = int(sys.argv[1])
    for tur in range(2):
        with Oyun(ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=2, hazir=False) as b:
            b.send('Page.addScriptToEvaluateOnNewDocument', {'source': KANCA}); b.send('Profiler.enable'); b.send('Profiler.setSamplingInterval', {'interval': 500}); b.send('Profiler.start'); t0 = time.time(); b.send('Page.reload'); time.sleep(.3)
            while time.time() - t0 < 90:
                try:
                    if b.ev('!!(window.DV&&DV.hazir)'): break
                except Exception: pass
                time.sleep(.05)
            sn = time.time() - t0; p = b.send('Profiler.stop')['profile']; k = b.ev('HZ.kurMs'); d = b.ev("[...document.scripts].map(s=>s.src).filter(Boolean).map(s=>decodeURIComponent(s.split('feza-dinozor/')[1]))")
            print('b%d açılış %.1f sn; kurulum ms:' % (bol, sn), sorted(k.items(), key=lambda x: -x[1])[:12], '| betik %d, %.1f MB' % (len(d), sum(os.path.getsize(os.path.join(OY, x.split('?')[0])) for x in d) / 1e6), '| nav', b.ev("(()=>{const n=performance.getEntriesByType('navigation')[0];return [n.domInteractive|0,n.loadEventEnd|0]})()"))
            if tur: a, o, u = dagit(p, 1000); print('  ms, dosya:', a); print('  ms, kendi:', o); print('  ms, toplam:', u)
