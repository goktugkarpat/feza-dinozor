/* Üç kütük üç ayrı şaka: ilki savrulur (orman.js), ikincisi yuvarlanıp dereye köprü olur, üçüncünün içinden minik bir ankilozor çıkar. */
(function(){
'use strict';
const T=THREE,Y=DV.yol,S=DV.yum,K=DV.kis,mix=DV.kar,O=DV.durum.oyuncu,{sin,cos,PI,abs,min,max}=Math;
const KOPRU=870,YAVRU=929,BAS=873.38,DERE=878.2,EN=2.35,SAL=[876.75,878.2,879.65];
function kur(ctx,F,can,ses,efekt){
 const ilk=F.g.getObjectByName('Yosunlu kütük'),tomruk=ilk.parent,geo=ilk.geometry,mal=ilk.material,a=new T.Vector3(),b=new T.Vector3();
 const kap=F.grup(F.g),parca=[];
 for(let i=0;i<4;i++){const n=new T.Mesh(geo,mal);n.castShadow=n.receiveShadow=true;n.visible=false;n.rotation.order='XYZ';kap.add(n);parca.push(n)}
 /* ---------- dere ---------- */
 const dere=F.grup(F.g);dere.visible=false;
 (function(){
  const p=[],c=[],ix=[],r=new T.Color(),su=[0x8a6a3f,0xeafff6,0x54d8d6,0x2aa9c9,0x2499c2,0x2aa9c9,0x54d8d6,0xeafff6,0x8a6a3f],v0=[-1.16,-1,-.86,-.45,0,.45,.86,1,1.16],n=48;
  for(let i=0;i<=n;i++){
   const d=-17+34*i/n;
   for(let j=0;j<9;j++){
    const dal=.22*sin(d*1.3+(j<4?0:2.1))+.12*sin(d*3.1+j),m=DERE+v0[j]*EN+(j===4?0:dal);
    Y.dunya(m,d,a);p.push(a.x,a.y+(j===0||j===8?.02:.05),a.z);r.setHex(su[j]);if(j>1&&j<7&&(i+j)%5===0)r.lerp(new T.Color(0xb8fff2),.45);c.push(r.r,r.g,r.b)
   }
   if(i)for(let j=0;j<8;j++){const k=i*9+j;ix.push(k-9,k,k-8,k-8,k,k+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});DV.goruntu.hazirla(mt,{cizgi:.6,lekesiz:true});
  const su1=new T.Mesh(g,mt);su1.receiveShadow=true;su1.name='Minik dere';dere.add(su1);
  // Kıyı taşları
  const tg=new T.IcosahedronGeometry(1,1),tm=DV.diyar45.boyali(new T.MeshLambertMaterial({color:0xffffff})),ts=new T.InstancedMesh(tg,tm,44),o=new T.Object3D(),rnd=DV.rasgele(870);
  for(let i=0;i<44;i++){
   const yan=i%2?1:-1,d=(i<30?1:-1)*(3.1+rnd()*11)*(rnd()<.5?1:-1),m=DERE+yan*(EN*1.18+rnd()*.35);Y.dunya(m,d,a);const s=.16+.3*rnd();
   o.position.set(a.x,a.y+s*.2,a.z);o.rotation.set(rnd()*3,rnd()*6,rnd()*3);o.scale.set(s*1.3,s*.8,s);o.updateMatrix();ts.setMatrixAt(i,o.matrix);ts.setColorAt(i,r.setHex([0x7f93b8,0x97a8c4,0x6b7fa6,0xa9b9a0][i%4]))
  }
  ts.castShadow=ts.receiveShadow=true;ts.frustumCulled=false;dere.add(ts)
 })();
 const kopukM=new T.MeshBasicMaterial({color:0xf2fffb,transparent:true,opacity:.75,depthWrite:false}),kopuk=new T.InstancedMesh(new T.CircleGeometry(1,10),kopukM,26),ko=new T.Object3D();kopuk.frustumCulled=false;kopuk.instanceMatrix.setUsage(T.DynamicDrawUsage);dere.add(kopuk);
 /* ---------- minik ankilozor ---------- */
 const yavru=DV.canli45.yap('ankilo',true);yavru.grup.visible=false;ctx.sahne.add(yavru.grup);yavru.bas.scale.set(1.5,1.5,.92);
 let vur={},R0=null,yer={m:0,d:0,yon:0};
 function sifirla(){vur={};dere.visible=false;yavru.grup.visible=false;for(const n of parca)n.visible=false}
 const buyume=(m)=>1-S(27,39,m);
 /* Ankilo köprünün üstünden geçerken yükselir. */
 function yukselti(m){return vur[KOPRU]?.19*S(SAL[0]-1.7,SAL[0]-.6,m)*(1-S(SAL[2]+.6,SAL[2]+1.7,m)):0}
 function yuvarla(i,m,d,h,tur,yan){Y.dunya(m,d,a);const n=parca[i];n.visible=true;n.position.set(a.x,a.y+h,a.z);n.rotation.set(-tur,yan||0,0);n.scale.setScalar(1)}
 function adim(dt,r){kapiSozu(r);
  if(r!==R0){R0=r;sifirla()}
  const m=r.m,t=r.t;
  dere.visible=m>790&&m<925;
  if(dere.visible){for(let i=0;i<26;i++){const u=(i*.381+t*.055*(1+i%3*.3))%1,d=-15+30*u,q=((i*.618)%1-.5)*1.5;Y.dunya(DERE+q*EN,d,a);ko.position.set(a.x,a.y+.075,a.z);ko.rotation.set(-PI/2,0,i);const s=.05+.07*((i*.27)%1);ko.scale.set(s*2.2*sin(PI*u),s*sin(PI*u),1);ko.updateMatrix();kopuk.setMatrixAt(i,ko.matrix)}kopuk.instanceMatrix.needsUpdate=true}
  for(const n of parca)n.visible=false;
  for(const d of [KOPRU,YAVRU])if(r.vurus>0&&abs(m-d)<4&&!vur[d]&&r.vurus<.67)vur[d]=t;
  // 2. kütük: dört parça yuvarlanır, üçü derenin içine oturur, biri kenarda kalır.
  if(vur[KOPRU]&&m<915){
   tomruk.visible=false;const q=t-vur[KOPRU];
   for(let i=0;i<4;i++){
    const d0=3.28*(i-1.5);
    if(i===3){const u=S(0,1.7,q);yuvarla(i,BAS+3.6*u,d0+3.4*u,.76+.35*sin(PI*min(1,q/.5)),6*u,-.7*u);continue}
    const sira=[1,0,2][i],gec=.16*sira,u=K((q-gec)/(1.05+.18*sira),0,1),y=u*u*(3-2*u),mm=mix(BAS,SAL[2-sira],y),bat=S(.8,1,u);
    yuvarla(i,mm,mix(d0,0,S(.05,.85,u)),mix(.76,-.70,bat)+.34*sin(PI*K((q-gec)/.45,0,1))+.05*sin(PI*S(1,1.35,q-gec)),(mm-BAS)/.9,.0);
    if(q-gec>=1.03+.18*sira&&q-dt-gec<1.03+.18*sira){Y.dunya(SAL[2-sira],0,b);b.y+=.2;F.puf(b,16,0xaef6ff,1.2,.8);efekt('su',.7)}
   }
   if(q>=1.2&&q-dt<1.2)ses('kopru4',true)
  }
  // 3. kütük: içinden minik çıkar.
  r.yavruYakin=0;
  if(vur[YAVRU]&&m<1010){
   const q=t-vur[YAVRU],C=YAVRU+3.38;
   if(m<YAVRU+22){
    tomruk.visible=false;
    for(let i=0;i<4;i++){
     const s=i<2?-1:1,ic=i===1||i===2,g=ic?S(.95,1.75,q):S(0,.9,q),d0=3.28*(i-1.5);
     yuvarla(i,C+(ic?.4:1.6)*g,d0+s*(ic?3.6:4.6)*g,.76+(ic&&q<.95?.05*abs(sin(q*23)):.5*sin(PI*K(g,0,1))*.6),(ic?1:2)*g,s*-.75*g)
    }
   }
   if(q>=.2&&q-dt<.2)ses('icinde',true);
   if(q>=.9&&q-dt<.9){Y.dunya(C,0,b);b.y+=.6;F.puf(b,26,0xffd977,1.5,.9);efekt('meyveAl4',.8)}
   const g=yavru.grup,ben=can.ankilo.grup;g.visible=true;
   let mm=C+.1,dd=0,poz='sasir',h=.42*sin(PI*S(1.15,1.75,q)),hiz=0,yon=.25+.35*sin(q*2.1)*(1-S(1.9,2.3,q))+(.62-.25)*S(2.15,2.75,q)-Math.atan(Y.egim(C)),boy=S(.25,.95,q);
   if(q>1.9)poz='normal';
   if(q>=1.7&&q-dt<1.7)ses('yavru4',true);
   if(q>2.3){ // annesinin burnuna koşar
    can.ankilo.nokta('burun',b);const u=S(2.3,3.2,q);mm=mix(C+.1,min(C+.05,-b.z+.62),u);dd=.42*u;hiz=u>0&&u<1?1.2:0;poz=q>3.2?'bak':'normal'
   }
   if(q>=3.1&&q-dt<3.1){can.ankilo.nokta('burun',b);b.y+=.35;F.kalp(b,5,.17);efekt('gidikSes',.8)}
   if(m>YAVRU+.02||r.dur!=='vur'){ // sonra yanında tıpış tıpış
    if(!yer.t||yer.t<vur[YAVRU])yer={t,m:mm,d:dd,yon};
    const w=S(0,1.5,t-yer.t),M=min(m,965)+1.9+.25*sin(t*.9);
    const mh=mix(yer.m,M+1.1*sin(PI*w),w),dh=mix(yer.d,2.6,S(0,.55,w));hiz=m<965?r.v:0;
    mm=max(mh,yer.son||0);yer.son=mm;dd=dh;yon=yer.yon+DV.aciFark(yer.yon,(m<966?0:PI*.75)-Math.atan(Y.egim(mm)))*S(.0,.45,w);poz='mutlu';h=hiz>1?.10*abs(sin(t*6.5)):0;boy=1
   }
   Y.dunya(mm,dd,g.position);g.position.y+=h;g.rotation.set(0,yon,0);g.scale.setScalar(max(.001,boy*.4));
   yavru.adim(t,hiz,poz,r.dur==='vur'?DV.ctx.kamera.position:null);
   r.yavruYakin=q>1.0&&r.dur==='vur'?1:0
  }else yavru.grup.visible=false
 }
/* Şekil kapısı (m 1240): çocuk şekli bulamazken susma. Her seferinde başka bir ipucu; doğru dokunuşta kaç şekil kaldığını söyler. */
 let kapi=null;
 function kapiSozu(r){
  if(r.dur!=='kapi'){kapi=null;return}
  if(!kapi)kapi={no:0,oyma:0,t:r.t};r.hatirlatma=true; // yaris.js'nin tek seferlik hatırlatması yerine
  const kayitli=ad=>!!window.SES_SURE?.['v'+ad],o=r.oyma||0;
  if(r.bek>1&&o>kapi.oyma&&o<3){kapi.oyma=o;kapi.t=r.t;const ad=o===1?'kapi5':'kapi6';if(kayitli(ad))ses(ad,true);return}
  if(r.sonra||r.t-Math.max(r.sonSoz,kapi.t)<8||DV.ses?.kalan?.()>.2)return;
  const ad=['kapi3','kapi7','kapi4','kapi2'][kapi.no++%4];
  if(kayitli(ad))ses(ad,true);kapi.t=r.t
 }
 return {adim,yukselti,sifirla,yavru}
}
DV.kutukler45={kur};
})();
