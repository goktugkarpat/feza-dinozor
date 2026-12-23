"""Hız bekçisi: sayfa üstü katmanlar (işaretler, pencere, efekt): kare başına stil/yerleşim hesabı, çalışan CSS canlandırmaları, pahalı süzgeçler. Kullanım: python tools/hiz/dom.py BOLUM an:sn ..."""
import sys, os
BURA = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURA)
from olc import S
from dlib import Oyun
JS = r"""(()=>{const g=e=>{let q=e;while(q&&q!==document.documentElement){const s=getComputedStyle(q);if(s.display==='none'||s.visibility==='hidden')return false;q=q.parentElement;}return true;},ad=e=>(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.split(' ').join('.'):'')||e.tagName;
 const A=document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.target).map(a=>[ad(a.effect.target)+(a.effect.pseudoElement||''),a.animationName||a.transitionProperty,g(a.effect.target),Object.keys(a.effect.getKeyframes?Object.assign({},...a.effect.getKeyframes()):{}).filter(k=>!/offset|easing|composite|computedOffset/.test(k)).join('+')]);
 const F=[];document.querySelectorAll('body *').forEach(e=>{for(const p of[null,'::before','::after']){const s=getComputedStyle(e,p);if(p&&s.content==='none')continue;const f=(s.filter!=='none'?'filter:'+s.filter.slice(0,60):'')+(s.backdropFilter&&s.backdropFilter!=='none'?' BACKDROP:'+s.backdropFilter:'')+(s.mixBlendMode!=='normal'?' blend:'+s.mixBlendMode:'');if(f&&g(e)&&+s.opacity>0){const r=e.getBoundingClientRect();F.push(ad(e)+(p||'')+' '+Math.round(r.width)+'x'+Math.round(r.height)+' '+f);}}});
 return JSON.stringify({gorunurCanli:A.filter(x=>x[2]).map(x=>x[0]+':'+x[1]+'('+x[3]+')'),gizliCanli:A.filter(x=>!x[2]).length,suzgec:F.slice(0,12),oge:document.querySelectorAll('*').length});})()"""
if __name__ == '__main__':
    bol = int(sys.argv[1])
    for y in sys.argv[2:]:
        an, sn = y.split(':')
        with Oyun(an=an, ek='&ipad' + ('&bolum=2' if bol == 2 else ''), kim='hiz', dpr=2) as b:
            b.adim(float(sn)); b.send('Performance.enable'); m = lambda: {x['name']: x['value'] for x in b.send('Performance.getMetrics')['metrics']}
            a = m(); b.ev("(async()=>{for(let i=0;i<60;i++){DV.adim(1/60);DV.ciz();await new Promise(r=>requestAnimationFrame(r));}})()"); c = m()
            print('b%d %s | 60 karede stil hesabı %d (%.1f ms), yerleşim %d (%.1f ms), düğüm %d | %s' % (bol, an, c['RecalcStyleCount'] - a['RecalcStyleCount'], (c['RecalcStyleDuration'] - a['RecalcStyleDuration']) * 1000, c['LayoutCount'] - a['LayoutCount'], (c['LayoutDuration'] - a['LayoutDuration']) * 1000, c['Nodes'], b.ev(JS)), flush=True)
