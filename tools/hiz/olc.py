"""Hız ölçümü: oyunu &ipad ile baştan sona kendi kendine oynatır (görünmez, sessiz, S\\dlib.py ile).
Her 5 m'de (ve sahnelerde 3 sn'de bir): çizim çağrısı, üçgen (ana + gölge), modül payı, GPU süresi (alt çeyrek, modülleri tek tek gizleyerek pay),
her karede JS süresi; çalışırken derlenen gölgelendirici / yüklenen doku.  Kullanım: python tools/hiz/olc.py [--sn 400] [--ek "&ipad"] [--paysiz] [--cikti x.json]"""
import sys, os, json, time, argparse
S = os.environ.get('DINO_S', r'C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\dino')
sys.path.insert(0, S)
from dlib import Oyun, ilerleme

KANCA = r"""
(()=>{ const H = window.HZ = { kurMs:{}, f:null, olay:[], hazirT:0 };
  /* ekran kartı belleği: doku / çizim hedefi / köşe verisi baytı (yaklaşık; biçimden hesaplanır) */
  H.bel={doku:{},rb:{},buf:{}}; { const P=WebGL2RenderingContext.prototype, B=H.bel, bag={}, id=new WeakMap(); let no=0; const n=o=>{ if(!o) return 0; let i=id.get(o); if(!i) id.set(o,i=++no); return i; };
    const bpp=f=>({33321:1,33189:2,33323:2,33325:2,36012:4,33190:4,35056:4,36013:8,32856:4,35907:4,32857:4,32849:3,35905:3,34842:8,34836:16,33327:4,33328:8,33334:4,35898:4,32859:2,36194:2,6408:4,6407:3,6402:4,6403:1,6409:1,6410:2}[f]||4);
    const kanca=(ad,f)=>{ const o=P[ad]; P[ad]=function(){ const r=o.apply(this,arguments); try{ f.apply(this,arguments); }catch(e){} return r; }; };
    kanca('bindTexture',(t,x)=>{ bag[t]=n(x); }); const yaz=(t,sev,bayt)=>{ const k=(t>=34069&&t<=34074)?34067:t, i=bag[k]; if(i) (B.doku[i]||(B.doku[i]={}))[t+':'+sev]=bayt; };
    kanca('texStorage2D',(t,l,f,w,h)=>{ let b=0; for(let i=0;i<l;i++) b+=Math.max(1,w>>i)*Math.max(1,h>>i)*bpp(f); yaz(t,0,b*(t===34067?6:1)); });
    kanca('texStorage3D',(t,l,f,w,h,d)=>{ let b=0; for(let i=0;i<l;i++) b+=Math.max(1,w>>i)*Math.max(1,h>>i)*d*bpp(f); yaz(t,0,b); });
    const o2=P.texImage2D; P.texImage2D=function(t,sev,f){ const a=arguments, r=o2.apply(this,a); const s=a.length>=9?[a[3],a[4]]:[a[5].width||a[5].videoWidth,a[5].height||a[5].videoHeight]; yaz(t,sev,s[0]*s[1]*bpp(f)); return r; };
    kanca('generateMipmap',t=>{ const i=bag[t], d=i&&B.doku[i]; if(d&&Object.keys(d).every(k=>k.endsWith(':0'))){ let top=0; for(const k in d) top+=d[k]; d['mip:1']=top/3; } });
    kanca('deleteTexture',x=>{ delete B.doku[n(x)]; });
    let rbB=null; kanca('bindRenderbuffer',(t,x)=>{ rbB=n(x); }); kanca('renderbufferStorage',(t,f,w,h)=>{ B.rb[rbB]=w*h*bpp(f); }); kanca('renderbufferStorageMultisample',(t,sm,f,w,h)=>{ B.rb[rbB]=w*h*bpp(f)*Math.max(1,sm); }); kanca('deleteRenderbuffer',x=>{ delete B.rb[n(x)]; });
    const bb={}; kanca('bindBuffer',(t,x)=>{ bb[t]=n(x); }); kanca('bufferData',(t,d)=>{ B.buf[bb[t]]=typeof d==='number'?d:d.byteLength; }); kanca('deleteBuffer',x=>{ delete B.buf[n(x)]; });
    H.bellek=()=>{ let d=0,r=0,b=0; for(const k in B.doku) for(const j in B.doku[k]) d+=B.doku[k][j]; for(const k in B.rb) r+=B.rb[k]; for(const k in B.buf) b+=B.buf[k]; return {doku:+(d/1048576).toFixed(0), rb:+(r/1048576).toFixed(0), buf:+(b/1048576).toFixed(0), dokuN:Object.keys(B.doku).length}; };
  }
  let _DV; Object.defineProperty(window,'DV',{configurable:true,get:()=>_DV,set:v=>{ _DV=v; const b=v.modul;
    v.modul=function(ad,m){ const k=m.kur; if(k) m.kur=async function(c){ const s=v.ctx&&v.ctx.sahne, once=new Set(s?s.children:[]), t=performance.now();
          const r=await k.apply(this,arguments); H.kurMs[ad]=Math.round(performance.now()-t);
          if(v.ctx) v.ctx.sahne.children.forEach(o=>{ if(!once.has(o)&&!o.userData.hzMod) o.userData.hzMod=ad; });
          if(ad==='goruntu') sar(v.ctx); return r; };
      return b.call(this,ad,m); }; }});
  function sar(c){ const R=c.cizici, a=R.renderBufferDirect, gk=c.gunes.shadow.camera;
    R.renderBufferDirect=function(cam,sahne,geo,mat,obj,grup){ const i=R.info.render, c0=i.calls, t0=i.triangles; a.apply(this,arguments);
      if(H.mats && !H.mats.has(mat.id)){ H.mats.add(mat.id); let q=obj; while(q&&!q.userData.hzMod) q=q.parent; H.yeniM.push((q?q.userData.hzMod:'?')+':'+(obj.name||obj.type)+':'+(mat.name||mat.type)+(cam===gk?':golge':'')); }
      const f=H.f; if(!f) return; let o=obj; while(o&&!o.userData.hzMod) o=o.parent;
      const tur = cam===gk?'golge' : cam.layers.mask===4?'pencere' : cam.isOrthographicCamera?'son':'ana', mod=o?o.userData.hzMod:(tur==='son'?'son-islem':(obj.name||obj.type));
      const k=tur+'|'+mod, q=f[k]||(f[k]=[0,0]); q[0]+=i.calls-c0; q[1]+=i.triangles-t0; };
  }
})();
"""

