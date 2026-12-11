/* ================= SIMULACIÓN (la ejecuta el anfitrión / modo solo) ================= */
const PSPEED=5.0;
const AUTO={loot:.28,drill:.7,unjam:.4,breaker:.7,door:.5,takekey:.5,takedown:.45,deposit:.5};
const isTall=w=>w.t==='w'||w.t==='door';
function segBox(x1,z1,x2,z2,b){
 let t0=0,t1=1;const dx=x2-x1,dz=z2-z1;
 for(let i=0;i<2;i++){const p=i?dz:dx,o=i?z1:x1,mn=i?b[1]:b[0],mx=i?b[3]:b[2];
  if(Math.abs(p)<1e-9){if(o<mn||o>mx)return -1}
  else{let a=(mn-o)/p,c=(mx-o)/p;if(a>c){const t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return -1}}
 return t0}
function losClear(W,x1,z1,x2,z2){for(const w of W.walls){if(isTall(w)&&segBox(x1,z1,x2,z2,w.b)>=0)return false}return true}
function collideEnt(W,e,r){
 for(const w of W.walls){const b=w.b;
  const cx=clamp(e.x,b[0],b[2]),cz=clamp(e.z,b[1],b[3]);let dx=e.x-cx,dz=e.z-cz;const d2=dx*dx+dz*dz;
  if(d2<r*r){
   if(d2>1e-8){const d=Math.sqrt(d2),k=(r-d)/d;e.x+=dx*k;e.z+=dz*k}
   else{const l=e.x-b[0],rr=b[2]-e.x,t=e.z-b[1],bb=b[3]-e.z,m=Math.min(l,rr,t,bb);
    if(m===l)e.x=b[0]-r;else if(m===rr)e.x=b[2]+r;else if(m===t)e.z=b[1]-r;else e.z=b[3]+r}}}
 const B=W.map.bounds;e.x=clamp(e.x,B[0]+1,B[2]-1);e.z=clamp(e.z,B[1]+1,B[3]-1)}

/* ---- rejilla + A* ---- */
function buildGrid(W){
 const B=W.map.bounds,cs=.6,x0=B[0],z0=B[1],nx=Math.ceil((B[2]-B[0])/cs),nz=Math.ceil((B[3]-B[1])/cs),bl=new Uint8Array(nx*nz),pad=.48;
 for(const w of W.walls){const b=w.b;
  const i0=Math.max(0,Math.floor((b[0]-pad-x0)/cs)),i1=Math.min(nx-1,Math.floor((b[2]+pad-x0)/cs)),j0=Math.max(0,Math.floor((b[1]-pad-z0)/cs)),j1=Math.min(nz-1,Math.floor((b[3]+pad-z0)/cs));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cx=x0+(i+.5)*cs,cz=z0+(j+.5)*cs;if(cx>b[0]-pad&&cx<b[2]+pad&&cz>b[1]-pad&&cz<b[3]+pad)bl[j*nx+i]=1}}
 return{x0,z0,cs,nx,nz,bl}}
function gFree(G,x,z){const i=Math.floor((x-G.x0)/G.cs),j=Math.floor((z-G.z0)/G.cs);return i>=0&&j>=0&&i<G.nx&&j<G.nz&&!G.bl[j*G.nx+i]}
function clearWalk(G,x1,z1,x2,z2){const d=Math.hypot(x2-x1,z2-z1),n=Math.ceil(d/.3);for(let k=1;k<=n;k++){const t=k/n;if(!gFree(G,x1+(x2-x1)*t,z1+(z2-z1)*t))return false}return true}
function nearFree(G,i,j){
 i=clamp(i,0,G.nx-1);j=clamp(j,0,G.nz-1);if(!G.bl[j*G.nx+i])return[i,j];
 for(let r=1;r<8;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<G.nx&&b<G.nz&&!G.bl[b*G.nx+a])return[a,b]}
 return null}
