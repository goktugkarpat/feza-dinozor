/* Bilmecelerde Feza ve dinozorlar da oynar; Zırhlı'nın yolunda kuyrukla sallanan meyve ağaçları ve çiçekli dallar; 4. bölümün kapı kutlaması. */
(function(){
'use strict';
const T=THREE,D=DV.durum,O=D.oyuncu,B=DV.bolum===4,Y=DV.yol,K=DV.kis,S=DV.yum,mix=DV.kar;
const {PI,sin,cos,abs,min,max}=Math,TAU=2*PI;
const ic=(ad,k,o)=>DV.ses.cal(ad,Object.assign({yol:'ic',kaz:k,ara:.08},o));
const UC=['kizil','fistik','boncuk'];

/* ---------- BİLMECE ----------
   Feza dokunulan taşın arkasına koşar, zıplayıp iki eliyle basar; yüzü bize dönüktür.
   4: her taşın arkasında bir kardeş. 5: Spinozor kristallerle birlikte şarkı söyler. */
function bilmece(F,can,aktor,ses){
 const yon=new T.Vector3(),ust=[0,1,2].map(()=>new T.Vector3()),taş=[0,1,2].map(()=>new T.Vector3()),elR=new T.Vector3(),elL=new T.Vector3(),w=new T.Vector3();
 let s=null,ara=1.9;const cagri=[];
 DV.on('oymaVur',e=>{if(s)cagri.push(e)});
 const arka=(n,u,c,yan=0)=>c.set(taş[n].x+yon.x*u+yon.z*-yan,0,taş[n].z+yon.z*u+yon.x*yan);
 function basla(r){
  s={r,t:0,m0:r.m,x:O.x,z:O.z,yon:O.yon,hop:-9,hedef:-1,vur:null,hazir:false,yol:[],bak:null,sevin:[-9,-9,-9],huy:[-9,-9,-9],koro:-9,yanlis:-9,son:0,k:UC.map(()=>null),hiz:0};
  cagri.length=0;r.sahnePoz=s.poz={}
 }
 function yerler(){ // taşlar kadraja göre dizilir; yerleri belli olunca herkes onlara gelir
  const q=DV.oyma45.taslar?.();if(!q)return false;
  const c=DV.ctx.kamera.position;
  for(let i=0;i<3;i++){taş[i].copy(q[i].yer);ust[i].copy(q[i].yer);ust[i].y+=q[i].boy*.36}
  yon.set(taş[1].x-c.x,0,taş[1].z-c.z).normalize();ara=Math.hypot(taş[2].x-taş[0].x,taş[2].z-taş[0].z)/2;return true
 }
 // Taşın tepesi: madalyonun kasnağı ya da kristalin üstü; taş küçülürken Feza da onunla iner.
 function tepe(n,c){
  const q=DV.oyma45.taslar?.()?.[n];c.set(taş[n].x,Y.yukseklik(taş[n].x,taş[n].z),taş[n].z);
  if(q&&q.kok.parent.visible){const k=q.kok.scale.x;c.y=q.kok.position.y+k*(B?1.9:q.tus.position.y+.43);c.x-=yon.x*-.04;c.z-=yon.z*-.04}return c
 }
 function feza(dt){
  const r=s.r,f=s,kam=DV.ctx.kamera.position,bitti=!!s.sevinc;
  // Yerden koşup ilk taşın yanına gelir, sonra taştan taşa sekerek gider.
  if(f.yer===undefined){f.yer=-1;f.y=O.y}
  if(f.yer<0&&!f.uc){
   arka(0,.1,w,-1.15);const dx=w.x-f.x,dz=w.z-f.z,u=Math.hypot(dx,dz),yol=min(u,4.4*dt);f.hiz=u>.05?4.4:0;
   if(u>1e-3){f.x+=dx/u*yol;f.z+=dz/u*yol}f.y=Y.yukseklik(f.x,f.z);
   if(u<.12)f.sira=[f.vur?f.vur.n:0]
  }
  if(!f.uc&&!bitti&&f.t-(f.kon||-9)>.05&&(f.yer>=0||f.sira)){
   let h=f.sira?.length?f.sira.shift():f.vur?f.vur.n:f.yer===0&&!f.oyn?1:-1;if(f.sira&&!f.sira.length&&f.yer>=0)f.sira=null;
   if(h>=0){const uz=f.yer<0?1:abs(h-f.yer);f.uc={h,t:f.t,T:uz>1?.42:.34,x:f.x,y:f.y,z:f.z,yuk:uz?.5+.16*uz:.42,bas:f.vur&&f.vur.n===h?f.vur:null};if(f.uc.bas){f.vur=null;f.oyn=1}f.sira=null;ic('zipla',.38,{hiz:1.12})}
  }
  let zip=false,y=Math.atan2(kam.x-f.x,kam.z-f.z);
  if(f.uc){
   const q=K((f.t-f.uc.t)/f.uc.T,0,1);tepe(f.uc.h,w);zip=true;f.hiz=0;
   f.x=mix(f.uc.x,w.x,q);f.z=mix(f.uc.z,w.z,q);f.y=mix(f.uc.y,w.y,q)+4*f.uc.yuk*q*(1-q);
   if(q>=1){const e=f.uc.bas;f.yer=f.uc.h;f.uc=null;f.kon=f.t;w.y+=.05;F.puf(w,e?10:5,e?.dogru?0:0xf3e2b0,.8,.7);ic('kon',.45);if(e)DV.yuz?.iste?.(e.dogru?'kahkaha':'sasirma',1,1.1)}
  }else if(f.yer>=0&&!bitti){tepe(f.yer,w);f.x=w.x;f.z=w.z;f.y=w.y}
  else if(f.yer<0&&f.hiz>1){arka(0,.1,w,-1.15);y=Math.atan2(w.x-f.x,w.z-f.z)}
  if(bitti){ // taşlar kaybolunca yere iner, sevinir, sonra yola döner
   const yy=Y.yukseklik(f.x,f.z);f.y=max(yy,f.y-3.4*dt);zip=f.y>yy+.05;if(r.sonra<(B?1.5:.4))y=Y.yon(-f.z)
  }
  f.yon+=K(DV.aciFark(f.yon,y)*(1-Math.exp(-13*dt)),-13*dt,13*dt);
  // Taşın üstünde dizlerinden yaylanır, yanlışta sallanır.
  const ge=f.t-(f.kon||-9),yay=f.yer>=0&&!f.uc?-.05*sin(PI*K(ge/.22,0,1))+.035*abs(sin(f.t*(bitti?9:5.2)))*S(.2,.5,ge):0;
  f.poz.yat=f.t-s.yanlis<.9&&f.t>s.yanlis?.16*sin((f.t-s.yanlis)*15)*(1-(f.t-s.yanlis)/.9):0;
  const m=-f.z;O.x=f.x;O.z=f.z;O.yer=Y.yukseklik(f.x,f.z);O.y=f.y+yay;O.yon=f.yon;O.m=m;O.d=f.x-Y.egri(m);O.hiz=f.hiz;
  O.hal=zip?'zipla':f.hiz>2?'kos':'dur';if(zip)O.sure=.4;
  r.yon=r.sonCizimYon=f.yon
 }
 // Kardeşler: sırayla koşup gelir, kendi taşına basılınca hoplar; yanlışta silkelenir.
 function kardes(i,dt){
  const r=s.r,k=s.k[i]||(s.k[i]={x:0,z:0,yon:0,hiz:0,g:0}),ad=UC[i],yer=[1,0,2][i],bas=.15+.28*i,u=K((s.t-bas)/1.25,0,1);
  arka(1,[3.3,.35,.35][i],w,ara*[-2.0,-1.78,1.74][i]);
  const kx=-yon.z,kz=yon.x,taraf=i===2?1:-1,e=1-(1-u)*(1-u),uz=(1-e)*8.5;
  let x=w.x+kx*taraf*uz+yon.x*uz*.35,z=w.z+kz*taraf*uz+yon.z*uz*.35,hiz=13.6*(1-u)*(u<1&&u>0),a;
  if(s.gidis){ // kapı açılınca yolun iki yanına çekilir, Feza'yı alkışlar
   const q=S(.1+.12*i,1.25+.12*i,s.t-s.gidis),m=-z,d=x-Y.egri(m),hd=[3.7,-3.7,3.3][i],hm=m+[2.6,.4,-.7][i];
   const M=mix(m,hm,q),Dd=mix(d,hd,q);Y.dunya(M,Dd,w);hiz=q>0&&q<1?3.4*sin(PI*q)+.3:0;x=w.x;z=w.z
  }
  const ox=k.g?x-k.x:0,oz=k.g?z-k.z:0;
  if(hiz>1.1&&k.g)a=Math.atan2(-ox,-oz);else{const c=s.gidis?O:DV.ctx.kamera.position;a=Math.atan2(-(c.x-x),-(c.z-z))}
  if(!k.g)k.yon=a;k.yon+=K(DV.aciFark(k.yon,a)*(1-Math.exp(-9*dt)),-8*dt,8*dt);k.x=x;k.z=z;k.g=1;
  const se=s.t-s.sevin[i],hu=s.t-s.huy[i],kut=r.kapi&&s.t-s.sevinc<2.4;
  let poz=u<1?'normal':'bak',h=0;
  if(se<.95){poz=se<.55?'zipla':'mutlu';h=.62*sin(PI*K(se/.55,0,1))}
  else if(hu<1.25)poz='silkin';
  else if(kut||s.gidis){poz='alkis';h=.22*abs(sin(s.t*7.5+i))}
  else if(s.t-s.yanlis<1.1)poz='sasir';
  else if(u>=1)h=.05*abs(sin(s.t*3.1+i*1.9));
  const m=-z;aktor(ad,m,x-Y.egri(m),hiz,k.yon,poz,h,1,s.gidis?null:hu<1.25?DV.ctx.kamera.position:s.bakN?s.bakN:null)
 }
 function dev(dt){
  const r=s.r,k=s.k[0]||(s.k[0]={yon:0,g:0}),u=K((s.t-.1)/2.5,0,1),e=u*u*(3-2*u);
  const m1=-(taş[1].z+yon.z*8.3),d1=-.9;let m=mix(m1+17,m1,e),d=mix(1.4,d1,e),hiz=17/2.5*6*u*(1-u)/1.5;
  let a=null;
  if(s.gidis){const q=S(.05,1.5,s.t-s.gidis);d=mix(d1,6.1,q);m=m1+1.3*q;hiz=q>0&&q<1?3.2:0;a=q>0&&q<.92?-PI/2:null}
  Y.dunya(m,d,w);if(a===null){const c=s.gidis?O:DV.ctx.kamera.position;a=Math.atan2(-(c.x-w.x),-(c.z-w.z))}
  if(!k.g){k.yon=a;k.g=1}k.yon+=K(DV.aciFark(k.yon,a)*(1-Math.exp(-4.5*dt)),-3.2*dt,3.2*dt);
  const ks=s.t-s.koro,ya=s.t-s.yanlis,sal=u>=1&&!s.gidis?1:0;
  const poz=ya<1.4?'sakar':ks<.9||r.kapi?'mutlu':'bak';
  const p=aktor('spino',m,d,hiz,k.yon,poz,sal*.09*abs(sin(s.t*2.6)),1,s.gidis?null:s.bakN||null);
  p.grup.rotation.z=sal*.045*sin(s.t*2.6)+(ks<.7?.05*sin(PI*ks/.7)*(s.koroN-1):0);p.grup.updateMatrixWorld(true)
 }
 const NOTA=[1.5,1.9,2.4];
 function olaylar(){
  while(cagri.length){
   const e=cagri.shift(),n=e.n;
   if(!e.dinle){s.vur={n,dogru:e.dogru}}
   s.bakN=taş[n];
   if(B){
    const i=[1,0,2][n];
    if(e.dogru){s.sevin[i]=s.t+.22;ic('sevin',.42,{hiz:[.72,1.08,.88][i],gecik:.25});can[UC[i]].soyle?.(.7,.25)}
    else{s.huy[i]=s.t+.2;s.yanlis=s.t+.2;ic('mirilti',.55,{hiz:[1.2,1.8,1.5][i],gecik:.25})}
   }else if(e.dogru){s.koro=s.t+.12;s.koroN=n;ic('mirilti',.75,{hiz:NOTA[n]*.62,gecik:.12});can.spino.soyle?.(.72,.12)}
   else{s.yanlis=s.t+.15;ic('homur',.5,{hiz:1.5,gecik:.2});can.spino.soyle?.(.9,.2)}
  }
 }
 function adim(dt,r){
  const etkin=r.dur==='kapi'||r.dur==='ses';
  if(s&&s.r!==r)s=null;
  if(etkin&&!s)basla(r);
  if(!s)return;
  s.t+=dt;
  if(!s.hazir){if(!yerler())return;s.hazir=true;s.t=0;}
  olaylar();
  if(r.kapi&&!s.sevinc&&r.sonra>0){s.sevinc=s.t;ic('sevin',.5);if(B)for(let i=0;i<3;i++)can[UC[i]].soyle?.(.8,.1*i);w.set(O.x,O.y+1.5,O.z);F.kalp(w,5)}
  if(s.sevinc&&!s.gidis&&(r.sonra<(B?1.35:.45)||s.son))s.gidis=s.t;
  if(B&&etkin&&!r.oyma&&r.bek>2.3&&r.bek-dt<=2.3)ses('kapi2',true);
  r.bilmece=1;
  if(etkin&&!s.son)feza(dt);
  if(B)for(let i=0;i<3;i++)kardes(i,dt);else dev(dt);
  // Kamera hepsini geçince sahne kapanır.
  if(s.son&&r.m>s.m0+(B?21:27)){s=null;r.bilmece=0}
 }
 // Durak biterken Feza bulunduğu yerden koşmaya devam eder.
 function birak(r){
  if(!s||s.son||!s.hazir){if(r.sahnePoz===s?.poz)r.sahnePoz=null;return}
  s.son=1;r.sahnePoz=null;r.m=K(-s.z,s.m0,s.m0+6);r.d=K(s.x-Y.egri(r.m),-3.4,3.4);r.uzak=max(r.uzak,r.m);r.alt=r.m
 }
 return {adim,birak,sifirla(){s=null;cagri.length=0}}
}

/* ---------- ZIRHLI'NIN YOLU ---------- */
const AGAC=[[766,3.9],[833,-3.9],[896,3.9]],DAL=[788,858,916,946];
function parcaci(){
 let p=[],n=[],c=[];const v=new T.Vector3(),q=new T.Color(),nm=new T.Matrix3();
 return {
  kat(geo,mat,renk){const s=geo.index?geo.toNonIndexed():geo,a=s.attributes;nm.getNormalMatrix(mat);
   for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i);q.setHex(typeof renk==='function'?renk(v,i):renk);v.applyMatrix4(mat);p.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);c.push(q.r,q.g,q.b)}},
  bitir(ad){const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));p=[];n=[];c=[];o.name=ad;return o}
 }
}
const mt=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function zirhYolu(F,can,ses){
 const g=F.grup(F.g),mal=DV.diyar45.boyali(DV.goruntu.hazirla(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{cizgi:1}),.3),P=parcaci(),w=new T.Vector3();
 const top=new T.IcosahedronGeometry(1,2),kaba=new T.IcosahedronGeometry(1,1),ufak=new T.IcosahedronGeometry(1,0);
 // Gövde: kıvrık, damarlı; taç ayrı parça ki sallansın.
 {const eg=new T.CatmullRomCurve3([[0,-.2,0],[.12,.8,.05],[-.1,1.7,-.04],[.05,2.7,0]].map(a=>new T.Vector3(...a))),t=new T.TubeGeometry(eg,14,.27,11);
  const a=t.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),k=1+.75*Math.pow(max(0,1-y/1.1),2);const m=eg.getPoint(K((y+.2)/2.9,0,1));a.setXYZ(i,m.x+(a.getX(i)-m.x)*k,y,m.z+(a.getZ(i)-m.z)*k)}t.computeVertexNormals();
  P.kat(t,mt(0,0,0),(v,i)=>[0x8c4a2c,0xa65c34,0x7a3d29,0xbc7040][(Math.floor(i/3)*7+Math.floor(v.y*5))%4]);
  for(let i=0;i<5;i++){const u=i*1.26;P.kat(kaba,mt(.52*cos(u),.02,.52*sin(u),0,-u,0,.3,.16,.17),i%2?0x8c4a2c:0xa65c34)}}
 const govdeG=P.bitir('Meyve ağacı gövdesi');
 const cr=new T.Color(),cy=new T.Color(),YAPRAK=[0x2f9d4d,0x46b84e,0x79d154,0xb2e85a];
 for(const [x,y,z,r] of [[0,.55,0,.98],[-.72,.25,.2,.68],[.7,.3,-.12,.72],[.1,.3,.7,.66],[-.1,.25,-.7,.66],[.3,1.15,.1,.6],[-.38,1.0,-.1,.58]]){
  const b=new T.SphereGeometry(1,18,12),a=b.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Q=a.getY(i),Z=a.getZ(i),k=1+.035*sin(X*3.4+x*9)*sin(Q*3.1+1)+.02*sin(Z*4+y*5);a.setXYZ(i,X*k,Q*k*.86,Z*k)}b.computeVertexNormals();
  P.kat(b,mt(x,y,z,0,x*3,0,r),v=>{const q=K((v.y*.5+.85)*1.7,0,2.999),i=Math.floor(q);return cr.setHex(YAPRAK[i]).lerp(cy.setHex(YAPRAK[i+1]),q-i).getHex()})}
 for(let i=0;i<14;i++){const a=i*2.4,b=Math.acos(1-1.7*(i+.5)/14);P.kat(kaba,mt(1.12*sin(b)*cos(a),.55+.95*cos(b),1.12*sin(b)*sin(a),0,0,0,.05),i%2?0xffd6ec:0xfff3a8)}
 const tacG=P.bitir('Meyve ağacı tacı');
 P.kat(top,mt(0,0,0,0,0,0,.21,.19,.21),v=>v.y>.55?0xffc04a:v.x+v.y*.5>.35?0xff8a5a:0xf2473f);P.kat(new T.CylinderGeometry(.018,.026,.13,5),mt(0,.22,0,.2),0x7a4326);P.kat(kaba,mt(.09,.25,0,0,0,-.4,.1,.025,.05),0x58c04c);
 // Taç tek yuvarlak gövde gibi ışık alsın: topların köşesi, dikişi belli olmasın.
 {const a=tacG.attributes.position,b=tacG.attributes.normal,n=new T.Vector3(),o=new T.Vector3();for(let i=0;i<a.count;i++){o.fromBufferAttribute(a,i);o.y-=.35;o.normalize();n.fromBufferAttribute(b,i).multiplyScalar(.85).addScaledVector(o,.35).normalize();b.setXYZ(i,n.x,n.y,n.z)}}
 const tacM=DV.diyar45.yaprakli(DV.goruntu.hazirla(new T.MeshLambertMaterial({vertexColors:true}),{cizgi:1,tarama:false,lekesiz:true}),2.5);
 const meyveG=P.bitir('Sulu meyve');
 const N=8,agaclar=AGAC.map(([m,d],k)=>{const o=F.grup(g),gv=new T.Mesh(govdeG,mal),tc=new T.Mesh(tacG,tacM);gv.castShadow=tc.castShadow=gv.receiveShadow=true;tc.receiveShadow=false;tc.position.y=2.55;tc.scale.setScalar(1.18);o.add(gv,tc);o.visible=false;
  return {m,d,k,o,tc,t0:-9,vur:false,mey:Array.from({length:N},(_,i)=>{const a=i*2.4+k,r=.75+.35*((i*37%10)/10);return {x:r*cos(a),y:2.15+.5*((i*53%10)/10),z:r*sin(a),g:.05*i+.1*((i*29%10)/10),yx:.6*sin(i*3.1),yz:.8*cos(i*2.3)}})}});
 const mey=new T.InstancedMesh(meyveG,mal,N*AGAC.length),ob=new T.Object3D();mey.castShadow=true;mey.frustumCulled=false;mey.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(mey);
 // Çiçekli dal: iki yandan yükselip yolun üstünde birleşir, çiçek salkımları sarkar.
 {const eg=new T.CatmullRomCurve3([[-5,-.3,.1],[-4.5,1.7,0],[-3.1,3.5,-.1],[-1,4.35,.05],[1.2,4.3,0],[3.2,3.4,.1],[4.55,1.6,0],[5,-.3,-.1]].map(a=>new T.Vector3(...a))),t=new T.TubeGeometry(eg,54,.17,8);
  P.kat(t,mt(0,0,0),(v,i)=>[0x91502f,0xad6a3b,0x7c4330][(Math.floor(i/3)+Math.floor(v.x*4))%3===0?0:Math.floor(i/6)%2+1]);
  for(let i=0;i<62;i++){const u=(i+.5)/62,m=eg.getPoint(u),a=i*2.4;P.kat(kaba,mt(m.x+.2*cos(a),m.y+.14+.14*sin(a),m.z+.24*sin(a),a,.3,a*.7,.3,.055,.15),YAPRAK[i%4])}
  for(let i=0;i<26;i++){const u=.1+.8*(i+.5)/26,m=eg.getPoint(u),a=i*1.9,x=m.x+.1*cos(a),y=m.y+.22,z=m.z+.24*sin(a);for(let j=0;j<5;j++)P.kat(kaba,mt(x+.1*cos(j*1.257),y+.1*sin(j*1.257),z,0,0,j*1.257,.085,.055,.035),[0xff86bb,0xffc34f,0xb58bff][i%3]);P.kat(kaba,mt(x,y,z+.03,0,0,0,.05),0xfff4b0)}}
 const dalG=P.bitir('Çiçekli dal');
 for(let k=0;k<7;k++){const x=(k-3)*.62,L=[.75,1.0,1.22,1.32,1.2,1.02,.72][k];P.kat(new T.CylinderGeometry(.016,.016,L,4),mt(x,-L/2,0),0x4fae4a);
  for(let i=0;i<8;i++){const u=(i+1)/8;for(let j=0;j<4;j++)P.kat(ufak,mt(x+.095*(1.15-u)*cos(j*1.57+i),-L*u,.095*(1.15-u)*sin(j*1.57+i),0,j,.4,.085*(1.25-.6*u),.06,.05),[[0xff7fb6,0xffb6d6],[0xffc64a,0xffe58c],[0xa985ff,0xd3bcff]][k%3][(i+j)%2])}}
 const salG=P.bitir('Sarkan çiçekler');
 for(let j=0;j<6;j++)P.kat(kaba,mt(.1*cos(j*TAU/6),0,.1*sin(j*TAU/6),0,-j*TAU/6,.2,.085,.03,.055),j%2?0xff8fc2:0xffb8da);P.kat(kaba,mt(0,.02,0,0,0,0,.055,.045,.055),0xffe066);
 const tek=new T.Mesh(P.bitir('Saçtaki çiçek'),mal);tek.visible=false;g.add(tek);
 const dallar=DAL.map(m=>{const o=F.grup(g),a=new T.Mesh(dalG,mal),b=new T.Mesh(salG,mal);a.castShadow=true;b.position.y=4.28;o.add(a,b);o.visible=false;return {m,o,b,t0:-9}});
 let R0=null,sacT=-9,egik=false;
 const poz={egim:0};
 function sifirla(){for(const a of agaclar){a.vur=false;a.t0=-9}for(const d of dallar)d.t0=-9;sacT=-9;tek.visible=false}
 function hoppa(r){const u=r.hoppaT?K((r.t-r.hoppaT)/.58,0,1):1;return u<1?.42*sin(PI*u):0}
 function zipla(r){ // sırttayken dokununca Zırhlı hoplar
  if(!(r.ride>.95)||r.dur||r.hoppaT&&r.t-r.hoppaT<.85||r.kuyG)return false;
  r.hoppaT=r.t;ic('zipla',.55,{hiz:.72});ic('homur',.4,{hiz:1.45});can.ankilo.soyle?.(.5,.05);DV.yuz?.iste?.('kahkaha',1,1.2);return true
 }
 function adim(dt,r){
  if(r!==R0){R0=r;sifirla()}
  const m=r.m,t=r.t;let j=0;r.kuyG=0;
  if(r.hoppaT&&t-r.hoppaT>=.58&&t-dt-r.hoppaT<.58){Y.dunya(m,0,w);w.y+=.1;F.puf(w,16,0xf2d9a0,1.2);ic('dev',.45,{hiz:1.3});ic('gidikSes',.4,{ara:2})}
  for(const a of agaclar){
   const k=a.m-m;a.o.visible=k<66&&k>-26;if(!a.o.visible)continue;
   Y.dunya(a.m,a.d,a.o.position);a.o.scale.setScalar(max(.01,S(66,54,k)*S(3.2,5.4,Math.hypot(a.o.position.x-DV.ctx.kamera.position.x,a.o.position.z-DV.ctx.kamera.position.z))));a.o.rotation.y=a.k*2;
   // Kuyruk gövdeye değince taç titrer, meyveler dökülür; yakındaki küçükler hoplar.
   if(!a.vur&&r.ride>.95&&k<-.55){a.vur=true;a.t0=t+.3;ic('yukselRuzgar',.3,{hiz:1.5});can.ankilo.soyle?.(.6,0)}
   const q=t-a.t0;
   if(a.vur&&q<.75){r.kuyG=sin(PI*K((q+.3)/1.05,0,1))**1.4;r.kuyYon=Math.sign(a.d)}
   if(a.vur&&q>=0&&q-dt<0){w.copy(a.o.position);w.y+=1;F.puf(w,18,0xffe08a,1.2);w.y+=2;F.puf(w,26,0x8fdc55,1.4,1.1);ic('odun',.8,{hiz:.9});ic('yaprak',.8);DV.yuz?.iste?.('kahkaha',1,1.8);
    if(a.k===0)ses('meyve4');for(const e of DV.cevre?.liste||[])if(abs(e.m-a.m)<13)e.dk=-.25-.3*((e.no*.37)%1)}
   const tit=q>0&&q<1.4?Math.exp(-3*q)*sin(q*26):0;a.tc.rotation.set(.10*tit+.02*sin(t*1.3+a.k),0,.16*tit+.02*sin(t*1.7+a.k));
   for(const [i,y] of a.mey.entries()){
    ob.position.set(y.x,y.y,y.z);ob.rotation.set(.1*sin(t*2+i),i,0);let s=a.o.scale.x;
    const u=a.vur?q-y.g:-1;
    if(u>0){ // düşer, iki kez seker, sonra durur
     const yk=y.y-.19,T1=Math.sqrt(yk/4.6),T2=T1+.62,T3=T2+.34;let h=u<T1?yk-4.6*u*u:u<T2?.62*4*((u-T1)/.62)*(1-(u-T1)/.62)*.72:u<T3?.16*4*((u-T2)/.34)*(1-(u-T2)/.34):0;
     const e=min(u,T3+.3)/(T3+.3),yol=1-(1-e)*(1-e);ob.position.set(y.x+y.yx*1.7*yol,.19+h,y.z+y.yz*1.7*yol);ob.rotation.set(5*yol,i,4*yol);
     if(u>=T1&&u-dt<T1&&i<6)ic('meyveAl'+(1+i%4),.32,{ara:.02})
    }
    ob.position.multiplyScalar(s);const cy=cos(a.o.rotation.y),sy=sin(a.o.rotation.y),X=ob.position.x*cy+ob.position.z*sy,Z=-ob.position.x*sy+ob.position.z*cy;
    ob.position.x=a.o.position.x+X;ob.position.z=a.o.position.z+Z;ob.position.y+=u>0?Y.yukseklik(ob.position.x,ob.position.z):a.o.position.y;ob.scale.setScalar(s*1.15);ob.updateMatrix();mey.setMatrixAt(j++,ob.matrix)
   }
  }
  mey.count=j;mey.visible=j>0;if(j)mey.instanceMatrix.needsUpdate=true;
  let eg=0;
  for(const d of dallar){
   const k=d.m-m;d.o.visible=k<66&&k>-14;if(!d.o.visible)continue;
   Y.dunya(d.m,0,d.o.position);d.o.rotation.y=-Math.atan(Y.egim(d.m));d.o.scale.setScalar(max(.01,S(66,52,k)));
   if(r.ride>.95)eg=max(eg,S(4.2,1.7,k)*(1-S(-.1,-.9,k)));
   if(d.t0<0&&r.ride>.95&&k<.1){d.t0=t;sacT=t;w.set(O.x,O.y+1.1,O.z);F.puf(w,30,0,1.1,.8);ic('yaprak',.85);ic('meyveAl3',.4);DV.yuz?.iste?.('gulme',1,2);if(d.m===DAL[0])DV.moduller.oyuncu.jest('gidik',1.2)}
   if(d.m===DAL[0]&&k<9&&k>6)r.egilSoz||(r.egilSoz=ses('egil4'));
   const q=t-d.t0;d.b.rotation.x=d.t0>0&&q<5?.75*Math.exp(-1.1*q)*sin(q*4.4+.25):.05*sin(t*1.5+d.m)
  }
  if(eg>.02){poz.egim=.62*eg;r.sahnePoz=poz;egik=true}else if(egik){egik=false;if(r.sahnePoz===poz)r.sahnePoz=null}
  // Bir çiçek bir süre saçında kalır.
  const q=t-sacT;tek.visible=sacT>0&&q<7&&q>.02;
  if(tek.visible){const b=DV.moduller.oyuncu.ic.KEM.bas;if(b){b.getWorldPosition(tek.position);tek.position.y+=.27+.9*S(6.1,7,q)*(1)-0;tek.position.x+=.09;tek.rotation.set(.3,q*(q>6.1?6:.0),-.25);tek.scale.setScalar(1.15*S(0,.2,q)*(1-S(6.5,7,q)))}}
 }
 return {adim,hoppa,zipla}
}

