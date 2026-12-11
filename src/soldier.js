import {shadowLod} from './shadowlod.js';
import {vcache} from './vcache.js';
import * as THREE from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {weld} from './weld.js';
import {surface,SK} from './surf.js';
const TEXC=new Map();
// o.q: nivel de segmentos (los acompañantes usan menos) · o.c: colores de uniforme, piel y gorra
export function createSoldier(envMap,o={}){
const Q=o.q??1,C=o.c||{},SG=(n,m=5)=>Math.max(m,Math.round(n*Q));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let sd=3;const rand=()=>(sd=sd*16807%2147483647)/2147483647;
function noiseTex(base,amp,n=900,weave=true){const key=base+amp+n+weave;if(TEXC.has(key))return TEXC.get(key);const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<n;i++){const l=rand()>.5?255:0;g.fillStyle=`rgba(${l},${l},${l},${rand()*amp})`;const r=1+rand()*(rand()>.97?14:2.5);g.beginPath();g.arc(rand()*256,rand()*256,r,0,7);g.fill()}
 if(weave){g.fillStyle='rgba(0,0,0,.09)';for(let i=0;i<256;i+=4){g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);TEXC.set(key,t);return t}
const M=(c,r=.8,m=0,a=.08,w=true)=>{const k=new THREE.MeshStandardMaterial({map:o.flat?null:noiseTex(c,a*.6,900,w),roughness:r,metalness:m,envMapIntensity:.45});k.userData.base=c;return k};
const shirt=M(C.shirt||'#41414a',.9),pants=M(C.pants||'#5a5650',.92),vest=M(C.vest||'#3a3933',.85),strap=M('#4a4434',.85),olive=M(C.olive||'#585640',.6,.1,.1,false),grey=M('#4c4b4d',.75),mask=M(C.mask||'#35353a',.9),capm=M(C.cap||'#3c3a37',.9),patch=M('#8a704a',.85),
 skin=M(C.skin||'#d99a6c',.55,0,.025,false),boot=M('#3b332d',.55,0,.12,false),sole=M('#26221f',.8,0,.1,false),pad=M('#47444a',.5,.15,.12,false),gun=M('#242428',.42,.65,.06,false),black=M('#151414',.6,0,.04,false);
for(const[m_,k_]of[[shirt,'cloth'],[pants,'cloth'],[vest,'cloth'],[strap,'cloth'],[grey,'cloth'],[mask,'cloth'],[capm,'cloth'],[patch,'cloth'],[skin,'skin'],[boot,'leather'],[sole,'rubber'],[pad,'rubber'],[black,'rubber'],[olive,'paint'],[gun,'metal']])m_.userData.kind=k_;
const g=new THREE.Group();
let cur='chest';const BD=n=>{cur=n};
function add(geo,m,p=[0,0,0],rot=[0,0,0],s=[1,1,1],par=g){const o=new THREE.Mesh(geo,m);o.position.set(...p);o.rotation.set(...rot);o.scale.set(...s);o.castShadow=o.receiveShadow=true;o.userData.bind=cur;par.add(o);return o}
const box=(w,h,d,m,p,r,rad=.025,par)=>add(new RB(w,h,d,Q<.7?1:2,Math.min(rad,w/2.1,h/2.1,d/2.1)),m,p,r,[1,1,1],par);
const sph=(r,m,p,s,rot,par)=>add(new THREE.SphereGeometry(r,SG(r>.2?40:r>.07?24:r>.03?14:8,6),SG(r>.2?28:r>.07?18:r>.03?10:6,4)),m,p,rot,s,par);
const cyl=(a,b,h,m,p,r,s,par)=>add(new THREE.CylinderGeometry(a,b,h,SG(a>.08?24:12,6)),m,p,r,s,par);
const tube=(pts,r,m,par=g)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),SG(24,8),r,SG(r>.025?8:6,3)),m,[0,0,0],[0,0,0],[1,1,1],par);
// extremidad con grosor variable y arrugas
function limb(pts,rads,m,wr=.0,par=g){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),N=SG(rads[0]>.06?44:12,8),K=SG(rads[0]>.06?22:8,6),F=c.computeFrenetFrames(N),pos=[],uv=[],ix=[];
 for(let i=0;i<=N;i++){const t=i/N,f=t*(rads.length-1),j=Math.min(Math.floor(f),rads.length-2),u=f-j,r0=rads[j]+(rads[j+1]-rads[j])*u*u*(3-2*u),P=c.getPointAt(t);
  const end=Math.min(1,Math.min(t,1-t)/.05),rr=r0*(.8+.2*Math.sqrt(end));
  for(let k=0;k<=K;k++){const a=k/K*Math.PI*2,w=wr*(Math.sin(t*46+Math.sin(a*2)*2.4)*Math.max(0,Math.sin(t*13+a))+.5*Math.sin(t*23-a*3)),R=rr*(1+w);
   const q=P.clone().addScaledVector(F.normals[i],Math.cos(a)*R).addScaledVector(F.binormals[i],Math.sin(a)*R);pos.push(q.x,q.y,q.z);uv.push(k/K,t*2)}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
 sph(rads[0]*.78,m,pts[0],undefined,undefined,par);return add(G,m,[0,0,0],[0,0,0],[1,1,1],par)}
