/* Kristal bir tane. Yol yıldızları ve sihir kıvılcımları ondan bağımsız. */
(function(){
'use strict';
const T=THREE,Y=DV.yol,{sin,cos,PI}=Math;
function kur(c){
 const sahne=c.sahne,kap=new T.Group(),g=new T.Group(),parcalar=[],renkler=[0xff5750,0xff9438,0xffdc22,0x5fd95c,0x3acfe4,0x668bfa,0xdf6aee],boya=new Map();
 sahne.add(kap);kap.add(g);
 const kutu=new T.BoxGeometry(1,1,1),top=new T.SphereGeometry(1,14,10),uc=new T.OctahedronGeometry(1),cub=new T.CylinderGeometry(1,1,1,12);
 const v=new T.Vector3(),mat=new T.Matrix4(),obj=new T.Object3D();
 function yeni(parent,geo,renk,x,y,z,w=1,h=1,d=1,parla=0){
   const ad=renk+'-'+parla;
   if(!boya.has(ad)){
    const mat=new T.MeshLambertMaterial({color:renk,emissive:renk,emissiveIntensity:parla,flatShading:geo===uc});
    DV.goruntu.hazirla(mat,{cizgi:parla?.5:1,lekesiz:true});boya.set(ad,mat)
   }
   const n=new T.Mesh(geo,boya.get(ad));parent.add(n);n.scale.set(w,h,d);n.position.set(x,y,z);return n
 }
 function grup(parent,x=0,y=0,z=0){let n=new T.Group();parent.add(n);n.position.set(x,y,z);return n}
 function ekle(parent,m,d,y=0){const n=grup(parent);Y.dunya(m,d,n.position);n.position.y+=y;return n}
 function haleli(){
   const a=document.createElement('canvas');a.width=a.height=96;
   const z=a.getContext('2d'),r=z.createRadialGradient(48,48,1,48,48,47);
   r.addColorStop(0,'#ffffff');r.addColorStop(.28,'rgba(255,255,246,.52)');r.addColorStop(.6,'rgba(255,255,230,.15)');r.addColorStop(1,'rgba(255,255,250,0)');
   z.fillStyle=r;z.fillRect(0,0,96,96);return new T.CanvasTexture(a)
 }
 const hale=haleli();
 function isik(p,col,w,op=.68){
   const k=new T.Sprite(new T.SpriteMaterial({map:hale,color:col,opacity:op,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
   p.add(k);k.scale.set(w,w,1);return k
 }
 const s=new T.Shape();
 for(let i=0;i<10;i++){const a=i*PI*.2,r=i%2?.54:1;s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
 s.closePath();const yildiz=new T.ExtrudeGeometry(s,{depth:.19,bevelSegments:3,bevelSize:.097,bevelThickness:.125,steps:1});yildiz.center();
 const yedi=Y.RENKTAS.map((e,i)=>{
  let u=ekle(g,e.m,e.d);const p=grup(u);
  yeni(p,yildiz,renkler[i],0,0,0,.65,.65,.58,.38);
  yeni(p,yildiz,0xfff2aa,0,0,.04,.54,.54,.72,.64);
  yeni(p,yildiz,renkler[i],0,0,.152,.38,.38,.45,.5);
  isik(u,renkler[i],3.9,.62);return {u,p,y:u.position.y}
 });
 const kristal=grup(g);
 const kesit=[[0,-.55],[.4,.04],[.31,.26],[.22,.33],[0,.33]].map(q=>new T.Vector2(...q));
 const elmas=new T.LatheGeometry(kesit,7);elmas.computeVertexNormals();
 yeni(kristal,elmas,0x12dafb,0,0,0,1,1,1,.53).material.flatShading=true;
 yeni(kristal,new T.TorusGeometry(.401,.032,7,7),0xffbd33,0,.045,0,1,1,1,.4).rotation.x=PI/2;
 yeni(kristal,uc,0xfffada,-.105,.11,.33,.056,.109,.04,1);
 isik(kristal,0x55eeff,2,.56);
 /* Saçılan parçalar: elle boyanmış küçük resimler, hepsi tek çizim. Türü renginden anlaşılır: su damlası, kum tozu,
    yaprak, taç yaprağı, pırıltı, kırıntı. Gerekirse puf'un son sözü ('pirilti','toz'...) seçer. */
 const max=148,TUR={damla:0,toz:1,yaprak:2,petal:3,pirilti:4,kirinti:5};
 function parcaResmi(){
  const q=document.createElement('canvas');q.width=384;q.height=256;const x=q.getContext('2d');
  // Kırmızı kanal: rengin tonu. Yeşil: beyaz ışık. İkisi de boyayla çizilir.
  const ton=(t,p)=>'rgb('+Math.round(t*255)+','+Math.round((p||0)*255)+',0)';
  function kap(no,ciz){x.save();x.beginPath();x.rect(no%3*128,Math.floor(no/3)*128,128,128);x.clip();x.translate(no%3*128+64,Math.floor(no/3)*128+64);x.lineJoin=x.lineCap='round';ciz();x.restore()}
  function sekil(yol,koyu,acik){x.beginPath();yol();x.closePath();x.strokeStyle=ton(.16);x.lineWidth=9;x.stroke();const g=x.createLinearGradient(-20,-40,24,44);g.addColorStop(0,ton(acik));g.addColorStop(1,ton(koyu));x.fillStyle=g;x.fill()}
  const isik=(a,b,r,r2,d)=>{x.fillStyle=ton(1,.9);x.beginPath();x.ellipse(a,b,r,r2,d||0,0,7);x.fill()};
  kap(0,()=>{sekil(()=>{x.moveTo(0,-50);x.bezierCurveTo(8,-22,34,-6,34,17);x.bezierCurveTo(34,38,18,50,0,50);x.bezierCurveTo(-18,50,-34,38,-34,17);x.bezierCurveTo(-34,-6,-8,-22,0,-50)},.74,1);isik(-13,16,7,13,.35);isik(12,34,4,3)});
  kap(1,()=>{for(const [a,b,r,t] of [[-22,10,27,.86],[21,12,28,.84],[0,-12,31,.97],[2,20,26,.8],[-14,-6,20,1.0],[20,-8,17,.98]]){const g=x.createRadialGradient(a-r*.25,b-r*.3,r*.2,a,b,r);g.addColorStop(0,ton(t,.22));g.addColorStop(.72,ton(t,.05));g.addColorStop(.93,ton(t*.86));g.addColorStop(1,'rgba('+Math.round(t*215)+',0,0,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
  kap(2,()=>{sekil(()=>{x.moveTo(0,-52);x.bezierCurveTo(32,-26,31,18,0,50);x.bezierCurveTo(-31,18,-32,-26,0,-52)},.7,1);x.strokeStyle=ton(.45);x.lineWidth=4;x.beginPath();x.moveTo(0,-34);x.quadraticCurveTo(4,4,0,46);for(const y of [-14,4,21]){x.moveTo(2,y+8);x.lineTo(15,y-5);x.moveTo(1,y+8);x.lineTo(-14,y-5)}x.stroke();isik(-11,-14,3.4,11,.35)});
  kap(3,()=>{sekil(()=>{x.moveTo(0,46);x.bezierCurveTo(-40,20,-42,-26,-17,-42);x.quadraticCurveTo(-6,-46,0,-32);x.quadraticCurveTo(6,-46,17,-42);x.bezierCurveTo(42,-26,40,20,0,46)},.74,1);x.strokeStyle=ton(.62);x.lineWidth=3.5;x.beginPath();for(const a of [-13,0,13]){x.moveTo(0,36);x.quadraticCurveTo(a*.9,8,a,-14)}x.stroke();isik(-19,-18,4,10,.35)});
  kap(4,()=>{sekil(()=>{for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?17:50,b=a+PI/8,n=i%2?50:17;i||x.moveTo(sin(a)*r,-cos(a)*r);x.quadraticCurveTo(sin(b)*19,-cos(b)*19,sin(a+PI/4)*n,-cos(a+PI/4)*n)}},.9,1);isik(0,0,13,13)});
  kap(5,()=>{sekil(()=>{x.moveTo(-28,-14);x.quadraticCurveTo(-8,-38,18,-27);x.quadraticCurveTo(40,-10,28,14);x.quadraticCurveTo(12,36,-14,27);x.quadraticCurveTo(-38,14,-28,-14)},.68,1);isik(-8,-13,9,4.5,-.4)});
  const tx=new T.CanvasTexture(q);tx.colorSpace=T.NoColorSpace;tx.anisotropy=4;return tx
 }
 const kareG=new T.PlaneGeometry(1,1),parcaBil=new T.InstancedBufferAttribute(new Float32Array(max*2),2);parcaBil.setUsage(T.DynamicDrawUsage);kareG.setAttribute('aParca',parcaBil);
 const parcaM=new T.MeshBasicMaterial({color:0xffffff,map:parcaResmi(),transparent:true,depthWrite:false,side:T.DoubleSide});
 DV.goruntu.hazirla(parcaM,{cizgi:0,lekesiz:true});
 parcaM.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec2 aParca;varying float vSol45;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vSol45=aParca.y;vMapUv=(vec2(mod(aParca.x,3.),1.-floor(aParca.x/3.))+uv)/vec2(3.,2.);');
  sh.fragmentShader='varying float vSol45;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 pr45=texture2D(map,vMapUv);').replace('#include <color_fragment>','#include <color_fragment>\n float to45=pr45.r;diffuseColor.rgb=mix(diffuseColor.rgb*to45,vec3(1.),pr45.g*.85);diffuseColor.a=pr45.a*vSol45;if(diffuseColor.a<.02)discard;')};
 parcaM.customProgramCacheKey=()=>'parca45';
 const vol=new T.InstancedMesh(kareG,parcaM,max);
 vol.name='Saçılan parçalar';vol.frustumCulled=false;vol.instanceMatrix.setUsage(T.DynamicDrawUsage);vol.count=0;vol.renderOrder=3;g.add(vol);
 const color=new T.Color(),rnd=DV.rasgele(993),hsl={},kSag=new T.Vector3(),kUst=new T.Vector3(),turler=new Map();
 vol.setColorAt(0,color);
 function turu(col){
  if(turler.has(col))return turler.get(col);
  color.setHex(col).getHSL(hsl,T.SRGBColorSpace);const {h,s,l}=hsl;
  const r=l>.93||h>.43&&h<.62?'damla':h>.19&&h<=.43?'yaprak':h>=.62||h<.03?'petal':h<.1&&l<.62?'kirinti':h<.135&&s<.9?'toz':'pirilti';
  turler.set(col,r);return r
 }
 function puf(pos,n=14,col=0xffc937,k=1,boy=1,tip){
  for(let i=0;i<n;i++){
   const a=rnd()*2*PI,r=(.51+2.2*rnd())*k;
   if(parcalar.length>=max)parcalar.shift();
   const ad=tip||(col?turu(col):['petal','pirilti','yaprak','petal'][i%4]);
   parcalar.push({x:pos.x,y:pos.y,z:pos.z,vx:cos(a)*r,vy:(.88+rnd()*3.24)*k*(ad==='toz'?.42:1),vz:sin(a)*r,s:(.05+.118*rnd())*boy,age:0,omur:(.54+.7*rnd())*(ad==='yaprak'||ad==='petal'?1.35:ad==='damla'?.85:1),f:rnd()*6.3,tur:TUR[ad],col:col||(renkler[i%7])});
  }
 }
 //          damla toz yaprak petal pırıltı kırıntı
 const BOY=[2.3,4.6,2.7,2.5,2.9,1.7],CEK=[4.4,.35,1.5,1.4,1.3,4.6],SURT=[.35,2.6,1.7,1.7,1.5,.4];
 function renk(dt){
   let j=0;const kq=c.kamera.quaternion;kSag.set(1,0,0).applyQuaternion(kq);kUst.set(0,1,0).applyQuaternion(kq);
   for(let i=parcalar.length-1;i>=0;i--){
    let p=parcalar[i];p.age+=dt;
    if(p.age>p.omur){parcalar.splice(i,1);continue}
    const a=p.age,u=a/p.omur,n=p.tur,q=SURT[n],yol=(1-Math.exp(-q*a))/q,sal=n===2||n===3?.12*sin(a*5+p.f)*Math.min(1,a*2):0;
    obj.position.set(p.x+p.vx*yol+sal,p.y+p.vy*yol-CEK[n]*a*a*(n===2||n===3?.6:1),p.z+p.vz*yol);
    // Kameraya yaklaşan parça küçülür, dibine gelen hiç çizilmez; ekranı kapatmasın.
    const uz=obj.position.distanceTo(c.kamera.position),yk=Math.max(0,Math.min(1,(uz-1.6)/3.4));if(yk<=0)continue;
    let d=Math.min(p.s*yk,uz*.022)*BOY[n],w=1,sol=1;
    if(n===1){d*=.55+.9*(1-Math.pow(1-u,2));sol=.8*DV.yum(0,.08,u)*(1-DV.yum(.35,1,u))}
    else{d*=DV.yum(0,.07,u)*(1-DV.yum(.62,1,u));if(n===4)d*=.78+.3*sin(a*17+p.f)}
    if(d<.002)continue;
    obj.quaternion.copy(kq);
    if(n===0){const vy=p.vy*Math.exp(-q*a)-2*CEK[0]*a,vx=p.vx*kSag.x+p.vz*kSag.z;obj.rotateZ(Math.atan2(-vx,vy*kUst.y+1e-4));w=.82}
    else if(n===2||n===3){obj.rotateZ(p.f+a*2.6*(i%2?1:-1));w=.35+.65*Math.abs(cos(a*4.2+p.f))}
    else obj.rotateZ(n===4?.35*sin(a*3+p.f):p.f+a*(n===1?.5:5));
    obj.scale.set(d*w,d,d);obj.updateMatrix();
    vol.setColorAt(j,color.setHex(p.col));parcaBil.setXY(j,n,sol);vol.setMatrixAt(j++,obj.matrix)
   }
   vol.count=j;vol.visible=j>0;if(j){vol.instanceMatrix.needsUpdate=true;vol.instanceColor.needsUpdate=true;parcaBil.needsUpdate=true}
 }
 // Sevgi kalpleri: yüze dönük, usulca yükselir.
 const ks=new T.Shape();ks.moveTo(0,-.5);ks.bezierCurveTo(-.9,.1,-.55,.75,0,.32);ks.bezierCurveTo(.55,.75,.9,.1,0,-.5);
 const kg=new T.ExtrudeGeometry(ks,{depth:.12,bevelSize:.08,bevelThickness:.08,bevelSegments:2,steps:1,curveSegments:8});kg.center();
 const km=new T.MeshLambertMaterial({color:0xff5f97,emissive:0xff5f97,emissiveIntensity:.35});DV.goruntu.hazirla(km,{cizgi:.6,lekesiz:true});
 const kalpler=[],kv=new T.InstancedMesh(kg,km,24);kv.frustumCulled=false;kv.instanceMatrix.setUsage(T.DynamicDrawUsage);kv.count=0;kv.visible=false;g.add(kv);
 function kalp(pos,n=3,boy=.13){for(let i=0;i<n;i++){if(kalpler.length>=24)kalpler.shift();kalpler.push({x:pos.x,y:pos.y,z:pos.z,a:-.13*i,f:rnd()*6.3,s:boy*(.7+.6*rnd()),r:.12+.2*rnd()})}}
 function kalpAdim(dt){
  let j=0;
  for(let i=kalpler.length-1;i>=0;i--){const p=kalpler[i];p.a+=dt;if(p.a>1.7){kalpler.splice(i,1);continue}if(p.a<=0)continue;
   const u=p.a/1.7,d=p.s*DV.yum(0,.16,u)*(1-DV.yum(.72,1,u));
   obj.position.set(p.x+p.r*sin(p.f+p.a*2.2),p.y+.72*u+.1*u*u,p.z+p.r*cos(p.f+p.a*1.7));
   obj.quaternion.copy(c.kamera.quaternion);obj.rotateZ(.28*sin(p.f+p.a*4));obj.scale.setScalar(d);obj.updateMatrix();kv.setMatrixAt(j++,obj.matrix)}
  kv.count=j;kv.visible=j>0;if(j)kv.instanceMatrix.needsUpdate=true
 }
 function topla(i){
  if(DV.durum.meyve.renkler[i])return;
  let d=DV.durum.meyve,e=yedi[i];d.renkler[i]=true;d.yildiz++;d.renk=d.yildiz;
  const p=e.u.position;puf(p,23,renkler[i],1.45,1,'pirilti');
  DV.olay('tasAl',{no:i,x:p.x,y:p.y,z:p.z,m:Y.RENKTAS[i].m,renk:renkler[i]})
 }
 function adim(dt,r){
  const t=r.t,m=r.m,o=DV.durum.oyuncu;
  for(let i=0;i<yedi.length;i++){
   const {u,p,y}=yedi[i],e=Y.RENKTAS[i],l=e.m-m;
   u.visible=!DV.durum.meyve.renkler[i]&&l<85&&l>-12;
   if(!u.visible)continue;
   let cerca=1-DV.yum(0,5,Math.abs(l));
   u.position.y=y+1.14+.19*sin(t*2.6+i)+cerca*Math.max(0,o.y-o.yer);
   const aciklik= Math.max(.07, DV.yum(.25,5.7,r.on?5.9-l:5.46+l));
   if(r.on){u.position.y+=.84*cerca;u.scale.setScalar(.79*aciklik*aciklik)}else u.scale.setScalar(aciklik);p.rotation.y=(r.on?PI:0)+sin(t*2.2+i)*.39;p.rotation.z=.125*sin(t*3.6);
   if(Math.abs(l)<1.28&&Math.abs(o.d-e.d)<(o.hal==='bin'||o.hal==='suzul'?3.3:2.08))topla(i)
  }
  renk(dt);kalpAdim(dt)
 }
 function kare(x){
   const pos=v.copy(x).project(c.kamera);return {x:(1+pos.x)*innerWidth*.5,y:(1-pos.y)*innerHeight*.5,z:pos.z}
 }
 const ipucu=document.createElement('div');
 ipucu.style.cssText='display:none;pointer-events:none;position:fixed;top:0;left:0;width:84px;height:84px;z-index:2;filter:drop-shadow(0 3px 2px #42234470)';
 ipucu.innerHTML='<svg viewBox="0 0 84 84" fill="none"><circle cx="42" cy="42" r="33" stroke="#ffe968" stroke-width="4" stroke-dasharray="5 8" stroke-linecap="round"/><g id="parmak45" stroke="#452347" stroke-linejoin="round" stroke-width="3" fill="#ffdfac"><path d="M57 78Q43 67 40 56Q38 49 44 49L51 56L41 35Q39 29 45 28Q49 27 51 32L58 46Q62 41 66 46Q70 43 72 48Q77 46 79 53Q84 71 73 78Z"/><path d="M55 79L77 72L80 81L58 84Z" fill="#54deb0"/></g></svg>';
 document.body.appendChild(ipucu);
 function isaret(x,t){
  if(!x){ipucu.style.display='none';return}
  let q=kare(x);if(q.z>1||q.z< -1)return isaret(null);
  ipucu.style.display='block';ipucu.style.transform='translate('+(q.x-42)+'px,'+(q.y-42)+'px) scale('+(1+.084*sin(t*5))+')';
  ipucu.lastChild.lastChild.setAttribute('transform','translate(0 '+(7*cos(t*5))+')')
 }
 DV.on('sifirla',()=>{parcalar.length=kalpler.length=0;isaret(null)});
 return {g,kap,kristal,puf,kalp,adim,ekle,yeni,grup,kutu,top,cub,uc,isik,kare,isaret,topla,yedi,renkler};
}
DV.takilar45={kur};
})();
