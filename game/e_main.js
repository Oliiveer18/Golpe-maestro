/* ================= ENTRADA ================= */
let V=null,W=null,MODE='menu',curMap=null,PAUSED=false;
const IN={jx:0,jy:0,ax:0,az:0,am:0,fr:false,msh:false,mouse:null,sh:false,an:0,sn:0,cr:false,cy:PI,keys:{},ksh:false,pad:{x:0,y:0,rx:0,ry:0,sh:false,prev:[]},sneak:false};
const NET={role:'solo',peer:null,conn:null,code:'',myIdx:0,partner:null,connected:false,evq:[]};
function setupInput(){
 const zL=$('zL'),joy=$('joy'),knob=$('knob');let jp=null;
 const jrest=()=>{joy.style.left='28px';joy.style.top='auto';joy.style.bottom='32px';knob.style.left='34px';knob.style.top='34px';joy.classList.remove('sn')};
 zL.addEventListener('pointerdown',e=>{if(jp)return;audioInit();jp={id:e.pointerId,x:e.clientX,y:e.clientY};try{zL.setPointerCapture(e.pointerId)}catch(_){}
  joy.style.left=(e.clientX-60)+'px';joy.style.top=(e.clientY-60)+'px';joy.style.bottom='auto';knob.style.left='34px';knob.style.top='34px'});
 zL.addEventListener('pointermove',e=>{if(!jp||e.pointerId!==jp.id)return;let dx=e.clientX-jp.x,dy=e.clientY-jp.y;const d=Math.hypot(dx,dy),R=55;if(d>R){dx=dx/d*R;dy=dy/d*R}
  IN.jx=dx/R;IN.jy=dy/R;knob.style.left=(34+dx)+'px';knob.style.top=(34+dy)+'px';const t=Math.hypot(IN.jx,IN.jy);joy.classList.toggle('sn',t>.12&&t<.55)});
 const jend=e=>{if(jp&&e.pointerId===jp.id){jp=null;IN.jx=IN.jy=0;jrest()}};
 zL.addEventListener('pointerup',jend);zL.addEventListener('pointercancel',jend);
 const bind=(id,down,up)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();try{el.setPointerCapture(e.pointerId)}catch(_){}down()});
  if(up){el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}};
 const zR=$('zR'),joyR=$('joyR'),knobR=$('knobR');let jr=null;
 const rrest=()=>{joyR.style.right='28px';joyR.style.left='auto';joyR.style.top='auto';joyR.style.bottom='32px';knobR.style.left='34px';knobR.style.top='34px';joyR.classList.remove('fr')};
 zR.addEventListener('pointerdown',e=>{if(jr)return;audioInit();jr={id:e.pointerId,x:e.clientX,y:e.clientY};try{zR.setPointerCapture(e.pointerId)}catch(_){}
  joyR.style.left=(e.clientX-60)+'px';joyR.style.top=(e.clientY-60)+'px';joyR.style.right='auto';joyR.style.bottom='auto';knobR.style.left='34px';knobR.style.top='34px'});
 zR.addEventListener('pointermove',e=>{if(!jr||e.pointerId!==jr.id)return;let dx=e.clientX-jr.x,dy=e.clientY-jr.y;const d=Math.hypot(dx,dy),R=55;if(d>R){dx=dx/d*R;dy=dy/d*R}
  const t=Math.min(1,d/R);IN.am=t;if(t>.2){const h=Math.max(1,Math.hypot(dx,dy));IN.ax=dx/h;IN.az=dy/h}
  IN.fr=t>.82;knobR.style.left=(34+dx)+'px';knobR.style.top=(34+dy)+'px';joyR.classList.toggle('fr',IN.fr)});
 const rend=e=>{if(jr&&e.pointerId===jr.id){jr=null;IN.am=0;IN.fr=false;rrest()}};
 zR.addEventListener('pointerup',rend);zR.addEventListener('pointercancel',rend);
 addEventListener('mousemove',e=>{IN.mouse={x:e.clientX,y:e.clientY}});
 zR.addEventListener('mousedown',e=>{if(e.button===0)IN.msh=true});addEventListener('mouseup',()=>{IN.msh=false});
 bind('bHuir',()=>{IN.an++});
 bind('bShoot',()=>{IN.sh=true},()=>{IN.sh=false});
 bind('bShout',()=>{IN.sn++});
 $('bPause').addEventListener('pointerdown',e=>{e.preventDefault();UI.pause()});
 addEventListener('keydown',e=>{if(MODE!=='play')return;const k=e.key.toLowerCase();IN.keys[k]=1;
  if((k==='e'||k==='enter')&&!e.repeat)IN.an++;if(k===' '){IN.ksh=true;e.preventDefault()}if(k==='q'&&!e.repeat)IN.sn++});
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();IN.keys[k]=0;if(k===' ')IN.ksh=false});
}
function pollPad(dt){
 const gps=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const g of gps)if(g){gp=g;break}
 if(!gp){IN.pad.x=IN.pad.y=0;IN.pad.rx=IN.pad.ry=0;IN.pad.sh=false;return}
 const dz=v=>Math.abs(v)<.18?0:v;IN.pad.x=dz(gp.axes[0]||0);IN.pad.y=dz(gp.axes[1]||0);IN.pad.rx=dz(gp.axes[2]||0);IN.pad.ry=dz(gp.axes[3]||0);
 const b=i=>gp.buttons[i]&&gp.buttons[i].pressed,pv=IN.pad.prev;
 IN.pad.sh=!!(b(7)||b(5));
 if(MODE==='play'){if(b(0)&&!pv[0])IN.an++;if((b(2)&&!pv[2])||(b(1)&&!pv[1]))IN.sn++}
 for(let i=0;i<8;i++)pv[i]=b(i)}
