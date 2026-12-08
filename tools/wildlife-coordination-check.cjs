"use strict";
// Exercise the shipped decision and locomotion code with controlled terrain and
// visibility. These are deterministic simulation checks, separate from browser footage.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createHash} = require("node:crypto");
const {execFileSync} = require("node:child_process");
const root = path.resolve(__dirname, "..");
global.window = {};
require("../vendor/three-r187.classic.js");
require("../settings.js");
require("../creatures.js");
const T = window.FlightThree;
const names = ["raptor","rex","spino","carno","trike","stego","anky","brachio"];
const firstRuntime = "f603df7dfb017ef4d01f9ea9644705d3f7fe6101";
const evidence = path.join(root,"proof","original-eight","coordination.json");
const dt = 1/30, seed = 81734;
const round = v => Number(v.toFixed(4));
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const angle = v => Math.atan2(Math.sin(v), Math.cos(v));

function fixture(source, clearSight=()=>true, walkable=()=>true) {
  const I = {...window.DinoIsland};
  I.makeCreature = () => ({group:new T.Group(),animate(){},dispose(){}});
  vm.runInNewContext(source,{window:{DinoIsland:I}}, {filename:"wildlife.js"});
  const player = {x:-160,z:-160,yaw:Math.PI};
  const habitats = Object.fromEntries(names.map((key,i)=>[key,[{x:50+i*9,z:20}]]));
  const park = {habitats,relays:[],ground:()=>0,clearSight,walkable,isSafe:()=>false};
  const sim = I.makeWildlife(T,new T.Scene(),park);
  sim.reset(seed,player);
  for (const a of sim.actors) {
    a.active=false;
    a.respawnAt=Infinity;
  }
  let time=0;
  function place(key,x,z,yaw=0) {
    const a=sim.actors.find(b=>b.keys.includes(key));
    // Initialize the selected slot using its actual spawn path. Narrow test
    // corridors may have prevented these animals' original habitat spawns.
    if (!a.model) throw Error("Fixture failed to spawn "+key);
    Object.assign(a,{active:true,tutorial:false,scale:1,temper:1,home:{x,z},yaw,
      state:a.spec.predator?"idle":"graze",speed:0,turnSpeed:0,goal:null,nextThink:1000});
    a.group.rotation.y=yaw;
    a.position.set(x,0,z);
    return a;
  }
  function advance(seconds,observe=()=>{}) {
    for(let i=0;i<Math.round(seconds/dt);i++){
      time+=dt;
      const attacker=sim.step(dt,time,player,0);
      observe(attacker,time);
    }
  }
  return {park,sim,player,place,advance};
}

