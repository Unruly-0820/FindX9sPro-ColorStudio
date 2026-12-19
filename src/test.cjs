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

 const snapshot=()=>p.evaluate(()=>JSON.stringify(state));
 const originalTPU=await snapshot();await choose('fm',0);await ready();const originalPETG=await snapshot();
 await down('export3mf','PETG.3mf');
 await p.locator('#wall').fill('1.75');await click('sb0');await ready();const changedPETG=await snapshot();
 await choose('materialTabs',1);await ready();assert.equal(await snapshot(),originalTPU);
 await p.locator('#wall').fill('2.5');await choose('rm',1);await ready();const changedTPU=await snapshot();await down('export3mf','TwoTPU.3mf');
 await choose('grip',0);await ready();assert.equal(await snapshot(),changedPETG);
 await click('resetDims');await ready();assert.equal(await snapshot(),originalPETG);
 await choose('fm',1);await ready();assert.equal(await snapshot(),changedTPU);
 await click('resetDims');await ready();assert.equal(await snapshot(),originalTPU);
 await click('mark');
 await p.addStyleTag({content:'#surface{height:790px!important;width:550px!important;background:#ebf1f3!important}#tools,#axis,#zoomtxt{display:none!important}'});
 for(const i of [2,1,3,0]){
  const n=['Original','Ink','Wave','Cloud'][i];
  await choose('grip',i);await ready();await wait(320);await down('export3mf',n+'.3mf');
  await p.locator('#surface').screenshot({path:dir+n+'.png'});
  if(i){
   await choose('views',4);await wait(490);await p.locator('#surface').screenshot({path:dir+n+'Side.png'});
   await choose('views',0);await wait(490)
  }
  if(i)await down('frameOnly',n+'Frame.3mf');
  if(i===3)await p.screenshot({path:dir+'ui.png'});
 }
 await choose('grip',2);await ready();await p.locator('#inset').fill('0.22');await ready();await down('export3mf','Tuned.3mf');
 await click('resetDims');await ready();assert.equal(await p.inputValue('#inset'),'0.32');
 await choose('models',8);await ready();await down('export3mf','Reuse.3mf');
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1});

