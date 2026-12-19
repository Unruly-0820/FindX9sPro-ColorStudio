const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs');
const dir=path.resolve(__dirname,'../qa')+'/';fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width:1440,height:915}});
 const pic=n=>'data:image/png;base64,'+fs.readFileSync(dir+n+'.png').toString('base64');
 const a=[['Ink','墨玉','平滑圆弧','2.10','71.62','1.5','#343641'],['Wave','潮汐','双侧波纹加强条','2.25','71.46','1.6','#2897ba'],['Cloud','云角','四角加厚圆肩','2.35','71.50','1.7','#ee7429']];
 await p.setContent('<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}body{color:#15383f;background:#fafbf9;margin:0;padding:38px 45px;font:20px "Microsoft Yahei"}header,.row,main{display:flex;align-items:center;justify-content:space-between}header{margin-bottom:25px}header span{font:bold 17px Arial;letter-spacing:2px;color:#406571}h1{margin:0;font-size:32px;letter-spacing:1px}article{width:435px;background:#ebf1f3;border-radius:26px;overflow:hidden}.row{padding:21px 24px 0}b{font-size:26px}i{display:inline-block;width:14px;height:14px;border-radius:50%;margin:0 11px 2px 0}.row span{font-size:17px;color:#3e5863}.back{display:block;width:410px;margin:-2px auto 0}.side{height:58px;position:relative;overflow:hidden;margin:0 0 12px}.side img{position:absolute;width:290px;transform:rotate(-90deg);left:73px;top:-180px;filter:contrast(1.05) brightness(1.1)}footer{font:17px "Microsoft Yahei";padding:17px 0;text-align:center;background:#dfe9ea;color:#204650}aside{font-size:16px;margin:19px 0;color:#536570}</style><header><h1>乘风青　/　柔壳系列</h1><span>OPPO FIND X9s PRO　 ·　 X2D　 /　 TPU 95A + PETG</span></header><main>'+a.map(([n,t,k,w,d,l,c])=>'<article><div class="row"><b><i style="background:'+c+'"></i>'+t+'</b><span>'+k+'</span></div><img class="back" src="'+pic(n)+'"><div class="side"><img src="'+pic(n+'Side')+'"></div><footer>基础壁厚 '+w+'　·　握持内宽 '+d+'　·　唇高 '+l+'</footer></article>').join('')+'</main><aside>单位 mm　 /　 黑色 TPU 包边 · 免胶 PETG 背板和镜框 · 镜框高出壳背 3.0 mm　 /　 模型渲染，手机为示意件</aside>');
 await p.screenshot({path:dir+'../Series.png',fullPage:true});
 }finally{await b.close()}
})();
