const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');
const THREE=fs.readFileSync('/home/claude/gm/test/node_modules/three/build/three.min.js','utf8');
const PEER=fs.readFileSync('/home/claude/gm/test/node_modules/peerjs/dist/peerjs.min.js','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await (await browser.newContext({viewport:{width:844,height:390},hasTouch:true})).newPage();const errs=[];
 page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 page.on('pageerror',e=>errs.push('PAGEERR: '+e.message+(e.stack||'').split('\n').slice(0,4).join('|')));
 await page.route('**/three.min.js',r=>r.fulfill({contentType:'application/javascript',body:THREE}));
 await page.route('**/peerjs.min.js',r=>r.fulfill({contentType:'application/javascript',body:PEER}));
 await page.goto('file:///home/claude/golpe-maestro/index.html');await page.waitForTimeout(400);
 await page.click('text=Jugar solo');
 const out=await page.evaluate(async()=>{
  const log=[];const L=(...a)=>log.push(a.join(' '));
  PAUSED=false;
  const pls=[{name:'J1',stats:myStats()},{name:'J2',stats:myStats()}];
  W=makeWorld('banco',pls);V=W;curMap='banco';NET.myIdx=0;NET.role='solo';beginPlay(MAPS.banco);PAUSED=true;
  const step=s=>{for(let i=0;i<Math.round(s/.05);i++)stepWorld(W,.05)};
  const a=W.players[0],b=W.players[1];W.guards.forEach(g=>g.st='k');
  b.x=0;b.z=11;a.x=1.2;a.z=11;
  hurtPlayer(W,b,999);L('b down',b.down);
  step(.05);const it=interactFor(W,a);L('a interact',JSON.stringify(it));
  a.in.ah=true;step(2);L('rev tras 2s',b.rev.toFixed(2));a.in.ah=false;step(1);L('rev tras soltar 1s',b.rev.toFixed(2));
  a.in.ah=true;step(4);L('b down tras 4s',b.down,'hp',b.hp);a.in.ah=false;
  // snapshot con 2 jugadores y vista de invitado
  b.cw=7;b.cv=3000;a.cw=3;a.weaponT=2;step(.1);
  const s=JSON.parse(JSON.stringify(Object.assign({t:'snap'},makeSnap())));
  const hostW=W;
  const gv=newView(MAPS.banco);V=gv;NET.myIdx=1;applySnap(s);
  for(let i=0;i<40;i++)smoothView(.05);
  L('invitado: jugadores',V.players.length,'p1.cw',V.players[1].cw,'cap',V.players[1].cap,'interact',JSON.stringify(interactFor(V,V.players[1])));
  // el invitado a la furgoneta con botín
  hostW.players[1].x=0;hostW.players[1].z=11;step(.1);
  const s2=JSON.parse(JSON.stringify(Object.assign({t:'snap'},makeSnap())));applySnap(s2);for(let i=0;i<40;i++)smoothView(.05);
  L('invitado en furgoneta:',JSON.stringify(interactFor(V,V.players[1])));
  // acción del invitado vía input remoto
  hostW.players[1].in.an++;step(.1);L('tras depositar secured',hostW.secured.v);
  // ver la pantalla del invitado
  MODE='play';return log;
 });
 console.log(out.join('\n'));
 await page.waitForTimeout(900);await page.screenshot({path:'/home/claude/gm/test/s6_coop.png'});
 console.log('ERRS',errs);await browser.close();
})();
