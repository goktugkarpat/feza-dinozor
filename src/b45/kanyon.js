/* Kanyonun sakinleri. Rüzgârda açılan tohumlar, taş resimler ve
   yuvalarında bekleyen çöl hayvanları. Koşu yolunun fiziği değişmez. */
(function(){
  'use strict';
  const T=THREE,{sin,cos,PI,abs,pow,min,max}=Math,TAU=2*PI,S=DV.yum;
  function kur(sahne,Y){
    const pc=!!DV.pc,r=DV.rasgele(1376887),kok=new T.Group(),renk=new T.Color();
    kok.name='Kanyonun sakinleri';sahne.add(kok);
    const bolge=[],hareket=[],mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    DV.goruntu.hazirla(mat,{cizgi:1,sis:.91});DV.diyar45.boyali(mat,.4,.24);
    const gece=0x35233e,al=0x752637,kizil=0xb63a23,tar=0x974422,kehribar=0xff942d,
      kil=0xe7612c,kum=0xfbb45d,sari=0xffdc44,krem=0xffecae,ak=0xfffae5,
      lac=0x17475a,cam=0x31c5b0,deniz=0x19796d,yesil=0x59ab56,
      gunes=0xffbd27,tomur=0xe02a48,ates=0xff6044,lila=0x9657dc,guvez=0xcb3675;
    const ar=(a,b)=>a+r()*(b-a);
    let p=[],rgb=[],idx=[],fir={},kok2={};
    function v(x,y,z,b,f=1){
      const k=p.length/3;p.push(x,y,z);renk.setHex(b);
      rgb.push(renk.r*f,renk.g*f,renk.b*f);return k;
    }
    function bag(k,j,n){
      const l=j+1===n?k+1-n:k+1;idx.push(k-n,l-n,l,k-n,l,k);
    }
    function aktar(ad,parent=kok,mal=mat){
      const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p,3));
      a.setIndex(idx);a.computeVertexNormals();
      if(pc)a.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      else{
        // Mobilde doğrusal renkler ve normaller birer bayt, konum tam duyarlıklı.
        a.setAttribute('color',new T.BufferAttribute(Uint8Array.from(rgb,h=>Math.round(min(h,1)*255)),3,true));
        a.setAttribute('normal',new T.BufferAttribute(Int8Array.from(a.attributes.normal.array,h=>Math.round(h*127)),3,true));
      }
      const o=new T.Mesh(a,mal);parent.add(o);o.name=ad;o.castShadow=false;o.receiveShadow=true;
      if(mal.userData.dv&&mal!==mat&&Object.keys(fir).length){
        const n=p.length/3,F=new Float32Array(n*3),R=new Float32Array(n*3);
        for(let i=0;i<n;i++){if(fir[i])F.set(fir[i],i*3);if(kok2[i]!==undefined){renk.setHex(kok2[i]);R.set([renk.r,renk.g,renk.b],i*3)}}
        a.setAttribute('fir',new T.BufferAttribute(F,3));a.setAttribute('kok2',new T.BufferAttribute(R,3));
      }
      p=[];rgb=[];idx=[];fir={};kok2={};return o;
    }
    function yer(ad,m,d,radyus,a=0,boy=1,h=0){
      const o=aktar(ad);
      Y.dunya(m,d,o.position);o.position.y+=h;o.rotation.y=a;o.scale.setScalar(boy);
      bolge.push({o,m,R:radyus*(pc?1.6:1),boy});return o;
    }
    function halka(x,y,z,l,n=10,inip=0){
      for(let i=0;i<l.length;i++){
        const [h,w,b,d=w,u=0,s=0]=l[i];
        for(let j=0;j<n;j++){
          const a=TAU*j/n,q=1+inip*(.72*sin(a*3+.73)+.37*cos(a*5));
          const k=v(x+u+w*q*sin(a),y+h+inip*.38*cos(a*3),z+s+d*q*cos(a),b,.9+.155*sin(a*3+1.84));
          if(i)bag(k,j,n);
        }
      }
    }
    // Yuvarlak yüzlerde donuk tek renk yerine güneş alan tepenin alttan
    // açık olması, fırça izleri ve iki rengin yumuşak geçişi.
    function ova(x,y,z,w,h,d,b,u=b,n=8,ac=0){
      const N=n>=12?(pc?12:8):pc?6:4,C=cos(ac),D=sin(ac);
      for(let i=0;i<=N;i++){
        const f=PI*(i/N-.5),t=cos(f),q=sin(f);
        for(let j=0;j<n;j++){
          const a=TAU*j/n,X=w*t*sin(a);
          const k=v(x+X*C-h*q*D,y+h*q*C+X*D,z+d*t*cos(a),i<N*.48?b:u,.93+.22*q+.069*sin(3*a)*t);
          if(i)bag(k,j,n);
        }
      }
    }
    function cubuk(x,y,z,X,H,Z,w,W,b,u=b,n=6){
      const dx=X-x,dy=H-y,dz=Z-z,L=Math.hypot(dx,dz),l=Math.hypot(dx,dy,dz)||1;
      const A=L?dz/L:1,B=L?-dx/L:0;
      for(let i=0;i<2;i++)for(let j=0;j<n;j++){
        const t=TAU*j/n,r=i?W:w,a=sin(t)*r,d=cos(t)*r/l;
        const k=v((i?X:x)+a*A-d*dy*B,(i?H:y)+d*(dx*B-dz*A),(i?Z:z)+a*B+d*dy*A,i?u:b,.89+.17*cos(t));
        if(i)bag(k,j,n);
      }
    }
    function yap(x,y,z,a,l,w,h,e,b,u,ek=0,N=pc?7:5){
      const A=cos(a),B=sin(a);
      for(let j=0;j<=N;j++){
        const t=j/N,s=sin(t*PI),D=y+h*t+e*s,r=l*t;
        for(let i=-1;i<2;i++){
          const d=w*i*Math.sqrt(s)*(.62+.58*t),o=d+ek*s;
          const k=v(x+A*r+B*o,D-.48*abs(d)+.13*d,z+B*r-A*o,j===N||i===0?u:b,.78+.36*t);
          if(j&&i>-1)idx.push(k-4,k-3,k,k-4,k,k-1);
        }
      }
    }
    function sicak(x,y,z,w,b){
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        yap(x,y,z,a,w,.39*w,w*(.43+.19*sin(4*j)),.17*w,b,j%2?krem:kehribar,0,4);
      }
      ova(x,y+.41*w,z,.46*w,.52*w,.46*w,kehribar,sari,7);
    }
    function ot(x,y,z,w,ren=deniz){
      for(let j=0;j<7;j++){
        const a=2.4*j;
        yap(x,y,z,a,w*(1-.11*j),w*.24,w*(.48+.61*pow(sin(a*3),2)),w*.19,ren,j%2?cam:yesil,0,3);
      }
    }
    // Kundura biçimli küçük kum taşları, gölge, çatlak ve saçaklar.
    function kumtas(x,y,z,w,h,b){
      halka(x,y,z,[[-1.45*h,.88*w,al],[-.2*h,1.19*w,tar],[0,w,kizil],[.57*h,.92*w,b],
        [.72*h,.84*w,kum],[.91*h,.65*w,b],[h,.05*w,kum]],7,.18);
    }
    // Kulakları rüzgârı izleyen minik çöl fareleri. Yumuşak kumda
    // çökmesin diye çubuklarla ve kuru yapraklarla örülmüş yuva ağzı.
    const fareler=[];
    function yuva(m,d,boy,geriye,tur){
      const b=tur===0?0xd96b2d:tur===1?0xdd8844:0xd26247,u=tur===0?0xffb24a:tur===1?0xffc458:0xfdae68;
      halka(0,0,0,[[-2.81,1.91,al],[-.59,2.18,tar],[.19,2.06,kil],[.48,1.84,kum],
        [.81,1.45,tar],[1.32,1.33,al],[1.18,.983,gece],[1.03,.13,gece]],12,.12);
      for(let j=0;j<13;j++){
        const a=j*TAU/13,d=1.84+.19*cos(j*2.46);
        kumtas(d*sin(a),-.18,d*cos(a),.47+.27*pow(cos(2.4*j),2),.54+.32*cos(a*6),j%2?kil:kehribar);
        if(j%2===0)ot(1.91*sin(a),.38,1.91*cos(a),.711);
      }
      for(let i=0;i<8;i++){
        const w=1.34+.04*i;
        for(let j=0;j<12;j++){
          const a=j*PI/6+i*.39,c=a+.552,h=.59+.087*i;
          cubuk(w*sin(a),h+.076*sin(5*a+i),w*cos(a),w*sin(c),h+.076*sin(5*c+i),w*cos(c),
            .076,.059,[0xa3541f,0xdf8b2f,0x8e4221,0xfcc662][i%4],i%3?tar:kum,5);
        }
      }
      for(let i=0;i<23;i++){
        const a=TAU*i/23,l=.83+.33*sin(i*1.58),X=1.57*sin(a),Z=1.57*cos(a);
        yap(X,.59,Z,PI/2-a,l*.61,.29,l*.68,.31,i%2?tar:0xc75321,i%3?kum:krem,0,4);
        cubuk(X,1.07,Z,1.42*sin(a+.79),1.23+.13*cos(a*4),1.42*cos(a+.79),.093,.067,tar,kum,5);
        if(i%4===2){
          ot(X*1.11,.72,Z*1.11,.66);
          sicak(X*1.13,1.09,Z*1.13,.45,i%8===2?tomur:gunes);
        }
      }
      const s=Math.sign(d),o=yer('Kum yuvası',m,d,pc?82:61,(geriye?PI:0)+(geriye?1:-1)*s*.71,boy,-.27);
      const gov=new T.Group();o.add(gov);
      ova(0,0,0,.824,1.206,.742,b,u,14);
      ova(0,-.049,.34,.69,1.07,.49,krem,ak,12);
      for(const a of [-1,1]){
        ova(.662*a,-.267,.653,.226,.383,.293,b,u,10,-a*.481);
        ova(.598*a,-.413,.794,.214,.266,.207,u,krem,9,-a*.48);
        for(let j=-1;j<=1;j++)ova(a*.617+.11*j,-.47+.061*abs(j),.957,.062,.135,.061,krem,ak,6);
      }
      aktar('Tombul patiler',gov);
      // İki tüylü yanak, bıyık uçlarının altına doğru yayılıyor.
      ova(0,.023,0,1.031,.966,.853,b,u,18);
      for(const a of [-1,1]){
        ova(a*.547,-.285,.423,.552,.422,.422,u,krem,12);
        ova(.364*a,.152,.674,.359,.417,.191,b,u,12,a*.073);
        ova(a*.446,.602,.523,.231,.073,.082,tar,tar,9,-a*.154);
        ova(a*.796,-.243,.754,.195,.122,.081,ates,0xff9a82,8);
        for(let j=0;j<2;j++)cubuk(a*.62,-.331-j*.09,.819,a*1.26,-.275-.26*j,.958,.021,.008,tar,tar,4);
      }
      ova(0,-.296,.745,.525,.312,.32,krem,ak,12);
      ova(0,-.146,1.029,.211,.139,.118,gece,al,10);
      ova(-.053,-.106,1.137,.059,.032,.024,krem,ak);
      for(let j=0;j<3;j++)ova(.22*(j-1),.914,.022,.161,.294-.096*abs(j-1),.151,b,u,7,.32*(j-1));
      const bas=aktar('Kum faresinin bıyıkları',gov);bas.position.set(0,.892,.166);
      for(const s of [-1,1]){
        ova(s*.41,.02,.754,.302,.349,.21,gece,gece,14);
        ova(s*.36,-.102,.864,.224,.19,.113,0x9a5734,0x513345,10);
        ova(s*.355,.044,.84,.209,.274,.143,gece,gece,12);
        ova(s*.368-.086,.159,.934,.108,.116,.072,ak,0xffffff,9);
        ova(s*.459,-.083,.969,.045,.051,.021,krem,ak,7);
      }
      const goz=aktar('Kum faresinin gözleri',bas);goz.position.y=.143;
      const kulak=[];
      for(const s of [-1,1]){
        ova(0,.531,0,.346,.821,.211,b,u,12);
        ova(0,.588,.118,.263,.688,.112,al,ates,12);
        ova(0,.516,.174,.198,.542,.075,0xff957e,0xffc1a4,10);
        const e=aktar('Yelpaze kulak',bas);e.position.set(s*.632,.611,-.128);kulak.push(e);
      }
      // Gülümseyen ağız ve iki küçük ön diş.
      ova(0,-.478,.975,.233,.131,.096,gece,al,10);
      for(const a of [-1,1])ova(a*.066,-.478,1.064,.061,.102,.041,ak,ak);
      const agiz=aktar('İki diş',bas);
      fareler.push({o,m,gov,bas,goz,kulak,agiz});
    }
    yuva(87,-8.23,1.04,true,0);
    yuva(149,-7.77,.878,false,1);
    yuva(898,-8.13,1.08,false,0);


    // Kayanın ön yüzü için tek atlas. Mineral katmanlar, kırık köşeler ve
    // tüm çizimler başlangıçta üretilir. Çizgiler çocuk uzaktan da seçebilsin diye kalın.
    function resimler(){
      const c=document.createElement('canvas'),K=pc?768:512;c.width=c.height=2*K;
      const q=c.getContext('2d'),ink='#663032',bej='#ffe2a0',altin='#ffbe45',nar='#b84223',akik='#14645d';
      const toz=DV.rasgele(73186);
      function çiz(d,f,u=ink,w=8){
        const p=new Path2D(d);if(f){q.fillStyle=f;q.fill(p)}if(w){q.strokeStyle=u;q.lineWidth=w;q.stroke(p)}
      }
      function da(x,y,r,b,h=r,a=0){q.fillStyle=b;q.beginPath();q.ellipse(x,y,r,h,a,0,TAU);q.fill()}
      function güneş(x,y,w){
        q.save();q.translate(x,y);q.scale(w,w);
        da(0,0,49,ink);da(0,0,40,altin);da(0,0,23,bej);
        for(let j=0;j<12;j++){q.rotate(PI/6);çiz('M-7 53L0 73L7 53Z',j%2?nar:altin,ink,4)}
        q.restore();
      }
      function göz(x,y){
        da(x,y,14,bej);da(x+3,y+1,9,ink);da(x,y-1,3.2,'#fff4be');
      }
      function çöl(){
        çiz('M-192 116Q-123 98 -44 115T166 111',null,nar,12);
        çiz('M-166 132Q-104 114 -45 131T156 128',null,bej,6);
        for(let x=-121;x<143;x+=32)da(x,145+5*sin(x*.031),4.6,ink);
      }
      function ayak(x,y,a,w,b){
        q.save();q.translate(x,y);q.rotate(a);q.scale(w,w);da(0,9,14,b,11);
        for(let j=-1;j<=1;j++)da(j*14,-12+abs(j)*6,6,b,11,j*.48);
        q.restore();
      }
      function minik(x,y,w,b){
        q.save();q.translate(x,y);q.scale(w,w);
        çiz('M-36 -18Q-6 -39 12 -60Q2 -111 50 -112Q103 -117 106 -85Q131 -70 103 -57Q83 -50 59 -53Q58 -14 20 5L15 27L31 32L35 42L6 43L-9 14L-25 40L-46 43L-56 39L-42 31L-42 9Q-103 9 -130 -28Q-78 -4 -36 -18Z',b,ink,8);
        çiz('M63 -70Q84 -61 104 -73',null,ink,5);
        da(98,-84,4,ink);göz(49,-85);
        çiz('M35 -26L73 -18L69 -8',null,ink,7);
        for(let i=0;i<4;i++)da(-42+14*i,-5-5*i,5,bej);
        q.restore();
      }
      for(let i=0;i<4;i++){
        q.save();q.translate((.5+i%2)*K,(.5+(i>>1))*K);q.scale(K/512,K/512);
        q.beginPath();q.rect(-256,-256,512,512);q.clip();
        const ton=q.createRadialGradient(-23,-27,38,0,0,271);
        ton.addColorStop(0,'#ffd47e');ton.addColorStop(.67,'#ffab49');ton.addColorStop(1,'#c05021');
        q.fillStyle=ton;q.fillRect(-256,-256,512,512);
        q.lineCap=q.lineJoin='round';
        for(let j=0;j<30;j++){
          const H=j*19-260;
          q.globalAlpha=.07+.09*toz();
          çiz('M-260 '+H+' q108 -27 199 3 t333 -5',null,j%3?nar:bej,3+12*toz());
        }
        q.globalAlpha=1;
        for(let j=0;j<50;j++){
          const a=j*TAU/50,r=207+5*sin(a*3);
          da(r*sin(a),r*cos(a),j%5===0?5.2:3,j%5===0?ink:bej,j%5===0?11:4.5,-a);
        }
        çöl();
        if(i===0){
          güneş(96,-116,.77);
          çiz('M-123 8Q-125 -149 -52 -137Q-4 -143 30 -41L34 14Z',nar,ink,10);
          for(let j=-3;j<=3;j++)çiz('M-46 0L'+(-56+j*19)+' '+(-128+j*j*7),null,j%2?altin:bej,6);
          çiz('M-186 -12Q-149 18 -104 3Q-54 -33 9 -21L48 -43Q51 -76 90 -57Q99 -40 155 -39Q187 -49 173 -19Q134 6 85 -2L50 39L20 55L24 88L41 96L39 106L-4 106L-13 61L-45 64L-63 94L-52 101L-96 99L-88 49Q-154 37 -186 -12Z',akik,ink,9);
          çiz('M-117 26 Q-84 37 -32 38 Q26 34 62 -3',null,bej,10);
          çiz('M103 -23Q119 -10 164 -24',null,ink,7);
          çiz('M32 22L78 41L87 59',null,ink,9);
          for(let j=0;j<6;j++)da(-98+j*19,12-12*sin(j*.55),5,altin);
          göz(71,-38);da(159,-30,4,ink);
        }else if(i===1){
          for(let j=0;j<3;j++)minik(-111+j*103,49,.55+.042*j,[nar,akik,altin][j]);
          q.save();q.translate(0,-76);q.rotate(-.12);
          çiz('M0 -21Q-51 -51 -58 -5Q-66 24 -28 48L4 46Q48 61 58 -2Q58 -40 0 -21Z',nar,ink,8);
          çiz('M0 -24L-11 -67',null,ink,9);çiz('M-6 -48 Q1 -92 43 -87 Q44 -51 -6 -48Z',akik,ink,6);
          da(-35,3,6,bej,13,.47);q.restore();
          for(let j=0;j<4;j++)ayak(-148+j*91,-55-31*sin(j),.41,.81,ink);
        }else if(i===2){
          güneş(-98,-107,.53);
          çiz('M-132 17Q-123 -110 -50 -10Q-98 117 -135 39Z',bej,ink,7);
          çiz('M48 11Q103 -138 144 6Q161 103 63 62Z',bej,ink,7);
          minik(-14,0,1.12,akik);
          çiz('M-87 -9L-66 9L-34 -11L-5 16L25 -8L53 19L85 -3Q87 108 -4 102Q-90 96 -87 -9Z',bej,ink,8);
          for(let j=-1;j<2;j++)da(j*47,56-12*j*j,10,nar);
        }else{
          güneş(-65,-108,.77);
          çiz('M-182 -5Q-110 25 -49 -19Q-16 -42 38 -12Q49 -63 47 -125Q35 -163 74 -161L103 -155Q144 -130 114 -118L83 -119Q100 16 52 55L47 98L20 99L15 62L-42 58L-51 98L-79 96L-76 39Q-128 37 -182 -5Z',nar,ink,9);
          çiz('M-94 18Q-52 42 1 38Q80 46 65 -96',null,bej,9);
          for(let j=-3;j<4;j++)da(-22+j*15,7-12*cos(j*.52),5,altin);
          göz(71,-138);
          minik(109,77,.47,akik);
        }
        for(let j=0;j<2400;j++){
          q.globalAlpha=.12+.17*toz();da(510*toz()-255,510*toz()-255,.3+2*toz(),toz()>.4?bej:ink,.25+toz(),-.24);
        }
        q.restore();
      }
      const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
      const mal=new T.MeshLambertMaterial({map:tx,side:T.DoubleSide});
      DV.goruntu.hazirla(mal,{cizgi:1,lekesiz:true,tarama:false});
      return mal;
    }
    const duvar=resimler();
    function duvarResmi(m,d,no,a,boy){
      // Yüzeyi çanak gibi aşınmış, düzensiz kenarlı kumtaşı.
      const N=pc?46:31;
      const r=(u)=>1+.042*cos(u*4+.3)+.064*sin(u*3+no)+.039*cos(5*u+no);
      function profil(R,z,b,son){
        for(let j=0;j<N;j++){
          const a=j*TAU/N,k=v(3.53*R*cos(a)*r(a),2.87+3.32*R*sin(a)*r(a),z+.184*cos(3*a)*R,b,.94+.19*sin(4*a));
          if(!son)bag(k,j,N);
        }
      }
      for(const [i,[R,z,b]] of [[.001,-2.42,kum],[.41,-2.39,kil],[.71,-2.22,kizil],[.78,-2.03,tar],[.89,-1.94,kil],[.94,-1.66,kum],[1.02,-1.56,tar],[1.11,-1.16,kil],[1.19,-.16,kil],[1.14,.25,kum],[1.09,.31,tar],[1.04,.51,kil],[1.03,.61,kum],[1,.64,tar]].entries())profil(R,z,b,!i);
      const taban=Y.yukseklik(Y.egri(m)+d,-m);
      for(let j=0;j<10;j++){
        const u=j*.33+3.18,x=3.27*cos(u),z=1.19-.65*sin(u);
        const X=Y.egri(m)+d+boy*(x*cos(a)+z*sin(a)),Z=-m+boy*(z*cos(a)-x*sin(a));
        const h=(Y.yukseklik(X,Z)-taban+(no===2?1.362:.573))/boy;
        kumtas(x,h-.23,z,.877,.98+.41*cos(4*u),j%2?kil:kum);
        if(j%3===1)ot(x,h+.24,z+.72,.9);
        if(j%2){
          ot(x+.23,h+.06,z+.39,.81,lac);
          kumtas(x+.216,h-.19,z+.674,.45,.54,kum);
        }
      }
      // Arka yüz, tabakalı taş ve aşınmış yuvalar.
      for(let i=0;i<3;i++){
        const x=(i-1)*1.63;
        kumtas(x,-.31,-1.81,1.19+.21*abs(i-1),i===1?4.93:3.79,kil);
        for(let j=0;j<3;j++){
          const a=-2+.32*cos(x*3+j);
          ova(x+.44*sin(j),1.32+.49*j,-2.76,.35,.21,.15,al,tar,7);
          yap(x,1.87,a-.61,4.19+j*.234,1.19,.24,1.82-j*.34,.93,tar,kum);
        }
      }
      for(const s of [-1,1]){
        halka(s*2.29,.04,-1.21,[[-2,1.66,tar],[1.9,1.26,kil],[2.32,1.31,al],[3,1.04,kizil],
          [3.71,1.11,kum],[4.31,.92,kil],[4.42,.21,kehribar]],8,.15);
        ot(s*1.68,2.03,-2.59,1.34);
        ot(s*2,3.34,-1.69,1.54);
      }
      for(let i=0;i<4;i++)yumak(-1.46+1.11*i,1.26+.26*sin(i),-2.6,1.16-.22*cos(i),i%2?tomur:kehribar);
      const o=yer('Resimli kumtaşı',m,d,pc?128:93,a,boy,no===2?-1.362:-.573),uv=[];
      for(let i=0;i<=6;i++){
        const q=1-i/6;
        profil(q,.644+.07*q*q,ak,!i);
        for(let j=0;j<N;j++){
          const a=j*TAU/N;
          uv.push((no%2+.5+.49*q*cos(a))*.5,1-((no>>1)+.5-.49*q*sin(a))*.5);
        }
      }
      const res=aktar('Kök boyası',o,duvar);
      res.geometry.deleteAttribute('color');
      res.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    duvarResmi(57.62,12.73,0,PI+.61,1.19);
    duvarResmi(134,11.24,1,PI+.66,1.22);
    duvarResmi(170,-10.63,0,.87,1.16);
    duvarResmi(916.5,9.711,2,-.562,.885);
    duvarResmi(1002.47,10.699,3,PI+.68,1.016);
    duvarResmi(1120.3,10.52,3,-.561,.92);

    // Küre kaktüsü: dilimler, güneşe dönük sarı tüy kümeleri ve
    // tomurcuklar aynı yüzeyde. Parmak uçlarındaki noktalar diken yerine yumuşak.
    function yumak(x,y,z,w,b){
      const n=pc?32:20,H=pc?8:6;
      for(let i=0;i<=H;i++){
        const a=-1.56+3.12*i/H;
        for(let j=0;j<n;j++){
          const t=TAU*j/n,l=w*(j%2?.87:1)*cos(a);
          const k=v(x+l*cos(t),y+w*sin(a),z+l*sin(t),i===H?yesil:j%2?lac:cam,.84+.34*sin(a));
          if(i)bag(k,j,n);
        }
      }
      for(let i=2;i<H;i++){
        const a=-1.56+3.12*i/H;
        for(let j=0;j<n;j+=2){
          const u=TAU*j/n,L=w*cos(a),X=x+L*cos(u),Y=y+w*sin(a),Z=z+L*sin(u);
          const k=v(X+cos(u)*w*.048,Y,Z+sin(u)*w*.048,krem);
          for(const [p,q] of [[0,.082],[.058,0],[0,-.072],[-.058,0]])v(X+w*p*sin(u),Y+w*q,Z-w*p*cos(u),gunes);
          idx.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4,k,k+4,k+1);
        }
      }
      for(let j=-1;j<2;j++){
        const X=x+w*.369*j,Z=z+w*.171*j*j,Y=y+w*(.98-.1*j*j);
        ova(X,Y,Z,.18*w,.38*w,.176*w,guvez,b,7,-.35*j);
        if(j===0)sicak(X,Y+.22*w,Z,.475*w,b);
      }
    }
    // Ayrı bitki kümelerini tek toprak parçası gibi çiz. Önce çevredeki
    // taşları, sonra bir ana bitkiyi yerleştir, tümünü birlikte taşı.
    function tasima(ilki,m,d,a){
      const c=cos(a),s=sin(a),x=Y.egri(m)+d,h=Y.yukseklik(x,-m);
      for(let j=ilki;j<p.length;j+=3){
        const X=p[j],Z=p[j+2];
        p[j]=x+c*X+s*Z;p[j+1]+=h;p[j+2]=-m+c*Z-s*X;
      }
    }
    function serit(ad,m,R){
      const o=aktar(ad);bolge.push({o,m,R:R*(pc?1.47:1),boy:1,sabit:true});return o;
    }
    function bahar(m,d,w,b){
      const k=p.length;
      kumtas(.24*w,-.13,0,w*1.11,.47*w,kil);
      yumak(0,.97*w,0,w,b);
      yumak(-.78*w,.43*w,.41*w,w*.61,tomur);
      for(let j=0;j<4;j++){
        const a=1.62*j,X=cos(a)*w,Z=sin(a)*w;
        ot(X,.03,Z,.65*w);
        if(j%2===0)sicak(X,.36*w,Z,.34*w,b);
      }
      tasima(k,m,d,m);
    }
    for(const [m,d,w] of [[16,-8.4,.91],[31,11.31,1.02],[48,-7.67,1.37],[45,11.19,.94],
      [96,8.13,1.149],[99,-7.66,1.12],[118,8.12,1.39],[126,-7.46,.99],[159,7.91,1.26],[178,-7.6,.83],[202,8.77,.88]]){
      bahar(m,d,w,m%2?guvez:tomur);
      if(m===99||m===202)serit('Yuvarlak kaktüs bahçeleri',m-43,113);
    }

    // Sörf yamacı. Üç kanatlı tohumlar iri kapçıklarda saklıdır.
    // Feza geçerken yukarı kalkarlar, alçaldıklarında çanağa yeniden otururlar.
    // İnce kanatların ön kenarı serttir. Arkası bükülüp saydam bir zar gibi incelir.
    function kanat(a,w,l,b,u,s=0){
      const M=pc?16:10,K=pc?8:5,A=cos(a),B=sin(a),kenar=[];
      for(let i=0;i<=M;i++){
        const t=i/M,L=t*l,W=w*pow(max(0,sin(t*PI)),.58)*(.59+.85*t);
        const iz=.33*w*sin(t*PI)+s*t*t;
        for(let j=0;j<=K;j++){
          const k=j/K*2-1,D=iz+W*k,h=.43*l*t+.41*w*sin(t*PI)+k*W*(.21+.43*t)-.099*cos(i*.8)*k;
          const q=v(A*L-D*B,h,B*L+D*A,j===0||i===M?u:j===1?b:j===K?krem:i%4===2?u:b,.84+.22*t+.16*k);
          if(j&&i)idx.push(kenar[j-1],kenar[j],q,kenar[j-1],q,q-1);
          if(j)kenar[j-1]=q-1;if(j===K)kenar[j]=q;
        }
        if(i>0&&i<M&&i%3===1){
          const D1=iz+W*.88,D2=iz-W*.86,h=.43*l*t+.41*w*sin(t*PI);
          // Sapa yaklaştıkça kalınlaşan damarlar.
          const z0=k=>h+k*W*(.21+.43*t)-.099*cos(i*.8)*k+.014;
          const k=v(A*L-B*D1,z0(.88),B*L+A*D1,krem);
          v(A*L-B*D2,z0(-.86),B*L+A*D2,u);v(A*(L+.067)-B*D2,z0(-.86),B*(L+.067)+A*D2,krem);
          idx.push(k,k+1,k+2);
        }
      }
    }
    function pervane(m,d,w,tur){
      const s=Math.sign(d),h=2.96+.47*sin(m),b=[0x196db9,0xbf2d63,0x17847d][tur],u=[0x85ebeb,0xffb647,0x89eca4][tur];
      kumtas(0,-.68,0,1.31,.94,kil);
      for(let i=0;i<6;i++){
        const a=i*1.047,x=1.17*cos(a),z=1.17*sin(a);
        kumtas(x,-.43,z,.383+.177*sin(i),.61+.24*sin(i),kum);
        if(i%2)ot(x,-.04,z,.71,deniz);
      }
      // Demetlerden çıkan bir metre uzunluğundaki kılıç yapraklar.
      for(let j=0;j<17;j++){
        const a=2.39*j,k=j/16;
        yap(0,.07,0,a,1.94-1.42*k,.427-.21*k,.62+1.42*k,.69-.2*k,j<6?lac:deniz,j<9?cam:0xc1db5e,.23*cos(j*.89));
      }
      // Nervürlü sap ve ters dönmüş kuru çanaklar.
      halka(0,0,0,[[0,.39,lac],[1.26,.24,deniz,.24,.38*s],[h-.88,.163,tar],[h-.59,.186,kum],[h-.32,.47,tar],
        [h-.06,.556,kehribar],[h,.244,krem],[h+.02,.001,tar]],9);
      for(let j=0;j<7;j++){
        const a=j*TAU/7;
        yap(0,h-.62,0,a,1.02,.414,.64,.24,j%2?kil:al,kehribar);
        if(j%2===0){
          const x=.97*cos(a),z=.97*sin(a);
          ova(x,h-.17,z,.147,.33,.16,tar,kum,7);
        }
      }
      for(const a of [-1,1]){
        const z=a*1.19;
        cubuk(.15,.27,z,.29*s,1.82,z+.23,.106,.052,tar,kehribar);
        ova(.29*s,1.79,z+.23,.39,.68,.395,kizil,kehribar,9,.32*a);
        for(let j=0;j<5;j++)yap(.29*s,1.41,z+.23,j*1.26,.529,.17,.89,.12,tar,sari);
      }
      const o=yer('Rüzgâr bahçesi',m,d,pc?102:79,-.16*s,w,-.24);
      for(let j=0;j<3;j++){
        const a=TAU*j/3;
        kanat(a,.486,2.24,b,u,-.63);
        cubuk(0,.16,0,1.61*cos(a),.915,1.61*sin(a),.084,.024,tar,kehribar);
        ova(.42*cos(a),.066,.42*sin(a),.21,.312,.186,b,u,7);
      }
      ova(0,.06,0,.487,.533,.467,tar,kehribar,10);
      ova(0,.416,0,.384,.282,.391,kehribar,sari,9);
      const don=aktar('Üç kanatlı tohum',o);
      hareket.push({m,o,f(t,k){
        const akim=S(-17,-4,k)*(1-S(4,14,k)),a=t*1.67+m;
        const c=1-S(23,51,abs(k));don.visible=c>.01;
        don.rotation.set(.17*sin(a)+.31*s,-t*1.74+S(-17,14,k)*10,.13*cos(a*.65)+.076*s,'ZXY');
        don.position.set(.346*s*akim,h+.219+(.167+.082*sin(a*1.7))*c+akim*(1.41+.46*sin(a)),.73*akim);
        don.scale.setScalar(.31+.69*c);
      }});
    }
    for(const [m,d,w,j] of [[221,-8.71,1.08,0],[249,8.28,.93,1],[263,-8.31,1.12,2],
      [281,8.68,.86,0],[307,-8.12,1.18,1],[326,9.24,1.11,0],[350,-9.63,1.28,2]])
      pervane(m,d,w,j);

    // Çöl gülü taşları. Rüzgârın aşındırdığı alçıtaşı yaprakları eğik,
    // içteki kalın tabaka koyu, dıştaki saydam kenara yakın damarlar açık.
    function gulTasi(x,y,z,a,e,w,h,b){
      const A=cos(a),B=sin(a),M=pc?21:15;
      for(let i=0;i<=M;i++){
        const t=i/M,W=(.46+.55*sin(PI*t*.86))*(1-.94*S(.86,1,t));
        const k=e*t*h,h0=y+h*t;
        for(let j=0;j<12;j++){
          const g=j*PI/6,f=W*w;
          const X=f*sin(g)+k,Z=f*.38*cos(g),H=h0+f*(.31*sin(g)+.29*cos(g));
          const b0=i===M?krem:i===M-1?kum:i===M-2?b:i===M-3?kehribar:i===M-5?0x9e4829:i===M-6?kum:i<4?al:j%6===3?tar:b;
          const q=v(x+X*A-Z*B,H,z+X*B+Z*A,b0,.93+.14*sin(i*1.38)+.11*cos(g));
          if(i)bag(q,j,12);
        }
      }
    }
    function gultepe(m,d,w,egim){
      const s=Math.sign(d);
      for(let i=0;i<10;i++){
        const a=i*2.4,l=i<3?7.81-.94*i:4.76+.97*sin(3.1*i);
        gulTasi(2.38*cos(a),-1.04,2.38*sin(a),a,.14+.106*i,1.31+.369*sin(i*4),l,i%3?0xe96c3d:0xff9652);
      }
      for(let j=0;j<6;j++){
        const a=j*.97;
        kumtas(3.16*cos(a),-.43,3.16*sin(a),1.21,1.34,kil);
      }
      yer('Çöl gülü kayaları',m,d,147,egim,w,-1.26);
    }
    gultepe(266,-16.8,1.36,.47);
    gultepe(296,14.52,1.13,.71);
    gultepe(365,-16.94,1.28,-.47);
    // Şeritler ve küçük tomurcuklar, esintiyle yatmış tüylü kuru başaklar.
    const ince=mat.clone();DV.goruntu.hazirla(ince,{cizgi:0,bitki:.26,lekesiz:true,tarama:false,sis:1});
    function basak(m,d,w,tip){
      const k=p.length,a=.71*sin(m);
      for(let j=0;j<11;j++){
        const X=cos(j*2.4)*w*.49,Z=sin(j*2.4)*w*.49;
        const A=j*2.47,H=w*(.41+.88*pow(cos(A*6),2));
        const dx=w*(.43+.21*sin(A)),dz=w*.41*cos(A);
        const b=tip===1?0xc96a2a:0xd1893e,t=j%2?0xffbb4e:gunes;
        yap(X,-.36,Z,A,.63*w,.125*w,H,.31*w,b,tip===1?kehribar:kum,.162,3);
        if(j%2===0)continue;
        cubuk(X,-.35,Z,X+dx*.48,H*.72,Z+dz*.71,.024*w,.013*w,b,t,4);
        cubuk(X+dx*.48,H*.72,Z+dz*.71,X+dx,H,Z+dz,.062*w,.114*w,b,t,5);
        cubuk(X+dx,H,Z+dz,X+dx*1.47,H+.19*w,Z+dz*1.26,.114*w,.006,t,krem,5);
        for(let j=0;j<3;j++)yap(X+dx*.62,H*.81,Z+dz*.81,.71*j,.44*w,.056*w,(.31+.09*j)*w,.051*w,b,kum,0,2);
      }
      tasima(k,m,d,a);
    }
    for(let j=0;j<2;j++){
      for(const s of [-1,1])for(let m=213+j*77;m<289+j*77;m+=ar(4.7,7.6)){
        const d=s*ar(6.83,8.32);
        basak(m,d,ar(.51,1.08),0);
        if(r()>.56)basak(m+.89,d-.19*s,ar(.38,.73),1);
      }
      serit('Kum sümbülleri',252+j*77,114).material=ince;
    }

    // Hortumların bıraktığı taş çiçekler. Yuvarlak yontular tek yığında,
    // uzaktan bakıldığında güneşe dönmüş kuru ayçiçekleri gibi.
    // Dev çiçeğin boyası. fir: yaprakta (en, boy, 1), göbekte (x, z, 2). kok2: dipteki ikinci renk.
    const cicekMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    DV.goruntu.hazirla(cicekMat,{cizgi:1,sis:.91,lekesiz:true,tarama:false});
    cicekMat.onBeforeCompile=sh=>{
      sh.vertexShader='attribute vec3 fir,kok2;varying vec3 vFir,vKok2;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFir=fir;vKok2=kok2;');
      sh.fragmentShader='varying vec3 vFir,vKok2;\nfloat ks(float e,float v){float f=fwidth(v)*.7+1e-5;return smoothstep(e-f,e+f,v);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        if(vFir.z>.5&&vFir.z<1.5){
          float q=vFir.x,t=vFir.y,r=abs(q),uzak=smoothstep(14.,46.,length(vViewPosition));vec3 c=diffuseColor.rgb;
          // Işık alan yarı, gölgeli yarı; dipten uca dil dil uzanan ikinci renk.
          c*=mix(.80,1.10,ks(.02+.05*sin(t*9.),q));
          float dil=t+.10*sin(q*13.+1.)+.06*sin(q*29.)+.16*r;
          c=mix(c,vKok2,1.-ks(.52,dil));c=mix(c,vKok2*vec3(1.,.72,.50),1.-ks(.26,dil+.05*sin(q*21.)));
          c=mix(c,min(c*1.28+.05,vec3(1.)),ks(.80,t+.05*sin(q*11.))*(1.-ks(.80,r)));
          // Damarlar: ortada bir, yanlarda uca doğru kaybolan ikişer çizgi.
          float dm=1.-ks(.030*(1.-t*.7),r);
          dm=max(dm,(1.-ks(.018,abs(r-.34-.10*t)))*(1.-ks(.74,t)));dm=max(dm,(1.-ks(.014,abs(r-.64-.06*t)))*(1.-ks(.56,t)));
          c=mix(c,c*vec3(.52,.40,.50),dm*.75*(1.-uzak));
          c=mix(c,c*vec3(.36,.24,.34),ks(.93,max(r,t*.985))*(1.-.6*uzak));
          diffuseColor.rgb=c;
        }else if(vFir.z>1.5){
          // Göbek: ayçiçeği gibi iki yöne dönen tohum dizileri.
          vec2 p=vFir.xy;float r=length(p),a=atan(p.y,p.x)/6.28318,l=log(max(r,.03));
          vec2 g=vec2(a*13.+l*3.4,a*21.-l*5.4),h=fract(g)-.5;float dd=length(h*vec2(1.,1.05));
          vec3 zem=mix(vec3(.62,.21,.03),vec3(.36,.09,.03),ks(.72,r+.03*sin(a*62.))),toh=mix(vec3(1.35,.86,.12),vec3(1.2,.50,.05),ks(.55,r+.04*sin(a*44.)));
          vec3 c=mix(toh,zem,ks(.45,dd));c=mix(c,vec3(1.,.90,.50),(1.-ks(.15,length(h-vec2(-.10,.12))))*(1.-ks(.80,r)));
          c=mix(c,vec3(1.,.80,.26),1.-ks(.12,r));
          c=mix(c,vec3(.17,.04,.03),ks(.965,r));
          diffuseColor.rgb=c;
        }`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.26;');
    };
    cicekMat.customProgramCacheKey=()=>'devcicek45'+(pc?1:0);
    // Geniş, ucu yuvarlak, hafif çukur taç yaprağı.
    function cicekTac(x,y,z,a,l,w,h,e,b,u,N=pc?11:8){
      const A=cos(a),B=sin(a),M=4;
      for(let j=0;j<=N;j++){
        const t=j/N,s=sin(t*PI),g=w*pow(Math.max(0,sin(PI*pow(t,1.35)*.96+.12)),.62)*(.34+.72*S(0,.55,t));
        for(let i=0;i<=M;i++){
          const q=i/M*2-1,o=g*q,r=l*(t-.055*q*q*S(.6,1,t)),D=y+h*t+e*s-.30*t*t*l*.35+.34*o*o/w;
          v(x+A*r+B*o,D,z+B*r-A*o,b);const n=p.length/3-1;fir[n]=[q,t,1];kok2[n]=u;
          if(j&&i)idx.push(n-M-2,n-M-1,n,n-M-2,n,n-1);
        }
      }
    }
    function gobek(y,w,h){
      const N=pc?7:5,M=pc?28:20;
      for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
        const f=i/N,a=TAU*j/M,r=sin(f*PI*.5),n=p.length/3;
        v(w*r*cos(a),y+h*cos(f*PI*.5)-.10*(1-f)*(1-f),w*r*sin(a),kehribar);fir[n]=[r*cos(a),r*sin(a),2];
        if(i&&j)idx.push(n-M-2,n-M-1,n,n-M-2,n,n-1);
      }
    }
    function ruzyuva(x,d,m,boy,tur){
      const b=[0xf44b24,0x9b4fce,0xd32a59][tur],u=[0xffb846,0xff88db,0xff854c][tur],koyu=[0xd9402a,0x6a35a8,0x9c1d55][tur];
      const s=Math.sign(d);
      for(let j=0;j<7;j++){
        const a=TAU*j/7,X=1.47*sin(a),Z=1.47*cos(a);
        ova(X,.15,Z,.621,.77-.227*cos(j*3),.646,tar,j%2?kil:kum,10);
        ova(X*1.18,-.064,Z*1.18,.447,.383,.387,kizil,kehribar,7);
        ot(X,.47,Z,.86);
        yap(.37*X,.56,.37*Z,PI*.5-a,1.18,.53,.89,.124,lac,cam);
        for(let q=0;q<2;q++){
          const a=j+q*2.36;
          cubuk(X,.4,Z,X+.33*sin(a),1.32,Z+.33*cos(a),.053,.031,tar,deniz);
          ova(X+.33*sin(a),1.32,Z+.33*cos(a),.131,.214,.129,b,u,7);
        }
      }
      halka(0,0,0,[[-2,1.68,kizil],[.41,1.74,tar],[.51,1.68,kum],[.69,1.59,kil],[1.19,1.16,kizil],
        [1.32,.89,tar],[1.48,.772,sari],[1.67,.635,kil],[1.92,.583,kum],[2,.01,krem]],12,.11);
      const o=yer('Taş çiçeklerin kökü',m,d,94,-s*.41,boy,-.12);
      // Tek eksen etrafında kayan iki ayrı yaprak çemberi.
      const cicek=new T.Group();o.add(cicek);
      for(let j=0;j<11;j++){
        const a=j*TAU/11;
        cicekTac(.2*cos(a+.28),-.1,.2*sin(a+.28),a+.28,2.12+.12*sin(j*2.3),.50,.30,.30,koyu,b);
        cicekTac(.2*cos(a),.02,.2*sin(a),a,1.92+.1*cos(j*3.1),.47,.44,.30,b,u);
      }
      const dis=aktar('Dış çember',cicek,cicekMat);
      for(let j=0;j<9;j++){
        const a=j*TAU/9;cicekTac(.1*cos(a),.12,.1*sin(a),a,1.38+.07*sin(j*2.7),.42,.60,.26,u,sari);
      }
      halka(0,0,0,[[-1.11,.267,tar],[-.69,.37,deniz],[0,.45,kil],[.391,.6,gunes]],12);
      gobek(.42,.80,.52);
      const ic=aktar('İç çember',cicek,cicekMat);
      for(let j=0;j<17;j++){
        const a=2.4*j,r=1.47+.62*sin(j*3),h=.5+.22*j;
        cicekTac(r*sin(a),h,r*cos(a),a*1.7,.52,.15,.16*sin(j*2),.12,j%2?b:u,j%2?u:krem,5);
      }
      const ucan=aktar('Rüzgârın kopardığı yapraklar',o,cicekMat);
      hareket.push({m,o,f(t,k,r){
        const a=x-r.m,n=S(-16,-9,a)*(1-S(-1,9,a)),kur=r['uc'+x];
        const v=kur?sin(PI*S(-2,12,-a)):0;
        const g=1-S(34,64,abs(k)),U=S(-12,3,a);
        cicek.position.set(-s*.097*sin(3*t+x),1.74+.187*sin(t+x)+.29*n+.64*v,.15);
        cicek.rotation.set(1.23+.108*sin(1.47*t+x)-.34*v,s*.114*sin(t),s*.24+.112*sin(1.89*t+x));
        dis.rotation.y=s*(.334*t+4.31*U+v*.51);ic.rotation.y=-s*(.48*t+6.7*U+v*1.41);
        ic.scale.setScalar(.92+.15*n+.11*v);ic.position.y=v*.189;
        ucan.visible=g>.04&&n+v>.081;ucan.scale.setScalar(g*(.53*n+.73*v));
        ucan.position.y=1.48+1.37*v;ucan.rotation.y=t*2.49+U*2.32;
      }});
    }
    ruzyuva(401,-8.35,407.2,1.074,0);
    ruzyuva(446,-8.54,455,1.16,1);
    ruzyuva(446,8.82,461,.74,0);
    ruzyuva(493,9.08,501,1.24,2);
    ruzyuva(493,-8.63,505,1.08,0);
    // Bükülmüş gövdeler ve meşale biçimli kuru sürgünler.
    function kurudal(m,d,w){
      const s=Math.sign(d),k=p.length;
      const A=4.38*w;
      halka(0,0,0,[[-1.83,.71,tar],[.246,.667,kizil],[A*.42,.393,tar,.29,.132],
        [A*.68,.23,al,.234,s*.62],[A,.151,tar,.149,s*.86]],8,.04);
      for(let i=-1;i<=1;i++){
        const X=i*.92*w+s*.77,H=A-.91*w*abs(i);
        cubuk(.54*s,A*.61,0,X,H,.52*i,.178*w,.107*w,tar,kum);
        for(let j=0;j<11;j++){
          const a=j*2.4;
          yap(X,H,i*.52,a,w*(1.36-j*.074),w*.279,w*(j*.147-.44),w*.54,j>5?deniz:lac,j>4?cam:yesil,0,4);
        }
        for(let j=0;j<4;j++)ova(X+.164*cos(j*2.6),H+w*(.43+.28*j),i*.52+.12*sin(j*2.6),.264*w,.43*w,.26*w,kil,gunes,7,j*.14);
      }
      for(let j=0;j<8;j++){
        const a=j*2.4;
        yap(0,.083,0,a,w*(1.66-j*.097),w*.39,w*(j*.22+.27),w*.48,deniz,yesil);
      }
      tasima(k,m,d,-.42*s);
    }
    for(const [m,d,w] of [[380,-8.72,.86],[389,-8.92,1.16],[427,8.21,.81],[442,8.64,1.1],[470,-8.24,.87],[481,8.61,1.18],[518,-8.64,.96]]){
      kurudal(m,d,w);
      if(m===442||m===518)serit('Kum avizeleri',m-34,115);
    }

    // Çıkıntıda kök salan kaktüsün altında yumuşak, aşınmış katmanlar.
    const cesme=p.length;
    halka(0,0,0,[[-2,1.37,al],[.68,1.35,kil],[1.04,1.396,kum],[1.19,1.30,tar],
      [1.57,1.125,kil],[1.88,1.197,kum],[2.21,1.26,kil],[2.48,1.123,kizil],[2.54,.01,tar]],10,.081);
    for(let i=0;i<7;i++){
      const a=i*2.4,x=1.32*cos(a),z=1.32*sin(a);
      kumtas(x,-.136,z,.64,.86-.22*sin(a*2),kil);
      if(i%2)ot(.86*x,2.11,.86*z,.671);
    }
    tasima(cesme,394.3,-9.667,.91);
    serit('Kaktüs çıkıntısı',394,81);
    // Kanyonun renk değiştiren gekoları. İlk karşılaşmada yeşim baş,
    // çıkışta günbatımına karışan tarçın lekeleri. Eldeki yapışkan
    // plakalar, kıvrılan kalın kuyruk, katlanan göz kapağı ve gerdan ayrı.
    const ten=mat.clone();
    DV.goruntu.hazirla(ten,{cizgi:1,deri:.42,kenar:.76,tarama:false,sis:.68});
    function boncuk(m,d,w,tur){
      const s=Math.sign(d),ana=tur?0xf46532:0x26c1b4,koyu=tur?0xad3b48:0x145597,
        benek=tur?0x992f62:0x3862b5,acik=tur?0xffb144:0xb0e45a,beyaz=0xfff2ca;
      kumtas(0,-.46,0,2.13,1.38,0xb34a38);
      halka(0,0,0,[[-.21,1.81,tar],[.42,1.97,al],[.84,1.68,kil],[1,1.71,0x773558],
        [1.11,1.74,0xf58369],[1.24,1.683,kum],[1.38,1.47,kizil],[1.45,.006,tar]],11,.043);
      for(let j=0;j<12;j++){
        const a=j*TAU/12,l=1.81+.19*sin(a*3),x=l*cos(a),z=l*sin(a);
        kumtas(x,-.13,z,.539,.63+.297*sin(a*5),j%3?kil:kum);
        if(j%2===1){
          for(let i=0;i<5;i++){
            const u=i*TAU/5;
            yap(x,.4,z,u,.39,.189,.37+.14*sin(i),.098,lac,j%2?cam:lila);
          }
          sicak(x,.84,z,.328,krem);
        }
      }
      const o=yer('Güneşlenen geko',m,d,pc?82:65,-.62*s,w,-.143);
      const kertenkele=new T.Group();kertenkele.position.y=1.397;o.add(kertenkele);
      // Kuyrukta halkalar ve içe kıvrılan ince uç.
      let X=0,H=.34,Z=-.72,W=.365;
      for(let j=0;j<=23;j++){
        const t=j/23,a=t*5.82,R=1.05-.57*t;
        const x=s*(-1.16+R*cos(a)),y=1.23-R*cos(a-.06),z=-.873-R*sin(a);
        const w=.327*(1-t)+.057;
        const ton=j%5<2?koyu:j%5===3?acik:ana;
        cubuk(X,H,Z,x,y,z,W,w,ton,ton,8);
        if(j%2===1)ova(x,y,z,w,w,w,ton,ton,7);
        X=x;H=y;Z=z;W=w;
      }
      ova(0,.74,-.23,.765,.65,.956,koyu,ana,16,-s*.17);
      ova(.031*s,.79,.11,.661,.747,.808,acik,ana,16,-s*.17);
      ova(.07*s,.657,.479,.573,.61,.439,acik,beyaz,12);
      for(let j=-1;j<2;j++){
        const x=j*.21,h=.916+.182*abs(j);
        ova(x,h,.83,.053,.051,.054,acik,acik,6);
      }
      function patiler(a,x,y,z,l){
        for(let i=-1;i<3;i++){
          const d=i*.18-.079,X=x+a*(d+.21)*l,Z=z+(.54-.43*abs(d))*l;
          cubuk(x,y,z,X,y-.018,Z,.071*l,.053*l,ana,acik,6);
          ova(X,y-.016,Z,.093*l,.074*l,.122*l,ana,acik,7);
        }
      }
      for(const a of [-1,1]){
        ova(a*.639,.448,-.31,.435,.402,.526,koyu,ana,12,-a*.24);
        ova(.886*a,.164,-.099,.346,.203,.424,ana,acik,9);
        patiler(a,.893*a,.113,-.02,.81);
        for(let j=0;j<4;j++)ova(a*(.715+.12*sin(j)),.591+.14*sin(3*j),.048-.171*j,.097,.12,.085,benek,benek,7);
        if(a===s)continue;
        cubuk(a*.56,1,.163,a*.875,.569,.37,.219,.139,ana,acik,9);
        cubuk(a*.875,.569,.37,a*.694,.135,.76,.14,.167,ana,acik,9);
        ova(a*.694,.151,.761,.231,.143,.226,ana,acik,10);
        patiler(a,a*.695,.134,.807,.91);
      }
      aktar('Benekli sırt ve kuyruk',kertenkele,ten);
      ova(0,.067,0,.962,.711,.831,koyu,ana,20);
      ova(0,-.118,.491,.962,.512,.654,ana,ana,18);
      ova(0,-.283,.563,.882,.338,.592,acik,beyaz,18);
      for(const a of [-1,1]){
        ova(a*.547,.384,.381,.521,.553,.441,koyu,ana,14);
        ova(a*.514,.446,.606,.459,.496,.244,acik,acik,14);
        ova(a*.726,-.104,.911,.197,.112,.057,ates,0xff9877,9,.134*a);
        ova(a*.29,.083,1.102,.071,.056,.048,lac,gece,8);
        for(let j=0;j<4;j++){
          const x=.931+.032*sin(j*2);
          ova(a*x,-.074+.123*j,.621-j*.236,.086,.114,.089,benek,benek,6);
        }
      }
      for(let j=0;j<6;j++){
        const a=j*2.4;
        ova(.276*cos(a),.739-.078*abs(sin(a)),.163+.386*sin(a),.121,.064,.127,benek,acik,8);
      }
      // Son iki köşesi yukarı kıvrılan ağız.
      for(let j=0;j<=16;j++){
        const u=(j-8)/8,z=1.167-.207*u*u,k=p.length/3;
        v(.682*u,-.214+.112*u*u,z,gece);
        v(.682*u,-.461+.31*u*u,z-.003,gece);
        if(j)idx.push(k-2,k-1,k,k-1,k+1,k);
      }
      ova(-.036,-.387,1.174,.265,.077,.021,ates,0xff8b95,14);
      const bas=aktar('Kanyonun gülen yüzü',kertenkele,ten);
      for(const a of [-1,1]){
        const x=a*.509;
        ova(x,0,.678,.409,.447,.234,beyaz,ak,16);
        ova(x-a*.049,-.022,.805,.327,.377,.217,0x422440,gece,16);
        ova(x-a*.054,-.124,.905,.254,.213,.142,0x865132,0x523449,12);
        ova(x-a*.045,.025,.919,.237,.256,.133,0x201a33,0x271838,12);
        ova(x-a*.049-.107,.123,1.03,.113,.131,.057,ak,0xffffff,10);
        ova(x-a*.049+.094,-.124,1.051,.051,.062,.035,krem,krem,8);
      }
      const gozler=aktar('Boncuk gözler',bas,ten);gozler.position.y=.408;
      ova(0,0,0,.437,.353,.325,tur?al:guvez,tur?ates:0xff9948,14);
      for(let j=-2;j<=2;j++)ova(j*.127,-.03,.31-.032*j*j,.015,.185-.041*abs(j),.022,gunes,krem,7);
      const gerdan=aktar('Şişen gerdan',kertenkele,ten);
      gerdan.position.set(0,1.111,.863);
      ova(0,.206,0,.179,.331,.197,koyu,ana,9);
      cubuk(0,.318,0,0,.611,.04,.148,.1,ana,acik);
      ova(0,.692,.074,.231,.189,.12,ana,acik,11);
      for(let i=-2;i<=2;i++){
        const x=.169*i,y=1.094-.064*i*i;
        cubuk(x*.31,.69,.088,x,y,.116,.054,.036,ana,acik);
        ova(x,y,.116,.085,.087,.073,acik,krem,8);
      }
      const el=aktar('Gekonun selamı',kertenkele,ten);el.position.set(.571*s,.834,.423);
      hareket.push({m,o,f(t,k,r){
        const yak=1-S(5,26,abs(k)),duy=S(3,11,k)*(1-S(12,21,k));
        const a=t*3.78+m,w=sin(a),g=sin(a*.713);
        kertenkele.scale.y=.968+.048*w+.11*duy;
        bas.position.set(.081*s,1.55+.12*g+.126*duy,.43);
        bas.rotation.set(.058+.142*w*yak,-s*(.046+.866*(1-S(-1,12,k)))+.171*g,.144*g);
        gozler.scale.y=1-.962*pow(max(0,sin(t*2.18+m)),52);
        el.rotation.z=-s*(1.75-1.13*yak+.43*sin(2.37*a)*yak);
        el.rotation.x=.39-.24*yak;
        gerdan.scale.setScalar(.61+.31*yak+.167*w);
      }});
    }
    boncuk(704,-8.47,1.133,0);
    boncuk(883,-8.41,1.09,1);

    // Dilimli, opak taş çiçeklerinin tırtıklı uçları ve
    // toprak dolu kenarları. Uzakta da okunabilen açık renkli omurga.
    function istiridye(m,d,w,kirec){
      const k=p.length;
      halka(0,0,0,[[-1.51,1.315*w,al],[.13*w,1.23*w,tar],[.32*w,1.11*w,kirec?kum:0xdb8197],
        [.46*w,.76*w,tar],[.53*w,.001,al]],10,.14);
      for(let i=0;i<12;i++){
        const a=i*2.4,b=.941+.175*sin(i*4)-.05*i,h=.61+.064*i;
        const A=cos(a),B=sin(a),ana=kirec?0xd65841:0x48438b,parla=kirec?0xffbd5e:0x78d7ce;
        for(let j=0;j<6;j++){
          const t=j/5,X=w*b*(.19+1.056*t),Y=w*h*(.28+.85*t),W=.468*w*pow(sin(PI*t),.64);
          for(let l=-2;l<3;l++){
            const k=v(A*X-B*W*l*.5,Y+(2-abs(l))*W*.21,B*X+A*W*l*.5,
              j===5||j===4&&abs(l)===2?krem:l===0?parla:ana,.67+t*.51);
            if(l>-2&&j)idx.push(k-6,k-5,k,k-6,k,k-1);
          }
        }
      }
      ova(0,1.01*w,0,.32*w,.33*w,.32*w,kirec?tomur:deniz,kirec?ates:cam,8);
      for(let i=0;i<7;i++){
        const a=i*2.4,x=1.21*cos(a)*w,z=1.21*sin(a)*w;
        kumtas(x,-.17,z,w*.426,w*(.343+.121*cos(i)),i%2?kil:kum);
        if(i%2===0)ot(x,.061,z,.46*w,kirec?deniz:lac);
      }
      tasima(k,m,d,m);
    }
    for(const [m,d,w] of [[689,7.26,.942],[699,7.96,1.06],[709,-7.44,.73],[715,7.86,1.13],
      [855,7.51,.87],[863,-7.34,.71],[877,7.817,1.17],[887,-7.63,.87],[896,7.62,.76],[907,-7.73,1.06],
      [917,7.437,.81],[922,-7.33,.77],[936,-7.08,.854],[938,7.06,.901],[948,8.37,1.39],[959,-7.76,.81],[972,7.61,1.11]]){
      istiridye(m,d,w,m>=896);
      if(m===715||m===896||m===972)serit('Opal çiçekleri',m-25,94);
    }
    // Kurak ovada su depolayan şişe gövdeler. Dipten yukarı çizgili kabuk,
    // kolların ucunda nar rengi çiçek kümeleri ve sarkık tüylü tohumlar.
    const govde=0x693544,kabuk=0xb25942,golge=0x6c203d;
    function tac(x,y,z,w,vurgulu){
      const d=vurgulu?0x963055:0x971c35,u=vurgulu?0xff617f:0xff542d;
      ova(x,y,z,w,.421*w,w*.91,golge,d,11);
      for(let i=0;i<8;i++){
        const a=i*2.4,l=i<6?.683:.29,X=x+cos(a)*w*l,Z=z+sin(a)*w*l;
        const H=y+(.19+.37*(1-l)+.131*sin(i*3.09+.94))*w,r=w*(.42+.15*cos(i*2.4));
        ova(X,H,Z,r,.67*r,.874*r,d,u,7);
        if(i%3!==1){
          for(let j=0;j<3;j++){
            const g=a+j*.317;
            yap(X,H,Z,g,.417*w,.178*w,(.51-.11*j)*w,.141*w,u,j?kehribar:kum,0,3);
          }
        }
      }
      for(let j=0;j<4;j++){
        const a=2.4*j,X=x+.807*w*sin(a),Z=z+.763*w*cos(a),H=y-w*(.49+.16*cos(j*1.5));
        cubuk(X,y,Z,X,H,Z,.026*w,.015*w,govde,al,4);
        ova(X,H,Z,.076*w,.172*w,.081*w,guvez,kehribar,6,sin(a)*.21);
      }
    }
    function sise(m,d,w,aci,tur,uzak){
      const u=tur?0x863640:0x8a4344;
      const n=pc?22:16;
      const profil=[[-3,1.91],[.09,1.76],[1.35,1.68],[2.93,1.45],[4.18,.91],[4.83,.72],[5.37,.67],[5.62,.1]];
      for(let i=0;i<profil.length;i++){
        const [h,l]=profil[i];
        for(let j=0;j<n;j++){
          const a=j*TAU/n,X=l*(.952+.094*sin(j*3.9)),b=j%2?u:govde;
          const k=v(X*sin(a)+.093*h,h-.21*sin(3*a),X*cos(a)+.27*sin(h*.7),
            i<2?0x532139:i===3?kabuk:b,.87+.18*cos(3*a-i*.32));
          if(i)bag(k,j,n);
        }
      }
      for(let i=0;i<9;i++){
        const a=TAU*i/9,A=sin(a),B=cos(a),l=2.26+.43*sin(i*4);
        cubuk(A*1.08,2.413,B*1.19+.24,A*l,-.27,B*l,.236,.432,u,govde);
        if(i%2)ot(A*l,.018,B*l,.77,lac);
        else kumtas(A*l,-.23,B*l,.67,.727,kil);
      }
      for(let i=0;i<21;i++){
        const a=i*2.4,H=1.12+.079*i,R=1.697-.14*(H-1)-.04;
        ova(.09*H+R*sin(a),H,R*cos(a)+.249,.113,.44-.12*sin(a*3),.091,i%2?u:govde,kabuk,5,.2*cos(a));
      }
      for(let i=0;i<5;i++){
        const a=2.4*i+.11,l=2.41+.49*sin(a*3),A=cos(a),B=sin(a);
        const X=.421+A*l,H=6.49+.69*sin(a*1.4)+.362*i,Z=l*B;
        cubuk(.41,4.21,.02,.34+1.56*A,H-1.16,1.56*B,.467,.254,govde,u,8);
        cubuk(.34+1.56*A,H-1.16,1.56*B,X,H,Z,.301,.143,u,govde,7);
        cubuk(.34+1.56*A,H-1.16,1.56*B,X-.817*B,H-.273,Z+.817*A,.137,.076,u,govde);
        tac(X,H,Z,1.578+.35*cos(a*3),i%2===tur);
      }
      if(uzak){yer('Şişe ormanı',m,d,pc?142:94,aci,w,-.51);return}
      // Gövdenin önünden kameraya doğru kıvrılan dal, kuşun yuvasını tutar.
      cubuk(.38,3.26,.51,-.11,4.869,1.762,.375,.221,govde,kabuk,9);
      cubuk(-.11,4.869,1.762,-.286,5.16,3.56,.24,.162,govde,kabuk,9);
      cubuk(-.286,5.16,3.56,-.64,5.672,4.09,.181,.041,govde,kabuk,8);
      cubuk(-.196,4.977,2.57,.481,5.47,3.1,.14,.058,u,kabuk,8);
      for(let j=0;j<5;j++)yap(-.64,5.662,4.09,j*2.4,.763,.233,.09+.271*j,.451,deniz,cam);
      const o=yer('Dokumacı kuşun ağacı',m,d,pc?98:76,aci,w,d>0?-.471:-.24);
      // Örgü halkaları, yanlardan çıkan saman telleri, yumuşak giriş.
      halka(0,0,0,[[-3.36,.03,tar],[-3.2,.653,kil],[-2.87,.99,kum],[-2.61,1.128,tar],
        [-2.37,1.131,kehribar],[-1.89,.999,kum],[-1.51,.84,tar],[-1.147,.65,kum],
        [-.76,.315,tar],[-.416,.215,kum],[-.167,.182,tar],[.13,.136,gunes]],15,.028);
      const L=[[-3.19,.676],[-2.81,1.06],[-2.54,1.154],[-2.36,1.17],[-2.07,1.114],
        [-1.81,1.01],[-1.553,.911],[-1.35,.812],[-1.176,.736],[-1.03,.583],[-.864,.448],[-.63,.32],[-.368,.238],[-.18,.215]];
      for(let i=0;i<L.length;i++){
        const [h,l]=L[i];
        for(let j=0;j<19;j++){
          const a=j*TAU/19,u=(j+1)*TAU/19,q=i*.93;
          const z=h+.041*sin(3*a+q),b=.064-.0021*i;
          cubuk(l*cos(a),z,l*sin(a),l*cos(u),h+.041*sin(3*u+q),l*sin(u),b,b,
            j%3?i%2?tar:kil:kum,i%2?kum:gunes,4);
        }
      }
      for(let i=0;i<9;i++){
        const a=i*2.4,X=.347*cos(a),Z=.347*sin(a);
        cubuk(X,-3.193,Z,1.61*X,-3.639-.178*sin(a),1.461*Z,.105,.009,tar,gunes,4);
      }
      ova(0,-2.146,.914,.844,.833,.263,tar,kum,16);
      ova(0,-2.141,1.082,.751,.726,.218,al,gece,16);
      for(const a of [-1,1]){
        for(let j=0;j<3;j++){
          const x=a*(.24+.119*j),h=-2.809+.044*j;
          ova(x,h,1.191,.074,.146,.117,tar,gunes,7,a*(j-1)*.22);
        }
      }
      const kovan=aktar('Sallanan saman yuva',o);kovan.position.set(-.29,5.153,3.46);
      const renk=tur?0x6d43ac:0x065d94,tuy=tur?0xcb478e:0x15d0b8;
      ova(0,-.241,.08,.53,.507,.49,renk,tuy,13);
      ova(0,-.295,.207,.383,.371,.446,kehribar,krem,11);
      for(const s of [-1,1]){
        ova(.435*s,-.296,.259,.158,.389,.35,renk,tuy,9,-.64*s);
        for(let j=0;j<3;j++)ova((.417+.081*j)*s,-.471+.046*j,.411,.079,.183,.133,renk,cam,7,-.61*s);
      }
      const kus=aktar('Dokumacı yavrusu',kovan,ten);
      for(let j=-1;j<2;j++){
        const h=.88-.11*abs(j);
        ova(j*.157,h-.228,-.13,.13,.298,.122,tomur,kehribar,8,-.39*j);
      }
      ova(0,0,.117,.663,.586,.582,renk,tuy,16);
      for(const a of [-1,1]){
        const X=a*.281;
        ova(X,-.009,.559,.305,.326,.193,kum,krem,12);
        ova(X,.026,.659,.241,.273,.146,ak,ak,11);
        ova(.93*X,.049,.742,.184,.227,.119,gece,gece,10);
        ova(.93*X-.061,.121,.846,.067,.069,.043,ak,ak,8);
        ova(a*.46,-.204,.658,.143,.092,.092,guvez,ates,8);
      }
      ova(0,-.157,.781,.273,.129,.304,kil,sari,11);
      ova(0,-.239,.737,.248,.089,.259,al,gece,11);
      const bas=aktar('İbibik tepeli yavru',kus,ten);
      ova(0,-.031,.104,.237,.098,.195,kizil,kehribar,9);
      const gaga=aktar('Acıkan gaga',bas,ten);gaga.position.set(0,-.239,.693);
      hareket.push({o,m,f(t,k){
        const a=t*2.76+.377*m,gen=1-S(7,24,abs(k)),h=pow(max(0,sin(a*2.049)),4);
        // Dalın altında kalan ufak ayrıntılar sisin içinde yavaşça kaybolur.
        if(!pc){
          const s=1-S(35,54,abs(k));
          kovan.visible=s>.01;
          if(!kovan.visible)return;
          kovan.scale.setScalar(s);
        }
        kovan.rotation.z=.086*sin(a*.789)+.113*gen*sin(a);
        kovan.rotation.x=.031+.096*cos(a*.8);kovan.rotation.y=.163*sin(a*.68)+(d<0?.421:.318);
        kus.position.set(0,-2.196+.073*sin(a)+.186*gen*h,1.218+.061*gen);
        bas.position.set(0,.277,0);
        bas.rotation.set(.143+.137*cos(a),.178*sin(a*.667)+(d<0?.19:.088),.196*sin(a*.89));
        gaga.rotation.x=.121+(.33+.64*gen)*h;
      }});
    }
    sise(1000,-11.53,1.14,2.18,0,false);
    sise(1018,20.73,1.334,.1,1,true);
    sise(1037.8,-11.31,1.071,2.313,1,false);
    sise(1066,-18.23,1.37,1.44,0,true);
    sise(1101,10.46,.951,-.868,0,false);
    sise(1130,-12.55,1.091,1.33,0,true);
    sise(1142,11.75,1.067,-1.49,1,true);
    // Sarı tüylü tohumları ve alev rengi çanakları olan kurak ova çalısı.
    function fener(m,d,w,ren){
      const k=p.length;
      for(let i=0;i<9;i++){
        const a=i*2.4+.27*m,B=sin(a),A=cos(a),l=w*(.58+.139*sin(i*4.21));
        const H=w*(.36+.621*pow(sin(a*.71),2)),X=A*l,Z=B*l;
        yap(X*.66,-.227,Z*.66,a,w*.87,.251*w,H,w*.41,ren?0x6b2451:lac,ren?0xfe715a:yesil,0,3);
        if(i%2)continue;
        cubuk(X*.41,-.23,Z*.41,X,H,Z,.056*w,.018*w,deniz,kum,4);
        cubuk(X,H-.05,Z,X*1.2,H+w*.259,Z*1.2,.117*w,.172*w,tomur,ates,6);
        cubuk(X*1.2,H+w*.259,Z*1.2,X*1.39,H+w*.571,Z*1.39,.17*w,.016*w,kehribar,krem,6);
        for(let j=-1;j<=1;j++)yap(X,H,Z,a+j*1.51,w*.18,.119*w,w*.39,w*.038,guvez,j?tomur:kehribar,0,2);
      }
      tasima(k,m,d,m);
    }
    for(const [m,d,w] of [[976,-7.71,.91],[990,8,.91],[999,-7.7,.79],[1008,7.41,.89],[1015,-7.63,.74],
      [1023,6.87,.79],[1032,7.44,.92],[1044,-7.88,.746],[1052,-7.27,1.11],[1060,-7.88,.88],[1069,7.68,.856],
      [1075,-7.42,.831],[1079,7.91,1.07],[1088,7.49,.79],[1090,-7.56,.691],[1093,-7.61,.786],[1100,7.38,.74],[1108,-7.63,1.036],
      [1114,7.34,.865],[1123,-7.61,.81],[1131,7.47,.844],[1137,-7.83,1.09],[1146,7.83,.93]]){
      fener(m,d,w,m%3===1);
      basak(m-1.29,d-.63*Math.sign(d),w*.81,0);
      if(m%4===0)basak(m+1.83,d-.38*Math.sign(d),w*.73,1);
      if(m===1032||m===1093||m===1146)serit('Ova fenerleri',m-27,93).material=ince;
    }
    // Birincideki bakır saplar ve taş çiçeklerin altındaki ufak fideler.
    for(const [m,d,w] of [[78,-7.37,.75],[94,7.28,.676],[103,-7.78,.809],[117,-7.12,.693],[127,7.64,.766],
      [140,7.46,.779],[155,-7.92,.759],[373,7.73,.889],[383,-7.81,.866],[392,7.47,1.084],[400,-7.09,.692],
      [406,7.17,.845],[417,-7.22,.937],[423,7.16,.911],[438,-7.16,.91],[449,7.46,.742],[467,-7.71,.86],
      [475,7.64,.782],[488,-7.47,.816],[494,7.09,.741],[512,7.32,.748]]){
      fener(m,d,w,m%2);
      if(m===155||m===438||m===512)serit('Kanyonun fideleri',m-36,101).material=ince;
    }

    // Masaüstünde yakın ağaç ve yuvaların gölgesi de dönsün. İnce otlar
    // ve sisin ardındaki kümeler gereksiz yere iki kez çizilmesin.
    if(pc)for(const a of bolge)if(!a.sabit){
      a.golge=[];
      a.o.traverse(o=>{if(o.isMesh)a.golge.push(o)});
    }
    function adim(dt,r){
      const {m,t}=r;
      for(const a of bolge){
        const d=abs(a.m-m);
        a.o.visible=d<a.R;
        if(a.golge&&a.aydinlik!==(d<64)){
          a.aydinlik=d<64;
          for(const o of a.golge)o.castShadow=a.aydinlik;
        }
        if(a.o.visible&&!a.sabit)a.o.scale.y=a.boy*max(.001,1-S(.74*a.R,a.R,d));
      }
      const X=Y.egri(m)+r.d;
      for(const a of fareler){
        if(!a.o.visible)continue;
        const k=a.m-m,f=abs(k),g=t*2.86+a.m*.172,u=sin(g),h=1-S(9,24,f);
        const merak=S(.23,.87,sin(g*.46))*.68;
        const bak=max(merak,h),adim=h*pow(max(0,sin(g*1.46)),3);
        a.gov.visible=bak>.01;
        if(!a.gov.visible)continue;
        a.gov.position.y=-.28+1.95*bak+.31*adim;
        a.gov.scale.setScalar(.37+.63*bak);
        const yon=Math.atan2(X-a.o.position.x,k);
        a.gov.rotation.y=yon-a.o.rotation.y+.116*u;
        a.bas.rotation.set(.117+.062*u,.16*sin(g*.71),.18*sin(g*.62)+.063*adim);
        a.agiz.scale.y=1+.136*adim;
        a.goz.scale.y=1-.958*pow(max(0,sin(t*2.69+a.m)),34);
        for(let j=0;j<2;j++){
          const s=2*j-1;
          a.kulak[j].rotation.z=-s*(.395+.087*sin(g*1.92+j)+.43*(1-bak)+.27*adim);
          a.kulak[j].rotation.x=-.034+.166*sin(g+j*.68);
        }
      }
      for(const a of hareket)if(a.o.visible)a.f(t,a.m-m,r);
      // Parmak değince yerinde zıplayıp iki yana sallanırlar.
      for(const a of dokunulan)if(a.vurT!==undefined){
        if(a.y0===undefined){a.y0=a.o.position.y;a.z0=a.o.rotation.z}
        const u=DV.durum.t-a.vurT,k=max(0,1-u/1.3);
        a.o.position.y=a.y0+.55*k*abs(sin(u*6.2));a.o.rotation.z=a.z0+.16*k*sin(u*12);
        if(u>=1.3)a.vurT=undefined;
      }
    }
    const dokunulan=DV.kanyon45.dokun=[...fareler,...hareket];
    // Menü kamera başlangıcında bekler. Uzak şeritleri oyun başlamadan da kapat.
    adim(0,{t:0,m:6,d:-1.9});
    return {adim};
  }
  DV.kanyon45={kur};
})();
