// une los vertices identicos de una geometria (todos sus atributos iguales, bit a bit): la imagen es la misma,
// pero la tarjeta grafica calcula cada punto una sola vez en vez de una por triangulo
import * as THREE from 'three';
const done=new WeakMap();
export function weld(geo){if(geo.index)return geo;let out=done.get(geo);if(out)return out;
 const names=Object.keys(geo.attributes),A=names.map(n=>geo.attributes[n]),n=geo.attributes.position.count;
 const map=new Map(),idx=new Uint32Array(n),keep=[];
 for(let v=0;v<n;v++){let key='';for(const a of A){const s=a.itemSize,r=a.array;for(let k=0;k<s;k++)key+=r[v*s+k]+','}let i=map.get(key);if(i===undefined){i=keep.length;map.set(key,i);keep.push(v)}idx[v]=i}
 out=new THREE.BufferGeometry();
 names.forEach((name,j)=>{const a=A[j],s=a.itemSize,r=new a.array.constructor(keep.length*s);keep.forEach((v,i)=>{for(let k=0;k<s;k++)r[i*s+k]=a.array[v*s+k]});out.setAttribute(name,new THREE.BufferAttribute(r,s,a.normalized))});
 out.setIndex(new THREE.BufferAttribute(keep.length>65535?idx:new Uint16Array(idx),1));out.userData.full=geo;done.set(geo,out);return out}
