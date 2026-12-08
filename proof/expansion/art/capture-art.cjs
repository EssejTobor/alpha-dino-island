"use strict";
// Development capture only. The playable game and the HTML study both run
// offline without Node, Playwright or FFmpeg.
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const {once}=require("node:events"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const out=__dirname,study=pathToFileURL(path.join(out,"model-study.html")).href;
async function capture(){
  const browser=await chromium.launch({channel:process.env.ISLAND_BROWSER||"msedge",headless:true});
  try {
    const context=await browser.newContext({offline:true,viewport:{width:1620,height:880},deviceScaleFactor:1});
    const page=await context.newPage(),errors=[],remote=[];
    page.on("pageerror",err=>errors.push(String(err)));
    page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
    page.on("request",r=>{if(/^https?:/.test(r.url()))remote.push(r.url());});
    async function open(query){
      await page.goto(study+"?"+query,{waitUntil:"load"});await page.waitForFunction(()=>window.artReady);
    }
    async function shot(name,query){
      await open(query);await page.screenshot({path:path.join(out,name+".png")});console.log(name);
    }
    for(const view of ["side","quarter"])for(let batch=0;batch<3;batch++){
      await shot("roster-"+view+"-"+(batch+1),"view="+view+"&batch="+batch);
    }
    await shot("film-comparison","view=film");await shot("film-recognition","view=film&blind=1");
    await page.setViewportSize({width:1280,height:720});await open("view=motion");
    const fps=24,frameCount=156,videoPath=path.join(out,"film-motion.mp4");
    const encoder=spawn("ffmpeg",["-v","error","-y","-f","image2pipe","-framerate",String(fps),
      "-i","pipe:0","-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","19","-movflags","+faststart",videoPath],
      {windowsHide:true,stdio:["pipe","ignore","pipe"]});
    let problem="";encoder.stderr.on("data",b=>problem+=b.toString());
    const done=once(encoder,"close");
    for(let frame=0;frame<frameCount;frame++){
      await page.evaluate(t=>window.artFrame(t),frame/fps);
      const bytes=await page.screenshot({type:"jpeg",quality:92});
      if(!encoder.stdin.write(bytes))await once(encoder.stdin,"drain");
    }
    encoder.stdin.end();const [code]=await done;assert.equal(code,0,problem);
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.ok(fs.statSync(videoPath).size>40000);
    console.log("film-motion.mp4",frameCount+" frames",fps+" fps",browser.version(),"offline, no browser errors");
  } finally {await browser.close();}
}
capture().catch(err=>{console.error(err);process.exitCode=1;});
