// Shapes are pre-deflated offline. Other 3MF entries use the ZIP store method.
const stock=EMBED_TEMPLATES;
const enc=new TextEncoder();
const table=Array.from({length:256},(_,n)=>{for(let j=0;j<8;j++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function checksum(bytes){let c=-1;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (~c)>>>0}
function decode64(str){return Uint8Array.from(atob(str),c=>c.charCodeAt(0))}
function zip3mf(entries){
 const local=[],directory=[];let offset=0,count=0,dirLen=0;
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)];
 const t=new Date(),time=t.getHours()*2048+t.getMinutes()*32+(t.getSeconds()>>1),date=(t.getFullYear()-1980)*512+32*(t.getMonth()+1)+t.getDate();
 for(const [path,value] of Object.entries(entries)){
  const compressed=!!value.deflated,name=enc.encode(path);
  const data=compressed?decode64(value.deflated):typeof value==='string'?enc.encode(value):value;
  const fields=[...u16(20),...u16(0x800),...u16(compressed?8:0),...u16(time),...u16(date),...u32(compressed?value.crc:checksum(data)),...u32(data.length),...u32(compressed?value.size:data.length),...u16(name.length),0,0];
  const head=new Uint8Array([...u32(0x04034b50),...fields,...name]);
  const central=new Uint8Array([...u32(0x02014b50),...u16(20),...fields,...Array(10).fill(0),...u32(offset),...name]);
  local.push(head,data);directory.push(central);offset+=head.length+data.length;dirLen+=central.length;count++;
 }
 const end=new Uint8Array([...u32(0x06054b50),0,0,0,0,...u16(count),...u16(count),...u32(dirLen),...u32(offset),0,0]);
 return new Blob([...local,...directory,end],{type:'model/3mf'})
}
function plan(s){
 const d=designs[s.id],c=actual(s),ids=c.map((v,i)=>s.mat[i]?14:v);
 const palette=[...new Set([...ids.slice(2),ids[0],ids[1]])].filter(v=>v!==14);
 if(ids.includes(14))palette.push(14);
 const slot=i=>palette.indexOf(ids[i])+1;
 const mat=i=>s.mat[i]?'TPU 95A':'PETG';
 const h=heights[s.height];
 return {palette,c,d,h,slot,s,plates:[
  {key:shellKey(s),name:(s.id<8?d[0]:'圆弧')+'包边 '+mat(0)+' '+fitname(s)+(s.top===2?' 同步1mm':' 旧接口'),idx:[0]},
  {key:d[1],name:(s.id<4?desc(s)[2]+' ':s.id<8?'嵌件 ':'背板 ')+d[0]+' PETG',idx:c.slice(2).map((_,i)=>2+i)},
  {key:['','Top','Sync_'][s.top]+h,name:['原版 ','仅内沿1mm ','同步1mm '][s.top]+'内装镜头框 +'+h/10+' mm '+mat(1),idx:[1]}
 ]}
}
function showPlan(s){
 const {c,plates,slot}=plan(s),roles=desc(s);
 $('files').innerHTML=plates.map((p,k)=>'<div class="file"><b>0'+(k+1)+'　'+p.name+'</b><br>'+p.idx.map(i=>'#'+slot(i)+' '+roles[i]+' · '+names[c[i]]).join('　')+'</div>').join('');
}
function thumb(p,k,size){
 const cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d');
 const box=[[30,35,630,1205],[95,476,500,690],[60,40,570,450]][k],factor=.9*size/Math.max(box[2],box[3]);
 function fill(key,color){
  brush.globalCompositeOperation='source-over';brush.clearRect(0,0,690,1275);brush.drawImage(imgs[key],0,0);
  brush.globalCompositeOperation='source-in';brush.fillStyle=hex[color];brush.fillRect(0,0,690,1275);
  g.drawImage(tmp,...box,(size-box[2]*factor)/2,(size-box[3]*factor)/2,box[2]*factor,box[3]*factor)
 }
 if(k===0){fill(bodyKey(p.s),p.c[0]);if(p.s.top===2)fill('pairBridge',p.c[0])}
 if(k===1){fill(imgs[p.d[1]+'Tab']?p.d[1]+'Tab':'panel',p.c[2]);for(let i=3;i<p.c.length;i++)fill(p.d[1]+(i-1),p.c[i])}
 if(k===2)fill(maskName(p.s),p.c[1]);
 return decode64(cv.toDataURL('image/png').split(',')[1])
}
function project(s){
 const p=plan(s),ids=p.palette,n=ids.length,key=String(n)+(ids.includes(14)?'t':'');
 const cfg={...stock.settings['1'],...stock.settings[key]};
 cfg.filament_colour=cfg.default_filament_colour=ids.map(i=>stock.colors[i]);
 cfg.flush_volumes_matrix=[0,1].flatMap(j=>ids.flatMap(i=>ids.map(k=>stock.flush[j*225+15*i+k])));
 const files={...stock.files},xml='<?xml version="1.0" encoding="UTF-8"?>\n';
 const meta=(k,v)=>'<metadata key="'+k+'" value="'+v+'"/>';
 let objects='',build='',config='',plates='',assembly='',links='',sequence={};
 p.plates.forEach((plate,k)=>{
  const a=stock.models[plate.key],num=k+1,path='3D/Objects/object_'+num+'.model',preview='Metadata/plate_'+num+'.png';
  files[path]=a.mesh;
  links+='<Relationship Target="/'+path+'" Id="rel-'+num+'" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>';
  objects+='<object id="'+a.id+'" p:UUID="'+a.objuid+'" type="model"><components>';
  config+='<object id="'+a.id+'">'+meta('name',plate.name)+meta('extruder',p.slot(plate.idx[0]));
  a.parts.forEach((part,j)=>{
   const i=plate.idx[j];
   objects+='<component p:path="/'+path+'" objectid="'+part.id+'" p:UUID="'+part.uuid+'" transform="'+part.transform+'"/>';
   config+=part.part.replace('@FIL@',String(p.slot(i))).replace('@NAME@',desc(s)[i]+' · '+names[p.c[i]]);
  });
  objects+='</components></object>'; config+='</object>';
  build+='<item objectid="'+a.id+'" p:UUID="'+a.itemuid+'" transform="'+a.transform+'" printable="1"/>';
  plates+='<plate>'+meta('plater_id',num)+meta('plater_name',plate.name)+meta('locked',0)+meta('filament_map_mode','Auto For Flush')+meta('gcode_file','')+meta('thumbnail_file',preview)+meta('thumbnail_no_light_file','Metadata/plate_no_light_'+num+'.png')+'<model_instance>'+meta('object_id',a.id)+meta('instance_id',0)+meta('identify_id',num)+'</model_instance></plate>';
  assembly+='<assemble_item object_id="'+a.id+'" instance_id="0" transform="'+a.transform+'" offset="0 0 0"/>';
  files[preview]=files['Metadata/plate_no_light_'+num+'.png']=thumb(p,k,512);
  files['Metadata/plate_'+num+'_small.png']=thumb(p,k,128);
  sequence['plate_'+num]={nozzle_sequence:[],optimal_assignment:[],sequence:[]}
 });
 const title='X2D_'+(s.fit===5?cornerTag(s):['Base','CornerA','CornerB','CornerC','CornerD'][level(s)])+['_Top0_','_Top1_','_Sync1_'][s.top]+p.d[1]+'_'+p.h+'_'+p.c.map((v,i)=>s.mat[i]?'TPU':String(v+1).padStart(2,'0')).join('-');
 const now=new Date().toISOString().slice(0,10);
 files['3D/3dmodel.model']=stock.header.replaceAll('2026-12-14',now).replace('name="Title"></metadata>','name="Title">'+title+'</metadata>')+'<resources>'+objects+'</resources><build p:UUID="2c7c17d8-22b5-4d84-8835-1976022ea369">'+build+'</build></model>';
 files['3D/_rels/3dmodel.model.rels']=xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+links+'</Relationships>';
 files['Metadata/model_settings.config']=xml+'<config>'+config+plates+'<assemble>'+assembly+'</assemble></config>';
 files['Metadata/project_settings.config']=JSON.stringify(cfg);
 files['Metadata/filament_sequence.json']=JSON.stringify(sequence);
 return {blob:zip3mf(files),filename:title+'.3mf'}
}
$('export3mf').onclick=()=>{
 const button=$('export3mf'),status=$('exportStatus');
 try{
  button.disabled=true;
  const {blob,filename}=project(state);
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  status.textContent='已生成 '+filename+'，请查看浏览器下载。';
 }catch(e){status.textContent=e.message?.includes('四角')?e.message:'导出失败，请用 Chrome 或 Edge 重新打开。';console.error(e)}
 finally{button.disabled=false}
};
