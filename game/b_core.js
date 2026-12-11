'use strict';
/* ================= UTILIDADES ================= */
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const dist=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
function angDiff(a,b){let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d}
function lerpAng(a,b,t){return a+angDiff(b,a)*t}
const rnd=(a,b)=>a+Math.random()*(b-a);
const r2=v=>Math.round(v*100)/100;
const $=id=>document.getElementById(id);

/* ================= AUDIO ================= */
let AC=null;
function audioInit(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC&&AC.state==='suspended')AC.resume()}catch(e){}}
function tone(f,d,type,vol,slide){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function burst(d,vol){if(!AC)return;try{const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(AC.destination);s.start()}catch(e){}}
const SFX={shot:()=>burst(.13,.16),eshot:()=>burst(.09,.07),pick:()=>tone(660,.12,'sine',.1,500),ok:()=>{tone(520,.1,'sine',.1,0);setTimeout(()=>tone(780,.16,'sine',.1,0),90)},hit:()=>tone(140,.18,'sawtooth',.12,-70),alarm:()=>tone(800,.3,'sawtooth',.06,-350),shout:()=>tone(300,.22,'sawtooth',.09,120),drill:()=>tone(90,.12,'sawtooth',.05,15),bad:()=>tone(200,.25,'square',.07,-100),glass:()=>burst(.18,.1)};
function sfx(n){const f=SFX[n];if(f)f()}

/* ================= GUARDADO / MEJORAS ================= */
const SAVE_KEY='golpeMaestroV1';
let SV={money:0,rep:0,upg:{bag:0,spd:0,hp:0,stl:0,drl:0,gun:0},done:{}};
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s){SV.money=s.money|0;SV.rep=s.rep|0;SV.done=s.done||{};Object.assign(SV.upg,s.upg||{})}}catch(e){}}
function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV))}catch(e){}}
const UPG=[
 {k:'bag',n:'Mochila grande',d:'+8 kg de capacidad',e:'🎒'},
 {k:'spd',n:'Zapatillas',d:'+4% de velocidad',e:'👟'},
 {k:'hp',n:'Chaleco',d:'+20 de vida',e:'🦺'},
 {k:'stl',n:'Sigilo',d:'Te ven desde menos distancia',e:'🥷'},
 {k:'drl',n:'Taladro pro',d:'+20% más rápido',e:'🔩'},
 {k:'gun',n:'Armamento',d:'+10% de daño',e:'🔫'}];
const UPG_MAX=5;
const upCost=l=>Math.round(1500*Math.pow(l+1,1.35)/50)*50;
function myStats(){const u=SV.upg;return{cap:18+8*u.bag,spd:u.spd,hp:100+20*u.hp,stl:u.stl,drl:u.drl,gun:u.gun}}
const fmt=n=>'$'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');

/* ================= BOTÍN ================= */
const LT={
 register:{n:'Caja registradora',v:900,w:2,c:'#8fa3bd',noisy:0},
 carton:{n:'Cartones de tabaco',v:350,w:3,c:'#d4a63a'},
 watch:{n:'Reloj',v:1200,w:1,c:'#f2dc8a',noisy:1},
 jewel:{n:'Joya',v:2500,w:.6,c:'#7de0ff',noisy:1},
 gold:{n:'Lingote de oro',v:3500,w:8,c:'#ffcc33'},
 cash:{n:'Bolsa de dinero',v:2500,w:6,c:'#3f9d54'},
 drawer:{n:'Caja de ventanilla',v:900,w:1.5,c:'#7cb07c'}};

/* ================= MAPAS ================= */
function line(x0,z0,x1,z1,gaps,o){
 const out=[],T=.2,h=(z0===z1);gaps=gaps||[];
 let segs=[[h?Math.min(x0,x1):Math.min(z0,z1),h?Math.max(x0,x1):Math.max(z0,z1)]];
 for(const g of gaps){const n=[];for(const s of segs){if(g[1]<=s[0]||g[0]>=s[1]){n.push(s);continue}if(g[0]>s[0])n.push([s[0],g[0]]);if(g[1]<s[1])n.push([g[1],s[1]])}segs=n}
 for(const s of segs)out.push(Object.assign({b:h?[s[0]-T,z0-T,s[1]+T,z0+T]:[x0-T,s[0]-T,x0+T,s[1]+T],t:'w'},o||{}));
 return out}