function getInput(){
 const k=IN.keys;let jx=IN.jx+IN.pad.x+((k.d||k.arrowright)?1:0)-((k.a||k.arrowleft)?1:0),jy=IN.jy+IN.pad.y+((k.s||k.arrowdown)?1:0)-((k.w||k.arrowup)?1:0);
 let l=Math.hypot(jx,jy),cr=!!k.shift;
 if(l<.12){jx=jy=0}else{if(l<.55)cr=true;jx/=l;jy/=l}
 IN.cr=cr;
 let ax=0,az=0,am=0;const fire=IN.sh||IN.ksh||IN.pad.sh||IN.msh||IN.fr;
 if(IN.am>.2){ax=IN.ax;az=IN.az;am=1}
 const pr=Math.hypot(IN.pad.rx,IN.pad.ry);if(pr>.25){ax=IN.pad.rx/pr;az=IN.pad.ry/pr;am=1}
 if(!am&&IN.mouse&&V&&MODE==='play'){const me=V.players[NET.myIdx];if(me){const s=R.toNDC(me.x,0,me.z),px=(s.x+1)/2*innerWidth,py=(1-s.y)/2*innerHeight,dx=IN.mouse.x-px,dy=IN.mouse.y-py,d=Math.hypot(dx,dy);if(d>40){ax=dx/d;az=dy/d;am=1}}}
 IN.aimOn=!!am;
 return{mx:jx,mz:jy,ax,az,am,sh:fire,an:IN.an,sn:IN.sn,cr}}

/* ================= RED (PeerJS) ================= */
function netSend(o){try{if(NET.conn&&NET.conn.open)NET.conn.send(o)}catch(e){}}
function genCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=a[(Math.random()*a.length)|0];return s}
function netReset(){try{if(NET.conn)NET.conn.close()}catch(e){}try{if(NET.peer)NET.peer.destroy()}catch(e){}NET.role='solo';NET.peer=null;NET.conn=null;NET.partner=null;NET.connected=false;NET.myIdx=0;NET.evq=[]}
function hostCreate(){
 if(typeof Peer==='undefined')return showErr('No se pudo cargar la conexión online. Comprueba tu internet (y que el juego esté en https).');
 netReset();NET.role='host';
 const open=()=>{NET.code=genCode();const p=NET.peer=new Peer('gmaestro-'+NET.code);
  p.on('open',()=>{screenHostWait()});
  p.on('connection',c=>{if(NET.conn&&NET.conn.open){c.close();return}NET.conn=c;
   c.on('data',onNetData);c.on('close',onNetClose);c.on('error',onNetClose)});
  p.on('error',e=>{if(e.type==='unavailable-id'){try{p.destroy()}catch(_){}open()}else showErr('Error de conexión: '+e.type)})};
 open()}
