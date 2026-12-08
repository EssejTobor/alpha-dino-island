/* Catalogue extensions. Fossil-based landmarks are separate from invented
   colour, trail placement, temperament, and the two fictional individuals.
   The original eight keep their original factory and display names. */
(() => {
  "use strict";
  const I=window.DinoIsland, original=I.makeCreature, catalogue={};
  const designs=Object.create(null);
  const palettes={
    reed:[0xe3ca9c,0xa78c65,0x536c65,0x354949,0xd6ad70],
    ochre:[0xe1c89f,0xb09562,0x837449,0x514d34,0xcbaa74],
    ember:[0xe2be8c,0xab7455,0x73503e,0x463c38,0xd4aa70],
    ash:[0xcebea1,0x919b90,0x586c68,0x374a48,0xc9ab83],
    moss:[0xd5c697,0x969566,0x617252,0x3d5045,0xc4ad78],
    slate:[0xd4c2a6,0x86969b,0x526573,0x394451,0xc7ab86],
    dusk:[0xcebd9e,0x8b7c6f,0x605362,0x3d4147,0xc49a79],
    chalk:[0xd8d2bc,0xbbc1b5,0x9baba4,0x71827e,0xe4e3cc],
    clay:[0xbfb09a,0x988d78,0x746e60,0x554f45,0xc7b69a]
  };
  // Section measurements: tail length behind the hips, hip height, trunk
  // half-width/depth, trunk length, shoulder height, skull-base Z/height,
  // skull length/half-width/depth and height at the tail tip (all metres).
  let shoreExpansion=false;
  function add(name,family,landmark,habitat,predator,shape,palette,walk,run,turn,extra={}) {
    const key=name.replace(/ /g,"").toLowerCase();
    const [tail,hip,width,depth,trunk,shoulder,headZ,headY,headLength,headWidth,headDepth,tipY]=shape;
    const biped=["hunter","raptor","bird","claw","smallbeak","alpha"].includes(family);
    const design={family,landmark,tail,hipHeight:hip,width,depth,trunk,shoulder,headZ,headY,
      headLength,headWidth,headDepth,tipY,biped,pigments:palettes[palette],bands:extra.bands||6,
      stride:extra.stride || hip*(biped?.81:.78), ...extra};
    designs[key]=Object.freeze(design);
    // Keep existing habitat keys while teaching the film creature's name.
    const displayName=family==="alpha"?"Indominus rex":family==="delta"?"Distortus rex":name;
    const entry={name:displayName,letter:displayName[0],predator,habitat,walkSpeed:walk,runSpeed:run,alertRange:extra.alertRange||(predator?16:11),
      turnRate:turn,reachHeight:hip,radius:Math.max(width*1.06,.20),length:tail+headZ+headLength,model:key,enabled:true};
    if(extra.fictional) entry.fictional=true;
    entry.classification="land dinosaur";
    entry.diet=extra.diet || (predator?"carnivore":"herbivore");
    entry.interaction=predator?"stun":"rescue";
    if(shoreExpansion)entry.shoreExpansion=true;
    catalogue[key]=Object.freeze(entry);
  }

  add("Parasaurolophus","duckbill","swept crest","delta",false,
    [4.65,2.23,.73,.83,3.02,1.90,3.15,2.51,1.02,.30,.35,1.42],"reed",.99,2.43,.83,
    {accent:0xc9824e,habit:"listen",pattern:"broken bars"});
  add("Iguanodon","duckbill","thumb spike","delta",false,
    [4.54,2.27,.89,.99,3.22,2.02,3.24,2.36,1.03,.30,.34,1.32],"ochre",.96,2.57,.80,
    {accent:0xcbb27d,habit:"step",bands:4});
  add("Giganotosaurus","hunter","blade skull","delta",true,
    [6.25,3.08,.87,.97,3.81,2.83,3.56,3.23,1.79,.38,.47,2.16],"ember",1.79,5.32,.92,
    {accent:0xb76642,fingers:3,arm:.49,habit:"survey",bands:5});
  add("Diplodocus","sauropod","whip tail","pass",false,
    [12.32,3.51,1.10,1.29,5.22,3.04,8.61,2.74,.83,.24,.235,1.63],"slate",1.18,2.12,.55,
    {habit:"sweep",bands:7});
  add("Edmontosaurus","duckbill","wide bill","delta",false,
    [4.94,2.40,.87,.96,3.38,1.93,3.31,2.18,1.14,.375,.38,1.32],"moss",1.05,2.64,.85,
    {habit:"browse",bands:4});
  add("Falcarius","claw","curved hands","pass",false,
    [1.96,.99,.274,.344,1.15,1.01,1.56,1.39,.285,.079,.087,.77],"reed",1.16,3.37,1.58,
    {accent:0xb78051,arm:.89,feathers:"shag",habit:"pluck",bands:7});
  add("Heterodontosaurus","smallbeak","tusks","pass",false,
    [.70,.39,.096,.123,.44,.36,.402,.439,.181,.052,.061,.30],"ember",.82,2.65,2.13,
    {arm:.55,habit:"peck",bands:6});
  add("Jobaria","sauropod","arched neck","pass",false,
    [8.61,4.15,1.36,1.48,5.57,4.40,7.28,6.92,.85,.30,.29,2.16],"ochre",1.01,1.94,.48,
    {habit:"reach",bands:4});
  add("Kentrosaurus","spike","paired spikes","pass",false,
    [2.70,1.30,.46,.57,1.73,.92,1.67,.74,.352,.112,.13,.88],"moss",.81,1.82,.74,
    {accent:0xba794e,habit:"flank",bands:5});
  add("Lambeosaurus","duckbill","hatchet crest","delta",false,
    [4.74,2.30,.77,.89,3.27,1.93,3.02,2.51,.934,.292,.341,1.44],"ember",1.01,2.42,.82,
    {accent:0xc28f4b,habit:"call",bands:6});
  add("Maiasaura","duckbill","orbital ridge","delta",false,
    [4.57,2.10,.83,.91,3.22,1.79,3.04,2.11,1.025,.32,.33,1.20],"ochre",.94,2.33,.79,
    {accent:0xae7852,habit:"nuzzle",bands:5});
  add("Nigersaurus","sauropod","tooth rake","delta",false,
    [4.01,1.64,.59,.71,2.63,1.66,3.77,1.07,.474,.255,.136,.82],"reed",.87,1.68,.77,
    {habit:"rake",bands:8});
  add("Ornithomimus","bird","runner wings","pass",false,
    [1.91,1.02,.201,.255,.96,.96,1.18,1.53,.302,.077,.083,.86],"ash",1.84,5.44,1.88,
    {arm:.84,feathers:"wing",habit:"dart",bands:6});
  add("Qianzhousaurus","hunter","longirostrine","pass",true,
    [3.97,1.97,.49,.57,2.36,1.74,2.08,1.98,1.09,.197,.215,1.35],"ochre",1.75,5.28,1.29,
    {accent:0xb08a4f,fingers:2,arm:.34,habit:"trail",bands:8});
  add("Rajasaurus","hunter","median horn","pass",true,
    [3.65,1.87,.59,.62,2.30,1.73,1.94,1.96,.834,.245,.284,1.22],"dusk",1.44,4.24,1.08,
    {accent:0xbc8056,fingers:3,arm:.28,habit:"rush",bands:5});
  add("Utahraptor","raptor","sickle claw","pass",true,
    [2.76,1.28,.334,.406,1.47,1.18,1.32,1.37,.569,.137,.160,.98],"slate",1.71,5.20,1.54,
    {accent:0xb27a54,fingers:3,arm:.88,sickle:true,feathers:"wing",habit:"pounce",bands:7});
  add("Wendiceratops","frill","curled frill","delta",false,
    [2.47,1.66,.72,.79,2.16,1.55,1.92,1.61,.938,.343,.262,.66],"ember",.91,2.34,.93,
    {accent:0xb8734e,habit:"bow",bands:6});
  add("Xenoceratops","frill","paired crown","pass",false,
    [2.49,1.61,.71,.78,2.08,1.59,1.83,1.56,.899,.351,.263,.71],"ash",.93,2.31,.87,
    {accent:0xb18d59,habit:"present",bands:6});
  add("Yutyrannus","hunter","shaggy coat","pass",true,
    [4.74,2.43,.65,.77,2.91,2.27,2.67,2.65,1.02,.252,.305,1.77],"ash",1.52,4.32,.99,
    {accent:0xad7650,fingers:3,arm:.59,feathers:"coat",habit:"ruffle",bands:4});
  add("Zuul","armor","tail club","pass",false,
    [3.22,1.13,.76,.56,2.09,1.13,1.84,.91,.678,.296,.170,.78],"ochre",.73,1.64,.74,
    {accent:0x9c784d,habit:"brace",bands:4});
  add("Alpha Hybrid","alpha","quilled hide","pass",true,
    [6.12,3.23,.80,.97,3.62,3.06,4.18,3.39,1.73,.405,.454,2.07],"chalk",1.65,4.91,1.23,
    {accent:0xc3c9b9,fingers:4,arm:.91,habit:"track",fictional:true,bands:5});
  add("Delta Crest","delta","distended cranium","delta",true,
    [6.65,2.94,1.22,1.37,3.92,3.79,5.02,3.47,2.27,.74,.71,1.76],"clay",1.11,3.44,.70,
    {accent:0xb3966e,fingers:2,arm:.51,habit:"heave",fictional:true,bands:4});

  shoreExpansion=true;
  // The shore expansion uses the same animated land rigs as the inland safari.
  add("Apatosaurus","sauropod","stocky neck","delta",false,
    [9.5,3.4,1.30,1.37,4.9,3.56,7.6,3.55,.88,.28,.25,1.42],"moss",1.03,1.95,.52,
    {habit:"sweep",bands:4});
  add("Oviraptor","bird","beak crest","valley",false,
    [.80,.62,.18,.21,.62,.73,.78,.97,.20,.09,.13,.45],"ember",1.45,4.20,1.77,
    {arm:.74,accent:0xbe843f,feathers:"wing",habit:"peck"});
  add("Ceratosaurus","hunter","nose horn","forest",true,
    [2.85,1.60,.48,.53,1.78,1.52,1.60,1.72,.78,.23,.28,.95],"ember",1.53,4.62,1.21,
    {arm:.36,fingers:4,accent:0xe1ac68,bands:7,habit:"rush"});
  add("Deinonychus","raptor","sickle claw","forest",true,
    [1.62,.78,.19,.24,.72,.77,.76,.90,.35,.09,.10,.54],"ochre",1.84,5.45,1.75,
    {arm:.90,sickle:true,fingers:3,feathers:"wing",accent:0xcc8943,habit:"pounce"});
  add("Corythosaurus","duckbill","helmet crest","delta",false,
    [3.94,1.98,.72,.78,2.58,1.81,2.83,2.43,.78,.26,.31,1.24],"ash",1.01,2.54,.92,
    {accent:0xd89960,bands:5,habit:"call"});
  add("Gallimimus","bird","runner wings","valley",false,
    [2.83,1.52,.31,.37,1.38,1.52,1.59,2.30,.40,.10,.12,1.23],"reed",2.15,5.85,1.73,
    {arm:.93,feathers:"wing",habit:"dart",bands:4});
  add("Styracosaurus","frill","six long spikes","valley",false,
    [2.15,1.54,.72,.79,2.22,1.46,1.97,1.47,.93,.33,.27,.65],"moss",.92,2.24,.96,
    {accent:0xbc8461,habit:"present"});
  add("Baryonyx","hunter","fish snout","marsh",true,
    [3.78,2.08,.53,.67,2.79,1.96,2.55,2.00,1.19,.18,.21,1.42],"slate",1.52,4.36,1.06,
    {accent:0xa47c48,fingers:3,arm:.85,bands:9,habit:"trail"});
  for(const [name,base,scale,breadth,reach,palette,habitat,landmark] of I.watershedLand || []){
    const d=designs[base],s=catalogue[base];
    const shape=[d.tail,d.hipHeight,d.width,d.depth,d.trunk,d.shoulder,d.headZ*reach,d.headY,
      d.headLength,d.headWidth*breadth,d.headDepth,d.tipY].map(n=>n*scale);
    const hunter=name==="Coelophysis" || name==="Herrerasaurus";
    const extra={habit:hunter?"trail":d.habit,accent:palettes[palette][4],bands:Math.max(3,d.bands+Math.round(scale)),
      arm:landmark==="scythe claws"?1.26:d.arm,fingers:d.fingers};
    const family=hunter?"hunter":d.family;
    if(d.feathers && !hunter && name!=="Plateosaurus")extra.feathers=d.feathers;
    add(name,family,landmark,habitat,hunter || s.predator,shape,palette,s.walkSpeed/Math.pow(scale,.15),
      s.runSpeed/Math.pow(scale,.18),s.turnRate/Math.sqrt(scale),extra);
  }
  add("Indoraptor","raptor","long grasping arms","forest",true,
    [2.88,1.48,.40,.51,1.48,1.41,1.66,1.48,.71,.23,.25,1.0],"ash",1.72,5.2,1.56,
    {fictional:true,arm:1.02,fingers:4,sickle:true,habit:"track",accent:0xb89d51});

  const marine=(name,length,radius,predator,classification="marine reptile",diet="carnivore",habitat="ocean")=>Object.freeze({name,letter:name[0],length,radius,predator,
    reachHeight:.35,walkSpeed:.95,runSpeed:4.4,turnRate:1.2,alertRange:0,
    habitat,classification,diet,interaction:predator?"stun":"observe",aquatic:true,enabled:true,model:name.toLowerCase()});
  catalogue.mosasaurus=marine("Mosasaurus",12.2,1.18,true);
  catalogue.plesiosaurus=marine("Plesiosaurus",5.7,.85,false);

  for(const [name,classification,diet,interaction,habitat,length,radius] of I.watershedSwimmers || []){
    catalogue[name.toLowerCase()]=marine(name,length,radius,interaction==="stun",classification,diet,habitat);
  }
  const originalSpecies=Object.fromEntries(Object.entries(I.species).map(([key,s])=>[key,Object.freeze({
    ...s,classification:"land dinosaur",diet:s.predator?"carnivore":"herbivore",interaction:s.predator?"stun":"rescue"
  })]));
  I.species=Object.freeze({...originalSpecies,...catalogue});
  I.expansionSpecies=Object.freeze(I.expansionSpecies.filter(row=>
    !Object.hasOwn(designs,row.name.replace(/ /g,"").toLowerCase())));
  I.makeCreature=function makeCreature(T,key,variant=.5) {
    if (!Object.hasOwn(designs,key)) return original(T,key,variant);
    return I.makeExpeditionCreature(T,key,I.species[key],designs[key],variant);
  };
})();
