/* 4. bölümün yakın sahneleri: diken, çanta çekişmesi, uykucu Kızıl, meraklı kule. */
(function(){
'use strict';
const T=THREE,S=DV.yum,K=DV.kis,mix=DV.kar,Y=DV.yol,O=DV.durum.oyuncu,{ekle}=DV.sahneler45,{sin,cos,PI,min,max,abs}=Math;
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3();
const UST=new T.Vector3(0,1,0);
function boyali(renk){const m=new T.MeshLambertMaterial({color:renk});DV.goruntu.hazirla(m,{cizgi:.8,lekesiz:true});return m}

/* ---------- 1. Fıstık'ın dikeni ---------- */
let diken=null;
ekle('diken',{
 kur({F}){
  diken=new T.Group();
  const g=new T.ConeGeometry(.034,.27,7),k=new T.Mesh(g,boyali(0x7a4a28));k.rotation.x=PI;
  const y=new T.Mesh(new T.SphereGeometry(.05,8,6),boyali(0x6fae3c));y.scale.set(1.5,.5,.8);y.position.set(.05,.12,0);
  diken.add(k,y);diken.visible=false;F.kap.add(diken)
 },
 basla(s){
  s.can.fistik.diken(true);
  s.koy('fistik',-6.4,.55);s.koy('kizil',-8.2,-2.2);s.koy('boncuk',-7.9,2.9);
  s.git('fistik',-2.0,.0,1.35);s.git('kizil',-4.0,-1.9,1.8);s.git('boncuk',-3.4,1.75,1.8);
  s.don('fistik',s.yer(0,.1));s.don('kizil',s.yer(-1,0));s.don('boncuk',s.yer(-1,0));
  s.hay.fistik.poz='uzgun';s.gec('gel');s.sabir=5;s.ipucu=2;s.genis=.34
 },
 adim(s,dt){
  const f=s.hay.fistik,t=s.t;
  s.bakNokta=s.nokta('fistik','bas',s.bakV||(s.bakV=new T.Vector3()));
  if(s.faz==='gel'){
   // Topallar: her ikinci adımda yana ve aşağı düşer.
   f.yat=f.hiz>.2?.085*max(0,sin(t*7.4)):0;
   if(s.olunca(.2)){s.ses('ayak4');s.yuz('sasirma',.8,.9)}
   if(s.olunca(.5))s.don('feza',s.yer(-3,.1));
   if(s.olunca(1.3))s.yuz('tedirgin',.9,3);
   // Önce çömelir, sonra kamera kesilir: yakın çekimin ilk karesinde yüzü açıktır.
   if(!s.egT&&(f.hiz===0&&t>2||t>4.2)){s.egT=t;s.poz.comel=1}
   if(s.egT&&t-s.egT>.45)s.gec('goster')
  }
  if(s.faz==='goster'){
   f.yat=0;f.poz='ayakKaldir';f.hedef=s.yer(-.5,-1.5,3.1,s.yukV||(s.yukV=new T.Vector3())); // başını kaldırır, Feza'nın yüzü görünür
   s.hay.kizil.poz='uzgun';s.hay.boncuk.poz='uzgun';
   if(s.fazT===0)s.tasi('feza',-.88,-.1,-2,.0); // kamera kesilirken patinin yanına çömelmiştir: yüzü burnun arkasından geçmez
   if(s.fazda(.1)){const on=s.no%2?'boncuk':'kizil';s.tasi(on==='kizil'?'boncuk':'kizil',s.no%2?-1.9:-4.2,s.no%2?-2.3:-1.6,-1.2,.3);s.tasi(on,.55,-1.9,-1.4,.2);f.yakin=.02}
   if(s.fazda(.35)){s.ses('diken');s.yuz('tedirgin',.8,2.4)}
   {s.poz.comel=1;s.poz.uzat=0;s.don('feza',s.nokta('fistik','taban',a));s.bakNokta=s.nokta('fistik','taban',s.bakV)}
   if(s.fazda(1))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.nokta('fistik','taban',s.hedefler[0])
  }
  if(s.faz==='cek'){
   const u=s.fazT;f.poz='ayakKaldir';s.elV=s.elV||new T.Vector3();
   if(u<.95){s.nokta('fistik','taban',a);s.elV.copy(a);s.elV.x+=(O.x-a.x)*.26;s.elV.z+=(O.z-a.z)*.26;s.elV.y-=.1;s.poz.elL=s.elV;s.poz.egim=.34*S(0,.4,u)-.2*S(.7,.95,u);s.bakNokta=a}
   if(s.fazda(.5))s.yuz('tut',1,.55);
   if(s.fazda(.95)){
    s.nokta('fistik','taban',a);s.can.fistik.diken(false);diken.visible=true;s.efekt('zipla',.7);s.efekt('meyveAl4',.8);s.puf(a,12,0xffe27a,.4,.3);s.kok=a.clone()
   }
   if(u>.95){
    // Dikeni yüzünün önüne değil, göğsünün önünde yana doğru tutar.
    s.kemik('gogus',b);b.x+=.34*sin(O.yon)+.2*cos(O.yon);b.z+=.34*cos(O.yon)-.2*sin(O.yon);b.y-=.13;
    s.elV.lerpVectors(s.kok,b,S(.95,1.4,u));s.poz.elL=s.elV;s.bakNokta=diken.position;
    f.poz=u<1.6?'sasir':'gulumse';f.hedef=diken.position
   }
   if(s.fazda(1))s.git('fistik',-2.55,.02,1.9).geri=true;
   if(s.fazda(1.3)){s.git('feza',-.2,-.04,1.5).geri=true;s.poz.comel=0;s.poz.egim=0;s.yuz('gururlu',1,1.5);s.don('feza',s.yer(-3,.1))}
   if(s.fazda(1.45))s.ses('gecti');
   if(u>2.7){s.gec('sevinc');f.hedef=null}
  }
  if(s.faz==='sevinc'){
   const u=s.fazT;s.poz.elL=null;
   // İki ayağıyla zıplar, sonra Feza'nın yanağını yalar.
   f.h=u<1.05?.34*abs(sin(PI*u/.52)):0;f.poz=u<1.05?'mutlu':'yala';f.yakin=u<1.2?.13:-.03;
   for(const [ad,k] of [['kizil',.12],['boncuk',.3]]){const h=s.hay[ad];if(!(s.no%2)||u<1.5){h.poz='mutlu';h.h=u>k&&u<k+1.1?.3*abs(sin(PI*(u-k)/.55)):0}}
   if(s.fazda(.02)){s.git('feza',-.18,.1,1.2).geri=true;s.git('fistik',-2.2,.05,1).geri=false}
   if(u>.95){const y=s.kemik('bas',s.yuzV||(s.yuzV=new T.Vector3()));y.y+=.62;f.hedef=y}
   if(s.fazda(1.0))s.git('fistik',-1.8,.05,1.2);
   if(s.fazda(.05))s.efekt('gidikSes',.6);
   if(s.fazda(1.3)){s.yuz('kahkaha',1,3.4);s.jest('gidik',3);s.efekt('gidikSes',.9)}
   for(const z of [1.4,2.2,3])if(s.fazda(z)){s.kemik('bas',a);a.y+=.12;s.kalp(a,3)}
   if(s.fazda(1.5))s.ses(s.no%2?'yaladi2':'yaladi');
   if(s.no%2&&u>1.4){ // ikinci oynayışta kardeşler de sıraya girer
    const k=s.hay.boncuk;s.hay.kizil.poz='alkis';
    if(s.fazda(1.45))s.git('boncuk',.55,-1.85,2.2);
    if(u>2.1){k.poz='yala';k.yakin=.0;k.hedef=f.hedef;s.don('boncuk',s.yer(-.15,.1))}
   }
   if(u>4.4)s.son()
  }
  if(diken.visible){
   if(s.faz==='cek'){s.kemik('el_L',b);b.x+=.07*sin(O.yon);b.y+=.03;b.z+=.07*cos(O.yon);diken.position.lerpVectors(s.kok,b,S(.95,1.25,s.fazT));diken.rotation.set(.3,0,.5)}
   else{const u=s.fazT;s.firla=s.firla||diken.position.clone();diken.position.set(s.firla.x-u*2.2,s.firla.y+2.4*u-4.6*u*u,s.firla.z-u*.8);diken.rotation.set(u*9,0,u*7);if(u>.8)diken.visible=false}
  }
 },
 dokun(s){if(s.faz==='goster')s.gec('cek')},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='gel')s.cek(s.yer(1.5-.05*s.t,-.95,1.18,a),s.yer(-1.9,.18,.78,b),48,s.t<.05,1.6);
  else if(s.faz==='goster'||s.faz==='cek'){
   const k=s.faz==='cek'?S(1,1.7,u):0;
   s.cek(s.yer(-1.85+.35*k,2.2+.15*k,.6+.42*k,a),s.yer(-1.16+.36*k,.0,.62+.28*k,b),44+4*k,s.faz==='goster'&&u<=s.dt,2.6)
  }else s.cek(s.yer(-1.15-.1*u,2.15,1.25,a),s.yer(-.78+.12*S(.8,2,u),.05,1.0,b),mix(52,43,S(.8,3.4,u)),u<=s.dt,2.4)
 },
 bitir(s){diken.visible=false;s.can.fistik.diken(false)}
});