function joinRoom(code){
 if(typeof Peer==='undefined')return showErr('No se pudo cargar la conexión online. Comprueba tu internet (y que el juego esté en https).');
 netReset();W=null;V=null;NET.role='guest';showScr('<div class=card><h1>CONECTANDO…</h1><div class=sub>Buscando la sala '+code+'</div></div>');
 const p=NET.peer=new Peer();
 p.on('open',()=>{const c=NET.conn=p.connect('gmaestro-'+code,{reliable:true});
  c.on('open',()=>{netSend({t:'hello',stats:myStats()})});c.on('data',onNetData);c.on('close',onNetClose);c.on('error',onNetClose)});
 p.on('error',e=>{showErr(e.type==='peer-unavailable'?'No existe esa sala. Revisa el código.':'Error de conexión: '+e.type)})}
function onNetClose(){
 const was=NET.connected;NET.connected=false;NET.conn=null;
 if(NET.role==='host'){NET.partner=null;if(MODE==='play')toast('Tu amigo se ha desconectado','bad');else if(MODE==='hub')screenHub()}
 else if(NET.role==='guest'&&was){showErr('Se ha perdido la conexión con el anfitrión.')}}
function onNetData(d){
 if(!d||!d.t)return;
 if(NET.role==='host'){
  if(d.t==='hello'){const first=!NET.connected;NET.partner={stats:d.stats};NET.connected=true;if(first)netSend({t:'welcome'});if(first&&(MODE==='wait'||MODE==='hub')){MODE='hub';screenHub()}}
  else if(d.t==='in'&&W&&W.players[1]){const i=W.players[1].in;i.mx=+d.mx||0;i.mz=+d.mz||0;i.ax=+d.ax||0;i.az=+d.az||0;i.am=+d.am||0;i.sh=!!d.sh;i.an=d.an|0;i.sn=d.sn|0;i.cr=!!d.cr}}
 else{
  if(d.t==='welcome'){NET.connected=true;NET.myIdx=1;MODE='hub';screenHub()}
  else if(d.t==='start'){curMap=d.map;NET.myIdx=1;V=newView(MAPS[d.map]);beginPlay(MAPS[d.map])}
  else if(d.t==='snap'&&V&&MODE!=='menu'&&MODE!=='hub')applySnap(d)}}
function makeSnap(){
 const s={t:r2(W.t),ph:W.phase,al:W.alarm?1:0,ct:r2(W.copT),ch:W.copsHere?1:0,hk:W.hasKey?1:0,br:W.breaker?1:0,sv:W.secured.v,vs:W.vault.st,vp:r2(W.vault.p),dr:Object.keys(W.doors).filter(k=>W.doors[k]),wn:W.waveN,
  P:W.players.map(p=>[r2(p.x),r2(p.z),r2(p.ry),Math.round(p.hp),p.max,p.down?1:0,p.crouch?1:0,p.weaponT>0?1:0,r2(p.cw),p.cv,r2(p.rev),p.out?1:0,p.cap,r2(p.dwf||0)]),
  G:W.guards.map(g=>[r2(g.x),r2(g.z),r2(g.ry),g.st,r2(g.meter)]),
  C:W.civs.map(c=>[r2(c.x),r2(c.z),r2(c.ry),c.st,c.key?1:0]),
  K:W.cops.map(k=>[k.id,r2(k.x),r2(k.z),r2(k.ry)]),
  L:W.loot.map(l=>l.av?'1':'0').join(''),ev:NET.evq};
 NET.evq=[];return s}
function newView(M){
 const loot=[];let n=0;for(const o of M.loot)loot.push({id:'l'+n++,x:o.x,z:o.z,type:o.type,v:o.v||LT[o.type].v,av:true,w:o.w||LT[o.type].w});for(const o of M.vaultLoot)loot.push({id:'l'+n++,x:o.x,z:o.z,type:o.type,v:o.v||LT[o.type].v,w:o.w||LT[o.type].w,av:false});
 return{map:M,t:0,phase:'play',alarm:false,copT:-1,copsHere:false,waveN:0,hasKey:false,breaker:false,doors:{},vault:{st:'locked',p:0},secured:{v:0},players:[],cops:[],loot,
  guards:M.guards.map((g,i)=>({id:'g'+i,x:g.route[0][0],z:g.route[0][1],ry:0,st:'p',meter:0,tx:g.route[0][0],tz:g.route[0][1],tr:0})),
  civs:M.civs.map((c,i)=>({id:'c'+i,x:c.x,z:c.z,ry:0,st:'i',key:c.role==='key',tx:c.x,tz:c.z,tr:0}))}}
