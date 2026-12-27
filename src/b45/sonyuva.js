/* Gökkuşağı yuvası. Çapraz örülmüş dallar, gece açan çöl çiçekleri,
   yedi renk taşlı taç ve Feza'nın kristali için boş bir çiçek çanağı. */
(function(DV,T){
  'use strict';
  const {sin,cos,abs,max,min,PI}=Math,tau=2*PI;
  function kur(ctx,F,can){
    const Y=DV.yol, g=F.ekle(ctx.sahne,1302,0);
    g.name='Gökkuşağı yuvası';
    const rnd=DV.rasgele(14592),v=new T.Vector3(),c=new T.Color(),q=new T.Object3D();
    const p=[],renk=[],ind=[],isikli=[];
    const top=new T.SphereGeometry(1,DV.pc?8:6,DV.pc?5:4),tas=new T.OctahedronGeometry(1),
      disk=new T.CylinderGeometry(1,.88,1,12),cember=new T.TorusGeometry(1,.125,6,24);
    const h=(x,z)=>Y.yukseklik(g.position.x+x,g.position.z+z)-g.position.y;
    // Bütün sabit parçalar, çevresindeki arazi eğimine uyarlanarak tek ağda.
    function sekil(geo,a,x,y,z,w,b,d,rx=0,ry=0,rz=0,parlak=false){
      q.position.set(x,h(x,z)+y,z); q.rotation.set(rx,ry,rz,'YXZ');q.scale.set(w,b,d);q.updateMatrix();
      const bas=p.length/3,u=geo.attributes.position,ii=parlak?isikli:ind;
      for(let i=0;i<u.count;i++){
        v.fromBufferAttribute(u,i).applyMatrix4(q.matrix);
        p.push(v.x,v.y,v.z);
        c.set(a).multiplyScalar(parlak?1+.24*u.getY(i)+.13*u.getX(i):1.11+.18*u.getY(i));renk.push(c.r,c.g,c.b);
      }
      if(geo.index){for(const i of geo.index.array)ii.push(bas+i);}
      else for(let i=0;i<u.count;i++)ii.push(bas+i);
    }
    // Her düğümde sıradaki dalın bir altından bir üstünden geçilir.
    for(let j=0;j<5;j++){
      const n=DV.pc?192:116,b=p.length/3;
      for(let i=0;i<n;i++){
        const a=tau*i/n,u=sin(11*a+j*PI),s=.932+.045*u+.011*j;
        const x=2.01*s*sin(a),z=1.32*s*cos(a),y=h(x,z)+.006+j*(.087-.026*cos(a))+.026*cos(11*a+j*PI);
        for(let k=0;k<7;k++){
          const r=tau*k/7,w=.094+.011*sin(a*7+j);
          p.push(x+w*cos(r)*sin(a),y+w*sin(r),z+w*cos(r)*cos(a));
          c.set([0x87363a,0xbf5537,0xe58a39,0xbb4b32,0xffbc51][j]);
          c.multiplyScalar(.91+.19*sin(r)+.086*sin(a*18));renk.push(c.r,c.g,c.b);
          const l=b+i*7+k,m=b+i*7+(k+1)%7,o=b+(i+1)%n*7+k;
          ind.push(l,o,m,m,o,b+(i+1)%n*7+(k+1)%7);
        }
      }
    }
    for(let i=0;i<28;i++){
      const a=tau*i/28;
      const x=1.955*sin(a),z=1.296*cos(a);
      const y=.167-.045*cos(a),u=i%2;
      sekil(top,u?0xe38335:0x773239,x,y,z,.072,y+.155,.135,.21,a,.34);
      sekil(tas,u?0x74fbdd:0x34a6c1,x+.123*sin(a),y+.033,z+.123*cos(a),.073,.107,.046,.12,a);
      if(i%2===0)sekil(top,0xffdd68,x+.161*sin(a),y+.03,z+.161*cos(a),.025,.041,.031);
    }
    // Yumuşak iç döşeme, yavrunun ayaklarını serbest bırakır.
    for(let i=0;i<(DV.pc?58:41);i++){
      const a=i*2.4,r=.29+.592*rnd();
      sekil(top,[0xffb53d,0xffde86,0xffc35d,0xe58a39][i%4],r*sin(a)*1.74,.022+rnd()*.036,r*cos(a)*1.13,
        .088,.041,.35,0,a+.34);
    }
    // Yavrunun altına ince bir saz minderi, kuma değen kenarlara iç içe küçük yapraklar.
    const minder=p.length/3;
    for(let j=0;j<=14;j++)for(let i=0;i<88;i++){
      const a=tau*i/88,u=j/14,r=u*(1+.021*sin(a*13+.55*j));
      const x=1.64*r*sin(a),z=1.13*r*cos(a);
      const b=.058+.027*sin(PI*u)+.018*sin(7*PI*u+.13*sin(7*a));
      p.push(x,h(x,z)+b,z);
      c.setHex([0xb25c3e,0xea914a,0xffcd7d,0xf8a549][j%4]);
      c.multiplyScalar((.78+.22*cos(22*a+j*1.25))*(.63+.37*min(1,2*r)));renk.push(c.r,c.g,c.b);
      const k=minder+j*88+i,l=minder+j*88+(i+1)%88;
      if(j)ind.push(k-88,k,l,l,l-88,k-88);
    }
    for(let i=0;i<39;i++){
      const a=tau*i/39,b=.84+.17*cos(8*a),x=1.56*sin(a),z=1.03*cos(a);
      sekil(top,i%3===0?0xffe496:i%3===1?0xffba5c:0xf27e39,x,.081,z,.089,.056,.264*b,-.136,a+.73);
    }
    const yaprak=new T.SphereGeometry(1,DV.pc?10:8,DV.pc?6:5);
    const kirmizi=0xf33952,nar=0xff813a,sari=0xffcf39,yesil=0x119687;
    for(let i=0;i<(DV.pc?58:43);i++){
      const a=i*2.3999;
      sekil(top,i%2?yesil:0x4cbd78,2.03*sin(a),.038,1.349*cos(a),.099,.058,.297+rnd()*.12,-.28,a+.64*sin(a*17));
    }
    for(let i=0;i<11;i++){
      const a=tau*i/11+.063,x=1.98*sin(a),z=1.36*cos(a),y=.394-.103*cos(a);
      const r=.151+.032*rnd();
      for(let j=0;j<7;j++){
        const o=tau*j/7;
        sekil(yaprak,i%3===1?sari:i%3===2?nar:kirmizi,x+sin(o)*r,y+.095*cos(o),z+cos(o)*r*.836,.085,.079,r*.91,-.43,o);
      }
      sekil(top,i%3===1?kirmizi:0xffe775,x,y+.079,z+.048,.102,.094,.102,0,0,0,true);
    }
    const tac=[];
    for(let i=0;i<7;i++){
      const a=(i-3)*.387,x=1.89*sin(a),z=-1.16*cos(a);
      const u=.59+.23*cos(1.41*i);
      sekil(top,0x117681,x,.38,z,.249,.157,.232);
      sekil(tas,0xffdc6b,x,.504,z,.187,.165,.19);
      sekil(tas,F.renkler[i],x,.561+.37*u,z,.159,u*.65,.159,.052,-a,-.4*sin(a),true);
      sekil(tas,0xfff7d1,x-.038,.59+.49*u,z+.135,.032,.087,.022,0,-a,.28,true);
      tac.push([x-.12*sin(a),h(x,z)+.54+u*.98,z+.04]);
    }
    // Kristalin sivri ucu, ışıklı halkanın içinde kaybolur.
    const X=1.4,H=h(X,0);
    for(const [a,y,w,b] of [[0x17618d,.19,.487,.435],[0xf6af36,.421,.46,.087],
      [0x11adae,.567,.362,.23],[0xffc247,.711,.413,.077],[0x13588a,.771,.373,.083]]){
      sekil(disk,a,X,y,0,w,b,w);
    }
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      sekil(tas,0xffef90,X+.341*sin(a),.572,.341*cos(a),.069,.103,.058,0,a,0,true);
      sekil(tas,i%2?0x25eae9:0x63c3fa,X+.314*sin(a),.823,.314*cos(a),.093,.197,.096,.53,a,0,true);
    }
    sekil(cember,0xffe881,X,.848,0,.31,.31,.33,PI/2);
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(renk,3));
    mesh.setIndex(ind.concat(isikli));mesh.addGroup(0,ind.length,0);mesh.addGroup(ind.length,isikli.length,1);mesh.computeVertexNormals();
    const boyali=new T.MeshLambertMaterial({vertexColors:true});
    DV.goruntu.hazirla(boyali,{lekesiz:true});DV.diyar45.boyali(boyali,.6,.62);
    const parlak=new T.MeshBasicMaterial({vertexColors:true});
    DV.goruntu.hazirla(parlak,{lekesiz:true,cizgi:.56});
    // İnce dallar iki yönden de gölge verir. Yelkenle aynı hazır gölge programı kullanılır.
    boyali.shadowSide=parlak.shadowSide=T.DoubleSide;
    const yuva=new T.Mesh(mesh,[boyali,parlak]);yuva.receiveShadow=yuva.castShadow=true;g.add(yuva);
    const isik=F.isik(g,0x6afaff,1.74,.8);isik.position.set(X,H+.935,.035);
    const parilti=new T.InstancedMesh(tas,new T.MeshBasicMaterial({color:0xfffce1,toneMapped:false}),144);
    parilti.frustumCulled=false;parilti.instanceMatrix.setUsage(T.DynamicDrawUsage);
    g.add(parilti);
    const nabiz=F.isik(g,0xffed9e,1.25,0);
    let n=0,eski=0;
    function par(x,y,z,w){
      q.position.set(x,y,z);
      for(let i=0;i<2;i++){
        q.scale.set(w*.215,w,w*.215);
        q.rotation.set(0,0,i*PI/2+.23);q.updateMatrix();parilti.setMatrixAt(n++,q.matrix);
      }
    }
    const S=DV.yum,ex=-.21,ey=.939,ez=0;
    const yumurta=new T.Group(),govde=new T.Group();g.add(yumurta);yumurta.add(govde);
    yumurta.name='Yelkenlinin yumurtası';yumurta.position.set(ex,ey,ez);
    // Tek kesiti komşu parçalar da kullanır. Açılınca bal rengi iç ve kalın kırık kenarı görünür.
    const dis=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x412008});
    DV.goruntu.hazirla(dis,{lekesiz:true,cizgi:.9});DV.diyar45.boyali(dis,.34,.7);dis.shadowSide=T.DoubleSide;
    const catlak=a=>.174+.129*(2/PI)*Math.asin(sin(14*a))+.046*sin(9*a)-.074*cos(a);
    const yaricap=y=>.715*cos(y)*(1-.136*sin(y));
    const parcaciklar=[];
    function dilim(no){
      const kapak=no===4,ac=no*PI/2,kenar=kapak?0:ac-PI/4,gen=kapak?tau:PI/2;
      const N=kapak?112:28,M=24,A=[],C=[],I=[];
      const x0=kapak?0:.52*sin(ac),z0=kapak?0:.52*cos(ac),y0=kapak?0:-.638;
      function ekle(a,y,kal,col,l=1){
        const r=yaricap(y)*(1+kal);
        A.push(sin(a)*r-x0,.886*sin(y)*(1+kal)-y0,cos(a)*r-z0);
        c.setHex(col).multiplyScalar(l);C.push(c.r,c.g,c.b);
      }
      function ag(n,m,fn){
        for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
          const k=A.length/3;fn(i/n,j/m,i,j);
          if(i&&j)I.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
        }
      }
      const boy=(a,b)=>kapak?catlak(a)*(1-b)+PI*.5*b:-PI*.5*(1-b)+catlak(a)*b;
      for(let ic=0;ic<=1;ic++)ag(ic?N/2:N,ic?9:M,(u,t,i,j)=>{
        const a=kenar+u*gen,y=boy(a,t);
        const l=sin(y)+.041*cos(11*a),sol=.084*sin(a*3+2*y);
        let col=ic?0xffbc63:l<-.836?0x1765ad:l<-.69?0x21adb9:l<-.61?0x94efdf:l<-.54?0xffbd4a:l<-.48?0xffefaf:l>.91?0x33c0bc:l>.832?0xa3f4da:0xfff3cb;
        if(ic)col=0xffab63;
        ekle(a,y,ic?-.056:0,col,1.08+sol+.126*sin(y));
      });
      ag(N,1,(u,f)=>{const a=kenar+u*gen;ekle(a,catlak(a),-.056*f,0xffed94)});
      if(!kapak)for(let b=0;b<2;b++)ag(M,1,(t,f)=>{const a=kenar+gen*b;ekle(a,boy(a,t),-.056*f,0xffc362)});
      // Sedefin üzerindeki benekler eğri kabuğa oturur.
      function benek(a,y,r,ton,k){
        ag(15,2,(u,f)=>{const x=a+r*f*cos(u*tau)/cos(y),z=y+r*f*.76*sin(u*tau);
          ekle(x,z,.008+k*.004,ton,1.13-.18*f);
        });
      }
      for(let j=0;j<(kapak?11:3);j++){
        const a=kenar+(j+.52)*gen/(kapak?11:3);
        const y=kapak?.561+.209*sin(5*a):-.197+.076*sin(4*a);
        const r=.107+.055*cos(7*a+1);
        benek(a,y,r,0x0b8d9f,0);benek(a-.01,y+.017,r*.81,0x35d1bd,1);
        benek(a-r*.21,y+r*.28,r*.231,0xfffcdf,2);
        benek(a+.176,y+(kapak?.152:-.145),.045,j%2?0xff8a45:0xffbb33,0);
      }
      const geo=new T.BufferGeometry();geo.setIndex(I);
      geo.setAttribute('position',new T.Float32BufferAttribute(A,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.computeVertexNormals();
      // Ortak kırık hattında kesintisiz ışık. Çatlak yalnızca dokunulduğunda açılır.
      const norm=geo.attributes.normal;
      for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
        const a=kenar+gen*i/N,y=boy(a,j/M);
        const k=.715*(sin(y)*(1-.136*sin(y))+.136*cos(y)**2);
        v.set(.886*cos(y)*sin(a),k,.886*cos(y)*cos(a)).normalize();
        norm.setXYZ(i*(M+1)+j,v.x,v.y,v.z);
      }
      const o=new T.Mesh(geo,dis);o.position.set(x0,y0,z0);o.name=kapak?'Yumurtanın tepesi':'Bal rengi kabuk';
      o.castShadow=o.receiveShadow=true;govde.add(o);
      parcaciklar.push({o,x0,y0,z0,ac});
    }
    for(let i=0;i<5;i++)dilim(i);
    // Alt kabuğun içinden görünen ışık ve karanlık kabuk çizgisi.
    const cekirdek=new T.Mesh(new T.SphereGeometry(1,32,18),new T.MeshBasicMaterial({color:0xffe79a,transparent:true,depthWrite:false}));
    cekirdek.scale.set(.681,.827,.681);govde.add(cekirdek);
    const icIsik=F.isik(g,0xffdc69,2.8,0);icIsik.position.set(ex,ey+.03,ez+.49);
    // Örgünün üzerinde küçülüp büyüyen temas gölgesi.
    const izG=new T.BufferGeometry(),izC=[],izP=[],izI=[];
    for(let j=0;j<4;j++)for(let i=0;i<28;i++){
      const a=tau*i/28,w=j/3,d=j*28+i,k=j*28+(i+1)%28;
      izP.push(w*sin(a),0,w*cos(a));izC.push(.028,.006,.049,[.81,.54,.23,0][j]);
      if(j)izI.push(d-28,d,k,k,k-28,d-28);
    }
    izG.setAttribute('position',new T.Float32BufferAttribute(izP,3));izG.setAttribute('color',new T.Float32BufferAttribute(izC,4));izG.setIndex(izI);
    const izM=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false});
    DV.goruntu.hazirla(izM,{cizgi:0,lekesiz:true});
    const yumIz=new T.Mesh(izG,izM);g.add(yumIz);yumIz.position.set(ex,.105,0);
    const catObj=new T.BufferGeometry(),catP=[],catI=[];
    for(let i=0;i<=168;i++){
      const a=(i/168-.5)*tau,b=catlak(a);
      for(let j=0;j<2;j++){
        const t=b+.017*(2*j-1),R=yaricap(t)+.004;
        catP.push(R*sin(a),.886*sin(t),R*cos(a));
      }
      const k=i*2;if(i)catI.push(k-2,k,k+1,k-2,k+1,k-1);
    }
    catObj.setAttribute('position',new T.Float32BufferAttribute(catP,3));catObj.setIndex(catI);
    const kirik=new T.Mesh(catObj,new T.MeshBasicMaterial({color:0x91452f,side:T.DoubleSide}));
    govde.add(kirik);
    const eksen=new T.Vector3();
    function kabuk(t,r){
      const s=r.final||0,a=s-acil,esik=S(2.6,3.85,s),hareket=S(0,.43,a);
      const sicak=max(0,1-abs(s-2.8)*2.5);
      const tik=sin(24*s)*max(sicak,etki);
      const kiz=sin(9.3*t)*esik*(1-hareket);
      const oynat=.092*tik+.026*kiz;
      const genis=S(.03,.72,a);
      kirik.visible=s>2.77&&a<.063;
      if(kirik.visible){
        const say=Math.floor(168*min(1,S(2.77,5.64,s)+ilerleme));
        catObj.setDrawRange(Math.floor((168-say)/2)*6,say*6);
      }
      yumurta.visible=a<3.5;
      yumIz.visible=s<9.5;
      izM.opacity=(1-.39*r.minikHop)*(1-S(9,9.5,s))*(1-.34*abs(kiz));
      yumIz.scale.set(.698+.076*kiz+.16*hareket,1,.526+.043*kiz+.18*hareket);
      cekirdek.visible=a<.25;
      cekirdek.material.opacity=(1-S(.03,.25,a))*.93;
      cekirdek.scale.set(.665,.837,.665).multiplyScalar(1-S(.09,.43,a));
      icIsik.visible=s>2.45&&a<.84;
      icIsik.material.opacity=.18*esik+.49*sicak+.35*etki+.58*sin(PI*S(-.28,.84,a));
      icIsik.material.opacity*=1-S(.32,.84,a);
      govde.rotation.z=(.043*sin(t*3.5)+.104*kiz+.146*tik)*(1-hareket);
      govde.scale.set(1-oynat,1+oynat,1-oynat);
      govde.position.y=oynat*.76+.087*abs(kiz)+.105*abs(tik);
      for(let i=0;i<4;i++){
        const {o,x0,y0,z0,ac}=parcaciklar[i];
        const u=S(.012*i,.59+.056*i,a),f=1-S(1.68+.15*i,2.55+.15*i,a);
        o.position.set(x0*(1+.29*u),y0-.126*u+.269*sin(PI*u),z0*(1+.27*u));
        o.quaternion.setFromAxisAngle(eksen.set(cos(ac),0,-sin(ac)),1.14*u);
        o.scale.setScalar((1-.52*u)*f);o.visible=f>.01;
      }
      const o=parcaciklar[4].o,u=S(.02,1.1,a),f=1-S(2.45,3.36,a);
      o.position.set(-1.022*u,.076*S(3.95,5.63,s)*(.58+.42*cos(11*t))*(1-u)+.062*etki+1.23*sin(PI*u)-.585*u,-.467*u);
      o.rotation.set(.273*u,.628*u,.46*u+.534*sin(PI*u));o.scale.setScalar((1-.346*u)*f);o.visible=f>.01;
      if(s>2.65&&a<-.1&&ilerleme<.5){
        const f=sin(t*5.4)*.51,k=cos(t*5.4);
        for(let i=0;i<5;i++){
          const x=f-.063*i*k;
          par(ex+x,ey+.096+.128*sin(2.6*t-.19*i),.761-.52*x*x,(.126-.021*i)*(.6+.4*abs(k))*S(2.65,3,s));
        }
      }
      if(a>=0&&a<.72){
        for(let i=0;i<8;i++){
          const w=tau*i/8,R=.37+1.17*genis;
          par(ex+R*sin(w),1.06+sin(PI*genis)*(.36+.51*abs(sin(7*i))),R*cos(w),.103*sin(PI*genis));
        }
      }
    }
    const V=()=>new T.Vector3(),hedef=V(),bakan=V(),sag=V(),yuk=V(),yardim=V(),yon=V();
    const renkA=new T.Color(),renkB=new T.Color(0xfff5af);
    const kivilcim=new T.InstancedMesh(tas,new T.MeshBasicMaterial({toneMapped:false}),360);
    DV.goruntu.hazirla(kivilcim.material,{lekesiz:true,cizgi:0});
    kivilcim.name='Gök çiçekleri';kivilcim.frustumCulled=false;kivilcim.count=0;
    kivilcim.setColorAt(0,c.set(0xffd87a));kivilcim.instanceMatrix.setUsage(T.DynamicDrawUsage);
    g.add(kivilcim);
    const kalpSekli=new T.Shape();
    for(let i=0;i<=48;i++){
      const a=tau*i/48;
      kalpSekli[i?'lineTo':'moveTo'](sin(a)**3,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16);
    }
    const kalpG=new T.ExtrudeGeometry(kalpSekli,{depth:.18,bevelThickness:.13,bevelSize:.09,bevelSegments:2});
    const renkB0=new T.Color(0xff6889),kalpP=kalpG.attributes.position,kalpC=[];
    for(let i=0;i<kalpP.count;i++){
      const y=kalpP.getY(i),z=kalpP.getZ(i),k=(1+y)*.5;
      c.setHex(0xb00c4c).lerp(renkB0,.51*k+z*1.38).multiplyScalar(.82+.34*k);
      kalpC.push(c.r,c.g,c.b);
    }
    kalpG.setAttribute('color',new T.Float32BufferAttribute(kalpC,3));
    const kalpler=new T.InstancedMesh(kalpG,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),6);
    kalpler.name='Minik sevgisi';kalpler.frustumCulled=false;g.add(kalpler);
    kalpler.count=0;kalpler.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const hava=Array.from({length:3},()=>({t:-99,p:V(),boy:1,renk:0,sekil:0})),sevgi=Array.from({length:6},()=>({t:-99,p:V()}));
    let acil=5.8,etki=0,ilerleme=0,sonTik=-5,sonSev=-5,sonAt=-5,sira=0,kalpNo=0,ayni=null;
    function temiz(r){
      acil=5.8;etki=ilerleme=sira=kalpNo=eski=0;
      sonTik=sonSev=sonAt=-5;
      for(const o of hava)o.t=-99;
      for(const o of sevgi)o.t=-99;
      ayni=r;
    }
    function efekt(ad,kaz,hiz=1){DV.ses?.cal(ad,{yol:'ic',kaz,hiz,ara:.19})}
    function konum(r){
      const b=can?.minik;
      hedef.copy(g.position);hedef.x+=ex;hedef.y+=ey;
      if(r.cik>.75&&b?.grup.visible)b.nokta('bas',hedef);
      r.minikKon=hedef;
    }
    function sev(s){
      const a=sevgi[kalpNo++%6];a.t=s;a.p.copy(hedef).sub(g.position);
    }
    // Kamera ışını üzerinde hedeflenen noktadan açılır. Havada ömrü bitince yuvası geri kullanılır.
    function at(s,x,y,boy,otomatik){
      const e=hava[sira%3],k=ctx.kamera;
      e.p.set(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(k).sub(k.position).normalize();
      const uz=otomatik?11:5.15;
      e.p.multiplyScalar(uz).add(k.position).sub(g.position);
      e.boy=boy*uz*Math.tan(k.fov*PI/360);e.t=s;e.renk=sira*3%7;e.sekil=sira%3;
      sira++;sonAt=s;efekt('isik',otomatik?.23:.36,.89+.08*e.sekil);
    }
    /* Kavuşma: yavru dev burna koşar, burun buruna gelirler, dostlar tek tek sevinir. */
    const KAV=12.6,kA=V(),kB=V(),kC=V(),bY=V(),bN=V();let kSon=-1,hop=-9;
    const yon2=(x,z)=>Math.atan2(-x,-z);
    function kalpSac(p,n,boy){F.kalp(p,n,boy)}
    function kavusma(dt,r){
      const u=r.kavus,Y=DV.yol,m=can.minik,sp=can.spino,an=z=>u>=z&&u-dt<z,O=DV.durum.oyuncu;
      const koy=(x,mm,d,hiz,yon,poz,hd,olc,h)=>{const g=x.grup;g.visible=true;Y.dunya(mm,d,g.position);g.position.y+=h||0;g.rotation.set(0,yon,0);g.scale.setScalar(olc);x.adim(r.t,hiz,poz,hd)};
      // Yavru Feza'nın yanından dev burna koşar.
      const k=S(1.9,3.5,u),mm=1298.55+.75*k,d=-.6-1.85*k,hz=1.5*sin(PI*k);
      Y.dunya(1302.7,-7.9,kA);Y.dunya(mm,d,kB);const yY=yon2(kA.x-kB.x,kA.z-kB.z),yS=yon2(kB.x-kA.x,kB.z-kA.z);
      const zip=max(0,sin(PI*S(0,.5,r.t-hop)))*.42+(u<1.8?.10*abs(sin(u*9)):0)+(u>4.6&&u<6?.16*abs(sin((u-4.6)*8)):0);
      m.nokta('bas',bY);sp.nokta('burun',kC);
      const bak=u<1?O:kC;
      koy(m,mm,d,hz,yY+(1-S(.5,1.3,u))*1.9,u>3.4?'gulumse':'mutlu',{x:bak.x,y:bak.y+(u<1?1:0),z:bak.z},.26,zip);
      m.grup.updateMatrixWorld(true);m.nokta('burun',kB);bN.copy(kB);
      koy(sp,1302.7,-7.9,0,yS,u<1.5?'sasir':u<6.4?'kokla':'mutlu',kB,.86,0);
      // Burunlar değer ama iç içe geçmez: dev, taşan pay kadar geride durur.
      sp.grup.updateMatrixWorld(true);sp.nokta('burun',kC);
      {const nx=-sin(yS),nz=-cos(yS),ara=(bN.x-kC.x)*nx+(bN.z-kC.z)*nz,tas=max(0,.5-ara);sp.grup.position.x-=nx*tas;sp.grup.position.z-=nz*tas;sp.grup.updateMatrixWorld(true)}
      m.nokta('bas',bY);sp.nokta('burun',kC);r.kavusYer=bY;r.kavusAra=bN.distanceTo(kC);
      // Raptorlar öbür yanda sıralanır, sonra sırayla zıplar.
      ['kizil','fistik','boncuk'].forEach((n,i)=>{const M=[1299.3,1300.6,1302][i],D2=[3,3.9,4.6][i],q=u-6.2,f=(q*1.25+i*.33)%1,z=q>0?.62*sin(PI*min(1,f*1.7)):0;
        Y.dunya(M,D2,kA);koy(can[n],M,D2,0,yon2(bY.x-kA.x,bY.z-kA.z),q>0?(f<.6?'zipla':'alkis'):u<3.5?'bak':'gulumse',bY,.76,max(0,z))});
      if(an(.12))DV.olay('soz',{ad:'vkiminmis'});
      if(an(.5))efekt('cikMerak',.8);
      if(an(3.55)){efekt('kavus',.8);DV.olay('soz',{ad:'vburunburuna'})}
      for(const z of [3.6,4.3,5,5.7])if(an(z)){kA.lerpVectors(bY,kC,.5);kA.y+=.25;kalpSac(kA,4,.16)}
      if(an(4.2))efekt('mirilti',1);
      if(an(4.7)){efekt('cikSevin',.9);DV.yuz?.iste?.('hayran',1,3)}
      if(an(6.6)){DV.olay('soz',{ad:'vsevindiler'});efekt('kukreYavru',.35);DV.yuz?.iste?.('kahkaha',1,3)}
      if(an(8.6))efekt('sevin1',.8);if(an(10.25)){DV.yuz?.iste?.('kahkaha',1,2.4);DV.moduller.oyuncu.jest('gidik',1.6)}if(an(10.9))DV.moduller.oyuncu.ic.tekOynat?.('sevin',1.5,1);
      // Dostlar: T. rex yaylanır, raptorlar sırayla zıplar, kanatlı taklalar atar.
      if(u>6.2){
        const q=u-6.2,T1=can.trex?.grup,s1=can.stego?.grup,p1=can.ptero?.grup;
        if(T1){T1.position.y+=.32*abs(sin(q*4.2));T1.rotation.z=.07*sin(q*4.2);T1.rotation.y+=.22*sin(q*2.1)}
        if(s1){s1.position.y+=.16*abs(sin(q*5+1));s1.rotation.z=.06*sin(q*5+1)}
        if(p1){p1.position.y+=.9*sin(q*1.7);p1.rotation.z=.45*sin(q*2.3)}
      }
      kSon=u;return u<KAV
    }
    function kavusKamera(r,goz,hedefK,cam,dt){
      const u=r.kavus,Y=DV.yol,cek=u<2.7?0:u<6.3?1:u<8.2?2:u<10.2?3:4,kes=cek!==r.kavusCek;r.kavusCek=cek;let f=46;
      if(cek===0){Y.dunya(1295.9+.12*u,2.2,kA);kA.y+=.72;Y.dunya(1301.2,-4.4,kB);kB.y+=2.0;f=58}
      else if(cek===1){Y.dunya(1296.1+.1*(u-2.7),-4.1,kA);kA.y+=1.15;kB.copy(bY);kB.y+=.28;Y.dunya(1300,-3.2,kC);kB.lerp(kC.setY(kB.y),.35);f=46-1.2*(u-2.7)}
      else if(cek===2){Y.dunya(1299.6,2.1,kA);kA.y+=1.9;Y.dunya(1307,5,kB);kB.y+=3.0+.2*sin(u);f=62}
      else if(cek===3){Y.dunya(1296.1,1.1,kA);kA.y+=1.15;kB.set(0,0,0);let n=0;for(const a of ['kizil','fistik'])if(can[a].grup.visible){kB.add(can[a].grup.position);n++}if(n)kB.multiplyScalar(1/n);kB.y+=1.0;f=48}
      else{const O=DV.durum.oyuncu;kA.set(O.x+2.2*sin(O.yon-.1),O.y+1.12,O.z+2.2*cos(O.yon-.1));kB.set(O.x,O.y+.95,O.z);f=42}
      const w=1-Math.exp(-3*dt);if(kes){goz.copy(kA);hedefK.copy(kB);cam.fov=f}else{goz.lerp(kA,w);hedefK.lerp(kB,w);cam.fov+=(f-cam.fov)*w}
      goz.y=max(goz.y,Y.yukseklik(goz.x,goz.z)+.3);const en=innerWidth/innerHeight;if(en<1.3)cam.fov=2*Math.atan(Math.tan(f*PI/360)*1.3/en)*180/PI;
      return kes
    }
    function dokun(r,x,y,bas){
      if(r.kavus>0&&r.kavus<KAV){
        if(bas&&r.t-hop>.45){hop=r.t;efekt('cikSevin',.7,1+.1*sin(r.t*7));if(r.kavusYer){kA.copy(r.kavusYer);kA.y+=.3;kalpSac(kA,5,.17)}}
        return true;
      }
      if(!r.final||DV.durum.durdu||r!==ayni)return true;
      const s=r.final+(r.sonT||0);
      if(s<1.65)return true;
      konum(r);
      const p=F.kare(hedef),d=Math.hypot(p.x-x,p.y-y);
      const ustunde=d<max(81,innerHeight*(s<acil?.215:.19));
      if(ustunde&&s<acil){
        if(s-sonTik<(bas?.131:.236))return true;
        sonTik=s;etki=1;
        ilerleme=min(1,ilerleme+(bas?.275:.146));
        acil=min(acil,max(4.75,s+.21,5.8-ilerleme*1.42));
        efekt('yumurtaTik'+(ilerleme<.34?1:ilerleme<.68?2:3),.65);
        return true;
      }
      if(ustunde&&s>=acil){
        if(s-sonSev<(bas?.166:.241))return true;
        if(s-sonSev>.61)efekt('oksama',.57,1.06);
        sonSev=s;sev(s);return true;
      }
      if(s>=acil+.41&&bas&&s-sonAt>.28)at(s,x,y,.266,false);
      return true;
    }
    function kutla(s){
      const k=ctx.kamera;
      sag.set(1,0,0).applyQuaternion(k.quaternion);yuk.set(0,1,0).applyQuaternion(k.quaternion);
      bakan.set(0,0,1).applyQuaternion(k.quaternion);
      let n=0,m=0;
      function ates(w,uz,col,yon){
        q.quaternion.setFromUnitVectors(yuk0,yon);q.scale.set(w,uz,w);q.updateMatrix();
        kivilcim.setColorAt(n,col);kivilcim.setMatrixAt(n++,q.matrix);
      }
      for(const e of hava){
        const dt=s-e.t,u=dt/1.59;
        if(u<0||u>=1)continue;
        for(let i=0;i<28;i++){
          const a=i*tau/28,h=sin(5*a),ic=i%2;
          let x=cos(a),y=sin(a);
          if(e.sekil===1){
            x=sin(a)**3;y=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16;
          }else if(e.sekil===2){x*=.85+.21*h;y*=.85+.21*h;}
          const l=e.boy*(e.sekil===0&&ic?.61:1);
          yon.copy(sag).multiplyScalar(x).addScaledVector(yuk,y).addScaledVector(bakan,.19*sin(a*8));
          for(let j=0;j<4;j++){
            const f=max(0,u-.065*j),r=(1-(1-f)**3)*l;
            q.position.copy(e.p).addScaledVector(yon,r).addScaledVector(yuk,-.49*f*f*l);
            const w=e.boy*(.058-.012*j)*(1-u*u*u)*(.92+.08*sin(23*f+i));
            renkA.setHex(F.renkler[(e.renk+Math.floor(i/7))%7]).lerp(renkB,j?.08:.56);
            ates(w,(j?2.18:1.41)*w,renkA,yardim.copy(yon).normalize());
          }
        }
      }
      for(let i=0;i<sevgi.length;i++){
        const e=sevgi[i],u=(s-e.t)/1.28;
        if(u<0||u>=1)continue;
        const w=.129*sin(PI*u)**.48;
        q.position.copy(e.p).addScaledVector(yuk,.39+1.07*u).addScaledVector(sag,(i%2?1:-1)*(.13+.44*u+.072*sin(tau*u))).addScaledVector(bakan,.34);
        if(u<.74){
          yardim.copy(q.position).addScaledVector(yuk,.51*w).addScaledVector(sag,-.45*w).addScaledVector(bakan,.42*w);
          par(yardim.x,yardim.y,yardim.z,.25*w);
          q.position.copy(yardim).addScaledVector(yuk,-.51*w).addScaledVector(sag,.45*w).addScaledVector(bakan,-.42*w);
        }
        q.quaternion.copy(k.quaternion);q.rotateZ(.24*sin(tau*u+i));
        q.scale.setScalar(w);q.updateMatrix();kalpler.setMatrixAt(m++,q.matrix);
      }
      kalpler.count=m;kalpler.visible=m>0;kalpler.instanceMatrix.needsUpdate=m>0;
      kivilcim.count=n;kivilcim.visible=n>0;kivilcim.instanceMatrix.needsUpdate=n>0;kivilcim.instanceColor.needsUpdate=n>0;
    }
    const yuk0=new T.Vector3(0,1,0);
    // Yalnızca yolda karşılaşıp topladığı renkler yumurtaya konar.
    // Üç ayrı yükseklikteki yıldız yüzleri tek instanced çizimde birleşir.
    const yuzler=[],yuzRenk=[];
    for(let j=0;j<3;j++){
      const boy=[1,.84,.62][j],h=j*.045;
      for(let i=0;i<10;i++){
        yuzler.push(0,0,h+.026);
        for(let l=i;l<=i+1;l++){
          const a=l*PI*.2,r=boy*(l%2?.56:1);
          yuzler.push(r*sin(a),r*cos(a),h);
        }
        for(let k=0;k<3;k++){
          c.setHex(j===0?0x7b3545:j===1?0xffefa6:0xffffff).multiplyScalar(j===1?1.8:k===0?1.51:1.12);
          yuzRenk.push(c.r,c.g,c.b);
        }
      }
    }
    const yGeo=new T.BufferGeometry();
    yGeo.setAttribute('position',new T.Float32BufferAttribute(yuzler,3));yGeo.setAttribute('color',new T.Float32BufferAttribute(yuzRenk,3));
    const yMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
    DV.goruntu.hazirla(yMat,{cizgi:0,lekesiz:true});
    const anilar=new T.InstancedMesh(yGeo,yMat,7);
    anilar.name='Yıldızların hediyesi';anilar.frustumCulled=false;anilar.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(anilar);
    for(let j=0;j<7;j++)anilar.setColorAt(j,c.setHex(F.renkler[j]));
    const nok=V(),cab=V();
    function hediyeler(s){
      anilar.visible=s>1.76&&s<acil+.92;
      if(!anilar.visible)return;
      govde.updateMatrix();
      for(let j=0;j<7;j++){
        const e=tac[j],a=(j-3)*.356-.328,y=.448+.038*abs(j-3),r=yaricap(y)+.049;
        const u=S(1.76+j*.112,2.94+j*.112,s),z=S(acil-.061,acil+.714+.032*j,s);
        const uc=sin(u*PI),don=sin(z*PI),k=u*(1-z);
        const olcek=DV.durum.meyve.renkler[j]?(.103+.044*uc+.033*don)*S(0,.21,u)*(1-S(.61,1,z)):0;
        if(olcek>.001){
          nok.set(r*sin(a),.886*sin(y),r*cos(a)).applyMatrix4(govde.matrix).add(yumurta.position);
          cab.set(e[0],e[1]+.08,e[2]).lerp(nok,k);
          cab.y+=uc*(1.53+.107*sin(1.71*j))+don*(1.39+.17*cos(j));
          cab.x+=uc*.27*sin(j)+don*.28*(j-3);cab.z+=.44*uc+.61*don;

          if(uc+don>.05)par(cab.x+.135,cab.y+.058,cab.z+.044,.074*(uc+don));
        }
        q.position.copy(cab);q.rotation.set(-.314*k,.73*a*k,.22*sin(4*s+j)*uc+tau*z);q.scale.setScalar(olcek);q.updateMatrix();anilar.setMatrixAt(j,q.matrix);
      }
      anilar.instanceMatrix.needsUpdate=true;
    }
    function hikaye(dt,r){
      if(ayni!==r||eski>r.final)temiz(r);
      const s=(r.final||0)+(r.sonT||0),a=s-acil; // bölüm bitince de şenlik saati işler
      etki=max(0,etki-dt*2.41);
      r.cik=S(0,.78,a);
      r.oksa=max(1-S(.05,.97,s-sonSev),S(11.9,12.43,s)*(1-S(12.87,13.45,s)));
      r.minikHop=max(sin(PI*S(.19,1.12,a)),.51*sin(PI*S(1.13,1.71,a)),.39*sin(PI*S(0,.61,s-sonSev)));
      konum(r);kabuk(r.t,r);hediyeler(s);
      if(eski<acil&&s>=acil){F.puf(hedef,22,0xffdf5c,.91);efekt('yumurtaTik3',.67,.93)}
      if(eski<acil+.64&&a>=.64){efekt('sevin1',.39,1.14);sev(s)}
      if(eski<12.49&&s>=12.49){sev(s);efekt('oksama',.41)}
      for(let i=0;i<4;i++){
        const atim=14.54+i*1.73;
        if(eski<atim&&s>=atim&&s-sonAt>.74)at(s,innerWidth*(i%2?.791:.307),innerHeight*(i%2?.246:.241),.223,true);
      }
      if(r.bitti&&!r.yolaCik&&s-sonAt>2.1){const i=sira%4;at(s,innerWidth*[.3,.62,.44,.7][i],innerHeight*[.2,.17,.12,.3][i],.2,true)}
      kutla(s);
    }
    g.visible=false;
    function adim(dt,r){
      g.visible=r.m>1200;
      if(!g.visible){eski=0;return;}
      n=0;hikaye(dt,r);
      const t=r.t,son=r.final||0,b=DV.yum(1.68,2.36,son),c=DV.yum(2.56,3.57,son);
      // Taştan yuvanın ortasına bir ışık yayı, ardından yedi taş sırayla parlar.
      const y=DV.yum(1.77,2.79,son),guclen=sin(PI*y);
      nabiz.visible=guclen>.001;
      if(nabiz.visible){
        nabiz.position.set(X*(1-y)+ex*y,1.29+.49*y+.72*guclen,.19);
        nabiz.material.opacity=.88*guclen;
        for(let j=0;j<6;j++){
          const u=max(0,y-j*.053);
          par(X*(1-u)+ex*u,1.29+.49*u+.72*sin(PI*u),.19,(.202-.026*j)*guclen);
        }
      }
      isik.material.opacity=.67+.16*sin(t*4)+.15*b;
      isik.scale.setScalar(1.52+b*.72+.16*sin(3*t));
      for(let i=0;i<7;i++){
        const e=tac[i],w=.081*max(0,sin(t*3+i*2.171))**4;
        par(e[0],e[1],e[2],w+.035*c+.198*max(0,1-abs(son-2.02-.121*i)*3.8));
      }
      for(let i=0;i<26;i++){
        const u=(.316*t+i*.614)%1,a=t*1.69+i*2.399,w=(.22+.16*u);
        const k=i<9?0:c, f=i<9?1:c;
        if(f<=0)continue;
        par((1-k)*X+sin(a)*(w+k*1.39),.84+H+(1+k)*u-.49*k,cos(a)*(w+k*.89),
          (.051+.029*sin(i*32))*sin(PI*u)*f);
      }
      if(son>=1.8&&eski<1.8){v.copy(g.position);v.x+=X;v.y+=H+1;F.puf(v,26,0x8cffff,.91,1,'pirilti');}
      if(son>=2.8&&eski<2.8){v.copy(g.position);v.x+=ex;v.y+=1.73;F.puf(v,14,0,.89);}
      eski=son;parilti.count=n;parilti.instanceMatrix.needsUpdate=true;
    }
    return {adim,dokun,kavusma,kavusKamera,KAV};
  }
  DV.sonyuva45={kur};
})(window.DV,THREE);
