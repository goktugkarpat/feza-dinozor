/* Feza'nın çantasında üç ikram hazır. Otoburların yaprakları bu çantayı kullanmaz. */
(function(){
'use strict';
const T=THREE,D=DV.durum,O=D.oyuncu,B=DV.bolum===4,K=DV.kis,S=DV.yum,kar=DV.kar;
const {PI,sin,cos,min,max,abs}=Math,adlar=['kizil','fistik','boncuk'];
const kapasite=3,dolum=3,tur=B?'kemik':'balik';
function kur(F,can){
 const el=new T.Vector3(),kafa=new T.Vector3(),kon=new T.Vector3(),hedef=new T.Vector3(),parla=new T.Vector3();
 const iz=B?[0xffc424,0xfff6a5,0xff8e36]:[0x57e3ff,0xefffff,0xffd442];
 function yeni(r){
   r.pay={sira:0,ad:'',geri:0,kov:0,yan:1,bekle:0,oyun:0,dinlen:0,son:0,hediye:null,ilk:-1,goster:false,kam:0,dolum:0};
   D.meyve.sayi=kapasite;D.meyve.atilabilir=false
 }
 function adim(r,dt,on){
   const a=r.pay,t=r.t,bolge=DV.kacis45?.pencereler?.find(w=>r.m>=w[0]&&r.m<w[1]);
   const aktif=!!(r.kacis&&bolge&&!r.dur&&!r.intro&&!r.bitti&&!r.final);
   if(aktif&&!a.aktif){
     a.geri=0;a.oyun=0;a.bekle=0;a.dinlen=0;a.ilk=t;a.yan=r.d>.2?-1:1;a.son=0
   }
   a.aktif=aktif;
   if(a.hediye&&t-a.hediye.t>=2.08+a.hediye.gecik)a.hediye=null;
   a.geri=max(0,a.geri-dt);
   if(D.meyve.sayi<kapasite&&t>=a.dolum){
     D.meyve.sayi++;
     a.dolum=t+dolum
   }
   // Koşu, sörf ve hız şeridinde son lokma da kamera değişmeden ulaşsın.
   const hiz=r.surf?8.4:r.m>970?6.55:B&&r.m>326&&r.m<525?8.25:B?5.6:4.2;
   const asma=B&&r.m>332&&r.m<514&&((r.m-329)%50)>7.5&&((r.m-329)%50)<34.6;
   const izin=aktif&&!asma&&!r.salGuc&&bolge[1]-r.m>max(9.5,hiz*1.87);
   const yakin=on&&DV.kamera.on>.55;
   if(aktif)a.kov+=dt;
   if(izin&&yakin){
     if(!a.oyun){
       a.bekle=abs(r.v)>1.32?max(0,a.bekle-2.3*dt):min(3,a.bekle+dt);
       if(a.bekle>1.18&&!a.hediye&&t>a.dinlen){
         a.oyun=t;a.yan=r.d>.15?-1:1;a.ad=B?adlar[a.sira++%3]:'spino';
         a.dinlen=t+10.2;a.bekle=0
       }
     }
     if(a.oyun&&t-a.oyun>=3.12)a.oyun=0
   }else{a.oyun=0;a.bekle=0}
   const q=a.oyun?t-a.oyun:-1;
   a.yakin=S(0,1.17,q)*(1-S(2.02,3.1,q));
   a.mutlu=q>1.16&&q<2.17;
   if(q>=1.16&&q-dt<1.16){
     DV.moduller.oyuncu.jest('gidik',.96);
     DV.ses.cal('gidikSes',{ara:1.4,kaz:.76,yol:'ic'});
     parla.set(O.x,O.y+1.12,O.z);F.puf(parla,9,0xff8db5,.87)
   }
   a.goster=izin;
   D.meyve.atilabilir=!!(izin&&!a.hediye&&D.meyve.sayi>0);
   a.kam=DV.yaklas(a.kam,a.hediye?1:0,4.8,dt);
   if(DV.ayar.oto&&D.meyve.atilabilir&&t-a.ilk>1.75&&a.son===0)at(r)
 }
 function at(r,ad){
   if(!r||!r.kacis||D.durdu||!D.basladi||!D.meyve.atilabilir||r.dur||r.bitti||r.intro)return false;
   const a=r.pay;
   if(a.hediye||!a.goster||D.meyve.sayi<1)return false;
   const sec=ad||(a.oyun?a.ad:B?adlar[a.sira++%3]:'spino');
   if(!(B?adlar.includes(sec):sec==='spino')||!can[sec])return false;
   if(D.meyve.sayi===kapasite)a.dolum=r.t+dolum;
   D.meyve.sayi--;D.meyve.atilabilir=false;
   const gecik=r.on&&DV.kamera.on>.74?0:.48;
   a.hediye={ad:sec,t:r.t,tur,gecik,ilk:false,kap:false,h:B?1.32:1.95,yan:r.d>0?-1:1};
   a.oyun=0;a.son=r.t;a.bekle=0;a.dinlen=r.t+6;
   r.ikramlar=(r.ikramlar||0)+1;
   can[sec].bas.getWorldPosition(kafa);
   DV.olay('meyveAt',{tur,sure:1.125+gecik,ad:sec,hx:kafa.x,hy:kafa.y,hz:kafa.z});return true
 }

 function dokun(r,x,y){
   if(!r.on||DV.kamera.on<.45||r.dur||r.bitti||r.intro||!r.pay.goster)return false;
   const a=r.pay,burnu=a.oyun&&a.yakin>.22;
   let best=Infinity,ad=null;
   for(const n of (B?adlar:['spino'])){
     const canli=can[n];if(!canli?.grup.visible)continue;
     canli.bas.getWorldPosition(kafa);
     const w=F.kare(kafa),mesafeBas=Math.hypot(x-w.x,y-w.y);
     if(canli.nokta)canli.nokta('burun',kafa);
     const q=F.kare(kafa),mesafe=min(mesafeBas,Math.hypot(x-q.x,y-q.y));
     if(w.z>=1||mesafe>=best||mesafe>max(40,innerHeight*(B?.081:.118)))continue;
     if(abs(x-innerWidth*.5)<innerHeight*.12&&y>innerHeight*.49)continue;
     ad=n;best=mesafe
   }
   if(!ad)return false;
   // Burna dokunma çağrısı varken ikram çantada kalır.
   if(a.hediye)return true;
   if((burnu&&a.ad===ad)||r.t<a.oksaT||!D.meyve.atilabilir){
     if(a.gidik&&r.t-a.gidik<.46)return true;
     a.gidik=r.t;a.sevilen=ad;a.dinlen=max(r.t+2.1,a.dinlen);
     DV.moduller.oyuncu.jest('gidik',.77);DV.ses.cal('gidikSes',{ara:1.4,kaz:.72,yol:'ic',hiz:.94+.15*Math.random()});
     if(DV.yuz?.iste)DV.yuz.iste('kahkaha',1.33,1.32);
     can[ad].nokta('burun',parla);F.puf(parla,13,0xff78ae,.74);
     return true;
   }
   return at(r,ad)
 }
 function ciz(r,ucur){
   const a=r.pay,e=a.hediye;
   if(!e)return;
   const yas=r.t-e.t,t=yas-e.gecik,x=can[e.ad];
   if(!x?.grup.visible)return;
   if(!x.nokta?.('agiz',hedef))(x.agiz||x.bas).getWorldPosition(hedef);
   if(!e.ilk){
     const k=DV.moduller.oyuncu.ic.KEM.el_R;
     if(k)k.getWorldPosition(el);else el.set(O.x+.29,O.y+1,O.z);
     el.y+=.065;
     if(t>.235){e.ilk=true;e.yon=hedef.x<el.x?-1:1}
   }
   const u=K((t-.235)/.89,0,1);
   kon.lerpVectors(el,hedef,u);
   kon.y+=e.h*4*u*(1-u);kon.x+=e.yan*.76*sin(PI*u);
   const size=S(.01,.16,yas)*(1-S(1.115,1.34,t));
   if(size>0){
     ucur(kon,(.31+(B?.43:.84)*S(.05,.78,u))*size,u,e.yon||1,t);
     if(u>0&&u<.99&&Math.floor(t*19)!==Math.floor((t-D.dt)*19))F.puf(kon,2,iz[Math.floor(t*19)%3],.28)
   }
   if(u===1&&!e.kap){
     e.kap=true;a.geri=2.2;a.kapti=e.ad;
     F.puf(hedef,19,B?0xffb530:0x65dbfe,1.12);
     DV.ses.cal(B?'kemikKap':'meyveYer',{kaz:B?1.06:.88,yol:'ic',hiz:B?1.08:.82,ara:.2});
     DV.ses.cal('meyveAl4',{kaz:.61,gecik:.25,yol:'ic'})
   }
 }

 function kovala(r,n,i,mm,dd,sp,angle,poz){
   const a=r.pay,e=a.hediye,atk=e?.ad===n,q=atk?r.t-e.t-e.gecik:-1;
   const z=atk?S(.13,.63,q)*(1-S(1.2,1.97,q)):0;
   const y=n===a.ad?a.yakin:0;
   const jump=atk&&q>.65&&q<1.61?sin((q-.65)/.96*PI):0;
   if(B){
     const bant=.6*(1+sin((r.t-a.ilk)*1.82+i*1.97));
     mm+=bant*.38-.38;
     if(y){
       mm=kar(mm,r.m-1.61,y);
       const side=dd>=0?1:-1;
       dd=kar(dd,K(r.d+side*1.19,-5.35,5.35),y);angle=-(dd-r.d)*.56*y-Math.atan(DV.yol.egim(mm))*(1-y);
       if(y>.74)poz=a.mutlu?'gulumse':'bak'
     }
     if(e&&atk){dd=kar(dd,[-2.57,-.32,2.28][i],z);mm=kar(mm,r.m-2.85,z);if(q>.43&&q<1.2)poz='tut';else if(q>1.2)poz='mutlu'}
     if(a.geri){mm-=1.26*a.geri*(n===a.kapti?.89:.35)*S(0,.8,2.2-a.geri)}
   }else{
     const pres=1.35*sin(.91*(r.t-a.ilk));
     mm+=pres+3.74*y+1.27*z;
     dd=kar(dd,a.yan*2.65,y*.91+z*.84);angle=-Math.atan(DV.yol.egim(mm))-.08-.17*a.yan*y;
     if(y>.4)poz=a.mutlu?'gulumse':'bak';
     if(q>.42&&q<1.22)poz='tut';else if(q>=1.22)poz='mutlu';
     mm-=1.44*a.geri*S(0,.8,2.2-a.geri)
   }
   const gidik=(a.gidik&&n===a.sevilen)?r.t-a.gidik:9;
   const kipir=gidik<1.22?sin(PI*gidik/1.22):0;
   if(kipir>0){poz='gulumse';angle+=.165*kipir*sin(gidik*13.7)}
   return {mm,dd,sp:sp*(1-.36*y),angle,poz,h:jump*(B?.78:.32)+kipir*kipir*(B?.28:.16)}
 }
 return {adim,ciz,kovala,at,dokun,yeni};
}
DV.paylas45={kur}
})();
