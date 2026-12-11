const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');
const PEER=fs.readFileSync('/home/claude/gm/test/node_modules/peerjs/dist/peerjs.min.js','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 for(const vp of [{w:390,h:844,tag:'p'},{w:844,h:390,tag:'l'}]){
 const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},hasTouch:true,isMobile:true});
 const page=await ctx.newPage();const errs=[];
 page.on('pageerror',e=>errs.push('PAGEERR: '+e.message+(e.stack||'').split('\n').slice(0,3).join('|')));
 page.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
 await page.route('**/peerjs.min.js',r=>r.fulfill({contentType:'application/javascript',body:PEER}));
 const t0=Date.now();
 await page.goto('file:///home/claude/golpe-maestro/index.html');await page.waitForFunction(()=>document.querySelector('#scr button'),{timeout:60000});
 console.log('carga ms',Date.now()-t0);
 if(vp.tag==='p')await page.screenshot({path:'t_title.png'});
 await page.click('text=Jugar solo');await page.waitForTimeout(200);
 await page.evaluate(()=>{startHeist('tienda');PAUSED=true;});
 await page.waitForTimeout(1500);await page.screenshot({path:`t_${vp.tag}_spawn.png`});
 await page.evaluate(()=>{const p=W.players[0];p.x=-2;p.z=2;p.weaponT=4;p.cw=3;p.in.sn++;for(let i=0;i<30;i++)stepWorld(W,.05);R.cx=p.x;R.cz=p.z;});
 await page.waitForTimeout(1200);await page.screenshot({path:`t_${vp.tag}_in.png`});
 await page.evaluate(()=>{const p=W.players[0];p.x=7.5;p.z=-2.5;W.vault.st='drilling';W.vault.p=.5;W.alarm=true;W.copsHere=true;R.cx=p.x;R.cz=p.z;});
 await page.waitForTimeout(1200);await page.screenshot({path:`t_${vp.tag}_vault.png`});
 console.log(vp.tag,errs.slice(0,5));
 await ctx.close();}
 await browser.close();})();
