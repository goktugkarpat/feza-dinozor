"""Oyunu görünmez tarayıcıda SESSİZ (hoparlöre bağlı olmayan) ses motoruyla oynatır, çıkan sesi dosyaya yazar ve ölçer.
python dene.py AD --an kacis1 --sn 20 [--js ifade]"""
import argparse, base64, json, sys
from ortak import *
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); a = argparse.ArgumentParser(); a.add_argument('ad'); a.add_argument('--an'); a.add_argument('--sn', type=float, default=15); a.add_argument('--js'); a.add_argument('--ek', default=''); a.add_argument('--dur', action='store_true'); a = a.parse_args()
url = 'file:///' + KOK.replace('\\', '/').replace(' ', '%20') + '/index.html?sessiz&seskayit&sw0' + ('' if a.dur else '&oto') + (f'&an={a.an}' if a.an else '') + a.ek
with sync_playwright() as p:
    t = p.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-background-timer-throttling']); s = t.new_page(viewport={'width': 960, 'height': 720})
    s.on('console', lambda m: print('KONSOL', m.type, m.text[:300]) if m.type in ('error', 'warning') else None); s.goto(url); s.wait_for_function('window.DV && DV.hazir', timeout=120000)
    s.evaluate("""()=>{DV.ses.baglam.resume();window.__o=[];const ek=DV.olay;DV.olay=function(a,v){if(!['yukleme','kaymaIz','oyuncuAdim'].includes(a))__o.push([+DV.ses.baglam.currentTime.toFixed(2),a+(v&&(v.tur||v.ad||v.id)?':'+(v.tur||v.ad||v.id):'')+(v&&v.uzak?':uzak':'')]);return ek(a,v)};
      const r=window.__r=new MediaRecorder(DV.ses.N.kay.stream,{audioBitsPerSecond:256000});window.__p=[];r.ondataavailable=e=>__p.push(e.data);r.start();window.__t0=DV.ses.baglam.currentTime}""")
    n = max(1, int(a.sn // 5))
    for i in range(n): s.wait_for_timeout(int(a.sn / n * 1000)); print(json.dumps(s.evaluate("(()=>{const d=DV.durum,x=DV.ses.durum();return {t:+(x.ct-__t0).toFixed(1),an:d.an,mod:d.mod,m:+d.oyuncu.m.toFixed(0),teh:+(d.trex.tehdit||0).toFixed(2),tema:x.calan,sev:x.seviye,dongu:x.dongu.join(' '),mb:x.mb,ses:x.ses,ms:DV.kareMs.slice().sort((a,b)=>a-b)[DV.kareMs.length>>1]}})()"), ensure_ascii=False))
    print('olaylar:', ' '.join('%.1f %s' % (z - s.evaluate('__t0'), ad) for z, ad in s.evaluate('__o')[:140]))
    b = s.evaluate("()=>new Promise(r=>{__r.onstop=async()=>{const u=new Uint8Array(await new Blob(__p).arrayBuffer());let q='';for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode.apply(null,u.subarray(i,i+32768));r(btoa(q))};__r.stop()})")
    if a.js: print('js:', json.dumps(s.evaluate(a.js), ensure_ascii=False))
    print('hata:', s.evaluate('DV.hatalar')); t.close()
y = os.path.join(WAV, '_kayit_%s.webm' % a.ad); open(y, 'wb').write(base64.b64decode(b)); x = oku(y, kanal=2); yaz('_kayit_' + a.ad, x); print('kayıt %.1f sn  LUFS %.1f  en yüksek anlık %.1f  tepe %.2f' % (x.shape[-1] / SR, lufs(x), lufs(x, True), abs(x).max())); tayf('kayit_%s.png' % a.ad, [(a.ad, x)], 10000, 1)
