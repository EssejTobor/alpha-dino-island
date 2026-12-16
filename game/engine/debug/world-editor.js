// The editor samples a fresh world at rest. A playtest always starts at camp.
window.DinoIsland.openWorldEditor = function (game) {
  "use strict";
  const {I,T,park,S}=game;
  const storageKey="alpha-dino-island.editor.v1";
  const initial={...I.placementDefaults,stride:4};
  const limits={stride:[0,6],gap:[0,40],predators:[0,100],groups:[0,100],size:[2,3]};
  const camp={x:park.start.x,z:park.start.z};
  const state={seed:42,variant:{...initial},side:0,point:{...camp},name:"Trial",stored:true};
  const validSeed=n=>Number.isInteger(n) && n>=0 && n<=4294967295;
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved && saved.version===1 && validSeed(saved.seed) && [0,1].includes(saved.side)
      && typeof saved.name==="string" && saved.name.length<=22 &&
      Object.entries(limits).every(([key,[min,max]])=>{
        const n=saved.variant?.[key];return Number.isInteger(n)&&n>=min&&n<=max;
      })){
      Object.assign(state,{seed:saved.seed,side:saved.side,name:saved.name,variant:saved.variant});
    }
  }catch{state.stored=false;}
  function remember(){
    const {seed,side,name,variant}=state;
    try{
      localStorage.setItem(storageKey,JSON.stringify({version:1,seed,side,name,variant}));
      state.stored=true;
    }catch{state.stored=false;}
  }

  function sample(settings){
    const book=I.makeResidentBook(park,state.seed,null,settings);
    for(const chunk of park.activeChunks())book.visit(chunk);
    const {x,z}=state.point;
    const eye=new T.Vector3(x,park.ground(x,z)+S.eye,z);
    const choices=Array.from(book.records.values(),r=>({r,distance:Math.hypot(r.x-x,r.z-z)}));
    const awake=I.nearestResidents(choices,game.wildlife.capacity);
    const animals=choices.map(({r,distance})=>{
      const spec=I.species[r.key];
      const active=awake.has(r);
      const target=new T.Vector3(r.x,park.ground(r.x,r.z)+spec.reachHeight*.65,r.z);
      const sight=active && !spec.aquatic && distance<=state.haze && park.clearSight(eye,target);
      const near=active && !spec.aquatic && distance<=S.reach;
      const question=near && sight && (spec.predator || r.status==="down");
      return {...r,distance,spec,active,sight,near,question};
    });
    return {animals,active:awake.size,sight:animals.filter(a=>a.sight).length,
      near:animals.filter(a=>a.near).length,questions:animals.filter(a=>a.question).length};
  }

  function survey(){
    const {x,z}=state.point;
    park.stream(x,z);
    state.haze=Math.sqrt(Math.log(2))/game.scene.fog.density;
    state.reach=S.reach;
    state.capacity=game.wildlife.capacity;
    state.terrain=park.terrain;
    state.bounds={...park.map.bounds};
    state.place=park.area(x,z);
    state.results=[sample(null),sample(state.variant)];
    view.render();
  }

  function inspect(point){
    if(!Number.isFinite(point.x+point.z) || Math.max(Math.abs(point.x),Math.abs(point.z))>10000)return false;
    park.stream(point.x,point.z);
    if(!park.walkable(point.x,point.z,S.playerRadius)){
      park.stream(state.point.x,state.point.z);return false;
    }
    state.point={x:point.x,z:point.z};survey();return true;
  }

  function configure(changes){
    if(changes.seed!==undefined){
      if(!validSeed(changes.seed))return false;
      state.seed=changes.seed;
      state.point={...camp};
      park.reset(state.seed);
      game.pilot.reset();
    }
    if(changes.variant){
      state.variant={...state.variant,...changes.variant};
      state.side=1;
    }
    if(changes.side!==undefined)state.side=changes.side;
    if(changes.name!==undefined)state.name=changes.name;
    remember();
    if(changes.variant || changes.seed!==undefined)survey();
    else view.render();
    return true;
  }

  function show(){
    game.equipment.suspend(true);
    game.worldId=null;
    game.reset(state.seed);
    game.setPhase("editor");
    game.held.clear();
    view.visible(true);survey();
  }

  function play(){
    game.worldId=null;
    game.equipment.unlockAudio();
    game.equipment.suspend(false);
    game.reset(state.seed,undefined,state.side?{...state.variant}:null);
    game.nextCheckpoint=Infinity;
    game.notice("Editor test · Progress is temporary. Return to the editor to compare layouts.");
    view.visible(false);
    game.land();
    game.last=performance.now();
  }

  const view=I.createWorldEditorView(state,{play,show,configure,inspect,initial});
  show();
  function snapshot(){
    const survey=state.results[state.side];
    return {seed:state.seed,side:state.side,point:{...state.point},
      animals:survey.animals.map(({id,key,x,z,status,active,groupId})=>({id,key,x,z,status,active,groupId}))};
  }
  return {play,show,snapshot};
};