const pouch=(x,y,z,w,h,d,m=vest,ry=0)=>{const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=ry;g.add(p);box(w,h,d,m,[0,0,0],[0,0,0],.03,p);box(w*1.06,h*.28,d*1.12,m,[0,h*.38,.004],[0,0,0],.02,p);box(w*.2,h*.5,.015,black,[0,h*.16,d*.6],[0,0,0],.005,p);sph(.014,pad,[0,h*.28,d*.66],undefined,undefined,p)};
// PIERNAS Y BOTAS
for(const s of[-1,1]){BD('leg'+s);limb([[s*.13,1.28,0],[s*.2,1.0,.01],[s*.265,.7,.02],[s*.28,.5,0],[s*.29,.34,-.01]],[.19,.175,.145,.17,.11],pants,.045);
 // rodillera
 BD('shin'+s);
 const k=new THREE.Group();k.position.set(s*.275,.67,.135);k.rotation.y=s*.22;g.add(k);sph(.15,pad,[0,0,0],[1,1.28,.55],undefined,k);sph(.105,grey,[0,0,.06],[1,1.25,.45],undefined,k);for(const a of[-1,1])for(const b of[-1,1])sph(.014,black,[a*.085,b*.12,.07],undefined,undefined,k);
 for(const y of[.76,.58])cyl(.163,.163,.045,black,[s*(.275-(y-.67)*.25),y,.015]);
 BD('foot'+s);const b=new THREE.Group();b.position.set(s*.3,0,.02);b.rotation.y=s*.26;g.add(b);
 cyl(.12,.135,.27,boot,[0,.25,-.02],[0,0,0],[1,1,1.05],b);add(new THREE.TorusGeometry(.12,.025,SG(12,5),SG(32,10)),sole,[0,.385,-.02],[Math.PI/2,0,0],[1,1.05,1],b);
 box(.27,.15,.43,boot,[0,.13,.07],[0,0,0],.07,b);sph(.138,boot,[0,.11,.2],[1,.68,1.05],undefined,b);box(.31,.075,.5,sole,[0,.045,.085],[0,0,0],.035,b);
 box(.295,.03,.47,grey,[0,.092,.085],[0,0,0],.012,b);
 for(let i=0;i<4;i++){const y=.2+i*.05,z=.19-i*.038;tube([[-.07,y,z-.03],[0,y+.025,z+.005],[.07,y+.045,z-.04]],.011,black,b);tube([[.07,y,z-.03],[0,y+.025,z+.008],[-.07,y+.045,z-.04]],.011,black,b)}}
BD('hips');sph(.24,pants,[0,1.18,-.01],[1.12,.8,.82]);
// CINTURON Y PISTOLERA
cyl(.275,.27,.11,black,[0,1.33,0],[0,0,0],[1.04,1,.78]);box(.11,.085,.035,gun,[0,1.33,.215]);
for(const[x,z,ry]of[[-.2,.17,-.55],[.2,.17,.55],[.27,-.04,1.5],[-.1,-.22,3.1],[.12,-.22,3.1]])pouch(x,1.3,z,.11,.15,.07,vest,ry);
BD('thigh-1');pouch(-.39,1.03,.07,.15,.27,.11,vest,-.7);box(.07,.12,.08,gun,[-.4,1.2,.08],[0,-.7,.15]);limb([[-.28,1.32,.08],[-.38,1.12,.07]],[.025,.025],black);
for(const y of[1.01,.93])add(new THREE.TorusGeometry(.17,.022,6,24),black,[-.215,y,.012],[Math.PI/2,.28,0],[1,1,1]);
// TORSO
BD('torso');limb([[0,1.28,0],[0,1.55,.005],[0,1.85,0],[0,2.08,-.01]],[.25,.27,.31,.17],shirt,.025).scale.z=.82;BD('chest');
box(.54,.54,.15,vest,[0,1.68,.18],[-.03,0,0],.07);box(.54,.58,.14,vest,[0,1.72,-.2],[0,0,0],.07);
for(const s of[-1,1]){box(.13,.44,.34,vest,[s*.27,1.62,0],[0,0,s*.04],.05);tube([[s*.17,1.86,.24],[s*.2,2.06,.16],[s*.2,2.13,0],[s*.19,2.02,-.18],[s*.18,1.9,-.25]],.052,strap);box(.12,.075,.05,black,[s*.18,1.96,.245],[-.35,0,0])}
for(const y of[1.88,1.8])box(.44,.035,.03,strap,[0,y,.262],[0,0,0],.008);
for(const x of[-.165,0,.165])pouch(x,1.64,.295,.14,.25,.085);
pouch(.2,1.45,.27,.12,.17,.08);pouch(-.2,1.45,.27,.12,.15,.07);
for(let i=0;i<3;i++)box(.46,.04,.02,strap,[0,1.55+i*.14,-.28],[0,0,0],.006);
box(.36,.34,.13,olive,[0,1.66,-.32],[0,0,0],.06);pouch(0,1.5,-.4,.25,.15,.07,vest,Math.PI);
add(new THREE.TorusGeometry(.165,.07,SG(16,6),SG(40,12)),shirt,[0,2.1,-.01],[Math.PI/2-.12,0,0],[1.05,.95,1]);
// CABEZA
const H=new THREE.Group();H.position.set(0,2.46,.02);g.add(H);
BD('neck');cyl(.12,.14,.18,mask,[0,-.28,-.02],[0,0,0],[1,1,1],H);BD('head');
sph(.345,skin,[0,0,0],[1,1.02,.96],undefined,H);
for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.128,.025,.306);e.rotation.y=s*.28;H.add(e);
 sph(.082,M('#e9e2da',.25,0,.01,false),[0,0,0],[1.08,.74,.34],undefined,e);sph(.05,M('#4a2814',.15,0,.15,false),[-s*.008,-.004,.019],[1,1.05,.34],undefined,e);sph(.027,black,[-s*.008,-.004,.031],[1,1,.3],undefined,e);
 sph(.011,new THREE.MeshBasicMaterial({color:0xffffff}),[-s*.008+.019,.017,.04],undefined,undefined,e);
 tube([[-.09,.022,.016],[-.02,.06,.042],[.05,.058,.036],[.09,.025,.01]],.011,black,e);
 tube([[-.08,-.045,.014],[0,-.066,.028],[.08,-.04,.012]],.007,M('#b57450',.6),e);
 limb([[s*.028,.083,.348],[s*.12,.128,.35],[s*.225,.142,.275]],[.022,.031,.012],M('#241610',.9),0,H)}
