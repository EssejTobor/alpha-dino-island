"use strict";
const path = require("node:path");
const fs = require("node:fs");
const {pathToFileURL,fileURLToPath} = require("node:url");
const root = path.resolve(__dirname,"..");
const proof = process.env.ISLAND_PROOF_DIR || path.join(root,"proof");
async function launch() {
  const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  return chromium.launch({channel:process.env.ISLAND_BROWSER || "msedge",headless:process.env.ISLAND_HEADED !== "1"});
}
async function open(browser, directory=root, options={}) {
  const {hash="", viewport={width:1366,height:768}, init, recordVideo} = options;
  const context = await browser.newContext({viewport,deviceScaleFactor:1,offline:true,recordVideo});
  const page = await context.newPage();
  const errors=[], requests=[], remote=[];
  page.on("request",req => {
    const url=req.url();
    requests.push(url);
    if (/^(https?|wss?|ftp):/i.test(url)) remote.push(url);
    if (url.startsWith("file:")) {
      const relative=path.relative(directory,fileURLToPath(url));
      if(relative.startsWith("..") || path.isAbsolute(relative)) errors.push("Outside playable directory: "+url);
    }
  });
  page.on("websocket",socket=>remote.push(socket.url()));
  page.on("pageerror",err=>errors.push(String(err.stack || err)));
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text());});
  page.on("requestfailed",req=>errors.push(req.url()+" "+JSON.stringify(req.failure())));
  await context.route(/^https?:/i, route=>route.abort());
  if(init) await page.addInitScript(init);
  const url=pathToFileURL(path.join(directory,"index.html")).href+hash;
  const start=Date.now();
  await page.goto(url,{waitUntil:"load"});
  return {context,page,url,errors,requests,remote,start};
}
async function capture(page,name) {
  fs.mkdirSync(proof,{recursive:true});
  await page.screenshot({path:path.join(proof,name+".png"),timeout:40000});
}
module.exports = {root,proof,launch,open,capture};
