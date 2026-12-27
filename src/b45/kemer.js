/* Dev fosil yolu ve iki dünyayı birleştiren güneş kapısı. */
(function(){
  'use strict';
  const T=THREE,{sin,cos,abs,PI}=Math;
  function kur(scene,bolum,Y){
    const B=bolum===4,r=DV.rasgele(1290),c=new T.Color(),kok=new T.Group(),
      kapi=new T.Group(),kemik=new T.Group();
    scene.add(kok);kok.add(kapi,kemik);
    let pos=[],idx=[],ren=[];
    const altin=0xffac28,bal=0xffd460,akuamarin=0x45e2ca,yesim=0x12666b,
      tas=0x416878,koyu=0x25395a,acik=0x72a493,kum=0xe8aa60,krem=0xffe3a4,kem=0xfff2c6;
    const mal=DV.diyar45.boyali(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    function kapa(ad,grup,golge=true,m=mal){
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(ren,3));g.setIndex(idx);g.computeVertexNormals();
      const o=new T.Mesh(g,m);o.name=ad;grup.add(o);o.castShadow=golge;o.receiveShadow=true;
      pos=[];ren=[];idx=[];return o;
    }
    function nokta(x,y,z,b,f=1){
      pos.push(x,y,z);c.setHex(b).multiplyScalar(f);ren.push(c.r,c.g,c.b);
    }
    function halka(n,j){
      const k=pos.length/3,h=j+1===n?k+1-n:k+1;
      idx.push(k-n,h-n,h,k-n,h,k);
    }
    function kesit(x,y,z,w,h,d,b,u=b,n=4){
      for(const [i,[dy,l,t]] of [[-.5,.86,b],[-.43,1,b],[.41,1,b],[.5,.87,u],[.5,.00001,u]].entries()){
        for(let j=0;j<n;j++){
          const a=(j+.5)*2*PI/n,L=l*(n===4?Math.SQRT2:1);
          if(i)halka(n,j);
          nokta(x+w*L*sin(a),y+dy*h,z+d*L*cos(a),t);
        }
      }
    }
    function elmas(x,y,z,w,h,d,b,n=4){
      for(const [i,[dz,l]] of [[-1,.92],[.21,1],[.82,.8],[1,.0001]].entries()){
        for(let j=0;j<n;j++){
          const a=j*PI*2/n;if(i)halka(n,j);
          nokta(x+w*cos(a)*l,y+h*sin(a)*l,z+d*dz,b,.84+.2*l+.12*sin(a));
        }
      }
    }
    function pati(x,y,z,s,b){
      elmas(x,y,z,1.08*s,.78*s,.18*s,b,12);
      for(let i=-1;i<=1;i++)elmas(x+.83*i*s,y+(1.16-.32*abs(i))*s,z,.33*s,.54*s,.18*s,b,9);
    }
    const m0=B?1248:-8;
    Y.dunya(m0,0,kapi.position);
    kapi.rotation.y=-Math.atan(Y.egim(m0))+(B?0:PI);
    const kapilar=[];
    // Kanatların her biri tek çizim. Birleşen iki yarım güneş, açılınca iki tarafa ayrılır.
    for(const s of [-1,1]){
      kesit(s*3.3,4.14,0,3.31,10.32,.63,koyu);
      for(let i=0;i<6;i++){
        const h=.73+1.52*i;
        kesit(s*3.3,h,.56,3.23,1.49,.26,tas,acik);
        for(let j=0;j<3;j++){
          const x=s*(.64+2.36*j);
          elmas(x,h,.81,.34,.43,.13,yesim);
          elmas(x,h,.92,.16,.24,.07,akuamarin);
        }
      }
      for(const x of [.16,6.24])kesit(s*x,4.6,.85,.12,9.37,.14,altin,bal);
      for(let j=0;j<17;j++){
        const a=PI*(j/16-.5),u=s*cos(a),v=sin(a);
        elmas(3.2*u+s*.16,4.39+3.2*v,.95,.36,.42,.16,j%2?altin:bal,6);
      }
      for(const [w,z,b] of [[3.07,.98,altin],[2.79,1.03,yesim],[2.61,1.07,koyu],[2.26,1.11,acik],[2.08,1.16,yesim]]){
        const k=pos.length/3;
        nokta(s*.08,4.39,z,b);
        for(let j=0;j<=24;j++){
          const a=PI*(j/24-.5);
          nokta(s*(.08+cos(a)*w),4.39+sin(a)*w,z,b);
          if(j)idx.push(k,k+j,k+j+1);
        }
      }
      pati(s*.93,4.08,1.21,.71,bal);
      const o=kapa('Güneş kapısı',kapi);kapilar.push({s,o});
      for(const x of [9.19,15.05,20.8]){
        const h=x<12?12: x<17?9:7;
        for(let j=-2;j<h;j++){
          const b=j%3===0?acik:tas;
          kesit(x*s,j+.5,1.12,2.89,.995,2.41,b);
          if(j>0&&j%3===1){
            kesit(x*s,j+.04,1.12,2.95,.22,2.48,yesim);
            kesit(x*s,j+.17,1.12,2.96,.12,2.48,altin);
          }
        }
        kesit(x*s,h+.29,1.1,3.11,.6,2.69,koyu,acik);
        kesit(x*s,h+.72,1.1,3.28,.33,2.87,altin,bal);
        for(const a of [0,1,2]){
          elmas(x*s,1.89+a*2.75,3.55,1.24,1.23,.32,koyu);
          elmas(x*s,1.89+a*2.75,3.87,.88,.91,.22,altin);
          elmas(x*s,1.89+a*2.75,4.07,.51,.56,.16,akuamarin);
        }
      }
      kapa('Tapınak kanadı',kapi);
    }
    for(let i=0;i<4;i++)kesit(0,9.65+i*.84,.93,8.11-i*.85,.84,2.57,i%2?tas:yesim,i%2?altin:acik);
    for(let i=-5;i<=5;i++){
      const a=i*PI/11;
      elmas(3.54*sin(a),11.66+3.54*cos(a),3.51,.53,.82,.6,i%2?altin:bal,5);
    }
    elmas(0,11.66,3.62,3.37,3.11,.9,altin,24);
    elmas(0,11.66,4.44,2.96,2.71,.44,yesim,24);
    // İkindi güneşi. Üç taşı duydukça gözlerini açar, kapının iki kanadı onun selamıyla ayrılır.
    for(let j=0;j<22;j++){
      const u=j*PI/11;
      elmas(2.58*cos(u),11.66+2.36*sin(u),4.84,.16,.16,.09,j%2?akuamarin:krem,7);
    }
    const yuz=new T.Group();yuz.position.set(0,11.66,4.92);kapi.add(yuz);
    elmas(0,11.66,4.88,2.41,2.2,.19,0x073a43,32);
    const yakut=0xf07e32,gece=0x42243c;
    for(let j=-1;j<=1;j++){
      const x=j*.92,y=8.98+.17*j*j;
      elmas(x,y,4.68,.49,.51,.43,altin,10);elmas(x,y,5.08,.397,.397,.2,0x15364c,10)
    }
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const w=j*.66;
      if(B)kesit(s*(9.16+1.8*sin(w)),13-r()*.68,2.91,1.02,1.22,1.34,0x3b9751,0x92d947,7);
    }
    kapa('Ayak izi tapınağı',kapi);
    for (let j=0;j<14;j++){
      const a=j*PI/7;
      elmas(cos(a)*1.97,sin(a)*1.8,.05,.33,.32,.23,j%2?altin:yakut,6);
    }
    elmas(0,0,.13,2.03,1.89,.31,0xd56629,32);
    elmas(0,.11,.32,1.96,1.82,.53,0xffb32a,32);
    elmas(0,.21,.41,1.79,1.64,.46,0xffcc48,32);
    for(const i of [-1,1]){
      elmas(i*1.27,-.31,.86,.39,.24,.11,0xff6843,12);
      elmas(i*1.24,-.23,.96,.13,.055,.03,0xffb076,8);
      for(let j=0;j<4;j++) elmas(i*(.42+.169*j),1.09+.13*sin(j*.97),.84,.135,.091,.061,0x813a29,8);
    }
    elmas(0,.025,.88,.24,.155,.135,0xf58b33,12);
    elmas(-.07,.092,.991,.089,.055,.029,bal,8);
    // Sonuçta yukarı kıvrılan ağız, alt dudak, pembe dil.
    for(let j=0;j<22;j++){
      const a=j/21*2-1, u=a*a;
      const y=-.52+.23*u;
      if(j){const v=pos.length/3;idx.push(v-2,v-1,v+1,v-2,v+1,v)}
      nokta(a*.94,y,.935,gece);nokta(a*.94,-1.24+.88*u,.944,gece);
    }
    elmas(-.01,-.98,.969,.48,.19,.035,0xff6466,18);
    const mat=mal.clone();DV.goruntu.hazirla(mat,{cizgi:.5,tarama:false,lekesiz:true});
    kapa('Gülen güneş',yuz,false,mat);
    for(const i of [-1,1]){
      elmas(.76*i,0,0,.392,.522,.15,gece,16);
      elmas(.76*i,.07,.13,.331,.388,.11,0x452839,16);
      elmas(.76*i-.112,.141,.24,.132,.158,.047,0xfffeed,10);
      elmas(.76*i+.14,-.16,.205,.06,.06,.026,0xffbf77,8);
    }
    const goz=kapa('Güneş gözleri',yuz,false,mat);goz.position.set(0,.35,.921);
    const dizi=[];
    for(let i=-1;i<=1;i++){
      elmas(0,0,0,.354,.364,.19,akuamarin,12);elmas(-.08,.08,.16,.119,.11,.089,krem,8);
      const n=kapa('Güneş mücevheri',kapi,false,mat);
      n.position.set(i*.92,8.98+.17*i*i,5.18);dizi.push(n)
    }
    let son=0,no=0;
    if(B)DV.on('oymaBasari',e=>{no=e.no;son=DV.yaris45?.t||0});
    if(!B){
      function kose(ad,m,d,boy,yaw,eg){
        const o=kapa(ad,kemik);Y.dunya(m,d,o.position);
        if(ad.includes('fosil'))o.position.y-=1.42;
        o.rotation.order='YXZ';o.rotation.y=yaw;o.rotation.z=eg;o.scale.setScalar(boy);
      }
      // Kısmen kumda kalan uzun gagalı fosil. Göz çukurlarında çiçekler yetişmiş.
      const badem=0x87422b, gol=0x672f33;
      elmas(-1.33,2.17,0,2.53,2.41,1.35,krem,15);
      elmas(.94,1.68,0,3.32,1.41,1.26,kem,16);
      elmas(3.31,1.43,0,1.32,1.42,1.34,krem,10);
      elmas(-1.14,2.86,1.18,1.51,1.42,.52,kum,16);
      elmas(-1.14,2.86,1.31,1.22,1.21,.46,badem,16);
      elmas(-1.14,2.93,1.46,.98,.98,.34,gol,16);
      elmas(1.09,1.99,1.18,.61,.64,.16,kum,5);
      elmas(1.19,2.04,1.27,.39,.41,.11,badem,5);
      elmas(3.5,1.91,1.19,.45,.32,.34,badem,8);
      elmas(.17,.31,.16,3.81,.77,1.21,kum,14);
      for(let i=0;i<9;i++){
        const dx=-2+i*.76;
        elmas(dx,.73+.18*cos(i*.74),1.16,.46,.31,.24,kem,9);
      }
      for(let j=0;j<3;j++){
        const x=-2.8+.59*j,y=4.09+.13*sin(j*1.9);
        for(let i=0;i<5;i++)elmas(x+.26*cos(2*PI*i/5),y+.26*sin(2*PI*i/5),1.27,.19,.22,.08,j%2?0xffb229:0xef5652,6);
        elmas(x,y,1.34,.17,.17,.08,0xffdf44,8);
      }
      kose('Kumdaki ördek gagalı fosil',614,-11.94,1.73,.86,-.08);
      for(const [m,d,w] of [[560,-10.32,1.41],[582,11.28,1.94],[614,11.32,1.54],[650,-11.3,1.76],[681,10.47,1.08]]){
        elmas(0,1.46,0,2.03,2.85,1.19,0xbc4921,9);
        elmas(0,1.53,.44,1.99,2.59,1.07,0xff890e,9);
        elmas(0,1.5,1.14,1.63,2.16,.42,0xffb525,11);
        for(let j=0;j<9;j++){
          const t=j/9,x=.37*sin(t*3)-.13,y=.04+t*3.19,l=.87*Math.pow(1-t,.54);
          elmas(x,y,1.59,.055,.25,.06,badem,6);
          for(const s of [-1,1]){
            const k=pos.length/3;
            for(const [u,v] of [[0,0],[.63,.07],[1,.53],[.42,.31]])nokta(x+s*l*u,y+v,1.62,badem);
            idx.push(k,k+1,k+2,k,k+2,k+3);
          }
        }
        elmas(-1.14,2.79,1.61,.16,.39,.04,0xfff08a,8);
        elmas(-.74,3.29,1.61,.13,.13,.04,0xfff9bf,7);
        kose('Kehribardaki eğrelti',m,d,w,d<0?.85:-.98,.29*sin(m));
      }
      // Çalınabilen kaburgalar ile kemik yolu izler.js içinde.
    }
    let oran=0;
    function adim(t,m,dt,kapiOran,r){
      oran=B&&m<1223?Math.min(1,kapiOran?oran+dt*.53:0):1;
      const acik=oran*oran*(3-2*oran);
      for(const k of kapilar)k.o.position.x=k.s*6.7*acik;
      kapi.visible=abs(m-m0)<275;
      kemik.visible=!B&&m>303&&m<929;
      if(kapi.visible){
        if(r&&B&&m<1219){no=0;son=-12}
        const done=B&&m<1223?Math.max(no,r?.oyma||0):3;
        const tepki=DV.kis((t-son)/.75,0,1),v=sin(tepki*PI);
        yuz.rotation.z=.047*sin(t*1.8)+.135*v*(done===2?-1:1);
        yuz.position.y=11.66+v*.23+.07*sin(t*1.9);
        goz.position.x=.047*sin(t*2.4);goz.position.y=.34+v*.21;
        goz.scale.y=1-.94*Math.pow(Math.max(0,sin(t*2.2)),38);
        for(let j=0;j<3;j++){let n=dizi[j];n.visible=done>j;n.scale.setScalar(1+(done===j+1?.26*v:0))}
      }
    }
    adim(0,0,0,0);
    return {adim,grup:kok};
  }
  DV.kemer45={kur};
})();
