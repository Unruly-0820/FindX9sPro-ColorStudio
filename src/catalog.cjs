const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../qa')+'/';fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 const errors=[],requests=[];
 try{
 const p=await b.newPage({viewport:{width:1270,height:890}});
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message.slice(0,200))});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));errors.push(m.text().slice(0,130))}});
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../ColorStudio.html')).href);
 const wait=async(ms=440)=>p.waitForTimeout(ms);
 const click=async id=>p.locator('#'+id).click({timeout:4000});
 const choose=async(id,n)=>p.locator('#'+id+' button').nth(n).click({timeout:4000});
 const down=async(id,n)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:13000}),click(id)]);await d.saveAs(dir+n);console.log(n,d.suggestedFilename())};
 const ready=async()=>p.waitForFunction(()=>document.querySelector('#viewer').dataset.model===plan(state).plates.map(p=>p.key).join('/')&&document.getElementById('stageStatus').hidden,null,{timeout:18000});
 await p.waitForFunction(()=>document.querySelector('#viewer').dataset.model,null,{timeout:20000});
 await ready();

 await choose('materialTabs',0);await ready();
 const entries=await p.evaluate(()=>designs.map(d=>d.slice(0,2)));
 fs.writeFileSync(dir+'catalog.json',JSON.stringify(entries));
 for(const [i,[title,n]] of entries.entries()){
  if([0,4,8].includes(i))await choose('mode',i/4);
  await choose('models',i);await ready();await down('export3mf',n+'.3mf');
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1});

