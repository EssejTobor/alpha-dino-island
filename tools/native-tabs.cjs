"use strict";
// Playwright emulates a focused page in each tab. Use Edge's native tab
// activation here to test a real visibility transition without opening a window.
const fs=require("node:fs");
const path=require("node:path");
const os=require("node:os");
const {spawn}=require("node:child_process");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
const {root,proof}=require("./browser.cjs");
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"alpha-dino-tabs-"));
const logs={checks:[],remote:[],errors:[]};
let edge,socket,closed;
async function until(f,description,timeout=18000){
  const start=Date.now();
  while(Date.now()-start<timeout){const result=await f();if(result) return result;await delay(80);}
  throw Error("Timed out waiting for "+description);
}
async function main(){
  const exe=process.env.EDGE_EXECUTABLE || path.join(process.env["ProgramFiles(x86)"],"Microsoft/Edge/Application/msedge.exe");
  edge=spawn(exe,["--headless=new","--remote-debugging-port=0","--user-data-dir="+dir,"--no-first-run","--no-default-browser-check","about:blank"],{windowsHide:true,stdio:"ignore"});
  closed=new Promise(resolve=>edge.on("exit",resolve));
  const portFile=path.join(dir,"DevToolsActivePort");
  const address=await until(()=>fs.existsSync(portFile)&&fs.readFileSync(portFile,"utf8").trim().split(/\r?\n/).filter(Boolean).length===2 && fs.readFileSync(portFile,"utf8").trim().split(/\r?\n/),"local DevTools socket");
  socket=new WebSocket("ws://127.0.0.1:"+address[0]+address[1]);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  const pending=new Map();let id=0;
  socket.addEventListener("message",event=>{
    const data=JSON.parse(event.data);
    if(data.id){const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.error?p.reject(Error(data.error.message)):p.resolve(data.result);return;}
    if(data.method==="Network.requestWillBeSent" && /^https?:/i.test(data.params.request.url)) logs.remote.push(data.params.request.url);
    if(data.method==="Runtime.exceptionThrown") logs.errors.push(data.params.exceptionDetails.text);
  });
  function send(method,params={},sessionId){
    const n=++id;return new Promise((resolve,reject)=>{pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params,sessionId}));});
  }
  const target=(await send("Target.getTargets")).targetInfos.find(i=>i.type==="page");
  const session=(await send("Target.attachToTarget",{targetId:target.targetId,flatten:true})).sessionId;
  const cmd=(method,params={})=>send(method,params,session);
  async function read(expression){
    const res=await cmd("Runtime.evaluate",{expression,returnByValue:true});
    if(res.exceptionDetails) throw Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    return res.result.value;
  }
  async function click(id,button="left"){
    const box=await read(id?'(()=>{const b=document.getElementById('+JSON.stringify(id)+').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()':'[innerWidth/2,innerHeight/2]');
    const pos={x:box[0],y:box[1],button,clickCount:1};
    await cmd("Input.dispatchMouseEvent",{type:"mouseMoved",x:pos.x,y:pos.y});
    await cmd("Input.dispatchMouseEvent",{type:"mousePressed",...pos});
    await cmd("Input.dispatchMouseEvent",{type:"mouseReleased",...pos});
  }
  const phase=()=>read("document.body?.dataset.phase");
  logs.browser=(await send("Browser.getVersion")).product;
  await cmd("Page.enable");await cmd("Network.enable");await cmd("Runtime.enable");
  await cmd("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  logs.entry=pathToFileURL(path.join(root,"index.html")).href+"#inspect";
  await cmd("Page.navigate",{url:logs.entry});
  await until(async()=>await phase()==="title","local title");await click("start");await until(async()=>await phase()==="arrival","flight");await click("skip");
  await until(async()=>await phase()==="explore","park");await click(null,"right");await until(async()=>await phase()==="question","blank question");
  const digest='(()=>{const s=IslandInspection.state();return {time:s.time,actors:s.actors,thinkAt:s.thinkAt,health:s.health,score:s.score,supplies:s.supplies,letter:document.querySelector("#answer").value}})()';
  const before=await read(digest);assert.equal(before.letter,"");
  const other=await send("Target.createTarget",{url:"about:blank",background:false});await send("Target.activateTarget",{targetId:other.targetId});
  await until(async()=>await read('document.hidden && document.body.dataset.phase==="paused"'),"native background and pause");
  logs.visWhileAway=await read("document.visibilityState");
  const time=Date.now();await delay(30500);
  assert.deepEqual(await read(digest),before);
  await send("Target.activateTarget",{targetId:target.targetId});
  await until(async()=>await read('!document.hidden && document.body.dataset.phase==="paused"'),"visible but still paused");
  await click("resume");await until(async()=>await phase()==="question","original question");
  assert.deepEqual(await read(digest),before);
  logs.checks.push({name:"Native Edge tab switch while answering; explicit Resume restores untouched question",awayMs:Date.now()-time,simTime:before.time,animals:before.actors.length,letter:before.letter});
  await click("pause");await click("restart");await until(async()=>await phase()==="explore","restart");
  const [x,y]=await read("[innerWidth/2,innerHeight/2]");
  await cmd("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
  await cmd("Input.dispatchKeyEvent",{type:"rawKeyDown",key:"Shift",code:"ShiftLeft",windowsVirtualKeyCode:16,modifiers:8});
  await cmd("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1,modifiers:8});
  await until(async()=>await read("IslandInspection.state().running"),"held sprint");
  await send("Target.activateTarget",{targetId:other.targetId});await until(async()=>await read('document.hidden && document.body.dataset.phase==="paused"'),"exploration background");
  assert.ok(await read("!IslandInspection.state().running && !IslandInspection.state().walking"));
  const paused=await read(digest);await delay(30500);assert.deepEqual(await read(digest),paused);
  await send("Target.activateTarget",{targetId:target.targetId});await until(async()=>await read('!document.hidden && document.body.dataset.phase==="paused"'),"explicit resume after exploring");
  await cmd("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});
  await cmd("Input.dispatchKeyEvent",{type:"keyUp",key:"Shift",code:"ShiftLeft",windowsVirtualKeyCode:16});
  await click("resume");await until(async()=>await phase()==="explore","fresh walk input");
  const s=await read('IslandInspection.state()');assert.equal(s.walking,false);assert.equal(s.running,false);assert.ok(s.time-paused.time<.36);assert.equal(s.health,3);
  logs.checks.push({name:"Native tab switch clears held Shift and walk; health and AI wait for Resume",awaySeconds:30.5,simAdvanceOnResume:s.time-paused.time});
  assert.deepEqual(logs.errors,[]);assert.deepEqual(logs.remote,[]);logs.passed=true;
  console.log(JSON.stringify(logs));await send("Browser.close");
}
main().catch(e=>{logs.failure=String(e.stack||e);console.error(logs.failure);process.exitCode=1;}).finally(async()=>{
  if(socket) socket.close();
  if(edge && edge.exitCode===null){edge.kill();await Promise.race([closed,delay(2000)]);}
  fs.writeFileSync(path.join(proof,"native-tabs.json"),JSON.stringify(logs,null,2)+"\n");
  if(path.dirname(dir)===os.tmpdir()&&path.basename(dir).startsWith("alpha-dino-tabs-")) fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200});
});
