const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const [width,touch,fallback] of [[1440,false,false],[390,true,false],[390,true,true]]){
 const p=await browser.newPage({viewport:{width,height:900},hasTouch:touch,isMobile:touch});
 p.setDefaultTimeout(4500);
 if(fallback)await p.route('**/*.mp4',r=>r.abort());
 p.on("pageerror",error=>{throw error});
 const click=async (target,position)=>p.locator(target)[touch?'tap':'click']({position});
 await p.goto(pathToFileURL(process.cwd()+'/Site/index.html').href);
 assert.equal(await p.locator(".play").evaluate(el=>getComputedStyle(el).position),"absolute");
 const advancing=async n=>p.waitForFunction(n=>{const v=document.querySelector('video');return !v.paused && v.currentTime>.35 && v.currentSrc.includes('/'+n+'.') && v.videoWidth>0},n,{timeout:4000});
 await click('.front',{x:55,y:72});
 await advancing(0);
 for(let i=0;i<3;i++){
 if(i)await click('.thumbs button:nth-child('+(i+1)+')');
 await advancing(i);
 const v=await p.locator('video').evaluate(v=>({src:v.currentSrc.split('/').pop(),time:v.currentTime,frames:v.getVideoPlaybackQuality().totalVideoFrames}));
 assert(v.frames>1);if(fallback)assert(v.src.endsWith('.webm'));
 console.log(width,v.src,v.frames);
 await click('.play');assert(await p.locator('video').evaluate(v=>v.paused));
 await click('.play');await advancing(i);
 }
 await click('[aria-label="Next scene"]');await advancing(0);
 await p.locator('.filmbar input').press('End');await p.locator('.filmbar input').press('Home');
 await p.close();
 }
 }finally{await browser.close()}
})()