function applySnap(s){
 V.t=s.t;V.phase=s.ph;V.alarm=!!s.al;V.copT=s.ct;V.copsHere=!!s.ch;V.hasKey=!!s.hk;V.breaker=!!s.br;V.secured.v=s.sv;V.vault.st=s.vs;V.vault.p=s.vp;V.waveN=s.wn;V.doors={};s.dr.forEach(k=>V.doors[k]=true);
 s.P.forEach((a,i)=>{let p=V.players[i];if(!p)p=V.players[i]={id:'p'+i,idx:i,x:a[0],z:a[1],ry:a[2],name:'Jugador '+(i+1)};
  p.tx=a[0];p.tz=a[1];p.tr=a[2];p.hp=a[3];p.max=a[4];p.down=!!a[5];p.crouch=!!a[6];p.armed=!!a[7];p.cw=a[8];p.cv=a[9];p.rev=a[10];p.out=!!a[11];p.cap=a[12];p.dwf=a[13]||0});
 s.G.forEach((a,i)=>{const g=V.guards[i];if(g){g.tx=a[0];g.tz=a[1];g.tr=a[2];g.st=a[3];g.meter=a[4]}});
 s.C.forEach((a,i)=>{const c=V.civs[i];if(c){c.tx=a[0];c.tz=a[1];c.tr=a[2];c.st=a[3];c.key=!!a[4]}});
 const ids={};for(const a of s.K){ids[a[0]]=1;let k=V.cops.find(x=>x.id===a[0]);if(!k){k={id:a[0],x:a[1],z:a[2],ry:a[3]};V.cops.push(k)}k.tx=a[1];k.tz=a[2];k.tr=a[3]}
 V.cops=V.cops.filter(k=>ids[k.id]);
 for(let i=0;i<V.loot.length;i++)V.loot[i].av=s.L[i]==='1';
 for(const e of s.ev)handleEv(e)}
function smoothView(dt){
 const k=Math.min(1,dt*16),all=[].concat(V.players,V.guards,V.civs,V.cops);
 for(const e of all){if(e.tx===undefined)continue;if(Math.hypot(e.tx-e.x,e.tz-e.z)>4){e.x=e.tx;e.z=e.tz}else{e.x=lerp(e.x,e.tx,k);e.z=lerp(e.z,e.tz,k)}e.ry=lerpAng(e.ry,e.tr,k)}}

/* ================= EVENTOS / HUD ================= */
function toast(t,c){const box=$('toasts');const d=document.createElement('div');d.className='toast '+(c||'');d.textContent=t;box.appendChild(d);while(box.children.length>2)box.removeChild(box.firstChild);setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d)},2600)}
function handleEv(e){
 const me='p'+NET.myIdx;
 switch(e.k){
  case'msg':toast(e.t,e.c);break;
  case'msgp':if(e.id===me){toast(e.t,e.c);sfx('bad')}break;
  case'shot':fxShot(e.x,e.z,e.tx,e.tz,e.who);if(e.who==='p')R.shake=Math.max(R.shake,.22);sfx(e.who==='p'?'shot':'eshot');break;
  case'shout':fxRing(e.x,e.z);sfx('shout');break;
  case'snd':if(e.id&&e.id!==me)break;sfx(e.s);break;
  case'hit':if(e.id===me){sfx('hit');R.shake=1;try{navigator.vibrate&&navigator.vibrate(60)}catch(_){}const f=$('flash');f.classList.add('hurt');setTimeout(()=>f.classList.remove('hurt'),120)}break;
  case'pop':popAt(e.x,e.z,e.t);break;
  case'end':showResult(e.res);break}}
