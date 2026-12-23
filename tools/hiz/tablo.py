"""3. tur hız bekçisi: iki koşu (1: an an üçgen/çağrı/GPU/bellek; 2: her kare — takılma, geç derleme, ayırma (çöp), JS, yığın büyümesi) → S\\hiz_tablo.md'ye ekler.
Kullanım: python tools/hiz/tablo.py ["not"]"""
import sys, os, json, time, subprocess
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA, OLC, topla
from dlib import Oyun
BOLUM = '&bolum=2' if 'b2' in sys.argv else ''  # python tools/hiz/tablo.py "not" b2 → 2. bölüm

def ac(b):
    b.send('Page.addScriptToEvaluateOnNewDocument', {'source': KANCA}); t0 = time.time(); b.send('Page.reload', {'ignoreCache': True}); time.sleep(.4)
    while True:
        try:
            if b.ev('!!(window.DV&&DV.hazir)'): break
        except Exception: pass
        if time.time() - t0 > 100: raise RuntimeError('açılmadı ' + str(b.log[:5]))
        time.sleep(.1)
    sn = time.time() - t0; b.ev('DV.elle=true'); bas = b.ev(OLC); bas['acilis_sn'] = round(sn, 1); bas['bel'] = b.ev('HZ.bellek()'); return bas

def oyna():  # koşu 2: yalnız oyun (ölçüm çizimi yok)
    with Oyun(ek='&ipad'+BOLUM, kim='hiz', dpr=2, hazir=False) as b:
        bas = ac(b)
        b.ev("""(()=>{const R=DV.ctx.cizici; HZ.git=async()=>{for(let i=0;i<300;i++){ const np=R.info.programs.length; HZ.bir(); if(R.info.programs.length>np){ const t=HZ.takil[HZ.takil.length-1]; if(t) t.yeni=1; }
          const d=DV.durum; if(d.mod==='son'&&d.anT>(DV.bolum===2?40:8)) return false; if(i%4===3) DV.ctx.cizici.getContext().finish(); if(i%60===59) await new Promise(r=>setTimeout(r,0)); } return true;};})()""")
        b.send('HeapProfiler.enable'); b.send('HeapProfiler.collectGarbage'); h0 = b.send('Runtime.getHeapUsage')['usedSize']; b0 = b.ev('HZ.bellek()')
        b.send('HeapProfiler.startSampling', {'samplingInterval': 8192, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True})
        t0 = time.time()
        while b.ev('HZ.git()'):
            if time.time() - t0 > 380: break
        prof = b.send('HeapProfiler.stopSampling')['profile']; b.send('HeapProfiler.collectGarbage'); h1 = b.send('Runtime.getHeapUsage')['usedSize']
        r = b.ev('(()=>{const m=HZ.ms, q=(k,p)=>{const v=m.map(k).sort((a,b)=>a-b); return +v[Math.floor((v.length-1)*p)].toFixed(2)}; return {kare:m.length, sure:+DV.durum.t.toFixed(0), son:DV.durum.mod, an:DV.durum.an, js:[q(x=>x[0]+x[1],.5),q(x=>x[0]+x[1],.95),q(x=>x[0]+x[1],.99)], adim:q(x=>x[0],.99), takil:HZ.takil, prog:DV.ctx.cizici.info.programs.length}})()')
        r['bel0'] = b0; r['bel1'] = b.ev('HZ.bellek()'); r['yigin'] = (h0 / 1e6, h1 / 1e6); r['hata'] = b.hatalar()
    ay = {}
    def gez(n):
        u = n['callFrame']['url']
        if '/src/' in u or '/lib/' in u:
            k = '%s:%s:%d' % (u.split('/')[-1], n['callFrame']['functionName'] or '?', n['callFrame']['lineNumber'] + 1); ay[k] = ay.get(k, 0) + n['selfSize']
        for c in n.get('children', []): gez(c)
    gez(prof['head']); r['cop_kare'] = sum(ay.values()) / max(1, r['kare']); r['cop'] = sorted(ay.items(), key=lambda x: -x[1])[:8]
    return bas, r

