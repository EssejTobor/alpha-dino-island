"use strict";
const assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs");
const {root,launch}=require("./browser.cjs");
async function main(){
  const browser=await launch();
  try{
    const ctx=await browser.newContext({offline:true});
    const page=await ctx.newPage(),errors=[];
    page.on("pageerror",e=>errors.push(String(e)));
    for(const file of ["vendor/three-r187.classic.js","safari-terrain.js","park.js","aircraft-assets/as350.js","equipment.js"])
      await page.addScriptTag({path:path.join(root,file)});
    const checks=await page.evaluate(()=>{
      const T=FlightThree,scene=new T.Scene(),park=DinoIsland.makePark(T,scene,1),result=[];
      const gear=DinoIsland.makeEquipment(T,scene,new T.PerspectiveCamera(),park);
      function check(v,msg){if(!v)throw Error(msg);}
      for(const seed of [1,42,72048,123456,4294967295]){
        park.reset(seed);park.setParkedAircraft(null);
        const terrain=DinoIsland.makeSafariTerrain(seed),tested=[];
        const referenceSites=[{id:"home",x:6,z:50}];
        for(let i=-14;i<=14;i++)for(let j=-14;j<=0;j++){
          const p=terrain.landingPatch(i,j);if(p)referenceSites.push(p);
        }
        function visit(x,z,skip=null){
          const site=park.landingSite(x,z,skip);
          check(site && site.id!==skip,"no site");
          if(Math.abs(x)<1000 && Math.abs(z)<1000){
            const brute=referenceSites.filter(p=>p.id!==skip);
            brute.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)||a.id.localeCompare(b.id));
            check(brute[0].id===site.id,"nearest mismatch "+JSON.stringify([x,z,brute[0],site]));
          }
          park.flightStream(site.x,site.z,.707,.707);
          const floor=park.flightFloor(site.x,site.z);
          check(park.validLanding(site), "clearance failed "+JSON.stringify({seed,x,z,site,floor}));
          check(park.walkable(site.exit.x,site.exit.z,.45),"blocked exit");
          const deck=park.ground(site.x,site.z);
          check(deck>.1 && Math.abs(deck-site.y)<.23,"water or slope");
          let grade=0;
          for(let dx=-2.5;dx<=2.5;dx+=.5)for(let dz=-2.5;dz<=2.5;dz+=.5)grade=Math.max(grade,Math.abs(park.ground(site.x+dx,site.z+dz)-deck));
          check(grade<.23,"skid pitch "+grade);
          return {from:[x,z],site:site.id,at:[site.x,site.z],floor,grade};
        }
        const home=visit(6,50);check(home.site==="home","home site");tested.push(home);
        park.setParkedAircraft({x:6,z:50,yaw:0});check(!park.walkable(6,50,.4),"parked collider");
        park.setParkedAircraft(null);check(park.walkable(6,50,.4),"phantom home helicopter");
        for(const point of [[0,-165],[-113,-34],[218,-232],[128,303],[-885,565],[120015,99309]])
          tested.push(visit(...point));
        tested.push(visit(6,50,"home"));
        // Step forward with a diagonal look-ahead, reverse direction abruptly,
        // and verify all collision points remain within the nine detailed tiles.
        for(let i=-16;i<=16;i++){
          const x=i*4,z=-2*x,sign=i<0?1:-1;
          park.flightStream(x,z,.6*sign,.8*sign);
          const keys=park.activeChunks().map(c=>c.key);check(keys.length===9,"chunk limit");
          for(const dx of [-9,9])for(const dz of [-9,9]){
            check(keys.includes(park.chunkAt(x+dx,z+dz).key),"sweep beyond collision data");
          }
        }
        park.stream(0,35);
        check(park.flightFloor(0,30)-park.ground(0,30)>4,"gateway beam");
        check(park.flightFloor(11,38)-park.ground(11,38)>7,"palm canopy");
        check(park.ground(0,-16)>1 && !park.walkable(12,terrain.riverAt(12),.41),"crossing");
        const site=park.landingSite(130,-70);
        park.stream(site.x,site.z);
        for(const yaw of [0,1.16]){
          const pose={x:site.x,z:site.z,y:site.y,yaw,pitch:0};
          park.setParkedAircraft(pose);gear.flightPose(pose,"foot",0,0);
          const beam=(x,y,z)=>new T.Vector3(x*Math.cos(yaw)+z*Math.sin(yaw)+site.x,site.y+y,z*Math.cos(yaw)-x*Math.sin(yaw)+site.z);
          check(!park.clearSight(beam(-4,1.3,-1),beam(4,1.3,-1)),"pulse through cabin");
          check(!park.portraitClear(beam(-4,1.3,-1),beam(4,1.3,-1)),"portrait through cabin");
          check(park.clearSight(beam(-4,.8,4),beam(4,.8,4)),"empty corridor under tail blocked");
          check(park.clearSight(beam(-4,4,-1),beam(4,4,-1)),"sky above rotor blocked");
          park.setParkedAircraft(null);
          check(park.clearSight(beam(-4,1.3,-1),beam(4,1.3,-1)),"departed aircraft still blocks pulse");
        }
        result.push({seed,tested,parkedCabinOccludesAtYaw:[0,1.16],tailCorridorClear:true});
      }
      return result;
    });
    assert.deepEqual(errors,[]);
    const out=path.join(root,"proof","stage-2");fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,"landing-terrain.json"),JSON.stringify({browser:browser.version(),errors,checks},null,2)+"\n");
    console.log("Passed "+checks.length+" seeds, "+checks.reduce((n,c)=>n+c.tested.length,0)+" landing searches.");
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