/* ---------- 2. Boncuk çantayı çekiştirir ---------- */
let aski=[],isik=null;
ekle('cekis',{
 kur({F}){
  const mt=boyali(0xf08a2c),g=new T.BoxGeometry(.055,1,.02);
  for(let i=0;i<7;i++){const n=new T.Mesh(g,mt);n.visible=false;F.kap.add(n);aski.push(n)}
  isik=F.isik(F.kap,0x6ff4ff,1.2,0);isik.visible=false
 },
 basla(s){
  s.don('feza',s.yer(6,0));s.feza.yon=Y.yon(s.m0);
  const b0=s.koy('boncuk',-1.95,.0);b0.poz='cekistir';s.don('boncuk',s.yer(3,0));
  s.koy('kizil',-3,-2.1).poz='bak';s.koy('fistik',-5,-1.9).poz='bak';s.kr=new T.Vector3();
  s.git('kizil',-1.35,-1.95,1.8);s.git('fistik',-3.5,-1.55,1.8);
  s.don('kizil',s.yer(-.3,0));s.don('fistik',s.yer(-.3,0));
  s.guc=0;s.adimlar=0;s.gec('cekis');s.sabir=3.1;s.ipucu=2.4;s.genis=.42;s.surtmeli=true;s.enUzun=22
 },
 adim(s,dt){
  const B=s.hay.boncuk,f=s.feza,t=s.t;
  if(s.faz==='cekis'){
   s.guc=max(0,s.guc-dt*1.5);
   const g=s.guc,asil=.5+.5*sin(t*5.1);
   s.bakNokta=null;
   // Yay gibi gidip gelen iki taraf. Dokununca Feza öne asılır.
   const yer=.24*s.adimlar+.10*g-.07*asil*(1-g);
   const p=s.yer(yer,0,0,v);f.hx=f.x=p.x;f.hz=f.z=p.z;f.hiz=0;
   const q=s.yer(-2.02+yer-.05*(1-g)*asil-.08*g,0,0,v);B.x=B.hx=q.x;B.z=B.hz=q.z;B.hiz=0;B.geri=true;
   s.poz.egim=.14+.2*g-.09*asil*(1-g);
   // İki el omuz askısında.
   for(const y of ['R','L']){const k=s.kemik('gogus',s['e'+y]||(s['e'+y]=new T.Vector3())),i=y==='R'?-1:1;
    k.x+=i*.1*cos(O.yon)+.13*sin(O.yon);k.z+=-i*.1*sin(O.yon)+.13*cos(O.yon);k.y+=.03;s.poz['el'+y]=k}
   if(s.olunca(.25)){s.ses('cekiyor');s.yuz('sasirma',1,1)}
   if(s.olunca(1.3))s.yuz('odak',1,2);
   if(s.olunca(1.0)){s.hedefler.push(new T.Vector3())}
   if(s.hedefler.length){s.kemik('gogus',s.hedefler[0]);s.hedefler[0].y+=.02}
   // Kardeşler bir ona bir buna bakar.
   const kim=sin(t*3.3)>0?s.kemik('bas',a):s.nokta('boncuk','bas',a);
   s.hay.kizil.hedef=(s.hK||(s.hK=new T.Vector3())).lerp(kim,s.t<.1?1:.2);s.hay.fistik.hedef=s.hK;
   if(s.adimlar>=3&&g<.25)s.gec('pat')
  }
  if(s.faz==='pat'){
   const u=s.fazT;B.geri=false;
   if(s.fazda(.02)){
    s.poz.elR=s.poz.elL=null;s.poz.egim=0;s.efekt('mantar',.8);s.nokta('boncuk','agiz',a);s.puf(a,12,0xffc65a,.8,.35);
    s.git('feza',.95,0,2.2);const q=s.git('boncuk',-1.95,.05,2.4);q.geri=true;s.don('boncuk',s.yer(4,0));s.yuz('sasirma',1,.8)
   }
   B.poz=u<.9?'sakar':'sasir';B.h=u<.45?.2*sin(PI*u/.45):0;
   if(s.fazda(.75))s.don('feza',s.yer(-3,0));
   if(s.fazda(.9)){s.efekt('tasAl3',.7);isik.visible=true;for(const ad in s.hay){s.hay[ad].poz='sasir';s.hay[ad].geri=false}}
   if(u>1.15)s.gec('parla')
  }
  if(s.faz==='parla'){
   const u=s.fazT;
   if(s.fazT===0||s.fazda(.001)){
    s.tasi('feza',.62,0,-3,0);
    s.tasi('boncuk',-1.75,.0,.6,0);s.tasi('kizil',-1.35,-1.5,.6,0);s.tasi('fistik',-1.35,1.5,.6,0);
    s.git('boncuk',-1.35,0,.7);s.git('kizil',-1.0,-1.32,.7);s.git('fistik',-1.0,1.32,.7);
    for(const ad in s.hay)s.hay[ad].hedef=s.kr
   }
   s.kr.copy(s.F.kristal.position);
   const at=(u*1.35)%1,vur=Math.exp(-at*5)*S(0,.05,at)+.6*Math.exp(-abs(at-.28)*16);
   isik.material.opacity=.14+.3*vur;isik.scale.setScalar(.6+.5*vur);isik.position.copy(s.kr);
   if(vur>.8&&s.t-(s.tik||0)>.5){s.tik=s.t;s.efekt('kalpTik',.9)}
   for(const [ad,k] of [['kizil',0],['fistik',.35],['boncuk',.15]])s.hay[ad].poz=u<1.7+k?'sasir':'bak';
   if(s.fazda(.2)){s.yuz('hayran',1,3);s.ses('parladi')}
   if(s.fazda(3.4))s.gec('dost')
  }
  if(s.faz==='dost'){
   const u=s.fazT;isik.visible=false;
   if(s.fazT===0){s.tasi('feza',.3,.1,-2,.05);s.tasi('boncuk',-1.7,0,.3,.1);s.tasi('kizil',-1.5,-1.75,.2,0);s.tasi('fistik',.5,-2.3,.1,0);s.git('boncuk',-1.28,0,.8);s.ses(s.no%2?'bekliyor':'ozur');for(const ad in s.hay)s.hay[ad].hedef=null}
   B.poz=u<1.1?'uzgun':'gulumse';s.hay.kizil.poz=s.hay.fistik.poz='mutlu';B.yakin=-.02;B.hedef=s.yer(.3,.1,.1,s.asV||(s.asV=new T.Vector3()));
   s.bakNokta=s.nokta('boncuk','burun',s.bakV||(s.bakV=new T.Vector3()));
   if(u>.45)s.oksa('boncuk','R',u);
   if(s.fazda(1.0)){s.yuz('kahkaha',.9,2);s.efekt('gidikSes',.8)}
   for(const z of [1.2,2])if(s.fazda(z)){s.nokta('boncuk','bas',a);a.y+=.2;s.kalp(a,3)}
   if(u>3)s.son()
  }
 },
 dokun(s,i,suruk){
  if(s.faz!=='cekis')return false;
  if(s.guc>.55)return false;
  s.guc=1;s.adimlar++;s.efekt('yaprak',.7);s.efekt('gidikSes',.35);s.yuz(s.adimlar>2?'kahkaha':'odak',1,.9);
  s.nokta('boncuk','agiz',a);s.puf(a,6,0xffd977,.6,.3);if(s.adimlar===2)s.ses('bidaha')
 },
 cizim(s){
  const acik=s.faz==='cekis';
  for(const n of aski)n.visible=acik;
  if(!acik)return;
  const k=DV.moduller.oyuncu.ic.KEM.canta;(k||DV.moduller.oyuncu.ic.KEM.gogus).getWorldPosition(a);
  a.x-=.1*sin(O.yon);a.z-=.1*cos(O.yon);a.y-=.05;s.nokta('boncuk','agiz',b);
  const sark=.02+.05*(1-s.guc)*(.5-.5*sin(s.t*5.1)),n=aski.length;
  for(let i=0;i<n;i++){
   const p=(t,o)=>{o.lerpVectors(a,b,t);o.y-=4*sark*t*(1-t)+.004*sin(s.t*38+t*9);return o};
   p(i/n,c);p((i+1)/n,v);const o=aski[i];o.position.lerpVectors(c,v,.5);v.sub(c);o.scale.y=v.length()+.012;
   o.quaternion.setFromUnitVectors(UST,v.normalize())
  }
 },
 kamera(s){
  const u=s.fazT,y=.24*(s.adimlar||0);
  if(s.faz==='cekis')s.cek(s.yer(.95+y*.7,1.95,1.05,a),s.yer(-.62+y*.8,.05,.78,b),46-3*(s.guc||0),s.t<.05,3);
  else if(s.faz==='pat')s.cek(s.yer(1.5,2.15,1.2,a),s.yer(-.5,.05,.8,b),50,false,3.4);
  else if(s.faz==='parla')s.cek(s.yer(1.72-.06*u,.62,1.28,a),s.yer(-.35,-.05,.92,b),mix(50,43,S(0,3,u)),u<=s.dt,2);
  else s.cek(s.yer(-.95,1.95,1.05,a),s.yer(-.25,.05,.88,b),mix(47,42,S(.4,2.6,u)),u<=s.dt,2)
 },
 bitir(){for(const n of aski)n.visible=false;isik.visible=false}
});