const doorH=(id,a,b,z)=>({b:[a,z-.15,b,z+.15],t:'door',id});
const MAPS={};
MAPS.tienda={id:'tienda',name:'Tienda 24h',emoji:'🏪',rep:0,repReward:20,par:260,
 desc:'Un golpe sencillo para empezar. Registradoras y una caja fuerte en la trastienda. 1 guardia.',
 hint:'Cortad la luz, asustad a los clientes con ¡AL SUELO! y quitadle las llaves al dependiente.',
 bounds:[-24,-14,24,24],
 gr:[[-80,-80,80,80,'#6c9b57',-.03],[-80,8.4,80,19,'#3d4148',-.01],[-80,7,80,8.4,'#b5b2aa',0],[-10,-7,10,7,'#d8cdb8',.01],[-9,12.9,9,13.1,'#e8e8e8',0]],
 walls:[...line(-10,-7,10,-7),...line(-10,7,10,7,[[-1.8,1.8]]),...line(-10,-7,-10,7),...line(10,-7,10,7),
  ...line(4,-1,10,-1,[[4.9,7.1]]),...line(4,-7,4,-1),doorH('back',4.9,7.1,-1),
  {b:[7.9,-6.4,9.3,-5.2],t:'safe'},
  {b:[-8,-4,-2.5,-3.2],t:'low',k:'shelf'},{b:[-8,-1.2,-2.5,-.4],t:'low',k:'shelf'},{b:[-8,1.6,-2.5,2.4],t:'low',k:'shelf'},{b:[1,-4.5,3,-3.7],t:'low',k:'shelf'},
  {b:[3,3.2,9,4.2],t:'low',k:'counter'},{b:[-9.8,-6.8,-4.6,-6],t:'low',k:'fridge'},
  {b:[4.5,-6.8,5.8,-5.7],t:'low',k:'crate'},{b:[8.9,-2.2,9.7,-1.4],t:'low',k:'crate'},
  {b:[-14.4,12,-9,14.2],t:'car',col:'#c0392b'},{b:[10,13.8,15,16],t:'car',col:'#7a5be0'},{b:[-2.4,9.4,2.4,11.6],t:'van'}],
 spawn:[[-6.5,8],[6.5,8]],van:[0,10.5],
 loot:[{x:4.6,z:3.7,type:'register'},{x:7.6,z:3.7,type:'register'},{x:-5.2,z:-3.6,type:'carton'},{x:-5.2,z:-.8,type:'carton'},{x:-5.2,z:2,type:'carton'},{x:2,z:-4.1,type:'carton'}],
 vaultLoot:[{x:7.2,z:-3.6,type:'cash',v:2000},{x:8.6,z:-3.2,type:'cash',v:2000},{x:9.3,z:-3.7,type:'cash',v:2000},{x:8.6,z:-2.2,type:'cash',v:2000}],
 vault:{x:8.6,z:-4.4,door:null},breaker:[-9.6,4.5],
 guards:[{route:[[-1,5.5],[-1,-5.5],[2.2,-6],[2.2,.5]]}],
 civs:[{x:6,z:2.2,role:'key'},{x:-6,z:5},{x:2,z:5.5},{x:-1,z:-2.4}],
 cams:[{x:-9.5,z:6.3,tx:2,tz:0,sw:.5},{x:3.4,z:-6.4,tx:-3,tz:2,sw:.5}],
 locked:['back'],keyWho:'al dependiente',exits:[[-8,9.6],[8,9.6]],civArea:[-9,-6,3.5,6.2],
 copETA:45,copSpawns:[[-23,12],[23,12],[-20,17]],drill:42,jams:[],vaultAlarm:false};
