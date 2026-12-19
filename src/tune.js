let picked=0,currentSlot=2;
function bezelID(s){
 const h=heights[s.height],base=[24,36,48].includes(h)?h:24;
 return ['','Top','Sync_'][s.top]+base+(h===base?'':'@'+h)
}
for(const key of ['gap','rise']){
 $(key).oninput=e=>{
  if(key==='rise')state.height=heights.indexOf(+e.target.value);else state[key]=+e.target.value;
  render()
 }
}
$('resetDims').onclick=()=>{softPreset(state.grip,true);render()};
slotLabels.forEach((label,i)=>{
 const l=document.createElement('label');l.innerHTML=label+'<input id="sl'+i+'" type="range" min="2" max="98" step="1"><output id="so'+i+'"></output><button id="sb'+i+'">封闭</button>';
 $('slotRows').append(l);
 $('sl'+i).oninput=e=>{currentSlot=i;state.slots[i]=+e.target.value;render()};
 $('sl'+i).onfocus=()=>{currentSlot=i;dimsForm(state);spatial.refresh()};
 $('sb'+i).onclick=e=>{e.preventDefault();currentSlot=i;state.slots[i]=slotList(state)[i]?0:null;render()}
});
$('allSlot').onclick=()=>{state.slots.fill(slotList(state)[currentSlot]);render()};
$('resetSlot').onclick=()=>{state.slots=state.grip?[0,0,0,0]:reference.slots.slice();render()};
for(const name of ['editSide','newEdge'])edgeNames.forEach((v,i)=>$(name).add(new Option(v,i)));
for(const name of ['editKind','newKind'])kinds.forEach((v,i)=>$(name).add(new Option(v,i)));
const selector=$('whichPort');
const activeBore=()=>state.added[picked-7];
const extraDefaults=(side,kind,offset=0)=>({side,kind,x:(side<2?-32:side===2?12:18)+offset,z:6.5,w:10,h:kind===0?3:kind===1?3.2:2.4,pitch:6});
function options(){
 selector.replaceChildren();
 for(let i=0;i<7+state.added.length;i++)selector.add(new Option((i+1)+' · '+holeName(state,i),i));
 selector.value=picked
}
selector.onchange=e=>{picked=+e.target.value;$('newEdge').value=sideOf(state,picked);render();$('look').click()};
$('look').onclick=()=>spatial.inspect([3,4,5,6][sideOf(state,picked)]);
$('portEdit').ontoggle=()=>{if($('portEdit').open)$('look').click();else spatial.refresh()};
$('restorePort').onclick=()=>{
 if(picked<7)state.holes[picked]=savedHoles[picked].slice();
 else{state.added.splice(picked-7,1);picked=Math.max(0,picked-1)}
 options();render();$('look').click()
};
$('restoreAllPorts').onclick=()=>{state.holes=structuredClone(savedHoles);state.added=[];picked=0;options();render();$('look').click()};
$('newHole').onclick=()=>{
 const side=+$('newEdge').value,kind=+$('newKind').value;
 const a=extraDefaults(side,kind);
 const bounds=side<2?63:24,orig=a.x;
 for(let j=0;j<180;j++){
  const pos=orig+(j%2?1:-1)*Math.ceil(j/2);
  if(Math.abs(pos)>bounds)continue;
  if(Array.from({length:7+state.added.length},(_,i)=>boreSet(state,i)).flat().every(([f,u,,w])=>f!==side||Math.abs(pos-u)>(w+(kind===1?a.w:kind===2?a.h+a.pitch:a.h))/2+1.2)){a.x=pos;break}
 }
 state.added.push(a);picked=state.added.length+6;options();render();$('look').click()
};
$('editSide').onchange=e=>{
 const a=activeBore();a.side=+e.target.value;
 const r=a.side<2?76:37;a.x=Math.max(-r,Math.min(r,a.x));
 $('newEdge').value=a.side;options();render();$('look').click()
};
$('editKind').onchange=e=>{activeBore().kind=+e.target.value;options();render()};
function issue(s){
 const warnings=new Set(),seen=[];
 for(let i=0;i<7+s.added.length;i++){
  for(const [side,u,z,w,h] of boreSet(s,i)){
   const dx=side<2?76.85:37.45;
   if(Math.abs(u)+w/2>dx-(side<2?10:11))warnings.add((i+1)+' 号靠近角部或缝口，可能切穿边缘');
   if(z-h/2<2.5||z+h/2>lipZ(s)-1.4)warnings.add((i+1)+' 号可能切入背部或屏幕扣边');
   for(const [f,x,y,l,k,j] of seen)if(side===f&&Math.abs(u-x)<(w+l)/2+.8&&Math.abs(z-y)<(h+k)/2+.8)
    warnings.add(i===j?'挂绳桥过窄':(j+1)+' 与 '+(i+1)+' 号间距小于 0.8 mm 或有重叠');
   seen.push([side,u,z,w,h,i])
  }
 }
 return [...warnings].join('，')
}
function formFields(s){
 const side=sideOf(s,picked),L=side<2?76.85:37.45,custom=picked>=7;
 const fields=[['x',side<2?'纵向中心 Y':'横向中心 X',-L,L],['z','孔心离背面',0,+lipZ(s).toFixed(2)]];
 const k=custom?s.added[picked-7].kind:-1;
 if(k<0||k===1)fields.push(['w',k<0?'孔宽':'长轴沿边',.2,L*2]);
 fields.push(['h',k===2?'单孔直径':k===0?'直径':'孔高',.2,16]);
 if(k===2)fields.push(['pitch','两孔中心距',.1,L*2]);
 return fields
}
function changeField(j,value){
 const [name,,lo,hi]=formFields(state)[j];
 if(value===''||!Number.isFinite(+value)){dimsForm(state);return}
 const v=Math.min(hi,Math.max(lo,Math.round(+value*100)/100));
 if(picked<7)state.holes[picked][j]=v;
 else activeBore()[name]=v;
 render()
}
for(let j=0;j<4;j++){
 const l=document.createElement('label');l.id='line'+j;
 l.innerHTML='<span id="pn'+j+'"></span><input id="pr'+j+'" type="range" step="0.01"><input id="pv'+j+'" type="number" step="0.01">';
 $('portRows').append(l);
 $('pr'+j).oninput=e=>changeField(j,e.target.value);
 $('pv'+j).onchange=e=>changeField(j,e.target.value)
}
$('centerPhone').onclick=()=>{
 if(picked<7){
  state.holes[picked].splice(0,2,...savedHoles[picked].slice(0,2));
  render()
 }
};
function holeForm(s){
 const base=savedHoles[picked];
 $('phoneMatch').hidden=!base;
 if(base){
  const delta=portValues(s,picked).slice(0,2).map((v,j)=>Math.round((v-base[j])*100)/100);
  const fmt=v=>(v>0?'+':'')+v.toFixed(2);
  const aligned=delta.every(v=>v===0);
  $('matchReadout').textContent=aligned?'与手机模型居中 · 偏移 0.00 mm':(picked<3?'纵向 ':'横向 ')+fmt(delta[0])+'　深度 '+fmt(delta[1])+' mm';
  $('centerPhone').hidden=aligned
 }

 const custom=picked>=7,fields=formFields(s);
 $('holeCount').textContent='原有 7 · 新增 '+s.added.length;
 $('activeExtra').hidden=!custom;
 if(custom){$('editSide').value=s.added[picked-7].side;$('editKind').value=s.added[picked-7].kind}
 $('restorePort').textContent=custom?'删除新增孔':'还原当前孔';
 for(let j=0;j<4;j++){
  $('line'+j).hidden=!fields[j];if(!fields[j])continue;
  const [key,name,lo,hi]=fields[j],v=custom?s.added[picked-7][key]:s.holes[picked][j];
  $('pn'+j).textContent=name;
  for(const prefix of ['pr','pv']){
   const el=$(prefix+j);el.min=lo;el.max=hi;el.value=v.toFixed(2);el.setAttribute('aria-label',name)
  }
 }
 const warn=issue(s);
 const a=custom?s.added[picked-7]:null;
 $('cordDepth').hidden=a?.kind!==2;
 if(a?.kind===2){
  const depth=channel(a,s.wall);
  $('cordDepth').textContent=depth>.01?'内侧走线槽深 '+depth.toFixed(2)+' mm，孔间桥宽 '+(a.pitch-a.h).toFixed(2)+' mm。':'此处不加走线槽，请检查绳与手机的余量。';
 }
 $('boundsMsg').className='hint'+(warn?' bad':'');
 $('boundsMsg').textContent=warn?'注意，'+warn+'。已按输入值建模。':'背面朝上，机顶和右方为正。孔位以壳中心为零，孔心高度从壳背起算。';
}
options();

