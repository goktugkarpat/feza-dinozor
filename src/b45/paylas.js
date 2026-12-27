/* Feza'nın çantasında üç ikram hazır. Otoburların yaprakları bu çantayı kullanmaz. */
(function(){
'use strict';
const T=THREE,D=DV.durum,O=D.oyuncu,B=DV.bolum===4,K=DV.kis,S=DV.yum,kar=DV.kar;
const {PI,sin,cos,min,max,abs}=Math,adlar=['kizil','fistik','boncuk'];
const YAK=4.75,HAP=2.95,kapasite=3,dolum=3,tur=B?'kemik':'balik';
function kur(F,can){
 const se=DV.canlilik45.sesci(can);
 const el=new T.Vector3(),kafa=new T.Vector3(),kon=new T.Vector3(),hedef=new T.Vector3(),parla=new T.Vector3();
 const iz=B?[0xffc424,0xfff6a5,0xff8e36]:[0x57e3ff,0xefffff,0xffd442];
 /* YEME: kap anından sonra ikram ağızda kalır. Raptorlar kemiği sallar, havaya atıp yine kapar
    ya da kardeşiyle çekişir, sonra kemirip unutur ve düşürür. Spinozor balığı çiğner, başını kaldırıp yutar, yalanır. */
 const yuzF=new T.Vector3(),kon2=new T.Vector3(),ag=new T.Vector3(),ag2=new T.Vector3(),yer=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),eu=new T.Euler();
 const SON={at:3.35,cekis:3.9,salla:3.35,cigne:3.45,yutat:3.45},BIRAK={at:2.75,cekis:3.3,salla:2.75};
 const ic=(ad,k,o)=>DV.ses.cal(ad,Object.assign({yol:'ic',kaz:k,ara:.1},o));
 const vakti=(y,dt,x)=>y>=x&&y-dt<x;
 const agizda=(ad,v,geri)=>{const x=can[ad];(x.agiz||x.bas).updateWorldMatrix(true,false);return v.set(0,B?.01:.02,geri).applyMatrix4((x.agiz||x.bas).matrixWorld)};
 function yemeBasla(r,a,ad){
   const n=a.yemeNo++,cesit=B?['cekis','at','salla'][n%3]:['cigne','yutat'][n%2];
   let es=null;if(B){const i=adlar.indexOf(ad);es=ad==='fistik'?(n%2?'kizil':'boncuk'):'fistik';if(i<0)es=null}
   a.yeme={ad,cesit,t:r.t,son:SON[cesit],es,vur:-1,yerde:false,dus:new T.Vector3(),kimde:ad}
 }
 function yemeAdim(r,a,dt){
   const e=a.yeme;if(!e)return;
   const y=r.t-e.t,x=can[e.ad];
   if(y>e.son+.55||r.dur||r.final||r.bitti||!x?.grup.visible){a.yeme=null;return}
   const kemirir=e.cesit==='cigne'?y>.15&&y<1.85:e.cesit==='yutat'?0:e.cesit==='at'?y>1.6&&y<2.65:e.cesit==='cekis'?y>2.45&&y<3.2:y>1.45&&y<2.65;
   if(kemirir){
     const n=Math.floor(y/(B?.5:.62));
     if(n!==e.vur){e.vur=n;agizda(e.kimde,ag,.02);F.puf(ag,B?6:9,B?[0xcf742a,0xfff3d6,0xff8e36][n%3]:[0x57e3ff,0xefffff,0xffd442][n%3],.46);if(B)ic('kemikKemir',.7,{ara:.9});else ic('ham'+(1+n%3),.7,{hiz:.72})}
   }
   if(e.cesit==='salla'&&vakti(y,dt,.3))ic('mirilti',.6);
   if(e.cesit==='at'){if(vakti(y,dt,.45))ic('zipla',.45);if(vakti(y,dt,1.4)){agizda(e.ad,ag,0);F.puf(ag,14,0xffb530,.9);ic('kemikKap',.9)}}
   if(e.cesit==='cekis'){
     if(vakti(y,dt,.85)){agizda(e.es,ag,0);F.puf(ag,9,0xfff6a5,.6);ic('kemikKap',.6);ic('mirilti',.7,{gecik:.15})}
     if(vakti(y,dt,2.35)){e.kimde=e.es;agizda(e.es,ag,0);F.puf(ag,18,0xffc424,1.05);ic('zipla',.6);ic('gidikSes',.45,{ara:1})}
   }
   if(!B){
     if(e.cesit==='yutat'&&vakti(y,dt,.42))ic('zipla',.5,{hiz:.7});
     const g=e.cesit==='yutat'?1.5:2.2;
     if(vakti(y,dt,g)){agizda(e.ad,ag,0);F.puf(ag,12,0x65dbfe,.7);ic('ham2',.9,{hiz:.6})}
     if(e.cesit==='yutat'&&vakti(y,dt,2.55)){agizda(e.ad,ag,-.1);F.puf(ag,10,0xefffff,.8);ic('gegirti',.55,{ara:4})}
   }
 }
 function yemePoz(r,a,e,n,i,o){
   const y=r.t-e.t,z=1-S(e.son-.5,e.son+.5,y),geriye=(B?1.35:2.3)*S(0,.8,y)*z;
   if(B&&n!==e.ad&&n!==e.es||B&&n===e.es&&e.cesit!=='cekis'){
     // Kardeşler kemiğe bakar, biraz sokulur, düşünce kıkırdar.
     o.hedef=kon2;o.mm-=geriye*.45;o.dd=kar(o.dd,[-2.57,-.32,2.28][adlar.indexOf(e.ad)]+(i-adlar.indexOf(e.ad))*2.05,.45*S(0,.7,y)*z);
     o.poz=y<.5?'sasir':y>BIRAK[e.cesit]?'gulumse':'bak';o.h=y>.1&&y<.62?.16*sin((y-.1)/.52*PI):0;return
   }
   o.mm-=geriye;
   if(!B){
     if(e.cesit==='cigne')o.poz=y<1.95?'kemir':y<2.6?'yut':y<e.son?'yala':'mutlu';
     else{o.poz=y<.28?'kemir':y<1.3?'havada':y<1.95?'yut':y<2.45?'yala':y<2.75?'cik':'mutlu';o.h=y>.95&&y<1.4?.3*sin((y-.95)/.45*PI):0}
     return
   }
   if(e.cesit==='cekis'){
     const w=S(.3,.85,y)*(1-S(2.35,2.8,y)),j=adlar.indexOf(e.ad),k=adlar.indexOf(e.es),yan=n===e.ad?Math.sign(k-j):Math.sign(j-k);
     const orta=([-2.57,-.32,2.28][j]+[-2.57,-.32,2.28][k])/2,ben=n===e.ad;
     const asil=S(.9,1.2,y)*(1-S(2.2,2.35,y))*.3*sin(y*7.2);
     o.dd=kar(o.dd,orta-yan*1.42+asil,w);o.mm=kar(o.mm,r.m-3.75,w*.9);o.angle+=-yan*1.02*w;
     o.poz=y<.3?ben?'kemir':'bak':y<.85?ben?'kemir':'tut':y<2.35?'cekistir':ben?y<3?'sasir':'gulumse':y<BIRAK.cekis?'kemir':y<e.son?'yala':'mutlu';
     if(!ben&&y<.3)o.hedef=kon2;if(ben&&y>2.35){o.hedef=kon2;o.h=y<2.7?.18*sin((y-2.35)/.35*PI):0;o.mm-=.7*S(2.35,2.6,y)*(1-S(3,3.8,y))}
     return
   }
   // Yan döner: kemik, yüz ve kuyruk birlikte seçilsin.
   o.angle+=[-1,e.vur0||(e.vur0=r.d>o.dd?-1:1),1][i]*.62*S(.05,.5,y)*(1-S(e.son-.4,e.son+.4,y))*(e.cesit==='at'?S(1.3,1.7,y)*.9+.1:1);
   if(e.cesit==='at')o.poz=y<.42?'kemir':y<1.38?'havada':y<BIRAK.at?'kemir':y<e.son?'yala':'mutlu';
   else o.poz=y<.25?'kemir':y<1.45?'salla':y<BIRAK.salla?'kemir':y<e.son?'yala':'mutlu';
   if(e.cesit==='at')o.h=y>1.08&&y<1.6?.42*sin((y-1.08)/.52*PI):0;
 }
 // Çekişmede iki ağız kemiğin iki ucuna tam otursun: gövdeler aradaki fark kadar yaklaşır.
 function cekis(r){
   const e=r.pay.yeme;if(!e||e.cesit!=='cekis')return;
   const y=r.t-e.t,w=S(.55,.9,y)*(1-S(2.35,2.6,y)),A=can[e.ad],C=can[e.es];if(w<=0||!A.grup.visible||!C.grup.visible)return;
   agizda(e.ad,ag,.05);agizda(e.es,ag2,.05);
   const dx=ag2.x-ag.x,dz=ag2.z-ag.z,yon=Math.sign(dx)||1,ex=(dx-yon*.66)/2*w,ez=dz/2*w,ey=(ag2.y-ag.y)/2*w;
   A.grup.position.x+=ex;A.grup.position.z+=ez;C.grup.position.x-=ex;C.grup.position.z-=ez;
   A.grup.position.y+=max(0,ey);C.grup.position.y+=max(0,-ey);
   A.grup.updateMatrixWorld(true);C.grup.updateMatrixWorld(true)
 }
 function yemeCiz(r,e,tutar){
   const y=r.t-e.t,x=can[e.kimde];if(!x?.grup.visible||!tutar)return;
   const uc=x.agiz||x.bas,boy=B?.56:1.0;
   agizda(e.kimde,kon,B?.2:.3);uc.getWorldQuaternion(q1);
   if(!B){
     if(e.cesit==='cigne'){
       if(y>2.3)return;
       // Önce ağzın iki yanından sarkar, sonra başı içeri girer; kuyruğu dışarıda çırpınır ve kayar.
       const d=S(.1,.5,y),ic_=S(.5,2.2,y);
       agizda(e.kimde,kon,kar(.3,-.12+.42*ic_,d));
       q1.multiply(q2.setFromEuler(eu.set(0,-PI*.5*d,.12*sin(y*17)*(1-ic_*.5),'YXZ')));
       tutar(kon,q1,boy*(1-.62*S(.2,1,ic_)));kon2.copy(kon);return
     }
     if(y>1.62)return;
     const v0=K((y-.4)/.85,0,1),havada=v0>0&&v0<1;
     if(y<.4){q1.multiply(q2.setFromEuler(eu.set(0,0,.15*sin(y*17))));tutar(kon,q1,boy)}
     else if(havada){agizda(e.kimde,kon,.05);kon.y+=.25+4*v0*(1-v0)*1.5;kon.z+=.35;tutar(kon,q2.setFromEuler(eu.set(0,.4*sin(v0*5),-PI*.5-2*PI*(1-S(0,.9,v0)),'YXZ')),boy*(1.1-.35*v0))}
     else{const g=S(1.25,1.6,y);agizda(e.kimde,kon,.02+.12*g);kon.y+=.42*(1-g);tutar(kon,q2.setFromEuler(eu.set(0,.2,-PI*.5+.2*sin(y*20),'YXZ')),boy*(.75-.6*g))}
     kon2.copy(kon);return
   }
   const bir=BIRAK[e.cesit];
   if(y>=bir){
     // Kemiği unutur: yere düşer, bir kez seker, yolda kalır.
     if(!e.yerde){e.yerde=true;e.dus.copy(kon);e.q=q1.clone();ic('odun',.35,{hiz:1.5})}
     const u=y-bir,taban=DV.yol.yukseklik(e.dus.x,e.dus.z)+.17,h0=max(.05,e.dus.y-taban),dus=.34,k=u/dus;
     kon.copy(e.dus);kon.y=taban+(k<1?h0*(1-k*k):h0*.28*max(0,sin(PI*min(1,(k-1)/.95))));
     q1.copy(e.q).slerp(q2.setFromEuler(eu.set(0,.7+2.2*min(1,k),0)),min(1,k));
     tutar(kon,q1,boy*(1-S(e.son+.2,e.son+.55,y)));kon2.copy(kon);return
   }
   if(e.cesit==='at'&&y>.42&&y<1.4){
     const v0=(y-.42)/.98;kon.y+=1.35*4*v0*(1-v0);
     tutar(kon,q1.multiply(q2.setFromEuler(eu.set(0,0,-2*PI*S(0,1,v0)*2))),boy);kon2.copy(kon);return
   }
   if(e.cesit==='cekis'&&y>.6&&y<2.35){
     agizda(e.ad,ag,.05);agizda(e.es,ag2,.05);
     const w=S(.6,.9,y);yer.lerpVectors(ag,ag2,.5);kon.lerp(yer,w);
     q2.setFromEuler(eu.set(.25*sin(y*9),-Math.atan2(ag2.z-ag.z,ag2.x-ag.x),Math.atan2(ag2.y-ag.y,Math.hypot(ag2.x-ag.x,ag2.z-ag.z)),'YXZ'));
     q1.slerp(q2,w);tutar(kon,q1,boy);kon2.copy(kon);return
   }
   tutar(kon,q1,boy);kon2.copy(kon)
 }
 /* KOŞU ŞAKALARI: yüzleri görünürken, sırayla ve aralıklı. Yem atılınca bırakıp yeme döner. */
 const SAKA=B?[{tur:'takil',adlar:['kizil'],son:3.1},{tur:'kokla',adlar:['fistik'],son:3.2},{tur:'kuyruk',adlar:['boncuk'],son:2.9},{tur:'carpis',adlar:['kizil','fistik'],son:2.3},{tur:'carpis',adlar:['fistik','boncuk'],son:2.3}]:
   [{tur:'hapsir',adlar:['spino'],son:3},{tur:'sinsi',adlar:['spino'],son:3.5},{tur:'silkin',adlar:['spino'],son:2.8}];
 function sakaAdim(r,a,acik,bolge){
   const t=r.t,s=a.saka;
   if(!s){
     if(acik&&DV.kamera.on>.86&&r.onKalan>12.5&&r.onKalan<99&&(!B||!r.surf)&&!r.hava&&r.m>30&&!a.oyun&&!a.hediye&&!a.yeme&&abs(r.v)>1.5&&t>a.sakaBek&&bolge[1]-r.m>16){
       const k=SAKA[a.sakaNo++%SAKA.length];a.saka={...k,t,olay:0};
     }
     return
   }
   const u=t-s.t;
   if(u>s.son||r.dur||r.final||!a.aktif||a.oyun){a.saka=null;a.sakaBek=t+2.6;return}
   const x=can[s.adlar[0]],de=(k,at_,f)=>{if(s.olay===k&&u>=at_){s.olay++;if(x.grup.visible){agizda(s.adlar[0],ag,0);yer.copy(x.grup.position);f()}}};
   if(s.tur==='takil'){de(0,.12,()=>ic('zipla',.4));de(1,.5,()=>{yer.y+=.2;F.puf(yer,26,0xe8c08a,1.3);ic('takil',.7)});de(2,1.5,()=>ic('gidikSes',.4,{ara:1}))}
   if(s.tur==='kokla'){de(0,.1,()=>ic('kokla',.8));de(1,.7,()=>ic('hapsir',.55,{hiz:1.35}));de(2,1.68,()=>F.puf(ag,20,0xeafff0,1))}
   if(s.tur==='kuyruk'){de(0,.2,()=>ic('vizz',.4));de(1,1.55,()=>{yer.y+=.15;F.puf(yer,18,0xe8c08a,1)})}
   if(s.tur==='carpis'){de(0,.72,()=>{agizda(s.adlar[1],ag2,0);ag.lerp(ag2,.5);F.puf(ag,20,0xffe14d,1);ic('zipla',.6)});de(1,1.1,()=>ic('gidikSes',.45,{ara:1}))}
   if(s.tur==='hapsir'){de(0,.1,()=>ic('hapsir',.8,{hiz:.8}));de(1,1.0,()=>F.puf(ag,30,0xdff6ff,1.7))}
   if(s.tur==='sinsi'){de(0,.2,()=>ic('kokla',.6,{hiz:.7}));de(1,1.9,()=>ic('mirilti',.6,{hiz:.8}))}
   if(s.tur==='silkin'){de(0,.25,()=>{yer.y+=2;F.puf(yer,34,0xf2cf98,1.9);ic('yaprak',.7)});de(1,1.1,()=>{yer.y+=1.7;F.puf(yer,20,0xf2cf98,1.5)})}
 }
 function sakaPoz(r,s,n,i,o){
   const u=r.t-s.t,k=s.adlar.indexOf(n);
   if(s.tur==='takil'){
     if(k<0){if(u>.45&&u<2.2){o.hedef=can.kizil.bas.getWorldPosition(yer).clone();o.poz=u<1.1?'sasir':'gulumse'}return}
     // Ayağı takılır, karnının üstünde kayar, silkinip arayı kapatır.
     o.mm-=3.3*S(.4,1.15,u)*(1-S(1.55,3.05,u));o.h=.42*sin(PI*K(u/.5,0,1));o.egik=-.30*sin(PI*K((u-.05)/.6,0,1));
     o.poz=u<.36?'sakar':u<1.2?'uzan':u<1.75?'silkin':'normal'
   }else if(s.tur==='kokla'){
     if(k<0){if(u>1.6&&u<2.4){o.poz='sasir';o.h=.2*sin(PI*K((u-1.65)/.4,0,1))}return}
     o.poz=u<.68?'kokla':u<2.45?'hapsir':'gulumse';o.mm-=1.5*S(1.55,1.8,u)*(1-S(2.1,3,u));o.h=.24*sin(PI*K((u-1.65)/.38,0,1))
   }else if(s.tur==='kuyruk'){
     if(k<0){if(u>.5&&u<2.6)o.poz=u<1.5?'bak':'gulumse';return}
     const z=S(.15,1.6,u);o.angle+=2*PI*z;o.mm-=.9*sin(PI*K(u/2.9,0,1));o.h=.09*abs(sin(z*4*PI));o.poz=u<1.55?'mutlu':u<2.5?'sakar':'gulumse'
   }else if(s.tur==='carpis'){
     if(k<0){if(u>.7&&u<1.9)o.poz='gulumse';return}
     const w=S(0,.7,u)*(1-S(.72,1.15,u)),orta=s.adlar[0]==='kizil'?-1.45:.98,yan=k?1:-1;
     o.dd=kar(o.dd,orta+yan*.62,w);o.mm=kar(o.mm,r.m-3.6,S(0,.7,u)*(1-S(1.2,2.2,u)));o.dd+=yan*.55*sin(PI*K((u-.72)/.8,0,1));
     o.h=.3*sin(PI*K((u-.72)/.42,0,1));o.poz=u<.72?'mutlu':u<1.25?'sasir':'gulumse'
   }else if(s.tur==='hapsir'){o.poz=u<2.4?'hapsir':'gulumse';o.mm-=1.6*S(.95,1.15,u)*(1-S(1.5,2.9,u))}
   else if(s.tur==='sinsi'){
     // Parmak ucunda sokulur; "ben bir şey yapmadım" diye göğe bakar.
     o.mm+=2.5*S(0,1.2,u)*(1-S(1.5,3,u));o.h=.05*abs(sin(u*6))*(u<1.25?1:0);o.poz=u<1.25?'egil':u<1.75?'sag':u<2.25?'sol':'gulumse'
   }else if(s.tur==='silkin'){o.poz=u<2.1?'silkin':'mutlu';o.mm-=.8*sin(PI*K(u/2.8,0,1))}
 }
 function yeni(r){
   r.pay={sira:0,ad:'',geri:0,kov:0,yan:1,bekle:0,oyun:0,cagir:0,yakQ:-1,dinlen:0,son:0,hediye:null,ilk:-1,goster:false,kam:0,dolum:0,yeme:null,saka:null,sakaBek:0,sakaNo:0,yemeNo:0};
   D.meyve.sayi=kapasite;D.meyve.atilabilir=false
 }
 function adim(r,dt,on){
   const a=r.pay,t=r.t,bolge=DV.kacis45?.pencereler?.find(w=>r.m>=w[0]&&r.m<w[1]);
   const aktif=!!(r.kacis&&bolge&&!r.dur&&!r.intro&&!r.bitti&&!r.final);
   if(aktif&&!a.aktif){
     a.sakaBek=t+.2;
     a.geri=0;a.oyun=0;a.bekle=0;a.dinlen=0;a.ilk=t;a.yan=r.d>.2?-1:1;a.son=0
   }
   a.aktif=aktif;
   se.adim(r,a);
   if(a.hediye&&t-a.hediye.t>=2.08+a.hediye.gecik)a.hediye=null;
   yemeAdim(r,a,dt);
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
   // Durup bekleyen Feza'yı hangi kamerada olursa olsun yakalarlar: kamera öne geçer, burunlar sokulur.
   const durgun=izin&&abs(r.v)<.6&&!r.hop&&!a.hediye&&!a.yeme&&t>a.dinlen&&r.gec>.75&&(!!a.cagir||r.gec<9);
   a.cagir=durgun||a.oyun&&izin?1:0;
   if(izin&&(yakin||a.cagir)){
     if(!a.oyun&&yakin){
       a.bekle=abs(r.v)>1.32?max(0,a.bekle-2.3*dt):min(3,a.bekle+dt);
       if(a.bekle>(a.cagir?.5:1.18)&&DV.kamera.on>.8&&!a.hediye&&!a.yeme&&t>a.dinlen){
         a.oyun=t;a.yan=r.d>.15?-1:1;a.ad=B?adlar[a.sira++%3]:'spino';
         a.dinlen=t+10.2;a.bekle=0
       }
     }
     if(a.oyun&&t-a.oyun>=YAK){a.oyun=0;a.sakaBek=t+4.5}
   }else{a.oyun=0;a.bekle=0}
   sakaAdim(r,a,izin&&yakin,bolge);
   const q=a.oyun?t-a.oyun:-1;
   a.yakin=S(0,1.17,q)*(1-S(2.95,4.3,q));
   a.mutlu=q>1.16&&q<1.95;a.yakQ=q;
   const an=(x,f)=>{if(q>=x&&q-dt<x)f()};
   if(q>=0){
     an(.35,()=>ic('kokla',B?.7:.95,{hiz:B?1.25:.8}));
     an(.7,()=>DV.yuz?.iste?.('tedirgin',.8,.6));
     an(1.95,()=>ic('hapsir',B?.6:.85,{hiz:B?1.3:.85}));
     an(HAP,()=>{agizda(a.ad,ag,0);F.puf(ag,B?26:40,0xe4fbff,B?1.4:2);DV.yuz?.iste?.('sasirma',1,.7);
       if(abs(r.v)<1&&!r.hop)r.hop=t;if(B)for(const n of adlar)if(n!==a.ad)se.de(n,'sevin',.8,.15)});
     an(HAP+.75,()=>{DV.yuz?.iste?.('kahkaha',1,2);DV.moduller.oyuncu.jest('gidik',.9);ic('gidikSes',.7,{ara:1});parla.set(O.x,O.y+1.5,O.z);F.kalp?.(parla,4,.16)});
     an(HAP+1.05,()=>se.de(a.ad,'mir',1));
   }
   if(q>=1.16&&q-dt<1.16){
     DV.moduller.oyuncu.jest('gidik',.96);
     DV.ses.cal('gidikSes',{ara:1.4,kaz:.76,yol:'ic'});
     parla.set(O.x,O.y+1.12,O.z);F.puf(parla,9,0xff8db5,.87)
   }
   a.goster=izin;
   D.meyve.atilabilir=!!(izin&&!a.hediye&&D.meyve.sayi>0&&(!a.yeme||t-a.yeme.t>a.yeme.son-.35));
   a.kam=DV.yaklas(a.kam,a.hediye||a.yeme?1:0,4.8,dt);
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
   a.yeme=null;if(a.saka&&a.saka.adlar.includes(sec))a.saka=null;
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
 function ciz(r,ucur,tutar){
   const a=r.pay,e=a.hediye;
   if(a.yeme){yemeCiz(r,a.yeme,tutar);if(!e||e.kap)return}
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
   const size=S(.01,.16,yas);kon2.copy(kon);
   if(size>0){
     ucur(kon,(.31+(B?.43:.84)*S(.05,.78,u))*size,u,e.yon||1,t);
     if(u>0&&u<.99&&Math.floor(t*19)!==Math.floor((t-D.dt)*19))F.puf(kon,2,iz[Math.floor(t*19)%3],.28)
   }
   if(u===1&&!e.kap){
     e.kap=true;a.geri=2.2;a.kapti=e.ad;yemeBasla(r,a,e.ad);
     F.puf(hedef,19,B?0xffb530:0x65dbfe,1.12);
     DV.ses.cal(B?'kemikKap':'meyveYer',{kaz:B?1.06:.88,yol:'ic',hiz:B?1.08:.82,ara:.2});
     DV.ses.cal('meyveAl4',{kaz:.61,gecik:.25,yol:'ic'})
   }
 }

 function yakPoz(a,ana,k){
   const q=a.yakQ;if(q<0||!(a.yakin>.02))return '';
   if(ana)return q<.3?'bak':q<1.12?'kokla':q<1.95?'yala':q<HAP+.55?'hapsir':q<HAP+1.05?'sasir':'silkin';
   return q<.5+.2*k?'bak':q<1.7?'kokla':q<HAP?'gulumse':q<HAP+.75?'sasir':'gulumse'
 }
 function kovala(r,n,i,mm,dd,sp,angle,poz){
   const a=r.pay,e=a.hediye,atk=e?.ad===n,q=atk?r.t-e.t-e.gecik:-1;
   const z=atk?S(.13,.63,q)*(1-S(1.2,1.97,q)):0;
   const y=n===a.ad?a.yakin:0,ye=a.yeme;let hedef=null,egik=0;
   const jump=atk&&q>.65&&q<1.61?sin((q-.65)/.96*PI):0;
   if(B){
     const bant=.6*(1+sin((r.t-a.ilk)*1.82+i*1.97));
     mm+=bant*.38-.38;
     if(y){
       mm=kar(mm,r.m-1.61,y);
       const side=dd>=0?1:-1;
       dd=kar(dd,K(r.d+side*1.19,-5.35,5.35),y);angle=(dd-r.d)*.62*y-Math.atan(DV.yol.egim(mm))*(1-y);
       if(y>.74)poz=a.mutlu?'gulumse':'bak'
     }
     if(n!==a.ad&&a.yakin&&!ye){
       // Öteki iki kardeş de sokulur: biri öbür yandan, biri arkadan koklar.
       const w=a.yakin*S(.15,.9,a.yakQ),ana=(a.yanA??(a.yanA=1)),k=(i-adlar.indexOf(a.ad)+3)%3;
       mm=kar(mm,r.m-(k===1?1.95:3.15),w);dd=kar(dd,K(r.d+(k===1?-ana*1.36:-ana*.12+.2),-5.35,5.35),w);
       angle=kar(angle,(dd-r.d)*.55,w);poz=yakPoz(a,false,k)||poz
     }
     if(n===a.ad&&a.yakin){a.yanA=dd>=r.d?1:-1;poz=yakPoz(a,true,0)||poz}
     if(e&&atk){dd=kar(dd,[-2.57,-.32,2.28][i],z);mm=kar(mm,r.m-2.85,z);if(q>.43&&q<1.2)poz='tut';else if(q>1.2)poz='mutlu'}
     if(a.geri&&!ye){mm-=1.26*a.geri*(n===a.kapti?.89:.35)*S(0,.8,2.2-a.geri)}
   }else{
     const pres=1.35*sin(.91*(r.t-a.ilk));
     mm+=pres+3.74*y+1.27*z;
     dd=kar(dd,a.yan*2.65,y*.91+z*.84);angle=-Math.atan(DV.yol.egim(mm))-.08*(1-y)+.26*a.yan*y;
     if(y>.02)poz=yakPoz(a,true,0)||poz;
     if(q>.42&&q<1.22)poz='tut';else if(q>=1.22)poz='mutlu';
     if(!ye)mm-=1.44*a.geri*S(0,.8,2.2-a.geri)
   }
   // Yol dışında ayağı ağırlaşan Feza'ya sokulurlar.
   if(r.dis&&!a.oyun&&!ye&&!e)mm+=(B?.75:1.9)*(r.disG||0);
   if(n===a.ad&&a.yakQ>HAP-.05&&a.yakQ<YAK){mm-=(B?1.3:1.6)*S(HAP-.05,HAP+.15,a.yakQ)*(1-S(HAP+.6,YAK,a.yakQ))}
   if(!B&&a.yakQ>1.7)mm-=4.8*S(1.75,2.6,a.yakQ)*(1-S(HAP+.6,YAK,a.yakQ));
   const de={mm,dd,angle,poz,h:0,hedef,egik};
   if(n===a.ad&&a.yakQ>HAP&&a.yakQ<HAP+.45)de.h=(B?.28:.2)*sin(PI*(a.yakQ-HAP)/.45);
   if(e&&!e.kap&&r.t-e.t>e.gecik+.2){de.hedef=kon2;if(!atk&&B)de.poz='bak'}
   if(a.yakin>.15&&!de.hedef&&(a.yakQ<HAP-1.05||n!==a.ad||a.yakQ>HAP+.6))de.hedef=yuzF.set(O.x,O.y+1.05,O.z);
   if(ye)yemePoz(r,a,ye,n,i,de);
   if(a.saka)sakaPoz(r,a.saka,n,i,de);
   ({mm,dd,angle,poz,hedef,egik}=de);const ekH=de.h;
   const gidik=(a.gidik&&n===a.sevilen)?r.t-a.gidik:9;
   const kipir=gidik<1.22?sin(PI*gidik/1.22):0;
   if(kipir>0){poz='gulumse';angle+=.165*kipir*sin(gidik*13.7)}
   return {mm,dd,sp:sp*(1-.36*y),angle,poz,hedef,egik,h:ekH+jump*(B?.78:.32)+kipir*kipir*(B?.28:.16)}
 }
 return {adim,ciz,kovala,at,dokun,yeni,cekis};
}
DV.paylas45={kur}
})();