MAPS.joyeria={soon:true,id:'joyeria',name:'Joyería Brillante',emoji:'💎',rep:20,repReward:30,par:420,
 desc:'Vitrinas con joyas y relojes, y una cámara acorazada en el despacho. 2 guardias y 3 cámaras.',
 hint:'El gerente tiene la llave del despacho. Romper vitrinas hace ruido.',
 bounds:[-28,-14,28,26],
 gr:[[-80,-80,80,80,'#6c9b57',-.03],[-80,9.4,80,20,'#3d4148',-.01],[-80,8,80,9.4,'#b5b2aa',0],[-14,-9,14,8,'#e6dfd2',.01],[-9,14.4,9,14.6,'#e8e8e8',0]],
 walls:[...line(-14,-9,14,-9),...line(-14,8,14,8,[[-2.4,2.4]]),...line(-14,-9,-14,8),...line(14,-9,14,8),
  ...line(6,-2,14,-2,[[8.3,10.7]]),...line(6,-9,6,-2),doorH('office',8.3,10.7,-2),
  ...line(9.5,-5.5,14,-5.5,[[10.8,13.2]]),...line(9.5,-9,9.5,-5.5),doorH('vault',10.8,13.2,-5.5),
  {b:[-12.5,-5,-7,-4.2],t:'glass'},{b:[-12.5,-1.5,-7,-.7],t:'glass'},{b:[-3.5,-4,1.5,-3.2],t:'glass'},{b:[-3.5,.2,1.5,1],t:'glass'},
  {b:[3,4.5,10,5.4],t:'low',col:'#5a4630'},
  {b:[-16,13,-11,15],t:'car',col:'#e0b020'},{b:[12,15.5,17,17.5],t:'car',col:'#555'},{b:[-2.2,11.1,2.2,12.9],t:'van'}],
 spawn:[[-7,9],[7,9]],van:[0,12],
 loot:[{x:-11,z:-4.6,type:'jewel'},{x:-8.5,z:-4.6,type:'watch'},{x:-11,z:-1.1,type:'watch'},{x:-8.5,z:-1.1,type:'jewel'},{x:-2.4,z:-3.6,type:'watch'},{x:.4,z:-3.6,type:'watch'},{x:-2.4,z:.6,type:'jewel'},{x:.4,z:.6,type:'watch'},{x:6.5,z:4.95,type:'register',v:1200}],
 vaultLoot:[{x:10.8,z:-8,type:'gold'},{x:12,z:-8,type:'gold'},{x:13.2,z:-8,type:'gold'},{x:11.2,z:-6.6,type:'cash'},{x:12.8,z:-6.6,type:'cash'}],
 vault:{x:12,z:-4.6,door:'vault'},breaker:[-13.6,3],
 guards:[{route:[[-8,6],[-8,-7],[-1,-7],[-1,6]]},{route:[[5,6.5],[5,-1],[3,-7.5],[-5,-6.5]]}],
 civs:[{x:9,z:1.5,role:'key'},{x:-8,z:5},{x:-5,z:3},{x:4,z:-6},{x:12,z:6.6}],
 cams:[{x:-13.4,z:7.3,tx:0,tz:0,sw:.55},{x:13.4,z:7.3,tx:0,tz:0,sw:.55},{x:-1,z:-8.4,tx:-1,tz:6,sw:.7}],
 locked:['office'],keyWho:'al gerente',exits:[[-9,10.6],[9,10.6]],civArea:[-13,-8,5,7],
 copETA:38,copSpawns:[[-27,12],[27,12],[-22,18]],drill:70,jams:[.45],vaultAlarm:false};