function scr(x,y,z){return R.toNDC(x,y,z)}
function popAt(x,z,t){if(!R.cam)return;const p=scr(x,1.3,z);if(p.b)return;const d=document.createElement('div');d.className='pop';d.textContent=t;d.style.left=((p.x*.5+.5)*innerWidth)+'px';d.style.top=((1-(p.y*.5+.5))*innerHeight)+'px';$('hud').appendChild(d);setTimeout(()=>d.remove(),1000)}
function guideTarget(me){
 const M=V.map,al=V.players.filter(q=>!q.out);
 const dn=V.players.find(q=>q!==me&&q.down&&!q.out);
 if(dn)return{t:'💚 Reanima a tu compañero: acércate',x:dn.x,z:dn.z,e:'💚'};
 const near=(a)=>{let b=null,bd=1e9;for(const o of a){const d=dist(me.x,me.z,o.x,o.z);if(d<bd){bd=d;b=o}}return b};
 const full=me.cw>=(me.cap||18)*.8;
 const lootAv=V.loot.filter(l=>l.av&&me.cw+l.w<=(me.cap||18)+.001);
 const van={x:M.van[0],z:M.van[1]};
 if(M.breaker&&!V.breaker&&!V.alarm&&!V.hasKey&&M.cams.length&&V.vault.st==='locked')return{t:'💡 Opcional: corta la luz (apaga las cámaras)',x:M.breaker[0],z:M.breaker[1],e:'💡'};
 const lk=M.locked.filter(id=>!V.doors[id]);
 if(lk.length){
  if(!V.hasKey){const c=V.civs.find(c=>c.key);if(c){if(c.st==='p')return{t:'🔑 Quítale las llaves '+M.keyWho,x:c.x,z:c.z,e:'🔑'};return{t:'📢 Acércate '+M.keyWho+' y grita ¡AL SUELO!',x:c.x,z:c.z,e:'📢'}}}
  else{const w=M.walls.find(w=>w.t==='door'&&lk.includes(w.id));if(w)return{t:'🚪 Abre la puerta con la llave',x:(w.b[0]+w.b[2])/2,z:(w.b[1]+w.b[3])/2,e:'🚪'}}}
 const vt=M.vault;
 if(vt){
  if(V.vault.st==='locked')return{t:'🔩 Coloca el taladro en la caja fuerte',x:vt.x,z:vt.z,e:'🔩'};
  if(V.vault.st==='jam')return{t:'🔧 ¡Taladro atascado! Acércate',x:vt.x,z:vt.z,e:'🔧'};
  if(V.vault.st==='drilling'&&!lootAv.length&&me.cw<=0)return{t:'⏳ Protege el taladro ('+Math.round(V.vault.p*100)+'%)',x:vt.x,z:vt.z,e:'🔩'}}
 if(full||(!lootAv.length&&me.cw>0))return{t:'🚐 Lleva el botín a la furgoneta',x:van.x,z:van.z,e:'🚐'};
 if(lootAv.length){const l=near(lootAv);return{t:'💰 Coge el botín',x:l.x,z:l.z,e:'💰'}}
 if(V.secured.v>0&&me.cw<=0)return{t:'🏃 ¡Huye en la furgoneta!',x:van.x,z:van.z,e:'🚐'};
 if(V.vault.st==='drilling')return{t:'⏳ Protege el taladro ('+Math.round(V.vault.p*100)+'%)',x:vt.x,z:vt.z,e:'🔩'};
 return{t:'🚐 A la furgoneta',x:van.x,z:van.z,e:'🚐'}}
const _ic=[];let _lastG='';
function updIcons(me){
 const M=V.map,L=[];const nr=(x,z,r)=>dist(me.x,me.z,x,z)<r;
 for(const l of V.loot)if(l.av&&nr(l.x,l.z,6))L.push([l.x,(R.lootTop?R.lootTop(l.x,l.z):0)+.9,l.z,'💰']);
 if(M.vault&&V.vault.st==='locked'&&nr(M.vault.x,M.vault.z,7))L.push([M.vault.x,2,M.vault.z,'🔩']);
 if(M.breaker&&!V.breaker&&nr(M.breaker[0],M.breaker[1],6))L.push([M.breaker[0],2.2,M.breaker[1],'💡']);
 for(const c of V.civs)if(c.key&&c.st==='p'&&!V.hasKey&&nr(c.x,c.z,6))L.push([c.x,1.2,c.z,'🔑']);
 if(V.hasKey)for(const w of M.walls)if(w.t==='door'&&M.locked.includes(w.id)&&!V.doors[w.id]&&nr((w.b[0]+w.b[2])/2,(w.b[1]+w.b[3])/2,6))L.push([(w.b[0]+w.b[2])/2,2.4,(w.b[1]+w.b[3])/2,'🚪']);
 if(me.cw>0&&nr(M.van[0],M.van[1],9))L.push([M.van[0],3,M.van[1],'💵']);
 const box=$('icons');
 while(_ic.length<L.length){const d=document.createElement('div');d.className='ico';box.appendChild(d);_ic.push(d)}
 for(let i=0;i<_ic.length;i++){const d=_ic[i];if(i>=L.length){d.style.display='none';continue}const a=L[i],p=scr(a[0],a[1],a[2]);
  if(p.b){d.style.display='none';continue}d.style.display='block';if(d.textContent!==a[3])d.textContent=a[3];d.style.left=((p.x*.5+.5)*innerWidth)+'px';d.style.top=((1-(p.y*.5+.5))*innerHeight)+'px'}}