function dimsForm(s){
 $('tuning').hidden=!s.seat;
 for(const key of ['gap','rise']){
  const val=key==='rise'?heights[s.height]:s[key];
  $(key).value=val;$(key+'Val').textContent=(val/(key==='gap'?100:10)).toFixed(key==='gap'?2:1)+' mm'
 }
 const slots=slotList(s);
 slots.forEach((v,i)=>{
  $('sl'+i).max=Math.floor((lipZ(s)-2.36)*10);$('sl'+i).disabled=!v;$('sl'+i).value=v||40;$('so'+i).textContent=v?(v/10).toFixed(1):'无缝';
  $('sb'+i).textContent=v?'封闭':'恢复';$('sb'+i).setAttribute('aria-pressed',!v)
 });
 $('allSlot').textContent='四缝同步为'+(slots[currentSlot]?' '+(slots[currentSlot]/10).toFixed(1)+' mm':'封闭');
 const stiff=slots.some(v=>v<70);
 $('flexnote').className=stiff?'hint bad':'hint';
 $('flexnote').textContent=stiff?'短缝或封闭会提高装机阻力。PETG 建议至少保留对角两缝，勿强压手机。':'按背面朝向分左右。封闭会补回侧壁，原配件不变。';
 if(s.seat)$('seatdesc').textContent=s.seat===1?'背板或嵌件单边留 0.04 mm。':'四个凸点各过盈 0.06 mm，先试配，过紧选 S。';
 for(const key of ['wall','lip','back']){
  $(key).value=s[key];$(key+'Val').textContent=s[key].toFixed(2)+' mm'
 }
 $('sizeNote').textContent='屏幕参考面距壳背约 10.86 mm。包边总高 '+lipZ(s).toFixed(2)+' mm。背板向外调厚，内侧承托面不变。'+(s.back!==2.2?' 背板与壳背高差 '+(s.back-2.2).toFixed(2)+' mm。':'');
 holeForm(s)
}
for(const key of ['wall','lip','back'])$(key).oninput=e=>{state[key]=+e.target.value;if(key==="lip")state.slots=slotList(state).map(v=>Math.min(v,Math.floor((lipZ(state)-2.36)*10)));render()};
