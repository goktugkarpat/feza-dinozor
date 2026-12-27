/* Yakın sahneler. Feza yolda durur, kamera yüzlere iner, tek dokunuş ya da sürükleme.
   Çocuk hiç dokunmasa da biter. Kullanım: DV.sahneler45.ekle('ad', {m, basla(s), adim(s,dt), ...}). */
(function(){
'use strict';
const T=THREE,D=DV.durum,O=D.oyuncu,Y=DV.yol,S=DV.yum,K=DV.kis,mix=DV.kar,{sin,cos,PI,min,max,abs}=Math;
const liste={},sayac={};
// Raptor grubu -z'ye bakar, Feza +z'ye.
const hayYon=(dx,dz)=>Math.atan2(-dx,-dz),fezaYon=(dx,dz)=>Math.atan2(dx,dz);
function ekle(ad,tanim){tanim.ad=ad;liste[ad]=tanim}
function kur(ctx,F,can,ses,efekt){
 const v=new T.Vector3(),w=new T.Vector3();
 let s=null;
 /* ---------- yürüyenler ---------- */
 function yeniYuruyen(x,z,yon){return {x,z,yon,hx:x,hz:z,hiz:0,ust:2.4,ivme:6,bx:null,bz:0,donme:7,poz:'normal',hedef:null,h:0,egim:0,yat:0,vh:0}}
 function yurut(a,dt,feza){
  const dx=a.hx-a.x,dz=a.hz-a.z,u=Math.hypot(dx,dz);
  let v0=u<.02?0:min(a.ust,Math.sqrt(2*a.ivme*u*.6)+.05);
  a.hiz+=K(v0-a.hiz,-a.ivme*2*dt,a.ivme*dt);
  const yol=min(u,a.hiz*dt);
  if(u>1e-4){a.x+=dx/u*yol;a.z+=dz/u*yol}
  if(u<.02)a.hiz=0;
  let yon=null;
  if(u>.12&&a.hiz>.25&&!a.geri)yon=feza?fezaYon(dx,dz):hayYon(dx,dz);
  else if(a.bx!==null)yon=feza?fezaYon(a.bx-a.x,a.bz-a.z):hayYon(a.bx-a.x,a.bz-a.z);
  if(yon!==null){const f=DV.aciFark(a.yon,yon)*(1-Math.exp(-a.donme*dt));a.yon+=K(f,-6*dt,6*dt)}
 }
 /* ---------- sahnenin sahip olduğu araçlar ---------- */
 function yeni(R,tanim){
  const no=sayac[tanim.ad]=(sayac[tanim.ad]??(DV.ayar.sessiz?(+DV.ayar.tur||0)-1:Math.floor(Math.random()*3)-1))+1;
  const o={
   R,F,can,t:0,faz:'',fazT:0,no,ad:tanim.ad,m0:R.m,hay:{},hedefler:[],dokunus:0,surtme:0,bitti:false,ilk:true,istek:0,
   kam:{goz:new T.Vector3(),bak:new T.Vector3(),gen:44,kes:true,yumusak:3.2},poz:{},bakNokta:null,
   /* yolun yerel yeri: ileri metre, sağa metre, yerden yükseklik */
   yer(ileri,sag,h,c){Y.dunya(o.m0+ileri,sag,c=c||new T.Vector3());c.y+=h||0;return c},
   gec(ad){o.faz=ad;o.fazT=0;o.istek=0;o.hedefler.length=0},
   olunca(sn){return o.t>=sn&&o.t-o.dt<sn},
   fazda(sn){return o.fazT>=sn&&o.fazT-o.dt<sn},
   koy(ad,ileri,sag,bakIleri,bakSag){const p=o.yer(ileri,sag),b=o.yer(bakIleri??ileri+1,bakSag??sag);
     return o.hay[ad]=yeniYuruyen(p.x,p.z,hayYon(b.x-p.x,b.z-p.z))},
   git(ad,ileri,sag,ust){const a=ad==='feza'?o.feza:o.hay[ad],p=o.yer(ileri,sag,0,v);a.hx=p.x;a.hz=p.z;if(ust)a.ust=ust;return a},
   don(ad,p){const a=ad==='feza'?o.feza:o.hay[ad];if(p){a.bx=p.x;a.bz=p.z}else a.bx=null;return a},
   /* kesmede yer değiştirir (kadraj da kesilirken kullan) */
   tasi(ad,ileri,sag,bakIleri,bakSag){const a=ad==='feza'?o.feza:o.hay[ad],p=o.yer(ileri,sag,0,v),b=o.yer(bakIleri,bakSag,0,w);
     Object.assign(a,{x:p.x,z:p.z,hx:p.x,hz:p.z,hiz:0,bx:b.x,bz:b.z,h:0,yat:0,geri:false,itme:0,sokul:0,temas:0,yon:(ad==='feza'?fezaYon:hayYon)(b.x-p.x,b.z-p.z)});return a},
   /* Feza ad'ın burnunu okşar: burun ele uzanır, el burnu izler. yan: 'R' | 'L' */
   oksa(ad,yan,q){const a=o.hay[ad],e=o['e'+yan]=o['e'+yan]||new T.Vector3(),g=o.kemik('gogus',w);a.temas=.36;o.nokta(ad,'burun',e);
     e.y=min(e.y+.03,g.y+.36)+.018*sin(q*9);e.x+=.03*sin(q*4.5);o.poz['el'+yan]=e},
   nokta(ad,n,c){const x=can[ad];c=c||new T.Vector3();if(n==='bas'&&!x.nokta('bas',c))x.bas.getWorldPosition(c);else x.nokta(n,c);return c},
   kemik(n,c){c=c||new T.Vector3();const k=DV.moduller.oyuncu.ic.KEM[n];if(k)k.getWorldPosition(c);else c.set(O.x,O.y+1,O.z);return c},
   yuz(ad,guc,sn){DV.yuz?.iste?.(ad,guc,sn)},
   jest(ad,sn){DV.moduller.oyuncu.jest(ad,sn)},
   tek(ad,sn){DV.moduller.oyuncu.ic.tekOynat?.(ad,sn,1)},
   ses:(ad)=>ses(ad,true),efekt,
   puf(p,n,renk,guc,boy,tip){F.puf(p,n,renk,guc,boy||.4,tip)},kalp(p,n,boy){F.kalp(p,n,boy)},
   /* kamera: bu karede istenen yer; kes=true yeni çekim */
   cek(goz,bak,gen,kes,yumusak){const k=o.kam;k.goz.copy(goz);k.bak.copy(bak);k.gen=gen||44;k.yumusak=yumusak||3.2;if(kes)k.kes=true},
   son(){o.bitti=true}
  };
  o.feza=yeniYuruyen(O.x,O.z,O.yon);o.feza.ust=1.5;
  return o
 }
 function basla(ad,R){
  s=yeni(R,liste[ad]);R.sahne=s;R.sahnePoz=s.poz;
  s.dt=0;liste[ad].basla(s);
  // İlk kare kesmedir: uyuyan çoktan yatmış, çekiştiren çoktan asılmış olsun.
  for(const h in s.hay){const a=s.hay[h],x=can[h];x.grup.position.set(a.x,Y.yukseklik(a.x,a.z)+a.h,a.z);x.grup.rotation.set(0,a.yon,0);for(let i=40;i>=0;i--)x.adim(R.t-1-i*.05,0,a.poz,a.hedef)}
  adim(0);return s
 }
 function adim(dt){
  if(!s)return true;
  s.dt=dt;s.t+=dt;s.fazT+=dt;
  F.isaret(null);
  liste[s.ad].adim(s,dt);
  yurut(s.feza,dt,true);
  for(const ad in s.hay)yurut(s.hay[ad],dt,false);
  // Beklenen dokunuş: ipucu kendiliğinden, sonra sahne kendi kendine ilerler.
  if(s.hedefler.length){
   s.istek+=dt;
   if(s.istek>(s.ipucu??2.6)&&!DV.ayar.oto)F.isaret(s.hedefler[0],s.R.t);
   if(s.istek>(DV.ayar.oto?1.3:s.sabir??6)){s.kendi=true;dokundu(0,false);s.kendi=false}
  }
  if(s.t>(s.enUzun||20))s.bitti=true;
  return s.bitti
 }
 function dokundu(i,suruk){
  const eski=s.istek;s.istek=0;s.dokunus++;
  if(liste[s.ad].dokun(s,i,suruk)===false)s.istek=eski
 }
 function dokun(x,y,bas){
  if(!s||!s.hedefler.length||s.istek<.12)return true;
  let en=Infinity,k=-1;
  s.hedefler.forEach((p,i)=>{const q=F.kare(p),u=Math.hypot(x-q.x,y-q.y);if(q.z<1&&u<en){en=u;k=i}});
  const r=max(80,innerHeight*(s.genis||.24));
  if(bas){
   s.sx=x;s.sy=y;
   if(k>=0&&en<r)dokundu(k,false);
   else{ // boşa dokunuş da güzel bir şey yapar ve yardımı öne çeker
    const p=w.set(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(ctx.kamera).sub(ctx.kamera.position).normalize().multiplyScalar(3.4).add(ctx.kamera.position);
    F.puf(p,6,0,.55,.45);s.istek=max(s.istek,s.ipucu??2.6)
   }
  }else if(s.surtmeli){
   const u=Math.hypot(x-(s.sx??x),y-(s.sy??y));
   if(u>innerHeight*.07){s.sx=x;s.sy=y;if(k>=0&&en<r*1.25)dokundu(k,true)}
  }
  return true
 }
 /* Burun, çene ve baş Feza'nın başına ve gövdesine girmez: gerekirse dinozor usulca geri durur. */
 const kb=new T.Vector3(),kg=new T.Vector3(),uclar=[0,1,2,3].map(()=>new T.Vector3());
 function kolla(a,x,dt){
  const f=s.feza;s.kemik('bas',kb);kb.y+=.09;s.kemik('gogus',kg);
  x.nokta('burun',uclar[0]);x.nokta('agiz',uclar[1]);x.bas.getWorldPosition(uclar[3]);uclar[2].lerpVectors(uclar[0],uclar[3],.5);uclar[1].y-=.05;
  const dx=a.x-f.x,dz=a.z-f.z,u=Math.hypot(dx,dz)||1;let gerek=0;
  for(const p of uclar)for(let i=0;i<2;i++){
   const q=i?kg:kb,r=(i?.17:.2)+(a.yakin??.13),X=p.x+dx/u*(a.itme||0)-q.x,Y1=p.y-q.y,Z=p.z+dz/u*(a.itme||0)-q.z;
   const y2=r*r-Y1*Y1;if(y2<=0)continue;
   const il=X*dx/u+Z*dz/u,yan2=X*X+Z*Z-il*il;if(yan2>=y2)continue;
   gerek=max(gerek,Math.sqrt(y2-yan2)-il)
  }
  a.itme=max(0,(a.itme||0)+(gerek>0?min(gerek,3.2*dt+.002):gerek<-.0?0:-.0));
  if(!gerek)a.itme*=Math.exp(-1.2*dt);
  // Okşanan burun, elin yetiştiği yere kadar kendisi sokulur.
  let y=0;if(a.temas){const X=uclar[0].x-kg.x,Z=uclar[0].z-kg.z;y=min(0,a.temas-Math.hypot(X,Z)+0);y=max(y,-.45)}
  a.sokul=(a.sokul||0)+(y-(a.sokul||0))*(1-Math.exp(-4*dt));if(gerek>0&&a.sokul<0)a.sokul=min(0,a.sokul+gerek);
  if(a.sokul<-.001){const g=x.grup;g.position.x+=dx/u*a.sokul;g.position.z+=dz/u*a.sokul;g.updateMatrixWorld(true)}
  if(a.itme>.001){const g=x.grup;g.position.x+=dx/u*a.itme;g.position.z+=dz/u*a.itme;g.updateMatrixWorld(true)}
 }
 /* Oyuncunun ve dinozorların bu karedeki yeri (kos() çalıştıktan sonra) */
 function yerlestir(dt){
  const f=s.feza,m=-f.z;
  O.x=f.x;O.z=f.z;O.yer=Y.yukseklik(f.x,f.z);O.y=O.yer+(f.h||0);O.yon=f.yon;O.m=m;O.d=f.x-Y.egri(m);O.hiz=abs(f.hiz);
  O.hal=f.hal||(f.h>.02?'zipla':f.hiz>2?'kos':f.hiz>.2?'yuru':'dur');if(f.sure)O.sure=f.sure;
  s.R.yon=s.R.sonCizimYon=f.yon;
  for(const ad in s.hay){
   const a=s.hay[ad],x=can[ad],g=x.grup;if(a.yok)continue;
   g.visible=true;g.position.set(a.x,Y.yukseklik(a.x,a.z)+a.h,a.z);
   g.rotation.set(a.egim,a.yon,a.yat);g.scale.setScalar(a.olcek||1);
   x.adim(s.R.t,a.hiz*(a.geri?-1:1),a.poz,a.hedef);
   kolla(a,x,dt);
  }
  liste[s.ad].cizim?.(s,dt)
 }
 function kamera(goz,hedef,cam,dt){
  const k=s.kam;liste[s.ad].kamera?.(s,dt);
  // Dar ekranda yüzler iki yandan kesilmesin.
  let gen=k.gen;const en=innerWidth/innerHeight;
  if(en<1.3)gen=2*Math.atan(Math.tan(gen*PI/360)*1.3/max(.5,en))*180/PI;
  const kes=k.kes;k.kes=false;
  v.copy(k.goz);v.y=max(v.y,Y.yukseklik(v.x,v.z)+.28);
  if(kes){goz.copy(v);hedef.copy(k.bak);cam.fov=gen}
  else{const u=1-Math.exp(-k.yumusak*dt);goz.lerp(v,u);hedef.lerp(k.bak,u);cam.fov=mix(cam.fov,gen,u)}
  return kes
 }
 function bitir(){
  const R=s.R,f=s.feza;R.m=K(-f.z,s.m0,s.m0+20);R.d=f.x-Y.egri(R.m);
  liste[s.ad].bitir?.(s);s=null;R.sahne=null;R.sahnePoz=null;F.isaret(null)
 }
 function birak(){if(s){liste[s.ad].bitir?.(s);s.R.sahnePoz=null;s=null}F.isaret(null)}
 for(const ad in liste)liste[ad].kur?.({ctx,F,can});
 return {basla,adim,dokun,yerlestir,kamera,bitir,birak,var:ad=>!!liste[ad],get s(){return s}}
}
DV.sahneler45={ekle,kur,liste,hayYon,fezaYon};
})();
