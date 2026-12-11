const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');
const THREE=fs.readFileSync('/home/claude/gm/test/node_modules/three/build/three.min.js','utf8');
const PEER=fs.readFileSync('/home/claude/gm/test/node_modules/peerjs/dist/peerjs.min.js','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await (await browser.newContext({viewport:{width:844,height:390},hasTouch:true})).newPage();const errs=[];
 page.on('pageerror',e=>errs.push('PAGEERR: '+e.message+(e.stack||'').split('\n').slice(0,4).join('|')));
 await page.route('**/three.min.js',r=>r.fulfill({contentType:'application/javascript',body:THREE}));
 await page.route('**/peerjs.min.js',r=>r.fulfill({contentType:'application/javascript',body:PEER}));
 await page.goto('file:///home/claude/golpe-maestro/index.html');await page.waitForTimeout(400);
 await page.click('text=Jugar solo');await page.click('text=Empezar golpe >> nth=0');await page.waitForTimeout(500);
 const pos=()=>page.evaluate(()=>[W.players[0].x.toFixed(2),W.players[0].z.toFixed(2),IN.cy.toFixed(2)]);
 console.log('inicio',await pos());
 // joystick arriba = avanzar hacia el edificio (z baja)
 await page.mouse.move(120,300);await page.mouse.down();await page.mouse.move(120,250,{steps:4});await page.waitForTimeout(900);
 console.log('stick arriba 0.9s',await pos());await page.mouse.up();
 // stick derecha
 await page.mouse.move(120,300);await page.mouse.down();await page.mouse.move(175,300,{steps:4});await page.waitForTimeout(700);
 console.log('stick derecha 0.7s',await pos());await page.mouse.up();
 // girar camara arrastrando a la derecha
 await page.mouse.move(600,200);await page.mouse.down();await page.mouse.move(700,200,{steps:6});await page.mouse.up();
 console.log('tras girar cámara',await pos());
 // botones
 await page.click('#bShout');await page.waitForTimeout(150);
 console.log('weaponT tras gritar',await page.evaluate(()=>W.players[0].weaponT.toFixed(1)));
 console.log('sigilo(tilt .3 / 1.0)',await page.evaluate(()=>{IN.jx=.3;const a=getInput().cr;IN.jx=1;const b=getInput().cr;IN.jx=0;return [a,b]}));
 // disparo con autoapunte: coloca un guardia delante
 const r=await page.evaluate(async()=>{
  const p=W.players[0],g=W.guards[0];p.x=-3;p.z=1;p.ry=0;g.x=-3;g.z=5;g.st='p';g.hp=60;g.route=[[-3,5],[-3,5.1]];
  IN.sh=true;await new Promise(r=>setTimeout(r,1200));IN.sh=false;
  return {guardHp:g.hp,guardSt:g.st,shots:W.shots,alarm:W.alarm,evq:0};});
 console.log('disparo',JSON.stringify(r));
 // pausa y reanudar
 await page.click('#bPause');await page.waitForTimeout(200);console.log('pausa visible',await page.evaluate(()=>!$('scr').classList.contains('hide')));
 await page.click('text=Seguir');await page.waitForTimeout(200);
 await page.screenshot({path:'/home/claude/gm/test/s5_inter.png'});
 console.log('ERRS',errs);await browser.close();
})();
