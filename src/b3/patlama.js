/* 3. bölüm gösterileri: hıçkırık (halka duman), tıkaç ışıltısı ve BÜYÜK PATLAMA (14 sn renk şöleni). Sahibi: patlama ajanı.
   Dinler: hickirik{guc} · tikac{no} · senlik{x,y} (dokunulan yerde küçük çiçek) · patlama{faz:'basla'} (senaryo yayar). Yayar: patlama{faz:'zirve' 2 sn | 'yagmur' 8 | 'bitti' 14},
     patlamaCicek{no, tur:'pop'|'ting'|'cicek'|'kalp'|'yildiz'|'ayak'|'dalga', x,y,z, guc} (ses her açılışa bağlanır).
   Saatler müzikle ortak (120 vuruş/dk): pop 0,35 · fıskiye+dalga 2 · ting 2,55 · çiçek 3, 4 · kalp 5 · yıldız 6 · ayak izi 7 · yedi renk 8-9,2 · en büyük 9,5.
   DV.patlama = { isik:{r,g,b,guc,x,y,z} (goruntu.js sahneye vurur), acik, t, basla(), sil(), hickir(guc), tikac(no) }
   Bütün hareket ekran kartında hesaplanır: her parça doğum anı + hız ile bir kez yazılır, karede yalnız birkaç sayı değişir (çöp yok).
   6 çizim: gök dalgası, fıskiyenin gövdesi, duman topları, duman halkaları, şeritler (kor fıskiyesi, çiçek yaprakları, izler), boyalı şekiller.
   Titreme/sarsıntı yok; her ışık en az 0,3 sn'de yumuşakça açılır. */
