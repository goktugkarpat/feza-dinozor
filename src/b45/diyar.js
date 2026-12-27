/* İki diyar. Yolun metrelerini kullanan, bellekte bir kez çizilmiş renkli kabartmalar.
   Sık bitkiler aynı kalıbı paylaşır. Görüş alanına giren kalıplar uzaktan büyür. */
(function () {
  'use strict';
  const T = THREE, {sin, cos, PI, abs, pow} = Math, TAU = PI*2;
  const yum = (x,a,b) => {const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
  function kur(scene,bolum,yol){
    const col = bolum===5, pc=!!DV.pc, r=DV.rasgele(451+bolum), ar=(a,b)=>a+(b-a)*r(),
      sec=a=>a[Math.floor(r()*a.length)], renk=new T.Color(), v=new T.Vector3(), q=new T.Quaternion(), mat=new T.Matrix4();
    const dikey=new T.Vector3(0,1,0),olcek=new T.Vector3(),ton=new T.Color();
    const grup=new T.Group(), hareket=[], ufuk=[], kaliplar=[];
    scene.add(grup);
    const hazirla=(m,o)=>{if(DV.goruntu)DV.goruntu.hazirla(m,o);return m};
    function yuk(x,m,d){
      const a=abs(d);
      let h=yol.yukseklik(x,-m);
      // Kapıdan sonra rüzgârın üst üste yığdığı kum sırtları.
      if(!col&&m>1248){
        const oran=yum(m,1248,1270);
        const giris=yum(abs(m-1334),13,6)*yum(-d,0,3)*(1-yum(a,12,16));
        h+=oran*(1-giris)*yum(a,4.95,13)*(1.84+sin(.6*x+.27*m)+.21*sin(.62*m-.2*x));
        h+=yum(m,1342,1371)*(1.9*sin(m*.13+x*.04)-1.35);
      }
      if(a>8){
        let u=m*.109+x*.174+1.7*sin(m*.036-x*.084);
        const b=col? pow(.5+.5*sin(u),.55)*5+2.4*sin(.063*m-.11*x)+2 : 2+1.8*sin(u)+sin(m*.21);
        const esik=col?8+4*yum(m,1274,1292)*(1-yum(m,1326,1340)):8+(d<0?5*yum(abs(m-1334),13,6):0);
        h+=yum(a,esik,28)*b+yum(a,25,90)*(8+6*sin(x*.062+m*.039)+3*cos(x*.076-m*.085));
      }
      if(col&&m>306&&m<633&&d>9){
        const ac=yum(d,9,24)*yum(m,306,336)*(1-yum(m,455,633));
        h-=ac*Math.max(0,h-34)*.86;
      }
      // İlk bakışta yanardağın gözleri ve ağzı için yamaçta bir bel.
      if(!col&&m<239&&m>20&&a>9){
        const ac=yum(a,9,31)*yum(abs(x-.23*m),13+.16*m,1+.08*m)*yum(m,239,166);
        h-=Math.max(0,h-44)*ac*.91;
      }
      return h;
    }
    function doku(){
      const c=document.createElement('canvas'); c.width=c.height=1024;
      const g=c.getContext('2d');
      g.fillStyle='#ededed';g.fillRect(0,0,1024,1024);
      for(let i=0;i<4200;i++){
        const a=r()*1024,b=r()*1024,w=i<180?ar(15,80):ar(1,9),h=w*ar(.15,.75);
        g.fillStyle=sec(['#ffffff','#b28978','#fdfceb','#bf8863']);g.globalAlpha=i<180?.10:ar(.1,.55);
        g.beginPath();g.ellipse(a,b,w,h,ar(-.23,.23),0,TAU);g.fill();
      }
      for(let i=0;i<75;i++){
        const a=ar(5,860),b=ar(5,980),w=ar(25,135);
        for(let k=0;k<3;k++){
          g.strokeStyle=k===0?'#a46346':'white';g.globalAlpha=k===0?.22:.6;g.lineWidth=k===0?2:1.5;
          const y=b+k*5;g.beginPath();g.moveTo(a+k*8,y);g.quadraticCurveTo(a+w*.4,y+6,a+w-k*10,y-6);g.stroke();
        }
      }
      const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx;
    }
    // İnce toprak fırçası, taş mürekkebi ve döküntüler. Malzeme üç maske
    // kullanır. Hepsi çizimden önce, tek seferde aynı döşemeye işlenir.
    function boya(){
      const c=document.createElement('canvas'); c.width=c.height=1024;
      const g=c.getContext('2d'),rr=DV.rasgele(6441),u=(a,b)=>a+(b-a)*rr();
      g.fillStyle='#888000';g.fillRect(0,0,1024,1024);
      function firca(x,y,w,h,a,b,l){
        g.save();g.translate(x,y);g.rotate(a);g.fillStyle=b;g.globalAlpha=l;
        g.beginPath();g.moveTo(-w,0);g.lineTo(-.48*w,-.83*h);g.lineTo(.3*w,-h);
        g.lineTo(w,-.31*h);g.lineTo(.71*w,.22*h);g.lineTo(.86*w,.31*h);
        g.lineTo(.31*w,.93*h);g.lineTo(-.63*w,.65*h);g.lineTo(-.42*w,.42*h);g.fill();g.restore();
      }
      for(let i=0;i<2350;i++){
        const x=rr()*1024,y=rr()*1024,w=i<80?u(52,162):i<340?u(14,61):u(1.5,9),h=w*u(.21,.74),
          a=u(-.8,.8),b=rr()<.49?'#efb600':'#104300',l=i<80?.31:i<340?.23:.54;
        for(let X=x-w<0?1024:0;X>=(x+w>1024?-1024:0);X-=1024)
          for(let Y=y-w<0?1024:0;Y>=(y+w>1024?-1024:0);Y-=1024)
            firca(x+X,y+Y,w,h,a,b,l);
      }
      for(let i=0;i<47;i++){
        const x=u(90,920),y=u(65,969),a=u(-.49,.49),w=u(17,81);
        firca(x,y,w,w*.095,a,'#170700',.46);
        firca(x+3,y+5,w*.81,w*.054,a,'#ffea00',.72);
        for(let j=0;j<5;j++)firca(x+u(-w,w),y+u(-18,18),u(2,8),u(1.4,3),a,'#412400',.6);
      }
      // Çayırda taç yapraklar, çölde pullu kırıntılar.
      for(let i=0;i<69;i++){
        const x=u(50,974),y=u(50,974);
        for(let j=0;j<13;j++){
          const X=x+u(-45,45),Y=y+u(-29,29),w=u(2,7),h=u(1,4),a=u(-1.8,1.8);
          firca(X+1,Y-2,w*1.3,h*1.37,a,'#562a00',.86);
          firca(X,Y,w,h,a,rr()<.52?'#d9dbff':'#acb479',1);
        }
      }
      const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx;
    }
    const iz=boya();
    const zemin=hazirla(new T.MeshLambertMaterial({vertexColors:true,map:doku()}),{cizgi:0,lekesiz:col});
    zemin.onBeforeCompile=function(sh){
      if(!col){
        sh.uniforms.uMurekkep45={value:cila};
        sh.vertexShader='attribute float oyuk; varying float vOyuk;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOyuk=oyuk;');
        sh.fragmentShader='varying float vOyuk; uniform sampler2D uMurekkep45;\n'+sh.fragmentShader;
      }
      sh.uniforms.uBoya45={value:iz};sh.uniforms.uEs45=saat;
      sh.vertexShader='varying vec2 vIz;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vIz=uv;');
      sh.fragmentShader='uniform float uEs45; uniform sampler2D uBoya45; varying vec2 vIz;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 k=vIz*12.;
        float m=k.y;
        vec3 iz=texture2D(uBoya45,vIz+vec2(.17*sin(.14*m),.011*k.x)).rgb;
        vec3 fir=texture2D(uBoya45,vec2(.131*k.x+.036*m,.129*m-.041*k.x)).rgb;
        float yakin=1.-smoothstep(11.,32.,abs(m+cameraPosition.z));
        float kaba=.27*sin(1.44*m)+.095*cos(4.*m+k.x)+.19*sin(.28*m+k.x);
        float e=abs(k.x+.42*sin(m*.24)+.36*cos(m*.12))+kaba+.32*cos(.18*m)+.56*(iz.r-.51)+.25*(fir.r-.51);
        float boya=1.+.39*(iz.r-.52)+.16*(fir.g-.5);
        float w=sin(k.x*1.3+k.y*.22)+.25*cos(k.x*2.1-k.y*.61);
        float kum=.99+.17*(iz.g-.5)+.046*w;
        float ken=smoothstep(3.,5.2,e);
        vec3 tane=texture2D(map,vMapUv).rgb;
        `+(col?`
        float t=sin(7.6*m+2.5*sin(k.x*.9+m*.8)+w);
        float dalga=(.21*smoothstep(.46,.91,t)-.12*smoothstep(.8,1.,-t))*yakin;
        float kivrim=iz.r+.34*fir.g+.25*sin(1.2*k.x+.41*m);
        float toz=smoothstep(3.18,4.3,e+.46*kivrim);
        vec3 akis=mix(vec3(1.,.95,.97),vec3(.97,.52,.45),toz);
        akis=mix(akis,vec3(1.05,.78,.44),toz*smoothstep(.9,1.12,kivrim));
        float ova=smoothstep(203.,224.,m)*(1.-smoothstep(354.,393.,m));
        float yatak=smoothstep(696.,721.,m)*(1.-smoothstep(867.,891.,m));
        akis*=mix(vec3(1.),vec3(.89,.87,1.61),yatak*(.36+.64*ken));
        float savrul=sin(.86*m+2.04*k.x+sin(3.02*k.x+.36*m)+uEs45*1.26);
        float sirt=.5+.5*sin(.84*m+sin(1.46*k.x+.52*m)+.52*k.x);
        // Aydınlık, uzun rüzgâr taramaları. Yalnız kumulun eteklerinde.
        float hava=smoothstep(206.,219.,m)*(1.-smoothstep(487.,511.,m));
        float cizgi=sin(4.69*m+.64*k.x+sin(1.81*m+.49*k.x)+1.17*uEs45);
        float esinti=smoothstep(.78,.96,cizgi)*smoothstep(.31,.89,savrul)*hava;
        akis+=esinti*ken*vec3(.26,.24,.18)*yakin;
        float sir=smoothstep(.68,.83,sirt)-smoothstep(.82,.91,sirt);
        akis*=1.+(.19*sir+.095*smoothstep(.56,1.,savrul))*ova;
        akis*=mix(vec3(1.),vec3(.91,.69,.42),ova*smoothstep(.87,.98,sirt));
        akis*=mix(vec3(1.),vec3(1.03,.72,.52),ova*smoothstep(2.17,3.56,e));
        float son=smoothstep(1126.,1194.,m)*(1.-smoothstep(1235.,1262.,m));
        akis=mix(akis,vec3(.79,.42,.72),son*ken*.61);
        vec3 kumYol=diffuseColor.rgb*akis*(kum+dalga*(.61+.73*ova)+.041*sin(3.4*k.x+.4*m))*boya;
        kumYol*=1.+.21*smoothstep(.72,.96,kivrim)*ken;
        kumYol=mix(kumYol,vec3(1.28,.85,.42),smoothstep(.17,.94,fir.b)*ken);
        diffuseColor.rgb=kumYol;`:`
        float harabe=smoothstep(727.,746.,m)*(1.-smoothstep(936.,962.,m))+smoothstep(1137.,1166.,m)*(1.-smoothstep(1246.,1250.,m));
        vec3 sol=mix(vec3(1.,.64,.29),vec3(.86,.455,.174),ken)*tane*boya;
        sol*=.98+.09*w+.07*cos(k.x*3.2-m*.8)+.23*(fir.r-.52);
        // Pahlı, değişken boyda pişmiş toprak döşeme. Derzler ve
        // kenardaki renkli ikinci sıra yerle aynı yüzeyde, titremez.
        vec2 d=vec2(.73*k.x,.92*m)+.036*(fir.rg-.5);
        d.x+=.5*mod(floor(d.y),2.);
        vec2 o=abs(fract(d)-.5);
        float kes=max(max(o.x,o.y),.5*(o.x+o.y)+.043);
        float parcali=smoothstep(.27,.52,iz.r+.12*sin(k.x));
        float dose=harabe*mix(.56,1.,ken)*(1.-smoothstep(3.21,4.45,e))*(.37+.63*parcali);
        vec3 karo=mix(vec3(.94,.66,.354),vec3(.35,.58,.52),smoothstep(2.21,2.29,abs(k.x)));
        karo*=.91+.24*iz.r+.24*smoothstep(.397,.436,kes)-.61*smoothstep(.434,.48,kes);
        sol=mix(sol,karo*tane,dose*yakin);
        vec3 ot=diffuseColor.rgb*boya*(.89+.33*fir.r+.35*(iz.g-.55));
        ot=mix(ot,vec3(.83,1.03,.25),.49*smoothstep(.55,.73,iz.r));
        ot=mix(ot,vec3(1.31,1.18,.74),smoothstep(.14,.77,fir.b));
        float dis=e+.18*fir.b+.05*sin(18.*m)+.15*(texture2D(uBoya45,k*.48).r-.5);
        float f=smoothstep(3.61,3.655,dis);
        sol*=1.-.67*smoothstep(3.502,3.61,dis)*yakin;
        diffuseColor.rgb=mix(sol,ot*(1.+.15*(1.-smoothstep(3.69,4.02,dis))),f);
        // Kırmızı topraklı oyuk. Derinlik, yolun düşey kesitinden
        // gelir. Üstte aşınan aydınlık dudak, dipte genç yaprak yatağı.
        if(vOyuk>.001){
          vec3 maske=texture2D(uMurekkep45,vec2(.191*k.x,.137*m)).rgb;
          float h=vOyuk*(1.+.018*w+.049*(iz.r-.5));
          float j=h+(.081+.083*h)*sin(k.x*1.15+m*.44)+.094*(fir.g-.5);
          float bant=fract(1.38*j);
          float cizgi=smoothstep(.84,.92,bant);
          vec3 bakir=mix(vec3(.61,.197,.067),vec3(.29,.052,.036),smoothstep(.29,2.75,h));
          bakir*=.78+.44*iz.r-.41*cizgi-.48*maske.g;
          bakir+=vec3(.29,.105,.017)*smoothstep(.13,.28,bant)*(1.-smoothstep(.33,.51,bant));
          vec3 taban=mix(vec3(.019,.22,.096),vec3(.174,.55,.096),smoothstep(.22,.83,iz.r));
          taban=mix(taban,vec3(.43,.82,.12),maske.b*.79);
          taban*=.84+.41*fir.r-.35*smoothstep(.79,.91,maske.b);
          vec3 toprak=mix(bakir,taban,smoothstep(2.75,3.21,j+.31*maske.b));
          toprak=mix(vec3(1.,.67,.19),toprak,smoothstep(.092,.124,h));
          toprak*=1.-.69*smoothstep(.096,.116,h)*(1.-smoothstep(.134,.21,h));
          diffuseColor.rgb=mix(diffuseColor.rgb,toprak*tane,smoothstep(.031,.059,h));
        }

        float esik=smoothstep(1245.,1251.,m+.32*kaba);
        if(esik>0.){
          float t=sin(7.6*m+2.5*sin(k.x*.9+m*.8)+w);
          vec3 dunes=mix(vec3(1.,.66,.27),vec3(1.,.36,.13),smoothstep(3.4,5.8,e));
          dunes*=tane*(kum+.15*smoothstep(.46,.91,t)*yakin)*boya;
          diffuseColor.rgb=mix(diffuseColor.rgb,dunes,esik);
        }`));
    };

    // Merkezde koşunun rengi, yamaçlarda bir sonraki durağın silüeti
    // daha uzaktan okunur. İki komşu palet arasında aynı yönde geçiş.
    const palet=col?[
      [-400,0xffc05a,0xffdf96,0xc4483b],
      [173,0xffbd51,0xffd68b,0xdb4432],
      [214,0xffb748,0xffe391,0xef853c],
      [357,0xffba54,0xffe391,0xe17a2c],
      [396,0xf88a44,0xffbf57,0xa13835],
      [507,0xf69647,0xffc372,0xb84837],
      [542,0xf7b151,0xffdf9c,0xea8242],
      [665,0xffb964,0xffdb88,0xf18546],
      [719,0xdb936c,0xffc488,0xae4a74],
      [860,0xc08674,0xffc98b,0xaf5058],
      [903,0xffc85f,0xffe698,0xdf7442],
      [957,0xffc669,0xffda8c,0xdd8049],
      [1011,0xf49048,0xffc36b,0xaf353c],
      [1106,0xf58c4b,0xffac5b,0xae313f],
      [1162,0xe56c6f,0xff9f64,0x974b56],
      [1216,0xe68561,0xffbe6c,0x914768],
      [1260,0xf49c66,0xffcb7d,0x885979],
      [1810,0xf49c66,0xffcb7d,0x885979]
    ].map(([m,a,b,c])=>[m,new T.Color(a),new T.Color(b),new T.Color(c)]):null;
    const toprak=new T.Color(),katman=new T.Color(),tepe=new T.Color();
    function tonla(m){
      const j=palet.findIndex(d=>d[0]>m),a=palet[j-1],b=palet[j],l=yum(m,a[0],b[0]);
      toprak.copy(a[1]).lerp(b[1],l);
      katman.copy(a[2]).lerp(b[2],l);
      tepe.copy(a[3]).lerp(b[3],l);
    }

    const ds=[0,.6,1.2,1.8,2.4,3,3.6,4.2,4.8,5.4,6,6.6,7.2,8,9,10,11.5,13,15,17,19,22,25,28,32,36,40,45,51,58,66,76,90,110,140,190,260];
    ds.unshift(...ds.slice(1).reverse().map(x=>-x));
    // Orta yol ve iki omuzda ayrıntının tamamı kalır. Uzak yamaçta
    // farklı aralıkları aynı kenardan üçgenleyerek çatlak bırakma.
    const sablon=new Map();
    function serit(steps){
      if(sablon.has(steps))return sablon.get(steps);
      const indeks=[],n=ds.length;
      function atla(x){return abs(x)<13?1:abs(x)<25?2:5}
      for(let j=1;j<n;j++){
        const a=atla(ds[j-1]),b=atla(ds[j]);
        let sol=0,sag=0;
        while(sol<steps||sag<steps){
          const u=sol*n+j-1,v=sag*n+j;
          if(sol>=steps||sag<steps&&sag+b<=sol+a){
            indeks.push(u,v,v+b*n);sag+=b;
          }else{
            indeks.push(u,v,u+a*n);sol+=a;
          }
        }
      }
      const dizi=new T.Uint16BufferAttribute(indeks,1);
      sablon.set(steps,dizi);
      return dizi;
    }

    for(let start=-320;start<1640;start+=40){
      const p=[],idx=[],c=[],uv=[],oyuk=[],n=ds.length;
      const kirik=!col&&start>=320&&start<520;
      const steps=start<-40||start>1360?10:kirik?(pc?120:80):pc?80:col&&start>=1280?30:50;
      for(let i=0;i<=steps;i++){
        const m=start+i*40/steps,mid=yol.egri(m);
        if(col)tonla(m);
        ds.forEach((d,j)=>{
          const x=mid+d,y=yuk(x,m,d), a=abs(d),k=i*n+j;
          p.push(x,y,-m);uv.push(d/12,m/12);
          if(!col)oyuk.push(kirik?yol.cukur(m,d):0);
          const f=.5+.5*sin(.72*x+.67*m+sin(x-m))*.5+.25*cos(m*.27-x*.47);
          if(col)renk.copy(toprak).lerp(katman,f).lerp(tepe,yum(a,6,32)*(.73+.24*sin(.13*m+x*.3)));
          else renk.setHex(0x3fa351).lerp(ton.setHex(0xc7ea53),f).lerp(ton.setHex(0x328950),yum(a,7,17)*.87);
          c.push(renk.r,renk.g,renk.b);
          if(i&&j)idx.push(k-n-1,k-n,k,k-n-1,k,k-1);
        });
      }
      const g=geo(p,idx,c);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      if(!col)g.setAttribute('oyuk',new T.Float32BufferAttribute(oyuk,1));
      const o=new T.Mesh(g,zemin);o.receiveShadow=true;grup.add(o);
      // Uzak yüzeyin ortak sınırlarını koru. Yalnız ara sıraları seyrelt.
      const seyrek=[], aralik=col?10:5;
      for(let i=aralik;i<=steps;i+=aralik)for(let j=1;j<n;j++){
        const k=i*n+j;
        seyrek.push(k-aralik*n-1,k-aralik*n,k,k-aralik*n-1,k,k-1);
      }
      ufuk.push({o,start,yakin:pc?g.index:serit(steps),uzak:new T.Uint16BufferAttribute(seyrek,1)});
    }
    function geo(p,idx,c){
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
    }
    // Her parça yatay kesitlerden yükselir. [yükseklik, en, renk, derinlik, x, z].
    let p=[],idx=[],c=[],golgeIdx=[];
    // Gölge için ana örneğin silüetini koruyan ikinci üçgen dizisi.
    // Aynı tepe noktalarını kullanır. Bambu boğumları ve çok küçük
    // lifler, yalnız yakın yüzeyde görünür; dış çizgiyi etkilemez.
    function golgeKesiti(k,n,tab){
      const tur=Math.max(3,Math.ceil(n*.57));
      let once=0;
      for(let j=1;j<tab.length;j++){
        if(j+1<tab.length&&tab.length>9&&j%5!==0)continue;
        const a=k+n*once,b=k+n*j;
        for(let i=0;i<tur;i++){
          const u=Math.floor(n*i/tur),v=Math.floor(n*((i+1)%tur)/tur);
          if(tab[once][1]>.001)golgeIdx.push(a+u,a+v,b+v);
          if(tab[j][1]>.001)golgeIdx.push(a+u,b+v,b+u);
        }
        once=j;
      }
    }
    function kat(x,y,z,n,tab,dalga=0,aci=0){
      if(!pc)golgeKesiti(p.length/3,n,tab);
      for(let i=0;i<tab.length;i++){
        const [h,w,b,d=w,u=0,v=0]=tab[i];renk.setHex(b);
        for(let j=0;j<n;j++){
          let a=TAU*j/n+aci,l=1+dalga*(sin(a*3+1)+.5*cos(a*5-2+h*.27));
          const k=p.length/3,jj=j===n-1?k+1-n:k+1;
          p.push(x+u+w*sin(a)*l,y+h,z+v+d*cos(a)*l);
          const f=1+dalga*1.65*cos(a*4+1);
          c.push(renk.r*f,renk.g*f,renk.b*f);
          if(i){if(tab[i-1][1]>.001)idx.push(k-n,jj-n,jj);if(w>.001)idx.push(k-n,jj,k);}
        }
      }
    }
    function top(x,y,z,w,h,d,b,n=7,dalga=0){
      kat(x,y,z,n,[[-h,.001,b],[-h*.53,w*.84,b,d*.84],[0,w,b,d],[h*.68,w*.76,b,d*.76],[h,.001,b]],dalga);
    }
    function tas(x,y,z,w,h,d,b,ust=b){
      kat(x,y,z,4,[[0,.001,b],[0,w*1.25,b,d*1.25],[.11*h,w*1.414,b,d*1.414],[h*.87,w*1.414,b,d*1.414],[h,w*1.23,ust,d*1.23],[h,.001,ust]],0,PI/4);
    }
    function dal(x,y,z,u,h,v,w,d,b,n=6){
      kat(x,y,z,n,[[0,w,b],[h-y,d,b,d,u-x,v-z]]);
    }
    function yap(x,y,z,a,w,l,h,b,t){
      const u=sin(a),v=cos(a),k=p.length/3;
      for(const [f,s,j,m] of [[0,0,0,b],[.45,w,.72,b],[.45,-w,.72,t],[.5,0,.84,t],[1,0,1,t]]){
        p.push(x+f*l*u+s*v,y+h*j,z+f*l*v-s*u);renk.setHex(m);c.push(renk.r,renk.g,renk.b);
      }
      idx.push(k,k+3,k+1,k,k+2,k+3,k+1,k+3,k+4,k+2,k+4,k+3);
    }
    // Sap boyunca parabolik eğri. Yaprağın eğrisini ve kenardaki
    // kıvrılmayı aynı kesitlerde ör, sırttaki parlak damarı koru.
    function dugum(x,y,z,b,carpan=1){
      const k=p.length/3;p.push(x,y,z);renk.setHex(b).multiplyScalar(carpan);
      c.push(renk.r,renk.g,renk.b);return k;
    }
    function palmiye(x,y,z,a,l,h,w,sark,taban,uc,n){
      const X=sin(a),Z=cos(a);
      let k=dugum(x,y,z,taban,.69);
      for(let j=1;j<=n;j++){
        const t=j/(n+1),u=sin(t*PI),ww=w*pow(u,.65)*(j===2?1.18:1),e=ww*.21*cos(a*3+t*5);
        const xx=x+l*X*t+e*Z,zz=z+l*Z*t-e*X,yy=y+h*t+sark*u;
        const yeni=dugum(xx-Z*ww,yy-ww*.21,zz+X*ww,j===n?uc:taban,1.12);
        dugum(xx,yy+.12*ww,zz,j===1&&n>2?taban:uc,1.19);
        dugum(xx+Z*ww,yy-ww*.37,zz-X*ww,j===n?uc:taban,.74);
        if(j===1)idx.push(k,yeni,yeni+1,k,yeni+1,yeni+2);
        else for(let i=0;i<=1;i++)idx.push(k+i,yeni+i,yeni+i+1,k+i,yeni+i+1,k+i+1);
        k=yeni;
      }
      const son=dugum(x+l*X,y+h,z+l*Z,uc);
      idx.push(k,son,k+1,k+1,son,k+2);
    }
    function nil(x,y,z,w,b,a,egim){
      const u=cos(a),v=sin(a),h=cos(egim),l=sin(egim);
      const nok=(X,Y,Z,renk,f)=>dugum(x+w*(X*u+v*(Z*h-Y*l)),y+w*(Y*h+Z*l),z+w*((Z*h-Y*l)*u-v*X),renk,f);
      for(let i=0;i<6;i++){
        const t=TAU*i/6,U=sin(t),V=cos(t);
        function yaprak(X,Y,Z,b,f){return nok(X*U+Y*V,X*V-Y*U,Z,b,f)}
        const k=yaprak(.09,0,0,b,.42);
        yaprak(.67,-.42,.11,b,.83);
        yaprak(1.09,-.21,.17,b,.99);
        yaprak(1.05,.28,.23,b,1.51);
        yaprak(.68,.45,.09,b,1.18);
        yaprak(.78,0,.26,b,1.38);
        idx.push(k,k+1,k+5,k+1,k+2,k+5,k+2,k+3,k+5,k+3,k+4,k+5,k+4,k,k+5);
      }
      const k=nok(0,0,.47,0xffec83,1.2);
      for(let j=0;j<7;j++){
        const u=TAU*j/7;nok(.38*sin(u),.38*cos(u),.22,j<3?0xfcbe26:0xf7851b,1);
        idx.push(k,k+1+j,k+1+(j+1)%7);
      }
    }

    function kalip(ad,uzak,golge=true,bitki=0,cift=!!bitki){
      const adet=idx.length;
      const sade=!pc&&golge&&golgeIdx.length>0&&/Sarmaşık ağacı|Mor çiçekli ağaç|Bambu korusu|Akasya ağacı/.test(ad);
      const g=geo(p,idx,c);
      if(sade)g.setIndex(idx.concat(golgeIdx));
      p=[];idx=[];c=[];golgeIdx=[];
      if(sade){g.setDrawRange(0,adet);g.userData.golgeIlk=adet;}
      const o={ad,g,uzak:uzak*(pc?1.42:1),golge,bitki,cift,l:[]};kaliplar.push(o);return o;
    }
    let gecit=false;
    // Nesne ile toprak arasındaki kısa gölge zemine bir kez boyanır.
    // Işık haritasından daha uzakta da aynı konumda ve aynı koyulukta kalır.
    function dipBoya(m,x,r,guc){
      const lo=Math.max(0,Math.floor((m-r+320)/40)),hi=Math.min(ufuk.length-1,Math.floor((m+r+320)/40));
      for(let j=lo;j<=hi;j++){
        const {o,start}=ufuk[j],a=o.geometry.attributes,adim=(a.position.count/ds.length-1)/40;
        const ilki=Math.max(0,Math.floor((m-start-r)*adim)),son=Math.min(40*adim,Math.ceil((m-start+r)*adim));
        for(let i=ilki;i<=son;i++){
          const ym=start+i/adim,orta=yol.egri(ym),dx=x-orta;
          const uc=(ym-m)*(ym-m);
          for(let k=0;k<ds.length;k++){
            const q=ds[k]-dx;
            if(q>r)break;
            if(q< -r)continue;
            const t=1-(q*q+uc)/(r*r);if(t<=0)continue;
            const h=3*(i*ds.length+k),w=t*t*guc;
            a.color.array[h]*=1-w;a.color.array[h+1]*=1-.92*w;a.color.array[h+2]*=1-.53*w;
          }
        }
      }
    }

    function koy(k,m,d,s=1,a=0,h=s,b=0){
      let x=yol.egri(m)+d;
      if(!col&&m>5&&m<211&&abs(x-m*.232)<5+m*.126){
        if(k.ad==='Orman tepeleri'&&m>40)return;
        if(k.ad==='Falez çağlayanı'&&m>103&&m<150){
          d-=2.46;x=yol.egri(m)+d;
        }
        if(k.ad==='Bambu korusu'&&m<148)return;
        if(/ağacı|koru$/.test(k.ad)&&m<100)return;
      }
      if(!col&&m>5&&m<150&&abs(x-m*.03)<7+m*.14){
        if(k.ad==='Yelpaze'){s*=.77;h*=.86;}
        else if(k.ad==='Orman tepeleri'){s*=.57;h*=.41;}
        else if(k.ad==='Mor çiçekli ağaç'||k.ad==='Sarmaşık ağacı'){s*=.78;h*=.74;}
      }
      if(!col&&!gecit){
        if(m>339&&m<519&&abs(d)<16){
          // Kuru köklerin ucu ve dik duvardaki taşlar boşta kalmasın.
          const uc=abs(((m-329)%50)-25);
          if(uc<7.18&&abs(d)<10.13)return;
          if(uc<11.24&&/ağacı/.test(k.ad)){
            d=Math.sign(d)*Math.max(abs(d),11.4+s*3.33);
            x=yol.egri(m)+d;
          }
          if(uc<8.27&&k.ad==='Kıyı taşları'&&abs(d)<11.32)return;
        }
        // Zıplayınca iki ucu da genişleyen mantarların etrafında
        // dairesel boşluk; her iki yönden görünüşte de çimenler geride.
        if(abs(d)<7&&(m>191&&m<324&&[197,233,282,318].some(z=>abs(m-z)<3.1)||abs(m-1221)<3.34)){
          const pay=6.12+.68*s;
          if(abs(d)<pay){d=Math.sign(d)*pay;x=yol.egri(m)+d;}
        }
        if(m>101&&m<133&&d>8&&d<24&&(k.ad==='Mor çiçekli ağaç'||k.ad==='Sarmaşık ağacı'))return;
        if(k.ad==='Orman tepeleri • koru'&&m<151&&m>0){
          if(m>73&&m<129&&d>0||m<40&&d<0)return;
          s*=.79;
        }
        if(m<115&&m>2&&k.ad==='Orman tepeleri')h*=.46;
        if(m>1247||m>1237&&abs(d)>8||m>1239&&k.uzak>90)return;
      }
      if(col&&m>1073&&m<1094&&d< -5&&d> -14&&k.ad!=='Bozkır çiçeği')return;
      if(col&&k.ad==='Kumtaşı bacaları'&&abs(d)<23&&(d<0?[718,785,845]:[750,815,878]).some(z=>abs(z-m)<8.5))return;
      if(!col&&m>1325&&m<1343&&d<0&&d> -18)return;
      if(col&&m< -12)return;
      // Girişte sağdan katılan Spino'nun omzuna ve kuyruğuna yer aç.
      if(col&&m>15&&m<83&&d>5&&d<9.5&&/kaktüs|gülü/.test(k.ad)){
        d+=2.29;x=yol.egri(m)+d;
      }
      if(col&&d>0){
        if(m>292&&m<410&&/bacaları|Kayalık kuleler|Peribacası/.test(k.ad))return;
        if(m>=410&&m<475&&x>28&&/bacaları|Kayalık kuleler/.test(k.ad))return;
        if(m>310&&m<358&&d>12&&k.ad==='Yassı katmanlar')return;
      }
      if(col&&k.ad==='Çiçekli kaktüs'&&[76,185,384,457,512,945,1165,1220].some(t=>abs(t-m)<5.8))return;
      if(col&&m>1292&&m<1324&&abs(d)<17)return;
      if(col&&m>1284&&m<1329&&k.ad==='Kumtaşı bacaları'&&abs(d)<32){
        d+=Math.sign(d)*6;x=yol.egri(m)+d;
      }
      if(col&&m>544&&m<692&&abs(d)<20&&abs(d)>8&&[560,582,614,650,681].some(a=>abs(a-m)<7))return;
      mat.compose(v.set(x,yuk(x,m,d)+b,-m),q.setFromAxisAngle(dikey,a),olcek.set(s,h,s));
      k.l.push({m,mat:mat.clone()});
      if(abs(d)>4.8&&abs(d)<21){
        const t=k.ad;
        if(/ağacı|sütun|muhafız|bacaları|katmanlar/.test(t))dipBoya(m,x,s*3.54,.43);
        else if(/kaktüs|Yelpaze|Prizma|gülü|Bambu/.test(t))dipBoya(m,x,s*1.88,.37);
        else if(/taşları|çakıllar/.test(t)&&s>.46)dipBoya(m,x,1.44*s,.47);
      }
    }
    const kaya=col?0xc65e43:0x557978, acik=col?0xffb057:0x9dac81;
    kat(0,0,0,8,[[-1.54,.83,kaya,.7],[.23,1,kaya,.77],[.58,.71,acik,.64],[.72,.38,acik,.38],[.74,.001,acik]],.18);
    const cakil=kalip('Kıyı taşları',49,pc);
    for(let i=0;i<12;i++){
      const w=ar(.044,.081),l=ar(.15,.52),h=ar(.18,.72);
      palmiye(0,-.073,0,i*2.4,l,h,w,.083,col?0x995826:0x2e8e42,col?0xffdc65:0xc8ed47,pc?3:1);
    }
    const ot=kalip('Otlar',36,false,.72);
    for(const s of [-1,1]){
      for(let m=-20;m<1350;m+=ar(.41,1.45)){
        koy(cakil,m,s*ar(4.91,7.6),ar(.07,.28),m);
        koy(ot,m,s*ar(4.48,7.83),ar(.28,.92)*(col?.58:1),m);
      }
      for(let m=-25;m<1370;m+=ar(1.6,4))koy(cakil,m,s*ar(9,15),ar(.6,2.15),m);
    }
    if(!col){
      const yesil=0x3baa50,fistik=0xace842,zumrut=0x117355,altin=0xf8c644,tasR=0x538681,tasA=0x96b67a;
      function cicek(x,y,z,w,b){
        for(let j=0;j<5;j++){
          const a=j*TAU/5;top(x+sin(a)*w*.76,y+cos(a)*w*.69,z,w*.62,w*.64,w*.34,b,5);
        }
        top(x,y,z+w*.27,w*.51,w*.51,w*.33,0xffd037,5);
      }
      const cicekler=[0xf04f9c,0xff7033,0x9d5af9].map((b,j)=>{
        const sur=DV.rasgele(757+j);
        for(let i=0;i<7;i++)palmiye(0,-.093,0,TAU*i/7,.22+.39*sur(),ar(.21,.59),.12,.155,zumrut,yesil,2);
        for(let i=-1;i<=1;i++){
          const x=i*.26,z=i===0?.15:-.1,h=.9-.38*abs(i)+.23*sur(),w=i===0?.24:.145;
          dal(0,0,0,x,h,z,.034,.021,zumrut,4);
          nil(x,h,z,w,i===-1?0xffcb50:b,.74*i,.35+.64*sur());
        }
        return kalip('Yıldız çiçeği',42,false,.52);
      });
      for(let j=0;j<17;j++){
        const a=2.4*j,l=ar(.25,.56),w=ar(.6,2),h=ar(1.1,2.6),
          b=sec([0x146b53,0x197b42]),t=sec([0x81dc42,0x39c474,0xa5ec4e]);
        palmiye(0,-.28,0,a,w*(j<9?1.34:1),h*(j<9?.51:1.04),l,.57,b,t,pc?5:3);
      }
      const egrelti=kalip('Yelpaze',68,false,.49);
      // Eğreltilerde iki yanda giderek küçülen yaprakçıklar, bir kıvrık
      // genç sürgün ve dipten koyulaşan gövde.
      for(let i=0;i<5;i++){
        const a=2.4*i,X=sin(a),Z=cos(a),h=.55+.27*sin(i),l=1.16+.31*cos(i);
        const N=pc?11:7;
        for(let j=0;j<N;j++){
          const t=j/N,f=(j+1)/N,x=X*t*l,z=Z*t*l,y=t*h+.51*sin(t*PI)-.075;
          const w=.18*(1-t*t)+.012;
          for(const s of [-1,1]){
            const k=dugum(x,y,z,0x136850);
            dugum(x+s*Z*w+.062*X,y+.114,z-s*X*w+.062*Z,0x2b9552);
            dugum(x+s*Z*w*1.28+.26*X,y+.096,z-s*X*w*1.28+.26*Z,j>4?0xcce738:0x79d443);
            dugum(x+.15*X,y+.046,z+.15*Z,0x5eb73e);
            idx.push(k,k+1,k+3,k+1,k+2,k+3);
          }
          const k=dugum(x-.022*Z,y,z+.022*X,0x8bce46);
          dugum(x+.022*Z,y,z-.022*X,0xbdd831);
          dugum(X*f*l-.022*Z,h*f+.51*sin(PI*f)-.075,Z*f*l+.022*X,0x58a131);
          dugum(X*f*l+.022*Z,h*f+.51*sin(PI*f)-.075,Z*f*l-.022*X,0xbbe947);
          idx.push(k,k+1,k+3,k,k+3,k+2);
        }
      }
      dal(0,-.09,0,0,1.07,0,.054,.032,0x61992b,4);
      for(let i=0;i<=13;i++){
        const t=i*.59,w=.19-.011*i;
        const k=dugum(.19-cos(t)*(w+.036),1.07+sin(t)*(w+.036),0,0x519530);
        dugum(.19-cos(t)*(w-.036),1.07+sin(t)*(w-.036),.02,0xc3ea34);
        if(i)idx.push(k-2,k,k+1,k-2,k+1,k-1);
      }
      const kivrik=kalip('Genç eğrelti',47,false,.39);
      const fr=DV.rasgele(554);
      for(const s of [-1,1])for(let m=12;m<1290;m+=2.8+fr()*5.6){
        const w=.73+.37*fr();koy(kivrik,m,s*(5.7+fr()*2.5),w,fr()*PI,w);
      }

      for(let j=0;j<(pc?3:2);j++){
        const x=j*.79-.65,z=.42*cos(j*3.4),eg=j*.12-.084,H=ar(10,16),b=[0x58b343,0x86d244,0x27a954][j],tab=[[-.7,.28,zumrut]];
        for(let h=.4;h<H;h+=pc?1.53:1.93){
          const w=.24-.008*h;
          for(const [dy,l,t] of (pc?[[-.1,w,b],[0,w*1.25,0xd2ea61],[.074,w*1.22,zumrut],[.13,w,b]]:[[-.14,w,b],[0,w*1.3,0xd2ea61],[.11,w,zumrut]]))tab.push([h+dy,l,t,l,eg*(h+dy)]);
          if(h>3&&r()<.64)for(let i=0;i<5;i++)yap(x+eg*h,h,z,2*j+i*.42,.16,ar(1,2),ar(-.42,1.48),yesil,fistik);
        }
        kat(x,0,z,pc?8:5,tab);
      }
      const bambu=kalip('Bambu korusu',85,true,.37);
      function sarkac(x,y,z,h,b){
        let u=x;
        for(let i=1;i<=7;i++){
          const t=y-h*i/7,w=x+.19*sin(i*1.5+x);
          dal(w,t,z,u,t+h/7,z,.06,.065,b,4);
          yap(w,t,z,(i%2?1:-1)*1.4,.14,.46,-.3,yesil,fistik);u=w;
        }
      }
      // Taçlar basık kubbeler. En alt halkada morumsu gölge,
      // üstte parlak güneş kenarı. Ağaçların altında gök kapanmaz.
      function tac(x,y,z,w,h,t,b,n){
        kat(x,y,z,n,[
          [-h,.001,b],[-.58*h,w*.69,b,w*.65],[0,w,t,.88*w],
          [.67*h,w*.78,t,.71*w,-.08*w],[h,.001,t,.001,-.14*w]
        ],.095);
      }
      function agac(t){
        const b=0x824434;
        kat(0,0,0,11,[[-2.5,2,b],[.48,1.36,0xb26434],[3,.78,0xc16a35,.74,.34],[5,.83,b,.8,.24],[8,.51,0xaa5537,.52,-.32]],.14);
        for(let j=0;j<5;j++){
          const a=j*2.4,x=sin(a)*3,z=cos(a)*3,y=ar(6.6,9.3);
          kat(0,0,0,5,[[-1.58,.51,b,.51,x*1.18,z*1.18],[.23,.53,0xb9572e,.53,x*.63,z*.63],[2,.61,b,.61,x*.23,z*.23]]);
          dal(.22,4.3,0,x,y,z,.58,.3,b);
          if(!t&&j%2===0)sarkac(x,y,z,ar(3.6,6.4),zumrut);
          tac(x,y,z,2.89,1.44,t?0xc950c8:0x5bc347,t?0x723479:0x17543d,pc?13:9);
          tac(x-.53,y+.94,z,2.34,1.32,t?0xfb88d9:fistik,t?0xa543be:0x45a334,pc?11:8);
          if(pc||j%2===0)tac(x*1.36,y+.16,z*1.36,1.31,.65,t?0xff98cb:0x96d73d,t?0xa84292:0x327233,pc?9:6);
        }
        tac(0,10,0,3.76,2.31,t?0xffb9ed:0xa5e645,t?0xcf54b3:0x4da139,pc?14:10);
        return kalip(t?'Mor çiçekli ağaç':'Sarmaşık ağacı',pc?140:115);
      }

      const mor=agac(true),orman=agac(false);
      // Sarmaşıklar yolun üstünde birbirine dolanır. Sarkan uçlar taşıtların üstünde kalır.
      for(let i=0;i<30;i++){
        const x=-12+i*.8,y=10.1+x*x*.034+cos(x)*.19,yy=10.1+(x+.8)*(x+.8)*.034+cos(x+.8)*.19;
        dal(x,y,-.2,x+.8,yy,-.2,.14,.14,0x547037,5);
        if(i%2===0)sarkac(x,y,0,1.46+sin(x)*.75,zumrut);
        yap(x,y,0,i*2.3,.31,.82,.48,yesil,fistik);
        if(i%4===1)cicek(x,y-.54,.09,.27,i%8===1?0xff538d:0xffca37);
      }
      const kanopi=kalip('Çiçekli sarmaşık',115,false,.16);
      for(const m of [366,412,425,490,524,583,662,701]){
        koy(kanopi,m,0,1,0,1.04+.11*sin(m));
        for(const s of [-1,1])koy(orman,m,s*13,1.46,.3*m);
      }
      // Silsileyi tek tek yüksek koniler yerine uzanan, ağaçlı
      // sırtlar hâlinde çiz. Arkadaki yumuşak tepe soğuk, tepesi açık.
      kat(0,0,0,10,[[-1,.76,0x135f56],[0,1,0x1b8859,.9],[.46,.86,0x29a76c,.79],[.7,.36,0x8dd958,.48],[.73,.001,0x97d257]],.066);
      const kume=kalip('Orman tepeleri',275,false);
      // İkinci kat, eğrilerin iki taraftan da okunabildiği yerlerde
      // alçak çalılık ve pembe korular.
      for(let j=-1;j<=1;j++){
        const x=3.18*j,z=j===0?2.36:-.53,y=j===0?3.69:2.27;
        kat(x,0,z,7,[[-3,.85,0x794234],[.41,.74,0x9a4a32],[y,.41,0xc26936,.43,.34]]);
        tac(x,y,z,3.22,1.68,0x73ca42,0x1b6f47,8);
        tac(x-.56,y+1.1,z,2.41,1.56,j>0?0xe887c1:0xb3e447,j>0?0x9d4bbb:0x389a3d,8);
      }
      const copa=kalip('Orman tepeleri • koru',131,false);
      const dalR=DV.rasgele(48740);
      for(const s of [-1,1])for(let m=-5;m<1237;m+=6+dalR()*6){
        if(m>318&&m<716||m>746&&m<951||m>1110)continue;
        const w=.9+dalR()*.61,mesafe=m<136?13.92+dalR()*8:19+dalR()*10;
        koy(copa,m,s*mesafe,w,m,w*(.88+.31*dalR()),-.54);
      }
      // Falezler arasından süzülen ince şelale. Su ve köpük aynı
      // kabartmanın içinde. Koyu aralıklar kayaya, ışık suya düşer.
      for(let i=-2;i<=2;i++){
        const x=i*2.68,z=-.36-.56*cos(i*1.44),y=11.81-abs(i)*.75+sin(i*3.6);
        kat(x,0,z,7,[[-11,3.45,0x395574],[2,2.46,0x546fa1],[.83*y,2.31,0x7486ad],[y,2.19,0x8990a6],[y+.24,2.31,0x6ed448],[y+.54,.001,0x99e141]],.079);
        if(i!==0)tac(x,y+.74,z+.86,2.51,1.12,0x80d142,0x1a834f,7);
      }
      for(let i=0;i<=10;i++){
        const t=i/10,y=12.48-20.14*t,z=1.65+2.14*pow(t,.48)+2.5*t*t;
        for(let j=0;j<=12;j++){
          const x=(j-6)*(.358+.079*t),k=dugum(x,y,z+.12*cos(j*2.9),j%4===0?0xc2ffff:j%3===0?0x67edff:0x11c7df);
          if(i&&j)idx.push(k-14,k-13,k,k-14,k,k-1);
        }
      }
      for(let i=0;i<17;i++)top(2.64*cos(i*5),-2.27+.38*sin(i),5.81+.71*sin(i*4),.76,.59,.68,0xc4fcff,6);
      for(let i=0;i<9;i++)top(3.67*cos(i*5),-3.09,5.3+.98*sin(i*4),1.1,1.4,1.2,0x58728f,6);
      for(const s of [-1,1]){
        for(let i=0;i<4;i++){
          const x=s*(2.68+.66*i),y=11.63-.41*i,z=2.68+.34*cos(i);
          tac(x,y,z,1.46,.67,0x92d338,0x267449,7);
          sarkac(x,y,z+.53,3.58+1.4*sin(2*i),0x236650);
        }
        for(let i=0;i<5;i++){
          const x=s*(2.74+.19*cos(i*3)),y=7.19-i*1.82;
          top(x,y,2.18+.25*i,1.44,1.85,1.53,0x7184a3,6,.11);
        }
      }
      const su=kalip('Falez çağlayanı',162,false,0,true);
      for(const [m,d,w,a] of [[75,-21,.98,1.24],[121,16.81,.94,-1.19],[177,-21,1.18,1.01],[285,22,1.39,-1.14],[606,-24,1.35,.92],[704,23,1.11,-.83],[990,-26,1.41,1.67],[1073,24,1.06,-2.17]])
        koy(su,m,d,w,a,w,-1.39);


      // Altın kakmalı küpler, kilit taşındaki güneş ve ıslak yosun.
      function rozet(x,y,z,w,h,b,d=.083,n=4){
        const k=dugum(x,y,z+d*1.34,b,1.21);
        for(let j=0;j<n;j++){
          const a=j*TAU/n;
          dugum(x+w*sin(a),y+h*cos(a),z,b,.87+.34*cos(a));
          idx.push(k,k+1+(j+1)%n,k+1+j);
        }
      }
      function oyma(y,f){
        for(let j=-1;j<=1;j++){
          const x=j*.79;
          rozet(x,y,1.32,.359,.518,0x133d53);
          rozet(x,y,1.38,.282,.38,j%2?altin:0x3ffada);
          rozet(x,y,1.44,.119,.2,j%2?0x982a22:0x106275);
        }
        if(f){
          tas(0,y-.61,0,1.36,.094,1.36,altin);
          tas(0,y+.53,0,1.36,.079,1.36,altin);
        }
      }
      tas(0,-4,0,1.49,4.24,1.49,tasR,tasA);
      for(let j=0;j<5;j++){
        const h=j*1.46;
        tas(0,h,0,1.3,1.44,1.3,j%2?0x287879:tasR,tasA);
        if(j===1||j===3)oyma(h+.73,j===3);
        else if(j===2){
          for(const s of [-1,1]){
            rozet(.89*s,h+.72,1.322,.26,.27,0x24e9cd);
            tas(.61*s,h+.52,1.29,.16,.095,.09,altin);
            tas(.73*s,h+.43,1.29,.047,.21,.09,altin);
          }
          rozet(0,h+.71,1.32,.53,.64,0x173c55);
          rozet(0,h+.71,1.42,.41,.5,altin);
          rozet(0,h+.71,1.5,.26,.34,0xffeb7e);
        }
        if(j===0||j===4)tas(0,h+.1,0,1.35,.18,1.35,j===4?altin:zumrut);
      }
      tas(0,7.27,0,1.72,.63,1.72,tasA);
      top(0,7.9,0,1.72,.37,1.78,yesil,9,.15);
      for(let j=-1;j<=1;j++)sarkac(j,8,1.7,ar(2,5),zumrut);

      const sutun=kalip('Yosunlu sütun',123);
      // Gülümseyen taş üçboynuz. Altın kakmalar ve turkuaz gözler.
      tas(0,-4,0,2.73,4.12,2.73,tasR,tasA);
      for(let i=0;i<3;i++)tas(0,i*.86,0,2.52-.2*i,.85,2.5-.2*i,tasR,tasA);
      tas(0,2.53,0,2.3,.26,2.28,altin);
      top(0,4.8,-.44,2.75,2.84,1,tasR,13);
      for(let j=-4;j<=4;j++){
        const a=j*.375;top(sin(a)*2.46,4.8+cos(a)*2.52,-.17,.56,.64,.58,j%2?tasA:altin);
      }
      top(0,4.74,.54,1.92,1.97,1.51,tasA,13);
      top(0,3.63,1.59,1.61,.94,1.05,tasR,12);
      top(0,3.84,1.61,1.67,.84,1.12,tasA,12);
      for(const s of [-1,1]){
        top(s*.91,5.17,1.84,.52,.54,.24,0x164951,10);
        top(s*.91,5.18,2.03,.32,.35,.12,0x48f6ce);
        top(s*.91-.052,5.17,2.11,.19,.22,.076,0x0e3b48);
        top(s*.91-.12,5.28,2.17,.089,.089,.053,0xfffbbe,5);
        for(let j=0;j<5;j++){
          const f=j*.18,F=f+.18;
          const k=dugum(s*f,3.42+.41*f*f,2.64-.17*f*f,0x133447);
          dugum(s*F,3.42+.41*F*F,2.64-.17*F*F,0x133447);
          dugum(s*f,3.54+.33*f*f,2.66-.17*f*f,0x133447);
          dugum(s*F,3.54+.33*F*F,2.66-.17*F*F,0x133447);
          if(s>0)idx.push(k,k+1,k+3,k,k+3,k+2);
          else idx.push(k,k+3,k+1,k,k+2,k+3);
        }
        top(s*.64,4.12,2.59,.18,.13,.11,0x225963);
        dal(s*1.1,5.75,1.54,s*1.5,7.39,2.36,.43,.018,0xffde89,9);
      }
      dal(0,4.31,2.12,0,5.36,2.75,.34,.016,altin,8);
      const bekci=kalip('Üçboynuz muhafız',148);
      // Güneş terasına çıkan gerçek basamaklar. Yamaçta durduğu için
      // temel, en alt basamaktan daha derin.
      tas(0,-13,0,12,13.38,12,tasR,tasA);
      for(let i=0;i<8;i++){
        const w=11-i;
        tas(0,i*2.1,0,w,2.09,w,tasR,tasA);
        tas(0,i*2.1+1.8,0,w+.14,.32,w+.14,i%2?yesil:tasA);
        for(let j=0;j<4;j++)tas(0,i*2.1+.525*j,w+.79-.25*j,2.42,.53,.45,j%4===3?0xf6bd4b:0x7c9f8d);
        for(const s of [-1,1]){
          tas(s*2.56,i*2.1,w+.42,.25,2.26,.83,0x1d5c65,altin);
          rozet(s*2.56,i*2.1+1.21,w+1.28,.19,.52,0xf6cf43);
        }
      }
      tas(0,16.8,0,3.2,3.6,3.2,tasR);
      tas(0,20.35,0,3.76,.84,3.76,altin);
      tas(0,16.8,3.22,1.31,2.86,.22,0x133b49);
      for(const s of [-1,1])tas(s*1.43,16.8,3.26,.16,3.33,.33,altin);
      for(let j=-4;j<=4;j++){
        const a=j*.374;
        rozet(2.21*sin(a),20.84+2.17*cos(a),.14,.48,.74,j%2?altin:0xe5741a,.2);
      }
      rozet(0,20.81,.13,1.89,1.87,0x244561,.23,16);
      rozet(0,20.81,.37,1.57,1.57,0x18f7bf,.32,12);
      rozet(0,20.81,.62,1.1,1.11,0xffc838,.35,12);

      const tapinak=kalip('Basamaklı tapınak',218);
      for(const s of [-1,1]){
        for(let m=-50;m<1430;m+=ar(12,20)){
          koy(kume,m,s*ar(48,66),ar(12,19),m,ar(11,32),-4);
          koy(kume,m,s*ar(26,34),ar(6,12),m,ar(5,13),-2);
        }
        for(let m=-25;m<1390;m+=ar(6,11)){
          const ru=m>730&&m<975||m>1140, on=m<80;
          koy((on?r()<.68:r()<.19)?mor:orman,m,s*(ru?ar(17,23):on?ar(21,30):ar(13,19)),on?ar(.69,1.14):ar(.93,1.72),m);
        }
        for(let m=0;m<1360;m+=ar(1.9,3.2)){
          koy(egrelti,m,s*ar(9,12),ar(.65,1.36),m);
          if(m>135&&m<342||m>970&&m<1140||r()<.09&&m>103)koy(bambu,m,s*ar(9.8,13),ar(.81,1.37),m);
          if(r()<.64)koy(sec(cicekler),m,s*ar(5.3,7.91),ar(.64,1.38),-s*.76+r()-.5);
        }
        for(let m=351;m<724;m+=ar(9,15))koy(orman,m,s*ar(10,13),ar(.84,1.18),m);
        for(const [a,b] of [[732,969],[1142,1340]]){
          for(let m=a;m<b;m+=12){
            const w=ar(.91,1.29),h=ar(.51,1.31);
            const sirano=(m-a)/12;
            if(sirano%4===1&&s<0||sirano%4===2&&s>0||m>=1284)continue;
            koy(sutun,m,s*(9.56+sin(m)*.83),w,-.82*s,h);
          }
          for(let m=a+6;m<b&&m<1272;m+=48)koy(bekci,m,s*10.39,1.12,-s*.88);
          for(let m=a+26;m<b&&m<1278;m+=65)koy(tapinak,m,s*31,1.12,-s*.71,1.08,-2);
        }
      }

    }
    function kumVadisi(){
      const kiremit=0xb74639,kizil=0xd85c3c,bal=0xffad53;
      kat(0,0,0,10,[[-5,5.1,kiremit],[.2,4.6,kizil],[2.2,3.64,bal],[2.61,3.24,kiremit],[4.33,2.44,kizil],[5,2.63,0xff9256],[5.3,2.76,bal],[5.44,2.26,kiremit],[8.04,2.14,kizil],[8.5,2.52,0xff8550],[9.21,2.66,kizil],[9.66,2.51,bal],[9.94,.001,bal]],.125);
      const baca=kalip('Kumtaşı bacaları',235);
      function kemerYap(){
        // Eğriyi radyal halkalarla izle. Ayaklar yamaçların içine uzanır.
        const n=11,ad=24;
        for(let i=0;i<=ad;i++){
          const a=PI*i/ad,u=sin(a),v=cos(a);
          const h=14*u-4*pow(v,16),w=1.38+pow(v,4)*2.1+.23*cos(a*13);
          const b=([bal,kizil,0xff9149,kiremit,kizil,0xe87545,bal,0xee7847,kizil,bal,0xe6753c][Math.floor(u*9)]);
          for(let j=0;j<n;j++){
            const t=TAU*j/n, k=p.length/3,l=j===n-1?k+1-n:k+1;
            const x=12+w*sin(t);
            p.push(v*x,h+u*w*sin(t),cos(t)*w*1.24);
            renk.setHex(b).multiplyScalar(.85+.21*sin(t));c.push(renk.r,renk.g,renk.b);
            if(i)idx.push(k-n,l-n,l,k-n,l,k);
          }
        }
        return kalip('Rüzgâr kemeri',196);
      }
      const kemer=kemerYap();
      // Düz kesilmiş her yüzün kendi normali, bir yüzü boyunca kırılan
      // parlak hat ve saydam iç taşın koyu rengi.
      function prizma(x,y,z,h,w,dx,dz,b,t,j){
        const N=6;
        for(let i=0;i<N;i++){
          const a=TAU*i/N+.32*j,f=TAU/N;
          const isik=[1.18,.51,1.36,.8,.46,1.63][i];
          function yuz(a,r,k,b,m){
            return dugum(x+dx*r+sin(a)*w*k,y+h*r,z+dz*r+cos(a)*w*k,b,m*isik);
          }
          const k=yuz(a,-.19,1,b,.36);
          yuz(a+f,-.19,1,b,.36);
          yuz(a+f,.46+.12*cos(a),1,b,1.1);
          yuz(a,.46+.12*cos(a-f),1,b,.98);
          yuz(a+f,.81+.033*sin(a),1,t,.94);
          yuz(a,.81+.033*sin(a-f),1,t,.74);
          yuz(a,1,0,0xe5fbff,1.2);
          idx.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4,k+3,k+4,k+5,k+5,k+4,k+6);
          if(i%2===0){
            const s=yuz(a,.38,1.014,0xa3ebff,.8);
            yuz(a+.115,.71,1.06,t,1.35);yuz(a,.79,1.014,0xfcffff,1.49);
            idx.push(s,s+1,s+2);
          }
        }
      }
      const kristal=col&&[[0x3041c2,0x48ecf4],[0x6c30ce,0xff9de5],[0x056395,0x77ffff]].map(([b,t],j)=>{
        for(let i=-2;i<=2;i++){
          const x=i*.53,z=cos(i*2),h=6-abs(i)*1.82,w=h*.118;
          prizma(x,0,z,h,w,x*1.24+.24*cos(j),.49*sin(i+j),b,t,i);
        }
        for(let i=0;i<5;i++)prizma(.54*(i-2),-.13,1.28,.83+.53*sin(i*3+1),.17,.31*sin(i),.24,b,t,i);
        return kalip('Prizma',126);
      });

      // Eğrelti yerini sulu yapraklı çöl güllerine bırakır.
      for(let j=0;j<15;j++){
        const a=2.4*j,w=j<8?1.16:.62,h=j<8?.69:1.13,
          x=sin(a)*w,z=cos(a)*w;
        kat(0,-.12,0,5,[[0,.086,0x164755],[h*.52,.24,0x19887b,.24,x*.52,z*.52],
          [h*.84,.15,0x70c676,.15,x*.82,z*.82],[h,.001,0xffbd67,.001,x,z]]);
      }
      for(let j=-1;j<=1;j++){
        const a=j*2.5,x=.38*sin(a),z=.38*cos(a),y=1.4+.32*cos(a);
        dal(0,0,0,x,y,z,.055,.032,0x43835c);
        for(let i=0;i<4;i++)yap(x,y-.12,z,i*1.57,.14,.29,.37,0xe81e51,0xff6e55);
        top(x,y+.12,z,.105,.14,.095,0xffcf2f,5);
      }
      const gul=kalip('Çöl gülü',58,false,.45);
      // Kabuğun kalınlaşan sarmalı ve açık renk büyüme çizgileri.
      let fos;
      if(col){
      const ad=93;
      for(let j=0;j<=ad;j++){
        const t=j/ad,a=TAU*t*2.18,l=.13+1.96*t*t,w=.056+.56*t*t;
        for(let i=0;i<8;i++){
          const b=i*TAU/8, k=p.length/3,h=i===7?k-7:k+1;
          p.push(sin(a)*(l+w*sin(b)),1.38+cos(a)*(l+w*sin(b)),w*cos(b));
          renk.setHex(j%4===0?0xffedb6:j%4===1?0xcf8b52:0xffc876);
          c.push(renk.r,renk.g,renk.b);
          if(j)idx.push(k-8,h,h-8,k-8,k,h);
        }
      }
      top(0,1.36,-.26,1.53,1.56,.28,0xb85f45);
      fos=kalip('Deniz kabuğu fosili',75);
      }
      for(let j=0;j<4;j++){
        const y=j*1.07,w=2.6-j*.32;
        kat(.2*sin(j*2),y,0,8,[[-.84,w*.69,kiremit,.81*w],[0,w,kizil,w*.72],[.46,w*1.04,0xff8646,w*.84],[.68,w*.86,bal,w*.75],[.81,.001,bal]],.15);
      }
      const yigin=kalip('Yassı katmanlar',120);
      if(col)for(const s of [-1,1]){
        for(let m=-30;m<1380;m+=ar(4,12)){
          if(m>710&&m<890)koy(sec(kristal),m,s*ar(7.9,9.4),ar(.18,.52),m);
          else koy(gul,m,s*ar(7.8,10.2),ar(.47,1.08),m);
        }
        for(let m=0;m<1375;m+=ar(13,26)){
          koy(yigin,m,s*ar(14,21),ar(.81,1.8),m,ar(.65,1.52),-1.1);
          if(m>520&&m<680&&r()<.31||m>868&&m<1010&&r()<.24)koy(fos,m+6,s*10.3,ar(.71,1.51),-s*.81);
        }
      }
      const diken=0x248f73;
      kat(0,0,0,9,[[-.4,.31,diken],[2.71,.34,diken],[2.96,.28,0x89ce52],[3.09,.001,0xaada55]],.09);
      for(const s of [-1,1]){
        const h=1.19+s*.35;
        kat(0,0,0,7,[[h-.24,.18,diken],[h,.39,diken,.21,s*.4],[h+.21,.23,diken,.22,s*.74],[h+.97,.21,diken,.21,s*.79],[h+1.17,.01,0xafdf51,.01,s*.79]]);
        for(let i=0;i<4;i++)top(.79*s+.12*sin(i*1.57),h+1.18,.12*cos(i*1.57),.13,.13,.13,0xff496b,5);
      }
      const kaktus=kalip('Çiçekli kaktüs',82);
      if(!col){
        // Aynı kaktüs, katmanlı kaya ve çöl gülleri kapının iki tarafında da görülsün.
        const rr=DV.rasgele(4526),ara=(a,b)=>a+rr()*(b-a);
        kat(0,0,0,9,[[-.44,.93,kiremit,.7],[.23,1,kizil,.77],[.58,.71,0xff8d48,.64],[.72,.38,bal,.38],[.74,.001,bal]],.17);
        const kirik=kalip('Kızıl çakıllar',75,false);
        for(let i=0;i<12;i++)yap(0,-.065,0,i*2.4,ara(.06,.15),ara(.12,.51),ara(.22,.74),0x99843d,0xffdb61);
        const bozkir=kalip('Rüzgâr otu',59,false,.6);
        for(const s of [-1,1]){
          for(let m=1253;m<=1450;m+=ara(12,23))koy(baca,m,s*ara(39,69),ara(1.34,2.63),m,ara(1.5,3.22),-4.61);
          for(let m=1260;m<1410;m+=ara(13,21))koy(yigin,m,s*ara(15,21),ara(1.1,1.89),m,ara(.71,1.32),-1.21);
          for(let m=1254;m<1381;m+=ara(1.94,3.34)){
            koy(kirik,m,s*ara(8.7,14.2),ara(.57,2.15),m,ara(.78,2.1),-.29);
            koy(gul,m+.36,s*ara(7.3,10.4),ara(.45,1.16),m);
          }
          for(let m=1251;m<1368;m+=ara(.45,1.09)){
            const d=s*ara(5.41,8.27);
            koy(kirik,m,d,ara(.083,.38),m);
            koy(bozkir,m+.31,d+s*.51,ara(.33,.85),m);
          }
        }
        for(const [m,d,w,h] of [[1266,-26,1.93,1.44],[1263,23,1.38,1.19],[1282,-22,1.37,1.75],[1289,29,1.44,1.88],[1303,-25,1.66,1.34],[1318,-26,2.13,1.14],[1328,21,1.53,1.56],[1341,-23,1.25,1.82],[1355,28,1.97,2.23],[1385,19,1.84,2.02],[1392,-25,2.05,2.63],[1415,6,2.73,2.86]]){
          koy(baca,m,d,w,m,h,-2.84);
        }
        for(const [m,d,w] of [[1257,-9.6,1.29],[1259,8.2,1.31],[1265,-10,.93],[1273,9.7,1.04],[1278,-9.4,1.48],[1288,11.1,1.63],[1299,-9,.98],[1307,8.8,.92],[1315,-9.2,1.12],[1317,9,1.33],[1323,-10,1.48],[1328,9.6,.95],[1343,-11.2,.94],[1357,10.4,1.27],[1371,-10.8,.8]]){
          koy(kaktus,m,d,w,ara(-.7,.43));
        }
        koy(kemer,1372,1.8,1.19,0,1.03);
        return;
      }
      for(const s of [-1,1]){
        for(let m=-130;m<1530;m+=ar(13,30))koy(baca,m,s*ar(40,83),ar(1.4,4),m,ar(1.3,3.88),-5);
        for(let m=-27;m<1360;m+=ar(12,28)){
          if(m<210||m>350&&m<530||m>700&&m<898||m>1090)koy(baca,m,s*ar(17,25),ar(.81,1.77),m,ar(.61,1.54),-2);
          if(m<195||m>366&&m<680||m>890)koy(kaktus,m,s*ar(8.8,11.4),ar(.7,1.42),ar(-.56,.56));
        }
        for(let m=715;m<885;m+=ar(2.2,5.5)){
          const uygun=!(s<0?[718,785,845]:[750,815,878]).some(z=>abs(z-m)<6);
          koy(sec(kristal),m,s*ar(11,15),ar(.88,2)*(uygun?1:.19),m);
        }
        for(let m=1264;m<1355;m+=ar(6,11))koy(sec(kristal),m,s*ar(11,16),ar(.65,1.48),m);
      }
      for(const m of [76,185,384,457,512,945,1165,1220])koy(kemer,m,0,1.15,0,ar(.91,1.24));
      // Aşınmış kum örtüsü, taş bacaları ve renkli maden damarları.
      const rr=DV.rasgele(6804),u=(a,b)=>a+(b-a)*rr();
      function yan(k,m,s,d,w,h,a=0,b=0){koy(k,m,d*s,w,a,h,b)}
      const golge=0x923348, kir=0xe68b4f;
      function tabaka(y,w,h,x,b,ust,n=11){
        kat(x,y,0,n,[[-.42*h,w*.69,b,w*.68],[0,w,b,w*.79],[.65*h,w*.99,b,w*.81],[.82*h,w,ust,w*.76],[h,.76*w,ust,.59*w],[h,.001,ust]],.104);
      }
      // Eğimli, ay gibi bir sırt. Çöl yolunun açıldığı kıvrımdan sonra yükselir.
      for(let i=0;i<=24;i++){
        const t=i/24,x=(t-.5)*18,damar=sin(t*PI),y=5.3*damar*damar-1.38*t*t-17*pow(1-damar,1.57),z=x*x*.039;
        const k=p.length/3;
        for(const [h,d,b] of [[-22,5,kiremit],[y-9,4,kizil],[y-3.8,2.63,0xed7a36],[y-.71,1.42,0xfead50],[y,.51,0xffd784],[y-.86,-1.34,kizil],[-22,-6,kiremit]])dugum(x,h,z+d,b,.73+.28*t);
        if(i)for(let j=0;j<6;j++)idx.push(k-7+j,k+j,k+1+j,k-7+j,k+1+j,k-6+j);
      }
      const hilal=kalip('Peribacası eteğinde kum',158,false,0,true);
      for(const s of [-1,1])for(let m=208+s*9;m<374;m+=u(12,19))
        yan(hilal,m,s,u(19,26),u(.91,1.46),u(.92,1.41),-s*u(1.12,1.82),-2.9);
      // Görkemli mantar kayaları devrilmeden katmanların üzerinde durur.
      kat(0,0,0,10,[[-5,3.4,golge],[0,3.5,kiremit],[2,2.47,kir],[2.19,2.32,golge],[3,1.78,kiremit],[3.47,1.81,bal],[4.14,1.21,kiremit],[5.41,.86,kiremit],[5.88,1.1,kizil],[6.25,1.23,golge]],.13);
      tabaka(6.12,3.42,1.82,.47,golge,kir);
      tabaka(7.88,3.06,1.42,.17,kizil,0xff9852);
      tabaka(9.1,2.1,.45,.22,kizil,bal);
      const sapka=kalip('Peribacası',175);
      for(const [m,d,w,h] of [[14,-16,1.18,1.4],[108,-23,2.15,1.98],[132,16,1.31,1.75],[196,-19,1.73,1.58],[324,29,1.6,1.39],[389,-15,1.3,1.69],[403,15,1.24,1.6],[421,-18,1.38,2.3],[437,16,1.08,1.49],[471,-22,2.22,1.93],[484,14,1.25,1.6],[500,-17,1.37,2],[876,-19,1.83,1.79],[913,19,1.83,2.28],[1139,-24,1.89,1.58],[1187,15,1.03,1.23],[1261,-16,1.27,1.46]])
        koy(sapka,m,d,w,.59*m,h,-1.1);
      // Uzunboyun Kayası. Sörf tepesinden bakıldığında katmanlı
      // kumtaşı bir dinozorun boynu ve kıvrılan kuyruğu gibi görünür.
      kat(0,0,0,14,[[1.68,.001,golge],[2.09,4.4,golge,2.8],[3.7,7.18,kiremit,3.72],[5,7.61,kizil,4.26],[6.82,6.2,0xfa953e,3.22],[7.37,6.37,bal,3.52],[7.78,5.88,kizil,3.1],[9,4.26,kiremit,2.8],[9.7,2.34,bal,1.83],[9.8,.001,bal]],.079);
      for(const i of [-1,1]){
        const dx=i*4.02;
        kat(dx,0,0,9,[[-15,3.83,golge,4.31],[-.54,2.73,kiremit,3.21],[1,2.31,kizil,2.33],[1.26,2.28,bal,2.41],[2.36,2.25,golge,2.23],[4.29,2.8,kiremit,3.26],[4.88,.001,kir]],.06);
      }
      kat(0,0,0,11,[[-10,3.83,kiremit,3,-5],[3.9,3.8,kizil,2.63,-5],[7.14,2.66,bal,2.24,-6],[8.25,2.48,kiremit,2.34,-7],[10,1.92,kizil,1.67,-7.73],[11.04,2.21,bal,1.75,-8.23],[11.56,2.05,kiremit,1.82,-8.41],[13.3,1.58,kiremit,1.34,-8.81],[16,1.41,kizil,1.14,-9.18],[17.42,1.39,bal,1.22,-9.62]],.093);
      kat(-10.33,17.06,0,12,[[-1.16,2.37,kiremit,1.33,-.48],[-.69,3.1,kizil,1.83,-.51],[.04,3.45,bal,1.94,-.68],[.36,3.36,kiremit,1.97,-.68],[1.28,2.71,kizil,1.85,-.54],[2,1.52,bal,1.34],[2.14,.001,bal]],.06);
      for(let j=-1;j<=1;j+=2){
        top(-10.36,17.61,j*1.91,.82,.74,.28,0x723044,10);
        top(-10.54,17.77,j*2.13,.26,.23,.152,0xffe3a9,6);
        top(-12.73,17.18,j*1.62,.31,.24,.26,0x964844,7);
      }
      for(let j=0;j<7;j++){
        const x=5+j*1.51,w=3.56-j*.39,h=6.67-.83*j+.12*j*j;
        kat(x,0,0,9,[[h-w*1.31,.001,golge],[h-w*.51,w,kiremit],[h,w*.88,kizil],[h+.56,w*.72,bal],[h+.86,.001,bal]],.08);
      }
      const boyun=kalip('Kayalık uzunboyun',231,false);
      koy(boyun,349,27,1.14,-.41,1.02,.17);
      // Yatay bantların oyulduğu yontulmuş, ince uzun karşı kıyı.
      for(let i=-2;i<=2;i++){
        const x=2.67*i,y=12.4+3.7*cos(i*1.91)+1.21*i;
        kat(x,0,0,8,[[-15,3.1,golge],[.09*y,3.82,kiremit],[.29*y,2.66,kizil],[.33*y,2.83,bal],[.37*y,2.51,golge],[.64*y,2.21,kiremit],[.79*y,2.38,kizil],[.83*y,2.48,bal],[.88*y,2.23,golge],[.97*y,2.04,kizil],[y,1.93,kir],[y+.19,.001,bal]],.069);
      }
      const masa=kalip('Kayalık kuleler',221,false);
      for(const [m,d,w,h,a] of [[75,-33,1.43,1.11,.76],[118,42,1.74,1.41,-1.21],[217,34,1.71,1.61,-.51],[266,-32,1.49,.97,1.21],[403,37,1.63,1.77,-1.43],[452,-26,1.54,1.69,1.43],[486,27,1.65,1.78,-1.61],[535,-41,1.66,1.34,.38],[712,-31,1.39,1,.18],[987,-32,1.65,1.31,.32],[1097,36,1.43,.96,.91],[1110,-33,1.71,1.43,1.01],[1168,35,1.79,1.9,-.27],[1196,-32,1.73,1.8,.17],[1277,44,1.68,1.43,-.87],[1316,-31,1.48,1.54,1.23],[1376,26,1.47,1.46,-1.1]])koy(masa,m,d,w,a,h,-4);

      // Şemsiye akasyası. Bir yana eğilen gövde, ısıda seyrelmiş
      // yaprak öbekleri ve sarkan baklalar. Yalnız kuru sürü vadisinde.
      const kabuk=0x673137,acikKabuk=0xb95734;
      kat(0,0,0,8,[[-2.34,1.01,kabuk],[.41,.56,acikKabuk],[1.77,.39,kabuk,.4,.16],[3.13,.33,acikKabuk,.29,-.43],[4.21,.27,kabuk,.23,-.12]],.127);
      for(let i=0;i<6;i++){
        const a=i*2.39,x=cos(a)*(2.21+.84*sin(i)),z=sin(a)*2.65,y=4.41+.78*cos(i*2.6);
        dal(-.32,3.17,0,x*.75,y-.52,z*.64,.29,.164,kabuk);
        dal(x*.75,y-.52,z*.64,x,y+.34,z,.17,.083,acikKabuk);
        dal(x*.75,y-.52,z*.64,x*.99,y+.29,z*.74-.45,.12,.041,kabuk);
        kat(x,y,z,9,[[-.33,1.4,kabuk,1.12],[0,2.01,0xbc6025,1.57],[.39,1.62,0xf6972d,1.48],[.68,.91,0xffc943,.83],[.73,.001,0xffcf4c]],.14);
        top(.79*x+.39,y+.43,z,1.36,.63,1.17,i%2?0xf6a730:0xffca43,7,.13);
        for(let j=0;j<3;j++){
          const b=j*2.28+1.25;
          dal(x+cos(b),y,z+sin(b),x+1.18*cos(b),y-.55-.1*j,z+sin(b),.058,.008,0x8e3c1c,4);
        }
      }
      const akasya=kalip('Akasya ağacı',121,true);
      for(const [m,d,w,a] of [[916,-10,.88,.83],[934,12,1.36,.2],[948,-14,1.38,-.5],[963,10.1,1.25,1.4],[983,-12,1.19,-.63],[996,10.38,.92,.14],[1006,18,1.8,1.24],[1027,-15,1.34,-.27],[1034,14,1.53,1.19],[1057,-13,1.47,-.82],[1069,20,1.63,1.81],[1082,11,.98,.3],[1100,-12,1.05,.75],[1107,16,1.49,.42],[1122,-13,1.05,-1.03]])
        koy(akasya,m,d,w,a,w,-.31);

      // İç içe akikten oluşan kesit. Çatlağın içi iri prizma dişleriyle çevrili.
      const dilim=19;
      for(const [i,[w,z,b]] of [[.001,-2.84,golge],[1,-2.65,golge],[1.07,.12,kiremit],[1,.51,0xe89352],[.89,.42,0x732e76],[.85,.48,0xffb4bf],[.8,.53,0x32e7d9],[.76,.22,0x2967b3],[.72,.24,0xbabaff],[.66,.19,0x672d8c],[.44,-.86,0x29205e],[0,-1.38,0x21215e]].entries()){
        for(let j=0;j<dilim;j++){
          const t=TAU*j/dilim,r=w*(1+.018*cos(i+t*2)+.11*sin(t*5)+.067*sin(t*3));
          const k=dugum(3.62*r*sin(t),2.28+3.92*r*cos(t),z+.29*w*sin(t*4),b),l=j===dilim-1?k+1-dilim:k+1;
          if(i)idx.push(k-dilim,l-dilim,l,k-dilim,l,k);
        }
      }
      for(let i=-4;i<=4;i++){
        const x=i*.47;
        prizma(x,-.19+.21*x*x,.29,u(.73,1.94),.34,-x*.31,.16,i%2?0x813ee7:0x5534b3,i%2?0xff75f8:0x97e3ff,i);
      }
      const jeot=kalip('Jeot',131,true,0,true);
      for(const [m,s,w] of [[718,-1,1.39],[750,1,1.55],[785,-1,1.57],[815,1,1.74],[845,-1,1.38],[878,1,1.43],[1258,-1,1.16],[1331,1,1.12]])
        yan(jeot,m,s,13.5,w,w*1.11,-s*.89,-.6);
      // Yarı gömülü omurlar, taş olmuş kabuk ve çakıl yatağı.
      for(let i=-2;i<=2;i++){
        const z=i*.82;
        kat(0,0,z,7,[[-.72,.64,kir,.42],[.07,.66,0xf1ac58,.38],[.6,.51,0xffecbd,.31],[.72,.32,0xffd27b,.25],[1.1,.18,0xffcc79,.18],[1.2,.001,0xffedbb]],.06);
        for(const s of [-1,1])dal(s*.22,.42,z,s*1.21,.78,z+.12,.29,.036,0xffd688,5);
      }
      const omur=kalip('Kumda omurlar',80,false);
      for(let m=537;m<698;m+=u(7,13))koy(omur,m,(rr()<.5?-1:1)*u(7.29,8.13),u(.81,1.07),u(-.31,.31));
      // Yarı kurak ova ve vadinin çiçekli terasları. Diken yerine
      // kadife dokuya gömülü açık renk noktalar ve turuncu tomurcuklar.
      function lop(x,y,z,w,h,a){
        kat(x,y,z,8,[[0,.18,0x1a6553,.14],[h*.47,.89*w,0x137760,.28*w,a*.45],[h*.71,w,0x37a365,.33*w,a*.71],[h*.93,.66*w,0x93ca4c,.26*w,a*.93],[h,.001,0xf1e86a,.001,a]],.06);
        for(let i=0;i<7;i++){
          const v=.41+.18*(i%3),p=i<3?-.46:.37;
          if(pc)top(x+p*w+a*v,y+h*v,z+.26*w,.039,.047,.046,0xf5e476,4);
          else{
            const X=x+p*w+a*v,Y=y+h*v,Z=z+.29*w;
            const k=dugum(X,Y+.056,Z,0xffef8e);dugum(X+.041,Y,Z+.014,0xfcb432);
            dugum(X,Y-.056,Z,0xffb626);dugum(X-.041,Y,Z+.014,0xffe97a);
            idx.push(k,k+1,k+2,k,k+2,k+3);
          }
        }
      }
      lop(0,-.15,0,.53,1.43,.1);
      lop(.23,.63,0,.45,1.06,.72);
      lop(-.26,.78,0,.47,1.14,-.69);
      lop(-.83,1.53,0,.38,.9,.31);
      for(const [x,y] of [[-.51,2.42],[-.73,2.37],[.85,1.66],[1.14,1.59]]){
        top(x,y,0,.123,.19,.11,0xf73953,6);
        nil(x,y+.18,0,.21,0xff8137,x,1.1);
      }
      const loplar=kalip('İncir kaktüsü',59,false,0,true);
      for(const s of [-1,1]){
        for(const [a,b] of [[7,173],[363,529],[878,1048],[1107,1252]]){
          for(let m=a+rr()*4;m<b;m+=u(6,16)){
            if([76,185,384,457,512,945,1165,1220].some(k=>abs(k-m)<7))continue;
            const w=u(.52,1.07);
            yan(loplar,m,s,u(6.88,8.23),w,w,(m<189||m>951&&m<1200?s:-s)*.51+u(-.28,.31),-.06);
          }
        }
      }



      // Yağmur mevsiminden kalmış kuru, gümüş renkli otlarla küçük
      // sarı çiçekler. Renk kümeleri açıklıklara ve yamacın eteğine serpilir.
      for(let j=0;j<5;j++){
        const a=j*2.43,X=sin(a),Z=cos(a);
        for(let i=0;i<6;i++){
          const b=1.3*i+a;
          palmiye(X*.46,-.09,Z*.46,b,u(.18,.34),u(.19,.49),.034,.073,0x90623b,0xf8c35e,pc?2:1);
        }
        const h=u(.37,.82);
        dal(.33*X,-.08,.33*Z,X*.66,h,Z*.66,.023,.014,0x99923d,4);
        nil(X*.66,h,Z*.66,.126,j%2?0xffaf26:0xf95633,1.5*X,.82);
      }
      const sari=kalip('Bozkır çiçeği',47,false,.44);
      for(const s of [-1,1]){
        for(let m=4;m<1280;m+=u(5,11)){
          if(m>201&&m<375||m>696&&m<895)continue;
          const d=u(5.63,7.82);
          for(let i=0;i<3;i++){
            const w=u(.41,.99);
            yan(sari,m+i*.66,s,d+u(-.5,.5),w,w,rr()*TAU,-.016);
          }
        }
      }

    }
    if(col)kumVadisi();
    // Patikanın kenarı yamaçların altında kıvrılır, yüksek taşlar ayağın erişemeyeceği yerde.
    for(const s of [-1,1])for(let m=1;m<1350;m+=ar(2.6,5.6)){
      const oran=.5+.5*sin(.18*m+s*.41);
      koy(cakil,m,s*(7.34+2.75*oran),ar(.56,1.18),m,ar(.47,1.16),-.19);
      for(let j=0;j<4;j++)koy(ot,m+j*.19,s*(4.58+oran+ar(-.29,.38)),ar(.36,.77),j);
    }
    if(!col){gecit=true;kumVadisi();gecit=false;}
    // Yakındaki kalıplarla kadrajdaki uzak kalıplar aynı çizimde.
    const saat={value:0},merkez={value:0},yaya={value:new T.Vector3()},gorunen=new T.Frustum(),birlesik=new T.Matrix4();
    // R: dik kabuk lifleri, G: çatlak ve keski çizgileri, B: yaprak
    // demetleri. Üç boyayı tek kanvasın kanallarında tut.
    function murekkep(){
      const cv=document.createElement('canvas');cv.width=cv.height=1024;
      const g=cv.getContext('2d'),rr=DV.rasgele(1429),u=(a,b)=>a+(b-a)*rr();
      g.fillStyle='#000';g.fillRect(0,0,1024,1024);
      g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
      // Kenarı aşan bütün izlerin karşı tarafta devamı var.
      function tekrarla(x,y,w,h,f){
        for(let X=x-w<0?1024:0;X>=(x+w>1024?-1024:0);X-=1024)
          for(let Y=y-h<0?1024:0;Y>=(y+h>1024?-1024:0);Y-=1024){
            g.save();g.translate(x+X,y+Y);f();g.restore();
          }
      }
      for(let i=0;i<330;i++){
        const w=u(4,17),h=u(32,274),l=u(-19,14),t=i%8===0;
        g.globalAlpha=rr()*.63+.32;
        tekrarla(rr()*1024,rr()*1024,49,h+15,()=>{
          g.fillStyle=t?'#470000':'#c00000';g.beginPath();
          g.moveTo(0,0);g.quadraticCurveTo(l,h*.31,0,h*.51);g.lineTo(w,h*.43);g.lineTo(0,h);
          g.lineTo(-w*.07,h*.55);g.quadraticCurveTo(l-w,h*.47,0,0);g.fill();
        });
      }
      for(let i=0;i<32;i++){
        g.globalAlpha=.74;
        tekrarla(rr()*1024,rr()*1024,33,78,()=>{
          g.strokeStyle='#c50000';g.lineWidth=4;
          for(let j=0;j<3;j++){
            g.beginPath();g.ellipse(0,0,4+j*9,12+j*27,0,.2,TAU-j*.61);g.stroke();
          }
        });
      }
      for(let i=0;i<205;i++){
        const w=u(23,164),a=u(-1,1),f=rr(),b=i%5===0;
        g.globalAlpha=b?.93:.64;
        tekrarla(rr()*1024,rr()*1024,w+47,w+47,()=>{
          g.rotate(a);g.strokeStyle='#00c800';g.lineWidth=b?4:2;
          g.beginPath();g.moveTo(0,0);g.lineTo(.35*w,-12*f);
          g.lineTo(.46*w,3);g.lineTo(.69*w,-9*f);g.lineTo(w,-5);g.stroke();
          if(b){g.beginPath();g.moveTo(.46*w,3);g.lineTo(.63*w,32);g.lineTo(.59*w,54);g.stroke();}
          else for(let j=0;j<4;j++){
            g.beginPath();g.moveTo(9*j,5);g.lineTo(9*j-12,23-j*2);g.stroke();
          }
        });
      }
      for(let i=0;i<176;i++){
        const x=rr()*1024,y=rr()*1024;
        for(let j=0;j<7;j++){
          const w=u(13,54),h=w*u(.36,.84),a=u(-1.4,1.4);
          g.globalAlpha=u(.38,.88);
          tekrarla((x+rr()*93)%1024,(y+rr()*74)%1024,w,w,()=>{
            g.rotate(a);g.fillStyle='#000092';g.strokeStyle='#0000d0';g.lineWidth=4;
            g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(0,-2*h,w,0);
            g.quadraticCurveTo(-.26*w,1.86*h,-w,0);g.fill();g.stroke();
          });
        }
      }
      const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=2;return tx;
    }
    const cila=murekkep();
    function boyaTuru(ad){
      if(/çağlayanı/.test(ad))return 8;
      if(/ağacı|koru$/.test(ad))return 1;
      if(/sütun|muhafız|tapınak|Saray|Gülümseyen/.test(ad))return 2;
      if(/bacaları|kemeri|katmanlar|Kayalık|Peribacası/.test(ad))return 3;
      if(/Prizma|Jeot/.test(ad))return 4;
      if(/kaktüs|İncir/.test(ad))return 5;
      if(/Yelpaze|eğrelti|Orman tepeleri/.test(ad))return 6;
      if(/taşları|çakıllar/.test(ad))return 7;
      return 0;
    }
    function cilala(sh,ad){
      sh.uniforms.uCila45={value:cila};sh.uniforms.uTur45={value:boyaTuru(ad)};
      const rota='varying vec3 vHam45; varying vec2 vBoya45; varying float vYakin45;\n';
      sh.vertexShader=rota+sh.vertexShader.replace('transformed*=w45;',`
        vHam45=position;
        // Yüzeyin üzerinde duran boya, sallanan dalla birlikte hareket eder.
        vBoya45=vec2(position.x+.67*position.z,position.y-.29*position.z)+yer45.xz*.32;
        vYakin45=1.-smoothstep(14.,48.,abs(yer45.z+u45M));
        transformed*=w45;`);
      sh.fragmentShader=rota+'uniform sampler2D uCila45; uniform float uTur45,u45M,u45T;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 ham=vHam45;
        vec2 ciz=vBoya45;
        float y=ham.y;
        vec3 renk45=diffuseColor.rgb;
        if(uTur45==1.){
          bool odun=renk45.r>renk45.g*1.33&&renk45.b<renk45.r*.72;
          vec2 ip=vec2(ciz.x*.29+.027*sin(3.*ciz.y),ciz.y*.198);
          float lif=texture2D(uCila45,ip).r;
          float aydin=texture2D(uCila45,ip+vec2(.008,.001)).r;
          float yaprak=texture2D(uCila45,ciz*.146).b;
          float gom=odun?(.61+.58*smoothstep(0.,4.,y)):1.;
          float gol=odun?(1.-lif*.86+aydin*.41):(.83+yaprak*.46-.71*smoothstep(.76,.89,yaprak));
          diffuseColor.rgb*=gom*mix(1.,gol,.39+.61*vYakin45);
        }else if(uTur45==2.||uTur45==7.){
          vec2 uv=vec2(ham.x+.83*ham.z,ham.y+.35*ham.z)+.1*vec2(ciz);
          vec3 ks=texture2D(uCila45,uv*.18).rgb;
          float kirec=texture2D(uBoyaTas45,uv*.24).r;
          float yosun=ks.b*smoothstep(.51,.71,kirec)*.55;
          diffuseColor.rgb*=.79+.49*kirec-.65*ks.g*vYakin45;
          if(uTur45==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.64,.095),yosun);
        }else if(uTur45==3.){
          float boy=-vSisV.z-cameraPosition.z;
          float gece=smoothstep(1078.,1188.,boy);
          float colGunes=smoothstep(171.,229.,boy)*(1.-smoothstep(330.,382.,boy));
          float kes=texture2D(uCila45,ciz*.125).g;
          vec2 kum=texture2D(uBoyaTas45,ciz*.116).rg;
          float s=y+.225*sin(.71*ham.x+.38*ham.z)+.115*sin(ham.z*2.+ham.x);
          float t=fract(.89*s+.15*kum.y);
          float v=fract(2.32*s+.12*kum.x);
          float str=1.-.28*smoothstep(.81,.88,t)+.27*smoothstep(.78,.92,v);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.14,1.73,1.56),smoothstep(.28,.32,t)*(1.-smoothstep(.38,.49,t)));
          diffuseColor.rgb*=mix(1.,str*(.82+.34*kum.r-.73*kes),.22+.78*vYakin45);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,1.28,.79),colGunes);
          float yat=smoothstep(.48,.82,t);
          diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.57,.38,1.32),vec3(.94,.5,1.),yat),gece);
        }else if(uTur45==4.){
          // Bir sıradan diğerine yayılan parlaklık. Zirvelerde gün ışığı.
          float d=vSisV.z+cameraPosition.z+u45M;
          float dalga=.5+.5*cos(.58*d+2.5*y-u45T*2.2);
          float kor=pow(dalga,6.)*smoothstep(.4,3.,y);
          diffuseColor.rgb*=1.+kor*.57;
          diffuseColor.rgb+=vec3(.042,.091,.19)*smoothstep(.16,2.7,y)+kor*vec3(.29,.46,.82);
        }else if(uTur45==5.){
          float hat=.5+.5*cos(74.*(ham.x+.69*ham.z));
          float isik=smoothstep(.48,.72,hat);
          diffuseColor.rgb*=1.+(.38*isik-.17)*vYakin45;
        }else if(uTur45==8.){
          if(ham.z>1.54&&abs(ham.x)<2.75&&renk45.g>.46&&renk45.b>.54){
            float su=sin(y*1.56+u45T*5.+6.*sin(ham.x*13.));
            diffuseColor.rgb+=vec3(.36,.48,.54)*smoothstep(.42,.82,su);
          }else if(renk45.b>renk45.r){
            float bant=fract(.46*y+.045*sin(ham.x*2.47+ham.z));
            float kaz=texture2D(uCila45,ciz*.149).g;
            diffuseColor.rgb*=.94+.17*smoothstep(.09,.36,bant)-.39*smoothstep(.94,.99,bant)-.54*kaz;
          }
        }else if(uTur45==6.){
          float yaprak=texture2D(uCila45,ciz*.38).b;
          diffuseColor.rgb*=.94+.28*yaprak;
        }`);
      sh.uniforms.uBoyaTas45={value:iz};
      sh.fragmentShader='uniform sampler2D uBoyaTas45;\n'+sh.fragmentShader;
    }

    for(const {ad,g,uzak,golge,bitki,cift,l} of kaliplar){
      if(!l.length)continue;
      const mal=hazirla(new T.MeshLambertMaterial({vertexColors:true,side:cift?T.DoubleSide:T.FrontSide}),bitki?{bitki,cizgi:bitki>.7?0:1}:{});
      mal.onBeforeCompile=function(sh){
        Object.assign(sh.uniforms,{u45T:saat,u45M:merkez,u45Yaya:yaya,u45R:{value:uzak},u45B:{value:bitki}});
        sh.vertexShader='uniform vec3 u45Yaya; uniform float u45T,u45M,u45R,u45B;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          vec3 yer45=instanceMatrix[3].xyz;
          float w45=1.-smoothstep(.68,1.,abs(yer45.z+u45M)/u45R);
          vec3 transformed=position;
          if(u45B>0.){
            float yuk=max(position.y,0.);
            float es=sin(1.8*u45T+yer45.x+.5*yer45.z+position.y*.4);
            transformed.x+=.076*u45B*yuk*es;
            // Ayak ucundaki bitkiler yana yatıp doğrulur. Kamera
            // yön değiştirdiğinde ipucu veren çimen aynı yöne açılır.
            if(abs(yer45.z-u45Yaya.z)<3.6&&u45B>.32){
              vec3 omuz=(instanceMatrix*vec4(position,1.)).xyz-u45Yaya;
              float bas=1.-smoothstep(.05,1.24,dot(omuz,omuz));
              transformed.xz+=bas*yuk*vec2(dot(omuz.xz,instanceMatrix[0].xz),dot(omuz.xz,instanceMatrix[2].xz));
              transformed.y-=.69*yuk*bas;
            }
          }
          transformed*=w45;`);
        cilala(sh,ad);
      };
      const o=new T.InstancedMesh(g,mal,l.length);o.name=ad;o.frustumCulled=false;
      o.castShadow=golge;o.receiveShadow=true;grup.add(o);
      o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      l.sort((a,b)=>a.m-b.m);
      g.computeBoundingSphere();g.boundingSphere.expandByPoint(v.set(0,0,0));
      for(const a of l)a.sinir=g.boundingSphere.clone().applyMatrix4(a.mat);
      let adet=0,yakin=0;
      const tam=g.userData.golgeIlk;
      o.onBeforeShadow=()=>{
        if(tam)g.setDrawRange(tam,g.index.count-tam);
        o.count=yakin;
      };
      o.onAfterShadow=()=>{
        if(tam)g.setDrawRange(0,tam);
        o.count=adet;
      };
      // Örnekler yol boyunca sıralı. Her karede binlerce gövdeyi
      // taramak yerine en yakın iki kesiti ikili aramayla bul.
      function kesit(m){
        let a=0,b=l.length;
        while(a<b){const j=(a+b)>>>1;if(l[j].m<m)a=j+1;else b=j}
        return a;
      }
      const alan=pc?uzak:Math.min(uzak,32);
      const secili=new Int32Array(l.length).fill(-1);
      const aralik={start:0,count:0};
      let ilk,son;
      function yaz(j){
        if(secili[adet]!==j){
          if(ilk>adet)ilk=adet;
          son=adet;
          secili[adet]=j;
          o.setMatrixAt(adet,l[j].mat);
        }
        adet++;
      }
      hareket.push(m=>{
        adet=0;ilk=l.length;son=-1;
        const bas=kesit(m-uzak),bit=kesit(m+uzak);
        // Gölge haritası için ekran dışındaki yakın ağaçlar da gerekli.
        const a=golge?kesit(m-alan):bas,b=golge?kesit(m+alan):bas;
        for(let j=a;j<b;j++)yaz(j);
        yakin=adet;
        for(let j=bas;j<a;j++)if(gorunen.intersectsSphere(l[j].sinir))yaz(j);
        for(let j=b;j<bit;j++)if(gorunen.intersectsSphere(l[j].sinir))yaz(j);
        o.count=adet;
        // Matrisler sabit. Kameranın görünür listesi değiştiğinde
        // yalnız farklı olan kesiti tekrar ekran kartına yükle.
        if(son>=ilk){
          aralik.start=ilk*16;aralik.count=(1+son-ilk)*16;
          o.instanceMatrix.clearUpdateRanges();
          o.instanceMatrix.updateRanges.push(aralik);
          o.instanceMatrix.needsUpdate=true;
        }
      });

    }
    const once=scene.onBeforeRender;
    scene.onBeforeRender=function(renderer,s,kamera){
      if(once)once.apply(this,arguments);
      gorunen.setFromProjectionMatrix(birlesik.multiplyMatrices(kamera.projectionMatrix,kamera.matrixWorldInverse));
      for(let i=0;i<hareket.length;i++)hareket[i](merkez.value);
    };
    // Küçük ışık tozları ve dökülen taç yapraklar. Kamera dönünce de
    // aynı yamaçtan savrulurlar. Döngünün iki ucunda görünmezler.
    const tane=pc?260:148,parca=[],don=new T.Euler(),sari=new T.Color();
    const kanat=new T.BufferGeometry();
    kanat.setAttribute('position',new T.Float32BufferAttribute([0,0,.19,0,1,0,.57,.21,0,.44,-.61,0,0,-1,0,-.44,-.61,0,-.57,.21,0],3));
    kanat.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,1]);
    const hava=new T.InstancedMesh(kanat,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,opacity:col?.68:.89}),tane);
    hava.material.forceSinglePass=true;hava.frustumCulled=false;
    hava.instanceMatrix.setUsage(T.DynamicDrawUsage);grup.add(hava);
    for(let i=0;i<tane;i++){
      const yaprak=!col&&i%3===0;
      parca.push({d:ar(-12,12),m:ar(0,64),h:r(),s:ar(.64,1.27),yaprak});
      hava.setColorAt(i,sari.setHex(yaprak?sec([0xff82c3,0xffdb56,0xffc1e9,0xa5ee38]):col?0xffeba8:0xfff9b4).multiplyScalar(yaprak?1.13:2));
    }
    function savur(t,m){
      for(let i=0;i<tane;i++){
        const e=parca[i],z=e.m+64*Math.floor((m+32-e.m)/64);
        const t1=t*e.s+e.m,yaprak=e.yaprak,lerp=yaprak?.069:.035;
        const ilerle=e.h-t1*lerp,f=ilerle-Math.floor(ilerle);
        const d=e.d+(col?6:2.43)*sin(t1*(col?.53:.72));
        const hl=col?3.5:7.4;
        yol.dunya(z,d,v);v.y+=.34+hl*f+.24*sin(t1*1.8);
        const w=(yaprak?.126:.042)*yum(v.distanceTo(DV.ctx.kamera.position),1.6,4.2)*e.s*yum(f,0,.21)*yum(f,1,.74)*yum(abs(z-m),32,17)*yum(abs(z-m),0,3)*(.65+.35*sin(t1*2));
        don.set(.58*cos(t1),yaprak?t1*2.7:.15,col?1.32:sin(t1)*2);
        mat.compose(v,q.setFromEuler(don),olcek.set(w*(col?.58:1),w*(col?2.61:1),w));
        hava.setMatrixAt(i,mat);
      }
      hava.instanceMatrix.needsUpdate=true;
    }
    function adim(t,m,dt){
      savur(t,m);
      saat.value=t;merkez.value=m;
      const o=DV.durum.oyuncu;
      if(o&&Number.isFinite(o.x))yaya.value.set(o.x,o.y,o.z);
      for(let i=0;i<ufuk.length;i++){
        const {o,start,yakin,uzak}=ufuk[i],f=abs(start+20-m);
        o.visible=f<(pc?370:285);
        o.geometry.index=pc||f<(col?65:84)?yakin:uzak;
      }
    }
    adim(0,0,0);
    return {adim,grup};
  }
  DV.diyar45={kur};
})();
