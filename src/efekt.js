/* Efektler (çizgi roman dili): mürekkep kenarlı tombul toz, yıldız/yay darbe çizgileri, hız çizgileri, su sıçraması,
   yaprak/konfeti, kalp, parlayan ayak izleri, kuşlar. Sahibi: efekt ajanı. EKRAN SARSINTISI YOK; hızlı yanıp sönme yok.
   5 çizim: havadaki şekiller (tek çağrı, her şekil gölgelendiricide çizilir), yer işaretleri, kuşlar, hız çizgileri, T. rex'in bakışı.
   API: DV.efekt.patlat(tur, x, y, z, {guc, dx, dz, n, r, gec}) ; DV.efekt.guvenliHat(m) -> d ; DV.efekt.bakis {x,z,yon,aci,guc}
        DV.efekt.uBakis: vec4 uniform (x, z, yön, güç) — ot malzemesi isterse bu yöne eğilir. */
(function () {
  'use strict';
  var B3 = DV.bolum === 3, B2 = DV.bolum === 2; // 2. bölüm: rüzgâr, yaprak, köpük, bulut, ışıltı, ay tozu (dosyanın sonundaki kur2)
  var rnd = Math.random, PI = Math.PI, TAU = Math.PI * 2, kis = DV.kis, yum = DV.yum;
  var NP = 1100, SABIT = 8, NF = 20, ND = 64, IZ0 = 12, NKUS = 20;
  var ctx, T = 0, U = null, vv, v2;
  function R2(h) { var c = new THREE.Color(h); return [c.r, c.g, c.b]; }
  function sec(a) { return a[Math.floor(rnd() * a.length)]; }

  /* ---------- palet (SPEC2) ---------- */
  var GK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'].map(R2);
  var TOZ = [R2('#ffe3b0'), R2('#f8d295'), R2('#fff0cf')], BEYAZ = R2('#ffffff'), KOPUK = R2('#eafcff'), SU = [R2('#7fe0ff'), R2('#4cc4f5'), R2('#c6f4ff')],
    CAMUR = [R2('#c07a45'), R2('#a55f38')], MEYVESUYU = R2('#ff7a3c'), YAPRAK = [R2('#8fd14f'), R2('#4f9e3a'), R2('#2fae7a'), R2('#ffc23c'), R2('#ff8a3c')], KIRINTI = [R2('#f0c27a'), R2('#c8743a')],
    SARI = R2('#ffe04a'), PEMBE = R2('#ff7fa6'), KALP = [R2('#ff4d6e'), R2('#ff7fa6'), R2('#ff5e5e')], MERCAN = R2('#f28a3c');
  /* 3. bölümün yerleri: 0 yeşil toprak, 1 traverten, 2 kara kum, 3 kara taş/kül */
  var TZ = TOZ, ZEM = 0, ZT = [TOZ, [R2('#fff3e2'), R2('#ffe6cf'), R2('#ffffff')], [R2('#a489e0'), R2('#8468c8'), R2('#cdb8f7')], [R2('#b79cad'), R2('#98809a'), R2('#d3bcc4')]], KUMP = [R2('#e6d2ff'), R2('#ffd98a'), R2('#b79cff'), R2('#9fe8ff')], KUMT = [R2('#8f74d6'), R2('#7359bb'), R2('#b9a0f0')], TASR = [R2('#8b7390'), R2('#a78a9b'), R2('#6d5a78')], SUK = [R2('#38b6f2'), R2('#1f9be6'), R2('#7fe0ff'), R2('#c6f4ff')], KOZ = [R2('#ff8a2c'), R2('#ffc046'), R2('#ff5f3a')];
  function zeminSec(m) { ZEM = m < 199 ? 0 : m < 292 ? 1 : m < 446 ? (m < 356 ? 3 : 0) : m < 606 ? 2 : 3; TZ = ZT[ZEM]; return ZEM; }
  /* şekiller */
  var S_TOZ = 0, S_YILDIZ = 1, S_KALP = 2, S_HALKA = 3, S_CIZGI = 4, S_DAMLA = 5, S_PIRIL = 6, S_KIRINTI = 7, S_YAPRAK = 8, S_KONFETI = 9, S_YAY = 11, S_NOTA = 13, S_SLAP = 14, S_UNLEM = 15, S_SARMAL = 16, S_RUZGAR = 17, S_BULUT = 18, S_ISIK = 19;

  var INK = 'const vec3 INK=vec3(0.0110,0.0070,0.0160);\n';
  /* ---------- 1. havadaki şekiller ---------- */
  var vsP = 'attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3; attribute vec4 a4; uniform float uT; uniform vec4 uFeza, uKafa; uniform vec3 uTak; uniform vec2 uSon; uniform vec4 uYuz;\n' +
    'varying vec2 vP; varying vec4 vC; varying vec3 vB;\n' +
    'void main(){ float t=uT-a0.w; if(t<0.0||t>=a1.w){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }\n' +
    ' float a=t/a1.w, g=a3.w, sek=floor(g+0.001), toh=fract(g)*1.0; float k=max(a4.x,0.001); vec3 h=a1.xyz*exp(-k*t); vec3 p=a0.xyz+a1.xyz*(1.0-exp(-k*t))/k; p.y-=0.5*a4.y*t*t; h.y-=a4.y*t;\n' +
    ' p.x+=sin(t*3.1+toh*40.0)*a4.z*min(t,1.0); p.z+=cos(t*2.3+toh*70.0)*a4.z*min(t,1.0); bool yerde=p.y<a4.w; p.y=max(p.y,a4.w); if(a4.w<-15000.0) p+=uTak;\n' +
    // boyut: fırlayıp "boing" diye yerine oturur, sonunda büzülerek kaybolur
    ' float u=min(t/0.22,1.0)-1.0; float boing=a1.w>2.4?smoothstep(0.0,0.7,t):1.0+u*u*(2.7*u+1.7); float b=mix(a2.x,a2.y,1.0-pow(1.0-a,2.0))*boing*(1.0-smoothstep(0.68,1.0,a));\n' +
    ' if(sek==3.0) b=mix(a2.x,a2.y,1.0-pow(1.0-a,2.4));\n' +
    ' vec4 mv=viewMatrix*vec4(p,1.0); float uz=-mv.z; if(sek==9.0) b=min(b,uz*0.022); if(sek==2.0) b=min(b,uz*0.018); b=min(b,uz*' + '(sek==18.0?0.42:sek==17.0?0.2:0.11)' + '+step(2.5,sek)*step(sek,3.5)*uz*0.12);\n' +
    ' float al=smoothstep(1.2,3.0,uz); if(sek==3.0) al*=1.0-smoothstep(0.55,1.0,a); if(sek==4.0) al*=smoothstep(4.0,5.5,uz); if(sek==0.0||sek==7.0||sek==8.0) b=min(b,uz*' + (B3 ? '(sek==0.0?0.085:0.06)' : '0.06') + '); b=min(b,uz*' + '(sek==18.0?0.42:sek==17.0?0.2:0.085)' + ');\n' +
    ' if(sek==0.0||sek==5.0' + (B3 ? '' : '||sek==8.0') + '){ vec3 kk=uKafa.xyz-cameraPosition; float kl=max(length(kk),0.01); kk/=kl; float ki=dot(p-cameraPosition,kk); al*=1.0-uKafa.w*(1.0-smoothstep(1.0+b,1.5+b*1.6,length(p-cameraPosition-kk*ki)))*(1.0-smoothstep(kl+0.6,kl+1.4,ki)); }\n' +
    ' vec3 fk=uFeza.xyz-cameraPosition; float fl=max(length(fk),0.01); fk/=fl; float fi=dot(p-cameraPosition,fk); float fd=length(p-cameraPosition-fk*fi);\n' + // kamera ile Feza arasında perde olmaz
    ' if(sek!=3.0) al*=1.0-(sek<0.5?smoothstep(-0.62,-0.4,p.y-uFeza.y):0.85)*uFeza.w*(1.0-smoothstep(0.55+b,0.9+b*1.8,fd))*(1.0-smoothstep(fl+0.1,fl+0.8,fi));\n' +
    ' if(uSon.x>0.0 && sek!=3.0 && uz<uSon.y){ vec4 cl=projectionMatrix*mv; al*=smoothstep(0.84,0.94,abs(cl.x/cl.w)); }\n' +
    ' if(uYuz.w>0.0 && sek!=3.0){ vec3 yk=uYuz.xyz-cameraPosition; float yl=max(length(yk),0.01); yk/=yl; float yi=dot(p-cameraPosition,yk); al*=1.0-(1.0-smoothstep(uYuz.w+b,uYuz.w+0.2+b*1.6,length(p-cameraPosition-yk*yi)))*(1.0-smoothstep(yl+0.4,yl+1.0,yi)); }\n' +
    ' if(sek!=3.0&&sek!=4.0&&sek<16.5){ b*=al; al=step(0.03,al); } if(sek==6.0) b=min(b,uz*0.05);\n' + // konturlu şekiller yarı saydam (hayalet gibi) olmaz: küçülerek çekilir
    ' float r=a2.z+a2.w*t; vec2 q=position.xy*2.0; vec2 bo=vec2(b);\n' +
    (true ? ' if(sek==17.0){ vec3 vh=(viewMatrix*vec4(h,0.0)).xyz; if(vh.x<0.0) q.x=-q.x; r=atan(vh.y,abs(vh.x)); if(vh.x<0.0) r=-r; }\n' : '') +
    ' if(sek==4.0||sek==5.0||sek==11.0){ vec3 vh=(viewMatrix*vec4(h,0.0)).xyz; r=atan(vh.y,vh.x)-(sek==4.0?0.0:1.5708); }\n' +
    ' if(sek==9.0){ bo.x*=0.25+0.75*abs(cos(t*5.0+toh*30.0)); if(yerde) r=a2.z; }\n' +
    ' if(sek==8.0){ bo.x*=0.45+0.55*abs(cos(t*3.0+toh*30.0)); }\n' +
    ' float c=cos(r), s=sin(r); vec2 o=vec2(q.x*bo.x, q.y*bo.y); mv.xy+=vec2(o.x*c-o.y*s, o.x*s+o.y*c);\n' +
    // yere gömülmesin: öne doğru al
    ' mv.xyz*=1.0-min(b*0.5,uz*0.2)/max(uz,0.5);\n' +
    ' gl_Position=projectionMatrix*mv; vP=q; vC=vec4(a3.rgb,al); vB=vec3(sek,toh,a); }';

  var fsP = INK + 'varying vec2 vP; varying vec4 vC; varying vec3 vB;\n' +
    'float yildiz(vec2 p,float r,float rf){ const vec2 k1=vec2(0.809016994,-0.587785252); const vec2 k2=vec2(-0.809016994,-0.587785252); p.x=abs(p.x); p-=2.0*max(dot(k1,p),0.0)*k1; p-=2.0*max(dot(k2,p),0.0)*k2; p.x=abs(p.x); p.y-=r; vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0.0,1.0); float h=clamp(dot(p,ba)/dot(ba,ba),0.0,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }\n' +
    'float dot2(vec2 v){ return dot(v,v); }\n' +
    'float kalp(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.0) return sqrt(dot2(p-vec2(0.25,0.75)))-0.353553; return sqrt(min(dot2(p-vec2(0.0,1.0)), dot2(p-0.5*max(p.x+p.y,0.0))))*sign(p.x-p.y); }\n' +
    'void main(){ if(vC.a<0.02) discard; vec2 p=vP; float sek=vB.x, toh=vB.y, a=vB.z; float d=1.0; vec3 c=vC.rgb; float ink=0.0; float golge=0.0, isik=0.0;\n' +
    ' float px=max(fwidth(p.x),fwidth(p.y)); float kal=max(0.085,px*1.6);\n' +
    ' if(sek<0.5){ d=length(p)-0.56; for(int i=0;i<6;i++){ float an=float(i)*1.0472+toh*6.0; float rr=0.27+0.11*fract(toh*7.0+float(i)*0.37); d=min(d,length(p-vec2(cos(an),sin(an))*0.53)-rr); }\n' +
    '   float e=dot(p,vec2(0.45,-0.9))+0.07*sin(p.x*9.0+toh*9.0); golge=step(0.22,e); isik=step(length(p-vec2(-0.28,0.3)),0.2);\n' +
    '   vec2 q=p-vec2(0.1,-0.02); float kiv=abs(length(q)-0.3)-kal*0.35; if(kiv<0.0 && q.y<0.05 && q.x>-0.1) ink=1.0; }\n' +
    ' else if(sek<1.5){ d=yildiz(p*1.04,0.9,0.5)-0.05; golge=step(p.y+p.x*0.4,-0.18); isik=step(length(p-vec2(-0.13,0.22)),0.11); }\n' +
    ' else if(sek<2.5){ vec2 q=vec2(abs(p.x),p.y*1.0+0.12); float u=q.x*1.08, v=q.y*1.12-0.62*sqrt(u+0.0001)+0.12; d=(length(vec2(u,v))-0.82)*0.72; isik=step(length((p-vec2(-0.36,0.26))*vec2(1.0,1.5)),0.16); }\n' +
    ' else if(sek<3.5){ float w=mix(0.13,0.02,a); d=abs(length(p)-(0.9-w))-w; kal=min(max(0.035,px*1.5),w*0.45); }\n' +
    ' else if(sek<4.5){ d=abs(p.y)-0.11*max(0.0,1.0-p.x*p.x); if(abs(p.x)>0.96) d=1.0; kal=0.035; }\n' +
    ' else if(sek<5.5){ vec2 q=p-vec2(0.0,-0.3); d=length(q)-0.46; if(q.y>0.0){ float e=abs(q.x)-0.46*(1.0-q.y/1.2)*(1.0-0.15*q.y); d=max(e*0.9,q.y-1.2); d=min(d,length(q)-0.46);} isik=step(length((p-vec2(-0.17,-0.28))*vec2(1.4,0.8)),0.14); golge=step(0.18,p.x-p.y*0.3-0.1); }\n' +
    ' else if(sek<6.5){ vec2 q=abs(p); d=(pow(q.x,0.55)+pow(q.y,0.55)-1.0)*0.4; kal=max(0.055,px*1.3); isik=step(length(p),0.22); }\n' +
    ' else if(sek<7.5){ float an=atan(p.y,p.x); d=length(p)-0.72-0.16*sin(an*3.0+toh*20.0)-0.08*sin(an*5.0+toh*9.0); golge=step(0.15,p.x-p.y); kal=max(0.14,px*1.5); }\n' +
    ' else if(sek<8.5){ d=max(length(p-vec2(0.62,0.0))-1.08,length(p+vec2(0.62,0.0))-1.08); golge=step(0.0,p.x); if(abs(p.x-0.08*p.y*p.y)<kal*0.45 && p.y<0.55) ink=1.0; kal=max(0.1,px*1.5); }\n' +
    ' else if(sek<9.5){ d=max(abs(p.x)-0.6,abs(p.y)-0.82); kal=max(0.1,px*1.4); golge=step(p.y,-0.1); }\n' +
    ' else { float an=atan(p.x,p.y); float w=0.085*max(0.0,1.0-an*an/1.1); d=abs(length(p-vec2(0.0,-0.25))-0.85)-w; if(abs(an)>1.0) d=1.0; kal=max(px*0.7,min(0.035,w*0.35)); }\n' +
    ' if(sek>12.5){ vec2 q=p-vec2(-0.22,-0.55); d=length(vec2(q.x*0.85+q.y*0.3,q.y*1.15-q.x*0.2))-0.3; d=min(d,max(abs(p.x-0.07)-0.09,abs(p.y-0.12)-0.68)); float b2=max(abs(p.y-0.72+(p.x-0.1)*(p.x-0.1)*1.6+(p.x-0.1)*0.2)-0.12,abs(p.x-0.34)-0.3); d=min(d,b2); ink=0.0; golge=0.0; isik=0.0; kal=0.07; }\n' +
    ' if(sek>13.5){ float an=atan(p.y,p.x); float tt=abs(fract(an*1.43239+0.2*sin(an*3.0))-0.5)*2.0; float R=0.6+0.34*tt*(0.75+0.25*sin(an*4.0+1.0)); d=(length(p)-R)*0.6; kal=max(0.06,px*1.5); ink=0.0; golge=0.0; isik=0.0; c=vC.rgb; float ic=length(p)-R*0.55; if(ic<0.0) c=vec3(1.0,0.97,0.82); else if(ic<0.06) c=vec3(1.0,0.25,0.04); }\n' +
    ' if(sek>14.5){ float u=clamp(p.x,-0.7,0.7); d=(length(vec2(p.x-u,p.y))-mix(0.08,0.27,(u+0.7)/1.4)); kal=max(0.09,px*1.5); golge=0.0; isik=0.0; c=vC.rgb; ink=smoothstep(-kal-px,-kal+px,d); }\n' +
    ' if(sek>15.5){ float r=length(p); float f=fract(r*1.9-atan(p.y,p.x)/6.28318+0.5); d=max((abs(f-0.5)-0.24)/1.9,r-0.92); kal=max(0.05,px*1.3); golge=0.0; isik=0.0; c=vC.rgb; ink=smoothstep(-kal-px,-kal+px,d); }\n' +
    (true ? ' if(sek>16.5&&sek<17.5){ float w=0.055*(0.35+0.65*smoothstep(-0.95,-0.2,p.x)); float bas=mix(-1.0,0.95,smoothstep(0.0,0.45,a)), kuy=mix(-1.0,1.0,smoothstep(0.5,1.0,a)); float yy=p.y+0.22+0.09*sin(p.x*3.5+toh*6.0)*(1.0-smoothstep(-0.6,0.35,p.x)); d=max(abs(yy)-w,max(p.x-0.42,-0.95-p.x)); vec2 q=p-vec2(0.42,0.06); float an=atan(q.x,-q.y); if(an<-0.2) an+=6.28318; float R=0.28-0.028*an; float kv=max(abs(length(q)-R)-w*(1.0-an/7.5),an-4.6); d=min(d,kv); float yer=kv<abs(yy)-w&&p.x>0.3?0.42+an*0.13:p.x; if(yer>bas||yer<kuy) discard; kal=max(0.022,px*0.9); golge=0.0; isik=0.0; ink=0.0; c=vC.rgb; }\n' +
      ' if(sek>17.5&&sek<18.5){ float f=0.0; for(int i=0;i<6;i++){ float an=float(i)*1.0472+toh*6.0; float rr=0.42+0.16*fract(toh*7.0+float(i)*0.37); f+=exp(-dot(p-vec2(cos(an)*0.42,sin(an)*0.22),p-vec2(cos(an)*0.42,sin(an)*0.22))/(rr*rr*0.55)); } f=smoothstep(0.35,2.6,f)*(1.0-smoothstep(0.6,1.0,length(p))); float al=f*vC.a*0.5; if(al<0.01) discard; gl_FragColor=vec4(mix(c*vec3(0.86,0.84,0.96),mix(c,vec3(1.0),0.4),smoothstep(-0.35,0.3,p.y)),1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,al); return; }\n' +
      ' if(sek>18.5){ float r=length(p); float f=exp(-r*r*7.0)*(1.0-smoothstep(0.8,1.0,r)); float al=min(1.0,f*0.55+1.0-smoothstep(0.1,0.16,r))*vC.a; if(al<0.01) discard; gl_FragColor=vec4(mix(c,vec3(1.0),1.0-smoothstep(0.06,0.2,r)),1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,al*0.55); return; }\n' : '') +
    ' float aa=clamp(0.5-d/max(px,0.001),0.0,1.0); if(aa<0.02) discard;\n' +
    ' if(golge>0.5) c*=vec3(0.66,0.56,0.80); if(isik>0.5) c=mix(c,vec3(1.0),0.75);\n' +
    ' c=mix(c,(sek>5.5&&sek<6.5)?vec3(1.0,0.5,0.03):INK,max(ink, smoothstep(-kal-px*0.5,-kal+px*0.5,d)));\n' +
    ' float al=aa*vC.a; gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*al,al); }';

  /* ---------- 2. yer işaretleri: 0 sol iz, 1 sağ iz, 2 parmak/ipucu halkası, 3 su halkası, 4 toz halkası, 5 darbe çizgileri ---------- */
  var vsI = 'attribute vec4 aM; attribute vec4 aN; attribute vec4 aC; attribute vec4 aD; uniform float uT; varying vec2 vP; varying vec4 vC; varying vec3 vD;\n' +
    'void main(){ float a=aD.z>0.0?(uT-aD.y)/aD.z:0.0; if(aC.a<=0.004||a<0.0||a>=1.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }\n' +
    ' vec3 N=normalize(aN.xyz); vec3 A=normalize(cross(vec3(sin(aN.w),0.0,-cos(aN.w)),N)), B=cross(N,A); vP=position.xy*2.0; vec3 w=aM.xyz+(A*position.x+B*position.y*(aD.x<1.5?(aM.w<0.45?1.55:1.25):1.0))*aM.w*2.0; w+=normalize(cameraPosition-w)*aD.w;\n' +
    ' vC=aC; if(aD.x<1.5) vC.a*=smoothstep(1.4,3.0,distance(cameraPosition,aM.xyz)); else vC.a*=smoothstep(2.0,4.5,distance(cameraPosition,aM.xyz)-aM.w); vD=vec3(aD.x,a,aM.w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }';
  var fsI = INK + 'uniform float uT; varying vec2 vP; varying vec4 vC; varying vec3 vD;\n' +
    'float el(vec2 p,vec2 r){ return (length(p/r)-1.0)*min(r.x,r.y); }\n' +
    'void main(){ vec2 p=vP; float tur=vD.x, a=vD.y; vec3 c=vC.rgb; float al=0.0, hale=0.0; float px=max(fwidth(p.x),fwidth(p.y));\n' +
    ' if(tur<1.5){ float d;\n' +
    '   if(vD.z<0.45){ if(tur<0.5) p.x=-p.x; d=min(el(p-vec2(0.04,0.28),vec2(0.42,0.43)),el(p-vec2(-0.02,-0.56),vec2(0.29,0.19)))-0.04; }\n' + // keşifte: ayak izi
    '   else { d=abs(p.y+abs(p.x)*0.75-0.28)*0.8-0.2; d=max(d,abs(p.x)-0.78); }\n' + // koşuda: ileriyi gösteren kalın ok
    '   al=clamp(0.5-(d-0.07)/px,0.0,1.0); float ink=smoothstep(-px,px,d); c=mix(mix(c,vec3(1.0),smoothstep(-0.09,-0.16,d)*0.85),INK,ink); hale=(1.0-al)*exp(-max(d,0.0)*7.0)*0.6*(1.0-smoothstep(0.75,1.0,max(abs(p.x),abs(p.y)))); al*=vC.a; hale*=vC.a; }\n' +
    ' else if(tur<2.5){ float r=length(p); if(r>1.0) discard; float an=atan(p.y,p.x)+uT*0.9; float nab=0.66+0.04*sin(uT*3.0); float d=abs(r-nab)-0.1; float kes=smoothstep(-0.25,-0.1,sin(an*8.0));\n' +
    '   al=clamp(0.5-d/px,0.0,1.0)*kes; c=mix(c,INK,smoothstep(-0.045-px,-0.045+px,d)); float ic=clamp(0.5-(r-0.2)/px,0.0,1.0); if(ic>0.0){ al=max(al,ic); c=mix(vec3(1.0),INK,smoothstep(-0.05-px,-0.05+px,r-0.2)); } al*=vC.a; }\n' +
    ' else if(tur<3.5){ float r=length(p); if(r>1.0) discard; float on=1.0-pow(1.0-a,2.6); float w=0.018*(1.0-a)+0.006; float d=abs(r-on*0.86)-w; al=clamp(0.5-d/px,0.0,1.0)*vC.a*0.6*(1.0-smoothstep(0.55,1.0,a)); }\n' +
    ' else if(tur<4.5){ float r=length(p); if(r>1.0) discard; float on=1.0-pow(1.0-a,2.6); float an=atan(p.y,p.x);\n' +
    '   float dal=tur>3.5?0.05*abs(sin(an*7.0)):0.0; float w=(tur>3.5?0.09:0.055)*(1.0-a)+0.012; float d=abs(r-on*0.86-dal)-w; al=clamp(0.5-d/px,0.0,1.0); c=mix(c,INK,smoothstep(-min(w,0.028)-px,-min(w,0.028)+px,d)); al*=vC.a*(1.0-smoothstep(0.7,1.0,a)); }\n' +
    ' else if(tur<5.5){ float r=length(p); float an=atan(p.y,p.x); float sek=floor((an+3.14159)/6.28318*9.0); float aa=(sek+0.5)/9.0*6.28318-3.14159; vec2 q=vec2(cos(aa),sin(aa)); float boy=0.72+0.28*fract(sek*0.618);\n' +
    '   float on=1.0-pow(1.0-a,3.0); float u=dot(p,q), v=abs(p.x*q.y-p.y*q.x); float u0=0.45+0.3*on, u1=u0+0.3*boy*(1.0-a*0.6); float s=clamp((u-u0)/(u1-u0),0.0,1.0); float d=length(vec2(u-mix(u0,u1,s),v))-0.04*(0.35+s)*(1.0-a*0.5);\n' +
    '   al=clamp(0.5-(d-0.018)/px,0.0,1.0)*vC.a*(1.0-smoothstep(0.6,1.0,a)); c=mix(c,INK,smoothstep(-px,px,d)); }\n' +
    ' else { float r=length(p); if(r>1.0) discard; float on=1.0-pow(1.0-a,2.0); float d=abs(r-(0.45+0.42*on))-0.075*(1.0-a*0.6); al=clamp(0.5-d/px,0.0,1.0); c=mix(c,INK,smoothstep(-0.03-px,-0.03+px,d)); al*=vC.a*(1.0-smoothstep(0.6,1.0,a)); }\n' +
    ' if(al+hale<0.01) discard; gl_FragColor=vec4(al>0.01?c:vC.rgb,1.0);\n#include <colorspace_fragment>\n float t=al+hale; gl_FragColor=vec4(gl_FragColor.rgb*t,al+hale*0.35); }';

  /* ---------- 3. kuşlar: düz renkli, iki basamaklı ---------- */
  var vsK = 'attribute float aKan; attribute vec4 aO; attribute vec4 aY; uniform float uT; varying vec3 vN; varying vec3 vR;\n' +
    'vec3 yer(float t){ float k=1.0-exp(-t*0.75); float h=7.5*t-3.5*k; vec3 d=vec3(aY.x,0.0,aY.z); vec3 y=vec3(-aY.z,0.0,aY.x); return aO.xyz+d*h+y*(sin(t*0.55+aY.w*6.3)*1.3*min(t,2.0)+(aY.w-0.5)*t*1.6)+vec3(0.0,aY.y*k*3.2+t*0.9+sin(t*1.4+aY.w*9.0)*0.35*min(t,1.0),0.0); }\n' +
    'void main(){ float t=uT-aO.w; if(t<0.0||t>14.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; } vec3 p=yer(t), q=yer(t+0.06); vec3 Z=normalize(q-p); vec3 X=normalize(cross(vec3(0.0,1.0,0.0),Z)); vec3 Y=cross(Z,X);\n' +
    ' float f=uT*22.0*(0.85+aY.w*0.3)+aY.w*30.0; float ac=sin(f)*0.95+0.15, uc=sin(f-1.1)*0.75; vec3 l=position; float yn=sign(l.x); float u=abs(l.x); vec3 n=normal; if(aKan>0.5){ float i=min(u,0.34), d=max(u-0.34,0.0); float s1=sin(ac), c1=cos(ac), s2=sin(ac+uc), c2=cos(ac+uc); l=vec3(yn*(i*c1+d*c2),l.y+i*s1+d*s2,l.z); n=vec3(-yn*(aKan>1.5?s2:s1),aKan>1.5?c2:c1,0.0); }\n' +
    ' float b=smoothstep(0.0,0.6,t)*(1.0-smoothstep(12.0,14.0,t))*(1.35+0.5*aY.w)*smoothstep(8.0,16.0,distance(p,cameraPosition)); vec3 w=p+(X*l.x+Y*l.y+Z*l.z)*b; vN=X*n.x+Y*n.y+Z*n.z;\n' +
    ' float h=fract(aY.w*7.3); vR=h<0.33?vec3(1.0,0.07,0.1):h<0.66?vec3(1.0,0.73,0.07):vec3(0.07,0.27,1.0); if(aKan>1.5) vR=mix(vR,INK,0.75); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }';
  var fsK = 'varying vec3 vN; varying vec3 vR; void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 c=N.y>-0.1?vR:vR*vec3(0.6,0.5,0.8); gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n }';

  /* ---------- 4. hız çizgileri: yalnız ekran kenarında, hafif, yumuşakça akar ---------- */
  var vsH = 'attribute vec3 aH; uniform float uT, uHiz; varying float vA; varying float vY;\n' +
    'void main(){ float an=aH.x, f=fract(uT*0.9+aH.z); vec2 d=vec2(cos(an),sin(an)); float r=mix(0.74,1.05,f); float dis=1.6, ic=min(r,dis-0.1); float u=position.x; vec2 yan=vec2(-d.y,d.x)*position.y*0.015*u;\n' +
    ' vec2 p=d*mix(ic,dis,u)+yan; vA=sin(f*3.14159)*uHiz; vY=position.y; gl_Position=vec4(p,0.0,1.0); }';
  var fsH = 'varying float vA; varying float vY; void main(){ float a=vA*0.35*(1.0-smoothstep(0.55,1.0,abs(vY))); if(a<0.01) discard; gl_FragColor=vec4(a,a,a,a); }';

  /* ---------- 5. T. rex'in baktığı yer: sıcak ışık yelpazesi, kesik yaylar ve mürekkep kenar ---------- */
  var vsB = 'varying vec2 vP; void main(){ vP=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position+normalize(cameraPosition-position)*0.5,1.0); }';
  var fsB = INK + 'uniform float uT, uGuc; uniform vec3 uBakR; varying vec2 vP;\n' + // vP: açı 0..1, yarıçap 0..1
    'void main(){ float r=vP.y; float ic=0.4*(1.0-smoothstep(0.4,0.92,r))+0.2*(1.0-smoothstep(0.86,0.92,r)); float kes=smoothstep(-0.15,0.15,sin((vP.x*22.0+uT*0.25)*6.28318)); float kenar=(1.0-smoothstep(0.012,0.026,abs(r-0.95)))*kes;\n' +
    ' float a=max(ic,kenar*0.55)*uGuc; if(a<0.01) discard; gl_FragColor=vec4(mix(uBakR,INK,step(ic,kenar*0.55)),1.0);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*a,a); }';

  function malzeme(vs, fs, ek) {
    return new THREE.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: fs, uniforms: U, fog: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, ek || {}));
  }
  var CAN = new Int32Array(NP), DER = new Float32Array(NP), nCan = 0, SV = null; // yaşayan parçalar, uzaktan yakına
  var P0, Iz, Kus, Hiz, Bak;
  function havuz(n, adim, adlar, vs, fs, ek, taban, sira) {
    var g = new THREE.InstancedBufferGeometry(); g.index = taban.index; g.setAttribute('position', taban.attributes.position);
    var d = new Float32Array(n * adim), b = new THREE.InstancedInterleavedBuffer(d, adim); b.setUsage(THREE.DynamicDrawUsage);
    adlar.forEach(function (a, i) { g.setAttribute(a, new THREE.InterleavedBufferAttribute(b, 4, i * 4)); }); g.instanceCount = n;
    var o = new THREE.Mesh(g, malzeme(vs, fs, ek)); o.frustumCulled = false; o.renderOrder = sira; ctx.sahne.add(o); return { d: d, b: b, o: o, son: 0, kirli: false };
  }

  /* ---------- parçacık yazıcı ---------- */
  var sira = SABIT + NF;
  function yaz(i, x, y, z, bas, vx, vy, vz, om, b0, b1, rot, don, renk, sek, k, g, sal, taban) {
    var d = P0.d; i *= 20; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = bas; d[i + 4] = vx; d[i + 5] = vy; d[i + 6] = vz; d[i + 7] = om;
    d[i + 8] = b0; d[i + 9] = b1; d[i + 10] = rot; d[i + 11] = don; d[i + 12] = renk[0]; d[i + 13] = renk[1]; d[i + 14] = renk[2]; d[i + 15] = sek + rnd() * 0.97;
    d[i + 16] = k; d[i + 17] = g; d[i + 18] = sal; d[i + 19] = taban; P0.kirli = true; if (bas + om > P0.son) P0.son = bas + om;
  }
  /* b: yarıçap (m). ek: {rot, don, k, g, sal, taban, gec, b1} */
  var E0 = {};
  function at(sek, x, y, z, vx, vy, vz, om, b, renk, ek) {
    ek = ek || E0; for (var i, de = 0; de < 90; de++) { i = sira; if (++sira >= NP) sira = SABIT + NF; if (P0.d[i * 20 + 3] + P0.d[i * 20 + 7] <= T) break; } // yaşayan parçanın yerine yazma: birden kesilmesin
    yaz(i, x, y, z, T + (ek.gec || 0), vx, vy, vz, om, b, ek.b1 === undefined ? b : ek.b1, ek.rot === undefined ? (sek === S_TOZ || sek === S_KIRINTI ? rnd() * TAU : (rnd() - 0.5) * 0.5) : ek.rot,
      ek.don === undefined ? (rnd() - 0.5) * 0.6 : ek.don, renk, sek, ek.k === undefined ? 0.01 : ek.k, ek.g || 0, ek.sal || 0, takip ? -19999 : ek.taban === undefined ? -9999 : ek.taban);
  }
  var takip = false, tak0 = { x: 0, y: 0, z: 0 }; // takip: parcacik Feza ile birlikte gider
  var e1 = { k: 0, g: 0, gec: 0, b1: 0, sal: 0, taban: -9999, don: 0, rot: 0 };
  function ek1(k, g, gec, b1, taban, sal, don, rot) { e1.k = k; e1.g = g; e1.gec = gec; e1.b1 = b1; e1.taban = taban === undefined ? -9999 : taban; e1.sal = sal || 0; e1.don = don; e1.rot = rot; return e1; }

  /* tombul toz: merkezden halka gibi yayılan bulutlar */
  function pof(x, y, z, n, r, b, hiz, om, renk, gec) { if (B3 && !renk) { zeminSec(-z); renk = undefined; }
    n = Math.max(1, Math.round(n * 0.5)); b *= 0.5; var a0 = rnd() * TAU; for (var i = 0; i < n; i++) { var a = a0 + (i + rnd() * 0.4) / n * TAU, c = Math.cos(a), s = Math.sin(a), q = hiz * (0.7 + rnd() * 0.6), bb = b * (0.75 + rnd() * 0.5);
      at(S_TOZ, x + c * r, y + bb * 0.55, z + s * r, c * q, 0.25 + rnd() * 0.6, s * q, om * (0.8 + rnd() * 0.4), bb * 0.75, renk || sec(TZ), ek1(3.2, -0.2, (gec || 0) + rnd() * 0.04, bb * 1.15)); }
  }
  /* darbe: merkezden dışa kısa çizgiler */
  var dalT = -9;
  function darbe(x, y, z, n, r, b, renk, om) {
    var e = ctx.kamera.matrixWorld.elements, a0 = rnd() * TAU; for (var i = 0; i < n; i++) { var a = a0 + i / n * TAU, c = Math.cos(a), s = Math.sin(a), X = e[0] * c + e[4] * s, Y = e[1] * c + e[5] * s, Z = e[2] * c + e[6] * s, q = r * 3.5;
      at(S_CIZGI, x + X * r, y + Y * r, z + Z * r, X * q, Y * q, Z * q, om || 0.42, b, renk || BEYAZ, ek1(5, 0, 0, b * 0.8, -9999, 0, 0, 0)); }
  }
  function yildizlar(x, y, z, n, b, hiz, renk, g, sekil) { // sekil verilmezse kucuk parilti: yildiz bicimi yalniz toplanan 7 yildiz ve final
    for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = hiz * (0.5 + rnd() * 0.7); at(sekil || S_PIRIL, x, y, z, Math.cos(a) * q, hiz * (0.7 + rnd()), Math.sin(a) * q, 0.7 + rnd() * 0.5, b * (0.7 + rnd() * 0.6), renk || SARI, ek1(1.8, g === undefined ? 4 : g, 0, b * 0.9, -9999, 0, (rnd() - 0.5) * 6, rnd() * TAU)); }
  }
  function kalpler(x, y, z, n, b, yay) { if (DV.kamera && DV.kamera.ad === 'yuva_oksa') return; // o cekimde kalpleri yalniz meyve.js cizer
    // küçük; kaynağın iki yanından yana-yukarı süzülür, yüzü kapatmaz
    var e = ctx.kamera.matrixWorld.elements; b *= 0.6; for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1, o = s * (0.25 + yay * 0.3 + rnd() * 0.2), v = s * (0.7 + rnd() * 0.7);
      at(S_KALP, x + e[0] * o, y + rnd() * 0.2, z + e[2] * o, e[0] * v, 0.6 + rnd() * 0.6, e[2] * v, 1.1 + rnd() * 0.5, b * (0.8 + rnd() * 0.3), sec(KALP), ek1(0.8, -0.2, rnd() * 0.3, b, -9999, 0.06, 0, s * -0.25)); }
  }
  function damlalar(x, y, z, n, b, hiz, yuk, renk) {
    for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = hiz * (0.5 + rnd() * 0.7); at(S_DAMLA, x + Math.cos(a) * 0.15, y + 0.05, z + Math.sin(a) * 0.15, Math.cos(a) * q, yuk * (0.6 + rnd() * 0.7), Math.sin(a) * q, 0.55 + rnd() * 0.3, b * (0.7 + rnd() * 0.7), renk || sec(SU), ek1(0.4, 11, rnd() * 0.05, b)); }
  }
  function yapraklar(x, y, z, n, r, gec, yay) {
    var alt = DV.yol.yukseklik(x, z) + 0.06; for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = Math.sqrt(rnd()) * r; at(S_YAPRAK, x + Math.cos(a) * q, y + rnd() * 2.5, z + Math.sin(a) * q, (rnd() - 0.5), -rnd() * 0.5, (rnd() - 0.5), 4 + rnd() * 3, 0.13 + rnd() * 0.09, sec(YAPRAK), ek1(1.6, 1.2, (gec || 0) + rnd() * (yay || 0.8), 0.18, alt, 0.3, (rnd() - 0.5) * 2.4, rnd() * TAU)); }
  }
  function kirintilar(x, y, z, n, b, hiz, renkler) {
    var alt = DV.yol.yukseklik(x, z) + 0.03; for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = hiz * (0.4 + rnd()); at(S_KIRINTI, x, y + 0.08, z, Math.cos(a) * q, hiz * (0.6 + rnd()), Math.sin(a) * q, 0.6 + rnd() * 0.5, b * (0.7 + rnd() * 0.7), sec(renkler || KIRINTI), ek1(0.6, 12, 0, b, alt, 0, (rnd() - 0.5) * 9, rnd() * TAU)); }
  }
  function halka(x, y, z, b, renk, om, gec) { at(S_HALKA, x, y, z, 0, 0, 0, om || 0.6, b * 0.15, renk, ek1(1, 0, gec || 0, b, -9999, 0, 0, 0)); }
  function konfeti(x, y, z, n) {
    for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = Math.sqrt(rnd()) * 6, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; at(i % 7 ? S_KONFETI : S_YILDIZ, X, y + 3 + rnd() * 3.5, Z, (rnd() - 0.5) * 1.5, rnd() * 1.5, (rnd() - 0.5) * 1.5, 5 + rnd() * 2, 0.09 + rnd() * 0.07, GK[i % 7], ek1(1.4, 1.5, rnd() * 1.6, 0.14, DV.yol.yukseklik(X, Z) + 0.05, 0.35, (rnd() - 0.5) * 5, rnd() * TAU)); }
  }

  /* "ŞLAP": yazisiz carpma yildizi (burnun yaninda, yuzu kapatmadan) */
  /* yildiz burnun ONUNDE patlar: bas ekranda ne yandaysa obur yana kayar, gozleri ortmez */
  function slap(x, y, z) { var k = ctx.kamera.matrixWorld.elements, b = DV.durum.trex.bas, yn = b && (x - b.x) * k[0] + (z - b.z) * k[2] < 0 ? -1 : 1, X = x + k[0] * 0.9 * yn, Y = y + 0.5, Z = z + k[2] * 0.9 * yn; at(S_SLAP, X, Y, Z, 0, 0.2, 0, 0.55, 0.35, SARI, ek1(1, 0, 0, 0.8, -9999, 0, 0.35, -0.15)); darbe(X, Y, Z, 8, 1, 0.35, BEYAZ, 0.4); yildizlar(X, Y, Z, 4, 0.16, 2.6, SARI, 4); }
  /* yaprak yigini patlamasi: oyunun en keyifli pofu */
  function yiginPatla(x, y, z) { var i, a, q, alt = DV.yol.yukseklik(x, z) + 0.05;
    for (i = 0; i < 46; i++) { a = i / 46 * TAU + rnd() * 0.4; q = 1.5 + rnd() * 4; at(S_YAPRAK, x + Math.cos(a) * 0.4, y + 0.4 + rnd() * 0.5, z + Math.sin(a) * 0.4, Math.cos(a) * q, 3 + rnd() * 5, Math.sin(a) * q, 1.6 + rnd() * 1.4, 0.12 + rnd() * 0.12, sec(YAPRAK), ek1(1.5, 5, 0, 0.16, alt, 0.25, (rnd() - 0.5) * 9, rnd() * TAU)); }
    for (i = 0; i < 12; i++) { a = rnd() * TAU; at(S_KONFETI, x, y + 0.8, z, Math.cos(a) * 2.5, 4 + rnd() * 3, Math.sin(a) * 2.5, 1.5 + rnd(), 0.08, i % 2 ? PEMBE : SARI, ek1(1.6, 4, 0, 0.1, alt, 0.3, (rnd() - 0.5) * 7, rnd() * TAU)); }
    pof(x, alt, z, 9, 0.7, 0.55, 3.2, 0.6, R2('#d8f2a0')); izKoy(6, x, alt, z, 1.8, 0.4, SARI, 0.9); } // sivri cizgi yok: yakinda kiymik gibi duruyordu
  /* ses dalgasi halkalari */
  function sesDalga(x, y, z, b, renk) { for (var i = 0; i < 3; i++) halka(x, y, z, b * (1 + i * 0.35), i === 1 ? BEYAZ : renk, 0.55, i * 0.11); darbe(x, y, z, 6, b * 0.8, b * 0.25, renk, 0.35); }

  function agizDalga(b) { kafa(vv); var x = vv.x, y = vv.y, z = vv.z; burun(vv); sesDalga(vv.x + (vv.x - x) * 1.6, vv.y + (vv.y - y) * 0.5 + 0.3, vv.z + (vv.z - z) * 1.6, b, GK[1]); } // ses halkalari agzin onunde, yuzu kapatmaz

  /* ---------- zemin bilgisi ---------- */
  var BIR = [], TAS = [];
  function suVar(x, z) { // su varsa yüzey yüksekliği, yoksa null
    if (DV.su && DV.su.yuzey) return DV.su.yuzey(x, z);
    var N = DV.yol.NEHIR, m = -z; if (m > N.m0 && m < N.m1 && DV.yol.yukseklik(x, z) < N.y - 0.05) return N.y;
    for (var i = 0; i < BIR.length; i++) { var b = BIR[i], a = x - b.x, c = z - b.z; if (a * a + c * c < b.r * b.r * 0.85) return b.y + 0.03; } return null;
  }
  function tasUstu(x, z) { for (var i = 0; i < TAS.length; i++) { var t = TAS[i], a = x - t.x, b = z - t.z; if (a * a + b * b < t.r * t.r * 0.8) return DV.yol.NEHIR.y + 0.36; } return null; }

  /* ---------- yer işaretleri ---------- */
  var SUHALKA = R2('#8fe6e2'), izS = IZ0, nn = { x: 0, y: 1, z: 0 }; // ilk 12 yer: 0-9 ayak izi, 10 parmak halkası, 11 ipucu halkası
  function normalY(x, z) { var h = DV.yol.yukseklik, e = 0.25; nn.x = h(x - e, z) - h(x + e, z); nn.z = h(x, z - e) - h(x, z + e); nn.y = 2 * e; }
  function izYaz(i, tur, x, y, z, b, don, renk, a, bas, om, one) { i *= 16; var d = Iz.d; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = b; d[i + 4] = nn.x; d[i + 5] = nn.y; d[i + 6] = nn.z; d[i + 7] = don; d[i + 8] = renk[0]; d[i + 9] = renk[1]; d[i + 10] = renk[2]; d[i + 11] = a; d[i + 12] = tur; d[i + 13] = bas; d[i + 14] = om; d[i + 15] = one; Iz.kirli = true; }
  function izSil(i) { if (Iz.d[i * 16 + 11] !== 0) { Iz.d[i * 16 + 11] = 0; Iz.kirli = true; } }
  function izKoy(tur, x, y, z, b, om, renk, a, gec) { if (tur === 3) { renk = SUHALKA; nn.x = nn.z = 0; nn.y = 1; } else normalY(x, z); izYaz(izS, tur, x, y + 0.06, z, b, rnd() * TAU, renk, a, T + (gec || 0), om, 0.15); if (++izS >= ND) izS = IZ0; Iz.son = Math.max(Iz.son, T + om + (gec || 0)); }


  /* ---------- güvenli hat: ağaçlardan ve çamurdan uzak, saklanma çalılarından ve taşlardan geçen çizgi ---------- */
  var NHAT = B2 ? 1000 : B3 ? 860 : 800, HAT = new Float32Array(NHAT);
  function hatKur() {
    var Yo = DV.yol, sabit = {}, it, m, w; ['cali', 'tas', 'gecit', 'icikutuk', 'yuva'].forEach(function (t) { Yo.engel(t).forEach(function (e) { sabit[Math.round(e.m)] = e.d; }); }); if (!B2 && !B3) { sabit[25] = 1; sabit[346] = 0; sabit[365] = 0; }
    var kac = Yo.engel('agac').map(function (e) { return [e.m, e.d, e.r + 1.35]; }).concat(Yo.engel('camur').map(function (e) { return [e.m, e.d, e.r + 0.5]; }));
    for (it = 0; it < 160; it++) { for (m = 1; m < NHAT - 1; m++) HAT[m] = (HAT[m - 1] + HAT[m + 1]) / 2 * 0.985; for (m in sabit) HAT[m] = sabit[m];
      kac.forEach(function (k) { for (var i = Math.max(1, Math.floor(k[0] - k[2])); i <= k[0] + k[2] && i < NHAT - 1; i++) { if (sabit[i] !== undefined) continue; var g = Math.sqrt(Math.max(0, k[2] * k[2] - (i - k[0]) * (i - k[0]))), y = HAT[i] - k[1]; if (Math.abs(y) < g) { var yon = Math.abs(k[1]) > 0.5 ? -Math.sign(k[1]) : (y >= 0 ? 1 : -1); HAT[i] = k[1] + yon * g; } } });
      for (m = 0; m < NHAT - 1; m++) { w = Yo.yariEn(m) * 0.7; HAT[m] = kis(HAT[m], -w, w); } }
    for (it = 0; it < 6; it++) for (m = 1; m < NHAT - 1; m++) if (sabit[m] === undefined) HAT[m] = HAT[m] * 0.5 + (HAT[m - 1] + HAT[m + 1]) * 0.25;
  }
  function hat(m) { m = kis(m, 0, NHAT - 2); var i = Math.floor(m); return HAT[i] + (HAT[i + 1] - HAT[i]) * (m - i); }

  /* ---------- parlayan ayak izleri: meyveye / gökkuşağı taşına götürür ---------- */
  var NH = 12, hm = new Float32Array(NH), hd = new Float32Array(NH), hn = 0, hTas = null, hHedef = null, hT = -9;
  function hedefler() { // saniyede birkaç kez: önümüzdeki meyve ve taşlar (m sırasıyla)
    var o = DV.durum.oyuncu, M = DV.yol.MEYVE, R = DV.yol.RENKTAS, me = DV.durum.meyve, i, q; hn = 0; hTas = null; hHedef = null;
    function ekle(m, d) { if (m < o.m + 1.5 || m > o.m + 28) return; var j = hn; if (hn === NH) { if (m >= hm[NH - 1]) return; j = NH - 1; } else hn++; while (j > 0 && hm[j - 1] > m) { hm[j] = hm[j - 1]; hd[j] = hd[j - 1]; j--; } hm[j] = m; hd[j] = d; }
    if (M) for (i = 0; i < M.length; i++) { q = M[i]; if (!q.alindi) ekle(q.m, q.d); }
    if (R) for (i = 0; i < R.length; i++) { q = R[i]; if (q.alindi || (me && me.renkler && me.renkler[q.no])) continue; if (q.m > o.m + 1.5 && q.m < o.m + 28) { ekle(q.m, q.d); if (!hTas || q.m < hTas.m) hTas = q; } }
    if (hn) hHedef = hm[0];
  }
  function yolD(mm) { // Feza'dan hedeflere giden yumuşak çizgi; hedef yoksa güvenli hat
    var o = DV.durum.oyuncu, m0 = o.m, d0 = o.d, i;
    for (i = 0; i < hn; i++) { if (mm <= hm[i]) { var u = (mm - m0) / Math.max(hm[i] - m0, 0.01); u = kis(u, 0, 1); return d0 + (hd[i] - d0) * u * u * (3 - 2 * u); } m0 = hm[i]; d0 = hd[i]; }
    return d0 + (hat(mm) - d0) * yum(0.5, 7, mm - m0);
  }
  var izK = new Int32Array(12), izD = new Float32Array(12); // iz yana kayarken atlamasın
  function izYeri(mm, v) { DV.yol.dunya(mm, yolD(mm), v); return v; }
  var bekle = 0, izGuc = 0, ipT = -9, ipG = 0, IZRENK = R2('#12c8e8');
  function yakinVar(o) { var R = DV.yol.RENKTAS, K = DV.yol.MEYVE && DV.yol.MEYVE.length <= 20 ? DV.yol.MEYVE : null, me = DV.durum.meyve, i, q;
    if (R) for (i = 0; i < R.length; i++) { q = R[i]; if (!q.alindi && !(me && me.renkler && me.renkler[q.no]) && q.m > o.m + 2 && q.m < o.m + 16) return true; }
    if (K) for (i = 0; i < K.length; i++) { q = K[i]; if (!q.alindi && q.m > o.m + 2 && q.m < o.m + 14) return true; }
    return false; }
  function ayakIzleri(dt) {
    var hk = DV.durum.heykel; if (hk && DV.durum.mod === 'gizlilik' && hk.faz !== 'yuru') { izGuc = DV.yaklas(izGuc, 0, 9, dt); for (var h = 0; h < 12; h++) if (h !== 10) { if (izGuc < 0.03) izSil(h); else if (Iz.d[h * 16 + 11] > 0) { Iz.d[h * 16 + 11] *= Math.exp(-9 * dt); Iz.kirli = true; } } return; } // "dur" derken yerde "yürü" oku olmaz
    var d = DV.durum, o = d.oyuncu, m = d.mod, hedef = !d.basladi || !d.kontrol ? 0 : m === 'kesif' ? 1 : m === 'gizlilik' ? (o.gizli ? 0.55 : 1) : m === 'kovalamaca' ? 0.85 : 0; bekle = hedef && o.hiz < 1 ? bekle + dt : 0; if (!(bekle >= 3 || T < ipT || yakinVar(o)) || DV.kamera && DV.kamera.on > 0.3) hedef = 0; izGuc = DV.yaklas(izGuc, hedef, 3, dt); ipG = DV.yaklas(ipG, T < ipT && o.hiz < 1 ? 1 : 0, 2.5, dt);
    if (izGuc < 0.01) { for (var j = 0; j < 12; j++) if (j !== 10) izSil(j); return; }
    if (T - hT > 0.25 || T < hT) { hT = T; hedefler(); }
    var kos = m === 'kovalamaca', ar = kos ? 1.7 : 0.9, n = 4, bas = o.m + 1.6, i0 = Math.ceil(bas / ar), renk = hTas ? GK[hTas.no % 7] : IZRENK;
    for (var i = 0; i < 10; i++) { var k = i0 + i, yer = ((k % 10) + 10) % 10;
      if (i >= n) { izSil(yer); continue; } var mm = k * ar, rel = (mm - bas) / (n * ar), a = izGuc; if (mm > (B3 ? 845 : B2 ? 930 : 790)) { izSil(yer); continue; }
      a *= yum(0, 0.16, rel) * (1 - yum(0.72, 1, rel)); // yaklaşınca ve uçta yumuşakça söner var f = T * (kos ? 1 : 0.65) - rel; f -= Math.floor(f); var par = Math.exp(-Math.pow((f - 0.35) * 4.2, 2)); // sırayla büyür: yumuşak dalga
      izYeri(mm, vv); izYeri(mm + 0.6, v2); if (izK[yer] !== k || Iz.d[yer * 16 + 11] < 0.02) { izK[yer] = k; izD[yer] = vv.x; } izD[yer] = DV.yaklas(izD[yer], vv.x, 6, dt); vv.x = izD[yer]; var don = Math.atan2(v2.x - vv.x, -(v2.z - vv.z)), y1 = k & 1 ? 1 : -1, yan = kos ? 0 : y1 * 0.27;
      var X = vv.x + Math.cos(don) * yan, Z = vv.z + Math.sin(don) * yan, yy = B2 || B3 ? yerY(X, Z) : DV.yol.yukseklik(X, Z); if (suVar(X, Z) !== null) { yy = tasUstu(X, Z); if (yy === null) { a = 0; yy = 0; } nn.x = nn.z = 0; nn.y = 1; } else normalY(X, Z);
      izYaz(yer, y1 > 0 ? 1 : 0, X, yy + 0.07, Z, (kos ? 0.5 : 0.42) * (1 + 0.22 * par + 0.25 * ipG), don, renk, a, 0, 0, 0.3); }
    if (ipG > 0.02) { var hmm = hHedef === null ? o.m + 4 : Math.min(hHedef, o.m + 14); izYeri(hmm, vv); normalY(vv.x, vv.z); izYaz(11, 2, vv.x, vv.y + 0.09, vv.z, 1.1, 0, renk, ipG * izGuc, 0, 0, 0.35); } else izSil(11);
    Iz.son = Math.max(Iz.son, T + 0.5);
  }
  var par = { x: 0, y: 0, z: 0, t: -9, g: 0, s: -9 };
  function parmak(dt) { // parmağın gösterdiği yer
    var yeni = T - par.t < 0.22; par.g = DV.yaklas(par.g, yeni ? 1 : 0, yeni ? 14 : 6, dt); if (par.g < 0.02) { izSil(10); return; }
    normalY(par.x, par.z); izYaz(10, 2, par.x, par.y + 0.08, par.z, 0.55 + 0.2 * (1 - par.g), 0, KOPUK, par.g * 0.9, 0, 0, 0.3); Iz.son = Math.max(Iz.son, T + 0.5);
  }

  /* ---------- kuşlar ---------- */
  var suru = 0;
  function kusSal(x, y, z, dx, dz, gec) { var n = NKUS / 2, d = Kus.d, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    for (var j = 0; j < n; j++) { var i = (suru * n + j) * 8, a = (rnd() - 0.5) * 0.9, c = Math.cos(a), s = Math.sin(a), g = Math.floor(rnd() * 3); d[i] = x + (g - 1) * 3.2 + (rnd() - 0.5) * 2.4; d[i + 1] = y + rnd() * 2; d[i + 2] = z + (g % 2) * 2.5 + (rnd() - 0.5) * 2.4; d[i + 3] = T + gec + Math.pow(rnd(), 1.6) * 0.9; d[i + 4] = dx * c - dz * s; d[i + 5] = 1 + rnd() * 1.3; d[i + 6] = dx * s + dz * c; d[i + 7] = rnd(); }
    suru ^= 1; Kus.kirli = true; Kus.son = T + gec + 15; }
  function kusGeo() { // gövde: beş yanlı iğ + kuyruk yelpazesi; kanat: iki parça, sivri uç
    var p = [], n = [], k = []; function u(a, b, c, kan) { var ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]], l = Math.hypot(N[0], N[1], N[2]) || 1; [a, b, c].forEach(function (q) { p.push(q[0], q[1], q[2]); n.push(N[0] / l, N[1] / l, N[2] / l); k.push(kan); }); }
    var H = [[0, 0.02, 0.34], [0.05, 0.03, 0.24], [0.075, 0.02, 0.08], [0.05, 0.01, -0.12], [0.02, 0.01, -0.24]]; // [yarıçap, y, z]
    function q(h, w) { return [Math.cos(w) * h[0], h[1] + Math.sin(w) * h[0] * 0.9, h[2]]; }
    for (var i = 0; i < 4; i++) for (var j = 0; j < 5; j++) { var a = j / 5 * 6.283, b = (j + 1) / 5 * 6.283, A = H[i], B = H[i + 1]; u(q(A, a), q(B, b), q(B, a), 0); if (A[0]) u(q(A, a), q(A, b), q(B, b), 0); }
    u([0, 0.015, -0.2], [0.09, 0.01, -0.42], [-0.09, 0.01, -0.42], 0);
    [1, -1].forEach(function (s) { var a = [0.03 * s, 0.03, 0.14], b = [0.03 * s, 0.03, -0.1], c = [0.34 * s, 0.03, 0.17], d = [0.34 * s, 0.03, -0.1], e = [0.6 * s, 0.03, 0.1], f = [0.78 * s, 0.03, -0.09], g = [0.56 * s, 0.03, -0.12]; function t(x, y, z, k) { if (s > 0) u(x, y, z, k); else u(x, z, y, k); } t(a, c, b, 1); t(b, c, d, 1); t(c, e, d, 2); t(d, e, g, 2); t(e, f, g, 2); });
    return { p: new Float32Array(p), n: new Float32Array(n), k: new Float32Array(k) }; }

  /* ---------- T. rex'in yeri ---------- */
  function kafa(v) { var r = DV.durum.trex, b = r.bas; if (DV.trex && DV.trex.bas) { v.set(0, 0, 0); DV.trex.bas(v); if (v.lengthSq() > 0) return v; } if (b && (b.x || b.z)) return v.set(b.x, b.y, b.z); return v.set(r.x + Math.sin(r.yon) * 3.9, r.y + 4.75, r.z + Math.cos(r.yon) * 3.9); }
  function burun(v) { if (DV.trex && DV.trex.burun) { v.set(0, 0, 0); DV.trex.burun(v); if (v.lengthSq() > 0) return v; } kafa(v); var r = DV.durum.trex; v.x += Math.sin(r.yon) * 1.1; v.z += Math.cos(r.yon) * 1.1; v.y -= 0.2; return v; }

  /* ---------- T. rex'in bakışı (saklanma oyunu) ---------- */
  var BA = 40, BR = 8, LR = 2.6, BM0 = 355, BMN = 125, BDN = 61, BH, bakis = { x: 0, z: 0, yon: 0, aci: 0.42, boy: 24, guc: 0 }, bakIlk = true;
  function bakH(x, z) { var i = kis(-z - BM0, 0, BMN - 1.01), k = Math.floor(i), d = kis(x - DV.yol.egri(-z) + 30, 0, BDN - 1.01), j = Math.floor(d), a = i - k, b = d - j, q = k * BDN + j; return (BH[q] * (1 - b) + BH[q + 1] * b) * (1 - a) + (BH[q + BDN] * (1 - b) + BH[q + BDN + 1] * b) * a; }
  function bakisGuncelle(dt) { // yalnız T. rex Feza'nın tarafına bakarken: yerde yumuşak sarı leke
    var d = DV.durum, r = d.trex, o = d.oyuncu, ac = d.mod === 'gizlilik' && r.hal !== 'yok' && d.basladi && !!r.bakiyor; bakis.guc = DV.yaklas(bakis.guc, ac ? 1 : 0, 3, dt);
    DV.efekt.uBakis.value.w = 0; if (bakis.guc < 0.01) { Bak.visible = false; bakIlk = true; return; }
    burun(vv); var y = Math.atan2(o.x - vv.x, o.z - vv.z), u = kis(Math.hypot(o.x - vv.x, o.z - vv.z), 3, 14), cx = vv.x + Math.sin(y) * u, cz = vv.z + Math.cos(y) * u;
    if (bakIlk) { bakis.x = cx; bakis.z = cz; bakIlk = false; } else { bakis.x = DV.yaklas(bakis.x, cx, 3, dt); bakis.z = DV.yaklas(bakis.z, cz, 3, dt); }
    bakis.yon = y; Bak.visible = true;
    var p = Bak.geometry.attributes.position, a = p.array, k = 0; for (var i = 0; i <= BR; i++) { var q = i / BR * LR; for (var j = 0; j <= BA; j++) { var w = j / BA * TAU, X = bakis.x + Math.cos(w) * q, Z = bakis.z + Math.sin(w) * q; a[k++] = X; a[k++] = bakH(X, Z) + 0.12; a[k++] = Z; } } p.needsUpdate = true;
    var go = typeof r.gordu === 'number' ? kis(r.gordu, 0, 1) : 0; U.uGuc.value = bakis.guc; U.uBakR.value.setRGB(1, 0.86 - 0.3 * go, 0.12);
    DV.efekt.uBakis.value.set(vv.x, vv.z, y, bakis.guc);
  }

  /* ---------- zamanlı gösteriler: dönen sarmallar, yeme, atılan meyve ---------- */
  var horla = -9, takil = -9, yiyor = -9, ucan = { bas: -9, sur: 0.8, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, iz: 0 }, hizG = 0, bacak = -9, sel = 0, yap = 0, nefesT = -9, SEL = [];
  function sabit(dt) {
    var i, t = T - takil, r = DV.durum.trex;
    if (t >= 0 && t < 3.2) { kafa(vv); var b = 0.42 * yum(0, 0.25, t) * (1 - yum(2.6, 3.2, t)); for (i = 0; i < 3; i++) { var a = T * 3.4 + i / 3 * TAU; yaz(i, vv.x + Math.cos(a) * 1.15, vv.y + 1.15 + Math.sin(a * 2) * 0.12, vv.z + Math.sin(a) * 1.15, T - 0.3, 0, 0, 0, 1, b, b, -T * 5, 0, i % 2 ? BEYAZ : PEMBE, S_SARMAL, 0.01, 0, 0, -9999); } takil_acik = true; }
    else if (takil_acik) { for (i = 0; i < 5; i++) yaz(i, 0, 0, 0, -999, 0, 0, 0, 1, 0, 0, 0, 0, SARI, S_YILDIZ, 0, 0, 0, 0); takil_acik = false; }
    if (yiyor > 0 && (T - yiyor > 9 || T < yiyor)) yiyor = -9;
    if (B3 && yiyor > 0) cigne3(dt);
    if (yiyor > 0 && T - yiyor > 0.6 && (T >= oyunT || T < oyunT - 2)) { oyunT = T + 0.65; oyunNo++; kafa(vv); var k = ctx.kamera.matrixWorld.elements, yn = oyunNo & 1 ? 1 : -1, X = vv.x + k[0] * yn * 1.1, Z = vv.z + k[2] * yn * 1.1;
      at(oyunNo % 3 === 0 ? S_KALP : S_NOTA, X, vv.y + 0.7, Z, k[0] * yn * 0.6, 1.1, k[2] * yn * 0.6, 1.2, 0.28, oyunNo % 3 === 0 ? KALP[0] : GK[oyunNo % 7], ek1(0.8, 0, 0, 0.34, -9999, 0.1, 0, -0.2 * yn)); }
    t = (T - ucan.bas) / ucan.sur; // kemik: havada giderken arkasinda hava izi
    if (t >= 0 && t <= 1 && T >= ucan.iz) { ucan.iz = T + 0.045; var u = DV.meyve && DV.meyve.ucan, kq = ctx.kamera.position; var uk = u ? Math.hypot(u.x - kq.x, u.y - kq.y, u.z - kq.z) : 0; if (uk > 3.4) { /* merceğe yakınken ince, uzakta dolgun: iri para gibi görünmesin */ var a = T * 14, q = (1 - t * 0.35) * Math.min(1, uk / 9); /* gerçek uçuş yolunda parıltı izi */
      at(S_ISIK, u.x, u.y, u.z, 0, 0.1, 0, 0.45, 0.24 * q, SARI, ek1(1, 0, 0, 0.05, -9999, 0, 0, 0)); at(S_PIRIL, u.x, u.y, u.z, 0, 0.15, 0, 0.7, 0.4 * q, (ucan.no = (ucan.no || 0) + 1) % 2 ? SARI : BEYAZ, ek1(1, 0, 0, 0.05, -9999, 0, 3, rnd() * TAU)); at(S_PIRIL, u.x + Math.cos(a) * 0.28, u.y + Math.sin(a) * 0.28, u.z, 0, -0.4, 0, 0.6, 0.24 * q, GK[ucan.no % 7], ek1(1, 0.6, 0, 0.03, -9999, 0, 4, rnd() * TAU)); } }
  }
  var binek = { ad: '', faz: '', t: -9, ak: 0 }, oyunT = 0, oyunNo = 0, takil_acik = false;
  function asansor(dt) { // uzunboyun yukselirken/inerken: akip giden yaprak ve bulut tutamlari, ruzgar cizgileri (iki yanda)
    var f = binek.faz, b = DV.dostlar && DV.dostlar.binek; if (binek.ad !== 'uzunboyun' || (f !== 'yuksel' && f !== 'in') || T - binek.t > 5 || T < binek.t) return;
    var p = b || DV.durum.oyuncu, k = ctx.kamera.matrixWorld.elements, v = f === 'in' ? 1 : -1; binek.ak += dt * 11;
    while (binek.ak > 1) { binek.ak--; var s = rnd() < 0.5 ? -1 : 1, u = 2.4 + rnd() * 2.6, X = p.x + k[0] * s * u, Z = p.z + k[2] * s * u, Y = p.y - v * (1 + rnd() * 2.5) + (rnd() - 0.5) * 2, q = rnd();
      if (q < 0.7) at(S_YAPRAK, X, Y, Z, s * 0.4, v * 3.5, 0, 0.9, 0.16, sec(YAPRAK), ek1(0.6, 0, 0, 0.16, -9999, 0.2, (rnd() - 0.5) * 6, rnd() * TAU)); else at(S_PIRIL, X, Y, Z, 0, v * 2, 0, 0.8, 0.14, BEYAZ, ek1(0.8, 0, 0, 0.06, -9999, 0, 3, rnd())); }
  }
  function cevre(dt) {
    var o = DV.durum.oyuncu, m = o.m, q;
    if (B2) cevre2(dt, o, m); else if (B3) cevre3(dt, o, m); else if (m > 505 && m < 700 && SEL.length) { sel += dt * 3; while (sel > 1) { sel--; q = sec(SEL); at(S_PIRIL, q.x + (rnd() - 0.5) * q.en, q.y + rnd(), q.z + (rnd() - 0.5) * q.en, (rnd() - 0.5) * 1.5, 0.8 + rnd(), (rnd() - 0.5) * 1.5, 1.2 + rnd(), 0.22 * q.b, KOPUK, ek1(0.8, 0, 0, 0.14 * q.b, -9999, 0, 2, rnd())); } }
    if (DV.durum.basladi) { yap += dt * 0.2; if (yap > 1) { yap = 0; var e = ctx.kamera.matrixWorld.elements, u = 8 + rnd() * 9, y = (rnd() - 0.5) * 11, k = ctx.kamera.position; yapraklar(k.x - e[8] * u + e[0] * y, DV.yol.yukseklik(o.x, o.z) + 3.5, k.z - e[10] * u + e[2] * y, 1, 0.5); } }
    var mod = DV.durum.mod, h = DV.durum.basladi && (mod === 'kayma' ? o.hiz > 3 : mod === 'kovalamaca' && o.hiz > 3.2) ? (mod === 'kayma' ? 1 : 0.6) : 0; if (T - bacak < 1.6 && T >= bacak) h = 1;
    if ((binek.faz === 'yuksel' || binek.faz === 'in') && binek.ad === 'uzunboyun' && T - binek.t < 4.5 && T >= binek.t) h = 0.8; // asansorde ruzgar cizgileri yalniz ekran kenarinda
    hizG = DV.yaklas(hizG, h, 2.5, dt); U.uHiz.value = hizG; Hiz.visible = hizG > 0.02;
  }

  /* ---------- hazır gösteriler (patlat) ---------- */
  var P = {
    adim: function (x, y, z, o) { var g = o.guc; pof(x, y, z, Math.round(4 + 3 * g), 0.5, 0.3 + 0.2 * g, 2.4 + 1.6 * g, 0.7); kirintilar(x, y, z, Math.round(3 * g), 0.08, 2.4); izKoy(5, x, y, z, 1 + 0.6 * g, 0.45, BEYAZ, 0.85); },
    su: function (x, y, z, o) { var g = o.guc; var i, k = ctx.kamera.matrixWorld.elements; for (i = -1; i <= 1; i += 2) at(S_DAMLA, x + k[0] * i * 0.25, y + 0.2, z + k[2] * i * 0.25, k[0] * i * 1.3, 2.4 * g, k[2] * i * 1.3, 0.5, 0.17 * g, SU[2], ek1(0.3, 11, 0, 0.12 * g)); damlalar(x, y, z, Math.round(4 + 4 * g), 0.09 * (0.6 + 0.4 * g), 1.4 * g, 3 * Math.sqrt(g)); izKoy(3, x, y + 0.02, z, 1.1 * g, 0.8, KOPUK, 0.95); izKoy(3, x, y + 0.02, z, 0.7 * g, 0.8, KOPUK, 0.8, 0.18); },
    /* çizgi film su tacı */
    tac: function (x, y, z, o) { var g = o.guc, i, n = 11; for (i = 0; i < n; i++) { var a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); at(S_DAMLA, x + c * 0.7, y + 0.3, z + s * 0.7, c * (2 + g), 4 + 2 * g + (i & 1) * 1.2, s * (2 + g), 0.75, 0.42 + 0.14 * (i & 1), sec(SU), ek1(0.3, 14, 0, 0.3)); }
      damlalar(x, y, z, Math.round(14 * g), 0.14, 3.5, 5); pof(x, y, z, 7, 0.6, 0.4, 2, 0.7, KOPUK); for (i = 0; i < 3; i++) izKoy(3, x, y + 0.03, z, 2.2 + 1.2 * g + i, 1.1 + i * 0.2, KOPUK, 0.95 - i * 0.2, i * 0.18); },
    halka: function (x, y, z, o) { for (var i = 0; i < 2; i++) izKoy(3, x, y, z, o.r || 1.5, 1.2, KOPUK, 0.8 * o.guc, i * 0.2 + (o.gec || 0)); },
    camur: function (x, y, z, o) { damlalar(x, y, z, Math.round(3 + 3 * o.guc), 0.085, 1.5, 2.3, CAMUR[0]); damlalar(x, y, z, 2, 0.05, 2.2, 3, CAMUR[1]); izKoy(6, x, y, z, 0.45 * o.guc, 0.3, CAMUR[1], 0.9); },
    kosu: function (x, y, z, o) { if (B3) { zeminSec(-z); adim3(x, y, z, o); } var g = o.guc, i, s = rnd() < 0.5 ? -1 : 1, b = 0.105 + rnd() * 0.035; // ayaktan geriye yuvarlanan iki kademeli toz
      for (i = 0; i < 2; i++) { var bb = b * (i ? 0.55 : 1) * g; at(S_TOZ, x + o.dz * s * (0.12 + i * 0.14) - o.dx * i * 0.15, y + bb * 0.8, z - o.dx * s * (0.12 + i * 0.14) - o.dz * i * 0.15, -o.dx * (0.7 + rnd() * 0.5) + o.dz * s * 0.5, 0.25 + i * 0.25, -o.dz * (0.7 + rnd() * 0.5) - o.dx * s * 0.5, 0.44 + i * 0.08, bb * 0.7, TZ[i ? 2 : 0], ek1(3.5, 0, i * 0.05, bb * 1.25)); } },
    konma: function (x, y, z, o) { if (B3) { zeminSec(-z); konma3(x, y, z, o); } var g = Math.min(o.guc, 1.4), i;
      for (i = -1; i <= 1; i += 2) { var k = ctx.kamera.matrixWorld.elements, X = k[0] * i, Z = k[2] * i; at(S_TOZ, x + X * 0.35, y + 0.1, z + Z * 0.35, X * 2, 0.3, Z * 2, 0.45, 0.11 * g, TZ[2], ek1(4, 0, 0, 0.17 * g)); at(S_TOZ, x + X * 0.3, y + 0.06, z + Z * 0.3, X * 2.9, 0.15, Z * 2.9, 0.34, 0.06 * g, TZ[0], ek1(4, 0, 0.03, 0.09 * g)); } },
    dal: function (x, y, z, o) { yapraklar(x, y - 0.8, z, Math.round(10 * o.guc), 2.4, 0, 0.7); if (!B3 && (T - dalT > 0.25 || T < dalT)) { dalT = T; darbe(x, y, z, 4, 0.6, 0.45, BEYAZ); } /* aynı anda dokuz dal: çizgi tek yerde, gök kıymık dolmaz. 3. bölümde çizgi hiç yok: açık gökte dört beyaz çubuk gibi duruyordu, yapraklar yeter */ },
    yaprak: function (x, y, z, o) { yapraklar(x, y, z, o.n || 6, o.r || 6, o.gec, o.yay); },
    titre: function (x, y, z, o) { for (var i = 0; i < 3; i++) { var a = rnd() * TAU, q = 1.5 + rnd() * 3, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, Y = DV.yol.yukseklik(X, Z); pof(X, Y, Z, 2, 0.05, 0.1 + 0.08 * o.guc, 0.6, 0.5); kirintilar(X, Y, Z, 2, 0.05, 0.9, YAPRAK); } },
    nefes: function (x, y, z, o) { for (var i = 0; i < 5; i++) { var s = i % 2 ? 1 : -1, v = 1 + rnd(); at(S_TOZ, x - o.dz * 0.2 * s, y, z + o.dx * 0.2 * s, o.dx * v - o.dz * s * 0.5, (rnd() - 0.3) * 0.5, o.dz * v + o.dx * s * 0.5, 1, 0.1, BEYAZ, ek1(1.6, -0.3, i * 0.07, 0.3)); } },
    hapsirik: function (x, y, z, o) { var i, dx = o.dx, dz = o.dz; for (i = 0; i < 9; i++) { var v = 3 + rnd() * 5; at(S_TOZ, x, y, z, dx * v + (rnd() - 0.5) * 2.4, (rnd() - 0.45) * 2, dz * v + (rnd() - 0.5) * 2.4, 0.8 + rnd() * 0.5, 0.18, i % 3 ? BEYAZ : TOZ[0], ek1(2.4, -0.2, rnd() * 0.1, 0.55)); }
      for (i = 0; i < 18; i++) { v = 4 + rnd() * 6; at(S_DAMLA, x, y, z, dx * v + (rnd() - 0.5) * 3.5, (rnd() - 0.2) * 3, dz * v + (rnd() - 0.5) * 3.5, 0.6 + rnd() * 0.4, 0.1 + rnd() * 0.07, sec(SU), ek1(1.2, 7, rnd() * 0.1, 0.1)); }
      darbe(x + dx * 0.6, y, z + dz * 0.6, 8, 0.7, 0.45, BEYAZ); },
    sevinc: function (x, y, z, o) { for (var i = 0; i < 4; i++) { var a = rnd() * TAU; at(S_PIRIL, x + Math.cos(a) * 0.3, y + rnd() * 0.3, z + Math.sin(a) * 0.3, Math.cos(a) * 0.6, 0.7 + rnd(), Math.sin(a) * 0.6, 0.7, 0.09 * o.guc, i % 2 ? SARI : BEYAZ, ek1(1.6, 0.6, rnd() * 0.2, 0.06, -9999, 0, 2, rnd())); } kalpler(x, y + 0.3, z, 2, 0.14 * o.guc, 0.5); },
    kuslar: function (x, y, z, o) { kusSal(x, y, z, o.dx, o.dz, o.gec || 0); },
    /* yeni oyun olayları */
    tas: function (x, y, z, o) { var c = GK[o.n || 0], i, a, f = DV.durum.oyuncu; tak0.x = f.x; tak0.y = f.y; tak0.z = f.z; takip = true; izKoy(4, f.x, f.y + 0.03, f.z, 1.2, 0.5, c, 0.9);
      at(S_YILDIZ, x, y + 0.35, z, 0, 1.3, 0, 0.8, 0.18, c, ek1(2.2, 0, 0, 0.5, -9999, 0, 2.6, 0)); // buyuyup donerek yukselen yildiz
      for (i = 0; i < 14; i++) { a = i / 14 * TAU * 2; at(S_PIRIL, x + Math.cos(a) * 0.55, y - 0.5 + i * 0.11, z + Math.sin(a) * 0.55, -Math.sin(a) * 1.5, 1.1, Math.cos(a) * 1.5, 0.65, 0.12, i % 2 ? GK[i % 7] : BEYAZ, ek1(2.2, 0, i * 0.028, 0.07, -9999, 0, 3, a)); } // gokkusagi sarmali
      yildizlar(x, y, z, 5, 0.13, 2.4, c, 4); takip = false; },
    mantar: function (x, y, z, o) { pof(x, DV.yol.yukseklik(x, z), z, 6, 0.6, 0.16, 1.6, 0.4); },
    konfeti: function (x, y, z, o) { konfeti(x, y, z, o.n || 160); }
  };

  var bos = { guc: 1, dx: 0, dz: 1, n: 0, r: 0, gec: 0, yay: 0 }, kapOpt = {};
  function patlat(tur, x, y, z, o) { var f = P[tur]; if (f && P0) f(x, y, z, Object.assign(kapOpt, bos, o)); }
  function sil() { if (!P0) return; var i; for (i = 0; i < NP; i++) P0.d[i * 20 + 3] = -999; for (i = 0; i < ND; i++) Iz.d[i * 16 + 11] = 0; for (i = 0; i < NKUS; i++) Kus.d[i * 8 + 3] = -99; P0.kirli = Iz.kirli = Kus.kirli = true; P0.son = Iz.son = Kus.son = 0; horla = takil = yiyor = ucan.bas = ipT = par.t = bacak = hT = -9; izGuc = par.g = ipG = bakis.guc = hizG = 0; }
  DV.efekt = { uBakis: { value: new THREE.Vector4() }, patlat: patlat, turler: Object.keys(P), guvenliHat: hat, bakis: bakis, sil: sil };

  /* saydam parçalar tek çizimde: her kare yalnız yaşayanlar, uzaktan yakına dizilip yollanır (yakındaki toz uzaktakinin altında kalmasın) */
  function yollaP() {
    var d = P0.d, s = SV, e = ctx.kamera.matrixWorld.elements, c = ctx.kamera.position, n = 0, i, j, k, q, t, w, f, tx = U.uTak.value;
    for (i = 0; i < NP; i++) { j = i * 20; t = T - d[j + 3]; if (t < 0 || t >= d[j + 7] || d[j + 8] + d[j + 9] <= 0) continue;
      k = Math.max(d[j + 16], 0.001); f = (1 - Math.exp(-k * t)) / k; var x = d[j] + d[j + 4] * f, y = d[j + 1] + d[j + 5] * f - 0.5 * d[j + 17] * t * t, z = d[j + 2] + d[j + 6] * f; if (d[j + 19] < -15000) { x += tx.x; y += tx.y; z += tx.z; } else if (y < d[j + 19]) y = d[j + 19];
      DER[i] = (x - c.x) * e[8] + (y - c.y) * e[9] + (z - c.z) * e[10]; CAN[n++] = i; }
    for (i = 1; i < n; i++) { q = CAN[i]; w = DER[q]; for (j = i - 1; j >= 0 && DER[CAN[j]] > w; j--) CAN[j + 1] = CAN[j]; CAN[j + 1] = q; }
    for (i = 0; i < n; i++) { q = CAN[i] * 20; k = i * 20; for (j = 0; j < 20; j++) s[k + j] = d[q + j]; }
    P0.o.geometry.instanceCount = n; P0.o.visible = n > 0 || T < 3; if (n > 0) { P0.b.clearUpdateRanges(); P0.b.addUpdateRange(0, n * 20); P0.b.needsUpdate = true; } nCan = n;
  }
  function yolla(h) { if (h.kirli) { h.b.needsUpdate = true; h.kirli = false; } }
  DV.modul('efekt', {
    kur: function (c) {
      ctx = c; vv = new THREE.Vector3(); v2 = new THREE.Vector3(); var Yo = DV.yol, i, j; T = DV.durum.t;
      Yo.engel('birikinti').forEach(function (e) { BIR.push({ x: e.x, y: e.y, z: e.z, r: e.r }); }); TAS = Yo.engel('tas'); hatKur();
      U = { uT: { value: 0 }, uFeza: { value: new THREE.Vector4() }, uKafa: { value: new THREE.Vector4() }, uTak: { value: new THREE.Vector3() }, uSon: { value: new THREE.Vector2() }, uYuz: { value: new THREE.Vector4() }, uHiz: { value: 0 }, uGuc: { value: 0 }, uBakR: { value: new THREE.Color(1, 0.7, 0.08) } };
      var kare = new THREE.PlaneGeometry(1, 1);
      P0 = havuz(NP, 20, ['a0', 'a1', 'a2', 'a3', 'a4'], vsP, fsP, { side: THREE.DoubleSide }, kare, 20);
      SV = P0.b.array; P0.d = new Float32Array(NP * 20);
      Iz = havuz(ND, 16, ['aM', 'aN', 'aC', 'aD'], vsI, fsI, { side: THREE.DoubleSide }, kare, 12);
      var k = kusGeo(), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(k.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(k.n, 3)); g.setAttribute('aKan', new THREE.BufferAttribute(k.k, 1));
      var kd = new Float32Array(NKUS * 8), kb = new THREE.InstancedInterleavedBuffer(kd, 8); kb.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aO', new THREE.InterleavedBufferAttribute(kb, 4, 0)); g.setAttribute('aY', new THREE.InterleavedBufferAttribute(kb, 4, 4)); g.instanceCount = NKUS;
      var ko = new THREE.Mesh(g, malzeme(INK + vsK, fsK, { transparent: false, depthWrite: true, blending: THREE.NoBlending, side: THREE.DoubleSide })); ko.frustumCulled = false; c.sahne.add(ko); Kus = { d: kd, b: kb, o: ko, son: 0, kirli: false };
      /* hız çizgileri: iki yanda ince sivri şeritler */
      var hp = [], ha = [], hi = [], r = DV.rasgele(9), n = 8; for (i = 0; i < n; i++) { var an = (i % 2 ? PI : 0) + ((Math.floor(i / 2) + r() * 0.6) / (n / 2) - 0.5) * 1.5, ph = r(); hp.push(0, 0, 0, 1, 1, 0, 1, -1, 0); for (j = 0; j < 3; j++) ha.push(an, 0, ph); hi.push(i * 3, i * 3 + 1, i * 3 + 2); }
      g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(ha, 3)); g.setIndex(hi);
      Hiz = new THREE.Mesh(g, malzeme(vsH, fsH, { side: THREE.DoubleSide, depthTest: false })); Hiz.frustumCulled = false; Hiz.renderOrder = 30; Hiz.visible = false; c.sahne.add(Hiz);
      BH = new Float32Array(BMN * BDN); for (i = 0; i < BMN; i++) for (j = 0; j < BDN; j++) BH[i * BDN + j] = Yo.yukseklik(Yo.egri(BM0 + i) + j - 30, -(BM0 + i));
      g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((BA + 1) * (BR + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); var uv = [], ix = []; for (i = 0; i <= BR; i++) for (j = 0; j <= BA; j++) { uv.push(j / BA, i / BR); if (i < BR && j < BA) { var a = i * (BA + 1) + j; ix.push(a, a + 1, a + BA + 1, a + 1, a + BA + 2, a + BA + 1); } } g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix);
      Bak = new THREE.Mesh(g, malzeme(vsB, fsB, { side: THREE.DoubleSide })); Bak.frustumCulled = false; Bak.renderOrder = 11; Bak.visible = false; c.sahne.add(Bak);
      sil(); olaylar();
    },
    guncelle: function (dt, t) {
      T = t; var o = DV.durum.oyuncu; U.uT.value = t; U.uFeza.value.set(o.x, o.y + 0.75, o.z, DV.yaklas(U.uFeza.value.w, DV.durum.basladi && DV.durum.kontrol ? 1 : 0, 5, dt)); var kw = U.uKafa.value.w;
      if (DV.durum.trex.hal !== 'yok') { kafa(vv); U.uKafa.value.set(vv.x, vv.y, vv.z, DV.yaklas(kw, 1, 4, dt)); } else U.uKafa.value.w = DV.yaklas(kw, 0, 4, dt);
      var fo = DV.durum.oyuncu; U.uTak.value.set(fo.x - tak0.x, fo.y - tak0.y, fo.z - tak0.z);
      kw = DV.yaklas(U.uYuz.value.w, DV.durum.mod === 'sahne' ? 0.65 : 0, 5, dt); U.uYuz.value.set(fo.x, fo.y + 0.95, fo.z, kw < 0.01 ? 0 : kw); // sahne yakin planlari: Feza'nin ve kucagindaki yavrunun onunden parca gecmez
      if (DV.kamera && (DV.kamera.ad === 'yuva_son' || DV.kamera.ad === 'yuva_oksa')) { var kp = ctx.kamera.position, dF = Math.hypot(fo.x - kp.x, fo.z - kp.z) + 2; kafa(vv); U.uSon.value.set(1, Math.max(dF, Math.hypot(vv.x - kp.x, vv.z - kp.z) + 1.5)); } else U.uSon.value.x = 0; // son kare ve oksama: konfeti yuzlerin onunden gecmesin, on planda yalniz ekran kenarinda
      ayakIzleri(dt); parmak(dt); sabit(dt); cevre(dt); asansor(dt);
      yollaP(); yolla(Iz); yolla(Kus); Iz.o.visible = t < Iz.son; Kus.o.visible = t < Kus.son;
    }
  });

  /* ==================== 2. BÖLÜM ==================== */
  function yerY(x, z) { var y = DV.yol.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null, m = -z, K = DV.yol.KANYON; if (B3 && DV.dunya3 && DV.dunya3.yuzey) { f = DV.dunya3.yuzey(x, z); if (typeof f === 'number' && f > y) y = f; } if (typeof k === 'number' && k > y) return k; return K && m > K.m0 && m < K.m1 ? Math.max(y, DV.yol.taban(m)) : y; }
  var CIMEN = [R2('#8fd14f'), R2('#5fb53a'), R2('#b9e36a')], AY = [R2('#dfe8ff'), R2('#b9c9ff'), R2('#fff3c9')], BULUTR = [R2('#fff4e6'), R2('#ffe3d6'), R2('#ffffff')], BULUTG = [R2('#cfd8ff'), R2('#e6ecff'), R2('#b8c4f5')];
  var W2 = { ruz: 0, yon: 1, guc: 0, ak: 0, dal: 0, dx: 0, dz: 0, kop: 0, ucs: 0, toz: 0, mag: 0, onM: 0, yav: 0, gol: 0 }, MANT = [];
  function gece() { var g = DV.yol.gun; return g ? g(DV.durum.oyuncu.m) : 0; }
  /* bir rüzgâr kıvrımı: yana doğru akan, ucu kıvrık beyaz çizgi */
  function ruzgarCiz(x, y, z, vx, vy, vz, b, om, gec) { at(S_RUZGAR, x, y, z, vx, vy, vz, om, b, BEYAZ, ek1(0.6, 0, gec || 0, b, -9999, 0, 0, 0)); }
  /* kanat rüzgârı: kıvrımlar, savrulan yaprak ve çimen; Feza'nın yüzünün önünden geçmez (gölgelendirici aralar) */
  function esinti(dt, o) {
    if (W2.ruz <= 0) return; W2.ruz -= dt; var g = Math.min(1.4, W2.guc), k = ctx.kamera.matrixWorld.elements, s = W2.yon, vx = k[0] * s, vz = k[2] * s; W2.ak += dt * (9 + 9 * g);
    while (W2.ak > 1) { W2.ak--; var q = rnd(), u = (rnd() - 0.5) * 9 - s * 2.5, f = (rnd() - 0.35) * 9, X = o.x + k[0] * u - k[8] * f, Z = o.z + k[2] * u - k[10] * f, y0 = yerY(X, Z);
      if (q < 0.4) ruzgarCiz(X, o.y + 0.7 + rnd() * 2.6, Z, vx * (2.5 + 2.5 * g), 0.1, vz * (2.5 + 2.5 * g), 0.9 + rnd() * 0.8, 1 + rnd() * 0.4);
      else if (q < 0.72) at(S_YAPRAK, X, o.y + 0.2 + rnd() * 2.8, Z, vx * (4 + rnd() * 5 * g), 0.6 + rnd() * 1.4, vz * (4 + rnd() * 5 * g), 1.4 + rnd(), 0.1 + rnd() * 0.09, sec(YAPRAK), ek1(0.7, 1.8, 0, 0.14, Math.max(y0, o.y - 2) + 0.05, 0.4, (rnd() - 0.5) * 9, rnd() * TAU));
      else at(S_KIRINTI, X, y0 + 0.1, Z, vx * (3 + rnd() * 3), 1.4 + rnd() * 1.4, vz * (3 + rnd() * 3), 0.8, 0.045, sec(CIMEN), ek1(0.8, 5, 0, 0.04, y0 + 0.03, 0.1, 6, rnd() * TAU)); }
  }
  var P2 = {
    /* çimene/çalıya dalış: ot ve yaprak fıskiyesi, tombul toz, yayılan halka */
    toslama: function (x, y, z, o) { var i, a, q, g = o.guc;
      for (i = 0; i < 34; i++) { a = i / 34 * TAU + rnd() * 0.5; q = 1.4 + rnd() * 4.2 * g; at(i % 3 ? S_YAPRAK : S_KIRINTI, x + Math.cos(a) * 0.5, y + 0.3, z + Math.sin(a) * 0.5, Math.cos(a) * q, 3 + rnd() * 5 * g, Math.sin(a) * q, 1.4 + rnd() * 1.3, i % 3 ? 0.12 + rnd() * 0.1 : 0.06, sec(i % 2 ? CIMEN : YAPRAK), ek1(1.4, 5.5, 0, i % 3 ? 0.16 : 0.05, y + 0.05, 0.25, (rnd() - 0.5) * 9, rnd() * TAU)); }
      pof(x, y, z, 20, 1.2, 1.25, 4.6, 0.95); izKoy(4, x, y, z, 3.2 * g, 0.75, TOZ[2], 0.9); izKoy(5, x, y, z, 2.6 * g, 0.5, BEYAZ, 0.9); },
    /* bulut halkasından geçiş: halka dağılır, pamuklar ve ışıltılar saçılır */
    bulutHalka: function (x, y, z, o) { var i, a, c, s_, k = ctx.kamera.matrixWorld.elements, r = o.r || 3.2, g = gece() > 0.7 ? BULUTG : BULUTR;
      for (i = 0; i < 18; i++) { a = i / 18 * TAU; c = Math.cos(a); s_ = Math.sin(a); var X = k[0] * c + k[4] * s_, Y = k[1] * c + k[5] * s_, Z = k[2] * c + k[6] * s_; at(S_BULUT, x + X * r, y + Y * r, z + Z * r, X * 2.2, Y * 2.2 + 0.2, Z * 2.2, 1.1 + rnd() * 0.5, 0.9, g[i % 3], ek1(1.6, 0, 0, 1.7, -9999, 0, 0.3, a));
        if (i % 2) at(S_PIRIL, x + X * r * 0.85, y + Y * r * 0.85, z + Z * r * 0.85, X * -1.2, Y * -1.2 + 0.6, Z * -1.2, 0.9 + rnd() * 0.4, 0.3, GK[(i >> 1) % 7], ek1(1.2, 0.6, i * 0.012, 0.16, -9999, 0, 3, a)); }
      var f = DV.durum.oyuncu; tak0.x = f.x; tak0.y = f.y; tak0.z = f.z; takip = true; halka(f.x, f.y + 0.9, f.z, 1.7, GK[(o.n || 0) % 7], 0.7); halka(f.x, f.y + 0.9, f.z, 1.25, BEYAZ, 0.6, 0.12); takip = false; },
    /* ışık mantarı yandı: kendi renginde halka, yükselen ışık taneleri */
    mantarIsik: function (x, y, z, o) { var i, a, c = GK[(o.n || 0) % 7]; halka(x, y + 0.9, z, 1.6, c, 0.8); for (i = 0; i < 22; i++) { a = rnd() * TAU; var q = 0.3 + rnd() * 1.1; at(S_ISIK, x + Math.cos(a) * q * 0.6, y + 0.4 + rnd() * 0.9, z + Math.sin(a) * q * 0.6, Math.cos(a) * q, 0.9 + rnd() * 1.5, Math.sin(a) * q, 1.4 + rnd() * 1.2, 0.2 + rnd() * 0.16, i % 3 ? c : BEYAZ, ek1(1.3, -0.1, rnd() * 0.25, 0.1, -9999, 0.25, 0, 0)); }
      at(S_NOTA, x, y + 1.5, z, 0, 1.2, 0, 1.3, 0.3, c, ek1(0.9, 0, 0.08, 0.36, -9999, 0.12, 0, -0.15)); },
    /* sudan geçen kaplumbağa: iki yana açılan köpük */
    kopuk: function (x, y, z, o) { for (var s = -1; s <= 1; s += 2) { var X = o.dz * s, Z = -o.dx * s; at(S_BULUT, x + X * 1.5, y + 0.12, z + Z * 1.5, X * 1.1 - o.dx * 0.6, 0.1, Z * 1.1 - o.dz * 0.6, 1.3, 0.35, KOPUK, ek1(1.2, 0, 0, 0.8, -9999, 0, 0, rnd() * 6)); at(S_DAMLA, x + X * 1.3 + o.dx * 1.2, y + 0.15, z + Z * 1.3 + o.dz * 1.2, X * 1.5, 1.5 + rnd(), Z * 1.5, 0.5, 0.08, SU[2], ek1(0.3, 9, rnd() * 0.1, 0.06)); } },
    puf: function (x, y, z, o) { for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; at(S_BULUT, x + Math.cos(a) * 0.5, y + 0.3, z + Math.sin(a) * 0.5, Math.cos(a) * 1.6 * o.guc, 0.4, Math.sin(a) * 1.6 * o.guc, 0.9, 0.45 * o.guc, BEYAZ, ek1(1.8, 0, 0, 0.8 * o.guc, -9999, 0, 0, a)); } }
  };
  function cevre2(dt, o, m) { // sürekli hava: kare başına birkaç tanecik
    var d = DV.durum, k = ctx.kamera.matrixWorld.elements, C = ctx.kamera.position, r = d.trex, i, u, v, w; esinti(dt, o);
    /* dalarken kanat uçlarından akan çizgiler */
    if (W2.dal > 0) { W2.dal -= dt; W2.gol += dt * 26; while (W2.gol > 1) { W2.gol--; u = (rnd() - 0.5) * 7; var sn = Math.sin(r.yon), cs = Math.cos(r.yon); at(S_CIZGI, r.x + cs * u, r.y + 0.6 + rnd(), r.z - sn * u, -sn * 3, 2.6, -cs * 3, 0.45, 0.8, BEYAZ, ek1(1, 0, 0, 0.5, -9999, 0, 0, 0)); } }
    if (!d.basladi) return;
    var b = DV.dostlar && DV.dostlar.binek;
    if (d.mod === 'binek' && b && b.ad === 'kaplumbaga' && o.hiz > 0.4 && m > DV.yol.NEHIR.m0 && m < DV.yol.NEHIR.m1) { W2.kop += dt * 7; if (W2.kop > 1) { W2.kop = 0; P2.kopuk(b.x, DV.yol.NEHIR.y, b.z, { dx: Math.sin(o.yon), dz: Math.cos(o.yon) }); if (rnd() < 0.3) izKoy(3, b.x, DV.yol.NEHIR.y + 0.02, b.z, 2.6, 1.3, KOPUK, 0.7); } }
    /* süzülürken: yanımızdan akan bulut tülleri ve rüzgâr kıvrımları; ortada Feza açık kalır */
    if (d.mod === 'ucus') { W2.ucs += dt * 7; while (W2.ucs > 1) { W2.ucs--; i = rnd() < 0.5 ? -1 : 1; u = i * (4.5 + rnd() * 9); v = -3.5 + rnd() * 7; w = 14 + rnd() * 16; var X = C.x - k[8] * w + k[0] * u + k[4] * v, Y = C.y - k[9] * w + k[1] * u + k[5] * v, Z = C.z - k[10] * w + k[2] * u + k[6] * v, h = Math.max(4, o.hiz * 1.1);
        if (rnd() < 0.62) at(S_BULUT, X, Y, Z, k[8] * h, 0, k[10] * h, 2.6, 2 + rnd() * 1.6, (gece() > 0.7 ? BULUTG : BULUTR)[Math.floor(rnd() * 3)], ek1(0.01, 0, 0, 4 + rnd() * 1.5, -9999, 0, 0, (rnd() - 0.5) * 0.4)); else ruzgarCiz(X, Y, Z, k[8] * h * 0.7 + k[0] * i * 2.4, 0, k[10] * h * 0.7 + k[2] * i * 2.4, 1.1, 1.3); } }
    /* mağara: yanan mantarların çevresinde yükselen ışık taneleri */
    if (MANT.length && m > DV.yol.MAGARA.m0 - 12 && m < DV.yol.MAGARA.m1 + 6) { W2.mag += dt * MANT.length * 2.2; while (W2.mag > 1) { W2.mag--; var q = MANT[Math.floor(rnd() * MANT.length)]; if (Math.abs(-q.z - m) < 26) at(S_ISIK, q.x + (rnd() - 0.5) * 1.6, q.y + 0.3 + rnd() * 1.2, q.z + (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 0.4, 0.35 + rnd() * 0.5, (rnd() - 0.5) * 0.4, 2.4 + rnd() * 1.4, 0.13 + rnd() * 0.08, q.c, ek1(0.3, 0, 0, 0.07, -9999, 0.3, 0, 0)); } }
    /* ay tozu: gece yamacında ve zirvede ağır ağır süzülen gümüş taneler */
    var gc = gece(); if (gc > 0.82 && d.mod !== 'ucus') { W2.toz += dt * 9; while (W2.toz > 1) { W2.toz--; u = (rnd() - 0.5) * 18; w = 5 + rnd() * 17; v = -1.5 + rnd() * 6; at(S_ISIK, C.x - k[8] * w + k[0] * u, o.y + v, C.z - k[10] * w + k[2] * u, (rnd() - 0.5) * 0.4, -0.08 - rnd() * 0.2, (rnd() - 0.5) * 0.4, 3.2 + rnd() * 2, 0.09 + rnd() * 0.08, AY[Math.floor(rnd() * 3)], ek1(0.2, 0, 0, 0.06, -9999, 0.35, 0, 0)); } }
    /* yavrunun ilk uçuşu: arkasında ışıltı */
    var y = d.yavru; if (y.hal === 'uc') { W2.yav += dt * 13; while (W2.yav > 1) { W2.yav--; at(S_PIRIL, y.x + (rnd() - 0.5) * 0.5, y.y + 0.3 + (rnd() - 0.5) * 0.4, y.z + (rnd() - 0.5) * 0.5, 0, -0.3, 0, 0.9 + rnd() * 0.4, 0.13, rnd() < 0.5 ? AY[2] : GK[Math.floor(rnd() * 7)], ek1(0.6, 0.4, 0, 0.05, -9999, 0.1, 3, rnd() * 6)); } }
  }
  function sil2() { W2.ruz = W2.dal = 0; MANT.length = 0; }
  function olaylar2(num, ver, feza) {
    var on = DV.on, D = DV.durum; for (var a in P2) P[a] = P2[a]; DV.efekt.turler = Object.keys(P); on('sifirla', sil2); on('isinla', sil2);
    on('kanatRuzgar', function (e) { W2.ruz = Math.max(W2.ruz, num(e.sure, 1.2)); W2.guc = num(e.guc, 0.7); W2.yon = (e.yon < 0 ? -1 : 1) * (DV.kamera && DV.kamera.ayna < 0 ? -1 : 1); });
    on('golgeTur', function (e) { if (e.faz === 'ustunde') { W2.ruz = Math.max(W2.ruz, 1.1); W2.guc = 0.35; W2.yon = rnd() < 0.5 ? -1 : 1; } });
    on('dalis', function (e) { var x = num(e.x, D.trex.x), z = num(e.z, D.trex.z); if (e.faz === 'in') { W2.dal = 0.75; } else if (e.faz === 'kac') { ver('toslama', x, yerY(x, z), z, 1); } else if (e.faz === 'kaptı' || e.faz === 'kapti') feza('puf', 0.9); });
    on('dostAdim', function (e) { var g = kis(num(e.guc, 1), 0.15, 1.5); if (e.su) ver('tac', e.x, num(e.y, DV.yol.NEHIR.y), e.z, D.mod === 'sahne' ? g * 0.45 : g); else if (Math.hypot(e.x - D.oyuncu.x, e.z - D.oyuncu.z) < 45) ver('adim', e.x, num(e.y, yerY(e.x, e.z)), e.z, g); });
    on('halka', function (e) { P2.bulutHalka(num(e.x, D.oyuncu.x), num(e.y, D.oyuncu.y), num(e.z, D.oyuncu.z), { r: 3.2, n: num(e.no, 0) }); });
    on('isikMantar', function (e) { var c = GK[(num(e.no, 0) % 7 + 7) % 7], o = D.oyuncu, x = num(e.x, o.x), z = num(e.z, o.z), y = num(e.y, yerY(x, z)); P2.mantarIsik(x, y, z, { n: num(e.no, 0) }); MANT.push({ x: x, y: y, z: z, c: c }); });
    on('sahneIstek', function (e) { var o = D.oyuncu, y = D.yavru; if (e.ad === 'golge_gecis') { W2.ruz = 3.2; W2.guc = 1; W2.yon = 1; } if (e.ad === 'kaplumbaga_in') ver('su', o.x, DV.yol.NEHIR.y, o.z, 1.2); if (e.ad === 'yaprak_in') feza('puf', 1.2); if (e.ad === 'zirve_kavusma') kalpler(y.x, y.y + 0.8, y.z, 6, 0.3, 2.4); });
  }

  /* ==================== 3. BÖLÜM ==================== */
  var W3 = { ot: 0, kum: 0, dalga: 0, koz: 0, kork: 0, plk: 0, yap: 0, buhar: 0, bas: false }, GAY = [], DR = [0xff4d5e, 0xffe04a, 0x5fd668, 0x4b8dff, 0xa864f0].map(R2), LAV = [R2('#6fd04a'), R2('#3fae5c'), R2('#c4ec52'), R2('#2fbf97')];
  function davulR(no) { var r = DV.dunya3 && DV.dunya3.davulRenk; if (r && !r.dv) { r.forEach(function (c, i) { DR[i] = R2(c); }); r.dv = 1; } return DR[((no % 5) + 5) % 5]; }
  /* adım: yeşilde ot, travertende şıpırtı, kara kumda parıltılı kum */
  function adim3(x, y, z, o) { var i, g = o.guc, a;
    if (ZEM === 0) for (i = 0; i < 2; i++) at(S_YAPRAK, x + (rnd() - 0.5) * 0.25, y + 0.05, z + (rnd() - 0.5) * 0.25, -o.dx * (0.8 + rnd()) + (rnd() - 0.5) * 1.2, 1.3 + rnd() * 1.1 * g, -o.dz * (0.8 + rnd()) + (rnd() - 0.5) * 1.2, 0.6 + rnd() * 0.25, 0.05 + rnd() * 0.02, sec(CIMEN), ek1(1, 6, 0, 0.05, y + 0.02, 0.1, (rnd() - 0.5) * 9, rnd() * TAU));
    else if (ZEM === 1) { for (i = 0; i < 3; i++) { a = rnd() * TAU; at(S_DAMLA, x, y + 0.06, z, Math.cos(a) * 1.1 - o.dx * 0.5, 1.6 + rnd() * 1.1 * g, Math.sin(a) * 1.1 - o.dz * 0.5, 0.42 + rnd() * 0.15, 0.05 + rnd() * 0.035, sec(SU), ek1(0.4, 11, 0, 0.05)); } izKoy(3, x, y + 0.01, z, 0.5, 0.6, KOPUK, 0.8); }
    else if (ZEM === 2) kumSac(x, y, z, 3, 0.5, 1.4 * g, -o.dx, -o.dz); }
  function konma3(x, y, z, o) { var i, a, g = Math.min(o.guc, 1.4), k = ZEM === 0 ? 7 : ZEM === 1 ? 9 : 0;
    for (i = 0; i < k; i++) { a = i / k * TAU + rnd() * 0.4; var c = Math.cos(a), s = Math.sin(a); if (ZEM) at(S_DAMLA, x + c * 0.2, y + 0.06, z + s * 0.2, c * 1.8 * g, 2 + rnd() * 1.4, s * 1.8 * g, 0.5, 0.07 + rnd() * 0.04, sec(SU), ek1(0.4, 11, 0, 0.06)); else at(S_YAPRAK, x + c * 0.2, y + 0.06, z + s * 0.2, c * 1.7 * g, 1.6 + rnd() * 1.4, s * 1.7 * g, 0.7 + rnd() * 0.3, 0.06, sec(CIMEN), ek1(1, 6, 0, 0.06, y + 0.02, 0.1, (rnd() - 0.5) * 9, rnd() * TAU)); }
    if (ZEM === 1) { izKoy(3, x, y + 0.02, z, 1.2 * g, 0.8, KOPUK, 0.9); izKoy(3, x, y + 0.02, z, 0.8 * g, 0.8, KOPUK, 0.7, 0.15); } if (ZEM === 2) kumSac(x, y, z, 9, 1, 1.8 * g, 0, 0); }
  /* kum: mor taneler + aralarında ışıldayan zerreler */
  function kumSac(x, y, z, n, yay, hiz, dx, dz) { for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = hiz * (0.4 + rnd() * 0.8);
      at(S_KIRINTI, x + Math.cos(a) * 0.15 * yay, y + 0.06, z + Math.sin(a) * 0.15 * yay, Math.cos(a) * q * yay + dx * hiz, hiz * (0.8 + rnd() * 0.9), Math.sin(a) * q * yay + dz * hiz, 0.5 + rnd() * 0.3, 0.035 + rnd() * 0.03, sec(KUMT), ek1(0.8, 8, 0, 0.03, y + 0.02, 0, (rnd() - 0.5) * 9, rnd() * TAU));
      if (i % 2 === 0) at(S_PIRIL, x + Math.cos(a) * 0.3 * yay, y + 0.12, z + Math.sin(a) * 0.3 * yay, Math.cos(a) * q * 0.8 * yay + dx * hiz * 0.7, hiz * (0.7 + rnd()), Math.sin(a) * q * 0.8 * yay + dz * hiz * 0.7, 0.7 + rnd() * 0.5, 0.075 + rnd() * 0.06, sec(KUMP), ek1(1.4, 3, rnd() * 0.08, 0.03, y + 0.05, 0.05, 3, rnd() * TAU)); } }
  /* kayarken iki yana açılan kum kanadı. b: 1 Feza, ~3 baba */
  function kumKanat(x, y, z, sx, sz, hiz, b) { for (var s = -1; s <= 1; s += 2) { var X = sz * s, Z = -sx * s, v = hiz * 0.35, u = 0.4 * b, f = 0.8 + rnd() * 0.5;
      if (b < 1.5) at(S_PIRIL, x + X * u * 1.3, y + 0.1, z + Z * u * 1.3, sx * v * 0.6 + X * 1.2 * f, 0.7 + rnd() * 1.4, sz * v * 0.6 + Z * 1.2 * f, 0.7 + rnd() * 0.5, 0.06 + rnd() * 0.07, sec(KUMP), ek1(1.2, 3, 0, 0.03, -9999, 0, 3, rnd() * TAU));
      if (b > 1.5 || rnd() < 0.5) at(S_TOZ, x + X * u - sx * 0.2 * b, y + 0.08 * b, z + Z * u - sz * 0.2 * b, sx * v + X * 1.5 * b * f, 0.75 * b * f, sz * v + Z * 1.5 * b * f, 0.5 + 0.16 * b, 0.12 * b, KUMT[Math.floor(rnd() * 3)], ek1(2.2, 1.6, 0, 0.27 * b, -9999, 0.05, 0.6, rnd() * TAU));
      at(S_PIRIL, x + X * u, y + 0.2 * b, z + Z * u, sx * v + X * 2.1 * b * f, (1.2 + rnd()) * Math.sqrt(b) * 1.3, sz * v + Z * 2.1 * b * f, 0.8 + rnd() * 0.4, 0.09 * Math.sqrt(b) + rnd() * 0.05, sec(KUMP), ek1(1.3, 4, 0, 0.04, -9999, 0, 3, rnd() * TAU));
      at(S_KIRINTI, x + X * u, y + 0.1, z + Z * u, sx * v + X * 1.8 * b * f, (1.1 + rnd() * 1.2) * Math.sqrt(b), sz * v + Z * 1.8 * b * f, 0.6, 0.035 * b, sec(KUMT), ek1(0.8, 8, 0, 0.03 * b, -9999, 0, 6, rnd() * TAU)); } }
  function yaprakSac(x, y, z, n, b, hiz, alt) { for (var i = 0; i < n; i++) { var a = rnd() * TAU, q = hiz * (0.4 + rnd() * 0.8); at(S_YAPRAK, x, y, z, Math.cos(a) * q, hiz * (0.5 + rnd() * 0.7), Math.sin(a) * q, 1.3 + rnd() * 0.8, b * (0.7 + rnd() * 0.6), sec(LAV), ek1(1.5, 4.2, 0, b, alt, 0.25, (rnd() - 0.5) * 8, rnd() * TAU)); } }
  var P3 = {
    fokur: function (x, y, z, o) { for (var i = 0; i < 9; i++) { var a = rnd() * TAU, q = rnd() * 0.8; at(S_DAMLA, x + Math.cos(a) * q, y + 0.08, z + Math.sin(a) * q, Math.cos(a) * 0.5, 1.6 + rnd() * 1.6, Math.sin(a) * 0.5, 0.45, 0.12 + rnd() * 0.08, sec(SUK), ek1(0.4, 10, i * 0.04, 0.09)); } izKoy(4, x, y + 0.05, z, 1.5, 0.7, SUK[3], 0.9); izKoy(3, x, y + 0.05, z, 1.1, 0.7, KOPUK, 0.9, 0.2); },
    fisk: function (x, y, z, o) { var i, a, c, s; for (i = 0; i < 22; i++) { a = i / 22 * TAU; c = Math.cos(a); s = Math.sin(a); at(S_DAMLA, x + c * 0.9, y + 0.2, z + s * 0.9, c * (2.4 + rnd() * 1.6), 4.5 + rnd() * 3, s * (2.4 + rnd() * 1.6), 0.95, 0.2 + rnd() * 0.16, sec(SUK), ek1(0.3, 11, rnd() * 0.08, 0.1)); if (i % 2) at(S_BULUT, x + c * 0.9, y + 0.3, z + s * 0.9, c * 2.4, 0.5, s * 2.4, 1.1, 0.4, KOPUK, ek1(1.8, 0, 0, 0.95, -9999, 0, 0, a)); } for (i = 0; i < 3; i++) izKoy(i ? 3 : 4, x, y + 0.05, z, 2.2 + i * 0.8, 0.9 + i * 0.25, SUK[2], 1 - i * 0.15, i * 0.16); },
    davul: function (x, y, z, o) { var c = davulR(o.n || 0), b = o.guc, i, a, k = ctx.kamera.matrixWorld.elements; izKoy(4, x, y + 0.04, z, 2 * b, 0.85, c, 1); izKoy(4, x, y + 0.05, z, 2.9 * b, 1.05, c, 0.75, 0.16); halka(x, y + 0.45, z, 1.15 * b, c, 0.75); 
      for (i = -1; i <= 1; i++) at(S_NOTA, x + k[0] * i * 0.75 * b, y + 0.6 + (i ? 0 : 0.35), z + k[2] * i * 0.75 * b, k[0] * i * 0.7, 1.9 - Math.abs(i) * 0.4, k[2] * i * 0.7, 1.35, 0.27 * b, i ? c : GK[(o.n * 2 + 1) % 7], ek1(0.9, 0, Math.abs(i) * 0.09, 0.36 * b, -9999, 0.14, 0, -0.22 * i));
      for (i = 0; i < 8; i++) { a = i / 8 * TAU; at(S_PIRIL, x + Math.cos(a) * 0.9 * b, y + 0.25, z + Math.sin(a) * 0.9 * b, Math.cos(a) * 1.4, 1.7, Math.sin(a) * 1.4, 0.75, 0.15, i % 2 ? c : BEYAZ, ek1(1.8, 1.5, 0, 0.05, -9999, 0, 3, a)); } },
    /* kaya yığını "puf": tombul bulut, yuvarlanan taşlar, renkli kırıntı */
    yikil: function (x, y, z, o) { var i, a, c, s, g = o.guc; for (i = 0; i < 16; i++) { a = i / 16 * TAU + rnd() * 0.3; c = Math.cos(a); s = Math.sin(a); var q = 2 + rnd() * 2.6; at(S_TOZ, x + c * 0.6, y + 0.4 + rnd() * 1.2, z + s * 0.6, c * q, 0.8 + rnd() * 1.8, s * q, 0.95 + rnd() * 0.5, 0.42 * g, sec(ZT[3]), ek1(2.4, -0.3, rnd() * 0.08, 0.85 * g)); }
      for (i = 0; i < 24; i++) { a = rnd() * TAU; q = 2 + rnd() * 5; at(S_KIRINTI, x + Math.cos(a) * 0.5, y + 0.5 + rnd(), z + Math.sin(a) * 0.5, Math.cos(a) * q, 3 + rnd() * 4.5, Math.sin(a) * q, 1 + rnd() * 0.6, 0.09 + rnd() * 0.13, sec(TASR), ek1(0.5, 11, 0, 0.1, y + 0.08, 0, (rnd() - 0.5) * 10, rnd() * TAU)); }
      for (i = 0; i < 8; i++) { a = i / 8 * TAU; at(S_PIRIL, x + Math.cos(a), y + 1.1, z + Math.sin(a), Math.cos(a) * 2.6, 2.2 + rnd(), Math.sin(a) * 2.6, 0.9, 0.24, GK[i % 7], ek1(1.5, 1.5, 0.05, 0.08, -9999, 0, 3, a)); }
      izKoy(4, x, y, z, 3.4 * g, 0.8, ZT[3][2], 0.9); },
    yaprakUcus: function (x, y, z, o) { yaprakSac(x, y, z, o.n || 8, 0.17 * o.guc, 2.6, yerY(x, z) + 0.05); },
    kum: function (x, y, z, o) { kumSac(x, y, z, o.n || 14, 1.4, 2.6 * o.guc, o.dx * 0.4, o.dz * 0.4); pof(x, y, z, 10, 0.5, 0.5 * o.guc, 2.6, 0.9, sec(ZT[2])); }
  };
  function gayUst(g) { var f = DV.dunya3 && DV.dunya3.gayzerUst, y = f ? f(g.no) : null; if (typeof y === 'number' && isFinite(y)) return y; var o = DV.durum.oyuncu, a = o.x - g.x, b = o.z - g.z; return a * a + b * b < 6 && o.y > g.y + 0.6 ? o.y : g.y + 3.2 * yum(0, 0.5, T - g.t); }
  function cevre3(dt, o, m) {
    var d = DV.durum, r = d.trex, i, g, a, c, s, k = ctx.kamera.matrixWorld.elements, C = ctx.kamera.position; if (!d.basladi) return;
    /* fışkıran su: tepeden saçılan damla ve buğu */
    for (i = GAY.length - 1; i >= 0; i--) { g = GAY[i]; if (T - g.t > 6 || T < g.t) { GAY.splice(i, 1); continue; } if (Math.abs(-g.z - m) > 60) continue; var y = gayUst(g); g.ak += dt * 30;
      while (g.ak > 1) { g.ak--; a = rnd() * TAU; c = Math.cos(a); s = Math.sin(a); if (rnd() < 0.72) at(S_DAMLA, x3(g, c, 1.35), y - 0.2, g.z + s * 1.35, c * (1.9 + rnd() * 1.6), 1.6 + rnd() * 2.6, s * (1.9 + rnd() * 1.6), 1.05, 0.13 + rnd() * 0.13, sec(SUK), ek1(0.3, 9, 0, 0.13, g.y + 0.05)); else if (rnd() < 0.6) at(S_BULUT, x3(g, c, 1), g.y + 0.2, g.z + s, c * 1.6, 0.35, s * 1.6, 1.1, 0.35, KOPUK, ek1(1.6, 0, 0, 0.8, -9999, 0, 0, a)); else at(S_PIRIL, x3(g, c, 0.9), y + rnd() * 0.4, g.z + s * 0.9, c, 0.8, s, 0.8, 0.16, rnd() < 0.5 ? BEYAZ : GK[Math.floor(rnd() * 7)], ek1(1, 1, 0, 0.05, -9999, 0, 3, a)); }
      g.hal -= dt; if (g.hal < 0) { g.hal = 0.45; izKoy(3, g.x, g.y + 0.05, g.z, 2.8, 1, KOPUK, 1); } }
    /* bekleyen kaynaklardan ince buğu */
    if (m > 185 && m < 292) { W3.buhar += dt * 2.2; if (W3.buhar > 1) { W3.buhar = 0; var L = DV.yol.engel('gayzer'); g = L[Math.floor(rnd() * L.length)]; if (g) at(S_BULUT, g.x + (rnd() - 0.5), g.y + 0.2, g.z + (rnd() - 0.5), 0.15, 0.55, 0, 3.2, 0.35, KOPUK, ek1(0.2, 0, 0, 1.1, -9999, 0.2, 0, rnd() * 6)); } }
    /* kara kumda: Feza'nın kum kuyruğu, babanın büyük kum dalgası */
    if (d.mod === 'kayma' && o.hiz > 2) { W3.kum += dt * 17; while (W3.kum > 1) { W3.kum--; kumKanat(o.x, o.y, o.z, Math.sin(o.yon), Math.cos(o.yon), o.hiz, 0.85); } }
    if (r.hal === 'kay') { W3.dalga += dt * 22; s = Math.sin(r.yon); c = Math.cos(r.yon); while (W3.dalga > 1) { W3.dalga--; kumKanat(r.x + s * 0.8, r.y, r.z + c * 0.8, s, c, Math.max(4, r.hiz || 8), 3.5); if (rnd() < 0.6) { a = (rnd() - 0.5) * 2; at(S_TOZ, r.x + s * 2 + c * a, r.y + 0.2, r.z + c * 2 - s * a, s * 8, 2.2, c * 8, 0.8, 0.35, sec(ZT[2]), ek1(1.6, 3, 0, 0.9, -9999, 0, 0.4, a)); } } }
    /* parlayan nehir ve zirve: ağır ağır yükselen ılık közler */
    var K = DV.yol.KOR, guc = m > 588 && m < 672 ? 16 : m > 770 ? 12 : m > 672 ? 4 : 0; W3.koz += dt * guc;
    while (W3.koz > 1) { W3.koz--; var X, Y_, Z; if (m < 672 && K && rnd() < 0.7) { a = (rnd() - 0.5) * 34; Z = -K.dm(a) + (rnd() - 0.5) * K.en * 1.5; X = DV.yol.egri(-Z) + a; Y_ = K.y + 0.2; } else { a = (rnd() - 0.5) * 24; s = 6 + rnd() * 18; X = C.x - k[8] * s + k[0] * a; Z = C.z - k[10] * s + k[2] * a; Y_ = o.y - 0.5 + rnd() * 3; }
      at(S_ISIK, X, Y_, Z, (rnd() - 0.5) * 0.5, 0.55 + rnd() * 0.7, (rnd() - 0.5) * 0.5, 3.4 + rnd() * 2, (m < 672 ? 0.5 : 0.34) + rnd() * 0.3, sec(KOZ), ek1(0.12, 0, 0, 0.25, -9999, 0.4, 0, 0)); }
  }
  /* hık! gökten renkli, zararsız kıvılcımlar: süzülerek iner, yere değdiği an küçülerek söner (ömür = iniş süresi / 0,7), değdiği yerde minik halka. Feza'nın üstüne düşmez */
  function kivilcimYagmuru(guc) { var o = DV.durum.oyuncu, n = Math.round(34 + 26 * guc), i;
    for (i = 0; i < n; i++) { var q = o.m - 3 + rnd() * 25, a = (rnd() - 0.5) * 20; if (q < o.m + 2 && Math.abs(a - o.d) < 1.4) a += a < o.d ? -1.6 : 1.6;
      DV.yol.dunya(q, a, vv); var x = vv.x, z = vv.z, y = yerY(x, z) + 0.1, h = 7 + rnd() * 5, v = 4.2 + rnd() * 2, s = h / v, c = GK[i % 7], w = 0.4 + rnd() * 2.4, b = 0.13 + rnd() * 0.09, X = (rnd() - 0.5) * 0.8;
      at(S_ISIK, x - X * s, y + h, z, X, -v, 0, s / 0.7, b * 2.6, c, ek1(0.01, 0, w, b * 2.6, y, 0, 0, 0)); at(S_PIRIL, x - X * s, y + h, z, X, -v, 0, s / 0.7, b, i % 3 ? c : BEYAZ, ek1(0.01, 0, w, b, y, 0, 2.5, rnd() * TAU));
      if (i % 3 === 0) { izKoy(3, x, y, z, 0.55, 0.7, c, 0.9, w + s); at(S_PIRIL, x, y + 0.05, z, (rnd() - 0.5) * 1.4, 1.3, (rnd() - 0.5) * 1.4, 0.5, 0.07, c, ek1(1, 4, w + s, 0.03, y, 0, 3, rnd() * TAU)); } } }
  function x3(g, c, r) { return g.x + c * r; }
  /* yaprak çiğnerken: ağızdan uçuşan yaprak parçaları (sabit() çağırır) */
  function cigne3(dt) { if (T - yiyor > 5.2) return; W3.yap += dt * 9; while (W3.yap > 1) { W3.yap--; burun(vv); at(S_YAPRAK, vv.x, vv.y - 0.1, vv.z, (rnd() - 0.5) * 3.6, 1.6 + rnd() * 1.9, (rnd() - 0.5) * 3.6, 1.7 + rnd() * 0.6, 0.16 + rnd() * 0.12, sec(LAV), ek1(1.1, 3.6, 0, 0.18, yerY(vv.x, vv.z) + 0.04, 0.3, (rnd() - 0.5) * 7, rnd() * TAU)); } }
  function sil3() { GAY.length = 0; W3.koz = W3.kum = W3.dalga = W3.buhar = W3.yap = 0; }
  function olaylar3(num, ver, feza) {
    var on = DV.on, D = DV.durum, kalpT = -9; for (var a in P3) P[a] = P3[a]; P.puf = P2.puf; DV.efekt.turler = Object.keys(P); on('sifirla', sil3); on('isinla', sil3);
    on('gayzer', function (e) { var no = num(e.no, 0), q = DV.yol.engel('gayzer')[no] || D.oyuncu, x = num(e.x, q.x), y = num(e.y, q.y), z = num(e.z, q.z), i; for (i = GAY.length - 1; i >= 0; i--) if (GAY[i].no === no) { if (e.faz === 'fisk') return; GAY.splice(i, 1); }
      if (e.faz === 'fokur') ver('fokur', x, y, z, 1); else if (e.faz === 'fisk') { ver('fisk', x, y, z, 1); GAY.push({ no: no, x: x, y: y, z: z, t: T, ak: 0, hal: 0.3 }); } else ver('su', x, y, z, 1.4); });
    on('davul', function (e) { var no = num(e.no, 0), q = DV.yol.engel('davul')[no]; if (!q) return; var y = Math.max(q.y, yerY(q.x, q.z)); ver('davul', q.x, y, q.z, e.kim === 'baba' ? 1.35 : e.kim === 'feza' ? 1.15 : 0.95, undefined, undefined, no); if (e.kim === 'baba') pof(q.x, y, q.z, 6, 0.9, 0.35, 1.8, 0.6); });
    on('davulTur', function (e) { if (e.faz !== 'bitti') return; DV.yol.engel('davul').forEach(function (q, i) { for (var j = 0; j < 4; j++) at(j % 2 ? S_NOTA : S_PIRIL, q.x + (rnd() - 0.5), q.y + 0.8, q.z + (rnd() - 0.5), (rnd() - 0.5) * 1.2, 2.2 + rnd() * 1.4, (rnd() - 0.5) * 1.2, 1.7, 0.26, davulR(i + j), ek1(0.7, 0.4, i * 0.1 + j * 0.08, 0.32, -9999, 0.2, 0, (rnd() - 0.5) * 0.5)); }); });
    on('yikil', function (e) { var o = D.oyuncu; ver('yikil', num(e.x, o.x), yerY(num(e.x, o.x), num(e.z, o.z)), num(e.z, o.z), 1.15); });
    on('plakaRenk', function (e) { if (T - kalpT < 0.45 && T >= kalpT) return; kalpT = T; var S = DV.stego, r = D.trex, i, n = num(e.guc, 1) > 0.5 ? 3 : 1; for (i = 0; i < n; i++) { var p = S && S.plaka && S.plaka(2 + Math.floor(rnd() * 9), vv) || vv; if (!(S && S.plaka)) p.set(r.x, r.y + 3.4, r.z); at(S_KALP, p.x, p.y + 0.35, p.z, (rnd() - 0.5) * 0.8, 0.9 + rnd() * 0.6, (rnd() - 0.5) * 0.8, 1.5, 0.26, sec(KALP), ek1(0.8, -0.1, i * 0.12, 0.34, -9999, 0.12, 0, (rnd() - 0.5) * 0.5)); } });
    on('hickirik', function (e) { var o = D.oyuncu; if (e.etki === 'kivilcim') kivilcimYagmuru(num(e.guc, 0.6)); if ((e.etki ? e.etki === 'yaprak' : o.m < 200 || o.m > 356 && o.m < 446) && num(e.guc, 0.5) > 0.15) yapraklar(o.x, o.y + 3.8, o.z, 3 + Math.round(5 * num(e.guc, 0.5)), 7, 0.15, 1); });
    on('yakalandi', function () { var o = D.oyuncu; kalpler(o.x, o.y + 0.9, o.z, 4, 0.18, 1); });
    on('trexYe', function (e) { if (e.basla !== false) { burun(vv); yaprakSac(vv.x, vv.y, vv.z, 16, 0.17, 3.2, yerY(vv.x, vv.z) + 0.05); } });
    on('meyveAl', function (e) { var o = D.oyuncu; yaprakSac(num(e.x, o.x), num(e.y, o.y + 1), num(e.z, o.z), 6, 0.11, 1.9, yerY(o.x, o.z) + 0.05); });
    on('sahneIstek', function (e) { var o = D.oyuncu, y = D.yavru, r = D.trex; if (e.ad === 'kum_atla') ver('kum', o.x, o.y, o.z, 1, Math.sin(o.yon), Math.cos(o.yon)); if (e.ad === 'kavusma') { kalpler(y.x, y.y + 0.8, y.z, 7, 0.3, 2.2); kafa(vv); kalpler(vv.x, vv.y + 0.6, vv.z, 5, 0.36, 2.6); } if (e.ad === 'plaka') yapraklar(r.x, r.y + 2, r.z, 10, 4, 0.4, 1.6); });
  }

  function olaylar() {
    var D = DV.durum, on = DV.on, opt = {};
    function ver(ad, x, y, z, guc, dx, dz, n) { Object.assign(opt, bos); opt.guc = guc === undefined ? 1 : guc; if (dx !== undefined) { opt.dx = dx; opt.dz = dz; } opt.n = n || 0; P[ad](x, y, z, opt); }
    function feza(ad, g) { var o = D.oyuncu; ver(ad, o.x, o.y, o.z, g, Math.sin(o.yon), Math.cos(o.yon)); }
    function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
    on('sifirla', sil); on('isinla', sil);
    on('ipucu', function (e) { ipT = T + (e.seviye === 2 ? 9 : 5); });
    on('trexAdim', function (e) { var g = kis(num(e.guc, 1), 0.15, 1.5), o = D.oyuncu, uz = Math.hypot(e.x - o.x, e.z - o.z);
      if (e.uzak) { ver('titre', o.x, o.y, o.z, g); if (rnd() < 0.5) yapraklar(o.x, o.y + 4.5, o.z, 2 + Math.round(2 * g), 6, 0.1, 0.9); }
      else if (uz < (e.su ? 75 : 45)) { var s = e.su ? e.y : suVar(e.x, e.z); if (s === null) ver('adim', e.x, e.y, e.z, g); else { var neh = -e.z > DV.yol.NEHIR.m0 && -e.z < DV.yol.NEHIR.m1; ver('tac', e.x, s, e.z, neh ? 2 : g); if (neh) { damlalar(e.x, s + 0.3, e.z, 10, 0.3, 3, 8); pof(e.x, s, e.z, 8, 1.6, 0.9, 3, 0.8, KOPUK); } } } });
    on('dal', function (e) { ver('dal', e.x, e.y, e.z, e.guc || 1); });
    if (B2) olaylar2(num, ver, feza); if (B3) olaylar3(num, ver, feza);
    on('kukreme', function (e) { var r = D.trex, o = D.oyuncu, q = ctx.kamera, a = q.matrixWorld.elements, l = Math.hypot(a[8], a[10]) || 1, bx = -a[8] / l, bz = -a[10] / l, z1 = e.uzak ? 34 : 27, yy = o.y + (e.uzak ? 10 : 8.5);
      kusSal(q.position.x + bx * z1 + bz * 7, yy, q.position.z + bz * z1 - bx * 7, bx * 0.5 - bz * 0.75, bz * 0.5 + bx * 0.75, 0.25); z1 += 6; kusSal(q.position.x + bx * z1 - bz * 9, yy + 1.5, q.position.z + bz * z1 + bx * 9, bx * 0.5 + bz * 0.7, bz * 0.5 - bx * 0.7, 0.6);
      if (e.uzak) { DV.yol.dunya(o.m + 9, 0, vv); yapraklar(vv.x, vv.y + 5, vv.z, 9, 6, 0.2, 1.4); return; }
      /* komik "HÖÖÖ": ağızdan büyüyen ses yayları */
      var s = Math.sin(r.yon), c = Math.cos(r.yon); burun(vv); for (var i = 0; i < 2; i++) for (var j = -1; j <= 1; j++) { var w = r.yon + j * 0.42; at(S_YAY, vv.x + s * 0.6, vv.y + j * j * -0.15, vv.z + c * 0.6, Math.sin(w) * 5, j * 0.25, Math.cos(w) * 5, 0.75, 0.5, j ? SARI : BEYAZ, ek1(0.8, 0, (e.gec || 0) + 0.15 + i * 0.3, 1.25, -9999, 0, 0, 0)); }
      yapraklar(DV.kar(r.x, o.x, 0.5), o.y + 4, DV.kar(r.z, o.z, 0.5), 6, 7, 0.2, 1.4); });
    on('trexSes', function (e) { if (e.tur === 'gidik' && D.mod === 'gizlilik') gidikCiz(); var r = D.trex, s = Math.sin(r.yon), c = Math.cos(r.yon), h = e.tur; if (r.hal === 'yok') return; burun(vv);
      if (h === 'horla') { if (T - horla > 1.8 || T < horla) { horla = T; for (var i = 0; i < 2; i++) at(S_NOTA, vv.x, vv.y + 0.4, vv.z, (i ? 0.5 : -0.4), 0.8, 0, 1.5, 0.22, i ? GK[5] : GK[6], ek1(0.4, -0.15, 0.3 + i * 0.6, 0.3, -9999, 0.25, 0, (i ? -0.2 : 0.2))); } } else if (h === 'mirilti') { if (T - oksaT < 3 && T >= oksaT) return; kafa(vv); kalpler(vv.x, vv.y + 0.8, vv.z, 2, 0.3, 1); } else if (h === 'hapsir') ver('hapsirik', vv.x, vv.y, vv.z, 1, s, c); else if (h === 'nefes' || h === 'kokla') { if (T - nefesT > 0.9 || T < nefesT) { nefesT = T; ver('nefes', vv.x, vv.y, vv.z, 1, s, c); } } });
    on('oyuncuAdim', function (e) { var o = D.oyuncu, h = kis(o.hiz / 6, 0.2, 1.2), y; if (e.zemin === 'su') { y = suVar(e.x, e.z); ver('su', e.x, y === null ? e.y : y, e.z, 0.6 + 0.4 * h); } else if (e.zemin === 'camur') ver('camur', e.x, e.y, e.z, 0.6 + 0.5 * h); else if (e.zemin !== 'odun' && e.zemin !== 'tas' && h > 0.35) ver('kosu', e.x, e.y, e.z, 0.6 + 0.5 * h, Math.sin(o.yon), Math.cos(o.yon)); });
    on('zipla', function () { feza('konma', 0.9); });
    on('in', function () { var o = D.oyuncu, y = suVar(o.x, o.z); if (y === null) feza('konma', 1.2); else if (tasUstu(o.x, o.z) === null) ver('su', o.x, y, o.z, 1.5); else damlalar(o.x, o.y, o.z, 9, 0.09, 1.5, 2); });
    on('camur', function (e) { if (e.giris !== false) feza('camur', 1.5); });
    on('yakalandi', function () { var o = D.oyuncu; feza('konma', 1.4); });
    on('kalkti', function () { var o = D.oyuncu; ver('sevinc', o.x, o.y + 0.7, o.z, 0.9); });
    on('sikisti', function () { var r = D.trex; for (var i = -1; i < 2; i += 2) { pof(r.x + i * 1.4, r.y + 2, r.z - 1.5, 5, 0.3, 0.45, 1.6, 0.9); kirintilar(r.x + i * 1.4, r.y + 2.6, r.z - 1.5, 8, 0.12, 2.5); } });
    on('kurtuldu', function () { var r = D.trex; ver('adim', r.x, r.y, r.z, 1.2); });
    on('yavruSes', function (e) { if (e.tur === 'sevin') { var y = D.yavru; kalpler(y.x, y.y + 0.5, y.z, 3, 0.17, 0.5); } });
    on('isaretle', function (e) { par.x = e.x; par.y = e.y; par.z = e.z; par.t = T; });
    on('sahneBitti', function (e) { var o = D.oyuncu; if (e.ad === 'kucakla' || e.ad === 'yuva_oksa') ver('sevinc', o.x, o.y + 0.9, o.z, 1.2); });
    on('sahneIstek', function (e) { if (e.ad === 'yumurta_catla') { var q = DV.yol.engel('yumurta')[0]; ver('sevinc', q.x, q.y + 0.5, q.z, 0.8); } if (e.ad === 'yuva_kavusma') { var y = D.yavru; kalpler(y.x, y.y + 1, y.z, 6, 0.3, 3); } });
    /* dokunmalı anlar (SPEC2 §6b) */
    var beslemeSeri = 0, beslemeT = -9, oksaT = -9;
    on('yumurtaTik', function (e) { var q = DV.yol.engel('yumurta')[0], x = num(e.x, q.x), y = num(e.y, q.y) + 0.45, z = num(e.z, q.z), no = num(e.no, 1);
      kirintilar(x, y, z, 3 + 2 * no, 0.035, 1, [R2('#fff3d6'), R2('#d9c9ee')]); darbe(x, y, z, 4 + no, 0.35, 0.1, BEYAZ, 0.35);
      if (no >= 3) { pof(x, y - 0.4, z, 8, 0.3, 0.2, 1.2, 0.6); kalpler(x, y + 0.3, z, 3, 0.08, 0.5); } });
    on('besle', function (e) { var y = e.kime === 'trex' ? D.trex : D.yavru, hx = num(e.hx, y.x), hy = num(e.hy, y.y + 1), hz = num(e.hz, y.z), sure = num(e.sure, 0.7), i, a, buyuk = e.kime === 'trex' ? 1.7 : 1;
      beslemeSeri = T - beslemeT > 6 || T < beslemeT ? 1 : beslemeSeri + 1; beslemeT = T;
      for (i = 0; i < 9; i++) { a = i / 9 * TAU; at(S_DAMLA, hx, hy, hz, Math.cos(a) * 1.3 * buyuk, 1 + rnd() * 1.6, Math.sin(a) * 1.3 * buyuk, 0.5, 0.06 * buyuk, MEYVESUYU, ek1(0.6, 8, sure, 0.05 * buyuk)); }
      for (i = 0; i < Math.min(beslemeSeri, 3); i++) at(S_PIRIL, hx + (rnd() - 0.5) * 1.4 * buyuk, hy + rnd() * 0.8 * buyuk, hz + (rnd() - 0.5) * buyuk, 0, 0.5 + rnd() * 0.5, 0, 0.8, 0.09 * buyuk, i % 2 ? BEYAZ : SARI, ek1(1, 0, sure + i * 0.05, 0.07 * buyuk, -9999, 0, 2, rnd())); }); // kalpleri meyve.js çiziyor
    on('oksama', function (e) { var o = kis(num(e.oran, 0), 0, 1); if (T - oksaT < 0.3 - 0.18 * o && T >= oksaT) return; oksaT = T; kafa(vv); var k = ctx.kamera.matrixWorld.elements, u = (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 1.1); // ışıltı yüzün iki yanında; kalpleri meyve.js çiziyor
      at(S_PIRIL, vv.x + k[0] * u, vv.y + 0.4 + rnd() * 1.2, vv.z + k[2] * u, 0, 0.4, 0, 0.8, 0.1 + 0.1 * o, rnd() < 0.5 ? SARI : BEYAZ, ek1(1, 0, 0, 0.08 + 0.06 * o, -9999, 0, 2, rnd())); });
    /* 3. tur (SPEC3) */
    on('izBas', function (e) { var o = D.oyuncu, x = num(e.x, o.x), z = num(e.z, o.z), y = num(e.y, DV.yol.yukseklik(x, z)), no = num(e.no, 0), c = GK[((no % 7) + 7) % 7], k = ctx.kamera.matrixWorld.elements, s = (no & 1) ? 1 : -1;
      var f = D.oyuncu; tak0.x = f.x; tak0.y = f.y; tak0.z = f.z; takip = true; halka(f.x, f.y + 0.9, f.z, 1.05, c, 0.5); takip = false;
      at(S_NOTA, x + k[0] * s * 0.7, y + 0.6, z + k[2] * s * 0.7, k[0] * s * 0.8, 1.6, k[2] * s * 0.8, 1.1, 0.3, c, ek1(1, 0, 0, 0.34, -9999, 0.12, 0, -0.25 * s)); });
    var hFaz = '', gidikT = -9;
    function donmaCiz() { var o = D.oyuncu, k = ctx.kamera.matrixWorld.elements, i, s; for (i = 0; i < 6; i++) { s = i < 3 ? -1 : 1; var yk = 0.45 + (i % 3) * 0.38, u = 0.55 + (i % 3 === 1 ? 0.12 : 0); at(S_CIZGI, o.x + k[0] * s * u, o.y + yk, o.z + k[2] * s * u, 0, 0.03, 0, 0.8, 0.17, KOPUK, ek1(0.1, 0, 0, 0.17, -9999, 0, 0, 0)); }
      for (i = 0; i < 4; i++) { s = i % 2 ? 1 : -1; at(S_PIRIL, o.x + k[0] * s * (0.8 + rnd() * 0.3), o.y + 0.4 + i * 0.3, o.z + k[2] * s * (0.8 + rnd() * 0.3), 0, 0.15, 0, 0.9, 0.11, KOPUK, ek1(1, 0, i * 0.08, 0.07, -9999, 0, 1.5, rnd())); } }
    function iyiCiz() { var o = D.oyuncu; kalpler(o.x, o.y + 0.9, o.z, 2, 0.16, 1); for (var i = 0; i < 7; i++) { var a = i / 7 * TAU; at(S_PIRIL, o.x + Math.cos(a) * 0.7, o.y + 0.8, o.z + Math.sin(a) * 0.7, Math.cos(a) * 1.2, 1 + rnd(), Math.sin(a) * 1.2, 0.7, 0.11, SARI, ek1(2, 2, 0, 0.08, -9999, 0, 3, rnd())); } }
    function gidikCiz() { var o = D.oyuncu, i, k = ctx.kamera.matrixWorld.elements; if (T - gidikT < 1.5 && T >= gidikT) return; gidikT = T; for (i = 0; i < 10; i++) { var s = i % 2 ? 1 : -1; at(S_YAY, o.x + k[0] * s * 0.55, o.y + 0.4 + rnd() * 0.8, o.z + k[2] * s * 0.55, k[0] * s * 1.2, 0.4, k[2] * s * 1.2, 0.45, 0.18, i % 3 ? SARI : PEMBE, ek1(2, 0, i * 0.17, 0.24, -9999, 0, 0, 0)); } kalpler(o.x, o.y + 0.9, o.z, 2, 0.14, 1); }
    on('heykel', function (e) { var f = e.faz;
      if (f === 'uyari') { var h = D.trex.bas; if (h && (h.x || h.z)) vv.set(h.x, h.y, h.z); else kafa(vv); var k = ctx.kamera.matrixWorld.elements, c = ctx.kamera.position, q = kis(Math.hypot(vv.x - c.x, vv.z - c.z) / 9, 1, 2.4);
        for (var i = -1; i <= 1; i++) { var a = PI / 2 - i * 0.65, X = Math.cos(a) * 1.25 * q, Y = Math.sin(a) * 1.05 * q; at(S_UNLEM, vv.x + k[0] * X, vv.y + 0.15 * q + Y, vv.z + k[2] * X, 0, 0.2, 0, 1.2, (i ? 0.42 : 0.55) * q, SARI, ek1(1, 0, Math.abs(i) * 0.08, (i ? 0.42 : 0.55) * q, -9999, 0, 0, a)); } } // başın üstünde ünlem çizgileri (yıldız değil: toplanacak sanılmasın)
      else if (f === 'bak') donmaCiz(); else if (f === 'gidik') gidikCiz(); else if (f === 'iyi' || (hFaz === 'bak' && (f === 'yuru' || f === 'bitti') && (T - gidikT > 4 || T < gidikT))) iyiCiz();
      hFaz = f; });
    on('heykelGidik', gidikCiz);
    on('yiginPuf', function (e) { var o = D.oyuncu, x = num(e.x, o.x), z = num(e.z, o.z); yiginPatla(x, num(e.y, DV.yol.yukseklik(x, z)), z); });
    on('kukreTik', function (e) { var no = num(e.no, 1), kim = e.kim, y = D.yavru, o = D.oyuncu, k = ctx.kamera.matrixWorld.elements;
      if (no >= 4) { sesDalga(y.x, y.y + 1.2, y.z, 0.8, SARI); sesDalga(o.x, o.y + 1.9, o.z, 0.7, GK[3]); agizDalga(1.3);
        yapraklar(o.x, o.y + 2, o.z, 26, 6, 0, 0.6); konfeti(o.x, o.y, o.z, 90); kusSal(o.x + k[0] * 6 - k[8] * 14, o.y + 4, o.z + k[2] * 6 - k[10] * 14, k[0], k[2], 0.1); kusSal(o.x - k[0] * 6 - k[8] * 14, o.y + 4.5, o.z - k[2] * 6 - k[10] * 14, -k[0], -k[2], 0.3); }
      else if (kim === 'trex' || kim === 'anne' || (!kim && no === 3)) { agizDalga(1.1); }
      else if (kim === 'feza' || kim === 'oyuncu' || (!kim && no === 2)) sesDalga(o.x, o.y + 1.9, o.z, 0.6, GK[3]); else sesDalga(y.x, y.y + 1.2, y.z, 0.6, SARI); });
    on('binekIstek', function (e) { binek.ad = e.ad; binek.faz = e.faz; binek.t = T; if (e.faz === 'bin') iyiCiz(); });
    on('an', function (e) { if (!B2 && !B3 && e.id === 'isaret') { DV.yol.dunya(84, 5, vv); kusSal(vv.x, vv.y + 9, vv.z, 0.6, -0.5, 5); } });
    /* 2. tur olayları */
    on('tasAl', function (e) { var o = D.oyuncu; ver('tas', num(e.x, o.x), num(e.y, o.y + 1), num(e.z, o.z), 1, undefined, undefined, (num(e.no, 0) % 7 + 7) % 7); });
    on('mantarZipla', function (e) { var o = D.oyuncu; ver('mantar', num(e.x, o.x), num(e.y, o.y), num(e.z, o.z)); });
    on('meyveAt', function (e) { var o = D.oyuncu; ucan.x = num(e.x, o.x); ucan.y = num(e.y, o.y + 1); ucan.z = num(e.z, o.z); ucan.hx = num(e.hx, o.x); ucan.hy = num(e.hy, o.y); ucan.hz = num(e.hz, o.z); ucan.sur = num(e.sure, 0.8) || 0.8; ucan.bas = T; ucan.iz = T; tak0.x = o.x; tak0.y = o.y; tak0.z = o.z; takip = true; halka(ucan.x, ucan.y, ucan.z, 0.75, BEYAZ, 0.32); yildizlar(ucan.x, ucan.y, ucan.z, 6, 0.13, 2.2, SARI, 5); takip = false; /* atış "hop"u */ });
    on('basardi', function (e) { var o = D.oyuncu, i, a; tak0.x = o.x; tak0.y = o.y; tak0.z = o.z; takip = true; if (e.tur !== 'yildiz') izKoy(4, o.x, o.y + 0.03, o.z, 1.1, 0.5, SARI, 0.9); /* kendi başardı: küçük ışıltı halkası */
      for (i = 0; i < 9; i++) { a = i / 9 * TAU; at(S_PIRIL, o.x + Math.cos(a) * 0.6, o.y + 0.35 + (i % 3) * 0.3, o.z + Math.sin(a) * 0.6, Math.cos(a) * 0.9, 0.9, Math.sin(a) * 0.9, 0.6, 0.17, i % 2 ? SARI : BEYAZ, ek1(2, 0, i * 0.02, 0.05, -9999, 0, 3, a)); } takip = false; });
    on('sevincTik', function () { var o = D.oyuncu; tak0.x = o.x; tak0.y = o.y; tak0.z = o.z; takip = true; izKoy(4, o.x, o.y + 0.03, o.z, 1.1, 0.5, SARI, 0.9); yildizlar(o.x, o.y + 0.9, o.z, 8, 0.14, 2.4, SARI, 5); takip = false; });
    on('meyveYer', function (e) { var x = num(e.x, D.oyuncu.x), z = num(e.z, D.oyuncu.z), y = num(e.y, DV.yol.yukseklik(x, z)); ucan.bas = -9; pof(x, y, z, 4, 0.2, 0.2, 1.2, 0.4); });
    on('trexYe', function (e) { if (e.basla === false) { if (yiyor > 0) { kafa(vv); kalpler(vv.x, vv.y + 1, vv.z, 3, 0.3, 1.4); } yiyor = -9; } else { yiyor = T; burun(vv); slap(vv.x, vv.y, vv.z); } });
    on('trexTakil', function () { var r = D.trex, s = Math.sin(r.yon), c = Math.cos(r.yon), x = r.x + s * 1.5, z = r.z + c * 1.5, y = DV.yol.yukseklik(x, z); takil = T; pof(x, y, z, 10, 0.9, 0.6, 3.6, 1.1); izKoy(5, x, y, z, 3.4, 0.7, BEYAZ, 1); darbe(x, y + 1, z, 9, 1.1, 0.7, SARI, 0.55); kirintilar(x, y, z, 10, 0.13, 3.4); });
    on('bacakArasi', function (e) { var o = D.oyuncu; if (e.basla === false) { bacak = -9; } else { bacak = T; feza('konma', 1.4); darbe(o.x, o.y + 0.8, o.z, 8, 0.8, 0.4, BEYAZ); } });
    on('kayma', function (e) { var o = D.oyuncu; if (e.basla === false) { feza('konma', 1.6); } else if (B3) ver('kum', o.x, o.y, o.z, 0.8, Math.sin(o.yon), Math.cos(o.yon)); else damlalar(o.x, o.y + 0.1, o.z, 8, 0.1, 2, 3); });
    on('kaymaIz', function (e) { if (B3) return; var o = D.oyuncu, s = Math.sin(o.yon), c = Math.cos(o.yon); for (var k = -1; k <= 1; k += 2) { var X = e.x - s * 0.35 + c * k * 0.55, Z = e.z - c * 0.35 - s * k * 0.55, v = num(e.hiz, 6) * 0.4;
        at(S_DAMLA, X, e.y + 0.1, Z, s * v + c * k * (1.4 + rnd() * 1.4), 1.2 + rnd() * 1.6, c * v - s * k * (1.4 + rnd() * 1.4), 0.45 + rnd() * 0.2, 0.05 + rnd() * 0.05, sec(SU), ek1(0.4, 11, rnd() * 0.08, 0.07)); } });
    on('yildiz', function (e) { var o = D.oyuncu; konfeti(o.x, o.y, o.z, 110); yildizlar(o.x, o.y + 1.8, o.z, 5 + 3 * num(e.sayi, 1), 0.28, 3.4, SARI, 3, S_YILDIZ); });
    on('bitti', function () { var o = D.oyuncu; konfeti(o.x, o.y, o.z, 220); });
    if (!B2 && !B3) on('hazir', function () { [[598, 7, 3, 0.8], [530, -24, 9, 1.3], [536, -27, 9, 1.4]].forEach(function (q) { DV.yol.dunya(q[0], q[1], vv); SEL.push({ x: vv.x, y: vv.y + 0.3, z: vv.z, en: q[2], b: q[3] }); }); });
  }
})();