/* ---------- 3. Uykucu Kızıl ---------- */
ekle('uyku',{
 basla(s){
  const k=s.koy('kizil',3.3,.75);k.poz='uyu';k.yon=Y.yon(s.m0)-PI-.1;k.bx=null;
  s.koy('fistik',-2.6,-.7);s.koy('boncuk',-5,-.6);
  s.don('fistik',s.yer(6,-1));s.don('boncuk',s.yer(6,-1));
  s.git('feza',.6,-1.2,1.2);s.don('feza',s.yer(7,-.6));
  s.adimlar=0;s.gec('sessiz');s.sabir=2.7;s.ipucu=2.1;s.genis=.4;s.surtmeli=true;s.enUzun=22
 },
 adim(s,dt){
  const k=s.hay.kizil,t=s.t,yol=[.6,1.75,2.9,4.15];
  const bas=s.nokta('kizil','bas',s.bakV||(s.bakV=new T.Vector3()));s.bakNokta=bas;
  if(s.faz==='sessiz'){
   s.poz.parmakUcu=true;k.poz='uyu';
   if(s.olunca(.3)){s.ses('uyuyor');s.yuz('gizli',1,2.6)}
   for(const z of [1.1,3.5,5.9])if(s.olunca(z)){s.efekt('mirilti',.5);s.nokta('kizil','burun',a);a.y+=.12;s.puf(a,3,0xdff6ff,.35,.4)}
   if(s.olunca(1.6))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.yer(yol[s.adimlar+1]||4,-1.25,.12,s.hedefler[0]);
   // Kardeşler de sırayla, tek ayak üstünde bekleye bekleye gelir.
   const n=yol[s.adimlar];
   for(const [ad,ara] of [['fistik',2.35],['boncuk',4.75]]){const h=s.git(ad,n-ara,-.62+.1*sin(ara),1.2);h.poz=h.hiz>.1?'egil':'bak'}
   if(s.adimlar>=2&&s.feza.hiz===0)s.gec('hapsu')
  }
  if(s.faz==='hapsu'){
   const u=s.fazT;s.poz.parmakUcu=u<.7;k.poz=u<2.3?'hapsir':'sasir';k.hedef=u>2?s.kemik('bas',a):null;
   if(s.fazda(.05)){s.efekt('nefesal',.8);s.yuz('sasirma',1,2.2);s.don('feza',s.nokta('kizil','bas',a))}
   if(s.fazda(1.0)){
    s.efekt('hapsir',1);s.efekt('yaprak',.8);s.nokta('kizil','burun',a);s.puf(a,34,0xffe9a8,2.1,.5);s.puf(a,16,0x9fdc55,1.7,.5);s.tek('sasir2',1.3)
   }
   for(const [ad,g] of [['fistik',1.08],['boncuk',1.2]]){const h=s.hay[ad],q=u-g;h.poz=q<0?'bak':q<.55?'zipla':'otur';h.h=q>0&&q<.55?.6*sin(PI*q/.55):0}
   if(s.fazda(2.15)){s.ses(s.no%2?'cokyasa5':'cokyasa4');s.yuz('kahkaha',1,2.6);s.jest('gidik',1.3)}
   if(u>3.1)s.gec('oksa')
  }
  if(s.faz==='oksa'){
   const u=s.fazT;k.poz=u<1.4?'bak':'gulumse';k.yakin=.05;k.hedef=s.yer(4.1,-.45,.1,s.asV||(s.asV=new T.Vector3()));
   if(u===0){
    // Kızıl kalkmış, Feza'ya sokulur.
    s.tasi('feza',4.1,-.45,2.4,.35);s.tasi('kizil',2.0,.6,4.1,-.45);s.tasi('fistik',4.5,1.75,3.9,-.2);s.tasi('boncuk',2.6,2.5,3.9,-.2);
    s.git('kizil',2.4,.4,.8)
   }
   for(const ad of ['fistik','boncuk'])s.hay[ad].poz='gulumse';
   if(u>.9)s.oksa('kizil','R',u);
   if(s.fazda(1.3)){s.efekt('gidikSes',.8);s.yuz('gulme',1,2.4)}
   for(const z of [1.4,2.2])if(s.fazda(z)){s.nokta('kizil','bas',a);a.y+=.2;s.kalp(a,3)}
   if(s.fazda(1.6))s.ses('uyandi');
   if(u>3.4)s.son()
  }
 },
 dokun(s){if(s.faz!=='sessiz'||s.feza.hiz>.1)return false;
  s.adimlar++;const y=[.6,1.75,2.9,4.15][s.adimlar];s.git('feza',y,-1.2,1.05);s.efekt('ot',.35);s.yuz('gizli',1,1.6);s.yer(y,-1.2,.08,a);s.puf(a,5,0xfff0b0,.35,.35);if(s.adimlar===1)s.ses('parmakucu')},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='sessiz')s.cek(s.yer(4.75,3.3-.05*s.t,.95,a),s.yer(2.35,-.15,.6,b),46,s.t<.05,1.6);
  else if(s.faz==='hapsu')s.cek(s.yer(6.7+.3*S(.95,1.1,u),-.3,.95,a),s.yer(3.2,-.1,.95,b),u<1?mix(42,39,u):47,u<=s.dt,u<1?2:7);
  else s.cek(s.yer(2.95,-2.25,1.1,a),s.yer(3.6,-.2,.9,b),mix(50,43,S(.6,2.8,u)),u<=s.dt,2)
 }
});