function findPath(W,sx,sz,tx,tz){
 const G=W.grid,n=G.nx*G.nz;
 let s=nearFree(G,Math.floor((sx-G.x0)/G.cs),Math.floor((sz-G.z0)/G.cs)),t=nearFree(G,Math.floor((tx-G.x0)/G.cs),Math.floor((tz-G.z0)/G.cs));
 if(!s||!t)return null;
 const si=s[1]*G.nx+s[0],ti=t[1]*G.nx+t[0];
 const g=new Float32Array(n).fill(1e9),from=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
 const heap=[],hf=[];
 const push=(i,f)=>{heap.push(i);hf.push(f);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(hf[p]<=hf[k])break;[heap[p],heap[k]]=[heap[k],heap[p]];[hf[p],hf[k]]=[hf[k],hf[p]];k=p}};
 const pop=()=>{const r=heap[0],li=heap.pop(),lf=hf.pop();if(heap.length){heap[0]=li;hf[0]=lf;let k=0;for(;;){let l=2*k+1,rr=l+1,m=k;if(l<heap.length&&hf[l]<hf[m])m=l;if(rr<heap.length&&hf[rr]<hf[m])m=rr;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];[hf[m],hf[k]]=[hf[k],hf[m]];k=m}}return r};
 const hh=(i)=>{const a=i%G.nx,b=(i/G.nx)|0,c=ti%G.nx,d=(ti/G.nx)|0;return Math.hypot(a-c,b-d)};
 g[si]=0;push(si,hh(si));let found=false,it=0;
 while(heap.length&&it++<6000){
  const c=pop();if(closed[c])continue;closed[c]=1;if(c===ti){found=true;break}
  const cx=c%G.nx,cz=(c/G.nx)|0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dz)continue;const nx_=cx+dx,nz_=cz+dz;if(nx_<0||nz_<0||nx_>=G.nx||nz_>=G.nz)continue;
   const ni=nz_*G.nx+nx_;if(G.bl[ni]||closed[ni])continue;
   if(dx&&dz&&(G.bl[cz*G.nx+nx_]||G.bl[nz_*G.nx+cx]))continue;
   const ng=g[c]+(dx&&dz?1.414:1);if(ng<g[ni]){g[ni]=ng;from[ni]=c;push(ni,ng+hh(ni))}}}
 if(!found)return null;
 const nodes=[];for(let c=ti;c!==-1&&c!==si;c=from[c])nodes.push([G.x0+((c%G.nx)+.5)*G.cs,G.z0+(((c/G.nx)|0)+.5)*G.cs]);
 nodes.reverse();
 const out=[];let cur=[sx,sz],i=0;
 while(i<nodes.length){let j=Math.min(nodes.length-1,i+14);while(j>i&&!clearWalk(G,cur[0],cur[1],nodes[j][0],nodes[j][1]))j--;out.push(nodes[j]);cur=nodes[j];i=j+1}
 return out}
function stepToward(W,e,tx,tz,spd,dt){
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.02)return;
 const s=Math.min(d,spd*dt);e.x+=dx/d*s;e.z+=dz/d*s;e.ry=lerpAng(e.ry,Math.atan2(dx,dz),Math.min(1,dt*10));collideEnt(W,e,.4)}
function followTo(W,e,tx,tz,spd,dt){
 e.pathT-=dt;
 if(clearWalk(W.grid,e.x,e.z,tx,tz)){e.path=null;return stepToward(W,e,tx,tz,spd,dt)}
 if(!e.path||e.pathT<=0||dist(e.gx,e.gz,tx,tz)>1.5){e.path=findPath(W,e.x,e.z,tx,tz);e.pi=0;e.pathT=.7+Math.random()*.4;e.gx=tx;e.gz=tz}
 if(e.path&&e.path.length){let n=e.path[e.pi];while(n&&dist(e.x,e.z,n[0],n[1])<.45){e.pi++;n=e.path[e.pi]}
  if(!n)n=[tx,tz];stepToward(W,e,n[0],n[1],spd,dt)}}

