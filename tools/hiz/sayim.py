"""Hız bekçisi: gürültüsüz sayılar (~1 dk). Bölümü baştan sona hızla oynatır; an an üçgen / çizim / gölge, geç derleme, doku, bellek, kare başına ayırma. Önceki sayımla karşılaştırır.
Kullanım: python tools/hiz/sayim.py BOLUM ["not"]"""
import sys, os, json, time
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA, OLC, topla
from dlib import Oyun, ilerleme
from tablo import ac
SAY = """HZ.say=function(){const d=DV.durum,T0=d.t;HZ.f={};d.t+=0.04;DV.ciz();d.t=T0;const f=HZ.f;HZ.f=null;HZ.sonM=d.oyuncu.m;HZ.sonT=d.t;return {m:+d.oyuncu.m.toFixed(1),t:+d.t.toFixed(1),an:d.an,f:f};};
HZ.tur=async function(){const L=[];for(let k=0;k<12;k++){for(let i=0;i<150;i++){HZ.bir();const d=DV.durum;if(d.mod==='son'&&d.anT>(DV.bolum===2?40:8))return [L,false];if(i%6===5)DV.ctx.cizici.getContext().finish();if(Math.abs(d.oyuncu.m-HZ.sonM)>=5||d.t-HZ.sonT>=2.5)break;}L.push(HZ.say());await new Promise(r=>setTimeout(r,0));}return [L,true];};0"""
def kos(bol):
    import tablo; tablo.BOLUM = '&bolum=2' if bol == 2 else ''
    with Oyun(ek='&ipad' + tablo.BOLUM, kim='hiz', dpr=2, hazir=False) as b:
        bas = ac(b); b.ev(SAY); b.send('HeapProfiler.enable'); b.send('HeapProfiler.collectGarbage'); h0 = b.send('Runtime.getHeapUsage')['usedSize']
        b.send('HeapProfiler.startSampling', {'samplingInterval': 16384, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True}); O = []; dv = True; t0 = time.time()
        while dv and time.time() - t0 < 400: L, dv = b.ev('HZ.tur()'); O += L
        prof = b.send('HeapProfiler.stopSampling')['profile']; b.send('HeapProfiler.collectGarbage'); h1 = b.send('Runtime.getHeapUsage')['usedSize']
        r = {'bol': bol, 'saat': time.strftime('%H:%M'), 'acilis': bas['acilis_sn'], 'O': O, 'bel0': bas['bel'], 'bel1': b.ev('HZ.bellek()'), 'prog0': bas['prog'], 'prog1': b.ev('DV.ctx.cizici.info.programs.length'), 'yigin': [h0 / 1e6, h1 / 1e6],
             'kare': b.ev('HZ.kare'), 'sure': b.ev('DV.durum.t'), 'bitti': b.ev('DV.durum.an+"/"+DV.durum.mod'), 'takil': b.ev('HZ.takil'), 'hata': b.hatalar(), 'js': b.ev('(()=>{const v=HZ.ms.map(x=>x[0]+x[1]).sort((a,b)=>a-b);return [.5,.95,.99].map(p=>+v[Math.floor((v.length-1)*p)].toFixed(1))})()')}
    ay = {}
    def gez(n, sahip):
        c = n['callFrame']; u = c['url'].split('/')[-1]
        if '/src/' in c['url']: sahip = '%s:%s:%d' % (u, c['functionName'] or '?', c['lineNumber'] + 1)
        if n['selfSize'] and u: ay[(sahip if 'three' in u else '%s:%s:%d' % (u, c['functionName'] or '?', c['lineNumber'] + 1)) + (' (three)' if 'three' in u else '')] = ay.get((sahip if 'three' in u else '%s:%s:%d' % (u, c['functionName'] or '?', c['lineNumber'] + 1)) + (' (three)' if 'three' in u else ''), 0) + n['selfSize']
        for x in n.get('children', []): gez(x, sahip)
    gez(prof['head'], '?'); r['cop'] = sorted(((k, v / r['kare'] / 1024) for k, v in ay.items()), key=lambda x: -x[1])[:14]; r['cop_kare'] = sum(ay.values()) / r['kare'] / 1024
    return r
