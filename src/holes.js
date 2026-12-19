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
function holeForm(s){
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
 $('boundsMsg').className='hint'+(warn?' bad':'');
 $('boundsMsg').textContent=warn?'注意，'+warn+'。已按输入值建模。':'背面朝上，机顶和右方为正。孔位以壳中心为零，孔心高度从壳背起算。';
}
options();
