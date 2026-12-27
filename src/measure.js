const overlay=$('measure'),pen=overlay.getContext('2d');
let annotated=true;
$('mark').onclick=()=>{annotated=!annotated;$('mark').setAttribute('aria-pressed',annotated);wake()};
function dimensions(calls,scale,W,H,factor){
 if(overlay.width!==W||overlay.height!==H){overlay.width=W;overlay.height=H}
 const g=pen;g.setTransform(factor,0,0,factor,0,0);const w=W/factor,h=H/factor;
 g.clearRect(0,0,w,h);if(!annotated)return;
 const s=state,rise=heights[s.height]/10,cyan='#11645f',gold='#974715',navy='#254766';
 const tags=[],focus=$('portEdit').open&&visible[0]&&p===0&&[3,4,5,6][sideOf(s,picked)]===currentPreset;
 if(focus){
  const c=calls.find(e=>e.group===0);
  for(const [axis,u,t,width,height,rad] of boreSet(s,picked)){const r=Math.min(rad,width*.5,height*.5);
  const to=q=>{const t=plus(mv(c.r,q),c.shift);return [w/2+t[0]*scale/factor,h/2-t[1]*scale/factor]};
  g.beginPath();
  for(let k=0;k<4;k++)for(let j=0;j<=10;j++){
   const a=(k+j/10)*Math.PI/2,X=u+(k===0||k===3?1:-1)*(width/2-r)+r*Math.cos(a),Z=-t+(k<2?1:-1)*(height/2-r)+r*Math.sin(a);
   const pos=to(axis<2?[axis?36.7:-36.95,X,Z]:[X,axis===2?76.85:-76.85,Z]);
   g.lineTo(...pos)
  }
  g.closePath();g.fillStyle='#ff89383a';g.fill();g.lineWidth=1.6;g.strokeStyle='#db640f';g.stroke();}
 }

 function mark(group,a,b,text,col,side){
  if(focus&&!text.includes('号'))return;
  const c=calls.find(e=>e.group===group);if(!c)return;
  const to=q=>{const t=plus(mv(c.r,q),c.shift);return [w/2+t[0]*scale/factor,h/2-t[1]*scale/factor]};
  const u=to(a),v=to(b),x=(u[0]+v[0])/2,y=(u[1]+v[1])/2;
  if(x<0||x>w||y<0||y>h)return;
  tags.push({x,y,u,v,text,col,side})
 }
 mark(2,[12,73,0],[12,73,rise],'镜框 +'+rise.toFixed(1),gold,0);
 const extra=s.id>=8?s.inset:0;mark(0,[-36.05+extra,-5,-6],[-36.05-s.wall,-5,-6],'侧壁 '+(s.wall+extra).toFixed(2)+(s.grip===2&&s.id>=8?' + 握条':''),cyan,0);
 if(visible[0]&&h>245)mark(0,[35.4,39,-10.86347],[35.4,39,-lipZ(s)],'唇高约 '+s.lip.toFixed(1),navy,1);
 const d=(s.seat?s.gap:40)/100;
 mark(0,[0,23.1,-1.8],[0,23.1-d/2,-1.8],'上下总隙 '+d.toFixed(2),navy,1);
 if(s.fit>2){
  const i=s.focusCorner,x=i%2?1:-1,y=i<2?1:-1;
  const [wall,lip]=cornerPairs(s)[i],z=-lipZ(s)+1.1,dr=lip/100/Math.SQRT2;
  mark(0,[32*x,73*y,z],[(32-dr)*x,(73-dr)*y,z],slotLabels[i]+' +'+mmCorner(wall)+'/'+mmCorner(lip),cyan,i%2);
 }
 const slot=currentSlot,z=slotList(s)[slot]/10,x=(slot%2?1:-1)*((slot===2?29:27.55)-(s.fit?.7:1)),y=slot<2?75.9:-75.9;
 mark(0,[x,y,-lipZ(s)],[x,y,z-lipZ(s)],slotLabels[slot]+(z?'缝 '+z.toFixed(1):' 已封闭'),cyan,1);
 if($('portEdit').open&&!p){
  const bores=boreSet(s,picked),[axis,u,t,width,height]=bores[0];
  const pt=q=>axis<2?[axis?36.7:-36.95,q,-t]:[q,axis===2?76.85:-76.85,-t];
  mark(0,pt(u-width/2),pt(bores.at(-1)[1]+width/2),(picked+1)+'号 '+(bores.length===2?'双孔 Ø'+height:width+' × '+height),gold,1)
 }
 if(visible[1]){
  const id=bodyKey(s).slice(0,-5),a=anchors[id];
  if(h>245)mark(1,[a[0]+2,a[1],s.back-2.2],[a[0]+2,a[1],-2.2],'板厚 '+s.back.toFixed(1),cyan,0);
  mark(1,a,a,(s.id<8?'嵌件':'背板')+(s.seat===2?'过盈 0.06':'单边 '+(s.seat?'0.04':'0.08')),s.seat===2?gold:navy,0)
 }
 const small=w<390||h<255,fs=small?10:12,hh=fs+11;
 g.font='600 '+fs+'px "Microsoft YaHei",sans-serif';g.lineJoin='round';g.textBaseline='middle';
 function line(a,b,c,color,width){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.stroke()
 }
 for(const side of [0,1]){
  const list=tags.filter(a=>a.side===side).sort((a,b)=>a.y-b.y);
  let prev=side?12:27;
  list.forEach((t,i)=>{
   const L=g.measureText(t.text).width+17,xx=side?w-L-40:6;
   const yy=Math.max(prev,Math.min(focus?Math.max(25,t.y-75):t.y-hh/2,h-(list.length-i)*(hh+4)-(side?29:40)));
   prev=yy+hh+4;
   const end=[side?xx:xx+L,yy+hh/2],knee=[end[0]+(side?-9:9),end[1]];
   if(focus){
    // Keep the centre of the selected phone feature visible.
    const c=calls.find(e=>e.group===0),[axis,u,z,width,height]=boreSet(s,picked).at(-1);
    const anchor=axis<2?[axis?36.7:-36.95,u,-z+(axis?1:-1)*height/2]:[u,axis===2?76.85:-76.85,-z+(axis===2?-1:1)*height/2];
    const q=plus(mv(c.r,anchor),c.shift),start=[w/2+q[0]*scale/factor,h/2-q[1]*scale/factor];
    for(const [color,lw] of [['#ffffffde',3.4],[t.col,1.35]])line(start,knee,end,color,lw);
    g.beginPath();g.arc(...start,2.6,0,7);g.fillStyle=t.col;g.fill();g.strokeStyle='white';g.lineWidth=1;g.stroke()
   }else{
   for(const [color,width] of [['#ffffffde',3.4],[t.col,1.35]]){
    line(t.u,t.v,t.v,color,width);line([t.x,t.y],knee,end,color,width)
   }
   for(const a of [t.u,t.v]){
    g.beginPath();g.arc(...a,2.6,0,7);g.fillStyle=t.col;g.fill();g.strokeStyle='white';g.lineWidth=1;g.stroke()
   }
   }
   Object.assign(t,{xx,yy,L})
  })
 }
 for(const t of tags){
  g.beginPath();g.roundRect(t.xx,t.yy,t.L,hh,6);g.fillStyle=t.col;g.fill();g.fillStyle='white';g.fillText(t.text,t.xx+8,t.yy+hh/2+.5)
 }
 g.fillStyle='#395d61';g.fillText('设计值 · mm',8,13)
}