function updHud(){
 const me=V.players[NET.myIdx];if(!me)return;
 $('hpB').style.width=(100*me.hp/me.max)+'%';$('hpB').style.background=me.down?'#d33':'';
 $('carry').textContent='🎒 '+me.cw.toFixed(1)+' / '+(me.cap||18)+' kg · '+fmt(me.cv);
 $('cbar').firstElementChild.style.width=Math.min(100,100*me.cw/(me.cap||18))+'%';
 $('money').textContent='🚐 '+fmt(V.secured.v);
 const st=$('status');
 if(V.alarm){st.className='al';st.textContent=V.copsHere?'🚨 POLICÍA · oleada '+V.waveN:'🚨 Policía en '+Math.ceil(V.copT)+' s'}
 else{st.className='';st.textContent='🥷 Sin alarma'}
 $('flash').classList.toggle('on',!!V.alarm);
 const it=me.out?null:interactFor(V,me);
 $('bHuir').classList.toggle('hide',!(it&&it.k==='escape'));
 const gt=me.out||me.down?null:guideTarget(me),gd=$('guide'),gm=$('gmark');
 const txt=me.out?'🚔 Te han arrestado':me.down?'💀 Estás herido: espera a que te reanimen':(it&&it.k==='none'?it.label:gt.t);
 if(txt!==_lastG){gd.textContent=txt;_lastG=txt}
 if(gt){const p=scr(gt.x,1.6,gt.z);let x=p.x,y=p.y;if(p.b){x=-x;y=-y}
  const lim=Math.abs(x)>.86||y>.72||y<-.8||p.b;
  if(lim){const k=1/Math.max(Math.abs(x)/.86,Math.max(y/.72,y/-.8),.01);x*=k;y*=k}
  gm.classList.toggle('hide',!lim);gm.textContent=gt.e;gm.style.left=((x*.5+.5)*innerWidth)+'px';gm.style.top=((1-(y*.5+.5))*innerHeight)+'px'}
 else gm.classList.add('hide');
 updIcons(me);
 const rg=$('ring');let pr=me.dwf||0;if(me.down&&me.rev>0)pr=me.rev;
 if(pr>.02&&!me.out){const p=scr(me.x,3,me.z);rg.classList.remove('hide');rg.style.setProperty('--p',Math.round(pr*100));rg.style.left=((p.x*.5+.5)*innerWidth)+'px';rg.style.top=((1-(p.y*.5+.5))*innerHeight)+'px'}else rg.classList.add('hide')}

/* ================= PANTALLAS ================= */
const UI={};
function showScr(h){const s=$('scr');s.innerHTML=h;s.classList.remove('hide');$('hud').classList.add('hide')}
function hideScr(){$('scr').classList.add('hide');$('hud').classList.remove('hide')}
function screenTitle(){
 MODE='menu';
 showScr('<div class=card><h1>GOLPE <b>MAESTRO</b></h1><div class=sub>Atracos cooperativos · 1 o 2 jugadores</div>'+
 '<button class="b pri" onclick="UI.solo()">🎮 Jugar solo</button>'+
 '<button class="b" onclick="UI.host()">👥 Crear sala (jugar con un amigo)</button>'+
 '<button class="b" onclick="UI.joinScr()">🔗 Unirme a una sala</button>'+
 '<div class=sub style="font-size:12px;margin-top:18px;line-height:1.5">📱 Stick izquierdo: moverte (inclínalo poco = sigilo 🤫).<br>🔫 Disparar (apunta solo) · 📢 gritar «¡Al suelo!».<br>Todo lo demás es automático: párate junto a lo que quieras coger.<br>⌨️ PC: WASD · Shift sigilo · Espacio disparar · Q gritar · E huir · 🎮 mando también.</div></div>')}
function screenHostWait(){
 MODE='wait';
 showScr('<div class=card><h1>SALA <b>CREADA</b></h1><div class=sub>Dile este código a tu amigo para que se una</div><div class=code>'+NET.code+'</div>'+
 '<div class=sub>⏳ Esperando a tu amigo…</div><button class="b sec" onclick="UI.hubNow()">Entrar al escondite sin esperar</button><button class="b sec" onclick="UI.quit()">Cancelar</button></div>')}
