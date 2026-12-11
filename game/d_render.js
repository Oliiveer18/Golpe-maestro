/* ================= RENDER 3D (estilo KK: soldados con esqueleto, PBR, sombras, cámara alta) ================= */
const R={ready:false,M:null,world:null,walls:[],doors:{},ents:{},fx:[],cones:{},camCones:[],pulse:0,shake:0,cx:0,cz:0,loot:{},cam:null,lootTop:null,idleV:null,copCars:[]};
const ESC=.72;
const col=h=>new THREE.Color(h);
const _mc={};
function matC(c,o){o=o||{};const k=c+JSON.stringify(o);if(!_mc[k]){const p=Object.assign({roughness:.82,metalness:0,envMapIntensity:.12},o);p.color=col(c);if(typeof p.emissive==='string')p.emissive=col(p.emissive);_mc[k]=new THREE.MeshStandardMaterial(p)}return _mc[k]}
const BOXG=new THREE.BoxGeometry(1,1,1),SPHG=new THREE.SphereGeometry(1,18,12),CYLG=new THREE.CylinderGeometry(1,1,1,20),PLANEG=new THREE.PlaneGeometry(1,1),TORG=new THREE.TorusGeometry(1,.14,10,24),ICOG=new THREE.IcosahedronGeometry(1,1);
function mk(geo,mat,x,y,z,sx,sy,sz,par,cs){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(cs!==false){m.castShadow=true;m.receiveShadow=true}if(par)par.add(m);return m}
const bxm=(w,h,d,c,x,y,z,par,o)=>mk(BOXG,matC(c,o),x,y,z,w,h,d,par);
function cvTex(w,h,draw,rep,nocol){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(!nocol)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
const noiseDots=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'0,0,0')+','+(Math.random()*a)+')';x.fillRect(Math.random()*w,Math.random()*h,2,2)}};
const tileTex=(rx,rz)=>cvTex(256,256,(x,w,h)=>{x.fillStyle='#b9c1d9';x.fillRect(0,0,w,h);x.fillStyle='#aeb6d0';x.fillRect(0,0,w/2,h/2);x.fillRect(w/2,h/2,w/2,h/2);x.strokeStyle='#8690b0';x.lineWidth=4;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();noiseDots(x,w,h,500,.05)},[rx,rz]);
const carpetTex=(rx,rz)=>cvTex(128,128,(x,w,h)=>{x.fillStyle='#59608c';x.fillRect(0,0,w,h);noiseDots(x,w,h,1500,.09);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(0,0,w/2,h/2);x.fillRect(w/2,h/2,w/2,h/2)},[rx,rz]);
const asphaltTex=(rx,rz)=>cvTex(256,256,(x,w,h)=>{x.fillStyle='#4a4f63';x.fillRect(0,0,w,h);noiseDots(x,w,h,2500,.12)},[rx,rz]);
const concreteTex=(rx,rz)=>cvTex(256,256,(x,w,h)=>{x.fillStyle='#b9bacb';x.fillRect(0,0,w,h);noiseDots(x,w,h,1200,.08);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=3;x.strokeRect(0,0,w,h)},[rx,rz]);
const grassTex=(rx,rz)=>cvTex(256,256,(x,w,h)=>{x.fillStyle='#456b4b';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){x.fillStyle=Math.random()<.5?'#3d6143':'#4e7753';x.fillRect(Math.random()*w,Math.random()*h,2,5)}},[rx,rz]);
const facadeTex=(base,lit)=>cvTex(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const on=Math.random()<lit;x.fillStyle=on?'#ffd98a':'#26304f';rr(x,i*64+14,j*64+12,36,40,5);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i*64+14,j*64+12,36,5)}x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,h-10,w,10)},[2.2,2]);
const signTex=(l1,l2,bg,fg)=>cvTex(512,192,(x,w,h)=>{x.fillStyle=bg;rr(x,8,8,w-16,h-16,34);x.fill();x.lineWidth=10;x.strokeStyle=fg;rr(x,8,8,w-16,h-16,34);x.stroke();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font='900 92px system-ui,Arial,sans-serif';x.fillText(l1,w/2,h*.4);x.font='800 46px system-ui,Arial,sans-serif';x.fillText(l2,w/2,h*.76)});
const awnTex=()=>cvTex(128,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#e8445a';x.fillRect(i*16,0,16,h)}});
const glowT=cvTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},null,true);
const coneAlpha=cvTex(4,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h)},null,true);
function glow(c,size,x,y,z,par,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op||1,fog:false}));s.scale.set(size,size,1);s.position.set(x,y,z);if(par)par.add(s);return s}
function loadModels(done){done()}
/* ---- iniciar GL ---- */
function initGL(){
 const canvas=$('c');
 R.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 GM_LIB.preUploadBones(R.renderer);R.renderer.shadowMap.enabled=true;R.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 R.scene=new THREE.Scene();R.scene.background=col('#1a2347');R.scene.fog=new THREE.Fog(col('#1a2347'),42,105);
 R.cam=new THREE.PerspectiveCamera(42,1,.5,220);
 const pm=new THREE.PMREMGenerator(R.renderer);R.envT=pm.fromScene(new GM_LIB.RoomEnvironment(),.04).texture;pm.dispose();R.scene.environment=R.envT;
 R.hemi=new THREE.HemisphereLight(col('#9db0f0'),col('#363a63'),.95);R.scene.add(R.hemi);
 R.sun=new THREE.DirectionalLight(col('#d3e0ff'),1.35);R.sun.castShadow=true;
 const sm=Math.min(innerWidth,innerHeight)<700?1536:2048;R.sun.shadow.mapSize.set(sm,sm);const sc=R.sun.shadow.camera;sc.left=-20;sc.right=20;sc.top=20;sc.bottom=-20;sc.near=1;sc.far=90;R.sun.shadow.bias=-.0006;R.sun.shadow.normalBias=.04;
 R.scene.add(R.sun,R.sun.target);
 R.alarmL=new THREE.PointLight(col('#ff2a2a'),0,24,1.6);R.scene.add(R.alarmL);
 const rs=()=>{const w=innerWidth,h=innerHeight;R.renderer.setSize(w,h,false);R.cam.aspect=w/h;R.cam.fov=w/h<1?58:38;R.cam.updateProjectionMatrix()};
 addEventListener('resize',rs);rs();R.ready=true}
