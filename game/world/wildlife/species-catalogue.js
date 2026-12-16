(() => {
  "use strict";
  const I = window.DinoIsland;
  const catalogue = I.species = {};
  const designs = I.landDesigns = Object.create(null);
  I.defenseBearings = Object.create(null);
  I.originalBuilds = Object.create(null);
  I.waterwayBuilds = Object.create(null);
  I.swimmerEyes = Object.create(null);
  I.speciesArt = Object.create(null);
  I.originalSpecies = (key, name, letter, predator, habitat, walkSpeed, runSpeed, alertRange, turnRate, reachHeight, radius, length, model) => {
    catalogue[key] = Object.freeze({name, letter, predator, habitat, walkSpeed, runSpeed, alertRange, turnRate, reachHeight, radius, length, model, enabled: true, classification: "land dinosaur", diet: predator ? "carnivore" : "herbivore", interaction: predator ? "stun" : "rescue"});
  };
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

  function addLand(shoreExpansion,name,family,landmark,habitat,predator,shape,palette,walk,run,turn,extra={},displayName=name) {
    const key=name.replace(/ /g,"").toLowerCase();
    const [tail,hip,width,depth,trunk,shoulder,headZ,headY,headLength,headWidth,headDepth,tipY]=shape;
    const biped=["hunter","raptor","bird","claw","smallbeak","alpha"].includes(family);
    const design={family,landmark,tail,hipHeight:hip,width,depth,trunk,shoulder,headZ,headY,
      headLength,headWidth,headDepth,tipY,biped,pigments:palettes[palette],bands:extra.bands||6,
      stride:extra.stride || hip*(biped?.81:.78), ...extra};
    designs[key]=Object.freeze(design);
    const entry={name:displayName,letter:displayName[0],predator,habitat,walkSpeed:walk,runSpeed:run,alertRange:extra.alertRange||(predator?16:11),
      turnRate:turn,reachHeight:hip,radius:Math.max(width*1.06,.20),length:tail+headZ+headLength,model:key,enabled:true};
    if(extra.fictional){entry.fictional=true;entry.pronunciation=extra.pronunciation;}
    entry.classification="land dinosaur";
    entry.diet=extra.diet || (predator?"carnivore":"herbivore");
    entry.interaction=predator?"stun":"rescue";
    if(shoreExpansion)entry.shoreExpansion=true;
    catalogue[key]=Object.freeze(entry);
  }

  I.addLandSpecies = addLand;
  I.addRelatedSpecies = (name,base,scale,breadth,reach,palette,habitat,landmark,options={}) => {
    const d=designs[base],s=catalogue[base];
    const shape=[d.tail,d.hipHeight,d.width,d.depth,d.trunk,d.shoulder,d.headZ*reach,d.headY,
      d.headLength,d.headWidth*breadth,d.headDepth,d.tipY].map(n=>n*scale);
    const hunter=options.hunter === true;
    const extra={habit:hunter?"trail":d.habit,accent:palettes[palette][4],bands:Math.max(3,d.bands+Math.round(scale)),
      arm:options.arm ?? d.arm,fingers:d.fingers};
    const family=hunter?"hunter":d.family;
    if(options.face)extra.face=options.face;
    if(options.display)extra.display=options.display;
    if(options.eyeShell)extra.eyeShell=options.eyeShell;
    if(options.hideStyle)extra.hideStyle=options.hideStyle;
    if(d.feathers && !hunter && options.inheritFeathers !== false)extra.feathers=d.feathers;
    if(options.supports)extra.supports=options.supports;
    addLand(true,name,family,landmark,habitat,hunter || s.predator,shape,palette,s.walkSpeed/Math.pow(scale,.15),
      s.runSpeed/Math.pow(scale,.18),s.turnRate/Math.sqrt(scale),extra);
  };
  const marine=(name,length,radius,predator,classification="marine reptile",diet="carnivore",habitat="ocean")=>Object.freeze({name,letter:name[0],length,radius,predator,
    reachHeight:.35,walkSpeed:.95,runSpeed:4.4,turnRate:1.2,alertRange:0,
    habitat,classification,diet,interaction:predator?"stun":"observe",aquatic:true,enabled:true,model:name.toLowerCase()});
  I.addSwimmer = (name, length, radius, predator, classification, diet, habitat) => {
    catalogue[name.toLowerCase()] = marine(name, length, radius, predator, classification, diet, habitat);
  };
})();
