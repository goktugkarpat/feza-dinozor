/* Dünyanın Feza'ya karşılığı: kovalayanların sesi, dokunulan süsler, yol dışının hışırtısı ve 5. bölümün yol sürprizleri. */
(function(){
'use strict';
const T=THREE,D=DV.durum,O=D.oyuncu,B=DV.bolum===4,Y=DV.yol,K=DV.kis,S=DV.yum;
const {PI,sin,cos,abs,min,max}=Math,TAU=2*PI;
const ic=(ad,k,o)=>DV.ses.cal(ad,Object.assign({yol:'ic',kaz:k,ara:.1},o));

/* ---------- KOVALAYANLARIN SESİ ----------
   Her dinozorun kendi perdesi var: Kızıl kalın ve gür, Fıstık ince ve telaşlı, Boncuk yumuşak ve ezgili, Spinozor derin. */
const SES={
 kizil:{homur:['homur',1.42,.62],civ:['civ',.62,.6],sevin:['sevin',.72,.55],mir:['mirilti',1.32,.6]},
 fistik:{homur:['homur',2.05,.42],civ:['civ',.98,.5],sevin:['sevin',1.08,.5],mir:['mirilti',1.85,.5]},
 boncuk:{homur:['homur',1.7,.46],civ:['civ',.79,.55],sevin:['sevin',.88,.52],mir:['mirilti',1.56,.56]},
 spino:{homur:['homur',.74,.95],civ:['mirilti',.82,.8],sevin:['ucSes',.7,.6],mir:['mirilti',.7,.9],nefes:['nefesver',.78,1],kukre:['kukreme1',.92,.42]}
};
function sesci(can){
 const rnd=DV.rasgele(DV.ayar.sessiz?4511:1+Math.floor(Math.random()*1e5));
 let kukT=-99,sira=0,son=0,R0=null,girdi=false;
 function de(ad,tur,k=1,gecik=0){
   // Kükreme seyrek kalsın: ürkütmesin, özel olsun.
   if(tur==='kukre'){if(D.t-kukT<38&&D.t>=kukT)tur='homur';else kukT=D.t}
   const s=SES[ad]?.[tur];if(!s||!can[ad]?.grup.visible)return false;
   const p=can[ad].grup.position,pan=K((p.x-O.x)*.16*(DV.kamera.on>.5?-1:1),-.6,.6);
   DV.ses.cal(s[0],{yol:'dis',hiz:s[1],kaz:s[2]*k,pan,ara:.35,gecik});
   can[ad].soyle?.(tur==='kukre'?1.5:tur==='nefes'?.5:.75,gecik);return true
 }
 function adim(r,a){
   if(r!==R0){R0=r;son=r.t+1.2;girdi=false}
   if(!a.aktif||r.intro){girdi=false;return}
   const t=r.t;
   if(!girdi){ // pencere açılınca sürü seslenir: "Bekle bizi!"
     girdi=true;son=t+2.4;
     if(B){de('kizil','civ',1.1,.1);de('boncuk','civ',1,.55);de('fistik','civ',1,.95)}else de('spino',r.m>90?'kukre':'homur',1,.2);
     return
   }
   if(a.yeme||a.hediye||a.saka||a.oyun||t<son)return;
   const z=rnd(),yakin=D.trex.tehdit>.6;
   if(B){const n=['kizil','fistik','boncuk'][sira++%3];de(n,z<.42?'homur':z<.78?'civ':'mir');if(z>.7)de(['fistik','boncuk','kizil'][sira%3],'civ',.7,.55)}
   else de('spino',z<.36?'nefes':z<.72?'homur':z<.9||r.m<90?'mir':'kukre');
   son=t+(yakin?1.7:2.4)+rnd()*2.1
 }
 return {adim,de}
}

/* ---------- DOKUNULAN SÜSLER ----------
   Dokunuş yönlendirmeyi bozmaz; çiçek sallanır, kristal çınlar, kaktüs yaylanır, taş hoplar. */
const TUR=[[/Kristal|Prizma|Jeot/i,'kristal'],[/kaktüs/i,'kaktus'],[/Lale|çiçeği|gülü/,'cicek'],[/taşları|çakıl|fosil|omurlar/,'tas'],[/Bambu/,'bambu'],[/ağac|sarmaşık/i,'agac'],[/eğrelti|çalı|sikad|yaprak|Yelpaze|Otlar|otu/i,'yaprak']];
const turu=ad=>{if(/tepeleri|katmanlar|bacaları|kuleler|Resim|etek|kemeri/.test(ad))return '';for(const [k,v] of TUR)if(k.test(ad))return v;return ''};
const RENK={kristal:[0x7df2ff,0xd9a6ff,0xffffff],kaktus:[0x7be36a,0xff7fb0,0xfff0a0],cicek:[0xff82c3,0xffdb56,0xffffff],tas:[0xe8c08a,0xfff0cf,0xd89a63],bambu:[0xacec4a,0xe6ff9a,0x57c84a],agac:[0x9fe34f,0xffa6d8,0x4fc26a],yaprak:[0x9fe34f,0x57d06a,0xe9ff9c]};
let nota=0;
function tepki(F,tur,p,boy){
 if(tur==='suBirik')return;
 const c=RENK[tur]||RENK.yaprak;
 for(const k of c)F.puf(p,6,k,min(1.7,.7+.25*boy));
 nota=(nota+1)%5;
 if(tur==='cicek')ic('meyveAl'+(1+nota),.5);
 else if(tur==='kristal')ic('tasAl'+(1+nota),.42,{hiz:1.18});
 else if(tur==='kaktus')ic('zipla',.62,{hiz:.78});
 else if(tur==='tas')ic('tas'+(1+nota%3),.8);
 else if(tur==='bambu')ic('odun'+(1+nota%3),.6,{hiz:1.3+.12*nota});
 else ic(tur==='agac'?'dal'+(1+nota%3):'yaprak',tur==='agac'?.4:.6);
}
function suscu(ctx,F){
 const v=new T.Vector3(),en=new T.Vector3();
 function dokun(x,y){
   const cam=ctx.kamera,f=innerHeight/(2*Math.tan(cam.fov*PI/360)),m=-cam.position.z;
   let iyi=1e9,kim=null;
   const bak=(kure,hedef,tur,pay)=>{
     v.copy(kure.center).applyMatrix4(cam.matrixWorldInverse);const z=-v.z;if(z<1.6||z>46)return;
     const r=kure.radius*(pay||.62)*f/z;v.applyMatrix4(cam.projectionMatrix);
     const u=Math.hypot((v.x*.5+.5)*innerWidth-x,(.5-v.y*.5)*innerHeight-y);
     if(u>K(r,30,innerHeight*.2))return;
     const puan=u/max(30,r)*14+z*.5+(tur==='agac'?6:0);
     if(puan<iyi){iyi=puan;kim={hedef,tur,boy:kure.radius};en.copy(kure.center)}
   };
   for(const k of DV.diyar45.son.suslar||[]){const tur=k.tur??(k.tur=turu(k.ad));if(tur&&k.yakin)k.yakin(m,46,a=>bak(a.sinir,a,tur,tur==='agac'||tur==='bambu'?.5:.8))}
   for(const h of DV.kanyon45?.dokun||[])if(h.o.visible&&abs(h.m-m)<46){h.kure||(h.kure=new T.Box3().setFromObject(h.o).getBoundingSphere(new T.Sphere()));bak(h.kure,h,'canli',.55)}
   for(const h of yolda)if(h.o.visible){h.kure.center.copy(h.o.position);h.kure.center.y+=h.y0;bak(h.kure,h,h.tur,1)}
   if(!kim)return false;
   if(kim.hedef.vur)kim.hedef.vur(en);
   else kim.hedef.vurT=D.t;
   if(kim.tur==='canli'){F.puf(en,18,0xffe27a,1.2);ic('gidikSes',.5,{hiz:1.25,ara:.6})}
   else tepki(F,kim.tur,en,kim.boy);
   DV.olay('susDokun45',{tur:kim.tur});return true
 }
 return {dokun}
}

/* ---------- YOL DIŞI ----------
   Otların, kumun içinde koşmak yavaşlatır ve hışırdar; kovalayan o sırada sokulur. */
function disari(r){
 if(r.surf||r.ride>0||r.hava||r.salGuc||r.dur||r.intro||r.bitti||r.final)return 0;
 if(B?r.m<14||r.m>338&&r.m<520||r.m>1144&&r.m<1168||r.m>1255:r.m<14||r.m>925&&r.m<941||r.m>1245)return 0;
 return S(2.75,3.35,abs(r.d))
}
function yolDisi(F){
 const p=new T.Vector3();let son=0,ses=0;
 return function(r,dt){
   const d=r.dis=disari(r);
   if(d<.5){r.disT=0;return}
   const ilk=!r.disT;r.disT=(r.disT||0)+dt;
   if(abs(r.v)<.6)return;
   if(ilk&&r.t-(r.disSoz||-9)>5){r.disSoz=r.t;ic('yaprak',B?.62:.4,{hiz:B?1.1:.8});DV.yuz?.iste?.(r.t%2<1?'odak':'sasirma',.8,1)}
   if((son-=dt)<0){
     son=.13;p.set(O.x+.3*sin(r.t*21),O.yer+.16,O.z+.1);
     const i=Math.floor(r.t*7.7)%3;
     F.puf(p,B?4:5,B?[0x7fdc4a,0xc8f26a,0x3fae4e][i]:[0xf6d3a0,0xe8b06f,0xfff0cf][i],B?.62:.55,B?1.1:1.25)
   }
   if((ses-=dt)<0){ses=.27;ic('ot',B?.62:.34,{hiz:B?1.05:.72});}
 }
}

/* ---------- 5. BÖLÜMÜN YOLU ----------
   Kemik kütük (üstünden atlanır), su birikintisi (şıp şıp) ve yuvarlanan çalı topu (yoldan geçer). */
const yolda=[];
const YOL5={
 kemik:[60,170,543,744,1043],
 su:[29,140,526,772,1019],
 cali:[85,188,712,824,1064]
};
function yol5(ctx,F,can){
 const g=F.grup(F.g),mal=DV.diyar45.boyali(DV.goruntu.hazirla(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{cizgi:1}),.3);
 let p=[],n=[],c=[];const v=new T.Vector3(),q=new T.Color(),nm=new T.Matrix3();
 function kat(geo,mat,renk){
   const s=geo.index?geo.toNonIndexed():geo,a=s.attributes;nm.getNormalMatrix(mat);
   for(let i=0;i<a.position.count;i++){
     v.fromBufferAttribute(a.position,i);const y=v.y,x=v.x;q.setHex(typeof renk==='function'?renk(v,i):renk);
     v.applyMatrix4(mat);p.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);c.push(q.r,q.g,q.b)
   }
 }
 function bitir(ad){
   const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));
   p=[];n=[];c=[];o.name=ad;return o
 }
 const mt=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
 // Kocaman eski kemik: iki ucu boğumlu, gövdesi hafif kavisli, güneşten çatlamış.
 const boy=2.3,prof=[];
 for(let i=0;i<=22;i++){const u=i/22*2-1;prof.push(new T.Vector2(.27+.15*Math.pow(abs(u),3)+.014*sin(i*2.3),u*boy))}
 const govde=new T.LatheGeometry(prof,14);{const a=govde.attributes.position;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)+.16*(1-Math.pow(a.getY(i)/boy,2)));govde.computeVertexNormals()}
 kat(govde,mt(0,0,0,0,0,PI/2),(w,i)=>{const h=Math.floor((w.y+4)*4.3+.8*sin(w.z*9));return abs(w.y)>1.95?0xf2b866:h%7===0?0xb9713a:h%3===0?0xffd58a:0xffe9b8});
 const top=new T.IcosahedronGeometry(1,2);
 for(const s of [-1,1])for(const k of [-1,1])kat(top,mt(s*(boy+.12),.06*k,.32*k,.2,0,.3*s,.46,.41,.42),(w)=>w.y<-.3?0xc57f3d:w.x*s>.55?0xffc777:0xffe6b0);
 const kemikG=bitir('Yoldaki dev kemik');
 // Çalı topu: iç içe dallar, üstünde birkaç sarı çiçek.
 for(let i=0;i<17;i++){const r=.5+.17*((i*37%10)/10);kat(new T.TorusGeometry(r,.036,5,13,TAU*(.62+.03*(i%6))),mt(.05*sin(i*3),.05*cos(i*5),0,i*1.13,i*2.17,i*.71),i%3===0?0xb8713a:i%3===1?0xe09c52:0xf6c67c)}
 kat(new T.IcosahedronGeometry(.42,1),mt(0,0,0),(w,i)=>Math.floor(i/3)%2?0xa5622f:0xc17a3d);
 for(let i=0;i<7;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/7),R=.63;kat(top,mt(R*sin(b)*cos(a),R*cos(b),R*sin(b)*sin(a),0,0,0,.095),i%2?0xffd93b:0xff8a5c)}
 const caliG=bitir('Yuvarlanan çalı topu');
 // Su birikintisi: ıslak kıyı, köpük, derinleşen turkuaz, fırça darbesi gibi parlak dalgalar; çevresinde taşlar ve filizler.
 {const N=40,halka=[[1.2,.012,0x9a5a34],[1.06,.02,0xc98a52],[1.0,.03,0xf4fff6],[.93,.034,0x9ff3ea],[.74,.036,0x45d3da],[.42,.037,0x1fa9cf],[0,.037,0x1a8fc4]];
  const r=(a,k)=>k*(1+.12*sin(a*3+.6)+.07*sin(a*5+1)+.03*sin(a*9));
  const nok=(j,i)=>{const a=i/N*TAU,k=r(a,halka[j][0]);return [1.75*k*cos(a),halka[j][1],1.12*k*sin(a),halka[j][2]]};
  const uc=(w)=>{p.push(w[0],w[1],w[2]);n.push(0,1,0);q.setHex(w[3]);c.push(q.r,q.g,q.b)};
  for(let j=0;j<6;j++)for(let i=0;i<N;i++)for(const [J,I] of [[j,i],[j+1,i],[j,i+1],[j+1,i],[j+1,i+1],[j,i+1]])uc(nok(J,I));
  for(const [x,z,en,a0] of [[-.55,-.34,.62,.1],[.42,-.1,.5,-.2],[-.2,.3,.7,.05],[.75,.38,.34,.3],[-1.0,.12,.3,-.3]])for(let i=0;i<8;i++){
   const f=t=>{const u=t/8*2-1;return [x+en*u,z+.05*sin(u*4)+a0*u*.3,.045*(1-u*u)]},A=f(i),C=f(i+1);
   const t4=[[A[0],.045,A[1]-A[2]],[A[0],.045,A[1]+A[2]],[C[0],.045,C[1]-C[2]],[C[0],.045,C[1]+C[2]]].map(k=>[...k,0xeafffb]);for(const k of [0,1,2,1,3,2])uc(t4[k])}
  for(let i=0;i<15;i++){const a=i*2.399,k=r(a,1.17+.07*sin(i*4)),b=.09+.085*abs(sin(i*2.7));kat(new T.IcosahedronGeometry(1,1),mt(1.75*k*cos(a),b*.35,1.12*k*sin(a),i,i*2,0,b*1.35,b*.8,b),[0xd98a5a,0xb55f58,0xf3bd7e,0x8d5a7c][i%4])}
  for(let i=0;i<5;i++){const a=[.5,.75,2.7,3.0,5.3][i],k=r(a,1.2);for(let j=0;j<4;j++)kat(new T.ConeGeometry(.045,.42+.13*(j%3),4),mt(1.75*k*cos(a)+.07*(j-1.5),.2,1.12*k*sin(a),.25*sin(j*2),j,.32*(j-1.5)),j%2?0x3fb768:0x8fdc5a)}
 }
 const suG=bitir('Yoldaki su birikintisi');
 const suM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});DV.goruntu.hazirla(suM,{cizgi:.5,lekesiz:true});
 function ekle(tur,geo,m,d,y0,yari){
   const o=new T.Mesh(geo,tur==='su'?suM:mal);o.name=geo.name;o.castShadow=tur!=='su';o.receiveShadow=true;o.visible=false;o.rotation.order='YXZ';g.add(o);
   const h={o,m,d,tur:tur==='su'?'suBirik':tur==='kemik'?'tas':'yaprak',cins:tur,y0,kure:new T.Sphere(new T.Vector3(),yari),t0:-1,vurT:-9,n:0,gecti:0};
   h.vur=()=>{h.vurT=D.t};yolda.push(h);return h
 }
 YOL5.kemik.forEach((m,i)=>ekle('kemik',kemikG,m,0,.3,1.3));
 YOL5.su.forEach((m,i)=>ekle('su',suG,m,[.5,-.7,.6,-.5,.7,-.6][i],.1,1.4));
 YOL5.cali.forEach((m,i)=>ekle('cali',caliG,m,i%2?1:-1,.1,.8));
 const w=new T.Vector3();
 function sifirla(){for(const h of yolda){h.t0=h.vurT=-9;h.gecti=h.dev=h.degdi=0;h.sicT=-9;h.o.visible=false}}
 sifirla();DV.on('sifirla',sifirla);
 const topla=(h,R)=>{const u=D.t-h.vurT;return u>=0&&u<1.1?R*abs(sin(u*PI/.55))*(1-u/1.1):0};
 return function(dt,r){
   const m=r.m,t=r.t;
   for(const h of yolda){
     const k=h.m-m,o=h.o;o.visible=k<62&&k>-26&&!r.final;if(!o.visible)continue;
     const q0=S(62,50,k);
     if(h.cins==='kemik'){
       // Feza kendiliğinden atlar; Spinozor basınca kemik hoplayıp döner.
       if(!h.gecti&&k>0&&k<max(.75,r.v*.33)&&r.v>.4&&!r.hop&&!r.hava&&!r.surf){h.gecti=1;r.hop=t;ic('zipla',.57);DV.yuz?.iste?.('gulme',.8,1)}
       const sp=can.spino;if(!h.dev&&h.gecti&&sp?.grup.visible&&-sp.grup.position.z>h.m-1.3){h.dev=1;h.sicT=t;Y.dunya(h.m,0,w);w.y+=.3;F.puf(w,22,0xf2cf98,1.4);ic('odun',.8,{hiz:.7});ic('dev',.6)}
       const u=t-h.sicT,z=u>=0&&u<1.2?S(0,1.2,u):h.dev?1:0;
       Y.dunya(h.m,0,o.position);o.position.y+=.33+(z>0&&z<1?1.1*sin(PI*z):0)+topla(h,.3);
       o.rotation.set(TAU*z,.13*sin(h.m)+.5*z,0);o.scale.setScalar(max(.01,q0))
     }else if(h.cins==='su'){
       Y.dunya(h.m,h.d,o.position);o.rotation.set(0,h.m,0);const e=Math.atan((Y.yukseklik(o.position.x,o.position.z-1)-Y.yukseklik(o.position.x,o.position.z+1))/2);
       o.rotation.set(e,0,0);const y=D.t-min(D.t,max(h.vurT,-9)),dal=y<1?.09*sin(y*16)*(1-y):0;
       o.scale.set(q0*(1+dal),1,q0*(1-dal));o.position.y+=.015;
       if(h.vurT>0&&h.son!==h.vurT){h.son=h.vurT;w.copy(o.position);w.y+=.1;F.puf(w,20,0x9df2ff,1.3);ic('su',.8)}
       if(abs(k)<1.05&&abs(r.d-h.d)<1.9&&!r.hop&&abs(r.v)>.6&&t-(h.sip||-9)>.17){
         h.sip=t;w.set(O.x,O.yer+.12,O.z);F.puf(w,13,h.n++%2?0xffffff:0x86ecff,1.05,.9);ic('su',.7,{hiz:1.15,ara:.12});
         if(!h.gecti){h.gecti=1;h.vurT=h.son=D.t;DV.yuz?.iste?.('kahkaha',.9,1.3);ic('gidikSes',.42,{ara:2})}
       }
       const sp=can.spino;if(!h.dev&&h.gecti&&sp?.grup.visible&&-sp.grup.position.z>h.m-.6){h.dev=1;h.vurT=h.son=D.t;w.copy(o.position);w.y+=.2;F.puf(w,42,0xa9f5ff,2.1,1.3);ic('devsu',.9)}
     }else{
       // Rüzgâr çalı topunu Feza'nın birkaç adım önünden karşıya geçirir.
       if(h.t0<0&&k<19&&k>0&&r.v>.4){h.t0=t;ic('yaprak',.4,{hiz:1.2})}
       const u=h.t0<0?0:t-h.t0,yol=h.d*(-8.2+3.9*u);
       if(abs(yol)>13&&u>1){o.visible=false;continue}
       Y.dunya(h.m-.25*u,yol,o.position);
       const zip=.62*abs(sin(u*3.4)),carp=t-h.sicT;
       if(!h.degdi&&Math.hypot(o.position.x-O.x,o.position.z-O.z)<1.05){h.degdi=1;h.sicT=t;F.puf(o.position,20,0xe3ab62,1.2);ic('zipla',.6,{hiz:.9});ic('gidikSes',.45,{ara:2});DV.yuz?.iste?.('kahkaha',.9,1.3)}
       o.position.y+=.66+zip+topla(h,1.2)+(carp>=0&&carp<1.1?2.1*sin(PI*carp/1.1):0);
       o.rotation.set(.4*sin(u),0,-h.d*(u*5.6+.3));o.scale.setScalar(max(.01,q0)*(1+.05*sin(u*9)));
       if(h.t0>0&&(h.toz=(h.toz||0)-dt)<0){h.toz=.16;w.copy(o.position);w.y-=.5;F.puf(w,2,0xf2cf98,.5)}
     }
   }
 }
}
DV.canlilik45={sesci,suscu,yolDisi,disari,yol5};
})();