MAPS.banco={soon:true,id:'banco',name:'Banco Central',emoji:'🏦',rep:60,repReward:50,par:620,
 desc:'El gran golpe. Cámara acorazada con oro, puertas de seguridad, 3 guardias, 5 cámaras. La alarma salta al abrir la cámara.',
 hint:'El gerente lleva las llaves de seguridad. La policía llegará rápido: planead la huida.',
 bounds:[-30,-16,30,28],
 gr:[[-80,-80,80,80,'#6c9b57',-.03],[-80,11.4,80,23,'#3d4148',-.01],[-80,10,80,11.4,'#b5b2aa',0],[-18,-12,18,10,'#dcd5c8',.01],[-9,16.9,9,17.1,'#e8e8e8',0]],
 walls:[...line(-18,-12,18,-12),...line(-18,10,18,10,[[-2.6,2.6]]),...line(-18,-12,-18,10),...line(18,-12,18,10),
  ...line(-18,-6,18,-6,[[-12.6,-10.2],[-1.3,1.3],[10.2,12.6]]),doorH('office',-12.6,-10.2,-6),doorH('sec',-1.3,1.3,-6),
  ...line(-6,-12,-6,-6),...line(6,-12,6,-6),
  ...line(-6,-9,6,-9,[[-1.6,1.6]]),doorH('vault',-1.6,1.6,-9),
  {b:[-16,-1.8,-3,-.8],t:'low',col:'#6b5a42'},{b:[3,-1.8,16,-.8],t:'low',col:'#6b5a42'},
  {b:[-12,4,-7,5],t:'low',col:'#4a5568'},{b:[7,4,12,5],t:'low',col:'#4a5568'},
  {b:[-17,14,-12,16],t:'car',col:'#2e9e6b'},{b:[13,17,18,19],t:'car',col:'#c0392b'},{b:[-2.2,12.5,2.2,14.3],t:'van'}],
 spawn:[[-7.5,11],[7.5,11]],van:[0,13.4],
 loot:[{x:-12,z:-1.3,type:'drawer'},{x:-7,z:-1.3,type:'drawer'},{x:8,z:-1.3,type:'drawer'},{x:13,z:-1.3,type:'drawer'},{x:14,z:-10.5,type:'cash',v:3000},{x:15.5,z:-10.5,type:'cash',v:3000},{x:-14,z:-10.5,type:'cash',v:3000}],
 vaultLoot:[{x:-4.5,z:-11.2,type:'gold',v:6000},{x:-1.5,z:-11.2,type:'gold',v:6000},{x:1.5,z:-11.2,type:'gold',v:6000},{x:4.5,z:-11.2,type:'gold',v:6000},
  {x:-4.8,z:-9.9,type:'cash',v:3000},{x:-3.2,z:-9.9,type:'cash',v:3000},{x:-1.8,z:-9.9,type:'cash',v:3000},{x:1.8,z:-9.9,type:'cash',v:3000},{x:3.2,z:-9.9,type:'cash',v:3000},{x:4.8,z:-9.9,type:'cash',v:3000}],
 vault:{x:0,z:-8.2,door:'vault'},breaker:[16.6,-9],
 guards:[{route:[[-10,7.5],[10,7.5],[10,2.5],[-10,2.5]]},{route:[[-14,-4],[0,-4],[14,-4],[0,-2.8]]},{route:[[-4,5],[4,5],[0,8.5]]}],
 civs:[{x:0,z:-3.6,role:'key'},{x:-9,z:-3.6,role:'stay'},{x:9,z:-3.6,role:'stay'},{x:-9,z:6},{x:-5,z:3},{x:6,z:7},{x:10,z:3},{x:-13,z:7},{x:2,z:6}],
 cams:[{x:-17.4,z:9.3,tx:0,tz:2,sw:.5},{x:17.4,z:9.3,tx:0,tz:2,sw:.5},{x:-17.4,z:-4.6,tx:0,tz:4,sw:.5},{x:17.4,z:-4.6,tx:0,tz:4,sw:.5},{x:0,z:-5.6,tx:0,tz:8,sw:.8}],
 locked:['office','sec'],keyWho:'al gerente',exits:[[-8,12.2],[8,12.2]],civArea:[-16,2,16,8.8],
 copETA:30,copSpawns:[[-29,13],[29,13],[-24,20]],drill:100,jams:[.3,.65],vaultAlarm:true};
const MAP_ORDER=['tienda','joyeria','banco'];
