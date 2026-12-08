(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
  I.start=(T,renderer,scene,camera,setResolution)=>{
    const S=I.settings, ui=I.makeInterface(), $=ui.el;
    const park=I.makePark(T,scene,824163);
    const wildlife=I.makeWildlife(T,scene,park);
    const equipment=I.makeEquipment(T,scene,camera,park);
    const pilot=I.makePilot(park,equipment);
    const dive=I.makeDive(T,scene,camera,park);
    const travelMode=()=>dive.active?"submarine":pilot.mode;
    const subObserver=()=>({...dive.pose,diving:true,piloting:true});
    let liftHeld=false,diveCourse=[];
    function waterWaypoint(p,towardLake){
      const route=diveCourse;
      let best=Infinity,index=0,fraction=0;
      for(let i=0;i<route.length-1;i++){
        const a=route[i],b=route[i+1],dx=b.x-a.x,dz=b.z-a.z;
        const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);
        const d=(p.x-a.x-t*dx)**2+(p.z-a.z-t*dz)**2;
        if(d<best){best=d;index=i;fraction=t;}
      }
      const a=route[index],b=route[index+1],length=Math.hypot(b.x-a.x,b.z-a.z)||1;
      const t=clamp(fraction+(towardLake?1:-1)*10/length,0,1);
      if(t===1 && towardLake && index+2<route.length && Math.hypot(p.x-b.x,p.z-b.z)<3)return route[index+2];
      if(t===0 && !towardLake && index>0 && Math.hypot(p.x-a.x,p.z-a.z)<3)return route[index-1];
      return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)};
    }
    const visitor=I.createHugVisitor(T,scene,park);
    const player={x:0,z:48,yaw:0,pitch:0};
    let worldId=null,sequence=0,nextCheckpoint=0,hugPending=false,portableStatus="";
    const input={walk:false,x:0,y:0}, held=new Set(), shiftKeys=new Set();
    const aPoint=new T.Vector3(),lookPoint=new T.Vector3(),testPoint=new T.Vector3(),dir=new T.Vector3();
    const r={phase:"loading",prior:null,seed:0,health:S.health,score:0,streak:0,charms:0,completed:new Set(),time:0,protection:0,elapsed:0,arrival:0,encounter:null,relay:null};
    let encounterSerial=0,phaseClock=0,toastUntil=0,walked=0,callAt=17,rafCount=0;
    let best=0,muted=false,quality="standard",sensitivity=1,storage=true;
    let pace="expedition",trackSightings=false,trackedId=null,nextBearing=0;
    const walkSpeed=()=>pace==="stroll"?S.strollSpeed:S.walkSpeed;
    function read(key){try{return localStorage.getItem("alpha-dino-island."+key);}catch{storage=false;return null;}}
    function save(key,value){try{localStorage.setItem("alpha-dino-island."+key,String(value));}catch{storage=false;}}
    best=Math.max(0,Number(read("best"))||0);muted=read("muted")==="true";
    if(read("pace")==="stroll") pace="stroll";
    $("pace").value=pace;
    const savedQuality=read("quality");if(Object.hasOwn(S.quality,savedQuality)) quality=savedQuality;
    const savedSensitivity=Number(read("sensitivity"));if(savedSensitivity>=.5 && savedSensitivity<=1.5) sensitivity=savedSensitivity;
    $("sensitivity").value=String(Math.round(sensitivity*100));$("quality").value=quality;
    function applyQuality(){setResolution(quality);park.setQuality?.(quality);}
    applyQuality();equipment.setMuted(muted);ui.sound(muted);
    function soundToggle(){muted=!muted;equipment.unlockAudio();equipment.setMuted(muted);ui.sound(muted);save("muted",muted);}
    function award(points){r.score+=points;if(r.score>best){best=r.score;save("best",best);}}
    function clearInput(){input.walk=false;input.x=0;input.y=0;liftHeld=false;shiftKeys.clear();dive.clearInput();}
    function setPhase(phase){
      clearInput();r.phase=phase;phaseClock=0;ui.phase(phase);
      equipment.showArm(!dive.active && (["explore","frame","question","result","relay"].includes(phase) || (phase==="paused" && r.prior!=="arrival" && pilot.mode==="foot")));
    }
    function placeCamera(){
      camera.rotation.order="YXZ";camera.rotation.set(player.pitch,player.yaw,0,"YXZ");
      camera.position.set(player.x,park.ground(player.x,player.z)+S.eye,player.z);
      camera.updateMatrixWorld();
    }
    function toast(message,seconds=2){$("toast").textContent=message;$("toast").hidden=false;toastUntil=r.time+seconds;}
    function makeSupply(){
      const group=new T.Group();
      function box(x,y,z,w,h,d,color){
        const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.78}));
        mesh.position.set(x,y,z);group.add(mesh);
      }
      box(0,.28,0,.93,.48,.55,0x977549);box(0,.55,0,1,.11,.61,0xc4ab7b);
      box(-.35,.3,0,.08,.56,.61,0x364c40);box(.35,.3,0,.08,.56,.61,0x364c40);
      for(const side of [-1,1]){
        box(0,.33,side*.282,.36,.105,.023,0xfcf1d7);box(0,.33,side*.282,.105,.34,.023,0xfcf1d7);
      }
      box(0,.61,0,.12,.015,.38,0xfbf0cd);box(0,.61,0,.4,.015,.11,0xfbf0cd);
      scene.add(group);return group;
    }
    const supplyMeshes=Array.from({length:S.pickupCount},makeSupply);
    let supplies=[];
    function resetSupplies(seed){
      const rand=I.random(seed^0x5c9f23);
      const choices=park.supplies.filter(p=>park.walkable(p.x,p.z,.25)).map(p=>({p,rank:rand()})).sort((a,b)=>a.rank-b.rank).map(e=>e.p);
      const cache=choices.findIndex(p=>/cache|hidden/i.test(p.id));
      if(cache>0) choices.unshift(choices.splice(cache,1)[0]);
      supplies=choices.slice(0,S.pickupCount).map((p,i)=>{const mesh=supplyMeshes[i];mesh.position.set(p.x,park.ground(p.x,p.z),p.z);mesh.rotation.y=rand()*Math.PI;mesh.visible=true;return {...p,mesh,used:false};});
      for(let i=supplies.length;i<supplyMeshes.length;i++) supplyMeshes[i].visible=false;
    }
    function reset(seed,watershedX){
      const next=seed===undefined?(crypto.getRandomValues(new Uint32Array(1))[0]):seed>>>0;
      park.reset(next,watershedX);dive.reset("mini");visitor.clear();
      diveCourse=[dive.berth,{x:dive.berth.x,z:park.watershed.route[0].z},...park.watershed.route];
      $("dive-course").value="lake";
      Object.assign(r,{seed:next,prior:null,health:S.health,score:0,streak:0,charms:0,time:0,protection:0,elapsed:0,arrival:0,encounter:null,relay:null});
      r.completed.clear();trackSightings=false;trackedId=null;nextBearing=0;Object.assign(player,park.start,{pitch:0});
      clearInput();toastUntil=0;walked=0;callAt=16;equipment.reset();pilot.reset();
      park.stream(player.x,player.z);
      wildlife.reset(next,player);resetSupplies(next);
      sequence=0;nextCheckpoint=8;hugPending=false;portableStatus="";
      park.relays.forEach(p=>park.setRelayPower?.(p.id,0));
      ui.stats(r);$("toast").hidden=true;
    }
    function land(){
      equipment.land();pilot.reset();Object.assign(player,park.start,{pitch:-.048});placeCamera();
      setPhase("explore");ui.field(player,park.area(player.x,player.z),true);
    }
    const files=I.worldFiles;
    function worldMenu(){
      const worlds=files.list(), list=$("world-list");
      list.replaceChildren(...worlds.map(w=>{
        const option=document.createElement("option");
        option.value=w.worldId;option.textContent="Beach "+w.seed+" · checkpoint "+w.checkpoint;
        return option;
      }));
      list.hidden=$("continue-world").hidden=!worlds.length;
    }
    function notice(text){
      portableStatus=text;
      $("world-status").textContent=text;
      $("title-status").textContent=text;
    }
    function checkpoint(writeFolder=true){
      if(!worldId) return null;
      const e=r.encounter, view={...player};
      if(e && !dive.active){view.yaw=e.fromYaw;view.pitch=e.fromPitch;}
      const retaliation=e?.locked && !e.success && e.actor.spec.predator;
      const home={...park.start,pitch:0};
      const data={formatVersion:4,generatorVersion:2,catalogueVersion:2,watershedX:park.watershed.anchorX,worldId,seed:r.seed,
        checkpoint:++sequence,time:r.time,player:view,lastSafeFoot:{...view},home,
        helicopter:{...pilot.aircraft},mode:travelMode(),
        submarine:{...dive.pose,berthId:"home",...(dive.hull==="atlantic"?{hull:"atlantic"}:{})},lastSafeWater:{...dive.lastSafe},
        healthUnits:Math.max(0,r.health*2-(retaliation?2:0)),protection:Math.max(r.protection,e?r.time+S.recoverySeconds:0),
        streak:r.streak,hugPending,score:r.score,encounters:r.charms,letters:[...r.completed],
        supplies:supplies.filter(p=>p.used).map(p=>p.id),wildlife:wildlife.serialize()};
      storage=files.cache(data);
      if(writeFolder && files.hasDirectory()) saveToFolder(data);
      nextCheckpoint=r.time+8;
      return data;
    }
    async function saveToFolder(data){
      try{
        await files.write(data);
        if(worldId===data.worldId) notice("Folder saved · checkpoint "+data.checkpoint);
      }catch{
        files.releaseDirectory();notice("Folder save interrupted. Use Save World to download a copy.");
      }
    }
    function exportWorld(){
      const data=checkpoint(false);
      if(files.hasDirectory()) return saveToFolder(data);
      files.download(data);notice("Exported checkpoint "+data.checkpoint+". Keep the downloaded JSON in the game folder when copying it.");
    }
    function restore(data){
      files.validate(data,w=>wildlife.validateSave(w));
      reset(data.seed,data.formatVersion===4?data.watershedX:I.watershedAnchor(data.wildlife.regions));
      worldId=data.worldId;sequence=data.checkpoint;
      Object.assign(r,{time:data.time,health:data.healthUnits/2,score:data.score,protection:data.protection,
        streak:data.streak,charms:data.encounters,completed:new Set(data.letters)});
      Object.assign(player,data.mode==="foot"?data.player:data.lastSafeFoot);
      park.stream(player.x,player.z);
      if(!r.health || !park.walkable(player.x,player.z,S.playerRadius)){
        Object.assign(player,park.start,{pitch:-.048});park.stream(player.x,player.z);
        if(!r.health) r.health=S.health;
      }
      equipment.unlockAudio();equipment.suspend(false);equipment.land();
      if(data.formatVersion>=2 && data.healthUnits>0){
        park.stream(data.helicopter.x,data.helicopter.z);
        pilot.restore(data.helicopter,data.mode==="submarine"?"foot":data.mode);
      }else pilot.reset();
      if(data.formatVersion>=3 && data.healthUnits>0) dive.restore(data.submarine,data.lastSafeWater,data.mode==="submarine");
      const observer=dive.active?subObserver():pilot.mode==="foot"?player:airObserver();
      park.stream(observer.x,observer.z);
      wildlife.reset(data.seed,observer,data.wildlife,data.time);
      hugPending=data.hugPending;
      for(const p of supplies){p.used=data.supplies.includes(p.id);p.mesh.visible=!p.used;}
      park.relays.forEach(p=>park.setRelayPower?.(p.id,r.completed.size));
      if(dive.active) dive.placeCamera();else if(pilot.mode==="foot") placeCamera();
      setPhase(dive.active?"submarine":pilot.mode==="foot"?"explore":"piloting");ui.stats(r);checkpoint();toast("World opened · Beach "+data.seed);
    }
    function returnHome(){
      if(r.encounter?.locked && !r.encounter.success && r.encounter.actor.spec.predator){
        r.health=Math.max(0,r.health-1);equipment.sound("bite");
        if(!r.health){r.encounter=null;ui.stats(r);over();checkpoint();return;}
      }
      wildlife.depart(r.time);visitor.clear();r.encounter=null;r.relay=null;
      if(!r.health) r.health=S.health;
      r.protection=r.time+S.recoverySeconds;
      park.stream(park.start.x,park.start.z);
      equipment.unlockAudio();equipment.suspend(false);
      dive.reset();land();wildlife.sync(player,r.time);ui.stats(r);checkpoint();toast("Home · Beach "+r.seed);
    }
    function start(flight,seed){
      if(worldId) checkpoint();
      equipment.unlockAudio();equipment.suspend(false);reset(seed);
      worldId=r.seed.toString(36)+"-"+crypto.getRandomValues(new Uint32Array(2)).join("-");
      if(flight){setPhase("arrival");equipment.arrival(0);}else land();
      checkpoint();notice("Use Save World for a portable copy.");
    }
    function letterOutcome(correct){
      r.streak=correct?r.streak+1:0;
      let message="";
      if(correct && r.streak===S.streakGoal) hugPending=true;
      if(correct && r.streak%S.streakGoal===0){
        if(r.health<S.health){r.health=Math.min(S.health,r.health+1);message=" Five in a row restored health.";}
        else{award(S.fullHealthBonus);message=" Five in a row! +"+S.fullHealthBonus+" bonus points.";}
      }
      return message;
    }
    function showQuestion(){
      const e=r.encounter;e.answer="";ui.question(e);setPhase("question");
    }
    function portraitVisibility(actor, head, torso, cameraRadius){
      // Check the identifying parts of the animal, including the low forelimbs of Distortus.
      const knee=torso.clone().lerp(actor.position,.67);
      const foreleg=knee.clone().lerp(head,.37);
      foreleg.y=knee.y+(torso.y-knee.y)*.15;
      const nose=head.clone();
      const faceLength=actor.spec.length*actor.scale*.075;
      nose.x+=Math.sin(actor.yaw)*faceLength;
      nose.z+=Math.cos(actor.yaw)*faceLength;
      const cheek=head.clone().lerp(nose,.4);
      const cheekWidth=actor.spec.radius*actor.scale*.32;
      const faceLeft=cheek.clone(),faceRight=cheek.clone();
      faceLeft.x+=Math.cos(actor.yaw)*cheekWidth;faceLeft.z-=Math.sin(actor.yaw)*cheekWidth;
      faceRight.x-=Math.cos(actor.yaw)*cheekWidth;faceRight.z+=Math.sin(actor.yaw)*cheekWidth;
      const face=[head,nose,faceLeft,faceRight];
      const landmarks=[[torso,4],[knee,1],[foreleg,1]];
      const covers=[];
      for(const other of wildlife.actors){
        if(other===actor || !other.active || !other.group.visible) continue;
        const height=other.spec.reachHeight*other.scale;
        const length=other.spec.length*other.scale;
        if(other.position.distanceToSquared(actor.position)>(cameraRadius+length)**2) continue;
        // Two oriented volumes cover the other animal's trunk and head in the frozen pose.
        const width=Math.max(.15,other.spec.radius*other.scale);
        const mid=other.position.clone();
        mid.y+=height*.81;
        covers.push(new T.Matrix4().compose(mid,other.group.quaternion,new T.Vector3(width*1.16,height*.54,length*.24)).invert());
        const skull=other.model.mesh.skeleton.getBoneByName("skull");
        if(skull) covers.push(new T.Matrix4().compose(skull.getWorldPosition(new T.Vector3()),other.group.quaternion,
          new T.Vector3(width*.79,Math.max(.16,height*.24),length*.13)).invert());
      }
      const line=new T.Line3(),origin=new T.Vector3(),nearest=new T.Vector3();
      function blockedByAnimal(eye,point){
        for(const inverse of covers){
          line.start.copy(eye).applyMatrix4(inverse);
          line.end.copy(point).applyMatrix4(inverse);
          if(line.closestPointToPoint(origin,true,nearest).lengthSq()<1) return true;
        }
        return false;
      }
      const clear=park.portraitClear||park.clearSight;
      return eye=>{
        // A single clear ray to the neck joint can still leave a tree across the face.
        if(face.some(point=>!clear(eye,point) || blockedByAnimal(eye,point))) return 0;
        let score=6;
        for(const [point,weight] of landmarks){
          if(clear(eye,point) && !blockedByAnimal(eye,point)) score+=weight;
        }
        return score;
      };
    }
    function beginAnimal(actor){
      if(r.phase!=="explore" || !actor.active || r.encounter) return;
      wildlife.point(actor,aPoint);
      if(!actor.spec.predator && actor.state!=="down") return;
      if(actor.resolved) return;
      wildlife.engage(actor);
      const dx=aPoint.x-player.x,dz=aPoint.z-player.z,distance=Math.hypot(dx,dz);
      // Frame the subject at its own scale while the player's place on the trail stays fixed.
      const ideal=Math.max(3.1,actor.spec.length*.93);
      const desired=clamp(distance,ideal*.83,ideal*1.48);
      let frameX=player.x,frameZ=player.z;
      for(let step=1;step<=14;step++){
        const travel=(distance-desired)*step/14/Math.max(.01,distance);
        const x=player.x+dx*travel,z=player.z+dz*travel;
        testPoint.set(x,park.ground(x,z)+S.eye,z);
        if(!park.walkable(x,z,S.playerRadius)||!park.clearSight(testPoint,aPoint)) break;
        frameX=x;frameZ=z;
      }
      // A view directly along the spine hides a crest, a frill or the length of a tail.
      // After a hit, find a three-quarter portrait that the camera can reach on clear ground.
      const radial=Math.atan2(frameX-aPoint.x,frameZ-aPoint.z);
      const radius=Math.hypot(frameX-aPoint.x,frameZ-aPoint.z);
      const skull=actor.model.mesh.skeleton.getBoneByName("skull");
      const head=skull?skull.getWorldPosition(new T.Vector3()):aPoint;
      const scoreView=portraitVisibility(actor,head,aPoint,radius);
      testPoint.set(frameX,park.ground(frameX,frameZ)+S.eye,frameZ);
      let cutToView=false;
      const profile=v=>Math.abs(Math.sin(v-actor.yaw))>=.65 && Math.cos(v-actor.yaw)>-.48;
      let bestScore=profile(radial)?scoreView(testPoint):-1;
      if(bestScore<12){
        const preferred=Math.sin(2*(radial-actor.yaw))<0?-1:1;
        const bodyClearance=Math.min(distance,actor.spec.radius*1.4);
        function reachableView(x,z){
          for(let i=1;i<=16;i++){
            const t=i/16,px=player.x+(x-player.x)*t,pz=player.z+(z-player.z)*t;
            if(!park.walkable(px,pz,S.playerRadius) || Math.hypot(px-aPoint.x,pz-aPoint.z)<bodyClearance) return false;
            testPoint.set(px,park.ground(px,pz)+S.eye,pz);
            if(!park.clearSight(testPoint,aPoint)) return false;
          }
          return true;
        }
        for(const size of [.38,.68,.94,1.24,1.53]){
          for(const offset of [size*preferred,-size*preferred]){
            const v=radial+offset;
            if(!profile(v)) continue;
            const x=aPoint.x+Math.sin(v)*radius,z=aPoint.z+Math.cos(v)*radius;
            if(!reachableView(x,z)) continue;
            const score=scoreView(testPoint);
            // Require both the skull and torso before replacing the player's view.
            if(score>=10 && score>bestScore){frameX=x;frameZ=z;bestScore=score;}
            if(bestScore===12) break;
          }
          if(bestScore===12) break;
        }
      }
      // If a bend or a tree stops the camera slide, cut to a clear eye-level view.
      // The shot has already landed. Dad stays at the firing position throughout.
      if(bestScore<12){
        for(const scale of [1,.80,1.14]){
          for(const offset of [1.16,-1.16,1.50,-1.50,.86,-.86,1.80,-1.80]){
            const v=actor.yaw+offset;
            const x=aPoint.x+Math.sin(v)*ideal*scale,z=aPoint.z+Math.cos(v)*ideal*scale;
            if(!park.walkable(x,z,S.playerRadius)) continue;
            testPoint.set(x,park.ground(x,z)+S.eye,z);
            const score=scoreView(testPoint);
            if(score>=10 && score>bestScore){frameX=x;frameZ=z;bestScore=score;cutToView=true;}
            if(bestScore===12) break;
          }
          if(bestScore===12) break;
        }
      }
      const foregroundPortrait=bestScore<10;
      const focus=lookPoint.copy(aPoint).lerp(head,.20);
      const dy=focus.y-park.ground(frameX,frameZ)-S.eye;
      const targetYaw=Math.atan2(frameX-focus.x,frameZ-focus.z)+.085;
      const pitch=clamp(Math.atan2(dy,Math.hypot(focus.x-frameX,focus.z-frameZ)),-S.maxPitch,S.maxPitch);
      const turn=angle(targetYaw-player.yaw);
      const frameTime=cutToView ? .34 : Math.max(.34,Math.abs(turn)*.28,Math.min(.75,Math.abs(distance-desired)*.10));
      r.encounter={id:++encounterSerial,actor,automatic:false,answer:"",hinted:false,locked:false,fromYaw:player.yaw,fromPitch:player.pitch,turn,pitch,frameX,frameZ,cutToView,foregroundPortrait,frameTime};
      setPhase("frame");
      rayPulse(aPoint,"shot");equipment.sound("shot");
    }
    function firstUnused(after){
      const chars=ui.alphabet, index=after==null?-1:chars.indexOf(after);
      for(let i=1;i<=26;i++){const c=chars[(index+i)%26];if(!r.completed.has(c)) return c;}
      return chars[(index+1)%26];
    }
    function beginRelay(relay){
      if(r.phase!=="explore") return;
      r.relay={station:relay,target:firstUnused(),answer:"",message:""};
      setPhase("relay");ui.relay(r.relay.target,r.completed,"");ui.answer("");
      testPoint.set(relay.x,park.ground(relay.x,relay.z)+relay.height,relay.z);
      equipment.pulse(testPoint,"shot");equipment.sound("relay");
    }
    function showMarinePortrait(actor,torso){
      const head=actor.model.mesh.skeleton.getBoneByName("skull")?.getWorldPosition(new T.Vector3()) || torso;
      const focus=torso.clone().lerp(head,.12);
      const radius=Math.max(5,actor.spec.length*.92);
      const eye=new T.Vector3();
      // A broadside reveals the jaws and the entire swimming silhouette, even after a tail hit.
      for(const offset of [-1.22,1.22,-1.55,1.55]){
        const theta=actor.yaw+offset;
        eye.set(focus.x+Math.sin(theta)*radius,focus.y+.85,focus.z+Math.cos(theta)*radius);
        const water=park.waterAt(eye.x,eye.z);
        if(eye.y<water.bed+.55 || eye.y>water.surface-.25) continue;
        if(!park.waterClear(eye,torso) || !park.waterClear(eye,head)) continue;
        camera.position.copy(eye);park.underwater(true);dive.setCabinVisible(false);break;
      }
      camera.lookAt(focus);camera.rotateY(.09);camera.updateMatrixWorld();
    }
    const subEmitter=new T.Vector3();
    function rayPulse(target,kind){
      const origin=dive.active?camera.localToWorld(subEmitter.set(.45,-.26,-1.2)):null;
      equipment.pulse(target,kind,origin);
    }
    function fire(){
      if(r.phase!=="explore" && r.phase!=="submarine") return;
      const hit=wildlife.target(camera,dive.active);
      if(dive.active && hit?.type==="animal"){
        const actor=hit.object;
        if(actor.resolved || !actor.spec.predator) return;
        wildlife.engage(actor);
        wildlife.point(actor,aPoint);
        r.encounter={id:++encounterSerial,actor,automatic:false,answer:"",hinted:false,locked:false};
        rayPulse(aPoint,"shot");equipment.sound("shot");
        showMarinePortrait(actor,aPoint);
        showQuestion();
        return;
      }
      if(hit?.type==="relay") beginRelay(hit.object);
      else if(hit?.type==="animal") beginAnimal(hit.object);
      else {camera.getWorldDirection(dir);testPoint.copy(camera.position).addScaledVector(dir,9);rayPulse(testPoint,"miss");equipment.sound("shot");}
    }
    function revealHint(){
      if(r.phase!=="question") return;
      r.encounter.hinted=true;ui.question(r.encounter);
      $("answer").focus({preventScroll:true});
    }
    function submit(){
      if(r.phase==="relay"){
        const q=r.relay;if(!q?.answer) return;
        const bonus=letterOutcome(q.answer===q.target);
        if(q.answer!==q.target){q.message="Try again. Find "+q.target+".";equipment.sound("wrong");}
        else{
          const wasNew=!r.completed.has(q.target);
          if(wasNew){r.completed.add(q.target);award(S.relayPoints);ui.stats(r);}
          q.message=q.target+" is lit."+(wasNew?" +"+S.relayPoints+" points":"");
          park.relays.forEach(p=>park.setRelayPower?.(p.id,r.completed.size));
          equipment.sound("relay");q.target=firstUnused(q.target);
        }
        q.message+=bonus;q.answer="";ui.answer("");ui.relay(q.target,r.completed,q.message);ui.stats(r);checkpoint();return;
      }
      const e=r.encounter;
      if(r.phase!=="question" || !e || e.locked || !e.answer) return;
      e.locked=true;
      const a=e.actor,correct=e.answer===a.spec.letter;
      e.success=correct;
      wildlife.resolve(a,correct,r.time);
      if(correct){
        const points=a.spec.predator?S.predatorPoints:S.herbivorePoints;
        award(points);r.charms++;
        if(!a.spec.predator){
          const gained=Math.min(.5,S.health-r.health);
          r.health+=gained;
          e.message=gained?"Back on its feet. Half a heart restored.":"Back on its feet. Your hearts are full.";
        }else e.message="Frozen for five seconds.";
        e.message+=" +"+points+" points.";
        wildlife.point(a,aPoint);rayPulse(aPoint,"charm");equipment.sound("charm");
      }else{
        e.message=a.spec.predator?(dive.active?"It will strike once and swim away when you continue.":"It will bite once and run when you return to the trail."):"Try again, ask Dad for a hint, or return to the trail.";
        equipment.sound("wrong");
      }
      e.message+=letterOutcome(correct);
      ui.stats(r);setPhase("result");ui.result(e);$("continue").disabled=false;
      checkpoint();
    }
    function continueExploring(){
      if(!["question","result","relay"].includes(r.phase)) return;
      if(r.phase==="question" && r.encounter.actor.spec.predator) return;
      const e=r.encounter;
      if(e){
        r.protection=r.time+S.recoverySeconds;
        if(!dive.active){player.yaw=e.fromYaw;player.pitch=e.fromPitch;}
        if(e.locked && !e.success && e.actor.spec.predator){
          r.health=Math.max(0,r.health-1);equipment.sound("bite");ui.stats(r);
        }
      }
      r.encounter=null;r.relay=null;
      if(dive.active){dive.setCabinVisible(true);dive.placeCamera();}else placeCamera();
      if(!r.health){over();checkpoint();return;}
      setPhase(dive.active?"submarine":"explore");checkpoint();
      if(e?.locked && !e.success && e.actor.spec.predator) toast("Bitten · One heart lost");
    }
    function sighting(){
      if(!trackSightings) return null;
      const animal=wildlife.actors.find(a=>a.active && a.id===trackedId);
      if(animal && !animal.resolved && animal.state!=="down" && !wildlife.discovered.has(animal.key)) return animal;
      const next=wildlife.newSighting(player);
      trackedId=next?.id??null;
      return next;
    }
    function refreshNotebook(){
      const browsing=r.prior==="explore";
      ui.notebook(wildlife.discovered,browsing,trackSightings);
      ui.map(dive.active?dive.pose:pilot.mode==="foot"?player:pilot.aircraft,browsing?sighting():null,
        pilot.mode==="foot"?pilot.aircraft:pilot.site);
    }
    function pause(){
      if(!["arrival","explore","piloting","submarine","frame","question","result","relay"].includes(r.phase)) return;
      r.prior=r.phase;r.priorClock=phaseClock;
      setPhase("paused");equipment.suspend(true);refreshNotebook();checkpoint();
      $("world-status").textContent=portableStatus || "Use Save World to take this beach to another computer.";
      $("best").textContent="Best "+best;$("storage-note").hidden=storage;
    }
    function resume(){
      if(r.phase!=="paused") return;
      const from=r.prior,elapsed=r.priorClock;r.prior=null;
      last=performance.now();
      equipment.unlockAudio();equipment.suspend(false);setPhase(from);phaseClock=elapsed;
      if(from==="question") ui.question(r.encounter);
      if(from==="relay"){ui.relay(r.relay.target,r.completed,r.relay.message);ui.answer(r.relay.answer);}
      if(from==="result" && r.health && !$("continue").disabled) $("continue").focus({preventScroll:true});
    }
    function over(){
      $("final-score").textContent=String(r.score);$("final-best").textContent=String(best);$("final-charms").textContent=String(r.charms);
      setPhase("over");equipment.suspend(true);
    }
    function turnAndWalk(dt){
      const steer=v=>Math.sign(v)*Math.pow(clamp((Math.abs(v)-S.deadZone)/(1-S.deadZone),0,1),1.25);
      player.yaw=angle(player.yaw-steer(input.x)*S.yawSpeed*sensitivity*dt);
      player.pitch=clamp(player.pitch-steer(input.y)*S.pitchSpeed*sensitivity*dt,-S.maxPitch,S.maxPitch);
      if(!input.walk) return 0;
      const beforeX=player.x,beforeZ=player.z;
      const travel=walkSpeed()*(shiftKeys.size?S.runMultiplier:1)*dt;
      const x=beforeX-Math.sin(player.yaw)*travel,z=beforeZ-Math.cos(player.yaw)*travel;
      if(park.walkable(x,z,S.playerRadius)){player.x=x;player.z=z;}
      else if(park.walkable(x,beforeZ,S.playerRadius)) player.x=x;
      else if(park.walkable(beforeX,z,S.playerRadius)) player.z=z;
      return Math.hypot(player.x-beforeX,player.z-beforeZ);
    }
    function tick(dt){
      const distance=turnAndWalk(dt);walked+=distance;r.time+=dt;
      park.stream(player.x,player.z);
      if(hugPending && !visitor.active && visitor.start(player)){hugPending=false;checkpoint();}
      visitor.update(dt,player);
      placeCamera();
      const attacker=wildlife.step(dt,r.time,player,r.protection);
      if(attacker && r.time>=r.protection && !park.isSafe(player.x,player.z)){
        r.health=Math.max(0,r.health-1);r.protection=r.time+S.recoverySeconds;
        ui.stats(r);equipment.sound("bite");
        if(!r.health){over();checkpoint();return distance;}
        toast("Bitten · One heart lost",2.4);
      }
      for(const p of supplies){
        if(!p.used && r.health<S.health && Math.hypot(player.x-p.x,player.z-p.z)<1.65){
          p.used=true;p.mesh.visible=false;r.health=Math.min(S.health,r.health+1);ui.stats(r);equipment.sound("pickup");toast("Medical supply · One heart restored",2.6);break;
        }
      }
      if(r.time>=callAt){
        callAt=r.time+12+(Math.sin(r.time*8)+1)*4;
        const caller=wildlife.actors.find(a=>a.active && !a.charmed && Math.hypot(player.x-a.position.x,player.z-a.position.z)<40);
        if(caller) equipment.sound("call",caller.position);
      }
      if(r.time>=nextCheckpoint) checkpoint();
      return distance;
    }
    function boardSub(){
      if(r.phase!=="explore" || !dive.board(player)) return;
      wildlife.depart(r.time);visitor.clear();
      equipment.unlockAudio();setPhase("submarine");checkpoint();
      toast("Steer with the course arrow toward Heron Lake",5);
    }
    function dockSub(){
      if(r.phase!=="submarine") return;
      const exit=dive.dock();
      if(!exit){toast("Surface beside the beach dock");return;}
      Object.assign(player,exit);park.stream(exit.x,exit.z);
      wildlife.sync(player,r.time);placeCamera();setPhase("explore");
      r.protection=r.time+S.recoverySeconds;checkpoint();toast("On foot · Beach dock");
    }
    function cruise(dt){
      const parts=Math.max(1,Math.ceil(dt/.035)),step=dt/parts;
      for(let i=0;i<parts;i++){
        r.time+=step;
        dive.step(step,{x:input.x,y:input.y,forward:input.walk,vertical:liftHeld?(shiftKeys.size?-1:1):0,sensitivity});
        wildlife.step(step,r.time,subObserver(),Infinity);
      }
      const p=dive.pose, water=park.waterAt(p.x,p.z);
      const depth=Math.max(0,Math.round(water.surface-p.y));
      const distance=Math.round(Math.hypot(p.x-dive.berth.x,p.z-dive.berth.z));
      const towardLake=$("dive-course").value==="lake";
      const waypoint=waterWaypoint(p,towardLake),end=towardLake?park.watershed.lake:dive.berth;
      const turn=angle(Math.atan2(p.x-waypoint.x,p.z-waypoint.z)-p.yaw);
      const bearing=Math.abs(turn)<.28?"↑":Math.abs(turn)>2.72?"↶":turn>0?"←":"→";
      const remaining=Math.round(Math.hypot(p.x-end.x,p.z-end.z));
      $("water-status").textContent=remaining<7?(towardLake?"At the lake":"Beach berth"):bearing+"  "+remaining+" m";
      $("dive-depth").textContent=depth?depth+" m deep":"Surface";
      $("dock-sub").disabled=!dive.canDock();
      ui.field(p,distance<16?"Research dock":water.habitat==="marine" && distance<54?"Coastal shelf":park.area(p.x,p.z),false);
      ui.aim(wildlife.target(camera,true,true),camera,T);
      equipment.update(dt,r.time,{phase:"submarine"});park.animate(r.time);
      if(!$("toast").hidden && r.time>=toastUntil) $("toast").hidden=true;
      if(r.time>=nextCheckpoint) checkpoint();
    }
    function airObserver(){return {...pilot.aircraft,piloting:true};}
    function board(){
      if(r.phase!=="explore" || !pilot.board(player)) return;
      wildlife.depart(r.time);visitor.clear();
      equipment.unlockAudio();setPhase("piloting");checkpoint();
    }
    function requestLanding(){
      if(r.phase!=="piloting") return;
      if(pilot.land()){clearInput();checkpoint();}
    }
    function fly(dt){
      const steps=Math.max(1,Math.ceil(dt/.035));
      for(let i=0;i<steps && r.phase==="piloting";i++){
        const step=dt/steps;
        r.time+=step;
        const exit=pilot.step(step,{x:input.x,y:input.y,forward:input.walk,
          vertical:liftHeld?(shiftKeys.size?-1:1):0,sensitivity});
        if(exit){
          Object.assign(player,exit);
          park.stream(player.x,player.z);wildlife.sync(player,r.time);
          r.protection=r.time+S.recoverySeconds;placeCamera();setPhase("explore");
          checkpoint();toast("On foot · Helicopter parked");break;
        }
        wildlife.step(step,r.time,airObserver(),Infinity);
      }
      park.animate(r.time);
      if(r.phase!=="piloting") return;
      const h=pilot.aircraft, mode=pilot.mode;
      const target=pilot.site;
      const label=mode==="landing" && target?
        target.name+" · "+Math.round(Math.hypot(h.x-target.x,h.z-target.z))+" m to land":
        mode==="boarded"?"Ready to lift":"In flight";
      if($("air-status").textContent!==label) $("air-status").textContent=label;
      $("air-height").textContent=Math.max(0,Math.round(h.y-Math.max(0,park.ground(h.x,h.z))))+" m";
      const action=mode==="boarded"?"Step out":mode==="landing"?"Landing":"Land";
      if($("land-label").textContent!==action) $("land-label").textContent=action;
      ui.field(h,park.area(h.x,h.z),false);
      if(!$("toast").hidden && r.time>=toastUntil) $("toast").hidden=true;
      if(r.time>=nextCheckpoint) checkpoint();
    }
    function positionForActor(a,distance,offset=0){
      const target=wildlife.point(a,lookPoint);
      const original=a.yaw+Math.PI*.43+offset;
      for(const d of [distance,distance*.78,distance*.61]){
        for(const bias of [0,.45,-.45,.92,-.92,1.54,-1.54,2.2,-2.2,Math.PI]){
          const theta=original+bias,x=a.position.x+Math.sin(theta)*d,z=a.position.z+Math.cos(theta)*d;
          if(!park.walkable(x,z,S.playerRadius) || supplies.some(p=>!p.used && Math.hypot(x-p.x,z-p.z)<2.2)) continue;
          testPoint.set(x,park.ground(x,z)+S.eye,z);
          if(park.clearSight(testPoint,target)) return {x,z};
        }
      }
      return {x:a.position.x,z:a.position.z+distance};
    }
    function facePoint(target){
      const dx=target.x-player.x,dz=target.z-player.z,dy=target.y-park.ground(player.x,player.z)-S.eye;
      player.yaw=Math.atan2(-dx,-dz);player.pitch=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-S.maxPitch,S.maxPitch);placeCamera();
    }
    function titleView(){
      reset(824163);equipment.land();setPhase("title");equipment.showArm(false);
      const a=wildlife.actors.find(b=>b.active);
      camera.position.set(-7,park.ground(-7,44)+2.3,44);
      if(a){wildlife.point(a,lookPoint);camera.lookAt(lookPoint);camera.rotateY(.22);}
      camera.updateMatrixWorld();worldMenu();
    }
    function frame(dt,visualDt){
      phaseClock+=dt;
      if(r.phase==="title"){
        for(const a of wildlife.actors) if(a.active) a.model.animate(phaseClock*.7,0,a.spec.predator?"alert":"graze",a.animPhase);
        park.animate(phaseClock*.2);
      }else if(r.phase==="arrival"){
        r.arrival+=dt;equipment.arrival(Math.min(S.arrivalSeconds,r.arrival));park.animate(r.arrival*.55);
        for(const a of wildlife.actors) if(a.active) a.model.animate(r.arrival,0,a.state,a.animPhase);
        $("flight-leg").textContent=r.arrival<6?"Coastal approach":r.arrival<12?"Over the park":"Landing at Arrival Camp";
        $("flight-progress").style.width=Math.min(100,100*r.arrival/S.arrivalSeconds)+"%";
        if(r.arrival>=S.arrivalSeconds) land();
      }else if(r.phase==="submarine"){
        cruise(Math.min(dt,.12));
      }else if(r.phase==="piloting"){
        fly(Math.min(dt,.12));
      }else if(r.phase==="explore"){
        let walking=false;
        const simDt=Math.min(dt,.12),steps=Math.max(1,Math.ceil(simDt/.035));
        for(let i=0;i<steps && r.phase==="explore";i++) walking=tick(simDt/steps)>.0001||walking;
        park.animate(r.time);
        if(r.phase==="explore"){
          const hit=wildlife.target(camera);
          $("board").hidden=!pilot.canBoard(player);
          const atBerth=dive.canBoard(player);
          $("board-sub").hidden=$("sub-berth-actions").hidden=!atBerth;
          if(atBerth && $("sub-hull").value!==dive.hull)$("sub-hull").value=dive.hull;
          ui.field(player,park.area(player.x,player.z),r.time<24 && walked<18);ui.aim(hit,camera,T);
          if(r.time>=nextBearing){
            ui.bearing(player,sighting(),trackSightings,wildlife.discovered.size===Object.keys(I.species).length);
            nextBearing=r.time+.16;
          }
          if(!$("toast").hidden && r.time>=toastUntil) $("toast").hidden=true;
          equipment.update(visualDt,r.time,{walking,aimed:!!hit,phase:"explore"});
        }
      }else if(r.phase==="frame"){
        const e=r.encounter,t=clamp(phaseClock/e.frameTime,0,1);
        const u=e.cutToView?Number(t>=1):t*t*(3-2*t);
        player.yaw=e.fromYaw+e.turn*u;player.pitch=e.fromPitch+(e.pitch-e.fromPitch)*u;placeCamera();
        const x=player.x+(e.frameX-player.x)*u,z=player.z+(e.frameZ-player.z)*u;
        camera.position.set(x,park.ground(x,z)+S.eye,z);camera.updateMatrixWorld();
        equipment.update(visualDt,r.time,{walking:false,aimed:true,phase:"frame"});
        if(t>=1) showQuestion();
      }else if(r.phase==="result"){
        const e=r.encounter;
        equipment.update(visualDt,r.time+phaseClock,{walking:false,aimed:false,phase:"result"});
      }else if(r.phase==="question" || r.phase==="relay"){
        equipment.update(visualDt,r.time,{walking:false,aimed:false,phase:r.phase});
      }
    }
    const canvas=$("view");
    canvas.addEventListener("pointermove",event=>{
      if((r.phase!=="explore" && r.phase!=="piloting" && r.phase!=="submarine") || event.pointerType==="touch") return;
      input.x=clamp(event.clientX/innerWidth*2-1,-1,1);input.y=clamp(event.clientY/innerHeight*2-1,-1,1);
    });
    canvas.addEventListener("mousedown",event=>{
      if(r.phase!=="explore" && r.phase!=="piloting" && r.phase!=="submarine") return;
      if(event.button===0){event.preventDefault();input.walk=true;}
      if(event.button===2){event.preventDefault();fire();}
    });
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    window.addEventListener("mouseup",e=>{if(e.button===0) input.walk=false;});
    for(const name of ["pointerleave","pointercancel","lostpointercapture"]) canvas.addEventListener(name,clearInput);
    window.addEventListener("resize",clearInput);
    window.addEventListener("blur",()=>{clearInput();held.clear();pause();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden){clearInput();held.clear();pause();}});
    window.addEventListener("keyup",e=>{const code=e.code||e.key;held.delete(code);shiftKeys.delete(code);if(e.key===" ") liftHeld=false;});
    // Only a deliberate letter key changes this one-character field. Suppress native
    // paste, formatting and repeated insertion after the key handler has normalized it.
    $("answer").addEventListener("beforeinput",e=>e.preventDefault());
    window.addEventListener("keydown",event=>{
      const k=event.key,code=event.code||k,focus=document.activeElement;
      if(k==="Shift"){
        if((r.phase==="explore" || r.phase==="piloting" || r.phase==="submarine") && !event.repeat) shiftKeys.add(code);
        return;
      }
      if(event.ctrlKey||event.altKey||event.metaKey) return;
      if((r.phase==="piloting" || r.phase==="submarine") && (k===" " || k.toLowerCase()==="l")){
        event.preventDefault();if(event.repeat || held.has(code)) return;
        held.add(code);if(k===" ") liftHeld=true;else if(dive.active) dockSub();else requestLanding();return;
      }
      if(k==="Tab"){
        const panel={paused:"menu",question:"encounter",result:"result",relay:"relay",over:"over"}[r.phase];
        if(panel){
          const fields=Array.from($(panel).querySelectorAll('button:not([disabled]),select,input,[tabindex="0"]')).filter(e=>e.offsetParent!==null);
          if(r.phase==="question"||r.phase==="relay") fields.push($("pause"));
          const edge=event.shiftKey?0:fields.length-1;
          if(fields.length && ((focus===fields[edge])||!fields.includes(focus))){event.preventDefault();fields[event.shiftKey?fields.length-1:0].focus();}
        }
        return;
      }
      const learning=r.phase==="question"||r.phase==="relay";
      if(!learning && !["Escape","Enter"," "].includes(k)) return;
      if(event.repeat || held.has(code)){event.preventDefault();return;}
      held.add(code);
      if(k==="Escape"){event.preventDefault();if(r.phase==="paused") resume();else pause();return;}
      if(k==="Enter" && r.phase==="result"){event.preventDefault();if(focus===$("retry-rescue")) focus.click();else continueExploring();return;}
      if(!learning) return;
      if(k===" "){
        event.preventDefault();if(r.phase==="question") revealHint();return;
      }
      if(k==="Enter"){
        event.preventDefault();
        if(focus?.tagName==="BUTTON" && focus!==$("ok")) focus.click();else if(r.phase==="relay" && !r.relay.answer && r.relay.message) continueExploring();else submit();
        return;
      }
      const value=k==="Delete"||k==="Backspace"?"":/^[a-z]$/i.test(k)?k.toUpperCase():null;
      if(value===null) return;
      event.preventDefault();
      if(r.phase==="question") r.encounter.answer=value;else r.relay.answer=value;
      ui.answer(value);$("answer").focus({preventScroll:true});
    });
    const actions={start:()=>start(true),skip:land,mute:soundToggle,"menu-sound":soundToggle,pause,"map-button":pause,resume,restart:()=>start(false),replay:()=>{checkpoint();worldId=null;titleView();},again:returnHome,hint:revealHint,ok:submit,continue:continueExploring,"leave-animal":continueExploring,"leave-relay":continueExploring};
    for(const [id,fn] of Object.entries(actions)) $(id).addEventListener("click",fn);
    $("sub-hull").onchange=()=>{
      if(r.phase==="explore" && dive.canBoard(player)){dive.selectHull($("sub-hull").value);checkpoint();}
    };
    $("board-sub").onclick=boardSub;$("dock-sub").onclick=dockSub;
    $("board").onclick=board;$("land-aircraft").onclick=requestLanding;
    $("field-home").onclick=$("home").onclick=returnHome;
    $("export-world").onclick=exportWorld;
    $("choose-folder").hidden=typeof window.showDirectoryPicker!=="function";
    $("choose-folder").onclick=async()=>{try{await files.chooseDirectory();await saveToFolder(checkpoint(false));}catch{notice("Use Save World to download a portable copy.");}};
    $("continue-world").onclick=()=>{try{restore(files.list().find(w=>w.worldId===$("world-list").value));}catch(error){notice(error.message);}};
    $("retry-rescue").onclick=()=>{const e=r.encounter;if(r.phase!=="result" || !e || e.success || e.actor.spec.predator) return;e.locked=false;e.hinted=false;e.retry=false;wildlife.engage(e.actor);showQuestion();};
    $("open-title").onclick=$("open-menu").onclick=()=>$("world-file").click();
    $("world-file").onchange=async event=>{const file=event.target.files[0];event.target.value="";if(!file)return;try{if(file.size>32*1024*1024)throw Error("This file exceeds the world size limit.");const data=JSON.parse(await file.text());files.validate(data,w=>wildlife.validateSave(w));if(worldId) checkpoint();restore(data);notice("Opened portable checkpoint "+data.checkpoint+".");}catch(error){notice("Could not open world. "+error.message);}};
    window.addEventListener("pagehide",()=>{checkpoint(false);});
    $("lamps").addEventListener("click",event=>{
      if(r.phase!=="relay" || !event.target.dataset.letter) return;
      r.relay.target=event.target.dataset.letter;r.relay.answer="";r.relay.message="";
      ui.answer("");ui.relay(r.relay.target,r.completed,"");$("answer").focus({preventScroll:true});
    });
    $("pace").addEventListener("change",()=>{
      pace=$("pace").value==="stroll"?"stroll":"expedition";save("pace",pace);
    });
    $("track-sighting").addEventListener("click",()=>{
      if(r.phase!=="paused" || r.prior!=="explore") return;
      const expanded=!$("notebook-pages").hidden;
      trackSightings=!trackSightings;trackedId=null;nextBearing=0;refreshNotebook();
      if(expanded){$("notebook-pages").hidden=false;$("open-notebook").setAttribute("aria-expanded","true");}
    });
    $("open-notebook").addEventListener("click",()=>{
      const button=$("open-notebook"),pages=$("notebook-pages");
      if(r.phase!=="paused" || r.prior!=="explore") return;
      pages.hidden=!pages.hidden;button.setAttribute("aria-expanded",String(!pages.hidden));
    });
    $("quality").addEventListener("change",()=>{quality=$("quality").value;applyQuality();save("quality",quality);});
    $("sensitivity").addEventListener("input",()=>{sensitivity=Number($("sensitivity").value)/100;save("sensitivity",sensitivity);});
    // In a thicket the animal itself can intersect the cover. The gauntlet can
    // still show its frozen portrait after a successful shot, with natural depth
    // between the animal's own limbs. Ordinary exploration uses the normal scene.
    const portraitLayer=1;
    scene.traverse(object=>{if(object.isLight) object.layers.enable(portraitLayer);});
    function renderView(){
      for(const actor of wildlife.actors){
        if(actor.active && actor.model.setViewDistance)
          actor.model.setViewDistance(camera.position.distanceTo(actor.position),quality);
      }
      renderer.render(scene,camera);
      const encounter=r.encounter;
      const phase=r.phase==="paused"?r.prior:r.phase;
      if(!encounter?.foregroundPortrait || (phase!=="question" && phase!=="result")) return;
      const mesh=encounter.actor.model.mesh,mask=camera.layers.mask,meshMask=mesh.layers.mask;
      const background=scene.background,autoClear=renderer.autoClear,shadowUpdate=renderer.shadowMap.autoUpdate;
      try{
        mesh.layers.enable(portraitLayer);camera.layers.set(portraitLayer);
        scene.background=null;renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;
        renderer.clearDepth();renderer.render(scene,camera);
      }finally{
        camera.layers.mask=mask;mesh.layers.mask=meshMask;scene.background=background;
        renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowUpdate;
      }
    }
    titleView();
    let last=performance.now();
    function loop(now){
      const dt=Math.max(0,(now-last)/1000);last=now;rafCount++;
      if(document.body.dataset.phase==="error") return;
      if(!document.hidden && r.phase!=="paused" && r.phase!=="over") frame(Math.min(dt,.5),Math.min(dt,.12));
      renderView();requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    if(location.hash==="#inspect"){
      function state(){
        return {phase:r.phase,prior:r.prior,mode:travelMode(),submarine:{...dive.pose},subHull:dive.hull,diveBerth:{...dive.berth},lastSafeWater:{...dive.lastSafe},helicopter:{...pilot.aircraft},lastSafeFoot:{...player},landingSite:pilot.site,view:{x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x},seed:r.seed,discovered:[...wildlife.discovered],pace,walkSpeed:walkSpeed(),running:input.walk && shiftKeys.size>0,time:r.time,protection:r.protection,health:r.health,score:r.score,best,streak:r.streak,charms:r.charms,completed:[...r.completed],player:{...player},walking:input.walk,steering:[input.x,input.y],area:park.area(player.x,player.z),encounter:r.encounter?{id:r.encounter.id,actor:r.encounter.actor.id,key:r.encounter.actor.key,automatic:r.encounter.automatic,answer:r.encounter.answer,hinted:r.encounter.hinted}:null,relay:r.relay?{id:r.relay.station.id,target:r.relay.target,answer:r.relay.answer}:null,actors:wildlife.snapshot(),thinkAt:wildlife.clock(),supplies:supplies.map(({id,x,z,used})=>({id,x,z,used})),worldId,checkpoint:sequence,chunks:park.activeChunks(),hug:visitor.active,hugPending,textures:renderer.info.memory.textures,populationLimit:S.populationLimit,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,frames:rafCount,quality,storage,muted,arrival:r.arrival};
      }
      function place(x,z,yaw=0,pitch=0){
        if(!park.walkable(x,z,S.playerRadius)) return false;
        Object.assign(player,{x,z,yaw,pitch});park.stream(x,z);wildlife.sync(player,r.time);clearInput();placeCamera();return true;
      }
      function face(key){
        if(key==="relay"){
          const station=park.relays[0];
          place(park.start.x,park.start.z);testPoint.set(station.x,park.ground(station.x,station.z)+station.height,station.z);facePoint(testPoint);return station.id;
        }
        const a=wildlife.actors.find(a=>a.active && (a.id===key || (a.key===key && !a.resolved))) || wildlife.actors.find(a=>a.active && a.key===key);
        if(!a) return null;
        const p=positionForActor(a,Math.max(5.3,a.spec.length*.86));
        place(p.x,p.z);facePoint(wildlife.point(a,lookPoint));return a.id;
      }
      window.IslandInspection=Object.freeze({state,place,face,world:()=>checkpoint(false),restore,restart:seed=>start(false,seed),
        walkable:park.walkable,ground:park.ground,sight:(a,b)=>park.clearSight(new T.Vector3(...a),new T.Vector3(...b)),
        habitats:park.habitats,relays:park.relays,specs:Object.fromEntries(Object.entries(I.species).map(([key,s])=>[key,{name:s.name,letter:s.letter,height:s.reachHeight,length:s.length,fictional:!!s.fictional,predator:s.predator}])),
        watershed:()=>park.watershed,waterAt:park.waterAt,aim:()=>{const hit=wildlife.target(camera,dive.active);return hit?{type:hit.type,id:hit.object.id,key:hit.object.key}:null;},
        areaAt:park.area,
        advance:seconds=>{const steps=Math.min(12000,Math.ceil(seconds*20));for(let i=0;i<steps && r.phase==="explore";i++) tick(.05);return state();},
        renderer:()=>{const gl=renderer.getContext(),ext=gl.getExtension("WEBGL_debug_renderer_info");return {three:T.REVISION,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]};}
      });
    }
  };
})();
