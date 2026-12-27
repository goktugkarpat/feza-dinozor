/* Kardeşler, nehirlerin kralı ve topuz kuyruk. Model uzayında -Z ileri.
   Gövde ve yüz kesitlerden örülür, renkler ve kemik ağırlıkları köşelerde.
   Her hayvan, göz pırıltıları dahil, tek bir SkinnedMesh. */
(function (DV, T) {
  'use strict';
  const {sin, cos, PI, abs, min, max, sqrt} = Math, tau = PI * 2;
  const kar = (a,b,t) => a+(b-a)*t, kis = t => max(0,min(1,t));
  const renkler = {
    kizil:  [0xf34d37,0x9e2943,0xf26a3e,0xffc831,0x27b8bd,1,0],
    fistik: [0x92ce31,0x1d9460,0xd0ed53,0xff9d27,0x7046b2,.91,1],
    boncuk: [0x7586ff,0x4444b1,0x9accff,0x66fff7,0xf49322,.97,2],
    spino:  [0x19bcbb,0x165da2,0x86e2c3,0xff9d30,0xe66c1a,3.10,3],
    ankilo: [0xf69639,0x973f46,0xffcc62,0xffe6a5,0x1bb3df,1.68,4]
  };
  const murekkep=0x301d39, krem=0xffefb9, beyaz=0xfffcf3;
  // Bir karakter, bir 1024'lük resim. Gövdenin iki yanı aynı boya sınırında
  // buluşur. İnce çizgilerin uzak planda titreşmemesi için küçültme zinciri var.
  const pafta={
    sirt:[6,6,1010,295], yuz:[6,311,567,262], tuy:[588,311,292,156],
    altcene:[891,311,125,150], kol:[588,479,425,94],
    yelken:[6,586,711,430], bacak:[729,586,280,224], goz:[731,819,170,183], firca:[914,826,100,180]
  };
  const resimler={};
  // T. rex ve Stegosaurus'un boyası: mat taban, gövde boyunca kuru fırça izleri,
  // mürekkep pul yayları, sırttan damla damla inen koyu örtü, kırışıklı krem karın.
  function boya(tur){
    if(resimler[tur])return resimler[tur];
    const [ana,koyu,acik,altin,iris,,i]=renkler[tur];
    const K=i===0,F=i===1,B=i===2,S=i===3,A=i===4;
    const olc=DV.pc?2:1.5;
    const tuval=document.createElement('canvas');tuval.width=tuval.height=1024*olc;
    const p=tuval.getContext('2d'), renk=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;
    const hat=['#3a1220','#12302a','#1d1a48','#0f2348','#3a1622'][i];
    // sıcak gölge, ışıklı fırça, pul çizgisi, örtünün ışığı, benek
    const [golgeR,isik,pulR,ortuI,benek]=[
      ['#b32c22','#ff8a4d','#a8231d','#d8464f','#ffb52e'],
      ['#4f9a24','#c4e85a','#3f7f22','#4cc07f','#f2782a'],
      ['#4a55c8','#a9c0ff','#3d43a8','#7f7de6','#7ff0f2'],
      ['#0f8a9c','#74e0d0','#0b6f8c','#3f8fd0','#ff9238'],
      ['#c2642a','#ffc76e','#a84d26','#c4635a','#ffd98a']][i];
    p.scale(olc,olc);p.fillStyle='white';p.fillRect(0,0,1024,1024);p.lineCap=p.lineJoin='round';
    let seed=1928+i*77;
    function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
    const ar=(a,b)=>a+(b-a)*rnd();
    function bolge(ad){
      const r=pafta[ad];p.restore();p.save();p.translate(r[0],r[1]);p.beginPath();p.rect(-3,-3,r[2]+6,r[3]+6);p.clip();
      p.globalAlpha=1;
    }
    function ciz(c,w){p.lineWidth=w;p.strokeStyle=renk(c);p.stroke()}
    function boyaIc(c){p.fillStyle=renk(c);p.fill()}
    function duz(w,h,c){p.fillStyle=renk(c);p.fillRect(-4,-4,w+8,h+8)}
    // Kuru fırça: yan yana birkaç kıl, uçlarda kesik kesik.
    function firca(x,y,boy,en,aci,c,alfa){
      p.save();p.translate(x,y);p.rotate(aci);p.strokeStyle=renk(c);
      const n=max(3,Math.round(en/1.7));
      for(let j=0;j<n;j++){
        const u=(j/(n-1)-.5)*en,a=boy*(-.5+.22*rnd()),b=boy*(.5-.28*rnd());
        p.globalAlpha=alfa*ar(.45,1);p.lineWidth=ar(1,2.6);
        p.beginPath();p.moveTo(a,u+ar(-1,1));p.quadraticCurveTo((a+b)/2,u+ar(-3,3),b,u+ar(-1.5,1.5));p.stroke();
      }
      p.restore();p.globalAlpha=1;
    }
    // Ucu incelen mürekkep çizgisi.
    function murek(x,y,cx,cy,X,Y,w,c=hat,alfa=1){
      const sol=[],sag=[],n=10;
      for(let j=0;j<=n;j++){
        const t=j/n,a=(1-t)**2,b=2*t*(1-t),d=t*t;
        const px=a*x+b*cx+d*X,py=a*y+b*cy+d*Y;
        let dx=(1-t)*(cx-x)+t*(X-cx),dy=(1-t)*(cy-y)+t*(Y-cy);const l=Math.hypot(dx,dy)||1;
        const k=.5*w*(.18+.82*sin(PI*min(1,t*.9+.1)))*(1+.16*sin(j*2.3));
        sol.push([px-dy/l*k,py+dx/l*k]);sag.unshift([px+dy/l*k,py-dx/l*k]);
      }
      p.globalAlpha=alfa;p.beginPath();for(const q of [...sol,...sag])p.lineTo(q[0],q[1]);p.closePath();boyaIc(c);p.globalAlpha=1;
    }
    // Elle boyanmış, yuvarlağı bozuk benek.
    function leke(x,y,rx,ry=rx,c=benek,k=2.2){
      const q=ar(0,9);p.beginPath();
      for(let j=0;j<12;j++){const a=j*tau/12,g=1+.13*sin(a*2+q)+.09*sin(a*3+q*2);p.lineTo(x+rx*g*cos(a),y+ry*g*sin(a))}
      p.closePath();boyaIc(c);ciz(hat,k);
      p.save();p.clip();firca(x-rx*.1,y+ry*.45,rx*1.5,ry*.6,0,golgeR,.4);p.restore();
    }
    // Sıra sıra mürekkep pul yayı; kenara doğru seyrelir.
    function pullar(x,y,w,h,rx,ry,c=pulR,alfa=.8){
      const n=Math.floor(w/rx/2),m=Math.floor(h/ry);
      for(let j=0;j<m;j++)for(let q=0;q<n;q++){
        const u=x+(q+.5*(j%2))*rx*2,z=y+j*ry,kenar=sin((q+.6)/n*PI)*sin((j+.7)/m*PI);
        if(rnd()>.25+kenar*1.3)continue;
        murek(u-rx*.92,z+ar(-.6,.6),u,z+ry*1.55,u+rx*.92,z+ar(-.6,.6),1.9,c,alfa*(.45+.55*kenar));
      }
    }
    // Damla/şerit kenarlı örtü. uclar: [x, genişlik, boy]
    function ortu(w,taban,uclar,k=3.2){
      p.beginPath();p.moveTo(-9,-9);p.lineTo(-9,taban(-9));
      let x=-9;
      for(const [u,g,b] of uclar){
        const a=u-g/2,e=u+g/2;
        while(x<a){x=min(a,x+6);p.lineTo(x,taban(x)+1.6*sin(x*.31))}
        const y0=taban(a),y1=taban(e),ucx=u+g*(K?.42:S?.16:.08);
        if(B){p.bezierCurveTo(a+g*.05,y0+b*.9,e-g*.05,y0+b*1.35,e,y1)}
        else if(F){p.quadraticCurveTo(a+g*.1,y0+b*.7,ucx,y0+b);p.quadraticCurveTo(e+g*.02,y0+b*.5,e,y1)}
        else{p.bezierCurveTo(a+g*.3,y0+b*.25,ucx-g*.12,y0+b*.55,ucx,y0+b);p.bezierCurveTo(ucx+g*.1,y0+b*.5,e-g*.12,y1+b*.18,e,y1)}
        x=e;
      }
      while(x<w+9){x+=6;p.lineTo(x,taban(x)+1.6*sin(x*.31))}
      p.lineTo(w+9,-9);p.closePath();boyaIc(koyu);
      p.save();p.clip();
      for(let j=0;j<w/8;j++){const X=ar(0,w);firca(X,ar(0,taban(X)+18),ar(30,90),ar(5,13),ar(-.07,.07),rnd()>.42?ortuI:hat,.24)}
      for(const [u,g,b] of uclar)if(!B)firca(u,taban(u)+b*.25,b*.75,g*.26,PI/2-.12,ortuI,.6);
      p.restore();ciz(hat,k);
    }
    // --- GÖVDE. Boyuna ve enine piksel yoğunluğu değişir; yuvarlaklar ona göre çizilir.
    bolge('sirt');duz(1010,295,ana);
    const wx=x=>x<300?1.25-.25*x/300:x<560?1-.12*(x-300)/260:.88-.3*(x-560)/450;
    const wy=x=>x<240?1.3-.3*x/240:x<520?1:1+2.1*((x-520)/490)**1.5;
    for(let j=0;j<420;j++){
      const x=ar(0,1010),y=ar(40,215),u=y/215;
      firca(x,y,ar(34,110),ar(5,15),ar(-.13,.13),rnd()<.32+.4*(1-abs(u-.5)*2)?isik:u>.62||rnd()>.6?golgeR:ana,ar(.12,.34));
    }
    if(!A){pullar(255,96,330,92,10,10.5);pullar(610,96,260,88,8,15);pullar(60,92,150,70,9,10)}
    else pullar(120,104,520,86,12,12);
    if(K){
      for(const [x,y,r] of [[330,142,7],[368,120,5],[402,158,9],[452,132,6],[492,160,8],[545,138,6],[610,132,6],[668,146,5],[725,136,5],[232,140,5],[180,128,4]])leke(x,y,r*wx(x),r*wy(x));
    }else if(F){
      for(const [x,y,r] of [[300,150,9],[338,120,6],[352,168,6],[398,142,11],[448,168,7],[470,126,7],[520,150,9],[590,140,7],[650,146,6],[715,138,6],[215,148,6]]){leke(x,y,r*wx(x),r*wy(x));
        if(r>8)leke(x,y,r*.42*wx(x),r*.42*wy(x),'#ffd95c',1.3)}
    }else if(B){
      for(let j=0;j<13;j++){const x=170+j*56,r=(j%2?5:8.5);leke(x,142+12*sin(j*1.7),r*wx(x),r*wy(x));}
    }else if(S){
      for(const [x,y,r] of [[292,150,8],[348,132,5],[410,164,8],[470,146,5],[528,160,7],[600,140,5],[660,150,5]])leke(x,y,r*wx(x),r*wy(x));
    }else for(let j=0;j<9;j++)leke(200+j*64,150+14*sin(j*2.1),9,10*wy(200+j*64));
    const ucSayi=K?[[70,40,42],[128,46,66],[196,50,48],[262,52,84],[330,56,58],[398,54,92],[466,56,62],[532,52,84],[600,50,66],[664,48,92],[726,44,70],[784,40,92],[838,38,84],[888,34,98],[934,30,92]]:
      F?[[80,54,34],[160,64,58],[250,66,40],[336,72,74],[430,70,46],[520,70,72],[606,64,52],[690,60,84],[768,54,64],[838,48,92],[900,42,90]]:
      B?[[66,66,26],[140,72,34],[222,76,30],[308,84,42],[402,88,34],[498,88,44],[592,82,40],[682,78,54],[766,70,56],[842,62,70],[912,54,76]]:
      S?[[56,30,56],[112,34,84],[172,34,62],[232,38,104],[296,38,76],[360,40,116],[428,40,82],[494,40,112],[560,38,84],[624,36,108],[684,34,92],[742,32,116],[796,30,102],[848,28,122],[896,26,110],[940,22,116]]:
      [[110,70,30],[230,84,44],[350,88,34],[470,84,46],[600,74,40],[720,60,56],[820,50,60]];
    ortu(1010,x=>(A?64:F?62:B?70:58)*(.86+.14*wy(x))+6*sin(x*.013+i),ucSayi);
    pullar(120,14,760,52,12,11,ortuI,.62);
    if(B)for(let j=0;j<11;j++){const x=ucSayi[j][0];leke(x,56*(.86+.14*wy(x)),6.5*wx(x),6.5*wy(x),'#bdfbff',1.8)}
    // karın: mürekkep sınırı düzgün değil, kırışıklar birbirine karışır
    p.beginPath();p.moveTo(-9,304);
    for(let x=-9;x<1024;x+=7)p.lineTo(x,(x<240?186:196)+5*sin(x*.031+i)+3.5*sin(x*.083)+(x>560?(x-560)*.075:0));
    p.lineTo(1024,304);p.closePath();boyaIc(krem);p.save();p.clip();
    for(let j=0;j<150;j++)firca(ar(0,1010),ar(200,295),ar(24,80),ar(5,12),ar(-.1,.1),rnd()>.5?'#fffaf0':'#e9b98c',ar(.16,.36));
    for(let x=0;x<1010;x+=70)firca(x,200,90,12,0,golgeR,.3);
    p.restore();ciz(hat,2.8);
    for(let x=24;x<620;x+=ar(20,31)){
      const y=ar(205,222),e=ar(4,15);
      murek(x,y,x+e,252,x+ar(-4,9),300,3,'#6b3038',.78);
      if(rnd()>.62)murek(x+9,y+24,x+e+5,y+44,x+12,y+58,2.1,'#6b3038',.6);
    }
    for(let x=640;x<930;x+=ar(30,44))murek(x,ar(232,240),x+5,266,x+2,298,2.4,'#6b3038',.5);
    // boyun dibi, koltuk altı ve kasıkta birkaç kıvrım
    for(const [x,y] of [[212,112],[226,120],[238,134],[522,120],[536,132],[548,148]])murek(x,y,x+9,y+26,x-2,y+54,2.6,hat,.55);

    // --- YÜZ. Küt burun aynı renkte kalır; koyu örtü alında biter.
    bolge('yuz');duz(567,262,ana);
    for(let j=0;j<230;j++){
      const x=ar(0,567),y=ar(10,250),u=y/250;
      firca(x,y,ar(26,86),ar(4,12),ar(-.22,.14),u<.45&&rnd()>.35?isik:u>.6||rnd()>.6?golgeR:isik,ar(.12,.32));
    }
    if(S||A)for(let j=0;j<30;j++)firca(ar(-10,90),ar(0,220),ar(30,70),ar(6,14),ar(-.2,.2),acik,.3);
    // yanak kızarıklığı, dudak üstü gölgesi
    for(let j=0;j<16;j++)firca(ar(300,420),ar(165,205),ar(24,52),9,ar(-.5,-.1),F?'#e98a2e':B?'#c56bd0':'#e2452f',S?.16:.24);
    for(let x=10;x<360;x+=26)firca(x,212,56,14,-.03,golgeR,.38);
    const yu=K?[[222,30,26],[262,36,44],[310,40,30],[362,44,58],[420,46,40],[480,48,66],[536,44,50]]:
      F?[[236,44,22],[300,52,36],[368,56,26],[440,58,46],[516,56,40]]:
      B?[[230,46,18],[296,54,26],[366,60,24],[440,62,34],[520,62,36]]:
      S?[[150,24,24],[190,26,38],[236,30,30],[286,34,54],[344,36,42],[404,38,72],[464,38,54],[524,36,76]]:
      [[250,60,20],[340,70,26],[440,74,30],[530,60,30]];
    ortu(567,x=>x<(S?120:200)?-6:min(S?44:52,(x-(S?120:200))*.42)+4*sin(x*.03),yu,3);
    pullar(300,8,250,44,10,9,ortuI,.55);
    pullar(400,96,150,80,8.5,9,pulR,.7);
    for(const [x,y,r] of [[430,150,7],[468,128,5],[500,160,8],[536,140,5]])leke(x,y,r,r*1.05);
    // burun kemeri, burun deliği üstü ve dudak kıvrımları
    for(let j=0;j<4;j++)murek(96+j*26,34+j*3,104+j*26,50+j*4,98+j*26,66+j*5,2.2,hat,.42);
    murek(44,60,66,46,92,62,3,hat,.75);murek(36,120,60,150,54,186,2,hat,.35);
    murek(330,196,372,178,392,140,3,hat,.55);murek(352,206,392,190,414,158,2.3,hat,.4);
    for(let x=30;x<300;x+=ar(24,40))murek(x,214,x+4,224,x+1,236,1.9,hat,.45);
    p.beginPath();p.moveTo(-5,240);p.bezierCurveTo(120,236,260,244,345,212);ciz(hat,3.2);

    // --- Tüyler: kök koyu, uç renkli, sapı ve kılları mürekkep.
    bolge('tuy');duz(292,156,koyu);
    for(let j=0;j<90;j++)firca(ar(0,200),ar(0,156),ar(30,80),ar(4,9),ar(-.1,.1),rnd()>.5?ortuI:ana,.34);
    p.beginPath();p.moveTo(300,-6);
    for(let y=-6;y<=162;y+=13)p.lineTo(178+34*(((y+6)/13)%2)+22*sin(y*PI/156),y);
    p.lineTo(300,162);p.closePath();boyaIc(altin);p.save();p.clip();
    for(let j=0;j<34;j++)firca(ar(190,292),ar(0,156),ar(20,56),7,ar(-.1,.1),rnd()>.5?'#fff0b0':golgeR,.36);
    p.restore();ciz(hat,2.8);
    for(const y of [39,117]){murek(4,y,140,y-5,262,y,4,hat,.8);
      for(let x=36;x<240;x+=19)for(const s of [-1,1])murek(x,y+s*2,x+16,y+s*13,x+25,y+s*31,1.7,hat,.5)}

    // Alt çene: üstte ağzın içi, mürekkepli dudak, deri; altta kırışık krem çene.
    bolge('altcene');duz(125,150,'#8a2440');
    for(let j=0;j<16;j++)firca(ar(0,125),ar(0,48),ar(24,60),6,ar(-.1,.1),rnd()>.5?'#b8405a':'#5c1830',.35);
    p.beginPath();p.moveTo(-6,160);for(let x=-6;x<=132;x+=6)p.lineTo(x,50+1.6*sin(x*.13));p.lineTo(132,160);p.closePath();boyaIc(ana);
    p.save();p.clip();
    for(let j=0;j<34;j++)firca(ar(0,125),ar(56,112),ar(22,56),6,ar(-.12,.12),rnd()>.45?isik:golgeR,.3);
    firca(62,56,140,7,0,isik,.75);p.restore();ciz(hat,4.2);
    p.beginPath();p.moveTo(-6,160);for(let x=-6;x<=132;x+=6)p.lineTo(x,(A?92:104)+3*sin(x*.09+1));p.lineTo(132,160);p.closePath();boyaIc(krem);
    p.save();p.clip();for(let j=0;j<18;j++)firca(ar(0,125),ar(106,150),ar(20,50),6,ar(-.1,.1),rnd()>.5?'#fffaf0':'#e9b98c',.35);p.restore();ciz(hat,2.4);
    for(const x of [30,52,76,100])murek(x,112,x+5,128,x+1,146,2,'#6b3038',.55);

    bolge('kol');duz(425,94,ana);
    for(let j=0;j<120;j++){const x=ar(0,425);firca(x,ar(0,94),ar(24,66),ar(4,9),ar(-.1,.1),rnd()>.55?isik:x>250||rnd()>.5?golgeR:isik,.28)}
    for(let j=0;j<4;j++){const x=36+j*46;murek(x,-3,x+13,22,x+3,40-j*4,15-j*2,koyu,.95)}
    pullar(150,36,190,42,8,8);
    for(const x of [196,205,214,308,316])murek(x,22,x+6,54,x-2,88,2.4,hat,.62);

    bolge('bacak');duz(280,224,ana);
    for(let j=0;j<190;j++){const x=ar(0,280),y=ar(0,224);firca(x,y,ar(22,62),ar(4,11),ar(-.14,.14),x>190?(rnd()>.4?golgeR:koyu):rnd()>.48?isik:golgeR,x>190?.3:.26)}
    for(let j=0;j<5;j++){const x=22+j*31,b=[86,110,94,72,52][j];murek(x-6,-6,x+12,b*.5,x+(K?16:4),b,17-j*1.8,koyu,1);murek(x-2,0,x+13,b*.4,x+8,b*.72,4,ortuI,.6)}
    pullar(36,96,120,96,8.5,10);pullar(176,40,88,150,6,11,hat,.5);
    for(const [x,y,r] of [[52,128,6],[86,146,7],[118,124,5],[74,176,5]])leke(x,y,r*.82,r*1.25);
    for(const [x,y] of [[140,132],[149,142],[158,150],[212,70],[218,84],[226,150]])murek(x,y,x+8,y+28,x-1,y+54,2.5,hat,.68);

    if(A){
      bolge('yelken');duz(711,430,0xe6863a);
      for(let j=0;j<160;j++)firca(ar(0,711),ar(0,120),ar(50,140),ar(8,16),ar(-.08,.08),rnd()>.5?'#ffd98a':'#c95f2c',.34);
      for(let k=0;k<2;k++){
        p.beginPath();p.moveTo(-9,440);
        for(let x=-9;x<722;x+=6)p.lineTo(x,(k?232:124)+13*cos(x*tau/711*4)+6*cos(x*tau/711*8));
        p.lineTo(722,440);p.closePath();boyaIc(k?0x7c3440:0xb8503a);
        p.save();p.clip();for(let j=0;j<110;j++)firca(ar(0,711),(k?232:124)+ar(4,110),ar(50,130),ar(7,14),ar(-.08,.08),rnd()>.55?(k?'#a24a4c':'#e07a48'):(k?'#4e1e2e':'#8c3434'),.36);
        p.restore();ciz(hat,6);
      }
      for(let x=18;x<711;x+=44)murek(x,ar(18,46),x+9,72,x-3,ar(98,116),4.5,hat,.5);
    }
    // Yelken: enine boyanmış günbatımı kuşakları, mürekkep kaburgalar, yırtık koyu etek.
    if(S){
      bolge('yelken');duz(711,430,0xf2622e);
      const dal=(y,q)=>y+15*sin(q*.012+1)+9*cos(q*.053+y)+(q%59.25<30?1:-1)*3;
      for(const [y,c,u,w] of [[78,'#ffb52e','#ffd76a','#f28a24'],[128,'#f2622e','#ff934a','#cf3f2c'],[206,'#d8304f','#ee5a5a','#a81f4e'],[276,'#8e2a72','#b8458a','#642064'],[338,'#1f5fa8','#3f8fd0','#163f7c']]){
        const son=y===78;
        p.beginPath();p.moveTo(-9,440);for(let x=-9;x<722;x+=5)p.lineTo(x,son?-9:dal(y,x));
        p.lineTo(722,440);p.closePath();boyaIc(c);p.save();p.clip();
        for(let j=0;j<120;j++)firca(ar(0,711),(son?0:y)+ar(0,90),ar(24,74),ar(6,13),PI/2+ar(-.09,.09),rnd()>.5?u:w,.36);
        p.restore();if(y===338||y===128)ciz(hat,y===338?4:2.6);
      }
      for(let j=0;j<=12;j++){
        const x=j*59.25;
        murek(x,440,x+5,210,x+1,-8,9,hat,.85);murek(x-6,400,x-1,210,x-5,14,4.5,'#ffd98a',.75);
      }
      for(let j=0;j<12;j++){
        const x=j*59.25+30;
        leke(x,170+34*cos(j*.55),10,19,'#ffcf4a',2.8);
        murek(x-13,250,x,262,x+12,252,2.4,hat,.4);murek(x-11,100,x,110,x+12,103,2.4,hat,.4);
      }
    }
    // Göz: koyu halkalı iris, büyük bebek, tek parıltı.
    bolge('goz');duz(170,183,hat);
    p.beginPath();p.ellipse(85,91,78,84,0,0,tau);boyaIc(iris);
    p.save();p.clip();
    for(let j=0;j<46;j++){const a=j*tau/46;murek(85+36*cos(a),91+36*sin(a),85+58*cos(a+.05),91+60*sin(a+.05),85+80*cos(a),91+84*sin(a),4,j%2?altin:hat,.42)}
    p.beginPath();p.ellipse(85,18,92,44,0,0,tau);boyaIc('#1b0f2499');p.restore();
    p.beginPath();p.ellipse(85,91,79,85,0,0,tau);ciz(murekkep,13);
    p.beginPath();p.ellipse(85,92,46,50,0,0,tau);boyaIc(0x140c1c);
    p.beginPath();p.ellipse(60,62,17,18,0,0,tau);boyaIc(0xfffdf7);
    p.beginPath();p.ellipse(110,122,7,7,0,0,tau);boyaIc('#fff2efcc');
    // Düz renkli küçük parçaların (parmak, tırnak, çene) fırça dokusu.
    bolge('firca');duz(104,186,'#f6efe8');
    for(let j=0;j<70;j++)firca(ar(0,104),ar(0,186),ar(24,60),ar(4,9),PI/2+ar(-.2,.2),rnd()>.5?'#ffffff':'#c9a79c',.4);
    p.restore();
    const map=resimler[tur]=new T.CanvasTexture(tuval);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=DV.pc?8:2;map.flipY=false;
    return map;
  }
  // Tek çizimde yumuşak gövde, baş, kuyruk ve hareketli ayak gölgeleri.
  // Halkaların her köşesi doğrudan arazinin yüksekliğine oturur.
  function golge(grup,olcek,en,uzun,ayaklar,kus=false) {
    if(!DV.yol || !DV.yol.yukseklik)return ()=>{};
    const g=new T.BufferGeometry(),p=[],c=[],ind=[],lekeler=[];
    function leke(x,z,r,h,guc,k=null,dy=0){
      const bas=p.length/3, n=k?8:12;
      lekeler.push({bas,n,x,z,r,h,guc,k,dy});
      for(let i=0;i<=n*3;i++){
        p.push(0,0,0);c.push(.052,.024,.118,0);
        if(i===0)continue;
        const a=bas+i,b=bas+(i%n===0?i-n+1:i+1);
        if(i<=n)ind.push(bas,b,a);
        else ind.push(a-n,b-n,a,a,b-n,b);
      }
    }
    leke(.03,-.06*uzun,en,uzun,.39);
    leke(.11*en,-.61*uzun,.73*en,.74*uzun,.19);
    leke(-.055*en,.66*uzun,.6*en,.77*uzun,.165);
    for(const b of ayaklar)leke(0,-.077,b.r,b.r*1.35,.53,b.k,b.dy);
    const pos=new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage);
    const col=new T.Float32BufferAttribute(c,4).setUsage(T.DynamicDrawUsage);
    g.setIndex(ind);g.setAttribute('position',pos);g.setAttribute('color',col);
    const mat=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,toneMapped:false});
    const ag=new T.Mesh(g,mat);ag.name='yerde';ag.renderOrder=1;
    g.boundingSphere=new T.Sphere(new T.Vector3(),olcek*uzun*2+5);
    grup.add(ag);
    const v=new T.Vector3(),eksi=new T.Matrix4(),yer=DV.yol.yukseklik;
    return function adim(){
      grup.updateWorldMatrix(true,true);
      const m=grup.matrixWorld,b=max(.001,v.setFromMatrixColumn(m,0).length()*olcek);
      eksi.copy(m).invert();v.setFromMatrixPosition(m);
      const yuk=max(0,v.y-yer(v.x,v.z));
      const oran=kis(1-yuk/(kus?21:2.5+b));
      ag.visible=oran>.01;
      if(!ag.visible)return;
      for(const l of lekeler){
        let x=l.x,z=l.z,alfa=l.guc*oran;
        if(l.k){
          v.setFromMatrixPosition(l.k.matrixWorld);
          alfa*=kis(1-(v.y-yer(v.x,v.z)-l.dy*b)/(b*l.r*1.91));
          v.applyMatrix4(eksi); x+=v.x/olcek;z+=v.z/olcek;
        }
        const n=l.n;
        for(let i=0;i<=n*3;i++){
          const j=Math.ceil(i/n),a=(i-1)*tau/n,f=j===0?0:j===1?.37:j===2?.72:1;
          const u=sin(a)*f;
          v.set((x+cos(a)*f*l.r*(1-.15*u))*olcek,0,(z+u*l.h)*olcek).applyMatrix4(m);
          v.y=yer(v.x,v.z)+.034;
          v.applyMatrix4(eksi);
          pos.setXYZ(l.bas+i,v.x,v.y,v.z);
          col.setW(l.bas+i,alfa*(j===0?1:j===1?.79:j===2?.265:0));
        }
      }
      pos.needsUpdate=col.needsUpdate=true;
    };
  }
  // Spinozor'un ayağı yere değdi: olay + yakındaysa ekranda çok kısa bir yer titremesi.
  // Görüş kayması izdüşümde durur; kamerayı kuran kodla çakışmaz, kendiliğinden söner.
  let sars=0,sarsT=0,sarsVar=false;
  function devBasti(ayak,k,taban){
    const v=ayak.getWorldPosition(new T.Vector3()),o=DV.durum&&DV.durum.oyuncu;
    const uz=o?Math.hypot(v.x-o.x,v.z-o.z):99;
    if(uz<26){sars=max(sars,k*(1-uz/30));sarsT=0}
    if(DV.olay)DV.olay('devAdim',{x:v.x,y:v.y,z:v.z,guc:k,uzak:uz});
  }
  function titret(dt){
    const c=DV.ctx&&DV.ctx.kamera;if(!c||(!sarsVar&&sars<.02))return;
    sarsT+=dt;const g=sars*Math.exp(-sarsT*11);
    if(g<.02){sars=0;sarsVar=false;c.clearViewOffset();return}
    sarsVar=true;const h=1000,w=h*(c.aspect||1);
    c.setViewOffset(w,h,1.2*g*sin(sarsT*47),5.5*g*cos(sarsT*41),w,h);
  }
  function yap(tur,minik=false) {
    const [ana,koyu,acik,altin,iris,olcek,sira] = renkler[tur];
    const S = tur==='spino', A = tur==='ankilo', R = !S&&!A;
    const grup = new T.Group(), gov = new T.Group();
    grup.name = tur; grup.add(gov); gov.scale.setScalar(olcek);
    const poz=[],renk=[],ind=[],kem=[],agirlik=[],kemikler=[],uv=[],dikis=[];
    function ek(x,y,z,ata) {
      const k=new T.Bone();
      k.i=kemikler.length; kemikler.push(k);
      k.p=new T.Vector3(x,y,z); k.position.copy(k.p);
      if(ata) { k.position.sub(ata.p); ata.add(k); }
      return k;
    }
    const c=new T.Color(), d=new T.Color();
    function nokta(k,x,y,z,a,b=a,t=0,l=k,w=0) {
      poz.push(x,y,z); c.set(a).lerp(d.set(b),kis(t)); renk.push(c.r,c.g,c.b);
      kem.push(k.i,l.i,0,0); agirlik.push(1-w,w,0,0);
    }
    const B=tur==='boncuk',F=tur==='fistik',K=tur==='kizil';
    // Kesitler arkadan öne değil, küçük Z'den büyük Z'ye örülür.
    // Halka sonu ve kutup normalleri iki yana da ortalanır.
    const detay=DV.pc?1:minik?.6:.8;
    function halka(n,m,f,resim=null,tam=false){
      if(!tam){
        n=max(6,2*Math.round(n*detay/2));
        m=max(4,Math.round(m*detay));
      }
      if(resim)n=4*Math.ceil(n/4);
      const bas=poz.length/3;
      for(let j=0;j<=m;j++){
        for(let i=0;i<=n;i++){
          const a=tau*i/n,t=j/m;
          f(a,t);
          if(resim){
            const v=resim===pafta.yelken&&A?1-t:resim===pafta.goz?.5-.5*sin(a)*sin(PI*t):
              resim===pafta.yelken?.5-.5*sin(a):Math.acos(sin(a))/PI;
            const u=resim===pafta.yelken&&A?i/n:resim===pafta.goz?.5+.5*cos(a)*sin(PI*t):t;
            uv.push((resim[0]+u*resim[2])/1024,(resim[1]+v*resim[3])/1024);
          }else uv.push((pafta.firca[0]+pafta.firca[2]*Math.acos(sin(a))/PI)/1024,(pafta.firca[1]+pafta.firca[3]*t)/1024);
          const a0=bas+(n+1)*j+i;
          if(i===n)dikis.push(a0-n,n);
          else if(j!==m)ind.push(a0,a0+1,a0+n+1,a0+1,a0+n+2,a0+n+1);
        }
      }
    }
    const v=new T.Vector3(),q=new T.Quaternion(),z0=new T.Vector3(0,0,1);
    const W=0xffffff;
    function top(k,a,x,y,z,u,h,r,ry=0,rx=0,n=12,m=8,b=a,img=null){
      q.setFromEuler(new T.Euler(rx,ry,0,'YXZ'));
      halka(n,m,(o,t)=>{
        const w=sin(PI*t);
        v.set(u*w*cos(o),h*w*sin(o),-r*cos(PI*t)).applyQuaternion(q);
        nokta(k,x+v.x,y+v.y,z+v.z,a,b,t);
      },img);
    }
    function dal(k,a,x,y,z,X,Y,Z,r,h=r,b=a,uc=.1,n=10,img=null){
      v.set(X-x,Y-y,Z-z);
      const boy=v.length(); q.setFromUnitVectors(z0,v.normalize());
      halka(n,8,(o,t)=>{
        const f=Math.pow(max(0,sin(PI*t)),.55)*kar(1.38,uc,t);
        v.set(r*f*cos(o),h*f*sin(o),boy*t).applyQuaternion(q);
        nokta(k,x+v.x,y+v.y,z+v.z,a,b,t*t);
      },img);
    }
    function deger(liste,t,h){
      const j=t*(liste.length-1),i=min(liste.length-2,Math.floor(j)),u=j-i;
      const a=liste[max(i-1,0)][h],b=liste[i][h],c=liste[i+1][h],d=liste[min(i+2,liste.length-1)][h];
      return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-3*c+d-a)));
    }
    // Bombeli tüy: kökte dar, uca doğru tekrar incelir, uç kısmı esner.
    function tuy(k,x,y,z,X,Y,Z,w,h,buk,ikinci=k){
      halka(12,10,(o,t)=>{
        const b=sin(PI*t),r=b**.62*(.84+.34*t);
        nokta(k,kar(x,X,t)+cos(o)*w*r,kar(y,Y,t)+sin(o)*h*r+b*buk,kar(z,Z,t),
          W,0xc7b1d7,.4*(1-t),ikinci,t*t);
      },pafta.tuy);
    }
    const H=A?.60:F?.77:minik?.735:.83,G=ek(0,H,0),kuyruk=[G];
    for(let i=0;i<5;i++)kuyruk.push(ek(0,A?.55:.87,.40+.34*i,kuyruk[i]));
    const Y=A?.665:minik?1.19:S?1.33:F?1.26:B?1.35:1.37,Z=A?-.979:minik?-.98:S?-1.12:F?-.74:B?-.78:-.82;
    const boyun=ek(0,A?.614:H+.145,A?-.592:-.387,G);
    const kafa=ek(0,Y,Z,boyun),cene=ek(0,Y-.072,Z-.14,kafa);
    const gozler=[],kollar=[],bacaklar=[],tac=ek(0,Y+.24,Z,kafa),ucTac=ek(0,Y+.382,Z+.18,tac);
    const son=A?1.85:S?2.55:1.9;
    const yerler={};
    function yer(ad,k,x,y,z){
      const ob=yerler[ad]=new T.Object3D();
      ob.name=ad;ob.position.set(x,y,z).sub(k.p);k.add(ob);return ob;
    }
    const kuyrukUc=yer('kuyruk',kuyruk[5],0,A?.51:1.05,A?1.77:son);
    const sirt=A?1.20:H+.32;yer('sirt',G,0,sirt,0);
    const bicim=A?[
      [-1.15,.63,0,0],[-.94,.65,.28,.26],[-.61,.64,.56,.37],[-.25,.642,.692,.444],[.08,.65,.71,.455],[.39,.66,.63,.391],[.67,.62,.41,.30],[.89,.576,.217,.18],[1.19,.53,.136,.13],[1.57,.51,.105,.09],[son,.51,0,0]
    ]:[
      [Z-.13,Y,0,0],[Z,Y,minik?.18:.158,.176],[Z+.17,Y-.093,S?.172:.142,.178],
      [-.504,H+.211,S?.226:.186,.24],[-.29,H+.071,F?.308:.272,.322],
      [-.048,H+.033,F?.36:.321,F?.365:.336],[.214,H+.025,.284,.26],
      [.479,H+.039,.184,.176],[.8,H+.069,.118,.117],[1.22,.907,.07,S?.13:.073],
      [son-.285,1.00,.044,S?.117:.04],[son,1.05,0,0]
    ];
    function kuyrugaBagla(x,y,z,a,b,t){
      const u=max(0,min(4.999,(z-.221)/.34)),i=Math.floor(u);
      nokta(kuyruk[i],x,y,z,a,b,t,kuyruk[i+1],u-i);
    }
    halka(36,54,(o,t)=>{
      const z=deger(bicim,t,0),h=deger(bicim,t,3),s=sin(o),y=deger(bicim,t,1)+s*h;
      const x=deger(bicim,t,2)*cos(o)*(1-.08*s);
      if(z<-.19){
        const f=kis((-.19-z)/(abs(Z)-.19))*2;
        nokta(f<1?G:boyun,x,y,z,W,W,0,f<1?boyun:kafa,f<1?f:f-1);
      }else kuyrugaBagla(x,y,z,W,0xe3c4d6,max(0,-s*.5));
    },pafta.sirt);
    if(R){
      // Kızıl'ın geriye taranmış alevi, Fıstık'ın filizi, Boncuk'un yelpazesi.
      if(F){
        for(const s of [-1,1])tuy(tac,.03*s,Y+.155,Z-.13,.26*s,Y+.46,Z+.036,.089,.123,.057,ucTac);
        tuy(tac,0,Y+.166,Z-.06,-.035,Y+.596,Z+.266,.112,.095,.144,ucTac);
      }else if(B){
        for(let j=-3;j<=3;j++){
          const f=j/3;
          tuy(tac,f*.184,Y+.16,Z-.09,f*.498,Y+.44-.228*f*f,Z+.374+.105*f*f,.08,.115,.106,ucTac);
        }
        for(let s of [-1,1])tuy(tac,s*.171,Y+.085,Z+.01,s*.461,Y+.093,Z+.424,.087,.086,.066,ucTac);
      }else{
        for(let j=-2;j<=2;j++){
          const f=j/2;
          tuy(tac,.14*f,Y+.17,Z-.156,f*.265,Y+.45-.19*f*f,Z+.50-.17*f*f,.066,.1,.11,ucTac);
        }
      }
      for(let j=0;j<6;j++){
        const z=-.477+j*.142,y=H+.33-.164*z-.377*z*z;
        tuy(j<1?boyun:G,0,y-.087,z,0,y+.091-j*.005,z+.194,.045,.052,.014);
      }
      for(let i=-2;i<=2;i++){
        const k=kuyruk[5];
        tuy(k,0,.982,1.457,i*(F?.096:B?.14:.071),1.122-.041*abs(i),2.177-.113*abs(i),.071,.044,.011);
      }
    }
    if(S){
      const cr=minik?[1.02,1.29,1.51,1.66,1.72,1.74,1.735,1.68,1.53,1.33,1.19,1.03,.921]:
        [1.03,1.46,1.98,2.24,2.40,2.45,2.39,2.22,1.94,1.56,1.28,1.03,.928];
      const yukseklikler=cr.map(h=>[h]);
      halka(DV.pc?36:20,DV.pc?96:48,(o,t)=>{
        const f=t*12,h=deger(yukseklikler,t,0)-.032*sin(PI*f)**2;
        const v=(sin(o)+1)/2,z=-.627+t*1.857+(t-.32)*.526*v;
        const w=(.142+.024*cos(tau*f))*min(1,f,12-f);
        kuyrugaBagla(cos(o)*w*(1+.35*(1-v))+v**1.35*(minik?.14:.30)*sin(t*tau*1.32+.12)*sin(PI*min(1,t*1.12+.1)),.87+(h-.87)*v,z,W,0xb7a2db,.16*(1-cos(tau*f)));
      },pafta.yelken,true);
      for(let i=0;i<8;i++){
        const z=1.295+i*.143,y=1.02+.076*i/8;
        dal(kuyruk[min(5,Math.round((z-.221)/.34))],koyu,0,y-.078,z,0,y+.114-i*.009,z+.15,.041,.073,i%2?ana:altin,.36);
      }
      for(let i=-1;i<=1;i++)tuy(tac,i*.089,Y+.213,Z-.267,i*.14,Y+(minik?.52:.395)-.04*abs(i),Z+.095,.062,.086,.04,ucTac);
    }
    if(A){
      const k=kuyruk[5];
      // Topuzun sağ ve sol kanatları arasında kemiksi mahmuz.
      function zirh(k,x,y,z,en,yuk,boy,egX,egZ,lob,soluk=0){
        halka(lob?18:10,lob?12:8,(o,t)=>{
          const r=sin(PI*t)**.72*(1+.049*cos(4*o)),h=cos(PI*t),u=sin(o);
          const dx=en*r*cos(o),dz=-boy*r*u;
          const sirt=y-yuk*h+egX*dx+egZ*dz;
          nokta(k,x+dx,sirt,z+dz,W,krem,soluk*t*t);
        },pafta.yelken);
      }
      zirh(k,0,.51,1.77,.295,.207,.293,0,.046,true);
      for(const s of [-1,1]){
        zirh(k,s*.208,.509,1.76,.193,.191,.233,s*.145,.12,true,.21);
        dal(k,0xffb144,s*.233,.632,1.795,s*.408,.719,1.949,.097,.09,krem,.23);
      }
      // Çakıl taşı gibi köşeleri yuvarlatılmış zırh. Ortası alçak ve düz.
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        const a=abs(i),x=.194*i,z=.208*j+(a%2?.045:0),f=1-(x/.76)**2-(z/.875)**2;
        if(f<.10)continue;
        const y=.655+.46*sqrt(f);
        const dudak=.151-.013*max(0,abs(j)-1);
        zirh(G,x,y-.04+.009*a,z,dudak,.127+.009*a,.151,-i*.199,-j*.171,false,.086*a);
        if(a>=2)dal(G,0xffb146,x,y+.014,z,x*(a===2?1.23:1.38),y+.166+.021*cos(j),z+.11,.105,.081,krem,.36);
      }
    }
    // Ağız tabanı ve iki dudak tek eğriden türer. Dil alt çeneye,
    // ağzın iç yan duvarı üst-alt dudağa değişken ağırlıkla bağlı.
    const L=minik?.84:S?1.25:A?.53:F?.70:B?.76:.84;
    const en=minik?1.16:A?1:F?1.12:B?1.04:1;
    const agiz=yer('agiz',kafa,0,Y-.161,Z-L-.025);
    yer('burun',kafa,0,Y+.031,Z-L*.842);
    yer('bas',kafa,0,Y+.259,Z-L*.346);
    // [uzaklık, en, yükseklik, ağız çizgisi]
    const kesit=S?[[0,0,.02,-.125],[.03,.088,.11,-.125],[.085,.132,.158,-.137],[.17,.122,.146,-.157],
        [.3,.098,.113,-.152],[.43,.1,.122,-.136],[.57,.12,.158,-.118],[.69,.154,.22,-.095],
        [.8,.196,.285,-.07],[.91,.214,.305,-.068],[1.03,.204,.315,-.1],[1.18,.158,.26,-.17],[1.27,0,0,-.13]]:
      A?[[0,0,.018,-.11],[.045,.17,.151,-.119],[.15,.232,.21,-.132],[.293,.252,.222,-.143],
        [.43,.262,.232,-.13],[.56,.282,.262,-.097],[.693,.31,.315,-.065],[.851,.326,.335,-.06],
        [1,.307,.345,-.113],[1.22,.233,.3,-.175],[1.386,0,0,-.13]]:
      [[0,0,.018,-.11],[.035,.088,.112,-.119],[.11,.128,.153,-.133],[.25,.134,.15,-.145],
        [.4,.138,.16,-.138],[.55,.16,.2,-.112],[.69,.196,.257,-.082],[.84,.214,.284,-.072],
        [1,.204,.286,-.105],[1.18,.156,.246,-.165],[1.32,0,0,-.13]];
    function dudak(t){return Y+deger(kesit,t,3)}
    const altBoy=S?.815:A?.745:.8;
    // İç boşluk dudaklarda başlayıp geriye kıvrılır. Açılınca gerilen
    // yanaklar dilin önünde bir duvar oluşturmaz.
    halka(32,8,(o,t)=>{
      const f=(sin(o)+1)*.5,j=(S?.273:.229)+.491*f;
      const u=deger(kesit,j,0),w=deger(kesit,j,1)*en;
      const x=w*cos(o)*(.955+.018*cos(tau*t));
      nokta(kafa,x,dudak(j)+.042-.121*t+.014*cos(o)**2,Z+L*(u-1),0x371329,0x982743,.66*t,cene,t);
    });
    for(let a=0;a<3;a+=2){
      halka(a===0?32:20,a===0?39:25,(o,t)=>{
        const j=a===0?t:t*altBoy,u=deger(kesit,j,0);
        const h=deger(kesit,j,2),w=deger(kesit,j,1)*en;
        const c=cos(o),s=sin(o),v=(s+1)*.5,k=kis((.85-u)*2);
        const z=Z+L*(u-1)+(a===0?0:.015)*k;
        const x=w*c*(a===0?1-.168*s:kis((1-t)*6));
        const y=dudak(j)+kis(w*5)*(.039*c*c-.015)*(1-kis((u-.45)*3))-.013*k;
        if(a===0){
          nokta(kafa,x,y+h*v**1.37,z,W,0xe1bbcf,.16*(1-v));
        }else{
          const dar=S?kar(minik?.86:.74,1,kis((u-.2)*2.2)):1;
          nokta(cene,x*dar,y-.071+.057*s*kis(w*6)*(1-.55*kis((t-.72)*3.6))-.015*(1-kis(w*6)),z,W,0xe1c4cf,.2*(1-v));
        }
      },a===0?pafta.yuz:pafta.altcene);
    }
    // Dilin kökü çenede kalır. Ucu kıvrılırken üst yüzdeki ince orta
    // oluk ve pembe tonlar dilin dokusuyla birlikte hareket eder.
    const dil=ek(0,Y-.185,Z-.527*L,cene),dilUc=ek(0,Y-.185,Z-L*.793,dil);
    halka(16,13,(o,t)=>{
      const f=sin(PI*t)**.575,c=cos(o),s=sin(o),u=1-t;
      const x=f*c*(A?.169:S?.072:.092)*en,z=Z-L*(.375+.52*u);
      const y=Y-(A?.182:.196)+f*(.048*s-.012*max(0,s)**16)+.009*u;
      const ton=kar(.18,.78,kis((t-.38)*2.11))+.36*max(0,s)**32;
      const eklem=kis((u-.41)*2.48);
      nokta(dil,x,y,z,0xff9aa7,0xc5305f,ton,dilUc,eklem);
    });
    // Badem göz: küçük küre, kalın mürekkepli üst kapak, ince alt kenar, deri kaş çıkıntısı.
    const gb=minik?.84:A?.66:F?.73:B?.69:S?.66:.66;
    for(const s of [-1,1]){
      const gozBas=poz.length/3;
      const X=s*(minik&&!A?.150:S?.128:A?.236:.140)*en,y=Y+(minik&&!A?.062:S?.088:A?.085:.062),z=Z-L*(S?.2:.27),ang=s*(minik?2.3:A?2.3:S?2.38:K?2.34:2.38);
      const norm=sin(ang),nz=cos(ang),r=gb;
      const goz=ek(X,y,z,kafa),mercek=ek(X,y,z,goz);
      const kas=ek(X+s*.02,y+.15*r,z,kafa);
      const kirpik=ek(X,y,z,kafa);
      const kapak=ek(X,y,z,goz);
      gozler.push({goz,mercek,kas,kirpik,kapak,s,norm,nz});
      // l: -1 burun tarafı, +1 kulak tarafı. Kenar eğrisi iki uçta sivrilir.
      const ust=l=>((S&&!minik?.152:.128)*(1-l*l)**.8+.06*l*s-.012)*r,alt=l=>(-.098*(1-l*l)**.8+.06*l*s-.012)*r;
      halka(8,13,(o,t)=>{
        const l=2*t-1,d=.016*(1-l*l)**.47*r*1.25;
        const b=.16*l*r,p=(.098-.05*l*l)*r+cos(o)*d;
        nokta(kirpik,X+nz*b+norm*p,y+(.012-.052*l*l)*r+sin(o)*d,z-norm*b+nz*p,murekkep);
      });
      function katman(k,a,x,h,p,w,b,d,n=16,img=null){
        top(k,a,X+(norm*p+nz*x)*r,y+h*r,z+(nz*p-norm*x)*r,w*r,b*r,d*r,ang,0,n,12,a,img);
      }
      katman(kafa,koyu,0,.012,-.055,.2,.172,.118);
      katman(goz,murekkep,0,-.004,.0,.158,.13,.106,20);
      katman(goz,beyaz,0,-.004,.012,.146,.118,.106,20);
      katman(mercek,W,-s*.012,.002,.062,.108,.112,.082,24,pafta.goz);
      for(const d of [-1,1]){
        halka(10,16,(o,t)=>{
          const l=t*2-1,m=(1-l*l)**.5,b=(.166*l)*r;
          const kal=(d>0?(A?.032:.021):.013)*(.25+.75*m)*r,c=cos(o),h=sin(o);
          const p=(.03+.082*m)*r+h*kal*.8+(d>0?.010*r:0);
          nokta(kapak,X+nz*b+norm*p,y+(d>0?ust(l):alt(l))+c*kal,z-norm*b+nz*p,murekkep);
        });
      }
      // üst kapağın üstünde deri katı; göz uykulu değil, yumuşak bakar
      halka(10,14,(o,t)=>{
        const l=t*2-1,m=(1-l*l)**.5,b=.17*l*r,kal=.026*(.2+.8*m)*r;
        const p=(.02+.078*m)*r+sin(o)*kal;
        nokta(kapak,X+nz*b+norm*p,y+ust(l)+.05*m*r+cos(o)*kal*1.2,z-norm*b+nz*p,ana,koyu,.5+.5*cos(o));
      });
      halka(8,12,(o,t)=>{
        const l=2*t-1,m=(1-l*l)**.75,b=.17*l*r;
        const p=(.0+.05*m*sin(o)+.02)*r,h=.022*m*cos(o)*r;
        nokta(kas,X+nz*b+norm*p,y+(S&&!minik?.205:A?.17:.176)*r+(.05*m+(A?.115:.035)*l*s)*r+h,z-norm*b+nz*p,
          koyu,murekkep,.2-.2*cos(o));
      });
      // Gözün burun yanı yukarı kalkar: önden bakınca kaşlar çatık durmaz.
      if(!A)for(let i=gozBas;i<poz.length/3;i++){
        const b=(poz[i*3]-X)*nz-(poz[i*3+2]-z)*norm;
        poz[i*3+1]+=.15*s*b+(b*s>0?.3*b*b/r:0);
      }
      if(A){
        top(kafa,ana,X,Y-.029,Z-.085,.127,.126,.183,s*.227);
        for(let j=0;j<3;j++)top(kafa,krem,X+s*(.07+j*.007),Y-.048+(j%2)*.02,Z-.139+j*.028,.01,.01,.01,0,0,7,5);
      }
      const nx=s*(S?.071:A?.126:.079*en),ny=S?.004:A?.012:-.008,nu=S?.93:.895;
      top(kafa,koyu,nx,Y+ny-.012,Z-L*nu,.021,.018,.036,s*.47,.23);
      top(kafa,murekkep,nx+s*.006,Y+ny-.006,Z-L*nu-.005,.0165,.013,.026,s*.47,.23);
      if(!A)top(kafa,ana,s*(S?.152:minik?.15:.135)*en,Y-(S?.055:.06),Z-L*.17,.062,S?.1:.088,L*.17,s*.1,-.12,16,12);
      // Ucu küt, küçük süt dişleri: dudağın altından azıcık görünür.
      if(!A){
        const dizi=S&&!minik?[.085,.14,.21,.3,.41,.52]:minik?[.06,.16,.3]:[.06,.13,.22,.33,.44];
        dizi.forEach((u,j)=>{
          let q=0;while(q<kesit.length-2&&kesit[q+1][0]<u)q++;
          const f=(u-kesit[q][0])/(kesit[q+1][0]-kesit[q][0]),w=kar(kesit[q][1],kesit[q+1][1],f)*en*.9,dy=Y+kar(kesit[q][3],kesit[q+1][3],f);
          const boyu=(S?.034:.025)*(j%2?.75:1.1),R0=S?.0155:.0125;
          dal(kafa,beyaz,s*w,dy+.024,Z-L*(1-u),s*w*.97,dy-boyu,Z-L*(1-u)+.008,R0,R0*1.1,krem,.4,7);
        });
      }
      if(A){
        dal(kafa,0xffb24a,s*.25,Y+.13,Z,s*.519,Y+.34,Z+.211,.14,.137,krem,.257);
        dal(kafa,0xffb24a,s*.273,Y-.082,Z,s*.534,Y-.115,Z+.15,.118,.121,krem,.319);
      }
    }
    if(A)for(let i=-1;i<=1;i++)top(kafa,0xc65239,.122*i,Y+.281-.02*abs(i),Z-.022,.089,.071,.126,0,.04,12,9,altin);
    // Tek parça derinin altında kalça, diz, topuk ve bağımsız parmak tabanı.
    // Düz örülen uzuv, ilk karede bile gerçek bükülü duruşuna getirilir.
    function uzuv(liste,x,y,z,ilk,orta,son,ra,rb,r,img,n,m){
      halka(n,m,(o,t)=>{
        const d=deger(liste,t,0),k=d>ra*1.5?orta:ilk,l=k===orta?son:orta;
        const u=kis(.5+(d-(k===orta?ra+rb:ra))/(r*1.62));
        const tx=x+r*deger(liste,t,1)*cos(o),tz=z+r*(deger(liste,t,2)*sin(o)+deger(liste,t,3));
        nokta(k,tx,y-d,tz,img?W:ana,img?0xffead8:acik,t*t,l,u*u*(3-2*u));
      },img);
    }
    for(const s of [-1,1]){
      if(!A){
        const x=s*(F?.261:.234),y=H+.155,z=-.335;
        const omuz=ek(x,y,z,G),dirsek=ek(x,y-.271,z,omuz),el=ek(x,y-.508,z,dirsek);
        const parmaklar=[];
        kollar.push({omuz,dirsek,el,s,parmaklar});
        yer(s<0?'sol':'sag',el,x,y-.63,z);
        uzuv([[-.09,0,0,0],[-.028,.95,1,0],[.084,1.07,1.14,.03],[.181,.8,.85,.07],
          [.267,.62,.67,0],[.36,.69,.72,0],[.454,.49,.54,0],[.53,.46,.49,0],[.55,0,0,0]],
          x,y,z,omuz,dirsek,el,.271,.237,S?.1:.076,pafta.kol,12,20);
        top(el,acik,x,y-.548,z,S?.07:.058,.078,.056);
        for(let j=-1;j<=1;j++){
          const X=x+.054*j,Y=y-.673+.015*abs(j);
          const parmak=ek(X,y-.568,z-.015,el);
          parmaklar.push(parmak);
          dal(parmak,acik,X,y-.535,z,X+.011*j,Y-.014,z-.05,.036,.039,acik,.713);
          dal(parmak,krem,X+.01*j,Y+.024,z-.035,X+.009*j,Y-.03,z-.087,.026,.024,0xffd38e,.25,8);
          if(R)tuy(dirsek,x,y-.381-.059*j,z,x+s*(.251+.05*j),y-.229-.104*j,z+.214,.059,.069,.034);
        }
      }
      for(let j=0;j<(A?2:1);j++){
        const x=s*(A?.443:F?.234:.211),z=A?(j?.397:-.399):.057;
        const y0=A?.101:.078,h=H*(A?.493:.471),p=A?.078:H*.223,r=A?.189:F?.168:.16;
        const ust=ek(x,H,z),alt=ek(x,H-h,z),topuk=ek(x,H-2*h,z),ayak=ek(x,y0,z);
        ayak.name=(s>0?'sag':'sol')+(j?'Arka':'On');
        if(A&&!j)yer(s<0?'sol':'sag',ayak,x,.125,z-.166);
        bacaklar.push({ust,alt,topuk,ayak,z,y0,h,p,s,j,kilit:new T.Vector3(),basti:false,dx:0,dz:0,yon:0,don:0});
        const L=2*h;
        uzuv([[-h*.536,0,0,0],[-h*.355,.73,.92,.05],[-h*.084,1,1.36,.115],
          [h*.245,1.03,1.42,.13],[h*.596,.84,1.12,.022],[h*.82,.64,.8,-.036],
          [h,.54,.63,-.054],[h*1.22,.52,.65,.04],[h*1.463,.47,.63,.11],
          [h*1.735,.35,.45,.065],[L,.31,.36,.032],[L+p*.49,.3,.35,.01],
          [L+p*.922,.42,.47,0],[L+p*1.19,0,0,0]],
          x,H,z,ust,alt,topuk,h,h,r,pafta.bacak,18,27);
        top(ayak,acik,x,y0*(A?1:.9),z+(A?0:.02),r*(A?.765:.56),y0*(A?1:.88),A?.121:.115,0,0,14,9);
        top(ayak,A?acik:ana,x,y0+.04,z+(A?0:.02),r*(A?.58:.46),y0*.87,.093);
        for(let i=-1;i<=1;i++){
          const X=x+i*r*.501,Z=z-(A?.092:.143)+abs(i)*.031;
          top(ayak,acik,X,y0*(A?.77:.62),Z-(A?0:.03),A?.061:.05,y0*(A?.75:.6),A?.104:.165,i*(A?-.213:-.3),0,11,8);
          if(R&&i===-s)dal(ayak,krem,X+i*.03,.05,Z-.10,X+i*.04-.012*s,.15,Z-.225,.036,.042,0xbf8056,.2);
          else if(!A)dal(ayak,krem,X+i*.034,.048,Z-.135,X+i*.052,.014,Z-.245,.032,.034,0xd9b48a,.2);
          else top(ayak,krem,X+i*.018,.044,Z-(A?.086:.107),.043,.041,.057,-.15*i,0,9,7);
        }
      }
    }

    // Sağ ayağın tabanındaki diken: yalnız diken(true) deyince büyür.
    const sagAyak=bacaklar.find(b=>b.s>0&&b.ayak).ayak;
    let dikenK=null;
    if(R){
      const q=sagAyak.p;
      yer('taban',sagAyak,q.x,.03,q.z-.05);
      dikenK=ek(q.x,.03,q.z-.05,sagAyak);
      dal(dikenK,0x5b3a22,q.x,.05,q.z-.05,q.x+.03,-.17,q.z-.09,.026,.026,0x9a6a3a,.12,8);
      dal(dikenK,0x4f8a3a,q.x+.02,-.10,q.z-.08,q.x+.13,-.16,q.z-.05,.03,.012,0x86b84a,.2,7);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(poz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(renk,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(kem,4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(agirlik,4));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ind); geo.computeVertexNormals();
    const normal=geo.attributes.normal;
    for(let i=0;i<dikis.length;i+=2){
      const a=dikis[i],b=a+dikis[i+1];
      v.fromBufferAttribute(normal,a).add(z0.fromBufferAttribute(normal,b)).normalize();
      normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
    }
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,map:boya(tur)});
    if(DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(mat,{deri:1});
    const ag=new T.SkinnedMesh(geo,mat);
    ag.castShadow=DV.pc||!minik;ag.receiveShadow=true;
    for(const k of kemikler)if(!k.parent)ag.add(k);
    ag.bind(new T.Skeleton(kemikler)); gov.add(ag);
    ag.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3.15);
    let sonT=0,sonYon=0,faz=.19*sira,neseli=0,hayret=0,sakar=0,otur=0,uc=0;
    const iz=golge(grup,olcek,A?1.01:.682,A?1.43:1.36,
      bacaklar.map(b=>({k:b.ayak,dy:b.y0,r:A?.247:.218})));
    const taban=new T.Vector3(), ayakNoktasi=new T.Vector3(),ters=new T.Matrix4();
    const hedefYer=new T.Vector3(),onceki=new T.Vector3(),lokal=new T.Vector3();
    const asagi=new T.Vector3(0,-1,0),eklem=new T.Vector3(),diz=new T.Vector3();
    const kalca=new T.Vector3(),bilek=new T.Vector3(),eksen=new T.Vector3(),uzanti=new T.Vector3();
    const gM=new T.Matrix4();
    const ilkY=kafa.position.y,ilkZ=kafa.position.z;
    let pivot=0,pivotAdim=0;
    let dilDisari=0,alkis=0,gozKirp=0;
    let jest=0,vx=0,vz=0,soluk=0,izle=0,izleY=0,selam=0,merak=0,gul=0,tut=0,egil=0,yan=0;
    let ayakK=0,cekis=0,uyku=0,hap=0,yala=0,kokP=0,uzgun=0,dal_=0,silk=0,uzan=0,cigne_=0,sall=0,hava_=0,yut=0,pozAd='',pozT=0,kokX=0,kokY=0,yukX=0,darbe=0,sonAdim=0;
    const DEV=S&&!minik,burunV=new T.Vector3();
    const sinir=(x,y)=>max(-y,min(y,x));
    function noktaYer(ad,v){
      const k=yerler[ad];
      return k?k.getWorldPosition(v):null;
    }
    function yonelt(k,a,b,boy){
      uzanti.subVectors(b,a);
      k.position.copy(a);k.scale.y=uzanti.length()/boy;
      k.quaternion.setFromUnitVectors(asagi,uzanti.normalize());
    }
    // Burnun altındaki toprağın gövde tabanına göre yüksekliği (model ölçüsünde).
    const topV=new T.Vector3();
    function egimYer(b){
      const Yk=DV.yol&&DV.yol.yukseklik;if(!Yk)return 0;
      topV.copy(b).applyMatrix4(gov.matrixWorld);const y=Yk(topV.x,topV.z);topV.y=y;
      return sinir(topV.applyMatrix4(ters).y,.3);
    }
    let soyIst=null,soyBas=-9,soySure=0;
    function adim(t,hiz=0,poz='normal',hedef=null){
      // Tekrar sahneye girildiğinde bir önceki çekimin dünya konumu adım sayılmaz.
      const aralik=t-sonT,dt=min(.10,max(0,aralik)),eski=sonT>0&&aralik>0&&aralik<.1;
      sonT=t;
      const w=1-Math.exp(-dt*11),yon=grup.rotation.y,fark=Math.atan2(sin(yon-sonYon),cos(yon-sonYon));
      sonYon=yon;
      gov.updateWorldMatrix(true,false);
      const m=gov.matrixWorld,dy0=max(.001,m.elements[5]),b0=max(.001,olcek*grup.scale.x);
      taban.setFromMatrixPosition(m);ters.copy(m).invert();
      lokal.copy(onceki).applyMatrix4(ters);onceki.copy(taban);
      const ileri=abs(hiz)/b0,mesafe=Math.hypot(lokal.x,lokal.z);
      const devam=eski&&mesafe<min(1.2,dt*max(15,ileri*2.1))&&abs(fark)<.43&&grup.scale.x>.02;
      const acisal=devam?sinir(fark/dt,10):0;
      const hizW=devam?1-Math.exp(-dt*24):1;
      vx=kar(vx,devam?-lokal.x/dt:0,hizW);
      vz=kar(vz,devam?lokal.z/dt:ileri,hizW);
      const v=Math.hypot(vx,vz,(A?.624:.261)*acisal),k=kis(v/.82),r=DV.yaris45;
      // Yerinde dönüşte dört ayağın her biri gövdenin açısıyla aynı yayı
      // çizmez. Çapraz çiftlerden biri yerinde durur, öbürü bir sonraki
      // basma noktasına geçer. Topuz geri dönerken yol aynen tersine alınır.
      const yerinde=A&&devam&&mesafe<.002&&ileri<.03;
      const sonDonus=yerinde&&!!pivotAdim;
      if(!yerinde){pivot=pivotAdim=0}
      else if(abs(fark)>.00001||pivotAdim){
        if(!pivotAdim)pivotAdim=r&&r.vurus>0?2.18/5:PI/8;
        pivot+=fark;
        if(abs(pivot)<.00001||abs(abs(pivot)-PI)<.00001)pivot=pivotAdim=0;
      }
      const yaprakSuresi=A&&r&&r.dur==='yem'&&r.ikram?t-r.ikram.t:0;
      const yedi=A&&r&&r.yedi?kis((2.25-(t-r.yedi))*3):0;
      const bekle=kis(yaprakSuresi*2.6),al=kis((yaprakSuresi-.71)*3.5);
      neseli=kar(neseli,+(poz==='mutlu'),w);
      hayret=kar(hayret,+(poz==='sasir'),w);
      sakar=kar(sakar,+(poz==='sakar'),w);
      otur=kar(otur,+(poz==='otur'),w);
      uc=kar(uc,+(poz==='zipla'),w);
      selam=kar(selam,+(poz==='selam'),w);
      merak=kar(merak,+(poz==='bak'),w);
      gul=kar(gul,+(poz==='gulumse'),w);
      tut=kar(tut,+(poz==='tut'),w);
      egil=kar(egil,+(poz==='egil'),w);
      yan=kar(yan,poz==='sol'?-1:poz==='sag'?1:0,w);
      dilDisari=kar(dilDisari,+(poz==='cik'),w);
      alkis=kar(alkis,+(poz==='alkis'),w);
      gozKirp=kar(gozKirp,+(poz==='gozkirp'),w);
      // Yakın sahne pozları. Büyük gövde yavaş, kardeşler çevik geçer.
      if(poz!==pozAd){pozAd=poz;pozT=0}else pozT+=dt;
      const wy=1-Math.exp(-dt*(DEV?3.6:6.5));
      ayakK=kar(ayakK,+(poz==='ayakKaldir'),wy);cekis=kar(cekis,+(poz==='cekistir'),wy);
      uyku=kar(uyku,+(poz==='uyu'),1-Math.exp(-dt*3.4));hap=kar(hap,+(poz==='hapsir'),w);
      yala=kar(yala,+(poz==='yala'),wy);kokP=kar(kokP,+(poz==='kokla'),wy);
      uzgun=kar(uzgun,+(poz==='uzgun'),1-Math.exp(-dt*3));dal_=kar(dal_,+(poz==='dal'),1-Math.exp(-dt*7));
      silk=kar(silk,+(poz==='silkin'),w);uzan=kar(uzan,+(poz==='uzan'),1-Math.exp(-dt*(DEV?2.3:3.6)));
      // Yemek: kemir (çiğner), salla (köpek gibi iki yana), havada (başı yukarıda, ağzı açık), yut.
      cigne_=kar(cigne_,+(poz==='kemir'),w);sall=kar(sall,+(poz==='salla'),w);
      hava_=kar(hava_,+(poz==='havada'),wy);yut=kar(yut,+(poz==='yut'),wy);
      const cigT=t*(DEV?7.4:12.5),cig=.5+.5*sin(cigT),yem_=max(cigne_,sall,yut),lokma=yut*sin(PI*kis((pozT-.34)/.46));
      const yat=max(uyku,uzan),sakin=1-max(yat,uzgun*.6,kokP*.5);
      // hapşırık: derin nefes, tutma, patlama, sersem bir baş sallama
      const hN=hap*DV.yum(0,.75,pozT)*(1-DV.yum(.95,1.03,pozT)),hP=hap*DV.yum(.95,1.03,pozT)*(1-DV.yum(1.12,1.55,pozT)),
        hS=hap*DV.yum(1.4,1.6,pozT)*(1-DV.yum(1.9,2.3,pozT));
      const cek=cekis*(.5+.5*sin(t*5.1))**3,silkG=silk*DV.yum(0,.25,pozT%2.6)*(1-DV.yum(1.5,2,pozT%2.6)),silkS=sin(t*(DEV?11.5:17));
      const comel=dal_*(1-DV.yum(.16,.42,pozT)),ucus=dal_*DV.yum(.2,.6,pozT);
      const vurus=.5+.5*cos(t*16.08);
      const dinlen=A?.792:DEV?.54:F?1.43:B?1.28:1.13;
      const frek=min(4.62,dinlen+(DEV?.155:.212)*v+.22*abs(acisal));
      const basma=min(A?.65:DEV?.62:.576,(A?.467:DEV?.97:F?.688:.793)*frek/max(.01,v));
      faz=(faz+dt*frek*k)%1;
      const t0=t*(R?1:minik?1.17:A?.737:.695)+sira*1.47;
      const a=faz*tau,ad=-cos(2*a-basma*tau)*k,nefes=sin(3.24*t0);
      soluk=kar(soluk,k,w);
      // Dev adım: taban yere değince gövde çöker, sonra yay gibi toparlanır.
      const basT=((faz*2)%1)/(2*frek);darbe=DEV?k*1.45*Math.exp(-basT*8)*(1-Math.exp(-basT*38)):0;
      const adimNo=Math.floor(faz*2);
      if(DEV&&adimNo!==sonAdim){sonAdim=adimNo;if(k>.4&&devam&&dt>0)devBasti(bacaklar[adimNo?1:0].ayak,k,taban)}
      G.position.z=.16*cekis+.10*cek-.05*hP+.05*hN+.12*comel-.05*kokP;
      G.position.y=H+.009*nefes+ad*(A?.014:F?.051:DEV?.052:.039)-.062*darbe
        -(A?.2:minik?.36:F?.41:.455)*yat-.10*cekis-.05*ayakK-.05*uzgun-.12*kokP-.05*hN+.03*hP-.16*comel+.10*ucus-.05*yala-otur*(A?.16:.292)-sakar*.089-egil*(A?.027:.113);
      G.position.x=(A?.012:DEV?.062:.023)*sin(a-.62)*k+selam*.03-.075*ayakK;
      G.rotation.set((A?.12:1)*(-.09*k+.019*sin(t0*2.3)+uc*.06+otur*.138-.194*egil)+.15*cekis+.05*cek+.10*hN-.16*hP-.05*uzgun-.10*kokP-.07*yala-.40*ucus+.12*comel-.02*darbe+.05*ayakK,
        (A?.012:.051)*cos(a)*k,(A?.018:.048)*k*cos(a)+.152*sakar*sin(8*t0)-selam*.085+.075*ayakK+(DEV?.026*sin(a-.62)*k:0)+.15*silkG*silkS-.09*uyku);
      {const nf=yat>.3?.024*sin(1.75*t0)*yat:0;G.scale.set(1+.012*nefes*(1-yat)+nf,1+.012*nefes*(1-yat)+nf+.008*ad,1-.003*nefes)}
      G.updateMatrix();gM.copy(G.matrix);
      // Ön sektörde göz önce hedefe gider. Baş arkaya dönmez, boyun hareketi amorti eder.
      let bakX=0,bakY=0;
      const hedefN=hedef===null?DV.durum&&DV.durum.oyuncu:hedef;
      if(hedefN&&Number.isFinite(hedefN.x+hedefN.y+hedefN.z)){
        hedefYer.set(hedefN.x,hedefN.y+(hedef===null?.94:0),hedefN.z).applyMatrix4(ters);
        const X=hedefYer.x,Z0=Z-hedefYer.z,uzak=Math.hypot(X,Z0);
        const yatay=Math.atan2(X,Z0),etki=kis((2.31-abs(yatay))*2.3)*kis(uzak/.42);
        bakX=sinir(yatay,.784)*etki;
        bakY=sinir(Math.atan2(hedefYer.y-Y,uzak),.48)*etki;
      }
      const bakisW=1-Math.exp(-dt*(R?8.8:DEV?3.1:6.31));
      izle=kar(izle,bakX,bakisW);izleY=kar(izleY,bakY,bakisW);
      const izi=(1-abs(yan))*(1-bekle)*(1-.64*egil)*(1-uyku)*(1-.7*uzan)*(1-.6*uzgun)*(1-ayakK)*(1-hap)*(1-.6*ucus)*(1-kokP)*(1-.75*yem_)*(1-hava_);
      const ritim=sin(2.67*t0+sin(t0*.71)),komik=sin(4.25*t0)*sin(1.226*t0);
      // Kısa ve birbirine denk gelmeyen oyunlar. Yönlendirilmiş bir tepkiye
      // girildiğinde, özellikle yiyecek yakalarken, bu hareketler geri çekilir.
      const izin=poz==='normal'||poz==='mutlu';
      jest=kar(jest,izin&&!A?(minik?.91:soluk):0,w);
      const atim=(t+1.8*sira)%(S?5.9:5.48);
      const vurgu=jest*sin(PI*kis(atim/1.31))**2;
      const civilti=sin(10.61*atim+.42);
      const isaret=K?vurgu:0,kokla=F?vurgu*civilti:0,kanat=B?vurgu:0;
      const seslen=S?vurgu*(minik?.66+.31*civilti:.82):0;
      const egim=izleY*.641*izi,donus=-(yan*.826+izle*.818*izi);
      boyun.rotation.set(.347*egim-.206*egil+.071*hayret+.035*ritim-.019*ad,
        .248*donus+.041*ritim,-.054*k*cos(a)+sin(t0*1.52)*.032);
      // Koklama, burnun gerçek yerini hedefe taşıyana kadar boynu eğer.
      if(kokP>.01){
        const hy=hedef?hedefYer.y:.45,hx=hedef?hedefYer.x:0;
        kokX=sinir(kokX+dt*1.9*sinir(hy+.05-burunV.y,.5),.95);kokY=sinir(kokY-dt*1.5*sinir(hx-burunV.x,.5),.6);
      }else{kokX*=1-wy;kokY*=1-wy}
      const kok=kokP*(sin(t*21)*max(0,sin(t*3.1))**2);
      boyun.rotation.x+=yukX*.6+kokP*kokX*.95-.05*darbe-(minik||F?.30:S?.20:.36)*uzan-(F?.62:.74)*uyku-.26*cekis-.34*ayakK+.34*hN-.36*hP-(DEV?.36:.46)*uzgun-.10*yala+.30*ucus-.16*comel;
      boyun.rotation.y+=kokP*kokY*.6-.62*uyku-.42*ayakK;
      boyun.rotation.z+=.14*silkG*sin(t*(DEV?11.5:17)-.8)+(DEV?-.03*sin(a-1.1)*k:0);
      kafa.position.y=ilkY+merak*.053+.019*soluk*sin(a*2-.415);
      kafa.position.z=ilkZ-merak*.093-.044*egil;
      const sallan=B?.17*komik:F?.119*ritim:K?.072*sin(a)*k:.044*komik;
      kafa.rotation.set(.649*egim+.033*sin(3.2*t0)+.059*neseli*sin(10*t0)+.13*hayret-.1*sakar-.15*egil+.112*gul+.036*ad,
        .752*donus+.057*sin(1.7*t0)+.14*sakar*sin(t0*5)-.73*G.rotation.y,
        sallan+.076*sin(2.3*t0)+.234*hayret+.1*neseli+.229*merak+.093*selam);
      kafa.rotation.x+=.101*kokla+.117*seslen+.069*isaret*civilti;
      kafa.rotation.y+=isaret*.196-.071*kanat;
      kafa.rotation.z+=kanat*.245-.092*isaret-.207*gozKirp+.126*dilDisari;
      kafa.rotation.x+=alkis*(.104-.094*vurus)+.096*dilDisari;
      kafa.rotation.x*=sakin;kafa.rotation.y*=sakin;kafa.rotation.z*=sakin;
      kafa.rotation.x+=yukX*.5-kokP*(.02+kokX*.25)+.035*kok+.055*sin(2*a-1.9)*(DEV?k:0)+.07*darbe*(DEV?1:0)
        +(DEV?.22:.24)*uzan+(F?.62:.72)*uyku+.05*cekis+.09*cekis*sin(t*13)+.24*cek-.12*ayakK+.42*hN-.2*hP+(DEV?.30:.34)*uzgun+yala*(-.10+.22*sin(t*7.4))+.16*ucus;
      kafa.rotation.y+=kokP*kokY*.4-1.12*uyku+.17*cekis*sin(t*10.3)-.46*ayakK+.05*uzgun*sin(t*.9)+.12*hS*sin(t*19);
      kafa.rotation.z+=.2*cekis*sin(t*10.3+.7)+.34*silkG*sin(t*(DEV?11.5:17)-1.5)+.3*hS*sin(t*19+1)-.10*ayakK+.09*uzgun+.12*uyku;
      const kahkaha=sin(12*t0);
      cene.rotation.x=kar(-.019-.031*k-.018*(1+sin(t0*4))-.094*neseli-.114*hayret-.08*sakar-.071*selam-gul*(.119+.052*kahkaha),-.151,tut);
      cene.rotation.x-=.094*seslen+.034*isaret-.032*kokla;
      cene.rotation.x-=.135*dilDisari+.081*gozKirp+(.071+.032*vurus)*alkis;
      if(!A)cene.rotation.x=kar(cene.rotation.x+(R?.03:.015)*(1-tut),DEV?.055:.115,max(yat*.95,uzgun,kokP*.7,ayakK*.6,cekis*.85));
      cene.rotation.x-=.17*hN+.26*hP+yala*(.17+.05*sin(t*7.4))+.05*cekis+.05*kok*kok;
      if(!A&&(yem_>.002||hava_>.002)){
        const sl=sin(t*(DEV?9:14.5));
        cene.rotation.x=kar(cene.rotation.x,-.075-.15*cig,cigne_);
        cene.rotation.x=kar(cene.rotation.x,-.13,sall);
        cene.rotation.x=kar(cene.rotation.x,DEV?-.42:-.36,hava_);
        cene.rotation.x=kar(cene.rotation.x,.03-.10*lokma,yut);
        kafa.rotation.x+=cigne_*((DEV?-.05:.10)+.10*cig)+.20*(DEV?.7:1)*hava_+yut*(.22-.20*lokma);
        kafa.rotation.y=kar(kafa.rotation.y,cigne_*.10*sin(cigT*.5),cigne_*.7)+sall*.50*sl;
        kafa.rotation.z+=cigne_*.13*sin(cigT*.5+.6)+sall*.22*sin(t*(DEV?9:14.5)-.7);
        boyun.rotation.x+=(DEV?-.04:.13)*cigne_+(DEV?.20:.44)*hava_+yut*(.40+.13*lokma);
        boyun.rotation.y+=sall*.24*sin(t*(DEV?9:14.5)+.5);
        G.rotation.z+=sall*.06*sl;
      }
      // Havayı koklayan Fıstık bir an için dilini çıkarır. Bir şey
      // taşıdığında dil geri alınır ve baş sahnedeki hedefi izler.
      const tat=max(dilDisari,F?vurgu*.49:0,gul*.157,neseli*.104)*(1-tut)*sakin*(1-max(yem_,hava_))+yala*.95;
      dil.position.z=-.527*L+.14-.184*tat+.071*tut;
      dil.rotation.x=-.05*max(yat,uzgun,ayakK*.6)+.018+.041*tat+.022*gul*kahkaha;
      dilUc.rotation.set(.051*neseli-.242*tat+.166*tat*sin(11*t0)+.55*yala*sin(t*7.4-.7),.172*tat*sin(t0*5.4),.089*tat);
      if(A){
        kafa.rotation.x+=.28*bekle+yedi*(.10+.09*sin(11*t+.8));
        kafa.rotation.y*=1-.87*bekle;
        cene.rotation.x+=-.296*al+yedi*(-.02+.13*sin(11*t));kafa.rotation.z+=yedi*.10*sin(5.5*t);
      }
      // Sabit bir lokma, baş hareketine ve iki çene arasındaki mesafeye bağlı.
      // Ses çıkaran dinozorun ağzı da açılır, başı hafif kalkar.
      if(soyIst){soyBas=t+soyIst.g;soySure=soyIst.s;soyIst=null}
      const soyU=t-soyBas;
      if(soyU>=0&&soyU<soySure){const s=sin(PI*soyU/soySure)*(.72+.28*sin(soyU*19));cene.rotation.x=min(cene.rotation.x,kar(cene.rotation.x,DEV?-.36:-.31,s*(1-tut)*(1-cigne_)));kafa.rotation.x-=.10*s}
      agiz.position.y=-.151+(L-.14)*sin(cene.rotation.x)*.48;
      tac.rotation.x=(.106*sin(4.5*t0)*(1-yat)+.05*yat*sin(1.75*t0))-.32*uzgun-.25*ayakK-.2*uyku+.3*hN-.35*hP+.2*silkG*silkS-.06*darbe+.14*ad-.281*hayret-.116*merak-.199*kokla+.127*isaret;
      ucTac.rotation.x=.096*sin(4.5*t0-.68)+.075*k*sin(2*a-.6);
      if(minik&&DV.yaris45){
        const sev=DV.yum(11.48,12.28,DV.yaris45.final)*(1-DV.yum(13.45,14.25,DV.yaris45.final));
        kafa.rotation.x=kar(kafa.rotation.x,-.128+.028*sin(t*7.9),sev*.92);
        kafa.rotation.y*=1-.88*sev;kafa.rotation.z*=1-.46*sev;
        kafa.position.y-=.036*sev;
      }
      ucTac.rotation.z=.143*sin(t0*3.7)-.32*kafa.rotation.z;
      const blink=kis(1.42-abs(((t0+1)%(3.1+.174*sira))-1.45)*14);
      for(const e of gozler){
        const kapat=max(blink*(1-hap),gul,uyku,hN*.55,hP,hS*.3,uzgun*(.24+.05*sin(t*.8)),silkG*.7,cek*.5,uzan*.12,yala*.35,ayakK*.16,cigne_*(.42+.2*cig),sall*.5,yut*(.35+.6*kis((pozT-.3)*5)),e.s>0?max(gozKirp,kanat*kis(1.41-abs(atim-.67)*9)):0);
        e.goz.position.x=e.goz.p.x-.121*gb*kapat*e.norm;
        e.goz.position.z=e.goz.p.z-Z-.121*gb*kapat*e.nz;
        e.kirpik.scale.setScalar(.001+.999*kapat);
        e.goz.scale.y=(1-.93*kapat)*(1+.074*hayret-.076*neseli+.025*komik*e.s);
        e.kapak.position.y=gb*(.011*hayret-.008*merak+.006*ritim);
        e.mercek.scale.setScalar(1+.055*merak+.044*hayret-.043*neseli);
        e.mercek.rotation.set(izleY*.33*izi+.061*ritim,e.s*(A?.331:.2)-izle*.261*izi-.032*komik-.051*yan,0);
        e.kas.position.y=e.kas.p.y-Y+gb*(.024*neseli+.045*hayret+.047*merak*(e.s>0?1:-.16)+.011*ritim+.047*isaret*(e.s>0?1:.17));
        e.kas.rotation.z=e.s*(.11*neseli-.239*merak-.183*gul-.138*hayret-.42*uzgun-.42*ayakK);
        e.kapak.rotation.z=-e.s*.16*max(uzgun,ayakK);e.kas.position.y+=gb*.05*max(uzgun,ayakK);
        if(e.s>0&&dikenK)dikenK.scale.setScalar(dikenVar?1:.0001);
      }
      const savur=A&&r&&r.vurus>0?sin(PI*r.vurus):0,kuyG=A&&!minik&&r&&r.kuyG||0;
      for(let i=1;i<kuyruk.length;i++){
        const k0=kuyruk[i];
        k0.rotation.y=(A?.082:S&&i<4?.021:.106)*sin(t0*(A?2.4:3.8)-.65*i)+.04*k*cos(a-.49*i)-.021*acisal;
        k0.rotation.x=-.027*sin(t0*3.4-.52*i)-.018*neseli+.014*k*cos(2*a-.41*i)+.024*otur;
        if(DEV){k0.rotation.y+=.035*k*sin(a-.7*i-.5);k0.rotation.x+=.05*k*1.4*Math.exp(-max(0,basT-.045*i)*7)*(basT>.045*i?1:0)}
        k0.rotation.y=k0.rotation.y*(1-.8*yat)*(1-.5*uzgun)+uyku*[0,.74,.54,.4,.3,.25][i]+uzan*.13+.16*silkG*sin(t*(DEV?11.5:17)-.55*i);
        k0.rotation.x+=yat*(i===1?.36:i===2?.10:-.1)+uzgun*(i<3?.09:.02)-cekis*.05-.07*hP-ucus*.03+.03*kokP;
        if(kuyG){k0.rotation.y=kar(k0.rotation.y,r.kuyYon*[0,.52,.42,.32,.24,.18][min(i,5)],kuyG);k0.rotation.x-=.05*kuyG}
        if(savur){
          const isabet=savur*savur;
          k0.rotation.y=kar(k0.rotation.y,i===1?.64:i===2?.28:i===3?.12:0,isabet);
          k0.rotation.x=kar(k0.rotation.x,-.028,isabet);
        }
      }
      for(const e of kollar){
        const s=e.s,elSalla=s===1?selam+.529*kanat:0,kos=s*k*cos(a-.59);
        e.omuz.rotation.set(-.35+.462*kos+.084*sin(t0*3)+.267*merak,
          s*(.057+.169*kos),s*(.31+.134*kos+uc*.822+.564*hayret+neseli*(.284+.173*sin(12*t0))+1.63*elSalla),'ZXY');
        e.dirsek.rotation.set(1.52-.287*kos-.325*hayret-.837*elSalla,s*-.09,s*(.066+elSalla*(.771+.405*sin(14*t0))));
        e.el.rotation.set(-.622+.207*kos+.331*elSalla+.125*sin(4*t0),0,s*elSalla*.404*sin(14*t0-.63));
        if(alkis>.001){
          const omuz=e.omuz.rotation,dirsek=e.dirsek.rotation,el=e.el.rotation;
          omuz.set(kar(omuz.x,.763,alkis),kar(omuz.y,0,alkis),kar(omuz.z,s*.048,alkis),'ZXY');
          dirsek.set(kar(dirsek.x,1.33,alkis),kar(dirsek.y,s*(.157+(F?.514:.426)*vurus),alkis),
            kar(dirsek.z,0,alkis),'YXZ');
          el.set(kar(el.x,.13,alkis),kar(el.y,-s*.334,alkis),kar(el.z,s*.238,alkis));
        }
        for(let j=0;j<3;j++){
          const p=e.parmaklar[j],oyun=sin(t*13.4-j*1.07+s);
          p.rotation.x=.135+.188*kos+.157*k+.219*merak+.241*elSalla*oyun-.184*alkis;
          p.rotation.z=(j-1)*(.061+.32*elSalla+.17*hayret+.119*alkis+.047*oyun);
        }
      }
      // Kollar gövdeye toplanır; dalışta geriye yatar.
      for(const e of kollar){
        const t1=max(yat,uzgun*.5,ayakK*.4);
        e.omuz.rotation.x+=-.5*yat+.35*cekis-.9*ucus+.3*ayakK;e.dirsek.rotation.x+=.55*yat+.2*ayakK-.7*ucus;
        e.omuz.rotation.z*=1-.6*t1;e.omuz.rotation.z+=e.s*(.25*ucus+.12*yat+.2*silkG*silkS);
      }
      const arazi=DV.yol&&DV.yol.yukseklik;
      const yMerkez=arazi?arazi(taban.x,taban.z):0;
      for(const b of bacaklar){
        const f=(faz+(((b.s>0)!==!!b.j)?.5:0))%1,u=kis((f-basma)/(1-basma));
        const yay=.5-u+sin(tau*u)/tau+u*(1-u)*(1-2*u)**3*(1-basma)/basma;
        const but=(f<basma?f/basma-.5:yay)*basma/frek;
        const tx=b.ayak.p.x,tz=b.z;
        const donX=but*(-vx-acisal*tz),donZ=but*(vz+acisal*tx);
        let yukari=min(A?.159:.27,v*.033+.067)*k*sin(PI*u)**2;
        let z=donZ*(1-uc)-uc*.103*b.s-otur*.164;
        if((f<basma||u<.036||u>.964)&&k>.018&&uc<.02){
          if(!b.basti||!devam){
            b.kilit.set(tx+donX,0,z+tz).applyMatrix4(m);
            b.yon=yon;
          }
          ayakNoktasi.copy(b.kilit).applyMatrix4(ters);
          b.dx=sinir(ayakNoktasi.x-tx-donX,.271);
          b.dz=sinir(ayakNoktasi.z-tz-z,.323);
          b.don=sinir(Math.atan2(sin(b.yon-yon),cos(b.yon-yon)),.644);
          b.basti=true;
        }else b.basti=false;
        const pay=(b.basti?1:1-u*u*(3-2*u))*(1-uc)*kis(k*7);
        let x=tx+donX+b.dx*pay;z+=b.dz*pay+tz;
        let adimYon=b.don*pay-.078*b.s;
        if(sonDonus&&!pivotAdim){
          x=tx;z=tz;adimYon=-.078*b.s;yukari=0;b.basti=false;
        }else if(pivotAdim){
          const n=pivotAdim>.42?5:8,faz0=min(n,abs(pivot)/pivotAdim);
          const i=min(n-1,Math.floor(faz0)),p=faz0-i;
          const kalk=(b.s>0)!==!!b.j,aktif=kalk===!!(i%2);
          const hedef0=max(0,i-.5),hedef1=min(i+1.5,n);
          const hedefFaz=aktif?kar(hedef0,hedef1,p*p*(3-2*p)):i===0?0:i===n-1?n:i+.5;
          const delta=Math.sign(pivot)*(hedefFaz-faz0)*pivotAdim;
          x=tx*cos(delta)+tz*sin(delta);z=tz*cos(delta)-tx*sin(delta);
          adimYon=delta-.078*b.s;
          yukari=aktif?.16*sin(PI*p):0;
          b.basti=false;
        }
        let egim=0,aci=0;
        if(arazi){
          ayakNoktasi.set(x,0,z).applyMatrix4(m);
          const yukseklik=arazi(ayakNoktasi.x,ayakNoktasi.z);
          egim=sinir((yukseklik-yMerkez-(ayakNoktasi.y-taban.y))/dy0,.253)*(1-uc);
          const arka=ayakNoktasi.y;
          ayakNoktasi.set(x-.24*sin(adimYon),0,z-.24*cos(adimYon)).applyMatrix4(m);
          aci=Math.atan2(arazi(ayakNoktasi.x,ayakNoktasi.z)-yukseklik+arka-ayakNoktasi.y,.24*dy0)*(1-uc);
        }
        // Yatarken ayaklar gövdenin yanına toplanır; kaldırılan ayak tabanını gösterir.
        const kalkan=b.s>0?ayakK:0,ucA=ucus*(1-kis(k*2)*0);
        x+=b.s*(yat*(A?.05:.10)+.045*cekis+.03*comel)*(1-kalkan)-kalkan*.05;
        z+=-yat*(A?0:.13)-.15*cekis*(b.s>0?1:.45)-kalkan*.30+ucA*(.42+.08*b.s);
        if(kalkan)yukari+=0;
        const y=b.y0+yukari+uc*(.14+.06*b.s)+egim+kalkan*(.33+.012*sin(t*15))+ucA*(.34+.05*sin(t*9+b.s));
        b.ayak.position.set(x,y,z);
        b.ayak.rotation.set(aci-yukari*(1.27-1.91*u)-uc*.153+kalkan*(.82+.05*sin(t*15))-ucA*1.1,adimYon-b.s*yat*(A?0:.22),0,'YXZ');
        // Bilek geriye, diz ileriye kırılır. Dört ayaklıda ön dirsek ters döner.
        const tersDiz=A&&!b.j?-1:1;
        const topukAcisi=tersDiz*(A?.166:.428+.261*k*cos(a+PI*(b.s>0?1:0))+.8*yat+.25*cekis-.55*kalkan)+.266*yukari;
        bilek.set(x,y+b.p*cos(topukAcisi),z+b.p*sin(topukAcisi));
        kalca.set(tx,0,tz).applyMatrix4(gM);
        eksen.subVectors(bilek,kalca);
        const len=eksen.length(),h=max(b.h,len*.506);
        eksen.normalize();
        eklem.set(0,0,-tersDiz);
        eklem.addScaledVector(eksen,-eklem.dot(eksen)).normalize();
        diz.lerpVectors(kalca,bilek,.5).addScaledVector(eklem,sqrt(max(0,h*h-len*len*.25)));
        yonelt(b.ust,kalca,diz,b.h);
        yonelt(b.alt,diz,bilek,b.h);
        yonelt(b.topuk,bilek,b.ayak.position,b.p);
      }
      // Burnun gövdeye göre yeri: koklama hedefini bulur, çene de toprağa girmez.
      if(!A){
        yerler.burun.getWorldPosition(burunV).applyMatrix4(ters);
        const alt=burunV.y-(DEV?.20:.17)-.03-egimYer(burunV);
        yukX=dt>0?max(0,min(1.1,yukX+(alt<.0?-alt*dt*(poz==='uyu'?0:16):-dt*yukX*(alt>.12?3:0)))):yukX;
      }
      iz();
      if(DEV)titret(dt);
    }
    let dikenVar=false;
    adim(0);
    return {grup,adim,soyle(s,g=0){soyIst={s,g}},diken(v){dikenVar=!!v},boy:(S?(minik?1.81:2.26):A?1.2:1.93)*olcek,bas:kafa,agiz,kuyrukUc,nokta:noktaYer,
      get sirt(){return (G.position.y+G.scale.y*(sirt-H))*olcek;}};
  }
  DV.canli45={yap,golge};
})(window.DV,THREE);
