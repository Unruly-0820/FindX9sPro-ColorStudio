const canvas=$('scene'),viewer=$('viewer'),surface=$('surface');
let gpu=hardware(canvas),draw=gpu||software(canvas);
let rotation=orient(-12,-29,8),zoom=1,pan=[0,0],p=0,innerPrevious=null,spin=false,active=true,scene=[],visible=[true,true,true,true];
let loading=0,loaded='',request=0,lastTime=0,play=0,tween=null,dirty=true,currentPreset=0,solo=-1,modelOK=false;
const presets=[['立体',-12,-29,8],['背面',0,0,0],['屏面',0,180,0],['左侧',0,90,0],['右侧',0,-90,0],['顶部',90,0,0],['底部',-90,0,0],['内侧',13,151,-6]];
const stops=[0,.34,.65,1],steps=['已装好','取出手机','移开背板','取出镜框'];
const labels=['包边','背板','镜头框','手机'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function action(id,t,cb){
 let b=document.createElement('button');b.textContent=t;b.onclick=cb;$(id).append(b);return b
}
function wake(){
 dirty=true;
 if(active&&!request)request=requestAnimationFrame(frame)
}
function frame(now){
 request=0;
 if(!active)return;
 let dt=Math.min(.06,(now-(lastTime||now))/1000);lastTime=now;
 if(spin){rotation=mul(ry(dt*.48),rotation);dirty=true}
 if(tween){
  let t=clamp((now-tween.start)/tween.ms);
  rotation=tween.at(smooth(t));dirty=true;
  if(t>=1)tween=null
 }
 if(play){
  p=clamp(p+dt*play/7.5);
  if(!p||p===1){play=0;if(!p)preset(0)}
  progress();dirty=true
 }
 if(dirty&&scene.length){dirty=false;paintScene()}
 if(play||spin||tween)wake()
}
function stopSpin(){
 spin=false;tween=null;currentPreset=-1;select('views',-1);$('spin').setAttribute('aria-pressed','false')
}
function turn(target){
 const from=rotation,inv=[0,3,6,1,4,7,2,5,8].map(k=>from[k]),d=mul(target,inv);
 const angle=Math.acos(clamp((d[0]+d[4]+d[8]-1)/2,-1,1));
 if(reduced||angle<.001){rotation=target;tween=null;wake();return}
 let x=d[7]-d[5],y=d[2]-d[6],z=d[3]-d[1],norm=Math.hypot(x,y,z);
 if(norm<.0001){
  let k=[0,4,8].sort((a,b)=>d[b]-d[a])[0]/4;
  x=d[k*3]+(k===0?1:0);y=d[k*3+1]+(k===1?1:0);z=d[k*3+2]+(k===2?1:0);norm=Math.hypot(x,y,z)
 }
 x/=norm;y/=norm;z/=norm;
 tween={ms:360,start:performance.now(),at:t=>{
  if(t>=1)return target;
  const s=sin(angle*t),c=cos(angle*t),v=1-c;
  return mul([x*x*v+c,x*y*v-z*s,x*z*v+y*s,y*x*v+z*s,y*y*v+c,y*z*v-x*s,z*x*v-y*s,z*y*v+x*s,z*z*v+c],from)
 }};wake()
}
function resetZoom(){zoom=1;pan=[0,0]}
function preset(i){
 if(currentPreset===7&&i!==7&&innerPrevious){visible=innerPrevious;innerPrevious=null;solo=-1;partsUI()}
 if(i===7&&currentPreset!==7)innerPrevious=visible.slice();
 stopSpin();currentPreset=i;select('views',i);resetZoom();
 if(i===7){visible=[true,true,true,false];solo=-1;partsUI()}
 else if(i===2&&!visible[3]&&solo===-1){visible[3]=true;partsUI()}
 turn(orient(...presets[i].slice(1)))
}
function oblique(){
 stopSpin();resetZoom();turn(orient(-8,-65,5))
}
function initStep(){
 innerPrevious=null;
 visible.fill(true);solo=-1;partsUI();
 if(Math.abs(rotation[8])>.72||zoom>1.65||currentPreset===0)oblique();
 else{stopSpin();resetZoom()}
}
function startAt(v){
 if(p===0&&v>0)initStep();
 resume=1;
 play=0;p=clamp(v);if(p===0)preset(0);
 progress();wake()
}
function progress(){
 const k=p<.001?0:p<=.3401?1:p<=.6501?2:3;
 $('pull').value=Math.round(p*1000);
 $('pull').setAttribute('aria-valuetext',Math.round(p*100)+'%');
 $('play3').textContent=play?'Ⅱ 暂停':p===1?'▶ 组装':p>0?'▶ 继续':'▶ 拆解';
 $('explode').textContent=p>.001?'合拢':'展开';
 select('steps',k);
 const item=state.id<8?'嵌件':'背板';
 $('steps').children[2].textContent='移开'+item;
 const notes=['选择零件可切换显隐，双击零件名称可单独查看。','先松开屏幕侧卡边，再取出手机。机身运动示意未模拟壳体弹性。','从壳内取出'+item+'，宽边朝手机。','从壳内斜取镜头框，装回时让长凸边靠近'+item+'。'];
 if(play<0)notes.splice(1,3,'最后放回手机，逐角确认扣合。机身运动为示意。','将'+item+'从壳内放入，窄面朝外。','先把镜头框斜放越过卡边，再放平入座。');
 $('stepnote').textContent=notes[k]
}
function partsUI(){
 for(let i=0;i<4;i++){
  let b=$('part3d'+i),c=actual(state)[[0,2,1,0][i]];
  let tag=i===1&&state.id<8?'嵌件':labels[i];
  b.innerHTML='<i style="background:'+(i===3?'#85d1d6':hex[c])+'"></i>'+tag;
  b.setAttribute('aria-pressed',visible[i]);
  b.title=(i===3?'青色手机示意模型':'第 '+(i+1)+' 盘 · '+tag)+'，双击单独查看';
 }
}
function toggle(i,only){
 innerPrevious=null;
 play=0;
 if(only){visible=visible.map((_,j)=>i===j);solo=i;resetZoom()}
 else{
  if(visible.filter(Boolean).length===1&&visible[i])visible.fill(true);
  else visible[i]=!visible[i];
  solo=visible.filter(Boolean).length===1?visible.indexOf(true):-1
 }
 partsUI();progress();wake()
}
// Invert the tested inside-insertion path. The last distance is expanded for inspection.
function offsets(){
 const u=smooth(p/.34),v=smooth((p-.34)/.31),t=clamp((p-.65)/.35);
 const poses=[{r:I,s:[0,0,0]},{r:I,s:[0,0,-99*v]},{r:I,s:[0,0,0]},{r:I,s:[0,0,-166*u]}];
 const h=heights[state.height]/10,dz=(h+2.2)/2,center=dz-2.2;
 const keys=[[0,0,0,0,-h],[.24,0,0,0,2.82],[.38,0,0,-6,2.82],[.44,0,.48,-6,2.82],[.61,12,.48,-6,2.82],[.67,12,-.9,-6,2.82],[.82,12,-.9,-6,15],[1,12,-.9,-6,51]];
 let j=1;while(keys[j][0]<t)j++;
 const a=keys[j-1],b=keys[j],k=smooth((t-a[0])/(b[0]-a[0])),vals=a.map((x,i)=>x+(b[i]-x)*k);
 const theta=vals[1]*rad,R=ry(theta);
 const P=[-vals[2],vals[3],-vals[4]-35.35*sin(theta)-dz*cos(theta)];
 poses[2]={r:R,s:sub(P,mv(R,[0,0,center]))};
 return poses
}
function paintScene(){
 const box=surface.getBoundingClientRect();if(box.width<2||box.height<2)return;
 const motion=spin||play||tween||points.size;
 const factor=gpu?Math.max(1.6,Math.min(2.5,devicePixelRatio*1.6)):(motion ? .92 : 1.7);
 const W=Math.round(box.width*factor),H=Math.round(box.height*factor);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const poses=offsets(),calls=[];
 let low=[Infinity,Infinity,Infinity],high=low.map(()=>-Infinity);
 for(let e of scene){
  if(!visible[e.group])continue;
  const pose=poses[e.group],r=mul(rotation,pose.r),shift=mv(rotation,pose.s);
  const {lo,hi}=e.geo;
  for(let i=0;i<3;i++){
   let a=shift[i],b=a;
   for(let j=0;j<3;j++){
    let f=lo[j]*r[3*i+j],g=hi[j]*r[3*i+j];a+=Math.min(f,g);b+=Math.max(f,g)
   }
   low[i]=Math.min(low[i],a);high[i]=Math.max(high[i],b)
  }
  calls.push({...e,r,shift})
 }
 let center=low.map((a,i)=>(a+high[i])/2);
 const fit=Math.min((W-44*factor)/(high[0]-low[0]),H/(high[1]-low[1]));
 let scale=fit*.91*zoom;
 for(const a of calls){
  a.shift=sub(a.shift,center);a.shift[0]+=pan[0]*factor/scale;a.shift[1]-=pan[1]*factor/scale;
 }
 calls.sort((a,b)=>b.alpha-a.alpha||a.shift[2]-b.shift[2]);
 draw(calls,scale);dimensions(calls,scale,W,H,factor);
 $('zoomtxt').textContent=Math.round(100*zoom)+'%';
 let svg='<svg viewBox="0 0 80 80" width="100%" height="100%">';
 for(let i of [0,1,2].sort((a,b)=>rotation[6+a]-rotation[6+b])){
  let x=rotation[i],y=-rotation[3+i],c=['#c45a51','#307c63','#3d76b2'][i];
  if(Math.hypot(x,y)<.18)continue;
  svg+='<path d="M40 40l'+x*22+' '+y*22+'" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/><text x="'+(40+x*32)+'" y="'+(44+y*32)+'" fill="'+c+'" text-anchor="middle" font-size="11" font-weight="bold">'+'XYZ'[i]+'</text>'
 }
 $('axis').innerHTML=svg+'<circle cx="40" cy="40" r="3" fill="#436764"/></svg>';
}
function changeZoom(amount,x=0,y=0){
 let next=clamp(zoom*amount,.38,6);
 pan=[x+(pan[0]-x)*next/zoom,y+(pan[1]-y)*next/zoom];zoom=next;wake()
}
const points=new Map();
function drag(dx,dy){
 stopSpin();rotation=mul(rx(dy*.009),mul(ry(dx*.009),rotation));wake()
}
canvas.addEventListener('pointerdown',e=>{
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);canvas.focus({preventScroll:true})
});
canvas.addEventListener('pointermove',e=>{
 const old=points.get(e.pointerId);if(!old)return;
 let cur=[e.clientX,e.clientY],dx=cur[0]-old[0],dy=cur[1]-old[1];
 if(points.size>1){
  let other=[...points].find(([id])=>id!==e.pointerId)[1];
  const len=q=>Math.max(1,Math.hypot(q[0]-other[0],q[1]-other[1]));
  const angle=q=>Math.atan2(q[1]-other[1],q[0]-other[0]);
  stopSpin();rotation=mul(rz(angle(old)-angle(cur)),rotation);pan[0]+=dx/2;pan[1]+=dy/2;changeZoom(len(cur)/len(old))
 }else if(e.shiftKey||e.buttons&6){pan[0]+=dx;pan[1]+=dy;wake()}
 else drag(dx,dy);
 points.set(e.pointerId,cur)
});
for(const event of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(event,e=>{points.delete(e.pointerId);wake()});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();const b=canvas.getBoundingClientRect();changeZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-400,400)*.0016),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)},{passive:false});
canvas.onkeydown=e=>{
 const keys={ArrowLeft:()=>drag(-15,0),ArrowRight:()=>drag(15,0),ArrowUp:()=>drag(0,-15),ArrowDown:()=>drag(0,15),'0':()=>preset(0),'+':()=>changeZoom(1.2),'-':()=>changeZoom(1/1.2),' ':()=>$('play3').click()};
 if(keys[e.key]){e.preventDefault();keys[e.key]()}
};
$('home3').onclick=canvas.ondblclick=()=>preset(0);
$('near').onclick=()=>changeZoom(1.25);$('far').onclick=()=>changeZoom(.8);
$('spin').onclick=()=>{let next=!spin;stopSpin();spin=next;$('spin').setAttribute('aria-pressed',spin);wake()};
presets.forEach(([s],i)=>action('views',s,()=>preset(i)));select('views',0);
for(let i=0;i<4;i++){
 const b=action('parts3',labels[i],()=>toggle(i,false));b.id='part3d'+i;b.ondblclick=()=>toggle(i,true)
}
$('allOn').onclick=()=>{innerPrevious=null;visible.fill(true);solo=-1;partsUI();resetZoom();wake()};
steps.forEach((s,i)=>action('steps',s,()=>startAt(stops[i])));
$('pull').oninput=()=>startAt(+$('pull').value/1000);
$('explode').onclick=()=>startAt(p>.001?0:1);
let resume=1;
$('play3').onclick=()=>{
 if(play){resume=play;play=0}
 else{
  if(!p)initStep();if(p===1){oblique();visible.fill(true);partsUI()}
  play=p===1?-1:p===0?1:resume
 }
 progress();wake()
};
function large(b){
 viewer.classList.toggle('big',b);document.body.classList.toggle('large',b);
 $('fullscreen').textContent=b?'×':'⛶';$('fullscreen').title=b?'收起预览':'放大预览';
 $('fullscreen').setAttribute('aria-label',$('fullscreen').title);wake()
}
$('fullscreen').onclick=()=>large(!viewer.classList.contains('big'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')large(false)});
function mode(on){
 active=on;viewer.classList.toggle('spatial',on);$('space').hidden=!on;$('flat').hidden=on;
 select('dimension',on?0:1);
 if(!on){large(false);play=0;stopSpin();progress()}else wake()
}
$('use3').onclick=()=>mode(true);$('use2').onclick=()=>mode(false);
$('snap3').onclick=()=>{
 if(!modelOK)return;
 paintScene();const cv=document.createElement('canvas');cv.width=canvas.width;cv.height=canvas.height+90;
 const g=cv.getContext('2d');g.fillStyle='#eaf1f0';g.fillRect(0,0,cv.width,cv.height);g.drawImage(canvas,0,0);g.drawImage(overlay,0,0);
 g.fillStyle='#1b4947';g.textAlign='center';g.font='bold '+Math.min(26,cv.width/30)+'px Microsoft YaHei';g.fillText(title(state),cv.width/2,cv.height-51);
 g.font='18px Microsoft YaHei';g.fillText('OPPO Find X9s Pro   /   X2D     ·     拆解 '+Math.round(p*100)+'%',cv.width/2,cv.height-18);
 const a=document.createElement('a');a.href=cv.toDataURL();a.download='X2D_3D_'+designs[state.id][1]+'.png';a.click()
};
new ResizeObserver(wake).observe(surface);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('stageStatus').textContent='正在恢复三维视图…';$('stageStatus').hidden=false;});
canvas.addEventListener('webglcontextrestored',()=>{gpu=hardware(canvas);draw=gpu;$('stageStatus').hidden=true;wake()});
async function sync(s){
 partsUI();progress();$('cap3').textContent=title(s);
 viewer.dataset.features=JSON.stringify(phone.filter(e=>e.feature!==undefined).map(e=>[e.feature,e.geo.lo,e.geo.hi]));
 const job=++loading,pl=plan(s),keys=pl.plates.map(i=>i.key),id=keys.join('/');
 if(loaded!==id){$('stageStatus').textContent='正在读取三维零件…';$('stageStatus').hidden=false;modelOK=false}
 try{
  if(keys[0].includes('@')){await new Promise(resolve=>setTimeout(resolve,95));if(job!==loading)return}
  const models=await Promise.all(keys.map((k,i)=>getModel(k,i===2)));if(job!==loading)return;
  const layers=[];
  models.forEach((parts,group)=>parts.forEach((geo,j)=>{
   const role=pl.plates[group].idx[j],code=pl.c[role];
   layers.push({geo,group,c:color(hex[code]),alpha:code===13?.48:1,finish:code===13?.62:s.mat[role]?.09:.22})
  }));
  scene=[...layers,...phone];modelOK=true;loaded=id;viewer.dataset.model=id;
  viewer.dataset.triangles=layers.map(e=>e.geo.idx.length/3).join(',');
  viewer.dataset.bounds=JSON.stringify(layers.map(e=>e.geo.lo.concat(e.geo.hi)));
  $('stageStatus').hidden=true;wake()
 }catch(err){
  if(job!==loading)return;console.error(err);$('stageStatus').textContent=err.message?.includes('四角')?err.message:'三维载入失败，请用新版 Chrome 或 Edge 打开。可切换到平面配色。';$('stageStatus').hidden=false
 }
}
return {sync,refresh:wake,inspect:i=>{mode(true);play=0;p=0;innerPrevious=null;visible.fill(true);solo=-1;partsUI();progress();preset(i);wake()},comparison:pin=>{if(pin)mode(false)}};