sph(.04,skin,[0,-.045,.33],[.9,1,.9],undefined,H);
// mascara: casco inferior de esfera
add(new THREE.SphereGeometry(.362,SG(56),SG(32),0,Math.PI*2,Math.PI*.575,Math.PI*.36),mask,[0,0,.004],[-.04,0,0],[1.02,1.04,1.02],H);
sph(.075,mask,[0,-.095,.318],[1.15,1,.85],undefined,H);
for(const s of[-1,1]){tube([[0,-.07,.385],[s*.12,-.098,.356],[s*.26,-.075,.255],[s*.345,-.04,.08]],.012,mask,H);tube([[s*.04,-.14,.37],[s*.15,-.2,.31],[s*.27,-.17,.19]],.007,black,H)}
box(.13,.085,.055,pad,[0,-.255,.285],[.5,0,0],.027,H);
// pelo y gorra
add(new THREE.SphereGeometry(.356,SG(48),SG(24),Math.PI*.8,Math.PI*1.4,Math.PI*.18,Math.PI*.6),M('#2e1d13',.95,0,.05,false),[0,0,-.006],[0,0,0],[1,1,1],H);
add(new THREE.SphereGeometry(.375,SG(56),SG(28),0,Math.PI*2,0,Math.PI*.46),capm,[0,.105,-.012],[-.17,0,0],[1.015,.93,1.03],H);
const br=new THREE.Shape();br.moveTo(-.29,0);br.bezierCurveTo(-.28,.2,-.15,.29,0,.29);br.bezierCurveTo(.15,.29,.28,.2,.29,0);br.quadraticCurveTo(0,.09,-.29,0);
const bg=new THREE.ExtrudeGeometry(br,{depth:.022,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:4,curveSegments:40});bg.rotateX(Math.PI/2);
{const p=bg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-p.getX(i)**2*.65);bg.computeVertexNormals()}
add(bg,M('#55524b',.85),[0,.19,.285],[-.2,0,0],[1,1,1],H);
box(.2,.12,.022,patch,[0,.32,.33],[-.55,0,0],.012,H);box(.15,.075,.012,M('#76603f',.9),[0,.322,.341],[-.55,0,0],.006,H);
tube([[-.2,.17,-.34],[0,.19,-.385],[.2,.17,-.34]],.017,black,H);box(.1,.055,.025,patch,[0,.19,-.395],[0,0,0],.008,H);
for(const x of[-.22,.22])tube([[x,.2,.285],[x*.75,.38,.19],[x*.2,.45,-.02]],.005,black,H);
// auriculares
for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.385,-.02,-.02);e.rotation.z=s*.06;H.add(e);
 box(.1,.29,.23,black,[-s*.025,0,0],[0,0,0],.05,e);box(.12,.27,.21,olive,[s*.045,0,0],[0,0,0],.058,e);box(.035,.18,.13,grey,[s*.11,0,0],[0,0,0],.017,e);box(.035,.12,.05,black,[s*.075,.17,0],[0,0,0],.012,e)}
