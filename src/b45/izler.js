/* İlik yolu. Her renk kendi izBas sesini çalar. Sıra ve tempo oyuncuda.
   Kemerlerin ayakları koşu alanı dışında. Kemiklerin üstü patikayla aynı eğimde. */
(function(){
  'use strict';
  const T=THREE,Y=DV.yol,{sin,cos,abs,PI,exp}=Math,S=DV.yum;
  function resim(tur){
    const tuval=document.createElement('canvas');tuval.width=tuval.height=256;
    const c=tuval.getContext('2d');c.translate(128,128);
    if(tur==='iz'){
      // Üç geniş parmak, içeri kıvrılan topuk. Beyaz kontur zeminden, mürekkep kontur renkten ayırır.
      function taban(){
        c.beginPath();
        c.moveTo(-56,58);
        c.bezierCurveTo(-68,19,-24,-3,-4,-2);
        c.bezierCurveTo(18,-4,58,17,56,51);
        c.bezierCurveTo(54,78,24,92,1,88);
        c.bezierCurveTo(-29,93,-51,80,-56,58);
        c.closePath();
        for(const s of [-1,0,1]){
          c.moveTo(53*s+21*cos(s*.53),-65+25*abs(s)+21*sin(s*.53));
          c.ellipse(53*s,-65+25*abs(s),21,34,s*.53,0,2*PI);
        }
      }
      c.lineJoin='round';c.lineCap='round';
      for(const [kalin,renk] of [[19,'#fff7d9'],[11,'#241f4a']]){
        taban();c.strokeStyle=renk;c.lineWidth=kalin;c.stroke();
      }
      const dolgu=c.createLinearGradient(0,-85,0,96);
      dolgu.addColorStop(0,'#ffffff');dolgu.addColorStop(.71,'#fffefd');dolgu.addColorStop(1,'#9c86af');
      c.fillStyle=dolgu;taban();c.fill();
    }else if(tur==='halka'){
      c.strokeStyle='#fffb9c';c.lineWidth=10;c.beginPath();c.arc(0,0,102,0,PI*2);c.stroke();
      c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,116,0,PI*2);c.stroke();
    }else{
      c.rotate(.18);
      c.lineJoin='round';c.lineCap='round';
      for(const [kalin,renk] of [[15,'#301f45'],[8,'#fffbe4']]){
        c.fillStyle=c.strokeStyle=renk;c.lineWidth=kalin;
        c.beginPath();c.moveTo(-14,50);c.lineTo(-14,-91);
        c.quadraticCurveTo(2,-85,37,-70);c.quadraticCurveTo(73,-52,44,-12);
        c.quadraticCurveTo(39,-40,2,-42);c.lineTo(2,52);c.closePath();c.stroke();c.fill();
        c.beginPath();c.ellipse(-35,58,38,27,-.41,0,2*PI);c.fill();c.stroke();
      }
    }
    const tx=new T.CanvasTexture(tuval);tx.anisotropy=8;return tx;
  }
  function kur(ctx,fx){
    if(DV.bolum!==5)return {adim(){}};
    const kok=fx.grup(fx.g),c=new T.Color(),v=new T.Vector3(),n=8;
    const yerler=[554,562,571,580.85,589,597,605,613,621,629,638,646,655.85,664.54,673.54],
      ton=[0x14ceff,0xff4985,0xffac17,0x73df38],alt=0x70404a,deri=0xb15727,kehribar=0xff9521,
      bal=0xffd244,krem=0xffe3aa,kem=0xfff5d6,lac=0x213352,yesim=0x157476,cam=0x49efda;
    const izler=yerler.map((m,i)=>({m,i,d:1.18*sin(.62+1.31*i),t:-100,renk:ton[i%4]}));
    const yuzey=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    DV.goruntu.hazirla(yuzey,{cizgi:.8,lekesiz:true,tarama:false});DV.diyar45.boyali(yuzey,.62,.34);
    let pp=[],rr=[],ii=[];
    function kapat(ad,g,mal=yuzey){
      const a=new T.BufferGeometry();
      a.setAttribute('position',new T.Float32BufferAttribute(pp,3));
      a.setAttribute('color',new T.Float32BufferAttribute(rr,3));
      a.setIndex(ii);a.computeVertexNormals();
      const o=new T.Mesh(a,mal);g.add(o);o.name=ad;o.receiveShadow=true;pp=[];rr=[];ii=[];
      return o;
    }
    function pt(x,y,z,renk,f=1){
      c.setHex(renk).multiplyScalar(f);pp.push(x,y,z);rr.push(c.r,c.g,c.b);
    }
    function dik(j,N){
      const a=pp.length/3,b=j+1===N?a+1-N:a+1;
      ii.push(a-N,b-N,b,a-N,b,a);
    }
    // Kesitleri yerel y ekseninde diz. Taşların eteklerinde yontu ve çalgılarda ağız profili.
    function cark(x,y,z,liste,N=10,w=1,d=1){
      for(let i=0;i<liste.length;i++){
        const [h,r,b]=liste[i];
        for(let j=0;j<N;j++){
          const a=2*PI*j/N;if(i)dik(j,N);
          pt(x+w*r*sin(a),y+h,z+d*r*cos(a),b,.95+.09*cos(a+.5));
        }
      }
    }
    function yumurta(x,y,z,w,h,d,b,N=10,K=6){
      for(let i=0;i<=K;i++){
        const u=PI*(i/K-.5),r=cos(u);
        for(let j=0;j<N;j++){
          const a=2*PI*j/N;if(i)dik(j,N);
          pt(x+w*r*sin(a),y+h*sin(u),z+d*r*cos(a),b,.91+.23*sin(u)+.079*cos(a+.6));
        }
      }
    }
    function tel(x,y,z,h,r,b){cark(x,y,z,[[0,r,b],[h,r,b]],6)}
    // Bir omurdan ötekine iki deri bağ. Kemiğin ortası dar, iki ucu yuvarlatılmış boğumlar.
    function tus(m,en,derin,tonlu){
      const N=40;
      for(const a of [-1,1]){
      let i=0;
      for(const [gen,h,b] of [[1.04,-.095,alt],[1.028,.009,deri],[1,.042,kehribar],[.97,.054,krem],[.945,.057,kem],[.69,.062,kem],[.31,.064,krem],[0,.065,kem]]){
        for(let j=0;j<=N;j++){
          const s=j/N*2-1,q=abs(s),f=.643+.37*exp(-((q-.81)**2)*55)-.35*q**24;
          const z=m+a*derin*gen*f,xx=Y.egri(z)+s*en*(1-.034*gen**4);
          const k=pp.length/3;
          if(i&&j&&a<0)ii.push(k-N-2,k,k-N-1,k-N-2,k-1,k);else if(i&&j)ii.push(k-N-2,k-N-1,k,k-N-2,k,k-1);
          pt(xx,Y.yukseklik(xx,-z)+h,-z,q>.66&&q<.76&&i>3?tonlu||krem:b,.92+.078*cos(j*2.39)**2);
        }
        i++;
      }
      }
      for(const s of [-1,1]){
        // Yaldızlı perçinle boğum arasında küçük oyma kama izleri.
        for(let j=0;j<3;j++){
          const u=m+.44*(j-1),x=Y.egri(u)+s*en*.6,f=pp.length/3;
          for(const [a,d] of [[-.23,0],[0,.191],[.246,0],[0,-.191]]){
            const X=x+s*a,Z=-u+d;
            pt(X,Y.yukseklik(X,Z)+.082,Z,j===1?tonlu||deri:kehribar);
          }
          ii.push(f,f+1,f+2,f,f+2,f+3);
        }
        const x=Y.egri(m)+s*.84*en,y=Y.yukseklik(x,-m);
        cark(x,y,-m,[[.044,.46,alt],[.095,.452,deri],[.147,.399,bal],[.16,.33,tonlu||yesim],[.23,.276,tonlu||cam],[.27,.06,krem]],10);
      }
    }

    for(const s of [-1,1]){
      for(let i=0;i<=278;i++){
        const m=548+i*.47;
        for(let j=0;j<5;j++){
          const x=Y.egri(m)+3.51*s+(j-2)*.17,k=pp.length/3;
          if(i&&j)ii.push(k-6,k-5,k,k-6,k,k-1);
          pt(x,Y.yukseklik(x,-m)+.012+(.018*sin(j*PI/4)),-m,[alt,deri,kehribar,deri,alt][j]);
        }
      }
    }
    for(let i=0;i<=yerler.length;i++){
      const m=((yerler[i-1]||546)+(yerler[i]||681.6))*.5;
      tus(m,4.14+.28*sin(m),1.49,0);
    }
    kapat('Bağlar ve küçük kemikler',kok);
    // Oyuk borular, tokmaklı çanlar ve renkli halkalar aynı mesnetlere asılı.
    function can(x,y,z,b,L){
      tel(x,y,z,L,.037,deri);
      cark(x,y,z,[[-1,.01,alt],[-1,.51,alt],[-1,.63,kehribar],[-.91,.65,bal],[-.83,.51,bal],[-.36,.45,b],[-.21,.41,b],[-.08,.3,bal],[0,.16,kehribar]],12);
      yumurta(x,y-1.09,z,.205,.224,.205,bal,8,4);
    }
    function boru(x,y,z,b,h){
      cark(x,y,z,[[0,.01,lac],[0,.31,lac],[0,.38,kehribar],[.09,.39,bal],[.19,.28,bal],
        [.26,.25,b],[h-.4,.25,b],[h-.28,.27,bal],[h-.15,.32,kehribar],[h,.28,b],[h,.01,b]],10);
    }
    function daire(x,y,z,r,w,b,N=16){
      for(let i=0;i<=N;i++){
        const a=i*2*PI/N;
        for(let j=0;j<6;j++){
          const f=PI*j/3,d=r+w*cos(f);if(i)dik(j,6);
          pt(x+d*cos(a),y+d*sin(a),z+w*sin(f),b,.95+.15*sin(a));
        }
      }
    }
    function kemer(e){
      const {i,m,renk:b}=e,h=8.6+1.24*cos(i*1.25),w=7.73+.68*sin(i*1.9),k=i%5;
      const tip=i<5?0:i<10?1:2,eksik=k===1||k===3||i===6||i===7||i===14;
      e.kok=fx.grup(kok);
      const mal=yuzey.clone();DV.goruntu.hazirla(mal,{cizgi:.8,lekesiz:true,tarama:false});DV.diyar45.boyali(mal,.62,.34);
      tus(m,(i===3||i===9)?4.17:4.71+.47*cos(i*1.67),1.93,b);
      e.tus=kapat('İlik tuşu',e.kok,mal);
      // Temas eden izden biraz ileride. Böylece göz tepkisi kamera altına kaçmaz.
      const K=fx.grup(e.kok);Y.dunya((i===6?623:i===7?625:m+8.35),0,K.position);
      e.kabuk=fx.grup(K);
      for(const s of [-1,1]){
        if(i===6&&s>0||i===7&&s<0||i===14&&s<0)continue;
        const N=10,son=eksik?(tip===1?15:13+(i+s+1)%2):18;
        for(let j=0;j<=son;j++){
          const a=(j-3)*PI/30,r=j===son&&eksik?.021:.42+.61*(1-j/18)+.36*exp(-((j-5)**2)*.5)+.31*exp(-((j-17)**2)*.8);
          for(let q=0;q<N;q++){
            const u=q*2*PI/N,F=r*sin(u);
            if(j)dik(q,N);
            pt(s*(w+F)*cos(a),(h+F)*sin(a),r*cos(u)+.55*sin(a*3+i),j<4?0xdda262:j<6?krem:kem,.88+.17*sin(u));
          }
        }
        const z=.55*sin(i+.6),x=w*s*.977,y=h*.207;
        cark(x,y,z,[[-.49,1.28,deri],[-.35,1.33,bal],[-.27,1.33,yesim],[.25,1.34,yesim],[.32,1.35,bal],[.44,1.31,deri]],12);
        yumurta(x,y,z+1.26,.36,.35,.15,b,8,4);
      }
      if(!eksik){
        yumurta(0,h,-.55*cos(i),1.22,.89,.91,krem);
        yumurta(0,h+.74,-.55*cos(i),.52,.54,.56,kem);
        yumurta(0,h,-.55*cos(i)+.81,.51,.51,.23,yesim);
        yumurta(0,h,-.55*cos(i)+.97,.35,.35,.15,b);
      }
      if(pp.length)kapat('Kaburgalar',e.kabuk,mal);
      const an=fx.grup(K,0,h,0);e.asma=an;
      for(const s of [-1,1]){
        if(i===6&&s>0||i===7&&s<0||i===14&&s<0)continue;
        const derinlik=x=>.55*sin(3*Math.acos(abs(x)/w)+i);
        if(tip===0){
          for(let j=0;j<(eksik?1:3);j++){
            const x=(4.85-j*1.33)*s,y=-3.24+.41*j+.32*sin(i+j);
            can(x,y,derinlik(x),j===1?yesim:b,.38-y-h*(1-Math.sqrt(1-(x/w)**2)));
          }
        }else if(tip===1){
          for(let j=0;j<4;j++){
            const x=(5.84-j*.68)*s,y=-5.17+j*.57,z=derinlik(x);
            const tavan=-h*(1-Math.sqrt(1-(x/w)**2));
            boru(x,y,z,j%2?yesim:b,tavan-y-.68);
            tel(x,tavan-.75,z,1.24,.042,deri);
          }
        }else{
          const x=s*4.98,y=-3.42,z=derinlik(x);
          tel(x,y,z,.47-y-h*(1-Math.sqrt(1-(x/w)**2)),.067,alt);
          daire(x,y,z,.99,.17,deri);
          daire(x,y,z+.12,.99,.12,bal);
          for(let j=0;j<8;j++){
            const a=j*PI/4;
            yumurta(x+.977*cos(a),y+.977*sin(a),z+.22,.21,.21,.08,j%2?b:cam,7,4);
          }
          can(x,y+.54,z,b,.45);
        }
      }
      if(pp.length)kapat('Kemik çalgı',an,mal);
    }
    izler.forEach(kemer);

    // Fosilin karşısından, sonra son omurun ardından seslere kulak veren ördek gagalı iki kardeş.
    function gagali(m,s,b,k,se){
      const gov=fx.grup(kok);Y.dunya(m,s*7,gov.position);gov.rotation.y=-s*.67;
      const bas=fx.grup(gov),agiz=fx.grup(bas,0,-.47,.45);
      const yel=0xff9f35,kir=0x672043,pembe=0xff7894,goz=0x251838;
      cark(0,0,0,[[-3,.89,k],[-1.3,.94,b],[.2,1.07,b],[1.1,.94,b],[1.71,.81,b],[2,.91,b]],16);
      yumurta(0,.34,.48,.81,1.98,.62,0xffda89,16,9);
      for(let j=0;j<4;j++)yumurta(0,.15+j*.49,-.93,.17,.36,.29,j%2?k:yel);
      // Omuz başları ve serbest pençe. Uzanan elin ekseni omzun içinde.
      yumurta(-s*.799,.935,.427,.485,.676,.446,b,16,9);
      yumurta(s*.822,.53,.471,.497,.736,.475,b,16,9);
      yumurta(s*.799,.127,.662,.456,.465,.436,b,14,8);
      for(let j=-1;j<=1;j++)yumurta(s*.79+j*.265,-.162+abs(j)*.062,.926,.147,.238,.159,0xffda89);
      for(let j=0;j<4;j++){
        const y=-.4+j*.348;
        yumurta(0,y,1.033,.43+.044*j,.035,.061,0xf4ae5a,14,4);
      }
      cark(0,1.18,.087,[[-.21,.937,k],[-.17,1.01,kehribar],[-.11,1.067,bal],[.017,1.067,yesim],[.18,1.04,cam],[.224,.976,k]],18);
      yumurta(0,1.026,1.176,.256,.263,.094,bal,12,6);
      yumurta(0,1.026,1.252,.178,.178,.058,k);
      yumurta(-.056,1.091,1.296,.048,.048,.028,kem);
      kapat('Şarkıcı',gov);
      // Alından arkaya süzülen uzun tepelik, iki renkli pullar.
      for(let i=0;i<=18;i++){
        const u=i/18,r=.465-.22*u+.088*sin(u*PI*3);
        for(let j=0;j<12;j++){
          const a=j*PI/6;if(i)dik(j,12);
          pt(r*sin(a),1.02+1.12*sin(u*2.36)+r*cos(a),.31-2.97*u,i<3?b:i<6?k:i<8?bal:i<13?yel:i<15?bal:k);
        }
      }
      yumurta(0,1.81,-2.66,.28,.31,.29,k);
      yumurta(0,0,0,1.37,1.39,1.32,b,24,16);
      yumurta(0,-.47,.75,1.36,.72,1.19,0xffdc8f,18,10);
      yumurta(0,-.51,1.43,1.06,.32,.83,kir,18,8);
      yumurta(0,-.27,1.36,1.14,.36,.99,yel,22,10);
      yumurta(0,-.29,1.96,1.18,.252,.571,bal,20,9);
      for(const a of [-1,1]){
        yumurta(a*.49,-.073,2.12,.116,.072,.147,0x99412c);
        yumurta(a*1.059,-.21,1.13,.34,.22,.17,pembe);
        yumurta(a*1.1,-.137,1.285,.12,.047,.028,0xffb1a0,8,4);
        for(let j=0;j<3;j++){
          yumurta(a*(.612+j*.103),.962+.066*sin(j*1.85),.89-.12*j,.13,.084,.093,k,8,4);
          yumurta(a*1.329,.279+.29*sin(j*1.5),.22-.32*j,.071,.137,.128,k,8,4);
        }
      }
      kapat('Tepeli gaga',bas);
      yumurta(0,-.23,.86,1.02,.29,.97,kir,18,10);
      yumurta(0,-.3,1.28,1.088,.237,.715,yel,20,9);
      yumurta(0,-.15,1.37,.792,.118,.546,0xf9556a,16,8);
      kapat('Gülüş',agiz);
      for(const a of [-1,1]){
        const x=a*.664;
        yumurta(x,0,1.078,.424,.564,.27,k,16,10);
        yumurta(x,.003,1.115,.392,.514,.275,kem,16,10);
        yumurta(x-.1*a,-.033,1.28,.276,.399,.196,goz,16,10);
        yumurta(x-.1*a,-.157,1.397,.195,.195,.094,0x69304a);
        yumurta(x-.168*a,.084,1.449,.112,.133,.058,0xffffff);
        yumurta(x+.01*a,-.169,1.467,.055,.053,.028,kem,8,5);
      }
      const gozler=kapat('Parlak bakış',bas);gozler.position.y=.393;
      yumurta(0,.33,.06,.32,.53,.37,b);
      yumurta(0,.81,.06,.45,.42,.35,b);
      for(let j=-1;j<=1;j++)yumurta(.285*j,1.18-abs(j)*.12,.09,.169,.275,.196,0xffda89);
      const el=kapat('Selam',gov);el.position.set(-s*.89,.87,.483);
      return {m,s,gov,bas,agiz,gozler,el,se};
    }
    const dost=[gagali(617,1,0x42c6bc,0x147497,1.26),gagali(690,-1,0xa391fa,0x5447aa,1.44)];
    function selam(o,t,m){
      const u=o.m-m;o.gov.visible=u<76&&u>-19;
      if(!o.gov.visible)return;
      const hareket=1-S(0,2.8,t-o.t),kalk=S(0,.78,t-o.ilk),a=t*6.7+o.s;
      const y=2.18+.069*sin(a*.52)+kalk*.41+.26*hareket*sin(a);
      o.gov.scale.setScalar(o.se);
      o.gov.position.y=Y.taban(o.m)+.32+1.08*kalk;
      o.gov.position.x=Y.egri(o.m)+o.s*(7.36-1.33*kalk);
      o.gov.rotation.y=-o.s*(.49+.98*(1-S(-2,12,u)));
      o.bas.position.set(sin(a*.48)*.16,y,-.13);
      o.bas.rotation.set(.11+.155*hareket*sin(a+1),.17*sin(a*.37),o.s*(.12+.13*hareket*sin(a)));
      o.agiz.rotation.x=.04+.33*hareket*(.67+.33*sin(a*1.7));
      o.gozler.scale.y=(.65+.35*kalk)*(1-.93*Math.max(0,sin(t*2.46))**40);
      o.el.rotation.z=o.s*(1.74-kalk*.99+.51*hareket*sin(a*1.45));o.el.position.y=.889+kalk*.195;
    }
    function cizim(tur,adet){
      const a=new T.BufferGeometry(),konum=new T.Float32BufferAttribute(new Float32Array(adet*(n+1)**2*3),3),
        renk=new T.Float32BufferAttribute(new Float32Array(konum.count*3),3),uv=[],ind=[];
      for(let i=0;i<adet;i++)for(let j=0;j<=n;j++)for(let k=0;k<=n;k++){
        const b=uv.length/2;uv.push(k/n,j/n);if(j&&k)ind.push(b-n-2,b-n-1,b,b-n-2,b,b-1);
      }
      konum.setUsage(T.DynamicDrawUsage);renk.setUsage(T.DynamicDrawUsage);
      a.setAttribute('position',konum);a.setAttribute('color',renk);a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(ind);
      const m=new T.MeshBasicMaterial({map:resim(tur),vertexColors:true,transparent:true,depthWrite:false,
        polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4});
      const o=new T.Mesh(a,m);o.frustumCulled=false;o.renderOrder=tur==='iz'?2:3;kok.add(o);return {o,konum,renk};
    }
    const zemin=cizim('iz',izler.length),halka=cizim('halka',1);
    const nota=new T.Sprite(new T.SpriteMaterial({map:resim('nota'),transparent:true,depthWrite:false}));
    nota.renderOrder=4;kok.add(nota);
    // Yüzeyi 8×8 küçük dörtgene böl. Kemiğin üstü yolun 6.5 cm üzerinde, boya onun hemen üstünde.
    function boya(x,i,m,d,w,h,a,renk,guc){
      const u=cos(a),s=sin(a),orta=Y.egri(m)+d;
      c.setHex(renk).multiplyScalar(guc);
      let b=i*(n+1)*(n+1);
      for(let j=0;j<=n;j++)for(let k=0;k<=n;k++){
        const dx=(k/n-.5)*w,dz=(.5-j/n)*h,X=orta+dx*u+dz*s,Z=-m+dz*u-dx*s;
        x.konum.setXYZ(b,X,Y.yukseklik(X,Z)+.13,Z);
        x.renk.setXYZ(b++,c.r,c.g,c.b);
      }
    }
    function yenile(x){x.konum.needsUpdate=x.renk.needsUpdate=true;}
    let etkin=null,son=-999;
    function sifirla(){
      etkin=null;son=-999;kok.visible=false;
      for(const x of izler){x.t=-100;x.ic=false}
      for(const o of dost){o.ilk=1e9;o.t=-100}
    }
    sifirla();DV.on('sifirla',sifirla);
    function cal(x,r){
      if(r.t-x.t<.188||r.t-son<.083)return;
      etkin=x;x.t=son=r.t;x.yan=x.d>=r.d?1:-1;
      DV.ses.cal('izBas'+(x.i%4),{yol:'ic',kaz:.83});
      Y.dunya(x.m,x.d,v);v.y+=.22;fx.puf(v,14,x.renk,1.14,1,'pirilti');
      const o=dost[x.m<620?0:1];
      if(o.m-x.m<31){
        o.t=r.t;
        if(o.ilk>r.t){
          o.ilk=r.t;
          Y.dunya(o.m,o.s*5.7,v);v.y+=3.32;fx.puf(v,24,x.renk,1.8,1,'petal');
        }
      }
    }
    function dokun(px,py,r){
      if(!kok.visible||r.dur||r.intro||r.bitti)return false;
      let en=1,a=null;
      for(const x of izler){
        const k=x.m-r.m;
        if(k>27||k< -6)continue;
        Y.dunya(x.m,x.d,v);v.y+=.137;
        const q=fx.kare(v);if(q.z<0||q.z>=1)continue;
        v.x+=1.06;
        const rad=Math.max(30,abs(q.x-fx.kare(v).x)),f=Math.hypot((px-q.x)/rad,(py-q.y)/Math.max(27,rad*.72));
        if(f<en){en=f;a=x}
      }
      if(!a)return false;
      cal(a,r);return true;
    }
    function adim(dt,r){
      const t=r.t,m=r.m;
      kok.visible=m>318&&m<750;if(!kok.visible)return;
      for(const o of dost)selam(o,t,m);
      let lo=15,hi=-1;
      for(const x of izler){
        const k=x.m-m,i=x.i;
        x.kok.visible=k>-24&&k<134;
        const ic=k<=.78&&k>=-.88&&abs(x.d-r.d)<=1.92;
        if(ic&&!x.ic)cal(x,r);
        x.ic=ic;
        if(x.kok.visible){
          const u=t-x.t,f=exp(-u*2.46),w=sin(u*13)*f;
          x.tus.position.y=.052*w;
          x.tus.material.emissive.setHex(x.renk).multiplyScalar(f*.86);
          x.kabuk.scale.set(1+.052*w,1+.093*w,1);
          x.asma.rotation.z=.014*sin(t*2+i)+.225*w;
          x.asma.position.y=8.6+1.24*cos(i*1.25)+.44*w;
        }
        if(k>44||k< -14)continue;
        if(i<lo)lo=i;hi=i;
        const yas=t-x.t,boy=(1-S(28,42,k))*S(-14,-8,k)*(1+.19*sin(PI*Math.min(1,yas/.59)));
        boya(zemin,i,x.m,x.d,2.18*boy,2.75*boy,(i%2?.15:-.15),x.renk,1.15+1.82*(1-S(0,.68,yas)));
      }
      zemin.o.geometry.setDrawRange(lo*6*n*n,Math.max(0,hi-lo+1)*6*n*n);yenile(zemin);
      const u=etkin?(t-etkin.t)/.93:2;
      nota.visible=halka.o.visible=u<1;
      if(u<1){
        const w=1.57+2.9*S(0,1,u);
        boya(halka,0,etkin.m,etkin.d,w,w,0,0xffeda3,1.62);yenile(halka);
        halka.o.material.opacity=1-S(.22,.98,u);
        const s=etkin.yan;
        Y.dunya(etkin.m+.9,etkin.d+s*(1.01+u*.55),nota.position);
        nota.position.y+=.34+2.12*u+.5*sin(PI*u);
        nota.scale.setScalar((.87+.2*sin(PI*u))*S(0,.15,u));
        nota.material.color.setHex(etkin.renk).multiplyScalar(1.75);
        nota.material.rotation=.27*sin(u*PI*2);
        nota.material.opacity=1-S(.58,.98,u);
      }
    }
    // Yakın sahne: Feza'nın önündeki sıradaki çanı çaldırır.
    function calSira(k,r,nt){const x=izler[k];if(!x)return null;x.t=son=r.t-.0001;etkin=null;DV.ses.cal('izBas'+((nt??k)%4),{yol:'ic',kaz:.9});for(const s of [-1,1]){Y.dunya(x.m+8.35,s*4.6,v);v.y+=5;fx.puf(v,12,ton[(nt??k)%4],1.2,1.3)};return x}
    DV.iz45.calSira=calSira;
    return {adim,sifirla,dokun};
  }
  DV.iz45={kur};
})();
