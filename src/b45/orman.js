/* Ormanın üç oyuncağı. Mürekkep çizgisi ve gölgeler ana çiziciden. */
(function(){
  'use strict';
  const T=THREE,Y=DV.yol,{sin,cos,PI,abs}=Math,S=DV.yum,TAU=2*PI;
  function kur(ctx,F,can){
    DV.oyma45.hazirla(F,false);
    const g=F.grup(F.g),v=new T.Vector3(),c=new T.Color(),b=new T.Object3D(),rnd=DV.rasgele(2653);
    const mal=DV.diyar45.boyali(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    let p=[],idx=[],ren=[];
    function nokta(x,y,z,h){
      p.push(x,y,z);c.setHex(h);ren.push(c.r,c.g,c.b);
    }
    function parca(parent,ad){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(ren,3));geo.setIndex(idx);geo.computeVertexNormals();
      const n=new T.Mesh(geo,mal);parent.add(n);n.name=ad;n.castShadow=n.receiveShadow=true;
      p=[];idx=[];ren=[];return n;
    }
    // Asma bahçeleri. Aynı geçitten iki yönde geçiliyor: kaynağın örgüsü
    // bambu korusundan, son kemerin güneşi yarıştan geriye bakınca da okunur.
    // Bahçeleri oluşurken birleştir; her görünüm bir ağ. Kamera gölgesine girmezler.
    function asmaBahceleri(){
      const orman=F.grup(g),yerler=[],say=DV.rasgele(75396),pc=!!DV.pc;
      const uzak=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
      DV.goruntu.hazirla(uzak,{cizgi:.55,lekesiz:true,sis:.85,tarama:false});DV.diyar45.boyali(uzak,.35);
      const gunes=0xffb529,sari=0xffec75,su=0x22cfae,deniz=0x116171,tas=0x567397,mavi=0x7ca5b3,
        orum=0x64352b,agac=0x974932,sap=0xc17a3b,dip=0x155c4a,yesil=0x50b53a,filiz=0xb3e42d,
        gul=0xed3274,lav=0xa352eb,kizil=0xed502f,bal=0xff9031,krem=0xffe6ad;
      const N=pc?14:10;
      function grup(m,d,isim,r=140,y=0,yon=0,boy=1){
        const o=parca(orman,isim);
        o.material=uzak;o.castShadow=o.receiveShadow=false;
        if(!pc){
          // Uzak bahçelerde doğrusal renk ve normal için birer bayt yeter.
          const geo=o.geometry;
          for(const name of ['normal','color']){
            const a=geo.attributes[name].array;
            const data=name==='normal'?Int8Array.from(a,v=>Math.round(127*v)):Uint8ClampedArray.from(a,v=>255*v);
            geo.setAttribute(name,new T.BufferAttribute(name==='normal'?data:new Uint8Array(data.buffer),3,true));
          }
        }
        o.position.set(Y.egri(m)+d,Y.taban(m)+y,-m);
        o.rotation.y=yon;o.scale.setScalar(boy);
        yerler.push({m,r:r*(pc?1.55:1),o,boy});return o;
      }
      function dugum(x,y,z,h,f=1){
        const k=p.length/3;nokta(x,y,z,h);
        if(f!==1){ren[3*k]*=f;ren[3*k+1]*=f;ren[3*k+2]*=f}
        return k;
      }
      function dik(k,n,j){
        const a=j===n-1?k+1-n:k+1;
        idx.push(k-n,a-n,a,k-n,a,k);
      }
      function kesit(x,y,z,kat,n=N,bas=0){
        for(let i=0;i<kat.length;i++){
          const [h,r,b,d=r,dx=0,dz=0]=kat[i];
          for(let j=0;j<n;j++){
            const a=bas+TAU*j/n,k=dugum(x+dx+r*sin(a),y+h,z+dz+d*cos(a),b,.98+.14*sin(a*3+.3));
            if(i)dik(k,n,j);
          }
        }
      }
      // Yumuşak taçlar, ayva biçimli tomurcuklar ve iri benekler.
      function ova(x,y,z,w,h,d,b,u=b,n=8){
        if(!pc&&n<8){
          kesit(x,y,z,[[-h,.001,b],[-h*.27,w,b,d],[.61*h,.81*w,u,.81*d],[h,.001,u]],Math.max(5,n-1));return;
        }
        kesit(x,y,z,[[-h,.001,b],[-h*.56,.84*w,b,.84*d],[h*.18,w,u,d],[h*.73,w*.72,u,d*.72],[h,.001,u]],n);
      }
      function sapla(a,b,r,t,h,n=5){
        const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)||1,L=Math.hypot(x,z);
        const X=L?z/L:1,Z=L?-x/L:0;
        for(let j=0;j<2;j++){
          const q=j?b:a;
          for(let i=0;i<n;i++){
            const u=TAU*i/n,f=(j?t:r)*sin(u),g=(j?t:r)*cos(u);
            const k=dugum(q[0]+X*f-y*Z*g/l,q[1]+(x*Z-X*z)*g/l,q[2]+Z*f+y*X*g/l,h,.89+.2*j+.15*cos(u));
            if(j)dik(k,n,i);
          }
        }
      }
      function palet(x,y,z,a,l,w,h,eg,b,u){
        const C=cos(a),D=sin(a),M=pc?7:5;
        for(let i=0;i<=M;i++){
          const t=i/M,s=sin(PI*t),f=l*t,q=y+h*t+eg*s;
          for(let j=-1;j<=1;j++){
            const d=j*w*Math.sqrt(s)*(1-.25*t);
            const k=dugum(x+C*f+D*d,q-abs(d)*.57,z+D*f-C*d,j?i===M?u:b:u,.72+.51*t);
            if(j>-1&&i)idx.push(k-4,k-3,k,k-4,k,k-1);
          }
        }
      }
      function koru(x,y,z,w,n=7){
        for(let i=0;i<n;i++){
          const a=i*TAU/n;
          palet(x,y,z,a,w*(1+.31*sin(i*2)),w*.34,w*.31*cos(i*3),w*.56,dip,i%2?yesil:filiz);
        }
      }
      function gonca(x,y,z,w,b){
        for(let i=0;i<6;i++){
          const a=TAU*i/6;
          palet(x,y,z,a,1.16*w,.52*w,w*(.52+.23*sin(3.5*i)),.19*w,b,i%2?krem:bal);
        }
        ova(x,y+w*.37,z,w*.46,w*.44,w*.46,bal,sari,7);
      }
      function salkim(x,y,z,h,b=filiz){
        const a=say()*TAU;
        let u=x;
        for(let i=1;i<=6;i++){
          const t=i/6,w=x+.24*sin(a+4*t),r=.58-t*.32;
          sapla([u,y-h*(i-1)/6,z],[w,y-h*t,z],.057,.048,dip,3);
          palet(w,y-h*t,z,a+i*2.4,r,r*.55,-r*.83,r*.27,i===6?b:dip,i>4?b:yesil);
          u=w;
        }
      }
      // Dilimli taçlar iki yönden de okunur.
      function pompon(x,y,z,w,b,u){
        ova(x,y,z,w,.57*w,w,b,u,pc?10:7);
        for(let i=0;i<(pc?5:4);i++){
          const a=i*2.4,r=w*(.45+.18*sin(5*i));
          ova(x+w*cos(a)*.76,y+.24*r,z+w*sin(a)*.76,r,.66*r,r,b,u,6);
        }
      }

      // Su kemerinin iki yüzü. Açık kemerde merkez boş kalır, gökyüzü taşın ardından görünür.
      function gerdan(m,aksam){
        const r=aksam?13.7:15.1,h=aksam?9.54:10.66,U=aksam?24:19;
        const ton=aksam?0x364270:0x3d6979;
        for(const s of [-1,1]){
          const x=r*s;
          kesit(x,0,0,[[-4,3.42,ton],[5,2.66,tas],[5.46,2.9,deniz],[5.75,3,gunes],[6.11,2.64,mavi],
            [h+1.79,2.68,ton],[h+2.1,3,krem],[h+2.5,3.5,deniz],[h+2.77,3.45,su],[h+2.99,3.42,yesil],[h+3,.001,filiz]],9);
          for(let i=0;i<3;i++){
            const X=x+s*(i*3.2+3.61),H=h+3+sin(m+i*2+s)*3+i*2.15;
            kesit(X,0,0,[[-3,4.78,ton],[H*.75,3.04,tas],[H-.15,2.91,mavi],[H,3,yesil],[H+.51,.01,filiz]],7);
            pompon(X,H+.91,.03,3.07,dip,i===2?0x10b78c:yesil);
            if(i!==1)salkim(X,H+1,2.88,5,gunes);
            if(!aksam)for(const j of [-1,1])for(let k=0;k<(pc?3:2);k++)pompon(X,H*(.33+.22*k),j*3.06,1.67+.44*cos(k+i),dip,yesil);
          }
          koru(x,h+2.64,0,3.62);
          if(!aksam)gonca(x,h+2.98,0,2.72,s>0?gul:kizil);
          else{
            kesit(x,h+2.7,0,[[0,1.78,tas],[1,1.4,deniz],[1.28,1.41,gunes],[1.44,1.3,tas],[3.14,.8,mavi],[3.27,1.04,deniz],[3.5,.81,gunes],[4.4,.001,sari]],7);
          }
        }
        // Altın kenar ve kabartma taşlar. Hem geriye hem ileriye bakan yüzlerde.
        for(const s of [-1,1]){
          for(let j=0;j<U;j++){
            const a=j*PI/U,t=(j+1)*PI/U,u=(j+.5)*PI/U;
            for(const [f,q,l] of [[-.78,gunes,.088],[.89,deniz,.172]])
              sapla([(r+f)*cos(a),(h+f)*sin(a),s*2.146],[(r+f)*cos(t),(h+f)*sin(t),s*2.146],l,l,q);
            if(j<2||j>=U-2)continue;
            const X=r*cos(u),H=h*sin(u);
            for(const [w,d,q] of [[.66,2.13,deniz],[.491,2.2,j%5===2?su:gunes],[.272,2.27,j%5===2?sari:ton]]){
              const k=dugum(X,H,s*(d+.11),q,1.11);
              for(let i=0;i<4;i++){
                const A=i*PI/2+PI*.5-u;
                dugum(X+w*cos(A),H+w*sin(A),s*d,q,.81+.2*sin(A));
                idx.push(k,k+i+1,k+1+(i+1)%4);
              }
            }
          }
          if(!aksam){
            // Üç yapraklı bir alınlık, aralarından dökülen su.
            for(const d of [-1,1]){
              const X=r*d;
              ova(X,h+.54,s*2.23,1.73,1.87,.86,deniz,su);
              ova(X,h+.34,s*2.87,1.38,1.49,.71,sap,gunes);
              ova(X,h+.31,s*3.38,1.13,1.21,.44,deniz,deniz);
              for(let i=0;i<=11;i++){
                const t=i/11;
                for(let j=-5;j<=5;j++){
                  const x=X+j*.161*(1+t*.46),z=(3.69+2.24*Math.sqrt(t)+t*1.53+.056*cos(j*4))*s;
                  const k=dugum(x,h+.34-(h+.71)*t,z,j%4===0?0xa3f4fd:j%3===0?0x6deaff:0x1abfc8,1+.17*sin(i*3+j));
                  if(j>-5&&i)idx.push(k-12,k-11,k,k-12,k,k-1);
                }
              }
              for(let j=0;j<(pc?4:3);j++){
                pompon(X+1.23*d,3.36+j*3.01,(2.78-j*.23)*s,1.71,dip,yesil);
                salkim(X+1.24*d,3.89+j*3.01,(4.21-j*.23)*s,3.56,gunes);
              }
              for(let j=0;j<(pc?4:2);j++)gonca(X+2.22*d,9+.84*j,s*(4-.77*j),.96,j%2?gul:gunes);
            }
          }
        }
        for(let j=0;j<U;j++){
          // Kilit taşları içeride daralır.
          const bas=p.length/3,a=(j+.01)*PI/U,b=(j+.99)*PI/U;
          for(let k=0;k<2;k++){
            const u=k?a:b,f=j%5===2?.67:0;
            for(const [w,y,d,q] of [[r-1.31,h-1.07,-1.83,ton],[r-1.37,h-1.17,1.83,ton],
              [r-1.24,h-.91,2.13,mavi],[r+1.31,h+1.23+f,2.12,tas],
              [r+1.45,h+1.5+f,1.81,deniz],[r+1.32,h+1.5+f,-1.81,deniz],
              [r+1.31,h+1.23+f,-2.12,tas],[r-1.24,h-.91,-2.13,mavi]]){
              const i=dugum(w*cos(u),y*sin(u),d,f?gunes:q,.86+.15*k);
              if(k)dik(i,8,(i-bas)%8);
              const qn=(i-bas)%8;if(qn>=2)idx.push(i-qn,i-1,i);
            }
          }
        }
        for(let j=-8;j<=8;j++){
          const x=r*.119*j,H=2+h*Math.sqrt(1-(x/(r+1.18))**2);
          if(abs(j)%3===0||!aksam){
            const w=j===0?2.74:1.86;
            ova(x,H,0,w,w*.63,w,dip,yesil);
            if(j%2===0)koru(x,H+.46,0,w*1.27,5);
          }
          if(abs(j)>2&&abs(j)%2===1)
            for(const s of [-1,1])salkim(x,H+.23,s*2.15,2.44+1.7*sin(j*2),aksam?gul:filiz);
        }
        if(aksam){
          for(let j=0;j<23;j++){
            const a=j*TAU/23;
            sapla([3.5*sin(a),h+4.06+3.5*cos(a),0],[4.49*sin(a),h+4.06+4.49*cos(a),0],.41,.022,j%2?gunes:bal);
          }
          ova(0,h+4.06,0,3.62,3.68,1.15,gunes,sari,16);
          ova(0,h+4.06,0,3.01,3.01,1.47,bal,gunes,16);
          for(const s of [-1,1]){
            for(const d of [-1,1]){
              ova(d*1.07,h+4.3,s*1.39,.3,.48,.16,ton,ton);
              ova(d*1.68,h+3.68,s*1.26,.51,.25,.16,kizil,kizil);
            }
            for(let i=-4;i<=4;i++)ova(i*.21,h+3+.042*i*i,s*1.46,.181,.166,.14,ton,ton,6);
          }
        }else{
          for(let i=0;i<3;i++)gonca(2.86*(i-1),h+2.79,0,i===1?2.32:1.51,i===1?kizil:gul);
        }
        grup(m,0,aksam?'Akşam güneşi':'Bahçe köprüsü',199);
      }
      gerdan(91,false);gerdan(971,true);

      // Kırmızı yastıkların ormandaki büyük akrabaları. Dilimli şapka,
      // altta ince lameller, sapı saran volva ve çevresinde genç mantarlar.
      function semsiye(x,y,z,h,w,b,u,e,buyuk){
        kesit(x,y,z,[[-1.9,w*.35,sap],[.08,w*.29,krem],[h*.4,w*.184,0xf7bc78,w*.184,e*.41],
          [h*.71,w*.151,krem,w*.15,e*.98],[h*.76,w*.31,sap,w*.31,e],
          [h*.825,w*.22,krem,w*.22,e],[h,w*.24,0xffd996,w*.24,e]],N);
        const ad=buyuk?(pc?30:20):12;
        x+=e;y+=h;
        for(const [i,[a,r,q]] of [[-.041,.16,sap],[-.093,.55,krem],[-.034,.887,sap],[.015,.96,krem],
          [.079,1,u],[.165,.98,b],[.34,.79,b],[.527,.51,u],[.58,.14,u],[.58,.001,u]].entries()){
          for(let j=0;j<ad;j++){
            const f=j*TAU/ad,t=a+.061*r*sin(f*3+x)+.078*r*cos(f);
            const k=dugum(x+w*r*sin(f),y+w*t,z+w*r*cos(f),q,i<3&&j%2===1?.52:1+.18*sin(f*4));
            if(i)dik(k,ad,j);
          }
        }
        if(!buyuk)return;
        for(let j=0;j<13;j++){
          const a=j*2.4012,r=j<6?.47:.803,d=w*(j<6?.148:.104);
          const y0=y+w*((j<6?.508:.303)+.061*r*sin(a*3+x)+.078*r*cos(a));
          ova(x+r*w*sin(a),y0,z+r*w*cos(a),d,d*.76,d,krem,0xfff7bc,6);
        }
        for(let j=0;j<6;j++){
          const a=j*1.04;
          salkim(x+.94*w*cos(a),y+.073*w,z+.94*w*sin(a),w*(.39+.22*sin(j*1.6)),bal);
        }
      }
      for(const [m,d,h,w,q] of [[184,-12.3,7,4.52,0],[208,10.2,5.01,3.98,1],[219,-23.3,15.11,8.81,2],
        [249,-11.39,8.29,5.16,1],[272,10.89,6.43,4.48,0],[296,-9.81,5.87,3.68,2],[328,-26.7,16,9.37,1]]){
        const s=Math.sign(d),b=[kizil,gul,lav][q],u=[bal,0xff7e82,0xff84d9][q];
        semsiye(0,0,0,h,w,b,u,-1.17*s,true);
        for(let j=0;j<3;j++){
          const f=w*(.19+.21*say());
          semsiye(-w*.45*s,.23,w*(j-1.1),h*(j===1?.51:.33),f,j===1?b:kizil,j===1?u:bal,.25*s,false);
          koru(-w*.58*s,.29,w*(j-1.1),1.43,5);
        }
        grup(m,d,'Dev şemsiyeler',128,abs(d)>18?7.7:.55);
      }
      // Uç yuvalar. Sürgünlerden iki omuz, farklı çap ve renklerde açık kabuklar.
      function yuva(m,d,h,w,sayac){
        const s=Math.sign(d),b=[lav,kizil,su,gul][sayac];
        sapla([s*3,-1,0],[s*.42,h-.52,0],1.14,.78,orum,8);
        for(const j of [-1,1]){
          sapla([s*1.33,h-2.71,0],[s*-.73,h-.54,j*1.56],.53,.21,agac);
          koru(s*.74,h-.84,j*w*.8,w*.96);
        }
        kesit(0,h,0,[[-1,.17,orum],[-.69,.58*w,sap],[-.21,.83*w,agac],[.26,.984*w,sap],[.61,w,gunes],[.76,.78*w,orum],[.1,.001,sap]]);
        for(let j=0;j<16;j++){
          const a=j*TAU/16;
          sapla([.78*w*cos(a),h-.35,.78*w*sin(a)],[.99*w*cos(a+.35),h+.59,.99*w*sin(a+.35)],.145,.081,j%2?sap:orum);
          if(j%3===2)salkim(w*cos(a),h+.63,w*sin(a),2.71+sin(j),b);
        }
        for(let j=-1;j<=1;j++){
          const x=w*.414*j,z=j===0?.55:-.41,H=h+w*(.56-.18*abs(j));
          ova(x,H,z,w*.295,w*.415,w*.295,0xffc478,krem,10);
          for(let i=0;i<9;i++){
            const a=2.41*i,y=.224*sin(3.56*i),r=w*(.289-.49*y*y);
            ova(x+r*cos(a),H+w*y,z+r*sin(a),.17,.16,.138,b,b,6);
          }
        }
        gonca(-w*.93*s,h+.31,w*.21,w*.38,b);
        grup(m,d,'Örgü yuvalar',104,0,0);
      }
      yuva(373,-8.84,4.17,2.77,0);
      yuva(417,8.82,5.28,3.16,1);
      yuva(468,-9.32,4.09,3.28,2);
      yuva(514,8.99,3.42,2.84,3);

      // Baharın simgesi, birleşen iki gövde. Kalp biçimli açıklığın altında
      // çiçekler tamamen yolun dışında. Dallara dolanan mor salkımlar.
      function erguvan(m,s,ilk){
        const h=ilk?1:.78;
        const dal=(x,y,z,d)=>[s*x,y,z,d];
        const A=dal(0,-3,0,2.69),B=dal(-.51,5,-.78,1.72),C=dal(-2.41,9,.26,1.27),D=dal(-6,11.62,.04,.96);
        const dallar=[[A,B,C,D,dal(-10.94,11.92,1,.52),dal(-13.29,10.5,1,.11)],
          [B,dal(1,8,.14,1.36),dal(2.21,13,-1.76,.88),dal(6.92,13.65,-3,.29)],
          [C,dal(-1.71,12,1.5,.87),dal(1.74,15,2,.41)],
          [C,dal(-1.94,10,-4.09,.78),dal(-5.85,12.92,-8.66,.48)],
          [B,dal(-1.3,8.22,3.06,.79),dal(-4.62,9.75,7.35,.26)]];
        for(const d of dallar){
          for(let j=1;j<d.length;j++){
            const u=d[j-1],q=d[j],r=u[3];
            sapla(u,q,r,q[3],agac,9);
            ova(q[0],q[1],q[2],q[3],q[3],q[3],agac,sap);
            for(let k=0;k<6;k++){
              const a=k*TAU/6,w=q[3],X=sin(a),Z=cos(a);
              sapla([u[0]+.93*r*X,u[1],u[2]+.93*r*Z],[q[0]+.89*w*X,q[1],q[2]+.89*w*Z],.155*r,.17*w,k%3?orum:sap,4);
            }
            if(j<d.length-2)continue;
            const x=q[0],y=q[1],z=q[2],w=2.86+say()*1.23;
            const b=ilk?0x993886:0x7648ae,t=ilk?0xf096cb:0xcf81ef;
            pompon(x,y+1.31,z,w,b,t);
            pompon(x+.92*s,y+2.78,z+.66,w*.81,b,j%2?t:0xffabc8);
            for(let i=0;i<6;i++){
              const a=i*2.46,l=w*(.79+.27*say()),X=x+l*cos(a),Z=z+l*sin(a);
              if(i%3===0)koru(X,y+1.88,Z,1.29,5);
              else{
                const v=.92+2.75*say();
                for(let j=0;j<4;j++)ova(X+.19*sin(j),y+1.46-v*j*.31,Z+.09*j,.5-j*.106,.294+v*.123,.48-j*.106,j>1?t:b,j===3?0xffe1de:t,5);
              }
            }
          }
        }
        for(let j=0;j<8;j++){
          const a=j*2.4;
          sapla([0,4,0],[3.47*cos(a),-.45,3.47*sin(a)],.57,.91,agac);
          koru(2.41*cos(a),.88,2.41*sin(a),1.93,6);
        }
        grup(m,s*12.52,'Erguvan tacı',152,0,0,h);
      }
      erguvan(551,-1,true);
      erguvan(556,1,false);
      // Yükselen bahçenin ikinci katı. Yarılmış taşların arasındaki altın yapraklar,
      // yamaçtan yukarı doğru büyür. Kemer görüşünü kesmeyecek uzaklıkta.
      function katman(m,d,boy,sira){
        for(let i=0;i<6;i++){
          const x=4.07*(i-2.5),y=4.92+6.32*say()+10*sin(PI*i/5),z=3.19*sin(i*1.58);
          const B=sira===0?0x5c6f93:sira===1?0x645782:0x375a72;
          kesit(x,0,z,[[-14,5.28,B],[y*.28,3.62,tas],[y*.66,3.96,B],[y-.65,3.41,mavi],
            [y-.17,3.52,deniz],[y,3.74,dip],[y+.48,3.57,yesil],[y+.55,.001,filiz]],7,say());
          if(i===2||i===3){
            const H=y+3.22+i;
            sapla([x,y,z],[x+2,H,z+.31],.975,.74,orum);
            pompon(x+1,H,z,4.89,dip,sira===0?yesil:sira===1?0xf788a2:0x46c59c);
            pompon(x+2,H+1.77,z+1.37,3.85,sira===1?0x9b3f82:dip,sira===1?0xffac8f:filiz);
          }
          for(const s of [-1,1]){
            pompon(x,y+1.16,z+s*1.71,2.99,dip,yesil);
            for(let j=0;j<2;j++)salkim(x+2*j-.87,y+.88,z+s*3.56,3.52+4*say(),filiz);
            if(i===1||i===4){
              for(let j=0;j<=7;j++){
                const u=j/7;
                for(let k=-3;k<=3;k++){
                  const a=dugum(x+k*.35*(1+u*.41),y+2-u*(y+18),(4.7+u*3)*s+z+.08*cos(k*2),k%2?0x48efd9:0x28b7e5);
                  if(k>-3&&j)idx.push(a-8,a-7,a,a-8,a,a-1);
                }
              }
            }
          }
        }
        // Uçurumun en iç kenarı, kıvrılan yolu ve dış bitkileri izler.
        const s=Math.sign(d);
        for(let i=0;i<p.length;i+=3){
          const x=Y.egri(m)+d+p[i]*boy,M=m-p[i+2]*boy;
          const mesafe=(x-Y.egri(M))*s;
          if(mesafe<22)p[i]+=s*(22-mesafe)*.84/boy;
        }
        grup(m,d,'Göğe uzanan bahçeler',223,11.12,0,boy);
      }
      katman(7,-27,1.57,0);
      katman(225,-34,1.24,0);
      katman(607,-32,1.17,1);
      katman(908,31,1.18,2);
      katman(1215,-33,.94,2);

      // Taç yapraklar bambu korusunda değil, saklambaç çiçeklerinin
      // yakınlarında ışığa dönüyor. Üç renk, üç küçük kardeş.
      function nil(m,d,w,j){
        const b=[kizil,gul,lav][j],t=[gunes,0xff9cad,0xeea4fd][j],s=Math.sign(d);
        const h=4.74+.76*cos(m);
        kesit(0,0,0,[[-2,.81,dip],[1,.46,dip],[h*.61,.26,yesil,.26,.53*s],[h*.83,.23,filiz],[h,.25,yesil,.25,-.64*s]],8);
        koru(0,.54,0,2.95);
        for(let i=0;i<7;i++){
          const a=2.4*i;
          palet(.18*s,1+.286*i,0,a,2.43-i*.094,.87,.37,1.26,dip,filiz);
        }
        for(let i=0;i<15;i++){
          const a=i*2.4,r=i<7?2.75:i<12?1.94:1.06;
          palet(-s*.64,h,0,a,r,r*.36,2.64-r*.77+.33*sin(i*3),i>6?.63:.4,i>6?b:0xae266c,t);
        }
        ova(-s*.64,h+.99,0,.91,.91,.91,gunes,sari,12);
        for(let i=0;i<7;i++){
          const a=i*TAU/7;
          const q=[-s*.64+.58*sin(a),h+1.89+say()*.46,.58*cos(a)];
          sapla([-s*.64,h,0],q,.06,.04,krem);
          ova(q[0],q[1],q[2],.14,.29,.14,bal,sari,6);
        }
        for(const f of [-1,1]){
          const z=-2.31*f;
          sapla([0,-.25,z],[-s*.36,2.12,z],.165,.081,dip);
          koru(0,.43,z,1.53,6);gonca(-s*.36,2.12,z,1.15,b);
        }
        grup(m,d,'Yüksek nilüfer',103,.19,0,w);
      }
      nil(572,-8.24,.97,2);nil(600,9.35,1.13,0);
      nil(621,-8.93,1.18,1);nil(649,9.27,1.13,2);nil(664,-7.94,.85,0);

      // Kütüklerden önce boş bırakılan teraslarda üç değirmen.
      // Mavi ve sarı seramik kanatların dönüşü binici yaklaşınca canlanıyor.
      const carklar=[];
      function degirmen(m,d,b){
        const n=pc?24:16,s=Math.sign(d),a=-s*.54,H=4.19;
        kesit(0,0,0,[[-2.71,2.3,tas],[.94,2.14,deniz],[1.32,2.36,gunes],[1.66,2.31,tas],
          [2.01,1.77,mavi],[5.69,1.74,deniz],[5.91,1.93,gunes],[6.22,2.04,tas],[6.44,2.52,deniz],[6.73,2.51,filiz],[6.8,.001,dip]],8);
        koru(0,6.69,0,2.86);
        for(const u of [-1,1]){
          sapla([u*.78,.09,.14],[u*1.09,H,1.73],.42,.18,tas,8);
          salkim(u*1.86,6.8,1,3.8,filiz);
          koru(u*1.32,.41,1.63,1.59,5);
        }
        sapla([0,H,1.27],[0,H,3.09],.44,.39,orum,9);
        const o=grup(m,d,'Kütüklerin değirmeni',128,0,a);
        for(let j=0;j<n;j++){
          const u=TAU*j/n,v=TAU*(j+1)/n;
          for(const [r,z,w,q] of [[3.07,0,.21,deniz],[2.95,.18,.082,gunes],[3.21,.16,.063,krem],[1.28,0,.13,gunes]])
            sapla([r*sin(u),r*cos(u),z],[r*sin(v),r*cos(v),z],w,w,q);
          if(j%2===1)continue;
          const X=sin(u),C=cos(u);
          sapla([X*.48,C*.48,0],[X*3.32,C*3.32,0],.19,.12,sap,5);
          const k=dugum(X*2.03,C*2.03,.37,gunes);
          for(const [r,h] of [[1.04,0],[1.81,-.39],[2.77,-.63],[3.53,-.22],[3.74,.33],[2.67,.52],[1.69,.36]]){
            dugum(X*r+C*h,C*r-X*h,.13,r>3?gunes:h<0?b:su);
          }
          for(let j=0;j<7;j++)idx.push(k,k+j+1,k+1+((j+1)%7));
          ova(X*2.99,C*2.99,.27,.192,.192,.13,gunes,krem,6);
        }
        for(const [r,z,q] of [[1.29,0,deniz],[1.14,.22,gunes],[.906,.47,tas],[.742,.67,b],[.39,.86,krem]])
          ova(0,0,z,r,r,.33,q,q,12);
        const don=parca(o,'Dönen güneş');
        don.material=uzak;don.position.set(0,H,2.85);
        don.castShadow=don.receiveShadow=false;carklar.push({don,m,s});
      }
      degirmen(756,10.78,0x1d7a96);
      degirmen(843,-10.61,0x975db5);
      degirmen(900,10.93,0xe7642f);

      // Şelaleli terasın çatısından sarkan dev salkım. Vadi boşluğuna
      // doğru kıvrılırken yolda yalnızca taç silüeti kalır.
      function uzun(m,d,ag,ton){
        const s=Math.sign(d);
        const H=ag,dal=-s*6.8;
        kesit(0,0,0,[[-3,3,orum],[4,1.84,agac],[H*.56,1.39,orum,1.44,s*2.43],
          [H*.77,1.19,agac,1.19,-s*.46],[H,.73,sap,.64,dal]],10);
        for(let j=-2;j<=2;j++){
          const x=dal+3.91*j,y=H+.61-1.21*abs(j),z=j*2.79;
          sapla([dal,H,0],[x,y,z],.88,.48,agac);
          pompon(x,y,z,4.12,dip,ton);
          pompon(x,y+2.26,z+.66,3.61,ton,j%2?yesil:filiz);
          for(let i=0;i<6;i++)salkim(x+2.81*sin(i),y,z+3.31*cos(i),3.17+say()*4.86,gul);
          if(j===-2||j===2)gonca(x,y+3.66,z,2.91,gul);
        }
        grup(m,d,'Vadi çatısı',186);
      }
      uzun(631,-14.63,22.49,0x269765);
      uzun(233,-16.92,18.16,0x228c87);
      // Yarışın çiçekli meşaleleri. Rüzgâr ve koşucuların geçişiyle
      // hafifçe eğilen iki sıralı gagalar.
      const mesaleler=[];
      for(const [m,d,w] of [[992,-8.72,1.17],[1014,8.48,.92],[1021,-8.54,1.06],
        [1047,8.71,1.24],[1074,-8.52,.98],[1096,8.78,1.21],[1112,-8.82,1.18],[1128,8.46,.91]]){
        const s=Math.sign(d);
        for(let j=-1;j<=1;j++){
          const x=-s*.26*j,z=1.26*j,h=j===0?4.51:2.71-.58*j;
          const q=j===0?0xe73834:j<0?0xe43d6d:0xf7781a;
          sapla([x,-.57,z],[x-.56*s,h,z+.29*j],.145,.081,dip,7);
          for(let k=0;k<6;k++){
            const u=k*.88+j*.77,y=.13+.271*k;
            palet(x-.12*s,y,z,u,1.85,.47,1.31,.85,dip,k%2?filiz:yesil);
          }
          for(let k=0;k<7;k++){
            const a=(k%2?.54:3.68)+j*.46,l=1.12-.094*k,
              y=h-.36*abs(j)-1.79+.284*k,X=x-.56*s*y/h,Z=z+j*.29*y/h;
            palet(X,y,Z,a,l,l*.42,l*.83,-.13,q,k>3?sari:bal);
            palet(X,y+.11,Z,a,l*.82,l*.22,l*.77,-.1,gunes,sari);
          }
          ova(x-.56*s,h,z+.29*j,.154,.361,.172,q,gunes,6);
        }
        const o=grup(m,d,'Helikonya meşalesi',93,.12,0,w);
        mesaleler.push({m,s,o});
      }

      // Son virajda rüzgârın ve yağmurun altından çıkardığı taş üçboynuz.
      // Göz hizası yukarıdaki güneşle aynı eksende, terası vadinin dışında.
      function yamac(){
        const lac=0x25365b,acik=0x7cb7af;
        for(let i=0;i<6;i++){
          const r=18-i*1.68,h=4+i*3.91;
          kesit(0,h,0,[[-5,r,lac],[-.42,r,tas],[-.32,r+.42,deniz],[0,r+.42,i%2?gunes:yesil],[.23,r+.12,mavi],[.23,0,mavi]],8);
        }
        for(let i=0;i<3;i++){
            const x=14+4*i,h=25-4*i;
            kesit(x,0,0,[[-7,6,tas],[h-1,4.66,lac],[h,4.93,mavi],[h+.3,5,gunes],[h+.53,.01,yesil]],8);
            pompon(x,h+.61,0,4,dip,yesil);
            for(let j=0;j<3;j++)salkim(x-2+2*j,h+.72,4.87,3.27+say()*5,gunes);
        }
        ova(0,28,-2,11.6,9.34,4.31,lac,deniz,20);
        for(let i=-6;i<=6;i++){
          const a=i*.26,x=11.59*sin(a),h=28+8.87*cos(a);
          ova(x,h,-2.08,1.73,2.3,1.83,deniz,tas,10);
          ova(x,h,-.66,1.23,1.63,.81,sap,gunes,10);
        }
        ova(0,27,1.91,8.66,7.29,5.39,tas,acik,20);
        ova(0,24,6.15,6.47,3.17,3.53,deniz,mavi,16);
        for(const s of [-1,1]){
          // Gülünce kapanan gözler ve iki yana süzülen çiçekler.
          for(let i=-4;i<=4;i++){
            const u=i/4;
            ova(s*(3.83+1.72*u),29.24-.95*u*u,6.86-.66*u,.497,.513,.345,lac,lac,6);
          }
          ova(s*5.39,27.3,6.64,1.25,.64,.38,kizil,bal,8);
          pompon(s*9.97,23.62,3.51,3.54,dip,yesil);
          gonca(s*9.12,24.51,4.84,2.3,gul);
          salkim(s*8.87,23.83,6.65,5.68,filiz);
          ova(s*2.17,24.72,9.39,.61,.44,.34,lac,lac);
          sapla([s*4.79,32.14,4.7],[s*6.74,38.03,9.4],1.42,.08,krem,9);
          ova(s*4.69,32.23,4.91,1.68,.84,1.41,bal,gunes,10);
          for(let i=0;i<8;i++){
            const x=s*.528*i,y=22.91+.079*x*x,z=9.83-.038*x*x;
            ova(x,y,z,.52,.463,.42,lac,lac,6);
          }
        }
        sapla([0,25.92,8.16],[0,29.57,11.34],1.08,.03,gunes,9);
        grup(1006,-35,'Yamaçtaki üçboynuz',174,0,PI-.22,1.08);
      }
      yamac();
      return function(m,t){
        for(const a of mesaleler)if(a.o.visible)a.o.rotation.z=.031*sin(1.45*t+a.m)-a.s*.091*S(-8,-1,m-a.m)*(1-S(-1,5,m-a.m));
        for(const a of carklar)if(a.don.parent.visible)a.don.rotation.z=a.s*(t*.34+S(-28,7,m-a.m)*2.4);
        for(const a of yerler){
          const d=abs(a.m-m);
          a.o.visible=d<a.r;
          if(a.o.visible)a.o.scale.y=a.boy*Math.max(.001,1-S(a.r*.83,a.r,d));
        }
      };
    }
    const ufuk=asmaBahceleri();
    const top=new T.SphereGeometry(1,8,5),boru=new T.CylinderGeometry(1,1,1,12);
    function bicim(geo,h,x,y,z,w,l,d,rx=0,ry=0,rz=0){
      b.position.set(x,y,z);b.scale.set(w,l,d);b.rotation.set(rx,ry,rz);b.updateMatrix();
      const bas=p.length/3,pts=geo.attributes.position;
      for(let j=0;j<pts.count;j++){
        v.fromBufferAttribute(pts,j).applyMatrix4(b.matrix);nokta(v.x,v.y,v.z,h);
      }
      if(!geo.index){for(let j=0;j<pts.count;j++)idx.push(j+bas);return}
      const ix=geo.index.array;
      for(let j=0;j<ix.length;j++)idx.push(ix[j]+bas);
    }
    // Üç farklı bitki, iki yana esneyen birer çift sap. Uç ve damarlar aynı ağda.
    const yapraklar=[],hedef=[],bakis=new T.Vector3(),isim=['kizil','fistik','boncuk'];
    function yaprak(s,x,y,z,aci,w,h,ton,egim,tip){
      const N=20,M=6;
      for(let a=0;a<=N;a++){
        const t=a/N,l=h*t,damar=.62*egim*sin(t*PI)-.34*egim*t*t;
        const en=w*Math.pow(Math.max(0,sin(PI*t)),tip===1?.48:.77)*(1+(t-.5)*.48);
        for(let k=-M/2;k<=M/2;k++){
          const u=k*2/M,q=abs(u),cep=tip===2&&a>3&&a<17&&a%4===2?.47:tip===0&&a===14?.72:1;
          const d=en*u*(1-(1-cep)*q*q);
          const cizgi=a>1&&a<18&&(a-Math.floor(q*3)+12)%5===0;
          const no=p.length/3;
          nokta(s*(x+l*sin(aci)+d*cos(aci)),y+l*cos(aci)-d*sin(aci),
            z+s*.014+damar+en*(.28-.37*q+.08*cos(t*12)*q),
            a===N?ton[2]:q===1?ton[0]:k===0?ton[3]:cizgi||a>15?ton[2]:ton[1]);
          if(a&&k>-M/2)idx.push(no-M-2,no-M-1,no,no-M-2,no,no-1);
        }
      }
    }
    const palet=[[0x165c49,0x43ad39,0x83d33c,0xd3ee57],[0x125747,0x1ba36c,0x4cd454,0xd8f06c],[0x124555,0x1b9784,0x30c77d,0x94e876]];
    const cicekTon=[[0xa82638,0xff5827,0xffb022,0xffec63],[0xa42366,0xeb397b,0xff8ca1,0xffdbad],[0x522697,0x9249ea,0xd589ff,0xffebff]];
    const zemin=F.grup(g);
    for(let i=0;i<3;i++){
      const m=[590,592.72,590.42][i],d=[-3.08,.04,3.12][i],kok=F.ekle(g,m,d),kap=[];
      // Bitki kameraya dönük, minik hemen arkasında.
      kok.rotation.y=.285*(1-i)+Y.yon(m)-PI;
      if(kok.rotation.y< -PI)kok.rotation.y+=TAU;
      const ton=palet[i],cicek=cicekTon[i];
      for(const s of [-1,1]){
        // Arkada geniş gölge yaprakları, önde damarlı genç sürgünler.
        for(let j=0;j<5;j++)yaprak(s,.085,-.11,-.045+j*.092,-.2+j*.285,
          j===4?.29:.414,2.22-.18*j+.06*sin(i+j),ton,.2+j*.047,i);
        if(i===0){
          for(let j=0;j<3;j++)yaprak(s,.17,.08,.39+j*.087,.18+j*.47,.3,1.61-.23*j,ton,.48,i);
          // Helikonya: renkli gagalar, eğik bir sap.
          bicim(boru,0x38843e,s*.72,.53,.68,.038,1.14,.038,0,0,-s*.3);
          for(let j=0;j<5;j++)yaprak(s,.59+.062*j,.26+.183*j,.665+j*.019,j%2?-.53:.98,.155,.55-j*.03,cicek,.13,0);
        }else if(i===1){
          for(let j=0;j<4;j++)yaprak(s,.11,.05,.32+j*.034,.05+j*.363,.37,1.82-j*.304,ton,.43,i);
          for(let j=0;j<5;j++)yaprak(s,.09,-.01,.58+.038*j,.025+j*.34,.281,1.36-.126*j,cicek,.51,i);
          for(let j=0;j<3;j++)yaprak(s,.01,.02,.86+j*.06,.15+.53*j,.217,.78-j*.1,cicek,.28,i);
        }else{
          for(let j=0;j<3;j++)yaprak(s,.1,0,.37+j*.105,.42+j*.47,.305,1.75-.36*j,ton,.37,2);
          // Kıvrık taze eğrelti sürgünü.
          for(let j=0;j<23;j++){
            const a=j*.275,r=.265-.009*j;
            bicim(top,j>17?0xc4e65c:0x73c938,s*(.88+r*cos(a)),1.12+r*sin(a),.695,.056,.076,.049,0,0,s*a);
          }
          bicim(boru,0x73c938,s*.876,.559,.695,.047,1.25,.047,0,0,-.448*s);
          for(let j=0;j<2;j++){
            const x=.43+.5*j,y=.53-.23*j,w=.181-.046*j;
            for(let a=0;a<6;a++){
              const u=a*PI/3;
              bicim(top,j?0x64d8ff:0xba6fff,s*(x+w*sin(u)),y+w*cos(u),.824,w*.55,w,.086,0,0,-s*u);
            }
            bicim(top,0xffcf32,s*x,y,.91,w*.76,w*.76,.086);
          }
        }
        // Genç filizler.
        for(let j=0;j<6;j++){
          const a=j*.43;
          bicim(top,j%2?0xade339:0x48ac36,s*(.13+.18*j),.095,.96-.127*j,.136,.26,.124,.41,0,-s*a);
        }
        kap.push({s,o:parca(kok,'Saklambaç • '+['Helikonya','Nilüfer','Eğrelti'][i])});
      }
      const h=kok.position.clone();h.y+=1.04;hedef.push(h);
      // İz yolu ve çakıllar, bitki açıldığında da olduğu yerde kalır.
      for(let j=0;j<4;j++){
        const x=kok.position.x-(i-1)*(.35+.28*j)+.13*(j%2),z=-m+1.06+j*.49;
        for(let k=-1;k<=2;k++){
          const a=k===2?0:k*.81-.34*(i-1),X=x+(k===2?0:.121*sin(a)),Z=z-(k===2?0:.13*cos(a));
          bicim(top,0xb97546,X,Y.yukseklik(X,Z)+.016,Z,k===2?.083:.04,.019,k===2?.077:.074,0,-a);
        }
      }
      for(let j=0;j<30;j++){
        const a=j*2.4,r=.99+.5*rnd(),x=kok.position.x+r*cos(a),z=-m+r*.72*sin(a);
        bicim(top,[0x729837,0xffc448,0x568f3b,0x96cb38][j%4],x,Y.yukseklik(x,z)+.023,z,.123,.043,.072,0,a);
      }
      parca(zemin,'Minik izler').castShadow=false;
      yapraklar.push({kok,kap,d,m,oyun:i,son:-9,ip:-9});
    }
    const firlat=[];
    // Yastık yüzeyi de yolun eğimini izler. Kırmızı başlığın açık renkli benekleri, yay gibi sarı halkalar.
    for(const m of [197,233,282,318]){
      const merkez=Y.konum(m,0),renk=m===233||m===318?0xf63d72:0xff6436;
      for(const [a,[r,h,boya]] of [[0,.195,0xff9c30],[.46,.188,renk],[.74,.18,renk],[.88,.168,0xffc332],[.93,.158,0xffeb80],[1,.1,renk],[1.01,.061,0xffaf48],[.995,.031,0xffed9e],[.98,-.21,0x973f3a]].entries()){
        for(let j=0;j<48;j++){
          const u=j*TAU/48,z=-r*cos(u)*1.64,d=r*sin(u)*4.32;
          Y.dunya(m-z,d,v);v.sub(merkez);
          const k=p.length/3,l=j===47?k-47:k+1;
          nokta(v.x,v.y+h,z,boya);
          if(a)idx.push(k-48,l-48,l,k-48,l,k);
        }
      }
      for(let j=-4;j<=4;j++){
        if(abs(j)<2)continue;
        const d=.73*j,z=.38*sin(4.2*j);
        Y.dunya(m-z,d,v);v.sub(merkez);
        bicim(top,0xffefd1,v.x,v.y+.178,z,.24,.036,.16);
      }
      for(const s of [-1,1]){
        const d=s*.45,z=.004;
        Y.dunya(m-z,d,v);v.sub(merkez);
        bicim(top,0xfff294,v.x,v.y+.196,z,.68,.037,.185,0,-s*.59);
      }
      const o=parca(g,'Yaylı mantar');o.position.copy(merkez);const konum=o.geometry.attributes.position;konum.setUsage(T.DynamicDrawUsage);
      o.geometry.boundingSphere=new T.Sphere(new T.Vector3(),6.8);
      const ilk=konum.array.slice();
      for(let j=0;j<ilk.length;j+=3)ilk[j+1]+=merkez.y-Y.yukseklik(merkez.x+ilk[j],ilk[j+2]-m);
      firlat.push({o,m,ilk,yan:0,basinc:0,zip:0});
    }
    // Dört parçalı kütük. Kesik yüzlerinde büyüme çizgileri, üstte yosun ve küçük filizler.
    const odun=[],tomruk=F.grup(g),kabuk=0x82422b;
    for(let j=0;j<4;j++){
      const merkez=3.28*(j-1.5);
      bicim(boru,kabuk,0,0,0,.89,3.29,.89,0,0,PI*.5);
      for(let i=0;i<15;i++){
        const a=i*TAU/15;
        bicim(top,[0xae5830,0x8c4429,0x693b29,0xcb783b][i%4],.17*sin(3*i),.86*cos(a),.86*sin(a),1.24+.22*sin(i*3+j),.11,.13,.2,0,0);
      }
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const w=.784-i*.144;
        bicim(boru,i%2?0xca7d39:0xffc674,s*(1.65+i*.013),0,0,w,.015,w,0,0,PI/2);
      }
      for(let k=0;k<9;k++){
        const x=-1.37+k*.329,y=.86+sin(3.45*k+j*6.52)*.13;
        bicim(top,(k+j)%3?0x61bf39:0x9ada3d,x,y,.24*cos(k*3),.42,.22,.43);
        if((k+j)%4===0)for(let i=-1;i<2;i++)bicim(top,i===1?0xb6eb53:0x32a354,x+i*.13,y+.27,.16,.095,.31,.055,-.16,0,-i*.68);
      }
      const o=parca(tomruk,'Yosunlu kütük');
      const cicek=[];
      for(let n=0;n<2;n++){
        const renk=n?0xc468ff:0xffb627;
        for(let i=0;i<5;i++){
          const a=i*TAU/5;
          bicim(top,renk,.12*cos(a),.12*sin(a),0,.101,.11,.07);
        }
        bicim(top,0xffef7a,0,0,.06,.084,.09,.05);
        const f=parca(o,'Kütük çiçeği');f.position.set(.81*sin(j*3.79+n),1.225,.4);f.castShadow=false;
        cicek.push(f);
      }
      odun.push({o,merkez,s:Math.sign(merkez),cicek});
    }
    // Topuz yayının üç kesişimi (kütük merkezine göre). Ön yüzde yaylı birer madalyon.
    const vurusYer=new T.Vector3(),izler=[],cember=new T.TorusGeometry(.62,.04,6,32);
    const yildiz=new T.Shape();
    for(let j=0;j<10;j++){
      const a=j*PI/5,r=j%2?.48:1;
      yildiz[j?'lineTo':'moveTo'](r*sin(a),r*cos(a));
    }
    yildiz.closePath();
    const kabartma=new T.ExtrudeGeometry(yildiz,{depth:.07,bevelThickness:.041,bevelSize:.054,bevelSegments:2,steps:1});
    for(let i=0;i<3;i++){
      const vurgu=[0x21ccbc,0xff922b,0xc269ff][i],zemin=[0x1a666d,0xb1461c,0x633479][i];
      for(const [r,z,renk] of [[.693,-.04,0x492137],[.64,.039,0xffbf35],[.553,.084,zemin],[.46,.119,0x311f41]]){
        bicim(boru,renk,0,0,z,r,.122,r,PI/2);
      }
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        bicim(top,j%2?0xfff59f:vurgu,.589*sin(a),.589*cos(a),.106,.052,.052,.051);
      }
      bicim(kabartma,0xff8726,0,-.019,.189,.451,.451,.75);
      bicim(kabartma,0xfff586,0,.014,.261,.378,.378,.64);
      const o=parca(tomruk,'Topuzun vuracağı yıldız');o.castShadow=false;
      // İki ok kabartmaya doğru ardışık kapanır.
      for(const x of [.977,1.358])for(const q of [-1,1]){
        bicim(F.kutu,0x442339,x,q*.146,0,.174,.52,.093,0,0,-q*.711);
        bicim(F.kutu,x>1?0xffef93:vurgu,x+.018,q*.146,.066,.113,.429,.073,0,0,-q*.711);
      }
      const ok=parca(tomruk,'Kütük okları');ok.castShadow=false;
      bicim(cember,0xffe862,0,0,0,1,1,1);
      const dalga=parca(tomruk,'Topuz halkası');dalga.castShadow=false;
      izler.push({o,ok,dalga,x:[.96,1.26,1.34][i],y:[.398,.278,.093][i]});
    }
    const yonga=new T.InstancedMesh(F.kutu,new T.MeshLambertMaterial(),62);
    g.add(yonga);yonga.frustumCulled=false;
    const ucan=[];
    for(let i=0;i<62;i++){
      ucan.push({x:rnd()*2-1,z:rnd()*2-1,h:1.4+rnd()*3.7,d:rnd(),w:rnd()*.162+.046});
      yonga.setColorAt(i,c.setHex([0xffdb68,0x8aca39,0xdd8836,0xbd5c35,0x53c563][i%5]));
    }
    const engel=[807,870,929],gecildi=new Set();
    let zaman=-1,onceki=-1,acildi=-1;
    let ipucu=0,el=null;
    // Tek parmak çalıların üstünde gezince yapraklar da onunla eğilir.
    function birak(){el=null}
    function elTakip(e){
      const r=DV.yaris45;
      if(!r||r.dur!=='sakla'||DV.durum.durdu)return;
      if(e.type==='pointerdown'&&!el)el={id:e.pointerId,x:e.clientX,y:e.clientY};
      if(!el||e.pointerId!==el.id)return;
      for(let i=0;i<3;i++){
        const u=F.kare(hedef[i]),a=yapraklar[i],w=Math.max(64,innerHeight*.17);
        if(Math.hypot(u.x-e.clientX,u.y-e.clientY)>w)continue;
        a.it=DV.kis((e.clientX-el.x)/w,-1,1);
        a.buk=DV.kis((e.clientY-el.y)/w,-1,1);
        if(r.bul[i]&&r.t-r.bul[i]>.8&&r.t-a.ip>.85){
          a.ip=r.t;F.puf(hedef[i],9,palet[i][2],.7);
          DV.ses?.cal('gidikSes',{yol:'ic',kaz:.55,ara:.4});
        }
      }
    }
    ctx.tuval.addEventListener('pointerdown',elTakip);
    ctx.tuval.addEventListener('pointermove',elTakip);
    for(const ad of ['pointerup','pointercancel','lostpointercapture'])ctx.tuval.addEventListener(ad,e=>{if(e.pointerId===el?.id)birak()});
    DV.on('durakla',birak);
    function sifirla(){
      const tur=DV.ayar.sessiz?0:Math.floor(Math.random()*3);
      for(let i=0;i<3;i++){
        const a=yapraklar[i];a.oyun=(i+tur)%3;a.bak=a.it=a.buk=0;a.son=a.ip=-9;
      }
      birak();ipucu=0;zemin.visible=false;gecildi.clear();zaman=onceki=acildi=-1;tomruk.visible=yonga.visible=false;}
    sifirla();
    function adim(dt,r){
      const m=r.m,t=r.t;ufuk(m,t);
      for(const a of firlat){
        const d=m-a.m,uz=abs(d);a.o.visible=uz<68;
        if(a.o.visible){
          // Ayağın altına doğru bombeleşir. Elipsin arka kenarı yerinde kalır.
          const w=1-S(45,68,uz),zip=d>0?.62*sin(3.63*d)*Math.exp(-1.03*d):-S(-1.3,0,d)*.5;
          a.o.scale.setScalar(w);
          const yakin=S(-9,-1.5,d)*(1-S(.22,3.78,d));
          const yan=r.d*yakin;
          const basinc=S(-2.47,-1.53,d)*(1-S(-.99,-.69,d));
          if(abs(yan-a.yan)>.006||yan===0&&a.yan!==0||basinc!==a.basinc||abs(zip-a.zip)>.004){
            const geo=a.o.geometry.attributes.position,veri=a.ilk;
            for(let j=0;j<geo.count;j++){
              const z=veri[3*j+2],dx=yan*(.137+.255*S(-1.24,1.15,z));
              const eskiX=veri[3*j]+a.o.position.x,x=eskiX+dx,Z=z-a.m;
              const buk=sin(z*1.38)*.018*yan*veri[3*j]/4.2;
              const bas=basinc*S(-.74,.62,z);
              const h=veri[3*j+1]*(1+zip);
              const yuk=Y.yukseklik(x,Z)-a.o.position.y+(h+buk)*(1-.78*bas);
              geo.setXYZ(j,x-a.o.position.x,yuk,z);
            }
            geo.needsUpdate=true;a.yan=yan;a.basinc=basinc;a.zip=zip;
          }
        }
      }
      const etkin=r.dur==='sakla';
      if(etkin){zaman=t;const o=DV.durum.oyuncu;bakis.set(o.x,o.y+1.18,o.z)}
      if(m>586.8&&zaman<0&&!etkin)acildi=1;
      const git=acildi>0?1:zaman<0?0:S(.15,1.03,t-zaman);
      zemin.visible=m>539&&m<623&&git<1;
      zemin.position.y=-.26*(1-S(539,560,m)+git);
      if(etkin&&r.bek<.1)ipucu=t;
      if(etkin&&!r.sonra&&t-ipucu>4.15){
        const n=r.bul.findIndex(v=>!v);
        if(n>=0)F.isaret(hedef[n],t);
      }
      for(let i=0;i<3;i++){
        const a=yapraklar[i],bas=r.bul&&r.bul[i],yas=bas?t-bas:0,ac=bas?S(0,.53,yas):0;
        a.kok.visible=m>519&&m<636&&git<1;
        const dtp=t-a.ip,sevinc=dtp>0&&dtp<.63?sin(dtp*PI/.63):0;
        // Ara sıra tek bir meraklı baş yükselir. İpucu son dokunuştan sayılır.
        const dongu=(r.bek+1.48*a.oyun)%4.44;
        if(!bas)a.bak=etkin?S(0,.49,dongu)*(1-S(.82,1.48,dongu)):0;
        const bak=a.bak*(1-S(0,.41,yas));
        if(bas&&bas!==a.son){a.son=ipucu=bas;F.isaret(null)}
        if(can&&zaman>=0&&m<600&&acildi<0&&t-zaman<3.2){
          r.saklaPoz=true;
          const aktor=can[isim[a.oyun]],u=aktor.grup;
          u.visible=true;
          const kac=S(.08,1.15,t-zaman),adim=sin(kac*PI),hop=sin(PI*S(.065,.79,yas));
          const uzak=1.64-.32*ac,n=a.kok.rotation.y;
          // Bulunan üçü Feza'nın iki yanından geçip arkaya, kadraj dışına koşar; göz önünde kaybolmaz.
          const gk=t-zaman-.62-.12*i,gz=gk>0?gk*gk/(gk+.35)*6.4:0,gd=S(0,.5,gk);
          const z=-a.m-uzak*cos(n)-(i===1?1.22:.38)*kac+gz;
          const x=(i===0?-1:1)*.5*gd+DV.kar(a.kok.position.x-uzak*sin(n),Y.egri(-z)+(i===0?-4.26:i===1?3.07:4.82),kac);
          const esne=.82+.18*Math.max(ac,bak)-.083*sin(PI*ac);
          const son=etkin&&r.sonra?sin(PI*S(.41+.09*i,1.07+.09*i,1.28-r.sonra)):0;
          const zip=Math.max(.72*hop,.53*sevinc,.89*bak,.47*son);
          u.position.set(x,Y.yukseklik(x,z)+zip+.47*adim,z);
          u.rotation.set(0,PI+n*(1-gd)+(i===0?-1:1)*kac*1.86*(1-gd)+.12*sin(t*2+i),.094*sin(PI*ac)*(i-1));
          u.scale.set(.93,.94*esne,.93);
          const poz=bas?zip>.19?'zipla':a.oyun===0?'selam':a.oyun===1?'mutlu':'gulumse':bak>.19?'sasir':'otur';
          aktor.adim(t,Math.max(adim*3.8,6*gd),etkin?poz:'normal',etkin?bakis:false);
        }
        if(!a.kok.visible)continue;
        if(!el){a.it*=Math.exp(-9*dt);a.buk*=Math.exp(-9*dt)}
        const boy=(1-git)*S(519,545,m);
        a.kok.scale.setScalar(boy);
        for(const {o,s} of a.kap){
          const tit=sin(t*14)*(.052*bak+.116*sevinc);
          o.rotation.z=-s*(.022*sin(t*2.8+i*1.3)+.74*ac+.19*sin(PI*ac)+tit)-a.it*.36;
          o.position.x=s*(ac*.71+git*.46+.08*bak);
          o.position.y=.038+.016*sin(t*3+i)+.14*sin(ac*PI)+.12*ac;
          o.scale.y=1+.016*sin(t*2.1+i)-ac*.56-.12*bak-.17*a.buk;
          o.scale.x=.91-.42*ac;
        }
      }
      let no=0;while(no<engel.length-1&&m>engel[no]+22)no++;
      const stop=engel[no],fark=stop-m;
      if(r.vurus>0&&abs(fark)<13&&!gecildi.has(stop)){
        gecildi.add(stop);onceki=no;
      }
      const vuruldu=gecildi.has(stop),u=vuruldu?(no===onceki&&r.vurus>0?S(no===0?.368:.329,1,1-r.vurus):1):0;
      tomruk.visible=fark<39&&fark> -2&&u<1;
      yonga.visible=tomruk.visible&&u>0;
      if(!tomruk.visible)return;
      Y.dunya(stop+3.38,0,tomruk.position);
      const buy=1-S(27,39,fark),h=S(0,.77,u),k=1-S(.55,1,u);
      const darbe=sin(PI*S(0,.32,u)),it=S(0,.118,u)*.81;
      const isaret=izler[no],don=1-S(.01,.26,u);
      for(const j of izler){
        j.o.visible=j.ok.visible=j===isaret&&don>.001;
        j.dalga.visible=j===isaret&&u>.003&&u<.45;
      }
      const nabiz=.5+.5*sin(t*5.46);
      isaret.o.position.set(isaret.x,isaret.y,.911+.056*nabiz-it+u*.2);
      isaret.o.rotation.x=-.21;
      isaret.o.scale.setScalar((.95+.07*nabiz+.19*darbe)*don);
      isaret.ok.position.set(isaret.x,isaret.y,1.022-it);
      isaret.ok.rotation.x=-.18;
      isaret.ok.scale.set((1.17-.16*nabiz)*don,don,don);
      isaret.dalga.position.set(isaret.x,isaret.y,1.14-it);
      isaret.dalga.scale.setScalar(.58+u*4.27);
      isaret.dalga.scale.y*=1-.61*S(.18,.451,u);
      vurusYer.copy(tomruk.position);
      vurusYer.x+=isaret.x;vurusYer.y+=.76+isaret.y;vurusYer.z+=1.19;
      tomruk.position.y+=.76*buy;tomruk.scale.setScalar(buy);
      for(let i=0;i<4;i++){
        const {o,merkez,s,cicek}=odun[i];
        cicek[0].visible=no===1;cicek[1].visible=no===2;
        o.position.set(merkez+s*(9-abs(merkez)*.64)*h,4*(i%2?3.1:2.16)*u*(1-u),-h*(1+i%2)-it);
        o.rotation.set(u*(i%2?4:-4)+no*.071,s*u*1.9,s*u*3.38);
        o.scale.setScalar(k);
      }
      if(yonga.visible){
        for(let i=0;i<ucan.length;i++){
          const q=ucan[i],w=q.w*(1-S(.47,1,u));
          b.position.copy(tomruk.position);
          b.position.x+=q.x*(3.6+u*5);b.position.y+=4*u*(1-u)*q.h;b.position.z+=q.z*(u*3);
          b.rotation.set(i*5+u*8,u*14+i,u*8+q.d);
          b.scale.set(w,w*1.89,w*.63);b.updateMatrix();yonga.setMatrixAt(i,b.matrix);
        }
        yonga.instanceMatrix.needsUpdate=true;
      }
    }
    return {adim,sifirla,hedefler:()=>hedef,vurHedef:()=>vurusYer};
  }
  DV.orman45={kur};
})();
