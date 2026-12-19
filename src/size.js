const edgeNames=['左侧','右侧','顶部','底部'],kinds=['圆孔','长圆孔','挂绳双孔'];
const plateID=s=>designs[s.id][1]+(s.back===2.2?'':'@'+JSON.stringify({back:s.back}));
const lipZ=s=>10.86347+s.lip;
const sideOf=(s,i)=>i<7?ports[i][1]:s.added[i-7].side;
const holeName=(s,i)=>i<7?ports[i][0]:edgeNames[sideOf(s,i)]+' · '+kinds[s.added[i-7].kind];
function drills(a){
 const {kind,x,z,w,h,pitch,side}=a;
 const len=kind===1?w:h,r=Math.min(len,h)/2;
 return (kind===2?[-pitch/2,pitch/2]:[0]).map(t=>[side,x+t,z,len,h,r])
}
function boreSet(s,i){
 return i<7?[[sideOf(s,i),...portValues(s,i),ports[i][6]]]:drills(s.added[i-7])
}
function channel(a,wall){
 const edge=Math.abs(a.x)+(a.pitch+a.h)/2;
 if(a.kind!==2||edge>(a.side<2?65:25.9)||a.z<4||a.z>9.5||a.pitch-a.h<.8)return 0;
 // A recessed button strip has less material than the normal rail.
 if(a.side<2&&a.x+(a.pitch+a.h)/2>4)return 0;
 return Math.max(0,Math.min(.85,wall-.90,a.h*.4))
}
function panelData(source,m,back){
 let index=-1;
 const mesh=source.replace(/<mesh>[\s\S]*?<\/mesh>/g,part=>{
  const offset=Number(m.parts[++index].transform.split(/\s+/)[11]);
  return part.replace(/(<vertex [^>]* z=")([^"]+)"/g,(_,prefix,val)=>{
   const z=+val+offset;
   return prefix+(+val+(back-2.2)*Math.min(1,Math.max(0,z/.6))).toFixed(9)+'"'
  })
 });
 return {...m,shift:back-2.2,mesh:enc.encode(mesh)}
}
// Split all shared triangle edges at each change of slope. Keep the phone cavity fixed.
function resizeSolid([vin,tin],wall,lip,inset=0){
 const v=Array.from(vin);let t=Array.from(tin);
 function partition(axis,pos){
  const out=[],cross=new Map();
  function hit(a,b){
   const key=Math.min(a,b)*1e7+Math.max(a,b);
   if(cross.has(key))return cross.get(key);
   const u=v[a*3+axis],r=(pos-u)/(v[b*3+axis]-u),id=v.length/3;
   for(let i=0;i<3;i++)v.push(axis===i?pos:v[a*3+i]*(1-r)+v[b*3+i]*r);
   cross.set(key,id);return id
  }
  for(let i=0;i<v.length;i+=3)if(Math.abs(v[i+axis]-pos)<.000008)v[i+axis]=pos;
  for(let j=0;j<t.length;j+=3){
   const a=t[j],b=t[j+1],c=t[j+2],p=v[3*a+axis]-pos,q=v[3*b+axis]-pos,r=v[3*c+axis]-pos;
   if(Math.min(p,q,r)>=0||Math.max(p,q,r)<=0){out.push(a,b,c);continue}
   const f=[a,b,c],d=[p,q,r];
   for(let sign of [-1,1]){
    const poly=[];
    for(let k=0;k<3;k++){
     const k1=(k+1)%3;
     if(sign*d[k]>=0)poly.push(f[k]);
     if(d[k]*d[k1]<0)poly.push(hit(f[k],f[k1]))
    }
    for(let k=2;k<poly.length;k++)out.push(poly[0],poly[k-1],poly[k])
   }
  }
  t=out
 }
 if(wall!==1.4)for(let s of [-1,1]){
  partition(0,s*36.05);partition(0,s*37.45);partition(1,s*75.45);partition(1,s*76.85)
 }
 if(inset){
  for(const k of [-64,-56,-3,5])partition(1,k);
  for(const k of [2.65,4,10.2,11.4])partition(2,k);
 }
 if(lip!==1.3)partition(2,10.16347);
 for(let j=0;j<v.length;j+=3){
  const x=v[j],y=v[j+1],z=v[j+2],sat=t=>Math.max(0,Math.min(1,t));
  const pull=inset*sat((y+64)/8)*sat((5-y)/8)*sat((z-2.65)/1.35)*(1-.50*sat((z-10.2)/1.2))*sat((37.4-Math.abs(x))/1.35)*sat((Math.abs(x)-33)/1.7);
  if(wall!==1.4)for(let i=0;i<2;i++){
   const u=v[j+i],inner=i?75.45:36.05;
   v[j+i]+=Math.sign(u)*Math.min(1,Math.max(0,(Math.abs(u)-inner)/1.4))*(wall-1.4)
  }
  v[j]-=Math.sign(x)*pull;
  v[j+2]+=Math.max(0,(v[j+2]-10.16347)/2)*(lip-1.3)
 }
 return [v,t]
}
