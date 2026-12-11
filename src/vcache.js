// reordena triangulos y vertices (algoritmo Tipsify, Sander y otros 2007) para que la grafica reutilice los vertices
// ya calculados. Mismos triangulos y mismos datos: solo cambia el orden.
export function vcache(geo,K=16){if(!geo.index||geo.userData.vc||geo.groups.length>1)return geo;geo.userData.vc=1;
 const I=geo.index.array,ni=I.length,nt=ni/3,nv=geo.attributes.position.count;
 const live=new Int32Array(nv),off=new Int32Array(nv+1);for(let i=0;i<ni;i++)live[I[i]]++;for(let v=0;v<nv;v++)off[v+1]=off[v]+live[v];
 const adj=new Int32Array(ni),fill=off.slice(0,nv);for(let i=0;i<ni;i++)adj[fill[I[i]]++]=i/3|0;
 const C=new Int32Array(nv),done=new Uint8Array(nt),out=new I.constructor(ni),stack=[];let n=0,s=K+1,f=0,cur=0;
 while(f>=0){const near=[];
  for(let a=off[f];a<off[f+1];a++){const t=adj[a];if(done[t])continue;done[t]=1;for(let k=0;k<3;k++){const v=I[t*3+k];out[n++]=v;stack.push(v);near.push(v);live[v]--;if(s-C[v]>K)C[v]=s++}}
  let best=-1,m=-1;for(const v of near)if(live[v]>0){const p=s-C[v]+2*live[v]<=K?s-C[v]:0;if(p>m){m=p;best=v}}
  while(best<0&&stack.length){const v=stack.pop();if(live[v]>0)best=v}
  while(best<0&&cur<nv){if(live[cur]>0)best=cur;else cur++}
  f=best}
 // vertices en el orden en que se usan
 const to=new Int32Array(nv).fill(-1),from=new Int32Array(nv);let c=0;for(let i=0;i<ni;i++){const v=out[i];if(to[v]<0){to[v]=c;from[c++]=v}out[i]=to[v]}for(let v=0;v<nv;v++)if(to[v]<0){to[v]=c;from[c++]=v}
 for(const a of Object.values(geo.attributes)){const z=a.itemSize,old=a.array.slice();for(let i=0;i<nv;i++){const j=from[i];for(let k=0;k<z;k++)a.array[i*z+k]=old[j*z+k]}}
 geo.index.array.set(out);return geo}
