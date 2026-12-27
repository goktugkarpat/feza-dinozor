/* Kardeşler, nehirlerin kralı ve topuz kuyruk. Model uzayında -Z ileri.
   Gövde ve yüz kesitlerden örülür, renkler ve kemik ağırlıkları köşelerde.
   Her hayvan, göz pırıltıları dahil, tek bir SkinnedMesh. */
(function (DV, T) {
  'use strict';
  const {sin, cos, PI, abs, min, max, sqrt} = Math, tau = PI * 2;
  const kar = (a,b,t) => a+(b-a)*t, kis = t => max(0,min(1,t));
  const renkler = {
    kizil:  [0xf34d37,0x9e2943,0xff9149,0xffc831,0x27b8bd,1,0],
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
    kas:[891,311,125,150], kol:[588,479,425,94],
    yelken:[6,586,711,430], bacak:[729,586,280,224], goz:[731,819,170,183]
  };
  const resimler={};
  function boya(tur){
    if(resimler[tur])return resimler[tur];
    const [ana,koyu,acik,altin,iris,,i]=renkler[tur];
    const S=i===3,A=i===4,F=i===1,B=i===2;
    const tuval=document.createElement('canvas');tuval.width=tuval.height=1024;
    const p=tuval.getContext('2d'), renk=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;
    const hat=['#66233f','#174b47','#332868','#243468','#64243e'][i];
    const sicak=['#ff7e46','#ffcd3e','#69dffa','#47decc','#ffcb51'][i];
    p.fillStyle='white';p.fillRect(0,0,1024,1024);p.lineCap=p.lineJoin='round';
    let seed=1928;
    function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
    function bolge(ad){
      const r=pafta[ad];p.restore();p.save();p.translate(r[0],r[1]);p.beginPath();p.rect(-3,-3,r[2]+6,r[3]+6);p.clip();
    }
    function ciz(c,w){p.lineWidth=w;p.strokeStyle=renk(c);p.stroke()}
    function boyaIc(c){p.fillStyle=renk(c);p.fill()}
    function nok(x,y,w,h,c,kenar,r=0,k=2){
      p.beginPath();p.ellipse(x,y,w,h,r,0,tau);boyaIc(c);if(kenar)ciz(kenar,k);
    }
    function zemin(w,h,...cs){
      const g=p.createLinearGradient(0,0,0,h);cs.forEach((c,j)=>g.addColorStop(j/(cs.length-1),renk(c)));
      p.fillStyle=g;p.fillRect(-4,-4,w+8,h+8);
    }
    function pul(w,h,n){
      for(let j=0;j<n;j++){
        let x=w*rnd(),y=h*rnd(),r=2+6*rnd();
        nok(x,y,r,r*.62,rnd()>.27?'#fffdd622':'#22054b0e',null,rnd()-.5);
      }
    }
    // Suluboya duygusu için aynı rengin açık/koyu ince fırça izleri.
    // Yalnız kritik yerlerdeki pulların kısa alt kenarını çiz.
    function boyaYama(w,h,n){
      for(let j=0;j<n;j++){
        const x=rnd()*w,y=rnd()*h,r=8+32*rnd();
        p.beginPath();
        for(let i=0;i<9;i++){
          const a=i*tau/9,k=r*(.7+rnd()*.3);
          p.lineTo(x+k*cos(a),y+.47*k*sin(a)+.21*k*cos(a));
        }
        boyaIc(rnd()>.38?'#fffbd61a':'#30154b0e');
      }
    }
    function pullar(x,y,n,m,r){
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const u=x+(i+.5*(j%2))*r*1.83,v=y+j*r*1.12+.6*cos(i),
          alfa=sin((i+.5)/n*PI)*sin((j+.5)/m*PI)*(.55+.45*rnd());
        p.globalAlpha=alfa;
        p.beginPath();p.moveTo(u-r*.94,v);p.quadraticCurveTo(u,v+1.64*r,u+r*.94,v);
        ciz('#35103784',1.75);boyaIc('#ffefbd26');
        nok(u-r*.28,v+r*.18,r*.32,r*.158,'#ffffda5e',null,.31);
      }
      p.globalAlpha=1;
    }
    function leke(x,y,r,c=altin){
      nok(x,y,r*.88,r,c,hat,.18,2.7);
      nok(x-r*.25,y-r*.44,r*.29,r*.17,'#fffbe999',null,-.6);
    }
    // El çizgili sırt sınırı, karın kıvrımları ve üç kardeşin ayırt edici benekleri.
    bolge('sirt');zemin(1010,295,koyu,ana,ana,acik,krem);
    p.beginPath();p.moveTo(-6,-8);
    for(let x=-6;x<1022;x+=3){
      const d=x/1010, k=PI*(d*14+.21*sin(d*11));
      p.lineTo(x,83+8*sin(k*2)+16*sin(k)+23*max(0,sin(k*2.9))**3);
    }
    p.lineTo(1020,-5);boyaIc(koyu);ciz(hat,3.7);
    for(let j=0;j<12;j++){
      let x=42+j*78,y=137+10*cos(j*4);
      if(B) {leke(x,y,16);leke(x+25,y+8,7,acik)}
      else if(F) {
        for(let k=-1;k<2;k++)nok(x+k*12,y-9+11*abs(k),7,13-3*abs(k),altin,hat,k*.61);
      }else {
        leke(x,y,13+3*sin(j),altin);leke(x+21,y+13,7,acik);
        if(!A)leke(x-20,y-2,5,krem);
      }
      nok(x+18,56,13,5,'#ffdeb829',null,-.76);
    }
    p.beginPath();p.moveTo(-8,301);
    for(let x=-8;x<1020;x+=4)p.lineTo(x,189+5*cos(x*.05)+3*sin(x*.122));
    p.lineTo(1020,301);boyaIc(krem);ciz(hat,3.6);
    for(let x=26;x<937;x+=41){
      p.beginPath();p.moveTo(x,295);p.quadraticCurveTo(x+12,239,x+6,207+8*sin(x));ciz('#aa484366',2.8);
    }
    boyaYama(1010,290,218);pul(1010,295,913);
    pullar(71,99,22,8,9);pullar(490,101,14,6,8);pullar(734,105,13,7,9);
    for(let i=0;i<7;i++){
      const y=227+7*(i%2);
      p.beginPath();p.moveTo(133+i*41,y);p.quadraticCurveTo(134+i*41,249,141+i*41,265);ciz('#fffed7aa',2);
    }
    bolge('yuz');zemin(567,262,koyu,ana,ana,acik);
    p.beginPath();p.moveTo(26,-6);
    p.bezierCurveTo(240,5,223,94,373,67);p.bezierCurveTo(482,52,497,119,579,121);
    p.lineTo(580,-5);boyaIc(koyu);ciz(hat,3.6);
    p.beginPath();p.moveTo(-6,-6);
    for(let y=-6;y<270;y+=3)p.lineTo((S?113:A?158:141)+29*sin(.024*y+.3)+10*sin(.064*y),y);
    p.lineTo(-8,270);boyaIc(sicak);ciz(hat,4.1);
    for(let j=0;j<3;j++)leke((S?207:220)+j*31,124-12*j+8*(j%2),11-j*2,j===0?krem:altin);
    for(let j=0;j<3;j++)leke(450+36*j,150-j*8,15-j*3);
    p.beginPath();p.moveTo(28,47);p.quadraticCurveTo(53,27,94,35);ciz('#fff9cf99',8);
    boyaYama(567,236,98);pul(567,238,291);
    pullar(155,51,9,4,10);
    // Gülüşün kenarında sıcak mürekkep
    p.beginPath();p.moveTo(7,250);p.quadraticCurveTo(246,250,336,214);
    ciz('#6e1b4866',5);
    // V biçimli uçlardan oluşan tüy ve zırh deseni.
    bolge('tuy');zemin(292,156,hat,koyu,ana,koyu,hat);
    p.beginPath();p.moveTo(152,-5);
    for(let y=-5;y<=165;y+=5)p.lineTo(154+53*sin(y*PI/156)**4+6*sin(.19*y),y);
    p.lineTo(299,165);p.lineTo(299,-6);boyaIc(altin);ciz(hat,4);
    p.beginPath();p.moveTo(6,78);p.quadraticCurveTo(133,59,263,78);ciz('#fff8bf88',6);
    for(let j=0;j<3;j++)leke(77+25*j,48-5*j,9-1.7*j,j===2?krem:acik);
    bolge('kol');zemin(425,94,koyu,ana,acik,acik);
    for(let j=0;j<4;j++)leke(57+j*62,48,11-1.5*j);
    pul(425,94,119);pullar(97,21,8,4,7);
    for(let j=0;j<2;j++){
      p.beginPath();p.moveTo(236+12*j,17);p.quadraticCurveTo(228+12*j,45,242+12*j,88);ciz('#4d224875',2.8);
    }
    bolge('bacak');zemin(280,224,koyu,ana,ana,acik);
    for(let j=0;j<3;j++){
      p.beginPath();p.moveTo(28+j*51,13);p.bezierCurveTo(57+j*51,55,55+j*51,104,48+j*51,126-j*13);
      p.quadraticCurveTo(38+j*51,118,8+j*51,15);boyaIc(koyu);
      leke(57+j*41,151-j*12,13-j*2);
    }
    boyaYama(280,224,60);pul(280,224,213);
    pullar(61,52,6,7,7);pullar(182,73,6,7,7);
    for(let j=0;j<3;j++){
      p.beginPath();p.moveTo(213+j*14,138-j*8);p.quadraticCurveTo(220+j*14,176,213+j*14,236);ciz('#45163c88',3);
    }
    if(A){
      bolge('yelken');
      zemin(711,430,0xffc75d,0xf07a31,0xcc4032,0x812844,0x6a2d45);
      for(let i=0;i<2;i++){
        p.beginPath();p.moveTo(-4,440);
        for(let x=-4;x<719;x+=3)p.lineTo(x,(i?212:108)+13*cos(x*tau/711*4)+6*cos(x*tau/711*8));
        p.lineTo(715,440);boyaIc(i?0x8f3240:0xde5a27);ciz(hat,6);
      }
      for(let j=0;j<4;j++){
        const x=(j+.5)*711/4;
        nok(x,97,46,8,'#fff2a67c');
        nok(x,148,21,13,0xffba46,hat,0,4);
      }
      pul(711,430,295);
    }
    // Yelkenin iki yüzünde günbatımı, kavisli kaburgalar ve ayrı ayrı gözler.
    if(S){
      bolge('yelken');zemin(711,430,0xffed79,0xff8d2d,0xfe3651,0xbd2781,0x593091,0x165da2);
      for(let j=0;j<=12;j++){
        const x=j*59.25;
        p.beginPath();p.moveTo(x,-5);p.quadraticCurveTo(x+4,240,x,435);
        ciz('#ffe3962c',21);ciz('#fff49d77',6);
        p.beginPath();p.moveTo(x+5,-5);p.lineTo(x+7,425);ciz('#72205f80',3.4);
      }
      for(let k=0;k<2;k++){
        p.beginPath();p.moveTo(-7,k?440:-5);
        for(let x=-7;x<721;x+=2)p.lineTo(x,(k?322:42)+15*sin(x*.012+1)+10*cos(x*.106)+6*sin(x*.21));
        p.lineTo(720,k?440:-5);boyaIc(k?koyu:0xffd647);ciz(hat,4.2);
      }
      for(let j=0;j<12;j++){
        const x=j*59.25+29.6,y=174+50*cos(j*.55);
        nok(x,y,17,25,0xffb432,hat,.03,3.6);nok(x,y,10,15,krem);
        leke(x,y+42,6,krem);
      }
      boyaYama(711,430,183);pul(711,430,553);
    }
    // Ayrı kemiğe bağlı göz merceği. Parıltı göz bebeğiyle beraber döner.
    bolge('goz');zemin(170,183,hat,iris,iris,altin);
    for(let j=0;j<38;j++){
      const a=j*tau/38;p.beginPath();p.moveTo(85+57*cos(a),92+59*sin(a));p.lineTo(85+76*cos(a),92+77*sin(a));ciz('#fff3bf55',3);
    }
    p.beginPath();p.ellipse(85,91.5,84,91,0,0,tau);ciz(murekkep,11);
    nok(85,85,58,58,0x1d1330,0x321632,0,3);
    nok(56,49,22,23,0xfffdf7);nok(111,120,10,10,0xfff2ef);nok(130,109,4,4,0xfffbfb);
    p.restore();
    const map=resimler[tur]=new T.CanvasTexture(tuval);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.flipY=false;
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
          }else uv.push(.960,.96);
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
      [Z-.13,Y,0,0],[Z,Y,.216,.22],[Z+.17,Y-.093,S?.218:.196,.231],
      [-.504,H+.211,S?.255:.229,.278],[-.29,H+.071,F?.329:.293,.318],
      [-.048,H+.033,F?.36:.321,F?.365:.336],[.214,H+.025,.284,.26],
      [.479,H+.039,.197,.181],[.8,H+.069,.127,.122],[1.22,.907,.076,S?.14:.079],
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
          tuy(tac,.14*f,Y+.17,Z-.156,f*.265,Y+.515-.216*f*f,Z+.546-.19*f*f,.078,.12,.118,ucTac);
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
        [1.03,1.34,1.817,2.038,2.19,2.255,2.209,2.065,1.814,1.47,1.23,1.021,.928];
      const yukseklikler=cr.map(h=>[h]);
      halka(DV.pc?36:20,DV.pc?96:48,(o,t)=>{
        const f=t*12,h=deger(yukseklikler,t,0)-.032*sin(PI*f)**2;
        const v=(sin(o)+1)/2,z=-.627+t*1.857+(t-.32)*.526*v;
        const w=(.142+.024*cos(tau*f))*min(1,f,12-f);
        kuyrugaBagla(cos(o)*w,.87+(h-.87)*v,z,W,0xb7a2db,.16*(1-cos(tau*f)));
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
    const L=minik?.794:S?1.014:A?.53:F?.537:B?.617:.69;
    const en=minik?1.18:A?1.15:F?1.12:B?1.055:1;
    const agiz=yer('agiz',kafa,0,Y-.161,Z-L-.025);
    yer('burun',kafa,0,Y+.031,Z-L*.842);
    yer('bas',kafa,0,Y+.259,Z-L*.346);
    // [uzaklık, en, yükseklik, ağız çizgisi]
    const kesit=S?[[0,0,.02,-.134],[.038,.143,.166,-.133],[.126,.178,.224,-.142],[.244,.166,.199,-.155],
        [.396,.154,.148,-.15],[.503,.166,.161,-.132],[.605,.193,.222,-.105],[.696,.255,.327,-.079],
        [.795,.305,.385,-.05],[.911,.309,.401,-.05],[1.035,.284,.428,-.102],[1.197,.18,.317,-.18],[1.29,0,0,-.131]]:
      [[0,0,.018,-.11],[.045,.136,.151,-.119],[.15,.205,.225,-.132],[.293,.226,.229,-.143],
        [.43,.233,.232,-.13],[.56,.257,.273,-.097],[.693,.297,.366,-.055],[.851,.328,.395,-.05],
        [1,.307,.419,-.113],[1.22,.233,.339,-.175],[1.386,0,0,-.13]];
    function dudak(t){return Y+deger(kesit,t,3)}
    const altBoy=S?.749:.745;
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
          nokta(cene,x,y-.071+.057*s*kis(w*6)-.015*(1-kis(w*6)),z,krem,acik,.21*(1-s));
        }
      },a===0?pafta.yuz:null);
    }
    // Dilin kökü çenede kalır. Ucu kıvrılırken üst yüzdeki ince orta
    // oluk ve pembe tonlar dilin dokusuyla birlikte hareket eder.
    const dil=ek(0,Y-.185,Z-.527*L,cene),dilUc=ek(0,Y-.185,Z-L*.793,dil);
    halka(16,13,(o,t)=>{
      const f=sin(PI*t)**.575,c=cos(o),s=sin(o),u=1-t;
      const x=f*c*(S?.137:.169),z=Z-L*(.375+.565*u);
      const y=Y-.182+f*(.048*s-.012*max(0,s)**16)+.009*u;
      const ton=kar(.18,.78,kis((t-.38)*2.11))+.36*max(0,s)**32;
      const eklem=kis((u-.41)*2.48);
      nokta(dil,x,y,z,0xff9aa7,0xc5305f,ton,dilUc,eklem);
    });
    for(const s of [-1,1]){
      const X=s*.224*en,y=Y+.111,z=Z-L*(S?.233:.294),ang=s*(K?2.47:2.54);
      const norm=sin(ang),nz=cos(ang),r=minik?1.19:B?1.058:A?.957:1;
      const goz=ek(X,y,z,kafa),mercek=ek(X,y,z,goz);
      const kas=ek(X+s*.027,y+.15*r,z,kafa);
      const kirpik=ek(X,y,z,kafa);
      const kapak=ek(X,y,z,goz);
      gozler.push({goz,mercek,kas,kirpik,kapak,s,norm,nz});
      halka(8,13,(o,t)=>{
        const l=2*t-1,d=.016*(1-l*l)**.47;
        const b=.145*l*r,p=.083*r-.032*l*l+cos(o)*d;
        nokta(kirpik,X+nz*b+norm*p,y+.028-.047*l*l+sin(o)*d,z+norm*(-b)+nz*p,murekkep);
      });
      function katman(k,a,x,h,p,w,b,d,n=16,img=null){
        top(k,a,X+norm*p+nz*x,y+h,z+nz*p-norm*x,w*r,b*r,d*r,ang,0,n,12,a,img);
      }
      katman(kafa,ana,0,.025,-.05,.175,.187,.106);
      katman(goz,murekkep,0,0,.011,.156,.173,.105,20);
      katman(goz,beyaz,0,0,.02,.145,.158,.107,20);
      katman(mercek,W,s*.024,0,.071,.12,.138,.092,24,pafta.goz);
      // Göz çukurunun üst ve alt kenarı. Kirpik ayrı kalır ki göz
      // kapalıyken, doğrudan önden bile tebessümün yayı okunabilsin.
      for(const d of [-1,1]){
        halka(8,14,(o,t)=>{
          const l=t*2-1,m=(1-l*l)**.52,b=.157*l*r;
          const c=cos(o),h=sin(o),kalinlik=(d>0?.021:.017)*m*r;
          const yuk=d*((d>0?.138:.128)*m+.009)*r;
          const p=.048+.043*m+h*kalinlik;
          nokta(kapak,X+nz*b+norm*p,y+yuk+c*kalinlik,z-norm*b+nz*p,
            d>0?koyu:ana,murekkep,kis(.37-d*c));
        });
      }
      // Aralıklı kaşlar, alt yanak ve benler.
      halka(8,12,(o,t)=>{
        const l=2*t-1,m=(1-l*l)**.75,b=.128*l;
        const p=.012+.031*m*sin(o),h=.026*m*cos(o);
        nokta(kas,X+nz*b+norm*p,y+.156*r+(F?.053:.041)*m+h,z-norm*b+nz*p,
          koyu,murekkep,.28-.28*cos(o));
      });
      top(kafa,ana,X,Y-.029,Z-.085,.127,.126,.183,s*.227);
      top(kafa,S?0xffae59:0xff8075,X+s*.115,Y-.045,Z-.113,.025,.047,.086,s*.38);
      for(let j=0;j<3;j++)top(kafa,krem,X+s*(.133+j*.007),Y-.048+(j%2)*.02,Z-.139+j*.028,.01,.01,.01,0,0,7,5);
      const nx=s*(S?.109:.126*en);
      top(kafa,koyu,nx,Y+.012,Z-L*.877,.047,.03,.057,s*.47,.23);
      top(kafa,murekkep,nx+s*.007,Y+.024,Z-L*.893,.035,.027,.041,s*.47,.23);
      // Ucu küt, küçük süt dişleri.
      if(!A){
        const d=S?.304:.292;
        dal(kafa,beyaz,s*(S?.15:F?.13:.211*en),Y-.087,Z-L*(1-d),s*(S?.154:F?.139:.21*en),Y-.166,Z-L*(1-d)+.016,.032,.033,krem,.77);
      }
      if(A){
        dal(kafa,0xffb24a,s*.25,Y+.176,Z,s*.519,Y+.382,Z+.211,.14,.137,krem,.257);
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
          x,y,z,omuz,dirsek,el,.271,.237,S?.123:.1,pafta.kol,12,20);
        top(el,acik,x,y-.548,z,.083,.092,.071);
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
        const y0=A?.101:.078,h=H*(A?.493:.471),p=A?.078:H*.223,r=A?.189:F?.176:.167;
        const ust=ek(x,H,z),alt=ek(x,H-h,z),topuk=ek(x,H-2*h,z),ayak=ek(x,y0,z);
        ayak.name=(s>0?'sag':'sol')+(j?'Arka':'On');
        if(A&&!j)yer(s<0?'sol':'sag',ayak,x,.125,z-.166);
        bacaklar.push({ust,alt,topuk,ayak,z,y0,h,p,s,j,kilit:new T.Vector3(),basti:false,dx:0,dz:0,yon:0,don:0});
        const L=2*h;
        uzuv([[-h*.536,0,0,0],[-h*.355,.73,.82,.044],[-h*.084,.99,1.19,.107],
          [h*.245,1.02,1.237,.122],[h*.596,.868,1.052,.022],[h*.82,.726,.824,-.036],
          [h,.664,.69,-.054],[h*1.22,.648,.729,.028],[h*1.463,.583,.717,.103],
          [h*1.735,.433,.542,.065],[L,.392,.426,.032],[L+p*.49,.375,.421,.01],
          [L+p*.922,.472,.524,0],[L+p*1.19,0,0,0]],
          x,H,z,ust,alt,topuk,h,h,r,pafta.bacak,18,27);
        top(ayak,acik,x,y0,z,r*.765,y0,.121,0,0,14,9);
        top(ayak,acik,x,y0+.04,z,r*.58,y0*.87,.093);
        for(let i=-1;i<=1;i++){
          const X=x+i*r*.501,Z=z-(A?.092:.143)+abs(i)*.031;
          top(ayak,acik,X,y0*.77,Z,.061,y0*.75,A?.104:.133,i*-.213,0,11,8);
          if(R&&i===-s)dal(ayak,krem,X,.046,Z-.055,X-.017*s,.134,Z-.161,.043,.049,0xbf8056,.326);
          else top(ayak,krem,X+i*.018,.044,Z-(A?.086:.107),.043,.041,.057,-.15*i,0,9,7);
        }
      }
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
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,map:boya(tur)});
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
      const yedi=A&&r&&r.yedi?kis(1-(t-r.yedi)/.71):0;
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
      const vurus=.5+.5*cos(t*16.08);
      const dinlen=A?.792:S&&!minik?.93:F?1.43:B?1.28:1.19;
      const frek=min(4.62,dinlen+.212*v+.22*abs(acisal));
      const basma=min(A?.65:.576,(A?.467:F?.688:.793)*frek/max(.01,v));
      faz=(faz+dt*frek*k)%1;
      const t0=t*(R?1:minik?1.17:A?.737:.695)+sira*1.47;
      const a=faz*tau,ad=-cos(2*a-basma*tau)*k,nefes=sin(3.24*t0);
      soluk=kar(soluk,k,w);
      G.position.y=H+.009*nefes+ad*(A?.014:F?.051:S?.034:.039)-otur*(A?.16:.292)-sakar*.089-egil*(A?.027:.113);
      G.position.x=(A?.012:.023)*sin(a-.62)*k+selam*.03;
      G.rotation.set((A?.12:1)*(-.09*k+.019*sin(t0*2.3)+uc*.06+otur*.138-.194*egil),
        (A?.012:.051)*cos(a)*k,(A?.018:.048)*k*cos(a)+.152*sakar*sin(8*t0)-selam*.085);
      G.scale.set(1+.012*nefes,1+.012*nefes+.008*ad,1-.003*nefes);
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
      const bakisW=1-Math.exp(-dt*(R?8.8:6.31));
      izle=kar(izle,bakX,bakisW);izleY=kar(izleY,bakY,bakisW);
      const izi=(1-abs(yan))*(1-bekle)*(1-.64*egil);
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
      const kahkaha=sin(12*t0);
      cene.rotation.x=kar(-.019-.031*k-.018*(1+sin(t0*4))-.094*neseli-.114*hayret-.08*sakar-.071*selam-gul*(.119+.052*kahkaha),-.151,tut);
      cene.rotation.x-=.094*seslen+.034*isaret-.032*kokla;
      cene.rotation.x-=.135*dilDisari+.081*gozKirp+(.071+.032*vurus)*alkis;
      // Havayı koklayan Fıstık bir an için dilini çıkarır. Bir şey
      // taşıdığında dil geri alınır ve baş sahnedeki hedefi izler.
      const tat=max(dilDisari,F?vurgu*.49:0,gul*.157,neseli*.104)*(1-tut);
      dil.position.z=-.527*L+.14-.184*tat+.071*tut;
      dil.rotation.x=.018+.041*tat+.022*gul*kahkaha;
      dilUc.rotation.set(.051*neseli-.242*tat+.166*tat*sin(11*t0),.172*tat*sin(t0*5.4),.089*tat);
      if(A){
        kafa.rotation.x+=.28*bekle+.149*yedi*sin(17*t);
        kafa.rotation.y*=1-.87*bekle;
        cene.rotation.x+=-.296*al+yedi*(.081+.087*sin(18*t));
      }
      // Sabit bir lokma, baş hareketine ve iki çene arasındaki mesafeye bağlı.
      agiz.position.y=-.151+(L-.14)*sin(cene.rotation.x)*.48;
      tac.rotation.x=.106*sin(4.5*t0)+.14*ad-.281*hayret-.116*merak-.199*kokla+.127*isaret;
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
        const kapat=max(blink,gul,e.s>0?max(gozKirp,kanat*kis(1.41-abs(atim-.67)*9)):0);
        e.goz.position.x=e.goz.p.x-.121*kapat*e.norm;
        e.goz.position.z=e.goz.p.z-Z-.121*kapat*e.nz;
        e.kirpik.scale.setScalar(.001+.999*kapat);
        e.goz.scale.y=(1-.93*kapat)*(1+.074*hayret-.076*neseli+.025*komik*e.s);
        e.kapak.position.y=.011*hayret-.008*merak+.006*ritim;
        e.mercek.scale.setScalar(1+.055*merak+.044*hayret-.043*neseli);
        e.mercek.rotation.set(izleY*.33*izi+.061*ritim,e.s*.331-izle*.261*izi-.032*komik-.051*yan,0);
        e.kas.position.y=e.kas.p.y-Y+.024*neseli+.045*hayret+.047*merak*(e.s>0?1:-.16)+.011*ritim+.047*isaret*(e.s>0?1:.17);
        e.kas.rotation.z=e.s*(.11*neseli-.239*merak-.183*gul-.138*hayret);
      }
      const savur=A&&r&&r.vurus>0?sin(PI*r.vurus):0;
      for(let i=1;i<kuyruk.length;i++){
        const k0=kuyruk[i];
        k0.rotation.y=(A?.082:S&&i<4?.021:.106)*sin(t0*(A?2.4:3.8)-.65*i)+.04*k*cos(a-.49*i)-.021*acisal;
        k0.rotation.x=-.027*sin(t0*3.4-.52*i)-.018*neseli+.014*k*cos(2*a-.41*i)+.024*otur;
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
        const y=b.y0+yukari+uc*(.14+.06*b.s)+egim;
        b.ayak.position.set(x,y,z);
        b.ayak.rotation.set(aci-yukari*(1.27-1.91*u)-uc*.153,adimYon,0,'YXZ');
        // Bilek geriye, diz ileriye kırılır. Dört ayaklıda ön dirsek ters döner.
        const tersDiz=A&&!b.j?-1:1;
        const topukAcisi=tersDiz*(A?.166:.428+.261*k*cos(a+PI*(b.s>0?1:0)))+.266*yukari;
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
      iz();
    }
    adim(0);
    return {grup,adim,boy:(S?(minik?1.81:2.26):A?1.2:1.93)*olcek,bas:kafa,agiz,kuyrukUc,nokta:noktaYer,
      get sirt(){return (G.position.y+G.scale.y*(sirt-H))*olcek;}};
  }
  DV.canli45={yap,golge};
})(window.DV,THREE);