def ozet(r):
    D = {}
    for o in r['O']:
        t = topla(o); q = D.setdefault(o['an'], [0, 0, 0, 0]); u = (t['ucgen'] + t['gucgen']) / 1000
        if u > q[0]: q[0] = u; q[3] = o['m']
        q[1] = max(q[1], t['cagri']); q[2] = max(q[2], t['gcagri'])
    return D
if __name__ == '__main__':
    bol = int(sys.argv[1]); ilerleme('hiz', 30, '%d. bölüm baştan sona sayılıyor' % bol); yol = os.path.join(S, 'gecici', 'sayim_b%d.json' % bol)
    es = json.load(open(yol, encoding='utf-8')) if os.path.exists(yol) else None; r = kos(bol); D = ozet(r); E = ozet(es) if es else {}
    json.dump(r, open(yol, 'w', encoding='utf-8'), ensure_ascii=False); json.dump(r, open(yol.replace('.json', '_' + r['saat'].replace(':', '') + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    T = ['', '## %s sayım %d. bölüm %s' % (r['saat'], bol, ' '.join(sys.argv[2:])), 'Açılış %.1f sn · program %d→%d · doku %d→%d MB (%d) · hedef %d MB · veri %d→%d MB · yığın %.0f→%.0f MB · ayırma %.1f KB/kare · JS %s ms · %d sn, %s · hata %s' % (r['acilis'], r['prog0'], r['prog1'], r['bel0']['doku'], r['bel1']['doku'], r['bel1']['dokuN'], r['bel1']['rb'], r['bel0']['buf'], r['bel1']['buf'], *r['yigin'], r['cop_kare'], r['js'], r['sure'], r['bitti'], r['hata'][:3] or 'yok'),
         '| an | üçgen (önce) | ana çizim (önce) | gölge (önce) | en ağır m |', '|---|---|---|---|---|']
    for an, q in D.items(): e = E.get(an, [0, 0, 0, 0]); T.append('| %s | %dk (%dk)%s | %d (%d)%s | %d (%d)%s | %d |' % (an, q[0], e[0], ' AŞTI' if q[0] > 520 else '', q[1], e[1], ' AŞTI' if q[1] > 125 else '', q[2], e[2], ' AŞTI' if q[2] > 22 else '', q[3]))
    for ad, f in (('üçgen', lambda o: topla(o)['ucgen'] + topla(o)['gucgen']), ('çizim', lambda o: topla(o)['cagri'])):
        for o in sorted(r['O'], key=f)[-1:]:
            md = {}
            for k, (c, u) in o['f'].items(): q = md.setdefault(k.split('|')[1], [0, 0]); q[0] += c; q[1] += u
            T.append('En ağır %s m%.0f %s: %s' % (ad, o['m'], o['an'], ', '.join('%s %d/%dk' % (k, c, u / 1000) for k, (c, u) in sorted(md.items(), key=lambda x: -x[1][1])[:11])))
    g = [t for t in r['takil'] if 'linkProgram' in t['gl'] or 'tex' in t['gl']]; T.append('Geç derleme/yükleme %d: %s' % (len(g), '; '.join('m%d %s %s [%s] %s' % (t['m'], t['an'], t['gl'], t['prog'], t.get('mat', '')[:160]) for t in g[:10]) or 'yok'))
    T.append('Ayırma (KB/kare): ' + ', '.join('%s %.1f' % (k, v) for k, v in r['cop']))
    open(os.path.join(S, 'hiz_tablo.md'), 'a', encoding='utf-8').write('\n'.join(T) + '\n'); print('\n'.join(T))