OLC = r"""
(()=>{ const H=window.HZ, c=DV.ctx, R=c.cizici, gl=R.getContext(), ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  H.uz=0; const say=(ad)=>{ const o=gl[ad].bind(gl); gl[ad]=function(){ H.gl[ad]=(H.gl[ad]||0)+1; return o.apply(null,arguments); }; };
  H.gl={}; ['linkProgram','texImage2D','texStorage2D','texImage3D','compressedTexImage2D','generateMipmap','createBuffer','renderbufferStorageMultisample'].forEach(say);
  H.prog=new Set(R.info.programs.map(p=>p.id)); H.kare=0; H.ms=[]; H.takil=[]; H.sonM=DV.durum.oyuncu.m; H.sonT=DV.durum.t; H.gpuVar=!!ext; H.mats=new Set(); H.yeniM=[]; DV.ciz(); H.yeniM=[];
  const bekle=()=>new Promise(r=>setTimeout(r,0));
  H.gpu=async function(n){ if(!ext) return null; const q=[]; const T0=DV.durum.t; for(let i=0;i<n;i++){ DV.durum.t+=0.04; const s=gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT,s);   /* t ilerler: köşe penceresi her ölçümde yeniden çizilsin (en ağır kare) */ DV.ciz(); gl.endQuery(ext.TIME_ELAPSED_EXT); q.push(s); } DV.durum.t=T0;
    gl.flush(); const v=[]; const t0=performance.now();
    for(const s of q){ while(!gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE) && performance.now()-t0<1500) await new Promise(r=>setTimeout(r,2)); if(gl.getQueryParameter(s,gl.QUERY_RESULT_AVAILABLE)) v.push(gl.getQueryParameter(s,gl.QUERY_RESULT)/1e6); gl.deleteQuery(s); }
    v.sort((a,b)=>a-b); return v.length? +v[Math.floor(v.length/4)].toFixed(3):null; };
  /* bir kare: mantık + çizim; yeni gölgelendirici/doku varsa not et */
  H.bir=function(){ const g0=Object.assign({},H.gl), t0=performance.now(); DV.adim(1/60); const t1=performance.now(); DV.ciz(); const t2=performance.now(); H.kare++; H.ms.push([t1-t0,t2-t1]);
    const yeni=[]; for(const k in H.gl) if(k!=='createBuffer' && H.gl[k]!==g0[k]) yeni.push(k+'x'+(H.gl[k]-(g0[k]||0)));
    if(yeni.length||t2-t0>25){ const p=R.info.programs.filter(p=>!H.prog.has(p.id)).map(p=>{H.prog.add(p.id); return p.name||p.type||'?';});
      H.takil.push({m:+DV.durum.oyuncu.m.toFixed(0),an:DV.durum.an,t:+DV.durum.t.toFixed(1),ms:+(t2-t0).toFixed(1),gl:yeni.join(' '),prog:p.join(','), mat:H.yeniM.join(' ')}); } H.yeniM=[]; };
  H.ilerle=async function(){ for(let i=1;i<=900;i++){ H.bir(); const d=DV.durum; if(d.mod==='son'&&d.anT>6) return false; if(Math.abs(d.oyuncu.m-H.sonM)>=5 || d.t-H.sonT>=3.5) return true; if(i%30===0) await bekle(); } return true; };
  H.ornek=async function(pay){ const d=DV.durum; H.sonM=d.oyuncu.m; H.sonT=d.t; H.f={}; const T0=d.t; d.t+=0.04; DV.ciz(); d.t=T0; const f=H.f; H.f=null;
    const o={pen:!!(DV.pencere&&DV.pencere.acik),m:+d.oyuncu.m.toFixed(1),t:+d.t.toFixed(1),an:d.an,mod:d.mod,trex:d.trex.hal,mes:+(+d.trex.mesafe).toFixed(0),f:f, prog:R.info.programs.length, bel:H.bellek(), gpu:await H.gpu(12), pay:{}};
    if(pay){ const grup={}; c.sahne.children.forEach(x=>{ const k=x.userData.hzMod||x.name||x.type; if(!x.isLight&&x.visible) (grup[k]=grup[k]||[]).push(x); });
      for(const k in grup){ let ciziliyor = Object.keys(f).some(a=>a.split('|')[1]===k); if(!ciziliyor) continue;
        grup[k].forEach(x=>x.visible=false); const v=await H.gpu(8); grup[k].forEach(x=>x.visible=true); if(v!=null) o.pay[k]=+(o.gpu-v).toFixed(3); }
      if(DV.pencere&&f['son|son-islem']){ const p=DV.pencere.ciz; if(DV.pencere.acik){ DV.pencere.ciz=()=>{}; const v=await H.gpu(8); DV.pencere.ciz=p; o.pay.pencere=+(o.gpu-v).toFixed(3); } }
      const tum=[].concat(...Object.values(grup)); tum.forEach(x=>x.visible=false); o.bos=await H.gpu(8); tum.forEach(x=>x.visible=true); }
    DV.ciz(); return o; };
  return {gpu:!!ext, prog:R.info.programs.length, doku:R.info.memory.textures, geo:R.info.memory.geometries, kurMs:H.kurMs, olcek:DV.goruntu.kalite.olcek, tuval:[c.tuval.width,c.tuval.height],
          kart:(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info'); return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?';})()};
})()
"""

