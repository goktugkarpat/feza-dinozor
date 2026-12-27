/* Gün batımına eski dostlar gelir. Her türün ağı ve dokuları ortaktır.
   Yön -Z. adim(t,hiz) çağrılmadan önce grup araziye koyulur. */
(function(DV,T){
  'use strict';
  const {sin,cos,PI,min,max,abs}=Math;
  const kaynak={},sayac={};
  async function oku(tur){
    const [gl,klip]=await Promise.all([DV.model(tur),tur==='uzunboyun'?null:DV.model(tur+'_klip')]);
    if(!gl)throw new Error('Dinozor modeli yüklenemedi: '+tur);
    gl.scene.traverse(o=>{
      if(!o.isMesh)return;
      o.castShadow=!!DV.pc; o.receiveShadow=true;
      if(DV.goruntu && DV.goruntu.hazirla)DV.goruntu.hazirla(o.material,{deri:1});
      if(o.material.map)o.material.map.anisotropy=4;
    });
    const an={};
    if(klip)for(const a of klip.animations)an[a.name.replace(/^.*\|/,'')]=a;
    return {model:gl.scene,an};
  }
  async function yap(tur) {
    if(tur==='uzun')tur='uzunboyun';
    const {model,an}=await (kaynak[tur]||(kaynak[tur]=oku(tur)));
    const grup=new T.Group(), gov=T.SkeletonUtils.clone(model), K={};
    const sira=sayac[tur]||0; sayac[tur]=sira+1;
    const uzun=tur==='uzunboyun',kus=tur==='ptero',rex=tur==='trex';
    const boy=uzun?15.76:kus?3.2:rex?5.4:3.94;
    grup.name=tur; grup.add(gov); gov.rotation.y=PI;
    gov.traverse(o=>{
      if(o.isBone)K[o.name]=o;
      if(o.isMesh)o.boundingSphere=new T.Sphere(new T.Vector3(0,boy*.46,0),boy*1.85);
    });
    const agiz=new T.Object3D();
    if(uzun){K.bas.add(agiz);agiz.position.set(0,.063,1.928);}
    const ayak=kus||uzun?null:DV.ayakOlcu(grup,/ayak_|parmak_/,52);
    grup.updateMatrixWorld(true);
    const izler=Object.keys(K).filter(n=>/ayak_[LR]$/.test(n)).map(n=>({
      k:K[n],dy:K[n].getWorldPosition(new T.Vector3()).y,r:uzun?1.26:rex?.78:.52
    }));
    const iz=DV.canli45.golge(grup,1,uzun?4.13:kus?3.7:rex?2.37:2.09,
      uzun?7:kus?2.13:rex?5.27:3.81,kus?[]:izler,kus);
    const mix=new T.AnimationMixer(gov);
    function oyna(ad){
      const a=mix.clipAction(an[ad]);
      a.play(); a.time=(sira*.313%1)*an[ad].duration;
      return a;
    }
    const dur=uzun?null:oyna(kus?'havada_dur':rex?'bekle':'dur');
    const yuru=uzun?null:oyna(kus?'ucus_cirp':'yuru');
    const kos=uzun||kus?null:oyna('kos');
    let son=null,faz=sira*2.35;
    const ayaklar=['on_L','ar_R','on_R','ar_L'].map((n,i)=>({
      ust:K[n.replace('_','_ust_')],alt:K[n.replace('_','_alt_')],uc:K[n.replace('_','_ayak_')],f:(i>>1)*PI+(i%2)*.41
    }));
    if(uzun)for(const b of ayaklar){
      b.boy=b.uc.getWorldPosition(new T.Vector3()).y;
      b.ilk=b.uc.position.y;
    }
    const goz=new T.Vector3(.8,.06,.6).normalize();
    const dis=new T.Vector3(goz.z,0,-goz.x).normalize().multiplyScalar(sin(.489));
    dis.y+=cos(.489);
    const sol=new T.Vector3().crossVectors(goz,dis).normalize(),sag=new T.Vector3(sol.x,-sol.y,-sol.z);
    function suru(t,v,dt){
      const h=min(1,v/1.4),r=DV.yaris45;
      const ziyaret=abs(grup.position.z+1084)<.1&&r?DV.yum(1066,1074,r.m)*(1-DV.yum(1077,1083,r.m)):0;
      // Yolun iki tarafındaki sürü Feza yaklaşırken, baş kadrajdayken eğilip selamlar, geçmeden doğrulur, damalı yol boyunca bir dalga.
      const selam=r&&-grup.position.z<1070 ? DV.yum(-26,-15,r.m+grup.position.z)*(1-DV.yum(-9,-1,r.m+grup.position.z)):0;
      const ac=ziyaret&&r.ikram?DV.yum(.24,.98,r.t-r.ikram.t):0;
      const cig=ziyaret&&r.yedi?1-DV.yum(1.9,2.5,r.t-r.yedi):0;
      faz+=dt*v*2*PI/6.45;
      for(const b of ayaklar){
        const a=b.f+faz,u=sin(a)*.32*h,l=max(0,cos(a))*.47*h;
        b.ust.rotation.x=-u;
        b.alt.rotation.x=l;
        b.uc.rotation.x=u-l;
      }
      K.govde.rotation.z=sin(faz)*.023*h;
      for(let i=1;i<=12;i++)K['boyun'+i].rotation.set(
        .013+.009*sin(t*1.17-i*.29)+ziyaret*(.082+.012*ac)+selam*(.142+.006*sin(t*3-i*.21)),
        .021*sin(t*.84-i*.24)*(1-.83*ziyaret)-.066*ziyaret,.047*ziyaret);
      for(let i=1;i<=8;i++)K['kuyruk'+i].rotation.set(.012+.092*ziyaret,.082*sin(t*1.32-i*.39),0);
      K.bas.rotation.set(-.071+.058*sin(t*2.3)-.29*ziyaret-.68*selam+.134*cig*sin(t*12),
        .12*sin(t*1.28)-.49*ziyaret+(grup.position.z>-1040?1:-1)*.56*selam,.063*sin(t*1.78)-.03*ziyaret);
      K.cene.rotation.x=-.18+.037*sin(t*3.1)+.45*ac+cig*(.12+.14*sin(t*14));
      const kirp=-2.53*max(0,1-abs((t%4.22)-2.13)*8);
      K.kapak_L.quaternion.setFromAxisAngle(sol,kirp);
      K.kapak_R.quaternion.setFromAxisAngle(sag,kirp);
    }
    const p=new T.Vector3();
    let zem=0;
    function yer(x,z){return zem+(DV.yol?DV.yol.yukseklik(x,z):0);}
    function adim(t,hiz=0){
      const dt=son===null?0:min(.12,max(0,t-son)); son=t;
      const ol=max(.0001,grup.scale.x),v=abs(hiz)/ol;
      if(uzun)suru(t+sira*2.48,v,dt);
      else {
        const w=min(1,v/(kus?3:1.1)),r=kus?0:min(1,max(0,(v-3)/2));
        dur.setEffectiveWeight(1-w);
        yuru.setEffectiveWeight(w-r);
        if(kos){
          kos.setEffectiveWeight(r);
          yuru.timeScale=v*an.yuru.duration/(rex?3.4:2.7);
          kos.timeScale=v*an.kos.duration/(rex?6.4:4.1);
        }
        mix.update(dt);
      }
      if(kus)gov.position.y=1.16+.15*sin(2.21*t);
      else if(uzun&&grup.scale.x>.001&&DV.yol){
        // Uzunboyunlar yolun eğimli kıyısında. Tabanları ayrı ayrı oturt.
        gov.position.y=0;
        for(const b of ayaklar)b.uc.position.y=b.ilk;
        grup.updateMatrixWorld(true);
        let pay=0;
        for(const b of ayaklar){
          p.setFromMatrixPosition(b.uc.matrixWorld);
          b.d=max(-1.42,min(1.42,(DV.yol.yukseklik(p.x,p.z)-p.y)/ol+b.boy-.02));
          pay+=b.d/4;
        }
        gov.position.y=pay;
        for(const b of ayaklar)b.uc.position.y+=b.d-pay;
      }
      else if(ayak && grup.scale.x>.001){
        gov.position.y=0;
        grup.updateMatrixWorld(true);
        p.setFromMatrixPosition(grup.matrixWorld);
        zem=p.y-(DV.yol?DV.yol.yukseklik(p.x,p.z):0);
        gov.position.y=max(-.5,min(.55,ayak.batik(yer)/ol));
      }
      iz();
    }
    adim(0);
    return {grup,adim,boy,bas:K.bas,agiz:uzun?agiz:null};
  }
  DV.dost45={yap};
})(window.DV,THREE);
