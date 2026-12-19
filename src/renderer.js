function hardware(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false})||canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false});
 if(!gl)return null;
 const pg=gl.createProgram();
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(pg,sh)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,nor;
 uniform vec3 a,b,c,move;
 uniform vec2 zoom;
 varying vec3 norm;
 varying vec3 world;
 varying vec3 local;
 vec3 rot(vec3 v){return vec3(dot(a,v),dot(b,v),dot(c,v));}
 void main(){
  local=pos;world=rot(pos)+move;norm=rot(nor);
  gl_Position=vec4(world.xy*zoom,-world.z*.002,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 norm,world,local;
 uniform vec3 base;
 uniform float shine,opacity;
 void main(){
  vec3 n=normalize(norm),light=normalize(vec3(-.58,.83,.92));
  float key=max(0.,dot(n,light)),fill=max(0.,dot(n,normalize(vec3(.78,.2,.54))));
  float edge=pow(1.-max(0.,n.z),3.);
  float spec=pow(max(0.,dot(n,normalize(vec3(-.39,.35,1.)))),16.+42.*shine);
  float bounce=max(0.,dot(n,normalize(vec3(.85,-.18,-.68))));
  float band=pow(.5+.5*cos(world.x*.06+world.y*.036+n.x*3.-.38),5.);
  float glow=clamp(.5+world.y*.004-world.x*.002,0.,1.);
  vec3 tint=base*(.45+.43*key+.145*fill+.072*n.y+.055*glow+.11*bounce);
  tint+=vec3(.86,.98,1.)*(vec3(1.)-.44*base)*((.105+.20*shine)*spec+.084*edge+(.013+.058*shine)*band+.022*glow);
  if(shine>.7)tint+=vec3(.045,.068,.083)*pow(.5+.5*cos(world.x*.08+world.y*.077),7.);
  gl_FragColor=vec4(tint,min(1.,opacity+.21*edge));
 }`);
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));gl.useProgram(pg);
 let U={};for(let k of ['a','b','c','move','zoom','base','shine','opacity'])U[k]=gl.getUniformLocation(pg,k);
 const pos=gl.getAttribLocation(pg,'pos'),nor=gl.getAttribLocation(pg,'nor');
 gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(nor);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const mem=new Map();
 return function render3(parts,scale){
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(U.zoom,2*scale/canvas.width,2*scale/canvas.height);
  const current=new Set(parts.map(k=>k.geo));
  for(const [g,b] of mem)if(!current.has(g)){gl.deleteBuffer(b);mem.delete(g)}
  let trans=false;
  for(const p of parts){
   const g=p.geo;
   if(p.alpha<1&&!trans){gl.enable(gl.BLEND);trans=true}
   if(!mem.has(g)){
    let b=gl.createBuffer();mem.set(g,b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g.buffer(),gl.STATIC_DRAW)
   }else gl.bindBuffer(gl.ARRAY_BUFFER,mem.get(g));
   gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(nor,3,gl.FLOAT,false,24,12);
   const r=p.r;gl.uniform3f(U.a,r[0],r[1],r[2]);gl.uniform3f(U.b,r[3],r[4],r[5]);gl.uniform3f(U.c,r[6],r[7],r[8]);
   gl.uniform3fv(U.move,p.shift);gl.uniform3fv(U.base,p.c);gl.uniform1f(U.shine,p.finish);gl.uniform1f(U.opacity,p.alpha);
   gl.drawArrays(gl.TRIANGLES,0,g.idx.length);
  }
  if(trans)gl.disable(gl.BLEND)
 }
}
// Software depth buffer for machines without WebGL. Identical geometry and camera.
function software(canvas){
 const g=canvas.getContext('2d');let bitmap,zbuf;
 return (parts,scale)=>{
  const w=canvas.width,h=canvas.height;
  if(!bitmap||bitmap.width!==w||bitmap.height!==h){
   bitmap=g.createImageData(w,h);zbuf=new Float32Array(w*h);
  }
  let out=bitmap.data;out.fill(0);zbuf.fill(-Infinity);
  for(const part of parts){
   const {geo:{v,idx,side},r,shift,c,alpha,finish}=part;
   const a=new Float32Array(v.length);
   for(let i=0;i<v.length;i+=3){
    let x=v[i],y=v[i+1],z=v[i+2];
    a[i]=w/2+scale*(x*r[0]+y*r[1]+z*r[2]+shift[0]);
    a[i+1]=h/2-scale*(x*r[3]+y*r[4]+z*r[5]+shift[1]);
    a[i+2]=x*r[6]+y*r[7]+z*r[8]+shift[2]
   }
   for(let i=0;i<idx.length;i+=3){
    const nx=side[i],ny=side[i+1],nz=side[i+2],Z=nx*r[6]+ny*r[7]+nz*r[8];if(Z<=0)continue;
    const A=3*idx[i],B=3*idx[i+1],C=3*idx[i+2];
    let x=a[A],y=a[A+1],z=a[A+2],u=a[B]-x,vv=a[B+1]-y,l=a[C]-x,m=a[C+1]-y;
    let det=u*m-vv*l;if(det>=-.000001)continue;
    let x0=Math.max(0,Math.ceil(x+Math.min(0,u,l))),x1=Math.min(w-1,Math.floor(x+Math.max(0,u,l)));
    let y0=Math.max(0,Math.ceil(y+Math.min(0,vv,m))),y1=Math.min(h-1,Math.floor(y+Math.max(0,vv,m)));
    if(x1<x0||y1<y0)continue;
    const X=nx*r[0]+ny*r[1]+nz*r[2],Y=nx*r[3]+ny*r[4]+nz*r[5];
    const key=Math.max(0,(-.58*X+.83*Y+.92*Z)/1.37),fill=Math.max(0,.8*X+.2*Y+.56*Z);
    const lum=.49+.42*key+.145*fill+.072*Y;
    const spec=(.084+.158*finish)*Math.pow(Math.max(0,(-.39*X+.35*Y+Z)/1.13),16+42*finish)+.1*(1-Z)**3+.016;
    let red=255*(lum*c[0]+spec),green=255*(lum*c[1]+spec),blue=255*(lum*c[2]+spec);
    const za=a[B+2]-z,zb=a[C+2]-z;
    for(let j=y0;j<=y1;j++){
     for(let k=x0;k<=x1;k++){
      const s=((k-x)*m-(j-y)*l)/det,t=((j-y)*u-(k-x)*vv)/det;
      if(s<-.00001||t<-.00001||t+s>1.00001)continue;
      let depth=z+s*za+t*zb,b=j*w+k;
      if(depth<=zbuf[b])continue;
      zbuf[b]=depth;b*=4;
      if(alpha>=1||!out[b+3]){out[b]=red;out[b+1]=green;out[b+2]=blue;out[b+3]=255*alpha}
      else{out[b]=red*alpha+out[b]*(1-alpha);out[b+1]=green*alpha+out[b+1]*(1-alpha);out[b+2]=blue*alpha+out[b+2]*(1-alpha)}
     }
    }
   }
  }
  g.putImageData(bitmap,0,0)
 }
}
