const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
const PEER=fs.readFileSync('/home/claude/gm/test/node_modules/peerjs/dist/peerjs.min.js','utf8');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const page=await ctx.newPage();const errs=[];
page.on('pageerror',e=>errs.push(e.message));await page.route('**/peerjs.min.js',r=>r.fulfill({contentType:'application/javascript',body:PEER}));
await page.goto('file:///home/claude/golpe-maestro/index.html');await page.waitForFunction(()=>document.querySelector('#scr button'),{timeout:60000});
await page.click('text=Jugar solo');await page.evaluate(()=>{startHeist('tienda')});await page.waitForTimeout(800);
// 1) mover a la derecha mirando hacia arriba (strafe)
let r=await page.evaluate(async()=>{const p=W.players[0];IN.jx=1;IN.jy=0;IN.ax=0;IN.az=-1;IN.am=1;await new Promise(r=>setTimeout(r,900));const o={x:p.x,ry:p.ry};IN.jx=0;IN.am=0;return o});
console.log('strafe: x',r.x.toFixed(2),'ry',r.ry.toFixed(2),'(esperado ~3.14 = mira -z)');
// 2) apuntar a un guardia y disparar con stick (empujar fuera)
r=await page.evaluate(async()=>{const p=W.players[0],g=W.guards[0];p.x=g.x;p.z=g.z+5;p.weaponT=0;const a=Math.atan2(g.x-p.x,g.z-p.z);IN.ax=Math.sin(a);IN.az=Math.cos(a);IN.am=1;IN.fr=true;const hp0=g.hp;await new Promise(r=>setTimeout(r,700));IN.fr=false;IN.am=0;return{hp0,hp:g.hp,shots:W.shots,ry:p.ry}});
console.log('disparo con stick:',JSON.stringify(r));
// 3) apuntar sin disparar: no hay disparos
r=await page.evaluate(async()=>{const s0=W.shots;IN.ax=1;IN.az=0;IN.am=.5;await new Promise(r=>setTimeout(r,500));IN.am=0;return W.shots-s0});
console.log('disparos solo apuntando:',r);
await page.evaluate(()=>{PAUSED=true;const p=W.players[0];p.x=-3;p.z=3;p.weaponT=3;IN.jx=0;IN.ax=1;IN.az=0;IN.am=1;IN.aimOn=true;p.ry=PI/2;R.cx=p.x;R.cz=p.z});
await page.waitForTimeout(1200);await page.screenshot({path:'t_aim.png'});
console.log('ERRS',errs);await b.close()})();
