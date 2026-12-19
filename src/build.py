from pathlib import Path
import json
here=Path(__file__).resolve().parent
dst=here.parent
read=lambda f:(here/f).read_text(encoding='utf-8-sig')
s=read('swapstudio.html')
module=read('project3mf.js')
atlas,icons,lib=[read('../assets/'+n+'.json') for n in ['atlas','icons','data']]
assert len(json.loads(lib)['models'])==198 and len(json.loads(icons))==27
s=s.replace('乘风青 · 手机壳设计室','乘风青 · 3D 手机壳设计室')
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('let state={','let state={seat:1,')
sub('<div id="cornerline">','<div class="between"><b>包边配合</b><div class="seg" id="seat"></div></div><p class="hint" id="seatdesc"></p><div id="cornerline">')
sub("group('fit',","group('seat',['原版','短缝 S','补偿 P'],i=>state.seat=i);\ngroup('fit',")
sub("select('fit',level(s));", """select('seat',s.seat);
 $('seatdesc').textContent=['原缝高。镜头框上下共 0.40 mm，背板或嵌件单边 0.08 mm。','四缝各缩短 2 mm，镜头框上下共 0.20 mm。背板或嵌件单边 0.04 mm。实测可滑动约 0.4 mm 时可试 P。','四缝各缩短 2 mm，镜头框上下共 0.20 mm。背板或嵌件加四个定位凸点，单点名义过盈 0.06 mm。先空壳试装，过紧请选 S。'][s.seat]+' 同款同接口只换第 1 盘。';
 select('fit',level(s));""")
