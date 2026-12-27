/* Kumda saklı üç yumurta. Parmakla silinen kum, çatlayan kabuk ve üç farklı minik. */
(function () {
  'use strict';
  const T = THREE, { sin, cos, PI } = Math;
  const kabuk = [0xffffbb, 0xbefdf0, 0xffd6ec];
  const benek = [0xee7444, 0x209bc2, 0xb661bb];
  const deri = [0xff9143, 0x25cbbb, 0xe288f5];
  const acik = [0xffda83, 0xbdf179, 0xffabd1];
  function kur(c, F) {
    DV.oyma45.hazirla(F,true);
    const g = F.grup(F.g), renk = new T.Color(), nesne = new T.Object3D();
    const yuz = new T.MeshLambertMaterial();
    DV.goruntu.hazirla(yuz, { cizgi: 1, lekesiz: true });DV.diyar45.boyali(yuz,.5,.42);
    const parca = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), yuz, 144);
    parca.frustumCulled = false;
    parca.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parca.count = 0;
    g.add(parca);
    const nokta = new T.Vector3(), tablo = new T.Matrix4(), bas = new T.Matrix4();
    function yuvaKur(d,i){
      const p = DV.yol.dunya(931 + [0,1.19,.29][i], d, new T.Vector3());
      return { i, kum:tepe(i), tur:i, yon:0, alt:yarim(i,-1),ust:yarim(i,1), p, yer: p.clone(), isaret: p.clone(), kuvvet: 0, acil: 0, son: -1 };
    }
    let s, say, saat, bos, bitti, aktif;
    function sifirla() {
      const bas=DV.ayar.sessiz?0:Math.floor(Math.random()*3);
      dizi.forEach(e => {
        e.acil=e.kuvvet=e.yon=e.iz=0;e.sil=false;e.son=-1;e.tur=(bas+e.i)%3;
        e.alt.geometry=kabu[e.tur].alt;
        e.ust.geometry=kabu[e.tur].ust;
      });
      if (aktif) F.isaret(null);
      aktif = false; saat = bos = bitti = 0; g.visible = false; parca.count = 0;
    }
    function top(m, col, x, y, z, w, h, d, don = 0, enlem = 0, boylam = 0) {
      nesne.position.set(x, y, z); nesne.scale.set(w, h, d);
      nesne.rotation.set(enlem, boylam, don, 'YXZ'); nesne.updateMatrix();
      parca.setMatrixAt(say, tablo.multiplyMatrices(m, nesne.matrix));
      parca.setColorAt(say++, renk.setHex(col));
    }
    // Kabuğun iki yarısı aynı kırık hattından üretilir. Renkli benekler yüzeye boyalı.
    const yumMal = new T.MeshLambertMaterial({ vertexColors:true, side:T.DoubleSide });
    DV.goruntu.hazirla(yumMal,{cizgi:1,lekesiz:true});DV.diyar45.boyali(yumMal,.35,.5);
    function yarim(i, yon) {
      const p=[],boya=[],ind=[],n=96,m=24;
      for(let j=0;j<=n;j++){
        const a=2*PI*j/n, pay=(j%8)/4;
        const kes=-.16+.27*(1-Math.abs(1-pay))+.052*sin(a*7+i);
        for(let k=0;k<=m;k++){
          const r=k/m,b=kes+(yon*PI/2-kes)*r,h=sin(b);
          const genis=.592*cos(b)*(1-.11*h);
          p.push(genis*sin(a),.78*h,genis*cos(a));
          renk.setHex(k===0?0xbb7b56:kabuk[i]);boya.push(renk.r,renk.g,renk.b);
          const v=p.length/3-1;
          if(j&&k){
            if(yon>0)ind.push(v-m-2,v-1,v,v-m-2,v,v-m-1);
            else ind.push(v-m-2,v,v-1,v-m-2,v-m-1,v);
          }
        }
      }
      // Her benek kabuğun eğimini izleyen, kenarları yuvarlak küçük bir yüzey.
      for(let j=0;j<(yon===1?12:6);j++){
        const fa=(j%6)*PI/3+(j<6?.47:0)+i*.11;
        const fb=yon===1?(j<6?.39:.84):-.54,w=.113+.029*sin(5*j+i);
        const z=p.length/3;
        renk.setHex(benek[i]);
        for(let l=0;l<=3;l++){
          for(let k=0;k<16;k++){
            const a=fa+w*1.55*l/3*cos(k*PI/8)/cos(fb),b=fb+w*l/3*sin(k*PI/8);
            const u=.598*cos(b)*(1-.11*sin(b));
            p.push(u*sin(a),.786*sin(b),u*cos(a));
            boya.push(renk.r,renk.g,renk.b);
            if(l){
              const v=z+l*16+k,q=z+l*16+(k+1)%16;
              ind.push(v-16,v,q,v-16,q,q-16);
            }
          }
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(boya,3));
      geo.setIndex(ind);geo.computeVertexNormals();
      const o=new T.Mesh(geo,yumMal);o.name=yon===1?'Benekli kapak':'Yumurta kâsesi';g.add(o);
      o.matrixAutoUpdate=false;return o;
    }
    // İnce kıvrımlı samanlar, taşlar, sürgünler ve kum taneleri ayrı hafif örnek ağında.
    const hafif=new T.InstancedMesh(new T.SphereGeometry(1,7,5),yuz,560);
    g.add(hafif);hafif.frustumCulled=false;hafif.setColorAt(0,renk);
    hafif.instanceMatrix.setUsage(T.DynamicDrawUsage);hafif.count=0;
    let tane=0;
    function detay(m, col, x,y,z,w,h,d,don=0,rx=0,ry=0){
      nesne.position.set(x,y,z);nesne.scale.set(w,h,d);
      nesne.rotation.set(rx,ry,don,'YXZ');nesne.updateMatrix();
      hafif.setMatrixAt(tane,tablo.multiplyMatrices(m,nesne.matrix));
      hafif.setColorAt(tane++,renk.setHex(col));
    }
    // Yuvanın iç çeperi boyunca değişen yükseklikli kum yüzeyi.
    // Parmağın altındaki dilim önce çöker, eteklere doğru bir dalga yürür.
    function tepe(i){
      const n=64,m=12,geo=new T.BufferGeometry(),idx=[],boya=[],dilim=[];
      for(let j=0;j<n;j++){
        const a=j*PI*2/n,x=sin(a),z=cos(a);
        const h=.89+.024*i+.102*sin(a*2+i*3)+.039*cos(a*3+i)+.024*sin(a*7);
        dilim.push({x,z,h,u:.96+.044*sin(4*a+i),k:.032*sin(a*5+i)});
        for(let k=0;k<=m;k++){
          const v=j*(m+1)+k,q=(j+1)%n*(m+1)+k;
          if(k)idx.push(v-1,v,q,q,q-1,v-1);
          const a=k+.84*sin(j*.69+i)+.23*sin(j*2);
          renk.setHex(k===0?0xe59146:a<1.83?0xffda80:a<5.8?0xffca69:a<6.61?0xf4aa55:a<8.2?0xffcd73:a<10?0xf8b85d:0xdf853e);
          boya.push(renk.r,renk.g,renk.b);
        }
      }
      const pos=new T.BufferAttribute(new Float32Array(boya.length),3).setUsage(T.DynamicDrawUsage);
      geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(boya,3));
      geo.setIndex(idx);geo.boundingSphere=new T.Sphere(new T.Vector3(),1.72);
      const o=new T.Mesh(geo,yumMal);o.name='Şeritli kum';g.add(o);
      return {o,dilim,pos,m};
    }
    function tasi(e,ac,vur){
      const {o,dilim,pos,m}=e.kum;
      o.position.copy(e.p);o.scale.setScalar(s);
      if(e.sonAc===ac&&e.sonVur===vur&&e.sonYon===e.yon)return;
      e.sonAc=ac;e.sonVur=vur;e.sonYon=e.yon;
      for(let j=0;j<dilim.length;j++){
        const {x,z,h,u,k}=dilim[j];
        const sil=DV.yum(0,1,ac+x*e.yon*.32*sin(ac*PI));
        for(let l=0;l<=m;l++){
          const t=l/m,dis=DV.yum(.25,1,t);
          const r=.188+(u-.188)*t+.414*sil*(1-dis)+k*sin(t*PI);
          const y=.107+(h-.016)*(1-sil)*(1-dis)+.066*sin((1-t)*PI)+.045*sil*sin(t*8)+.026*vur;
          pos.setXYZ(j*(m+1)+l,r*x,y,r*z);
        }
      }
      pos.needsUpdate=true;o.geometry.computeVertexNormals();
    }

    const saz=[0x964c36,0xc06832,0xffb332,0xffd06a],tomurcuk=[0xff6342,0x43c7db,0xf45a96];
    function kum(e,i,ac,vur){
      top(bas,0xcb793f,0,.014,0,1.09,.092,.99);
      top(bas,0x923f24,0,.095,0,.489,.024,.482);
      // Eş merkezli halkalar hâlinde örülmüş bir çanak.
      for(let j=0;j<36;j++){
        const a=j*PI/9+.45*(j%2),u=.885+.04*sin(5*a)+.073*(j%2),x=u*sin(a),z=u*cos(a);
        detay(bas,saz[(j*7+i)%4],x,.14+.065*sin(a*6)+.048*(j%2),z,.38,.079,.094,.17*sin(a*9),.07,a);
        if(j%3===0){
          detay(bas,0xffc74d,x*1.065,.21,z*1.065,.052,.065,.125,.04,-.42,a);
          detay(bas,j%2?0x70ab46:0x258667,x*1.105,.134,z*1.105,.142,.066,.276,.1,-.28,a);
        }
      }
      // Yan yana üç küçük çöl çiçeği kümesi.
      for(let j=0;j<3;j++){
        const a=(e.i===2?1:-1)*(.41+j*.31+e.i*.14),u=1.07+.062*sin(j*4);
        const x=sin(a)*u,z=cos(a)*u,h=.24+.09*(j%2);
        for(let l=0;l<5;l++){
          const b=l*2*PI/5;
          detay(bas,j%2?0xffda46:tomurcuk[i],x+.094*sin(b),h+.077*cos(b),z-.056*cos(b),.072,.114,.052,-b,-.36);
        }
        detay(bas,0xffed93,x,h+.02,z+.057,.079,.074,.065);
      }
      tasi(e,ac,vur);
      const p=DV.yum(0,.58,saat-e.son),t=sin(PI*p);
      for(let j=0;j<64;j+=2){
        const {x,z,h,u,k}=e.kum.dilim[j];
        // Dalgaların üstüne serpiştirilmiş küçük, yüzeyle hareket eden kum taneleri.
        const sil=DV.yum(0,1,ac+x*e.yon*.32*sin(ac*PI));
        const a=(4+(j*13+3*i)%7)/12,dis=DV.yum(.25,1,a);
        const r0=.188+(u-.188)*a+.414*sil*(1-dis)+k*sin(a*PI);
        const y=.107+(h-.016)*(1-sil)*(1-dis)+.066*sin((1-a)*PI)+.045*sil*sin(a*8)+.026*vur;
        const w=.031+.013*sin(j*31);
        detay(bas,j%4?0xf69948:0xffeea5,x*r0,y,z*r0,w,.029,w);
        if(p<1&&p>0){
          const r1=.45+(.78+.085*sin(j*4))*p;
          detay(bas,j%4?0xffdc78:0xffad3f,r1*x,.35+.76*t+.26*sin(j*5)*t,r1*z,.045*t,.078*t,.049*t,p*6);
        }
      }
    }
    function ciz(e, i, zaman) {
      const k=e.acil,ac=DV.yum(0,.71,k),can=DV.yum(.86,1.55,k);
      const vur=1-DV.yum(0,.52,saat-e.son);
      const asama=.5+.5*sin(zaman*3.7+i*2);
      const cik=sin(can*PI),salla=sin(zaman*5+i)*(.047+.069*can)+vur*sin(vur*8)*.177;
      const kipir=aktif&&!e.kuvvet?Math.max(0,sin(3.1*zaman+2.094*i))**6:0;
      const y=.48+.351*ac-.046*can+.027*asama+.076*vur+.082*kipir;
      nesne.position.copy(e.p);nesne.rotation.set(0,0,0);nesne.scale.setScalar(s);
      nesne.updateMatrix();bas.copy(nesne.matrix);
      kum(e,i,ac,vur);
      nesne.position.set(0,y,0);nesne.rotation.set(0,-.086*(e.i-1),salla+.147*kipir*sin(14*zaman));
      nesne.scale.setScalar(1);nesne.updateMatrix();bas.multiply(nesne.matrix);
      e.alt.matrix.copy(bas);e.alt.matrixWorldNeedsUpdate=true;
      const yan=e.i===2?-.78:.78;
      // Kapak havada bir kez dönüp yuvanın kenarına düşer.
      nesne.position.set(yan*can,1.14*cik-.54*can,-.58*can);
      nesne.rotation.set(.43*can,.3*can,-yan*can*5.2);
      nesne.scale.setScalar(1-.53*can);nesne.updateMatrix();
      e.ust.matrix.multiplyMatrices(bas,nesne.matrix);e.ust.matrixWorldNeedsUpdate=true;
      top(bas,0xb9643a,0,-.19,0,.563,.062,.568);
      if (can > .001) {
        const z = can * (1 + .16 * sin(can * PI));
        nesne.position.set(0, .12 + .34 * can + .055 * asama + .24*cik + .17*vur, 0);
        nesne.rotation.set(0, .19 * sin(zaman * 2 + i), -.5 * salla + .13*sin(zaman*3+i));
        nesne.scale.setScalar(z); nesne.updateMatrix(); bas.multiply(nesne.matrix);
        const pesta = DV.yum(.973, .995, cos(zaman * 2.25 + i * 3));
        top(bas, deri[i], 0, -.17, 0, .325, .50, .30);
        top(bas, acik[i], 0, -.23, .21, .238, .37, .13);
        if(i===0){
          // Turuncu yavrunun küçük bir güneş yelesi var.
          for(let j=-3;j<=3;j++)top(bas,j%2?0xff692b:0xffa61a,.42*sin(j*.48),.15+.39*cos(j*.48),-.183,.159,.218,.125,-j*.48);
          for(let j=-1;j<=1;j+=2)top(bas,0xfff6ce,.249*j,.49,.164,.071,.15,.07,-.36*j);
        }else if(i===1){
          for(let j=-1;j<=1;j++)top(bas,j===0?0x70f6ee:0x177cb2,.14*j,.53-.094*j*j,-.082,.105,.208,.135,-.61*j);
        }else{
          for(let j=-1;j<=1;j+=2){
            top(bas,0x9b43b9,.36*j,.356,-.064,.131,.318,.162,-j*.67);
            top(bas,0xffabdd,.38*j,.389,.008,.093,.218,.099,-j*.67);
          }
          top(bas,0xff68ad,0,.46,.008,.144,.174,.161);
        }
        top(bas, deri[i], 0, .12, 0, .48, .414, .376);
        top(bas, 0x582343, 0, -.067, .35, .24, .134, .143);
        top(bas, 0xff767c, 0, -.115, .412, .152, .075, .096);
        top(bas, acik[i], 0, .014, .4, .302, .126, .18);
        for (let h=-1;h<=1;h+=2) {
          top(bas, 0xfffff4, h * .205, .206, .29, .145, .171 - .156 * pesta, .1);
          top(bas, 0x281936, h * .187, .197, .35, .1, .126 - .113 * pesta, .075);
          if (pesta < .5) top(bas, 0xffffff, h * .187 - .026, .248, .409, .036, .036, .025);
          top(bas, 0x623849, h * .106, .065, .558, .023, .027, .022);
          top(bas, 0xff8484, h * .326, .017, .257, .087, .045, .04);
          top(bas, deri[i], h * .289, -.284+.037*sin(6*zaman+h+i), .131, .106, .11, .159);
          top(bas, deri[i], h * .345, -.27+.096*sin(6*zaman+h+i), .283, .111, .175, .127, -h * (.62+.56*sin(zaman*6+h)));
        }
      }
      e.yer.copy(e.p); e.yer.y += .81;
      e.isaret.copy(e.yer); e.isaret.y += .145;
    }
    function kaz(e) {
      if (e.kuvvet >= 1 || saat - e.son < .16) return;
      if(DV.yaris45)DV.yaris45.sonHareket=DV.yaris45.t;
        e.son = saat; e.iz=0; bos = 0;
      e.kuvvet = e.kuvvet > 0 ? 1.55 : .71;
      F.puf(e.yer, 15, 0xffd579, .85, 1, 'toz');
      if (e.kuvvet > 1) F.puf(e.isaret, 11, 0, 1.03);
      if (DV.ses) DV.ses.cal(e.kuvvet > 1 ? 'tasAl' + (e.i * 2) : 'yumurtaTik1', { yol:'ic', sabit:true, kaz:.82 });
      F.isaret(null);
    }
    function dokun(x, y, bas=true) {
      if (!aktif || DV.durum.durdu || !bas && DV.yaris45?.bek<.27) return false;
      let sec, en = 1;
      for (const e of dizi) {
        const a = F.kare(e.yer);
        if (a.z < -1 || a.z > 1) continue;
        nokta.copy(e.yer); nokta.y += 1.22;
        const r = Math.max(48, Math.abs(F.kare(nokta).y - a.y));
        const u = Math.hypot(x - a.x, y - a.y + (e.kuvvet>1 ? .41*r : 0)) / r;
        if (u < en) { en = u; sec = e; }
      }
      if(sec){
        const a=F.kare(sec.yer);
        if(sec.kuvvet>1){
          if(bas && saat-sec.son>.65){
            sec.son=saat;F.puf(sec.isaret,12,benek[sec.tur],.64);
            DV.ses?.cal('gidikSes',{yol:'ic',kaz:.54,ara:.34});
          }
        }else{
          if(bas||!sec.kuvvet){
            sec.iz=0;sec.yon=x<a.x?-1:1;
            if(sec.kuvvet>0&&saat-sec.son<.16)sec.sil=true;else kaz(sec);
          }else{
            sec.iz+=Math.hypot(x-sec.x,y-sec.y);
            sec.yon=DV.kis((x-a.x)/Math.max(38,innerHeight*.084),-1,1);
            if(sec.iz>Math.max(29,innerHeight*.068))sec.sil=true;
          }
          sec.x=x;sec.y=y;
        }
      }
      return !!sec;
    }
    function kapali(e){return e.kuvvet<1}
    function adim(dt, r) {
      if (aktif && (r.dur !== 'kaz' || r.kazildi)) F.isaret(null);
      aktif = r.dur === 'kaz' && !r.kazildi;
      g.visible = r.m >= 847 && r.m < 953;
      if (!g.visible) return;
      s = Math.max(.001, DV.yum(847, 873, r.m) * (1 - DV.yum(941, 953, r.m)));
      saat+=dt;
      if (aktif) {
        bos += dt;
        const e = dizi.find(kapali);
        if (!e) {
          if ((bitti += dt) > 2.18) { F.isaret(null); r.kazildi = true; aktif = false; }
        } else if (DV.ayar.oto && bos > .54) kaz(e);
        else if (bos > 3.5) F.isaret(e.isaret, saat);
      }
      tane=say=0;
      for (const e of dizi) {
        if(aktif&&e.sil&&saat-e.son>=.16){kaz(e);e.sil=false;}
        e.acil = Math.min(e.kuvvet, e.acil + dt * 1.99);
        ciz(e, e.tur, r.t);
      }
      hafif.count=tane;hafif.instanceMatrix.needsUpdate=hafif.instanceColor.needsUpdate=true;
      parca.count = say;
      parca.instanceMatrix.needsUpdate = parca.instanceColor.needsUpdate = true;
    }
    parca.setColorAt(0, renk); // Kullanılan renk özniteliği ilk shader hazırlığında da hazır olsun.
    const dizi=[-2.45,0,2.45].map(yuvaKur);
    const kabu=dizi.map(e=>({alt:e.alt.geometry,ust:e.ust.geometry}));
    sifirla();
    return { adim, dokun, sifirla };
  }
  DV.yuva45 = { kur };
})();