/* ---------- 4. Meraklı kule ---------- */
ekle('kule',{
 basla(s){
  s.don('feza',s.yer(6,0));s.feza.yon=Y.yon(s.m0);
  for(const ad of ['kizil','fistik','boncuk']){s.koy(ad,-4.6,0);s.git(ad,-2.05,0,1.05);s.don(ad,s.yer(3,0))}
  s.sira=['boncuk','fistik'];s.inen={};s.gec('gel');s.sabir=2.9;s.ipucu=2.2;s.genis=.36;s.surtmeli=true;s.enUzun=22
 },
 adim(s,dt){
  const t=s.t,A=s.hay,k=A.kizil,sirt=.93;
  const sal=.05*sin(t*2.6)+.03*sin(t*4.7);
  // Üstteki, alttakinin sırtına basar. İnen kendi yoluna gider.
  const kat=[['fistik',1],['boncuk',2]];
  k.yat=sal*.5;
  for(const [ad,n] of kat){const h=A[ad];if(s.inen[ad])continue;h.h=sirt*n+.02*sin(t*5+n);h.x=h.hx=k.x+sal*.5*n;h.z=h.hz=k.z+.02*n;h.hiz=0;h.yon=k.yon+.09*sin(t*1.7+n);h.yat=sal*(1+n*.6)}
  if(s.faz==='gel'){
   if(s.olunca(.2))s.yuz('rahat',1,1);
   if(s.olunca(.7)){s.ses('kimvar');s.yuz('merak',1,1.4);s.jest('kulak',1.2)}
   if(s.olunca(2.0)){s.don('feza',s.yer(-3,0))}
   for(const ad in A)A[ad].poz='bak';
   if(t>2.5)s.gec('kule')
  }
  if(s.faz!=='gel'){
   s.bakNokta=s.nokta(s.sira[0]||'kizil','bas',s.bakV||(s.bakV=new T.Vector3()));
   for(const ad in s.inen){
    const h=A[ad],q=s.t-s.inen[ad],sg=ad==='boncuk'?1:-1;
    const u=S(0,.62,q);h.h=q<.62?mix(h.h0,0,u*u)+.55*sin(PI*min(1,q/.62)):0;h.yat=0;
    if(q<.62){const p=s.yer(mix(-2.05,sg>0?-.95:-.86,u),sg*(sg>0?1.27:1.12)*u,0,v);h.x=h.hx=p.x;h.z=h.hz=p.z}
    h.poz=q<.62?'zipla':q<1?'mutlu':'gulumse';s.don(ad,s.yer(.05,0));h.yakin=.05;h.hedef=s.asV=s.yer(0,0,.1,s.asV);
    if(q>=.62&&q-dt<.62){s.efekt('kon',.7);s.puf(s.yer(-.95,sg*1.27,.1,a),10,0xf3d9a0,.8,.4)}
    if(q>.75)s.oksa(ad,sg>0?'L':'R',q);
    if(q>=1&&q-dt<1){s.efekt('gidikSes',.75);s.nokta(ad,'bas',a);a.y+=.2;s.kalp(a,3);s.yuz('kahkaha',1,1.4)}
   }
  }
  if(s.faz==='kule'){
   if(s.fazda(.1))s.tek('sasir2',1.2);
   if(s.fazda(.45)){s.ses('kule');s.yuz('hayran',1,1.6)}
   if(s.fazda(1.2))s.hedefler.push(new T.Vector3());
   for(const ad of ['kizil',...s.sira])A[ad].poz='bak';
   if(s.hedefler.length)s.nokta(s.sira[0]||'kizil','burun',s.hedefler[0]);
   if(!s.sira.length&&s.t-s.inen.fistik>1.5)s.gec('hepsi')
  }
  if(s.faz==='hepsi'){
   const u=s.fazT;k.poz=u<.7?'mutlu':'gulumse';k.yat=0;
   if(u===0){s.tasi('kizil',2.3,.12,0,0);s.git('kizil',1.72,.05,.8);s.ses(s.no%2?'burunlar2':'burunlar')}
   const y=s.kemik('bas',s.yuzV||(s.yuzV=new T.Vector3()));y.y+=.42;k.yakin=.0;k.hedef=y;s.bakNokta=null;
   if(s.fazda(.8)){s.yuz('kahkaha',1,2.8);s.jest('gidik',2.3);s.efekt('gidikSes',.9)}
   for(const z of [.9,1.6,2.3])if(s.fazda(z)){s.kemik('bas',a);a.y+=.2;s.kalp(a,3,.1)}
   if(u>3.2)s.son()
  }
 },
 dokun(s){
  if(s.faz!=='kule'||!s.sira.length)return false;
  if(s.inen.boncuk&&s.t-s.inen.boncuk<1.2)return false;
  const ad=s.sira.shift();s.hay[ad].h0=s.hay[ad].h;s.inen[ad]=s.t;s.hay[ad].hiz=0;s.efekt('zipla',.8);if(ad==='boncuk')s.git('kizil',-2.45,0,.9).geri=true;s.nokta(ad,'burun',a);s.puf(a,8,0xffe27a,.7,.35);
  if(ad==='boncuk')s.ses('burnuna')
 },
 kamera(s){
  const u=s.fazT;
  if(s.faz==='gel')s.cek(s.yer(1.9,.5,1.02,a),s.yer(-.6,-.12,1.2+.35*S(1.2,2.4,s.t),b),52,s.t<.05,2.2);
  else if(s.faz==='kule'){
   const n=s.sira.length,g=n===2?0:n===1?.55:1;
   s.cek(s.yer(mix(1.2,1.6,g),mix(-1.75,-.5,g),mix(.85,1.55,g),a),s.yer(-1.0,.0,mix(1.95,1.05,g),b),mix(62,54,g),u<=s.dt,2.6)
  }else s.cek(s.yer(-1.75,.12,1.22,a),s.yer(0,.02,.98,b),mix(54,47,S(0,2.6,u)),u<=s.dt,2.4)
 }
});
})();