sub("if(s.top===2)return n+", "if(s.seat)return n+'_'+k+(s.top===2?'_Pair_':'_Old_')+(s.seat===2?'P':'S');\n if(s.top===2)return n+")
sub("['原版','A 轻收','B 加收'][level(s)]","['原版','A 轻收','B 加收'][level(s)]+['',' · 短缝 S',' · 补偿 P'][s.seat]")
sub('保持原版四角内弧和开槽。','保持原版四角内弧和缝宽。')
sub('背板单边间隙 0.08 mm。','可独立选择包边配合。')
sub('请配套打印第 1、3 盘，勿与旧版混装。','已用同步版可沿用原镜头框。旧接口改同步版需更换第 1、3 盘。')
assert "const title='X2D_'+" in module
module=module.replace("const title='X2D_'+","const title='X2D_'+['','SeatS_','SeatP_'][s.seat]+")
sub('seat:1,','wall:1.4,lip:1.3,back:2.2,added:[],gap:4,slots:reference.slots.slice(),holes:structuredClone(savedHoles),seat:1,')
sub('let state={','const reference='+read('datum.json')+',savedHoles=reference.holes;\nlet state={')
sub('mat:[0,0],height:0','mat:[0,0],height:heights.indexOf(30)')
sub('id:5,fit:2','id:8,fit:2')
sub('outer:[9,9]','outer:[8,5]')
sub('const last=[0,5,21]','const last=[0,5,8]')
sub('heights=[24,36,48]','heights=[24,30,36,48,26,28,32,34,38,40,42,44,46]')
sub("group('heights',heights.map","group('heights',heights.slice(0,4).map")
sub('<p class="hint" id="rimdesc"></p>','<p class="hint" id="rimdesc"></p>'+read('tune.html'))
sub(' showPlan(s);',' dimsForm(s); showPlan(s);')
module=module.replace('key:shellKey(s)','key:frameID(s)').replace("key:['','Top','Sync_'][s.top]+h","key:bezelID(s)")
module=module.replace("function project(s){","async function project(s){").replace(" p.plates.forEach((plate,k)=>{"," const resources=await Promise.all(p.plates.map(a=>modelData(a.key)));\n p.plates.forEach((plate,k)=>{").replace('a=stock.models[plate.key]','a=resources[k]').replace("onclick=()=>{","onclick=async()=>{").replace("=project(state);","=await project(structuredClone(state));")
module=module.replace("+'_'+p.h+'_'","+'_'+p.h+(s.seat?'_G'+s.gap+'_L'+s.slot:'')+'_'").replace("+' '+fitname(s)","+' '+fitname(s)+(s.seat?' 缝'+s.slot/10+' 隙'+s.gap/100:'')")
import base64
module=module.replace("+(s.seat?'_G'+s.gap+'_L'+s.slot:'')","+(s.seat?'_G'+s.gap:'')+tagCode(s)").replace("+(s.seat?' 缝'+s.slot/10+' 隙'+s.gap/100:'')","+' 缝'+slotList(s).map(n=>n/10).join('/')+' 隙'+(s.seat?s.gap/100:0.4)")
pkg=dst/'package'
wasm=base64.b64encode((pkg/'manifold.wasm').read_bytes()).decode()
engine=(pkg/'manifold.js').read_text(encoding='utf8').replace('import.meta.url','document.baseURI').replace('export default Module;','')
module=module.replace("key:d[1],name:","key:plateID(s),name:").replace("+d[0]+' PETG'","+d[0]+' PETG '+s.back+'mm'").replace("+' 缝'+slotList(s)","+' 壁'+s.wall+' 唇'+s.lip+' 缝'+slotList(s)")
module+='\n/* Manifold 3.3.2\n'+(pkg/'LICENSE').read_text(encoding='utf8')+'\n*/\n'+engine+'\nconst wasmData="'+wasm+'",plugs='+read('plugs.json')+';\n'+read('size.js')+'\n'+read('cad.js')+'\n'+read('tune.js')
sub('<section>','<section>'+read('grip.html'))
sub(' dimsForm(s);',' showGrip(s); dimsForm(s);')
sub('直边不缩放。','握持段内收另调。')
sub('乘风青 · 3D 手机壳设计室','乘风青 · 柔壳设计室')
sub("let a=designs[state.id][2];state.outer=", "if(state.grip&&state.id===26){const a=profiles[state.grip];state.outer=[8,a[5]];state.colors[26]=[a[6]];render();return}let a=designs[state.id][2];state.outer=")
module=module.replace("const title='X2D_'+", "const title='X2D_'+(s.grip&&s.id>=8?profiles[s.grip][1]+'_':'')+").replace("name:(s.id<8?d[0]:'圆弧')", "name:(s.id<8?d[0]:profiles[s.grip][0])")
module+= '\nconst ridges='+read('ridges.json')+';\n'+read('grip.js')
tpu=json.loads(read('../assets/tpu.json'))
assert tpu['filament_type']==['TPU']
sub('<button class="primary" id="export3mf"','<button id="frameOnly">仅导出包边</button><button class="primary" id="export3mf"')
sub("(s.id<8?'':'圆弧 · ')","(s.id<8?'':s.grip?profiles[s.grip][0]+' · ':'圆弧 · ')")
sub('平面对比使用背视图，切回 3D 可观察侧壁和扣边。','平面图只对比颜色，握条、护角与内收量请看 3D。') if '平面对比使用背视图，切回 3D 可观察侧壁和扣边。' in s else None
module=module.replace('async function project(s){','async function project(s,only=false){').replace('const p=plan(s),ids=p.palette','const p=plan(s);if(only){p.plates.length=1;p.palette=[s.mat[0]?14:p.c[0]];p.slot=()=>1}const ids=p.palette')
module=module.replace('cfg.filament_colour=cfg.default_filament_colour=', 'if(key==="1t")Object.assign(cfg,'+json.dumps(tpu,ensure_ascii=False)+');if(only&&s.mat[0]){cfg.wall_loops="4";cfg.sparse_infill_density="60%"}cfg.filament_colour=cfg.default_filament_colour=')
module=module.replace("const title='X2D_'+", "const title='X2D_'+(only?'Frame_':'')+").replace("$('export3mf').onclick=async()=>{", "$('frameOnly').onclick=$('export3mf').onclick=async ev=>{").replace("const button=$('export3mf'),status=", "const button=ev.currentTarget,status=").replace('await project(structuredClone(state))',"await project(structuredClone(state),button.id==='frameOnly')")
sub('i=>state.mat[p]=i','i=>{if(p===0)switchMaterial(i);else state.mat[1]=i}')
anchor="meta('extruder',p.slot(plate.idx[0]));"
assert anchor in module
module=module.replace(anchor,anchor+"if(!only&&s.mat[plate.idx[0]])config+=meta('wall_loops',4)+meta('sparse_infill_density','60%');")
start=s.index('<aside>'); end=s.index('</aside>',start)+8
oldstage=s[s.index('<div class="stage">',start):s.index('<div class="under',start)]
s=s[:start]+read('panel.html').replace('<!--OLD-->',oldstage)+s[end:]
s=s.replace('</style>',read('stage.css')+'\n</style>')
s=s.replace(" showPlan(s);"," showPlan(s);\n spatial.sync(s);")
s=s.replace("$('pin').onclick=()=>{","$('pin').onclick=()=>{\n spatial.comparison(!pinned);")
s=s.replace('/* PROJECT_MODULE */',module.replace('EMBED_TEMPLATES',lib)+'\nconst anchors='+read('anchors.json')+';const spatial=(()=>{\n'+'\n'.join(read(f) for f in ['geometry.js','renderer.js','measure.js','controller.js'])+'\n})();')
s=s.replace('DATA_JSON',atlas).replace('ICON_JSON',icons)
s=s.replace('正视图不显示高度差。','可切换侧面查看高度。')
s=s.replace('固定的对比款不包含在内。','隐藏、单看、缩放与拆装演示不改变导出内容。')
s=s.replace('</main>','<footer style="padding:18px;text-align:center;font-size:13px;color:#416466">user_4061554140 / -psl　·　模型 CC BY-NC-SA 4.0　·　项目代码 MIT　·　Manifold Apache-2.0</footer></main>')
(dst/'ColorStudio.html').write_text(s,encoding='utf8')
print('Built offline app',len(s))
