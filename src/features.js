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