/* ---- mundo ---- */
function mkWalls(W){W.walls=W.map.walls.filter(w=>!(w.t==='door'&&W.doors[w.id]));W.grid=buildGrid(W)}
function makeWorld(mapId,pls){
 const M=MAPS[mapId];
 const W={map:M,t:0,phase:'play',alarm:false,copT:-1,copsHere:false,waveN:0,waveT:0,ev:[],players:[],guards:[],civs:[],cops:[],loot:[],doors:{},hasKey:false,breaker:false,
  vault:{st:'locked',p:0,jamI:0,owner:null,nz:0},secured:{v:0,n:0},shots:0,kills:0,kos:0,endT:0,loseT:0,nid:1,res:null,cams:M.cams.map((c,i)=>({x:c.x,z:c.z,base:Math.atan2(c.tx-c.x,c.tz-c.z),sw:c.sw,ph:i*1.7,meter:0})),pre:0};
 pls.forEach((pl,i)=>{const sp=M.spawn[i]||M.spawn[0],s=pl.stats;
  W.players.push({id:'p'+i,idx:i,name:pl.name,x:sp[0],z:sp[1],ry:PI,hp:s.hp,max:s.hp,down:false,downT:0,out:false,crouch:false,weaponT:0,fireCd:0,shoutCd:0,cw:0,cv:0,cap:s.cap,spd:s.spd,stl:s.stl,drl:s.drl,gun:s.gun,rev:0,revTick:false,dw:0,dk:'',dwf:0,in:{mx:0,mz:0,ax:0,az:0,am:0,sh:false,ah:false,an:0,sn:0,cr:false},lan:0,lsn:0})});
 M.guards.forEach((g,i)=>{const a=g.route[0],b=g.route[1];W.guards.push({id:'g'+i,x:a[0],z:a[1],ry:Math.atan2(b[0]-a[0],b[1]-a[1]),hp:60,st:'p',meter:0,route:g.route,ri:1,wait:0,path:null,pi:0,pathT:0,gx:0,gz:0,fireCd:1.5,sx:0,sz:0,susT:0,lx:0,lz:0,seen:0})});
 M.civs.forEach((c,i)=>W.civs.push({id:'c'+i,x:c.x,z:c.z,ry:rnd(0,TAU),st:'i',role:c.role||'',key:c.role==='key',hx:c.x,hz:c.z,wait:rnd(0,3),tx:c.x,tz:c.z,path:null,pi:0,pathT:0,gx:0,gz:0,callT:0,called:false,proneT:0,out:false}));
 let n=0;
 M.loot.forEach(o=>W.loot.push({id:'l'+n++,x:o.x,z:o.z,type:o.type,v:o.v||LT[o.type].v,w:o.w||LT[o.type].w,av:true,vault:false}));
 M.vaultLoot.forEach(o=>W.loot.push({id:'l'+n++,x:o.x,z:o.z,type:o.type,v:o.v||LT[o.type].v,w:o.w||LT[o.type].w,av:false,vault:true}));
 mkWalls(W);return W}

function msg(W,t,c){W.ev.push({k:'msg',t,c:c||''})}
function triggerAlarm(W,why){
 if(W.alarm)return;W.alarm=true;W.copT=W.map.copETA;
 msg(W,'🚨 ¡ALARMA! La policía llegará en '+W.map.copETA+' s','bad');W.ev.push({k:'snd',s:'alarm'})}
function noise(W,x,z,r,kind){
 for(const g of W.guards){if(g.st==='k'||g.st==='a')continue;if(dist(g.x,g.z,x,z)<r){if(kind==='shot'){alertGuard(W,g,null)}else{g.st='s';g.susT=6;g.sx=x;g.sz=z}}}
 for(const c of W.civs){if(c.st!=='i')continue;if(dist(c.x,c.z,x,z)<r*(kind==='shot'?.9:.6))panic(W,c)}}
function alertGuard(W,g,p){g.st='a';if(p){g.lx=p.x;g.lz=p.z}if(!W.alarm)msg(W,'👁 ¡Te han visto!','bad');triggerAlarm(W,'guard')}
function panic(W,c){if(c.st!=='i')return;c.st='s';c.callT=rnd(7,10);c.called=false}
function hurtPlayer(W,p,dmg){
 if(p.down||p.out)return;p.hp-=dmg;W.ev.push({k:'hit',id:p.id});
 if(p.hp<=0){p.hp=0;p.down=true;p.downT=0;p.rev=0;p.crouch=false;msg(W,'💀 '+p.name+' está herido. ¡Reanimadle!','bad')}}

