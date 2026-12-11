// geometria ligera solo para sombras: une vertices a menos de un pixel (la sombra es una silueta plana)
import {vcache} from './vcache.js';
import * as THREE from 'three';
export function shadowLod(geo,cell=.014){const P=geo.attributes.position,SI=geo.attributes.skinIndex,SW=geo.attributes.skinWeight,I=geo.index?geo.index.array:null,n=I?I.length:P.count;
 const map=new Map(),rep=new Int32Array(P.count),G=[];
 for(let v=0;v<P.count;v++){let b=0,w=-1;for(let k=0;k<4;k++){const q=SW.getComponent(v,k);if(q>w)w=q,b=SI.getComponent(v,k)}
  const key=Math.floor(P.getX(v)/cell)+','+Math.floor(P.getY(v)/cell)+','+Math.floor(P.getZ(v)/cell)+','+b;let g=map.get(key);if(g===undefined){g=G.length;map.set(key,g);G.push({x:0,y:0,z:0,n:0,best:-1,d:1e9})}rep[v]=g;const c=G[g];c.x+=P.getX(v);c.y+=P.getY(v);c.z+=P.getZ(v);c.n++}
 // representante: el vertice real mas cercano al centro de su grupo
 for(let v=0;v<P.count;v++){const c=G[rep[v]],d=(P.getX(v)-c.x/c.n)**2+(P.getY(v)-c.y/c.n)**2+(P.getZ(v)-c.z/c.n)**2;if(d<c.d)c.d=d,c.best=v}
 const idx=[],seen=new Set();for(let i=0;i<n;i+=3){const a=rep[I?I[i]:i],b=rep[I?I[i+1]:i+1],c=rep[I?I[i+2]:i+2];if(a===b||b===c||a===c)continue;
  const k=a<b?a<c?b<c?a+','+b+','+c:a+','+c+','+b:c+','+a+','+b:b<c?a<c?b+','+a+','+c:b+','+c+','+a:c+','+b+','+a;if(seen.has(k))continue;seen.add(k);idx.push(a,b,c)}
 const out=new THREE.BufferGeometry();for(const[name,A]of[['position',P],['skinIndex',SI],['skinWeight',SW]]){const arr=new A.array.constructor(G.length*A.itemSize);G.forEach((c,g)=>{for(let k=0;k<A.itemSize;k++)arr[g*A.itemSize+k]=A.array[c.best*A.itemSize+k]});out.setAttribute(name,new THREE.BufferAttribute(arr,A.itemSize,A.normalized))}
 out.setIndex(idx);out.userData.full=geo;return vcache(out)}
