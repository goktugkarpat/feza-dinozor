/* İki yarışı bitiren damalı bayraklar. Kumaş, ip ve renkli flamalar tek çizimde dalgalanır. */
(function(){
  'use strict';
  const T=THREE,{PI,cos,sin,abs}=Math,Y=DV.yol,S=DV.yum;
  function kur(ctx,fx){
    const orman=DV.bolum===4,m=orman?1145:1235,X=Y.egri(m),H=Y.yukseklik(X,-m),
      kok=fx.grup(fx.g,X,H,-m),c=new T.Color(),saat={value:0},p=[],ren=[],ix=[],esne=[];
    const beyaz=0xfff9e7,murekkep=0x282344,sari=0xffcc3d,
      palet=orman?[0xf94772,0xffb22d,0xacde37,0x32dfbd,0x9644ef]:[0xff5264,0xffc332,0x21e3e4,0x5260fc,0xe451ec];
    const y=(x,z)=>Y.yukseklik(X+x,z-m)-H;
    function nokta(x,h,z,b,e=0){
      p.push(x,h,z);c.setHex(b);ren.push(c.r,c.g,c.b);esne.push(e);
    }
    function dort(a,b,d,f,r,e=0,g=0){
      const k=p.length/3;
      nokta(...a,r,e);nokta(...b,r,g);nokta(...d,r,g);nokta(...f,r,e);ix.push(k,k+1,k+2,k,k+2,k+3);
    }
    function bitir(ad,mal){
      const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p,3));
      a.setAttribute('color',new T.Float32BufferAttribute(ren,3));a.setAttribute('esne',new T.Float32BufferAttribute(esne,1));
      a.setIndex(ix);a.computeVertexNormals();
      const o=new T.Mesh(a,mal);o.name=ad;kok.add(o);p.length=ren.length=ix.length=esne.length=0;return o;
    }
    const en=6.24;
    function direk(s){
      const n=10,x=s*en,taban=y(x,0);
      const a=orman?0x167960:0xb45231,b=orman?0x93df3e:0xff9c37;
      const profil=[[-.51,.61,a],[.3,.62,b],[.41,.51,sari],[.76,.48,a],[.94,.31,b],[1,.24,sari],[1.1,.18,a]];
      for(let j=0;j<6;j++){
        const h=1.31+.47*j;
        profil.push([h,.174,b],[h+.1,.202,sari],[h+.16,.187,a]);
      }
      profil.push([4.46,.17,b],[4.57,.27,sari],[4.71,.22,a],[4.82,.31,b],[5.04,.33,sari],[5.27,.23,0xffe36f],[5.34,.001,beyaz]);
      for(let i=0;i<profil.length;i++){
        const [h,w,r]=profil[i];
        for(let j=0;j<n;j++){
          const k=p.length/3,l=j===n-1?k+1-n:k+1,u=2*PI*j/n;
          if(i)ix.push(k-n,l-n,l,k-n,l,k);
          nokta(x+w*sin(u),h+taban*Math.max(0,1-h/3),w*cos(u),r);
        }
      }
      if(orman)for(let j=0;j<6;j++){
        const d=s*(j%2?1:-1),h=.71+j*.35;
        dort([x,h,.17],[x+d*.32,h+.41,.19],[x+d*.65,h+.46,.08],[x+d*.41,h+.07,.14],j%2?0x99df45:0x40c87a);
      }else for(let j=0;j<4;j++){
        const h=1.1+j*.42;
        dort([x-.15,h,.21],[x,h+.18,.24],[x+.15,h,.21],[x,h-.18,.24],j%2?0xffe088:0x24e1e2);
      }
    }
    direk(-1);direk(1);
    const dur=bitir('Yarış direkleri',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    dur.castShadow=dur.receiveShadow=true;
    // İki bayrak aynı damayı taşır. Dalga kökte sıfırdır ve kenara doğru büyür.
    for(const s of [-1,1]){
      const kenar=(u,v)=>[s*(en-.075-u*.36),4.31-v*.36+.06*u/6,.12];
      for(let j=0;j<4;j++)for(let i=0;i<6;i++){
        dort(kenar(i,j),kenar(i+1,j),kenar(i+1,j+1),kenar(i,j+1),(i+j)%2?murekkep:beyaz,i/6,(i+1)/6);
      }
      for(const j of [-.14,4])for(let i=0;i<6;i++)dort(kenar(i,j),kenar(i+1,j),kenar(i+1,j+.14),kenar(i,j+.14),sari,i/6,(i+1)/6);
    }
    const ip=x=>4.57+.21*(x/en)**2;
    for(let j=0;j<15;j++){
      const a=en*(j*2/15-1),b=a+2*en/15;
      dort([a,ip(a),0],[b,ip(b),0],[b,ip(b)+.046,0],[a,ip(a)+.046,0],sari);
      const k=p.length/3;
      nokta(a+.04,ip(a),0,palet[j%5]);nokta(b-.04,ip(b),0,palet[j%5]);
      nokta((a+b)*.5,ip(a)-(j<3||j>11?.25:.68),0,palet[j%5],.88);ix.push(k,k+1,k+2);
    }
    const kumas=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    kumas.onBeforeCompile=function(sh){
      sh.uniforms.uFinishT=saat;
      sh.vertexShader='uniform float uFinishT; attribute float esne;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        vec3 transformed=position;
        float f=uFinishT*4.5-abs(position.x)*2.6+position.y*.47;
        transformed.z+=.26*esne*sin(f);transformed.y+=.115*esne*cos(f);
      `);
    };
    bitir('Damalı bayraklar',kumas);
    const taban=(x,z)=>[x,y(x,z)+.021,z];
    for(let j=0;j<2;j++)for(let i=0;i<24;i++){
      const x=(i-12)*.49,z=(j-1)*.49;
      dort(taban(x,z),taban(x+.49,z),taban(x+.49,z+.49),taban(x,z+.49),(j+i)%2?0x453457:beyaz);
    }
    bitir('Bitiş şeridi',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
    let gecti=false,once=null;
    function sifirla(){once=null;gecti=false;kok.visible=false;}
    sifirla();DV.on('sifirla',sifirla);
    const v=new T.Vector3();
    function adim(dt,r){
      saat.value=r.t;
      const d=m-r.m;
      kok.visible=abs(d)<79;
      if(kok.visible)kok.scale.setScalar(1-S(52,79,abs(d)));
      if(!gecti&&once!==null&&once<m&&r.m>=m){
        gecti=true;
        for(const s of [-1,1]){
          Y.dunya(m+2.56,s*3.08,v);v.y+=1.46;fx.puf(v,34,0,1.3);
          Y.dunya(m+2.18,s*3.74,v);v.y+=2.42;fx.puf(v,15,sari,1.14);
        }
      }
      once=r.m;
    }
    return {adim,sifirla};
  }
  DV.damali45={kur};
})();