const arc=r=>Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return[Math.cos(a)*r,.08+Math.sin(a)*(r-.005),-.035]});
tube(arc(.415),.036,olive,H);tube(arc(.448),.014,black,H);
tube([[.43,-.1,.04],[.4,-.23,.2],[.27,-.25,.34],[.16,-.235,.37]],.014,black,H);sph(.035,black,[.15,-.233,.372],[1.5,1,1],undefined,H);
// BRAZOS
const arm=(s,el,ha)=>{const sh=[s*.28,1.98,-.02];BD('arm'+s);limb([sh,[s*.43,1.83,-.01],el],[.15,.13,.105],shirt,.04);
 BD('fore'+s);const d=V(...el).lerp(V(...ha),.13).toArray();limb([el,d],[.12,.118],grey,.07);
 const w=V(...el).lerp(V(...ha),.7).toArray();limb([d,w],[.093,.07],skin);
 limb([w,V(...el).lerp(V(...ha),.86).toArray()],[.088,.088],black);
 BD('upper'+s);pouch(s*.5,1.84,.05,.13,.15,.05,shirt,s*1.0)};
const hr=[-.1,1.47,.43],hl=[.39,1.14,.47];
arm(-1,[-.54,1.55,.02],hr);arm(1,[.55,1.46,.07],hl);
// ARMA
BD('gun');const A=new THREE.Vector3(-.36,1.94,.34),B=new THREE.Vector3(.66,.78,.57),dir=B.clone().sub(A),len=dir.length();
const W=new THREE.Group();W.position.copy(A);W.quaternion.setFromUnitVectors(V(1,0,0),dir.normalize());g.add(W);
const gb=(x,y,w,h,d=.08,rz=0,m=gun)=>box(w,h,d,m,[x,y,0],[0,0,rz],.014,W);
gb(.03,-.01,.07,.2,.085,.08);gb(.19,.045,.3,.045,.05);gb(.18,-.05,.3,.035,.045,.24);cyl(.033,.033,.22,gun,[.39,.03,0],[0,0,Math.PI/2],undefined,W);
gb(.6,.02,.26,.12,.095);gb(.6,.095,.28,.03,.06);gb(.54,-.115,.07,.17,.065,-.35,black);
BD('mag');{const q=new THREE.Shape();q.moveTo(.63,-.03);q.lineTo(.745,-.03);q.quadraticCurveTo(.78,-.18,.87,-.285);q.lineTo(.765,-.34);q.quadraticCurveTo(.66,-.2,.63,-.03);
 add(new THREE.ExtrudeGeometry(q,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3}),gun,[0,0,-.025],[0,0,0],[1,1,1],W)}BD('gun');
gb(.95,.015,.4,.105,.105);for(let i=0;i<9;i++){gb(.78+i*.042,.078,.022,.025,.065);gb(.78+i*.042,-.047,.022,.025,.065);box(.022,.05,.115,black,[.78+i*.042,.012,0],[0,0,0],.005,W)}
cyl(.026,.026,.24,gun,[1.25,.015,0],[0,0,Math.PI/2],undefined,W);cyl(.042,.042,.1,gun,[1.39,.015,0],[0,0,Math.PI/2],undefined,W);gb(1.19,.09,.03,.14,.035,.25);gb(1.15,.09,.025,.14,.035,-.4);gb(.52,.13,.09,.06,.05);
// GUANTES
function hand(p,rz,s){BD('hand'+s);const h=new THREE.Group();h.position.set(...p);h.rotation.z=rz;g.add(h);box(.17,.18,.13,black,[0,0,.01],[0,0,0],.065,h);box(.115,.11,.04,grey,[-.005,.012,.085],[0,0,0],.02,h);
 for(let i=0;i<4;i++){const x=-.065+i*.044;limb([[x,-.05,.055],[x+.008,-.12,.06],[x+.012,-.135,-.03]],[.026,.024,.021],black,0,h);sph(.024,grey,[x+.004,-.075,.075],undefined,undefined,h)}
 limb([[.07,.045,0],[.105,-.04,.045],[.09,-.1,.065]],[.034,.029,.023],black,0,h)}
hand([-.11,1.45,.48],-.3,-1);hand([.41,1.1,.535],.75,1);