/* ---- jugador ---- */
function enemiesOf(W){const a=[];for(const g of W.guards)if(g.st!=='k')a.push(g);for(const k of W.cops)a.push(k);return a}
function rayCircle(x,z,dx,dz,cx,cz,r){const fx=x-cx,fz=z-cz,b=fx*dx+fz*dz,c=fx*fx+fz*fz-r*r,d=b*b-c;if(d<0)return -1;const t=-b-Math.sqrt(d);return t>=0?t:-1}
function playerFire(W,p){
 p.fireCd=.24;p.weaponT=4;W.shots++;
 let tgt=null,bs=1e9;
 for(const e of enemiesOf(W)){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d>22||!losClear(W,p.x,p.z,e.x,e.z))continue;
  const sc=d+Math.abs(angDiff(Math.atan2(dx,dz),p.ry))*6;if(sc<bs){bs=sc;tgt=e}}
 let ang=p.ry;const aimed=p.in.am>0;
 if(tgt&&(!aimed||Math.abs(angDiff(Math.atan2(tgt.x-p.x,tgt.z-p.z),p.ry))<.16))ang=Math.atan2(tgt.x-p.x,tgt.z-p.z);
 ang+=rnd(-.05,.05);p.ry=lerpAng(p.ry,ang,.8);
 const dx=Math.sin(ang),dz=Math.cos(ang);let best=24,hit=null;
 for(const w of W.walls){if(!isTall(w))continue;const t=segBox(p.x,p.z,p.x+dx*24,p.z+dz*24,w.b);if(t>=0&&t*24<best)best=t*24}
 for(const e of enemiesOf(W)){const t=rayCircle(p.x,p.z,dx,dz,e.x,e.z,.5);if(t>=0&&t<best){best=t;hit=e}}
 W.ev.push({k:'shot',x:r2(p.x),z:r2(p.z),tx:r2(p.x+dx*best),tz:r2(p.z+dz*best),who:'p'});
 noise(W,p.x,p.z,24,'shot');
 if(hit){const dmg=24*(1+.1*p.gun);hit.hp-=dmg;
  if(hit.hp<=0){if(hit.id[0]==='g'){hit.st='k';W.kills++}else{hit.dead=true;W.kills++}}}}
function doShout(W,p){
 p.shoutCd=1.2;p.weaponT=4;W.ev.push({k:'shout',x:r2(p.x),z:r2(p.z)});let n=0;
 for(const c of W.civs){if(dist(c.x,c.z,p.x,p.z)<13&&losClear(W,p.x,p.z,c.x,c.z)){if(c.st!=='p')n++;c.st='p';c.proneT=45;c.out=false}}
 if(n)msg(W,'🙌 ¡Al suelo! ('+n+')','good')}
function updPlayer(W,p,dt){
 const inp=p.in;p.weaponT=Math.max(0,p.weaponT-dt);p.fireCd=Math.max(0,p.fireCd-dt);p.shoutCd=Math.max(0,p.shoutCd-dt);
 const act=inp.an!==p.lan,shout=inp.sn!==p.lsn;p.lan=inp.an;p.lsn=inp.sn;
 if(p.out)return;
 if(p.down){p.downT+=dt;if(p.downT>50){p.out=true;msg(W,'🚔 '+p.name+' ha sido arrestado','bad')}return}
 p.crouch=!!inp.cr;
 let mx=inp.mx,mz=inp.mz;const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}
 const spd=PSPEED*(1+.04*p.spd)*(p.crouch?.55:1)*(1-.0125*p.cw)*(p.weaponT>0?.94:1);
 p.x+=mx*spd*dt;p.z+=mz*spd*dt;collideEnt(W,p,.42);
 if(inp.am>0)p.ry=lerpAng(p.ry,Math.atan2(inp.ax,inp.az),Math.min(1,dt*20));
 else if(m>.1)p.ry=lerpAng(p.ry,Math.atan2(mx,mz),Math.min(1,dt*12));
 if(inp.sh&&p.fireCd<=0)playerFire(W,p);
 if(shout&&p.shoutCd<=0)doShout(W,p);
 const it=interactFor(W,p);
 if(it&&it.k==='revive'){const q=W.players.find(x=>x.id===it.id);
  if(q){q.revTick=true;q.rev+=dt/3.5;p.dwf=q.rev;p.dk='rv';if(q.rev>=1){q.down=false;q.rev=0;q.hp=q.max*.4;msg(W,'💚 '+q.name+' está de pie','good')}}}
 else if(it&&AUTO[it.k]){const key=it.k+it.id;if(p.dk!==key){p.dk=key;p.dw=0}p.dw+=dt;p.dwf=Math.min(1,p.dw/AUTO[it.k]);
  if(p.dw>=AUTO[it.k]){doAct(W,p,it);p.dw=0;p.dk='';p.dwf=0}}
 else{p.dw=0;p.dk='';p.dwf=0}
 if(act&&it&&it.k==='escape')doAct(W,p,it)}
