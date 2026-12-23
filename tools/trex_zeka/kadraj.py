import pathlib,sys
from playwright.sync_api import sync_playwright
kok=pathlib.Path(__file__).resolve().parents[2]  # cayirda T. rex basinin kadrajda kalma orani (hizli + uc cocuk oyuncu)
with sync_playwright() as p:
    t=p.chromium.launch(channel="chrome",headless=True,args=["--mute-audio","--use-angle=d3d11","--enable-gpu"])
    for q in ("oto","oto=cocuk&tohum=5","oto=cocuk&tohum=2","oto=cocuk&tohum=9"):
        s=t.new_page(viewport={"width":1024,"height":768}); s.goto((kok/"index.html").as_uri()+"?sessiz&sw0&an=egrelti&"+q); s.wait_for_function("window.DV&&DV.hazir",timeout=90000)
        print(q,s.evaluate("""()=>{DV.elle=true;DV.senaryo.basla('egrelti');const D=DV.durum,T=D.trex,o=D.oyuncu,K=DV.ctx.kamera,v=new THREE.Vector3();let n=0,ic=0,go=0,on=0,h={},H={},yak=0,i=0,L=[],olay=[];['yakalandi'].forEach(e=>DV.on(e,()=>olay.push(e+Math.round(o.m))));
          for(;i<60*200&&o.m<450;i++){DV.adim(1/60);if(!D.kontrol&&!/kokla/.test(T.hal))continue;n++;K.updateMatrixWorld();DV.trex.bas(v);v.project(K);const k=v.z<1&&Math.abs(v.x)<.98&&Math.abs(v.y)<.98;ic+=k;DV.trex.kemik('govde1').getWorldPosition(v).project(K);go+=k||(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1);const f=T.m-o.m;on+=f>=2&&f<=11;h[T.hal]=(h[T.hal]||0)+1;H[T.hal]=(H[T.hal]||0)+k;if(i%90===0)L.push(Math.round(o.m)+':'+f.toFixed(0)+'/'+T.d.toFixed(0))}
          for(const a in h)H[a]=Math.round(100*H[a]/h[a])+'% ('+(h[a]/60).toFixed(0)+'sn)';
          return JSON.stringify({sn:+(i/60).toFixed(0),basKadrajda:Math.round(100*ic/n),bas_ya_da_govde:Math.round(100*go/n),onde2_11:Math.round(100*on/n),H,olay,L:L.join(' '),hata:DV.hatalar})}""")); s.close()
    t.close()
