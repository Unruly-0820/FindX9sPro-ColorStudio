const ports=[
 ['左侧 · 上',0,37.50,6.56,24.60,6.60,.46],['左侧 · 下',0,15.50,6.56,16.10,6.60,.46],
 ['右侧',1,43.20,6.56,18.60,6.60,.46],['顶部',2,-9.5,6.56,16.4,4.6,2],
 ['底部 · 左',3,-16.9,6.56,17.8,4.6,2],['底部 · 中',3,0,6.56,12.6,7.6,2],['底部 · 右',3,9.4,6.56,4.3,4.6,2]
];
const slotLabels=['左上','右上','左下','右下'];
const slotList=s=>s.slots.map(h=>h??(s.seat?78:98));
const portValues=(s,i)=>s.holes[i]||ports[i].slice(2,6);
const edits=s=>s.grip||s.inset||s.added.length||s.wall!==1.4||s.lip!==1.3||s.back!==2.2||s.holes.some(Boolean)||s.slots.some(x=>x!=null);
const tagCode=s=>(s.id>=8&&s.inset?'_I'+Math.round(s.inset*100):'')+'_W'+Math.round(100*s.wall)+'_B'+Math.round(100*s.back)+'_R'+Math.round(100*s.lip)+(s.added.length?'_A'+checksum(enc.encode(JSON.stringify(s.added))).toString(16):'')+(edits(s)?'_L'+slotList(s).join('-')+(s.holes.some(Boolean)?'_H'+checksum(enc.encode(JSON.stringify(s.holes))).toString(16):''):'');
function frameID(s){
 const key=shellKey(s),g=s.seat?s.gap:40;
 return key+(s.fit>2||edits(s)||s.seat&&g!==20?'@'+JSON.stringify([g,s.fit,s.seat,slotList(s),s.holes,s.wall,s.lip,s.added,s.id>=8?s.grip:0,s.id>=8?s.inset:0,cornerPairs(s)]):'')
}
function bevel(axis,u,z,width,h,r,deep=false,range=null){
 if(deep&&Math.abs(width-h)<.0001&&r>=h/2-.0001){
  const V=[],F=[],R=axis<2?37:76,n=64;
  for(const q of [-6,6])for(let i=0;i<n;i++){
   const t=i*2*Math.PI/n,x=u+h/2*Math.cos(t),y=z+h/2*Math.sin(t),d=(axis%2?-R:R)+q;
   V.push(...(axis<2?[d,x,y]:[-x,d,y]))
  }
  for(let i=1;i<n-1;i++)F.push(0,i+1,i,n,n+i,n+i+1);
  for(let i=0;i<n;i++){let j=(i+1)%n;F.push(i,j,n+j,i,n+j,n+i)}
  return [V,F]
 }
 r=Math.min(r,width*(deep?.49999:.49),h*(deep?.49999:.49));
 const points=[],V=[],F=[];
 for(let k=0;k<4;k++){
  for(let j=0;j<=10;j++){
   const a=(k+j/10)*Math.PI/2;
   points.push([u+(k===0||k===3?1:-1)*(width/2-r)+r*Math.cos(a),z+(k<2?1:-1)*(h/2-r)+r*Math.sin(a)])
  }
 }
 const n=points.length,R=axis<2?37:76;
 for(let v of (range|| (deep?[-6,6]:[-3,3]))){
  const d=(axis%2?-R:R)+v;
  for(const [x,y] of points)V.push(...(axis<2?[d,x,y]:[-x,d,y]))
 }
 for(let i=1;i<n-1;i++)F.push(0,i+1,i,n,n+i,n+i+1);
 for(let i=0;i<n;i++){let j=(i+1)%n;F.push(i,j,n+j,i,n+j,n+i)}
 return [V,F]
}
let engine=null,prevCAD=null,cornerBase=null;
async function rebuild(m,source,T,opt){
 if(!engine)engine=Module({wasmBinary:decode64(wasmData)}).then(e=>{e.setup();return e});
 const e=await engine,M=e.Manifold,used=[];
 function keep(o){used.push(o);return o}
 const solid=([v,t])=>keep(new M(new e.Mesh({numProp:3,vertProperties:Float32Array.from(v),triVerts:Uint32Array.from(t)})));
 const [,fit,seat,lens,holes,wall,lip,added,grip,inset]=opt;
 const shape=a=>solid(!inset&&wall===1.4&&lip===1.3?a:resizeSolid(a,wall,lip,inset));
 const verts=[],tri=[];
 for(let x of source.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g))verts.push(+x[1]+T[9],+x[2]+T[10],+x[3]+T[11]);
 for(let t of source.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g))tri.push(+t[1],+t[2],+t[3]);
 try{
  let b=shape([verts,tri]),fill=[],cut=[];
  for(const r of ridges[grip])fill.push(solid(resizeSolid(r,wall,lip)));
  lens.forEach((val,i)=>{
   const prev=(seat?78:98)+Math.round((lip-1.3)*10);
   if(val===prev)return;
   if(val<prev)fill.push(shape(plugs['s'+i+(fit?0:1)+(seat?0:1)]));
   if(val){
    const w=fit?1.4:2,mid=(i===2?29:27.55)-w/2,z=10.86347+lip-val/10;
    cut.push(solid(bevel(i<2?2:3,(i%2?1:-1)*mid,(z+16)/2,w+.02,16-z,.32)))
   }
  });
  holes.forEach((a,i)=>{
   if(!a)return;
   fill.push(shape(plugs['p'+i]));
   cut.push(solid(bevel(ports[i][1],...a,ports[i][6],grip>0||Math.abs(a[0])>(i<3?60:27))))
  });
  for(const a of added){
   for(const bore of drills(a))cut.push(solid(bevel(...bore,true)));
   const depth=channel(a,wall);
   if(depth>.01){
    const off=(a.side<2?-.95:-.55)+depth;
    const height=Math.min(a.h*.77,1.65);
    cut.push(solid(bevel(a.side,a.x,a.z,a.pitch+height,height,height*.49,false,a.side%2?[-off,2.1]:[-2.1,off])))
   }
  }
  if(fill.length)b=keep(M.union([b,...fill]));
  if(cut.length)b=keep(M.difference([b,...cut]));
  const mesh=b.getMesh(),v=mesh.vertProperties,f=mesh.triVerts;
  if(!f.length)throw Error('空网格');
  const map=new Map(),list=[],out=['<mesh><vertices>'];
  for(let j=0;j<(mesh.mergeFromVert||[]).length;j++)map.set(mesh.mergeFromVert[j],mesh.mergeToVert[j]);
  for(let j=0;j<v.length/3;j++){
   if(map.has(j))continue;
   list[j]=out.length-1;
   out.push('<vertex x="'+(v[j*3]-T[9])+'" y="'+(v[j*3+1]-T[10])+'" z="'+(v[j*3+2]-T[11])+'"/>')
  }
  out.push('</vertices><triangles>');
  function idx(i){return list[map.get(i)??i]}
  for(let j=0;j<f.length;j+=3)out.push('<triangle v1="'+idx(f[j])+'" v2="'+idx(f[j+1])+'" v3="'+idx(f[j+2])+'"/>');
  out.push('</triangles></mesh>');
  return {...m,parts:m.parts.map(p=>({...p,part:p.part.replace(/face_count="\d+"/,'face_count="'+f.length/3+'"')})),mesh:enc.encode(source.replace(/<mesh>[\s\S]*?<\/mesh>/,()=>out.join('\n')))}
 }finally{used.forEach(a=>a.delete())}
}
async function modelData(id){
 const [key,edit]=id.split('@'),m=stock.models[key];
 if(!edit)return m;
 if(prevCAD?.id===id)return prevCAD.result;
 const stream=new Blob([decode64(m.mesh.deflated)]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 const data=new Uint8Array(await new Response(stream).arrayBuffer());
 if(checksum(data)!==m.mesh.crc)throw Error('3MF CRC');
 const T=m.parts[0].transform.split(/\s+/).map(Number),opt=JSON.parse(edit),frame=Array.isArray(opt);
 if(typeof opt==='object'&&!frame)return panelData(new TextDecoder().decode(data),m,opt.back);
 const text=new TextDecoder().decode(data).replace(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g,(tag,a,b,c)=>{
  const x=+a+T[9],y=+b+T[10],z=+c+T[11];
  let dy=0,dz=0;
  if(!frame){
   if(z>4.25)dz=(opt-24)/10
  }else if(opt[2]&&Math.abs(Math.abs(x)-18.5)<.002&&z>=1.349&&z<=2.041){
   if(Math.abs(y-74.95)<.002)dy=(opt[0]-20)/200;
   if(Math.abs(y-23)<.002)dy=(20-opt[0])/200
  }
  if(!dy&&!dz)return tag;
  return '<vertex x="'+a+'" y="'+(+b+dy).toFixed(9)+'" z="'+(+c+dz).toFixed(9)+'"'
 });
 if(frame&&(opt[3].some(x=>x!==(opt[2]?78:98))||opt[4].some(Boolean)||opt[5]!==1.4||opt[6]!==1.3||opt[7].length||opt[8]||opt[9])){
  // The B mesh is shared by all slider positions. Never deform a previous result.
  const baseKey=key+'@'+JSON.stringify([opt[0],Math.min(2,opt[1]),...opt.slice(2,10)]);
  const base=cornerBase?.key===baseKey?cornerBase.model:await rebuild(m,text,T,opt);
  cornerBase={key:baseKey,model:base};
  const result=opt[1]>2?{...base,mesh:enc.encode(cornerTrial(new TextDecoder().decode(base.mesh),opt[10]))}:base;
  prevCAD={id,result};return result
 }
 if(frame&&opt[1]>2)return {...m,mesh:enc.encode(cornerTrial(text,opt[10]))};
 return {...m,mesh:enc.encode(text)}
}

// Interpolate B/C/D in integer hundredths. Beyond D keep the 0.09 mm lip offset.
function cornerLipSteps(n){
 return n<=14?Math.round(20*n/14):n<=23?20+Math.round((n-14)*12/9):n+9;
}
function cornerTrial(xml,pairs){
if(pairs.length!==4||pairs.some(([w,l])=>!Number.isInteger(w)||w<0||w>50||!Number.isInteger(l)||l<0||l>59))throw Error('四角内收量超出范围');
// Printed +X is left in the rear view, +Y points to the camera.
const indexOfCorner=(x,y)=>+(x<0)+2*(y<0);
const vr=/<vertex\s+x="([^"]+)"\s+y="([^"]+)"\s+z="([^"]+)"\s*\/>/g,tr=/<triangle\s+v1="(\d+)"\s+v2="(\d+)"\s+v3="(\d+)"/g;
let get=s=>Array.from(s.matchAll(vr),m=>m.slice(1).map(Number)),V=get(xml),T=Array.from(xml.matchAll(tr),m=>m.slice(1).map(Number));
let bounds=V[0].map((_,i)=>[V.reduce((n,v)=>Math.min(n,v[i]),Infinity),V.reduce((n,v)=>Math.max(n,v[i]),-Infinity)]);
let [cx,cy,cz]=bounds.map(([a,b])=>(a+b)/2),z0=bounds[2][0],height=bounds[2][1]-z0;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);

