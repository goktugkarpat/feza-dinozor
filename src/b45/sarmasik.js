/* Dört çiçek boğazı. Geçişte yumuşak hızlanma, iki el gerçek tutamağın üzerinde. */
(function(){
'use strict';
const {sin,cos,PI,abs,max,min}=Math,T=THREE,Y=DV.yol,S=DV.yum,M=DV.kar,K=DV.kis;
const yerler=[354,404,454,504],tonlar=[
 [0xff3866,0xff96ba,0xffef66,0xff7b27],[0x8b47fc,0xe09fff,0xffc237,0xff714d],
 [0xff7638,0xffc649,0xfff682,0xe94752],[0x19c1d1,0x71ffec,0xffed58,0xff7647]];
function kur(F){
 const a=new T.Vector3(),b=new T.Vector3(),h=new T.Vector3(),v=new T.Vector3(),k1=new T.Vector3(),k2=new T.Vector3(),y=new T.Vector3(0,1,0);
 const q=new T.Quaternion(),e=new T.Euler(),mat=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),cc=new T.Color();
 const tohum=DV.rasgele(481560);
 const boya=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true});
 DV.goruntu.hazirla(boya,{cizgi:1,tarama:false,lekesiz:true});
 const top=new T.SphereGeometry(1,8,5),dal=new T.CylinderGeometry(.87,1,1,9,1,false);
 // Çiçeklerin dipleri mor gölgeli, uçları tereyağı sarısı. Çizgiler yüzeyin parçası.
 function boyaDeseni(g,boru){
   const c=[],p=g.attributes.position;
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j),a=Math.atan2(z,x);
     const band=boru?.81+.17*cos(a*3+.33):.53+.25*y+.16*z-.115*x+.09*cos(a*4);
     c.push(band*1.04+.054,band*.99+.036*max(0,y),band*.78+.149);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 }
 boyaDeseni(top,false);boyaDeseni(dal,true);
 function kat(g,ge,n,adi,golge=false){
   const o=new T.InstancedMesh(ge,boya,n);o.name=adi;o.count=0;o.frustumCulled=false;o.setColorAt(0,cc.setHex(0xffffff));
   o.castShadow=golge&&DV.pc;o.receiveShadow=true;g.add(o);return o
 }
 function ek(h,renk){
   h.setMatrixAt(h.count,mat.compose(p,q,s));h.setColorAt(h.count++,cc.setHex(renk))
 }
 function tane(k,x,y,z,w,u,d,c,rx=0,ry=0,rz=0){
   p.set(x,y,z);s.set(w,u,d);q.setFromEuler(e.set(rx,ry,rz,'YXZ'));ek(k,c)
 }
 function bag(k,x,y1,z,xx,yy,zz,r,c){
   v.set(xx-x,yy-y1,zz-z);const l=v.length();
   if(l<.001)return;
   q.setFromUnitVectors(y,v.multiplyScalar(1/l));p.set((x+xx)/2,(y1+yy)/2,(z+zz)/2);s.set(r,l+.02,r);ek(k,c)
 }
 function cicek(k,x,y,z,boy,renk,don,adet=7){
   for(let i=0;i<adet;i++){
     const u=i*PI*2/adet+don, r=.59*boy;
     tane(k,x+sin(u)*r,y+.027*boy,z+cos(u)*r,.345*boy,.18*boy,.586*boy,renk[i%3===1?1:0],-.17,u)
   }
   tane(k,x,y+.19*boy,z,boy*.45,boy*.29,boy*.45,renk[3]);
   tane(k,x,y+.31*boy,z,boy*.36,boy*.24,boy*.36,renk[2]);
   for(let i=0;i<6;i++){
     const u=i*PI/3+don;
     tane(k,x+sin(u)*.265*boy,y+.474*boy,z+cos(u)*.265*boy,.066*boy,.06*boy,.09*boy,0xfff4a3,0,u)
   }
 }
 /* Gövde ve dallar: tek parça, kıvrımlı, damarlı boru. Dipteki kökler her noktada yamacın kendisine gömülür. */
 const kabuk=DV.diyar45.boyali(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),.6,.23);
 function govde(g,ad,L,koklu,tohumu=0){
   const yol=new T.CatmullRomCurve3(L.map(n=>new T.Vector3(n[0],n[1],n[2])),false,'centripetal');
   const uz=yol.getLength(),N=DV.pc?20:12,M1=Math.max(5,Math.ceil(uz/(DV.pc?.42:.7))),P=[],C=[],I=[];
   const t1=new T.Vector3(),n1=new T.Vector3(),b1=new T.Vector3(),o=new T.Vector3(),koyu=new T.Color(0x4a2418),acik=new T.Color(0xb0643a),yosun=new T.Color(0x5f8f35);
   const uzat=koklu?3.2:1; // boya gövde boyunca uzasın: ağaç kabuğu gibi boyuna çizgiler
   const f0=yol.getTangent(0);n1.set(0,0,1).addScaledVector(f0,-f0.z).normalize();
   for(let j=0;j<=M1;j++){
     const w=j/M1,h=w*uz;yol.getPoint(w,o);yol.getTangent(w,t1);
     n1.addScaledVector(t1,-n1.dot(t1)).normalize();b1.crossVectors(t1,n1);
     // Yarıçap, uğranan noktalar arasında yumuşak geçer.
     let yr=L[L.length-1][3];const wq=w*(L.length-1),k=min(L.length-2,Math.floor(wq));yr=M(L[k][3],L[k+1][3],wq-k);
     const dip=koklu?Math.pow(1-S(0,2.7,h),1.6):0;
     for(let i=0;i<=N;i++){
       const an=i/N*PI*2,kok=.5+.5*cos(an*5+tohumu),damar=.07*cos(an*7+h*.42+tohumu)+.035*cos(an*3-h*.7);
       const R=yr*(1+damar+dip*(.2+.5*kok*kok));
       v.set(o.x+(n1.x*cos(an)+b1.x*sin(an))*R,o.y+(n1.y*cos(an)+b1.y*sin(an))*R,o.z+(n1.z*cos(an)+b1.z*sin(an))*R);
       // Alt halkalar yamacı izler, en alttaki toprağın içinde kalır.
       if(dip>0){const yy=Y.yukseklik(v.x,v.z)-.45;v.y=M(v.y,yy+h*(.5+.5*(1-dip)),dip)}
       P.push(v.x,v.y/uzat,v.z);
       cc.copy(koyu).lerp(acik,K(.48+4.2*damar-.2*dip+.1*sin(h*2.3+an*2),0,1));
       if(koklu)cc.lerp(yosun,.5*(1-S(.5,3.2,h))*S(.35,.9,.5+.5*cos(an*2+tohumu)));
       C.push(cc.r,cc.g,cc.b);
       if(i&&j){const q=P.length/3-1,e=q-N-1;I.push(e-1,q-1,e,q-1,q,e)}
     }
   }
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('color',new T.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();
   // Dikişteki iki köşe aynı ışığı alsın.
   const nn=ge.attributes.normal;for(let j=0;j<=M1;j++){const x=j*(N+1),y2=x+N;v.set(nn.getX(x)+nn.getX(y2),nn.getY(x)+nn.getY(y2),nn.getZ(x)+nn.getZ(y2)).normalize();nn.setXYZ(x,v.x,v.y,v.z);nn.setXYZ(y2,v.x,v.y,v.z)}
   const me=new T.Mesh(ge,kabuk);me.scale.y=uzat;me.name=ad;me.castShadow=!!DV.pc;me.receiveShadow=true;g.add(me);return me
 }
 const dunyalar=yerler.map((m,i)=>{
   const renk=tonlar[i],g=F.grup(F.g),tepe=Y.dunya(m,0);tepe.y+=9.47;
   const k=kat(g,top,456,'Kocaman çiçekler');
   const taraf=i%2===0?-1:1,u=tepe.x+taraf*10.25,y0=tepe.y,z0=-m;
   const G=Y.yukseklik(u,z0);
   govde(g,'Sarmaşığın gövdesi',[[u+.25*taraf,G-.3,z0,1.16],[u+.12*taraf,G+2.2,z0+.2,1.0],[u-.17*taraf,y0-3.9,z0+.55,.95],[u-.7*taraf,y0-1.3,z0+.2,.9],[u-.1*taraf,y0+1.2,z0+.3,.74],[u+1.16*taraf,y0+3.6,z0+.72,.5]],true,i*1.7);
   // Kökler yamaca sarılıp incelerek toprağa girer.
   for(let j=0;j<7;j++){
     const an=j*.898+i*.7+.25*sin(j*5+i),kx=u+.25*taraf,uzun=2.5+.9*sin(j*2.7+i),L=[];
     for(const [w,yy,rr] of [[.2,.55,.4],[.42,.24,.34],[.62,.12,.25],[.82,.04,.16],[1,-.16,.07]]){
       const kv=an+.45*w*w*sin(j*3.1+i),x=kx+sin(kv)*uzun*w,z=z0+cos(kv)*uzun*w;L.push([x,Y.yukseklik(x,z)+yy,z,rr])
     }
     govde(g,'Kök',L,false,j)
   }
   for(let j=0;j<3;j++){
     const x=u+taraf*(j-1)*1.88;
     govde(g,'Yan dal',[[u-.3*taraf,y0-.5,z0+.2,.42],[M(u,x,.5),y0+.5,z0-1.6+j*.7,.34],[x,y0+2,z0-3.5+j*1.51,.24]],false,j);
     tane(k,x,y0+2.5,z0-3.5+j*1.51,2.7,1.7,2.6,[0x23814c,0x229753,0x5fc639][j])
   }
   // Son boğazın dalı esner: kendi ağında, gövdeye bağlı yerden döner.
   let c1=g,k1_=k,dalG=null;
   if(i===3){dalG=F.grup(g);dalG.position.set(u-.93*taraf,y0-1.06,z0);const ic=F.grup(dalG);ic.position.set(-u+.93*taraf,1.06-y0,-z0);c1=ic;k1_=kat(ic,top,24,'Esneyen dalın yaprakları')}
   const kol=[[u-.5*taraf,y0-1.25,z0+.1,.62]];
   for(let j=1;j<=7;j++){
     let a=j/6,ex=M(u-.93*taraf,tepe.x,a),ey=y0-1.06*(1-a)+.84*sin(a*PI),ez=z0+.38*sin(a*PI*2);
     kol.push([ex,ey,ez,.56-.27*a]);
     if(j<5){
        for(let side of [-1,1])tane(k1_,ex+side*.54,ey+.39,ez+side*.7,1.17,.42,1.57,side>0?0x359c47:0x86be2e,.14,side*.6,side*.26)
     }
   }
   govde(c1,'Sarmaşığın dalı',kol,false,i);
   for(let j=0;j<5;j++)tane(k1_,tepe.x+(j-2)*.177,tepe.y-.08,tepe.z,.17,.46,.45,j%2?0xcb6833:0xffc045,0,0,-.25);
   // Çiçekler, Feza'nın geçtiği hattın altında kalır.
   for(let j=0;j<11;j++){
     const d=(j%2?-1:1)*(3.13+tohum()*3.72),mm=m-3.87+tohum()*7.9,x=Y.egri(mm)+d,z=-mm;
     const yy=Y.yukseklik(x,z)-.12;
     const cap=.78+tohum()*.64;
     for(let a=0;a<5;a++){
        const r=a*1.256637+j*1.6;
        tane(k,x+.82*sin(r),yy+.24,z+.82*cos(r),.61*cap,.24*cap,1.22*cap,[0x228d63,0x7fc935,0x3cb750][a%3],-.29,r,.15)
     }
     cicek(k,x,yy+.78*cap,z,cap,renk,j*3.41)
   }
   for(let j=0;j<3;j++){
      const mm=m+(j-1)*3.27,d=-.24+(j%2)*.69,x=Y.egri(mm)+d,yy=Y.yukseklik(x,-mm);
      cicek(k,x,yy+.52,-mm,1.52-j*.13,renk,i*.91+j,9)
   }
   // Her uçta yapraklardan bir kıyı ve kuru bir tohum kabuğu.
   for(let side of [-1,1])for(let j=-8;j<=8;j++){
      const d=j*.83,mm=m+side*(5.91+.4*cos(j+.62*i)),x=Y.egri(mm)+d,z=-mm;
      const yy=Y.yukseklik(x,z);
      if(abs(j)<3 || (j+i)%5===0)continue;
      for(let filiz=0;filiz<4;filiz++){
         const r=filiz*1.83+j*1.34,oran=.82+.19*sin(j*4.2+filiz);
         tane(k,x+.33*sin(r),yy+.26+.19*filiz,z+.23*cos(r),.32*oran,.109*oran,.735*oran,[0x176c51,0x41b85e,0x89d834,0xa2cb29][filiz],-.55-.14*filiz,r,.32*cos(j))
      }
      if(j%2)tane(k,x,yy+.983,z,.173,.349,.178,renk[j%3===0?1:2],-.62*side,.22*sin(j))
   }
   g.visible=false;return {m,g,tepe,tepe0:tepe.clone(),renk,dalG,taraf,kol:abs(u-.93*taraf-tepe.x)}
 });
 const ma=kat(F.g,dal,18,'Çift lifli askı'),ti=kat(F.g,top,182,'Sarmaşık filizleri');
 for(const o of [ma,ti])o.instanceMatrix.setUsage(T.DynamicDrawUsage);
 function ip(o,t,delta,w,feza){
   o.kuyrukVar=false;
   const {m,tepe,renk}=o;
   const dd=delta<=0?-5.34:5.34;
   Y.dunya(m+dd,0,h);h.y=tepe.y-4.83+.16*cos(t*1.68);h.x+=.26*sin(t*1.8);
   if(w>0&&feza.el_R&&feza.el_L){
     feza.el_R.getWorldPosition(a);feza.el_L.getWorldPosition(b);
     v.subVectors(b,a).multiplyScalar(.21);a.sub(v);b.add(v);k1.lerpVectors(a,b,.5);h.lerp(k1,w);
     const side=a.x<b.x?-1:1;
     a.set(M(h.x+side*.32,a.x,w),M(h.y,a.y,w),M(h.z,a.z,w));
     b.set(M(h.x-side*.32,b.x,w),M(h.y,b.y,w),M(h.z,b.z,w))
   }else{a.copy(h);b.copy(h);a.x-=.32;b.x+=.32}
   bag(ma,a.x,a.y,a.z,b.x,b.y,b.z,.05,0x9e5020);
   for(const v of [a,b])tane(ti,v.x,v.y,v.z,.09,.09,.09,0xffc333);
   // Boncuk'un asıldığı uç: Feza'nın elinin altından ağzına kadar.
   const B=DV.yaris45&&DV.yaris45.boncukIp;
   if(m===454&&B&&B.w>.8){let ox=h.x,oy=h.y,oz=h.z;for(let j=1;j<=6;j++){const f=j/6,x=M(h.x,B.x,f*f*(3-2*f)),yy=M(h.y,B.y,f),z=M(h.z,B.z,f*f*(3-2*f));bag(ma,ox,oy,oz,x,yy,z,.055,0x3f8a2c);if(j<6)tane(ti,x,yy,z,.12,.05,.2,j%2?0x9fd92e:0x25b555,.2,j*2.1,.3);ox=x;oy=yy;oz=z}}
   // İki bilek ve tutamak birlikte hareket eder.
   k1.lerpVectors(h,tepe,.078);
   for(const v of [a,b])bag(ma,v.x,v.y,v.z,k1.x,k1.y,k1.z,.03,0x508924);
   bag(ma,tepe.x,tepe.y,tepe.z,k1.x,k1.y,k1.z,.082,0x227238);
   bag(ma,tepe.x+.085,tepe.y,tepe.z+.04,k1.x+.052,k1.y,k1.z+.033,.034,0x93c62c);
   for(let j=0;j<15;j++){
     const u=j/15,side=j%2?1:-1;
     k2.lerpVectors(tepe,k1,.052+.9*u);
     const r=1.52-u*.89,angle=.521*sin(1.65*j)+.28*sin(t*2.47+j*.21),z=.47+.13*sin(j+t*3.1);
     const xx=cos(angle)*side*r*.205,zz=-sin(angle)*side*r*.205;
     tane(ti,k2.x+xx,k2.y+.035*r,k2.z+zz,.281*r,.114*r,.165*r,j%3===0?0x9fd92e:side>0?0x25b555:0x54cf46,.12,angle,z*side);
     tane(ti,k2.x+xx*1.17,k2.y+.104*r,k2.z+zz+.03*r,.189*r,.025*r,.04*r,0xb8e440,.06,angle,z*side);
     if(j===2||j===6||j===10){
       for(let n=0;n<5;n++){
         const x=n*PI*.4;
         tane(ti,k2.x+.12*r*sin(x),k2.y+.12*r*cos(x),k2.z+.111*r,.084*r,.117*r,.076*r,renk[n%2],0,0,-x);
       }
       tane(ti,k2.x,k2.y,k2.z+.196*r,.101*r,.101*r,.088*r,renk[2])
     }
   }
 }
 /* Son dalın esnemesi: Feza'nın ağırlığıyla iner, sonra yay gibi fırlatır. */
 function esne(q){return -1.55*S(-5.2,-.4,q)*(1-S(.9,3.6,q))+.95*S(1.6,4.4,q)*(1-S(5.2,9.5,q))+.1*sin(q*3.4)*S(4.4,6,q)*(1-S(8,11,q))}
 DV.sarmasik45.esne=esne;
 function adim(r){
   ma.count=ti.count=0;
   const k=DV.moduller.oyuncu.ic.KEM;
   for(const o of dunyalar){
     const d=r.m-o.m;
     o.g.visible=d>-79&&d<11;if(!o.g.visible)continue;
     if(o.dalG){const e=esne(d);o.tepe.y=o.tepe0.y+e;o.dalG.rotation.z=(o.taraf>0?-1:1)*Math.asin(e/o.kol);o.dalG.updateMatrixWorld(true)}
     const w=S(-8.6,-5.4,d)*(1-S(5.4,8.6,d));
     ip(o,r.t,d,w,k);
     const gecis=S(-6,-.5,d)*(1-S(6,10,d));
     if(gecis>.001){
       for(let j=0;j<24;j++){
         const u=(j*.618+r.t*.57)%1,h=sin(u*PI)*.115*gecis;
         const m=o.m+5.5*cos(j*7.76)+sin(u*3+j);
         tane(ti,Y.egri(m)+sin(j*4.171)*(1.9+1.67*u),Y.taban(m)-1+u*4.93,-m,h,h*.68,h*1.55,o.renk[j%3],u*5.7,j+r.t,u*6.9)
       }
     }
   }
   // Üçüncü sarmaşıkta Boncuk ipin ucunda sallanır: ikisi de baştan ayağa kadraja sığsın diye çekim geri açılır.
   const B=r.boncukIp,cam=DV.ctx.kamera;
   if(B&&B.w>0){
     const g=S(0,1,B.w);cam.getWorldDirection(v);
     cam.position.addScaledVector(v,-3.4*g);cam.position.y+=.35*g;cam.rotateX(-.16*g);cam.updateMatrixWorld()
   }
   for(const o of [ma,ti]){
     o.visible=o.count!==0;if(!o.visible)continue;
     o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true
   }
 }
 return {adim}
}
DV.sarmasik45={kur};
})();
