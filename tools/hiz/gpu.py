"""Hız bekçisi: ekran kartı süresi, gürültüye dayanıklı (çok ölçüm, EN KÜÇÜĞÜ alınır; başka tarayıcılar yalnız büyütür). Modülleri ve tek tek nesneleri gizleyerek pay.
Kullanım: python tools/hiz/gpu.py BOLUM an:sn[,sn] ... [+nesne: tek tek nesneler]"""
import sys, os
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA
from dlib import Oyun
import time
JS = r"""(()=>{const c=DV.ctx,R=c.cizici,gl=R.getContext(),x=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const G=async n=>{const q=[],T0=DV.durum.t;for(let i=0;i<n;i++){DV.durum.t+=.04;const s=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,s);DV.ciz();gl.endQuery(x.TIME_ELAPSED_EXT);q.push(s);if(i%4===3)await new Promise(r=>setTimeout(r,4));}DV.durum.t=T0;gl.flush();let m=1e9;const t0=performance.now();for(const s of q){while(!gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE)&&performance.now()-t0<3000)await new Promise(r=>setTimeout(r,2));if(gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE))m=Math.min(m,gl.getQueryParameter(s,gl.QUERY_RESULT)/1e6);gl.deleteQuery(s);}return m;};
 window.GP=async()=>{const t=Math.min(await G(40),await G(20)),g={},o={};c.sahne.children.forEach(y=>{if(!y.isLight&&y.visible){const k=window.HZN?(y.name||y.type):(y.userData.hzMod||y.name||y.type);(g[k]=g[k]||[]).push(y);}});
  for(const k in g){g[k].forEach(y=>y.visible=false);o[k]=+(t-await G(20)).toFixed(3);g[k].forEach(y=>y.visible=true);}
  const h=c.sahne.children.filter(y=>!y.isLight&&y.visible);h.forEach(y=>y.visible=false);const bos=await G(24);h.forEach(y=>y.visible=true);const gs=c.gunes.castShadow;const sm=R.shadowMap.autoUpdate;
  return DV.durum.an+' m'+DV.durum.oyuncu.m.toFixed(0)+' toplam '+t.toFixed(2)+' ms (M1 x18 ~'+(t*18).toFixed(1)+') | boş sahne + son işlem '+bos.toFixed(2)+' | '+Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,9).map(z=>z.join(' ')).join(', ');};return 0;})()"""
if __name__ == '__main__':
    NES = '+nesne' in sys.argv; sys.argv = [z for z in sys.argv if z != '+nesne']; bol = int(sys.argv[1])
    for y in sys.argv[2:]:
        an, sn = y.split(':')
        with Oyun(an=an, ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=2, hazir=False) as b:
            b.send('Page.addScriptToEvaluateOnNewDocument', {'source': KANCA}); b.send('Page.reload', {'ignoreCache': True}); time.sleep(.4); t0 = time.time()
            while time.time() - t0 < 90:
                try:
                    if b.ev('!!(window.DV&&DV.hazir)'): break
                except Exception: pass
                time.sleep(.2)
            b.ev('DV.elle=true'); b.ev(JS); b.ev('window.HZN=%d' % NES); o = 0
            for s in sn.split(','): b.adim(float(s) - o); o = float(s); print('b%d' % bol, b.ev('GP()'), flush=True)
            if b.hatalar(): print('  hata', b.hatalar()[0][:300])
