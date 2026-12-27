const profiles=[
 ['PETG 基准','Original',1.40,1.3,0,5,8,'月下猫 · 原七孔与对角安装缝，PETG 包边。'],
 ['墨玉','Ink',2.10,1.5,.24,8,8,'整圈圆弧，握持区无凸纹。黑色素板与同色镜框。'],
 ['潮汐','Wave',2.25,1.6,.32,3,3,'两侧连续加强条，各有八道斜向圆波。适合先试长边外翻。'],
 ['云角','Cloud',2.35,1.7,.30,12,11,'四角独立圆肩延伸到两条邻边。灰色素板搭配橙色镜框。']
];
const materialBanks=[null,null];
function switchMaterial(index){
 if(state.mat[0]===index)return;
 materialBanks[state.mat[0]]=structuredClone({state,last,picked,currentSlot});
 const saved=structuredClone(materialBanks[index]);
 Object.assign(state,saved.state);last.splice(0,last.length,...saved.last);
 picked=saved.picked;currentSlot=saved.currentSlot;options();
 $('newEdge').value=sideOf(state,picked);
}
function softPreset(i,reset=false){
 const a=profiles[i],id=i?26:8;
 if(!reset){state.id=id;last[2]=id;state.outer=[8,a[5]];state.colors[id]=i?[a[6]]:designs[id][2].slice(2)}
 Object.assign(state,{grip:i,wall:a[2],lip:a[3],inset:a[4],seat:1,fit:2,corners:null,focusCorner:0,splitFit:false,linkFit:true,top:2,back:2.2,height:heights.indexOf(30),gap:4,slots:i?[0,0,0,0]:reference.slots.slice(),mat:[i?1:0,0]});
 if(reset){state.added=[];state.holes=structuredClone(savedHoles);picked=0;options()}
}
group('materialTabs',['PETG','TPU 95A'],switchMaterial);
group('grip',profiles.map(a=>a[0]),i=>{
 switchMaterial(i?1:0);
 if(i&&state.grip!==i)softPreset(i);
});
$('inset').oninput=e=>{state.inset=+e.target.value;render()};
function showGrip(s){
 select('materialTabs',s.mat[0]);select('grip',s.grip);
 $('activeMat').textContent=s.mat[0]?'TPU 95A · 黑色':'PETG · 月下猫基准';
 $('gripInfo').hidden=!s.mat[0];
 $('resetDims').textContent=s.mat[0]?'恢复本款参数及孔位':'恢复 PETG 尺寸及孔位';
 $('gripInfo').textContent=profiles[s.grip][7];
 $('inset').value=s.inset;$('insetVal').textContent=s.inset.toFixed(2)+' mm';
 $('gripWarn').textContent=!s.mat[0]?'PETG 与 TPU 独立。点选墨玉、潮汐或云角会切换到 TPU。':s.grip&&s.id<8?'开放式壳体使用原框架。切回圆弧全背后恢复加强结构。':s.grip&&!s.mat[0]?'加强款按 TPU 设计。PETG 封缝后装机可能困难，建议恢复对角缝。':s.id>=8?'当前握持段内宽约 '+(72.1-s.inset*2).toFixed(2)+' mm，避开按键区。切换柔壳款式会套用推荐尺寸并保留 TPU 开孔。':'切换加强款将使用整张背板。';
}
softPreset(0);
materialBanks[0]=structuredClone({state,last,picked,currentSlot});
softPreset(2);