const _pv=new THREE.Vector3();
R.toNDC=(x,y,z)=>{_pv.set(x,y*.75,z).project(R.cam);return{x:_pv.x,y:_pv.y,b:_pv.z>1}};
function makeCone(range,half,colr,op){
 const N=18,pos=[0,0,0],uv=[.5,0],idx=[];
 for(let i=0;i<=N;i++){const a=-half+2*half*i/N;pos.push(Math.sin(a)*range,0,Math.cos(a)*range);uv.push(i/N,1);if(i>0)idx.push(0,i,i+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col(colr),alphaMap:coneAlpha,transparent:true,opacity:op||.55,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.y=.06;m.renderOrder=2;return m}
/* ---- personas: el soldado con huesos de Costa Muerta (createSoldier) ---- */
const CIV_UNI=['#c9873a','#4b86b8','#b8567a','#5e9b62','#c9c9d6','#c46a4a','#7e6bc4','#cdb24a'],CIV_PAN=['#3d4658','#55627f','#6b5a45'],CIV_HAIR=['#2b1d15','#8a6a2a','#161616','#6b3a1d','#bdbdbd'],SKIN=['#d99a6c','#c98a5c','#e8b48a','#8d5a3b'];
function hashS(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
function colorFor(kind,e){
 const h=hashS(e.id),skin=SKIN[h%4];
 if(kind==='p')return e.idx===0?{shirt:'#2b2b33',vest:'#8f2b30',pants:'#22232a',cap:'#15151a',mask:'#1a1a1f',skin}:{shirt:'#2b303d',vest:'#2a5fb8',pants:'#22232a',cap:'#15151a',mask:'#1a1a1f',skin};
 if(kind==='g')return{shirt:'#3f5aa6',vest:'#222c55',pants:'#2a3358',cap:'#1b2340',mask:'#3f5aa6',skin};
 if(kind==='k')return{shirt:'#1d2c5e',vest:'#10173a',pants:'#151b3a',cap:'#0b0f26',mask:'#1d2c5e',skin};
 const u=CIV_UNI[h%8];return{shirt:u,vest:u,pants:CIV_PAN[h%3],cap:CIV_HAIR[h%5],mask:u,skin}}
const SC=.8;
function mkEntHuman(kind,e){
 const K=GM_LIB.createSoldier(R.envT,{c:colorFor(kind,e),q:kind==='c'?.7:1});
 K.root.traverse(o=>{if(o.isMesh&&!o.userData.lit){o.material.color.setScalar(1.35);o.material.envMapIntensity=.8}});
 if(kind==='c'){K.bones.gun&&K.bones.gun.scale.setScalar(.001);K.bones.mag&&K.bones.mag.scale.setScalar(.001)}
 const holder=new THREE.Group(),yaw=new THREE.Group();yaw.rotation.y=R.yawOff||0;yaw.add(K.root);K.root.scale.setScalar(SC);holder.add(yaw);
 return{obj:holder,K,yaw,px:0,pz:0,pr:0,sp:0,init:false,lie:0}}
function updHuman(m,e,kind,dt){
 const o=m.obj;o.position.set(e.x,0,e.z);o.rotation.y=e.ry;
 if(!m.init){m.px=e.x;m.pz=e.z;m.pr=e.ry;m._ox=e.x;m._oz=e.z;m.init=true}
 const sp=dt>0?Math.hypot(e.x-m.px,e.z-m.pz)/dt:0,turn=dt>0?angDiff(e.ry,m.pr)/dt:0;m.px=e.x;m.pz=e.z;m.pr=e.ry;m.sp=lerp(m.sp,Math.min(sp,8),.3);
 let lie=0,armed=false,crouch=false;
 if(kind==='p'){lie=e.down?-1:0;armed=!!(e.armed||e.weaponT>0);crouch=!!e.crouch}
 else if(kind==='g'){lie=e.st==='k'?-1:0;armed=e.st==='a'}
 else if(kind==='k'){armed=true}
 else{lie=e.st==='p'?1:0;crouch=e.st==='s'}
 m.lie=lerp(m.lie,lie,Math.min(1,dt*9));
 const vx=dt>0?(e.x-m._ox)/dt:0,vz=dt>0?(e.z-m._oz)/dt:0;m._ox=e.x;m._oz=e.z;
 const rel=m.sp>.4?angDiff(Math.atan2(vx,vz),e.ry):0;
 m.K.update(dt,m.sp/SC,clamp(turn,-8,8),{crouch,aim:armed,dir:m.dirS=lerpAng(m.dirS||0,rel,Math.min(1,dt*10))});
 m.yaw.rotation.x=m.lie*PI/2;m.yaw.position.y=Math.abs(m.lie)*.26}
/* ---- botín ---- */
function lootMesh(type){
 const g=new THREE.Group();
 if(type==='register'){mk(BOXG,matC('#aab4d8'),0,.14,0,.52,.28,.4,g);mk(BOXG,matC('#20243a',{emissive:'#1b8a56'}),0,.4,-.1,.34,.2,.05,g);mk(BOXG,matC('#ffffff'),0,.3,.12,.4,.04,.16,g)}
 else if(type==='carton'){mk(BOXG,matC('#e8b94a'),0,.14,0,.5,.28,.34,g);mk(BOXG,matC('#d63b5f'),0,.29,0,.5,.03,.1,g)}
 else if(type==='watch'){mk(CYLG,matC('#ffd166',{metalness:.6,roughness:.3}),0,.1,0,.16,.05,.16,g);mk(CYLG,matC('#222'),0,.13,0,.1,.03,.1,g)}
 else if(type==='jewel'){mk(new THREE.OctahedronGeometry(1),matC('#7de0ff',{emissive:'#2a7a99',roughness:.15,metalness:.2}),0,.2,0,.17,.2,.17,g)}
 else if(type==='gold'){mk(BOXG,matC('#ffcc33',{emissive:'#5a3d00',metalness:.8,roughness:.25}),0,.1,0,.55,.2,.3,g)}
 else if(type==='cash'){mk(SPHG,matC('#2e9e5c'),0,.22,0,.3,.24,.24,g);mk(BOXG,matC('#1b5f36'),0,.45,0,.22,.04,.06,g)}
 else{mk(BOXG,matC('#6dcf7d'),0,.1,0,.5,.2,.4,g)}
 glow('#ffe066',1.6,0,.5,0,g,.6);
 return g}
/* ---- escena de la tienda ---- */
function plane(w,d,c,x,y,z,par,tex){const m=new THREE.Mesh(PLANEG,tex?new THREE.MeshStandardMaterial({map:tex,roughness:.9}):matC(c));m.rotation.x=-PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);m.receiveShadow=true;par.add(m);return m}
function lampPost(g,x,z,sx){mk(CYLG,matC('#8d93a8',{metalness:.5}),x,1.7,z,.07,3.4,.07,g);mk(BOXG,matC('#8d93a8',{metalness:.5}),x,3.4,z+sx*.4,.09,.09,.9,g);mk(BOXG,matC('#fff3c4',{emissive:'#ffcf6b',emissiveIntensity:1.4}),x,3.33,z+sx*.82,.34,.07,.22,g,false);glow('#ffcf6b',3.6,x,3.25,z+sx*.82,g,.9);
 const p=plane(9,9,'#fff',x,.03,z+sx*.82,g);p.material=new THREE.MeshBasicMaterial({map:glowT,color:col('#ffb84d'),transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});p.castShadow=false;p.receiveShadow=false}
function treeAt(g,x,z,s){mk(CYLG,matC('#5a4130'),x,s*.9,z,.16*s,1.8*s,.16*s,g);const m=matC('#3c8a55',{roughness:.95});for(const [dx,dy,dz,r] of[[0,2.4,0,1],[.5,2,.2,.75],[-.45,2.1,-.2,.8],[.05,3,.1,.7]])mk(ICOG,m,x+dx*s,dy*s,z+dz*s,r*s,r*s*.9,r*s,g)}
function carMesh(g,x,z,ry,c,police){
 const car=new THREE.Group();car.position.set(x,0,z);car.rotation.y=ry;g.add(car);
 mk(BOXG,matC(c,{roughness:.35,metalness:.35}),0,.62,0,2.1,.5,4.4,car);mk(BOXG,matC(c,{roughness:.35,metalness:.35}),0,1.08,-.2,1.8,.5,2.4,car);
 mk(BOXG,matC('#9fd0ee',{roughness:.1,metalness:.5}),0,1.1,-.2,1.84,.38,2.1,car,false);mk(BOXG,matC('#9fd0ee',{roughness:.1,metalness:.5}),0,1.1,-.2,1.5,.38,2.5,car,false);
 for(const sx of[-1,1])for(const sz of[-1.4,1.4])mk(CYLG,matC('#15161b'),sx*1.05,.38,sz,.38,.28,.38,car).rotation.z=PI/2;
 for(const sx of[-.7,.7]){mk(BOXG,matC('#fff7c8',{emissive:'#fff0a0',emissiveIntensity:.9}),sx,.7,2.22,.38,.18,.05,car,false);mk(BOXG,matC('#ff3030',{emissive:'#ff2020',emissiveIntensity:.6}),sx,.7,-2.22,.38,.18,.05,car,false)}
 if(police){mk(BOXG,matC('#ffffff'),0,.63,0,2.12,.2,2.0,car);const l1=glow('#ff2a3a',3,-.45,1.5,-.2,car,1),l2=glow('#2a6bff',3,.45,1.5,-.2,car,1);mk(BOXG,matC('#ff2a3a',{emissive:'#ff2a3a'}),-.45,1.4,-.2,.5,.12,.3,car,false);mk(BOXG,matC('#2a6bff',{emissive:'#2a6bff'}),.45,1.4,-.2,.5,.12,.3,car,false);return{car,l1,l2}}
 return{car}}
function vanMesh(g,cx,cz){
 const v=new THREE.Group();v.position.set(cx,0,cz);g.add(v);
 mk(BOXG,matC('#f2f4fb',{roughness:.4,metalness:.2}),-.5,1.45,0,3.9,2,2.1,v);mk(BOXG,matC('#f2f4fb',{roughness:.4,metalness:.2}),2,.95,0,1.2,1,2.1,v);
 mk(BOXG,matC('#9fd0ee',{roughness:.1,metalness:.5}),2.62,1.3,0,.06,.55,1.7,v,false);mk(BOXG,matC('#ffb020'),-.5,1.4,1.06,3.4,.4,.04,v,false);mk(BOXG,matC('#ffb020'),-.5,1.4,-1.06,3.4,.4,.04,v,false);
 for(const sx of[-1.4,1.8])for(const sz of[-1,1])mk(CYLG,matC('#15161b'),sx,.4,sz*1.0,.42,.3,.42,v).rotation.x=PI/2;
 for(const sz of[-.7,.7])mk(BOXG,matC('#fff7c8',{emissive:'#fff0a0',emissiveIntensity:.9}),2.63,.7,sz,.05,.2,.35,v,false);
 glow('#fff3b0',2.4,3,.7,0,v,.45);return v}
function envTienda(g,M){
 plane(240,240,'#fff',0,-.05,0,g,grassTex(60,60));
 plane(240,1.5,'#fff',0,0,7.75,g,concreteTex(60,.4));
 plane(240,10.6,'#fff',0,0,13.7,g,asphaltTex(60,2.5));
 plane(240,1.6,'#fff',0,0,19.8,g,concreteTex(60,.4));
 for(let x=-60;x<60;x+=4.4)bxm(2.2,.02,.16,'#ffe08a',x,.03,13.7,g);
 for(let i=0;i<7;i++)bxm(.45,.02,8.2,'#f0f0f0',17+i*.85,.03,13.6,g);
 for(const x of[-15.6,-9,9,15.6])bxm(.08,.02,3.6,'#cfd2e0',x,.03,16.4,g);
 plane(26,20,'#d4d6e2',0,-.01,-1,g);
 plane(20,14,'#fff',0,.02,0,g,tileTex(10,7));
 plane(6,6,'#fff',7,.03,-4,g,carpetTex(3,3));
 const bld=(x,z,w,d,h,base,lit)=>{const f=facadeTex(base,lit);f.repeat.set(w/4,h/3.5);const fm=new THREE.MeshStandardMaterial({map:f,roughness:.9}),rm=matC('#2c3350'),b=new THREE.Mesh(BOXG,[fm,fm,rm,rm,fm,fm]);b.scale.set(w,h,d);b.position.set(x,h/2,z);b.castShadow=b.receiveShadow=true;g.add(b);bxm(w+.3,.35,d+.3,'#222a45',x,h+.1,z,g)};
 bld(-17,-2,11,9,8,'#7f6b8f',.35);bld(17,-3,11,9,9,'#5d7d95',.3);bld(-9,-15.5,13,9,10,'#8a7466',.4);bld(8,-15.5,13,9,9,'#657f77',.35);bld(-27,-14,12,10,11,'#6b6f8f',.3);bld(26,-14,12,10,10,'#8f6b6b',.3);bld(-27,6,9,9,8,'#7a8a6a',.25);bld(28,6,9,9,7,'#6a7a9a',.25);
 [[-14,7.8],[14,7.8],[-30,8],[30,8],[-20,19.8],[16,19.8]].forEach((a,i)=>treeAt(g,a[0],a[1],1+.15*(i%3)));
 [[-28,-2],[29,-4],[-18,-22],[18,-22]].forEach(a=>treeAt(g,a[0],a[1],1.3));
 lampPost(g,-13,7.7,1);lampPost(g,13,7.7,1);lampPost(g,-26,7.7,1);lampPost(g,26,7.7,1);lampPost(g,-6,19.9,-1);lampPost(g,8,19.9,-1);
 carMesh(g,-11.7,13.1,PI/2,'#b8353a');carMesh(g,12.5,14.9,-PI/2,'#6a52c8');carMesh(g,-20,16.4,PI/2,'#3a7ac0');
 vanMesh(g,0,10.5);
 const awm=new THREE.MeshStandardMaterial({map:awnTex(),roughness:.9,transparent:true});const aw=mk(BOXG,awm,0,3.05,8,6.4,.12,1.9,g);aw.rotation.x=.28;
 R.walls.push({b:[-3.2,7,3.2,9],h:3.3,mats:[awm],op:1});
 for(const x of[-3.3,3.3]){mk(CYLG,matC('#8d93a8',{metalness:.5}),x,1.4,8.7,.05,2.8,.05,g);bxm(1,.5,.5,'#a77a52',x*1.55,.25,8.2,g);mk(SPHG,matC('#3fae6e',{roughness:.95}),x*1.55,.75,8.2,.5,.42,.4,g)}
 const sgM=new THREE.MeshBasicMaterial({map:signTex('24H','TIENDA','#1d2a6b','#ffe27a'),transparent:true});const sgp=new THREE.Mesh(PLANEG,sgM);sgp.scale.set(5,1.55,1);sgp.position.set(0,3.9,7.15);g.add(sgp);glow('#ffd36b',9,0,3.9,7.9,g,.35);
 R.walls.push({b:[-2.6,6.8,2.6,7.3],h:4.8,mats:[sgM],op:1});
 bxm(2.4,.12,.6,'#9a7048',8,.5,8.2,g);bxm(.1,.5,.5,'#5d4630',7,.25,8.2,g);bxm(.1,.5,.5,'#5d4630',9,.25,8.2,g);mk(CYLG,matC('#566086'),-7.5,.45,8.1,.28,.9,.28,g);
 R.ptl=[[-5,3,-1],[5,3,1],[0,3,-5],[7,2.8,-4]].map(a=>{const l=new THREE.PointLight(col('#eaf1ff'),22,17,1.6);l.position.set(a[0],a[1],a[2]);g.add(l);return l});
 for(const a of[[-5,-1],[5,1],[0,-5],[-5,4.5],[5,-4.5]])bxm(1.8,.04,.4,'#ffffff',a[0],3.15,a[1],g,{emissive:'#ffffff',emissiveIntensity:.8});
 const post=(x,y,z,ry,t,bg)=>{const m=new THREE.Mesh(PLANEG,new THREE.MeshStandardMaterial({map:cvTex(128,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='900 28px system-ui,Arial';c.fillText(t[0],w/2,52);c.font='900 50px system-ui,Arial';c.fillText(t[1],w/2,110);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)}),roughness:.8}));m.scale.set(1.1,1.4,1);m.position.set(x,y,z);m.rotation.y=ry;g.add(m)};
 post(-9.84,1.9,-1.5,PI/2,['OFERTA','2x1'],'#d63b5f');post(-9.84,1.9,3.2,PI/2,['NUEVO','NEW'],'#6c52e0');post(1.8,1.9,-6.84,0,['ABIERTO','24H'],'#0891b2');
 mk(BOXG,new THREE.MeshBasicMaterial({map:signTex('OPEN','siempre','#ff3b6e','#fff')}),-1,2.4,-6.86,3,.7,.06,g,false)}