def topla(o):
    r = {'cagri': 0, 'ucgen': 0, 'gcagri': 0, 'gucgen': 0}
    for k, (c, u) in o['f'].items():
        if k.startswith('golge|'): r['gcagri'] += c; r['gucgen'] += u
        else: r['cagri'] += c; r['ucgen'] += u
    return r

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--sn', type=float, default=600); a.add_argument('--ek', default='&ipad'); a.add_argument('--an'); a.add_argument('--paysiz', action='store_true'); a.add_argument('--takilma', action='store_true', help='örnek alma, yalnız takılma ve JS süresi'); a.add_argument('--kok'); a.add_argument('--cikti', default=os.path.join(S, 'gecici', 'hiz_olc.json')); a = a.parse_args()
    with Oyun(an=a.an, ek=a.ek, kim='hiz', dpr=2, hazir=False, kok=a.kok) as b:
        b.send('Page.addScriptToEvaluateOnNewDocument', {'source': KANCA}); t0 = time.time(); b.send('Page.reload', {'ignoreCache': True}); time.sleep(.4)
        while True:
            try:
                if b.ev('!!(window.DV&&DV.hazir)'): break
            except Exception: pass
            if time.time() - t0 > 100: raise RuntimeError('açılmadı ' + str(b.log[:5]))
            time.sleep(.1)
        acilis = time.time() - t0; b.ev('DV.elle=true'); bas = b.ev(OLC); bas['acilis_sn'] = round(acilis, 1); print('AÇILIŞ', json.dumps(bas, ensure_ascii=False), flush=True)
        ornekler = []; devam = True; t1 = time.time()
        while devam:
            devam = b.ev('HZ.ilerle()')
            if a.takilma:
                if b.ev('DV.durum.t') > a.sn or time.time() - t1 > 420: break
                continue
            o = b.ev('HZ.ornek(%s)' % ('false' if a.paysiz else 'true')); ornekler.append(o)
            if len(ornekler) % 20 == 0: print(len(ornekler), 'm', o['m'], o['an'], topla(o), 'gpu', o['gpu'], '%.0fs' % (time.time() - t1), flush=True); ilerleme('hiz', min(60, 15 + o['m'] * 45 / 800), 'Oyun baştan sona ölçülüyor (%d. metre)' % o['m'])
            if o['t'] > a.sn or time.time() - t1 > 420: break
        ms = b.ev('(()=>{const m=HZ.ms, q=(k,p)=>{const v=m.map(k).sort((a,b)=>a-b); return +v[Math.floor((v.length-1)*p)].toFixed(2)}; return {kare:m.length, adim:[q(x=>x[0],.5),q(x=>x[0],.95),q(x=>x[0],.99)], ciz:[q(x=>x[1],.5),q(x=>x[1],.95),q(x=>x[1],.99)], top:[q(x=>x[0]+x[1],.5),q(x=>x[0]+x[1],.95),q(x=>x[0]+x[1],.99),q(x=>x[0]+x[1],1)]}})()')
        takil = b.ev('HZ.takil'); son = b.ev('({prog:DV.ctx.cizici.info.programs.length,doku:DV.ctx.cizici.info.memory.textures,geo:DV.ctx.cizici.info.memory.geometries,gl:HZ.gl,bitki:DV.bitki&&DV.bitki.bilgi()})')
        hata = b.hatalar()
    json.dump({'bas': bas, 'ornekler': ornekler, 'ms': ms, 'takil': takil, 'son': son, 'hata': hata}, open(a.cikti, 'w', encoding='utf-8'), ensure_ascii=False)
    print('JS ms (p50,p95,p99[,en])', ms); print('SON', son['prog'], son['doku'], son['geo'], son['gl']); print('HATA', hata[:8])
    print('TAKILMA/yükleme', len(takil))
    for t in [t for t in takil if t['prog'] or 'tex' in t['gl'] or t['ms'] > 25][:40]: print('  ', t)
    for ad, f in (('üçgen', lambda o: topla(o)['ucgen'] + topla(o)['gucgen']), ('çağrı', lambda o: topla(o)['cagri'] + topla(o)['gcagri']), ('GPU', lambda o: o['gpu'] or 0)):
        print('--- en ağır', ad)
        for o in sorted(ornekler, key=f, reverse=True)[:6]:
            r = topla(o); md = {}
            for k, (c, u) in o['f'].items():
                q = md.setdefault(k.split('|')[1], [0, 0]); q[0] += c; q[1] += u
            print('  m %(m)s %(an)s trex %(trex)s/%(mes)s' % o, 'ana %d/%dk gölge %d/%dk' % (r['cagri'], r['ucgen'] / 1000, r['gcagri'], r['gucgen'] / 1000), 'gpu', o['gpu'], '|',
                  ' '.join('%s %d/%dk' % (k, c, u / 1000) for k, (c, u) in sorted(md.items(), key=lambda x: -x[1][1])[:7]), '| pay', dict(sorted(o['pay'].items(), key=lambda x: -x[1])[:5]), 'boş', o.get('bos'))
    if not ornekler: sys.exit()
    print('--- bölüm bölüm (M1 = GPU x18; en kötü x20)')
    for an in dict.fromkeys(o['an'] for o in ornekler):
        L = [o for o in ornekler if o['an'] == an]; gp = sorted(o['gpu'] for o in L if o['gpu']) or [0]
        print('  %-9s n %3d pencere %3d | üçgen en %dk | çağrı en %d+gölge %d | M1 ms ort %.1f en %.1f (x20 %.1f)' % (an, len(L), sum(o.get('pen', False) for o in L), max(topla(o)['ucgen'] + topla(o)['gucgen'] for o in L) / 1000, max(topla(o)['cagri'] for o in L), max(topla(o)['gcagri'] for o in L), gp[len(gp) // 2] * 18, gp[-1] * 18, gp[-1] * 20))
    g = sorted(o['gpu'] for o in ornekler if o['gpu']);  print('GPU ms p50 %.2f p90 %.2f en %.2f -> M1 x18: %.1f / %.1f / %.1f; örnek %d' % (g[len(g)//2], g[int(len(g)*.9)], g[-1], g[len(g)//2]*18, g[int(len(g)*.9)]*18, g[-1]*18, len(g)))
    n = len(ornekler); print('aşım: üçgen>550k %d/%d, çağrı>140 %d, toplam(gölgeli)>220 %d' % (sum(topla(o)['ucgen'] + topla(o)['gucgen'] > 550000 for o in ornekler), n, sum(topla(o)['cagri'] > 140 for o in ornekler), sum(topla(o)['cagri'] + topla(o)['gcagri'] > 220 for o in ornekler)))