function doAct(W,p,it){
 switch(it.k){
 case'loot':{const l=W.loot.find(x=>x.id===it.id);if(!l||!l.av)return;
  if(p.cw+l.w>p.cap+.001){W.ev.push({k:'msgp',id:p.id,t:'Mochila llena: guarda el botín en la furgoneta',c:'bad'});return}
  l.av=false;p.cw+=l.w;p.cv+=l.v;W.ev.push({k:'snd',s:'pick',id:p.id},{k:'pop',x:r2(l.x),z:r2(l.z),t:'+'+fmt(l.v),id:p.id});
  if(LT[l.type].noisy){W.ev.push({k:'snd',s:'glass'});noise(W,l.x,l.z,9,'glass')}break}
 case'drill':W.vault.st='drilling';W.vault.owner=p.id;msg(W,'🔩 Taladro en marcha. ¡Protegedlo!','good');break;
 case'unjam':W.vault.st='drilling';msg(W,'🔧 Taladro desatascado','good');break;
 case'breaker':W.breaker=true;msg(W,'💡 Luz cortada: las cámaras están apagadas','good');W.ev.push({k:'snd',s:'ok'});break;
 case'door':W.doors[it.id]=true;mkWalls(W);msg(W,'🔑 Puerta abierta','good');W.ev.push({k:'snd',s:'ok'});break;
 case'takekey':W.hasKey=true;msg(W,'🔑 Tienes las llaves','good');W.ev.push({k:'snd',s:'ok'});break;
 case'takedown':{const g=W.guards.find(x=>x.id===it.id);if(g&&g.st!=='k'&&g.st!=='a'){g.st='k';W.kos++;msg(W,'🥷 Guardia noqueado','good');W.ev.push({k:'snd',s:'ok'})}break}
 case'deposit':W.secured.v+=p.cv;W.secured.n++;msg(W,'💰 +'+fmt(p.cv)+' a la furgoneta','good');W.ev.push({k:'pop',x:r2(W.map.van[0]),z:r2(W.map.van[1]),t:'🚐 +'+fmt(p.cv),id:p.id});p.cw=0;p.cv=0;W.ev.push({k:'snd',s:'ok'});break;
 case'escape':finishHeist(W,true);break}}