/* ---- mapa ---- */
function buildScene(M){
 if(R.world)R.scene.remove(R.world);
 const g=new THREE.Group();R.world=g;R.scene.add(g);R.M=M;
 R.walls=[];R.doors={};R.ents={p:{},g:{},k:{},c:{},l:{}};R.fx=[];R.cones={};R.camCones=[];R.copCars=[];R.cx=M.spawn[0][0];R.cz=M.spawn[0][1];
 if(M.id==='tienda')envTienda(g,M);else for(const r of M.gr)plane(r[2]-r[0],r[3]-r[1],r[4],(r[0]+r[2])/2,r[5],(r[1]+r[3])/2,g);
 const PAL=['#e24a4a','#e8b83c','#3aa7d6','#5fc474','#e87fb0','#8a74e0','#e8883a'];
 R.lootTop=(x,z)=>{for(const w of M.walls){const b=w.b;if(x>b[0]-.1&&x<b[2]+.1&&z>b[1]-.1&&z<b[3]+.1){if(w.k==='shelf')return 1.5;if(w.k==='counter')return 1.08}}return 0};
 for(const w of M.walls){
  const b=w.b,W=b[2]-b[0],D=b[3]-b[1],cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2;
  if(w.t==='van'||w.t==='car')continue;
  if(w.k==='shelf'){
   const L=W>D,grp=new THREE.Group();grp.position.set(cx,0,cz);if(!L)grp.rotation.y=PI/2;g.add(grp);const l=L?W:D,d=L?D:W;
   bxm(l,.1,d,'#aab2cc',0,.05,0,grp);
   for(const sx of[-1,1])bxm(.06,1.5,d,'#b8bfd6',sx*(l/2-.03),.75,0,grp);
   bxm(l,1.5,.04,'#c8cfe2',0,.75,0,grp);
   const levels=[.12,.54,.96,1.38];
   for(const y of levels)bxm(l-.1,.04,d*.96,'#e6e9f4',0,y,0,grp);
   bxm(l+.04,.16,d+.04,'#2c4a9a',0,1.58,0,grp);
   const cols=Math.floor((l-.3)/.24),n=cols*3*2,inst=new THREE.InstancedMesh(BOXG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),n);inst.castShadow=true;let k=0;
   const dm=new THREE.Object3D(),cc=new THREE.Color();
   for(let r=0;r<3;r++)for(const side of[-1,1])for(let c=0;c<cols;c++){const h=.22+Math.random()*.16;dm.position.set(-l/2+.3+c*.24,levels[r]+.02+h/2,side*d*.22);dm.scale.set(.19,h,d*.34);dm.updateMatrix();inst.setMatrixAt(k,dm.matrix);cc.set(PAL[(Math.random()*7)|0]);inst.setColorAt(k,cc);k++}
   inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;grp.add(inst);continue}
  if(w.k==='counter'){
   const grp=new THREE.Group();grp.position.set(cx,0,cz);g.add(grp);
   bxm(W,1.0,D,'#f3f5fb',0,.5,0,grp);bxm(W-.2,.7,.06,'#4fb3ad',0,.5,D/2+.01,grp);bxm(W+.16,.07,D+.16,'#40466e',0,1.04,0,grp,{roughness:.4,metalness:.2});
   bxm(1.6,.03,D*.5,'#1d2030',-W/2+1.2,1.09,0,grp,{roughness:.7});
   for(let i=0;i<3;i++)mk(SPHG,matC(['#e8527c','#e8b83c','#5fc474'][i]),-W/2+.5+i*.22,1.2,D/2-.2,.1,.1,.1,grp);bxm(.34,.22,.04,'#222638',W/2-.7,1.2,-.2,grp,{emissive:'#1f6f4a',emissiveIntensity:.4});continue}
  if(w.k==='fridge'){
   const grp=new THREE.Group();grp.position.set(cx,0,cz);g.add(grp);
   bxm(W,2.1,D,'#e9edf8',0,1.05,0,grp);bxm(W-.16,1.7,.05,'#bdeeff',0,1.0,D/2+.02,grp,{emissive:'#58c7e8',emissiveIntensity:.6,roughness:.1,metalness:.2});
   const n=14,inst=new THREE.InstancedMesh(CYLG,new THREE.MeshStandardMaterial({color:0xffffff}),n*3);let k=0;const dm=new THREE.Object3D(),cc=new THREE.Color();
   for(let r=0;r<3;r++)for(let c=0;c<n;c++){dm.position.set(-W/2+.3+c*((W-.6)/(n-1)),.55+r*.45,D/2-.1);dm.scale.set(.06,.28,.06);dm.updateMatrix();inst.setMatrixAt(k,dm.matrix);cc.set(PAL[(Math.random()*7)|0]);inst.setColorAt(k,cc);k++}
   inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;grp.add(inst);glow('#8ee8ff',W*1.1,0,1.1,D/2+.4,grp,.28);continue}
  if(w.k==='crate'){bxm(W,1.0,D,'#c99a60',cx,.5,cz,g,{roughness:.9});bxm(W*.9,.05,D*.2,'#e8c995',cx,1.01,cz,g);if(W>1)bxm(W*.7,.7,D*.7,'#b98a52',cx,1.35,cz,g);continue}
  if(w.t==='safe'){
   const grp=new THREE.Group();grp.position.set(cx,0,cz);g.add(grp);
   bxm(W,1.5,D,'#5b6690',0,.75,0,grp,{metalness:.7,roughness:.35});bxm(W*.84,1.2,.08,'#8c98c8',0,.78,D/2+.03,grp,{metalness:.7,roughness:.3});
   const wh=new THREE.Mesh(TORG,matC('#ffcf5a',{metalness:.8,roughness:.3}));wh.scale.set(.2,.2,.2);wh.position.set(0,.8,D/2+.1);wh.castShadow=true;grp.add(wh);bxm(.05,.34,.05,'#ffcf5a',0,.8,D/2+.1,grp,{metalness:.8});continue}
  if(w.t==='w'||w.t==='door'){
   const h=w.t==='door'?3:3.2,isD=w.t==='door',ext=b[1]>6.5&&b[1]<7.5;
   const mc=isD?(w.id==='vault'?'#8a93b8':'#b5834f'):(ext?'#d9cdb8':'#c7cde2');
   const m1=matC(mc,{roughness:.9}).clone(),m2=matC('#3e4670').clone(),m3=matC('#566086').clone();
   [m1,m2,m3].forEach(m=>m.transparent=true);
   const grp=new THREE.Group();g.add(grp);
   mk(BOXG,m1,cx,h/2,cz,W,h,D,grp);mk(BOXG,m2,cx,h+.07,cz,W+.1,.14,D+.12,grp);if(!isD)mk(BOXG,m3,cx,.15,cz,W+.05,.3,D+.07,grp);
   if(isD){bxm(.1,.1,.35,'#ffd166',cx+(W>D?.45:0),1.1,cz,grp,{metalness:.6});R.doors[w.id]=grp}
   R.walls.push({b:w.b,h:h+.2,mats:[m1,m2,m3],op:1});continue}
  bxm(W,1.1,D,w.col||(w.t==='glass'?'#a8dcf2':'#8f9aa8'),cx,.55,cz,g,w.t==='glass'?{transparent:true,opacity:.5}:null)}
 const vt=M.vault;
 if(vt){const dr=new THREE.Group();dr.position.set(vt.x,0,vt.z);g.add(dr);bxm(.8,.6,.5,'#f0a010',0,.9,0,dr,{metalness:.4});const bit=new THREE.Mesh(CYLG,matC('#dfe3f0',{metalness:.9,roughness:.25}));bit.rotation.x=PI/2;bit.scale.set(.1,.8,.1);bit.position.set(0,.9,-.55);dr.add(bit);
  const led=bxm(.16,.16,.16,'#33ff66',0,1.3,0,dr,{emissive:'#33ff66'});R.drill={g:dr,led,bit,spark:glow('#ffd36b',1.3,0,.9,-.95,dr,.9)};dr.visible=false;
  const pb=bxm(1.5,.16,.06,'#111',vt.x,2.7,vt.z,g);const pf=bxm(1.44,.1,.08,'#ffb020',vt.x,2.7,vt.z,g,{emissive:'#ffb020'});R.pbar={bg:pb,fg:pf,x:vt.x,z:vt.z};pb.visible=pf.visible=false}
 if(M.breaker){const bb=new THREE.Group();bb.position.set(M.breaker[0]+.1,1.5,M.breaker[1]);g.add(bb);bxm(.25,.9,.6,'#3f6ee0',0,0,0,bb,{metalness:.4});bxm(.05,.5,.4,'#1b2a6b',.14,.05,0,bb);bxm(.06,.3,.12,'#ffd166',.16,.05,0,bb,{emissive:'#ffd166'});R.breaker=bb}
 M.cams.forEach(c=>{bxm(.32,.28,.42,'#2a2f4a',c.x,2.8,c.z,g);bxm(.08,.08,.08,'#ff3030',c.x,2.8,c.z,g,{emissive:'#ff3030'});const cone=makeCone(11,.5,'#ff5a5a',.42);cone.position.set(c.x,.06,c.z);g.add(cone);R.camCones.push(cone)});
 const ring=new THREE.Mesh(new THREE.RingGeometry(4.7,5.1,56),new THREE.MeshBasicMaterial({color:col('#ffd166'),transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.set(M.van[0],.06,M.van[1]);g.add(ring);R.vanRing=ring;
 M.guards.forEach((_,i)=>{const c=makeCone(9.5,.62,'#6dff9a',.6);g.add(c);R.cones['g'+i]=c});
 (M.copSpawns||[]).slice(0,2).forEach((sp,i)=>{const o=carMesh(g,sp[0]*.55+(i?-3:3),sp[1]+(i?2:-1),i?-PI/2:PI/2,'#f4f6ff',true);o.car.visible=false;R.copCars.push(o)});
 R.shake=0;if(!R.idleV||R.idleV.map!==M)R.idleV=newView(M)}
function fxShot(x,z,tx,tz,who){
 const d=Math.hypot(tx-x,tz-z);if(d<.1)return;
 const m=new THREE.Mesh(BOXG,new THREE.MeshBasicMaterial({color:who==='p'?0xfff2a0:0xff9a7a,fog:false}));
 m.scale.set(.06,.06,d);m.position.set((x+tx)/2,1.25,(z+tz)/2);m.rotation.y=Math.atan2(tx-x,tz-z);R.world.add(m);R.fx.push({m,life:.07});
 const a=Math.atan2(tx-x,tz-z),f=glow(who==='p'?'#ffe27a':'#ff9a7a',1.5,x+Math.sin(a)*.8,1.25,z+Math.cos(a)*.8,R.world,1);R.fx.push({m:f,life:.06});
 const h=glow('#ffffff',1,tx,1.0,tz,R.world,1);R.fx.push({m:h,life:.08})}
function fxRing(x,z){
 const m=new THREE.Mesh(new THREE.RingGeometry(.92,1,44),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,fog:false}));
 m.rotation.x=-PI/2;m.position.set(x,.1,z);R.world.add(m);R.fx.push({m,life:.55,ring:true,t:.55})}