let out=xml.replace(vr,(m,X,Y,Z)=>{
let x=X-cx,y=Y-cy,h=Z-z0,u=Math.abs(x)-23.2,v=Math.abs(y)-64.2,r=Math.hypot(u,v);
if(u<=0||v<=0||r<7||h<=3.4)return m;
// Keep the long triangles at slot ends and straight walls fixed. Taper from
// 30 to 60 degrees around the corner, reaching full travel near its bisector.
const arc=smooth((Math.min(u,v)/r-.50)/.18);
let weight=arc*smooth((r-7)/3)*smooth((h-3.4)/2.3);
const [wall,lip]=pairs[indexOfCorner(x,y)].map(n=>n/100);
let shift=weight*(wall+(lip-wall)*smooth((h-height+2.7)/1.65));
if(shift<.00001)return m;

return '<vertex x="'+(+X-Math.sign(x)*shift*u/r).toFixed(7)+'" y="'+(+Y-Math.sign(y)*shift*v/r).toFixed(7)+'" z="'+Z+'"/>';
});
let W=get(out),normal=(a,[i,j,k])=>cross(sub(a[j],a[i]),sub(a[k],a[i])),bad=0;
// Only revisit faces touching a moved vertex. Preserve baseline degenerate faces.
const candidates=T.filter(f=>f.some(k=>W[k][0]!==V[k][0]||W[k][1]!==V[k][1]));
let trouble=(f)=>{let n=normal(V,f),q=normal(W,f);return dot(n,q)<.45*dot(n,n)};
let origZero=T.filter(f=>{let n=normal(V,f);return !dot(n,n)});
for(let f of origZero)for(let k of f)W[k]=V[k];

