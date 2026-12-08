"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {randomUUID,createHash}=require("node:crypto");
const {root,launch,open}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
const evidence=path.join(root,"proof","stage-1");
const hash=file=>createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const countFiles=dir=>fs.readdirSync(dir,{withFileTypes:true}).reduce((sum,entry)=>
  sum+(entry.isDirectory()?countFiles(path.join(dir,entry.name)):1),0);

async function main(){
  const base=fs.realpathSync(os.tmpdir()),token=randomUUID();
  const work=fs.mkdtempSync(path.join(base,"Dino Stage One Transfer "));
  assert.equal(path.dirname(fs.realpathSync(work)),base);
  const marker=path.join(work,"check-owner.txt");
  fs.writeFileSync(marker,token,{flag:"wx"});
  let browser;
  try {
    const copy=path.join(work,"Alpha Dino Island");
    fs.cpSync(root,copy,{recursive:true,errorOnExist:true,force:false});
    const copiedFiles=countFiles(copy);
    assert(copiedFiles>manifest.length);
    for(const name of manifest) assert.equal(hash(path.join(root,name)),hash(path.join(copy,name)),name);
    const saves=path.join(copy,"saves");
    fs.mkdirSync(saves,{recursive:true});
    const source=path.join(copy,"proof","stage-1","stage-1-healed-world.json");
    const w=JSON.parse(fs.readFileSync(source));
    const savedFile=path.join(saves,"Dino-Island-"+w.worldId+".json");
    fs.copyFileSync(source,savedFile);
    const resident=w.wildlife.residents.find(r=>r.status==="healed");
    assert(resident);
    browser=await launch();
    const {context,page,errors,remote}=await open(browser,copy,{hash:"#inspect"});
    await page.waitForFunction(()=>window.IslandInspection,null,{timeout:30000});
    const fresh=await page.evaluate(()=>DinoIsland.worldFiles.list().length);
    assert.equal(fresh,0);
    await page.locator("#world-file").setInputFiles(savedFile);
    await page.waitForFunction(()=>document.body.dataset.phase==="explore");
    const transferred=await page.evaluate(id=>{
      const s=IslandInspection.state(),r=IslandInspection.world().wildlife.residents.find(r=>r.id===id);
      return {worldId:s.worldId,seed:s.seed,health:s.health,status:r?.status,key:r?.key,resident:r?.id};
    },resident.id);
    assert.deepEqual(transferred,{worldId:w.worldId,seed:w.seed,health:w.healthUnits/2,status:"healed",key:resident.key,resident:resident.id});
    await page.locator("#pause").click();
    await page.evaluate(()=>{
      window.showDirectoryPicker=async()=>{throw new DOMException("User declined access","NotAllowedError");};
    });
    await page.locator("#choose-folder").click();
    const status=page.locator("#world-status");
    await page.waitForFunction(()=>document.querySelector("#world-status").textContent.includes("download a portable copy"));
    const denial=await status.textContent();
    const download=page.waitForEvent("download");
    await page.locator("#export-world").click();
    const fallback=path.join(work,"after-denial.json");
    await (await download).saveAs(fallback);
    const json=JSON.parse(fs.readFileSync(fallback));
    assert.equal(json.worldId,w.worldId);
    assert.equal(json.wildlife.residents.find(r=>r.id===resident.id).status,"healed");
    // Prefer a browser-owned temporary directory. Edge may deny OPFS to
    // file: origins. In that case, exercise the same close/abort protocol
    // using an isolated directory fixture with a private draft per writer.
    await page.evaluate(async()=>{
      let dir;
      const log=window.writeCheck={opened:0,active:0,peak:0,closed:[],aborts:0,
        interrupt:false,hold:false,waiting:false,release:null,backend:"native OPFS",opfsError:null};
      try{
        const root=await navigator.storage.getDirectory();
        dir=await root.getDirectoryHandle("safari-save-test",{create:true});
      }catch(e){
        log.backend="controlled transactional directory";log.opfsError=e.name;
        const published=new Map();
        dir={async getFileHandle(name){return {
          async getFile(){return new Blob([published.get(name) || ""]);},
          async createWritable(){
            let draft="";
            return {async write(text){draft=text;},async close(){published.set(name,draft);},async abort(){draft="";}};
          }
        };}};
      }
      log.read=async name=>(await (await dir.getFileHandle(name)).getFile()).text();
      window.showDirectoryPicker=async()=>({
        async getFileHandle(name,opts){
          const file=await dir.getFileHandle(name,opts);
          return {async createWritable(){
            const writable=await file.createWritable();
            log.opened++;log.active++;log.peak=Math.max(log.peak,log.active);
            let checkpoint;
            return {
              async write(text){
                checkpoint=JSON.parse(text).checkpoint;
                if(log.interrupt){
                  log.interrupt=false;
                  await writable.write(text.slice(0,Math.floor(text.length/2)));
                  throw new DOMException("Interrupted after partial write","AbortError");
                }
                await writable.write(text);
                if(log.hold){
                  log.hold=false;log.waiting=true;
                  await new Promise(resolve=>{log.release=resolve;});
                  log.waiting=false;
                }
              },
              async close(){await writable.close();log.active--;log.closed.push(checkpoint);},
              async abort(){await writable.abort();log.active--;log.aborts++;}
            };
          }};
        }
      });
    });
    await page.locator("#choose-folder").click();
    await page.waitForFunction(()=>window.writeCheck.closed.length===1);
    const name="Dino-Island-"+w.worldId+".json";
    const before=await page.evaluate(name=>writeCheck.read(name),name);
    await page.evaluate(()=>{writeCheck.interrupt=true;});
    await page.locator("#export-world").click();
    await page.waitForFunction(()=>!DinoIsland.worldFiles.hasDirectory() && writeCheck.aborts===1);
    const after=await page.evaluate(name=>writeCheck.read(name),name);
    assert.equal(after,before);
    const interrupted={checkpoint:JSON.parse(before).checkpoint,aborts:1,byteIdentical:true,message:await status.textContent()};
    await page.locator("#choose-folder").click();
    await page.waitForFunction(()=>writeCheck.closed.length===2);
    await page.evaluate(()=>{writeCheck.hold=true;});
    await page.locator("#export-world").click();
    await page.waitForFunction(()=>writeCheck.waiting);
    const pendingOpened=await page.evaluate(()=>writeCheck.opened);
    await page.locator("#export-world").click();
    const whileHeld=await page.evaluate(()=>({active:writeCheck.active,opened:writeCheck.opened}));
    assert.equal(whileHeld.opened,pendingOpened);assert.equal(whileHeld.active,1);
    await page.evaluate(()=>writeCheck.release());
    await page.waitForFunction(()=>writeCheck.closed.length===4);
    const ordering=await page.evaluate(async name=>({peakConcurrentWriters:writeCheck.peak,
      committed:writeCheck.closed,finalCheckpoint:JSON.parse(await writeCheck.read(name)).checkpoint}),name);
    assert.equal(ordering.peakConcurrentWriters,1);
    assert(ordering.committed.every((n,i,a)=>i===0 || n>a[i-1]));
    assert.equal(ordering.finalCheckpoint,ordering.committed.at(-1));
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    const fixture=await page.evaluate(()=>({backend:writeCheck.backend,opfsError:writeCheck.opfsError}));
    const report={browser:browser.version(),entry:"file:///…/Alpha Dino Island/index.html",offline:true,
      copiedFiles,matchedPlayableFiles:manifest.length,freshCachedWorlds:fresh,transferred,
      permissionDenial:{simulatedPickerError:"NotAllowedError",message:denial,downloadedCheckpoint:json.checkpoint},
      interrupted,ordering,writeFixture:fixture,errors,remote};
    fs.writeFileSync(path.join(evidence,"file-checks.json"),JSON.stringify(report,null,2)+"\n");
    console.log(JSON.stringify(report,null,2));
    await context.close();
  } finally {
    try { if(browser)await browser.close(); }
    finally {
      const absolute=fs.realpathSync(work);
      assert.equal(path.dirname(absolute),base);
      assert(path.basename(absolute).startsWith("Dino Stage One Transfer "));
      assert.equal(fs.readFileSync(marker,"utf8"),token);
      fs.rmSync(absolute,{recursive:true,force:true});
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