(function () {
  'use strict';
  var PC = DV.pc, KF = PC ? 1 : 0.55, TAU = Math.PI * 2, kis = DV.kis, yum = DV.yum;
  var rnd = DV.rasgele(20261223);
  var NS = PC ? 5200 : 2800, NR = PC ? 3000 : 1750, NB = PC ? 160 : 110, NH = 9;   // şekil, şerit, duman topu, duman halkası
  var DS = PC ? 380 : 220, DR = PC ? 190 : 110, DB = PC ? 40 : 22, DH = PC ? 6 : 2;   // her havuzun BAŞINDAKİ canlı (hıçkırık/tıkaç/dokunma) payı; gösteri yokken yalnız bunlar çizilir
  var SURE = 14, SON_P = 15;                                                        // gösteri; sonrasında hafif süren döngü
  var T = 0, basT = -1, faz = 0, ctx, U, acik = false, H = {}, K = new THREE.Vector3(), TK = new THREE.Vector3(), v0 = new THREE.Vector3();
  var ISK = [], isik = { r: 1, g: 0.6, b: 0.3, guc: 0, x: 0, y: 0, z: 0 };
  /* renkler: 0-6 gökkuşağı, 7 altın, 8 kor, 9 pembe, 10 krem, 11 beyaz */
  var RENK = ['#ff4058', '#ff8f2e', '#ffdc3a', '#5fe06a', '#35dcea', '#4f86ff', '#b964ff', '#ffc62e', '#ff6a1e', '#ff72bd', '#fff0c4', '#ffffff'].map(function (h) { return new THREE.Color(h); });
  var ALTIN = 7, KOR = 8, PEMBE = 9, KREM = 10, BEYAZ = 11;
  /* şekiller */
  var INCI = 0, YILDIZ = 1, KALP = 2, PIRIL = 3, AYAK = 4, KAGIT = 5, TOHUM = 6, CICEK = 7, HALE = 8, BKALP = 9, BYILDIZ = 10, BAYAK = 11, HALKA = 12, POP = 13;

  var ORT = 'uniform float uT; uniform vec4 uAgiz; uniform vec3 uRK[12]; uniform vec3 uIsR; uniform vec4 uFis;\nconst vec3 INK=vec3(0.0110,0.0070,0.0160);\n' +
    'vec3 yolu(vec3 o,vec3 v,float k,float g,float t){ float e=(1.0-exp(-k*t))/k; return o+v*e-vec3(0.0,g/k*(t-e),0.0); }\n';

  /* ---------- 1. boyalı şekiller ---------- */
  var vsS = 'attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3; attribute vec4 a4; varying vec2 vP; varying vec4 vC; varying vec4 vB; varying vec3 vD;\n' + ORT +
    // a0 yer, doğum | a1 hız, ömür | a2 sürtünme, ağırlık, boy, dönüş | a3 renk1, renk2, dönme hızı, şekil+tohum | a4 döngü, son boy, salınım, ağza bağlı
    'void main(){ float t=uT-a0.w; if(a4.x>0.0&&t>0.0) t=mod(t,a4.x); if(t<0.0||t>=a1.w||a1.w<=0.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }\n' +
    ' float a=t/a1.w, sek=floor(a3.w+0.001), toh=fract(a3.w); vec3 p=yolu(a0.xyz,a1.xyz,a2.x,a2.y,t); float gir=1.0-exp(-a2.x*t);\n' +
    ' float sa=a4.z*min(t,1.0); p.x+=sin(t*1.7+toh*40.0)*sa; p.z+=cos(t*1.3+toh*70.0)*sa; float b=mix(a2.z,a4.y,gir), al=1.0;\n' +
    ' if(sek>6.5){ al=smoothstep(0.0,0.3,t)*(1.0-smoothstep(0.45,1.0,a)); if(sek==12.0) al=smoothstep(0.0,0.08,a)*(1.0-smoothstep(0.3,1.0,a)); if(sek==13.0) al=1.0-smoothstep(0.7,1.0,a); }\n' +
    ' else b*=smoothstep(0.0,0.28,t)*(1.0-smoothstep(0.62,1.0,a))*(sek==3.0?0.72+0.28*sin(t*2.6+toh*40.0):1.0);\n' +
    ' if(a4.w>0.5){ p=uAgiz.xyz+p*uAgiz.w; b*=uAgiz.w; }\n' +
    ' vec4 mv=viewMatrix*vec4(p,1.0); float uz=max(-mv.z,0.1); if(sek<6.5){ b=max(b,uz*0.0022*smoothstep(0.0,0.3,t)*(1.0-smoothstep(0.8,1.0,a))); b=min(b,uz*(sek>4.5?0.016:0.05)); al*=smoothstep(5.0,10.0,uz); }\n' +
    ' float r=a2.w+a3.z*t; vec2 q=position.xy, bo=vec2(b); float par=0.0; if(sek==5.0||sek==6.0){ float d=cos(t*(1.6+toh*1.6)+toh*50.0); bo.x*=0.22+0.78*abs(d); par=abs(d); }\n' +
    ' float c=cos(r), s=sin(r); vec2 o=q*bo; mv.xy+=vec2(o.x*c-o.y*s,o.x*s+o.y*c); gl_Position=projectionMatrix*mv; vP=q; vC=vec4(uRK[int(a3.x)],al); vD=uRK[int(a3.y)]; vB=vec4(sek,toh,a,par); }';
  var fsS = 'varying vec2 vP; varying vec4 vC; varying vec4 vB; varying vec3 vD;\n' + ORT +
    'float yildiz(vec2 p,float r,float rf){ const vec2 k1=vec2(0.809016994,-0.587785252); const vec2 k2=vec2(-0.809016994,-0.587785252); p.x=abs(p.x); p-=2.0*max(dot(k1,p),0.0)*k1; p-=2.0*max(dot(k2,p),0.0)*k2; p.x=abs(p.x); p.y-=r; vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0.0,1.0); float h=clamp(dot(p,ba)/dot(ba,ba),0.0,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }\n' +
    'float el2(vec2 p,vec2 r){ return (length(p/r)-1.0)*min(r.x,r.y); }\n' +
    'float kalp(vec2 p){ float u=abs(p.x)*1.08, v=(p.y+0.12)*1.12-0.62*sqrt(u+0.0001)+0.12; return (length(vec2(u,v))-0.82)*0.72; }\n' +
    'float parmak(vec2 p,float a,float b){ float c=cos(a), s=sin(a); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c); float l=b*0.74, y=clamp(p.y,0.0,l), u=y/l; return min(length(vec2(p.x,p.y-y))-(0.165-0.030*u+0.013*cos(u*11.0)),el2(p-vec2(0.0,b+0.12),vec2(0.062,0.13))); }\n' + // boğumlu tombul parmak, önünde küçük tırnak
    'float ayak(vec2 p){ p/=1.18; float d=el2(p-vec2(0.0,-0.50),vec2(0.31,0.25)); return 1.18*min(d,min(parmak(p-vec2(0.0,-0.02),0.0,0.74),min(parmak(p-vec2(-0.27,-0.12),-0.74,0.62),parmak(p-vec2(0.27,-0.12),0.74,0.62)))); }\n' +
    'void bitir(vec3 c,float al,float op){ if(al<0.006) discard; gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,al*op); }\n' +
    'void main(){ vec2 p=vP; float sek=vB.x, toh=vB.y, a=vB.z, d=1.0, r=length(p); vec3 c=vC.rgb; float px=max(fwidth(p.x),fwidth(p.y)); float kal=clamp(px*1.3,0.10,0.22); float isik=0.0, golge=0.0;\n' +
    ' if(sek<0.5){ d=r-0.62; isik=1.0-smoothstep(0.26,0.34,r); float h=exp(-max(d,0.0)*5.0)*(1.0-smoothstep(0.75,1.0,r)); float aa=clamp(0.5-d/px,0.0,1.0); c=mix(c,vec3(1.0,0.98,0.9),isik*0.9); c=mix(c,INK,smoothstep(-kal-px,-kal+px,d)*0.9); bitir(mix(vC.rgb,c,aa),(aa+(1.0-aa)*h*0.55)*vC.a,mix(0.25,1.0,aa)); return; }\n' +
    ' else if(sek<1.5){ d=yildiz(p*1.04,0.9,0.5)-0.05; golge=step(p.y+p.x*0.4,-0.18); isik=step(length(p-vec2(-0.13,0.22)),0.13); }\n' +
    ' else if(sek<2.5){ d=kalp(p); isik=step(length((p-vec2(-0.36,0.26))*vec2(1.0,1.5)),0.17); golge=step(p.y+p.x*0.5,-0.42); }\n' +
    ' else if(sek<3.5){ vec2 q=abs(p); d=(pow(q.x+0.0001,0.55)+pow(q.y+0.0001,0.55)-1.0)*0.4; float aa=1.0-smoothstep(-0.02,0.05+px,d); float h=exp(-r*4.0)*(1.0-smoothstep(0.7,1.0,r)); c=mix(c,vec3(1.0),1.0-smoothstep(-0.32,-0.08,d)); bitir(c,max(aa,h*0.8)*vC.a,0.45); return; }\n' +
    ' else if(sek<4.5){ d=ayak(p); isik=step(length(p-vec2(-0.08,-0.28)),0.1); }\n' +
    ' else if(sek<5.5){ d=max(abs(p.x)-0.62,abs(p.y)-0.84); c*=0.72+0.4*vB.w; isik=0.75*smoothstep(0.9,1.0,vB.w); golge=step(p.y,-0.35); }\n' +
    ' else if(sek<6.5){ d=max(length(p-vec2(0.62,0.0))-1.08,length(p+vec2(0.62,0.0))-1.08); golge=step(0.0,p.x); isik=0.6*smoothstep(0.92,1.0,vB.w); }\n' +
    // açılan çiçek: iki kat taç yaprak, ortası altın
    ' else if(sek<7.5){ float an=atan(p.y,p.x); float n=toh<0.5?5.0:4.0; float y1=abs(cos(an*n)), y2=abs(sin(an*n)); float R1=0.50+0.42*pow(y1,0.55), R2=0.34+0.27*pow(y2,0.55); float d1=(r-R1)*0.8, d2=(r-R2)*0.8, d3=r-0.17; d=d1; kal=clamp(px*1.2,0.028,0.06); float g=r/R1;\n' +
    '   c=mix(vD,c,smoothstep(0.50,0.56,g)); c=mix(c,mix(c,vec3(1.0),0.55),smoothstep(0.80,0.84,g)); c=mix(c,INK,(1.0-smoothstep(0.0,0.10,y1))*0.55*step(R2,r)); if(d2<0.0){ float g2=r/R2; c=mix(mix(vec3(1.0,0.96,0.75),vD,0.35),mix(vD,vec3(1.0),0.35),smoothstep(0.62,0.68,g2)); c=mix(c,INK,(1.0-smoothstep(0.0,0.12,y2))*0.5); } c=mix(c,INK,(1.0-smoothstep(kal*0.4,kal*0.4+px,abs(d2)))*0.9); if(d3<0.0) c=mix(vec3(1.0,0.93,0.55),vec3(1.0,0.62,0.12),smoothstep(-0.07,-0.04,d3)); c=mix(c,INK,1.0-smoothstep(kal*0.4,kal*0.4+px,abs(d3)));\n' +
    '   float aa=clamp(0.5-d/px,0.0,1.0); c=mix(c,INK,smoothstep(-kal-px,-kal+px,d)); bitir(c,aa*vC.a*0.92,0.9); return; }\n' +
    // basamaklı yumuşak ışık diski
    ' else if(sek<8.5){ float an=atan(p.y,p.x); float w=r+0.03*sin(an*5.0+toh*20.0)+0.02*sin(an*9.0-toh*30.0); float f=0.30*(1.0-smoothstep(0.30,0.36,w))+0.22*(1.0-smoothstep(0.56,0.64,w))+0.15*(1.0-smoothstep(0.82,0.96,w)); f+=0.25*exp(-r*r*7.0); bitir(mix(mix(vD,c,0.45),c,smoothstep(0.1,0.5,r)),f*vC.a*0.8,0.75); return; }\n' +
    ' else if(sek<11.5){ d=sek<9.5?kalp(p):sek<10.5?yildiz(p*1.04,0.9,0.5)-0.05:ayak(p); kal=clamp(px*1.3,0.022,0.05); float ic=-d; vec3 k=mix(mix(vec3(1.0),c,0.55),c,smoothstep(0.05,0.09,ic)); k=mix(k,mix(c,vD,0.6),smoothstep(0.17,0.20,ic)); k=mix(k,vD,smoothstep(0.30,0.33,ic)); float ca=smoothstep(-0.2,0.2,sin(atan(p.y,p.x)*14.0)); k=mix(k,k*1.18+0.03,ca*smoothstep(0.1,0.16,ic));\n' +
    '   float aa=clamp(0.5-d/px,0.0,1.0), h=exp(-max(d,0.0)*9.0)*(1.0-smoothstep(0.85,1.0,r)); k=mix(k,INK,smoothstep(-kal-px,-kal+px,d)); bitir(mix(c,k,aa),(aa*0.9+(1.0-aa)*h*0.5)*vC.a,mix(0.2,0.85,aa)); return; }\n' +
    ' else if(sek<12.5){ float w=mix(0.045,0.010,a)*(0.55+0.45*sin(atan(p.y,p.x)*9.0+toh*20.0)); d=abs(r-0.9)-w; if(w<0.006) discard; kal=min(max(0.02,px*1.3),w*0.45); }\n' +
    // "pop!" yıldızı
    ' else { float an=atan(p.y,p.x); float tt=abs(fract(an*1.90986+0.25*sin(an*3.0))-0.5)*2.0; float R=0.58+0.34*tt*(0.75+0.25*sin(an*5.0+1.0)); d=(r-R)*0.7; kal=max(0.035,px*1.4); float g=r/R; c=mix(vec3(1.0,0.98,0.86),vec3(1.0,0.82,0.18),smoothstep(0.50,0.54,g)); c=mix(c,vec3(1.0,0.40,0.08),smoothstep(0.76,0.80,g)); }\n' +
    ' float aa=clamp(0.5-d/max(px,0.001),0.0,1.0); if(golge>0.5) c*=vec3(0.72,0.60,0.84); c=mix(c,vec3(1.0),isik*0.8); c=mix(c,INK,smoothstep(-kal-px*0.5,-kal+px*0.5,d)); bitir(c,aa*vC.a,1.0); }';

  /* ---------- 2. şeritler: yolunu iz gibi çizen boyalı damla (kor fıskiyesi, havai fişek yaprağı, roket izi) ---------- */
  var vsR = 'attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3; attribute vec4 a4; varying vec4 vS; varying vec3 vA, vZ; varying vec2 vE;\n' + ORT +
    // a0 yer, doğum | a1 hız, ömür | a2 sürtünme, ağırlık, iz süresi, yarım en | a3 baş rengi, kuyruk rengi, tohum, fıskiye mi | a4 döngü, -, -, ağza bağlı
    'void main(){ float t=uT-a0.w; if(a4.x>0.0&&t>0.0) t=mod(t,a4.x); float L=a2.z, om=a1.w; vec3 v=a1.xyz; float W=a2.w; if(a3.w>0.5){ if(uFis.x<0.02) t=-1.0; v*=vec3(uFis.y,uFis.x,uFis.y); W*=uFis.z*smoothstep(0.15,1.1,t); }\n' +
    ' if(t<0.0||t>=om+L||om<=0.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }\n' +
    ' float th=min(t,om), tb=max(t-L,0.0); vec3 A=yolu(a0.xyz,v,a2.x,a2.y,tb), B=yolu(a0.xyz,v,a2.x,a2.y,th); if(a4.w>0.5){ A=uAgiz.xyz+A*uAgiz.w; B=uAgiz.xyz+B*uAgiz.w; W*=uAgiz.w; }\n' +
    ' float uz=max(-(viewMatrix*vec4(B,1.0)).z,1.0); W*=smoothstep(0.0,0.25,t)*(1.0-0.75*smoothstep(0.45,1.0,t/(om+L))); W=max(W,uz*0.0013); float len=max(distance(A,B),0.01);\n' +
    ' float s=position.x*(len+W*1.1); float tau=mix(tb,th,min(s/len,1.0)); vec3 p=yolu(a0.xyz,v,a2.x,a2.y,tau), h=v*exp(-a2.x*tau)-vec3(0.0,a2.y/a2.x*(1.0-exp(-a2.x*tau)),0.0); if(a4.w>0.5) p=uAgiz.xyz+p*uAgiz.w; h=normalize(h+vec3(0.0,0.0001,0.0)); p+=h*max(s-len,0.0);\n' +
    ' vec3 yan=normalize(cross(h,normalize(cameraPosition-p))+vec3(0.00001,0.0,0.0)); p+=yan*position.y*W*1.15; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);\n' +
    ' vS=vec4(s,position.y*W*1.15,len,W); vA=uRK[int(a3.x)]; vZ=uRK[int(a3.y)]; vE=vec2(t/(om+L),a3.z); }';
  var fsR = 'varying vec4 vS; varying vec3 vA, vZ; varying vec2 vE;\n' + ORT +
    'void main(){ float s=vS.x, y=abs(vS.y), len=vS.z, W=vS.w, u=clamp(s/len,0.0,1.0); float r=W*(0.10+0.90*pow(u,0.8)); float d=s>len?length(vec2(s-len,y))-W:y-r; float px=max(fwidth(vS.x),fwidth(vS.y)); px=min(px,W*0.6);\n' +
    ' float aa=clamp(0.5-d/px,0.0,1.0); if(aa<0.02) discard; float kal=clamp(px*1.0,W*0.14,W*0.30); vec3 c=mix(vZ,vA,smoothstep(0.30,0.36,u)); c=mix(c,mix(vA,vec3(1.0,0.97,0.82),0.55),smoothstep(0.70,0.76,u)*step(d,-r*0.55)); c=mix(c,INK,smoothstep(-kal-px*0.5,-kal+px*0.5,d)*0.92*smoothstep(0.0,0.12,u));\n' +
    ' float al=aa*(1.0-smoothstep(0.72,1.0,vE.x))*smoothstep(0.0,0.1,u); gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,al*0.92); }';

  /* ---------- 3. duman: gerçek hacimli, tombul, iki tonlu boyalı bulut (top ve halka) ---------- */
  var LOB = 'float lob(vec3 n,float s){ float h=-1.0; for(int i=0;i<9;i++){ float f=float(i); float y=1.0-(f+0.5)*0.2222, q=sqrt(max(1.0-y*y,0.0)), an=f*2.39996+s*6.2832; h=max(h,dot(n,vec3(cos(an)*q,y,sin(an)*q))); } return h; }\n';
  var vsD = 'attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3; attribute vec4 a4; varying vec3 vN, vW; varying vec4 vC; varying float vQ;\n' + ORT + LOB +
    // a0 yer, doğum | a1 hız, ömür | a2 sürtünme, ağırlık, boy0, boy1 | a3 rgb, tohum | a4 döngü, halka yarıçapı0, yarıçapı1, ağza bağlı
    '#ifdef HALKA_D\n vec3 yz(float th,float fi,float R,float r,float s,float nb,float er,out float q){ r*=sqrt(clamp(1.0-er+0.8*abs(sin(th*nb+s*9.0))*min(er*3.0,1.0),0.0,1.0)); float l=abs(sin(th*nb+s*9.0+0.5*sin(fi+s*20.0)))*0.70+abs(sin(th*(nb+5.0)-fi*1.0+s*30.0))*0.30; q=l; float rr=r*(0.64+0.52*pow(l,0.6)); vec3 d=vec3(cos(th),0.0,sin(th)); return d*(R+cos(fi)*rr)+vec3(0.0,sin(fi)*rr,0.0); }\n#else\n vec3 yz(vec3 n,float r,float s,out float q){ float h=lob(n,s); q=smoothstep(0.62,0.98,h); return n*r*(0.60+0.46*sqrt(q)); }\n#endif\n' +
    'void main(){ float t=uT-a0.w; if(a4.x>0.0&&t>0.0) t=mod(t,a4.x); if(t<0.0||t>=a1.w||a1.w<=0.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; } float a=t/a1.w, toh=a3.w; vec3 p=yolu(a0.xyz,a1.xyz,a2.x,a2.y,t); float e=1.0-exp(-a2.x*t); float q,q1;\n' +
    '#ifdef HALKA_D\n float th=position.x*6.283185, fi=position.y*6.283185+t*0.9; float nb=floor(clamp(3.7*a4.z/a2.w,14.0,36.0)*0.5); float R=mix(a4.y,a4.z,e), er=0.0; float r=mix(a2.z,a2.w,e)*smoothstep(0.0,0.5,t)*(1.0+0.18*a);\n' +
    '  vec3 l=yz(th,fi,R,r,toh,nb,er,q), l1=yz(th+0.02,fi,R,r,toh,nb,er,q1), l2=yz(th,fi+0.06,R,r,toh,nb,er,q1); vec3 n=cross(l2-l,l1-l); vec3 dis=vec3(cos(th)*cos(fi),sin(fi),sin(th)*cos(fi)); n=length(n)>1e-7?normalize(n):dis; if(dot(n,dis)<0.0) n=-n; float eg=toh<0.5?0.20:-0.20, c=cos(eg), s=sin(eg); l.xy=mat2(c,-s,s,c)*l.xy; n.xy=mat2(c,-s,s,c)*n.xy; l.yz=mat2(0.940,-0.342,0.342,0.940)*l.yz; n.yz=mat2(0.940,-0.342,0.342,0.940)*n.yz;\n' +
    '#else\n vec3 n0=normalize(position); float r=mix(a2.z,a2.w,e)*smoothstep(0.0,0.45,t)*(1.0-smoothstep(0.5,1.0,a)); vec3 X=normalize(cross(n0,vec3(0.31,0.9,0.2))), Y=cross(n0,X); vec3 l=yz(n0,r,toh,q), l1=yz(normalize(n0+X*0.05),r,toh,q1), l2=yz(normalize(n0+Y*0.05),r,toh,q1); vec3 n=normalize(cross(l1-l,l2-l)+n0*1e-6); if(dot(n,n0)<0.0) n=-n;\n#endif\n' +
    ' if(a4.w>0.5){ p=uAgiz.xyz+p*uAgiz.w; l*=uAgiz.w; } p+=l; vN=n; vW=p; vQ=q; vC=vec4(a3.rgb,a); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }';
  var fsD = 'varying vec3 vN, vW; varying vec4 vC; varying float vQ; uniform vec3 uSisRenk; uniform vec3 uGunTon; uniform vec3 uIsikYon; uniform vec4 uKor;\n' + ORT +
    'void main(){\n#ifdef HALKA_D\n float so=1.0-smoothstep(0.50,0.97,vC.a); if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))>=so) discard;\n#endif\n vec3 N=normalize(vN), V=cameraPosition-vW; float uz=length(V); V/=uz; float l=dot(N,normalize(uIsikYon+vec3(0.0,0.55,0.0))); vec3 c=vC.rgb; float px=fwidth(l)+0.01;\n' +
    ' vec3 k=mix(c*vec3(0.90,0.78,0.94),c,smoothstep(0.02-px,0.05+px,l)); k=mix(k,mix(c,vec3(1.0),0.6),smoothstep(0.62-px,0.66+px,l)); k*=mix(uGunTon,vec3(1.0),0.55);\n' +
    ' vec3 A=uKor.xyz-vW; float ak=dot(N,normalize(A)); float yk=uKor.w*(0.35+0.65*exp(-length(A)*0.018)); k=mix(k,uIsR*(0.55+0.45*smoothstep(0.3,0.36,ak)),smoothstep(-0.05,0.02,ak)*0.7*yk); k+=uIsR*yk*0.12;\n' + // alttan vuran renkli ışık
    ' float f=dot(N,V); \n#ifdef HALKA_D\n float ink=1.0-smoothstep(0.10,0.20,f); ink=max(ink,(1.0-smoothstep(0.02,0.14,vQ))*0.30);\n#else\n float ink=1.0-smoothstep(0.16,0.27,f); ink=max(ink,(1.0-smoothstep(0.05,0.20,vQ))*' + (PC ? '0.4' : '0.08') + ');\n#endif\n k=mix(k,INK,ink*(1.0-0.75*smoothstep(0.55,0.95,vC.a))*(1.0-0.55*smoothstep(150.0,700.0,uz))); k=mix(k,uSisRenk,min(uz*0.0006,0.35)); gl_FragColor=vec4(k,0.6667);\n#include <colorspace_fragment>\n }';

  /* ---------- 2b. fıskiyenin gövdesi: tek parça boyalı ışık sütunu; içinden yukarı akan dalgalar, tepesi dillere ayrılır ---------- */
  var vsU = 'varying vec2 vQ; varying float vH; uniform vec3 uSut;\n' + ORT + 'void main(){ float H=(4.0+33.0*uFis.x*uFis.x)*1.25; vH=H; vec3 e=normalize(vec3(cameraPosition.z-uSut.z,0.0,uSut.x-cameraPosition.x)); vec3 p=uSut+e*position.x*13.0+vec3(0.0,(position.y*0.5+0.5)*H,0.0); vQ=vec2(position.x*13.0,position.y*0.5+0.5); gl_Position=uFis.x<0.02?vec4(2.0,2.0,2.0,1.0):projectionMatrix*viewMatrix*vec4(p,1.0); }';
  var fsU = 'varying vec2 vQ; varying float vH;\n' + ORT +
    'float dil(float x,float v,float y,float k,float s){ float w=mix(3.6,2.5,smoothstep(0.0,0.45,v))+1.5*smoothstep(0.55,0.85,v); w*=uFis.z*k*1.35; float t=uT*9.0; x+=(0.45*sin(y*0.42-t*0.55+s)+0.28*sin(y*0.93-t*0.8+s*2.0))*(0.35+v); w+=(0.30*sin(y*0.70-t*0.9+s*3.0)+0.22*sin(y*1.6-t*1.3+x))*k; float ust=0.80*mix(1.0,0.86,1.0-k)+0.10*sin(x*1.5+s+uT*1.1)+0.055*sin(x*3.1-uT*1.7+s); return max(abs(x)-w,(v-ust)*vH*0.55); }\n' +
    'void main(){ float x=vQ.x, v=vQ.y, y=v*vH; float d=dil(x,v,y,1.0,0.0), px=max(fwidth(x),fwidth(y)); float aa=clamp(0.5-d/px,0.0,1.0); vec3 c=mix(uRK[9],uRK[0],0.25); c=mix(c,uRK[8],1.0-smoothstep(-px,px,dil(x,v,y,0.86,0.6))); c=mix(c,uRK[7],1.0-smoothstep(-px,px,dil(x,v,y,0.62,1.7))); c=mix(c,vec3(1.0,0.95,0.70),1.0-smoothstep(-px,px,dil(x,v,y,0.34,2.9)));\n' +
    '  float kal=clamp(px*1.3,0.12,0.24); c=mix(c,INK,smoothstep(-kal-px*0.5,-kal+px*0.5,d)*0.85); float h=exp(-max(d,0.0)*0.55)*0.40*(1.0-smoothstep(9.0,13.0,abs(x)))*(1.0-smoothstep(0.85,1.0,v)); vec3 hc=mix(uRK[8],uRK[7],0.5); float al=aa+(1.0-aa)*h; if(al<0.01) discard; gl_FragColor=vec4(mix(hc,c,aa),1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,mix(h*0.35,1.0,aa)); }';

  /* ---------- 4. gök: çizgi roman ışın demeti, basamaklı parıltı ve gökyüzünü boyayan renk dalgaları ---------- */
  var vsG = 'varying vec3 vY; void main(){ vec3 d=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.0); vY=d*mat3(viewMatrix); gl_Position=vec4(position.xy,1.0,1.0); }';
  var fsG = 'varying vec3 vY; uniform vec3 uMer; uniform vec4 uDal; uniform vec4 uGok;\n' + ORT + // uDal: üç dalganın cephesi (radyan), - | uGok: ışın gücü, parıltı, -, -
    'vec3 kus(float x){ float f=clamp(x,0.0,0.9999)*7.0; int i=int(f); float g=smoothstep(0.80,1.0,fract(f)); vec3 a=uRK[6-i]; vec3 b=uRK[max(5-i,0)]; return mix(a,b,g); }\n' +
    'void main(){ vec3 v=normalize(vY), S=normalize(uMer-cameraPosition); float an=acos(clamp(dot(v,S),-1.0,1.0)); vec3 X=normalize(cross(vec3(0.0,1.0,0.0),S)), Y=cross(S,X); float az=atan(dot(v,Y),dot(v,X)); vec3 c=vec3(0.0); float al=0.0;\n' +
    ' if(uGok.x>0.003){ float w=sin(az*11.0+uT*0.10+0.6*sin(az*3.0)); float is=smoothstep(-0.12,0.12,w)*uGok.x*0.20*exp(-an*0.9); c+=uIsR*is; al+=is*0.35; float gl=(0.20*(1.0-smoothstep(0.14,0.17,an))+0.13*(1.0-smoothstep(0.29,0.34,an))+0.08*(1.0-smoothstep(0.50,0.60,an)))*uGok.y; c+=uIsR*gl; al+=gl*0.3; }\n' +
    ' for(int j=0;j<3;j++){ float on=j==0?uDal.x:j==1?uDal.y:uDal.z; if(on>0.0){ float dl=0.045*sin(az*7.0+uT*0.5+float(j)*2.0)+0.025*sin(az*13.0-uT*0.4); float en=0.34+on*0.16; float x=(on-an+dl)/en; if(x>0.0&&x<1.0){ float g=smoothstep(0.0,0.05,x)*(1.0-smoothstep(0.55,1.0,x))*0.62*(1.0-smoothstep(1.1,2.3,on))*smoothstep(0.02,0.25,on); c=mix(c,kus(1.0-x),g); al=mix(al,0.75,g); } } }\n' +
    ' if(al+c.r+c.g+c.b<0.006) discard; gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb,min(al,1.0)); }';

  /* ---------- havuzlar ---------- */
  function malz(ad, vs, fs, ek) { return new THREE.ShaderMaterial(Object.assign({ name: ad, vertexShader: vs, fragmentShader: fs, uniforms: U, fog: false, toneMapped: false }, ek)); }
  function say() { return { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; }
  function havuz(ad, taban, m, n, canli, sira) {
    var g = new THREE.InstancedBufferGeometry(); g.index = taban.index; g.setAttribute('position', taban.attributes.position); var d = new Float32Array(n * 20), b = new THREE.InstancedInterleavedBuffer(d, 20); b.setUsage(THREE.DynamicDrawUsage);
    for (var i = 0; i < 5; i++) g.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(b, 4, i * 4)); g.instanceCount = n;
    var o = new THREE.Mesh(g, m); o.name = 'pt_' + ad; o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = sira; o.visible = false; ctx.sahne.add(o);
    return { d: d, b: b, o: o, n: n, canli: canli, en: 0, yas: -1, i: canli, c: 0, son: -1 };
  }
  function yaz(h, i, x, y, z, dog, vx, vy, vz, om, a, b, c, e, f, g, k, l, m, n, p, q) { var d = h.d, j = i * 20; d[j] = x; d[j + 1] = y; d[j + 2] = z; d[j + 3] = dog; d[j + 4] = vx; d[j + 5] = vy; d[j + 6] = vz; d[j + 7] = om; d[j + 8] = a; d[j + 9] = b; d[j + 10] = c; d[j + 11] = e; d[j + 12] = f; d[j + 13] = g; d[j + 14] = k; d[j + 15] = l; d[j + 16] = m; d[j + 17] = n; d[j + 18] = p; d[j + 19] = q; }
  /* kur: gösteri baştan bir kez yazılır (doğum = gösteri saniyesi); canlı: hıçkırık ve tıkaç */
  var canliMi = false, DO = 0, per = 0, tasan = 0;
  function yer(h) { if (canliMi) { if (T >= canliSon && h.yas !== T) { h.yas = T; h.c = h.en = 0; } var i = h.c; h.en = Math.max(h.en, i + 1); h.c = (i + 1) % h.canli; return i; } if (h.i >= h.n) { tasan++; return -1; } return h.i++; }
  function sekil(s, x, y, z, vx, vy, vz, dog, om, k, g, b, b1, r1, r2, don, rot, sal) { var h = H.s, i = yer(h); if (i < 0) return; yaz(h, i, x, y, z, DO + dog, vx, vy, vz, om, k, g, b, rot || 0, r1, r2, don || 0, s + rnd() * 0.97, per, b1 === undefined ? b : b1, sal || 0, canliMi && !dunya ? 1 : 0); }
  function serit(x, y, z, vx, vy, vz, dog, om, k, g, L, W, r1, r2, fis, p) { var h = H.r, i = yer(h); if (i < 0) return; yaz(h, i, x, y, z, DO + dog, vx, vy, vz, om, k, g, L, W, r1, r2, rnd(), fis ? 1 : 0, p === undefined ? per : p, 0, 0, canliMi && !dunya ? 1 : 0); }
  function top(x, y, z, vx, vy, vz, dog, om, k, g, b0, b1, c) { var h = H.b, i = yer(h); if (i < 0) return; yaz(h, i, x, y, z, DO + dog, vx, vy, vz, om, k, g, b0, b1, c.r, c.g, c.b, rnd(), per, 0, 0, canliMi ? 1 : 0); }
  function halka(x, y, z, vy, dog, om, k, R0, R1, r0, r1, c) { var h = H.h, i = yer(h); if (i < 0) return; yaz(h, i, x, y, z, DO + dog, 0, vy, 0, om, k, 0, r0, r1, c.r, c.g, c.b, rnd(), per, R0, R1, canliMi ? 1 : 0); }
  var dunya = false;                                                 // canlı parça ağza değil dünyaya bağlı (Feza'nın çevresi)
  var DUM = [new THREE.Color('#fff6ea'), new THREE.Color('#ffdccb'), new THREE.Color('#ffd9ee'), new THREE.Color('#e2ecff')];

  /* ---------- gösterinin yapı taşları (x, y, z: ağzın üstünden, metre) ---------- */
  var cno = 0, OLAY = [], yon = { x: 0, y: 0, z: 0 };
  function fib(i, n) { var y = 1 - (i + 0.5) * 2 / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963; yon.x = Math.cos(a) * q; yon.y = y; yon.z = Math.sin(a) * q; return yon; }
  function is(t, r, guc, x, y, z) { var c = RENK[r]; ISK.push({ t: t + DO, r: c.r, g: c.g, b: c.b, guc: guc, x: x, y: y, z: z, per: per > 0 }); }
  function ol(t, tur, x, y, z, guc) { if (per === 0) OLAY.push({ t: t, v: { no: cno++, tur: tur, x: K.x + x, y: K.y + y, z: K.z + z, guc: guc } }); }
  function roket(t, x, y, z, r) { var s = 1.05, k = 1.15, q = (1 - Math.exp(-k * s)) / k, x0 = x * 0.12; serit(K.x + x0, K.y - 4, K.z, (x - x0) / q, (y + 4) / q, z / q, t - s, s - 0.08, k, 0.001, 0.26, 0.30, r, KREM); }
  function sac(t, x, y, z, R, n, r1, r2, sek, b) { // sonda kalan, ağır ağır inen pırıltılar
    n = Math.round(n * KF); for (var i = 0; i < n; i++) { var d = fib(i, n), q = R * (0.7 + rnd() * 0.35), k = 1.6; sekil(sek, K.x + x, K.y + y, K.z + z, d.x * q * k, d.y * q * k, d.z * q * k, t + 0.15 + rnd() * 0.5, 2.6 + rnd() * 1.4, k, 1.6, b, b, rnd() < 0.5 ? r1 : r2, r2, (rnd() - 0.5) * 1.6, rnd() * TAU, 0.4); }
  }
  /* terastaki göze göre yer: yana ve yukarı derece, uzaklık → krater ağzına göre metre (gösteri kadrajı buradan ayarlanır) */
  var GOZ = { x: -2, y: 81, m: 827 }, gy = { x: 0, y: 0, z: 0 };
  function gk(az, el, u) { az *= Math.PI / 180; el *= Math.PI / 180; gy.x = GOZ.x + Math.sin(az) * Math.cos(el) * u - K.x; gy.y = GOZ.y + Math.sin(el) * u - K.y; gy.z = -GOZ.m - Math.cos(az) * Math.cos(el) * u - K.z; return gy; }
  function cicekG(t, az, el, u, R, kat, uc, sessiz) { var q = gk(az, el, u); cicek(t, q.x, q.y, q.z, R, kat, uc, sessiz); }
  function bicimG(t, tur, az, el, u, R, r1, r2, ad) { var q = gk(az, el, u); bicim(t, tur, q.x, q.y, q.z, R, r1, r2, ad); }
  /* havai çiçek: ortada açılan boyalı çiçek, çevresinde kıvrılıp sarkan yapraklar */
  function cicek(t, x, y, z, R, kat, uc, sessiz) {
    var n, i, j, d, k = 1.75, q; roket(t, x, y, z, kat[0]);
    sekil(HALE, K.x + x, K.y + y, K.z + z, 0, 0, 0, t - 0.1, 2.6, 2.2, 0, R * 0.3, R * 1.45, kat[0], KREM);
    for (j = 0; j < kat.length; j++) { q = R * (1 - j * 0.68 / kat.length); n = Math.round((58 - j * 6) * Math.min(1.3, 0.55 + R / 28) * KF);
      for (i = 0; i < n; i++) { d = fib(i, n); var s = 0.94 + rnd() * 0.12; serit(K.x + x, K.y + y, K.z + z, d.x * q * k * s, d.y * q * k * s, d.z * q * k * s, t + j * 0.05, 1.7 + rnd() * 0.4, k, 2.6, 0.62, R * 0.027 + 0.06, kat[j], kat[(j + 1) % kat.length]);
        if (j === 0 && i % 2 === 0) sekil(uc, K.x + x, K.y + y, K.z + z, d.x * q * k * 1.12, d.y * q * k * 1.12, d.z * q * k * 1.12, t, 3 + rnd() * 0.5, k, 2.2, 0.35 + R * 0.028, undefined, kat[0], KREM, (rnd() - 0.5) * 1.2, uc === KALP ? 0 : rnd() * TAU, 0.2); } }
    sekil(CICEK, K.x + x, K.y + y, K.z + z + 0.5, 0, -0.4, 0, t, 2.7, 2.4, 0.1, R * 0.07, R * 0.40, kat[0], kat[1 % kat.length], 0.12, rnd() * TAU);
    sac(t + 0.9, x, y, z, R * 0.95, 26, kat[0], ALTIN, PIRIL, 0.7 + R * 0.02); is(t, kat[0], kis(R / 22, 0.4, 1), x, y, z); if (!sessiz) ol(t, 'cicek', x, y, z, kis(R / 26, 0.3, 1));
  }
  /* biçimli patlama: kalp, yıldız, dinozor ayak izi; hep bize dönük */
  function kontur(tur, u) { var a = u * TAU, s, r;
    if (tur === KALP) { s = Math.sin(a); yon.x = 0.78 * s * s * s * 1.06; yon.y = 0.83 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + 0.02; return yon; }
    if (tur === YILDIZ) { var f = u * 10, i = Math.floor(f), g = f - i, a0 = i * Math.PI / 5, a1 = (i + 1) * Math.PI / 5, r0 = i % 2 ? 0.42 : 0.93, r1 = i % 2 ? 0.93 : 0.42; yon.x = Math.sin(a0) * r0 * (1 - g) + Math.sin(a1) * r1 * g; yon.y = Math.cos(a0) * r0 * (1 - g) + Math.cos(a1) * r1 * g; return yon; }
    /* ayak izi: topuk + üç parmak, her birinin çevresi ayrı dolaşılır */
    var k = Math.min(3, Math.floor(u * 4)), w = (u * 4 - k) * TAU, b, ac; if (!k) { yon.x = 1.18 * 0.36 * Math.sin(w); yon.y = 1.18 * (-0.50 + 0.30 * Math.cos(w)); return yon; }
    b = k === 1 ? 0.74 : 0.60; ac = k === 1 ? 0 : k === 2 ? -0.74 : 0.74; r = (Math.cos(w) + 1) / 2; var Y = -0.21 + r * (b + 0.30), X = Math.sin(w) * 0.215 * (1 - 0.72 * r * r);
    yon.x = 1.18 * ((k === 2 ? -0.27 : k === 3 ? 0.27 : 0) + X * Math.cos(ac) + Y * Math.sin(ac)); yon.y = 1.18 * ((k === 1 ? -0.02 : -0.12) - X * Math.sin(ac) + Y * Math.cos(ac)); return yon; }
  function bicim(t, tur, x, y, z, R, r1, r2, ad) {
    var n = Math.round((PC ? 72 : 48)), i, k = 2.1, buyuk = tur === KALP ? BKALP : tur === YILDIZ ? BYILDIZ : BAYAK; roket(t, x, y, z, r1);
    sekil(HALE, K.x + x, K.y + y, K.z + z - 1, 0, 0, 0, t - 0.1, 3.4, 2.0, 0, R * 0.3, R * 1.55, r1, r2);
    sekil(buyuk, K.x + x, K.y + y, K.z + z, 0, -0.25, 0, t, 2.55, k, 0.05, R * 0.1, R, r1, r2, 0, 0);
    for (i = 0; i < n; i++) { kontur(tur, i / n); var q = R * 1.13 * k; sekil(i % 3 || tur === AYAK ? INCI : tur, K.x + x, K.y + y, K.z + z + 0.4, yon.x * q, yon.y * q, 0, t, 3.7 + rnd() * 0.4, k, 0.35, i % 3 ? 0.45 + R * 0.012 : 0.7 + R * 0.03, undefined, i % 3 ? KREM : r2, KREM, 0, 0, 0.05); }
    n = Math.round(36 * KF); for (i = 0; i < n; i++) { var a = i / n * TAU + 0.05, w = R * (1.5 + 0.25 * (i % 2)) * 1.6; serit(K.x + x, K.y + y, K.z + z - 1, Math.cos(a) * w, Math.sin(a) * w, (rnd() - 0.5) * 4, t, 1.5, 1.6, 2.2, 0.5, R * 0.02 + 0.05, i % 2 ? r1 : r2, r1); }
    sac(t + 1.2, x, y, z, R * 1.0, 30, r1, r2, PIRIL, 1.0); is(t, r1, 1, x, y, z); ol(t, ad, x, y, z, 1);
  }
  function kagit(t0, t1, n, y0, y1) { // süzülerek inen parlak kâğıt ve tohum yağmuru
    n = Math.round(n * KF); for (var i = 0; i < n; i++) { var x = (rnd() - 0.5) * 92, z = -18 + rnd() * 92, s = rnd(), h = y0 + rnd() * (y1 - y0) - Math.max(z - 20, 0) * 0.35; sekil(s < 0.62 ? KAGIT : s < 0.86 ? TOHUM : s < 0.94 ? YILDIZ : KALP, K.x + x, 80 + h, -884 + z, (rnd() - 0.5) * 3, 2, (rnd() - 0.5) * 3, t0 + rnd() * (t1 - t0), 9 + rnd() * 3, 1.3, 3.6 + rnd() * 1.6, 0.36 + rnd() * 0.26, undefined, Math.floor(rnd() * 7), KREM, (rnd() - 0.5) * 1.8, rnd() * TAU, 0.9); }
  }

  var DAL = [2.0, 5.0, 9.5], GOST = null;
  function gosteriKur() {
    var i, n, a, d; per = 0; DO = 0; canliMi = false;
    /* 0,35 POP: kaya öne hoplar, havada asılı döner (yolu yanardag.js FIRLA); parlama 0,25 sn sonra kayanın ARKASINDA açılır */
    var F = DV.yanardag && DV.yanardag.FIRLA || { asi: [0, 49, 38], yildiz: [58, 141, -14], t2: 1.2, k: 1.6 }, A = F.asi, Q = F.yildiz, zt = K.z - (DV.yanardag && DV.yanardag.EGIK || 0), px = K.x, py = K.y + 13, pz = zt + 20, fk = (1 - Math.exp(-F.k)) / F.k, sx = K.x + A[0], sy = 80 + A[1] - 2.8, sz = zt + A[2] + 1, wx = (Q[0] - A[0]) / fk, wy = (Q[1] - A[1] + 2.8) / fk, wz = (Q[2] - A[2] - 1) / fk, t2 = 0.35 + F.t2;
    var tx = TK.x - K.x, ty = TK.y - K.y, tz = TK.z - K.z; ol(0.35, 'pop', tx, ty, tz, 1); is(0.6, ALTIN, 0.7, 0, 4, 0);
    sekil(POP, px, py, pz, 0, 0, 0, 0.60, 1.15, 6, 0, 5, 38, ALTIN, KOR, 0, 0.1); sekil(HALE, px, py, pz - 2, 0, 0, 0, 0.58, 2.0, 3, 0, 5, 40, ALTIN, KREM);
    sekil(HALKA, px, py, pz, 0, 0, 0, 0.62, 1.2, 2.6, 0, 10, 52, KREM, KREM);
    serit(sx, sy, sz, wx, wy, wz, t2, 1.0, F.k, 0.001, 0.55, 2.4, ALTIN, PEMBE);
    for (i = -1; i < 2; i += 2) serit(sx + i * 3.4, sy, sz, wx, wy, wz, t2 + 0.06, 0.94, F.k, 0.001, 0.45, 1.0, i < 0 ? 4 : 6, KREM);
    for (i = 0; i < 6; i++) { d = (1 - Math.exp(-F.k * (0.05 + i * 0.12))) / F.k; top(sx + wx * d, sy + wy * d, sz + wz * d, 0, 1, 0, t2 + 0.10 + i * 0.12, 2.2, 1, 0, 1.4, 3.6 - i * 0.2, DUM[i % 4]); }
    n = Math.round(34 * KF); for (i = 0; i < n; i++) { a = i / n * TAU; serit(K.x + Math.cos(a) * 9, K.y - 4, K.z + Math.sin(a) * 9, Math.cos(a) * 15, 24 + rnd() * 12, Math.sin(a) * 15, 0.36, 1.7, 0.9, 11, 0.4, 0.45, i % 7, KREM); }
    n = 22; for (i = 0; i < n; i++) { a = i / n * TAU + rnd() * 0.2; top(K.x + Math.cos(a) * 11, K.y - 1, K.z + Math.sin(a) * 11, Math.cos(a) * 12, 5 + rnd() * 3, Math.sin(a) * 12, 0.36 + rnd() * 0.1, 3.6 + rnd(), 1.5, -0.4, 1.3, 2.6 + rnd() * 1.4, DUM[i % 4]); }
    /* 2,55 yıldız olup "ting" */
    tx = Q[0]; ty = 80 + Q[1] - K.y; tz = zt + Q[2] - K.z; ol(2.55, 'ting', tx, ty, tz, 0.5); is(2.55, KREM, 0.35, tx, ty, tz);
    sekil(PIRIL, K.x + tx, K.y + ty, K.z + tz, 0, 0, 0, 2.4, 1.9, 5, 0, 5, 17, KREM, BEYAZ, 0.3); sekil(YILDIZ, K.x + tx, K.y + ty, K.z + tz + 1, 0, 0, 0, 2.45, 2.4, 4, 0, 6, 13, ALTIN, KREM, 0.5, 0); for (i = 0; i < 10; i++) { a = i / 10 * TAU; sekil(YILDIZ, K.x + tx, K.y + ty, K.z + tz, Math.cos(a) * 16, Math.sin(a) * 16, 0, 2.55, 1.7, 2.2, 2, 1.0, undefined, ALTIN, KREM, 0.8, a); }
    /* 0,9'dan başlayan, 2. saniyede coşan kor fıskiyesi (boyu uFis ile yükselip alçalır; sonra hafifçe sürer) */
    var FR = [ALTIN, KOR, PEMBE, ALTIN, 4, KOR, ALTIN, 6, 0], FQ = [KOR, PEMBE, 6, KOR, 5, 0, PEMBE, PEMBE, KOR];
    n = Math.round(230 * KF); for (i = 0; i < n; i++) { a = i * 2.399963; var g = Math.sqrt((i + 0.5) / n), h = rnd(), yv = 42 - 15 * g + rnd() * 6, p = 4.2, b = 0.35 + 1.25 * h * h; serit(K.x + Math.cos(a) * 2.6 * g, K.y - 8, K.z + Math.sin(a) * 2.6 * g, Math.cos(a) * (1.2 + 12.5 * g), yv, Math.sin(a) * (1.2 + 12.5 * g), 0.9 - p + (i * 0.7548777 % 1) * p, p - 0.7, 0.24, 13, 0.16 + 0.42 * rnd(), b * (1 - 0.3 * g), g < 0.3 ? KREM : FR[i % 9], g < 0.3 ? ALTIN : FQ[i % 9], true, p); }
    is(1.9, ALTIN, 0.9, 0, 20, 0); ol(DAL[0], 'dalga', 0, 12, 0, 0.7);
    /* çiçekler */
    cicekG(3.0, -30, 37, 62, 13, [PEMBE, ALTIN], INCI);
    cicekG(4.0, 30, 39, 62, 13, [4, 5, KREM], YILDIZ); cicekG(4.12, -22, 53, 66, 10, [2, 3], INCI, true);
    bicimG(5.0, KALP, 0, 53, 62, 10.5, 0, PEMBE, 'kalp'); ol(5.02, 'dalga', 0, 20, 0, 0.7);
    cicekG(5.5, 37, 23, 58, 9, [6, PEMBE], KALP, true);
    bicimG(6.0, YILDIZ, -30, 41, 60, 12.5, 2, 1, 'yildiz'); cicekG(6.5, 31, 47, 66, 10, [3, 4], INCI, true);
    bicimG(7.0, AYAK, 26, 40, 60, 13.5, 6, PEMBE, 'ayak');
    /* yedi renk, soldan sağa bir yay */
    for (i = 0; i < 7; i++) { a = (i - 3) / 3; cicekG(8.0 + i * 0.2, a * 40, 54 - 24 * a * a, 62, 8.5, [i, (i + 1) % 7], i % 2 ? YILDIZ : INCI, true); ol(8.0 + i * 0.2, 'cicek', gy.x, gy.y, gy.z, 0.55); }
    /* 9,5 en büyüğü: yedi kat gökkuşağı */
    cicekG(9.5, 0, 54, 60, 22, [0, 1, 2, 3, 4, 5, 6], YILDIZ, true); ol(9.5, 'cicek', gy.x, gy.y, gy.z, 1); is(9.55, ALTIN, 1, gy.x, gy.y, gy.z); ol(9.52, 'dalga', 0, 20, 0, 1);
    for (i = 0; i < 2; i++) halka(K.x, K.y + 4, K.z, 24, 2.0 + i * 8.6, 3.1 + i, 0.75, 7, 17, 0.9, 1.3, DUM[(i + 1) % 4]);
    n = PC ? 60 : 34; for (i = 0; i < n; i++) { a = i * 2.4; top(K.x + Math.cos(a) * 9, K.y - 7, K.z + Math.sin(a) * 9, Math.cos(a) * 6, 4 + rnd() * 3, Math.sin(a) * 6, 1.4 + i * 9.5 / n, 3 + rnd(), 0.9, 0, 1.0, 2.4 + rnd() * 1.3, DUM[i % 4]); }
    kagit(8.0, 13.2, 900, 26, 62);
    /* sonrasında hafif süren kutlama: 15 sn'lik döngü */
    per = SON_P; DO = SURE; var P = [[1.8, -31, 34, 8, [4, KREM]], [4.4, 30, 38, 9, [PEMBE, 2]], [6.8, -22, 46, 8, [2, 1]], [9.2, 34, 27, 8, [6, 4]], [11.4, -35, 24, 8, [0, ALTIN]], [13.2, 20, 48, 9, [3, 2]]];
    for (i = 0; i < P.length; i++) { cicekG(P[i][0], P[i][1], P[i][2], 66, P[i][3], P[i][4], i % 2 ? YILDIZ : INCI, true); }
    halka(K.x, K.y + 2, K.z, 16, 9.5, 5, 0.6, 7, 15, 1.0, 1.6, DUM[0]);
    kagit(0, SON_P, 560, 24, 50); per = 0; DO = 0;
    OLAY.sort(function (p, q) { return p.t - q.t; });
    GOST = [H.s, H.r, H.b, H.h]; GOST.forEach(function (h) { h.d0 = new Float32Array(h.i); for (var j = h.canli; j < h.i; j++) { h.d0[j] = h.d[j * 20 + 3]; h.d[j * 20 + 3] = 1e7; } h.b.needsUpdate = true; });
    DV.patlama.sayim = { sekil: H.s.i, serit: H.r.i, top: H.b.i, halka: H.h.i, tasan: tasan };
  }
  function dogumlar(t0) { GOST.forEach(function (h) { for (var j = h.canli; j < h.i; j++) h.d[j * 20 + 3] = t0 < 0 ? 1e7 : t0 + h.d0[j]; h.b.needsUpdate = true; }); }

  /* ---------- hıçkırık ve tıkaç (canlı) ---------- */
  function agizBul() {
    var D = DV.yanardag, A = U.uAgiz.value; if (D && D.agiz) { D.agiz(v0); A.set(v0.x, v0.y, v0.z, D.olcek || 1); } else A.set(K.x, K.y, K.z, 1);
    var u = ctx.kamera.position.distanceTo(v0.set(A.x, A.y, A.z)) / Math.max(A.w, 0.001); A.w *= 1 + 1.3 * yum(150, 600, u); // uzaktan da seçilsin
  }
  var canliSon = -1;
  function canliBit(om) { canliSon = Math.max(canliSon, T + om); for (var i = 0; i < 4; i++) GOST[i].b.needsUpdate = true; }
  function hickir(guc, etki) {
    if (!GOST) return; guc = kis(guc === undefined ? 0.6 : guc, 0, 1); agizBul(); canliMi = true; DO = T; per = 0; var i, a, n;
    halka(0, -1, 0, 13 + 6 * guc, 0.30, 5 + guc, 0.6, 6, 15 + 9 * guc, 1.6 + guc, 2.6 + 1.3 * guc, DUM[0]);
    for (i = 0; i < 4 + 3 * guc; i++) { a = rnd() * TAU; top(Math.cos(a) * 5, -2, Math.sin(a) * 5, Math.cos(a) * 3, 9 + rnd() * 5, Math.sin(a) * 3, 0.26 + i * 0.05, 2.4 + rnd(), 0.9, -0.2, 1, 2.2 + 1.5 * guc, DUM[i % 4]); }
    sekil(HALE, 0, 3, -11, 0, 0, 0, 0.2, 1.7, 3, 0, 5, 20 + 12 * guc, ALTIN, KREM); n = 7 + Math.round(9 * guc);
    for (i = 0; i < n; i++) { a = i / n * TAU + rnd() * 0.3; serit(Math.cos(a) * 3, -2, Math.sin(a) * 3, Math.cos(a) * (5 + 4 * guc), 15 + rnd() * 10 * (0.5 + guc), Math.sin(a) * (5 + 4 * guc), 0.28 + rnd() * 0.1, 1.5, 0.6, 12, 0.3, 0.5, i % 2 ? ALTIN : KOR, i % 2 ? KOR : PEMBE); }
    /* çevredeki tohumlar hop diye zıplar */
    var o = DV.durum.oyuncu; dunya = true; n = Math.round((10 + 16 * guc) * (PC ? 1 : 0.7));
    for (i = 0; i < n; i++) { a = rnd() * TAU; var r = 2.5 + rnd() * 9, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; sekil(i % 3 ? TOHUM : PIRIL, x, DV.yol.yukseklik(x, z) + 0.15, z, (rnd() - 0.5) * 0.8, 2.6 + rnd() * 1.6, (rnd() - 0.5) * 0.8, 0.35 + r * 0.03, 2.4 + rnd(), 1.6, 2.6, 0.09 + rnd() * 0.05, undefined, i % 3 ? KREM : ALTIN, KREM, (rnd() - 0.5) * 3, rnd() * TAU, 0.35); }
    /* gökten Feza'nın çevresine süzülen renkli, zararsız kıvılcımlar: güç arttıkça çoğalır */
    n = Math.round((8 + 34 * guc) * (PC ? 1 : 0.6)); for (i = 0; i < n; i++) { x = o.x + (rnd() - 0.5) * 26; z = o.z - 24 + rnd() * 27; var yu = Math.max(DV.yol.yukseklik(x, z), o.y) + 7 + rnd() * 9; sekil([PIRIL, INCI, YILDIZ, PIRIL, KALP][i % 5], x, yu, z - 3, (rnd() - 0.5) * 1.4, 1.2, 2.2 + rnd() * 2, 0.7 + rnd() * 1.4, 4.2 + rnd() * 1.6, 0.9, 1.7 + rnd() * 0.7, 0.16 + 0.10 * guc + rnd() * 0.10, undefined, i % 7, KREM, (rnd() - 0.5) * 2, rnd() * TAU, 0.8); }
    if (etki === 'kivilcim') {   // kıvılcım yağmuru: ağızdan gökkuşağı fıskiyesi, sonra yolun üstüne iri, kuyruklu, renkli kıvılcımlar
      dunya = false; for (i = 0; i < 21; i++) { a = i / 21 * TAU; serit(Math.cos(a) * 4, 0, Math.sin(a) * 4, Math.cos(a) * (9 + rnd() * 6), 26 + rnd() * 14, Math.sin(a) * (9 + rnd() * 6), 0.28 + rnd() * 0.3, 2.2, 0.6, 14, 0.4, 1.3, i % 7, KREM); }
      dunya = true; n = PC ? 90 : 56; for (i = 0; i < n; i++) { var yb = (rnd() - 0.5) * 17, il = 9 + rnd() * 25; if (Math.abs(yb - o.d) < 1.3) yb += yb < o.d ? -1.6 : 1.6; DV.yol.dunya(o.m + il, yb, v0); x = v0.x; z = v0.z; yu = DV.yol.yukseklik(x, z) + 3.6 + rnd() * 4.2; a = 0.4 + rnd() * 2.8; r = 0.40 + rnd() * 0.28;
        sekil([INCI, PIRIL, KALP, PIRIL][i % 4] /* yıldız yok: toplanan yıldızla karışmasın */, x, yu, z, 0, -2.0, 0, a, 2.6, 0.5, 1.3, r, r * 0.8, i % 7, KREM, (rnd() - 0.5) * 3, rnd() * TAU, 0.5); if (il > 17) serit(x, yu + 0.3, z, 0, -2.0, 0, a, 2.4, 0.5, 1.3, 0.35, 0.12, i % 7, KREM); }
    }
    dunya = false; canliMi = false; canliBit(7);
  }
  function tikac(no) {
    if (!GOST) return; no = kis(no || 1, 1, 3); agizBul(); canliMi = true; DO = T; per = 0; var i, a, n = 8 + no * 7, g = no / 3;
    /* ışık kayanın ARKASINDAN sızar, yüzü örtülmez; dumancıklar yalnız yanlarda ve arkada */
    sekil(HALE, 0, 3, -9, 0, 0, 0, 0.12, 1.7 + g, 2.6, 0, 8, 17 + 11 * g, KOR, ALTIN); if (no > 1) sekil(HALKA, 0, 4, -8, 0, 0, 0, 0.2, 1.2, 2.0, 0, 9, 15 + 10 * g, ALTIN, KREM);
    for (i = 0; i < n; i++) { a = Math.PI * (0.94 + 1.12 * i / n + rnd() * 0.05); var c = Math.cos(a), s = Math.sin(a); serit(c * 9.5, -7, s * 9 - 2, c * (4 + 8 * g), 14 + 12 * g + rnd() * 7, s * (4 + 7 * g), 0.12 + rnd() * 0.25, 1.4 + 0.4 * g, 0.7, 13, 0.2 + rnd() * 0.25, 0.3 + 0.55 * g * rnd(), [KREM, ALTIN, KOR, PEMBE, 4][i % (2 + no)], i % 2 ? KOR : PEMBE); }
    n = 6 + no * 3; for (i = 0; i < n; i++) { a = Math.PI * (-0.08 + 1.16 * i / (n - 1)); top(Math.cos(a) * 11, -5, -Math.sin(a) * 9, Math.cos(a) * 6, 3 + 3 * g, -3, 0.12 + rnd() * 0.15, 2 + g, 1.4, -0.2, 0.8, 1.5 + 1.3 * g, DUM[i % 4]); }
    canliMi = false; canliBit(5); tikT = T; tikG = 0.3 + 0.25 * g;
  }
  var tikT = -99, tikG = 0, senNo = 0, senV = new THREE.Vector3(), senO = { no: -1, tur: 'cicek', x: 0, y: 0, z: 0, guc: 0.35 };
  /* senlik{x,y} (ekran pikseli): çocuğun dokunduğu yönde, gökte küçük yumuşak bir çiçek */
  function senlik(px, py) {
    if (!GOST) return; var c = ctx.kamera, i, d, n = PC ? 26 : 18, R = 7.5, k = 1.9, r1 = senNo % 7, r2 = (senNo * 3 + 2) % 7, uc = [YILDIZ, KALP, INCI, AYAK][senNo % 4]; senNo++;
    senV.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(c).sub(c.position).normalize(); if (senV.y < 0.16) { senV.y = 0.16; senV.normalize(); } var x = c.position.x + senV.x * 48, y = c.position.y + senV.y * 48, z = c.position.z + senV.z * 48;
    canliMi = dunya = true; DO = T; per = 0; sekil(HALE, x, y, z, 0, 0, 0, 0, 1.9, 3, 0, R * 0.3, R * 1.4, r1, KREM); sekil(CICEK, x, y, z, 0, -0.4, 0, 0.02, 2.0, 3, 0.1, R * 0.08, R * 0.40, r1, r2, 0.15, rnd() * TAU);
    for (i = 0; i < n; i++) { d = fib(i, n); serit(x, y, z, d.x * R * k, d.y * R * k, d.z * R * k, 0.02, 1.5, k, 2.4, 0.5, 0.24, i % 2 ? r1 : r2, i % 2 ? r2 : r1); if (i % 2) sekil(uc, x, y, z, d.x * R * k * 1.15, d.y * R * k * 1.15, d.z * R * k * 1.15, 0.02, 2.4, k, 2.2, 0.55, undefined, r1, KREM, 0, uc === KALP || uc === AYAK ? 0 : rnd() * TAU, 0.15); }
    canliMi = dunya = false; canliBit(3.2); senO.x = x; senO.y = y; senO.z = z; DV.olay('patlamaCicek', senO);
  }

  /* ---------- akış ---------- */
  var oSira = 0, FAZ = [['zirve', 2], ['yagmur', 8], ['bitti', SURE]];
  function basla() { if (!GOST || acik) return; acik = true; for (var i = 0; i < H.h.canli; i++) { var j = i * 20, q = T - H.h.d[j + 3]; if (q < H.h.d[j + 7]) H.h.d[j + 7] = Math.min(H.h.d[j + 7], Math.max(q + 0.8, 3)); } // son hıçkırığın halkası gösteriyi örtmesin
     basT = T; faz = 0; oSira = 0; dogumlar(T); }
  function sil() { if (!GOST) return; if (acik) dogumlar(-1); acik = false; basT = -1; faz = 0; oSira = 0; isik.guc = 0; canliSon = -1; tikT = -99; for (var i = 0; i < 4; i++) { var h = GOST[i]; for (var j = 0; j < h.canli; j++) h.d[j * 20 + 7] = 0; h.b.needsUpdate = true; } }
  function isikHesap(t) {
    var R = 0, G = 0, B = 0, X = 0, Y = 0, Z = 0, w = 0, i, q, a;
    for (i = 0; i < ISK.length; i++) { q = ISK[i]; a = t - q.t; if (q.per && a > 0) a = a % SON_P; if (a <= -0.05 || a > 4) continue; a = q.guc * yum(-0.05, 0.4, a) * (1 - yum(0.5, 3.4, a)); R += q.r * a; G += q.g * a; B += q.b * a; X += q.x * a; Y += q.y * a; Z += q.z * a; w += a; }
    var f = U.uFis.value.x * 0.55, c = RENK[KOR]; R += c.r * f; G += c.g * f; B += c.b * f; Y += 14 * f; w += f; if (w < 0.001) { isik.guc = 0; return; }
    isik.r = R / w; isik.g = G / w; isik.b = B / w; isik.x = K.x + X / w; isik.y = K.y + Y / w; isik.z = K.z + Z / w; isik.guc = 1 - Math.exp(-w * 1.15);
  }
  function dalga(g, t0) { var a = g - t0; return a <= 0 || a > 6 ? 0 : 2.5 * (1 - Math.exp(-a * 0.55)) + 0.0001; }
  function guncelle(dt, t) {
    T = t; U.uT.value = T; var g = acik ? T - basT : -1, canli = T < canliSon, gor = acik || canli; H.s.o.visible = H.r.o.visible = H.b.o.visible = H.h.o.visible = gor; H.u.visible = acik; H.g.visible = acik || T - tikT < 3; H.s.o.geometry.instanceCount = !gor ? 0 : acik ? H.s.i : H.s.en; H.r.o.geometry.instanceCount = !gor ? 0 : acik ? H.r.i : H.r.en; H.b.o.geometry.instanceCount = !gor ? 0 : acik ? H.b.i : H.b.en; H.h.o.geometry.instanceCount = !gor ? 0 : acik ? H.h.i : H.h.en; if (gor) agizBul();
    if (acik) {
      while (oSira < OLAY.length && OLAY[oSira].t <= g) DV.olay('patlamaCicek', OLAY[oSira++].v); while (faz < FAZ.length && g >= FAZ[faz][1]) DV.olay('patlama', { faz: FAZ[faz++][0] });
      var y = (0.5 * yum(0.8, 1.7, g) + 0.5 * yum(1.7, 2.7, g)) * (1 - 0.46 * yum(10.4, 14.5, g)); U.uFis.value.set(y * (0.97 + 0.03 * Math.sin(g * 1.3)), 0.30 + 0.70 * y, 0.35 + 0.65 * y, 0);
      isikHesap(g); U.uDal.value.set(dalga(g, DAL[0]), dalga(g, DAL[1]), dalga(g, DAL[2]), 0);
      U.uIsR.value.setRGB(isik.r, isik.g, isik.b); U.uGok.value.set(isik.guc * (g < SURE ? 1 : 0.7), isik.guc, 0, 0); U.uKor.value.set(isik.x, isik.y, isik.z, isik.guc);
    } else if (canli) { var a = T - tikT, A = U.uAgiz.value; isik.guc = a < 3 ? tikG * yum(0.05, 0.4, a) * (1 - yum(0.6, 2.6, a)) : 0; isik.r = 1; isik.g = 0.45; isik.b = 0.12; isik.x = K.x; isik.y = K.y; isik.z = K.z; U.uIsR.value.setRGB(1, 0.5, 0.16); U.uDal.value.set(0, 0, 0, 0); U.uGok.value.set(isik.guc * 1.3, isik.guc * 0.8, 0, 0); U.uKor.value.set(A.x, A.y - 4 * A.w, A.z, 0.75); }
    else isik.guc = 0;
  }

  DV.patlama = { isik: isik, basla: function () { DV.olay('patlama', { faz: 'basla' }); }, sil: sil, hickir: hickir, tikac: tikac, OLAY: OLAY };
  Object.defineProperty(DV.patlama, 'acik', { get: function () { return acik; } }); Object.defineProperty(DV.patlama, 't', { get: function () { return acik ? T - basT : -1; } });

  DV.modul('patlama', {
    kur: function (c) {
      ctx = c; var Y = DV.yol, kr = Y.KRATER || { m: 905, d: 0, r: 12, y: 138, tikac: { y: 141 } }, kx = Y.egri(kr.m) + (kr.d || 0); var eg = DV.yanardag && DV.yanardag.EGIK || 0; K.set(kx, kr.y || 138, eg - kr.m); TK.set(kx, (kr.tikac ? kr.tikac.y : 141) + 3.5, eg - kr.m);
      U = { uT: { value: 0 }, uAgiz: { value: new THREE.Vector4(K.x, K.y, K.z, 1) }, uRK: { value: RENK }, uIsR: { value: new THREE.Color(1, 0.6, 0.3) }, uFis: { value: new THREE.Vector4(0, 0, 0, 0) }, uKor: { value: new THREE.Vector4() }, uSut: { value: new THREE.Vector3(K.x, K.y - 8, K.z) }, uMer: { value: new THREE.Vector3(K.x, K.y + 6, K.z) }, uDal: { value: new THREE.Vector4() }, uGok: { value: new THREE.Vector4() } };
      var kare = new THREE.BufferGeometry(); kare.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); kare.setIndex([0, 1, 2, 0, 2, 3]);
      var N = PC ? 12 : 8, p = [], ix = [], i, j; for (i = 0; i <= N; i++) { p.push(i / N, -1, 0, i / N, 1, 0); if (i < N) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } var ser = new THREE.BufferGeometry(); ser.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ser.setIndex(ix);
      var A = PC ? 280 : 192, B = PC ? 18 : 12; p = []; ix = []; for (i = 0; i <= A; i++) for (j = 0; j <= B; j++) { p.push(i / A, j / B, 0); if (i < A && j < B) { var q = i * (B + 1) + j; ix.push(q, q + 1, q + B + 1, q + 1, q + B + 2, q + B + 1); } } var hal = new THREE.BufferGeometry(); hal.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); hal.setIndex(ix);
      var ico = new THREE.IcosahedronGeometry(1, PC ? 9 : 4); ico.deleteAttribute('uv'); ico.deleteAttribute('normal'); var kure = THREE.BufferGeometryUtils.mergeVertices(ico, 1e-4);
      H.b = havuz('top', kure, malz('pt_top', vsD, fsD, {}), NB, DB, 3); H.h = havuz('halka', hal, malz('pt_halka', vsD, fsD, { defines: { HALKA_D: 1 }, side: THREE.DoubleSide }), NH, DH, 3);
      H.r = havuz('serit', ser, malz('pt_serit', vsR, fsR, say()), NR, DR, 962); H.s = havuz('sekil', kare, malz('pt_sekil', vsS, fsS, say()), NS, DS, 963);
      H.g = new THREE.Mesh(new THREE.BufferGeometry(), malz('pt_gok', vsG, fsG, say())); H.g.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); H.g.name = 'pt_gok'; H.g.frustumCulled = false; H.g.renderOrder = 1; H.g.visible = false; c.sahne.add(H.g);
      H.u = new THREE.Mesh(kare, malz('pt_sutun', vsU, fsU, say())); H.u.name = 'pt_sutun'; H.u.frustumCulled = false; H.u.renderOrder = 961; H.u.visible = false; c.sahne.add(H.u);
      gosteriKur();
      DV.on('hickirik', function (v) { hickir(v.guc, v.etki); }); DV.on('senlik', function (v) { senlik(v.x, v.y); }); DV.on('tikac', function (v) { tikac(v.no); }); DV.on('patlama', function (v) { if (v.faz === 'basla') basla(); });
      ['sifirla', 'yeniden', 'baslikaDon', 'isinla'].forEach(function (ad) { DV.on(ad, sil); });
    },
    guncelle: guncelle
  });
})();
