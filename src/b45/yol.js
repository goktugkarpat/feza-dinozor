/* Feza'nın iki yeni yürüyüş hattı. Düşey ve yatay eğimler yumuşak. */
/* Yol kenarının küçük dinozorları (src/cevre.js; ilk üç bölümdekilerin aynısı): [tür, m, d, boy, Feza'yla koşar mı, seyirci mi, koşunun başı] */
if(DV.bolum===4)DV.YER45=[
 [3,526,-4.5,1,1,0,526],[3,528,4.7,.85,1,0,526],[4,531,-5.3,.75,1,0,526],[0,560,5.7,1],[0,562,6.5,.55],[2,612,-5.7,1.1],[2,614.4,-6.4,.7],[0,660,5.6,1],[0,662,6.4,.55],
 [3,692,4.5,1,1,0,692],[3,694,-4.6,.9,1,0,692],[4,696.5,5.3,.75,1,0,692],[4,749,4.6,1,0,1],[4,751,5.4,.65,0,1],[1,772,-4.7,1.05,0,1],[1,774.4,-5.5,.6,0,1],
 [0,821,4.6,1,0,1],[0,823,5.4,.6,0,1],[3,840,-4.7,1,0,1],[3,842,-5.5,.8,0,1],[1,886,-4.7,1,0,1],[1,888.4,-5.5,.6,0,1],[4,904,4.6,1,0,1],[4,906,5.4,.65,0,1],[0,952,-4.7,1,0,1],[0,954,-5.5,.6,0,1]];
(function(){
'use strict';
var B=DV.bolum===4, S=DV.yum, K=DV.kis, sin=Math.sin;
function egri(m){return 11*sin(m*.022)+5*sin(m*.039)-4*sin(m*.008)}
function taban(m){m=DV.kar(m,1302,S(1260,1290,m));return 39+2.6*sin(.028*m)+1.4*sin(m*.048)+(B?6*S(260,387,m)-5*S(507,632,m)+8*S(1010,1172,m):9*S(96,207,m)-20*S(223,377,m)+9*S(415,527,m)+6*S(969,1100,m)-8*S(1120,1235,m))}
function gen(m){return 6.9+1.5*S(1120,1220,m)+1.6*(1-S(25,93,m))}
// Koşu hattı, asılı evredeki omuz yüksekliği için iki kıyı arasında düz kalır.
function cukur(m,d){if(!B||m<347||m>511||Math.abs(d)>=10.6)return 0;var u=Math.abs(((m-329)%50)-25);return u>=6.8?0:4.4*(1-S(2.25,6.8,u))*(1-S(4.9,10.6,Math.abs(d)))}
function yer(x,z){var m=-z,d=x-egri(m),a=Math.abs(d);return taban(m)+(1-S(1281,1295,m)*(1-S(10,17,a)))*(.07*sin(x*.81+z*.24)+.053*sin(x*.3-z*.42)+S(4,19,a)*((B?2.9:4)+sin(z*.22+x*.136)*1.2+sin(z*.098-x*.31)*1.4)+S(18,49,a)*(5+3*sin(z*.068+x*.13)))}
function pos(m,d,v){var x=egri(m)+(d||0);return (v||new THREE.Vector3()).set(x,yer(x,-m),-m)}
const bol=B?[['toz',0],['bambu',145],['sarmasik',335],['saklambac',535],['zirhli',730],['yaris',975],['tapinak',1140],['gecit',1260]]:[['yelken',0],['sorf',210],['hortum',385],['fosil',530],['kristal',715],['kumurta',885],['suru',1000],['gunbatimi',1120],['yuva5',1250]];
const anlar=[{id:'baslik',m0:-10,m1:0}].concat(bol.map(([id,m0],i)=>({id,m0,m1:bol[i+1]?.[1]||1320})));
DV.yol={BAS:-60,SON:1320,egri,taban,yariEn:gen,cukur,yukseklik:(x,z)=>yer(x,z)-cukur(-z,x-egri(-z)),dunya:pos,konum:pos,yerel:(x,z)=>({m:-z,d:x-egri(-z)}),egim:m=>egri(m+.5)-egri(m-.5),yon:m=>Math.atan2(egri(m+.5)-egri(m-.5),-1),
gun:m=>B?.12+.293*S(30,1260,m):.413+.167*S(110,970,m)+.42*S(985,1296,m),
ANLAR:anlar,an:id=>anlar.find(a=>a.id===id),anM:m=>anlar.find(a=>a.m1>m)||anlar[anlar.length-1],
NEHIR:{yok:true,m0:-9999,m1:-9998,y:-89,su:()=>0,selale:{m:-999,d:0,en:0}},DERE:null,ENGEL:[],engel:()=>[],MEYVE:[],
RENKTAS:(B?[104,259,435,675,852,1042,1182]:[127,295,464,642,836,967,1187]).map((m,i)=>({m,d:[0,-1.9,1.4,-1.6,1.9,0,-1.5][i],no:i}))};
// Kovalayan hayvanların yolda kaldığı kesimler, kamera yönünden bağımsız.
DV.kacis45={pencereler:B?
 [[6,327],[331,533],[605,698],[976,1146]]:
 [[6,200],[212,383],[390,521],[536,690],[701,773],[849,907],[965,1054],[1102,1242]]};
DV.modul('yol',{});
})();