function interactFor(V,p){
 if(!p||p.down||p.out)return null;
 const M=V.map;let best=null;
 const cand=(k,id,label,d,x)=>{if(!best||d<best.d)best=Object.assign({k,id,label,d},x||{})};
 for(const q of V.players){if(q!==p&&q.down&&!q.out&&dist(p.x,p.z,q.x,q.z)<2.1)return{k:'revive',id:q.id,label:'Reanimar (mantén)',hold:true,d:0}}
 for(const g of V.guards){if(g.st==='k'||g.st==='a')continue;const d=dist(p.x,p.z,g.x,g.z);if(d<1.9){const dx=(p.x-g.x)/d,dz=(p.z-g.z)/d;if(Math.sin(g.ry)*dx+Math.cos(g.ry)*dz<-.15)cand('takedown',g.id,'Noquear al guardia',d-.6)}}
 for(const c of V.civs){if(c.st==='p'&&c.key&&!V.hasKey){const d=dist(p.x,p.z,c.x,c.z);if(d<1.9)cand('takekey',c.id,'Quitar las llaves',d-.3)}}
 if(V.hasKey)for(const w of M.walls){if(w.t==='door'&&M.locked.includes(w.id)&&!V.doors[w.id]){const d=dist(p.x,p.z,(w.b[0]+w.b[2])/2,(w.b[1]+w.b[3])/2);if(d<2.6)cand('door',w.id,'Abrir con llave',d)}}
 const vt=M.vault;
 if(vt){const d=dist(p.x,p.z,vt.x,vt.z);
  if(V.vault.st==='locked'&&d<2.4)cand('drill','','Colocar taladro',d);
  if(V.vault.st==='jam'&&d<3.4)cand('unjam','','¡Desatascar taladro!',d-1)}
 if(M.breaker&&!V.breaker){const d=dist(p.x,p.z,M.breaker[0],M.breaker[1]);if(d<1.9)cand('breaker','','Cortar la luz',d)}
 for(const l of V.loot){if(l.av){const d=dist(p.x,p.z,l.x,l.z);if(d<1.7){if(p.cw+l.w<=(p.cap||18)+.001)cand('loot',l.id,LT[l.type].n+' +'+fmt(l.v),d);else cand('none','','Mochila llena: llévalo a la furgoneta',d+3)}}}
 const dv=dist(p.x,p.z,M.van[0],M.van[1]);
 if(dv<5.4){
  if(p.cw>0)cand('deposit','','Guardar botín '+fmt(p.cv),dv-3);
  else{
   const al=V.players.filter(q=>!q.out);
   if(al.some(q=>q.down||dist(q.x,q.z,M.van[0],M.van[1])>9))cand('none','','Reunid al equipo aquí',dv-3);
   else if(al.some(q=>q.cw>0))cand('none','','Guardad todo el botín',dv-3);
   else if(V.secured.v<=0)cand('none','','Aún no hay botín',dv-3);
   else cand('escape','','¡HUIR!',dv-3)}}
 return best}

/* ---- guardias ---- */
function updGuard(W,g,dt){
 if(g.st==='k')return;
 g.fireCd-=dt;
 let seen=null,sd=99,instant=false;
 for(const p of W.players){if(p.down||p.out)continue;
  const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz),R=(p.crouch?5.5:9)*(1-.07*p.stl),arm=p.weaponT>0,lim=arm?14:R;
  if(d>lim)continue;
  const cone=Math.abs(angDiff(Math.atan2(dx,dz),g.ry))<.62,prox=d<1.3&&!p.crouch;
  if(!cone&&!prox)continue;
  if(!losClear(W,g.x,g.z,p.x,p.z))continue;
  if(d<sd){sd=d;seen=p;instant=arm}}
 if(seen){g.seen=1;g.lx=seen.x;g.lz=seen.z;
  g.meter+=(instant?3:.7+(1-Math.min(1,sd/9))*1.5)*dt;
  if(g.st==='p'&&g.meter>.25){g.st='s';g.susT=4;g.sx=seen.x;g.sz=seen.z}
  if(g.meter>=1&&g.st!=='a')alertGuard(W,g,seen)}
 else{g.seen=0;g.meter=Math.max(0,g.meter-dt*.35)}
 if(g.st==='a'){
  let tp=null,bd=99;
  for(const p of W.players){if(p.down||p.out)continue;const d=dist(g.x,g.z,p.x,p.z);if(d<bd&&losClear(W,g.x,g.z,p.x,p.z)){bd=d;tp=p}}
  if(tp){g.lx=tp.x;g.lz=tp.z;g.ry=lerpAng(g.ry,Math.atan2(tp.x-g.x,tp.z-g.z),Math.min(1,dt*10));
   if(bd<16&&g.fireCd<=0){g.fireCd=1.4;W.ev.push({k:'shot',x:r2(g.x),z:r2(g.z),tx:r2(tp.x),tz:r2(tp.z),who:'e'});if(Math.random()<clamp(.55-.03*bd,.12,.5))hurtPlayer(W,tp,6)}
   if(bd>7)followTo(W,g,tp.x,tp.z,3.1,dt)}
  else if(g.lx||g.lz){if(dist(g.x,g.z,g.lx,g.lz)>1)followTo(W,g,g.lx,g.lz,3.1,dt)}
  return}
 if(g.st==='s'){g.susT-=dt;
  if(seen){g.ry=lerpAng(g.ry,Math.atan2(seen.x-g.x,seen.z-g.z),Math.min(1,dt*8));return}
  if(dist(g.x,g.z,g.sx,g.sz)>1)followTo(W,g,g.sx,g.sz,2.3,dt);
  if(g.susT<=0){g.st='p';g.meter=Math.min(g.meter,.3)}
  return}
 if(g.wait>0){g.wait-=dt;return}
 const n=g.route[g.ri];
 if(dist(g.x,g.z,n[0],n[1])<.9){g.ri=(g.ri+1)%g.route.length;g.wait=1.2;return}
 followTo(W,g,n[0],n[1],1.6,dt)}