function syncPool(list,pool,kind,dt){
 const seen={};
 for(const e of list){seen[e.id]=1;let m=pool[e.id];if(!m){m=pool[e.id]=mkEntHuman(kind,e);R.world.add(m.obj)}updHuman(m,e,kind,dt)}
 for(const id in pool)if(!seen[id]){R.world.remove(pool[id].obj);delete pool[id]}}
function renderFrame(dt){
 if(!R.ready||!R.world)return;
 const idle=!V,v=V||R.idleV;if(!v)return;
 const M=v.map,T=(v.t||0)+R.pulse;
 syncPool(v.players,R.ents.p,'p',dt);syncPool(v.guards,R.ents.g,'g',dt);syncPool(v.civs,R.ents.c,'c',dt);syncPool(v.cops,R.ents.k,'k',dt);
 v.loot.forEach((l,i)=>{let m=R.ents.l[l.id];if(!m){m=R.ents.l[l.id]=lootMesh(l.type);m.userData.y0=R.lootTop(l.x,l.z);m.position.set(l.x,m.userData.y0,l.z);R.world.add(m)}
  m.visible=!!l.av;if(l.av){m.rotation.y=T*1.6+i;m.position.y=m.userData.y0+Math.sin(T*2.4+i)*.05}});
 v.guards.forEach((g,i)=>{const c=R.cones['g'+i];if(!c)return;c.visible=g.st!=='k';c.position.set(g.x,.06,g.z);c.rotation.y=g.ry;
  const mt=clamp(g.meter||0,0,1),a=g.st==='a';c.material.color.copy(col(a?'#ff4040':mt>.25?'#ffd23f':'#6dff9a'));c.material.opacity=a?.7:.45+.25*mt});
 R.camCones.forEach((c,i)=>{const cm=M.cams[i];c.visible=!v.breaker;c.rotation.y=Math.atan2(cm.tx-cm.x,cm.tz-cm.z)+Math.sin(T*.7+i*1.7)*cm.sw});
 for(const id in R.doors)R.doors[id].visible=!v.doors[id];
 if(R.drill){const st=v.vault.st;R.drill.g.visible=st!=='locked';R.drill.led.material=matC(st==='jam'?'#ff3030':'#33ff66',{emissive:st==='jam'?'#ff3030':'#33ff66'});R.drill.bit.rotation.z=T*30;R.drill.spark.visible=st==='drilling'&&Math.sin(T*40)>-.3;
  const sh=st==='drilling'||st==='jam';R.pbar.bg.visible=R.pbar.fg.visible=sh;if(sh){const p=v.vault.p;R.pbar.fg.scale.x=Math.max(.01,1.44*p);R.pbar.fg.position.x=R.pbar.x-.72*(1-p)}}
 const dark=v.breaker?.35:1;R.hemi.intensity=.95*(v.breaker?.7:1);if(R.ptl)R.ptl.forEach(l=>l.intensity=22*dark);
 R.alarmL.intensity=v.alarm?(40+40*Math.sin(R.pulse*8)):0;
 R.copCars.forEach(c=>{c.car.visible=!!v.copsHere;if(v.copsHere&&c.l1){const f=Math.sin(R.pulse*10)>0;c.l1.visible=f;c.l2.visible=!f}});
 R.pulse+=dt;R.vanRing.scale.setScalar(1+Math.sin(R.pulse*3)*.02);R.vanRing.material.opacity=.35+.2*Math.sin(R.pulse*3);
 for(let i=R.fx.length-1;i>=0;i--){const f=R.fx[i];f.life-=dt;if(f.ring){const k=1-f.life/f.t;f.m.scale.setScalar(1+k*12);f.m.material.opacity=.8*(1-k)}if(f.life<=0){R.world.remove(f.m);R.fx.splice(i,1)}}
 const me=idle?null:(v.players[NET.myIdx]||v.players[0]);
 if(idle){R.cx=Math.sin(R.pulse*.2)*6;R.cz=Math.sin(R.pulse*.13)*2}
 else if(me){R.cx=lerp(R.cx,me.x,Math.min(1,dt*7));R.cz=lerp(R.cz,me.z,Math.min(1,dt*7))}
 if(!R.aimL){R.aimL=new THREE.Mesh(BOXG,new THREE.MeshBasicMaterial({color:col('#ff4a5a'),transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));R.aimL.scale.set(.035,.02,1);R.aimL.renderOrder=3;R.world.add(R.aimL)}
 if(R.aimL.parent!==R.world)R.world.add(R.aimL);
 const showAim=!idle&&me&&!me.down&&IN.aimOn;R.aimL.visible=!!showAim;
 if(showAim){let L=9;const dx=Math.sin(me.ry),dz=Math.cos(me.ry);for(const w of M.walls){if(w.t==='low'||w.t==='glass'||w.t==='car')continue;const t=segBox(me.x,me.z,me.x+dx*L,me.z+dz*L,w.b);if(t>=0&&t*L<L)L=t*L}
  R.aimL.scale.z=L;R.aimL.position.set(me.x+dx*(L/2+.5),1.15,me.z+dz*(L/2+.5));R.aimL.rotation.y=me.ry;R.aimL.scale.z=Math.max(.2,L-.5)}
 R.shake=Math.max(0,R.shake-dt*2.5);const sk=R.shake*.3;
 const pitch=1.08,D=R.cam.aspect<1?15:13.5;
 const cpx=R.cx+(Math.random()-.5)*sk,cpy=D*Math.sin(pitch)+1+(Math.random()-.5)*sk,cpz=R.cz+D*Math.cos(pitch);
 R.cam.position.set(cpx,cpy,cpz);R.cam.lookAt(R.cx,.4,R.cz-1.2);
 R.sun.position.set(R.cx-10,26,R.cz+12);R.sun.target.position.set(R.cx,0,R.cz);
 const tx=me?me.x:R.cx,tz=me?me.z:R.cz;
 for(const w of R.walls){
  const bb=[w.b[0]-.25,w.b[1]-.25,w.b[2]+.25,w.b[3]+.25],t=segBox(cpx,cpz,tx,tz,bb);let occ=false;
  if(t>=0){const y=cpy+(1-cpy)*t;occ=y<w.h+.4}
  w.op=lerp(w.op,occ?.1:1,Math.min(1,dt*10));for(const m of w.mats)m.opacity=w.op}
 R.renderer.render(R.scene,R.cam)}
