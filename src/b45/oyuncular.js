/* Kristal Feza’nın çantasına düşer. Kovalayanların konumu kamera yönünden bağımsızdır. */
(function(){
'use strict';
const {sin,cos,PI,abs,min,max}=Math,S=DV.yum,K=DV.kis, Y=DV.yol,D=DV.durum,O=D.oyuncu,B=DV.bolum===4;
const names=['kizil','fistik','boncuk'],v=new THREE.Vector3();
function kur(c,F,can,aktor,paylas){
 const g=F.g, orb=F.kristal,glow=F.isik(orb,0x16f6ff,1.7);
 const geri=[-3.06,-.31,2.95];
 // Boncuk'un taklası taban çevresinde değil ağırlık merkezi çevresinde döner.
 const iz=can.boncuk.grup.getObjectByName('yerde'),ters=new THREE.Matrix4();
 function takla(grup,k){
  if(k<=0||k>=1)return;
  const spin=-2*PI*S(.02,.98,k);
  const yay=sin(PI*k);
  // Yere izdüşüm takladan önce yapıldı. Dünya uzayındaki konumunu
  // koru, havada yükseldikçe zeminde kalan lekeyi hafiflet.
  if(iz){
   grup.updateMatrix();iz.matrixAutoUpdate=false;iz.matrix.copy(grup.matrix);
   iz.material.opacity=1-.82*yay;
  }
  grup.position.y+=.74*(1-cos(spin))+.92*yay+.615*yay*yay;
  grup.rotateX(spin);
  if(iz){grup.updateMatrix();iz.matrix.premultiply(ters.copy(grup.matrix).invert())}
  grup.updateMatrixWorld(true)
 }
 // Üçüncü sarmaşıkta Boncuk ipin ucunu ağzıyla yakalar, Feza'nın altında sallanır.
 const uc=new THREE.Vector3(),ag=new THREE.Vector3(),el=new THREE.Vector3();
 function asil(p,r,m){
  const q=m-454,w=S(-10,-4.4,q)*(1-S(5.2,8.2,q));r.boncukIp=null;if(w<=0)return;
  const k=DV.moduller.oyuncu.ic.KEM;if(!k.el_R)return;
  k.el_R.getWorldPosition(uc);k.el_L.getWorldPosition(el);uc.lerp(el,.5);
  uc.x+=.95+.16*sin(r.t*3);uc.y-=.95;uc.z+=.55+.3*sin(q*.5);
  const g=p.grup,yer=g.position.clone();
  p.adim(r.t,0,w>.4?'dal':'zipla');g.rotation.x=w*(1.02+.16*sin(r.t*3.4)-.2*q/6);g.rotation.y+=w*.35;g.updateMatrixWorld(true);
  p.nokta('agiz',ag);g.position.x+=uc.x-ag.x;g.position.y+=uc.y-ag.y;g.position.z+=uc.z-ag.z;
  g.position.lerpVectors(yer,g.position,w);g.position.y+=.5*sin(PI*w);g.updateMatrixWorld(true);
  p.nokta('agiz',ag);r.boncukIp={x:ag.x,y:ag.y,z:ag.z,w}
 }
 function sirt(){
   const z=can.ankilo;
   return z?z.sirt-.025:2
 }
 function adim(dt,r){
  if(iz&&!iz.matrixAutoUpdate){iz.matrixAutoUpdate=true;iz.updateMatrix();iz.material.opacity=1}
  const m=r.m,t=r.t,on=r.on,v0=O.hiz,son=r.final||0;
  r.adimT=(r.adimT||0)+dt*Math.min(1,v0/2.3);
  for(let i in can)can[i].grup.visible=false;
  orb.visible=true;orb.scale.setScalar(.298);orb.rotation.set(.1,t*2.4,.14*sin(t*3));
  orb.position.set(O.x-.2*sin(O.yon),O.y+.86+.006*sin(t*7),O.z-.2*cos(O.yon));glow.material.opacity=.24+.12*sin(t*3);
  if(B&&r.intro>0&&!D.kristal){
    const u=S(1.03,3.14,t),uc=sin(u*PI);
    Y.dunya(9.5,.16,v);v.y+=5.65;
    orb.position.lerp(v,1-u);orb.position.y+=.62*uc;
    orb.scale.setScalar(1.07-.905*S(2.46,3.14,t));
    glow.material.opacity=.38+.3*uc;
    if(t>1.06&&t<3.16&&(!r.parilti||t-r.parilti>.075)){F.puf(orb.position,3,0x9bfaff,.23,1,'pirilti');r.parilti=t}
    if(t>=3.14){D.kristal=true;F.puf(orb.position,25,0x68efff,1.28,1,'pirilti');DV.ses.cal('tasAl3',{yol:'ic',kaz:.77});r.alma=t}
  }
  const once=r.pay.hediye||r.pay.yeme;
  const takip=r.kacis||!!once, bitis=B&&m>=1262, dis=B&&(m<536||m>600&&m<709||m>=968&&m<1168||bitis);
  // Koşu sırasında işaretli üç kulvar değişse de hiçbir hayvan Feza'yı geçemez.
  // Kütükler, saklambaç ve tapınak bulmacası güvenli duraklardır.
  const ritim=r.adimT;
  if(r.dur==='sahne'){}
  else if(B&&(takip||dis)||!B&&(m>=6&&m<84||m>1100&&m<1246||m>298&&m<368)){
    const hiz=r.hizlan?1-S(.78,2.42,t-r.hizlan):0;
    for(let i=0;i<3;i++){
      const n=names[i],x=i-1,c=can[n];
      const yakin=B?S(1.87,4.99,t):1;
      const oy=sin(ritim*1.41+i*2.25);
      let mes=(B?3.18:4.49)+(i===1?1.83:.19)+.68*oy+1.35*hiz+(B?5*(1-yakin):0);
      let dd=geri[i]+.38*sin(ritim*1.18+i*2.46)+K(r.d,-2.4,2.4)*.24;
      if(B){
        // Yandan takip edenler tek tek dışa açılır. Kızıl, Fıstık ve Boncuk sırayla yaklaşır.
        const q=S(18+i*28,21+i*28,m)*(1-S(27+i*28,33+i*28,m));
        mes-=q*1.13;
        if(i===1)dd-=1.06*q;
        if(m>=1142&&m<1168)mes+=.78*(m-1142);
        if(bitis){mes=DV.kar(6.5,3.15+(i===1?2.24:0),S(1277,1307,m));dd=[-3.36,.55,3.26][i]+.18*oy}
      }
      let mm=m-mes;
      let angle=-Math.atan(Y.egim(mm)+(r.d-dd)*.06),sp=v0*(1+.12*oy),poz=hiz?'sasir':'normal',h=0,hedef=null,egik=0;
      if(B&&r.intro>0){
        sp=sin(PI*S(1.83,5.31,t))*4.4;poz=t<3.25?'bak':'sasir';h=.4*sin(PI*S(3.2+i*.18,3.84+i*.18,t));
      }
      if(B&&r.dur==='bitir'){ // Fıstık Spinozor'a yer açar; hepsi hoplaya zıplaya kutlar
        const yer=S(.3,1.6,r.bek),z=r.t*(5.2+i*.5)+i*2;sp=0;if(i===1){dd=DV.kar(dd,-1.55,yer);mes=DV.kar(mes,1.75,yer);mm=m-mes;sp=2.4*sin(PI*yer)}
        poz=r.t%4.2<2.1?'alkis':'mutlu';h=S(.9,1.7,r.bek)*.26*abs(sin(z));angle=-Math.atan(Y.egim(mm)+(r.d-dd)*.23)}
      if(B&&m>1144&&m<1168){sp=0;poz='alkis'}
      const flip=B&&i===2&&(m>85&&m<91||m>1055&&m<1062)&&!once&&!r.pay.oyun;
      if(B&&(takip||once)&&!flip)({mm,dd,sp,angle,poz,h,hedef,egik}=paylas.kovala(r,n,i,mm,dd,sp,angle,poz));
      // Yolu izlerken kamera kuyruğun içine girmesin.
      const arka=1-S(.08,.9,r.cadre??(on?1:0));
      const pay= B?1.61:2.28, bosluk=B?9.38:10.55;
      mm=min(mm,m-pay);
      mm-=arka*max(0,bosluk-(m-mm));
      if(B&&mm>345&&mm<513){
        const q=((mm-329)%50)-25, u=K((q+7.24)/14.48,0,1);
        // Sarmaşıkta Feza'nın peşinden dört hendeği birer sıçrayışla aşarlar.
        if(u>0&&u<1){h+=sin(PI*u)*(1.15+.21*i);poz='zipla'}
      }
      // Kovalama penceresi açılıp kapanırken yer bir karede değişmesin: Feza'ya göre arası usulca kapanır.
      const e=c.ara45;if(e&&t>e.t&&t-e.t<.12){const u=9*(t-e.t);mm=m-K(m-mm,e.a-u,e.a+u);dd=K(dd,e.d-.7*u,e.d+.7*u)}
      c.ara45={a:m-mm,d:dd,t};
      if(flip){poz='sakar';if(m>1058||m<100&&m>88)r.taklaSes=t}
      const p=aktor(n,mm,dd,sp,angle,poz,h,B?1:.76,hedef);
      p.grup.rotation.x=egik;if(B&&i===2)asil(p,r,m);
      if(flip)takla(p.grup,(m-(m<100?85:1055))/(m<100?6:7));
    }
    if(B)paylas.cekis(r);
  }
  const kavus=!B&&r.kavus>0&&!r.kavustu; // kavuşmada yavru, Spinozor ve raptorlar sonyuva.js'in
  // Son şenlik: dostlar sırayla zıplar, bitiş ekranında da sürer.
  const sen=B?0:S(17.1,18.4,son),sn=son+(r.sonT||0),dalga=(i,hz)=>sen*max(0,sin(sn*hz-i*.9));
  if(!B&&m>=1246&&r.dur==='yer'&&!kavus){
   for(let i=0;i<3;i++){
      const u=K((r.bek-.09*i)/1.98,0,1), bit=1-(1-u)*(1-u), sol=i<2?-1:1;
      const x=[-4.24,-2.82,4.12][i]+sol*(6.52-1.1*i)*(1-bit);
      // Önce koşarak iki yandan yetişirler. Dururken yuvaya dönerler.
      const yon=-sol*.89+(PI+sol*.89+i*.08-(sol>0?2*PI:0))*S(.28,1,u);
      aktor(names[i],1300.5+i*.59-4.21*(1-bit),x,7.42*(1-u),yon+sen*.16*sin(sn*2.1+i),sen>.4?((sn*.42+i*.33)%1<.5?'zipla':'alkis'):'mutlu',.55*dalga(i,4.6),.76);
   }
  }
  if(B){
    // Kapı geçildiğinde ötede bekleyen dev yalnız durup kutlarken yaklaşır.
    if(bitis&&m>1287){
      const q=S(1287,1312,m),b=r.dur?r.bek:0,yan=S(.35,2.5,b),x=m-20+7.15*q+4.1*yan-1.15*S(4.4,5.6,b),kok=b>2.1&&b<4.4;
      // Merakla sokulur, çantadaki taşı koklar, sonra başını kaldırır.
      if(kok&&(r.kokT||0)<b-.75){r.kokT=b;DV.ses.cal('kokla',{yol:'ic',kaz:.8});can.spino.nokta('burun',v);F.puf(v,4,0x9ff6ff,.3,.3,'pirilti')}
      aktor('spino',x,2.64-2.8*q+.5*yan+.8*S(.6,2.1,b),r.dur?3.6*sin(PI*yan):v0,-Math.atan(Y.egim(x))-.07,kok?'kokla':b>=4.4?'mutlu':'sasir',0,1.04,kok?orb.position:null)
    }
    if(m>685&&m<988){
     let mm=K(m,739,965);aktor('ankilo',mm,0,m>739&&m<965?v0:0,(m<=733?PI*(1-S(3.12,3.86,r.dur==='yem'&&r.ikram?r.t-r.ikram.t:r.yedi?r.t-r.yedi+1.22:0)):0)-Math.atan(Y.egim(mm))+sin(PI*r.vurus)*2.18+(r.kuyG||0)*(r.kuyYon||0)*.5,r.yavruYakin?'bak':'mutlu',(api.kutuk?.yukselti(mm)||0)+(api.zirhYolu?.hoppa(r)||0));
    }
  }else{
    if(r.dur==='sahne'||kavus||r.bilmece){}
    else if(takip||m<1249){
      const atak=.85*sin(.83*ritim);
      let u=m-13.25-atak, d=1.05+.76*sin(.66*ritim)+.19*r.d;
      if(m<24)d+=.5*(1-S(6,24,m));
      const a=paylas.kovala(r,'spino',0,u,d,v0,-Math.atan(Y.egim(u)),'normal');
      // Kameranın hemen gerisinde burun ve yelken için de pay bırak.
      const arka=1-S(.045,.6,r.cadre??(on?1:0));
      a.mm=min(a.mm,m-7.88);
      a.mm-=arka*max(0,16.68-(m-a.mm));
      // Tahta rampası Feza'nın. Spinozor sert kumun üzerinden, dıştan basar.
      for(const [ramp,x] of [[232,2.65],[269,-2.61],[291.7,2.68]])a.dd=DV.kar(a.dd,x,S(ramp-15,ramp-8,a.mm)*(1-S(ramp+2.8,ramp+9,a.mm)));
      aktor('spino',a.mm,a.dd,a.sp,a.angle,a.poz,a.h,1.07,a.hedef)
    }else if(r.dur==='yer'){
      // Aile, oyuncu yuvada tamamen durduktan sonra ortaya çıkar.
      const u=K(r.bek/2.67,0,1), yanas=(1-u)*(1-u);
      aktor('spino',1306-4.85*yanas,-5-9.5*yanas,7.92*(1-u),-1.064-1.19*S(.34,1,u)+sen*.13*sin(sn*1.7),son>1?'mutlu':'normal',.3*dalga(1,3.1),.86)
    }
    if(m>950&&m<1123){
      for(let i=0;i<3;i++){
       let x=1026+i*29;
       if(abs(x-m)<68)aktor('uzun'+i,x,(i%2?1:-1)*(i===2?6.45:7.67),0,(i%2?1:-1)*(i===2?1.04:i===0?1.94:1.92),'normal',0,.59+i*.054)
      }
    }
    if(m>1248){
      aktor('trex',1307,5,0,2.27+sen*.2*sin(sn*2),'mutlu',.42*dalga(2.5,3.7),.75);
      aktor('stego',1313,1,0,3.23+sen*.12*sin(sn*2.4),'mutlu',.34*dalga(4,4.1),.72);
      aktor('ptero',1310,-2+1.7*cos(.9*t),0,PI+.33*sin(t),'normal',5+.6*sin(t*1.7)+sen*.45*sin(sn*2.6),.72);
      if(r.cik>0&&!kavus){
        const k=S(9,12.42,son),yan=S(14.17,16.12,son), mm=1302-3.54*k-1.65*S(14.74,16.42,son);
        const geriAdim=S(13.34,14.02,son),pay=.43*geriAdim*(1-S(14.17,15.46,son));
        const hiz=2.96*Math.sqrt(k*(1-k))+3.01*Math.sqrt(yan*(1-yan))+1.87*Math.sqrt(geriAdim*(1-geriAdim));
        // Yavru avuca sokulur, el çekilirken burnunu geri alır.
        // Dönüşü elin altından geçtikten sonra başlatır.
        const cek=S(13.22,13.59,son)*(1-S(13.81,14.31,son));
        const yon=PI-.18*S(10.74,12.34,son)-.079*cek+
          1.54*S(13.81,14.57,son)-1.32*S(14.69,15.97,son);
        const sicra=.038*(1-S(9,10.2,son))+.52*(r.minikHop||0)*(1-S(10.8,11.9,son));
        aktor('minik',mm+pay,-.21-.12*k-1.35*S(13.98,15.46,son),hiz,yon+sen*.24*sin(sn*2.3),'mutlu',sicra+.3*dalga(0,5.4),.26*r.cik)
      }
      if(son){Y.dunya(1302,1.4,v);v.y+=1.19+.19*sin(t*3);orb.position.lerp(v,S(.2,1.8,son));orb.position.y+=1.75*sin(PI*S(.2,1.8,son));orb.scale.setScalar(.61+.67*S(.1,1.7,son))}
    }
  }
 }
 function canta(r){
    if(!D.kristal||r.final)return;
    // Kristalin sivri ucu çantanın açık ağzında, parlak tepesi dışarıda.
    const kem=DV.moduller.oyuncu.ic.KEM.canta||DV.moduller.oyuncu.ic.KEM.gogus;
    if(kem){kem.getWorldPosition(orb.position);orb.position.x-=.055*sin(O.yon);orb.position.y+=.135;orb.position.z-=.055*cos(O.yon);orb.scale.setScalar(.165)}
 }
 const api={adim,sirt,canta};return api
}
DV.oyuncular45={kur};
})();
