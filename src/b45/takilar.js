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
 const max=148,vol=new T.InstancedMesh(uc,new T.MeshBasicMaterial({color:0xffffff}),max);
 vol.frustumCulled=false;vol.instanceMatrix.setUsage(T.DynamicDrawUsage);vol.count=0;g.add(vol);
 const color=new T.Color(),rnd=DV.rasgele(993);
 vol.setColorAt(0,color);
 function puf(pos,n=14,col=0xffc937,k=1,boy=1){
  for(let i=0;i<n;i++){
   const a=rnd()*2*PI,r=(.51+2.2*rnd())*k;
   if(parcalar.length>=max)parcalar.shift();
   parcalar.push({x:pos.x,y:pos.y,z:pos.z,vx:cos(a)*r,vy:(.88+rnd()*3.24)*k,vz:sin(a)*r,s:(.05+.118*rnd())*boy,age:0,omur:.54+.7*rnd(),col:col||(renkler[i%7])});
  }
 }
 function renk(dt){
   let j=0;
   for(let i=parcalar.length-1;i>=0;i--){
    let p=parcalar[i];p.age+=dt;
    if(p.age>p.omur){parcalar.splice(i,1);continue}
    obj.position.set(p.x+p.vx*p.age,p.y+p.vy*p.age-2.6*p.age*p.age,p.z+p.vz*p.age);
    // Kameraya yaklaşan parça küçülür, dibine gelen hiç çizilmez; ekranı kapatmasın.
    const a=p.age,uz=obj.position.distanceTo(c.kamera.position),yk=Math.max(0,Math.min(1,(uz-1.6)/3.4));if(yk<=0)continue;
    const d=Math.min(p.s*yk,uz*.024)*(1-a/p.omur);
    obj.rotation.set(a*4,i*.89,a*6);obj.scale.set(d,d*2.3,d);obj.updateMatrix();
    vol.setColorAt(j,color.setHex(p.col));vol.setMatrixAt(j++,obj.matrix)
   }
   vol.count=j;vol.visible=j>0;if(j){vol.instanceMatrix.needsUpdate=true;vol.instanceColor.needsUpdate=true}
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
  const p=e.u.position;puf(p,23,renkler[i],1.45);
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