for(let pass=0;pass<180;pass++){
let active=candidates.filter(trouble);
if(!active.length)break;
for(let f of active){
let n=normal(V,f),q=normal(W,f),delta=.67*dot(n,n)-dot(n,q);
if(delta<=0)continue;
let g=f.map((idx,k)=>{
let a=W[f[(k+1)%3]],b=W[f[(k+2)%3]],dir=cross(sub(a,b),n);
if(W[idx][0]===V[idx][0]&&W[idx][1]===V[idx][1])return [0,0,0];
return [dir[0],dir[1],0]});
let den=g.reduce((s,v)=>s+dot(v,v),0);if(!den)continue;
for(let k=0;k<3;k++)for(let j=0;j<2;j++)W[f[k]][j]+=delta*g[k][j]/den;
}
}
for(let pass=0;pass<100;pass++){
let active=candidates.filter(trouble);if(!active.length)break;
let ids=new Set(active.flat());
for(let idx of ids)W[idx]=V[idx];
}
let i=0;
out=xml.replace(vr,(m,X,Y,Z)=>{let k=i++;if(W[k]===V[k]||(W[k][0]===V[k][0]&&W[k][1]===V[k][1]))return m;return '<vertex x="'+W[k][0].toFixed(10)+'" y="'+W[k][1].toFixed(10)+'" z="'+Z+'"/>'});
W=get(out);
for(let f of T){let n=normal(V,f),q=normal(W,f);if(dot(n,q)<=0||dot(q,q)<.04*dot(n,n)){if(dot(n,n)===0&&dot(q,q)===0&&f.every(i=>V[i].every((x,k)=>W[i][k]===x)))continue;bad++}}

const peaks=[0,0,0,0],limits=pairs.map(a=>Math.max(...a)/100);
for(let i=0;i<W.length;i++){
 const [x,y]=V[i],k=indexOfCorner(x-cx,y-cy);
 peaks[k]=Math.max(peaks[k],Math.hypot(W[i][0]-x,W[i][1]-y))
}
if(bad||W.length!==V.length||peaks.some((a,k)=>!Number.isFinite(a)||a<limits[k]*.7||a>limits[k]+.04))
 throw Error('该组合的四角网格异常，请调整开孔或切回 B 档');
return out;
}