// ===== ESQUELETO =====
const J={hips:[0,1.25,0],spine:[0,1.45,0],chest:[0,1.7,0],neck:[0,2.12,-.01],head:[0,2.24,0],gun:[.1,1.45,.43]},PA={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',gun:'chest'};
const EL={'-1':[-.54,1.55,.02],'1':[.55,1.46,.07]},HA={'-1':hr,'1':hl};
for(const s of[-1,1]){J['thigh'+s]=[s*.14,1.22,0];J['shin'+s]=[s*.265,.68,.02];J['foot'+s]=[s*.29,.25,-.01];PA['thigh'+s]='hips';PA['shin'+s]='thigh'+s;PA['foot'+s]='shin'+s;
 J['upper'+s]=[s*.29,1.97,-.02];J['fore'+s]=EL[s];J['hand'+s]=V(...EL[s]).lerp(V(...HA[s]),.82).toArray();PA['upper'+s]='chest';PA['fore'+s]='upper'+s;PA['hand'+s]='fore'+s}
{const a=new THREE.Vector3(-.36,1.94,.34),d=new THREE.Vector3(.66,.78,.57).sub(a).normalize(),u=new THREE.Vector3(0,1,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d));J.mag=a.addScaledVector(d,.69).addScaledVector(u,-.1).toArray();PA.mag='gun'}
const names=Object.keys(J),bones={},idx={};names.forEach((n,i)=>{bones[n]=new THREE.Bone();bones[n].name=n;idx[n]=i});
const root=new THREE.Group();for(const n of names){const p=PA[n];bones[n].position.copy(V(...J[n]));if(p){bones[n].position.sub(V(...J[p]));bones[p].add(bones[n])}else root.add(bones[n])}
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function joint(v,a,j,c,w=.09){const d=V(...j).sub(V(...a)).normalize().add(V(...c).sub(V(...j)).normalize()).normalize();return ss(-w,w,v.clone().sub(V(...j)).dot(d))}
function weights(bind,v){
 if(bind==='torso'){const a=ss(1.3,1.52,v.y),b=ss(1.54,1.78,v.y);return[['hips',1-a],['spine',a*(1-b)],['chest',a*b]]}
 let m=/^leg(-?1)$/.exec(bind);if(m){const s=m[1],k=joint(v,J['thigh'+s],J['shin'+s],J['foot'+s],.11),h=ss(1.08,1.27,v.y);return[['hips',h],['thigh'+s,(1-h)*(1-k)],['shin'+s,(1-h)*k]]}
 m=/^arm(-?1)$/.exec(bind);if(m){const s=m[1],e=joint(v,J['upper'+s],J['fore'+s],J['hand'+s]),c=1-ss(.02,.17,v.distanceTo(V(...J['upper'+s])));return[['chest',c],['upper'+s,(1-c)*(1-e)],['fore'+s,(1-c)*e]]}
 return[[bind,1]]}
g.updateMatrixWorld(true);
if(o.flat){const one=new THREE.MeshStandardMaterial({vertexColors:true,map:noiseTex('#e6e6e6',.09,1100,true),roughness:.74,metalness:.08,envMapIntensity:.45}),c=new THREE.Color();
 g.traverse(k=>{if(!k.isMesh)return;const m=k.material;c.set(m.userData.base||'#ffffff');const sk_=SK[m.userData.kind||(m.userData.base==='#2e1d13'?'hair':'keep')];let G=k.geometry.index?k.geometry.toNonIndexed():k.geometry.clone();const n=G.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}G.setAttribute('color',new THREE.BufferAttribute(a,3));G.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(n).fill(sk_),1));k.geometry=G;k.material=one});surface(one,'attr',{dust:.55,rim:.22})}
