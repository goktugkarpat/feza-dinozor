/* 5. bölümün yakın sahneleri: ıslak burun, gökkuşağı yelken, kum fırtınası, Spinozor'un özlemi.
   Spinozor'un kimi özlediği söylenmez; sürpriz yuvada. */
(function(){
'use strict';
const T=THREE,S=DV.yum,K=DV.kis,mix=DV.kar,Y=DV.yol,O=DV.durum.oyuncu,{ekle}=DV.sahneler45,{sin,cos,PI,min,max,abs,exp}=Math;
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3(),q=new T.Object3D(),renk=new T.Color();
const BOY=1.07; // Spinozor'un kovalamacadaki ölçüsü
const vek=(s,ad)=>s[ad]||(s[ad]=new T.Vector3());
let ctx,F,can;

/* ---------- su: iri damlalar, köpük halkası, Feza'nın üstünde kalan damlalar ---------- */
const damlalar=[];let damlaG,halkaG=[],ustDamla=[],damlaT=-1,damlaN=0;
function suKur(){
 const m=new T.MeshLambertMaterial({color:0xffffff,emissive:0x9fe0f5,emissiveIntensity:.42,transparent:true,opacity:.8});
 DV.goruntu.hazirla(m,{lekesiz:true,cizgi:.35});
 const g=new T.SphereGeometry(1,8,6);
 damlaG=new T.InstancedMesh(g,m,220);damlaG.frustumCulled=false;damlaG.instanceMatrix.setUsage(T.DynamicDrawUsage);damlaG.count=0;damlaG.visible=false;
 damlaG.setColorAt(0,renk.set(0x7fd8f7));F.kap.add(damlaG);
 const hm=new T.MeshBasicMaterial({color:0xf2feff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<4;i++){const h=new T.Mesh(new T.RingGeometry(.82,1,40),hm.clone());h.rotation.x=-PI/2;h.visible=false;h.t=9;F.kap.add(h);halkaG.push(h)}
}
/* p'den savrulan su. yon: baskın yön (dünya), sac: saçılma */
function su(p,n,yon,sac,boy,yer,ton){
 for(let i=0;i<n;i++){
  if(damlalar.length>=220)damlalar.shift();
  const r=()=>Math.random()*2-1;
  damlalar.push({x:p.x+r()*.12,y:p.y+r()*.12,z:p.z+r()*.12,vx:yon.x+r()*sac,vy:yon.y+r()*sac*.7+sac*.25,vz:yon.z+r()*sac,s:boy*(.45+.9*Math.random()),a:0,o:1.5,yer:yer??-99,c:ton?ton[i%ton.length]:i%4===0?0xffffff:i%3?0x7fdcf7:0x4fc0ee})
 }
}
function halka(p,boy,sure){const h=halkaG.reduce((x,y)=>x.t>y.t?x:y);h.t=0;h.boy=boy;h.sure=sure||1.3;h.position.copy(p)}
function suAdim(dt){
 let n=0;
 for(let i=damlalar.length-1;i>=0;i--){
  const p=damlalar[i];p.a+=dt;p.vy-=8.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-.5*dt;p.vz*=1-.5*dt;
  if(p.a>p.o||p.y<p.yer){damlalar.splice(i,1);continue}
  // Merceğe yapışan dev damla olmasın.
  v.set(p.x,p.y,p.z);const uz=v.distanceTo(ctx.kamera.position);if(uz<.7)continue;
  const s=p.s*min(1,p.a*14)*(1-S(p.o-.3,p.o,p.a))*min(1,.35+uz*.3),h=Math.hypot(p.vx,p.vy,p.vz);
  q.position.copy(v);q.quaternion.setFromUnitVectors(UST,v.set(p.vx,p.vy,p.vz).normalize());q.scale.set(s,s*(1+min(1.3,h*.16)),s);q.updateMatrix();
  damlaG.setColorAt(n,renk.set(p.c));damlaG.setMatrixAt(n++,q.matrix)
 }
 // Saçından, omzundan süzülen damlalar.
 if(damlaT>=0){
  damlaT+=dt;if(damlaT>9)damlaT=-1;
  const KEM=DV.moduller.oyuncu.ic.KEM;
  if(damlaT>=0)ustDamla.forEach((d,i)=>{
   if(i>=damlaN||n>=220)return;const k=KEM[d.k];if(!k)return;
   const dongu=(damlaT*d.h+d.f)%1,kay=dongu**2.2;k.getWorldPosition(v);
   const s=d.s*S(0,.12,dongu)*(1-S(.9,1,dongu))*(1-S(6,9,damlaT));
   k.getWorldQuaternion(q.quaternion).multiply(durus(k,d.k));w5.set(d.x,d.y-kay*d.y2,d.z).applyQuaternion(q.quaternion);v.add(w5);
   q.position.copy(v);q.quaternion.identity();q.scale.set(s,s*(1.2+.8*kay),s);q.updateMatrix();
   damlaG.setColorAt(n,renk.set(i%3?0x8fe4fb:0xffffff));damlaG.setMatrixAt(n++,q.matrix)
  })
 }
 damlaG.count=n;damlaG.visible=n>0;if(n){damlaG.instanceMatrix.needsUpdate=true;damlaG.instanceColor.needsUpdate=true}
 for(const h of halkaG){if(h.t>8)continue;h.t+=dt;const u=h.t/h.sure;h.visible=u<1;if(u>=1){h.t=9;continue}h.scale.setScalar(h.boy*(.25+.75*Math.sqrt(u)));h.material.opacity=.85*(1-u)}
}
const UST=new T.Vector3(0,1,0),w5=new T.Vector3(),durK={};
/* Kemiğin duruş yönü: damla başla birlikte döner. */
function durus(k,ad){
 if(durK[ad])return durK[ad];
 let sk=null,u=k;while(u.parent)u=u.parent;u.traverse(o=>{if(!sk&&o.isSkinnedMesh&&o.skeleton.bones.includes(k))sk=o.skeleton});
 const n=new T.Quaternion();if(sk){const m=sk.boneInverses[sk.bones.indexOf(k)];m.decompose(new T.Vector3(),n,new T.Vector3())}
 return durK[ad]=n
}
function islan(n){
 damlaT=0;damlaN=n;
 if(!ustDamla.length)for(let i=0;i<30;i++){
  const u=i/30,ac=i*2.4,bas=i%3!==2;
  ustDamla.push(bas?{k:'bas',x:.135*sin(ac),z:.10+.05*cos(ac*1.7),y:.21-.13*((i*7)%10)/10,y2:.2,s:.011+.007*((i*3)%4)/3,h:.35+.25*u,f:(i*.37)%1}
   :{k:'gogus',x:.17*sin(ac),z:.13,y:.1*cos(ac*3),y2:.32,s:.013,h:.4+.2*u,f:(i*.61)%1})
 }
}
/* Sahne bittikten sonra da su yere düşsün. */
let sonT=0;
function ek(){const R=DV.yaris45;if(!R)return;const dt=K(R.t-sonT,0,.1);sonT=R.t;if(dt>0){suAdim(dt);kumAdim(dt)}yelkenAdim(R.t)}

/* ---------- gökkuşağı yelken: aynı yelkenin üstüne ince boya ---------- */
let yelken=null,yelkenPay=0,yelkenBas=-99;
const GOK=[0xff4f58,0xff9a2e,0xffe03a,0x58d95e,0x35c9ee,0x5b78fb,0xc063ee];
function yelkenKur(){
 let ag=null;can.spino.grup.traverse(o=>{if(o.isSkinnedMesh)ag=o});if(!ag)return;
 const g=ag.geometry,uv=g.attributes.uv,p=g.attributes.position,ix=g.index.array,I=[];
 const ic=i=>uv.getX(i)<717.5/1024&&(uv.getY(i)>585/1024&&uv.getY(i)<1018/1024)&&p.getY(i)>.84;
 const ters=i=>uv.getX(i)<717.5/1024&&(1-uv.getY(i)>585/1024&&1-uv.getY(i)<1018/1024)&&p.getY(i)>.84;
 for(const f of [ic,ters]){I.length=0;for(let i=0;i<ix.length;i+=3)if(f(ix[i])&&f(ix[i+1])&&f(ix[i+2]))I.push(ix[i],ix[i+1],ix[i+2]);
  // Yelken gövdenin üstünde tek parça durur; doğru yön en yüksek noktayı içerendir.
  let en=0;for(const i of I)en=max(en,p.getY(i));if(en>2.2)break}
 const n=p.count,C=new Float32Array(n*4),y=new Float32Array(n);let z0=9,z1=-9;
 for(const i of I){z0=min(z0,p.getZ(i));z1=max(z1,p.getZ(i))}
 for(let i=0;i<n;i++){
  const u=K((p.getZ(i)-z0)/(z1-z0),0,1),k=u*6.999;
  renk.set(GOK[Math.floor(k)]);const s=S(.72,1,k%1);if(k<6)renk.lerp(new T.Color(GOK[Math.floor(k)+1]),s);
  C[i*4]=renk.r;C[i*4+1]=renk.g;C[i*4+2]=renk.b;C[i*4+3]=0;y[i]=u
 }
 const h=new T.BufferGeometry();for(const ad of ['position','normal','skinIndex','skinWeight'])h.setAttribute(ad,g.attributes[ad]);
 h.setAttribute('color',new T.BufferAttribute(C,4));h.setIndex(I.slice());
 const m=new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:0xffffff,emissiveIntensity:0});
 DV.goruntu.hazirla(m,{lekesiz:true,cizgi:0});
 yelken=new T.SkinnedMesh(h,m);yelken.bind(ag.skeleton,ag.bindMatrix);yelken.frustumCulled=false;yelken.visible=false;yelken.u=y;yelken.I=I;yelken.pay=0;
 yelken.position.copy(ag.position);yelken.quaternion.copy(ag.quaternion);yelken.scale.copy(ag.scale);ag.parent.add(yelken)
}
/* pay: 0-1 yelkenin ne kadarı boyandı. Kurudukça bütün vaha boyunca usulca solar. */
function yelkenAdim(t){
 if(!yelken)return;
 const sol=1-S(yelkenBas+26,yelkenBas+44,t),pay=sol>0?yelkenPay:0;
 yelken.visible=pay>.005;if(!yelken.visible){if(sol<=0)yelkenPay=0;return}
 if(abs(pay-yelken.pay)<.0005&&abs(sol-(yelken.sol??9))<.004)return;
 yelken.pay=pay;yelken.sol=sol;const C=yelken.geometry.attributes.color,g=1.14*pay;
 for(const i of new Set(yelken.I))C.array[i*4+3]=.8*sol*(1-S(g-.13,g,yelken.u[i]+.02*sin(i*7)));
 C.needsUpdate=true
}

/* ---------- kum: savrulan çizgiler ve yumuşak toz bulutları ---------- */
let kum=null,kumGuc=0,kumHedef=0,perde=null;const toz=[];
function kumKur(){
 const m=new T.MeshBasicMaterial({color:0xffdf9c,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 kum=new T.InstancedMesh(new T.PlaneGeometry(1,.02),m,170);kum.frustumCulled=false;kum.instanceMatrix.setUsage(T.DynamicDrawUsage);kum.visible=false;F.kap.add(kum);
 const cv=document.createElement('canvas');cv.width=128;cv.height=128;const g=cv.getContext('2d'),r=DV.rasgele(51);
 for(let i=0;i<26;i++){const x=36+56*r(),y=44+40*r(),s=14+22*r(),d=g.createRadialGradient(x,y,1,x,y,s);d.addColorStop(0,'rgba(255,255,255,.34)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,128,128)}
 const doku=new T.CanvasTexture(cv);
 for(let i=0;i<12;i++){const s=new T.Sprite(new T.SpriteMaterial({map:doku,color:i%3?0xf5bd76:0xffdca0,transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.f=i/12;F.kap.add(s);toz.push(s)}
 perde=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{g:{value:0}},
  vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 u;uniform float g;void main(){float k=.36+.44*smoothstep(.35,1.35,length(u));gl_FragColor=vec4(.86,.52,.22,k*g);}'}));
 // Toz yalnız rengi örter; alfa maskesine dokunursa karakter konturu nokta nokta kopar.
 for(const x of [m,perde.material,...toz.map(q=>q.material)]){x.blending=T.CustomBlending;x.blendSrc=T.SrcAlphaFactor;x.blendDst=T.OneMinusSrcAlphaFactor;x.blendSrcAlpha=T.ZeroFactor;x.blendDstAlpha=T.OneFactor}
 perde.frustumCulled=false;perde.renderOrder=900;perde.visible=false;F.kap.add(perde)
}
/* siper: arkasında kum uçmayan yer (dünya) */
let siper=null;
function kumAdim(dt){
 kumGuc+=(kumHedef-kumGuc)*(1-exp(-2.6*dt));const ac=kumGuc>.01;kum.visible=perde.visible=ac;for(const s of toz)s.visible=ac;DV.goruntu.kum?.(ac?kumGuc:0);if(!ac){kumGuc=kumHedef?kumGuc:0;return}
 const t=DV.yaris45.t,k=ctx.kamera;perde.material.uniforms.g.value=kumGuc*(.86+.14*sin(t*2.3));
 kum.material.opacity=.75*kumGuc;
 v.set(0,0,-1).applyQuaternion(k.quaternion).setY(0).normalize();const X=O.x,Z=O.z,y0=O.yer;
 for(let i=0;i<170;i++){
  const f=(i*.618)%1,h=(i*.382+.13)%1,z=((i*.271+t*(1.25+.5*f))%1)*22-13,x=(f-.5)*17+.7*sin(t*3+i);
  q.position.set(X+x,y0+.1+h*4.6+.12*sin(t*7+i),Z+z);
  let boy=(.5+.9*f)*(1-S(7,9,z))*S(-13,-10,z);
  if(siper){const u=Z+z-siper.z;if(u>-.4&&u<5&&abs(X+x-siper.x)<4.5&&h*4.6<4.2)boy=0}
  if(q.position.distanceTo(k.position)<1.4)boy=0;
  q.rotation.set(0,PI/2,.06*sin(i+t*2));q.scale.set(boy,boy*(1.2+f),1);q.updateMatrix();kum.setMatrixAt(i,q.matrix)
 }
 kum.instanceMatrix.needsUpdate=true;
 toz.forEach((s,i)=>{const u=(s.f+t*(.21+.05*(i%3)))%1,z=u*24-15,x=((i*.618)%1-.5)*16;s.position.set(X+x,y0+.9+1.7*((i*.41)%1),Z+z);
  let o=.62*S(0,.2,u)*(1-S(.75,1,u));const uz=s.position.distanceTo(k.position);o*=S(1.6,5,uz);if(siper&&Z+z>siper.z-.6&&abs(X+x-siper.x)<5)o*=.12;
  s.material.opacity=o*kumGuc;s.material.rotation=i+t*.3;const g=5+2.2*(i%3);s.scale.set(g*1.5,g,1)})
}
const kurAna=o=>{if(damlaG)return;({ctx,F,can}=o);suKur();yelkenKur();kumKur();
 const eski=F.adim;F.adim=(dt,r)=>{eski(dt,r);ek()};DV.on('sifirla',()=>{damlalar.length=0;damlaT=-1;kumHedef=kumGuc=0;siper=null;yelkenPay=0;yelkenBas=-99;sonT=0})};

/* Sahne kesilirken yol da ilerler: boş koşu yerine hikâye. */
function atla(s,n){if(DV.yaris45===s.R&&s.bitti){s.R.m=s.m0+n;s.R.d=0}}
/* Dev burnun önündeki yeri: gövde merkezi burnun BURUN metre gerisinde. */
const BURUN=7.2;

/* ---------- 1. Islak burun ---------- */
let balon=null;
ekle('kokla',{
 kur(o){kurAna(o);
  const m=new T.MeshLambertMaterial({color:0xb9f4e2,emissive:0x5fd8c0,emissiveIntensity:.3,transparent:true,opacity:.62,depthWrite:false});DV.goruntu.hazirla(m,{lekesiz:true,cizgi:.5});
  balon=new T.Mesh(new T.SphereGeometry(1,22,16),m);balon.visible=false;F.kap.add(balon)},
 basla(s){
  s.kisa=!!s.R.yakalandi;s.R.yakalandi=0;s.balonlu=s.no%2===1;
  const p=s.koy('spino',s.kisa?-10.4:-15.5,.5);p.olcek=BOY;p.yakin=.24;p.ust=5.2;p.ivme=4;p.donme=2.4;
  s.git('spino',-BURUN-.55,.05);s.don('spino',s.yer(4,0));s.don('feza',s.yer(6,.2));s.feza.yon=Y.yon(s.m0);
  s.gec('gel');s.sabir=4.2;s.ipucu=2.2;s.genis=.36;s.enUzun=22
 },
 adim(s,dt){
  const p=s.hay.spino,t=s.t;
  if(s.faz==='gel'){
   p.poz='normal';p.hedef=s.kemik('bas',vek(s,'hB'));
   if(s.olunca(.15))s.yuz('tedirgin',.8,2);
   if(s.olunca(.5))s.jest('kulak',1.3);
   if(s.olunca(1.1))s.yuz('sasirma',.7,1.4);
   if(t>(s.kisa?1.3:2.3))s.gec('kokla')
  }
  if(s.faz==='kokla'){
   p.poz='kokla';p.hedef=vek(s,'kr').copy(s.F.kristal.position);s.bakNokta=null;
   if(s.fazda(.05)){s.ses(s.no%2?'kokladi2':'kokladi');s.yuz('gizli',1,2)}
   for(const z of [.9,1.7,2.5,3.6,4.6])if(s.fazda(z)){s.efekt('kokla',.9);s.nokta('spino','burun',a);s.puf(a,4,0x9ff6ff,.3,.3,'pirilti')}
   // Burun ensesini gıdıklar, omuzları kalkar.
   if(s.fazda(1.5)){s.yuz('gulme',1,4);s.jest('gidik',3)}
   if(s.fazda(1.15))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.nokta('spino','burun',s.hedefler[0])
  }
  if(s.faz==='hapsu'){
   const u=s.fazT,B=s.balonlu;p.poz=u<2.3?'hapsir':'sasir';p.hedef=s.kemik('bas',vek(s,'hB'));
   if(s.fazda(.02)){s.efekt('hapsiral',1);s.yuz('sasirma',1,1.2);s.don('feza',s.yer(-6,.1));s.git('spino',-BURUN-.95,.05,1.5).geri=true}
   if(B){ // ikinci karşılaşma: burnunda balon şişer, patlar
    s.nokta('spino','burun',a);const r=.52*S(.15,.98,u)*(1+.05*sin(u*22));balon.visible=u>.15&&u<1.0;balon.scale.setScalar(max(.01,r));balon.position.copy(a);balon.position.z-=r*.82;balon.position.y-=.04
   }
   if(s.fazda(1.0)){
    s.nokta('spino','burun',a);s.kemik('bas',b);c.subVectors(b,a).normalize().multiplyScalar(5.2);c.y+=.6;
    s.efekt(B?'puf':'hapsir',1);s.efekt('su',.9);su(a,110,c,1.9,.042);su(a,50,c,2.8,.028);
    s.tek('sasir2',1.2);const f=s.git('feza',.75,.05,2.6);f.geri=true;s.yuz('hapsirik',1,.9)
   }
   if(s.fazda(1.14))islan(30);
   if(u>1&&u<1.35){s.nokta('spino','burun',a);su(a,2,c.set(0,.4,-3.6),1.2,.045)}
   if(u>2.2)s.gec('islak')
  }
  if(s.faz==='islak'){
   const u=s.fazT;p.poz='sasir';p.hedef=s.kemik('bas',vek(s,'hB'));s.feza.geri=false;
   if(u===0){s.tasi('feza',.75,.05,-4,.35);s.yuz('sasirma',.55,.75)}
   if(s.fazda(.75)){s.yuz('kahkaha',1,3.6);s.jest('gidik',2.4);s.efekt('gidikSes',1)}
   if(s.fazda(.35))s.ses(s.balonlu?'balonpat':'islandin');
   if(s.fazda(1.2)){s.kemik('bas',a);su(a,18,c.set(0,1.6,0),1.6,.026)}
   if(u>2.5)s.gec('utan')
  }
  if(s.faz==='utan'){
   const u=s.fazT;
   if(u===0){s.tasi('spino',-BURUN-1.7,.25,2,0);s.tasi('feza',.55,-.1,-4,.2);p.hedef=null;s.yuz('gulme',1,3)}
   p.poz=u<1.1?'uzgun':'gulumse';p.hedef=s.kemik('bas',vek(s,'hB'));s.bakNokta=s.nokta('spino','bas',vek(s,'bN'));
   if(s.fazda(.25))s.ses('utandi');
   if(s.fazda(.5)){s.efekt('mirilti',.9)}
   if(s.fazda(1.2)){s.tek('el_salla',1.4);s.nokta('spino','bas',a);a.y+=.7;s.kalp(a,4,.22);s.efekt('gidikSes',.6)}
   if(u>(s.kisa?2.2:2.9))s.son()
  }
 },
 dokun(s){if(s.faz!=='kokla')return false;s.nokta('spino','burun',a);s.puf(a,12,0xffe27a,.7,.35);s.efekt('gidikSes',.6);s.gec('hapsu')},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='gel')s.cek(s.yer(3.3-.12*s.t,-1.0,.75,a),s.yer(-1.6,.15,1.75-.12*s.t,b),56,s.t<.05,2);
  else if(s.faz==='kokla')s.cek(s.yer(-1.5,5.5-.12*u,1.5,a),s.yer(-2.0,-.05,1.55,b),50-min(3,u),u<=s.dt,2);
  else if(s.faz==='hapsu')s.cek(s.yer(-1.2+.6*S(1,1.4,u),mix(6.9,5.1,S(.95,1.4,u)),1.0,a),s.yer(-2.1+1.1*S(.95,1.3,u),.05,mix(3.3,1.45,S(.92,1.2,u)),b),mix(60,55,S(.95,1.2,u)),u<=s.dt,6);
  else if(s.faz==='islak')s.cek(s.yer(-1.05-.06*u,.62,1.12,a),s.yer(.75,.03,.93,b),mix(47,41,S(0,2,u)),u<=s.dt,2);
  else s.cek(s.yer(3.1,1.35,1.35,a),s.yer(-2.6,-.05,1.95,b),53,u<=s.dt,2)
 },
 bitir(s){balon.visible=false;atla(s,s.kisa?0:24)}
});

/* ---------- 2. Vaha: dalış ve gökkuşağı yelken ---------- */
ekle('dalis',{
 kur:kurAna,
 basla(s){
  const g=s.gol=DV.diyar45.son.goller[0];s.gx=g.m-s.m0;s.gs=g.d;s.su=g.y;
  const p=s.koy('spino',-9.5,-3.2,2,-9);p.olcek=BOY;p.donme=2.6;s.don('spino',null);
  s.git('feza',8.4,-3.9,3.2);s.don('feza',s.yer(s.gx-4,s.gs));
  s.boya=0;s.vur=0;s.gec('kos');s.sabir=2.9;s.ipucu=2;s.genis=.6;s.surtmeli=true;s.enUzun=26
 },
 adim(s,dt){
  const p=s.hay.spino,t=s.t,X=s.gx,D=s.gs;
  // Yol: kıyıdan koşar, sıçrar, suya karnıyla iner.
  const yer=(u,o)=>{const k=S(.0,1,u);return s.yer(mix(-9.5,X-5.4,u),mix(-3.2,D+.6,k*k*(3-2*k)),0,o)};
  const batik=(d)=>s.su-d-Y.yukseklik(p.x,p.z);
  if(s.faz==='kos'){
   const u=K(t/2.35,0,1),k=u*(.55+.45*u);yer(k,a);yer(min(1.02,k+.02),b);
   p.x=p.hx=a.x;p.z=p.hz=a.z;p.hiz=u<.74?7.4:0;const y=DV.sahneler45.hayYon(b.x-a.x,b.z-a.z);p.yon+=K(DV.aciFark(p.yon,y),-3*dt,3*dt);
   const z=S(.68,1,u);p.poz=u<.7?'mutlu':'dal';p.h=z>0?mix(0,batik(1.5),z*z)+2.3*sin(PI*K((u-.68)/.32,0,1)):0;p.egim=-.12*sin(PI*z*2);
   if(s.olunca(.2)){s.ses('vaha2');s.yuz('hayran',1,2)}
   if(s.olunca(1.5))s.efekt('zipla',1);
   if(t>2.35){
    s.gec('foss');s.efekt('dalSu',1);s.efekt('su',1);s.efekt('devsu',1);
    for(let i=0;i<7;i++){s.yer(X-10+i*2.1,D+.5+sin(i*2)*1.4,0,a);a.y=s.su+.1;s.yer(X-8+i*2.1,2,0,b);c.subVectors(b,a).normalize().multiplyScalar(i%2?2.2:4.6);c.y=6.2;su(a,31,c,2.6,.105,s.su-.3)}
    s.yer(X-5,D,0,a);a.y=s.su+.04;halka(a,7.5,1.6)
   }
  }
  if(s.faz==='foss'){
   const u=s.fazT;p.hiz=0;p.egim=0;p.poz=u<.35?'dal':'normal';p.h=batik(mix(1.5,3.6,S(0,.45,u))-1.85*S(.95,1.65,u));
   // Bir an yalnız yelkeni görünür, sonra başı fırlar.
   const q2=s.yer(X-5.4+1.2*S(.3,1.6,u),D+.6,0,a);p.x=p.hx=q2.x;p.z=p.hz=q2.z;p.yon+=DV.aciFark(p.yon,-Math.atan(Y.egim(s.gol.m)))*(1-exp(-3*dt));
   if(s.fazda(.28)){s.tek('sasir2',1.3);s.yuz('sasirma',1,.8);islan(24);s.kemik('gogus',b);su(b,26,c.set(.4,1.8,.4),1.6,.04)}
   if(s.fazda(.62)){s.yuz('kahkaha',1,2.2);s.jest('gidik',1.6);s.efekt('gidikSes',1)}
   if(s.fazda(1.05)){s.efekt('su',1);for(const i of [-7,-4,-1,2]){s.yer(X+i,D+.8,0,a);a.y=s.su;su(a,14,c.set(.6,4,0),1.5,.075,s.su-.3)}s.yer(X-4,D,0,a);a.y=s.su+.04;halka(a,6,1.5)}
   if(u>2.1)s.gec('boya')
  }
  if(s.faz==='boya'||s.faz==='gurur'){
   const u=s.fazT;const q2=s.yer(X-4.2,D+.6,0,a);p.x=p.hx=q2.x;p.z=p.hz=q2.z;p.hiz=0;p.h=batik(1.75)+.05*sin(t*2.2);p.yon+=DV.aciFark(p.yon,-Math.atan(Y.egim(s.gol.m)))*(1-exp(-3*dt));p.hedef=s.kemik('bas',vek(s,'hB'));
   s.vur=max(0,s.vur-dt*1.6);yelkenBas=s.R.t;yelkenPay+=(s.boya-yelkenPay)*(1-exp(-4.5*dt))
  }
  if(s.faz==='boya'){
   const u=s.fazT;p.poz=s.vur>.35?'mutlu':'gulumse';
   if(u===0){s.tasi('feza',10.6,-4.5,X-1.5,D);s.yuz('gulme',1,2)}
   if(s.fazda(.2))s.ses('yelkenboya');
   if(s.fazda(.7))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length){s.hedefler[0].copy(p);s.hedefler[0].y=s.su+3.3}
   if(s.vur>0){s.poz.elR=vek(s,'eR');s.kemik('gogus',s.poz.elR);s.poz.elR.x+=-.42*1;s.poz.elR.z-=.12;s.poz.elR.y+=.25+.3*s.vur}else s.poz.elR=null;
   if(s.boya>=1&&yelkenPay>.93)s.gec('gurur')
  }
  if(s.faz==='gurur'){
   const u=s.fazT;s.poz.elR=null;s.boya=1;p.poz=u<1.5?'mutlu':'silkin';
   if(u===0){s.ses(s.no%2?'gokkusagi2':'gokkusagi5');s.efekt('tadaa',.6);s.yuz('hayran',1,1.8);s.tek('sevin',1.5)}
   for(const z of [.1,.45,.8])if(s.fazda(z)){a.copy(p);a.y=s.su+4.2;a.z+=(z-.45)*5;su(a,16,c.set(.5,2.2,0),2.4,.062,s.su,GOK)}
   if(s.fazda(1.75)){s.efekt('devsu',1);s.efekt('yaprak',.8)}
   if(u>1.75&&u<3.0&&(s.sN=(s.sN||0)+dt)>.045){s.sN=0;a.copy(p);a.y=s.su+2.4;a.z+=2*sin(u*31);s.kemik('gogus',b);c.subVectors(b,a).multiplyScalar(.55);c.y+=3.1;su(a,9,c,1.9,.048,-99,u%.2<.1?GOK:null)}
   if(s.fazda(2.2)){islan(30);s.yuz('kahkaha',1,2.5);s.jest('gidik',1.8);s.efekt('gidikSes',1)}
   if(s.fazda(2.5))s.ses('sirilsiklam');
   if(u>4.2)s.son()
  }
 },
 dokun(s){
  if(s.faz!=='boya'||s.vur>.62)return false;
  s.vur=1;s.boya=min(1,s.boya+.26);const p=s.hay.spino;s.efekt('su',.9);s.efekt('halka'+min(6,Math.round(s.boya*6)),.7);
  s.kemik('gogus',b);b.y+=.1;a.copy(p);a.y=s.su+3.6;c.subVectors(a,b);c.multiplyScalar(.95);c.y=5.2;su(b,16,c,.8,.06,-99);
  a.z+=(s.boya-.55)*5;su(a,22,c.set(.4,1.6,0),1.6,.06,s.su,GOK);if(s.boya>.45&&s.boya<.6)s.ses('dahasu')
 },
 kamera(s){
  const u=s.fazT,X=s.gx,D=s.gs;
  if(s.faz==='kos')s.cek(s.yer(12.6,-1.3,1.7,a),s.yer(mix(1,X-3,S(.6,2.3,s.t)),mix(-4.5,D+1,S(.6,2.3,s.t)),1.9,b),60,s.t<.05,3);
  else if(s.faz==='foss')s.cek(s.yer(12.2,-.9,1.75,a),s.yer(X-3.2,D+1.6,1.55,b),58,false,3);
  else if(s.faz==='boya')s.cek(s.yer(9.3,.3,2.0,a),s.yer(9.0,D+1,2.0,b),57,u<=s.dt,2);
  else if(u<1.9)s.cek(s.yer(X+3.6,-3.6,1.6,a),s.yer(X-2.6,D+.5,2.2,b),62,u<=s.dt,2);
  else s.cek(s.yer(11.1,-6.6,1.3,a),s.yer(10.55,-4.3,.98,b),44,u-s.dt<1.9,2)
 },
 bitir(s){yelkenPay=1;yelkenBas=s.R.t;atla(s,22)}
});

/* ---------- 3. Kum fırtınası: yelkenin arkasına ---------- */
ekle('firtina',{
 kur:kurAna,
 basla(s){
  s.don('feza',s.yer(8,0));s.feza.yon=Y.yon(s.m0);s.git('feza',.4,0,.7);
  const p=s.koy('spino',-12.5,3.1);p.olcek=BOY;p.ust=5.2;p.donme=2;p.yakin=.3;s.git('spino',-5.8,3.4);s.don('spino',s.yer(9,2.4));
  s.adimlar=0;s.sabir=2.7;s.ipucu=2;s.genis=.45;s.surtmeli=true;s.enUzun=27;kumHedef=.55;s.gec('ruzgar')
 },
 adim(s,dt){
  const p=s.hay.spino,t=s.t,yol=[[-4.4,1.5],[-2.65,1.45],[-1.05,1.35],[.5,1.2]];
  const gozSiper=()=>{ // koluyla yüzünü kumdan korur
   const e=s.kemik('bas',vek(s,'eR'));e.x+=.26*sin(O.yon)-.03*cos(O.yon);e.z+=.26*cos(O.yon)+.03*sin(O.yon);e.y+=.13+.015*sin(t*9);s.poz.elR=e};
  if(s.faz==='ruzgar'){
   if(s.olunca(.05)){s.efekt('yukselRuzgar',1);s.yuz('tedirgin',1,2.4)}
   if(s.olunca(.4))s.ses('firtina');
   if(t>.5){gozSiper();s.poz.egim=.13+.04*sin(t*4)}
   if(s.olunca(1.4)){kumHedef=.8;s.efekt('kanatRuzgar',.8)}
   p.poz='normal';p.hedef=s.kemik('bas',vek(s,'hB'));
   if(t>2.5)s.gec('siper')
  }
  if(s.faz==='siper'){
   const u=s.fazT;
   if(u===0){
    // Spinozor yan döner, rüzgârla Feza'nın arasına uzanır.
    s.tasi('spino',2.7,3.5,2.7,-9);s.tasi('feza',yol[0][0],yol[0][1],4,.2);p.bx=null;p.poz='uzan';kumHedef=1;p.yakin=.25;s.poz.egim=.2
   }
   p.poz=u<.5?'normal':'uzan';p.hedef=s.kemik('bas',vek(s,'hB'));siper=vek(s,'sp').copy(p);siper.z+=1.2;
   const g=s.git('feza',yol[s.adimlar][0]+(s.feza.hiz<.05?-.06*max(0,sin(t*3)):0),yol[s.adimlar][1],1.55);g.bx=p.x;g.bz=p.z;
   gozSiper();s.poz.egim=.24+.05*sin(t*5);s.bakNokta=null;
   if(s.fazda(.15))s.ses('yelkenarka');
   if(s.fazda(.3))s.yuz('odak',1,3);
   if(s.fazda(.9))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.yer(1.5,1.3,1.2,s.hedefler[0]);
   for(const z of [1.4,3.6,5.8])if(s.fazda(z))s.efekt('yukselRuzgar',.75);
   if(s.adimlar>=3&&s.feza.hiz<.05&&s.fazT>1.2)s.gec('sigin')
  }
  if(s.faz==='sigin'){
   const u=s.fazT;p.poz='uzan';p.hedef=s.kemik('bas',vek(s,'hB'));s.poz.egim=.05;
   if(u===0){s.tasi('feza',.85,1.0,-3,-.4);s.yuz('rahat',1,2);s.ses(s.no%2?'korudu2':'korudu')}
   s.poz.comel=1;s.poz.elR=null;
   if(s.fazda(1.0)){s.yuz('hayran',1,2.2);s.don('feza',s.nokta('spino','bas',a))}
   s.bakNokta=u>1?s.nokta('spino','bas',vek(s,'bN')):null;
   if(s.fazda(1.5)){s.kemik('bas',a);a.y+=.3;s.kalp(a,3);s.efekt('kalpTik',1)}
   if(s.fazda(2.0))s.efekt('mirilti',.9);
   if(s.fazda(2.3))kumHedef=.25;if(s.fazda(3.1))kumHedef=0;
   if(u>3.5)s.gec('dindi')
  }
  if(s.faz==='dindi'){
   const u=s.fazT;siper=null;s.poz.comel=0;s.poz.elL=null;s.poz.egim=0;
   if(u===0){s.tasi('feza',-1.4,-.2,-9,.1);s.tasi('spino',-10.2,.5,0,0);p.poz='silkin';s.yuz('gulme',1,2.5)}
   p.poz=u<2?'silkin':'gulumse';p.hedef=s.kemik('bas',vek(s,'hB'));s.bakNokta=s.nokta('spino','bas',vek(s,'bN'));
   if(s.fazda(.1))s.efekt('yaprak',1);
   if(u>.15&&u<1.7&&(s.sN=(s.sN||0)+dt)>.05){s.sN=0;a.copy(p);a.y+=Y.yukseklik(p.x,p.z)+3+1.6*sin(u*17);a.x+=1.3*sin(u*23);s.puf(a,5,u%.3<.15?0xffd48a:0xf2b566,1.5,.9,'toz')}
   if(s.fazda(.5)){s.ses('tesekkur5');s.tek('el_salla',1.5)}
   if(s.fazda(1.9)){s.nokta('spino','bas',a);a.y+=.8;s.kalp(a,4,.2)}
   if(u>3)s.son()
  }
 },
 dokun(s){if(s.faz!=='siper'||s.feza.hiz>.35)return false;s.adimlar=min(3,s.adimlar+1);s.efekt('ot',.5);s.yuz('odak',1,1.4);s.kemik('gogus',a);a.y-=.5;s.puf(a,6,0xffdc9a,.6,.4,'toz');if(s.adimlar===2)s.ses('azkaldi5')},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='ruzgar')s.cek(s.yer(4.1-.25*s.t,-1.35,1.15,a),s.yer(-.7,.45,1.35,b),53,s.t<.05,2);
  else if(s.faz==='siper'){const i=s.feza;s.cek(s.yer(-7.6+.75*s.adimlar,-1.5+.2*s.adimlar,1.9,a),s.yer(-.6+.3*s.adimlar,1.2,1.5,b),58,u<=s.dt,2)}
  else if(s.faz==='sigin')s.cek(s.yer(-2.05+.05*u,-.45,1.0,a),s.yer(.85,.85,.9,b),mix(56,49,S(0,2.6,u)),u<=s.dt,2);
  else s.cek(s.yer(1.55,1.35,1.35,a),s.yer(-4,-.05,1.95,b),54,u<=s.dt,2)
 },
 bitir(s){kumHedef=0;siper=null;atla(s,28)}
});

/* Dev burnu okşar: el burnun üstünde, gerçek deride gider gelir. Burun fazla uzaksa Spinozor sokulur. */
function oksa5(s,p,t){
 const e=vek(s,'eR');s.nokta('spino','burun',e);s.nokta('spino','bas',a);
 e.lerp(a,.05+.03*sin(t*3.2));e.y-=.05;p.temas=.8;p.yakin=.34;s.poz.elR=e
}
/* ---------- 4. Özlem ---------- */
let isik=null,gozyasi=null;
ekle('ozlem',{
 kur(o){kurAna(o);isik=F.isik(F.kap,0x6ff4ff,1.2,0);isik.visible=false;
  const m=new T.MeshLambertMaterial({color:0xbdf3ff,emissive:0x58c4ea,emissiveIntensity:.5,transparent:true,opacity:.9});DV.goruntu.hazirla(m,{lekesiz:true,cizgi:.6});
  gozyasi=new T.Mesh(new T.SphereGeometry(1,12,9),m);gozyasi.visible=false;F.kap.add(gozyasi)},
 basla(s){
  const p=s.koy('spino',-12.4,.3);p.olcek=BOY;p.yakin=.06;p.donme=2;s.don('spino',s.yer(4,0));p.poz='uzgun';p.hedef=null;
  s.git('feza',.5,0,1.4);s.don('feza',s.yer(8,0));s.feza.yon=Y.yon(s.m0);
  s.adimlar=0;s.oks=0;s.sabir=3;s.ipucu=2.1;s.genis=.42;s.surtmeli=true;s.enUzun=30;s.gec('dur')
 },
 adim(s,dt){
  const p=s.hay.spino,t=s.t,yol=[-1.5,-2.9,-4.35];
  // Kristal: yaklaştıkça hızlanan, büyüyen bir kalp.
  const ya=s.faz==='dur'?0:min(1,(s.adimlar+ (s.faz==='oksa'||s.faz==='bak'?1:0))/2),hz=mix(.8,1.35,ya),at=(s.nb=(s.nb||0)+dt*hz)%1;
  const vur=exp(-at*5)*S(0,.05,at)+.6*exp(-abs(at-.28)*16);
  if(s.faz!=='dur'){isik.visible=true;s.kr=vek(s,'krV').copy(s.F.kristal.position);isik.position.copy(s.kr);isik.material.opacity=(.10+.22*ya)*(1-.4*ya*0)+.32*vur*(.6+.4*ya);isik.scale.setScalar((.55+.35*ya)*(1+.5*vur));
   if(at<dt*hz)s.efekt('kalpTik',.75+.35*ya)}
  if(s.faz==='dur'){
   p.poz='uzgun';
   if(s.olunca(.3))s.yuz('merak',1,1.6);
   if(s.olunca(.55))s.jest('kulak',1.1);
   if(s.olunca(.7))s.ses('durdu5');
   if(s.olunca(1.5)){s.don('feza',s.yer(-5,0));s.yuz('sasirma',.6,1)}
   if(t>2.5)s.gec('yuz')
  }
  if(s.faz==='yuz'){
   // Yakından: buğulu göz, süzülen tek damla.
   const u=s.fazT;p.poz='uzgun';p.hedef=null;isik.visible=false;if(s.fazda(.2))s.efekt('sHm',.8);
   s.nokta('spino','bas',a);s.nokta('spino','burun',b);const g=K((u-.35)/1.7,0,1);gozyasi.visible=g>0&&g<1;
   c.subVectors(b,a).normalize();gozyasi.position.copy(a).addScaledVector(c,.10+.22*g);gozyasi.position.x+=.66-.02*g;gozyasi.position.y+=-.10-.5*g;gozyasi.scale.set(.05,.075,.05).multiplyScalar(S(0,.1,g)*(1-S(.92,1,g)));
   if(u>2.1){gozyasi.visible=false;s.gec('yaklas')}
  }
  if(s.faz==='yaklas'){
   const u=s.fazT;p.poz='uzgun';p.hedef=s.kemik('bas',vek(s,'hB'));s.bakNokta=s.nokta('spino','bas',vek(s,'bN'));
   if(u===0){s.tasi('feza',yol[0],-.05,-9,0);s.yuz('tedirgin',.75,3)}
   if(s.fazda(.15))s.ses('kalpgibi');
   if(s.fazda(.8))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.nokta('spino','burun',s.hedefler[0]);
   if(s.adimlar>=2&&s.feza.hiz<.05)s.gec('oksa')
  }
  if(s.faz==='oksa'){
   const u=s.fazT;p.poz='kokla';p.hedef=s.kemik('gogus',vek(s,'hB'));p.hedef.y+=.3;s.bakNokta=s.nokta('spino','burun',vek(s,'bN'));
   if(u===0){s.tasi('feza',-3.6,-.05,-9,0);s.tasi('spino',-3.6-7.9,.12,0,0);s.git('spino',-3.6-7.6,.1,.5);s.yuz('hayran',.8,2)}
   if(u>.35)oksa5(s,p,t);
   if(s.fazda(.3))s.ses('oksayalim');
   if(s.fazda(.9))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length)s.nokta('spino','burun',s.hedefler[0]);
   if(s.oks>=2&&(s.oT=(s.oT||0)+dt)>1.7)s.gec('bak')
  }
  if(s.faz==='bak'){
   const u=s.fazT;gozyasi.visible=false;
   // İkisi birden yolun ilerisine, uzaklara bakar.
   if(u===0){s.tasi('feza',-.6,-.75,9,-.2);s.tasi('spino',-8.6,1.4,9,.8);s.ses(s.no%2?'ozledi2':'ozledi');s.yuz('merak',1,3)}
   p.poz=u<1.4?'uzgun':'bak';p.hedef=s.yer(14,.6,2.6,vek(s,'uf'));s.bakNokta=p.hedef;
   if(s.fazda(1.5))s.efekt('uzunSes',.6);
   if(s.fazda(1.9)){s.jest('goster',1.6);s.yuz('gururlu',1,2)}
   if(u>3.5)s.son()
  }
 },
 dokun(s){
  if(s.faz==='yaklas'){if(s.feza.hiz>.3)return false;s.adimlar++;s.git('feza',[-1.5,-2.9,-4.35][min(2,s.adimlar)],-.05,1.1);s.efekt('ot',.35);s.puf(s.F.kristal.position,8,0x8ff6ff,.6,.35,'pirilti');return}
  if(s.faz==='oksa'){s.oks++;s.efekt('oksama',.8);s.nokta('spino','burun',a);a.y+=.25;s.kalp(a,3,.12);s.yuz('gulme',1,2);if(s.oks===2)s.efekt('mirilti',1)}
 },
 kamera(s){
  const u=s.fazT;
  if(s.faz==='dur')s.cek(s.yer(3.6-.1*s.t,-1.1,1.05,a),s.yer(-1.2,.12,1.3,b),50,s.t<.05,2);
  else if(s.faz==='yuz'){s.nokta('spino','bas',a);b.copy(a);b.z-=.5;b.y-=.1;a.x+=3.1;a.z-=2.7+.1*u;a.y+=.15;s.cek(a,b,44,u<=s.dt,2)}
  else if(s.faz==='yaklas'){const i=.6*s.adimlar;s.cek(s.yer(.9-i*1.4,1.5,1.45,a),s.yer(-5.2,0,1.35,b),50,u<=s.dt,1.8)}
  else if(s.faz==='oksa')s.cek(s.yer(-4.9,4.9-.06*u,1.5,a),s.yer(-5.25,-.05,1.5,b),mix(52,46,S(0,3,u)),u<=s.dt,1.8);
  else s.cek(s.yer(3.6,-1.9,1.0,a),s.yer(-2.4,.25,1.9,b),54,u<=s.dt,1.8)
 },
 bitir(s){isik.visible=false;gozyasi.visible=false;atla(s,13)}
});

/* ---------- 5. Kemik şarkısı: çana sen vur, Spinozor eşlik etsin ---------- */
ekle('canlar',{
 basla(s){
  const p=s.koy('spino',-13.5,1.6);p.olcek=BOY;p.ust=4.4;p.donme=2;p.yakin=.3;s.git('spino',-8.9,1.7);s.don('spino',s.yer(4,0));
  s.git('feza',.6,-.2,1.5);s.don('feza',s.yer(-6,.8));
  s.cal=0;s.son1=-9;s.sabir=2.1;s.ipucu=1.7;s.genis=.75;s.enUzun=20;s.gec('duy')
 },
 adim(s,dt){
  const p=s.hay.spino,t=s.t,q=t-s.son1;p.hedef=s.kemik('bas',vek(s,'hB'));s.bakNokta=s.nokta('spino','bas',vek(s,'bN'));
  if(s.faz==='duy'){
   p.poz='bak';
   if(s.olunca(.3)){s.ses(s.no%2?'canlar6':'canlar5');s.yuz('merak',1,2)}
   if(s.olunca(1))s.jest('kulak',1);
   if(t>1.9)s.gec('cal')
  }
  if(s.faz==='cal'){
   if(s.fazda(.2))s.hedefler.push(new T.Vector3());
   if(s.hedefler.length){s.hedefler[0].copy(s.nokta('spino','bas',a))}
   // Her çanda Spinozor başını eğer, Feza zıplar.
   p.poz=q<.9?(s.cal%2?'selam':'mutlu'):'gulumse';p.yat=q<1.1?.07*sin(q*9)*(1-q/1.1):0;
   const f=s.feza;f.h=q<.5?.24*sin(PI*q/.5):0;f.hal=f.h>.02?'zipla':undefined;f.sure=.5;
   if(s.cal>=4&&q>.9){f.h=0;f.hal=undefined;s.gec('koro')}
  }
  if(s.faz==='koro'){
   const u=s.fazT;p.yat=.05*sin(u*8);p.poz=u<2.3?'mutlu':'gulumse';
   if(u===0){s.ses('koro5');s.tek('sevin',1.8);s.yuz('kahkaha',1,2.8)}
   if(s.fazda(.2))s.efekt('sSevin',1);
   for(let i=0;i<8;i++)if(s.fazda(.1+i*.24))DV.iz45.calSira?.(i%2?1:2,s.R,i*3);
   if(s.fazda(1.6)){s.nokta('spino','bas',a);a.y+=.8;s.kalp(a,4,.2)}
   if(u>2.9)s.son()
  }
 },
 dokun(s){if(s.faz!=='cal'||s.t-s.son1<.42||s.cal>=4)return false;s.son1=s.t;DV.iz45.calSira?.(2,s.R,s.cal);s.cal++;s.yuz('gulme',1,1.2);s.nokta('spino','bas',a);a.y+=.7;s.puf(a,10,[0x14ceff,0xff4985,0xffac17,0x73df38][s.cal%4],1,.7,'pirilti')},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='duy')s.cek(s.yer(4.0-.1*s.t,-1.5,1.2,a),s.yer(-2.4,.2,2.0,b),58,s.t<.05,2);
  else if(s.faz==='cal')s.cek(s.yer(3.7,1.9,1.0,a),s.yer(-2.4,.35,2.15,b),58,u<=s.dt,2);
  else s.cek(s.yer(3.4-.25*u,-.6,.75,a),s.yer(-2.6,.4,2.25,b),62,u<=s.dt,2)
 },
 bitir(s){atla(s,30)}
});