function showErr(t){MODE='menu';showScr('<div class=card><h1>OOPS</h1><div class=sub>'+t+'</div><button class="b pri" onclick="UI.quit()">Volver al inicio</button></div>')}
function screenHub(){
 MODE='hub';
 const coop=NET.role!=='solo',canStart=NET.role!=='guest';
 let h='<div class=card><h1>EL <b>ESCONDITE</b></h1><div class=sub style="margin-bottom:10px">'+
  (NET.role==='host'?(NET.connected?'👥 Tu amigo está conectado':'⏳ Esperando a tu amigo · código <b>'+NET.code+'</b>'):NET.role==='guest'?'👥 Conectado · el anfitrión elige el golpe':'Modo solo')+'</div>'+
  '<div class=row><div class=stat>Dinero<b>'+fmt(SV.money)+'</b></div><div class=stat>Reputación<b style="color:#ffd27a">'+SV.rep+'</b></div></div>'+
  '<h2>Golpes</h2>';
 for(const id of MAP_ORDER){const M=MAPS[id],lock=SV.rep<M.rep&&NET.role!=='guest',n=SV.done[id]||0;
  if(M.soon){h+='<div class="heist soon"><h3>'+M.emoji+' '+M.name+'</h3><p>'+M.desc+'</p><div class=lock style="color:#9ad">🛠 Próximamente</div></div>';continue}
  h+='<div class=heist><h3>'+M.emoji+' '+M.name+(n?' <small style="opacity:.6;font-weight:600">· hecho '+n+'×</small>':'')+'</h3><p>'+M.desc+'</p>'+
   (lock?'<div class=lock>🔒 Necesitas '+M.rep+' de reputación</div>':canStart?'<button class="b pri" style="margin:0;padding:11px" onclick="UI.start(\''+id+'\')">Empezar golpe</button>':'<div class=lock style="color:#9ad">Lo elige el anfitrión</div>')+'</div>'}
 h+='<h2>Mejoras (tu equipo personal)</h2>';
 for(const u of UPG){const l=SV.upg[u.k],mx=l>=UPG_MAX,c=upCost(l);let pips='';for(let i=0;i<UPG_MAX;i++)pips+='<i class="'+(i<l?'f':'')+'"></i>';
  h+='<div class=up><div style="font-size:24px">'+u.e+'</div><div class=n>'+u.n+'<small>'+u.d+'</small><div class=pips>'+pips+'</div></div><button '+(mx||SV.money<c?'disabled':'')+' onclick="UI.buy(\''+u.k+'\')">'+(mx?'MAX':fmt(c))+'</button></div>'}
 h+='<button class="b sec" style="margin-top:16px" onclick="UI.quit()">⬅ Salir</button></div>';
 showScr(h)}
function showResult(res){
 if(MODE==='result')return;MODE='result';
 const my=res.per[NET.myIdx]||0;SV.money+=my;SV.rep+=res.rep;if(res.win)SV.done[res.mapId]=(SV.done[res.mapId]||0)+1;saveGame();
 let rows='<tr><td>Botín asegurado'+(res.win?'':' (30%)')+'</td><td align=right>'+fmt(res.base)+'</td></tr>';
 for(const b of res.bon)rows+='<tr><td>'+b[0]+'</td><td align=right style="color:#8cf5a8">+'+fmt(b[1])+'</td></tr>';
 rows+='<tr><td><b>Total del golpe</b></td><td align=right><b>'+fmt(res.total)+'</b></td></tr>';
 if(res.n>1)rows+='<tr><td>Tu parte ('+res.n+' jugadores)</td><td align=right><b>'+fmt(my)+'</b></td></tr>';
 const m=Math.floor(res.time/60),s=Math.floor(res.time%60);
 showScr('<div class=card><div class="big '+(res.win?'win':'lose')+'">'+(res.win?'¡GOLPE CONSEGUIDO!':'OS HAN PILLADO')+'</div><div class=sub>Tiempo '+m+':'+(s<10?'0':'')+s+(res.alarm?' · con alarma':' · sin alarma')+'</div><table class=res>'+rows+'</table>'+
  '<div class=row><div class=stat>Dinero<b>'+fmt(SV.money)+'</b></div><div class=stat>Reputación +'+res.rep+'<b style="color:#ffd27a">'+SV.rep+'</b></div></div>'+
  '<button class="b pri" onclick="UI.hubNow()">Volver al escondite</button></div>')}