const byMat=new Map(),all=[],allG=[],builtGun=[],gunKey=new Map();
g.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);if(o.matrixWorld.determinant()<0)geo.scale(1,1,1);
 for(const k of Object.keys(geo.attributes))if(!['position','normal','uv','color','aK'].includes(k))geo.deleteAttribute(k);geo.morphAttributes={};geo.clearGroups();
 const P=geo.attributes.position,si=new Uint16Array(P.count*4),sw=new Float32Array(P.count*4),v=new THREE.Vector3();
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const w=weights(o.userData.bind,v).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((a,b)=>a+b[1],0);w.forEach(([n,x],k)=>{si[i*4+k]=idx[n];sw[i*4+k]=x/t})}
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 const isG=o.userData.bind==='gun'||o.userData.bind==='mag';if(isG&&!gunKey.has(o.material))gunKey.set(o.material,{m:o.material,gun:1});const K2=isG?gunKey.get(o.material):o.material;if(!byMat.has(K2))byMat.set(K2,[]);byMat.get(K2).push(geo);(isG?allG:all).push(geo)});
root.updateMatrixWorld(true);const skel=new THREE.Skeleton(names.map(n=>bones[n]));const I=new THREE.Matrix4();let tris=0;
for(const[mk_,gs]of byMat){const m=mk_.gun?mk_.m:mk_;if(envMap&&m.isMeshStandardMaterial){m.envMap=envMap;m.envMapIntensity=.55}if(!o.flat&&m.isMeshStandardMaterial)surface(m,m.userData.kind||(m.userData.base==='#2e1d13'?'hair':'keep'),{dust:mk_.gun?0:.55,rim:.24});const G=mergeGeometries(gs);tris+=G.attributes.position.count/3;const k=new THREE.SkinnedMesh(vcache(weld(G)),m);k.frustumCulled=false;k.castShadow=k.receiveShadow=true;root.add(k);k.bind(skel,I);if(mk_.gun)builtGun.push(k)}
const shadowGeo=mergeGeometries(all),gunGeo=mergeGeometries(allG);
const gunShadows=[];
let slimA,slimG;function makeShadow(mat){slimA||(slimA=shadowLod(shadowGeo,.024),slimG=shadowLod(gunGeo,.012));const mk=g_=>{const k=new THREE.SkinnedMesh(g_,mat);k.frustumCulled=false;k.bindMode=THREE.DetachedBindMode;k.bind(skel,new THREE.Matrix4());return k};const k=mk(slimA),g2=mk(slimG);g2.renderOrder=3;k.add(g2);gunShadows.push(g2);return k}
// ===== ANIMACION (cinematica inversa) =====
const R=n=>V(...J[n]),rest={};
const bX=new THREE.Vector3(),bY=new THREE.Vector3(),bZ=new THREE.Vector3(),bM=new THREE.Matrix4(),ID=new THREE.Quaternion();
const basis=(d,pole)=>{bX.copy(d).normalize();bZ.copy(pole).addScaledVector(bX,-pole.dot(bX)).normalize();bY.copy(bZ).cross(bX);return new THREE.Quaternion().setFromRotationMatrix(bM.makeBasis(bX,bY,bZ))};
const wq={},wp={};
function fk(n,q){const p=PA[n],pq=p?wq[p]:ID,w=wq[n]||(wq[n]=new THREE.Quaternion()),v=wp[n]||(wp[n]=new THREE.Vector3());w.copy(q);bones[n].quaternion.copy(pq).invert().multiply(w);v.copy(bones[n].position);if(p)v.applyQuaternion(pq).add(wp[p])}
function ik(a,b,c,target,pole,restPole){const l1=R(b).distanceTo(R(a)),l2=R(c).distanceTo(R(b)),p=PA[a];
 const o=bones[a].position.clone().applyQuaternion(wq[p]).add(wp[p]),to=target.clone().sub(o);let d=Math.min(to.length(),(l1+l2)*.999);d=Math.max(d,Math.abs(l1-l2)+.01);to.normalize();
 const ca=(l1*l1+d*d-l2*l2)/(2*l1*d),side=pole.clone().addScaledVector(to,-pole.dot(to)).normalize(),mid=o.clone().addScaledVector(to,l1*ca).addScaledVector(side,l1*Math.sqrt(Math.max(0,1-ca*ca))),end=o.clone().addScaledVector(to,d);
 fk(a,basis(mid.clone().sub(o),pole).multiply(basis(R(b).sub(R(a)),restPole).invert()));
 fk(b,basis(end.sub(mid),pole).multiply(basis(R(c).sub(R(b)),restPole).invert()))}
