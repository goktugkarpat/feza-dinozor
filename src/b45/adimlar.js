/* Ayakların dünya uzayındaki tabanlarından okunan basışlar.
   Tek doku ve tek çizim. İlk sırada gölgelerin altındaki çukurlar,
   ikinci sırada hareketin tersine savrulan küçük kum ve toprak parçaları. */
(function(DV,T){
  'use strict';
  const {hypot,abs,sin,cos,PI,min,max}=Math;
  function kalip(kum){
    const tuval=document.createElement('canvas');
    tuval.width=512;tuval.height=256;
    const c=tuval.getContext('2d');
    c.lineJoin=c.lineCap='round';
    function damga(i,ic,kenar,ciz){
      c.save();c.translate(64+128*(i%4),64+128*(i>>2));
      // Güneşe bakan kenar açık, ön kenar oyuk. Renkler toprağa karışır.
      function kat(y,boya,gen){
        c.save();c.translate(0,y);c.fillStyle=c.strokeStyle=boya;c.lineWidth=gen;
        c.beginPath();ciz();if(gen)c.stroke();c.fill();c.restore();
      }
      kat(3,kum?'#ffe8a2':'#ffc983',5);kat(-1,kenar,4);kat(2,ic,0);
      c.restore();
    }
    function oval(x,y,w,h,a=0){
      c.moveTo(x+w*cos(a),y+w*sin(a));c.ellipse(x,y,w,h,a,0,PI*2);
    }
    const icerik=['#bf4436','#528247','#5c5bb5'],hat=['#762f3a','#2c5945','#423671'];
    for(let i=0;i<3;i++)damga(i,icerik[i],hat[i],()=>{
      // Küçük pençenin iç tırnağı hafif kalkık kalır.
      oval(-2,23,23,19);oval(-1,-6,10,12);oval(-1,-37,9,14);
      oval(-30,-8,10,19,-.59);oval(28,-12,10,22,.47);
      c.moveTo(-8,-43);c.quadraticCurveTo(-7,-51,1,-57);c.lineTo(4,-44);
    });
    damga(3,'#895038','#632f33',()=>{
      c.moveTo(-26,25);c.bezierCurveTo(-31,11,-44,-4,-52,-29);
      c.quadraticCurveTo(-47,-44,-36,-33);c.quadraticCurveTo(-12,1,-10,-41);
      c.quadraticCurveTo(0,-68,10,-41);c.quadraticCurveTo(12,1,36,-33);
      c.quadraticCurveTo(47,-44,52,-29);c.quadraticCurveTo(33,13,26,25);
      c.bezierCurveTo(20,50,-21,53,-26,25);
    });
    damga(4,'#904a2d','#633136',()=>{
      oval(0,9,45,36);oval(-31,-29,11,12,-.3);oval(0,-38,12,13);oval(31,-29,11,12,.3);
    });
    damga(5,kum?'#a25232':'#864a30','#733631',()=>{
      oval(0,-19,36,31,.06);oval(-1,32,30,16);
    });
    c.save();c.translate(192,64+128);c.fillStyle=kum?'#fff4c8':'#ffe1aa';
    for(const y of [-31,-16,-1,31])c.fillRect(-19,y,38,4);c.restore();
    c.save();c.translate(320,192);
    // Ayak tozu: üst üste binen küçük fırça bulutları (tek parlak top gibi durmasın).
    for(const [x,y,r,a] of [[-25,14,25,.75],[25,16,23,.72],[2,24,24,.7],[-9,-9,29,.85],[21,-10,20,.8],[-31,-8,14,.7],[5,-31,15,.7]]){
      const g=c.createRadialGradient(x-r*.2,y-r*.3,r*.15,x,y,r);
      g.addColorStop(0,kum?'rgba(255,238,205,'+a+')':'rgba(255,226,184,'+a+')');
      g.addColorStop(.74,kum?'rgba(240,203,146,'+a+')':'rgba(228,178,124,'+a+')');
      g.addColorStop(.92,kum?'rgba(216,166,112,'+a*.8+')':'rgba(196,138,92,'+a*.8+')');g.addColorStop(1,'rgba(205,150,100,0)');
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    }
    c.restore();
    damga(7,kum?'#ffe590':'#f5b467','#ba7139',()=>{
      c.moveTo(-40,-15);c.lineTo(-16,-43);c.lineTo(32,-32);c.lineTo(44,3);
      c.lineTo(13,39);c.lineTo(-32,26);c.closePath();
    });
    const mapa=new T.CanvasTexture(tuval);mapa.colorSpace=T.SRGBColorSpace;
    return mapa;
  }

  function kur(c,fx,can){
    const kum=DV.bolum===5,Y=DV.yol,yer=Y.yukseklik,O=DV.durum.oyuncu;
    const rnd=DV.rasgele(407),grup=fx.g,IZ=40,N=96;
    const geo=new T.PlaneGeometry(1,1);
    const boya=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('baski',boya);
    const mat=new T.MeshBasicMaterial({map:kalip(kum),transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false});
    mat.onBeforeCompile=s=>{
      s.vertexShader='attribute vec4 baski;varying float koyuluk;\n'+s.vertexShader.replace('#include <uv_vertex>',
        '#include <uv_vertex>\n vMapUv = (vec2(baski.x,baski.y)+vec2(.5+(uv.x-.5)*baski.w,uv.y))*vec2(.25,.5);koyuluk=baski.z;');
      s.fragmentShader='varying float koyuluk;\n'+s.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.a*=koyuluk;');
    };
    const iz=new T.InstancedMesh(geo,mat,N);
    iz.instanceMatrix.setUsage(T.DynamicDrawUsage);
    iz.name='Ayak izleri';iz.frustumCulled=false;iz.count=0;iz.visible=false;grup.add(iz);
    const M=new T.Matrix4(),dizi=Array.from({length:N},()=>({omur:0,mat:new T.Matrix4()}));
    let ad=0,par=0;
    function bas(a,x,z,fx,fz,s,vx,vz,hiz,k,yan){
      const cocuk=a===5,agir=a===3||a===4,guclu=min(1,hiz/6),u=dizi[ad++%IZ];
      const h=(cocuk?.30:a===4?.49:.612)*s,w=(cocuk?.19:a===3?.49:a===4?.44:.535)*s;
      const uc=(cocuk?.044:a===4?.051:.083)*s;
      x+=fx*uc;z+=fz*uc;
      const y=yer(x,z),rx=-fz*w,rz=fx*w,ux=fx*h,uz=fz*h;
      // Yolun iki doğrultudaki eğimi yalnız basarken ölçülür.
      const dy=(x1,z1)=>yer(x+x1*.5,z+z1*.5)-yer(x-x1*.5,z-z1*.5);
      u.mat.set(rx,ux,0,x,dy(rx,rz),dy(ux,uz),1,y+.023,rz,uz,0,z,0,0,0,1);
      // Arka ayak ön ayağın çukuruna bastıysa orada çift iz kalmasın.
      if(a===4)for(let i=0;i<IZ;i++){
        const eski=dizi[i];
        if(eski!==u&&eski.a===4&&eski.t<eski.omur&&hypot(x-eski.x,z-eski.z)<w*.73)
          eski.t=max(eski.t,eski.omur*.84);
      }
      u.a=a;u.x=x;u.z=z;u.yan=yan;u.t=0;u.omur=cocuk?.88:agir?1.87:1.19;
      u.guc=k*(cocuk?.56:agir?.68:.91);
      if(hiz<1.05)return;
      const sayi=cocuk?4:agir?3:2,skala=min(s,2.2)*(cocuk?1.21:.91);
      for(let j=0;j<sayi;j++){
        const toz=j===0,p=dizi[IZ+(par++%(N-IZ))],yon=(j%2?1:-1)*yan;
        const geri=(.64+rnd()*.86)*guclu,dis=yon*(.46+rnd()*.68);
        p.a=toz?6:7;p.yan=yan;p.t=0;p.omur=(toz?.418:.26)+rnd()*.12;
        p.guc=k*(toz?.73:.97)*(.43+.57*guclu);
        p.x=x+yon*.27*rx-vx*.24*h;p.z=z+yon*.27*rz-vz*.24*h;
        p.y=yer(p.x,p.z)+.025;p.vx=-vx*geri-vz*dis;p.vz=-vz*geri+vx*dis;
        p.r=skala*(toz?.425:.074+.048*rnd());p.h=(toz?.27:.17+rnd()*.21)*skala;
      }
    }
    const canlar=[];
    for(const [i,isim] of ['kizil','fistik','boncuk','spino','ankilo','feza','minik'].entries()){
      const cocuk=i===5,g=can[isim]?.grup;
      if(!cocuk&&!g)continue;
      const ayak=[];
      for(const ad of (cocuk?['ayak_L','ayak_R']:['solOn','sagOn','solArka','sagArka'])){
        const kemik=cocuk?DV.moduller.oyuncu.ic.KEM[ad]:g.getObjectByName(ad);
        if(kemik||cocuk)ayak.push({kemik,ad,yan:ayak.length%2?1:-1,yuk:false,bekle:0});
      }
      canlar.push({i:i===6?3:i,g,cocuk,ayak,devam:false});
    }
    function takip(b,dt,R){
      const {i,g,cocuk}=b,p=cocuk?O:g.position;
      const x=p.x,z=p.z,dx=x-b.x,dz=z-b.z,uz=hypot(dx,dz);
      // Yetişkin Spino takipte yaklaşık 14 metre geride kalır.
      const uzak=hypot(x-O.x,z-O.z)-(i===3&&g.scale.x>.7&&R.on?6:0);
      const acik=cocuk?!R.hava&&!R.ride&&!R.surf&&!R.hop&&(O.hal==='kos'||O.hal==='yuru'):
        g.visible&&uzak<13&&g.scale.x>.13;
      const devam=acik&&b.devam&&uz<dt*23+.05;
      b.devam=acik;b.x=x;b.z=z;
      if(!acik)return;
      const hiz=uz/dt,k=1-DV.yum(8,13,uzak);
      for(const a of b.ayak){
        if(!a.kemik)a.kemik=DV.moduller.oyuncu.ic.KEM[a.ad];
        if(!a.kemik)continue;
        const e=a.kemik.matrixWorld.elements,u=e[12],v=e[14];
        const s=cocuk?1:hypot(e[0],e[1],e[2]);
        const h=(e[13]-yer(u,v))/s-(cocuk?DV.moduller.oyuncu.ic.AY.h0:i===4?.101:.078);
        if(!devam){a.yuk=false;a.bekle=0;continue}
        a.bekle-=dt;
        if(h>(cocuk?.089:.058)){a.yuk=true;continue}
        if(!a.yuk||h>(cocuk?.043:.017))continue;
        a.yuk=false;
        if(a.bekle>0||h<-.085||hiz<.35||abs(u-Y.egri(-v))>7.2)continue;
        // Parmağın yönü bilekten,
        // tozun yönü ise gövdenin gerçek yer değiştirmesinden gelir.
        const l=hypot(e[8],e[10]);
        if(!cocuk&&(l<.7*s||e[5]<.7*s||abs(p.y-yer(x,z))>.19))continue;
        const fx=cocuk?sin(O.yon):-e[8]/l,fz=cocuk?cos(O.yon):-e[10]/l;
        a.bekle=.13;
        bas(i,u,v,fx,fz,s,dx/uz,dz/uz,hiz,k,a.yan);
        // Hayvanın yere değen pençesini duy. Üç küçük ayağı aynı anda üst üste bindirme.
        if(R.kacis && (!kum?i<3:i===3) && R.t-(R.sonPati||0)>(kum?.245:.179)){
          R.sonPati=R.t;
          const sag=(u-O.x)*(DV.kamera.ayna??1);
          const agir=kum?.45:.25, guc=agir*(R.pay?.hediye?.kap ? .55 : 1);
          DV.ses.cal(kum?'dev':'ot',{pan:Math.max(-.63,Math.min(.63,sag*.115)),kaz:guc,hiz:kum?1.16+.025*a.yan:1.12+.092*i,yol:'dis'});
        }
      }
    }
    let once=-1,m=0,bolum;
    function adim(dt,R){
      if(!(dt>0))return;
      if(R!==bolum||R.t<=once||abs(R.m-m)>2.5||dt>.15){
        for(const b of canlar)b.devam=false;
        for(const p of dizi)p.omur=0;
      }
      bolum=R;once=R.t;m=R.m;
      for(const b of canlar)takip(b,dt,R);
      const e=c.kamera.matrixWorld.elements;
      let n=0;
      for(let j=0;j<N;j++){
        const u=dizi[j];
        if(u.t>=u.omur||!u.omur)continue;
        const t=u.t,f=t/u.omur;u.t+=dt;
        if(abs(u.z-O.z)>20)continue;
        if(j<IZ){
          iz.setMatrixAt(n,u.mat);
        }else{
          const r=u.r*(u.a===6?.31+f*1.16:1-f*f);
          const y=u.y+u.h*(u.a===6?f:4*f*(1-f));
          M.set(e[0]*r,e[4]*r,e[8],u.x+u.vx*t,
            e[1]*r,e[5]*r,e[9],y,e[2]*r,e[6]*r,e[10],u.z+u.vz*t,0,0,0,1);
          iz.setMatrixAt(n,M);
        }
        boya.setXYZW(n++,u.a%4,1-(u.a>>2),u.guc*(1-DV.yum(j<IZ?.32:.17,1,f)),u.yan);
      }
      iz.visible=n>0;iz.count=n;
      if(n)iz.instanceMatrix.needsUpdate=boya.needsUpdate=true;
    }
    return {adim};
  }
  DV.adimlar45={kur};
})(DV,THREE);
