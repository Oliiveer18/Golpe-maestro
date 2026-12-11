const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');
const THREE=fs.readFileSync('/home/claude/gm/test/node_modules/three/build/three.min.js','utf8');
const PEER=fs.readFileSync('/home/claude/gm/test/node_modules/peerjs/dist/peerjs.min.js','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const page=await ctx.newPage();const errs=[];
 page.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!/GL Driver|GPU stall/.test(m.text())))errs.push(m.type()+': '+m.text())});
 page.on('pageerror',e=>errs.push('PAGEERR: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
 await page.route('**/three.min.js',r=>r.fulfill({contentType:'application/javascript',body:THREE}));
 await page.route('**/peerjs.min.js',r=>r.fulfill({contentType:'application/javascript',body:PEER}));
 await page.goto('file:///home/claude/golpe-maestro/index.html');await page.waitForTimeout(500);
 await page.click('text=Jugar solo');
 const out=await page.evaluate(()=>{
  const log=[];const L=(...a)=>log.push(a.join(' '));
  PAUSED=true;
  const step=s=>{const n=Math.round(s/.05);for(let i=0;i<n;i++)stepWorld(W,.05)};
  const startMap=(id)=>{startHeist(id);PAUSED=true;};
  // ===== TEST 1: golpe completo a la tienda =====
  startMap('tienda');
  const p=W.players[0];const tp=(x,z)=>{p.x=x;p.z=z};const act=()=>{const it=interactFor(W,p);if(it&&it.k==='escape'){p.in.an++;step(.1)}else step(1.0)};const shout=()=>{p.in.sn++;step(.1)};
  W.guards.forEach(g=>g.st='k');
  tp(-9,4.5);step(.1);L('interact breaker:',JSON.stringify((interactFor(W,p)||{}).k));act();L('breaker',W.breaker);
  tp(3,5.8);shout();const clerk=W.civs.find(c=>c.key);L('clerk st',clerk.st);
  tp(clerk.x+.8,clerk.z);step(.05);L('interact key:',(interactFor(W,p)||{}).k);act();L('hasKey',W.hasKey);
  tp(6,.2);step(.05);L('interact door:',(interactFor(W,p)||{}).k);act();L('door back open',W.doors.back,'walls',W.walls.length);
  tp(8.6,-3.0);step(.05);L('interact vault:',(interactFor(W,p)||{}).k);act();L('vault st',W.vault.st);
  step(60);L('vault after 60s',W.vault.st,W.vault.p.toFixed(2),'alarm',W.alarm);
  let picked=0,deposits=0;
  for(const l of W.loot){ if(!l.av)continue;tp(l.x+(l.x<0?1:-1)*.3,l.z+.9);
    let it=interactFor(W,p);
    if(!it||it.k!=='loot'){L('no loot interact at',l.id,l.type,JSON.stringify(it));continue}
    act();if(!l.av)picked++;
    if(p.cw>10){tp(0,8.5);step(.05);const d=interactFor(W,p);act();deposits++;L('deposit via',d&&d.k)}}
  tp(0,8.5);step(.05);if(p.cw>0){act();deposits++}
  L('picked',picked,'deposits',deposits,'secured',W.secured.v);
  step(.1);const e=interactFor(W,p);L('escape interact',JSON.stringify(e&&e.k));act();
  L('phase',W.phase,JSON.stringify(W.res));
  // ===== TEST 2: sigilo / detección de guardia =====
  startMap('tienda');const q=W.players[0];const g=W.guards[0];
  q.x=g.x+Math.sin(g.ry)*5;q.z=g.z+Math.cos(g.ry)*5;let t=0;
  while(!W.alarm&&t<30){stepWorld(W,.05);t+=.05;q.x=g.x+Math.sin(g.ry)*5;q.z=g.z+Math.cos(g.ry)*5}
  L('guard detection: alarm after',t.toFixed(1),'s st',g.st);
  // quedarse quieto hasta que llegue la policía
  q.in.mx=0;q.in.mz=0;let tt=0;const cops=[];
  while(W.phase==='play'&&tt<300){stepWorld(W,.05);tt+=.05;if((tt*20|0)%200===0)cops.push(W.cops.length)}
  L('lose test: phase',W.phase,'t',W.t.toFixed(0),'cops seen',cops.slice(0,12).join(','),'waves',W.waveN,'res',JSON.stringify(W.res));
  // ===== TEST 3: snapshot / invitado =====
  startMap('joyeria');
  const a=W.players[0];W.guards.forEach(g=>g.st='p');
  a.x=-5;a.z=2;a.weaponT=3;step(2);
  const snap=JSON.parse(JSON.stringify(Object.assign({t:'snap'},makeSnap())));
  L('snap bytes',JSON.stringify(snap).length);
  const hostW=W;V=newView(MAPS.joyeria);NET.myIdx=1;applySnap(snap);
  L('guest view players',V.players.length,'guards',V.guards.length,'civs',V.civs.length,'loot',V.loot.length,'p0x',V.players[0].tx);
  for(let i=0;i<30;i++)smoothView(.05);
  window.__hostW=hostW;
  return log;
 });
 console.log(out.join('\n'));
 // captura de la vista de invitado (2º jugador)
 await page.waitForTimeout(600);
 await page.screenshot({path:'/home/claude/gm/test/s4_guest.png'});
 console.log('ERRS:',errs);
 await browser.close();
})();