const E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const A_={t:0,ph:0,v:0,turn:0,cr:0,aim:0,dir:0,kick:0,wave:0};
const GA=new THREE.Vector3(-.36,1.94,.34),gdir=new THREE.Vector3(.66,.78,.57).sub(GA).normalize(),gup=V(0,1,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),gdir));
const qAim=basis(V(0,0,1),V(0,1,0)).multiply(basis(gdir,gup).invert()),muzzleL=GA.clone().addScaledVector(gdir,1.47).sub(R('gun'));
const mix=(a,b,t)=>a+(b-a)*t;
// speed en unidades del modelo por segundo
function update(dt,speed,turnRate=0,o={}){A_.t+=dt;const sm=k=>1-Math.exp(-k*dt);A_.cr+=((o.crouch?1:0)-A_.cr)*(o.snap?1:sm(10));A_.aim+=((o.aim?1:0)-A_.aim)*(o.snap?1:sm(14));
 A_.wave+=((o.wave?1:0)-A_.wave)*(o.snap?1:sm(7));
 A_.dir+=Math.atan2(Math.sin((o.dir||0)-A_.dir),Math.cos((o.dir||0)-A_.dir))*sm(10);if(o.shot)A_.kick=1;A_.kick*=Math.exp(-18*dt);
 const rl=o.reload??null,re=rl===null?0:ss(0,.14,rl)*(1-ss(.9,1,rl));
 const cr=A_.cr,am=A_.aim*(1-re)+.55*re,K=A_.kick,sd_=Math.sin(A_.dir),cd_=Math.cos(A_.dir);A_.v+=(speed-A_.v)*Math.min(1,dt*9);A_.turn+=(turnRate-A_.turn)*Math.min(1,dt*6);
 // L = lo que recorre el pie apoyado; a poco gas los pasos son mas cortos
 const v=A_.v,mv=ss(.05,.7,v),run=ss(3.6,5.1,v)*(1-cr),duty=mix(.57,.36,run),L=mix(.86,.92,run)*(.45+.55*ss(.2,2.8,v))*ss(0,.5,v)*(1-.35*Math.abs(sd_))*(1-.25*cr),T=Math.max(.001,L/Math.max(v,.001)/duty);
 if(v>.05)A_.ph=(A_.ph+dt/Math.max(T,.3))%1;const ph=A_.ph,t=A_.t,tau=Math.PI*2;
 const breath=Math.sin(t*2.1),shift=Math.sin(t*.55)*(1-mv),bob=mv*((1-run)*(-.038*Math.cos((ph-.015)*tau*2))+run*(.065*-Math.cos((ph-duty/2)*tau*2)));
 const hy=1.25-.035-.013*mv-.062*run-.4*cr-.03*am*(1-cr)+bob*(1-.5*cr)+breath*.004*(1-mv),hx=shift*.025-mv*(1-run*.6)*.04*Math.sin(ph*tau);
 const tw=Math.cos(ph*tau)*mv*(.13+.07*run),lean=(.065*mv+.22*run*(1-.6*am))*(cd_>-.2?1:-.5)+.3*cr+.06*am,bank=-A_.turn*.025*mv;
 bones.hips.position.set(hx,hy,-.1*cr);fk('hips',E(lean*.35,tw,bank-mv*.045*Math.sin(ph*tau)));
 fk('spine',E(lean*.7+breath*.008,tw*.1,bank+shift*.012));
 fk('chest',E(lean+breath*.016-K*.07,-tw*.75*(1-am)-.45*am,bank*.5+shift*.01));
 fk('neck',E(lean*.45*(1-cr*.7)+.05*am,-tw*.3*(1-am)-.2*am,0));
 fk('head',E(Math.sin(t*.9)*.015*(1-mv)+lean*.1,Math.sin(t*.37)*.22*(1-mv)*Math.max(0,Math.sin(t*.21))-A_.turn*-.05,-shift*.015));
 if(am>.01)fk('head',wq.head.clone().slerp(E(.12-K*.05+.2*re,-.06+.12*re,-.1),am));
 else if(cr>.01)fk('head',wq.head.clone().slerp(E(.05,0,0),cr));
 for(const s of[-1,1]){const p=(ph+(s>0?.5:0))%1;let z,y=0,pitch=0;
  // apoya de talon, rueda y despega de puntera; en el aire llega al suelo con la velocidad del suelo (sin patinar)
  const heel=-.34*(1-.5*run),toe=mix(.72,.66,run);
  if(p<duty){const u=p/duty;z=L*(.5-u);pitch=heel*(1-ss(0,.22,u))+toe*ss(.6,1,u)}
  else{const u=(p-duty)/(1-duty),u2=u*u,u3=u2*u,m=-L*(1-duty)/duty*(1-.4*run);z=(2*u3-3*u2+1)*(-L/2)+(u3-2*u2+u)*m+(-2*u3+3*u2)*(L/2)+(u3-u2)*m;
   y=Math.sin(Math.pow(u,.8)*Math.PI)*(.13+.25*run)*(1+.25*Math.sin(u*Math.PI*.9)*run);pitch=toe*(1-ss(0,.6,u))*(1+run*.35)+heel*ss(.6,1,u)}
  pitch*=mv;y*=mv;z=z*mv-.01;const x=s*(.29-.1*mv-.015*run);
  const lift=Math.max(0,Math.sin(pitch))*.2+Math.max(0,-Math.sin(pitch))*.08;
   const still=1-mv,fwd=z+.01;
  const target=V(x+fwd*sd_+s*.07*(cr+am*(1-mv)),.25+y*(1-.4*cr)+lift,fwd*cd_-.01-s*(.2*cr+.13*am*(1-cr))*still-.05*cr),yaw=s*.2*(1-mv*.8)+(s<0?-.35*am*still:0);
  ik('thigh'+s,'shin'+s,'foot'+s,target,V(s*(.12*(1-mv)+.25*cr)+Math.sin(yaw)*.2,0,1),V(0,0,1));
  fk('foot'+s,E(pitch,yaw-s*.26,0))}
 // arma: acompaña al torso con inercia; los brazos la siguen por IK
 const sway=Math.sin(ph*tau)*mv,gp=R('gun').sub(R('chest'));
 gp.y+=breath*.006+Math.cos(ph*tau*2-.9)*mv*(.014+.025*run)-.04*run;gp.x+=sway*(.02+.03*run);gp.z+=-.02*run;
  const carryQ=wq.chest.clone().multiply(E(-.05*run+Math.cos(ph*tau*2-1.2)*.025*mv,sway*.09,-sway*.05+.1*run)),carryP=gp.applyQuaternion(wq.chest).add(wp.chest);
 const aq=E(-K*.06,0,0).multiply(qAim),base=V(-.09,mix(0,1,1)*0,0);
 const stock=V(-.13,.27+bob*0,.1-K*.07).add(wp.chest);stock.y+=breath*.005+Math.cos(ph*tau*2)*mv*.012;
 const aimP=stock.sub(GA.clone().sub(R('gun')).applyQuaternion(aq));
 const gq=carryQ.slerp(aq,am),gw=carryP.lerp(aimP,am);
 if(re){gq.multiply(new THREE.Quaternion().setFromAxisAngle(gdir,-.6*re));gq.premultiply(E(-.16*re,.12*re,0));gw.y-=.07*re;if(rl>.74&&rl<.8)gw.y+=.035*Math.sin((rl-.74)/.06*Math.PI)}
 bones.gun.position.copy(gw.sub(wp.chest).applyQuaternion(wq.chest.clone().invert()));fk('gun',gq);
 const magRest=R('mag').sub(R('gun'));bones.mag.position.copy(magRest);bones.mag.scale.setScalar(1);
 for(const s of[-1,1]){const w=R('hand'+s).sub(R('gun'));if(s>0)w.addScaledVector(gdir,mix(GUN.foreC,GUN.foreA,am));w.applyQuaternion(wq.gun).add(wp.gun);
  const pole=R('fore'+s).sub(R('upper'+s).add(R('hand'+s)).multiplyScalar(.5)),rp=pole.clone().normalize();
  if(s>0&&rl!==null){const G=p=>p.applyQuaternion(wq.gun).add(wp.gun),off=V(.1,-.2,0),grip=magRest.clone().add(off),pulled=grip.clone().addScaledVector(gup,-.28),
   hip=V(.43,-.02,.2).applyQuaternion(wq.hips).add(wp.hips),bolt=GA.clone().sub(R('gun')).addScaledVector(gdir,.5).addScaledVector(gup,.17).add(V(.1,0,0)),back=bolt.clone().addScaledVector(gdir,-.17);
   const keys=[[0,w.clone()],[.18,G(grip.clone())],[.23,G(grip.clone())],[.33,G(pulled.clone())],[.47,hip],[.55,hip],[.68,G(pulled.clone())],[.75,G(grip.clone())],[.79,G(grip.clone())],[.85,G(bolt.clone())],[.9,G(back.clone())],[1,w.clone()]];
   let n=1;while(n<keys.length-1&&rl>keys[n][0])n++;w.copy(keys[n-1][1].clone().lerp(keys[n][1],ss(keys[n-1][0],keys[n][0],rl)));
   if(rl>.23&&rl<.75){bones.mag.position.copy(w.clone().sub(wp.gun).applyQuaternion(wq.gun.clone().invert()).sub(off));if(rl>.49&&rl<.53)bones.mag.scale.setScalar(.001)}}
  const wv=s>0?A_.wave:0;if(wv>.01)w.lerp(R('upper1').sub(R('chest')).add(V(.34+Math.sin(t*8)*.17,.46,.1)).applyQuaternion(wq.chest).add(wp.chest),wv);
  ik('upper'+s,'fore'+s,'hand'+s,w,rp.clone().applyQuaternion(wq.chest).lerp(V(s*.7,-.7,-.15),am).lerp(V(1,-.3,-.2),wv).normalize(),rp);fk('hand'+s,wq.gun)}
}
// cambia el arma que lleva en las manos (null = el fusil de serie)
const GUN={model:null,foreA:-.42,foreC:0};
const gunQ=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),gdir);
function setGun(md){if(GUN.model===md)return;if(GUN.model){bones.gun.remove(GUN.model.hg);bones.mag.remove(GUN.model.hm)}GUN.model=md;GUN.foreA=md?md.foreA:-.42;GUN.foreC=md?md.foreC:0;muzzleL.copy(GA).addScaledVector(gdir,md?md.muzzle:1.47).sub(R('gun'));
 for(const k of builtGun)k.visible=!md;for(const k of gunShadows)k.visible=!md;
 if(md){if(!md.hg){const at=(grp,j)=>{const h=new THREE.Group();h.position.copy(GA).sub(R(j));h.quaternion.copy(gunQ);h.add(grp);return h};md.hg=at(md.g,'gun');md.hm=at(md.mag,'mag')}bones.gun.add(md.hg);bones.mag.add(md.hm)}}