UI.solo=()=>{audioInit();netReset();NET.role='solo';screenHub()};
UI.host=()=>{audioInit();hostCreate()};
UI.hubNow=()=>{screenHub()};
UI.joinScr=()=>{audioInit();showScr('<div class=card><h1>UNIRME A <b>SALA</b></h1><div class=sub>Escribe el código que te ha dado tu amigo</div><input id=jc class=t maxlength=5 autocomplete=off autocapitalize=characters><button class="b pri" style="margin-top:14px" onclick="UI.join()">Conectar</button><button class="b sec" onclick="UI.quit()">Volver</button></div>')};
UI.join=()=>{const v=($('jc').value||'').trim().toUpperCase();if(v.length<4)return;joinRoom(v)};
UI.buy=k=>{const l=SV.upg[k],c=upCost(l);if(l>=UPG_MAX||SV.money<c)return;SV.money-=c;SV.upg[k]++;saveGame();sfx('ok');if(NET.role==='guest')netSend({t:'hello',stats:myStats()});else if(NET.role==='host'){}screenHub()};
UI.start=id=>{if(NET.role==='guest'||MAPS[id].soon)return;if(SV.rep<MAPS[id].rep)return;startHeist(id)};
UI.quit=()=>{netReset();W=null;V=null;PAUSED=false;screenTitle()};
UI.pause=()=>{if(MODE!=='play')return;if(NET.role==='solo')PAUSED=true;
 showScr('<div class=card><h1>PAUSA</h1><div class=sub>'+(NET.role==='solo'?'El juego está en pausa':'En cooperativo el juego no se detiene')+'</div><button class="b pri" onclick="UI.resume()">▶ Seguir</button>'+(NET.role==='guest'?'':'<button class="b sec" onclick="UI.abandon()">🏳 Abandonar el golpe (sin cobrar)</button>')+'</div>')};
UI.resume=()=>{PAUSED=false;hideScr()};
UI.abandon=()=>{PAUSED=false;if(W){W.secured.v=0;finishHeist(W,false)}};
function startHeist(id){
 audioInit();const pls=[{name:'Jugador 1',stats:myStats()}];
 if(NET.role==='host'&&NET.connected&&NET.partner)pls.push({name:'Jugador 2',stats:NET.partner.stats});
 W=makeWorld(id,pls);V=W;curMap=id;NET.myIdx=0;beginPlay(MAPS[id]);
 if(pls.length>1)netSend({t:'start',map:id})}
function beginPlay(M){
 MODE='play';PAUSED=false;buildScene(M);hideScr();IN.cy=PI;IN.an=IN.sn=0;_lastG='';$('toasts').innerHTML='';
}

/* ================= BUCLE PRINCIPAL ================= */
let _last=0,_snapT=0,_inT=0,_orb=0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-_last)/1000||.016);_last=now;
 pollPad(dt);
 if(W&&NET.role!=='guest'){
  if(MODE==='play'){const inp=getInput();Object.assign(W.players[0].in,inp)}
  if((MODE==='play'||MODE==='result')&&!PAUSED)stepWorld(W,dt);
  const evs=W.ev;W.ev=[];for(const e of evs){handleEv(e);if(NET.role==='host'&&NET.connected)NET.evq.push(e)}
  if(NET.role==='host'&&NET.connected&&MODE!=='hub'){_snapT-=dt;if(_snapT<=0){_snapT=.066;netSend(Object.assign({t:'snap'},makeSnap()))}}}
 else if(V&&NET.role==='guest'){
  smoothView(dt);
  if(MODE==='play'){_inT-=dt;if(_inT<=0){_inT=.05;const i=getInput();netSend({t:'in',mx:i.mx,mz:i.mz,ax:i.ax,az:i.az,am:i.am,sh:i.sh,an:i.an,sn:i.sn,cr:i.cr})}}}
 if(V&&MODE==='play')updHud();
 if(V&&MODE==='play')IN.cy=PI;else if(V)IN.cy+=dt*.15;
 renderFrame(dt)}
function boot(){
 loadSave();
 document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
 try{initGL();setupInput()}catch(e){document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:30px;text-align:center;background:#000;z-index:9">No se pudo iniciar el 3D en este dispositivo (WebGL). '+e.message+'</div>');return}
 showScr('<div class=card><h1>GOLPE <b>MAESTRO</b></h1><div class=sub>Cargando el barrio…</div></div>');requestAnimationFrame(frame);
 loadModels(()=>{buildScene(MAPS.tienda);screenTitle()})}
window.UI=UI;window.addEventListener('load',boot);