/* ---- civiles ---- */
function pickWander(W,c){
 const M=W.map;
 for(let i=0;i<12;i++){
  let x,z;
  if(c.role==='key'||c.role==='stay'){x=c.hx+rnd(-2,2);z=c.hz+rnd(-1.2,1.2)}
  else{const A=M.civArea;x=rnd(A[0],A[2]);z=rnd(A[1],A[3])}
  if(gFree(W.grid,x,z)){c.tx=x;c.tz=z;return}}
 c.tx=c.hx;c.tz=c.hz}
function updCiv(W,c,dt){
 if(c.st==='p'){c.proneT-=dt;if(c.proneT<=0){c.st='i';c.wait=2}return}
 if(c.st==='i'){
  for(const p of W.players){if(!p.down&&!p.out&&p.weaponT>0&&dist(c.x,c.z,p.x,p.z)<12&&losClear(W,c.x,c.z,p.x,p.z)){panic(W,c);break}}
  if(c.st==='i'){
   if(c.wait>0){c.wait-=dt;return}
   if(dist(c.x,c.z,c.tx,c.tz)<.6){c.wait=rnd(2,6);pickWander(W,c);return}
   followTo(W,c,c.tx,c.tz,1.2,dt)}
  return}
 if(c.st==='s'){
  c.callT-=dt;if(c.callT<=0&&!c.called){c.called=true;triggerAlarm(W,'civ')}
  if(!c.out){let ex=W.map.exits[0],bd=1e9;for(const e of W.map.exits){const d=dist(c.x,c.z,e[0],e[1]);if(d<bd){bd=d;ex=e}}
   if(bd<1.2)c.out=true;else followTo(W,c,ex[0],ex[1],4.2,dt)}}}

/* ---- policía ---- */
function spawnWave(W){
 const n=Math.min(2+W.waveN,6);W.waveN++;let made=0;
 for(let i=0;i<n&&W.cops.length<10;i++){const sp=W.map.copSpawns[(Math.random()*W.map.copSpawns.length)|0];
  W.cops.push({id:'k'+(W.nid++),x:sp[0]+rnd(-1.5,1.5),z:sp[1]+rnd(-1.5,1.5),ry:0,hp:70,fireCd:rnd(.5,1.5),path:null,pi:0,pathT:0,gx:0,gz:0,dead:false});made++}
 if(made)msg(W,'🚔 ¡Llegan '+made+' policías!','bad')}
function updCop(W,k,dt){
 k.fireCd-=dt;
 let tp=null,bd=1e9;
 for(const p of W.players){if(p.down||p.out)continue;const d=dist(k.x,k.z,p.x,p.z);if(d<bd){bd=d;tp=p}}
 if(!tp)return;
 const los=losClear(W,k.x,k.z,tp.x,tp.z);
 if(los&&bd<18){k.ry=lerpAng(k.ry,Math.atan2(tp.x-k.x,tp.z-k.z),Math.min(1,dt*10));
  if(k.fireCd<=0){k.fireCd=1.2;W.ev.push({k:'shot',x:r2(k.x),z:r2(k.z),tx:r2(tp.x),tz:r2(tp.z),who:'e'});if(Math.random()<clamp(.65-.025*bd,.15,.55))hurtPlayer(W,tp,8)}
  if(bd>9)followTo(W,k,tp.x,tp.z,2.4,dt)}
 else followTo(W,k,tp.x,tp.z,3.4,dt)}

