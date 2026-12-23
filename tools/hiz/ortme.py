"""Hız bekçisi: aşırı çizim. Her pikselin kaç kez boyandığını modül modül sayar (gürültüsüz). s = kesikli/alfa testli, y = saydam, d = düz kat.
Apple ekran kartında düz (discard'sız) katlar üst üste binse de bedava sayılır; saydam ve kesikli katlar tam bedeldir. Kullanım: python tools/hiz/ortme.py BOLUM an:sn an:sn ..."""
import sys, os, json
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S, KANCA
from dlib import Oyun
import time
GOLGE = r"""(()=>{const P=WebGL2RenderingContext.prototype,o=P.shaderSource;P.shaderSource=function(s,k){ if(window.__OD!==0&&/pc_fragColor/.test(k)&&/void\s+main\s*\(\s*(void)?\s*\)/.test(k)){ k=k.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void hz_ana()')+'\nvoid main(){ hz_ana(); pc_fragColor=vec4(1.0/255.0); }\n'; } return o.call(this,s,k); };})();"""
OD = r"""(()=>{const c=DV.ctx,R=c.cizici,gl=R.getContext(),T=THREE,W=683,H=512,rt=new T.WebGLRenderTarget(W,H,{depthBuffer:true}),buf=new Uint8Array(W*H*4);let acik=false,mod='',tur=0,sec=null;const MD=new Map();
 const kapsam=o=>{let q=o;while(q&&!q.userData.hzMod)q=q.parent;return q?q.userData.hzMod:(o.name||o.type);};
 const rb=R.renderBufferDirect;R.renderBufferDirect=function(cam,sh,geo,mat,obj,gr){ if(acik&&R.getRenderTarget()===rt){mod=kapsam(obj);tur=mat.transparent?2:((mat.alphaTest>0||mat.hzD===undefined&&(mat.hzD=/discard/.test((mat.fragmentShader||'')+(mat.onBeforeCompile||'')))||mat.hzD)?1:0);MD.set(mod,1);window.__ad=mod+'/'+(obj.name||mat.name||obj.type);} const r=rb.apply(this,arguments);return r;};
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=gl[k].bind(gl);gl[k]=function(...a){ if(!acik||R.getRenderTarget()!==rt)return o(...a); const s=!sec||sec===mod||sec===window.__ad;gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(s&&tur===0,s&&tur===1,s&&tur===2,false);if(sec===null)AD.set(window.__ad,1);o(...a);gl.colorMask(true,true,true,true);};}
 const AD=new Map();
 const bir=k=>{sec=k;const e=R.getRenderTarget(),ac=R.autoClear,cc=new T.Color();R.getClearColor(cc);const ca=R.getClearAlpha(),bg=c.sahne.background;c.sahne.background=null;R.setRenderTarget(rt);gl.colorMask(true,true,true,true);R.setClearColor(0,0);R.autoClear=true;R.clear();gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);acik=true;R.render(c.sahne,c.kamera);acik=false;R.readRenderTargetPixels(rt,0,0,W,H,buf);R.setRenderTarget(e);c.sahne.background=bg;R.setClearColor(cc,ca);R.autoClear=ac;R.state.reset();
  let a=0,b=0,d=0,m=0;for(let i=0;i<buf.length;i+=4){a+=buf[i];b+=buf[i+1];d+=buf[i+2];const t=buf[i+1]+buf[i+2];if(t>m)m=t;}const n=W*H;return [+(a/n).toFixed(2),+(b/n).toFixed(2),+(d/n).toFixed(2),m];};
 window.ODC=()=>{MD.clear();AD.clear();const o={hepsi:bir(null)};const ad=[...AD.keys()];for(const k of ad)o[k]=bir(k);return o;};return 0;})()"""
if __name__ == '__main__':
    bol = int(sys.argv[1])
    for x in sys.argv[2:]:
        an, sn = x.split(':')
        with Oyun(an=an, ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=1, hazir=False) as b:
            b.send('Page.addScriptToEvaluateOnNewDocument', {'source': GOLGE + KANCA}); b.send('Page.reload', {'ignoreCache': True}); time.sleep(.4); t0 = time.time()
            while time.time() - t0 < 90:
                try:
                    if b.ev('!!(window.DV&&DV.hazir)'): break
                except Exception: pass
                time.sleep(.2)
            b.ev('DV.elle=true'); b.ev(OD); once = 0
            for s in sn.split(','):
                b.adim(float(s) - once); once = float(s); r = b.ev('ODC()'); h = r.pop('hepsi')
                print('b%d %s +%ss m%s | toplam düz %.2f kesikli %.2f saydam %.2f (en çok %d kat) | %s' % (bol, an, s, b.ev('DV.durum.oyuncu.m.toFixed(0)'), *h, ' '.join('%s %s' % (k, '/'.join('%.2f' % z for z in v[:3])) for k, v in sorted(r.items(), key=lambda x: -(x[1][1] + x[1][2]))[:14])), flush=True)
            print('  hata', b.hatalar()[:2])