// accesorio laser: caja bajo el cañon, solo visible si el arma lo lleva
 let lz=null;function setLaser(on){if(!on){if(lz)lz.visible=false;return}
  if(!lz){lz=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.2,.075,.075),new THREE.MeshStandardMaterial({color:0x1b1c1f,roughness:.45,metalness:.6})),lens=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.016,10).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2412,toneMapped:false})),rail=new THREE.Mesh(new THREE.BoxGeometry(.09,.04,.04),body.material);lens.position.x=.106;rail.position.y=.05;lz.add(body,lens,rail);lz.traverse(o=>{o.frustumCulled=false;o.userData.lit=1});bones.gun.add(lz)}
  lz.visible=true;lz.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),gdir);lz.position.copy(muzzleL).addScaledVector(gdir,-.26).addScaledVector(gup,-.095)}
 function muzzle(pos,dir){root.updateWorldMatrix(true,true);pos.copy(muzzleL).applyMatrix4(bones.gun.matrixWorld);dir.copy(gdir).transformDirection(bones.gun.matrixWorld)}
function hideLegs(h){for(const s of[-1,1])bones['thigh'+s].scale.setScalar(h?.001:1)}
update(0,0);
return{root,skel,bones,update,makeShadow,muzzle,setGun,setLaser,joint:R,hideLegs,get phase(){return A_.ph},tris:Math.round(tris),draws:byMat.size}}
