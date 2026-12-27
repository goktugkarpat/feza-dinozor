/* İki küçük taş oyunu. Saat senaryodan gelir, duraklatıldığında ipucu ve sıra da durur. */
(function () {
  'use strict';
  const renk = ['#ff619b', '#2feac7', '#ffb427'];
  const koyu = ['#b82a76', '#1087bd', '#da5a1e'];
  const acik = ['#ffcadc', '#b6fff8', '#fff092'];
  const damga = [
    'M49 17 C32 1 5 13 9 38 Q12 58 49 81 Q85 58 89 38 C95 13 67 1 49 17Z',
    'M49 80 C9 84 4 38 27 24 Q45 14 81 9 Q94 65 49 80Z M18 82 L59 39',
    'M50 7 L63 31 L91 36 L70 57 L75 84 L50 71 L24 84 L30 57 L9 36 L38 31Z'
  ];
  const kristal = [
    'M12 37 L29 13 H70 L88 37 L50 87Z',
    'M19 29 L50 4 L81 29 L73 72 L50 88 L27 72Z',
    'M12 61 L21 26 L50 11 L79 26 L88 61 L69 83 H31Z'
  ];
  const ayrim = [
    'M13 37 L34 37 L50 14 L66 37 L87 37 L50 86 L66 37 L34 37 L50 86Z',
    'M20 29 L37 37 L50 5 L63 37 L81 29 L73 71 L50 87 L63 37 L37 37 L50 87 L28 71Z',
    'M21 27 L36 37 L64 37 L79 27 L88 61 L64 37 L59 66 L69 82 L32 82 L41 66 L36 37 L12 61Z'
  ];
  function svg(v, ic) { return '<svg aria-hidden="true" viewBox="' + v + '" stroke="#281834" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">' + ic + '</svg>'; }
  function yol(d, r, oz) { return '<path d="' + d + '" fill="' + r + '" ' + (oz || '') + '/>'; }
  function isaret(i, parlak) {
    return yol(damga[i], '#201f39', 'transform="translate(0 4)"') +
      yol(damga[i], parlak ? '#fffb94' : '#ffcf54') +
      yol(damga[i], 'none', 'stroke="#fffbd1" stroke-width="3" transform="translate(8 7) scale(.84)"');
  }
  function tas(i) {
    return yol(kristal[i], koyu[i], 'transform="translate(0 4)"') + yol(kristal[i], renk[i]) +
      yol(ayrim[i], koyu[i], 'stroke-width="2" stroke="' + koyu[i] + '"') +
      yol(['M17 34 L31 16 H46 L33 34Z','M23 29 L46 11 L35 34Z','M25 27 L50 14 L73 26 L62 34 H37Z'][i], acik[i], 'stroke="none"') +
      yol('M31 18 L34 30 L46 33 L34 36 L31 48 L28 36 L17 33 L28 30Z', 'white', 'stroke="none"');
  }
  function secim(i, ses) {
    const taban = 'M10 28 L26 12 H94 L110 28 V99 L99 110 H22 L10 98Z';
    return svg('0 0 120 120', yol(taban, ses ? '#453078' : '#875036', 'transform="translate(0 5)"') +
      yol(taban, ses ? '#7552b4' : '#efab58') +
      yol('M13 29 L27 15 H93 L107 29 L99 35 L89 24 H32 L21 36Z', ses ? '#ba9df9' : '#ffeda5', 'stroke="none"') +
      '<circle cx="60" cy="61" r="42" fill="' + (ses ? '#302960' : '#a85731') + '" stroke-width="3"/>' +
      '<g transform="translate(10 13)">' + (ses ? tas(i) : isaret(i, false)) + '</g>');
  }
  function pano() {
    const yan = yol('M83 111 L40 95 Q15 83 8 54 Q45 56 58 74 Q32 40 52 7 Q84 23 79 70 L102 49 L108 104Z', O.ses ? '#9657c6' : '#2bb470') +
      yol('M32 72 L82 109 M57 36 L72 91', 'none', 'stroke="#ddffab" stroke-width="4"');
    const kale = 'M63 119 V66 L106 51 L119 17 L140 7 H260 L281 17 L294 51 L337 66 V119Z';
    let s = yan + '<g transform="translate(400) scale(-1 1)">' + yan + '</g>' +
      yol(kale, O.ses ? '#67519e' : '#5aa598') +
      yol('M119 17 L140 7 H260 L281 17 L285 28 L258 17 H142 L115 28Z', O.ses ? '#e0adff' : '#d8f796','stroke="none"') +
      yol('M83 113 V80 L124 68 L139 30 H261 L276 68 L317 80 V113Z', O.ses ? '#28204f' : '#164457') +
      yol('M65 70 L82 78 M112 36 L131 45 M335 70 L318 78 M288 36 L269 45', 'none');
    for (let j = 0; j < 3; j++) s += '<circle cx="' + (178 + j * 22) + '" cy="19" r="7" stroke-width="3" fill="' + (j < O.tur ? '#ffeb59' : '#394055') + '"/>';
    if (!O.ses) s += '<g class="oy-parla" transform="translate(153 27) scale(.94)">' + isaret(O.tur, true) + '</g>';
    else {
      for (let j = 0; j < O.sira.length; j++) {
        const x = 200 + 59 * (j - O.tur / 2);
        s += '<g transform="translate(' + x + ' 74)"><circle r="27" fill="#201738" stroke-width="3" stroke="#c596ea"/><g class="oy-boncuk" opacity="0" transform="translate(-27 -26) scale(.54)">' + tas(O.sira[j]) + '</g></g>';
      }
    }
    if(O.ses&&O.model){
      s+='<g transform="translate(101 84)"><circle r="21" fill="#5c4287" stroke-width="3"/>'+
        yol('M-12 -1 A12 12 0 1 1 -8 9','none','stroke="#fff6ce" stroke-width="4"')+
        yol('M-18 -7 L-13 4 L-3 -5 Z','#fff6ce','stroke="none"')+'</g>';
    }
    return svg('0 0 400 125', s);
  }
  const el = svg('0 0 90 100', yol('M26 64 Q5 38 15 34 Q20 30 30 43 L30 12 C30 1 46 1 46 12 V35 C48 27 59 31 60 38 C62 33 73 36 73 43 C86 38 86 64 72 81 L70 94 H35 L34 81Z', '#fff9d8'));
  const stil = document.createElement('style');
  stil.textContent = `
  #oyma45 { position:absolute; bottom:max(3vh, env(safe-area-inset-bottom)); width:clamp(210px,min(55vw,57vh),490px); left:50%; transform:translateX(-50%); pointer-events:auto; touch-action:none; animation:oy-gel .36s ease-out; }
  #oyma45 .oy-ust { width:92%; margin:0 auto -4%; }
  #oyma45 .oy-alt { display:flex; position:relative; border-radius:12% 12% 30% 30%; background:#291832; box-shadow:0 7px 0 #291832,0 14px 17px #24132960; }
  #oyma45 button { flex:1; min-width:0; background:none; padding:0; border:none; position:relative; cursor:pointer; touch-action:none; -webkit-tap-highlight-color:transparent; }
  #oyma45 button.odak, #oyma45 button:focus-visible { outline:4px solid white; border-radius:18%; }
  #oyma45 button:active { transform:scale(.94); }
  #oyma45 button .oy-el { display:none; width:42%; position:absolute; left:45%; top:48%; }
  #oyma45 button.ipucu .oy-el { display:block; animation:oy-el .85s infinite; }
  #oyma45 button.ipucu > svg, #oyma45 .oy-parla { filter:drop-shadow(0 0 6px #ffff84); }
  #oyma45 button.isik > svg { animation:oy-isik .6s ease-out; }
  #oyma45 button.salla > svg { animation:oy-yok .34s ease-out; }
  #oyma45 .oy-boncuk.dolu { opacity:1; }
  #oyma45.dinle button:not(.isik) > svg { opacity:.68; }
  #oyma45.basar button.isik > svg { filter:drop-shadow(0 0 10px #fff); }
  #oyma45.basar .oy-ust { filter:drop-shadow(0 0 11px #fff269); }
  #oyma45[data-yol] { inset:0; width:100%; height:100%; transform:none; pointer-events:none; animation:none; }
  #oyma45[data-yol] .oy-ust { width:min(53vw,52vh,490px); position:absolute; left:53.6%; bottom:max(2.2vh,env(safe-area-inset-bottom)); transform:translateX(-50%); margin:0; }
  #oyma45[data-yol] .oy-alt { display:contents; }
  #oyma45[data-yol] button { position:absolute; pointer-events:auto; touch-action:none; }
  #oyma45[data-yol] button .oy-el { left:49%; top:52%; width:34%; }
  #oyma45[data-yol] button:active { transform:none; }
  @keyframes oy-gel { from { transform:translate(-50%,100%); } }
  @keyframes oy-el { 50% { transform:translate(10%,14%); } }
  @keyframes oy-yok { 25% { transform:rotate(7deg); } 65% { transform:rotate(-6deg); } }
  @keyframes oy-isik { 20%,55% { transform:translateY(-9%) scale(1.11); filter:brightness(1.45) drop-shadow(0 0 9px #fff); } }
  `;
  document.head.appendChild(stil);
  // Seçenekler gerçek yol yüzeyinde. Görünmez düğmeler yalnızca dokunma ve klavye alanı.
  const T=THREE, {sin,cos,PI}=Math, V=T.Vector3, S=DV.yum;
  const depolar=new WeakMap();
  function hazirla(F,ses){
    if(depolar.has(F))return depolar.get(F);
    const ana=F.grup(F.g),mal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});DV.goruntu.hazirla(mal,{cizgi:.9,lekesiz:true});DV.diyar45?.boyali?.(mal,.55,.5);
    let p=[],rgb=[],fas=[];
    const c=new T.Color(),b=new T.Object3D(),v=new V(),isaretler=[];
    const disk=new T.CylinderGeometry(1,1,1,24),altigen=new T.CylinderGeometry(.93,1,1,8);
    const tahta=new T.BoxGeometry(1,1,1),cicek=new T.SphereGeometry(1,10,7);
    const taslar=[0xfe438b,0x18dec7,0xffae29],doku=[0x9e1b59,0x1567ab,0xcd491d],parlak=[0xffb7d5,0xa7fff9,0xffed74];
    function nokta(x,y,z,boya){
      p.push(x,y,z);c.setHex(boya);rgb.push(c.r,c.g,c.b);
    }
    function ekle(geo,boya,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      const a=geo.attributes.position,k=p.length/3;
      b.position.set(x,y,z);b.scale.set(w,h,d);b.rotation.set(rx,ry,rz);b.updateMatrix();
      for(let j=0;j<a.count;j++){
        v.fromBufferAttribute(a,j).applyMatrix4(b.matrix);
        nokta(v.x,v.y,v.z,boya);
      }
      if(geo.index){const a=geo.index.array;for(let j=0;j<a.length;j++)fas.push(a[j]+k)}
      else for(let j=0;j<a.count;j++)fas.push(j+k);
    }
    function birlestir(g,ad){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.setIndex(fas);geo.computeVertexNormals();
      const o=new T.Mesh(geo,mal);o.name=ad;g.add(o);
      p=[];rgb=[];fas=[];return o;
    }
    function simge(i){
      const a=new T.Shape();
      if(i===0){
        a.moveTo(0,-.79);a.bezierCurveTo(-1.59,.23,-.61,1.19,0,.56);
        a.bezierCurveTo(.61,1.19,1.59,.23,0,-.79);
      }else if(i===1){
        a.moveTo(-.58,-.58);a.bezierCurveTo(-.96,.38,-.31,.59,.63,.75);
        a.bezierCurveTo(.86,-.41,.25,-.82,-.58,-.58);
      }else{
        for(let j=0;j<10;j++)a[j?'lineTo':'moveTo']((j%2?.44:.87)*sin(j*PI/5),(j%2?.44:.87)*cos(j*PI/5));
      }
      a.closePath();
      return new T.ExtrudeGeometry(a,{depth:.1,bevelThickness:.05,bevelSize:.047,bevelSegments:3,curveSegments:11});
    }
    // Taşın kesimi de rengi kadar ayırt edici. Her üçgenin kenarında ayrı parlama.
    function elmas(i){
      const sekil=[
        [[-.54,.18],[-.31,.48],[.31,.48],[.54,.18],[0,-.59]],
        [[-.405,.246],[0,.61],[.405,.246],[.32,-.316],[0,-.62],[-.32,-.316]],
        [[-.541,-.18],[-.375,.34],[0,.51],[.375,.34],[.541,-.18],[.304,-.45],[-.304,-.45]]
      ][i];
      for(let j=0;j<sekil.length;j++){
        const [x,y]=sekil[j],[u,w]=sekil[(j+1)%sekil.length];
        const k=p.length/3;
        nokta(x,y,0,doku[i]);nokta(u,w,0,taslar[i]);nokta(0,.058,.38,j%3?taslar[i]:parlak[i]);
        nokta(0,0,-.35,doku[i]);fas.push(k,k+2,k+1,k,k+1,k+3);
        ekle(cicek,doku[i],(x+u)/2,(y+w)/2,0,.018,Math.hypot(u-x,w-y)*.535,.02,0,0,-Math.atan2(u-x,w-y));
      }
      for(let j=0;j<2;j++)ekle(F.uc,0xfffcdf,-.138,.21,.318,.034,.144,.037,0,0,j*PI/2);
    }
    for(let n=0;n<3;n++){
      const i=ses?n:(n+2)%3;
      const kok=F.grup(ana);
      const koyu=ses?0x36246b:0x223853,anaR=ses?0x7954ba:0x208481;
      const ust=ses?0xc8a7ff:0x7fd79e;
      ekle(disk,0x894347,0,.017,0,.87,.053,.74);
      for(const [y,w,h,renk] of [[.047,.794,.21,koyu],[.174,.748,.126,anaR],[.256,.666,.065,0xffad30],[.365,.556,.189,koyu],[.48,.623,.089,ust],[.531,.562,.04,anaR]]){
        ekle(altigen,renk,0,y,0,w,h,w);
      }
      for(let j=0;j<8;j++){
        const a=(j+.5)*PI/4;
        ekle(tahta,0xffcb53,.516*sin(a),.357,.516*cos(a),.084,.084,.04,0,a,.78);
      }
      for(const h of [-1,1]){
        if(ses){
          for(let j=0;j<3;j++){
            const x=h*(.48+.11*j),a=.41+.24*j;
            ekle(F.uc,j===1?parlak[i]:taslar[i],x,.236,.21+.09*j,.124,.47-j*.089,.122,.26,0,-h*a);
          }
        }else{
          for(let j=0;j<4;j++){
            const x=h*(.478+.092*j);
            ekle(cicek,j%2?0x76c740:0x21a66c,x,.281,.255+.077*j,.086,.31,.057,.09,0,-h*(j*.49));
          }
          for(let j=0;j<5;j++)ekle(cicek,0xffad23,h*(.63+.085*sin(j*1.257)),.247+.085*cos(j*1.257),.594,.069,.088,.045,0,0,-h*j*1.257);
          ekle(cicek,0xffef81,h*.63,.247,.64,.074,.074,.05);
        }
      }
      if(!ses){
        // Yuvarlak taş çerçeve, kabartmanın üzerinde döndüğü altın dişli.
        ekle(tahta,anaR,0,.68,-.16,.78,.74,.23);
        for(const [w,z,col] of [[.713,-.1,koyu],[.677,.012,0xffa829],[.604,.048,0xffd669],[.554,.101,0x254660]]){
          ekle(disk,col,0,1.139,z,w,.122,w,PI/2);
        }
        for(let j=0;j<16;j++){
          const a=j*PI/8;
          ekle(tahta,j%2?0xcf6227:0xffed75,.626*sin(a),1.139+.626*cos(a),.104,.063,.064,.043,0,0,-a);
        }
      }
      birlestir(kok,ses?'Kristal yatağı':'Güneş kilidi').receiveShadow=true;
      if(ses)elmas(i);
      else{
        const sekil=simge(i);
        ekle(sekil,0xb95121,0,-.023,0,.571,.571,.62);
        ekle(sekil,0xffe04f,0,0,.074,.523,.523,.69);
        ekle(sekil,0xffce34,0,0,.143,.455,.455,.22);
        ekle(sekil,0xffe854,0,.014,.174,.384,.384,.17);
        if(i===1)ekle(cicek,0x84412a,-.101,-.102,.21,.031,.461,.024,0,0,-.768);
      }
      const tus=birlestir(kok,ses?'Çınlayan kristal':'Altın kabartma');
      let iz,dalga;
      if(ses){
        // Notalar havada kıvrılarak yükselir. İlk halkalar sesin kaynağını gösterir.
        for(let j=0;j<2;j++){
          const w=j===0?1:.82,z=.048*j,col=j===0?0x302344:taslar[i];
          ekle(cicek,col,-.115,-.19,z,.261*w,.177*w,.105,-.32);
          ekle(tahta,col,.094,.152,z,.108*w,.697,.076);
          ekle(cicek,col,.204,.408,z,.207*w,.089*w,.054,-.479);
        }
        ekle(cicek,0xffffff,-.185,-.133,.154,.069,.027,.021,-.35);
        iz=birlestir(ana,'Kristal sesi');
        const tor=new T.TorusGeometry(.46,.024,6,36);
        ekle(tor,parlak[i],0,0,0,1,1,1,PI/2);
        ekle(tor,taslar[i],0,.096,0,.78,.78,.78,PI/2);
        dalga=birlestir(kok,'Ses dalgası');dalga.visible=false;
      }else{
        iz=tus.clone();ana.add(iz);
      }
      iz.visible=false;
      const halka=F.isik(kok,ses?taslar[i]:0xffe352,2.72,.34);
      isaretler.push({kok,tus,iz,dalga,halka,renk:ses?taslar[i]:0xffd737,yas:9,canli:false,yer:new V(),hedef:new V()});
    }
    ana.visible=false;
    const model={ana,isaretler};
    depolar.set(F,model);return model;
  }
  function yerlestir(o){
    const cam=DV.ctx.kamera;
    if(DV.kamera.ad!==(o.ses?'ses':'kapi'))return false;
    const boy=innerHeight,en=innerWidth;
    const ort=o.ses?.563:.494,aralik=Math.min(.193*en,.294*boy),derinlik=o.ses?6.24:6.34;
    o.kap.firstChild.style.left=ort*100+'%';
    for(let n=0;n<3;n++){
      const k=o.model.isaretler[n],u=k.kok,v=k.yer;
      const x=ort*en+(n-1)*aralik;
      const mesafe=derinlik+(n===1?.38:0);
      const oran=2*mesafe*Math.tan(cam.fov*PI/360)/boy;
      v.set(x*2/en-1,0,.5).unproject(cam).sub(cam.position);
      const dogru=cam.getWorldDirection(k.hedef);
      v.multiplyScalar(mesafe/v.dot(dogru)).add(cam.position);
      v.y=DV.yol.yukseklik(v.x,v.z);
      u.position.copy(v);
      u.rotation.y=Math.atan2(cam.position.x-v.x,cam.position.z-v.z);
      k.boy=oran*aralik*.476;
      v.y+=k.boy*1.16;
      const q=o.F.kare(v);
      const b=o.tuslar[n],w=aralik*.98,h=aralik*1.013;
      b.style.cssText='width:'+w+'px;height:'+h+'px;left:'+(q.x-w/2)+'px;top:'+(q.y-.45*h)+'px';
      DV.yol.dunya(o.ses?814:1247,o.ses?(n-1)*4:0,k.hedef);k.hedef.y+=o.ses?3.6:4.34;
    }
    o.en=en;o.boy=boy;return true;
  }
  function hareket(o,dt){
    if(!o.model)return;
    o.yas+=dt;
    if((o.en!==innerWidth||o.boy!==innerHeight)&&!yerlestir(o))return;
    o.model.ana.visible=true;
    const son=o.tur===2&&o.durum==='basar'?1-S(.02,.34,o.bekle):0;
    const buyu=S(0,.45,o.yas)*(1-son);
    for(let n=0;n<3;n++){
      const k=o.model.isaretler[n],t=k.yas+=dt;
      const vur=sin(PI*S(0,.58,t)),ip=o.tuslar[n].classList.contains('ipucu');
      const dalga=Math.max(0,sin(o.yas*5.4)),oyna=k.canli?vur:0;
      const h=o.ses?.058*sin(o.yas*2.1+n)+.086:0;
      k.kok.scale.setScalar(Math.max(.0001,k.boy*buyu));
      k.tus.position.set(0,1.139+h+(o.ses?.325:.057)*oyna,.161+.2*oyna);
      k.tus.scale.setScalar(1+.215*oyna+(ip?.087*dalga:0));
      k.tus.rotation.set(-.196,o.ses?.185*sin(o.yas*1.87+n):0,k.canli?.063*oyna:.128*vur*sin(t*15));
      k.halka.position.set(0,1.16+h,.26);
      k.halka.material.opacity=.17+.57*oyna+(ip?.29*dalga:0);
      const u=S(.03,.681,t);
      k.iz.visible=k.uc&&u>0&&u<1;
      if(k.dalga){
        k.dalga.visible=k.canli&&t<.59&&t>.014;
        if(k.dalga.visible){
          k.dalga.scale.setScalar(.47+1.39*vur);
          k.dalga.position.y=.59+.41*t;
        }
      }
      if(k.iz.visible){
        k.iz.position.lerpVectors(k.yer,k.hedef,o.ses?.31*u:u);
        k.iz.position.y+=o.ses?.42+1.58*u:.87*sin(PI*u);
        k.iz.rotation.set(0,k.kok.rotation.y+.56*sin(PI*u),o.ses?.14*sin(PI*2*u):u*2*PI);
        k.iz.scale.setScalar(k.boy*(o.ses?1.06:.72)*(1-S(.74,1,u)));
      }
    }
  }
  let O;
  function kapat() { if (O) { if(O.model)O.model.ana.visible=false; O.kap.remove(); O = null; } }
  function ac(tur, adimSonu, F) {
    kapat();
    const kap = document.createElement('div');
    kap.id = 'oyma45';
    const ust = document.getElementById('ust');
    ust.insertBefore(kap, document.getElementById('menu'));
    O = { kap, adimSonu, tur: 0, ses: tur === 'ses' };
    if(F){
      O.F=F;O.yas=0;O.model=hazirla(F,O.ses);
      O.model.ana.visible=false;
      for(const k of O.model.isaretler){k.yas=9;k.uc=false}
      kap.setAttribute('data-yol','');
    }
    yeniTur();
  }
  // Parmağı yoldan kaldırmadan diğer elle çalınabilir. Yalnızca etkinlikteki parmak sürükler.
  function kabul(o,e) {
    return O===o&&!DV.durum.durdu&&e.button<=0&&
      !(e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>120)&&
      (o.parmak==null||o.parmak===e.pointerId);
  }
  function dinlet(o){
    if(!o||!o.ses||o.durum!=='sec'||o.parmak!=null)return false;
    o.soyle=o.siraNo;o.durum='dinle';o.t=0;o.bekle=.14;o.erte=-1;
    o.kap.className='dinle';o.tuslar.forEach(b=>b.classList.remove('ipucu'));
    return true;
  }
  function yeniTur() {
    const o = O;
    o.en=0; o.yol=-1;o.parmak=null; o.erte=-1;
    o.sira = o.ses ? [[1], [2, 0], [0, 2, 1]][o.tur] : [(o.tur + 1) % 3];
    o.durum = o.ses ? 'dinle' : 'sec';
    o.bekle = o.ses ? .8 : 0;
    o.siraNo = o.soyle = o.t = 0;
    o.kap.className = o.ses ? 'dinle' : '';
    o.kap.innerHTML = '<div class="oy-ust">' + pano() + '</div><div class="oy-alt"></div>';
    const alt = o.kap.lastChild;
    o.boncuk = o.kap.querySelectorAll('.oy-boncuk');
    if(o.ses&&o.model){
      // Işık sırası dokunarak tekrar dinlenebilir. Bulunanlar hep dolu kalır.
      const pano=o.kap.firstChild;
      pano.style.pointerEvents='auto';pano.style.cursor='pointer';
      pano.addEventListener('pointerdown',e=>{
        if(kabul(o,e)&&dinlet(o))e.preventDefault();
      });
    }
    o.tuslar = [0, 1, 2].map(function (n) {
      const i = o.ses ? n : (n + 2) % 3;
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role','button');
      b._is = function () { if (O === o) bas(n); };
      b.setAttribute('aria-label', (o.ses ? ['Pembe kristal','Turkuaz kristal','Sarı kristal'] : ['Kalp','Yaprak','Yıldız'])[i]);
      b.innerHTML = (o.model?'':secim(i, o.ses)) + '<span class="oy-el">' + el + '</span>';
      b.addEventListener('click',function(e){
        e.stopPropagation();if(!o.model||!e.detail)b._is();
      });
      if(o.model){
        b.addEventListener('pointerdown',e=>{
          if(!kabul(o,e))return;
          e.preventDefault();o.parmak=e.pointerId;o.once=n;
          try{b.setPointerCapture(e.pointerId)}catch{}
          if(o.durum==='sec'&&o.bekle>0)o.erte=n;else bas(n);
        });
        b.addEventListener('pointermove',e=>{
          if(e.pointerId!==o.parmak||DV.durum.durdu||O!==o)return;
          const q=document.elementFromPoint(e.clientX,e.clientY);
          const j=o.tuslar.indexOf(q?.closest('button'));
          if(j>=0&&j!==o.once){o.once=j;if(o.durum==='sec'&&o.bekle>0)o.erte=j;else bas(j)}
        });
        for(const ad of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ad,e=>{if(o.parmak===e.pointerId)o.parmak=null});
      }
      alt.appendChild(b);
      return b;
    });
  }
  function vur(n, dogru) {
    DV.olay('oymaVur',{n,dogru,dinle:O.durum!=='sec'});
    if(O.model){
      const k=O.model.isaretler[n];k.yas=0;k.canli=dogru;k.uc=dogru;
      if(k.uc&&O.durum==='sec')O.F.puf(k.yer,14,k.renk,.66);
    }
    const tus = O.tuslar[n];
    tus.classList.remove('isik','salla');
    void tus.offsetWidth;
    tus.classList.add(dogru ? 'isik' : 'salla');
    if (DV.ses) DV.ses.cal(O.ses ? 'tasAl' + (n * 2) : dogru ? 'tasAl4' : 'dugme', {yol:'ic', sabit:true, kaz:.8});
  }
  // Yürürken ekranda kalmış parmağın yeni bir tuşa kaymasına da izin ver.
  function kaydir(x,y) {
    const o=O;
    if(!o||!o.model||o.parmak!=null||o.durum!=='sec'||DV.durum.durdu)return;
    const n=o.tuslar.indexOf(document.elementFromPoint(x,y)?.closest('button'));
    if(n<0){o.yol=-1;return}
    if(n===o.yol)return;
    o.yol=n;
    if(o.bekle>0)o.erte=n;else bas(n)
  }
  function bas(n) {
    const o = O;
    if (!o || DV.durum.durdu || o.durum !== 'sec' || o.bekle > 0) return;
    const hedef = o.sira[o.siraNo];
    vur(n, n === hedef);
    if(DV.yaris45&&n===hedef)DV.yaris45.sonHareket=DV.yaris45.t;
    if (n !== hedef) { o.t=Math.max(2.47,o.t);o.bekle = .24; return; }
    o.tuslar[n].classList.remove('ipucu');
    if (o.ses) o.boncuk[o.siraNo].classList.add('dolu');
    o.t = 0;
    if (++o.siraNo < o.sira.length) { o.bekle = .14; return; }
    o.durum = 'basar';
    if(!o.ses)DV.olay('oymaBasari',{no:o.tur+1});
    o.bekle = .7;
    o.kap.classList.add('basar');
    o.kap.querySelectorAll('.oy-ust > svg > circle')[o.tur].setAttribute('fill', '#ffec58');
  }
  function adim(dt) {
    const o = O;
    if (!o || DV.durum.durdu || dt <= 0) return;
    hareket(o,dt);
    if ((o.bekle -= dt) > 0) return;
    if(o.durum==='sec'&&o.erte>=0){const n=o.erte;o.erte=-1;bas(n);return}
    if(o.durum==='dinle'&&o.soyle===o.siraNo&&o.bekle>-3.4&&DV.ses?.kalan()>.10)return;
    if (o.durum === 'basar') {
      const bitti = ++o.tur;
      if (bitti === 3) kapat(); else yeniTur();
      o.adimSonu(bitti);
    } else if (o.durum === 'dinle') {
      if (o.soyle < o.sira.length) {
        vur(o.sira[o.soyle], true);
        o.boncuk[o.soyle++].classList.add('dolu');
        o.bekle = .84;
      } else {
        o.kap.className = '';
        o.durum = 'sec';
        o.tuslar.forEach(b => b.classList.remove('isik'));
        o.boncuk.forEach((b,i) => { if(i>=o.siraNo)b.classList.remove('dolu') });
      }
    } else {
      o.t += dt;
      const n = o.sira[o.siraNo];
      if (DV.ayar.oto && o.t > .52) bas(n);
      else if (o.t > 3.6) o.tuslar[n].classList.add('ipucu');
    }
  }
  DV.on('durakla',()=>{if(O){O.parmak=null;O.erte=O.yol=-1}});
  DV.on('sifirla', kapat);
  DV.oyma45 = { taslar:()=>O&&O.model&&O.en===innerWidth?O.model.isaretler:null, ac, adim, kapat, hazirla, kaydir, tekrarla:()=>dinlet(O), bosta:()=>O?.durum==='sec'&&O.t>3.65 };
})();
