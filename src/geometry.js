// Assembly coordinates are millimetres, +Y points to the top and +Z to the rear camera.
const rad=Math.PI/180, I=[1,0,0,0,1,0,0,0,1],sin=Math.sin,cos=Math.cos;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const rx=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)];
const ry=a=>[cos(a),0,sin(a),0,1,0,-sin(a),0,cos(a)];
const rz=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1];
const mul=(a,b)=>a.map((_,i)=>{let r=i-i%3,k=i%3;return a[r]*b[k]+a[r+1]*b[k+3]+a[r+2]*b[k+6]});
const mv=(a,v)=>[0,3,6].map(i=>a[i]*v[0]+a[i+1]*v[1]+a[i+2]*v[2]);
const plus=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const color=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255);
const strip=(v,n)=>v.slice(n,n+3);
const orient=(x,y,z)=>mul(rz(z*rad),mul(rx(x*rad),ry(y*rad)));
const cache=new Map();
function geometry(p,f){
 const v=Float32Array.from(p),idx=Uint32Array.from(f),side=new Float32Array(f.length);let adj=new Array(v.length/3);
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
 for(let i=0;i<v.length;i++){const k=i%3;lo[k]=Math.min(lo[k],v[i]);hi[k]=Math.max(hi[k],v[i])}
 for(let i=0;i<f.length;i+=3){
  const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
  let x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2];
  let nx=y*t-z*w,ny=z*u-x*t,nz=x*w-y*u,len=Math.hypot(nx,ny,nz)||1;
  side[i]=nx/len;side[i+1]=ny/len;side[i+2]=nz/len;
  for(let j=0;j<3;j++)(adj[f[i+j]]??=[]).push(i);
 }
 // Keep crisp shoulders while interpolating the small facets on true rounded edges.
 let buf=null;
 function buffer(){
  if(buf)return buf;
  buf=new Float32Array(6*idx.length);
  for(let k=0;k<idx.length;k++){
   const i=k-k%3,o=k*6,l=idx[k]*3;
   buf[o]=v[l];buf[o+1]=v[l+1];buf[o+2]=v[l+2];
   let x=0,y=0,z=0;
   for(const j of adj[idx[k]])if((Math.abs(side[i+2])>.99997&&Math.abs(side[j+2])>.99997||Math.abs(side[i+2])<=.99997)&&side[i]*side[j]+side[i+1]*side[j+1]+side[i+2]*side[j+2]>.835){
    x+=side[j];y+=side[j+1];z+=side[j+2]
   }
   let len=Math.hypot(x,y,z)||1;
   buf[o+3]=x/len;buf[o+4]=y/len;buf[o+5]=z/len;
  }
  adj=null;return buf
 }
 return {v,idx,side,buffer,lo,hi}
}
async function unpack(key,isRim){
 const model=await modelData(key);
 let raw=model.mesh;
 if(raw.deflated){
  const data=new Blob([decode64(raw.deflated)]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  raw=new Uint8Array(await new Response(data).arrayBuffer());
  if(checksum(raw)!==model.mesh.crc)throw Error('校验失败 '+key)
 }
 const source=new TextDecoder().decode(raw),chunks=source.split('<mesh>').slice(1);
 if(chunks.length!==model.parts.length)throw Error('零件数量不符 '+key);
 return chunks.map((s,i)=>{
  const T=model.parts[i].transform.split(/\s+/).map(Number);
  // Ignore the plate arrangement, including its auto-rotation. Use each original component transform.
  const vertices=[],faces=[];
  for(let m of s.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)){
   const x=+m[1]+T[9],y=+m[2]+T[10],z=+m[3]+T[11];
   if(isRim)vertices.push(x,y,z-2.2);else vertices.push(-x,y,(model.shift||0)-z)
  }
  for(let m of s.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g))faces.push(+m[1],+m[2],+m[3]);
  if(!vertices.length||!faces.length||!T.slice(0,9).every((x,n)=>x===I[n]))throw Error('零件坐标异常 '+key);
  return geometry(vertices,faces)
 })
}
function getModel(key,isRim){
 if(cache.has(key)){let x=cache.get(key);cache.delete(key);cache.set(key,x);return x}
 const result=unpack(key,isRim).catch(e=>{cache.delete(key);throw e});
 cache.set(key,result);
 if(cache.size>10)cache.delete(cache.keys().next().value);
 return result
}
// Simplified phone for colour and assembly context. It never enters the 3MF resource list.
function solid(cx,cy,z,w,h,d,r,b){
 r=Math.min(r,w/2-.0001,h/2-.0001);b=Math.min(b,r*.96,d*.49);
 let p=[],f=[],layers=[],m=16,N=4*(m+1);
 for(let i=0;i<=4;i++){
  let a=i*Math.PI/8;layers.push([b*(1-sin(a)),z+b*(1-cos(a))]);
 }
 for(let i=4;i>=0;i--){let a=i*Math.PI/8;layers.push([b*(1-sin(a)),z+d-b*(1-cos(a))])}
 for(let l=0;l<layers.length;l++){
  const [e,Z]=layers[l];
  for(let k=0;k<4;k++)for(let j=0;j<=m;j++){
   const a=(k+j/m)*Math.PI/2;
   p.push(cx+(k===0||k===3?1:-1)*(w/2-r)+(r-e)*cos(a),cy+(k<2?1:-1)*(h/2-r)+(r-e)*sin(a),Z)
  }
  if(l>0)for(let j=0;j<N;j++){
   const a=(l-1)*N+j,q=(l-1)*N+(j+1)%N;
   f.push(a,q,q+N,a,q+N,a+N)
  }
 }
 let end=N*(layers.length-1);
 for(let i=1;i<N-1;i++)f.push(0,i+1,i,end,end+i,end+i+1);
 return geometry(p,f)
}
function dummy(){
 const pieces=[];
 const box=(x,y,z,w,h,d,r,b,c,finish=.1)=>pieces.push({geo:solid(x,y,z,w,h,d,r,b),c:color(c),finish,alpha:1,group:3});
 const dot=(x,y,z,r,d,c,k=.65)=>box(x,y,z,r*2,r*2,d,r,.04,c,k);
 box(0,0,-10.64,71.34,150.18,8.22,8.86,1.02,'#76b8bd',.52);
 box(0,0,-3.1,70.36,149.1,.72,8.42,.34,'#8ad8d8',.3);
 box(0,0,-10.83,70.54,149.18,.57,8.62,.22,'#101821',.56);
 box(0,0,-10.87,67.2,145.9,.12,7.8,.035,'#142d39',.78);
 dot(0,68.5,-10.93,1.47,.07,'#03090e');
 box(0,48.97,-2.48,67.6,46.94,3.09,11.8,.61,'#9ee4e3',.34);
 box(-11.1,49.45,.57,42.9,44,.62,10.54,.24,'#71cbd0',.52);
 for(let y of [60.6,39.6]){
  let x=-21.25;
  dot(x,y,1.14,9.49,.42,'#d6f5f3');dot(x,y,1.53,9.02,.15,'#384750');dot(x,y,1.67,8.65,.1,'#070c13');
  dot(x,y,1.75,6.05,.12,'#1d2937');dot(x,y,1.86,5.4,.08,'#050a10');dot(x,y,1.93,3.44,.08,'#101e31');dot(x-.9,y+1.2,2,.59,.035,'#567289');dot(x+.9,y-.9,2,.35,.035,'#3b4763');
 }
 box(-1.4,58.2,1.16,13.4,21.8,.35,6.68,.17,'#131c24',.6);
 for(let y of [62.1,54.1]){dot(-1.4,y,1.5,3.75,.1,'#253544');dot(-1.4,y,1.58,2.89,.09,'#060b11');dot(-2.18,y+.97,1.66,.5,.05,'#5f7a8a')}
 dot(21.4,39.2,.59,3.62,.31,'#619fa3');dot(21.4,39.2,.88,3.12,.13,'#fff4d8');dot(21.4,39.2,1,2.08,.05,'#ffe1a3');
 dot(-1.3,39.5,1.15,6.18,.08,'#a3e1e1');
 for(const x of [-2.55,-.05])box(x,39.5,1.22,.75,4.4,.12,.21,.025,'#f2ffff');
 box(-1.3,39.5,1.23,2.5,.7,.12,.12,.03,'#f2ffff');
 // Reference centres come from sections of the supplied shell. Positive depth is toward the screen.
 function feature(i,offset,w,h,r,level,d,b,c,finish){
  const [u,t]=savedHoles[i],axis=ports[i][1],s=axis%2?1:-1;
  const shape=solid(0,0,level,w,h,d,r,b),v=shape.v,xyz=[];
  for(let k=0;k<v.length;k+=3){
   const x=u+offset+v[k],z=v[k+2];
   if(axis<2)xyz.push(s*(35.67+z),x,-t+s*v[k+1]);
   else xyz.push(x,-s*(75.09+z),-t+s*v[k+1])
  }
  pieces.push({feature:i,geo:geometry(xyz,shape.idx),c:color(c),finish,alpha:1,group:3})
 }
 for(const [i,w] of [21.2,11,14].entries()){
  feature(i,0,w+.38,2.84,1.35,-.14,.21,.07,'#28535b',.35);
  feature(i,0,w,2.46,1.2,-.06,.74,.26,'#62abb1',.64)
 }
 function acoustic(i,offset,d){
  feature(i,offset,d+.24,d+.24,d/2+.12,-.055,.096,.035,'#476c73',.3);
  feature(i,offset,d,d,d/2,.024,.04,.014,'#101d24',.15)
 }
 acoustic(3,0,1.34);
 for(let j=0;j<8;j++)acoustic(4,(j-3.5)*1.92,1.12);
 feature(5,0,9.92,3.56,1.78,-.04,.108,.04,'#40606b',.6);
 feature(5,0,9.54,3.18,1.59,.048,.068,.025,'#09151c',.16);
 feature(5,0,6.86,.76,.38,.10,.075,.03,'#648187',.42);
 acoustic(6,0,1.06);

 return pieces
}
const phone=dummy();
