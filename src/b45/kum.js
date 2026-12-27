/* Altın kumun üstünde. Kabuğun eyeri ve iki yanındaki köpük, kum hortumları ve taş rampalar.
   Bütün geometri başlangıçta hazırlanır. */
(function(DV,T){
  'use strict';
  const {sin,cos,PI,abs,min,max,pow}=Math, tau=2*PI;
  const kis=x=>max(0,min(1,x));
  function kur(sahne,Y){
    const rnd=DV.rasgele(4517), c=new T.Color(), q=new T.Object3D(), v=new T.Vector3();
    const hazir=(m,o)=>{if(DV.goruntu)DV.goruntu.hazirla(m,o);return m;};
    const grup=new T.Group();
    grup.name='Kum denizi';sahne.add(grup);

    // Kapalı kesit yüzeyi. Kesitleri burundan kuyruğa doğru dizer.
    function yuzey(ad,n,m,f){
      const poz=[],renk=[],ind=[];
      for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
        const a=j*n+i,b=j*n+(i+1)%n;
        f(i*tau/n,j/m,v,c);
        poz.push(v.x,v.y,v.z);renk.push(c.r,c.g,c.b);
        if(j<m)ind.push(a,b,a+n,b,b+n,a+n);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(poz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(renk,3));
      g.setIndex(ind);g.computeVertexNormals();
      const o=new T.Mesh(g,DV.diyar45.boyali(hazir(new T.MeshLambertMaterial({vertexColors:true}),{cizgi:1}),.55,.42));
      o.name=ad;o.material.shadowSide=T.DoubleSide;o.receiveShadow=true;o.castShadow=true;grup.add(o);
      return o;
    }
    // Turkuaz bir deniz kabuğu: yaldızlı kenar, eş merkezli büyüme izleri,
    // arka kenara doğru açılan yedi kabartı ve yukarı kıvrılmış burun.
    const tahta=yuzey('Kum sörfü',104,66,(a,t,v,c)=>{
      const x=cos(a),y=sin(a),z=2*t-1;
      const f=pow(max(0,sin(PI*t)),.52),k=7*PI*x;
      const w=.598*f*(.84+.30*t),r=cos(k)*.5+.5;
      const kivrim=.245*pow(max(0,-z),3.8)+.047*pow(max(0,z),3);
      v.set(w*x,-.102+kivrim+.101*f*y-.034*r*t*abs(x)*f,1.24*z-.069*r*f*t);
      let a0=y<-.31?0x1e538d:y<.05?0xebb035:y<.34?0xffee98:0x17bfc1;
      if(y>=.34){
        const bant=t+.074*x*x+.016*r;
        a0=bant<.105||bant>.907?0xf35e3b:
           bant<.153||bant>.846?0xffde5b:
           bant<.192||bant>.80?0xfff6cd:
           abs(x)<.084?0x24a4b6:r>.82?0x74f7db:0x0ab4bb;
      }
      c.set(a0).multiplyScalar(.93+.105*r);
    });
    // Eğri kumtaşı dalgaları. Hem ağ hem kayış aynı kesitten örneklenir.
    const S=DV.yum, atlama=[
      {m:232, d:-1.15, yan:.71, boy:6.4, w:2.52, h:1.08, uc:7.8, ton:0x19beba, gol:0x165779},
      {m:269, d: 2.10, yan:-.82,boy:7.4, w:2.37, h:1.61, uc:9.46,ton:0x4196ff, gol:0x2d388b},
      {m:291.7,d:-1.9, yan:1.05,boy:6.9, w:2.61, h:1.39, uc:9.1, ton:0xf35a2c, gol:0x993a3c}
    ];
    const orta=(a,u)=>a.d+a.yan*(1-u)*(1-u);
    const en=(a,u)=>a.w*(1-.09*u+.041*sin(PI*u*2));
    const kesit=x=>1-S(.412,1,abs(x));
    const yukseklik=(a,u,x)=>a.h*pow(kis(u),3.12)*kesit(x);
    // Omuzlardan merkeze yumuşak eğim, yanda ince mineral damarları.
    function kayalik(a,no){
      const p=[],renk=[],idx=[],yol=[],kok=Y.dunya(a.m,0);
      function nokta(u,x,h,boya,k=1){
        const m=a.m-(1-u)*a.boy,d=orta(a,u)+en(a,u)*x;
        Y.dunya(m,d,v);v.sub(kok);
        p.push(v.x,v.y+h,v.z);c.set(boya).multiplyScalar(k);
        renk.push(c.r,c.g,c.b);
      }
      function ag(N,M,fn){
        for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
          const n=p.length/3;
          fn(i/N,j/M,i,j);
          if(i&&j)idx.push(n-M-2,n-1,n,n-M-2,n,n-M-1);
        }
      }
      ag(40,48,(u,t,i,j)=>{
        const z=2*t-1,k=abs(z),x=z+sin(PI*z)*(.024*sin(17*u+4*z)+.01*sin(27*u)),r=abs(x);
        const col=k>.961?0xa53f36:k>.878?0xe9642d:k>.815?0xffac45:k>.78?0xffe28a:k>.676?0xd95928:
          k>.62?0x993b2d:k>.58?0xffb434:k>.527?0xffed9c:k>.485?a.gol:k>.425?a.ton:
          (u+.046*sin(x*13+i*.19))% .2<.034?0xf39041:0xffb550;
        const relief=r>.63?.021*sin(11*u+5*r)*sin(t*PI):0;
        nokta(u,x,yukseklik(a,u,x)+.032+relief,col,.93+.07*sin(15*u+11*x));yol.push(z,u,1);
      });
      // Ön yüzde kumtaşı katmanları.
      ag(12,48,(t,j,i)=>{
        const x=2*j-1,cl=[0x89383a,0xa14734,0xd05c30,0xeb8046,0xf89948,0xffd477];
        const bord=i<11?.053*sin(14*x)*sin(PI*t):0;
        nokta(1+bord*.2,x,(t+bord)*(yukseklik(a,1,x)+.128)-.096,cl[Math.min(5,i>>1)]);
      });
      // Üç iri sedef ok, altları lacivert oyuk. Aynı yüzeyi izledikleri için havada kalmazlar.
      for(let j=0;j<3;j++){
        for(let l=0;l<3;l++){
          ag(7,24,(f,t)=>{
            const x=(2*t-1)*(.425-.04*l),u=.104+j*.271+(.141-.031*l)*f+.015*l+.125*(1-abs(2*t-1));
            nokta(u,x,yukseklik(a,u,x)+.049+l*.012,[a.gol,a.ton,0xffffbe][l]);
          });
        }
      }
      // Değişken büyüklükte iki yandaki yassı kayanın düzgün tepesinde ince çökelti halkaları.
      for(const s of [-1,1])for(let i=0;i<12;i++){
        const u=.055+.078*i,r=.805+.08*sin(i*2.67+s),w=.079+.024*sin(i*6.4+s);
        ag(6,10,(h,t,j)=>{
          const rad=sin(PI*h),z=u+.056*cos(t*tau)*rad,x=s*(r+w*sin(t*tau)*rad);
          const y=yukseklik(a,z,x)+.012+(.063+u*.054)*cos(h*PI);
          nokta(z,x,y,j===0||j===1?0xffcb62:j===2?0xef8235:j===3?0xba4e2e:0x9a3231);
        });
      }
      const fosilIlk=p.length/3;
      // Kıyının fosilleşmiş ammoniti, o yandaki rampayla aynı renkte sedef taşır.
      const yon=Math.sign(a.d),merkez=Y.dunya(a.m+.21,yon*6.52).sub(kok);
      const olcek=[1,1.22,1.1][no];
      function fosil(x,y,z,boya,k=1){
        const X=yon*x*olcek,Z=z*olcek,aci=-yon*.36;
        p.push(merkez.x+X*cos(aci)+Z*sin(aci),merkez.y+y*olcek,merkez.z+Z*cos(aci)-X*sin(aci));
        c.set(boya).multiplyScalar(k);renk.push(c.r,c.g,c.b);
      }
      for(let j=0;j<3;j++){
        ag(8,28,(t,u)=>{
          const b=u*tau,h=cos(t*PI),f=pow(sin(t*PI),.61)*(1.29-.23*j+.108*sin(b*5+j));
          fosil(f*cos(b)+.17*j,.27*j-.16+.36*h+.106*cos(b+j*3),.82*f*sin(b),h>.7?0xffcd69:h>.1?0xf59241:h>-.22?0xe16930:0xad3836);
        });
      }
      for(let j=0;j<7;j++){
        const b=-1.87+j*.53;
        ag(7,7,(t,u)=>{
          const rad=.17*pow(sin(PI*t),.66),w=u*tau,uz=.49*t*t;
          const x=-.55+sin(b)*(uz+.21*t)+cos(b)*sin(w)*rad;
          const z=.71+cos(b)*(.32*t+uz*.32)-sin(b)*sin(w)*rad;
          fosil(x,.09+(.93-.29*abs(b))*t+rad*.57*cos(w),z,t>.86?0xffde61:t>.41?0x91ca5c:t>.24?0x34b28a:0x175f64,.85+.15*cos(w));
        });
      }
      ag(120,18,(t,u,i,j)=>{
        const b=(2.18*t+.69)*tau,r=.084*Math.exp(2.47*t);
        const l=(.45*r+.025)*(.96+.05*cos(18*b)),w=u*tau;
        const x=(r+l*cos(w))*cos(b),y=(r+l*cos(w))*sin(b),z=l*1.13*sin(w);
        const sedef=j===4||j===5, serit=sedef?(i%9<2?0xffefad:a.ton):j===3||j===6?a.gol:
          j===2||j===7?0xffeba2:j===1?0xffbf62:j===8?0xbc5331:0xf78d44;
        fosil(x,1.35+y,z,serit,.915+.085*cos(b*18));
      });
      const g=new T.BufferGeometry();g.setIndex(idx);
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(renk,3));g.computeVertexNormals();
      while(yol.length<p.length)yol.push(0,1,0);g.setAttribute('aYol',new T.Float32BufferAttribute(yol,3));
      const kaya=new T.Mesh(g,DV.diyar45.boyali(hazir(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{lekesiz:true,cizgi:1}),.6,.24));
      kaya.receiveShadow=true;kaya.position.copy(kok);kaya.visible=false;kaya.name='Kumtaşı dalgası '+(no+1);
      // Ammonit aynı ağda. Sadece geride kalan kum dudağını indirerek
      // kenardan giden tahtaya görüş aç. Oyun kesiti ve fosil yerinde kalır.
      a.cokme={value:0};
      // boyali'nin fırçası da çalışsın: önce o, sonra buranın eki.
      const firca=kaya.material._dvO||kaya.material.onBeforeCompile,anahtar=kaya.material.customProgramCacheKey;
      kaya.material.customProgramCacheKey=function(){return anahtar.call(this)+'rampa';};
      const R=h=>{const k=new T.Color(h);return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`};
      kaya.material.onBeforeCompile=sh=>{
        firca(sh);
        sh.uniforms.uKumCokme=a.cokme;sh.uniforms.uTon={value:new T.Color(a.ton)};sh.uniforms.uGol={value:new T.Color(a.gol)};
        // Kenar şeritleri keskin ve elle çekilmiş gibi dalgalı; etek kuma karışıp düzensiz biter.
        sh.fragmentShader='varying vec3 vYol45;uniform vec3 uTon,uGol;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          if(vYol45.z>.99){
            float x=vYol45.x,u=vYol45.y,r=abs(x)+.009*sin(u*21.+x*5.)+.005*sin(u*57.+x*9.),f=fwidth(r)*.7+1e-4;
            #define KAT(e) smoothstep(e-f,e+f,r)
            vec3 k=${R('#f7b765')};k=mix(k,${R('#ea9a4c')},.7*smoothstep(.55,.75,sin(u*31.+2.*sin(x*9.)+x*3.)));
            k=mix(k,uGol,KAT(.43));k=mix(k,uTon,KAT(.445));k=mix(k,uGol,KAT(.50));k=mix(k,${R('#ffe9b4')},KAT(.515));k=mix(k,${R('#8d4a33')},KAT(.565));
            k=mix(k,${R('#d9743f')},KAT(.578));k=mix(k,${R('#e88f4e')},KAT(.72));k=mix(k,${R('#f5c078')},KAT(.86));k=mix(k,${R('#f3c583')},KAT(.93));
            float et=u+.018*sin(x*17.)+.012*sin(x*41.+2.);
            k=mix(${R('#f5c886')},k,smoothstep(.05,.10,et));
            if(et<.022||abs(x)>.985+.012*sin(u*37.))discard;
            diffuseColor.rgb=k;
          }`);
        sh.vertexShader='attribute vec3 aYol;varying vec3 vYol45;uniform float uKumCokme;\n'+sh.vertexShader.replace(
          '#include <begin_vertex>','#include <begin_vertex>\nvYol45=aYol;if(gl_VertexID<'+fosilIlk+') transformed.y-=uKumCokme;');
      };
      grup.add(kaya);a.o=kaya;
    }
    atlama.forEach(kayalik);
    let destek=0,donus=0, sonD=0,aci=0,kivir=0,onceY=0,onceM=-99,alcal=0;
    function sicra(r,o,dt){
      if(r.m<206||(r.m>382&&r.m<1120)||r.m>1249){r.sorfY=r.sorfUc=r.sorfYay=0;return}
      const m=r.m,d=r.d,kes=m<onceM||m-onceM>1;
      if(kes){destek=donus=aci=kivir=onceY=0;sonD=d;alcal=0}
      const dd=(d-sonD)/Math.max(dt,.001);
      const direksiyon=DV.kis(dd/5,-1,1);
      donus+=DV.kis((direksiyon-donus)*(1-Math.exp(-6.25*dt)),-6.2*dt,6.2*dt);
      let y=0,hava=0,yan=0,ucus=0,inis=0;
      for(let i=0;i<atlama.length;i++){
        const a=atlama[i],k=m-a.m;
        if(k< -a.boy||k>a.uc+.52)continue;
        const u=k/a.boy+1;
        if(k<=0){
          const x=(d-orta(a,u))/en(a,u);
          y=yukseklik(a,u,x);
          yan=DV.kis((yukseklik(a,u,x+.07)-yukseklik(a,u,x-.07))/(en(a,u)*.14),-.47,.47);
          r.kalkis=kesit(x);r.kayaNo=i;
        }else{
          // Yanal yön değiştirilse bile havadaki yükseklik ilk temastan hesaplanır.
          if(kes||onceM<=a.m||r.kayaNo!==i){
            const lip=kes?d:sonD+(d-sonD)*kis((a.m-onceM)/max(.001,m-onceM));
            r.kayaNo=i;r.kalkis=kesit((lip-a.d)/en(a,1));
          }
          const q=kis(k/a.uc),ilk=a.h*r.kalkis;
          const guc=(1+3.12*a.uc/a.boy);
          // Tepede parabolün konumu ve hızından devam eden kübik iniş, kumda eğimsiz biter.
          const f=max(0,2*q-1);
          y=ilk*(q<=.5?(1-q)*(1+guc*q):(1-f)*(1-f)*((.5+.25*guc)*(1+2*f)-.5*f));
          hava=sin(q*PI)*r.kalkis;inis=S(.68,.975,q);
          ucus=r.kalkis*(1-S(.91,1,q));yan=.133*sin(tau*q)*hava*(i===1?-1:1);
          if(ilk>.24&&onceM<=a.m){
            DV.ses?.cal('zipla',{yol:'ic',kaz:.46,hiz:1.04+.07*i});
          }
          if(ilk>.24&&onceM<a.m+a.uc&&m>=a.m+a.uc){
            alcal=1;DV.ses?.cal('kon',{yol:'ic',kaz:.41,hiz:.92+.04*i});
          }
        }
        break;
      }
      const yatay=kes?0:(y-onceY)/max(.005,m-onceM);
      const egim=(1-inis)*Math.atan(DV.kis(yatay,-.61,.63));
      aci+=(egim-aci)*(1-Math.exp(-12.5*dt));
      kivir+=(yan-.215*donus-kivir)*(1-Math.exp(-10*dt));
      o.y+=y;
      // Virajlardaki yön ±π sınırından kesintisiz geçer.
      o.yon=PI-Math.atan(Y.egim(m))-donus*.52*S(.05,.82,r.surf);
      r.sorfY=y;r.sorfUc=ucus;r.sorfYay=hava;
      sonD=d;onceM=m;onceY=y;alcal=max(0,alcal-dt*1.93);
    }
    // Gerçek alt gövdeden alınan noktalar, enine eğimde bile burun ve kenarları taşır.
    const alt=[];
    for(let j=0;j<=66;j+=3)for(let i=52;i<=104;i+=5)
      alt.push(new T.Vector3().fromBufferAttribute(tahta.geometry.attributes.position,j*104+i%104));
    function temas(m,o,dt){
      let a=null,kaldir=0;
      for(const k of atlama)if(m>k.m-k.boy-1.4&&m<k.m+1.4){a=k;break}
      tahta.updateMatrix();
      for(let i=0;i<alt.length;i+=a?1:4){
        v.copy(alt[i]).applyMatrix4(tahta.matrix);
        let h=Y.yukseklik(v.x,v.z);
        if(a){
          const u=1+(-v.z-a.m)/a.boy;
          if(u>=0&&u<=1.009){
            const x=abs(v.x-Y.egri(-v.z)-orta(a,u))/en(a,u);
            if(x<1)h+=yukseklik(a,u,x)+(x<.43?.072:x>.65&&x<.979?.118:.034);
          }
        }
        kaldir=max(kaldir,h-v.y-(a?.003:.009));
      }
      destek=max(kaldir,destek-1.8*dt);
      tahta.position.y+=destek;o.y+=destek;
    }
    const ters=new T.Quaternion(0,1,0,0),don=new T.Quaternion(),ust=new T.Quaternion(),yonQ=new T.Quaternion();
    const eksen=new T.Vector3(),yukari=new T.Vector3();
    // Kay klibinin kol ve göğüs dönüşlerine kabuk ekseninde ek denge hareketi.
    function yat(k,x,y,z){
      if(!k)return;
      k.parent.getWorldQuaternion(ust).invert().multiply(tahta.quaternion);
      const a=eksen.set(x,y,z).length();if(a<.00001)return;
      eksen.multiplyScalar(1/a).applyQuaternion(ust);
      k.quaternion.premultiply(don.setFromAxisAngle(eksen,a));
    }
    function denge(r){
      const P=DV.moduller.oyuncu,g=P.nesne;if(!g||!tahta.visible)return;
      const kem=P.ic.KEM,k=r.surf,m=r.m;
      if(!k){
        // Kabuk yaklaşırken küçük bir sıçrayışla iki ayak toplanır.
        const f=S(.148,.41,r.t-r.bin);
        g.position.y+=f*(.354+.062*sin(PI*S(.17,.76,r.t-r.bin)));
        g.updateMatrixWorld(true);return;
      }
      const w=S(.04,.35,k),t=r.t,u=r.sorfYay||0,inis=sin(PI*alcal);
      // Kay klibinin ileri ekseni kabuğunkine ters. Zemin eğimi sadece kabuktan gelir.
      yonQ.copy(tahta.quaternion).multiply(ters);
      g.quaternion.slerp(yonQ,w);
      yukari.set(0,1,0).applyQuaternion(tahta.quaternion);
      if(m<209.7){
        const hop=1-S(207.27,207.904,m);
        g.position.copy(tahta.position).addScaledVector(yukari,.166*hop+.025*S(.01,.094,k));
      }else g.position.addScaledVector(yukari,(.025+.008*(1-w))*S(0,.045,k));
      // Klipte iki tekme arasında kalça merkezi yaklaşık 12 mm salınır.
      if(w>0&&kem.kalca){
        kem.kalca.getWorldPosition(v);
        const oturus=v.sub(tahta.position).dot(yukari);
        g.position.addScaledVector(yukari,DV.kis(.0933-oturus,-.012,.014)*w);
      }
      // İnişi göğüs ve dirsekler karşılar. Kalça kabukta kalır.
      const yan=donus*w,nefes=.029*sin(3.94*t)*w;
      // Rampaya çıkarken ağırlık önde, omuzlar açık. Kalça ve ayaklar kabuğu izler.
      const hamle=S(.022,.466,aci)*w;
      if(hamle>0){
        yat(kem.bel,-.423*hamle,0,0);
        yat(kem.gogus,-.157*hamle,0,0);
        yat(kem.boyun,.08*hamle,0,0);
      }
      yat(kem.gogus,-.32*inis-.19*aci+.125*u+nefes,-.051*yan,-.139*yan-.091*kivir);
      yat(kem.bas,.134*inis+.219*aci-.085*u,-.073*yan,.075*yan);
      for(let i=0;i<2;i++){
        const s=i?1:-1,kol=i?kem.kol_R:kem.kol_L,dirsek=i?kem.onkol_R:kem.onkol_L;
        const uzat=.415*w+.18*abs(yan)+.19*inis-.28*u+.168*s*yan;
        yat(kol,-.285*inis+.142*u+.079*sin(4.2*t+s)*w,-.18*s*w,-s*uzat);
        yat(dirsek,-.115*inis+.182*u,.08*s*yan,-s*(.109*w+.14*inis));
      }
      g.updateMatrixWorld(true);
    }
    const isik=new T.Color(0xfffcac);
    // Dönen kum: huni biçimli iki kat yüzey, üstünde fırçayla çekilmiş eğik kum darbeleri. Kendi çevresinde dönünce sarmal akar.
    function hortumResmi(){
      const W=512,H=512,tv=document.createElement('canvas');tv.width=W;tv.height=H;
      const x=tv.getContext('2d'),r=DV.rasgele(8812),u=(a,b)=>a+(b-a)*r();x.lineJoin='round';
      // Bir darbe: iki ucu sivri, kenarı pürüzlü şerit. Soldan sağa üç kez çizilir, dikişsiz döner.
      function darbe(x0,y0,boy,kal,renk,alfa,ic){
        const n=26,ust=[],alt=[],eg=-.30;
        for(let i=0;i<=n;i++){const t=i/n,g=kal*Math.pow(sin(PI*t),.55)*(.86+.28*r()),X=x0+boy*t,Y1=y0+eg*boy*t+7*sin(t*5+x0);ust.push([X,Y1-g*.5]);alt.push([X,Y1+g*.5])}
        const kapali=[...ust,...alt.reverse()];
        for(const k of [-2*W,-W,0,W])for(const o of [0]){
          x.save();x.translate(k,o);x.beginPath();kapali.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.globalAlpha=alfa;x.fillStyle=renk;x.fill();
          if(ic){x.globalAlpha=alfa*.75;x.strokeStyle=ic;x.lineWidth=2.6;x.beginPath();alt.slice(3,-3).forEach(([a,b],i)=>i?x.lineTo(a,b-1):x.moveTo(a,b-1));x.stroke()}
          x.restore();
        }
      }
      for(let i=0;i<15;i++)darbe(u(0,W),70+i*31+u(-8,8),u(340,620),u(30,46),['#e9ab62','#f1bd78','#dd9850'][i%3],.62,'#a8623e');
      for(let i=0;i<20;i++)darbe(u(0,W),60+i*23+u(-8,8),u(200,430),u(12,22),['#ffdc9c','#f8cd88','#ffe9bd'][i%3],.86);
      for(let i=0;i<16;i++)darbe(u(0,W),70+i*28+u(-8,8),u(90,230),u(3,7),i%2?'#fff4d8':'#b8713f',.8);
      // Tepe ve dip kuma karışarak biter.
      x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.16,'rgba(0,0,0,.9)');g.addColorStop(.86,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
      const tx=new T.CanvasTexture(tv);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping;tx.anisotropy=4;return tx;
    }
    function hortum(){
      const p=[],uv=[],ix=[],N=40,M=16;
      for(const [k,kay] of [[.66,.37],[1,0]]){
        const s=p.length/3;
        for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
          const f=j/M,a=i/N*tau,y=-.12+6*f,r=k*(.42+.35*pow(1-f,6)+1.95*pow(f,1.7))*(1+.05*sin(a*3+f*7));
          p.push(r*cos(a)+.26*sin(y*1.39)*f,y+.16*sin(a*2+k*5)*f,r*sin(a)+.13*sin(y*2)*f);uv.push(i/N+kay,f);
          if(i&&j){const n=s+j*(N+1)+i;ix.push(n-N-2,n-N-1,n,n-N-2,n,n-1)}
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
      const mat=hazir(new T.MeshBasicMaterial({map:hortumDoku,transparent:true,side:T.DoubleSide,depthWrite:false}),{cizgi:0,lekesiz:true});
      mat.forceSinglePass=true;
      // Arkadaki çalıların mürekkep çizgisi kumun içinden görünmesin: önce yalnız çizgi maskesi (alfa 2/3 = çizgisiz) yazılır, kum onu bozmaz.
      Object.assign(mat,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
      const ort=hazir(new T.MeshBasicMaterial({map:hortumDoku,transparent:true,alphaTest:.3,side:T.DoubleSide,depthWrite:false,blending:T.CustomBlending,
        blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor}),{cizgi:0,lekesiz:true});
      ort.forceSinglePass=true;ort.customProgramCacheKey=()=>'hortumOrt';
      ort.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=.6667;')};
      const o=new T.Mesh(g,mat),e=new T.Mesh(g,ort);o.renderOrder=1;e.renderOrder=0;o.add(e);
      return o;
    }
    const hortumDoku=hortumResmi();
    const ruzgar=hortum(),donenler=[[401,2],[446,-1.7],[493,1.9]].map(([m,d],i)=>{
      const o=ruzgar.clone();o.name='Kum hortumu '+(i+1);
      Y.dunya(m,d,o.position);grup.add(o);
      return {o,m,d};
    });
    const {vol:parcalar,bil:parcaBil}=DV.takilar45.yigin(320,'Kum ve yapraklar');
    parcalar.setColorAt(0,c.set(0xfff1da));grup.add(parcalar);
    const sayi=320,rasgele=Float32Array.from({length:sayi},()=>rnd());
    const kum=[0xffe2ae,0xf7cd90,0xffd9a0,0xffecc6,0xeebb7c,0xfff0d2];
    const yaprak=[0x4ad690,0x119c91,0xbed341,0xff7136,0xe45245,0xfff1ac];
    let n=0;
    // Tür: 0 damla, 1 toz bulutu, 2 yaprak, 4 pırıltı, 5 kum tanesi (takilar.js'in boyalı resimleri). Hep kameraya bakar.
    function parca(x,y,z,boy,don,r,tur=1,sol=1){
      if(n>=320||boy<.004||sol<.02)return;
      const kam=DV.ctx.kamera;q.position.set(x,y,z);
      boy*=DV.yum(1.4,4,q.position.distanceTo(kam.position));if(boy<.004)return;
      q.quaternion.copy(kam.quaternion);q.rotateZ(don);q.scale.set(tur===2?boy*(.35+.65*abs(cos(don*1.7))):boy,boy,boy);
      q.updateMatrix();parcalar.setMatrixAt(n,q.matrix);parcaBil.setXY(n,tur,sol);
      parcalar.setColorAt(n++,c.set(r));
    }
    // Tahtanın iki yanından kalkan yumuşak kum: bulutlar büyüyerek dağılır, arada birkaç küçük tane sıçrar.
    function serp(t,m,d,guc){
      const N=76;
      for(let i=0;i<N;i++){
        const u=rasgele[i],w=rasgele[i+N],t0=(t*(1.05+u*.55)+w*6.71)%1,s=(i%2?1:-1),tane=i%5===0;
        const mm=m-t0*(tane?3.4:3.9)+.3,dd=d+s*(.36+t0*.95*(.45+u));
        Y.dunya(mm,dd,v);
        const h=tane?.05+2.6*t0*(1-t0)*(.3+u):.05+(.2+.55*u)*pow(t0,.6);
        if(tane)parca(v.x,v.y+h*guc,v.z,(.05+.05*w)*sin(PI*t0)*guc,u*6+t*4,kum[i%6],5);
        else parca(v.x,v.y+h*guc,v.z,(.16+.52*pow(t0,.7))*(.7+.6*w)*guc,u*6.3+t0*(u-.5)*2,i%3?0xfff0d2:0xf0bf82,1,1.05*DV.yum(0,.1,t0)*(1-DV.yum(.4,1,t0)));
      }
    }
    // İnce kızak oluğu ve savrulan iki kum dudağı aynı tarihçeyi takip eder.
    // Yön değiştiğinde gerideki iz eski yerinde kalır. Havadaki bölüm zemine yazılmaz.
    const N=58,bellek=Array.from({length:N},()=>({m:0,d:0,h:0,k:0,ton:0}));
    const izGeo=new T.BufferGeometry(),bant=8,izP=new T.BufferAttribute(new Float32Array(N*2*bant*3),3);
    const izC=new T.BufferAttribute(new Float32Array(N*2*bant*4),4),ucgen=[];
    izGeo.setAttribute('position',izP.setUsage(T.DynamicDrawUsage));
    izGeo.setAttribute('color',izC.setUsage(T.DynamicDrawUsage));
    for(let j=1;j<N;j++)for(let s=0;s<2;s++)for(let k=1;k<bant;k++){
      const n=(2*j+s)*bant+k;
      ucgen.push(n-2*bant-1,n-1,n,n-2*bant-1,n,n-2*bant);
    }
    izGeo.setIndex(ucgen);
    const izMat=hazir(new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false}),{cizgi:0});
    izMat.forceSinglePass=true;
    const iz=new T.Mesh(izGeo,izMat);grup.add(iz);iz.frustumCulled=false;iz.name='Kabuğun kum izi';iz.visible=false;
    const dis=[-.207,-.081,-.023,.026,.079,.124,.194,.296];
    const al=[0,.42,.74,.78,.70,.72,.42,0];
    const toz=[0xe9b676,0xd0935a,0xb87547,0xd49a5e,0xf8d398,0xffe4b4,0xf2c486,0xe9b676];
    const yildizRenk=new T.Color();
    let say=0,ilki=0,sonKayit=-10;
    function kaydir(r){
      const m=r.m,f=r.surf;
      if(!(m>=209&&m<382&&f>.002)){
        say=0;iz.visible=false;sonKayit=-10;return;
      }
      const fark=m-sonKayit;
      if(fark>1||fark<-.01)say=0;
      if(!say||fark>=.136){
        ilki=(ilki+1)%N;say=min(say+1,N);sonKayit=m;
      }
      const a=bellek[ilki];a.m=m;a.d=r.d;a.h=r.sorfY||0;
      a.k=r.sorfUc||0;a.ton=atlama[r.kayaNo||0].ton;
      iz.visible=say>2;izGeo.setDrawRange(0,max(0,say-1)*(bant-1)*12);
      for(let j=0;j<say;j++){
        const p=bellek[(ilki-j+N)%N],u=kis((m-p.m)/7.76);
        const y=1-S(.71,1,u),kabuk=S(0,.044,u),uc=p.k;
        const hiz=kis(.32+u*5),dagil=.187*sin(PI*u);
        const ac=kabuk*y*f;
        yildizRenk.setHex(p.ton);
        for(let t=0;t<2;t++){
          const s=t?1:-1,gen=.314+dagil+.214*u+.024*sin(6*p.m+s);
          const z=-p.m+.27,d=p.d+s*gen;
          Y.dunya(-z,d,v);
          const x=v.x,taban=v.y;
          for(let l=0;l<bant;l++){
            const no=(j*2+t)*bant+l;
            const xx=x+s*dis[l]*hiz,damar=l===4||l===5;
            const h=damar?.046+.017*sin(8.82*p.m):.026;
            izP.setXYZ(no,xx,taban+h+p.h+.033*uc,z);
            c.setHex(toz[l]);
            if(uc)c.lerp(damar?isik:yildizRenk,uc);
            izC.setXYZW(no,c.r,c.g,c.b,al[l]*ac*(1-.58*u)*(1-.26*uc));
          }
        }
      }
      izP.needsUpdate=izC.needsUpdate=true;
    }
    function yildiz(r,F){
      if(r.m<233||r.m>=295)return;
      const a=F.yedi[1];
      if(!a.u.visible)return;
      // Sıçramaya yaklaşırken işaret kayanın üzerinden görünür. Düz giden de yetişir.
      const m=r.m,h=S(241,266,m)*(1-S(290,295,m));
      a.u.position.y+=2.78*h;
    }

    const gok=hortum();
    gok.name='Feza’yı kaldıran rüzgâr';gok.visible=false;grup.add(gok);
    const hedefTahta=new T.Vector3();
    const kabukGolgesi=DV.canli45.golge(tahta,1,.72,1.18,[]);
    let once=null,hiz=0;
    function adim(t,m,dt,d,surfOran,oyuncuY){
      n=0;
      const hedef=once==null?0:min(1,abs(m-once)/max(.0001,dt*4.2));
      once=m;hiz+=(hedef-hiz)*(1-Math.exp(-11*dt));
      const surf=kis(surfOran||0);
      const r=DV.yaris45||{},o=DV.durum.oyuncu;
      kaydir(r);
      for(const a of atlama){
        const f=S(-18,-14,a.m-m)*(1-S(54,69,a.m-m));a.o.visible=f>.001;
        if(!a.o.visible)continue;
        a.o.position.y=Y.yukseklik(a.o.position.x,-a.m)-2.51*(1-f);
        // Kuyruk da eşiği geçtikten sonra. Havalanan Feza rampayı tam görür.
        a.cokme.value=.57*a.h*S(1.36,3.74,m-a.m)*(1-S(.09,.56,r.kalkis||0));
      }
      const alis=m>185&&m<209.7,alinan=r.bin?DV.yum(0,.61,t-r.bin):0;
      const karsila=alis&&!surf?1-alinan:0;
      const olcek=alis?1+.22*karsila:surf;
      tahta.visible=olcek>.002;
      if(tahta.visible){
        // Tahta işaretin altında bekler. Dokununca aynı kabuk alçalır,
        // yol eğimini alır ve Feza'nın kalçasının altına sabitlenir.
        Y.dunya(m,d,tahta.position);tahta.position.y=oyuncuY;
        const h=Y.dunya(m+.61,d,v).y-Y.dunya(m-.61,d,v).y;
        let egim=Math.atan2(h,1.22),yon=-Math.atan(Y.egim(m))+.027*sin(2.3*t);
        if(alis){
          Y.dunya(209.3,0,hedefTahta);hedefTahta.y+=.42+.046*sin(3.7*t);
          tahta.position.y+=.041*(1-surf)*karsila;
          tahta.position.lerp(hedefTahta,karsila);
          egim+=(.133-egim)*karsila;yon+=(-1.25-yon)*karsila;
          for(let i=0;i<28&&karsila>.01;i++){
            const a=t*1.52+i*tau/28,f=(.5*t+rasgele[i])%1,b=.059*sin(f*PI)*karsila;
            parca(hedefTahta.x+1.48*cos(a),hedefTahta.y-.28+1.1*f,hedefTahta.z+.84*sin(a),b*3.4,.4*sin(t*3+i),i%3===0?0x96fffd:0xffe67b,4);
          }
        }
        const sec=surf>0;
        if(alis&&r.bin)tahta.position.y=max(tahta.position.y,o.yer+.19*(1-S(208.76,209.55,m)));
        if(sec){egim+=aci*(aci<0?.65:.888);yon-=.52*donus*S(.05,.82,surf)}
        tahta.rotation.set(egim,yon,.024*sin(5.8*t)*hiz-.612*karsila+(sec?kivir:0),'YXZ');
        tahta.scale.setScalar(olcek);
        if(sec)temas(m,o,dt);
        if(hiz>.025&&surf>0)serp(t,m,d,hiz*surf*(1-(r.sorfUc||0))*(1+alcal*.54));
        if(sec&&r.sorfYay>.016){
          const u=r.sorfYay;
          for(let i=0;i<32;i++){
            const s=i%2?1:-1,b=(rasgele[i]+t*1.51)%1;
            const x=s*(.392+.46*b+rasgele[i+64]*.263),w=.048*sin(PI*b)*u;
            i%3?parca(o.x+x,o.y-.083+b*(.44+rasgele[i]*.61),o.z+.051+b*2.55,w*(5+6*b),rasgele[i]*6+b,kum[i%6],1,.7*(1-b)):parca(o.x+x,o.y-.083+b*(.44+rasgele[i]*.61),o.z+.051+b*2.55,w*4,s*b,atlama[r.kayaNo].ton,4);
          }
        }
        kabukGolgesi();
      }
      // Yukarı taşınan kumu Feza'nın hemen altında ikinci bir akım toplar.
      const yukari=o.hal==='suzul'&&r.hava>0?r.hava:0;
      gok.visible=yukari>.001;
      if(gok.visible){
        const yuk=5*yukari,yan=.26+.25*yukari;
        gok.position.set(o.x,o.y-yuk,o.z);
        gok.rotation.y=t*3.51;gok.scale.set(yan,yuk/5.91,yan);
        for(let i=0;i<44;i++){
          const u=(rasgele[i]+t*.86)%1,a=t*4.63+i*2.399,r=(.37+1.02*u*u)*yukari;
          const l=.079*sin(u*PI)*yukari;
          parca(o.x+r*cos(a),o.y-yuk+u*(yuk+.55),o.z+r*sin(a),i%2?l*3:l*5,i+a*.6,i%2?yaprak[Math.floor(i/2)%6]:kum[i%6],i%2?2:1,i%2?1:.6);
        }
      }
      for(let j=0;j<donenler.length;j++){
        const {o,m:yer}=donenler[j];
        const kapan=r['uc'+yer]?DV.yum(-2,.34,m-yer):DV.yum(1,4.5,m-yer);
        const f=kis((100-abs(yer-m))/22)*(1-kapan);
        o.visible=f>.001;
        if(!o.visible)continue;
        const h=f*(.92+.063*sin(t*2.4+j));
        o.scale.set(h,h*(1+.09*sin(t*3.52)),h);o.rotation.y=t*2.91+j;
        for(let i=0;i<56;i++){
          const u=rasgele[i+56*j],a=(u+t*(.21+.11*rasgele[i+221]))%1;
          const b=t*(3.67-u)+i*2.1+j,k=sin(a*PI),yaprakMi=i%2===1;
          const r=(.59+a*a*2.31+.21*u)*h,l=k*h*(.028+.068*u);
          parca(o.position.x+cos(b)*r,o.position.y+(5.74*a+.12)*h,o.position.z+sin(b)*r,
            l*(yaprakMi?4.6:7),i+b*.6,yaprakMi?yaprak[Math.floor(i/2)%6]:kum[i%6],yaprakMi?2:1,yaprakMi?1:.55);
        }
      }
      parcalar.visible=n>0;parcalar.count=n;
      if(n){parcalar.instanceMatrix.needsUpdate=true;parcalar.instanceColor.needsUpdate=true;parcaBil.needsUpdate=true;}
    }
    tahta.visible=false;
    for(const n of donenler)n.o.visible=false;
    return {adim,sicra,denge,yildiz};
  }
  DV.kum45={kur};
})(window.DV,THREE);