// A short north/south wall blocks only rays that cross it between its ends.
function wallAtX(at,lowZ,highZ) {
  return (a,b)=>{
    if((a.x-at)*(b.x-at)>=0) return true;
    const hitZ=a.z+(b.z-a.z)*(at-a.x)/(b.x-a.x);
    return hitZ<lowZ || hitZ>highZ;
  };
}
function sensing(source,hunter) {
  const f=fixture(source,wallAtX(3,-3,3));
  const observer=f.place(hunter?"rex":"trike",0,0);
  const hidden=f.place(hunter?"anky":"carno",5.6,0);
  const visible=f.place(hunter?"stego":"spino",0,9);
  f.advance(.1);
  const sight=[hidden,visible].map(b=>f.park.clearSight(observer.position,b.position));
  const response=observer.state;
  const directed=observer.goal && observer.goal.z<observer.position.z;
  return {pass:!sight[0]&&sight[1]&&(hunter?observer.prey===visible:response==="flee"&&!!directed),
    response,hidden:hidden.key,visible:visible.key,sight,target:observer.prey?.key ?? null};
}
function herd(source) {
  const wall=wallAtX(4,-5,2);
  const f=fixture(source,wall);
  const danger=f.place("raptor",0,0);
  const lookout=f.place("trike",7,4.6);
  const follower=f.place("stego",8,0);
  // The rear animal can see the follower. Only the lookout sees danger,
  // and it is too far ahead of the rear animal to directly signal it.
  const rear=f.place("anky",9,-6.7);
  const outlier=f.place("brachio",45,0);
  const directSightAtStart=[lookout,follower,rear].map(b=>wall(b.position,danger.position));
  const notices=["alert","flee","defend"];
  let relay=false,lookoutWarned=false,outlierWarned=false,rearWarned=false;
  f.advance(1,()=>{
    if(notices.includes(lookout.state)) lookoutWarned=true;
    if(notices.includes(follower.state) && !wall(follower.position,danger.position)) relay=true;
    if(notices.includes(rear.state)) rearWarned=true;
    if(notices.includes(outlier.state)) outlierWarned=true;
  });
  f.sim.resolve(danger,true,1);
  f.advance(3);
  let settled=true;
  f.advance(2,()=>{if([lookout,follower,rear].some(a=>notices.includes(a.state)))settled=false;});
  return {pass:directSightAtStart[0]&&!directSightAtStart[1]&&!directSightAtStart[2]&&
    lookoutWarned&&relay&&!rearWarned&&!outlierWarned&&settled,
    directSightAtStart,lookoutWarned,nearbyGrazerRespondedWithoutDirectSight:relay,
    secondHandAlarmReachedRearAnimal:rearWarned,outlierWarned,calmAfterLossOfSignal:settled};
}
function pathMeeting(source) {
  const f=fixture(source);
  // Install the corridor after spawning so habitat selection is independent.
  f.park.walkable=(x,z,r)=>Math.abs(x)+r<=3;
  const north=f.place("trike",0,-5,0),south=f.place("anky",0,5,Math.PI);
  north.state=south.state="wander";
  north.goal={x:0,z:13};south.goal={x:0,z:-13};
  let closest=10,peakTurnRatio=0,crossed=false,inside=true;
  let yaw=[north.yaw,south.yaw];
  f.advance(27,()=>{
    closest=Math.min(closest,distance(north.position,south.position));
    for(const [i,a] of [north,south].entries()){
      peakTurnRatio=Math.max(peakTurnRatio,Math.abs(angle(a.yaw-yaw[i]))/(dt*a.spec.turnRate));
      yaw[i]=a.yaw;
      inside&&=f.park.walkable(a.position.x,a.position.z,a.spec.radius*.65);
    }
    crossed||=north.position.z>south.position.z;
  });
  const clearance=(north.spec.radius+south.spec.radius)*.65;
  return {pass:crossed&&inside&&closest>=clearance-.015&&peakTurnRatio<=1.005,crossed,inside,
    closestCentresM:round(closest),combinedCollisionRadiiM:round(clearance),peakTurnFractionOfLimit:round(peakTurnRatio)};
}
function recycledPursuit(source) {
  let wallClosed=false;
  const f=fixture(source,(a,b)=>!wallClosed || wallAtX(10,-4,4)(a,b));
  const hunter=f.place("rex",0,0);
  const old=f.place("trike",0,17);
  f.advance(.10);
  const oldId=old.id, wasTracking=hunter.prey===old;
  // A patrol object stays allocated as its individual retires and respawns.
  // Replace this slot using the real spawn path before the hunter thinks again.
  old.active=false;old.respawnAt=0;
  wallClosed=true;
  f.park.habitats.trike=[{x:17,z:0}];
  const near=f.place("stego",0,9);
  f.advance(.20);
  const replacementOccluded=!f.park.clearSight(hunter.position,old.position);
  return {pass:wasTracking&&old.active&&old.id!==oldId&&replacementOccluded&&hunter.prey===near,
    wasTracking,slotProducedNewIdentity:old.active&&old.id!==oldId,selected:hunter.prey?.key??null,
    replacementOccluded,nearestAvailable:near.key};
}
function staleWarning(source){
  const f=fixture(source);
  f.advance(4.5);
  const victim=f.place("trike",0,4),hunter=f.place("rex",0,0);
  f.advance(.30);
  const oldId=victim.id,oldWarning=hunter.state==="warn"&&hunter.attack?.id===oldId;
  victim.active=false;victim.respawnAt=0;f.park.habitats.trike=[{x:0,z:4}];
  let newWarning=false,invalidContact=false,replaced=false;
  f.advance(1.9,()=>{
    if(victim.id===oldId)return;
    replaced=true;
    if(hunter.state==="warn"&&hunter.attack?.id===victim.id)newWarning=true;
    if((hunter.state==="strike" || victim.wounds>0) && !newWarning)invalidContact=true;
  });
  return {pass:oldWarning&&replaced&&!invalidContact,oldWarning,replaced,invalidContact};
}
function playerAttackQueue(source){
  const f=fixture(source);
  f.player.x=0;f.player.z=0;
  const pack=[f.place("rex",0,-4,0),f.place("carno",0,2.2,Math.PI)];
  let first=null,peakWarnings=0;
  f.advance(.5,()=>{
    const warnings=pack.filter(a=>a.state==="warn"&&!a.attack?.target);
    peakWarnings=Math.max(peakWarnings,warnings.length);
    first??=warnings[0];
  });
  // Directly use the resolver reached by a successful answer in normal play.
  // UI, question freeze and player recovery are covered by the browser checks.
  if(first)f.sim.resolve(first,true,.5);
  let secondWarned=false,secondHit=false;
  f.advance(4,(attacker)=>{
    const other=pack.find(a=>a!==first);
    if(other.state==="warn")secondWarned=true;
    if(attacker===other)secondHit=true;
  });
  return {pass:!!first&&peakWarnings===1&&secondWarned&&secondHit,
    firstAttacker:first?.key??null,peakSimultaneousWarnings:peakWarnings,secondWarned,secondHit};
}
function run(source){
  const cases={visiblePrey:sensing(source,true),visibleThreat:sensing(source,false),herdAlarm:herd(source),
    sharedPath:pathMeeting(source),recycledPursuit:recycledPursuit(source),staleWarning:staleWarning(source),
    playerAttackQueue:playerAttackQueue(source)};
  return {sha256:createHash("sha256").update(source).digest("hex"),cases,passed:Object.values(cases).every(c=>c.pass)};
}
const report={setup:"Seeded wildlife.js simulation using the actual species, settings and Three.js transforms. Flat fixture ground, synthetic sight and walkability, fixed actors, inert meshes. No rendering or player input.",seed,stepSeconds:dt};
if (process.argv.includes("--baseline")) {
  const source=execFileSync("git",["cat-file","blob",firstRuntime],{cwd:root,encoding:"utf8"});
  report.baseline=run(source);
} else if(fs.existsSync(evidence)) report.baseline=JSON.parse(fs.readFileSync(evidence,"utf8")).baseline;
report.current=run(fs.readFileSync(path.join(root,"wildlife.js"),"utf8"));
fs.mkdirSync(path.dirname(evidence),{recursive:true});
fs.writeFileSync(evidence,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
process.exitCode=report.current.passed?0:1;