/* ---- paso del mundo ---- */
function stepWorld(W,dt){
 if(W.phase!=='play'){W.endT+=dt;return}
 W.t+=dt;
 for(const p of W.players)p.revTick=false;
 for(const p of W.players)updPlayer(W,p,dt);
 for(const p of W.players)if(p.down&&!p.revTick)p.rev=Math.max(0,p.rev-dt*.5);
 const V=W.vault;
 if(V.st==='drilling'){
  const o=W.players.find(x=>x.id===V.owner)||W.players[0];
  V.p+=dt/(W.map.drill/(1+.2*o.drl));V.nz-=dt;
  if(V.nz<=0){V.nz=2;noise(W,W.map.vault.x,W.map.vault.z,14,'drill')}
  const jm=W.map.jams[V.jamI];
  if(jm!==undefined&&V.p>=jm){V.jamI++;V.st='jam';msg(W,'⚠️ ¡El taladro se ha atascado!','bad');W.ev.push({k:'snd',s:'bad'})}
  else if(V.p>=1){V.p=1;V.st='open';
   if(W.map.vault.door){W.doors[W.map.vault.door]=true;mkWalls(W)}
   for(const l of W.loot)if(l.vault)l.av=true;
   msg(W,'💎 ¡Caja abierta! Coged el botín','good');W.ev.push({k:'snd',s:'ok'});
   if(W.map.vaultAlarm)triggerAlarm(W,'vault')}}
 for(const g of W.guards)updGuard(W,g,dt);
 for(const c of W.civs)updCiv(W,c,dt);
 for(const k of W.cops)updCop(W,k,dt);
 W.cops=W.cops.filter(k=>!k.dead);
 if(!W.breaker){
  for(const c of W.cams){
   const a=c.base+Math.sin(W.t*.7+c.ph)*c.sw;let see=false;
   for(const p of W.players){if(p.down||p.out)continue;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);
    if(d<11&&Math.abs(angDiff(Math.atan2(dx,dz),a))<.5&&losClear(W,c.x,c.z,p.x,p.z)){see=true;break}}
   if(see){c.meter+=dt*.8;if(c.meter>=1&&!W.alarm){msg(W,'📷 ¡Una cámara os ha grabado!','bad');triggerAlarm(W,'cam')}}
   else c.meter=Math.max(0,c.meter-dt*.4)}}
 if(W.alarm){
  if(!W.copsHere){W.copT-=dt;if(W.copT<=0){W.copT=0;W.copsHere=true;W.waveT=0}}
  else{W.waveT-=dt;if(W.waveT<=0){spawnWave(W);W.waveT=Math.max(14,26-W.waveN*2.5)}}}
 if(W.players.every(p=>p.down||p.out)){W.loseT+=dt;if(W.loseT>2.5)finishHeist(W,false)}else W.loseT=0}
function finishHeist(W,win){
 if(W.phase!=='play')return;
 W.phase=win?'win':'lose';
 const M=W.map;let base=W.secured.v;const bon=[];
 if(!win)base=Math.round(base*.3);
 if(win){const b0=base;if(!W.alarm)bon.push(['Golpe silencioso (sin alarma)',Math.round(b0*.3)]);if(W.t<M.par)bon.push(['Golpe rápido',Math.round(b0*.15)]);if(W.shots===0)bon.push(['Sin disparar',Math.round(b0*.1)])}
 const total=base+bon.reduce((a,b)=>a+b[1],0),n=W.players.length;
 W.res={win,base,bon,total,per:W.players.map(p=>Math.round(total/n*(p.out?.5:1))),rep:win?M.repReward+(!W.alarm?10:0):2,time:W.t,alarm:W.alarm,mapId:M.id,n};
 W.ev.push({k:'end',res:W.res})}
