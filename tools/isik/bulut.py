#!/usr/bin/env python3
"""Gökyüzündeki bulut kuşağını (360°) hacimsel ışın yürütmeyle ekran kartında üretir → model/gok.js
Kanallar: R tepeden ışık, G sağdan ışık, B soldan ışık, A yoğunluk. Oyunda güneşin yerine göre karıştırılır (tek doku okuması).
  python tools/isik/bulut.py [GEN BOY]"""
import base64, io, pathlib, sys
from PIL import Image
import numpy as np
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (4096, 768)
kok = pathlib.Path(__file__).resolve().parents[2]; ham = pathlib.Path(r"C:\Users\gktgk\dino-atolye\isik")
FS = r"""#version 300 es
precision highp float; out vec4 o; uniform vec2 uB; const float PI=3.14159265;
vec3 h3(vec3 p){ uvec3 q=uvec3(ivec3(p))*uvec3(1597334673U,3812015801U,2798796415U); uint n=(q.x^q.y^q.z); uvec3 r=n*uvec3(1597334673U,3812015801U,2798796415U); r^=r>>15; r*=2246822519U; r^=r>>13; return vec3(r)/4294967295.0; }
float gn(vec3 p){ vec3 i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.); float r=0.; vec4 a,b;
 #define G(x,y,z) dot(h3(i+vec3(x,y,z)+1000.)*2.-1., f-vec3(x,y,z))
 return mix(mix(mix(G(0,0,0),G(1,0,0),w.x),mix(G(0,1,0),G(1,1,0),w.x),w.y),mix(mix(G(0,0,1),G(1,0,1),w.x),mix(G(0,1,1),G(1,1,1),w.x),w.y),w.z); }
float wo(vec3 p){ vec3 i=floor(p),f=p-i; float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 g=vec3(x,y,z); vec3 q=g+h3(i+g+1000.)-f; d=min(d,dot(q,q)); } return 1.-min(sqrt(d),1.); }
float rm(float x,float a,float b){ return clamp((x-a)/(b-a),0.,1.); }
const float TB=1.0, HM=2.6;
float yog(vec3 p, bool ince){
  float h=(p.y-TB); if(h<0.||h>HM) return 0.;
  float k=gn(vec3(p.x*.15+2.3,3.1,p.z*.15))+.6*gn(vec3(p.x*.36+9.,7.7,p.z*.36)); // kümelenme
  float ko=smoothstep(-.20,.50,k); if(ko<=0.) return 0.;
  float bo=mix(.45,HM,ko*ko);                      // küme ne kadar güçlüyse o kadar yüksek
  float t=h/bo; if(t>1.) return 0.;
  float w=wo(p*.62+.2)*.62+wo(p*1.5)*.38;
  float b=w*.75+(gn(p*.7)*.5+.5)*.45;
  float pr=smoothstep(0.,.07,t)*(1.-smoothstep(.2,1.,t)*.7);
  float d=rm(b*pr, .92-.64*ko, 1.0);
  if(d<=0.) return 0.;
  if(ince){ float e=wo(p*4.6)*.55+wo(p*9.7)*.3+wo(p*21.)*.15; e=mix(1.-e,e,smoothstep(.0,.25,t)); d=rm(d,(1.-e)*.46,1.); }
  return min(d*3.,1.)*26.;
}
float isik(vec3 p, vec3 l){ float t=0., s=.05, x=.03; for(int i=0;i<9;i++){ t+=yog(p+l*(x+s*.5), i<4)*s; x+=s; s*=1.45; } return exp(-t*.55)*.62+exp(-t*.14)*.38; }
void main(){
  vec2 u=gl_FragCoord.xy/uB; float az=(u.x-.5)*2.*PI, y=pow(u.y,1./.6)*.95, c=sqrt(1.-y*y); vec3 d=vec3(sin(az)*c,y,-cos(az)*c), r=vec3(cos(az),0.,sin(az));
  if(y<.02){ o=vec4(.6,.6,.6,0.); return; }
  float t0=TB/y, t1=min((TB+HM)/y, 42.); if(t0>42.){ o=vec4(.6,.6,.6,0.); return; }
  float n=260., st=(t1-t0)/n; float j=h3(vec3(gl_FragCoord.xy,1.)).x; float T=1.; vec3 L=vec3(0.); float ag=0.;
  for(float i=0.;i<n;i++){ float t=t0+(i+j)*st; vec3 p=d*t; float g=yog(p,true); if(g>0.){ float a=1.-exp(-g*st); float toz=1.-exp(-g*.35); 
      vec3 s=vec3(isik(p,normalize(vec3(0.,1.,0.)+r*.05)), isik(p,normalize(r+vec3(0.,.32,0.))), isik(p,normalize(-r+vec3(0.,.32,0.)))); L+=T*a*s*mix(.75,1.,toz); T*=1.-a; if(T<.01) break; } }
  float A=1.-T; o=vec4(A>.001?L/A:vec3(.7), A*smoothstep(.03,.09,y));
}"""
JS = """async ([W,H,FS])=>{ const c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('webgl2',{premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false});
 const p=g.createProgram(); for(const [t,s] of [[g.VERTEX_SHADER,'#version 300 es\\nvoid main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }'],[g.FRAGMENT_SHADER,FS]]){ const h=g.createShader(t); g.shaderSource(h,s); g.compileShader(h); if(!g.getShaderParameter(h,g.COMPILE_STATUS)) throw g.getShaderInfoLog(h); g.attachShader(p,h);} g.linkProgram(p); g.useProgram(p); g.uniform2f(g.getUniformLocation(p,'uB'),W,H);
 g.enable(g.SCISSOR_TEST); const px=new Uint8Array(4); for(let y=0;y<H;y+=64) for(let x=0;x<W;x+=128){ g.scissor(x,y,128,64); g.drawArrays(g.TRIANGLES,0,3); g.readPixels(x,y,1,1,g.RGBA,g.UNSIGNED_BYTE,px); }
 const b=new Uint8Array(W*H*4); g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,b); let s=''; for(let i=0;i<b.length;i+=32768) s+=String.fromCharCode.apply(null,b.subarray(i,i+32768)); return btoa(s); }"""
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"]); s = t.new_page(); s.goto("about:blank")
    b = base64.b64decode(s.evaluate(JS, [W, H, FS])); t.close()
im = np.frombuffer(b, np.uint8).reshape(H, W, 4)[::-1].copy(); Image.fromarray(im).save(ham / "bulut_ham.png")
print("örtü", (im[..., 3] > 60).mean().round(3), "ışık ort", im[..., :3][im[..., 3] > 100].mean(0).round(0))
o = io.BytesIO(); Image.fromarray(im).save(o, "WEBP", quality=84, alpha_quality=90, method=6); v = o.getvalue()
(kok / "model/gok.js").write_text("window.DV_GOK='data:image/webp;base64," + base64.b64encode(v).decode() + "';\n"); print("KB", len(v) // 1024)
a = im[..., 3:] / 255.0; l = im[..., :3] / 255.0; gok = np.array([0.36, 0.6, 0.88]); on = (l[..., :1] * 0.6 + l[..., 1:2] * 0.4) * np.array([1, .97, .92]) + np.array([.1, .13, .2]) * (1 - l[..., :1])
Image.fromarray((np.clip(gok * (1 - a) + on * a, 0, 1) * 255).astype(np.uint8)).save(ham / "bulut_on.png")
