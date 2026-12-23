"""Hız bekçisi: bütün bölüm boyunca her 6 m / 3 sn'de ekran kartı süresi (en küçük ölçüm; gürültüye dayanıklı), en ağır yerleri listeler (~1 dk). Kullanım: python tools/hiz/tara.py BOLUM"""
import sys, os, json, time
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S
from dlib import Oyun
JS = r"""(()=>{const c=DV.ctx,R=c.cizici,gl=R.getContext(),x=gl.getExtension('EXT_disjoint_timer_query_webgl2');let sm=-99,st=-99;
 const G=async n=>{const q=[],T0=DV.durum.t;for(let i=0;i<n;i++){const s=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,s);DV.ciz();gl.endQuery(x.TIME_ELAPSED_EXT);q.push(s);if(i%4===3){gl.flush();await new Promise(r=>setTimeout(r,3));}}gl.flush();const v=[],t0=performance.now();for(const s of q){while(!gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE)&&performance.now()-t0<2000)await new Promise(r=>setTimeout(r,1));if(gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE))v.push(gl.getQueryParameter(s,gl.QUERY_RESULT)/1e6);gl.deleteQuery(s);}return Math.min(...v);};
 window.TR=async()=>{const L=[];const t0=performance.now();while(performance.now()-t0<9000){for(let i=0;i<200;i++){DV.adim(1/60);const d=DV.durum;if(d.mod==='son'&&d.anT>(DV.bolum===2?40:8))return[L,0];if(Math.abs(d.oyuncu.m-sm)>=6||d.t-st>=3)break;}const d=DV.durum;sm=d.oyuncu.m;st=d.t;DV.ciz();L.push([d.an,+sm.toFixed(0),+(await G(8)).toFixed(3),+st.toFixed(0)]);}return[L,1];};return 0;})()"""
def tara(bol, sn=170):
    with Oyun(ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=2) as b:
        b.ev(JS); L = []; dv = 1; t0 = time.time()
        while dv and time.time() - t0 < sn: l, dv = b.ev('TR()'); L += l
        return L, b.hatalar()
if __name__ == '__main__':
    bol = int(sys.argv[1]); L, h = tara(bol); D = {}
    for a, m, g, t in L: D.setdefault(a, []).append((g, m))
    print('b%d %d örnek | an: ortanca / en ağır (m) M1 tahmini x18' % (bol, len(L)))
    for a, v in D.items(): v.sort(); print('  %-9s %.1f / %.1f ms (m%d) sonraki %s' % (a, v[len(v) // 2][0] * 18, v[-1][0] * 18, v[-1][1], ['m%d %.1f' % (m, g * 18) for g, m in v[-4:-1]]))
    if h: print('  hata', h[:2])
    json.dump(L, open(os.path.join(S, 'gecici', 'tara_b%d.json' % bol), 'w'))