/* ---------- 6. Dev ayak izi ---------- */
let izG=null;
// Üç parmaklı dev iz: topuk, uca doğru incelen parmaklar, sivri pençe uçları. x sağ, z geri (metre).
const IZ_B=5;
const izK=[[0,.80,.66,0,.45,.54],[0,.1,.30,0,-.55,.40],[0,-.55,.40,0,-1.30,.17],[0,-1.66,.13,0,-2.10,.01]].concat(...[-1,1].map(k=>[[k*.34,.28,.32,k*.86,-.30,.38],[k*.86,-.30,.38,k*1.36,-.88,.16],[k*1.60,-1.15,.13,k*1.90,-1.50,.01]]));
function izAlan(x,z){
 let o=9;for(const [ax,az,ar,bx,bz,br] of izK){
  const dx=bx-ax,dz=bz-az,t=min(1,max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-mix(ar,br,t)*(1+.05*sin(t*9)),h=max(0,.14-abs(o-d))/.14;
  o=min(o,d)-h*h*.035
 }return o
}
ekle('ayakizi',{
 kur({F}){
  // Kuma basılmış iz. Tek alan (izAlan: içeride eksi, dışarıda artı metre) hem biçimi hem boyayı verir.
  // Boya yarı saydamdır: yolun rengi alttan görünür, iz nereye konursa oranın kumundan olur.
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),D=im.data,al=(x,z)=>izAlan((x/N-.5)*IZ_B,(z/N-.5)*IZ_B);
  const ust=(n,r,gg,b,o)=>{const e=D[n+3]/255,k=o+e*(1-o);if(k<.004)return;D[n]=(r*o+D[n]*e*(1-o))/k;D[n+1]=(gg*o+D[n+1]*e*(1-o))/k;D[n+2]=(b*o+D[n+2]*e*(1-o))/k;D[n+3]=255*k};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const n=4*(y*N+x),X=x/N*9,Z=y/N*9,p=.5+.25*sin(X*2.1+1.7*sin(Z*1.3))+.25*sin(Z*2.7+1.9*sin(X*1.1)),d=al(x,y)+.03*(p-.5);
   if(d>.42)continue;
   const ex=al(x+3,y)-al(x-3,y),ez=al(x,y+3)-al(x,y-3),el=Math.hypot(ex,ez)||1,isik=(ez*.86-ex*.5)/el; // Feza'nın durduğu yandan gelen ışık: çukurun o duvarı gölgede, karşı duvarı aydınlık
   if(d>0){
    const k=S(.40,.10,d)*(.75+.5*(p-.5));
    isik>0?ust(n,255,238,210,.66*k*S(-.1,.5,isik)):ust(n,140,70,66,.26*k*S(0,.7,-isik));
    ust(n,255,232,200,.30*S(.16,.03,d))
   }else{
    // İçi fırça lekeli kum; çukurun ışık yanındaki duvarı keskin gölgeli, karşı duvarı aydınlık.
    const w=d+.05*(p-.5),l=.5+.5*sin(X*5.3+2.2*sin(Z*3.1));
    ust(n,168,82,70,.52);ust(n,128,54,58,.34*S(.50,.56,p));ust(n,232,150,112,.34*S(.60,.66,l)*S(.44,.38,p));
    if(isik>-.2)ust(n,84,30,48,.60*S(-.2,.35,isik)*(.6*S(-.150,-.135,w)+.4*S(-.27,-.25,w)));
    if(isik<0)ust(n,255,210,166,.62*S(0,.5,-isik)*S(-.105,-.09,w))
   }
   ust(n,84,34,44,.55*S(.026,.008,abs(d+.004))*(.35+.65*S(-.3,.5,isik)))
  }
  g.putImageData(im,0,0);
  const tx=new T.CanvasTexture(cv);tx.anisotropy=8;tx.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});DV.goruntu.hazirla(m,{lekesiz:true,cizgi:0});
  izG=new T.Mesh(new T.PlaneGeometry(IZ_B,IZ_B,56,56).rotateX(-PI/2),m);izG.renderOrder=2;izG.receiveShadow=true;
  {const q=izG.geometry.attributes.position;izG.kabar=Float32Array.from({length:q.count},(_,i)=>{const d=izAlan(q.getX(i),q.getZ(i));return d>0?.12*S(.42,.12,d)*S(-.02,.10,d):0})}
  izG.visible=false;F.kap.add(izG)
 },
 basla(s){
  s.yer(2.6,0,.02,izG.position);izG.rotation.y=-Math.atan(Y.egim(s.m0+2.6));izG.updateMatrixWorld(true);
  {const p=izG.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,0);a.fromBufferAttribute(p,i).applyMatrix4(izG.matrixWorld);p.setY(i,Y.yukseklik(a.x,a.z)+.03+izG.kabar[i]-izG.position.y)}p.needsUpdate=true}izG.visible=true;
  s.git('feza',.35,0,1.5);s.don('feza',s.yer(6,0));s.feza.yon=Y.yon(s.m0);
  const p=s.koy('spino',-16,3.2);p.olcek=BOY;p.ust=3.6;p.donme=1.6;p.yakin=.3;p.poz='normal';
  s.adimlar=0;s.sabir=2.2;s.ipucu=1.8;s.genis=.5;s.enUzun=20;s.gec('bul')
 },
 adim(s,dt){
  const f=s.feza,p=s.hay.spino,t=s.t,yol=[[.35,0],[2.0,0],[3.35,.95],[3.7,0],[3.35,-.95]];
  p.hedef=s.kemik('bas',vek(s,'hB'));
  if(s.faz==='bul'){
   if(s.olunca(.2))s.yuz('sasirma',1,1.4);
   if(s.olunca(.35))s.ses(s.no%2?'deviz6':'deviz5');
   s.bakNokta=s.yer(2.6,0,.1,vek(s,'iz'));
   if(t>1.5)s.gec('zipla')
  }
  if(s.faz==='zipla'){
   if(s.fazda(.1))s.hedefler.push(new T.Vector3());
   const n=min(4,s.adimlar+1);if(s.hedefler.length)s.yer(yol[n][0],yol[n][1],.3,s.hedefler[0]);
   // Parmaktan parmağa sıçrar.
   const q=(t-(s.z0??-9))/.55;
   if(q<1&&s.adimlar>0){const A=yol[s.adimlar-1],B=yol[s.adimlar],u=max(0,q),c1=s.yer(mix(A[0],B[0],u),mix(A[1],B[1],u),0,v);f.x=f.hx=c1.x;f.z=f.hz=c1.z;f.hiz=0;f.h=.55*sin(PI*u);f.hal='zipla';f.sure=.55}
   else{if(f.hal){f.hal=undefined;f.h=0;s.efekt('kon',.8);s.puf(s.yer(yol[s.adimlar][0],yol[s.adimlar][1],.08,a),10,0xffdca0,.8,.4,'toz')}if(s.adimlar>=4&&q>1.4)s.gec('dev')}
  }
  if(s.faz==='dev'){
   const u=s.fazT;
   if(u===0){s.tasi('feza',2.6,-.1,-8,.6);s.tasi('spino',-10.5,1.7,3,0);s.git('spino',-7.9,1.6);s.don('spino',s.yer(3,0))}
   p.poz=u<1.5?'bak':'gulumse';s.bakNokta=s.nokta('spino','bas',vek(s,'bN'));
   if(s.fazda(.3)){s.ses('izsahibi5');s.yuz('hayran',1,1.6)}
   if(s.fazda(1.5)){s.yuz('kahkaha',1,2);s.tek('el_salla',1.4)}
   if(s.fazda(1.9)){s.nokta('spino','bas',a);a.y+=.8;s.kalp(a,3,.2);s.efekt('mirilti',.9)}
   if(u>3.1)s.son()
  }
 },
 dokun(s){if(s.faz!=='zipla'||s.t-(s.z0??-9)<.7||s.adimlar>=4)return false;s.adimlar++;s.z0=s.t;const y=[[.35,0],[2.0,0],[3.35,.95],[3.7,0],[3.35,-.95]][s.adimlar];s.feza.hiz=0;s.don('feza',s.yer(y[0]+(s.adimlar>1?.4:2),y[1]*1.4));s.efekt('zipla',.8);s.efekt('halka'+s.adimlar,.6);s.yuz('gulme',1,1.2)},
 kamera(s){
  const u=s.fazT;
  if(s.faz==='bul')s.cek(s.yer(6.3,-2.0,3.1-.1*s.t,a),s.yer(2.1,.05,.35,b),54,s.t<.05,2);
  else if(s.faz==='zipla')s.cek(s.yer(6.9,-1.6,3.0,a),s.yer(2.5,0,.4,b),52,false,2);
  else s.cek(s.yer(5.7,-1.3,.95,a),s.yer(-1.2,.35,1.95,b),58,u<=s.dt,2)
 },
 bitir(s){izG.visible=false;atla(s,28)}
});
})();
