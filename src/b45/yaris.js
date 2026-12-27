/* Üç Küçük Haydut ve Kumların Kralı. Tüm zamanlar oyun saatinde ilerler. */
(function(){
'use strict';
const D=DV.durum,O=D.oyuncu,Y=DV.yol,B=DV.bolum===4,T=THREE,mix=DV.kar,S=DV.yum,K=DV.kis,E=DV.yaklas,{PI,sin,cos,min,max,abs}=Math;
const merak=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),hedef=new T.Vector3(),goz=new T.Vector3(),can={},keys={};
let sahneler,kutuk,kanyon,ayaklar,paylas,diyar,fx,oyuncular,kemer,kum,ctx,R,pointer=null,yuva,finalYuva,orman,sal,izler,ikram,damali,sus,dis,yol5,bil,zirh;
DV.kamera={ad:'gezi',on:0};
const kon=(m,d,v)=>Y.dunya(m,d,v);
function aktor(tur,m,d,hiz,yon,poz,h,olcek,hedef){
 const x=can[tur],g=x.grup;g.visible=true;kon(m,d,g.position);g.position.y+=h||0;
 g.rotation.set(0,yon==null?-Math.atan(Y.egim(m)):yon,0);
 g.scale.setScalar(olcek||1);x.adim(R.t,hiz,poz||'normal',hedef||null);return x
}
const yolSoz=B?[[11,'velosi'],[26,'kirmizi'],[34,'atkem'],[53,'pirpir'],[75,'fis'],[133,'hiz'],[154,'yaklas'],[185,'mantar'],[212,'soldan'],[237,'sekti'],[263,'iyilesti'],[287,'neoldu'],[328,'asma'],[372,'sal'],[413,'dal'],[465,'dal2'],[511,'renk'],[532,'kucukler4'],[556,'yap'],[606,'sevindi'],[668,'esnedik'],[690,'bak'],[711,'zirh'],[762,'sirt'],[792,'kut'],[833,'durBir'],[851,'gururlu'],[898,'durIki'],[942,'sag'],[973,'kac'],[982,'kos'],[1017,'arkada'],[1068,'yoruldu'],[1145,'alkis'],[1162,'giz'],[1189,'sekil'],[1240,'usumesin'],[1268,'ac'],[1280,'sakla'],[1294,'yelken4']]:
[[9,'isit5'],[20,'atbal'],[47,'geride'],[66,'neden5'],[93,'takip'],[130,'arkada'],[150,'koku5'],[164,'yama'],[218,'hopla'],[275,'sorf'],[310,'oyna'],[331,'okayar5'],[351,'sonkum'],[387,'doner'],[425,'vaha5'],[511,'ruzg'],[522,'yuzer5'],[537,'kem'],[553,'kemik'],[577,'gec2'],[622,'rib'],[640,'sarki5'],[661,'kopru'],[719,'mag'],[738,'serin5'],[754,'cam'],[776,'bekler5'],[804,'dinledi5'],[830,'kum2'],[876,'izler5'],[903,'yum'],[941,'guvende5'],[966,'yuv'],[1007,'suru'],[1030,'upuzun5'],[1052,'ayak'],[1080,'doydu5'],[1111,'pes'],[1129,'kos'],[1156,'raptorkay5'],[1188,'kac'],[1216,'fin'],[1236,'hizli5'],[1258,'geldik5'],[1276,'oyuk']];
const duraklar=B?[[110,'diken'],[300,'cekis'],[586,'sakla'],[640,'uyku'],[733,'yem'],[733.38,'bin'],[807,'vur'],[870,'vur'],[929,'vur'],[1104,'kule'],[1220,'kapi'],[1274,'kutla'],[1312,'bitir']]:
[[100,'kokla'],[206,'tahta'],[467,'dalis'],[588,'canlar'],[690,'firtina'],[800,'ses'],[846,'ayakizi'],[926,'kaz'],[990,'ozlem'],[1075,'yem'],[1297,'yer']];
const isim={yem:'dost',sakla:'bul',bin:'bin',vur:'tak',kapi:'kap',bitir:'gec',tahta:'tahta',ses:'ses',kaz:'sil',yer:'yer'};
// Kovalamacada yön daima ileri. Yalnız kamera Feza'nın çevresinde yay çizer.
const kesimler=B?[6,34,66,98,145,185,241,271,292,304,611,656,752,770,813,837,876,899,985,1033,1048,1073,1113,1141,1280,1340]:
 [6,40,76,120,149,184,304,346,539,566,705,738,852,879,971,1003,1117,1151,1172,1216];
function onden(m){for(let i=0;i<kesimler.length;i+=2)if(icinde(m,kesimler[i],kesimler[i+1]))return true;return false}
function kadraj(m,dt){
 const h=R.pay?.hediye, yetis=R.pay?.oyun;
 const acik=B?m<176||icinde(m,601,675)||icinde(m,980,1129):m<172||icinde(m,304,353)||icinde(m,1109,1207);
 if(h&&h!==R.cekilen){
    R.cekilen=h;
    if(acik)R.yakalama=R.t+4.35+(h.gecik||0);
 }
 const bak=onden(m)||acik&&(R.yakalama>R.t||!!R.pay?.saka)||!!yetis&&(acik||!!R.pay.cagir)||!!R.pay?.cagir;
 R.onKalan=99;for(let i=0;i<kesimler.length;i+=2)if(icinde(m,kesimler[i],kesimler[i+1]))R.onKalan=acik?40:kesimler[i+1]-m;
 let u=R.donT;
 if(R.intro)u=B?S(1.93,4.94,R.t):1;
 else if(R.ilk||u==null)u=bak?1:0;
 else{
   if(u===0&&bak)R.yayYon=R.d>.28?-1:1;
   if(u===1&&!bak)R.yayYon=R.d<-.28?1:-1;
   u=K(u+(bak?1:-1)*dt/(R.pay?.cagir&&bak?1.7:R.yakalama>R.t&&bak?2.3:3),0,1);
 }
 R.donT=u;
 const c=R.intro?u:mix(u,S(0,1,u),.7);
 R.cadre=c;
 DV.kamera.on=c;DV.kamera.onde=!!bak;DV.kamera.ayna=cos(PI*c);
 R.on=c>.5;
}
const ilkB=B?6.05:5.2;
function ses(ad,anlik){
 if(!ad||!D.basladi)return false;
 if(!anlik&&((R.t-R.sonSoz<1.4&&!['pes','bin','kap','sil','yer'].includes(ad))||(R.soz===ad&&R.t-R.sonSoz<18)))return false;
 R.soz=ad;R.sonSoz=R.t;DV.olay('soz',{ad:'v'+ad});return true
}
function efekt(ad,k=.85){DV.ses.cal(ad,{yol:'ic',ara:.1,kaz:k})}
function sifirla(){birak();sahneler?.birak();if(R?.ogret)DV.olay('ogretAt',{basla:false});DV.olay('sifirla');yuva?.sifirla();orman?.sifirla();fx.isaret(null)}
function basla(id){
 sifirla();let n=Y.an(id),m=n?max(6,n.m0):6;
 fx.g.visible=true;
 R=DV.yaris45={can,bul:[0,0,0],m,d:0,v:0,t:0,yon:Y.yon(m),an:'',ilk:true,intro:m===6&&!(!B&&DV.gecisten===4)?ilkB:0,
    sonraki:duraklar.findIndex(a=>a[0]>=m),alt:m===6?6:max(6,m-8,m===385?382.01:m===975?969.01:m===1250?1249.01:0),uzak:m,sonSoz:-6,soz:'',dur:'',vurus:0,kapi:m>1220?1:0,teslim:0,final:0,surf:0,ray:0,iz:0,tek:new Set(),bek:0,gec:0};
 Object.assign(D,{basladi:true,anT:0,kontrol:true,mod:'kesif',kristal:!B||m>6});
 D.meyve.renkler=Y.RENKTAS.map(e=>e.m<m);D.meyve.yildiz=D.meyve.renk=D.meyve.renkler.filter(Boolean).length;
 paylas.yeni(R); DV.moduller.oyuncu.isinla(m,0); DV.olay('isinla',{m,d:0});sahne(m)
}
function sahne(m){
 const id=Y.anM(m).id;
 if(!R.an||R.an!==id){R.an=D.an=id;D.anT=0;if(m>=(R.sonKayit||0)){R.sonKayit=Y.an(id).m0;DV.olay('an',{id})}}
}
DV.senaryo={basla};
// Bitişte Feza'ya dokununca kameraya doğru koşup kadrajdan çıkar. Kamera yerinde kalır.
DV.on('gecisKos',()=>{if(R?.bitti)R.yolaCik={t:0,x:O.x,z:O.z}});
function cikis(dt){
 const c=R.yolaCik,k=ctx.kamera.position,dx=k.x-c.x,dz=k.z-c.z,u=Math.hypot(dx,dz)||1,yon=Math.atan2(dx,dz);
 c.t+=dt;const v=4.6*S(.05,.4,c.t);c.y=(c.y||0)+v*dt;
 // Merceğin tam üstüne değil, omzunun yanından geçer.
 const yan=1.15*S(.6,u,c.y);
 O.x=c.x+dx/u*c.y+dz/u*yan;O.z=c.z+dz/u*c.y-dx/u*yan;O.y=O.yer=Y.yukseklik(O.x,O.z);
 O.yon+=DV.aciFark(O.yon,yon+.12)*(1-Math.exp(-9*dt));O.hiz=v;O.hal=v>2?'kos':'yuru';
}
DV.on('basla',()=>{if(!D.basladi)basla()});
DV.on('yeniden',()=>basla());
DV.on('baslikaDon',()=>{sifirla();D.basladi=false;D.mod=D.an='baslik';D.kontrol=false;fx.g.visible=false;R=null;DV.olay('an',{id:'baslik'})});
DV.on('hazir',()=>{if((DV.ayar.an||DV.ayar.oto)&&!D.basladi){basla(DV.ayar.an);DV.olay('basla')}});
function birak(){pointer=null;parmaklar.clear();if(R)R.kisa=0;for(const k in keys)keys[k]=false}
function dene(x,y,bas){
 if(!R||D.durdu||!D.basladi)return false;
 if(!B&&R.final)return finalYuva?.dokun?.(R,x,y,bas)??true;
 // Yiyecek uçarken kaybolan düğmeye ikinci kez basmak koşu ya da sıçrama başlatmasın.
 const k=R.atDugme;
 if(bas&&k&&R.t<k.son&&Math.hypot(x-k.x,y-k.y)<k.r)return true;
 if(bas&&paylas.dokun(R,x,y))return true;
 if(bas&&!R.dur&&!R.final&&!R.bitti&&!(R.intro>0)&&!(k&&R.t<k.son&&Math.hypot(x-k.x,y-k.y)<k.r))sus.dokun(x,y);
 if(bas&&!B&&izler?.dokun?.(x,y,R))return true;
 if(bas&&B&&R.salGuc>0&&R.salKon<5.2&&!R.salIt){R.salIt=R.t;efekt('yaprak',.66);a.set(O.x,O.y+.88,O.z);fx.puf(a,18,0xffe76b,.96);return true}
 if(R.dur==='sahne')return sahneler.dokun(x,y,bas);
 if(R.dur==='kaz'){yuva?.dokun(x,y,bas);return true}
 if(!bas&&(!R.dur||!pointer||R.bek<.39))return false;
 if(R.dur==='ses'||R.dur==='kapi')return true;
 if(R.dur&&R.noktalar&&R.bek>.21&&!R.sonra){
   let s=Infinity,k=-1;
   R.noktalar.forEach((p,i)=>{if(!p||R.dur==='sakla'&&R.bul[i])return;
    const q=fx.kare(p),d=Math.hypot(x-q.x,y-q.y);
    if(d<s){s=d;k=i}
   });
   if(k>=0&&s<(bas?max(63,innerHeight*(R.dur==='sakla'?.175:.255)):max(49,innerHeight*.126)))odul(k);
   else if(bas&&R.dur==='vur'&&R.noktalar[0]){fx.isaret(R.noktalar[0],R.t);R.bek=max(1.53,R.bek)}
   return true
 }
 if(R.final||R.bitti||R.intro>0){const p=new T.Vector3(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(ctx.kamera).sub(ctx.kamera.position).normalize().multiplyScalar(7).add(ctx.kamera.position);fx.puf(p,14,0,1.26);efekt('isik');return true}
 return !!R.dur
}
function hop(){if(B&&zirh.zipla(R))return;if(!R.ride&&!R.surf&&!R.hava&&!R.hop&&R.m>6&&!sikistir(R.m)){R.hop=R.t;efekt('zipla',.57)}}
// İlk vadideki gibi, durup duran başparmak direksiyonu kilitlemesin.
// Etkinliğe dokunan parmak ayrı, yürüyüşü sürdüren parmak ayrı olabilir.
const parmaklar=new Map();
let ustPay=44,altPay=64;
function gecir(p){
 p.bek=false;p.t=R.t;
 p.tap=dene(p.x,p.y,true);
 p.salItti=!!(B&&p.tap&&R.salGuc&&R.salIt===R.t);
 if(!pointer||(!p.tap&&!pointer.oynadi&&(pointer.tap||kenar(pointer.x0)&&!kenar(p.x)))){
   pointer=p;
   if(!p.tap){R.kisa=R.t+.58;R.kisaX=p.x}
 }
}
function kenar(x){return x<innerWidth*.075||x>innerWidth*.925}
function devret(){
 pointer=null;
 for(const p of parmaklar.values())if(!p.bek&&(!pointer||pointer.tap&&!p.tap))pointer=p
}
function girdi(c){
 const cetvel=document.createElement('div');
 cetvel.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
 document.body.appendChild(cetvel);
 function olc(){
   const a=getComputedStyle(cetvel);
   ustPay=max(44,(parseFloat(a.paddingTop)||0)+20);altPay=max(64,(parseFloat(a.paddingBottom)||0)+48)
 }
 olc();
 c.addEventListener('pointerdown',e=>{
  if(!D.basladi||D.durdu||!R||e.button>0||e.clientY<ustPay||parmaklar.size>=5)return;
  if(e.pointerType==='touch'&&max(e.width||0,e.height||0)>120)return;
  const p={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,basY:e.clientY,t:R.t,
   son:R.t,oynadi:false,tap:false,bek:e.pointerType==='touch'&&e.clientY>innerHeight-altPay,ikinci:!!pointer,
   hizT:e.timeStamp,hizX:e.clientX,hizY:e.clientY};
  parmaklar.set(p.id,p);if(!p.bek)gecir(p);
  try{c.setPointerCapture(e.pointerId)}catch{}
 });
 c.addEventListener('pointermove',e=>{
   const p=parmaklar.get(e.pointerId);
   if(!p||!R||D.durdu)return;
   if(e.pointerType==='mouse'&&!e.buttons){parmaklar.delete(p.id);if(p===pointer)devret();return}
   if(abs(e.clientX-p.x)+abs(e.clientY-p.y)>3)p.son=R.t;
   p.x=e.clientX;p.y=e.clientY;
   if(p.bek){
     if(p.basY-p.y>12)parmaklar.delete(p.id);
     return
   }
   const dx=abs(p.x-p.x0);
   if(dx+abs(p.y-p.basY)>26)p.oynadi=true;
   if(!p.tap&&!R.dur&&pointer!==p&&(!pointer||dx>50&&R.t-pointer.son>.6))pointer=p;
   if(!p.tap&&!R.dur&&!R.intro&&!R.bitti){
     const dy=p.hizY-p.y;
     if(e.timeStamp-p.hizT>160){p.hizT=e.timeStamp;p.hizX=p.x;p.hizY=p.y}
     else if(dy>innerHeight*.07&&dy>2*abs(p.hizX-p.x)){hop();p.hizT=e.timeStamp;p.hizX=p.x;p.hizY=p.y}
   }
   if((R.dur==='ses'||R.dur==='kapi')&&R.bek>.28&&p===pointer){
     if(Math.hypot(p.x-(p.girisX??p.x0),p.y-(p.girisY??p.basY))>35)DV.oyma45.kaydir(p.x,p.y)
   }else if(R.dur||p===pointer)dene(p.x,p.y,false)
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(k,e=>{
   const p=parmaklar.get(e.pointerId);if(!p)return;
   parmaklar.delete(p.id);if(p===pointer)devret();
   if(k==='pointerup'&&R&&!R.intro&&!R.dur&&!R.bitti&&!D.durdu&&!p.bek&&!p.tap&&!p.oynadi&&R.t-p.t<.29)hop();
   if(k!=='pointerup'&&R&&!pointer)R.kisa=0
 });
 window.addEventListener('blur',birak);window.addEventListener('pagehide',birak);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)birak()});
 window.addEventListener('resize',()=>{olc();birak()});DV.on('durakla',birak);
 window.addEventListener('keydown',e=>{if(e.code==='Space'&&D.basladi&&!D.durdu&&!e.repeat&&R&&!R.dur&&!R.bitti&&!R.intro){if(!paylas.at(R))hop();}if(e.code==='Space'&&D.basladi&&R?.dur&&!e.repeat&&R.noktalar?.length&&!R.sonra&&R.bek>.3&&!D.durdu)odul(R.dur==='sakla'?R.bul.findIndex(v=>!v):0);keys[e.code]=true});
 DV.on('atIstek',b=>{if(paylas.at(R)&&b&&b.r)R.atDugme={x:b.x,y:b.y,r:b.r,son:R.t+.62}});
 window.addEventListener('keyup',e=>keys[e.code]=false)
}
function bitir(){
 if(R.bitti)return;
 R.bitti=true;D.mod='son';D.kontrol=false;birak();fx.isaret(null);DV.olay('yildiz',{sayi:D.meyve.yildiz});DV.olay('bitti');
}
function ekSoz(ad,yedek){return window.SES_SURE?.['v'+ad]?ad:yedek}
function hatirlat(d){
 if(R.sonra||R.final||R.bitti||R.hatirlatma||d==='bitir')return;
 const bos=R.t-R.sonHareket;
 if(bos<(d==='sakla'?10.65:9.1)||R.t-R.sonSoz<4.2||DV.ses?.kalan?.()>.2)return;
 if((d==='ses'||d==='kapi')&&!DV.oyma45.bosta())return;
 const anahtar={sakla:ekSoz('bul2','bul'),bin:ekSoz('bini','bin'),vur:'kuyruk',kapi:ekSoz('kapi2','kap'),tahta:ekSoz('kabuk','tahta'),ses:ekSoz('cal2','ses'),kaz:ekSoz('supur','sil'),yem:ekSoz('yaprakver','dost'),yer:'yer'};
 if(anahtar[d]&&ses(anahtar[d],true)){
   R.hatirlatma=true;
   if(d==='ses')DV.oyma45.tekrarla()
 }
}
function durak(ad){
 if(sahneler.var(ad)){
   R.dur='sahne';R.gec=R.bek=R.kisa=R.v=R.sonra=0;R.noktalar=[];R.alt=R.m;R.hop=R.devir=0;
   if(pointer)pointer.tap=true;
   R.sonHareket=R.t;sahneler.basla(ad,R);return
 }
 R.dur=ad;R.gec=0;R.bek=0;R.kisa=0;R.v=0;R.noktalar=[];R.alt=R.m;R.sonra=0;
 if(pointer){pointer.tap=true;pointer.girisX=pointer.x;pointer.girisY=pointer.y}
 R.sonHareket=R.t;R.hatirlatma=false;
 const komut=ad==='vur'?R.m<810?'kuyruk':R.m<900?'kut2':'sonkut':ad==='tahta'?ekSoz('kabuk','tahta'):ad==='kapi'?ekSoz('birlikte4',ekSoz('kapi2','kap')):isim[ad];
 ses(komut,true);
 if(ad==='ses'||ad==='kapi'){
   DV.oyma45.ac(ad,k=>{
     if(!R||R.dur!==ad)return;
     R.oyma=k;R.sonHareket=R.t;
     let p=kon(R.m+3,0,a);p.y+=1.75;fx.puf(p,12+k*4,0,1.25);
     if(k===1&&ad==='ses')ses(ekSoz('sarkici5','bir'));
     if(k===3){R.sonra=ad==='kapi'?2.35:.83;R.kapi=1;ses(ad==='kapi'?'don':'parla')}
   },fx)
 }
}
function odul(k){
 const ad=R.dur;if(k<0||R.sonra||!R.noktalar?.[k]||R.bitti)return;
 R.sonHareket=R.t;const p=R.noktalar[k];fx.puf(p,24,0,1.25);efekt('tasAl'+(2+k));
 if(ad==='sakla'){
   if(R.bul[k])return;
   R.bul[k]=R.t;efekt('gidikSes',.65);
   if(!R.bul.every(Boolean))return;
   ses('aha')
 }
 if(ad==='yem'){ikram.ikram(R);R.sonra=3.9;return}
 if(ad==='yer'){R.final=.001;R.sonra=21.5;R.noktalar=[];return}
 if(ad==='vur'){R.vurus=1;DV.ses.cal('odun',{yol:'ic',gecik:.43,kaz:.87});DV.ses.cal('devuzak',{yol:'dis',gecik:.48,kaz:.64})}
 if(ad==='tahta'||ad==='bin'){R.bin=R.t;efekt('zipla')}
 R.sonra=ad==='bin'||ad==='tahta'?.29:ad==='vur'?R.m>900?4.5:.94:1.28;
}
function bekle(dt){
 R.bek+=dt;const m=R.m,t=R.t,d=R.dur;
 if(d==='sahne'){
   if(sahneler.adim(dt)){
     sahneler.bitir();R.dur='';R.sonHareket=R.t;R.bek=0;R.gec=0;R.uzak=max(R.uzak,R.m);R.alt=R.m;R.zaman=R.t;R.ilk=true;R.sahneSon=R.t;
     if(pointer){pointer.tap=false;pointer.basY=pointer.y}
   }
   return
 }
 const hedefN=(m,d,h)=>{let p=kon(m,d);p.y+=h;return p};
 if(d==='sakla'&&R.bek>=5&&R.bek-dt<5&&!R.bul.every(Boolean)&&R.t-R.sonHareket>3)ses('iki');
 hatirlat(d);
 if(d==='bitir'){if(R.bek>(B?5.7:4.18))bitir();return}
 if(R.final){
   const v=R.final;
   if(v>=13.86&&!R.kavustu&&finalYuva?.kavusma){R.kavus=(R.kavus||0)+dt;if(R.kavus>=finalYuva.KAV){R.kavustu=true;R.ilk=true}else return}
   R.final+=dt;
   if(v<9.85&&R.final>=9.85&&ekSoz('sev'))ses('sev',true);
   for(const [a,soz] of [[1.86,'isik'],[6.5,'bebek'],[14,'selam'],[17.15,'kutla']])if(v<a&&R.final>=a){ses(soz,true);if(soz==='kutla')efekt('fanfar',.5)}
   if(v>21.4)bitir();return
 }
 // Bölüm 4: çocuk hiç dokunmazsa ya da bir türlü bulamazsa Feza kendisi yapar, oyun takılı kalmaz.
 const yardim=(t-max(R.sonHareket||0,t-R.bek)>15||R.bek>32);
 if(d==='kapi'||d==='ses'){const e=DV.ayar.oto;if(yardim)DV.ayar.oto=true;DV.oyma45.adim(dt);DV.ayar.oto=e}
 else if(d==='kaz'){if(R.kazildi&&!R.sonra){R.sonra=.6;ses('ysak')}}
 else{
  if(d==='yem'&&R.yaprakKon)R.noktalar=[R.yaprakKon];
  if(d==='sakla')R.noktalar=orman.hedefler?orman.hedefler():[-3.55,0,3.55].map(x=>hedefN(m+5.25,x,1.3));
  if(d==='bin')R.noktalar=[hedefN(739,0,1.8)];
  if(d==='vur')R.noktalar=[orman.vurHedef?.()||hedefN(m+3.38,0,1.03)];
  if(d==='tahta')R.noktalar=[hedefN(m+3.3,0,.42)];
  if(d==='yer')R.noktalar=[hedefN(1302,1.4,1.04)];
  const i=d==='sakla'?R.bul.findIndex(v=>!v):0;
  if(!R.sonra&&i!==-1&&R.noktalar[i]){
    if((d!=='sakla'||!orman.hedefler)&&R.bek>1.5)fx.isaret(R.noktalar[i],t);
    if(DV.ayar.oto&&R.bek>1.91+.91*i)odul(i);
    else if(yardim&&t-(R.yardimT||0)>1.6){R.yardimT=t;const s=R.sonHareket;odul(i);R.sonHareket=s}
  }
 }
 if(R.sonra>0){
   fx.isaret(null);R.sonra-=dt;
   if(R.sonra<=0){if(d==='yem'&&B){R.sonraki++;durak('bin');return}bil.birak(R);R.dur='';R.bek=0;R.noktalar=[];R.gec=0;R.alt=m+.01;R.zaman=R.t;if(pointer){pointer.tap=false;pointer.basY=pointer.y}}
 }
}
function ara(dt){
 let t=R.t,m=R.m;
 if(R.bitti)return;
 if(R.intro>0){
   const aVec=b,a=ilkB-R.intro;
   if(a<.3&&R.sonSoz<0)ses(B?ekSoz('vol4','vol'):'gec');
   if(B&&a>1.64)once("konfeti",()=>{kon(11,0,aVec);aVec.y+=3.51;fx.puf(aVec,64,0,2.1)});
   if(a>=(B?3.88:2.7)&&R.sonSoz<1)ses(B?'sicak4':'dev');
   R.intro=max(0,R.intro-dt);if(!R.intro){if(pointer)pointer.tap=false;}
   return;
 }
 if(!B&&DV.gecisten===4&&R.t>.35&&!R.tek.has('dev'))once('dev',()=>ses('dev',true));
 if(R.dur){bekle(dt);return}
 // Sürpriz repliği, bir sonraki görev sözünün üstüne binmemeli.
 const bos=t-R.sonSoz>Math.max(2.55,(window.SES_SURE?.['v'+R.soz]||1.6)+.56);
 if(!B&&O.hal==='suzul'&&R.hava>.26&&bos){
   const n=m<425?401:m<465?446:493;
   if(!R.tek.has('anlat'+n)){R.tek.add('anlat'+n);
     if(!R.tek.has('havalandim'))once('havalandim',()=>ses('bulut'));
     else once('tasiyor',()=>ses('ruz'));
   }
 }
 if(!B&&m>418&&m<435&&!R.uc401&&bos&&ekSoz('gir'))once('gir',()=>ses('gir'));
 if(B&&R.salGuc>.04&&R.salNo===0&&bos&&ekSoz('iti'))once('iti',()=>ses('iti'));
 if(!B&&R.sorfUc>.25&&m<257&&bos)once('ucusSoz',()=>ses('sicra'));
 if(bos&&R.pay.hediye?.kap&&m<(B?199:194))once('yakaladi',()=>ses(B?'kapti':'baliksev'));
 if(bos&&R.pay.goster&&R.pay.bekle>.56&&!R.pay.hediye&&R.gec<3&&!R.tek.has('burun')&&ses('miy')){
    R.tek.add('burun');R.pay.oksaT=R.t+5.4
 }
 if(B&&R.taklaSes&&t-R.taklaSes<.58)once(m>1000?'takla2':'takla1',()=>ses(m>1000?'sak':'boncuk'));
 if(R.ogret&&(!D.meyve.atilabilir||t>=R.ogret||R.ikramlar)){
   R.ogret=0;DV.olay('ogretAt',{basla:false})
 }
 for(const [dist,key] of yolSoz){
   if(m<dist||m>=dist+6||R.tek.has(key))continue;
   const ipucu=key==='atkem'||key==='atbal';
   if(ipucu&&(R.ikramlar||!D.meyve.atilabilir))continue;
   if(ses(key)){
     R.tek.add(key);
     if(ipucu){R.ogret=t+2.2;DV.olay('ogretAt',{basla:true})}
   }
 }
 if(abs(R.v)<.22){R.gec+=dt;if(R.gec>3){
  let p=kon(m+(R.on?0:4),R.on?R.d+(R.d>1.5?-1:1)*1.04:R.d*.6,a);p.y+=.115;fx.isaret(p,t);
  const kalan=(duraklar[R.sonraki]?.[0]??1e4)-m;
  if(kalan>8){
    if(R.gec>=6.5&&R.gec-dt<6.5)ses(m<26?ekSoz('sur','yol'):'yol');
    if(R.gec>=21&&R.gec-dt<21)ses('sur');
  }
 }}else R.gec=0
}
/* Bölüm 4'te arada bir şey yokken Feza hızlanır; durağa, mantara, sarmaşığa yaklaşırken yavaşlar. */
const oyunYeri=B?[[8,8],...duraklar.map(([d])=>[d,d]),[197,202],[233,238],[282,287],[318,324],[340,515]]:[[8,8],...duraklar.map(([d])=>[d,d]),[399,416],[444,461],[491,508]];
function bosYol(m){let v=1;for(const [x,y] of oyunYeri)v=min(v,m<x?S(3,11,x-m):m<=y?0:S(0,5,m-y));return v}
function race(m){return B?m>971&&m<1148:m>1115&&m<1242}
function icinde(x,l,h){return x>=l&&x<h}
function tasima(m){return B?S(734,738,m)*(1-S(965,969,m)):0}
function sikistir(m){return R.dur||R.intro>0||R.bitti||tasima(m)>.01||duraklar.some(([d])=>icinde(m,d-9,d+.01))}
function kos(dt){
 if(parmaklar.size)for(const p of parmaklar.values())if(p.bek&&R.t-p.t>.3)gecir(p);
 const k=keys,oto=DV.ayar.oto;
 if(B&&!R.salGuc&&pointer?.salItti){pointer.tap=pointer.salItti=false;pointer.basY=pointer.y}
 if(!B&&icinde(R.m,515,700)&&pointer?.tap&&R.t-pointer.t>.29)pointer.tap=false;
 let m=R.m,d=R.d;const cikis=R.hava>0||R.ride>0||R.surf>0;
 const el=pointer&&!pointer.tap;
 const kisa=R.t<R.kisa&&!pointer;let ileri=oto||k.ArrowUp||k.KeyW||el||kisa;
 // İlk üç bölümdeki gibi: hiç dokunmayan çocukta Feza bir süre sonra kendiliğinden yürür; dokununca yönetim çocukta.
 R.bos=ileri||pointer||k.ArrowDown||k.KeyS||R.dur||R.intro>0||R.bitti||R.final?0:(R.bos||0)+dt;
 if(R.pay.oyun||R.pay.cagir)R.bos=min(R.bos,4.1);
 const kendi=R.bos>(R.uzak<16?7:4.5);if(kendi)ileri=true;
 let yan=oto?sin(R.t*.83)*1.24:(el||kisa)?K((((el?pointer.x:R.kisaX)/innerWidth)-.5)*11,-4.18,4.18):k.ArrowLeft||k.KeyA?-4:k.ArrowRight||k.KeyD?4:d;
 if(oto){
  let e=Y.RENKTAS.find(e=>abs(m-e.m)<7);
  if(e)yan=e.d;
  if(!B&&m>=212&&m<302)yan=m<242?-1.15:m<255?0:m<278?2.1:-1.9;
  if(!B&&!e&&icinde(m,389,510))yan=m<415?2:m<468?-1.7:1.9
 }
 R.surf=B?0:S(207,209.6,m)*(1-S(377,382,m))+S(1120,1125,m)*(1-S(1244,1249,m));
 const bin=tasima(m),auto=!!(bin>0||R.surf>0||R.bin&&R.t-R.bin<2.5||R.hava);
 // Çocuk elini kaldırmadan kayarken referans da parmağı izlesin. İnişte sürpriz geri adım yok.
 let geri=!!(k.ArrowDown||k.KeyS);
 if(el){
   if(R.kacis||R.on||auto||R.yeniDenetim||R.dur||R.intro||R.uzak<16){
     pointer.basY=pointer.y;pointer.geri=false;pointer.durT=0
   }else{
     const fark=(pointer.y-pointer.basY)/innerHeight;
     pointer.geri=pointer.y>innerHeight*.806&&fark>(pointer.geri ? .18 : .20);
     if(pointer.geri){
       if(!pointer.durT||abs(m-pointer.durM)>.5){pointer.durT=R.t;pointer.durM=m}
       else if(R.t-pointer.durT>4){pointer.basY=pointer.y;pointer.geri=false;pointer.durT=0}
     }else pointer.durT=0;
     if(pointer.geri)geri=true
   }
 }
 R.yeniDenetim=R.kacis||R.on||auto;
 geri=R.uzak>=16&&geri&&!R.kacis&&!R.on;
 let v=geri&&!auto?-2.75:ileri||auto?(bin>0?4.32+1.1*bin*bosYol(m):R.surf?5.85:kendi?3.6:4.02+(B?1.75:2.4)*bosYol(m)):0;
 if(!oto&&(el||kisa||k.ArrowLeft||k.KeyA||k.ArrowRight||k.KeyD))yan*=DV.kamera.ayna??1;
 if(sikistir(m)||R.dur||B&&m>338&&m<520&&Math.abs((m-329)%50-25)<14.3)yan=0;
 if(B){
   if(m<16)yan*=S(6,13,m);
   if(m>1256)yan*=1-S(1256,1268,m);
   if(icinde(m,582,601))yan=0;
 }else if(m<53||m>1246)yan*=m<53?S(33,53,m):1-S(1246,1268,m);
 if(!B&&R.kazildi&&icinde(m,926,940))yan=4.17;
 if(race(m))yan=K(yan,-2.35,2.35);
 // İki yandaki alkışçıların arası Feza geçip kamerada da geride kalana kadar boş.
 if(B&&icinde(m,1148,1164)){
   const serbest=mix(2.35,4.18,S(1158,1164,m));
   yan=K(yan,-serbest,serbest)
 }
 if(!B&&icinde(m,1003,1118))yan=K(yan,-2.96,2.96);
 // Kamera karşıya geçerken parmağın sağ/sol hedefini yola yumuşak bağla.
 if(!oto&&(el||kisa||k.ArrowLeft||k.KeyA||k.ArrowRight||k.KeyD)){
   if(R.cadre>0&&R.cadre<1)yan*=.94+.06*abs(DV.kamera.ayna);
   if(!B&&icinde(m,194,206))yan=0
 }
 if(race(m)&&R.hizlan&&v>0)v+=2.48*(1-S(.93,1.85,R.t-R.hizlan));
 if(B&&R.salGuc>0){const q=abs(R.salKon);v=4.12+3.91*(1-S(0,6.75,q))+(R.salIt?1.52:0)*(1-S(4.8,8.6,q));if(R.salNo===3)v*=1-.5*S(-3,-.8,R.salKon)*(1-S(.4,2.2,R.salKon))}
 R.disG=E(R.disG||0,R.dis||0,4,dt);if(v>0&&R.dis)v*=1-.27*R.dis;
 if(R.dur||R.intro>0||R.bitti)v=0;
 R.v=E(R.v,v,8,dt);R.m=K(m+R.v*dt,max(R.alt,R.uzak-34,R.uzak>=16?16:6),B?1312:1297);
 if(R.m===m&&v<0)R.v=0;
 R.d+=K((yan-d)*5,-5.2,5.2)*dt;
 const n=duraklar[R.sonraki];
 if(n&&R.m>=n[0]&&!R.dur){R.m=n[0];R.sonraki++;durak(n[1])}
 const vm=(R.m-m)/dt;m=R.m;R.uzak=max(m,R.uzak);
 const vx=(R.d-d)/dt+vm*Y.egim(m),vel=Math.hypot(vx,vm);
 const face=B&&m>1279?Y.yon(m):R.final>14.28?-.24:R.final>8?-PI+mix(.11,.37,S(9,12,R.final)):R.bitti?0:vel>.07?Math.atan2(vx,-vm):R.dur||R.intro||R.t<2?Y.yon(m):R.yon;
 const don=K(DV.aciFark(R.yon,face)*(1-Math.exp(-11*dt)),-10.92*dt,10.92*dt);
 R.yon+=don;
 kon(m,R.d,a);
 Object.assign(O,{m,d:R.d,yon:R.yon,hiz:vel,x:a.x,y:a.y,z:a.z,yer:a.y,hal:vel>2?'kos':vel>.2?'yuru':'dur'});
 const ride=tasima(m);R.ride=ride;R.hava=0;
 D.mod=R.bitti?'son':R.dur||R.intro?'sahne':ride?'binek':R.surf?'kayma':B?m<535||icinde(m,975,1140)?'kovalamaca':'kesif':m<200||icinde(m,1000,1240)?'kovalamaca':'kesif';
 if(B){
  if(ride>0){
   O.yon=Y.yon(m);
   O.y+=.162*S(965,965.52,m)*(1-S(965.81,966.45,m));
   if(ride>.96)O.hal='bin';else {O.hal='zipla';O.y+=.72*sin(PI*S(0,.96,ride));O.sure=.815}
  }
  for(const x of [197,233,282,318]){
    const u=(m-x+1)/5.3;
    if(u>0&&u<1){R.hava=sin(PI*u);O.y+=R.hava*2.12;O.hal='zipla';O.sure=1.31;once('m'+x,()=>{efekt('mantar');fx.puf(a,16,0,1.55)})}
  }
  R.salGuc=0;
  for(const x of [354,404,454,504]){
    const q=m-x;
    if(abs(q)<8.6){
      const w=S(-8.6,-5.4,q)*(1-S(5.4,8.6,q)),h=Y.taban(x)-O.yer+(x===504?DV.sarmasik45.esne(q):0);
      // Feza önce atlayıp tutunur. Hız aşağı inerken artar, tutamağı bıraktığı uçta azalır.
      const qq=K(q,-5.4,5.4);
      const boy=7.86-Math.sqrt(47.61-qq*qq);
      R.salGuc=w;R.salKon=q;R.salNo=(x-354)/50;
      R.hava=w;O.y+=w*(boy+h)+(R.salIt?S(2.2,5.71,q)*(1-S(5.71,8.6,q))*.57*S(0,.47,R.t-R.salIt):0);
      O.hal='asili';O.yon=Y.yon(m);O.hiz=0;
      if(q>-6.5)once('ip'+x,()=>{efekt('yaprak');fx.puf(a,16,0x96ed56,1.2)});
      if(q>-.25)once('cicek'+x,()=>{a.y-=1.6;a.x+=R.salNo%2?-1.3:1.3;fx.puf(a,9,0xffdb56,.57);efekt('meyveAl'+(R.salNo+1),.47)});
      if(x===454&&q>-3.4)once('boncukAsildi',()=>{ses('asildi',true);DV.yuz?.iste?.('kahkaha',1,2.2)});
      if(x===504&&q>-2.6)once('dalEsne',()=>{ses('esnedi',true);efekt('gicir',.6);DV.yuz?.iste?.('sasirma',1,1.2)});
      if(x===504&&q>1.6)once('dalFir',()=>{efekt('yukselRuzgar',.8);DV.yuz?.iste?.('kahkaha',1,2);a.y+=1;fx.puf(a,22,0x9fe34f,1.5,.8)});
      if(q>6.4)once('dalUcu'+x,()=>{a.y+=.3;fx.puf(a,16,0xff98a3,.65)});
    }
  }
  if(!R.salGuc)R.salIt=0;
 }else{
  if(R.surf){O.hal='kay';O.y+=.18*R.surf;R.kayDon=E(R.kayDon||0,K((R.d-d)/dt,-3.6,3.6),6.2,dt);O.yon=Y.yon(m)+.144*R.kayDon;kum.sicra?.(R,O,dt)}else R.sorfY=R.kayDon=0
  for(const [x,dd] of [[401,2],[446,-1.7],[493,1.9]]){
    // Yandan son anda girilirse uçuş yine yerden başlasın. Kaybolmuş hortuma çarpma.
    if(m>x-2&&m<x+3.6&&R.v>.1&&abs(O.d-dd)<2.7&&!R['uc'+x]){
      R['uc'+x]=true;R.ucusId=x;R.ucusYan=x===446?-1:1;R.ucusBas=m-Math.min(.07,dt*R.v);
      efekt('yukselRuzgar');fx.puf(a,18,0xffb254,1.52)
    }
    if(R.ucusId!==x)continue;
    const u=R.ucusPay=K((m-R.ucusBas)/14,0,1);
    if(u>0&&u<1){
      R.hava=sin(PI*u);O.y+=5*R.hava;O.yon+=2*PI*S(.1,.9,u);O.hal='suzul';O.hiz=0
    }
  }
 }
 if(cikis&&!R.ride&&!R.hava&&!R.surf&&R.v>0)R.alt=max(R.alt,m);
 if(R.hop){
   const u=K((R.t-R.hop)/.66,0,1), ek=.89*sin(u*PI);
   if(R.hava||R.ride||R.surf||R.dur){
     // Parmakla sıçranırken mantara, dala veya rüzgâra girilirse yüksekliği bir karede kesme.
     R.devir=R.t; R.devirY=ek; R.devirAn=u;R.hop=0;
   }else if(u>=1)R.hop=0;else{O.y+=ek;O.hal='zipla';O.sure=.66}
 }
 if(R.devir){
    const süre=K(.66*(1-R.devirAn),.09,.34), f=(R.t-R.devir)/süre;
    if(f>=1)R.devir=0;else O.y+=R.devirY*(1-S(0,1,f))
 }
 if(R.dur==='vur'){O.hal='bin';O.yon+=sin(PI*R.vurus)*2.18}
 // Bir taşıttan ayağa kalkınca önceki gövde yönüne en yakın açıdan devam et.
 if(!B){
   if(R.surf){
     const bag=S(.03,.6,R.surf);O.yon=R.yon+DV.aciFark(R.yon,O.yon)*bag;
     if(!R.inisAn||R.t-R.inisAn>.32)R.kalkAn=R.t;
     if(m>1100){const v=R.t-R.kalkAn;O.y+=.134*S(0,.051,v)*(1-S(.102,.242,v))}
     R.inisAn=R.t;
   }else if(R.inisAn&&R.t-R.inisAn<.31){
     const u=R.t-R.inisAn;O.y+=.145*S(0,.048,u)*(1-S(.156,.274,u));
   }
 }
 if(R.sonCizimYon!==undefined){
   O.yon=R.sonCizimYon+K(DV.aciFark(R.sonCizimYon,O.yon),-9.72*dt,9.72*dt);
 }
 R.sonCizimYon=O.yon;
 return m
}
// Üçüncü bölümün gecesi, kristal düşerken sabaha döner. Dağ açılışta dibindeymiş gibi büyüktür, kamera ondan dönünce yerine oturur.
function safak(){
 const G=DV.goruntu,Dg=DV.yanardag?.grup;
 if(R.intro>0&&R.t<5.4)G.ruhM=mix(.86,Y.gun(6),S(.35,4.3,R.t));
 else if(R.safakBit!==1){R.safakBit=1;G.ruhM=null}
}
function once(ad,f){if(!R.tek.has(ad)){R.tek.add(ad);f()}}
function cekim(dt,m){
 const on=R.on, t=R.t,cam=ctx.kamera, h=R.hava;
 if(R.dur==='sahne'){
   const kes=sahneler.kamera(goz,hedef,cam,dt);
   R.ilk=false;R.sonPoz='yakin';D.kamera.kesim=kes;
   cam.position.copy(goz);cam.updateProjectionMatrix();cam.lookAt(hedef);cam.updateMatrixWorld();
   DV.kamera.ad='yakin';DV.goruntu.odak(O.x,O.y,O.z);return
 }
 if(kavusma()){
   const kes=finalYuva.kavusKamera(R,goz,hedef,cam,dt);
   R.ilk=false;R.sonPoz='yakin';D.kamera.kesim=kes;
   cam.position.copy(goz);cam.updateProjectionMatrix();cam.lookAt(hedef);cam.updateMatrixWorld();
   DV.kamera.ad='yakin';DV.goruntu.odak(O.x,O.y,O.z);return
 }
 let uzak=on?5.9:-5.46,yuk=on?2.07:2.68,ileri=on?-3.0:5.7,odak=on?(B?1.26:1.84):.92;
 let x0=R.d*.64,x1=R.d*.74,gen=on?(B?50:56):48,poz=on?'onde':'izle';
 if(on&&!B){odak=1.95+max(0,Y.taban(m-12)-Y.taban(m))*.09;yuk=2.32;uzak=6.54}
 if(on&&!B&&m<196){uzak-=.67;gen-=3.2;odak-=.24;yuk-=.19}
 if(on&&!B&&m>=1012&&m<1070){gen+=4.6;odak+=.67;uzak+=.41;yuk+=.72}
 if(on&&!B&&R.surf){gen+=4.5;uzak+=.94;odak-=.08}
 if(on&&R.pay){gen+=3.8*R.pay.kam;yuk+=.19*R.pay.kam;odak+=.36*R.pay.kam}
 if(R.hava&&O.hal==='suzul'){
   // Dönüşün tepesinde çocuğun yüzünü, inişe doğru yolu ve bir sonraki hortumu gör.
   const an=S(.16,.46,R.ucusPay)*(1-S(.56,.87,R.ucusPay));
   uzak+=1.15*an;yuk+=4.21*h-.66*an;odak+=4.03*h+.92*an;gen-=3.76*an;
   x0+=R.ucusYan*.32*an
 }
 if(B&&m>335&&m<523){
   const q=(m-329)%50-25, n=Math.round((m-q-354)/50);
   const k=S(-14,-6.7,q)*(1-S(6.7,13,q)), z=S(-8.5,-4.12,q)*(1-S(4.27,8.5,q));
   const yan=n%2?-1:1;
   yuk+=k*(.72+.27*z)+.63*(O.y-O.yer);
   odak+=k*.67+.79*(O.y-O.yer);x0+=k*(n===2?4.3:3.25)*yan;
   uzak+=k*(1.26+.59*z);gen+=k*1.2;ileri-=k*4.5;
 }
 if(B&&m>734&&m<979){
    const takip=S(734,739,m)*(1-S(973,979,m)),inme=S(959,966,m)*(1-S(972,979,m));
    if(on){uzak+=2.3*takip+2.6;yuk-=1.2*takip;odak-=.1;x0+=2*takip-.9;gen+=1}
    yuk+=2.8*takip+inme*1.2;odak+=1.52*R.ride;uzak-=2.3*takip;x0-=2*takip+3.55*inme;ileri-=2*inme;gen+=4*inme
 }
 if(race(m)&&R.hizlan)gen+=4.8*(1-S(.9,1.89,t-R.hizlan));
 if(R.surf&&!on){yuk+=.42;uzak-=.97;odak+=.14}
 if(!B&&R.sorfY){yuk+=R.sorfY*.68;odak+=R.sorfY*.59;uzak-=.22*R.sorfY}
 // Mavi rampada kontrollü yana açıl. Parmakla son anda yön verilirse kamerayı savurma.
 if(!B&&m>256&&m<283){
   const pan=S(257,268.25,m)*(1-S(271.4,282,m));
   R.omuz=E(R.omuz||0,S(-1.24,1.23,R.d),2.04,dt);
   const k=pan*R.omuz;
   x0-=3.51*k;x1+=3.04*k;
   yuk+=k*(.7+.36*R.sorfY);odak+=k*.36;uzak+=k*.44
 }
 // Boncuk da asılıyken ikisi birden görünsün.
 if(B&&m>445&&m<464){const g=S(445.5,449.5,m)*(1-S(457.5,463.5,m));uzak+=2.6*g;odak-=1.15*g;yuk-=.5*g}
 if(!B&&R.intro){
   const yak=S(.42,4.86,t);
   uzak=6.33-.41*yak;yuk=2.22-.12*yak;x0=-.56+.45*yak;x1=.12;odak=2.21-.47*yak;ileri=-3.7;poz='cikis';gen=56-2.66*yak
 }
 if(B&&R.intro){
   const y=S(0,2.91,t);
   uzak=R.on?5.9:-4.86;x0=0;x1=0;ileri=R.on?-3:4.29;
   odak=mix(3.56,1.26,y);gen=mix(57,50,y);yuk=mix(2.43,2.07,y);poz='dag';
 }
 if(!B&&m>1253){
   let k=S(1253,1290,m);uzak=mix(uzak,-7.3,k);yuk=mix(yuk,3.18,k);odak=mix(odak,1.69,k);gen+=4*k;
   if(R.final){
     // Yuva, ilk adımlar ve fotoğraf. Tek bir yayda Feza'nın omzundan yavrunun göz hizasına in.
     const f=R.final, gir=S(.32,3.54,f), yak=S(8.18,12.63,f), kik=S(13.04,15.87,f);
     const yay=(dis,kabuk,burun,son)=>mix(mix(mix(dis,kabuk,gir),burun,yak),son,kik);
     uzak=yay(-7.3,.81,-1.12,-7.2); x0=yay(0,-1.84,-3.65,-2.19); x1=yay(0,-.03,-.18,0);
     ileri=yay(5.7,5.08,.49,4.23);yuk=yay(3.18,2.44,1.18,2.65);
     odak=yay(1.69,1.39+.44*sin(PI*S(5.64,7.82,f)),.72,1.93);gen=yay(52,45,39,51);
     poz='yuvaSahne';
   }
 }
 switch(R.dur){
 case 'sakla':uzak=-4.6;yuk=3.42;ileri=5.43;odak=1.08;x0=-1.45;x1=.14;gen=51;break;
 case 'kaz':uzak=-1;yuk=3.4;ileri=5;odak=.58;gen=49;break;
 case 'vur':if(R.yavruYakin){{const u=S(0,3,R.yavruT=(R.yavruT||0)+dt);uzak=6.5-.35*u;x0=1.45;yuk=1.12;ileri=2.2;x1=.05;odak=mix(.98,.86,u);gen=mix(50,42,u)}poz='yavru';break}yuk=4.24;odak=1.38;x0=5.18;x1=-.8;uzak=-4.33;ileri=2.2;gen=58;break;
 case 'bin':uzak=-4.28;x0=-2.52;odak=1.43;break;
 case 'yem':uzak=B?-3.85:-5.76;x0=B?2.95:4.48;x1=B?-.22:-1.64;ileri=B?3.4:6.95;odak=B?1.28:3.07;yuk=B?2.32:3.25;gen=B?46.5:55;break;
 case 'ses':case 'kapi':uzak=B?-4.47:-5.12;x0=B?4.24:2.72;x1=B?2.15:1.2;yuk=2.47;odak=1.23;gen=56;if(B&&R.kapi){let f=S(0,1.6,2.35-R.sonra);uzak-=1.3*f;x0-=3.74*f;x1-=2.15*f;odak+=.57*f;yuk+=.35*f;gen-=4*f}break;
 case 'bitir':{
    const g=S(.67,2.11,R.bek)*(1-S(3.29,4.17,R.bek));
    uzak=6.31-.66*g;yuk=2.38-.49*g;odak=1.48+.17*g;gen=52-2.78*g;ileri=-3.82;
    x0=-.41*g;x1=-.29*g;
    break;
 }
 }
 if(['kaz','sakla','kapi','ses'].includes(R.dur))poz=R.dur;
 kon(m+uzak,x0,a);kon(m+ileri,x1,b);
 a.y=max(a.y+.96,O.yer+yuk);
 b.y=(R.dur==='kaz'||R.dur==='sakla'?b.y:O.yer)+odak;
 // Kamera yol kenarından bir yay çizerek öne geçer. Feza ve sürü ileri koşmaya devam eder.
 const oran=R.cadre??0;
 if(oran>0&&oran<1&&!R.dur&&!R.final){
   const vir=sin(PI*oran), tar=cos(PI*oran);
   const ileriYon=Math.atan2(Y.egri(m+5)-Y.egri(m-5),10), eg=sin(ileriYon), uz=cos(ileriYon), yan=R.yayYon||1;
   const k=R.intro?1:S(0,.28,oran)*(1-S(.72,1,oran));
   const uzaklik=1.6*(R.ride||0)*vir+mix(R.intro?4.86:R.surf?6.43:5.46,B?5.9:R.surf?7.48:6.23,oran);
   const arka=tar*uzaklik, yanAc=yan*5.11*vir, hh=R.intro?odak:mix(.92,B?1.26:1.85,oran);
   a.x=mix(a.x,O.x-eg*arka+uz*yanAc,k);
   a.z=mix(a.z,O.z+uz*arka+eg*yanAc,k);
   a.y=mix(a.y,O.yer+mix(R.surf?3.08:2.68,B?2.07:2.32,oran)+1.5*(R.ride||0)*vir+.92*vir+(R.hava||0)*.71,k);
   b.x=mix(b.x,O.x+eg*tar*3.01-uz*yanAc*.072,k);
   b.z=mix(b.z,O.z-uz*tar*3.01-eg*yanAc*.072,k);
   b.y=mix(b.y,O.yer+hh+.29*vir+(R.hava||0)*.76,k);
   gen=mix(gen,(B?51.8:54)+4.52*vir,k);
 }
 let kes=R.ilk||R.sonPoz==="kaz"&&poz!=="kaz"||R.sonPoz!==poz&&['kaz','sakla','ses','kapi','yavru'].includes(poz)||R.sonPoz==='yavru'&&poz!=='yavru';
 if(kes){goz.copy(a);hedef.copy(b);cam.fov=gen}
 else{
   // Etkinlik başlarken ve biterken kamera savrulmaz, usulca hızlanır.
   const kd=(R.dur||'')+(R.ride>0?'r':'');if(kd!==R.kamDur){R.kamDur=kd;R.kamT=R.t}
   const q=mix(.17,1,S(0,1.5,R.t-R.kamT));
   goz.lerp(a,1-Math.exp(-7*q*dt));hedef.lerp(b,1-Math.exp(-8*q*dt));cam.fov=E(cam.fov,gen,5*q,dt)
 }
 R.ilk=false;R.cameraOn=on;R.sonPoz=poz;D.kamera.kesim=kes;
 cam.position.copy(goz);cam.updateProjectionMatrix();
 cam.lookAt(hedef);cam.updateMatrixWorld();
 // Sörfte kamera yokuş aşağı öne bakarken ayak ucuna da tabletin alt boşluğu kalsın.
 if((B||!R.intro)&&!R.final&&!['kaz','sakla','kapi','ses','yavru'].includes(poz)){
   a.set(O.x,O.y-.07,O.z).project(cam);
   if(a.y<-.755&&a.z<1){
     const y=Math.tan(cam.fov*PI/360);
     cam.rotateX(Math.atan(a.y*y)-Math.atan(-.755*y));cam.updateMatrixWorld()
   }
 }
 DV.kamera.ad=poz;DV.goruntu.odak(O.x,O.y,O.z);
}
function adim(dt){
 R.t+=dt;D.anT+=dt;R.vurus=max(0,R.vurus-dt*1.1);fx.isaret(null);
 ara(dt);
 const m=kos(dt),t=R.t;
 D.kontrol=!(R.intro||R.dur||R.bitti);
 sahne(m);
 R.kacis=!R.dur&&!R.final&&!R.bitti&&DV.kacis45.pencereler.some(w=>icinde(m,w[0],w[1]));
 kadraj(m,dt);
 if(!R.dur&&!R.intro&&!R.bitti&&!R.ride&&!R.surf)D.mod=R.kacis?'kovalamaca':'kesif';
 paylas.adim(R,dt,R.on);
 // Uzun sessizlikte kısa bir söz; ne yapılacağını nazikçe hatırlatır.
 if(!R.final&&!R.bitti&&R.dur!=='sahne'&&R.dur!=='bitir'&&!(R.intro>0)){
   if(sonSoz>R.t)sonSoz=R.t;
   if(R.t-sonSoz>9.6){const L=B?{kos:R.salGuc?null:['vgit','vbekliyor','vsur'],sakla:['vbul2'],vur:['vkuyruk'],bin:['vbini'],yem:['vyaprakver']}[R.dur||'kos']:{kos:['vgit','vparla','vsur'],ses:['vcal2'],kaz:['vsupur','vsil'],yem:['vyaprakver'],tahta:['vkabuk'],yer:['vyer']}[R.dur||'kos'];if(L)sonSoz=R.t;if(L)DV.olay('soz',{ad:L[hatir++%L.length]})}
 }
 // 5: durup bekleyeni Spinozor yakalar; ceza ıslak bir hapşırık.
 if(!B&&R.pay.oyun===R.t&&m>126&&R.t-(R.islakT??-99)>40&&(duraklar[R.sonraki]?.[0]??0)-m>14&&!R.surf&&!R.hava){R.pay.oyun=0;R.islakT=R.t;R.yakalandi=1;durak('kokla')}
 if(!B)finalYuva?.adim(dt,R);
 canlilar(dt,m);
 D.bakNokta=null;
 if(R.dur==='sahne')D.bakNokta=sahneler.s?.bakNokta||null;
 else if(B){
   if(R.intro>0&&!D.kristal)D.bakNokta=fx.kristal.position;
   else if(R.dur==='sakla'&&R.noktalar?.length){
     const adim=R.bul.findIndex(v=>!v);if(adim>=0&&R.noktalar[adim])D.bakNokta=R.noktalar[adim];
   }else if(m>714&&m<=733.1&&can.ankilo.grup.visible)D.bakNokta=can.ankilo.nokta('bas',merak);
   else if(R.dur==='kapi'){D.bakNokta=kon(1248,0,merak);merak.y+=4.2}
   else if(m>1280&&R.bek<1&&can.spino.grup.visible)D.bakNokta=can.spino.nokta('bas',merak);
 }else{
   if(kavusma())D.bakNokta=R.kavusYer||null;
   else if(R.final>6&&R.final<14.2&&can.minik.grup.visible)D.bakNokta=can.minik.nokta('burun',merak);
   else if(m>1280&&R.final<6){D.bakNokta=kon(1302,-.15,merak);merak.y+=1.47}
   else if(R.dur==='yem'&&can.uzun2.grup.visible)D.bakNokta=can.uzun2.agiz.getWorldPosition(merak);
   else if(R.dur==='kaz'||R.dur==='ses'){D.bakNokta=kon(m+5,0,merak);merak.y+=.9}
 }
 if(R.yolaCik)cikis(dt);DV.moduller.oyuncu.poz45(dt,O);if(!B&&(R.surf||R.bin&&R.m<209.7))kum.denge?.(R,O);oyuncular.canta(R);if(!R.yolaCik)cekim(dt,m);if(B)safak();
 dis(R,dt);yol5?.(dt,R);zirh?.adim(dt,R);ikram.adim(dt,R);damali.adim(dt,R);fx.adim(dt,R);if(!B)kum.yildiz?.(R,fx);diyar.adim(t,m,dt);kemer.adim(t,m,dt,R.kapi,R);
 if(B){orman.adim(dt,R);kutuk.adim(dt,R);sal.adim(R)}
 else{izler.adim(dt,R);{const e=DV.ayar.oto;if(R.dur==='kaz'&&R.t-max(R.sonHareket||0,R.t-R.bek)>(R.kazYardim?2.5:14)){DV.ayar.oto=true;R.kazYardim=1}yuva?.adim(dt,R);DV.ayar.oto=e}kanyon.adim(dt,R)}
 ayaklar?.adim(dt,R);
}
let sonSoz=0,hatir=0;DV.on('soz',()=>{sonSoz=R?.t||0});
const takipBas=new T.Vector3(),kavusma=()=>!B&&R.kavus>0&&!R.kavustu;
function canlilar(dt,m){
 oyuncular.adim(dt,R);
 if(R.dur==='sahne')sahneler.yerlestir(dt);
 bil.adim(dt,R);
 if(kavusma())finalYuva.kavusma(dt,R);
 if(R.ride)O.y+=R.ride*oyuncular.sirt()+kutuk.yukselti(R.m)+zirh.hoppa(R);
 // Bölüm sonunda el işareti beklenirken Feza da kutlamayı sürdürür.
 if(!B&&R.bitti&&!R.yolaCik){ // 5'in sonu: Feza yavruyla zıplar, el sallar, kendine sarılır
  R.sonT=(R.sonT||0)+dt;R.kutT=(R.kutT??.2)-dt;
  if(R.kutT<0){R.kutT=2.75;const n=R.kutN=(R.kutN||0)+1;DV.moduller.oyuncu.ic.tekOynat?.(['sevin','el_salla','sevin','sevgi'][(n-1)%4],2.1,1);DV.yuz?.iste?.('kahkaha',1,2.2)}
 }
 if(B&&R.bitti&&!R.yolaCik){R.kutT=(R.kutT??1.2)-dt;if(R.kutT<0){R.kutT=3.6;R.kutN=(R.kutN||0)+1;DV.moduller.oyuncu.ic.tekOynat?.(R.kutN%2?'sevin':'el_salla',1.9,1);DV.yuz?.iste?.('kahkaha',1,2)}}
 if(kum)kum.adim(R.t,m,dt,R.d,R.surf,O.y);
 let md=B?3.4:11.8;
 // Gözler vadinin başlangıcına takılmasın. Kameradaki gerçek arkadaşın göz hizasını kullan.
 const pay=R.pay, sec=can[pay.hediye?.ad||(pay.oyun&&pay.ad)||(pay.gidik&&R.t-pay.gidik<2&&pay.sevilen)];
 const takip=B?(sec?.grup.visible?sec:can.kizil.grup.visible?can.kizil:can.fistik.grup.visible?can.fistik:can.boncuk):can.spino;
 const tx=D.trex;
 const etkin=(R.kacis||!!pay.hediye)&&!R.intro&&takip.grup.visible;
 if(etkin){
   const p=takip.grup.position;tx.x=p.x;tx.y=p.y;tx.z=p.z;
   tx.bas=takip.nokta('bas',takipBas);
   md=K(takip.nokta('burun',merak).z-O.z,.1,24)
 }else{tx.bas=null;tx.x=tx.y=tx.z=0}
 const yiyor=!!pay.hediye?.kap||!!pay.yeme||pay.geri>1.15;
 Object.assign(tx,{hal:etkin?yiyor?'ye':'kos':'yok',m:m-md,ara:md,mesafe:md,tehdit:etkin?1-S(1.3,11,md):0});
}
function menu(dt){
 for(const j in can)can[j].grup.visible=false;
 const c=ctx.kamera; c.position.copy(kon(1,0,a));c.position.y+=1.93;
 c.fov=46;c.updateProjectionMatrix();c.lookAt(kon(17,.2,a));c.updateMatrixWorld();
 kon(6,-1.9,a);Object.assign(O,{x:a.x,y:a.y,z:a.z,yer:a.y,yon:.22,m:6,d:-1.9,hiz:0,hal:'dur'});
 DV.moduller.oyuncu.poz45(dt,O);diyar.adim(D.t,6,dt);kemer.adim(D.t,6,dt,0);
 if(kum)kum.adim(D.t,6,dt,0,0,O.y);
}
DV.modul('senaryo',{async kur(c){ctx=c;diyar=DV.diyar45.kur(c.sahne,DV.bolum,Y);
 for(const n of ['kizil','fistik','boncuk','spino',...(B?['ankilo']:[])]){const x=can[n]=DV.canli45.yap(n);x.grup.visible=false;c.sahne.add(x.grup)}
 fx=DV.takilar45.kur(c);fx.g.visible=false;
 kemer=DV.kemer45.kur(c.sahne,DV.bolum,Y);
 if(!B){
  kum=DV.kum45.kur(c.sahne,Y);can.minik=DV.canli45.yap('spino',true);c.sahne.add(can.minik.grup);
  await Promise.all(['trex','stego','ptero','uzun0','uzun1','uzun2'].map(async n=>{const w=can[n]=await DV.dost45.yap(n.substring(0,4)==='uzun'?'uzun':n);w.grup.visible=false;c.sahne.add(w.grup)}))
 }
 DV.senaryo.can=can;
 paylas=DV.paylas45.kur(fx,can);sus=DV.canlilik45.suscu(c,fx);dis=DV.canlilik45.yolDisi(fx);if(!B)yol5=DV.canlilik45.yol5(c,fx,can);
 ikram=DV.meyveler45.kur(c,fx,can,paylas);damali=DV.damali45.kur(c,fx);
 sahneler=DV.sahneler45.kur(c,fx,can,ses,efekt);
 oyuncular=DV.oyuncular45.kur(c,fx,can,aktor,paylas);bil=DV.senlik45.bilmece(fx,can,aktor,ses);if(B)oyuncular.zirhYolu=zirh=DV.senlik45.zirhYolu(fx,can,ses);
 ayaklar=DV.adimlar45?.kur(c,fx,can);
 if(!B){kanyon=DV.kanyon45.kur(c.sahne,Y);izler=DV.iz45.kur(c,fx);yuva=DV.yuva45.kur(c,fx);finalYuva=DV.sonyuva45.kur(c,fx,can)}else{orman=DV.orman45.kur(c,fx,can);kutuk=DV.kutukler45.kur(c,fx,can,ses,efekt);oyuncular.kutuk=kutuk;sal=DV.sarmasik45.kur(fx)}girdi(c.tuval);},guncelle(dt){if(dt>0){if(D.basladi&&R)adim(dt);else menu(dt)}}});
})();