/* ---------- KAPI KUTLAMASI ----------
   Kardeşler Feza'nın çevresinde halka olur, sonra onu havaya atar. En tepede uzaktan geleni görür. */
if(B&&DV.sahneler45){
 const a=new T.Vector3(),b=new T.Vector3();
 const H=[1.25,2.05,3.6],SURE=[1.05,1.35,2.15];
 DV.sahneler45.ekle('kutla',{
  basla(s){
   UC.forEach((ad,i)=>{const k=s.koy(ad,-3.6-.8*i,[-1.6,1.7,.2][i]);k.yakin=-.33;k.ust=4.4;k.ivme=9});
   s.don('feza',s.yer(5,1.2));s.n=0;s.gec('dans');s.sabir=1.7;s.ipucu=.7;s.genis=.5;s.enUzun=26
  },
  adim(s,dt){
   const u=s.fazT,A=s.hay,f=s.feza;
   if(s.faz==='dans'){
    if(s.fazda(.25)){s.ses('kutla4');s.yuz('kahkaha',1,3.6)}
    if(s.fazda(.5))s.tek('sevin',1.7);if(s.fazda(2.5))s.tek('sevin',1.5);
    UC.forEach((ad,i)=>{const w=u*1.75+i*TAU/3+.55,k=s.git(ad,1.75*cos(w)-.1,1.75*sin(w),3.9);k.poz='mutlu';k.h=.24*abs(sin(u*6.4+i*1.1));k.hedef=null});
    // Feza da ortada döner.
    const w=u*2.1;s.don('feza',s.yer(4*cos(w),4*sin(w)));f.h=.13*abs(sin(u*6.4));f.donme=9;
    for(const z of [.7,1.7,2.7])if(s.fazda(z)){s.efekt('sevin',.5);const ad=UC[Math.round(z-.7)];s.can[ad].soyle?.(.7);s.nokta(ad,'bas',a);a.y+=.3;s.kalp(a,3)}
    if(u>4)s.gec('topla')
   }else if(s.faz==='topla'||s.faz==='at'){
    const yer=[[.12,-2.0],[.12,2.0],[-1.6,0]];
    s.don('feza',s.yer(5,.5));f.donme=7;
    UC.forEach((ad,i)=>{const k=s.git(ad,yer[i][0],yer[i][1],2.6);s.don(ad,s.yer(0,0))});
    const at=s.at,q=at?K((s.t-at.t)/at.T,0,1):1,uc=at&&q<1;
    if(s.faz==='topla'){for(const ad of UC)A[ad].poz='bak';f.h=.02*0;if(s.fazda(.15))s.ses('hoppala4');if(u>1.05){s.gec('at');s.efekt('zipla',.7)}}
    else{
     const otur=S(0,.35,u)*1.12;
     // Tepede zaman biraz uzar; Feza kollarını açar.
     const p=at?.no===2?mix(q,q<.5?.5-.5*Math.pow(1-2*q,2.2):.5+.5*Math.pow(2*q-1,2.2),.45):q,yay=uc?4*p*(1-p)*at.H:0;
     f.h=otur+yay+(uc?0:.03*sin(s.t*8));f.hal=uc?'suzul':'dur';f.hal=uc?'zipla':'dur';f.sure=at?.T||1;
     // Atışlar arasında sırtta dengede durur: kollar iki yana açık, gövde hafifçe sallanır, güler.
     s.poz.elL=s.poz.elR=null;s.poz.egim=0;
     if(!uc&&u>.3){const g=s.kemik('gogus',s.dg||(s.dg=new T.Vector3())),c=cos(f.yon),n=sin(f.yon),sl=sin(s.t*5.2);
      for(const y of [-1,1]){const e=s['de'+y]||(s['de'+y]=new T.Vector3());e.set(g.x+y*.5*c,g.y+.10+.17*y*sl,g.z-y*.5*n);s.poz[y>0?'elL':'elR']=e}
      s.poz.egim=.07*sin(s.t*3.7);if(s.t-(s.gulT||0)>1.6){s.gulT=s.t;s.yuz('kahkaha',1,1.5)}}
     for(let i=0;i<3;i++){const k=A[UC[i]];k.hedef=s.kemik('gogus',s['bk'+i]||(s['bk'+i]=new T.Vector3()));k.poz=uc?q<.18?'zipla':q<.86?'havada':'egil':'egil';k.h=uc&&q<.3?.3*sin(PI*q/.3):0}
     if(at&&s.t>=at.t+at.T&&s.t-dt<at.t+at.T){s.efekt('kon',.7);s.efekt('gidikSes',.7);s.puf(s.yer(0,0,.7,a),12,0,.8,.5);s.at=null;if(s.n===3)s.gec('uzak')}
     if(s.faz==='at'&&!uc&&!s.at&&s.n<3&&u>.45&&!s.hedefler.length&&s.t-(s.sonAt||0)>.25)s.hedefler.push(new T.Vector3());
     if(s.hedefler.length)s.kemik('gogus',s.hedefler[0]);
     if(at?.no===2&&q>=.36&&!s.gor){s.gor=1;const p=s.koy('spino',-25,.4);p.ust=2.6;p.yakin=-.3;s.git('spino',-15.5,.3,2.6);s.don('spino',s.yer(4,0));s.efekt('devuzak',.9);s.yuz('sasirma',1,2.4);s.don('feza',s.yer(-9,0))}
    }
   }else if(s.faz==='uzak'){
    s.poz.elL=s.poz.elR=null;s.poz.egim=0;
    f.h=max(0,1.12*(1-S(0,.4,u)));f.hal=u<.4?'zipla':null;f.sure=.4;s.hedefler.length=0;
    s.don('feza',s.yer(-9,.2));A.spino.poz='bak';A.spino.hedef=s.kemik('bas',s.kb||(s.kb=new T.Vector3()));
    if(s.fazda(.1))s.ses('uzakta4');for(const z of [.1,.75,1.4])if(s.fazda(z))s.efekt('devuzak',.75);
    // Kardeşler tek tek Feza'nın önüne, bize doğru kaçışır.
    UC.forEach((ad,i)=>{const k=A[ad];k.h=0;k.poz=u<.9?'sasir':'normal';if(u<.15){s.don(ad,s.yer(-9,0))}if(u>.85+.12*i){s.git(ad,[-.2,.3,.9][i],[-2.1,1.6,-1.05][i],3.4);s.don(ad,s.yer(-9,0))}});
    if(s.fazda(.9)){s.efekt('civ',.6);s.can.fistik.soyle?.(.8)}
    if(u>2.7)s.son()
   }
  },
  dokun(s){
   if(s.faz!=='at'||s.at||s.n>2)return false;
   const n=s.n++;s.at={t:s.t,H:H[n],T:SURE[n],no:n};s.sonAt=s.t+SURE[n];s.hedefler.length=0;
   s.efekt('zipla',.9);s.efekt('yukselRuzgar',.4+.2*n);s.yuz('kahkaha',1,SURE[n]+.4);for(const ad of UC)s.can[ad].soyle?.(.5);s.puf(s.yer(0,0,.5,a),10+6*n,0,1,.6)
  },
  kamera(s){
   const u=s.fazT,h=s.feza.h;
   if(s.faz==='dans')s.cek(s.yer(6.3-.1*u,1.7-.5*u,3.3,a),s.yer(-.2,0,.75,b),50,s.t<.05,2);
   else if(s.faz==='topla')s.cek(s.yer(4.8,.9,1.8,a),s.yer(0,0,1.0,b),50,false,2.4);
   else if(s.faz==='at'){const g=s.n===3?1:0;s.cek(s.yer(mix(4.9,6.6,g),mix(.9,1.5,g),mix(1.4,2.0,g)+h*.22,a),s.yer(0,0,1.05+h*.62,b),mix(52,58,g),false,s.at?4.6:2.6)}
   else s.cek(s.yer(4.6,1.25,1.75,a),s.yer(-5,.15,1.75,b),50,false,2.6)
  }
 });
}
DV.senlik45={bilmece,zirhYolu};
})();
