"""Hız bekçisi: boşa çizilenler. Bölüm boyunca her 5 sn'de, çizildiği hâlde ekranda TEK noktası görünmeyen nesneleri toplar; "dışarıda" = köşeleri görüş dışında (ucuz elenebilir), kalanı başka şeyin arkasında.
Kullanım: python tools/hiz/bosa.py BOLUM"""
import sys, os
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA
from dlib import Oyun
import time
JS = r"""(()=>{const c=DV.ctx,R=c.cizici,gl=R.getContext(),V=new THREE.Matrix4(),W=new THREE.Matrix4(),p=new THREE.Vector4();window.BT={};window.BN=[0,0,0];
 const dis=(o,k)=>{ if(o.isSkinnedMesh||!o.geometry.attributes.position||o.geometry.isInstancedBufferGeometry)return null;const P=o.geometry.attributes.position,n=o.isInstancedMesh?o.count:1,ad=Math.max(1,Math.floor(P.count*n/6000)|1),d=[0,0,0,0,0];let t=0;V.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse);
  for(let i=0;i<n;i++){W.multiplyMatrices(V,o.matrixWorld);if(o.isInstancedMesh){const m=new THREE.Matrix4();o.getMatrixAt(i,m);W.multiply(m);}for(let j=i%ad;j<P.count;j+=ad){p.set(P.getX(j),P.getY(j),P.getZ(j),1).applyMatrix4(W);t++;if(p.x<-p.w)d[0]++;if(p.x>p.w)d[1]++;if(p.y<-p.w)d[2]++;if(p.y>p.w)d[3]++;if(p.w<k.near)d[4]++;if(Math.abs(p.x)<=p.w*1.05&&Math.abs(p.y)<=p.w*1.05&&p.w>k.near)return false;}}return true;};
 window.BO=async()=>{const a=R.renderBufferDirect,gk=c.gunes.shadow.camera,L=[];R.renderBufferDirect=function(cam,s,g,m,o){const i=R.info.render,t=i.triangles,q=cam!==c.kamera?null:gl.createQuery();if(q)gl.beginQuery(gl.ANY_SAMPLES_PASSED,q);a.apply(this,arguments);if(q){gl.endQuery(gl.ANY_SAMPLES_PASSED);let z=o;while(z&&!z.userData.hzMod)z=z.parent;L.push([(z?z.userData.hzMod:'?')+'/'+(o.name||m.name||o.type),i.triangles-t,q,o]);}};DV.ciz();R.renderBufferDirect=a;gl.finish();await new Promise(r=>setTimeout(r,40));
  BN[0]++;const an=DV.durum.an;for(const x of L){const e=BT[x[0]]||(BT[x[0]]={c:0,b:0,d:0,u:0,fc:x[3].frustumCulled,an:{}});e.c++;if(!gl.getQueryParameter(x[2],gl.QUERY_RESULT)){e.b++;e.u+=x[1];BN[1]++;BN[2]+=x[1];e.an[an]=(e.an[an]||0)+1;if(dis(x[3],c.kamera))e.d++;}gl.deleteQuery(x[2]);}};return 0;})()"""
if __name__ == '__main__':
    bol = int(sys.argv[1])
    with Oyun(ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=1, hazir=False) as b:
        b.send('Page.addScriptToEvaluateOnNewDocument', {'source': KANCA}); b.send('Page.reload', {'ignoreCache': True}); time.sleep(.4); t0 = time.time()
        while time.time() - t0 < 90:
            try:
                if b.ev('!!(window.DV&&DV.hazir)'): break
            except Exception: pass
            time.sleep(.2)
        b.ev('DV.elle=true'); b.ev(JS)
        while b.ev("DV.durum.mod!=='son'") and time.time() - t0 < 150: b.adim(5); b.ev('BO()')
        T = b.ev('BT'); n, bc, bu = b.ev('BN')
        print('b%d %d an; ortalama kare başına görünmeyen %.0f çizim, %.0fk üçgen' % (bol, n, bc / n, bu / n / 1000)); print('nesne | kare başına boşa k üçgen | çizildiği an | görünmediği | köşeleri dışarıda | three elemesi | nerede')
        for k, e in sorted(T.items(), key=lambda x: -x[1]['u'])[:26]: print('  %-28s %.1fk | %d | %d | %d | %s | %s' % (k, e['u'] / n / 1000, e['c'], e['b'], e['d'], e['fc'], ' '.join('%s%d' % z for z in e['an'].items())))