if __name__ == '__main__':
    saat = time.strftime('%H:%M'); not_ = ' '.join(sys.argv[1:])
    ham = os.path.join(S, 'gecici', 'hiz_olc.json')
    p = subprocess.run([sys.executable, os.path.join(BURA, 'olc.py'), '--cikti', ham, '--ek=&ipad' + BOLUM], capture_output=True, text=True, encoding='utf-8', timeout=900)
    if p.returncode: print(p.stdout[-2000:], p.stderr[-2000:])
    j = json.load(open(ham, encoding='utf-8')); O = j['ornekler']; bas, r = oyna()
    T = ['', '## %s %s' % (saat, not_), 'Açılış %.1f sn (ısıtma %d ms) · program açılışta %d, sonda %d · doku %d MB (%d adet) · çizim hedefi (renderbuffer) %d MB · köşe verisi %d MB · oyun %d sn, bitti: %s/%s' % (
        bas['acilis_sn'], bas['kurMs'].get('isitma', 0), bas['prog'], r['prog'], r['bel1']['doku'], r['bel1']['dokuN'], r['bel1']['rb'], r['bel1']['buf'], r['sure'], r['an'], r['son']),
        'JS ms (bilgisayar) p50/p95/p99 %s · ayırma %.1f KB/kare · JS yığını %.0f→%.0f MB · GPU belleği oyun içinde doku %d→%d, veri %d→%d MB · hata: %s' % (
        r['js'], r['cop_kare'] / 1024, r['yigin'][0], r['yigin'][1], r['bel0']['doku'], r['bel1']['doku'], r['bel0']['buf'], r['bel1']['buf'], (r['hata'] or j['hata'])[:3] or 'yok'), '',
        '| an | örnek | üçgen en çok | çağrı ana+gölge en çok | GPU ms (5080) ort/en | M1 tahmini en: x14 / x18 |', '|---|---|---|---|---|---|']
    for an in dict.fromkeys(o['an'] for o in O):
        L = [o for o in O if o['an'] == an]; g = sorted(o['gpu'] for o in L if o['gpu']) or [0]
        T.append('| %s | %d | %dk | %d+%d | %.2f / %.2f | %.1f / %.1f |' % (an, len(L), max(topla(o)['ucgen'] + topla(o)['gucgen'] for o in L) / 1000, max(topla(o)['cagri'] for o in L), max(topla(o)['gcagri'] for o in L), g[len(g) // 2], g[-1], g[-1] * 14, g[-1] * 18))
    # en agir ornek: modul payi
    for ad, f in (('üçgen', lambda o: topla(o)['ucgen'] + topla(o)['gucgen']), ('çağrı', lambda o: topla(o)['cagri']), ('GPU', lambda o: o['gpu'] or 0)):
        o = max(O, key=f); md = {}
        for k, (c, u) in o['f'].items():
            q = md.setdefault(k.split('|')[1], [0, 0]); q[0] += c; q[1] += u
        T.append('En ağır %s: m%.0f %s · %s · GPU payı ms %s' % (ad, o['m'], o['an'], ', '.join('%s %d çağrı %dk' % (k, c, u / 1000) for k, (c, u) in sorted(md.items(), key=lambda x: -x[1][1])[:9]), dict(sorted(o['pay'].items(), key=lambda x: -x[1])[:4])))
    tk = r['takil']; derle = [t for t in tk if 'linkProgram' in t['gl'] or 'tex' in t['gl']]; uzun = [t for t in tk if t['ms'] > 25]
    T.append('Geç derleme/doku yükleme %d: %s' % (len(derle), '; '.join('m%d %s %s [%s] %s' % (t['m'], t['an'], t['gl'], t['prog'], t.get('mat', '')[:200]) for t in derle[:12]) or 'yok'))
    T.append('>25 ms kare %d: %s' % (len(uzun), ', '.join('m%d %s %.0f' % (t['m'], t['an'], t['ms']) for t in sorted(uzun, key=lambda t: -t['ms'])[:10]) or 'yok'))
    T.append('Ayırma yapan yerler (KB/kare): ' + ', '.join('%s %.2f' % (k, v / r['kare'] / 1024) for k, v in r['cop']))
    open(os.path.join(S, 'hiz_tablo.md'), 'a', encoding='utf-8').write('\n'.join(T) + '\n'); print('\n'.join(T))
